"""Offline tests for lib.publora_client using a FakeSession. No network.

Run: python -X utf8 scripts/test_publora_client.py
"""
import hashlib
import os
import pathlib
import sys
import tempfile
from datetime import datetime, timezone

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import requests

from lib import guard, publora_client as pc

PID = "instagram-123"
S3 = "https://s3.example/upload"
passed = 0


class Resp:
    def __init__(self, status=200, body=None):
        self.status_code, self._b, self.text = status, body if body is not None else {}, str(body)

    def json(self):
        return self._b


class FakeSession:
    """Records (method, url, json, headers); replays scripted responses keyed by (method, url suffix)."""

    def __init__(self, script):
        self.script, self.calls = script, []

    def request(self, method, url, **kw):
        self.calls.append({"method": method, "url": url, "json": kw.get("json"),
                           "headers": kw.get("headers") or {}, "params": kw.get("params")})
        for (m, suffix), items in self.script.items():
            if m == method and url.endswith(suffix):
                item = items.pop(0) if len(items) > 1 else items[0]
                if isinstance(item, Exception):
                    raise item
                return item
        raise AssertionError(f"unscripted call {method} {url}")

    def paths(self):
        return [(c["method"], c["url"].replace(pc.BASE, "")) for c in self.calls]


def conn(name="iyaralabs"):
    return Resp(200, {"connections": [{"platformId": PID, "username": "@" + name}]})


def base_script(extra=None):
    s = {
        ("GET", "/platform-connections"): [conn()],
        ("POST", "/create-post"): [Resp(200, {"success": True, "postGroupId": "G1"})],
        ("POST", "/get-upload-url"): [Resp(200, {"uploadUrl": S3, "fileUrl": "f", "mediaId": "m"})],
        ("PUT", S3): [Resp(200)],
        ("PUT", "/update-post/G1"): [Resp(200, {"success": True})],
        ("GET", "/get-post/G1"): [Resp(200, {"postGroup": {"status": "draft"}})],
        ("DELETE", "/delete-post/G1"): [Resp(200, {"success": True})],
    }
    s.update(extra or {})
    return s


def make(script):
    os.environ["PUBLORA_IG_API_KEY"] = "k_test"
    os.environ["INSTAGRAM_PLATFORM_ID"] = PID
    os.environ["INSTAGRAM_EXPECTED_USERNAME"] = "IyaraLabs"
    fs = FakeSession(script)
    c = pc.PubloraClient(session=fs)
    c._sleep = lambda s: None
    return c, fs


def raises(exc, fn):
    try:
        fn()
    except exc as e:
        return e
    raise AssertionError(f"expected {exc.__name__}")


def ok(label):
    global passed
    passed += 1
    print("PASS", label)


tmp = pathlib.Path(tempfile.mkdtemp())
guard.STATE, guard.PAUSE, guard.LEDGER = tmp, tmp / "PAUSE", tmp / "ledger.jsonl"
imgs = []
for i in (1, 2):
    p = tmp / f"0{i}.jpg"
    p.write_bytes(b"\xff\xd8jpegdata" + bytes([i]))
    imgs.append(str(p))
NOW = "2026-11-03T14:30:00Z"

# 1. no key even with the LinkedIn key set
os.environ.pop("PUBLORA_IG_API_KEY", None)
os.environ["PUBLORA_" + "API_KEY"] = "li_fake"
raises(pc.PubloraError, lambda: pc.PubloraClient(session=FakeSession({})))
os.environ.pop("PUBLORA_" + "API_KEY")
ok("constructor needs PUBLORA_IG_API_KEY only")

# 2. wrong platforms raise before any call
for bad in (["instagram-other"], ["linkedin-1"], [PID, "instagram-other"], []):
    c, fs = make(base_script())
    raises(pc.PlatformGuardError, lambda: c.create_post(content="hi", platforms=bad))
    assert fs.calls == []
ok("platform guard blocks before any call")

# 3. publish order, no scheduledTime on create, on_draft gets the gid
c, fs = make(base_script())
seen = []
res = c.publish_media_post(content="hello", platforms=[PID], media=imgs, scheduled_time=NOW, on_draft=seen.append)
assert seen == ["G1"] and res["postGroupId"] == "G1" and res["scheduledTime"] == NOW
paths = fs.paths()
assert paths[0] == ("GET", "/platform-connections")
assert paths[1] == ("POST", "/create-post")
assert "scheduledTime" not in fs.calls[1]["json"]
assert paths[2:6] == [("POST", "/get-upload-url"), ("PUT", S3), ("POST", "/get-upload-url"), ("PUT", S3)]
assert fs.calls[2]["json"]["fileName"] == "01.jpg" and fs.calls[4]["json"]["fileName"] == "02.jpg"
assert paths[6] == ("PUT", "/update-post/G1") and fs.calls[6]["json"]["scheduledTime"] == NOW
ok("publish call order")

# 9. S3 PUT carries no Publora key; the key is never on the session
for call in fs.calls:
    if call["url"] == S3:
        assert "x-publora-key" not in call["headers"]
    else:
        assert call["headers"].get("x-publora-key") == "k_test"
assert not hasattr(fs, "headers")
ok("S3 PUT has no x-publora-key")

# 4. a 500 on create is exactly one call after verify, never retried
c, fs = make(base_script({("POST", "/create-post"): [Resp(500, {"e": "x"})]}))
e = raises(pc.PubloraError, lambda: c.publish_media_post(content="hello", platforms=[PID], media=imgs, scheduled_time=NOW))
assert [p for p in fs.paths() if p[1] == "/create-post"] == [("POST", "/create-post")]
assert len(fs.calls) == 2  # connections + one create
ok("500 on create is not retried")

# 5. upload failure -> get_post then DELETE
c, fs = make(base_script({("PUT", S3): [Resp(403, {"e": "denied"})]}))
raises(pc.PubloraError, lambda: c.publish_media_post(content="hello", platforms=[PID], media=imgs, scheduled_time=NOW))
tail = fs.paths()[-2:]
assert tail == [("GET", "/get-post/G1"), ("DELETE", "/delete-post/G1")], tail
ok("upload failure cleans up the draft")

# 6a. timeout on update + scheduled -> recovered
c, fs = make(base_script({("PUT", "/update-post/G1"): [requests.Timeout("t")],
                            ("GET", "/get-post/G1"): [Resp(200, {"postGroup": {"status": "scheduled"}})]}))
res = c.publish_media_post(content="hello", platforms=[PID], media=imgs[:1], scheduled_time=NOW)
assert res.get("recovered") is True
assert not any(m == "DELETE" for m, _ in fs.paths())
ok("update timeout, scheduled -> recovered")

# 6b. timeout on update + draft -> delete, PubloraError (C3)
c, fs = make(base_script({("PUT", "/update-post/G1"): [requests.Timeout("t")]}))
raises(pc.PubloraError, lambda: c.publish_media_post(content="hello", platforms=[PID], media=imgs[:1], scheduled_time=NOW))
assert ("DELETE", "/delete-post/G1") in fs.paths()
ok("update timeout, still draft -> deleted")

# 6c. timeout on update + get_post fails -> PubloraUnknown, never delete
c, fs = make(base_script({("PUT", "/update-post/G1"): [requests.Timeout("t")],
                            ("GET", "/get-post/G1"): [Resp(404, {"e": "gone"})]}))
e = raises(pc.PubloraUnknown, lambda: c.publish_media_post(content="hello", platforms=[PID], media=imgs[:1], scheduled_time=NOW))
assert e.post_group_id == "G1" and not any(m == "DELETE" for m, _ in fs.paths())
ok("update timeout, get_post fails -> PubloraUnknown, no delete")

# 6d. 4xx on update -> delete + PubloraError
c, fs = make(base_script({("PUT", "/update-post/G1"): [Resp(400, {"e": "bad"})]}))
raises(pc.PubloraError, lambda: c.publish_media_post(content="hello", platforms=[PID], media=imgs[:1], scheduled_time=NOW))
assert ("DELETE", "/delete-post/G1") in fs.paths()
ok("update 4xx -> draft deleted")

# 7. 302 raises
c, fs = make(base_script({("GET", "/platform-connections"): [Resp(302)]}))
e = raises(pc.PubloraError, c.verify_account)
assert "redirect" in str(e)
ok("302 refused")

# 8. verify_account failures
c, fs = make(base_script({("GET", "/platform-connections"): [Resp(200, {"connections": []})]}))
raises(pc.PlatformGuardError, c.verify_account)
two = Resp(200, {"connections": [{"platformId": PID, "username": "iyaralabs"},
                                 {"platformId": "instagram-999", "username": "other"}]})
c, fs = make(base_script({("GET", "/platform-connections"): [two]}))
raises(pc.PlatformGuardError, c.verify_account)
c, fs = make(base_script({("GET", "/platform-connections"): [conn("someoneelse")]}))
raises(pc.PlatformGuardError, c.verify_account)
c, fs = make(base_script())
assert c.verify_account()["platformId"] == PID
c.verify_account()
assert len(fs.calls) == 1  # cached
ok("verify_account: 0 / 2 connections, username mismatch, cache")

# M6. empty content only for stories
c, fs = make(base_script())
raises(pc.PubloraError, lambda: c.create_post(content="  ", platforms=[PID]))
assert fs.calls == []
r = c.create_post(content="", platforms=[PID], platform_settings={"instagram": {"videoType": "STORIES"}})
assert r["postGroupId"] == "G1"
ok("empty content only for stories")

# GET retries on 5xx, writes never
c, fs = make(base_script({("GET", "/account-context"): [Resp(503), Resp(200, {"context": {"q": 1}})]}))
assert c.account_context(scheduled_time=NOW) == {"q": 1} and len(fs.calls) == 2
ok("GET retries transient 5xx")

# delete_post refuses live groups
c, fs = make(base_script({("GET", "/get-post/G1"): [Resp(200, {"postGroup": {"status": "published"}})]}))
raises(pc.PubloraError, lambda: c.delete_post(post_group_id="G1"))
assert not any(m == "DELETE" for m, _ in fs.paths())
ok("delete_post refuses a live group")

# M8. lost create response: unique draft match -> gid recorded; none -> PAUSE
now_iso = datetime.now(timezone.utc).isoformat()
row = {"postGroupId": "GX", "content": "hello", "createdAt": now_iso}
c, fs = make(base_script({("POST", "/create-post"): [requests.Timeout("t")],
                            ("GET", "/list-posts"): [Resp(200, {"posts": [row]})]}))
seen = []
e = raises(pc.PubloraUnknown, lambda: c.publish_media_post(content="hello", platforms=[PID], media=imgs[:1],
                                                          scheduled_time=NOW, on_draft=seen.append))
assert seen == ["GX"] and e.post_group_id == "GX" and not guard.PAUSE.exists()
c, fs = make(base_script({("POST", "/create-post"): [requests.Timeout("t")],
                            ("GET", "/list-posts"): [Resp(200, {"posts": []})]}))
raises(pc.PubloraUnknown, lambda: c.publish_media_post(content="hello", platforms=[PID], media=imgs[:1], scheduled_time=NOW))
assert guard.PAUSE.exists()
guard.PAUSE.unlink()
ok("lost create response: matched draft or PAUSE")

# a non-Timeout transport error on a write is unknown too, never a plain error (no double create)
c, fs = make(base_script({("PUT", "/update-post/G1"): [requests.exceptions.ChunkedEncodingError("x")],
                            ("GET", "/get-post/G1"): [Resp(200, {"postGroup": {"status": "scheduled"}})]}))
assert c.publish_media_post(content="hello", platforms=[PID], media=imgs[:1], scheduled_time=NOW).get("recovered") is True
c, fs = make(base_script({("POST", "/create-post"): [requests.exceptions.ChunkedEncodingError("x")],
                            ("GET", "/list-posts"): [Resp(200, {"posts": []})]}))
raises(pc.PubloraUnknown, lambda: c.publish_media_post(content="hello", platforms=[PID], media=imgs[:1], scheduled_time=NOW))
guard.PAUSE.unlink()
ok("RequestException on a write -> PubloraUnknown")

# lost create: drafts on another platform are ignored; a naive timestamp counts as UTC
naive = datetime.now(timezone.utc).replace(tzinfo=None).isoformat()
other = {"postGroupId": "GO", "content": "hello", "createdAt": naive, "platforms": ["instagram-999"]}
mine = {"postGroupId": "GM", "content": "hello", "createdAt": naive, "platforms": [PID]}
c, fs = make(base_script({("POST", "/create-post"): [requests.Timeout("t")],
                            ("GET", "/list-posts"): [Resp(200, {"posts": [other, mine]})]}))
seen = []
raises(pc.PubloraUnknown, lambda: c.publish_media_post(content="hello", platforms=[PID], media=imgs[:1],
                                                      scheduled_time=NOW, on_draft=seen.append))
assert seen == ["GM"] and not guard.PAUSE.exists()
assert pc._parse_ts("2026-11-03T14:30:00").tzinfo is not None
ok("lost create: platform filter + naive timestamp as UTC")

# media validation happens before any call
c, fs = make(base_script())
raises(pc.PubloraError, lambda: c.publish_media_post(content="x", platforms=[PID], media=[], scheduled_time=NOW))
raises(pc.PubloraError, lambda: c.publish_media_post(content="x", platforms=[PID], media=[str(tmp / "nope.jpg")], scheduled_time=NOW))
assert fs.calls == []
ok("media validated before any call")

print(f"{passed} tests passed")
