#!/workspace/pwenv/bin/python3
"""Interleaved perf: live-art baseline (redraw/game_old = branch 3815dbc) vs v6568-cardsets redraw tip.
Phone 390x844 dpr3. fps windows unthrottled; heat = CPU busy % (TaskDuration/wall) at CPU throttle 4.
Also: load (navigation start -> FFF_UI ready), JS heap, decoded-image estimate for Ryo/Aoi art."""
import asyncio, sys, json, time
sys.path.insert(0, '/workspace/pwenv/lib/python3.13/site-packages')
from playwright.async_api import async_playwright
PORT = open('/workspace/fff-testenv/work/redraw/port').read().strip()
PATHS = {'live': 'redraw/game_old/index.html', 'new': 'cardsets/index.html'}
RUNS = int(sys.argv[1]) if len(sys.argv) > 1 else 2
SAMP = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
def stats(ft):
    ft = ft[2:]; tot = sum(ft) or 1; s = sorted(ft, reverse=True); n = max(1, len(ft) // 100)
    return dict(fps=round(1000 * len(ft) / tot, 1), low1=round(1000 / (sum(s[:n]) / n), 1))
async def metrics(cdp):
    m = await cdp.send('Performance.getMetrics'); return {x['name']: x['value'] for x in m['metrics']}
async def win(pg, cdp, ms):
    await pg.evaluate(SAMP); m0 = await metrics(cdp); await pg.wait_for_timeout(ms); m1 = await metrics(cdp)
    await pg.evaluate("window.__run=false"); r = stats(await pg.evaluate("window.__ft"))
    r['busy'] = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / (m1['Timestamp'] - m0['Timestamp']), 1)
    r['heapMB'] = round(m1['JSHeapUsedSize'] / 1e6, 1); return r
START = """(w)=>{Math.random=(function(){var s=12345;return function(){s=(s*16807)%2147483647;return (s-1)/2147483646;}})();FFF_UI.startMatch(w,{foes:['tut1'],hp:0,boss:false,mini:null,drop:0,partner:w=='ryo'?'Aoi':'Ryo',esc:null,bench:null,pst:{combo:true,hp:46,spirit:40,sig2:null,disc:0,cmax:3}})}"""
async def ready(pg):
    try: await pg.wait_for_function("FFF.b.turn===0&&!FFF.busy&&FFF.phase==='play'", timeout=9000)
    except Exception: await pg.evaluate("FFF.b.turn=0;FFF.busy=false;FFF.phase='play';FFF.render()")
async def one(p, lab, out):
    b = await p.chromium.launch(args=['--no-sandbox', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    t0 = time.time(); await pg.goto(f'http://127.0.0.1:{PORT}/{PATHS[lab]}', wait_until='load'); tl = time.time() - t0
    await pg.wait_for_function("typeof FFF_UI!=='undefined'&&!!FFF_UI.startMatch", timeout=60000); tr = time.time() - t0
    cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
    await pg.wait_for_timeout(2500); await pg.mouse.click(195, 420)
    res = {'load_s': round(tl, 2), 'ready_s': round(tr, 2)}
    for who in ('ryo', 'aoi'):
        await pg.evaluate(START, who); await pg.wait_for_timeout(5000); await ready(pg)
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1})
        res[f'{who}_idle'] = await win(pg, cdp, 4000)
        # attack: play the first playable card in hand, measure across the animation
        async def play():
            await pg.evaluate("""(w)=>{var s=FFF.b.s[0],CD=CARD_DATA.cards,base=CD.find(c=>c.id===(w=='aoi'?'a_slash':'r_jab'))||s.hand[0];s.hand=[Object.assign({},base,{u:900})];s.hp=s.max=100;s.spirit=40;var e=FFF.b.s[1];e.hp=e.max=999;e.guard=0;FFF.sel=900;FFF.combo=[];FFF.busy=false;FFF.phase='play';FFF.render();}""", who)
            await pg.wait_for_timeout(500)
            r = await pg.evaluate("(()=>{var el=document.querySelector('#preview .card, #preview');if(!el)return null;var r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
            if r: await pg.mouse.click(*r)
        await play(); res[f'{who}_attack'] = await win(pg, cdp, 4500)
        await ready(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        await play(); res[f'{who}_attack_4x'] = await win(pg, cdp, 6000)
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 1}); await pg.wait_for_timeout(3000)
    res['heapMB_end'] = round((await metrics(cdp))['JSHeapUsedSize'] / 1e6, 1)
    res['errs'] = errs[:5]; print(lab, json.dumps(res), flush=True); out.setdefault(lab, []).append(res)
    await b.close()
async def main():
    out = {}
    async with async_playwright() as p:
        for i in range(RUNS):
            for lab in (['live', 'new'] if i % 2 == 0 else ['new', 'live']): await one(p, lab, out)
    keys = [k for k in out['live'][0] if k not in ('errs',)]
    summ = {}
    for k in keys:
        def avg(lab, f=None):
            v = [(x[k][f] if f else x[k]) for x in out[lab]]; return round(sum(v) / len(v), 2)
        if isinstance(out['live'][0][k], dict):
            summ[k] = {lab: {f: avg(lab, f) for f in ('fps', 'low1', 'busy', 'heapMB')} for lab in ('live', 'new')}
            summ[k]['heat_delta'] = round(summ[k]['new']['busy'] - summ[k]['live']['busy'], 1)
        else: summ[k] = {lab: avg(lab) for lab in ('live', 'new')}
    print('SUMMARY', json.dumps(summ, indent=1), flush=True)
    json.dump({'raw': out, 'summary': summ}, open('/workspace/fff-testenv/work/redraw/perf.json', 'w'), indent=1)
asyncio.run(main())
