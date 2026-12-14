import React from 'react';
import {FONT_BANNER, FONT_SMALL, PAL} from '../../template/theme';
import {ArcSparks, Rivet, SparkField, SvgGlow} from './primitives';

/**
 * Scene 6 art: the deep cutaway (f041-f044), the loose clutch (f045-f048) and
 * the x-ray (f049/f050).
 *
 * The cutaway is one drawing used twice: `xray` drops the body panels to a
 * translucent tint and lifts the yellow contour, so every internal - armature,
 * stator shoes, brushes, coils, collar, jaws, wires, PCB, cells - is on screen
 * at the same time. Everything is authored at z 1, so the camera in `Scene6`
 * only ever scales the finished drawing.
 */

const AX = 415;

/** Screen-space anchors for the three callouts (world = screen at z 1). */
export const TRIGGER_ANCHOR = {x: 296, y: 582} as const;
export const BATTERY_ANCHOR = {x: 352, y: 954} as const;
export const CHIP_ANCHOR = {x: 284, y: 838} as const;

const BOLTS = [56, 138, 220, 302, 384, 466, 548, 630, 712, 794, 876, 958, 1040, 1122, 1204];

/** Brown girder wall on the right, with the hand-scrawled x2 decal. */
const Wall: React.FC = () => (
  <g>
    <path
      d="M 566 -40 C 436 300 366 760 304 1320 L 760 1320 L 760 -40 Z"
      fill={PAL.brownDeep}
      opacity={0.9}
    />
    <path
      d="M 610 -40 C 480 300 414 760 358 1320"
      fill="none"
      stroke={PAL.brownMid}
      strokeWidth={16}
      opacity={0.45}
    />
    <path
      d="M 524 -40 C 398 320 332 760 270 1320"
      fill="none"
      stroke={PAL.brownNight}
      strokeWidth={10}
      opacity={0.55}
    />
    <text
      x={506}
      y={918}
      fontFamily={FONT_BANNER}
      fontSize={38}
      fill={PAL.gold}
      stroke={PAL.ink}
      strokeWidth={5}
      paintOrder="stroke"
      transform="rotate(-8 506 900)"
      opacity={0.92}
    >
      x2
    </text>
  </g>
);

const IBeam: React.FC = () => (
  <g>
    <rect x={648} y={-40} width={16} height={1360} fill={PAL.goldHi} />
    <rect x={664} y={-40} width={10} height={1360} fill={PAL.goldDeep} />
    <rect x={674} y={-40} width={90} height={1360} fill={PAL.gold} />
    <rect x={674} y={-40} width={8} height={1360} fill={PAL.goldDark} opacity={0.6} />
    {BOLTS.map((y) => (
      <g key={y}>
        <rect x={686} y={y - 8} width={36} height={16} fill={PAL.goldDeep} stroke={PAL.ink} strokeWidth={2} />
        <Rivet x={674} y={y} r={22} />
      </g>
    ))}
  </g>
);

/** Warm shockwave rings spreading off the bit's bite. */
const Shockwave: React.FC<{frame: number}> = ({frame}) => {
  const p = (frame % 14) / 14;
  return (
    <g fill="none" stroke={PAL.goldHi}>
      <ellipse cx={654} cy={AX} rx={26 + 20 * p} ry={38 + 34 * p} strokeWidth={4} opacity={0.5 * (1 - p)} />
      <ellipse cx={654} cy={AX} rx={46 + 40 * p} ry={62 + 58 * p} strokeWidth={3} opacity={0.32 * (1 - p)} />
      <ellipse cx={654} cy={AX} rx={74 + 58 * p} ry={100 + 84 * p} strokeWidth={2} opacity={0.18 * (1 - p)} />
    </g>
  );
};

/** Stator shoes, armature and brushes behind the four coil hoops. */
const Motor: React.FC = () => (
  <g>
    <rect x={104} y={330} width={198} height={30} fill={PAL.steelDark} />
    <rect x={104} y={470} width={198} height={30} fill={PAL.steelDark} />
    {[116, 148, 180, 212, 244, 276].map((x) => (
      <g key={x}>
        <rect x={x} y={334} width={22} height={22} fill={PAL.copper} opacity={0.9} />
        <rect x={x} y={474} width={22} height={22} fill={PAL.copper} opacity={0.9} />
      </g>
    ))}
    <rect x={100} y={360} width={26} height={110} fill={PAL.steelDark} />
    <rect x={280} y={360} width={26} height={110} fill={PAL.steelDark} />

    <rect x={152} y={366} width={126} height={98} rx={10} fill="#7E4A72" stroke={PAL.ink} strokeWidth={2} />
    <rect x={152} y={366} width={126} height={14} rx={7} fill="#A8709A" opacity={0.9} />
    <rect x={152} y={446} width={126} height={14} rx={7} fill="#4A2A44" opacity={0.9} />
    {[170, 198, 226, 254].map((x) => (
      <rect key={x} x={x} y={376} width={7} height={78} fill="#3E2238" opacity={0.45} />
    ))}
    <rect x={142} y={360} width={16} height={110} fill={PAL.copper} stroke={PAL.ink} strokeWidth={2} />
    <rect x={272} y={360} width={16} height={110} fill={PAL.copper} stroke={PAL.ink} strokeWidth={2} />
    <rect x={116} y={410} width={186} height={10} fill={PAL.steelBright} />
    <rect x={122} y={386} width={12} height={58} fill={PAL.steel} stroke={PAL.ink} strokeWidth={2} />
    <rect x={294} y={386} width={12} height={58} fill={PAL.steel} stroke={PAL.ink} strokeWidth={2} />
  </g>
);

const Can: React.FC = () => (
  <g>
    <rect x={302} y={336} width={84} height={158} rx={8} fill={PAL.steelDark} stroke={PAL.ink} strokeWidth={3} />
    {[308, 318, 328, 338, 348, 358, 368, 378].map((x) => (
      <rect key={x} x={x} y={342} width={5} height={146} fill={PAL.steel} opacity={0.85} />
    ))}
    <ellipse cx={392} cy={AX} rx={22} ry={92} fill={PAL.steelDark} stroke={PAL.ink} strokeWidth={3} />
    <ellipse cx={392} cy={AX} rx={12} ry={70} fill={PAL.steel} opacity={0.7} />
  </g>
);

const Jaws: React.FC = () => (
  <g strokeLinecap="round">
    {[-38, 6, 50].map((dy, i) => (
      <g key={dy}>
        <line x1={556} y1={AX + dy} x2={596} y2={AX + dy * 0.78} stroke={PAL.ink} strokeWidth={26} />
        <line
          x1={556}
          y1={AX + dy}
          x2={596}
          y2={AX + dy * 0.78}
          stroke={i === 1 ? PAL.steelBright : PAL.steel}
          strokeWidth={21}
        />
      </g>
    ))}
  </g>
);

/** Coils, numbered collar, end plate, jaws, cone, bit. */
const Front: React.FC = () => (
  <g>
    {[398, 420, 442, 464].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={AX} rx={21} ry={90} fill="none" stroke={PAL.steelDark} strokeWidth={16} />
        <ellipse cx={x} cy={AX} rx={19} ry={86} fill="none" stroke={PAL.steel} strokeWidth={9} />
        <ellipse cx={x} cy={AX - 6} rx={13} ry={74} fill="none" stroke={PAL.steelBright} strokeWidth={3} />
      </g>
    ))}
    <ellipse cx={474} cy={AX} rx={22} ry={90} fill="none" stroke={PAL.copper} strokeWidth={14} />
    <rect x={478} y={AX - 92} width={44} height={184} fill={PAL.gold} stroke={PAL.ink} strokeWidth={3} />
    <rect x={482} y={AX - 86} width={10} height={172} fill={PAL.goldHi} />
    <ellipse cx={522} cy={AX} rx={18} ry={92} fill={PAL.goldDeep} stroke={PAL.ink} strokeWidth={2} />
    {[
      {v: 6, y: 344},
      {v: 5, y: 388},
      {v: 4, y: 432},
      {v: 3, y: 476},
    ].map((n) => (
      <text
        key={n.v}
        x={502}
        y={n.y}
        textAnchor="middle"
        fontFamily={FONT_SMALL}
        fontWeight={700}
        fontSize={24}
        fill={PAL.ink}
      >
        {n.v}
      </text>
    ))}
    <ellipse cx={542} cy={AX} rx={20} ry={92} fill={PAL.navyEdge} stroke={PAL.ink} strokeWidth={3} />
    <ellipse cx={556} cy={AX} rx={22} ry={86} fill="none" stroke={PAL.copper} strokeWidth={16} />
    <Jaws />
    <polygon
      points={`572,${AX - 54} 618,${AX - 22} 618,${AX + 22} 572,${AX + 54}`}
      fill={PAL.steel}
      stroke={PAL.ink}
      strokeWidth={3}
    />
    <polygon points={`572,${AX - 54} 618,${AX - 22} 618,${AX - 10} 572,${AX - 30}`} fill={PAL.steelBright} />
    <polygon
      points={`612,${AX - 14} 650,${AX - 8} 658,${AX - 3} 658,${AX + 3} 650,${AX + 8} 612,${AX + 14}`}
      fill={PAL.steelBright}
      stroke={PAL.ink}
      strokeWidth={3}
    />
  </g>
);

/** Wires, chip and the six cells in the open pack. */
const Electronics: React.FC<{frame: number}> = ({frame}) => {
  const led = 0.7 + 0.3 * Math.sin(frame * 0.4);
  return (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 70 + i * 47;
        return (
          <g key={i}>
            <rect x={x} y={920} width={44} height={84} rx={20} fill="#5B78C8" stroke={PAL.ink} strokeWidth={3} />
            <rect x={x + 6} y={930} width={11} height={60} rx={5} fill="#8FA6E8" />
            <rect x={x + 7} y={958} width={30} height={11} fill={PAL.cream} opacity={0.8} />
            <ellipse cx={x + 22} cy={924} rx={18} ry={7} fill={PAL.white} opacity={0.3} />
          </g>
        );
      })}
      <rect x={196} y={812} width={196} height={56} rx={4} fill="#1E7A40" stroke={PAL.ink} strokeWidth={3} />
      <rect x={204} y={818} width={180} height={12} fill="#3AB868" opacity={0.5} />
      <rect x={250} y={828} width={48} height={22} fill={PAL.ink} />
      <rect x={254} y={832} width={40} height={6} fill={PAL.steelDark} />
      <circle cx={340} cy={828} r={15} fill={PAL.white} opacity={led * 0.22} />
      <circle cx={340} cy={828} r={8} fill={PAL.white} opacity={led} />
    </g>
  );
};

const Wires: React.FC = () => (
  <g fill="none" strokeWidth={7} strokeLinecap="round">
    <path d="M 268 508 L 268 706 L 272 824" stroke={PAL.ink} />
    <path d="M 288 508 L 288 704 L 292 824" stroke={PAL.mint} />
    <path d="M 308 508 L 308 702 L 312 824" stroke={PAL.gold} />
    <path d="M 328 508 L 328 700 L 334 820" stroke={PAL.red} />
  </g>
);

const XrayHalo: React.FC = () => (
  <g fill="none" stroke={PAL.goldHi} strokeWidth={10} opacity={0.18}>
    <rect x={86} y={312} width={220} height={222} rx={46} />
    <polygon points="238,498 342,498 342,704 310,812 240,812" />
    <rect x={54} y={896} width={310} height={162} rx={18} />
  </g>
);

/** The drill itself. `xray` turns the panels into tinted glass. */
const DrillBody: React.FC<{xray: boolean; frame: number}> = ({xray, frame}) => {
  const fill = xray ? 0.16 : 0.95;
  const edge = xray ? 0.55 : 1;
  return (
    <g>
      {xray ? <XrayHalo /> : null}

      {/* Grip and pack shell. */}
      <polygon
        points="238,498 342,498 342,704 310,812 240,812"
        fill={PAL.navyEdge}
        fillOpacity={fill}
        stroke={PAL.gold}
        strokeOpacity={edge}
        strokeWidth={xray ? 2 : 3}
      />
      <rect
        x={54}
        y={896}
        width={310}
        height={162}
        rx={18}
        fill={PAL.navyEdge}
        fillOpacity={fill}
        stroke={PAL.gold}
        strokeOpacity={edge}
        strokeWidth={xray ? 2 : 3}
      />
      <polygon
        points="66,866 358,866 344,906 80,906"
        fill={PAL.gold}
        fillOpacity={xray ? 0.22 : 1}
        stroke={PAL.ink}
        strokeWidth={2}
      />
      <Electronics frame={frame} />
      <Wires />
      <rect x={292} y={545} width={44} height={74} rx={6} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
      <rect x={298} y={551} width={9} height={58} fill={PAL.redHi} />

      {/* Head shell, then the motor. */}
      <rect
        x={86}
        y={312}
        width={220}
        height={222}
        rx={46}
        fill={PAL.navyDeep}
        fillOpacity={xray ? 0.1 : 0.96}
        stroke={PAL.gold}
        strokeOpacity={edge}
        strokeWidth={xray ? 2 : 3}
      />
      <Motor />
      <Can />
      <Front />
    </g>
  );
};

/** f041-f044: the deep cutaway, bit biting the girder. */
export const DrillCutaway: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <Wall />
    <IBeam />
    <Shockwave frame={frame} />
    <DrillBody xray={false} frame={frame} />
    <SparkField frame={frame} x={650} y={AX} count={10} spread={190} />
    <ArcSparks frame={frame} x={652} y={AX} count={4} />
    <SvgGlow id="s6-bite" x={650} y={AX} r={112} opacity={0.8} />
  </g>
);

/** f049/f050: the same drill, translucent, every internal showing. */
export const DrillXray: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <Wall />
    <IBeam />
    <DrillBody xray frame={frame} />
    <SvgGlow id="s6-xray" x={650} y={AX} r={86} opacity={0.32} />
  </g>
);

/* ------------------------------------------------------------------ */
/* f045-f048: the loose clutch, punched in.                            */
/* ------------------------------------------------------------------ */

const CY = 610;

export const CLUTCH_FORCE_ANCHOR = {x: 292, y: 748} as const;

export const ClutchView: React.FC<{frame: number}> = ({frame}) => (
  <g>
    <Wall />
    <IBeam />

    {/* Spring pack running off the left edge. */}
    {[32, 60, 88, 116, 144].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={CY} rx={26} ry={152} fill="none" stroke={PAL.steelDark} strokeWidth={17} />
        <ellipse cx={x} cy={CY} rx={24} ry={146} fill="none" stroke={PAL.steel} strokeWidth={9} />
        <ellipse cx={x} cy={CY - 8} rx={17} ry={128} fill="none" stroke={PAL.steelBright} strokeWidth={3} />
      </g>
    ))}

    {/* Numbered collar. */}
    <rect x={168} y={CY - 148} width={110} height={296} fill={PAL.gold} stroke={PAL.ink} strokeWidth={3} />
    <rect x={172} y={CY - 142} width={11} height={284} fill={PAL.goldHi} />
    <ellipse cx={278} cy={CY} rx={18} ry={148} fill={PAL.goldDeep} stroke={PAL.ink} strokeWidth={2} />
    {[
      {v: 6, y: 498},
      {v: 5, y: 588},
      {v: 4, y: 678},
      {v: 3, y: 768},
    ].map((n) => (
      <text
        key={n.v}
        x={226}
        y={n.y}
        textAnchor="middle"
        fontFamily={FONT_SMALL}
        fontWeight={700}
        fontSize={26}
        fill={PAL.ink}
      >
        {n.v}
      </text>
    ))}

    {/* End plate and the clutch cone. */}
    <ellipse cx={300} cy={CY} rx={30} ry={152} fill={PAL.navyEdge} stroke={PAL.ink} strokeWidth={3} />
    <ellipse cx={302} cy={CY} rx={20} ry={128} fill={PAL.navyDeep} />
    <polygon
      points={`330,${CY - 44} 520,${CY - 24} 520,${CY + 24} 330,${CY + 44}`}
      fill={PAL.navyDeep}
      opacity={0.8}
    />

    {/* Three open jaws. */}
    <g strokeLinecap="round">
      {[
        {x: 528, y: CY - 62},
        {x: 542, y: CY},
        {x: 528, y: CY + 62},
      ].map((t) => (
        <g key={t.y}>
          <line x1={392} y1={CY} x2={t.x} y2={t.y} stroke={PAL.ink} strokeWidth={28} />
          <line x1={392} y1={CY} x2={t.x} y2={t.y} stroke={PAL.steel} strokeWidth={23} />
          <line x1={396} y1={CY - 6} x2={t.x - 4} y2={t.y - 4} stroke={PAL.steelBright} strokeWidth={7} />
        </g>
      ))}
    </g>

    {/* The loose copper ring, floating clear of the collar. */}
    <g transform={`rotate(-12 352 ${CY})`}>
      <ellipse cx={352} cy={CY} rx={48} ry={82} fill="none" stroke={PAL.brownMid} strokeWidth={40} />
      <ellipse cx={352} cy={CY} rx={48} ry={82} fill="none" stroke={PAL.copper} strokeWidth={30} />
      <ellipse cx={352} cy={CY} rx={48} ry={82} fill="none" stroke={PAL.ink} strokeWidth={2} opacity={0.45} />
      <path d={`M 318 ${CY - 52} A 48 82 0 0 1 380 ${CY - 44}`} stroke={PAL.goldHi} strokeWidth={8} fill="none" opacity={0.9} />
    </g>

    {/* Bit. */}
    <polygon
      points={`508,${CY - 14} 636,${CY - 22} 644,${CY - 16} 644,${CY + 2} 636,${CY + 8} 508,${CY}`}
      fill={PAL.steelBright}
      stroke={PAL.ink}
      strokeWidth={3}
    />
    <polygon points={`516,${CY} 636,${CY + 8} 644,${CY + 2} 644,${CY + 12} 636,${CY + 20} 516,${CY + 10}`} fill={PAL.steel} opacity={0.9} />
    <polygon points={`636,${CY - 22} 656,${CY - 10} 656,${CY} 636,${CY + 8}`} fill={PAL.steelDark} stroke={PAL.ink} strokeWidth={2} />

    {/* Pale contour the reference draws around the open clutch. */}
    <polygon
      points={`370,${CY - 56} 500,${CY - 82} 646,${CY - 24} 652,${CY + 16} 500,${CY + 66} 370,${CY + 54}`}
      fill="none"
      stroke={PAL.cream}
      strokeWidth={2}
      opacity={0.5}
    />
    <polygon
      points={`596,${CY - 30} 650,${CY - 20} 656,${CY + 6} 600,${CY + 22}`}
      fill="none"
      stroke={PAL.cream}
      strokeWidth={2}
      opacity={0.35}
    />

    <SparkField frame={frame} x={648} y={CY} count={8} spread={170} />
    <ArcSparks frame={frame} x={650} y={CY} count={3} />
    <SvgGlow id="s6-clutch" x={648} y={CY} r={86} opacity={0.55} />
  </g>
);
