import React from 'react';
import {C, M, Mat} from './palette';
import {boxPts, MapPt, Pt, pts, project, ringPts} from './iso';
import {ORIGIN} from './grid';
import {Ink} from './raster';

/* ---- model (world units) ------------------------------------------------ */
const BOARD = {s: 9, h: 1.2};
const PKG = {s: 5, h: 2.2, z: BOARD.h};
const LID = {s: 4.3, h: 0.25, z: PKG.z + PKG.h};
const DIE = {s: 2.3, h: 0.45, z: BOARD.h};
const CORE = {s: 2.05, h: 0.12, z: DIE.z + DIE.h};
export const CELL_Z = CORE.z + CORE.h;

export const CORES: [number, number][] = [
  [-2.15, -2.15],
  [0.1, -2.15],
  [-2.15, 0.1],
  [0.1, 0.1],
];
const PINS = Array.from({length: 9}, (_, i) => -4.4 + i * 1.1);
const CELL = 0.17;
const PITCH = 0.215;
const N = 9;

/** The one transistor the last stage zooms into: core 3, cell (4,4). */
export const FOCUS = {core: 3, i: 4, j: 4};
export const focusXY = () => ({
  x: CORES[FOCUS.core][0] + 0.06 + FOCUS.i * PITCH + CELL / 2,
  y: CORES[FOCUS.core][1] + 0.06 + FOCUS.j * PITCH + CELL / 2,
});
const FOCUS_HALF = 24;
export const focusOn = (frame: number) => Math.floor(frame / FOCUS_HALF) % 2 === 0;

/* ---- logic: every row is a shift register, bits slide one cell per tick ---- */
const SHIFT = 6;
const hash = (a: number, b: number) => {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};
const bit = (k: number, j: number, seed: number) => (hash(k + 1000, j * 31 + seed) & 7) < 3;

type CellState = {on: boolean; fresh: boolean};
const cellState = (i: number, j: number, ci: number, frame: number): CellState => {
  if (ci === FOCUS.core && i === FOCUS.i && j === FOCUS.j) {
    const on = focusOn(frame);
    return {on, fresh: frame % FOCUS_HALF < 3};
  }
  const s = Math.floor(frame / SHIFT);
  const on = bit(i - s, j, ci * 53);
  const prev = bit(i - s + 1, j, ci * 53);
  return {on, fresh: frame % SHIFT < 2 && on !== prev};
};

/* ---- drawing helpers ----------------------------------------------------- */
export const up = (p: Pt, n = 2): Pt => ({x: p.x, y: p.y - n});

function band(ink: Ink, a: Pt, b: Pt, t: number, fill: string) {
  ink.checker([a, b, up(b, t), up(a, t)], fill, 0);
}

type Opt = {outline?: boolean; rim?: boolean; shade?: boolean};

export function cube(
  ink: Ink,
  map: MapPt,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  m: Mat,
  o: Opt = {},
) {
  const {outline = true, rim = true, shade = true} = o;
  const f = boxPts(x, y, z, w, d, h, map);
  ink.poly(f.left, m.left);
  ink.poly(f.right, m.right);
  ink.poly(f.top, m.top);

  if (shade && f.right[0].y - f.right[3].y >= 16) {
    // contact-shadow dither along the bottom edge of both side faces
    band(ink, f.right[0], f.right[1], 6, m.left);
    band(ink, f.left[0], f.left[1], 6, m.line);
  }
  if (outline) {
    ink.line(f.top, m.line, true);
    ink.line(f.right, m.line, true);
    ink.line(f.left, m.line, true);
    if (rim) ink.line([up(f.top[3]), up(f.top[2]), up(f.top[1])], m.hi);
  }
}

export function flat(ink: Ink, map: MapPt, x: number, y: number, z: number, w: number, d: number, fill: string) {
  ink.poly(
    pts(
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z],
      ],
      map,
    ),
    fill,
  );
}

const path = (map: MapPt, list: [number, number, number][]) => pts(list, map);

/* ---- the machine ---------------------------------------------------------- */
const mixHex = (a: string, b: string, t: number) => {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('');
};
const PCB_DEEP: Mat = {hi: '#1d5a42', top: '#0f3a2a', right: '#0b2a1f', left: '#08201a', line: '#041410'};

export const Cpu: React.FC<{explode: number; frame: number; map: MapPt; zoom: number}> = ({
  explode,
  frame,
  map,
  zoom,
}) => {
  const ink = new Ink();
  // Lifted in world units and scaled by zoom, so the lid always clears the lens.
  const L = explode * 5 * zoom;
  const small = zoom < 2;
  const deep = zoom >= 12;
  const detail = zoom < 4; // board texture is clutter once we are inside the die

  const td = Math.min(1, Math.max(0, (zoom - 2.5) / 3));
  const pcb: Mat = {
    hi: mixHex(M.pcb.hi, PCB_DEEP.hi, td),
    top: mixHex(M.pcb.top, PCB_DEEP.top, td),
    right: mixHex(M.pcb.right, PCB_DEEP.right, td),
    left: mixHex(M.pcb.left, PCB_DEEP.left, td),
    line: mixHex(M.pcb.line, PCB_DEEP.line, td),
  };

  /* studio platform: staircase rings */
  const cy = ORIGIN.y + 6;
  ink.poly(ringPts(ORIGIN.x, cy, 300, 150, 96, map), '#080b10');
  ink.line(ringPts(ORIGIN.x, cy, 272, 136, 96, map), C.line, true);
  ink.line(ringPts(ORIGIN.x, cy, 205, 102, 96, map), '#141b26', true);

  /* board */
  cube(ink, map, -BOARD.s, -BOARD.s, 0, BOARD.s * 2, BOARD.s * 2, BOARD.h, pcb);

  const zt = BOARD.h;
  /* traces fan out from the pin rows, with 45-degree jogs */
  if (detail) PINS.forEach((t, k) => {
    const j = ((k % 3) - 1) * 0.55;
    const e = 7.2 + (k % 2) * 0.7;
    ink.line(path(map, [[t + 0.25, 5.6, zt], [t + 0.25, 6.3, zt], [t + 0.25 + j, 6.3 + Math.abs(j), zt], [t + 0.25 + j, e, zt]]), '#58c796');
    ink.line(path(map, [[t + 0.25, -5.6, zt], [t + 0.25, -6.3, zt], [t + 0.25 + j, -6.3 - Math.abs(j), zt], [t + 0.25 + j, -e, zt]]), '#1f7a56');
    ink.line(path(map, [[5.6, t + 0.25, zt], [6.3, t + 0.25, zt], [6.3 + Math.abs(j), t + 0.25 + j, zt], [e, t + 0.25 + j, zt]]), '#58c796');
    ink.line(path(map, [[-5.6, t + 0.25, zt], [-6.3, t + 0.25, zt], [-6.3 - Math.abs(j), t + 0.25 + j, zt], [-e, t + 0.25 + j, zt]]), '#1f7a56');
  });
  /* vias at the trace ends */
  if (detail) PINS.forEach((t, k) => {
    const e = 7.2 + (k % 2) * 0.7;
    const j = ((k % 3) - 1) * 0.55;
    [[t + 0.25 + j, e], [t + 0.25 + j, -e], [e, t + 0.25 + j], [-e, t + 0.25 + j]].forEach(([vx, vy]) =>
      flat(ink, map, vx - 0.15, vy - 0.15, zt, 0.3, 0.3, M.gold.top),
    );
  });

  /* LGA land grid under the package: the "1,700 contacts" you see once it lifts */
  for (let i = 0; detail && i < 17; i++) {
    for (let j = 0; j < 17; j++) {
      const px = -4.8 + i * 0.6;
      const py = -4.8 + j * 0.6;
      if (Math.abs(px) < 2.75 && Math.abs(py) < 2.75) continue;
      flat(ink, map, px, py, zt, 0.32, 0.32, M.gold.top);
    }
  }

  /* die + cores */
  cube(ink, map, -DIE.s, -DIE.s, DIE.z, DIE.s * 2, DIE.s * 2, DIE.h, M.die);
  flat(ink, map, -0.08, -2.15, CORE.z, 0.16, 4.3, '#46536a');
  flat(ink, map, -2.15, -0.08, CORE.z, 4.3, 0.16, '#46536a');
  CORES.forEach(([cx, cyy]) =>
    cube(ink, map, cx, cyy, CORE.z, CORE.s, CORE.s, CORE.h, M.core, {shade: false}),
  );

  /* cells / transistors, drawn back to front */
  CORES.forEach(([cx, cyy], ci) => {
    for (let s = 0; s <= 2 * (N - 1); s++) {
      for (let i = Math.max(0, s - (N - 1)); i <= Math.min(N - 1, s); i++) {
        const j = s - i;
        const x = cx + 0.06 + i * PITCH;
        const y = cyy + 0.06 + j * PITCH;
        const st = cellState(i, j, ci, frame);

        if (!deep) {
          flat(ink, map, x, y, CELL_Z, CELL, CELL, st.on ? (st.fresh ? '#d8fff0' : C.core) : C.coreOff);
          continue;
        }

        const z = CELL_Z;
        // wire into / out of this cell along the row, lit while it carries a 1
        flat(ink, map, x - (PITCH - CELL), y + 0.07, z, PITCH, 0.03, st.on ? C.accent2 : '#134036');
        flat(ink, map, x, y, z, CELL, CELL, '#0b2f27');
        const pad = st.on ? M.gold.hi : M.gold.top;
        flat(ink, map, x, y + 0.02, z, 0.045, 0.13, pad);
        flat(ink, map, x + 0.125, y + 0.02, z, 0.045, 0.13, pad);
        flat(ink, map, x + 0.045, y + 0.02, z, 0.08, 0.13, st.on ? C.core : '#0f3b30');
        cube(ink, map, x + 0.065, y - 0.01, z, 0.04, 0.19, 0.04, st.on ? M.gate : M.gateOff, {shade: false});
      }
    }
  });

  /* selection box on the focus transistor */
  if (deep) {
    const f = focusXY();
    const hx = 0.17;
    const box4 = pts(
      [
        [f.x - hx, f.y - hx, CELL_Z],
        [f.x + hx, f.y - hx, CELL_Z],
        [f.x + hx, f.y + hx, CELL_Z],
        [f.x - hx, f.y + hx, CELL_Z],
      ],
      map,
    );
    ink.line(box4, C.accent, true);
    ink.line(box4.map((q) => up(q)), C.accent, true);
  }

  /* package + pins float away when exploded */
  const o: Opt = {outline: !small, rim: !small, shade: !small};
  PINS.forEach((t) => {
    cube(ink, map, t, -5.35, 0.2 + L, 0.5, 0.55, 1.0, M.gold, o);
    cube(ink, map, t, 4.8, 0.2 + L, 0.5, 0.55, 1.0, M.gold, o);
    cube(ink, map, -5.35, t, 0.2 + L, 0.55, 0.5, 1.0, M.gold, o);
    cube(ink, map, 4.8, t, 0.2 + L, 0.55, 0.5, 1.0, M.gold, o);
  });
  cube(ink, map, -PKG.s, -PKG.s, PKG.z + L, PKG.s * 2, PKG.s * 2, PKG.h, M.pkg);
  cube(ink, map, -LID.s, -LID.s, LID.z + L, LID.s * 2, LID.s * 2, LID.h, M.lid);

  /* lid detail: inset bevel, engraved bars, pin-1 notch */
  const lz = LID.z + L + LID.h;
  const ins = 0.45;
  ink.line(path(map, [[-LID.s + ins, LID.s - ins, lz], [LID.s - ins, LID.s - ins, lz], [LID.s - ins, -LID.s + ins, lz]]), M.lid.right);
  ink.line(path(map, [[-LID.s + ins, LID.s - ins, lz], [-LID.s + ins, -LID.s + ins, lz], [LID.s - ins, -LID.s + ins, lz]]), M.lid.hi);
  flat(ink, map, -1.5, -0.9, lz, 3.0, 0.42, M.lid.right);
  flat(ink, map, -1.5, -0.1, lz, 2.1, 0.24, M.lid.left);
  flat(ink, map, -1.5, 0.32, lz, 2.7, 0.18, M.lid.left);
  flat(ink, map, -LID.s, -LID.s, lz, 0.7, 0.7, M.lid.line);

  return <g>{ink.render()}</g>;
};

export const projectFocus = () => {
  const f = focusXY();
  return project(f.x, f.y, CELL_Z);
};
