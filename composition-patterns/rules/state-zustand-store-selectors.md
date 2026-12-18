---
title: Zustand Stores - Typed Slices and Per-Field Selectors
impact: MEDIUM
impactDescription: limits re-renders and keeps the store typed and subscribable outside React
tags: composition, state, zustand, selectors
---

## Zustand Stores - Typed Slices and Per-Field Selectors

When the provider in `state-decouple-implementation` is backed by Zustand, keep
state and actions in separate types, wrap with `subscribeWithSelector`, and
read one field per selector.

**Incorrect (whole-store read re-renders on any change):**

```tsx
const { items, isLoading } = useMyStore()
```

**Correct (separate types, middleware, per-field selectors):**

```tsx
import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

export interface MyState { items: Item[]; isLoading: boolean }
export interface MyActions {
  addItem: (item: Item) => void
  loadItems: () => Promise<void>
}
export type MyStore = MyState & MyActions

export const useMyStore = create<MyStore>()(
  subscribeWithSelector((set, get) => ({
    /* state and actions */
  }))
)

// Re-renders only when `items` changes
const items = useMyStore((state) => state.items)

// Subscribe outside React (needs subscribeWithSelector)
useMyStore.subscribe(
  (state) => state.selectedId,
  (selectedId) => console.log('Selected:', selectedId),
)
```

Adapt to the installed Zustand version; these are fragments.

Source: sickn33/agentic-awesome-skills `zustand-store-ts` (2026-10-31).
