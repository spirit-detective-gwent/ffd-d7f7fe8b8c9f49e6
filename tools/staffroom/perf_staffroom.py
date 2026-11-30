"""v6568-staffroom perf: fps + heat (CDP TaskDuration % of wall) at 4x CPU throttle, branch vs live 5a2a5ab, same scenes.
usage: perf_staffroom.py [LIVE_INDEX_DIR] -> /workspace/fff-testenv/out/v6568/review_staffroom/perf_4x.json"""
import asyncio, json, os, sys, time
from pathlib import Path
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *
from srv import serve
from playwright.async_api import async_playwright
W = str(Path(__file__).resolve().parents[2]); LIVE = sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/staffroom_tests/live_5a2a5ab'
OUT = Path('/workspace/fff-testenv/out/v6568/review_staffroom'); SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
STATE = """(function(){ SAVE.ch1=0; SAVE.gouki=0; SAVE.ngp=0; SAVE.chapter=1; SAVE.int=null; SAVE.dgRf=null; SAVE.mb={mb_lib:1,mb_art:1,mb_cafe:1,mb_field:1}; SAVE.hh=%s; if(SAVE.dg) delete SAVE.dg.staff; save(); return 1; })()"""
# (key, setup js, walk target)
SCENES = [
  ('staffwalk', "if(W.inside)intExit(true);W.ryo.x=1980;W.ryo.y=2300;place(W.ryo,0);camera(true);1", [1980, 2050]),
  ('oncall', "if(W.inside)intExit(true);intGo('hstaff');1", [600, 500]),
  ('class1a', "if(W.inside)intExit(true);intGo('c1a');1", [480, 300]),
  ('dg_room', "if(W.inside)intExit(true);(root.FFF_SR?FFF_SR.go('office'):cafGo('line'));1", [573, 560]),
]
async def sample(pg, cdp, secs=6):
    await pg.evaluate(SAMPLER); m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}; t0 = time.time()
    await pg.wait_for_timeout(int(secs * 1000))
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}; wall = time.time() - t0
    await pg.evaluate("window.__run=false"); ft = (await pg.evaluate("window.__ft"))[2:]
    return dict(fps=round(1000 * len(ft) / max(1, sum(ft)), 1) if ft else 0, heat=round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1))
SCENES2 = [
  ('staffwalk', SCENES[0][1], SCENES[0][2]),
  ('cafe_line_refill', "if(W.inside)intExit(true);SAVE.dgRf={cafe:1};if(SAVE.dg&&SAVE.dg.cafe)SAVE.dg.cafe.rf={};cafGo('line');1", [573, 560]),
  ('annex_office', "if(W.inside)intExit(true);if(root.FFF_SR)FFF_SR.go('office');1", [573, 560]),
  ('annex_hall', "if(W.inside)intExit(true);if(root.FFF_SR)FFF_SR.go('hall');1", [800, 450]),
]
async def tree(p, port, root, tag, hh):
    errs = []; b, ctx, pg = await newpage(p, port, root, errs, save=SAVE0)
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await ev(pg, STATE % hh); await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await ev(pg, "clearRoam();var wc=document.getElementById('wchap'); if(wc) wc.remove();1"); await ev(pg, HUSH)
    cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable'); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
    res = {}
    for key, js, to in (SCENES2 if os.environ.get('PASS') == '2' else SCENES):
        while os.getloadavg()[0] > 5: await asyncio.sleep(20)
        await ev(pg, HUSH); await ev(pg, js); await pg.wait_for_timeout(1800); await ev(pg, HUSH)
        await ev(pg, "(function(){var p=findPath(W.ryo.x,W.ryo.y,%d,%d);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];return 1})()" % tuple(to))
        res[key] = await sample(pg, cdp, 6); res[key]['in'] = await ev(pg, "W.inside&&W.inside.id"); res[key]['foes'] = await ev(pg, "(W.dgF||[]).length")
        print(tag, key, res[key], flush=True)
    await b.close(); return res
async def main():
    port = serve(W); print('load', os.getloadavg(), flush=True)
    HH = "{own:1,tip:1,key:1,ann:1,taught:1,beat:{sota:1},unl:{ryo:1},qs:{},bn:[],cheats:{},bp:{},named:{},gl:{}}"
    async with async_playwright() as p:
        if os.environ.get('PASS') == '2':
            runs = []
            for r in range(2):
                runs.append(('live', await tree(p, port, LIVE, 'live%d' % r, HH))); runs.append(('branch', await tree(p, port, W, 'branch%d' % r, HH)))
            avg = lambda tag, k: {m: round(sum(x[k][m] for t, x in runs if t == tag) / 2, 1) for m in ('fps', 'heat')}
            L = {k: avg('live', k) for k in runs[0][1]}; B = {k: avg('branch', k) for k in runs[1][1]}
            out = {'throttle': 4, 'pass': 2, 'runs': runs, 'live': L, 'branch': B, 'note': 'mean of 2 interleaved runs; annex_* do not exist on live (live numbers there = outdoor fallback, ignore)'}
            for k in L: print('%-17s live %5.1f fps %5.1f heat | branch %5.1f fps %5.1f heat | d heat %+5.1f' % (k, L[k]['fps'], L[k]['heat'], B[k]['fps'], B[k]['heat'], B[k]['heat'] - L[k]['heat']), flush=True)
            (OUT / 'perf_4x_pass2.json').write_text(json.dumps(out, indent=2)); print('wrote', OUT / 'perf_4x_pass2.json'); return
        L = await tree(p, port, LIVE, 'live', HH); B = await tree(p, port, W, 'branch', HH)
    out = {'throttle': 4, 'live': L, 'branch': B, 'note': 'dg_room: live = Cafeteria Serving Line (existing Ch1 roamer room), branch = annex Faculty Office'}
    for k in L: print('%-10s live %5.1f fps %5.1f heat | branch %5.1f fps %5.1f heat | d heat %+5.1f' % (k, L[k]['fps'], L[k]['heat'], B[k]['fps'], B[k]['heat'], B[k]['heat'] - L[k]['heat']), flush=True)
    (OUT / 'perf_4x.json').write_text(json.dumps(out, indent=2)); print('wrote', OUT / 'perf_4x.json')
asyncio.run(main())
