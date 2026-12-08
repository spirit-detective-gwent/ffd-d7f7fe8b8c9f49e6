from lib2 import *
PROBE = """(function(){var o={};try{o.t=c2QT()}catch(e){o.t='ERR '+e.message}
 try{var h=c2Map();var m=h.match(/<i class="mk (ping|quiet)[^>]*>.*?<\\/i>/g)||[];o.pings=m.map(function(x){return x.replace(/<b><\\/b>/,'').slice(0,160)})}catch(e){o.map='ERR '+e.message}
 try{o.targets=c2Targets(true).map(function(t){return [t.qid,t.kind,t.lab,t.c2,t.x,t.y]})}catch(e){o.tg='ERR '+e.message}
 return o})()"""
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot_hunt(p, port, 0)
        for step in range(0, 5):
            if step: await J(pg, "c2QStep('cq2_hunt',%d)" % step)
            L('STEP', step, json.dumps(await J(pg, PROBE)))
        # clinic quest (one-stop)
        await J(pg, "(function(){var S=c2S();S.q.cq2_hunt=9;S.qa='cq2_onestop';S.q.cq2_onestop=0;c2QSync();return 1})()")
        L('ONESTOP', json.dumps(await J(pg, PROBE)))
        L('errs', errs[:3]); await b.close()
asyncio.run(main())
