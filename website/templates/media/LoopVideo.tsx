'use client';
// Decorative loop. Playback contract: references/media.md §6. Copy into each tree that plays video.
// SSR renders the poster and an empty <video>; sources attach only on the client (see the effect).
// WCAG 2.2.2: an infinite loop is motion lasting over 5s whatever the clip length, so the control is always there.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import s from './LoopVideo.module.css';

export type LoopSource = { src: string; type: string }; // e.g. 'video/mp4; codecs="hvc1"'
export type LoopVideoProps = {
  sources: readonly LoopSource[]; // ordered; first playable wins (media.md §5)
  poster: ReactNode; // SSR <img> / next/image with loading="eager" fetchPriority="high" = the LCP (Next 16 deprecates priority)
  aspectRatio: string; // '16 / 9'
  startOn: 'load' | 'idle' | 'visible';
  pauseLabels?: { pause: string; play: string }; // default 'Pause' / 'Play'; pass the site's language
  playOnce?: boolean; // play once (at most 5s), then rest on the final frame; no control
  media?: string; // CSS-switch fallback: attach only if matchMedia(media).matches
  className?: string;
};

type Conn = { saveData?: boolean; effectiveType?: string };
const LABELS = { pause: 'Pause', play: 'Play' };
const CAP_S = 5;

type Inner = Omit<LoopVideoProps, 'sources'> & { srcKey: string };

// A changed source list or mode remounts the inner player, which resets its state: no setState inside the effect.
export default function LoopVideo({ sources, ...rest }: LoopVideoProps) {
  const srcKey = JSON.stringify(sources); // value, not identity: an inline array literal must not restart playback
  return <Player key={`${srcKey}|${rest.startOn}|${rest.media}|${rest.playOnce}`} srcKey={srcKey} {...rest} />;
}

function Player({ srcKey, poster, aspectRatio, startOn, pauseLabels = LABELS, playOnce = false, media, className }: Inner) {
  const box = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const sync = useRef<() => void>(() => {});
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false); // set only from media events: the control appears once playback has really begun
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const b = box.current;
    const v = vid.current;
    if (!b || !v) return;
    const list: LoopSource[] = JSON.parse(srcKey);
    const c = (navigator as Navigator & { connection?: Conn }).connection;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    if (
      mq.matches ||
      (media && !matchMedia(media).matches) ||
      c?.saveData ||
      /^(slow-2g|2g|3g)$/.test(c?.effectiveType ?? '')
    )
      return;

    let started = false;
    let inView = false;
    let done = false; // playOnce finished, or reduced motion switched on
    const update = () => {
      if (!started || done) return;
      if (userPaused.current || !inView || document.hidden) v.pause();
      else v.play().catch(() => {});
    };
    sync.current = update;
    const start = () => {
      if (started || done) return;
      started = true;
      for (const o of list) {
        const el = document.createElement('source');
        el.src = o.src;
        el.type = o.type;
        v.appendChild(el);
      }
      v.muted = v.defaultMuted = v.playsInline = true;
      v.setAttribute('muted', '');
      v.load();
      update();
    };
    const onPlaying = () => {
      b.setAttribute('data-playing', '');
      setPlaying(true);
    };
    // reduced motion switched on mid-play: stop and return to the poster (it is not switched back on without a remount)
    const onReduce = () => {
      if (!mq.matches) return;
      done = true;
      v.pause();
      b.removeAttribute('data-playing');
      setPlaying(false);
    };
    mq.addEventListener('change', onReduce);
    const finish = () => {
      done = true;
      v.pause();
    };
    const onTime = () => v.currentTime >= CAP_S && finish();
    v.addEventListener('playing', onPlaying);
    if (playOnce) {
      v.addEventListener('timeupdate', onTime);
      v.addEventListener('ended', finish);
    }
    document.addEventListener('visibilitychange', update);
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.isIntersecting;
        if (inView && startOn === 'visible') start();
        update();
      },
      { threshold: 0.25 },
    );
    io.observe(b);

    let off = () => {};
    if (startOn === 'load') {
      if (document.readyState === 'complete') start();
      else {
        addEventListener('load', start, { once: true });
        off = () => removeEventListener('load', start);
      }
    } else if (startOn === 'idle') {
      if ('requestIdleCallback' in window) {
        const id = requestIdleCallback(start, { timeout: 2000 });
        off = () => cancelIdleCallback(id);
      } else {
        const id = setTimeout(start, 1200);
        off = () => clearTimeout(id);
      }
    }
    return () => {
      off();
      io.disconnect();
      document.removeEventListener('visibilitychange', update);
      mq.removeEventListener('change', onReduce);
      v.removeEventListener('playing', onPlaying);
      v.removeEventListener('timeupdate', onTime);
      v.removeEventListener('ended', finish);
      v.pause();
      v.replaceChildren(); // the <source> nodes this run appended; a re-run (StrictMode, prop change) starts clean
      v.load();
      b.removeAttribute('data-playing');
      sync.current = () => {};
    };
  }, [srcKey, startOn, media, playOnce]);

  return (
    <div ref={box} className={className ? `${s.box} ${className}` : s.box} style={{ aspectRatio }}>
      <div className={s.poster} data-loop-poster="">{poster}</div>
      <video ref={vid} className={s.video} aria-hidden="true" tabIndex={-1} preload="none" loop={!playOnce} playsInline muted />
      {playing && !playOnce && (
        <button
          type="button"
          className={s.pause}
          onClick={() => {
            userPaused.current = !userPaused.current;
            setPaused(userPaused.current);
            sync.current();
          }}
        >
          {paused ? pauseLabels.play : pauseLabels.pause}
        </button>
      )}
    </div>
  );
}
