#!/workspace/pwenv/bin/python3
"""v6568-int heat test: 4x CPU throttle, DPR 3, interleaved live (5a2a5ab) vs int, 2 runs each.
World scenes reuse the staffroom perf flow (Ch1 save, handheld quest done). usage: perf_int.py LIVE_DIR INT_DIR OUT_JSON"""
import asyncio, json, os, sys, time
from pathlib import Path
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *
from srv import serve
from playwright.async_api import async_playwright
LIVE, INT, OUTF = sys.argv[1], sys.argv[2], Path(sys.argv[3])
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
STATE = """(function(){ SAVE.ch1=0; SAVE.gouki=0; SAVE.ngp=0; SAVE.chapter=1; SAVE.int=null; SAVE.dgRf=null; SAVE.mb={mb_lib:1,mb_art:1,mb_cafe:1,mb_field:1}; SAVE.hh=%s; if(SAVE.dg) delete SAVE.dg.staff; save(); return 1; })()"""
HH = "{own:1,tip:1,key:1,ann:1,taught:1,beat:{sota:1},unl:{ryo:1},qs:{},bn:[],cheats:{},bp:{},named:{},gl:{}}"
SCENES = [
  ('school_walk', "if(W.inside)intExit(true);W.ryo.x=1980;W.ryo.y=2300;place(W.ryo,0);camera(true);1", [1980, 2050]),
  ('oncall_room', "if(W.inside)intExit(true);intGo('hstaff');1", [600, 500]),
  ('annex_hall', "if(W.inside)intExit(true);if(root.FFF_SR)FFF_SR.go('hall');else cafGo('line');1", [800, 450]),
  ('annex_office', "if(W.inside)intExit(true);if(root.FFF_SR)FFF_SR.go('office');else cafGo('line');1", [573, 560]),
  ('cafe_line', "if(W.inside)intExit(true);SAVE.dgRf={cafe:1};if(SAVE.dg&&SAVE.dg.cafe)SAVE.dg.cafe.rf={};cafGo('line');1", [573, 560]),
]
async def sample(pg, cdp, secs=6):
    await pg.evaluate(SAMPLER); m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}; t0 = time.time()
    await pg.wait_for_timeout(int(secs * 1000))
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}; wall = time.time() - t0
    await pg.evaluate("window.__run=false"); ft = (await pg.evaluate("window.__ft"))[2:]
    return dict(fps=round(1000 * len(ft) / max(1, sum(ft)), 1) if ft else 0, heat=round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1))
async def newpage3(p, port, root, errs, save):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    html = body(os.path.join(root, 'index.html'))
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(2500)
    await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(save))
    return b, ctx, pg
async def tree(p, port, root, tag):
    errs = []; b, ctx, pg = await newpage3(p, port, root, errs, SAVE0)
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await ev(pg, STATE % HH); await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await ev(pg, "clearRoam();var wc=document.getElementById('wchap'); if(wc) wc.remove();1"); await ev(pg, HUSH)
    cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    res = {}
    for key, js, to in SCENES:
        while os.getloadavg()[0] > 5: await asyncio.sleep(20)
        await ev(pg, HUSH); await ev(pg, js); await pg.wait_for_timeout(1800); await ev(pg, HUSH)
        if os.environ.get('PERF_PEACE'): await ev(pg, "W.cool=999;1")  # sun1-perf: no roamer notices / touch-fights during the sample (the walk, not a battle start)
        await ev(pg, "(function(){var p=findPath(W.ryo.x,W.ryo.y,%d,%d);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];return 1})()" % tuple(to))
        res[key] = await sample(pg, cdp, 6); res[key]['in'] = await ev(pg, "W.inside&&W.inside.id"); res[key]['foes'] = await ev(pg, "(W.dgF||[]).length"); res[key]['battle'] = await ev(pg, "!!(root.FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b)")
        if res[key]['battle']: await ev(pg, "try{var b=FFF_UI.ST.b;(b.grp||[]).forEach(function(s){if(s)s.hp=0});if(b.s[1])b.s[1].hp=0;b.winner=0;b.over=true;FFF_UI.endMatch()}catch(e){};1"); await pg.wait_for_timeout(2500); await ev(pg, HUSH)
        print(tag, key, res[key], flush=True)
    res['_errs'] = errs[:5]; await b.close(); return res
async def main():
    port = serve(INT); print('load', os.getloadavg(), flush=True); runs = []
    async with async_playwright() as p:
        for r in range(2):
            runs.append(('live', await tree(p, port, LIVE, 'live%d' % r))); runs.append(('int', await tree(p, port, INT, 'int%d' % r)))
    keys = [k for k, _, _ in SCENES]
    avg = lambda tag, k: {m: round(sum(x[k][m] for t, x in runs if t == tag) / 2, 1) for m in ('fps', 'heat')}
    L = {k: avg('live', k) for k in keys}; B = {k: avg('int', k) for k in keys}
    for k in keys: print('%-13s live %5.1f fps %5.1f heat | int %5.1f fps %5.1f heat | d heat %+5.1f' % (k, L[k]['fps'], L[k]['heat'], B[k]['fps'], B[k]['heat'], B[k]['heat'] - L[k]['heat']), flush=True)
    OUTF.write_text(json.dumps({'throttle': 4, 'dpr': 3, 'runs': runs, 'live': L, 'int': B, 'note': 'annex_* do not exist on live (live falls back to cafe line)'}, indent=2)); print('wrote', OUTF)
asyncio.run(main())
