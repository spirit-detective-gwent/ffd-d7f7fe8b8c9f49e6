from lib2 import *
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot2(p, port)
        await pg.evaluate("WORLD_API.c2Begin(true)")
        await J(pg, "window.__fev=[];var f=FFF_UI.ev;FFF_UI.ev=function(k){try{window.__fev.push(String(k))}catch(e){}return f.apply(this,arguments)};1")
        ok_, seen = await play(pg, "!!(c2S().e.arrive&&!W.cut&&!W.dlg&&c2S().qa)", 400, {'Kitsune-Ch': 'a_plaza_narr', 'Outta the way': 'a_bump_line', 'never turns around': 'a_after_bump', 'He got off': 'a_start'})
        L('stop', ok_, json.dumps(await st(pg)))
        L('events', json.dumps((await J(pg, "window.__fev"))[-40:]))
        await sh(pg, 'a_end')
        L('errs', errs[:5]); await b.close()
asyncio.run(main())
