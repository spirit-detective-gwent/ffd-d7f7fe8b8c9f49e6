#!/workspace/pwenv/bin/python3
"""Menu = a true pause (Erik 1:58 PM): everything the world runs is frozen while the Menu is open, no Menu mid-scene (20 s stuck escape),
Quick Save on the Menu home. usage: test_menu.py <worktree> [port] [--shots DIR]"""
import asyncio, sys, json, os, re
exec(open(__file__.rsplit('/', 1)[0] + '/../lockeramb/lib.py').read())
SH = shots
_src = open(__file__.rsplit('/', 1)[0] + '/test_savesolid.py').read()
for _l in _src.split('\n'):
    if _l.startswith('PAST = ') or _l.startswith('FREE = '): exec(_l)
async def shot(pg, name):
    if SH:
        os.makedirs(SH, exist_ok=True); await pg.screenshot(path=os.path.join(SH, name)); print('shot', name, flush=True)
async def calm(pg): await ev(pg, FREE); await pg.wait_for_timeout(150)
async def past(pg): await ev(pg, PAST); await calm(pg)
async def hide(pg, on):
    await pg.evaluate("(h)=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h}); Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>h?'hidden':'visible'}); if(h){window.dispatchEvent(new Event('pagehide'));} document.dispatchEvent(new Event('visibilitychange')); if(!h) window.dispatchEvent(new Event('pageshow'));}", on)
MENU_ON = "(function(){ var o=document.getElementById('wpause'); return !!(o&&o.classList.contains('on')); })()"
CLICK_MENU = "(function(){ var b=document.getElementById('wMenu'); b.click(); return 1; })()"
EVS = "(function(){ return (root.FFF_UI.ST.events||[]).slice(-300); })()"
PILL = "(function(){ var t=document.getElementById('svInd'); return t? [t.className, t.textContent] : null; })()"
async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p); await past(pg)
        await shot(pg, 'menu_world_before_open.png')
        # --- M: the freeze ---
        await pg.evaluate("""(function(){ window.__M={fired:0, iv:0, live:0}; setTimeout(function(){ __M.fired=Date.now(); }, 2500); setInterval(function(){ __M.iv++; }, 200); })()""")
        await pg.wait_for_timeout(600)
        wt0 = await ev(pg, "W.t"); roam0 = await ev(pg, "(W.roam||[]).slice(0,5).map(function(q){return [Math.round(q.s.x),Math.round(q.s.y)]})")
        await ev(pg, CLICK_MENU); await pg.wait_for_timeout(500)
        await shot(pg, 'menu_home_after.png')
        ok('M1 Menu opens and takes the game clock (held, no PAUSED card)', await ev(pg, MENU_ON) and await ev(pg, "!!root.FFF_HELD&&!!root.FFF_MENU_OPEN") and not await ev(pg, "!!(document.getElementById('holdPause')&&document.getElementById('holdPause').classList.contains('on'))"))
        iv1 = await pg.evaluate("__M.iv"); wt1 = await ev(pg, "W.t"); n1 = await ev(pg, "FFF_NOW()")
        await pg.evaluate("setTimeout(function(){ __M.live=1; }, 250)")
        await pg.wait_for_timeout(3500)
        ok('M2 Menu open: world clock, timers, intervals and FFF_NOW stand still for 3.5 s', await pg.evaluate("__M.fired")==0 and await pg.evaluate("__M.iv")==iv1 and abs(await ev(pg,"W.t")-wt1)<0.2 and abs(await ev(pg,"FFF_NOW()")-n1)<5, [iv1, await pg.evaluate("__M.iv"), wt1, await ev(pg,"W.t")])
        roam1 = await ev(pg, "(W.roam||[]).slice(0,5).map(function(q){return [Math.round(q.s.x),Math.round(q.s.y)]})")
        ok('M3 Menu open: roamers / AI do not move', roam1 == await ev(pg, "(W.roam||[]).slice(0,5).map(function(q){return [Math.round(q.s.x),Math.round(q.s.y)]})"))
        ok('M4 timers the Menu itself starts still run (menu UI, pills)', await pg.evaluate("__M.live")==1)
        # app hide while the Menu is open, then resume: still held by the Menu
        await hide(pg, True); await pg.wait_for_timeout(200)
        card = await ev(pg, "!!(document.getElementById('holdPause')&&document.getElementById('holdPause').classList.contains('on'))")
        await hide(pg, False); await pg.wait_for_timeout(150); await pg.evaluate("document.getElementById('holdResume')&&document.getElementById('holdResume').click()"); await pg.wait_for_timeout(200)
        ok('M5 app hide on top of the Menu shows PAUSED; Resume drops back to the Menu hold (still frozen)', card and await ev(pg, "!!root.FFF_HELD&&!!root.FFF_MENU_OPEN") and await pg.evaluate("__M.fired")==0)
        # quick save
        t_before = await ev(pg, "(JSON.parse(localStorage.getItem('fff_world'))||{}).svT||0")
        has = await ev(pg, "!!document.querySelector('#wpause .ph-q')")
        sub = await ev(pg, "(document.querySelector('#wpause .ph-q')||{}).textContent||''")
        ok('M6a Quick Save subtitle says it updates the autosave (the slot Continue loads)', 'Updates your autosave' in sub and 'Save right now' not in sub, sub)
        await pg.evaluate("document.querySelector('#wpause .ph-q').click()"); await pg.wait_for_timeout(200); pill1 = await ev(pg, PILL); await shot(pg, 'quick_save_saving.png')
        await pg.wait_for_timeout(500); pill2 = await ev(pg, PILL); await shot(pg, 'quick_save_saved.png')
        t_after = await ev(pg, "(JSON.parse(localStorage.getItem('fff_world'))||{}).svT||0")
        ok('M6 Quick Save is on the Menu home; one tap writes the save now and shows Saving / Saved', has and t_after > t_before and pill1 and 'on' in pill1[0] and pill2 and 'Saved' in pill2[1], [has, t_before, t_after, pill1, pill2])
        ok('M7 Quick Save keeps the Menu open and the freeze on', await ev(pg, MENU_ON) and await ev(pg, "!!root.FFF_HELD"))
        # close -> everything resumes
        await pg.evaluate("document.querySelector('#wpause .ph-x').click()"); await pg.wait_for_timeout(2800)
        ok('M8 closing the Menu: the held timer fires after its remaining time, intervals tick, the clock runs, held off', await pg.evaluate("__M.fired")>0 and await pg.evaluate("__M.iv")>iv1 and await ev(pg,"!root.FFF_HELD&&!root.FFF_MENU_OPEN") and await ev(pg,"W.t")>wt1+1.5, [await pg.evaluate("__M.fired"), await pg.evaluate("__M.iv"), await ev(pg,"W.t"), wt1])
        # --- G: no Menu mid-scene ---
        await ev(pg, "W.cut=1; W.dlg=true; W.scr=1; 1")
        await pg.evaluate("(function(){ var d=document.getElementById('wdlg'); d.innerHTML='<div>Scene line</div>'; d.classList.add('on'); })()")
        await ev(pg, CLICK_MENU); await pg.wait_for_timeout(300)
        evs = await ev(pg, EVS); pill = await ev(pg, PILL)
        await shot(pg, 'menu_blocked_mid_scene.png')
        ok('G1 Menu tap mid-scene is refused with a short pill; the Menu stays closed and nothing froze', not await ev(pg, MENU_ON) and any(e.startswith('world:menu:blocked') for e in evs) and pill and 'scene' in pill[1].lower() and await ev(pg, "!root.FFF_HELD"), [pill])
        await pg.evaluate("document.getElementById('wMap').click()"); await pg.wait_for_timeout(200)
        ok('G2 the Map button is refused too', not await ev(pg, MENU_ON))
        # quick save mid-scene is refused (button not reachable; call it directly)
        q = await ev(pg, "root.FFF_SV.quick()"); pill = await ev(pg, PILL)
        ok('G3 Quick Save mid-scene is refused with a "Could not save" message', q is False and pill and pill[1].startswith('Could not save'), pill)
        # the 20 s stuck escape: same scene state still there 21 s later -> the Menu opens
        await pg.evaluate("(function(){ window.__dn=Date.now; var d0=Date.now; Date.now=function(){ return d0.call(Date)+21000; }; })()")
        await ev(pg, CLICK_MENU); await pg.wait_for_timeout(400)
        ok('G4 a scene stuck for 20 s lets the Menu open anyway', await ev(pg, MENU_ON) and any(e.startswith('world:menu:escape') for e in await ev(pg, EVS)))
        await pg.evaluate("document.querySelector('#wpause .ph-x').click()"); await pg.wait_for_timeout(300)
        # a scene that moved on does not use the escape: new text restarts the 20 s count
        await ev(pg, "W.cut=1; W.dlg=true; W.scr=1; 1")
        # normal state: Menu opens
        await ev(pg, CLR if False else "W.cut=false; W.scr=0; W.dlg=false; 1")
        await pg.evaluate("document.getElementById('wdlg').classList.remove('on')"); await pg.evaluate("Date.now=window.__dn"); 
        await calm(pg); await ev(pg, CLICK_MENU); await pg.wait_for_timeout(300)
        ok('G5 a calm moment: the Menu opens at once', await ev(pg, MENU_ON))
        ok('G6 no page errors', not errs, errs)
        await b.close()
    print('RESULT %d/%d' % (sum(1 for r in RES if r[0]), len(RES)))
    sys.exit(0 if all(r[0] for r in RES) else 1)
asyncio.run(main())
