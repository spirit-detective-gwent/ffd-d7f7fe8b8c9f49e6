from lib2 import *
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot2(p, port)
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500)
        last = ''
        for i in range(int(os.environ.get('N', '150'))):
            t = await dlgtext(pg)
            s = await st(pg)
            if t != last or i % 10 == 0:
                L(i, json.dumps(s)[:230], '|', t[:130]); last = t
            if await J(pg, "!!document.querySelector('#wdlg.on')") or await pg.evaluate(SK if False else "()=>!!document.querySelector('button')"):
                await tapdlg(pg)
            await pg.wait_for_timeout(300)
        await sh(pg, 'x')
        L('errs', errs[:5])
        await b.close()
asyncio.run(main())
