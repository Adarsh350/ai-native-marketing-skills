// Route transition starter: React <ViewTransition> (see references/techniques/view-transitions.md).
// Wrap each PAGE (not the layout) in <PageTransition>. Use <DirectionalLink> for hierarchical
// (list -> detail) or ordered (prev/next) navigation; lateral navigation uses plain <Link>, no transition.
// If the installed Next gates this behind `experimental.viewTransition`, enable it in next.config
// after checking node_modules/next/dist/docs/.
// Secondary motion only: never the signature moment (taste-floor section 9).
'use client';

import { ViewTransition, startTransition, addTransitionType, type ReactNode, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import './page-transition.css';

export type NavDirection = 'nav-forward' | 'nav-back';

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      default="none"
      enter={{ 'nav-forward': 'vt-from-right', 'nav-back': 'vt-from-left', default: 'none' }}
      exit={{ 'nav-forward': 'vt-to-left', 'nav-back': 'vt-to-right', default: 'none' }}
    >
      {children}
    </ViewTransition>
  );
}

// Wraps next/link so prefetch and the real <a href> (works without JS) are kept.
export function DirectionalLink(p: { href: string; direction: NavDirection; children: ReactNode; className?: string }) {
  const router = useRouter();
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    startTransition(() => {
      addTransitionType(p.direction);
      router.push(p.href);
    });
  };
  return (
    <Link href={p.href} className={p.className} onClick={onClick}>
      {p.children}
    </Link>
  );
}
