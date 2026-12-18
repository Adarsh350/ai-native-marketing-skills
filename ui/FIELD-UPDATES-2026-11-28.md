# UI field updates, 2026-11-28

Additive to `FIELD-UPDATES.md` and `FIELD-UPDATES-2026-11-14.md`. Vendored mode files are untouched; read this with the named mode.

## impeccable (animate), taste-skill, gpt-tasteskill
- Motion UI 5.0.0 (2026-11-24): adds an `FX` component and `<motion-fx>` element that draw live HTML into a WebGPU canvas; needs `motion` 14.14.0 or later. Shaders were removed from Gallery. FX falls under the Motion+ licence, not MIT: flag that before using it on a client site. Verify before shipping. (source: https://motion.dev/changelog, 2026-11-24)
- Motion UI 5.1.0 (2026-11-25): `splitText` gains a `useSplitText` hook, a `revert()` method, an optional callback and inline markup retention. Line layout changed, and the container `aria-label` was removed, so screen readers now read split text differently: do not rely on that `aria-label`; check split headings with a screen reader. (source: https://motion.dev/changelog, 2026-11-25)
- Lenis v1.3.29 (2026-11-26): `allowNestedScroll: 'smooth'` smooth-scrolls nested scrollable elements, and `Lenis.get(element)` returns their instances. Pin lenis at 1.3.29 or later. No breaking changes or deprecations listed. (source: https://github.com/darkroomengineering/lenis/releases, 2026-11-26)

## impeccable (shape, critique), taste-skill
- When using AI to generate UI from research, have a researcher synthesize findings and recommendations first and pass those as context, not raw user comments. NN/g: AI designs met 77.9% of scorecard criteria with synthesized findings versus 69.5% with raw user comments (p<0.001); the gap was 11.4 points for flight rebooking and 5.5 for checkout. (source: https://www.nngroup.com/articles/raw-data-vs-synthesized-data/, 2026-11-20)
