# Voice & Brand Profile (Adarsh install)

Every writing sub-skill reads this file when `filled: yes`. It is deliberately a router, not a copy: the authoritative voice lives in `adarsh-voice` and `iyara-voice`, so there is one source of truth and nothing here can drift.

## Status

- filled: yes
- source: adarsh-voice (personal), iyara-voice + iyara-labs (company)
- updated: 2026-10-04

## 0. Which voice? Decide before drafting

- **Author = Adarsh personal** → invoke `adarsh-voice` (it loads `human-writing` first). Its register map, intake gate, fabrication gate and LinkedIn quality layer decide the draft. Calibrate against `C:/Users/JobSearch/.claude/skills/adarsh-voice/references/calibration-posts.md`. LinkedIn is Band 2 (public-composed).
- **Author = Iyara Labs page** → `iyara-labs` for facts, `iyara-voice` for every wording decision. Em dashes are banned in full.
- **Unclear** → ask which, once. Do not guess.

## 1. Voice fingerprint (Adarsh personal, essentials only)

- Sentence rhythm: a long reflective sentence slammed against a short punch ("But I'll try." / "There. I said it."). His strongest tell.
- Punctuation: em dashes are part of how he writes. Do NOT cap, strip or flag them in his personal drafts.
- Tone: direct, concrete, self-deprecating warm humor, genuine care for the reader, credits people by name when real.
- Never: corporate-speak, "excited to share", "I hope this finds you well", engagement bait, hashtags on posts, hollow scaffolds (see the scaffold blocklist in `adarsh-voice`).
- Tics are a menu: pick 2-3 per piece, never all.
- Delivery: hand over as "a draft for you to make yours". Slightly under-polished, no manufactured typos.

## 2. Who he is and who he writes for

- Adarsh Shankar, Director & General Manager at Iyara Labs (AI visibility company; Dubai headquarters, US-based technical team). Based in Abu Dhabi.
- Audience and pillars: confirm per post. Do not assume an ICP; ask in the intake gate or pull from `iyara-labs` (`gtm.md`) when it is Iyara work.

## 3. Hard rules

- Always: real specifics only, supplied by Adarsh. One hard specific per post minimum, or ask.
- Never: invent a metric, name, quote, date or outcome. A vaguer true line beats a sharp invented one.
- LinkedIn mechanics from this bundle still apply as format guidance: hook in the first ~210 chars, links in the first comment, comments 200-350 chars, posts 900-1,300 chars as a sweet spot not a law.

## 4. Links and CTA

- Primary link: ask per post (iyaralabs.com for Iyara work).
- CTA must earn its place; if cutting it improves the post, cut it (`adarsh-voice` CTA test).

## 5. Signature examples

Not duplicated here. Use `adarsh-voice/references/calibration-posts.md`.

## 6. Brand assets (for illustrations)

Left blank on purpose: no brand colours or logo are set, so illustrations use a clean editorial look. Images come from the Codex wrapper (`lib/codex_image.py`, free, uses ChatGPT quota). Fill in a visual style default and palette here when Adarsh picks them.
