#!/workspace/pwenv/bin/python3
"""probe.py KEY 'js;;wait:1000;;shot:name;;js' """
import asyncio, sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); import sk
from sk import h
async def main(key, code):
    async with sk.G(out='/workspace/fff-testenv/out/v6568/stealth_shots') as g:
        await sk.boot(g, key)
        for c in code.split(';;'):
            if c.startswith('wait:'): await g.wait(int(c[5:])); continue
            if c.startswith('shot:'): await g.shot(c[5:], hush=False); continue
            if c.startswith('clip:'):
                nm, x, y, w, hh = c[5:].split(','); sx, sy = await sk.scr(g, int(x), int(y)); await g.clip(nm, sx - int(w) / 2, sy - int(hh) * 0.8, int(w), int(hh)); continue
            print(json.dumps(await g.ev(c))[:3000], flush=True)
        print('errs', g.errs[:5])
asyncio.run(main(sys.argv[1], sys.argv[2]))
