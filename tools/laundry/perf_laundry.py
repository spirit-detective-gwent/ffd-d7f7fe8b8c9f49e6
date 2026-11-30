#!/workspace/pwenv/bin/python3
"""4x CPU fps/heat: laundry interior, laundry shift, West Street walk; live 2e63b0c baseline (udon interior stands in for the room live does not have).
usage: perf_laundry.py   -> /workspace/fff-testenv/out/v6568/review_laundry/perf_4x.json"""
import asyncio, json, os, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h
LIVE = Path(os.environ.get('FFD_LIVE', '/tmp/fff_live_2e63b0c')).resolve()
FIX = Path(__file__).resolve().parents[2]
OUT = Path('/workspace/fff-testenv/out/v6568/review_laundry'); OUT.mkdir(parents=True, exist_ok=True)
SAMPLER = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"

async def sample(g, secs=6, during=None):
    cdp = g.cdp
    await g.pg.evaluate(SAMPLER)
    m0 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    if during: await during(secs)
    else: await g.wait(int(secs * 1000))
    m1 = {m['name']: m['value'] for m in (await cdp.send('Performance.getMetrics'))['metrics']}
    await g.pg.evaluate("window.__run=false")
    ft = (await g.pg.evaluate("window.__ft"))[3:]
    wall = m1['Timestamp'] - m0['Timestamp'] or 1
    return dict(fps=round(1000 * len(ft) / max(1, sum(ft)), 1) if ft else 0, heat=round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1), n=len(ft))

def wait_load():
    for _ in range(60):
        if os.getloadavg()[0] <= 6: return
        time.sleep(10)

async def build(tag, root):
    wait_load()
    h.INDEX = root / 'index.html'; res = {'load0': round(os.getloadavg()[0], 2)}
    async with h.Game(out=str(OUT / ('perf_' + tag)), path='balanced', throttle=4) as g:
        g.cdp = await g.ctx.new_cdp_session(g.pg); await g.cdp.send('Performance.enable')
        await g.boot()
        fix = await g.ev("!!window.FFF_LN")
        # interior
        if fix:
            await g.ev("FFF_LN.unlock('perf'); c2S().e.ln.b=3; 1")
            await g.go('laundry', 760, 600); await g.wait(1500)
            res['laundry_room'] = await sample(g, 6)
        await g.go('udon', 640, 600); await g.wait(1500)
        res['udon_room'] = await sample(g, 6)
        # minigame (fix) with two washers + one dryer running
        if fix:
            await g.go('laundry', 940, 470); await g.wait(800)
            await g.ev("""(function(){FFF_LN.seed=21; FFF_LN.start('shift'); var R=FFF_LN.run,S=R.S;
               S.sortO.items.forEach(function(i){R.flick(i.white?'L':'R')}); R.washer(0); R.choose(S.pick.o.soap); R.choose(S.pick.o.cyc); R.warp(4.5);
               if(S.sortO){S.sortO.items.forEach(function(i){R.flick(i.white?'L':'R')}); R.washer(1); if(S.pick){R.choose(S.pick.o.soap); R.choose(S.pick.o.cyc);}}
               R.warp(5); R.washer(0); return 1})()""")
            await g.wait(800)
            res['shift'] = await sample(g, 6)
            await g.ev("FFF_LN.run.quit(); 1"); await g.wait(300); await g.pg.click('#lnDone'); await g.wait(800); await g.hush()
        # West Street walk (real pathing, up and down the west side street)
        await g.go('town', 1790, 2560); await g.wait(1500)
        async def walk(secs):
            t0 = time.time(); k = 0
            while time.time() - t0 < secs:
                ty = 2120 if k % 2 == 0 else 2560; k += 1
                await g.pg.evaluate("(y)=>{var A=WORLD_API,W=A.W;W.dlg=false;W.cut=false;W.busy=false;W.paused=false;A.walkTo(1790,y,false,false)}", ty)
                await g.wait(2400)
        res['west_walk'] = await sample(g, 8, walk)
        res['errs'] = g.errs[:3]
    print(tag, json.dumps(res), flush=True)
    return res

async def main():
    live = await build('live', LIVE)
    fix = await build('fix', FIX)
    live2 = await build('live2', LIVE)
    fix2 = await build('fix2', FIX)
    def avg(a, b, k, f):
        xs = [r[k][f] for r in (a, b) if k in r]
        return round(sum(xs) / len(xs), 1) if xs else None
    table = {}
    rows = [('laundry interior (room gate 55+)', 'laundry_room', 'udon_room', 55), ('laundry shift minigame (58+)', 'shift', 'udon_room', 58), ('West Street walk (50+)', 'west_walk', 'west_walk', 50)]
    for name, kf, kl, gate in rows:
        fps_f, heat_f = avg(fix, fix2, kf, 'fps'), avg(fix, fix2, kf, 'heat'); fps_l, heat_l = avg(live, live2, kl, 'fps'), avg(live, live2, kl, 'heat')
        table[name] = dict(fix_fps=fps_f, fix_heat=heat_f, live_fps=fps_l, live_heat=heat_l, live_ref=kl, heat_d=round(heat_f - heat_l, 1), gate=gate, ok=(fps_f >= gate and heat_f - heat_l <= 5))
    table['fix udon (same room both builds)'] = dict(fix_fps=avg(fix, fix2, 'udon_room', 'fps'), fix_heat=avg(fix, fix2, 'udon_room', 'heat'), live_fps=avg(live, live2, 'udon_room', 'fps'), live_heat=avg(live, live2, 'udon_room', 'heat'))
    rep = dict(runs=dict(live=live, fix=fix, live2=live2, fix2=fix2), table=table, load=os.getloadavg())
    (OUT / 'perf_4x.json').write_text(json.dumps(rep, indent=2)); print(json.dumps(table, indent=2))

if __name__ == '__main__':
    asyncio.run(main())
