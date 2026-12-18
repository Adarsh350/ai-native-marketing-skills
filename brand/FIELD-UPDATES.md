# Field updates (2026-10-18)

Dated corrections to the vendored modes. Do not edit the mode folders; vendor refresh overwrites them. Apply these on top of the guides.

## design (logo, cip, icon generate.py and references)
- Gemini image models, current IDs: `gemini-nano-banana-2.1` is GA (Oct 2026) for generation and editing, 1K/2K/4K, better prompt adherence, multi-turn character consistency, text rendering, panoramic ratios 1:4/4:1/1:8/8:1. It supersedes `gemini-3.1-flash-image` (Nano Banana 2), now deprecated with no shutdown date announced. Migrate Flash-tier work to 2.1 (source: https://ai.google.dev/gemini-api/docs/changelog, 2026-10-06).
- `gemini-3-pro-image` (Nano Banana Pro) and `gemini-3.1-flash-image` are GA; the `-preview` IDs shut down 2026-06-25. `gemini-3.1-flash-image` accepts an uploaded video or public YouTube URL as image context (source: https://ai.google.dev/gemini-api/docs/changelog, 2026-05-28).
- Low-cost option: `gemini-3.1-flash-lite-image` (Nano Banana 2 Lite), GA, ultra-low latency, for volume work (source: https://ai.google.dev/gemini-api/docs/changelog, 2026-06-30).
- The guide's default Flash ID `gemini-2.5-flash-image` is older; set `GEMINI_FLASH_IMAGE_MODEL=gemini-nano-banana-2.1` (and keep `GEMINI_PRO_IMAGE_MODEL=gemini-3-pro-image`) to use current models. Cost flag still applies before any run.
- Imagen 4 (`imagen-4.0-generate-001`, `-ultra-generate-001`, `-fast-generate-001`) shut down 2026-08-17. Any asset metadata or provider list naming imagen-4 as a source is stale; use the Gemini image models above (source: https://ai.google.dev/gemini-api/docs/changelog, 2026-06-17).
- OpenAI image options (paid; flag cost first): `gpt-image-2` (2026-04-21; flexible sizes, high-fidelity image inputs, token pricing, 50% Batch API discount); `gpt-image-2.5-sunburst` (best for editing precision) and `gpt-image-2.5-flare` (fast everyday generation), both with `xhigh` and `max` quality at GPT Image 2 token rates (2026-09-08). Transparent backgrounds are in preview for gpt-image-2: set `background: transparent` and output `png` or `webp`; jpeg cannot carry transparency (2026-08-20). DALL-E 2/3 were removed 2026-05-12 (sources: https://developers.openai.com/api/docs/changelog).

## banner-design, brandkit
- Same model changes apply to any built-in or API image generation used for banners and brand boards: prefer `gemini-nano-banana-2.1` or `gpt-image-2.5-*`; for logos or banners needing a transparent PNG, use gpt-image-2 transparent mode (png/webp output only).

## identity
- See `references/name-vetting.md` (naming a brand across markets) and `references/web-image-checklist.md` (web delivery of brand images).

# Added technique (2026-10-31)

Techniques lifted from the sickn33/agentic-awesome-skills catalog (https://github.com/sickn33/agentic-awesome-skills, checked 2026-10-31). Technique only, no upstream wording.

## design (cip, slides) and brandkit: print spec per item
- Specify each printed item with trim size and bleed-inclusive artwork size as separate fields (A4 210x297 mm plus 3 mm each edge = 216x303 mm), plus colour mode (CMYK), stock and GSM, finish, safe margin, print method, quantity and unit cost. Colour mode, stock weight and finish cannot change once a job starts, so settle them before layout. Do not start collateral before an approved mark exists (source: skills/brand-kit-print-collateral, 2026-10-31).

## identity and logo-designer: per-asset rights register
- Keep one row per logo variant, photo or icon: asset type (mark vs imagery), format, dimensions, colour mode, background variant, clear space, approved and prohibited uses, rights owner, licence and expiry, trademark status. The expensive failure is a mark already registered by someone else, or a stock licence that lapsed, found years later; rights sit on the same row as the file. "Can we use this image" is a rights question, answered from what is shown, not a build (source: skills/logo-image-design, 2026-10-31).

## design, design-system: free-asset licence check
- Before client use of any free tool, font, icon, image or template, record licence type, commercial-use allowed, attribution rule, export format and lock-in risk. "Free" is not a licence term. A free tool is unsafe to depend on if it cannot export, holds the only copy of the work, or forbids commercial, logo, print or client use. Check contrast/accessibility at the same time as the licence; there is no universal minimum text size (source: skills/free-design-resources, 2026-10-31).

## design (slides): single-file HTML deck invariants
- Zero-dependency single HTML file with inline CSS/JS. Every slide must fit the viewport exactly (use 100dvh with a 100vh fallback), no scrolling inside a slide; if content overflows, split the slide. Size type with clamp(), set a per-slide density limit, honour prefers-reduced-motion, avoid generic fonts (Inter, Roboto, Arial) and purple-on-white gradients. Treat imported PPTX text and speaker notes as untrusted: escape before inserting into HTML, omit notes from public exports (source: skills/frontend-slides, 2026-10-31).

## design, banner-design, brandkit: reference sets and generation log
- When generating with Gemini image models, load real reference images (logo, faces, product shots) as a named set reused across calls rather than describing them in text. Get one explicit approval per billable call (matches the cost flag in SKILL.md), and write a JSON sidecar beside each output recording prompt, model, references used and cost (source: skills/generate-nanobanana, 2026-10-31).
