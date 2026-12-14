import React from 'react';
import {FONT_BANNER, FONT_SMALL, PAL} from '../../template/theme';
import {ArcSparks, Rivet, SparkField, SvgGlow, hash} from './primitives';
import {DrillCutaway} from './Scene6Drill';
import {DrillModel, drillCamAt} from './model/DrillModel';

/**
 * Scene 7 art: the blazing finale (f051-f055).
 *
 * Three drawings, cut between on the white flashes:
 *  - `FinaleStampShot` (750-761): the same cutaway as f050 at REAL SPEED, with
 *    the red REAL SPEED stamp slapped over the battery and the contact bloom
 *    pushed to the maximum (f051).
 *  - `FinaleBitShot` (762-778): extreme close-up, the bit driving the screw
 *    home while the chuck smears to the left (f052).
 *  - `FinaleWide` (779-818): pull back onto the riveted FOLLOW billboard
 *    column mounted on the girder (f053-f055).
 *
 * Everything is authored in screen space at z 1, so the camera in `Scene7`
 * only scales the finished drawings.
 */

/* ------------------------------------------------------------------ */
/* f051: REAL SPEED stamp over the cutaway.                            */
/* ------------------------------------------------------------------ */

const REAL_X = 194;
const REAL_Y = 812;
const REAL_TILT = -4;

const StampLine: React.FC<{y: number; size: number; text: string}> = ({y, size, text}) => (
  <text
    x={REAL_X}
    y={y}
    textAnchor="middle"
    fontFamily={FONT_BANNER}
    fontSize={size}
    fill={PAL.red}
    stroke={PAL.cream}
    strokeWidth={13}
    paintOrder="stroke"
    letterSpacing={1}
  >
    {text}
  </text>
);

const RealSpeedStamp: React.FC = () => (
  <g transform={`rotate(${REAL_TILT} ${REAL_X} 872)`}>
    {/* Baked drop shadow, then the cream outline and the red face. */}
    <g transform="translate(8 11)" opacity={0.55}>
      <StampLine y={REAL_Y + 54} size={84} text="REAL" />
      <StampLine y={REAL_Y + 148} size={96} text="SPEED" />
    </g>
    <StampLine y={REAL_Y + 54} size={84} text="REAL" />
    <StampLine y={REAL_Y + 148} size={96} text="SPEED" />
  </g>
);

export const FinaleStampShot: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <DrillCutaway frame={frame} />

    {/* Real speed: the bite is white-hot, the bloom is the biggest in the reel. */}
    <SvgGlow id="s7-bloom-outer" x={650} y={415} r={250} opacity={1} />
    <SvgGlow id="s7-bloom-inner" x={650} y={415} r={116} opacity={0.95} />
    <circle cx={650} cy={415} r={20} fill={PAL.white} />
    <circle cx={650} cy={415} r={10} fill={PAL.white} />
    <SparkField frame={frame} x={650} y={430} count={30} spread={340} />
    <ArcSparks frame={frame} x={650} y={415} count={9} />

    <RealSpeedStamp />
  </g>
);

/* ------------------------------------------------------------------ */
/* f052: the bit driving the screw home.                               */
/* ------------------------------------------------------------------ */

const CY = 600;
const PLATE_X = 478;

const BitWall: React.FC = () => (
  <g>
    <rect x={0} y={0} width={720} height={1280} fill={PAL.brownNight} />
    <rect x={0} y={0} width={150} height={1280} fill={PAL.brownDeep} opacity={0.85} />
    <rect x={150} y={0} width={120} height={1280} fill={PAL.brown} opacity={0.9} />
    <rect x={270} y={0} width={208} height={1280} fill={PAL.brownMid} opacity={0.75} />
    <rect x={146} y={0} width={7} height={1280} fill={PAL.brownNight} opacity={0.8} />
    <rect x={266} y={0} width={7} height={1280} fill={PAL.brownNight} opacity={0.8} />
    <line x1={0} y1={210} x2={470} y2={452} stroke={PAL.brownNight} strokeWidth={9} opacity={0.8} />
    <line x1={0} y1={930} x2={470} y2={1172} stroke={PAL.brownNight} strokeWidth={9} opacity={0.8} />
    {/* Concentric stress rings behind the contact. */}
    <ellipse cx={520} cy={CY} rx={430} ry={340} fill="none" stroke={PAL.brown} strokeWidth={36} opacity={0.42} />
    <ellipse cx={520} cy={CY} rx={324} ry={250} fill="none" stroke={PAL.copper} strokeWidth={16} opacity={0.16} />
    <ellipse cx={520} cy={CY} rx={228} ry={176} fill="none" stroke={PAL.brown} strokeWidth={22} opacity={0.36} />
  </g>
);

const BitGirder: React.FC = () => (
  <g>
    <rect x={PLATE_X - 10} y={-40} width={22} height={1360} fill={PAL.goldHi} />
    <rect x={PLATE_X + 12} y={-40} width={10} height={1360} fill={PAL.goldDeep} />
    <rect x={PLATE_X + 22} y={-40} width={118} height={1360} fill={PAL.gold} />
    <rect x={PLATE_X + 22} y={-40} width={8} height={1360} fill={PAL.goldDark} opacity={0.5} />
    <rect x={PLATE_X + 132} y={-40} width={14} height={1360} fill={PAL.goldDeep} />
    {/* The billboard column, just off the right edge. */}
    <rect x={PLATE_X + 150} y={-40} width={96} height={1360} fill={PAL.navyEdge} />
    <rect x={PLATE_X + 150} y={-40} width={10} height={1360} fill={PAL.goldDark} />
    {[-20, 100, 220, 340, 460, 580, 700, 820, 940, 1060, 1180].map((y) => (
      <Rivet key={y} x={PLATE_X + 48} y={y} r={22} />
    ))}
  </g>
);

/** Screw head with flange, turning and advancing into the plate, 762-772. */
const ScrewHome: React.FC<{frame: number}> = ({frame}) => {
  const t = Math.min(1, Math.max(0, (frame - 762) / 10));
  const e = t * t * (3 - 2 * t);
  const cx = 404 + 44 * e;
  const ang = 620 * e;
  return (
    <g>
      <defs>
        <clipPath id="s7-screw">
          <ellipse cx={cx} cy={CY} rx={34} ry={28} />
        </clipPath>
      </defs>
      {/* Thread disappearing into the plate. */}
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cx={cx + 44 + i * 12}
          cy={CY}
          rx={13}
          ry={27 - i * 4}
          fill="none"
          stroke={i === 0 ? PAL.steelBright : PAL.steel}
          strokeWidth={7}
        />
      ))}
      {/* Flange washer. */}
      <ellipse cx={cx} cy={CY} rx={50} ry={40} fill={PAL.steelDark} stroke={PAL.ink} strokeWidth={3} />
      <ellipse cx={cx - 4} cy={CY - 4} rx={42} ry={33} fill={PAL.steel} />
      <ellipse cx={cx - 8} cy={CY - 8} rx={26} ry={20} fill={PAL.steelBright} />
      {/* Head and its cross slot. */}
      <ellipse cx={cx} cy={CY} rx={30} ry={25} fill={PAL.steel} stroke={PAL.ink} strokeWidth={3} />
      <g clipPath="url(#s7-screw)">
        <g transform={`rotate(${ang} ${cx} ${CY})`}>
          <rect x={cx - 32} y={CY - 5} width={64} height={10} fill={PAL.steelDark} />
          <rect x={cx - 5} y={CY - 32} width={10} height={64} fill={PAL.steelDark} />
        </g>
      </g>
      <ellipse cx={cx} cy={CY} rx={5} ry={5} fill={PAL.ink} />
    </g>
  );
};

/** Checkered motion smear trailing off the chuck to the left. */
const SmearStreaks: React.FC = () => {
  const chips: React.ReactNode[] = [];
  for (let row = 0; row < 10; row++) {
    const y = CY - 200 + row * 44;
    const len = 170 + ((row * 53) % 110);
    for (let x = 300 - len; x < 300; x += 8) {
      const seed = hash(x + 7, row + 3);
      if (seed % 3 === 0) {
        continue;
      }
      chips.push(
        <rect
          key={`${row}-${x}`}
          x={x}
          y={y}
          width={6}
          height={5}
          fill={PAL.steelBright}
          opacity={0.08 + ((seed >>> 5) % 18) / 100}
        />,
      );
    }
  }
  return <g>{chips}</g>;
};

const ChuckCone: React.FC = () => (
  <g>
    {/* Drum body running off the left edge. */}
    <rect x={-120} y={CY - 186} width={230} height={372} fill={PAL.steelDark} stroke={PAL.ink} strokeWidth={3} />
    <rect x={-120} y={CY - 186} width={230} height={22} fill={PAL.steel} />
    <ellipse cx={104} cy={CY} rx={34} ry={176} fill="none" stroke={PAL.copper} strokeWidth={20} />
    <ellipse cx={104} cy={CY} rx={34} ry={176} fill="none" stroke={PAL.ink} strokeWidth={3} opacity={0.4} />
    {/* The cone itself. */}
    <polygon
      points={`-40,${CY - 226} 292,${CY - 74} 372,${CY - 16} 394,${CY} 372,${CY + 16} 292,${CY + 74} -40,${CY + 226}`}
      fill={PAL.steel}
      stroke={PAL.ink}
      strokeWidth={3}
    />
    <polygon points={`-40,${CY - 226} 292,${CY - 74} 372,${CY - 16} 20,${CY - 152}`} fill={PAL.steelBright} />
    <polygon points={`-40,${CY + 226} 292,${CY + 74} 372,${CY + 16} 20,${CY + 152}`} fill={PAL.steelDark} opacity={0.9} />
    {/* Jaw splits. */}
    {[-0.72, -0.26, 0.26, 0.72].map((k) => (
      <line
        key={k}
        x1={18}
        y1={CY + 180 * k}
        x2={366}
        y2={CY + 16 * k}
        stroke={PAL.steelDark}
        strokeWidth={4}
        opacity={0.55}
      />
    ))}
    {/* Spinning highlight band. */}
    <path d={`M 40 ${CY - 118} L 300 ${CY - 60}`} stroke={PAL.white} strokeWidth={6} opacity={0.45} />
    {/* The bit. */}
    <polygon points={`394,${CY - 11} 476,${CY - 9} 476,${CY + 9} 394,${CY + 11}`} fill={PAL.steelBright} stroke={PAL.ink} strokeWidth={3} />
    <polygon points={`394,${CY + 4} 476,${CY + 3} 476,${CY + 9} 394,${CY + 11}`} fill={PAL.steel} opacity={0.9} />
  </g>
);

export const FinaleBitShot: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <BitWall />
    <BitGirder />
    <SmearStreaks />
    <ChuckCone />
    <ScrewHome frame={frame} />

    {/* White-hot tip and the bloom it throws. */}
    <SvgGlow id="s7-bit-outer" x={470} y={CY} r={190} opacity={1} />
    <SvgGlow id="s7-bit-inner" x={470} y={CY} r={88} opacity={0.95} />
    <circle cx={470} cy={CY} r={13} fill={PAL.white} />
    <circle cx={470} cy={CY} r={7} fill={PAL.white} />

    <SparkField frame={frame} x={480} y={CY + 24} count={26} spread={380} />
    <ArcSparks frame={frame} x={480} y={CY} count={9} />
  </g>
);

/* ------------------------------------------------------------------ */
/* f053-f055: pull back onto the framed FOLLOW plate.                  */
/* ------------------------------------------------------------------ */

const SIGN_X = 258;
const SIGN_Y = 312;
const SIGN_W = 406;
const SIGN_H = 816;

const PlanetLogo: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => {
  const teeth: React.ReactNode[] = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    teeth.push(
      <rect
        key={i}
        x={Math.round(x + Math.cos(a) * (r + 2) - 9)}
        y={Math.round(y + Math.sin(a) * (r + 2) - 9)}
        width={18}
        height={18}
        fill={PAL.goldDark}
        stroke={PAL.ink}
        strokeWidth={2}
      />,
    );
  }
  const gears: ReadonlyArray<{dx: number; dy: number; rr: number; fill: string}> = [
    {dx: -28, dy: -54, rr: 30, fill: PAL.steelBright},
    {dx: 66, dy: -18, rr: 32, fill: PAL.steelBright},
    {dx: -62, dy: 28, rr: 28, fill: PAL.steelBright},
    {dx: 30, dy: 58, rr: 31, fill: PAL.steelBright},
    {dx: 2, dy: 0, rr: 27, fill: PAL.red},
  ];
  return (
    <g>
      {teeth}
      <circle cx={x} cy={y} r={r} fill={PAL.gold} stroke={PAL.ink} strokeWidth={4} />
      <circle cx={x} cy={y} r={Math.round(r * 0.84)} fill={PAL.navyEdge} stroke={PAL.goldDeep} strokeWidth={3} />
      {gears.map((g, gi) => {
        const gx = x + g.dx;
        const gy = y + g.dy;
        return (
          <g key={gi}>
            {Array.from({length: 10}, (_, i) => {
              const a = (i / 10) * Math.PI * 2;
              return (
                <rect
                  key={i}
                  x={Math.round(gx + Math.cos(a) * (g.rr * 0.86) - 4)}
                  y={Math.round(gy + Math.sin(a) * (g.rr * 0.86) - 4)}
                  width={8}
                  height={8}
                  fill={g.fill}
                  stroke={PAL.ink}
                  strokeWidth={1}
                />
              );
            })}
            <circle cx={gx} cy={gy} r={g.rr * 0.72} fill={g.fill} stroke={PAL.ink} strokeWidth={3} />
            <circle cx={gx} cy={gy} r={g.rr * 0.3} fill={PAL.navyDeep} stroke={g.fill} strokeWidth={2} />
            <circle cx={gx} cy={gy} r={g.rr * 0.1} fill={PAL.cream} />
          </g>
        );
      })}
    </g>
  );
};

const SignText: React.FC<{y: number; size: number; text: string; fill: string; stroke?: string}> = ({
  y,
  size,
  text,
  fill,
  stroke,
}) => (
  <text
    x={SIGN_X + SIGN_W / 2}
    y={y}
    textAnchor="middle"
    fontFamily={FONT_BANNER}
    fontSize={size}
    fill={fill}
    stroke={stroke}
    strokeWidth={stroke ? 5 : undefined}
    paintOrder="stroke"
    letterSpacing={1}
  >
    {text}
  </text>
);

const Billboard: React.FC<{x: number; y: number; w: number; h: number; full: boolean}> = ({
  x,
  y,
  w,
  h,
  full,
}) => (
  <g>
    <rect x={x + 10} y={y + 12} width={w} height={h} fill={PAL.ink} opacity={0.5} />
    <rect x={x} y={y} width={w} height={h} fill={PAL.goldDeep} stroke={PAL.ink} strokeWidth={3} />
    <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} fill={PAL.gold} />
    <rect x={x + 18} y={y + 18} width={w - 36} height={h - 36} fill={PAL.navyPanel} stroke={PAL.goldDeep} strokeWidth={3} />
    {full ? (
      <g>
        <SignText y={y + 152} size={92} text="FOLLOW" fill={PAL.gold} stroke={PAL.ink} />
        <rect x={x + 88} y={y + 178} width={w - 176} height={58} fill={PAL.red} stroke={PAL.gold} strokeWidth={4} />
        <SignText y={y + 221} size={30} text="FOR MORE" fill={PAL.cream} />
        <SignText y={y + 330} size={74} text="CONTENT" fill={PAL.cream} />
        <SignText y={y + 412} size={74} text="LIKE THIS" fill={PAL.cream} />
        <line x1={x + 92} y1={y + 452} x2={x + w - 92} y2={y + 452} stroke={PAL.gold} strokeWidth={4} />
        <rect x={x + w / 2 - 9} y={y + 443} width={18} height={18} fill={PAL.gold} transform={`rotate(45 ${x + w / 2} ${y + 452})`} />
        <PlanetLogo x={x + w / 2} y={y + 596} r={106} />
        <text
          x={x + w / 2}
          y={y + 764}
          textAnchor="middle"
          fontFamily={FONT_SMALL}
          fontWeight={700}
          fontSize={19}
          fill={PAL.cream}
          letterSpacing={1}
        >
          @ENGINEEREDWITHIN1
        </text>
      </g>
    ) : (
      <SignText y={y + 210} size={92} text="FOLLOW" fill={PAL.gold} stroke={PAL.ink} />
    )}
    {[
      [x + 22, y + 40],
      [x + w - 22, y + 40],
      [x + 22, y + h - 40],
      [x + w - 22, y + h - 40],
      [x + w / 2, y + 22],
      [x + w / 2, y + h - 22],
    ].map(([bx, by]) => (
      <Rivet key={`${bx}-${by}`} x={bx} y={by} r={10} />
    ))}
  </g>
);

const WideGirder: React.FC = () => (
  <g>
    <rect x={150} y={-40} width={20} height={1360} fill={PAL.goldHi} />
    <rect x={170} y={-40} width={10} height={1360} fill={PAL.goldDeep} />
    <rect x={180} y={-40} width={70} height={1360} fill={PAL.gold} />
    <rect x={180} y={-40} width={8} height={1360} fill={PAL.goldDark} opacity={0.5} />
    <rect x={250} y={-40} width={12} height={1360} fill={PAL.goldDeep} />
    {[-20, 120, 260, 420, 580, 740, 900, 1060, 1220].map((y) => (
      <Rivet key={y} x={196} y={y} r={20} />
    ))}
    {/* Narrow right frame column beyond the signs. */}
    <rect x={676} y={-40} width={44} height={1360} fill={PAL.gold} />
    <rect x={676} y={-40} width={8} height={1360} fill={PAL.goldHi} />
  </g>
);

/**
 * The shared model in this shot's local space: tip on the sign's bolt at
 * (330, 415), scaled to the 486 x 606 the old side profile measured on f054.
 */
const FINALE_TIP = {x: 330, y: 415};
const FINALE_ZOOM = 0.96;

/** The sign's mounting bolt, turning as it is driven into the girder. */
const SeatedBolt: React.FC<{spin: number; glowId: string}> = ({spin, glowId}) => (
  <g>
    <ellipse cx={330} cy={415} rx={42} ry={34} fill={PAL.steelDark} stroke={PAL.ink} strokeWidth={3} />
    <ellipse cx={326} cy={411} rx={35} ry={27} fill={PAL.steel} />
    <ellipse cx={322} cy={407} rx={26} ry={19} fill={PAL.steelBright} />
    <g transform={`rotate(${spin} 330 415)`}>
      <rect x={304} y={412} width={52} height={7} fill={PAL.steelDark} />
      <rect x={327} y={389} width={7} height={52} fill={PAL.steelDark} />
    </g>
    <ellipse cx={330} cy={415} rx={5} ry={5} fill={PAL.ink} />
    <SvgGlow id={glowId} x={330} y={415} r={150} opacity={0.75} />
  </g>
);

export const FinaleWide: React.FC<{frame: number; bolt?: number; shake?: boolean}> = ({
  frame,
  bolt = 0,
  shake = false,
}) => {
  const jx = shake ? (hash(frame, 71) % 3) - 1 : 0;
  const jy = shake ? (hash(frame, 72) % 3) - 1 : 0;
  return (
  <g>
    <rect x={0} y={0} width={720} height={1280} fill={PAL.brownDeep} />
    <ellipse cx={620} cy={520} rx={520} ry={420} fill="none" stroke={PAL.brown} strokeWidth={36} opacity={0.35} />
    <ellipse cx={620} cy={520} rx={400} ry={320} fill="none" stroke={PAL.copper} strokeWidth={16} opacity={0.14} />
    <ellipse cx={620} cy={520} rx={286} ry={228} fill="none" stroke={PAL.brown} strokeWidth={24} opacity={0.32} />
    <line x1={0} y1={120} x2={250} y2={340} stroke={PAL.brownNight} strokeWidth={10} opacity={0.7} />
    <line x1={0} y1={960} x2={250} y2={1180} stroke={PAL.brownNight} strokeWidth={10} opacity={0.7} />

    <WideGirder />
    {/* Sign column: the full plate plus the top of the next one. */}
    <g transform={`translate(${jx} ${jy})`}>
      <Billboard x={SIGN_X} y={SIGN_Y} w={SIGN_W} h={SIGN_H} full />
      <Billboard x={SIGN_X} y={SIGN_Y + SIGN_H + 40} w={SIGN_W} h={SIGN_H} full={false} />
    </g>

    <DrillModel frame={frame} cam={drillCamAt(frame, FINALE_TIP, {zoom: FINALE_ZOOM})} />

    <SeatedBolt spin={bolt} glowId="s7-wide" />
    <SparkField frame={frame} x={340} y={430} count={14} spread={240} />
    <ArcSparks frame={frame} x={334} y={415} count={4} />
  </g>
  );
};
