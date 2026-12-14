"""Makes short samples of several voices so you can listen and pick your favourite.
Run:  python tools\\voice_test.py     then open the voice_samples folder and play the files.
Then put the winner in your script json:  "voice": "NAME"  (and tune "rate" and "pitch").
Some voices appear in the list but do not work with the free service. Those are skipped automatically."""
import asyncio, os
import edge_tts

TEXT = "Two days ago, GTA 6 made three point eight billion dollars in just one day. Here is how it all started."
WANT = [
    "en-US-AndrewNeural", "en-US-BrianNeural", "en-US-ChristopherNeural", "en-US-GuyNeural", "en-US-EricNeural",
    "en-US-RogerNeural", "en-US-SteffanNeural", "en-GB-RyanNeural", "en-AU-WilliamNeural", "en-US-AriaNeural",
    "en-US-JennyNeural", "en-US-AvaNeural", "en-US-EmmaNeural",
    "en-US-AndrewMultilingualNeural", "en-US-BrianMultilingualNeural",
]


async def sample(name, label, rate, pitch):
    path = f"voice_samples/{name}_{label}.mp3"
    last = None
    for _ in range(2):
        try:
            await edge_tts.Communicate(TEXT, name, rate=rate, pitch=pitch).save(path)
            return True
        except Exception as e:
            last = e
            await asyncio.sleep(1)
    print(f"  {name} does not work with the free service ({type(last).__name__}), skipping")
    if os.path.exists(path):
        os.remove(path)
    return False


async def main():
    os.makedirs("voice_samples", exist_ok=True)
    voices = await edge_tts.list_voices()
    have = {v["ShortName"] for v in voices}
    english = sorted(v["ShortName"] + " (" + v["Gender"] + ")" for v in voices if v["Locale"].startswith("en-"))
    print("English voices in the list:", len(english))
    worked = []
    for name in WANT:
        if name not in have:
            print("not in the list:", name)
            continue
        ok1 = await sample(name, "normal", "+0%", "+0Hz")
        ok2 = await sample(name, "energetic", "+10%", "+0Hz") if ok1 else False
        if ok1 and ok2:
            worked.append(name)
            print("made samples for", name)
    open("voice_samples/ALL_VOICES.txt", "w", encoding="utf8").write("\n".join(english))
    print()
    print("Voices that work:", ", ".join(worked) if worked else "none")
    if not worked:
        print("None worked. Try:  pip install -U edge-tts   and run this again.")
    else:
        print("Listen to the files in voice_samples, then put your favourite in your script json.")


asyncio.run(main())
