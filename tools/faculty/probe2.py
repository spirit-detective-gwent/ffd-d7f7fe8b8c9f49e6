import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/live/tools/faculty')
from fh import *
from playwright.async_api import async_playwright
ROOT, OUT = sys.argv[1], sys.argv[2]
W2S = """JSON.stringify((function(x,y){var r=W.ryo.el.getBoundingClientRect(), L=(typeof layer!=='undefined'&&layer)?layer.getBoundingClientRect():null; return {ryo:[W.ryo.x,W.ryo.y], rr:[r.x,r.y,r.width,r.height], L:L?[L.x,L.y,L.width,L.height]:null}})())"""
async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await load_state(pg, ['mb_lib'])
        await sr_room(pg, 'hall')
        await J(pg, "(function(){var S=FFF_SR.S();(W.dgF||[]).forEach(function(f){S.f[f.key]=1;f.s.el.remove()});W.dgF=[];return 1})()")
        await put(pg, 900, 450, 1)
        print(await J(pg, W2S))
        print(await J(pg, "JSON.stringify(INT.sr_hall.spots.map(function(s){return [s.id,s.r,s.at,s.dr]}))"))
        # walk into the east door with a path the same way a floor tap would
        await J(pg, "(function(){var p=findPath(W.ryo.x,W.ryo.y,1032,450);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];return p&&p.length})()")
        for i in range(8):
            await pg.wait_for_timeout(400)
            print(i, await J(pg, "JSON.stringify({in:W.inside&&W.inside.id,x:Math.round(W.ryo.x),y:Math.round(W.ryo.y),cool:W.cool,dlg:W.dlg,arrive:W.arrive})"))
        await pg.screenshot(path=OUT + '/probe_door.png')
        # now try a screen tap on the door
        await sr_room(pg, 'hall'); await J(pg, "(function(){var S=FFF_SR.S();(W.dgF||[]).forEach(function(f){S.f[f.key]=1;f.s.el.remove()});W.dgF=[];return 1})()")
        await put(pg, 900, 450, 1); await pg.wait_for_timeout(1600)
        w = await J(pg, W2S); L = w['L']; sx = L[2] / 1152.0
        tx, ty = L[0] + 1090 * sx, L[1] + 450 * sx
        print('tap at', tx, ty, sx)
        await pg.touchscreen.tap(tx, ty)
        for i in range(8):
            await pg.wait_for_timeout(400)
            print('tap', i, await J(pg, "JSON.stringify({in:W.inside&&W.inside.id,x:Math.round(W.ryo.x),y:Math.round(W.ryo.y),cool:W.cool,arrive:W.arrive})"))
        await b.close()
asyncio.run(main())
