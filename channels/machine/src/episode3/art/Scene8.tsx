import React from 'react';
import {AbsoluteFill} from 'remotion';
import {H} from '../../template/theme';
import {FinaleWide} from './Scene7Drill';

/**
 * Scene 8 (frames 819-840): the end card, 27.3-28 s.
 *
 * Same world as the Scene 7 pull-back, but the drill is the fully assembled
 * (non x-ray) side profile screwing the FOLLOW plate into the golden girder.
 * The bolt turns home between 819 and 833 while the sign shudders, then the
 * camera drifts the last few frames. The 818 flash (in `chapters.ts`) pops it in.
 *
 * The banner returns to the opening question over the card, as in f056.
 */

const CARD_CAM: ReadonlyArray<{f: number; z: number; fx: number; fy: number; tx: number; ty: number}> = [
  {f: 819, z: 0.9, fx: 461, fy: 700, tx: 512, ty: 742},
  {f: 840, z: 0.93, fx: 461, fy: 700, tx: 510, ty: 744},
];

const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

const camAt = (frame: number) => {
  const a = CARD_CAM[0];
  const b = CARD_CAM[CARD_CAM.length - 1];
  const t = ease((frame - a.f) / (b.f - a.f));
  return {
    z: a.z + (b.z - a.z) * t,
    fx: a.fx + (b.fx - a.fx) * t,
    fy: a.fy + (b.fy - a.fy) * t,
    tx: a.tx + (b.tx - a.tx) * t,
    ty: a.ty + (b.ty - a.ty) * t,
  };
};

export const Scene8: React.FC<{frame: number}> = ({frame}) => {
  const cam = camAt(frame);
  const drive = ease(Math.min(1, Math.max(0, (frame - 819) / 14)));
  const bolt = 720 * drive;

  return (
    <AbsoluteFill>
      <svg width={720} height={H} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${cam.tx} ${cam.ty}) scale(${cam.z}) translate(${-cam.fx} ${-cam.fy})`}>
          <FinaleWide frame={frame} bolt={bolt} shake={frame < 834} />
        </g>
      </svg>

      <AbsoluteFill
        style={{
          background: 'radial-gradient(1040px 1240px at 54% 50%, transparent 48%, rgba(3, 6, 16, 0.5) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
