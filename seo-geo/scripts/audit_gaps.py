#!/usr/bin/env python3
"""
Rank every point an AI Visibility Audit lost, by how much fixing it would add
to the readiness score. Used by the seo-geo `audit-fix` mode.

Mirrors ai-visibility-auditor src/scoring/scores.ts: a dimension scores
earned/measured points, readiness is the weight-averaged dimension score over
measured dimensions. So fixing finding f in dimension d adds
    100 * w_d * (available_f - earned_f) / measured_d / sum(w of measured dims)

Usage:
    python audit_gaps.py <slug>-audit-evidence.json [--json out.json]
    python audit_gaps.py --selftest
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from collections import defaultdict

PAGE_ID = re.compile(r"^page-[0-9a-f]+-(.+)$")


def scored(f: dict) -> bool:
    return (
        f.get("applicable")
        and f.get("availablePoints", 0) > 0
        and f.get("status") not in ("informational", "unmeasured")
    )


def gaps(evidence: dict) -> dict:
    dims = {d["dimension"]: d for d in evidence["scores"]["readiness"]["dimensions"]}
    total_w = sum(d["weight"] for d in dims.values() if d["score"] is not None)
    rows = []
    for f in evidence["findings"]:
        if not scored(f):
            continue
        lost = f["availablePoints"] - f["earnedPoints"]
        d = dims.get(f["dimension"])
        if lost <= 0 or not d or not d["measuredPoints"]:
            continue
        m = PAGE_ID.match(f["id"])
        rows.append({
            "check": m.group(1) if m else f["id"],
            "id": f["id"],
            "dimension": d["label"],
            "status": f["status"],
            "title": f["title"],
            "gain": 100 * d["weight"] * lost / d["measuredPoints"] / total_w,
            "pages": f.get("affectedPages") or f.get("sourceUrls") or [],
            "observation": f.get("observation", ""),
            "recommendation": f.get("recommendation", ""),
        })
    by_check: dict[str, dict] = defaultdict(lambda: {"gain": 0.0, "pages": [], "rows": 0})
    for r in rows:
        c = by_check[r["check"]]
        c["gain"] += r["gain"]
        c["rows"] += 1
        c["title"], c["dimension"] = r["title"], r["dimension"]
        c["pages"].extend(p for p in r["pages"] if p not in c["pages"])
    readiness = evidence["scores"]["readiness"]["score"]
    return {
        "readiness": readiness,
        "recoverable": round(sum(r["gain"] for r in rows), 2),
        "checks": sorted(
            ({"check": k, **v, "gain": round(v["gain"], 2)} for k, v in by_check.items()),
            key=lambda c: -c["gain"],
        ),
        "findings": sorted(rows, key=lambda r: -r["gain"]),
    }


def markdown(g: dict) -> str:
    out = [
        f"Readiness {g['readiness']} / 100. Recoverable: {g['recoverable']} points.",
        "",
        "| # | Check | Dimension | Gain | Failing items | Pages |",
        "|---|---|---|---|---|---|",
    ]
    for i, c in enumerate(g["checks"], 1):
        pages = ", ".join(c["pages"][:3]) + (f" +{len(c['pages']) - 3}" if len(c["pages"]) > 3 else "")
        out.append(f"| {i} | {c['check']}: {c['title']} | {c['dimension']} | +{c['gain']} | {c['rows']} | {pages} |")
    return "\n".join(out)


def selftest() -> None:
    ev = {
        "scores": {"readiness": {"score": 75, "dimensions": [
            {"dimension": "trust", "label": "Trust", "weight": 1, "score": 50, "measuredPoints": 2},
            {"dimension": "technical", "label": "Tech", "weight": 1, "score": 100, "measuredPoints": 1},
            {"dimension": "agent", "label": "Agent", "weight": 5, "score": None, "measuredPoints": 0},
        ]}},
        "findings": [
            {"id": "page-ab12-evidence", "dimension": "trust", "status": "fail", "title": "Evidence",
             "applicable": True, "earnedPoints": 0, "availablePoints": 1, "affectedPages": ["/a"]},
            {"id": "page-cd34-evidence", "dimension": "trust", "status": "pass", "title": "Evidence",
             "applicable": True, "earnedPoints": 1, "availablePoints": 1},
            {"id": "technical-hsts", "dimension": "technical", "status": "pass", "title": "HSTS",
             "applicable": True, "earnedPoints": 1, "availablePoints": 1},
            {"id": "agent-x", "dimension": "agent", "status": "unmeasured", "title": "X",
             "applicable": True, "earnedPoints": 0, "availablePoints": 3},
        ],
    }
    g = gaps(ev)
    # Trust 50 + Tech 100 over two measured dims = 75; the unmeasured dim must not count.
    assert g["recoverable"] == 25.0, g
    assert g["checks"][0]["check"] == "evidence" and g["checks"][0]["pages"] == ["/a"], g
    assert abs(g["readiness"] + g["recoverable"] - 100) < 0.5
    print("selftest OK")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[1])
    ap.add_argument("evidence", nargs="?")
    ap.add_argument("--json", help="also write the full ranked list here")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        return selftest()
    if not a.evidence:
        ap.error("evidence path required")
    with open(a.evidence, encoding="utf-8") as fh:
        g = gaps(json.load(fh))
    if a.json:
        with open(a.json, "w", encoding="utf-8") as fh:
            json.dump(g, fh, indent=2)
    sys.stdout.reconfigure(encoding="utf-8")
    print(markdown(g))


if __name__ == "__main__":
    main()
