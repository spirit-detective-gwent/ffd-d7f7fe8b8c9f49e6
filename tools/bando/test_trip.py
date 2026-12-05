#!/workspace/pwenv/bin/python3
"""bando-run (Erik t1248s6791) at 1x (chase sequence: never sped up): lever slow lasts until a set hurdle trips him.
Real flow per hurdle: carry a hurdle, Timing Booth lever, booth door -> track, walk (no running while carrying) to the slot, wait for the
legal far-side window, Set. Order slot2 (east), slot1 (top), slot0 (far west) in one go. Measures Ryo's walk time from the booth door
to each slot vs the slowed lap / window. usage: test_trip.py <worktree> <shotdir> [port]"""
import asyncio, sys, json, os, socket, time
from pathlib import Path
OUT = Path(sys.argv.pop(2)); OUT.mkdir(parents=True, exist_ok=True)
if len(sys.argv) < 3:
    s = socket.socket(); s.bind(('127.0.0.1', 0)); sys.argv.append(str(s.getsockname()[1])); s.close()
exec(open(__file__.rsplit('/', 1)[0] + '/../lockeramb/lib.py').read())
NEXT = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Next|Skip|Close|OK|Got it)/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return 0;b[0].click();return 1}"""
STUB = "(function(){ if(!W.__fo){ W.__fo=fight; } W.__fights=[]; fight=function(g,b,c){ W.__fights.push({g:g.slice(),c:c}); ev('test:fight'); }; return 1; })()"
async def pump(pg, ms):
    t = 0
    while t < ms:
        await pg.evaluate(NEXT); await pg.wait_for_timeout(100); t += 100
async def free(pg):
    await ev(pg, CLR); await ev(pg, "W.dlg=false; W.busy=false; W.cool=0; W.libPend=null; W.pan=null; 1")
async def main():
    h = serve(root, PORT); fails = []; T = {}
    def chk(n, c, extra=''):
        print(('PASS ' if c else 'FAIL ') + n + ((' :: ' + str(extra)[:300]) if extra else ''), flush=True)
        if not c: fails.append(n)
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p)
        cerr = []; pg.on('console', lambda m: cerr.append(m.text[:200]) if m.type == 'error' else None)
        await ev(pg, STUB)
        await ev(pg, "window.__E=[]; (function(){ var e0=ev; ev=function(t){ if(/world:field|world:race:(noise|fee|kick)/.test(String(t))) window.__E.push([Date.now(),String(t)]); return e0.apply(this,arguments) }; })(); 1")
        await ev(pg, "fldEnter(); 1"); await pg.wait_for_timeout(1500); await skipall(pg, 8); await free(pg)
        await ev(pg, "var S=fldS(); S.e.entry=1; S.f.fbay0=1; S.f.fbay1=1; S.e.surprise=1; S.e.lift=1; S.e.kick=1; ['fcage0','fcage1','fcage2','fshowers0','fshowers1','fshowers2','ftrainer0','ftrainer1','ftrainer2'].forEach(k=>S.f[k]=1); save(); 1")
        fee = await ev(pg, "FLD_FEE"); print('FLD_FEE', fee)
        lap_sl = 1 / (fee['lap'] * fee['slow']); lap_un = 1 / fee['lap']; far = (360 - 2 * fee['near']) / 360
        T.update(lap_full_s=round(lap_un, 2), lap_slowed_s=round(lap_sl, 2), window_full_s=round(far * lap_un, 2), window_slowed_s=round(far * lap_sl, 2), max_wait_slowed_s=round((1 - far) * lap_sl, 2))
        order = [('slot2', 'trainer'), ('slot1', 'showers'), ('slot0', 'cage')]
        for idx, (slot, hk) in enumerate(order):
            # carry (the fetch from the hurdle room is not what we measure)
            await ev(pg, "var S=fldS(); S.hr['%s']=1; W.carry='h:%s'; W.run=false; save(); 1" % (hk, hk))
            await ev(pg, "W.fading=false; fldGo('booth'); 1"); await pg.wait_for_timeout(900); await pump(pg, 300); await free(pg)
            ready_wait = 0
            while not await ev(pg, "fldLeverReady()") and ready_wait < 8000:
                await pg.wait_for_timeout(250); ready_wait += 250
            await ev(pg, "(function(){ var p=lw(FLDG.booth,[960,210]); W.path=[]; W.ryo.x=p[0]; W.ryo.y=p[1]; place(W.ryo,0); return 1 })()")
            await ev(pg, "fldAct('lever'); 1"); await pump(pg, 600); await free(pg)
            st0 = await ev(pg, "({arm:!!fldS().e.slowArm, st:fldLeverSt()})")
            chk('L%d lever pulled (armed) before hurdle %s' % (idx + 1, slot), st0 and st0['arm'], st0)
            # booth west door -> track (real door code)
            await ev(pg, "W.dlg=false; fldDoor('gW'); 1"); await pg.wait_for_timeout(1400); await free(pg)
            s1 = await ev(pg, "({room:fldRoom(), slow:fldSlowOn(), trip:!!fldS().e.slowTrip, cls:!!(W.fldLap&&W.fldLap.s.el.classList.contains('fslow')), ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y)]})")
            chk('S%d on the track he is slowed (slowTrip) and wears the SLOWED badge' % (idx + 1), s1 and s1['room'] == 'track' and s1['slow'] and s1['cls'], s1)
            # walk to the slot (real walkTo; carrying = no running)
            tgt = await ev(pg, "(function(){ var sp=FLDG.track.spots.find(q=>q.id==='%s'); var a=lw(FLDG.track, sp.at); return a })()" % slot)
            t0 = time.time(); await ev(pg, "W.run=false; walkTo(%f,%f,true,false); 1" % (tgt[0], tgt[1]))
            snapped = False; walked = None
            for i in range(200):
                await pg.wait_for_timeout(50)
                if idx == 2 and not snapped and time.time() - t0 > 1.2:
                    await pg.screenshot(path=str(OUT / 'slowed_cue.png')); snapped = True
                d = await ev(pg, "Math.hypot(W.ryo.x-%f, W.ryo.y-%f)" % (tgt[0], tgt[1]))
                if d < 10 and not await ev(pg, "!!(W.path&&W.path.length)"): walked = time.time() - t0; break
            slow_mid = await ev(pg, "fldSlowOn()")
            T['walk_booth_to_%s_s' % slot] = round(walked, 2) if walked else None
            chk('W%d walked from the booth door to %s (%.2fs) and he is STILL slowed on arrival' % (idx + 1, slot, walked or -1), walked and slow_mid, {'walk': walked, 'slow': slow_mid})
            # wait for the legal window, then Set
            t1 = time.time()
            while not await ev(pg, "fldFeeOk('%s')" % slot) and time.time() - t1 < 6:
                await pg.wait_for_timeout(40)
            T['wait_window_%s_s' % slot] = round(time.time() - t1, 2)
            await ev(pg, "fldAct('%s'); 1" % slot)
            await pg.wait_for_timeout(60)
            pend = await ev(pg, "({set:!!fldS().sl['%s'], slow:fldSlowOn(), pend:W.fldLap?W.fldLap.tripSlot:null})" % slot)
            if idx < 2: chk('P%d %s set; he stays slowed until he reaches it (trip pending)' % (idx + 1, slot), pend and pend['set'] and pend['slow'] and pend['pend'] == slot, pend)
            t2 = time.time()
            while await ev(pg, "fldSlowOn()") and time.time() - t2 < 4:
                await pg.wait_for_timeout(30)
            T['set_to_trip_%s_s' % slot] = round(time.time() - t2, 2)
            await pg.wait_for_timeout(120)
            tr = await ev(pg, "({set:!!fldS().sl['%s'], slow:fldSlowOn(), trip:W.fldLap?W.fldLap.trip:null, lev:fldLeverSt(), cool:Math.round((fldS().e.leverReady-Date.now())/100)/10, noise:raceH().noise, kicks:window.__E.filter(e=>/field:kick|noise:kick/.test(e[1])).length, carry:W.carry, bd:W.fldLap?Math.round(Math.hypot(W.fldLap.s.x-W.ryo.x,W.fldLap.s.y-W.ryo.y)):null})" % slot)
            if idx == 0: await pg.screenshot(path=str(OUT / 'hurdle_trip.png'))
            chk('H%d %s set; he tripped: slow off, stumble running, lever cooling ~%ss, no kick' % (idx + 1, slot, fee['cool']), tr and tr['set'] and not tr['slow'] and ((tr['trip'] or 0) > 0 or idx == 2) and tr['lev'] in (('cool',) if idx < 2 else ('cool', 'done')) and tr['kicks'] == 0 and not tr['carry'], tr)
            # full speed again after the stumble
            await pump(pg, 1200)
            if idx < 2:
                r = await ev(pg, "(function(){ var t0=W.fldLap.t; return t0 })()"); await pg.wait_for_timeout(1000); r2 = await ev(pg, "W.fldLap?W.fldLap.t:null")
                rate = (r2 - r) if r2 is not None else None
                chk('F%d after the stumble he is back to full lap rate (~%s laps/s)' % (idx + 1, fee['lap']), rate and abs(rate - fee['lap']) < 0.15, rate)
            await pump(pg, 2500); await skipall(pg, 8); await free(pg)
        fin = await ev(pg, "({done:fldDone(), sl:fldS().sl, crash:!!fldS().e.crash, cue:!!W.fldCue, noise:raceH().noise, kicks:window.__E.filter(e=>/field:kick|noise:kick/.test(e[1])).length})")
        print('final', fin)
        chk('A all three hurdles set in one go (incl. far-west slot0), no kicked hurdle', fin and fin['done'] >= 3 and fin['kicks'] == 0, fin)
        trips = [e[1] for e in (await ev(pg, "window.__E")) if 'trip' in e[1]]
        print('trips', trips); print('race evs', [e[1] for e in (await ev(pg, 'window.__E')) if 'race' in e[1]])
        chk('E0 no page errors / console errors', not errs and not cerr, (errs, cerr[:5]))
        await b.close()
    h.shutdown()
    print('TIMINGS', json.dumps(T))
    print('RESULT', 'FAIL: ' + ', '.join(fails) if fails else 'PASS'); sys.exit(1 if fails else 0)
asyncio.run(main())
