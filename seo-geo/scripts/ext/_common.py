#!/usr/bin/env python3
# Part of seo-geo. Shared helpers for scripts/ext (URL safety, fetch, parse, API key, cache). stdlib + requests + bs4 only.
# Signatures of decode_body / safe_requests_get / validate_url_strict follow AgriciDaniel/claude-seo scripts/url_safety.py @4b99de2 (MIT). See NOTICE.
import contextlib
import ipaddress
import json
import os
import re
import socket
import sys
from urllib.parse import urljoin, urlparse

import requests
from bs4 import BeautifulSoup

MAX_REDIRECTS = 5
_OBFUSCATED_IPV4 = re.compile(r"^(?:0x[0-9a-f]+|[0-9]+)(?:\.(?:0x[0-9a-f]+|[0-9]+)){0,3}$", re.I)
_GOOGLE_KEY_RE = re.compile(r"AIza[0-9A-Za-z_-]{35}")
class URLSafetyError(ValueError):
    """Raised when a URL fails SSRF safety checks."""
def _is_global(ip_str):
    try:
        ip = ipaddress.ip_address(ip_str)
    except ValueError:
        return False
    if ip.version == 6 and ip.ipv4_mapped is not None:
        ip = ip.ipv4_mapped
    return ip.is_global and not ip.is_multicast
def _host(url):
    """Lowercased hostname or None. Rejects userinfo and canonicalises obfuscated IPv4 (2130706433, 0x7f.1)."""
    p = urlparse(url)
    if p.scheme not in ("http", "https") or not p.hostname or p.username or p.password:
        return None
    h = p.hostname.lower().rstrip(".")
    if _OBFUSCATED_IPV4.match(h):
        try:
            h = socket.inet_ntoa(socket.inet_aton(h))
        except OSError:
            return None
    return h
def validate_url(url):
    """Parse-time check (no DNS): http(s), hostname, IP literals global, localhost refused."""
    try:
        h = _host(url)
    except ValueError:
        return False
    if not h or h == "localhost" or h.endswith(".localhost"):
        return False
    try:
        ipaddress.ip_address(h)
    except ValueError:
        return True  # a name, resolved later by validate_url_strict
    return _is_global(h)
def validate_url_strict(url):
    """Resolve and check every address. Returns (url, first_resolved_ip); raises URLSafetyError.
    # ponytail: resolve-then-check, no DNS pinning (TOCTOU window vs claude-seo url_safety); pin if these scripts ever run against untrusted URL lists unattended
    """
    if not validate_url(url):
        raise URLSafetyError(f"URL refused: {url!r}")
    h = _host(url)
    try:
        ipaddress.ip_address(h)
        return url, h
    except ValueError:
        pass
    try:
        infos = socket.getaddrinfo(h, urlparse(url).port or (443 if url.startswith("https") else 80), type=socket.SOCK_STREAM)
    except (socket.gaierror, UnicodeError) as exc:
        raise URLSafetyError(f"DNS resolution failed for {h}: {exc}") from exc
    ips = sorted({i[4][0] for i in infos})
    bad = [ip for ip in ips if not _is_global(ip)]
    if not ips or bad:
        raise URLSafetyError(f"{h} resolves to non-public address {bad or 'none'}")
    return url, ips[0]
def safe_requests_get(url, *, timeout=30, **kwargs):
    """requests.get with SSRF checks on the URL and on every redirect hop (<=5). Other kwargs (stream, headers...) pass through."""
    follow = kwargs.pop("allow_redirects", True)
    cur, host0 = url, urlparse(url).hostname
    for _ in range(MAX_REDIRECTS + 1):
        validate_url_strict(cur)
        if urlparse(cur).hostname != host0 and kwargs.get("headers"):  # never forward credentials cross-host
            kwargs["headers"] = {k: v for k, v in kwargs["headers"].items() if k.lower() not in ("authorization", "proxy-authorization", "cookie", "x-goog-api-key")}
        resp = requests.get(cur, timeout=timeout, allow_redirects=False, **kwargs)
        loc = resp.headers.get("Location")
        if not (follow and resp.is_redirect and loc):
            return resp
        resp.close()
        cur = urljoin(cur, loc)
    raise URLSafetyError(f"more than {MAX_REDIRECTS} redirects from {url!r}")
def decode_body(raw, content_type=""):
    """Decode bytes: BOM, then Content-Type charset, then <meta charset>, then UTF-8."""
    raw = raw or b""
    for bom, enc in ((b"\xef\xbb\xbf", "utf-8"), (b"\xff\xfe", "utf-16-le"), (b"\xfe\xff", "utf-16-be")):
        if raw.startswith(bom):
            return raw[len(bom):].decode(enc, errors="replace")
    m = re.search(r"charset\s*=\s*['\"]?([^;,'\"\s>]+)", content_type or "", re.I)
    m = m or re.search(r"<meta[^>]+charset\s*=\s*['\"]?([^;,'\"\s/>]+)", raw[:4096].decode("ascii", "ignore"), re.I)
    if m:
        try:
            return raw.decode(m.group(1).strip(), errors="replace")
        except LookupError:
            pass
    return raw.decode("utf-8", errors="replace")
def fetch_html(url):
    """-> {status_code, html, error}. Never raises."""
    try:
        r = safe_requests_get(url)
        return {"status_code": r.status_code, "html": decode_body(r.content, r.headers.get("Content-Type", "")), "error": None}
    except Exception as exc:  # network, SSRF refusal, decode
        return {"status_code": None, "html": "", "error": str(exc)}
def parse_page(html):
    """-> {title, meta_description, canonical, meta_robots, h1[], h2[], h3[], schema[], open_graph{}}."""
    s = BeautifulSoup(html or "", "html.parser")

    def meta(name):
        t = s.find("meta", attrs={"name": re.compile(f"^{name}$", re.I)})
        return t.get("content") if t and t.get("content") is not None else None

    can = s.find("link", rel=lambda v: v and "canonical" in (v if isinstance(v, list) else [v]))
    schema = []
    for tag in s.find_all("script", type="application/ld+json"):
        try:
            schema.append(json.loads(tag.string or ""))
        except (ValueError, TypeError):
            continue  # invalid JSON-LD skipped
    og = {t["property"]: t.get("content", "") for t in s.find_all("meta", property=re.compile(r"^og:")) if t.get("property")}
    return {
        "title": s.title.get_text(strip=True) if s.title else None,
        "meta_description": meta("description"),
        "canonical": can.get("href") if can else None,
        "meta_robots": meta("robots"),
        "h1": [h.get_text(strip=True) for h in s.find_all("h1")],
        "h2": [h.get_text(strip=True) for h in s.find_all("h2")],
        "h3": [h.get_text(strip=True) for h in s.find_all("h3")],
        "schema": schema,
        "open_graph": og,
    }
def get_api_key(name="GOOGLE_API_KEY"):
    """Env only; None when unset or blank."""
    return (os.environ.get(name) or "").strip() or None
def google_api_key_headers(key):
    return {"X-Goog-Api-Key": key} if key else {}
def redact_google_api_key(text):
    return _GOOGLE_KEY_RE.sub("AIza…REDACTED", str(text))
def get_cache_dir(sub="commoncrawl"):
    path = os.path.join(os.path.expanduser("~"), ".cache", "seo-geo", sub)
    os.makedirs(path, exist_ok=True)
    return path
@contextlib.contextmanager
def no_network():
    """Make socket.connect / create_connection raise, so selftests cannot touch the network."""
    def _blocked(*a, **k):
        raise RuntimeError("network disabled (selftest)")
    orig = (socket.socket.connect, socket.create_connection)
    socket.socket.connect = socket.create_connection = _blocked
    try:
        yield
    finally:
        socket.socket.connect, socket.create_connection = orig
def _selftest():
    import inspect
    with no_network():
        for bad in ("http://127.0.0.1", "http://10.0.0.1/x", "http://[::1]/", "ftp://example.com/", "http://localhost/",
                    "http://a.localhost/", "http://2130706433/", "http://u:p@example.com/", "https:///nohost"):
            assert not validate_url(bad), bad
        assert validate_url("https://example.com")
        assert validate_url_strict("https://93.184.216.34/p") == ("https://93.184.216.34/p", "93.184.216.34")
        try:
            validate_url_strict("http://169.254.169.254/")
            raise AssertionError("metadata IP accepted")
        except URLSafetyError:
            pass
        assert inspect.signature(safe_requests_get).parameters["timeout"].default == 30
        assert decode_body("café".encode("latin-1"), "text/html; charset=latin-1") == "café"
        pg = parse_page('<html><head><title> T </title><meta name="Description" content="d"><meta name="robots" content="noindex">'
                        '<link rel="canonical" href="https://e.com/"><meta property="og:title" content="O">'
                        '<script type="application/ld+json">{"@type":"Thing"}</script>'
                        '<script type="application/ld+json">{bad json</script></head>'
                        '<body><h1>A</h1><h2>B</h2><h2>C</h2><h3>D</h3></body></html>')
        assert pg["title"] == "T" and pg["meta_description"] == "d" and pg["canonical"] == "https://e.com/", pg
        assert pg["meta_robots"] == "noindex" and pg["h1"] == ["A"] and pg["h2"] == ["B", "C"] and pg["h3"] == ["D"], pg
        assert pg["schema"] == [{"@type": "Thing"}] and pg["open_graph"] == {"og:title": "O"}, pg
        assert fetch_html("http://127.0.0.1/")["error"], "fetch_html must report a refusal"
        key = "AI" + "za" + "A" * 35
        assert "A" * 35 not in redact_google_api_key(f"https://x/?key={key}"), "key not redacted"
        assert google_api_key_headers(None) == {} and google_api_key_headers("k") == {"X-Goog-Api-Key": "k"}
        os.environ.pop("SEO_GEO_SELFTEST_KEY", None)
        assert get_api_key("SEO_GEO_SELFTEST_KEY") is None
        assert get_cache_dir().replace("\\", "/").endswith(".cache/seo-geo/commoncrawl")
        # cross-host redirect must drop the API key header; other headers survive
        calls, hops, g = [], iter(["https://b.example/", None]), globals()

        class _R:
            def __init__(s, loc):
                s.headers, s.is_redirect = ({"Location": loc} if loc else {}), bool(loc)

            def close(s):
                pass
        real_get, real_val = requests.get, g["validate_url_strict"]
        requests.get = lambda u, **kw: (calls.append(dict(kw.get("headers") or {})), _R(next(hops)))[1]
        g["validate_url_strict"] = lambda u: (u, None)
        try:
            safe_requests_get("https://a.example/", headers={"X-Goog-Api-Key": "k", "Accept": "x"})
        finally:
            requests.get, g["validate_url_strict"] = real_get, real_val
        assert "X-Goog-Api-Key" in calls[0] and "X-Goog-Api-Key" not in calls[1] and calls[1]["Accept"] == "x", calls
        try:
            socket.create_connection(("example.com", 80))
            raise AssertionError("no_network did not block")
        except RuntimeError:
            pass
    print("selftest OK")

if __name__ == "__main__":
    if "--selftest" in sys.argv:
        _selftest()
        sys.exit(0)
    print("seo-geo scripts/ext shared helpers; run with --selftest")
