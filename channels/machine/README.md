# Pixel Machines

Pixel-art "how it works" shorts. Music only, no voiceover.

Separate from `D:\my-shorts-studio - Copy` on purpose.

## Layout

| File | What it is |
|---|---|
| `src/Machine.tsx` | The timeline. 6 stages: camera move, zoom depth, label. |
| `src/pixel/Chip.tsx` | The CPU drawing — plain rects on a grid. |
| `src/pixel/Bits.tsx` | Electrons crawling on the traces. |
| `src/pixel/Camera.tsx` | Zoom/pan transform. |
| `src/pixel/Label.tsx` | Bottom text + `01 / 06` counter. |
| `src/pixel/grid.ts` | 54 x 96 cells, 1 cell = 10px. |
| `src/pixel/palette.ts` | Colours. |

Canvas is **540 x 960** (half of 1080p). Rendering at half size is ~4x cheaper,
then it gets upscaled 2x with nearest-neighbour, which is also what makes it
look properly pixelated.

## Run locally

```
npm install
npm run dev
```

Preview is cheap because the composition is 540x960.

## Render

**GitHub (recommended for this PC):** push → Actions → *Render* → Run workflow
→ download the `machine-video` artifact. It renders at 540 then upscales to
1080x1920.

**Locally:**

```
npm run render
ffmpeg -i out/machine-540.mp4 -vf "scale=1080:1920:flags=neighbor" -c:v libx264 -crf 17 -pix_fmt yuv420p out/machine-1080.mp4
```

## Editing

- Text / timing / zoom stages -> `src/Machine.tsx`, the `STAGES` array.
- Drawing -> `src/pixel/Chip.tsx`. 1 grid cell = 10px.
- Keep zoom scales as integers (1, 2, 4, 9, 16) so pixel edges stay sharp.
