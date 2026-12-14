import React from 'react';
import {FONT_SMALL, PAL} from '../../template/theme';

/**
 * Scene 4 art: the exploded clutch / drivetrain, strung on one axis that dips
 * slightly to the right.
 *
 * Measured off f025-f028: red output shaft, gearbox tail with the red cross,
 * the dark clutch drum (dither shading, pale band, copper end coils), the ball
 * race, five pale-blue spring coils on the rod, the wide yellow numbered
 * collar, then the thick dark end plate (a donut) that the silver shaft
 * (red top stripe, red tip) comes out of.
 *
 * The numerals sit near the collar's near face; `sel` walks them through the
 * slot table so the band reads as turning. The value sitting in the index slot
 * is the FORCE reading and the only one painted cream.
 */

const DEG = Math.PI / 180;

const BODY = '#4A5478';
const BODY_HI = '#6E7898';
const BODY_DEEP = '#242A46';
const PLATE = '#2E3552';

/** Yellow collar cylinder. Right cap hides behind the end plate. */
const BAND = {x0: 470, x1: 676, cy: 723, rx: 62, ry: 265} as const;

/** End plate donut, drawn over the collar's right end. */
const PLATE_C = {x: 686, y: 727, rx: 114, ry: 264, hole: 0.66} as const;

/** Numeral slots, k = sel - v. k0 is the index the FORCE line leaves from. */
const SLOTS: ReadonlyArray<{k: number; x: number; y: number}> = [
  {k: -3, x: 566, y: 452},
  {k: -2, x: 520, y: 578},
  {k: -1, x: 494, y: 700},
  {k: 0, x: 490, y: 838},
  {k: 1, x: 505, y: 972},
  {k: 2, x: 545, y: 1084},
  {k: 3, x: 606, y: 1170},
];

/** World point of the numeral in the index slot. */
export const BAND_INDEX = {x: 490, y: 838} as const;

/** The bearing ball the BALLS callout points at (f026). */
export const BALLS_ANCHOR = {x: 250, y: 630} as const;

const smooth = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** Slot position for a fractional k, so the numerals slide instead of popping. */
const slotAt = (k: number): {x: number; y: number} => {
  const c = Math.max(-3, Math.min(3, k));
  const i = Math.floor(c);
  const f = smooth(c - i);
  const a = SLOTS[i + 3];
  const b = SLOTS[Math.min(i + 4, 6)];
  return {x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f};
};

const arc = (cx: number, cy: number, r: number, a0: number, a1: number): string => {
  const x0 = cx + r * Math.cos(a0 * DEG);
  const y0 = cy + r * Math.sin(a0 * DEG);
  const x1 = cx + r * Math.cos(a1 * DEG);
  const y1 = cy + r * Math.sin(a1 * DEG);
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};

/** Horizontal cylinder: near cap, body, far cap. */
const Cyl: React.FC<{
  x0: number;
  x1: number;
  cy: number;
  ry: number;
  rx: number;
  fill: string;
  hi?: string;
  deep?: string;
}> = ({x0, x1, cy, ry, rx, fill, hi, deep}) => (
  <g>
    <ellipse cx={x0} cy={cy} rx={rx} ry={ry} fill={fill} stroke={PAL.ink} strokeWidth={3} />
    <rect x={x0} y={cy - ry} width={x1 - x0} height={ry * 2} fill={fill} />
    <line x1={x0} y1={cy - ry} x2={x1} y2={cy - ry} stroke={PAL.ink} strokeWidth={3} />
    <line x1={x0} y1={cy + ry} x2={x1} y2={cy + ry} stroke={PAL.ink} strokeWidth={3} />
    {hi ? <rect x={x0 + 4} y={cy - ry + 9} width={x1 - x0 - 8} height={18} fill={hi} opacity={0.42} /> : null}
    {deep ? <rect x={x0 + 4} y={cy + ry - 30} width={x1 - x0 - 8} height={20} fill={deep} opacity={0.5} /> : null}
    <ellipse cx={x1} cy={cy} rx={rx} ry={ry} fill={fill} stroke={PAL.ink} strokeWidth={3} />
  </g>
);

/** Gearbox tail behind the drum: internal teeth over a red cross carrier. */
const Tail: React.FC = () => (
  <g>
    <ellipse cx={75} cy={648} rx={104} ry={208} fill={BODY} stroke={PAL.ink} strokeWidth={4} />
    <circle cx={75} cy={648} r={152} fill="none" stroke={PAL.steelDark} strokeWidth={17} strokeDasharray="9 7" />
    <circle cx={75} cy={648} r={120} fill={PAL.navyDeep} stroke={PAL.ink} strokeWidth={3} />
    {[0, 90, 180, 270].map((a) => (
      <g key={a} transform={`rotate(${a} 75 648)`}>
        <rect x={59} y={530} width={32} height={84} rx={16} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
        <circle cx={75} cy={530} r={15} fill={PAL.cream} stroke={PAL.ink} strokeWidth={2} />
      </g>
    ))}
    <circle cx={75} cy={648} r={30} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
  </g>
);

/** Five pale-blue spring coils wrapping the rod. */
const Springs: React.FC = () => (
  <g>
    {[278, 322, 366, 410, 454].map((x) => (
      <g key={x} transform={`rotate(-7 ${x} 720)`}>
        <ellipse cx={x} cy={720} rx={24} ry={246} fill="none" stroke="#4C5C96" strokeWidth={20} />
        <ellipse cx={x} cy={718} rx={21} ry={238} fill="none" stroke="#A9B6E4" strokeWidth={13} />
        <ellipse cx={x - 4} cy={711} rx={16} ry={220} fill="none" stroke="#E8EDFC" strokeWidth={4} opacity={0.9} />
      </g>
    ))}
  </g>
);

/** Collar numerals, sliding between the measured slots. */
const CollarNumerals: React.FC<{sel: number; force: number}> = ({sel, force}) => (
  <g>
    {[1, 2, 3, 4, 5, 6].map((v) => {
      const raw = sel - v;
      const k = (((raw + 3) % 6) + 6) % 6 - 3;
      if (Math.abs(k) > 2.4) {
        return null;
      }
      const p = slotAt(k);
      const selected = v === force;
      return (
        <text
          key={v}
          x={p.x}
          y={p.y}
          textAnchor="middle"
          dominantBaseline="central"
          transform={`rotate(${(-k * 14).toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
          fontFamily={FONT_SMALL}
          fontWeight={700}
          fontSize={Math.round(62 - Math.abs(k) * 5)}
          fill={selected ? PAL.creamHi : PAL.ink}
        >
          {v}
        </text>
      );
    })}
  </g>
);

export const DrivetrainDefs: React.FC = () => (
  <defs>
    <pattern id="drive-dither" width={4} height={4} patternUnits="userSpaceOnUse">
      <rect width={2} height={2} fill={BODY_DEEP} />
      <rect x={2} y={2} width={2} height={2} fill={BODY_DEEP} />
    </pattern>
  </defs>
);

export const Drivetrain: React.FC<{sel: number; force: number}> = ({sel, force}) => (
  <g>
    {/* Red output shaft, left. */}
    <rect x={-130} y={694} width={250} height={48} rx={6} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
    <rect x={-122} y={700} width={228} height={13} fill={PAL.redHi} />
    <rect x={-122} y={727} width={228} height={9} fill={PAL.brownNight} opacity={0.5} />

    <Tail />

    {/* Clutch drum, its pale band and the copper end coils. */}
    <Cyl x0={160} x1={330} cy={652} ry={218} rx={68} fill={BODY} hi={BODY_HI} deep={BODY_DEEP} />
    <path d={arc(330, 652, 202, 200, 340)} stroke="url(#drive-dither)" strokeWidth={38} fill="none" opacity={0.55} />
    <rect x={162} y={612} width={166} height={30} fill="#D6A6B0" opacity={0.5} />
    <ellipse cx={166} cy={652} rx={12} ry={218} fill="none" stroke={PAL.copper} strokeWidth={18} />
    <ellipse cx={325} cy={652} rx={12} ry={218} fill="none" stroke={PAL.copper} strokeWidth={18} />

    {/* Bearing ball on the drum rim (BALLS callout). */}
    <circle cx={BALLS_ANCHOR.x} cy={BALLS_ANCHOR.y} r={20} fill={PAL.white} stroke={PAL.ink} strokeWidth={2} />
    <circle cx={BALLS_ANCHOR.x - 6} cy={BALLS_ANCHOR.y - 7} r={6} fill="#FFFFFF" />

    {/* Rod through the clutch, red carrier arms showing between the coils. */}
    <rect x={320} y={702} width={400} height={36} fill={PAL.steel} stroke={PAL.ink} strokeWidth={2} />
    <rect x={320} y={707} width={400} height={9} fill={PAL.steelBright} />
    {[300, 334, 368].map((x) => (
      <g key={x} transform={`rotate(${x % 3 === 0 ? 16 : -22} ${x} 720)`}>
        <rect x={x - 9} y={638} width={18} height={164} fill={PAL.red} opacity={0.92} />
      </g>
    ))}

    {/* Ball race under the coils. */}
    <ellipse cx={300} cy={706} rx={16} ry={238} fill="none" stroke={PAL.copper} strokeWidth={22} />
    <ellipse cx={314} cy={706} rx={13} ry={226} fill="none" stroke={PAL.brownMid} strokeWidth={10} />

    <Springs />

    {/* Yellow numbered collar. */}
    <Cyl x0={BAND.x0} x1={BAND.x1} cy={BAND.cy} ry={BAND.ry} rx={BAND.rx} fill={PAL.gold} hi={PAL.goldHi} deep={PAL.goldDeep} />
    <CollarNumerals sel={sel} force={force} />

    {/* End plate: thick dark donut, drawn over the collar's far end. */}
    <ellipse cx={PLATE_C.x} cy={PLATE_C.y} rx={PLATE_C.rx} ry={PLATE_C.ry} fill={PLATE} stroke={PAL.ink} strokeWidth={4} />
    <path d={arc(PLATE_C.x, PLATE_C.y, 248, 196, 344)} stroke="url(#drive-dither)" strokeWidth={44} fill="none" opacity={0.45} />
    <ellipse cx={PLATE_C.x} cy={PLATE_C.y} rx={PLATE_C.rx * PLATE_C.hole} ry={PLATE_C.ry * PLATE_C.hole} fill={PAL.navyDeep} />
    <ellipse
      cx={PLATE_C.x}
      cy={PLATE_C.y}
      rx={PLATE_C.rx * PLATE_C.hole + 8}
      ry={PLATE_C.ry * PLATE_C.hole + 14}
      fill="none"
      stroke={PAL.copper}
      strokeWidth={14}
      opacity={0.85}
    />
    <ellipse cx={PLATE_C.x} cy={PLATE_C.y} rx={PLATE_C.rx * PLATE_C.hole} ry={PLATE_C.ry * PLATE_C.hole} fill="none" stroke={PAL.ink} strokeWidth={6} />

    {/* x2 sticker on the plate, under the shaft. */}
    <g transform="rotate(-12 596 930)">
      <rect x={560} y={906} width={66} height={50} fill={PAL.gold} stroke={PAL.ink} strokeWidth={3} />
      <text x={593} y={944} textAnchor="middle" fontFamily={FONT_SMALL} fontWeight={700} fontSize={30} fill={PAL.ink}>
        x2
      </text>
    </g>

    {/* Silver shaft out of the plate, red stripe and red tip. */}
    <g transform="rotate(6 620 726)">
      <rect x={600} y={698} width={258} height={58} rx={8} fill={PAL.steelBright} stroke={PAL.ink} strokeWidth={3} />
      <rect x={608} y={704} width={242} height={14} fill="#F0B4B4" />
      <rect x={608} y={742} width={242} height={11} fill={PAL.steel} />
      <ellipse cx={858} cy={727} rx={11} ry={29} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
    </g>
  </g>
);
