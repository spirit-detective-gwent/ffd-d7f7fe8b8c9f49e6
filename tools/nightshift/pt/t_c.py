"""night-shift milestone c: Siren + 5-man pincer, Overtime, Masa's tiers, the medallion, nobody freed, takeover (+ map paint, guarded), Aoi's reworked pick.
usage: PT_SPEED=4 SITE=/workspace/night-shift/wt python t_c.py   (CASES=siren,tiers,flow,held)"""
import asyncio, json, os, re, sys
os.environ.setdefault('SITE', '/workspace/night-shift/wt'); os.environ.setdefault('OUT', '/workspace/night-shift/test/out')
sys.path.insert(0, '/workspace/masa-streets/test')
from suite import *
SH = os.environ.get('SHOTS_C', '/workspace/night-shift/shots/c'); os.makedirs(SH, exist_ok=True)
SB = {}
CASES = (os.environ.get('CASES') or 'siren,tiers,flow,held').split(',')
EVH = """(function(){var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:(ns|hpc|amb2|opn|s2p5|tm)/.test(String(k)))(window.__nse=window.__nse||[]).push(String(k))}catch(e){}return e0.apply(this,arguments)};window.__nse=[];return 1})()"""
BASE = """(function(){var S=c2S(),e=S.e;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});e.n13corner=1;
 SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;S.q.cq2_s2_waga=9;S.q.cq2_s2_runs=9;S.q.cq2_s2_boat=9;S.q.cq2_s2_gar=9;
 e.tk=e.tk||{};e.tk.b0=1;['bridge','minato','quay','approach'].forEach(function(id){e['ms_'+id]={st:'done'}});
 S.q.cq2_tk_dep=9;e.tk.dep='done';['br','mi','qy','ap'].forEach(function(k){e.tk['w_'+k]=1});
 delete e.seal_depot;delete e.masaFate;e.ns={inside:1,heat:0};e.wsAlert={n:0,st:{}};FFF_UI.ST.set.foeStr='normal';save();try{c2QSync()}catch(x){};return 1})()"""
async def nse(pg): return await J(pg, "window.__nse||[]")
async def wait_ns(pg, rx, ms=8000):
    t = 0
    while t < ms:
        if any(re.search(rx, x) for x in (await nse(pg))): return True
        await pg.wait_for_timeout(100); t += 100
    return False
async def snap(pg, name):
    p = os.path.join(SH, name + '.png'); await pg.screenshot(path=p); L('STILL', p); return p
async def go(pg, rk, x=800, y=1025, f=3):
    await J(pg, "(function(){c2Go('%s',[%d,%d,%d]);return 1})()" % (rk, x, y, f)); await pg.wait_for_timeout(1400); await settle(pg); await J(pg, HUSH); await pg.wait_for_timeout(500)
async def act(pg, a): await J(pg, "window.__lines=[];(function(){c2ActC(c2Room(),'%s');return 1})()" % a)
async def last(pg): return await J(pg, "(function(){var l=FFF_NS.last;return l?{k:l.kind,ids:l.ids,hp:l.ctx.toughHp||null,ji:l.ctx.joinIn||null,fo:!!l.ctx.foeOpen,mh:l.masaHp||null}:null})()")
async def bgrp(pg): return await J(pg, "(function(){var b=FFF_UI.ST.b;return b?{g:b.grp.map(function(s){return s.max}),j:b.joinIn?{n:b.joinIn.n||1,r:b.joinIn.round,hp:b.joinIn.hp}:null,fo:!!b.foeOpen}:null})()")
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        await J(pg, 'SAVE.sc.why=1'); await drain(pg, 20); await J(pg, HUSH); await settle(pg); await J(pg, EVH)
        ok('boot:c_ready', await J(pg, "!!window.FFF_NS&&!!FFF_NS.siren&&!!FFF_NS.takeover&&!!FFF_NS.tier"), '')
        await J(pg, BASE); await J(pg, 'FFF_NS.autoRun=false')
        await J(pg, "c2Go('dyard',[800,1025,3]);1"); await pg.wait_for_timeout(1500); await settle(pg); await drain(pg, 6)
        if 'siren' in CASES:
            await go(pg, 'dbay'); await J(pg, "c2S().e.ns.sirens=0;FFF_NS.setHeat(0,'test');window.__nse=[];1")
            await J(pg, "FFF_NS.setHeat(3,'test');1")
            ok('siren:fires_at_heat_3', await wait_ns(pg, r'ns:siren:1', 6000), (await nse(pg))[-6:])
            await pg.wait_for_timeout(700); ok('siren:red_wash_and_radio', await J(pg, "!!document.getElementById('nsRed')&&document.getElementById('nsRadio').className.indexOf('red')>=0"), '')
            await snap(pg, 'c1_siren_pincer_closing'); await pg.wait_for_timeout(1600)
            fb = await inb(pg, 8000); l = await last(pg)
            ok('siren:5_man_pincer_3_map_2_join', fb and l and l['k'] == 'siren' and len(l['ids']) == 3 and l['ji'] and l['ji']['n'] == 2 and l['ji']['round'] == 2, l)
            g = await bgrp(pg); ok('siren:first_siren_no_overtime_hp', g and len(g['g']) == 3 and g['j'] and g['j']['n'] == 2, g); SB['siren1'] = g
            await win(pg); await pg.wait_for_timeout(900); await settle(pg)
            ok('siren:heat_back_to_1_count_1', await J(pg, "FFF_NS.heat()") == 1 and await J(pg, "FFF_NS.sirens()") == 1, (await J(pg, "FFF_NS.heat()"), await J(pg, "FFF_NS.sirens()")))
            # Overtime: every crew gets +3 HP per Siren
            await pg.wait_for_timeout(2200); await J(pg, "(function(){c2S().e.ns.sirens=0;fight(['c2_boso'],false,{dg:'c2',dgk:'ns_x_8',dgks:['ns_x_8']});return 1})()"); await inb(pg, 8000); await pg.wait_for_timeout(300); g0 = await bgrp(pg); SB['solo'] = g0['g'][0]; await win(pg); await pg.wait_for_timeout(900); await settle(pg); await drain(pg, 10)
            await pg.wait_for_timeout(2200); await J(pg, "(function(){c2S().e.ns.sirens=1;fight(['c2_boso'],false,{dg:'c2',dgk:'ns_x_9',dgks:['ns_x_9']});return 1})()"); await inb(pg, 8000); await pg.wait_for_timeout(300); l = await last(pg)
            g = await bgrp(pg); ok('siren:overtime_+3_hp', l and l['k'] == 'post' and g and g['g'][0] == SB['solo'] + 3, (l['k'] if l else None, g, SB))
            await win(pg); await pg.wait_for_timeout(900); await settle(pg); await drain(pg, 10)
        if 'tiers' in CASES:
            await go(pg, 'dshut', 800, 1025, 3); M0 = R0 = None
            for name, sir, hires, want in (('normal', 0, {}, 'masa:normal'), ('alerted', 1, {}, 'masa:alerted'), ('alerted_taken', 0, {'Hiro': 'taken'}, 'masa:alerted'), ('lockdown', 2, {'Hiro': 'taken'}, 'masa:lockdown')):
                await J(pg, "(function(){var s=c2S().e.ns;s.sirens=%d;s.hires=%s;return 1})()" % (sir, json.dumps(hires)))
                await pg.wait_for_timeout(2200); await J(pg, "(function(){FFF_NS.last=null;fight(['mb2_depot','c2_boso','c2_boso'],false,{dg:'c2',dgk:'s2_sh_0',dgks:['s2_sh_0','s2_sh_1','s2_sh_2'],s2k:'s2_sh',s2:1,s2sh:1});return 1})()"); await inb(pg, 8000); await pg.wait_for_timeout(300); l = await last(pg); g = await bgrp(pg)
                good = l and l['k'] == want and g
                if name == 'normal': M0, R0 = g['g'][0], g['g'][1]; good = good and len(g['g']) == 2 and g['j'] and g['j']['r'] == 3
                if name == 'alerted': good = good and len(g['g']) == 3 and g['g'][0] == M0 and g['g'][1] == 15 and g['j']['r'] == 2 and g['j']['n'] == 1 and not g['fo']
                if name == 'alerted_taken': good = good and g['g'][0] == M0 + 5 and g['g'][1] == 12 and len(g['g']) == 3
                if name == 'lockdown': good = good and g['g'][0] == M0 + 5 and g['g'][1] == 21 and g['j']['n'] == 2 and g['fo']
                ok('tiers:' + name, good, (l and l['k'], g, M0, R0))
                await win(pg); await pg.wait_for_timeout(900); await settle(pg); await drain(pg, 20)
                await J(pg, "(function(){var e=c2S().e;delete e.seal_depot;delete e.masaFate;return 1})()")
            await J(pg, "(function(){var s=c2S().e.ns;s.sirens=0;s.hires={};delete c2S().e.masaFate;return 1})()")
        if 'flow' in CASES:
            await J(pg, BASE); await J(pg, "(function(){var s=c2S();s.e.ns.cl={endo:1,kenta:'out',six:1,rag:1};s.e.ns.hires={};FFF_NS.autoRun=false;window.FFF_TURFMAP={calls:[],streets:{},register:function(i,d){this.calls.push('reg:'+i);this.streets[i]=d},def:function(i){return this.streets[i]||null},isCaptured:function(i){return !!this.cap&&!!this.cap[i]},capture:function(i){(this.cap=this.cap||{})[i]=1;this.calls.push('cap:'+i);return true},paint:function(i,o){(this.cap=this.cap||{})[i]=1;this.calls.push('paint:'+i);if(o&&o.done)o.done();return true}};FFF_S2P5.qOpen();FFF_S2P5.setStg('met');var q=s.q;q.cq2_s2_depot=1;window.FFF_BOND='fierce';return 1})()")
            await go(pg, 'dshut', 800, 1025, 3); await J(pg, "window.__lines=[];window.__nse=[];1")
            await J(pg, "FFF_NS.last=null;1"); await act(pg, 's2_talk_masa'); await pg.wait_for_timeout(1500); await snap(pg, 'c2_masa_intro')
            seen = set()
            for _i in range(260):
                tx = await J(pg, "(document.getElementById('wdlg')||{}).innerText||''")
                for key, nm in (('dark smoke', 'c2_masa_down_smoke'), ('still be mine', 'c2b_masa_still_evil'), ('Nikolai', 'x'), ('hold', 'c3_takeover_nails_hold'), ('Aoi asks', 'c3b_aoi_pick'), ('Remember their faces', 'c3b_aoi_pick')):
                    if key in tx and nm not in seen and nm != 'x': seen.add(nm); await pg.wait_for_timeout(250); await snap(pg, nm)
                n = await drain(pg, 1)
                if await J(pg, "!!c2S().e.ns.takeoverDone"): break
                await pg.wait_for_timeout(120)
            await pg.wait_for_timeout(1500); await drain(pg, 20)
            l = await last(pg); ok('flow:masa_fight_normal', l and l['k'] == 'masa:normal', l)
            ok('flow:medallion_taken', await J(pg, "!!c2S().e.seal_depot"), await J(pg, "JSON.stringify(c2S().e.nq)"))
            ok('flow:fate_is_taken_no_friendly_pick', await J(pg, "c2S().e.masaFate") == 'taken', await J(pg, "c2S().e.masaFate"))
            for _i in range(30):
                if await J(pg, "!!c2S().e.ns.takeoverDone"): break
                await drain(pg, 20); await pg.wait_for_timeout(600)
            ok('flow:takeover_done', await J(pg, "!!c2S().e.ns.takeoverDone"), await J(pg, "JSON.stringify(c2S().e.ns)"))
            tc = await J(pg, "FFF_TURFMAP.calls.join(',')"); ok('flow:map_painted_nails_colour', tc.count('cap:') >= 4 and 'paint:dp' in tc and 'reg:dp' in tc, tc)
            ok('flow:aoi_pick_answered', await J(pg, "!!(STORY.bond(SAVE).picks||{}).c2_masa_after"), await J(pg, "JSON.stringify((STORY.bond(SAVE).picks||{}))"))
            ln = await J(pg, "window.__lines||[]"); txt = ' '.join(ln)
            bad = [w for w in ('remember signing', 'Honest freight', 'regular guy', 'Why\u2019m I swinging', 'seal') if w.lower() in txt.lower()]
            ok('flow:no_freed_or_friendly_lines', not bad and 'medallion' in txt.lower() and await wait_ns(pg, r'ns:standdown:rewritten', 200), (bad, ln[-6:]))
            ok('flow:masa_not_redeemed_lines', 'It\u2019ll still be mine' in txt and 'signed for it' in txt, ln[:6])
            await snap(pg, 'c3_takeover_after_medallion')
        if 'held' in CASES:
            await go(pg, 'dbay'); await pg.wait_for_timeout(800)
            r = await J(pg, "JSON.stringify((FFF_MDEP.crew()||[]).filter(function(s){return !s.gone}).map(function(s){return [s.mdLine||'',typeof s.mdOff==='string'?s.mdOff:'',s.nsHeld?1:0]}))")
            r = json.loads(r) if isinstance(r, str) else r
            alltxt = json.dumps(r)
            ok('held:crew_possessed_lines_no_freed', len(r) > 0 and all(x[2] for x in r) and 'remember' not in alltxt and 'nobody\u2019s counting' not in alltxt, r)
            await go(pg, 'dyard'); await pg.wait_for_timeout(2600)
            ok('held:masa_woke_and_walked_radio', 'Masa woke up and walked' in await J(pg, "(document.getElementById('nsRadio')||{}).textContent||''"), '')
            await snap(pg, 'c4_yard_masa_woke_radio')
        await pg.wait_for_timeout(500)
        ok('console_errors_0', not errs, errs[:6])
        await b.close()
    bad = [n for n, c in RES if not c]
    L('RESULT', len(RES) - len(bad), '/', len(RES), 'pass; FAIL:', bad)
if __name__ == "__main__": asyncio.run(main())
