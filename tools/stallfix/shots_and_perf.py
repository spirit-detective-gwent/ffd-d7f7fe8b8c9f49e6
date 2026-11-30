#!/workspace/pwenv/bin/python3
"""Before/after stills and 4x fps/heat on Gym Lane + West Street vs live.
usage: shots_and_perf.py
writes /workspace/fff-testenv/out/v6568/review_stallfix/ and prints JSON perf.
"""
import asyncio, json, os, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h

LIVE = Path(os.environ.get('FFD_LIVE', '/tmp/fff_live_2e63b0c')).resolve()
FIX = Path(os.environ.get('FFD_FIX', str(Path(__file__).resolve().parents[2]))).resolve()
OUT = Path('/workspace/fff-testenv/out/v6568/review_stallfix')
OUT.mkdir(parents=True, exist_ok=True)
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
SPOTS = [('gym_lane', 730, 2690), ('west_street', 1740, 2540)]

OPEN = """(function(){
  var st=c2S(); st.e=st.e||{}; st.e.vend_x2st=1; st.q=st.q||{}; st.q.cq2_nq_west=9;
  try { c2QSync(); save(); } catch(e){}
  return { vend:!!st.e.vend_x2st, who: SHOPS.yk_west && SHOPS.yk_west.who, at: SHOPS.yk_west && SHOPS.yk_west.at };
})()"""

async def open_stall(g):
    r = await g.ev(OPEN)
    await g.go('town', 1740, 2540)
    await g.ev("try{ if (typeof c2PopC==='function') c2PopC('town'); if (typeof tagRefresh==='function') tagRefresh(); }catch(e){} 1")
    await g.wait(400)
    return r

async def place(g, x, y, face=0):
    await g.ev(f"""(function(){{
      try {{ W.dlg=false; W.cut=false; W.busy=false; W.paused=false; W.path=[]; }} catch(e){{}}
      if (W.ryo) {{ W.ryo.x={x}; W.ryo.y={y}; try{{ place(W.ryo,{face}); }}catch(e){{}} }}
      if (W.aoi) {{ W.aoi.x={x}+48; W.aoi.y={y}+18; try{{ place(W.aoi,0); }}catch(e){{}} }}
      try {{ camera(true); }} catch(e){{}}
      try {{ if (typeof tagRefresh==='function') tagRefresh(); }} catch(e){{}}
      return 1;
    }})()""")
    await g.wait(350)

async def sample(g, secs=6):
    cdp = g.cdp
    await g.ev("W.dlg=false;W.cut=false;W.busy=false;W.paused=false;W.path=[];1")
    await g.pg.evaluate(SAMPLER)
    m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    await g.wait(int(secs * 1000))
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    await g.pg.evaluate("window.__run=false")
    ft = (await g.pg.evaluate("window.__ft"))[2:]
    wall = m1['Timestamp'] - m0['Timestamp'] or 1
    fps = round(1000 * len(ft) / max(1, sum(ft)), 1) if ft else 0
    heat = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1)
    return dict(fps=fps, heat=heat, n=len(ft))

async def run_build(tag, root, throttle=None):
    h.INDEX = root / 'index.html'
    out = OUT / tag
    out.mkdir(parents=True, exist_ok=True)
    async with h.Game(out=str(out), path='fierce', throttle=throttle) as g:
        pid = None
        try:
            pid = g.b.contexts[0] and None
        except Exception:
            pass
        try:
            proc = g.b._impl_obj._browser._process if False else None
        except Exception:
            proc = None
        print(f'[{tag}] boot index={h.INDEX} throttle={throttle} chrome_ok', flush=True)
        await g.boot()
        meta = await open_stall(g)
        print(f'[{tag}] stall', meta, flush=True)

        # stills (only when not in the 4x perf pass, or always — stills are cheap)
        if not throttle:
            await place(g, 800, 2720)
            await g.shot('01_gym_lane')
            await place(g, 730, 2690)
            await g.shot('02_gym_lane_old_stand')
            await place(g, 1740, 2570)
            await g.shot('03_west_street_mouth')
            await place(g, 1710, 2540)
            await g.shot('04_west_street_stall')
            await g.ev("""(function(){
              if (W.ryo) { W.ryo.x=1710; W.ryo.y=2540; try{place(W.ryo,0);camera(true);}catch(e){} }
              try { c2Shop('yk_west'); } catch(e){}
              return 1;
            })()""")
            await g.wait(400)
            await g.shot('05_shop_ui', hush=False)
            await g.ev("try{shopClose()}catch(e){} 1")
            await g.hush()

        perf = {}
        if throttle:
            if not hasattr(g, 'cdp') or g.cdp is None:
                g.cdp = await g.ctx.new_cdp_session(g.pg)
                await g.cdp.send('Performance.enable')
            else:
                try:
                    await g.cdp.send('Performance.enable')
                except Exception:
                    g.cdp = await g.ctx.new_cdp_session(g.pg)
                    await g.cdp.send('Performance.enable')
            for name, x, y in SPOTS:
                await place(g, x, y)
                await g.wait(500)
                perf[name] = await sample(g, 6)
                print(f'[{tag}] {name} {perf[name]}', flush=True)
        return dict(tag=tag, stall=meta, perf=perf, load=os.getloadavg()[0])

async def main():
    print('load', os.getloadavg(), 'live', LIVE, 'fix', FIX, flush=True)
    # stills first (native), then 4x perf one build at a time
    before = await run_build('before_live', LIVE, throttle=None)
    after = await run_build('after_fix', FIX, throttle=None)
    live_p = await run_build('perf_live', LIVE, throttle=4)
    fix_p = await run_build('perf_fix', FIX, throttle=4)
    report = {
        'load': os.getloadavg()[0],
        'live': live_p,
        'fix': fix_p,
        'delta': {}
    }
    for name, _, _ in SPOTS:
        L = live_p['perf'].get(name) or {}
        F = fix_p['perf'].get(name) or {}
        report['delta'][name] = {
            'fps_live': L.get('fps'), 'fps_fix': F.get('fps'),
            'heat_live': L.get('heat'), 'heat_fix': F.get('heat'),
            'heat_d': None if L.get('heat') is None or F.get('heat') is None else round(F['heat'] - L['heat'], 1),
            'fps_d': None if L.get('fps') is None or F.get('fps') is None else round(F['fps'] - L['fps'], 1),
        }
    path = OUT / 'perf_4x.json'
    path.write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2), flush=True)
    print('wrote', path, flush=True)

if __name__ == '__main__':
    asyncio.run(main())
