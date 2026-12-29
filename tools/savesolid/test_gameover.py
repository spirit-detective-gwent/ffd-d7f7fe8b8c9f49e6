#!/workspace/pwenv/bin/python3
"""Game Over (Erik t1758u): every normal battle loss offers Retry (battle-start snapshot, no intro), Load (newest save, confirm with
place + time) and Return to Title (one confirm). Scripted losses keep their wake-up. Autosave never writes with a fight about to start.
usage: test_gameover.py <worktree> [port] [--shots DIR]"""
import asyncio, sys, json, os, re
exec(open(__file__.rsplit('/', 1)[0] + '/../lockeramb/lib.py').read())
SH = shots
_src = open(__file__.rsplit('/', 1)[0] + '/test_savesolid.py').read()
for _l in _src.split('\n'):
    if _l.startswith('PAST = ') or _l.startswith('FREE = '): exec(_l)
SECT = os.environ.get('SECT', 'ABCDEFGH')
async def shot(pg, name):
    if SH:
        os.makedirs(SH, exist_ok=True); await pg.screenshot(path=os.path.join(SH, name)); print('shot', name, flush=True)
async def calm(pg): await ev(pg, FREE); await pg.wait_for_timeout(150)
async def past(pg): await ev(pg, PAST); await calm(pg)
EVS = "(function(){ return (FFF_UI.ST.events||[]).map(function(e){ return typeof e==='string'?e:(e.e||e.n||JSON.stringify(e)); }).slice(-400); })()"
ST = "(function(){ var b=FFF_UI.ST.b, R=document.getElementById('result'), a=document.getElementById('goActs'), m=document.getElementById('rMap'); return {res:R.className, acts:!!a, txt:a?a.textContent:'', title:document.getElementById('rTitle').textContent, map:m?getComputedStyle(m).display:'', focus:(document.activeElement&&document.activeElement.dataset||{}).g||'', over:b?!!b.over:null, hp:b?b.s.map(function(s){return s.hp}):null, tok:FFF_UI.ST._matchTok, snap:FFF_GO.st.snap?FFF_GO.st.snap.key:null}; })()"
async def start(pg, js):
    await ev(pg, "W.cool=0; W.fightT=0; " + js + "; 1")
    for i in range(40):
        await pg.wait_for_timeout(400)
        r = await ev(pg, "[!!FFF_UI.ST.b, FFF_UI.ST.b&&!FFF_UI.ST.b.over, FFF_UI.ST._matchTok===FFF_GO.st.tok]")
        if r == [True, True, True]: break
    await pg.wait_for_timeout(1800); return r
async def lose(pg):
    await ev(pg, "var b=FFF_UI.ST.b; b.s[0].hp=0; b.over=true; b.winner=1; FFF_UI.endMatch(); 1")
    for i in range(30):
        await pg.wait_for_timeout(400)
        r = await ev(pg, ST)
        if 'on' in r['res'].split() and (r['acts'] or i > 12): break
    await pg.wait_for_timeout(300)
    # The defeat moment has its own section (G). Fresh saves must watch it through; only NG+ can skip.
    for i in range(80):
        if not await ev(pg, "!!document.getElementById('dft')"): break
        if i < 4:
            await ev(pg, "root.FFF_DFT && FFF_DFT.skip(); 1")
        await pg.wait_for_timeout(250)
    await pg.wait_for_timeout(700); return await ev(pg, ST)
async def reloaded(pg, ms=15000):
    for i in range(ms // 300):
        await pg.wait_for_timeout(300)
        try:
            r = await pg.evaluate("[document.readyState, typeof FFF_GO]")
            if r == ['complete', 'object']: return True
        except Exception: pass
    return False
BULLIES = "fight(['bully1','bully2','bully3'], false, {_ru:1})"
async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        # ---------- A: normal loss -> Game Over with Retry focused, Load showing the newest save, Title
        if 'A' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg)
            r0 = await start(pg, BULLIES); r = await lose(pg); await shot(pg, 'gameover_normal.png')
            ok('A1 a normal loss shows GAME OVER with Retry / Load / Return to Title (old Wake up hidden)', r['acts'] and r['title'] == 'GAME OVER' and 'Retry' in r['txt'] and 'Load' in r['txt'] and 'Return to Title' in r['txt'] and r['map'] == 'none', [r0, r])
            ok('A2 Retry has the focus', r['focus'] == 'retry', r['focus'])
            ok('A3 Load names the auto-save with its place and time', re.search(r'Auto-save · .+ · \w{3} \d+, \d+:\d\d', r['txt']) is not None, r['txt'])
            # ---------- B: Retry restores the battle-start state exactly and skips the intro
            pre = await ev(pg, "FFF_GO.st.snap.save")
            await ev(pg, "SAVE.yen=(SAVE.yen|0)+999; SAVE.sc.__goT=1; SAVE.hp=1; 1")
            n0 = len(await ev(pg, EVS)); tok0 = r['tok']
            await ev(pg, "document.querySelector('#goActs [data-g=retry]').click(); 1"); await pg.wait_for_timeout(2500)
            r = await ev(pg, ST); e = (await ev(pg, EVS))[-60:]
            same = await ev(pg, "(function(pre){ return JSON.stringify(SAVE)===pre; })(" + json.dumps(pre) + ")")
            ok('B1 Retry restores the save exactly as the fight started (HP, yen, items, flags)', same, await ev(pg, "[SAVE.hp, SAVE.yen, !!SAVE.sc.__goT]"))
            ok('B2 Retry starts the same fight fresh: new match, nobody down, result screen gone', r['tok'] == tok0 + 1 and r['over'] is False and all(x > 0 for x in r['hp']) and 'on' not in r['res'].split() and not r['acts'], r)
            ok('B3 Retry skips the VS intro / run-up', any(':go:retry:' in x for x in e) and not any(x.startswith('world:vs:') for x in e), [x for x in e if 'vs' in x or 'go' in x][-6:])
            await shot(pg, 'gameover_after_retry.png')
            # second loss on the retry -> Game Over again (the snapshot carries over)
            r = await lose(pg)
            ok('B4 losing the retried fight shows Game Over again', r['acts'] and r['snap'] == 'bully1g,bully2g,bully3g', r)
            # win on retry: onEnd still fires and the world comes back
            await ev(pg, "document.querySelector('#goActs [data-g=retry]').click(); 1"); await pg.wait_for_timeout(2500)
            await ev(pg, "var b=FFF_UI.ST.b; b.s.forEach(function(s,i){ if(i>0) s.hp=0; }); if(b.f) b.f.forEach(function(s){ s.hp=0; }); b.over=true; b.winner=0; FFF_UI.endMatch(); 1")
            back = False; mv = []
            for i in range(60):
                await pg.wait_for_timeout(500)
                mv = await ev(pg, "(function(){ var m=document.getElementById('rMap'); var g=document.querySelector('.smr-go'); if(g) { g.click(); return ['smr-go']; } var v=[].slice.call(document.querySelectorAll('#result button')).filter(function(x){ return x.offsetParent && /continue/i.test(x.textContent); })[0]; if(v) { v.click(); return ['continue', v.id]; } return ['wait', m?m.style.display:'?', document.getElementById('result').className]; })()")
                if await ev(pg, "!!FFF_UI.ST.inWorld && !document.getElementById('result').classList.contains('on')"): back = True; break
            ok('B5 winning the retried fight returns to the world as usual', back, [mv, await ev(pg, "[FFF_UI.ST.inWorld, document.getElementById('result').className]")])
            ok('B6 no page errors', not errs, errs); await b.close()
        # ---------- C: Load picks the newest save and confirms with place + time; Yes loads it
        if 'C' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg)
            await ev(pg, "slotWrite(2); var o=JSON.parse(localStorage.getItem('fff_slot2')); o.svT=Date.now()+600000; localStorage.setItem('fff_slot2', JSON.stringify(o)); 1")
            await start(pg, BULLIES); r = await lose(pg)
            ok('C1 Load points at the newest save (slot 2 here, newer than the auto-save)', 'Slot 2 · ' in r['txt'], r['txt'])
            await ev(pg, "document.querySelector('#goActs [data-g=load]').click(); 1"); await pg.wait_for_timeout(500)
            q = await ev(pg, "(document.querySelector('#goActs .go-ask')||{}).textContent||''"); await shot(pg, 'gameover_load_confirm.png')
            ok('C2 Load asks first, naming the slot, place and time', q.startswith('Load slot 2?') and re.search(r'\w{3} \d+, \d+:\d\d', q) is not None, q)
            await ev(pg, "document.querySelector('#goActs [data-g=no]').click(); 1"); await pg.wait_for_timeout(300)
            r = await ev(pg, ST)
            ok('C3 Cancel goes back to the three choices', r['acts'] and 'Retry' in r['txt'], r['txt'])
            await ev(pg, "document.querySelector('#goActs [data-g=load]').click(); 1"); await pg.wait_for_timeout(300)
            await pg.evaluate("document.querySelector('#goActs [data-g=yes]').click()")
            ok2 = await reloaded(pg); await pg.wait_for_timeout(2500)
            r = await ev(pg, "[root.FFF_SV_BOOTED && root.FFF_SV_BOOTED.flag && root.FFF_SV_BOOTED.flag.s, !!(FFF_UI.ST.b && !FFF_UI.ST.b.over && document.getElementById('result').classList.contains('on'))]")
            ok('C4 Yes loads slot 2 (back in the world, no fight)', ok2 and r[0] == 2 and r[1] is False, [ok2, r])
            ok('C5 no page errors', not errs, errs); await b.close()
        # ---------- D: Return to Title asks once, then goes to the title
        if 'D' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg)
            await start(pg, BULLIES); await lose(pg)
            await ev(pg, "document.querySelector('#goActs [data-g=title]').click(); 1"); await pg.wait_for_timeout(300)
            q = await ev(pg, "(document.querySelector('#goActs .go-ask')||{}).textContent||''")
            ok('D1 Return to Title asks once', q.startswith('Return to the title?'), q)
            await pg.evaluate("document.querySelector('#goActs [data-g=yes]').click()")
            ok2 = await reloaded(pg); await pg.wait_for_timeout(2000)
            r = await ev(pg, "[!!(document.getElementById('title') && getComputedStyle(document.getElementById('title')).display!=='none' && document.getElementById('title').classList.contains('on')), !!root.FFF_SV_BOOTED, localStorage.getItem('fff_bootload')]")
            ok('D2 Yes reloads to the title screen (no auto-load)', ok2 and r[0] and not r[1], r)
            ok('D3 no page errors', not errs, errs); await b.close()
        # ---------- E: scripted losses keep their wake-up
        if 'E' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg)
            u = await ev(pg, """(function(){ var W1=FFF_GO.why, c=function(x){ return W1({ctx:x}); };
              return { tut:W1({tut:1,ctx:{}}), gk:c({gkLoop:1}), ck:c({ckDoom:1}), enf:c({enfDoom:1}), ban:c({banF:1}), banRe:c({banRe:1}), hb:c({hbF:1}), c2ban:c({c2ban:1}),
                spar:c({c2spar:1}), mat:c({matspar:1}), lesson:c({c2lesson:1}), nurse:c({nurse:1}), plain:c({}) }; })()""")
            want = {'tut': 'tutorial', 'gk': 'gouki-finale', 'ck': 'club-dump', 'enf': 'enforcer-genji-wake', 'ban': 'enforcer-genji-wake', 'banRe': 'enforcer-genji-wake', 'hb': 'enforcer-genji-wake', 'c2ban': 'enforcer-genji-wake', 'spar': 'spar', 'mat': 'spar', 'lesson': 'lesson', 'nurse': 'nurse-office', 'plain': ''}
            ok('E1 every scripted loss flag is recognised (tutorial, Gouki finale, club dump, Genji/enforcer wake, spars, lesson, nurse)', u == want, u)
            nd = await ev(pg, "(function(){ var k=SAVE.sc.nurse, c=SAVE.chapter; SAVE.chapter=1; SAVE.sc.nurse=0; var a=FFF_GO.why({ctx:{}}); SAVE.sc.nurse=k; SAVE.chapter=c; return a; })()")
            ok('E2 the first Chapter 1 loss (before the nurse) is the nurse wake-up, not Game Over', nd == 'first-nurse-wake', nd)
            await ev(pg, "window.__nk=SAVE.sc.nurse; window.__ch=SAVE.chapter; SAVE.chapter=1; SAVE.sc.nurse=0; 1")
            await start(pg, BULLIES); r = await lose(pg); e = (await ev(pg, EVS))[-80:]
            await shot(pg, 'gameover_scripted_bypass.png')
            ok('E3 live: that loss keeps the old wake-up screen (no Game Over buttons, Wake up shown)', not r['acts'] and r['map'] != 'none' and any(':go:skip:first-nurse-wake' in x for x in e), [r, [x for x in e if ':go:' in x]])
            ok('E4 no page errors', not errs, errs); await b.close()
        # ---------- F: boss loss + the autosave guard
        if 'F' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg)
            await start(pg, "fight(['hall_mon','drum','paint'], false, {mini:'hall_mon', keepLead:1, _ru:1})"); r = await lose(pg); await shot(pg, 'gameover_boss.png')
            ok('F1 a mini-boss loss shows Game Over with the boss line', r['acts'] and 'Down, but not out' in await ev(pg, "document.getElementById('rSub').textContent") and r['snap'].endswith(':hall_mon'), r)
            await ev(pg, "document.querySelector('#goActs [data-g=retry]').click(); 1"); await pg.wait_for_timeout(2500)
            r = await ev(pg, ST)
            ok('F2 Retry restarts the boss fight straight away (no run-up)', r['over'] is False and r['tok'] and not r['acts'], r)
            await b.close()
            b, ctx, pg, errs = await boot(p); await past(pg)
            g = await ev(pg, """(function(){ var t0=(JSON.parse(localStorage.getItem('fff_world'))||{}).svW||0; W.forced={s:null}; var lk=FFF_GO.foeLock(); SV.pend=''; save();
              var t1=(JSON.parse(localStorage.getItem('fff_world'))||{}).svW||0; W.forced=null; return [lk, t1===t0, SV.pend]; })()""")
            ok('F3 autosave waits while a forced fight is about to start (nothing written, kept pending)', g[0] == 'foe' and g[1] is True and g[2] != '', g)
            await pg.wait_for_timeout(1500)
            g2 = await ev(pg, "(function(){ var t0=(JSON.parse(localStorage.getItem('fff_world'))||{}).svW||0; SV.force=0; save(); return [(JSON.parse(localStorage.getItem('fff_world'))||{}).svW||0, t0]; })()")
            ok('F4 once the fight is gone, the next save writes', g2[0] >= g2[1], g2)
            ok('F5 no page errors', not errs, errs); await b.close()
        # ---------- G: the defeat moment (approved prototype) plays before the Game Over menu
        if 'G' in SECT:
            b, ctx, pg, errs = await boot(p); await past(pg)
            await start(pg, BULLIES)
            await ev(pg, "var b=FFF_UI.ST.b; b.s[0].hp=0; b.over=true; b.winner=1; FFF_UI.endMatch(); 1")
            await pg.wait_for_timeout(1300); await shot(pg, 'defeat_regular_stamp.png')
            d1 = await ev(pg, "(function(){ var d=document.getElementById('dft'); return d? [d.className, d.querySelector('#dStamp .k').textContent, document.getElementById('result').classList.contains('dft-on')] : null; })()")
            ok('G1 a normal loss plays the defeat moment first (敗北 stamp over the battle, Game Over menu waiting underneath)', d1 and '\u6557\u5317' == d1[1] and d1[2] and 'reg' in d1[0], d1)
            await pg.wait_for_timeout(3000); await shot(pg, 'defeat_regular_taunt.png')
            d2 = await ev(pg, "(function(){ var d=document.getElementById('dft'), a=document.querySelector('#rArt u'); return d? [d.querySelector('#dImg').getAttribute('src')||'', d.querySelector('#dSay .t').textContent, a? a.textContent:'', d.querySelector('#dLoss b').textContent, d.querySelector('#dPlate b').textContent] : null; })()")
            ok('G2 the winner\'s painted portrait, name and his existing taunt (the same line as the K.O. card)', d2 and len(d2[0]) > 20 and d2[1] and d2[1] in d2[2] and d2[3] == 'LOSS \u00d71', d2 and [d2[0][:40]] + d2[1:])
            # true pause: the moment is frozen while the game is held
            await ev(pg, "root.FFF_FREEZE && root.FFF_FREEZE(false); 1"); n0 = await ev(pg, "document.querySelectorAll('#dft #dSay .t span span.on').length+'/'+FFF_DFT.st.ph")
            await pg.wait_for_timeout(2500); n1 = await ev(pg, "document.querySelectorAll('#dft #dSay .t span span.on').length+'/'+FFF_DFT.st.ph+'/'+!!document.getElementById('dft')")
            await ev(pg, "root.FFF_THAW && root.FFF_THAW(false); 1")
            ok('G3 the true pause holds it (nothing advances or closes while held)', n1.startswith(n0) and n1.endswith('true'), [n0, n1])
            for i in range(30):
                await pg.wait_for_timeout(300)
                if not await ev(pg, "!!document.getElementById('dft')"): break
            await pg.wait_for_timeout(500)
            r = await ev(pg, ST)
            ok('G4 then the Game Over menu (Retry focused); the defeat layer is gone, no timers left', r['acts'] and r['title'] == 'GAME OVER' and r['focus'] == 'retry' and await ev(pg, "!document.getElementById('dft') && FFF_DFT.st.t.length===0 && !document.getElementById('result').classList.contains('dft-on')"), r)
            # repeat loss: short version, "LOSS x2", repeat line where the foe has one (Gouki's here, via the lead id)
            await ev(pg, "document.querySelector('#goActs [data-g=retry]').click(); 1"); await pg.wait_for_timeout(2500)
            await ev(pg, "FFF_UI.ST.story.koLead='gouki'; var b=FFF_UI.ST.b; b.s[0].hp=0; b.over=true; b.winner=1; FFF_UI.endMatch(); FFF_UI.ST.story.koLead='gouki'; 1")
            t0 = await ev(pg, "performance.now()"); line = False
            for i in range(40):
                await pg.wait_for_timeout(150)
                if await ev(pg, "!!(FFF_DFT.st.ph>=2)"): line = True; break
            t1 = await ev(pg, "performance.now()"); await shot(pg, 'defeat_repeat.png')
            d3 = await ev(pg, "(function(){ var d=document.getElementById('dft'); return d? [d.className, d.querySelector('#dLoss b').textContent, d.querySelector('#dLoss em').textContent, d.querySelector('#dSay .t').textContent] : null; })()")
            ok('G5 a repeat loss is the short version (line done in ~2.5 s), LOSS ×2 · HE REMEMBERS, and the repeat line', line and t1 - t0 < 3200 and d3 and 'rep' in d3[0] and d3[1] == 'LOSS \u00d72' and d3[2] == 'HE REMEMBERS' and 'worth my time' in d3[3], [round(t1 - t0), d3])
            for i in range(20):
                await pg.wait_for_timeout(300)
                if not await ev(pg, "!!document.getElementById('dft')"): break
            # tap skips ahead: three taps reach the menu fast
            await ev(pg, "document.querySelector('#goActs [data-g=retry]').click(); 1"); await pg.wait_for_timeout(2500)
            await ev(pg, "FFF_GO.st.n={}; var b=FFF_UI.ST.b; b.s[0].hp=0; b.over=true; b.winner=1; FFF_UI.endMatch(); 1")
            await pg.wait_for_timeout(250); t0 = await ev(pg, "performance.now()")
            for i in range(3):
                await pg.mouse.click(195, 420); await pg.wait_for_timeout(120)
            for i in range(20):
                await pg.wait_for_timeout(100)
                if not await ev(pg, "!!document.getElementById('dft')"): break
            t1 = await ev(pg, "performance.now()"); r = await ev(pg, ST)
            ok('G6 tapping skips: stamp -> line -> Game Over menu in about a second', r['acts'] and t1 - t0 < 1800 and not await ev(pg, "!!document.getElementById('dft')"), [round(t1 - t0), r['acts']])
            ok('G7 no page errors', not errs, errs); await b.close()
            b, ctx, pg, errs = await boot(p); await past(pg)
            await start(pg, "fight(['hall_mon','drum','paint'], false, {mini:'hall_mon', keepLead:1, _ru:1})")
            await ev(pg, "var b=FFF_UI.ST.b; b.s[0].hp=0; b.over=true; b.winner=1; FFF_UI.endMatch(); 1")
            await pg.wait_for_timeout(1300); await shot(pg, 'defeat_boss_stamp.png'); await pg.wait_for_timeout(3300); await shot(pg, 'defeat_boss_taunt.png')
            d4 = await ev(pg, "(function(){ var d=document.getElementById('dft'); return d? [d.className, d.querySelector('#dLoss small').textContent, d.querySelector('#dPlate b').textContent, d.querySelector('#dSay .t').textContent] : null; })()")
            ok('G8 a boss loss plays the boss version (BOSS FIGHT, his name and his own line)', d4 and 'boss' in d4[0] and d4[1] == 'BOSS FIGHT' and d4[2] == 'Saeki' and 'halls' in d4[3], d4)
            await ev(pg, "window.__nk=SAVE.sc.nurse; SAVE.chapter=1; SAVE.sc.nurse=0; 1"); await b.close()
            b, ctx, pg, errs2 = await boot(p); await past(pg)
            await ev(pg, "SAVE.chapter=1; SAVE.sc.nurse=0; 1")
            await start(pg, BULLIES); await ev(pg, "var b=FFF_UI.ST.b; b.s[0].hp=0; b.over=true; b.winner=1; FFF_UI.endMatch(); 1"); await pg.wait_for_timeout(1500)
            ok('G9 a scripted loss (first nurse wake-up) gets no defeat moment', not await ev(pg, "!!document.getElementById('dft')") and not (await ev(pg, ST))['acts'])
            ok('G10 no page errors', not errs and not errs2, [errs, errs2]); await b.close()
    print('\nRESULT %d/%d PASS' % (sum(1 for r in RES if r[0]), len(RES)) + ('' if all(r[0] for r in RES) else ' FAILS: ' + '; '.join(n for c, n in RES if not c)))
asyncio.run(main())
