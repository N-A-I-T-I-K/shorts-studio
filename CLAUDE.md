# Project rules: Remotion video maker (Windows)
Folders: src = video code (DO NOT EDIT). tools = scripts and script json files. public = clip.mp4, words.json, overlays.json, story.json, music.mp3, whoosh.mp3, voice folder. out = finished videos.

Two video types:
A) STORY video (faceless, AI voice): Composition "Story". Input = a script json in tools.
B) OWN CLIP video: Composition "Short". Input = public\clip.mp4.

Hard rules:
- Remotion only. Never use OpenCV, PIL, MoviePy or write new video code.
- Never edit anything in src. Only create or edit files in tools and public.
- Never run npm run dev or make.bat or render.bat. They are interactive or never finish. Tell me to run them.
- If a command fails twice, stop, show the exact error, and wait for me. Never retry more than twice. Never read the same file twice. Never switch to another approach on your own.
- Keep replies short. No long summaries.
- Never say done before the checks in each workflow.

Workflow A (story video). Script json = list of 8 scenes with fields: year, title, device, text.
Devices allowed: benz, modelt, fins, compact, hybrid, ev, suv, future, brick, bar, flip, smart, fold.
1. Create tools\script_<topic>.json in the same format as tools\script_cars.json.
2. Narration 130 to 160 words in total. Facts must be true. If unsure of a fact, leave it out.
3. If public\music.mp3 does not exist run: python tools\make_audio.py 90
4. Run: python tools\build_story.py tools\script_<topic>.json
5. Check public\story.json exists and report the totalSec value.
6. Stop. Tell me to double-click render.bat or run npm run dev to preview.

Workflow B (own clip). Needs public\clip.mp4.
1. Run: ffprobe -v error -show_entries format=duration -of csv=p=0 public\clip.mp4 and note the seconds.
2. Run: whisper public\clip.mp4 --model small --word_timestamps True --output_format json --output_dir tools
   (add --language hi for Hindi)
3. Run: python tools\whisper_to_words.py tools\clip.json public\words.json
4. Read public\words.json once. Write public\overlays.json as: {"durationSec": <clip seconds>, "items": [...]}
   Overlay types: badge (text), code (text), counter (value, label), progress (total), confetti.
   Every item has from and to in seconds. Use 4 to 6 items, matched to what is being said, none ending after durationSec.
5. Stop. Tell me to run npm run dev, choose Short and press play.

Render commands (only when I ask): npx remotion render Story out\<name>.mp4 or npx remotion render Short out\<name>.mp4
After a render run: ffprobe -v error -show_entries format=duration -of csv=p=0 out\<name>.mp4 and report the seconds.