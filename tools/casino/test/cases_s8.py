# S8: scripted REAL turns (no auto-win): Red Rag (Flip, Hold) and Cheap Shot (Nails, door); close-up vs dialog; hand fully dealt
BEV = "(function(){if(window.__bev)return 1;window.__bev=1;window.__bsv=[];var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{k=String(k);if(/(bs:|tap:card|play:)/.test(k))window.__bsv.push(k)}catch(e){}return e0.apply(this,arguments)};return 1})()"
async def bsv(pg): return await J(pg, "window.__bsv||[]")
async def bhave(pg, rx): return any(re.search(rx, x) for x in await bsv(pg))
async def start_fight(pg, kind):
    await J(pg, BEV)
    # stand in the fight's own room so the battle backdrop matches (Hold -> c2_arcade, door -> arcade)
    await J(pg, "(function(){try{if(%s)FFF_S2P6.enterRoom('cahold');else c2Go('arcade',[640,470,3])}catch(e){}return 1})()" % ('true' if kind in ('F', 'B') else 'false'))
    await pg.wait_for_timeout(2500); await settle(pg)
    if kind in ('F', 'B'):
        await J(pg, "(function(){FFF_CA.flipChar();fight(['n13flip'],false,{dg:'c2',dgk:'ca_hold_flip',flv:8,caHold:1});return 1})()")
    else:
        await J(pg, "(function(){fight(['mb2_arcade'],false,{dg:'c2',dgk:'ca_nails_door',flv:9,mini:'mb2_arcade',caDoor:1});return 1})()")
    t = 0
    while t < 25000 and not await J(pg, GK.INB): await pg.wait_for_timeout(250); t += 250
    return await my_turn(pg)
async def my_turn(pg, ms=30000):
    t = 0
    while t < ms:
        if await J(pg, "(function(){var S=FFF_UI.ST,b=S.b;return !!(b&&!b.over&&b.turn===0&&!S.busy&&S.phase==='play')})()"):
            await pg.wait_for_timeout(1800)   # let the deal animation finish before touching the hand
            return True
        await pg.wait_for_timeout(300); t += 300
    return False
async def set_hand(pg, ids):
    r = await J(pg, """(function(ids){var S=FFF_UI.ST,s=S.b.s[0],pool=[].concat(s.hand||[],Array.isArray(s.deck)?s.deck:[],Array.isArray(s.disc)?s.disc:[]),out=[];
      ids.forEach(function(id){var c=pool.filter(function(x){return x.id===id&&out.indexOf(x)<0})[0];if(c)out.push(c)});
      s.hand=out;['deck','disc'].forEach(function(k){if(Array.isArray(s[k]))s[k]=s[k].filter(function(x){return out.indexOf(x)<0})});
      FFF_UI.render();return out.map(function(c){return c.id})})(%s)""" % json.dumps(ids))
    await pg.wait_for_timeout(1500)
    return r
async def hand_dealt(pg):
    return await J(pg, "(function(){var n=0,ok=true;[].slice.call(document.querySelectorAll('#hand > .card')).forEach(function(e){var r=e.getBoundingClientRect();n++;if(r.x<-5||r.x+r.width>396||r.y>844)ok=false});return {n:n,ok:ok}})()")
async def play(pg, card):
    # a real tap selects the card, then the confirm path plays it; retried if the tap landed mid-animation
    for attempt in range(4):
        r = await J(pg, """(function(id){var els=[].slice.call(document.querySelectorAll('#hand > .card'));var el=els.filter(function(e){return (e.innerText||'').indexOf(id)>=0})[0];if(!el)return 'nocard';var r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})(%s)""" % json.dumps(card))
        if r == 'nocard': return r
        await pg.touchscreen.tap(r[0], r[1]); await pg.wait_for_timeout(500)
        if await J(pg, "FFF_UI.ST.sel==null"): await pg.wait_for_timeout(600); continue
        await J(pg, "(function(){FFF_UI.playCommit();return 1})()")
        await pg.wait_for_timeout(900)
        if await J(pg, "(function(){var S=FFF_UI.ST,b=S.b;return b.turn!==0||S.busy||b.over})()"): return 'played'
    return 'failed'
async def st(pg):
    return await J(pg, "(function(){var b=FFF_UI.ST.b,f=b.s[1],me=b.s[0];return {hp:me.hp,fhp:f.hp,g:me.guard,bs:f.bsS?{m:f.bsS.m,tell:f.bsS.tell,fire:f.bsS.fire,n:f.bsS.n,reads:f.bsS.reads}:null,stun:f.stun,over:!!b.over,turn:b.turn}})()")
async def to_tell(pg, kind, shotname=None):
    ok('s8%s:turn1' % kind, await start_fight(pg, kind))
    d = await hand_dealt(pg); ok('s8%s:hand_dealt' % kind, d['n'] == 5 and d['ok'], d)
    if shotname == 'door': await shot(pg, 's8_nails_door_battle_hand')
    await set_hand(pg, ['r_tape', 'r_jab', 'r_hook', 'r_crack', 'r_ouen'])
    await J(pg, "(function(){var f=FFF_UI.ST.b.s[1];f.bsS=f.bsS||{m:0,tell:0,fire:0,n:0,reads:0,show:null};f.bsS.m=100;return 1})()")
    r = await play(pg, 'Kazan Ouendan')     # turn 1: a quiet move (no guard, no attack), then he starts the tell
    ok('s8%s:t1_played' % kind, r == 'played', r)
    t = 0
    while t < 25000 and not (await st(pg))['bs']['tell']: await pg.wait_for_timeout(250); t += 250
    ok('s8%s:tell' % kind, (await st(pg))['bs']['tell'] == 1)
    ok('s8%s:turn2' % kind, await my_turn(pg))
    s = await st(pg); ok('s8%s:tell_armed' % kind, s['bs'] and s['bs']['tell'] == 1, s)
    return s
async def resolve(pg):
    # let his move resolve; wait for my next turn (or the end)
    await pg.wait_for_timeout(800)
    for i in range(60):
        s = await st(pg)
        if s['over'] or (s['turn'] == 0 and not await J(pg, "FFF_UI.ST.busy")): break
        await pg.wait_for_timeout(300)
    return await st(pg)
async def c_redrag_guard(pg):
    await boot_ca(pg, extra=OPEN('alone'))
    s0 = await to_tell(pg, 'F', None)
    await shot(pg, 's8_red_rag_tell')
    await set_hand(pg, ['r_tape', 'r_jab', 'r_hook', 'r_crack', 'r_ouen'])
    await play(pg, 'Tape Up')                               # guard 3 on the feint turn
    s1 = await resolve(pg)
    ok('s8F:guard_breaks_rag', s1['bs']['reads'] == 1 and s1['bs']['tell'] == 0 and s1['bs']['fire'] == 0, s1)
    ok('s8F:no_rag_hit', s1['bs']['n'] == 0, s1)
    ok('s8F:unhurt', s1['hp'] >= s0['hp'], [s0, s1])
async def c_redrag_bite(pg):
    await boot_ca(pg, extra=OPEN('alone'))
    s0 = await to_tell(pg, 'B', None)
    await set_hand(pg, ['r_tape', 'r_jab', 'r_hook', 'r_crack', 'r_ouen'])
    await play(pg, 'Street Jab')                            # bites the feint: no guard
    s1 = await resolve(pg)
    ok('s8B:rag_fires', s1['bs']['n'] == 1, s1)
    ok('s8B:rag_hurts', s1['hp'] < s0['hp'] and s1['bs']['reads'] == 0, [s0, s1])
async def c_cheap_still(pg):
    await boot_ca(pg, extra=OPEN('alone'))
    s0 = await to_tell(pg, 'C', 'door')
    await shot(pg, 's8_cheap_shot_not_looking_tell')
    await set_hand(pg, ['r_tape', 'r_jab', 'r_hook', 'r_crack', 'r_ouen'])
    await play(pg, 'Tape Up')                               # no attack this turn: the drill
    s1 = await resolve(pg)
    ok('s8C:still_beats_cheap_shot', s1['bs']['reads'] == 1 and s1['bs']['tell'] == 0, s1)
    ok('s8C:no_cheap_shot', s1['bs']['n'] == 0 and s1['hp'] >= s0['hp'], [s0, s1])
async def c_cheap_bite(pg):
    await boot_ca(pg, extra=OPEN('alone'))
    s0 = await to_tell(pg, 'D', None)
    await set_hand(pg, ['r_tape', 'r_jab', 'r_hook', 'r_crack', 'r_ouen'])
    await play(pg, 'Street Jab')                            # takes the bait
    s1 = await resolve(pg)
    ok('s8D:cheap_shot_fires', s1['bs']['n'] == 1, s1)
    ok('s8D:cheap_shot_hurts', s1['hp'] < s0['hp'] and s1['bs']['reads'] == 0, [s0, s1])
async def c_box_closeup(pg):
    await boot_ca(pg, extra=OPEN('alone', "e.ca.h={st:'in',seen:0};"))
    await to_arcade(pg)
    await J(pg, "(function(){c2Go('nback',[1305,670,3]);return 1})()"); await wait_room(pg, 'nback', 12000); await settle(pg)
    await act(pg, 'nback', 'ns_shrine')
    await shot_line(pg, 'He keeps his own on him', 's8_box_his_own')
    g = await J(pg, "(function(){var c=document.querySelector('#nsClose canvas'),d=document.getElementById('wdlg');if(!c||!d)return null;var a=c.getBoundingClientRect(),b=d.getBoundingClientRect();var n=d.querySelector('.name,.nm,b,strong');var nr=n?n.getBoundingClientRect():null;return {pb:Math.round(a.bottom),pt:Math.round(a.top),dt:Math.round(b.top),nt:nr?Math.round(nr.top):null}})()")
    ok('s8:closeup_clear_of_dialog', g and g['pb'] <= g['dt'], g)
    ok('s8:closeup_below_hud', g and g['pt'] >= 84, g)
