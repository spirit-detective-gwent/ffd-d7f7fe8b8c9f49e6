#!/workspace/pwenv/bin/python3
"""Staged check of FFF_TKQ on the branch build: P1 marker, P2/P3 Masa + Jin streets, P4 Nails' Toll, P4b Genji, P4c Cheap Shot.
Sets save flags directly to jump between chain points, then plays each new fight through the real touch / fight / c2Back path (battles auto-won)."""
import asyncio, json, os, sys, time
sys.path.insert(0, '/workspace/ch1build/run'); import speed
sys.path.insert(0, '/workspace/ch1build/run/pt')
from pt_lib import *
import pt_lib
from pathlib import Path
from playwright.async_api import async_playwright
SITE = os.environ.get('SITE', '/workspace/takeover-quest/site'); OUTD = Path(os.environ.get('OUT', '/workspace/takeover-quest/shots/staged')); OUTD.mkdir(parents=True, exist_ok=True)
pt_lib.OUT = OUTD
errs = []; RES = []; SHOTS = set()
def L(*a): s = time.strftime('%H:%M:%S ') + ' '.join(str(x) for x in a); print(s, flush=True)
def ok(name, cond, info=''): RES.append((name, bool(cond))); L('CHECK', 'PASS' if cond else 'FAIL', name, info)
QT = "(function(){var t=c2QT();return t?{lab:t.lab,loc:t.loc,x:t.x,y:t.y,room:t.c2||t.room,qid:t.qid}:null})()"
async def tp(pg, x, y): await J(pg, "(function(){W.path=[];W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);try{camera(true)}catch(e){};return 1})()" % (x, y))
async def drain(pg, n=60, shotname=None):
    """tap through dialogs / stings / banners; auto-win battles (shot first)"""
    won = 0
    for i in range(n):
        if await J(pg, GK.INB):
            await pg.wait_for_timeout(1400)
            if shotname: await shot(pg, shotname)
            await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true'); won += 1; await pg.wait_for_timeout(1800); continue
        if await J(pg, "!!document.querySelector('#wlvc.on')"):
            c = await pg.evaluate("(()=>{var e=document.querySelector('#wlvc.on');var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"); await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(800); continue
        c = await pg.evaluate(GK.TAPS)
        if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(300); continue
        if await J(pg, "!!document.getElementById('nqsting')"):
            await pg.wait_for_timeout(2200); await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(2500); continue
        st = await J(pg, "!!(W.dlg||W.cut||W.busy||W.fading||W.dgFight)")
        if not st: return won
        await pg.wait_for_timeout(350)
    return won
async def settle(pg, maxms=7000):
    """wait until the dialogue text has finished typing (its text length stops changing)"""
    last, same = -1, 0
    for i in range(maxms // 250):
        n = await J(pg, "(function(){var d=document.querySelector('#wdlg');return d?d.innerText.length:-2})()")
        if n == last and n > 0: same += 1
        else: same = 0
        if same >= 3: return True
        last = n; await pg.wait_for_timeout(250)
    return False
SCRIPT = []
async def brief(pg, i, tag):
    """Nails' briefing / debrief i in the arcade (real c2LmBoss path), shots through the scene, then the Ryo/Aoi aside outside"""
    await J(pg, "window.__lines=[]")
    await J(pg, "c2Enter('arcade')"); await pg.wait_for_timeout(2500); await drain(pg, 20)
    ok('BRIEF %s due in the arcade' % tag, await J(pg, "FFF_TKQ.briefDue()") == i, str(await J(pg, "FFF_TKQ.briefDue()")))
    t = await J(pg, QT); ok('BRIEF %s marker on Nails' % tag, t and t.get('lab') == 'Nails', json.dumps(t, ensure_ascii=False))
    await tp(pg, 3372, 470); await pg.wait_for_timeout(900); await shot(pg, 'BRIEF_%s_0_room' % tag)
    await J(pg, "c2LmBoss('arcade')"); await pg.wait_for_timeout(700)
    n = 0
    for k in range(40):
        if not await J(pg, "!!(W.dlg||document.querySelector('#wdlg.on'))"): break
        if n in (0, 3, 6, 9): await pg.wait_for_timeout(800); await settle(pg); await shot(pg, 'BRIEF_%s_%d' % (tag, n + 1))
        c = await pg.evaluate(GK.TAPS)
        if c: await pg.touchscreen.tap(c[0], c[1])
        else: await pg.touchscreen.tap(195, 600)
        n += 1; await pg.wait_for_timeout(450)
    await drain(pg, 20)
    ok('BRIEF %s done -> briefed' % tag, await J(pg, "FFF_TKQ.briefed(%d)" % i))
    lines = await J(pg, "window.__lines.slice()") or []
    await J(pg, "window.__lines=[]")
    await J(pg, "c2Out('arcade')"); await pg.wait_for_timeout(2600)
    for k in range(12):
        if await J(pg, "!!(W.dlg||document.querySelector('#wdlg.on'))"): break
        await pg.wait_for_timeout(400)
    await pg.wait_for_timeout(600); await settle(pg); await shot(pg, 'BRIEF_%s_aside' % tag)
    await drain(pg, 30)
    aside = await J(pg, "window.__lines.slice()") or []
    ok('BRIEF %s aside played outside' % tag, len(aside) >= 2, json.dumps(aside, ensure_ascii=False))
    SCRIPT.append((tag, lines, aside)); L('  SCRIPT', tag, json.dumps(lines, ensure_ascii=False), '| ASIDE', json.dumps(aside, ensure_ascii=False))
    t = await J(pg, QT); L('  marker after %s' % tag, json.dumps(t, ensure_ascii=False)); return t
async def watch(pg):
    """background watcher: shoots the red street wash, the map flip sting and the bike scout the moment they show"""
    seen = {'flash': 0, 'sting': 0, 'scout': 0}
    while True:
        try:
            st = await pg.evaluate("(function(){var L=window.FFF_TKQ&&FFF_TKQ.live?FFF_TKQ.live():{};return {flash:!!L.flash,scout:!!L.scout,sting:!!document.getElementById('nqsting')}})()")
            for k in ('flash', 'scout', 'sting'):
                if st.get(k) and seen[k] < 12:
                    seen[k] += 1; await asyncio.sleep(0.5 if k == 'flash' else 0.25 if k != 'sting' else 1.6)
                    if k == 'scout':
                        for z in range(30):
                            if await pg.evaluate("!!document.querySelector('#wdlg.on')"): break
                            await asyncio.sleep(0.15)
                        await settle(pg, 5000)
                    await shot(pg, 'live_%s_%d' % (k, seen[k]))
                    await asyncio.sleep(1.0 if k == 'flash' else 0.4)
        except Exception as e:
            pass
        await asyncio.sleep(0.12)
async def mapshot(pg, name):
    r = await J(pg, "(function(){try{ pause('map'); return 'map' }catch(e){return e.message}})()")
    await pg.wait_for_timeout(900); p = await shot(pg, name); await close_menu(pg); await pg.wait_for_timeout(400); return r
async def street(pg, sid, label):
    await J(pg, "window.__lines=[]")
    c = await J(pg, "(function(){var f=(W.dgF||[]).filter(function(o){return o.tk&&o.crew==='%s'&&!o.gone});return f.map(function(o){return [Math.round(o.s.x),Math.round(o.s.y),o.id,walkableAt(o.s.x,o.s.y)?1:0]})})()" % sid)
    ok('crew %s spawned (<=3, on the street)' % sid, c and 0 < len(c) <= 3 and all(q[3] for q in c), json.dumps(c))
    if not c: return
    t = await J(pg, QT); L('  marker', json.dumps(t, ensure_ascii=False))
    await tp(pg, c[0][0] - 150, c[0][1]); await pg.wait_for_timeout(700); await shot(pg, 'street_%s_before' % label)
    for k in range(14):
        if await J(pg, "!!(W.dlg||document.querySelector('#wdlg.on'))"): break
        await pg.wait_for_timeout(300)
    await pg.wait_for_timeout(700); await settle(pg, 5000); await shot(pg, 'street_%s_pre' % label); await drain(pg, 40)
    rid0 = sid[3:]
    if rid0 in ('br', 'mi', 'qy', 'ap'):
        ln = await J(pg, "window.__lines.slice()") or []
        ok('street %s shopkeeper pre-beat played' % rid0, any(l.startswith('npc_') for l in ln) or await J(pg, "!!(c2S().e.tk||{})['p_%s']" % rid0), json.dumps(ln[:3], ensure_ascii=False))
    for k in range(30):
        q = await J(pg, "(function(){var f=(W.dgF||[]).filter(function(o){return o.tk&&o.crew==='%s'&&!o.gone})[0];return f?[f.s.x,f.s.y]:null})()" % sid)
        if not q: break
        if await J(pg, "!!W.dgFight") or await J(pg, GK.INB):
            w0 = await drain(pg, 90, 'battle_%s' % label); continue
        await tp(pg, int(q[0]) - 20, int(q[1])); await pg.wait_for_timeout(300)
    w = len(await J(pg, "JSON.stringify((window.__tkb||[]).filter(function(b){return b.tkk==='%s'&&b.w}))" % sid) or [])
    ok('street %s fought and won' % sid, w >= 1, 'battles=%d' % w)
    rid = sid[3:]
    for k in range(40):
        await pg.wait_for_timeout(700); await drain(pg, 60)
        if await J(pg, "!!(c2S().e.tk||{})['w_%s']" % rid) and (rid not in ('br', 'mi', 'qy', 'ap') or await J(pg, "!!(c2S().e.tk||{})['r_%s']" % rid)):
            calm = 0
            for z in range(3):
                if await J(pg, "!!(W.dlg||W.cut||W.dgFight||document.getElementById('nqsting')||document.querySelector('#wdlg.on'))"): break
                calm += 1; await pg.wait_for_timeout(700)
            if calm == 3: break
    await pg.wait_for_timeout(300)
    if rid in ('br', 'mi', 'qy', 'ap'):
        ln = await J(pg, "window.__lines.slice()") or []
        ok('street %s shopkeeper reaction + Flip/Aoi line' % rid, sum(1 for l in ln if l.startswith('npc_')) >= 2 and any(l.startswith(('n13flip', 'aoi', 'ryo')) for l in ln), json.dumps(ln[-4:], ensure_ascii=False))
        ok('street %s red flip stamped, no posted crew' % rid, await J(pg, "!!(c2S().e.tk||{})['w_%s'] && FFF_TKQ.tally().won>=5 && !(FFF_QS.ZONES||[]).some(function(z){return /^tk_/.test(z.id)&&z.posts&&z.posts.length})" % rid))
    await shot(pg, 'street_%s_after' % label)
    L('  after', json.dumps(await J(pg, "(function(){var S=c2S();return {f:Object.keys(S.f).filter(function(k){return /^tk_/.test(k)}),tk:S.e.tk,log:(window.__tkb||[]).slice(-3),evs:FFF_UI.ST.events.filter(function(e){return /tk:fight|c2v2:fight|match:start|dg:touch|world:fight/.test(e)}).slice(-8),busy:[!!W.dgFight,!!W.dlg,!!W.busy,!!W.cut,!!W.fading,!!W.paused,!!W.c2busy]}})()")))
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, SITE, errs)
        pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
        pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:200]))
        await pg.touchscreen.tap(195, 420)
        asyncio.get_event_loop().create_task(watch(pg))
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg); await J(pg, HUSH); await J(pg, "root.FFF_NO_TUT=1"); await J(pg, "root.FFF_TK_CHEAP=%s" % ('1' if os.environ.get('CHEAP') else '0'))
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 12); await close_menu(pg)
        await J(pg, "(function(){var b0=c2Back;c2Back=function(w,st){try{(window.__tkb=window.__tkb||[]).push({w:w,esc:st&&st.escaped,tkk:st&&st.ctx&&st.ctx.tkk,dgks:st&&st.ctx&&st.ctx.dgks})}catch(e){}return b0.apply(this,arguments)};return 1})()")
        await J(pg, "(function(){var s0=scene;scene=function(id,pre,done,i){try{(window.__lines=window.__lines||[]).push.apply(window.__lines,(pathLines(pre)||[]).map(function(l){return (l[0]||'')+': '+String(l[1]||'').replace(/<[^>]+>/g,'')}))}catch(e){}return s0.apply(this,arguments)};return 1})()")
        ok('tk module loaded', await J(pg, "!!window.FFF_TKQ"))
        # ---- P1: unsided Four Corners
        await J(pg, "(function(){var S=c2S();S.e.c2lMap=1;S.e.roam=1;S.e.called=1;if(S.q.cq2_locks==null)S.q.cq2_locks=0;S.qa='cq2_locks';save();return 1})()")
        t = await J(pg, QT); ok('P1 unsided marker = Wagashi row (Punks vs Riders)', t and t.get('lab') == 'Wagashi row', json.dumps(t, ensure_ascii=False))
        jd = await J(pg, "(function(){var d=questDetail('cq2_locks');return (d.rich||[]).slice(0,2).map(function(s){return s.state+':'+s.lab+' | '+(s.hint||'')})})()"); L('  journal', json.dumps(jd, ensure_ascii=False))
        ok('P1 journal says back Nails\u2019 Punks', jd and 'Punks' in jd[0])
        await tp(pg, 2400, 3190); await pg.wait_for_timeout(800); L('  map', await mapshot(pg, 'P1_map_marker_wagashi'))
        if os.environ.get('TOLL'):
            await J(pg, "(function(){var S=c2S(),e=S.e;e.run_fac='arc';e.seal_sento=e.sealIn_sento=e.seal_depot=e.sealIn_depot=1;e.tk={reg:0,w_br:1,w_mi:1,w_qy:1,w_ap:1,w_ch:1,w_es:1,w_ne:1,hSt:1,ySt:1};['cq2_n_meet','cq2_n_tin','cq2_n_look','cq2_nq_west','cq2_nq_cold','cq2_nq_paint','cq2_nq_door','cq2_nq_seal','cq2_s2_waga','cq2_s2_runs','cq2_s2_boat','cq2_s2_gar','cq2_s2_depot','cq2_tk_dep','cq2_tk_syn'].forEach(function(q){S.q[q]=9});save();return 1})()")
        else:
            # ---- side with the Punks, Goda + Wagashi done, Off Schedule done
            # ---- ORDER step 0: sided with the Punks, Nails intro done -> Masa first (Wagashi row from Flip)
            await J(pg, "(function(){var S=c2S(),e=S.e;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});S.qa='cq2_locks';e.n13corner=1;save();return 1})()")
            t = await J(pg, QT); ok('BRIEF b0 marker -> Nails before Masa', t and t.get('lab') == 'Nails', json.dumps(t, ensure_ascii=False))
            ok('BRIEF b0 Masa door shut before briefing', not await J(pg, "FFF_TK_PRE('depot')"))
            L('  map', await mapshot(pg, 'BRIEF_b0_map_marker_nails'))
            await brief(pg, 0, 'b0')
            await tp(pg, 2400, 3250); await pg.wait_for_timeout(2500); await drain(pg, 60)
            t = await J(pg, QT); L('  marker', json.dumps(t, ensure_ascii=False))
            ok('ORDER after intro: marker = Wagashi row / Masa, not Goda', t and not any(w in ((t.get('lab') or '') + (t.get('loc') or '')) for w in ('Udon', 'Kitsune-no-Yu', 'Gōda')), json.dumps(t, ensure_ascii=False))
            ok('ORDER sento + game doors shut before Masa', not await J(pg, "c2LmOpen('sento')") and not await J(pg, "c2LmOpen('game')"))
            L('  map', await mapshot(pg, 'ORDER1_map_after_intro_masa_first'))
            await J(pg, "(function(){var S=c2S(),e=S.e;S.q.cq2_s2_waga=9;e.nq=e.nq||{};e.nq.won=e.nq.won||{};e.nq.won.x3=1;S.qa='cq2_locks';save();return 1})()")
            await pg.wait_for_timeout(1500); await drain(pg, 40)
            t = await J(pg, QT); ok('ORDER after Wagashi row: still Masa, not Goda', t and not any(w in ((t.get('lab') or '') + (t.get('loc') or '')) for w in ('Udon', 'Kitsune-no-Yu', 'Gōda')), json.dumps(t, ensure_ascii=False))
            L('  map', await mapshot(pg, 'ORDER2_map_after_wagashi'))
            await J(pg, "(function(){var S=c2S(),e=S.e;['cq2_s2_runs','cq2_s2_boat','cq2_s2_gar'].forEach(function(q){S.q[q]=9});S.qa='cq2_locks';save();return 1})()")
            await tp(pg, 3610, 3360); await pg.wait_for_timeout(2500); await drain(pg, 80)
            st = await J(pg, "(function(){var S=c2S();return {qa:S.qa,dep:(S.e.tk||{}).dep,open:c2LmOpen('depot'),p4:FFF_S2P4.qDone(),tally:FFF_TKQ.tally()}})()"); L('  ', json.dumps(st))
            ok('P3 Riders\u2019 Ground opens after Off Schedule, depot shut', st['qa'] == 'cq2_tk_dep' and not st['open'] and not st['p4'])
            L('  map', await mapshot(pg, 'P3_map_marker_bridge'))
            await street(pg, 'tk_br', 'bridge'); await street(pg, 'tk_mi', 'minato')
            await street(pg, 'tk_qy', 'quay'); await street(pg, 'tk_ap', 'approach')
            st = await J(pg, "(function(){var S=c2S();return {q:S.q.cq2_tk_dep,qa:S.qa,open:c2LmOpen('depot'),p4:FFF_S2P4.qDone(),t:c2QT()&&c2QT().lab,won:Object.keys(S.e.nq.won).join(','),tally:FFF_TKQ.tally()}})()"); L('  ', json.dumps(st))
            ok('P3 Masa streets done -> yard door open', st['q'] == 9 and st['p4'], json.dumps(st))
            await tp(pg, 4300, 3700); await pg.wait_for_timeout(800); await shot(pg, 'P3_posts_approach')
            if os.environ.get('MASA'):
                # review re-shoots at a clean moment: the scout stopped by the Minato-so posts with his line fully typed; the red flip at its peak on the bridge
                await drain(pg, 30); await tp(pg, 4470, 3395); await pg.wait_for_timeout(1500)
                await J(pg, "FFF_TKQ.scoutRide()")
                for z in range(40):
                    if await J(pg, "!!document.querySelector('#wdlg.on') && FFF_TKQ.live().scout"): break
                    await pg.wait_for_timeout(150)
                await settle(pg); await shot(pg, 'REVIEW_bike_scout_typed')
                x0 = await J(pg, "FFF_TKQ.live().scout ? 1 : 0")
                for z in range(60):  # tap through his lines until 'He guns it' shows while he rides
                    tx = await J(pg, "(function(){var d=document.querySelector('#wdlg.on');return d?d.innerText:''})()")
                    if 'guns it' in (tx or ''): break
                    await pg.touchscreen.tap(195, 700); await pg.wait_for_timeout(500)
                live0 = await J(pg, "FFF_TKQ.live().scout"); await settle(pg, 3000); await shot(pg, 'REVIEW_bike_scout_moving')
                live1 = await J(pg, "FFF_TKQ.live().scout")
                ok('scout line "guns it" plays while he rides', 'guns it' in (tx or '') and live0 and live1, '%s %s' % (live0, live1))
                await drain(pg, 30)
                await tp(pg, 3611, 3470); await pg.wait_for_timeout(1500)
                await J(pg, "FFF_TKQ.flipWash()"); await pg.wait_for_timeout(650); await shot(pg, 'REVIEW_red_flip_peak_bridge'); await pg.wait_for_timeout(1800)
                L('ERRS', json.dumps(errs[:20])); ok('0 console errors', not errs, json.dumps(errs[:5])); await b.close(); L('SUMMARY', sum(1 for r in RES if r[1]), '/', len(RES)); return
            # ---- Masa sealed; Jin chain at the izakaya tip
            await J(pg, "(function(){var S=c2S(),e=S.e;e.seal_depot=1;e.sealIn_depot=1;S.q.cq2_s2_depot=9;S.qa='cq2_locks';save();return 1})()")
            t = await J(pg, QT); ok('BRIEF d1 marker -> Nails after Masa', t and t.get('lab') == 'Nails', json.dumps(t, ensure_ascii=False))
            ok('BRIEF d1 Goda chain shut until debrief', not await J(pg, "FFF_TK_PRE('sento')"))
            L('  map', await mapshot(pg, 'BRIEF_d1_map_marker_nails'))
            await brief(pg, 1, 'd1')
            await tp(pg, 1200, 3360); await pg.wait_for_timeout(2500); await drain(pg, 60)
            t = await J(pg, QT); L('  marker', json.dumps(t, ensure_ascii=False))
            ok('ORDER after Masa: marker = Goda side, Game Center shut', t and not any(w in ((t.get('lab') or '') + (t.get('loc') or '')) for w in ('Jin', 'Neon Game', 'depot', 'Depot')) and not await J(pg, "c2LmOpen('game')"), json.dumps(t, ensure_ascii=False))
            jd = await J(pg, "(function(){var d=questDetail('cq2_locks');return (d.rich||[]).filter(function(s){return s.state==='cur'}).map(function(s){return s.lab})})()"); L('  journal cur', json.dumps(jd, ensure_ascii=False))
            L('  map', await mapshot(pg, 'ORDER3_map_after_masa_goda_next'))
            await J(pg, "(function(){var S=c2S(),e=S.e;e.seal_sento=1;e.sealIn_sento=1;['cq2_nq_west','cq2_nq_cold','cq2_nq_paint','cq2_nq_door','cq2_nq_seal'].forEach(function(q){S.q[q]=9});e.nq.udon=1;S.qa='cq2_locks';save();return 1})()")
            t = await J(pg, QT); ok('BRIEF d2 marker -> Nails after Goda', t and t.get('lab') == 'Nails', json.dumps(t, ensure_ascii=False))
            await brief(pg, 2, 'd2')
            await tp(pg, 3600, 1700); await pg.wait_for_timeout(2500); await drain(pg, 60)
            t = await J(pg, QT); L('  marker after Goda', json.dumps(t, ensure_ascii=False)); L('  map', await mapshot(pg, 'ORDER4_map_after_goda_jin_next'))
            ok('ORDER after Goda: Jin next', t and any(w in ((t.get('lab') or '') + (t.get('loc') or '')) for w in ('Jin', 'Neon', 'Game', 'Strip', 'Chuo', 'ramen', 'Ramen', 'izakaya', 'Izakaya', 'Hotel', 'Kitsune')), json.dumps(t, ensure_ascii=False))
            await J(pg, "(function(){var S=c2S(),e=S.e;try{FFF_S2P6.qOpen();FFF_S2P6.setStg('izak')}catch(x){return x.message}S.qa='cq2_s2_jin';save();return 1})()")
            await tp(pg, 3600, 1700); await pg.wait_for_timeout(2500); await drain(pg, 80)
            st = await J(pg, "(function(){var S=c2S();return {qa:S.qa,syn:(S.e.tk||{}).syn,p6:FFF_S2P6.stg()}})()"); L('  ', json.dumps(st))
            if st.get('qa') != 'cq2_tk_syn':
                await J(pg, "c2ActC('town','lm_game')"); await pg.wait_for_timeout(600); await drain(pg, 40)
                st = await J(pg, "(function(){var S=c2S();return {qa:S.qa,syn:(S.e.tk||{}).syn,p6:FFF_S2P6.stg()}})()"); L('  after lm_game', json.dumps(st))
            ok('P3 Syndicate Streets opens at the izakaya stage', st['qa'] == 'cq2_tk_syn')
            await street(pg, 'tk_ch', 'chuo'); await street(pg, 'tk_es', 'eside'); await street(pg, 'tk_ne', 'northeast')
            st = await J(pg, "(function(){var S=c2S();return {q:S.q.cq2_tk_syn,gate:FFF_TKQ.synGate(),tally:FFF_TKQ.tally()}})()"); L('  ', json.dumps(st))
            ok('P3 Jin streets done -> Game Center floor open', st['q'] == 9 and not st['gate'])
        # ---- Jin sealed -> P2 marker at the arcade, P4 toll
        await J(pg, "(function(){var S=c2S(),e=S.e;e.seal_game=1;e.sealIn_game=1;e.ckSlip=1;try{FFF_S2P6.setStg('done');FFF_S2P6.qClose()}catch(x){}S.qa='cq2_locks';save();return 1})()")
        t = await J(pg, QT); ok('BRIEF d3 marker -> Nails after Jin, toll not live yet', t and t.get('lab') == 'Nails' and not await J(pg, "FFF_TKQ.tollLive ? FFF_TKQ.tollLive() : false"), json.dumps(t, ensure_ascii=False))
        await brief(pg, 3, 'd3')
        await tp(pg, 2600, 3360); await pg.wait_for_timeout(2500); await drain(pg, 80)
        t = await J(pg, QT); ok('P2 after 3rd seal marker = Nails\u2019 arcade', t and t.get('x') == 2180 and 'arcade' in (t.get('loc') or '').lower(), json.dumps(t, ensure_ascii=False))
        jd = await J(pg, "(function(){var d=questDetail('cq2_locks');return (d.rich||[]).filter(function(s){return s.state==='cur'}).map(function(s){return s.lab})})()"); ok('P2 journal Nails row current', jd and any('Nails' in x or 'arcade' in x.lower() for x in jd), json.dumps(jd, ensure_ascii=False))
        L('  map', await mapshot(pg, 'P2_map_marker_arcade'))
        await tp(pg, 2260, 3360); await pg.wait_for_timeout(1500); await shot(pg, 'P4_complaint')
        await drain(pg, 60)
        ok('P4 complaint -> gate', await J(pg, "FFF_TKQ.tollSt()") == 'gate')
        await J(pg, "c2Enter('arcade')"); await pg.wait_for_timeout(2500); await drain(pg, 30)
        L('  room', await J(pg, "c2Room()"), json.dumps(await J(pg, "(function(){return {tk:document.querySelectorAll('.wsp.tk,.tk').length,toll:FFF_TKQ.tollSt(),qa:c2S().qa,inside:W.inside&&W.inside.id,ferr:FFF_TKQ.ferr,evs:FFF_UI.ST.events.filter(function(e){return /tk:/.test(e)}).slice(-6)}})()")))
        for pr, x in (('a', 2000), ('b', 2720)):
            await tp(pg, x - 300, 470); await pg.wait_for_timeout(900); await shot(pg, 'P4_pair_%s_before' % pr)
            await tp(pg, x - 90, 470)
            for k in range(60):
                if await J(pg, "(window.__tkb||[]).some(function(b){return b.tkk==='tk_toll_%s'&&b.w})" % pr): break
                if await J(pg, GK.INB) or await J(pg, "!!(W.dlg||W.dgFight||W.cut)"):
                    await drain(pg, 60, 'battle_toll_pair_%s' % pr); continue
                await tp(pg, x - 90 + (k % 2) * 6, 470); await pg.wait_for_timeout(400)
            w = len(await J(pg, "JSON.stringify((window.__tkb||[]).filter(function(b){return b.tkk==='tk_toll_%s'&&b.w}))" % pr) or [])
            ok('P4 pair %s fight (2nd joins round 3)' % pr, w >= 1, json.dumps(await J(pg, "(function(){return {dbg:FFF_TKQ.dbg(),evs:FFF_UI.ST.events.filter(function(e){return /tk:|match:start|join/.test(e)}).slice(-6),toll:FFF_TKQ.tollSt(),f:Object.keys(c2S().f).filter(function(k){return /toll/.test(k)}),j:FFF_UI.ST.events.filter(function(e){return /join/.test(e)}).slice(-3)}})()")))
        ok('P4 booth clear -> boss', await J(pg, "FFF_TKQ.tollSt()") == 'boss')
        await tp(pg, 3300, 470); await pg.wait_for_timeout(900); await shot(pg, 'P4_nails_booth')
        await J(pg, "c2LmBoss('arcade')"); await pg.wait_for_timeout(600)
        w = 0
        for k in range(260):
            if await J(pg, "!!c2S().e.seal_arcade&&FFF_TKQ.tollSt()==='done'"): break
            if k in (3, 12): await shot(pg, 'P4_nails_scene_%d' % k)
            evn = await J(pg, "FFF_UI.ST.events.filter(function(e){return /c2:seal:arcade|tk:cheap:lesson|tk:toll:sealing/.test(e)}).join(',')") or ''
            for key, nm in (('tk:toll:sealing', 'P4_wisp_out'), ('c2:seal:arcade', 'P4_seal'), ('tk:cheap:lesson', 'P4c_cheap_lesson')):
                if key in evn and nm not in SHOTS: SHOTS.add(nm); await pg.wait_for_timeout(700); await shot(pg, nm)
            w += await drain(pg, 2, 'battle_nails' if not w else 'P4_after_%d' % k)
            await pg.wait_for_timeout(150)
        ok('P4 Nails fight', w >= 1, json.dumps(await J(pg, "FFF_UI.ST.events.filter(function(e){return /tk:|lm:|seal|match:start|music/.test(e)}).slice(-12)")))
        await pg.wait_for_timeout(1500); await drain(pg, 80)
        st = await J(pg, "(function(){var S=c2S();return {seal:S.e.seal_arcade,toll:FFF_TKQ.tollSt(),q:S.q.cq2_tk_toll,cheap:!!(SAVE.gsk&&SAVE.gsk.cheap),qa:S.qa,t:c2QT()&&c2QT().lab,tally:FFF_TKQ.tally()}})()"); L('  ', json.dumps(st))
        ok('P4 seal + quest closed', st['seal'] and st['q'] == 9)
        L('  NAILS LINES', json.dumps(await J(pg, "(window.__lines||[]).slice(-40)"), ensure_ascii=False))
        ok('P4c Cheap Shot taught by Nails (mock flag)' if os.environ.get('CHEAP') else 'P4c off: no lesson', st['cheap'] if os.environ.get('CHEAP') else True)
        # ---- P4b Genji
        await J(pg, "c2Go('gym')"); await pg.wait_for_timeout(2500); await drain(pg, 30)
        await J(pg, "window.__lines=[]"); await J(pg, "c2Genji()"); await pg.wait_for_timeout(500); await shot(pg, 'P4b_genji')
        await drain(pg, 120)
        st = await J(pg, "(function(){var e=c2S().e;return {roofTold:!!e.roofTold,inArc:!!e.sealIn_arcade,t:c2QT()&&c2QT().lab}})()"); L('  ', json.dumps(st))
        L('  GENJI LINES', json.dumps(await J(pg, "window.__lines"), ensure_ascii=False))
        if not st.get('roofTold'):
            await J(pg, "window.__lines=[]"); await J(pg, "c2Genji()"); await pg.wait_for_timeout(500); await shot(pg, 'P4b_genji_2'); await drain(pg, 120)
            L('  GENJI LINES 2', json.dumps(await J(pg, "window.__lines"), ensure_ascii=False))
            st = await J(pg, "(function(){var e=c2S().e;return {roofTold:!!e.roofTold,inArc:!!e.sealIn_arcade,t:c2QT()&&c2QT().lab}})()")
        ok('P4b Genji turn-in -> Tower step', st.get('roofTold') and st.get('inArc'), json.dumps(st))
        await J(pg, "c2Go('town')"); await pg.wait_for_timeout(2500); await drain(pg, 30)
        L('  map', await mapshot(pg, 'P4b_map_final'))
        L('ERRS', json.dumps(errs[:20]))
        ok('0 console errors', not errs, json.dumps(errs[:5]))
        await b.close()
    L('SUMMARY', sum(1 for r in RES if r[1]), '/', len(RES))
asyncio.run(main())
