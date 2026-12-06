"""goda-arc harness: Kitsune-no-Yu "Steam Hours" (FFF_GB). PT_SPEED=4 default via env; CASES=comma list."""
import asyncio, json, os, re, sys
os.environ.setdefault('SITE', '/workspace/goda-arc/site'); os.environ.setdefault('OUT', '/workspace/goda-arc/shots/bath2')
sys.path.insert(0, '/workspace/waga-stealth/test'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from wslib import *
import wslib
from playwright.async_api import async_playwright
os.environ['STREET'] = 'bt'
import importlib.util
spec = importlib.util.spec_from_file_location('gsx', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gs_suite.py'))
src = open(spec.origin).read().split('async def main():')[0]
G = {}; exec(compile(src, 'gs_suite_head', 'exec'), G)
STATE, GSEV, put, settle, wait_ev, win, inb = G['STATE'], G['GSEV'], G['put'], G['settle'], G['wait_ev'], G['win'], G['inb']
# test-only: the shared tapper matches a button reading 'Map'; during Gōda's intro the 'map is beside Menu' hint is up and the tap opened the map/menu.
# A player tapping Next never touches it, so only this suite's copy of the tapper drops 'Map'.
try:
    _gk = wslib.GK
    if '|Map|' in _gk.TAPS: _gk.TAPS = _gk.TAPS.replace('|Map|', '|')
except Exception as _e: print('TAPS patch skipped', _e)
GBEV = "(function(){if(window.__gbev)return 1;window.__gbev=1;var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:(gb|hpc|nq):/.test(String(k)))(window.__evs=window.__evs||[]).push(String(k))}catch(e){}return e0.apply(this,arguments)};return 1})()"
OUTD = os.environ.get('OUT', '/workspace/goda-arc/shots/bath2')
os.makedirs(OUTD, exist_ok=True)
async def to_bath(pg, k='sento', at=(440, 1290, 3), extra=''):
    await J(pg, GSEV); await J(pg, GBEV); await J(pg, HUSH); await drain(pg, 8); await settle(pg)
    await J(pg, "(function(){if(c2Room()!=='town'){c2Go('town',[2560,3300,0])}return 1})()"); await pg.wait_for_timeout(700)
    await J(pg, STATE + "('bt',%s)" % json.dumps(['ud', 'wc', 'hr', 'ww', 'bt']))
    await J(pg, "(function(){var S=c2S(),e=S.e;e.gs_bt={st:'done'};e.gs.tk.bt=1;delete e.gb;e.nqW={};Object.keys(S.f).forEach(function(k){if(/^(lm_sento|nq_[uk]_|hcp_|gb_tab)/.test(k))delete S.f[k]});" + extra + "save();return 1})()")
    await settle(pg, 15000); await J(pg, HUSH)
    await J(pg, "window.__evs=[]")
    await J(pg, "(function(k,a){c2Go(k,a);return 1})('%s',%s)" % (k, json.dumps(list(at))))
    await pg.wait_for_timeout(1500); await settle(pg, 9000); await J(pg, HUSH)
    for i in range(30):
        if await J(pg, "!!(window.FFF_GB&&c2Room()==='%s'&&document.querySelectorAll('.gbexit').length)" % k): break
        await pg.wait_for_timeout(200)
    L('BATH', await J(pg, "JSON.stringify({room:c2Room(),gb:!!window.FFF_GB,err:window.__GB_ERR||'',posts:(FFF_HPC.posts||[]).length,ex:document.querySelectorAll('.gbexit').length,ev:(window.__evs||[]).filter(function(x){return /gb|hpc:wing/.test(x)}).slice(-6)})"))
POSTS = "(function(){var k=c2Room();return (FFF_HPC.posts||[]).filter(function(f){return f.s&&f.s.el&&f.s.el.isConnected}).map(function(f){return {k:f.key,id:f.id,x:Math.round(f.s.x),y:Math.round(f.s.y),r:FFF_GB.roomOf(k,f.s.x,f.s.y)}})})()"
async def cap_check(pg, k):
    P = await J(pg, POSTS); P = P if isinstance(P, list) else json.loads(P)
    by = {}
    for p in P: by[p['r']] = by.get(p['r'], 0) + 1
    ok('cap:%s:max3' % k, P and max(by.values()) <= 3, by)
    ok('cap:%s:hustlers_only' % k, all(p['id'] in ('c2_hustler', 'c2_doorman') for p in P), [p['id'] for p in P])
    return P
async def c_rooms(pg):
    await to_bath(pg)
    ok('ready', await J(pg, "!!window.FFF_GB&&!window.__GB_ERR"), await J(pg, "window.__GB_ERR||''"))
    ok('cap:table', await J(pg, "Object.values(FFF_GB.cap()).every(function(n){return n<=3})"), await J(pg, "JSON.stringify(FFF_GB.cap())"))
    P = await cap_check(pg, 'sento')
    ok('cap:sento:per_draft', len(P) == 8, len(P))
    ok('exits:sento', await J(pg, "document.querySelectorAll('.gbexit').length") >= 6)
    ok('exits:chute_locked', await J(pg, "[].some.call(document.querySelectorAll('.gbexit'),function(d){return /Boiler/.test(d.textContent)&&d.classList.contains('lk')})"))
    ok('hud:heat_chip', await J(pg, "!!document.querySelector('#gbHeat.on')"))
    ok('pa:counter', await wait_ev(pg, r'gb:pa:COUNTER', 6000))
    await put(pg, 1200, 1250); await pg.wait_for_timeout(500); await shot(pg, 'sento_genkan_changing')
    for k, at in (('sentoU', (440, 1290, 3)), ('sentoK', (440, 1290, 3))):
        await J(pg, "window.__evs=[]"); await J(pg, "(function(k,a){c2Go(k,a);return 1})('%s',%s)" % (k, json.dumps(list(at)))); await pg.wait_for_timeout(1500); await settle(pg, 9000); await J(pg, HUSH)
        for i in range(30):
            if await J(pg, "c2Room()==='%s'&&document.querySelectorAll('.gbexit').length>0" % k): break
            await pg.wait_for_timeout(200)
        P = await cap_check(pg, k)
        ok('exits:' + k, await J(pg, "document.querySelectorAll('.gbexit').length") >= 4)
        await shot(pg, k + '_entry')
    ok('cap:sentoU:per_draft', await J(pg, "FFF_HPC.P.sentoU.length") == 4)
    ok('cap:sentoK:per_draft', await J(pg, "FFF_HPC.P.sentoK.length") == 3)
    await J(pg, "(function(){var w=c2S().e.nqW=c2S().e.nqW||{};w.deck=1;return 1})()")
    ok('rag:scene', await wait_ev(pg, r'gb:rag', 4000)); await pg.wait_for_timeout(600); await drain(pg, 6); await settle(pg)
    ok('rag:drawn', await J(pg, "!!document.querySelector('.gbrag')"))
    await put(pg, 620, 420); await pg.wait_for_timeout(400); await shot(pg, 'deck_rag')
async def c_steam(pg):
    await to_bath(pg)
    ok('steam:clouds', await J(pg, "document.querySelectorAll('.gbsteam').length") == 6)
    p = await J(pg, "(function(){var c=document.querySelectorAll('.gbsteam')[0];var m=/translate3d\\((-?\\d+)px, *(-?\\d+)px/.exec(c.style.transform);return [+m[1],+m[2]]})()")
    await put(pg, p[0], p[1]); await pg.wait_for_timeout(150)
    ok('steam:half_sight', await J(pg, "(function(){var f=FFF_HPC.posts[0];return FFF_GB.inSteam(W.ryo.x,W.ryo.y)&&FFF_HPC.rMul(f)===0.5})()"))
    await put(pg, 1960, 1000); await pg.wait_for_timeout(400); await shot(pg, 'bath_hall_steam')
    ok('surge:on', await wait_ev(pg, r'gb:surge:on', 26000))
    await shot(pg, 'surge')
    ok('surge:off', await wait_ev(pg, r'gb:surge:off', 6000))
    ok('pa:boiler', await wait_ev(pg, r'gb:pa:BOILER', 1000))
    # wet tile: walk across the tiles behind the tub-edge man (outside his cone), between surges
    k = await J(pg, "(function(){var f=FFF_HPC.posts.filter(function(f){return Math.abs(f.s.x-1980)<5&&Math.abs(f.s.y-650)<5})[0];return f?f.key:''})()")
    await J(pg, "window.__evs=[]")
    hit = False
    for i in range(40):
        pos = await J(pg, "(function(k){var f=FFF_HPC.posts.filter(function(f){return f.key===k})[0];if(!f)return null;var a=f.skLook+Math.PI;return [Math.round(f.s.x+Math.cos(a)*110),Math.round(f.s.y+Math.sin(a)*110)]})('%s')" % k)
        if not pos: break
        await J(pg, "(function(x,y,i){W.ryo.x=x+(i%%2?14:-14);W.ryo.y=y;place(W.ryo,0);return 1})(%d,%d,%d)" % (pos[0], pos[1], i))
        await pg.wait_for_timeout(110)
        if await wait_ev(pg, r'gb:noise:', 10): hit = True; break
    ok('noise:wet_tile', hit)
async def c_heat(pg):
    await to_bath(pg)
    # a head-on fight: stand in the genkan man's cone, get spotted, fight, win -> Heat 1
    p = await J(pg, "(function(){var f=FFF_HPC.posts.filter(function(f){return FFF_GB.roomOf('sento',f.s.x,f.s.y)==='A'})[0];f.skRot=null;f.skLook=-Math.PI/2;return [Math.round(f.s.x),Math.round(f.s.y-80),f.key]})()")
    await put(pg, p[0], p[1])
    ok('heat:front_fight', await inb(pg, 9000))
    await win(pg); await settle(pg, 9000)
    ok('heat:+1', await J(pg, "FFF_GB.st().heat") == 1, await J(pg, "FFF_GB.st().heat"))
    ok('heat:chip_1', await J(pg, "document.querySelectorAll('#gbHeat i.h').length") == 1)
    # an Alley Cat from behind -> Heat 0
    q = await J(pg, "(function(){var f=FFF_HPC.posts.filter(function(f){return FFF_GB.roomOf('sento',f.s.x,f.s.y)==='B'&&f.s.el.isConnected})[0];f.skRot=null;f.skLook=0;f.fa=0;return [Math.round(f.s.x-30),Math.round(f.s.y),f.key]})()")
    await put(pg, q[0], q[1])
    await drain(pg, 30); await win(pg); await settle(pg, 9000)
    for i in range(20):
        if await J(pg, "FFF_GB.st().heat") == 0: break
        await drain(pg, 4); await pg.wait_for_timeout(300)
    ok('heat:alleycat_-1', await J(pg, "FFF_GB.st().heat") == 0, await J(pg, "JSON.stringify({h:FFF_GB.st().heat,ev:(window.__evs||[]).filter(function(x){return /hpc:back|gb:/.test(x)}).slice(-6)})"))
async def c_tab(pg):
    await to_bath(pg, extra="for(var i=0;i<8;i++)S.f['lm_sento_'+i]=1;")
    await put(pg, 1250, 1250); await pg.wait_for_timeout(2400); await drain(pg, 3)
    await J(pg, "window.__evs=[]"); await J(pg, "FFF_GB.siren()")
    ok('tab:siren_pa', await wait_ev(pg, r'gb:pa:BOILER', 3000) and await J(pg, "!!document.querySelector('#gbPA.red')"))
    await wait_ev(pg, r'gb:pincer:', 3000); await drain(pg, 4); await inb(pg, 8000); await win(pg, 20); await settle(pg, 9000)
    for i in range(30):
        if await wait_ev(pg, r'gb:tab:start:ueda', 200): break
        await drain(pg, 2)
    ok('tab:start', await wait_ev(pg, r'gb:tab:start:ueda', 2000))
    ok('tab:heat_back_to_1', await J(pg, "FFF_GB.st().heat") == 1)
    await drain(pg, 4); await pg.wait_for_timeout(1200); await shot(pg, 'tab_escort')
    # intercept: step into their path
    t = None
    for i in range(40):
        t = await J(pg, "FFF_GB.tab()")
        if t: break
        await drain(pg, 2); await pg.wait_for_timeout(250)
    await J(pg, "(FFF_GB.lastB=null,1)")
    if t: await put(pg, t['at'][0][0] - 60, t['at'][0][1])
    ok('tab:fight', await wait_ev(pg, r'gb:tab:fight:ueda', 6000), await J(pg, "JSON.stringify({tab:FFF_GB.tab(),ryo:[W.ryo.x,W.ryo.y],f:{dg:!!W.dgFight,dlg:!!W.dlg,busy:!!W.busy,cut:!!W.cut,fad:!!W.fading,p:!!W.paused,amb:!!W.ambOn,ambT:!!W.ambT,opn:!!W.opnOn,scr:!!W.scr,st:!!document.getElementById('nqsting')}})"))
    await drain(pg, 6); ok('tab:battle', (await inb(pg, 8000)) or bool(await J(pg, "!!FFF_GB.lastB"))); await win(pg); await settle(pg, 9000)
    ok('tab:saved', await J(pg, "FFF_GB.st().tab.ueda") == 'saved' and await wait_ev(pg, r'gb:tab:saved:ueda', 2000))
    ok('tab:thanks_line', await J(pg, "(window.__lines||[]).some(function(l){return /^gs_ueda: .*Still mine/.test(l)})"), await J(pg, "(window.__lines||[]).slice(-4)"))
    await drain(pg, 6); await settle(pg, 6000)
    ok('tab:thanks_once', await J(pg, "(window.__evs||[]).filter(function(x){return x==='world:gb:tab:thanks:ueda'}).length") == 1 and not await wait_ev(pg, r'gb:tab:dup', 10), await J(pg, "(window.__lines||[]).filter(function(l){return /Still mine/.test(l)}).length"))
    await settle(pg, 6000)
    # the second one: let them pass -> signed over for good
    await put(pg, 300, 1200); await J(pg, "FFF_GB.siren()")
    await wait_ev(pg, r'gb:pincer:', 3000); await drain(pg, 4); await inb(pg, 8000); await win(pg, 20); await settle(pg, 9000); await put(pg, 300, 1200)
    for i in range(30):
        if await wait_ev(pg, r'gb:tab:start:saito', 200): break
        await drain(pg, 2)
    ok('tab2:start', await wait_ev(pg, r'gb:tab:start:saito', 2000), await J(pg, "JSON.stringify({tab:FFF_GB.tab(),st:FFF_GB.st(),ev:(window.__evs||[]).filter(function(x){return /gb:/.test(x)}).slice(-6)})"))
    await J(pg, "(function(){var T=FFF_GB.tab();return 1})()")
    for i in range(60):
        if await J(pg, "FFF_GB.st().tab.saito==='lost'"): break
        await drain(pg, 2); await J(pg, "(function(){var t=FFF_GB.tab();if(t&&t.at[0][0]<520){W.ryo.x=1250;W.ryo.y=1250;place(W.ryo,0)}return 1})()"); await pg.wait_for_timeout(400)
    ok('tab2:lost', await J(pg, "FFF_GB.st().tab.saito") == 'lost' and await J(pg, "FFF_GB.lostN()") == 1)
    await drain(pg, 6); await settle(pg)
WALK = {'sento': [('genkan', 440, 1150), ('changing', 1200, 1250), ('bath_hall', 2080, 1000), ('bath_hall_top', 1960, 700), ('steam_corridor', 1200, 600), ('boiler_door', 900, 480)],
        'sentoU': [('laundry', 600, 1150), ('kitchen', 1750, 1120), ('storeroom', 1750, 600), ('stairwell', 600, 560)],
        'sentoK': [('goda_room', 600, 1150), ('trophy', 1700, 1150), ('altar', 1750, 600), ('deck', 650, 520)]}
async def c_walk(pg):
    await to_bath(pg, extra="e.nqW={uKey:1,kKey:1};")
    for k in ('sento', 'sentoU', 'sentoK'):
        if k != 'sento':
            await J(pg, "(function(k){c2Go(k,[440,1290,3]);return 1})('%s')" % k); await pg.wait_for_timeout(1500); await settle(pg, 9000); await J(pg, HUSH)
        for nm, x, y in WALK[k]:
            await put(pg, x, y); await pg.wait_for_timeout(700)
            info = await J(pg, "JSON.stringify({room:c2Room(),dg:!!W.dgFight,ex:[].filter.call(document.querySelectorAll('.gbexit'),function(d){var r=d.getBoundingClientRect();return r.x>-20&&r.x<420&&r.y>0&&r.y<860}).map(function(d){return d.textContent}),walk:okAt(%d,%d)})" % (x, y))
            L('WALK', k, nm, info)
            ok('walk:%s:%s:walkable' % (k, nm), await J(pg, "okAt(%d,%d)" % (x, y)))
            await shot(pg, 'walk_%s_%s' % (k, nm))
            if await J(pg, "!!W.dgFight") or await inb(pg, 300): await win(pg); await settle(pg, 8000)
EMPTY = "for(var i=0;i<8;i++)S.f['lm_sento_'+i]=1;"
async def c_pincer(pg):
    await to_bath(pg, extra=EMPTY)
    await put(pg, 1250, 1250); await pg.wait_for_timeout(2400); await drain(pg, 3); await J(pg, "window.__evs=[]")
    await J(pg, "FFF_GB.siren()")
    ok('pin:start', await wait_ev(pg, r'gb:pincer:hustlers', 3000))
    await pg.wait_for_timeout(1500); await shot(pg, 'pincer_run_in')
    await drain(pg, 4); ok('pin:battle', await inb(pg, 8000))
    ok('pin:hp_15x2_join_1x12', await wait_ev(pg, r'gb:hp:15/15\+1x12', 3000), await J(pg, "(window.__evs||[]).filter(function(x){return /gb:hp|ha:/.test(x)})"))
    ok('pin:two_at_start', await J(pg, "FFF_UI.ST.b.grp.length") == 2)
    await win(pg, 20); await settle(pg, 9000)
    cj = await J(pg, "(function(b){return b?{n:b.grp.length,j:!!(b.joinIn&&b.joinIn.done),jn:b.joinIn&&(b.joinIn.n||1),jh:b.joinIn&&b.joinIn.hp}:null})(FFF_GB.lastB)")
    ok('pin:cap3_with_joiner', cj and cj['n'] <= 3 and (cj['n'] == 3) == cj['j'] and cj['jn'] == 1 and cj['jh'] == 12, cj)
    await win(pg, 20); await settle(pg, 9000)
    ok('pin:won_then_tab', await wait_ev(pg, r'gb:pincer:won', 3000) and await wait_ev(pg, r'gb:tab:start:ueda', 5000))
    await J(pg, "(function(){var t=FFF_GB.tab();return 1})()")
    t = None
    for i in range(40):
        t = await J(pg, "FFF_GB.tab()")
        if t: break
        await drain(pg, 2); await pg.wait_for_timeout(250)
    if t: await put(pg, t['at'][0][0] - 60, t['at'][0][1])
    await wait_ev(pg, r'gb:tab:fight', 5000); await drain(pg, 6); await inb(pg, 6000); await win(pg); await settle(pg, 9000); await drain(pg, 6); await settle(pg)
    await J(pg, "window.__evs=[]"); await J(pg, "FFF_GB.siren()")
    ok('pin2:veterans', await wait_ev(pg, r'gb:pincer:vet', 3000)); await drain(pg, 4); await inb(pg, 8000)
    for i in range(10):
        if await wait_ev(pg, r'gb:hp:22', 300): break
        await drain(pg, 3)
    ok('pin2:vet_hp_22x2_join_1x18', await wait_ev(pg, r'gb:hp:22/22\+1x18', 3000), await J(pg, "(window.__evs||[]).filter(function(x){return /gb:|ha:/.test(x)}).slice(-8)"))
    await win(pg, 20); await settle(pg, 9000)
async def c_spots(pg):
    await to_bath(pg, extra=EMPTY)
    await J(pg, "SAVE.hp=Math.max(1,MAXHP-40);window.__evs=[]")
    for i in range(3):
        await J(pg, "c2ActC('sento','gb_milk')"); await pg.wait_for_timeout(300)
    ok('receipt:3', await wait_ev(pg, r'gb:receipt:3', 2000) and await J(pg, "SAVE.hp") > 0)
    ok('receipt:tab_early', await wait_ev(pg, r'gb:tab:start:', 6000))
    await shot(pg, 'receipt_tab')
    await J(pg, "FFF_GB.leave&&1")
    # Hirata: storeroom, clerk + kitchen pair down
    await J(pg, "(function(){var f=c2S().f;f.hcp_u_4=1;f.nq_u_0=1;f.nq_u_1=1;return 1})()")
    await J(pg, "c2Go('sentoU',[1960,840,3])"); await pg.wait_for_timeout(1500); await settle(pg, 9000); await J(pg, HUSH)
    for i in range(20):
        if await J(pg, "!!FFF_GB.hir()"): break
        await pg.wait_for_timeout(200)
    ok('hirata:sat', await J(pg, "!!FFF_GB.hir()")); await put(pg, 1960, 840); await pg.wait_for_timeout(400); await shot(pg, 'hirata_storeroom')
    ok('hirata:tag', await J(pg, "(c2Tags('sentoU',INT[C2R.sentoU])||[]).some(function(t){return /gb_hirata/.test(t.key)})") is not False)
    await J(pg, "c2ActC('sentoU','gb_hirata')"); await drain(pg, 8); await settle(pg)
    ok('hirata:follow', await J(pg, "FFF_GB.hir()&&FFF_GB.hir().fol") == 1)
    ok('hirata:portrait_line', await J(pg, "(window.__lines||[]).some(function(l){return /^gs_hirata: .*keys away/.test(l)})"))
    for x, y in [(1960, 900), (1760, 900), (1760, 1100), (1500, 1100), (1200, 1160), (900, 1150), (700, 1200), (500, 1260)]:
        for k in range(6):
            await J(pg, "(function(x,y){W.ryo.x+=(x-W.ryo.x)/3;W.ryo.y+=(y-W.ryo.y)/3;place(W.ryo,0);camera(true);return 1})(%d,%d)" % (x, y)); await pg.wait_for_timeout(120)
        if (x, y) == (1200, 1160):
            await pg.wait_for_timeout(900); await shot(pg, 'hirata_follow')
    ok('hirata:freed', await wait_ev(pg, r'gb:hirata:freed', 5000), await J(pg, "JSON.stringify({h:FFF_GB.hir(),r:[W.ryo.x,W.ryo.y]})"))
    await drain(pg, 6); await settle(pg)
    # the PA panel
    await J(pg, "(function(){var f=c2S().f;f.nq_k_0=1;f.nq_k_1=1;return 1})()")
    await J(pg, "c2Go('sentoK',[1590,1080,3])"); await pg.wait_for_timeout(1500); await settle(pg, 9000); await J(pg, HUSH)
    await put(pg, 1590, 1070); await J(pg, "window.__evs=[]"); await J(pg, "c2ActC('sentoK','gb_pa')"); await drain(pg, 6); await settle(pg)
    ok('cut:done', await wait_ev(pg, r'gb:cut', 3000) and await J(pg, "FFF_GB.st().cut") == 1); await shot(pg, 'pa_cut')
    await J(pg, "window.__evs=[]"); await J(pg, "FFF_GB.siren()"); await drain(pg, 4); await inb(pg, 8000); await win(pg, 20); await settle(pg, 9000)
    ok('cut:no_tab', await wait_ev(pg, r'gb:tab:cut', 5000) and not await J(pg, "!!FFF_GB.tab()"))
async def c_lore(pg):
    await to_bath(pg, extra=EMPTY + "e.nqW={uKey:1};")
    for k in ('altar', 'valve', 'loan'):
        await J(pg, "FFF_NQ.loreLook('%s')" % k); await pg.wait_for_timeout(1600)
        for i in range(6): await drain(pg, 4); await pg.wait_for_timeout(200)
        await settle(pg)
    Ls = await J(pg, "(window.__lines||[]).join('\\n')")
    ok('lore:altar_no_excuse', 'They offered him help' in Ls and 'to hurt them' not in Ls, (Ls[-600:], await J(pg, "(window.__evs||[]).filter(function(x){return /lore|nq:err/.test(x)})")))
    ok('lore:valve_hat', 'Took it' in Ls)
    ok('lore:loan_fine', 'He read it' in Ls)
async def c_held(pg):
    await to_bath(pg, k='sento', extra="e.seal_sento=1;e.gb={heat:0,tab:{saito:'lost'},n:0,sirens:0};")
    await J(pg, "c2S().e.gb={heat:0,tab:{saito:'lost'},n:0,sirens:0};c2Go('sento',[1150,1290,3])"); await pg.wait_for_timeout(1500); await settle(pg, 9000); await J(pg, HUSH)
    for i in range(20):
        if await J(pg, "FFF_GB.benchN()") > 0: break
        await pg.wait_for_timeout(200)
    ok('held:benches_ueda_naka', await J(pg, "FFF_GB.benchN()") == 2)
    ok('held:no_heat_hud', not await J(pg, "!!document.querySelector('#gbHeat.on')"))
    await put(pg, 1150, 1290); await pg.wait_for_timeout(400); await shot(pg, 'held_benches')
    await J(pg, "c2Go('town',[1750,2380,0])"); await pg.wait_for_timeout(1500); await settle(pg, 9000); await J(pg, HUSH)
    for i in range(20):
        if await J(pg, "FFF_GB.shutN()") > 0: break
        await pg.wait_for_timeout(200)
    ok('town:shutter_saito', await J(pg, "FFF_GB.shutN()") == 1)
    for i in range(6):
        fought = await inb(pg, 300)
        if fought: await win(pg); await settle(pg, 9000)
        await drain(pg, 6, True); await settle(pg, 6000); await J(pg, HUSH)
        await put(pg, 1990, 2660); await pg.wait_for_timeout(800)
        if not fought and not await inb(pg, 300): break
    await shot(pg, 'town_shutter')

LINES = "(window.__lines||[]).join('\\n')"
async def boss_run(pg, tag, gb, extra=''):
    await to_bath(pg, k='sento', extra=EMPTY + extra + "e.gb=%s;" % json.dumps(gb))
    await J(pg, "c2S().e.gb=%s;window.__lines=[];FFF_GB.lastBoss=null;1" % json.dumps(gb))
    ok('%s:tier' % tag, True, await J(pg, "FFF_GB.tier()"))
    await J(pg, "(function(){if(window.__tapl)return 1;window.__tapl=1;window.__taps=[];['pointerdown','click'].forEach(function(t){document.addEventListener(t,function(e){var x=e.target;window.__taps.push(t+':'+(x.id||'')+'.'+String(x.className||'').slice(0,30)+':'+String(x.textContent||'').trim().slice(0,20)+'@'+Math.round(e.clientX)+','+Math.round(e.clientY)+' pause='+!!document.querySelector('#wpause.on'))},true)});return 1})()")
    await J(pg, "(function(){if(W.c2n&&W.c2n.boss)c2LmBoss('sento');else c2LmFight('sento');return 1})()"); await pg.wait_for_timeout(600)
    for i in range(120):
        if await J(pg, "!!FFF_GB.lastBoss"): break
        if await J(pg, "(function(){var p=document.querySelector('#wpause.on');if(!p)return 0;var c=Array.prototype.slice.call(p.querySelectorAll('button')).filter(function(b){return /Close/.test(b.textContent)})[0];if(c)c.click();return 1})()"): L('MENU_CLOSED', i, await J(pg, "(window.__taps||[]).slice(-6)"))
        await drain(pg, 2); await pg.wait_for_timeout(200)
    if not await J(pg, "!!FFF_GB.lastBoss"): L('BOSSDBG', await J(pg, "JSON.stringify({ev:(window.__evs||[]).slice(-14),c2busy:!!W.c2busy,busy:!!W.busy,dlg:!!W.dlg,dg:!!W.dgFight,boss:!!(W.c2n&&W.c2n.boss),f:Object.keys(c2S().f).filter(function(k){return /sento/.test(k)})})"))
    return await J(pg, "FFF_GB.lastBoss")
async def c_boss(pg):
    B = await boss_run(pg, 'n', {'heat': 0, 'tab': {}, 'n': 0, 'sirens': 0})
    Ls = await J(pg, LINES)
    ok('boss:intro_signed', 'I signed it myself' in Ls and 'honest way' not in Ls, Ls[-500:])
    ok('boss:normal_2_total', B and B['tier'] == 'normal' and B['n'] == 1 and B['jn'] == 1 and B['jr'] == 3 and B.get('dk') == 0, B)
    await shot(pg, 'goda_fight_normal')
    await win(pg); await settle(pg, 12000)
    fl = 0
    for i in range(60):
        await drain(pg, 1); await pg.wait_for_timeout(150)
        if not fl and 'ours' in (await J(pg, "(window.__lines||[]).slice(-1)[0]||''")): fl = 1; await pg.wait_for_timeout(500); await shot(pg, 'goda_takeover_flip')
        if await J(pg, "(window.__evs||[]).indexOf('world:gb:takeover:done')>=0"): break
    Ls = await J(pg, LINES)
    ok('boss:outro_no_redemption', 'Thirty years' in Ls and 'honest way' not in Ls, Ls[-500:])
    await J(pg, "c2LmSeal('sento')")
    t = False
    for i in range(80):
        if await J(pg, "(window.__evs||[]).indexOf('world:gb:takeover:done')>=0"): t = True; break
        if not t and 'tk_shot' not in locals() and 'ours' in (await J(pg, "(window.__lines||[]).slice(-1)[0]||''")): tk_shot = 1; await shot(pg, 'goda_takeover_flip')
        await drain(pg, 2); await pg.wait_for_timeout(200)
    Ls = await J(pg, LINES)
    ok('takeover:kaneda_took_coat', t and 'Took his coat' in Ls, Ls[-600:])
    AL = await J(pg, "(window.__lines||[]).join('\\n')")
    ok('pick:after_medallion_regulars', await J(pg, "(window.__evs||[]).some(function(x){return /gb:pick:/.test(x)})") and not await J(pg, "!!c2S().e.godaFate"), await J(pg, "(window.__evs||[]).filter(function(x){return /pick|out:nofate/.test(x)})"))
    ok('boss:no_old_fate_rows', 'pickup slip' not in AL and 'Break it' not in AL and 'take a hand' not in AL)
    ok('takeover:medallion_word', 'seal' not in Ls.lower().replace('sealed', '') and 'fox fire' not in Ls.lower())
    await shot(pg, 'goda_takeover')
async def c_medal(pg):
    await to_bath(pg, k='sento', extra=EMPTY + "e.gb={heat:0,tab:{},n:0,sirens:0};")
    await J(pg, HUSH); await pg.wait_for_timeout(800)
    # the medallion on the boiler door
    md = await J(pg, "(function(){var se=W.c2n&&W.c2n.seal;return se?{med:!!se.gbMed,cv:!!se.querySelector('canvas.gbmedc'),broke:se.classList.contains('broke'),x:parseInt(se.style.left),y:parseInt(se.style.top)}:null})()")
    ok('medal:teal_coal_disc', md and md['med'] and md['cv'], md)
    px = await J(pg, "(function(){var c=document.querySelector('canvas.gbmedc');if(!c)return null;var g=c.getContext('2d'),m=g.getImageData(64,71,1,1).data,e=g.getImageData(64,64-33,1,1).data;return {mid:[m[0],m[1],m[2]],edge:[e[0],e[1],e[2],e[3]]}})()")
    ok('medal:black_warm_centre_teal_edge', px and px['mid'][0] > px['mid'][2] and max(px['mid']) < 120 and px['edge'][2] > px['edge'][0] + 60 and px['edge'][3] >= 90, px)
    if md: await put(pg, md['x'] + 120, md['y'] + 330); await pg.wait_for_timeout(700)
    r = await J(pg, "(function(){var c=document.querySelector('canvas.gbmedc');if(!c)return null;var b=c.getBoundingClientRect();return [b.x,b.y,b.width,b.height]})()")
    if r: await pg.screenshot(path=os.path.join(OUTD, 'goda_medallion_closeup.png'), clip={'x': max(0, r[0] - 70), 'y': max(0, r[1] - 70), 'width': r[2] + 140, 'height': r[3] + 140}, scale='device')
    await J(pg, "(function(){var se=W.c2n&&W.c2n.seal;if(se)se.scrollIntoView&&0;return 1})()"); await shot(pg, 'goda_medallion_door')
    du = await J(pg, "(function(){var c=document.querySelector('canvas.gbmedc');return c?c.toDataURL('image/png'):''})()")
    if du:
        import base64; open(os.path.join(OUTD, 'goda_medallion_canvas_2x.png'), 'wb').write(base64.b64decode(du.split(',', 1)[1]))
async def c_boss2(pg):
    B = await boss_run(pg, 'a', {'heat': 0, 'tab': {}, 'n': 0, 'sirens': 1})
    Ls = await J(pg, LINES)
    ok('boss:alerted_3_total', B and B['tier'] == 'alerted' and B['n'] == 2 and B['jn'] == 1 and B['jr'] == 2, B)
    ok('boss:alerted_deck_+3', B and B.get('dk') == 3 and not B.get('fo'), B)
    ok('boss:alerted_whistle_line', 'pulled my whistle' in Ls)
    await pg.wait_for_timeout(3500); await shot(pg, 'goda_fight_alerted')
async def c_boss3(pg):
    B = await boss_run(pg, 'l', {'heat': 0, 'tab': {'ueda': 'lost', 'saito': 'lost'}, 'n': 0, 'sirens': 2})
    Ls = await J(pg, LINES)
    base = await J(pg, "(function(){try{return (window.FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b&&FFF_UI.ST.b.grp[0].max)}catch(e){return null}})()")
    ok('boss:lockdown_3_total', B and B['tier'] == 'lockdown' and B['n'] == 1 and B['jn'] == 2 and B['jr'] == 2 and B['jh'] == 18, B)
    ok('boss:lockdown_deck_+3_free_open', B and B.get('dk') == 3 and B.get('fo') == 1 and await J(pg, "!!(FFF_UI.ST&&FFF_UI.ST.b&&(FFF_UI.ST.b.foeOpen||FFF_UI.ST.b.foeOpenSpent))"), B)
    ok('boss:hp_plus_10_for_2_lost', B and '+10' in ' '.join(await J(pg, "(window.__evs||[]).filter(function(x){return /boss:hp/.test(x)})")), (B, base))
    ok('boss:lost_line_ueda', 'Ueda\u2019s shop is mine now' in Ls or "Ueda's shop is mine now" in Ls)
    await shot(pg, 'goda_fight_lockdown')
async def c_debrief(pg):
    await to_bath(pg, k='sento', extra="e.seal_depot=1;e.seal_sento=1;e.tk=e.tk||{};e.tk.b0=1;e.tk.d1=1;delete e.tk.d2;S.q.cq2_n_look=9;")
    await J(pg, "c2S().q.cq2_n_look=9;window.__lines=[];FFF_GB.d2Wire();c2Go('arcade',[900,1300,0])"); await pg.wait_for_timeout(1500); await settle(pg, 9000); await J(pg, HUSH)
    ok('d2:due_index_2', await J(pg, "FFF_TKQ.briefDue()") == 2, await J(pg, "FFF_TKQ.briefDue()"))
    await J(pg, "(function(){var b=W.c2n&&W.c2n.boss;if(b){W.path=[];W.ryo.x=b.x+40;W.ryo.y=b.y+120;place(W.ryo,0);try{camera(true)}catch(e){}}return 1})()"); await pg.wait_for_timeout(500)
    await J(pg, "c2LmBoss('arcade')")
    d = False
    jin_shot = 0
    for i in range(80):
        if await J(pg, "(window.__evs||[]).some(function(x){return /gb:shrine:placed:sento/.test(x)})"): d = True
        if not jin_shot and 'Jin' in (await J(pg, "(function(){var d=document.querySelector('#wdlg.on');return d?d.textContent:''})()")):
            jin_shot = 1; prev = None
            for k2 in range(30):
                cur = await J(pg, "(function(){var d=document.querySelector('#wdlg.on');return d?d.textContent:''})()")
                if cur and cur == prev: break
                prev = cur; await pg.wait_for_timeout(300)
            await shot(pg, 'debrief2_jin_hook')
        if d and (jin_shot or i > 60): break
        await drain(pg, 1); await pg.wait_for_timeout(200)
        if i == 6:
            prev = None
            for k in range(30):
                cur = await J(pg, "(function(){var d=document.querySelector('#wdlg.on');return d?d.textContent:''})()")
                if cur and cur == prev: break
                prev = cur; await pg.wait_for_timeout(300)
            await shot(pg, 'debrief2_nails')
    Ls = await J(pg, LINES)
    ok('d2:medallion_into_box_slot2', d and await J(pg, "!!(c2S().e.nsShrine&&c2S().e.nsShrine.sento)") and 'Two slots full' in Ls, Ls[-700:])
    ok('d2:next_jin_game_center', 'Jin' in Ls, await J(pg, "(window.__evs||[]).filter(function(x){return /shrine|debrief/.test(x)})"))
    for i in range(30):
        if 'Teal this time' in await J(pg, LINES): break
        await J(pg, "c2Go('town',[2560,3300,0])") if i == 2 else None; await drain(pg, 2); await pg.wait_for_timeout(250)
    ok('d2:aoi_aside_purple', 'Teal this time' in await J(pg, LINES))
SHUTVIS = "(function(k){var d=document.querySelector('.gbshut[data-k='+k+']');if(!d)return {ok:false,why:'none'};var r=d.getBoundingClientRect();if(r.width<50||r.height<30||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)return {ok:false,why:'off_or_small',r:[r.x,r.y,r.width,r.height]};var zs=+getComputedStyle(d).zIndex||0,sib=Array.prototype.filter.call(d.parentNode.children,function(o){return o!==d&&!/gbshut/.test(o.className)&&(+getComputedStyle(o).zIndex||0)>zs}).map(function(o){return o.getBoundingClientRect()}).filter(function(q){return q.width<600});var pe=d.style.pointerEvents;d.style.pointerEvents='auto';var vis=0,n=0;for(var a=0;a<5;a++)for(var b=0;b<3;b++){n++;var x=r.x+r.width*(0.1+0.2*a),y=r.y+r.height*(0.2+0.3*b);if(sib.some(function(q){return x>q.left&&x<q.right&&y>q.top&&y<q.bottom}))continue;var L0=document.elementsFromPoint(x,y).filter(function(q){if(q.tagName!=='CANVAS')return true;var c=q.getBoundingClientRect();return !(c.width>=innerWidth*0.9&&c.height>=innerHeight*0.9)});if(L0[0]&&(L0[0]===d||d.contains(L0[0])))vis++}d.style.pointerEvents=pe;return {ok:vis/n>=0.5,vis:vis,n:n,r:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]}})"
async def c_shut(pg):
    G3 = "{heat:0,tab:{ueda:'lost',saito:'lost',naka:'lost'},n:0,sirens:0}"
    await to_bath(pg, k='sento', extra="e.seal_sento=1;e.gb=%s;" % G3)
    await J(pg, "c2S().e.gb=%s;c2Go('town',[1750,2380,0])" % G3); await pg.wait_for_timeout(1500); await settle(pg, 9000); await J(pg, HUSH)
    for i in range(20):
        if await J(pg, "FFF_GB.shutN()") >= 3: break
        await pg.wait_for_timeout(200)
    ok('shut:three_lost_three_shutters', await J(pg, "FFF_GB.shutN()") == 3)
    for k in ('ueda', 'saito', 'naka'):
        xy = await J(pg, "FFF_GB.SHUT['%s']" % k)
        for t in range(4):
            fought = await inb(pg, 300)
            if fought: await win(pg); await settle(pg, 9000); await drain(pg, 6, True); await settle(pg, 6000); await J(pg, HUSH)
            await put(pg, xy[0] + xy[2] // 2, xy[1] + xy[3] + 120); await pg.wait_for_timeout(800)
            if not await inb(pg, 300): break
        v = None
        for t in range(8):
            v = await J(pg, SHUTVIS + "('%s')" % k)
            if v and v.get('ok'): break
            if await J(pg, "!!document.getElementById('nqsting')"): await drain(pg, 2, True); await put(pg, xy[0] + xy[2] // 2, xy[1] + xy[3] + 120)
            await pg.wait_for_timeout(400)
        ok('shut:%s_visible_on_screen' % k, v and v.get('ok'), v)
        for t in range(6):
            if await inb(pg, 200): await win(pg); await settle(pg, 9000); await put(pg, xy[0] + xy[2] // 2, xy[1] + xy[3] + 120); await pg.wait_for_timeout(600); continue
            if not await J(pg, "!!document.querySelector('#wdlg.on')"): break
            await drain(pg, 2, True); await pg.wait_for_timeout(400)
        await J(pg, HUSH); await pg.wait_for_timeout(500); await shot(pg, 'town_shutter_' + k)
    await put(pg, 2180, 2730); await pg.wait_for_timeout(900)
    if await inb(pg, 300): await win(pg); await settle(pg, 9000); await drain(pg, 6, True); await put(pg, 2180, 2730); await pg.wait_for_timeout(900)
    await shot(pg, 'town_shutters_row')
async def main():
    cases = os.environ.get('CASES', 'rooms,steam,heat,tab,pincer,spots,lore,held,walk').split(',')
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
