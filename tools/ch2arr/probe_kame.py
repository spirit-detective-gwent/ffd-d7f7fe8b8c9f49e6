from lib2 import *
KS = """(function(){var s=FFF_FC.K.s;if(!s)return null;var el=s.el;var cs=getComputedStyle(el);return {x:s.x,y:s.y,fa:s.fa,dir:s.dir,loopRow:s.loop&&s.loop.row,dd:el.getAttribute('data-dir'),who:el.dataset.who,npc:el.dataset.npc,bg:cs.backgroundImage.slice(-60),bgpos:cs.backgroundPosition,bgsize:cs.backgroundSize,w:cs.width,h:cs.height,cls:el.className,keys:Object.keys(s).join(',')}})()"""
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot_hunt(p, port, 0)
        await tp(pg, 2400, 2716, 2370, 2720); await pg.wait_for_timeout(1500)
        L('far', json.dumps(await J(pg, KS))); await sh(pg, 'kame_far')
        await tp(pg, 2230, 2740, 2200, 2744); await pg.wait_for_timeout(1500)
        L('near', json.dumps(await J(pg, KS))); await sh(pg, 'kame_near')
        L('tags', json.dumps(await J(pg, "(function(){try{var o=[];c2Tags('c2_town',null)}catch(e){}return 1})()")))
        # talk: find handler
        await J(pg, "c2S().e.hbNoodle=1")
        L('errs', errs[:3]); await b.close()
asyncio.run(main())
