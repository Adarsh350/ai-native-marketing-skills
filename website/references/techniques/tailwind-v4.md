# Tailwind v4 (CSS-first)

Default styling stack. No `tailwind.config.js`; configuration lives in CSS. Check the installed 4.x before using newer utilities (verify at use: https://tailwindcss.com/blog).

## Setup
```css
@import "tailwindcss";
@source "../content";            /* extra paths beyond auto-detection */
@theme {
  --color-ink: oklch(0.2 0.02 260);
  --font-display: var(--font-display-face);
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --breakpoint-3xl: 120rem;
}
```
- Design tokens (colour, type, easing, spacing) go in `@theme`; each becomes a utility and a CSS variable. Tokens come from `DESIGN.md`, never invented in components.
- Next.js: `@tailwindcss/postcss` plugin, one import in `globals.css`. Vite: `@tailwindcss/vite`.
- `@source` adds scan paths (monorepo packages, MDX content). `@plugin` loads plugins; `@custom-variant dark (&:where(.dark, .dark *))` for class dark mode.
- Animation helpers: `tw-animate-css` (replaces `tailwindcss-animate`): `@import "tw-animate-css";`. shadcn/ui on v4 expects it.

## v4 renames and gotchas
- `shadow-sm` is now `shadow-xs`, `shadow` is `shadow-sm`; likewise `blur`, `rounded`, `ring` shift one step. Default ring width is 1px (use `ring-3` for the old look).
- `bg-opacity-*` and friends are gone: use `bg-black/50`. `flex-shrink-*` is `shrink-*`; `flex-grow-*` is `grow-*`.
- Important modifier is trailing: `p-4!`. Variables in arbitrary values use parentheses: `bg-(--brand)`.
- Border and ring default colour is `currentColor`; set it explicitly.
- Stacked variants apply left to right.

## Platform CSS worth using
- Container queries (built in): mark the parent `@container`, then `@md:` / `@lg:` variants respond to the container, not the viewport. Use for cards and sidebars.
- 4.3+: `scrollbar-*` utilities (width, colour, gutter) instead of `::-webkit-scrollbar`; `zoom-*` and `tab-*` also exist (source: https://tailwindcss.com/blog/tailwindcss-v4-3, 2026-05-08).
- Safari 27: `select { appearance: base-select }` makes the native select stylable (see `forms.md`); `light-dark()` accepts images and gradients; `:heading` / `:heading(level)` matches h1-h6; anchor positioning follows transformed anchors (source: https://webkit.org/blog/18325/webkit-features-for-safari-27-0/, 2026-09-17). All are progressive enhancement; keep fallbacks.
- `@starting-style`, `text-wrap: balance`, `field-sizing: content` are available as plain CSS.

## Reduced motion (prefers-reduced-motion)
Use the `motion-safe:` and `motion-reduce:` variants: `motion-safe:animate-fade-in`, `motion-reduce:transition-none`. Default to the no-movement state and opt in to movement under `motion-safe`.

## No JS (works without JavaScript)
Tailwind output is static CSS built at compile time, so styling works without JavaScript. Do not gate layout on a JS-added class; use `:has()`, `peer`, `group` and `details` for no-JS interactivity.

## Do not
- Add a JS config unless a third-party plugin forces it (then `@config`).
- Fall back to Inter or system fonts for display (taste-floor section 2).
- Use `@apply` to rebuild a component library.
