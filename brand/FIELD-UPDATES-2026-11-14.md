# Field updates (2026-11-14)

Dated additions on top of `FIELD-UPDATES.md`; do not edit the mode folders. Technique only, no upstream wording.

## design (logo, cip, icon), banner-design, brandkit: OpenAI image models
- Newer than the 2.5 IDs in `FIELD-UPDATES.md`: `gpt-image-2.6-sunburst` (precise editing) and `gpt-image-2.6-flare` (fast everyday generation) released 2026-11-04. Prefer them over `gpt-image-2.5-*` where OpenAI image generation is already authorised. Same cost flag applies before any run.
- New options on 2.6: adjustable complexity, SVG output and animated GIF output (useful for logo/icon drafts and motion banners), plus markup-guided editing (annotate the image to say what to change); markup-guided editing also covers 2.5. (source: https://developers.openai.com/api/docs/changelog, 2026-11-04).

## design, brandkit, banner-design: diagram and workflow visuals (technique)
Source: https://github.com/aresbit/MateBot2tg/tree/main/skills/excalidraw-diagram-skill (checked 2026-11-14). Applies when a brand deliverable needs an architecture, process or workflow diagram. The design principles below are tool-agnostic; the upstream outputs Excalidraw JSON, but no brand mode generates that here, so use them with whatever diagram tool is in play (SVG, HTML).
- Argue, do not display: the shape should be the meaning. Isomorphism test: with all text removed, does the structure alone still communicate the concept? If not, redesign. Education test: could a viewer learn something concrete, or are they just reading labels on boxes?
- Depth first: conceptual diagrams use abstract shapes; technical diagrams must carry evidence artifacts (real code snippets, JSON payloads, event or API names, sample input and output, UI mockups), researched from the actual spec, not placeholders.
- Multi-zoom: a summary flow, labelled section boundaries, then detail inside sections.
- Default to free-floating text; add a container only when it groups or emphasises. Keep all colours in one palette file (here: the project's brand tokens) as the single source of truth.

Newer additions (Nano Banana 3, editorial illustration, token alias validation, design-system governance, field-level guardrails): `FIELD-UPDATES-2026-12-12.md`.
