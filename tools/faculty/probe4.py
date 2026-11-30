import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/live/tools/faculty')
from fh import *
from playwright.async_api import async_playwright
ROOT, OUT = sys.argv[1], sys.argv[2]
EVH = "(function(){var e0=FFF_UI.ev;root.__evl=[];FFF_UI.ev=function(s){root.__evl.push(String(s));return e0.apply(this,arguments)};return 1})()"
async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await load_state(pg, ['mb_lib']); await J(pg, EVH)
        # first entry through the NORTH door: lands in the office next to the box
        await J(pg, "(function(){var e=entOf('staff_n');W.ryo.x=e.out[0];W.ryo.y=e.out[1];place(W.ryo,0);camera(true);return String(entUse(e))})()")
        await pg.wait_for_timeout(2600)
        print('north', await J(pg, "JSON.stringify({in:W.inside&&W.inside.id,x:W.ryo.x,y:W.ryo.y,box:Math.hypot(W.ryo.x-920,W.ryo.y-706)})"))
        await pg.screenshot(path=OUT + '/p4_north_entry.png')
        # chased + tap the box
        await ev(pg, HUSH); await J(pg, "root.__evl.splice(0);1")
        await put(pg, 920, 706, 3)
        await J(pg, "(function(){var f=W.dgF[0];f.st='chase';f.s.x=700;f.s.y=700;place(f.s,0);return 1})()")
        r = await J(pg, "(function(){var t=(W.tagL||[]).find(function(t){return /sr_cbox/.test(t.key)});return t?String(tagTap(t)):'no tag'})()")
        await pg.wait_for_timeout(500)
        print('chased box', r, await J(pg, BUB), await J(pg, "JSON.stringify(root.__evl.splice(0))"), await J(pg, "JSON.stringify({own:SAVE.hh.own})"))
        await pg.screenshot(path=OUT + '/p4_box_while_chased.png')
        print('errs', errs[:3]); await b.close()
asyncio.run(main())
