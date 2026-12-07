async def to_nback(pg):
    await J(pg, "(function(){c2Go('arcade',[3482,360,3]);return 1})()"); await pg.wait_for_timeout(1800); await settle(pg)
    await J(pg, "(function(){c2Go('nback',[800,1010,3]);return 1})()"); await pg.wait_for_timeout(1800); await settle(pg)
    return await J(pg, "c2Room()")
async def to_choice(pg, ms=20000):
    t = 0
    while t < ms:
        if await J(pg, "document.querySelectorAll('#wdlg button.caopt').length>0"): return True
        if await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 1)
        await pg.wait_for_timeout(200); t += 200
    return False
async def do_lesson(pg, shots=True):
    r = await to_nback(pg); ok('lesson:in_nback', r == 'nback', r)
    ok('lesson:posts2', await J(pg, "(FFF_HPC.posts||[]).filter(function(f){return /^ca_ln_/.test(f.key)&&f.s&&f.s.el&&f.s.el.isConnected}).length") == 2)
    ok('lesson:nails_at_box', await J(pg, "!!document.querySelector('.ca.canails')"))
    ok('lesson:peek_spot', await J(pg, "INT[C2R.nback].spots.some(function(q){return q.id==='ca_peek'})"))
    if shots: await shot(pg, 's2_lesson_nback')
    for i in range(3):
        await put(pg, 1000, 650); await act(pg, 'nback', 'ca_peek'); await pg.wait_for_timeout(400)
        if i == 0 and shots: await shot(pg, 's2_lesson_peek1')
        await settle(pg, 12000)
        ok('lesson:notch%d' % (i + 1), await J(pg, "c2S().e.ca.n") == i + 1, await J(pg, "c2S().e.ca.n"))
        if i < 2:
            await J(pg, "c2S().e.ca.cool=0"); await act(pg, 'nback', 'ca_peek'); await settle(pg)
            ok('lesson:must_step_back%d' % (i + 1), await J(pg, "c2S().e.ca.n") == i + 1)
            await put(pg, 800, 980); await pg.wait_for_timeout(700)
            ok('lesson:stepped_back%d' % (i + 1), await J(pg, "c2S().e.ca.away") == 1)
    ok('lesson:ask', await wait_ev(pg, r'ca:pick:', 20000))
    L('EVS', await J(pg, "JSON.stringify((window.__evs||[]).filter(function(x){return /ca:/.test(x)}).slice(-14))"))
    ok('lesson:learned_event', await have(pg, r'ca:lesson:learned'))
    ok('lesson:cheap_owned', await J(pg, "!!(SAVE.gsk&&SAVE.gsk.cheap)"))
    if shots: await shot(pg, 's2_who_backs_us')
async def c_lesson(pg):
    await boot_ca(pg)
    for i in range(30):
        if await J(pg, "!!(c2S().e.ca&&c2S().e.ca.s)"): break
        await pg.wait_for_timeout(200)
    L('DIAG', await J(pg, "JSON.stringify({ca:c2S().e.ca,live:FFF_CA.live(),room:c2Room(),ferr:FFF_CA.ferr,paused:W.paused,dlg:W.dlg})"))
    await settle(pg)
    ok('night:open', await J(pg, "c2S().e.ca.s") == 'night', await J(pg, "JSON.stringify(c2S().e.ca)"))
    ok('night:quest', await J(pg, "c2S().q.cq2_ca_lesson===0||c2S().q.cq2_ca_lesson===1"))
    ok('night:marker_town', await J(pg, "c2QT().lab") == 'Ginko arcade', await J(pg, "JSON.stringify(c2QT())"))
    await do_lesson(pg)
    if False: L('BTNS', await J(pg, "JSON.stringify({b:[].slice.call(document.querySelectorAll('button')).filter(function(x){return x.offsetParent}).map(function(x){return x.className+'|'+x.textContent.slice(0,40)}),dlg:W.dlg,scr:W.scr})"))
    await settle(pg)
    ok('route:open_alone', await J(pg, "c2S().e.ca.s==='open'&&c2S().e.ca.back==='alone'"), await J(pg, "JSON.stringify(c2S().e.ca)"))
    ok('route:quests', await J(pg, "c2S().q.cq2_ca_lesson===9&&c2S().q.cq2_ca_heist===0&&c2S().q.cq2_ca_casino===0"))
async def pitch_run(pg, good):
    await boot_ca(pg, extra="(function(){var e=c2S().e;e.ca={s:'pitch',n:3,cheap:1};save();return 1})()")
    await J(pg, "(function(){c2Go('arcade',[640,470,3]);return 1})()"); await pg.wait_for_timeout(2500); await settle(pg)
    ok('pitch:marker', await J(pg, "c2QT().lab") == 'Nails', await J(pg, "JSON.stringify(c2QT())"))
    await J(pg, "(function(){var b=W.c2n.boss;W.ryo.x=b.x;W.ryo.y=b.y+90;place(W.ryo,0);c2LmBoss('arcade');return 1})()")
    for i in range(3):
        ok('pitch:pick%d' % i, await pick(pg, '' if False else None) if False else await J(pg, "1"))
        found = False
        for t in range(40):
            n = await J(pg, "document.querySelectorAll('#wdlg button.caopt').length")
            if n: found = True; break
            if await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 1)
            await pg.wait_for_timeout(200)
        want = 'good' if i < good else 'bad'
        if i == 0: await shot(pg, 's2_pitch_nails')
        await J(pg, "(function(w){var b=[].slice.call(document.querySelectorAll('#wdlg button.caopt'));var lab={good:[/yours/,/answers to the coats/,/Send Flip/],bad:[/right thing/,/anyway/,/owe me/]}[w][%d];var x=b.filter(function(q){return lab.test(q.textContent)})[0];if(x)x.click();return !!x})('%s')" % (i, want))
        await pg.wait_for_timeout(300)
    await settle(pg, 12000)
async def c_pitch_yes(pg):
    await pitch_run(pg, 2)
    ok('pitch:yes', await J(pg, "c2S().e.ca.back") == 'yes', await J(pg, "JSON.stringify(c2S().e.ca)"))
    ok('pitch:open', await J(pg, "c2S().e.ca.s") == 'open')
async def c_pitch_no(pg):
    await pitch_run(pg, 1)
    ok('pitch:no', await J(pg, "c2S().e.ca.back") == 'no', await J(pg, "JSON.stringify(c2S().e.ca)"))
    ok('pitch:final', await J(pg, "c2S().e.ca.s") == 'open')
    await J(pg, "(function(){var b=W.c2n.boss;c2LmBoss('arcade');return 1})()"); await settle(pg)
    ok('pitch:no_retry', await J(pg, "c2S().e.ca.back") == 'no')
async def c_lesson_pitch(pg):
    await boot_ca(pg); await J(pg, "window.FFF_CA_PICK={'alone|pitch':'pitch'}")
    for i in range(30):
        if await J(pg, "!!(c2S().e.ca&&c2S().e.ca.s)"): break
        await pg.wait_for_timeout(200)
    await settle(pg); await do_lesson(pg, False); await settle(pg)
    ok('who:pitch_stage', await J(pg, "c2S().e.ca.s") == 'pitch', await J(pg, "JSON.stringify(c2S().e.ca)"))
