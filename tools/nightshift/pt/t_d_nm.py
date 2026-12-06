"""night-shift milestone d: takeover -> Nails' debrief (NEXT_TARGET), the shrine box, the held base, the real turfmap paint.
usage: PT_SPEED=4 SITE=/workspace/night-shift/wt python t_d.py   (CASES=debrief,shrine,base,turf)"""
import asyncio, json, os, re, sys
_OUT0 = os.environ.get('OUT')  # nm-arc-int: explicit OUT (before any setdefault) also redirects the stills
os.environ.setdefault('SITE', '/workspace/night-shift/wt'); os.environ.setdefault('OUT', '/workspace/night-shift/test/out')
sys.path.insert(0, '/workspace/masa-streets/test')
from suite import *
SH = os.environ.get('SHOTS_D') or (os.path.join(_OUT0, 'shots_d') if _OUT0 else '/workspace/night-shift/shots/d'); os.makedirs(SH, exist_ok=True)
CASES = (os.environ.get('CASES') or 'debrief,shrine,base').split(',')
EVH = """(function(){var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:(ns|tk|s2p5)/.test(String(k)))(window.__nse=window.__nse||[]).push(String(k))}catch(e){}return e0.apply(this,arguments)};window.__nse=[];return 1})()"""
BASE = """(function(){var S=c2S(),e=S.e;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});e.n13corner=1;
 SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;S.q.cq2_s2_waga=9;S.q.cq2_s2_runs=9;S.q.cq2_s2_boat=9;S.q.cq2_s2_gar=9;
 e.tk=e.tk||{};e.tk.b0=1;['bridge','minato','quay','approach'].forEach(function(id){e['ms_'+id]={st:'done'}});
 S.q.cq2_tk_dep=9;e.tk.dep='done';['br','mi','qy','ap'].forEach(function(k){e.tk['w_'+k]=1});
 e.seal_depot=1;e.masaFate='taken';S.q.cq2_s2_depot=9;delete e.nsShrine;delete e.tk.d1;
 e.ns={inside:0,heat:0,cl:{endo:1,kenta:'out',six:1,rag:1},hires:{Hiro:'saved',Taki:'taken',Jun:'saved'},takeover:1,takeoverDone:1,turfPainted:1};e.wsAlert={n:0,st:{}};FFF_UI.ST.set.foeStr='normal';save();try{c2QSync()}catch(x){};return 1})()"""
async def nse(pg): return await J(pg, "window.__nse||[]")
async def wait_ns(pg, rx, ms=8000):
    t = 0
    while t < ms:
        if any(re.search(rx, x) for x in (await nse(pg))): return True
        await pg.wait_for_timeout(100); t += 100
    return False
async def snap(pg, name):
    p = os.path.join(SH, name + '.png'); await pg.screenshot(path=p); L('STILL', p); return p
async def dlg(pg): return await J(pg, "(document.getElementById('wdlg')||{}).innerText||''")
async def talkthrough(pg, shots=None, maxn=60):
    seen = set(); shots = shots or {}
    for _ in range(maxn):
        tx = await dlg(pg)
        for key, nm in shots.items():
            if key in tx and nm not in seen: seen.add(nm); await pg.wait_for_timeout(300); await snap(pg, nm)
        if not await J(pg, "!!(W.dlg||document.querySelector('#wdlg.on'))"): break
        await drain(pg, 1); await pg.wait_for_timeout(150)
    await drain(pg, 10)
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        await J(pg, 'SAVE.sc.why=1'); await drain(pg, 20); await J(pg, HUSH); await settle(pg); await J(pg, EVH)
        await J(pg, BASE); await J(pg, 'FFF_NS.autoRun=false')
        if 'debrief' in CASES:
            await J(pg, "c2Out&&c2Room()!=='town'&&0;window.__nse=[];c2S().e.ns.debrief=0;FFF_NS.onTakeover();1")
            ok('debrief:ontakeover_defined_and_due', await J(pg, "typeof FFF_NS.onTakeover==='function'&&c2S().e.ns.debrief==='due'") and await wait_ns(pg, r'ns:debrief:due', 500), (await nse(pg))[-4:])
            ok('debrief:flip_radio', await wait_ns(pg, r'ns:radio:FLIP', 5000), '')
            ok('debrief:due_in_tkq', await J(pg, "FFF_TKQ.briefDue()") == 1, await J(pg, "FFF_TKQ.briefDue()"))
            ok('debrief:next_target_sento', await J(pg, "FFF_NS.NEXT_TARGET") == 'sento' and await J(pg, "FFF_NS.nextTarget().boss") == 'G\u014dda', '')
            await J(pg, "window.__lines=[];c2Enter('arcade');1"); await pg.wait_for_timeout(2500); await drain(pg, 20); await settle(pg)
            await J(pg, "window.__nse=[];(function(){W.ryo.x=640;W.ryo.y=820;place(W.ryo,0);return 1})()"); await pg.wait_for_timeout(300)
            await J(pg, "c2LmBoss('arcade');1"); await pg.wait_for_timeout(900)
            ok('debrief:ryo_walks_to_nails_camera_on_him', await wait_ns(pg, r'ns:debrief:walk_to_nails', 500) and await J(pg, "(function(){var b=W.c2n.boss,r=W.ryo;return Math.hypot(b.x-r.x,b.y-r.y)<250})()"), await J(pg, "[W.ryo.x,W.ryo.y,W.c2n.boss.x,W.c2n.boss.y]"))
            ok('debrief:ryo_not_on_flip', await J(pg, "(function(){var r=W.ryo,f=(W.ints||[]).filter(function(q){return q.el&&q.el.isConnected&&q.el.dataset&&q.el.dataset.who==='n13flip'})[0];return !f||Math.hypot(f.x-r.x,f.y-r.y)>=70})()"), await J(pg, "(function(){var f=(W.ints||[]).filter(function(q){return q.el&&q.el.isConnected&&q.el.dataset&&q.el.dataset.who==='n13flip'})[0];return [W.ryo.x,W.ryo.y,f&&f.x,f&&f.y]})()"))
            ok('debrief:nails_on_screen', await J(pg, "(function(){var e=W.c2n.boss.el.getBoundingClientRect();return e.right>0&&e.left<innerWidth&&e.bottom>0&&e.top<innerHeight})()"), '')
            await talkthrough(pg, {'booth lamp': 'd1_nails_medallion_purple', 'where I can see them': 'd1_nails_wants_them_watched', 'back room': 'd1_nails_locks_it_away', 'bathhouse': 'd1_nails_next_goda_bathhouse'})
            ok('debrief:briefed_and_done', await J(pg, "FFF_TKQ.briefed(1)") and await J(pg, "c2S().e.ns.debrief") == 'done', await J(pg, "c2S().e.ns.debrief"))
            ln = await J(pg, "window.__lines||[]"); txt = ' '.join(ln)
            ok('debrief:lines_medallion_goda_bathhouse_paranoid', 'medallion' in txt and 'bathhouse' in txt and 'G\u014dda' in txt and 'where I can see them' in txt, ln[-8:])
            bad = [w for w in ('seal', 'fox fire', 'Keep it. I don') if w.lower() in txt.lower()]
            ok('debrief:no_banned_words', not bad, bad)
            ok('debrief:medallion_in_shrine', await J(pg, "!!(c2S().e.nsShrine&&c2S().e.nsShrine.depot)"), '')
            ok('debrief:sento_open_after', await J(pg, "typeof FFF_TK_PRE!=='function'||FFF_TK_PRE('sento')"), '')
        if 'shrine' in CASES:
            if 'debrief' not in CASES: await J(pg, "(function(){var e=c2S().e;e.tk.d1=1;e.nsShrine={depot:1};e.ns.debrief='done';save();return 1})()")
            await J(pg, "c2Room()!=='arcade'&&c2Enter('arcade');1"); await pg.wait_for_timeout(2200); await drain(pg, 10); await settle(pg)
            ok('shrine:back_door_in_arcade', await J(pg, "INT.c2_arcade.spots.some(function(q){return q.id==='ns_back_door'})"), '')
            await J(pg, "window.__nse=[];c2ActC(c2Room(),'ns_back_door');1"); await pg.wait_for_timeout(2200); await settle(pg); await J(pg, HUSH)
            ok('shrine:in_back_room', await J(pg, "c2Room()") == 'nback' and await J(pg, "!!document.getElementById('nsBackRoom')"), await J(pg, "c2Room()"))
            ok('shrine:one_slot_per_boss_first_full', await J(pg, "FFF_NS.shrine().join('')") == '1000' and await J(pg, "FFF_TKQ.ORDER.length") == 4, await J(pg, "FFF_NS.shrine().join('')"))
            await J(pg, "(function(){W.ryo.x=1305;W.ryo.y=700;place(W.ryo,0);return 1})()"); await pg.wait_for_timeout(600); await snap(pg, 'd2_back_room_shrine_box')
            await J(pg, "window.__lines=[];c2ActC(c2Room(),'ns_shrine');1"); await pg.wait_for_timeout(900)
            await talkthrough(pg, {'palm-sized': 'd2_shrine_box_closeup', 'name plate': 'd2_shrine_box_look'})
            ln = ' '.join(await J(pg, "window.__lines||[]")); ok('shrine:closeup_removed_after', await J(pg, "!document.getElementById('nsClose')"), '')
            ok('shrine:look_lines_locked_medallion', 'palm-sized' in ln and 'medallion' in ln and 'backwards' in ln and 'seal' not in ln.lower(), ln[:200])
            await J(pg, "c2S().e.nsShrine.sento=1;FFF_NS.shrineSync();1"); await pg.wait_for_timeout(400)
            ok('shrine:second_slot_fills', await J(pg, "FFF_NS.shrine().join('')") == '1100' and await wait_ns(pg, r'shrine:paint:1100', 1000), '')
            await J(pg, "FFF_NS.closeUp(true);1"); await pg.wait_for_timeout(1500); await snap(pg, 'd2_shrine_two_slots_preview'); await J(pg, "FFF_NS.closeUp(false);delete c2S().e.nsShrine.sento;FFF_NS.shrineSync();1")
            await J(pg, "c2ActC(c2Room(),'ns_back_exit');1"); await pg.wait_for_timeout(2200); await settle(pg)
            ok('shrine:exit_back_to_arcade', await J(pg, "c2Room()") == 'arcade' and await J(pg, "!document.getElementById('nsBackRoom')"), await J(pg, "c2Room()"))
        if 'base' in CASES:
            await J(pg, "(function(){var e=c2S().e;e.tk.d1=1;e.nsShrine={depot:1};e.ns.debrief='done';delete e.ns.err;delete e.ns.endoBase;save();return 1})()")
            async def rgo(rk, x=800, y=1000, f=3):
                await J(pg, "(function(){c2Go('%s',[%d,%d,%d]);return 1})()" % (rk, x, y, f)); await pg.wait_for_timeout(1500); await settle(pg); await J(pg, HUSH); await pg.wait_for_timeout(400)
            await J(pg, "window.__nse=[];c2Room()!=='town'&&c2Room()!=='arcade'?0:0;c2Enter('depot');1"); await pg.wait_for_timeout(2500); await drain(pg, 10); await settle(pg)
            ok('base:held_after_debrief', await J(pg, "FFF_NS.based()"), '')
            ok('base:new_visit_resets_heal', await wait_ns(pg, r'ns:base:visit', 500) or await J(pg, "!c2S().e.ns.healUsed"), '')
            await J(pg, "delete c2S().e.ns.greeted;window.__nse=[];window.__lines=[];1")
            await rgo('dyard', 800, 900)
            ok('base:punk_greets_first_return', await wait_ns(pg, r'ns:base:greet', 6000), (await nse(pg))[-4:])
            await drain(pg, 10); await J(pg, "delete c2S().e.ns.greeted;window.__nse=[];FFF_NS.punkGreet();1")
            for _ in range(30):
                if await J(pg, "!!document.querySelector('#wdlg.on')"): break
                await pg.wait_for_timeout(150)
            await pg.wait_for_timeout(500); await snap(pg, 'd3_punk_greets_return'); await talkthrough(pg)
            ok('base:greeting_lines', 'Flip said you' in ' '.join(await J(pg, "window.__lines||[]")), '')
            await rgo('dclock', 900, 950); await rgo('dyard', 800, 900); await pg.wait_for_timeout(3600)
            ok('base:greets_once_only', len([x for x in await nse(pg) if x.endswith('base:greet')]) == 1, await nse(pg))
            n = await J(pg, "document.querySelectorAll('.nsbase').length")
            ok('base:flips_punks_in_yard', n == 2, n); await snap(pg, 'd3_yard_punks_hold')
            await J(pg, "window.__lines=[];c2ActC(c2Room(),'ns_base_punk');1"); await pg.wait_for_timeout(600); await talkthrough(pg)
            ok('base:punk_lines', 'Flip says' in ' '.join(await J(pg, "window.__lines||[]")), '')
            await rgo('dclock', 900, 950); ok('base:dispatch_board_prop', await J(pg, "!!document.getElementById('nsBoard')"), '')
            await J(pg, "window.__lines=[];c2ActC(c2Room(),'s2_depot_shop');1"); await pg.wait_for_timeout(800); await talkthrough(pg, {'time clock': 'd3_endo_runs_the_floor'})
            ok('base:endo_runs_it', 'I run the floor now' in ' '.join(await J(pg, "window.__lines||[]")), '')
            y0 = await J(pg, "SAVE.items|0")
            await J(pg, "(function(){W.ryo.x=1250;W.ryo.y=800;place(W.ryo,0);return 1})()"); await J(pg, "FFF_NS.boardOpen();1"); await pg.wait_for_timeout(900); await snap(pg, 'd3_dispatch_board_errands')
            await J(pg, "(function(){var b=[].slice.call(document.querySelectorAll('#wdlg button')).filter(function(x){return /crates/.test(x.textContent)})[0];if(b)b.click();return !!b})()"); await pg.wait_for_timeout(600); await drain(pg, 4)
            ok('base:errand_taken', await J(pg, "(FFF_NS.errOn()||{}).k") == 'cold', await J(pg, "JSON.stringify(c2S().e.ns.err||{})"))
            await rgo('dcold'); ok('base:errand_done_on_visit', await J(pg, "c2S().e.ns.err.cold") == 'done', '')
            await rgo('dclock', 1250, 800); await J(pg, "FFF_NS.boardOpen();1"); await pg.wait_for_timeout(600); await talkthrough(pg)
            ok('base:errand_paid', await J(pg, "c2S().e.ns.err.cold") == 'paid' and await J(pg, "SAVE.items|0") == y0 + 15, (y0, await J(pg, "SAVE.items|0")))
            await rgo('dbreak', 800, 980); n = await J(pg, "W.ints.filter(function(q){return q.nsSit&&q.el.parentNode&&/^ns_hire_/.test(q.nsid)}).map(function(q){return q.nsid})")
            ok('base:saved_hires_seated_on_crates', sorted(n or []) == ['ns_hire_hiro', 'ns_hire_jun'], n); xs = await J(pg, "W.ints.filter(function(q){return q.nsSit&&/^ns_hire_/.test(q.nsid)}).map(function(q){return [Math.round(q.x),Math.round(q.y)]})"); ok('base:hire_seats_open_floor', sorted(map(tuple, xs)) == [(210, 730), (470, 730)], xs); sc = await J(pg, "(function(){var B=INT[C2R.dbreak].block,bad=[];W.ints.filter(function(q){return q.nsSit&&q.el.parentNode}).forEach(function(q){var fp=[q.x-45,q.y-100,q.x+45,q.y+6];B.forEach(function(r){if(fp[0]<r[2]&&fp[2]>r[0]&&fp[1]<r[3]&&fp[3]>r[1])bad.push([q.nsid,'block',r])});(FFF_MDEP.crew()||[]).forEach(function(c){if(Math.hypot(c.x-q.x,c.y-q.y)<90)bad.push([q.nsid,'crew',Math.round(c.x),Math.round(c.y)])})});return bad})()"); ok('base:seated_clear_of_furniture_and_crew', sc == [], sc); ok('base:kettle_prop', await J(pg, "!!document.getElementById('nsKettle')"), '')
            await J(pg, "(function(){W.ryo.x=560;W.ryo.y=960;place(W.ryo,0);try{camera(true)}catch(e){};return 1})()"); await pg.wait_for_timeout(500); await snap(pg, 'd3_break_room_hires_seated')
            await J(pg, "(function(){W.ryo.x=1000;W.ryo.y=700;place(W.ryo,0);try{camera(true)}catch(e){};return 1})()"); await pg.wait_for_timeout(500); await snap(pg, 'd3_break_room_lockers_kettle')
            await J(pg, "SAVE.hp=Math.max(1,(MAXHP/3)|0);save();hud();c2ActC(c2Room(),'ns_break_heal');1"); await pg.wait_for_timeout(500); await talkthrough(pg); await pg.wait_for_timeout(3600); await drain(pg, 4)
            ok('base:break_heal_full', await J(pg, "SAVE.hp===MAXHP"), await J(pg, "[SAVE.hp,MAXHP]"))
            await J(pg, "SAVE.hp=Math.max(1,(MAXHP/3)|0);save();window.__lines=[];c2ActC(c2Room(),'ns_break_heal');1"); await pg.wait_for_timeout(500); await talkthrough(pg); await pg.wait_for_timeout(800)
            ok('base:heal_once_per_visit', await J(pg, "SAVE.hp<MAXHP") and 'kettle' in ' '.join(await J(pg, "window.__lines||[]")).lower(), '')
            await J(pg, "SAVE.hp=MAXHP;save();1")
            await rgo('dtun', 800, 900); ok('base:hatch_prop', await J(pg, "!!document.getElementById('nsHatch')"), ''); await J(pg, "(function(){W.ryo.x=800;W.ryo.y=600;place(W.ryo,0);return 1})()"); await pg.wait_for_timeout(400); await snap(pg, 'd3_spur_tunnel_hatch')
            await J(pg, "c2ActC(c2Room(),'ns_tunnel');1"); await pg.wait_for_timeout(2200); await settle(pg)
            ok('base:tunnel_to_back_room', await J(pg, "c2Room()") == 'nback', await J(pg, "c2Room()")); await snap(pg, 'd3_tunnel_into_back_room')
            await J(pg, "c2ActC(c2Room(),'ns_hatch');1"); await pg.wait_for_timeout(2200); await settle(pg)
            ok('base:tunnel_back_to_spur', await J(pg, "c2Room()") == 'dtun', await J(pg, "c2Room()"))
            orange = []
            for rk in ('dyard', 'dclock', 'dbay', 'dcrate', 'dcold', 'dcage', 'dbike', 'dloft', 'dbreak', 'dtun', 'dman', 'dant'):
                await J(pg, "(function(){c2Go('%s',[800,1000,3]);return 1})()" % rk); await pg.wait_for_timeout(900); await settle(pg); await J(pg, HUSH)
                o = await J(pg, "(function(){var c=(FFF_MDEP.crew()||[]).filter(function(s){return s.el&&s.el.isConnected&&(s.mdLook==='D'||s.el.dataset.npc==='c2_bosoD'||/bosoD|bosoK2/.test(String(s.sheet||'')+String(s.bw||'')))}).map(function(s){return s.mdK+':'+s.mdI});var d=[].slice.call(document.querySelectorAll('#world [data-npc=c2_bosoD],#world [data-who=c2_bosoD]')).filter(function(e){return e.isConnected}).length;return c.concat(d?['dom:'+d]:[])})()")
                if o: orange.append([rk, o])
            ok('base:no_masa_orange_in_nails_hold', not orange, orange)
        if 'turf' in CASES:
            # the REAL module from the waga-stealth worktree (no stub): loaded as a classic script with the page's own window as `root`
            # needs SITE=/workspace/night-shift/test/site_tm  (python3 tools/nightshift/pt/make_tm_site.py)
            ok('turf:real_module_loaded_no_error', await J(pg, "!!(window.FFF_TURFMAP&&FFF_TURFMAP.paint&&FFF_TURFMAP.mapHtml&&!window.__TM_ERR&&FFF_TURFMAP.streets.x3&&!FFF_TURFMAP.__stub)"), await J(pg, "window.__TM_ERR||''"))
            await J(pg, "window.__nse=[];(function(){var e=c2S().e,s=e.ns;s.takeover=0;s.takeoverDone=0;s.turfPainted=0;delete e.turfmap;e.seal_depot=1;e.masaFate='taken';save();return 1})()")
            await J(pg, "c2Go('dshut',[800,1025,3]);1"); await pg.wait_for_timeout(1800); await settle(pg); await J(pg, HUSH)
            await J(pg, "window.__nse=[];window.__lines=[];FFF_NS.takeover();1")
            for _ in range(200):
                await drain(pg, 1)
                if await J(pg, "!!c2S().e.ns.takeoverDone"): break
                await pg.wait_for_timeout(120)
            ok('turf:takeover_ran', await J(pg, "!!c2S().e.ns.takeoverDone&&!!c2S().e.ns.turfPainted"), await J(pg, "JSON.stringify(c2S().e.ns)"))
            cap = await J(pg, "FFF_TURFMAP.captured()"); ok('turf:masa_streets_and_yard_captured', all(k in cap for k in ('br', 'mi', 'qy', 'ap', 'dp')), cap)
            ok('turf:yard_registered_on_real_module', await J(pg, "!!FFF_TURFMAP.def('dp')&&FFF_TURFMAP.def('dp').color==='214,36,58'"), await J(pg, "JSON.stringify(FFF_TURFMAP.def('dp'))"))
            ok('turf:yard_paint_queued_until_town', await J(pg, "!!c2S().e.turfmap.pend.dp||!!c2S().e.turfmap.shown.dp"), await J(pg, "JSON.stringify(c2S().e.turfmap)"))
            await J(pg, "window.__nse=[];c2Out('depot');1")
            await J(pg, "window.__tmv=[];(function(){var e0=FFF_UI.ev;FFF_UI.ev=function(k){if(/^world:tm:/.test(String(k)))window.__tmv.push(String(k));return e0.apply(this,arguments)};return 1})()")
            for _ in range(60):
                if await J(pg, "c2Room()") == 'town': break
                await pg.wait_for_timeout(300); await drain(pg, 2)
            await pg.wait_for_timeout(1500)
            await snap(pg, 'd5_map_masa_yard_brushing_red')
            for _ in range(60):
                if any('mapclose:dp' in x for x in await J(pg, "window.__tmv||[]")): break
                await pg.wait_for_timeout(250)
            tv = await J(pg, "window.__tmv||[]"); ok('turf:map_opened_brushed_sealed_closed_dp', all(any(('%s:dp' % k) in x for x in tv) for k in ('mapopen', 'paint', 'seal', 'mapclose')), tv)
            await J(pg, "(function(){W.busy=false;pause('map');return 1})()"); await pg.wait_for_timeout(1200)
            n = await J(pg, "document.querySelectorAll('#wpause .c2map .tmcap').length"); ok('turf:map_screen_shows_5_red_blocks', n >= 5, n)
            ok('turf:blocks_are_nails_red', await J(pg, "[].slice.call(document.querySelectorAll('#wpause .c2map .tmcap')).every(function(e){return /214,\\s*36,\\s*58/.test(e.style.cssText+getComputedStyle(e).backgroundImage)})"), '')
            await snap(pg, 'd5_map_all_masa_territory_nails_red')
        await pg.wait_for_timeout(500)
        ok('console_errors_0', not errs, errs[:6])
        await b.close()
    bad = [n for n, c in RES if not c]; L('RESULT', len(RES) - len(bad), '/', len(RES), 'pass; FAIL:', bad)
if __name__ == "__main__": asyncio.run(main())
