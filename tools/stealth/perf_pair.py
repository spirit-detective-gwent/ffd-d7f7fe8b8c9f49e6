#!/workspace/pwenv/bin/python3
"""Paired live-then-branch 4x retake for spots that missed on a split run.
usage: perf_pair.py waga2 fight
"""
import asyncio, json, os, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parents[0] / 'hotelpull'))
import sk, chain, h, perf_stealth as P
ROOT = HERE.parents[1]; LIVE = Path('/workspace/fff-testenv/live/index.html')
OUT = Path('/workspace/fff-testenv/out/v6568/review_stealth')
WALKS = {n: (a, b) for n, a, b in P.WALKS}

async def boot_tree(html, g_reuse=None):
    h.INDEX = html; sk.G.serve_dir = str(ROOT)
    if g_reuse: return g_reuse
    return sk.G(out=str(OUT), throttle=4)

async def walk_sample(g, key):
    a, b = WALKS[key]
    await P.loadwait(); await g.pg.reload(); await g.wait(2200)
    await sk.boot(g, key, at=a); await g.wait(1500)
    await g.ev("if(window.FFF_SK){FFF_SK.V.spot=99;FFF_SK.V.touch=0} W.cool=9;W.dgFight=null;1")
    extra = await g.ev("""(function(){ return {
      posts: (typeof FFF_SK!=='undefined' && FFF_SK.posts) ? FFF_SK.posts.length : 0,
      cones: document.querySelectorAll('.skcone').length,
      foes: (W.dgF||[]).length, fight: !!W.dgFight, room: (typeof c2Room==='function'&&c2Room()),
      y: Math.round(W.ryo.y)
    }; })()""")
    await g.ev("W.path=[[%d,%d]];W.run=false;1" % b); await g.wait(300)
    s = await P.sample(g, 6)
    mid = await g.ev("[!!W.dgFight, (W.dgF||[]).length, Math.round(W.ryo.y)]")
    s['extra'] = extra; s['mid'] = mid; return s

async def fight_sample(g, tag):
    await P.loadwait(); await g.pg.reload(); await g.wait(2200)
    await sk.boot(g, 'west'); await g.ev(sk.LIVE)
    if tag == 'live':
        await g.ev("(function(){var f=(W.dgF||[]).filter(function(q){return q.crew==='nq_w1'})[0]; W.ryo.x=f.s.x; W.ryo.y=f.s.y-50; place(W.ryo,0); ambTap({x:f.s.x,y:f.s.y-26}); return 1})()")
    else:
        await chain.freeze(g); await chain.sneak(g, 'nq_w1_1')
    for j in range(40):
        if await g.ev("!!(FFF_UI.ST && FFF_UI.ST.inGame && FFF_UI.ST.b && FFF_UI.ST.phase!=='mull')"): break
        await g.skipall(1); await g.wait(300)
    await g.wait(1500); return await P.sample(g, 6)

async def main():
    keys = sys.argv[1:] or ['waga2', 'fight']
    print('load', os.getloadavg(), 'keys', keys, flush=True)
    out = {}
    for key in keys:
        await P.loadwait()
        # live first, then branch, same quiet window
        h.INDEX = LIVE; sk.G.serve_dir = str(ROOT)
        async with sk.G(out=str(OUT), throttle=4) as g:
            live = await (fight_sample(g, 'live') if key == 'fight' else walk_sample(g, key))
            print('  live', key, live, flush=True)
        await P.loadwait()
        h.INDEX = ROOT / 'index.html'; sk.G.serve_dir = None
        async with sk.G(out=str(OUT), throttle=4) as g:
            br = await (fight_sample(g, 'branch') if key == 'fight' else walk_sample(g, key))
            print('  branch', key, br, flush=True)
        d = dict(fps_live=live['fps'], fps=br['fps'], heat_live=live['heat'], heat=br['heat'], heat_d=round(br['heat'] - live['heat'], 1),
                 live_extra=live.get('extra'), branch_extra=br.get('extra'), live_mid=live.get('mid'), branch_mid=br.get('mid'))
        need = 55 if key == 'fight' else 50
        ok = br['fps'] >= need and d['heat_d'] <= 5
        print('PAIR %-6s live %5.1f/%5.1f  branch %5.1f/%5.1f  d %+5.1f  %s' % (key, live['fps'], live['heat'], br['fps'], br['heat'], d['heat_d'], 'OK' if ok else 'MISS'), flush=True)
        out[key] = d
    path = OUT / 'perf_4x_pair.json'
    path.write_text(json.dumps(out, indent=2)); print('wrote', path, flush=True)

asyncio.run(main())
