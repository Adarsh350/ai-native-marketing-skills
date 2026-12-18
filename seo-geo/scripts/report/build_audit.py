"""
build_audit.py — Generate the SEO & AI Visibility Audit PDF.
Usage: python build_audit.py <path/to/config_slug.py> [--prepared-by "<name>"]

Reads all content from the config module; imports brand/layout from report_common.
"""

import sys
import os
import importlib.util

# ── Load config module ────────────────────────────────────────────────────────
_cfg_path = sys.argv[1] if len(sys.argv) > 1 else None
if not _cfg_path or not os.path.exists(_cfg_path):
    print("Usage: python build_audit.py <path/to/config_slug.py> [--prepared-by \"<name>\"]"); sys.exit(1)

spec = importlib.util.spec_from_file_location("cfg", _cfg_path)
cfg  = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cfg)

# ── Imports ───────────────────────────────────────────────────────────────────
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether
)
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm

# Local shared module (must be in same directory)
sys.path.insert(0, os.path.dirname(__file__))
from report_common import (
    W, H, OBSIDIAN, SURFACE, INK, DIM, GOLD, GOLD_LT, CHARCOAL,
    GREEN, GREEN_LT, AMBER, AMBER_LT, RED, RED_LT, BLUE, BLUE_LT,
    LOGO_GOLD, LOGO_INK, OUT_DIR,
    P, make_styles, assert_logos,
    GoldDivider, DarkBanner, AuditScoreBar, StatusBadge, CalloutBox, BeforeAfterBox,
    cover_audit, make_inner_page, PREPARED_BY,
)

# ── Helpers ───────────────────────────────────────────────────────────────────
DIMENSION_ORDER = [
    "Technical SEO", "On-Page SEO", "Content & Blog",
    "Backlink Profile", "Local SEO", "GEO — AI Visibility",
]
SECTION_NUMS = {d: str(i + 1).zfill(2) for i, d in enumerate(DIMENSION_ORDER)}

def _score_label(score):
    if score >= 70: return "Strong"
    if score >= 40: return "Needs Work"
    return "Weak"


def _std_table(data, col_widths, S, dark_header=True):
    """Build a reportlab Table with all cells as Paragraph (B4). Returns Table object."""
    # B4: wrap every header row in th style, body rows in tc style
    from reportlab.platypus import Table, TableStyle
    styled = []
    for i, row in enumerate(data):
        if i == 0 and dark_header:
            styled.append([P(cell, S["th"]) if not hasattr(cell, "drawOn") else cell for cell in row])
        else:
            styled.append([P(cell, S["tc"]) if not hasattr(cell, "drawOn") else cell for cell in row])

    t = Table(styled, colWidths=col_widths, repeatRows=1)
    cmds = [
        ("BACKGROUND",  (0, 0), (-1, 0),  CHARCOAL),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, GOLD_LT]),
        ("LEFTPADDING",  (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING",   (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING",(0, 0), (-1, -1), 5),
        ("GRID",         (0, 0), (-1, -1), 0.25, colors.HexColor("#E5E7EB")),
        ("VALIGN",       (0, 0), (-1, -1), "TOP"),
    ]
    t.setStyle(TableStyle(cmds))
    return t


# ── Story builders ────────────────────────────────────────────────────────────

def build_cover(story, S):
    story.append(Spacer(1, 120))  # B1+B6: logo drawn in cover_audit callback, not here
    story.append(P("SEO & AI VISIBILITY PERFORMANCE AUDIT", S["cover_tag"]))
    story.append(Spacer(1, 8))
    story.append(P(cfg.SITE.get("display_name", cfg.SITE["domain"]), S["cover_title"]))
    story.append(Spacer(1, 6))
    story.append(P(cfg.SITE["domain"], S["cover_domain"]))
    story.append(Spacer(1, 30))
    story.append(P(str(cfg.OVERALL_SCORE), S["cover_score"]))
    story.append(P(f"Overall Score  •  {_score_label(cfg.OVERALL_SCORE)}", S["cover_slabel"]))
    story.append(Spacer(1, 18))
    story.append(P(cfg.SITE.get("market", ""), S["cover_domain"]))
    story.append(P(cfg.SITE.get("report_date", ""), S["cover_domain"]))
    # Attribution block
    story.append(Spacer(1, 28))
    recipient = cfg.SITE.get("recipient", "") or cfg.SITE.get("display_name", "")
    if recipient:
        story.append(P(f"Prepared for: {recipient}", S["cover_prepared_for"]))
    if PREPARED_BY:
        story.append(P(f"Prepared by {PREPARED_BY}", S["cover_credit"]))
    story.append(PageBreak())


def build_exec_summary(story, S):
    story.append(DarkBanner("00", "Executive Summary"))
    story.append(Spacer(1, 14))
    story.append(P("Current SEO & AI Visibility Scorecard", S["h_sub"]))

    for dim in DIMENSION_ORDER:
        score = cfg.SCORES.get(dim, 0)
        story.append(AuditScoreBar(dim, score, width=460))
        story.append(Spacer(1, 4))

    story.append(Spacer(1, 12))

    # Overall headline
    headline = cfg.OVERALL.get("headline", "")
    if headline:
        story.append(P(headline, S["body_bold"]))
        story.append(Spacer(1, 8))

    # Score context callout
    # No peer benchmark and no percentile here. rubric.md: "Do not compare this
    # score across clients or over time as if it were calibrated. It is not."
    # The previous copy asserted an average UAE score and a top-10% threshold,
    # both invented, in a document a client can hold us to.
    story.append(CalloutBox(
        f"Overall Score: {cfg.OVERALL_SCORE}/100 ({_score_label(cfg.OVERALL_SCORE)})",
        [f"• Every point deducted traces to a specific check named in this report.",
         f"• The score measures this site against the rubric, not against other sites.",
         f"• This report maps exactly what is holding {cfg.SITE.get('display_name', cfg.SITE['domain'])} back."],
    ))
    story.append(Spacer(1, 8))
    story.append(PageBreak())


def build_dimension_section(story, S, dim_name):
    num   = SECTION_NUMS[dim_name]
    score = cfg.SCORES.get(dim_name, 0)
    dim   = cfg.DIMENSIONS.get(dim_name, {})

    story.append(DarkBanner(num, dim_name))
    story.append(Spacer(1, 12))

    # Score pill
    story.append(AuditScoreBar(dim_name, score, width=460))
    story.append(Spacer(1, 12))

    # Narrative paragraphs
    for para in dim.get("narrative", []):
        if para:
            story.append(P(para, S["body"]))

    story.append(Spacer(1, 8))

    # Status badge findings
    findings = dim.get("findings", [])
    if findings:
        story.append(P("Key Findings", S["h_sub"]))
        # 4th element is optional: "where / evidence tier / effort", the fields
        # the seo skill requires on every finding. 3-tuples still work.
        for status, label, desc, *rest in findings:
            story.append(StatusBadge(status, label, desc, width=480,
                                     detail=rest[0] if rest else ""))
            story.append(Spacer(1, 3))
        story.append(Spacer(1, 8))

    # Optional extra table (B4: col_widths + all cells as Paragraph — enforced in _std_table)
    extra = dim.get("extra_table")
    if extra:
        story.append(P(extra.get("title", ""), S["h_sub"]))
        t = _std_table(extra["rows"], extra["col_widths"], S)
        story.append(t)
        story.append(Spacer(1, 10))

    # Optional callout
    callout = dim.get("callout")
    if callout:
        story.append(CalloutBox(
            callout["title"],
            callout.get("lines", []),
            border_color=GOLD if callout.get("color", "gold") == "gold" else GREEN,
        ))
        story.append(Spacer(1, 8))

    story.append(GoldDivider())
    story.append(Spacer(1, 10))


def build_competitors(story, S):
    rows = getattr(cfg, "COMPETITORS", [])
    if not rows:
        return
    story.append(DarkBanner("07", "Competitive Landscape"))
    story.append(Spacer(1, 12))
    story.append(P("How your competitors are winning online:", S["body"]))
    story.append(Spacer(1, 8))

    # B4: wrap all cells as Paragraph
    # "Link Strength" not "Domain Authority": DA/DR are third-party estimates, not Google
    # metrics, and printing a vendor score as a finding misrepresents what was measured.
    header = ["Competitor", "Blog Posts", "Link Strength", "SEO Advantage"]
    data   = [header] + [[r.get("name",""), r.get("blog_posts",""), r.get("domain_authority",""), r.get("advantage","")] for r in rows]
    story.append(_std_table(data, [140, 80, 115, 120], S))
    story.append(Spacer(1, 10))
    story.append(PageBreak())


def build_whats_working(story, S):
    items = cfg.OVERALL.get("whats_working", [])
    if not items:
        return
    story.append(DarkBanner("08", "What's Working"))
    story.append(Spacer(1, 12))
    for title, desc in items:
        # B12: title and description were separate flowables, so a page break could
        # land between them, orphaning a lone sentence at the top of the next page.
        story.append(KeepTogether([
            P(f"✓  {title}", S["body_bold"]),
            P(desc, S["body"]),
        ]))
        story.append(Spacer(1, 6))
    story.append(GoldDivider())
    story.append(Spacer(1, 10))


def build_priority_actions(story, S):
    actions = cfg.OVERALL.get("priority_actions", [])
    if not actions:
        return
    story.append(DarkBanner("09", "Priority Actions"))
    story.append(Spacer(1, 12))
    for num, title, priority, desc in actions:
        story.append(KeepTogether([
            P(f"{num}. {title}  [{priority}]", S["body_bold"]),
            P(desc, S["body"]),
        ]))
        story.append(Spacer(1, 6))
    # B13: this used to force a page break here regardless of how much room was left,
    # stranding the short Score Summary section alone on the next page with a mostly
    # blank page above it. Let it flow naturally instead.


def build_score_summary(story, S):
    story.append(DarkBanner("10", "Score Summary"))
    story.append(Spacer(1, 16))

    # 3-column score grid
    grid_data = []
    row = []
    for i, dim in enumerate(DIMENSION_ORDER):
        score = cfg.SCORES.get(dim, 0)
        label = _score_label(score)
        cell_content = [
            P(str(score), S["score_num"]),
            P(dim, S["score_lbl"]),
            P(label, S["score_lbl"]),
        ]
        row.append(cell_content)
        if len(row) == 3:
            grid_data.append(row)
            row = []
    if row:
        while len(row) < 3:
            row.append([P("", S["score_num"])])
        grid_data.append(row)

    # Overall
    story.append(P(f"Overall Score: {cfg.OVERALL_SCORE}/100", S["h_sub"]))
    for dim in DIMENSION_ORDER:
        score = cfg.SCORES.get(dim, 0)
        story.append(P(f"  {dim}: {score}/100 — {_score_label(score)}", S["body_sm"]))
    story.append(Spacer(1, 16))

    # CTA
    story.append(CalloutBox(
        "Ready to fix this?",
        ["Iyara Labs builds the SEO & AI Visibility infrastructure while you run your business.",
         "Reply to this email or book a call at iyaralabs.com to get started."],
        border_color=GOLD,
    ))


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    assert_logos()

    slug     = cfg.SITE.get("slug", "report")
    out_path = os.path.join(OUT_DIR, f"{slug}_SEO_Audit_IyaraLabs.pdf")
    doc      = SimpleDocTemplate(
        out_path, pagesize=A4,
        leftMargin=40, rightMargin=40, topMargin=50, bottomMargin=40
    )
    S     = make_styles()
    story = []

    build_cover(story, S)
    build_exec_summary(story, S)

    for dim in DIMENSION_ORDER:
        build_dimension_section(story, S, dim)

    build_competitors(story, S)
    build_whats_working(story, S)
    build_priority_actions(story, S)
    build_score_summary(story, S)

    _inner = make_inner_page(cfg.SITE.get("display_name", ""), cfg.SITE.get("domain", ""))
    doc.build(story, onFirstPage=cover_audit, onLaterPages=_inner)
    print(f"Audit PDF: {out_path}  ({os.path.getsize(out_path):,} bytes)")


if __name__ == "__main__":
    main()
