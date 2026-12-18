#!/usr/bin/env python3
# Part of seo-geo. Method reference: eliasdabbas/advertools logs.py (MIT); no code copied.
"""AI-crawler log analysis: who hit the site, what they got, and whether the IP is real.

Reads combined-format access logs (files or '-' for stdin) and reports, per AI/search bot token:
hits, status mix, first/last seen and top paths. Nothing is fetched by default.
  --verify-dns   reverse+forward DNS for Googlebot / Bingbot / Applebot (opt-in, uses the network)
  --ip-json F    check bot IPs against a downloaded vendor JSON (prefixes[].ipv4Prefix/ipv6Prefix)
A UA token alone proves nothing: it is a string anyone can send. Treat 'unverified' as spoofed or unchecked.
"""
import argparse
import collections
import ipaddress
import json
import os
import re
import socket
import sys
from datetime import datetime

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from _common import no_network  # noqa: E402

# Canonical UA token list (seo-geo, aligned 2026-10-16).
UA_TOKENS = [
    "GPTBot", "OAI-SearchBot", "ChatGPT-User", "OAI-AdsBot", "ClaudeBot", "Claude-SearchBot",
    "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Google-Agent",
    "Googlebot", "Bingbot", "Applebot", "Applebot-Extended", "CCBot", "Meta-ExternalAgent",
    "Meta-ExternalFetcher", "Amazonbot", "Amzn-SearchBot", "Amzn-User", "Bytespider",
    "DuckAssistBot", "MistralAI-User",
]
# longest first so Applebot-Extended wins over Applebot; the lookahead stops partial-word hits
_BOT_RE = re.compile("(" + "|".join(re.escape(t) for t in sorted(UA_TOKENS, key=len, reverse=True)) + r")(?![A-Za-z0-9_])", re.I)
_CANON = {t.lower(): t for t in UA_TOKENS}
_LINE = re.compile(r'^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (\S+)[^"]*" (\d{3}) \S+(?: "[^"]*" "([^"]*)")?')
DNS_SUFFIXES = {  # reverse-DNS suffixes the vendors document for hostname verification
    "Googlebot": (".googlebot.com", ".google.com"),
    "Bingbot": (".search.msn.com",),
    "Applebot": (".applebot.apple.com",),
}


def parse_line(line):
    """-> dict(ip, ts, method, path, status, bot) or None. bot is None when the UA has no known token."""
    m = _LINE.match(line)
    if not m:
        return None
    ip, ts, method, path, status, ua = m.groups()
    bot = _BOT_RE.search(ua or "")
    try:
        when = datetime.strptime(ts, "%d/%b/%Y:%H:%M:%S %z")
    except ValueError:
        when = None
    return {"ip": ip, "ts": when, "method": method, "path": path.split("?")[0], "status": status,
            "bot": _CANON[bot.group(1).lower()] if bot else None}


def load_prefixes(data):
    """Vendor JSON -> list of ip_network. Accepts {'prefixes': [{'ipv4Prefix'|'ipv6Prefix': ...}]}."""
    nets = []
    for p in data.get("prefixes", []):
        raw = p.get("ipv4Prefix") or p.get("ipv6Prefix")
        if raw:
            nets.append(ipaddress.ip_network(raw, strict=False))
    return nets


def classify_ip(ip, nets):
    try:
        return "verified" if any(ipaddress.ip_address(ip) in n for n in nets) else "unverified"
    except ValueError:
        return "unverified"


def dns_verify(ip, suffixes):
    """Reverse lookup must end in a vendor suffix and the forward lookup must return the same IP."""
    try:
        host = socket.gethostbyaddr(ip)[0].lower().rstrip(".")
        return "verified" if host.endswith(suffixes) and ip in socket.gethostbyname_ex(host)[2] else "unverified"
    except (OSError, UnicodeError):
        return "unverified"


def analyse(lines, nets=None, bot_filter=None):
    bots = {}
    skipped = 0
    for line in lines:
        r = parse_line(line)
        skipped += r is None
        if r is None or not r["bot"] or (bot_filter and r["bot"].lower() != bot_filter.lower()):
            continue
        b = bots.setdefault(r["bot"], {"hits": 0, "status": collections.Counter(), "paths": collections.Counter(),
                                       "ips": collections.Counter(), "first": None, "last": None, "ip_check": collections.Counter()})
        b["hits"] += 1
        b["status"][r["status"]] += 1
        b["paths"][r["path"]] += 1
        b["ips"][r["ip"]] += 1
        if r["ts"]:
            b["first"] = min(filter(None, [b["first"], r["ts"]]))
            b["last"] = max(filter(None, [b["last"], r["ts"]]))
        if nets is not None:
            b["ip_check"][classify_ip(r["ip"], nets)] += 1
    return bots, skipped


def to_report(bots, skipped, dns=None):
    out = {"unparsed_lines": skipped, "bots": {}}
    for name, b in sorted(bots.items(), key=lambda kv: -kv[1]["hits"]):
        row = {"hits": b["hits"], "status": dict(sorted(b["status"].items())), "unique_ips": len(b["ips"]),
               "first_seen": b["first"].isoformat() if b["first"] else None,
               "last_seen": b["last"].isoformat() if b["last"] else None,
               "top_paths": b["paths"].most_common(20)}
        if b["ip_check"]:
            row["ip_check"] = dict(b["ip_check"])
        if dns and name in dns:
            row["dns_check"] = dns[name]
        out["bots"][name] = row
    return out


def main():
    ap = argparse.ArgumentParser(description="Count AI/search crawler hits in access logs (combined format).")
    ap.add_argument("logs", nargs="*", help="log files, or '-' for stdin")
    ap.add_argument("--json", action="store_true")
    ap.add_argument("--bot", help="only this UA token (use with --ip-json: the JSON is one vendor's list)")
    ap.add_argument("--ip-json", metavar="FILE", help="vendor IP-range JSON already downloaded; offline check")
    ap.add_argument("--verify-dns", action="store_true", help="reverse+forward DNS for Googlebot/Bingbot/Applebot hits (network)")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        _selftest()
        return 0
    a.logs or ap.error("give at least one log file or '-'")
    lines = []
    for p in a.logs:
        with (sys.stdin if p == "-" else open(p, encoding="utf-8", errors="replace")) as f:
            lines += f.read().splitlines()
    nets = None
    if a.ip_json:
        with open(a.ip_json, encoding="utf-8") as f:
            nets = load_prefixes(json.load(f))
    bots, skipped = analyse(lines, nets, a.bot)
    dns = None
    if a.verify_dns:
        socket.setdefaulttimeout(5)
        dns = {n: dict(collections.Counter(dns_verify(ip, DNS_SUFFIXES[n]) for ip in b["ips"])) for n, b in bots.items() if n in DNS_SUFFIXES}
    rep = to_report(bots, skipped, dns)
    if a.json:
        print(json.dumps(rep, indent=2))
    else:
        for n, r in rep["bots"].items():
            print(f"{n}: {r['hits']} hits, {r['unique_ips']} IPs, status {r['status']}, {r['first_seen']} .. {r['last_seen']}")
            for path, c in r["top_paths"][:5]:
                print(f"    {c:>5}  {path}")
            for k in ("ip_check", "dns_check"):
                if k in r:
                    print(f"    {k}: {r[k]}")
        print(f"unparsed lines: {skipped}")
    return 0


def _selftest():
    ua_g = "Mozilla/5.0 AppleWebKit/537.36 (compatible; GPTBot/1.4; +https://openai.com/gptbot)"
    log = [
        f'20.171.1.5 - - [16/Oct/2026:10:00:00 +0000] "GET /a?x=1 HTTP/1.1" 200 512 "-" "{ua_g}"',
        f'9.9.9.9 - - [16/Oct/2026:11:00:00 +0000] "GET /b HTTP/1.1" 403 12 "-" "{ua_g}"',
        '66.249.66.1 - - [16/Oct/2026:12:00:00 +0000] "GET /a HTTP/1.1" 200 9 "-" "Mozilla/5.0 (compatible; Googlebot/2.1)"',
        '1.1.1.1 - - [16/Oct/2026:12:30:00 +0000] "GET /a HTTP/1.1" 200 9 "-" "Mozilla/5.0 Firefox/130"',
        '2.2.2.2 - - [16/Oct/2026:12:40:00 +0000] "GET /x HTTP/1.1" 200 9 "-" "Mozilla/5.0 (Applebot-Extended)"',
        "not a log line",
    ]
    with no_network():
        bots, skipped = analyse(log)
        assert skipped == 1 and set(bots) == {"GPTBot", "Googlebot", "Applebot-Extended"}, (bots.keys(), skipped)
        g = bots["GPTBot"]
        assert g["hits"] == 2 and g["status"] == {"200": 1, "403": 1} and g["paths"]["/a"] == 1, g
        assert g["first"].isoformat().startswith("2026-10-16T10:00:00") and g["last"].hour == 11
        assert parse_line(log[3])["bot"] is None
        nets = load_prefixes({"prefixes": [{"ipv4Prefix": "20.171.0.0/16"}, {"ipv6Prefix": "2001:db8::/32"}]})
        assert classify_ip("20.171.1.5", nets) == "verified" and classify_ip("2001:db8::1", nets) == "verified"
        assert classify_ip("9.9.9.9", nets) == "unverified" and classify_ip("junk", nets) == "unverified"
        bots, _ = analyse(log, nets, "gptbot")
        assert list(bots) == ["GPTBot"] and dict(bots["GPTBot"]["ip_check"]) == {"verified": 1, "unverified": 1}, bots
        rep = to_report(bots, 0)
        assert rep["bots"]["GPTBot"]["ip_check"] == {"verified": 1, "unverified": 1} and json.dumps(rep)
        orig = (socket.gethostbyaddr, socket.gethostbyname_ex)
        try:
            socket.gethostbyaddr = lambda ip: ("crawl-66-249-66-1.googlebot.com", [], [ip])
            socket.gethostbyname_ex = lambda h: (h, [], ["66.249.66.1"])
            assert dns_verify("66.249.66.1", DNS_SUFFIXES["Googlebot"]) == "verified"
            assert dns_verify("66.249.66.2", DNS_SUFFIXES["Googlebot"]) == "unverified"  # forward mismatch
            socket.gethostbyaddr = lambda ip: ("evil.example.com", [], [ip])
            assert dns_verify("66.249.66.1", DNS_SUFFIXES["Googlebot"]) == "unverified"
        finally:
            socket.gethostbyaddr, socket.gethostbyname_ex = orig
    print("selftest OK")


if __name__ == "__main__":
    sys.exit(main())
