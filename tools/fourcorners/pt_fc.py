#!/workspace/pwenv/bin/python3
"""FFF_FC harness (four-corners). PT_SPEED=4 by default from the caller (rerun failures at 1x; no scooter chase here).
Checks: Kame-jii on the Lantern Alley corner (turned, glow, full body, cart); the Hunting Ban tripwire (x=2180, off-lane walk-back, spin+point,
lines, back to the wall, once); the three-day wake-up (new lines, the two-frame flashback, reframe, Flame line); the c2sFifth bookkeeping
(solo flag, Word + Four Corners close, Fifth Line opens; run_fac keeps solo off); each crew's lock-in with Four Corners open; the payoff hook
(town-wide clear, Kame-jii recovered, Aoi's Ch1 line) + the Toll auto-wire event; journal shot; 0 console errors."""
import asyncio, json, os, sys, time
_TE = __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))), 'testenv')  # tools/testenv (was /workspace/ch1build/run)
sys.path.insert(0, _TE + '/ch1run'); import speed
sys.path.insert(0, _TE + '/ch1run/pt')
from pt_lib import *
import pt_lib
from pathlib import Path
from playwright.async_api import async_playwright
SITE = os.environ.get('SITE', '/workspace/four-corners/site'); OUTD = Path(os.environ.get('OUT', '/workspace/four-corners/shots/run')); OUTD.mkdir(parents=True, exist_ok=True)
errs = []; RES = []
def L(*a): print(time.strftime('%H:%M:%S ') + ' '.join(str(x) for x in a), flush=True)
def ok(name, cond, info=''): RES.append((name, bool(cond))); L('CHECK', 'PASS' if cond else 'FAIL', name, info)
SN = [0]
async def shot(pg, name):
    SN[0] += 1; p = OUTD / ('%02d_%s.png' % (SN[0], name)); await pg.screenshot(path=str(p), scale='css'); L('shot', p); return p
async def tp(pg, x, y, ax=None, ay=None):
    await J(pg, "(function(){W.path=[];W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);try{resetTrail(W.ryo.x,W.ryo.y,0)}catch(e){};try{if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}}catch(e){};try{camera(true)}catch(e){};return 1})()" % (x, y, ax if ax is not None else x - 40, ay if ay is not None else y + 8))
async def settle(pg, maxms=7000):
    last, same = -1, 0
    for i in range(maxms // 200):
        n = await J(pg, "(function(){var d=document.querySelector('#wdlg');return d&&d.classList.contains('on')?d.innerText.length:-2})()")
        if n == last and n > 0: same += 1
        else: same = 0
        if same >= 3: return True
        last = n; await pg.wait_for_timeout(200)
    return False
async def tapdlg(pg):
    c = await pg.evaluate(GK.TAPS)
    if c: await pg.touchscreen.tap(c[0], c[1])
    else: await pg.touchscreen.tap(195, 700)
async def dlgtext(pg): return await J(pg, "(function(){var d=document.querySelector('#wdlg.on');return d?d.innerText.replace(/\\s+/g,' ').slice(0,160):''})()")
async def tap_until(pg, cond, n=120, shots=None):
    shots = dict(shots or {})
    for i in range(n):
        if await J(pg, cond): return True
        t = await dlgtext(pg)
        for k in list(shots):
            if k in t: await settle(pg); await shot(pg, shots.pop(k))
        if await J(pg, "!!document.querySelector('#wdlg.on')"): await tapdlg(pg); await pg.wait_for_timeout(260)
        else: await pg.wait_for_timeout(200)
    return await J(pg, cond)
LINES = "(function(){var s0=scene;scene=function(id,pre,done,i){try{(window.__lines=window.__lines||[]).push.apply(window.__lines,(pathLines(pre)||[]).map(function(l){return (l[0]||'')+': '+String(l[1]||'').replace(/<[^>]+>/g,'')}))}catch(e){}return s0.apply(this,arguments)};return 1})()"
EVS = "(function(){window.__fev=[];var f=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:(fc|c2:quest|c2:lock|chb:wake|c2:fifth)/.test(String(k)))window.__fev.push(String(k))}catch(e){}return f.apply(this,arguments)};return 1})()"
async def boot(p, port):
    b, ctx, pg = await newpage(p, port, SITE, errs)
    pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg); await J(pg, HUSH); await J(pg, "root.FFF_NO_TUT=1")
    await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 12); await tap_until(pg, "!!c2S().e.arrive&&!W.cut&&!W.dlg&&!document.querySelector('#wdlg.on')", 300); await close_menu(pg)  # tap the whole Ch2 arrival cinematic through (its cards have no Skip button) so it can't start mid-test
    await J(pg, LINES); await J(pg, EVS)
    return b, pg
async def quiet(pg):
    for i in range(30):
        if not await J(pg, "!!document.querySelector('#wcomment.on')||[].some.call(document.querySelectorAll('body *'),function(x){return x.children.length===0&&/NEW QUEST|QUEST COMPLETE|LOCKED IN/.test(x.textContent)&&x.offsetParent&&getComputedStyle(x).opacity!=='0'&&x.getBoundingClientRect().height>0})"): break
        await pg.wait_for_timeout(250)
async def main():
    port = serve(SITE); only = os.environ.get('ONLY', '')
    async with async_playwright() as p:
        # ================= A: Kame-jii + the Hunting Ban plant + the wake-up =================
        if not only or 'A' in only:
            b, pg = await boot(p, port)
            ok('fc module loaded', await J(pg, "!!(window.FFF_FC&&FFF_FC.v)"))
            lk = json.dumps(await J(pg, "C2SC.locks"), ensure_ascii=False); ok('C2SC.locks softened (hint, no order)', 'start with whoever runs it' in lk and 'go hunt' not in lk, lk[-160:])
            await tp(pg, 2250, 2716); await pg.wait_for_timeout(900)
            k = await J(pg, "(function(){var s=FFF_FC.K.s;if(!s)return null;return {x:s.x,y:s.y,who:s.el.dataset.who,turn:s.el.classList.contains('fcTurn'),dir:String(s.loop?s.loop.row:s.el.getAttribute('data-dir')),cart:!!(FFF_FC.K.cart&&FFF_FC.K.cart.parentNode),h:s.el.offsetHeight}})()")
            L('kame', json.dumps(k))
            ok('Kame-jii on the Lantern Alley corner, turned + purple', k and k['who'] == 'fc_kameP' and k['turn'] and k['cart'])
            ok('he faces the wall (back row)', k and k['dir'] == '3', k and k['dir'])
            ok('sheets load (idle/map/fig + cart)', await pg.evaluate("""async(u)=>{const r=await Promise.all(u.map(x=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i.naturalWidth>0);i.onerror=()=>ok(false);i.src=x})));return r.every(Boolean)}""", await J(pg, "['fc_kameP_idle','fc_kame_idle','fc_kame_walk','fc_kame_fig','fc_kameP_fig','fc_kame_cart_off','fc_kame_cart_on'].map(function(k){return IMG[k]})")))
            await J(pg, "window.__setSpeed&&window.__setSpeed(1)"); speed.WF[0] = 1
            await quiet(pg); await pg.wait_for_timeout(600); await quiet(pg)
            await shot(pg, 'kame_turned_lane')
            await J(pg, "window.__setSpeed&&window.__setSpeed(window.__ts.base)"); speed.WF[0] = speed.F
            # the hunt (CH2BAN step 0) and the tripwire: cross x=2180 OFF the lane (north plaza) -> walk-back onto the lane
            await J(pg, "window.__setSpeed&&window.__setSpeed(1)"); speed.WF[0] = 1  # the plant at 1x (camera pan + lamp fade)
            await J(pg, "(function(){window.__portSeen='';var t=setInterval(function(){var d=document.querySelector('#wdlg.on .pt2, #wdlg.on .sh i, #wdlg.on [style*=portraits]');if(d){var u=d.style.backgroundImage||'';if(/fc_kame/.test(u)&&window.__portSeen.indexOf(u)<0)window.__portSeen+=u}},120);setTimeout(function(){clearInterval(t)},60000);return 1})()")
            await J(pg, "(function(){var S=c2S();S.e.huntOn=1;S.e.lossArc=1;S.q.cq2_hunt=0;S.qa='cq2_hunt';try{c2QSync()}catch(e){};window.__lines=[];return 1})()")
            await tp(pg, 2060, 2712); await pg.wait_for_timeout(500)
            ok('no beat before the line', not await J(pg, "!!E_fc()".replace('E_fc()', "c2S().e.hbNoodle")))
            await tp(pg, 2196, 2712); await pg.wait_for_timeout(600)
            ok('tripwire fired', await J(pg, "!!c2S().e.hbNoodle"))
            ry = await J(pg, "[W.ryo.x,W.ryo.y]"); ok('walk-back onto the lane', 2680 <= ry[1] <= 2758, json.dumps(ry))
            await settle(pg); await shot(pg, 'plant_narration')
            ph = None
            for i in range(60):
                ph = await J(pg, "FFF_FC.phase||''")
                if ph == 'point': break
                if await J(pg, "!!document.querySelector('#wdlg.on')"): await tapdlg(pg); await pg.wait_for_timeout(300)
                else: await pg.wait_for_timeout(120)
            ok('spin -> point', ph == 'point', ph)
            d2 = await J(pg, "String(FFF_FC.K.s.loop?FFF_FC.K.s.loop.row:FFF_FC.K.s.el.getAttribute('data-dir'))"); ok('pointing at Ryo (side row, point sheet)', d2 in ('1', '2'), d2)
            grp = await J(pg, "(function(){function sc(s){var r=s.el.getBoundingClientRect();return [Math.round(r.left+r.width/2),Math.round(r.bottom)]}return {k:sc(FFF_FC.K.s),r:sc(W.ryo),a:W.aoi?sc(W.aoi):null}})()")
            gx = sum(v[0] for v in grp.values() if v) / max(1, len([v for v in grp.values() if v]))
            ok('camera centred on the group', abs(gx - 195) < 50, gx)
            ok('Aoi visible for the beat', await J(pg, "!!W.aoi&&getComputedStyle(W.aoi.el).visibility!=='hidden'"))
            ok('Ryo, Aoi and him all on screen for the beat', all(v and 0 < v[0] < 390 and 60 < v[1] < 600 for v in grp.values()), json.dumps(grp))
            got = await tap_until(pg, "!FFF_FC.phase&&!W.cut&&!W.fcBusy", 60, {'I see you': 'kame_spin_point', 'crazy': 'plant_brushoff'})
            ok('his painted pointing portrait in the dialogue box', 'fc_kameP_neutral' in (await J(pg, "window.__portSeen||''")), await J(pg, "window.__portSeen||''"))
            ok('plant finished, Ryo free', got)
            ln = await J(pg, "window.__lines.slice()"); L('  LINES', json.dumps(ln, ensure_ascii=False))
            ok('his line "I see you… I\'m watching…"', any('I see you' in x for x in ln) and any('watching' in x for x in ln))
            ok('Aoi notices', any(x.startswith('aoi:') and 'dark' in x for x in ln))
            ok('Ryo brushes him off', any(x.startswith('ryo:') and ('crazy' in x.lower()) for x in ln))
            ok('back to the wall after', await J(pg, "String(FFF_FC.K.s.loop?FFF_FC.K.s.loop.row:FFF_FC.K.s.el.getAttribute('data-dir'))") == '3')
            await tp(pg, 2120, 2712); await pg.wait_for_timeout(400); await tp(pg, 2240, 2712); await pg.wait_for_timeout(500)
            ok('once only', not await J(pg, "!!W.cut||FFF_FC.phase==='spin'"))
            ok('camera restored to Ryo, lamp gone', await J(pg, "!W.camFocus&&!document.querySelector('.fcLamp')"))
            await J(pg, "window.__setSpeed&&window.__setSpeed(window.__ts.base)"); speed.WF[0] = speed.F
            # ---- the three-day wake-up
            await J(pg, "window.__lines=[];try{window.__setSpeed&&window.__setSpeed(1)}catch(e){};CH2BAN.threeDays()"); speed.WF[0] = 1  # the wake-up + flashback card at 1x (CSS fades are real-time)
            fl = False; f2 = False
            for i in range(700):  # the staged wake (ch2-arrival) has extra rows; 260 polls ran out mid-scene
                ph = await J(pg, "FFF_FC.phase||''")
                if ph == 'flash':
                    if not fl: fl = True; await pg.wait_for_timeout(420); await shot(pg, 'flashback_f1')
                    if not f2 and await J(pg, "!!FFF_FC.flashF2"): f2 = True; await pg.wait_for_timeout(500); await shot(pg, 'flashback_f2')
                    await pg.wait_for_timeout(120); continue
                t = await dlgtext(pg)
                if 'close the door' in t and not os.path.exists(str(OUTD / 'wake_door.flag')): await settle(pg); await shot(pg, 'wake_close_the_door'); open(OUTD / 'wake_door.flag', 'w').write('1')
                if 'ran past everything' in t and not os.path.exists(str(OUTD / 'wake_ran.flag')): await settle(pg); await shot(pg, 'wake_ran_past'); open(OUTD / 'wake_ran.flag', 'w').write('1')
                if await J(pg, "!!(c2S().e.lesPend)"): break
                if await J(pg, "!!document.querySelector('#wdlg.on')"): await tapdlg(pg); await pg.wait_for_timeout(240)
                else: await pg.wait_for_timeout(200)
            for f in ('wake_door.flag', 'wake_ran.flag'):
                try: os.remove(OUTD / f)
                except Exception: pass
            ln = await J(pg, "window.__lines.slice()"); L('  WAKE', json.dumps(ln, ensure_ascii=False))
            ok('flashback card played (2 frames)', fl and f2)
            for need in ['ran past everything he left behind', 'I told you to look at him', 'The same dark. A different face.', 'But Ban is a hand.', 'the way Gouki fed on your school', 'settle a grudge', 'close the door', 'for them', 'staying for them', 'Get up.']:
                ok('wake line: ' + need, any(need in x for x in ln))
            ok('no "fox fire" anywhere', not any('fox fire' in x.lower() for x in ln))
            ok('cut line gone ("I can\u2019t fix that.")', not any('fix that' in x for x in ln))
            ok('kept cot line', any('can\u2019t even open a door' in x for x in ln))
            await J(pg, "window.__setSpeed&&window.__setSpeed(window.__ts.base)"); speed.WF[0] = speed.F
            ok('lesson follows', await J(pg, "c2S().e.lesPend==='assist'||!!W.chbSend"))
            await b.close()
        # ================= B: the journal + c2sFifth + crew lock-ins =================
        if not only or 'B' in only:
            b, pg = await boot(p, port)
            ST = "(function(fac){var S=c2S(),e=S.e;e.genji=1;e.c2sRep=1;e.roam=1;e.called=1;e.c2lMap=1;e.hbDone=1;e.huntOn=1;S.q.cq2_hunt=9;S.q.cq2_scout=9;S.q.cq2_word=0;S.q.cq2_locks=0;S.qa='cq2_locks';delete e.solo;delete e.run_fac;delete e.fcBranch;delete e.ckSlip;delete e.roofTold;C2LMK.forEach(function(k){delete e['seal_'+k];delete e['sealIn_'+k]});if(fac)e.run_fac=fac;try{c2QSync();c2sLocksSync()}catch(x){};save();return 1})"
            await J(pg, ST + "('')")
            # journal: Four Corners open, with a crew + two seals in
            await J(pg, "(function(){var e=c2S().e;e.run_fac='arc';e.seal_arcade=1;e.seal_game=1;c2sLocksSync();return c2S().q.cq2_locks})()")
            st = await J(pg, "c2S().q.cq2_locks"); ok('Four Corners steps record (crew + 2 seals -> step 3)', st == 3, st)
            await quiet(pg); await J(pg, "W.jq='cq2_locks';pause('journal')"); await pg.wait_for_timeout(900)
            ok('journal detail open (Four Corners)', 'Four Corners' in (await J(pg, "(document.getElementById('wpause')||{}).innerText||''")))
            await shot(pg, 'journal_four_corners')
            await J(pg, "W.jq=null")
            jd = await J(pg, "(function(){var d=questDetail('cq2_locks');return (d.rich||d.steps||[]).map(function(s){return typeof s==='string'?s:(s.state+':'+s.lab)})})()"); L('  journal', json.dumps(jd, ensure_ascii=False))
            await close_menu(pg); await J(pg, "(function(){try{pause()}catch(e){};return 1})()"); await close_menu(pg)
            for _i in range(4):  # the toggle above can leave the Menu open (Menu hold freezes the game clock, so the Fifth Line scene never advances): close it until W.paused is off
                if not await J(pg, "!!(W.paused||window.FFF_MENU_OPEN)"): break
                await close_menu(pg); await pg.wait_for_timeout(500)
            # c2sFifth, solo run
            for fac, nm in (('', 'solo'), ('bat', 'crew')):
                await J(pg, ST + "('%s')" % fac)
                await J(pg, "(function(){var e=c2S().e;C2LMK.forEach(function(k){e['seal_'+k]=1;e['sealIn_'+k]=1});e.ckSlip=1;c2sLocksSync();window.__lines=[];c2sFifth([]);return 1})()")
                await tap_until(pg, "!!c2S().e.roofTold&&!document.querySelector('#wdlg.on')&&!W.dlg", 200)  # wait for the scene's done callback (roofTold), not just a gap between cards
                q = await J(pg, "(function(){var S=c2S();return {w:S.q.cq2_word,l:S.q.cq2_locks,f:S.q.cq2_fifth,qa:S.qa,solo:!!S.e.solo,roof:!!S.e.roofTold}})()"); L('  fifth', nm, json.dumps(q))
                ok('fifth (%s): A Word for Genji closed' % nm, q['w'] == 9); ok('fifth (%s): Four Corners closed (ready for the Tower)' % nm, q['l'] == 9)
                ok('fifth (%s): The Fifth Line open + tracked' % nm, q['f'] == 0 and q['qa'] == 'cq2_fifth')
                ok('fifth (%s): solo flag %s' % (nm, 'set' if nm == 'solo' else 'not set'), q['solo'] == (nm == 'solo'))
                ok('fifth (%s): scene ran (roofTold)' % nm, q['roof'])
            # Four Corners stays open through a crew lock-in; each crew's branch starts from it
            for f in ('arc', 'bat', 'neo', 'dep'):
                await J(pg, ST + "('')")
                before = await J(pg, "c2S().q")
                await J(pg, "c2sLock('%s')" % f); await pg.wait_for_timeout(600)
                await tap_until(pg, "!document.querySelector('#wdlg.on')", 20)
                aft = await J(pg, "(function(){var S=c2S();return {q:S.q,fac:S.e.run_fac,qa:S.qa}})()")
                bq = dict(before); new = {k: v for k, v in aft['q'].items() if k not in bq}
                L('  lock', f, 'new quests', json.dumps(new), 'qa', aft['qa'])
                ok('lock %s: Four Corners still open' % f, aft['q'].get('cq2_locks') not in (None, 9))
                ok('lock %s: step 1 (crew) recorded' % f, (aft['q'].get('cq2_locks') or 0) >= 1, aft['q'].get('cq2_locks'))
                FC_BR = await J(pg, "(window.FFF_FC&&FFF_FC.branch)?FFF_FC.branch():null")
                L('  NOTE lock %s: no branch route in ch1-int yet; FFF_FC.BRANCH.%s is the starter hook (fired: %s)' % (f, f, await J(pg, "window.__fev.filter(function(k){return /branch/.test(k)}).slice(-1)[0]||''")))
            await b.close()
        # ================= C: the payoff hook =================
        if not only or 'C' in only:
            b, pg = await boot(p, port)
            await J(pg, "(function(){var e=c2S().e;e.run_fac='arc';save();return 1})()")
            await tp(pg, 2240, 2716); await pg.wait_for_timeout(800)
            ok('turned before the fall', await J(pg, "FFF_FC.K.mode")=='turned')
            await J(pg, "window.__setSpeed&&window.__setSpeed(1)"); speed.WF[0] = 1  # the clear (glow fades) at 1x
            await quiet(pg)
            await J(pg, "window.__lines=[];FFF_UI.ev('world:tk:toll:done')")
            for i in range(40):
                if await J(pg, "!!document.querySelector('#wdlg.on')"): break
                await pg.wait_for_timeout(200)
            ok('Toll event auto-wires the clear', await J(pg, "c2S().e.fcClear==='arc'"))
            await settle(pg); await shot(pg, 'clear_narration')
            got = await tap_until(pg, "!W.fcBusy&&!document.querySelector('#wdlg.on')", 40, {'Gouki fell': 'clear_aoi_gouki'})
            ln = await J(pg, "window.__lines.slice()"); L('  CLEAR', json.dumps(ln, ensure_ascii=False))
            ok('clear lines: Aoi Ch1 callback + Ryo', any('When Gouki fell, the ones he still had his hooks in woke up' in x for x in ln) and any('Same thing here' in x for x in ln))
            ok('no old-man exchange', not any('lantern go out' in x or 'old man' in x.lower() for x in ln))
            await pg.wait_for_timeout(900)
            k = await J(pg, "(function(){var s=FFF_FC.K.s;return s?{who:s.el.dataset.who,turn:s.el.classList.contains('fcTurn'),dir:String(s.loop?s.loop.row:s.el.getAttribute('data-dir'))}:null})()")
            ok('Kame-jii recovered (own sheet, no glow, faces the street)', k and k['who'] == 'fc_kame' and not k['turn'] and k['dir'] == '0', json.dumps(k))
            await quiet(pg); await J(pg, "(function(){try{W.camFocus=[FFF_FC.K.s,W.ryo];camera(true)}catch(e){}return 1})()"); await pg.wait_for_timeout(400)
            await quiet(pg); await shot(pg, 'kame_recovered')
            await J(pg, "window.__setSpeed&&window.__setSpeed(window.__ts.base)"); speed.WF[0] = speed.F
            ok('fires once', not await J(pg, "FFF_FC.helpedBossDown('arc')"))
            # a non-Nails branch via the named hook (fresh flags)
            await J(pg, "(function(){var e=c2S().e;delete e.fcClear;delete e.kameOk;e.run_fac='bat';window.__lines=[];FFF_FC.drop();return 1})()"); await pg.wait_for_timeout(500)
            ok('re-turned for the hook test', await J(pg, "FFF_FC.K.mode") == 'turned')
            await J(pg, "FFF_FC.helpedBossDown()"); await tap_until(pg, "!W.fcBusy&&!document.querySelector('#wdlg.on')", 40)
            ln = await J(pg, "window.__lines.slice()")
            ok('Gōda branch clear narration', any('owners on the kerbs stand up' in x for x in ln), json.dumps(ln[:2], ensure_ascii=False))
            await b.close()
        L('errors', json.dumps(errs[:12]))
        ok('0 console errors', len(errs) == 0, len(errs))
        L('SUMMARY', sum(1 for r in RES if r[1]), '/', len(RES), 'passed; FAILS:', [r[0] for r in RES if not r[1]])
if __name__ == "__main__": asyncio.run(main())
