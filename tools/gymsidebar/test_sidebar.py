#!/workspace/pwenv/bin/python3
"""gym-sidebar play-through. usage: [PT_SPEED=4] test_sidebar.py <tree> <port> <shotdir> [shots]
A: barred door art + no glints, no notice from afar; B: Ryo notices once when near; C: tap 'Slide the bar' -> slide/clank/open events in order,
door open + bar on floor; D: room re-entry and reload keep it open (no tag, no glint); E: walk out the door to the yard and back in;
F: fresh save, walk straight into the door -> slide then exit. 0 page errors, 0 console errors."""
import sys, os, asyncio, json
sys.path.insert(0, '/workspace/ch1build/run'); import speed
sys.path.insert(0, '/workspace/ch1build/wt_int/tools/escint'); import harness as H
ROOT, PORT, SD = sys.argv[1], int(sys.argv[2]), sys.argv[3]; SHOTS = len(sys.argv) > 4
os.makedirs(SD, exist_ok=True); RES = []
PGS = []
def ok(n, c, x=''):
    if isinstance(x, dict) and x.get('bat'): c = False; x = dict(x, why='IN A BATTLE')
    RES.append((bool(c), n)); print(('PASS ' if c else 'FAIL ') + n + ('' if c else ' :: ' + str(x)[:300]), flush=True)
ADV = """()=>{var b=[...document.querySelectorAll('button')].find(x=>/^\\W*(Next|OK|Nice|Continue|Got it|Let|Close|Skip)/.test((x.textContent||'').trim())&&x.offsetParent);if(b){b.click();return 1}return 0}"""
async def drain(pg, n=60):
    for i in range(n):
        c = await pg.evaluate(ADV)
        if not c and not await H.ev(pg, "!!(W.dlg||W.cut||W.busy||W.fading)"):
            await pg.wait_for_timeout(900)
            if not await pg.evaluate(ADV) and not await H.ev(pg, "!!(W.dlg||W.cut||W.busy||W.fading)"): return
        await pg.wait_for_timeout(350)
async def tp(pg, x, y): await H.ev(pg, "W.camFocus=null;W.path=[];W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)};resetTrail(%d,%d,3);camera(true);1" % (x, y, x - 50, y + 40, x, y))
EVS = "FFF_UI.ST.events.filter(function(e){return /gym:side|glint:err/.test(e)})"
ST = "(function(){try{FFF_GLINT.sync()}catch(e){};var e=W.gkSideEl;return {bat:!!(FFF_UI.ST.inGame),room:gymRoom(),bolt:gymS().e.sidebolt|0,saw:gymS().e.sidesaw|0,cls:e?e.className:null,tag:(W.tagL||[]).some(function(t){return t.lab==='Slide the bar'}),gl:FFF_GLINT.S.key.slice(0,FFF_GLINT.S.n).filter(function(k){return /^gkbar/.test(k)}).length}})()"
CLR = "(function(){var n=0;(W.dgF||[]).forEach(function(f){try{gymS().f[f.key]=1;f.s.el.remove()}catch(e){}n++});W.dgF=[];return n})()"
async def enter_side(pg, x=700, y=450):
    await H.ev(pg, "W.camFocus=null;gymGo('side',lw(GYMG.side,[%d,%d]));1" % (x, y)); await H.ev(pg, CLR); await pg.wait_for_timeout(2200); await drain(pg); await H.ev(pg, CLR)
    await tp(pg, x, y); await pg.wait_for_timeout(900); await drain(pg); await tp(pg, x, y); await pg.wait_for_timeout(700)
async def run(p):
    b, ctx, pg, errs = await H.boot(p, PORT); cons = []
    pg.on('console', lambda m: cons.append(m.text[:200]) if m.type == 'error' else None)
    await speed.bike_1x(pg)
    await H.ch1_ready(pg, 1440, 3300)
    await H.ev(pg, "SAVE.gouki=0;SAVE.ch1=0;var S=gymS();delete S.e.sidebolt;delete S.e.sidesaw;gkH().def.e3='obey';save();FFF_UI.ST.events.length=0;1")
    await enter_side(pg, 640, 450)
    s = await H.ev(pg, ST); ok('A1 in the Side Court, bar across the door, tag up', s['room'] == 'side' and not s['bolt'] and s['tag'] and 'open' not in s['cls'], s)
    ok('A2 barred door remains interactive without glints', s['gl'] == 0 and s['tag'], s)
    ok('A3 no notice from across the room', not s['saw'], s)
    art = await pg.evaluate("()=>{var e=document.querySelector('.wprop.gkside');return e?{n:e.querySelectorAll('s,u,em,b').length,bar:e.querySelector('b').getBoundingClientRect().width,door:e.getBoundingClientRect().width}:null}")
    ok('A4 painted door: frame, leaf, 2 brackets, bar wider than the door', art and art['n'] >= 5 and art['bar'] > art['door'], art)
    # walk toward the door (real path walk)
    await H.ev(pg, "W.camFocus=null;1")
    await pg.evaluate("()=>window.__ev('W.path=[];W.ryo.x=880;W.ryo.y=450;place(W.ryo,0);camera(true);1')")
    await pg.wait_for_timeout(300)
    await H.ev(pg, CLR)
    for i in range(30):
        if (await H.ev(pg, ST))['saw']: break
        await H.ev(pg, "W.ryo.x=Math.min(1000,W.ryo.x+12);place(W.ryo,0);1"); await pg.wait_for_timeout(120)
    await pg.wait_for_timeout(500)
    print("dbg", await H.ev(pg, "({on:W.on,ru:W.runUp,busy:W.busy,pan:W.pan,cut:W.cut,forced:W.forced,paused:W.paused,fading:W.fading,lying:W.lying,e3s:W.gkE3&&Object.keys(W.gkE3).join(),e3:!!W.gkE3,haul:!!W.gkHaul,cool:W.cool,live:tagsLive(),pend:!!W.libPend,near:gkBarNear(),r:[W.ryo.x,W.ryo.y],dlg:W.dlg,fight:!!W.dgFight})"))
    s = await H.ev(pg, ST); ok('B1 Ryo notices the bar once when near', s['saw'] == 1 and 'world:gym:side:bar:saw' in await H.ev(pg, EVS), [s, await H.ev(pg, EVS)])
    await pg.wait_for_timeout(700)
    pop = await pg.evaluate("()=>[...document.querySelectorAll('div')].filter(d=>d.offsetParent&&/steel bar across/.test(d.textContent||'')&&d.children.length<8).length")
    ok('B2 Ryo\'s line is on screen', pop > 0, pop)
    ok('B0 no battle while noticing', not await H.ev(pg, "!!FFF_UI.ST.inGame"))
    if SHOTS: await pg.screenshot(path=f'{SD}/2_ryo_notices.png')
    await pg.wait_for_timeout(3500); await drain(pg, 10)
    await H.ev(pg, CLR); await tp(pg, 975, 470); await pg.wait_for_timeout(1500)
    if SHOTS:
        ok('A5 no battle at the barred-door shot', not await H.ev(pg, "!!FFF_UI.ST.inGame"))
        await H.ev(pg, "FFF_GLINT.S.force=3;1"); await pg.wait_for_timeout(250); await pg.screenshot(path=f'{SD}/1_barred_door_sparkle.png'); await H.ev(pg, "FFF_GLINT.S.force=-1;1")
    n_saw = len([e for e in await H.ev(pg, EVS) if e.endswith('bar:saw')])
    ok('B3 notice fires only once', n_saw == 1, n_saw)
    # tap the tag
    await H.ev(pg, CLR); await tp(pg, 1000, 455); await pg.wait_for_timeout(900)
    lab = await pg.evaluate("()=>[...document.querySelectorAll('#wtags *, #wv *')].filter(x=>x.offsetParent&&x.children.length===0&&/Slide the bar/.test(x.textContent||'')).length")
    ok('C0 no Slide the bar label renders', lab == 0, lab)
    nr = await H.ev(pg, "(function(){var t=tagNear();return t?t.key:null})()")
    ok('C0n the normal interact action targets the bar when near', nr and nr.endswith(':gkbolt'), nr)
    if SHOTS:
        await H.ev(pg, CLR); ok('C0s no battle at the no-label shot', not await H.ev(pg, "!!FFF_UI.ST.inGame"))
        await H.ev(pg, "FFF_GLINT.S.force=3;1"); await pg.wait_for_timeout(250); await pg.screenshot(path=f'{SD}/5_barred_door_no_label.png'); await H.ev(pg, "FFF_GLINT.S.force=-1;1")
    await tp(pg, 860, 470); await pg.wait_for_timeout(700)
    tg = await pg.evaluate("()=>{var e=document.querySelector('.wprop.gkside b');if(!e)return null;var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]}")
    box = await H.ev(pg, "(function(){var t=(W.tagL||[]).find(function(t){return /gkbolt/.test(t.key)});if(!t||!t.el)return null;var r=t.el.getBoundingClientRect();return [r.width,r.height]})()")
    print('bar', tg, 'tap box', box)
    ok('C0t tap target is generous (>= 60x150 px on screen)', box and box[0] >= 60 and box[1] >= 150, box)
    if tg: await pg.touchscreen.tap(tg[0], tg[1])
    ok('C0b no battle at the tap', not await H.ev(pg, "!!FFF_UI.ST.inGame"))
    await pg.wait_for_timeout(480)
    if SHOTS: await pg.screenshot(path=f'{SD}/3_mid_slide.png')
    await pg.wait_for_timeout(2600)
    e = await H.ev(pg, EVS); seq = [x for x in e if ':bar:' in x and not x.endswith('saw')]
    ok('C1 unbolt -> slide -> clank -> open in order', seq == ['world:gym:side:bar:tap', 'world:gym:side:bar:slide', 'world:gym:side:bar:clank', 'world:gym:side:bar:open'] and 'world:gym:side:unbolt' in e and 'world:gym:side:out' not in e, e)
    await drain(pg); await pg.wait_for_timeout(600)
    s = await H.ev(pg, ST); ok('C2 door open, saved, tag and glints gone', s['bolt'] == 1 and 'open' in s['cls'] and not s['tag'] and s['gl'] == 0, s)
    bar = await pg.evaluate("()=>{var e=document.querySelector('.wprop.gkside b');return getComputedStyle(e).transform}")
    ok('C3 bar sits on the floor (moved off the door)', bar and bar != 'none', bar)
    if SHOTS:
        await tp(pg, 900, 500); await pg.wait_for_timeout(1200); ok('C4 no battle at the open-door shot', not await H.ev(pg, "!!FFF_UI.ST.inGame")); await pg.screenshot(path=f'{SD}/4_door_open_bar_removed.png')
    # D: leave and come back + reload
    await H.ev(pg, "gymGo('concourse');1"); await pg.wait_for_timeout(1800); await drain(pg)
    await enter_side(pg, 900, 450)
    s = await H.ev(pg, ST); ok('D1 re-entry: door still open, bar still down, no tag/glint', s['bolt'] == 1 and 'open' in s['cls'] and 'slide' not in s['cls'] and not s['tag'] and s['gl'] == 0, s)
    await pg.reload(); await pg.wait_for_timeout(3500); await pg.evaluate("WORLD_API.enter(false)"); await pg.wait_for_timeout(2500); await H.skipall(pg, 6); await drain(pg)
    await H.ev(pg, "SAVE.gouki=0;SAVE.ch1=0;1"); await enter_side(pg, 900, 450)
    s = await H.ev(pg, ST); ok('D2 after reload: still open (persists in save)', s['room'] == 'side' and s['bolt'] == 1 and 'open' in s['cls'], s)
    # E: out to the yard and back in
    await H.ev(pg, "FFF_UI.ST.events.length=0;gymDoor('gE');1"); await pg.wait_for_timeout(2500); await drain(pg)
    out = await H.ev(pg, "({inside:W.inside&&W.inside.id||null})"); ok('E1 the side door takes Ryo out to the yard', out['inside'] is None and 'world:gym:side:out' in await H.ev(pg, EVS), [out, await H.ev(pg, EVS)])
    await H.ev(pg, "var e=ENTS.find(function(q){return q&&q.to==='gymside'});W.ryo.x=e.at?e.at[0]:W.ryo.x;W.ryo.y=e.at?e.at[1]:W.ryo.y;gkSideIn();1"); await pg.wait_for_timeout(2500); await drain(pg)
    s = await H.ev(pg, ST); ok('E2 back in through the side door, still open', s['room'] == 'side' and 'open' in (s['cls'] or '') and 'world:gym:side:in' in await H.ev(pg, EVS), [s, await H.ev(pg, EVS)])
    # F: fresh, walk straight into the door
    await H.ev(pg, "var S=gymS();delete S.e.sidebolt;S.e.sidesaw=1;save();1"); await enter_side(pg, 900, 450)
    await H.ev(pg, "FFF_UI.ST.events.length=0;gymDoor('gE');1"); await pg.wait_for_timeout(2600); await drain(pg)
    e = await H.ev(pg, EVS); s = await H.ev(pg, ST)
    ok('F1 walking into the barred door slides the bar off in place (stays inside)', 'world:gym:side:bar:open' in e and 'world:gym:side:out' not in e and s['room'] == 'side' and s['bolt'] == 1, [s, e])
    await H.ev(pg, "FFF_UI.ST.events.length=0;gymDoor('gE');1"); await pg.wait_for_timeout(2600); await drain(pg)
    e = await H.ev(pg, EVS); ok('F2 then the open door takes Ryo out', 'world:gym:side:out' in e and not (await H.ev(pg, "W.inside&&W.inside.id||null")), e)
    await H.ev(pg, "var S=gymS();delete S.e.sidebolt;S.e.sidesaw=1;save();1"); await enter_side(pg, 980, 460); await H.ev(pg, CLR)
    await tp(pg, 990, 455); await pg.wait_for_timeout(600); print('G pre', await H.ev(pg, "({live:tagsLive(),near:(tagNear()||{}).key,dlg:W.dlg})"))
    await H.ev(pg, "FFF_UI.ST.events.length=0;interact();1"); await pg.wait_for_timeout(2600); await drain(pg)
    s = await H.ev(pg, ST); e = await H.ev(pg, EVS)
    ok('G1 walk up + interact action slides the bar off', s['bolt'] == 1 and 'open' in s['cls'] and 'world:gym:side:bar:clank' in e, [s, e])
    fps = await pg.evaluate("()=>new Promise(r=>{var n=0,t0=performance.now();function f(){n++;if(performance.now()-t0<1000)requestAnimationFrame(f);else r(n)}requestAnimationFrame(f)})")
    print('rAF frames in 1s (game clock):', fps)
    ok('Z1 0 page errors', not errs, errs[:3]); ok('Z2 0 console errors', not cons, cons[:3])
    await b.close()
async def m():
    H.serve(ROOT, PORT)
    async with H.async_playwright() as p: await run(p)
    print('RESULT %d/%d' % (sum(1 for r in RES if r[0]), len(RES)))
asyncio.run(m())
