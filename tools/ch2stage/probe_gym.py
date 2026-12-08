import sys; sys.path.insert(0, '/workspace/ch2-arrival-582/tools/ch2arr')
from lib2 import *
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot_hunt(p, port, 0)
        await J(pg, "(function(){var p=g38Path();var P0=G38.STAGE[p]||G38.STAGE.balanced;c2Go('gym',[P0.r[0],P0.r[1],P0.r[2]]);g38Place(p,true);return 1})()")
        await pg.wait_for_timeout(1500)
        L('g38', json.dumps(await J(pg, "(function(){var g=g38G();var o={stage:G38.STAGE,keys:Object.keys(G38),g:g?[g.x,g.y,g.dir,g.el.className]:null,ryo:[W.ryo.x,W.ryo.y],aoi:[W.aoi.x,W.aoi.y],room:c2Room()};try{o.int=Object.keys(INT).filter(function(k){return /gym|kuro/.test(k)});}catch(e){}try{var d=C2W.rooms?Object.keys(C2W.rooms):null;o.rooms=d}catch(e){}return o})()")))
        L('gymroom', json.dumps(await J(pg, "(function(){try{var R=C2W.rooms&&C2W.rooms.gym||C2R&&C2R.gym;return R?JSON.stringify(R).slice(0,1500):null}catch(e){return 'e '+e.message}})()")))
        await sh(pg, 'gym0')
        L('errs', errs[:5]); await b.close()
asyncio.run(main())
