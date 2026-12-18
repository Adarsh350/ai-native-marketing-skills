---
name: react-markdown-v9-img-types
description: |
  Fix TypeScript error "Type 'Blob' is not assignable to type 'string'" when using
  react-markdown v9 with a custom img component in a Next.js TypeScript project.
  Use when: (1) components prop on ReactMarkdown throws TS2322 about img, (2) src 
  type mismatch between ImgHTMLAttributes and custom ImgProps, (3) after removing 
  @ts-expect-error suppressions from react-markdown imports.
author: Claude Code
version: 1.0.0
date: 2026-05-18
---

# react-markdown v9 Custom img Component TypeScript Error

## Problem

TypeScript build fails with:

```
Type '({ src, alt }: ImgProps) => JSX.Element | null' is not assignable to type 
'FunctionComponent<ClassAttributes<HTMLImageElement> & ImgHTMLAttributes<HTMLImageElement> & ExtraProps>'.
  Types of parameters '__0' and 'props' are incompatible.
    Type 'string | Blob | undefined' is not assignable to type 'string | undefined'.
      Type 'Blob' is not assignable to type 'string'.
```

## Context / Trigger Conditions

- Using `react-markdown` v9 with a `components` prop containing a custom `img` renderer
- TypeScript strict mode
- Custom `ImgProps` type defined as `{ src?: string; alt?: string }` 
- Error appears after installing types or removing `@ts-expect-error` suppressions

## Root Cause

`react-markdown` v9's `img` component receives props typed as `ImgHTMLAttributes<HTMLImageElement>`,
where `src` is `string | Blob | undefined` — not just `string | undefined`. The narrower custom
type is incompatible.

## Solution

**Step 1**: Widen the `ImgProps` type:

```typescript
// Before (wrong)
type ImgProps = { src?: string; alt?: string };

// After (correct)
type ImgProps = { src?: string | Blob; alt?: string };
```

**Step 2**: Add `typeof` narrowing in the component body:

```typescript
img: ({ src, alt }: ImgProps) => {
  if (!src || typeof src !== 'string') return null;  // narrow Blob away
  return (
    <Image src={src} alt={alt ?? ''} width={800} height={400}
      style={{ width: '100%', height: 'auto' }} className="rounded-lg" />
  );
},
```

## Verification

`next build --webpack` completes with no TypeScript errors.

## Notes

- The `Blob` type in `src` is inherited from the HTML spec; in practice react-markdown 
  never passes a Blob, so the `typeof` guard is safe and never rejects valid content.
- Other element types (`HeadingProps`, `ParagraphProps`, etc.) are not affected — only `img`.
- If using `next/image`, the `Image` component requires a string `src`, making the type 
  narrowing mandatory anyway.
