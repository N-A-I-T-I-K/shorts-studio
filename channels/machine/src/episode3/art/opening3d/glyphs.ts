import * as THREE from 'three';
import {PAL} from '../../../template/theme';

/**
 * 5x7 pixel type, drawn in code. The drill's casing plate and the 18V battery
 * are real geometry, so their lettering has to turn with the volume; a
 * DataTexture is the only route that keeps the pixel grid and needs no DOM.
 *
 * Only the characters the drill actually carries are defined — a missing glyph
 * is a blank cell, never a crash.
 */
const GLYPHS: Record<string, ReadonlyArray<string>> = {
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  I: ['11111', '00100', '00100', '00100', '00100', '00100', '11111'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
  W: ['10001', '10001', '10001', '10101', '10101', '11011', '10001'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
  H: ['10001', '10001', '10001', '11111', '10001', '10001', '10001'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
};

/** No inter-glyph gap: the reference's stencil type sets solid, 5 wide. */
const CELL = 5;
const ROWS = 7;

const rgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/**
 * One line of pixel type on a transparent RGBA texture, nearest-filtered so it
 * snaps to the low-resolution render instead of smoothing.
 */
export const textTexture = (
  text: string,
  color: string = PAL.goldHi,
): THREE.DataTexture => {
  const chars = Math.max(1, text.length);
  const w = chars * CELL;
  const data = new Uint8Array(w * ROWS * 4);
  const [r, g, b] = rgb(color);

  for (let i = 0; i < chars; i++) {
    const glyph = GLYPHS[text[i].toUpperCase()];
    if (!glyph) {
      continue;
    }
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < 5; x++) {
        if (glyph[y][x] !== '1') {
          continue;
        }
        // DataTexture row 0 is the bottom of the plane, so flip the glyph rows.
        const p = ((ROWS - 1 - y) * w + i * CELL + x) * 4;
        data[p] = r;
        data[p + 1] = g;
        data[p + 2] = b;
        data[p + 3] = 255;
      }
    }
  }

  const tex = new THREE.DataTexture(data, w, ROWS, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
};

/** Width / height of a line, so a plane keeps the pixel aspect. */
export const textAspect = (text: string): number =>
  (Math.max(1, text.length) * CELL) / ROWS;
