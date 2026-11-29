"""t777u: after the lookout-corner banner the udon shop is enterable within ~1.5 s (was ~12.5 s of forced beat on 2e63b0c); the hand-off still happens.
usage: test_udon_gap.py [index.html]"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(__file__))
from ublib import *
SAMPLER = """(function(){var t0=performance.now();window.__T={};window.__t0=t0;var e0=ev;ev=function(k){try{if(/^world:nq:(udon|sting)/.test(k)&&window.__T[k]==null)window.__T[k]=Math.round(performance.now()-t0)}catch(e){}return e0.apply(this,arguments)};return 1})()"""
FREE = "(!W.cut&&!W.dlg&&!(W.scr|0)&&!W.fading&&!document.getElementById('nqsting'))"
async def fresh(b, index, port):
    g = G(index, port); await g.start(b)
    await g.ev("(function(){var st=c2S();st.e=st.e||{};st.e.run_fac='arc';st.e.n13='look';st.e.nq={};st.e.n13corner='bat';try{c2QSync();save()}catch(e){}})()")
    await g.ev("(function(){c2Go('town',[950,3300,0]);try{c2Pop()}catch(e){}W.ryo.x=1000;W.ryo.y=3250;place(W.ryo,0);W.aoi.x=960;W.aoi.y=3280;place(W.aoi,0);camera(true)})()"); await g.wait(1500); await g.ev(HUSH)
    await g.ev(SAMPLER)
    await g.ev("(W.dgF||[]).forEach(function(f){if(f.s&&f.s.el)f.s.el.remove()});W.dgF=[];W.dgFight=null;FFF_13U.lookFin();W.dgFight=null")
    return g
async def until(g, js, ms):
    t = 0
    while t < ms:
        if await g.ev(js): return t
        await g.wait(100); t += 100
    return -1
async def main():
    index = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'index.html')
    index, port = serve(index)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader'])
        # A: stay in town. free fast, can walk, hand-off still runs (after the grace) and finishes
        g = await fresh(b, index, port)
        t = await until(g, "window.__T['world:nq:udon:free']!=null", 5000); T = await g.ev("window.__T")
        chk(f"control is back {T.get('world:nq:udon:free')} ms after the banner (limit 2500; 2e63b0c: ~12500 with instant taps)", t >= 0 and T['world:nq:udon:free'] <= 2500, T)
        chk('the shop is open for entry at that moment (roomOpen) and the player is free', await g.ev("FFF_NQ.roomOpen('udon')&&" + FREE) and await g.ev("W.dgFight==null") )
        x0 = await g.ev("W.ryo.x"); await g.pg.keyboard.down('ArrowLeft'); await g.wait(700); await g.pg.keyboard.up('ArrowLeft'); x1 = await g.ev("W.ryo.x")
        chk(f'the player can walk right away ({x0 - x1:.0f}px)', x0 - x1 > 40)
        await g.wait(3500); chk('no forced dialogue in the first 5 s of freedom (grace)', await g.ev(FREE) and await g.ev("FFF_NQ.UDB.step") == 'stand')
        i = await until(g, "FFF_NQ.UDB&&FFF_NQ.UDB.step==='talk'", 9000); chk(f'the hand-off (Oda-san, sting, Flip) still starts on its own after the grace ({i} ms more)', i >= 0)
        j = 0
        while j < 120 and not await g.ev("window.__T['world:nq:udon:fin']!=null"):
            c = await g.pg.evaluate(NX)
            if c: await g.pg.touchscreen.tap(*c)
            await g.wait(300); j += 1
        await g.wait(600)
        chk('the hand-off finishes: west job open, free', await g.ev("window.__T['world:nq:udon:fin']!=null") and await g.ev("c2S().q.cq2_nq_west===0&&" + FREE), await g.ev("[c2S().q.cq2_nq_west,W.cut,W.dlg]"))
        chk('no page errors (A)', not g.errs, g.errs[:2]); await g.ctx.close()
        # B: walk straight into the shop; the hand-off waits until he is back outside
        g = await fresh(b, index, port)
        await until(g, "window.__T['world:nq:udon:free']!=null", 5000); t0 = await g.ev("performance.now()")
        await g.ev("c2ActC('town','nq_e_udon')")
        i = await until(g, "c2Room()==='udon'&&" + FREE, 8000); t1 = await g.ev("performance.now()")
        chk(f'entered the shop straight after the banner ({(t1 - t0) / 1000:.1f} s after control came back)', i >= 0)
        await g.wait(9000)
        chk('inside the shop, 9 s later: no hand-off dialogue grabbed him', await g.ev("c2Room()") == 'udon' and await g.ev(FREE) and await g.ev("FFF_NQ.UDB.step") == 'stand')
        await g.ev("c2Out('udon')"); i = await until(g, "c2Room()==='town'", 8000); chk('back outside', i >= 0)
        i = await until(g, "FFF_NQ.UDB&&FFF_NQ.UDB.step==='talk'", 12000); chk(f'the hand-off starts once he is back in town ({i} ms)', i >= 0)
        j = 0
        while j < 120 and not await g.ev("window.__T['world:nq:udon:fin']!=null"):
            c = await g.pg.evaluate(NX)
            if c: await g.pg.touchscreen.tap(*c)
            await g.wait(300); j += 1
        await g.wait(600); chk('hand-off finished after the visit, free, west job open', await g.ev("c2S().q.cq2_nq_west===0&&" + FREE))
        chk('no page errors (B)', not g.errs, g.errs[:2]); await g.ctx.close(); await b.close()
    print(f'{sum(R)}/{len(R)} passed'); sys.exit(0 if all(R) else 1)
asyncio.run(main())
