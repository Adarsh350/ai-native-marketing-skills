# View Transitions (React `<ViewTransition>`)

(source: https://react.dev/blog/2026/09/09/react-19-3, 2026-09-09; adapted from the Vercel agent-skills React View Transitions skill)

First choice for route, state and list transitions (T3). Prefer it over the superseded `next-view-transitions` package (starter: `templates/motion/page-transition.tsx`). Never call `document.startViewTransition` yourself. `AnimatePresence` is for in-page presence only.

## Support
- Same-document transitions: Baseline Newly available since Firefox 144 (Oct 2025), alongside Chromium 111+ and Safari 18+ (verified 2026-12-04, https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available). Firefox's first release has no transition types.
- Cross-document (MPA, `@view-transition { navigation: auto }`): partial, Chromium and Safari; Firefox still partial (verified 2026-12-04, https://caniuse.com/cross-document-view-transitions). Treat as enhancement only.
- Unsupported browsers skip the animation and just navigate. React `<ViewTransition>` needs React 19.3+ (stable). Next.js App Router bundles the needed React; do not install `react@canary` there. Outside Next, check the installed version.

## Rules
- Each `<ViewTransition>` must express spatial relationship or continuity. If you cannot say what it communicates, omit it.
- Triggers: `enter` (mounted), `exit` (unmounted), `update` (content or size change inside), `share` (same `name` unmounts in one place and mounts in another). Only updates inside `startTransition`, `useDeferredValue` or a `<Suspense>` reveal animate; plain `setState` does not.
- Place `<ViewTransition>` before any DOM node in the subtree; a wrapping `<div>` outside it suppresses enter and exit.
- Props take `"auto"` (cross-fade), `"none"`, a CSS class name, or `{ [type]: value, default }` maps. With `default="none"` only listed triggers run.
- DOM only (no React Native).

## Patterns, in implementation order
1. Shared element: same `name` on source and target (thumbnail to detail hero).
2. Suspense reveal: simple string `enter` / `exit` on the boundary content.
3. List reorder: stable per-item `key`.
4. State enter/exit: conditional mount.
5. Route change: page-level wrapper.

## Direction
Call `addTransitionType('nav-forward')` inside `startTransition` before `router.push`, then put a type-keyed map on each page component (not the layout): `enter={{ 'nav-forward': 'slide-from-right', 'nav-back': 'slide-from-left', default: 'none' }}`. Directional slides only for hierarchical (list to detail) or ordered (prev/next) navigation; lateral tabs get a plain fade or `default="none"`. `router.back()` and the browser back button carry no type, so typed animations fall to `default`; use `router.push(url)` when direction matters. Types are absent during later Suspense reveals.

## Audit first
Before adding any, list every `Link` / `router.push`, every `Suspense` boundary, every route, persistent elements (header, nav, sidebar) and shared visuals. Produce a table (route, goes to, direction, pattern). Isolate persistent elements with `style={{ viewTransitionName: 'site-header' }}` plus a CSS rule that disables their animation (use a backdrop workaround for `backdrop-filter` elements). Keep ordinary cross-fades opacity-only. Verify forward, back and reduced-motion in a real browser.

## Reduced motion
```css
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation: none; }
}
```
Always ship this rule; a plain opacity cross-fade may remain.

## No JS
The transition is an enhancement over ordinary navigation: links remain real `<a href>` and pages render on the server, so without JavaScript the page loads normally with no animation.
