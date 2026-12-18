"""
report_common.py — Shared brand constants, Flowables, and page templates.
ALL 7 PDF bug-fixes live here. Builders import this; never duplicate.

Bug-fix manifest (do not regress):
  B1  Logo via canvas.drawImage() in cover callback — NOT story Image() flowable
  B2  PIL .size check before every drawImage — no dimension guessing
  B3  Always use 1920px logo files — 960px = OLD ring symbol (wrong artwork)
  B4  All Table cells are Paragraph() objects — plain strings skip word-wrap
  B5  ScoreBar uses explicit label_w / bar_w / badge_w zones — no collision
  B6  Logo size: cover w=240 h=47, header w=80 h=16 (1920×380 → 5.05:1)
  B7  Fix ALL tables in one pass — grep for Table( before submitting any script
"""

import os
import sys
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, white, black
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph, Flowable, Spacer
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase.pdfmetrics import stringWidth

# ── Page dimensions ──────────────────────────────────────────────────────────
W, H = A4  # 595 × 842 pt

# ── Brand palette ────────────────────────────────────────────────────────────
OBSIDIAN = HexColor("#0F0F0F")
SURFACE  = HexColor("#FFFFFF")
INK      = HexColor("#1A1A1A")
DIM      = HexColor("#6B7280")
GOLD     = HexColor("#C9A84C")
GOLD_LT  = HexColor("#F5E6C0")
CHARCOAL = HexColor("#2A2A2A")
GREEN    = HexColor("#22C55E")
GREEN_LT = HexColor("#DCFCE7")
AMBER    = HexColor("#F59E0B")
AMBER_LT = HexColor("#FEF3C7")
RED      = HexColor("#EF4444")
RED_LT   = HexColor("#FEE2E2")
BLUE_LT  = HexColor("#EFF6FF")
BLUE     = HexColor("#3B82F6")

STATUS_COLORS = {
    "PASS":     (GREEN,    GREEN_LT),
    "INFO":     (BLUE,     BLUE_LT),
    "WARNING":  (AMBER,    AMBER_LT),
    "CRITICAL": (RED,      RED_LT),
}

# ── Logo paths — bundled inside skill/assets/ so builds never depend on OneDrive ──
# B3: must be 1920px files (960px = old ring artwork, wrong design)
_ASSETS = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "assets"))
LOGO_GOLD = os.path.join(_ASSETS, "IyaraLabs_Horizontal_Gold_RGB_1920px.png")
LOGO_INK  = os.path.join(_ASSETS, "IyaraLabs_Horizontal_Ink_RGB_1920px.png")
OUT_DIR   = os.environ.get("SEO_GEO_OUT_DIR", os.path.join(os.path.expanduser("~"), "Downloads"))

# B6: verified dimensions 1920×380 → ratio 5.0526
_LOGO_RATIO = 380 / 1920
LOGO_COVER_W = 240
LOGO_COVER_H = round(LOGO_COVER_W * _LOGO_RATIO)   # 47
LOGO_HDR_W   = 80
LOGO_HDR_H   = round(LOGO_HDR_W * _LOGO_RATIO)     # 16


def assert_logos():
    """B2+B3: verify bundled logos exist and PIL confirms 1920px (honeycomb) artwork.
    Raises immediately — never silently skip a logo."""
    for path, label in [(LOGO_GOLD, "GOLD"), (LOGO_INK, "INK")]:
        if not os.path.exists(path):
            raise FileNotFoundError(
                f"LOGO MISSING — {label}: {path}\n"
                f"Fix: copy IyaraLabs_Horizontal_*_1920px.png into the skill assets/ folder."
            )
    try:
        from PIL import Image as PILImage
        for path, label in [(LOGO_GOLD, "GOLD"), (LOGO_INK, "INK")]:
            w, h = PILImage.open(path).size
            if w < 1900:
                raise ValueError(
                    f"WRONG LOGO — {label} is {w}px wide (expected 1920px).\n"
                    f"960px = old ring artwork. Replace with the 1920px honeycomb file."
                )
    except ImportError:
        pass  # PIL not installed — path check above already confirmed files exist


# ── Paragraph style factory ───────────────────────────────────────────────────
def make_styles():
    def _s(name, **kw):
        base = dict(fontName="Helvetica", fontSize=10, leading=14, textColor=INK, spaceAfter=4)
        base.update(kw)
        return ParagraphStyle(name, **base)

    return {
        # Cover
        "cover_tag":    _s("cover_tag",    fontName="Helvetica",      fontSize=9,  textColor=DIM,     leading=12),
        "cover_title":  _s("cover_title",  fontName="Helvetica-Bold", fontSize=26, textColor=SURFACE, leading=32),
        "cover_sub":    _s("cover_sub",    fontName="Helvetica",      fontSize=13, textColor=GOLD,    leading=18),
        "cover_domain": _s("cover_domain", fontName="Helvetica",      fontSize=11, textColor=DIM,     leading=15),
        "cover_score":  _s("cover_score",  fontName="Helvetica-Bold", fontSize=52, textColor=GOLD,    leading=58, alignment=TA_CENTER),
        "cover_slabel":      _s("cover_slabel",      fontName="Helvetica",      fontSize=11, textColor=DIM,     leading=14, alignment=TA_CENTER),
        "cover_credit":      _s("cover_credit",      fontName="Helvetica-Bold", fontSize=9,  textColor=GOLD,    leading=13, alignment=TA_CENTER),
        "cover_prepared_for":_s("cover_prepared_for",fontName="Helvetica",      fontSize=9,  textColor=DIM,     leading=13, alignment=TA_CENTER),
        # Section headers
        "h_section":    _s("h_section",    fontName="Helvetica-Bold", fontSize=16, textColor=SURFACE, leading=20),
        "h_sub":        _s("h_sub",        fontName="Helvetica-Bold", fontSize=13, textColor=INK,     leading=17, spaceAfter=6),
        "h_dim":        _s("h_dim",        fontName="Helvetica-Bold", fontSize=12, textColor=INK,     leading=16),
        # Body
        "body":         _s("body",         fontSize=10, leading=15, spaceAfter=8),
        "body_sm":      _s("body_sm",      fontSize=9,  leading=13, textColor=DIM),
        "body_bold":    _s("body_bold",    fontName="Helvetica-Bold", fontSize=10, leading=14),
        # Table cells
        "th":           _s("th",  fontName="Helvetica-Bold", fontSize=8, textColor=SURFACE, leading=11),
        "th_dk":        _s("th_dk", fontName="Helvetica-Bold", fontSize=8, textColor=INK,   leading=11),
        "tc":           _s("tc",  fontName="Helvetica",      fontSize=8, textColor=INK,    leading=11),
        "tc_bold":      _s("tc_bold", fontName="Helvetica-Bold", fontSize=8, textColor=INK, leading=11),
        "tc_dim":       _s("tc_dim",  fontName="Helvetica",     fontSize=8, textColor=DIM,  leading=11),
        # Labels
        "label_gold":   _s("label_gold",  fontName="Helvetica-Bold", fontSize=8,  textColor=GOLD),
        "label_green":  _s("label_green", fontName="Helvetica-Bold", fontSize=8,  textColor=GREEN),
        "label_red":    _s("label_red",   fontName="Helvetica-Bold", fontSize=8,  textColor=RED),
        # Callout
        "callout_h":    _s("callout_h",  fontName="Helvetica-Bold", fontSize=10, textColor=INK, leading=14),
        "callout_b":    _s("callout_b",  fontName="Helvetica",      fontSize=9,  textColor=INK, leading=13),
        # Score summary
        "score_num":    _s("score_num", fontName="Helvetica-Bold", fontSize=22, textColor=INK, leading=26, alignment=TA_CENTER),
        "score_lbl":    _s("score_lbl", fontName="Helvetica",      fontSize=8,  textColor=DIM, leading=11, alignment=TA_CENTER),
    }


# ponytail: P() is just Paragraph with a safety net for None/empty input
def P(text, style):
    return Paragraph(str(text) if text else "", style)


# ── Flowables ─────────────────────────────────────────────────────────────────

class GoldDivider(Flowable):
    def __init__(self, width=None, height=1):
        super().__init__()
        self._w = width
        self._h = height

    def wrap(self, avail_w, avail_h):
        self._width = self._w or avail_w
        return self._width, self._h + 6

    def draw(self):
        c = self.canv
        c.setStrokeColor(GOLD)
        c.setLineWidth(self._h)
        y = 3
        c.line(0, y, self._width, y)


class DarkBanner(Flowable):
    """Full-width dark section banner with number + title."""
    def __init__(self, number, title, width=None, height=36):
        super().__init__()
        self._num   = str(number).zfill(2)
        self._title = title
        self._w     = width
        self._h     = height

    def wrap(self, avail_w, avail_h):
        self._width = self._w or avail_w
        return self._width, self._h

    def draw(self):
        c = self.canv
        c.setFillColor(CHARCOAL)
        c.rect(0, 0, self._width, self._h, fill=1, stroke=0)
        c.setFillColor(GOLD)
        c.rect(0, 0, 4, self._h, fill=1, stroke=0)
        c.setFont("Helvetica-Bold", 9)
        c.setFillColor(GOLD)
        c.drawString(14, self._h - 14, self._num)
        c.setFont("Helvetica-Bold", 11)
        c.setFillColor(SURFACE)
        c.drawString(34, self._h - 14, self._title)


class AuditScoreBar(Flowable):
    """Single-dimension score bar for audit executive summary. (B5: explicit zones)"""
    def __init__(self, label, score, max_score=100, width=460):
        super().__init__()
        self.label     = label
        self.score     = score
        self.max_score = max_score
        self._width    = width
        self.row_h     = 32

    def _bar_color(self):
        if self.score >= 70: return GREEN
        if self.score >= 40: return AMBER
        return RED

    def wrap(self, avail_w, avail_h):
        return self._width, self.row_h + 8

    def draw(self):
        c = self.canv
        # B5: explicit zone widths
        label_w = 160
        badge_w = 56
        gap     = 8
        bar_w   = self._width - label_w - badge_w - gap
        bar_x   = label_w
        badge_x = bar_x + bar_w + gap
        bar_y   = 10
        bar_h   = 12

        # Label
        c.setFont("Helvetica", 9)
        c.setFillColor(INK)
        c.drawString(0, bar_y + 2, self.label)

        # Track
        c.setFillColor(HexColor("#E5E7EB"))
        c.roundRect(bar_x, bar_y, bar_w, bar_h, 3, fill=1, stroke=0)

        # Fill
        fill_w = int(bar_w * self.score / self.max_score)
        if fill_w > 0:
            c.setFillColor(self._bar_color())
            c.roundRect(bar_x, bar_y, fill_w, bar_h, 3, fill=1, stroke=0)

        # Badge
        c.setFillColor(self._bar_color())
        c.roundRect(badge_x, bar_y - 2, badge_w, bar_h + 4, 4, fill=1, stroke=0)
        c.setFont("Helvetica-Bold", 9)
        c.setFillColor(white)
        c.drawCentredString(badge_x + badge_w / 2, bar_y + 2, f"{self.score}/100")


class ProjectionScoreBar(Flowable):
    """Before/after score bar for projection report. (B5: explicit zones, no collision)"""
    def __init__(self, label, score_before, score_after, max_score=100, width=460):
        super().__init__()
        self.label        = label
        self.score_before = score_before
        self.score_after  = score_after
        self.max_score    = max_score
        self._width       = width
        self.row_h        = 48

    def wrap(self, avail_w, avail_h):
        return self._width, self.row_h + 8

    def draw(self):
        c = self.canv
        # B5: explicit zones
        label_w = 120
        badge_w = 62
        gap     = 10
        bar_w   = self._width - label_w - badge_w - gap
        bar_x   = label_w
        badge_x = self._width - badge_w
        gain    = self.score_after - self.score_before

        # Category label (top)
        c.setFont("Helvetica-Bold", 9)
        c.setFillColor(INK)
        c.drawString(0, self.row_h - 8, self.label)

        # Before bar (upper row)
        c.setFont("Helvetica", 8)
        c.setFillColor(DIM)
        c.drawString(0, self.row_h - 22, f"Before: {self.score_before}/100")
        c.setFillColor(HexColor("#E5E7EB"))
        c.roundRect(bar_x, self.row_h - 22, bar_w, 10, 2, fill=1, stroke=0)
        bef_fill = int(bar_w * self.score_before / self.max_score)
        if bef_fill > 0:
            c.setFillColor(AMBER)
            c.roundRect(bar_x, self.row_h - 22, bef_fill, 10, 2, fill=1, stroke=0)

        # After bar (lower row)
        c.setFont("Helvetica", 8)
        c.setFillColor(DIM)
        c.drawString(0, self.row_h - 38, f"After: {self.score_after}/100")
        c.setFillColor(HexColor("#E5E7EB"))
        c.roundRect(bar_x, self.row_h - 38, bar_w, 10, 2, fill=1, stroke=0)
        aft_fill = int(bar_w * self.score_after / self.max_score)
        if aft_fill > 0:
            c.setFillColor(GREEN)
            c.roundRect(bar_x, self.row_h - 38, aft_fill, 10, 2, fill=1, stroke=0)

        # Gain badge (right column — clear of bars)
        c.setFillColor(GREEN)
        c.roundRect(badge_x, self.row_h - 40, badge_w, 32, 5, fill=1, stroke=0)
        c.setFont("Helvetica-Bold", 10)
        c.setFillColor(white)
        c.drawCentredString(badge_x + badge_w / 2, self.row_h - 28, f"+{gain}")
        c.setFont("Helvetica", 7)
        c.drawCentredString(badge_x + badge_w / 2, self.row_h - 38, "pts")


class StatusBadge(Flowable):
    """Status pill + label + wrapped description, plus an optional detail line.

    Two fixes over the original fixed-height version:

    B8  The description was a single `drawString` on a hardcoded 22pt row, so any
        text wider than the column ran off the page edge with no warning and no
        error. It wraps now and the row grows to fit.
    B9  `detail` carries the fields the seo skill's report format makes mandatory
        for every finding (where: URLs, evidence tier, effort). Before this they
        had nowhere to live in the PDF and were silently dropped at the handoff,
        which is exactly where a client needs them.
    """
    PILL_W = 58
    DESC_X = 186
    MIN_DESC_W = 140   # below this, stack description under the label instead of beside it

    def __init__(self, status, label, description, width=460, detail=""):
        super().__init__()
        self.status      = status.upper()
        self.label       = label
        self.description = description
        self.detail      = detail
        self._width      = width

    def wrap(self, avail_w, avail_h):
        # B10: DESC_X used to be a fixed 186pt regardless of label length, so any label
        # wider than ~120pt (roughly 15+ characters bold) drew straight into the
        # description on the same baseline. Measure the real label width and only share
        # the row if there's still MIN_DESC_W of clear space left; otherwise stack the
        # description under the label. No spatial guessing, and never a collision.
        label_w = stringWidth(self.label, "Helvetica-Bold", 9)
        same_line_x = self.PILL_W + 8 + label_w + 14
        self._stacked = (self._width - same_line_x) < self.MIN_DESC_W
        self.desc_x = (self.PILL_W + 8) if self._stacked else same_line_x

        self._desc = simpleSplit(self.description, "Helvetica", 8,
                                 self._width - self.desc_x)
        self._det = simpleSplit(self.detail, "Helvetica-Oblique", 7,
                                self._width - self.PILL_W - 8) if self.detail else []

        desc_h = len(self._desc) * 10
        if self._stacked:
            self.row_h = 14 + 2 + desc_h + len(self._det) * 9
        else:
            self.row_h = max(18, desc_h + 4) + len(self._det) * 9
        return self._width, self.row_h + 4

    def draw(self):
        c = self.canv
        top = self.row_h
        fg, bg = STATUS_COLORS.get(self.status, (DIM, HexColor("#F3F4F6")))

        c.setFillColor(bg)
        c.roundRect(0, top - 14, self.PILL_W, 14, 4, fill=1, stroke=0)
        c.setFont("Helvetica-Bold", 7)
        c.setFillColor(fg)
        c.drawCentredString(self.PILL_W / 2, top - 10, self.status)

        c.setFont("Helvetica-Bold", 9)
        c.setFillColor(INK)
        c.drawString(self.PILL_W + 8, top - 10, self.label)

        c.setFont("Helvetica", 8)
        c.setFillColor(DIM)
        y = (top - 24) if self._stacked else (top - 10)
        for line in self._desc:
            c.drawString(self.desc_x, y, line)
            y -= 10

        if self._det:
            c.setFont("Helvetica-Oblique", 7)
            y -= 2
            for line in self._det:
                c.drawString(self.PILL_W + 8, y, line)
                y -= 9


class CalloutBox(Flowable):
    """Left-bordered callout box with title + bullet lines."""
    def __init__(self, title, lines, width=None, border_color=None):
        super().__init__()
        self._title        = title
        self._lines        = lines
        self._w            = width
        self._border_color = border_color or GOLD

    def wrap(self, avail_w, avail_h):
        self._width = self._w or avail_w
        # B11: lines used to be drawn with a single drawString each, so any bullet longer
        # than the box ran straight off the right edge (and off the page). Wrap every
        # line to the box width and size the box to however many physical lines that is.
        text_w = self._width - 24
        self._wrapped = [simpleSplit(str(line), "Helvetica", 9, text_w) for line in self._lines]
        n_phys = sum(len(w) for w in self._wrapped)
        self._height = 16 + n_phys * 14 + 12
        return self._width, self._height

    def draw(self):
        c = self.canv
        _, bg = (GOLD, GOLD_LT) if self._border_color == GOLD else (GREEN, GREEN_LT)
        c.setFillColor(bg)
        c.roundRect(0, 0, self._width, self._height, 4, fill=1, stroke=0)
        c.setFillColor(self._border_color)
        c.rect(0, 0, 4, self._height, fill=1, stroke=0)
        y = self._height - 14
        c.setFont("Helvetica-Bold", 9)
        c.setFillColor(INK)
        c.drawString(12, y, self._title)
        y -= 14
        c.setFont("Helvetica", 9)
        for wrapped_line in self._wrapped:
            for phys in wrapped_line:
                c.drawString(12, y, phys)
                y -= 14


class BeforeAfterBox(Flowable):
    """Two-column red/green problem→solution block."""
    def __init__(self, problem_lines, solution_lines, width=None):
        super().__init__()
        self._prob = problem_lines
        self._sol  = solution_lines
        self._w    = width

    def wrap(self, avail_w, avail_h):
        self._width  = self._w or avail_w
        row_count    = max(len(self._prob), len(self._sol))
        self._height = 18 + row_count * 14 + 10
        return self._width, self._height

    def draw(self):
        c    = self.canv
        half = (self._width - 6) / 2

        # Left: problem (red tint)
        c.setFillColor(RED_LT)
        c.roundRect(0, 0, half, self._height, 4, fill=1, stroke=0)
        c.setFont("Helvetica-Bold", 8)
        c.setFillColor(RED)
        c.drawString(8, self._height - 13, "Current State")
        c.setFont("Helvetica", 8)
        c.setFillColor(INK)
        y = self._height - 26
        for ln in self._prob:
            c.drawString(8, y, str(ln)); y -= 13

        # Right: solution (green tint)
        rx = half + 6
        c.setFillColor(GREEN_LT)
        c.roundRect(rx, 0, half, self._height, 4, fill=1, stroke=0)
        c.setFont("Helvetica-Bold", 8)
        c.setFillColor(GREEN)
        c.drawString(rx + 8, self._height - 13, "After Iyara")
        c.setFont("Helvetica", 8)
        c.setFillColor(INK)
        y = self._height - 26
        for ln in self._sol:
            c.drawString(rx + 8, y, str(ln)); y -= 13


class RoadmapRow(Flowable):
    """Month pill + phase + action list + metric — single roadmap row."""
    def __init__(self, month, phase, actions, metric, width=None):
        super().__init__()
        self._month   = month
        self._phase   = phase
        self._actions = actions
        self._metric  = metric
        self._w       = width

    def wrap(self, avail_w, avail_h):
        self._width  = self._w or avail_w
        self._height = 20 + len(self._actions) * 13 + 10
        return self._width, self._height

    def draw(self):
        c = self.canv
        pill_w = 64
        c.setFillColor(OBSIDIAN)
        c.roundRect(0, 0, pill_w, self._height, 5, fill=1, stroke=0)
        c.setFont("Helvetica-Bold", 9)
        c.setFillColor(GOLD)
        c.drawCentredString(pill_w / 2, self._height / 2 - 4, self._month)

        x = pill_w + 12
        c.setFont("Helvetica-Bold", 9)
        c.setFillColor(INK)
        c.drawString(x, self._height - 13, self._phase)
        c.setFont("Helvetica", 8)
        c.setFillColor(DIM)
        y = self._height - 25
        for act in self._actions:
            c.drawString(x, y, f"• {act}"); y -= 13

        # Metric badge
        c.setFillColor(GREEN_LT)
        c.roundRect(self._width - 100, 6, 96, 20, 4, fill=1, stroke=0)
        c.setFont("Helvetica-Bold", 8)
        c.setFillColor(GREEN)
        c.drawCentredString(self._width - 52, 13, str(self._metric))


# ── Page template callbacks ───────────────────────────────────────────────────

def _draw_logo_on_cover(canvas):
    """B1+B2+B6: draw gold logo on cover via canvas, not story Image(). Logo guaranteed by assert_logos()."""
    canvas.drawImage(
        LOGO_GOLD,
        (W - LOGO_COVER_W) / 2, H - 90,
        width=LOGO_COVER_W, height=LOGO_COVER_H,
        mask="auto",
    )


def cover_audit(canvas, doc):
    """Cover page background for SEO audit report."""
    canvas.saveState()
    canvas.setFillColor(OBSIDIAN)
    canvas.rect(0, 0, W, H, fill=1, stroke=0)
    canvas.setFillColor(GOLD)
    canvas.rect(0, H - 4, W, 4, fill=1, stroke=0)
    canvas.rect(0, 0, W, 4, fill=1, stroke=0)
    _draw_logo_on_cover(canvas)
    canvas.restoreState()


def cover_projection(canvas, doc):
    """Cover page background for projection report (adds subtle grid)."""
    canvas.saveState()
    canvas.setFillColor(OBSIDIAN)
    canvas.rect(0, 0, W, H, fill=1, stroke=0)
    # Subtle grid lines
    canvas.setStrokeColor(HexColor("#1A1A1A"))
    canvas.setLineWidth(0.5)
    for i in range(0, int(W) + 40, 40):
        canvas.line(i, 0, i - 100, H)
    canvas.setFillColor(GOLD)
    canvas.rect(0, H - 4, W, 4, fill=1, stroke=0)
    canvas.rect(0, 0, W, 4, fill=1, stroke=0)
    _draw_logo_on_cover(canvas)
    canvas.restoreState()


def _prepared_by_arg(argv=None):
    """Value of `--prepared-by "<name>"` on the command line; empty (credit omitted) when absent."""
    argv = sys.argv if argv is None else argv
    i = argv.index("--prepared-by") + 1 if "--prepared-by" in argv else 0
    return argv[i] if 0 < i < len(argv) else ""

PREPARED_BY = _prepared_by_arg()


def make_inner_page(display_name="", domain=""):
    """Factory: returns an inner-page callback that stamps client name + Iyara Labs on every page."""
    def _inner_page(canvas, doc):
        canvas.saveState()
        # Header bar (obsidian, full width)
        canvas.setFillColor(OBSIDIAN)
        canvas.rect(0, H - 32, W, 32, fill=1, stroke=0)
        # Gold left accent
        canvas.setFillColor(GOLD)
        canvas.rect(0, H - 32, 4, 32, fill=1, stroke=0)
        # Client name on header left
        if display_name:
            canvas.setFont("Helvetica", 8)
            canvas.setFillColor(HexColor("#9CA3AF"))
            label = f"{display_name}  |  {domain}" if domain else display_name
            canvas.drawString(14, H - 20, label)
        # Iyara Labs logo on header right (B6: w=80 h=16) — guaranteed by assert_logos()
        canvas.drawImage(
            LOGO_INK,
            W - LOGO_HDR_W - 12, H - LOGO_HDR_H - 8,
            width=LOGO_HDR_W, height=LOGO_HDR_H,
            mask="auto",
        )
        # Footer
        canvas.setFont("Helvetica", 7)
        canvas.setFillColor(DIM)
        canvas.drawString(40, 18, "Confidential" + (f" — Prepared by {PREPARED_BY}" if PREPARED_BY else ""))
        canvas.drawRightString(W - 40, 18, f"Page {doc.page}")
        canvas.restoreState()
    return _inner_page

# ponytail: convenience default so existing ad-hoc callers don't break
inner_page = make_inner_page()
