import React from 'react';
import {Cam} from './Camera';
import {H, W} from './grid';
import {Ink} from './raster';

const N = 56;
const seed = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * Far backdrop specks. They flow outward as the camera dives (zoom^0.5, so
 * they are slower than the machine = parallax) and slide with the camera pan.
 * Pure 2x2 px squares on the art grid.
 */
export const Dust: React.FC<{cam: Cam; home: number}> = ({cam, home}) => {
  const ink = new Ink();
  const RMIN = 70;
  const RMAX = 980;
  const span = Math.log(RMAX / RMIN);
  const flow = 0.5 * Math.log(cam.zoom / home);
  const px = -(cam.cx - W / 2) * Math.sqrt(cam.zoom / home) * 0.25;
  const py = -(cam.cy - H / 2 - 10) * Math.sqrt(cam.zoom / home) * 0.25;
  for (let i = 0; i < N; i++) {
    const a = seed(i, 1) * Math.PI * 2;
    let u = (seed(i, 2) * span + flow) % span;
    if (u < 0) u += span;
    const r = RMIN * Math.exp(u);
    const x = Math.round((W / 2 + Math.cos(a) * r * 0.8 + px) / 2) * 2;
    const y = Math.round((H / 2 + Math.sin(a) * r + py) / 2) * 2;
    ink.rect(x, y, 2, 2, seed(i, 3) > 0.7 ? '#33445c' : '#1f2b3c');
  }
  return <g>{ink.render()}</g>;
};
