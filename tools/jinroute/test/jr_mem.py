"""jinroute MEMORY probe (WebKit iPhone 15, PSS sampler): kabu table, shadow replay, bath crew fight, Goda fight. Uses /workspace/crash-fix/probe/mem.py. Derived from jr_route.py; was: jinroute play-through: the whole Jin route from the handshake to the Report-to-Jin stop. PT_SPEED via env (4x; rerun failures at 1x). SITE=tree. OUT=shots."""
import asyncio, json, os, re, sys, time
os.environ.setdefault('SITE', '/workspace/jin-route/wt'); os.environ.setdefault('OUT', '/workspace/jin-route/shots/run')
sys.path.insert(0, '/workspace/waga-stealth/test')
from wslib import *
import wslib
from pathlib import Path
from playwright.async_api import async_playwright
sys.path.insert(0, '/workspace/crash-fix/probe')
from mem import Sampler
import mem
OUTD = Path(os.environ['OUT']); OUTD.mkdir(parents=True, exist_ok=True); wslib.OUTD = OUTD; pt_lib.OUT = OUTD
ONLY = os.environ.get('ONLY', '')
ST = "(function(){var S=c2S(),e=S.e;e.genji=1;e.c2sRep=1;e.roam=1;e.called=1;e.c2lMap=1;e.hbDone=1;e.huntOn=1;S.q.cq2_arrive=9;S.q.cq2_hunt=9;S.q.cq2_scout=9;S.q.cq2_word=0;S.q.cq2_locks=0;S.qa='cq2_locks';delete e.solo;delete e.run_fac;delete e.jr;try{c2QSync();c2sLocksSync()}catch(x){};save();return 1})()"
JEV = "(function(){if(window.__jrev)return 1;window.__jrev=1;window.__evs=[];var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:jr/.test(String(k)))window.__evs.push(String(k))}catch(e){}return e0.apply(this,arguments)};return 1})()"
async def jst(pg): return await J(pg, "FFF_JR.st()")
async def evs(pg): return await J(pg, "window.__evs||[]")
async def put(pg, x, y):
    await J(pg, "(function(){W.path=[];W.arrive=null;W.run=false;W.ryo.v=0;W.ryo.moving=false;W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}camera(true);return 1})()" % (x, y, x - 30, y + 24))
async def until(pg, cond, n=60, d=True):
    for i in range(n):
        if await J(pg, cond): return True
        if d: await drain(pg, 3)
        await pg.wait_for_timeout(250)
    return await J(pg, cond)
async def room_to(pg, k, at=None):
    await J(pg, "(function(){c2Go('%s'%s);return 1})()" % (k, (',' + json.dumps(at)) if at else ''))
    await until(pg, "c2Room()==='%s'" % k, 30); await pg.wait_for_timeout(900); await drain(pg, 6)
async def clear_room(pg, rk, tag):
    shots = 0
    for it in range(40):
        if await J(pg, "FFF_JR.roomClear('%s')" % rk): return True
        cur = await J(pg, "(function(){var C=FFF_JR.cur();if(!C||C.key!=='%s')return null;var L=C.crews.filter(function(c){return c.el}).map(function(c){var m=c.men.filter(function(s){return s.el.isConnected});return m.length?[c.c.id,c.c.rule,Math.round(m[0].x),Math.round(m[0].y)]:null}).filter(Boolean);var K=C.coll&&C.coll.s.el.isConnected?[Math.round(C.coll.s.x),Math.round(C.coll.s.y)]:null;return JSON.stringify({L:L,K:K})})()" % rk)
        if not cur: await pg.wait_for_timeout(400); continue
        cur = json.loads(cur) if isinstance(cur, str) else cur
        if cur['K']:
            if shots < 1: await put(pg, cur['K'][0], cur['K'][1] + 220); await pg.wait_for_timeout(600); await shot(pg, tag + '_collector'); shots += 1
            await put(pg, cur['K'][0], cur['K'][1] + 90)
        elif cur['L']:
            c = cur['L'][0]
            if it == 0: await put(pg, c[2], c[3] + 180); await pg.wait_for_timeout(500); await shot(pg, tag + '_crew_' + c[1])
            await put(pg, c[2], c[3] + 30)
        else: await pg.wait_for_timeout(600)
        await pg.wait_for_timeout(900); await drain(pg, 20); await pg.wait_for_timeout(700)
    return await J(pg, "FFF_JR.roomClear('%s')" % rk)

async def wk_newpage(p, port, site, errs):
    b = await p.webkit.launch(); dev = p.devices.get('iPhone 15') or p.devices['iPhone 14']; kw = dict(dev); kw.pop('default_browser_type', None)
    ctx = await b.new_context(**kw); pg = await ctx.new_page()
    html = open(os.path.join(site, 'index.html'), encoding='utf-8').read().replace('root.FFF_13U = { CONTEST', 'root.__ev=function(s){return eval(s)};root.FFF_13U = { CONTEST', 1)
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200])); pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3000)
    return b, ctx, pg
wslib.newpage = wk_newpage
S = Sampler()
def lab(x): S.label = x; L('LABEL', x)
async def hold(pg, label, ms=7000):
    lab(label); await pg.wait_for_timeout(ms)
async def main():
    async with async_playwright() as p:
        st = asyncio.create_task(S.run())
        lab('boot'); b, pg = await boot(p)
        await J(pg, JEV); await J(pg, ST); await J(pg, "c2sLock('neo')"); await pg.wait_for_timeout(1500)
        await until(pg, "FFF_JR.st()==='meet'", 80)
        await J(pg, "FFF_JR.go('table'); FFF_OPN.has('house')"); await J(pg, "c2Go('town',[3680,1700,0])"); await pg.wait_for_timeout(1200)
        await J(pg, "FFF_S2P6.enterRoom('gccard',[500,800,3])"); await until(pg, "c2Room()==='gccard'", 30); await pg.wait_for_timeout(1200); await drain(pg, 4)
        await hold(pg, 'card_room', 4000)
        await put(pg, 670, 640); await pg.wait_for_timeout(500)
        await J(pg, "c2ActC('gccard','jr_sit')")
        for i in range(200):
            if await J(pg, "!!document.getElementById('jrKabu')"): break
            await drain(pg, 1); await pg.wait_for_timeout(200)
        lab('kabu_table'); t0 = time.time(); hands = 0; slip = False
        for i in range(200):
            if not await J(pg, "!!document.getElementById('jrKabu')"): break
            if not slip and await J(pg, "!!document.querySelector('#jrKabu .slv')"): slip = True; await hold(pg, 'kabu_reveal', 3000); lab('kabu_table')
            c = await J(pg, "(function(){var b=document.querySelector('#jrKabu .bt button.hot')||document.querySelector('#jrKabu .bt button');if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
            if c: await pg.touchscreen.tap(c[0], c[1])
            await pg.wait_for_timeout(500)
        for i in range(200):
            if await J(pg, "!!document.getElementById('jrShadow')"): break
            await drain(pg, 1); await pg.wait_for_timeout(200)
        await hold(pg, 'shadow_replay', 6500)
        for i in range(3):
            c = await J(pg, "(function(){var b=document.querySelector('#jrShadow .tap');if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
            if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(400)
        for i in range(60):
            if await J(pg, "!!document.getElementById('jrMove')"): await hold(pg, 'new_move_card', 2500); await pg.touchscreen.tap(195, 420); break
            await pg.wait_for_timeout(250)
        await until(pg, "FFF_JR.st()==='gs'", 80)
        # a street with crews (Hustler Row) then the bathhouse
        lab('street_enter'); await J(pg, "c2Go('town',[3680,1700,0])"); await pg.wait_for_timeout(1500); await drain(pg, 4)
        for t in range(8):
            await until(pg, "!(W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.jrBusy||W.scr)", 40)
            await J(pg, "c2ActC('town','jr_gate_hr')")
            if await until(pg, "c2Room()==='jrhr'", 12): break
        await pg.wait_for_timeout(1500); await drain(pg, 4); await hold(pg, 'street_idle', 3000)
        cur = await J(pg, "(function(){var C=FFF_JR.cur();if(!C)return null;var L=C.crews.filter(function(c){return c.el}).map(function(c){var m=c.men.filter(function(s){return s.el.isConnected});return m.length?[c.id,c.rule,m[0].x,m[0].y]:null}).filter(Boolean);return JSON.stringify(L)})()")
        L('CREWS', cur)
        if cur:
            c = (json.loads(cur) if isinstance(cur, str) else cur)[0]; await put(pg, c[2], c[3] + 30)
            for i in range(60):
                if await J(pg, GK.INB): await hold(pg, 'street_crew_fight', 7000); break
                await pg.wait_for_timeout(250)
            await drain(pg, 6)
        # bathhouse crew fight
        await J(pg, "c2Act('exit')"); await until(pg, "c2Room()==='town'", 30); await pg.wait_for_timeout(1200)
        await J(pg, "(function(){var e=FFF_JR.J();e.tk={hr:1,wc:1,ud:1,ww:1,bt:1};FFF_JR.go('bath');return 1})()"); await pg.wait_for_timeout(600)
        await room_to(pg, 'sento'); await pg.wait_for_timeout(1500); await drain(pg, 4); await hold(pg, 'bath_idle', 3000)
        cur = await J(pg, "(function(){var C=FFF_JR.cur();if(!C)return null;var L=C.crews.filter(function(c){return c.el}).map(function(c){var m=c.men.filter(function(s){return s.el.isConnected});return m.length?[c.id,c.rule,m[0].x,m[0].y]:null}).filter(Boolean);return JSON.stringify(L)})()")
        L('BCREWS', cur)
        if cur:
            c = (json.loads(cur) if isinstance(cur, str) else cur)[0]; await put(pg, c[2], c[3] + 30)
            for i in range(60):
                if await J(pg, GK.INB): await hold(pg, 'bath_crew_fight', 7000); break
                await pg.wait_for_timeout(250)
            await drain(pg, 6)
        # Goda: jump straight to the boiler with the lamp done
        await J(pg, "(function(){var e=FFF_JR.J();e.bq={key:1,hirata:1,pa:1,lamp:1};return 1})()"); await room_to(pg, 'sento', [430, 700, 0]); await pg.wait_for_timeout(1500)
        await J(pg, "(function(){var C=FFF_JR.cur();if(C&&C.crews)C.crews.forEach(function(c){c.men.forEach(function(s){try{s.el.remove()}catch(e){}});c.el=null});return 1})()")
        await put(pg, 430, 700); await hold(pg, 'goda_idle', 2500); await put(pg, 430, 590)
        for i in range(40):
            if await J(pg, GK.INB): break
            await pg.wait_for_timeout(250)
        if not await J(pg, GK.INB): L('goda: contact did not start the fight, calling godaFight()'); await J(pg, "FFF_JR.godaFight()")
        for i in range(60):
            if await J(pg, GK.INB): await hold(pg, 'goda_fight', 8000); break
            await pg.wait_for_timeout(250)
        await drain(pg, 6); lab('after'); await pg.wait_for_timeout(2500)
        S.on = False; await asyncio.sleep(0.5)
        pk = S.peaks()
        for k, v in pk.items(): L('PEAK', k, v)
        json.dump({'rows': S.rows, 'peaks': pk, 'errs': errs}, open(str(OUTD / 'mem.json'), 'w'), indent=1)
        L('errs', errs[:6]); await b.close()
asyncio.run(main())
