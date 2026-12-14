import React from 'react';
import {PAL} from '../../template/theme';
import {SvgGlow} from './primitives';

/**
 * 3.0-3.5 s: the hero chuck, side on, against flat navy. No girder, no sparks —
 * the reference clears the frame and lets the spinning collar carry the cut.
 */

export const ChuckHero: React.FC<{frame: number}> = ({frame}) => (
  <div style={{position: 'absolute', inset: 0}}>
    <svg width={720} height={1280} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
      {/* Drill body, cropped at the left edge. */}
      <polygon points="-40,392 70,372 70,820 -40,842" fill={PAL.gold} />
      <polygon points="-40,392 70,372 70,404 -40,424" fill={PAL.goldHi} />
      <polygon points="-40,800 70,782 70,820 -40,842" fill={PAL.goldDeep} />

      {/* Black coupling ring, then the silver collar. */}
      <rect x={64} y={398} width={44} height={396} fill={PAL.ink} />
      <rect x={64} y={398} width={10} height={396} fill={PAL.cream} opacity={0.55} />
      <rect x={104} y={424} width={34} height={344} fill={PAL.steel} />
      <rect x={104} y={424} width={8} height={344} fill={PAL.steelBright} />

      {/* Knurled chuck body. */}
      <rect x={134} y={448} width={196} height={300} fill={PAL.steelDark} />
      {Array.from({length: 7}).map((_, i) => (
        <rect key={i} x={144 + i * 26} y={452} width={7} height={292} fill={PAL.steelOff} opacity={0.85} />
      ))}
      <rect x={134} y={448} width={196} height={12} fill={PAL.steel} opacity={0.5} />
      <rect x={134} y={742} width={196} height={14} fill={PAL.ink} opacity={0.5} />

      {/* Gold grip band. */}
      <rect x={134} y={654} width={196} height={44} fill={PAL.gold} />
      <rect x={134} y={654} width={196} height={8} fill={PAL.goldHi} />
      <rect x={134} y={690} width={196} height={8} fill={PAL.goldDeep} />

      {/* Tapered nose and bit. */}
      <polygon points="330,452 452,516 452,684 330,748" fill={PAL.steelBright} />
      <polygon points="330,660 452,684 452,690 330,748" fill={PAL.steelDark} />
      <rect x={452} y={548} width={40} height={104} fill={PAL.steelDark} stroke={PAL.ink} strokeWidth={2} />
      <rect x={488} y={576} width={248} height={34} fill={PAL.steel} />
      <rect x={488} y={576} width={248} height={9} fill={PAL.steelBright} />
      <rect x={700} y={572} width={34} height={42} fill={PAL.steelBright} stroke={PAL.ink} strokeWidth={2} />

      {/* Baked key light from the upper left, the episode's only light cue. */}
      <SvgGlow id="hero-glow" x={150} y={430} r={260} opacity={0.12} />

      {/* One-frame spin smear on the collar. */}
      {frame % 3 === 0 ? <rect x={140} y={486} width={184} height={4} fill={PAL.white} opacity={0.35} /> : null}
    </svg>
  </div>
);
