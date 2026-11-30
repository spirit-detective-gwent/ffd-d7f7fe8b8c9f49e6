#!/workspace/pwenv/bin/python3
"""One last pass: crew ember lit, mid-strike ambush frame."""
import asyncio, math, os, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'hotelpull'))
import sk, chain
OUT = Path('/workspace/fff-testenv/out/v6568/review_stealth')
os.environ['SK_DSF'] = '3'  # a bit sharper for the close crops
CLEAR = """(function(){ try{ if(typeof phClose==='function') phClose(); }catch(e){}
  var b=document.getElementById('wcomment'); if(b){ b.classList.remove('on','go'); b.innerHTML=''; }
  document.querySelectorAll('.wtag, .qspin').forEach(function(e){ e.style.visibility='hidden' }); return 1; })()"""
async def clip_at(g, gx, gy, name, w=180, h=220, dy=-20):
    sx, sy = await sk.scr(g, gx, gy + dy)
    x = max(0, min(390 - w, sx - w / 2)); y = max(0, min(844 - h, sy - h * 0.65))
    await g.clip(name, x, y, w, h)
async def main():
    async with sk.G(out=str(OUT)) as g:
        # crew smoke at the sento door lean, wait until the ember is lit
        await sk.boot(g, 'taken', at=(360, 980)); await g.wait(1200); await g.ev(CLEAR)
        xy = await g.ev("""(function(){ var s=(FFF_QS.NP&&FFF_QS.NP.door||[]).filter(function(o){return o.skSmoke})[0];
          return s ? [Math.round(s.x), Math.round(s.y), !!(s.el&&s.el.querySelector('.skemb')), s.loop&&s.loop.sh] : null; })()""")
        print('door', xy)
        if xy:
            await g.ev("W.path=[];W.ryo.x=%d;W.ryo.y=%d;if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;}place(W.ryo,0);camera(true);1" % (xy[0]-70, xy[1]+40, xy[0]-100, xy[1]+70))
            await g.wait(500); await g.ev(CLEAR)
            lit = False
            for i in range(40):
                on = await g.ev("(function(){ var e=document.querySelector('.skemb.on'); return !!(e && e.parentNode); })()")
                if on: lit = True; break
                await g.wait(200)
            print('ember', lit)
            await clip_at(g, xy[0], xy[1], 'crew_smoke', 180, 230)
            await g.shot('crew_smoke_street', hush=False)

        # ambush: shot mid-opener (after strike starts, before the battle UI)
        await g.pg.reload(); await g.wait(2000)
        await sk.boot(g, 'west'); await g.ev(sk.LIVE); await chain.freeze(g); await g.ev(CLEAR); await g.wait(400)
        p = [q for q in await chain.posts(g) if q['k']=='nq_w1_1'][0]
        bx, by = p['x'] - math.cos(p['a'])*58, p['y'] - math.sin(p['a'])*58
        await g.ev("W.path=[];W.ryo.x=%f;W.ryo.y=%f;place(W.ryo,0);camera(true);1" % (bx, by)); await g.wait(400)
        await g.ev("ambTap({x:%d,y:%d})" % (p['x'], p['y']-26))
        # wait until the strike is actually on, then grab two frames 200ms apart and keep the later one as ambush_back
        for i in range(30):
            evs = await g.ev("window.__evs.filter(function(e){return /amb2:(strike|impact|sting)/.test(e)})")
            if evs:
                await g.wait(180); await g.shot('ambush_back', hush=False)
                print('ambush evs', evs); break
            if await g.ev("document.getElementById('game')&&document.getElementById('game').classList.contains('on')"):
                await g.shot('ambush_fight', hush=False); print('fell to fight UI'); break
            await g.wait(80)
        print('errs', g.errs[:3])
asyncio.run(main())
