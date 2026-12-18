---
title: React 19.3 Composition APIs
impact: MEDIUM
impactDescription: removes wrapper divs and Provider boilerplate
tags: react19, fragment-ref, browser, context, server-components
---

## React 19.3 Composition APIs

> **⚠️ React 19.3+ only.** Skip this if you're on an earlier React 19 minor or React 18 (source: https://react.dev/blog/2026/09/09/react-19-3, 2026-09-09).

Fragment Refs let you act on a group of sibling DOM nodes without a wrapper `<div>` and without the child component exposing a `ref` prop. `fragmentRef.current` is a `FragmentInstance` with `focus`/`focusLast`/`blur`, `addEventListener`/`removeEventListener`/`dispatchEvent`, `observeUsing`/`unobserveUsing`, and `getClientRects`/`getRootNode`/`compareDocumentPosition`/`scrollIntoView`. Events and layout methods act on first-level children.

**Incorrect (wrapper div just to hold a ref):**

```tsx
<div ref={groupRef}>
  {posts.map((p) => <Heading key={p.id}>{p.title}</Heading>)}
</div>
```

**Correct (Fragment ref):**

```tsx
<Fragment ref={fragmentRef}>
  {posts.map((p) => <Heading key={p.id}>{p.title}</Heading>)}
</Fragment>
```

**Incorrect (mounted flag for client-only UI):**

```tsx
const [mounted, setMounted] = useState(false)
useEffect(() => setMounted(true), [])
if (!mounted) return <Skeleton />
```

**Correct (`use(browser())`, `browser` from `react-dom`):**

```tsx
use(browser())
```

It suspends on the server, so the nearest `Suspense` fallback is in the HTML, and does not suspend on the client after hydration.

**Incorrect (wrapper Provider that only forwards a server value):**

```tsx
<UserProvider user={user}>{children}</UserProvider>
```

**Correct (render the Context from a `'use client'` module directly in a Server Component):**

```tsx
<UserContext value={user}>{children}</UserContext>
```
