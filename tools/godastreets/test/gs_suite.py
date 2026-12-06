"""goda-arc harness: Gōda's stealth streets (FFF_GS). PT_SPEED=4 default via env; CASES=comma list; STREET=ud|wc|hr|ww|bt."""
import asyncio, json, os, re, sys
os.environ.setdefault('SITE', '/workspace/goda-arc/site')
sys.path.insert(0, '/workspace/waga-stealth/test')
from wslib import *
import wslib
from playwright.async_api import async_playwright
SID = os.environ.get('STREET', 'ud')
NS = "FFF_GS.streets['%s']" % SID
PRE = {'ud': 'gsu_', 'wc': 'gsw_', 'hr': 'gsh_', 'ww': 'gsl_', 'bt': 'gsb_'}
TK = {'ud': [], 'wc': ['ud'], 'hr': ['ud'], 'ww': ['ud', 'wc', 'hr'], 'bt': ['ud', 'wc', 'hr', 'ww']}
PRE['ww'] = 'gsl_'
async def evs(pg): return await J(pg, "window.__evs||[]")
async def wait_ev(pg, rx, ms=6000):
    t = 0
    while t < ms:
        if any(re.search(rx, x) for x in await evs(pg)): return True
        await pg.wait_for_timeout(100); t += 100
    return False
async def put(pg, x, y):
    await J(pg, "(function(){W.path=[];W.arrive=null;W.run=false;W.ryo.v=0;W.ryo.moving=false;W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}camera(true);return 1})()" % (x, y, x, y + 26))
FREE = "!(W.scr||W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.ambOn||W.opnOn)"
async def settle(pg, ms=8000):
    t = 0
    while t < ms:
        if await J(pg, FREE): return True
        if await J(pg, GK.INB) or await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 6)
        await pg.wait_for_timeout(150); t += 150
    return False
async def win(pg, n=12):
    for i in range(14):
        await drain(pg, n)
        if await J(pg, "!W.dgFight&&W.on&&!W.scr&&!(FFF_UI.ST.b&&!FFF_UI.ST.b.over)&&!W.waveQ"): break
        await pg.wait_for_timeout(300)
STATE = """(function(sid,took){var S=c2S(),e=S.e;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});e.n13='done';e.n13corner=1;
 e.seal_depot=1;e.tk=e.tk||{};e.tk.b0=1;e.tk.d1=1;e.ws={st:'done'};S.q.cq2_s2_waga=9;SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;
 Object.keys(S.f).forEach(function(k){if(/^gs[uwhlb]_/.test(k))delete S.f[k]});['ud','wc','hr','ww','bt'].forEach(function(k){delete e['gs_'+k]});e.gs={tk:{}};delete e.gsAlert;delete e.turfmap;
 e.nq=e.nq||{};e.nq.won=e.nq.won||{};
 took.forEach(function(k){e['gs_'+k]={st:'done'};e.gs.tk[k]=1});
 if(took.indexOf('ud')>=0){e.nq.udon=1;e.nq.udonFin=1;S.q.cq2_nq_west=0;S.q.cq2_nq_cold=0}
 if(took.indexOf('wc')>=0){S.q.cq2_nq_west=9;e.nq.won.west=1} if(took.indexOf('hr')>=0){S.q.cq2_nq_cold=9;e.nq.won.hotel=1}
 if(took.indexOf('ww')>=0){S.q.cq2_nq_paint=9;S.q.cq2_nq_door=0;e.nq.won.wall=1;e.gs.pairDone=1}
 if(took.indexOf('bt')>=0){S.q.cq2_nq_door=9;e.guardGone_sento=1;e.baseOpen_bat=1;S.q.cq2_nq_seal=0}
 e['gs_'+sid]={st:'on',intro:1};save();try{c2QSync()}catch(x){};return JSON.stringify({pre:FFF_TK_PRE('sento'),act:FFF_GS.active(sid),next:FFF_GS.next()})})"""
BEHIND = "(function(k,d){var m=" + NS + ".MEN.filter(function(f){return f.key===k})[0];if(!m)return null;return [Math.round(m.s.x-Math.cos(m.fa)*d),Math.round(m.s.y-Math.sin(m.fa)*d)]})"
GSEV = "(function(){if(window.__gsev)return 1;window.__gsev=1;var c0=window.comment;window.__cmt=[];window.comment=function(L){try{(L||[]).forEach(function(l){__cmt.push((l[0]||'')+': '+String(l[1]||''))})}catch(e){}return c0.apply(this,arguments)};var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:gs:/.test(String(k)))(window.__evs=window.__evs||[]).push(String(k))}catch(e){}return e0.apply(this,arguments)};return 1})()"
CAND = "(function(k,i){var m=" + NS + ".MEN.filter(function(f){return f.key===k})[0];if(!m)return null;var a=m.fa+[Math.PI,Math.PI/2,-Math.PI/2][i],d=[60,64,64][i];return [Math.round(m.s.x+Math.cos(a)*d),Math.round(m.s.y+Math.sin(a)*d)]})"
async def to_street(pg, took):
    await J(pg, GSEV); await J(pg, HUSH); await drain(pg, 8); await settle(pg)
    await J(pg, "(function(){if(c2Room()!=='town'){c2Go('town',[2560,3300,0])}return 1})()"); await pg.wait_for_timeout(700)
    L('DIAG', await J(pg, "JSON.stringify({gs:!!window.FFF_GS,err:String(window.__GS_ERR||''),live:window.FFF_GS&&FFF_GS.live,streets:window.FFF_GS&&Object.keys(FFF_GS.streets||{})})"))
    st = await J(pg, STATE + "('%s',%s)" % (SID, json.dumps(took)))
    await pg.wait_for_timeout(800); await settle(pg, 20000); await J(pg, HUSH)
    g = await J(pg, NS + ".STREET.gate.at"); await put(pg, g[0], g[1] - 40); await pg.wait_for_timeout(600); await settle(pg, 8000)
    L('STATE', st); return st
async def enter(pg):
    await J(pg, "window.__evs=[]"); await J(pg, NS + ".enter()"); await wait_ev(pg, r'ws:pop:', 8000); await settle(pg); await J(pg, HUSH)
    for i in range(80):
        if await J(pg, NS + ".ready()"): break
        await pg.wait_for_timeout(150)
    L('ENTER', await J(pg, "JSON.stringify({room:c2Room(),men:"+NS+".MEN.length,ev:(window.__evs||[]).slice(-8)})")); return await J(pg, "c2Room()")
async def ac(pg, key, ms=8000):
    t = 0
    while t < ms:
        r = await J(pg, "(function(){var t=(W.tagL||[]).filter(function(q){return q.key.indexOf(':ws_ac_%s')>0})[0];if(!t)return '';tagTap(t);return t.lab+(t.silent?':silent':'')})()" % key)
        if r: return r
        await pg.wait_for_timeout(120); t += 120
    return ''
async def inb(pg, ms=6000):
    t = 0
    while t < ms:
        if await J(pg, GK.INB): return True
        await pg.wait_for_timeout(100); t += 100
    return False
async def c_clean(pg, shots=True):
    st = await to_street(pg, TK[SID]); st = st if isinstance(st,dict) else json.loads(st); ok('clean:active', st['act'], st)
    if shots: await shot(pg, 'town_gate_marker')
    tg = await J(pg, "(W.tagL||[]).concat([]).some(function(t){return t.key==='c2_town:gs_gate_%s'})" % SID); ok('clean:gate_tag', tg)
    mk = await J(pg, "c2QT()"); g = await J(pg, NS + ".STREET.gate.at"); ok('clean:marker', isinstance(mk, dict) and abs(mk.get('x', 0) - g[0]) + abs(mk.get('y', 0) - g[1]) < 140, mk)
    rm = await enter(pg); ok('clean:in_room', rm == await J(pg, NS + ".STREET.key"), rm)
    if shots: await pg.wait_for_timeout(500); await shot(pg, 'street_entry')
    keys = await J(pg, NS + ".MEN.map(function(f){return f.key})"); ok('clean:men', len(keys) >= 2, keys)
    ok('clean:no_interactables', await J(pg, "(W.tagL||[]).every(function(t){return /:ws_(h|p|ac)_/.test(t.key)||/exit/.test(t.key)})"), await J(pg, "(W.tagL||[]).map(function(t){return t.key})"))
    real = 0
    for k in list(keys):
        if real >= 2: break
        done = False
        await J(pg, "(function(k){var ns=" + NS + ",a=ns.api,f=a.MEN.filter(function(q){return q.key===k})[0];if(!ns.force)return 0;if(ns.banks){var B=ns.D.twist.banks;for(var i=0;i<B.length;i++){var m=B[i].man;if(m&&Math.abs(f.p.x-m[0])<4&&Math.abs(f.p.y-m[1])<4){ns.force(i);return 1}}return 0}if(ns.turning){ns.force(true);return 1}if(ns.beat){ns.force(true);return 1}return 0})('%s')" % k)
        await pg.wait_for_timeout(300)
        for tr in range(6):
            p = await J(pg, CAND + "('%s',%d)" % (k, tr % 3))
            if not p: break
            await put(pg, p[0], p[1]); await pg.wait_for_timeout(250)
            if (await J(pg, NS + ".acNow()")) == k + ':Alley Cat': done = True; break
            await pg.wait_for_timeout(500)
        if not done: L('INFO not calm', k, await J(pg, NS + ".acNow()")); continue
        lab = await ac(pg, k); ok('clean:prompt:' + k, lab == 'Alley Cat:silent', lab)
        fb = await inb(pg, 8000); ok('clean:alleycat_fight:' + k, fb and await J(pg, "(window.__evs||[]).some(function(e){return /ac:path:opnTD/.test(e)})"))
        if fb and real == 0:
            await pg.wait_for_timeout(1500)
            if shots: await shot(pg, 'battle_stage')
            ok('clean:battle_stage', await J(pg, "FFF_BTROOM(FFF_UI.ST.story)") == await J(pg, NS + ".STREET.rid"), await J(pg, "FFF_BTROOM(FFF_UI.ST.story)"))
        await win(pg); await pg.wait_for_timeout(500); await settle(pg)
        ok('clean:down:' + k, await J(pg, "!!c2S().f['%s']" % k)); real += 1
        await J(pg, "(function(){var ns=" + NS + ";if(ns.force)ns.force(null);return 1})()")
        await put(pg, *(await J(pg, NS + ".STREET.entry"))); await pg.wait_for_timeout(1300)
    left = await J(pg, NS + ".MEN.map(function(f){return f.key})")
    if left:
        await J(pg, "(function(l){l.forEach(function(k){c2S().f[k]=1;var M=" + NS + ".MEN,i=M.findIndex(function(m){return m.key===k});if(i>=0){try{M[i].s.el.remove()}catch(e){}M.splice(i,1)}});" + NS + ".finaleWhenFree();return 1})(%s)" % json.dumps(left))
    ok('clean:unseen', await J(pg, NS + ".unseen()") or not await J(pg, "!!(c2S().e.gs_%s||{}).seen" % SID))
    if SID == 'bt':
        await wait_ev(pg, r'gs:exitscene:bt', 6000); await pg.wait_for_timeout(1400); await shot(pg, 'kaneda_exit_scene')
        for i in range(10):
            await drain(pg, 3)
            if await wait_ev(pg, r'gs:exitscene:done', 600): break
    ok('clean:finale', await wait_ev(pg, r'ws:finale', 9000))
    ok('clean:banner', await wait_ev(pg, r'ws:banner', 9000)); await pg.wait_for_timeout(900)
    if shots: await shot(pg, 'takeover_wave')
    mp = await wait_ev(pg, r'tm:mapopen:' + SID, 14000); ok('clean:map_paint', mp)
    if mp and shots: await pg.wait_for_timeout(1500); await shot(pg, 'map_paint')
    ok('clean:won', await wait_ev(pg, r'ws:won', 12000))
    if SID == 'bt':
        ok('clean:kaneda_exit_scene', await J(pg, "(window.__lines||[]).some(function(l){return /^c2_doorman: .*door to watch/.test(l)})") and await J(pg, "(function(e){var a=e.indexOf('world:gs:exitscene:done:bt'),b=e.findIndex(function(x){return /ws:finale/.test(x)});return a>=0&&b>a})(window.__evs||[])"), await J(pg, "(window.__lines||[]).slice(-5)"))
    await settle(pg); await pg.wait_for_timeout(1500); await drain(pg, 10); await pg.wait_for_timeout(1500); await drain(pg, 10); await settle(pg)
    q = await J(pg, "JSON.stringify({room:c2Room(),took:FFF_GS.took('%s'),next:FFF_GS.next(),q:{west:c2S().q.cq2_nq_west,cold:c2S().q.cq2_nq_cold,paint:c2S().q.cq2_nq_paint,door:c2S().q.cq2_nq_door,seal:c2S().q.cq2_nq_seal},turf:FFF_TURFMAP.isCaptured('%s'),crews:C2CREW.filter(function(c){return /^nq_/.test(c.k)}).length,nt:Object.keys(FFF_NT.L||{})})" % (SID, SID))
    q = q if isinstance(q,dict) else json.loads(q)
    DEFD = set(await J(pg, "Object.keys(FFF_GS.streets)"))
    ok('clean:town+took', q['room'] == 'town' and q['took'], q)
    ok('clean:turf', q['turf'], q); ok('clean:no_nq_crews', q['crews'] == 0, q)
    exp = {'ud': lambda q: q['q']['west'] == 0 and q['q']['cold'] == 0 and set(q['next']) == {'wc', 'hr'} & DEFD,
           'wc': lambda q: q['q']['west'] == 9, 'hr': lambda q: q['q']['cold'] == 9,
           'ww': lambda q: q['q']['paint'] == 9 and q['q']['door'] == 0 and set(q['next']) == {'bt'} & DEFD,
           'bt': lambda q: q['q']['door'] == 9 and q['q']['seal'] == 0}[SID]
    ok('clean:chain', exp(q), q)
    if shots: await put(pg, *(await J(pg, NS + ".STREET.gate.at"))); await pg.wait_for_timeout(1500); await shot(pg, 'town_after')
async def c_twist(pg):
    await to_street(pg, TK[SID]); await enter(pg)
    if SID == 'ud':
        h = []
        for i in range(30):
            h.append((await J(pg, "FFF_GS.streets.ud.phase()"), round(await J(pg, NS + ".CFG.hearR"))))
            await pg.wait_for_timeout(500)
        ph = set(x[0] for x in h); L('fryer', h)
        roar = [x[1] for x in h if x[0] == 'roar']; quiet = [x[1] for x in h if x[0] == 'quiet']
        ok('twist:fryer_phases', {'roar', 'quiet'} <= ph, ph)
        ok('twist:fryer_hear40', roar and quiet and max(roar) <= 0.41 * min(quiet) + 1, (roar[:3], quiet[:3]))
        ok('twist:chip_top_right', await J(pg, "(function(){var c=document.getElementById('gsChip');if(!c)return false;var r=c.getBoundingClientRect();return r.left>195&&r.top<220})()"))
        await shot(pg, 'fryer_chip')
    if SID == 'wc':
        sm = []
        for i in range(24):
            sm.append(tuple(await J(pg, NS + ".banks()"))); await pg.wait_for_timeout(250)
        L('banks', sm[:12]); flat = set(x for t in sm for x in t)
        ok('twist:shutter_cycle', {'up', 'tell', 'down'} <= flat, flat)
        await J(pg, NS + ".force(-1)"); await pg.wait_for_timeout(300)
        k = await J(pg, "(function(){var a=" + NS + ".api;return a.MEN.filter(function(f){return Math.abs(f.p.x-420)<4})[0].key})()")
        await put(pg, 300, 985); await pg.wait_for_timeout(250)
        ok('twist:shut_blind', await J(pg, "(function(k){var a=" + NS + ".api,f=a.MEN.filter(function(q){return q.key===k})[0];return a.sight(f)===0})('%s')" % k))
        await shot(pg, 'shutter_shut'); await pg.wait_for_timeout(1500)
        ok('twist:shut_no_spot', not any(re.search(r'ws:spot:', x) for x in await evs(pg)))
        await J(pg, NS + ".force(1)"); await pg.wait_for_timeout(200); await shot(pg, 'shutter_open')
        ok('twist:open_spots', await wait_ev(pg, r'ws:spot:' + k, 4000), await J(pg, "(function(k){var a=" + NS + ".api,f=a.MEN.filter(function(q){return q.key===k})[0];return JSON.stringify({b:" + NS + ".banks(),sight:a.sight(f),fa:f.fa,x:f.s.x,y:f.s.y,ryo:[W.ryo.x,W.ryo.y],hid:a.hidden(),busy:a.busy(),gr:a.grace(),light:a.light?a.light(W.ryo.x,W.ryo.y):null,rng:f.p.rng})})('%s')" % k))
    if SID == 'hr':
        k = await J(pg, "(function(){var a=" + NS + ".api;return a.MEN.filter(function(f){return Math.abs(f.p.x-290)<4})[0].key})()")
        await J(pg, NS + ".force(true)"); await pg.wait_for_timeout(400)
        ok('twist:door_turn_no_refl', not await J(pg, NS + ".refl('%s')" % k))
        await put(pg, 285, 365); await pg.wait_for_timeout(200); await shot(pg, 'door_turning')
        await J(pg, NS + ".force(false)"); await pg.wait_for_timeout(250)
        ok('twist:refl_on', bool(await J(pg, NS + ".refl('%s')" % k)))
        await shot(pg, 'mirror_reflection')
        ok('twist:mirror_spot', await wait_ev(pg, r'gs:mirror:spot:' + k, 4000))
        ok('twist:chip_top_right', await J(pg, "(function(){var c=document.getElementById('gsChip');if(!c)return false;var r=c.getBoundingClientRect();return r.left>195&&r.top<220})()"))
    if SID == 'ww':
        sm = {}
        for i in range(36):
            b = await J(pg, "(function(){var a=" + NS + ".api;return a.live().map(function(f){return f.key+':'+" + NS + ".beat(f.key)+':'+f.fa.toFixed(2)})})()")
            for x in b:
                k_, bb, fa = x.split(':'); sm.setdefault(k_, set()).add(bb)
            await pg.wait_for_timeout(250)
        L('beats', sm)
        ok('twist:spray_beats', all({'spray', 'shake', 'look'} <= v for v in sm.values()) and len(sm) == 3, sm)
        h0 = await J(pg, NS + ".CFG.hearR"); await J(pg, NS + ".clock(20.6)"); await pg.wait_for_timeout(1500)
        h1 = await J(pg, NS + ".CFG.hearR"); ok('twist:train_quiet', await J(pg, NS + ".rumble()") and h1 < h0 * 0.2, (h0, h1))
        await shot(pg, 'train_rumble')
        ok('twist:chip_top_right', await J(pg, "(function(){var c=document.getElementById('gsChip');if(!c)return false;var r=c.getBoundingClientRect();return r.left>195&&r.top<220})()"))
    if SID == 'bt':
        h1 = await J(pg, "(function(){var a=" + NS + ".api;return a.MEN.filter(function(f){return Math.abs(f.p.x-220)<4})[0].key})()")
        k1 = await J(pg, "(function(){var a=" + NS + ".api;return a.MEN.filter(function(f){return f.p.sprite==='c2_doorman'})[0].key})()")
        SG = "(function(k){var a=" + NS + ".api,f=a.MEN.filter(function(q){return q.key===k})[0];return a.sight(f)})"
        await J(pg, NS + ".force(true)"); await put(pg, 226, 545); await pg.wait_for_timeout(300)
        ok('twist:steam_blinds_guard', await J(pg, SG + "('%s')" % h1) == 0); await shot(pg, 'steam_cover')
        await J(pg, NS + ".force(false)"); await pg.wait_for_timeout(300)
        ok('twist:clear_guard_sees', (await J(pg, SG + "('%s')" % h1)) > 0)
        await J(pg, NS + ".force(true)"); await put(pg, 262, 500); await pg.wait_for_timeout(300)
        ok('twist:kaneda_lantern_sees_through_steam', (await J(pg, SG + "('%s')" % k1)) > 0)
        await J(pg, NS + ".force(null)")
        sm = []
        await put(pg, *(await J(pg, NS + ".STREET.entry")))
        for i in range(30):
            sm.append(tuple(await J(pg, NS + ".steam()"))); await pg.wait_for_timeout(250)
        ok('twist:steam_123', len(set(sm)) >= 3, list(dict.fromkeys(sm))[:6])
async def c_boss(pg):
    await to_street(pg, TK[SID]); await enter(pg)
    k1 = await J(pg, "(function(){var a=" + NS + ".api;return a.MEN.filter(function(f){return f.p.sprite==='c2_doorman'})[0].key})()")
    ok('boss:three_men', len(await J(pg, NS + ".MEN.map(function(f){return f.key})")) == 3)
    await put(pg, 362, 300); await pg.wait_for_timeout(400)
    lab = await J(pg, "(function(){var t=(W.tagL||[]).filter(function(q){return q.key.indexOf(':ws_ac_%s')>0})[0];return t?t.lab+(t.silent?':silent':''):''})()" % k1)
    ok('boss:tag_reads_fight', lab == 'Fight', lab)
    await ac(pg, k1); fb = await inb(pg, 8000)
    cx = await J(pg, "(window.__ctxs||[]).slice(-1)[0]||null")
    ok('boss:front_fight_no_alleycat', fb and await J(pg, "(window.__evs||[]).some(function(e){return /ws:kaneda:front/.test(e)})") and not await J(pg, "(window.__evs||[]).some(function(e){return /ac:path:opnTD/.test(e)})"), cx)
    ok('boss:kaneda_alone', bool(cx) and cx.get('grp') == ['c2_doorman'], cx and cx.get('grp'))
    await pg.wait_for_timeout(1200); await shot(pg, 'kaneda_fight'); await win(pg); await settle(pg)
    ok('boss:kaneda_down', await J(pg, "!!c2S().f['%s']" % k1))
async def c_town(pg):
    await to_street(pg, [])
    ids = await J(pg, "Object.keys(FFF_GS.streets)")
    for sid in ids:
        g = await J(pg, "(function(s){var G=FFF_GS.streets[s].STREET.gate;return {at:okAt(G.at[0],G.at[1]),out:okAt(G.out[0],G.out[1]),xy:G.at}})('%s')" % sid)
        ok('town:walkable_gate:' + sid, g['at'] and g['out'], g)
    order = ['ud', 'wc', 'hr', 'ww', 'bt']
    took = [x for x in order if x in ids]
    await J(pg, STATE + "('%s',%s)" % (took[-1], json.dumps(took)))
    await J(pg, "(function(t){var S=c2S(),e=S.e;t.forEach(function(k){e['gs_'+k]={st:'done'};e.gs.tk[k]=1});return 1})(%s)" % json.dumps(took))
    await settle(pg, 15000)
    for sid in took:
        D = await J(pg, "(function(s){var D=FFF_GS.streets[s].D;var Z=(root.FFF_QS&&FFF_QS.ZONES||[]).filter(function(z){return z.id===D.turf.nt})[0];return {nt:D.turf.nt,r:Z?Z.r:D.turf.r}})('%s')" % sid)
        r = D['r']; cx, cy = (r[0] + r[2]) // 2, (r[1] + r[3]) // 2
        p = await J(pg, "(function(x,y){for(var d=0;d<400;d+=30)for(var a=0;a<6.28;a+=0.8){var px=Math.round(x+Math.cos(a)*d),py=Math.round(y+Math.sin(a)*d);if(okAt(px,py))return [px,py]}return [x,y]})(%d,%d)" % (cx, cy))
        await put(pg, p[0], min(p[1] + 300, 4000)); await pg.wait_for_timeout(300)
        await J(pg, "(function(x,y){W.dlg=false;W.busy=false;W.path=[];walkTo(x,y,true);return 1})(%d,%d)" % (p[0], p[1]))
        t = 0; got = False
        while t < 9000:
            got = await J(pg, "(function(n){var o=FFF_NT.L&&FFF_NT.L[n];return !!(o&&o.sp&&o.sp.some(function(s){return s&&s.el&&s.el.isConnected}))})('%s')" % D['nt'])
            if got: break
            await pg.wait_for_timeout(300); t += 300
        ok('town:turned_folk:' + sid, got, await J(pg, "JSON.stringify({L:Object.keys(FFF_NT.L||{}),won:(FFF_QS.ZONES||[]).filter(function(z){return z.id==='%s'}).map(function(z){try{return z.won()}catch(e){return 'x'}}),zr:FFF_NT.ZR&&FFF_NT.ZR['%s'],zs:FFF_NT.ZS&&FFF_NT.ZS['%s'],ryo:[W.ryo.x,W.ryo.y],qdoor:c2S().q.cq2_nq_door,ev:(window.__evs||[]).filter(function(e){return /:nt:/.test(e)}).slice(-5)})" % (D['nt'], D['nt'], D['nt'])))
        if got and sid in ('wc', 'hr', 'ww'): await shot(pg, 'turned_' + sid)
async def c_spot(pg):
    await to_street(pg, TK[SID]); await enter(pg)
    k = await J(pg, "(function(){var a=" + NS + ".api,L=a.live();var O=" + NS + ".STREET.open[0],fr=function(f){var x=f.s.x+Math.cos(f.fa)*90,y=f.s.y+Math.sin(f.fa)*90;return x>O[0]&&x<O[2]&&y>O[1]+20&&y<O[3]};var b=L.filter(function(f){return L.some(function(o){return o!==f&&a.zoneOf(o)===a.zoneOf(f)})&&!(" + NS + ".banks)&&(" + NS + ".beat||fr(f))})[0]||L.filter(function(f){return f.p.pose!=='look'})[0]||L[0];return b.key})()")
    p = await J(pg, "(function(k){var ns=" + NS + ",m=ns.MEN.filter(function(f){return f.key===k})[0],fa=ns.beat?(m.p.wallFa!=null?m.p.wallFa:m.p.fa)+Math.PI:m.fa;return [Math.round(m.s.x+Math.cos(fa)*90),Math.round(m.s.y+Math.sin(fa)*90)]})('%s')" % k)
    await put(pg, p[0], p[1])
    ok('spot:caught', await wait_ev(pg, r'ws:spot:', 9000))
    fb = await inb(pg, 6000); bi = await J(pg, "((function(){var U=FFF_UI.ST,c=U.story&&U.story.ctx||{};return {ids:U.story&&U.story.foes,op:c.wsOP,caught:c.wsCaught}})())")
    bi = bi if isinstance(bi, dict) else json.loads(bi)
    zm = await J(pg, "(function(k){var a=" + NS + ".api,f=a.MEN.filter(function(q){return q.key===k})[0];return a.live().filter(function(o){return a.zoneOf(o)===a.zoneOf(f)}).length})('%s')" % k)
    ok('spot:normal_fight_zone_mates', fb and not bi.get('op') and len(bi.get('ids') or []) == min(3, zm), (bi, zm))
    await win(pg); await settle(pg)
    ok('spot:seen_flag', await J(pg, "!!(c2S().e.gs_%s||{}).seen" % SID))
async def main():
    cases = os.environ.get('CASES', 'clean,twist,spot' + (',boss' if SID == 'bt' else '')).split(',')
    async with async_playwright() as p:
        for c in cases:
            wslib.OUTD = OUTD; b, pg = await boot(p)
            err0 = len(errs)
            try: await globals()['c_' + c](pg)
            except Exception as e: ok('exc:' + c, False, repr(e)[:300])
            ok('noerr:' + c, len(errs) == err0, errs[err0:err0 + 5])
            await b.close()
    n = sum(1 for r in RES if r[1]); L('RESULT', '%d/%d' % (n, len(RES)), 'FAILS:', [r[0] for r in RES if not r[1]])
asyncio.run(main())
