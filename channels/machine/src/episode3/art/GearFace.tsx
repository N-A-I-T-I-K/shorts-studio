import React from 'react';
import {PAL} from '../../template/theme';
import {hash} from './primitives';

/**
 * 3.5-4.0 s: the gearbox from the front, housing cut away. The red carrier is
 * the only saturated element, so the eye lands on it before the motor chapter.
 */

const CX = 322;
const CY = 640;

const Teeth: React.FC<{r: number; n: number}> = ({r, n}) => {
  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.round(CX + Math.cos(a) * r - 9);
    const y = Math.round(CY + Math.sin(a) * r - 7);
    nodes.push(
      <rect key={i} x={x} y={y} width={18} height={14} fill={PAL.steel} stroke={PAL.ink} strokeWidth={1} />,
    );
  }
  return <g>{nodes}</g>;
};

export const GearFace: React.FC<{frame: number}> = ({frame}) => {
  /* The carrier ticks round one arm per frame group — reads as real rotation. */
  const spin = ((hash(frame, 3) >>> 5) % 90) + frame * 6;

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={720} height={1280} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
        {/* Yellow housing. */}
        <polygon points="-40,388 220,352 468,404 468,1180 -40,1210" fill={PAL.gold} />
        <polygon points="-40,388 220,352 468,404 468,428 -40,420" fill={PAL.goldHi} />
        <polygon points="-40,1160 468,1140 468,1180 -40,1210" fill={PAL.goldDeep} />
        {/* Trigger and grip. */}
        <rect x={228} y={900} width={96} height={196} rx={10} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
        <rect x={238} y={906} width={20} height={170} fill={PAL.redHi} />
        <rect x={150} y={1080} width={190} height={220} fill={PAL.steelDark} stroke={PAL.ink} strokeWidth={3} />
        {/* Vent and nameplate. */}
        <ellipse cx={112} cy={520} rx={42} ry={26} fill={PAL.navyDeep} stroke={PAL.ink} strokeWidth={2} />
        <polygon points="-40,650 118,640 118,760 -40,780" fill="#141C3A" stroke={PAL.cream} strokeWidth={2} />

        {/* Gearbox face. */}
        <circle cx={CX} cy={CY} r={252} fill={PAL.copper} stroke={PAL.ink} strokeWidth={4} />
        <circle cx={CX} cy={CY} r={236} fill="none" stroke={PAL.goldDeep} strokeWidth={8} />
        <circle cx={CX} cy={CY} r={218} fill={PAL.steelDark} />
        <Teeth r={220} n={26} />
        <circle cx={CX} cy={CY} r={190} fill={PAL.navyPanel} stroke={PAL.ink} strokeWidth={3} />
        <circle cx={CX} cy={CY} r={168} fill={PAL.steel} stroke={PAL.ink} strokeWidth={3} />
        <circle cx={CX} cy={CY} r={150} fill={PAL.steelDark} />
        <Teeth r={146} n={18} />

        {/* Red carrier cross. */}
        <g transform={`rotate(${Math.round(spin) % 360} ${CX} ${CY})`}>
          <rect x={CX - 26} y={CY - 118} width={52} height={236} rx={24} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
          <rect x={CX - 118} y={CY - 26} width={236} height={52} rx={24} fill={PAL.red} stroke={PAL.ink} strokeWidth={3} />
        </g>
        <circle cx={CX} cy={CY} r={24} fill={PAL.white} stroke={PAL.ink} strokeWidth={3} />
        <circle cx={CX - 6} cy={CY - 6} r={9} fill={PAL.cream} />
      </svg>
    </div>
  );
};
