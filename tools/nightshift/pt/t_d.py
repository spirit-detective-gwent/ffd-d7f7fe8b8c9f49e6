"""night-shift milestone d: takeover -> Nails' debrief (NEXT_TARGET), the shrine box, the held base, the real turfmap paint.
usage: PT_SPEED=4 SITE=/workspace/night-shift/wt python t_d.py   (CASES=debrief,shrine,base,turf)"""
import asyncio, json, os, re, sys
os.environ.setdefault('SITE', '/workspace/night-shift/wt'); os.environ.setdefault('OUT', '/workspace/night-shift/test/out')
sys.path.insert(0, '/workspace/masa-streets/test')
from suite import *
SH = os.environ.get('SHOTS_D', '/workspace/night-shift/shots/d'); os.makedirs(SH, exist_ok=True)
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
            await J(pg, "c2LmBoss('arcade');1"); await pg.wait_for_timeout(900)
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
            await J(pg, "(function(){W.ryo.x=800;W.ryo.y=700;place(W.ryo,0);return 1})()"); await pg.wait_for_timeout(600); await snap(pg, 'd2_back_room_shrine_box')
            await J(pg, "window.__lines=[];c2ActC(c2Room(),'ns_shrine');1"); await pg.wait_for_timeout(900)
            await talkthrough(pg, {'name plate': 'd2_shrine_box_look'})
            ln = ' '.join(await J(pg, "window.__lines||[]")); ok('shrine:look_lines_locked_medallion', 'padlocks' in ln and 'medallion' in ln and 'seal' not in ln.lower(), ln[:200])
            await J(pg, "c2S().e.nsShrine.sento=1;FFF_NS.shrineSync();1"); await pg.wait_for_timeout(400)
            ok('shrine:second_slot_fills', await J(pg, "FFF_NS.shrine().join('')") == '1100' and await wait_ns(pg, r'shrine:paint:1100', 1000), '')
            await snap(pg, 'd2_shrine_two_slots_preview'); await J(pg, "delete c2S().e.nsShrine.sento;FFF_NS.shrineSync();1")
            await J(pg, "c2ActC(c2Room(),'ns_back_exit');1"); await pg.wait_for_timeout(2200); await settle(pg)
            ok('shrine:exit_back_to_arcade', await J(pg, "c2Room()") == 'arcade' and await J(pg, "!document.getElementById('nsBackRoom')"), await J(pg, "c2Room()"))
        await pg.wait_for_timeout(500)
        ok('console_errors_0', not errs, errs[:6])
        await b.close()
    bad = [n for n, c in RES if not c]; L('RESULT', len(RES) - len(bad), '/', len(RES), 'pass; FAIL:', bad)
if __name__ == "__main__": asyncio.run(main())
