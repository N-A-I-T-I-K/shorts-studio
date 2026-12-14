import {ORIGIN} from './grid';

/**
 * 2:1 pixel-art isometric. One world unit along x or y moves the point 12 px
 * across and 6 px down, so every edge is a clean 2-across-1-down staircase.
 * (The old 30-degree projection had a 0.577 slope, which stair-steps unevenly
 * on a pixel grid and is the main reason the art read as vector.)
 *
 * U changed 14 -> 12. ZU is new: screen px per world unit of height.
 */
export const U = 12;
export const ZU = 13;

/** Everything snaps to this. 2 = 360 art pixels across a 720 wide frame. */
export const SNAP = 2;

export type Pt = {x: number; y: number};
export type MapPt = (p: Pt) => Pt;

/** World -> unzoomed screen point. */
export const project = (x: number, y: number, z: number, u = U): Pt => ({
  x: ORIGIN.x + (x - y) * u,
  y: ORIGIN.y + ((x + y) * u) / 2 - z * ZU * (u / U),
});

const fmt = (p: Pt) => `${p.x},${p.y}`;

const snap = (p: Pt): Pt => ({
  x: Math.round(p.x / SNAP) * SNAP,
  y: Math.round(p.y / SNAP) * SNAP,
});

const paint = (p: Pt, map?: MapPt): Pt => snap(map ? map(p) : p);

/** World triples -> snapped screen points. */
export const pts = (list: [number, number, number][], map?: MapPt, u = U): Pt[] =>
  list.map(([x, y, z]) => paint(project(x, y, z, u), map));

export const asPoints = (list: [number, number, number][], u = U, map?: MapPt) =>
  list.map(([x, y, z]) => fmt(paint(project(x, y, z, u), map))).join(' ');

export type BoxFaces = {top: string; right: string; left: string};
export type BoxPts = {top: Pt[]; right: Pt[]; left: Pt[]};

/**
 * Three visible faces of an axis-aligned box as screen points.
 * top   = [back, right, front, left] corners
 * right = [bottom-back, bottom-front, top-front, top-back]
 * left  = [bottom-left, bottom-front, top-front, top-left]
 */
export const boxPts = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  map?: MapPt,
  u = U,
): BoxPts => ({
  top: pts(
    [
      [x, y, z + h],
      [x + w, y, z + h],
      [x + w, y + d, z + h],
      [x, y + d, z + h],
    ],
    map,
    u,
  ),
  right: pts(
    [
      [x + w, y, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x + w, y, z + h],
    ],
    map,
    u,
  ),
  left: pts(
    [
      [x, y + d, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x, y + d, z + h],
    ],
    map,
    u,
  ),
});

/** Same faces as strings, kept so nothing that imported `box` breaks. */
export const box = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  u = U,
  map?: MapPt,
): BoxFaces => {
  const f = boxPts(x, y, z, w, d, h, map, u);
  const s = (p: Pt[]) => p.map(fmt).join(' ');
  return {top: s(f.top), right: s(f.right), left: s(f.left)};
};

/** Circle sampled into snapped points. The snapping is the staircase. */
export const ringPts = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  steps = 96,
  map?: MapPt,
): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    out.push(paint({x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry}, map));
  }
  return out;
};

export const ring = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  steps = 96,
  map?: MapPt,
) => ringPts(cx, cy, rx, ry, steps, map).map(fmt).join(' ');
