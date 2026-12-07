def OPEN(back='alone', more=''):
    return "(function(){var S=c2S(),e=S.e;e.ca={s:'open',back:'%s',n:3,cheap:1};S.q.cq2_ca_lesson=9;S.q.cq2_ca_casino=0;S.q.cq2_ca_heist=0;S.qa='cq2_ca_casino';SAVE.gsk.cheap=1;S.f.bouncer1=1;%s;save();return 1})()" % (back, more)
async def to_club(pg):
    await J(pg, "(function(){c2Go('club',[300,320,0]);return 1})()"); await pg.wait_for_timeout(2000); await settle(pg)
    return await J(pg, "c2Room()")
async def staff(pg, tag):
    await J(pg, "window.FFF_CA_PICK=Object.assign(window.FFF_CA_PICK||{},%s)" % json.dumps(tag))
    await J(pg, "(function(){ckStaff();return 1})()")
async def wait_room(pg, k, ms=12000):
    t = 0
    while t < ms:
        if await J(pg, "c2Room()") == k: return True
        if await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 1)
        await pg.wait_for_timeout(200); t += 200
    return False
async def c_cas_nails(pg):
    await boot_ca(pg, extra=OPEN('yes'))
    ok('cas:club', await to_club(pg) == 'club'); await shot(pg, 's3_club_floor')
    ok('cas:floor_marker', await J(pg, "c2QT().lab") == 'Staff door', await J(pg, "JSON.stringify(c2QT())"))
    await staff(pg, {'nails|talk|sneak': 'nails'})
    ok('cas:nails_pass_ckback', await wait_room(pg, 'ckback'), await J(pg, "c2Room()"))
    ok('cas:how_nails', await J(pg, "c2S().e.ca.how") == 'nails')
    ok('cas:no_alert', not await J(pg, "!!c2S().e.ca.alert"))
    ok('cas:ck1_done', await J(pg, "!!ckSt().f.ck1"))
async def c_cas_talk(pg):
    await boot_ca(pg, extra=OPEN('alone'))
    await to_club(pg)
    await J(pg, "window.FFF_CA_PICK={'talk|sneak':'talk','good|bad':'good','bad|good':'good'}")
    await J(pg, "(function(){ckStaff();return 1})()")
    ok('cas:talk_no_nails_option', await wait_ev(pg, r'ca:ask:talk\|sneak', 8000))
    ok('cas:talk_won', await wait_ev(pg, r'ca:cas:talk:won', 15000))
    ok('cas:talk_ckback', await wait_room(pg, 'ckback'))
async def c_cas_talk_lose(pg):
    await boot_ca(pg, extra=OPEN('no'))
    await to_club(pg)
    await J(pg, "window.FFF_CA_PICK={'talk|sneak':'talk','good|bad':'bad','bad|good':'bad'}")
    await J(pg, "(function(){ckStaff();return 1})()")
    ok('cas:talk_lost', await wait_ev(pg, r'ca:cas:talk:lost', 15000)); await settle(pg)
    ok('cas:still_club', await J(pg, "c2Room()") == 'club')
    await J(pg, "window.FFF_CA_PICK={'sneak':'sneak'}"); await J(pg, "(function(){ckStaff();return 1})()")
    ok('cas:talk_closed_sneak_only', await wait_ev(pg, r'ca:ask:sneak$', 8000))
    ok('cas:corridor', await wait_room(pg, 'cadoor'))
async def c_cas_sneak(pg):
    await boot_ca(pg, extra=OPEN('alone'))
    await to_club(pg); await staff(pg, {'talk|sneak': 'sneak'})
    ok('cas:sneak_corridor', await wait_room(pg, 'cadoor')); await wait_ev(pg, r'ca:cas:corridor:radio_done', 15000); await settle(pg)
    P = await J(pg, "(FFF_HPC.posts||[]).filter(function(f){return /^ca_g_/.test(f.key)&&f.s&&f.s.el&&f.s.el.isConnected}).length")
    ok('cas:posts_2_max3', P == 2, P)
    ok('cas:cams_2', await J(pg, "FFF_CA.camsEl()") == 2)
    ok('cas:marker_door', await J(pg, "c2QT().lab") == 'Back rooms')
    await settle(pg); await shot(pg, 's3_corridor')
    await J(pg, "(function(){var e=document.querySelector('.cacam');return 1})()")
    await put(pg, 450, 300); await J(pg, "c2ActC('cadoor','ca_bk_door')")
    ok('cas:through_clean', await wait_ev(pg, r'ca:cas:corridor:through:clean', 6000))
    ok('cas:sneak_ckback', await wait_room(pg, 'ckback'))
    ok('cas:sneak_no_alert', not await J(pg, "!!c2S().e.ca.alert"))
async def c_cas_spot(pg):
    await boot_ca(pg, extra=OPEN('alone'))
    await to_club(pg); await staff(pg, {'talk|sneak': 'sneak'})
    await wait_room(pg, 'cadoor'); await wait_ev(pg, r'ca:cas:corridor:radio_done', 15000); await settle(pg)
    await put(pg, 450, 520)
    await J(pg, "(function(){var f=(W.dgF||[]).filter(function(q){return q.key==='ca_g_0'})[0];FFF_HPC.spot(f,'test');return 1})()")
    t = 0
    while t < 8000 and not await J(pg, "!!W.dgFight||(window.__ctxs||[]).some(function(c){return c.ctx&&c.ctx.dgk==='ca_g_0'})"): await pg.wait_for_timeout(200); t += 200
    c = await J(pg, "JSON.stringify((window.__ctxs||[]).filter(function(c){return c.ctx&&c.ctx.dgk==='ca_g_0'}).map(function(c){return {n:c.grp.length,j:c.ctx.joinIn}})[0]||null)")
    ok('cas:spot_fight', c and c != 'null', c)
    d = c if isinstance(c, dict) else (json.loads(c) if c and c != 'null' else {})
    ok('cas:spot_max3', d and d['n'] + (d['j']['n'] if d.get('j') else 0) <= 3, d)
    ok('cas:spot_alert', await J(pg, "!!c2S().e.ca.alert"))
    await pg.wait_for_timeout(1500); await shot(pg, 's3_corridor_spotted_fight'); await drain(pg, 20); await settle(pg)
async def c_cas_cam(pg):
    await boot_ca(pg, extra=OPEN('alone'))
    await to_club(pg); await staff(pg, {'talk|sneak': 'sneak'})
    await wait_room(pg, 'cadoor'); await wait_ev(pg, r'ca:cas:corridor:radio_done', 15000); await settle(pg)
    seen = False
    for x, y in [(300, 400), (250, 650), (500, 600), (600, 420), (380, 800)]:
        await put(pg, x, y)
        for i in range(40):
            if await have(pg, r'ca:cas:cam:seen'): seen = True; break
            await pg.wait_for_timeout(250)
        if seen: break
    ok('cas:cam_sees', seen)
    await pg.wait_for_timeout(2500); await shot(pg, 's3_camera_spotted_fight'); await drain(pg, 20); await settle(pg)
async def c_ckoff(pg):
    await boot_ca(pg, extra=OPEN('alone'))
    ok('ckoff:closed', not await J(pg, "FFF_S2P6.roomOpen('ckoff')"))
    await J(pg, "c2ActC('town','j6_e_ckoff')"); await pg.wait_for_timeout(1500)
    ok('ckoff:not_entered', await J(pg, "c2Room()") != 'ckoff')
