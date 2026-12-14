import React from 'react';
import {MapPt, pts} from '../pixel/iso';
import {Ink} from '../pixel/raster';
import {flat} from '../pixel/Cpu';
import {CX, COLLECTOR, HEAD_Z, TURBO} from './Engine';
import {IGNITIONS, rpmExact} from './timeline';

const mod = (a: number, n: number) => ((a % n) + n) % n;
const mix = (a: string, b: string, t: number) => {
  const c = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * t).toString(16).padStart(2, '0')).join('');
};

/**
 * Per-bang effects drawn on the art grid: a bright chamber wash + a pixel-square
 * spark burst from the plug tip. Both fade over ~6 frames after each ignition.
 * No filters, no blur, no glow — just flat shapes snapped to the 2px grid.
 */
const SparkFX: React.FC<{frame: number; map: MapPt; amp: number}> = ({frame, map, amp}) => {
  const ink = new Ink();
  const P = (x: number, y: number, z: number) => pts([[x, y, z]], map)[0];
  for (const ig of IGNITIONS) {
    const age = frame - ig.f;
    if (age < 0 || age > 6) continue;
    const k = 1 - age / 6; // 1 -> 0
    const cx = CX[ig.cyl - 1];
    // chamber flash: bright flat band across the head area of the firing cyl
    const a = 0.6 * k * amp;
    if (a > 0.02) {
      flat(ink, map, cx - 0.6, -0.6, HEAD_Z - 1.2, 1.2, 1.2, mix('#1b222c', '#fff6d8', a));
      flat(ink, map, cx - 0.35, -0.35, HEAD_Z - 0.5, 0.7, 0.7, mix('#1b222c', '#ffd34e', a));
    }
    // spark burst: 7 squares radiating from the plug tip (screen-space)
    const tip = P(cx, 0, HEAD_Z + 1.45);
    for (let b = 0; b < 7; b++) {
      const ang = (b / 7) * Math.PI * 2 + ig.f * 0.7;
      const dist = 6 + age * 10;
      const sx = Math.round((tip.x + Math.cos(ang) * dist) / 2) * 2;
      const sy = Math.round((tip.y + Math.sin(ang) * dist - age * 3) / 2) * 2;
      const sz = Math.max(2, Math.round(4 * k));
      ink.rect(sx, sy, sz, sz, k > 0.5 ? '#fff6d8' : '#ffd34e');
    }
  }
  return <g>{ink.render()}</g>;
};

/**
 * Exhaust smoke: dithered grey-blue puffs rising from the collector + turbo
 * outlet. Emission rate and drift speed scale with rpm. Checker fill = true
 * per-pixel dither, no transparency filter.
 */
const Smoke: React.FC<{frame: number; map: MapPt}> = ({frame, map}) => {
  const ink = new Ink();
  const rate = Math.min(1.4, Math.max(0, (rpmExact(frame) - 1200) / 3500)); // off-idle ~0, full chat ~1.4
  if (rate < 0.05) return <g />;
  const sources = [
    {x: COLLECTOR.x, y: COLLECTOR.y, z: COLLECTOR.z + 0.4},
    {x: TURBO.x + 0.5, y: TURBO.y, z: TURBO.z + 0.4},
  ];
  const N = 5;
  for (const s of sources) {
    for (let i = 0; i < N; i++) {
      const seed = i * 1.7 + (s.x > 3 ? 11 : 0);
      const t = mod(frame * 0.012 * (0.5 + rate) + i / N, 1);
      const z = s.z + t * 3.2;
      const x = s.x + Math.sin(seed + frame * 0.05) * 0.25 + t * 0.4;
      const y = s.y + Math.cos(seed) * 0.25 - t * 0.2;
      const sz = 0.42 + t * 0.7;
      const col = mix('#aab3bf', '#3a4250', t * 0.8);
      const a = pts(
        [
          [x - sz / 2, y - sz / 2, z],
          [x + sz / 2, y - sz / 2, z],
          [x + sz / 2, y + sz / 2, z],
          [x - sz / 2, y + sz / 2, z],
        ],
        map,
      );
      ink.checker(a, col, (i + Math.floor(frame / 3)) & 1);
    }
  }
  return <g>{ink.render()}</g>;
};

/**
 * Heat shimmer above the hot exhaust/turbo: a narrow band of dithered rows whose
 * x-offset wobbles per frame. Reads as rising heat without any distortion filter.
 */
const Shimmer: React.FC<{frame: number; map: MapPt}> = ({frame, map}) => {
  const ink = new Ink();
  if (rpmExact(frame) < 1600) return <g />;
  const cx = (COLLECTOR.x + TURBO.x) / 2;
  const cy = COLLECTOR.y;
  const rows = 4;
  const span = 1.7;
  for (let r = 0; r < rows; r++) {
    const z = COLLECTOR.z + 0.6 + r * 0.32;
    const wob = Math.sin(frame * 0.18 + r * 0.9) * 0.18;
    const x0 = cx - span + wob;
    const a = pts(
      [
        [x0, cy + 0.2, z],
        [x0 + span * 2, cy + 0.2, z],
        [x0 + span * 2, cy + 0.5, z],
        [x0, cy + 0.5, z],
      ],
      map,
    );
    ink.checker(a, '#2a3340', r & 1);
  }
  return <g>{ink.render()}</g>;
};

export const FX: React.FC<{frame: number; map: MapPt; amp: number}> = ({frame, map, amp}) => (
  <>
    <SparkFX frame={frame} map={map} amp={amp} />
    <Smoke frame={frame} map={map} />
    <Shimmer frame={frame} map={map} />
  </>
);
