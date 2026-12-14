import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H} from '../../template/theme';
import {FinaleBitShot, FinaleStampShot, FinaleWide} from './Scene7Drill';

/**
 * Scene 7 (frames 750-818): the blazing finale, 25.0-27.3 s.
 *
 * f051 (25.0 s) is the Scene 6 cutaway at REAL SPEED with the red REAL SPEED
 * stamp over the battery. The 762 flash cuts to the extreme close-up (f052):
 * the bit is white-hot and the chuck smears left while the screw goes home.
 * The 779 flash pulls back onto the riveted FOLLOW billboard column (f053),
 * which the camera then settles on through 27.3 s (f054/f055).
 *
 * The banner (256 TURNS A SECOND from 762) and the HUD live outside this file;
 * the flashes themselves are in `chapters.ts`.
 */

export const SCENE7_END = 819;

type Cam = {z: number; fx: number; fy: number; tx: number; ty: number};

/** World point that maps to screen (tx, ty). All art is authored at z 1. */
const STAMP_CAM: ReadonlyArray<{f: number} & Cam> = [
  {f: 750, z: 1.0, fx: 360, fy: 640, tx: 360, ty: 640},
  {f: 761, z: 1.07, fx: 600, fy: 430, tx: 430, ty: 600},
];

const BIT_CAM: ReadonlyArray<{f: number} & Cam> = [
  {f: 762, z: 1.0, fx: 360, fy: 600, tx: 360, ty: 600},
  {f: 778, z: 1.13, fx: 300, fy: 600, tx: 372, ty: 620},
];

const SIGN_CAM: ReadonlyArray<{f: number} & Cam> = [
  {f: 779, z: 1.0, fx: 461, fy: 720, tx: 563, ty: 700},
  {f: 792, z: 1.0, fx: 461, fy: 720, tx: 452, ty: 738},
  {f: 818, z: 1.03, fx: 461, fy: 720, tx: 452, ty: 752},
];

const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const camAt = (keys: ReadonlyArray<{f: number} & Cam>, frame: number): Cam => {
  if (frame <= keys[0].f) {
    return keys[0];
  }
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i];
    if (frame <= b.f) {
      const a = keys[i - 1];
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
  return keys[keys.length - 1];
};

export const Scene7: React.FC<{frame: number}> = ({frame}) => {
  const shot = frame < 762 ? 'stamp' : frame < 779 ? 'bit' : 'sign';
  const cam =
    shot === 'stamp' ? camAt(STAMP_CAM, frame) : shot === 'bit' ? camAt(BIT_CAM, frame) : camAt(SIGN_CAM, frame);

  return (
    <AbsoluteFill>
      <svg width={720} height={H} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${cam.tx} ${cam.ty}) scale(${cam.z}) translate(${-cam.fx} ${-cam.fy})`}>
          {shot === 'stamp' ? <FinaleStampShot frame={frame} /> : null}
          {shot === 'bit' ? <FinaleBitShot frame={frame} /> : null}
          {shot === 'sign' ? <FinaleWide frame={frame} /> : null}
        </g>
      </svg>

      {/* Max bloom: one warm wash over the whole frame, brightest of the reel. */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(560px 520px at 64% 45%, rgba(255, 208, 120, 0.20), transparent 72%)',
          pointerEvents: 'none',
        }}
      />
      <AbsoluteFill
        style={{
          background: 'radial-gradient(980px 1180px at 58% 50%, transparent 46%, rgba(3, 6, 16, 0.55) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
