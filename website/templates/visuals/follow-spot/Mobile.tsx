'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { FollowSpotMobileProps } from './types';
import s from './Mobile.module.css';

export default function FollowSpotMobile({ sweep, shade, plate, headline, children, className }: FollowSpotMobileProps) {
  const ref = useRef<HTMLElement>(null);
  const [run, setRun] = useState<'idle' | 'on' | 'done'>('idle');

  // CSS plays the sweep; JS only starts it. No pointer, no WebGL, no rAF.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || matchMedia('(prefers-reduced-motion: reduce)').matches) return; // stays the lit still
    // arm at half visible; re-arm only after the host has fully left, so crossing 0.5 again never replays it
    const io = new IntersectionObserver(
      ([e]) => setRun((r) => (e.intersectionRatio >= 0.5 ? (r === 'idle' ? 'on' : r) : e.intersectionRatio === 0 ? 'idle' : r)),
      { threshold: [0, 0.5] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ms = sweep.periodMs * sweep.passes > 5000 ? Math.floor(5000 / sweep.passes) : sweep.periodMs; // total run <= 5s
  const vars: CSSProperties & Record<`--${string}`, string | number> = {
    '--sweep-color': sweep.color,
    '--sweep-angle': `${sweep.angleDeg}deg`,
    '--sweep-band': `${sweep.bandPct}%`,
    '--sweep-travel': `${sweep.travelPct}%`,
    '--sweep-ms': `${ms}ms`,
    '--sweep-iter': sweep.passes,
    '--sweep-blend': sweep.blend,
    '--sweep-rest': sweep.restOpacity,
    '--shade': shade,
  };

  return (
    <section ref={ref} className={className ? `${s.root} ${className}` : s.root} data-run={run} style={vars}>
      <div className={s.plate}>{plate}</div>
      <div className={s.sweep} aria-hidden="true" onAnimationEnd={() => setRun('done')} />
      <div className={s.shade} aria-hidden="true" />
      <div className={s.content}>
        {headline && (headline.as === 'h1' ? <h1>{headline.text}</h1> : <h2>{headline.text}</h2>)}
        {children}
      </div>
    </section>
  );
}
