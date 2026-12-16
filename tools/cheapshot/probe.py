#!/workspace/pwenv/bin/python3
"""probe.py: boot Ch2, enter a stealth room, list the men (dev helper for the Cheap Shot capture)."""
import asyncio, os, sys, json
from pathlib import Path
HERE = Path(__file__).resolve().parent; os.environ['TREE'] = str(HERE.parent.parent)
sys.path.insert(0, str(HERE / 'alleyfix'))
import lib_ch2 as m
m.PORT = int(os.environ.get('PORT', '8973'))
src = open(HERE / 'alleyfix' / 't_streets.py').read().split('async def until')[0]
G = {'__name__': 'x', '__file__': str(HERE / 'alleyfix' / 't_streets.py')}; exec(compile(src, 't', 'exec'), G)
ROOM = os.environ.get('ROOM', 'msbridge'); XY = os.environ.get('XY', '300,1460')
async def main():
    async with m.async_playwright() as p:
        srv = m.serve(m.PORT, os.environ['TREE']); errs = []
        b, pg = await m.boot_ch2(p, errs, 'balanced')
        await m.ev(pg, G['area']('ms', 'bridge')['st']); await pg.wait_for_timeout(1500)
        await m.ev(pg, "(function(){try{c2Go('%s',[%s,0])}catch(e){return String(e)}return 1})()" % (ROOM, XY)); await pg.wait_for_timeout(3000); await m.skipall(pg, 6); await m.ev(pg, m.HUSH)
        print(await m.ev(pg, "JSON.stringify({room:W.inside&&W.inside.id,ryo:[W.ryo.x|0,W.ryo.y|0],men:(W.dgF||[]).map(function(q){return [q.id,q.key,q.s&&q.s.x|0,q.s&&q.s.y|0,+(q.fa||0).toFixed(2),q.st,typeof acAlways==='function'&&acAlways(q)]})})"))
        await pg.screenshot(path='/tmp/probe.png'); print('errs', errs[:5]); await b.close()
asyncio.run(main())
