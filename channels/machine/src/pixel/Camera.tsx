import {H, W} from './grid';
import {MapPt, SNAP} from './iso';

export type Cam = {cx: number; cy: number; zoom: number};

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/**
 * The camera is applied in JS, not with an SVG viewBox, so every point can be
 * rounded to a whole art pixel. That is the difference between "small drawing"
 * and "pixel art".
 */
export const camMap = (cam: Cam): MapPt => (p) => {
  const x = (p.x - cam.cx) * cam.zoom + W / 2;
  const y = (p.y - cam.cy) * cam.zoom + H / 2;
  return {x: Math.round(x / SNAP) * SNAP, y: Math.round(y / SNAP) * SNAP};
};

/** World point -> pixel position on the final frame. */
export const toScreen = (p: {x: number; y: number}, cam: Cam) => {
  const m = camMap(cam)(p);
  return {x: m.x, y: m.y};
};
