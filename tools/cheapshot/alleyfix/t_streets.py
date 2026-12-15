#!/workspace/pwenv/bin/python3
"""alleyfix: every Ch2 stealth street (the alley-to-enemies transition) loads, can be entered from its town gate and completed.
Areas: waga (Wagashi Row), ms:bridge/minato/quay/approach, gs:ud/wc/hr/ww/bt, js:ch/es/ne/st.
Per area: [fresh] set the quest state a normal run has when the street opens -> engine active, quest pin on the gate, old town-map crews NOT spawned,
gate tap enters the street room (entry transition ready), finale runs, state done, back in town.
[reload] enter again mid-street, save, reload the page, continue -> the street is still open and enterable.
Run: STREETS=gs:ud,js:ch tools/alleyfix/t_streets.py   (PT_SPEED=4 ok; needs load < 6)"""
import asyncio, os, sys, json
from pathlib import Path
HERE = Path(__file__).resolve().parent
os.environ.setdefault('TREE', str(HERE.parent.parent))
sys.argv = [sys.argv[0], os.environ['TREE'] + '/index.html']
sys.path.insert(0, str(HERE))
import lib_ch2 as m
m.PORT = int(os.environ.get('PORT', '8945'))
ev, boot_ch2, skipall, HUSH, ok, serve, async_playwright = m.ev, m.boot_ch2, m.skipall, m.HUSH, m.ok, m.serve, m.async_playwright

BASE = """e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look','cq2_arrive','cq2_locks'].forEach(function(q){S.q[q]=9});S.qa='';e.n13='done';e.n13corner=1;e.tk=e.tk||{};e.tk.reg=1;
 SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;delete e.turfmap;"""
GSTATE = lambda sid, took: """(function(){var S=c2S(),e=S.e;""" + BASE + """e.seal_depot=1;e.tk.b0=1;e.tk.d1=1;e.ws={st:'done'};S.q.cq2_s2_waga=9;e.nq=e.nq||{};e.nq.won=e.nq.won||{};e.gs={tk:{}};
 ['ud','wc','hr','ww','bt'].forEach(function(k){delete e['gs_'+k]});
 var took=%s;took.forEach(function(k){e['gs_'+k]={st:'done'};e.gs.tk[k]=1});
 if(took.indexOf('ud')>=0){e.nq.udon=1;e.nq.udonFin=1;S.q.cq2_nq_west=0;S.q.cq2_nq_cold=0}
 if(took.indexOf('wc')>=0){S.q.cq2_nq_west=9;e.nq.won.west=1} if(took.indexOf('hr')>=0){S.q.cq2_nq_cold=9;e.nq.won.hotel=1}
 if(took.indexOf('ww')>=0){S.q.cq2_nq_paint=9;S.q.cq2_nq_door=0;e.nq.won.wall=1;e.gs.pairDone=1}
 e['gs_%s']={st:'on',intro:1};save();try{c2QSync()}catch(x){};return 1})()""" % (json.dumps(took), sid)
JSTATE = lambda sid, took: """(function(){var S=c2S(),e=S.e;""" + BASE + """e.seal_depot=1;e.seal_sento=1;delete e.seal_game;e.tk.b0=1;e.tk.d1=1;e.tk.d2=1;e.ws={st:'done'};S.q.cq2_s2_waga=9;
 ['ch','es','ne','st'].forEach(function(k){delete e['js_'+k];delete e.tk['w_'+k]});delete e.jsAlert;
 var took=%s;S.q.cq2_tk_syn=took.length>=3?2:took.length;e.tk.syn='%s';
 took.forEach(function(k){e['js_'+k]={st:'done'};e.tk['w_'+k]=1});e['js_%s']={st:'on',intro:1};save();try{c2QSync()}catch(x){};return 1})()""" % (json.dumps(took), sid, sid)
MSTATE = lambda sid, took: """(function(){var S=c2S(),e=S.e;""" + BASE + """e.ws={st:'done'};S.q.cq2_s2_waga=9;e.tk.b0=1;
 ['br','mi','qy','ap'].forEach(function(k){delete e.tk['w_'+k]});['bridge','minato','quay','approach'].forEach(function(k){delete e['ms_'+k]});delete e.msAlert;
 S.q.cq2_tk_dep=0;e.tk.dep='%s';%s save();try{c2QSync()}catch(x){};return 1})()""" % (
    {'bridge': 'br', 'minato': 'br', 'quay': 'qy', 'approach': 'ap'}[sid],
    {'bridge': '', 'minato': '', 'quay': "e.tk.w_br=1;e.tk.w_mi=1;", 'approach': "e.tk.w_br=1;e.tk.w_mi=1;e.tk.w_qy=1;"}[sid])
WSTATE = lambda sid, took: """(function(){var S=c2S(),e=S.e;""" + BASE + """e.ws={};delete S.q.cq2_s2_waga;FFF_S2.qOpen();FFF_S2.setStg('w1');save();try{c2QSync()}catch(x){};return 1})()"""

# area -> (namespace js, state js, active js, state-key js for done, street key)
def area(kind, sid):
    if kind == 'waga':
        return dict(NS='FFF_WST', st=WSTATE(sid, []), act="FFF_S2.qOn()&&FFF_S2.stg()==='wst'", done="(c2S().e.ws||{}).st==='done'", room='wst')
    if kind == 'ms':
        return dict(NS="FFF_MS.streets['%s']" % sid, st=MSTATE(sid, []), act="FFF_MS.active({'bridge':'br','minato':'mi','quay':'qy','approach':'ap'}['%s'])" % sid,
                    done="(c2S().e['ms_%s']||{}).st==='done'" % sid)
    if kind == 'gs':
        tk = {'ud': [], 'wc': ['ud'], 'hr': ['ud'], 'ww': ['ud', 'wc', 'hr'], 'bt': ['ud', 'wc', 'hr', 'ww']}[sid]
        return dict(NS="FFF_GS.streets['%s']" % sid, st=GSTATE(sid, tk), act="FFF_GS.active('%s')" % sid, done="(c2S().e['gs_%s']||{}).st==='done'" % sid)
    if kind == 'js':
        o = ['ch', 'es', 'ne', 'st']
        return dict(NS="FFF_JS.streets['%s']" % sid, st=JSTATE(sid, o[:o.index(sid)]), act="FFF_JS.active('%s')" % sid, done="(c2S().e['js_%s']||{}).st==='done'" % sid)
ALL = ['waga:w'] + ['ms:' + k for k in ('bridge', 'minato', 'quay', 'approach')] + ['gs:' + k for k in ('ud', 'wc', 'hr', 'ww', 'bt')] + ['js:' + k for k in ('ch', 'es', 'ne', 'st')]
PUT = "(function(x,y){W.path=[];W.ryo.x=x;W.ryo.y=y;place(W.ryo,0);if(W.aoi){W.aoi.x=x+30;W.aoi.y=y+30;place(W.aoi,0)}camera(true);return 1})"
NEXT = "(function(){var b=[...document.querySelectorAll('button')].filter(function(x){return /^(Next|OK|Continue)/.test((x.textContent||'').trim())&&x.offsetParent!==null})[0];if(b)b.click();return 1})()"
async def until(pg, js, ms=30000):
    t = 0
    while t < ms:
        if await ev(pg, js): return True
        await pg.wait_for_timeout(250); t += 250
        if t % 1000 == 0: await ev(pg, NEXT); await skipall(pg, 1)
    return False
async def one(p, tag, errs):
    kind, sid = tag.split(':'); A = area(kind, sid)
    NS = A['NS']; ns = 'FFF_WST' if kind == 'waga' else NS
    b, pg = await boot_ch2(p, errs, 'balanced')
    try:
        await ev(pg, "(function(){var _e=ev;ev=function(s){(window.__evs=window.__evs||[]).push(String(s));return _e.apply(this,arguments)};return 1})()")
        await ev(pg, "c2Go('town',[2560,3300,0]);1"); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        await ev(pg, A['st']); await pg.wait_for_timeout(2500); await skipall(pg, 5); await ev(pg, HUSH)
        ok(tag + ' fresh: engine loaded', await ev(pg, "!!(%s)" % ns))
        ok(tag + ' fresh: quest state makes the street active', await ev(pg, A['act']))
        gate = await ev(pg, "(function(){var N=%s;var g=N.STREET?N.STREET.gate:(window.FFF_WST&&FFF_WST.STREET.gate);return g?g.at:null})()" % ns)
        spot = await ev(pg, "(function(){var N=%s;var g=(N.STREET||{}).gate;var s=(INT.c2_town.spots||[]).filter(function(s){return /gate/.test(s.id)&&g&&s.at&&s.at[0]===g.at[0]&&s.at[1]===g.at[1]})[0];return s?s.id:null})()" % ns)
        ok(tag + ' fresh: the town gate spot exists', bool(spot), (gate, spot))
        if not spot: return
        await ev(pg, PUT + "(%d,%d)" % (gate[0], gate[1] + 30)); await pg.wait_for_timeout(600); await ev(pg, HUSH)
        old = await ev(pg, "JSON.stringify((W.dgF||[]).filter(function(o){return !o.gone&&/^(tk_(br|mi|qy|ap|ch|es|ne|st)_|s2_[wx]|gs[uwhlb]_|nq_)/.test(o.key||'')}).map(function(o){return o.key}))")
        ok(tag + ' fresh: no old town-map crew for this street', old == '[]', old)
        SH = os.environ.get('SHOTS'); fn = tag.replace(':', '_')
        if SH:  # let any queued Map-screen paint (forced test state) close first, so the street itself shows
            await ev(pg, "(function(){try{var E0=c2S().e;if(E0.seal_depot){E0.ns=E0.ns||{};E0.ns.takeover=1;E0.ns.takeoverDone=1;E0.ns.turfPainted=1}var t=E0.turfmap;if(t){t.pend={};t.shown=t.shown||{};(t.order||[]).concat(Object.keys(t.cap||{})).forEach(function(k){t.shown[k]=t.shown[k]||Date.now()})}}catch(e){}return 1})()")  # forced test state only: old captures count as already shown
            calm = 0
            for i in range(70):
                q = await ev(pg, "!!document.querySelector('#wpause.on,#nqsting')||/TERRITORY \\+|FREIGHT YARDS/i.test(document.body.innerText||'')||Object.keys((c2S().e.turfmap||{}).pend||{}).some(function(k){return c2S().e.turfmap.pend[k]})")
                calm = 0 if q else calm + 1
                if calm >= 5: break
                await pg.wait_for_timeout(500)
                if q and i % 4 == 3: await pg.touchscreen.tap(195, 420)
            await ev(pg, HUSH); await ev(pg, PUT + "(%d,%d)" % (gate[0], gate[1] + 90)); await pg.wait_for_timeout(1500)
            await pg.screenshot(path='%s/%s_1_street.png' % (SH, fn))
        r = await ev(pg, "String(c2ActC('town','%s'))" % spot)
        ok(tag + ' fresh: tapping the gate takes the street (new transition)', r == 'true', r)
        if SH: await pg.wait_for_timeout(900); await pg.screenshot(path='%s/%s_2_transition.png' % (SH, fn))
        rd = await until(pg, "(%s).ready()" % ns, 45000)
        men = await ev(pg, "(function(){var M=(%s).MEN||[];return M.filter(function(f){return f&&f.s&&f.s.el&&f.s.el.isConnected&&!f.gone&&!f.down}).length})()" % ns)
        ok(tag + ' fresh: enemies are inside the street map', rd and men > 0 and await ev(pg, "c2Room()!=='town'"), {'men': men, 'room': await ev(pg, "c2Room()")})
        if SH and rd:
            for i in range(8): await ev(pg, NEXT); await skipall(pg, 1); await pg.wait_for_timeout(300)
            await ev(pg, HUSH); await pg.wait_for_timeout(800); await pg.screenshot(path='%s/%s_3_map.png' % (SH, fn))
            if os.environ.get('SHOTONLY'): return
        ok(tag + ' fresh: entry transition finishes, street playable', rd, await ev(pg, "JSON.stringify({room:c2Room(),seq:(%s).seq&&(%s).seq()})" % (ns, ns)))
        if not rd: return
        room1 = await ev(pg, "c2Room()")
        # reload mid-street
        await ev(pg, "save();1"); await pg.wait_for_timeout(500)
        await pg.reload(timeout=120000); await pg.wait_for_function('()=>!!window.WORLD_API', timeout=90000); await pg.wait_for_timeout(2500)
        await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500); await skipall(pg); await ev(pg, "root.FFF_NO_TUT=1"); await ev(pg, HUSH)
        s = await ev(pg, "JSON.stringify({ch:SAVE.chapter,room:(typeof c2Room==='function'&&c2S())?c2Room():null,n13:c2S().e.n13,run:c2S().e.run_fac})")
        await ev(pg, "(function(){var _e=ev;ev=function(s){(window.__evs=window.__evs||[]).push(String(s));return _e.apply(this,arguments)};return 1})()")
        loaded = '"run":"arc"' in s
        ok(tag + ' reload: the mid-street save loads', loaded, s)
        if loaded:
            if await ev(pg, "c2Room()") != 'town': await ev(pg, "c2Go('town',[%d,%d,0]);1" % (gate[0], gate[1] + 60)); await pg.wait_for_timeout(1500)
            await ev(pg, HUSH); await pg.wait_for_timeout(1500)
            ok(tag + ' reload: still active after the reload', await ev(pg, A['act']))
            await ev(pg, PUT + "(%d,%d)" % (gate[0], gate[1] + 30)); await pg.wait_for_timeout(600)
            r2 = await ev(pg, "String(c2ActC('town','%s'))" % spot)
            ok(tag + ' reload: gate takes the street again', r2 == 'true', r2)
            rd2 = await until(pg, "(%s).ready()" % ns, 45000)
            ok(tag + ' reload: street playable again', rd2)
            men2 = await ev(pg, "(function(){var M=(%s).MEN||[];return M.filter(function(f){return f&&f.s&&f.s.el&&f.s.el.isConnected&&!f.gone&&!f.down}).length})()" % ns)
            ok(tag + ' reload: enemies are inside the street map again', men2 > 0, men2)
        else:
            await b.close(); return
        # complete
        await ev(pg, "(function(){var N=%s;N.finale();return 1})()" % ns)
        dn = await until(pg, A['done'] + "&&c2Room()==='town'", 60000)
        ok(tag + ' complete: finale -> street done and back in town', dn, await ev(pg, "JSON.stringify({room:c2Room(),dn:%s})" % A['done']))
        await ev(pg, HUSH)
        gone = False
        for i in range(14):  # the Map screen opens by itself after the pull-up (brush + seal); the player taps it closed
            if await until(pg, "!(%s)" % A['act'], 2000): gone = True; break
            await pg.touchscreen.tap(195, 420)
        ok(tag + ' complete: street no longer active', gone)
    finally:
        try: await b.close()
        except Exception: pass
async def main():
    srv = serve(m.PORT, str(Path(os.environ['TREE'])))
    sel = os.environ.get('STREETS'); tags = sel.split(',') if sel else ALL
    errs = []
    async with async_playwright() as p:
        for tag in tags:
            try: await one(p, tag, errs)
            except Exception as ex: ok(tag + ' harness exception', False, repr(ex)[:300])
    ok('no page errors', not errs, errs[:3])
    bad = [r for r in m.RES if not r[0]]
    print(f'{len(m.RES) - len(bad)}/{len(m.RES)} passed'); sys.exit(1 if bad else 0)
if __name__ == '__main__': asyncio.run(main())
