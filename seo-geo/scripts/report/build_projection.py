"""
build_projection.py — Generate the SEO & AI Visibility Improvement Projection PDF.
Usage: python build_projection.py <path/to/config_slug.py> [--prepared-by "<name>"]
"""

import sys
import os
import importlib.util

_cfg_path = sys.argv[1] if len(sys.argv) > 1 else None
if not _cfg_path or not os.path.exists(_cfg_path):
    print("Usage: python build_projection.py <path/to/config_slug.py> [--prepared-by \"<name>\"]"); sys.exit(1)

spec = importlib.util.spec_from_file_location("cfg", _cfg_path)
cfg  = importlib.util.module_from_spec(spec)
spec.loader.exec_module(cfg)

from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
)
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4

sys.path.insert(0, os.path.dirname(__file__))
from report_common import (
    W, H, OBSIDIAN, SURFACE, INK, DIM, GOLD, GOLD_LT, CHARCOAL,
    GREEN, GREEN_LT, AMBER, AMBER_LT, RED, RED_LT,
    OUT_DIR,
    P, make_styles, assert_logos,
    GoldDivider, DarkBanner, ProjectionScoreBar, StatusBadge,
    CalloutBox, BeforeAfterBox, RoadmapRow,
    cover_projection, make_inner_page, PREPARED_BY,
)

DIMENSION_ORDER = [
    "Technical SEO", "On-Page SEO", "Content & Blog",
    "Backlink Profile", "Local SEO", "GEO — AI Visibility",
]


def _std_table(data, col_widths, S, dark_header=True):
    """B4: all cells wrapped as Paragraph."""
    styled = []
    for i, row in enumerate(data):
        if i == 0 and dark_header:
            styled.append([P(cell, S["th"]) if not hasattr(cell, "drawOn") else cell for cell in row])
        else:
            styled.append([P(cell, S["tc"]) if not hasattr(cell, "drawOn") else cell for cell in row])
    t = Table(styled, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND",    (0, 0), (-1, 0),  CHARCOAL),
        ("ROWBACKGROUNDS",(0, 1), (-1, -1), [colors.white, GOLD_LT]),
        ("LEFTPADDING",   (0, 0), (-1, -1), 6),
        ("RIGHTPADDING",  (0, 0), (-1, -1), 6),
        ("TOPPADDING",    (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("GRID",          (0, 0), (-1, -1), 0.25, colors.HexColor("#E5E7EB")),
        ("VALIGN",        (0, 0), (-1, -1), "TOP"),
    ]))
    return t


def build_cover(story, S):
    story.append(Spacer(1, 120))  # B1: logo in cover_projection callback
    story.append(P("SEO & AI VISIBILITY IMPROVEMENT PROJECTION", S["cover_tag"]))
    story.append(Spacer(1, 8))
    story.append(P(cfg.SITE.get("display_name", cfg.SITE["domain"]), S["cover_title"]))
    story.append(Spacer(1, 6))
    story.append(P(cfg.SITE["domain"], S["cover_domain"]))
    story.append(Spacer(1, 30))
    story.append(P(f"{cfg.OVERALL_SCORE} → {cfg.PROJECTED_OVERALL}", S["cover_score"]))
    story.append(P("Score Projection (12 months)", S["cover_slabel"]))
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


def build_projection_summary(story, S):
    story.append(DarkBanner("00", "Score Projections"))
    story.append(Spacer(1, 12))
    story.append(P("Where each dimension moves with Iyara Labs engaged:", S["body"]))
    story.append(Spacer(1, 8))

    for dim in DIMENSION_ORDER:
        before = cfg.SCORES.get(dim, 0)
        after  = cfg.PROJECTED_SCORES.get(dim, before)
        story.append(ProjectionScoreBar(dim, before, after, width=460))
        story.append(Spacer(1, 6))

    story.append(Spacer(1, 12))
    story.append(CalloutBox(
        f"Overall: {cfg.OVERALL_SCORE} → {cfg.PROJECTED_OVERALL} (+{cfg.PROJECTED_OVERALL - cfg.OVERALL_SCORE} pts)",
        # Not "based on our delivery track record": there is no published book of
        # delivered engagements to base it on, and a projection sourced to a record
        # that does not exist is the kind of claim a client can hold us to.
        ["These are targets from the rubric, not forecasts. They show what each",
         "dimension scores once the findings in the audit are fixed.",
         "Timelines depend on crawl frequency and content indexing speed.",
         "All targets assume 12 months of continuous engagement."],
    ))
    story.append(Spacer(1, 8))
    story.append(PageBreak())


def build_service_section(story, S, svc, section_num):
    story.append(DarkBanner(section_num, svc["name"]))
    story.append(Spacer(1, 12))

    # Score projection for this dimension
    dim    = svc.get("dimension", "")
    before = cfg.SCORES.get(dim, 0) if dim else 0
    after  = cfg.PROJECTED_SCORES.get(dim, before) if dim else 0
    if dim:
        story.append(ProjectionScoreBar(dim, before, after, width=460))
        story.append(Spacer(1, 10))

    # Intro paragraph
    intro = svc.get("intro", "")
    if intro:
        story.append(P(intro, S["body"]))
        story.append(Spacer(1, 8))

    # Before/After block
    ba = svc.get("before_after")
    if ba:
        story.append(P("Current State vs. With Iyara Labs", S["h_sub"]))
        story.append(BeforeAfterBox(ba.get("problem", []), ba.get("solution", [])))
        story.append(Spacer(1, 10))

    # How It Works table (B4: _std_table handles wrapping)
    how = svc.get("how_it_works", [])
    if how:
        story.append(P("How It Works", S["h_sub"]))
        col_widths = svc.get("how_col_widths", [100, 215, 140])
        story.append(_std_table([["Step", "What We Do", "Outcome"]] + how, col_widths, S))
        story.append(Spacer(1, 10))

    # Callout
    callout = svc.get("callout")
    if callout:
        story.append(CalloutBox(callout["title"], callout.get("lines", [])))
        story.append(Spacer(1, 8))

    # Optional extra table
    extra = svc.get("extra_table")
    if extra:
        story.append(P(extra.get("title", ""), S["h_sub"]))
        story.append(_std_table(extra["rows"], extra["col_widths"], S))
        story.append(Spacer(1, 10))

    story.append(GoldDivider())
    story.append(Spacer(1, 10))


def build_roadmap(story, S):
    roadmap = getattr(cfg, "ROADMAP", [])
    if not roadmap:
        return
    story.append(DarkBanner("R", "Implementation Roadmap"))
    story.append(Spacer(1, 12))
    story.append(P("Your 12-month sequence, from audit to fixes shipped:", S["body"]))
    story.append(Spacer(1, 10))
    for month, phase, actions, metric in roadmap:
        story.append(RoadmapRow(month, phase, actions, metric))
        story.append(Spacer(1, 6))
    story.append(Spacer(1, 8))


def build_score_timeline(story, S):
    timeline = getattr(cfg, "SCORE_TIMELINE", [])
    if not timeline:
        return
    story.append(DarkBanner("T", "Score Timeline"))
    story.append(Spacer(1, 12))
    story.append(P("Projected scores at each milestone:", S["body"]))
    story.append(Spacer(1, 8))

    # B4: wrapped in _std_table
    header = ["Dimension", "Today", "Month 3", "Month 6", "Month 12"]
    data   = [header] + [[row[0], str(row[1]), str(row[2]), str(row[3]), str(row[4])] for row in timeline]
    col_w  = getattr(cfg, "TIMELINE_COL_WIDTHS", [160, 60, 60, 60, 60])

    # Add overall row
    ov = getattr(cfg, "TIMELINE_OVERALL", None)
    if ov:
        data.append(["Overall", str(ov[0]), str(ov[1]), str(ov[2]), str(ov[3])])

    story.append(_std_table(data, col_w, S))
    story.append(Spacer(1, 12))


def build_cta(story, S):
    story.append(DarkBanner("CTA", "Next Step"))
    story.append(Spacer(1, 16))
    story.append(CalloutBox(
        "Ready to start?",
        # Was "they're what Iyara Labs delivers", which reads as a guarantee of
        # outcome on numbers we do not control. Say what we actually commit to.
        [f"Every target above traces to a fix listed in the audit.",
         f"Reply to this email or visit iyaralabs.com to get started.",
         f"We'll have a live plan within 48 hours of kick-off."],
        border_color=GOLD,
    ))


def main():
    assert_logos()

    slug     = cfg.SITE.get("slug", "report")
    out_path = os.path.join(OUT_DIR, f"{slug}_SEO_Projection_IyaraLabs.pdf")
    doc      = SimpleDocTemplate(
        out_path, pagesize=A4,
        leftMargin=40, rightMargin=40, topMargin=50, bottomMargin=40
    )
    S     = make_styles()
    story = []

    build_cover(story, S)
    build_projection_summary(story, S)

    services = getattr(cfg, "SERVICES", [])
    for i, svc in enumerate(services, start=1):
        build_service_section(story, S, svc, str(i).zfill(2))

    build_roadmap(story, S)
    build_score_timeline(story, S)
    build_cta(story, S)

    _inner = make_inner_page(cfg.SITE.get("display_name", ""), cfg.SITE.get("domain", ""))
    doc.build(story, onFirstPage=cover_projection, onLaterPages=_inner)
    print(f"Projection PDF: {out_path}  ({os.path.getsize(out_path):,} bytes)")


if __name__ == "__main__":
    main()
