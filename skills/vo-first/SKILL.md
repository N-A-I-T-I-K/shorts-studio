---
name: vo-first
description: Narration is measured before anything is animated and its durations become the beat lengths. Use when starting a narrated video, when captions drift from the voice, or when cuts land off the beat.
---

# Voice-over first

The voice is the clock. Nothing is timed by guesswork, and no clip is stretched
to fill a slot: the slot is as long as the sentence that plays over it. Pattern
adapted from vox-explainer-skill (MIT).

## Order

1. Write the narration as beats: one paragraph, 1 to 3 sentences, 8 to 14 s spoken.
2. Synthesize one file per beat: `public\voice\beat_01.mp3`, `beat_02.mp3` ...
3. Measure every file. Never estimate:

       ffprobe -v error -show_entries format=duration -of csv=p=0 public\voice\beat_01.mp3

4. Keep the text in `tools\script_<topic>.json`, the numbers in
   `public\vo_durations.json`:

       {"beats": [{"id": 1, "file": "beat_01.mp3", "sec": 9.42}, ...],
        "total_sec": 61.7}

5. Beat boundaries come from those numbers. A cut sits on a boundary, or on a
   grid inside a long beat when the music is rhythmic.
6. Render. The total duration equals `total_sec`, not "about" it.

## Trim silence (optional)

    ffmpeg -i public\voice\beat_01.mp3 -af silencedetect=noise=-35dB:d=0.35 -f null -

Trim head and tail at the reported timestamps, remeasure, rewrite the entry.

## Music that stays out of the way

Duck the bed under the voice with a sidechain. Never just lower the whole bed:

    ffmpeg -i music.mp3 -i public\voice\full.wav -filter_complex "[0:a]volume=0.35[m];[1:a]asplit=2[vo][key];[m][key]sidechaincompress=threshold=0.05:ratio=8:attack=15:release=350[duck];[vo][duck]amix=inputs=2:duration=first:dropout_transition=0[a]" -map "[a]" public\mixed.wav

Short attack so the voice is never buried, long release so the bed does not pump.

## Rules

- A beat is measured, never estimated. Re-measure after any script edit.
- A changed beat length shifts everything after it. Rebuild, do not patch.
- `total_sec` from the audio is the only authority on video length.
- Keep the per-beat files: re-recording one sentence must not touch the rest.
- Captions read from the same numbers. A drifting caption means a wrong
  duration, not a wrong caption.
