import React from 'react';
import {PAL} from '../../template/theme';

/**
 * Planetary gearbox seen face-on: a steel drum with internal ring-gear teeth,
 * three grey planet gears on a red cross carrier, and a copper sun gear in the
 * middle. Three stages sit stacked into one drum and slide apart on the 10 s
 * beat (f021/f022), the rightmost stage wearing the copper ring gear.
 *
 * All geometry is in world pixels; Scene3 owns the camera transform.
 */

const DEG = Math.PI / 180;

const clamp01 = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t);

/** Slight overshoot so the stages settle with a pop (f022). */
const easeBack = (t: number): number => {
  if (t <= 0) {
    return 0;
  }
  if (t >= 1) {
    return 1;
  }
  const c = 0.85;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
};

/** Stacked position and the three exploded slots, measured off f017/f021. */
export const GEAR_BASE = {x: 452, y: 726, r: 150} as const;
export const GEAR_SLOTS = [
  {x: 300, y: 744, r: 138, wall: 30, orange: false},
  {x: 428, y: 762, r: 144, wall: 22, orange: false},
  {x: 560, y: 786, r: 150, wall: 14, orange: true},
] as const;

export const SEPARATE_AT = 300;
const SEPARATE_FRAMES = 18;

/** 0 while stacked, 1 once the stages are apart. */
export const separationAt = (frame: number): number =>
  easeBack(clamp01((frame - SEPARATE_AT) / SEPARATE_FRAMES));

const arc = (cx: number, cy: number, r: number, a0: number, a1: number): string => {
  const x0 = cx + r * Math.cos(a0 * DEG);
  const y0 = cy + r * Math.sin(a0 * DEG);
  const x1 = cx + r * Math.cos(a1 * DEG);
  const y1 = cy + r * Math.sin(a1 * DEG);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

/** A ring of teeth. `inward` hangs them off the inner wall of a ring gear. */
const teethNodes = (
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  count: number,
  fill: string,
  inward: boolean,
): React.ReactNode[] => {
  const w = Math.max(5, Math.round(((2 * Math.PI * rInner) / count) * 0.5));
  const h = Math.abs(rOuter - rInner);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < count; i++) {
    const y = inward ? cy - rInner : cy - rOuter;
    out.push(
      <rect
        key={i}
        x={Math.round(cx - w / 2)}
        y={Math.round(y)}
        width={w}
        height={h}
        fill={fill}
        transform={`rotate(${((i * 360) / count).toFixed(2)} ${cx} ${cy})`}
      />,
    );
  }
  return out;
};

const Planet: React.FC<{cx: number; cy: number; pr: number; spin: number}> = ({cx, cy, pr, spin}) => (
  <g>
    <g transform={`rotate(${spin.toFixed(2)} ${cx} ${cy})`}>
      {teethNodes(cx, cy, pr, pr + 9, 12, PAL.steel, false)}
    </g>
    <circle cx={cx} cy={cy} r={pr} fill={PAL.steel} stroke={PAL.ink} strokeWidth={2} />
    <circle cx={cx} cy={cy} r={pr - 7} fill={PAL.steelBright} />
    <circle cx={cx} cy={cy} r={pr - 12} fill={PAL.steelDark} opacity={0.45} />
    <circle cx={cx} cy={cy} r={6} fill={PAL.red} stroke={PAL.ink} strokeWidth={2} />
  </g>
);

const Sun: React.FC<{cx: number; cy: number; sr: number; angle: number}> = ({cx, cy, sr, angle}) => (
  <g transform={`rotate(${angle.toFixed(2)} ${cx} ${cy})`}>
    {teethNodes(cx, cy, sr, sr + 12, 12, PAL.orange, false)}
    <circle cx={cx} cy={cy} r={sr} fill={PAL.copper} stroke={PAL.ink} strokeWidth={2} />
    <circle cx={cx} cy={cy} r={sr - 6} fill={PAL.orange} />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <rect
        key={a}
        x={cx - 3}
        y={cy - sr + 6}
        width={6}
        height={sr - 12}
        fill={PAL.goldDeep}
        opacity={0.55}
        transform={`rotate(${a} ${cx} ${cy})`}
      />
    ))}
    <circle cx={cx} cy={cy} r={sr - 16} fill={PAL.copper} stroke={PAL.ink} strokeWidth={2} />
  </g>
);

/** Red cross carrier: four rounded arms with cream balls on the tips. */
const Carrier: React.FC<{cx: number; cy: number; armLen: number; angle: number}> = ({
  cx,
  cy,
  armLen,
  angle,
}) => (
  <g transform={`rotate(${angle.toFixed(2)} ${cx} ${cy})`}>
    {[0, 90, 180, 270].map((a) => (
      <g key={a} transform={`rotate(${a} ${cx} ${cy})`}>
        <rect
          x={cx - 15}
          y={cy - armLen}
          width={30}
          height={armLen}
          rx={15}
          fill={PAL.red}
          stroke={PAL.ink}
          strokeWidth={3}
        />
        <rect x={cx - 9} y={cy - armLen + 12} width={6} height={armLen - 22} fill={PAL.redHi} opacity={0.75} />
        <circle cx={cx} cy={cy - armLen} r={14} fill={PAL.cream} stroke={PAL.ink} strokeWidth={2} />
        <circle cx={cx} cy={cy - armLen} r={5} fill={PAL.red} />
      </g>
    ))}
    <circle cx={cx} cy={cy} r={28} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
    <circle cx={cx - 7} cy={cy - 7} r={9} fill={PAL.redHi} opacity={0.6} />
  </g>
);

const RIM = '#5A6488';
const RIM_DEEP = '#2E3552';
const RIM_HI = '#A8B0CC';

const GearLayer: React.FC<{
  cx: number;
  cy: number;
  r: number;
  wall: number;
  orange: boolean;
  sun: number;
  planet: number;
  carrier: number;
}> = ({cx, cy, r, wall, orange, sun, planet, carrier}) => {
  const rim = orange ? PAL.copper : RIM;
  const rimHi = orange ? PAL.goldHi : RIM_HI;
  const rimDeep = orange ? PAL.brownDeep : RIM_DEEP;
  const inner = r - 20;
  const sr = Math.round(r * 0.3);
  const pr = Math.round(r * 0.2);

  return (
    <g>
      {/* Drum depth wall on the left, so the stack reads as a cylinder. */}
      <circle cx={cx - wall} cy={cy} r={r - 2} fill={rimDeep} stroke={PAL.ink} strokeWidth={3} />
      <circle cx={cx} cy={cy} r={r} fill={rim} stroke={PAL.ink} strokeWidth={3} />
      <path d={arc(cx, cy, r - 6, 186, 304)} stroke={rimHi} strokeWidth={6} fill="none" opacity={0.55} />
      <path
        d={arc(cx, cy, r - 8, 34, 126)}
        stroke="url(#gear-dither)"
        strokeWidth={13}
        fill="none"
        opacity={0.55}
      />

      {/* Cavity and the ring gear. */}
      <circle cx={cx} cy={cy} r={inner} fill={PAL.navyDeep} stroke={PAL.ink} strokeWidth={2} />
      <g transform={`rotate(${(sun * 0.12).toFixed(2)} ${cx} ${cy})`}>
        {teethNodes(cx, cy, inner, inner - 18, 26, PAL.steel, true)}
      </g>
      <circle cx={cx} cy={cy} r={inner - 22} fill={PAL.navyDeep} opacity={0.5} />

      {/* Planets sit on the carrier. */}
      {[35, 155, 275].map((base) => {
        const a = (base + carrier * 0.5) * DEG;
        const dist = r * 0.55;
        return (
          <Planet
            key={base}
            cx={Math.round(cx + Math.cos(a) * dist)}
            cy={Math.round(cy + Math.sin(a) * dist)}
            pr={pr}
            spin={planet}
          />
        );
      })}

      <Sun cx={cx} cy={cy} sr={sr} angle={sun} />
      <Carrier cx={cx} cy={cy} armLen={Math.round(r * 0.7)} angle={carrier} />
    </g>
  );
};

/** Shared pattern; mount once per scene. */
export const GearDefs: React.FC = () => (
  <defs>
    <pattern id="gear-dither" width={4} height={4} patternUnits="userSpaceOnUse">
      <rect width={2} height={2} fill={PAL.steelDark} />
      <rect x={2} y={2} width={2} height={2} fill={PAL.steelDark} />
    </pattern>
  </defs>
);

export const GearStack: React.FC<{frame: number}> = ({frame}) => {
  const s = separationAt(frame);
  const sun = frame * 3.4;
  const planet = -frame * 5.1;
  const carrier = frame * 0.55;

  return (
    <g>
      {GEAR_SLOTS.map((slot, i) => (
        <GearLayer
          key={i}
          cx={Math.round(GEAR_BASE.x + (slot.x - GEAR_BASE.x) * s)}
          cy={Math.round(GEAR_BASE.y + (slot.y - GEAR_BASE.y) * s)}
          r={Math.round(GEAR_BASE.r + (slot.r - GEAR_BASE.r) * s)}
          wall={slot.wall}
          orange={slot.orange && s > 0.03}
          sun={sun}
          planet={planet}
          carrier={carrier}
        />
      ))}
    </g>
  );
};
