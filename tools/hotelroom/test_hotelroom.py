#!/workspace/pwenv/bin/python3
"""Kitsune Hotel lobby / rent a room / elevator ride tests (v6.5.68 hotelroom, Erik t781u + t783u).
  1 bubble: the clerk's Talk bubble sits above her head (not on the desk), and still above it after a rebuild
  2 object: no separate rest object / tag / spot at the desk any more
  3 offer: tapping her bubble opens her conversation with 'Rent a room' + 'Not now'; Not now changes nothing; unaffordable / rested / booked disable it
  4 ride (Erik t877u): Ryo and Aoi walk to the elevator, the doors open, they walk into the car, the doors close IN FRONT of them (door layer
          above their sprites, so they are hidden), the departure ding, black, the rest meter (#wrest moon + green bar) runs while the screen is
          black, then the DIFFERENT arrival chime, fade up on the upper floor with the doors shut and them inside, the doors open, they step out
          and stand just outside facing down; the rest applies (HP/SP full, yen -40, once per cycle); taps locked and walk locked throughout
  5 release: no lock / bars / skip button / fade layer / cut runner left; camera free; Ryo can walk; hallway elevator takes them back down
  6 skip: the Skip button (>= 44 px) goes dark, rests in the dark, and lands them outside the upper-floor doors with the same rest result
  7 lines: every bond path (fierce / strategic / balanced) has >= 3 variants, each plays with the right speakers, and each variant is reachable
Usage: test_hotelroom.py [index.html]   (FFD_INDEX also works)"""
import asyncio, sys, os
from pathlib import Path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import h
# Default to this repo's index (tools/hotelroom/h.py used to point at a stale
# /workspace/fff-testenv/out/v6568/hotelroom copy). argv[1] or FFD_INDEX still override.
h.INDEX = Path(sys.argv[1] if len(sys.argv) > 1 else os.environ.get('FFD_INDEX') or (Path(__file__).resolve().parents[2] / 'index.html'))
print('hotelroom index', h.INDEX, flush=True)
OUT = os.environ.get('OUT', '/workspace/fff-testenv/out/v6568/hotelroom_shots/test')
RES = []
def check(name, ok, info=None):
    RES.append((name, bool(ok), info))
    extra = ''
    if info is not None:
        extra = ((' -- ' if not ok else ' (') + str(info) + ('' if not ok else ')'))
    print(('PASS ' if ok else 'FAIL ') + name + extra, flush=True)
DESK = 'c2_nq_hotel:nq_hotel_desk'
async def setup(g, hp=10, items=300, path=None):
    await g.boot()
    await g.ev("(function(){ var S=c2S(); S.cyc=S.cyc|0; S.rest6=null; SAVE.hp=%d; SAVE.sp=3; SAVE.items=%d; try{var o=other(SAVE.act); SAVE.chars=SAVE.chars||{}; (SAVE.chars[o]=SAVE.chars[o]||{}).sp=2;}catch(e){} %s save(); hud(); })()" % (hp, items, ("SAVE.bond.path='%s';" % path) if path else ''))
    # Let c2Enter finish its walk-in first; placing during the arrival
    # gets snapped back to the door, so the later desk tap only starts a walk.
    await g.enter('hotel')
    await stand_at_desk(g)
async def next_tap(g):
    c = await g.pg.evaluate(h.NX)
    if c: await g.pg.touchscreen.tap(*c); return True
    return False
async def wait_idle(g, n=25):
    st = None
    for _ in range(n):
        st = await g.ev("(function(){ return [c2Room(), !!(W.busy||W.cut||W.fading||W.scr), Math.round(W.ryo&&W.ryo.x||0), Math.round(W.ryo&&W.ryo.y||0)] })()")
        if st and st[0] in ('hotel', 'c2_nq_hotel') and not st[1]:
            return st
        await g.wait(200)
    return st
async def stand_at_desk(g):
    """Wait out c2Enter's walk-in, then pin Ryo at the desk Talk point (re-pin if the enter snapback wins the first race)."""
    await wait_idle(g)
    js = "(function(){ W.path=[]; W.busy=false; W.cut=false; if(W.ryo){W.ryo.x=640;W.ryo.y=400;place(W.ryo,0);} if(W.aoi){W.aoi.x=570;W.aoi.y=430;place(W.aoi,0);} camera(true); return [Math.round(W.ryo.x),Math.round(W.ryo.y),c2Room()] })()"
    await g.ev(js)
    await g.wait(250)
    pos = await g.ev(js)
    await g.wait(150)
    return pos
async def tap_desk(g):
    """Stand at the desk Talk point and tap the bubble (a DOM click is not a trusted pointer)."""
    pos = await stand_at_desk(g)
    box = await g.ev("""(function(){ var b=document.querySelector('#wtags .wtag[data-k="%s"]'); if(!b) return null; var t=b.getBoundingClientRect(); return [t.x+t.width/2, t.y+t.height/2] })()""" % DESK)
    if not box: return None
    await g.tap(*box)
    for _ in range(15):
        if await g.ev("!!document.querySelector('#wdlg.on')||!!document.querySelector('#wdlg button')"):
            break
        await g.wait(200)
    await g.wait(500)  # tagUse arms the dialog for 380 ms (W.dlgArm): earlier taps on its buttons are ignored
    return box
async def click_dlg(g, pat):
    """Trusted tap on a #wdlg button; wait out the dialog arm and retry. Return False if it is not on screen (no crash)."""
    closes = bool(__import__('re').search(r'Not now|not now', pat))
    for _ in range(8):
        box = await g.ev("""(function(){ var re=/%s/; var b=[...document.querySelectorAll('#wdlg button')].find(function(b){return re.test(b.textContent)}); if(!b) return null;
          var arm = (typeof dlgArm === 'function' && dlgArm()) || (W.dlgArm && performance.now() < W.dlgArm) || (W.choiceGuardUntil && performance.now() < W.choiceGuardUntil);
          if (arm) return 'arm';
          var t=b.getBoundingClientRect(); return [t.x+t.width/2, t.y+t.height/2] })()""" % pat)
        if box == 'arm':
            await g.wait(80); continue
        if not box:
            return False
        await g.tap(*box); await g.wait(250)
        if closes:
            if await g.ev("!document.querySelector('#wdlg.on')"):
                return True
            await g.wait(200)
            if await g.ev("!document.querySelector('#wdlg.on')"):
                return True
            continue
        return True
    return False
async def drive(g, secs=60, stop="!FFF_HR.running()", tap=True):
    for i in range(int(secs * 4)):
        if await g.ev(stop): return True
        if tap: await next_tap(g)
        await g.wait(250)
    return False
STATE = "[c2Room(), !!W.cut, !!W.dlg, !!W.busy, W.scr|0, !!W.pan, !!document.getElementById('hrskip'), !!document.getElementById('hrfade')&&document.getElementById('hrfade').style.opacity!=='0', !!document.querySelector('#wcinb.on'), !!W.cutRun, FFF_HR.running()]"
async def main():
    async with h.Game(out=OUT) as g:
        await setup(g)
        check('boot: FFF_HR loaded, upper-floor room defined', await g.ev("!!root.FFF_HR && !!INT.c2_nq_hup && typeof PAINT==='undefined' ? true : (!!root.FFF_HR && !!INT.c2_nq_hup)"))
        # 1 bubble over her head
        r = await g.ev("""(function(){ var b=document.querySelector('#wtags .wtag[data-k="%s"]'); if(!b) return null; var sp=b.querySelector('span'); var q=sp.getBoundingClientRect(), c=W.c2n.nq, e=c.el.getBoundingClientRect(), t=b.getBoundingClientRect();
            return {bub:[q.x,q.y,q.width,q.height], clerk:[e.x,e.y,e.width,e.height], tag:[t.x,t.y], cls:b.className, hit:[getComputedStyle(b,'::before').width,getComputedStyle(b,'::before').height]} })()""" % DESK)
        ok = r and r['bub'][1] + r['bub'][3] <= r['clerk'][1] + 6 and abs((r['bub'][0] + r['bub'][2] / 2) - (r['clerk'][0] + r['clerk'][2] / 2)) < 14
        check('bubble: sits above the clerk\'s head, centred on her', ok, r)
        check('bubble: tap area >= 44 px', r and float(r['hit'][0][:-2]) >= 44 and float(r['hit'][1][:-2]) >= 44, r and r['hit'])
        await g.shot('lobby_bubble')
        # 2 old object gone
        r2 = await g.ev("[INT.c2_nq_hotel.spots.map(function(s){return s.id}), [...document.querySelectorAll('#wtags .wtag')].map(function(b){return b.dataset.k}), typeof ACT!=='undefined' && ACT.j6_rest_kh ? 1 : 0]")
        check('object: no separate rest spot or tag at the desk', 'j6_rest_kh' not in r2[0] and not any('rest_kh' in k for k in r2[1]), r2)
        # 3 offer
        await tap_desk(g)
        info = await g.ev("""(function(){ return {btn:[...document.querySelectorAll('#wdlg button')].map(function(b){return [b.textContent.trim(), b.disabled]}), on:!!document.querySelector('#wdlg.on'), dlg:!!W.dlg, restLeft:!!(FFF_S2P6&&FFF_S2P6.restLeft), ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y)], room:c2Room()} })()""")
        btn = info.get('btn') if isinstance(info, dict) else info
        check('offer: desk conversation has Rent a room + Not now', isinstance(btn, list) and len(btn) == 2 and 'Rent a room' in btn[0][0] and '\u00a540' in btn[0][0] and btn[1][0] == 'Not now' and not btn[0][1], info)
        await g.shot('offer', hush=False)
        # a far bubble tap walks Ryo up to the counter and opens her conversation (no "Move closer")
        await click_dlg(g, 'Not now'); await g.wait(300)
        await g.ev("(function(){ W.path=[]; W.ryo.x=640; W.ryo.y=600; place(W.ryo,0); camera(true); return 1 })()"); await g.wait(400)
        fb = await g.ev("""(function(){ var b=document.querySelector('#wtags .wtag[data-k="%s"]'); if(!b) return null; var t=b.getBoundingClientRect(); return [t.x+t.width/2, t.y+t.height/2] })()""" % DESK)
        if fb: await g.tap(*fb)
        far = None
        for _ in range(25):
            far = await g.ev("[!!document.querySelector('#wdlg.on button'), Math.round(W.ryo.x), Math.round(W.ryo.y)]")
            if far[0]: break
            await g.wait(200)
        check('offer: a bubble tap from across the lobby walks up and opens her conversation', far and far[0], far)
        hp0 = await g.ev("[SAVE.hp, SAVE.items]")
        clicked = await click_dlg(g, 'Not now')
        st = await g.ev(STATE + ".concat([SAVE.hp, SAVE.items])")
        check('offer: Not now leaves HP / yen alone and releases input', clicked and st[3 + 3 - 3] is False and st[-2:] == hp0 and not st[1] and not st[2], st)
        for label, hp, items, cyc in [('poor', 10, 5, 0), ('rested', None, 300, 0), ('booked', 10, 300, 1)]:
            await g.ev("(function(){ var S=c2Cyc(); S.rest6=%s; SAVE.items=%d; if(%s===null){SAVE.hp=MAXHP;SAVE.sp=SPMAX; try{var o=other(SAVE.act); SAVE.chars=SAVE.chars||{}; var pc=SAVE.chars[o]||(SAVE.chars[o]={}); pc.sp=SPMAX; pc.hp=MAXHP;}catch(e){}} else SAVE.hp=%s; })()" % ('S.cyc|0' if cyc else 'null', items, 'null' if hp is None else '1', 'MAXHP' if hp is None else hp))
            await g.ev("FFF_HR.desk('Quiet night.')"); await g.wait(300)
            b = await g.ev("(function(){ return {btn:[...document.querySelectorAll('#wdlg button')].map(function(b){return [b.textContent.trim(), b.disabled]}), left:FFF_S2P6.restLeft(), full:FFF_S2P6.restFull(), rest6:c2Cyc().rest6, cyc:c2Cyc().cyc, hp:SAVE.hp, sp:SAVE.sp} })()")
            check('offer: Rent is disabled when %s' % label, b and b.get('btn') and b['btn'][0][1] is True, b)
            if not await click_dlg(g, 'Not now'):
                check('offer: Not now visible when %s' % label, False, b)
        await g.ev("(function(){ var S=c2S(); S.rest6=null; SAVE.hp=10; SAVE.sp=3; SAVE.items=300; try{var o=other(SAVE.act); SAVE.chars[o].sp=2;}catch(e){} save(); hud(); })()")
        # 4 ride
        await tap_desk(g)
        if not await click_dlg(g, 'Rent a room'):
            check('ride: Rent a room was on the desk conversation', False, await g.ev("[...document.querySelectorAll('#wdlg button')].map(function(b){return b.textContent.trim()})"))
        await drive(g, 3, stop="FFF_HR.running()", tap=False)
        log = []; seen = {'btn': False, 'open': False, 'inlift': False, 'black': False, 'up': False}; t0 = asyncio.get_event_loop().time(); skipbox = None
        snap = {}
        while asyncio.get_event_loop().time() - t0 < 70:
            p = await g.ev("""(function(){ var L=document.getElementById('hrlift'), f=document.getElementById('hrfade'), sb=document.getElementById('hrskip'); var lp=L&&L.firstChild&&L.firstChild.style.transform;
              return {room:c2Room(), r:[Math.round(W.ryo.x),Math.round(W.ryo.y),W.ryo.dir], a:[Math.round(W.aoi.x),Math.round(W.aoi.y),W.aoi.dir], doors:lp, black:f?f.style.opacity:null, snd:(FFF_HR.snd||[]).join(','), run:FFF_HR.running(), rest:!!document.querySelector('#wrest.on'), restZ:(function(){var o=document.getElementById('wrest'); return o?+getComputedStyle(o).zIndex:0})(), fadeZ:f?+getComputedStyle(f).zIndex:0,
              cut:!!W.cut, hidR:(function(){ if(!L||!W.ryo.el) return null; var z=+getComputedStyle(L).zIndex, rz=+W.ryo.el.style.zIndex, az=+W.aoi.el.style.zIndex; return [z, rz, az]; })(), skip:sb?sb.getBoundingClientRect().toJSON():null, plate:!!document.getElementById('hrplate'), dlg:!!document.querySelector('#wdlg.on')} })()""")
            p['t'] = round(asyncio.get_event_loop().time() - t0, 2); log.append(p)
            if p['plate']: seen['btn'] = True
            if p['doors'] and 'translateX(-' in p['doors']: seen['open'] = True
            if p['room'] == 'hotel' and p['r'][1] <= 232 and p['r'][0] > 995: seen['inlift'] = True
            if p['black'] == '1': seen['black'] = True; snap.setdefault('black_t', p['t'])
            if p['room'] == 'hup': seen['up'] = True
            if p['room'] == 'hotel' and seen['inlift'] and p['doors'] == 'translateX(0px)' and p['hidR'] and p['black'] in (None, '0', '') and 'closed_lobby' not in snap:
                snap['closed_lobby'] = p['hidR']; snap['closed_pos'] = [p['r'][:2], p['a'][:2]]; await g.wait(800); await g.pg.screenshot(path=str(g.out / 'lobby_doors_closed.png'))
            if p['rest']:
                snap.setdefault('rest_t', p['t']); snap['rest_end'] = p['t']; snap.setdefault('rest_black', []).append(p['black']); snap.setdefault('rest_z', [p['restZ'], p['fadeZ']]); snap.setdefault('rest_room', p['room'])
                if 'rest_shot' not in snap: snap['rest_shot'] = 1; await g.pg.screenshot(path=str(g.out / 'rest_in_dark.png'))
            if p['room'] == 'hup' and p['black'] == '0' and not p['rest'] and 'up_open_t' not in snap and p['doors'] and 'translateX(-' in p['doors']:
                snap['up_open_t'] = p['t']; snap['up_open_pos'] = p['r'][1]
            if p['run'] and not p['cut']: snap['uncut'] = p['t']
            if p['run'] and not p['dlg'] and ('tap_walk' not in snap and seen['open'] or 'tap_rest' not in snap and p['rest']):
                k = 'tap_rest' if p['rest'] else 'tap_walk'; q0 = await g.ev("[Math.round(W.ryo.x), Math.round(W.ryo.y)]")
                await g.tap(80, 640); await g.wait(120)
                snap[k] = await g.ev("[W.path.length, !!W.arrive, FFF_HR.running()]")
            if p['skip'] and not skipbox: skipbox = p['skip']
            if 'dep' in p['snd'] and 'dep_t' not in snap: snap['dep_t'] = p['t']
            if 'arr' in p['snd'] and 'arr_t' not in snap: snap['arr_t'] = p['t']
            if p['room'] == 'hup' and not p['dlg'] and p['black'] == '0' and 'out_shot' not in snap and abs(p['r'][1] - 296) < 3 and abs(p['a'][1] - 300) < 3:
                snap['out_shot'] = p['t']; await g.pg.screenshot(path=str(g.out / 'upper_floor_out.png'))
            if 'doors_shot' not in snap and p['doors'] and 'translateX(-' in p['doors']: snap['doors_shot'] = 1; await g.pg.screenshot(path=str(g.out / 'lobby_doors_open.png'))
            if not p['run']: break
            await next_tap(g); await g.wait(120)
        check('ride: Ryo walks to the call plate and presses it (plate lights)', seen['btn'])
        check('ride: the elevator doors open', seen['open'])
        check('ride: they step into the car', seen['inlift'])
        check('ride: departure ding, then black', 'dep_t' in snap and 'black_t' in snap and snap['dep_t'] <= snap['black_t'] + 0.3, snap)
        check('ride: arrival chime is a different sound from the departure ding, played on the way back up', 'arr_t' in snap and snap['arr_t'] > snap.get('dep_t', 99) and (await g.ev("FFF_HR.snd.join(',')")) == 'dep,arr', snap)
        cz = snap.get('closed_lobby')
        check('ride: the doors close in front of them (door layer above both sprites in the car)', cz and cz[0] > cz[1] and cz[0] > cz[2] and all(q[1] <= 232 for q in snap['closed_pos']), (cz, snap.get('closed_pos')))
        blk = [p for p in log if p['black'] == '1']; dark = (blk[-1]['t'] - blk[0]['t']) if blk else 0
        check('ride: screen stays black through the rest (about 3-6 s, sampled)', 2.5 <= dark <= 7.0, round(dark, 2))
        rb = snap.get('rest_black') or []
        check('ride: the Resting at Kitsune Hotel meter runs while the screen is black, drawn above the black', rb and all(b == '1' for b in rb) and snap['rest_z'][0] > snap['rest_z'][1] and snap.get('rest_room') == 'hup', (rb[:3], len(rb), snap.get('rest_z'), snap.get('rest_room')))
        check('ride: the rest ends before the arrival chime and fade up', 'rest_end' in snap and 'arr_t' in snap and snap['rest_end'] <= snap['arr_t'] + 0.25, (snap.get('rest_end'), snap.get('arr_t')))
        check('ride: after the fade up, the upper-floor doors open with them still inside, then they step out', 'up_open_t' in snap and snap['up_open_pos'] <= 232, (snap.get('up_open_t'), snap.get('up_open_pos')))
        check('ride: walk stays locked the whole sequence (cut never drops while running)', 'uncut' not in snap, snap.get('uncut'))
        check('ride: a floor tap during the walk-in and during the dark rest starts no walk', snap.get('tap_walk') and snap.get('tap_rest') and snap['tap_walk'][0] == 0 and snap['tap_rest'][0] == 0 and not snap['tap_walk'][1] and not snap['tap_rest'][1], (snap.get('tap_walk'), snap.get('tap_rest')))
        out = [p for p in log if p['room'] == 'hup' and abs(p['r'][1] - 296) < 3 and abs(p['a'][1] - 300) < 3]
        check('ride: they end up on the upper floor just outside the doors, both facing out (down)', seen['up'] and out and out[-1]['r'][2] == 0 and out[-1]['a'][2] == 0 and 960 < out[-1]['r'][0] < 1100 and 960 < out[-1]['a'][0] < 1130, out[-1] if out else None)
        check('ride: skip button is at least 44 px', skipbox and skipbox['height'] >= 43.5 and skipbox['width'] >= 44, skipbox)
        await g.wait(900)
        await drive(g, 12, stop="!document.querySelector('#wrest.on') && !W.busy && !FFF_HR.running()")
        await g.wait(1200)
        s2 = await g.ev("[SAVE.hp, MAXHP, SAVE.sp, SPMAX, SAVE.items, c2S().rest6, c2S().cyc|0, c2Room()]")
        check('rest: HP/SP full, yen -40, stock cycle used', s2[0] == s2[1] and s2[2] == s2[3] and s2[4] == 260 and s2[5] is not None, s2)
        # 5 release
        await g.wait(600)
        st = await g.ev(STATE)
        check('release: room=upper floor, no cut / dialog / busy / pan / skip / fade / bars / runner left', st == ['hup', False, False, False, 0, False, False, False, False, False, False], st)
        await g.shot('upper_floor_after')
        w0 = await g.ev("[W.ryo.x, W.ryo.y]"); await g.ev("W.path=[[W.ryo.x-120, W.ryo.y+60]]"); await g.wait(900); w1 = await g.ev("[W.ryo.x, W.ryo.y]")
        check('release: Ryo can walk again', abs(w1[0] - w0[0]) > 20, (w0, w1))
        await g.ev("c2Act('hr_down')"); await g.wait(1600)
        d = await g.ev("[c2Room(), Math.round(W.ryo.y), W.ryo.dir, W.dlg, W.fading]")
        check('release: hallway elevator takes them back to the lobby', d[0] == 'hotel' and d[1] > 290 and not d[3] and not d[4], d)
        left = await g.ev("[!!document.getElementById('hrlift'), !!document.getElementById('hrlift_in'), !!document.getElementById('hrplate')]")
        check('release: door overlays removed', left == [False, False, False], left)
        # once per cycle: rent again is disabled
        await g.ev("FFF_HR.desk('x')"); await g.wait(300)
        b = await g.ev("[...document.querySelectorAll('#wdlg button')].map(function(b){return [b.textContent.trim(), b.disabled]})")
        check('rest: renting again the same cycle is disabled (booked up)', b and b[0][1] is True, b)
        await g.ev("[...document.querySelectorAll('#wdlg button')].find(function(b){return /Not now/.test(b.textContent)}).click()")
        # 6 skip
        await g.ev("(function(){ var S=c2S(); S.rest6=null; SAVE.hp=12; SAVE.items=300; save(); })()"); await g.wait(200)
        await g.ev("FFF_HR.start()"); await g.wait(800)
        sb = await g.pg.evaluate("(function(){var b=document.getElementById('hrskip'); if(!b) return null; var r=b.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]})()")
        check('skip: Skip button visible while walking, >= 44 px', sb and sb[2] >= 44 and sb[3] >= 43.5, sb)
        if sb: await g.pg.touchscreen.tap(sb[0], sb[1])
        await g.wait(900)
        sk = await g.ev("[c2Room(), !!document.querySelector('#wrest.on'), (document.getElementById('hrfade')||{style:{}}).style.opacity, FFF_HR.running(), !!W.cut]")
        check('skip: goes dark and rests in the dark (meter on, black, still locked)', sk[0] == 'hup' and sk[1] and sk[2] == '1' and sk[3] and sk[4], sk)
        await drive(g, 10, stop="!FFF_HR.running()", tap=False)
        st = await g.ev("[c2Room(), FFF_HR.running(), Math.round(W.ryo.x), Math.round(W.ryo.y), W.ryo.dir, (FFF_HR.snd||[]).join(',')]")
        check('skip: lands on the upper floor outside the doors facing out', st[0] == 'hup' and st[1] is False and st[3] == 296 and st[4] == 0, st)
        await g.wait(1500)
        s3 = await g.ev("[SAVE.hp, MAXHP, SAVE.items, c2S().rest6 != null]")
        check('skip: rest result applies after skipping', s3[0] == s3[1] and s3[2] == 260 and s3[3], s3)
        st = await g.ev(STATE)
        check('skip: nothing left locked', st == ['hup', False, False, False, 0, False, False, False, False, False, False], st)
        # 7 lines per bond path
        L = await g.ev("FFF_HR.LINES")
        for path in ('fierce', 'strategic', 'balanced'):
            V = L.get(path) or []
            ok = len(V) >= 3 and all(len(v['pre']) >= 2 and len(v['post']) >= 1 and all(l[0] in ('ryo', 'aoi') and len(l[1]) > 6 for l in v['pre'] + v['post']) for v in V)
            speakers = all({l[0] for l in v['pre']} == {'ryo', 'aoi'} for v in V)
            check('lines[%s]: >= 3 variants, both speak, post line after the ride' % path, ok and speakers, [len(V)])
        await g.hush()
        for path in ('fierce', 'strategic', 'balanced'):
            picks = []
            for n in range(3):
                picks.append(await g.ev("(function(){ SAVE.bond.path='%s'; SAVE.bond.lock=1; c2S().e.hrN=%d; FFF_HR.start(); var l=FFF_HR.last; FFF_HR.skip(); return l&&[l.path,l.n,l.pre[0][1]]; })()" % (path, n)))
                await g.wait(300); await g.ev("(function(){ if(FFF_HR.running()) FFF_HR.skip(); W.busy=false; W.cut=0; W.dlg=false; })()")
                await g.wait(3600)
                await g.ev("c2Go('hotel',[640,420,0])"); await g.hush(); await g.wait(300)
            check('lines[%s]: variants 0..2 are each picked (distinct first lines)' % path, all(p and p[0] == path for p in picks) and len({p[2] for p in picks}) == 3, picks)
        # runtime play of one variant per path: the dialogue shows the right speaker names
        for path in ('fierce', 'strategic', 'balanced'):
            await g.ev("(function(){ SAVE.bond.path='%s'; SAVE.bond.lock=1; c2S().e.hrN=0; var S=c2S(); S.rest6=null; SAVE.hp=10; SAVE.items=300; })()" % path)
            await g.ev("c2Go('hotel',[640,420,0])"); await g.hush(); await g.wait(300)
            await g.ev("FFF_HR.start()"); names = set(); t0 = asyncio.get_event_loop().time()
            while asyncio.get_event_loop().time() - t0 < 40:
                n = await g.ev("(function(){var d=document.querySelector('#wdlg.on'); if(!d) return ''; var e=d.querySelector('.who,.nm,.name,h4,h3'); return d.innerText.slice(0,18).replace(/\\n/g,' ')})()")
                if n: names.add(n[:4].strip())
                if not await g.ev("FFF_HR.running()"): break
                await next_tap(g); await g.wait(200)
            check('lines[%s]: plays through in game (dialogue shown, ride ends)' % path, bool(names) and not await g.ev("FFF_HR.running()"), sorted(names))
            await g.wait(3600)
        errs = [e for e in g.errs if 'favicon' not in e]
        check('no page errors', not errs, errs[:3])
    bad = [r for r in RES if not r[1]]
    print('\n%d checks, %d failed' % (len(RES), len(bad)))
    sys.exit(1 if bad else 0)
asyncio.run(main())
