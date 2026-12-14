import React from 'react';
import {C, M, Mat} from '../pixel/palette';
import {MapPt, pts} from '../pixel/iso';
import {Ink} from '../pixel/raster';
import {cube, flat, up} from '../pixel/Cpu';

/* ---- model, world units. Four-cylinder inline, cutaway: back wall, no front wall. ---- */
export const ZC = 1.2; // crank axis height
const R = 0.55; // crank throw
const LR = 2.1; // rod length
export const CX = [-2.4, -0.8, 0.8, 2.4]; // cylinder centres along x
export const FIRE_OFF = [0, 540, 180, 360]; // cycle angle at which each cylinder fires (order 1-3-4-2)
const WALL_Z0 = 1.7;
const WALL_Z1 = 5.4;
export const HEAD_Z = 5.4;
export const CAM_Z = 6.55; // camshaft axis (above head top 6.1)
export const INJ_Z = 6.2; // injector body base
export const CHAIN_X = -3.85; // timing chain end face (outside the block so it reads)
export const FAN_X = -4.15; // cooling fan / pulley end
export const MANI_Y = 1.5; // exhaust manifold offset in +y
export const COLLECTOR = {x: 2.4, y: 1.6, z: 4.6}; // exhaust manifold collector (smoke/shimmer anchor)
export const TURBO = {x: 3.0, y: 1.9, z: 1.5, r: 0.42}; // turbo centre + housing radius

const shade = (hex: string, k: number) => {
  const c = (i: number) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) * k)));
  return '#' + [0, 1, 2].map((i) => c(i).toString(16).padStart(2, '0')).join('');
};
const mix = (a: string, b: string, t: number) => {
  const c = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(c(a, i) + (c(b, i) - c(a, i)) * t).toString(16).padStart(2, '0')).join('');
};
const ramp = (hex: string): Mat => ({
  hi: shade(hex, 1.3),
  top: hex,
  right: shade(hex, 0.7),
  left: shade(hex, 0.5),
  line: shade(hex, 0.2),
});

/** Gas keeps its stroke colour on the lit faces; only the edge and base are shaded. */
const gasRamp = (hex: string): Mat => ({
  hi: mix(hex, '#ffffff', 0.5),
  top: hex,
  right: shade(hex, 0.86),
  left: shade(hex, 0.72),
  line: shade(hex, 0.34),
});

const IRON: Mat = {hi: '#9aa6b5', top: '#6b7686', right: '#454e5c', left: '#2e3540', line: '#0c0f14'};
const CAST: Mat = {hi: '#6f82a0', top: '#4b586c', right: '#343e4e', left: '#232a36', line: '#07090c'};
/** Back-wall tones the casting fades into when the lens pushes in. */
const CAST_DEEP: Mat = {hi: '#28313f', top: '#1c222b', right: '#12161c', left: '#0c0f14', line: '#020304'};
const STEEL = M.lid;
const BRASS = M.gold;
// Aluminium cooling fins.
const FINS: Mat = {hi: '#cdd6df', top: '#9aa6b2', right: '#6a727d', left: '#484f59', line: '#12161b'};
// Dark plastic / steel fan.
const FAN: Mat = {hi: '#3a4250', top: '#262c36', right: '#1a1f27', left: '#11151b', line: '#05070a'};
// Hot exhaust iron: base cast, ramps toward dull red as it nears the turbo.
const HOT = (t: number): Mat => ({
  hi: mix('#6f82a0', '#d6402a', t),
  top: mix('#4b586c', '#9e2a1c', t),
  right: mix('#343e4e', '#6e1c12', t),
  left: mix('#232a36', '#4a130c', t),
  line: '#07090c',
});

const rad = (d: number) => (d * Math.PI) / 180;
const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Crank geometry for crank angle th (deg, 0 = piston at top). */
const geo = (th: number) => {
  const py = R * Math.sin(rad(th));
  const pz = ZC + R * Math.cos(rad(th));
  return {py, pz, pin: pz + Math.sqrt(LR * LR - py * py)};
};

export type CylState = {
  /** angle inside this cylinder's 720 deg cycle, 0 = ignition at top dead centre */
  a: number;
  stroke: 'POWER' | 'EXHAUST' | 'INTAKE' | 'COMPRESS';
};
export const cylState = (psi: number, i: number): CylState => {
  const a = mod(psi - FIRE_OFF[i], 720);
  return {a, stroke: a < 180 ? 'POWER' : a < 360 ? 'EXHAUST' : a < 540 ? 'INTAKE' : 'COMPRESS'};
};

const FLAME = ['#fff6d8', '#ffd34e', '#ff8a2b', '#d6402a', '#7a2a22'];
const gasColor = (s: CylState): string => {
  const {a} = s;
  if (a < 180) {
    if (a < 14) return FLAME[0];
    const k = ((a - 14) / 166) * 3;
    const i = Math.min(2, Math.floor(k));
    return mix(FLAME[i + 1], FLAME[i + 2], k - i);
  }
  if (a < 360) return mix('#7d8794', '#1b222c', (a - 180) / 180);
  if (a < 540) return mix('#1b222c', '#5aa8d6', Math.min(1, (a - 360) / 60));
  return mix('#5aa8d6', '#2f6aa8', (a - 540) / 180);
};

/** Ring / toothed-gear polygon in the y-z plane at world x. */
const discPts = (x: number, r: number, ang: number, teeth: number, map: MapPt) => {
  const list: [number, number, number][] = [];
  if (teeth === 0) {
    for (let k = 0; k < 32; k++) {
      const t = rad(ang + (k * 360) / 32);
      list.push([x, r * Math.cos(t), ZC + r * Math.sin(t)]);
    }
  } else {
    const step = 360 / teeth;
    for (let k = 0; k < teeth; k++) {
      const a0 = ang + k * step;
      [[0, 0], [0.2, 1], [0.8, 1], [1, 0]].forEach(([f, h]) => {
        const t = rad(a0 + f * step);
        const rr = r + h * 0.16;
        list.push([x, rr * Math.cos(t), ZC + rr * Math.sin(t)]);
      });
    }
  }
  return pts(list, map);
};

/** Polygon in the y-z plane at an arbitrary world x and centre z. */
const discPtsZ = (x: number, cy: number, cz: number, r: number, ang: number, map: MapPt) => {
  const list: [number, number, number][] = [];
  for (let k = 0; k < 24; k++) {
    const t = rad(ang + (k * 360) / 24);
    list.push([x, cy + r * Math.cos(t), cz + r * Math.sin(t)]);
  }
  return pts(list, map);
};

/**
 * A rod / web as a solid plate. Its width is in world units, so the camera
 * zoom scales it like every other part; no screen-pixel offsets.
 */
const plate = (
  ink: Ink,
  map: MapPt,
  a: [number, number, number],
  b: [number, number, number],
  w: number,
  m: Mat,
) => {
  const [ax, ay, az] = a;
  const [bx, by, bz] = b;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.hypot(dy, dz) || 1;
  const oy = (-dz / len) * (w / 2);
  const oz = (dy / len) * (w / 2);
  const quad = pts(
    [
      [ax, ay + oy, az + oz],
      [bx, by + oy, bz + oz],
      [bx, by - oy, bz - oz],
      [ax, ay - oy, az - oz],
    ],
    map,
  );
  ink.poly(quad, m.top);
  ink.line(quad, m.line, true);
  ink.line(
    pts(
      [
        [ax, ay + oy * 0.55, az + oz * 0.55],
        [bx, by + oy * 0.55, bz + oz * 0.55],
      ],
      map,
    ),
    m.hi,
  );
};

/** Pipe run as a world-width plate, so it scales with the lens like the rods. */
const pipe = (ink: Ink, map: MapPt, a: [number, number, number], b: [number, number, number], hex: string, w = 0.18) =>
  plate(ink, map, a, b, w, ramp(hex));

export const Engine: React.FC<{psi: number; frame: number; map: MapPt; zoom: number}> = ({psi, frame, map, zoom}) => {
  const ink = new Ink();
  /* The back wall falls into shadow as the lens pushes in, as the board does in Episode 1. */
  const depth = Math.min(1, Math.max(0, (zoom - 5.4) / 6));
  const wall: Mat = {
    hi: mix(CAST.hi, CAST_DEEP.hi, depth),
    top: mix(CAST.top, CAST_DEEP.top, depth),
    right: mix(CAST.right, CAST_DEEP.right, depth),
    left: mix(CAST.left, CAST_DEEP.left, depth),
    line: mix(CAST.line, CAST_DEEP.line, depth),
  };
  const P = (x: number, y: number, z: number) => pts([[x, y, z]], map)[0];

  /* floor grid */
  const FL = 9;
  for (let g = -FL; g <= FL; g += 1.5) {
    ink.line([P(g, -FL, 0), P(g, FL, 0)], '#121b28');
    ink.line([P(-FL, g, 0), P(FL, g, 0)], '#121b28');
  }

  /* ---- far end first: timing chain + sprockets + fan (so cylinders paint over) ---- */
  const cAng = -psi; // crank spin
  const camAng = -psi / 2; // cam spins at half crank (4-stroke)
  const cs = discPtsZ(CHAIN_X, 0, ZC, 0.32, cAng, map);
  ink.poly(cs, IRON.top);
  ink.line(cs, IRON.line, true);
  const ms = discPtsZ(CHAIN_X, 0, CAM_Z, 0.42, camAng, map);
  ink.poly(ms, STEEL.top);
  ink.line(ms, STEEL.line, true);
  const mkAng = rad(camAng);
  ink.rect(
    P(CHAIN_X, 0.36 * Math.cos(mkAng), CAM_Z + 0.36 * Math.sin(mkAng)).x - 3,
    P(CHAIN_X, 0, CAM_Z).y - 3,
    6,
    6,
    C.white,
  );
  pipe(ink, map, [CHAIN_X, -0.18, ZC + 0.32], [CHAIN_X, -0.18, CAM_Z - 0.42], STEEL.top, 0.1);
  pipe(ink, map, [CHAIN_X, 0.18, ZC + 0.32], [CHAIN_X, 0.18, CAM_Z - 0.42], STEEL.top, 0.1);
  // rungs so the two runs read as a chain, not a slab
  for (let z = ZC + 0.32; z < CAM_Z - 0.42; z += 0.12) {
    ink.line([P(CHAIN_X, -0.18, z), P(CHAIN_X, 0.18, z)], IRON.line);
  }
  cube(ink, map, CHAIN_X - 0.5, -0.18, ZC + 0.1, 0.5, 0.36, 0.3, CAST, {shade: false, rim: false}); // tensioner

  // cooling fan at the pulley end (spins ~1.2x crank)
  const fanAng = -psi * 1.2;
  cube(ink, map, FAN_X - 0.06, -1.45, ZC - 0.25, 0.12, 0.5, 0.5, FAN, {shade: false}); // hub
  const hub = P(FAN_X, -1.3, ZC);
  for (let b = 0; b < 6; b++) {
    const a = rad(fanAng + b * 60);
    const tip = P(FAN_X, -1.3 + 0.75 * Math.cos(a), ZC + 0.75 * Math.sin(a));
    ink.line([hub, tip], FAN.top);
    ink.line([{x: hub.x, y: hub.y + 2}, {x: tip.x, y: tip.y + 2}], FAN.right);
  }
  ink.line(discPtsZ(FAN_X, -1.3, ZC, 0.78, fanAng, map), FAN.line, true);

  /* ---- block + back wall ---- */
  cube(ink, map, -3.7, -1.3, 0, 7.4, 2.6, 0.5, CAST, {outline: true});
  cube(ink, map, -3.28, -0.95, WALL_Z0, 6.56, 0.15, WALL_Z1 - WALL_Z0, wall, {shade: false});

  /* cooling fins on the block front face (-y), drawn after the base so they sit proud */
  for (let fx = -3.35; fx <= 3.35; fx += 0.32) {
    cube(ink, map, fx - 0.04, -1.62, 0.55, 0.08, 0.34, WALL_Z0 - 0.55, FINS, {shade: false, rim: false});
  }

  /* crank main journal */
  cube(ink, map, -3.7, -0.14, ZC - 0.14, 7.65, 0.28, 0.28, STEEL, {shade: false});

  for (let j = 0; j < 5; j++) {
    const wx = -3.2 + 1.6 * j;
    cube(ink, map, wx - 0.08, -0.8, WALL_Z0, 0.16, 0.35, WALL_Z1 - WALL_Z0, CAST, {shade: false});
    if (j === 4) break;
    const i = j;
    const cx = CX[i];
    const s = cylState(psi, i);
    const g = geo(s.a % 360);

    /* crank web and rod, body width carried in world units */
    plate(ink, map, [cx, 0, ZC], [cx, g.py, g.pz], 0.5, IRON);
    plate(ink, map, [cx, 0, g.pin], [cx, g.py, g.pz], 0.34, STEEL);
    cube(ink, map, cx - 0.16, g.py - 0.16, g.pz - 0.16, 0.32, 0.32, 0.32, BRASS, {shade: false});
    /* piston */
    cube(ink, map, cx - 0.65, -0.65, g.pin - 0.1, 1.3, 1.3, 0.7, STEEL);
    ink.line([P(cx - 0.65, 0.65, g.pin + 0.42), P(cx + 0.65, 0.65, g.pin + 0.42)], STEEL.line);
    ink.line([P(cx - 0.65, 0.65, g.pin + 0.52), P(cx + 0.65, 0.65, g.pin + 0.52)], STEEL.line);

    /* gas: its colour is the stroke; outlined and based like the solid parts */
    const top = g.pin + 0.6;
    const gh = HEAD_Z - top;
    if (gh > 0.02) {
      const gm = gasRamp(gasColor(s));
      cube(ink, map, cx - 0.72, -0.7, top, 1.44, 1.4, gh, gm);
      if (s.a < 90) {
        const core = gasRamp(mix(FLAME[0], FLAME[1], s.a / 90));
        cube(ink, map, cx - 0.4, -0.45, top + 0.1, 0.8, 0.9, Math.max(0.05, gh - 0.2), core, {shade: false});
      }
    }

    /* liner: front corner posts and sill as small solid cubes */
    [-0.72, 0.72].forEach((dx) =>
      cube(ink, map, cx + dx - 0.08, 0.62, WALL_Z0, 0.16, 0.16, WALL_Z1 - WALL_Z0, STEEL, {shade: false}),
    );
    cube(ink, map, cx - 0.72, 0.62, WALL_Z0, 1.44, 0.16, 0.16, STEEL, {shade: false});

    /* valves: intake opens 360-540, exhaust 180-360 */
    const inL = s.a >= 360 && s.a < 540 ? 0.32 * Math.sin(rad(((s.a - 360) / 180) * 180)) : 0;
    const exL = s.a >= 180 && s.a < 360 ? 0.32 * Math.sin(rad(((s.a - 180) / 180) * 180)) : 0;
    [[-0.32, inL], [0.32, exL]].forEach(([dx, lift]) => {
      cube(ink, map, cx + dx - 0.04, -0.04, HEAD_Z - lift - 0.3, 0.08, 0.08, 0.3 + lift, STEEL, {outline: false, shade: false});
      cube(ink, map, cx + dx - 0.16, -0.16, HEAD_Z - lift - 0.3, 0.32, 0.32, 0.08, BRASS, {outline: false, shade: false});
    });

    /* spark: a few degrees before top dead centre */
    if (s.a >= 712 || s.a < 4) {
      const sp = ramp('#ffffff');
      cube(ink, map, cx - 0.16, -0.16, HEAD_Z - 0.5, 0.32, 0.32, 0.32, sp, {outline: false, shade: false});
      flat(ink, map, cx - 0.45, -0.04, HEAD_Z - 0.34, 0.9, 0.08, '#ffe066');
      flat(ink, map, cx - 0.04, -0.45, HEAD_Z - 0.34, 0.08, 0.9, '#ffe066');
    }
  }

  /* head + plugs */
  cube(ink, map, -3.4, -1.0, HEAD_Z, 6.8, 2.0, 0.7, CAST);
  CX.forEach((cx) => {
    cube(ink, map, cx - 0.12, -0.12, HEAD_Z + 0.7, 0.24, 0.24, 0.6, STEEL, {shade: false});
    cube(ink, map, cx - 0.07, -0.07, HEAD_Z + 1.3, 0.14, 0.14, 0.25, BRASS, {shade: false});
  });

  /* ---- camshaft + lobes (SOHC, spins at half crank). Lobes over each valve. ---- */
  cube(ink, map, -3.45, -0.1, CAM_Z - 0.1, 6.9, 0.2, 0.2, STEEL, {shade: false, rim: false});
  CX.forEach((cx) => {
    [-0.32, 0.32].forEach((dx) => {
      const lobe = discPtsZ(cx + dx, 0, CAM_Z, 0.16, camAng + (dx < 0 ? 90 : 270), map);
      ink.poly(lobe, STEEL.hi);
      ink.line(lobe, STEEL.line, true);
    });
  });

  /* ---- fuel injectors (DI, above intake side) + spray during intake stroke ---- */
  CX.forEach((cx, i) => {
    cube(ink, map, cx - 0.32 - 0.11, -0.7, INJ_Z, 0.22, 0.22, 0.9, STEEL, {shade: false});
    cube(ink, map, cx - 0.32 - 0.16, -0.75, INJ_Z + 0.85, 0.32, 0.32, 0.18, BRASS, {shade: false});
    const s = cylState(psi, i);
    if (s.a >= 360 && s.a < 540) {
      const p = (s.a - 360) / 180;
      for (let d = 0; d < 5; d++) {
        const tt = mod(p + d / 5, 1);
        const dy = -0.5 + tt * 0.5;
        const dz = INJ_Z - tt * 0.5;
        const sz = 0.09;
        flat(ink, map, cx - 0.32 - sz / 2, dy - sz / 2, dz, sz, sz, '#7fc4ef');
      }
    }
  });

  /* ---- exhaust manifold: 4 pipes merging to the turbo. Hotter toward the turbo. ---- */
  const collector = {x: 2.4, y: MANI_Y + 0.1, z: 4.6};
  CX.forEach((cx, i) => {
    const t = i / 3; // 0 at cyl1 (cold end) -> 1 at cyl4 (turbo end)
    const m = HOT(0.15 + t * 0.5);
    const exPort: [number, number, number] = [cx + 0.32, 0.5, HEAD_Z - 0.2];
    const elbow: [number, number, number] = [cx + 0.32, MANI_Y - 0.2, 5.2];
    pipe(ink, map, exPort, elbow, m.right);
    pipe(ink, map, elbow, [collector.x + (i - 1.5) * 0.25, collector.y, collector.z], m.right);
  });
  // collector + glow
  cube(ink, map, collector.x - 0.3, collector.y - 0.3, collector.z - 0.3, 0.6, 0.6, 0.6, HOT(0.7), {shade: false});
  // downpipe to turbo turbine inlet
  pipe(ink, map, [collector.x, collector.y, collector.z - 0.6], [TURBO.x, TURBO.y, TURBO.z + 0.4], HOT(0.85).right);

  /* ---- turbocharger: turbine (hot) + compressor (cold), spinning fast ---- */
  const turbAng = -psi * 3;
  cube(ink, map, TURBO.x - 0.2, TURBO.y - 0.2, TURBO.z - 0.2, 0.4, 0.4, 0.4, HOT(0.6), {shade: false});
  const tw = discPtsZ(TURBO.x, TURBO.y, TURBO.z, TURBO.r, turbAng, map);
  ink.poly(tw, HOT(0.5).top);
  ink.line(tw, HOT(0.5).line, true);
  cube(ink, map, TURBO.x + 0.5 - 0.2, TURBO.y - 0.2, TURBO.z - 0.2, 0.4, 0.4, 0.4, FINS, {shade: false});
  const cw = discPtsZ(TURBO.x + 0.5, TURBO.y, TURBO.z, TURBO.r, turbAng, map);
  ink.poly(cw, FINS.top);
  ink.line(cw, FINS.line, true);
  for (let b = 0; b < 5; b++) {
    const a = rad(turbAng + b * 72);
    ink.line(
      [P(TURBO.x + 0.5, TURBO.y, TURBO.z), P(TURBO.x + 0.5, TURBO.y + TURBO.r * Math.cos(a), TURBO.z + TURBO.r * Math.sin(a))],
      FINS.hi,
    );
  }
  // boost pipe from compressor up to intake manifold
  pipe(ink, map, [TURBO.x + 0.5, TURBO.y, TURBO.z + 0.4], [TURBO.x + 0.5, MANI_Y - 0.3, 4.8], FINS.right, 0.2);
  pipe(ink, map, [TURBO.x + 0.5, MANI_Y - 0.3, 4.8], [-1.0, MANI_Y - 0.3, 4.8], FINS.right, 0.2);

  /* flywheel, full crank speed, with timing mark */
  {
    const ang = -psi;
    const back = discPts(3.95, 1.1, ang, 0, map);
    ink.poly(back, IRON.left);
    ink.line(back, IRON.line, true);
    const front = discPts(4.2, 1.1, ang, 0, map);
    ink.poly(front, IRON.top);
    ink.line(front, IRON.line, true);
    ink.line(front.map((p) => up(p)), IRON.hi);
    for (let k = 0; k < 5; k++) {
      const t = rad(ang + k * 72);
      const c0 = P(4.2, 0, ZC);
      const c1 = P(4.2, 0.85 * Math.cos(t), ZC + 0.85 * Math.sin(t));
      ink.line([c0, c1], IRON.line);
      ink.line([{x: c0.x, y: c0.y + 2}, {x: c1.x, y: c1.y + 2}], IRON.line);
    }
    const mk = rad(ang);
    const m0 = P(4.22, 0.9 * Math.cos(mk), ZC + 0.9 * Math.sin(mk));
    ink.rect(m0.x - 4, m0.y - 4, 8, 8, C.white);
    cube(ink, map, 4.2, -0.2, ZC - 0.2, 0.15, 0.4, 0.4, STEEL, {shade: false});
  }

  return <g>{ink.render()}</g>;
};
