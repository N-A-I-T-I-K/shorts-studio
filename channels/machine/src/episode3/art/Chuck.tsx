import React from 'react';
import {PAL} from '../../template/theme';

/**
 * Scene 5a art: the three-jaw chuck, opened up.
 *
 * Measured off f034/f035: a copper guide ring standing in front of the dark end
 * plate, three steel jaws pushed through it, and the bit drawn out along the
 * axis to the lower right. The jaws and the bit are handed out along the same
 * axis the whole episode uses, so a `spread` value opens it without moving the
 * camera: 0 clamps the bit, 1 is the exploded pose the callouts point at.
 *
 * A thin white ellipse traces the rotation circle the reference draws around
 * the assembly.
 */

const AXIS = 9; // degrees the whole assembly leans down to the right

/** Copper guide ring. */
const RING = {cx: 292, cy: 640, rx: 104, ry: 154, tube: 34} as const;

/** Where the JAWS callout points: the middle of the top jaw. */
export const JAWS_ANCHOR = {x: 372, y: 590} as const;

/** Where the BIT callout points: the bit's lower edge. */
export const BIT_ANCHOR = {x: 468, y: 728} as const;

type Pt = {x: number; y: number};

/** Jaws as capsule segments, root -> tip, in the closed pose. */
const JAWS: ReadonlyArray<{a: Pt; b: Pt}> = [
  {a: {x: 258, y: 588}, b: {x: 486, y: 624}},
  {a: {x: 214, y: 690}, b: {x: 392, y: 692}},
  {a: {x: 286, y: 742}, b: {x: 448, y: 776}},
];

const lerp = (a: Pt, b: Pt, t: number): Pt => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});

/** Root stays, tip runs out along its own direction. */
const exploded = (j: {a: Pt; b: Pt}, t: number): {a: Pt; b: Pt} => {
  const fromRing = {x: j.b.x - RING.cx, y: j.b.y - RING.cy};
  const len = Math.hypot(fromRing.x, fromRing.y) || 1;
  const k = 64 * t;
  return {a: lerp(j.a, j.b, 0.12 * t), b: {x: j.b.x + (fromRing.x / len) * k, y: j.b.y + (fromRing.y / len) * k}};
};

const Jaw: React.FC<{a: Pt; b: Pt}> = ({a, b}) => (
  <g strokeLinecap="round" fill="none">
    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={PAL.ink} strokeWidth={50} />
    <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={PAL.steel} strokeWidth={43} />
    <line x1={a.x} y1={a.y - 9} x2={b.x} y2={b.y - 11} stroke={PAL.steelBright} strokeWidth={12} />
    <line x1={a.x} y1={a.y + 13} x2={b.x} y2={b.y + 13} stroke={PAL.steelDark} strokeWidth={8} opacity={0.7} />
  </g>
);

export const ChuckDefs: React.FC = () => (
  <defs>
    <pattern id="chuck-dither" width={4} height={4} patternUnits="userSpaceOnUse">
      <rect width={2} height={2} fill={PAL.navyDeep} />
      <rect x={2} y={2} width={2} height={2} fill={PAL.navyDeep} />
    </pattern>
  </defs>
);

/** The end plate the chuck screws onto, seen behind the ring. */
const EndPlate: React.FC = () => (
  <g>
    <ellipse cx={168} cy={624} rx={172} ry={196} fill={PAL.navyEdge} stroke={PAL.ink} strokeWidth={4} />
    <ellipse cx={168} cy={624} rx={150} ry={176} fill="none" stroke={PAL.steelDark} strokeWidth={20} strokeDasharray="10 8" />
    <ellipse cx={168} cy={624} rx={118} ry={142} fill={PAL.navyDeep} stroke={PAL.ink} strokeWidth={3} />
    {/* Coils and the red carrier peeking through the window. */}
    <ellipse cx={150} cy={560} rx={96} ry={20} fill={PAL.copper} opacity={0.75} />
    <ellipse cx={150} cy={700} rx={96} ry={20} fill={PAL.copper} opacity={0.75} />
    {[0, 120, 240].map((a) => (
      <g key={a} transform={`rotate(${a} 168 624)`}>
        <rect x={152} y={540} width={32} height={70} rx={15} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
      </g>
    ))}
    <circle cx={168} cy={624} r={30} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
    <circle cx={168} cy={624} r={13} fill={PAL.cream} stroke={PAL.ink} strokeWidth={2} />
    <path
      d="M 40 500 A 190 200 0 0 1 296 470"
      stroke="url(#chuck-dither)"
      strokeWidth={26}
      fill="none"
      opacity={0.5}
    />
  </g>
);

export const Chuck: React.FC<{spread: number}> = ({spread}) => {
  const bitX = 86 * spread;
  return (
    <g>
      <EndPlate />

      <g transform={`rotate(${AXIS} 292 640)`}>
        {/* Bit: a tapered flute bar running out of the ring. */}
        <g transform={`translate(${bitX} 0)`}>
          <polygon
            points="300,612 548,662 592,676 592,700 548,708 300,660"
            fill={PAL.steelBright}
            stroke={PAL.ink}
            strokeWidth={3}
          />
          <polygon points="300,660 548,708 592,700 592,720 548,726 300,676" fill={PAL.steel} opacity={0.9} />
          {[340, 388, 436].map((x) => (
            <line key={x} x1={x} y1={632} x2={x + 32} y2={690} stroke={PAL.steelDark} strokeWidth={5} opacity={0.55} />
          ))}
          <polygon points="548,662 598,678 598,702 548,708" fill={PAL.steelDark} stroke={PAL.ink} strokeWidth={3} />
          <line x1="556" y1="680" x2="592" y2="690" stroke={PAL.ink} strokeWidth={4} />
        </g>

        {/* Three jaws pushed through the ring. */}
        {JAWS.map((j, i) => {
          const e = exploded(j, spread);
          return <Jaw key={i} a={e.a} b={e.b} />;
        })}
      </g>

      {/* Copper guide ring, in front of the jaw roots. */}
      <g transform={`rotate(-6 292 640)`}>
        <ellipse
          cx={RING.cx}
          cy={RING.cy}
          rx={RING.rx}
          ry={RING.ry}
          fill="none"
          stroke={PAL.brownMid}
          strokeWidth={RING.tube + 10}
        />
        <ellipse
          cx={RING.cx}
          cy={RING.cy}
          rx={RING.rx}
          ry={RING.ry}
          fill="none"
          stroke={PAL.copper}
          strokeWidth={RING.tube}
        />
        <ellipse
          cx={RING.cx}
          cy={RING.cy}
          rx={RING.rx + 8}
          ry={RING.ry + 8}
          fill="none"
          stroke={PAL.ink}
          strokeWidth={3}
        />
        <path
          d="M 232 502 A 104 154 0 0 1 348 528"
          stroke={PAL.goldHi}
          strokeWidth={9}
          fill="none"
          opacity={0.85}
        />
      </g>

      {/* Rotation guide. */}
      <ellipse
        cx={340}
        cy={652}
        rx={246}
        ry={214}
        fill="none"
        stroke={PAL.white}
        strokeWidth={2}
        opacity={0.25 + 0.6 * spread}
        transform="rotate(-8 340 652)"
      />
    </g>
  );
};
