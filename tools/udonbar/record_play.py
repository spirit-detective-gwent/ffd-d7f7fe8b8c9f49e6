"""Record a full in-world kitsune udon play (buy -> prep -> slurp -> result) to record_video_dir.
usage: record_play.py [index.html] [outdir]"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from ublib import *
from test_udon_flow import order, settle, until, st
async def main():
    index = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'index.html')
    out = sys.argv[2] if len(sys.argv) > 2 else '/tmp/ub_rec'
    os.makedirs(out, exist_ok=True)
    index, port = serve(index)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader'])
        g = G(index, port); await g.start(b, record=out)
        await g.go('udon', 640, 470)
        await order(g, 'kitsune', bot='win')
        await until(g, "(window.EATG.state()||{}).ph==='prep'", 20000)
        await settle(g)
        await g.wait(800)
        path = await g.pg.video.path()
        print('VIDEO', path, 'errs', g.errs[:2])
        await g.ctx.close(); await b.close()
        print('CLOSED', path)
asyncio.run(main())
