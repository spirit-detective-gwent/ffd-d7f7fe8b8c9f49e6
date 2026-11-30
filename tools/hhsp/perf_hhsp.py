"""v6568-hhsp perf: a Kitsune BOY match (bot) and a supers-everywhere match (both bars kept full, SUPER fired constantly) at 4x CPU throttle, dpr 3. usage: perf_hhsp.py ROOT LABEL (adapted from /workspace/fff-testenv/ext/handheld/perf/perf_hh.py)"""
import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools'); from h import *; from srv import serve
ROOT, LABEL = sys.argv[1], sys.argv[2]
SAMP = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
def stats(ft):
    ft = ft[2:]; tot = sum(ft); s = sorted(ft, reverse=True); n = max(1, len(ft)//100)
    return dict(fps=round(1000*len(ft)/tot, 1), low1=round(1000/(sum(s[:n])/n), 1), over20=sum(1 for x in ft if x > 20), frames=len(ft))
async def metrics(c): m = await c.send('Performance.getMetrics'); return {x['name']: x['value'] for x in m['metrics']}
async def window(pg, c, secs):
    await pg.evaluate(SAMP); m0 = await metrics(c); await pg.wait_for_timeout(int(secs*1000)); m1 = await metrics(c)
    await pg.evaluate("window.__run=false"); ft = await pg.evaluate("window.__ft"); r = stats(ft); wall = m1['Timestamp']-m0['Timestamp']
    r['busy'] = round(100*(m1['TaskDuration']-m0['TaskDuration'])/wall, 1); return r
async def heap(pg, c):
    for _ in range(2):
        try: await c.send('HeapProfiler.collectGarbage')
        except Exception: pass
    await pg.wait_for_timeout(300); return round((await metrics(c))['JSHeapUsedSize']/1e6, 2)
BOT = """(function(){ if (window.__bot) clearInterval(window.__bot); window.__bot=setInterval(function(){ try{ var H=FFF_HH.cur(); if(!H||H.st()!=='play')return; var G=H.G; if(G.phase()!=='fight')return; var pe=G._pe(),P=pe[0],E=pe[1]; P.hp=P.max; E.hp=E.max; if(window.__full){P.meter=100;E.meter=100;}
  var d=Math.abs(E.x-P.x), fw=P.face>0?'r':'l'; G.in.l=G.in.r=false; if(d>60) G.in[fw]=true; if(Math.random()<0.35) G.press('a'); if(window.__full&&Math.random()<0.3){G.press('sp');} else if(Math.random()<0.06){G.press('sp'); setTimeout(function(){G.release('sp')},Math.random()<0.5?80:500);} if(Math.random()<0.03) G.swipeUp(0); }catch(e){} },120); return 1})()"""
async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []; sv = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
        args = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required']
        b = await p.chromium.launch(args=args); ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        import os; html = body(os.path.join(ROOT, 'index.html'))
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await pg.route('**/index.html', rt); await pg.goto(f'http://127.0.0.1:{port}/index.html', timeout=120000); await pg.wait_for_timeout(2500)
        await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(sv)); await pg.reload(); await pg.wait_for_timeout(2500)
        await boot(pg, cont=True); await ev(pg, "clearRoam();W.spawnT=1e12;1"); await ev(pg, HUSH)
        hh = await ev(pg, "!!root.FFF_HH")
        if hh: await ev(pg, "SAVE.hh={own:1,tip:1};save();1")
        c = await ctx.new_cdp_session(pg); await c.send('Performance.enable'); await c.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        R = {'label': LABEL, 'hh': hh}
        H = [await heap(pg, c)]
        for cyc, full in enumerate([0, 1]):
            await ev(pg, "window.__full=%d;FFF_HH.play({foe:'%s',foeSt:2,me:'ryo',title:'VS CPU',onEnd:function(){}});1" % (full, ['goda','nails'][cyc])); await pg.wait_for_timeout(5500); await ev(pg, BOT)
            R['match' if not full else 'superfull'] = await window(pg, c, 10); print(LABEL, cyc, R['match' if not full else 'superfull'], flush=True)
            await ev(pg, "clearInterval(window.__bot);window.__bot=0;FFF_HH.cur().kill(true);phClose&&phClose();1"); await ev(pg, HUSH); await pg.wait_for_timeout(800); H.append(await heap(pg, c))
        R['heap_mb'] = H
        R['errs'] = errs[:5]; print('RESULT', json.dumps(R), flush=True); await b.close()
asyncio.run(main())
