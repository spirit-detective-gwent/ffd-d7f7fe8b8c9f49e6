# S6: Genji turn-in (4 medallions + Tetsu's ledger), the decode, Tetsu after his office
DONE6 = "e.genji=1;e.informant=1;e.ca.betray=1;e.ca.ledger=1;e.seal_arcade=1;e.ckSlip=1;e.ckNamed=1;e.nsShrine={};S.q.cq2_ca_heist=9;S.q.cq2_ca_casino=9;S.q.cq2_locks=0;S.qa='cq2_locks';delete e.roofTold;['depot','sento','game','arcade'].forEach(function(k){delete e['sealIn_'+k]});"
async def spy(pg):
    await J(pg, "(function(){if(window.__spy)return 1;window.__spy=[];var s0=scene;scene=function(a,L,cb){try{(L||[]).forEach(function(l){window.__spy.push(String(l&&l[0])+'|'+String(l&&l[1]))})}catch(e){};return s0.apply(this,arguments)};return 1})()")
async def c_genji(pg):
    await boot_ca(pg, extra=OPEN('alone', DONE6))
    await spy(pg)
    for i in range(4):
        await settle(pg)
        await J(pg, "(function(){c2Go('gym',[400,600,3]);return 1})()")
        if await wait_room(pg, 'gym', 8000): break
    ok('g6:in_gym', await J(pg, "c2Room()") == 'gym'); await pg.wait_for_timeout(1500); await settle(pg)
    await J(pg, "window.__spy=[]")
    for i in range(4):
        for k in range(60):
            if await J(pg, FREE): break
            await drain(pg, 2); await pg.wait_for_timeout(200)
        await J(pg, "(function(){var S=c2S();S.qa='cq2_locks';SAVE.qa='cq2_locks';c2Genji();return 1})()"); await pg.wait_for_timeout(1500)
        if await J(pg, "(window.__spy||[]).some(function(x){return /didn.t hand this one over/.test(x)})"): break
    await shot_line(pg, 'We took it at the door', 's6_genji_nails_medallion')
    await shot_line(pg, 'Four serials. They match something', 's6_genji_decode', 60000)  # gw-tower P4d: the decode is the serial-number beats (Fifth Line upgrade)
    await settle(pg, 30000)
    sp = await J(pg, "window.__spy||[]")
    print('SPY', await J(pg, "c2Room()"), sp[:12], await J(pg, "JSON.stringify({qa:c2S().qa,q:c2S().q.cq2_locks,on:typeof c2sOn==='function'&&c2sOn()})"))
    r = await J(pg, "(function(){var e=c2S().e;return {told:!!e.roofTold,inN:['depot','sento','game','arcade'].filter(function(k){return e['sealIn_'+k]}).length}})()")
    ok('g6:arcade_line', await have(pg, r'ca:genji:arcade'))
    ok('g6:decode_on', await have(pg, r'ca:decode:on') and not await have(pg, r'ca:decode:miss'))
    ok('g6:four_in', r['inN'] == 4, r)
    ok('g6:fifth_told', r['told'], r)
    ok('g6:no_ban_collector', not any(('Ban keeps the door' in x) or x == 'aoi|Ban.' for x in sp), [x for x in sp if 'Ban' in x])
    ok('g6:decode_lines', any('Four serials. They match something' in x for x in sp) and any('Same engraver' in x for x in sp), [x for x in sp if 'serial' in x.lower()][:6])
    ok('g6:no_join_crew', not any(('ryo|' in x and ('join' in x.lower())) for x in sp))
async def c_tetsu_after(pg):
    await boot_ca(pg, extra=OPEN('alone', "e.ca.ledger=1;e.ckSlip=1;e.ckNamed=1;S.q.cq2_ca_casino=9;"))
    await J(pg, "(function(){var c=ckSt();c.f.ck1=c.f.ck2=c.f.ck3=c.f.ck4=c.f.ck5=c.f.ck6=1;c2Go('ckback',[460,400,3]);return 1})()"); await wait_room(pg, 'ckback'); await pg.wait_for_timeout(1200); await settle(pg)
    await spy(pg); await J(pg, "window.__spy=[]")
    n = await J(pg, "(function(){var t=(ckTags(INT.c2_ckback)||[]).filter(function(x){return x&&x.key==='back:punk'})[0];if(!t)return 0;t.fn();return 1})()")
    ok('t6:tag', n == 1, n)
    await shot_line(pg, 'last page', 's6_tetsu_after_office')
    sp = await J(pg, "window.__spy||[]")
    await settle(pg)
    ok('t6:no_jin_line', not any('Jin owns the club' in x for x in sp), sp)
    ok('t6:new_line', await have(pg, r'ca:tetsu:after'))
