"""Ledger guard: the latest row per hash decides. Run: python -X utf8 scripts/test_guard.py"""
# Copied from the LinkedIn skill's scripts/test_guard.py, extended for PAUSE, unknown and draft_started
import pathlib, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
from lib import guard

d = pathlib.Path(tempfile.mkdtemp())
guard.LEDGER, guard.STATE, guard.PAUSE = d / "ledger.jsonl", d, d / "PAUSE"


def blocked(h):
    try:
        guard.check(h)
        return False
    except guard.Duplicate:
        return True


assert not blocked("a")
guard.record("a", "post", "ig", "ok")
assert blocked("a")                              # ok blocks
guard.record("a", "post", "ig", "deleted")       # deleted from the scheduler: may resend
assert not blocked("a")
guard.record("a", "post", "ig", "ok")
assert blocked("a")

guard.record("u", "post", "ig", "unknown")
assert blocked("u")                              # unknown blocks
guard.clear_unknown("u")
assert not blocked("u")                          # cleared unblocks
assert not guard.LEDGER.with_suffix(".tmp").exists()   # atomic rewrite leaves no tmp behind

guard.record("d", "post", "ig", "draft_started")
assert blocked("d")                              # draft_started blocks (C1)
guard.record("d", "post", "ig", "error")
assert not blocked("d")                          # error does not block

guard.PAUSE.write_text("x", encoding="utf-8")
try:
    guard.check("fresh")
    raise AssertionError("PAUSE did not raise")
except guard.Paused as e:
    assert "delete" in str(e)
guard.PAUSE.unlink()
assert not blocked("fresh")
print("guard ok")
