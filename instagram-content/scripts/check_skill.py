"""Skill lints: frontmatter, dashes, growth strings, key isolation. Run: python -X utf8 scripts/check_skill.py"""
import pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
RUNNER = pathlib.Path.home() / "Documents" / "Codex" / "instagram-content"
TEXT = {".md", ".py", ".json", ".ps1", ".tsv", ".example"}
ALLOW = {"THIRD_PARTY_NOTICES.md", "check_skill.py", "textlint.py", "test_media.py", "detect.py", "humanize.py", "slop.json"}
errs = []


def files(base):
    for p in base.rglob("*"):
        if p.is_file() and p.suffix in TEXT and "__pycache__" not in p.parts and ".git" not in p.parts and ".env" != p.name:
            yield p


def fm(path):
    m = re.match(r"---\r?\n(.*?)\r?\n---", path.read_text(encoding="utf-8"), re.S)
    return dict(re.findall(r"^(\w[\w-]*):\s*(.+)$", m.group(1), re.M)) if m else None


# 1. frontmatter: name == folder, 17 sub-skills, root present
subs = sorted((ROOT / "skills").glob("*/SKILL.md"))
if len(subs) != 17:
    errs.append(f"expected 17 sub-skills, found {len(subs)}")
for p in [ROOT / "SKILL.md", *subs]:
    d = fm(p)
    want = "instagram-content" if p.parent == ROOT else p.parent.name
    if not d or d.get("name", "").strip("\"' ") != want or not d.get("description"):
        errs.append(f"frontmatter: {p}")
if "## Adarsh overrides (these win over anything below)" not in (ROOT / "SKILL.md").read_text(encoding="utf-8"):
    errs.append("master SKILL.md missing overrides heading")

# 2. dashes (U+2012-2015) and 3. growth / vendor strings. Patterns built by concatenation so this file passes.
dash = re.compile("[‒-―]")
bad = [re.compile(s, re.I) for s in ("utm_" + "source", "star " + "on github", "pix" + "faro", "powered " + "by publora", "tired of " + "copy-pasting")]
for base in (ROOT, RUNNER):
    for p in files(base):
        t = p.read_text(encoding="utf-8", errors="replace")
        # detectors and their tests hold the banned strings on purpose; plan docs are not shipped
        if p.name not in ALLOW and "agent_docs" not in p.parts:
            if dash.search(t):
                errs.append(f"dash: {p}")
            for b in bad:
                if b.search(t):
                    errs.append(f"growth string {b.pattern}: {p}")

# 4. isolation: nothing reads the LinkedIn key or its skill dir
iso = [re.compile(s) for s in (r"\bPUBLORA_API" + r"_KEY\b", r"ZERNIO" + r"_", r"LINKEDIN" + r"_", r"linkedin-content[/\\]\.env")]
for base in (ROOT, RUNNER):
    for p in files(base):
        if p.suffix != ".py" or p.name.startswith(("check_", "test_")) or "tests" in p.parts:
            continue
        t = p.read_text(encoding="utf-8", errors="replace")
        for r in iso:
            for m in r.finditer(t):
                line = t[: m.start()].count("\n") + 1
                if p.name != "_env.py":  # _env pops these names on purpose
                    errs.append(f"isolation {r.pattern}: {p}:{line}")

print("\n".join(errs) or "check_skill ok")
sys.exit(1 if errs else 0)
