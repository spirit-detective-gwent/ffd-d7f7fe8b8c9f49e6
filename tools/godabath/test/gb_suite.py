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
    ok('tab:siren_pa', await wait_ev(pg, r'gb:pa:COUNTER', 3000) and await J(pg, "!!document.querySelector('#gbPA.red')"))
    ok('tab:start', await wait_ev(pg, r'gb:tab:start:ueda', 3000))
    ok('tab:heat_back_to_1', await J(pg, "FFF_GB.st().heat") == 1)
    await drain(pg, 4); await pg.wait_for_timeout(1200); await shot(pg, 'tab_escort')
    # intercept: step into their path
    t = await J(pg, "FFF_GB.tab()")
    await put(pg, t['at'][0][0] - 60, t['at'][0][1])
    ok('tab:fight', await wait_ev(pg, r'gb:tab:fight:ueda', 6000), await J(pg, "JSON.stringify({tab:FFF_GB.tab(),ryo:[W.ryo.x,W.ryo.y],f:{dg:!!W.dgFight,dlg:!!W.dlg,busy:!!W.busy,cut:!!W.cut,fad:!!W.fading,p:!!W.paused,amb:!!W.ambOn,ambT:!!W.ambT,opn:!!W.opnOn,scr:!!W.scr,st:!!document.getElementById('nqsting')}})"))
    await drain(pg, 6); ok('tab:battle', await inb(pg, 8000)); await win(pg); await settle(pg, 9000)
    ok('tab:saved', await J(pg, "FFF_GB.st().tab.ueda") == 'saved' and await wait_ev(pg, r'gb:tab:saved:ueda', 2000))
    ok('tab:thanks_line', await J(pg, "(window.__lines||[]).some(function(l){return /^gs_ueda: .*Still mine/.test(l)})"), await J(pg, "(window.__lines||[]).slice(-4)"))
    await settle(pg, 6000)
    # the second one: let them pass -> signed over for good
    await put(pg, 300, 1200); await J(pg, "FFF_GB.siren()")
    ok('tab2:start', await wait_ev(pg, r'gb:tab:start:saito', 3000))
    await J(pg, "(function(){var T=FFF_GB.tab();return 1})()")
    for i in range(60):
        if await J(pg, "FFF_GB.st().tab.saito==='lost'"): break
        await drain(pg, 2); await J(pg, "(function(){var t=FFF_GB.tab();if(t&&t.at[0][0]<520){W.ryo.x=1250;W.ryo.y=1250;place(W.ryo,0)}return 1})()"); await pg.wait_for_timeout(400)
    ok('tab2:lost', await J(pg, "FFF_GB.st().tab.saito") == 'lost' and await J(pg, "FFF_GB.lostN()") == 1)
    await drain(pg, 6); await settle(pg)
async def main():
    cases = os.environ.get('CASES', 'rooms,steam,heat,tab').split(',')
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
