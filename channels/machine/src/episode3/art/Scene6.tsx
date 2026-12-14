import React from 'react';
import {FONT_SMALL, HARD_SHADOW, PAL, W, H} from '../../template/theme';
import {Callout} from '../../template/Callout';
import {forceAt} from '../chapters';
import {
  BATTERY_ANCHOR,
  CHIP_ANCHOR,
  CLUTCH_FORCE_ANCHOR,
  ClutchView,
  DrillCutaway,
  DrillXray,
  TRIGGER_ANCHOR,
} from './Scene6Drill';

/**
 * Scene 6 (frames 600-749): what powers it, then the x-ray. 20.0-25.0 s.
 *
 * Measured beats: the cutaway lands on the 20 s chapter (f041, badge 5) with
 * TRIGGER, BATTERY and CHIP as leader-line callouts (f042-f044), so the beat
 * has no sub-banner. The 22 s beat punches in on the loose clutch (f045) and
 * the FORCE chip lands at 22.5 s reading 3 (f046), then 4 with IT SLIPS from
 * 23.5 s (f048). The x-ray cut lands on the 715 flash: the same drill with the
 * panels dropped to glass and the yellow contour lifted (f049/f050). Scene 5
 * holds ALL TOGETHER up to 20 s (f040).
 */

export const SCENE6_END = 750;

type Cam = {z: number; fx: number; fy: number; tx: number; ty: number};

/** World point that maps to screen (tx, ty). All art is authored at z 1. */
const CUT_CAM: ReadonlyArray<{f: number} & Cam> = [
  {f: 600, z: 1.0, fx: 360, fy: 640, tx: 360, ty: 640},
  {f: 636, z: 1.02, fx: 360, fy: 640, tx: 360, ty: 640},
  {f: 659, z: 1.035, fx: 360, fy: 640, tx: 360, ty: 640},
];

const CLUTCH_CAM: ReadonlyArray<{f: number} & Cam> = [
  {f: 660, z: 1.0, fx: 360, fy: 640, tx: 360, ty: 640},
  {f: 690, z: 1.03, fx: 350, fy: 630, tx: 354, ty: 638},
  {f: 714, z: 1.05, fx: 340, fy: 630, tx: 350, ty: 636},
];

const XRAY_CAM: ReadonlyArray<{f: number} & Cam> = [
  {f: 715, z: 0.99, fx: 360, fy: 640, tx: 356, ty: 670},
  {f: 728, z: 0.985, fx: 360, fy: 640, tx: 354, ty: 672},
  {f: 750, z: 0.98, fx: 360, fy: 640, tx: 352, ty: 674},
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

const FORCE_CHIP = {x: 250, y: 842, w: 176, h: 66} as const;
const FORCE_FROM = 675;

/** FORCE plate: label, six-cell bar graph, value block (f046). */
const ForceChip: React.FC<{value: number}> = ({value}) => (
  <div
    style={{
      position: 'absolute',
      left: FORCE_CHIP.x,
      top: FORCE_CHIP.y,
      width: FORCE_CHIP.w,
      height: FORCE_CHIP.h,
      display: 'flex',
      background: PAL.ink,
      border: `3px solid ${PAL.gold}`,
      boxShadow: HARD_SHADOW,
    }}
  >
    <div style={{flex: 1, padding: '4px 10px 0'}}>
      <div style={{fontFamily: FONT_SMALL, fontWeight: 700, fontSize: 22, letterSpacing: 1, color: PAL.gold}}>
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
        width: 52,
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

export const Scene6: React.FC<{frame: number}> = ({frame}) => {
  const part: 'cut' | 'clutch' | 'xray' = frame < 660 ? 'cut' : frame < 715 ? 'clutch' : 'xray';
  const cam = camAt(part === 'cut' ? CUT_CAM : part === 'clutch' ? CLUTCH_CAM : XRAY_CAM, frame);
  const toScreen = (p: {x: number; y: number}): {x: number; y: number} => ({
    x: (p.x - cam.fx) * cam.z + cam.tx,
    y: (p.y - cam.fy) * cam.z + cam.ty,
  });

  const trigger = toScreen(TRIGGER_ANCHOR);
  const battery = toScreen(BATTERY_ANCHOR);
  const chip = toScreen(CHIP_ANCHOR);
  const force = toScreen(CLUTCH_FORCE_ANCHOR);

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={W} height={H} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(${cam.tx} ${cam.ty}) scale(${cam.z}) translate(${-cam.fx} ${-cam.fy})`}>
          {part === 'cut' ? <DrillCutaway frame={frame} /> : null}
          {part === 'clutch' ? <ClutchView frame={frame} /> : null}
          {part === 'xray' ? <DrillXray frame={frame} /> : null}
        </g>
      </svg>

      {/* Warm impact light on the girder, cool key from the upper left. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(104deg, rgba(34,64,128,0.30) 0%, rgba(34,64,128,0.10) 32%, rgba(0,0,0,0) 52%, rgba(226,128,44,0.16) 82%, rgba(226,128,44,0.26) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse 80% 64% at 50% 58%, rgba(0,0,0,0) 44%, rgba(0,0,0,0.32) 100%)',
        }}
      />

      {part === 'cut' && frame >= 615 && frame < 630 ? (
        <Callout x={battery.x} y={battery.y} label="BATTERY" tag={{x: 424, y: 926}} />
      ) : null}
      {part === 'cut' && frame >= 630 && frame < 645 ? (
        <Callout x={trigger.x} y={trigger.y} label="TRIGGER" tag={{x: 440, y: 584}} />
      ) : null}
      {part === 'cut' && frame >= 630 && frame < 658 ? (
        <Callout x={chip.x} y={chip.y} label="CHIP" tag={{x: 26, y: 800}} />
      ) : null}

      {part === 'clutch' && frame >= FORCE_FROM ? (
        <>
          <svg width={W} height={H} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
            <line
              x1={force.x}
              y1={force.y}
              x2={FORCE_CHIP.x + 52}
              y2={FORCE_CHIP.y}
              stroke={PAL.white}
              strokeWidth={2}
            />
          </svg>
          <ForceChip value={forceAt(frame)} />
        </>
      ) : null}
    </div>
  );
};
