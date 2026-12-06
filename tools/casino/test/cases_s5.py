# S5: The Toll Comes Due - stock room, the Hold, the box, Flip, the stock room out, Nails at the door (Cheap Shot), bond c2_offer
async def to_arcade(pg):
    await J(pg, "(function(){c2Go('arcade',[3482,380,3]);return 1})()"); await wait_room(pg, 'arcade'); await pg.wait_for_timeout(1500); await settle(pg)
async def win_fight(pg, ms=30000):
    t = 0
    while t < ms:
        if await J(pg, GK.INB): await drain(pg, 4); return True
        await pg.wait_for_timeout(250); t += 250
    return False
async def dealt(pg, ms=12000):
    # the opening deal animates in; stills wait until all five cards sit inside the screen
    t = 0
    while t < ms:
        d = await J(pg, "(function(){var n=0,ok=true;[].slice.call(document.querySelectorAll('#hand > .card')).forEach(function(e){var r=e.getBoundingClientRect(),cs=getComputedStyle(e);n++;if(r.x<-5||r.x+r.width>396||+cs.opacity<0.95||(e.getAnimations&&e.getAnimations().length))ok=false});return n>=5&&ok&&!FFF_UI.ST.busy})()")
        if d: await pg.wait_for_timeout(400); return True
        await pg.wait_for_timeout(250); t += 250
    return False
async def wait_win(pg, rx, ms=40000):
    t = 0
    while t < ms:
        if await have(pg, rx): return True
        await drain(pg, 2)
        await pg.wait_for_timeout(250); t += 250
    e = await evs(pg); print('WAITMISS', rx, t, len(e), [x for x in e if 'heist' in x][-4:])
    return False
async def heist(pg, more='', shots=False, tag=''):
    await boot_ca(pg, extra=OPEN('alone', more))
    await to_arcade(pg)
    await act(pg, 'arcade', 'ns_back_door')
    ok('h%s:stock' % tag, await wait_room(pg, 'castock', 15000))
    await settle(pg)
    P = await J(pg, "(FFF_HPC.posts||[]).filter(function(f){return /^ca_h_/.test(f.key)&&f.s&&f.s.el&&f.s.el.isConnected}).length")
    ok('h%s:stock_posts_2' % tag, P == 2, P)
    if shots: await shot(pg, 's5_stock_room')
    await act(pg, 'castock', 'ca_st_door')
    ok('h%s:hold' % tag, await wait_room(pg, 'cahold', 12000))
    ok('h%s:hold_radio' % tag, await wait_ev(pg, r'ca:heist:hold:seen', 15000))
    await settle(pg)
    ok('h%s:frozen_6' % tag, await J(pg, "document.querySelectorAll('.cafrozen').length") == 6)
    if shots: await shot(pg, 's5_the_hold')
    await act(pg, 'cahold', 'ca_hd_door')
    ok('h%s:nback' % tag, await wait_room(pg, 'nback', 12000)); await settle(pg)
    await act(pg, 'nback', 'ns_shrine')
    if shots: await shot_line(pg, 'He keeps his own on him', 's5_box_his_own')
    ok('h%s:took' % tag, await wait_ev(pg, r'ca:heist:took:', 20000))
    g = [x for x in await evs(pg) if 'heist:took:' in x]; g = g[0].rsplit(':', 1)[1] if g else None
    ok('h%s:box_empty' % tag, await J(pg, "Object.keys(c2S().e.nsShrine||{}).filter(function(k){return c2S().e.nsShrine[k]}).length") == 0)
    await settle(pg)
    await act(pg, 'nback', 'ns_back_exit')
    if shots: await shot_line(pg, 'giving them back to nobody', 's5_flip_in_the_hold')
    ok('h%s:flip_fight' % tag, await wait_ev(pg, r'ca:heist:flip:fight:', 25000))
    t = 0
    while t < 15000 and not await J(pg, GK.INB): await pg.wait_for_timeout(250); t += 250
    hp = await J(pg, "JSON.stringify(FFF_HPC.last||null)")
    spec = await J(pg, "(function(){var c=BOSSSPEC.CFG.n13flip;return c?c.tellCard.n+'/'+c.spec.v+'x'+c.spec.hits:''})()")
    await pg.wait_for_timeout(1200)
    if shots: ok('h%s:flip_hand_dealt' % tag, await dealt(pg)); await shot(pg, 's5_flip_battle')
    ok('h%s:stock_fight' % tag, await wait_win(pg, r'ca:heist:stock:fight:'))
    sf = [x for x in await evs(pg) if 'heist:stock:fight:' in x]; sf = sf[0].rsplit(':', 1)[1] if sf else None
    ok('h%s:door' % tag, await wait_win(pg, r'ca:heist:door$'))
    if shots: await shot_line(pg, 'leave mine in a box', 's5_nails_at_the_booth')
    ok('h%s:door_fight' % tag, await wait_ev(pg, r'ca:heist:door:fight', 25000))
    t = 0
    while t < 15000 and not await J(pg, GK.INB): await pg.wait_for_timeout(250); t += 250
    cs = await J(pg, "(function(){var c=BOSSSPEC.CFG.mb2_arcade;return c.tellCard.n+'/'+c.spec.n+'/'+c.spec.v+'x'+c.spec.hits+'/'+c.read})()")
    dhp = await J(pg, "(function(){var U=FFF_UI,s=U&&U.ST&&U.ST.story;return JSON.stringify({ctx:s&&s.ctx?Object.keys(s.ctx):null,foes:s&&s.foes,hp:s&&s.hp,b:!!(U.ST&&U.ST.b)})})()")
    await pg.wait_for_timeout(1200)
    if shots: ok('h%s:door_hand_dealt' % tag, await dealt(pg)); await shot(pg, 's5_nails_door_battle')
    await drain(pg, 4)
    if shots: await shot_line(pg, 'We were square', 's5_nails_down')
    ok('h%s:done' % tag, await wait_ev(pg, r'ca:heist:done', 40000))
    await settle(pg)
    after = await J(pg, "(function(){var c=BOSSSPEC.CFG.mb2_arcade;return c.spec.n})()")
    r = await J(pg, "(function(){var S=c2S(),e=S.e;var b={};try{b=(STORY.bond(SAVE)||{}).picks||{}}catch(x){};return {arc:!!e.seal_arcade,betray:!!e.ca.betray,qh:S.q.cq2_ca_heist,qc:S.q.cq2_ca_casino,live:FFF_CA.live(),cas:FFF_CA.casLive(),bond:b.c2_offer||'',m:['depot','sento','game','arcade'].filter(function(k){return e['seal_'+k]}).length}})()")
    ok('h%s:medallion_4' % tag, r['arc'] and r['m'] == 4, r)
    ok('h%s:quest_closed' % tag, r['qh'] == 9, r)
    ok('h%s:bond_c2_offer' % tag, bool(r['bond']), r)
    ok('h%s:route_still_live' % tag, r['live'], r)
    ok('h%s:cheap_shot_door_only' % tag, await have(pg, r'ca:door:cheapshot') and after == 'Gold Rush Rake', [cs, after])
    ok('h%s:cheap_shot_cfg' % tag, await J(pg, "(function(){var c=FFF_CA.NDOOR;return c.tellCard.n+'/'+c.spec.n+'/'+c.spec.v+'x'+c.spec.hits+'/'+c.read})()") == 'Not Looking/Cheap Shot/9x2/still')
    return {'grade': g, 'hp': hp, 'spec': spec, 'stock': sf, 'dhp': dhp, 'r': r}
async def c_heist(pg):
    o = await heist(pg, shots=True)
    print('HEIST', o)
    print('EVS', [x for x in await evs(pg) if 'heist' in x or 'err' in x])
    ok('h:ghost', o['grade'] == 'ghost', o['grade'])
    ok('h:flip_lt_52_lv8', isinstance(o['hp'], dict) and o['hp'].get('roles') == ['lt'] and o['hp'].get('hp') == [52] and o['hp'].get('lv') == 8 and o['hp'].get('join') == 22, o['hp'])
    ok('h:flip_red_rag', o['spec'] == 'Red Rag/6x2', o['spec'])
    ok('h:stock_ghost_1', o['stock'] == '1', o['stock'])
    ok('h:casino_open_after', o['r']['cas'] and o['r']['qc'] != 9, o['r'])
async def c_heist_loud(pg):
    o = await heist(pg, more="e.ca.h={st:'',seen:2};", tag='L')
    ok('hL:loud', o['grade'] == 'loud', o['grade'])
    ok('hL:flip_join_r2', await have(pg, r'ca:heist:flip:fight:2'))
    ok('hL:stock_3', o['stock'] == '3', o['stock'])
async def c_heist_seen(pg):
    await boot_ca(pg, extra=OPEN('alone'))
    await to_arcade(pg); await act(pg, 'arcade', 'ns_back_door'); await wait_room(pg, 'castock', 15000); await settle(pg)
    await put(pg, 450, 900)
    await J(pg, "(function(){var f=(W.dgF||[]).filter(function(q){return q.key==='ca_h_0'})[0];FFF_HPC.spot(f,'test');return 1})()")
    ok('hS:seen_1', await wait_ev(pg, r'ca:heist:seen:1', 12000, tap=False))
    n = await J(pg, "(window.__ctxs||[]).length")
    await drain(pg, 20); await settle(pg)
    ok('hS:grade_clean', await J(pg, "FFF_CA.grade()") == 'clean')
async def c_cas_after_betray(pg):
    j, r = await tetsu(pg, back='yes', more="e.ca.betray=1;e.seal_arcade=1;S.q.cq2_ca_heist=9;")
    ok('cab:casino_after_door', r['slip'] and r['q'] == 9, r)
    ok('cab:solo', j == '3', j)
