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
