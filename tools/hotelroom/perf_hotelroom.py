#!/workspace/pwenv/bin/python3
"""fps + heat (main-thread busy %) at 4x CPU throttle, dpr 3, live vs branch, interleaved.
  lobby: standing in the Kitsune Hotel lobby 8 s.  ride: branch = the whole rent-a-room ride (walk, lines, elevator, black, arrival, rest);
  live = the same span in the lobby with the old Rest dialog + rest overlay.  hall: the upper floor idle 6 s (branch only, vs live lobby)."""
import asyncio, json, os, statistics, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); os.environ.setdefault('DSF', '3')
LIVE = os.environ.get('LIVE_INDEX', '/workspace/fff-testenv/live/index.html'); NEW = os.environ.get('NEW_INDEX', '/workspace/fff-testenv/out/v6568/hotelroom/index.html')
THR = float(os.environ.get('THR', '4')); RUNS = int(os.environ.get('RUNS', '3')); OUT = Path(os.environ.get('PERF_OUT', '/workspace/fff-testenv/out/v6568/hotelroom_shots/perf.json'))
SAMP = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
def stats(ft):
    ft = ft[2:]
    if not ft: return {}
    tot = sum(ft); s = sorted(ft, reverse=True); n = max(1, len(ft) // 100)
    return dict(fps=round(1000 * len(ft) / tot, 1), low1=round(1000 / (sum(s[:n]) / n), 1), frames=len(ft))
async def metrics(cdp): return {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
async def one(index, label):
    os.environ['FFD_INDEX'] = index
    import importlib, h; importlib.reload(h)
    g = h.Game(out='/workspace/fff-testenv/out/v6568/hotelroom_shots/perf', throttle=THR)
    async with g:
        cdp = await g.ctx.new_cdp_session(g.pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': THR})
        await g.boot()
        await g.ev("(function(){ var S=c2S(); S.rest6=null; SAVE.hp=10; SAVE.items=300; save(); })()")
        await g.enter('hotel', 640, 420); await g.wait(1500)
        res = {}; cur = [None, None]
        async def start(n): await g.pg.evaluate(SAMP); cur[0] = n; cur[1] = await metrics(cdp)
        async def stop():
            m1 = await metrics(cdp); await g.pg.evaluate("window.__run=false"); ft = await g.pg.evaluate("window.__ft"); r = stats(ft); wall = m1['Timestamp'] - cur[1]['Timestamp']
            r['heat'] = round(100 * (m1['TaskDuration'] - cur[1]['TaskDuration']) / wall, 1); r['secs'] = round(wall, 1); res[cur[0]] = r
        await start('lobby'); await g.wait(8000); await stop()
        await start('ride')
        if label == 'new':
            await g.ev("FFF_HR.desk('x')"); await g.wait(300)
            await g.ev("[...document.querySelectorAll('#wdlg button')].find(function(b){return /Rent a room/.test(b.textContent)}).click()")
            for i in range(200):
                c = await g.pg.evaluate(h.NX)
                if c: await g.pg.touchscreen.tap(*c)
                if i > 10 and not await g.ev("FFF_HR.running()") and not await g.ev("!!document.querySelector('#wrest.on')||W.busy"): break
                await g.wait(150)
        else:
            await g.ev("FFF_S2P6.hotelRest('kh')"); await g.wait(400)
            await g.ev("[...document.querySelectorAll('#wdlg button')].find(function(b){return /Rest/.test(b.textContent)}).click()"); await g.wait(res.get('ride_secs', 15000) if False else 15000)
        await stop()
        await g.wait(600)
        if label == 'new':
            await start('hall'); await g.wait(6000); await stop()
        res['label'] = label; res['errs'] = g.errs[:3]; return res
async def main():
    print('load', open('/proc/loadavg').read().strip(), 'thr', THR, flush=True)
    runs = {'live': [], 'new': []}
    for i in range(RUNS):
        for lab, path in (('live', LIVE), ('new', NEW)):
            r = await one(path, lab); runs[lab].append(r); print(lab, i + 1, json.dumps({k: r.get(k) for k in ('lobby', 'ride', 'hall')}), flush=True)
    summ = {}
    for st in ('lobby', 'ride', 'hall'):
        for lab in ('live', 'new'):
            xs = [x[st] for x in runs[lab] if st in x]
            for k in ('fps', 'low1', 'heat'): summ[f'{st}_{k}_{lab}'] = round(statistics.median([x[k] for x in xs]), 1) if xs else None
    for st in ('lobby', 'ride'): summ[f'{st}_heat_delta'] = round(summ[f'{st}_heat_new'] - summ[f'{st}_heat_live'], 1)
    summ['hall_heat_delta_vs_live_lobby'] = round(summ['hall_heat_new'] - summ['lobby_heat_live'], 1)
    OUT.parent.mkdir(parents=True, exist_ok=True); OUT.write_text(json.dumps({'summary': summ, 'runs': runs}, indent=1)); print(json.dumps(summ, indent=1))
asyncio.run(main())
