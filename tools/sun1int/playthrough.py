#!/workspace/pwenv/bin/python3
"""sun1-int driven playthrough, one page session: title -> New Game -> Ch1 opening + nurse -> Staff Walk annex (4 faculty rooms, foes)
-> Kitsune BOY (practice: open / play / Again / Shut off) + a challenger match with the post-match line -> the four relay bosses
-> Gouki finale -> Chapter card -> Ch2 arrival -> Ch2 fast-forward (rcfix state) -> Neon Game Center: Jin met, cabinet, prize counter,
prize room, Jin boss fight, seal. Real taps for dialogs / buttons; battles are finished with the engine's endMatch (a win), as the suites do.
Each step: shots, page errors, stuck dialog / cutscene lock, Ryo off-camera. usage: playthrough.py <tree> [outdir]"""
import asyncio, sys, json, time, os, re
ROOT = sys.argv[1]
if len(sys.argv) > 2: os.environ['PT_OUT'] = sys.argv[2]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pt_lib import *
OUT.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools'); from adv import adv as hadv
import importlib.util as _iu; _sp=_iu.spec_from_file_location('rch', os.path.join(ROOT, 'tools/rcfix/h.py')); RC=_iu.module_from_spec(_sp); _sp.loader.exec_module(RC)
from playwright.async_api import async_playwright
import importlib.util
spec = importlib.util.spec_from_file_location('ru', os.path.join(ROOT, 'tools/runup/test_runup.py'))
RU_SRC = open(os.path.join(ROOT, 'tools/runup/test_runup.py')).read()
RU_SETUP = RU_SRC[RU_SRC.index('def setup(boss, first):'):RU_SRC.index('STATE = """')]
RU_ADV = re.search(r'ADV = """(.*?)"""', RU_SRC, re.S).group(1)
_ns = {}; exec(RU_SETUP, _ns); ru_setup = _ns['setup']
STEPS = []
def step(name, okv, info=''):
    STEPS.append((name, bool(okv), info)); log(('PASS ' if okv else 'FAIL ') + name + ('' if okv else '  ' + str(info)[:300]))
class G:  # adapter so tools/ngpgouki/lib.py and the rcfix/jin flows run on this page
    def __init__(s, pg, errs): s.pg = pg; s.errs = errs
    async def ev(s, c): return await ev(s.pg, c)
    async def wait(s, ms): await s.pg.wait_for_timeout(ms)
    async def hush(s): await ev(s.pg, RC.HUSH)
    async def skipall(s, n=8): await skipall(s.pg, n)
    async def tap(s, x, y): await s.pg.touchscreen.tap(x, y)
    async def boot(s): return None
    async def shot(s, name, hush=True): return await shot(s.pg, name, hush)
    async def go(s, k, x=640, y=720, face=0): return await RC.Game.go(s, k, x, y, face)
G.adv = RC.Game.adv
async def tap_btn(pg, sel, rx):
    c = await pg.evaluate("([s,r])=>{var b=[...document.querySelectorAll(s)].find(e=>new RegExp(r).test(e.textContent)&&e.offsetParent!==null);if(!b)return null;var q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]}", [sel, rx])
    if c: await pg.touchscreen.tap(*c)
    return c
async def free_roam(pg, secs=90, name='open'):
    """tap through until the world is free (no dialog, no cut) for 3 s"""
    t0 = time.time(); free = 0; n = 0
    while time.time() - t0 < secs:
        okv, taps = await tap_through(pg, 30, name=name); n += len(taps)
        h = await health(pg)
        if h.get('paused') and not h.get('dlgOn'):  # the tap helper hit a menu button (e.g. an Equip tip): close the menu like a player
            await J(pg, "try{phClose()}catch(e){};1"); await pg.wait_for_timeout(500); h = await health(pg)
        if not h['dlg'] and not h['cut'] and not h['dlgOn'] and not h['game'] and not h['res']:
            free += 1
            if free >= 3: return True, n, h
        else: free = 0
        await pg.wait_for_timeout(1000)
    return False, n, await health(pg)
async def main():
    port = serve(ROOT); errs = []
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, errs)
        g = G(pg, errs)
        await pg.evaluate("window.__ev(\"(function(){var f0=fight;fight=function(a,b2,c){try{(window.__ctxs=window.__ctxs||[]).push({grp:a,boss:b2,ctx:c})}catch(e){}return f0.apply(this,arguments)};return 1})()\")")
        # ---------- 1 title ----------
        v = await J(pg, "JSON.stringify({v:(document.querySelector('#title .vtag')||{}).textContent,b:window.FFF_BUILD})")
        await shot(pg, 'ch1_title'); step('title shows v6.5.69 / FFF_BUILD v6569', v == {'v': 'v6.5.69', 'b': 'v6569'}, v)
        # ---------- 2 New Game: opening, first fights, nurse ----------
        await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(800)
        await pg.evaluate("WORLD_API.enter(false)"); await pg.wait_for_timeout(2500); await shot(pg, 'ch1_opening')
        okv, n, h = await free_roam(pg, 240, 'ch1_opening')
        await shot(pg, 'ch1_opening_free'); step('Ch1 opening plays through to free roam (%d taps)' % n, okv, h)
        if not okv: finding('softlock?', 'ch1_opening', 'world not free after 240 s: ' + json.dumps(h), await shot(pg, 'ch1_opening_STUCK'))
        sc = await J(pg, "JSON.stringify({sc:SAVE.sc,ch:SAVE.chapter,hp:SAVE.hp})"); log('after opening', sc)
        # nurse lesson (if the opening hands it to the player, walk in)
        if not (sc.get('sc') or {}).get('nurse'):
            r = await J(pg, "(function(){try{var p=PLACES.filter(function(q){return q.id==='nurse'})[0]; if(p){W.ryo.x=p.x;W.ryo.y=p.y+60;place(W.ryo,0);camera(true);} return p?'at':'none'}catch(e){return 'err '+e.message}})()")
            log('nurse place', r); await pg.wait_for_timeout(1500)
            okv, n, h = await free_roam(pg, 150, 'ch1_nurse'); await shot(pg, 'ch1_after_nurse')
        sc = await J(pg, "JSON.stringify({sc:SAVE.sc,mb:SAVE.mb})"); log('sc', sc)
        await settle_check(pg, 'ch1_opening')
        # ---------- 3 Staff Walk annex (faculty, 4 rooms) ----------
        await J(pg, "(function(){SAVE.hh=SAVE.hh||{};var h=SAVE.hh;h.tip=1;h.key=1;h.unl=h.unl||{ryo:1};h.qs=h.qs||{};h.beat=h.beat||{};h.bn=h.bn||[];h.cheats=h.cheats||{};h.bp=h.bp||{};h.named=h.named||{};h.gl=h.gl||{};save();return 1})()")
        ANNEX = ['ent', 'staff', 'print', 'prin'] if v.get('b') != 'v6568' else ['hall', 'office', 'copy', 'vp']  # live a9f63ee: the 6-room annex
        for k in ANNEX:
            r = await J(pg, "(function(){try{if(W.inside)intExit(true);FFF_SR.go('%s');return 'ok'}catch(e){return 'err '+e.message}})()" % k)
            await pg.wait_for_timeout(1800)
            nm = await J(pg, "(document.querySelector('#wloc,.wloc,#wtop .loc')||{}).textContent||''")
            await shot(pg, 'ch1_annex_%s' % k)
            okv, n, h = await free_roam(pg, 60, 'ch1_annex_%s' % k)
            foes = await J(pg, "JSON.stringify((W.dgF||[]).map(function(f){return f.key||f.id}))")
            step('annex room %s opens (%s), foes %s, settles' % (k, nm, foes), r == 'ok' and okv and h.get('room'), [r, h])
            await settle_check(pg, 'annex_' + k)
        await J(pg, "if(W.inside)intExit(true);1"); await pg.wait_for_timeout(1200)
        # ---------- 4 Kitsune BOY: practice (open / play / Again / Shut off) + Sota match with his line ----------
        await J(pg, "(function(){var h=SAVE.hh;h.own=1;h.taught=1;h.ann=1;h.sel='ryo';h.unl={ryo:1,aoi:1};save();return 1})()")
        await J(pg, "FFF_HH.practice();1"); await pg.wait_for_timeout(2600); await shot(pg, 'ch1_kboy_open')
        st = await J(pg, "FFF_HH.cur()?FFF_HH.cur().st():'closed'"); step('Kitsune BOY opens (practice)', st != 'closed', st)
        await pg.wait_for_timeout(2500); await shot(pg, 'ch1_kboy_playing')
        await J(pg, "FFF_HH.cur()&&FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(900); await shot(pg, 'ch1_kboy_result')
        a = await tap_btn(pg, '#j6hh .hhres button', 'Again'); await pg.wait_for_timeout(2200); await shot(pg, 'ch1_kboy_again')
        st = await J(pg, "FFF_HH.cur()?FFF_HH.cur().st():'closed'"); step('Again restarts the match', a and st not in ('closed', 'res'), st)
        if await J(pg, "!!(FFF_HH.cur()&&FFF_HH.cur().sys)"):
            await J(pg, "FFF_HH.cur().sys('start');1"); await pg.wait_for_timeout(500)
            s = await tap_btn(pg, '#j6hh .hhpan button', 'Shut off')
        else: s = await tap_btn(pg, '#j6hh .hhx', '.')  # live: the shell's close switch
        await pg.wait_for_timeout(1600); await shot(pg, 'ch1_kboy_shutoff')
        cl = await J(pg, "!FFF_HH.cur()&&!document.getElementById('j6hh')"); step('Shut off closes the console, world back', s and cl, [s, cl])
        await settle_check(pg, 'kboy')
        # Sota (his room hstaff), a real talk -> Play -> match -> Done -> his line
        await J(pg, "(function(){var C=FFF_HH.CH['sota'];if(W.inside)intExit(true);if(/^sf_/.test(C.id))fldGo(C.room);else intGo(C.id);return 1})()"); await pg.wait_for_timeout(1700); await ev(pg, HUSH)
        await J(pg, "var q=W.hhS.filter(function(r){return r.id==='sota'})[0]; if(q){W.ryo.x=q.talk[0]; W.ryo.y=q.talk[1]; place(W.ryo,0); camera(true);} W.tagSig=''; 1"); await pg.wait_for_timeout(800)
        await J(pg, "FFF_HH.talk('sota');1"); await pg.wait_for_timeout(800)
        for _ in range(8):
            if await J(pg, "[...document.querySelectorAll('#wdlg button')].some(function(e){return /^\\W*Play/.test(e.textContent)&&e.offsetParent!==null})"): break
            await J(pg, "(function(){var b=[...document.querySelectorAll('#wdlg button')].find(function(e){return /Next|OK/.test(e.textContent)&&e.offsetParent!==null});if(b)b.click();return 1})()"); await pg.wait_for_timeout(450)
        await shot(pg, 'ch1_sota_talk')
        c = await tap_btn(pg, '#wdlg button', '^\\W*Play'); await pg.wait_for_timeout(800)
        if await J(pg, "!!document.querySelector('#wdlg.hhbet')"): await tap_btn(pg, '#wdlg .d2-opt', 'No bet'); await pg.wait_for_timeout(700)
        await hadv(pg); await pg.wait_for_timeout(2500)
        st = await J(pg, "FFF_HH.cur()?FFF_HH.cur().st():'closed'"); await shot(pg, 'ch1_sota_match'); step('Sota match opens on the Kitsune BOY', st != 'closed', [c, st])
        await J(pg, "FFF_HH.cur()&&FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(800)
        await tap_btn(pg, '#j6hh .hhres button', 'Done'); await pg.wait_for_timeout(1500)
        for _ in range(30):
            t = await J(pg, "(function(){var d=document.getElementById('wdlg');return d&&/\\bon\\b/.test(d.className)?d.textContent:''})()")
            if t and '\u201d' in t: break
            await pg.wait_for_timeout(200)
        await shot(pg, 'ch1_sota_line'); step('Sota says his own line after the match', 'Soda' in (t or '') or 'taught you' in (t or ''), (t or '')[:160])
        await hadv(pg); await pg.wait_for_timeout(800); okv, n, h = await free_roam(pg, 60, 'ch1_sota_after'); await settle_check(pg, 'sota_after')
        await J(pg, "if(W.inside)intExit(true);1"); await pg.wait_for_timeout(1200)
        # ---------- 5 the four relay bosses ----------
        for boss in ['mb_lib', 'mb_art', 'mb_cafe', 'mb_field']:
            await ev(pg, RC.HUSH); await J(pg, "(function(){if(!W.inside)return 1;try{intExit(true)}catch(e){}return 1})()"); await pg.wait_for_timeout(600)
            info = await J(pg, ru_setup(boss, True)); await pg.wait_for_timeout(1200)
            t0 = time.time(); fought = False
            while time.time() - t0 < 70:
                if await J(pg, GK.INB): fought = True; break
                if await J(pg, "[...document.querySelectorAll('button')].some(function(b){return b.offsetParent&&b.textContent.trim()==='Fight'})"):
                    await shot(pg, 'ch1_%s_prompt' % boss)
                    await J(pg, "(function(){var b=[...document.querySelectorAll('button')].find(function(e){return e.textContent.trim()==='Fight'&&e.offsetParent});b.click();return 1})()")
                    await pg.wait_for_timeout(1500); continue
                await J(pg, RU_ADV); await pg.wait_for_timeout(220)
            step('%s: the fight starts' % boss, fought, info)
            if fought:
                await pg.wait_for_timeout(2500); await shot(pg, 'ch1_%s_battle' % boss)
                okv, n, h = await free_roam(pg, 120, 'ch1_' + boss)
                await shot(pg, 'ch1_%s_after' % boss)
                bt = await J(pg, "!!(SAVE.mb&&SAVE.mb['%s'])" % boss)
                step('%s: beaten, scenes play out, world free' % boss, bt and okv, h)
                await settle_check(pg, boss)
        # ---------- 6 Gouki -> Chapter card -> Ch2 ----------
        st = await J(pg, "JSON.stringify(SAVE.mb)"); log('mb', st)
        await g.ev(GK.CH1)
        fo, ar = await GK.to_arena(g); await shot(pg, 'ch1_gym_arena'); log('gym', fo, ar)
        ctxs, gst, card = await GK.finale(g, log=log)
        await pg.wait_for_timeout(1200); await shot(pg, 'ch1_chapter_card')
        step('Gouki finale -> Chapter One card (%d battles)' % len(ctxs or []), card, gst)
        okc, c2 = await GK.to_ch2(g); await pg.wait_for_timeout(2000); await shot(pg, 'ch2_arrival')
        okv, n, h = await free_roam(pg, 120, 'ch2_arrival'); await shot(pg, 'ch2_town')
        step('Continue to Chapter Two -> town, world free', okc and c2.get('chapter') == 2 and okv, [c2, h])
        await settle_check(pg, 'ch2_arrival')
        # ---------- 7 Ch2 fast-forward (rcfix state: the four NQ seals, S2 phases 1-5 done) -> Jin's turf ----------
        r = await g.ev(RC.SETUP % {'path': 'fierce', 'seal2': RC.SEAL2}); log('setup', r)
        await g.ev("FFF_S2P6.setStg('izak'); SAVE.items=Math.max(SAVE.items|0,80); save(); 1")
        await g.go('town', 3680, 1700); await g.wait(1500); await shot(pg, 'ch2_town_gamecenter')
        await g.ev("typeof c2ActC==='function' ? c2ActC('c2_town','lm_game') : 'noActC'"); await g.wait(2500)
        await shot(pg, 'ch2_gc_enter')
        sys.path.insert(0, '/workspace/fff-testenv/ext/v6564-jin'); from t_club import until
        met = await until(g, "FFF_S2P6.stg()==='met'", 20); await g.wait(800); await shot(pg, 'ch2_gc_floor')
        step('Neon Game Center: Jin met', met, await g.ev("FFF_S2P6.stg()"))
        await g.ev("FFF_S2P6.cab('shooter'); 1"); await g.wait(4200); await shot(pg, 'ch2_gc_cabinet')
        await g.ev("FFF_S2ARC.cabForce(999999)"); await g.wait(1500); await shot(pg, 'ch2_gc_cab_result')
        await tap_btn(pg, 'button', '^\\s*Done'); await g.wait(1200)
        await g.ev("FFF_S2P6.J().arc.tok += 20; save(); FFF_S2P6.prize(); 1"); await g.wait(900); await shot(pg, 'ch2_gc_prize')
        await tap_btn(pg, 'button', 'Later'); await g.wait(600)
        await g.ev("FFF_S2P6.enterRoom('gcback')"); await g.wait(2500); await shot(pg, 'ch2_gc_prize_room')
        inb = await until(g, "!!FFF_UI.ST.b", 16); await g.wait(2500); await shot(pg, 'ch2_jin_battle')
        step('Jin boss fight starts in the prize room', inb)
        from t_hotel import finish
        await finish(g); await g.wait(800)
        won = await until(g, "FFF_S2P6.stg()==='won' && !/\\bon\\b/.test((document.getElementById('wdlg')||{}).className||'')", 24); await g.wait(800); await shot(pg, 'ch2_jin_won')
        step('Jin beaten (stage won)', won, await g.ev("FFF_S2P6.stg()"))
        await g.ev("root.FFF_BOND='fierce'; FFF_S2P6.takeSeal(); root.FFF_BOND=null; 1")
        await g.adv(40, stop="!!(c2S().e.seal_game)"); await g.wait(800); await shot(pg, 'ch2_gc_seal')
        fin = await until(g, "FFF_S2P6.stg()==='done'", 20); await g.wait(800); await shot(pg, 'ch2_gc_done')
        S = await g.ev("JSON.stringify({st:FFF_S2P6.stg(), q:c2S().q.cq2_s2_jin, seal:FFF_S2P6.E().seal_game, down:FFF_S2P6.E().down_neo})")
        step('Neon Game Center seal taken, Jin phase done', fin, S)
        okv, n, h = await free_roam(pg, 60, 'ch2_end'); await settle_check(pg, 'ch2_end'); await shot(pg, 'ch2_end_free')
        E = [e for e in errs if '404' not in e]
        step('no page errors through the whole run', not E, E[:6])
        await b.close()
    json.dump({'steps': STEPS, 'findings': FIND, 'errs': errs[:30]}, open(OUT / 'playthrough.json', 'w'), indent=1)
    n = sum(1 for s in STEPS if s[1]); log('RESULT %d/%d steps, %d findings' % (n, len(STEPS), len(FIND)))
    sys.exit(0 if n == len(STEPS) else 1)
asyncio.run(main())
