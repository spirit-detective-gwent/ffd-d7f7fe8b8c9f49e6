from nclib import *
NEXT = "(()=>{var b=[...document.querySelectorAll('#wdlg button')].map(e=>[e.textContent.trim(),!!e.offsetParent,e.className]);return b})()"
async def main():
    h=serve(root,PORT)
    async with async_playwright() as p:
        b,ctx,pg,errs=await boot(p)
        await ev(pg,SETUP); await go_nurse(pg)
        await ev(pg,"(function(){root.FFF_FAST_KIT=1;n9Cabinet();root.FFF_FAST_KIT=0;return 1})()")
        await pg.wait_for_timeout(3500)
        for i in range(6):
            print(await ev(pg,NEXT), await ev(pg,ST))
            await pg.screenshot(path=f'/tmp/probe{i}.png')
            await ev(pg,"(()=>{var b=[...document.querySelectorAll('#wdlg button')].find(e=>/Next/.test(e.textContent)&&e.offsetParent);if(b){b.click();return 1}return 0})()")
            await pg.wait_for_timeout(900)
        print(errs); await b.close()
    h.shutdown()
asyncio.run(main())
