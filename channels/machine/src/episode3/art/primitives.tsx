import React from 'react';
import {PAL} from '../../template/theme';

/** Deterministic 32-bit hash — the same frame always draws the same chips. */
export const hash = (a: number, b: number): number => {
  let h = (a * 374761393 + b * 668265263) >>> 0;
  h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
};

/** Silver bolt head on the girder: rim, lit cap, shaded cheek, slot. */
export const Rivet: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 15}) => {
  const ry = Math.round(r * 0.86);
  return (
    <g>
      <ellipse cx={x} cy={y} rx={r} ry={ry} fill={PAL.steel} stroke={PAL.ink} strokeWidth={2} />
      <ellipse
        cx={x - Math.round(r * 0.26)}
        cy={y - Math.round(ry * 0.3)}
        rx={Math.round(r * 0.5)}
        ry={Math.round(ry * 0.46)}
        fill={PAL.steelBright}
      />
      <ellipse
        cx={x + Math.round(r * 0.3)}
        cy={y + Math.round(ry * 0.28)}
        rx={Math.round(r * 0.4)}
        ry={Math.round(ry * 0.32)}
        fill={PAL.steelDark}
        opacity={0.75}
      />
      <rect x={x - Math.round(r * 0.55)} y={y - 2} width={Math.round(r * 1.1)} height={4} fill={PAL.steelDark} />
    </g>
  );
};

/** Amber chips drifting down-left, plus a few white-hot dots. */
export const SparkField: React.FC<{
  frame: number;
  x: number;
  y: number;
  count?: number;
  spread?: number;
}> = ({frame, x, y, count = 16, spread = 260}) => {
  const nodes: React.ReactNode[] = [];
  const tick = Math.floor(frame / 2);

  for (let i = 0; i < count; i++) {
    const seed = hash(i + 1, tick);
    const ox = (seed % spread) - spread / 2;
    const oy = ((seed >>> 8) % Math.round(spread * 0.8)) - spread * 0.4;
    const drift = frame * (1.4 + ((seed >>> 12) % 3) * 0.7);
    const px = Math.round(x + ox - drift * 0.9);
    const py = Math.round(y + oy + drift * 0.32);
    const size = 2 + ((seed >>> 5) % 2);
    const hot = (seed >>> 9) % 7 === 0;

    nodes.push(
      <rect
        key={i}
        x={px}
        y={py}
        width={size}
        height={size}
        fill={hot ? PAL.white : PAL.goldHi}
        opacity={hot ? 1 : 0.8}
      />,
    );
  }

  return <g>{nodes}</g>;
};

/** Short arc sparks at the contact, always bending down-left. */
export const ArcSparks: React.FC<{frame: number; x: number; y: number; count?: number}> = ({
  frame,
  x,
  y,
  count = 5,
}) => {
  const nodes: React.ReactNode[] = [];
  const tick = Math.floor(frame / 2);

  for (let i = 0; i < count; i++) {
    const seed = hash(i + 31, tick);
    const sx = x + (seed % 26) - 13;
    const sy = y + ((seed >>> 6) % 20) - 10;
    const len = 10 + ((seed >>> 10) % 16);
    const bend = 4 + ((seed >>> 14) % 8);
    const ex = Math.round(sx - len);
    const ey = Math.round(sy + len + bend);
    nodes.push(
      <polyline
        key={i}
        points={`${sx},${sy} ${Math.round(sx - len * 0.55)},${Math.round(sy + len * 0.5)} ${ex},${ey}`}
        fill="none"
        stroke={i % 2 === 0 ? PAL.goldHi : PAL.orange}
        strokeWidth={2}
        opacity={0.9}
      />,
    );
  }

  return <g>{nodes}</g>;
};

/** White-hot contact bloom. Baked with a gradient, never a CSS blur. */
export const BakedGlow: React.FC<{x: number; y: number; size: number; opacity?: number}> = ({
  x,
  y,
  size,
  opacity = 1,
}) => (  <div
    style={{
      position: 'absolute',
      left: x - size / 2,
      top: y - size / 2,
      width: size,
      height: size,
      borderRadius: '50%',
      background:
        'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,224,140,0.85) 15%, rgba(240,128,44,0.42) 38%, rgba(150,58,20,0.12) 62%, transparent 74%)',
      opacity,
      pointerEvents: 'none',
    }}
  />
);

/**
 * Same bloom, but inside the SVG so the camera transform can carry it. `id`
 * must be unique per mounted shot.
 */
export const SvgGlow: React.FC<{
  id: string;
  x: number;
  y: number;
  r: number;
  opacity?: number;
}> = ({id, x, y, r, opacity = 1}) => (
  <>
    <defs>
      <radialGradient id={id}>
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity={1} />
        <stop offset="16%" stopColor="#FFE08C" stopOpacity={0.9} />
        <stop offset="42%" stopColor="#F0802C" stopOpacity={0.44} />
        <stop offset="72%" stopColor="#963A14" stopOpacity={0.14} />
        <stop offset="100%" stopColor="#963A14" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={opacity} />
  </>
);
