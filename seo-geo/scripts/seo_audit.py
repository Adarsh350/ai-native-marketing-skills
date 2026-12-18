#!/usr/bin/env python3
"""
seo_audit.py — deterministic SEO/GEO site auditor.

Crawls a site, extracts every mechanically-checkable SEO fact, and emits
structured findings. The agent reads findings.json and applies fixes; this
script never guesses and never scores subjectively.

Deps: requests, beautifulsoup4, lxml  (all already present on this machine)

Usage:
  python seo_audit.py https://example.com
  python seo_audit.py https://example.com --max-pages 300 --out ./audit
  python seo_audit.py http://localhost:3000 --ignore-robots --max-pages 50

Outputs (in --out, default: <cwd>/seo-audit-<host>):
  pages.json     one record per crawled URL (raw facts, no judgement)
  findings.json  dict: root, generated, pages_fetched, sitemap_urls, robots_status,
                 findings[] -> id, severity, phase, title, evidence, fix, count
                 (findings pre-sorted worst-first: severity, then count desc)
  summary.md     human/agent-readable digest, worst-first

Exit codes: 0 = ran clean, 1 = ran but blockers found, 2 = could not start.
"""

from __future__ import annotations

import argparse
import concurrent.futures as cf
import hashlib
import json
import os
import re
import sys
import time
from collections import Counter, defaultdict
from dataclasses import dataclass, field, asdict
from datetime import datetime, timezone
from urllib.parse import urljoin, urlparse, urlunparse, urldefrag, parse_qsl, urlencode

try:
    import requests
    from bs4 import BeautifulSoup
except ImportError as e:  # pragma: no cover
    sys.stderr.write(f"missing dependency: {e}\npip install requests beautifulsoup4 lxml\n")
    sys.exit(2)

# This machine sits behind TLS-inspecting middleware whose root CA lives only in
# the Windows certificate store, which certifi never reads. Without this, every
# fetch fails with CERTIFICATE_VERIFY_FAILED and the audit reports a fabricated
# blocker on every site. truststore routes verification through the OS store,
# which is a superset of certifi here, so a genuinely bad cert still fails and
# is still reported. Never replace this with verify=False.
USING_SYSTEM_TRUST_STORE = False
try:
    import truststore
    truststore.inject_into_ssl()
    USING_SYSTEM_TRUST_STORE = True
except Exception:
    pass

UA_DEFAULT = (
    "Mozilla/5.0 (compatible; IyaraSEOAudit/1.0; +https://iyaralabs.com/bot) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"
)

# ---------------------------------------------------------------------------
# FACT TABLES — keep these in sync with references/. Sourced, not invented.
# ---------------------------------------------------------------------------

# Answer-engine crawlers whose access decides whether a platform can cite you.
# purpose: "retrieval" = fetches live to answer a user (blocking stops live fetches; not a citation lever)
#          "index"     = builds a search index used for answers
#          "training"  = model training only (blocking costs no citation)
#          "other"     = ads/validation/opt-in, user-triggered agents that generally ignore robots.txt; no citation impact
AI_CRAWLERS = {
    # OpenAI — https://developers.openai.com/api/docs/bots
    "OAI-SearchBot": ("OpenAI", "index", "ChatGPT search index; the token that decides ChatGPT citation"),
    # OpenAI is explicit that ChatGPT-User "is not used to determine whether
    # content may appear in Search", and that because the fetch is user-
    # initiated "robots.txt rules may not apply". OAI-SearchBot is the gate.
    "ChatGPT-User": ("OpenAI", "retrieval", "ChatGPT live fetch on user request; does NOT gate citation, and robots.txt may not apply"),
    "GPTBot": ("OpenAI", "training", "model training crawl"),
    "OAI-AdsBot": ("OpenAI", "other", "ad landing-page safety validation"),
    # Anthropic — https://support.claude.com/en/articles/8896518
    # anthropic-ai and Claude-Web are DEPRECATED; not in current docs.
    "Claude-SearchBot": ("Anthropic", "index", "Claude search index"),
    "Claude-User": ("Anthropic", "retrieval", "Claude live fetch on user request"),
    "ClaudeBot": ("Anthropic", "training", "model training crawl"),
    # Perplexity — https://docs.perplexity.ai/guides/bots
    "PerplexityBot": ("Perplexity", "index", "Perplexity index; Perplexity recommends allowing it"),
    # Perplexity states Perplexity-User "generally ignores robots.txt", so a
    # disallow here is advisory at best. Reported, never promised.
    "Perplexity-User": ("Perplexity", "retrieval", "Perplexity live fetch; ignores robots.txt per its docs"),
    # Google — https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers
    "Googlebot": ("Google", "index", "Search index; the ONLY gate for AI Overviews and AI Mode"),
    # Blocking Google-Extended does NOT affect AI Overviews or AI Mode. It
    # governs training and grounding of commercial gen-AI products outside Search.
    "Google-Extended": ("Google", "training", "training and grounding of commercial gen-AI products, outside Search ONLY"),
    "Google-CloudVertexBot": ("Google", "other", "site-owner-requested Vertex AI agent crawls"),
    # Google-Agent: user-triggered agent fetches (~2026-03-20); Google says it generally ignores robots.txt,
    # so "other": a disallow is advisory and must not raise GEO.BOTS.FETCH_BLOCKED.
    "Google-Agent": ("Google", "other", "user-triggered agent fetch; generally ignores robots.txt per Google docs"),
    # Microsoft — https://blogs.bing.com/webmaster/april-2022/Announcing-user-agent-change-for-Bing-crawler-bingbot
    "bingbot": ("Microsoft", "index", "Bing index; Copilot's retrieval substrate"),
    # Apple — https://support.apple.com/en-us/119829
    "Applebot": ("Apple", "index", "Siri/Spotlight/Safari search"),
    "Applebot-Extended": ("Apple", "training", "generative training opt-out ONLY; search unaffected"),
    # Meta — https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/
    "meta-webindexer": ("Meta", "index", "Meta AI search result quality"),
    "meta-externalfetcher": ("Meta", "retrieval", "fetches individual links at a user's request"),
    "meta-externalagent": ("Meta", "training", "Meta foundation-model training"),
    # Others
    # Amazon splits three ways — https://developer.amazon.com/amazonbot
    "Amzn-SearchBot": ("Amazon", "index", "Alexa/Amazon search experiences; explicitly NOT training"),
    "Amzn-User": ("Amazon", "retrieval", "live fetch for Alexa queries needing current data; explicitly NOT training"),
    "Amazonbot": ("Amazon", "training", "product/service improvement; Amazon says it may be used to train Amazon AI models"),
    "MistralAI-User": ("Mistral", "retrieval", "Le Chat live fetch"),
    "DuckAssistBot": ("DuckDuckGo", "retrieval", "DuckAssist retrieval"),
    # No first-party robots documentation exists for Bytespider and it is
    # widely reported to ignore robots.txt. Listed so an audit can report what
    # is in the file, not because a disallow is enforceable.
    "Bytespider": ("ByteDance", "training", "training crawl; no official robots doc, reportedly ignores robots.txt"),
    "CCBot": ("Common Crawl", "training", "public corpus that feeds many training sets"),
}

# Properties Google marks REQUIRED for the rich result, verified against
# developers.google.com/search/docs/appearance/structured-data (2026-07).
# An empty list means Google documents NO required properties for that type --
# do not invent requirements. Nested types (a Review inside a Product) inherit
# itemReviewed from the parent, hence the NESTED_EXEMPT set below.
SCHEMA_REQUIRED = {
    # Article family and Organization have NO required properties.
    "Article": [], "NewsArticle": [], "BlogPosting": [], "Organization": [],
    "BreadcrumbList": ["itemListElement"],
    "LocalBusiness": ["name", "address"],
    "Product": ["name"],                      # + image/offers for merchant listing
    "ProductGroup": ["name"],
    "Offer": ["price", "priceCurrency"],      # price must be > 0 for merchant listings
    "Event": ["name", "startDate", "location"],
    "Recipe": ["name", "image"],
    "VideoObject": ["name", "thumbnailUrl", "uploadDate"],
    "JobPosting": ["datePosted", "description", "hiringOrganization", "jobLocation", "title"],
    # Google requires name, offers.price, and aggregateRating OR review. Demanding
    # aggregateRating outright rejected valid markup that carries a single review.
    "SoftwareApplication": ["name", "offers"],
    "Course": ["name", "description", "provider"],
    "Review": ["author", "itemReviewed", "reviewRating"],
    "AggregateRating": ["itemReviewed", "ratingValue"],  # + ratingCount OR reviewCount
    "ProfilePage": ["mainEntity"],
    "Dataset": ["name", "description"],
    "QAPage": ["mainEntity"],
    "DiscussionForumPosting": ["author", "datePublished"],  # + one of text/image/video
    "Quiz": ["hasPart"],
    "MathSolver": ["mathExpression"],
    "EmployerAggregateRating": ["itemReviewed", "ratingValue"],
    "WebSite": ["name", "url"],
}

# Properties Google lets you omit when the node is nested inside its parent.
NESTED_EXEMPT = {"itemReviewed"}

# Types whose Google rich result was retired or removed, with the date. The
# markup is still valid schema.org and still machine-readable for answer
# engines, so this reports as INFO -- never tell a client to rip it out as a
# "fix". Just do not spend new effort on it.
# Dates are the entries in Google's own update log at
# developers.google.com/search/updates -- not secondary reporting, which
# routinely conflates "feature stopped appearing" with "docs were removed".
SCHEMA_RETIRED_RICH_RESULT = {
    "FAQPage": "Google added a deprecation notice 2026-05-08 and removed the docs 2026-06-15. Harmless to keep as machine-readable Q&A; expect no Google rich result.",
    "HowTo": "Google removed the HowTo documentation 2023-09-14; the rich result no longer appears. Harmless to keep; expect no Google rich result.",
    "SearchAction": "Sitelinks searchbox docs removed 2024-11-29. Safe to delete.",
    "SpecialAnnouncement": "Deprecation banner 2025-06-12; docs removed 2025-09-09.",
    "ClaimReview": "Deprecation banner 2025-06-12; docs removed 2025-09-09.",
    "EstimatedSalary": "Deprecation banner 2025-06-12; docs removed 2025-09-09.",
    "LearningVideo": "Deprecation banner 2025-06-12; docs removed 2025-09-09.",
    "VehicleListing": "Deprecation banner 2025-06-12; docs removed 2025-09-09.",
    "PracticeProblem": "Deprecation notice 2025-11-05; docs removed 2026-01-06.",
}

WEAK_ANCHORS = {
    "click here", "here", "read more", "more", "learn more", "this", "link",
    "this link", "more info", "more information", "details", "continue",
    "see more", "download", "view", "go", "submit",
}

BOILERPLATE_TITLES = {
    "home", "homepage", "untitled", "new page", "page", "index", "profile",
    "document", "welcome", "site", "default",
}

TRACKING_PARAMS = {
    "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
    "gclid", "fbclid", "msclkid", "mc_cid", "mc_eid", "ref", "_ga", "gad_source",
    "igshid", "ttclid", "li_fat_id", "yclid",
}

ISO_639_1 = set(
    "aa ab ae af ak am an ar as av ay az ba be bg bh bi bm bn bo br bs ca ce ch co cr cs cu cv cy "
    "da de dv dz ee el en eo es et eu fa ff fi fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu "
    "hy hz ia id ie ig ii ik io is it iu ja jv ka kg ki kj kk kl km kn ko kr ks ku kv kw ky la lb "
    "lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my na nb nd ne ng nl nn no nr nv ny oc oj om "
    "or os pa pi pl ps pt qu rm rn ro ru rw sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw "
    "ta te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh yi yo za zh zu".split()
)

# ISO 3166-1 alpha-2. Needed in full because the whole point of the hreflang
# region check is that "UK", "EU" and "UN" look plausible and are not codes.
ISO_3166_1 = set(
    "ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br "
    "bs bt bv bw by bz ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm do dz "
    "ec ee eg eh er es et fi fj fk fm fo fr ga gb gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw "
    "gy hk hm hn hr ht hu id ie il im in io iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky "
    "kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv "
    "mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py "
    "qa re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg "
    "th tj tk tl tm tn to tr tt tv tw tz ua ug um us uy uz va vc ve vg vi vn vu wf ws ye yt za zm "
    "zw".split()
)

W3C_DATETIME = re.compile(r"^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01])(T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d+)?)?(Z|[+-]([01]\d|2[0-3]):[0-5]\d))?)?)?$")


def hreflang_problem(code: str):
    """Why this hreflang value is invalid, or None if Google accepts it.

    Google's format is language[-script][-region]: ISO 639-1 language, an
    optional ISO 15924 four-letter script (zh-Hant, zh-Hans -- explicitly
    documented as supported), and an optional ISO 3166-1 alpha-2 region.
    Rejecting anything that is not two letters after the dash therefore threw
    out valid Chinese annotations, while a bare length check waved through
    en-UK and en-EU, which are the errors this check exists to catch.
    """
    parts = code.split("-")
    if parts[0].lower() not in ISO_639_1:
        return f"'{parts[0]}' is not an ISO 639-1 language code"
    rest = parts[1:]
    if rest and re.fullmatch(r"[A-Za-z]{4}", rest[0]):
        rest = rest[1:]                       # ISO 15924 script subtag
    if rest:
        region = rest[0]
        if not re.fullmatch(r"[A-Za-z]{2}", region) or region.lower() not in ISO_3166_1:
            return (f"'{region}' is not an ISO 3166-1 alpha-2 region code"
                    + (" (the code for the United Kingdom is GB)" if region.lower() == "uk" else ""))
        rest = rest[1:]
    if rest:
        return f"unexpected subtag '{rest[0]}'"
    return None


RENDER_HINTS = ("__NEXT_DATA__", "window.__NUXT__", "ng-version", "data-reactroot", "__remixContext")


# ---------------------------------------------------------------------------
# Data model
# ---------------------------------------------------------------------------

@dataclass
class Page:
    url: str
    final_url: str = ""
    status: int = 0
    redirect_chain: list = field(default_factory=list)
    content_type: str = ""
    depth: int = 0
    elapsed_ms: int = 0
    bytes: int = 0
    title: str | None = None
    meta_description: str | None = None
    canonical: list = field(default_factory=list)
    canonical_in_body: bool = False
    robots_meta: str = ""
    x_robots_tag: str = ""
    h1: list = field(default_factory=list)
    headings: list = field(default_factory=list)  # (level, text)
    lang: str = ""
    hreflang: list = field(default_factory=list)  # (lang, href)
    word_count: int = 0
    text_hash: str = ""
    images: list = field(default_factory=list)
    internal_links: list = field(default_factory=list)  # (href, anchor, rel)
    external_links: list = field(default_factory=list)
    jsonld: list = field(default_factory=list)
    jsonld_errors: list = field(default_factory=list)
    microdata_types: list = field(default_factory=list)
    og: dict = field(default_factory=dict)
    twitter: dict = field(default_factory=dict)
    viewport: str = ""
    mixed_content: list = field(default_factory=list)
    rel_next: str = ""
    rel_prev: str = ""
    amphtml: str = ""
    js_framework_hint: str = ""
    noscript_present: bool = False
    error: str = ""


@dataclass
class Finding:
    id: str
    severity: str            # blocker | high | medium | low | info
    phase: str               # pipeline phase that owns the fix
    title: str
    fix: str
    evidence: list = field(default_factory=list)
    count: int = 0


SEV_ORDER = {"blocker": 0, "high": 1, "medium": 2, "low": 3, "info": 4}

GOOGLEBOT_HTML_FETCH_LIMIT = 2_000_000  # Googlebot indexes the first 2 MB uncompressed (developers.google.com/search/docs/crawling-indexing/googlebot, 2026-02-03); 2,000,000 flags conservatively


def _over_fetch_limit(pages: dict) -> list:
    """Evidence rows for HTML pages whose uncompressed body exceeds the Googlebot fetch limit."""
    return [{"url": u, "detail": f"{p.bytes:,} bytes uncompressed HTML"} for u, p in pages.items()
            if p.status == 200 and "html" in p.content_type and p.bytes > GOOGLEBOT_HTML_FETCH_LIMIT]


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def style_px(img, prop: str):
    """An inline style dimension in px, e.g. style="height:28px" -> 28."""
    m = re.search(rf"(?:^|;)\s*{prop}\s*:\s*(\d+(?:\.\d+)?)px",
                  img.get("style") or "", re.I)
    return int(float(m.group(1))) if m else None


def has_reserved_space(img) -> bool:
    """Whether the browser can reserve this image's box before it loads.

    width+height attributes are only one of the ways. This crawler does not
    fetch or apply stylesheets, so it also honours what is visible in the
    markup: an inline aspect-ratio, the layout="fill" pattern (Next.js and
    friends emit position:absolute + 100% width/height, with the parent
    holding the box open), and a fixed inline height. Height is the one that
    matters here - CLS scores vertical movement, so a pinned height keeps the
    layout stable even when the width is auto.
    """
    if img.get("width") and img.get("height"):
        return True
    style = (img.get("style") or "").replace(" ", "").lower()
    if "aspect-ratio:" in style:
        return True
    if style_px(img, "height"):
        return True
    return ("position:absolute" in style
            and "width:100%" in style and "height:100%" in style)


def img_width(img, src: str):
    """Rendered width in px, or None. Reads the width attribute, then the
    resizer width that image CDNs put in the query string (Next.js `w=`)."""
    w = (img.get("width") or "").strip()
    if w.isdigit():
        return int(w)
    m = re.search(r"[?&]w=(\d+)", src)
    return int(m.group(1)) if m else None


def normalise(url: str, strip_tracking: bool = True) -> str:
    """Canonical-ish form for dedupe: drop fragment, sort/strip tracking params."""
    url, _ = urldefrag(url)
    p = urlparse(url)
    scheme = p.scheme.lower()
    host = p.netloc.lower()
    if (scheme == "https" and host.endswith(":443")) or (scheme == "http" and host.endswith(":80")):
        host = host.rsplit(":", 1)[0]
    q = parse_qsl(p.query, keep_blank_values=True)
    if strip_tracking:
        q = [(k, v) for k, v in q if k.lower() not in TRACKING_PARAMS]
    q.sort()
    # Re-encode. parse_qsl percent-DECODES, so joining the pairs by hand turned
    # ?a=x%26y into ?a=x&y -- a different URL, which the crawler then went and
    # fetched. urlencode puts the escaping back.
    query = urlencode(q)
    path = re.sub(r"/{2,}", "/", p.path) or "/"
    return urlunparse((scheme, host, path, "", query, ""))


def same_site(url: str, root_host: str) -> bool:
    h = urlparse(url).netloc.lower().split(":")[0]
    r = root_host.lower().split(":")[0]
    return h == r or h == f"www.{r}" or f"www.{h}" == r


def text_of(node) -> str:
    return re.sub(r"\s+", " ", node.get_text(" ", strip=True)) if node else ""


def visible_text(soup: BeautifulSoup) -> str:
    clone = BeautifulSoup(str(soup), "lxml")
    for t in clone(["script", "style", "noscript", "template", "svg"]):
        t.decompose()
    return re.sub(r"\s+", " ", clone.get_text(" ", strip=True))


def flatten_jsonld(obj, out=None, _under_typed=False):
    """Yield (node, nested) for every dict carrying an @type, @graph included.

    `nested` is True when the node sits inside another typed node, which is
    exactly when Google lets you omit properties like itemReviewed. A @graph
    is an untyped container, so its children come back as top-level.
    """
    if out is None:
        out = []
    if isinstance(obj, dict):
        typed = "@type" in obj
        if typed:
            out.append((obj, _under_typed))
        for v in obj.values():
            flatten_jsonld(v, out, _under_typed or typed)
    elif isinstance(obj, list):
        for v in obj:
            flatten_jsonld(v, out, _under_typed)
    return out


def rel_has(tag, token: str) -> bool:
    """True when a tag's rel attribute contains `token`.

    bs4 normally returns rel as a list, but it hands a plain string to
    attribute-filter callables and to some parser paths. Iterating the string
    silently yields characters, which is exactly how this script once reported
    "no rel=canonical" on 32 of 32 pages that all had one. Normalise, always.
    """
    v = tag.get("rel")
    if not v:
        return False
    parts = v.split() if isinstance(v, str) else v
    return token in [str(x).lower() for x in parts]


def types_of(node) -> list:
    t = node.get("@type")
    if isinstance(t, str):
        return [t]
    if isinstance(t, list):
        return [x for x in t if isinstance(x, str)]
    return []


# ---------------------------------------------------------------------------
# robots.txt
# ---------------------------------------------------------------------------

def probe_path(rule: str) -> str:
    """A concrete path matching a robots rule pattern, for precedence testing.

    `/*.css$` -> `/x.css`. Lets a rule be re-tested through can_fetch so an
    Allow that overrides it is honoured instead of assumed away.
    """
    return rule.rstrip("$").replace("*", "x") or "/"


class Robots:
    def __init__(self, base: str, session: requests.Session):
        self.url = urljoin(base, "/robots.txt")
        self.status = 0
        self.body = ""
        self.size = 0
        self.groups: dict[str, dict[str, list]] = {}
        self.sitemaps: list[str] = []
        self.crawl_delay_present = False
        self.noindex_directive_present = False
        self.error = ""
        self.unreachable = False
        self._load(session)

    def _load(self, session):
        try:
            r = session.get(self.url, timeout=20, allow_redirects=True)
            self.status = r.status_code
            if r.status_code == 200:
                self.body = r.text
                self.size = len(r.content)
                self._parse()
            elif 500 <= r.status_code < 600:
                # RFC 9309 2.3.1.3: "unreachable" (5xx) means assume complete
                # disallow, NOT open season. Treating a broken origin as
                # allow-all is how a crawler hammers a site that is already
                # falling over -- and it is what Googlebot will NOT do, so an
                # audit that crawls anyway is not measuring what Google sees.
                self.unreachable = True
            # 4xx is "unavailable": no robots.txt, no groups, everything allowed.
        except Exception as e:
            # A local network failure is not the site's crawl policy. Keep going
            # and let the caller see `error` rather than silently auditing nothing.
            self.error = str(e)

    def _parse(self):
        current: list[str] = []
        for raw in self.body.splitlines():
            line = raw.split("#", 1)[0].strip()
            if not line or ":" not in line:
                continue
            key, _, val = line.partition(":")
            key = key.strip().lower()
            val = val.strip()
            if key == "user-agent":
                # a new user-agent block after rules starts a fresh group
                if current and any(self.groups.get(a, {}).get("rules") for a in current):
                    current = []
                current.append(val)
                self.groups.setdefault(val, {"disallow": [], "allow": [], "rules": []})
            elif key in ("disallow", "allow"):
                for agent in current or ["*"]:
                    g = self.groups.setdefault(agent, {"disallow": [], "allow": [], "rules": []})
                    g[key].append(val)
                    g["rules"].append((key, val))
            elif key == "sitemap":
                self.sitemaps.append(val)
            elif key == "crawl-delay":
                self.crawl_delay_present = True
            elif key == "noindex":
                self.noindex_directive_present = True

    def group_for(self, agent: str) -> dict | None:
        """Longest-matching user-agent group, case-insensitive, per RFC 9309.

        The match is one-directional: the crawler name must start with the
        group's product token, so Googlebot-News picks up a `googlebot-news`
        group and falls back to `googlebot`. The reverse test also matched, so
        plain Googlebot inherited Googlebot-News's rules.
        """
        a = agent.lower()
        best, best_len = None, -1
        for name, g in self.groups.items():
            n = name.lower()
            if n == "*":
                continue
            if a.startswith(n) and len(n) > best_len:
                best, best_len = g, len(n)
        if best is not None:
            return best
        return self.groups.get("*")

    def blocks_root(self, agent: str) -> bool:
        g = self.group_for(agent)
        if not g:
            return False
        # a bare "Disallow: /" with no overriding Allow
        return any(d.strip() == "/" for d in g["disallow"]) and not any(
            a.strip() in ("/", "") for a in g["allow"]
        )

    @staticmethod
    def _rule_re(pattern: str):
        """RFC 9309 path pattern -> regex. `*` is any run, trailing `$` anchors."""
        anchored = pattern.endswith("$")
        body = pattern[:-1] if anchored else pattern
        rx = "".join(".*" if ch == "*" else re.escape(ch) for ch in body)
        return re.compile("^" + rx + ("$" if anchored else ""))

    def _match_len(self, rules: list[str], path: str) -> int:
        """Length of the longest rule matching `path`, or -1 for no match."""
        best = -1
        for pat in rules:
            pat = pat.strip()
            if not pat:
                continue          # "Disallow:" with an empty value matches nothing
            if self._rule_re(pat).match(path) and len(pat) > best:
                best = len(pat)
        return best

    def can_fetch(self, agent: str, url: str) -> bool:
        """RFC 9309 2.2.2: the most specific (longest) matching rule wins; ties go to Allow.

        urllib.robotparser is deliberately not used here. It applies rules in
        file order rather than by specificity, so the extremely common

            Disallow: /
            Allow: /public/page.html

        came back as blocked, and every page behind an Allow exception was
        reported as a robots defect that did not exist.
        """
        if self.unreachable:
            return False
        g = self.group_for(agent)
        if not g:
            return True
        p = urlparse(url)
        path = (p.path or "/") + (f"?{p.query}" if p.query else "")
        allow = self._match_len(g["allow"], path)
        disallow = self._match_len(g["disallow"], path)
        if disallow < 0:
            return True
        return allow >= disallow


# ---------------------------------------------------------------------------
# Sitemaps
# ---------------------------------------------------------------------------

def fetch_sitemaps(session, candidates: list[str], declared: set | None = None,
                   limit: int = 60):
    """Recursively resolve sitemap indexes. Returns (urls, meta, problems).

    `declared` is the set of sitemaps the site actually claims to have - those
    named in robots.txt, plus every child of a sitemap index. Anything else in
    `candidates` is a speculative probe at a conventional path, and a 404 on a
    path the site never advertised is not a defect, so it is not reported.
    """
    # `is None` not `or`: an explicitly empty set means "the site declares no
    # sitemaps", which is exactly when every candidate is a guess.
    declared = set(candidates) if declared is None else set(declared)
    seen, urls, problems = set(), [], []
    nested_ok = set()   # children of an index; if one is itself an index it is nested
    meta = {"files": [], "uses_priority": False, "uses_changefreq": False,
            "bad_lastmod": 0, "total_urls": 0}
    queue = list(candidates)
    while queue and len(meta["files"]) < limit:
        sm = queue.pop(0)
        if sm in seen:
            continue
        seen.add(sm)
        try:
            r = session.get(sm, timeout=25)
        except Exception as e:
            if sm in declared:
                problems.append((sm, f"fetch failed: {e}"))
            continue
        if r.status_code != 200:
            if sm in declared:
                problems.append((sm, f"HTTP {r.status_code}"))
            continue
        body = r.content
        if body[:2] == b"\x1f\x8b":
            import gzip
            try:
                body = gzip.decompress(body)
            except Exception as e:
                problems.append((sm, f"gzip decode failed: {e}"))
                continue
        try:
            soup = BeautifulSoup(body, "xml")
        except Exception as e:
            problems.append((sm, f"XML parse failed: {e}"))
            continue
        # A 200 is not a sitemap. BeautifulSoup's xml parser does not raise on
        # HTML, it just returns a soup with no sitemap root, so an SPA catch-all
        # that serves index.html at /sitemap.xml used to be counted as a valid
        # sitemap file -- which suppressed the "No XML sitemap" finding on
        # exactly the sites that most need it.
        index_root, urlset_root = soup.find("sitemapindex"), soup.find("urlset")
        if not (index_root or urlset_root):
            if sm in declared:      # same rule as the 404 branch: only what the site claims
                kind = "HTML" if soup.find("html") else "no <urlset> or <sitemapindex> root"
                problems.append((sm, f"200 but not a sitemap ({kind})"))
            continue
        meta["files"].append({"url": sm, "bytes": len(body)})
        if index_root:
            if sm in nested_ok:      # Google reads only a flat index: an index listed by an index is an error
                problems.append((sm, "nested sitemap index (Google supports only a flat index)"))
            for loc in soup.select("sitemap > loc"):
                child = loc.get_text(strip=True)
                declared.add(child)          # an index vouches for its children
                nested_ok.add(child)
                queue.append(child)
            continue
        if soup.find("priority"):
            meta["uses_priority"] = True
        if soup.find("changefreq"):
            meta["uses_changefreq"] = True
        entries = soup.select("url")
        if len(entries) > 50000:
            problems.append((sm, f"{len(entries)} URLs exceeds the 50,000 limit"))
        for u in entries:
            loc = u.find("loc")
            if not loc:
                continue
            urls.append(loc.get_text(strip=True))
            lm = u.find("lastmod")
            if lm:
                v = lm.get_text(strip=True)
                if not W3C_DATETIME.match(v):   # a date alone is fine; a time needs a timezone offset
                    meta["bad_lastmod"] += 1
    meta["total_urls"] = len(urls)
    return urls, meta, problems


# ---------------------------------------------------------------------------
# Page parsing
# ---------------------------------------------------------------------------

def parse_page(url: str, depth: int, resp: requests.Response, root_host: str) -> Page:
    p = Page(url=url, depth=depth)
    p.final_url = resp.url
    p.status = resp.status_code
    p.redirect_chain = [f"{h.status_code} {h.url}" for h in resp.history]
    p.content_type = (resp.headers.get("Content-Type") or "").split(";")[0].strip().lower()
    p.x_robots_tag = resp.headers.get("X-Robots-Tag", "")
    p.elapsed_ms = int(resp.elapsed.total_seconds() * 1000)
    p.bytes = len(resp.content)

    if "html" not in p.content_type:
        return p

    soup = BeautifulSoup(resp.text, "lxml")
    head = soup.head or soup
    is_https = urlparse(p.final_url).scheme == "https"

    t = soup.find("title")
    p.title = text_of(t) if t else None

    md = head.find("meta", attrs={"name": re.compile(r"^description$", re.I)})
    p.meta_description = (md.get("content") or "").strip() if md else None

    for link in soup.find_all("link", rel=True):
        if not rel_has(link, "canonical"):
            continue
        p.canonical.append(urljoin(p.final_url, (link.get("href") or "").strip()))
        if link.find_parent("body") is not None:
            p.canonical_in_body = True

    rm = head.find("meta", attrs={"name": re.compile(r"^robots$", re.I)})
    p.robots_meta = (rm.get("content") or "").strip().lower() if rm else ""
    for extra in soup.find_all("meta", attrs={"name": re.compile(r"^(googlebot)$", re.I)}):
        p.robots_meta = (p.robots_meta + " " + (extra.get("content") or "")).strip().lower()

    for lvl in range(1, 7):
        for h in soup.find_all(f"h{lvl}"):
            txt = text_of(h)
            p.headings.append((lvl, txt))
            if lvl == 1:
                p.h1.append(txt)

    html_tag = soup.find("html")
    p.lang = (html_tag.get("lang") or "").strip() if html_tag else ""

    for link in soup.find_all("link", rel=True):
        if not rel_has(link, "alternate"):
            continue
        hl = link.get("hreflang")
        if hl:
            p.hreflang.append((hl.strip(), urljoin(p.final_url, (link.get("href") or "").strip())))

    txt = visible_text(soup)
    p.word_count = len(txt.split())
    body_txt = re.sub(r"[^a-z0-9 ]", "", txt.lower())
    p.text_hash = hashlib.sha1(" ".join(body_txt.split()[:400]).encode()).hexdigest()[:16]

    for img in soup.find_all("img"):
        src = img.get("src") or img.get("data-src") or ""
        p.images.append({
            "src": urljoin(p.final_url, src) if src else "",
            "alt": img.get("alt"),
            "has_dims": has_reserved_space(img),
            "loading": (img.get("loading") or "").lower(),
            "srcset": bool(img.get("srcset")),
            "width": img_width(img, src),
            "height": style_px(img, "height") or (
                int(img["height"]) if (img.get("height") or "").isdigit() else None),
            "in_chrome": bool(img.find_parent(["header", "nav", "footer"])),
        })
        if is_https and src.startswith("http://"):
            p.mixed_content.append(src)

    for tag, attr in (("script", "src"), ("link", "href"), ("iframe", "src"), ("video", "src")):
        for n in soup.find_all(tag):
            v = n.get(attr) or ""
            if is_https and v.startswith("http://"):
                p.mixed_content.append(v)

    for a in soup.find_all("a"):
        href = (a.get("href") or "").strip()
        anchor = text_of(a) or (a.find("img").get("alt", "") if a.find("img") else "")
        rel = " ".join(a.get("rel") or [])
        if not href or href.startswith(("#", "mailto:", "tel:", "sms:")):
            continue
        if href.lower().startswith("javascript:"):
            p.internal_links.append({"href": href, "anchor": anchor, "rel": rel, "js": True})
            continue
        absolute = urljoin(p.final_url, href)
        rec = {"href": absolute, "anchor": anchor, "rel": rel, "js": False}
        if same_site(absolute, root_host):
            p.internal_links.append(rec)
        else:
            p.external_links.append(rec)

    for s in soup.find_all("script", attrs={"type": re.compile(r"application/ld\+json", re.I)}):
        raw = s.string or s.get_text() or ""
        try:
            p.jsonld.append(json.loads(raw))
        except Exception as e:
            p.jsonld_errors.append(str(e)[:160])

    for n in soup.find_all(attrs={"itemtype": True}):
        p.microdata_types.append(n.get("itemtype"))

    for m in soup.find_all("meta", property=re.compile(r"^og:", re.I)):
        p.og[m.get("property").lower()] = (m.get("content") or "").strip()
    for m in soup.find_all("meta", attrs={"name": re.compile(r"^twitter:", re.I)}):
        p.twitter[m.get("name").lower()] = (m.get("content") or "").strip()

    vp = head.find("meta", attrs={"name": re.compile(r"^viewport$", re.I)})
    p.viewport = (vp.get("content") or "").strip() if vp else ""

    for link in soup.find_all("link", rel=True):
        rels = [x.lower() for x in link.get("rel")]
        if "next" in rels:
            p.rel_next = urljoin(p.final_url, link.get("href") or "")
        if "prev" in rels:
            p.rel_prev = urljoin(p.final_url, link.get("href") or "")
        if "amphtml" in rels:
            p.amphtml = urljoin(p.final_url, link.get("href") or "")

    raw_html = resp.text
    for hint in RENDER_HINTS:
        if hint in raw_html:
            p.js_framework_hint = hint
            break
    p.noscript_present = bool(soup.find("noscript"))
    return p


# ---------------------------------------------------------------------------
# Crawler
# ---------------------------------------------------------------------------

class Crawler:
    def __init__(self, root: str, args, robots: Robots):
        self.root = normalise(root)
        self.root_host = urlparse(self.root).netloc
        self.args = args
        self.robots = robots
        self.session = self._session()
        self.pages: dict[str, Page] = {}
        self.blocked: list[str] = []
        self.queue: list[tuple[str, int]] = [(self.root, 0)]
        self.seen: set[str] = {self.root}

    def _session(self):
        s = requests.Session()
        s.headers.update({"User-Agent": self.args.ua, "Accept-Language": "en-US,en;q=0.9"})
        try:
            from requests.adapters import HTTPAdapter
            from urllib3.util.retry import Retry
            retry = Retry(total=2, backoff_factor=0.4,
                          status_forcelist=(429, 500, 502, 503, 504),
                          allowed_methods=frozenset(["GET", "HEAD"]))
            s.mount("https://", HTTPAdapter(max_retries=retry, pool_maxsize=32))
            s.mount("http://", HTTPAdapter(max_retries=retry, pool_maxsize=32))
        except Exception:
            pass
        return s

    def _fetch(self, url: str, depth: int) -> Page:
        try:
            r = self.session.get(url, timeout=self.args.timeout, allow_redirects=True)
            return parse_page(url, depth, r, self.root_host)
        except Exception as e:
            p = Page(url=url, depth=depth)
            p.error = f"{type(e).__name__}: {e}"
            return p

    def run(self):
        with cf.ThreadPoolExecutor(max_workers=self.args.workers) as pool:
            while self.queue and len(self.pages) < self.args.max_pages:
                batch, self.queue = self.queue[: self.args.workers * 2], self.queue[self.args.workers * 2:]
                futures = {pool.submit(self._fetch, u, d): (u, d) for u, d in batch}
                for fut in cf.as_completed(futures):
                    url, depth = futures[fut]
                    page = fut.result()
                    self.pages[url] = page
                    if depth >= self.args.depth or page.status != 200:
                        continue
                    if "html" not in page.content_type:
                        continue
                    for link in page.internal_links:
                        if link.get("js"):
                            continue
                        nxt = normalise(link["href"])
                        if nxt in self.seen or not same_site(nxt, self.root_host):
                            continue
                        if re.search(r"\.(jpg|jpeg|png|gif|webp|avif|svg|css|js|pdf|zip|mp4|woff2?)$",
                                     urlparse(nxt).path, re.I):
                            continue
                        if not self.args.ignore_robots and not self.robots.can_fetch("Googlebot", nxt):
                            self.blocked.append(nxt)
                            self.seen.add(nxt)
                            continue
                        self.seen.add(nxt)
                        self.queue.append((nxt, depth + 1))
                if self.args.delay:
                    time.sleep(self.args.delay)

    def check_urls(self, urls: list[str]) -> dict[str, int]:
        """HEAD/GET a list of URLs, return url -> status (0 = error)."""
        out: dict[str, int] = {}

        def one(u):
            try:
                r = self.session.head(u, timeout=self.args.timeout, allow_redirects=True)
                if r.status_code in (405, 501) or r.status_code >= 400:
                    r = self.session.get(u, timeout=self.args.timeout, allow_redirects=True, stream=True)
                    r.close()
                return u, r.status_code, len(r.history)
            except Exception:
                return u, 0, 0

        with cf.ThreadPoolExecutor(max_workers=self.args.workers) as pool:
            for u, st, hops in pool.map(one, urls):
                out[u] = (st, hops)
        return out


# ---------------------------------------------------------------------------
# Analysis
# ---------------------------------------------------------------------------

class Analyzer:
    def __init__(self, crawler: Crawler, robots: Robots, sitemap_urls, sitemap_meta,
                 sitemap_problems, protocol_facts):
        self.c = crawler
        self.robots = robots
        self.sm_urls = sitemap_urls
        self.sm_meta = sitemap_meta
        self.sm_problems = sitemap_problems
        self.protocol = protocol_facts
        self.findings: list[Finding] = []
        self.html, self.offsite = self._dedupe_redirect_aliases(crawler.pages, crawler.root_host)
        self.indexable = {u: p for u, p in self.html.items() if not self._noindex(p)}

    # -- helpers -----------------------------------------------------------
    @staticmethod
    def _dedupe_redirect_aliases(pages: dict, root_host: str) -> tuple[dict, list]:
        """One entry per *destination*, not per requested URL. Returns (pages, offsite).

        A redirect is not a page. Crawling https://example.com/ when the site
        302s to https://www.example.com/ used to store the same document under
        both keys, which then surfaced as duplicate titles, duplicate meta,
        duplicate body copy and phantom cannibalisation. Key on the final URL
        and prefer the entry that was requested at its own destination, so the
        URL we report back is the one that actually serves the content.

        Destinations off the audited host are pulled out entirely. The crawler
        only ever queues same-site URLs, but it follows redirects, so an
        internal /go/partner that 302s to a third party landed a page of
        someone else's HTML in the analysis set. Every downstream check then
        graded that document as the client's: their titles, their word counts,
        their schema, their canonical.
        """
        best: dict = {}
        offsite: list = []
        for u, p in pages.items():
            if p.status != 200 or "html" not in p.content_type:
                continue
            key = normalise(p.final_url or u)
            if not same_site(key, root_host):
                offsite.append({"url": u, "detail": f"redirects off-site to {key}"})
                continue
            if key not in best or normalise(u) == key:
                best[key] = (u, p)
        return {u: p for u, p in best.values()}, offsite

    @staticmethod
    def _collapse_canonical(urls: list, pages: dict) -> list:
        """One URL per declared canonical target. /contact?service=x that canonicalises to
        /contact is the same page, not a duplicate of it; flagging it fabricates duplicates."""
        seen = {}
        for u in urls:
            p = pages[u]
            seen.setdefault(normalise(p.canonical[0]) if p.canonical else normalise(u), u)
        return list(seen.values())

    @staticmethod
    def _noindex(p: Page) -> bool:
        return "noindex" in (p.robots_meta or "") or "noindex" in (p.x_robots_tag or "").lower()

    def add(self, fid, sev, phase, title, fix, evidence):
        if not evidence:
            return
        self.findings.append(Finding(id=fid, severity=sev, phase=phase, title=title,
                                     fix=fix, evidence=evidence[:25], count=len(evidence)))

    # -- P2 crawl & index --------------------------------------------------
    def crawl_index(self):
        r = self.robots
        if r.status != 200:
            sev = "blocker" if 500 <= r.status < 600 else "medium"
            self.add("TECH.ROBOTS.STATUS", sev, "P2",
                     f"robots.txt returned HTTP {r.status or 'error'}",
                     "Serve robots.txt at the root with HTTP 200. A 5xx makes Google pause crawling "
                     "the whole site; a 404 is treated as 'crawl everything' but leaves you no control "
                     "and no Sitemap directive. On a 5xx this auditor stops crawling too, exactly as "
                     "RFC 9309 requires, so an empty page list here is the symptom, not a bug: fix "
                     "robots.txt and re-run, or re-run with --ignore-robots to see the rest.",
                     [{"url": r.url, "detail": r.error or f"HTTP {r.status}"}])
        else:
            if r.size > 500 * 1024:
                self.add("TECH.ROBOTS.SIZE", "high", "P2", "robots.txt exceeds 500 KiB",
                         "Google ignores everything past 500 KiB. Trim the file.",
                         [{"url": r.url, "detail": f"{r.size} bytes"}])
            if r.crawl_delay_present:
                self.add("TECH.ROBOTS.CRAWLDELAY", "low", "P2",
                         "robots.txt uses Crawl-delay", "Googlebot ignores Crawl-delay. Remove it and "
                         "control crawl rate in Search Console instead. Other crawlers do honour it, so "
                         "only keep it if that is deliberate.",
                         [{"url": r.url, "detail": "Crawl-delay directive present"}])
            if r.noindex_directive_present:
                self.add("TECH.ROBOTS.NOINDEX", "high", "P2",
                         "robots.txt contains an unsupported 'Noindex:' directive",
                         "robots.txt Noindex is not supported and never was. Use a robots meta tag or "
                         "X-Robots-Tag header on a crawlable page instead.",
                         [{"url": r.url, "detail": "Noindex directive in robots.txt"}])
            if r.blocks_root("Googlebot"):
                self.add("TECH.ROBOTS.BLOCKS_GOOGLE", "blocker", "P2",
                         "robots.txt blocks Googlebot from the entire site",
                         "Remove the site-wide Disallow: / for Googlebot. Nothing else in this audit "
                         "matters until this is fixed.",
                         [{"url": r.url, "detail": "Disallow: / applies to Googlebot"}])
            # Googlebot's own effective group, disallow rules only, and only when
            # the rule actually wins after Allow/Disallow precedence.
            # This used to scan every group and drop the directive type, so
            # `Allow: /assets/` was reported back to the client as
            # `Disallow: /assets/`, and a Disallow aimed at SemrushBot was
            # reported as breaking Google's render. Both were pure false alarms,
            # at "high" severity, on a check clients act on.
            gbot = r.group_for("Googlebot") or {}
            css_js = [d for key, d in gbot.get("rules", [])
                      if key == "disallow" and d
                      and re.search(r"\.(css|js)\b|/_next/|/static/|/assets/", d, re.I)
                      and not r.can_fetch("Googlebot", urljoin(self.c.root, probe_path(d)))]
            if css_js:
                self.add("TECH.ROBOTS.BLOCKS_ASSETS", "high", "P2",
                         "robots.txt appears to block CSS/JS/asset paths",
                         "Googlebot renders pages; blocking CSS or JS makes it see a broken page and can "
                         "cost rankings. Allow all rendering resources.",
                         [{"url": r.url, "detail": f"Disallow: {d}"} for d in css_js[:10]])
            if not r.sitemaps:
                self.add("TECH.ROBOTS.NO_SITEMAP", "medium", "P2",
                         "robots.txt declares no Sitemap",
                         "Add `Sitemap: https://host/sitemap.xml` so every crawler (not just Google) "
                         "can discover it.", [{"url": r.url, "detail": "no Sitemap: directive"}])

            # answer-engine access
            # Index and retrieval are NOT the same lever and must not share a
            # finding. Only the index tokens gate citation: OpenAI states
            # ChatGPT-User "is not used to determine whether content may appear
            # in Search", and both OpenAI and Perplexity say robots.txt may not
            # apply to a user-initiated fetch at all. Reporting a blocked
            # retrieval bot as "removes you from citations entirely" is a lie
            # the client would pay to fix.
            index_blocked, fetch_blocked, training_blocked = [], [], []
            bucket = {"index": index_blocked, "retrieval": fetch_blocked, "training": training_blocked}
            for agent, (vendor, purpose, note) in AI_CRAWLERS.items():
                if purpose == "other" or not r.blocks_root(agent):
                    continue
                bucket[purpose].append({"url": r.url, "detail": f"{agent} ({vendor}) blocked - {note}"})
            self.add("GEO.BOTS.BLOCKED", "high", "P9",
                     "Answer-engine index crawlers that decide citation are blocked",
                     "These are the tokens that build the index an answer engine cites from. Blocking one "
                     "removes you from that platform's answers. Unblock the ones you want citations from.",
                     index_blocked)
            self.add("GEO.BOTS.FETCH_BLOCKED", "medium", "P9",
                     "User-initiated fetch agents are blocked",
                     "These fetch a page only when a user asks the assistant about it, so blocking one "
                     "does not by itself remove you from that platform's citations. It does mean a user "
                     "who pastes your URL gets nothing back. Two caveats before you bill this as a fix: "
                     "OpenAI and Perplexity both say robots.txt may not apply to a user-initiated fetch, "
                     "so the disallow may be advisory anyway.", fetch_blocked)
            self.add("GEO.BOTS.TRAINING_BLOCKED", "info", "P9",
                     "Training-only crawlers are blocked (may be deliberate)",
                     "These affect model training, not live citation. Blocking them costs no visibility "
                     "in AI answers. Confirm it is intentional and leave it.", training_blocked)

        # sitemaps
        if not self.sm_meta["files"]:
            self.add("TECH.SITEMAP.MISSING", "high", "P2", "No XML sitemap found",
                     "Generate an XML sitemap of canonical, indexable URLs, reference it from robots.txt, "
                     "and submit it in Search Console and Bing Webmaster Tools.",
                     [{"url": self.c.root, "detail": "no sitemap at robots.txt, /sitemap.xml, "
                                                     "/sitemap_index.xml, /sitemap.xml.gz"}])
        else:
            if self.sm_meta["uses_priority"] or self.sm_meta["uses_changefreq"]:
                tags = [t for t, on in (("<priority>", self.sm_meta["uses_priority"]),
                                        ("<changefreq>", self.sm_meta["uses_changefreq"])) if on]
                self.add("TECH.SITEMAP.IGNORED_TAGS", "low", "P2",
                         "Sitemap uses tags Google ignores",
                         f"Google ignores {' and '.join(tags)}. Harmless but dead weight; drop them and "
                         "make sure <lastmod> is genuinely accurate instead.",
                         [{"url": self.sm_meta["files"][0]["url"], "detail": ", ".join(tags)}])
            if self.sm_meta["bad_lastmod"]:
                self.add("TECH.SITEMAP.BAD_LASTMOD", "medium", "P2",
                         "Sitemap <lastmod> values are not valid dates",
                         "Use W3C datetime (YYYY-MM-DD or full ISO 8601). Google discounts a sitemap whose "
                         "lastmod it cannot trust.",
                         [{"url": self.sm_meta["files"][0]["url"],
                           "detail": f"{self.sm_meta['bad_lastmod']} invalid lastmod values"}])
            self.add("TECH.SITEMAP.FETCH", "medium", "P2", "Sitemap files failed to fetch or parse",
                     "Every sitemap referenced must return 200 and be valid XML.",
                     [{"url": u, "detail": d} for u, d in self.sm_problems])

            sm_norm = {normalise(u) for u in self.sm_urls}
            noindexed_in_sm = [u for u in self.html
                               if normalise(u) in sm_norm and self._noindex(self.html[u])]
            self.add("TECH.SITEMAP.NOINDEX_URLS", "medium", "P2",
                     "Sitemap lists noindex URLs",
                     "A sitemap should contain only canonical, indexable URLs. Listing noindex pages sends "
                     "Google contradictory signals.",
                     [{"url": u, "detail": "in sitemap but noindex"} for u in noindexed_in_sm])
            noncanon = [u for u in self.html if normalise(u) in sm_norm and self.html[u].canonical
                        and normalise(self.html[u].canonical[0]) != normalise(u)]
            self.add("TECH.SITEMAP.NONCANONICAL", "medium", "P2",
                     "Sitemap lists non-canonical URLs",
                     "Replace them with the canonical URL each one points to.",
                     [{"url": u, "detail": f"canonical -> {self.html[u].canonical[0]}"} for u in noncanon])
            missing_from_sm = [u for u in self.indexable if normalise(u) not in sm_norm]
            if self.sm_urls:
                self.add("TECH.SITEMAP.GAPS", "low", "P2",
                         "Indexable pages found by crawling are absent from the sitemap",
                         "Regenerate the sitemap from the same source of truth the router uses so it cannot "
                         "drift.",
                         [{"url": u, "detail": "crawlable + indexable, not in sitemap"}
                          for u in missing_from_sm])

        # protocol / host consolidation
        for key, (fid, sev, title, fix) in {
            "http_no_redirect": ("TECH.HTTPS.NO_REDIRECT", "high",
                                 "HTTP does not redirect to HTTPS",
                                 "301-redirect all HTTP URLs to their HTTPS equivalent."),
            "www_split": ("TECH.HOST.SPLIT", "high",
                          "www and non-www both serve 200 without consolidating",
                          "Pick one host as canonical and 301 the other to it. Serving both splits signals "
                          "and creates duplicate content."),
            "soft_404": ("TECH.404.SOFT", "high",
                         "Missing pages return HTTP 200 instead of 404",
                         "Return a real 404 (or 410) status for URLs that do not exist. A 200 'not found' "
                         "page gets indexed as thin content and wastes crawl budget."),
            "trailing_slash_split": ("TECH.URL.SLASH_SPLIT", "medium",
                                     "Both /path and /path/ return 200",
                                     "Enforce one trailing-slash policy with a 301."),
        }.items():
            if self.protocol.get(key):
                self.add(fid, sev, "P2", title, fix, [self.protocol[key]])

        # crawl-level results.
        # TLS failures get their own finding: a certificate that does not
        # validate is a real and serious SEO problem, but calling it a "server
        # error" sends the client to the wrong team. It is also how this script
        # misreported an audit once when the local trust store was the problem,
        # so the message names both possibilities.
        certs = [{"url": u, "detail": p.error} for u, p in self.c.pages.items()
                 if p.error and "SSL" in p.error.upper()]
        self.add("TECH.HTTPS.CERT", "blocker", "P2", "HTTPS certificate did not validate",
                 "Verify the certificate chain (a missing intermediate is the usual cause) with an external "
                 "checker such as SSL Labs. Browsers and Googlebot both refuse to load a site whose chain "
                 "does not validate."
                 + ("" if USING_SYSTEM_TRUST_STORE else
                    " NOTE: this machine's Python could not load the OS trust store, so confirm externally "
                    "before reporting this to a client."), certs)

        # 429 is rate limiting, which Google treats like a 5xx: it backs off
        # rather than dropping the URL. Bucketing it with 404s would tell the
        # client to delete links that are actually fine.
        errs = [{"url": u, "detail": p.error or f"HTTP {p.status}"} for u, p in self.c.pages.items()
                if (p.error and "SSL" not in p.error.upper()) or p.status >= 500 or p.status == 429]
        self.add("TECH.STATUS.5XX", "blocker", "P2", "Pages returned server errors, rate limits or failed to fetch",
                 "Fix the server errors. Googlebot slows crawling of the whole site when it hits 5xx, and "
                 "treats 429 the same way.", errs)
        c4 = [{"url": u, "detail": f"HTTP {p.status}"} for u, p in self.c.pages.items()
              if 400 <= p.status < 500 and p.status != 429]
        self.add("TECH.STATUS.4XX", "high", "P2", "Internally linked pages return 4xx",
                 "Fix or remove the links pointing at them; 410 anything permanently gone.", c4)
        chains = [{"url": u, "detail": " -> ".join(p.redirect_chain + [p.final_url])}
                  for u, p in self.c.pages.items() if len(p.redirect_chain) > 1]
        self.add("TECH.REDIRECT.CHAIN", "medium", "P2", "Redirect chains longer than one hop",
                 "Collapse every chain to a single 301 and update internal links to the final URL.", chains)
        self.add("TECH.REDIRECT.OFFSITE", "medium", "P2",
                 "Internal URLs redirect to another domain",
                 "These were linked as site pages but land on a third-party host, so they pass link "
                 "equity off the site and are excluded from the rest of this audit (the content at the "
                 "destination is not yours to grade). Confirm each one is deliberate; an affiliate or "
                 "tracking hop is fine, a page you thought you still owned is not.", self.offsite)

        if self.c.blocked:
            self.add("TECH.ROBOTS.BLOCKED_LINKED", "medium", "P2",
                     "Internally linked URLs are disallowed in robots.txt",
                     "Either the links or the Disallow rules are wrong. Note that a robots.txt-blocked page "
                     "can still be indexed URL-only, and its noindex tag will never be seen.",
                     [{"url": u, "detail": "linked internally but robots-disallowed"}
                      for u in self.c.blocked])

        # rendering dependency
        js_only = [{"url": u, "detail": f"{p.word_count} words in raw HTML, framework hint: "
                                        f"{p.js_framework_hint}"}
                   for u, p in self.html.items()
                   if p.js_framework_hint and p.word_count < 120]
        self.add("TECH.JS.CSR_SUSPECT", "high", "P2",
                 "Pages look client-side rendered: little text in the raw HTML response",
                 "Move these to SSR/SSG so title, meta, canonical, structured data and body copy are in the "
                 "initial HTML. Verify with Search Console URL Inspection (rendered HTML) and by comparing "
                 "the raw response to the rendered DOM in a browser.", js_only)
        js_nav = [{"url": u, "detail": l["href"][:120]}
                  for u, p in self.html.items() for l in p.internal_links if l.get("js")]
        self.add("TECH.JS.HREF_NAV", "medium", "P3",
                 "Navigation uses javascript: hrefs instead of real URLs",
                 "Crawlers only follow <a href> pointing at a real URL. Replace javascript: links.", js_nav)

    # -- P3 architecture ---------------------------------------------------
    def architecture(self):
        inbound = Counter()
        for u, p in self.html.items():
            for l in p.internal_links:
                inbound[normalise(l["href"])] += 1
        orphans = [{"url": u, "detail": "no inbound internal links found in crawl"}
                   for u in self.indexable
                   if inbound[normalise(u)] == 0 and normalise(u) != normalise(self.c.root)]
        self.add("ARCH.ORPHAN", "high", "P3", "Indexable pages have no inbound internal links",
                 "Every page that should rank needs at least one contextual internal link from a relevant "
                 "page. Orphans depend entirely on the sitemap and rarely perform.", orphans)

        deep = [{"url": u, "detail": f"{p.depth} clicks from home"}
                for u, p in self.indexable.items() if p.depth >= 4]
        self.add("ARCH.DEPTH", "medium", "P3", "Important pages sit four or more clicks from the homepage",
                 "Flatten the path with hub pages or nav/footer links. Depth correlates with how often a "
                 "page gets crawled.", deep)

        weak = [{"url": u, "detail": f"'{l['anchor'][:40]}' -> {l['href'][:90]}"}
                for u, p in self.html.items() for l in p.internal_links
                if l["anchor"].strip().lower() in WEAK_ANCHORS]
        self.add("ARCH.ANCHOR.WEAK", "low", "P3", "Internal links use non-descriptive anchor text",
                 "Anchor text is a relevance signal and an accessibility requirement. Replace 'click here' "
                 "and 'read more' with the destination's topic.", weak)

        nofollow_int = [{"url": u, "detail": l["href"][:110]}
                        for u, p in self.html.items() for l in p.internal_links
                        if "nofollow" in (l["rel"] or "").lower()]
        self.add("ARCH.NOFOLLOW.INTERNAL", "low", "P3", "Internal links carry rel=nofollow",
                 "Nofollow on internal links no longer sculpts PageRank; it just drops the signal. Remove it "
                 "and use noindex or robots.txt for pages you genuinely want excluded.", nofollow_int)

        redirected_links = []
        for u, p in self.html.items():
            for l in p.internal_links:
                t = normalise(l["href"])
                tp = self.c.pages.get(t)
                if tp and tp.redirect_chain:
                    redirected_links.append({"url": u, "detail": f"links to {t} which redirects"})
        self.add("ARCH.LINK.REDIRECTED", "low", "P3", "Internal links point at redirecting URLs",
                 "Point internal links straight at the final destination.", redirected_links[:40])

    # -- P4/P5 on-page -----------------------------------------------------
    def onpage(self):
        pages = self.indexable
        missing_title = [{"url": u, "detail": "no <title>"} for u, p in pages.items() if not p.title]
        self.add("ONPAGE.TITLE.MISSING", "high", "P5", "Pages have no title element",
                 "Every page needs a unique, descriptive <title>.", missing_title)

        titles = defaultdict(list)
        for u, p in pages.items():
            if p.title:
                titles[p.title.strip().lower()].append(u)
        titles = {k: self._collapse_canonical(v, pages) for k, v in titles.items()}
        dup_titles = [{"url": " | ".join(v[:4]), "detail": f"{len(v)} pages share the title '{k[:70]}'"}
                      for k, v in titles.items() if len(v) > 1]
        self.add("ONPAGE.TITLE.DUPLICATE", "high", "P5", "Duplicate titles across pages",
                 "Boilerplate titles are one of the triggers that make Google rewrite your title link, and "
                 "they signal duplicate content. Make each one page-specific.", dup_titles)

        boiler = [{"url": u, "detail": f"'{p.title}'"} for u, p in pages.items()
                  if p.title and p.title.strip().lower() in BOILERPLATE_TITLES]
        self.add("ONPAGE.TITLE.VAGUE", "medium", "P5", "Vague titles like 'Home' or 'Untitled'",
                 "Describe the page and include the brand.", boiler)

        long_titles = [{"url": u, "detail": f"{len(p.title)} chars: '{p.title[:80]}'"}
                       for u, p in pages.items() if p.title and len(p.title) > 65]
        self.add("ONPAGE.TITLE.LONG", "low", "P5", "Titles likely to be truncated in results",
                 "There is no character limit, but front-load the distinguishing words: Google truncates on "
                 "pixel width, around 60-65 characters.", long_titles)

        no_md = [{"url": u, "detail": "no meta description"} for u, p in pages.items()
                 if not p.meta_description]
        self.add("ONPAGE.META.MISSING", "medium", "P5", "Pages have no meta description",
                 "Google often writes its own snippet, but a good description wins the click on the queries "
                 "where it does use it. Generate them per page, never site-wide.", no_md)

        mds = defaultdict(list)
        for u, p in pages.items():
            if p.meta_description:
                mds[p.meta_description.strip().lower()].append(u)
        mds = {k: self._collapse_canonical(v, pages) for k, v in mds.items()}
        self.add("ONPAGE.META.DUPLICATE", "medium", "P5", "Duplicate meta descriptions",
                 "One description per page, summarising that page.",
                 [{"url": " | ".join(v[:4]), "detail": f"{len(v)} pages share a description"}
                  for k, v in mds.items() if len(v) > 1])

        no_h1 = [{"url": u, "detail": "no h1"} for u, p in pages.items() if not p.h1]
        self.add("ONPAGE.H1.MISSING", "medium", "P5", "Pages have no H1",
                 "A single visually dominant H1 helps Google pick the right title link and is an "
                 "accessibility requirement.", no_h1)
        multi_h1 = [{"url": u, "detail": f"{len(p.h1)} H1s: " + " / ".join(x[:30] for x in p.h1[:3])}
                    for u, p in pages.items() if len(p.h1) > 1]
        self.add("ONPAGE.H1.MULTIPLE", "low", "P5", "Pages have more than one H1",
                 "Not a ranking problem in itself, but usually a sign the template is fighting the content. "
                 "One H1 per page keeps the outline and screen-reader experience clean.", multi_h1)

        thin = [{"url": u, "detail": f"{p.word_count} words"} for u, p in pages.items()
                if p.word_count < 150]
        self.add("CONTENT.THIN", "medium", "P6", "Indexable pages have very little text",
                 "There is no word-count ranking factor, but a page with almost no text usually cannot "
                 "satisfy any query. Either build it out, consolidate it, or noindex it.", thin)

        dupes = defaultdict(list)
        for u, p in pages.items():
            if p.word_count > 120:
                dupes[p.text_hash].append(u)
        dupes = {k: self._collapse_canonical(v, pages) for k, v in dupes.items()}
        self.add("CONTENT.DUPLICATE", "high", "P6", "Pages share near-identical body copy",
                 "Consolidate into one page with a 301, or differentiate the copy. Pick one canonical.",
                 [{"url": " | ".join(v[:4]), "detail": f"{len(v)} pages, identical opening 400 words"}
                  for v in dupes.values() if len(v) > 1])

        # cannibalisation candidates: distinctive title tokens repeated across URLs
        stop = set("the a an and or for of to in on with your best how what why guide "
                   "top review reviews vs is are 2024 2025 2026".split())
        sig = defaultdict(list)
        for u, p in pages.items():
            if not p.title:
                continue
            toks = [t for t in re.findall(r"[a-z0-9]+", p.title.lower()) if t not in stop and len(t) > 3]
            if len(toks) >= 2:
                sig[tuple(sorted(toks[:4]))].append(u)
        self.add("CONTENT.CANNIBALISATION", "medium", "P4",
                 "Multiple pages appear to target the same query",
                 "Confirm in Search Console: filter Performance by the query and check the Pages tab. If two "
                 "URLs swap positions for one query, consolidate them with a 301 or deliberately "
                 "differentiate the intent.",
                 [{"url": " | ".join(v[:4]), "detail": "overlapping title topic: " + " ".join(k)}
                  for k, v in sig.items() if len(v) > 1])

        no_alt = [{"url": u, "detail": f"{n} of {len(p.images)} images"} for u, p in pages.items()
                  for n in [sum(1 for i in p.images if i["alt"] is None)] if n]
        self.add("ONPAGE.IMG.NO_ALT", "medium", "P5", "Images have no alt attribute",
                 "Alt text is how Google reads an image and how screen readers describe it. Describe the "
                 "image; use alt=\"\" only for purely decorative images.", no_alt)
        no_dims = [{"url": u, "detail": f"{n} images without width/height"} for u, p in pages.items()
                   for n in [sum(1 for i in p.images if not i["has_dims"])] if n > 2]
        self.add("PERF.IMG.NO_DIMS", "medium", "P8", "Images may not reserve layout space",
                 "Set width and height (or aspect-ratio) on every image so the browser reserves space. "
                 "This is the most common cause of Cumulative Layout Shift. Confirm before reporting: "
                 "this crawler does not load stylesheets, so an external rule sizing the container "
                 "already fixes it. Check the CLS figure in CrUX rather than trusting this count.",
                 no_dims)
        self.add("TECH.HTML.OVER_FETCH_LIMIT", "high", "P2", "HTML is larger than Googlebot's 2 MB fetch limit",
                 "Googlebot indexes only the first 2 MB of uncompressed HTML; anything after the cut-off "
                 "(content, links, structured data) is not indexed. Move inline data/SVG/scripts to external "
                 "files, paginate or trim the page, and keep critical content and JSON-LD early in the document.",
                 _over_fetch_limit(pages))
        # The first <img> in DOM order is almost always the header logo, which is
        # never the LCP element. Consider only the first image that is outside the
        # page chrome and big enough to be a plausible LCP candidate.
        lazy_first = []
        for u, p in pages.items():
            hero = next((i for i in p.images
                         if not i["in_chrome"]
                         and (i["width"] or 9999) >= 200
                         and (i["height"] or 9999) >= 100), None)
            if hero and hero["loading"] == "lazy":
                lazy_first.append({"url": u,
                                   "detail": f"first non-chrome image "
                                             f"{hero['src'][:80]} has loading=lazy"})
        # Not "high": without rendering the page this cannot know which element
        # is actually LCP, or whether the candidate is even above the fold.
        # It is a lead to verify in PageSpeed, not a proven defect.
        self.add("PERF.LCP.LAZY_HERO", "medium", "P8",
                 "A large image is lazy-loaded and may be the LCP element",
                 "Confirm in PageSpeed Insights which element is LCP before changing anything: a "
                 "lazy-loaded image below the fold is correct, and this crawler cannot see the fold. "
                 "If it IS the LCP element, loading=lazy directly delays LCP, so load it eagerly with "
                 "fetchpriority=\"high\" and lazy-load only what is genuinely below the fold.", lazy_first)

        no_vp = [{"url": u, "detail": "no viewport meta"} for u, p in pages.items() if not p.viewport]
        self.add("ONPAGE.VIEWPORT", "high", "P8", "Pages have no viewport meta tag",
                 'Add <meta name="viewport" content="width=device-width, initial-scale=1">. Without it '
                 "mobile rendering breaks, and Google indexes the mobile version.", no_vp)

        mixed = [{"url": u, "detail": p.mixed_content[0][:100]} for u, p in pages.items()
                 if p.mixed_content]
        self.add("TECH.MIXED_CONTENT", "medium", "P2", "HTTPS pages load resources over HTTP",
                 "Browsers block or downgrade mixed content. Serve every asset over HTTPS.", mixed)

    # -- canonical & robots directives ------------------------------------
    def canonicals(self):
        pages = self.html
        no_canon = [{"url": u, "detail": "no rel=canonical"} for u, p in pages.items() if not p.canonical]
        self.add("TECH.CANONICAL.MISSING", "medium", "P2", "Pages have no rel=canonical",
                 "Add a self-referencing absolute canonical in <head> on every indexable page. It is a hint, "
                 "not a directive, so the point is to remove ambiguity rather than to command Google.",
                 no_canon)
        multi = [{"url": u, "detail": f"{len(p.canonical)} canonical tags"} for u, p in pages.items()
                 if len(p.canonical) > 1]
        self.add("TECH.CANONICAL.MULTIPLE", "high", "P2", "Pages declare more than one canonical",
                 "Google ignores all of them when they conflict. Emit exactly one.", multi)
        in_body = [{"url": u, "detail": "canonical found in <body>"} for u, p in pages.items()
                   if p.canonical_in_body]
        self.add("TECH.CANONICAL.IN_BODY", "high", "P2", "Canonical tag is in the body, not the head",
                 "A canonical outside <head> is ignored. Move it into <head>.", in_body)
        relative = [{"url": u, "detail": c} for u, p in pages.items() for c in p.canonical
                    if not urlparse(c).netloc]
        self.add("TECH.CANONICAL.RELATIVE", "medium", "P2", "Canonical is not an absolute URL",
                 "Use the full absolute URL including scheme and host.", relative)
        conflict = [{"url": u, "detail": f"noindex + canonical -> {p.canonical[0]}"}
                    for u, p in pages.items() if self._noindex(p) and p.canonical
                    and normalise(p.canonical[0]) != normalise(u)]
        self.add("TECH.CANONICAL.NOINDEX_CONFLICT", "high", "P2",
                 "Page is noindex and also canonicalises elsewhere",
                 "These directives contradict each other and Google's handling is unpredictable. Choose one: "
                 "noindex to drop the page, or canonical to consolidate it.", conflict)
        cross = [{"url": u, "detail": p.canonical[0]} for u, p in pages.items()
                 if p.canonical and not same_site(p.canonical[0], self.c.root_host)]
        self.add("TECH.CANONICAL.CROSS_DOMAIN", "medium", "P2", "Canonical points to another domain",
                 "Legitimate for syndication, otherwise it hands your rankings away. Verify it is "
                 "deliberate.", cross)
        bad_target = []
        for u, p in pages.items():
            if not p.canonical:
                continue
            t = normalise(p.canonical[0])
            tp = self.c.pages.get(t)
            if tp and (tp.status >= 400 or tp.redirect_chain):
                bad_target.append({"url": u, "detail": f"canonical -> {t} (HTTP {tp.status}"
                                                       f"{', redirects' if tp.redirect_chain else ''})"})
        self.add("TECH.CANONICAL.BAD_TARGET", "high", "P2",
                 "Canonical points at a URL that errors or redirects",
                 "Point the canonical at the final 200 URL.", bad_target)

        noindex_pages = [{"url": u, "detail": p.robots_meta or p.x_robots_tag}
                         for u, p in pages.items() if self._noindex(p)]
        self.add("TECH.NOINDEX.PRESENT", "info", "P2", "Pages carry noindex (verify each is intentional)",
                 "Review this list. An accidental noindex on a template is the single most common cause of a "
                 "site vanishing from search.", noindex_pages)
        nosnippet = [{"url": u, "detail": p.robots_meta or p.x_robots_tag} for u, p in pages.items()
                     if "nosnippet" in (p.robots_meta + p.x_robots_tag).lower()]
        self.add("GEO.NOSNIPPET", "high", "P9", "Pages use nosnippet",
                 "nosnippet removes the page from snippets and from Google's AI surfaces, which also removes "
                 "it as a cited source. Drop it, or use max-snippet / data-nosnippet to protect only the "
                 "specific text you care about.", nosnippet)

    # -- P7 structured data ------------------------------------------------
    def structured_data(self):
        pages = self.html
        errs = [{"url": u, "detail": e} for u, p in pages.items() for e in p.jsonld_errors]
        self.add("SD.PARSE_ERROR", "high", "P7", "JSON-LD blocks do not parse",
                 "Invalid JSON means the whole block is discarded. Validate every block; a trailing comma or "
                 "an unescaped quote is usually the cause.", errs)

        present_types = defaultdict(set)
        for u, p in pages.items():
            for block in p.jsonld:
                for node, _nested in flatten_jsonld(block):
                    for t in types_of(node):
                        present_types[u].add(t.split("/")[-1])

        no_sd = [{"url": u, "detail": "no JSON-LD"} for u, p in pages.items()
                 if not p.jsonld and u in self.indexable]
        self.add("SD.MISSING", "medium", "P7", "Indexable pages carry no structured data",
                 "Add the JSON-LD type that matches the page: Article/BlogPosting for posts, Product for "
                 "products, LocalBusiness for a location, Organization + WebSite on the homepage, "
                 "BreadcrumbList everywhere below the root.", no_sd)

        missing_props = []
        for u, p in pages.items():
            for block in p.jsonld:
                for node, nested in flatten_jsonld(block):
                    for t in types_of(node):
                        t = t.split("/")[-1]
                        for req in SCHEMA_REQUIRED.get(t, []):
                            if nested and req in NESTED_EXEMPT:
                                continue
                            if req not in node:
                                missing_props.append({"url": u,
                                                      "detail": f"{t} missing required '{req}'"})
                    # AggregateRating needs one of ratingCount/reviewCount; a
                    # plain required-list check cannot express "one of".
                    if "AggregateRating" in [t.split("/")[-1] for t in types_of(node)] \
                            and not ({"ratingCount", "reviewCount"} & set(node)):
                        missing_props.append(
                            {"url": u, "detail": "AggregateRating missing both ratingCount and reviewCount "
                                                 "(Google requires one of them)"})
        self.add("SD.MISSING_REQUIRED", "high", "P7",
                 "Structured data is missing properties Google marks required",
                 "Without the required properties the item is ineligible for the rich result. Confirm each "
                 "in the Rich Results Test.", missing_props)

        no_context = []
        for u, p in pages.items():
            for block in p.jsonld:
                if isinstance(block, dict) and "@context" not in block:
                    no_context.append({"url": u, "detail": "JSON-LD block without @context"})
        self.add("SD.NO_CONTEXT", "medium", "P7", "JSON-LD block has no @context",
                 'Every top-level block needs "@context": "https://schema.org".', no_context)

        retired = [{"url": u, "detail": f"{t}: {SCHEMA_RETIRED_RICH_RESULT[t]}"}
                   for u, ts in present_types.items() for t in ts if t in SCHEMA_RETIRED_RICH_RESULT]
        self.add("SD.RETIRED_RICH_RESULT", "info", "P7",
                 "Schema types whose Google rich result was retired",
                 "Keep them if you want the machine-readable semantics for answer engines; just do not "
                 "expect a Google rich result. Do not spend effort adding more.", retired)

        root = normalise(self.c.root)
        root_page = self.html.get(root)
        if root_page:
            home_types = present_types.get(root, set())
            for t, fid in (("Organization", "SD.HOME.NO_ORGANIZATION"),
                           ("WebSite", "SD.HOME.NO_WEBSITE")):
                if t not in home_types:
                    self.add(fid, "medium", "P7", f"Homepage has no {t} schema",
                             f"Add {t} JSON-LD to the homepage. Organization defines the entity (name, logo, "
                             "sameAs profiles) that both Google's Knowledge Graph and answer engines use to "
                             "recognise the brand; WebSite sets the site name in results.",
                             [{"url": root, "detail": f"no {t}"}])
        inner_no_bc = [{"url": u, "detail": "no BreadcrumbList"} for u in self.indexable
                       if normalise(u) != root and "BreadcrumbList" not in present_types.get(u, set())
                       and urlparse(u).path.strip("/").count("/") >= 1]
        self.add("SD.NO_BREADCRUMB", "low", "P7", "Nested pages have no BreadcrumbList schema",
                 "BreadcrumbList replaces the raw URL in results with a readable hierarchy and reinforces "
                 "site structure.", inner_no_bc)

        og_missing = [{"url": u, "detail": "missing " + ", ".join(
            m for m in ("og:title", "og:description", "og:image", "og:url") if m not in p.og)}
            for u, p in self.indexable.items()
            if any(m not in p.og for m in ("og:title", "og:description", "og:image", "og:url"))]
        self.add("SD.OG.INCOMPLETE", "low", "P7", "Open Graph tags incomplete",
                 "Open Graph controls how the page renders when shared, including in Slack, LinkedIn and "
                 "many AI chat surfaces. Set og:title, og:description, og:image, og:url.", og_missing)

    # -- international -----------------------------------------------------
    def international(self):
        pages = self.html
        have = {u: p for u, p in pages.items() if p.hreflang}
        if not have:
            return
        bad_codes, rel_urls, no_xdefault, no_return = [], [], [], []
        for u, p in have.items():
            codes = [c for c, _ in p.hreflang]
            if "x-default" not in [c.lower() for c in codes]:
                no_xdefault.append({"url": u, "detail": "no x-default"})
            for c, href in p.hreflang:
                if c.lower() == "x-default":
                    continue
                why = hreflang_problem(c)
                if why:
                    bad_codes.append({"url": u, "detail": f"invalid hreflang '{c}': {why}"})
                if not urlparse(href).netloc:
                    rel_urls.append({"url": u, "detail": f"relative hreflang href '{href}'"})
        no_self, unverified = [], []
        for u, p in have.items():
            # Google requires a self-referencing entry in every cluster. The fix
            # text has always said "including itself"; nothing actually checked it.
            if not any(c.lower() != "x-default" and normalise(href) == normalise(u)
                       for c, href in p.hreflang):
                no_self.append({"url": u, "detail": "hreflang set does not include this page"})
            for c, href in p.hreflang:
                t = normalise(href)
                tp = have.get(t)
                if tp is None:
                    # Target was never crawled, so bidirectionality is unknown.
                    # Skipping it silently let a genuinely one-way annotation pass
                    # clean; an unverified check is a finding, not a pass.
                    unverified.append({"url": u, "detail": f"{t} was not crawled, return tag unverified"})
                elif not any(normalise(h) == normalise(u) for _, h in tp.hreflang):
                    no_return.append({"url": u, "detail": f"{t} does not link back (no return tag)"})
        self.add("INTL.HREFLANG.INVALID_CODE", "high", "P3b", "Invalid hreflang language/region codes",
                 "The format is language[-script][-region]: ISO 639-1 language, optional ISO 15924 "
                 "script (zh-Hant and zh-Hans are supported), optional ISO 3166-1 alpha-2 region. "
                 "Google ignores an invalid value entirely, and the ones that look right are the "
                 "dangerous ones: the United Kingdom is GB, not UK, and EU and UN are not regions at "
                 "all. Note that bare 'uk' and 'eu' ARE valid languages (Ukrainian and Basque), so "
                 "check what the author meant before calling one of those a bug.", bad_codes)
        self.add("INTL.HREFLANG.RELATIVE", "medium", "P3b", "hreflang hrefs are relative",
                 "hreflang requires fully qualified URLs.", rel_urls)
        self.add("INTL.HREFLANG.NO_XDEFAULT", "low", "P3b", "hreflang set has no x-default",
                 "Add x-default pointing at the language selector or global fallback page.", no_xdefault)
        self.add("INTL.HREFLANG.NO_RETURN", "high", "P3b", "hreflang annotations are not bidirectional",
                 "Every page in a cluster must list every other page in the cluster, including itself. "
                 "Google discards one-way annotations.", no_return)
        self.add("INTL.HREFLANG.NO_SELF", "high", "P3b", "hreflang set omits a self-reference",
                 "Every page must list itself in its own hreflang set, with its own language code. "
                 "Google treats a set without a self-reference as incomplete.", no_self)
        self.add("INTL.HREFLANG.UNVERIFIED", "info", "P3b",
                 "hreflang return tags could not be verified",
                 "These targets were outside the crawl (other host, deeper than the depth limit, or "
                 "robots-blocked), so bidirectionality is unknown rather than confirmed. Re-run with "
                 "a wider crawl, or check these by hand before signing off the cluster.", unverified)
        no_lang = [{"url": u, "detail": "no lang attribute on <html>"} for u, p in pages.items()
                   if not p.lang]
        self.add("INTL.LANG.MISSING", "low", "P3b", "<html> has no lang attribute",
                 "Set lang so assistive tech and language detection are unambiguous.", no_lang)

    # -- GEO extractability ------------------------------------------------
    def geo(self):
        pages = self.indexable
        # heading-as-question density: answer engines match on question-shaped headings
        no_q = []
        for u, p in pages.items():
            if p.word_count < 400:
                continue
            # utility surfaces only: marketing pages use claim headings (taste-floor section 1)
            if not (re.search(r"/(blog|articles?|docs|guides)(/|$)", urlparse(u).path, re.I) or any(
                    "article" in n.lower() or "blogposting" in n.lower()
                    for b in p.jsonld for n, _ in flatten_jsonld(b))):
                continue
            qs = sum(1 for lvl, t in p.headings if lvl in (2, 3) and
                     (t.strip().endswith("?") or re.match(r"^(what|how|why|when|where|who|which|can|do|does|is|are)\b",
                                                          t.strip(), re.I)))
            if qs == 0:
                no_q.append({"url": u, "detail": f"{p.word_count} words, no question-shaped H2/H3"})
        self.add("GEO.STRUCTURE.NO_QUESTION_HEADINGS", "low", "P9",
                 "Long articles and docs have no question-shaped subheadings",
                 "Answer engines retrieve passages, not pages. A heading with "
                 "a direct, self-contained answer immediately under it is the most reliable extractable "
                 "unit. Checked on article and docs pages only; marketing pages use a claim heading whose first "
                 "sentence answers the question. Phrase article and docs headings as the reader's question where they match real queries. Aim for one short paragraph; the "
                 "40-60 word figure the industry quotes is a drafting convention, not a measured "
                 "optimum, so do not report a word count as a defect.", no_q)

        no_date = [{"url": u, "detail": "no datePublished/dateModified in structured data"}
                   for u, p in pages.items() if p.word_count > 400 and not any(
                       "datePublished" in n or "dateModified" in n
                       for b in p.jsonld for n, _ in flatten_jsonld(b))]
        self.add("GEO.FRESHNESS.NO_DATE", "medium", "P9",
                 "Substantial pages expose no machine-readable published/modified date",
                 "Recency is a documented retrieval signal across answer engines. Emit datePublished and "
                 "dateModified in JSON-LD and show a visible 'last updated' date that matches. Never bump "
                 "the date without changing the content.", no_date)

        no_author = [{"url": u, "detail": "no author in structured data"}
                     for u, p in pages.items() if p.word_count > 600 and not any(
                         "author" in n for b in p.jsonld for n, _ in flatten_jsonld(b))]
        self.add("GEO.AUTHOR.MISSING", "low", "P9", "Long-form pages have no machine-readable author",
                 "Name a real author with credentials, in both visible copy and Article.author. Attribution "
                 "is what lets a model treat the claim as sourced rather than anonymous.", no_author)

        walls = [{"url": u, "detail": f"only {p.word_count} words but {len(p.internal_links)} links"}
                 for u, p in pages.items()
                 if p.word_count < 300 and len(p.internal_links) > 60]
        self.add("GEO.CONTENT.NAV_HEAVY", "low", "P9",
                 "Pages are mostly navigation with little substantive text",
                 "There is nothing here for a model to quote. Either add real content or accept the page is "
                 "a router, not an answer.", walls)

    # -- run ---------------------------------------------------------------
    def run(self) -> list[Finding]:
        self.crawl_index()
        self.architecture()
        self.onpage()
        self.canonicals()
        self.structured_data()
        self.international()
        self.geo()
        self.findings.sort(key=lambda f: (SEV_ORDER[f.severity], -f.count))
        return self.findings


# ---------------------------------------------------------------------------
# Protocol / host probes
# ---------------------------------------------------------------------------

def protocol_probes(root: str, session: requests.Session, timeout: int) -> dict:
    facts: dict = {}
    p = urlparse(root)
    host = p.netloc

    def probe(url, allow_redirects=True):
        try:
            r = session.get(url, timeout=timeout, allow_redirects=allow_redirects)
            return r
        except Exception:
            return None

    if p.scheme == "https":
        r = probe(f"http://{host}/")
        if r is not None and urlparse(r.url).scheme != "https":
            facts["http_no_redirect"] = {"url": f"http://{host}/",
                                         "detail": f"ends at {r.url} (HTTP {r.status_code})"}

    # A split is *both* hosts serving 200. Probing only the other host and
    # following redirects flags every site that canonicalises the opposite way
    # from the URL we happened to be pointed at, which is not a defect.
    other = host[4:] if host.startswith("www.") else f"www.{host}"
    a = probe(f"{p.scheme}://{host}/", allow_redirects=False)
    b = probe(f"{p.scheme}://{other}/", allow_redirects=False)
    if (a is not None and b is not None
            and a.status_code == 200 and b.status_code == 200):
        facts["www_split"] = {"url": f"{p.scheme}://{other}/",
                              "detail": f"both {host} and {other} return 200; neither redirects "
                                        f"to the other"}

    rand = f"{p.scheme}://{host}/iyara-seo-audit-{int(time.time())}-does-not-exist"
    r = probe(rand)
    if r is not None and r.status_code == 200:
        facts["soft_404"] = {"url": rand, "detail": "non-existent URL returns HTTP 200 (soft 404)"}

    for path in ("/about", "/contact", "/blog", "/services"):
        a = probe(f"{p.scheme}://{host}{path}", allow_redirects=False)
        b = probe(f"{p.scheme}://{host}{path}/", allow_redirects=False)
        if a is not None and b is not None and a.status_code == 200 and b.status_code == 200:
            facts["trailing_slash_split"] = {
                "url": f"{p.scheme}://{host}{path}",
                "detail": f"both {path} and {path}/ return 200 with no redirect"}
            break
    return facts


# ---------------------------------------------------------------------------
# Output
# ---------------------------------------------------------------------------

def write_summary(path, root, pages, findings, robots, sm_meta, started):
    sev_counts = Counter(f.severity for f in findings)
    lines = [
        f"# SEO/GEO audit — {root}",
        "",
        f"- Run: {started.isoformat(timespec='seconds')}",
        f"- URLs fetched: {len(pages)}",
        f"- Indexable HTML pages: {sum(1 for p in pages.values() if p.status == 200 and 'html' in p.content_type)}",
        f"- robots.txt: HTTP {robots.status or 'error'}",
        f"- Sitemap files: {len(sm_meta['files'])} ({sm_meta['total_urls']} URLs)",
        "",
        "## Finding counts",
        "",
        "| Severity | Count |",
        "|---|---|",
    ]
    for s in ("blocker", "high", "medium", "low", "info"):
        lines.append(f"| {s} | {sev_counts.get(s, 0)} |")
    lines += ["", "## Findings (worst first)", ""]
    for f in findings:
        lines.append(f"### [{f.severity.upper()}] {f.id} — {f.title}  ·  {f.count} affected  ·  phase {f.phase}")
        lines.append("")
        lines.append(f"**Fix:** {f.fix}")
        lines.append("")
        for e in f.evidence[:8]:
            lines.append(f"- `{e['url']}` — {e['detail']}")
        if f.count > 8:
            lines.append(f"- ...and {f.count - 8} more (see findings.json)")
        lines.append("")
    with open(path, "w", encoding="utf-8") as fh:
        fh.write("\n".join(lines))


def main():
    ap = argparse.ArgumentParser(description="Deterministic SEO/GEO auditor")
    ap.add_argument("url")
    ap.add_argument("--max-pages", type=int, default=150)
    ap.add_argument("--depth", type=int, default=4)
    ap.add_argument("--workers", type=int, default=8)
    ap.add_argument("--timeout", type=int, default=25)
    ap.add_argument("--delay", type=float, default=0.0, help="seconds between batches")
    ap.add_argument("--ua", default=UA_DEFAULT)
    ap.add_argument("--ignore-robots", action="store_true",
                    help="crawl robots-disallowed paths (only for sites you own)")
    ap.add_argument("--out", default=None)
    args = ap.parse_args()

    started = datetime.now(timezone.utc)
    root = args.url if "://" in args.url else "https://" + args.url
    host = urlparse(root).netloc.replace(":", "_")
    out = args.out or os.path.join(os.getcwd(), f"seo-audit-{host}")
    os.makedirs(out, exist_ok=True)

    sess = requests.Session()
    sess.headers.update({"User-Agent": args.ua})

    print(f"[1/5] robots.txt + protocol probes  {root}")
    robots = Robots(root, sess)
    protocol = protocol_probes(root, sess, args.timeout)

    print("[2/5] sitemaps")
    declared = list(robots.sitemaps)
    candidates = list(declared)
    for guess in ("/sitemap.xml", "/sitemap_index.xml", "/sitemap-index.xml", "/sitemap.xml.gz"):
        candidates.append(urljoin(root, guess))
    sm_urls, sm_meta, sm_problems = fetch_sitemaps(sess, candidates, declared=set(declared))
    print(f"      {len(sm_meta['files'])} sitemap file(s), {len(sm_urls)} URLs")

    print(f"[3/5] crawling (max {args.max_pages} pages, depth {args.depth})")
    crawler = Crawler(root, args, robots)
    # seed from sitemap so orphan detection is meaningful
    for u in sm_urls[: args.max_pages]:
        n = normalise(u)
        if n not in crawler.seen and same_site(n, crawler.root_host):
            crawler.seen.add(n)
            crawler.queue.append((n, 1))
    crawler.run()
    print(f"      fetched {len(crawler.pages)} URLs")

    print("[4/5] analysing")
    findings = Analyzer(crawler, robots, sm_urls, sm_meta, sm_problems, protocol).run()

    print("[5/5] writing output")
    with open(os.path.join(out, "pages.json"), "w", encoding="utf-8") as fh:
        json.dump({u: asdict(p) for u, p in crawler.pages.items()}, fh, indent=1)
    with open(os.path.join(out, "findings.json"), "w", encoding="utf-8") as fh:
        json.dump({
            "root": root,
            "generated": started.isoformat(timespec="seconds"),
            "pages_fetched": len(crawler.pages),
            "sitemap_urls": len(sm_urls),
            "robots_status": robots.status,
            "findings": [asdict(f) for f in findings],
        }, fh, indent=1)
    write_summary(os.path.join(out, "summary.md"), root, crawler.pages, findings,
                  robots, sm_meta, started)

    sev = Counter(f.severity for f in findings)
    print(f"\nDone -> {out}")
    print(f"  blocker {sev.get('blocker',0)}  high {sev.get('high',0)}  "
          f"medium {sev.get('medium',0)}  low {sev.get('low',0)}  info {sev.get('info',0)}")
    return 1 if sev.get("blocker") else 0


def _selftest():
    """Assert the pure logic. Run: python seo_audit.py --selftest"""
    assert normalise("HTTPS://Example.com/a//b?utm_source=x&z=1#frag") == "https://example.com/a/b?z=1"
    assert normalise("https://Example.com:443/a") == "https://example.com/a"
    assert normalise("http://Example.com") == "http://example.com/"
    assert same_site("https://www.a.com/x", "a.com")
    assert not same_site("https://b.com/x", "a.com")

    r = Robots.__new__(Robots)
    r.body = ("User-agent: *\nDisallow: /admin\n\nUser-agent: GPTBot\nDisallow: /\n"
              "Sitemap: https://e.com/s.xml\nCrawl-delay: 5\n")
    r.groups, r.sitemaps = {}, []
    r.crawl_delay_present = r.noindex_directive_present = False
    r._parse()
    assert r.sitemaps == ["https://e.com/s.xml"], r.sitemaps
    assert r.crawl_delay_present
    assert r.blocks_root("GPTBot"), r.groups
    assert not r.blocks_root("Googlebot"), r.groups

    # RFC 9309 2.2.2 path precedence. urllib.robotparser fails the first two:
    # it applies rules in file order, so an Allow exception under a blanket
    # Disallow: / reads as blocked and the audit invents a robots defect.
    r2 = Robots.__new__(Robots)
    r2.body = ("User-agent: *\nDisallow: /\nAllow: /public/page.html\n"
               "Allow: /docs/\nDisallow: /docs/secret\n"
               "Disallow: /reports/*.pdf$\n")
    r2.groups, r2.sitemaps = {}, []
    r2.crawl_delay_present = r2.noindex_directive_present = False
    r2.unreachable = False
    r2._parse()
    assert r2.can_fetch("Googlebot", "https://e.com/public/page.html")   # longest match wins
    assert r2.can_fetch("Googlebot", "https://e.com/docs/intro")
    assert not r2.can_fetch("Googlebot", "https://e.com/docs/secret")    # more specific disallow
    assert not r2.can_fetch("Googlebot", "https://e.com/")              # blanket still applies
    assert not r2.can_fetch("Googlebot", "https://e.com/reports/q3.pdf")   # * spans, $ anchors
    # Equal-length rules tie and Allow wins, so /docs/ (7) beats nothing here;
    # the anchored rule stops matching once a query string follows the .pdf.
    assert r2.can_fetch("Googlebot", "https://e.com/docs/a.pdf")

    # Group selection is one-directional on the product token: Googlebot-News
    # inherits its own group, plain Googlebot must NOT inherit -News's rules.
    r3 = Robots.__new__(Robots)
    r3.body = "User-agent: Googlebot-News\nDisallow: /\n\nUser-agent: *\nDisallow:\n"
    r3.groups, r3.sitemaps = {}, []
    r3.crawl_delay_present = r3.noindex_directive_present = False
    r3.unreachable = False
    r3._parse()
    assert not r3.can_fetch("Googlebot-News", "https://e.com/x")
    assert r3.can_fetch("Googlebot", "https://e.com/x")

    # 5xx robots.txt = "unreachable" = assume complete disallow, not allow-all.
    r4 = Robots.__new__(Robots)
    r4.groups, r4.sitemaps = {}, []
    r4.unreachable = True
    assert not r4.can_fetch("Googlebot", "https://e.com/x")

    # Asset-block detection. The old check read every group's rules and threw
    # away the directive type, so both of these produced a false "high".
    r5 = Robots.__new__(Robots)
    r5.body = ("User-agent: *\nDisallow: /assets/\nAllow: /assets/\n\n"
               "User-agent: SemrushBot\nDisallow: /static/app.js\n")
    r5.groups, r5.sitemaps = {}, []
    r5.crawl_delay_present = r5.noindex_directive_present = False
    r5.unreachable = False
    r5._parse()
    gb = r5.group_for("Googlebot")
    blocked = [d for k, d in gb["rules"]
               if k == "disallow" and re.search(r"\.(css|js)\b|/_next/|/static/|/assets/", d, re.I)
               and not r5.can_fetch("Googlebot", "https://e.com" + probe_path(d))]
    assert blocked == [], blocked          # Allow ties and wins; SemrushBot is not our group
    assert probe_path("/*.css$") == "/x.css"

    nodes = flatten_jsonld({"@graph": [{"@type": "Organization", "name": "x"},
                                       {"@type": ["WebSite", "Thing"], "url": "u"}]})
    assert {t for n, _ in nodes for t in types_of(n)} == {"Organization", "WebSite", "Thing"}
    # @graph children are containers-deep but not nested for Google's purposes
    assert all(nested is False for _, nested in nodes)
    # a Review inside a Product IS nested, so itemReviewed may be omitted
    prod = flatten_jsonld({"@type": "Product", "name": "p",
                           "review": {"@type": "Review", "author": "a"}})
    assert [nested for n, nested in prod if "Review" in types_of(n)] == [True]

    soup = BeautifulSoup("<html><body><p>hello world</p><script>var a=1</script></body></html>", "lxml")
    assert visible_text(soup) == "hello world"

    # Regression: rel must be matched whether bs4 gives a list or a string.
    # The string path used to iterate characters and silently find nothing,
    # producing a false "no canonical" on every page of a site that had one.
    s2 = BeautifulSoup('<link rel="canonical" href="/a"><link rel="alternate stylesheet" href="/b">',
                       "lxml")
    links = s2.find_all("link")
    assert rel_has(links[0], "canonical")
    assert not rel_has(links[0], "alternate")
    assert rel_has(links[1], "alternate") and rel_has(links[1], "stylesheet")

    class _FakeTag:                      # the string-valued rel path
        def get(self, _k):
            return "canonical"
    assert rel_has(_FakeTag(), "canonical")

    # End to end through parse_page: the real page shape that regressed.
    import datetime as _dt
    resp = requests.Response()
    resp._content = (b'<html><head><link rel="canonical" href="https://e.com/x"/>'
                     b'<link rel="alternate" hreflang="fr" href="https://e.com/fr/x"/>'
                     b'<title>t</title></head><body><h1>h</h1></body></html>')
    resp.status_code = 200
    resp.url = "https://e.com/x"
    resp.headers["Content-Type"] = "text/html; charset=utf-8"
    resp.elapsed = _dt.timedelta(milliseconds=10)
    pg = parse_page("https://e.com/x", 0, resp, "e.com")
    assert pg.canonical == ["https://e.com/x"], pg.canonical
    assert not pg.canonical_in_body
    assert pg.hreflang == [("fr", "https://e.com/fr/x")], pg.hreflang

    # Regression: a redirect is not a page. Requesting the non-canonical host
    # and landing on the canonical one used to store the same document twice,
    # which fabricated duplicate-title/meta/content and cannibalisation
    # findings on sites that were correctly consolidated.
    def _pg(url, final):
        q = Page(url=url, depth=0)
        q.status, q.content_type, q.final_url = 200, "text/html", final
        return q
    dedup, offsite = Analyzer._dedupe_redirect_aliases({
        "https://e.com/":     _pg("https://e.com/", "https://www.e.com/"),
        "https://www.e.com/": _pg("https://www.e.com/", "https://www.e.com/"),
        "https://www.e.com/plans/x": _pg("https://www.e.com/plans/x", "https://www.e.com/pricing"),
        "https://www.e.com/pricing": _pg("https://www.e.com/pricing", "https://www.e.com/pricing"),
        "https://www.e.com/only-via-redirect": _pg("https://www.e.com/only-via-redirect",
                                                   "https://www.e.com/kept"),
        # follows a redirect off-site: someone else's HTML, not the client's page
        "https://www.e.com/go/partner": _pg("https://www.e.com/go/partner",
                                            "https://partner.io/landing"),
    }, "e.com")
    assert set(dedup) == {"https://www.e.com/", "https://www.e.com/pricing",
                          "https://www.e.com/only-via-redirect"}, sorted(dedup)
    assert [o["url"] for o in offsite] == ["https://www.e.com/go/partner"], offsite

    # Regression: query variants that canonicalise to one page are that page.
    # /contact?service=x -> canonical /contact used to surface as duplicate
    # title, meta and body copy on a correctly consolidated site.
    def _cpg(url, canonical):
        q = _pg(url, url)
        q.canonical = [canonical] if canonical else []
        return q
    cpages = {
        "https://e.com/contact": _cpg("https://e.com/contact", "https://e.com/contact"),
        "https://e.com/contact?service=a": _cpg("https://e.com/contact?service=a", "https://e.com/contact"),
        "https://e.com/contact?service=b": _cpg("https://e.com/contact?service=b", "https://e.com/contact"),
        "https://e.com/about": _cpg("https://e.com/about", None),
    }
    assert Analyzer._collapse_canonical(list(cpages)[:3], cpages) == ["https://e.com/contact"]
    assert len(Analyzer._collapse_canonical(list(cpages), cpages)) == 2

    # Regression: 404s on speculatively-probed sitemap paths are not defects.
    # Only sitemaps the site actually declares (robots.txt, or a child of an
    # index) count as broken when they fail.
    class _SMSession:
        def get(self, url, **_kw):
            r = requests.Response()
            r.url = url
            if url.endswith("/sitemap.xml"):
                r.status_code = 200
                r._content = (b'<?xml version="1.0"?><urlset><url>'
                              b'<loc>https://e.com/a</loc></url></urlset>')
            else:
                r.status_code = 404
                r._content = b""
            return r
    guesses = [f"https://e.com{g}" for g in
               ("/sitemap.xml", "/sitemap_index.xml", "/sitemap-index.xml", "/sitemap.xml.gz")]
    _u, _m, probs = fetch_sitemaps(_SMSession(), guesses, declared=set())
    assert probs == [], probs
    assert _u == ["https://e.com/a"], _u
    # but a sitemap named in robots.txt that 404s is still reported
    _u2, _m2, probs2 = fetch_sitemaps(_SMSession(), ["https://e.com/missing.xml"],
                                      declared={"https://e.com/missing.xml"})
    assert len(probs2) == 1 and "404" in probs2[0][1], probs2

    # a nested sitemap index is a problem, and lastmod must be W3C Datetime
    class _NestSession:
        pages = {"https://e.com/i.xml": b'<sitemapindex><sitemap><loc>https://e.com/n.xml</loc></sitemap></sitemapindex>',
                 "https://e.com/n.xml": b'<sitemapindex><sitemap><loc>https://e.com/p.xml</loc></sitemap></sitemapindex>',
                 "https://e.com/p.xml": (b'<urlset><url><loc>https://e.com/a</loc><lastmod>2026-12-11T10:00:00</lastmod></url>'
                                          b'<url><loc>https://e.com/b</loc><lastmod>2026-12-11</lastmod></url>'
                                          b'<url><loc>https://e.com/c</loc><lastmod>2026-12-11T10:00:00+04:00</lastmod></url></urlset>')}
        def get(self, url, **_kw):
            r = requests.Response()
            r.url, r.status_code, r._content = url, 200, self.pages[url]
            return r
    _u5, _m5, probs5 = fetch_sitemaps(_NestSession(), ["https://e.com/i.xml"], declared={"https://e.com/i.xml"})
    assert [p for p in probs5 if "nested" in p[1]] == [("https://e.com/n.xml", "nested sitemap index (Google supports only a flat index)")], probs5
    assert _m5["bad_lastmod"] == 1 and len(_u5) == 3, (_m5, _u5)
    assert W3C_DATETIME.match("2026-12-11T06:00:00.123Z") and not W3C_DATETIME.match("2026-13-45")
    # Regression: an SPA catch-all that serves index.html at /sitemap.xml is NOT
    # a sitemap. bs4's xml parser does not raise on HTML, so this used to count
    # as a valid sitemap file and suppress the "No XML sitemap" finding on
    # exactly the sites that are missing one.
    class _HtmlSession:
        def get(self, url, **_kw):
            r = requests.Response()
            r.url, r.status_code = url, 200
            r._content = b"<!doctype html><html><body><div id=root></div></body></html>"
            return r
    _u3, _m3, probs3 = fetch_sitemaps(_HtmlSession(), ["https://e.com/sitemap.xml"],
                                      declared={"https://e.com/sitemap.xml"})
    assert _m3["files"] == [], _m3["files"]
    assert _u3 == [] and "not a sitemap" in probs3[0][1], (probs3, _u3)
    # and a speculative probe that hits the same catch-all stays silent
    _u4, _m4, probs4 = fetch_sitemaps(_HtmlSession(), ["https://e.com/sitemap.xml"],
                                      declared=set())
    assert _m4["files"] == [] and probs4 == [], (probs4, _m4)

    # Regression: the LCP-hero check must ignore header chrome and thumbnails.
    # Taking images[0] blindly flagged the 48px nav logo on every Next.js site.
    s3 = BeautifulSoup(
        '<html><body><header><img src="/_next/image?url=%2Flogo.webp&w=48&q=75" loading="lazy">'
        '</header><main><img src="/hero.webp?w=1200" loading="lazy"></main></body></html>', "lxml")
    imgs = s3.find_all("img")
    assert img_width(imgs[0], imgs[0]["src"]) == 48
    assert imgs[0].find_parent(["header", "nav", "footer"]) is not None
    assert img_width(imgs[1], imgs[1]["src"]) == 1200
    assert imgs[1].find_parent(["header", "nav", "footer"]) is None
    assert img_width(BeautifulSoup('<img width="800">', "lxml").img, "") == 800

    # Regression: width/height attributes are not the only way to hold the box
    # open. next/image `fill` and an inline aspect-ratio both reserve space, and
    # flagging them produced CLS findings against sites with a CLS of 0.
    def _img(html):
        return BeautifulSoup(html, "lxml").img
    assert has_reserved_space(_img('<img src="a" width="4" height="3">'))
    assert has_reserved_space(_img('<img src="a" style="aspect-ratio: 16 / 9">'))
    assert has_reserved_space(_img(
        '<img src="a" style="position:absolute;height:100%;width:100%;left:0;top:0">'))
    assert not has_reserved_space(_img('<img src="a">'))
    assert not has_reserved_space(_img('<img src="a" width="4">'))
    # a pinned height with auto width is CLS-safe: CLS scores vertical movement
    assert has_reserved_space(_img('<img src="a" style="height:28px;width:auto">'))
    assert style_px(_img('<img style="height:28px">'), "height") == 28
    assert style_px(_img('<img style="width:auto">'), "width") is None

    # -- hreflang: valid script subtags in, plausible-looking non-regions out --
    for good in ("en", "en-US", "en-us", "zh-Hant", "zh-Hans", "zh-Hant-TW", "uk", "eu", "pt-BR"):
        assert hreflang_problem(good) is None, f"rejected valid hreflang {good}"
    for bad in ("en-UK", "en-EU", "en-UN", "eng", "en-USA", "xx-US"):
        assert hreflang_problem(bad), f"accepted invalid hreflang {bad}"
    assert "GB" in hreflang_problem("en-UK")          # name the right code

    # -- normalise must not change which resource gets fetched --
    # parse_qsl decodes %26 to a real &; re-joining by hand split one parameter
    # into two and the crawler then fetched a URL the site never linked to.
    assert normalise("https://e.com/p?a=x%26y") == "https://e.com/p?a=x%26y"
    assert normalise("https://e.com/p?b=2&a=1") == "https://e.com/p?a=1&b=2"
    assert normalise("https://e.com/p?utm_source=x&a=1") == "https://e.com/p?a=1"

    # -- retrieval bots are not the citation gate --
    assert AI_CRAWLERS["OAI-SearchBot"][1] == "index"
    assert AI_CRAWLERS["ChatGPT-User"][1] == "retrieval"
    assert AI_CRAWLERS["Amazonbot"][1] == "training"
    assert AI_CRAWLERS["Amzn-SearchBot"][1] == "index"
    assert AI_CRAWLERS["Google-Agent"][1] == "other"
    # Googlebot 2 MB HTML fetch limit finding
    big = Page(url="https://e.com/big", status=200, content_type="text/html", bytes=2_000_001)
    small = Page(url="https://e.com/small", status=200, content_type="text/html", bytes=1_000)
    err = Page(url="https://e.com/err", status=500, content_type="text/html", bytes=2_000_001)
    over = _over_fetch_limit({big.url: big, small.url: small, err.url: err})
    assert [o["url"] for o in over] == ["https://e.com/big"], over
    # aggregateRating is one of two options, so it cannot be a hard requirement
    assert "aggregateRating" not in SCHEMA_REQUIRED["SoftwareApplication"]
    print("selftest OK")


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        _selftest()
        sys.exit(0)
    sys.exit(main())
