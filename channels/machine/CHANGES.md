# CHANGES.md — Drill recreation: what to fix (merged: owner + Claude + Gemini + ChatGPT)
Target = ref/ frames. Score = tools/compare.sh (goal 0.9+). Do NOT change anything marked KEEP.

## KEEP (verified present in the reference)
Red "x2 FASTER!" pill flash on beat frames (then slow label), "x2" marker near lower right at some beats (seen ~t5-6, t24), labels MAGNET, COIL, CHIP, 18V, TRIGGER, BATTERY, FORCE chip, IT SLIPS plaque, REAL SPEED sticker text at t25.
Not in reference: "x2" at t12-16 and the floating "5" under the collar at t12-14 -> remove.

## P0 - Engine-level (do first, everything depends on it)
1. REAL 3D: perspective camera + depth, lit volumes (cylinders, rings, rounded housings), cel shading with 3+ tone levels per material (metal, plastic, rubber, copper, wood), irregular lighting-dependent outlines (not uniform sticker outlines). Recommended: @remotion/three, flat cel materials, low-res render + nearest-neighbour upscale, CI uses --gl=angle.
2. Continuous motion: everything time-driven every frame (reference avg frame change 4-10/s; ours ~0-2 between cuts). Camera drifts/pushes slowly inside each chapter; varied angles, no straight side-on diagrams.
3. Pixel look: dithering (checkerboard) on dark parts, pixel-snapped text and leader lines (ours looks smooth vector), pixel sparks as small clustered particles, localised highlights, no big round/square bloom.

## P1 - Per scene
S1 0-4s: drill in 3/4 view; grip angled backward, contoured red trigger, yellow "ENGINEERED WITHIN 1" text on the angled casing (no dark tag); sectioned rear casing, rings, seams; beveled 3D battery attached to grip. Hex bolt with flanged washer + helical threads going INTO the gold riveted girder, bolt visibly turns and sinks. Tapered bit tip. Background = dithered warm wood + navy + concentric brown arcs from contact point; remove the thin curved yellow arc and square flare; small round glow only. HUD banners must not overlap the drill. Verify pill steps t1-2.5 (8x/16x SLOWER? RPM 3840,1920,960?) against frames f002-f006.
S2 4-8s: rotor shown in perspective, red/blue magnet blocks, N/S poles top/bottom, rounded raised copper coils, glow around rotor+coils. Small red N / blue S discs travel along dotted arcs toward the magnets while the rotor turns. Coil width changes with power/RPM (owner note; verify t4-8 frames).
S3 8-12s: gearbox emerges from the motor shaft toward the viewer in depth layers; thick toothed ring gear with dither, orange sun gear + red cross carrier, grey planets orbiting; ring gear stationary; 3 stages separate along an angled axis with a glow. Keep the motor housing visible behind. Gears actually rotate at correct ratios.
S4 12-17s: spring + numbered collar as ONE compact coaxial unit (thick shaded blue coils, steel balls, yellow torque collar as a thick cylinder with 3D numerals). Collar rotates; FORCE chip follows (check sequence in frames; ChatGPT says 2,4,6,3). Spring compresses/extends in perspective.
S5 16-19s: three jaws CONVERGE inward and grip the bit (ours open outward/parallel = mirrored); tapered chuck casing + gold ring + faint guide circle. ALL TOGETHER: parts slide onto the drill in order with overshoot, along the drill's own axis, full drill in perspective with angled grip, 18V battery.
S6 19-25s: translucent cutaway FOLLOWS the real drill silhouette: motor, wires through the angled grip (red/yellow/green/black), red trigger on the grip, green chip, angled battery of rounded cells, glass-like reflections. Then back to full drill + girder for TOO TIGHT?: bit engages the bolt, bolt turns in; on overload IT SLIPS + green lights on collar ring + spark burst + glow ring, FORCE 3->4. Do NOT isolate the clutch as a floating diagram.
S7 25-27s: close-up of correct small bit tip on the hex bolt (no giant grey wedge), fine sparks, bolt tightens, then camera pulls back.
S8 27-28s: poster fully readable "FOLLOW FOR MORE CONTENT LIKE THIS" (drill must not hide FOLLOW), drill small on the left, gold frame with rivets, textured lettering, detailed gear emblem, @ENGINEEREDWITHIN1.

## P2 - HUD / polish
- Equalizer: 9 stepped bars, amber/yellow with dark unlit bars, reacting to music (ours: 13 white bars).
- HUD more compact, textured cream banners with irregular pixel edges, white pixel callout boxes.
- Lighting arc: darker while deep inside, blazing at finale; navy world with warm highlights.
- Check RPM vs chapter timing (ChatGPT saw ours 120/240 where reference 60/120 around t8-10; verify).
- Check the red x2 flash returns to the slow label after ~0.5 s (ours may stay).
- Audio sync: nobody verified; check beat alignment after visuals.
- Resolution: ours 1440x2560, reference 720x1280; keep pixel density equal.
