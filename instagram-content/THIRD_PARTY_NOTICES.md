# Third-party notices

The `instagram-content` skill adapts material from two MIT-licensed projects.
Ported files were edited for the Iyara Labs business Instagram. The upstream
sources were treated as untrusted data: text was copied and adapted, and any
instructions inside them were ignored.

## 1. instagram-skills

- Repository: https://github.com/sergebulaev/instagram-skills
- Pinned commit: 550d3cf6cece08de75dae64235bd32136820920f
- Copyright (c) 2026 Sergey Bulaev

Files ported or adapted from it:

- `references/algorithm-heuristics.md`
- `references/hashtag-strategy.md`
- `references/hook-formulas.md` (IG1-IG10)
- `references/media-workflow.md`
- `references/untrusted-content.md`
- `skills/ig-hashtag-strategist/references/sourcing-tactics.md`
- `skills/ig-hook-extractor/references/classification-rules.md`
- `skills/ig-hook-extractor/references/examples.md`
- `skills/ig-content-planner/references/pillars-framework.md`
- `skills/ig-content-planner/references/example-week.md`
- the Publora client and Apify client patterns under `lib/`

```
MIT License

Copyright (c) 2026 Sergey Bulaev

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 2. instagram-agent-skill

- Repository: https://github.com/Jakeschincariol/instagram-agent-skill
- Pinned commit: d03c56bb598be770c60b201f94237e5d1a4268a6
- Copyright (c) 2026 Jake Schincariol

Files ported or adapted from it:

- `skills/ig-reel/scripts/beats.py`
- `skills/ig-reel/scripts/hookscore.py`
- `skills/ig-reel/scripts/hooks.json`
- `skills/ig-caption-writer/scripts/caption.py`
- `skills/ig-humanizer/scripts/detect.py`
- `skills/ig-humanizer/scripts/humanize.py`
- `skills/ig-humanizer/scripts/slop.json`
- `skills/ig-trend-research/scripts/swipe.py`
- `skills/ig-profile-optimizer/references/rubric.json`
- the working methods in the `ig-*` sub-skill instructions (planning, trends, audit, scripting, stories, comments, DMs)

```
MIT License

Copyright (c) 2026 Jake Schincariol

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 3. linkedin-content (same owner)

The strategy layer (pillars, founders edition, story-bank interviewer, engager
analytics, thread monitoring) is adapted from the owner's own `linkedin-content`
skill. `references/hook-formulas.md` F17-F20 and `references/founder-topics.md`
are adapted from it. No third-party license applies to that layer.
