"""Build Japanese audio fallback assets. Requires: pip install edge-tts.

Only public lesson text is sent to Edge TTS. Existing assets are reused.
Run from the repository root: python scripts/generate-audio.py
"""
import asyncio
import hashlib
import json
from pathlib import Path
import re
import subprocess
import edge_tts

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "audio" / "ja"
texts = set()
JP = re.compile(r"[\u3040-\u30ff\u3400-\u9fff]")


def collect(value):
    if isinstance(value, str):
        if JP.search(value) and not re.search(r"[A-Za-zÀ-ỹ]", value) and len(value) <= 300:
            texts.add(value.strip())
    elif isinstance(value, list):
        if value and all(isinstance(s, dict) and "t" in s for s in value):
            texts.add("".join(s["t"] for s in value))
        for item in value:
            collect(item)
    elif isinstance(value, dict):
        for item in value.values():
            collect(item)


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for path in (ROOT / "src" / "content").glob("*.json"):
        if "strokes" not in path.name:
            collect(json.loads(path.read_text(encoding="utf-8")))
    # Include forms computed at runtime by the conjugation drill.
    result = subprocess.run(["node", "--input-type=module", "-e", """
import { DRILL_VERBS, FORM_META, conjugate } from './src/lib/study/conjugation.ts';
console.log(JSON.stringify(DRILL_VERBS.flatMap(verb => [verb.kana, ...Object.keys(FORM_META).map(form => conjugate(verb, form).kana)])));
"""], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", check=True)
    collect(json.loads(result.stdout))
    collect(re.findall(r'kana:\s*"([^"]+)"', (ROOT / "src/components/landing/hero-flashcard.tsx").read_text(encoding="utf-8")))
    manifest = {}
    semaphore = asyncio.Semaphore(6)
    failures = []

    async def generate(text):
        name = hashlib.sha256(text.encode()).hexdigest()[:20] + ".mp3"
        target = OUT / name
        async with semaphore:
            if not target.exists() or target.stat().st_size == 0:
                for attempt in range(3):
                    try:
                        temporary = target.with_suffix(".mp3.part")
                        await edge_tts.Communicate(text, "ja-JP-NanamiNeural").save(str(temporary))
                        temporary.replace(target)
                        break
                    except Exception as error:
                        if attempt == 2:
                            failures.append((text, str(error)))
                            return
                        await asyncio.sleep(2 + attempt)
            manifest[text] = "/audio/ja/" + name
            if len(manifest) % 100 == 0:
                print(f"Audio {len(manifest)}/{len(texts)}", flush=True)

    print(f"Generating {len(texts)} public Japanese clips", flush=True)
    await asyncio.gather(*(generate(text) for text in sorted(texts)))
    (OUT.parent / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, sort_keys=True), encoding="utf-8")
    print(f"Ready: {len(manifest)}, failed: {len(failures)}", flush=True)
    if failures:
        raise RuntimeError(f"Retry generation for {len(failures)} failed clips")


if __name__ == "__main__":
    asyncio.run(main())
