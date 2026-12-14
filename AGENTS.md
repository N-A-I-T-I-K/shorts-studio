# Project: Shorts Studio (Remotion video maker, Windows)

You edit only the small text files that describe a video. You never write video code.
Be short. No long summaries. If something is unclear, ask one short question.

## Folder map (what each file is)
- src\ = video code. DO NOT EDIT ANYTHING IN src.
  Root.tsx, Story.tsx (the "Story" video), Short.tsx (the "Short" video from my own clip), Captions.tsx, Overlays.tsx,
  Device.tsx, Vehicle.tsx, VFX.tsx, NetVisuals.tsx, Scene3D.tsx, GtaScenes.tsx.
- tools\ = helper scripts and the script json files.
  build_story.py (voice, timing, captions -> public\story.json), make_audio.py (music and sound effects),
  fetch_assets.py (free photos), fetch_sfx.py and auto_sounds.py (sound effects), voice_test.py, whisper_to_words.py,
  script_*.json (one file per video = the thing you create and edit).
- public\ = generated files (clip.mp4, words.json, overlays.json, story.json, music.mp3, voice\, assets\). Do not edit story.json by hand.
- out\ = finished videos and CREDITS.txt.
- *.bat files (make.bat, render.bat, install3d.bat, new_music.bat, voice_test.bat, get_sounds.bat, auto_sounds.bat)
  are for ME to double-click. Never run them.

## Hard rules
1. Only create or edit files named tools\script_<topic>.json (and public\overlays.json for my own clip videos).
2. Never use OpenCV, PIL, MoviePy or write new video code. Remotion is already set up.
3. NEVER run: npm run dev, npm install, npx remotion render, any .bat file. They are slow or interactive. Tell me to run them.
4. Never delete files. Never run pip install unless I ask.
5. If a command fails twice, STOP. Show the exact error and wait for me. Never retry more than twice.
6. Never read the same file twice in a row. Never switch to a different approach on your own.
7. Never say "done" before the checks listed in the workflow.
8. Never put keys, passwords or tokens in any file or reply.

## Workflow A: story video (AI voice, no footage)
A script file is JSON. Format:
{
  "voice": "en-US-AndrewNeural", "rate": "+8%", "pitch": "+0Hz",
  "scenes": [
    {"year": "2026", "title": "Day one", "device": "citynight", "text": "narration...",
     "hook": "optional big text in the first 2 seconds (first scene only)",
     "stat": "$3.79B", "statLabel": "IN ONE DAY",
     "photo_query": "optional search words for a free photo"}
  ]
}
- Exactly 8 scenes. Narration 130 to 160 words in total (about 60 seconds). About 15 to 22 words per scene.
- "year" is short (max 5 characters, like 1997, 2008, NOW, 6B, 200M). "title" max 4 words.
- First scene = the biggest, most surprising fact (the hook). Last scene ends with a question to the viewer.
- Voice: use a plain name like en-US-AndrewNeural or en-US-GuyNeural. Never add _energetic or _normal. Use "rate" for speed.
- Facts must be true. If you are not sure of a fact or number, leave it out and tell me. Never invent statistics.
- "hook", "stat", "statLabel", "photo_query" are optional.

### Allowed "device" values (the picture for each scene). Use ONLY these:
- Internet / technology 3D: network3d, email3d, packets3d, web3d, bars3d, social3d, phone3d, globe3d
- Internet / technology flat: network, email, packets, browser, graph, social, mobile, globe
- Cars (flat drawings): benz, modelt, fins, compact, hybrid, ev, suv, future
- Phones (flat drawings): brick, bar, flip, smart, fold
- City / games / money 3D: citynight (neon city flight), topdown (top-down map), jump3d (map rises into 3D),
  neonmiami (retro sunset drive), rainycity (dark rainy street), money (gold coins), online (galaxy of discs), compare (two bars: 0.8B vs 3.79B, only for the GTA sales story)
- Pick the closest match to what the sentence is about. Do not invent new device names. If nothing fits, tell me and I will ask for a new picture to be built.
- Do not use the same device for more than 2 scenes.

### Steps
1. Create tools\script_<topic>.json (lowercase, no spaces).
2. Run: python tools\fetch_assets.py tools\script_<topic>.json     (only if any scene has photo_query)
3. Run: python tools\build_story.py tools\script_<topic>.json
4. Check that public\story.json exists. Report the line "Total seconds:" from step 3 (should be 55 to 70).
5. STOP. Tell me: "Double-click make.bat or run the preview, then render.bat."

## Workflow B: my own clip (public\clip.mp4 must exist)
1. Run: ffprobe -v error -show_entries format=duration -of csv=p=0 public\clip.mp4   (note the seconds)
2. Run: whisper public\clip.mp4 --model small --word_timestamps True --output_format json --output_dir tools
   (add --language hi for Hindi)
3. Run: python tools\whisper_to_words.py tools\clip.json public\words.json
4. Read public\words.json once. Write public\overlays.json:
   {"durationSec": <clip seconds>, "items": [ ... ]}
   Item types: badge (text), code (text), counter (value, label), progress (total), confetti.
   Every item has "from" and "to" in seconds. 4 to 6 items, matched to what is said, none ending after durationSec.
5. STOP. Tell me to run the preview and choose "Short".

## Changing an existing video
Edit only the script json (text, device, year, title, stat). Then repeat steps 3 to 5 of Workflow A.
Do not rewrite whole files for small changes. Change only the lines I ask about.

## Channels
- `channels\machine\` — **Inside The Machine** (separate Remotion subproject). Read `channels\machine\AGENTS.md` and `channels\machine\BRIEF.md` before working there.
