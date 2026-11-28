import asyncio, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from ublib import *
async def main():
    index, port = serve('/workspace/v6568/udonbar/index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader']); g = G(index, port); await g.start(b)
        await g.go('udon', 640, 470); print(await g.ev("c2Room()"))
        await g.ev("SAVE.items=500;SAVE.hp=15;save()")
        await g.ev("c2ActC('udon','nq_udon_order')"); await g.wait(800)
        print(await g.ev("document.getElementById('wdlg').innerText"))
        await g.pg.screenshot(path='/tmp/ub_menu.png')
        print(g.errs); await b.close()
asyncio.run(main())
