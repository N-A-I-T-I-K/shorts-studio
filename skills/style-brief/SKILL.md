---
name: style-brief
description: Fill this in before writing any video code. It locks the concept, palette, fonts, background motion, camera plan, transitions and the one signature moment, so the render has something concrete to be measured against.
---

# Style brief

One video, one page, written before code. A blank field means you have an
intention, not a style. Brief-first is adapted from bang-motion (MIT).

## Template

    CONCEPT
      One sentence, naming no font and no colour: what is the viewer told?
      <...>

    PALETTE
      3 to 6 values, hex, each with where it came from
      #0E1116  ground       <source>
      #E8E2D0  paper, text  <source>
      #C0392B  accent       <source>
      rule: no blue-purple gradient, no neon violet on black

    TYPE
      display  <name, weight, embedded from, licence>
      body     <name, weight>
      sizes    <title px / label px at 1080 wide>

    BACKGROUND MOTION
      What keeps moving in every frame, even when the subject holds still:
      <...>

    CAMERA PLAN
      shot  move  why it moves
      1     <..>  <..>
      2     <..>  <..>
      One move per shot. Slow for travel, fast only for a reveal.

    TRANSITIONS
      cut / push / wipe / match-on-shape, and where each is allowed:
      <...>

    SIGNATURE MOMENT
      The image people should remember, at <time>:
      <...>
      Nothing else in the video may be louder than this.

## Checks before the first render

- The concept survives being read aloud with no picture.
- Every palette entry has a source, not a feeling.
- Background motion is described in words. "Subtle" is not a description.
- Each camera move has a reason in the third column. No reason, no move.
- Exactly one signature moment. Two means none.
- Three or more opacity-faded sections is a slide deck (bang-motion's grep test).

## After the render

Compare against this page, not memory: `tools/motion_report.py` for the motion
half, `tools/compare_sheet.py` for the picture half. Reading them: motion-qa skill.
