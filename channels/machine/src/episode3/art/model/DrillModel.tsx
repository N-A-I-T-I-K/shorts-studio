import React from 'react';
import {FONT_SMALL, PAL} from '../../../template/theme';
import {
  Cam3,
  Face,
  Vec2,
  Vec3,
  boundsOf,
  boxFaces,
  cam3,
  extrude,
  faceBasis,
  hexProfile,
  prismFaces,
  project,
} from './project';
import {Material, edge, tone} from './materials';

/**
 * The drill, as one model.
 *
 * Before this file every scene drew its own side-on drill: `DrillFull` for the
 * ALL TOGETHER shot, `FinaleDrill` for the finale pull-back, `DrillWide` for the
 * opening. The reference is a 3/4 volume in all three, so the shared model is
 * the fix — one set of world coordinates, one camera, one material per part.
 *
 * World units are the reference's pixels at zoom 1: the drill is 482 long and
 * 606 tall (measured on f001), the bit tip sits at x = 368, the drive axis at
 * y = 0. +x runs toward the bit, +y up, +z toward the viewer. Every part is
 * built from `boxFaces` / `prismFaces` / `extrude`, all of which cull back
 * faces and return flat cel tones, so the silhouette and the shading come from
 * geometry rather than from hand-placed polygons.
 *
 * The geometry lives in pure `*Parts()` functions so it can be checked without
 * a renderer (`drillParts`, `drillBounds`), and `DrillModel` is only the painter.
 */

/* ------------------------------------------------------------------ */
/* Camera and anchors                                                  */
/* ------------------------------------------------------------------ */

/** 3/4 view, looking slightly down, light from the upper left. */
export const DRILL_YAW = 0.38;
export const DRILL_PITCH = 0.2;
export const DRILL_DIST = 1500;

export type DrillCamOpts = {
  zoom?: number;
  cx?: number;
  cy?: number;
  yaw?: number;
  pitch?: number;
};

/**
 * Camera with a slow drift, so no frame is a still (the reference moves 4-10 px
 * a frame even inside a chapter). Deterministic: same frame, same numbers.
 */
export const drillCam = (frame: number, opts: DrillCamOpts = {}): Cam3 => {
  const zoom = opts.zoom ?? 1;
  const yaw = (opts.yaw ?? DRILL_YAW) + 0.028 * Math.sin(frame / 96);
  const pitch = (opts.pitch ?? DRILL_PITCH) + 0.016 * Math.sin(frame / 71 + 1.2);
  const drift = 1 + 0.01 * Math.sin(frame / 58 + 0.4);
  return cam3(yaw, pitch, zoom * drift, DRILL_DIST, opts.cx ?? 360, opts.cy ?? 640);
};

/** How far each front-stack part floats off home at `spread` = 1. */
export const SPREAD = {coils: 10, collar: 18, plate: 26, chuck: 34, bit: 46} as const;

export type DrillAnchorName = 'chuck' | 'bitTip' | 'contact' | 'collar' | 'grip' | 'battery' | 'bolt';

const ANCHOR: Record<DrillAnchorName, (spread: number) => Vec3> = {
  chuck: (sp) => ({x: 274 + SPREAD.chuck * sp, y: 0, z: 0}),
  bitTip: (sp) => ({x: 368 + SPREAD.bit * sp, y: 0, z: 0}),
  contact: (sp) => ({x: 368 + SPREAD.bit * sp, y: 0, z: 0}),
  collar: (sp) => ({x: 203 + SPREAD.collar * sp, y: 0, z: 66}),
  grip: () => ({x: -10, y: -240, z: 60}),
  battery: () => ({x: -10, y: -458, z: 97}),
  bolt: () => ({x: 398, y: 0, z: 0}),
};

/** Projected anchor, for glows and callouts that must sit on the model. */
export const drillAnchor = (
  name: DrillAnchorName,
  cam: Cam3,
  spread = 0,
): {x: number; y: number; s: number} => {
  const p = project(ANCHOR[name](spread), cam);
  return {x: p.x, y: p.y, s: p.s};
};

/**
 * Camera whose bit tip lands exactly on a screen point. Scenes that place the
 * drill against a fixed contact (`Scene 1`'s girder, `FinaleWide`'s bolt) use
 * this instead of hand-tuned `cx`/`cy`, so a change to `zoom` or `yaw` cannot
 * drift the tip off the target.
 */
export const drillCamAt = (
  frame: number,
  tip: {x: number; y: number},
  opts: DrillCamOpts = {},
  spread = 0,
): Cam3 => {
  const probe = drillCam(frame, {...opts, cx: 0, cy: 0});
  const p = drillAnchor('bitTip', probe, spread);
  return drillCam(frame, {...opts, cx: tip.x - p.x, cy: tip.y - p.y});
};

/* ------------------------------------------------------------------ */
/* Pure geometry                                                      */
/* ------------------------------------------------------------------ */

/** One paintable chunk: visible faces plus the material they are cut from. */
export type PartFaces = {mat: Material; base?: number; faces: Face[]};

/** Grip profile in the x-y plane, raked backwards under the body. */
const GRIP: ReadonlyArray<Vec2> = [
  {x: -30, y: -92},
  {x: 52, y: -92},
  {x: 30, y: -206},
  {x: 14, y: -356},
  {x: -92, y: -356},
  {x: -74, y: -230},
  {x: -40, y: -120},
];

/** Contoured trigger blade, in front of the grip. */
const TRIGGER: ReadonlyArray<Vec2> = [
  {x: 54, y: -112},
  {x: 86, y: -118},
  {x: 90, y: -162},
  {x: 82, y: -206},
  {x: 64, y: -234},
  {x: 54, y: -220},
  {x: 66, y: -182},
  {x: 64, y: -130},
];

const box = (c: Vec3, s: Vec3, mat: Material, cam: Cam3, base?: number): PartFaces => ({
  mat,
  base,
  faces: boxFaces(c, s, cam),
});

const prism = (
  c: Vec3,
  r: number,
  len: number,
  mat: Material,
  cam: Cam3,
  segs = 14,
  base?: number,
): PartFaces => ({mat, base, faces: prismFaces(c, r, len, 'x', segs, cam)});

export const housingParts = (cam: Cam3): PartFaces[] => [
  // Main gold shell plus lit crown and shaded chin bevels.
  box({x: -9.5, y: 0, z: 0}, {x: 105, y: 176, z: 146}, 'gold', cam, 2.6),
  box({x: -9.5, y: 80, z: 0}, {x: 96, y: 24, z: 136}, 'gold', cam, 2),
  box({x: -9.5, y: -82, z: 0}, {x: 96, y: 20, z: 136}, 'gold', cam, 2),
  // Sectioned rear casing: a separate dark cap, two seam rings.
  box({x: -88, y: 0, z: 0}, {x: 52, y: 150, z: 128}, 'steelDark', cam, 2.2),
  prism({x: -62, y: 0, z: 0}, 78, 6, 'steel', cam, 12),
  prism({x: -114, y: 0, z: 0}, 74, 5, 'navy', cam, 12),
  // Motor drum: dark barrel, two seams, red windings, copper ring, steel hub.
  prism({x: 80.5, y: 0, z: 0}, 82, 75, 'steelDark', cam, 14),
  prism({x: 62, y: 0, z: 0}, 84, 5, 'steel', cam, 14),
  prism({x: 100, y: 0, z: 0}, 84, 5, 'steel', cam, 14),
  prism({x: 114, y: 0, z: 0}, 64, 8, 'red', cam, 14),
  prism({x: 124, y: 0, z: 0}, 88, 12, 'copper', cam, 14),
  prism({x: 130, y: 0, z: 0}, 30, 8, 'steel', cam, 10),
];

export const gripParts = (cam: Cam3): PartFaces[] => [
  {mat: 'rubber', base: 2.6, faces: extrude(GRIP, 'z', -74, 74, cam)},
  // Gold collar where the grip meets the body.
  box({x: 8, y: -86, z: 0}, {x: 100, y: 22, z: 140}, 'gold', cam, 2),
  // Contoured red trigger.
  {mat: 'red', base: 2, faces: extrude(TRIGGER, 'z', -30, 30, cam)},
  // Grip ribs.
  ...[-46, -23, 0, 23, 46].map((dz) =>
    box({x: -28, y: -230, z: dz}, {x: 110, y: 7, z: 3}, 'rubber', cam, 1.3),
  ),
];

export const batteryParts = (cam: Cam3): PartFaces[] => [
  // Base plate under the grip.
  box({x: -10, y: -372, z: 0}, {x: 190, y: 36, z: 160}, 'gold', cam, 2.2),
  // Beveled pack: full body plus chamfer bands top and bottom.
  box({x: -10, y: -458, z: 0}, {x: 250, y: 116, z: 186}, 'navy', cam, 2.4),
  box({x: -10, y: -406, z: 0}, {x: 222, y: 16, z: 168}, 'steelDark', cam, 1.8),
  box({x: -10, y: -510, z: 0}, {x: 222, y: 14, z: 168}, 'navy', cam, 1.8),
  // 18V label on the front of the pack.
  box({x: -10, y: -452, z: 96}, {x: 146, y: 62, z: 8}, 'gold', cam, 1.6),
  // Release latch.
  box({x: 108, y: -372, z: 0}, {x: 26, y: 30, z: 36}, 'red', cam, 1.6),
];

/** The driver bit, tapering in five steps to a real point (298 -> 368). */
const BIT_STEPS = [
  {dx: 8, r: 13, len: 16},
  {dx: 22, r: 10, len: 12},
  {dx: 35, r: 7, len: 14},
  {dx: 49, r: 5, len: 14},
  {dx: 63, r: 2.5, len: 14},
] as const;

export const frontStackParts = (cam: Cam3, spread: number): PartFaces[] => {
  const coils = SPREAD.coils * spread;
  const collar = 203 + SPREAD.collar * spread;
  const plate = 250 + SPREAD.plate * spread;
  const chuck = 264 + SPREAD.chuck * spread;
  const bit = 298 + SPREAD.bit * spread;
  const parts: PartFaces[] = [];

  // Coils on the shaft between the drum and the collar.
  for (const [x, r] of [
    [132, 58],
    [152, 60],
    [172, 62],
  ] as const) {
    parts.push(prism({x: x + coils, y: 0, z: 0}, r, 8, 'steel', cam, 12));
  }

  // Thick gold torque collar, 50 long, 130 across.
  parts.push(prism({x: collar, y: 0, z: 0}, 65, 50, 'gold', cam, 12, 2.4));

  // Ring after the collar.
  parts.push(prism({x: collar + 31, y: 0, z: 0}, 56, 10, 'copper', cam, 12));

  // End plate with its copper ring.
  parts.push(prism({x: plate, y: 0, z: 0}, 54, 14, 'navy', cam, 14, 2.2));
  parts.push(prism({x: plate + 8, y: 0, z: 0}, 42, 6, 'copper', cam, 14));

  // Chuck: three stepped taper rings.
  for (const [dx, r] of [
    [0, 52],
    [14, 44],
    [26, 36],
  ] as const) {
    parts.push(prism({x: chuck + dx, y: 0, z: 0}, r, 12, 'steel', cam, 12));
  }

  // Three jaws, converging inward onto the bit.
  for (const deg of [90, 210, 330]) {
    const a = (deg * Math.PI) / 180;
    parts.push(prism({x: chuck + 32, y: Math.cos(a) * 26, z: Math.sin(a) * 26}, 8, 20, 'steel', cam, 7, 1.6));
    parts.push(prism({x: chuck + 46, y: Math.cos(a) * 16, z: Math.sin(a) * 16}, 7, 18, 'steel', cam, 7, 1.6));
  }

  // Tapered bit.
  for (const s of BIT_STEPS) {
    parts.push(prism({x: bit + s.dx, y: 0, z: 0}, s.r, s.len, 'steel', cam, 8, 1.5));
  }

  return parts;
};

/** Hex bolt with a flanged washer and helical threads, ahead of the bit. */
export const boltParts = (cam: Cam3): PartFaces[] => [
  prism({x: 372, y: 0, z: 0}, 22, 6, 'steel', cam, 14, 2),
  {mat: 'steel', base: 2, faces: extrude(hexProfile(18), 'x', 378, 398, cam)},
  prism({x: 400, y: 0, z: 0}, 11, 10, 'steel', cam, 10, 1.5),
  prism({x: 410, y: 0, z: 0}, 9, 10, 'steel', cam, 10, 1.5),
  prism({x: 420, y: 0, z: 0}, 7, 10, 'steel', cam, 10, 1.5),
];

/** Every part of the drill, in paint order (back to front). */
export const drillParts = (cam: Cam3, spread = 0, withBolt = false): PartFaces[] => [
  ...batteryParts(cam),
  ...gripParts(cam),
  ...housingParts(cam),
  ...frontStackParts(cam, spread),
  ...(withBolt ? boltParts(cam) : []),
];

/** Pixel extent of the whole model, for fitting it into a shot. */
export const drillBounds = (cam: Cam3, spread = 0, withBolt = false) =>
  boundsOf(drillParts(cam, spread, withBolt).flatMap((p) => p.faces));

/* ------------------------------------------------------------------ */
/* Painting                                                           */
/* ------------------------------------------------------------------ */

/** Paint visible faces of one part with its cel ramp. */
const Shell: React.FC<{faces: Face[]; mat: Material; base?: number}> = ({faces, mat, base = 2.4}) => (
  <g>
    {faces.map((f) => (
      <polygon
        key={f.key}
        points={f.points}
        fill={tone(mat, f.tone)}
        stroke={edge(mat, f.tone)}
        strokeWidth={Math.max(1, Math.round(base * f.s * 10) / 10)}
        strokeLinejoin="round"
      />
    ))}
  </g>
);

/** Text lying on a world surface, angled with it and snapped to the pixel grid. */
const SurfaceText: React.FC<{
  at: Vec3;
  text: string;
  size: number;
  fill: string;
  cam: Cam3;
  anchor?: 'start' | 'middle';
}> = ({at, text, size, fill, cam, anchor = 'start'}) => {
  const b = faceBasis(at, cam);
  const px = Math.max(6, Math.round(size * b.sx));
  return (
    <text
      x={b.x}
      y={b.y}
      transform={`rotate(${Math.round(b.angle)} ${b.x} ${b.y})`}
      textAnchor={anchor}
      fontFamily={FONT_SMALL}
      fontWeight={700}
      fontSize={px}
      fill={fill}
    >
      {text}
    </text>
  );
};

/** Lettering on the casing (no dark tag) and on the 18V pack. */
const Lettering: React.FC<{cam: Cam3; spread: number}> = ({cam, spread}) => {
  const collar = 203 + SPREAD.collar * spread;
  return (
    <g>
      <SurfaceText at={{x: -52, y: 34, z: 74}} text="ENGINEERED" size={14} fill={PAL.goldHi} cam={cam} />
      <SurfaceText at={{x: -52, y: 12, z: 74}} text="WITHIN 1" size={14} fill={PAL.goldHi} cam={cam} />
      <SurfaceText
        at={{x: -10, y: -478, z: 101}}
        text="18V"
        size={42}
        fill={PAL.ink}
        cam={cam}
        anchor="middle"
      />
      {[1, 2, 3, 4, 5, 6].map((v, i) => {
        const a = ((44 + i * 15) * Math.PI) / 180;
        return (
          <SurfaceText
            key={v}
            at={{x: collar, y: Math.cos(a) * 66, z: Math.sin(a) * 66}}
            text={String(v)}
            size={18}
            fill={PAL.ink}
            cam={cam}
            anchor="middle"
          />
        );
      })}
    </g>
  );
};

/* ------------------------------------------------------------------ */
/* The model                                                          */
/* ------------------------------------------------------------------ */

export type DrillModelProps = {
  frame: number;
  cam: Cam3;
  /** 1 = exploded ALL TOGETHER pose, 0 = seated. */
  spread?: number;
  withBolt?: boolean;
};

export const DrillModel: React.FC<DrillModelProps> = ({frame, cam, spread = 0, withBolt = false}) => {
  // A 1 px idle vibration at working speed, deterministic per frame.
  const idle = Math.round(Math.sin(frame * 1.7) * 0.5);
  return (
    <g transform={idle ? `translate(0 ${idle})` : undefined}>
      {drillParts(cam, spread, withBolt).map((p, i) => (
        <Shell key={i} faces={p.faces} mat={p.mat} base={p.base} />
      ))}
      <Lettering cam={cam} spread={spread} />
    </g>
  );
};
