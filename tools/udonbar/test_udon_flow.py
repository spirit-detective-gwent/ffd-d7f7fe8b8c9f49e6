"""v6.5.68 udon food game, in the world: buy each bowl at Oda-san's counter -> prep -> slurp -> result settles HP/SP; skip pill; bad run; fallback; tea untouched.
usage: test_udon_flow.py [index.html]   (needs playwright; serves the index's folder on a free port)"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from ublib import *
ROW = """(t)=>{var b=[...document.querySelectorAll('#wdlg button, #wdlg .opt, #wdlg [data-i]')].filter(e=>(e.textContent||'').indexOf(t)>=0&&e.offsetParent!==null);if(!b.length)return null;var r=b[b.length-1].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]}"""
COST = {'kake': 10, 'kitsune': 18, 'tsukimi': 13, 'curry': 15, 'nabe': 19}
NAME = {'kake': 'Kake udon', 'kitsune': 'Kitsune udon', 'tsukimi': 'Tsukimi udon', 'curry': 'Curry udon', 'nabe': 'Nabeyaki udon', 'mugi': 'Barley tea'}
async def st(g): return await g.pg.evaluate("window.EATG.state()")
async def until(g, js, ms=60000, step=150):
    t = 0
    while t < ms:
        if await g.pg.evaluate(js): return t
        await g.wait(step); t += step
    return -1
async def order(g, item, hp=15, sp=0, yen=500, bot=None):
    await g.ev("SAVE.items=%d;SAVE.hp=%d;SAVE.sp=%d;save()" % (yen, hp, sp)); await g.ev("root.FFF_EATG_BOT=%s" % ('null' if not bot else repr(bot)))
    await g.ev("c2ActC('udon','nq_udon_order')"); await g.wait(700)
    c = await g.pg.evaluate(ROW, NAME[item]); assert c, 'row ' + item
    await g.pg.touchscreen.tap(c[0], c[1]); await g.wait(500)
async def settle(g, tap_skip=False):
    if tap_skip:
        i = await until(g, "(window.EATG.state()||{}).ph==='prep'", 20000); chk('skip: the prep phase opens after the intro', i >= 0)
        await g.pg.touchscreen.tap(338, 752); await g.wait(300)
    i = await until(g, "(window.EATG.state()||{}).ph==='result'", 90000); chk('reaches the result', i >= 0)
    await until(g, "((window.EATG.state()||{}).rt||0)>3.2", 8000)
    await g.pg.touchscreen.tap(195, 600)
    return await until(g, "!window.EATG.busy()", 15000)
async def main():
    index = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'index.html')
    index, port = serve(index); only = os.environ.get('ONLY'); rec = os.environ.get('REC')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader']); g = G(index, port); await g.start(b, record=rec)
        await g.go('udon', 640, 470); chk('in the udon room', await g.ev("c2Room()") == 'udon')
        for it in (['kake', 'kitsune', 'tsukimi', 'curry', 'nabe'] if not only else only.split(',')):
            await order(g, it, bot='win')
            s = await st(g); y = await g.ev("SAVE.items")
            chk(f'{it}: paid {COST[it]} and the game opened', y == 500 - COST[it] and s and s.get('ph') in ('intro', 'prep', 'play'), (y, s and s.get('ph')))
            chk(f'{it}: the world is held while it runs (W.busy)', await g.ev("W.busy===true"))
            i = await until(g, "(window.EATG.state()||{}).ph==='prep'", 20000); chk(f'{it}: intro hands over to the prep', i >= 0)
            i = await settle(g); chk(f'{it}: closes by itself after the result tap', i >= 0)
            hp, sp = await g.ev("[SAVE.hp,SAVE.sp]"); mx = await g.ev("MAXHP")
            want = {'kake': min(mx, 15 + 30), 'kitsune': min(mx, 15 + 60), 'tsukimi': min(mx, 15 + 45), 'curry': min(mx, 15 + 52), 'nabe': mx}[it]
            chk(f'{it}: perfect bot -> WIN bonus applied (hp {hp}, want {want}, sp {sp})', hp == want and (sp == 5 if it == 'curry' else sp == (6 if it == 'nabe' else 0)), (hp, sp, want))
            chk(f'{it}: world released, menu back, no stuck dialog', (await g.ev("[W.busy,W.paused]")) == [False, False] and 'Oda-san' in await g.ev("document.getElementById('wdlg').innerText"), await g.ev("[W.busy,W.paused,W.dlg]"))
            await g.ev(HUSH)
        if not only:
            # bad run: the bot that mashes -> overheats -> half the heal; paid, never worse than the normal-heal floor minus half
            await order(g, 'kake', bot='fail'); await settle(g)
            hp = await g.ev("SAVE.hp"); chk(f'kake: bad run -> half the heal (hp {hp}, want 25)', hp == 25, hp); await g.ev(HUSH)
            # skip pill: tap it in the prep, no bonus, the slurp still plays
            await order(g, 'tsukimi', bot=None); await settle(g, tap_skip=True)  # human-less run: the slurp times out as a bad/close run, but never overheals
            hp = await g.ev("SAVE.hp"); chk(f'tsukimi: skipped prep + idle slurp never beats the normal heal (hp {hp} <= 60)', 15 < hp <= 15 + 30, hp); await g.ev(HUSH)
            # tea: no game (the row sits at the bottom of the menu; wait for it, then wait for the drink to land)
            await g.ev(HUSH); await g.ev("W.scr=0;W.cut=false;W.dlg=false;W.busy=false"); await g.wait(400)
            await g.ev("SAVE.items=50;SAVE.hp=20;SAVE.sp=0;save()"); await g.ev("c2ActC('udon','nq_udon_order')")
            c = None
            for _ in range(20):
                c = await g.pg.evaluate(ROW, 'Barley tea');
                if c and c[3] >= 36: break
                await g.wait(150)
            chk('barley tea: the menu row is on screen', bool(c), c)
            if c:
                await g.pg.touchscreen.tap(c[0], c[1])
                i = await until(g, "window.__ev('SAVE.sp')===8", 4000)
                if i < 0:
                    c = await g.pg.evaluate(ROW, 'Barley tea')
                    if c: await g.pg.touchscreen.tap(c[0], c[1]); await until(g, "window.__ev('SAVE.sp')===8", 4000)
            chk('barley tea: no minigame, +8 SP', not await g.pg.evaluate("window.EATG.busy()") and await g.ev("SAVE.sp") == 8, await g.ev("[SAVE.sp,SAVE.items]")); await g.ev(HUSH)
            # fallback: overlay off -> the old cut-in + normal heal
            await g.ev("root.FFF_EATG_OFF=true"); await order(g, 'kake'); await g.wait(4200)
            chk('overlay off: the old cut-in still heals the normal amount', await g.ev("SAVE.hp") == 35 and not await g.pg.evaluate("window.EATG.busy()"), await g.ev("SAVE.hp")); await g.ev("root.FFF_EATG_OFF=false")
        chk('no page errors', not g.errs, g.errs[:3]); await g.ctx.close(); await b.close()
    print(f'{sum(R)}/{len(R)} passed'); sys.exit(0 if all(R) else 1)
if __name__ == '__main__': asyncio.run(main())
