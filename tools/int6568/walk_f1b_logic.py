#!/workspace/pwenv/bin/python3
"""sun1 GGD-173 part 2 (logic restores) + the extra dropped hunks: test + walk-it-like-Erik.
 lookout:  walk up the boardwalk into the Funayado lookout door (BOAT_DOOR lip) / tap Enter -> room 'boat'
 masa:     talk to Masa at the lift shutter -> his intro plays once, then the fight opens (no intro loop)
 hase:     after the Kampo lesson Hase's menu has no medical stock
 pin:      Night Runs (and lookout/garage) journal pin is the phase target, not 'Clinic'
 sawshop:  Compassionate at Wagashi 'open' -> pin on Flip (the door talk can't advance), then 'Sweet shop'
 sepin:    SE street run point is on walkable sidewalk (was the canal)
 mshop:    walking along the sidewalk past Hase Repair / Minato-so does not yank you inside; tapping the shopfront does
 ramen:    at full HP/SP, Order -> close the menu -> the overheard beat plays
 b4:       tap Booth 4 during Kaede's welcome -> you go to the VIP booth as soon as she's done
usage: walk_f1b_logic.py <tree> <shots_dir> [only,comma,list]"""
import sys, asyncio, json, time
from pathlib import Path
from playwright.async_api import async_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kolib as S
S.ROOT = Path(sys.argv[1]).resolve(); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
ONLY = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
R = []
def ok(n, c, d=''):
    R.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n + ('' if c else '  ' + json.dumps(d, default=str)[:600]), flush=True)
PUNK = """(function(p, done){var s=c2S(), E=s.e; E.run_fac='arc'; E.seal_sento=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path=p; SAVE.bond.lock=1; SAVE.sc=SAVE.sc||{}; SAVE.sc.why=1;
  (done||[]).forEach(function(q){s.q[q]=9}); try{c2QSync();save()}catch(e){} return 1})"""
HUSH = "(function(){W.dlg=false;W.busy=false;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"
async def put(pg, x, y): await S.ev(pg, f"(function(){{W.ryo.x={x};W.ryo.y={y};place(W.ryo,0);return 1}})()")
async def stick(pg, vx, vy, ms):
    await S.ev(pg, f"root.FFF_STICK_V=[{vx},{vy}];1"); await pg.wait_for_timeout(ms); await S.ev(pg, "root.FFF_STICK_V=null;1")
async def town(pg):
    await S.ev(pg, "c2Enter('town'); 1"); await pg.wait_for_timeout(1300); await S.skipall(pg, 4); await S.ev(pg, HUSH)
async def nexts(pg, n=20):
    for _ in range(n):
        c = await pg.evaluate(S.SK)
        if not c: return
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(350)
def want(k): return ONLY is None or k in ONLY
QT = "(function(){var t=c2QT(); return t?{lab:t.lab,x:t.x,y:t.y,qid:t.qid,c2:t.c2}:null})()"

async def main():
    s = S.serve(); S.PORT = s.server_address[1]
    async with async_playwright() as p:
        if want('lookout'):
            b, pg, errs = await S.boot(p, True)
            await S.ev(pg, PUNK + "('strategic',['cq2_s2_runs'])"); await S.ev(pg, "FFF_S2P3.qOpen();1"); await town(pg)
            geo = await S.ev(pg, "(function(){var d=FFF_S2P3.BOAT_DOOR,o=[];for(var y=3560;y<3800;y+=10)o.push([y,walkableAt(4830,y)?1:0]);return {d:d,w:o,open:FFF_S2P3.roomOpen()}})()")
            ys = [y for y, w in geo['w'] if w]; y0 = (max(ys) if ys else 3760)
            await put(pg, 4830, min(y0, 3740)); await pg.wait_for_timeout(700)
            await pg.screenshot(path=str(OUT / 'boat_0_below_door.png'))
            await stick(pg, 0, -1, 2600); await pg.wait_for_timeout(1500)
            r1 = await S.ev(pg, "(function(){return {room:c2Room(), y:W.ryo.y}})()")
            await pg.screenshot(path=str(OUT / 'boat_1_walk_in.png'))
            ok('lookout: walking up the boardwalk into the Funayado door takes you inside', r1 and r1.get('room') == 'boat', [r1, geo])
            await town(pg); await put(pg, *geo['d']['at']); await pg.wait_for_timeout(500)
            await S.ev(pg, "(function(){c2ActC('town','s2_e_boat');return 1})()"); await pg.wait_for_timeout(2200)
            r2 = await S.ev(pg, "c2Room()"); await pg.screenshot(path=str(OUT / 'boat_2_tap_enter.png'))
            ok('lookout: tapping Enter on the door goes in', r2 == 'boat', r2)
            ok('lookout: no page errors', not errs, errs[:3]); await b.close()
        if want('masa'):
            b, pg, errs = await S.boot(p, True)
            await S.ev(pg, PUNK + "('strategic',['cq2_s2_waga','cq2_s2_runs','cq2_s2_boat','cq2_s2_gar'])"); await S.ev(pg, "FFF_S2P5.qOpen();1"); await town(pg)
            await S.ev(pg, "(function(){FFF_S2P5.enterYard();return 1})()"); await pg.wait_for_timeout(2500); await nexts(pg, 6); await S.ev(pg, HUSH)
            await S.ev(pg, "(function(){c2Go('dshut',[640,820,3]);return 1})()"); await pg.wait_for_timeout(2500); await nexts(pg, 6); await S.ev(pg, HUSH)
            await pg.screenshot(path=str(OUT / 'masa_0_shutter.png'))
            i0 = await S.mark(pg)
            await S.ev(pg, "(function(){c2ActC(c2Room(),'s2_talk_masa');return 1})()")
            intros = 0; seen = []
            t0 = time.time(); played = False
            while time.time() - t0 < 30:
                st = await S.ev(pg, "(function(){var b=FFF_UI.ST.b;return {ph:FFF_UI.ST.phase, foe:b&&b.s&&b.s[1]?(b.s[1].id||b.s[1].ch||b.s[1].name):null, room:c2Room()}})()")
                if st and st.get('foe'): played = True; break
                c = await pg.evaluate(S.SK)
                if c:
                    txt = await pg.evaluate("()=>{var d=document.querySelector('#wdlg');return d?d.innerText.slice(0,60):''}")
                    seen.append(txt); await pg.touchscreen.tap(*c)
                await pg.wait_for_timeout(400)
                if len(seen) == 8: await pg.screenshot(path=str(OUT / 'masa_1_mid.png'))
            await pg.wait_for_timeout(1500); await pg.screenshot(path=str(OUT / 'masa_2_fight.png'))
            evs = [x for x in S.names(await S.since(pg, i0)) if 'bent' in x or 's2p5' in x or 'boss' in x][:20]
            ok('Masa: after his shutter intro the fight opens (no intro loop)', played, {'taps': len(seen), 'seen': seen[-4:], 'evs': evs, 'st': st})
            ok('Masa: no page errors', not errs, errs[:3]); await b.close()
        if want('hase'):
            b, pg, errs = await S.boot(p, True)
            await S.ev(pg, PUNK + "('strategic',['cq2_s2_waga'])"); await town(pg)
            await S.ev(pg, "(function(){SAVE.craft={dress:1,potion:1};try{FFF_HS.vendors()}catch(e){};return root.FFF_HS&&FFF_HS.learned()})()")
            await S.ev(pg, "(function(){var P=FFF_S2P2;W.ryo.x=4100;W.ryo.y=3340;place(W.ryo,0);return 1})()"); await pg.wait_for_timeout(500)
            await S.ev(pg, "(function(){c2Shop('s2_hase');return 1})()"); await pg.wait_for_timeout(1500)
            txt = await pg.evaluate("()=>{var e=document.getElementById('wshop');return e?e.innerText:''}")
            await pg.screenshot(path=str(OUT / 'hase_menu_after_kampo.png'))
            ok('Hase: after the Kampo lesson the menu has no tape/gauze (medical went to the clinic)', 'Electrical tape' not in txt and 'Gauze' not in txt and 'auze' not in txt, txt[:300])
            ok('Hase: no page errors', not errs, errs[:3]); await b.close()
        if want('pin') or want('sawshop') or want('mshop'):
            b, pg, errs = await S.boot(p, True)
            if want('sawshop'):
                await S.ev(pg, PUNK + "('balanced',[])"); await S.ev(pg, "(function(){var s=c2S();s.q.cq2_s2_waga=0;s.qa='cq2_s2_waga';SAVE.qa='cq2_s2_waga';try{FFF_S2.setStg?FFF_S2.setStg('open'):0}catch(e){};try{c2QSync()}catch(e){};return 1})()")
                await town(pg)
                st = await S.ev(pg, "(function(){return {stg:FFF_S2.stg?FFF_S2.stg():null, qa:c2S().qa}})()")
                t1 = await S.ev(pg, QT)
                await S.ev(pg, "(function(){try{if(typeof phOpen==='function')phOpen()}catch(e){};return 1})()")
                ok('sawshop: Compassionate at Wagashi step 1 -> pin is Flip (he gives the brief)', t1 and str(t1.get('lab')).startswith('Flip'), [t1, st])
                await S.ev(pg, "(function(){var d=FFF_S2.WAGA_DOOR||{at:[3080,2640]};W.ryo.x=d.at?d.at[0]:3080;W.ryo.y=(d.at?d.at[1]:2640);place(W.ryo,0);c2ActC('town','s2_e_waga');return 1})()")
                await pg.wait_for_timeout(1500); await nexts(pg, 8); await pg.wait_for_timeout(500)
                st2 = await S.ev(pg, "(function(){return {stg:FFF_S2.stg?FFF_S2.stg():null}})()")
                ok('sawshop: (why) the Wagashi door talk at step 1 does not advance the quest', st2 and st2.get('stg') in ('open', '', None), st2)
                await S.ev(pg, "(function(){c2ActC('town','s2_flip');return 1})()"); await pg.wait_for_timeout(1500); await nexts(pg, 12); await pg.wait_for_timeout(800)
                t2 = await S.ev(pg, QT); st3 = await S.ev(pg, "FFF_S2.stg?FFF_S2.stg():null")
                ok('sawshop: after Flip\'s brief the pin moves to the Sweet shop', st3 == 'sawshop' and t2 and str(t2.get('lab')).startswith('Sweet shop'), [st3, t2])
            if want('pin'):
                await S.ev(pg, PUNK + "('strategic',['cq2_s2_waga'])"); await S.ev(pg, "FFF_S2P2.qOpen();1"); await town(pg)
                t = await S.ev(pg, QT)
                ok('pin: Night Runs journal pin is Flip, not the Clinic', t and t.get('lab') not in ('Clinic', None) and t.get('qid') == 'cq2_s2_runs', t)
                await S.ev(pg, "(function(){var s=c2S();s.q.cq2_s2_runs=9;FFF_S2P3.qOpen();return 1})()"); t3 = await S.ev(pg, QT)
                ok('pin: lookout quest pin is its own target, not the Clinic', t3 and t3.get('lab') != 'Clinic', t3)
                await S.ev(pg, "(function(){var s=c2S();s.q.cq2_s2_boat=9;FFF_S2P4.qOpen();return 1})()"); t4 = await S.ev(pg, QT)
                ok('pin: garage quest pin is its own target, not the Clinic', t4 and t4.get('lab') != 'Clinic', t4)
            if want('mshop'):
                await S.ev(pg, PUNK + "('strategic',['cq2_s2_waga'])"); await town(pg)
                col = await S.ev(pg, "(function(){var o=[];for(var y=3150;y<3420;y+=10)o.push([y,walkableAt(4100,y)?1:0, walkableAt(4480,y)?1:0]);return o})()")
                ys = [y for y, a, c in col if a and c and y < 3322]
                y = ys[-1] if ys else 3330
                await put(pg, 3940, y); await pg.wait_for_timeout(600); await pg.screenshot(path=str(OUT / 'mshop_0_start.png'))
                rooms = []
                for _ in range(9):
                    await stick(pg, 1, 0, 400); rooms.append(await S.ev(pg, "c2Room()"))
                    if rooms[-1] != 'town': break
                await pg.wait_for_timeout(500); await pg.screenshot(path=str(OUT / 'mshop_1_walked_past.png'))
                rx = await S.ev(pg, "[W.ryo.x,W.ryo.y]")
                ok('mshop: walking along the sidewalk past Hase Repair and Minato-so stays in the street', all(r == 'town' for r in rooms), {'rooms': rooms, 'y': y, 'end': rx, 'col': [c for c in col if c[0] > 3280]})
                await town(pg); await S.ev(pg, "(function(){c2ActC('town','s2_e_mshop');return 1})()"); await pg.wait_for_timeout(3000)
                rr = await S.ev(pg, "c2Room()"); await pg.screenshot(path=str(OUT / 'mshop_2_tap_enters.png'))
                ok('mshop: tapping the Hase shopfront still takes you in', rr == 'mshop', rr)
            ok('town checks: no page errors', not errs, errs[:3]); await b.close()
        if want('sepin'):
            b, pg, errs = await S.boot(p, True)
            await S.ev(pg, PUNK + "('strategic',['cq2_s2_waga'])"); await S.ev(pg, "FFF_S2P2.qOpen();FFF_S2P2.setStg('r3');1")
            r = await S.ev(pg, "(function(){var t=FFF_S2P2.s2Tgt();return t?{at:[t.x,t.y],lab:t.lab,loc:t.loc,w:walkableAt(t.x,t.y)}:null})()")
            await town(pg); await put(pg, 4100, 3310); await pg.wait_for_timeout(500)
            await stick(pg, 0, 1, 2500); await pg.wait_for_timeout(900)
            run = await S.ev(pg, "(function(){var d=document.getElementById('wdlg');return {y:W.ryo.y, dlg:!!W.dlg, txt:d?d.innerText.slice(0,80):''}})()")
            await pg.screenshot(path=str(OUT / 'sepin_walk_down.png'))
            ok('sepin: walking down the sidewalk in front of Hase Repair starts the third night run', run and run.get('dlg'), run)
            await S.ev(pg, HUSH); await S.ev(pg, "(function(){var s=c2S();s.q.cq2_s2_runs=0;FFF_S2P2.setStg('');return 1})()")
            print('   sepin', json.dumps(r), flush=True); ok('sepin: the SE street run point is on walkable sidewalk (not the canal)', r and r.get('w') and r.get('loc') == 'SE street', r)
            ok('sepin: no page errors', not errs, errs[:3]); await b.close()
        if want('pinshot'):
            b, pg, errs = await S.boot(p, True)
            await S.ev(pg, PUNK + "('strategic',['cq2_s2_waga'])"); await S.ev(pg, "FFF_S2P2.qOpen();1"); await town(pg)
            for tab in ('journal', 'map'):
                await S.ev(pg, f"(function(){{pause('{tab}');return 1}})()"); await pg.wait_for_timeout(1500)
                await pg.screenshot(path=str(OUT / f'pin_{tab}_nightruns.png'))
                await S.ev(pg, "(function(){var o=document.getElementById('wpause');if(o){o.className='';o.innerHTML=''};W.paused=false;W.dlg=false;return 1})()"); await pg.wait_for_timeout(400)
            await b.close()
        if want('ramen') or want('b4'):
            b, pg, errs = await S.boot(p, True)
            await S.ev(pg, PUNK + "('strategic',['cq2_s2_waga','cq2_s2_runs','cq2_s2_boat','cq2_s2_gar','cq2_s2_depot'])"); await S.ev(pg, "FFF_S2P6.qOpen();FFF_S2P6.setStg('open');1")
            if want('ramen'):
                await S.ev(pg, "c2Enter('ramen');1"); await pg.wait_for_timeout(1800); await nexts(pg, 8); await S.ev(pg, HUSH)
                await S.ev(pg, "(function(){var P=SAVE;try{W.hp=W.hpMax}catch(e){};try{SAVE.hp=SAVE.hpMax||SAVE.hp}catch(e){};return 1})()")
                i0 = await S.mark(pg)
                await S.ev(pg, "(function(){FFF_S2P6.TALK.j6_tetsuo();return 1})()"); await pg.wait_for_timeout(1500)
                await pg.screenshot(path=str(OUT / 'ramen_0_menu.png'))
                await S.ev(pg, "(function(){shopClose();return 1})()")
                said = ''
                for _ in range(24):
                    await pg.wait_for_timeout(300)
                    said = await pg.evaluate("()=>{var d=document.querySelector('#wdlg');return d?d.innerText:''}")
                    if said.strip(): break
                await pg.wait_for_timeout(800); await pg.screenshot(path=str(OUT / 'ramen_1_after_close.png'))
                ok('ramen: at full HP/SP, closing the counter menu plays the overheard beat', bool(said.strip()), {'said': said[:120], 'evs': [x for x in S.names(await S.since(pg, i0)) if 'shop' in x][:8]})
            if want('b4'):
                await S.ev(pg, HUSH); await S.ev(pg, "FFF_S2P6.setStg('kara');(function(){var j=FFF_S2P6.J();j.kIn=0;return 1})()")
                await town(pg); await S.ev(pg, "(function(){c2ActC('town','j6_e_kara');return 1})()")
                for _ in range(40):
                    await pg.wait_for_timeout(250)
                    if await pg.evaluate(S.SK) and await S.ev(pg, "c2Room()") == 'kara': break
                await S.ev(pg, "(function(){c2ActC('kara','j6_kara_b4');return 1})()")   # Booth 4 tapped while Kaede is talking
                await pg.screenshot(path=str(OUT / 'b4_0_tap_during_welcome.png'))
                tl = []
                for _ in range(12):
                    c = await pg.evaluate(S.SK)
                    if not c: break
                    await pg.touchscreen.tap(*c); tl.append(await pg.evaluate("()=>performance.now()")); await pg.wait_for_timeout(350)
                t_end = tl[-1] if tl else 0
                for _ in range(40):
                    await pg.wait_for_timeout(100)
                    if await S.ev(pg, "c2Room()") == 'karaV': break
                fire = [t for t, x in await S.evs(pg) if x == 'world:s2p6:b4:fire']
                rm = await S.ev(pg, "c2Room()"); await pg.wait_for_timeout(600); await pg.screenshot(path=str(OUT / 'b4_1_vip.png'))
                lat = (fire[-1] - t_end) if fire and t_end else None
                print('   b4 latency ms (last Next tap -> b4:fire):', lat, flush=True)
                ok('b4: Booth 4 tapped during the welcome goes through once she is done', rm == 'karaV' or (fire and lat is not None), {'room': rm, 'lat': lat})
            ok('P6 checks: no page errors', not errs, errs[:3]); await b.close()
    s.shutdown()
    f = [x for x in R if not x[1]]; print('---'); print('%d/%d passed' % (len(R) - len(f), len(R))); sys.exit(1 if f else 0)
asyncio.run(main())
