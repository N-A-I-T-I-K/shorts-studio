import {interpolate} from 'remotion';
import {cylState, FIRE_OFF} from './Engine';

/** Video length. Extended from 1200 -> 1500 (50 s) for the extra part stages. */
export const DURATION = 1500;

/**
 * Crank speed in revolutions per VIDEO second. The film is slow motion: 1/25
 * real speed, so on-screen motion is 25x slower than the real RPM shown.
 */
export const SLOW = 0.04;

/**
 * Rev keys (frame -> crank revs/video-second) for the 1500 f cut. Idle ~750 rpm
 * through the explainer stages, climbing through FOUR CYLINDERS / EXHAUST /
 * TURBO, peaking ~6000 rpm during REV IT UP, then settling for the outro.
 */
const KEYS: [number, number][] = [
  [0, 0.5], [120, 0.5], [240, 0.6], [360, 0.65], [480, 0.7],
  [610, 0.95], [740, 1.2], [860, 1.5], [980, 1.9], [1090, 2.3],
  [1200, 2.8], [1310, 3.2], [1360, 4.0], [1400, 4.0],
  [1410, 1.4], [1440, 0.6], [1490, 0.5],
];
const clampOpt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const rev = (f: number) => interpolate(f, KEYS.map((k) => k[0]), KEYS.map((k) => k[1]), clampOpt);

/** Real RPM that the slow-motion crank speed stands for. Rounded to nearest 50. */
export const rpm = (f: number) => Math.round((rev(f) * 60) / SLOW / 50) * 50;
/** Unrounded rpm, for smooth gauge curves. */
export const rpmExact = (f: number) => (rev(f) * 60) / SLOW;

/**
 * PSI is the cumulative crank position in degrees (one revolution = +360 deg).
 * Despite the name it is angle, not pressure; cylState takes the mod-720 slice
 * per cylinder. PSI0 offset so cylinder 1 fires a few frames in.
 */
const PSI0 = 300;
export const PSI: number[] = (() => {
  const out: number[] = [];
  let a = PSI0;
  for (let f = 0; f < DURATION; f++) {
    out.push(a);
    a += 12 * rev(f); // 360 deg per rev / 30 fps
  }
  return out;
})();

/** Frames at which a cylinder ignites (cycle angle crosses 0), with cyl number 1..4. */
export const IGNITIONS: {f: number; cyl: number}[] = (() => {
  const out: {f: number; cyl: number}[] = [];
  for (let f = 1; f < DURATION; f++) {
    for (let i = 0; i < 4; i++) {
      const prev = cylState(PSI[f - 1], i).a;
      const cur = cylState(PSI[f], i).a;
      if (cur < prev) out.push({f, cyl: i + 1});
    }
  }
  return out;
})();

/** Most recent ignition at or before frame f (for the firing-strip + bang label). */
export const lastIgnition = (f: number) => {
  for (let i = IGNITIONS.length - 1; i >= 0; i--) {
    if (IGNITIONS[i].f <= f) return IGNITIONS[i];
  }
  return {f: -999, cyl: 0};
};

/* ---- true(ish) engine spec: 2.0L turbocharged DI inline-4 -------------------- */
/** Firing order 1-3-4-2 (encoded in FIRE_OFF). */
export const FIRING_ORDER = [1, 3, 4, 2];
export const DISPLACEMENT_CC = 1998; // 2.0L class
export const COMPRESSION = 9.3; // turbo engines run lower CR (~9.3:1)
export const CYLINDERS = 4;
export const VALVE_LIFT_MM = 9.5; // typical DOHC valve lift
export const INJECTOR_BAR = 250; // direct injection common-rail pressure
export const BOOST_PEAK_BAR = 1.2; // small turbo peak boost
export const EGT_C = 900; // turbo inlet exhaust gas temp
export const COOLANT_C = 95; // operating coolant temp

/**
 * Boost pressure (bar) follows rpm: nothing off-boost, climbing past ~2500 rpm
 * to 1.2 bar at the REV IT UP peak. Realistic for a small 2.0T wastegate curve.
 */
export const boost = (f: number) => {
  const r = rpmExact(f);
  if (r < 2500) return 0;
  return Math.min(BOOST_PEAK_BAR, ((r - 2500) / 3500) * BOOST_PEAK_BAR);
};

/**
 * Torque (Nm) for a 2.0T 4-cyl: broad plateau ~280-300 Nm from 3000-5000 rpm,
 * tapering at the top end, ~150 Nm off-boost. Rounded to nearest 5.
 */
export const torque = (f: number) => {
  const r = rpmExact(f);
  const t = 130 + 170 * Math.max(0, 1 - ((r - 3800) / 4200) ** 2);
  return Math.round(t / 5) * 5;
};

/**
 * Peak cylinder pressure for a turbo gasoline engine: ~45 bar off-boost rising
 * to ~90 bar at full boost. Returns bar for the focus cylinder given its 720-deg
 * cycle angle `a` and the current rpm.
 */
const peakPressure = (r: number) => 45 + (Math.min(1, r / 6000)) * 45; // 45 -> 90 bar
export const cylPressure = (f: number, i: number) => {
  const a = cylState(PSI[Math.min(f, DURATION - 1)], i).a;
  const r = rpmExact(f);
  const peak = peakPressure(r);
  if (a < 180) return Math.round(peak * (1 - (a / 180) * 0.75)); // power: peak -> 25%
  if (a < 360) return Math.round(peak * 0.25 * (1 - (a - 180) / 180)); // exhaust blowdown
  if (a < 540) return 2 + Math.round(8 * (a - 360) / 180); // intake: ~2 -> 10 bar
  return 10 + Math.round((peak * 0.6 - 10) * ((a - 540) / 180)); // compress: 10 -> ~0.6*peak
};

export {FIRE_OFF};
