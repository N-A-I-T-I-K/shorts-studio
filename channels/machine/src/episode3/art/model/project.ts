/**
 * Scene-level 3D: a tiny perspective projector.
 *
 * Everything in Episode 3 is still SVG at 720x1280 — no WebGL, no three.js.
 * This module is the reason we can draw volumes anyway: it turns a world-space
 * point into a pixel position plus a depth scale, so a box, a ring or a
 * cylinder can be drawn as projected pixel polygons and then shaded with the
 * flat cel ramps in `materials.ts`.
 *
 * Conventions, chosen once so every scene agrees:
 *  - World is right-handed, +x right, +y up, +z toward the camera.
 *  - The camera sits on +z looking down -z, so a point at z = 0 is drawn at the
 *    composition's pixel scale (`zoom` px per world unit).
 *  - `s` is the depth scale relative to z = 0: a nearer point has s > 1.
 *    Multiply stroke widths and highlight sizes by it so near edges read
 *    heavier than far ones (the reference's outlines change weight with light).
 *  - Light is upper-left and slightly in front (`LIGHT`), matching the post
 *    rule "light from upper-left"; shading is quantised, never a gradient.
 */

export type Vec3 = {x: number; y: number; z: number};

export type Cam3 = {
  /** Rotation about the vertical axis, radians. 0 = straight on. */
  yaw: number;
  /** Rotation about the horizontal axis, radians. Positive = looking down. */
  pitch: number;
  /** Camera distance from the origin, in world units. */
  dist: number;
  /** Pixels per world unit at z = 0. */
  zoom: number;
  /** Screen position of the world origin. */
  cx: number;
  cy: number;
};

/** A projected point: pixel position, camera-space depth and depth scale. */
export type P2 = {x: number; y: number; z: number; s: number};

/** Unit vector from the origin toward the key light (upper-left, front). */
export const LIGHT: Vec3 = (() => {
  const v = {x: -0.46, y: 0.58, z: 0.67};
  const m = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
  return {x: v.x / m, y: v.y / m, z: v.z / m};
})();

const EPS = 1e-4;

export const dot = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;

export const cam3 = (
  yaw: number,
  pitch: number,
  zoom: number,
  dist = 1400,
  cx = 360,
  cy = 640,
): Cam3 => ({yaw, pitch, zoom, dist, cx, cy});

export const project = (p: Vec3, cam: Cam3): P2 => {
  const cyaw = Math.cos(cam.yaw);
  const syaw = Math.sin(cam.yaw);
  const x1 = p.x * cyaw - p.z * syaw;
  const z1 = p.x * syaw + p.z * cyaw;

  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const y2 = p.y * cp - z1 * sp;
  const z2 = p.y * sp + z1 * cp;

  const denom = Math.max(EPS, cam.dist - z2);
  const k = (cam.zoom * cam.dist) / denom;
  return {
    x: Math.round(cam.cx + x1 * k),
    y: Math.round(cam.cy - y2 * k),
    z: z2,
    s: k / cam.zoom,
  };
};

/** SVG `points` string for a projected polygon. */
export const points = (pts: ReadonlyArray<Vec3>, cam: Cam3): string =>
  pts.map((p) => {
    const q = project(p, cam);
    return `${q.x},${q.y}`;
  }).join(' ');

/** One visible face of a volume, ready to paint. */
export type Face = {
  /** Stable id (corner set), used only for React keys. */
  key: string;
  /** Projected polygon. */
  points: string;
  /** Distance from the camera; sort descending to paint far to near. */
  depth: number;
  /** Cel tone index, 0 = lit, `tones - 1` = deepest shade. */
  tone: number;
  /** Average depth scale of the face, for outline weight. */
  s: number;
};

const depthOf = (ps: ReadonlyArray<P2>): number => ps.reduce((a, p) => a + p.z, 0) / ps.length;
const scaleOf = (ps: ReadonlyArray<P2>): number => ps.reduce((a, p) => a + p.s, 0) / ps.length;

/**
 * Quantise a lambert term into `tones` steps. Flat cel bands, no gradient:
 * three tones plus ink is what the reference's metal actually shows.
 */
export const celTone = (normal: Vec3, tones = 4): number => {
  const lambert = Math.max(0, dot(normal, LIGHT));
  const step = Math.min(tones - 1, Math.floor(lambert * tones));
  // A back face that survives the cull is almost edge-on; keep it at the
  // deepest tone rather than wrapping to the lit one.
  return lambert <= 0 ? tones - 1 : step;
};

const sub = (a: Vec3, b: Vec3): Vec3 => ({x: a.x - b.x, y: a.y - b.y, z: a.z - b.z});
const cross = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});
const norm = (v: Vec3): Vec3 => {
  const m = Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z) || 1;
  return {x: v.x / m, y: v.y / m, z: v.z / m};
};

/**
 * Visible faces of an axis-aligned box, shaded and depth-sorted.
 *
 * `size` is the full width/height/depth. Faces are culled by their normal
 * against the camera, so a straight-on box shows one face and a 3/4 box shows
 * three — which is exactly the difference the reference has and our old
 * side-on diagrams did not.
 */
export const boxFaces = (
  centre: Vec3,
  size: Vec3,
  cam: Cam3,
  tones = 4,
): Face[] => {
  const hx = size.x / 2;
  const hy = size.y / 2;
  const hz = size.z / 2;
  const c: ReadonlyArray<Vec3> = [
    {x: centre.x - hx, y: centre.y - hy, z: centre.z - hz},
    {x: centre.x + hx, y: centre.y - hy, z: centre.z - hz},
    {x: centre.x + hx, y: centre.y + hy, z: centre.z - hz},
    {x: centre.x - hx, y: centre.y + hy, z: centre.z - hz},
    {x: centre.x - hx, y: centre.y - hy, z: centre.z + hz},
    {x: centre.x + hx, y: centre.y - hy, z: centre.z + hz},
    {x: centre.x + hx, y: centre.y + hy, z: centre.z + hz},
    {x: centre.x - hx, y: centre.y + hy, z: centre.z + hz},
  ];
  const quads: ReadonlyArray<{key: string; idx: number[]; normal: Vec3}> = [
    {key: 'z+', idx: [4, 5, 6, 7], normal: {x: 0, y: 0, z: 1}},
    {key: 'z-', idx: [1, 0, 3, 2], normal: {x: 0, y: 0, z: -1}},
    {key: 'x+', idx: [5, 1, 2, 6], normal: {x: 1, y: 0, z: 0}},
    {key: 'x-', idx: [0, 4, 7, 3], normal: {x: -1, y: 0, z: 0}},
    {key: 'y+', idx: [7, 6, 2, 3], normal: {x: 0, y: 1, z: 0}},
    {key: 'y-', idx: [0, 1, 5, 4], normal: {x: 0, y: -1, z: 0}},
  ];

  const out: Face[] = [];
  for (const q of quads) {
    const world = q.idx.map((i) => c[i]);
    const mid: Vec3 = {
      x: (world[0].x + world[2].x) / 2,
      y: (world[0].y + world[2].y) / 2,
      z: (world[0].z + world[2].z) / 2,
    };
    // Culling happens in camera space: the camera sits at (0,0,dist) *after*
    // the world is rotated, so the view vector is dist - R(mid), not R(dist).
    const n = rotateNormal(q.normal, cam);
    const midCam = rotateNormal(mid, cam);
    const toCam: Vec3 = {x: -midCam.x, y: -midCam.y, z: cam.dist - midCam.z};
    if (dot(n, toCam) <= 0) {
      continue;
    }
    const proj = world.map((p) => project(p, cam));
    out.push({
      key: q.key,
      points: proj.map((p) => `${p.x},${p.y}`).join(' '),
      depth: depthOf(proj),
      tone: celTone(q.normal, tones),
      s: scaleOf(proj),
    });
  }
  return out.sort((a, b) => a.depth - b.depth);
};

/** Rotate a world-space direction into camera space (no translation). */
export const rotateNormal = (v: Vec3, cam: Cam3): Vec3 => {
  const cyaw = Math.cos(cam.yaw);
  const syaw = Math.sin(cam.yaw);
  const x1 = v.x * cyaw - v.z * syaw;
  const z1 = v.x * syaw + v.z * cyaw;
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  return {
    x: x1,
    y: v.y * cp - z1 * sp,
    z: v.y * sp + z1 * cp,
  };
};

/**
 * Visible side faces plus the near cap of an n-sided prism (a cylinder, a
 * ring, a bolt shank). `axis` is the prism's long axis.
 */
export const prismFaces = (
  centre: Vec3,
  radius: number,
  length: number,
  axis: 'x' | 'y' | 'z',
  segments: number,
  cam: Cam3,
  tones = 4,
): Face[] => {
  const half = length / 2;
  const ring = (t: number): Vec3[] =>
    Array.from({length: segments}, (_, i) => {
      const a = (i / segments) * Math.PI * 2;
      const u = Math.cos(a) * radius;
      const v = Math.sin(a) * radius;
      if (axis === 'y') {
        return {x: centre.x + u, y: centre.y + t, z: centre.z + v};
      }
      if (axis === 'x') {
        return {x: centre.x + t, y: centre.y + u, z: centre.z + v};
      }
      return {x: centre.x + u, y: centre.y + v, z: centre.z + t};
    });

  const back = ring(-half);
  const front = ring(half);
  const out: Face[] = [];

  for (let i = 0; i < segments; i++) {
    const j = (i + 1) % segments;
    const a = back[i];
    const b = back[j];
    const c = front[j];
    const d = front[i];
    const n = norm(cross(sub(b, a), sub(d, a)));
    const mid: Vec3 = {
      x: (a.x + c.x) / 2,
      y: (a.y + c.y) / 2,
      z: (a.z + c.z) / 2,
    };
    const nc = rotateNormal(n, cam);
    const midCam = rotateNormal(mid, cam);
    const toCam: Vec3 = {x: -midCam.x, y: -midCam.y, z: cam.dist - midCam.z};
    if (dot(nc, toCam) <= 0) {
      continue;
    }
    const proj = [a, b, c, d].map((p) => project(p, cam));
    out.push({
      key: `side${i}`,
      points: proj.map((p) => `${p.x},${p.y}`).join(' '),
      depth: depthOf(proj),
      tone: celTone(n, tones),
      s: scaleOf(proj),
    });
  }

  const axisN: Vec3 = axis === 'x' ? {x: 1, y: 0, z: 0} : axis === 'y' ? {x: 0, y: 1, z: 0} : {x: 0, y: 0, z: 1};
  const midCam = rotateNormal(centre, cam);
  const toCam: Vec3 = {x: -midCam.x, y: -midCam.y, z: cam.dist - midCam.z};
  for (const sign of [1, -1]) {
    const capN: Vec3 = {x: axisN.x * sign, y: axisN.y * sign, z: axisN.z * sign};
    const nc = rotateNormal(capN, cam);
    if (dot(nc, toCam) <= 0) {
      continue;
    }
    const proj = ring(half * sign).map((p) => project(p, cam));
    out.push({
      key: 'cap',
      points: proj.map((p) => `${p.x},${p.y}`).join(' '),
      depth: depthOf(proj),
      tone: celTone(capN, tones),
      s: scaleOf(proj),
    });
    break;
  }

  return out.sort((a, b) => a.depth - b.depth);
};

/** Outline weight for a projected edge: near edges read heavier, never thin. */
export const outlineWidth = (p: P2, base = 3): number =>
  Math.max(1, Math.round(base * Math.min(1.8, Math.max(0.5, p.s))));

/* ------------------------------------------------------------------ */
/* World-space transforms                                              */
/* ------------------------------------------------------------------ */

/**
 * Rotate a point about a pivot. Angles are radians, right-handed: +z spins in
 * the x-y plane, +y tips the x-z plane, +x rolls the y-z plane.
 */
export const rotZ = (p: Vec3, pivot: Vec3, a: number): Vec3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const dx = p.x - pivot.x;
  const dy = p.y - pivot.y;
  return {x: pivot.x + dx * c - dy * s, y: pivot.y + dx * s + dy * c, z: p.z};
};

export const rotY = (p: Vec3, pivot: Vec3, a: number): Vec3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const dx = p.x - pivot.x;
  const dz = p.z - pivot.z;
  return {x: pivot.x + dx * c + dz * s, y: p.y, z: pivot.z - dx * s + dz * c};
};

export const rotX = (p: Vec3, pivot: Vec3, a: number): Vec3 => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const dy = p.y - pivot.y;
  const dz = p.z - pivot.z;
  return {x: p.x, y: pivot.y + dy * c - dz * s, z: pivot.z + dy * s + dz * c};
};

/* ------------------------------------------------------------------ */
/* 2D profiles and extrusion                                          */
/* ------------------------------------------------------------------ */

export type Vec2 = {x: number; y: number};

/** Rectangle centred on (cx, cy), counter-clockwise in the profile plane. */
export const rectProfile = (w: number, h: number, cx = 0, cy = 0): Vec2[] => [
  {x: cx - w / 2, y: cy - h / 2},
  {x: cx + w / 2, y: cy - h / 2},
  {x: cx + w / 2, y: cy + h / 2},
  {x: cx - w / 2, y: cy + h / 2},
];

/** Regular n-gon, first vertex on +u. */
export const circleProfile = (r: number, segments: number, cx = 0, cy = 0): Vec2[] =>
  Array.from({length: segments}, (_, i) => {
    const a = (i / segments) * Math.PI * 2;
    return {x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r};
  });

/** Flat-topped hexagon (a bolt head), first vertex on +u. */
export const hexProfile = (r: number, cx = 0, cy = 0): Vec2[] =>
  Array.from({length: 6}, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    return {x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r};
  });

/** Outward axis and the two profile basis vectors for an extrusion axis. */
const axisBasis = (axis: 'x' | 'y' | 'z'): {u: Vec3; v: Vec3; w: Vec3} => {
  if (axis === 'x') {
    // u x v = y x z = +x
    return {u: {x: 0, y: 1, z: 0}, v: {x: 0, y: 0, z: 1}, w: {x: 1, y: 0, z: 0}};
  }
  if (axis === 'y') {
    // u x v = z x x = +y
    return {u: {x: 0, y: 0, z: 1}, v: {x: 1, y: 0, z: 0}, w: {x: 0, y: 1, z: 0}};
  }
  // u x v = x x y = +z
  return {u: {x: 1, y: 0, z: 0}, v: {x: 0, y: 1, z: 0}, w: {x: 0, y: 0, z: 1}};
};

/**
 * Extrude a closed 2D profile along an axis (`from` -> `to`, in world units on
 * that axis), culled and shaded like the boxes.
 *
 * The profile is auto-oriented, so a scene can list outline points in either
 * winding order and still get outward normals. Convex profiles only — the
 * sides are drawn as one quad per edge, which is exactly the flat-shaded look
 * of the cel reference.
 */
export const extrude = (
  profile: ReadonlyArray<Vec2>,
  axis: 'x' | 'y' | 'z',
  from: number,
  to: number,
  cam: Cam3,
  tones = 4,
): Face[] => {
  // Signed area fixes the winding: positive = counter-clockwise.
  let area = 0;
  for (let i = 0; i < profile.length; i++) {
    const a = profile[i];
    const b = profile[(i + 1) % profile.length];
    area += a.x * b.y - b.x * a.y;
  }
  const prof = area < 0 ? [...profile].reverse() : profile;

  const {u, v, w} = axisBasis(axis);
  const t0 = Math.min(from, to);
  const t1 = Math.max(from, to);
  const at = (p: Vec2, t: number): Vec3 => ({
    x: u.x * p.x + v.x * p.y + w.x * t,
    y: u.y * p.x + v.y * p.y + w.y * t,
    z: u.z * p.x + v.z * p.y + w.z * t,
  });

  const visible = (n: Vec3, mid: Vec3): boolean => {
    const nc = rotateNormal(n, cam);
    const midCam = rotateNormal(mid, cam);
    return dot(nc, {x: -midCam.x, y: -midCam.y, z: cam.dist - midCam.z}) > 0;
  };

  const out: Face[] = [];

  for (let i = 0; i < prof.length; i++) {
    const a = prof[i];
    const b = prof[(i + 1) % prof.length];
    const wa = at(a, t0);
    const wb = at(b, t0);
    const edge = sub(wb, wa);
    if (Math.abs(edge.x) + Math.abs(edge.y) + Math.abs(edge.z) < 1e-6) {
      continue;
    }
    const n = norm(cross(edge, w));
    const quad = [wa, wb, at(b, t1), at(a, t1)];
    const mid: Vec3 = {
      x: (quad[0].x + quad[2].x) / 2,
      y: (quad[0].y + quad[2].y) / 2,
      z: (quad[0].z + quad[2].z) / 2,
    };
    if (!visible(n, mid)) {
      continue;
    }
    const proj = quad.map((p) => project(p, cam));
    out.push({
      key: `side${i}`,
      points: proj.map((p) => `${p.x},${p.y}`).join(' '),
      depth: depthOf(proj),
      tone: celTone(n, tones),
      s: scaleOf(proj),
    });
  }

  for (const [t, sign] of [
    [t1, 1],
    [t0, -1],
  ] as const) {
    const n: Vec3 = {x: w.x * sign, y: w.y * sign, z: w.z * sign};
    const capMid: Vec3 = {x: w.x * t, y: w.y * t, z: w.z * t};
    if (!visible(n, capMid)) {
      continue;
    }
    const proj = prof.map((p) => project(at(p, t), cam));
    out.push({
      key: sign > 0 ? 'cap+' : 'cap-',
      points: proj.map((p) => `${p.x},${p.y}`).join(' '),
      depth: depthOf(proj),
      tone: celTone(n, tones),
      s: scaleOf(proj),
    });
  }

  return out.sort((a, b) => a.depth - b.depth);
};

/**
 * Screen-space placement for text painted on a world surface: the projected
 * origin, the on-screen angle of the surface's +x axis and how many pixels one
 * world unit covers. Snapping the font size through this keeps the lettering
 * on the same pixel grid as the polygons.
 */
export const faceBasis = (
  origin: Vec3,
  cam: Cam3,
): {x: number; y: number; s: number; angle: number; sx: number; sy: number} => {
  const o = project(origin, cam);
  const px = project({x: origin.x + 1, y: origin.y, z: origin.z}, cam);
  const py = project({x: origin.x, y: origin.y + 1, z: origin.z}, cam);
  return {
    x: o.x,
    y: o.y,
    s: o.s,
    angle: (Math.atan2(px.y - o.y, px.x - o.x) * 180) / Math.PI,
    sx: Math.hypot(px.x - o.x, px.y - o.y),
    sy: Math.hypot(py.x - o.x, py.y - o.y),
  };
};

/** Pixel bounding box of a set of faces, for tests and fit checks. */
export const boundsOf = (
  faces: ReadonlyArray<Face>,
): {minX: number; minY: number; maxX: number; maxY: number} => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const f of faces) {
    for (const pair of f.points.split(' ')) {
      const [x, y] = pair.split(',').map(Number);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  return {minX, minY, maxX, maxY};
};
