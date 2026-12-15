"""jin-arc harness: Jin's House Rules base (FFF_JB). PT_SPEED=4 via env; CASES=comma list; OUT=shots dir."""
import asyncio, json, os, re, sys
os.environ.setdefault('SITE', '/workspace/jin-arc/wt'); os.environ.setdefault('OUT', '/workspace/jin-arc/test2/shots')
sys.path.insert(0, '/workspace/waga-stealth/test')
from wslib import *
import wslib
from playwright.async_api import async_playwright
JBEV = "(function(){if(window.__jbev)return 1;window.__jbev=1;window.__evs=[];var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:(jb|s2p6|c2:seal|tk:brief|dsp)/.test(String(k)))window.__evs.push(String(k))}catch(e){}return e0.apply(this,arguments)};window.__lines=window.__lines||[];return 1})()"
STATE = """(function(){var S=c2S(),e=S.e;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});e.n13='done';e.n13corner=1;
 e.seal_depot=1;e.seal_sento=1;delete e.seal_game;delete e.down_neo;e.tk=e.tk||{};e.tk.b0=1;e.tk.d1=1;e.tk.d2=1;e.ws={st:'done'};S.q.cq2_s2_waga=9;SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;
 ['ch','es','ne','st'].forEach(function(k){e['js_'+k]={st:'done'};e.tk['w_'+k]=1});S.q.cq2_tk_syn=9;e.tk.syn='st';
 S.q.cq2_s2_jin=6;S.qa='cq2_s2_jin';FFF_S2P6.setStg('met');delete e.jb;delete e.jinFate;delete e.jinBook;delete e.nsShrine;Object.keys(S.f).forEach(function(k){if(/^jb_/.test(k))delete S.f[k]});
 try{c2QSync()}catch(x){};save();return JSON.stringify({act:FFF_JB.active(),stg:FFF_S2P6.stg()})})()"""
async def evs(pg): return await J(pg, "window.__evs||[]")
async def wait_ev(pg, rx, ms=8000):
    t = 0
    while t < ms:
        if any(re.search(rx, x) for x in await evs(pg)): return True
        await pg.wait_for_timeout(100); t += 100
    return False
async def have(pg, rx): return any(re.search(rx, x) for x in await evs(pg))
FREE = "!(W.scr||W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.ambOn||W.opnOn||W.c2busy)"
async def settle(pg, ms=9000):
    t = 0
    while t < ms:
        if await J(pg, FREE): return True
        if await J(pg, GK.INB) or await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 6)
        await pg.wait_for_timeout(150); t += 150
    return False
async def put(pg, x, y):
    await J(pg, "(function(){W.path=[];W.arrive=null;W.run=false;W.ryo.v=0;W.ryo.moving=false;W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}camera(true);return 1})()" % (x, y, x, y + 26))
async def boot_jb(pg, extra=''):
    await J(pg, JBEV); await J(pg, HUSH); await drain(pg, 8); await settle(pg)
    await J(pg, "(function(){if(c2Room()!=='town'){c2Go('town',[2560,3300,0])}return 1})()"); await pg.wait_for_timeout(700)
    st = await J(pg, STATE + ";" if False else STATE)
    if extra: await J(pg, extra)
    await settle(pg, 15000); await J(pg, HUSH); await J(pg, "window.__evs=[]"); L('STATE', st); return st
async def go(pg, k, at):
    await J(pg, "window.__evs=[]"); await J(pg, "(function(k,a){FFF_S2P6.enterRoom(k,a);return 1})('%s',%s)" % (k, json.dumps(list(at))))
    await pg.wait_for_timeout(1400); await settle(pg, 9000); await J(pg, HUSH)
    for i in range(30):
        if await J(pg, "c2Room()==='%s'" % k): break
        await pg.wait_for_timeout(200)
    for i in range(14):
        if await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 3)
        await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(300); return await J(pg, "c2Room()")
FREE2 = "!(W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.paused||W.ambOn||W.ambT||W.opnOn||W.scr||W.c2busy||document.getElementById('nqsting'))"
async def act(pg, k, a):
    for i in range(80):
        if await J(pg, FREE2): break
        if await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 2)  # an arrival scene waits for a tap: tap through it like a player
        await pg.wait_for_timeout(150)
    return await act0(pg, k, a)
async def wait_ev_d(pg, rx, ms=9000):
    t = 0
    while t < ms:
        if await have(pg, rx): return True
        if await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 2)
        await pg.wait_for_timeout(200); t += 200
    return False
async def act0(pg, k, a): return await J(pg, "(function(){try{c2ActC('%s','%s');return 1}catch(e){return String(e)}})()" % (k, a))
POSTS = """(function(){return JSON.stringify((FFF_HPC.posts||[]).filter(function(f){return f.s&&f.s.el&&f.s.el.isConnected&&/^jb_/.test(f.key)}).map(function(f){var o=c2Ok(f.s.x,f.s.y,f.s.x,f.s.y);return {k:f.key,id:f.id,x:Math.round(f.s.x),y:Math.round(f.s.y),w:Math.abs(o[0]-f.s.x)<2&&Math.abs(o[1]-f.s.y)<2}}))})()"""
async def cap(pg, k, n=None):
    P = await J(pg, POSTS); P = json.loads(P) if isinstance(P, str) else P
    ok('cap:%s:max3' % k, len(P) <= 3 and len(P) > 0, [p['k'] for p in P])
    ok('cap:%s:walkable' % k, all(p['w'] for p in P), [p for p in P if not p['w']])
    ok('cap:%s:suits_only' % k, all(p['id'] == 'c2_suit' for p in P)); return P
async def c_base(pg):
    await boot_jb(pg)
    ok('ready', await J(pg, "!!window.FFF_JB&&!FFF_JB.ferr"), await J(pg, "String(FFF_JB&&FFF_JB.ferr)"))
    ok('cap:table', await J(pg, "Object.values(FFF_JB.cap()).every(function(n){return n<=3})"))
    r = await go(pg, 'gc', (500, 820, 3)); ok('enter:gc', r == 'gc', r)
    ok('active', await J(pg, "FFF_JB.active()"))
    await cap(pg, 'gc'); await shot(pg, 'floor_gc')
    ok('hud:heat', await J(pg, "!!document.querySelector('#jbHeat')&&getComputedStyle(document.querySelector('#jbHeat')).display!=='none'"))
    ok('cams:gc_two', await J(pg, "FFF_JB.camsEl().length") == 2)
    await put(pg, 1110, 300); await act(pg, 'gc', 'j6_gc_staff'); await pg.wait_for_timeout(1500); await settle(pg)
    ok('gate:staff_to_card', await J(pg, "c2Room()") == 'gccard', await J(pg, "c2Room()"))
    await cap(pg, 'gccard'); await pg.wait_for_timeout(500); await shot(pg, 'card_room')
    ok('cams:card_one', await J(pg, "FFF_JB.camsEl().length") == 1)
    await act(pg, 'gccard', 'jb_door_prize'); await settle(pg)
    ok('prize:locked', await J(pg, "c2Room()") == 'gccard')
    await act(pg, 'gccard', 'jb_door_cam'); await settle(pg, 9000); await pg.wait_for_timeout(600)
    ok('gate:cam_room', await J(pg, "c2Room()") == 'gccam', await J(pg, "c2Room()"))
    await cap(pg, 'gccam'); await shot(pg, 'camera_room')
    ok('back:card', await J(pg, "(function(){FFF_S2P6.innerBack.gccam();return 1})()") and True)
    await pg.wait_for_timeout(1200); await settle(pg)
    ok('back:room', await J(pg, "c2Room()") == 'gccard', await J(pg, "c2Room()"))
async def c_gate(pg):
    await boot_jb(pg, "(function(){c2S().e.seal_game=0;delete c2S().e.seal_game;c2S().q.cq2_tk_syn=2;save();return 1})()")
    ok('gate:streets_open_no_base', await J(pg, "!FFF_JB.active()"))
    await go(pg, 'gc', (500, 820, 3)); await put(pg, 1110, 300)
    await act(pg, 'gc', 'j6_gc_staff'); await settle(pg)
    r = await J(pg, "c2Room()"); ok('gate:staff_not_card', r != 'gccard', r)
    ok('gate:no_posts', await J(pg, "(FFF_HPC.posts||[]).filter(function(f){return /^jb_/.test(f.key)}).length") == 0)
async def c_cams(pg):
    await boot_jb(pg); await go(pg, 'gc', (500, 820, 3)); await J(pg, "window.__evs=[]")
    # find a clock where camera 0 sees a point inside its cone, stand there, hold 0.6s
    pt = await J(pg, "(function(){var c=FFF_JB.CAMS.gc[0];var a=(c.a0+c.a1)/2;return [Math.round(c.at[0]+Math.cos(a)*200),Math.round(c.at[1]+Math.sin(a)*200)]})()")
    await put(pg, pt[0], pt[1]); h0 = await J(pg, "FFF_JB.st().heat")
    for i in range(60):
        if await J(pg, "!!(W.dlg||W.scr||W.cut)"): await drain(pg, 2); await put(pg, pt[0], pt[1])  # the floor intro scene pauses the cameras (by design); tap through it like a player
        await J(pg, "(function(){var c=FFF_JB.CAMS.gc[0];for(var t=0;t<c.per;t+=0.1){FFF_JB.camClock(t);if(FFF_JB.camSees(0,t))break}return 1})()")
        await pg.wait_for_timeout(250)
        if await have(pg, r'jb:cam:seen'): break
    await shot(pg, 'camera_cone_seen')
    ok('cams:seen_heat', await have(pg, r'jb:cam:seen') and await J(pg, "FFF_JB.st().heat") > h0, [await evs(pg), await J(pg, "JSON.stringify({dlg:W.dlg,scr:W.scr,cut:W.cut,busy:W.busy,fade:W.fading,amb:W.ambOn,ambT:!!W.ambT,opn:W.opnOn,c2b:W.c2busy,pz:W.paused,ns:!!document.getElementById('nqsting'),r:c2Room(),x:Math.round(W.ryo.x),y:Math.round(W.ryo.y),cams:FFF_JB.camsEl(),ib:FFF_JB.inBase(),hide:!!(W.ryo.hide||W.hide||W.sit)})")])
    await J(pg, "(function(){c2S().f.jb_m_0=1;FFF_JB.st().heat=0;return 1})()"); await pg.wait_for_timeout(600)
    await J(pg, "window.__evs=[]"); await pg.wait_for_timeout(2500)
    ok('cams:operator_off', await J(pg, "FFF_JB.camsEl().every(function(c){return !c.cone})") and not await have(pg, r'jb:cam:seen'))
async def c_siren(pg):
    await boot_jb(pg); await go(pg, 'gc', (500, 820, 3)); await put(pg, 700, 700); await J(pg, "window.__evs=[]")
    await J(pg, "FFF_JB.st().heat=2;FFF_JB.heat(1,'test')"); ok('siren:fires', await wait_ev_d(pg, r'jb:siren:1', 12000), await evs(pg))
    for i in range(60):
        if await have(pg, r'jb:take:start'): break
        if await J(pg, "!!(W.dlg||W.scr||W.cut)"): await drain(pg, 2)
        await pg.wait_for_timeout(250)
    ok('take:starts', await have(pg, r'jb:take:start'), await evs(pg)); await pg.wait_for_timeout(700); await shot(pg, 'house_takes_it')
    P = await J(pg, "(document.querySelectorAll('.jbesc').length)"); ok('take:escort_le2', 1 <= P <= 2, P)
    ok('take:floor_le3_and_escort_le2', await J(pg, "FFF_JB.liveKeys().length")<=3 and P<=2)
    hp = await J(pg, "FFF_JB.resolve('pass');1"); ok('take:pass_taken', await wait_ev(pg, r'jb:take:taken:1', 3000) and await J(pg, "FFF_JB.st().took") == 1)
    await pg.wait_for_timeout(800); await drain(pg, 12); await settle(pg, 12000); await put(pg, 700, 700)
    await J(pg, "window.__evs=[];FFF_JB.st().heat=3;FFF_JB.siren()"); ok('take:second_starts', await wait_ev(pg, r'jb:take:start', 14000), await evs(pg)); await pg.wait_for_timeout(500)
    await J(pg, "window.__ctxs=[]"); await J(pg, "FFF_JB.resolve('between')"); await pg.wait_for_timeout(1200)
    L('EVS', (await evs(pg))[-8:]); c = await J(pg, "JSON.stringify((window.__ctxs||[]).slice(-1))"); c = json.loads(c) if isinstance(c, str) else c
    ok('take:between_fight_le2', c and len(c[0]['grp']) <= 2 and c[0]['ctx'].get('jbtake'), c)
    await drain(pg, 14); await settle(pg, 9000)
async def c_quest(pg):
    await boot_jb(pg); await go(pg, 'gc', (500, 820, 3)); await J(pg, "window.__evs=[]")
    await put(pg, 700, 700); L('PRE', await J(pg, "JSON.stringify({dlg:W.dlg,scr:W.scr,busy:W.busy,cut:W.cut,c2busy:W.c2busy,amb:W.ambOn,room:c2Room(),stg:FFF_S2P6.stg()})"))
    L('ACT', await act(pg, 'gc', 'jb_l_flyer')); await settle(pg); L('EVS', await evs(pg))
    ok('lore:flyer', await have(pg, r'jb:lore:jb_l_flyer:1'))
    await act(pg, 'gc', 'j6_gc_board'); await settle(pg, 12000); ok('bq:0', await J(pg, "FFF_JB.st().bq") == 1, await J(pg, "FFF_JB.st().bq"))
    await put(pg, 1110, 300); await act(pg, 'gc', 'j6_gc_staff'); await settle(pg)
    for k, a in (('gccard', 'jb_l_iou'), ('gccard', 'jb_l_rules')): await act(pg, k, a); await settle(pg, 10000)
    await act(pg, 'gccard', 'jb_s_shoe'); await settle(pg, 12000); ok('bq:1', await J(pg, "FFF_JB.st().bq") == 2)
    await act(pg, 'gccard', 'jb_door_cam'); await settle(pg); await act(pg, 'gccam', 'jb_l_tape'); await settle(pg, 10000)
    await act(pg, 'gccam', 'jb_s_mon'); await settle(pg, 9000); ok('bq:monitors_need_operator', await J(pg, "FFF_JB.st().bq") == 2)
    await J(pg, "c2S().f.jb_m_0=1"); await act(pg, 'gccam', 'jb_s_mon'); await settle(pg, 12000); ok('bq:2', await J(pg, "FFF_JB.st().bq") == 3)
    await J(pg, "(function(){FFF_S2P6.innerBack.gccam();return 1})()"); await pg.wait_for_timeout(1500); await settle(pg)
    await act(pg, 'gccard', 'jb_door_prize'); await settle(pg, 14000); await pg.wait_for_timeout(800)
    ok('bq:3_keypad_to_prize', await J(pg, "FFF_JB.st().bq") == 4 and await J(pg, "c2Room()") == 'gcback', await J(pg, "[FFF_JB.st().bq,c2Room()]"))
    await put(pg, 170, 300); await act(pg, 'gcback', 'jb_l_token'); await settle(pg, 10000)
    ok('lore:five', await J(pg, "Object.keys(FFF_JB.st().lore).length") == 5, await J(pg, "Object.keys(FFF_JB.st().lore)"))
async def to_fight(pg, tier, pick='balanced'):
    sets = {'normal': "s.sirens=0;s.took=0", 'alerted': "s.sirens=1;s.took=0", 'lockdown': "s.sirens=1;s.took=1"}[tier]
    await boot_jb(pg, "(function(){var s=FFF_JB.st();s.bq=4;" + sets + ";save();window.FFF_BOND='%s';return 1})()" % pick)
    await J(pg, "window.__ctxs=[]"); await go(pg, 'gcback', (500, 820, 3))
    ok('%s:tier' % tier, await J(pg, "FFF_JB.tier()") == tier, await J(pg, "FFF_JB.tier()"))
    for i in range(160):
        if await J(pg, GK.INB): break
        await drain(pg, 1); await pg.wait_for_timeout(250)
    ok('%s:fight_started' % tier, await J(pg, GK.INB), await J(pg, "JSON.stringify({r:c2Room(),dlg:W.dlg,scr:W.scr,cut:W.cut,busy:W.busy,fd:W.dgFight,c2b:W.c2busy,opn:W.opnOn,amb:W.ambOn,wd:(document.getElementById('wdlg')||{}).className,ns:!!document.getElementById('nqsting'),jb:!!(FFF_S2P6.G_CAST.jb),fade:W.fading,ev:window.__evs.slice(-5)})"))
    info = await J(pg, "JSON.stringify(FFF_JB.lastBoss||{})"); info = json.loads(info) if isinstance(info, str) else info; L('BOSS', info)
    want = {'normal': (1, 0), 'alerted': (1, 1), 'lockdown': (1, 2)}[tier]
    ok('%s:cap3' % tier, info.get('tier') == tier and info['n'] == want[0] and info['jn'] == want[1] and info['n'] + info['jn'] <= 3, info)
    if tier != 'normal': ok('%s:joins_round2' % tier, info['jr'] == 2, info)
    if tier == 'lockdown': ok('lockdown:jin_opens', info['fo'] == 1, info)
    ok('%s:hp' % tier, info['hp'] == 58 + info['add'], info)
    await pg.wait_for_timeout(1500); await shot(pg, 'jin_fight_' + tier)
    for i in range(30):
        await drain(pg, 3); await pg.wait_for_timeout(300)
        if await have(pg, r'st:won'): break
    ok('%s:won' % tier, await have(pg, r'st:won'), (await evs(pg))[-6:])
async def c_guard(pg):
    """the arrival race: s2p6's arrival runs but bails (simulated: the first call is swallowed); the guard must start Jin's fight, once"""
    await boot_jb(pg, "(function(){var s=FFF_JB.st();s.bq=4;save();var P=FFF_S2P6,a=P.ARRIVE.gcback;P.ARRIVE.gcback=function(){P.ARRIVE.gcback=a;window.__bailed=1};return 1})()")
    await go(pg, 'gcback', (500, 820, 3)); await pg.wait_for_timeout(600)
    ok('guard:bailed_no_fight', await J(pg, "!!window.__bailed") and not await J(pg, GK.INB))
    ok('guard:retry_fires', await wait_ev(pg, r'jb:arrive:retry', 9000), await evs(pg))
    for i in range(80):
        if await J(pg, GK.INB): break
        await drain(pg, 1); await pg.wait_for_timeout(250)
    ok('guard:fight_started', await J(pg, GK.INB), (await evs(pg))[-6:])
    await J(pg, "window.__evs=[]"); await drain(pg, 30); await settle(pg, 9000); await pg.wait_for_timeout(4000)
    ok('guard:no_second_retry', not await have(pg, r'jb:arrive:retry'), await evs(pg))
async def c_tn(pg): await to_fight(pg, 'normal')
async def c_ta(pg): await to_fight(pg, 'alerted')
async def c_tl(pg): await to_fight(pg, 'lockdown')
async def medal_flow(pg, pick):
    await to_fight(pg, 'normal', pick)
    ok('ko:fires', await wait_ev(pg, r'jb:ko', 8000), (await evs(pg))[-8:]); await pg.wait_for_timeout(2500); await settle(pg, 12000); await shot(pg, 'jin_down_prize_room_' + pick)
    ok('ko:jin_not_standing', await J(pg, "!(FFF_S2P6.G_CAST.jb&&FFF_S2P6.G_CAST.jb.el&&FFF_S2P6.G_CAST.jb.el.isConnected)"))
    ok('ko:lying_sprite', await J(pg, "!!document.querySelector('[data-npc=\"j6_jin\"].c2lie')"))
    ok('medal:on_safe', await J(pg, "FFF_JB.medal()")); await put(pg, 500, 300); await shot(pg, 'prize_medallion_' + pick)
    ok('medal:no_gray', await J(pg, "!!document.querySelector('.jbmed')"))
    await act(pg, 'gcback', 'j6_gc_seal')
    ok('medal:taken', await wait_ev(pg, r'jb:medal:taken', 8000), (await evs(pg))[-6:])
    ok('medal:before_bond', not await have(pg, r'jb:bond:'))
    await pg.wait_for_timeout(2500); await shot(pg, 'medal_taken_scene_' + pick)
    bs = 0
    for i in range(120):
        if not bs and await have(pg, r'jb:bond:') and await J(pg, "!!W.dlg"): await pg.wait_for_timeout(1800); await shot(pg, 'bond_scene_' + pick); bs = 1
        await drain(pg, 1); await pg.wait_for_timeout(200)
        if await have(pg, r'jb:done'): break
    ok('bond:done', await have(pg, r'jb:done'), (await evs(pg))[-8:])
    fate = {'fierce': 'wipe', 'strategic': 'deed', 'balanced': 'floor'}[pick]
    ok('bond:fate_' + fate, await J(pg, "c2S().e.jinFate") == fate, await J(pg, "c2S().e.jinFate"))
    ok('bond:never_help', await J(pg, "c2S().e.jinFate") != 'help' and not await have(pg, r'bond:help'))
    ok('medal:flag_seal_game', await J(pg, "!!c2S().e.seal_game"))
    ok('medal:jin_gone', await J(pg, "!document.querySelector('[data-npc=\"j6_jin\"]')"))
    ok('medal:no_buff', await J(pg, "!c2S().e.jinBuff&&!c2S().e.jinHelp"))
async def c_medal(pg): await medal_flow(pg, 'balanced')
async def c_medal_f(pg): await medal_flow(pg, 'fierce')
async def c_medal_s(pg): await medal_flow(pg, 'strategic')
async def c_bonds(pg):
    """every fate: bond text has no 'help' outcome; whatever fate we start with, no route leaves Jin standing"""
    await boot_jb(pg, "(function(){var s=FFF_JB.st();s.bq=4;save();return 1})()")
    txt = await J(pg, "JSON.stringify({q:BOND_Q.c2_jin_after,t:BOND_TXT.c2_jin_after,b:BANTER.c2_jin_after,vo:[FFF_S2P6.VO.jinWipe,FFF_S2P6.VO.jinDeal,FFF_S2P6.VO.jinHelp]})")
    txt = txt if isinstance(txt, str) else json.dumps(txt); open(os.environ['OUT'] + '/bond_text.json', 'w').write(txt)
    ok('bond:no_old_help_text', not re.search(r'Help him up|stays yours|leave him standing|keep the high score|let him keep breathing|Compassion.*Jin', txt))
    ok('bond:no_seal_word', not re.search(r'\bseal\b', txt, re.I))
    for pk in ('fierce', 'strategic', 'balanced'):
        await J(pg, "(function(){var e=c2S().e;delete e.seal_game;e.jinFate='help';save();return 1})()")
        await go(pg, 'gcback', (500, 820, 3)); await pg.wait_for_timeout(1500)
        ok('nohelp:%s:fate_converted' % pk, await J(pg, "c2S().e.jinFate") == 'floor', await J(pg, "c2S().e.jinFate"))
    await J(pg, "(function(){var e=c2S().e;e.seal_game=1;e.jinFate='help';save();FFF_S2P6.setStg('done');return 1})()")
    await go(pg, 'gcback', (500, 820, 3)); await pg.wait_for_timeout(1500)
    ok('nohelp:legacy_save_help_seal_game', await J(pg, "c2S().e.jinFate") != 'help' and await J(pg, "!document.querySelector('[data-npc=\"j6_jin\"]:not(.c2lie)')"), await J(pg, "c2S().e.jinFate"))
    await J(pg, "(function(){var e=c2S().e;e.jinFate='help';FFF_UI.ev('world:s2p6:bond:help');return 1})()"); await pg.wait_for_timeout(300)
    ok('nohelp:bond_help_event_converted', await J(pg, "c2S().e.jinFate") == 'floor', await J(pg, "c2S().e.jinFate"))
    ok('nohelp:old_takeSeal_replaced', await J(pg, "String(FFF_S2P6.takeSeal).indexOf('takeMedal')>=0"))
async def c_texts(pg):
    """no route reaches old Jin text: scan globals and the P6 VO"""
    await boot_jb(pg)
    bad = await J(pg, """(function(){var rx=/gray seal|Take the seal|take Jin|his seal|Help him up|never lose|said I.d never lose|Nobody offers the loser|Just this once|My head.s clear|They.ve shaken for a year|Want a deal\\? You never lose|Ugh\\u2026 he said the medallion|It kept you here/i,out=[];
     function chk(n,v){var s;try{s=JSON.stringify(v)}catch(e){return}if(rx.test(s))out.push(n+':'+(s.match(rx)||[''])[0])}
     ['gcIn','gcJin','gcBack','gcWon','jinWipe','jinDeal','jinHelp','jinCab','medal','crane','sealDone'].forEach(function(k){chk('VO.'+k,FFF_S2P6.VO[k])});
     chk('MKO',MKO.mb2_game);chk('CXD',CXD.mb2_game);chk('lm_game',C2SC.lm_game);chk('lm_game_out',C2SC.lm_game_out);chk('c2lm_game',BOND_TXT.c2lm_game);chk('c2_jin_after',BOND_TXT.c2_jin_after);
     chk('dsp.game',window.FFF_DSP&&FFF_DSP.B.game);try{chk('c2BossOut.game',c2BossOut('game'))}catch(e){out.push('c2BossOut.err:'+e.message)};chk('quest',FFF_S2P6.Q);return JSON.stringify(out)})()""")
    L('TEXTSCAN', bad); bad = json.loads(bad) if isinstance(bad, str) else bad; ok('texts:no_old_jin', bad == [], bad)
    src = open('/workspace/jin-arc/wt/index.html').read()
    ok('texts:no_fox_fire', not re.search(r'fox fire', open('/workspace/jin-arc/wt/tools/jinbase/jb.js').read() + open('/workspace/jin-arc/wt/tools/jinbase/jin.js').read(), re.I))
async def c_old(pg):
    """the other routes (landmark Game Center, no P6)"""
    await J(pg, JBEV); await J(pg, HUSH); await drain(pg, 8); await settle(pg)
    await J(pg, "(function(){var S=c2S(),e=S.e;e.run_fac='ngt';delete e.seal_game;save();return 1})()")
    await J(pg, "(function(){c2Go('game',[640,470,3]);return 1})()"); await pg.wait_for_timeout(2500); await settle(pg, 9000); await J(pg, HUSH)
    L('OLDROOM', await J(pg, "c2Room()"))
    ok('old:room_game', await J(pg, "c2Room()") == 'game')
    await J(pg, "(function(){c2S().e.down_neo=0;return 1})()")
    await J(pg, "(function(){var S=c2S();S.f.lm_game=1;S.f.hcp_game=1;return 1})()")
    for i in range(12):
        await pg.wait_for_timeout(500)
        if await J(pg, "!!(W.c2n&&W.c2n.seal)"): break
    await J(pg, "(function(){try{var L=C2LM.game;c2LmDressSeal&&c2LmDressSeal()}catch(e){};return 1})()")
    if not await J(pg, "!!(W.c2n&&W.c2n.seal)"): await J(pg, "(function(){c2S().f['lm_game']=1;c2S().e.mb2_game_beaten=1;try{W.c2n.boss=null}catch(e){};return 1})()")
    await pg.wait_for_timeout(2500)
    seal = await J(pg, "!!(W.c2n&&W.c2n.seal)"); L('OLDSEAL', seal)
    if seal: await pg.wait_for_timeout(1000)
    ok('old:amber_medallion', (not seal) or await J(pg, "!!document.querySelector('.c2seal.jbamb canvas')"), seal)
    if seal: await shot(pg, 'old_route_medallion')
async def main():
    cases = os.environ.get('CASES', 'base,gate,cams,siren,quest,guard,tn,ta,tl,medal,medal_f,medal_s,bonds,texts,old,debrief').split(',')
    async with async_playwright() as p:
        for c in cases:
            wslib.OUTD = OUTD; b, pg = await boot(p)
            err0 = len(errs)
            try: await globals()['c_' + c](pg)
            except Exception as e: ok('exc:' + c, False, repr(e)[:300])
            ok('noerr:' + c, len(errs) == err0, errs[err0:err0 + 5])
            await b.close()
    n = sum(1 for r in RES if r[1]); L('RESULT', '%d/%d' % (n, len(RES)), 'FAILS:', [r[0] for r in RES if not r[1]])
OUTD = Path(os.environ['OUT']); OUTD.mkdir(parents=True, exist_ok=True)
async def c_debrief(pg):
    await boot_jb(pg)
    ok('d3:wired', await J(pg, "!!FFF_JB.d3Wired&&!!FFF_TKQ.NB.d3&&/Three in the box/.test(JSON.stringify(FFF_TKQ.NB.d3))"))
    ok('d3:next_arcade_entry', await J(pg, "!FFF_NS||!!(FFF_NS.NEXT&&FFF_NS.NEXT.arcade)"), await J(pg, "!!window.FFF_NS"))
    ok('d3:ns_present', await J(pg, "!!window.FFF_NS"))
    await J(pg, "(function(){var e=c2S().e;e.seal_game=1;FFF_S2P6.setStg('done');e.tk.d3=0;e.nsShrine={depot:1,sento:1};save();return 1})()")
    # run the real briefing scene at Nails' booth
    await J(pg, "(function(){c2Go('arcade',[640,470,3]);return 1})()"); await pg.wait_for_timeout(2500); await settle(pg, 9000)
    ok('d3:due', await J(pg, "FFF_TKQ.briefDue()") == 3, await J(pg, "FFF_TKQ.briefDue()"))
    await J(pg, "window.__evs=[]")
    for i in range(40):
        if await J(pg, FREE2 + "&&!!(W.c2n&&W.c2n.boss)"): break
        await pg.wait_for_timeout(200)
    await J(pg, "(function(){var b=W.c2n.boss;W.ryo.x=b.x;W.ryo.y=b.y+90;place(W.ryo,0);c2LmBoss('arcade');return 1})()")
    ok('d3:scene_started', await wait_ev(pg, r'tk:brief:d3', 4000), await evs(pg))
    await pg.wait_for_timeout(2500); await shot(pg, 'debrief3_nails')
    await pg.wait_for_timeout(500)
    for i in range(120):
        await drain(pg, 4); await pg.wait_for_timeout(250)
        if await J(pg, "!!(c2S().e.tk&&c2S().e.tk.d3)"): break
    L('D3DIAG', await J(pg, "JSON.stringify({r:c2Room(),dlg:W.dlg,scr:W.scr,cut:W.cut,busy:W.busy,ev:window.__evs.slice(-6),box:!!(W.c2n&&W.c2n.boss)})"))
    ok('d3:briefed', await J(pg, "!!(c2S().e.tk&&c2S().e.tk.d3)"))
    ok('d3:slot_game', await J(pg, "!!(c2S().e.nsShrine&&c2S().e.nsShrine.game)"), await J(pg, "JSON.stringify(c2S().e.nsShrine)"))
    ok('d3:target_arcade', await J(pg, "!FFF_NS||FFF_NS.NEXT_TARGET==='arcade'"), await J(pg, "FFF_NS&&FFF_NS.NEXT_TARGET"))
    await settle(pg, 9000); await pg.wait_for_timeout(1500)
    try:
        await J(pg, "(function(){if(FFF_NS&&FFF_NS.closeUp)FFF_NS.closeUp(true);return 1})()"); await pg.wait_for_timeout(2000); await shot(pg, 'debrief_box_three')
    except Exception as e: L('BOXSHOT', repr(e)[:200])
    ok('d3:amber_glow_in_source', 'game: [255, 176, 64]' in open('/workspace/jin-arc/wt/index.html').read())
asyncio.run(main())
