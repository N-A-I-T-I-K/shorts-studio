import React from 'react';
import {C} from './palette';
import {MapPt, pts} from './iso';
import {Ink} from './raster';

/**
 * Data on the board. Electrons run the board edge; four cables run off the
 * board and out of frame so the signal visibly comes from somewhere.
 * `t` is seconds of screen time.
 */
export const Bits: React.FC<{t: number; map: MapPt}> = ({t, map}) => {
  const ink = new Ink();
  const EDGE = 8.6;
  const q = (x: number, y: number, z: number, s: number, fill: string) =>
    ink.poly(
      pts(
        [
          [x, y, z],
          [x + s, y, z],
          [x + s, y + s, z],
          [x, y + s, z],
        ],
        map,
      ),
      fill,
    );

  // cables (drawn first so electrons sit on top)
  const lanes = [-3, -1, 1, 3];
  lanes.forEach((l, k) => {
    ink.line(pts([[9, l, 0.6], [44, l, 0.6]], map), '#1a2433');
    ink.line(pts([[l, 9, 0.6], [l, 44, 0.6]], map), '#1a2433');
    for (let n = 0; n < 5; n++) {
      const p = 9.6 + ((t * 6 + n * 7 + k * 2.3) % 35);
      q(p, l - 0.15, 0.6, 0.45, C.accent2);
      q(l - 0.15, p, 0.6, 0.45, C.accent2);
    }
  });

  for (let i = 0; i < 7; i++) {
    const p = (t * 0.38 + i * 0.14) % 1;
    const v = -EDGE + p * EDGE * 2;
    const edges: [number, number][] = [
      [v, -EDGE],
      [v, EDGE],
      [-EDGE, v],
      [EDGE, v],
    ];
    edges.forEach(([x, y]) => q(x, y, 1.25, 0.45, C.glow));
  }
  return <g>{ink.render()}</g>;
};
