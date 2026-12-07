"""Dump sprite state at hunt step for staging debug."""
import sys; sys.path.insert(0, '/workspace/ch2-arrival-582/tools/ch2arr')
from lib2 import *
ST = int(os.environ.get('STEP', '1'))
Q = """(function(){function d(s){if(!s)return null;var c=s.el.getBoundingClientRect();return {x:s.x|0,y:s.y|0,vis:s.el.style.visibility,disp:s.el.style.display,op:s.el.style.opacity,r:[c.left|0,c.top|0,c.width|0,c.height|0]}}
var o={ryo:d(W.ryo),aoi:d(W.aoi),S:W.S,cam:!!W.camFocus,cut:W.cut,n:{}};for(var k in (W.c2n||{}))o.n[k]=d(W.c2n[k]);o.marks=document.querySelectorAll('.qmark.sqw').length;return JSON.stringify(o)})()"""
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot_hunt(p, port, ST)
        await J(pg, "(function(){var e=c2S().e;e.hbE=0;e.hbB=0;save();return 1})()")
        await J(pg, "CH2BAN.popHunt()"); await tp(pg, 3170, 2700, 3110, 2714); await pg.wait_for_timeout(1200)
        await J(pg, "CH2BAN.STG.marks()"); await pg.wait_for_timeout(300)
        L(await J(pg, Q)); await sh(pg, 'probe')
        L(await J(pg, "(function(){var e=W.c2n.hbEnf.el;var q=e.querySelector('.qmark');return JSON.stringify({cut:W.cut,busy:W.chbBusy,html:e.innerHTML.slice(0,300),ov:getComputedStyle(e).overflow,q:q?[q.className,getComputedStyle(q).display,getComputedStyle(q).visibility,q.getBoundingClientRect().top]:null,hb:c2S().e.hbE,st:c2S().q.cq2_hunt})})()"))
        await b.close()
asyncio.run(main())
