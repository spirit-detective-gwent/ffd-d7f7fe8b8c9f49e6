#!/workspace/pwenv/bin/python3
"""probe_sk.py : debug probe for the Senko Arc backdrop / silhouettes (real time)."""
import asyncio, os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib_hb import *
async def main():
    async with async_playwright() as p:
        srv = serve(m.PORT, os.environ['TREE']); errs = []
        b, ctx, pg = await boot(p, errs, ["window.FFF_TIER_FORCE='hi'"])
        st, crew = await setup(pg, 'aoi', False, 3, 'c2_boso', 640, 1700)
        print(await ev(pg, PICK)); await ev(pg, "window.FFF_SK2.SLOWDBG=1;1"); print(await ev(pg, FIRE))
        await pg.wait_for_timeout(450)
        print(await ev(pg, "(function(){var d=document.querySelector('.skbd');if(!d)return 'nobd';var cs=getComputedStyle(d),r=d.getBoundingClientRect(),sp=document.getElementById('wsp');return JSON.stringify({op:cs.opacity,disp:cs.display,vis:cs.visibility,z:cs.zIndex,r:[r.left,r.top,r.width,r.height],tr:d.style.transform,par:d.parentNode.id,spz:getComputedStyle(sp).zIndex,sptr:getComputedStyle(sp).transform,cam:W.cam,S:W.S,bg:cs.backgroundColor})})()"))
        print(await ev(pg, "(function(){var d=document.querySelector('.skbd'),pu=document.querySelector('.hbpup'),sp=document.getElementById('wsp');var o=function(e){var r=e.getBoundingClientRect();return [e.tagName,e.id,e.className,Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),e.offsetWidth,getComputedStyle(e).display]};return JSON.stringify({bd:o(d),pu:pu&&o(pu),pupar:pu&&o(pu.parentNode),sp:o(sp),cssw:d.style.width})})()"))
        await pg.screenshot(path='/tmp/skb/probe.png')
        print('errs', errs[:5]); await b.close()
asyncio.run(main())
