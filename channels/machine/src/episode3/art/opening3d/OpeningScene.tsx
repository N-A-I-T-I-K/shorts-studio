import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useFrame} from '@react-three/fiber';
import {PAL} from '../../../template/theme';
import {GLOW} from '../motor3d/textures';
import {hash} from '../primitives';
import {Drill, Girder, Wall, contactAt} from './hardware';

/**
 * Scene 1 (frames 0-89) as a real perspective set: the drill driving a bolt
 * into the riveted golden girder, warm wood behind it, the navy void on the
 * left. Wide 0-14 with a slow push, a punched medium 15-29, then a close-up on
 * the chuck and the turning threads from 30.
 *
 * Banners, HUD and the white cuts stay in `Drill.tsx`.
 */

/** Amber chips drifting down-left, plus a few white-hot pixels. */
const Sparks: React.FC<{frame: number; x: number; y: number}> = ({frame, x, y}) => {
  const chips = useMemo(() => {
    const tick = Math.floor(frame / 2);
    const out: Array<{p: [number, number, number]; s: number; hot: boolean}> = [];
    for (let i = 0; i < 22; i++) {
      const seed = hash(i + 3, tick);
      const ox = ((seed % 60) - 30) / 95;
      const oy = (((seed >>> 7) % 60) - 30) / 95;
      const drift = frame * 0.006 + ((seed >>> 13) % 9) * 0.012;
      out.push({
        p: [x + ox - drift * 0.9, y + oy - drift * 0.55, 0.2 + ((seed >>> 5) % 30) / 100],
        s: 0.005 + ((seed >>> 9) % 2) * 0.004,
        hot: (seed >>> 11) % 5 === 0,
      });
    }
    return out;
  }, [frame, x, y]);

  return (
    <>
      {chips.map((c, i) => (
        <mesh key={i} position={c.p}>
          <boxGeometry args={[c.s, c.s, c.s]} />
          <meshBasicMaterial color={c.hot ? PAL.white : PAL.goldHi} />
        </mesh>
      ))}
    </>
  );
};

/** Round white-hot contact glow, sized per shot so it stays a small halo. */
const ContactGlow: React.FC<{frame: number; x: number; y: number}> = ({frame, x, y}) => {
  const size = frame < 15 ? 0.045 : frame < 30 ? 0.040 : 0.030;
  const flicker = 0.9 + Math.sin(frame * 0.9) * 0.1;
  return (
    <sprite position={[x, y, 0.62]} scale={[size, size, 1]}>
      <spriteMaterial
        map={GLOW}
        transparent
        opacity={flicker}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </sprite>
  );
};

/** Wide, medium, close; hard cuts at 15 and 30, drift inside each. */
const CameraRig: React.FC<{frame: number}> = ({frame}) => {
  useFrame((state) => {
    let x: number;
    let y: number;
    let z: number;
    let ty: number;

    if (frame < 15) {
      z = 7.44 - frame * 0.016;
      x = 0.065;
      y = 0.80;
      ty = -0.67;
    } else if (frame < 30) {
      z = 4.45 - (frame - 15) * 0.008;
      x = 0.40;
      y = 0.58;
      ty = -0.10;
    } else {
      z = 2.70 - (frame - 30) * 0.0022;
      x = 0.46;
      y = 0.40;
      ty = -0.03;
    }

    state.camera.position.set(
      x + Math.sin(frame * 0.13) * 0.012,
      y + Math.cos(frame * 0.11) * 0.01,
      z,
    );
    state.camera.lookAt(x, ty, 0);
  });
  return null;
};

export const OpeningScene: React.FC<{frame: number}> = ({frame}) => {
  const contact = contactAt(frame);

  return (
    <>
      <CameraRig frame={frame} />
      <ambientLight intensity={0.58} />
      <directionalLight position={[-4, 5, 6]} intensity={1.7} />
      <directionalLight position={[4, -1, 5]} intensity={0.42} color="#E09050" />
      <directionalLight position={[3, -2, 4]} intensity={0.3} color="#5A78C0" />

      {/* Navy void, then the warm wood and its arcs. */}
      <mesh position={[0.9, 0, -2.6]}>
        <planeGeometry args={[18, 12]} />
        <meshBasicMaterial color={PAL.navy} />
      </mesh>
      <Wall frame={frame} />

      <Girder frame={frame} contact={contact} />

      <group position={[contact, 0, 0]} rotation={[0, 0.12, 0]}>
        <Drill frame={frame} />
      </group>

      <Sparks frame={frame} x={contact - 0.02} y={-0.18} />
      <ContactGlow frame={frame} x={contact} y={0} />
    </>
  );
};
