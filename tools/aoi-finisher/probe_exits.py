#!/workspace/pwenv/bin/python3
"""stills of existing building exits for reference. usage: probe_exits.py <tree> <outdir>"""
import sys, asyncio, os
sys.path.insert(0, '/workspace/ch1build/run'); import speed  # noqa
sys.path.insert(0, '/workspace/ch1build/wt/tools/kboy')
from kb_h import *
TREE, OUT = sys.argv[1], sys.argv[2]
SP = [('artS', 4050, 930), ('sciW', 3400, 2550), ('storeW', 3810, 3420), ('gymE', 1980, 630), ('oldE', 930, 510), ('artW', 3400, 570), ('mainW', 870, 2190)]
async def main():
    errs = []
    async with async_playwright() as p:
        b, ctx, pg = await open_game(p, TREE, mobile=True, dsf=2, errs=errs)
        for n, x, y in SP:
            await J(pg, f"(function(){{W.ryo.x={x};W.ryo.y={y};W.dlg=false;return 1}})()")
            await pg.wait_for_timeout(1500); await J(pg, HUSH)
            await pg.screenshot(path=f'{OUT}/ex_{n}.png')
        print('errs', errs[:5]); await b.close()
asyncio.run(main())
