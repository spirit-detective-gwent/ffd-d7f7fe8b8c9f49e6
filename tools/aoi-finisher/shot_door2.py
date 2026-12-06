#!/workspace/pwenv/bin/python3
"""v2 stills of the Art & Music west door exterior. usage: shot_door2.py <tree> <outdir> <tag>
 <tag>.png: Ryo by the west door (default camera); <tag>_wide.png: zoomed out so the wing's south main entrance is in frame too; <tag>_sci.png: Science W side exit."""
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
        await J(pg, "(function(){W.ryo.x=3420;W.ryo.y=600;W.dlg=false;return 1})()")
        await pg.wait_for_timeout(2500); await J(pg, HUSH)
        await pg.screenshot(path=f'{OUT}/{TAG}.png')
        await J(pg, "(function(){W.ryo.x=3420;W.ryo.y=430;W.libCamHold=1;W.S=0.42;camera(true);return 1})()")
        await pg.wait_for_timeout(2500); await J(pg, HUSH); await J(pg, "camera(true);tiles(390/0.42,844/0.42);1"); await pg.wait_for_timeout(1500); await J(pg, "map.style.transform='translate3d('+(-3369*0.42)+'px,'+(380*0.42)+'px,0) scale(0.42)';tiles(390/0.42,844/0.42);1"); await pg.wait_for_timeout(1500)
        await pg.screenshot(path=f'{OUT}/{TAG}_wide.png')
        await J(pg, "(function(){W.libCamHold=0;W.S=W.Sbase;W.ryo.x=3420;W.ryo.y=2580;camera(true);return 1})()")
        await pg.wait_for_timeout(2500); await J(pg, HUSH)
        await pg.screenshot(path=f'{OUT}/{TAG}_sci.png')
        print('errs', errs[:5]); await b.close()
asyncio.run(main())
