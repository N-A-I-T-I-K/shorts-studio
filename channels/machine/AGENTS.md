# AGENTS.md — Inside The Machine (read this first, every new chat)

## Roles
- GLM 5.3: analyses reference videos/frames/audio, writes reports (.md). Does not edit code.
- Claude: reviews reports, writes short prompts. Does not see the repo.
- DeepSeek (OpenCode): edits code. Executes ONE task at a time.
- Owner: user. Renders only on GitHub Actions (PC is weak, Studio preview only).

## Reply rules (all models)
- Short. Files changed + what to check. No long explanations.
- Give full replacement files, path on first line.
- Never touch Episode 1 ("Machine", src/) or Episode 2 ("Engine", src/episode2/).
- After every task: update the PROGRESS LOG below, run lint, stop and wait.

## Project
YouTube Shorts series "Inside The Machine": pixel-art isometric cutaways, Remotion, 720x1280, 30 fps, music/SFX only, no voice.
- Ep1 CPU (id Machine) DONE. Ep2 piston engine (id Engine) DONE and uploaded.
- Camera applied in JS (camMap), never SVG viewBox. On-screen numbers must be true.
- render.yml has a composition input (Machine / Engine / Drill).

## Episode 3 = "Drill" (exact recreation of a reference video, creator's permission given)
- Composition id "Drill", src/episode3/, 840 frames (28 s).
- Reusable parts in src/template/ (theme.ts, Hud.tsx, Banner.tsx, Callout.tsx, SevenSeg.tsx). Drill-only code in src/episode3/. Everything driven by src/episode3/chapters.ts.
- Reference pack in ref/: reference.mp4, reference_audio.mp3 (use as is, 120 BPM), frames/f001..f056.jpg (2 fps), WORDS_AND_TIMELINE.md (TRUST FIRST), REFERENCE_VIDEO_ANALYSIS.md (style spec; its ladder table has errors, use WORDS_AND_TIMELINE.md).
- Rules for Ep3 only (override old rules): SNAP 1, baked glow allowed, 3 fonts (slab-serif banner via @remotion/google-fonts, Silkscreen small caps, 7-segment LCD drawn in code), ALL CAPS, light from upper-left, cel shading, displayed RPM x slow factor = 15,360, cuts land on the measured frames 106/232/353/473 (3.53/7.73/11.77/15.77 s — 7-14 frames before the 4 s grid) with a ~139/255 white veil glow inside the artwork, never a full white frame.
- Palette: bg #081028, cream #F2ECD9, gold #F8C018/#D89008, red #C43A2E, steel #383858/#98A0C0, copper #D08840, LCD mint #7BE0A8.
- Scenes (one per task, in order): 1 opening+title+TOO FAST TO SEE (0-4s) | 2 motor (4-8) | 3 gears (8-12) | 4 torque numbers (12-17.5) | 5 bit jaws + ALL TOGETHER (17.5-19.5) | 6 battery + X-ray (19.5-25) | 7 finale strobe (25-27.3) | 8 end card (27.3-28).
- Check: render on CI, run tools/compare.sh render.mp4 (per-second SSIM vs reference), target 0.9+. Owner reports low seconds; fix only those.

## Workflow
Owner -> GLM (analysis) -> Claude (review + prompt) -> DeepSeek (edit) -> CI render -> compare.sh -> repeat.
New chat per task. First message: "read AGENTS.md and continue with <next step>".

## Source of truth
`BRIEF.md` is the authoritative description of the code, the numbers and the
open items (`PACK.md` is generated from it). `JOURNAL.md` records what each
round changed and why. `STATUS.md` is the short snapshot. If any document here
contradicts `BRIEF.md`, `BRIEF.md` wins and the other file is the bug.

## TOOL LANES (both tools: do ONLY tasks in your own lane)
Antigravity [AG] has a WEEKLY quota, so spend it only on hard work. OpenCode/DeepSeek [OC] resets daily, so it takes everything else.
- AG lane: scene 3 (gears), scene 5 (jaws + assembly), scene 6 (X-ray + bolt tightening). One scene per chat.
- OC lane: dither pass, pixel sparks, HUD/equalizer fixes, scenes 4, 7, 8, small bug fixes, fix prompts from compare.sh, CHANGES.md item checks.
- Never do the other tool's task. If a task is outside your lane, say so and stop.
- Save quota: read only the files named in the task, do not re-view reference frames unless the task says so, no exploring.
- Tag every PROGRESS LOG line [AG] or [OC] with the scene number and the commit.
- Commit and push after every task. Render on CI (owner does it), compare.sh result goes in the log.

## TASK QUEUE (tick when done, add the tool tag)
- [x] S2 motor 3D engine [OC]
- [x] S1 opening3d edit (unverified, needs CI render) [AG]
- [ ] S1 dither pass + pixel sparks + equalizer 9 stepped amber bars [OC]
- [ ] S3 gears [AG]
- [ ] S4 spring + collar + FORCE chip [OC]
- [ ] S5 jaws converge + ALL TOGETHER assembly [AG]
- [ ] S6 X-ray + bolt tightening + IT SLIPS [AG]
- [ ] S7 finale close-up [OC]
- [ ] S8 end card [OC]

## PROGRESS LOG (append newest at the bottom; keep each entry 1-3 lines)
- [done] Ep1 CPU, Ep2 Engine finished and uploaded.
- [done] Reference video analysed (GLM), reviewed (Claude), pack built (ref/).
- [done] Skeleton: src/template/*, src/episode3/chapters.ts, Drill.tsx (HUD + banners + flashes + audio, no art), Root.tsx + render.yml option, ref/ pack, drill.mp3.
- [done] Scene 1 (0-4 s): art/DrillWide (wide + cam punch-in), ScrewShot, ChuckHero, GearFace, Scene1 selector. Ladder now read off the frames: 15360/7680/3840/1920/960/960/480/120/15 at 0/0.5/1/1.5/2/2.5/3/3.5/4 s; TOO FAST TO SEE starts at 1.5 s (f004), LCD scrambles 2.5-3.0 s.
- [done] Scene 2 (4-8 s): art/MotorCutaway, mounted 120-239. Strings off the frames, not the table: COIL and MAGNET are leader-line callouts (COIL 120-179, MAGNET 150-179), so beat 120 has no sub; LCD adds 30 at 5.0 s (512x, pill at 150). Stator shoes sit on the top/bottom coils, move to the side coils at 4.5 s, swap polarity at 6.0 s and back at 7.5 s; bar sweeps 0/-54/-40/-4/+3 deg then half-turns 210-224.
- [done] Scene 3 (8-12 s): art/Scene3 + SideDrill + PlanetaryGearbox, mounted 240-359. One stacked drum at 8 s, stages slide apart on the 10 s beat with the copper ring gear on the right, camera pushes 1.0->1.52 onto it. SUN GEAR (252-284), PLANETS (285-314) and RING GEAR (315+) are leader-line callouts, so beat 240 loses its sub; 16x STRONGER stays at 300. Callout now leaves the tag's top edge when the anchor is above it.
- [done] Scene 4 (12-16 s): art/Scene4 + Drivetrain, mounted 360-479 (the scene ends at 480, not 525 — f033 at 16.0 s already shows WHAT HOLDS THE BIT?). Wide shot at 12 s (f025), camera punches onto the bearing ball for the BALLS callout 366-399 (f026), then pans back while the FORCE chip lands at 403 and steps 1/2/4/6/3 at 405/420/435/450/465 (f028-f032); the selected numeral is cream, the others ink, and a white leader runs from it to the chip. BALLS is a callout, so beat 360 has no sub; TIGHTER SPRING = MORE FORCE is the sub at 420.
- [done] Scene 5 (16-19.5 s): art/Scene5 + Chuck + DrillFull, mounted 480-584. Chuck close-up: clamped at 16 s, opens 488-506, JAWS callout from 492 (tag 25/430) and BIT from 508 (tag 420/928, vertical leader); white rotation ellipse fades in with the spread. Hard cut at 18 s to ALL TOGETHER: the whole drill (yellow head, motor disc, grip, 18V battery) with the front stack - coils, numbered collar, end plate, chuck - floating apart and sliding home 540-575 with a short overshoot; white-orange orb glows at the chuck from 18.2 s. JAWS and BIT are callouts, so beat 480 has no sub.
- [done] Scene 6 (20-25 s): art/Scene6Drill (DrillCutaway / ClutchView / DrillXray) + art/Scene6, mounted 600-749. Callouts off the frames: BATTERY 615-629, TRIGGER 630-644, CHIP 630-657, so beat 600 has no sub; TOO TIGHT? at 660, IT SLIPS at 705 (f048), x-ray cut on the 715 flash, FORCE 3 at 675 then 4 at 705. Scene 5 now holds to 600 (f040). RPM: 3840 to 660, 7680 from 720, 15360 from 750.
- [done] Scene 7 (25-27.3 s): art/Scene7Drill (FinaleStampShot / FinaleBitShot / FinaleWide) + art/Scene7, mounted 750-818. Three shots cut on the flashes, read off f051-f055: the Scene 6 cutaway at REAL SPEED with the red REAL SPEED stamp over the battery and max bloom at the bite (f051); the 762 flash cuts to the bit close-up with the screw turned home, white-hot tip and dithered chuck smear (f052); the 779 flash pulls back to the riveted FOLLOW billboard column (f053), camera settling on it by 27.3 s (f054/f055). HOT_FLASHES 749/762/779 at 2 frames, 775 dropped; banner 256 TURNS A SECOND now starts at 762, and Banner gained `spinZero` for the baked spin blur on the 0.
- [done] Scene 8 (27.3-28 s): art/Scene8 + the Scene 7 wide world, mounted 819-840. The placeholder cream EndCard is gone. Card framing is drill left / sign right (z 0.9, drifting to 0.93) with the solid side-profile drill screwing the FOLLOW plate into the golden girder: gold slab FOLLOW, red FOR MORE ribbon, cream CONTENT LIKE THIS, round gear logo (gold cog, navy face, white gears, red centre), @ENGINEEREDWITHIN1. The mounting bolt turns 720 deg 819-833 while the plate shudders, 1-frame white pop at 818 (END_CARD_POP removed from FLASHES, now a single frame), and beat 819 brings the opening question back over the card as in f056. Scene 3+ complete; whole reel now renders 840 frames.
- [done] Ep3 Drill done: final pass over all 840 frames. Scene chain 0/120/240/360/480/600/750/819 leaves no gap; RPM ladder re-checked on every frame (11 values, each true: rpm x slow factor = 15360, whole powers of two, 15360 at 0 s and 750-839); 12 white cuts (8 FLASHES x4, 3 HOT_FLASHES x2, END_CARD_POP x1) are in range, unique and non-overlapping; drill.mp3 is byte-identical to ref/reference_audio.mp3 (28.012 s) and mounted at frame 0 with no startFrom; every chapter beat carries its banner; tsc clean, no console.* in src. Note: tools/compare.sh named in this file does not exist in the repo.- [done] T0 tools/compare.sh: one ffmpeg pass, per-second SSIM vs ref/reference.mp4 (720x1280 neighbour, 30 fps, trimmed to the shorter input), flags anything under 0.90 and marks seconds the render never reaches as missing. Verified by self-compare (1.000 over 840 frames) and a 5 s dim clip (150 frames compared, t5-27 missing). Script is 100755 and .gitattributes pins *.sh to LF so CI can run it directly.
- [done] T1 art/model/project.ts + materials.ts: SVG-side perspective projector (yaw/pitch/dist/zoom -> pixel + depth scale), boxFaces/prismFaces with back-face cull and far-to-near sort, 4-band celTone, depth-dependent outlineWidth; 10 material ramps plus edge() for lighting-dependent outlines. Verified with 11 assertions incl. 1 visible face straight-on vs 3 at 3/4, prism near cap, ramp clamping. Not used by any scene yet - T2 wires it into the shared drill model.
- [done] T2 shared drill model: art/model/DrillModel.tsx (pure *Parts builders, drillCam/drillCamAt/drillAnchor, DrillModel painter) replaces DrillFull (file deleted) in Scene 5, FinaleDrill in FinaleWide (Scenes 7/8) and the hand-drawn body in DrillWide (Scene 1). Model is authored in each shot's local space, so the outer scene <g> still applies once and no scene camera changed.
- [done] T2 checks: node script 52 parts / 256 faces, unit 503x609 (f001 measures 482x606), S1 tip on (560, 466), S5 seated 44-638 with the exploded stack reaching 696, S7 stops at x 331 on the bolt; npm run lint clean.
- [done] P0 1-3, Scene 2 only: motor is real 3D now (@remotion/three 4.0.545 + three 0.187.0 + @react-three/fiber 9.8.2), new src/episode3/art/motor3d/ (geometry.ts, textures.ts, MotorScene.tsx). Perspective camera drifts every frame and pushes on the 6 s beat; rounded yellow housing has a real bore (roundedPanel) with a steel cavity wall and lip; 3-tone toon cel ramps, lighting-dependent inverted-hull outlines, rounded copper coils plus small additive glows; red/blue rotor turns every frame.
- [done] P0 pixel look: 3D renders at 360x640 with dpr 1 and a nearest-neighbour 2x upscale; SVG overlay adds checkerboard dither over the dark bore, dotted field arcs and four N/S discs travelling toward the coils; COIL/MAGNET callouts kept at 135/150. render.yml Render step now passes --gl=angle. Next: CI render Drill on glm-test and run tools/compare.sh, check seconds 4-7.
- [done] S1 opening3d details (hardware.tsx, OpeningScene.tsx): fluted Phillips-style tapered bit, ThreadedBolt (hex head + flanged washer + helical thread) that turns and sinks into fixed girder face, 2 extra upper bolts, hanging gold clutch loop, upper girder panel with cog badge + @ENGINEEREDWITHIN1, and contact-centered sparks. npm run lint clean; pending CI render check on f001-f006.
- [done] T3 chapter timing from measured cuts [OC] "fix: chapter timing from measured cuts": chapters now cut at 106/232/353/473 (3.53/7.73/11.77/15.77 s) instead of the 4 s grid 120/240/360/480; FLASHES 90/115/233/353/475 -> 106/232/353/473 (+535/595/715 unchanged), the extra 115 flash dropped, and the full white frame replaced by a 0.45 veil (~139/255, matching the reference max). AGENTS.md rule line corrected. Open: art mounts are still SCENE*_END 120/240/360/480, so the banner now leads the art by 7-14 frames until those move.