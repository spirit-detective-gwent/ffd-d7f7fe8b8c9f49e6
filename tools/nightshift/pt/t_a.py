"""night-shift milestone a: gate, HPC posts + cones on the main line, Alley Cat from behind (2 rooms), a front fight, Heat + chip.
usage: PT_SPEED=4 SITE=/workspace/night-shift/wt python t_a.py   (CASES=gate,bay,crate,front to pick)"""
import asyncio, json, os, re, sys, time
os.environ.setdefault('SITE', '/workspace/night-shift/wt'); os.environ.setdefault('OUT', '/workspace/night-shift/test/out')
sys.path.insert(0, '/workspace/masa-streets/test')
from suite import *
SH = os.environ.get('SHOTS_A', '/workspace/night-shift/shots/a'); os.makedirs(SH, exist_ok=True)
CASES = (os.environ.get('CASES') or 'gate,bay,crate,front').split(',')
EVH = """(function(){var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:(ns|hpc|amb2|opn)/.test(String(k)))(window.__nse=window.__nse||[]).push(String(k))}catch(e){}return e0.apply(this,arguments)};window.__nse=[];return 1})()"""
BASE = """(function(done){var S=c2S(),e=S.e;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});e.n13corner=1;
 SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;S.q.cq2_s2_waga=9;S.q.cq2_s2_runs=9;S.q.cq2_s2_boat=9;S.q.cq2_s2_gar=9;
 e.tk=e.tk||{};e.tk.b0=1;['bridge','minato','quay'].forEach(function(id){e['ms_'+id]={st:'done'}});
 if(done){e.ms_approach={st:'done'};S.q.cq2_tk_dep=9;e.tk.dep='done';['br','mi','qy','ap'].forEach(function(k){e.tk['w_'+k]=1})}
 else{delete e.ms_approach;S.q.cq2_tk_dep=1;e.tk.dep='ap';delete e.tk.w_ap;['br','mi','qy'].forEach(function(k){e.tk['w_'+k]=1});['tk_br_0','tk_br_1','tk_mi_0','tk_mi_1','tk_mi_2'].forEach(function(k){S.f[k]=1})}
 delete e.seal_depot;e.ns={};e.wsAlert={n:0,st:{}};FFF_UI.ST.set.foeStr='normal';save();try{c2QSync()}catch(x){};return 1})"""
async def nse(pg): return await J(pg, "JSON.stringify(window.__nse||[])")
async def wait_ns(pg, rx, ms=8000):
    t = 0
    while t < ms:
        if any(re.search(rx, x) for x in await nse(pg)): return True
        await pg.wait_for_timeout(100); t += 100
    return False
async def snap(pg, name, clip=None):
    p = os.path.join(SH, name + '.png')
    if clip: await pg.screenshot(path=p, clip=clip)
    else: await pg.screenshot(path=p)
    L('STILL', p); return p
async def go(pg, rk, x=800, y=1025, f=3):
    await J(pg, "(function(){c2Go('%s',[%d,%d,%d]);return 1})()" % (rk, x, y, f)); await pg.wait_for_timeout(1400); await settle(pg); await J(pg, HUSH); await pg.wait_for_timeout(500)
POSTS = "JSON.stringify((W.dgF||[]).filter(function(f){return f.key&&/^ns_/.test(f.key)&&f.s&&f.s.el&&f.s.el.isConnected}).map(function(f){var r=f.s.el.getBoundingClientRect();return {k:f.key,x:Math.round(f.s.x),y:Math.round(f.s.y),look:+(f.skLook||0).toFixed(2),h:Math.round(r.height),cone:!!(f.skCone&&f.skCone.isConnected),ok:okAt(f.s.x,f.s.y+30)}}))"
RYOH = "(function(){var r=W.ryo.el.getBoundingClientRect();return Math.round(r.height)})()"
async def heat(pg): return await J(pg, "FFF_NS.heat()")
async def alley(pg, rk, key):
    await J(pg, "window.__nse=[]")
    # freeze his turn for the strike only (the cycle resumes after the fight): stand 46 px behind his current look and press Ambush
    r = await J(pg, """(function(k){var f=W.dgF.filter(function(q){return q.key===k})[0];if(!f)return 'nopost';var a=f.skLook;W.path=[];W.ryo.v=0;
      var x=Math.round(f.s.x-Math.cos(a)*46),y=Math.round(f.s.y-Math.sin(a)*46);W.ryo.x=x;W.ryo.y=y;place(W.ryo,0);camera(true);
      var dbg={fl:['on','busy','dlg','pan','cut','scr','paused','fading','lying','dgFight','ambOn','opnOn','runUp','forced'].filter(function(n){return n==='on'?!W.on:!!W[n]}).join(','),side:ambSide(f),gsk:gskLive(),has:opnHas('alley'),foe:opnSnkFoe(f),tap:ambOkTap(f),cheap:opnCheapFoe(f),noticed:opnSnkNoticed(f),ctx:opnSnkCtx(),amb:ambCtxOk(f),tags:tagsLive(),cool:W.cool,spot:f.skSpot,st:f.st,inside:!!W.inside};dbg.ac=acTapUp(f);dbg.act=ambushAct();return JSON.stringify(dbg)})('%s')""" % key)
    turn = await wait_ns(pg, r'td:turn:', 6000)
    if turn: await pg.wait_for_timeout(60); await snap(pg, 'a3_alleycat_turnaround_' + rk)
    fb = await inb(pg, 14000); e = await nse(pg)
    return r, fb, e
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        await J(pg, 'SAVE.sc.why=1'); await drain(pg, 20); await J(pg, HUSH); await settle(pg); await J(pg, EVH)
        ok('boot:ns_ready', await J(pg, "!!window.FFF_NS&&!!FFF_HPC"), '')
        ryoH = {}
        if 'gate' in CASES:
            await J(pg, "(function(){if(c2Room()!=='town'){c2Go('town',[4300,3900,0])}return 1})()"); await pg.wait_for_timeout(900)
            await J(pg, BASE + "(false)"); await put(pg, 4300, 3890); await pg.wait_for_timeout(500); await J(pg, "window.__nse=[]")
            await J(pg, "c2Enter('depot');1"); g = await wait_ns(pg, r'ns:gate:locked:1', 5000); await pg.wait_for_timeout(700)
            await pg.wait_for_timeout(1200); txt = await J(pg, "(document.getElementById('wdlg')||{}).innerText||''"); L('lines', await J(pg, "JSON.stringify((window.__lines||[]).slice(-4))"))
            for i in range(40):
                t_ = await J(pg, "(document.getElementById('wdlg')||{}).innerText||''")
                if 'Then the streets first' in t_ and '.' in t_.split('first')[-1]: break
                await pg.wait_for_timeout(80)
            if g: await snap(pg, 'a1_locked_door_line')
            lns = await J(pg, "window.__lines||[]"); ok('gate:locked_with_line', g and await J(pg, "c2Room()") == 'town' and any('Masa\u2019s streets still' in x for x in lns) and any('Then the streets first' in x for x in lns), lns[-3:])
            await drain(pg, 10); await settle(pg)
            await J(pg, BASE + "(true)"); await J(pg, "c2Enter('depot');1"); await pg.wait_for_timeout(2500); await settle(pg); await drain(pg, 10)
            ok('gate:open_after_4_streets', await J(pg, "c2Room()") == 'dyard', await J(pg, "c2Room()"))
        else:
            await J(pg, BASE + "(true)"); await J(pg, "c2S().e.ns.inside=1;1")
        if 'bay' in CASES or 'crate' in CASES:
            await go(pg, 'dbay'); ps = await J(pg, POSTS); rh = await J(pg, RYOH); ryoH['bay'] = rh
            ok('bay:posts<=3_with_cones', 0 < len(ps) <= 3 and all(q['cone'] for q in ps), ps)
            ok('bay:mdep_barks_off', await J(pg, "(FFF_MDEP.crew()||[]).filter(function(s){return !s.gone&&s.el&&s.el.isConnected}).length") == 0, '')
            ok('bay:heat_chip_shown', await J(pg, "!!document.querySelector('#nsHeat.on')"), '')
            ok('bay:guard_height_within_5pct', all(abs(q['h'] - rh) <= rh * 0.05 for q in ps), {'ryo': rh, 'g': [q['h'] for q in ps]})
            await put(pg, 760, 900); await pg.wait_for_timeout(600); await snap(pg, 'a2_bay_guard_cone')
        for rk, room_ in (('bay', 'dbay'), ('crate', 'dcrate')):
            if rk not in CASES: continue
            if await J(pg, "c2Room()") != room_: await go(pg, room_)
            ps = await J(pg, POSTS); key = ps[0]['k'] if ps else ''
            if rk == 'crate': ok('crate:posts<=3_with_cones', 0 < len(ps) <= 3 and all(q['cone'] for q in ps), ps); ryoH['crate'] = await J(pg, RYOH)
            await J(pg, "FFF_NS.setHeat(2,'test');1"); h0 = await heat(pg)
            r, fb, e = await alley(pg, rk, key); ap = alley_path(e)
            ok('%s:alleycat_real_path' % rk, fb and ap and not any('amb2:ko' in x for x in e), (r, [x for x in e if 'td:' in x or 'alley' in x or 'ko' in x][-10:]))
            await win(pg); await pg.wait_for_timeout(600); await settle(pg); h1 = await heat(pg)
            ok('%s:alleycat_win_heat_-1' % rk, h0 == 2 and h1 == 1 and await J(pg, "!!c2S().f['%s']" % key), (h0, h1))
        if 'front' in CASES:
            await go(pg, 'dbike'); ps = await J(pg, POSTS); key = ps[0]['k']; await J(pg, "FFF_NS.setHeat(0,'test');window.__nse=[];1")
            # stand in his cone, 70 px in front, and wait: "?" then "!" then he comes at you (a normal fight)
            await J(pg, """(function(k){var f=W.dgF.filter(function(q){return q.key===k})[0];f.skRot=null;W.path=[];W.ryo.v=0;W.ryo.x=Math.round(f.s.x+Math.cos(f.skLook)*70);W.ryo.y=Math.round(f.s.y+Math.sin(f.skLook)*70);place(W.ryo,0);camera(true);return 1})('%s')""" % key)
            q = await wait_ns(pg, r'hpc:notice:' + key, 6000); s = await wait_ns(pg, r'hpc:spot:' + key, 6000)
            if s: await pg.wait_for_timeout(150); await snap(pg, 'a4_heat_chip_spotted'); await snap(pg, 'a4_heat_chip_crop', clip={'x': 230, 'y': 100, 'width': 160, 'height': 110})
            fb = await inb(pg, 8000); hs = await heat(pg); e = await nse(pg)
            ok('front:notice_spot_fight', q and s and fb and any('hpc:fight:front:' + key in x for x in e), [x for x in e if key in x][-6:])
            await win(pg); await pg.wait_for_timeout(600); await settle(pg)
            ok('front:heat_+1_once', hs == 1 and await heat(pg) == 1, (hs, await heat(pg)))
            ok('front:chip_shows_1', await J(pg, "document.querySelectorAll('#nsHeat i.hot').length") == 1, '')
            ryoH['bike'] = await J(pg, RYOH)
        L('ryo heights', ryoH)
        await pg.wait_for_timeout(500)
        ok('console_errors_0', not errs, errs[:6])
        await b.close()
    bad = [n for n, c in RES if not c]
    L('RESULT', len(RES) - len(bad), '/', len(RES), 'pass; FAIL:', bad)
if __name__ == "__main__": asyncio.run(main())
