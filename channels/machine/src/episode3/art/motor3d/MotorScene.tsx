import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useFrame} from '@react-three/fiber';
import {PAL} from '../../../template/theme';
import {disc, roundedBox, roundedPanel, roundedRing, tube} from './geometry';
import {GLOW, TOON3, TOON4} from './textures';

/**
 * Scene 2 (frames 120-239) as a real perspective scene: a rounded yellow
 * housing with a deep circular cavity, a steel lip, four rounded copper coils
 * on the stator, and the red/blue magnet bar turning on a chrome hub.
 *
 * The composition is still 720x1280; this scene renders at half resolution and
 * is upscaled with nearest-neighbour by `MotorCutaway`, so the 3D reads at the
 * same pixel size as the SVG art around it.
 */

const BLUE = '#4E77D8';
const DEG = Math.PI / 180;

/** Screen-space centre of the motor window, in 720x1280 px. */
export const WX = 380;
export const WY = 660;

/** World offset that puts the window group on (WX, WY) at the default camera. */
const GROUP: readonly [number, number, number] = [0.07, -0.07, 0];

const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** Bar angle in degrees, red end left at 0. Keys are the measured samples. */
const ANGLE_KEYS: ReadonlyArray<readonly [number, number]> = [
  [120, 0],
  [135, -54],
  [150, -40],
  [180, -4],
  [210, 3],
  [224, 176],
  [239, 178],
];

const angleAt = (frame: number): number => {
  if (frame <= ANGLE_KEYS[0][0]) {
    return ANGLE_KEYS[0][1];
  }
  for (let i = 1; i < ANGLE_KEYS.length; i++) {
    const [f1, v1] = ANGLE_KEYS[i];
    if (frame <= f1) {
      const [f0, v0] = ANGLE_KEYS[i - 1];
      return v0 + (v1 - v0) * ease((frame - f0) / (f1 - f0));
    }
  }
  return ANGLE_KEYS[ANGLE_KEYS.length - 1][1];
};

/**
 * Lighting-dependent inverted hull. The shell expands further where a face
 * turns away from the upper-left key light, so outlines are thick in shadow and
 * thin on lit edges instead of a uniform sticker stroke.
 */
const Outline: React.FC<{geometry: THREE.BufferGeometry; width?: number}> = ({
  geometry,
  width = 0.018,
}) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {uWidth: {value: width}},
        vertexShader: `
          uniform float uWidth;
          void main() {
            vec3 n = normalize(normal);
            vec3 key = normalize(vec3(-0.55, 0.75, 0.6));
            float lit = dot(n, key);
            float wobble = 0.82 + 0.3 * sin(position.x * 23.0 + position.y * 17.0);
            float w = uWidth * (1.35 - 0.6 * lit) * wobble;
            vec3 p = position + n * w;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `void main() { gl_FragColor = vec4(0.02, 0.03, 0.055, 1.0); }`,
        side: THREE.BackSide,
      }),
    [width],
  );
  return <mesh geometry={geometry} material={material} />;
};

/** Round warm highlight, sized small so it reads as a pixel halo, not bloom. */
const Glow: React.FC<{x: number; y: number; z: number; size: number; opacity: number}> = ({
  x,
  y,
  z,
  size,
  opacity,
}) => (
  <mesh position={[x, y, z]}>
    <planeGeometry args={[size, size]} />
    <meshBasicMaterial
      map={GLOW}
      transparent
      opacity={opacity}
      blending={THREE.AdditiveBlending}
      depthWrite={false}
    />
  </mesh>
);

/** Rounded copper winding with three recessed grooves. */
const Coil: React.FC<{x: number; y: number; vertical?: boolean}> = ({x, y, vertical = false}) => {
  const body = useMemo(
    () => roundedBox(vertical ? 0.26 : 0.66, vertical ? 0.66 : 0.26, 0.22, 0.09),
    [vertical],
  );
  const groove = useMemo(
    () => roundedBox(vertical ? 0.02 : 0.5, vertical ? 0.5 : 0.02, 0.03, 0.008, 0.006),
    [vertical],
  );
  const offsets = [-0.075, 0, 0.075];

  return (
    <group position={[x, y, -0.12]}>
      <mesh geometry={body}>
        <meshToonMaterial color={PAL.copper} gradientMap={TOON3} />
      </mesh>
      <Outline geometry={body} width={0.014} />
      {offsets.map((o) => (
        <mesh key={o} geometry={groove} position={vertical ? [o, 0, 0.112] : [0, o, 0.112]}>
          <meshToonMaterial color={PAL.brownDeep} gradientMap={TOON3} />
        </mesh>
      ))}
    </group>
  );
};

/** Steel pole shoe: a thin plate in front of each coil. */
const Shoe: React.FC<{x: number; y: number; vertical?: boolean}> = ({x, y, vertical = false}) => {
  const geo = useMemo(
    () => roundedBox(vertical ? 0.12 : 0.72, vertical ? 0.72 : 0.12, 0.07, 0.03, 0.012),
    [vertical],
  );
  return (
    <group position={[x, y, -0.02]} rotation={[0, 0, vertical ? 0 : 0.05]}>
      <mesh geometry={geo}>
        <meshToonMaterial color={PAL.steel} gradientMap={TOON3} />
      </mesh>
      <Outline geometry={geo} width={0.012} />
    </group>
  );
};

/** Red/blue magnet bar on the chrome hub. Turns every frame. */
const Rotor: React.FC<{angle: number}> = ({angle}) => {
  const core = useMemo(() => roundedBox(1.24, 0.48, 0.24, 0.12), []);
  const half = useMemo(() => roundedBox(0.58, 0.44, 0.26, 0.1), []);
  const cap = useMemo(() => roundedBox(0.05, 0.44, 0.28, 0.02, 0.008), []);
  const hub = useMemo(() => disc(0.115, 0.13, 20), []);
  const slot = useMemo(() => roundedBox(0.17, 0.035, 0.02, 0.01, 0.004), []);

  return (
    <group position={[0, 0, 0.02]} rotation={[0, 0, -angle * DEG]}>
      <mesh geometry={core}>
        <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} />
      </mesh>
      <Outline geometry={core} width={0.02} />
      <mesh geometry={half} position={[-0.31, 0, 0.03]}>
        <meshToonMaterial color={PAL.red} gradientMap={TOON4} />
      </mesh>
      <mesh geometry={half} position={[0.31, 0, 0.03]}>
        <meshToonMaterial color={BLUE} gradientMap={TOON4} />
      </mesh>
      <mesh geometry={cap} position={[-0.63, 0, 0.04]}>
        <meshToonMaterial color={PAL.steelBright} gradientMap={TOON4} />
      </mesh>
      <mesh geometry={cap} position={[0.63, 0, 0.04]}>
        <meshToonMaterial color={PAL.steelBright} gradientMap={TOON4} />
      </mesh>
      <mesh geometry={hub} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.17]}>
        <meshToonMaterial color={PAL.steelBright} gradientMap={TOON4} />
      </mesh>
      <mesh geometry={slot} position={[0, 0, 0.24]}>
        <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} />
      </mesh>
    </group>
  );
};

/** Yellow housing with the recessed window and the steel cavity wall. */
const Housing: React.FC = () => {
  const shell = useMemo(() => roundedPanel(2.34, 3.18, 0.78, 0.62, 0.78, 0.46, 0.05), []);
  const recess = useMemo(() => roundedRing(1.06, 0.9, 0.05, 0.01), []);
  const lip = useMemo(() => roundedRing(0.9, 0.74, 0.14, 0.02), []);
  const wall = useMemo(() => tube(0.78, 0.62), []);
  const back = useMemo(() => disc(0.785, 0.04), []);
  const well = useMemo(() => disc(0.6, 0.03), []);
  const vent = useMemo(() => disc(0.07, 0.025, 14), []);

  return (
    <group>
      <group position={[0, -0.46, -0.34]}>
        <mesh geometry={shell}>
          <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
        </mesh>
        <Outline geometry={shell} width={0.022} />
      </group>

      {/* Two dark vents on the left cheek of the casing. */}
      <mesh geometry={vent} rotation={[Math.PI / 2, 0, 0]} position={[-0.86, -0.12, 0.055]}>
        <meshToonMaterial color={PAL.navyDeep} gradientMap={TOON3} />
      </mesh>
      <mesh geometry={vent} rotation={[Math.PI / 2, 0, 0]} position={[-0.92, -0.56, 0.055]}>
        <meshToonMaterial color={PAL.navyDeep} gradientMap={TOON3} />
      </mesh>

      {/* Window: dark well, steel wall, gold recess, steel lip. */}
      <mesh geometry={back} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.51]}>
        <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} />
      </mesh>
      <mesh geometry={well} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.48]}>
        <meshToonMaterial color={PAL.navyDeep} gradientMap={TOON3} />
      </mesh>
      <mesh geometry={wall} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.2]}>
        <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} side={THREE.BackSide} />
      </mesh>
      <mesh geometry={recess} position={[0, 0, 0.06]}>
        <meshToonMaterial color={PAL.goldDeep} gradientMap={TOON3} />
      </mesh>
      <mesh geometry={lip} position={[0, 0, 0.1]}>
        <meshToonMaterial color={PAL.steelBright} gradientMap={TOON4} />
      </mesh>
      <Outline geometry={lip} width={0.018} />
    </group>
  );
};

/** Slow perspective drift plus the t=6 s push, so depth reads every frame. */
const CameraRig: React.FC<{frame: number}> = ({frame}) => {
  useFrame((state) => {
    const t = frame - 120;
    const push = frame < 172 ? 0 : Math.min(1, (frame - 172) / 10);
    const x = 0.16 + Math.sin(t * 0.031) * 0.3;
    const y = 0.05 + Math.cos(t * 0.024) * 0.15;
    const z = 6.55 - 0.5 * ease(push);
    state.camera.position.set(x, y, z);
    state.camera.lookAt(0.05, -0.05, -0.05);
  });
  return null;
};

/** Rotor speed: measured poses plus a small every-frame wobble. */
const rotorAngle = (frame: number): number => angleAt(frame) + Math.sin(frame * 0.21) * 1.6;

export const MotorScene: React.FC<{frame: number}> = ({frame}) => (
  <>
    <CameraRig frame={frame} />
    <ambientLight intensity={0.5} />
    <directionalLight position={[-4, 5, 6]} intensity={1.9} />
    <group position={[GROUP[0], GROUP[1], GROUP[2]]}>
      <Housing />
      <Coil x={0} y={0.61} />
      <Coil x={0} y={-0.61} />
      <Coil x={-0.61} y={0} vertical />
      <Coil x={0.61} y={0} vertical />
      <Shoe x={0} y={0.56} />
      <Shoe x={0} y={-0.56} />
      <Shoe x={-0.56} y={0} vertical />
      <Shoe x={0.56} y={0} vertical />
      <Glow x={0} y={0.61} z={0.03} size={0.62} opacity={0.3} />
      <Glow x={0} y={-0.61} z={0.03} size={0.62} opacity={0.3} />
      <Glow x={-0.61} y={0} z={0.03} size={0.62} opacity={0.26} />
      <Glow x={0.61} y={0} z={0.03} size={0.62} opacity={0.26} />
      <Glow x={0} y={0} z={-0.06} size={1.45} opacity={0.16} />
      <Rotor angle={rotorAngle(frame)} />
    </group>
  </>
);
