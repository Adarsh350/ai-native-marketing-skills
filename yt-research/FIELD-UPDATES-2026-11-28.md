# yt-research field updates (2026-11-28 run)

Additive to the "yt-dlp client selection and 403s" section in SKILL.md (2026-10-31, release 2026.10.21).

## yt-dlp 2026.11.23 YouTube client defaults (2026-11-23)

Release 2026.11.23 adds the `ios_producer` YouTube player client, temporarily removes `web` from the default YouTube clients, and defaults `player_js_variant` to `tv` (https://github.com/yt-dlp/yt-dlp/releases/tag/2026.11.23, 2026-11-23). Same rule as before: do not pin `--extractor-args youtube:player_client=...`. On a 403 or empty-format error, update yt-dlp first (`python -m pip install -U yt-dlp`) and retry once before reporting.
