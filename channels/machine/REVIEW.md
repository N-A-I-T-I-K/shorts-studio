# Review request

You are the reviewer. You do not write files. Another agent implements, and it
owns the code. Judge only what is in this document, against the rules below.

**The code below is already written, already compiles, and already runs. It is
not a draft and not a sketch.** Do not restructure it. Do not propose a rewrite.
Find the smallest edit that fixes a real problem, and nothing else.

## Your job

1. Find what is wrong or weak, most severe first. Be specific, not encouraging.
2. For each finding give the exact lines to change: what is there now, and what
   it becomes. Two lines, copy-pasteable.
3. Say what to keep. Do not touch working code to match your taste.
4. A broken rule below is P0 and outranks every other comment.
5. If the code is fine, say so in one line. Do not invent work.

## Rules (the project's law)

- Composition 720x1280, 30fps, 1200 frames.
- Pixel art means hard edges. Never zoom with an SVG viewBox.
- Never round coordinates to 1 decimal.
- No blur, glow, boxShadow or filter on the art.
- Camera math lives in JS (camMap), applied per point, never in viewBox.
- Exploded parts lift by `explode * zoom`, so they clear the lens at 9x.
- Text is Silkscreen only, embedded by @font-face + delayRender.
- No narration, no voice. Music only.
- Facts must be checkable. Invented numbers are P0.
- The camera slows as the zoom rises. It must never snap.

## Output format

One block per finding, nothing else before or after:

```
P0 src/pixel/Cpu.tsx - <what is wrong>
FIND:    const L = explode * 5 * zoom;
REPLACE: const L = explode * 4 * zoom;

P1 src/Machine.tsx - <what is wrong>
FIND:    <exact current line>
REPLACE: <exact new line>
```

Then, at the end, at most three lines:

```
KEEP: <what must not be touched>
NEXT: <the single highest-leverage improvement, if any>
```

No summary of what the code does. No praise. No restating this document. No
rewriting a file that has no finding.

---

## This round

Commit 47d366e docs: review asks for FIND/REPLACE edits only

### Intent, in the implementer's words

# Journal

One entry per round, six lines maximum, written by the implementer. This is the
only place intent is recorded, so write why, not what. The diff already shows
what.

<!--
## R<n> - <date>
Changed: <one line>
Because: <one line>
Unsure: <what I want the reviewer to decide>
-->

## R1 - 2026-12-03

Changed: scaled the whole model down (board 18 units, was 26) and added lid
bevel, engraved block and corner notch.

Because: at 1x the old board was wider than the 720 frame, so every push-in
showed flat green PCB with no chip in shot. The lid was a featureless slab at
the exploded stage.

Unsure: whether the engraving reads at 1x or just looks like noise; and whether
the 9x transistor stage still has enough contrast between core-on and core-off
cells.

### What changed

```diff
diff --git a/REVIEW_HEAD.md b/REVIEW_HEAD.md
index 2809df0..3ebde01 100644
--- a/REVIEW_HEAD.md
+++ b/REVIEW_HEAD.md
@@ -3,11 +3,16 @@
 You are the reviewer. You do not write files. Another agent implements, and it
 owns the code. Judge only what is in this document, against the rules below.
 
+**The code below is already written, already compiles, and already runs. It is
+not a draft and not a sketch.** Do not restructure it. Do not propose a rewrite.
+Find the smallest edit that fixes a real problem, and nothing else.
+
 ## Your job
 
 1. Find what is wrong or weak, most severe first. Be specific, not encouraging.
-2. For each finding give: severity, file, what is wrong, the exact change.
-3. Say what to keep. Do not rewrite working code to match your taste.
+2. For each finding give the exact lines to change: what is there now, and what
+   it becomes. Two lines, copy-pasteable.
+3. Say what to keep. Do not touch working code to match your taste.
 4. A broken rule below is P0 and outranks every other comment.
 5. If the code is fine, say so in one line. Do not invent work.
 
@@ -26,12 +31,24 @@ owns the code. Judge only what is in this document, against the rules below.
 
 ## Output format
 
+One block per finding, nothing else before or after:
+
+```
+P0 src/pixel/Cpu.tsx - <what is wrong>
+FIND:    const L = explode * 5 * zoom;
+REPLACE: const L = explode * 4 * zoom;
+
+P1 src/Machine.tsx - <what is wrong>
+FIND:    <exact current line>
+REPLACE: <exact new line>
+```
+
+Then, at the end, at most three lines:
+
 ```
-P0 src/pixel/Cpu.tsx:lid - <what is wrong> - <exact change>
-P1 src/Machine.tsx:stage 4 - <what is wrong> - <exact change>
 KEEP: <what must not be touched>
-NEXT: <at most 5 lines on the single highest-leverage improvement>
+NEXT: <the single highest-leverage improvement, if any>
 ```
 
-Nothing else. No summary of what the code does, no praise, no restating this
-document.
+No summary of what the code does. No praise. No restating this document. No
+rewriting a file that has no finding.
diff --git a/review.cmd b/review.cmd
index 1df8c62..6dd80ba 100644
--- a/review.cmd
+++ b/review.cmd
@@ -23,7 +23,7 @@ if not exist JOURNAL.md >> "%OUT%" echo (no journal yet)
 >> "%OUT%" echo ### What changed
 >> "%OUT%" echo.
 >> "%OUT%" echo ```diff
-cmd /c "git diff HEAD~1 HEAD 2>nul" >> "%OUT%"
+cmd /c "git diff HEAD~1 -- . :!PACK.md :!REVIEW.md :!package-lock.json 2>nul" >> "%OUT%"
 >> "%OUT%" echo.
 >> "%OUT%" echo ```
 

```

### Full file: src\pixel\Cpu.tsx

```tsx
import React from 'react';
import {C} from './palette';
import {asPoints, box, BoxFaces, MapPt, ring, U} from './iso';
import {ORIGIN} from './grid';

type CubeProps = {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  top: string;
  right: string;
  left: string;
  map: MapPt;
  stroke?: string;
};

const Cube: React.FC<CubeProps> = ({x, y, z, w, d, h, top, right, left, map, stroke}) => {
  const f: BoxFaces = box(x, y, z, w, d, h, U, map);
  return (
    <>
      <polygon points={f.left} fill={left} stroke={stroke} />
      <polygon points={f.right} fill={right} stroke={stroke} />
      <polygon points={f.top} fill={top} stroke={stroke} />
    </>
  );
};

/** A flat quad on a horizontal plane, used for engravings and cell pixels. */
const Flat: React.FC<{
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  fill: string;
  map: MapPt;
}> = ({x, y, z, w, d, fill, map}) => (
  <polygon
    points={asPoints(
      [
        [x, y, z],
        [x + w, y, z],
        [x + w, y + d, z],
        [x, y + d, z],
      ],
      U,
      map,
    )}
    fill={fill}
  />
);

/* ---- model -------------------------------------------------------------
   World units. Board 18 wide, package 10, die 4.6, core 2.05.
   The 26-wide board used to overflow the 720 frame at 1x, which turned every
   push-in into flat green. Do not grow these without checking the home shot.
------------------------------------------------------------------------- */

const BOARD = {s: 9, h: 1.2};
const PKG = {s: 5, h: 2.2, z: BOARD.h};
const LID = {s: 4.3, h: 0.25, z: PKG.z + PKG.h};
const DIE = {s: 2.3, h: 0.45, z: BOARD.h};
const CORE = {s: 2.05, h: 0.12, z: DIE.z + DIE.h};
const CELL_Z = CORE.z + CORE.h;

const CORES: [number, number][] = [
  [-2.15, -2.15],
  [0.1, -2.15],
  [-2.15, 0.1],
  [0.1, 0.1],
];

const PINS = Array.from({length: 9}, (_, i) => -4.4 + i * 1.1);

export const Cpu: React.FC<{explode: number; frame: number; map: MapPt; zoom: number}> = ({
  explode,
  frame,
  map,
  zoom,
}) => {
  // Lifted in world units and scaled by zoom, so the lid always clears the
  // lens. A fixed lift still hangs over the camera at 9x.
  const L = explode * 5 * zoom;

  const cells: React.ReactNode[] = [];
  CORES.forEach(([cx, cy], ci) => {
    for (let i = 0; i < 9; i++) {
      for (let j = 0; j < 9; j++) {
        const on = (i * 7 + j * 13 + Math.floor(frame / 3) + ci * 5) % 11 < 3;
        cells.push(
          <Flat
            key={`c${ci}-${i}-${j}`}
            x={cx + 0.06 + i * 0.215}
            y={cy + 0.06 + j * 0.215}
            z={CELL_Z}
            w={0.17}
            d={0.17}
            fill={on ? C.core : C.coreOff}
            map={map}
          />,
        );
      }
    }
  });

  return (
    <g>
      {/* studio platform, drawn as a staircase ring */}
      <polygon points={ring(ORIGIN.x, ORIGIN.y + 54, 300, 172, 96, map)} fill="#0a0d12" />
      <polygon
        points={ring(ORIGIN.x, ORIGIN.y + 54, 272, 155, 96, map)}
        fill="none"
        stroke={C.line}
        strokeWidth={2}
      />
      <polygon
        points={ring(ORIGIN.x, ORIGIN.y + 54, 205, 118, 96, map)}
        fill="none"
        stroke={C.line}
        strokeWidth={2}
        opacity={0.55}
      />

      {/* circuit board */}
      <Cube map={map} x={-BOARD.s} y={-BOARD.s} z={0} w={BOARD.s * 2} d={BOARD.s * 2} h={BOARD.h} top={C.pcb} right={C.pcbSide} left={C.pcbDark} />

      {/* die, sitting in the package cavity */}
      <Cube map={map} x={-DIE.s} y={-DIE.s} z={DIE.z} w={DIE.s * 2} d={DIE.s * 2} h={DIE.h} top={C.dieHi} right={C.die} left="#171d25" />

      {/* four cores */}
      {CORES.map(([cx, cy], i) => (
        <Cube key={i} map={map} x={cx} y={cy} z={CORE.z} w={CORE.s} d={CORE.s} h={CORE.h} top="#0a2a22" right={C.coreOff} left={C.coreOff} />
      ))}

      {cells}

      {/* package + pins float away when exploded */}
      {PINS.map((t, i) => (
        <React.Fragment key={i}>
          <Cube map={map} x={t} y={-5.35} z={0.2 + L} w={0.5} d={0.55} h={1.0} top={C.pin} right={C.pinDark} left={C.pinDark} />
          <Cube map={map} x={t} y={4.8} z={0.2 + L} w={0.5} d={0.55} h={1.0} top={C.pin} right={C.pinDark} left={C.pinDark} />
          <Cube map={map} x={-5.35} y={t} z={0.2 + L} w={0.55} d={0.5} h={1.0} top={C.pin} right={C.pinDark} left={C.pinDark} />
          <Cube map={map} x={4.8} y={t} z={0.2 + L} w={0.55} d={0.5} h={1.0} top={C.pin} right={C.pinDark} left={C.pinDark} />
        </React.Fragment>
      ))}

      <Cube map={map} x={-PKG.s} y={-PKG.s} z={PKG.z + L} w={PKG.s * 2} d={PKG.s * 2} h={PKG.h} top={C.pkgTop} right={C.pkgRight} left={C.pkgLeft} />
      <Cube map={map} x={-LID.s} y={-LID.s} z={LID.z + L} w={LID.s * 2} d={LID.s * 2} h={LID.h} top="#8d97a6" right={C.pkgRight} left={C.pkgLeft} />

      {/* lid detail: bevel, engraved block, corner notch */}
      <Flat map={map} x={-LID.s + 0.35} y={-LID.s + 0.35} z={LID.z + L + LID.h} w={LID.s * 2 - 0.7} d={0.16} fill="#9aa4b2" />
      <Flat map={map} x={-LID.s + 0.35} y={LID.s - 0.51} z={LID.z + L + LID.h} w={LID.s * 2 - 0.7} d={0.16} fill="#6f7a89" />
      <Flat map={map} x={-LID.s + 0.35} y={-LID.s + 0.35} z={LID.z + L + LID.h} w={0.16} d={LID.s * 2 - 0.7} fill="#9aa4b2" />
      <Flat map={map} x={LID.s - 0.51} y={-LID.s + 0.35} z={LID.z + L + LID.h} w={0.16} d={LID.s * 2 - 0.7} fill="#6f7a89" />

      <Flat map={map} x={-1.5} y={-0.9} z={LID.z + L + LID.h} w={3.0} d={0.42} fill="#5f6a78" />
      <Flat map={map} x={-1.5} y={-0.1} z={LID.z + L + LID.h} w={2.1} d={0.24} fill="#6d7887" />
      <Flat map={map} x={-1.5} y={0.32} z={LID.z + L + LID.h} w={2.7} d={0.18} fill="#6d7887" />

      {/* corner notch */}
      <Flat map={map} x={-LID.s} y={-LID.s} z={LID.z + L + LID.h} w={0.7} d={0.7} fill="#3b434f" />
    </g>
  );
};

```

### Full file: src\Machine.tsx

```tsx
import React, {useEffect, useMemo, useState} from 'react';
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {Cam, camMap, lerp} from './pixel/Camera';
import {Cpu} from './pixel/Cpu';
import {Bits} from './pixel/Bits';
import {Hud, HudCount} from './pixel/Hud';
import {Title} from './pixel/Title';
import {Callout} from './pixel/Callout';
import {Wave} from './pixel/Wave';
import {Scale} from './pixel/Scale';
import {project} from './pixel/iso';
import {H, W} from './pixel/grid';
import {C} from './pixel/palette';
import {loadPixelFont} from './pixel/Font';

const MOVE = 45;

type CalloutSpec = {
  x: number;
  y: number;
  z: number;
  dx: number;
  dy: number;
  lines: string[];
  /** Anchor rides with the exploded package when true. */
  lift?: boolean;
};

type Stage = {
  at: number;
  cam: Cam;
  value: string;
  unit: string;
  title: string;
  title2?: string;
  count: string;
  scale: string;
  callouts: CalloutSpec[];
};

const HOME: Cam = {cx: 360, cy: 650, zoom: 1};

const STAGES: Stage[] = [
  {at: 0, cam: HOME, value: '5.0', unit: 'GHZ', title: 'HOW A CPU', title2: 'THINKS?', count: 'LIVE', scale: '3 CM', callouts: []},
  {
    at: 150,
    cam: {cx: 360, cy: 646, zoom: 1.9},
    value: '1,700',
    unit: 'CONTACTS',
    title: 'PACKAGE',
    count: 'LGA 1700',
    scale: '1 CM',
    callouts: [{x: -5, y: 5, z: 1.2, lift: true, dx: -205, dy: -130, lines: ['PACKAGE', '1,700 CONTACTS']}],
  },
  {
    at: 380,
    cam: {cx: 360, cy: 636, zoom: 2.2},
    value: '3',
    unit: 'NM',
    title: 'THE LID LIFTS',
    count: 'ONE DIE',
    scale: '1.4 CM',
    callouts: [{x: -2.3, y: 2.3, z: 1.65, dx: 190, dy: 120, lines: ['DIE', 'PURE SILICON']}],
  },
  {
    at: 640,
    cam: {cx: 360, cy: 612, zoom: 4.5},
    value: '4',
    unit: 'CORES',
    title: 'CORE',
    count: 'X86',
    scale: '7 MM',
    callouts: [{x: -2.15, y: 2.15, z: 1.77, dx: -200, dy: -120, lines: ['ONE CORE', 'ONE JOB']}],
  },
  {
    at: 880,
    cam: {cx: 360, cy: 605, zoom: 9},
    value: '0.2',
    unit: 'NS',
    title: 'TRANSISTOR',
    count: '3 BILLION',
    scale: '3 MM',
    callouts: [{x: -2.15, y: 2.15, z: 1.77, dx: 175, dy: 205, lines: ['ON = 1', 'OFF = 0']}],
  },
  {
    at: 1080,
    cam: HOME,
    value: '5.0',
    unit: 'GHZ',
    title: 'ALL IT DOES',
    title2: 'IS SWITCH',
    count: 'LIVE',
    scale: '3 CM',
    callouts: [],
  },
];

function camAt(frame: number, stages: Stage[]): Cam {
  let prev = stages[0].cam;
  for (let i = 1; i < stages.length; i++) {
    const s = stages[i];
    const start = s.at - MOVE;
    if (frame < start) return prev;
    if (frame < s.at) {
      const p = interpolate(frame, [start, s.at], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return {
        cx: lerp(prev.cx, s.cam.cx, p),
        cy: lerp(prev.cy, s.cam.cy, p),
        zoom: Math.exp(lerp(Math.log(prev.zoom), Math.log(s.cam.zoom), p)),
      };
    }
    prev = s.cam;
  }
  return prev;
}

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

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

  // Screen time, throttled by zoom so the electrons crawl when we are deep inside.
  const clock = useMemo(() => {
    const out = new Float64Array(durationInFrames);
    let t = 0;
    for (let f = 0; f < durationInFrames; f++) {
      const speed = interpolate(camAt(f, STAGES).zoom, [1, 9], [1, 0.12], clamp);
      t += speed / fps;
      out[f] = t;
    }
    return out;
  }, [durationInFrames, fps]);

  const idx = STAGES.reduce((acc, s, i) => (frame >= s.at ? i : acc), 0);
  const stage = STAGES[idx];
  const nextAt = STAGES[idx + 1]?.at ?? durationInFrames;

  const rise = spring({frame: frame - stage.at, fps, config: {damping: 200, mass: 0.6}});
  const fade = interpolate(frame, [nextAt - 45, nextAt - 15], [1, 0], clamp);
  const show = Math.min(rise, fade);

  const calloutShow = Math.min(
    spring({frame: frame - stage.at - 12, fps, config: {damping: 200, mass: 0.7}}),
    fade,
  );

  const explode = interpolate(frame, [300, 385, 1040, 1115], [0, 1, 1, 0], clamp);
  const waveShow = interpolate(frame, [0, 18], [0, 1], clamp);
  const stretch = interpolate(cam.zoom, [1, 9], [1, 5], clamp);

  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.bgTop} 0%, ${C.bgBottom} 100%)`, overflow: 'hidden'}}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        shapeRendering="crispEdges"
        style={{position: 'absolute', inset: 0}}
      >
        <Cpu explode={explode} frame={frame} map={camMap(cam)} zoom={cam.zoom} />
        <Bits t={clock[Math.min(frame, durationInFrames - 1)]} map={camMap(cam)} />
      </svg>

      <AbsoluteFill
        style={{
          background: 'radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 32%, rgba(0,0,0,0.78) 100%)',
          pointerEvents: 'none',
        }}
      />

      <Title line1={stage.title} line2={stage.title2} show={show} />

      <Hud value={stage.value} unit={stage.unit} zoom={Math.round(cam.zoom * 1000)} count={stage.count} show={Math.min(1, fade)} />
      <HudCount count={stage.count} show={Math.min(1, fade)} />

      {stage.callouts.map((c, i) => (
        <Callout
          key={`${idx}-${i}`}
          at={project(c.x, c.y, c.z + (c.lift ? explode * 5 * cam.zoom : 0))}
          cam={cam}
          dx={c.dx}
          dy={c.dy}
          lines={c.lines}
          show={calloutShow}
        />
      ))}

      <Wave frame={frame} stretch={stretch} show={waveShow} />
      <Scale label={stage.scale} show={Math.min(1, fade)} />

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

```
