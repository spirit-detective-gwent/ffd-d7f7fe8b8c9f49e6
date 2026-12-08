"""ch2-arrival harness: Ch2 arrival quest play-through helpers. SITE (tree dir), PT_SPEED, OUT from env."""
import asyncio, json, os, sys, time
_T = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(_T, 'sun1int')); sys.path.insert(0, os.path.join(_T, 'ch2stage', 'harness'))  # harness shim (h, srv, speed) lives in the repo
import speed
import pt_lib
from pt_lib import *
from playwright.async_api import async_playwright
SITE = os.environ.get('SITE', os.path.dirname(_T)); OUTD = Path(os.environ.get('OUT', '/tmp/ch2arr_run')); OUTD.mkdir(parents=True, exist_ok=True)
errs = []; RES = []
def L(*a): print(time.strftime('%H:%M:%S ') + ' '.join(str(x) for x in a), flush=True)
def ok(name, cond, info=''): RES.append((name, bool(cond))); L('CHECK', 'PASS' if cond else 'FAIL', name, info)
SN = [0]
async def sh(pg, name):
    SN[0] += 1; p = OUTD / ('%02d_%s.png' % (SN[0], name)); await pg.screenshot(path=str(p), scale='css'); L('shot', p.name); return p
async def boot2(p, port):
    b, ctx, pg = await newpage(p, port, SITE, errs)
    pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg); await J(pg, HUSH); await J(pg, "root.FFF_NO_TUT=1")
    return b, pg
async def close_menu(pg):
    """harness shim (the original helper is gone): close an open pause menu / shop so dialog taps are not swallowed; True if one was closed"""
    r = await J(pg, "(function(){var o=!!(window.W&&W.paused)||!!document.querySelector('#wshop.on');if(!o)return 0;try{if(window.FFF_S2MENUS&&FFF_S2MENUS.close)FFF_S2MENUS.close()}catch(e){}try{phClose()}catch(e){}return 1})()")
    return bool(r)
async def dlgtext(pg): return await J(pg, "(function(){var d=document.querySelector('#wdlg.on');return d?d.innerText.replace(/\\s+/g,' ').slice(0,200):''})()")
async def tapdlg(pg):
    c = await pg.evaluate(GK.TAPS)
    if c: await pg.touchscreen.tap(c[0], c[1])
    else: await pg.touchscreen.tap(195, 700)
async def tp(pg, x, y, ax=None, ay=None):
    await J(pg, "(function(){W.path=[];W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);try{resetTrail(W.ryo.x,W.ryo.y,0)}catch(e){};try{if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}}catch(e){};try{camera(true)}catch(e){};return 1})()" % (x, y, ax if ax is not None else x - 30, ay if ay is not None else y + 14))
STATE = "(function(){var S=c2S();var t=null;try{t=c2QT()}catch(e){t='ERR '+e.message}return {qa:S.qa,q:S.q&&S.qa?S.q[S.qa]:null,room:c2Room(),ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y)],aoi:W.aoi?[Math.round(W.aoi.x),Math.round(W.aoi.y)]:null,dlg:!!W.dlg,cut:!!W.cut,fight:!!W.dgFight,tgt:t&&t.lab?[t.lab,t.room||t.c2,Math.round(t.x),Math.round(t.y)]:t}})()"
async def st(pg): return await J(pg, STATE)
TAPS2 = GK.TAPS.replace('Next|Skip|Continue','Next|Continue')
async def play(pg, stop, n=300, shots=None, fights='win', quiet=False, wait=300):
    """tap whatever is on screen (dialog / buttons) until stop js is truthy. shots: {substring-of-dialog: name} one-shot stills.
    returns (stopped, texts)"""
    shots = dict(shots or {}); seen = []; idle = 0
    for i in range(n):
        if stop and await J(pg, stop): return True, seen
        if await J(pg, GK.INB):
            await pg.wait_for_timeout(1200)
            r = await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true' if (fights.pop(0) if isinstance(fights, list) and len(fights) > 1 else (fights[0] if isinstance(fights, list) else fights)) == 'win' else 'false')
            L('battle ended', fights, r); await pg.wait_for_timeout(1800); continue
        t = await dlgtext(pg)
        if t and (not seen or seen[-1] != t):
            seen.append(t)
            if not quiet: L('  dlg:', t[:110])
        for k in list(shots):
            if k in t: await pg.wait_for_timeout(500); await sh(pg, shots.pop(k))
        if await close_menu(pg): continue
        c = await pg.evaluate(TAPS2)
        if c: idle = 0; await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(wait)
        else: idle += 1; await pg.wait_for_timeout(250)
    return bool(not stop), seen

SETUP_HUNT = """(function(step){var S=c2S(),e=S.e;Object.assign(e,{arrive:1,gymIn:1,genji:1,roam:1,called:1,sumire:1,chbGenji:1,huntOn:1,lossArc:1,hbV:1,hbL:1,hbE:2,hbB:2,c2loss:3,hbLoss:2});
 S.q=S.q||{};S.qa='cq2_hunt';S.q.cq2_hunt=0;c2QSync();for(var i=1;i<=step;i++)c2QStep('cq2_hunt',i);save();return 1})"""
async def boot_hunt(p, port, step=3, path='balanced'):
    b, pg = await boot2(p, port)
    await pg.evaluate("WORLD_API.c2Begin(true)")
    await play(pg, "!!(c2S().e.arrive&&!W.cut&&!W.dlg&&c2S().qa)", 400, quiet=True)
    await J(pg, HUSH)
    await J(pg, "(function(){SAVE.bond=SAVE.bond||{};SAVE.bond.path='%s';SAVE.bond.lock=1;return 1})()" % path)
    await J(pg, "(%s)(%d)" % (SETUP_HUNT, step))
    await J(pg, "window.__fev=[];var f=FFF_UI.ev;FFF_UI.ev=function(k){try{window.__fev.push(String(k))}catch(e){}return f.apply(this,arguments)};1")
    return b, pg
