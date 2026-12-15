import {type Part, P, R} from '../template/theme';

/**
 * Single source of truth for Episode 3. Every visible string, every RPM value
 * and every cut frame comes from here; scenes read it, they don't invent it.
 *
 * Frame grid: 30 fps, 840 frames. Beats land on the 2 s samples in
 * ref/WORDS_AND_TIMELINE.md; chapters land on the measured cuts (3.53, 7.73,
 * 11.77, 15.77 s), which sit 7-14 frames before the 4 s grid, not on it.
 */

export const FPS = 30;
export const DURATION_IN_FRAMES = 840;

/** The red pill that fires when the counter speeds up. */
export const FLASH_TEXT = 'x2 FASTER!';
/** ~0.5 s, matching the 2 fps samples (f011/f013 both catch it). */
export const PILL_FLASH_FRAMES = 15;

/**
 * Readout keys, in frames, measured from the reference frames plus the table.
 * The counter step-holds between keys (it jumps, it does not sweep), so every
 * value on screen is a true 15,360 / slow-factor.
 */
const RPM_KEYS: ReadonlyArray<readonly [number, number]> = [
  [0, 15360], // REAL SPEED (f001)
  [15, 7680], // 2x SLOWER (f002)
  [30, 3840], // 4x SLOWER (f003)
  [45, 1920], // 8x SLOWER (f004)
  [60, 960], // 16x SLOWER (f005, f006)
  [90, 480], // 32x SLOWER (f007)
  [105, 120], // 128x SLOW (f008)
  [120, 15], // 1024x SLOW (f009)
  [150, 30], // 512x SLOW (f011)
  [180, 60], // 256x SLOW (f013)
  [240, 120], // 128x SLOW
  [300, 240], // 64x SLOWER
  [360, 480], // 32x SLOWER
  [420, 480], // hold
  [480, 960], // 16x SLOWER
  [540, 1920], // 8x SLOWER
  [600, 3840], // 4x SLOWER
  [660, 3840], // hold (TOO TIGHT?)
  [720, 7680], // 2x SLOWER (x-ray)
  [750, 15360], // REAL SPEED (f051, the finale starts here)
];

/** Displayed RPM for a frame. Step-holds until the next key. */
export const rpmAt = (frame: number): number => {
  let rpm = RPM_KEYS[0][1];
  for (const [at, value] of RPM_KEYS) {
    if (frame < at) {
      break;
    }
    rpm = value;
  }
  return rpm;
};

/** 15,360 / displayed RPM. Always a whole power of two here. */
export const slowFactor = (rpm: number): number => Math.round(15360 / rpm);

/**
 * FORCE readout on the numbered collar, measured off f028-f032: 1 at 13.5 s,
 * 2 at 14.0, 4 at 14.5, 6 at 15.0, 3 at 15.5. The first key holds from 12 s.
 */
const FORCE_KEYS: ReadonlyArray<readonly [number, number]> = [
  [360, 1],
  [405, 1],
  [420, 2],
  [435, 4],
  [450, 6],
  [465, 3],
  [675, 3], // loose clutch, first FORCE reading (f046/f047)
  [690, 3], // hold through 23 s
  [705, 4], // f048
];

/**
 * Fractional collar position, eased between keys so the numerals slide from
 * slot to slot instead of popping. Rounded it is always a key value.
 */
export const forceSpin = (frame: number): number => {
  let a = FORCE_KEYS[0];
  for (let i = 1; i < FORCE_KEYS.length; i++) {
    const b = FORCE_KEYS[i];
    if (frame < b[0]) {
      const t = (frame - a[0]) / (b[0] - a[0]);
      const e = t * t * (3 - 2 * t);
      return a[1] + (b[1] - a[1]) * e;
    }
    a = b;
  }
  return a[1];
};

/** The value on the FORCE chip / under the leader line this frame. */
export const forceAt = (frame: number): number => Math.round(forceSpin(frame));

/** The slow label under the flash: `1024x SLOW`, `64x SLOWER`, `REAL SPEED`. */
export const pillLabel = (rpm: number): string => {
  const f = slowFactor(rpm);
  if (f <= 1) {
    return 'REAL SPEED';
  }
  return `${f}x ${f >= 128 ? 'SLOW' : 'SLOWER'}`;
};

export type Beat = {
  /** First frame of the beat. */
  from: number;
  title: Part[] | null;
  sub: Part[] | null;
  badge?: number;
  /**
   * Absolute frame where the red `x2 FASTER!` pill starts. The pill runs for
   * `PILL_FLASH_FRAMES`, with the new RPM already on the LCD, then the beat's
   * slow label takes over. `null` = slow label only.
   */
  pillFlashAt: number | null;
  /** 0..1 LCD scramble (TOO FAST TO SEE). */
  glitch?: number;
  /** First frame of the scramble; defaults to the beat's own start. */
  glitchFrom?: number;
};

/**
 * Banner beats. Text and badges are the table in WORDS_AND_TIMELINE.md.
 * The flash frames are the ones visible in the 2 fps pack; on the later beats
 * the counter speeds up on the beat itself.
 */
export const BEATS: Beat[] = [
  {
    from: 0,
    title: [P('HOW DOES A '), R('DRILL'), P(' WORK?')],
    sub: [P('15,360 RPM: FASTER THAN F1')],
    pillFlashAt: null,
  },
  {from: 45, title: [P('TOO FAST TO SEE')], sub: null, pillFlashAt: null, glitch: 0.85, glitchFrom: 75},
  // COIL is a leader-line callout, not a sub-banner (f009/f010).
  {from: 106, title: [P('WHAT SPINS IT?')], sub: null, badge: 1, pillFlashAt: 150},
  {from: 180, title: [P('WHAT SPINS IT?')], sub: [P('COILS PULL A MAGNET')], badge: 1, pillFlashAt: 180},
  // SUN GEAR / PLANETS / RING GEAR are leader-line callouts, not sub-banners.
  {from: 232, title: [P('WHY GEARS?')], sub: null, badge: 2, pillFlashAt: 240},
  {from: 300, title: [P('WHY GEARS?')], sub: [P('16x STRONGER')], badge: 2, pillFlashAt: 300},
  // BALLS is a leader-line callout too (f026), not a sub-banner.
  {from: 353, title: [P('WHY THE NUMBERS?')], sub: null, badge: 3, pillFlashAt: 360},
  {from: 420, title: [P('WHY THE NUMBERS?')], sub: [P('TIGHTER SPRING = MORE FORCE')], badge: 3, pillFlashAt: null},
  // JAWS and BIT are leader-line callouts (f034/f035), not sub-banners.
  {from: 473, title: [P('WHAT HOLDS THE BIT?')], sub: null, badge: 4, pillFlashAt: 480},
  {from: 540, title: [P('ALL TOGETHER')], sub: null, pillFlashAt: 540},
  // TRIGGER, BATTERY and CHIP are leader-line callouts (f042-f044), no sub.
  {from: 600, title: [P('WHAT POWERS IT?')], sub: null, badge: 5, pillFlashAt: 600},
  {from: 660, title: [P('TOO TIGHT?')], sub: null, pillFlashAt: null},
  // IT SLIPS lands at 23.5 s (f048), not on the 22 s punch-in.
  {from: 705, title: [P('TOO TIGHT?')], sub: [P('IT SLIPS')], pillFlashAt: null},
  // The x-ray cut lands under the same banner (f049); it drops at 24.5 s (f050).
  {from: 720, title: [P('TOO TIGHT?')], sub: [P('IT SLIPS')], pillFlashAt: 720},
  {from: 735, title: null, sub: null, pillFlashAt: null},
  {from: 750, title: null, sub: null, pillFlashAt: 750},
  // The banner lands with the 762 flash on the bit close-up (f052, 25.5 s).
  {from: 762, title: [P('256 TURNS A SECOND')], sub: null, pillFlashAt: null},
  // End card: the sign is drawn by Scene 8; f056 loops the opening question.
  {
    from: 819,
    title: [P('HOW DOES A '), R('DRILL'), P(' WORK?')],
    sub: [P('15,360 RPM: FASTER THAN F1')],
    pillFlashAt: null,
  },
];

export const END_CARD_FROM = 819;
/** Frame the end-card sign pops in (one frame before the card). */
export const END_CARD_POP = 818;

/** The beat that owns a frame. */
export const beatAt = (frame: number): Beat => {
  let current = BEATS[0];
  for (const beat of BEATS) {
    if (frame >= beat.from) {
      current = beat;
    } else {
      break;
    }
  }
  return current;
};

/** True while the red pill is up. */
export const isPillFlash = (frame: number): boolean => {
  const {pillFlashAt} = beatAt(frame);
  return pillFlashAt !== null && frame >= pillFlashAt && frame < pillFlashAt + PILL_FLASH_FRAMES;
};

/** 0..1 LCD scramble for this frame; 0 outside the "too fast to see" window. */
export const glitchAt = (frame: number): number => {
  const beat = beatAt(frame);
  if (beat.glitch === undefined) {
    return 0;
  }
  return frame >= (beat.glitchFrom ?? beat.from) ? beat.glitch : 0;
};

/** What the speed pill reads on this frame. */
export const pillAt = (frame: number): {label: string; faster: boolean} => {
  const faster = isPillFlash(frame);
  return {label: faster ? FLASH_TEXT : pillLabel(rpmAt(frame)), faster};
};

/**
 * Hard cuts. Measured in the reference: 106, 232, 353 and 473 (3.53, 7.73,
 * 11.77, 15.77 s) — 7-14 frames before the 4 s grid, never on it, and no second
 * cut in the first chapter (the old 115 is gone). The unmeasured later cuts keep
 * the old 5-frame pre-roll. FLASH_FRAMES is a soft veil, not a white frame: the
 * reference peaks at 139/255 whole-frame luma (see Drill.tsx).
 */
export const FLASHES: readonly number[] = [106, 232, 353, 473, 535, 595, 715];
export const FLASH_FRAMES = 4;

/**
 * Scene 7 cuts. The finale runs at real speed and the reference cuts tighter
 * and shorter here: 1-2 frame hits at the scene entry (749), onto the bit
 * (762) and back out to the sign (779).
 */
export const HOT_FLASHES: readonly number[] = [749, 762, 779];
export const HOT_FLASH_FRAMES = 2;
