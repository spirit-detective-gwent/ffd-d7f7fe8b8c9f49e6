#!/workspace/pwenv/bin/python3
"""Render the 6 interact-cue options to WAV + MP3 via OfflineAudioContext (same synth as the game).
usage: render_cues.py [OUTDIR]
"""
import asyncio, base64, json, subprocess, sys
from pathlib import Path
from playwright.async_api import async_playwright

HERE = Path(__file__).resolve().parent
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/review_interactsfx')
OUT.mkdir(parents=True, exist_ok=True)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--disable-dev-shm-usage'])
        pg = await (await b.new_context()).new_page()
        await pg.goto(HERE.joinpath('render_cues.html').as_uri())
        rows = await pg.evaluate("() => renderAll()")
        await b.close()
    manifest = []
    for row in rows:
        wav = OUT / ('%d_%s.wav' % (row['id'], row['name'].lower().replace(' ', '_')))
        wav.write_bytes(base64.b64decode(row['wav_b64']))
        mp3 = wav.with_suffix('.mp3')
        subprocess.check_call(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(wav), '-codec:a', 'libmp3lame', '-q:a', '4', str(mp3)])
        manifest.append({'id': row['id'], 'name': row['name'], 'desc': row['desc'], 'wav': str(wav), 'mp3': str(mp3), 'bytes': wav.stat().st_size})
        print('WROTE', wav.name, wav.stat().st_size, '->', mp3.name, flush=True)
    (OUT / 'cues.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    print('OK', len(manifest), 'cues in', OUT)

if __name__ == '__main__':
    asyncio.run(main())
