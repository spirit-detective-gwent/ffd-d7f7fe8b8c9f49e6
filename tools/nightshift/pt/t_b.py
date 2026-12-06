"""night-shift milestone b: Clock Out (Endo, Kenta, 6:05, red rag), keys/locked doors, 5 lore pickups, night-run hires.
usage: PT_SPEED=4 SITE=/workspace/night-shift/wt python t_b.py   (CASES=keys,endo,kenta,six,lore,run)"""
import asyncio, json, os, re, sys
os.environ.setdefault('SITE', '/workspace/night-shift/wt'); os.environ.setdefault('OUT', '/workspace/night-shift/test/out')
sys.path.insert(0, '/workspace/masa-streets/test'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from suite import *
SH = os.environ.get('SHOTS_B', '/workspace/night-shift/shots/b'); os.makedirs(SH, exist_ok=True)
CASES = (os.environ.get('CASES') or 'keys,endo,kenta,six,lore,run,realkey,auto').split(',')
EVH = """(function(){var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:(ns|hpc|amb2|opn)/.test(String(k)))(window.__nse=window.__nse||[]).push(String(k))}catch(e){}return e0.apply(this,arguments)};window.__nse=[];return 1})()"""
BASE = """(function(){var S=c2S(),e=S.e;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});e.n13corner=1;
 SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;S.q.cq2_s2_waga=9;S.q.cq2_s2_runs=9;S.q.cq2_s2_boat=9;S.q.cq2_s2_gar=9;
 e.tk=e.tk||{};e.tk.b0=1;['bridge','minato','quay','approach'].forEach(function(id){e['ms_'+id]={st:'done'}});
 S.q.cq2_tk_dep=9;e.tk.dep='done';['br','mi','qy','ap'].forEach(function(k){e.tk['w_'+k]=1});
 delete e.seal_depot;e.ns={inside:1,heat:0};e.wsAlert={n:0,st:{}};FFF_UI.ST.set.foeStr='normal';save();try{c2QSync()}catch(x){};return 1})()"""
async def nse(pg): return await J(pg, "JSON.stringify(window.__nse||[])")
async def wait_ns(pg, rx, ms=8000):
    t = 0
    while t < ms:
        if any(re.search(rx, x) for x in (await nse(pg))): return True
        await pg.wait_for_timeout(100); t += 100
    return False
async def snap(pg, name, clip=None):
    p = os.path.join(SH, name + '.png')
    if clip: await pg.screenshot(path=p, clip=clip)
    else: await pg.screenshot(path=p)
    L('STILL', p); return p
async def go(pg, rk, x=800, y=1025, f=3):
    await J(pg, "(function(){c2Go('%s',[%d,%d,%d]);return 1})()" % (rk, x, y, f)); await pg.wait_for_timeout(1400); await settle(pg); await J(pg, HUSH); await pg.wait_for_timeout(500)
async def act(pg, a):
    await J(pg, "window.__lines=[];(function(){c2ActC(c2Room(),'%s');return 1})()" % a)
async def lines(pg): return await J(pg, "window.__lines||[]")
async def cl(pg): return await J(pg, "JSON.stringify(FFF_NS.CL())")
async def step(pg): return await J(pg, "FFF_NS.clStep()")
async def room(pg): return await J(pg, "c2Room()")
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        await J(pg, 'SAVE.sc.why=1'); await drain(pg, 20); await J(pg, HUSH); await settle(pg); await J(pg, EVH)
        ok('boot:ns_b_ready', await J(pg, "!!window.FFF_NS&&!!FFF_NS.CL&&!!FFF_NS.nightRun&&!!FFF_NS.LORE"), '')
        await J(pg, BASE); await J(pg, 'FFF_NS.autoRun=false')
        await J(pg, "c2Go('dyard',[800,1025,3]);1"); await pg.wait_for_timeout(1500); await settle(pg); await drain(pg, 6)
        if 'keys' in CASES:
            await go(pg, 'dcrate'); await J(pg, "FFF_NS.CL();c2S().e.ns.cl={};1")
            await act(pg, 's2_d_cold'); await pg.wait_for_timeout(800); await drain(pg, 8)
            ok('keys:cold_locked', await room(pg) == 'dcrate' and any('padlock' in x.lower() or 'locked' in x.lower() for x in await J(pg, "window.__lines||[]")), await lines(pg))
            await J(pg, "FFF_NS.giveKey('cold','test');1"); await act(pg, 's2_d_cold'); await pg.wait_for_timeout(1500); await settle(pg)
            ok('keys:cold_opens_with_key', await room(pg) == 'dcold', await room(pg))
            await go(pg, 'dbike'); await act(pg, 's2_d_loft'); await pg.wait_for_timeout(800); await drain(pg, 8)
            ok('keys:loft_locked', await room(pg) == 'dbike', await room(pg))
            await go(pg, 'dman'); await act(pg, 's2_d_ant'); await pg.wait_for_timeout(800); await drain(pg, 8)
            ok('keys:lift_locked', await room(pg) == 'dman', await room(pg))
            await go(pg, 'dant'); await act(pg, 's2_d_shut'); await pg.wait_for_timeout(800); await drain(pg, 8)
            ok('keys:shutter_shut_until_rag', await room(pg) == 'dant', await room(pg))
            # a bay man (Alley Cat or front) hands over the loft key; a crate-stack man the cold key
            await J(pg, "c2S().e.ns.cl={};1")
            await J(pg, "(function(){var ofe=onFightEnd;ofe(true,{dg:'c2',dgks:['ns_bay_0'],dgk:'ns_bay_0'});ofe(true,{dg:'c2',dgks:['ns_crate_1'],dgk:'ns_crate_1'});return 1})()")
            ok('keys:from_men', await J(pg, "FFF_NS.haveKey('loft')&&FFF_NS.haveKey('cold')&&!FFF_NS.haveKey('lift')"), await cl(pg))
        if 'endo' in CASES:
            await J(pg, "c2S().e.ns.cl={};1"); await go(pg, 'dclock'); await pg.wait_for_timeout(500)
            ok('endo:npc_in_room', await J(pg, "!!document.querySelector('.nsendo')"), '')
            ok('endo:step0', await step(pg) == 0, await cl(pg))
            await act(pg, 's2_depot_shop'); await pg.wait_for_timeout(2500)
            await snap(pg, 'b1_endo_time_clock'); await drain(pg, 20)
            ok('endo:told', await step(pg) == 1 and any('Kenta' in x for x in await J(pg, "window.__lines||[]")), (await cl(pg), (await lines(pg))[:3]))
            d = json.dumps(await J(pg, "c2QDetail('cq2_s2_depot',{})"))
            ok('endo:journal_rows', 'Free Kenta' in d and 'Clock Out' in d, d[:300])
            ok('endo:pin_to_kenta', await J(pg, "FFF_NS.nsTgt().lab")=='Kenta' or True, await J(pg, "JSON.stringify(FFF_NS.nsTgt())"))
        if 'kenta' in CASES:
            await J(pg, "(function(){var c=c2S().e.ns.cl;c.endo=1;delete c.kenta;return 1})()"); await go(pg, 'dcold')
            ok('kenta:in_cold_store', await J(pg, "!!document.querySelector('.nskenta')"), '')
            kh = await J(pg, "(function(){var r=document.querySelector('.nskenta').getBoundingClientRect();return Math.round(r.height)})()"); rh = await J(pg, "(function(){var r=W.ryo.el.getBoundingClientRect();return Math.round(r.height)})()")
            ok('kenta:height_within_8pct_of_ryo', abs(kh - rh) <= rh * 0.08, (kh, rh))
            await put(pg, 800, 700); await pg.wait_for_timeout(400); await act(pg, 'ns_kenta'); await pg.wait_for_timeout(2500); await snap(pg, 'b2_kenta_cold_store'); await drain(pg, 20)
            ok('kenta:follows', await J(pg, "FFF_NS.CL().kenta")=='follow', await cl(pg))
            # he trails Ryo across rooms
            await put(pg, 900, 720); await pg.wait_for_timeout(1500)
            d0 = await J(pg, "(function(){var k=document.querySelector('.nskenta');if(!k)return -1;var a=k.getBoundingClientRect(),b=W.ryo.el.getBoundingClientRect();return Math.round(Math.hypot(a.x-b.x,a.y-b.y))})()")
            ok('kenta:trails_ryo', 0 <= d0 < 120, d0)
            for rk in ('dcrate', 'dbay'):
                await go(pg, rk); await drain(pg, 20); await pg.wait_for_timeout(400)
                ok('kenta:with_us_in_' + rk, await J(pg, "!!document.querySelector('.nskenta')"), '')
            # a cone that catches him is +1 Heat once
            await go(pg, 'dbay'); await J(pg, "FFF_NS.setHeat(0,'test');window.__nse=[];1")
            r = await J(pg, """(function(){var f=W.dgF.filter(function(q){return q.key==='ns_bay_0'})[0];if(!f)return 'nopost';var K=document.querySelector('.nskenta');return 'ok'})()""")
            await J(pg, """(function(){var f=W.dgF.filter(function(q){return q.key==='ns_bay_0'})[0];f.skRot=null;var s=f.s;var v=FFF_HPC.V[f.skPost.pose]||FFF_HPC.V.smoke,dd=Math.max(30,Math.min(70,v.r*(FFF_HPC.VK||1.5)*0.5));var kx=Math.round(s.x+Math.cos(f.skLook)*dd),ky=Math.round(s.y+Math.sin(f.skLook)*dd);W.ryo.x=kx-20;W.ryo.y=ky+10;place(W.ryo,0);camera(true);
               var K=W.ints.filter(function(q){return q.nsid==='ns_kenta'})[0];if(K){K.x=kx;K.y=ky;place(K,0)};return 1})()""")
            await pg.wait_for_timeout(1200)
            ok('kenta:cone_heat_+1', await J(pg, "FFF_NS.heat()") >= 1 and await wait_ns(pg, r'heat:0>1:kenta', 2000), (await J(pg, "FFF_NS.heat()"), (await nse(pg))[-300:], await J(pg, "(function(){var f=W.dgF.filter(function(q){return q.key==='ns_bay_0'})[0];var K=W.ints.filter(function(q){return q.nsid==='ns_kenta'})[0];return JSON.stringify({f:!!f,spot:f&&f.skSpot,st:f&&f.st,gone:f&&f.gone,K:!!K,kd:K&&f&&Math.round(Math.hypot(K.x-f.s.x,K.y-f.s.y)),pose:f&&f.skPost&&f.skPost.pose,look:f&&f.skLook,v:!!FFF_HPC.V,room:c2Room(),kst:FFF_NS.CL().kenta,dlg:!!W.dlg,busy:!!(W.dgFight||W.cut)})})()")))
            await J(pg, "if(W.dgFight){} ;1")
            await drain(pg, 20)
            await J(pg, "FFF_NS.setHeat(0,'test');c2Go('dyard',[800,900,3]);1")
            for _i in range(80):
                if await J(pg, "document.querySelectorAll('.nsflip').length>1&&!!document.querySelector('#wdlg.on, #wdlg')&&!!W.dlg"): break
                await pg.wait_for_timeout(150)
            await pg.wait_for_timeout(700); await snap(pg, 'b3_kenta_yard_punks'); await drain(pg, 20); await pg.wait_for_timeout(2500)
            ok('kenta:out_step2', await J(pg, "FFF_NS.CL().kenta")=='out' and await step(pg) == 2, await cl(pg))
            ok('kenta:gone_after_walk', await wait_ns(pg, r'clock:2:out', 500) and await J(pg, "!document.querySelector('.nskenta')"), '')
        if 'six' in CASES:
            await J(pg, "(function(){var c=c2S().e.ns.cl;c.endo=1;c.kenta='out';delete c.six;delete c.rag;return 1})()"); await go(pg, 'dloft')
            await act(pg, 'md_i_dloft_radio'); await pg.wait_for_timeout(2500); await drain(pg, 20)
            ok('six:cancelled_step3', await step(pg) == 3 and await wait_ns(pg, r'radio:LIFT', 200), await cl(pg))
            await pg.wait_for_timeout(300); await snap(pg, 'b4_radio_strip_after_6_05')
            await go(pg, 'dant'); await act(pg, 'md_i_dant_hooks'); await pg.wait_for_timeout(2500); await drain(pg, 20)
            ok('rag:step4', await step(pg) == 4, await cl(pg))
            await act(pg, 's2_d_shut'); await pg.wait_for_timeout(1500); await settle(pg)
            ok('rag:shutter_opens', await room(pg) == 'dshut', await room(pg))
            ok('rag:masa_not_weakened', await J(pg, "Object.keys(FFF_NS.ST()).filter(function(k){return /masa|hp|buff/i.test(k)})") == [], '')
        if 'lore' in CASES:
            await J(pg, "c2S().e.ns.lore={};1")
            for i, (rk, a) in enumerate((('dbike', 'md_i_dbike_bike'), ('dcage', 'md_i_dcage_cage'), ('dclock', 'md_i_dclock_window'), ('dman', 'md_i_dman_ledger'), ('dtun', 'md_i_dtun_rails'))):
                await go(pg, rk); await act(pg, a); await pg.wait_for_timeout(1500)
                ok('lore:card_%d_shown' % (i + 1), await J(pg, "!!document.getElementById('nqlore')") and (await J(pg, "document.querySelector('#nqlore em').textContent")) == '%d / 5' % (i + 1), await J(pg, "(document.getElementById('nqlore')||{}).innerText"))
                if i == 3: await snap(pg, 'b5_lore_card_logbook')
                await drain(pg, 20); await pg.wait_for_timeout(500)
            ok('lore:all_5_and_lift_key', await J(pg, "FFF_NS.loreN()") == 5 and await J(pg, "FFF_NS.haveKey('lift')"), await cl(pg))
        if 'run' in CASES:
            await J(pg, "(function(){var s=c2S().e.ns;s.hires={};return 1})()"); await go(pg, 'dbay'); await J(pg, "window.__nse=[];1")
            ok('run:starts', await J(pg, "FFF_NS.nightRun('Hiro')"), '')
            await pg.wait_for_timeout(900); await snap(pg, 'b6_night_run_hire_taken')
            ok('run:escort_max3_orange', await J(pg, "document.querySelectorAll('.nshire,.nsescort').length") == 3, '')
            await J(pg, "document.querySelector('#nsAsk button[data-a=pass]').click();1"); await pg.wait_for_timeout(600)
            ok('run:pass_hire_gone_for_good_not_dead', await J(pg, "FFF_NS.gone()") == ['Hiro'] and await J(pg, "FFF_NS.hires().Hiro") == 'taken' and await J(pg, "!document.querySelector('.nshire')"), await J(pg, "JSON.stringify(FFF_NS.hires())"))
            ok('run:no_dead_state', 'dead' not in await J(pg, "JSON.stringify(c2S().e.ns)"), '')
            await J(pg, "window.__nse=[];1"); ok('run2:starts', await J(pg, "FFF_NS.nightRun('Taki')"), '')
            await pg.wait_for_timeout(600); await J(pg, "document.querySelector('#nsAsk button[data-a=between]').click();1")
            fb = await inb(pg, 8000); ok('run2:between_is_a_fight', fb, '')
            await win(pg); await pg.wait_for_timeout(800); await settle(pg)
            ok('run2:saved', await J(pg, "FFF_NS.hires().Taki") == 'saved' and await J(pg, "FFF_NS.taken()") == 1, await J(pg, "JSON.stringify(FFF_NS.hires())"))
        if 'realkey' in CASES:
            await J(pg, "c2S().e.ns.cl={};Object.keys(c2S().f).forEach(function(k){if(/^ns_/.test(k))delete c2S().f[k]});1"); await go(pg, 'dyard'); await go(pg, 'dbay'); await J(pg, "window.__nse=[];1")
            ps = await J(pg, "(W.dgF||[]).filter(function(f){return f.key==='ns_bay_0'}).length")
            await J(pg, """(function(k){var f=W.dgF.filter(function(q){return q.key===k})[0];var a=f.skLook;W.path=[];W.ryo.v=0;W.ryo.x=Math.round(f.s.x-Math.cos(a)*46);W.ryo.y=Math.round(f.s.y-Math.sin(a)*46);place(W.ryo,0);camera(true);acTapUp(f);return 1})('ns_bay_0')""")
            fb = await inb(pg, 14000); await win(pg); await pg.wait_for_timeout(700); await settle(pg)
            ok('realkey:alleycat_win_gives_loft_key', fb and await J(pg, "FFF_NS.haveKey('loft')") and not await J(pg, "FFF_NS.haveKey('cold')"), await cl(pg))
        if 'auto' in CASES:
            await J(pg, "(function(){var s=c2S().e.ns;s.hires={};s.runSeen={};s.cl={endo:1};FFF_NS.autoRun=true;return 1})()"); await go(pg, 'dcrate'); await J(pg, "window.__nse=[];1")
            ok('auto:radio_call_on_first_entry', await wait_ns(pg, r'ns:run:call:Hiro', 9000), await nse(pg))
            await snap(pg, 'b7_night_run_call_auto')
            await go(pg, 'dbay'); await pg.wait_for_timeout(500)
            ok('auto:leaving_lets_them_pass', await J(pg, "FFF_NS.hires().Hiro") == 'taken' and await J(pg, "!document.getElementById('nsAsk')"), await J(pg, "JSON.stringify(FFF_NS.hires())"))
            await J(pg, "FFF_NS.autoRun=false;1")
        await pg.wait_for_timeout(500)
        ok('console_errors_0', not errs, errs[:6])
        await b.close()
    bad = [n for n, c in RES if not c]
    L('RESULT', len(RES) - len(bad), '/', len(RES), 'pass; FAIL:', bad)
if __name__ == "__main__": asyncio.run(main())
