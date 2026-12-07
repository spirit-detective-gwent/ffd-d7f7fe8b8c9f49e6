from lib2 import *
POS = "(function(){var a=W.aoi,r=W.ryo;var bb=a.el.getBoundingClientRect();return {ryo:[r.x|0,r.y|0],aoi:[a.x|0,a.y|0],act:!!a.act,actMove:a.actMove,run:a.run,vis:getComputedStyle(a.el).visibility,disp:getComputedStyle(a.el).display,bb:[bb.x|0,bb.y|0,bb.width|0,bb.height|0],cam:[W.cam.x|0,W.cam.y|0,W.S],camFocus:!!W.camFocus,tf:a.el.style.transform.slice(0,80)}})()"
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot_hunt(p, port, 3)
        await J(pg, "CH2BAN.popHunt()")
        await tp(pg, 3880, 2700, 3820, 2706); await pg.wait_for_timeout(800)
        L('pre', json.dumps(await J(pg, POS)))
        await J(pg, "CH2BAN.luckyScene()")
        await play(pg, "!!(FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b)", 300, quiet=True)
        await pg.wait_for_timeout(1200); await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(false)')")
        for i in range(60):
            t = await dlgtext(pg)
            if i % 3 == 0: L(i, json.dumps(await J(pg, POS)), t[:50])
            c = await pg.evaluate(TAPS2)
            if c and ('runs in' in t or 'Stay' in t or 'walk' in t or i % 2): await pg.touchscreen.tap(c[0], c[1])
            await pg.wait_for_timeout(500)
        L('errs', errs[:3]); await b.close()
asyncio.run(main())
