import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {Callout} from '../../template/Callout';
import {FONT_SMALL, H, PAL, W} from '../../template/theme';
import {MotorScene, WX, WY} from './motor3d/MotorScene';

/**
 * Scene 2 (frames 106-231): the motor as a real 3D cutaway. The WebGL layer is
 * rendered at half resolution (360x640) and upscaled 2x with nearest-neighbour,
 * so it keeps the composition's pixel size; the SVG layer on top adds the
 * checkerboard dither, the dotted field arcs and the N/S pole discs.
 *
 * Banners, HUD and the white cuts stay in `Drill.tsx` and are not touched here.
 */

export const SCENE2_END = 232;

const LOW_W = 360;
const LOW_H = 640;

const BLUE = '#4E77D8';

/** Screen-space centre of the window, shared with the 3D scene. */
const DISC_BASE = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
const DISC_POLE: ReadonlyArray<'N' | 'S'> = ['N', 'S', 'N', 'S'];

/** Ping-pong travel along the dotted arcs, toward the coils and back. */
const discAt = (i: number, frame: number) => {
  const t = (frame - 106) * 0.05 + i * 1.9;
  const travel = (Math.sin(t) + 1) / 2;
  const radius = 234 - 80 * travel;
  const angle = DISC_BASE[i] + Math.sin(t * 0.5) * 0.3;
  return {
    x: Math.round(WX + Math.cos(angle) * radius),
    y: Math.round(WY + Math.sin(angle) * radius),
    pole: DISC_POLE[i],
  };
};

export const MotorCutaway: React.FC<{frame: number}> = ({frame}) => (
  <div style={{position: 'absolute', inset: 0}}>
    {/* Low-resolution 3D, then a nearest-neighbour 2x upscale. */}
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: LOW_W,
        height: LOW_H,
        transform: 'scale(2)',
        transformOrigin: '0 0',
        imageRendering: 'pixelated',
      }}
    >
      <ThreeCanvas
        width={LOW_W}
        height={LOW_H}
        dpr={1}
        gl={{antialias: false, alpha: true}}
        camera={{fov: 38, position: [0.16, 0.05, 6.55], near: 0.1, far: 40}}
        style={{imageRendering: 'pixelated'}}
      >
        <MotorScene frame={frame} />
      </ThreeCanvas>
    </div>

    {/* Pixel overlay: checkerboard dither on the dark cavity, field arcs, poles. */}
    <svg
      width={W}
      height={H}
      shapeRendering="crispEdges"
      style={{position: 'absolute', inset: 0}}
    >
      <defs>
        <clipPath id="m3-window">
          <circle cx={WX} cy={WY} r={214} />
        </clipPath>
        <pattern id="m3-dither" width={4} height={4} patternUnits="userSpaceOnUse">
          <rect x={0} y={0} width={2} height={2} fill={PAL.navyDeep} />
          <rect x={2} y={2} width={2} height={2} fill={PAL.navyDeep} />
        </pattern>
      </defs>

      <g clipPath="url(#m3-window)">
        <circle cx={WX} cy={WY} r={214} fill="url(#m3-dither)" opacity={0.22} />
        <circle
          cx={WX}
          cy={WY}
          r={192}
          fill="none"
          stroke={PAL.cream}
          strokeWidth={2}
          strokeDasharray="3 9"
          opacity={0.3}
        />
        <circle
          cx={WX}
          cy={WY}
          r={234}
          fill="none"
          stroke={PAL.cream}
          strokeWidth={2}
          strokeDasharray="3 9"
          opacity={0.22}
        />
      </g>

      {[0, 1, 2, 3].map((i) => {
        const d = discAt(i, frame);
        return (
          <g key={i}>
            <circle cx={d.x} cy={d.y} r={17} fill={PAL.ink} />
            <circle cx={d.x} cy={d.y} r={14} fill={d.pole === 'N' ? PAL.red : BLUE} />
            <circle
              cx={d.x}
              cy={d.y}
              r={11}
              fill="none"
              stroke={PAL.white}
              strokeWidth={1}
              opacity={0.4}
            />
            <text
              x={d.x}
              y={d.y + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={FONT_SMALL}
              fontWeight={700}
              fontSize={19}
              fill={PAL.cream}
            >
              {d.pole}
            </text>
          </g>
        );
      })}
    </svg>

    {frame >= 135 && frame < 180 ? (
      <Callout x={560} y={656} label="COIL" tag={{x: 540, y: 404}} />
    ) : null}
    {frame >= 150 && frame < 180 ? (
      <Callout x={WX} y={668} label="MAGNET" tag={{x: 18, y: 892}} />
    ) : null}
  </div>
);
