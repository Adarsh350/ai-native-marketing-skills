"""
config_template.py — Copy this file, rename to config_<slug>.py, and fill every field.
Claude fills this during Step 3 (Research) of the seo-geo-report skill workflow.

REQUIRED fields: SITE, SCORES, OVERALL_SCORE, DIMENSIONS, OVERALL
OPTIONAL (projection only): PROJECTED_SCORES, PROJECTED_OVERALL, SERVICES, ROADMAP, SCORE_TIMELINE
"""

# ── Site identity ─────────────────────────────────────────────────────────────
SITE = {
    "slug":         "acmecorp",           # used in output filename
    "domain":       "acmecorp.com",
    "display_name": "Acme Corp",          # shown on cover and in narrative
    "recipient":    "",                   # optional: "John Smith"
    "market":       "UAE / online",       # e.g. "Dubai / real estate"
    "report_date":  "June 2026",
    "local_relevant": True,               # False → note Local SEO as N/A in narrative
}

# ── Dimension scores (0–100 each) ─────────────────────────────────────────────
SCORES = {
    "Technical SEO":       0,
    "On-Page SEO":         0,
    "Content & Blog":      0,
    "Backlink Profile":    0,
    "Local SEO":           0,
    "GEO — AI Visibility": 0,
}
OVERALL_SCORE = 0   # weighted composite; see rubric.md for weights

# ── Per-dimension content ─────────────────────────────────────────────────────
# Each key must match exactly a key in SCORES.
# narrative: list of 1-3 paragraph strings (plain text, no HTML)
# findings:  list of (status, label, description[, detail]) tuples
#            status ∈ {"PASS", "WARNING", "CRITICAL", "INFO"}
#            label: short name (e.g. "HTTPS", "Schema Markup")
#            description: one-line finding detail (wraps automatically)
#            detail (optional but expected on every CRITICAL and WARNING):
#              where it was found, the evidence tier, and the effort to fix.
#              The seo skill's report format makes those three mandatory; this
#              is the only place in the PDF they can go.
#              e.g. "/pricing, /about  |  DOCUMENTED (Google Search Central)  |  ~2h"
# extra_table: None, or dict with title + rows (2D list of strings) + col_widths (list of ints summing ≤ 455)
# callout:   None, or dict with title (str), lines (list of str), color ("gold" | "green")
DIMENSIONS = {
    "Technical SEO": {
        "narrative": [
            "Paragraph 1: what was checked and the headline finding.",
            "Paragraph 2 (optional): nuance or implication.",
        ],
        "findings": [
            # ("PASS",     "HTTPS",              "Site runs on HTTPS with a valid SSL certificate."),
            # ("CRITICAL", "No Schema Markup",   "Zero JSON-LD detected across all pages checked.",
            #                                    "all 14 crawled URLs  |  DOCUMENTED (Search Central)  |  ~4h"),
            # ("WARNING",  "Core Web Vitals",    "LCP 4.2s on mobile in field data (CrUX, 28-day p75). Google's Good threshold is 2.5s."),
            # ("INFO",     "Robots.txt",         "Present, returns 200, does not block Googlebot."),
            # Report LCP / INP / CLS. FID was retired 2024-09-09 and must never appear.
        ],
        "extra_table": None,
        # "extra_table": {
        #     "title": "Page Speed Scores",
        #     "rows":  [["Page", "Desktop", "Mobile"], ["Homepage", "82", "41"]],
        #     "col_widths": [200, 120, 120],
        # },
        "callout": None,
        # "callout": {
        #     "title": "What Structured Data Actually Does",
        #     "lines": ["• Makes eligible pages qualify for rich results (stars, prices, breadcrumbs).",
        #               "• Eligible is not entitled: Google decides whether to show them.",
        #               "• It is NOT required for AI features. Google states no special schema is needed."],
        #     "color": "gold",
        # },
        # Never write a callout claiming FAQ or HowTo markup drives AI citations.
        # Both rich results are retired and Google says no special schema is needed for AI.
    },

    "On-Page SEO": {
        "narrative": [""],
        "findings": [],
        "extra_table": None,
        # "extra_table": {
        #     "title": "Page Title Review",
        #     "rows": [
        #         ["Page", "Current Title", "Assessment"],
        #         ["Homepage", "Current title text", "GOOD — accurate, unique, describes the page"],
        #         ["About",    "About Us",            "WEAK — generic; says nothing about the business"],
        #     ],
        #     "col_widths": [105, 205, 145],
        # },
        # Judge titles on accuracy and uniqueness. "Keyword-rich" is not the standard.
        "callout": None,
    },

    "Content & Blog": {
        "narrative": [""],
        "findings": [],
        "extra_table": None,
        # "extra_table": {
        #     "title": "Sample Blog Assessment",
        #     "rows": [
        #         ["Post Title", "Published", "Question It Answers", "Answers It Fully?"],
        #         ["How to ...", "Jan 2025",  "None identifiable",   "No — stops at definition"],
        #     ],
        #     "col_widths": [185, 65, 135, 70],
        # },
        # Do not include a word-count column. Google states no word count affects ranking.
        "callout": None,
    },

    "Backlink Profile": {
        "narrative": [""],
        "findings": [],
        "extra_table": None,
        # "extra_table": {
        #     "title": "Backlink Quality Breakdown",
        #     "rows": [
        #         ["Type", "Example", "Relevance"],
        #         ["Press Coverage", "Gulf News mention", "In-market editorial"],
        #     ],
        #     "col_widths": [145, 165, 145],
        # },
        # Moz DA / Ahrefs DR are third-party estimates, not Google metrics. Use them to
        # triage; describe the profile in plain language in the report. Never recommend a
        # disavow without manipulative links the client built AND a manual action.
        "callout": None,
    },

    "Local SEO": {
        "narrative": [""],
        "findings": [],
        "extra_table": None,
        "callout": None,
    },

    "GEO — AI Visibility": {
        "narrative": [""],
        "findings": [],
        "extra_table": None,
        # "extra_table": {
        #     "title": "AI Crawler Access",
        #     "rows": [
        #         ["Crawler", "Purpose", "Status"],
        #         ["OAI-SearchBot",    "ChatGPT search index", "200 — allowed"],
        #         ["Claude-SearchBot", "Claude search index",  "403 — BLOCKED by WAF"],
        #         ["PerplexityBot",    "Perplexity index",     "200 — allowed"],
        #         ["bingbot",          "Feeds Copilot",        "200 — allowed"],
        #     ],
        #     "col_widths": [155, 165, 135],
        # },
        # This table is the strongest thing in the GEO section: it is deterministic and
        # verifiable. Prompt-test results are an observation, not a measurement — always
        # state the run count and date ("cited in 2 of 5 runs, 2026-07-27"), never
        # "not cited by ChatGPT". Never claim FAQ/HowTo schema or llms.txt drives citations.
        # Never report blocking Google-Extended as an AI-visibility problem: it governs
        # training and grounding of commercial gen-AI products, not AI Overviews or AI Mode.
        "callout": None,
    },
}

# ── Competitive landscape ──────────────────────────────────────────────────────
# List of dicts. Omit or leave [] to skip the competitors section.
# "domain_authority" renders under the header "Link Strength". Describe the profile, do not
# print a bare vendor number: Moz DA / Ahrefs DR are third-party estimates, not Google metrics.
COMPETITORS = [
    # {
    #     "name": "Competitor A",
    #     "blog_posts": "200+",
    #     "domain_authority": "Strong — ~180 referring domains, mostly editorial",
    #     "advantage": "Owns the comparison queries; every 'X vs Y' page ranks",
    # },
]

# ── What's working + priority actions ─────────────────────────────────────────
OVERALL = {
    "headline": "One sentence summarising the overall finding.",
    "whats_working": [
        # ("Short title", "One-sentence description of what's already strong."),
    ],
    "priority_actions": [
        # ("1", "Action Title", "HIGHEST", "One sentence describing the action and expected impact."),
        # ("2", "Action Title", "HIGH",    "..."),
    ],
}

# ─────────────────────────────────────────────────────────────────────────────
# PROJECTION FIELDS (only needed when building the projection PDF)
# ─────────────────────────────────────────────────────────────────────────────

PROJECTED_SCORES = {
    "Technical SEO":       0,
    "On-Page SEO":         0,
    "Content & Blog":      0,
    "Backlink Profile":    0,
    "Local SEO":           0,
    "GEO — AI Visibility": 0,
}
PROJECTED_OVERALL = 0

# Services: each corresponds to one section in the projection PDF.
# "dimension" must match a key in SCORES/PROJECTED_SCORES.
SERVICES = [
    # {
    #     "name": "Automated Blog Publisher",
    #     "dimension": "Content & Blog",
    #     "intro": "Paragraph explaining what this service is and why it matters.",
    #     "before_after": {
    #         "problem":  ["No content strategy", "0 blog posts per month", "Not found for any informational queries"],
    #         "solution": ["8 SEO-optimised posts/month", "Keyword-first content calendar", "AI-ready article structure"],
    #     },
    #     "how_it_works": [
    #         # (step, what, outcome)
    #         ("Step 1", "Keyword research & content calendar", "Mapped to buyer journey"),
    #         ("Step 2", "Draft + optimise articles",           "NLP-ready, AI-citation-ready"),
    #     ],
    #     "how_col_widths": [80, 215, 140],
    #     "callout": {
    #         "title": "Traffic Projection",
    #         "lines": ["• +1,200–2,500 organic visits/month by Month 6", "• 15+ pages ranking on Page 1 within 90 days"],
    #     },
    #     "extra_table": None,
    # },
]

# Roadmap: list of (month_label, phase_name, [action_strings], metric_string)
ROADMAP = [
    # ("Month 1", "Foundation",  ["Schema markup", "Speed fixes", "GBP optimisation"], "Score +18"),
    # ("Month 2", "Content",     ["Blog strategy launch", "8 posts published"],         "Score +12"),
    # ("Month 3", "Amplification",["Link outreach",       "PR submission"],              "Score +10"),
]

# Timeline grid: list of (dimension, today_score, m3_score, m6_score, m12_score)
SCORE_TIMELINE = [
    # ("Technical SEO",       52, 82, 82, 85),
    # ("On-Page SEO",         35, 70, 78, 82),
    # ("Content & Blog",      12, 40, 60, 70),
    # ("Backlink Profile",    18, 30, 45, 58),
    # ("Local SEO",           28, 60, 72, 75),
    # ("GEO — AI Visibility", 20, 45, 65, 72),
]
TIMELINE_COL_WIDTHS = [160, 57, 57, 57, 57]
TIMELINE_OVERALL    = None  # or (OVERALL_SCORE, m3, m6, m12) e.g. (29, 54, 67, 74)
