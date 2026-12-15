# Reference skills: can we run them?

Source repo: **huashu-art-motion** — https://github.com/alchaincyf/huashu-art-motion
Commit: `ca7faa69ef7fd4e811a097ed4363d04810767157` (v1.3.2, 2026-12-11)
Licence: MIT (Copyright (c) 2026 alchaincyf)

Question for each script: **can it run on a plain mp4 using only ffmpeg and the
Python standard library?** All three declare their deps in a PEP 723
`# /// script` header, which only `uv run` resolves — there is no `uv` on this
machine, so a script has to be plain-importable to run at all.

## Verdicts

| script | input | stdlib imports | third-party imports | plain mp4 + stdlib? |
|---|---|---|---|---|
| `scripts/analyze/breakdown.py` | mp4 | argparse, json, subprocess, pathlib | **numpy, pillow** | **no** |
| `scripts/qa.py` | code project dir, or clip JSON | argparse, base64, functools, http.server, io, json, socketserver, sys, threading, urllib.parse, pathlib | **playwright, numpy, pillow**, + local `spec_assets` | **no** (deps + not an mp4) |
| `scripts/film_gate.py` | mp4 | argparse, json, os, shutil, subprocess, sys, pathlib (`__future__`) | **opencv-python-headless (cv2), numpy** | **no** |

Nothing was vendored: `tools\vendor\huashu\` was not created, because no script
passed the bar. No packages were installed.

### `analyze/breakdown.py` — 101 lines
Closest to usable. All the I/O is ffprobe/ffmpeg + `subprocess`; only the pixel
math needs numpy, and the contact sheets need `PIL.Image` / `PIL.ImageDraw`.
Outputs: `sheet_*.jpg` (4 fps contact sheets), `diff.npy` (per-frame mean
abs gray diff at 192x108), `cuts.json` (cut frames + fitted beat grid, BPM
candidates), `转场/T??.jpg`, `镜内运动/运动热图.jpg` (motion heat map),
`关键帧总览.jpg`, `ref/seg??.png`. Its own thresholds: static < 2, cuts 10–40;
defaults `--thresh 5 --debounce 12`.

Blocked by: numpy is installed **only** under `Python315`
(`C:\Users\HP\AppData\Local\Programs\Python\Python315\python.exe`), and pillow
is missing under both 3.11 and 3.15. `python` on PATH is 3.11.0.

### `qa.py` — 326 lines
Not a candidate even with deps: it does not read video. It serves the
art-motion engine over a local HTTP server and drives it with **Playwright**
(cold-render vs hot-render pixel compare, per-frame timings). Needs a browser
download as well as uv. Out of scope permanently.

### `film_gate.py` — 792 lines
The one that would fit the brief: it explicitly takes any mp4, needs no engine
("只依赖 ffmpeg/ffprobe 和 opencv, 不依赖 art-motion 引擎"). Gates: fast-motion
frame ratio (< 0.035 red / < 0.06 yellow), near-empty frames (gradient > 24 on
< 0.2 % of pixels, >= 0.3 s), blue-purple share. Blocked by `cv2` only.

## Requirements, if installs are ever authorised

```
python -m pip install numpy pillow opencv-python-headless
```
(numpy is already present for 3.15; pillow and opencv are not, for any
interpreter.) `qa.py` additionally needs `pip install playwright` +
`playwright install` (browser binaries, several hundred MB) and is not
recommended. Re-check with:

```
python -c "import importlib.util as u; [print(m, bool(u.find_spec(m))) for m in ('numpy','PIL','cv2','playwright')]"
```

Note: `AGENTS.md` hard rule 2 forbids OpenCV/PIL/MoviePy in this project, so a
vendored `film_gate.py` would also need a rules exception, not just a package.

## What we get without them

Already in `tools\`, ffmpeg + stdlib only:

- `motion_report.py` — per-second mean frame change, static-second list, verdict
- `compare_sheet.py` — per-second SSIM, diff images under 0.9, 2 s sheets

Still missing (all need numpy/opencv): contact sheets, motion heat map,
blue-purple / empty-frame gates. **The cut list and beat-grid fit do not need
numpy** — a ffmpeg `tblend difference` + `signalstats` pass reproduces
`breakdown.py` step 1 exactly; see below.

## Fact check on `channels\machine\ref\reference.mp4`

Ran the ported step 1 (192x108 gray per-frame diff, thresh 5, debounce 12) plus
a luma pass. File: 720x1280, 30 fps, 840 frames (28.0 s).

- **120 BPM — confirmed.** Cut starts snap to a 0.25 s grid
  (`step 7.49 frames`, max residual 1.34 frames → 120.16 BPM if the step is an
  eighth note). Beat = 0.5 s, and most gaps are exactly 0.5 s.
- **Cut every 4.00 s — confirmed as the card cadence, not as a flash.** With
  thresh 25 the sequence section cuts at 3.53 / 7.73 / 11.77 / 15.77 s, i.e.
  gaps of 4.2 / 4.03 / 4.00 s. One 4 s card per question
  (①WHAT SPINS IT? ②WHY GEARS? ③WHY THE NUMBERS? ④WHAT HOLDS THE BIT?
  ⑤WHAT POWERS IT?), then the outro breaks the grid: 21.97 / 24.07 / 24.97 /
  25.97 / 27.0 s, ~1 s apart.
- **"White flash" — not literal.** No frame comes close to white: whole-frame
  luma peaks at 139/255. There is exactly one luma spike (26.0 s). The white in
  these cuts is glow/spark inside the artwork, not a full white frame, so a
  white-frame detector would find nothing on this file.
- At thresh 5 there are 31 events, mostly 0.5 s apart: that is in-shot motion at
  the 120 BPM rhythm, not cuts. `breakdown.py`'s default 5 is too low for this
  style — 25 separates the card cuts cleanly.
