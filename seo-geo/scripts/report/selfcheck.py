"""
selfcheck.py — Pre-flight check for seo-geo report mode.
Run before any report build: python selfcheck.py
Checks: logo files exist + PIL reads them + are 1920px + reportlab imports clean.
"""

import sys
import os

SKILL_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SKILL_DIR)

PASS_COUNT = 0
FAIL_COUNT = 0

def check(label, fn):
    global PASS_COUNT, FAIL_COUNT
    try:
        fn()
        print(f"  PASS  {label}")
        PASS_COUNT += 1
    except Exception as e:
        print(f"  FAIL  {label} — {e}")
        FAIL_COUNT += 1

# 1. reportlab import
check("reportlab import", lambda: __import__("reportlab.platypus"))

# 2. PIL import
check("Pillow (PIL) import", lambda: __import__("PIL.Image"))

# 3. Logo files exist + are 1920px
def _check_logos():
    from report_common import LOGO_GOLD, LOGO_INK
    from PIL import Image
    for path, label in [(LOGO_GOLD, "GOLD"), (LOGO_INK, "INK")]:
        assert os.path.exists(path), f"Missing: {path}"
        w, h = Image.open(path).size
        assert w >= 1900, f"{label} logo is {w}px — expected 1920px (960px = old ring artwork)"

check("Logo files (1920px)", _check_logos)

# 4. report_common imports cleanly
check("report_common import", lambda: __import__("report_common"))

# 5. config_template parses cleanly
def _check_config_template():
    import importlib.util
    p = os.path.join(SKILL_DIR, "config_template.py")
    spec = importlib.util.spec_from_file_location("config_template", p)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    assert hasattr(m, "SITE"),         "config_template missing SITE"
    assert hasattr(m, "SCORES"),       "config_template missing SCORES"
    assert hasattr(m, "DIMENSIONS"),   "config_template missing DIMENSIONS"
    assert hasattr(m, "OVERALL"),      "config_template missing OVERALL"

check("config_template structure", _check_config_template)

print(f"\n{'ALL PASS' if FAIL_COUNT == 0 else 'FAILURES FOUND'}  ({PASS_COUNT} passed, {FAIL_COUNT} failed)")
if FAIL_COUNT > 0:
    sys.exit(1)
