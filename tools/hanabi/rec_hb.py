#!/workspace/pwenv/bin/python3
"""rec_hb.py OUTDIR [ryo|aoi] : deterministic 390x844 capture (virtual clock, 30 fps, rec.py's VCLK) of the Hanabi Shot (Ryo) / Senko Arc (Aoi) on a real
3-man Ch2 crew in the town, from PRE s before the tap until TAIL s after the battle screen is up. Env LV2=1 (Grand Finale), TIER=hi|lo, N (men, 3), ENEMY.
Writes OUTDIR/f%04d.png + log.json (frame times, hb2 events)."""
import asyncio, os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib_hb import *
OUT = sys.argv[2] if len(sys.argv) > 2 else sys.argv[1]
WHO = (sys.argv[3] if len(sys.argv) > 3 else 'ryo')
os.makedirs(OUT, exist_ok=True); FPS = 30.0; PRE = float(os.environ.get('PRE', '0.5')); TAIL = float(os.environ.get('TAIL', '0.7')); MAXS = float(os.environ.get('MAXS', '5'))
async def main():
    async with async_playwright() as p:
        srv = serve(m.PORT, os.environ['TREE']); errs = []
        inits = [VCLK, "window.FFF_TIER_FORCE='%s'" % os.environ.get('TIER', 'hi')]
        b, ctx, pg = await boot(p, errs, inits)
        st, crew = await setup(pg, WHO, os.environ.get('LV2') == '1', int(os.environ.get('N', '3')), os.environ.get('ENEMY', 'c2_boso'), int(os.environ.get('HX', '640')), int(os.environ.get('HY', '1700')))
        print('state', st, 'crew', crew, flush=True)
        pk = await ev(pg, PICK); print('pick', pk, flush=True)
        if '"none"' in pk: await pg.screenshot(path=OUT + '/nopick.png'); print('errs', errs[:5]); await b.close(); return
        await pg.evaluate("window.__vfreeze()"); dt = 1000.0 / FPS; n = 0; fired = None; on_at = None; frames = []
        while True:
            t = n / FPS
            if fired is None and t >= PRE: print('fire', await ev(pg, FIRE), flush=True); fired = n
            await pg.screenshot(path='%s/f%04d.png' % (OUT, n), timeout=60000); st = await ev(pg, "JSON.stringify({on:document.getElementById('game').classList.contains('on'),sw:!!document.getElementById('wswirl'),hf:(window.FFF_HB2||{}).f,pups:document.querySelectorAll('.hbpup').length,rb:(function(){var e=document.querySelector('[data-amb]');if(!e)return null;var b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom].map(Math.round);})(),pb:(function(){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;document.querySelectorAll('.hbpup').forEach(function(e){var b=e.getBoundingClientRect();x0=Math.min(x0,b.left);y0=Math.min(y0,b.top);x1=Math.max(x1,b.right);y1=Math.max(y1,b.bottom);});return x1>x0?[x0,y0,x1,y1].map(Math.round):null;})()})")
            frames.append([n, round(t, 3), json.loads(st)])
            if on_at is None and json.loads(st)['on']: on_at = n
            if (on_at is not None and n - on_at >= TAIL * FPS) or t > MAXS + PRE: break
            try: await asyncio.wait_for(pg.evaluate("window.__vadv(%f)" % dt), 60)
            except asyncio.TimeoutError:
                print('HANG at frame', n, flush=True); break
            n += 1
        lg = json.loads(await ev(pg, "JSON.stringify(window.__hb||[])"))
        json.dump({'fps': FPS, 'fired_frame': fired, 'battle_frame': on_at, 'frames': frames, 'events': lg, 'errors': errs}, open(OUT + '/log.json', 'w'), indent=1)
        print('frames', n + 1, 'fired', fired, 'battle_on', on_at, 'errors', errs[:5]); print('events', [e[1] for e in lg][:40])
        await b.close()
asyncio.run(main())
