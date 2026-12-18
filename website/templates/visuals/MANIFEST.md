# Visuals library manifest

Signature-moment starters and primitives. A starter is typed, tested and brand-neutral; you adapt it, it is never the design. Read this, then `LEDGER.md`, then the entry's README.

## Selection
1. A brief exists (MD §2). No brief, no signature.
2. Fit gate plus logo-swap pass (TF §9). If swapping the client's logo for another brand's leaves the moment unchanged, it fails.
3. Read `LEDGER.md`: never the previous build's signature, and vary at least 3 of geometry, trigger, timing, colour, mask from the last use of the same entry (compare the recorded values).
4. Fit decides. Among entries that all pass the fit gate, prefer the least used; least-used is only a tie-break, never a reason to pick an entry that fits worse.
5. Nothing fits: build bespoke, then harvest it back into this library so the next build can use it.

## Entry contract (also the harvest contract)
- `use-when` and `never-when` are mandatory fields of every entry (the table columns below); an entry without both is not selectable.
- `Desktop.tsx` + `Mobile.tsx` + `types.ts` (types only) + CSS modules + `README.md`.
- Required brand props with no defaults; optional props are technical knobs only.
- Working reduced-motion, no-JS, saveData and forced-colors states.
- Pauses offscreen and in hidden tabs.
- Auto-motion at most 5s, or pausable.
- Measured gzip sizes in the README, and a licence line.
- Zero client content: no copy, colours, plates, constants or fixtures from a real site.
- Type-check (strict, `noUnusedLocals`): harvest: type-check with a scratch tsconfig outside the skill dir (P14 harvest, `references/phases/ship.md`); install: `npx tsc --noEmit` in the host project.

## Cap and retirement
At most 12 starters. Retire an entry after 6 consecutive builds unused, or 2 fit-gate failures, by moving it to `templates/visuals/_retired/`.

## Entries
| entry | status | use when | never when | desktop | mobile | gz desktop/mobile | licence | per-site input it needs |
|---|---|---|---|---|---|---|---|---|
| `follow-spot` | starter | the subject is light, stage, AV, events, a venue at night, photography, reveal or inspection | SaaS, finance, healthcare, generic agency, cursor as decoration | pointer spotlight, lit headline, optional WebGL rig | lit still band, one sweep | 2432 B (+4310 B lazy rig) / 953 B | original, generalised from prince-av; no client assets | look and sweep values, plate image, headline text; optional rig plate and fixtures |
| `templates/media/LoopVideo.tsx` | primitive | a decorative loop supports a moment | a stock or generic loop is never a signature; an art-directed, brief-backed video can be (TF §9) | yes | yes | see MD | per MD | encoded loop and poster |
| `templates/motion/page-transition.tsx` | starter | route changes need continuity | never the signature; secondary motion only | typed `<ViewTransition>` | same | see file | per file | route map, transition names |
| `templates/media/ScrollScrub.tsx` | primitive | a pre-rendered sequence (product turn, assembly) is the story and scroll drives it | no pre-rendered frames; never pinned on a phone beyond the mobile frame set | yes (desktop frames) | yes (mobile frames) | see file | per file | two frame sets, poster, alt, scroll length |
| `templates/media/ModelStage.tsx` | primitive | an interactive 3D object is the point and the client supplies the model | mobile, or no GLB; three.js is desktop-only, <=180KB gz lazy chunk per TF §9 | yes | no (poster) | see file, excluding three | check model and library licences | client GLB, poster, per-site `Scene` |

## Notes
- GSAP: free, all plugins (verified 2026-12-04).
- Adding an entry: meet the contract, add a row here, add a ledger row on first use.
