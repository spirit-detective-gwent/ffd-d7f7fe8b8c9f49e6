"""sun1-faculty: quick smoke of the 4-room build (errors, sizes, HUD names, tags, foes)."""
import asyncio, json, sys
sys.path.insert(0, '/workspace/fff-testenv/live/tools/faculty')
from fh import *
OUT = '/workspace/sun1/shots/faculty/build/'
async def main():
    ROOT = '/workspace/fff-testenv/live'; port = serve(ROOT); errs = []
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await load_state(pg, ['mb_lib'])
        print('init', await J(pg, "JSON.stringify({ring:typeof FFF_SR.ring,rooms:Object.keys(FFF_SR.G.rooms),w:INT.sr_staff&&INT.sr_staff.w})"))
        await J(pg, "(function(){var e0=FFF_UI.ev;root.__evl=[];FFF_UI.ev=function(s){root.__evl.push(String(s));return e0.apply(this,arguments)};return 1})()")
        for k in ['staff', 'prin', 'ent', 'print']:
            await sr_room(pg, k)
            r = await J(pg, "JSON.stringify({id:W.inside.id,w:INT[W.inside.id].w,h:INT[W.inside.id].h,hud:(document.getElementById('wloc')||{}).textContent,hudW:(function(){var e=document.getElementById('wloc');return e?[e.scrollWidth,e.clientWidth]:0})(),foes:(W.dgF||[]).map(function(f){return [f.id,f.st,Math.round(f.s.x),Math.round(f.s.y)]}),ryo:[W.ryo.x,W.ryo.y]})")
            print(k, r)
            t = await J(pg, TAGS); print('  tags', [(x['lab'], x['act'], x['key'].split(':')[-1]) for x in t])
            await pg.screenshot(path=OUT + 'smoke_' + k + '.png')
        print('ev', await J(pg, "JSON.stringify(root.__evl.filter(function(e){return /sr:|dg:pop|err/.test(e)}))"))
        print('errs', errs[:8])
        await b.close()
asyncio.run(main())
