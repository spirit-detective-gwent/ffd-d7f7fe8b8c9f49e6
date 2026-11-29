"""Deterministic stills of the udon prep + slurp: the overlay's rAF is stepped by hand (1/60 s) so every mark is hit.
usage: shots_prep.py INDEX ITEM OUTDIR [botmode] [dsf]"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from ublib import *
STEP = """()=>{window.__q=[];window.__ts=0;window.requestAnimationFrame=function(cb){window.__q.push(cb);return window.__q.length};window.cancelAnimationFrame=function(){};
 window.__step=function(n){for(var i=0;i<n;i++){window.__ts+=1000/60;var q=window.__q;window.__q=[];q.forEach(function(cb){cb(window.__ts)})}};
 window.__until=function(c,max){var f=new Function('s','return !!(s&&('+c+'))');for(var i=0;i<max;i++){if(f(window.EATG.state()))return i;window.__step(1)}return -1}}"""
MARKS = [('boil_drop', "s.ph==='prep'&&s.pr.step===0&&s.pr.st>0.32"), ('boil_green', "s.ph==='prep'&&s.pr.step===0&&s.pr.mk>0.56"), ('boil_lift', "s.ph==='prep'&&s.pr.step===0&&s.pr.st>1.9&&s.pr.mk>0.58"),
         ('pour_start', "s.ph==='prep'&&s.pr.step===1&&s.pr.lvl>0.2"), ('pour_green', "s.ph==='prep'&&s.pr.step===1&&s.pr.lvl>0.8"), ('top_swing', "s.ph==='prep'&&s.pr.step===2&&s.pr.ti===0&&s.pr.tst>0.5"),
         ('top_second', "s.ph==='prep'&&s.pr.step===2&&s.pr.ti===1&&s.pr.tst>0.3"), ('top_third', "s.ph==='prep'&&s.pr.step===2&&s.pr.ti===2&&s.pr.tst>0.5"),
         ('done', "s.ph==='prep'&&s.pr.fin>0.6"), ('slurp_a', "s.ph==='play'&&s.pt>1.6"), ('slurp_b', "s.ph==='play'&&s.pt>4.5"), ('result', "s.ph==='result'&&s.rt>3")]
async def main():
    index, item, out = sys.argv[1], sys.argv[2], sys.argv[3]; mode = sys.argv[4] if len(sys.argv) > 4 else 'win'; dsf = float(sys.argv[5]) if len(sys.argv) > 5 else 2
    os.makedirs(out, exist_ok=True); index, port = serve(index)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader'])
        pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=dsf)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(f'http://127.0.0.1:{port}/index.html', wait_until='load', timeout=180000)
        await pg.wait_for_function('!!(window.EATG && window.EATG.open)', timeout=120000)
        await pg.evaluate(STEP)
        await pg.evaluate("(o)=>window.EATG.open(o)", {'item': item, 'who': 'ryo', 'seed': 5, 'bot': mode, 'hp0': 20, 'maxhp': 55, 'spmax': 40})
        await pg.wait_for_timeout(1500)  # portraits decode (real time), then we drive the frames
        for name, cond in MARKS:
            n = await pg.evaluate("(a)=>window.__until(a[0],a[1])", [cond, 3000])
            if n < 0: print('skip', name); continue
            await pg.screenshot(path=f'{out}/{item}_{name}.png'); st = await pg.evaluate('window.EATG.state()')
            print(name, st['ph'], st.get('pr') and {k: st['pr'][k] for k in ('step', 'pts', 'grade', 'bonus')})
        print('errors', errs[:3]); await b.close()
asyncio.run(main())
