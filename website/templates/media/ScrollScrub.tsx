'use client';
// Scroll-driven image sequence. Recipe and encode settings: references/techniques/image-sequence-scrub.md. Copy into each tree that plays it.
// SSR renders the poster <img> (the LCP); the canvas mounts over it only once frame 1 is drawn. No scroll library: one rAF while visible.
// Reduced motion shows the final frame as a still. saveData / slow network / no JS keep the poster.
import { useEffect, useRef } from 'react';
import s from './ScrollScrub.module.css';

export type ScrollScrubProps = {
  frames: { desktop: string[]; mobile: string[] }; // only the set matching the viewport is ever requested
  poster: string; // URL of frame 1, rendered in server HTML
  alt: string;
  heightVh: number; // scroll length, about 250-400
  className?: string;
};

type Conn = { saveData?: boolean; effectiveType?: string };
const FIRST = 6; // frames fetched before the rest
const BATCH = 10;
const EASE = 0.18;
const DPR_CAP = 1.5;

export default function ScrollScrub({ frames, poster, alt, heightVh, className }: ScrollScrubProps) {
  const box = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const key = JSON.stringify(frames); // value, not identity: an inline object literal must not restart the effect

  useEffect(() => {
    const b = box.current;
    const c = cv.current;
    const ctx = c?.getContext('2d');
    if (!b || !c || !ctx) return;
    const conn = (navigator as Navigator & { connection?: Conn }).connection;
    if (conn?.saveData || /^(slow-2g|2g|3g)$/.test(conn?.effectiveType ?? '')) return;
    const f: typeof frames = JSON.parse(key);
    const list = matchMedia('(max-width: 767px)').matches ? f.mobile : f.desktop;
    const n = list.length;
    if (!n) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const imgs: (HTMLImageElement | undefined)[] = [];
    let dead = false;
    let shown = -1; // index on the canvas; a failed or late frame leaves the last good one in place
    let cur = 0;
    let inView = false;
    let raf = 0;

    const load = (i: number) =>
      new Promise<void>((done) => {
        const im = new Image();
        im.src = list[i];
        im.decode().then(() => (imgs[i] = im)).catch(() => {}).finally(done);
      });

    const size = () => {
      const r = b.getBoundingClientRect();
      const d = Math.min(devicePixelRatio || 1, DPR_CAP);
      c.width = Math.round(r.width * d);
      c.height = Math.round(innerHeight * d);
      shown = -1;
    };
    const draw = (i: number) => {
      const im = imgs[i];
      if (!im || i === shown) return;
      const k = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight); // cover, in the draw call
      const w = im.naturalWidth * k;
      const h = im.naturalHeight * k;
      ctx.drawImage(im, (c.width - w) / 2, (c.height - h) / 2, w, h);
      shown = i;
      b.setAttribute('data-ready', '');
    };
    const tick = () => {
      const r = b.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      cur += (p * (n - 1) - cur) * EASE;
      draw(Math.round(cur));
      raf = inView ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView && !raf && !still) raf = requestAnimationFrame(tick);
    });
    const onResize = () => {
      size();
      draw(still ? n - 1 : Math.round(cur));
    };

    const run = async () => {
      size();
      const order = still ? [n - 1] : Array.from({ length: n }, (_, i) => i);
      const head = order.slice(0, FIRST);
      await Promise.all(head.map(load));
      if (dead) return;
      draw(still ? n - 1 : 0);
      if (!still) io.observe(b);
      addEventListener('resize', onResize);
      for (let i = FIRST; i < order.length && !dead; i += BATCH) await Promise.all(order.slice(i, i + BATCH).map(load));
    };
    const start = () => {
      if ('requestIdleCallback' in window) requestIdleCallback(() => void run(), { timeout: 2000 });
      else setTimeout(() => void run(), 1200);
    };
    if (document.readyState === 'complete') start();
    else addEventListener('load', start, { once: true });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('load', start);
      removeEventListener('resize', onResize);
      b.removeAttribute('data-ready');
    };
  }, [key]);

  return (
    <div ref={box} className={className ? `${s.box} ${className}` : s.box} style={{ height: `${heightVh}vh` }}>
      <div className={s.stage}>
        {/* eslint-disable-next-line @next/next/no-img-element -- server poster is the LCP; pass loading/fetchpriority via the page if swapped for next/image */}
        <img className={s.poster} src={poster} alt={alt} loading="eager" fetchPriority="high" decoding="async" />
        <canvas ref={cv} className={s.canvas} aria-hidden="true" />
      </div>
    </div>
  );
}
