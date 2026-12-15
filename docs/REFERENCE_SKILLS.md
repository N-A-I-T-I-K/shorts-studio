# Reference skills: what to take, what to leave

From `README.md` / `SKILL.md` only, `D:\YOUTUBE\_OLD\reference\`. Nothing run,
nothing vendored. All five are MIT (see `AG_LOG.md` step 1).

## bang-motion — 1.19.0, Bang Tutorial
Cinematic motion graphics as **one `index.html`**: GSAP (+three.js when needed),
autoplay + loop, hidden controls (R / Space), `?debug=1` scrub panel, `?clean=1`
for export. 10 style directions × 19 opener concepts, 6 explainer starters.
The value is the **mechanically checkable anti-PPT law**: e.g. 3 or more
`<section>` scenes faded in with `autoAlpha` *is* a slide deck — scenes must
change because the world or camera moves.
- `SKILL.md` — the laws, incl. "Larangan struktural" grep-checkable bans
- `references/anti-ppt.md`, `references/architecture.md`, `references/techniques.md`
- `assets/starter-opener.html`, `assets/starter-explainer-*.html` (6 explainer styles)
- `scripts/vo-pauses.html` — VO pause sync with Web Audio, no ffmpeg needed
- `scripts/export-frames.mjs` (puppeteer → PNG), `scripts/snap.mjs`, `scripts/serve.py`

**Reuse:** the anti-PPT test, the "style brief before code" discipline, VO pause
capture, frame export. **Skip:** `SKILL.md` and `references/` are **Indonesian**
(translation cost); `references/ae-bridge-higgsfield.md` + `scripts/ae/bridge/*`
= paid Higgsfield MCP + After Effects; gallery art is GPT Image 2.5 output;
deliverable is a browser+CDN HTML file, we ship Remotion.

## claude-drawing-skill — cloveric
83 code-painted styles (8 families) with **numpy + Pillow on CPU**, no image
model, no key, same seed = same picture. Method: plan composition → write a short
scene script → render → look → fix against a per-style list of real failure
modes, 2–4 rounds. Every stage can be saved as PNG, which is how the draw-on
GIFs are made.
- `lib/core.py` — shared drawing primitives; one module per style in `lib/*.py`
- `examples/*.py` — one runnable example per style, `--stages dir/` saves stages
- `docs/PRINCIPLES.md`, `docs/STYLES.md`, `docs/USAGE.md`, `docs/GIFS.md`
- `requirements.txt` = `numpy`, `Pillow`

**Reuse:** the render-look-fix loop with a written failure list; staged frames →
draw-on reveal. **Skip:** numpy+Pillow (not installed; `AGENTS.md` rule 2 bans
PIL/OpenCV), CJK font needed for titles (`INKPAINT_FONT`), 743 KB `SKILL.md`,
zh/CLAUDE bilingual docs.

## huashu-art-motion — 1.3.2, 花叔 / alchaincyf
36 art styles, 9 explainer grammars, 8 parameterized clip types, rendered
frame-exact from a browser/three.js engine, plus a measurement toolchain and a
BPM-grid music synth. Engine and docs are **Chinese**.
- `scripts/analyze/breakdown.py` — cuts + beat-grid fit + motion heatmap
- `scripts/film_gate.py` — anti-slideshow gate: fast-motion frame ratio, empty
  frames, blue/purple share (`tests/test_film_gate*.py` show the thresholds)
- `scripts/storyboard_lint.py`, `scripts/clip_lint.py`, `scripts/deliver.py`
- `scripts/engine/lib/{camera,typo,chart,collage,brush,rig}.js`, `examples/*.json`
- `references/镜头语言.md` (camera as punctuation), `references/色板.md`
- `references/动画语法/*.md` + `references/风格配方/INDEX.md`, `scripts/audio/synth_*.py`

Can any of it run on a plain mp4 with ffmpeg + stdlib? **No.** `breakdown.py`:
numpy + pillow. `qa.py`: playwright + numpy + pillow (and it needs a code
project, not an mp4). `film_gate.py`: numpy + cv2. No `uv` here, numpy exists
only under Python 3.15, pillow/opencv under neither. **Skip** all three, keep
the metrics. Ported step 1 by hand to `tblend`+`signalstats`: ref cuts snap to a
0.25 s grid (120.16 BPM), 4 s card cadence, no frame above luma 139 (no real
white flash).
**Skip also:** Chinese-only refs (and Chinese filenames render as `????` in a
non-UTF-8 console), Playwright-free is impossible for `render.py`, and the
character art — `lib/rig_huashu.js` (Clawd, Anthropic's mascot),
`scenes/27_kirby.js`, `52_south_park.js`, `53_pixar.js`,
`reference_films/rick_morty/` — MIT covers the code, not the characters.

## reanimate — NiazMorshed2007
Record the original (live site, mp4, gif, Lottie) → spec of one row per element
per property → rebuild in the project's own stack → film the copy the same way →
compare timing, easing and pixels → repeat 2–5 rounds, then list what still
doesn't match. Pass levels: motion only (timing within 80 ms) or pixel-perfect
(≤ 2 % mean mismatch).
- `skills/reanimate/SKILL.md`, `skills/reanimate/references/{verify,capture,analysis,implementation,webgl}.md`
- `skills/reanimate/scripts/{compare,sheet,frames,easing}.ts` — the sheet and
  compare scripts our `compare_sheet.py` replaced
- `skills/reanimate/scripts/capture.ts`, `skills/reanimate/scripts/inpage/clock.js`
- `site/public/examples/*` — 16 worked clones

**Reuse:** the pass/fail numbers, the ref/clone/diff sheet layout, easing fitting,
"loop until the numbers match, report what didn't". **Skip:** Bun + Playwright
Chromium (~250 MB), TypeScript, **Windows untested**, `site/` Next.js, and the
examples themselves — they clone vercel/stripe/clerk UI, not ours to ship.

## vox-explainer-skill
Six stages, one topic in: script (Claude) → VO (xAI TTS) → keyframes (Seedream)
→ animation (Gemini Omni) → music (MiniMax) → ffmpeg assembly. **VO duration is
the master clock**; everything is conformed to speech.
- `SKILL.md` — the pipeline, project layout, beat size (1–3 sentences, 8–14 s)
- `references/vox-style-guide.md` — narrative arc, collage motion grammar,
  allowed/forbidden motion table, prompt templates
- `references/ffmpeg-assembly.md` — conform, concat, ASS subtitles, sidechain
  music ducking, faststart — pure ffmpeg, no API
- `references/atlas-cloud-api.md` — endpoint/model/cost reference

**Reuse:** VO-first timing (we already do it in `build_story.py`), the beat
sizing, one approved style-anchor frame per film, the ffmpeg subtitle/ducking
recipes. **Skip:** the whole generation half — Atlas Cloud key, ~$3–8 per 60 s
film, `requests`; not reproducible offline.

## idea -> file -> which task

| idea | file | which task |
|---|---|---|
| Slide-deck detector (grep `<section>` + fades) | `bang-motion/SKILL.md` — "Larangan struktural" | delivery gate: reject PPT-looking renders |
| VO pause capture with no ffmpeg | `bang-motion/scripts/vo-pauses.html` | voiceover timing when `silencedetect` is unavailable |
| Staged "watch it draw" frames | `claude-drawing-skill/examples/moon_river.py --stages` | draw-on reveal / intro animation |
| Per-style failure checklist | `claude-drawing-skill/docs/PRINCIPLES.md` | style QA before committing a new look |
| Fast-motion / empty-frame / blue-purple gates | `huashu-art-motion/scripts/film_gate.py` | pre-delivery gate on the rendered mp4 |
| Cuts + beat-grid fit | `huashu-art-motion/scripts/analyze/breakdown.py` | beat-sync SFX and music to cuts |
| Camera-as-punctuation rules | `huashu-art-motion/references/镜头语言.md` | shot list for the next reference |
| Lint that on-screen numbers match the VO | `huashu-art-motion/scripts/storyboard_lint.py` | script/stat check before build |
| BPM-grid music synth | `huashu-art-motion/scripts/audio/synth_*.py` | music bed cut to the beat |
| Sidechain ducking, ASS burn, faststart | `vox-explainer-skill/references/ffmpeg-assembly.md` | `make_audio.py` / final assembly |
| One approved anchor frame per film | `vox-explainer-skill/references/vox-style-guide.md` | image generation consistency |
| Pass/fail numbers for a motion match | `reanimate/skills/reanimate/references/verify.md` | thresholds for `compare_sheet.py` |
| ref / copy / diff contact sheet | `reanimate/skills/reanimate/scripts/sheet.ts` | `compare_sheet.py` (built, step 3) |
| Easing + spring fit from tracks | `reanimate/skills/reanimate/scripts/easing.ts` | animation timing QA |
| Clone-to-match loop, worked | `reanimate/site/public/examples/*` | grading our render against the reference |
