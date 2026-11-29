#!/workspace/pwenv/bin/python3
"""Track-lap fps/heat, live vs v6568-bando. usage: perf_bando.py LIVE_TREE BRANCH_TREE OUT.json
Measures the Outdoor Track walk segment at 1x and 4x (normal + slowed)."""
import asyncio, sys, json, os, time, socket
A = sys.argv[1:]
def free_port():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
sys.argv = [sys.argv[0], A[1], str(free_port())]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lockeramb/lib.py')).read())
LIVE, BR, OUT = Path(A[0]), Path(A[1]), A[2]; REPS = int(A[3]) if len(A) > 3 else 2
SAMPLER = """()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"""
FLDOK = "var S=fldS(); S.e.entry=1; S.f.fbay0=1; S.f.fbay1=1; S.e.surprise=1; S.e.bay=1; S.e.track=1; ['fcage0','fcage1','fcage2','fshowers0','fshowers1','fshowers2','ftrainer0','ftrainer1'].forEach(function(k){S.f[k]=1;});"
FREE = "W.dgFight=null; W.dlg=false; W.busy=false; W.cool=0; W.libPend=null; W.pan=null; W.fading=false"
# name, live js, branch js
SCENES = [
  ('track_normal', "fldGo('track')", "fldS().e.slowArm=0; fldS().e.slowUntil=0; fldGo('track')"),
  ('track_slowed', "fldS().e.slowArm=1; fldGo('track')", "fldS().e.slowArm=1; fldGo('track')"),
]
def fps(ft):
    ft = ft[2:]; return round(1000 * len(ft) / sum(ft), 1) if ft else 0
def p5(ft):
    ft = sorted(ft[2:]); return round(1000 / ft[int(len(ft) * 0.95)], 1) if ft else 0
async def one(p, tree, port, thr, tag):
    global PORT, root
    root, PORT = tree, port; h = serve(tree, port)
    b, ctx, pg, errs = await boot(p); cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
    await ev(pg, CLR); await ev(pg, FREE + "; fldEnter(); 1"); await pg.wait_for_timeout(1500); await skipall(pg, 8)
    await ev(pg, CLR + "; " + FLDOK + "; save(); 1")
    if thr > 1: await cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
    res = {}
    for name, lj, bj in SCENES:
        js = lj if tag == 'live' else bj
        await ev(pg, FREE + "; " + js + "; 1"); await pg.wait_for_timeout(900); await skipall(pg, 4); await ev(pg, CLR + "; " + FREE + "; 1")
        await pg.wait_for_timeout(400)
        m0 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; t0 = time.time()
        await pg.evaluate(SAMPLER); el = 0
        while el < 3000:
            await pg.wait_for_timeout(1000); el += 1000
        ft = await pg.evaluate("()=>{window.__run=false;return window.__ft}")
        m1 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; wall = time.time() - t0
        res[name] = {'fps': fps(ft), 'p95fps': p5(ft), 'heat': round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1), 'heap_mb': round(m1['JSHeapUsedSize'] / 1e6, 1)}
    res['errs'] = errs; await b.close(); h.shutdown(); return res
async def main():
    out = []
    async with async_playwright() as p:
        for thr in (1, 4):
            for rep in range(REPS):
                for i, (tag, tree) in enumerate((('live', LIVE), ('branch', BR)) if rep % 2 == 0 else (('branch', BR), ('live', LIVE))):
                    while os.getloadavg()[0] > 6: time.sleep(15)
                    r = await one(p, tree, free_port(), thr, tag); out.append({'tag': tag, 'thr': thr, 'rep': rep, **r}); print(json.dumps(out[-1]), flush=True)
                    json.dump(out, open(OUT, 'w'), indent=1)
asyncio.run(main())
