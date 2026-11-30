#!/workspace/pwenv/bin/python3
"""Fix the weak review stills: Flip's full tip, a real behind-ambush, tighter pose crops, a visible crew smoke."""
import asyncio, math, os, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parents[0] / 'hotelpull'))
import sk, chain
OUT = Path('/workspace/fff-testenv/out/v6568/review_stealth')
os.environ['SK_DSF'] = '2'
CLEAR = """(function(){ try{ if(typeof phClose==='function') phClose(); }catch(e){}
  var b=document.getElementById('wcomment'); if(b){ b.classList.remove('on','go'); b.innerHTML=''; }
  document.querySelectorAll('.wtag, .qspin').forEach(function(e){ e.style.visibility='hidden' });
  return 1; })()"""
async def clip_at(g, gx, gy, name, w=160, h=200, dy=-24):
    sx, sy = await sk.scr(g, gx, gy + dy)
    x = max(0, min(390 - w, sx - w / 2)); y = max(0, min(844 - h, sy - h * 0.62))
    await g.clip(name, x, y, w, h)
async def main():
    async with sk.G(out=str(OUT)) as g:
        # --- Flip: one line, the actual tip ---
        await sk.boot(g, 'look', at=(600, 3350)); await g.ev(CLEAR); await g.wait(400)
        await g.ev("""(function(){ try{ scene(null, [['n13flip', 'Catch them from behind. Drop them one at a time. Be gone before the next one turns around.']]); }catch(e){} return 1; })()""")
        await g.wait(800); await g.shot('flip_tip', hush=False)
        txt = await g.ev("((document.querySelector('#talk .line, .dlg .line, #wscene, .say')||{}).textContent)||Array.from(document.querySelectorAll('#talk, #dlg, .dlg, p')).map(function(e){return (e.textContent||'').trim()}).filter(function(t){return /behind|Nails|Flip/.test(t)}).slice(0,4)")
        print('tip', txt)

        # --- Ambush: close any hint, sneak the Coin Laundry smoker from the north ---
        await g.pg.reload(); await g.wait(2000)
        await sk.boot(g, 'west'); await g.ev(sk.LIVE); await chain.freeze(g); await g.ev(CLEAR); await g.wait(500)
        await g.ev("window.__ctxs.length=0;window.__evs.length=0;1")
        ok = await chain.sneak(g, 'nq_w1_1')
        print('sneak', ok, await g.ev("window.__ctxs.map(function(c){return {ks:c.ctx.dgks, amb:c.ctx.amb}})"), await g.ev("window.__evs.filter(function(e){return /sk:back|amb2:strike/.test(e)}).slice(0,8)"))
        # if the battle UI already ate the opener, that's ok — still grab a frame; if not yet, wait for ambOn
        for i in range(12):
            st = await g.ev("[!!W.ambOn, document.getElementById('game')&&document.getElementById('game').classList.contains('on')]")
            if st[0] or st[1]: break
            await g.wait(120)
        await g.ev(CLEAR); await g.shot('ambush_back', hush=False)

        # --- Poses: stand close, clip tight ---
        # phone facing west (front/side of the hand + glow): hotel nq_c0_1
        await g.pg.reload(); await g.wait(2000)
        await sk.boot(g, 'cold'); await chain.freeze(g); await g.ev(CLEAR)
        p = [q for q in await chain.posts(g) if q['k'] == 'nq_c0_1'][0]
        await g.ev("W.ryo.x=%d;W.ryo.y=%d;if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;}place(W.ryo,0);camera(true);1" % (p['x'] + 80, p['y'] + 10, p['x'] + 100, p['y'] + 40))
        await g.wait(600); await clip_at(g, p['x'], p['y'], 'pose_phone', 150, 200)

        # smoke already good at front; retake tighter on nq_w1_1
        await g.pg.reload(); await g.wait(2000)
        await sk.boot(g, 'west'); await chain.freeze(g); await g.ev(CLEAR)
        p = [q for q in await chain.posts(g) if q['k'] == 'nq_w1_1'][0]
        await g.ev("W.ryo.x=%d;W.ryo.y=%d;if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;}place(W.ryo,0);camera(true);1" % (p['x'] + 70, p['y'] + 10, p['x'] + 90, p['y'] + 50))
        await g.wait(700); await clip_at(g, p['x'], p['y'], 'pose_smoke', 150, 200)

        # snack: front of nq_w2_0
        await g.pg.reload(); await g.wait(2000)
        await sk.boot(g, 'west2'); await chain.freeze(g); await g.ev(CLEAR)
        p = [q for q in await chain.posts(g) if q['k'] == 'nq_w2_0'][0]
        await g.ev("W.ryo.x=%d;W.ryo.y=%d;if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;}place(W.ryo,0);camera(true);1" % (p['x'] + 70, p['y'] + 20, p['x'] + 90, p['y'] + 50))
        await g.wait(700); await clip_at(g, p['x'], p['y'], 'pose_snack', 150, 200)

        # music: already readable; tighter clip of nq_p1_0 (W, earbuds were clear in earlier z_mus)
        await g.pg.reload(); await g.wait(2000)
        await sk.boot(g, 'paint'); await chain.freeze(g); await g.ev(CLEAR)
        p = [q for q in await chain.posts(g) if q['k'] == 'nq_p1_0'][0]
        await g.ev("W.ryo.x=%d;W.ryo.y=%d;if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;}place(W.ryo,0);camera(true);1" % (p['x'] + 80, p['y'] + 10, p['x'] + 110, p['y'] + 40))
        await g.wait(700); await clip_at(g, p['x'], p['y'], 'pose_music', 150, 200)

        # --- crew smoke: stand in the street, east of the west-wall lean ---
        await g.pg.reload(); await g.wait(2000)
        await sk.boot(g, 'taken', at=(1790, 2260)); await g.wait(1200); await g.ev(CLEAR)
        xy = await g.ev("""(function(){ var Q=FFF_QS, hit=null; Object.keys(Q.NP||{}).forEach(function(z){ (Q.NP[z]||[]).forEach(function(s){ if(s.skSmoke && !hit) hit=[Math.round(s.x), Math.round(s.y), z, s.qsPose||s.pose||'']; }); }); return hit; })()""")
        print('crew', xy)
        if xy:
            await g.ev("W.path=[];W.ryo.x=%d;W.ryo.y=%d;if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;}place(W.ryo,0);camera(true);1" % (xy[0] + 90, xy[1] + 20, xy[0] + 120, xy[1] + 50))
            await g.wait(800); await g.ev(CLEAR)
            await clip_at(g, xy[0], xy[1], 'crew_smoke', 170, 210)
            await g.shot('crew_smoke_street', hush=False)
        print('errs', g.errs[:4])
asyncio.run(main())
