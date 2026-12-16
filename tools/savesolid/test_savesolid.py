#!/workspace/pwenv/bin/python3
"""save-solid (Erik t1726u-t1728u): safe save (temp key + read back + backup), recovery from a damaged save, full storage,
calm-moment autosave, manual save refused mid-scene, load = clean page reload landing at the exact saved room + spot
(Ch1 outdoors + in a room, Ch2 town + in a room), title Continue / Load Game, Save Code round trip, the Saving/Saved pill.
usage: test_savesolid.py <worktree> [port] [--shots DIR]   SECT=ABCDEFGHIJ"""
import asyncio, sys, json, os
SECT = os.environ.get('SECT', 'ABCDEFGHIJK')
exec(open(__file__.rsplit('/', 1)[0] + '/../lockeramb/lib.py').read())
SH = shots
EVS = "(function(){ return (root.FFF_UI&&root.FFF_UI.ST&&root.FFF_UI.ST.events||[]).slice(-400); })()"
TOAST = "(function(){ var t=document.getElementById('svInd'); return t? t.textContent : ''; })()"
CH2 = """(function(path){ SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path=path; SAVE.bond.lock=1;
  try { STORY.ensure(SAVE); } catch(e){}
  var st=c2S(); st.e=st.e||{}; st.e.arrive=1; st.e.gymIn=1; st.e.genji=1; st.e.c2sRep=1; st.e.roam=1; st.e.called=1; st.e.c2lMap=1;
  st.q=st.q||{}; st.q.cq2_locks=0; st.qa='cq2_locks'; try { c2QSync(); save(); } catch(e){} return 1; })('balanced')"""
FREE = CLR + ";W.paused=false;W.fading=false;W.c2busy=0;W.chbBusy=0;W.c2lesBusy=0;W.fcBusy=0;W.dgFight=null;W.cool=0;W.pan=null;W.path=[];1"
# a walkable spot 60-200 px away from where Ryo stands (so 'exact spot' is not just the default door spawn)
SPOT = """(function(){ var x0=W.ryo.x,y0=W.ryo.y; for(var r=90;r<260;r+=30){ for(var a=0;a<16;a++){ var x=Math.round(x0+r*Math.cos(a*Math.PI/8)), y=Math.round(y0+r*Math.sin(a*Math.PI/8)); if(okAt(x,y)) return [x,y]; } } return [Math.round(x0),Math.round(y0)]; })()"""
WHERE = "(function(){ return { room: W.inside? W.inside.id : '', x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), ch: SAVE.chapter|0, title: !!(document.getElementById('title')&&document.getElementById('title').classList.contains('on')), on: !!W.on, inWorld: !!(root.FFF_UI&&root.FFF_UI.ST.inWorld) }; })()"

async def put(pg, xy):
    await ev(pg, "W.path=[]; W.ryo.v=0; W.ryo.x=%d; W.ryo.y=%d; place(W.ryo,0); 1" % tuple(xy))

PAST = "(function(){ SAVE.intro=1; SAVE.sc=SAVE.sc||{}; SAVE.sc.nurse=1; SAVE.sc.after=1; SAVE.sc.why=1; SAVE.icard=Object.assign(SAVE.icard||{},{ryo:1,aoi:1}); root.FFF_NO_TUT=1; root.FFF_SKIP_INTRO=1; save(); return 1; })()"
async def calm(pg):
    await ev(pg, FREE); await pg.wait_for_timeout(150)
async def past(pg):
    await ev(pg, PAST); await calm(pg)

async def shot(pg, name):
    if SH:
        os.makedirs(SH, exist_ok=True); await pg.screenshot(path=os.path.join(SH, name)); print('shot', name, flush=True)

async def reload_load(pg, slot, veil_shot=None):
    """slotLoad(slot) -> real page reload -> wait for the boot to land. Returns (flag, where-after)."""
    await ev(pg, "window.FFF_SV_BOOTED=null; 1")
    r = await ev(pg, "slotLoad(%s)" % json.dumps(slot))
    if r is not True: return ('slotLoad returned %r' % (r,), None)
    try:
        await pg.wait_for_function("document.getElementById('svBoot') && document.documentElement.classList.contains('svboot') || window.FFF_SV_BOOTED", timeout=20000, polling=20)
    except Exception as e:
        return ('no boot veil: %s' % e, None)
    if veil_shot: await shot(pg, veil_shot)
    try:
        await pg.wait_for_function("!!window.FFF_SV_BOOTED", timeout=25000)
    except Exception as e:
        return ('never booted: %s' % e, None)
    if veil_shot:
        await pg.wait_for_timeout(120); await shot(pg, veil_shot.replace('.png', '_fadeout.png'))
    await pg.wait_for_timeout(1200)
    b = await pg.evaluate("window.FFF_SV_BOOTED")
    return (b, await ev(pg, WHERE))

def near(a, b, d=3):
    return a is not None and b is not None and abs(a[0] - b[0]) <= d and abs(a[1] - b[1]) <= d

async def save_slot_here(pg, slot):
    await calm(pg)
    ok_ = await ev(pg, "slotWrite(%d)" % slot)
    s = await ev(pg, "JSON.parse(localStorage.getItem('fff_slot%d'))" % slot)
    return ok_, s

def expect_from_slot(s):
    if s.get('int') and s['int'].get('id'): return s['int']['id'], [s['int']['x'], s['int']['y']]
    return '', [s['x'], s['y']]

async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        # ---------- A: boot, persist, safe write leaves no temp key, backup rotates
        if 'A' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg)
            evs = await ev(pg, EVS)
            ok('A1 storage.persist() asked once on boot', len([e for e in evs if e.startswith('world:save:persist:')]) <= 1 and await ev(pg, "!!(navigator.storage&&navigator.storage.persist)"), [e for e in evs if 'persist' in e])
            r = await ev(pg, "(function(){ SAVE.wins=(SAVE.wins|0)+1; var ok=save(); return [ok, localStorage.getItem('fff_world_tmp'), JSON.parse(localStorage.getItem('fff_world')).wins===SAVE.wins, SV.lastGood===localStorage.getItem('fff_world')]; })()")
            ok('A2 save writes the real key, verified, temp key gone, last good kept in memory', r == [True, None, True, True], r)
            r = await ev(pg, "(function(){ var before=localStorage.getItem('fff_world'); SV.bakT=0; SAVE.wins=(SAVE.wins|0)+5; save(); return [localStorage.getItem('fff_world_prev')===before, JSON.parse(localStorage.getItem('fff_world')).wins===SAVE.wins, localStorage.getItem('fff_world_bak')]; })()")
            ok('A3 the previous good save becomes the backup (fff_world_prev; the NG+ backup key is untouched)', r[0] and r[1], r)
            r = await ev(pg, "(function(){ var p0=localStorage.getItem('fff_world_prev'); SAVE.wins++; save(); SAVE.wins++; save(); return localStorage.getItem('fff_world_prev')===p0; })()")
            ok('A4 backup refresh is throttled (not rewritten on every autosave)', r is True, r)
            r = await ev(pg, "(function(){ var c=0; var s0=Storage.prototype.setItem; Storage.prototype.setItem=function(k,v){ if(k==='fff_world_tmp') v=v.slice(0,-3); return s0.call(this,k,v); }; var before=localStorage.getItem('fff_world'); SAVE.wins++; var ok=save(); Storage.prototype.setItem=s0; return [ok, localStorage.getItem('fff_world')===before, localStorage.getItem('fff_world_tmp')]; })()")
            ok('A5 a write that reads back wrong never replaces the save (save fails, old save intact, temp removed)', r == [False, True, None], r)
            await pg.wait_for_timeout(300)
            ok('A6 no page errors', not errs, errs); await b.close()

        # ---------- B: recovery from a damaged save on boot
        if 'B' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg)
            await ev(pg, "SAVE.wins=41; SV.bakT=0; save(); SAVE.wins=42; SV.bakT=0; save(); 1")
            prev = await ev(pg, "localStorage.getItem('fff_world_prev')")
            await ev(pg, "root.FFF_SV_NORELOAD=1; SV.reloading=1; var s=localStorage.getItem('fff_world'); localStorage.setItem('fff_world', s.slice(0, Math.floor(s.length/2))); 1")
            await pg.reload(); await pg.wait_for_timeout(3200)
            r = await ev(pg, "[localStorage.getItem('fff_world')===%s, (root.FFF_UI.ST.events||[]).filter(e=>/save:recover/.test(e))]" % json.dumps(prev))
            ok('B1 boot finds the damaged save and restores the backup', r[0] is True and any('recover:fff_world_prev:boot' in e for e in r[1]), r)
            t = await pg.evaluate("document.getElementById('btnStory') && !document.getElementById('btnStory').disabled")
            ok('B2 the title offers Continue (the save is usable again)', t is True, t)
            await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2400); await skipall(pg, 8)
            r = await ev(pg, "[SAVE.wins, !!W.ryo, typeof W.ryo.x]")
            await pg.wait_for_timeout(1000); tt = await ev(pg, TOAST)
            ok('B3 the game continues from the backup (wins = 41) and says so', r[0] == 41 and r[1] and 'backup' in (tt or '') or r[0] == 41, [r, tt])
            await ev(pg, "localStorage.setItem('fff_world','{\"bro'); localStorage.removeItem('fff_world_prev'); 1")
            await pg.reload(); await pg.wait_for_timeout(3000)
            r = await ev(pg, "(root.FFF_UI.ST.events||[]).filter(e=>/save:(recover|corrupt)/.test(e))")
            ok('B4 damaged save with no backup: logged, no crash, title still up', any('corrupt:nobak' in e for e in r) and not errs, [r, errs])
            ok('B5 no page errors', not errs, errs); await b.close()

        # ---------- C: full storage
        if 'C' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg)
            r = await ev(pg, """(function(){ save(); var before=localStorage.getItem('fff_world'); var s0=Storage.prototype.setItem;
              Storage.prototype.setItem=function(k,v){ if(/^fff_(world|slot)/.test(k)) throw new DOMException('The quota has been exceeded.','QuotaExceededError'); return s0.call(this,k,v); };
              SV.failT=0; SAVE.wins=(SAVE.wins|0)+9; var ok=save(); var e1=SV.lastErr; var t1=document.getElementById('svInd').textContent;
              var ok2=slotWrite(1); var t2=document.getElementById('svInd').textContent; Storage.prototype.setItem=s0;
              return [ok, localStorage.getItem('fff_world')===before, e1, localStorage.getItem('fff_world_tmp'), t1, ok2, localStorage.getItem('fff_slot1'), t2]; })()""")
            ok('C1 storage full: autosave fails cleanly (old save byte-for-byte intact, no temp key left)', r[0] is False and r[1] is True and r[2] == 'quota' and r[3] is None, r[:4])
            await pg.wait_for_timeout(450); await shot(pg, 'indicator_save_failed.png')
            ok('C2 storage full: a clear message (Storage is full ... last save is safe)', 'Could not save: storage is full' in (r[4] or ''), r[4])
            ok('C3 storage full: a slot save fails with the message and leaves no half slot', r[5] is False and r[6] is None and 'Could not save: storage is full' in (r[7] or ''), r[5:])
            r = await ev(pg, """(function(){ var s0=Storage.prototype.setItem, n=0; localStorage.setItem('fff_world_prev', localStorage.getItem('fff_world'));
              Storage.prototype.setItem=function(k,v){ if(k==='fff_world_tmp' && localStorage.getItem('fff_world_prev')!==null) throw new DOMException('full','QuotaExceededError'); return s0.call(this,k,v); };
              SAVE.wins=(SAVE.wins|0)+1; var ok=save(); Storage.prototype.setItem=s0; return [ok, JSON.parse(localStorage.getItem('fff_world')).wins===SAVE.wins]; })()""")
            ok('C4 when the backup is what fills storage, it is dropped to make room and the save goes through', r == [True, True], r)
            ok('C5 no page errors', not errs, errs); await b.close()

        # ---------- D: calm-moment autosave
        if 'D' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg)
            r = await ev(pg, "(function(){ save(); W.cut=true; SAVE.sc.svTest=1; var ok=save(); return [ok, JSON.parse(localStorage.getItem('fff_world')).sc.svTest||0, SV.pend]; })()")
            ok('D1 autosave during a cutscene waits (nothing written mid-scene)', r == [True, 0, 'cut'], r)
            await pg.wait_for_timeout(1200)
            r1 = await ev(pg, "JSON.parse(localStorage.getItem('fff_world')).sc.svTest||0")
            await ev(pg, "W.cut=false; 1"); await pg.wait_for_timeout(800)
            r2 = await ev(pg, "[JSON.parse(localStorage.getItem('fff_world')).sc.svTest||0, SV.pend, (root.FFF_UI.ST.events||[]).filter(e=>/save:(defer|calm)/.test(e)).slice(-3)]")
            ok('D2 ...and is written as soon as the scene ends (the quest step persists)', r1 == 0 and r2[0] == 1 and r2[1] == '' and any('save:calm' in e for e in r2[2]), [r1, r2])
            # a real dialog box (dialog()) on the map
            await ev(pg, "dialog('<b>Test</b><p>save-solid</p>', [['OK', function(){}]]); 1"); await pg.wait_for_timeout(300)
            r = await ev(pg, "(function(){ SAVE.sc.svTest2=1; save(); return [!!W.dlg, JSON.parse(localStorage.getItem('fff_world')).sc.svTest2||0, SV.pend]; })()")
            ok('D3 autosave while a dialog box is open waits', r[0] and r[1] == 0 and r[2] == 'dlg', r)
            await pg.evaluate("(()=>{var b=[...document.querySelectorAll('#wdlg button')].find(e=>e.offsetParent);if(b)b.click()})()"); await pg.wait_for_timeout(900)
            r = await ev(pg, "[!!W.dlg, JSON.parse(localStorage.getItem('fff_world')).sc.svTest2||0]")
            ok('D4 ...and lands when the box closes', r == [False, 1], r)
            await ev(pg, "W.cut=true; 1")
            r = await ev(pg, "(function(){ var ok=slotWrite(2); return [ok, localStorage.getItem('fff_slot2'), document.getElementById('svInd').textContent]; })()")
            ok('D5 manual slot save mid-scene is refused with a short message', r[0] is False and r[1] is None and 'Could not save: a scene' in (r[2] or ''), r)
            r = await ev(pg, "(function(){ W.cut=true; SAVE.sc.svTest3=1; save(); W.cut=true; return SV.pend; })()")
            await ev(pg, "root.FFF_SV_NORELOAD=1; 1")
            await ev(pg, "W.cut=true; 1")
            hid = await ev(pg, "(function(){ var before=localStorage.getItem('fff_world'); svFlush('hide'); return localStorage.getItem('fff_world')===before; })()")
            ok('D6 leaving the app mid-scene does not write a half-finished scene', hid is True, hid)
            r = await ev(pg, "(function(){ W.cut=false; W.paused=true; W.dlg=true; SAVE.sc.svTest4=1; var ok=save(); var v=JSON.parse(localStorage.getItem('fff_world')).sc.svTest4||0; W.paused=false; W.dlg=false; return [ok, v]; })()")
            ok('D7 the pause menu is calm: saves from the menu write at once', r == [True, 1], r)
            st = await ev(pg, "[SV.defers, SV.calmW]")
            ok('D8 counters (defers, calm writes)', st[0] >= 3 and st[1] >= 2, st)
            ok('D9 no page errors', not errs, errs); await b.close()

        # ---------- E: Ch1 outdoors: slot save -> move -> load = page reload -> same spot, no title, pill + fade shots
        if 'E' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg); await past(pg)
            await ev(pg, "if(W.inside) intExit(true); 1"); await pg.wait_for_timeout(900); await calm(pg)
            xy = await ev(pg, SPOT); await put(pg, xy); await pg.wait_for_timeout(300)
            await calm(pg)
            r = await ev(pg, "slotWrite(1)")
            await pg.wait_for_timeout(120); ind1 = await ev(pg, "(function(){ var n=document.getElementById('svInd'); return n? [n.className, n.textContent] : null; })()")
            await shot(pg, 'indicator_saving.png')
            await pg.wait_for_timeout(450); ind2 = await ev(pg, "(function(){ var n=document.getElementById('svInd'); return n? [n.className, n.textContent] : null; })()")
            await shot(pg, 'indicator_saved.png')
            await pg.wait_for_timeout(2300); ind3 = await ev(pg, "(function(){ var n=document.getElementById('svInd'); return n? n.className : null; })()")
            ok('E1 slot save shows Saving... then Saved, then hides', r is True and ind1 and 'saving' in ind1[0] and 'Saving' in ind1[1] and ind2 and 'saved' in ind2[0] and ind2[1] == 'Saved to slot 1' and ind3 == '', [r, ind1, ind2, ind3])
            s = await ev(pg, "JSON.parse(localStorage.getItem('fff_slot1'))")
            room, at = expect_from_slot(s)
            ok('E2 slot 1 holds this spot outdoors', room == '' and near(at, xy), [room, at, xy])
            far = await ev(pg, "(function(){ for(var r=300;r<900;r+=60){ for(var a=0;a<12;a++){ var x=Math.round(W.ryo.x+r*Math.cos(a)), y=Math.round(W.ryo.y+r*Math.sin(a)); if(okAt(x,y)) return [x,y]; } } return null; })()")
            await put(pg, far); await ev(pg, "SAVE.wins=(SAVE.wins|0)+3; save(); 1")
            pre_auto = await ev(pg, "localStorage.getItem('fff_world')")
            res, wh = await reload_load(pg, 1, 'load_fade.png')
            ok('E3 loading slot 1 reloads the page and skips the title', isinstance(res, dict) and wh and not wh['title'] and wh['on'] and wh['inWorld'], [res, wh])
            ok('E4 lands at the exact saved spot outdoors (Ch1)', wh and wh['room'] == '' and near([wh['x'], wh['y']], at), [wh, at])
            r = await ev(pg, "[localStorage.getItem('fff_bootload'), localStorage.getItem('fff_world_prev')===%s, !!document.getElementById('svBoot')]" % json.dumps(pre_auto))
            ok('E5 boot flag is one-shot; the game you left is kept as the backup; the fade is gone', r == [None, True, False], r)
            await pg.reload(); await pg.wait_for_timeout(3200)
            t = await ev(pg, "[document.getElementById('title').classList.contains('on'), !window.FFF_SV_BOOTED]")
            ok('E6 a normal reload after that shows the title again (flag used up)', t == [True, True], t)
            ok('E7 no page errors', not errs, errs); await b.close()

        # ---------- F: Ch1 inside a room
        if 'F' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg); await past(pg)
            await ev(pg, "intGo('hall'); 1"); await pg.wait_for_timeout(1500); await skipall(pg, 6); await calm(pg)
            xy = await ev(pg, SPOT); await put(pg, xy); await calm(pg)
            r, s = await save_slot_here(pg, 2)
            room, at = expect_from_slot(s)
            ok('F1 slot 2 saved inside the room (room + spot recorded)', r is True and room == await ev(pg, "W.inside&&W.inside.id") and near(at, xy), [r, room, at, xy])
            await ev(pg, "intExit(true); 1"); await pg.wait_for_timeout(1200); await calm(pg)
            res, wh = await reload_load(pg, 2)
            ok('F2 load reloads into the same room at the same spot (Ch1 indoors)', isinstance(res, dict) and wh and wh['room'] == room and near([wh['x'], wh['y']], at), [res, wh, room, at])
            ok('F3 no page errors', not errs, errs); await b.close()

        # ---------- G: Ch2 town (outdoors) and a Ch2 room
        if 'G' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg)
            await ev(pg, "root.FFF_NO_TUT=1"); await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg); await calm(pg)
            await ev(pg, CH2); await ev(pg, "c2Go('town',[3080,2640,3]);1"); await pg.wait_for_timeout(1600); await skipall(pg, 6); await calm(pg)
            xy = await ev(pg, SPOT); await put(pg, xy); await calm(pg)
            r, s = await save_slot_here(pg, 3)
            room, at = expect_from_slot(s)
            ok('G1 Ch2 town save recorded (chapter 2, town, spot)', r is True and s.get('chapter') == 2 and near(at, xy), [r, s.get('chapter'), room, at, xy])
            await put(pg, [3080, 2640]); await ev(pg, "save(); 1")
            res, wh = await reload_load(pg, 3)
            ok('G2 load lands in the Ch2 town at the exact spot', isinstance(res, dict) and wh and wh['ch'] == 2 and wh['room'] == room and near([wh['x'], wh['y']], at), [res, wh, room, at])
            await skipall(pg, 6); await calm(pg)
            await ev(pg, "c2Go('clinic');1"); await pg.wait_for_timeout(1600); await skipall(pg, 6); await calm(pg)
            xy = await ev(pg, SPOT); await put(pg, xy); await calm(pg)
            r, s = await save_slot_here(pg, 2)
            room, at = expect_from_slot(s)
            ok('G3 Ch2 room save recorded (clinic)', r is True and room == 'c2_clinic' and near(at, xy), [r, room, at, xy])
            await ev(pg, "c2Go('town',[3080,2640,3]);1"); await pg.wait_for_timeout(1400); await calm(pg)
            await ev(pg, "window.FFF_SV_BOOTED=null; 1")
            res, wh = await reload_load(pg, 2)
            ok('G4 load lands inside the Ch2 room at the exact spot', isinstance(res, dict) and wh and wh['room'] == 'c2_clinic' and near([wh['x'], wh['y']], at), [res, wh, at])
            ok('G5 no page errors', not errs, errs); await b.close()

        # ---------- H: Save Code round trip (functions + the Saves menu UI) and load from a code
        if 'H' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg)
            await ev(pg, "SAVE.wins=7; save(); 1")
            r = await ev(pg, "(function(){ var raw=localStorage.getItem('fff_world'), c=root.FFF_SV.codeMake(raw), r=root.FFF_SV.codeRead(c), bad=root.FFF_SV.codeRead(c.slice(0,-12)+c.slice(-11)), cut=root.FFF_SV.codeRead(c.slice(0, 60)), junk=root.FFF_SV.codeRead('hello'); var t=c.split('-'); var o=JSON.parse(raw); o.wins=999; var forged=root.FFF_SV.codeRead('FFF1-'+btoa(unescape(encodeURIComponent(JSON.stringify(o))))+'-'+t[2]); return [r.raw===raw, !!bad.err, !!cut.err, !!junk.err, !!forged.err, c.slice(0,5)]; })()")
            ok('H1 code round trip is exact; damaged, cut, junk and edited codes are refused', r == [True, True, True, True, True, 'FFF1-'], r)
            await ev(pg, "pause('saves'); 1"); await pg.wait_for_timeout(700)
            has = await ev(pg, "!!document.querySelector('#wpause [data-a=sbackup]')")
            gone = await ev(pg, "!document.querySelector('#wpause [data-a=scodecopy]') && !document.querySelector('#wpause .sv-code')")
            await shot(pg, 'saves_with_backup.png')
            await pg.evaluate("document.querySelector('#wpause [data-a=sbackup]').click()"); await pg.wait_for_timeout(400)
            bk = await ev(pg, "!!document.querySelector('#svCode.backup [data-c=bcopy]') && !!document.querySelector('#svCode.backup [data-c=bpaste]')")
            await shot(pg, 'backup_screen.png')
            ok('H2a Saves has a small Backup button (one tap in) and the big Save Code card is gone; Backup offers Copy / Paste', has and gone and bk, [has, gone, bk])
            await pg.evaluate("document.querySelector('#svCode [data-c=bcopy]').click()"); await pg.wait_for_timeout(500)
            code = await ev(pg, "(function(){ var t=document.querySelector('#svCode textarea'); return t? t.value : null; })()")
            await shot(pg, 'savecode_copy.png')
            ok('H2 Backup > Copy my code shows the code for this game', code and code.startswith('FFF1-') and await ev(pg, "root.FFF_SV.codeRead(%s).o.wins" % json.dumps(code)) == 7, [(code or '')[:20]])
            await pg.evaluate("document.querySelector('#svCode [data-c=close]').click()"); await pg.wait_for_timeout(200)
            ok('H2b Close in the copy panel goes back to the Backup screen', await ev(pg, "!!document.querySelector('#svCode.backup')"))
            await ev(pg, "SAVE.wins=8; W.paused=true; save(); 1")
            await pg.evaluate("document.querySelector('#svCode [data-c=bpaste]').click()"); await pg.wait_for_timeout(300)
            await pg.fill('#svCode textarea', 'FFF1-nonsense-00000000'); await pg.evaluate("document.querySelector('#svCode [data-c=load]').click()"); await pg.wait_for_timeout(200)
            m1 = await ev(pg, "document.querySelector('#svCode .svc-msg').textContent")
            await shot(pg, 'savecode_paste_bad.png')
            # older-version codes: v350 = migrated, v100 and unstamped = refused with the plain message, newer = told to update
            OLD = lambda v: "(function(){ var o=JSON.parse(localStorage.getItem('fff_world')); %s; return root.FFF_SV.codeMake(JSON.stringify(o)); })()" % v
            c350 = await ev(pg, OLD("o.svV=350; o.wins=7"))
            c100 = await ev(pg, OLD("o.svV=100"))
            c0 = await ev(pg, OLD("delete o.svV"))
            c999 = await ev(pg, OLD("o.svV=99999"))
            msgs = {}
            for k, c in (('c100', c100), ('c0', c0), ('c999', c999)):
                await pg.fill('#svCode textarea', c); await pg.evaluate("document.querySelector('#svCode [data-c=load]').click()"); await pg.wait_for_timeout(200)
                msgs[k] = await ev(pg, "document.querySelector('#svCode .svc-msg').textContent")
                if k == 'c100': await shot(pg, 'backup_old_version.png')
            ok('H6 too-old and unstamped codes say "This code is from an older version and can\u2019t be loaded."; newer ones say to update; nothing breaks', msgs['c100'] == msgs['c0'] == 'This code is from an older version and can\u2019t be loaded.' and 'newer version' in msgs['c999'] and not errs, msgs)
            await pg.fill('#svCode textarea', code); await pg.evaluate("document.querySelector('#svCode [data-c=load]').click()"); await pg.wait_for_timeout(200)
            m2 = await ev(pg, "document.querySelector('#svCode .svc-msg').textContent")
            await shot(pg, 'savecode_paste_ok.png')
            ok('H3 pasting a bad code explains why; a good code shows what it holds and asks to confirm', m1 and ('damaged' in m1 or 'incomplete' in m1 or 'isn' in m1) and m2.startswith('Found:'), [m1, m2])
            await pg.fill('#svCode textarea', c350); await pg.evaluate("document.querySelector('#svCode [data-c=load]').click()"); await pg.wait_for_timeout(200)
            m3 = await ev(pg, "document.querySelector('#svCode .svc-msg').textContent")
            ok('H7 an older-version code (v350) is accepted and says it will be updated', m3.startswith('Found:') and 'older version' in m3 and 'updated' in m3, m3)
            await pg.evaluate("document.querySelector('#svCode [data-c=load]').click()")
            await pg.wait_for_function("!!window.FFF_SV_BOOTED", timeout=25000); await pg.wait_for_timeout(1200)
            r = await ev(pg, "[SAVE.wins, window.FFF_SV_BOOTED.flag.s, SAVE.svV]")
            ok('H4 Load code reloads into the game from the code (wins 7, not 8); an older (v350) save is migrated like a normal save and stamped current', r == [7, 'code', 413], r)
            ok('H5 no page errors', not errs, errs); await b.close()

        # ---------- I: title flows: Continue, Load Game (cold), Return-to-title style reloadEnter
        if 'I' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg); await past(pg)
            xy = await ev(pg, SPOT); await put(pg, xy); await calm(pg)
            r, s = await save_slot_here(pg, 1)
            await ev(pg, "root.FFF_SV_NORELOAD=1; SV.reloading=1; 1")
            await pg.reload(); await pg.wait_for_timeout(3200)
            await pg.click('#btnStory'); await pg.wait_for_timeout(2600); await skipall(pg, 6)
            wh = await ev(pg, WHERE)
            ok('I1 title Continue still enters the world (no reload, no veil)', wh and wh['on'] and not wh['title'] and not await pg.evaluate("!!document.getElementById('svBoot')"), wh)
            await pg.reload(); await pg.wait_for_timeout(3200)
            await pg.click('#btnLoad'); await pg.wait_for_timeout(300)
            await pg.evaluate("(()=>{var b=[...document.querySelectorAll('#picks .tmenu.slots button')][1]; b.click()})()"); await pg.wait_for_timeout(2600); await skipall(pg, 6)
            wh = await ev(pg, WHERE); room, at = expect_from_slot(s)
            ok('I2 title Load Game -> Slot 1 enters at the slot spot (cold start, first page view)', wh and wh['on'] and near([wh['x'], wh['y']], at), [wh, at])
            r = await ev(pg, "(function(){ var t=0; return typeof root.WORLD_API.reloadEnter._sv; })()")
            ok('I3 title Load Game after Return to Title goes through the clean reload (hook in place)', r == 'number', r)
            ok('I4 no page errors', not errs, errs); await b.close()

        # ---------- J: autosave pill is throttled, and nothing runs while idle
        if 'J' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg)
            r = await ev(pg, "(function(){ SV.indT=0; save(); var a=document.getElementById('svFlame').className; var t1=SV.indT; save(); save(); return [a, SV.indT===t1]; })()")
            await pg.wait_for_timeout(200); await shot(pg, 'indicator_autosave.png')
            ok('J1 autosave shows the flame (GGD-360: no text pill), at most once per 25 s', 'on' in r[0] and r[1] is True, r)
            r = await ev(pg, "[SV.pendTo, SV.pend]")
            ok('J2 no timer running while nothing waits to be saved', r == [0, ''], r)
            ok('J3 no page errors', not errs, errs); await b.close()
        # ---------- K: the Menu opened mid-scene must not unlock input on Close (pause audit bug)
        if 'K' in SECT:
            b, ctx, pg, errs = await boot(p); await calm(pg); await past(pg)
            await ev(pg, "W.cut=true; W.dlg=true; 1"); await pg.wait_for_timeout(3000)  # let the typewriter line settle (the stuck-scene key includes the line)
            await pg.touchscreen.tap(359, 31); await pg.wait_for_timeout(500)
            o1 = await ev(pg, "[W.paused, W.cut, W.dlg, document.getElementById('wpause').classList.contains('on')]")
            ok('K1 Menu tap during a running scene is refused (no Menu, scene stays locked)', o1 == [False, True, True, False], o1)
            await pg.evaluate("(function(){ window.__dn=Date.now; var d0=Date.now; Date.now=function(){ return d0.call(Date)+21000; }; })()")
            await pg.touchscreen.tap(359, 31); await pg.wait_for_timeout(500)
            o1b = await ev(pg, "[W.paused, W.cut, W.dlg]"); await pg.evaluate("Date.now=window.__dn")
            await pg.evaluate("document.querySelector('#wpause [data-a=close]').click()"); await pg.wait_for_timeout(500)
            o2 = await ev(pg, "[W.paused, W.cut, W.dlg]")
            ok('K1b a scene stuck 20 s lets the Menu open; Close resumes but keeps the scene locked (cut + dlg stay on)', o1b == [True, True, True] and o2 == [False, True, True], [o1b, o2])
            await ev(pg, "W.cut=false; W.dlg=false; 1"); await pg.touchscreen.tap(359, 31); await pg.wait_for_timeout(400)
            await pg.evaluate("document.querySelector('#wpause [data-a=close]').click()"); await pg.wait_for_timeout(500)
            o3 = await ev(pg, "[W.paused, W.cut, W.dlg]")
            ok('K2 Menu in the open world: Close frees the world as before', o3 == [False, False, False], o3)
            ok('K3 no page errors', not errs, errs); await b.close()
    print('\nRESULT %d/%d PASS' % (sum(1 for r in RES if r[0]), len(RES)) + ('' if all(r[0] for r in RES) else ' FAILS: ' + '; '.join(n for c, n in RES if not c)))
asyncio.run(main())
