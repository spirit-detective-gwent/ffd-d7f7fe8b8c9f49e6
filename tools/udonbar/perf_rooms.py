"""fps and heat at 1x and 4x CPU for the udon shop, Izakaya Tanuki, and the town street outside the udon shop.
usage: perf_rooms.py LIVE_TREE BRANCH_TREE [OUT.json] [reps]
Waits while load average is above 6. Interleaves live and branch. Reports fps and heat only."""
import asyncio, sys, os, json, time, socket
sys.path.insert(0, os.path.dirname(__file__))
from ublib import *
LIVE, BR = Path(sys.argv[1]), Path(sys.argv[2])
OUT = sys.argv[3] if len(sys.argv) > 3 else '/tmp/ub_perf.json'
REPS = int(sys.argv[4]) if len(sys.argv) > 4 else 2
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"
ROOMS = [
    ('udon', 'udon', 640, 470),
    ('izak', 'izak', 640, 560),
    ('town_udon', 'town', 950, 3352),
]
SEALS = "(function(){var st=c2S();st.e.seal_sento=1;st.e.seal_depot=1;try{c2QSync();save()}catch(e){}return 1})()"
def fps(ft):
    ft = ft[2:]
    return round(1000 * len(ft) / sum(ft), 1) if ft else 0
async def sample(pg, cdp, secs=7):
    await pg.evaluate(SAMPLER)
    m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    t0 = time.time()
    await pg.wait_for_timeout(int(secs * 1000))
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    wall = time.time() - t0
    ft = await pg.evaluate("()=>{window.__run=false;return window.__ft}")
    heat = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1)
    return {'fps': fps(ft), 'heat': heat}
async def one(p, tree, thr):
    index, port = serve(str(tree / 'index.html'))
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--disable-dev-shm-usage'])
    g = G(index, port)
    await g.start(b, dsf=2)
    await g.ev(SEALS)
    try:
        await g.ev("try{AU&&AU.mute&&AU.mute()}catch(e){}")
    except Exception:
        pass
    cdp = await g.ctx.new_cdp_session(g.pg)
    await cdp.send('Performance.enable')
    if thr > 1:
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
    res = {}
    for name, room, x, y in ROOMS:
        await g.go(room, x, y)
        await g.ev(HUSH)
        await g.ev("W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.scr=0;W.path=[];W.fading=false")
        await g.wait(800)
        res[name] = await sample(g.pg, cdp, 7)
        res[name]['room'] = await g.ev("c2Room()")
        print('  ', name, res[name], flush=True)
    await g.ctx.close(); await b.close()
    return res
async def main():
    out = []
    async with async_playwright() as p:
        for thr in (1, 4):
            for rep in range(REPS):
                order = (('live', LIVE), ('branch', BR)) if rep % 2 == 0 else (('branch', BR), ('live', LIVE))
                for tag, tree in order:
                    while os.getloadavg()[0] > 6:
                        print('wait load', os.getloadavg()[0], flush=True); time.sleep(15)
                    print(f'--- thr={thr} rep={rep} {tag} load={os.getloadavg()[0]:.2f}', flush=True)
                    r = await one(p, tree, thr)
                    row = {'tag': tag, 'thr': thr, 'rep': rep, **r}
                    out.append(row)
                    json.dump(out, open(OUT, 'w'), indent=1)
    print('\nSUMMARY (mean fps / mean heat)', flush=True)
    for thr in (1, 4):
        for name, *_ in ROOMS:
            row = {}
            for tag in ('live', 'branch'):
                xs = [o[name] for o in out if o['tag'] == tag and o['thr'] == thr]
                row[tag] = (round(sum(x['fps'] for x in xs) / len(xs), 1), round(sum(x['heat'] for x in xs) / len(xs), 1))
            df = round(row['branch'][0] - row['live'][0], 1)
            dh = round(row['branch'][1] - row['live'][1], 1)
            print('  %dx %-10s live fps/heat %s  branch %s  d_fps %+0.1f  d_heat %+0.1f' % (thr, name, row['live'], row['branch'], df, dh), flush=True)
    print('PERF DONE')
asyncio.run(main())
