#!/workspace/pwenv/bin/python3
"""Coin Laundry (v6568-laundry): unlock gate, Genji's parting line, Rei inside, baskets (1 at unlock, +1 per 2 streets, cap 3),
save/load, laundry shift + pocket fold pay bounds, no yankii stock, no street mention in Rei's lines, ambience only in the room.
usage: test_laundry.py [--shots DIR]   (FFD_INDEX=... for another index.html)
"""
import asyncio, os, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h

ROOT = Path(os.environ.get('FFD_INDEX', str(Path(__file__).resolve().parents[2] / 'index.html'))).resolve()
SHOTS = sys.argv[sys.argv.index('--shots') + 1] if '--shots' in sys.argv else None
R = []
BAD = re.compile(r'street|corner|takeover|take over|turf|territor|taken|crew', re.I)

def chk(name, ok, info=''):
    R.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(info)[:500]), flush=True)

def static():
    src = ROOT.read_text(encoding='utf-8')
    chk('laundry module spliced once', src.count('/* LAUNDRY_BEGIN') == 1 and src.count('/* LAUNDRY_END */') == 1)
    chk('module sits after C2BG_END, inside the world closure', src.index('/* C2BG_END */') < src.index('/* LAUNDRY_BEGIN') < src.index('root.WORLD_API = {'))
    chk("Genji's parting line follows Ryo/Aoi's street talk in c2lReport",
        'scene(null, c2lStreetTalk().concat(lnP), function () { try { if (lnP.length && window.FFF_LN) FFF_LN.afterParting(); } catch (eLn) {} c2lOpenSplit();' in src)
    chk('parting line text', "if you two need a little extra money while you\\u2019re searching, the coin laundry next door\\u2019s always looking for help." in src)
    m = re.search(r"SHOPS\.yk_west\s*=\s*\{([^}]+)\}", src); blk = m.group(1) if m else ''
    chk('yk_west: Rei, no street spot, no stock, talk-only', "who: 'npc_stall'" in blk and 'at: null' in blk and 'items: []' in blk and 'talkOnly: 1' in blk, blk[:300])
    chk('no SHOPS item sells of_yankii*', not re.search(r"id:\s*'of_yankii", src))
    chk('no "Rei is at her stall" toast', "Rei is at her stall" not in src)
    chk('no new setInterval in the module', 'setInterval' not in src[src.index('/* LAUNDRY_BEGIN'):src.index('/* LAUNDRY_END */')])
    # laundry building is next door to the gym on the town map (Gym Lane frontage)
    gm = re.search(r'\{"id":"gym","r":\[(\d+),(\d+),(\d+),(\d+)\]', src); lm = re.search(r'\{"id":"laundry","r":\[(\d+),(\d+),(\d+),(\d+)\]', src)
    chk('"next door" is accurate: laundry shares the gym\'s east wall', gm and lm and int(gm.group(3)) == int(lm.group(1)) and gm.group(4) == lm.group(4), (gm and gm.groups(), lm and lm.groups()))

ADV = """()=>{var d=document.getElementById('wdlg'); if(!d) return 0; var b=[...d.querySelectorAll('button')].filter(e=>/^(Next|OK|Skip|Continue)/.test((e.textContent||'').trim())&&e.offsetParent!==null); if(b.length){b[0].click();return 2} d.click(); return 1}"""
DLG = """(function(){var d=document.getElementById('wdlg'); var t=((d&&d.innerText)||'').replace(/\\u2060/g,''); return {on: !!(d&&/\\bon\\b/.test(d.className)), t:t, dlg:!!W.dlg}})()"""

async def say_until(g, pat, n=80, shot=None):
    """advance dialogue until its text matches pat; returns the text or None"""
    rx = re.compile(pat, re.I)
    for i in range(n):
        d = await g.ev(DLG)
        if d and rx.search(d.get('t') or ''):
            # let the typewriter finish before a still
            for _ in range(10):
                await g.wait(150); d2 = await g.ev(DLG)
                if d2 and len(d2.get('t') or '') >= len(d.get('t') or ''): d = d2
            if shot and SHOTS: await g.shot(shot, hush=False)
            return d.get('t')
        await g.pg.evaluate(ADV); await g.wait(260)
    return None

async def drain(g, n=40):
    for i in range(n):
        d = await g.ev("(function(){return !!W.dlg || !!(document.getElementById('wdlg')&&/\\bon\\b/.test(document.getElementById('wdlg').className))})()")
        if not d: return i
        await g.pg.evaluate(ADV); await g.wait(220)
    return n

ZERO = """(function(){var st=c2S(),e=st.e; delete e.ln; st.q.cq2_nq_west=0; st.q.cq2_nq_cold=0; st.q.cq2_nq_paint=0; st.q.cq2_nq_door=0; e.n13corner=0; e.nq=e.nq||{}; e.nq.won={}; save(); return FFF_LN.streets()})()"""
STREETS = ["st.q.cq2_nq_west=9", "st.q.cq2_nq_cold=9", "st.q.cq2_nq_paint=9", "st.q.cq2_nq_door=9", "e.n13corner=1", "e.nq.won.x3=1"]

BOT = """(function(sloppy){var R=FFF_LN.run,S=R.S,n=0;
  while(!S.over && n<3000){ n++;
    if(S.pick){ var o=S.pick.o; R.choose(sloppy?(S.pick.step===0?(o.soap+1)%3:(o.cyc+1)%3):(S.pick.step===0?o.soap:o.cyc)); continue; }
    if(S.sortO){ var it=S.sortO.items[S.sortI]; if(it){ R.flick(sloppy?(it.red?'L':(it.white?'R':'L')):(it.white?'L':'R')); continue; } }
    var acted=false;
    for(var i=0;i<3;i++){ var w=S.wash[i]; if(w&&w.t>=R.WASH&&(!S.dry[0]||!S.dry[1])){ R.washer(i); acted=true; } }
    for(var i2=0;i2<3;i2++){ if(!S.wash[i2]&&S.ready.length&&!S.pick){ R.washer(i2); acted=true; break; } }
    for(var d=0;d<2;d++){ var q=S.dry[d]; if(q&&(sloppy?q.k>=0.3:q.k>=R.GW[0]+0.02)){ R.dryer(d); acted=true; } }
    if(S.foldO){ if(S.foldO.stage==='fold'&&S.pat.length){ R.swipe(sloppy?'D':S.pat[S.foldA]); acted=true; } else if(S.foldO.stage==='bag'){ R.bag(); acted=true; } else if(S.foldO.stage==='ring'){ R.ring(); acted=true; } }
    if(!acted) R.warp(0.1);
  }
  var r=S.res; return r?{pay:r.pay,done:r.done,total:r.total,tips:r.tips,left:r.left,pink:r.pink,shrunk:r.shrunk,t:Math.round(S.t)}:{err:'noend',t:S.t};
})(__SLOPPY__)"""

async def live():
    async with h.Game(path='balanced', out=SHOTS or '/tmp/ln_test') as g:
        await g.boot()
        info = await g.ev("(function(){return {ln: !!window.FFF_LN, L: FFF_LN && FFF_LN.LINES}})()")
        chk('FFF_LN booted', info and info.get('ln'), info)
        L = (info or {}).get('L') or {}
        rei_lines = [t for t in [*(x[1] for x in L.get('intro', []) if x[0] == 'npc_stall'), *L.get('after', []), L.get('bad', ''), L.get('pocket', ''), L.get('pocketDone', ''), L.get('pocketPaid', '')] if t]
        chk('Rei has intro + 5 rotating lines', len(rei_lines) >= 9, len(rei_lines))
        chk('Rei never mentions streets / corners / takeovers', not any(BAD.search(t) for t in rei_lines), [t for t in rei_lines if BAD.search(t)])
        chk("Rei's intro: orders pile up while you're busy, shelf holds three, turns away more",
            any('pile up' in t for t in rei_lines) and any('holds three' in t and 'turn' in t for t in rei_lines))

        # ---------- gate: closed before Genji's line ----------
        z = await g.ev(ZERO)
        await g.go('town', 1430, 2660)
        gate = await g.ev("""(function(){ var t=c2Tags('town',INT.c2_town).filter(function(q){return /:ln_e_door$/.test(q.key)})[0];
          var r0=c2Room(); c2ActC('town','ln_e_door'); return {open:FFF_LN.isOpen(), lab:t&&t.lab, R:t&&t.R, room0:r0,
            reiTown: document.querySelectorAll('#world [data-who=npc_stall]').length, door: (document.getElementById('lnDoor')||{}).dataset}})()""")
        await g.wait(400)
        txt = await say_until(g, r'Shutter|Closed sign', 12)
        await g.wait(300)
        chk('before unlock: door tag says Closed, tapping it keeps you outside', gate and not gate.get('open') and gate.get('lab') == 'Closed' and txt and (await g.ev("c2Room()")) == 'town', (gate, txt))
        chk('door tag hit radius >= 44', gate and (gate.get('R') or 0) >= 44, gate)
        chk('closed placard on the door', gate and (gate.get('door') or {}).get('k') == 'shut', gate)
        chk('Rei is not on the street (no npc_stall sprite in town)', gate and gate.get('reiTown') == 0, gate)
        if SHOTS:
            await drain(g); await g.go('town', 1430, 2700); await g.shot('01_exterior_closed')
        await drain(g)
        sp = await g.ev("(function(){c2S().e.vend_x2st=1; c2Pop(); return {spawned: !!(W.c2shop&&W.c2shop.yk_west), rei: document.querySelectorAll('#world [data-who=npc_stall]').length}})()")
        chk('even after Hold the West Street, c2PopC spawns no Rei outside', sp and not sp.get('spawned') and sp.get('rei') == 0, sp)

        # ---------- Genji: full Four Corners report path, parting line as they leave ----------
        await g.ev("""(function(){var st=c2S(),e=st.e; e.c2lMap=0; e.c2sRep=0; e.informant=1; e.genji=1; e.herbBrief=1; e.lossArc=0; e.c2loss=0;
           st.q.cq2_scout=0; st.qa='cq2_scout'; delete st.q.cq2_word; delete st.q.cq2_locks; save(); return 1})()""")
        await g.go('gym', 640, 600)
        await g.ev("(function(){try{c2Genji()}catch(e){return String(e)}return 1})()")
        street = await say_until(g, r'ask around|check out the gangs|knock on Tetsu|Four names', 140)
        part = await say_until(g, r'coin laundry next door', 40, shot='02_genji_parting')
        chk("Genji's Four Corners talk still plays (Ryo/Aoi street talk)", bool(street), street)
        chk("Genji's parting line plays after it", bool(part) and 'extra money' in (part or ''), part)
        await drain(g, 30); await g.wait(500)
        st = await g.ev("(function(){var st=c2S();return {open:FFF_LN.isOpen(), b:FFF_LN.baskets(), map: st.e.c2lMap, locks: st.q.cq2_locks, word: st.q.cq2_word}})()")
        chk('after the line: laundry open with 1 basket, Four Corners opened as before', st and st.get('open') and st.get('b') == 1 and st.get('map') and st.get('locks') is not None, st)

        # ---------- Genji late line for saves already past the map talk ----------
        await g.ev("(function(){delete c2S().e.ln; save(); return 1})()")
        await g.ev("(function(){try{c2Genji()}catch(e){return String(e)}return 1})()")
        late = await say_until(g, r'coin laundry next door', 10)
        await drain(g); await g.wait(300)
        chk('save already past the talk: Genji says it once, laundry opens', bool(late) and (await g.ev("FFF_LN.isOpen()")), late)
        again = await g.ev("(function(){var c=0; var s0=window.scene; try{c2Genji()}catch(e){} var d=document.getElementById('wdlg'); return ((d&&d.innerText)||'')})()")
        await g.wait(500); again2 = (await g.ev(DLG)).get('t')
        chk('the late line does not repeat', 'coin laundry next door' not in (again2 or ''), again2)
        await drain(g)

        # ---------- baskets: 1 at unlock, +1 per 2 streets after, cap 3 ----------
        z = await g.ev(ZERO)
        chk('streets reset to 0 for the accrual test', z == 0, z)
        await g.ev("FFF_LN.unlock('test')")
        seq = []
        for k, flag in enumerate(STREETS):
            seq.append(await g.ev("(function(){var st=c2S(),e=st.e; " + flag + "; return [FFF_LN.streets(), FFF_LN.sync()]})()"))
        chk('baskets 1 -> 1,2,2,3,3,3 over six streets (+1 per 2, cap 3)', [s[1] for s in seq] == [1, 2, 2, 3, 3, 3], seq)
        chk('streets count 1..6', [s[0] for s in seq] == [1, 2, 3, 4, 5, 6], seq)
        capt = await g.ev("(function(){var L=c2S().e.ln; L.b=3; L.s0=0; L.m=0; FFF_LN.sync(); return [L.b, L.m]})()")
        chk('cap holds at 3 even with milestones owed (extra turned away)', capt and capt[0] == 3, capt)

        # ---------- Rei inside ----------
        await g.go('laundry', 1024, 470)
        rin = await g.ev("""(function(){var t=c2Tags('laundry',INT.c2_nq_laundry).filter(function(q){return /:ln_rei$/.test(q.key)})[0], r=W.c2n&&W.c2n.ln_rei, c=document.getElementById('lnCounter');
          return {room:c2Room(), rei: r?[r.x,r.y]:null, who: r&&r.el.dataset.who, tag: t?{lab:t.lab,R:t.R,ay:t.ay}:null, counter: c&&c.dataset.n, cz: c&&+c.style.zIndex, rz: r&&+r.el.style.zIndex, amb: FFF_LN.amb()}})()""")
        chk('Rei (npc_stall) inside, behind the counter', rin and rin.get('room') == 'laundry' and rin.get('who') == 'npc_stall' and rin.get('rei') == [1046, 322], rin)
        chk('counter front draws over Rei (she stands behind it)', rin and rin.get('cz') and rin.get('rz') is not None and rin['cz'] > rin['rz'], rin)
        chk('Talk tag on Rei, R >= 44', rin and (rin.get('tag') or {}).get('lab') == 'Talk' and rin['tag']['R'] >= 44, rin)
        chk('three baskets visible on the counter', rin and rin.get('counter') == '3', rin)
        chk('washer hum loop on while in the room', rin and rin.get('amb') is True or (await g.ev("!(window.AUDIO&&AUDIO.st&&AUDIO.st.ctx)")), rin)
        if SHOTS:
            await g.go('laundry', 760, 640); await g.shot('03_interior_baskets')
        # first talk: intro then offer
        await g.ev("(function(){c2S().e.ln.met=0; c2ActC('laundry','ln_rei'); return 1})()")
        intro = await say_until(g, r'pile up', 12)
        chk("first talk: Rei explains orders pile up", bool(intro), intro)
        off = None
        for _ in range(16):
            off = await g.ev("(function(){var d=document.getElementById('wdlg');var b=d?[...d.querySelectorAll('button')].map(function(x){return x.textContent.trim()}):[];return {b:b,t:(d&&d.innerText)||''}})()")
            if any('Take a shift' in b for b in (off.get('b') or [])): break
            await g.pg.evaluate(ADV); await g.wait(260)
        chk('then she offers a shift (Take a shift / Not now)', off and any('Take a shift' in b for b in off.get('b', [])) and any('Not now' in b for b in off.get('b', [])), off)
        if SHOTS: await g.shot('04_rei_offer', hush=False)
        bsz = await g.ev("(function(){var d=document.getElementById('wdlg');return [...d.querySelectorAll('button')].map(function(x){var r=x.getBoundingClientRect();return [x.textContent.trim(),Math.round(r.width),Math.round(r.height)]})})()")
        chk('offer buttons >= 44px tall', bsz and all(b[2] >= 44 for b in bsz if ('Take a shift' in b[0] or 'Not now' in b[0])), bsz)

        # ---------- a shift: perfect bot ----------
        await g.ev("FFF_LN.seed=11; 1")
        await g.pg.evaluate("""()=>{var d=document.getElementById('wdlg');var b=[...d.querySelectorAll('button')].filter(x=>x.textContent.indexOf('Take a shift')>=0)[0]; b.click();}""")
        await g.wait(500)
        hs = await g.ev("""(function(){var o=document.getElementById('lnShift'),s=document.getElementById('lnStop'),r=s&&s.getBoundingClientRect();return {ov:!!o, paused:W.paused, b:c2S().e.ln.b, wv: document.getElementById('wv').style.visibility, t1: !!FFF_LN.run.S.orders.length, stop: r?[Math.round(r.width),Math.round(r.height)]:null}})()""")
        chk('shift opens with ticket #1, takes one basket, world paused + hidden under it', hs and hs.get('ov') and hs.get('paused') and hs.get('b') == 2 and hs.get('wv') == 'hidden' and hs.get('t1'), hs)
        chk('Stop button >= 44px', hs and hs.get('stop') and min(hs['stop']) >= 44, hs)
        y0 = await g.ev("SAVE.items|0")
        res = await g.ev(BOT.replace('__SLOPPY__','false'))
        await g.wait(300)
        print('  perfect bot:', res, flush=True)
        y1 = await g.ev("SAVE.items|0")
        chk('perfect shift pays within bounds (10..25), all paid to SAVE.items', res and 10 <= res.get('pay', -1) <= 25 and y1 - y0 == res.get('pay'), (res, y0, y1))
        if SHOTS: await g.shot('10_payout', hush=False)
        dsz = await g.ev("(function(){var b=document.getElementById('lnDone'),r=b&&b.getBoundingClientRect();return r?[Math.round(r.width),Math.round(r.height)]:null})()")
        chk('Done button >= 44px', dsz and min(dsz) >= 44, dsz)
        await g.pg.click('#lnDone'); await g.wait(700)
        after = await say_until(g, r'.', 6)
        clo = await g.ev("(function(){return {ov:!!document.getElementById('lnShift'), run: FFF_LN.run, paused: W.paused, shifts: c2S().e.ln.shifts, li: c2S().e.ln.li, wv: document.getElementById('wv').style.visibility}})()")
        chk('overlay closed, rAF gone, world view visible again, a rotating Rei line follows', clo and not clo.get('ov') and clo.get('run') is None and clo.get('li') == 1 and clo.get('wv') != 'hidden' and after, (clo, after))
        await drain(g)

        # sloppy bot: pink / shrunk / wrong soap -> low pay, never negative
        await g.ev("FFF_LN.seed=3; FFF_LN.start('shift'); 1"); await g.wait(300)
        res2 = await g.ev(BOT.replace('__SLOPPY__','true'))
        print('  sloppy bot:', res2, flush=True)
        chk('sloppy shift pays less, 0..12', res2 and 0 <= res2.get('pay', -1) <= 12 and res2['pay'] < res['pay'], res2)
        await g.pg.click('#lnDone'); await g.wait(500); await drain(g)
        # pay math bounds
        pm = await g.ev("""(function(){var P=FFF_LN, full={left:60,pat:62,q:{wrinkle:0}}, half={left:20,pat:62,q:{wrinkle:0}}, pink={left:60,pat:62,q:{pink:1,wrinkle:0}}, wr={left:60,pat:62,q:{wrinkle:1}};
          var many=[]; for(var i=0;i<12;i++) many.push(full);
          return {full:P.orderPay(full).total, half:P.orderPay(half).total, pink:P.orderPay(pink).total, wr:P.orderPay(wr).total, cap:P.shiftPay(many), zero:P.shiftPay([]),
                  pk:[P.pocketPay(0,3),P.pocketPay(1,3),P.pocketPay(3,3)]}})()""")
        chk('order pay: perfect 5 (3 + tip 2), slow perfect 4, flawed 3, pink/shrunk/damp 2', pm and pm['full'] == 5 and pm['half'] == 4 and pm['wr'] == 3 and pm['pink'] == 2, pm)
        chk('hard cap 25 per shift, floor 0', pm and pm['cap'] == 25 and pm['zero'] == 0, pm)
        chk('pocket fold pays 1..3', pm and pm['pk'] == [1, 2, 3], pm)

        # ---------- empty shelf: pocket fold once, then nothing until a basket comes ----------
        await g.ev("(function(){var L=c2S().e.ln; L.b=0; L.pk=0; L.s0=FFF_LN.streets(); L.m=0; save(); FFF_LN.paintBaskets(); return 1})()")
        nos = await g.ev("FFF_LN.start('shift')")
        chk('no shift without a basket', nos is False, nos)
        await g.ev("FFF_LN.seed=5; FFF_LN.start('pocket'); 1"); await g.wait(400)
        if SHOTS: await g.shot('09_pocket_fold', hush=False)
        y0 = await g.ev("SAVE.items|0")
        pr = await g.ev("""(function(){var R=FFF_LN.run,S=R.S,n=0; while(!S.over&&n<200){n++; if(S.foldO&&S.foldO.stage==='fold'&&S.pat.length) R.swipe(S.pat[S.foldA]); else if(S.foldO&&S.foldO.stage==='ring') R.ring(); else R.warp(0.1);} return S.res})()""")
        y1 = await g.ev("SAVE.items|0")
        chk('pocket fold: short (<= 22 s), pays a few yen (1..3)', pr and pr.get('mode') == 'pocket' and 1 <= pr.get('pay', 0) <= 3 and y1 - y0 == pr['pay'], (pr, y0, y1))
        await g.pg.click('#lnDone'); await g.wait(500); await drain(g)
        again = await g.ev("FFF_LN.start('pocket')")
        chk('pocket fold only once while the shelf stays empty', again is False, again)
        await g.ev("(function(){var st=c2S(),e=st.e; st.q.cq2_nq_west=0; st.q.cq2_nq_cold=0; st.q.cq2_nq_paint=0; st.q.cq2_nq_door=0; e.n13corner=0; e.nq.won={}; var L=e.ln; L.s0=0; L.m=0; st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; return FFF_LN.sync()})()")
        pk2 = await g.ev("(function(){return [c2S().e.ln.b, c2S().e.ln.pk]})()")
        chk('a new basket re-arms the pocket fold', pk2 == [1, 0], pk2)

        # ---------- stations stills ----------
        if SHOTS:
            await g.ev("FFF_LN.seed=21; c2S().e.ln.b=3; FFF_LN.start('shift'); 1"); await g.wait(700)
            await g.shot('05_station_sort', hush=False)
            await g.ev("(function(){var R=FFF_LN.run,S=R.S;S.sortO.items.forEach(function(i){R.flick(i.white?'L':'R')}); R.washer(0); return 1})()"); await g.wait(400)
            await g.shot('06_station_wash_soap', hush=False)
            await g.ev("(function(){var R=FFF_LN.run,o=R.S.pick.o;R.choose(o.soap);R.choose(o.cyc);R.warp(4);return 1})()")
            await g.ev("(function(){var R=FFF_LN.run,S=R.S;if(S.sortO){S.sortO.items.forEach(function(i){R.flick(i.white?'L':'R')});R.washer(1);var p=S.pick;if(p){R.choose(p.o.soap);R.choose(p.o.cyc)}}R.warp(5.2);R.washer(0);R.warp(4.8);return 1})()"); await g.wait(400)
            await g.shot('07_station_dry', hush=False)
            await g.ev("(function(){var R=FFF_LN.run;R.dryer(0);return 1})()"); await g.wait(400)
            await g.shot('08_station_fold', hush=False)
            await g.ev("FFF_LN.run.quit()"); await g.wait(300); await g.pg.click('#lnDone'); await g.wait(500); await drain(g)

        # ---------- save / load ----------
        await g.ev("(function(){var L=c2S().e.ln; L.b=2; L.met=1; save(); return 1})()")
        blob = await g.ev("(function(){var s=localStorage.getItem('fff_world')||''; var m=s.match(/\\\"ln\\\":\\{[^}]*\\}/); return m?m[0]:null})()")
        chk('ln state is in the saved blob', blob and '"b":2' in blob and '"open":1' in blob, blob)
        await g.ev("WORLD_API.reloadEnter()"); await g.wait(3000); await g.skipall(); await g.hush()
        rl = await g.ev("(function(){var L=c2S().e&&c2S().e.ln; return L?{b:L.b, open:L.open, met:L.met, shifts:L.shifts}:null})()")
        chk('after reload: open, 2 baskets, intro remembered, shifts kept', rl and rl.get('open') == 1 and rl.get('b') == 2 and rl.get('met') == 1 and (rl.get('shifts') or 0) >= 2, rl)

        # ---------- leaving the room: ambience off, Rei gone, no yk stock ----------
        await g.go('laundry', 640, 700)
        await g.go('town', 1430, 2660)
        out = await g.ev("""(function(){return {amb:FFF_LN.amb(), rei: document.querySelectorAll('#world [data-who=npc_stall]').length, counter: !!document.getElementById('lnCounter'),
            items:(SHOPS.yk_west.items||[]).length, buy: shopBuy('yk_west','of_yankii'), door:(document.getElementById('lnDoor')||{dataset:{}}).dataset.k}})()""")
        chk('town: hum off, no Rei, no counter overlay', out and out.get('amb') is False and out.get('rei') == 0 and not out.get('counter'), out)
        chk('no yankii stock with Rei (empty, shopBuy refuses)', out and out.get('items') == 0 and out.get('buy') is False, out)
        chk('door shows the open noren', out and out.get('door') == 'open', out)
        if SHOTS: await g.go('town', 1430, 2700); await g.shot('00_exterior_open')
        chk('no page errors', not g.errs, g.errs[:5])

if __name__ == '__main__':
    static()
    asyncio.run(live())
    print(f'{sum(R)}/{len(R)} passed'); sys.exit(0 if all(R) else 1)
