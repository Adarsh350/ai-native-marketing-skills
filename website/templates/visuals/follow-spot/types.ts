// Types only. Installed at design/visuals/follow-spot.ts (see README). No runtime code.
import type { ReactNode } from 'react';

export type Pct = number; // 0..100 of the host box
export type Unit = number; // 0..1
// live: the pointer is driving it (user-initiated); until: rAF time by which automatic motion must have landed (WCAG 2.2.2)
export type Aim = { x: Unit; y: Unit; live?: boolean; until?: number };
export type RGB = readonly [Unit, Unit, Unit];

export type FollowSpotIdle = {
  center: readonly [Pct, Pct]; // rest position, and the first-paint position with no JS
  amplitude: readonly [Pct, Pct]; // idle drift extent around the centre
  periodMs: readonly [number, number]; // x and y drift periods
};

export type FollowSpotLook = {
  radius: readonly [number, number]; // ellipse radii, vmax
  core: Unit; // fraction of the radius that is fully clear
  shade: string; // colour token, e.g. 'var(--ink)'
  dim: readonly [Unit, Unit]; // shade opacity at scroll 0 / host end; each <= 0.85
  follow: number; // lerp per 60fps frame, 0.02..0.2
  idle: FollowSpotIdle;
  idleAfterMs: number; // pointer stillness before the idle drift starts
};

export type LitHeadline = {
  text: string;
  as: 'h1' | 'h2';
  litColor: string; // colour the light reveals; the base heading keeps its own colour
  radiusPx: number;
};

export type RigFixture = { at: readonly [Unit, Unit]; color: RGB }; // at = plate uv (or canvas uv with no plate)

export type RigLook = {
  exposure: number; // plate gain before lighting
  albedoGain: number; // how strongly the plate reads as reflectance
  lightGain: number; // light thrown onto surfaces
  widen: number; // beam spread multiplier
  volGain: number; // visible shaft gain
  dust?: number; // motes caught in the beams; 0 (default) = none. Opt in only when the subject is literally haze/stage atmosphere
  cueMs: number; // light-up duration
};

// 1..8 fixtures. plateSrc must be same-origin or served with CORS.
export type RigConfig = { plateSrc?: string; fixtures: readonly RigFixture[]; look: RigLook; dprCap?: number };

export type FollowSpotDesktopProps = {
  look: FollowSpotLook;
  plate: ReactNode; // the image (e.g. <Image fill loading="eager" fetchPriority="high">); the no-JS and fallback picture
  headline?: LitHeadline;
  rig?: RigConfig; // omit for the CSS spot only
  children: ReactNode;
  className?: string;
};

export type MobileSweep = {
  color: string;
  angleDeg: number;
  bandPct: number; // band width, % of the sweep layer
  travelPct: number; // translate distance each side, % of the sweep layer
  periodMs: number; // one pass
  passes: 1 | 2 | 3 | 4;
  blend: 'screen' | 'soft-light' | 'overlay' | 'normal';
  restOpacity: Unit; // opacity of the still band (no-JS, reduced motion, saveData, after the run)
};

export type FollowSpotMobileProps = {
  sweep: MobileSweep;
  shade: string;
  plate: ReactNode;
  headline?: { text: string; as: 'h1' | 'h2' };
  children: ReactNode;
  className?: string;
};
