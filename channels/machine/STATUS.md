# STATUS

Last updated: 2026-12-04

## Goal

Pixel-art "how it works" shorts. Machine cutaway, camera crawls in until one
part is bigger than the screen, HUD counters, leader-line callouts, clock
waveform at the bottom, music only. Rendered on GitHub, not locally.

Episode 1: CPU. Series name: **Inside The Machine**.
Episode 2: jet engine — Claude's draft is in `claude files 2/`, not merged.

## Done

- Fresh Remotion project, 720x1280 / 30fps / 1200 frames, pushed to
  `N-A-I-T-I-K/inside-the-machine`.
- v1 (6 stages, 30° iso, `U = 18`) built and then replaced.
- Round 1 rewrite applied (`41be03f`): 2:1 iso (`U = 12`, `ZU = 13`),
  `raster.tsx`, `Dust.tsx`, `look()` cameras, 7 uneven stages, ON OR OFF gate,
  end card.
- Follow-up fixes: stacked `Scale` label, callout label plate + wrapper fix,
  board darkening by zoom (`mixHex`).
- Still renders inspected at frames 40, 200, 520, 900, 1100, 1180. Pixel
  stairs hold, callouts readable, no overlap.
- Music wired and committed (`84a4436`): `MUSIC = 'music/track.mp3'`, 40.0 s,
  712,810 bytes, user-supplied.
- Workflow: dispatch-only, 720 render → ffmpeg nearest 1440 →
  `-map 0:v -map 0:a? -c:a copy` → artifact `machine-video`.
- Docs consolidated: `BRIEF.md` is the only prose source, `PACK.md` generated.

## In flight

- Audio in the CI artifacts is **unverified**. Three `machine-1440.mp4` files
  are in `out/renders/` (39.9, 41.5, 41.5 MB); which carry an AAC stream has
  not been checked. `-map 0:a?` means a silent render still passes.

## Blocked

1. Nothing blocking Episode 1 beyond the audio check above.

## Next

1. `ffprobe -show_entries stream=codec_type` on each file in `out/renders/`.
2. Review `claude files 2/` for Episode 2, then merge: `Engine.tsx`,
   `EngineScene.tsx`, `timeline.ts`, `Root.tsx`, `Machine.tsx`, `Cpu.tsx`,
   `engine.mp3`.
3. Upload Episode 1 with the copy in `UPLOAD.md`.

## Environment

- Node 26.14.0, npm 11.21.3, git 2.56.1, ffmpeg/ffprobe 9.1.
- Windows, PowerShell. `gh` is not on PATH — call
  `C:\Program Files\GitHub CLI\gh.exe` in full.
- Repo path: `D:\youtube channel`
