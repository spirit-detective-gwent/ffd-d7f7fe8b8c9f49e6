#!/workspace/pwenv/bin/python3
"""perf_hb.py OUT.json [ryo|aoi] : real-time (no virtual clock) perf of the gang opener (Hanabi Shot / Senko Arc) on a 3-man Ch2 crew.
rAF frame times from the opener's start event to its end event (+ the battle cut-in). Profiles (as tools/cheapshot/perf_cs.py):
  TIER=hi : 390x844 DPR3, no throttle (iPhone 15 class, 60 fps target, budget 16.7 ms)
  TIER=lo : 375x667 DPR2, CPU throttle RATE (10) (iPhone 6s floor, 30 fps target, budget 33.3 ms)
Env RUNS (2). Reports fps, median, p99 and the 3 worst frames per run."""
import asyncio, os, sys, json, statistics
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib_hb import *
ARGS = [a for a in sys.argv[1:] if a.endswith('.json') or a in ('ryo', 'aoi')]  # lib_hb puts rec.py's own args into sys.argv
OUTJ = ARGS[0]; WHO = ARGS[1] if len(ARGS) > 1 else 'ryo'
TIER = os.environ.get('TIER', 'hi'); RUNS = int(os.environ.get('RUNS', '2')); RATE = float(os.environ.get('RATE', '10' if TIER == 'lo' else '1'))
FT = "(function(){window.__ft=[];var l=performance.now();(function f(t){window.__ft.push([t,t-l]);l=t;requestAnimationFrame(f)})(l);return 1})()"
START = {'ryo': 'hb2:start', 'aoi': 'sk2:start'}[WHO]; END = {'ryo': 'hb2:end', 'aoi': 'sk2:end'}[WHO]
def stats(ft, t0, t1, budget):
    d = [x[1] for x in ft if t0 < x[0] <= t1]
    if not d: return None
    d2 = sorted(d, reverse=True)
    return dict(n=len(d), fps=round(1000 * len(d) / sum(d), 1), median_ms=round(statistics.median(d), 1), p99_ms=round(d2[max(0, len(d) // 100)], 1), worst_ms=[round(x, 1) for x in d2[:3]], over_budget=sum(1 for x in d if x > budget * 1.5))
async def one(p, k):
    errs = []; vp, dpr = ((375, 667), 2) if TIER == 'lo' else ((390, 844), 3)
    b, ctx, pg = await boot(p, errs, ["window.FFF_TIER_FORCE='%s'" % TIER] + (["window.FFF_HB2_OFF=1;window.FFF_SK2_OFF=1"] if os.environ.get('OLD') == '1' else []), vp=vp, dpr=dpr)
    st, crew = await setup(pg, WHO, os.environ.get('LV2') == '1', 3, 'c2_boso', 640, 1700)
    pk = await ev(pg, PICK)
    if '"none"' in pk: await b.close(); return dict(run=k, error='nopick ' + pk)
    tier = await ev(pg, "String((window.FFF_TIER||{}).tier||(window.FFF_TIER&&FFF_TIER.lo?'lo':'hi'))")
    if RATE != 1: await (await ctx.new_cdp_session(pg)).send('Emulation.setCPUThrottlingRate', {'rate': RATE})
    await pg.wait_for_timeout(800); await ev(pg, FT); await pg.wait_for_timeout(1500)
    tf = await ev(pg, "window.__hbprof=[];window.__sk2prof=[];performance.now()"); await ev(pg, FIRE)
    for i in range(120):
        await pg.wait_for_timeout(100)
        if await ev(pg, "document.getElementById('game').classList.contains('on')"): break
    await pg.wait_for_timeout(600)
    lg = json.loads(await ev(pg, "JSON.stringify(window.__hb||[])")); ft = json.loads(await ev(pg, "JSON.stringify(window.__ft)"))
    t = lambda s: next((e[0] for e in lg if s in e[1]), None)
    t0, t1 = t(START), t(END); budget = 33.34 if TIER == 'lo' else 16.67
    res = dict(run=k, tier=tier, rate=RATE, vp=vp, dpr=dpr, errors=errs[:3])
    pf = json.loads(await ev(pg, "JSON.stringify(window.__hbprof.concat(window.__sk2prof||[]))"))
    if pf: s2 = sorted(pf, reverse=True); res['fx_draw_ms'] = dict(n=len(pf), mean=round(sum(pf) / len(pf), 2), worst=[round(x, 2) for x in s2[:3]])
    res['idle'] = stats(ft, ft[0][0] + 200, tf, budget); res['fire_to_1700'] = stats(ft, tf, tf + 1700, budget)  # OLD=1: the shipped opener over the same window
    if t0 and t1: res['move'] = stats(ft, t0, t1, budget); res['ms'] = round(t1 - t0)
    if t0 and t1: print('S6WIN move %.1f %.1f' % (t0, t1), flush=True)  # tools/p6s/split.py --log (calibrated 6s model)
    await b.close(); return res
async def main():
    async with async_playwright() as p:
        srv = serve(m.PORT, os.environ['TREE']); R = []
        for k in range(RUNS): r = await one(p, k); R.append(r); print(json.dumps(r), flush=True)
    json.dump(R, open(OUTJ, 'w'), indent=1)
asyncio.run(main())
