import React, {useEffect, useMemo, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Cam, camMap, lerp} from './pixel/Camera';
import {Cpu, CELL_Z, focusOn, focusXY} from './pixel/Cpu';
import {Bits} from './pixel/Bits';
import {Dust} from './pixel/Dust';
import {Hud, HudCount} from './pixel/Hud';
import {Title} from './pixel/Title';
import {Callout} from './pixel/Callout';
import {PixelText} from './pixel/Label';
import {Wave} from './pixel/Wave';
import {Scale} from './pixel/Scale';
import {project} from './pixel/iso';
import {H, W} from './pixel/grid';
import {C} from './pixel/palette';
import {loadPixelFont} from './pixel/Font';

/** Drop a royalty-free track in public/music/ and put its path here. null = silent. */
const MUSIC: string | null = 'music/track.mp3';

/** Home-shot zoom. The HUD multiplier is zoom / HOME_Z, so home reads x1.0. */
const HOME_Z = 1.5;

/** Author a camera in world coordinates. dx/dy shift the target off-centre (screen px). */
export const look = (x: number, y: number, z: number, zoom: number, dy = 0, dx = 0): Cam => {
  const p = project(x, y, z);
  return {cx: p.x - dx / zoom, cy: p.y - dy / zoom, zoom};
};

type CalloutSpec = {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  lines: string[];
  /** Anchor rides with the exploded package when true. */
  lift?: boolean;
  /** Label follows the focus transistor's state. */
  focus?: boolean;
};

type Stage = {
  /** Frame the camera arrives. Headline and HUD change here. */
  at: number;
  /** Frames of travel before `at`. Varies per stage so the cut has a build. */
  move: number;
  cam: Cam;
  /** Pose reached by the end of the hold: lateral drift / slow push. */
  to?: Cam;
  value: string;
  unit: string;
  title: string;
  title2?: string;
  count: string;
  physical: boolean;
  callouts: CalloutSpec[];
};

export type CamStage = {at: number; move: number; cam: Cam; to?: Cam};

const F = focusXY();

export const STAGES: Stage[] = [
  {
    at: 0,
    move: 0,
    cam: look(0, 0, 1.8, HOME_Z, 60),
    to: look(-1.4, 0.6, 1.8, 1.6, 60),
    value: '5.0', unit: 'GHZ', title: 'HOW A CPU', title2: 'THINKS?', count: 'LIVE', physical: true, callouts: [],
  },
  {
    at: 130,
    move: 52,
    cam: look(-2.5, 3.6, 2.2, 2.7, 20),
    to: look(2.5, 3.6, 2.2, 2.9, 20),
    value: '1,700', unit: 'CONTACTS', title: 'PACKAGE', count: 'LGA 1700', physical: true,
    callouts: [{x: -5, y: 5, z: 1.2, lift: true, dx: -205, dy: -130, lines: ['PACKAGE', '1,700 CONTACTS']}],
  },
  {
    at: 290,
    move: 34,
    cam: look(0, 0, 3.4, 2.3, 60),
    to: look(0, 0, 3.0, 2.5, 60),
    value: '3', unit: 'NM', title: 'THE LID LIFTS', count: 'ONE DIE', physical: true,
    callouts: [{x: -2.3, y: 2.3, z: 1.65, dx: 190, dy: 120, lines: ['DIE', 'PURE SILICON']}],
  },
  {
    at: 450,
    move: 48,
    cam: look(-0.7, -0.7, CELL_Z, 5.5),
    to: look(0.7, 0.7, CELL_Z, 5.9),
    value: '4', unit: 'CORES', title: 'CORE', count: 'X86', physical: true,
    callouts: [{x: -2.15, y: 2.15, z: CELL_Z, dx: -200, dy: -120, lines: ['ONE CORE', 'ONE JOB']}],
  },
  {
    at: 640,
    move: 88,
    cam: look(0.6, 0.2, CELL_Z, 14),
    to: look(1.5, 1.5, CELL_Z, 16),
    value: '0.2', unit: 'NS', title: 'TRANSISTOR', count: '3 BILLION', physical: false,
    callouts: [{x: 1.4, y: 0.4, z: CELL_Z, dx: 170, dy: 190, lines: ['LOGIC GATES', 'ALWAYS SWITCHING']}],
  },
  {
    at: 840,
    move: 40,
    cam: look(F.x, F.y, CELL_Z, 28, 40),
    to: look(F.x, F.y, CELL_Z, 52, 40),
    value: '0.2', unit: 'NS', title: 'ON OR OFF', count: '1 OR 0', physical: false,
    callouts: [{x: F.x, y: F.y, z: CELL_Z, dx: 130, dy: 230, lines: [], focus: true}],
  },
  {
    at: 1115,
    move: 85,
    cam: look(0, 0, 1.8, HOME_Z, 60),
    to: look(0.8, -0.4, 1.8, 1.56, 60),
    value: '5.0', unit: 'GHZ', title: 'ALL IT DOES', title2: 'IS SWITCH', count: 'LIVE', physical: true, callouts: [],
  },
];

const ease = Easing.inOut(Easing.cubic);
const sine = (p: number) => 0.5 - 0.5 * Math.cos(Math.PI * p);

export function camAt(frame: number, stages: CamStage[]): Cam {
  let cur = stages[0];
  for (let i = 0; i < stages.length; i++) {
    const s = stages[i];
    const next = stages[i + 1];
    const holdEnd = next ? next.at - next.move : Infinity;
    if (frame < s.at) break;
    cur = s;
    if (!next || frame < holdEnd) {
      // hold with drift
      if (!s.to) return s.cam;
      const p = sine(Math.min(1, (frame - s.at) / Math.max(1, holdEnd - s.at)));
      return {cx: lerp(s.cam.cx, s.to.cx, p), cy: lerp(s.cam.cy, s.to.cy, p), zoom: lerp(s.cam.zoom, s.to.zoom, p)};
    }
    if (frame < next.at) {
      // dive: exponential zoom, and position moved in 1/zoom so the target stays put on screen
      const from: Cam = s.to ?? s.cam;
      const p = ease((frame - holdEnd) / next.move);
      const z = Math.exp(lerp(Math.log(from.zoom), Math.log(next.cam.zoom), p));
      const dz = 1 / next.cam.zoom - 1 / from.zoom;
      const q = Math.abs(dz) < 1e-9 ? p : (1 / z - 1 / from.zoom) / dz;
      return {cx: lerp(from.cx, next.cam.cx, q), cy: lerp(from.cy, next.cam.cy, q), zoom: z};
    }
  }
  const last = cur.to ?? cur.cam;
  return last;
}

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const LOGSPAN = Math.log(52 / HOME_Z);

export const Machine: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();

  const [handle] = useState(() => delayRender('pixel font'));
  useEffect(() => {
    loadPixelFont()
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);

  const cam = camAt(frame, STAGES);
  const depth = Math.log(Math.max(1, cam.zoom / HOME_Z)) / LOGSPAN; // 0 home .. 1 deepest

  // Screen time, throttled by depth so the electrons crawl when we are deep inside.
  const clock = useMemo(() => {
    const out = new Float64Array(durationInFrames);
    let t = 0;
    for (let f = 0; f < durationInFrames; f++) {
      const z = camAt(f, STAGES).zoom;
      const d = Math.log(Math.max(1, z / HOME_Z)) / LOGSPAN;
      t += interpolate(d, [0, 1], [1, 0.12], clamp) / fps;
      out[f] = t;
    }
    return out;
  }, [durationInFrames, fps]);
  const t = clock[Math.min(frame, durationInFrames - 1)];

  const idx = STAGES.reduce((acc, s, i) => (frame >= s.at ? i : acc), 0);
  const stage = STAGES[idx];
  const nextAt = STAGES[idx + 1]?.at ?? durationInFrames;

  const rise = spring({frame: frame - stage.at, fps, config: {damping: 200, mass: 0.6}});
  const fade = idx === STAGES.length - 1 ? 1 : interpolate(frame, [nextAt - 45, nextAt - 15], [1, 0], clamp);
  const show = Math.min(rise, fade);
  const calloutShow = Math.min(spring({frame: frame - stage.at - 12, fps, config: {damping: 200, mass: 0.7}}), fade);

  const explode = interpolate(frame, [272, 345, 1030, 1105], [0, 1, 1, 0], clamp);
  const waveShow = interpolate(frame, [0, 18], [0, 1], clamp);
  const stretch = interpolate(depth, [0, 1], [1, 5], clamp);

  const mag = cam.zoom / HOME_Z;
  const magText = mag < 10 ? mag.toFixed(1) : String(Math.round(mag));
  const on = focusOn(frame);

  const mapper = camMap(cam);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.bgTop} 0%, ${C.bgBottom} 100%)`, overflow: 'hidden'}}>
      {MUSIC ? (
        <Audio
          src={staticFile(MUSIC)}
          volume={(f) => interpolate(f, [0, 30, durationInFrames - 45, durationInFrames], [0, 1, 1, 0], clamp)}
        />
      ) : null}

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
        <Dust cam={cam} home={HOME_Z} />
        <Cpu explode={explode} frame={frame} map={mapper} zoom={cam.zoom} />
        <Bits t={t} map={mapper} />
      </svg>

      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 32%, rgba(0,0,0,0.78) 100%)',
          pointerEvents: 'none',
        }}
      />

      <Title line1={stage.title} line2={stage.title2} show={show} />
      <Hud value={stage.value} unit={stage.unit} mag={magText} count={stage.count} show={Math.min(1, fade)} />
      <HudCount count={stage.count} show={Math.min(1, fade)} />

      {stage.callouts.map((c, i) => (
        <Callout
          key={`${idx}-${i}`}
          at={project(c.x, c.y, c.z + (c.lift ? explode * 5 * cam.zoom : 0))}
          cam={cam}
          dx={c.dx}
          dy={c.dy}
          lines={c.focus ? [on ? 'ON = 1' : 'OFF = 0', on ? 'GATE OPEN' : 'GATE SHUT'] : c.lines}
          show={calloutShow}
        />
      ))}

      {frame >= 1115 ? (
        <div style={{position:'absolute', left:40, right:40, top:330, textAlign:'center', opacity: interpolate(frame,[1125,1145],[0,1],clamp)}}>
          <div><PixelText size={32} color={C.white}>EPISODE 2</PixelText></div>
          <div style={{marginTop:8}}><PixelText size={40} color={C.accent}>JET ENGINE</PixelText></div>
          <div style={{marginTop:16}}><PixelText size={16} color={C.dim}>FOLLOW FOR MORE</PixelText></div>
        </div>
      ) : null}

      <Wave t={t} stretch={stretch} show={waveShow} />
      <Scale zoom={cam.zoom} physical={stage.physical} show={Math.min(1, fade)} />

      <AbsoluteFill
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 1px, transparent 1px, transparent 4px)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
