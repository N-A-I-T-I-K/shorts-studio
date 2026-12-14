import * as THREE from 'three';

/**
 * Geometry for the Scene 2 proof of concept. Everything is built once and
 * reused: the 3D motor is lit volumes (rounded housings, rings, blocks), not a
 * stack of flat cards.
 */

/** Dead-cheap clamp for the bevel so a tiny box never inverts its own edges. */
const clampBevel = (bevel: number, d: number, r: number): number =>
  Math.max(0, Math.min(bevel, d * 0.2, r * 0.4));

/**
 * Rounded rectangle in the XY plane, extruded along Z and centred on the
 * origin. This is the workhorse: housing, coils, magnet blocks, shoes.
 */
export const roundedBox = (
  w: number,
  h: number,
  d: number,
  r: number,
  bevel = 0.02,
): THREE.ExtrudeGeometry => {
  const radius = Math.max(0.002, Math.min(r, w / 2 - 0.002, h / 2 - 0.002));
  const x = -w / 2;
  const y = -h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + w - radius, y);
  shape.absarc(x + w - radius, y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - radius);
  shape.absarc(x + w - radius, y + h - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(x + radius, y + h);
  shape.absarc(x + radius, y + h - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);

  const b = clampBevel(bevel, d, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.002, d - b * 2),
    bevelEnabled: b > 0.001,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 5,
    steps: 1,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
};

/**
 * Rounded rectangle with a circular bore, extruded along Z. The housing uses
 * this so the yellow front face is genuinely open: a solid slab would sit in
 * front of the cavity and hide the rotor and coils.
 */
export const roundedPanel = (
  w: number,
  h: number,
  d: number,
  r: number,
  bore: number,
  boreY = 0,
  bevel = 0.02,
): THREE.ExtrudeGeometry => {
  const radius = Math.max(0.002, Math.min(r, w / 2 - 0.002, h / 2 - 0.002));
  const x = -w / 2;
  const y = -h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + w - radius, y);
  shape.absarc(x + w - radius, y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x + w, y + h - radius);
  shape.absarc(x + w - radius, y + h - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(x + radius, y + h);
  shape.absarc(x + radius, y + h - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
  const hole = new THREE.Path();
  hole.absarc(0, boreY, bore, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const b = clampBevel(bevel, d, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.002, d - b * 2),
    bevelEnabled: b > 0.001,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 8,
    steps: 1,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
};

/** Flat annulus with thickness: the steel lip around the motor window. */
export const roundedRing = (
  outer: number,
  inner: number,
  d: number,
  bevel = 0.015,
): THREE.ExtrudeGeometry => {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outer, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, inner, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const b = clampBevel(bevel, d, (outer - inner) * 0.4);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.002, d - b * 2),
    bevelEnabled: b > 0.001,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 32,
    steps: 1,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
};

/** Open cylinder, axis along Z once the mesh rotates by PI/2 on X. */
export const tube = (radius: number, length: number, segments = 40): THREE.CylinderGeometry =>
  new THREE.CylinderGeometry(radius, radius, length, segments, 1, true);

/** Capped cylinder: shaft hub, cavity back plate. */
export const disc = (radius: number, length: number, segments = 32): THREE.CylinderGeometry =>
  new THREE.CylinderGeometry(radius, radius, length, segments, 1, false);
