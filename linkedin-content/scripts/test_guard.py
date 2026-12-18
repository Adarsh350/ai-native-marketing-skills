"""Ledger guard: the latest row per hash decides. Run: python scripts/test_guard.py"""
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
guard.record("a", "post", "personal", "ok")
assert blocked("a")
guard.record("a", "post", "personal", "deleted")  # deleted from the scheduler: may resend
assert not blocked("a")
guard.record("a", "post", "personal", "ok")
assert blocked("a")
print("guard ok")
