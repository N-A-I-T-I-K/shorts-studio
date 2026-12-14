/**
 * Episode 3+ theme. Every colour, type size and HUD position lives here so a
 * new episode is one palette swap plus one `chapters.ts`.
 *
 * Rules this file encodes (they override the Episode 1/2 rules during Episode 3):
 *  - SNAP = 1, because the reference measures ~1 px edge steps, not 2 px.
 *  - Baked glow is allowed (halos are drawn, never a CSS `filter`/`blur`).
 *  - Three type tiers: slab-serif banner, Silkscreen small caps, 7-segment LCD.
 */

/** Composition size. 720x1280 upscales 2x to 1440x2560 with no soft edges. */
export const W = 720;
export const H = 1280;

/** Episode 3 rule: snap to 1 px. Episode 1/2 keep their own SNAP = 2. */
export const SNAP = 1;

/** Snap a coordinate to the episode grid. */
export const snap = (n: number): number => Math.round(n / SNAP) * SNAP;

/**
 * Palette measured from the reference frames (REFERENCE_VIDEO_ANALYSIS.md §7),
 * rounded to the values we actually paint with.
 */
export const PAL = {
  /** 34.5% of all reference pixels. */
  navy: '#081028',
  navyDeep: '#050A1C',
  navyPanel: '#0C1430',
  navyEdge: '#1B2450',

  cream: '#F2ECD9',
  creamHi: '#F8F0D0',
  white: '#F8F8F8',

  /** Banner caps and HUD lettering. */
  ink: '#2B2233',

  gold: '#F8C018',
  goldHi: '#F8D860',
  goldDeep: '#D89008',
  goldDark: '#8A5A08',

  red: '#C43A2E',
  redHi: '#E05A4A',

  /** 7-segment panel. */
  mint: '#7BE0A8',
  mintDim: '#3E8A63',

  steel: '#98A0C0',
  steelBright: '#C8D0E8',
  steelDark: '#383858',
  steelOff: '#2A3350',

  orange: '#E0702A',
  /** Ep3 drill world: copper girder shading and the brown wall behind it. */
  copper: '#D08840',
  brown: '#6B3418',
  brownMid: '#7C421F',
  brownDeep: '#3A1C0C',
  brownNight: '#2A1208',
} as const;

/**
 * Banner face. `@remotion/google-fonts` registers this exact family name, so
 * referencing it as a string is enough; the loader holds the render until the
 * woff2 has arrived (see `Banner.tsx`).
 */
export const FONT_BANNER = "'Alfa Slab One', 'Silkscreen', monospace";
export const FONT_SMALL = "'Silkscreen', monospace";

/** Type scale, in px, measured against the reference frames. */
export const TYPE = {
  pill: 23,
  hudLabel: 12,
  watermark: 15,
  /** Banner auto-shrinks past these lengths so a long headline never overflows. */
  bannerL: 46,
  bannerM: 42,
  bannerS: 37,
  sub: 25,
  callout: 19,
  endcard: 54,
} as const;

/** HUD geometry. Values are the measured top-of-frame boxes from the frames. */
export const LAYOUT = {
  pill: {left: 24, top: 142, height: 46},
  eq: {left: 238, top: 124, width: 208, height: 70},
  badge: {left: 466, top: 130, width: 196, height: 52},
  watermark: {right: 28, top: 188},
  bannerTop: 236,
  subGap: 9,
} as const;

/** Diagonal hazard stripe used on banner ends and callout edges. */
export const HAZARD_STRIPES = `repeating-linear-gradient(45deg, ${PAL.gold} 0 7px, ${PAL.ink} 7px 14px)`;

/** Hard 2 px drop shadow, no blur — the reference panels sit on the navy. */
export const HARD_SHADOW = `5px 5px 0 rgba(0, 0, 0, 0.45)`;

/** Derive the banner font size from the string length. Deterministic, no measuring. */
export const bannerSize = (chars: number): number =>
  chars > 18 ? TYPE.bannerS : chars > 13 ? TYPE.bannerM : TYPE.bannerL;

/** A run of banner text. `red` paints the reference's keyword in accent red. */
export type Part = {t: string; red?: boolean};

/** Ink-coloured run. */
export const P = (t: string): Part => ({t});
/** Accent-red run (`DRILL`, `16x STRONGER`). */
export const R = (t: string): Part => ({t, red: true});
