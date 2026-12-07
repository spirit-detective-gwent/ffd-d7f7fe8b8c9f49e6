#!/workspace/pwenv/bin/python3
"""pause audit (Erik t1736u): how the Menu/pause opens at 390x844, what it freezes, whether it resumes cleanly.
usage: audit_pause.py <worktree> [port] [--shots DIR]"""
import asyncio, sys, json, os
exec(open(__file__.rsplit('/', 1)[0] + '/../lockeramb/lib.py').read())
SH = shots or '/workspace/save-solid/shots'
PAST = "(function(){ SAVE.intro=1; SAVE.sc=SAVE.sc||{}; SAVE.sc.nurse=1; SAVE.sc.after=1; SAVE.sc.why=1; SAVE.icard=Object.assign(SAVE.icard||{},{ryo:1,aoi:1}); root.FFF_NO_TUT=1; root.FFF_SKIP_INTRO=1; save(); return 1; })()"
FREE = CLR + ";W.paused=false;W.fading=false;W.c2busy=0;W.chbBusy=0;W.dgFight=null;W.cool=0;W.pan=null;W.path=[];1"
async def shot(pg, n):
    os.makedirs(SH, exist_ok=True); await pg.screenshot(path=os.path.join(SH, n)); print('shot', n, flush=True)
STATE = "(function(){ var a=root.AUDIO&&root.AUDIO.st; return { t:+W.t.toFixed(2), paused:!!W.paused, dlg:!!W.dlg, cut:!!W.cut, busy:!!W.busy, on:!!W.on, ctx:a&&a.ctx?a.ctx.state:null, track:a&&a.track||null, held:!!root.FFF_HELD, x:Math.round(W.ryo.x), y:Math.round(W.ryo.y), pauseOn:document.getElementById('wpause').className, foes:(W.dgF||[]).slice(0,4).map(f=>[Math.round(f.s.x),Math.round(f.s.y)]), roam:(W.roam||[]).slice(0,4).map(f=>f.s?[Math.round(f.s.x),Math.round(f.s.y)]:0) }; })()"
async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p)
        await ev(pg, PAST); await ev(pg, FREE); await pg.wait_for_timeout(300)
        await ev(pg, "if(W.inside) intExit(true); 1"); await pg.wait_for_timeout(800); await ev(pg, FREE)
        # rAF + timer counters
        await pg.evaluate("window.__raf=0; (function f(){ window.__raf++; requestAnimationFrame(f) })(); window.__tm=0; setInterval(function(){ window.__tm++ }, 100);")
        s0 = await ev(pg, STATE); await shot(pg, 'pause_00_world.png')
        # open the Menu with a real tap on the hamburger
        box = await pg.evaluate("(()=>{var m=document.getElementById('wMenu'); if(!m) return null; var r=m.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2, m.id]})()")
        print('menu button', box)
        await pg.touchscreen.tap(box[0], box[1]); await pg.wait_for_timeout(600)
        s1 = await ev(pg, STATE); await shot(pg, 'pause_01_menu_home.png')
        r0 = await pg.evaluate("[window.__raf, window.__tm]"); await pg.wait_for_timeout(3000); r1 = await pg.evaluate("[window.__raf, window.__tm]")
        s2 = await ev(pg, STATE)
        print('OPEN  ', json.dumps(s1)); print('+3s   ', json.dumps(s2)); print('raf/timers while paused (3 s):', r0, r1)
        print('FREEZE world time advanced:', s2['t'] != s1['t'], ' music track:', s1['track'], '->', s2['track'], ' audio ctx:', s1['ctx'], s2['ctx'])
        # tap outside / X / Resume
        mt = await pg.evaluate("(()=>{var m=[...document.querySelectorAll('#wpause button')].map(b=>(b.dataset.a||'')+':'+(b.dataset.s||'')+':'+b.textContent.trim().slice(0,14)); return m})()"); print('menu buttons', mt)
        await pg.touchscreen.tap(195, 8); await pg.wait_for_timeout(400); so = await ev(pg, STATE); print('tap outside (top edge):', so['paused'], so['pauseOn'])
        for name, sel in [('Close', "#wpause [data-a=close]")]:
            await pg.evaluate("document.querySelector('%s') && document.querySelector('%s').click()" % (sel, sel)); await pg.wait_for_timeout(500)
        s3 = await ev(pg, STATE); print('after Close', json.dumps(s3))
        # move after resume
        await pg.touchscreen.tap(195, 500); await pg.wait_for_timeout(1500); s4 = await ev(pg, STATE); print('after tap-walk', json.dumps(s4), 'moved:', (s4['x'], s4['y']) != (s3['x'], s3['y']))
        # Settings + Saves from the hub
        await pg.touchscreen.tap(box[0], box[1]); await pg.wait_for_timeout(500)
        await ev(pg, "pause('saves'); 1"); await pg.wait_for_timeout(600); await shot(pg, 'pause_02_saves.png')
        await ev(pg, "pause('set'); 1"); await pg.wait_for_timeout(600); await shot(pg, 'pause_03_settings.png')
        await ev(pg, "pause('map'); 1"); await pg.wait_for_timeout(600); await shot(pg, 'pause_04_map.png')
        await ev(pg, "pause('player'); 1"); await pg.wait_for_timeout(600); await shot(pg, 'pause_05_player.png')
        # reset the world state (Settings screen leaves W.on false when opened by direct call)
        await pg.reload(); await pg.wait_for_timeout(3500); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 8)
        await ev(pg, PAST); await ev(pg, FREE); await pg.wait_for_timeout(300)
        # pause during a cutscene / dialog / fade: does the menu clear the scene's dlg flag?
        await ev(pg, FREE)
        await ev(pg, "W.cut=true; W.dlg=true; 1")
        mb = await pg.evaluate("(()=>{var m=document.getElementById('wMenu'); var r=m.getBoundingClientRect(); var cs=getComputedStyle(m); var top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2); return [cs.display, cs.visibility, cs.pointerEvents, top&&top.id]})()"); print('menu button during a cutscene (display, visibility, pointer-events, element on top):', mb)
        await pg.touchscreen.tap(box[0], box[1]); await pg.wait_for_timeout(500)
        a = await ev(pg, STATE); await shot(pg, 'pause_07_menu_during_cutscene.png')
        await pg.evaluate("document.querySelector('#wpause [data-a=close]') && document.querySelector('#wpause [data-a=close]').click()"); await pg.wait_for_timeout(500)
        c = await ev(pg, STATE); print('PAUSE DURING CUTSCENE: open', a['paused'], a['cut'], a['dlg'], '-> after close: paused', c['paused'], 'cut', c['cut'], 'dlg', c['dlg'])
        await ev(pg, FREE)
        # pause while a real dialog is up
        await ev(pg, "dialog('<b>Scene</b><p>x</p>', [['OK', function(){}]]); 1"); await pg.wait_for_timeout(300)
        await pg.touchscreen.tap(box[0], box[1]); await pg.wait_for_timeout(500)
        d1 = await ev(pg, "[!!W.paused, document.getElementById('wdlg').className, document.getElementById('wpause').className]")
        await pg.evaluate("document.querySelector('#wpause [data-a=close]') && document.querySelector('#wpause [data-a=close]').click()"); await pg.wait_for_timeout(600)
        d2 = await ev(pg, "[!!W.paused, !!W.dlg, document.getElementById('wdlg').className]"); print('PAUSE OVER A DIALOG: open', d1, 'after close', d2)
        await ev(pg, FREE)
        # tab hidden -> hold overlay
        await pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange'))"); await pg.wait_for_timeout(500)
        hz = await ev(pg, "[!!root.FFF_HELD, !!document.getElementById('holdPause')]"); print('TAB HIDDEN hold:', hz)
        await pg.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false}); 1")
        await pg.evaluate("document.getElementById('holdResume') && document.getElementById('holdResume').click()"); await pg.wait_for_timeout(600)
        s6 = await ev(pg, STATE); await shot(pg, 'pause_06_after_hold.png'); print('after hold Resume', json.dumps(s6)); t0 = s6['t']; await pg.wait_for_timeout(1000); print('world time running again:', (await ev(pg, STATE))['t'] > t0, await ev(pg, STATE))
        print('page errors', errs)
        await b.close()
asyncio.run(main())
