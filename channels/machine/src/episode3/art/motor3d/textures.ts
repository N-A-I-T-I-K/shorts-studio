import * as THREE from 'three';

/**
 * Procedural textures only: no canvas, no DOM, so the module is safe to import
 * in Node during bundling and identical on every CI run.
 */

/** 3-tone cel ramp. The nearest filter keeps the bands hard. */
const ramp = (levels: number[]): THREE.DataTexture => {
  const tex = new THREE.DataTexture(
    new Uint8Array(levels),
    levels.length,
    1,
    THREE.RedFormat,
    THREE.UnsignedByteType,
  );
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  // 3-byte rows would otherwise be rejected by the default 4-byte unpack
  // alignment when the data is uploaded.
  tex.unpackAlignment = 1;
  tex.needsUpdate = true;
  return tex;
};

/** Plastic / rubber / copper: shadow, mid, light. */
export const TOON3 = ramp([110, 176, 255]);
/** Metal: one extra band so bevels read as turned edges. */
export const TOON4 = ramp([88, 132, 186, 255]);

/**
 * Small warm glow, 32x32, nearest-filtered so the falloff dithers into rings
 * instead of a smooth vector bloom.
 */
export const GLOW = (() => {
  const size = 32;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = ((x + 0.5) / size) * 2 - 1;
      const dy = ((y + 0.5) / size) * 2 - 1;
      const d = Math.min(1, Math.sqrt(dx * dx + dy * dy));
      const alpha = Math.pow(1 - d, 2.2);
      const i = (y * size + x) * 4;
      data[i] = 255;
      data[i + 1] = 232 - Math.round(70 * d);
      data[i + 2] = 190 - Math.round(120 * d);
      data[i + 3] = Math.round(alpha * 255);
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();
