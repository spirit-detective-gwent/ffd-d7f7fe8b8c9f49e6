"""night-shift rule fixes: (a) never more than 3 enemies in a depot room (night-run escorts + siren men fill only what the live posts leave);
(b) Kenta + the hires are code-painted figures with real poses, a sit sheet and a painted bust.
usage: PT_SPEED=4 SITE=/workspace/night-shift/wt python t_fix.py   (CASES=art,cap,hire)"""
import asyncio, json, os, re, sys
os.environ.setdefault('SITE', '/workspace/night-shift/wt'); os.environ.setdefault('OUT', '/workspace/night-shift/test/out')
sys.path.insert(0, '/workspace/masa-streets/test')
from suite import *
SH = os.environ.get('SHOTS_D', '/workspace/night-shift/shots/d'); os.makedirs(SH, exist_ok=True)
CASES = (os.environ.get('CASES') or 'art,cap,hire').split(',')
EVH = """(function(){var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:(ns|hpc|s2p5)/.test(String(k)))(window.__nse=window.__nse||[]).push(String(k))}catch(e){}return e0.apply(this,arguments)};window.__nse=[];return 1})()"""
BASE = """(function(){var S=c2S(),e=S.e;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});e.n13corner=1;
 SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;S.q.cq2_s2_waga=9;S.q.cq2_s2_runs=9;S.q.cq2_s2_boat=9;S.q.cq2_s2_gar=9;
 e.tk=e.tk||{};e.tk.b0=1;['bridge','minato','quay','approach'].forEach(function(id){e['ms_'+id]={st:'done'}});
 S.q.cq2_tk_dep=9;e.tk.dep='done';['br','mi','qy','ap'].forEach(function(k){e.tk['w_'+k]=1});
 delete e.seal_depot;delete e.masaFate;e.ns={inside:1,heat:0,cl:{endo:1}};e.wsAlert={n:0,st:{}};FFF_UI.ST.set.foeStr='normal';save();try{c2QSync()}catch(x){};return 1})()"""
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
FOES = "(function(){return FFF_NS.roomFoes()})()"
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        await J(pg, 'SAVE.sc.why=1'); await drain(pg, 20); await J(pg, HUSH); await settle(pg); await J(pg, EVH)
        await J(pg, BASE); await J(pg, 'FFF_NS.autoRun=false')
        await J(pg, "c2Go('dyard',[800,1025,3]);1"); await pg.wait_for_timeout(1500); await settle(pg); await drain(pg, 6)
        if 'art' in CASES:
            ids = ['ns_kenta', 'ns_hire_hiro', 'ns_hire_taki', 'ns_hire_jun']
            await J(pg, """(function(){window.__art=null;var out={},ids=%s,sh=['walk','run','idle','sit','hurt','kn','lie','map','fig','fig_hurt','fig_down'],left=0;
              function chk(id,key,u,want){left++;var im=new Image();im.onload=function(){if(want&&im.naturalWidth!==want)out[id].bad.push(key+':w');done()};im.onerror=function(){out[id].bad.push(key);done()};im.src=u}
              function done(){if(--left===0)window.__art=out}
              ids.forEach(function(id){out[id]={bad:[],sit:SHC[id+'_sit']===4,port:!!ptPaintUrl(id,'neutral')};sh.forEach(function(k){var u=IMG[id+'_'+k];if(!u)out[id].bad.push(k+':noimg');else chk(id,k,u,0)});var pu=ptPaintUrl(id,'neutral');if(pu)chk(id,'port',pu,360)});return 1})()""" % json.dumps(ids))
            r = None
            for _ in range(60):
                r = await J(pg, "window.__art?JSON.stringify(window.__art):''")
                if r: break
                await pg.wait_for_timeout(200)
            r = r or {}
            ok('art:all_sheets_load_sit_and_painted_bust', len(r) == 4 and all(not v['bad'] and v['port'] and v['sit'] for v in r.values()), r)
            ok('art:no_dyed_ns_hire_left', await J(pg, "!IMG.ns_hire_walk"), '')
            await J(pg, "(function(){var c=c2S().e.ns.cl;c.endo=1;delete c.kenta;return 1})()"); await go(pg, 'dcold')
            ok('art:kenta_sits_in_cold_store', await J(pg, "(function(){var k=W.ints.filter(function(q){return q.nsid==='ns_kenta'})[0];return !!(k&&k.nsSit&&/ns_kenta_sit/.test(k.el.style.backgroundImage))})()"), '')
            await J(pg, "(function(){W.ryo.x=800;W.ryo.y=760;place(W.ryo,0);return 1})()"); await pg.wait_for_timeout(500); await snap(pg, 'd0_kenta_sits_cold_store')
            await J(pg, "c2ActC(c2Room(),'ns_kenta');1"); await pg.wait_for_timeout(1600); await snap(pg, 'd0_kenta_painted_bust'); await drain(pg, 20); await pg.wait_for_timeout(800)
            ok('art:kenta_stands_and_follows', await J(pg, "(function(){var k=W.ints.filter(function(q){return q.nsid==='ns_kenta'&&q.el.parentNode})[0];return !!k&&!k.nsSit&&FFF_NS.CL().kenta==='follow'})()"), '')
            await J(pg, "(function(){var c=c2S().e.ns.cl;c.kenta='out';return 1})()"); await go(pg, 'dyard')
        if 'cap' in CASES:
            for rk in ('dcrate', 'dbike'):
                await go(pg, rk, 230, 1060); await J(pg, HUSH); await pg.wait_for_timeout(400)
                lp = await J(pg, "FFF_NS.livePosts().length"); await J(pg, "window.__nse=[];c2S().e.ns.hires={};1")
                st = await J(pg, "FFF_NS.nightRun('Hiro')"); await pg.wait_for_timeout(800); n = await J(pg, FOES)
                if rk == 'dcrate': await snap(pg, 'd0_night_run_capped_' + rk)
                ok('cap:run_%s_posts%d_total_le3' % (rk, lp), st and n <= 3 and n == lp + min(2, 3 - lp), (st, lp, n, (await nse(pg))[-4:]))
                await J(pg, "document.querySelector('#nsAsk button[data-a=pass]').click();1"); await pg.wait_for_timeout(700)
            await go(pg, 'dbike', 230, 1060); lp = await J(pg, "FFF_NS.livePosts().length")
            await J(pg, "window.__nse=[];c2S().e.ns.sirens=0;FFF_NS.setHeat(0,'t');FFF_NS.setHeat(3,'t');1"); await wait_ns(pg, r'ns:siren:men', 6000); await pg.wait_for_timeout(500)
            n = await J(pg, FOES); await snap(pg, 'd0_siren_capped_dbike')
            ok('cap:siren_dbike_total_le3', n <= 3 and await wait_ns(pg, r'siren:men:%d\+posts:%d' % (3 - lp, lp), 200), (lp, n, (await nse(pg))[-5:]))
            fb = await inb(pg, 9000); g = await J(pg, "(function(){var b=FFF_UI.ST.b;return b?b.grp.length:0})()")
            ok('cap:siren_fight_still_3_plus_2_join', fb and g == 3, g)
            await win(pg); await pg.wait_for_timeout(1200); await settle(pg); await drain(pg, 10)
            ok('cap:posts_in_pincer_count_as_beaten', await J(pg, "FFF_NS.livePosts().length") == 0, await J(pg, "FFF_NS.livePosts().map(function(f){return f.key})"))
        if 'hire' in CASES:
            await J(pg, "c2S().e.ns.hires={};c2S().e.ns.sirens=0;1"); await go(pg, 'dbay'); await pg.wait_for_timeout(2200)
            await J(pg, "window.__nse=[];window.__lines=[];1"); ok('hire:run_jun', await J(pg, "FFF_NS.nightRun('Jun')"), '')
            await pg.wait_for_timeout(700); ok('hire:own_painted_figure', await J(pg, "(function(){var h=document.querySelector('.nshire');return !!h&&h.dataset.npc==='ns_hire_jun'})()"), '')
            await J(pg, "document.querySelector('#nsAsk button[data-a=between]').click();1"); fb = await inb(pg, 8000); await win(pg); await pg.wait_for_timeout(2300)
            for _ in range(20):
                tx = await J(pg, "(document.getElementById('wdlg')||{}).innerText||''")
                if 'Jun' in tx: break
                await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(900); await snap(pg, 'd0_hire_jun_saved_bust'); ln = ' '.join(await J(pg, 'window.__lines||[]')); ok('hire:saved_line_spoken', 'train goes' in ln, ln[-160:]); await drain(pg, 10)
        await pg.wait_for_timeout(500); ok('console_errors_0', not errs, errs[:6])
        await b.close()
    bad = [n for n, c in RES if not c]; L('RESULT', len(RES) - len(bad), '/', len(RES), 'pass; FAIL:', bad)
asyncio.run(main())
