# Inside The Machine - changes

Drop `src/` over yours (Root, Camera, grid, Label, Font, Chip unchanged). Typechecks clean.

## Loud changes
- `iso.ts`: projection is now 2:1 (was 30 deg). `U` 14 -> 12, new `ZU = 13` (height px/unit). All cameras are now authored with `look(worldX, worldY, worldZ, zoom)` so no hand-tuned `cy`.
- `HOME` zoom is 1.5 (was 1). HUD multiplier = zoom / 1.5, so home reads x1.0.
- Timeline is uneven: arrivals at 0/130/290/450/640/840/1115, moves of 52/34/48/88/40/85 frames. 7 stages (new: ON OR OFF).
- Stage zooms: 1.5 / 2.7 / 2.3 / 5.5 / 14 / 28 -> 52.

## 1 Pixel art: `raster.tsx` (new) + `Cpu.tsx` + `palette.ts`
Shapes are scan-converted onto the 2px art grid and emitted as rects, so edges are real stairs, outlines exactly 1 art px. Added: 5-tone ramps (`M`), 1px outline, rim highlight on front edges, per-pixel checker dither on side-face bottoms, board traces/vias, LGA pad grid under the package.

## 2 Deep stage: `Cpu.tsx`
At zoom >= 12 each cell becomes a transistor (source/drain pads, channel, raised gate, row wire). Rows are shift registers: bits slide one cell per 6 frames, newly switched cells flash. Focus transistor toggles every 24 frames; callout reads ON = 1 / OFF = 0 live.

## 3 Camera: `Machine.tsx`
Per-stage `to` pose = lateral drift during the hold; dives interpolate position in 1/zoom so the target stays put. `Dust.tsx` = parallax specks.

## 4 HUD
x-multiplier is real camera zoom vs home. Scale bar is computed from zoom (3.75 mm/unit) and switches to SCHEMATIC / NOT TO SCALE below the core, since a cell is a gate block, not a 50 nm transistor.

## 5 Dead band
Home is bigger and lower; four cables with moving pulses run off the board to the frame edges (`Bits.tsx`); scale bar and wave sit together.

## Also fixed
Wave drew diagonal edges and jumped phase when stretch changed. Callout leader was a rotated div (antialiased). Silkscreen sizes now multiples of 8 (40/56/24/32/16).

## Audio
`MUSIC` const in Machine.tsx is null (silent, CI-safe). Put the file in public/music and set e.g. 'music/track.mp3'.

## Not verified
Rasterised and checked with resvg, not Chrome/Remotion. Check one frame in Studio, then CI.
