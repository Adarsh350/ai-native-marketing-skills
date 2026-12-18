'use client';

import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { Aim, FollowSpotDesktopProps, FollowSpotLook, RigConfig } from './types';
import s from './Desktop.module.css';

const LightRig = lazy(() => import('./LightRig'));

type Hints = Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
const IDLE_MS = 5000; // one idle drift episode (WCAG 2.2.2: auto-motion over 5s must be pausable)
const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

// host.getClientRects() is empty when the tree is display:none (the CSS-switch fallback hides one tree): that tree never loads the rig
function canUseRig(host: HTMLElement): boolean {
  const n = navigator as Hints;
  if (!host.getClientRects().length || !matchMedia('(hover: hover) and (pointer: fine)').matches) return false;
  if (n.hardwareConcurrency < 4 || (n.deviceMemory !== undefined && n.deviceMemory < 4) || n.connection?.saveData) return false;
  if (matchMedia('(forced-colors: active)').matches) return false;
  const gl = document.createElement('canvas').getContext('webgl');
  if (!gl) return false;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return true;
}

export default function FollowSpotDesktop({ look: lookIn, plate, headline, rig: rigIn, children, className }: FollowSpotDesktopProps) {
  // props are compared by value: an inline literal must not restart the drift or retry a failed rig
  const lookKey = JSON.stringify(lookIn);
  const rigKey = rigIn ? JSON.stringify(rigIn) : '';
  const look = useMemo(() => JSON.parse(lookKey) as FollowSpotLook, [lookKey]);
  const rig = useMemo(() => (rigKey ? (JSON.parse(rigKey) as RigConfig) : undefined), [rigKey]);
  const hostRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const aimRef = useRef<Aim | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const [state, setState] = useState<'lit' | 'rig'>('lit');
  const [mountRig, setMountRig] = useState(false);
  const failed = useRef(false); // a rig failure is remembered for the component's lifetime
  const ready = useCallback(() => setState('rig'), []);
  const fail = useCallback(() => {
    failed.current = true;
    setMountRig(false);
    setState('lit');
  }, []);

  // Effect 1: the light. Writes CSS variables straight to the DOM, never React state.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const head = headRef.current;
    const { center, amplitude, periodMs } = look.idle;
    const follow = clamp(look.follow, 0.02, 0.2);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const pos = { x: center[0], y: center[1] };
    const aim: Aim = { x: pos.x / 100, y: pos.y / 100 };
    aimRef.current = aim;

    // rects are read before any write
    const draw = (h: DOMRect, t: DOMRect | undefined) => {
      host.style.setProperty('--mx', `${pos.x.toFixed(2)}%`);
      host.style.setProperty('--my', `${pos.y.toFixed(2)}%`);
      host.style.setProperty('--p', (reduce ? 0 : clamp(-h.top / h.height)).toFixed(3));
      if (head && t) {
        head.style.setProperty('--tx', `${(h.left + (pos.x / 100) * h.width - t.left).toFixed(1)}px`);
        head.style.setProperty('--ty', `${(h.top + (pos.y / 100) * h.height - t.top).toFixed(1)}px`);
      }
      const ax = pos.x / 100;
      const ay = pos.y / 100;
      if (ax !== aim.x || ay !== aim.y) {
        aim.x = ax;
        aim.y = ay;
        wakeRef.current?.(); // a sleeping rig resumes
      }
    };
    const place = () => draw(host.getBoundingClientRect(), head?.getBoundingClientRect());

    if (reduce) {
      // static: the lit position is the idle centre; re-place when layout changes
      const ro = new ResizeObserver(place);
      ro.observe(host);
      if (head) ro.observe(head);
      return () => ro.disconnect();
    }

    let raf = 0;
    let last = 0;
    let epoch = -1; // start of the idle drift; pushed ahead of `now` while the pointer is live
    let ptr: { x: number; y: number } | null = null;
    let visible = false;
    let wakeT = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min(now - last, 100) : 16.67;
      last = now;
      const h = host.getBoundingClientRect();
      const t = head?.getBoundingClientRect();
      let tx = center[0];
      let ty = center[1];
      const drifting = epoch >= 0 && now >= epoch && now < epoch + IDLE_MS;
      const p = now < epoch ? ptr : null;
      const live = !!p;
      let a = 1;
      if (p) {
        tx = clamp(((p.x - h.left) / h.width) * 100, 0, 100);
        ty = clamp(((p.y - h.top) / h.height) * 100, 0, 100);
      } else if (drifting) {
        // amplitude eases to 0 over the last 600ms, so the episode ends at centre instead of crawling back after 5s
        const env = Math.min(1, (epoch + IDLE_MS - now) / 600);
        a = env * env * (3 - 2 * env);
        tx = center[0] + a * amplitude[0] * Math.sin((2 * Math.PI * now) / periodMs[0]);
        ty = center[1] + a * amplitude[1] * Math.cos((2 * Math.PI * now) / periodMs[1]);
      }
      // the follow factor reaches 1 as the envelope reaches 0: the spot lands on centre at the deadline, no glide after it
      let k = 1 - Math.pow(1 - follow, dt / 16.67);
      if (drifting) k += (1 - k) * (1 - a);
      else if (!live && epoch >= 0 && now >= epoch + IDLE_MS) k = 1;
      aim.live = live;
      aim.until = epoch >= 0 ? epoch + IDLE_MS : Infinity;
      pos.x += (tx - pos.x) * k;
      pos.y += (ty - pos.y) * k;
      draw(h, t);
      // settled: stop the loop. A move, a scroll, a resize or the drift start (timer) wakes it.
      if (!drifting && Math.abs(tx - pos.x) < 0.01 && Math.abs(ty - pos.y) < 0.01) {
        cancelAnimationFrame(raf);
        raf = 0;
        clearTimeout(wakeT);
        if (epoch > now) wakeT = window.setTimeout(sync, epoch - now + 16);
      }
    };
    const onMove = (e: PointerEvent) => {
      ptr = { x: e.clientX, y: e.clientY };
      epoch = performance.now() + look.idleAfterMs; // a move resets the idle episode
      sync();
    };
    const sync = () => {
      const go = visible && !document.hidden;
      if (go && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      } else if (!go && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && epoch < 0) epoch = performance.now(); // coarse pointers: this one episode, then rest
      if (fine) {
        if (visible) window.addEventListener('pointermove', onMove, { passive: true });
        else window.removeEventListener('pointermove', onMove);
      }
      sync();
    });
    io.observe(host);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('scroll', sync, { passive: true }); // slop-ok: S02 only wakes the settled shared rAF loop; --p is computed inside it
    window.addEventListener('resize', sync);
    place();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(wakeT);
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, [look]);

  // Effect 2: gate the WebGL rig behind capability, load and idle time.
  useEffect(() => {
    const host = hostRef.current;
    if (!rig || failed.current || !host || !canUseRig(host)) return;
    let id = 0;
    let idle = false;
    const go = () => setMountRig(true);
    const start = () => {
      idle = 'requestIdleCallback' in window;
      id = idle ? requestIdleCallback(go, { timeout: 2000 }) : window.setTimeout(go, 1200);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
    return () => {
      window.removeEventListener('load', start);
      if (idle) cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, [rig]);

  const Tag = headline?.as ?? 'h2';
  const vars: CSSProperties & Record<`--${string}`, string> = {
    '--spot-rx': `${look.radius[0]}vmax`,
    '--spot-ry': `${look.radius[1]}vmax`,
    '--spot-core': `${look.core * 100}%`,
    '--spot-shade': look.shade,
    '--dim0': String(Math.min(0.85, look.dim[0])),
    '--dim1': String(Math.min(0.85, look.dim[1])),
    '--mx': `${look.idle.center[0]}%`,
    '--my': `${look.idle.center[1]}%`,
    '--p': '0',
    '--lit-color': headline?.litColor ?? 'transparent',
    '--lit-r': `${headline?.radiusPx ?? 0}px`,
  };

  return (
    <section
      ref={hostRef}
      className={className ? `${s.stage} ${className}` : s.stage}
      data-state={state}
      data-mode={rig?.plateSrc ? 'plate' : 'additive'}
      style={vars}
    >
      <div className={s.plate}>{plate}</div>
      {mountRig && rig && (
        <Suspense fallback={null}>
          <LightRig config={rig} aim={aimRef} wakeRef={wakeRef} className={s.rig} onReady={ready} onFail={fail} />
        </Suspense>
      )}
      <div className={s.spot} aria-hidden="true" />
      <div className={s.content}>
        {headline && (
          <Tag ref={headRef} className={s.headline} data-lit={headline.text}>
            {headline.text}
          </Tag>
        )}
        {children}
      </div>
    </section>
  );
}
