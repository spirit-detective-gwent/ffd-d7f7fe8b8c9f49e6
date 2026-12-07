"""jin-arc harness: Jin's stealth streets (FFF_JS). PT_SPEED=4 via env; CASES=comma list; STREET=ch|es|ne|st."""
import asyncio, json, os, re, sys
os.environ.setdefault('SITE', '/workspace/jin-arc/wt')
sys.path.insert(0, '/workspace/waga-stealth/test')
from wslib import *
import wslib
from playwright.async_api import async_playwright
SID = os.environ.get('STREET', 'ch')
NS = "FFF_JS.streets['%s']" % SID
PRE = {'ch': 'jsc_', 'es': 'jse_', 'ne': 'jsn_', 'st': 'jsq_'}
ORDER = ['ch', 'es', 'ne', 'st']
TK = {k: ORDER[:i] for i, k in enumerate(ORDER)}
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
 e.seal_depot=1;e.seal_sento=1;delete e.seal_game;e.tk=e.tk||{};e.tk.b0=1;e.tk.d1=1;e.tk.d2=1;e.ws={st:'done'};S.q.cq2_s2_waga=9;SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;
 Object.keys(S.f).forEach(function(k){if(/^js[cenq]_|^tk_(ch|es|ne|st)_/.test(k))delete S.f[k]});['ch','es','ne','st'].forEach(function(k){delete e['js_'+k];delete e.tk['w_'+k]});delete e.jsAlert;delete e.turfmap;
 S.q.cq2_tk_syn=took.length>=3?2:took.length;e.tk.syn=sid;
 took.forEach(function(k){e['js_'+k]={st:'done'};e.tk['w_'+k]=1});
 e['js_'+sid]={st:'on',intro:1};save();try{c2QSync()}catch(x){};return JSON.stringify({act:FFF_JS.active(sid),next:FFF_JS.next(),syn:e.tk.syn})})"""
BEHIND = "(function(k,d){var m=" + NS + ".MEN.filter(function(f){return f.key===k})[0];if(!m)return null;return [Math.round(m.s.x-Math.cos(m.fa)*d),Math.round(m.s.y-Math.sin(m.fa)*d)]})"
GSEV = "(function(){if(window.__gsev)return 1;window.__gsev=1;var c0=window.comment;window.__cmt=[];window.comment=function(L){try{(L||[]).forEach(function(l){__cmt.push((l[0]||'')+': '+String(l[1]||''))})}catch(e){}return c0.apply(this,arguments)};var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:js:/.test(String(k)))(window.__evs=window.__evs||[]).push(String(k))}catch(e){}return e0.apply(this,arguments)};return 1})()"
CAND = "(function(k,i){var m=" + NS + ".MEN.filter(function(f){return f.key===k})[0];if(!m)return null;var a=m.fa+[Math.PI,Math.PI/2,-Math.PI/2][i],d=[60,64,64][i];return [Math.round(m.s.x+Math.cos(a)*d),Math.round(m.s.y+Math.sin(a)*d)]})"
CONECHK = """(function(){var bad=[],n=0,vis=function(e){if(!e||!e.isConnected)return false;var c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'&&parseFloat(c.opacity)>0.05};
 var ns=""" + NS + """,a=ns.api,M=a?a.MEN:[];
 document.querySelectorAll('.wscone').forEach(function(c){if(!vis(c))return;n++;var f=M.filter(function(q){return q.cone===c})[0];if(!f||!vis(f.s.el)||!c2S().f[f.key]===false)bad.push('wscone:'+(f?f.key:'orphan'));else if(c2S().f[f.key])bad.push('wscone:down:'+f.key)});
 document.querySelectorAll('.jscone').forEach(function(c){if(!vis(c))return;n++;var b=c.previousElementSibling;if(!b||!b.classList.contains('jscam')||!vis(b))bad.push('jscone:orphan')});
 document.querySelectorAll('.jsq').forEach(function(q){var r=q.querySelector('.wscone');if(r)bad.push('queue_has_cone')});
 return JSON.stringify({n:n,bad:bad})})()"""
async def to_street(pg, took):
    await J(pg, GSEV); await J(pg, HUSH); await drain(pg, 8); await settle(pg)
    await J(pg, "(function(){if(c2Room()!=='town'){c2Go('town',[2560,3300,0])}return 1})()"); await pg.wait_for_timeout(700)
    L('DIAG', await J(pg, "JSON.stringify({js:!!window.FFF_JS,err:String(window.__JS_ERR||''),live:window.FFF_JS&&FFF_JS.live,streets:window.FFF_JS&&Object.keys(FFF_JS.streets||{})})"))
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
    tg = await J(pg, "(W.tagL||[]).concat([]).some(function(t){return t.key==='c2_town:js_gate_%s'})" % SID); ok('clean:gate_tag', tg)
    mk = await J(pg, "c2QT()"); g = await J(pg, NS + ".STREET.gate.at"); ok('clean:marker', isinstance(mk, dict) and abs(mk.get('x', 0) - g[0]) + abs(mk.get('y', 0) - g[1]) < 140, mk)
    rm = await enter(pg); ok('clean:in_room', rm == await J(pg, NS + ".STREET.key"), rm)
    if shots: await pg.wait_for_timeout(500); await shot(pg, 'street_entry')
    keys = await J(pg, NS + ".MEN.map(function(f){return f.key})"); ok('clean:men', len(keys) >= 2, keys)
    ok('clean:no_interactables', await J(pg, "(W.tagL||[]).every(function(t){return /:ws_(h|p|ac)_/.test(t.key)||/exit/.test(t.key)})"), await J(pg, "(W.tagL||[]).map(function(t){return t.key})"))
    real = 0; waved = False
    for k in list(keys):
        if real >= 2: break
        done = False
        await J(pg, "(function(){var ns=" + NS + ",t=ns.D.twist.type;if(ns.mute)ns.mute(true);if(t==='flicker')ns.force('dark');if(t==='queue')ns.force(true);return 1})()")
        await pg.wait_for_timeout(300)
        for tr in range(6):
            p = await J(pg, CAND + "('%s',%d)" % (k, tr % 3))
            if not p: break
            await put(pg, p[0], p[1]); await pg.wait_for_timeout(250)
            if (await J(pg, NS + ".acNow()")) == k + ':Alley Cat': done = True; break
            await pg.wait_for_timeout(500)
        if not done: L('INFO not calm', k, await J(pg, NS + ".acNow()")); continue
        L('INFO calm', k, p, await J(pg, "JSON.stringify(c2S().e.js_%s)" % SID))
        lab = await ac(pg, k); ok('clean:prompt:' + k, lab == 'Alley Cat:silent', lab)
        fb = await inb(pg, 8000); ok('clean:alleycat_fight:' + k, fb and await J(pg, "(window.__evs||[]).some(function(e){return /ac:path:opnTD/.test(e)})"))
        if fb and real == 0:
            await pg.wait_for_timeout(1500)
            if shots: await shot(pg, 'battle_stage')
            ok('clean:battle_stage', await J(pg, "FFF_BTROOM(FFF_UI.ST.story)") == await J(pg, NS + ".STREET.rid"), await J(pg, "FFF_BTROOM(FFF_UI.ST.story)"))
        await win(pg); await pg.wait_for_timeout(500)
        if shots and not await J(pg, NS + ".api.live().length"):  # the last Suit just went down: catch the takeover wave as it plays (the finale would be drained by settle)
            for t in range(90):
                if await J(pg, "(window.__evs||[]).some(function(e){return /ws:banner/.test(e)})"): await pg.wait_for_timeout(700); break
                if await J(pg, "!!(W.dlg||W.scr)") and not await J(pg, "(window.__evs||[]).some(function(e){return /ws:finale/.test(e)})"): await drain(pg, 1)
                await pg.wait_for_timeout(100)
            if await J(pg, "c2Room()") == await J(pg, NS + ".STREET.key"): await shot(pg, 'takeover_wave'); waved = True
        await settle(pg)
        ok('clean:down:' + k, await J(pg, "!!c2S().f['%s']" % k)); real += 1
        await J(pg, "(function(){var ns=" + NS + ";if(ns.force)ns.force(null);if(ns.mute)ns.mute(false);return 1})()")
        await put(pg, *(await J(pg, NS + ".STREET.entry"))); await pg.wait_for_timeout(1300)
    cc = await J(pg, CONECHK); cc = cc if isinstance(cc, dict) else json.loads(cc); ok('clean:cones_only_with_guards_after_downs', not cc['bad'], cc)
    left = await J(pg, NS + ".MEN.map(function(f){return f.key})")
    if left:
        await J(pg, "(function(l){l.forEach(function(k){c2S().f[k]=1;var M=" + NS + ".MEN,i=M.findIndex(function(m){return m.key===k});if(i>=0){try{M[i].s.el.remove();M[i].cone.remove();M[i].ring.remove()}catch(e){}M.splice(i,1)}});" + NS + ".finaleWhenFree();return 1})(%s)" % json.dumps(left))
    ok('clean:unseen', await J(pg, NS + ".unseen()") or not await J(pg, "!!(c2S().e.js_%s||{}).seen" % SID), await J(pg, "JSON.stringify(c2S().e.js_%s)" % SID))
    ok('clean:finale', await wait_ev(pg, r'ws:finale', 9000))
    ok('clean:banner', await wait_ev(pg, r'ws:banner', 9000)); await pg.wait_for_timeout(900)
    ok('clean:no_orphan_cones_in_wave', await J(pg, "[].slice.call(document.querySelectorAll('.wscone')).every(function(c){var f=" + NS + ".api.MEN.filter(function(q){return q.cone===c})[0];return f&&f.s.el&&f.s.el.isConnected&&!c2S().f[f.key]})"), await J(pg, "document.querySelectorAll('.wscone').length"))
    if shots and not waved: await shot(pg, 'takeover_wave')
    mp = await wait_ev(pg, r'tm:mapopen:' + SID, 14000); ok('clean:map_paint', mp)
    if mp and shots: await pg.wait_for_timeout(1500); await shot(pg, 'map_paint')
    ok('clean:won', await wait_ev(pg, r'ws:won', 12000))
    await settle(pg); await pg.wait_for_timeout(1500); await drain(pg, 10); await pg.wait_for_timeout(1500); await drain(pg, 10); await settle(pg)
    q = await J(pg, "JSON.stringify({room:c2Room(),took:FFF_JS.took('%s'),next:FFF_JS.next(),syn:c2S().e.tk.syn,qj:c2S().q.cq2_tk_syn,turf:FFF_TURFMAP.isCaptured('%s'),crews:C2CREW.filter(function(c){return /^tk_(ch|es|ne)/.test(c.k)}).length,strip:!!((c2S().e.nq||{}).won||{}).strip})" % (SID, SID))
    q = q if isinstance(q,dict) else json.loads(q)
    ok('clean:town+took', q['room'] == 'town' and q['took'], q)
    ok('clean:turf', q['turf'], q); ok('clean:no_tk_crews', q['crews'] == 0, q)
    nxt = {'ch': 'es', 'es': 'ne', 'ne': 'st', 'st': 'done'}[SID]
    ok('clean:chain', q['syn'] == nxt and (q['qj'] == 9 if SID == 'st' else q['qj'] != 9) and (q['strip'] if SID == 'st' else True), q)
    if shots: await put(pg, *(await J(pg, NS + ".STREET.gate.at"))); await pg.wait_for_timeout(1500); await shot(pg, 'town_after')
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
    ok('spot:seen_flag', await J(pg, "!!(c2S().e.js_%s||{}).seen" % SID))
WALKCHK = """(function(){var ns=""" + NS + """,D=ns.D,S=D.street,a=ns.api,bad=[];
 var inR=function(x,y,r){return x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]};var walk=function(x,y){return S.open.some(function(r){return inR(x,y,r)})&&!S.block.some(function(r){return inR(x,y,r)})};
 a.MEN.forEach(function(f){if(!walk(f.s.x,f.s.y))bad.push('man:'+f.key+':'+Math.round(f.s.x)+','+Math.round(f.s.y))});
 if(ns.bodies)ns.bodies().forEach(function(b,i){if(!walk(b[0],b[1]))bad.push('queue:'+i+':'+b)});
 if(ns.vehicles)ns.vehicles().forEach(function(v){var L=D.twist.lanes[v.lane];if(v.r[0]<L.x0-6||v.r[2]>L.x1+6)bad.push('vehicle_off_lane:'+v.r);});
 if(D.twist.cams)D.twist.cams.forEach(function(c,i){if(walk(c.at[0],c.at[1]))bad.push('cam_on_floor:'+i)});
 if(D.twist.cams)D.twist.cams.forEach(function(c,i){[S.entry,S.exit.at].forEach(function(p,j){var dx=p[0]-c.at[0],dy=p[1]-8-c.at[1],d=Math.hypot(dx,dy),an=Math.atan2(dy,dx),lo=Math.min(c.a0,c.a1)-c.ang*Math.PI/180,hi=Math.max(c.a0,c.a1)+c.ang*Math.PI/180;for(var k=-1;k<=1;k++){var q=an+k*2*Math.PI;if(d<c.rng&&q>=lo&&q<=hi)bad.push('cam'+i+'_covers_'+(j?'exit':'entry'))}})});
 var r=W.ryo;if(r&&!walk(r.x,r.y))bad.push('ryo:'+Math.round(r.x)+','+Math.round(r.y));
 [S.entry,S.exit.at].forEach(function(p,i){if(!walk(p[0],p[1]-6))bad.push('spot'+i+':'+p)});
 S.hides.forEach(function(hh){if(!walk(hh.at[0],hh.at[1]))bad.push('hide:'+hh.id)});
 return JSON.stringify({bad:bad,men:a.MEN.length})})()"""
async def c_walk(pg):
    await to_street(pg, TK[SID]); await enter(pg); await J(pg, "(function(){var ns=" + NS + ";if(ns.mute)ns.mute(true);return 1})()")
    await put(pg, *(await J(pg, NS + ".STREET.entry")))
    bads = []; cones = []
    for i in range(16):
        w = await J(pg, WALKCHK); w = w if isinstance(w, dict) else json.loads(w); bads += w['bad']
        c = await J(pg, CONECHK); c = c if isinstance(c, dict) else json.loads(c); cones += c['bad']
        if SID == 'ch' and i == 3: await J(pg, NS + ".spawn('bus',1,700)")
        await pg.wait_for_timeout(700)
    ok('walk:actors_on_walkable', not bads, sorted(set(bads))[:10])
    ok('walk:cones_only_with_visible_guard', not cones, sorted(set(cones))[:10])
    gate = await J(pg, "(function(){var G=" + NS + ".STREET.gate;return 1})()")
    await shot(pg, 'walk_overview')
async def c_twist(pg):
    await to_street(pg, TK[SID]); await enter(pg)
    SG = "(function(k){var a=" + NS + ".api,f=a.MEN.filter(function(q){return q.key===k})[0];return a.sight(f)})"
    K = lambda st: "(function(){var a=" + NS + ".api;return (a.MEN.filter(function(f){return f.p.sid==='%s'||(f.key||'').slice(-%d)==='%s'})[0]||a.MEN[0]).key})()" % (st, len(st), st)
    chip = "(function(){var c=document.getElementById('jsChip');if(!c)return false;var r=c.getBoundingClientRect();return r.left>195&&r.top<220&&c.classList.contains('on')})()"
    if SID == 'ch':
        await J(pg, NS + ".api.MEN.forEach(function(f){})"); k = await J(pg, K('e2'))
        r = await J(pg, "(function(k){var ns=" + NS + ",a=ns.api,f=a.MEN.filter(function(q){return q.key===k})[0];W.ryo.x=190;W.ryo.y=760;var s0=a.sight(f);ns.spawn('bus',1,760);var s1=a.sight(f);return [s0,s1]})('%s')" % k)
        s0, s1 = r; await pg.wait_for_timeout(60); await shot(pg, 'rush_bus_cover')
        ok('twist:bus_blinds_far_side', s0 > 0 and s1 == 0, (k, s0, s1))
        await put(pg, *(await J(pg, NS + ".STREET.entry"))); await J(pg, "window.__evs=[]")
        seen = set()
        for i in range(84):  # > one 18 s traffic cycle at 1x
            for e in await evs(pg):
                m = re.search(r'js:rush:(bus|van):', e)
                if m: seen.add(m.group(1))
            await pg.wait_for_timeout(250)
        ok('twist:rush_schedule', {'bus', 'van'} <= seen, seen)
        await put(pg, 350, 1280); await J(pg, NS + ".spawn('van',0,1150)"); await pg.wait_for_timeout(1200)
        v = await J(pg, NS + ".vehicles()"); ok('twist:holds_for_crosswalk', any(x['lane'] == 0 and x['r'][3] < 1252 for x in v) and await wait_ev(pg, r'js:rush:hold', 500), v)
        ok('twist:chip_top_right', await J(pg, chip))
    if SID == 'es':
        k = await J(pg, K('s2'))
        r = await J(pg, "(function(k){var ns=" + NS + ",a=ns.api,f=a.MEN.filter(function(q){return q.key===k})[0];W.ryo.x=300;W.ryo.y=620;ns.force('dark');var s1=a.sight(f),rk=ns.rngK;ns.force('lit');var s0=a.sight(f);ns.force('dark');return [s0,s1,rk]})('%s')" % k)
        s0, s1, rk = r; await pg.wait_for_timeout(120); await shot(pg, 'neon_dark'); await J(pg, NS + ".force('lit')"); await put(pg, *(await J(pg, NS + ".STREET.entry"))); await pg.wait_for_timeout(200); await shot(pg, 'neon_lit')
        ok('twist:dark_cones_60', abs((rk or 0) - 0.6) < 0.01 and s1 == 0 and s0 > 0, (s0, s1, rk))
        await J(pg, NS + ".force(null)"); await put(pg, *(await J(pg, NS + ".STREET.entry"))); ph = set()
        for i in range(40): ph.add(await J(pg, NS + ".phase()")); await pg.wait_for_timeout(250)
        ok('twist:flicker_pattern', {'lit', 'buzz', 'dark'} <= ph, ph)
        ok('twist:chip_top_right', await J(pg, chip))
    if SID == 'ne':
        await J(pg, NS + ".force(true)"); await pg.wait_for_timeout(300)
        c = await J(pg, NS + ".D.twist.cams[1]"); a0 = c['a0']
        import math
        x = int(c['at'][0] + math.cos(a0) * 160); y = int(c['at'][1] + math.sin(a0) * 160)
        await put(pg, x, y + 8); await pg.wait_for_timeout(300); await shot(pg, 'camera_rec')
        ok('twist:camera_sees', await J(pg, NS + ".sees(1)"), (x, y))
        ok('twist:camera_calls_suit', await wait_ev(pg, r'js:cam:spot:1', 4000) and await inb(pg, 6000))
        await win(pg); await settle(pg)
        await J(pg, NS + ".force(false)"); await put(pg, x, y + 8); await pg.wait_for_timeout(300)
        ok('twist:camera_blind_spot', not await J(pg, NS + ".sees(1)"))
        await J(pg, NS + ".force(null)"); an = []
        for i in range(12): an.append(round(await J(pg, NS + ".ang(1)"), 2)); await pg.wait_for_timeout(300)
        ok('twist:cameras_pan', max(an) - min(an) > 0.2, an)
        ok('twist:chip_top_right', await J(pg, chip))
    if SID == 'st':
        await J(pg, NS + ".force(true)"); await pg.wait_for_timeout(300)
        b = await J(pg, NS + ".bodies()"); ok('twist:queue_line', len(b) >= 10, b)
        k = await J(pg, K('q2'))
        bx = b[4]; f = await J(pg, "(function(k){var f=" + NS + ".api.MEN.filter(function(q){return q.key===k})[0];return [f.s.x,f.s.y]})('%s')" % k)
        ty = int(f[1] + (bx[1] - 22 - f[1]) * 2.2); tx = int(f[0] + (bx[0] - f[0]) * 2.2)
        await put(pg, tx, ty + 8); await pg.wait_for_timeout(250)
        bl = await J(pg, "(function(k){var a=" + NS + ".api,f=a.MEN.filter(function(q){return q.key===k})[0];return a.sight(f)===0})('%s')" % k)
        await shot(pg, 'queue_cover'); ok('twist:body_blocks_view', bl, (tx, ty, bx, f))
        await J(pg, NS + ".force(null)"); l0 = await J(pg, NS + ".line()"); await put(pg, *(await J(pg, NS + ".STREET.entry")))
        ok('twist:queue_shuffles', await wait_ev(pg, r'js:queue:step', 9000)); await pg.wait_for_timeout(1500)
        await shot(pg, 'queue_moved'); ok('twist:chip_top_right', await J(pg, chip))
async def c_town(pg):
    await to_street(pg, [])
    for sid in await J(pg, "Object.keys(FFF_JS.streets)"):
        g = await J(pg, "(function(s){var G=FFF_JS.streets[s].STREET.gate;return {at:okAt(G.at[0],G.at[1]),out:okAt(G.out[0],G.out[1]),npc:okAt(FFF_JS.streets[s].STREET.townNpcAt[0],FFF_JS.streets[s].STREET.townNpcAt[1]),xy:G.at}})('%s')" % sid)
        ok('town:walkable_gate:' + sid, g['at'] and g['out'] and g['npc'], g)
    await shot(pg, 'town_gate_' + SID)
async def main():
    cases = os.environ.get('CASES', 'clean,twist,spot,walk').split(',')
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
