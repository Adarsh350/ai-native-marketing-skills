#!/usr/bin/env python3
# Adapted from AgriciDaniel/claude-seo scripts/drift_baseline.py @4b99de2 (MIT). See NOTICE.
"""
Capture an SEO baseline snapshot of a page's critical elements.

Stores title, meta tags, canonical, headings, schema/JSON-LD, OG tags,
and Core Web Vitals as a "known good" state in SQLite.

Usage:
    python drift_baseline.py <url> [--skip-cwv]
    python drift_baseline.py --selftest

Output: JSON with baseline ID, timestamp, and captured elements.
Storage: ~/.cache/seo-geo/drift/baselines.db

Fetch and parse run in-process (_common.fetch_html / parse_page). The only
subprocess is the sibling pagespeed_check.py (optional CWV capture; PSI works
without a key).
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sqlite3
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from urllib.parse import parse_qs, urlencode, urlparse, urlunparse

# ---------------------------------------------------------------------------
# Path setup: resolve scripts/ directory relative to this file
# ---------------------------------------------------------------------------
SCRIPTS_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPTS_DIR)

from _common import fetch_html, no_network, parse_page, validate_url  # noqa: E402

DB_DIR = os.path.join(os.path.expanduser("~"), ".cache", "seo-geo", "drift")
DB_PATH = os.path.join(DB_DIR, "baselines.db")

# UTM parameters to strip during URL normalization
UTM_PARAMS = {"utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"}


# ---------------------------------------------------------------------------
# URL normalization
# ---------------------------------------------------------------------------

def normalize_url(url: str) -> str:
    """
    Normalize a URL for consistent baseline matching.

    - Lowercase scheme and host
    - Strip default ports (80 for http, 443 for https)
    - Sort query parameters
    - Remove UTM parameters
    - Strip trailing slash (except bare domain)
    """
    parsed = urlparse(url)

    scheme = parsed.scheme.lower()
    hostname = (parsed.hostname or "").lower()

    # Strip default ports
    port = parsed.port
    if (scheme == "http" and port == 80) or (scheme == "https" and port == 443):
        port = None

    netloc = hostname
    if port:
        netloc = f"{hostname}:{port}"

    # Sort query params and strip UTM
    query_params = parse_qs(parsed.query, keep_blank_values=True)
    filtered = {k: v for k, v in sorted(query_params.items()) if k not in UTM_PARAMS}
    query = urlencode(filtered, doseq=True)

    # Strip trailing slash (but keep "/" for bare domain)
    path = parsed.path.rstrip("/") or "/"

    return urlunparse((scheme, netloc, path, "", query, ""))


def url_hash(url: str) -> str:
    """SHA-256 hash of normalized URL, truncated to 16 hex chars."""
    normalized = normalize_url(url)
    return hashlib.sha256(normalized.encode()).hexdigest()[:16]


# ---------------------------------------------------------------------------
# Database setup
# ---------------------------------------------------------------------------

def init_db(db_path: str | None = None) -> sqlite3.Connection:
    """Initialize the SQLite database (default DB_PATH) and return a connection."""
    if db_path is None:
        os.makedirs(DB_DIR, exist_ok=True)
    conn = sqlite3.connect(db_path or DB_PATH)
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("""
        CREATE TABLE IF NOT EXISTS baselines (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            url TEXT NOT NULL,
            url_hash TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            title TEXT,
            meta_description TEXT,
            canonical TEXT,
            robots TEXT,
            h1 TEXT,
            h2_json TEXT,
            h3_json TEXT,
            schema_json TEXT,
            og_json TEXT,
            cwv_json TEXT,
            html_hash TEXT,
            schema_hash TEXT,
            status_code INTEGER
        )
    """)
    conn.execute("""
        CREATE INDEX IF NOT EXISTS idx_url_hash ON baselines(url_hash)
    """)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS comparisons (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            url TEXT NOT NULL,
            url_hash TEXT NOT NULL,
            baseline_id INTEGER NOT NULL,
            timestamp TEXT NOT NULL,
            results_json TEXT NOT NULL,
            critical_count INTEGER DEFAULT 0,
            warning_count INTEGER DEFAULT 0,
            info_count INTEGER DEFAULT 0,
            FOREIGN KEY (baseline_id) REFERENCES baselines(id)
        )
    """)
    conn.execute("""
        CREATE INDEX IF NOT EXISTS idx_comp_url_hash ON comparisons(url_hash)
    """)
    conn.commit()
    return conn


# ---------------------------------------------------------------------------
# Page fetching (in-process, SSRF-checked through _common)
# ---------------------------------------------------------------------------

def fetch_page_data(url: str) -> dict:
    """
    Fetch and parse a page in-process.

    Returns dict with keys: status_code, html, parsed, error
    """
    result = {"status_code": None, "html": None, "parsed": None, "error": None}
    page = fetch_html(url)
    if page["error"]:
        result["error"] = f"Fetch failed: {page['error']}"
        return result
    result["status_code"] = page["status_code"]
    result["html"] = page["html"]
    result["parsed"] = parse_page(page["html"])
    return result


def fetch_cwv_data(url: str) -> dict | None:
    """
    Fetch Core Web Vitals via the sibling pagespeed_check.py.

    Returns CWV dict or None on failure.
    """
    psi_script = os.path.join(SCRIPTS_DIR, "pagespeed_check.py")
    try:
        # the only allowed subprocess: sibling script, list form, no shell
        proc = subprocess.run(
            [sys.executable, psi_script, url, "--psi-only", "--strategy", "mobile", "--json"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=180,
        )
    except subprocess.TimeoutExpired:
        return None

    if proc.returncode != 0:
        return None

    try:
        data = json.loads(proc.stdout)
    except json.JSONDecodeError:
        return None

    # Extract the key metrics
    psi = data.get("psi", {}).get("mobile", {})
    if psi.get("error"):
        return None

    cwv = {
        "performance_score": psi.get("lighthouse_scores", {}).get("performance"),
        "lab_metrics": psi.get("lab_metrics", {}),
        "field_metrics": psi.get("field_metrics", {}),
    }
    return cwv


# ---------------------------------------------------------------------------
# Hashing
# ---------------------------------------------------------------------------

def hash_content(content: str) -> str:
    """SHA-256 hash of content string."""
    return hashlib.sha256(content.encode("utf-8")).hexdigest()


def build_record(url: str, parsed: dict, html: str | None, status_code, cwv_data: dict | None) -> dict:
    """Build the baselines-table record from parsed page data (pure, no I/O)."""
    html_content_hash = hash_content(html) if html else None
    schema_content = json.dumps(parsed.get("schema", []), sort_keys=True)
    schema_content_hash = hash_content(schema_content) if parsed.get("schema") else None
    h1_list = parsed.get("h1", [])
    return {
        "url": normalize_url(url),
        "url_hash": url_hash(url),
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "title": parsed.get("title"),
        "meta_description": parsed.get("meta_description"),
        "canonical": parsed.get("canonical"),
        "robots": parsed.get("meta_robots"),
        "h1": h1_list[0] if h1_list else None,
        "h2_json": json.dumps(parsed.get("h2", [])),
        "h3_json": json.dumps(parsed.get("h3", [])),
        "schema_json": json.dumps(parsed.get("schema", [])),
        "og_json": json.dumps(parsed.get("open_graph", {})),
        "cwv_json": json.dumps(cwv_data) if cwv_data else None,
        "html_hash": html_content_hash,
        "schema_hash": schema_content_hash,
        "status_code": status_code,
    }


# ---------------------------------------------------------------------------
# Main baseline capture
# ---------------------------------------------------------------------------

def capture_baseline(url: str, skip_cwv: bool = False) -> dict:
    """
    Capture a full SEO baseline for a URL.

    Args:
        url: The URL to baseline.
        skip_cwv: If True, skip Core Web Vitals fetch.

    Returns:
        Dict with baseline data or error.
    """
    # Validate URL (SSRF protection)
    if not validate_url(url):
        return {"error": "URL rejected: only public http/https URLs are accepted (SSRF protection)"}

    # Fetch and parse the page
    page_data = fetch_page_data(url)
    if page_data["error"]:
        return {"error": page_data["error"]}

    parsed = page_data["parsed"]
    if not parsed:
        return {"error": "No parsed data returned from HTML parser"}

    # Fetch CWV (optional)
    cwv_data = None
    if not skip_cwv:
        cwv_data = fetch_cwv_data(url)

    baseline = build_record(url, parsed, page_data["html"], page_data["status_code"], cwv_data)
    html_content_hash = baseline["html_hash"]
    now = baseline["timestamp"]
    norm_url = baseline["url"]

    # Store in SQLite
    conn = init_db()
    try:
        cursor = conn.execute(
            """
            INSERT INTO baselines (
                url, url_hash, timestamp, title, meta_description, canonical,
                robots, h1, h2_json, h3_json, schema_json, og_json, cwv_json,
                html_hash, schema_hash, status_code
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                baseline["url"],
                baseline["url_hash"],
                baseline["timestamp"],
                baseline["title"],
                baseline["meta_description"],
                baseline["canonical"],
                baseline["robots"],
                baseline["h1"],
                baseline["h2_json"],
                baseline["h3_json"],
                baseline["schema_json"],
                baseline["og_json"],
                baseline["cwv_json"],
                baseline["html_hash"],
                baseline["schema_hash"],
                baseline["status_code"],
            ),
        )
        conn.commit()
        baseline_id = cursor.lastrowid
    finally:
        conn.close()

    # Build summary output
    h2_count = len(parsed.get("h2", []))
    h3_count = len(parsed.get("h3", []))
    schema_count = len(parsed.get("schema", []))
    og_count = len(parsed.get("open_graph", {}))

    output = {
        "status": "ok",
        "baseline_id": baseline_id,
        "url": norm_url,
        "timestamp": now,
        "summary": {
            "title": baseline["title"],
            "meta_description": (
                baseline["meta_description"][:80] + "..."
                if baseline["meta_description"] and len(baseline["meta_description"]) > 80
                else baseline["meta_description"]
            ),
            "canonical": baseline["canonical"],
            "robots": baseline["robots"],
            "h1": baseline["h1"],
            "h2_count": h2_count,
            "h3_count": h3_count,
            "schema_count": schema_count,
            "og_tag_count": og_count,
            "cwv_captured": cwv_data is not None,
            "status_code": baseline["status_code"],
            "html_hash": html_content_hash[:12] + "..." if html_content_hash else None,
        },
    }

    return output


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def main():
    if "--selftest" in sys.argv:
        _selftest()
        return
    parser = argparse.ArgumentParser(
        description="Capture an SEO baseline snapshot for drift monitoring"
    )
    parser.add_argument("url", help="URL to baseline")
    parser.add_argument(
        "--skip-cwv",
        action="store_true",
        help="Skip Core Web Vitals fetch (faster, uses less API quota)",
    )

    args = parser.parse_args()
    result = capture_baseline(args.url, skip_cwv=args.skip_cwv)

    print(json.dumps(result, indent=2))

    if result.get("error"):
        sys.exit(1)


def _selftest():
    n = normalize_url("HTTPS://Example.com:443/a/b/?b=2&a=1&utm_source=x#frag")
    assert n == "https://example.com/a/b?a=1&b=2", n
    assert normalize_url(n) == n, "normalize_url not idempotent"
    assert normalize_url("http://example.com") == "http://example.com/"
    assert "#" not in normalize_url("https://example.com/p#top")
    assert url_hash("https://example.com/p#a") == url_hash("https://EXAMPLE.com/p/")
    assert hash_content("abc") == hash_content("abc") and hash_content("abc") != hash_content("abd")
    html = (
        '<html><head><title>T</title><link rel="canonical" href="https://e.com/p">'
        '<script type="application/ld+json">{"@type":"Article"}</script></head>'
        "<body><h1>Hello</h1><h2>A</h2></body></html>"
    )
    rec = build_record("https://e.com/p", parse_page(html), html, 200, None)
    assert rec["title"] == "T" and rec["h1"] == "Hello" and rec["canonical"] == "https://e.com/p", rec
    assert rec["schema_hash"] and rec["cwv_json"] is None and rec["status_code"] == 200
    with no_network():
        assert fetch_page_data("http://127.0.0.1/")["error"], "fetch must refuse private hosts"
        assert capture_baseline("ftp://example.com")["error"]
        fd, path = tempfile.mkstemp(prefix="seo-geo-drift-", suffix=".db")
        os.close(fd)
        conn = None
        try:
            conn = init_db(path)
            tables = {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}
            assert {"baselines", "comparisons"} <= tables, tables
            conn.close()
            conn = None
        finally:
            if conn is not None:
                conn.close()
            for ext in ("", "-wal", "-shm"):
                if os.path.exists(path + ext):
                    os.unlink(path + ext)
    print("selftest OK")


if __name__ == "__main__":
    main()
