# Inside The Machine - full project context

One file: the brief, the state, then every source file in full.

Reply with full replacement files, path on the first line.


<<< FILE: BRIEF.md

# Inside The Machine — brief, state, and what I want from you

You are the senior reviewer. The code below is mine, it compiles and it renders.
Improve it. Reply with full replacement files, path on the first line of each.
Do not send diffs against files you were not given; everything relevant is here.

---

## 1. What we are making

A YouTube Shorts series, **Inside The Machine**: pixel-art "how it works" videos.
A machine is shown as an isometric cutaway, a camera crawls into it until one
part is larger than the screen, a HUD counts the scale down, leader lines name
the parts, a clock waveform runs along the bottom. No voiceover. Music only.
40 seconds. The point of the format is that the viewer sees the scale collapse
from a whole chip to a single transistor.

Episode 1 is a **CPU**. One composition, `Machine`.

Final output: **720x1280, 30 fps, 1200 frames**, upscaled 2x with nearest
neighbour to 1440x2560.

Rendering runs on **GitHub Actions**, because the author's PC is weak: a local
render takes a long time and ties the machine up. The PC only starts Remotion
Studio for preview. Nothing in this project may depend on the author rendering
locally — every change has to be renderable in a clean Linux container with no
GPU, no extra system packages beyond ffmpeg, and no files that exist only on
this machine.

The pipeline: `workflow_dispatch` → `npm ci` → `remotion browser ensure` →
render `Machine` at 720x1280 → ffmpeg 2x nearest to 1440x2560 → upload artifact.
Render time is someone else's quota, so keep the composition cheap: no
thousands of DOM nodes, no per-frame image decoding, no filters.

## 2. The rule that governs every visual decision

**It must look drawn on a pixel grid, not vector art.**

Every projected point is snapped to `SNAP = 2` px. The camera is applied in
JavaScript (`camMap`), never through an SVG `viewBox` — a fractional viewBox
scale antialiases and the whole picture turns smooth. That bug already happened
once and cost a full rebuild. `shapeRendering="crispEdges"` on the art `<svg>`.

Curves are polygons: `ring()` samples a circle and the snapping turns it into a
staircase.

If a change makes an edge look soft, the change is wrong, however good it looks
in isolation.

## 3. What exists today

Seven stages, uneven lengths, exponential zoom between them. `HOME_Z = 1.5`, so
home reads x1.0 on the HUD and the deepest shot reads x35.

| Frames | Zoom | HUD | Headline | What the camera is on |
|---|---|---|---|---|
| 0–130 | 1.5 → 1.6 | 5.0 GHZ | HOW A CPU THINKS? | home shot, whole board, slow drift |
| 130–290 | 2.7 → 2.9 | 1,700 CONTACTS | PACKAGE | package + gold contact pads |
| 290–450 | 2.3 → 2.5 | 3 NM | THE LID LIFTS | lid explodes up, die exposed |
| 450–640 | 5.5 → 5.9 | 4 CORES | CORE | one core, cells flickering |
| 640–840 | 14 → 16 | 0.2 NS | TRANSISTOR | logic gates inside one core |
| 840–1030 | 28 → 52 | 0.2 NS | ON OR OFF | one transistor, gate opens and shuts |
| 1115–1200 | 1.5 → 1.56 | 5.0 GHZ | ALL IT DOES IS SWITCH | pull back to home |

Frames 1115+ also carry the end card: `EPISODE 2 / JET ENGINE / FOLLOW FOR MORE`.

Cameras are authored in world coordinates with
`look(x, y, z, zoom, dy, dx)`; `dx`/`dy` offset the target on screen. Each stage
has a `to` pose so every hold drifts instead of parking, and move lengths vary
(52, 34, 48, 88, 40, 85) so the cut has a build.

The clock waveform at the bottom stretches as the shot slows: `stretch` maps
depth 0→1 to 1→5, and the electron animation uses a separate "screen time" array
integrated from zoom, so electrons crawl when we are deep inside.

Music is wired: `MUSIC = 'music/track.mp3'` in `Machine.tsx`, faded in over 30
frames and out over the last 45. `public/music/track.mp3` is a 40.0 s,
712,810-byte track supplied by the author.

### File map

| File | Owns |
|---|---|
| `src/Machine.tsx` | Timeline. `STAGES` = camera, HUD copy, headline, callouts. Music, end card. |
| `src/Root.tsx` | Composition size, fps, duration. |
| `src/pixel/iso.ts` | 2:1 isometric projection, `U`, `ZU`, `SNAP`, `box()`, `ring()`, `project()`. |
| `src/pixel/raster.tsx` | The rasteriser: draws every face through a 2 px grid. This is the pixel look. |
| `src/pixel/Camera.tsx` | `Cam {cx, cy, zoom}`, `lerp`, `camMap(cam)`. |
| `src/pixel/Cpu.tsx` | The machine: platform, board, package, contact pads, die, 4 cores, cells, lid, explode, transistor detail, `focusOn`/`focusXY`. |
| `src/pixel/Dust.tsx` | Depth dust motes that drift with the camera. |
| `src/pixel/Bits.tsx` | Electrons on the board edge. |
| `src/pixel/Hud.tsx` | Top-left value+unit+multiplier, top-right counter. |
| `src/pixel/Title.tsx` | Two-line headline, line 2 accented. |
| `src/pixel/Callout.tsx` | Leader line + label plate (`#06080b`, 2 px `accent2`), clamped to frame. |
| `src/pixel/Wave.tsx` | Bottom clock signal. |
| `src/pixel/Scale.tsx` | Bottom-left scale bar, stacked `SCHEMATIC` / `NOT TO SCALE` when non-physical. |
| `src/pixel/Label.tsx` | `PixelText`, the only text primitive. |
| `src/pixel/Font.ts` | Silkscreen via `@font-face`, held with `delayRender`. |
| `src/pixel/palette.ts` | Every colour. |
| `src/pixel/grid.ts` | `W`, `H`, `ORIGIN` (360, 660). |

### Current numbers

`U = 12` screen px per world unit across (2:1 iso), `ZU = 13` per unit of height,
`SNAP = 2`. Board 18x18 units, height 1.2. Package 10x10, height 2.2. Lid 8.6.
Die 4.6. Core 2.05. Cell 0.17, pitch 0.215 — so at home a cell is about 2x3 px,
at the deepest shot about 50x75 px.

## 4. Constraints that are not negotiable

1. No `viewBox` camera. `camMap` only. The art `<svg>` viewBox stays exactly
   `0 0 720 1280`; zoom is a JS transform applied to every point before drawing.
2. No 1-decimal coordinates. Points snap to `SNAP = 2`, and only through
   `raster.tsx` / `iso.ts` — never hand-place a shape.
3. The exploded lid lifts by `explode * 5 * zoom`, not a fixed world height. A
   fixed lift leaves the lid hanging over the lens at 9x and fills the frame
   with a grey slab. This already happened.
4. No `blur`, `filter`, `boxShadow`, or glow on the art. The only gradients in
   the frame are the full-frame backdrop and the vignette, which sit outside the
   art `<svg>` and never touch a shape.
5. Silkscreen is the only typeface, self-hosted in `public/fonts`, loaded
   through `@font-face` and held by `delayRender` so CI does not render a
   fallback font.
6. On-screen numbers must be true:

| Shown | Reality |
|---|---|
| 5.0 GHZ | typical desktop boost clock |
| 1,700 CONTACTS | LGA1700 has 1,700 contact pads (pads, not pins) |
| 3 NM | current mainstream process class |
| 4 CORES | deliberately simplified; real chips have more |
| 0.2 NS | 1 / 5 GHz |
| 3 BILLION | order of magnitude only; real dies range 2–30 billion |

7. 720x1280, 30 fps, 1200 frames. Other sizes mean fractional upscaling, which
   softens the pixels.

## 5. Round 1 review — what changed (commit `41be03f`)

Claude's rewrite replaced 12 files. What it fixed, against the list that was
sent:

| Was weak | Now |
|---|---|
| Art read as flat low-poly | `raster.tsx` draws every face on a 2 px grid, with edge highlight, ramp and outline pass. |
| 9x stage was static | Split into two stages: TRANSISTOR (14→16) and ON OR OFF (28→52), with the focus gate visibly opening and shutting. |
| Every push landed dead centre | Cameras authored with `look()` in world coordinates, each stage drifts to a `to` pose, 7 uneven cuts. |
| HUD multiplier was invented | It is now `zoom / HOME_Z`, so home honestly reads x1.0. |
| Dead band in the home shot | `Dust.tsx` fills the empty space with drifting motes. |
| No audio | `MUSIC = 'music/track.mp3'`, user-supplied 40 s track, faded in/out. |

Follow-up fixes applied after stills were inspected:

- `Scale.tsx` stacks `SCHEMATIC` / `NOT TO SCALE` on two lines instead of overflowing.
- `Callout.tsx` got a dark label plate (2 px `accent2` border) for readability, plus a wrapper fix (`width: W, height: H`) — without it the `right:` anchor measured from a zero-width parent and pushed the f0900 label off-screen.
- `Cpu.tsx` darkens the board by zoom (`mixHex`, `PCB_DEEP`) so the core stage is not a flat green wall.

## 6. What is still open

1. Three `machine-1440.mp4` artifacts have been downloaded to `out/renders/`
   (39.9 MB, 41.5 MB, 41.5 MB). Which of them actually carry an audio stream is
   **not yet checked**. The workflow uses `-map 0:a?`, so a silent render still
   succeeds — audio has to be verified, not assumed.
2. `claude files 2/` holds Episode 2 source from Claude (`Engine.tsx`,
   `EngineScene.tsx`, `timeline.ts`, `Root.tsx`, `Machine.tsx`, `Cpu.tsx`,
   `engine.mp3`, `engine-preview.png`). Untracked, not reviewed, not merged.
3. The last two stages share `0.2 NS`; only the headline and counter change.
   Deliberate, but worth a look once Episode 2 proves the template.

## 7. After this

- Episode 1 is code-complete and pushed (`84a4436`). What remains is verifying
  the CI artifact's audio, then uploading.
- Thumbnail and upload copy drafted (`UPLOAD.md`).
- Episode 2 is a jet engine: same skeleton, new machine component, same HUD.
  Claude's draft files are sitting in `claude files 2/` and have not been
  reviewed or merged. That is the next session's job.
- The long game is a template where a new episode is one new file plus a
  `STAGES` table.

>>> END FILE

<<< FILE: src\Root.tsx

import React from 'react';
import {Composition} from 'remotion';
import {Machine} from './Machine';

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Machine"
    component={Machine}
    durationInFrames={1200}
    fps={30}
    width={720}
    height={1280}
  />
);

>>> END FILE

<<< FILE: src\Machine.tsx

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
const look = (x: number, y: number, z: number, zoom: number, dy = 0, dx = 0): Cam => {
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

export function camAt(frame: number, stages: Stage[]): Cam {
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

>>> END FILE

<<< FILE: src\pixel\Bits.tsx

import React from 'react';
import {C} from './palette';
import {MapPt, pts} from './iso';
import {Ink} from './raster';

/**
 * Data on the board. Electrons run the board edge; four cables run off the
 * board and out of frame so the signal visibly comes from somewhere.
 * `t` is seconds of screen time.
 */
export const Bits: React.FC<{t: number; map: MapPt}> = ({t, map}) => {
  const ink = new Ink();
  const EDGE = 8.6;
  const q = (x: number, y: number, z: number, s: number, fill: string) =>
    ink.poly(
      pts(
        [
          [x, y, z],
          [x + s, y, z],
          [x + s, y + s, z],
          [x, y + s, z],
        ],
        map,
      ),
      fill,
    );

  // cables (drawn first so electrons sit on top)
  const lanes = [-3, -1, 1, 3];
  lanes.forEach((l, k) => {
    ink.line(pts([[9, l, 0.6], [44, l, 0.6]], map), '#1a2433');
    ink.line(pts([[l, 9, 0.6], [l, 44, 0.6]], map), '#1a2433');
    for (let n = 0; n < 5; n++) {
      const p = 9.6 + ((t * 6 + n * 7 + k * 2.3) % 35);
      q(p, l - 0.15, 0.6, 0.45, C.accent2);
      q(l - 0.15, p, 0.6, 0.45, C.accent2);
    }
  });

  for (let i = 0; i < 7; i++) {
    const p = (t * 0.38 + i * 0.14) % 1;
    const v = -EDGE + p * EDGE * 2;
    const edges: [number, number][] = [
      [v, -EDGE],
      [v, EDGE],
      [-EDGE, v],
      [EDGE, v],
    ];
    edges.forEach(([x, y]) => q(x, y, 1.25, 0.45, C.glow));
  }
  return <g>{ink.render()}</g>;
};

>>> END FILE

<<< FILE: src\pixel\Callout.tsx

import React from 'react';
import {C} from './palette';
import {Cam, toScreen} from './Camera';
import {PixelText} from './Label';
import {H, W} from './grid';
import {Ink} from './raster';

const BW = 260;
const PAD = 24;

/**
 * Leader line from a point on the machine out to a label. The line is a
 * pixel staircase (not a rotated div, which antialiases) and the end point is
 * clamped inside the frame.
 */
export const Callout: React.FC<{
  at: {x: number; y: number};
  cam: Cam;
  dx: number;
  dy: number;
  lines: string[];
  show: number;
}> = ({at, cam, dx, dy, lines, show}) => {
  const s = toScreen(at, cam);
  const ex = Math.max(PAD, Math.min(W - PAD, s.x + dx));
  const ey = Math.max(190, Math.min(H - 260, s.y + dy));
  const sx = Math.round(s.x / 2) * 2;
  const sy = Math.round(s.y / 2) * 2;
  const tx = Math.round((sx + (ex - sx) * show) / 2) * 2;
  const ty = Math.round((sy + (ey - sy) * show) / 2) * 2;

  const ink = new Ink();
  ink.line([{x: sx, y: sy}, {x: tx, y: ty}], C.accent2);
  ink.line([{x: sx, y: sy + 2}, {x: tx, y: ty + 2}], C.accent2);
  ink.rect(sx - 6, sy - 6, 12, 12, C.line);
  ink.rect(sx - 4, sy - 4, 8, 8, C.accent2);

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: H, opacity: show}}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}} shapeRendering="crispEdges">
        {ink.render()}
      </svg>
      <div
        style={{
          position: 'absolute',
          top: ey - 20,
          ...(ex + 12 + BW > W - PAD ? {right: W - (ex - 12)} : {left: ex + 12}),
          background: '#06080b',
          border: `2px solid ${C.accent2}`,
          padding: '6px 12px',
          whiteSpace: 'nowrap',
        }}
      >
        {lines.map((l, i) => (
          <div key={i} style={{marginBottom: i === lines.length - 1 ? 0 : 2}}>
            <PixelText size={i === 0 ? 24 : 16} color={i === 0 ? C.white : C.accent}>
              {l}
            </PixelText>
          </div>
        ))}
      </div>
    </div>
  );
};

>>> END FILE

<<< FILE: src\pixel\Camera.tsx

import {H, W} from './grid';
import {MapPt, SNAP} from './iso';

export type Cam = {cx: number; cy: number; zoom: number};

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/**
 * The camera is applied in JS, not with an SVG viewBox, so every point can be
 * rounded to a whole art pixel. That is the difference between "small drawing"
 * and "pixel art".
 */
export const camMap = (cam: Cam): MapPt => (p) => {
  const x = (p.x - cam.cx) * cam.zoom + W / 2;
  const y = (p.y - cam.cy) * cam.zoom + H / 2;
  return {x: Math.round(x / SNAP) * SNAP, y: Math.round(y / SNAP) * SNAP};
};

/** World point -> pixel position on the final frame. */
export const toScreen = (p: {x: number; y: number}, cam: Cam) => {
  const m = camMap(cam)(p);
  return {x: m.x, y: m.y};
};

>>> END FILE

<<< FILE: src\pixel\Chip.tsx

/**
 * Old flat (non-isometric) CPU drawing. Superseded by Cpu.tsx.
 * Kept as an alias so nothing that imports `Chip` breaks.
 */
export {Cpu as Chip} from './Cpu';

>>> END FILE

<<< FILE: src\pixel\Cpu.tsx

import React from 'react';
import {C, M, Mat} from './palette';
import {boxPts, MapPt, Pt, pts, project, ringPts} from './iso';
import {ORIGIN} from './grid';
import {Ink} from './raster';

/* ---- model (world units) ------------------------------------------------ */
const BOARD = {s: 9, h: 1.2};
const PKG = {s: 5, h: 2.2, z: BOARD.h};
const LID = {s: 4.3, h: 0.25, z: PKG.z + PKG.h};
const DIE = {s: 2.3, h: 0.45, z: BOARD.h};
const CORE = {s: 2.05, h: 0.12, z: DIE.z + DIE.h};
export const CELL_Z = CORE.z + CORE.h;

export const CORES: [number, number][] = [
  [-2.15, -2.15],
  [0.1, -2.15],
  [-2.15, 0.1],
  [0.1, 0.1],
];
const PINS = Array.from({length: 9}, (_, i) => -4.4 + i * 1.1);
const CELL = 0.17;
const PITCH = 0.215;
const N = 9;

/** The one transistor the last stage zooms into: core 3, cell (4,4). */
export const FOCUS = {core: 3, i: 4, j: 4};
export const focusXY = () => ({
  x: CORES[FOCUS.core][0] + 0.06 + FOCUS.i * PITCH + CELL / 2,
  y: CORES[FOCUS.core][1] + 0.06 + FOCUS.j * PITCH + CELL / 2,
});
const FOCUS_HALF = 24;
export const focusOn = (frame: number) => Math.floor(frame / FOCUS_HALF) % 2 === 0;

/* ---- logic: every row is a shift register, bits slide one cell per tick ---- */
const SHIFT = 6;
const hash = (a: number, b: number) => {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
};
const bit = (k: number, j: number, seed: number) => (hash(k + 1000, j * 31 + seed) & 7) < 3;

type CellState = {on: boolean; fresh: boolean};
const cellState = (i: number, j: number, ci: number, frame: number): CellState => {
  if (ci === FOCUS.core && i === FOCUS.i && j === FOCUS.j) {
    const on = focusOn(frame);
    return {on, fresh: frame % FOCUS_HALF < 3};
  }
  const s = Math.floor(frame / SHIFT);
  const on = bit(i - s, j, ci * 53);
  const prev = bit(i - s + 1, j, ci * 53);
  return {on, fresh: frame % SHIFT < 2 && on !== prev};
};

/* ---- drawing helpers ----------------------------------------------------- */
const up = (p: Pt, n = 2): Pt => ({x: p.x, y: p.y - n});

function band(ink: Ink, a: Pt, b: Pt, t: number, fill: string) {
  ink.checker([a, b, up(b, t), up(a, t)], fill, 0);
}

type Opt = {outline?: boolean; rim?: boolean; shade?: boolean};

function cube(
  ink: Ink,
  map: MapPt,
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  m: Mat,
  o: Opt = {},
) {
  const {outline = true, rim = true, shade = true} = o;
  const f = boxPts(x, y, z, w, d, h, map);
  ink.poly(f.left, m.left);
  ink.poly(f.right, m.right);
  ink.poly(f.top, m.top);

  if (shade && f.right[0].y - f.right[3].y >= 16) {
    // contact-shadow dither along the bottom edge of both side faces
    band(ink, f.right[0], f.right[1], 6, m.left);
    band(ink, f.left[0], f.left[1], 6, m.line);
  }
  if (outline) {
    ink.line(f.top, m.line, true);
    ink.line(f.right, m.line, true);
    ink.line(f.left, m.line, true);
    if (rim) ink.line([up(f.top[3]), up(f.top[2]), up(f.top[1])], m.hi);
  }
}

function flat(ink: Ink, map: MapPt, x: number, y: number, z: number, w: number, d: number, fill: string) {
  ink.poly(
    pts(
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z],
      ],
      map,
    ),
    fill,
  );
}

const path = (map: MapPt, list: [number, number, number][]) => pts(list, map);

/* ---- the machine ---------------------------------------------------------- */
const mixHex = (a: string, b: string, t: number) => {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, '0')).join('');
};
const PCB_DEEP: Mat = {hi: '#1d5a42', top: '#0f3a2a', right: '#0b2a1f', left: '#08201a', line: '#041410'};

export const Cpu: React.FC<{explode: number; frame: number; map: MapPt; zoom: number}> = ({
  explode,
  frame,
  map,
  zoom,
}) => {
  const ink = new Ink();
  // Lifted in world units and scaled by zoom, so the lid always clears the lens.
  const L = explode * 5 * zoom;
  const small = zoom < 2;
  const deep = zoom >= 12;
  const detail = zoom < 4; // board texture is clutter once we are inside the die

  const td = Math.min(1, Math.max(0, (zoom - 2.5) / 3));
  const pcb: Mat = {
    hi: mixHex(M.pcb.hi, PCB_DEEP.hi, td),
    top: mixHex(M.pcb.top, PCB_DEEP.top, td),
    right: mixHex(M.pcb.right, PCB_DEEP.right, td),
    left: mixHex(M.pcb.left, PCB_DEEP.left, td),
    line: mixHex(M.pcb.line, PCB_DEEP.line, td),
  };

  /* studio platform: staircase rings */
  const cy = ORIGIN.y + 6;
  ink.poly(ringPts(ORIGIN.x, cy, 300, 150, 96, map), '#080b10');
  ink.line(ringPts(ORIGIN.x, cy, 272, 136, 96, map), C.line, true);
  ink.line(ringPts(ORIGIN.x, cy, 205, 102, 96, map), '#141b26', true);

  /* board */
  cube(ink, map, -BOARD.s, -BOARD.s, 0, BOARD.s * 2, BOARD.s * 2, BOARD.h, pcb);

  const zt = BOARD.h;
  /* traces fan out from the pin rows, with 45-degree jogs */
  if (detail) PINS.forEach((t, k) => {
    const j = ((k % 3) - 1) * 0.55;
    const e = 7.2 + (k % 2) * 0.7;
    ink.line(path(map, [[t + 0.25, 5.6, zt], [t + 0.25, 6.3, zt], [t + 0.25 + j, 6.3 + Math.abs(j), zt], [t + 0.25 + j, e, zt]]), '#58c796');
    ink.line(path(map, [[t + 0.25, -5.6, zt], [t + 0.25, -6.3, zt], [t + 0.25 + j, -6.3 - Math.abs(j), zt], [t + 0.25 + j, -e, zt]]), '#1f7a56');
    ink.line(path(map, [[5.6, t + 0.25, zt], [6.3, t + 0.25, zt], [6.3 + Math.abs(j), t + 0.25 + j, zt], [e, t + 0.25 + j, zt]]), '#58c796');
    ink.line(path(map, [[-5.6, t + 0.25, zt], [-6.3, t + 0.25, zt], [-6.3 - Math.abs(j), t + 0.25 + j, zt], [-e, t + 0.25 + j, zt]]), '#1f7a56');
  });
  /* vias at the trace ends */
  if (detail) PINS.forEach((t, k) => {
    const e = 7.2 + (k % 2) * 0.7;
    const j = ((k % 3) - 1) * 0.55;
    [[t + 0.25 + j, e], [t + 0.25 + j, -e], [e, t + 0.25 + j], [-e, t + 0.25 + j]].forEach(([vx, vy]) =>
      flat(ink, map, vx - 0.15, vy - 0.15, zt, 0.3, 0.3, M.gold.top),
    );
  });

  /* LGA land grid under the package: the "1,700 contacts" you see once it lifts */
  for (let i = 0; detail && i < 17; i++) {
    for (let j = 0; j < 17; j++) {
      const px = -4.8 + i * 0.6;
      const py = -4.8 + j * 0.6;
      if (Math.abs(px) < 2.75 && Math.abs(py) < 2.75) continue;
      flat(ink, map, px, py, zt, 0.32, 0.32, M.gold.top);
    }
  }

  /* die + cores */
  cube(ink, map, -DIE.s, -DIE.s, DIE.z, DIE.s * 2, DIE.s * 2, DIE.h, M.die);
  flat(ink, map, -0.08, -2.15, CORE.z, 0.16, 4.3, '#46536a');
  flat(ink, map, -2.15, -0.08, CORE.z, 4.3, 0.16, '#46536a');
  CORES.forEach(([cx, cyy]) =>
    cube(ink, map, cx, cyy, CORE.z, CORE.s, CORE.s, CORE.h, M.core, {shade: false}),
  );

  /* cells / transistors, drawn back to front */
  CORES.forEach(([cx, cyy], ci) => {
    for (let s = 0; s <= 2 * (N - 1); s++) {
      for (let i = Math.max(0, s - (N - 1)); i <= Math.min(N - 1, s); i++) {
        const j = s - i;
        const x = cx + 0.06 + i * PITCH;
        const y = cyy + 0.06 + j * PITCH;
        const st = cellState(i, j, ci, frame);

        if (!deep) {
          flat(ink, map, x, y, CELL_Z, CELL, CELL, st.on ? (st.fresh ? '#d8fff0' : C.core) : C.coreOff);
          continue;
        }

        const z = CELL_Z;
        // wire into / out of this cell along the row, lit while it carries a 1
        flat(ink, map, x - (PITCH - CELL), y + 0.07, z, PITCH, 0.03, st.on ? C.accent2 : '#134036');
        flat(ink, map, x, y, z, CELL, CELL, '#0b2f27');
        const pad = st.on ? M.gold.hi : M.gold.top;
        flat(ink, map, x, y + 0.02, z, 0.045, 0.13, pad);
        flat(ink, map, x + 0.125, y + 0.02, z, 0.045, 0.13, pad);
        flat(ink, map, x + 0.045, y + 0.02, z, 0.08, 0.13, st.on ? C.core : '#0f3b30');
        cube(ink, map, x + 0.065, y - 0.01, z, 0.04, 0.19, 0.04, st.on ? M.gate : M.gateOff, {shade: false});
      }
    }
  });

  /* selection box on the focus transistor */
  if (deep) {
    const f = focusXY();
    const hx = 0.17;
    const box4 = pts(
      [
        [f.x - hx, f.y - hx, CELL_Z],
        [f.x + hx, f.y - hx, CELL_Z],
        [f.x + hx, f.y + hx, CELL_Z],
        [f.x - hx, f.y + hx, CELL_Z],
      ],
      map,
    );
    ink.line(box4, C.accent, true);
    ink.line(box4.map((q) => up(q)), C.accent, true);
  }

  /* package + pins float away when exploded */
  const o: Opt = {outline: !small, rim: !small, shade: !small};
  PINS.forEach((t) => {
    cube(ink, map, t, -5.35, 0.2 + L, 0.5, 0.55, 1.0, M.gold, o);
    cube(ink, map, t, 4.8, 0.2 + L, 0.5, 0.55, 1.0, M.gold, o);
    cube(ink, map, -5.35, t, 0.2 + L, 0.55, 0.5, 1.0, M.gold, o);
    cube(ink, map, 4.8, t, 0.2 + L, 0.55, 0.5, 1.0, M.gold, o);
  });
  cube(ink, map, -PKG.s, -PKG.s, PKG.z + L, PKG.s * 2, PKG.s * 2, PKG.h, M.pkg);
  cube(ink, map, -LID.s, -LID.s, LID.z + L, LID.s * 2, LID.s * 2, LID.h, M.lid);

  /* lid detail: inset bevel, engraved bars, pin-1 notch */
  const lz = LID.z + L + LID.h;
  const ins = 0.45;
  ink.line(path(map, [[-LID.s + ins, LID.s - ins, lz], [LID.s - ins, LID.s - ins, lz], [LID.s - ins, -LID.s + ins, lz]]), M.lid.right);
  ink.line(path(map, [[-LID.s + ins, LID.s - ins, lz], [-LID.s + ins, -LID.s + ins, lz], [LID.s - ins, -LID.s + ins, lz]]), M.lid.hi);
  flat(ink, map, -1.5, -0.9, lz, 3.0, 0.42, M.lid.right);
  flat(ink, map, -1.5, -0.1, lz, 2.1, 0.24, M.lid.left);
  flat(ink, map, -1.5, 0.32, lz, 2.7, 0.18, M.lid.left);
  flat(ink, map, -LID.s, -LID.s, lz, 0.7, 0.7, M.lid.line);

  return <g>{ink.render()}</g>;
};

export const projectFocus = () => {
  const f = focusXY();
  return project(f.x, f.y, CELL_Z);
};

>>> END FILE

<<< FILE: src\pixel\Dust.tsx

import React from 'react';
import {Cam} from './Camera';
import {H, W} from './grid';
import {Ink} from './raster';

const N = 56;
const seed = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * Far backdrop specks. They flow outward as the camera dives (zoom^0.5, so
 * they are slower than the machine = parallax) and slide with the camera pan.
 * Pure 2x2 px squares on the art grid.
 */
export const Dust: React.FC<{cam: Cam; home: number}> = ({cam, home}) => {
  const ink = new Ink();
  const RMIN = 70;
  const RMAX = 980;
  const span = Math.log(RMAX / RMIN);
  const flow = 0.5 * Math.log(cam.zoom / home);
  const px = -(cam.cx - W / 2) * Math.sqrt(cam.zoom / home) * 0.25;
  const py = -(cam.cy - H / 2 - 10) * Math.sqrt(cam.zoom / home) * 0.25;
  for (let i = 0; i < N; i++) {
    const a = seed(i, 1) * Math.PI * 2;
    let u = (seed(i, 2) * span + flow) % span;
    if (u < 0) u += span;
    const r = RMIN * Math.exp(u);
    const x = Math.round((W / 2 + Math.cos(a) * r * 0.8 + px) / 2) * 2;
    const y = Math.round((H / 2 + Math.sin(a) * r + py) / 2) * 2;
    ink.rect(x, y, 2, 2, seed(i, 3) > 0.7 ? '#33445c' : '#1f2b3c');
  }
  return <g>{ink.render()}</g>;
};

>>> END FILE

<<< FILE: src\pixel\Hud.tsx

import React from 'react';
import {C} from './palette';
import {PixelText} from './Label';

/** Top-left measurement block, like the reference's "4.308 MS / x400". */
export const Hud: React.FC<{
  value: string;
  unit: string;
  mag: string;
  count: string;
  show: number;
}> = ({value, unit, mag, count, show}) => (
  <div
    style={{
      position: 'absolute',
      left: 44,
      top: 52,
      opacity: show,
      transform: `translateY(${(1 - show) * -20}px)`,
    }}
  >
    <div style={{display: 'flex', alignItems: 'flex-end', gap: 12}}>
      <PixelText size={56}>
        {value}
      </PixelText>
      <PixelText size={24} style={{paddingBottom: 8}}>
        {unit}
      </PixelText>
    </div>
    <div style={{marginTop: 8}}>
      <PixelText size={24} color={C.accent}>
        x{mag}
      </PixelText>
    </div>
  </div>
);

/** Top-right ticking counter. */
export const HudCount: React.FC<{count: string; show: number}> = ({count, show}) => (
  <div
    style={{
      position: 'absolute',
      right: 44,
      top: 60,
      textAlign: 'right',
      opacity: show,
    }}
  >
    <PixelText size={32} color={C.accent2}>
      {count}
    </PixelText>
  </div>
);

>>> END FILE

<<< FILE: src\pixel\Label.tsx

import React from 'react';
import {FONT} from './palette';

/** Every piece of text in the video goes through here, so the font never drifts. */
export const PixelText: React.FC<{
  size?: number;
  bold?: boolean;
  color?: string;
  tracking?: number;
  glow?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({size = 20, bold = true, color = '#eef3f8', tracking = 0, glow = 0, style, children}) => (
  <span
    style={{
      fontFamily: FONT,
      fontWeight: bold ? 700 : 400,
      fontSize: size,
      letterSpacing: tracking,
      lineHeight: 1.3,
      color,
      textShadow: glow ? `0 0 ${glow}px currentColor` : undefined,
      ...style,
    }}
  >
    {children}
  </span>
);

>>> END FILE

<<< FILE: src\pixel\raster.tsx

import React from 'react';
import {H, W} from './grid';
import type {Pt} from './iso';

/**
 * A tiny software rasteriser for the art layer.
 *
 * The art grid is 2x2 screen px (360 x 640 art pixels). Every shape is
 * scan-converted onto that grid and emitted as 2px-tall rects, so edges are
 * real pixel staircases at the art-pixel size, outlines are exactly one art
 * pixel, and a dither is a true per-pixel checker. Plain SVG polygons cannot
 * do that: their edges rasterise at 1 screen px, so a 2px outline sits on top
 * of 1px stairs and the picture reads as vector art.
 *
 * Output is a handful of <path> nodes (consecutive shapes of the same colour
 * share one), so the DOM stays tiny. Shapes outside the frame cost nothing.
 */
const PX = 2;
const COLS = W / PX;
const ROWS = H / PX;

type Batch = {fill: string; d: string[]};

export class Ink {
  private batches: Batch[] = [];
  private cur: Batch | null = null;

  private sink(fill: string): string[] {
    if (!this.cur || this.cur.fill !== fill) {
      this.cur = {fill, d: []};
      this.batches.push(this.cur);
    }
    return this.cur.d;
  }

  private scan(p: Pt[], emit: (r: number, c0: number, c1: number) => void) {
    const n = p.length;
    if (n < 3) return;
    const ax: number[] = new Array(n);
    const ay: number[] = new Array(n);
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < n; i++) {
      ax[i] = p[i].x / PX;
      ay[i] = p[i].y / PX;
      if (ax[i] < minX) minX = ax[i];
      if (ax[i] > maxX) maxX = ax[i];
      if (ay[i] < minY) minY = ay[i];
      if (ay[i] > maxY) maxY = ay[i];
    }
    if (maxY <= 0 || minY >= ROWS || maxX <= 0 || minX >= COLS) return;

    const r0 = Math.max(0, Math.ceil(minY - 0.5));
    const r1 = Math.min(ROWS - 1, Math.ceil(maxY - 0.5) - 1);
    const xs: number[] = [];
    for (let r = r0; r <= r1; r++) {
      const ys = r + 0.5;
      xs.length = 0;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const y0 = ay[j];
        const y1 = ay[i];
        if ((y0 <= ys && y1 > ys) || (y1 <= ys && y0 > ys)) {
          xs.push(ax[j] + ((ys - y0) * (ax[i] - ax[j])) / (y1 - y0));
        }
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const c0 = Math.max(0, Math.ceil(xs[k] - 0.5));
        const c1 = Math.min(COLS, Math.ceil(xs[k + 1] - 0.5));
        if (c1 > c0) emit(r, c0, c1);
      }
    }
  }

  /** Solid fill. Identical runs on consecutive rows are merged into one rect. */
  poly(p: Pt[], fill: string) {
    const d = this.sink(fill);
    let pr = -9;
    let pc0 = 0;
    let pc1 = 0;
    let rs = 0;
    const flush = () => {
      if (pr < 0) return;
      const w = (pc1 - pc0) * PX;
      d.push(`M${pc0 * PX} ${rs * PX}h${w}v${(pr - rs + 1) * PX}h${-w}z`);
    };
    this.scan(p, (r, c0, c1) => {
      if (r === pr + 1 && c0 === pc0 && c1 === pc1) {
        pr = r;
        return;
      }
      flush();
      pr = r;
      rs = r;
      pc0 = c0;
      pc1 = c1;
    });
    flush();
  }

  /** 50% checker fill: every other art pixel. `parity` flips which half. */
  checker(p: Pt[], fill: string, parity = 0) {
    const d = this.sink(fill);
    this.scan(p, (r, c0, c1) => {
      for (let c = c0; c < c1; c++) {
        if (((c + r) & 1) === parity) d.push(`M${c * PX} ${r * PX}h${PX}v${PX}h${-PX}z`);
      }
    });
  }

  rect(x: number, y: number, w: number, h: number, fill: string) {
    this.poly(
      [
        {x, y},
        {x: x + w, y},
        {x: x + w, y: y + h},
        {x, y: y + h},
      ],
      fill,
    );
  }

  /**
   * One-art-pixel line through the points. Each pixel is computed from the line
   * equation per column (or row), so clipping never changes the staircase.
   */
  line(p: Pt[], fill: string, close = false) {
    const keys = new Set<number>();
    const put = (c: number, r: number) => {
      if (c >= 0 && c < COLS && r >= 0 && r < ROWS) keys.add(r * 512 + c);
    };
    const seg = (a: Pt, b: Pt) => {
      const x0 = Math.round(a.x / PX);
      const y0 = Math.round(a.y / PX);
      const x1 = Math.round(b.x / PX);
      const y1 = Math.round(b.y / PX);
      const dx = x1 - x0;
      const dy = y1 - y0;
      if (dx === 0 && dy === 0) {
        put(x0, y0);
      } else if (Math.abs(dx) >= Math.abs(dy)) {
        const lo = Math.max(0, Math.min(x0, x1));
        const hi = Math.min(COLS - 1, Math.max(x0, x1));
        for (let c = lo; c <= hi; c++) put(c, Math.round(y0 + ((c - x0) * dy) / dx));
      } else {
        const lo = Math.max(0, Math.min(y0, y1));
        const hi = Math.min(ROWS - 1, Math.max(y0, y1));
        for (let r = lo; r <= hi; r++) put(Math.round(x0 + ((r - y0) * dx) / dy), r);
      }
    };
    for (let i = 0; i + 1 < p.length; i++) seg(p[i], p[i + 1]);
    if (close && p.length > 2) seg(p[p.length - 1], p[0]);
    if (!keys.size) return;

    const d = this.sink(fill);
    const sorted = Array.from(keys).sort((a, b) => a - b);
    let start = sorted[0];
    let prev = start;
    const emit = (s: number, e: number) => {
      const r = Math.floor(s / 512);
      const c = s - r * 512;
      d.push(`M${c * PX} ${r * PX}h${(e - s + 1) * PX}v${PX}h${-(e - s + 1) * PX}z`);
    };
    for (let i = 1; i < sorted.length; i++) {
      const k = sorted[i];
      if (k === prev + 1 && Math.floor(k / 512) === Math.floor(prev / 512)) {
        prev = k;
      } else {
        emit(start, prev);
        start = k;
        prev = k;
      }
    }
    emit(start, prev);
  }

  render(): React.ReactNode {
    return (
      <g>
        {this.batches.map((b, i) => (
          <path key={i} d={b.d.join('')} fill={b.fill} />
        ))}
      </g>
    );
  }
}

>>> END FILE

<<< FILE: src\pixel\Scale.tsx

import React from 'react';
import {C} from './palette';
import {PixelText} from './Label';
import {U} from './iso';

/** 5.0 GHz desktop package: 10 world units = 37.5 mm (LGA1700 is 37.5 x 45). */
export const MM_PER_UNIT = 3.75;

const nice = (mm: number) => {
  const p = Math.pow(10, Math.floor(Math.log10(mm)));
  const m = mm / p;
  return (m >= 5 ? 5 : m >= 2 ? 2 : 1) * p;
};
const fmt = (mm: number) => (mm >= 10 ? `${mm / 10} CM` : mm >= 1 ? `${mm} MM` : `${Math.round(mm * 1000)} UM`);

/**
 * Map-style scale bar, computed from the real camera zoom so it is true for
 * the physical stages. Deeper than the core the picture is a schematic (a cell
 * stands for a block of gates, not one 50 nm transistor), so it says so.
 */
export const Scale: React.FC<{zoom: number; physical: boolean; show: number}> = ({zoom, physical, show}) => {
  const mmPerPx = MM_PER_UNIT / (U * zoom);
  const mm = nice(132 * mmPerPx);
  const width = Math.round(mm / mmPerPx / 4) * 4;
  return (
    <div style={{position: 'absolute', left: 44, top: 1004, opacity: show}}>
      <div>
        <PixelText size={16} color={C.dim}>
          {physical ? fmt(mm) : 'SCHEMATIC'}
        </PixelText>
      </div>
      {physical ? (
        <div style={{position: 'relative', marginTop: 6, width, height: 12}}>
          <div style={{position: 'absolute', left: 0, top: 4, width, height: 4, background: C.dim}} />
          <div style={{position: 'absolute', left: 0, top: 0, width: 4, height: 12, background: C.dim}} />
          <div style={{position: 'absolute', left: width - 4, top: 0, width: 4, height: 12, background: C.dim}} />
        </div>
      ) : (
        <div>
          <PixelText size={16} color={C.dim}>
            NOT TO SCALE
          </PixelText>
        </div>
      )}
    </div>
  );
};

>>> END FILE

<<< FILE: src\pixel\Title.tsx

import React from 'react';
import {C} from './palette';
import {PixelText} from './Label';

/** Centred headline. Second line carries the accent colour. */
export const Title: React.FC<{
  line1: string;
  line2?: string;
  show: number;
  top?: number;
}> = ({line1, line2, show, top = 168}) => (
  <div
    style={{
      position: 'absolute',
      left: 40,
      right: 40,
      top,
      textAlign: 'center',
      opacity: show,
      transform: `translateY(${(1 - show) * 18}px)`,
    }}
  >
    <div>
      <PixelText size={40} tracking={1}>
        {line1}
      </PixelText>
    </div>
    {line2 ? (
      <div style={{marginTop: 8}}>
        <PixelText size={40} color={C.accent} tracking={1}>
          {line2}
        </PixelText>
      </div>
    ) : null}
  </div>
);

>>> END FILE

<<< FILE: src\pixel\Wave.tsx

import React from 'react';
import {C} from './palette';
import {H, W} from './grid';
import {Ink} from './raster';

const TOP = 1110;
const LOW = 1160;

/**
 * Clock signal at the bottom, drawn as a true square wave on the art grid
 * (the old polyline sampled every 6px, so its edges were diagonal).
 * `t` is screen time; `stretch` widens the pulses as the shot slows.
 */
export const Wave: React.FC<{t: number; stretch: number; show: number}> = ({t, stretch, show}) => {
  const ink = new Ink();
  const HALF = 13; // art px per half-cycle at stretch 1
  const lvl = (c: number) => Math.floor((c / stretch + t * 48) / HALF) % 2 === 0;
  ink.checker(
    [
      {x: 0, y: TOP},
      {x: W, y: TOP},
      {x: W, y: TOP + 2},
      {x: 0, y: TOP + 2},
    ],
    C.line,
  );
  let start = 0;
  let cur = lvl(0);
  const flush = (c: number) => {
    const y = cur ? TOP : LOW;
    ink.rect(start * 2, y, (c - start) * 2, 2, C.accent2);
  };
  for (let c = 1; c <= W / 2; c++) {
    const l = c < W / 2 ? lvl(c) : cur;
    if (l !== cur) {
      flush(c);
      ink.rect(c * 2 - 2, TOP, 2, LOW - TOP + 2, C.accent2);
      start = c;
      cur = l;
    }
  }
  flush(W / 2);
  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      style={{position: 'absolute', inset: 0, opacity: show}}
      shapeRendering="crispEdges"
    >
      {ink.render()}
    </svg>
  );
};

>>> END FILE

<<< FILE: src\pixel\Font.ts

import {staticFile} from 'remotion';

let injected = false;

/** Loads the Silkscreen pixel font before anything renders. */
export const loadPixelFont = (): Promise<void> => {
  if (!injected) {
    injected = true;
    const style = document.createElement('style');
    style.textContent = `
@font-face{font-family:'Silkscreen';src:url('${staticFile(
      'fonts/Silkscreen-Regular.ttf',
    )}') format('truetype');font-weight:400;font-style:normal;font-display:block;}
@font-face{font-family:'Silkscreen';src:url('${staticFile(
      'fonts/Silkscreen-Bold.ttf',
    )}') format('truetype');font-weight:700;font-style:normal;font-display:block;}
`;
    document.head.appendChild(style);
  }

  return Promise.all([
    document.fonts.load('400 24px Silkscreen'),
    document.fonts.load('700 24px Silkscreen'),
  ]).then(() => undefined);
};

>>> END FILE

<<< FILE: src\pixel\grid.ts

export const W = 720;
export const H = 1280;

/** 1 art pixel. Everything chunky snaps to this. */
export const PX = 2;

/** Where the machine sits in screen space. */
export const ORIGIN = {x: W / 2, y: 660};

>>> END FILE

<<< FILE: src\pixel\iso.ts

import {ORIGIN} from './grid';

/**
 * 2:1 pixel-art isometric. One world unit along x or y moves the point 12 px
 * across and 6 px down, so every edge is a clean 2-across-1-down staircase.
 * (The old 30-degree projection had a 0.577 slope, which stair-steps unevenly
 * on a pixel grid and is the main reason the art read as vector.)
 *
 * U changed 14 -> 12. ZU is new: screen px per world unit of height.
 */
export const U = 12;
export const ZU = 13;

/** Everything snaps to this. 2 = 360 art pixels across a 720 wide frame. */
export const SNAP = 2;

export type Pt = {x: number; y: number};
export type MapPt = (p: Pt) => Pt;

/** World -> unzoomed screen point. */
export const project = (x: number, y: number, z: number, u = U): Pt => ({
  x: ORIGIN.x + (x - y) * u,
  y: ORIGIN.y + ((x + y) * u) / 2 - z * ZU * (u / U),
});

const fmt = (p: Pt) => `${p.x},${p.y}`;

const snap = (p: Pt): Pt => ({
  x: Math.round(p.x / SNAP) * SNAP,
  y: Math.round(p.y / SNAP) * SNAP,
});

const paint = (p: Pt, map?: MapPt): Pt => snap(map ? map(p) : p);

/** World triples -> snapped screen points. */
export const pts = (list: [number, number, number][], map?: MapPt, u = U): Pt[] =>
  list.map(([x, y, z]) => paint(project(x, y, z, u), map));

export const asPoints = (list: [number, number, number][], u = U, map?: MapPt) =>
  list.map(([x, y, z]) => fmt(paint(project(x, y, z, u), map))).join(' ');

export type BoxFaces = {top: string; right: string; left: string};
export type BoxPts = {top: Pt[]; right: Pt[]; left: Pt[]};

/**
 * Three visible faces of an axis-aligned box as screen points.
 * top   = [back, right, front, left] corners
 * right = [bottom-back, bottom-front, top-front, top-back]
 * left  = [bottom-left, bottom-front, top-front, top-left]
 */
export const boxPts = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  map?: MapPt,
  u = U,
): BoxPts => ({
  top: pts(
    [
      [x, y, z + h],
      [x + w, y, z + h],
      [x + w, y + d, z + h],
      [x, y + d, z + h],
    ],
    map,
    u,
  ),
  right: pts(
    [
      [x + w, y, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x + w, y, z + h],
    ],
    map,
    u,
  ),
  left: pts(
    [
      [x, y + d, z],
      [x + w, y + d, z],
      [x + w, y + d, z + h],
      [x, y + d, z + h],
    ],
    map,
    u,
  ),
});

/** Same faces as strings, kept so nothing that imported `box` breaks. */
export const box = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  u = U,
  map?: MapPt,
): BoxFaces => {
  const f = boxPts(x, y, z, w, d, h, map, u);
  const s = (p: Pt[]) => p.map(fmt).join(' ');
  return {top: s(f.top), right: s(f.right), left: s(f.left)};
};

/** Circle sampled into snapped points. The snapping is the staircase. */
export const ringPts = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  steps = 96,
  map?: MapPt,
): Pt[] => {
  const out: Pt[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    out.push(paint({x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry}, map));
  }
  return out;
};

export const ring = (
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  steps = 96,
  map?: MapPt,
) => ringPts(cx, cy, rx, ry, steps, map).map(fmt).join(' ');

>>> END FILE

<<< FILE: src\pixel\palette.ts

export const C = {
  bgTop: '#151b24',
  bgBottom: '#06080b',
  panel: '#0d1117',
  line: '#1c2431',

  accent: '#ffb03a',
  accent2: '#5eead4',

  white: '#eef3f8',
  dim: '#818c9b',

  pcb: '#2b8f66',
  pcbSide: '#14402e',
  pcbDark: '#0f3325',

  pkgTop: '#808b9c',
  pkgRight: '#4d5665',
  pkgLeft: '#333b47',

  pin: '#e0a93f',
  pinDark: '#8f6a1e',

  die: '#232a34',
  dieHi: '#39424f',
  core: '#2fbf8a',
  coreOff: '#0f3b30',

  glow: '#5eead4',
} as const;

export type Mat = {hi: string; top: string; right: string; left: string; line: string};

/** Five-tone ramps: rim highlight, top, right, left, outline. */
export const M = {
  pcb: {hi: '#6fdba6', top: '#2f9a6d', right: '#1d6a4b', left: '#134430', line: '#06201a'},
  pkg: {hi: '#b9c4d2', top: '#8793a5', right: '#586273', left: '#394150', line: '#12161d'},
  lid: {hi: '#dbe2ec', top: '#a3adbb', right: '#667182', left: '#454d5c', line: '#12161d'},
  die: {hi: '#52627a', top: '#2e3747', right: '#212836', left: '#171c27', line: '#06080b'},
  core: {hi: '#2f8f74', top: '#0c2e26', right: '#0a2420', left: '#071a17', line: '#030b09'},
  gold: {hi: '#ffe08a', top: '#e0a93f', right: '#a77a24', left: '#6f4f15', line: '#2a1c06'},
  gate: {hi: '#ffffff', top: '#eafff6', right: '#2fbf8a', left: '#1b7d5b', line: '#06201a'},
  gateOff: {hi: '#8f9bab', top: '#5f6b7b', right: '#3d4654', left: '#2a303b', line: '#0a0c10'},
} satisfies Record<string, Mat>;

export const FONT = "'Silkscreen', monospace";

>>> END FILE
