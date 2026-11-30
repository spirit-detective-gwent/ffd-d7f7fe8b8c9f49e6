#!/workspace/pwenv/bin/python3
"""4x walk fps/heat on two taken Ch2 streets vs live, plus before/after stills.
usage: perf_crewpose.py
"""
import asyncio, json, os, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h

FIX = Path('/workspace/fff-testenv/out/v6568/crewpose')
LIVE = Path('/workspace/fff-testenv/live')
OUT = Path('/workspace/fff-testenv/out/v6568/review_crewpose')
OUT.mkdir(parents=True, exist_ok=True)

# hotel mid-plaza (old posts were y=965) and west sidewalk mid-block
SPOTS = [
    ('hotel', 1740, 920, 2060, 920),   # walk east along Hotel Row
    ('west',  1684, 2060, 1684, 2520), # walk south along Coin Laundry sidewalk
]
WIN = """(function(){
  var st=c2S(); st.e=st.e||{}; st.q=st.q||{}; st.e.nq=st.e.nq||{}; st.e.nq.won=st.e.nq.won||{};
  st.e.run_fac='arc'; st.e.c2lMap=1; st.e.roam=1; st.e.called=1; st.e.genji=1;
  st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; st.q.cq2_nq_paint=9; st.q.cq2_nq_door=9;
  st.q.cq2_s2_waga=9; st.e.nq.won.x3=1; st.e.n13corner='bat';
  try { c2QSync(); save(); } catch(e){}
  try { if (FFF_QS && FFF_QS.sweep) FFF_QS.sweep(); } catch(e2){}
  return { qs: !!window.FFF_QS, n: Object.keys((FFF_QS && FFF_QS.NP) || {}).length };
})()"""
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"

async def sample(g, secs=6):
    cdp = getattr(g, 'cdp', None)
    if cdp is None:
        g.cdp = await g.ctx.new_cdp_session(g.pg)
        cdp = g.cdp
    if not getattr(g, '_perf_on', False):
        await cdp.send('Performance.enable')
        g._perf_on = True
    await g.pg.evaluate(SAMPLER)
    m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    t0 = time.time()
    await g.wait(int(secs * 1000))
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    wall = time.time() - t0 or 1
    await g.pg.evaluate("window.__run=false")
    ft = (await g.pg.evaluate("window.__ft"))[2:]
    fps = round(1000 * len(ft) / max(1, sum(ft)), 1) if ft else 0
    heat = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1)
    return dict(fps=fps, heat=heat, n=len(ft))

async def walk_spot(g, x0, y0, x1, y1):
    await g.go('town', x0, y0)
    await g.wait(400)
    await g.ev(f"""(function(){{
      try {{ if (FFF_QS && FFF_QS.sweep) FFF_QS.sweep(); }} catch(e){{}}
      if (W.ryo) {{ W.ryo.x={x0}; W.ryo.y={y0}; W.path=[[{x1},{y1}]]; }}
      if (W.aoi) {{ W.aoi.x={x0}-40; W.aoi.y={y0}+24; }}
      try {{ camera(true); }} catch(e2){{}}
      return 1;
    }})()""")
    await g.wait(200)

async def run_tree(root, tag, throttle, shots=False):
    os.environ['FFD_INDEX'] = str(root / 'index.html')
    # re-import path already set; h.INDEX is bound at import. Override via ev after Game uses INDEX from env at class body...
    # h.INDEX is set at import time. Patch it.
    h.INDEX = (root / 'index.html').resolve()
    outdir = OUT / tag
    outdir.mkdir(parents=True, exist_ok=True)
    spots = {}
    async with h.Game(path='fierce', out=str(outdir), throttle=throttle) as g:
        await g.boot()
        await g.ev(WIN)
        if shots:
            # stills from the two streets Erik called out
            await g.go('town', 1740, 920)
            await g.wait(600)
            await g.shot('hotel')
            await g.go('town', 1740, 2260)
            await g.wait(600)
            await g.shot('west_street')
        for name, x0, y0, x1, y1 in SPOTS:
            await walk_spot(g, x0, y0, x1, y1)
            spots[name] = await sample(g, 6)
            print(f'  {tag} {name}: fps={spots[name]["fps"]} heat={spots[name]["heat"]}', flush=True)
    return {'tag': tag, 'throttle': throttle, 'load': os.getloadavg()[0], 'spots': spots}

async def main():
    print('load', os.getloadavg(), flush=True)
    live = await run_tree(LIVE, 'before_live', 4, shots=True)
    fix = await run_tree(FIX, 'after_fix', 4, shots=True)
    # copy stills to the review root with before_/after_ names
    import shutil
    for street in ('hotel', 'west_street'):
        b = OUT / 'before_live' / f'{street}.png'
        a = OUT / 'after_fix' / f'{street}.png'
        if b.exists(): shutil.copy(b, OUT / f'before_{street}.png')
        if a.exists(): shutil.copy(a, OUT / f'after_{street}_perf.png')
    out = {'live': live, 'fix': fix, 'delta': {}}
    for name in live['spots']:
        lf, lh = live['spots'][name]['fps'], live['spots'][name]['heat']
        ff, fh = fix['spots'][name]['fps'], fix['spots'][name]['heat']
        out['delta'][name] = {'fps_live': lf, 'fps_fix': ff, 'heat_live': lh, 'heat_fix': fh, 'heat_d': round(fh - lh, 1)}
        print(f'DELTA {name}: live {lf}/{lh}  fix {ff}/{fh}  heat Δ {fh-lh:+.1f}', flush=True)
    (OUT / 'perf_4x.json').write_text(json.dumps(out, indent=2))
    print('wrote', OUT / 'perf_4x.json', flush=True)

if __name__ == '__main__':
    asyncio.run(main())
