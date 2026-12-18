# Visuals ledger

P14 (harvest) appends one row per build and tree. Read it before choosing a signature (MANIFEST selection step 3): never the previous build's entry; when several entries fit, prefer the least used.

Record the actual values, not a summary, so "at least 3 of geometry, trigger, timing, colour, mask differ from the last use of this entry" can be checked by comparing rows. Entry names are the MANIFEST names (`follow-spot`, `bespoke`); the tree column says desktop or mobile, so there is no `follow-spot/mobile` name. No client copy or assets in this file: values and token names only.

| date | site | entry | tree | geometry | trigger | timing | colour token | mask motif | TF §9 score | harvested? |
|---|---|---|---|---|---|---|---|---|---|---|
| pre-2026-12 | prince-av | follow-spot | desktop | radius [30, 22], core 0.18 | pointer + idle, idleAfterMs 3200 | follow 0.07, idle.periodMs [5600, 7300], amplitude [26, 16], center [58, 48] | shade var(--ink), litColor var(--paper), dim [0.45, 0.8] | headline radiusPx 320 | — | yes |
| pre-2026-12 | prince-av | follow-spot | mobile | origin (not recorded) | origin | origin | origin | origin | — | yes |

Column guide for `follow-spot`: geometry = `radius`, `core`; trigger = pointer, idle or scroll plus `idleAfterMs`; timing = `follow`, `idle.periodMs`, `cueMs` (mobile: `periodMs`, `passes`); colour token = `shade`, `litColor`, fixture or sweep colour; mask motif = headline `radiusPx`, plate crop (mobile: `angleDeg`, `bandPct`).
