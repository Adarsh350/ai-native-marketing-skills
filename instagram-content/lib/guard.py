# Copied from the LinkedIn skill's lib/guard.py, adapted: draft_started blocks, Paused message
"""Write guard: kill switch + append-only ledger with duplicate protection.

Every Instagram write passes through the runner's drip, which calls this.
State lives in `state/` (gitignored).

- `state/PAUSE` present  -> all writes refused (delete the file to resume).
- `state/ledger.jsonl`   -> one row per attempted write, keyed by a content hash.
  A hash whose latest row is `ok`, `unknown` or `draft_started` is refused, so a
  retried or re-run call cannot post twice (`error` does not block). `unknown` (timeout/5xx: the write may have
  landed) must be reconciled by hand, then cleared with `clear_unknown()`.
"""
from __future__ import annotations
import hashlib
import json
import os
import time
from pathlib import Path
from typing import Any

STATE = Path(__file__).resolve().parent.parent / "state"
PAUSE = STATE / "PAUSE"
LEDGER = STATE / "ledger.jsonl"


class Paused(RuntimeError):
    pass


class Duplicate(RuntimeError):
    pass


def content_hash(kind: str, account: str, target: str, text: str) -> str:
    raw = "\x1f".join([kind, account or "", target or "", text or ""])
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def _rows() -> list[dict]:
    if not LEDGER.exists():
        return []
    out = []
    for line in LEDGER.read_text(encoding="utf-8").splitlines():
        try:
            out.append(json.loads(line))
        except ValueError:
            continue
    return out


def check(h: str) -> None:
    if PAUSE.exists():
        raise Paused(f"writes paused; delete {PAUSE} to resume")
    # latest row wins, so a "deleted" row after "ok" lets the same text be rescheduled
    last = next((r for r in reversed(_rows()) if r.get("hash") == h), None)
    if last and last.get("status") in ("ok", "unknown", "draft_started"):
        raise Duplicate(f"already written (status={last['status']}, {last.get('ts')}); "
                        f"reconcile before resending")


def record(h: str, kind: str, account: str, status: str, detail: Any = None) -> None:
    STATE.mkdir(exist_ok=True)
    row = {"ts": time.strftime("%Y-%m-%dT%H:%M:%S%z"), "hash": h, "kind": kind,
           "account": account, "status": status, "detail": str(detail)[:300] if detail else None}
    with LEDGER.open("a", encoding="utf-8") as f:
        f.write(json.dumps(row) + "\n")


def classify_error(exc: Exception) -> str:
    """'unknown' when the write may have landed (timeout / 5xx), else 'error'."""
    m = str(exc)
    if any(f"HTTP {s}" in m for s in (408, 500, 502, 503, 504)) or \
            type(exc).__name__ in ("Timeout", "ReadTimeout", "ConnectTimeout", "ConnectionError"):
        return "unknown"
    return "error"


def clear_unknown(h: str) -> None:
    record(h, "-", "-", "cleared")
    rows = [r for r in _rows() if not (r.get("hash") == h and r.get("status") == "unknown")]
    STATE.mkdir(exist_ok=True)
    LEDGER.write_text("".join(json.dumps(r) + "\n" for r in rows), encoding="utf-8")
