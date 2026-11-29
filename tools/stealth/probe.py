#!/workspace/pwenv/bin/python3
import asyncio, sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); import sk
from sk import h
async def main(key, code):
    async with h.Game(out='/workspace/v6568/stealth_shots') as g:
        await sk.boot(g, key)
        for c in code.split(';;'):
            print(json.dumps(await g.ev(c))[:3000])
        print('errs', g.errs[:5])
asyncio.run(main(sys.argv[1], sys.argv[2]))
