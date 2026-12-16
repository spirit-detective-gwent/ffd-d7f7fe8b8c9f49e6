#!/usr/bin/env python3
"""peval.py JSFILE [LOOK] [WHO]: boots the game in a Ch1 room (dl_hall) like amrec.py, spawns one LOOK enemy (enforcer), switches to WHO (ryo),
then evaluates JSFILE in the page and prints 'EVAL <result>' (env EVAL_OUT=file: writes the result there). A JS result of 'WAIT' polls window.__res (async scripts)."""
import asyncio, sys, os, json, functools, http.server, threading, socket
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../ch2stage/harness')); import h as H
from playwright.async_api import async_playwright
js = open(sys.argv[1]).read(); look = sys.argv[2] if len(sys.argv) > 2 else 'enforcer'; who = sys.argv[3] if len(sys.argv) > 3 else 'ryo'
tree = os.path.abspath(os.environ.get('TREE') or os.path.join(HERE, '../..'))
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
async def main():
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await H.newpage(p, port, tree, errs, save=json.load(open(os.path.join(HERE, '../alleycat/save_c1.json'))))
        if os.environ.get('TIER'): await pg.add_init_script("window.FFF_TIER_FORCE='%s'" % os.environ['TIER'])
        await pg.reload(); await pg.wait_for_timeout(2500); await H.boot(pg, cont=True)
        await H.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;try{clearRoam()}catch(e){};W.spawnT=1e12;intGo('dl_hall');1"); await pg.wait_for_timeout(2500); await H.ev(pg, H.HUSH)
        await H.ev(pg, "(function(){if(SAVE.act!=='%s')switchChar('%s');(W.dgF||[]).forEach(function(q){if(q.s&&q.s.el)q.s.el.remove()});W.dgF=[];var s=intSprite(IMG['%s_map']?'%s_map':'%s',SPH,'dgfoe');s.x=W.ryo.x+60;s.y=W.ryo.y;place(s,0);var q={key:'pe',id:'%s',s:s,fa:0,lv:1,st:'walk'};W.dgF.push(q);window.__q=q;return 1})()" % (who, who, look, look, look, look))
        await pg.wait_for_timeout(1500)
        res = await H.ev(pg, js)
        for _ in range(2400):
            if res != 'WAIT': break
            await asyncio.sleep(0.25); res = await pg.evaluate("window.__res||'WAIT'")
        if os.environ.get('EVAL_OUT'): open(os.environ['EVAL_OUT'], 'w').write(res if isinstance(res, str) else json.dumps(res)); print('EVAL ->', os.environ['EVAL_OUT'], len(str(res)))
        else: print('EVAL', res)
        print('ERRS', errs[:5]); await b.close()
asyncio.run(main())
