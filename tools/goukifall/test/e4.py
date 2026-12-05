"""Gouki E4 scene (concourse: Gouki takes a first-year's spirit). usage: e4.py ROOT OUTPREFIX [speed via PT_SPEED]"""
import sys, os, json, asyncio, re
sys.path.insert(0, '/workspace/ch1build/run'); import speed
sys.path.insert(0, '/workspace/ch1build/wt/tools/kboy')
from kb_h import *
ROOT, PRE = sys.argv[1], sys.argv[2]
OUT = '/workspace/gouki-collapse/shots'
STJS = open('/workspace/ch1build/run/common.py').read().split('STJS = """')[1].split('"""')[0]
POS = """JSON.stringify((function(){var E=W.gkE4,r=W.ryo,a=W.aoi,o={room:gymRoom(),ryo:[r.x|0,r.y|0],aoi:a?[a.x|0,a.y|0]:null,cam:W.cam?[W.cam.x|0,W.cam.y|0]:null,S:W.S,dlg:!!W.dlg,e4:SAVE.dgs&&0};
 if(E){o.g=[E.g.x|0,E.g.y|0];o.s=[E.s.x|0,E.s.y|0,E.s.el.className,E.s.el.dataset.lie||'']}
 var lie=document.querySelector('.gkfall');if(lie){var b=lie.getBoundingClientRect();o.lie=[b.left|0,b.top|0,b.width|0,b.height|0]}
 var gs=document.querySelector('[data-who=gouki]');if(gs){var b2=gs.getBoundingClientRect();o.gbox=[b2.left|0,b2.top|0,b2.width|0,b2.height|0]}
 return o})())"""
async def main():
    errs = []; log = []
    async with async_playwright() as p:
        b, ctx, pg = await open_game(p, ROOT, mobile=True, dsf=2, errs=errs)
        pg.on('console', lambda m: errs.append('console.' + m.type + ': ' + m.text) if m.type == 'error' else None)
        await J(pg, "window.__E=[];var t0=performance.now();var f=FFF_UI.ev;FFF_UI.ev=function(k){try{window.__E.push([Math.round(performance.now()-t0),String(k)])}catch(e){}return f.apply(this,arguments)};1")
        await J(pg, "(function(){SAVE.gouki=0;SAVE.ch1=0;var S=gymS();S.sl.lockers=1;S.sl.weight=1;if(%s>=3)S.sl.side=1;save();return gymDone()" % os.environ.get('SEALS','2') + "})()")
        await J(pg, "(function(){window.__sdone=0;return 1})()")
        await J(pg, "gymGo('concourse'); 1")
        await pg.wait_for_timeout(2500)
        n = 0; last = None; t = 0; phase = 0; done_ = set()
        for step in range(400):
            await pg.wait_for_timeout(200)
            st = await pg.evaluate(STJS)
            if st['on'] and st['t']:
                if st['t'] != last:
                    last = st['t']; n += 1; pos = await pg.evaluate("(c)=>window.__ev(c)", POS); log.append((n, st['t'], pos))
                    await pg.wait_for_timeout(1300)
                    await pg.screenshot(path=f'{OUT}/{PRE}_line{n:02d}.png'); print(n, st['t'], pos, flush=True)
                await pg.evaluate("()=>{var b=document.querySelector('#wdlg .bt button');if(b)b.click()}"); await pg.wait_for_timeout(150)
                await pg.evaluate("()=>{var d=document.getElementById('wdlg');var b=document.querySelector('#wdlg .bt button');if(b&&d.classList.contains('on'))b.click()}")
            else:
                ev_ = await pg.evaluate("window.__E.map(e=>e[1]).filter(k=>/gym:e4/.test(k))")
                for key, nm, dl in (('world:gym:e4:drain', 'middrain', 600), ('world:gym:e4:fall', 'midfall', 260), ('world:gym:e4:down', 'lying', 700), ('world:gym:e4:leave', 'leaving', 1300)):
                    if key in ev_ and nm not in done_:
                        done_.add(nm); await pg.wait_for_timeout(dl); pos = await pg.evaluate("(c)=>window.__ev(c)", POS)
                        await pg.screenshot(path=f'{OUT}/{PRE}_{nm}.png'); print('SHOT', nm, pos, flush=True)
                if ev_ and ev_[-1] == 'world:gym:e4:end': break
                if ev_ and not st['on']:
                    pos = await pg.evaluate("(c)=>window.__ev(c)", POS); t += 1
                    await pg.screenshot(path=f'{OUT}/{PRE}_free{t:02d}.png'); print('free', t, pos, flush=True)
        await pg.wait_for_timeout(1500)
        pos = await pg.evaluate("(c)=>window.__ev(c)", POS); print('END', pos)
        await pg.screenshot(path=f'{OUT}/{PRE}_end.png')
        st2 = await J(pg, "JSON.stringify({e4:gkH().def.e4,body:!!document.querySelector('.gkfall'),dlg:W.dlg,cam:W.camFocus?W.camFocus.length:0,v:!!document.getElementById('gkDrainV')})"); print('POST', st2)
        await J(pg, "gymGo('foyer'); 1"); await pg.wait_for_timeout(2500); await J(pg, HUSH)
        await J(pg, "gymGo('concourse'); 1"); await pg.wait_for_timeout(3000)
        for i in range(10):
            st = await pg.evaluate(STJS)
            if not st['on']: break
            print('reentry dlg', st['t'][:60]); await pg.evaluate("()=>{var b=document.querySelector('#wdlg .bt button');if(b)b.click()}"); await pg.wait_for_timeout(900)
        await J(pg, "(function(){(W.dgF||[]).forEach(function(f){f.stun=999;f.off=1});var a=gkP(GKF.at),b=document.querySelector('.gkfall');W.camFocus=[{el:b,x:a[0],y:a[1]}];camera(true);return 1})()"); await pg.wait_for_timeout(1200)
        st3 = await J(pg, "JSON.stringify({room:gymRoom(),bodies:document.querySelectorAll('.gkfall').length,fr:(document.querySelector('.gkfall')||{dataset:{}}).dataset.gfr,e4:gkH().def.e4})"); print('REENTRY', st3)
        await pg.screenshot(path=f'{OUT}/{PRE}_reentry.png')
        print('EVENTS', await pg.evaluate("window.__E.filter(e=>/gym:e4|gouki|gk/.test(e[1]))"))
        print('ERRS', errs); await b.close()
asyncio.run(main())
