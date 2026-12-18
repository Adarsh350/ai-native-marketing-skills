'use client';
// Interactive 3D stage. Recipe: references/techniques/three-r3f.md. Desktop tree only: never import this from ui/mobile (three never ships there).
// SSR renders the poster. The R3F scene is a lazy chunk (./Scene, written per site) mounted after load + idle, only if WebGL works and the user has not asked to save data.
// Scene contract: default export (props: SceneProps) that renders <Canvas dpr={[1, 1.5]} frameloop={visible ? 'demand' : 'never'}>,
// calls onReady() once the model's first frame is drawn, and animates nothing continuous when `still` is true.
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export type SceneProps = { src: string; visible: boolean; still: boolean; onReady: () => void };
export type ModelStageProps = {
  src: string; // GLB URL
  poster: ReactNode; // SSR <img> with real alt; it is the LCP and the fallback for every failure path
  aspectRatio: string; // '16 / 9'
  className?: string;
};

type Conn = { saveData?: boolean; effectiveType?: string };
const Scene = dynamic<SceneProps>(() => import('./Scene'), { ssr: false }); // must live in a client file: invalid in a Server Component
const fill: CSSProperties = { position: 'absolute', inset: 0 };

function hasWebGL() {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext(); // the probe must not keep a context alive
  return !!gl;
}

export default function ModelStage({ src, poster, aspectRatio, className }: ModelStageProps) {
  const box = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [still, setStill] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [lost, setLost] = useState(false);

  useEffect(() => {
    const b = box.current;
    const c = (navigator as Navigator & { connection?: Conn }).connection;
    if (!b || c?.saveData || /^(slow-2g|2g|3g)$/.test(c?.effectiveType ?? '') || !hasWebGL()) return;
    const start = () => {
      setStill(matchMedia('(prefers-reduced-motion: reduce)').matches);
      setOn(true);
    };
    // webglcontextlost does not bubble, so catch it in the capture phase; unmounting the scene lets R3F dispose, and the poster returns
    const lose = (e: Event) => {
      e.preventDefault();
      setLost(true);
      setReady(false);
    };
    b.addEventListener('webglcontextlost', lose, true);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(b);

    let off = () => {};
    if (document.readyState === 'complete') start();
    else {
      addEventListener('load', start, { once: true });
      off = () => removeEventListener('load', start);
    }
    return () => {
      off();
      io.disconnect();
      b.removeEventListener('webglcontextlost', lose, true);
    };
  }, []);

  return (
    <div ref={box} className={className} style={{ position: 'relative', overflow: 'hidden', aspectRatio }}>
      <div style={{ ...fill, opacity: ready ? 0 : 1, transition: 'opacity 400ms' }}>{poster}</div>
      {on && !lost && (
        <div style={fill} aria-hidden="true">
          <Scene src={src} visible={visible} still={still} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
