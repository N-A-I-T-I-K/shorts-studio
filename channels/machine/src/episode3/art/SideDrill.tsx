import React from 'react';
import {FONT_SMALL, PAL} from '../../template/theme';

/**
 * The drill in side profile, motor window cut open, nose pointing right at the
 * floating gearbox. Scene 3 only.
 *
 * Measured off f017/f019: body x -70..384, window at (185, 660) r 150, blue
 * pole block over the red one (S above N), gold 18V plate under the window,
 * grip and red trigger dropping from the heel.
 */
export const SideDrill: React.FC = () => (
  <g>
    {/* Body. */}
    <polygon
      points="-70,470 -40,412 60,382 220,368 330,392 372,452 384,600 384,790 356,900 292,984 214,1030 178,1300 -70,1300"
      fill={PAL.gold}
    />
    <polygon
      points="-70,470 -40,412 60,382 220,368 330,392 372,452 384,500 330,428 220,398 62,412 -40,440 -70,496"
      fill={PAL.goldHi}
    />
    <polygon points="214,1030 292,984 356,900 384,790 384,1300 178,1300" fill={PAL.goldDeep} opacity={0.5} />

    {/* Vent. */}
    <ellipse cx={132} cy={514} rx={44} ry={24} fill={PAL.navyDeep} stroke={PAL.ink} strokeWidth={2} />
    <ellipse cx={126} cy={508} rx={20} ry={9} fill={PAL.navyPanel} />

    {/* Nameplate, half off the left edge like the reference. */}
    <polygon points="-70,592 96,566 96,700 -70,726" fill="#141C3A" stroke={PAL.cream} strokeWidth={2} />
    <text x={-30} y={618} fontFamily={FONT_SMALL} fontWeight={700} fontSize={19} fill={PAL.goldHi}>
      ENGINEERED
    </text>
    <text x={-30} y={644} fontFamily={FONT_SMALL} fontWeight={700} fontSize={19} fill={PAL.goldHi}>
      WITHIN 1
    </text>
    <rect x={-30} y={656} width={104} height={5} fill={PAL.goldDeep} />

    {/* Motor window on the flank. */}
    <circle cx={185} cy={660} r={158} fill={PAL.steel} stroke={PAL.ink} strokeWidth={4} />
    <circle cx={185} cy={660} r={150} fill={PAL.navyDeep} stroke={PAL.ink} strokeWidth={3} />
    <g clipPath="url(#side-window)">
      {/* Copper coils wrap the top and bottom of the stator. */}
      <rect x={30} y={498} width={312} height={66} fill={PAL.orange} />
      <rect x={30} y={498} width={312} height={14} fill={PAL.copper} opacity={0.8} />
      <rect x={30} y={756} width={312} height={66} fill={PAL.orange} />
      <rect x={30} y={808} width={312} height={14} fill={PAL.brownDeep} opacity={0.5} />

      {/* Magnet bar: blue pole on top (S), red pole below (N). */}
      <rect x={36} y={580} width={300} height={78} fill="#4E77D8" stroke={PAL.ink} strokeWidth={3} />
      <rect x={36} y={662} width={300} height={78} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
      <rect x={42} y={586} width={288} height={14} fill={PAL.white} opacity={0.28} />
      <rect x={42} y={704} width={288} height={12} fill={PAL.ink} opacity={0.22} />

      <text
        x={132}
        y={622}
        textAnchor="middle"
        fontFamily={FONT_SMALL}
        fontWeight={700}
        fontSize={48}
        fill={PAL.cream}
        stroke={PAL.ink}
        strokeWidth={6}
        paintOrder="stroke"
      >
        S
      </text>
      <text
        x={132}
        y={704}
        textAnchor="middle"
        fontFamily={FONT_SMALL}
        fontWeight={700}
        fontSize={48}
        fill={PAL.cream}
        stroke={PAL.ink}
        strokeWidth={6}
        paintOrder="stroke"
      >
        N
      </text>

      {/* Shaft, clipped by the glass, then again outside it. */}
      <rect x={110} y={644} width={240} height={32} fill={PAL.steel} stroke={PAL.ink} strokeWidth={2} />
      <rect x={110} y={644} width={240} height={9} fill={PAL.steelBright} />

      {/* Hub on the shaft. */}
      <circle cx={185} cy={660} r={34} fill={PAL.steel} stroke={PAL.ink} strokeWidth={3} />
      <circle cx={185} cy={660} r={24} fill={PAL.steelBright} />
      <circle cx={185} cy={660} r={9} fill={PAL.steelDark} />
    </g>
    <circle cx={185} cy={660} r={150} fill="none" stroke={PAL.ink} strokeWidth={3} />
    <rect x={330} y={644} width={150} height={32} fill={PAL.steel} stroke={PAL.ink} strokeWidth={2} />
    <rect x={330} y={644} width={150} height={9} fill={PAL.steelBright} />

    {/* Gold 18V plate. */}
    <rect x={148} y={862} width={78} height={40} rx={4} fill={PAL.gold} stroke={PAL.ink} strokeWidth={3} />
    <text
      x={187}
      y={890}
      textAnchor="middle"
      fontFamily={FONT_SMALL}
      fontWeight={700}
      fontSize={24}
      fill={PAL.ink}
    >
      18V
    </text>

    {/* Grip, trigger and heel pads. */}
    <rect x={54} y={1000} width={124} height={300} fill={PAL.gold} stroke={PAL.ink} strokeWidth={3} />
    <rect x={66} y={1012} width={10} height={268} fill={PAL.goldHi} opacity={0.7} />
    <rect x={146} y={1006} width={10} height={280} fill={PAL.goldDeep} opacity={0.8} />
    <rect x={222} y={892} width={50} height={122} rx={8} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
    <rect x={230} y={898} width={10} height={104} fill={PAL.redHi} />
    <ellipse cx={132} cy={1112} rx={30} ry={44} fill={PAL.navyEdge} stroke={PAL.ink} strokeWidth={3} />
    <ellipse cx={278} cy={1006} rx={26} ry={40} fill={PAL.steelDark} stroke={PAL.ink} strokeWidth={3} />
  </g>
);

/** Clip id lives here so the scene can mount it once. */
export const SideDrillDefs: React.FC = () => (
  <defs>
    <clipPath id="side-window">
      <circle cx={185} cy={660} r={150} />
    </clipPath>
  </defs>
);
