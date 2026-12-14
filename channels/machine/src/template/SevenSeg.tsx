import React from 'react';
import {PAL, snap} from './theme';

/**
 * 7-segment LCD readout, drawn cell by cell (no font). The reference's counter
 * is a mint panel with dark segments, zero-padded to five digits, and it
 * scrambles during the "too fast to see" beat.
 */

const CELL_W = 13;
const CELL_H = 27;
const GAP = 4;
/** Segment stroke, in px. */
const T = 2;

type Seg = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g';

const GLYPH: Record<string, Seg[]> = {
  '0': ['a', 'b', 'c', 'd', 'e', 'f'],
  '1': ['b', 'c'],
  '2': ['a', 'b', 'g', 'e', 'd'],
  '3': ['a', 'b', 'g', 'c', 'd'],
  '4': ['f', 'g', 'b', 'c'],
  '5': ['a', 'f', 'g', 'c', 'd'],
  '6': ['a', 'f', 'g', 'e', 'c', 'd'],
  '7': ['a', 'b', 'c'],
  '8': ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
  '9': ['a', 'b', 'c', 'd', 'f', 'g'],
  '-': ['g'],
  ' ': [],
};

/** [x, y, w, h] per segment inside one cell. */
const RECT: Record<Seg, [number, number, number, number]> = {
  a: [1, 0, CELL_W - 2, T],
  g: [1, (CELL_H - T) / 2, CELL_W - 2, T],
  d: [1, CELL_H - T, CELL_W - 2, T],
  f: [0, 1, T, (CELL_H - T) / 2 - 1],
  b: [CELL_W - T, 1, T, (CELL_H - T) / 2 - 1],
  e: [0, (CELL_H + T) / 2, T, (CELL_H - T) / 2 - 1],
  c: [CELL_W - T, (CELL_H + T) / 2, T, (CELL_H - T) / 2 - 1],
};

/** Deterministic 32-bit hash — the same frame always scrambles the same way. */
const hash = (a: number, b: number): number => {
  let h = (a * 374761393 + b * 668265263) >>> 0;
  h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
};

const SCRAMBLE = '0123456789-';

export const SevenSeg: React.FC<{
  /** Raw value; zero-padded to `digits` places unless already longer. */
  value: string;
  digits?: number;
  /** 1 = LED on colour, 2 = unlit colour. */
  on?: string;
  off?: string;
  /** 0..1 — how hard the counter scrambles on this frame. */
  glitch?: number;
  frame?: number;
}> = ({value, digits = 5, on = PAL.ink, off = PAL.mintDim, glitch = 0, frame = 0}) => {
  const padded = value.padStart(digits, '0').slice(-digits);
  const width = digits * CELL_W + (digits - 1) * GAP;
  const nodes: React.ReactNode[] = [];

  for (let i = 0; i < digits; i++) {
    const seed = hash(frame, i);
    const scrambled = glitch > 0 && (seed >>> 8) % 100 < glitch * 100;
    const ch = scrambled ? SCRAMBLE[(seed >>> 3) % SCRAMBLE.length] : padded[i];
    const lit = GLYPH[ch] ?? GLYPH[' '];
    const x = i * (CELL_W + GAP);

    for (const key of Object.keys(RECT) as Seg[]) {
      const [rx, ry, rw, rh] = RECT[key];
      const isOn = lit.includes(key);
      nodes.push(
        <rect
          key={`${i}-${key}`}
          x={snap(x + rx)}
          y={snap(ry)}
          width={snap(rw)}
          height={snap(rh)}
          fill={isOn ? on : off}
          opacity={isOn ? 1 : 0.22}
        />,
      );
    }
  }

  return (
    <svg width={snap(width)} height={CELL_H} shapeRendering="crispEdges" style={{display: 'block'}}>
      {nodes}
    </svg>
  );
};

/** Readout value formatter: the reference always shows five digits. */
export const lcdValue = (rpm: number): string => String(Math.max(0, Math.round(rpm))).padStart(5, '0');
