# S4: back rooms on alert, Punk Tetsu (quiet / alert / backed by Nails / after the betrayal), ledger + bond c2_ledger
async def to_back(pg):
    await J(pg, "(function(){var c=ckSt();c.f.ck1=1;c2Go('ckback',[320,1400,0]);return 1})()"); await wait_room(pg, 'ckback'); await pg.wait_for_timeout(1200); await settle(pg)
async def tetsu(pg, back='alone', more='', still=None, flip=False):
    await boot_ca(pg, extra=OPEN(back, "e.ca.cor='past';e.ca.waved=1;" + more))
    await to_back(pg)
    m0 = await J(pg, "(function(){var e=c2S().e;return ['depot','sento','game','arcade'].filter(function(k){return e['seal_'+k]}).length})()")
    await put(pg, 460, 380)
    await J(pg, "(function(){ckSt().fighting=0;ckFight('ck6');return 1})()")
    ok('tet:in', await wait_ev(pg, r'ca:cas:tetsu:in:', 8000, tap=False))
    if still: await shot_line(pg, 'where the money stops', still)
    if flip:
        ok('tet:flip_line', await shot_line(pg, 'Nails says hi', 's4_tetsu_flip_bursts_in'))
    ok('tet:named', await J(pg, "NM.chinpira1") != 'Stranger', await J(pg, "NM.chinpira1"))
    ok('tet:fight', await wait_ev(pg, r'ca:cas:tetsu:fight:', 20000))
    j = [x for x in await evs(pg) if x.startswith('world:ca:cas:tetsu:fight:')]
    await drain(pg, 30)
    if flip: ok('tet:flip_book', await shot_line(pg, 'Nails wants that book', 's4_flip_wants_the_book'))
    else: await shot_line(pg, 'only holds the door', 's4_tetsu_the_coat_holds_the_door')
    ok('tet:ledger_done', await wait_ev(pg, r'ca:cas:ledger:done', 40000))
    await settle(pg)
    r = await J(pg, "(function(){var S=c2S(),e=S.e;var b={};try{b=(STORY.bond(SAVE)||{}).picks||{}}catch(x){};return {slip:!!e.ckSlip,q:S.q.cq2_ca_casino,led:e.ca.ledger,tet:e.ca.tetsu,arc:!!e.seal_arcade,m:['depot','sento','game','arcade'].filter(function(k){return e['seal_'+k]}).length,bond:b.c2_ledger||''}})()")
    ok('tet:slip', r['slip'] and r['led'] == 1, r)
    ok('tet:quest_closed', r['q'] == 9, r)
    ok('tet:no_medallion', r['m'] == m0 and (not r['arc'] or 'seal_arcade' in more), r)
    ok('tet:bond_c2_ledger', bool(r['bond']), r)
    return (j[0].rsplit(':', 1)[1] if j else None), r
async def c_tet_quiet(pg):
    j, r = await tetsu(pg, still='s4_tetsu_office')
    ok('tet:quiet_join_r3', j == '3', j); ok('tet:quiet_tag', r['tet'] == 'quiet', r)
async def c_tet_alert(pg):
    j, r = await tetsu(pg, more="e.ca.alert=1;")
    ok('tet:alert_join_r2', j == '2', j); ok('tet:alert_tag', r['tet'] == 'alert', r)
async def c_tet_backed(pg):
    j, r = await tetsu(pg, back='yes', more="e.ca.alert=1;", flip=True)
    ok('tet:backed_no_join', j == '0', j); ok('tet:backed_tag', r['tet'] == 'backed', r)
async def c_tet_betrayed(pg):
    j, r = await tetsu(pg, back='yes', more="e.ca.betray=1;")
    ok('tet:betrayed_not_backed', j == '3', j)
async def c_back_alert(pg):
    await boot_ca(pg, extra=OPEN('alone', "e.ca.cor='past';e.ca.alert=1;"))
    await to_back(pg)
    for k, n in [('ck2', 3), ('ck3', 3), ('ck4', 3), ('ck5', 2)]:
        await J(pg, "(function(){ckSt().fighting=0;ckFight('%s');return 1})()" % k)
        ok('back:%s_alert_%d' % (k, n), await wait_ev(pg, r'ca:cas:back:alert:%s:%d' % (k, n), 15000), k)
        t = 0
        while t < 20000 and not await J(pg, "!!ckSt().f['%s']&&!ckSt().fighting" % k): await drain(pg, 3); await pg.wait_for_timeout(300); t += 300
        await settle(pg); await pg.wait_for_timeout(1500); await settle(pg)
    ok('back:quest_step', await J(pg, "c2S().q.cq2_ca_casino") >= 1)
async def c_back_quiet(pg):
    await boot_ca(pg, extra=OPEN('alone', "e.ca.cor='past';"))
    await to_back(pg)
    await J(pg, "(function(){ckSt().fighting=0;ckFight('ck4');return 1})()"); await pg.wait_for_timeout(2500)
    ok('back:quiet_no_extra', not await have(pg, r'ca:cas:back:alert:'))
    await drain(pg, 30); await settle(pg)
