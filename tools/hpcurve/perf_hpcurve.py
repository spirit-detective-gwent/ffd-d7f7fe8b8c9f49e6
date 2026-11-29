#!/workspace/pwenv/bin/python3
"""HP curve perf: live (2e63b0c tree) vs this branch at 4x CPU throttle, interleaved.
usage: perf_hpcurve.py LIVE_TREE BRANCH_TREE OUT.json [reps]
fps (mean, p95) and heat = main-thread busy % (TaskDuration / wall). Waits while load > 6."""
import asyncio, sys, os, json, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h
LIVE, BR, OUT = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3]; REPS = int(sys.argv[4]) if len(sys.argv) > 4 else 2
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
ENDM = "(function(){var U=FFF_UI,ST=U.ST,b=ST.b; if(!b||!ST.inGame) return 0; b.over=true; b.winner=-1; b.escaped=true; if(ST.story) ST.story.escaped=true; U.endMatch(); return 1})()"
FREE = "(function(){ W.dgFight=null; W.dlg=false; W.busy=false; W.cool=60; W.safe=60; W.cut=false; W.on=true; try{FFF_SCAM.clear()}catch(e){} return 1 })()"
def walk(x1, y1): return "(function(){ walkTo(%d,%d,true,false); return 1 })()" % (x1, y1)
SCENES = [  # name, room, start xy, walk-to xy (None = a fight)
    ('bath_side', 'sento', (700, 1150), (1700, 1150)),
    ('bath_staff', 'sentoU', (700, 1150), (1300, 1150)),
    ('bath_upstairs', 'sentoK', (900, 1150), (1300, 1150)),
    ('base_fight', 'depot', (640, 500), None),
    ('street_walk', 'town', (1500, 2000), (2300, 2000)),
]
if os.environ.get('ONLY'): SCENES = [x for x in SCENES if x[0] in os.environ['ONLY'].split(',')]
FIGHT = "(function(){ W.dgFight=null; W.busy=false; W.cool=0; fight(['c2_boso','c2_boso','c2_boso'], false, {dg:'c2', dgk:'perf_f3'}); return 1 })()"
def fps(ft): ft = ft[2:]; return round(1000 * len(ft) / sum(ft), 1) if ft else 0
def p95(ft): ft = sorted(ft[2:]); return round(1000 / ft[int(len(ft) * 0.95)], 1) if ft else 0
async def one(tree, tag):
    h.INDEX = tree / 'index.html'
    res = {}
    async with h.Game(out='/tmp/hpc/perf_shots', throttle=None) as g:
        await g.boot(); await g.ev("(function(){ if(!window.__gp0) window.__gp0=gangPeace; return 1 })()")
        cdp = await g.ctx.new_cdp_session(g.pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        for name, room, a, b in SCENES:
            await g.ev(ENDM); await g.wait(800); await g.hush(); await g.ev(FREE)
            await g.go(room, a[0], a[1], 3); await g.adv(6); await g.hush(); await g.ev(ENDM); await g.wait(500); await g.hush(); await g.ev(FREE)
            if b: await g.ev(walk(*b))
            else: await g.ev(FIGHT); await g.wait(1500); await g.skipall(4)
            await g.wait(600)
            m0 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; t0 = time.time()
            await g.pg.evaluate(SAMPLER); await g.wait(6000)
            ft = await g.pg.evaluate("()=>{window.__run=false;return window.__ft}")
            m1 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; wall = time.time() - t0
            info = await g.ev("[c2Room(), (W.dgF||[]).length, !!(FFF_UI.ST.inGame), (root.FFF_HPC? FFF_HPC.posts.length : 0)]")
            res[name] = {'fps': fps(ft), 'p95': p95(ft), 'heat': round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1), 'at': info}
            if not b:
                await g.ev("(function(){var U=FFF_UI,ST=U.ST,b=ST.b; if(!b||!ST.inGame) return 0; b.over=true; b.winner=-1; b.escaped=true; if(ST.story) ST.story.escaped=true; U.endMatch(); return 1})()"); await g.wait(1500); await g.hush()
                await g.ev("(function(){W.dgFight=null;W.busy=false;W.on=true;return 1})()")
        res['errs'] = g.errs[:5]
    return res
async def main():
    out = []
    for rep in range(REPS):
        for tag, tree in ((('live', LIVE), ('branch', BR)) if rep % 2 == 0 else (('branch', BR), ('live', LIVE))):
            while os.getloadavg()[0] > 6: time.sleep(15)
            r = await one(tree, tag); out.append({'tag': tag, 'rep': rep, **r}); print(json.dumps(out[-1]), flush=True)
            json.dump(out, open(OUT, 'w'), indent=1)
asyncio.run(main())
