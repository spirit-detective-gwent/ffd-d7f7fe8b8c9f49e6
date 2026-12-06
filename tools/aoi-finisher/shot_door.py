#!/workspace/pwenv/bin/python3
"""stills of the Art & Music west door: exterior + Ceramics interior. usage: shot_door.py <tree> <outdir> <tag>"""
import sys, asyncio, os
sys.path.insert(0, '/workspace/ch1build/run'); import speed  # noqa
sys.path.insert(0, '/workspace/ch1build/wt/tools/kboy')
from kb_h import *
TREE, OUT, TAG = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
async def main():
    errs = []
    async with async_playwright() as p:
        b, ctx, pg = await open_game(p, TREE, mobile=True, dsf=2, errs=errs)
        await J(pg, "(function(){W.ryo.x=3400;W.ryo.y=570;W.dlg=false;return 1})()")
        await pg.wait_for_timeout(3000); await J(pg, HUSH)
        await pg.screenshot(path=f'{OUT}/arts_door_{TAG}.png')
        await J(pg, "(function(){W.dlg=false;artGo('clay',libLand(ARTG.clay,'gW'));return 1})()"); await pg.wait_for_timeout(3000); await skipall(pg,2); await J(pg,HUSH); await J(pg,'W.scr=0;1')
        await pg.screenshot(path=f'{OUT}/arts_door_{TAG}_inside.png')
        print('errs', errs[:5]); await b.close()
asyncio.run(main())
