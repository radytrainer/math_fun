"""Generate natural (neural) voice clips for English and Khmer with Microsoft's online voices (edge-tts).

    pip install edge-tts      (ffmpeg must be on PATH)
    python scripts/generate-voice-neural.py            # both languages
    python scripts/generate-voice-neural.py km         # one language
    python scripts/generate-voice-neural.py km --missing   # resume: only clips not generated yet

Only the fixed instruction phrases from src/locales/*.json ("voice" section) are sent to the service.
Clips are written to public/sounds/voice/<lang>/<key>.mp3, then the manifest is rebuilt.
"""
import asyncio, json, os, subprocess, sys, tempfile

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICES = {
    "en": {"voice": "en-US-AvaNeural", "rate": "-12%", "pitch": "+0Hz"},
    "km": {"voice": "km-KH-SreymomNeural", "rate": "-10%", "pitch": "+0Hz"},
}


def flatten(obj, prefix=""):
    for k, v in obj.items():
        if isinstance(v, dict):
            yield from flatten(v, f"{prefix}{k}-")
        else:
            yield f"{prefix}{k}", str(v)


async def make(lang):
    cfg = VOICES[lang]
    with open(os.path.join(ROOT, "src", "locales", f"{lang}.json"), encoding="utf-8") as f:
        items = [(k, t) for k, t in flatten(json.load(f)["voice"]) if t.strip()]
    out_dir = os.path.join(ROOT, "public", "sounds", "voice", lang)
    os.makedirs(out_dir, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="lma-neural-")
    sem = asyncio.Semaphore(2)
    if "--missing" in sys.argv:  # only (re)generate clips that do not exist yet
        items = [(k, t) for k, t in items if not os.path.exists(os.path.join(out_dir, f"{k}.mp3"))]

    async def one(key, text):
        async with sem:
            raw = os.path.join(tmp, f"{key}.mp3")
            for attempt in range(5):
                try:
                    await edge_tts.Communicate(text, cfg["voice"], rate=cfg["rate"], pitch=cfg["pitch"]).save(raw)
                    break
                except Exception as e:  # network hiccup – retry
                    if attempt == 4:
                        print(f"  ! {lang}/{key}: {e}")
                        return
                    await asyncio.sleep(3 * (attempt + 1))
            # trim leading/trailing silence, mono, small file
            subprocess.run([
                "ffmpeg", "-y", "-loglevel", "error", "-i", raw,
                "-af", "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse",
                "-ac", "1", "-ar", "24000", "-b:a", "48k", os.path.join(out_dir, f"{key}.mp3"),
            ], check=True)

    print(f"{lang}: generating {len(items)} clips with {cfg['voice']}…")
    await asyncio.gather(*(one(k, t) for k, t in items))


langs = [a for a in sys.argv[1:] if not a.startswith("--")] or ["en", "km"]
for lang in langs:
    asyncio.run(make(lang))
subprocess.run(["node", os.path.join(ROOT, "scripts", "generate-voice.mjs"), "--manifest"], check=True)
