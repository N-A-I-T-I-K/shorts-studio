import React, {useMemo} from 'react';
import * as THREE from 'three';
import {PAL} from '../../../template/theme';
import {disc, roundedBox} from '../motor3d/geometry';
import {TOON3, TOON4} from '../motor3d/textures';
import {textAspect, textTexture} from './glyphs';

/**
 * Scene 1 set: the drill, the golden girder it is driving a bolt into, and the
 * wooden log end behind it.
 *
 * Authored in the drill's own space with the bit tip at the origin and the body
 * toward -x, so the whole drill yaws around the contact without the tip ever
 * leaving the bolt. World +x runs into the girder, +y up, +z at the viewer.
 *
 * The measure is 249 px per unit at the wide camera (f001, 720 px wide); every
 * number below is the reference frame divided by that, with screen x 545 as
 * the contact:
 *   rear drum -1.91..-1.69  body -1.71..-1.16  label -1.63..-1.14
 *   dark ring -1.18..-1.06  fluted drum -1.06..-0.76  gold collar -0.76..-0.54
 *   jaw ring -0.54..-0.46  jaws -0.46..-0.16  nose cone -0.16..-0.06
 *   bit -0.06..0
 * Grip -1.55..-1.22 x -0.38..-1.46, pack -1.97..-0.98 x -1.46..-2.10.
 */

const PI = Math.PI;

const ease = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** Base girder contact before the bolt sinks; the beam stays fixed while the bolt & drill advance. */
export const BASE_CONTACT = 0.745;

/** Where the bit meets the bolt: the bolt sinks as it tightens, the drill follows. */
export const contactAt = (frame: number): number => BASE_CONTACT + 0.068 * ease(frame / 95);

/** Girder face sits past the initial contact so helical threads are exposed at frame 0. */
export const FACE = 0.135;

/** Lighting-dependent inverted hull, same rule as the Scene 2 motor. */
const Outline: React.FC<{
  geometry: THREE.BufferGeometry;
  width?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}> = ({geometry, width = 0.012, position, rotation}) => {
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
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position + n * w, 1.0);
          }
        `,
        fragmentShader: `void main() { gl_FragColor = vec4(0.02, 0.03, 0.055, 1.0); }`,
        side: THREE.BackSide,
      }),
    [width],
  );
  return <mesh geometry={geometry} material={material} position={position} rotation={rotation} />;
};

/**
 * One line of pixel type. The ink drop shadow sits *behind* the letters and
 * down-right, so the cream strokes stay whole at every camera angle.
 */
const Type: React.FC<{text: string; height: number; color?: string; shadow?: string}> = ({
  text,
  height,
  color = PAL.goldHi,
  shadow,
}) => {
  const tex = useMemo(() => textTexture(text, color), [text, color]);
  const sh = useMemo(() => (shadow ? textTexture(text, shadow) : null), [text, shadow]);
  const w = textAspect(text) * height;
  return (
    <group>
      {sh ? (
        <mesh position={[0.010, -0.010, -0.004]}>
          <planeGeometry args={[w, height]} />
          <meshBasicMaterial map={sh} transparent alphaTest={0.5} depthWrite={false} />
        </mesh>
      ) : null}
      <mesh>
        <planeGeometry args={[w, height]} />
        <meshBasicMaterial map={tex} transparent alphaTest={0.5} depthWrite={false} />
      </mesh>
    </group>
  );
};

/** Left-aligned pixel type: the group origin is the first letter's left edge. */
const LeftType: React.FC<{text: string; height: number; color?: string; shadow?: string}> = ({
  text,
  height,
  color,
  shadow,
}) => (
  <group position={[(textAspect(text) * height) / 2, 0, 0]}>
    <Type text={text} height={height} color={color} shadow={shadow} />
  </group>
);

/** Bright spiral ridge wrapped on the jaw drum: three read as the chuck's jaws. */
const spiral = (
  from: number,
  to: number,
  r0: number,
  r1: number,
  turns: number,
  thickness: number,
): THREE.TubeGeometry => {
  const points: THREE.Vector3[] = [];
  const steps = 36;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const a = t * turns * PI * 2;
    const r = r0 + (r1 - r0) * t;
    points.push(new THREE.Vector3(from + (to - from) * t, Math.cos(a) * r, Math.sin(a) * r));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, thickness, 5, false);
};

/**
 * The drill: yellow housing, dark fluted clutch drum, gold numbered collar,
 * spiral jaw drum, tapered bit, dark grip and 18V pack.
 */
export const Drill: React.FC<{frame: number}> = ({frame}) => {
  const spin = frame * 0.62;
  const chatter = Math.sin(frame * 0.94) * 0.004;
  const shiver = Math.sin(frame * 1.71) * 0.003;

  const body = useMemo(() => roundedBox(0.55, 0.68, 0.44, 0.07), []);
  const rearDrum = useMemo(() => disc(0.30, 0.22, 28), []);
  const rearCap = useMemo(() => disc(0.275, 0.02, 24), []);
  const rearRim = useMemo(() => disc(0.305, 0.035, 26), []);
  const seam = useMemo(() => new THREE.BoxGeometry(0.45, 0.02, 0.02), []);
  const plate = useMemo(() => roundedBox(0.49, 0.22, 0.012, 0.015), []);
  const plateFrame = useMemo(() => roundedBox(0.52, 0.25, 0.008, 0.02), []);
  const darkRing = useMemo(() => disc(0.245, 0.12, 24), []);
  const clutchDrum = useMemo(() => new THREE.CylinderGeometry(0.246, 0.238, 0.30, 28, 1, false), []);
  const flute = useMemo(() => new THREE.BoxGeometry(0.30, 0.024, 0.024), []);
  const copperSliver = useMemo(() => disc(0.252, 0.012, 24), []);
  const goldCollar = useMemo(() => disc(0.25, 0.22, 24), []);
  const notch = useMemo(() => new THREE.BoxGeometry(0.012, 0.027, 0.02), []);
  const jawRing = useMemo(() => disc(0.235, 0.08, 22), []);
  const jaws = useMemo(() => new THREE.CylinderGeometry(0.23, 0.10, 0.30, 20, 1, false), []);
  const spirals = [0, 1, 2].map((i) => spiral(-0.46, -0.17, 0.228, 0.11, 0.62, 0.013 + i * 0.001));
  const noseCone = useMemo(() => new THREE.CylinderGeometry(0.10, 0.032, 0.10, 18, 1, false), []);
  const bit = useMemo(() => new THREE.CylinderGeometry(0.017, 0.017, 0.10, 6, 1, false), []);
  const bitTipCore = useMemo(() => new THREE.CylinderGeometry(0.005, 0.016, 0.065, 8, 1, false), []);
  const bitFlute = useMemo(() => new THREE.BoxGeometry(0.062, 0.007, 0.018), []);
  const goldLoop = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.05, -0.24, 0.06),
      new THREE.Vector3(-0.92, -0.60, 0.08),
      new THREE.Vector3(-0.48, -0.78, 0.07),
      new THREE.Vector3(-0.14, -0.46, 0.05),
      new THREE.Vector3(-0.04, -0.05, 0.03),
    ]);
    return new THREE.TubeGeometry(curve, 32, 0.007, 6, false);
  }, []);
  const ferrule = useMemo(() => disc(0.038, 0.02, 12), []);
  const grip = useMemo(() => roundedBox(0.32, 1.08, 0.40, 0.09), []);
  const gripEdge = useMemo(() => roundedBox(0.035, 0.98, 0.32, 0.012), []);
  const gripFoot = useMemo(() => roundedBox(0.40, 0.11, 0.46, 0.04), []);
  const gripFlare = useMemo(() => roundedBox(0.40, 0.42, 0.46, 0.10), []);
  const gripCheek = useMemo(() => roundedBox(0.045, 0.86, 0.22, 0.03), []);
  const pack = useMemo(() => roundedBox(0.99, 0.64, 0.58, 0.07), []);
  const packStrap = useMemo(() => roundedBox(0.42, 0.17, 0.55, 0.03), []);
  const packLabel = useMemo(() => roundedBox(0.68, 0.33, 0.02, 0.02), []);
  const packBevel = useMemo(() => roundedBox(0.92, 0.10, 0.52, 0.03), []);

  const flutes = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const notches = [0, 1, 2, 3, 4, 5];

  return (
    <group position={[0, shiver, 0]} rotation={[0, 0, chatter]}>
      {/* Rear pod: dark drum, steel end cap and a gold rim. */}
      <mesh geometry={rearDrum} rotation={[0, 0, PI / 2]} position={[-1.80, 0, 0]}>
        <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} />
      </mesh>
      <Outline geometry={rearDrum} width={0.014} rotation={[0, 0, PI / 2]} position={[-1.80, 0, 0]} />
      <mesh geometry={rearCap} rotation={[0, 0, PI / 2]} position={[-1.905, 0, 0]}>
        <meshToonMaterial color={PAL.steel} gradientMap={TOON3} />
      </mesh>
      <mesh geometry={rearRim} rotation={[0, 0, PI / 2]} position={[-1.695, 0, 0]}>
        <meshToonMaterial color={PAL.goldDeep} gradientMap={TOON3} />
      </mesh>

      {/* Main yellow housing. */}
      <mesh geometry={body} position={[-1.435, 0, 0]}>
        <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
      </mesh>
      <Outline geometry={body} width={0.016} position={[-1.435, 0, 0]} />

      {/* Dark seam under the housing. */}
      <mesh geometry={seam} position={[-1.435, -0.322, 0.222]}>
        <meshToonMaterial color={PAL.goldDark} gradientMap={TOON3} />
      </mesh>

      {/* Casing mark: cream stencil on a navy inset panel with gold corners. */}
      <mesh geometry={plateFrame} position={[-1.385, -0.054, 0.218]}>
        <meshToonMaterial color={PAL.goldDeep} gradientMap={TOON3} />
      </mesh>
      <mesh geometry={plate} position={[-1.385, -0.054, 0.224]}>
        <meshToonMaterial color={PAL.navyPanel} gradientMap={TOON3} />
      </mesh>
      {[
        [-1.617, 0.052],
        [-1.153, 0.052],
        [-1.617, -0.16],
        [-1.153, -0.16],
      ].map(([x, y]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0.232]} rotation={[PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.013, 0.013, 0.01, 8]} />
          <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
        </mesh>
      ))}
      <group position={[-1.385, -0.024, 0.236]}>
        <Type text="ENGINEERED" height={0.058} color={PAL.cream} shadow={PAL.ink} />
      </group>
      <group position={[-1.385, -0.098, 0.236]}>
        <Type text="WITHIN1" height={0.058} color={PAL.cream} shadow={PAL.ink} />
      </group>

      {/* Dark separator ring with a copper sliver at the housing end. */}
      <mesh geometry={darkRing} rotation={[0, 0, PI / 2]} position={[-1.12, 0, 0]}>
        <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} />
      </mesh>
      <Outline geometry={darkRing} width={0.012} rotation={[0, 0, PI / 2]} position={[-1.12, 0, 0]} />
      <mesh geometry={copperSliver} rotation={[0, 0, PI / 2]} position={[-1.072, 0, 0]}>
        <meshBasicMaterial color={PAL.copper} />
      </mesh>

      {/* Dark fluted clutch drum. */}
      <mesh geometry={clutchDrum} rotation={[0, 0, PI / 2]} position={[-0.91, 0, 0]}>
        <meshToonMaterial color={PAL.steel} gradientMap={TOON3} />
      </mesh>
      <Outline geometry={clutchDrum} width={0.012} rotation={[0, 0, PI / 2]} position={[-0.91, 0, 0]} />
      {flutes.map((i) => {
        const a = (i / flutes.length) * PI * 2;
        return (
          <mesh
            key={i}
            geometry={flute}
            position={[-0.91, Math.cos(a) * 0.242, Math.sin(a) * 0.242]}
            rotation={[a, 0, 0]}
          >
            <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} />
          </mesh>
        );
      })}

      {/* Gold collar: the numbered ring the reference shows at 5/4/3. */}
      <group position={[-0.65, 0, 0]} rotation={[spin, 0, 0]}>
        <mesh geometry={goldCollar} rotation={[0, 0, PI / 2]}>
          <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
        </mesh>
        <Outline geometry={goldCollar} width={0.01} rotation={[0, 0, PI / 2]} />
        {[
          {n: '5', a: 0.68, x: 0.04},
          {n: '4', a: 0.0, x: 0.0},
          {n: '3', a: -0.68, x: -0.04},
        ].map((g) => {
          const R = 0.253;
          return (
            <group
              key={g.n}
              position={[g.x, Math.cos(g.a) * R, Math.sin(g.a) * R]}
              rotation={[g.a - PI / 2, 0, 0]}
            >
              <Type text={g.n} height={0.07} color={PAL.ink} />
            </group>
          );
        })}
        {notches.map((i) => {
          const a = (i / notches.length) * PI * 2 + 0.3;
          return (
            <mesh
              key={i}
              geometry={notch}
              position={[0, Math.cos(a) * 0.245, Math.sin(a) * 0.245]}
              rotation={[a, 0, 0]}
            >
              <meshToonMaterial color={PAL.ink} gradientMap={TOON3} />
            </mesh>
          );
        })}
      </group>

      {/* Jaws: dark drum with three bright spiral ribbons. */}
      <mesh geometry={jawRing} rotation={[0, 0, PI / 2]} position={[-0.50, 0, 0]}>
        <meshToonMaterial color={PAL.ink} gradientMap={TOON3} />
      </mesh>
      <group rotation={[spin * 0.5, 0, 0]}>
        <mesh geometry={jaws} rotation={[0, 0, PI / 2]} position={[-0.31, 0, 0]}>
          <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} />
        </mesh>
        <Outline geometry={jaws} width={0.008} rotation={[0, 0, PI / 2]} position={[-0.31, 0, 0]} />
        {spirals.map((g, i) => (
          <mesh key={i} geometry={g}>
            <meshToonMaterial color={PAL.gold} gradientMap={TOON4} />
          </mesh>
        ))}
      </group>

      {/* Steel nose cone, gold ferrule and fluted Phillips-style tapered bit. */}
      <group rotation={[spin, 0, 0]}>
        <mesh geometry={noseCone} rotation={[0, 0, PI / 2]} position={[-0.11, 0, 0]}>
          <meshToonMaterial color={PAL.steelBright} gradientMap={TOON4} />
        </mesh>
        <mesh geometry={ferrule} rotation={[0, 0, PI / 2]} position={[-0.05, 0, 0]}>
          <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
        </mesh>
        <mesh geometry={bit} rotation={[0, 0, PI / 2]} position={[0.00, 0, 0]}>
          <meshToonMaterial color={PAL.steel} gradientMap={TOON4} />
        </mesh>
        <mesh geometry={bitTipCore} rotation={[0, 0, -PI / 2]} position={[0.078, 0, 0]}>
          <meshToonMaterial color={PAL.steelDark} gradientMap={TOON4} />
        </mesh>
        {[0, 1, 2, 3].map((i) => {
          const a = (i / 4) * PI * 2;
          return (
            <group key={i} rotation={[a, 0, 0]}>
              <mesh
                geometry={bitFlute}
                position={[0.075, 0.008, 0]}
                rotation={[0, 0, -0.18]}
              >
                <meshToonMaterial color={PAL.steelBright} gradientMap={TOON4} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Hanging gold loop under the clutch (f001). */}
      <mesh geometry={goldLoop}>
        <meshBasicMaterial color={PAL.goldHi} />
      </mesh>

      {/* Grip: slate, flaring to the foot, yellow edge down its front. */}
      <group position={[-1.385, -0.92, 0]} rotation={[0, 0, -0.03]}>
        <mesh geometry={grip}>
          <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} />
        </mesh>
        <Outline geometry={grip} width={0.012} />
        <mesh geometry={gripFlare} position={[0.01, -0.33, 0]}>
          <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} />
        </mesh>
        <Outline geometry={gripFlare} width={0.011} position={[0.01, -0.33, 0]} />
        <mesh geometry={gripEdge} position={[0.135, 0.0, 0]}>
          <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
        </mesh>
        <Outline geometry={gripEdge} width={0.009} position={[0.135, 0.0, 0]} />
        <mesh geometry={gripCheek} position={[-0.13, 0.0, 0.075]}>
          <meshToonMaterial color={PAL.steel} gradientMap={TOON3} />
        </mesh>
        <mesh position={[0.15, 0.40, 0.02]} rotation={[0, 0, 0.10]}>
          <boxGeometry args={[0.05, 0.16, 0.20]} />
          <meshToonMaterial color={PAL.red} gradientMap={TOON3} />
        </mesh>
        <mesh position={[0.02, 0.44, 0.205]} rotation={[PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.012, 10]} />
          <meshBasicMaterial color={PAL.ink} />
        </mesh>
        <mesh position={[-0.03, -0.22, 0.205]} rotation={[PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.028, 0.028, 0.012, 10]} />
          <meshBasicMaterial color={PAL.ink} />
        </mesh>
        <mesh geometry={gripFoot} position={[0, -0.545, 0]}>
          <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
        </mesh>
        <Outline geometry={gripFoot} width={0.011} position={[0, -0.545, 0]} />
      </group>

      {/* 18V pack: dark body, yellow strap, big gold label. */}
      <group position={[-1.475, -1.78, 0]} rotation={[0, 0, 0.015]}>
        <mesh geometry={pack}>
          <meshToonMaterial color={PAL.steelDark} gradientMap={TOON3} />
        </mesh>
        <Outline geometry={pack} width={0.014} />
        <mesh geometry={packBevel} position={[0, 0.275, 0]}>
          <meshToonMaterial color={PAL.steel} gradientMap={TOON3} />
        </mesh>
        <mesh geometry={packStrap} position={[-0.06, 0.275, 0]}>
          <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
        </mesh>
        <mesh geometry={packLabel} position={[0, -0.02, 0.296]}>
          <meshToonMaterial color={PAL.goldDark} gradientMap={TOON3} />
        </mesh>
        <mesh position={[0, -0.02, 0.308]}>
          <planeGeometry args={[0.64, 0.29]} />
          <meshBasicMaterial color={PAL.gold} />
        </mesh>
        <group position={[0, -0.018, 0.314]}>
          <Type text="18V" height={0.22} color={PAL.navyDeep} />
        </group>
        <mesh position={[0.455, 0.24, 0.10]}>
          <boxGeometry args={[0.06, 0.06, 0.14]} />
          <meshToonMaterial color={PAL.red} gradientMap={TOON3} />
        </mesh>
      </group>
    </group>
  );
};

/** Steel hex head with a bright chamfer, facing the drill (-x). */
const HexHead: React.FC<{x: number; y: number; z?: number; r?: number; turn?: number}> = ({
  x,
  y,
  z = 0.02,
  r = 0.062,
  turn = 0,
}) => (
  <group position={[x, y, z]} rotation={[turn, 0, PI / 2]}>
    <mesh>
      <cylinderGeometry args={[r, r * 0.94, 0.07, 6]} />
      <meshToonMaterial color={PAL.steelBright} gradientMap={TOON4} />
    </mesh>
    <mesh position={[0, 0.036, 0]}>
      <cylinderGeometry args={[r * 0.4, r * 0.4, 0.004, 6]} />
      <meshBasicMaterial color={PAL.ink} />
    </mesh>
  </group>
);

/** Threaded hex bolt: hex head, flanged washer, and helical thread along +x. */
const ThreadedBolt: React.FC<{
  x: number;
  y: number;
  z?: number;
  r?: number;
  turn?: number;
  threadLen?: number;
}> = ({x, y, z = -0.02, r = 0.095, turn = 0, threadLen = 0.20}) => {
  const helix = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const turns = 5.5;
    const steps = 64;
    const rThread = r * 0.62;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const a = t * turns * PI * 2;
      pts.push(new THREE.Vector3(0.03 + t * threadLen, Math.cos(a) * rThread, Math.sin(a) * rThread));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, r * 0.13, 5, false);
  }, [r, threadLen]);

  return (
    <group position={[x, y, z]} rotation={[turn, 0, 0]}>
      {/* Flanged washer */}
      <mesh position={[0.035, 0, 0]} rotation={[0, 0, PI / 2]}>
        <cylinderGeometry args={[r * 1.42, r * 1.32, 0.032, 20]} />
        <meshToonMaterial color={PAL.steel} gradientMap={TOON4} />
      </mesh>
      {/* Hex head */}
      <HexHead x={0} y={0} z={0} r={r} turn={0} />
      {/* Threaded shaft core */}
      <mesh position={[0.03 + threadLen / 2, 0, 0]} rotation={[0, 0, PI / 2]}>
        <cylinderGeometry args={[r * 0.50, r * 0.50, threadLen, 12]} />
        <meshToonMaterial color={PAL.steelDark} gradientMap={TOON4} />
      </mesh>
      {/* Helical thread */}
      <mesh geometry={helix}>
        <meshToonMaterial color={PAL.steelBright} gradientMap={TOON4} />
      </mesh>
    </group>
  );
};

/** Round steel rivet sitting proud of a gold face, axis +z. */
const Rivet: React.FC<{x: number; y: number; z?: number; r?: number; dark?: boolean}> = ({
  x,
  y,
  z = 0.06,
  r = 0.05,
  dark = false,
}) => (
  <group position={[x, y, z]} rotation={[PI / 2, 0, 0]}>
    <mesh>
      <cylinderGeometry args={[r, r, 0.045, 12]} />
      <meshToonMaterial color={dark ? PAL.steelDark : PAL.steel} gradientMap={TOON4} />
    </mesh>
    <mesh position={[0, 0.024, 0]}>
      <cylinderGeometry args={[r * 0.42, r * 0.42, 0.006, 8]} />
      <meshBasicMaterial color={PAL.ink} />
    </mesh>
  </group>
);

/**
 * Gold girder: the vertical beam the bolt is driven into, its rivets and rail,
 * the navy sign field beyond, and a cog turning at the top right.
 *
 * Read off f001 at 249 px per unit (screen 545 = contact): beam face 553,
 * beam 553-611, rail at y -0.63, sign field from 593, cog centred 1.55/1.55.
 */
export const Girder: React.FC<{frame: number; contact: number}> = ({frame, contact}) => {
  const face = BASE_CONTACT + FACE;
  const turn = (frame * 0.85) % (PI * 2);
  const gearTurn = frame * 0.012;
  const beam = useMemo(() => new THREE.BoxGeometry(0.24, 14, 0.28), []);
  const rail = useMemo(() => new THREE.BoxGeometry(1.30, 0.13, 0.26), []);
  const gear = useMemo(() => disc(0.46, 0.10, 40), []);
  const gearHub = useMemo(() => disc(0.20, 0.12, 24), []);
  const tooth = useMemo(() => new THREE.BoxGeometry(0.14, 0.16, 0.10), []);

  return (
    <group>
      {/* Upper girder navy panel with gold frame, cog badge and @ENGINEEREDWITHIN1 (f001-f002). */}
      <mesh position={[face + 1.02, 1.42, -0.22]}>
        <boxGeometry args={[1.7, 2.0, 0.06]} />
        <meshToonMaterial color={PAL.navyPanel} gradientMap={TOON3} />
      </mesh>
      <mesh position={[face + 1.02, 0.42, -0.19]}>
        <boxGeometry args={[1.7, 0.06, 0.07]} />
        <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
      </mesh>
      <mesh position={[face + 0.18, 1.42, -0.19]}>
        <boxGeometry args={[0.06, 2.0, 0.07]} />
        <meshToonMaterial color={PAL.goldDark} gradientMap={TOON3} />
      </mesh>
      <mesh geometry={rail} position={[face + 0.62, 0.42, 0.0]}>
        <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
      </mesh>
      <Outline geometry={rail} width={0.014} position={[face + 0.62, 0.42, 0.0]} />
      <mesh position={[face + 0.62, 0.42, 0.125]}>
        <boxGeometry args={[1.28, 0.025, 0.02]} />
        <meshToonMaterial color={PAL.goldHi} gradientMap={TOON3} />
      </mesh>
      {[0.10, 0.40, 0.70, 1.00].map((dx) => (
        <Rivet key={`ur${dx}`} x={face + dx} y={0.42} z={0.14} r={0.055} />
      ))}
      <group position={[face + 0.25, 0.72, -0.17]}>
        {/* Pixel '@' prefix without altering glyphs.ts */}
        <mesh position={[0.026, 0.0, 0]}>
          <ringGeometry args={[0.018, 0.028, 8]} />
          <meshBasicMaterial color={PAL.steelBright} />
        </mesh>
        <group position={[0.065, 0, 0]}>
          <LeftType text="ENGINEEREDWITHIN1" height={0.075} color={PAL.steelBright} shadow={PAL.ink} />
        </group>
      </group>

      {/* Navy sign field with its gold frame, behind the beam. */}
      <mesh position={[face + 1.02, -1.65, -0.22]}>
        <boxGeometry args={[1.7, 2.1, 0.06]} />
        <meshToonMaterial color={PAL.navyPanel} gradientMap={TOON3} />
      </mesh>
      <mesh position={[face + 1.02, -0.63, -0.19]}>
        <boxGeometry args={[1.7, 0.06, 0.07]} />
        <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
      </mesh>
      <mesh position={[face + 0.18, -1.65, -0.19]}>
        <boxGeometry args={[0.06, 2.1, 0.07]} />
        <meshToonMaterial color={PAL.goldDark} gradientMap={TOON3} />
      </mesh>

      {/* Cog badge inside the upper girder panel, behind the beam. */}
      <group position={[face + 0.72, 1.38, -0.17]} rotation={[0, 0, gearTurn]}>
        <mesh geometry={gear} rotation={[PI / 2, 0, 0]}>
          <meshToonMaterial color={PAL.goldDeep} gradientMap={TOON3} />
        </mesh>
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => {
          const a = (i / 12) * PI * 2;
          return (
            <mesh
              key={i}
              geometry={tooth}
              position={[Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0]}
              rotation={[0, 0, a]}
            >
              <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
            </mesh>
          );
        })}
        <mesh geometry={gearHub} rotation={[PI / 2, 0, 0]} position={[0, 0, 0.03]}>
          <meshToonMaterial color={PAL.navyDeep} gradientMap={TOON3} />
        </mesh>
        <mesh position={[0, 0, 0.10]} rotation={[PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.10, 8]} />
          <meshToonMaterial color={PAL.goldHi} gradientMap={TOON3} />
        </mesh>
      </group>

      {/* The beam itself, lit on the left, dark on the right. */}
      <mesh geometry={beam} position={[face + 0.12, 0, -0.10]}>
        <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
      </mesh>
      <Outline geometry={beam} width={0.016} position={[face + 0.12, 0, -0.10]} />
      <mesh position={[face + 0.008, 0, -0.10]}>
        <boxGeometry args={[0.02, 14, 0.27]} />
        <meshToonMaterial color={PAL.goldHi} gradientMap={TOON3} />
      </mesh>
      <mesh position={[face + 0.232, 0, -0.10]}>
        <boxGeometry args={[0.016, 14, 0.27]} />
        <meshToonMaterial color={PAL.goldDark} gradientMap={TOON3} />
      </mesh>

      {/* Rivets down the beam's face. */}
      {[3.0, 2.4, 1.8, 0.31, -0.58, -1.22, -1.82, -2.42, -3.02].map((y) => (
        <Rivet key={`h${y}`} x={face + 0.065} y={y} r={0.048} />
      ))}

      {/* Horizontal rail across the top of the sign. */}
      <mesh geometry={rail} position={[face + 0.62, -0.63, 0.0]}>
        <meshToonMaterial color={PAL.gold} gradientMap={TOON3} />
      </mesh>
      <Outline geometry={rail} width={0.014} position={[face + 0.62, -0.63, 0.0]} />
      <mesh position={[face + 0.62, -0.63, 0.125]}>
        <boxGeometry args={[1.28, 0.025, 0.02]} />
        <meshToonMaterial color={PAL.goldHi} gradientMap={TOON3} />
      </mesh>
      {[0.10, 0.40, 0.70, 1.00].map((dx) => (
        <Rivet key={`r${dx}`} x={face + dx} y={-0.63} z={0.14} r={0.055} />
      ))}

      {/* Sign lettering, clipped by the right edge. */}
      <group position={[face + 0.25, -0.93, -0.17]}>
        <LeftType text="FOR" height={0.30} color={PAL.gold} shadow={PAL.ink} />
      </group>
      <mesh position={[face + 0.55, -1.33, -0.18]}>
        <boxGeometry args={[1.0, 0.18, 0.02]} />
        <meshBasicMaterial color={PAL.red} />
      </mesh>
      <group position={[face + 0.25, -1.33, -0.165]}>
        <LeftType text="FOR MORE" height={0.10} color={PAL.cream} />
      </group>
      <group position={[face + 0.25, -1.68, -0.17]}>
        <LeftType text="CONTENT" height={0.20} color={PAL.cream} shadow={PAL.ink} />
      </group>
      <group position={[face + 0.25, -1.95, -0.17]}>
        <LeftType text="LIKE THIS" height={0.20} color={PAL.cream} shadow={PAL.ink} />
      </group>

      {/* Main threaded bolt: turns every frame and sinks into the fixed girder face. */}
      <ThreadedBolt x={contact + 0.055} y={0.0} z={-0.02} r={0.095} turn={turn} threadLen={0.18} />

      {/* Two extra threaded bolts above the main bolt (f001-f002). */}
      <ThreadedBolt x={face - 0.16} y={0.48} z={-0.02} r={0.088} turn={0.4} threadLen={0.18} />
      <ThreadedBolt x={face - 0.18} y={1.02} z={-0.02} r={0.088} turn={1.1} threadLen={0.20} />
    </group>
  );
};

/**
 * Wooden log end behind the drill: a broad warm wash lit from upper-left, fine
 * radial grain, and the growth arcs sweeping out of the contact. The palette is
 * sampled from f001 — bright (133,75,47) near the top, navy by the lower left.
 */
const POOL_W = 3.0;
const POOL_H = 4.2;
const POOL_CX = 0.80;
const POOL_CY = -0.35;

const POOL: THREE.DataTexture = (() => {
  const SW = 240;
  const SH = 336;
  const data = new Uint8Array(SW * SH * 4);
  const bands: ReadonlyArray<readonly [number, number, number]> = [
    [168, 112, 66],
    [148, 97, 58],
    [126, 80, 50],
    [104, 65, 44],
    [78, 48, 38],
    [50, 31, 32],
    [28, 19, 28],
  ];
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < SW; x++) {
      const wx = POOL_CX + ((x + 0.5) / SW - 0.5) * POOL_W;
      const wy = POOL_CY + ((y + 0.5) / SH - 0.5) * POOL_H;
      const dx = wx - 0.78;
      const dy = wy - 0.02;
      const d = Math.sqrt((dx / 1.15) * (dx / 1.15) + (dy / 1.35) * (dy / 1.35));
      const a = Math.atan2(dy, dx);
      // broad growth bands plus fine radial grain
      const band = Math.floor(d * 3.1 + 0.20 * Math.sin(a * 5 + d * 3));
      const grain = 0.86 + 0.14 * Math.cos(a * 19 + d * 4);
      const luma = Math.max(0.16, Math.min(1.08, 1.16 + 0.487 * wy)) * grain;
      const b = bands[Math.max(0, Math.min(bands.length - 1, band))];
      const fade = Math.max(0, Math.min(1, (1.55 - d) / 0.55));
      const alpha = Math.round(255 * fade * Math.max(0, Math.min(1, (luma - 0.14) / 0.6)));
      const i = (y * SW + x) * 4;
      data[i] = Math.min(255, Math.round(b[0] * luma));
      data[i + 1] = Math.min(255, Math.round(b[1] * luma));
      data[i + 2] = Math.min(255, Math.round(b[2] * luma));
      data[i + 3] = alpha;
    }
  }
  const tex = new THREE.DataTexture(data, SW, SH, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
})();

/**
 * Warm wall behind the drill: the dithered wood wash plus the thin copper
 * growth arcs that sweep out of the contact, both on the navy void.
 */
export const Wall: React.FC<{frame: number}> = ({frame}) => {
  const pulse = 1 + Math.sin(frame * 0.08) * 0.012;

  return (
    <group position={[POOL_CX, POOL_CY, -1.55]}>
      <mesh>
        <planeGeometry args={[POOL_W, POOL_H]} />
        <meshBasicMaterial map={POOL} transparent depthWrite={false} />
      </mesh>

      <group position={[0.0, 0.37, 0.02]}>
        <mesh scale={[pulse, pulse, 1]}>
          <ringGeometry args={[1.02, 1.032, 64]} />
          <meshBasicMaterial color={PAL.copper} transparent opacity={0.26} side={THREE.DoubleSide} />
        </mesh>
        <mesh>
          <ringGeometry args={[1.52, 1.528, 72]} />
          <meshBasicMaterial color={PAL.copper} transparent opacity={0.18} side={THREE.DoubleSide} />
        </mesh>
        <mesh>
          <ringGeometry args={[2.10, 2.107, 80]} />
          <meshBasicMaterial color={PAL.goldDeep} transparent opacity={0.13} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
};
