import React from 'react';
import {FONT_SMALL, HARD_SHADOW, PAL, W, H} from '../../template/theme';
import {Callout} from '../../template/Callout';
import {forceAt, forceSpin} from '../chapters';
import {BALLS_ANCHOR, BAND_INDEX, Drivetrain, DrivetrainDefs} from './Drivetrain';

/**
 * Scene 4 (frames 360-479): the exploded drivetrain, 12.0-16.0 s.
 *
 * Measured beats: the chapter cut at 12 s is a wide shot (f025, x2 FASTER! pill
 * still in), then the camera punches onto the bearing ball for the BALLS
 * callout at 12.5 s (f026), pulls back through 13 s, and the FORCE chip lands
 * at 13.5 s stepping 1 > 2 > 4 > 6 > 3 every half second (f028-f032) while the
 * numbered collar turns under it. The chuck cut at 16 s belongs to Scene 5, so
 * this scene ends at 480.
 */

export const SCENE4_END = 480;

type Cam = {z: number; fx: number; fy: number; tx: number; ty: number};

/** World point that maps to screen (tx, ty). Measured off f025-f028. */
const CAM_KEYS: ReadonlyArray<{f: number} & Cam> = [
  {f: 360, z: 0.76, fx: 250, fy: 630, tx: 243, ty: 628},
  {f: 367, z: 1.12, fx: 250, fy: 630, tx: 248, ty: 632},
  {f: 383, z: 1.12, fx: 250, fy: 630, tx: 248, ty: 632},
  {f: 405, z: 1.0, fx: 250, fy: 630, tx: 80, ty: 616},
  {f: 435, z: 0.98, fx: 250, fy: 630, tx: 88, ty: 614},
  {f: 465, z: 0.94, fx: 250, fy: 630, tx: 78, ty: 611},
  {f: 479, z: 0.94, fx: 250, fy: 630, tx: 78, ty: 611},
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

const CHIP = {x: 470, y: 842, w: 198, h: 62} as const;
const CHIP_FROM = 403;

/** FORCE plate: label, six-cell bar graph, value block (f028). */
const ForceChip: React.FC<{value: number}> = ({value}) => (
  <div
    style={{
      position: 'absolute',
      left: CHIP.x,
      top: CHIP.y,
      width: CHIP.w,
      height: CHIP.h,
      display: 'flex',
      background: PAL.ink,
      border: `3px solid ${PAL.gold}`,
      boxShadow: HARD_SHADOW,
    }}
  >
    <div style={{flex: 1, padding: '4px 10px 0'}}>
      <div style={{fontFamily: FONT_SMALL, fontWeight: 700, fontSize: 23, letterSpacing: 1, color: PAL.gold}}>
        FORCE
      </div>
      <div style={{display: 'flex', gap: 4, marginTop: 5}}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            style={{width: 12, height: 9, background: i > value ? PAL.navyEdge : i === 1 ? PAL.red : PAL.gold}}
          />
        ))}
      </div>
    </div>
    <div
      style={{
        width: 56,
        background: '#4A1010',
        borderLeft: `2px solid ${PAL.gold}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_SMALL,
        fontWeight: 700,
        fontSize: 36,
        color: PAL.creamHi,
      }}
    >
      {value}
    </div>
  </div>
);

export const Scene4: React.FC<{frame: number}> = ({frame}) => {
  const cam = camAt(frame);
  const toScreen = (p: {x: number; y: number}): {x: number; y: number} => ({
    x: (p.x - cam.fx) * cam.z + cam.tx,
    y: (p.y - cam.fy) * cam.z + cam.ty,
  });

  const balls = toScreen(BALLS_ANCHOR);
  const index = toScreen(BAND_INDEX);
  const spin = forceSpin(frame);
  const force = forceAt(frame);

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={W} height={H} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
        <DrivetrainDefs />
        <g transform={`translate(${cam.tx} ${cam.ty}) scale(${cam.z}) translate(${-cam.fx} ${-cam.fy})`}>
          <Drivetrain sel={spin} force={force} />
        </g>
      </svg>

      {/* Darkest section: sink the corners a little. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse 78% 62% at 50% 58%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.30) 100%)',
        }}
      />

      {frame >= 366 && frame < 400 ? (
        <Callout x={balls.x} y={balls.y} label="BALLS" tag={{x: 24, y: 838}} />
      ) : null}

      {frame >= CHIP_FROM ? (
        <>
          <svg width={W} height={H} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
            <line x1={index.x} y1={index.y} x2={CHIP.x + 1} y2={CHIP.y + 33} stroke={PAL.white} strokeWidth={2} />
          </svg>
          <ForceChip value={force} />
        </>
      ) : null}
    </div>
  );
};
