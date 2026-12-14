import {PAL} from '../../../template/theme';

/**
 * Cel ramps per material, in world-lit order: tone 0 is the face pointing at
 * the upper-left key light, tone 3 is the deepest shade. Four flat bands, no
 * gradients — the reference never blends between two tones on one surface.
 *
 * A renderer picks a face's tone with `celTone()` from `project.ts` and then
 * looks the colour up here, so a material only ever needs its ramp changed to
 * restyle every scene that uses it.
 */

export type Material =
  | 'steel'
  | 'steelDark'
  | 'gold'
  | 'copper'
  | 'red'
  | 'navy'
  | 'rubber'
  | 'cream'
  | 'wood'
  | 'mint';

export type Ramp = readonly [string, string, string, string];

export const RAMPS: Record<Material, Ramp> = {
  steel: [PAL.white, PAL.steelBright, PAL.steel, PAL.steelDark],
  steelDark: [PAL.steel, PAL.steelDark, '#2C2C46', PAL.navyDeep],
  gold: [PAL.goldHi, PAL.gold, PAL.goldDeep, PAL.goldDark],
  copper: ['#E8A860', PAL.copper, '#A05C20', PAL.brownDeep],
  red: [PAL.redHi, PAL.red, '#8E2A20', '#5A1A14'],
  navy: [PAL.navyEdge, PAL.navyPanel, PAL.navyDeep, '#03060F'],
  rubber: ['#33324A', '#242338', '#191827', '#0E0D18'],
  cream: [PAL.white, PAL.creamHi, PAL.cream, '#C8BE9E'],
  wood: [PAL.brownMid, PAL.brown, PAL.brownDeep, PAL.brownNight],
  mint: ['#B8F8D0', PAL.mint, PAL.mintDim, '#245240'],
};

/** Colour for a material at a cel tone (clamped, so callers can be loose). */
export const tone = (m: Material, t: number): string => RAMPS[m][Math.max(0, Math.min(3, Math.floor(t)))];

/**
 * Outline colour for a face. Lit faces get the ink outline the reference uses
 * on top and front edges; shaded faces are outlined by their own deepest band,
 * which is why the reference's outlines read thinner on the dark side.
 */
export const edge = (m: Material, t: number): string =>
  Math.floor(t) >= 2 ? RAMPS[m][3] : PAL.ink;

/** Names used by scenes that need to describe a part rather than a colour. */
export const PART_MATERIAL = {
  housing: 'gold',
  housingDark: 'gold',
  chuck: 'steel',
  bit: 'steel',
  collar: 'gold',
  spring: 'steelDark',
  magnet: 'red',
  coil: 'copper',
  battery: 'navy',
  grip: 'rubber',
  trigger: 'red',
  bolt: 'steel',
  girder: 'gold',
  wall: 'wood',
  label: 'cream',
  chip: 'mint',
} as const satisfies Record<string, Material>;
