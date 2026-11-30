#!/workspace/pwenv/bin/python3
"""sun1-int perf: fps + heat (CDP TaskDuration % of wall) at 4x CPU, DPR 3, 390x844, live vs int interleaved.
Kitsune BOY: closed (world idle), open (boot), playing, Again, Shut off. Arcade: Neon Game Center floor, cabinet play, prize room, Jin battle.
usage: perf_kb_arc.py LIVE INT OUT.json [pairs]"""
import asyncio, sys, os, json, time
sys.path.insert(0, os.path.join(sys.argv[2], 'tools/kboy')); from kb_h import *
import importlib.util as _iu; _sp=_iu.spec_from_file_location('rch', os.path.join(sys.argv[2], 'tools/rcfix/h.py')); RC=_iu.module_from_spec(_sp); _sp.loader.exec_module(RC)
LIVE, NEW, OUT = sys.argv[1], sys.argv[2], sys.argv[3]; PAIRS = int(sys.argv[4]) if len(sys.argv) > 4 else 2
SAMP = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
async def meas(pg, cdp, ms):
    await pg.evaluate(SAMP); m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}; t0 = time.time()
    await pg.wait_for_timeout(ms)
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}; wall = time.time() - t0
    await pg.evaluate("window.__run=false"); ft = (await pg.evaluate("window.__ft"))[2:]
    return dict(fps=round(1000 * len(ft) / max(1, sum(ft)), 1) if ft else 0, heat=round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1))
async def gate():
    while os.getloadavg()[0] >= 3: await asyncio.sleep(15)
async def kboy(p, root):
    b, ctx, pg = await open_game(p, root, mobile=True, dsf=3)
    cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); r = {}
    await pg.wait_for_timeout(1500); r['kb_closed'] = await meas(pg, cdp, 5000)
    task = asyncio.ensure_future(meas(pg, cdp, 2500)); await pg.wait_for_timeout(30); await J(pg, "FFF_HH.practice();1"); r['kb_open'] = await task
    for _ in range(80):
        if await J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()") == 'play': break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(1200); r['kb_playing'] = await meas(pg, cdp, 6000)
    await J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(1500)
    task = asyncio.ensure_future(meas(pg, cdp, 2500)); await pg.wait_for_timeout(30)
    await J(pg, "[...document.querySelectorAll('#j6hh .hhres button')].find(b=>/Again/.test(b.textContent)).click();1"); r['kb_again'] = await task
    for _ in range(80):
        if await J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()") == 'play': break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(1000); await J(pg, "FFF_HH.cur().sys('start');1"); await pg.wait_for_timeout(600)
    task = asyncio.ensure_future(meas(pg, cdp, 2500)); await pg.wait_for_timeout(30)
    await J(pg, "[...document.querySelectorAll('#j6hh .hhpan button')].find(b=>/Shut off/.test(b.textContent)).click();1"); r['kb_shutoff'] = await task
    r['_closed_after'] = await J(pg, "!FFF_HH.cur()&&!document.getElementById('j6hh')")
    await b.close(); return r
class PG(RC.Game):
    pass
async def arcade(p, root):
    os.environ['FFD_INDEX'] = os.path.join(root, 'index.html'); RC.INDEX = RC.Path(os.environ['FFD_INDEX'])
    r = {}
    g = RC.Game(out='/tmp/perf_kb_arc_shots', throttle=None)
    # DPR 3: patch the context creation
    async def aenter(self):
        import functools, threading
        self.srv = RC.TS(('127.0.0.1', self.port), functools.partial(RC.Q, directory=str(RC.INDEX.parent))); threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.p = await RC.async_playwright().start()
        self.b = await self.p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        self.ctx = await self.b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        self.pg = await self.ctx.new_page(); self.pg.on('pageerror', lambda e: self.errs.append(str(e)))
        html = RC.INDEX.read_text(encoding='utf-8').replace('root.FFF_13U = { CONTEST', 'root.__ev=function(s){return eval(s)};root.FFF_13U = { CONTEST', 1)
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await self.pg.route('**/index.html', rt)
        await self.pg.goto(f'http://127.0.0.1:{self.port}/index.html', timeout=120000); await self.pg.wait_for_timeout(2200); return self
    g.__class__ = type('G3', (RC.Game,), {'__aenter__': aenter})
    async with g:
        await g.boot(); await g.ev("FFF_S2P6.setStg('izak'); SAVE.items=99; save(); 1")
        cdp = await g.ctx.new_cdp_session(g.pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        await g.go('town', 3680, 1700); await g.wait(1500)
        await g.ev("c2ActC('c2_town','lm_game')"); await g.wait(3000); await g.adv(10); await g.hush(); await g.wait(1500)
        r['arc_floor'] = await meas(g.pg, cdp, 6000)
        await g.ev("FFF_S2P6.cab('shooter'); 1"); await g.wait(4200); r['arc_cabinet'] = await meas(g.pg, cdp, 6000)
        await g.ev("FFF_S2ARC.cabForce(999999)"); await g.wait(1500)
        await g.pg.evaluate("()=>{var b=[...document.querySelectorAll('button')].find(e=>/^\\s*Done/.test(e.textContent)&&e.offsetParent);if(b)b.click()}"); await g.wait(1500); await g.hush()
        await g.ev("FFF_S2P6.enterRoom('gcback')"); await g.wait(2500)
        for _ in range(16):
            if await g.ev("!!FFF_UI.ST.b"): break
            await g.adv(3); await g.wait(800)
        await g.wait(2500); r['arc_jin_battle'] = await meas(g.pg, cdp, 6000)
        await g.ev("if(FFF_UI.ST.b){FFF_UI.ST.b.winner=0;FFF_UI.endMatch()}"); await g.wait(2500)
        for i in range(12):
            if not await g.ev("document.getElementById('game').classList.contains('on')||document.getElementById('result').classList.contains('on')"): break
            await g.tap(195, 700); await g.wait(800)
        await g.adv(30); await g.hush(); await g.wait(2000)
        r['arc_prize_room'] = await meas(g.pg, cdp, 6000)
        r['_errs'] = [e for e in g.errs if '404' not in e][:5]
    return r
async def main():
    res = {'live': [], 'int': []}
    async with async_playwright() as p:
        for i in range(PAIRS):
            for tag, root in (('live', LIVE), ('int', NEW)) if i % 2 == 0 else (('int', NEW), ('live', LIVE)):
                await gate(); t0 = time.time()
                r = await kboy(p, root); await gate(); r.update(await arcade(p, root)); r['_load'] = os.getloadavg()[0]
                res[tag].append(r); print(tag, i, json.dumps(r), round(time.time() - t0), flush=True)
                json.dump(res, open(OUT, 'w'), indent=1)
    keys = [k for k in res['live'][0] if not k.startswith('_')]
    mean = lambda L, k, f: round(sum(x[k][f] for x in L) / len(L), 1)
    for k in keys:
        print('PERF %-16s fps live %5.1f int %5.1f | heat live %5.1f int %5.1f (d %+.1f)' % (k, mean(res['live'], k, 'fps'), mean(res['int'], k, 'fps'), mean(res['live'], k, 'heat'), mean(res['int'], k, 'heat'), mean(res['int'], k, 'heat') - mean(res['live'], k, 'heat')), flush=True)
asyncio.run(main())
