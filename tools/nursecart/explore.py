import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
from nclib import *
async def main():
    h=serve(root,PORT)
    async with async_playwright() as p:
        b,ctx,pg,errs=await boot(p)
        print(await ev(pg,SETUP)); print(await go_nurse(pg))
        print(await ev(pg,"(function(){var D=INT.room;return {w:D.w,h:D.h,keys:Object.keys(D).slice(0,30),nurse:W.intNurse&&[W.intNurse.x,W.intNurse.y],S:W.S,vw:W.vw,vh:W.vh}})()"))
        out=sys.argv[3] if len(sys.argv)>3 else '/tmp/ncx'
        import os; os.makedirs(out,exist_ok=True)
        await pg.screenshot(path=out+'/a0.png')
        await ev(pg,"n9Cabinet()")
        for i in range(int(sys.argv[4]) if len(sys.argv)>4 else 30):
            await pg.wait_for_timeout(150); s=await ev(pg,ST); print(i,s)
            if i>=24 and i%2==0: await pg.screenshot(path=f'{out}/a{i+1:02d}.png')
        print('errs',errs); await b.close()
    h.shutdown()
asyncio.run(main())
