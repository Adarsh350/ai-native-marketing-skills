# Plan steps (P0-P7)

Everything before code. Each step writes one file; the next step reads it. Planning docs live at the site root; `.website/` holds machine artifacts only. No UI code exists until P7 closes. Shorthand as in SKILL.md: TF, MN, IX, MD.

Floor sections for these steps (MN §0a decides the MN rows): P0-P1 skim MN §0-§1; P3 MN §2; P5 MN §3, §6 and MD §1-§3; P6 MN §3-§4. TF and IX are read whole before P0 ends.

---

## P0 Intake and dispatch → `BRIEF.md`

Edit-mode asks skip this file and go to `edit.md` once the request is classified. Everything else starts here.

**Read first.** The skill's `FIELD-UPDATES.md` inbox, once. Anything in it that touches this run's archetype or stack is applied as a note in BRIEF; folding it into owners is P14's job.

**One intake message, then wait.** Ask in a single message:
1. New build or rebuild? Rebuild needs the URL and the list of pages to keep (never assume all of them).
2. Name, and what the business literally is, in one noun.
3. Who it is for, and the one action a visitor should take.
4. Sites they admire or compete with.
5. Stack (default Next.js + TypeScript + Tailwind) and hosting (see below).
6. Any strong aesthetic direction, and whether the brand stays as it is (`keep`), gets a refresh (`refresh`) or is new (`new`).
7. Pages: one page or many; locales (default `en`; Arabic means RTL, see `references/archetypes/multilang.md`).
8. Assets they own (photos, footage, logo, fonts) and the spend budget for licences or generation. Default spend is 0.
9. Anything behind a login, a paywall or a client portal.

**Spec instead of a brief.** If the client hands over a written spec, read it end to end first. Infer the stack from what it implies (accounts, payments, stored data, languages), write back the inferred stack plus the proposed file tree, and generate nothing until they confirm.

**Classify.** From the answers pick:
- **Archetypes** from `references/archetypes/INDEX.md` (one or more; each archetype file lists its own extra steps and exemptions).
- **Tier:** `light` (one-to-three page site, no custom motion, and the user agrees at P0), `standard` (default), or `award` (flagship, Awwwards/FWA ambition, "$20k feel", heavy motion or 3D).
- **Mode:** `build` (new or rebuild) or `edit` (change to a site that exists).

**Award intake (tier `award` only).** Three more answers go into BRIEF:
- The signature: an existing `templates/visuals/MANIFEST.md` entry that passes the TF §9 fit gate, a `templates/immersive/MANIFEST.md` experience when the brief asks for an immersive, multisensory or installation-like site, a scroll-studio build or pattern (`modes/scroll-studio/library/INDEX.md`) when the signature is something the scroll performs, or bespoke.
- Video: none, a decorative loop, or content video (content video is made through `creator-studio`).
- Licence budget for Motion+, stock, paid fonts and generation engines. It stays 0 unless the client says otherwise in writing.

**Hosting.** Keep the client's host, and record whose account it is. Vercel Hobby is for non-commercial personal use; client and business sites need Pro or the client's own account. Confirm the plan with the operator before deploying (no spend without their OK).

**Exemptions.** Gated routes (logins, portals, paid content) are `noindex` and each gets a public teaser page; list them in the site's `.website/indexability-exempt.json` per IX §10. A runtime CMS is an exemption too, with the risk written into BRIEF (build-time Keystatic is the default). Two trees (`ui/mobile` and `ui/desktop`) are never exempt.

**BRIEF.md holds:** build type, archetypes, tier, mode, locales, `brand: keep | refresh | new`, hosting owner (as a `hosting: vercel` line, or the real host; check-indexability reads it for IX07; off Vercel, add `cache: device-keyed` once the CDN keys on the device signal), assets on hand, spend (0 unless a recorded yes), exemptions, award answers (including `reference: <path or url>`, the craft benchmark the P12 critic compares against), and the conversion goal. Show it and get a yes.

---

## P1 Extract (rebuilds only) → `EXISTING_SITE.md`, `COPY_DRAFT.md`, `ASSETS.md`, `public/images/`

Skip for greenfield. For each page the client chose:
1. Open it with Playwright (navigate, snapshot). Scroll to the bottom and wait about 1.5s so lazy images load, then evaluate the DOM for every `img`, `srcset`, background image, video poster, logo, favicon and OG image.
2. Record structure, nav, heading hierarchy, sections, CTAs, forms and anything worth keeping in `EXISTING_SITE.md`, with the brand signals from computed styles (primary, secondary, background and text colours, font families) and each page's meta title, meta description and OG title/description. Pull every piece of copy, verbatim and in page order, into `COPY_DRAFT.md`.
3. Deduplicate image URLs, then download with PowerShell `Invoke-WebRequest` into `public/images/`, renamed to what they show (`team-office.jpg`, never `img_0042.jpg`; hyphens only). List each in `ASSETS.md` with source URL and status.
4. A download that fails gets `manual download needed` in ASSETS.md and a placeholder (spec in `build.md` P9). Never leave a broken `src`; never stall the build.

**Gate:** `EXISTING_SITE.md`, `COPY_DRAFT.md` and `ASSETS.md` exist, and every page the client chose is represented in them.

---

## P2 Product and research → `PRODUCT.md`, `RESEARCH.md`

**PRODUCT.md** comes from `ui impeccable` init (its `## Setup`): purpose and users, tone, anti-references, design principles, and the register (`brand` or `product`). On a rebuild, pre-fill it from P1 output. The user confirms it. **Gate:** PRODUCT.md exists, is not empty and holds no `[TODO]` marker before the confirm.

**RESEARCH.md:** 3-5 competitors for a greenfield, 2-3 upgrade-focused ones for a rebuild. For each: what they do well, what reads generic, and how this site should differ. Add `## Visitor questions`: the 8-15 questions a real visitor arrives with, ranked by how much they decide the conversion. P3 orders sections from this list.

**Synthesize before anything visual.** The file ends with findings and recommendations, not raw notes or pasted reviews. Every later design step reads the synthesis: an NN/g study found AI-generated designs scored clearly higher when fed synthesized findings than when fed raw user comments.

---

## P3 Information architecture → `IA.md`

Run the `seo-geo` architecture checklist and the `cro` structure checklist together, then write:
- **Routes:** every page, its schema.org type, its primary keyword, and its conversion goal. Slugs and file names use hyphens only (no underscores, no run-together words).
- **Section order per page,** driven by the ranked visitor questions, each section naming the visitor question it answers; the top questions are answered above the fold. Name each section's form (lead item plus one-line list, list, table, quote, ordered list, dated step headings or a timeline drawn to scale, image; grid only for catalogs (TF Definitions) and pricing tiers; comparisons as a table).
- **System pages:** legal pages, a cookie and consent page only when the site sets non-essential cookies or storage or the jurisdiction requires one, `not-found`, `error`.
- **404 policy:** a page that is gone returns 404 or 410 (Google treats them the same), or a 301 only to an equivalent page. It leaves the sitemap, is never blocked in robots.txt and is never redirected to the home page. The custom 404 page carries navigation so the visitor can recover.
- **Parity:** both trees expose the same routes and the same content (MN §2); only layout and interaction differ.
- **Gated routes** from BRIEF with their public teasers.

---

## P4 Copy → `COPY.md`, `PROOF.md`

All words come from `human-writing` (plus the operator's voice skill where one applies). On a rebuild, start from `COPY_DRAFT.md` and refine and upgrade, not rewrite: preserve factual claims, products and names; upgrade voice, sharpen CTAs, cut filler (a full rewrite only when the user asks). `COPY.md` has one section per locale. It covers every page and section, FAQ, legal pages, consent banner (only when one is needed, per P3), 404 and error text, microcopy (buttons, labels, empty and error states), alt text and OG titles/descriptions. The `seo-geo` GEO pass and the `cro` copy pass are report-only: they return findings, and `human-writing` applies them to COPY.md. Neither may add filler. CRO and GEO findings that conflict with TF §1, §3 and §6 are rewritten to comply, never applied as given.

**PROOF.md:** every claim, number, logo, testimonial and award gets a row: id, source, who confirmed it. Before P4 closes, list every unconfirmed row to the user. This blocks. Rows still unconfirmed are cut from COPY.md. Any new claim introduced at P5, P7, P11 or in edit mode reopens this block: a PROOF row and the user's confirmation first.

**Legal pages from the code, not a template.** Draft them from an inventory of what the site will actually do:
- providers named in the env schema and every outbound server call;
- origins in the planned Content-Security-Policy;
- tables or stores that hold personal data, and how long;
- everything a visit puts in the browser (cookies, localStorage, sessionStorage, IndexedDB);
- scheduled jobs that delete or expire data;
- anything a visitor types into an embedded agent that reaches a model provider.

Each sentence must be true of the code on the day it ships: name an analytics tool only in the change that adds it, and promise a retention period only when a job enforces it. Keep the provider list in code next to the pages; P10 adds a test that fails when code reaches a provider the list leaves out. Sign-up flows ask for express consent to the terms, each page carries its date, and a contact address appears only once that mailbox exists. The owner supplies the legal entity and addresses, a working email (and phone when selling to EU consumers), each provider's account, region and DPA, the governing law and supervisory authority, retention periods, and approval of the final text. The privacy text is not EU-only: check the client's jurisdictions (GDPR and the ePrivacy rules in the EU and UK, US state laws such as CCPA/CPRA, and any local data-protection law) and cover the rights, notices and opt-outs each one requires. This is a drafting method, not legal advice.

---

## P5 Concept → `DESIGN.md` (`## Concept`, `## Signature`, `## Media brief`, `## Motion`)

**Before the concepts.** `brand` for the identity when BRIEF says `brand: new` or `refresh` (skip it on `keep`). When the client supplied references, run `ui emil learn-taste` on them and tag these rules `source: client reference`; they never override a Ban. Both are P5 steps before the concepts are drawn, and their output reaches DESIGN.md only through the owner in the table below.

**Three concepts, user picks one.** With `brand: keep`, the existing tokens are fixed and the concepts vary only layout and the signature. Each is at most 150 words and names: the metaphor, three palette roles, the type pairing, the signature moment for each tree, and the template or famous site it must not resemble. There is no model judge here; the user decides. Light tier shows one concept.

**`## Signature`.** For the chosen concept, storyboard the signature per tree in states T0-T5 (rest, first motion, peak, settle, interaction, exit). Pick it through the TF §9 fit gate, the logo-swap test and `templates/visuals/LEDGER.md` (do not repeat a recent client's moment), from `templates/visuals/MANIFEST.md`, `templates/immersive/MANIFEST.md` (full sight-touch-sound experiences; open the entry's live HTML before proposing it) or bespoke. When no starter fits (follow-spot, for one, excludes SaaS, finance and healthcare), a bespoke signature is the expected path, at the BRIEF tier's normal budget. The phone gets its own moment designed for touch, not the desktop one shrunk.

Never force WebGL or video. If the business has no subject that needs depth or footage, the signature is type, layout, light or a single well-made interaction (TF §9 item 5).

**Award tier adds:**
- A three-frame storyboard per tree (open, peak, resolve) drawn as wireframes in DESIGN.md.
- Technique candidates from the lookup: `python "$HOME/.claude/skills/website/modes/award-site-techniques/scripts/search.py" --category <category> --stack <stack>` (`py -3` where `python` is the Store stub). For each candidate kept, record its id, its gotcha and its performance cost in `## Media brief`. Recipes live in `references/techniques/INDEX.md`.
- Pre-rendered, non-interactive 3D (product turns scrubbed by scroll, hero renders, assembly sequences) is rendered in Blender (`references/techniques/blender-turntable.md`). Interactive 3D is three.js (`references/techniques/three-r3f.md`). When the 3D has to *explain* a mechanism (a how-it-works section or a product cutaway with controls), use a Visualize lesson embedded per `modes/visualize/GUIDE.md`.

**`## Media brief`** follows the MD §2 template: what is real, what is generated, which engine, byte budget per tree, poster frames, and the TF §9.7 desktop budget. It is a hard gate: no media is made in P9 without it.

**`## Motion`.** Run `ui emil find-animation-opportunities` here; it feeds the list. The section names the scroll engine (native CSS, Motion, or GSAP; see `references/techniques/motion-tiers.md`) and the reduced-motion map: what every moving element does when the visitor asks for less motion (TF §5).

**Copy amendments.** If the concept needs different words, file them as amendments; `human-writing` applies them to COPY.md. That is the only way back into copy after P4.

**DESIGN.md has one writer per section; every other pass proposes and never writes:**

| Section | Writer |
|---|---|
| `## Concept`, `## Signature`, `## Media brief`, `## Motion` | the session at P5 |
| `## Tokens`, `## Mobile` | the session at P6 |
| Amendments from P7, P11 and edit mode | the same owner, after the proposal is accepted |

---

## P6 Brand and tokens → `DESIGN.md` (`## Tokens`, `## Mobile`), token files, OG and icon

Everything here is constrained to the picked concept; nothing reopens the pick.

1. Write `## Tokens`: with `brand: keep`, record the existing tokens as they are; otherwise colour roles, type scale, spacing (including section padding inside the taste floor's §1 range), radius, shadow, motion durations and easings, all derived from the concept.
2. Write `## Mobile` from MN §3-§4: the phone comp, its navigation pattern, sheets, the thumb zone, and the native patterns this site uses.
3. Emit the tokens once as CSS variables in `design/tokens.css` (a Tailwind v4 `@theme` block, see `references/techniques/tailwind-v4.md`) and mirror them in `design/tokens.ts`. `next/og`, `app/icon` and the web manifest import `tokens.ts`, which is why slop rule S03 exempts it.
4. Specify the OG image (1200×630 via `ImageResponse`) and `app/icon.svg` (brand mark, or a monogram when there is none). P10 builds them.

---

## P7 Plan critique → `PLAN-CRITIQUE.md`

A fresh Opus subagent at `high` effort reads BRIEF, PRODUCT, RESEARCH, IA, COPY, PROOF and DESIGN and judges the chosen concept and the tokens with the `references/critique.md` §Plan (tells J01-J16). It writes PLAN-CRITIQUE.md.

Exit rule: zero open findings tagged generic or unsourced. Fix them in the owning file (copy fixes go through `human-writing`) and re-run only the critique. At most 3 runs, the third at `xhigh`; findings still open after that go to the user. A material concept or IA change re-confirms with the user, and IA changes flow into COPY.md through `human-writing`.

Light tier: the session runs the §Plan list itself as a checklist; no subagent.

Code starts at P8 (`build.md`).
