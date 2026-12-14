import React from 'react';
import {C} from './palette';
import {H, W} from './grid';
import {Ink} from './raster';

const TOP = 1110;
const LOW = 1160;

/**
 * Clock signal at the bottom, drawn as a true square wave on the art grid
 * (the old polyline sampled every 6px, so its edges were diagonal).
 * `t` is screen time; `stretch` widens the pulses as the shot slows.
 */
export const Wave: React.FC<{t: number; stretch: number; show: number}> = ({t, stretch, show}) => {
  const ink = new Ink();
  const HALF = 13; // art px per half-cycle at stretch 1
  const lvl = (c: number) => Math.floor((c / stretch + t * 48) / HALF) % 2 === 0;
  ink.checker(
    [
      {x: 0, y: TOP},
      {x: W, y: TOP},
      {x: W, y: TOP + 2},
      {x: 0, y: TOP + 2},
    ],
    C.line,
  );
  let start = 0;
  let cur = lvl(0);
  const flush = (c: number) => {
    const y = cur ? TOP : LOW;
    ink.rect(start * 2, y, (c - start) * 2, 2, C.accent2);
  };
  for (let c = 1; c <= W / 2; c++) {
    const l = c < W / 2 ? lvl(c) : cur;
    if (l !== cur) {
      flush(c);
      ink.rect(c * 2 - 2, TOP, 2, LOW - TOP + 2, C.accent2);
      start = c;
      cur = l;
    }
  }
  flush(W / 2);
  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{position: 'absolute', inset: 0, opacity: show}}
      shapeRendering="crispEdges"
    >
      {ink.render()}
    </svg>
  );
};
