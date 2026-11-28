#!/workspace/pwenv/bin/python3
"""v6568-rooms perf vs live, post-refill (side-quest) state.
usage: perf_rooms.py LIVE_TREE BRANCH_TREE OUT.json [reps]
"""
import asyncio, sys, json, os, time
A = sys.argv[1:]
LIVE, BR, OUT = __import__('pathlib').Path(A[0]), __import__('pathlib').Path(A[1]), A[2]
REPS = int(A[3]) if len(A) > 3 else 2
sys.argv = [sys.argv[0], str(BR), '52991']
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lockeramb/lib.py')).read())
SAMPLER = """()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"""
NEXT = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Next|Skip|Got it|Close|OK)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(b.length)b[0].click()}"""
STUB = "(function(){ if(!window.__fo) window.__fo=fight; fight=function(){ ev('test:fight'); }; return 1; })()"
FREE = "W.dgFight=null; W.dlg=false; W.busy=false; W.cool=0; W.libPend=null; W.pan=null; W.fading=false"
SETUP = """(function(){
  SAVE.mb=SAVE.mb||{}; SAVE.mb.mb_cafe=1; SAVE.mb.mb_field=1; save();
  dgMarkRefill('cafe'); dgMarkRefill('field');
  var C=cafS(); Object.keys(CAFG).forEach(function(k){C.e[k]=1;});
  var S=fldS(); S.e.entry=1; S.e.surprise=1; Object.keys(FLDG).forEach(function(k){S.e[k]=1;});
  save(); return 1;
})()"""
def walk(x0, y0, x1, y1):
    return "W.ryo.x=%d; W.ryo.y=%d; place(W.ryo,0); setTimeout(function(){ walkTo(%d,%d,true,false); },200)" % (x0, y0, x1, y1)
# same JS on live and branch; branch has more roamers after refill
# Same-room comparisons that work on live v6.5.66 and this branch.
# Live cafGo/fldGo into the GGD-89 expansion rooms throws (reading 'base'), so
# those rooms are measured on the branch only after the shared scenes.
SCENES = [
  ('line_room', "cafGo('line')"),
  ('kitchen_room', "cafGo('kitchen')"),
  ('dining_room', "cafGo('dining')"),
  ('line_walk', "cafGo('line'); " + walk(980, 500, 200, 500)),
  ('bay_room', "fldGo('bay')"),
  ('lockers_room', "fldGo('lockers')"),
  ('lockers_walk', "fldGo('lockers'); " + walk(200, 600, 950, 600)),
  ('track_room', "fldGo('track')"),
]
# branch-only (live cannot cafGo/fldGo here); fps/heat still reported
BRANCH_SCENES = [
  ('cooler_room', "cafGo('cooler')"),
  ('dish_room', "cafGo('dish')"),
  ('bakery_room', "cafGo('bakery')"),
  ('trainer_room', "fldGo('trainer')"),
  ('booth_room', "fldGo('booth')"),
]
def fps(ft):
    ft = ft[2:]; return round(1000 * len(ft) / sum(ft), 1) if ft else 0
def p5(ft):
    ft = sorted(ft[2:]); return round(1000 / ft[int(len(ft) * 0.95)], 1) if ft else 0
async def one(p, tree, port, thr, tag):
    global PORT, root
    root, PORT = tree, port; h = serve(tree, port)
    b, ctx, pg, errs = await boot(p); cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable')
    await ev(pg, CLR); await ev(pg, STUB)
    await ev(pg, "cafEnter(); 1"); await pg.wait_for_timeout(1500); await skipall(pg, 6); await ev(pg, CLR)
    await ev(pg, SETUP)
    if thr > 1: await cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
    res = {}
    scenes = SCENES + (BRANCH_SCENES if tag == 'branch' else [])
    for name, js in scenes:
        if name.startswith(('lockers', 'track', 'trainer', 'booth', 'bay')):
            if not await ev(pg, "!!fldRoom()"):
                await ev(pg, FREE + "; W.fading=false; fldEnter(); 1"); await pg.wait_for_timeout(1500); await skipall(pg, 6); await ev(pg, CLR + "; " + SETUP)
        await ev(pg, FREE + "; W.fading=false; " + js + "; 1")
        await pg.wait_for_timeout(800); await skipall(pg, 4)
        at0 = await ev(pg, "[(W.inside||{}).id, (W.dgF||[]).length]")
        if not at0 or not at0[0]:
            res[name] = {'fps': 0, 'p95fps': 0, 'heat': 0, 'heap_mb': 0, 'at': at0, 'skip': 'no-room'}
            continue
        await ev(pg, FREE + "; W.fading=false; 1")
        if 'walk' in name:
            parts = js.split('; ', 1)
            if len(parts) > 1: await ev(pg, "W.fading=false; " + parts[1] + "; 1")
        await pg.wait_for_timeout(700)
        m0 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; t0 = time.time()
        await pg.evaluate(SAMPLER); el = 0
        while el < 7000:
            await pg.evaluate(NEXT); await pg.wait_for_timeout(1000); el += 1000
        ft = await pg.evaluate("()=>{window.__run=false;return window.__ft}")
        m1 = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}; wall = time.time() - t0
        info = await ev(pg, "[(W.inside||{}).id, (W.dgF||[]).length]")
        res[name] = {'fps': fps(ft), 'p95fps': p5(ft), 'heat': round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1), 'heap_mb': round(m1['JSHeapUsedSize'] / 1e6, 1), 'at': info}
    res['errs'] = errs; await b.close(); h.shutdown(); return res
async def main():
    out = []
    async with async_playwright() as p:
        for thr in ([int(x) for x in os.environ['THR'].split(',')] if os.environ.get('THR') else (1, 4)):
            for rep in range(REPS):
                for i, (tag, tree) in enumerate((('live', LIVE), ('branch', BR)) if rep % 2 == 0 else (('branch', BR), ('live', LIVE))):
                    while os.getloadavg()[0] > 6: time.sleep(15)
                    r = await one(p, tree, 52991 + i + 2 * rep + 10 * thr, thr, tag)
                    out.append({'tag': tag, 'thr': thr, 'rep': rep, **r}); print(json.dumps(out[-1]), flush=True)
                    json.dump(out, open(OUT, 'w'), indent=1)
asyncio.run(main())
