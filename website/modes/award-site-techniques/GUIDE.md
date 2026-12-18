---
name: award-site-techniques
description: Lookup of 124 video-sourced animation, 3D, shader and scroll technique entries, each with a code pattern, a gotcha and a cited source (channel, video, timestamp). Use it to check how an effect is really built and what breaks, once the design decision is made. Not a design library and not a source of components.
---

# Award-Site Techniques

A searchable table of technique gotchas. It picks no colours, fonts or layout; it answers "how is this effect built, and where does it go wrong". Every row cites its source video, so nothing in it is invented.

Templates were removed on 2026-12-04. Working patterns now live in `website/references/techniques/`; start at `website/references/techniques/INDEX.md`. Typed starters live in `website/templates/media/`, `website/templates/motion/` and `website/templates/visuals/` (paths from the skills root).

> **Taste floor:** `website/references/taste-floor.md` §9.6 bans default particles, aurora/gradient blobs, shader-gradient meshes, grain as a default and generic Spline blobs; an entry here never overrides it.

## Search

```bash
python "$HOME/.claude/skills/website/modes/award-site-techniques/scripts/search.py" <keywords>
```

```bash
python scripts/search.py scrub scroll
python scripts/search.py --category shader --max-results 10
python scripts/search.py --stack "Three.js"
python scripts/search.py --list-categories
python scripts/search.py lenis --json
```

Scoring: technique-name match beats category match beats full-text match. Each result gives the technique, category, stack, source with timestamp and URL, a description, a `code_pattern` and a `gotcha`.

`code_pattern` is a compressed illustration, not a module to paste. Open the source URL at the cited timestamp before implementing anything for real, then adapt it to the project and its reduced-motion, mobile and no-JS rules.

## Categories

`scroll-orchestration`, `smooth-scroll`, `animation-primitive`, `3d`, `shader`, `post-processing`, `particles`, `gpu-compute`, `page-transitions`, `physics`, `cursor-effect`, `audio-reactive`, `generative`, `text-effect`, `marquee`, `micro-interaction`, `react-integration`, `asset-prep`, `responsive`, `research-process`.

## Notes

- Entries are as recorded in the source video. Rows marked `[stale: ...]` were overtaken by newer versions; trust the recipes in `website/references/techniques/` over them.
- A video URL from the user: watch the cited moment, then search here for the matching row before writing anything.
