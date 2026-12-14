import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {OpeningScene} from './opening3d/OpeningScene';

/**
 * Scene 1 (frames 0-89): the drill and the girder as a real 3D set. Rendered at
 * half resolution (360x640) and upscaled 2x with nearest-neighbour so the
 * volumes keep the composition's pixel size, exactly like the Scene 2 motor.
 *
 * Only frames 0-89 mount here; 90-119 stay the existing ChuckHero / GearFace.
 */

const LOW_W = 360;
const LOW_H = 640;

export const OpeningShot: React.FC<{frame: number}> = ({frame}) => (
  <div style={{position: 'absolute', inset: 0}}>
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
        camera={{fov: 38, position: [0.065, 0.80, 7.44], near: 0.1, far: 40}}
        style={{imageRendering: 'pixelated'}}
      >
        <OpeningScene frame={frame} />
      </ThreeCanvas>
    </div>

    {/* Warm key wash from upper-left, baked, never a blur. */}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(620px 560px at 20% 14%, rgba(255,206,140,0.10), transparent 68%)',
      }}
    />

    {/* Corner falloff keeps the eye on the contact. */}
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background:
          'radial-gradient(circle at 50% 46%, transparent 44%, rgba(5,10,28,0.5) 100%)',
      }}
    />
  </div>
);
