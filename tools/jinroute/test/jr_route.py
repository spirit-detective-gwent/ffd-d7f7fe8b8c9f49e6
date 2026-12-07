"""jinroute play-through: the whole Jin route from the handshake to the Report-to-Jin stop. PT_SPEED via env (4x; rerun failures at 1x). SITE=tree. OUT=shots."""
import asyncio, json, os, re, sys, time
os.environ.setdefault('SITE', '/workspace/jin-route/wt'); os.environ.setdefault('OUT', '/workspace/jin-route/shots/run')
sys.path.insert(0, '/workspace/waga-stealth/test')
from wslib import *
import wslib
from pathlib import Path
from playwright.async_api import async_playwright
OUTD = Path(os.environ['OUT']); OUTD.mkdir(parents=True, exist_ok=True); wslib.OUTD = OUTD; pt_lib.OUT = OUTD
ONLY = os.environ.get('ONLY', '')
SPD1 = os.environ.get('PT_SPEED', '1') in ('1', '')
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
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        await J(pg, JEV)
        pg.on('response', lambda r: (r.status >= 400) and L('HTTP', r.status, r.url[-120:]))
        ok('ready', await J(pg, "!!(window.FFF_JR&&FFF_JR.installed)&&!root.__JR_ERR"), await J(pg, "String(root.__JR_ERR||'')"))
        await J(pg, ST); await J(pg, "c2sLock('neo')"); await pg.wait_for_timeout(1500)
        ok('lock:branch', await jst(pg) in ('chip', 'meet'), await jst(pg))
        ok('lock:house_held', not await J(pg, "FFF_OPN.has('house')"))
        await until(pg, "FFF_JR.st()==='meet'", 80)
        ok('chip:met', await jst(pg) == 'meet', await jst(pg))
        await put(pg, 3080, 1900); await pg.wait_for_timeout(800); await shot(pg, 'club_jin_chip')
        await put(pg, 3080, 1770); await until(pg, "FFF_JR.st()==='cup'", 60)
        ok('meet:done', await jst(pg) == 'cup', await jst(pg))
        await room_to(pg, 'izak'); await pg.wait_for_timeout(1200); await drain(pg, 6); await shot(pg, 'izak_cup')
        await put(pg, 640, 650); await until(pg, "FFF_JR.st()==='gc'", 60); L('EVS', (await evs(pg))[-12:])
        ok('cup:won', await jst(pg) == 'gc', await jst(pg))
        await J(pg, "c2Go('town',[%d,%d,0])" % (3680, 1700)); await pg.wait_for_timeout(1200)
        await room_to(pg, 'gc'); await until(pg, "FFF_JR.st()==='table'", 40)
        ok('gc:ogata', await jst(pg) == 'table', await jst(pg))
        await J(pg, "FFF_S2P6.enterRoom('gccard',[500,800,3])"); await until(pg, "c2Room()==='gccard'", 30); await pg.wait_for_timeout(1200); await drain(pg, 4)
        ok('card:sit_tag', await J(pg, "c2Tags(W.inside.id,INT[W.inside.id]).some(function(t){return /jr_sit/.test(t.key)})"))
        await put(pg, 670, 640); await pg.wait_for_timeout(500); await shot(pg, 'card_room_table')
        await J(pg, "c2ActC('gccard','jr_sit')")
        for i in range(200):
            if await J(pg, "!!document.getElementById('jrKabu')"): break
            await drain(pg, 1); await pg.wait_for_timeout(200)
        slipshot = False; hands = 0
        for i in range(200):
            if not await J(pg, "!!document.getElementById('jrKabu')"): break
            if not slipshot and await J(pg, "!!document.querySelector('#jrKabu .slv')"):
                await pg.wait_for_timeout(1500); await shot(pg, 'kabu_trick_reveal'); slipshot = True
            c = await J(pg, "(function(){var b=document.querySelector('#jrKabu .bt button.hot')||document.querySelector('#jrKabu .bt button');if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
            if c: await pg.touchscreen.tap(c[0], c[1])
            await pg.wait_for_timeout(500)
        ok('kabu:slip_seen', await J(pg, "!!FFF_JR.J().slip"))
        ok('kabu:five_hands', await J(pg, "(FFF_JR.J().kabu||{}).log&&FFF_JR.J().kabu.log.length===5"), await J(pg, "JSON.stringify(FFF_JR.J().kabu)"))
        got = set()
        for i in range(400):
            if await J(pg, "!!document.querySelector('#jrShadow .tap')"): break
            if await J(pg, "!!document.getElementById('jrShadow')"):
                if 'drop' not in got and await J(pg, "!!document.querySelector('#jrShadow .fig.drop')"):
                    await pg.wait_for_timeout(1100 if SPD1 else 500); await shot(pg, 'shadow_replay_arm_drop'); got.add('drop')
                if 'up' not in got and await J(pg, "!!document.querySelector('#jrShadow .fig.up')"):
                    await pg.wait_for_timeout(1000 if SPD1 else 500); await shot(pg, 'shadow_replay_glowing_7'); got.add('up')
                await pg.wait_for_timeout(100); continue
            await drain(pg, 1); await pg.wait_for_timeout(200)
        ok('shadow:frames', got == {'drop', 'up'}, sorted(got))
        await shot(pg, 'shadow_replay')
        for i in range(3):
            c = await J(pg, "(function(){var b=document.querySelector('#jrShadow .tap');if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
            if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(400)
        for i in range(60):
            if await J(pg, "!!document.getElementById('jrMove')"): await pg.wait_for_timeout(700); await shot(pg, 'new_move_house_rules'); await pg.touchscreen.tap(195, 420); break
            await pg.wait_for_timeout(250)
        await until(pg, "FFF_JR.st()==='gs'", 80)
        ok('learn:house_granted', await J(pg, "FFF_OPN.has('house')"))
        ok('b0:done', await jst(pg) == 'gs', await jst(pg))
        ok('ace:held', not await J(pg, "FFF_OPN.has('ace')"))
        await J(pg, "c2Go('town',[3680,1700,0])"); await pg.wait_for_timeout(1500); await drain(pg, 4)
        for sid in ('hr', 'wc', 'ud', 'ww', 'bt'):
            ok('gate:%s:active' % sid, await J(pg, "FFF_JR.active('%s')" % sid))
            ok('gate:%s:tag' % sid, await J(pg, "c2Tags('c2_town',INT.c2_town).some(function(t){return t.key==='c2_town:jr_gate_%s'})" % sid))
            for t in range(8):
                await until(pg, "!(W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.jrBusy||W.scr)", 40)
                await J(pg, "c2ActC('town','jr_gate_%s')" % sid)
                if await until(pg, "c2Room()==='jr%s'" % sid, 12): break
            await pg.wait_for_timeout(1200); await drain(pg, 4)
            ok('street:%s:enter' % sid, await J(pg, "c2Room()") == 'jr' + sid)
            ok('street:%s:max3' % sid, await J(pg, "FFF_JR.cur().crews.every(function(c){return c.men.length<=3})"))
            await shot(pg, 'street_%s_entry' % sid)
            cl = await clear_room(pg, 'jr' + sid, 'st_' + sid)
            ok('street:%s:clear' % sid, cl)
            await until(pg, "!!FFF_JR.J().tk['%s']" % sid, 40)
            ok('street:%s:taken' % sid, await J(pg, "!!FFF_JR.J().tk['%s']" % sid))
            await J(pg, "c2Act('exit')"); await until(pg, "c2Room()==='town'", 30); await pg.wait_for_timeout(1500); await drain(pg, 10)
            await until(pg, "!W.jrBusy", 30)
        ok('bath:stage', await jst(pg) == 'bath', await jst(pg))
        ok('memory:canvas_freed', await J(pg, "!document.getElementById('jrRoom')"))
        await room_to(pg, 'sento'); await pg.wait_for_timeout(1200)
        ok('bath:no_old_guards', await J(pg, "!(W.dgF||[]).some(function(f){return /^lm_sento/.test(f.key)})"))
        await shot(pg, 'bath_genkan')
        ok('bath:sento', await clear_room(pg, 'sento', 'bath_sento'))
        await J(pg, "c2ActC('sento','nq_w_staff')"); await until(pg, "c2Room()==='sentoU'", 30); await pg.wait_for_timeout(1200)
        ok('bath:sentoU', await clear_room(pg, 'sentoU', 'bath_staff'))
        await J(pg, "c2ActC('sentoU','nq_tome')"); await drain(pg, 10); ok('bq:key', await J(pg, "!!FFF_JR.J().bq.key"))
        await J(pg, "c2ActC('sentoU','gb_hirata')"); await drain(pg, 10); ok('bq:hirata', await J(pg, "!!FFF_JR.J().bq.hirata"))
        await J(pg, "c2ActC('sentoU','nq_w_up')"); await until(pg, "c2Room()==='sentoK'", 30); await pg.wait_for_timeout(1200)
        ok('bath:sentoK', await clear_room(pg, 'sentoK', 'bath_up'))
        await drain(pg, 10); await J(pg, "c2ActC('sentoK','gb_pa')"); await drain(pg, 10); ok('bq:pa', await J(pg, "!!FFF_JR.J().bq.pa"))
        ok('bq:lamp', await until(pg, "!!FFF_JR.J().bq.lamp", 30))
        await J(pg, "c2ActC('sentoK','nq_w_chute')"); await until(pg, "c2Room()==='sento'", 30); await pg.wait_for_timeout(1500); await drain(pg, 4)
        await put(pg, 430, 700); await pg.wait_for_timeout(500); await shot(pg, 'goda_boiler')
        await put(pg, 430, 590)
        for i in range(60):
            if await J(pg, GK.INB): await pg.wait_for_timeout(1500); await shot(pg, 'goda_fight'); break
            await drain(pg, 1, win=True) if not await J(pg, GK.INB) else None
            await pg.wait_for_timeout(250)
        await until(pg, "FFF_JR.st()==='report'", 80)
        ok('goda:down', await J(pg, "!!FFF_JR.J().goda"))
        ok('medal:taken', await J(pg, "!!c2S().e.seal_sento"))
        ok('ace:still_held', not await J(pg, "FFF_OPN.has('ace')"))
        ok('report:quest', await until(pg, "c2S().qa==='cq2_j_report'", 40), await J(pg, "c2S().qa"))
        await until(pg, "c2Room()==='town'&&!W.dlg", 30); await pg.wait_for_timeout(1500); await shot(pg, 'stop_report_to_jin')
        ok('noerr', len(errs) == 0, errs[:6])
        await b.close()
    n = sum(1 for r in RES if r[1]); L('RESULT', '%d/%d' % (n, len(RES)), 'FAILS:', [r[0] for r in RES if not r[1]])
asyncio.run(main())
