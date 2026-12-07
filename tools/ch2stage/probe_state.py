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
        L(await J(pg, "(function(){var r=W.ryo;var e=CH2BAN.STG.fxT('ch2sFl',r.x+60,r.y-50,3000);CH2BAN.STG.fxT('ch2sHit',r.x+30,r.y-50,3000);return e?e.parentNode.id+'.'+e.parentNode.className+' z='+e.style.zIndex+' '+e.style.transform:'null'})()")); await pg.wait_for_timeout(150); L(await J(pg, "(function(){var e=document.querySelector('.ch2sFl');if(!e)return 'gone';var c=getComputedStyle(e),r=e.getBoundingClientRect();return JSON.stringify({op:c.opacity,pos:c.position,w:c.width,an:c.animationName,bg:c.backgroundImage.slice(0,40),r:[r.left|0,r.top|0,r.width|0,r.height|0],par:e.parentNode.id,css:!!document.getElementById('ch2scss')})})()")); await sh(pg, 'fx_a'); await pg.wait_for_timeout(100); await sh(pg, 'fx_b')
        await b.close()
asyncio.run(main())
