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

## R2 - 2026-12-04

Changed: applied Claude's rewrite (12 files): 2:1 projection, `raster.tsx`,
`Dust.tsx`, `look()` cameras, 7 uneven stages, ON OR OFF gate, end card.

Because: the round-1 art read as low-poly vector, not pixel art, and every move
landed dead centre at an even cut. The 2:1 projection is what makes the
staircase even on a 2 px grid.

Unsure: whether `Dust` earns its frame cost, and whether the ON OR OFF stage at
x35 is still legible rather than just large.

## R3 - 2026-12-04

Changed: stacked the scale label, gave callouts a dark plate, darkened the board
by zoom, wired `MUSIC = 'music/track.mp3'`, added audio passthrough to the
workflow, committed `84a4436`.

Because: stills showed the label running off the plate, the f0900 callout pushed
off-screen by a zero-width `right:` parent, and a flat green wall at the core
stage. Music was the last missing piece of the format.

Unsure: whether the CI artifacts actually contain audio — `-map 0:a?` means a
silent render still passes, so it has to be checked, not assumed.

## R4 - 2026-12-10 (glm-test branch)

Changed: merged GLM's Episode 2 pass on a 50 s cut -- 13 stages, timing chain,
cam lobes, injectors, exhaust manifold + turbo art, FX (spark burst, smoke,
heat shimmer), four gauge widgets, and four 50 s synthesized SFX stems under the
music bed (SFX_GAIN 0.45). Kept groups 1-3: HUD multiplier from zoom, end card
with a fade-to-dark plate, spark dive + flywheel push cams, gasRamp combustion,
world-unit plate widths, liner cubes, CAST_DEEP wall.

Because: the 40 s cut could not hold the extra part stages, and GLM's stem set
is authored to 50.000 s exactly, so the frames and the audio had to agree.

Unsure: whether the exhaust stage still reads as smoke rather than dither
noise now the puffs are thinner; and whether the timing chain reads as a chain
rather than a dotted strip at 1x.
