"""v6568-hhsp smoke: every fighter plays a real Kitsune BOY match (bot input) for a few seconds; checks for page errors, the crisp
fighter overlay (size = screen x min(dpr, 2)), specials firing, and saves a mid-fight shot per fighter. usage: smoke_hhsp.py ROOT OUTDIR [dpr]"""
import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools'); from h import *; from srv import serve
ROOT, OUT = sys.argv[1], sys.argv[2]; DPR = float(sys.argv[3]) if len(sys.argv) > 3 else 3
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
BOT = """(function(){ if (window.__bot) clearInterval(window.__bot); window.__sp={}; window.__bot=setInterval(function(){ try{ var H=FFF_HH.cur(); if(!H||H.st()!=='play')return; var G=H.G; if(G.phase()!=='fight')return; var pe=G._pe(),P=pe[0],E=pe[1]; P.hp=P.max; E.hp=E.max;
  if(P.st==='atk'&&P.mv&&P.mv.sk) window.__sp[P.mv.sk]=(window.__sp[P.mv.sk]|0)+1; if(E.st==='atk'&&E.mv&&E.mv.sk) window.__sp['E:'+E.mv.sk]=1;
  var d=Math.abs(E.x-P.x), fw=P.face>0?'r':'l'; G.in.l=G.in.r=false; if(d>70) G.in[fw]=true; if(Math.random()<0.3) G.press('a'); if(Math.random()<0.12){G.press('sp'); G.release('sp');} if(Math.random()<0.03) G.swipeUp(0); }catch(e){window.__berr=String(e)} },110); return 1})()"""
async def main():
    port = serve(ROOT); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=DPR)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        import os; html = body(os.path.join(ROOT, 'index.html'))
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await pg.route('**/index.html', rt); await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(2500)
        await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(SAVE0)); await pg.reload(); await pg.wait_for_timeout(2500)
        await boot(pg, cont=True); await ev(pg, HUSH); await ev(pg, "SAVE.hh={own:1,tip:1};save();1")
        R = {'unl': await ev(pg, "JSON.stringify(FFF_HH.S().unl)")}
        foes = {'ryo': 'goda', 'aoi': 'masa', 'masa': 'jin', 'nails': 'aoi', 'goda': 'nails', 'jin': 'ryo'}
        for me, foe in foes.items():
            await ev(pg, "FFF_HH.cur()&&FFF_HH.cur().kill(true);FFF_HH.play({foe:'%s',foeSt:3,me:'%s',title:'VS CPU',onEnd:function(){}});1" % (foe, me))
            for i in range(60):
                await pg.wait_for_timeout(250)
                if await ev(pg, "var H=FFF_HH.cur();H?H.st()+'/'+H.G.phase():'none'") == 'play/fight': break
            await ev(pg, BOT); await pg.wait_for_timeout(4500)
            info = await ev(pg, """JSON.stringify((function(){var c=[].slice.call(document.querySelectorAll('#j6hh canvas'));return {n:c.length, fb:c[1]?[c[1].width,c[1].height,c[1].style.width,c[1].style.height]:null, sp:window.__sp, berr:window.__berr||null}})())""")
            await pg.screenshot(path=f'{OUT}/smoke_{me}.png'); R[me] = json.loads(info); print(me, info, flush=True)
            await ev(pg, "clearInterval(window.__bot);FFF_HH.cur().kill(true);1")
        R['errs'] = errs[:8]; print('RESULT', json.dumps(R)); await b.close()
asyncio.run(main())
