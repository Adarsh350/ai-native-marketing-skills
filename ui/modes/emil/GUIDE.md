# Emil (UI polish and motion engineering)

Emil Kowalski's skills (emilkowalski/skills, MIT), installed as one mode. Each sub-skill is a folder here with its own `GUIDE.md` (upstream `SKILL.md`). Paths below are relative to `$HOME/.claude/skills/ui/modes/emil/`.

Read the chosen sub-skill's `GUIDE.md` in full before acting; the summaries here are orientation only. Recommend or run **one** sub-skill (or one short sequence) for the situation. Where a guide says `/animate`, `/break-ui` etc., it means the folder of that name here.

Web work also obeys `$HOME/.claude/skills/website/references/taste-floor.md`; Emil's values are the floor's motion values, so they agree.

## Main flow: idea → ship
1. **Unsure what it should look or feel like** → `prototype/` (several real variants behind a picker, promote the winner).
2. **Build it**, picking by what moves:
   - `pick-ui-library/` first if it needs a dependency (dialog, toast, drawer, command menu, drag and drop, charts). Never hand-roll a toast.
   - `animate/` one animation on the web: animate at all? then tool, properties, curve, duration, interruption, exit.
   - `choreograph/` several elements moving together: staggers, hero entrance, view swaps, siblings closing a gap.
   - `gestures/` finger-driven: drag, swipe, sheets, snap points.
   - `animate-expo/` any of the above in React Native / Expo.
   - `ask-sonner/` toasts with Sonner.
3. **Try to break it** before calling it done:
   - `break-ui/` worst-case data (long names, empty lists, huge counts, emoji, non-Latin, RTL) behind a toggle.
   - `review-animations/` (+ `STANDARDS.md`) reviews motion in the diff. Default to flagging; approval is earned.
   - `mobile-native/` web on a phone: sticky hover, 100vh, input zoom, safe areas.
   - `animation-performance/` anything drops frames.
4. **Learn from the session** → `learn-taste/`: at the end, turn every design correction Adarsh made into a rule with its why, written to the project's `DESIGN.md`.

## Upkeep on an existing codebase
- Motion needs work across the app → `improve-animations/` (read-only audit, writes prioritized plans).
- It feels static → `find-animation-opportunities/` (read-only, proposes motion with exact values).
- It feels slow or over-animated → `remove-animations/` (subtracts only).
If unclear, ask: *bad* motion, *missing* motion, or *too much* motion?

## References underneath
- `emil-design-eng/` core philosophy for UI polish and the invisible details. The fallback when nothing narrower fits.
- `apple-design/` Apple's interface and fluid-motion principles, for the web.
- `animation-vocabulary/` "what is it called when…".
- `ui-cheatsheet.md`, `performance-cheatsheet.md` one-page value tables.

## Common situations
| Ask | Sub-skill |
|---|---|
| "Animate this" | `animate/` |
| "These should come in one after another" | `choreograph/` |
| "It doesn't follow my finger" | `gestures/` |
| "It stutters" / "janky" | `animation-performance/` |
| "Does this animation feel right?" | `review-animations/` |
| "Make the app feel better" | `improve-animations/` |
| "What could animate here?" | `find-animation-opportunities/` |
| "Too much is moving" | `remove-animations/` |
| "Give me a few options" | `prototype/` |
| "Which library should I use?" | `pick-ui-library/` |
| "Feels wrong on my phone" | `mobile-native/` |
| "Try the worst case" | `break-ui/` |
| "Stop making that mistake" | `learn-taste/` |

Not installed: `write-swift` (native Swift, off the web flow) and upstream's `ask-emil` router (this file replaces it).
