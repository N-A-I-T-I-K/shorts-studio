import React from 'react';
import {PAL, W, H} from '../../template/theme';
import {Callout} from '../../template/Callout';
import {SideDrill, SideDrillDefs} from './SideDrill';
import {GearStack, GearDefs, GEAR_BASE, GEAR_SLOTS} from './PlanetaryGearbox';

/**
 * Scene 3 (frames 240-359): side profile, the gearbox floating off the nose.
 *
 * Measured beats: one drum at 8 s (f017), slow push-in, SUN GEAR callout at
 * 8.5 s (f018), PLANETS callout at 9.5 s (f020), the three stages slide apart
 * on the 10 s beat (f021) with the copper ring gear on the right, then the
 * camera closes on the ring and the RING GEAR callout lands (f022-f024).
 */

export const SCENE3_END = 360;

type Cam = {z: number; fx: number; fy: number; tx: number; ty: number};

/** World point that maps to screen (tx, ty). Measured off the frames. */
const CAM_KEYS: ReadonlyArray<{f: number} & Cam> = [
  {f: 240, z: 1.0, fx: 340, fy: 700, tx: 340, ty: 700},
  {f: 268, z: 1.09, fx: 410, fy: 715, tx: 392, ty: 712},
  {f: 300, z: 1.16, fx: 470, fy: 740, tx: 405, ty: 730},
  {f: 330, z: 1.42, fx: 545, fy: 780, tx: 392, ty: 768},
  {f: 359, z: 1.52, fx: 560, fy: 786, tx: 390, ty: 776},
];

const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const camAt = (frame: number): Cam => {
  if (frame <= CAM_KEYS[0].f) {
    return CAM_KEYS[0];
  }
  for (let i = 1; i < CAM_KEYS.length; i++) {
    const b = CAM_KEYS[i];
    if (frame <= b.f) {
      const a = CAM_KEYS[i - 1];
      const t = ease((frame - a.f) / (b.f - a.f));
      return {
        z: a.z + (b.z - a.z) * t,
        fx: a.fx + (b.fx - a.fx) * t,
        fy: a.fy + (b.fy - a.fy) * t,
        tx: a.tx + (b.tx - a.tx) * t,
        ty: a.ty + (b.ty - a.ty) * t,
      };
    }
  }
  return CAM_KEYS[CAM_KEYS.length - 1];
};

const SUN_ANCHOR = {x: GEAR_BASE.x + 60, y: GEAR_BASE.y + 16};
const PLANETS_ANCHOR = {x: GEAR_BASE.x - 45, y: GEAR_BASE.y - 150};
const RING_ANCHOR = {x: GEAR_SLOTS[2].x, y: GEAR_SLOTS[2].y + 78};

export const Scene3: React.FC<{frame: number}> = ({frame}) => {
  const cam = camAt(frame);
  const toScreen = (p: {x: number; y: number}): {x: number; y: number} => ({
    x: (p.x - cam.fx) * cam.z + cam.tx,
    y: (p.y - cam.fy) * cam.z + cam.ty,
  });

  const sun = toScreen(SUN_ANCHOR);
  const planets = toScreen(PLANETS_ANCHOR);
  const ring = toScreen(RING_ANCHOR);

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={W} height={H} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
        <SideDrillDefs />
        <GearDefs />

        <g transform={`translate(${cam.tx} ${cam.ty}) scale(${cam.z}) translate(${-cam.fx} ${-cam.fy})`}>
          {/* Faint gold orbit ring behind the whole shot. */}
          <circle cx={430} cy={716} r={332} fill="none" stroke={PAL.gold} strokeWidth={2} opacity={0.32} />

          <SideDrill />
          <GearStack frame={frame} />
        </g>
      </svg>

      {frame >= 252 && frame < 285 ? (
        <Callout x={sun.x} y={sun.y} label="SUN GEAR" tag={{x: 402, y: 944}} />
      ) : null}
      {frame >= 285 && frame < 315 ? (
        <Callout x={planets.x} y={planets.y} label="PLANETS" tag={{x: 512, y: 396}} />
      ) : null}
      {frame >= 315 ? <Callout x={ring.x} y={ring.y} label="RING GEAR" tag={{x: 380, y: 938}} /> : null}
    </div>
  );
};
