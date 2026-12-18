'use client';

import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { Aim, RigConfig } from './types';

// Raw WebGL1, no dependencies. Pass `config` as a stable object (Desktop memoises it by value): a new identity restarts the rig.
const MAXN = 8;
const AMB_MS = 5000; // ambient motion (haze, pulse, aim wobble, head lag) ends by cue + 5s or the Desktop drift deadline, whichever is first (WCAG 2.2.2)
const EASE_MS = 600; // pulse and wobble amplitude fade to 0 over the end of that window, so nothing snaps
const SETTLE = 1e-4; // per-frame head movement (canvas uv, ~0.15px at 1440 wide) under which the loop sleeps

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

// One full-screen pass. With a plate, the lights-off photograph is the albedo: beams and the pools they
// throw relight its real surfaces, and drifting haze makes the shafts visible. Without a plate the output
// is additive light over black (blended with `screen` in CSS).
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define MAXN ${MAXN}
uniform vec2 uRes;
uniform float uTime;
uniform float uCue;
uniform float uN;
uniform float uUseTex;
uniform vec2 uS;          // cover-fit scale: canvas uv -> texture uv
uniform float uExpo;      // plate exposure
uniform float uAlb;       // albedo gain
uniform float uLG;        // surface light gain
uniform float uWid;       // beam spread multiplier
uniform float uVG;        // visible shaft gain
uniform float uDust;      // particles in the beams
uniform sampler2D uTex;
uniform vec4 uA[MAXN];    // origin.xy, dir.xy (aspect-corrected)
uniform vec4 uB[MAXN];    // rgb, intensity
uniform float uEnd[MAXN]; // beam length * 1.05

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; }
  return v;
}

// sparse round motes that drift slowly downward and twinkle
float motes(vec2 p, float tt){
  vec2 g = p * 62.0 + vec2(tt * 0.35, -tt * 0.9);
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id);
  vec2 jitter = vec2(hash(id + 7.1), hash(id + 13.7)) - 0.5;
  float d = length(f - jitter * 0.6);
  float twinkle = 0.45 + 0.55 * sin(tt * 1.4 + h * 40.0);
  return step(0.94, h) * smoothstep(0.17, 0.0, d) * twinkle;
}

void main(){
  float aspect = uRes.x / uRes.y;
  vec2 uv = gl_FragCoord.xy / uRes;
  uv.y = 1.0 - uv.y;
  vec2 p = vec2(uv.x * aspect, uv.y);

  float h1 = fbm(p * 2.4 + vec2(uTime * 0.020, -uTime * 0.014));
  float h2 = fbm(p * 6.0 + vec2(-uTime * 0.03, uTime * 0.02));
  float haze = 0.35 + 1.15 * h1 + 0.35 * h2;

  // fine particles drifting through the light
  float dust = uDust > 0.0 ? motes(p, uTime) * 3.2 * uDust : 0.0;

  vec3 vol = vec3(0.0);
  vec3 light = vec3(0.0);
  for (int i = 0; i < MAXN; i++){
    if (float(i) >= uN) break;
    vec2 o = uA[i].xy;
    vec2 d = uA[i].zw;
    float len = uEnd[i] / 1.05;
    vec2 v = p - o;
    float t = dot(v, d);
    if (t > 0.0){
      float perp = abs(v.x * d.y - v.y * d.x);
      float w = (0.010 + t * 0.105) * uWid;
      float edge = 1.0 - smoothstep(0.0, w, perp);
      float core = exp(-(perp * perp) / (w * w * 0.16));
      float along = exp(-t * 1.25) * smoothstep(uEnd[i] * 1.35, uEnd[i] * 0.85, t);
      float I = (edge * edge * 0.5 + core * 0.55) * along;
      vol += uB[i].rgb * I * uB[i].a * (haze + dust * edge);

      // light thrown onto the room's surfaces inside the cone
      float sc = 1.0 - smoothstep(0.0, w * 0.9, perp);
      light += uB[i].rgb * (sc * sc * exp(-t * 1.6) * 0.32) * uB[i].a;
    }
    // where the beam lands: an elliptical pool, as on a floor plane
    vec2 T = o + d * len;
    vec2 dp = (p - T) * vec2(1.0, 2.2);
    float r = 0.05 + len * 0.10;
    light += uB[i].rgb * exp(-dot(dp, dp) / (r * r)) * 1.5 * uB[i].a;

    float od = length(p - o);
    vol += uB[i].rgb * exp(-od * 110.0) * 1.1 * uB[i].a;
  }

  vec3 base = vec3(0.0);
  if (uUseTex > 0.5){
    vec2 tuv = (uv - 0.5) * uS + 0.5;
    base = texture2D(uTex, tuv).rgb * uExpo;
  }
  // the plate is exposed for a dark room: read it as reflectance when light lands on it
  vec3 albedo = min(base * uAlb, vec3(1.0)) + 0.03;
  vec3 lit = albedo * light * uLG * uUseTex;

  vec3 total = (lit + vol * uVG) * uCue;
  total = 1.0 - exp(-total * 1.35);
  vec3 outc = 1.0 - (1.0 - base) * (1.0 - total);
  gl_FragColor = vec4(outc, 1.0);
}`;


type Head = {
  ox: number; // origin in plate space (canvas space with no plate)
  oy: number;
  lag: number;
  spread: number;
  cx: number; // current aim point, canvas space
  cy: number;
  ready: boolean;
};

type Props = {
  config: RigConfig;
  aim: RefObject<Aim | null>;
  wakeRef: RefObject<(() => void) | null>; // the rig hangs its wake-up here; Desktop calls it when the aim moves
  className?: string;
  onReady: () => void; // first frame drawn
  onFail: () => void; // no WebGL, shader error, plate error or context lost: caller falls back to CSS
};

export default function LightRig({ config, aim, wakeRef, className, onReady, onFail }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const { plateSrc, look } = config;
    const plate = !!plateSrc;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) {
      onFail();
      return;
    }

    let disposed = false;
    let raf = 0;
    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;
    let prog: WebGLProgram | null = null;
    let buf: WebGLBuffer | null = null;
    let tex: WebGLTexture | null = null;
    let img: HTMLImageElement | undefined;
    // One holder so the early cleanup can reach observers created later (keeps prefer-const happy).
    const obs: { ro?: ResizeObserver; io?: IntersectionObserver } = {};
    let visible = true;
    let texReady = !plate;
    let last = 0;

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      tick(now);
    };
    // run only while on screen, the tab is visible and the plate is loaded
    // also the wake-up: wakeRef, the resize observer and the observers below all call it; a sleeping loop restarts
    const sync = () => {
      const go = visible && !document.hidden && texReady && !reduce;
      if (go && !raf) {
        last = 0;
        raf = requestAnimationFrame(loop);
      } else if (!go && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      obs.ro?.disconnect();
      obs.io?.disconnect();
      document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('webglcontextlost', lost);
      if (img) img.onload = img.onerror = null;
      if (wakeRef.current === sync) wakeRef.current = null;
      if (gl.isContextLost()) return;
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      // StrictMode (next dev) cleans up and re-mounts on the same canvas and context, so lose it only if the canvas is gone
      const ext = gl.getExtension('WEBGL_lose_context');
      setTimeout(() => {
        if (!canvas.isConnected) ext?.loseContext();
      }, 0);
    };
    const fail = () => {
      if (disposed) return;
      dispose();
      onFail();
    };
    function lost(e: Event) {
      e.preventDefault();
      fail(); // never restored: the CSS spot takes over
    }
    canvas.addEventListener('webglcontextlost', lost);

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    vs = compile(gl.VERTEX_SHADER, VERT);
    fs = compile(gl.FRAGMENT_SHADER, FRAG);
    prog = gl.createProgram();
    if (!vs || !fs || !prog || !gl.getShaderParameter(vs, gl.COMPILE_STATUS) || !gl.getShaderParameter(fs, gl.COMPILE_STATUS)) return fail();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return fail();
    gl.useProgram(prog);

    buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u('uRes'), uTime = u('uTime'), uCue = u('uCue'), uS = u('uS');
    const uA = u('uA[0]'), uB = u('uB[0]'), uEnd = u('uEnd[0]');

    const dpr = Math.min(devicePixelRatio || 1, config.dprCap ?? 1.25, 1.5); // TF budget: DPR <= 1.5
    let scale = plate ? dpr : 0.6; // a plate must stay sharp; additive haze can render small

    // look values are constant for the life of the rig
    gl.uniform1f(u('uExpo'), look.exposure);
    gl.uniform1f(u('uAlb'), look.albedoGain);
    gl.uniform1f(u('uLG'), look.lightGain);
    gl.uniform1f(u('uWid'), look.widen);
    gl.uniform1f(u('uVG'), look.volGain);
    gl.uniform1f(u('uDust'), look.dust ?? 0);
    gl.uniform1f(u('uUseTex'), plate ? 1 : 0);

    const fixtures = config.fixtures.slice(0, MAXN);
    const n = fixtures.length;
    gl.uniform1f(u('uN'), n);
    // each head has its own lag so the rig trails the aim like real fixtures
    const heads: Head[] = fixtures.map((f, i) => ({
      ox: f.at[0],
      oy: f.at[1],
      lag: 0.028 + ((i * 37) % 7) * 0.007,
      spread: (i - (n - 1) / 2) * 0.05,
      cx: 0,
      cy: 0,
      ready: false,
    }));
    const A = new Float32Array(MAXN * 4);
    const B = new Float32Array(MAXN * 4);
    const E = new Float32Array(MAXN);

    let W = 2;
    let H = 2;
    let texAspect = 16 / 9;
    let cueStart = -1;
    let ambEnd = Infinity; // latched once reached, so a later pointer move never restarts the ambient motion
    let drawn = false;
    let slow = 0;
    let frames = 0;
    let resid = 1; // how far the heads moved in the last frame
    wakeRef.current = sync; // Desktop calls this when the aim moves

    const ease = (k: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);

    const resize = () => {
      const w = Math.max(2, Math.round(canvas.clientWidth * scale));
      const h = Math.max(2, Math.round(canvas.clientHeight * scale));
      if (w !== canvas.width || h !== canvas.height) {
        canvas.width = w;
        canvas.height = h;
      }
      W = w;
      H = h;
      gl.viewport(0, 0, w, h);
    };

    const frame = (now: number) => {
      if (!texReady || disposed) return;
      if (cueStart < 0) cueStart = now;
      const a = aim.current ?? { x: 0.5, y: 0.5 };
      // ambient time freezes at ambEnd; its amplitudes (pulse, wobble, head lag) ease to 0 over the last EASE_MS
      if (now < ambEnd) ambEnd = Math.min(cueStart + AMB_MS, a.until ?? Infinity);
      const t = Math.min(now, ambEnd) / 1000;
      const kz = Math.min(1, Math.max(0, (now - (ambEnd - EASE_MS)) / EASE_MS));
      const amb = 1 - kz * kz * (3 - 2 * kz);
      const dt = last ? Math.min(now - last, 100) : 16.67;
      const cue = ease((now - cueStart) / look.cueMs);
      const fan = ease((now - cueStart - look.cueMs * 0.15) / (look.cueMs * 0.92));
      const aspect = W / H;
      // cover-fit of the plate into the canvas
      let sx = 1;
      let sy = 1;
      if (plate) {
        if (aspect > texAspect) sy = texAspect / aspect;
        else sx = aspect / texAspect;
      }
      resid = 0;

      heads.forEach((f, i) => {
        const ox = plate ? (f.ox - 0.5) / sx + 0.5 : f.ox; // plate space -> canvas space
        const oy = plate ? (f.oy - 0.5) / sy + 0.5 : f.oy;
        if (!f.ready) {
          f.cx = reduce ? a.x + f.spread : ox;
          f.cy = reduce ? Math.max(0.3, a.y) : 0.95;
          f.ready = true;
        }
        // beams start hanging straight down, then fan out to converge on the aim
        const aimY = Math.max(0.3, a.y);
        const tx = ox + (a.x + f.spread - ox) * fan;
        const ty = 0.95 + (aimY + Math.sin(t * 0.6 + i) * 0.015 * amb - 0.95) * fan;
        // lag is per 60fps frame (frame-rate independent); without the pointer it reaches 1 as amb reaches 0, so heads land by ambEnd
        const lag = 1 - Math.pow(1 - f.lag, dt / 16.67);
        const L = a.live ? lag : lag + (1 - lag) * (1 - amb);
        const dcx = (tx - f.cx) * L;
        const dcy = (ty - f.cy) * L;
        f.cx += dcx;
        f.cy += dcy;
        resid = Math.max(resid, Math.abs(dcx) + Math.abs(dcy));
        const dx = (f.cx - ox) * aspect;
        const dy = f.cy - oy;
        const len = Math.hypot(dx, dy) || 1;
        const c = fixtures[i].color;
        A.set([ox * aspect, oy, dx / len, dy / len], i * 4);
        B.set([c[0], c[1], c[2], 0.78 + 0.12 * Math.sin(t * 0.8 + i * 1.7) * amb], i * 4);
        E[i] = len * 1.05;
      });

      gl.uniform2f(uRes, W, H);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uCue, cue);
      gl.uniform2f(uS, sx, sy);
      gl.uniform4fv(uA, A);
      gl.uniform4fv(uB, B);
      gl.uniform1fv(uEnd, E);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.frames = String(++frames); // draw counter: lets a test see that the loop sleeps
      if (!drawn) {
        drawn = true;
        onReady();
      }
    };

    const still = () => {
      cueStart = 0;
      frame(look.cueMs + 400); // reduced motion: one settled frame, no loop
    };

    // adaptive resolution: if the GPU struggles, render fewer pixels rather than drop frames
    function tick(now: number) {
      frame(now);
      let resized = false;
      if (last) {
        slow = now - last > 26 ? slow + 1 : Math.max(0, slow - 1);
        if (slow > 40 && scale > 0.55) {
          scale = Math.max(0.55, scale * 0.8);
          slow = 0;
          resize();
          resized = true; // resizing clears the canvas: draw again before any sleep
        }
      }
      last = now;
      // ambient motion is over and the heads have caught the aim: sleep. wakeRef or sync() resumes.
      if (!resized && now >= Math.max(ambEnd, cueStart + look.cueMs * 1.1) && resid < SETTLE) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    }

    const start = () => {
      resize();
      if (reduce) still();
      else sync();
    };

    resize();
    obs.ro = new ResizeObserver(() => {
      resize();
      if (reduce) still();
      else sync();
    });
    obs.ro.observe(canvas);
    obs.io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    obs.io.observe(canvas);
    document.addEventListener('visibilitychange', sync);

    if (plateSrc) {
      tex = gl.createTexture();
      const im = new Image();
      img = im;
      im.crossOrigin = 'anonymous';
      im.decoding = 'async';
      im.onload = () => {
        if (disposed) return;
        try {
          // a plate wider than the GPU allows would upload as black: downscale it first
          const max = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
          const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
          let src: TexImageSource = im;
          if (k < 1) {
            const c = document.createElement('canvas');
            c.width = Math.max(1, Math.floor(im.naturalWidth * k));
            c.height = Math.max(1, Math.floor(im.naturalHeight * k));
            c.getContext('2d')?.drawImage(im, 0, 0, c.width, c.height);
            src = c;
          }
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
        } catch {
          return fail(); // tainted (no CORS) or upload error: CSS-lit fallback
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(u('uTex'), 0);
        texAspect = im.naturalWidth / im.naturalHeight;
        texReady = true;
        start();
      };
      im.onerror = fail;
      im.src = plateSrc;
    } else {
      start();
    }

    return dispose;
  }, [config, aim, wakeRef, onReady, onFail]);

  return <canvas ref={ref} className={className} data-mode={config.plateSrc ? 'plate' : 'additive'} aria-hidden="true" />;
}
