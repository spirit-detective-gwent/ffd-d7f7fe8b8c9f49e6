#!/workspace/pwenv/bin/python3
"""Review stills for GGD-138 -> /workspace/fff-testenv/out/v6568/review_stealth/
before/after each takeover street, the four poses, a behind-ambush, Flip's tip, a smoking crew lean.
"""
import asyncio, os, shutil, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parents[0] / 'hotelpull'))
import sk, chain
OUT = Path('/workspace/fff-testenv/out/v6568/review_stealth'); OUT.mkdir(parents=True, exist_ok=True)
SRC = Path('/workspace/fff-testenv/out/v6568/stealth_shots')
STREETS = ['look', 'west', 'west2', 'cold', 'paint', 'waga', 'waga2']
# camera: stand just south of the group's midpoint so Ryo is on the sidewalk, posts fill the frame
CAM = {
    'look': (960, 3480), 'west': (1790, 2280), 'west2': (1790, 2520),
    'cold': (1890, 1120), 'paint': (340, 1340), 'waga': (2580, 3320), 'waga2': (2580, 3180),
    'taken': (1790, 2380), 'door': (360, 1120),
}
HIDE = """(function(){ document.querySelectorAll('.wtag, .qspin, #phbar, #toast').forEach(function(e){ e.style.visibility='hidden' }); try{ if(typeof phClose==='function') phClose(); }catch(e){} return 1 })()"""
async def place(g, key):
    x, y = CAM[key]
    await g.ev("W.path=[];W.ryo.x=%d;W.ryo.y=%d;if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;}place(W.ryo,0);try{camera(true)}catch(e){};1" % (x, y, x - 40, y + 20))
    await g.wait(700); await g.ev(HIDE); await g.wait(200)
async def clip_post(g, key, name, w=140, h=180):
    P = [p for p in await chain.posts(g) if p['k'] == key][0]
    sx, sy = await sk.scr(g, P['x'], P['y'] - 20)
    # css px clip, pad around the sprite
    x = max(0, sx - w / 2); y = max(0, sy - h * 0.62)
    if x + w > 390: x = 390 - w
    if y + h > 844: y = 844 - h
    await g.clip(name, x, y, w, h)
    p = g.out / f'{name}.png'
    dst = OUT / f'{name}.png'
    if p.exists() and p.resolve() != dst.resolve(): shutil.copy(p, dst)
    return P
async def main():
    skip = '--skip-streets' in sys.argv
    # 1. before stills already taken against live stacked columns
    for k in STREETS:
        src = SRC / f'before_{k}.png'
        if src.exists(): shutil.copy(src, OUT / f'before_{k}.png'); print('copied', src.name)
    os.environ['SK_DSF'] = '2'
    async with sk.G(out=str(OUT)) as g:
        # 2. after each street
        for i, k in enumerate([] if skip else STREETS):
            if i: await g.pg.reload(); await g.wait(2000)
            await sk.boot(g, k); await place(g, k)
            await g.shot('after_' + k, hush=False); print('after', k)
        # 3. four poses (DSF 2 clips; tighter crops)
        await g.pg.reload(); await g.wait(2000); await sk.boot(g, 'west'); await chain.freeze(g)
        await place(g, 'west')
        await clip_post(g, 'nq_w1_0', 'pose_phone', 150, 200)
        await clip_post(g, 'nq_w1_1', 'pose_smoke', 150, 200)
        await g.pg.reload(); await g.wait(2000); await sk.boot(g, 'west2'); await chain.freeze(g)
        await place(g, 'west2')
        await clip_post(g, 'nq_w2_0', 'pose_snack', 150, 200)
        await clip_post(g, 'nq_w2_2', 'pose_music', 150, 200)
        # 4. behind ambush on the Coin Laundry smoker
        await g.pg.reload(); await g.wait(2000); await sk.boot(g, 'west'); await g.ev(sk.LIVE)
        await g.ev("window.__ctxs.length=0;1"); await chain.freeze(g)
        # stand behind, tap, grab the opener (ambOn) before the battle UI
        p = [q for q in await chain.posts(g) if q['k'] == 'nq_w1_1'][0]
        import math
        bx, by = p['x'] - math.cos(p['a']) * 58, p['y'] - math.sin(p['a']) * 58
        await g.ev("W.path=[];W.ryo.x=%f;W.ryo.y=%f;place(W.ryo,0);camera(true);1" % (bx, by)); await g.wait(400)
        await g.ev("ambTap({x:%d, y:%d})" % (p['x'], p['y'] - 26))
        for i in range(20):
            await g.wait(120)
            if await g.ev("!!W.ambOn"): break
        await g.ev(HIDE); await g.shot('ambush_back', hush=False)
        print('ambush', await g.ev("window.__ctxs.map(function(c){return {ks:c.ctx.dgks, amb:c.ctx.amb}})"))
        # 5. Flip's tip (force the lead lines, advance to the catch-them-from-behind beat)
        await g.pg.reload(); await g.wait(2000); await sk.boot(g, 'look', at=(600, 3350))
        await g.ev("""(function(){ try{ if(typeof phClose==='function') phClose(); }catch(e){}
          var lines = [['n13flip', 'Rookies. Before you go.'], ['n13flip', 'Nails doesn\\u2019t do loud. That\\u2019s how we work.'],
                       ['n13flip', 'Catch them from behind. Drop them one at a time. Be gone before the next one turns around.'],
                       ['aoi', 'Like he did with Sabu.']];
          try { scene(null, lines); } catch(e1) { try { comment(lines); } catch(e2) {} }
          return 1; })()""")
        await g.wait(600)
        # click Next twice so the tip line is on screen
        for i in range(2):
            c = await g.pg.evaluate("()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Next|Skip|Continue)/.test((e.textContent||'').trim())&&e.offsetParent);if(!b[0])return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
            if c: await g.pg.touchscreen.tap(*c); await g.wait(400)
        await g.shot('flip_tip', hush=False)
        txt = await g.ev("((document.querySelector('#talk .line, #dlg .line, .dlg .line, #say, .sayb, #bubble')||{}).textContent)||Array.from(document.querySelectorAll('p, .line, .dlg')).slice(0,8).map(function(e){return (e.textContent||'').trim()}).filter(Boolean)")
        print('tip text', txt)
        # 6. smoking crew lean on a taken west street
        await g.pg.reload(); await g.wait(2000); await sk.boot(g, 'taken', at=(1790, 2260)); await g.wait(1200)
        xy = await g.ev("""(function(){ var Q=FFF_QS, hit=null; Object.keys(Q.NP||{}).forEach(function(z){ (Q.NP[z]||[]).forEach(function(s){ if(s.skSmoke && !hit) hit=[Math.round(s.x), Math.round(s.y), z]; }); }); return hit; })()""")
        print('crew smoke at', xy)
        if xy:
            await g.ev("W.path=[];W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);camera(true);1" % (xy[0], xy[1] + 90)); await g.wait(600)
            await g.ev(HIDE)
            sx, sy = await sk.scr(g, xy[0], xy[1] - 16)
            x = max(0, sx - 80); y = max(0, sy - 120)
            await g.clip('crew_smoke', x, y, 160, 200)
            await g.shot('crew_smoke_street', hush=False)
        print('wrote', list(OUT.glob('*.png')))
        print('errs', g.errs[:5])
if __name__ == '__main__':
    asyncio.run(main())
