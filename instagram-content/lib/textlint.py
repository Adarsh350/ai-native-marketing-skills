"""Caption and copy lint: dashes, growth strings, banned claims."""
import re

DASH_RE = re.compile(r"[‒–—―]| -- ")
GROWTH_RE = re.compile(r"utm_|signup|star on|sergebulaev\.com|pixfaro|powered by|tired of copy-pasting", re.I)
CLAIMS_RE = re.compile(r"page ?speed|pagespeed|lighthouse|core web vitals|load time|loads? in \d", re.I)
HASHTAG_RE = re.compile(r"#\w+")
CAPTION_MAX = 2200
MAX_HASHTAGS = 30


def _scan(rx, text):
    out = []
    for n, line in enumerate(text.splitlines(), 1):
        m = rx.search(line)
        if m:
            out.append((n, line[max(0, m.start() - 10):][:40]))
    return out


def dashes(text) -> list[tuple[int, str]]:
    return _scan(DASH_RE, text)


def growth(text) -> list[tuple[int, str]]:
    return _scan(GROWTH_RE, text)


def caption_problems(text) -> list[str]:
    probs = []
    if not text or not text.strip():
        return ["empty caption"]
    d = dashes(text)
    if d:
        probs.append("dash found at line(s) " + ",".join(str(n) for n, _ in d))
    if len(text) > CAPTION_MAX:
        probs.append(f"caption length {len(text)} over {CAPTION_MAX}")
    tags = len(HASHTAG_RE.findall(text))
    if tags > MAX_HASHTAGS:
        probs.append(f"{tags} hashtags, max {MAX_HASHTAGS}")
    for n, snip in _scan(GROWTH_RE, text):
        probs.append(f"growth/promo string at line {n}: {snip}")
    for n, snip in _scan(CLAIMS_RE, text):
        probs.append(f"banned claim at line {n}: {snip}")
    return probs
