import React from 'react';
import {W, H, PAL} from '../../template/theme';
import {Callout} from '../../template/Callout';
import {Chuck, ChuckDefs, BIT_ANCHOR, JAWS_ANCHOR} from './Chuck';
import {DrillModel, drillAnchor, drillCamAt} from './model/DrillModel';

/**
 * Scene 5 (frames 480-584): the chuck, then the whole drill back together.
 *
 * Measured beats: WHAT HOLDS THE BIT? at 16 s (f033), the chuck opens at 16.5
 * (f034) for the JAWS callout, the bit is drawn out at 17 s (f035) for the BIT
 * callout, hard cut to ALL TOGETHER at 18 s (f037, parts still apart), then the
 * front of the drivetrain slides home through 18.5-19 s (f038/f039) with a short
 * overshoot. The assembled drill holds until the 20 s chapter (f040), so this
 * scene ends at 600 and Scene 6 opens on the cutaway.
 */

export const SCENE5_END = 600;

/**
 * The shared model seated in this shot's local space: the bit tip lands on
 * (668, 502) like the old drawing, and `zoom` scales the model's 503 x 609
 * reference size up to the 654 x 738 the ALL TOGETHER shot framed it at.
 */
const DRILL_TIP = {x: 668, y: 502};
const DRILL_ZOOM = 1.2;

type Cam = {z: number; tx: number; ty: number};

const CHUCK_CAM: ReadonlyArray<{f: number} & Cam> = [
  {f: 480, z: 0.94, tx: 6, ty: 26},
  {f: 495, z: 0.92, tx: 18, ty: 14},
  {f: 520, z: 0.94, tx: 22, ty: 8},
  {f: 539, z: 0.96, tx: 24, ty: 4},
];

const DRILL_CAM: ReadonlyArray<{f: number} & Cam> = [
  {f: 540, z: 0.96, tx: 14, ty: 0},
  {f: 556, z: 0.93, tx: 8, ty: -4},
  {f: 570, z: 0.94, tx: 10, ty: -2},
  {f: 585, z: 0.97, tx: 12, ty: 0},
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
        tx: a.tx + (b.tx - a.tx) * t,
        ty: a.ty + (b.ty - a.ty) * t,
      };
    }
  }
  return keys[keys.length - 1];
};

/** How far the chuck is opened up, 0 = clamped. */
const chuckSpread = (frame: number): number => {
  if (frame >= 506) {
    return 1;
  }
  if (frame <= 488) {
    return 0;
  }
  return ease((frame - 488) / 18);
};

/** How far the front of the drivetrain still floats off home. */
const drillSpread = (frame: number): number => {
  const keys: ReadonlyArray<readonly [number, number]> = [
    [540, 1],
    [552, 0.55],
    [562, 0.18],
    [567, -0.05],
    [572, 0.015],
    [575, 0],
  ];
  if (frame <= keys[0][0]) {
    return keys[0][1];
  }
  for (let i = 1; i < keys.length; i++) {
    const [at, v] = keys[i];
    if (frame <= at) {
      const [prevAt, prev] = keys[i - 1];
      const t = ease((frame - prevAt) / (at - prevAt));
      return prev + (v - prev) * t;
    }
  }
  return 0;
};

const GlowDefs: React.FC = () => (
  <defs>
    <radialGradient id="orb5-core">
      <stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.95} />
      <stop offset="45%" stopColor="#FFD9A0" stopOpacity={0.55} />
      <stop offset="100%" stopColor={PAL.orange} stopOpacity={0} />
    </radialGradient>
  </defs>
);

export const Scene5: React.FC<{frame: number}> = ({frame}) => {
  const isDrill = frame >= 540;
  const cam = camAt(isDrill ? DRILL_CAM : CHUCK_CAM, frame);
  const toScreen = (p: {x: number; y: number}): {x: number; y: number} => ({
    x: p.x * cam.z + cam.tx,
    y: p.y * cam.z + cam.ty,
  });

  const jaw = toScreen(JAWS_ANCHOR);
  const bit = toScreen(BIT_ANCHOR);

  const spread = drillSpread(frame);
  const dcam = drillCamAt(frame, DRILL_TIP, {zoom: DRILL_ZOOM});
  const chuck = toScreen(drillAnchor('chuck', dcam, spread));

  const glow = isDrill ? Math.min(1, Math.max(0, (frame - 546) / 16)) : 0;
  const pulse = 0.78 + 0.22 * Math.sin((frame - 540) * 0.22);

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={W} height={H} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
        <GlowDefs />
        <ChuckDefs />
        {isDrill && glow > 0 ? (
          <circle cx={chuck.x} cy={chuck.y} r={190 * cam.z} fill="url(#orb5-core)" opacity={glow * pulse * 0.85} />
        ) : null}
        <g transform={`translate(${cam.tx} ${cam.ty}) scale(${cam.z})`}>
          {isDrill ? <DrillModel frame={frame} cam={dcam} spread={spread} /> : <Chuck spread={chuckSpread(frame)} />}
        </g>
        {isDrill && glow > 0 ? (
          <circle cx={chuck.x} cy={chuck.y} r={26 * cam.z} fill="#FFFFFF" opacity={glow * 0.85} />
        ) : null}
      </svg>

      {!isDrill && frame >= 492 ? (
        <Callout x={jaw.x} y={jaw.y} label="JAWS" tag={{x: 25, y: 430}} />
      ) : null}
      {!isDrill && frame >= 508 ? (
        <Callout x={bit.x} y={bit.y} label="BIT" tag={{x: 420, y: 928}} />
      ) : null}
    </div>
  );
};
