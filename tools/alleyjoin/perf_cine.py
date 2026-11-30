#!/workspace/pwenv/bin/python3
"""fps + heat (CPU busy %) over the two alley-join cinematics, live vs branch, interleaved, CPU throttle THR (default 4), dpr 3.
Stage 1 = cinematic 1 (lock-ask start -> answer), stage 2 = after YES (run_fac set -> quest 'meet')."""
import asyncio, json, os, statistics, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'corners'))
import h, t12_handshake as t

LIVE = os.environ.get('LIVE_INDEX', '/workspace/fff-testenv/live/index.html')
NEW = os.environ.get('FFD_INDEX', '/workspace/fff-testenv/out/v6568/alleyjoin/index.html')
THR = float(os.environ.get('THR', '4')); DPR = int(os.environ.get('DPR', '3')); RUNS = int(os.environ.get('RUNS', '3'))
OUT = Path(os.environ.get('PERF_OUT', '/workspace/fff-testenv/out/v6568/alleyjoin_run/perf_cine.json'))
SAMP = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"

def stats(ft):
    ft = ft[2:]
    if not ft: return {}
    tot = sum(ft); s = sorted(ft, reverse=True); n = max(1, len(ft)//100)
    return dict(fps=round(1000*len(ft)/tot, 1), low1=round(1000/(sum(s[:n])/n), 1), frames=len(ft))

async def metrics(cdp):
    m = await cdp.send('Performance.getMetrics')
    return {x['name']: x['value'] for x in m['metrics']}

async def tap_btn(g, rx):
    c = await g.ev("""(function(){var b=[...document.querySelectorAll('button')].filter(function(x){return /%s/i.test(x.textContent||'')&&x.offsetParent!==null;})[0]; if(!b) return null; b.click(); return (b.textContent||'').trim();})()""" % rx)
    return c

async def one(index, label):
    g = h.Game(out='/workspace/fff-testenv/out/v6568/alleyjoin_run/perf_shots', index=index, throttle=THR)
    async with g:
        cdp = await g.ctx.new_cdp_session(g.pg)
        await cdp.send('Performance.enable')
        await cdp.send('Emulation.setDeviceMetricsOverride', {'width': 390, 'height': 844, 'deviceScaleFactor': DPR, 'mobile': True})
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': THR})
        await g.boot(); await g.gym_exit(); await g.go_xy(1790, 2165)
        for i in range(14):
            await g.ev("if(typeof g38tClashCheck==='function')g38tClashCheck(); if(root.FFF_NALLEY&&FFF_NALLEY.retrigger)FFF_NALLEY.retrigger();1")
            s = await g.snapshot('X2')
            if (s.get('clash') or {}).get('b') == 'X2': break
            await g.wait(350)
        await t.join_punks(g)
        for _ in range(20):
            if await g.ev('window.__ctxs.length'): break
            await g.wait(300)
        await g.wait(1200)
        await g.win_fight(True)
        # stage tracking
        res = {}
        cur = None; m0 = None
        async def start(name):
            nonlocal cur, m0
            await g.pg.evaluate(SAMP); m0 = await metrics(cdp); cur = name
        async def stop():
            nonlocal cur
            m1 = await metrics(cdp); await g.pg.evaluate("window.__run=false"); ft = await g.pg.evaluate("window.__ft")
            wall = m1['Timestamp'] - m0['Timestamp']; r = stats(ft)
            r['heat'] = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1); r['secs'] = round(wall, 1)
            res[cur] = r; cur = None
        for i in range(400):
            p = await g.ev("({cine:W.nalleyCine&&W.nalleyCine.st||null,run:c2S().e.run_fac||null,n13:c2S().e.n13||null,ask:!!(c2S().e.lockAsk),cut:!!W.cut,dlg:!!W.dlg,btns:[...document.querySelectorAll('button')].filter(function(b){return b.offsetParent!==null;}).map(function(b){return (b.textContent||'').trim();})})")
            btns = p.get('btns') or []
            if cur is None and p.get('cine') and 's1' not in res: await start('s1')
            if any(b.endswith('Join them') or b.endswith('Shake on it') for b in btns):
                await g.wait(900)
                await tap_btn(g, 'Join them|Shake on it')
                if cur == 's1': await stop()
                await start('s2')
            elif p.get('dlg') or any(b.startswith(('OK', 'Next')) for b in btns):
                await tap_btn(g, '^.?(OK|Next)')
            if cur == 's2' and p.get('n13') == 'meet': await stop(); break
            await g.wait(120)
        if cur: await stop()
        res['label'] = label; res['errs'] = g.errs[:3]
        return res

async def main():
    print('load', open('/proc/loadavg').read().strip(), 'thr', THR, 'dpr', DPR, flush=True)
    runs = {'live': [], 'new': []}
    for i in range(RUNS):
        for lab, path in (('live', LIVE), ('new', NEW)):
            r = await one(path, lab); runs[lab].append(r)
            print(lab, i + 1, json.dumps({k: r.get(k) for k in ('s1', 's2')}), flush=True)
    summ = {}
    for st in ('s1', 's2'):
        for lab in ('live', 'new'):
            xs = [x[st] for x in runs[lab] if st in x]
            for k in ('fps', 'low1', 'heat'):
                summ[f'{st}_{k}_{lab}'] = round(statistics.median([x[k] for x in xs]), 1) if xs else None
        if summ.get(f'{st}_heat_new') is not None and summ.get(f'{st}_heat_live') is not None:
            summ[f'{st}_heat_delta'] = round(summ[f'{st}_heat_new'] - summ[f'{st}_heat_live'], 1)
    print('SUMMARY', json.dumps(summ, indent=1))
    OUT.write_text(json.dumps({'thr': THR, 'dpr': DPR, 'runs': runs, 'summary': summ}, indent=1))
asyncio.run(main())
