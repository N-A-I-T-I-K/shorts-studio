import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Cam, camMap} from '../pixel/Camera';
import {Engine, cylState} from './Engine';
import {FX} from './FX';
import {DisplacementBadge, TorqueGauge, FiringStrip, CylPsi} from './Gauges';
import {DURATION, IGNITIONS, PSI, rpm, rpmExact, boost} from './timeline';
import {camAt, look} from '../Machine';
import {Dust} from '../pixel/Dust';
import {Hud, HudCount} from '../pixel/Hud';
import {Title} from '../pixel/Title';
import {Callout} from '../pixel/Callout';
import {PixelText} from '../pixel/Label';
import {project} from '../pixel/iso';
import {H, W} from '../pixel/grid';
import {C} from '../pixel/palette';
import {Ink} from '../pixel/raster';
import {loadPixelFont} from '../pixel/Font';
import {COLLECTOR, TURBO} from './Engine';

/** Drop the track in public/music/ and put its path here. null = silent. */
const MUSIC: string | null = 'music/engine.mp3';
/** The track peaks at 0 dB; the bed sits at -4.4 dB to leave headroom. */
const MUSIC_GAIN = 0.6;
/** The track is 40 s, the cut is 50 s: loop it under the last 10 s. */
const MUSIC_LOOP = true;
/** SFX stems are pre-limited; sit them under the bed so the sum stays under 0 dB. */
const SFX_GAIN = 0.45;
/** Synthesized SFX stems (see scripts/synth_sfx.py). null = skip that stem. */
const SFX: {ignition: string | null; exhaust: string | null; mechanical: string | null; intake: string | null} = {
  ignition: 'sfx/ignition.wav',
  exhaust: 'sfx/exhaust.wav',
  mechanical: 'sfx/mechanical.wav',
  intake: 'sfx/intake.wav',
};

const HOME_Z = 5.4;
/** End card starts here, 44 frames before the end of the 1500-frame cut. */
const END_AT = 1456;

type Callout1 = {x: number; y: number; z: number; dx: number; dy: number; lines: string[]};
type EStage = {
  at: number;
  move: number;
  cam: Cam;
  to?: Cam;
  title: string;
  title2?: string;
  count: 'STROKE' | 'BANG' | 'RPM' | string;
  callouts: Callout1[];
};

export const STAGES: EStage[] = [
  {at: 0, move: 0, cam: look(0.2, 0, 3.2, HOME_Z, 40), to: look(0.4, 0, 3.2, 5.8, 40), title: 'HOW AN ENGINE', title2: 'WORKS?', count: 'IDLE', callouts: []},
  {at: 120, move: 40, cam: look(-2.4, 0, 3.7, 9, 0), to: look(-2.4, 0, 3.7, 10, 0), title: 'FOUR STROKES', count: 'STROKE',
    callouts: [{x: -2.4, y: 0, z: 4.1, dx: 190, dy: -190, lines: ['PISTON', 'UP AND DOWN']}]},
  {at: 240, move: 40, cam: look(-2.72, -0.6, 6.4, 14, 0), to: look(-2.72, -0.6, 6.4, 16, 0), title: 'FUEL INJECTOR', count: '250 BAR',
    callouts: [{x: -2.72, y: -0.6, z: 6.7, dx: 120, dy: 250, lines: ['DIRECT INJECTOR', '250 BAR']}]},
  {at: 360, move: 40, cam: look(-2.4, 0, 5.9, 18, 0), to: look(-2.4, 0, 5.9, 20, 0), title: 'VALVE TRAIN', count: '9.5 MM LIFT',
    callouts: [{x: -2.4, y: 0, z: 6.55, dx: 160, dy: 170, lines: ['CAM + VALVES', '9.5 MM LIFT']}]},
  /* Group 2 beat kept: 2.6 s dive into the cylinder head. */
  {at: 480, move: 78, cam: look(-2.4, 0, 6.0, 22, 0), to: look(-2.4, 0, 6.0, 30, 0), title: 'THE SPARK', count: 'IGNITION',
    callouts: [{x: -2.4, y: 0, z: 6.9, dx: 150, dy: 170, lines: ['SPARK PLUG', 'FIRES AT THE TOP']}]},
  {at: 610, move: 44, cam: look(0.2, 0, 3.2, 5.2, 20), to: look(0.3, 0, 3.2, 5.5, 20), title: 'FOUR CYLINDERS', count: 'BANG',
    callouts: [{x: 0, y: 0, z: 6.1, dx: 120, dy: -150, lines: ['FIRING ORDER', '1 - 3 - 4 - 2']}]},
  {at: 740, move: 40, cam: look(1.0, 1.8, 4.6, 10, 0), to: look(1.2, 2.0, 4.6, 11, 0), title: 'EXHAUST', count: '900 C',
    callouts: [{x: COLLECTOR.x, y: COLLECTOR.y, z: COLLECTOR.z, dx: -200, dy: 190, lines: ['EXHAUST', '900 C GAS']}]},
  {at: 860, move: 40, cam: look(3.2, 1.9, 1.5, 14, 0), to: look(3.4, 1.9, 1.5, 16, 0), title: 'TURBOCHARGER', count: '1.2 BAR',
    callouts: [{x: TURBO.x, y: TURBO.y, z: TURBO.z, dx: -150, dy: 170, lines: ['TURBO', '1.2 BAR BOOST']}]},
  {at: 980, move: 40, cam: look(-3.7, 0, 4.6, 11, 0), to: look(-3.7, 0, 4.6, 12, 0), title: 'TIMING CHAIN', count: 'CAM 1/2X',
    callouts: [{x: -3.85, y: 0, z: 1.9, dx: 200, dy: -120, lines: ['CRANK DRIVES CAM', 'CAM AT 1/2 CRANK']}]},
  {at: 1090, move: 40, cam: look(0.2, 0, 2.2, 8.5, 0), to: look(1.4, 0, 2.2, 9.5, 0), title: 'CRANKSHAFT', count: 'ROD + CRANK',
    callouts: [{x: -0.8, y: 0, z: 1.2, dx: 90, dy: 230, lines: ['CRANKSHAFT', 'UP-DOWN BECOMES SPIN']}]},
  {at: 1200, move: 40, cam: look(-2.4, -1.5, 2.0, 12, 0), to: look(-2.4, -1.5, 2.0, 13, 0), title: 'COOLING', count: '95 C',
    callouts: [{x: -2.4, y: -1.62, z: 1.5, dx: 150, dy: 170, lines: ['FINS + FAN', '95 C COOLANT']}]},
  /* Group 2 beat kept: 2.3 s push into the flywheel. */
  {at: 1310, move: 69, cam: look(4.1, 0, 1.2, 17, 0), to: look(4.1, 0, 1.2, 21, 0), title: 'REV IT UP', count: 'REDLINE',
    callouts: [{x: 4.1, y: 0, z: 1.2, dx: -190, dy: 180, lines: ['FLYWHEEL', 'KEEPS IT SPINNING']}]},
  {at: 1440, move: 40, cam: look(0.2, 0, 3.2, HOME_Z, 40), to: look(0.3, 0, 3.2, 5.8, 40), title: 'ALL FROM', title2: 'SMALL BANGS', count: 'IDLE', callouts: []},
];

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Pixel-art rev counter along the bottom. */
const Tach: React.FC<{rpm: number}> = ({rpm: r}) => {
  const ink = new Ink();
  const SEG = 26;
  const lit = Math.round((r / 5000) * SEG);
  for (let i = 0; i < SEG; i++) {
    const x = 44 + i * 24;
    const col = i >= 21 ? '#d6402a' : i >= 15 ? '#ffd34e' : C.accent2;
    ink.rect(x, 1128, 20, 36, i < lit ? col : '#16202c');
  }
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}} shapeRendering="crispEdges">
      {ink.render()}
    </svg>
  );
};

export const EngineScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames, fps} = useVideoConfig();
  const [handle] = useState(() => delayRender('pixel font'));
  useEffect(() => {
    loadPixelFont().then(() => continueRender(handle)).catch(() => continueRender(handle));
  }, [handle]);

  const base = camAt(frame, STAGES);

  // Per-bang camera kick (scaled up for punch) + sustained rev shake.
  let bang = 0;
  let kn = 0;
  for (const ig of IGNITIONS) {
    const age = frame - ig.f;
    if (age >= 0 && age < 6) {
      const v = 1 - age / 6;
      if (v > bang) {
        bang = v;
        kn = ig.f;
      }
    }
  }
  const rExact = rpmExact(frame);
  const revShake = Math.min(1, rExact / 6000);
  const shakePx = bang * 16 + revShake * 7;
  const z = base.zoom;
  const cam: Cam = {cx: base.cx + (((kn % 2) * 2 - 1) * shakePx * 0.5) / z, cy: base.cy + shakePx / z, zoom: z};

  const idx = STAGES.reduce((a, s, i) => (frame >= s.at ? i : a), 0);
  const stage = STAGES[idx];
  const nextAt = STAGES[idx + 1]?.at ?? durationInFrames;
  const rise = spring({frame: frame - stage.at, fps, config: {damping: 200, mass: 0.6}});
  const fade = idx === STAGES.length - 1 ? 1 : interpolate(frame, [nextAt - 14, nextAt - 2], [1, 0], clamp);
  // The closing home beat is trimmed: the title cuts as the end card takes over.
  const endCut = idx === STAGES.length - 1 ? interpolate(frame, [END_AT - 2, END_AT], [1, 0], clamp) : 1;
  const show = Math.min(rise, fade, endCut);
  const calloutShow = Math.min(spring({frame: frame - stage.at - 12, fps, config: {damping: 200, mass: 0.7}}), fade);

  const psi = PSI[Math.min(frame, DURATION - 1)];
  const r = rpm(frame);
  const lastIg = [...IGNITIONS].reverse().find((ig) => ig.f <= frame);
  const count =
    stage.count === 'STROKE' ? cylState(psi, 0).stroke
    : stage.count === 'BANG' ? (lastIg ? `BANG ${lastIg.cyl}` : 'BANG')
    : stage.count === 'RPM' ? `${r} RPM`
    : stage.count;

  const mapper = camMap(cam);
  const fxAmp = bang; // 0..1, only right after an ignition
  const hudShow = Math.min(1, fade);

  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.bgTop} 0%, ${C.bgBottom} 100%)`, overflow: 'hidden'}}>
      {MUSIC ? (
        <Audio
          src={staticFile(MUSIC)}
          loop={MUSIC_LOOP}
          volume={(f) => MUSIC_GAIN * interpolate(f, [0, 30, durationInFrames - 45, durationInFrames], [0, 1, 1, 0], clamp)}
        />
      ) : null}
      {SFX.ignition ? <Audio src={staticFile(SFX.ignition)} volume={SFX_GAIN * interpolate(rExact, [0, 6000], [0.5, 0.75], clamp)} /> : null}
      {SFX.exhaust ? <Audio src={staticFile(SFX.exhaust)} volume={SFX_GAIN * interpolate(rExact, [0, 3000, 6000], [0.0, 0.3, 0.45], clamp)} /> : null}
      {SFX.mechanical ? <Audio src={staticFile(SFX.mechanical)} volume={SFX_GAIN * interpolate(rExact, [0, 3000, 6000], [0.05, 0.2, 0.35], clamp)} /> : null}
      {SFX.intake ? <Audio src={staticFile(SFX.intake)} volume={SFX_GAIN * interpolate(rExact, [0, 3000, 6000], [0.0, 0.1, 0.18], clamp)} /> : null}

      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" style={{position: 'absolute', inset: 0}}>
        <Dust cam={cam} home={HOME_Z} />
        <Engine psi={psi} frame={frame} map={mapper} zoom={cam.zoom} />
        <FX frame={frame} map={mapper} amp={fxAmp} />
      </svg>

      <AbsoluteFill
        style={{background: 'radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 32%, rgba(0,0,0,0.78) 100%)', pointerEvents: 'none'}}
      />

      <Title line1={stage.title} line2={stage.title2} show={show} />
      <Hud value={String(r)} unit="RPM" mag={(cam.zoom / HOME_Z).toFixed(1)} count={count} show={hudShow} />
      <HudCount count={count} show={hudShow} />
      <DisplacementBadge show={hudShow} />
      <TorqueGauge frame={frame} show={hudShow} />
      <FiringStrip frame={frame} show={hudShow} />
      <CylPsi frame={frame} show={hudShow} />

      {stage.callouts.map((c, i) => (
        <Callout key={`${idx}-${i}`} at={project(c.x, c.y, c.z)} cam={cam} dx={c.dx} dy={c.dy} lines={c.lines} show={calloutShow} />
      ))}

      <Tach rpm={r} />
      <div style={{position: 'absolute', left: 44, top: 1086}}>
        <PixelText size={16} color={C.dim}>SLOW MOTION - REAL RPM SHOWN</PixelText>
      </div>
      <div style={{position: 'absolute', right: 44, top: 1086, textAlign: 'right'}}>
        <PixelText size={16} color={C.dim}>BOOST {boost(frame).toFixed(1)} BAR</PixelText>
      </div>

      {frame >= END_AT ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#05090e',
            opacity: interpolate(frame, [END_AT, END_AT + 24], [0, 0.82], clamp),
            pointerEvents: 'none',
          }}
        />
      ) : null}

      {frame >= END_AT ? (
        <div style={{position: 'absolute', left: 40, right: 40, top: 330, textAlign: 'center', opacity: interpolate(frame, [END_AT, END_AT + 20], [0, 1], clamp)}}>
          <div><PixelText size={40} color={C.accent}>PISTON ENGINE</PixelText></div>
          <div style={{marginTop: 8}}><PixelText size={32} color={C.white}>EPISODE 3</PixelText></div>
          <div style={{marginTop: 16}}><PixelText size={16} color={C.dim}>FOLLOW FOR MORE</PixelText></div>
        </div>
      ) : null}

      <AbsoluteFill
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.035) 0px, rgba(255,255,255,0.035) 1px, transparent 1px, transparent 4px)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
