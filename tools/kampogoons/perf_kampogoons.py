#!/workspace/pwenv/bin/python3
"""4x walk fps/heat on the Kampo frontage and Chuo-west plaza vs live, plus before/after stills.
usage: perf_kampogoons.py
"""
import asyncio, json, os, shutil, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h

FIX = Path('/workspace/fff-testenv/out/v6568/kampogoons')
LIVE = Path('/tmp/fff_live_2e63b0c')
OUT = Path('/workspace/fff-testenv/out/v6568/review_kampogoons')
OUT.mkdir(parents=True, exist_ok=True)

# walk along the Kampo shop front, and along the Chuo-west plaza (second screenshot)
SPOTS = [
    ('kampo', 220, 2680, 560, 2680),
    ('plaza', 200, 1850, 580, 1850),
]

# mid-Ch2 Nails run: Gōda's seal is taken (default h.SETUP), Four Corners streets won
WIN = """(function(){
  var st=c2S(); st.e=st.e||{}; st.q=st.q||{}; st.e.nq=st.e.nq||{}; st.e.nq.won=st.e.nq.won||{};
  st.e.run_fac='arc'; st.e.c2lMap=1; st.e.roam=1; st.e.called=1; st.e.genji=1;
  st.e.seal_sento=1; st.e.down_bat=1;
  st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; st.q.cq2_nq_paint=9; st.q.cq2_nq_door=9;
  st.q.cq2_s2_waga=9; st.e.nq.won.x3=1; st.e.n13corner='bat';
  try { c2QSync(); save(); } catch(e){}
  try { if (FFF_C2EV && FFF_C2EV.auto) FFF_C2EV.auto(0); } catch(eA){}
  try { if (FFF_QS && FFF_QS.sweep) FFF_QS.sweep(); } catch(e2){}
  return { qs: !!window.FFF_QS, turf: !!window.FFF_C2TURF, ev: !!window.FFF_C2EV };
})()"""

SEED_LIVE = """(function(){
  try { if (FFF_C2EV && FFF_C2EV.auto) FFF_C2EV.auto(0); } catch(e0){}
  function go(id){
    try { return FFF_C2EV.force(id, { ignoreEx:1, ignoreRoam:1, ignoreCap:1, ignoreMax:1, ignoreRegion:1, ignoreCd:1, ignoreDown:1 }); }
    catch(e){ return { ok:0, why:String(e) }; }
  }
  return { h4: go('H4W1'), h1w: go('H1W1'), h1k: go('H1K1') };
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


async def stills(g, tag):
    # Kampo: stand in front of the shop, looking at the left lantern
    await g.go('town', 320, 2700, face=-1.2)
    await g.wait(500)
    if tag.startswith('before'):
        await g.ev(SEED_LIVE)
        await g.wait(400)
        await g.ev("""(function(){
          if (W.ryo) { W.ryo.x=320; W.ryo.y=2700; }
          try { camera(true); } catch(e){}
          return 1;
        })()""")
        await g.wait(300)
    else:
        await g.ev("try{if(FFF_QS&&FFF_QS.sweep)FFF_QS.sweep()}catch(e){} 1")
        await g.wait(300)
    await g.shot('kampo')

    # Plaza: between the upper sidewalk and the south curb
    await g.go('town', 320, 1820, face=1.2)
    await g.wait(500)
    if tag.startswith('before'):
        await g.ev(SEED_LIVE)
        await g.wait(400)
        await g.ev("""(function(){
          if (W.ryo) { W.ryo.x=320; W.ryo.y=1820; }
          try { camera(true); } catch(e){}
          return 1;
        })()""")
        await g.wait(300)
    else:
        await g.ev("try{if(FFF_QS&&FFF_QS.sweep)FFF_QS.sweep()}catch(e){} 1")
        await g.wait(300)
    await g.shot('plaza')

    # Station bathhouse: confirm Kitsune-no-Yu signs stay put
    await g.go('town', 360, 920, face=-0.4)
    await g.wait(500)
    await g.shot('sento')


async def run_tree(root, tag, throttle, shots=False):
    h.INDEX = (root / 'index.html').resolve()
    outdir = OUT / tag
    outdir.mkdir(parents=True, exist_ok=True)
    spots = {}
    async with h.Game(path='fierce', out=str(outdir), throttle=throttle, seal2=False) as g:
        await g.boot()
        await g.ev(WIN)
        if shots:
            await stills(g, tag)
        for name, x0, y0, x1, y1 in SPOTS:
            await walk_spot(g, x0, y0, x1, y1)
            spots[name] = await sample(g, 6)
            print(f'  {tag} {name}: fps={spots[name]["fps"]} heat={spots[name]["heat"]}', flush=True)
    return {'tag': tag, 'throttle': throttle, 'load': os.getloadavg()[0], 'spots': spots}


async def main():
    print('load', os.getloadavg(), flush=True)
    live = await run_tree(LIVE, 'before_live', 4, shots=True)
    fix = await run_tree(FIX, 'after_fix', 4, shots=True)
    for street in ('kampo', 'plaza'):
        b = OUT / 'before_live' / f'{street}.png'
        a = OUT / 'after_fix' / f'{street}.png'
        if b.exists():
            shutil.copy(b, OUT / f'before_{street}.png')
        if a.exists():
            shutil.copy(a, OUT / f'after_{street}.png')
    for tag, dest in (('before_live', 'before_sento.png'), ('after_fix', 'after_sento.png')):
        src = OUT / tag / 'sento.png'
        if src.exists():
            shutil.copy(src, OUT / dest)
    out = {'live': live, 'fix': fix, 'delta': {}}
    for name in live['spots']:
        lf, lh = live['spots'][name]['fps'], live['spots'][name]['heat']
        ff, fh = fix['spots'][name]['fps'], fix['spots'][name]['heat']
        out['delta'][name] = {
            'fps_live': lf, 'fps_fix': ff,
            'heat_live': lh, 'heat_fix': fh,
            'heat_d': round(fh - lh, 1),
        }
        print(f'DELTA {name}: live {lf}/{lh}  fix {ff}/{fh}  heat Δ {fh-lh:+.1f}', flush=True)
        if ff < 50:
            print(f'WARN {name} walk fps {ff} below 50', flush=True)
        if (fh - lh) > 5:
            print(f'WARN {name} heat Δ {fh-lh:+.1f} above +5', flush=True)
    (OUT / 'perf_4x.json').write_text(json.dumps(out, indent=2))
    print('wrote', OUT / 'perf_4x.json', flush=True)


if __name__ == '__main__':
    asyncio.run(main())
