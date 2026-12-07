#!/workspace/pwenv/bin/python3
"""ref_battle.py <tree> <foe> <out.png> : a lone Ch2 fight against <foe> in the Ginko arcade, screenshot of the opening board (size reference)."""
import asyncio, sys, os
TREE = os.path.abspath(sys.argv[1]); FOE = sys.argv[2]; OUT = sys.argv[3]
os.environ['FFD_INDEX'] = os.path.join(TREE, 'index.html')
sys.path.insert(0, os.path.join(TREE, 'tools/rcfix')); import h
sys.path.insert(0, '/workspace/ch1build/run/pt'); import lib as GK
async def main():
    async with h.Game(out=os.path.dirname(OUT)) as g:
        await g.boot(); await g.go('arcade', 640, 720, 0); await g.wait(1500); await g.skipall(); await g.hush()
        await g.ev("(function(){ fight(['%s'], false, {dg:'c2', place:'ref'}); return 1 })()" % FOE)
        for i in range(120):
            if await g.ev(GK.INB): break
            await g.wait(150)
        await g.wait(3000); await g.skipall(); await g.wait(1500)
        print('fig', await g.ev("JSON.stringify({key:FFF_UI.ST.figE&&FFF_UI.ST.figE.key, w:FFF_UI.ST.figE&&FFF_UI.ST.figE.c.clientWidth, h:FFF_UI.ST.figE&&FFF_UI.ST.figE.c.clientHeight, nat:FFF_UI.ST.figE&&FFF_UI.ST.figE.im.naturalWidth+'x'+FFF_UI.ST.figE.im.naturalHeight})"))
        await g.pg.screenshot(path=OUT); print('ERRS', g.errs[:3])
asyncio.run(main())
