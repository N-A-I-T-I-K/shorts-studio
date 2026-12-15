---
name: motion-qa
description: Run the two measurement scripts on a render, read the numbers, decide pass or fail, and fix in the right order. Use after every render, before delivery, and when a clip feels static or drifts from the reference.
---

# Motion QA

Both scripts are ffmpeg + standard library, read-only, safe to rerun. Motion
first: it is cheap and it catches the faults that ruin every pixel reading after
it.

## Step 1 — is anything moving? `tools/motion_report.py`

    python tools\motion_report.py <render.mp4>

One value per second: mean frame-to-frame change of a 30 fps grayscale copy.
First and last second are ignored. Also writes `motion_report.json`.

| reading | meaning | verdict |
|---|---|---|
| a middle second under 2.0 | a dead second | FAIL unless it is a written hold |
| overall average under 5.0 | slideshow | FAIL |
| 5.0 to 7.0 | alive but flat | PASS with a note |
| over 7.0 | alive | PASS |
| `SKIP` | clip shorter than 3 s | too short, judge by eye |

Our machine reference reads 8.21 with no dead second. Treat that as the shape of
a healthy render, not a score to beat.

## Step 2 — is it the right picture? `tools/compare_sheet.py`

    python tools\compare_sheet.py <render.mp4> <reference.mp4> [-o out_compare]

Per-second SSIM on a shared 30 fps canvas sized to the reference, plus a diff
image for every second under 0.90 (`diff_sec_010.png`) and a
`REFERENCE | RENDER | DIFF` sheet every 2 s (`sheet_00_02s.png`).

| reading | meaning | verdict |
|---|---|---|
| 1.0000 every second | the same file | PASS (self-test) |
| 0.99 to 1.00 | same content, different encode | PASS |
| 0.90 to 0.99 on its own | soft, or slightly late | look at the diff |
| under 0.90 for a second | real mismatch | FAIL for that second |
| a run of low seconds after a cut | transition timing | FAIL, timing fault |
| "durations differ" note | lengths do not match | fix lengths before reading SSIM |

## Fix order

1. **Length.** If the durations differ, nothing below is trustworthy.
2. **Timing.** Low seconds clustering after every cut means the transition lands
   late. Move it; do not chase colours.
3. **Dead time.** Any static second from step 1, unless it is a deliberate hold.
4. **Pixels.** Only now open the diff images, and only for seconds still under
   0.90.

Stop when every second sits between 0.90 and 0.99 — that is a different encode,
not a bug. Anything under 0.90 is still a fault.
