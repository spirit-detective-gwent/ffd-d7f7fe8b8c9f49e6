"""bar stills: usage shots_bar.py INDEX OUTPREFIX [dsf]  (before = live build without patrons; after = this build)"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from ublib import *
async def main():
    index, out = sys.argv[1], sys.argv[2]; dsf = float(sys.argv[3]) if len(sys.argv) > 3 else 2
    index, port = serve(index)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader']); g = G(index, port); await g.start(b, dsf=dsf)
        await g.go('izak', 640, 560); await g.ev("window.__nohud=1")
        await g.ev("var d=document.getElementById('wquest');"); 
        for name, x, y in [('door', 640, 800), ('left', 330, 520), ('mid', 640, 520), ('right', 960, 520), ('counter', 640, 440)]:
            await g.ev("W.ryo.x=%d;W.ryo.y=%d;W.path=[]" % (x, y)); await g.wait(1600)
            await g.pg.screenshot(path=f'{out}_{name}.png')
        print(g.errs); await b.close()
asyncio.run(main())
