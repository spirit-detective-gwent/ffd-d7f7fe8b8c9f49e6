#!/usr/bin/env python3
"""building_check: automated checks of docs/BUILDING_STANDARD.md for one building / base / shop.

  python3 tools/building_check/building_check.py --building masa_depot [--type base|shop] [--site DIR] [--out DIR] [--no-fps] [--quick]

Rooms, doors, spawns, interactables and the rest spot are discovered from the game's own data (INT / C2R / spots / W.tagL /
W.dgF / FFF_GLINT) by walking every door. Report-only: it never edits the game. See README.md."""
import asyncio, json, os, re, sys, time, math, argparse, hashlib
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from bclib import *
import bcjs as X

DOOR_ID = re.compile(r'^(exit|s2_d_|nq_w_|lm_|j6_e_|.*_door$|.*door.*|.*_exit$|.*back_exit|.*stair.*|.*_up$|.*_down$)', re.I)
DOOR_LAB = re.compile(r'(door|exit|back$|upstairs|downstairs|stairs|staff only|leave|corridor|gate|shutter|\u30b7\u30e3\u30c3\u30bf\u30fc)', re.I)
DOOR_SND = re.compile(r'(door|slide|shut|gate|creak|stair|latch|curtain|noren|bell|enter|exit|step_in|fusuma|lock)', re.I)
STEP_SND = re.compile(r'(step|foot|walk)', re.I)
SHOP_LAB = re.compile(r'(counter|window|menu|order|shop|buy|prizes?|medals|fridge|stall|bar$|register)', re.I)
REST_RE = re.compile(r'(^rest$|rest|sleep|nap|futon|bench|sofa)', re.I)
STREET_RE = re.compile(r'^(town|ms|gs|js|jr|ws)[a-z]*$')
FOOD_HINT = re.compile(r'(hp|sp)', re.I)

class R:
    def __init__(s, bid, btype, cfg):
        s.bid, s.type, s.cfg = bid, btype, cfg; s.items = []; s.rooms = {}; s.edges = []; s.shots = {}; s.stages = []; s.map = None; s.notes = []; s.ran = []
    def add(s, sec, name, status, info='', room=''):
        s.items.append({'section': sec, 'check': name, 'status': status, 'room': room, 'info': info if isinstance(info, (str, int, float)) else json.dumps(info, ensure_ascii=False)[:900]})
        L(status, sec, room, name, (info if isinstance(info, str) else json.dumps(info, ensure_ascii=False))[:300])

def jl(x):
    if isinstance(x, (dict, list)) or x is None: return x
    try: return json.loads(x)
    except Exception: return x

async def wait_room_change(pg, k0, ms=5000):
    t = 0
    while t < ms:
        await pg.wait_for_timeout(100); t += 100
        k = await J(pg, "c2Room()")
        if k != k0: return k
        if t > 1200 and await J(pg, "!!(W.dlg&&!W.fading)") is True: return None
    return None

NPCVIS = r"""JSON.stringify((function(i){var L=[].slice.call(document.querySelectorAll('#world .wsp.c2npc')).filter(function(e){return e.isConnected&&!e.classList.contains('foe')&&!/^(ryo|aoi)/.test(e.dataset.who||'')});var e=L[i];if(!e)return null;var s=null;(W.ints||[]).forEach(function(q){if(q&&q.el===e&&q.x!=null)s=q});
var x=s?s.x:null,y=s?s.y:null;if(x==null&&e._s&&e._s.x!=null){x=e._s.x;y=e._s.y}if(x==null){var m=/translate\(([-\d.]+)px,\s*([-\d.]+)px/.exec(e.style.transform||'');if(m){x=+m[1];y=+m[2]}}if(x!=null){W.ryo.x=x;W.ryo.y=y+90;try{place(W.ryo,0);camera(true)}catch(er){}}return {who:e.dataset.who||e.dataset.npc||'?'}})(%d))"""
NPCVIS2 = r"""JSON.stringify((function(i){var L=[].slice.call(document.querySelectorAll('#world .wsp.c2npc')).filter(function(e){return e.isConnected&&!e.classList.contains('foe')&&!/^(ryo|aoi)/.test(e.dataset.who||'')});var e=L[i];if(!e)return null;var who=e.dataset.who||e.dataset.npc||'?';
var cs=getComputedStyle(e),r=e.getBoundingClientRect(),op=1,p=e;while(p&&p.nodeType===1){var c=getComputedStyle(p);op*=parseFloat(c.opacity||'1');if(c.display==='none')return {who:who,ok:false,why:'display_none'};p=p.parentElement}
if(cs.visibility==='hidden')return {who:who,ok:false,why:'visibility_hidden'};if(op<0.2)return {who:who,ok:false,why:'transparent',opacity:+op.toFixed(2)};if(r.width<4||r.height<4)return {who:who,ok:false,why:'no_size'};
if(r.right<0||r.left>innerWidth||r.bottom<0||r.top>innerHeight)return {who:who,ok:false,why:'off_screen_at_its_spot',rect:[r.x|0,r.y|0]};
var sh=null;try{sh=window.FFF_BUB&&FFF_BUB.headShare?FFF_BUB.headShare(e):null}catch(er){}if(sh==null)return {who:who,ok:false,why:'no_opaque_pixels_or_image_not_loaded',bg:(cs.backgroundImage||'').slice(-50)};
var z=parseInt(cs.zIndex)||0,cx=r.left+r.width/2,cy=r.top+r.height*0.45,cov=null;[].slice.call(e.parentElement.children).forEach(function(o){if(o===e||cov)return;var oc=getComputedStyle(o);if(oc.display==='none'||oc.visibility==='hidden'||parseFloat(oc.opacity)<0.5)return;if((parseInt(oc.zIndex)||0)<=z)return;if(!/^(CANVAS|IMG)$/.test(o.tagName)&&!o.classList.contains('wsp'))return;var b=o.getBoundingClientRect();
var ix=Math.max(0,Math.min(b.right,r.right)-Math.max(b.left,r.left)),iy=Math.max(0,Math.min(b.bottom,r.bottom)-Math.max(b.top,r.top));if(ix*iy>0.8*r.width*r.height)cov=o.id||o.className||o.tagName});
if(cov)return {who:who,ok:false,why:'covered',by:String(cov).slice(0,40)};return {who:who,ok:true}})(%d))"""

async def go_room(pg, k, at=None):
    await J(pg, "(function(k,a){var D=INT[C2R[k]];if(!D)return 0;c2Go(k,a||D['in']);return 1})('%s',%s)" % (k, json.dumps(at) if at else 'null'))
    for i in range(40):
        await pg.wait_for_timeout(150)
        if await J(pg, "c2Room()") == k and await J(pg, "!W.fading") is True: break
    await drain(pg, 8); await settle(pg, 3000); await J(pg, HUSH); await pg.wait_for_timeout(500)
    return await J(pg, "c2Room()") == k

async def calm(pg):
    for i in range(3):
        if await J(pg, "!!(W.dlg||W.scr||W.cut||W.busy||(window.FFF_S2ARC&&FFF_S2ARC._cab)||(window.FFF_GCB&&FFF_GCB.GT&&W.ck2Seat)||document.getElementById('eatg')||(document.getElementById('wshop')&&document.getElementById('wshop').innerHTML))") is not True: break
        await drain(pg, 10)
        await J(pg, "(function(){try{var A=window.FFF_S2ARC;if(A&&A._cab&&A._cab.kill)A._cab.kill(true)}catch(e){}return 1})()")  # GGD-388 D5: an arcade cabinet game opened by the previous tap (it freezes and hides the room) is quit, like an eat game
        await J(pg, "(function(){try{if(window.FFF_GCB&&FFF_GCB.GT){FFF_GCB.GT.quit();if(W.ck2Seat&&window.ck2Stand)ck2Stand(true)}}catch(e){}return 1})()")  # GGD-388 D5 3b: the card-room table (or its sit-down) opened by the previous tap is closed and Ryo stands, like a cabinet game
        await J(pg, "(function(){try{if(root.EATG&&EATG.busy())EATG.close()}catch(e){}var m=document.getElementById('wshop');if(m&&m.innerHTML){m.innerHTML='';m.style.display='none'}return 1})()")
        await J(pg, "(function(){try{var d=document.getElementById('wdlg');if(d&&W.dlg&&d.classList.contains('nqmenu')){d.remove();W.dlg=false;try{if(typeof lockIn==='function')lockIn(false)}catch(e){}}}catch(e){}return 1})()")  # a counter menu left open by the previous tap (choice buttons, drain cannot answer it)
        await J(pg, HUSH); await pg.wait_for_timeout(250)

def door_cands(info):
    out = []
    for s in info['spots']:
        if s.get('tr') or s.get('id') == 'exit' or DOOR_ID.match(s.get('id') or '') or DOOR_LAB.search(s.get('lab') or ''):
            out.append(s.get('id'))
    spot_ids = set(s['id'] for s in info['spots'])
    for t in info['tags']:
        sid = t['key'].split(':')[-1]
        if sid in spot_ids: continue
        if DOOR_ID.match(sid) or DOOR_LAB.search(t.get('lab', '') or '') or re.search(r'(door|stairs|exit)', t['key'], re.I):
            out.append(t['key'])
    return list(dict.fromkeys(out))

class Building:
    def __init__(s, pg, rep, errs, outd):
        s.pg, s.r, s.errs, s.out = pg, rep, errs, outd; s.cfg = rep.cfg; s.tried = {}; s.info = {}; s.doors_of = {}; s.harness_tp = []

    async def shot(s, name):
        p = os.path.join(s.out, 'shots', name + '.png'); os.makedirs(os.path.dirname(p), exist_ok=True)
        await s.pg.screenshot(path=p); return p

    def in_bld(s, k):
        if not k or k == 'town' or STREET_RE.match(k): return False
        if k in (s.cfg.get('outside_rooms') or []): return False  # GGD-388: a room the building opens onto but is not part of (the Club Kitsune floor)
        return True

    async def room_info(s, k):
        if k not in s.info:
            if await J(s.pg, "c2Room()") != k: await go_room(s.pg, k)
            s.info[k] = jl(await J(s.pg, X.ROOM)); s.doors_of[k] = door_cands(s.info[k])
            await J(s.pg, "window.__doorIds=(window.__doorIds||[]).concat(%s.map(function(x){return x.split(':').pop()}))" % json.dumps(s.doors_of[k]))
        return s.info[k]

    async def try_door(s, k, d, fresh=False):
        key = (k, d)
        if key in s.tried and not fresh: return s.tried[key]
        pg = s.pg
        if await J(pg, "c2Room()") != k: await go_room(pg, k)
        await calm(pg)
        await J(pg, "window.__B.fade=0;window.__B.fadeEv=0;window.__B.fadeOn=0;window.__B.snd=[];1")
        how = await J(pg, X.ACT + "('%s')" % d)
        k2 = await wait_room_change(pg, k)
        res = {'from': k, 'door': d, 'how': how, 'to': k2}
        if k2:
            await pg.wait_for_timeout(700); await drain(pg, 6); await settle(pg, 3000)
            k2b = await J(pg, "c2Room()")
            if k2b != k2: res['to'] = k2 = k2b
            b = jl(await J(pg, "JSON.stringify(window.__B)"))
            res['fade'] = (b.get('fade', 0) or 0) + (b.get('fadeEv', 0) or 0) + (b.get('fadeOn', 0) or 0)
            res['sounds'] = [x[1] for x in b.get('snd', [])][:12]
            res['door_sound'] = [n for n in res['sounds'] if DOOR_SND.search(n)]
            if k2 != 'town':
                await s.room_info(k2)
                res['land'] = jl(await J(pg, X.LAND))
            else:
                res['land'] = jl(await J(pg, X.POS))
        else:
            res['line'] = jl(await J(pg, X.AFTER)).get('line', '')
            res['door_hold'] = await J(pg, "(typeof W!=='undefined'&&W.doorHold)||''")
            await calm(pg)
        if not fresh: s.tried[key] = res  # a fresh (origin-dependent) exit result is not cached
        L('DOOR', json.dumps(res, ensure_ascii=False)[:400])
        return res

    async def explore(s):
        cfg, pg, r = s.cfg, s.pg, s.r
        entry = cfg['entry']; queue = [entry] + [x for x in cfg.get('seed_rooms', []) if x != entry]; seen = []
        while queue and len(seen) < 30:
            k = queue.pop(0)
            if k in seen: continue
            ok_ = await go_room(pg, k)
            if not ok_: r.add('layout', 'room_loads', 'FAIL', 'c2Go(%s) did not load the room' % k, k); continue
            seen.append(k); info = await s.room_info(k)
            for d in s.doors_of[k]:
                res = await s.try_door(k, d)
                k2 = res.get('to')
                if not k2: continue
                if s.in_bld(k2) and k2 not in seen and k2 not in queue: queue.append(k2)
                if s.in_bld(k2):  # return trip: a door in k2 must lead back to k, landing at the door used
                    back = None
                    # GGD-388: a room's south exit returns through the door you came in by (ORIGIN, GGD-339), so it is tried fresh,
                    # first, right after arriving from k; the cached result from an earlier visit (e.g. from the yard) is not the way back
                    d2s = sorted(s.doors_of.get(k2) or [], key=lambda q: 0 if q.split(':')[-1] == 'exit' else 1)
                    arrived = (await J(s.pg, "c2Room()")) == k2  # only fresh when Ryo really just came in through d (a jump sets no origin)
                    for d2 in d2s:
                        rr = await s.try_door(k2, d2, fresh=(arrived and d2.split(':')[-1] == 'exit' and d2 is d2s[0]))
                        if rr.get('to') == k: back = rr; break
                        if rr.get('to') and rr.get('to') != k2 and s.in_bld(rr['to']) and rr['to'] not in seen and rr['to'] not in queue: queue.append(rr['to'])
                    res['back'] = back
        s.rooms = seen
        return seen

    def judge_doors(s):
        r = s.r; spots = {k: {sp['id']: sp for sp in s.info[k]['spots']} for k in s.info}
        n = 0
        for (k, d), res in s.tried.items():
            if not res.get('to'): continue
            n += 1; tag = '%s:%s>%s' % (k, d.split(':')[-1], res['to'])
            r.add('layout', 'fade_on_transition', 'PASS' if res.get('fade') else 'FAIL', {'door': tag, 'fade_signals': res.get('fade')}, k)
            r.add('layout', 'door_sound', 'PASS' if res.get('door_sound') else 'FAIL', {'door': tag, 'sounds': res.get('sounds')}, k)
            if res['to'] != 'town':
                ld = res.get('land') or {}
                r.add('layout', 'landing_clear_side_by_side', 'PASS' if not ld.get('bad') else 'FAIL', {'door': tag, 'land': ld}, res['to'])
            if s.in_bld(res['to']) and s.in_bld(k):
                bk = res.get('back')
                if not bk:
                    shut = [dd.split(':')[-1] for (kk, dd), rr in s.tried.items() if kk == res['to'] and not rr.get('to')]
                    r.add('layout', 'door_goes_both_ways', 'WARN' if shut else 'FAIL', {'door': tag, 'why': 'no door in %s leads back to %s' % (res['to'], k), 'locked_in_this_state': shut, 'note': 'WARN = a door in that room did not open in this save state (locked / story gate); re-check with the right test save' if shut else ''}, res['to']); continue
                sp = spots.get(k, {}).get(d.split(':')[-1]); ld = bk.get('land') or {}
                if sp and sp.get('at') and ld.get('ryo'):
                    dist = math.hypot(ld['ryo'][0] - sp['at'][0], ld['ryo'][1] - sp['at'][1])
                    # other doors of k that also lead to the same neighbour
                    sib = [dd for (kk, dd), rr in s.tried.items() if kk == k and rr.get('to') == res['to'] and dd != d]
                    sib_d = [round(math.hypot(ld['ryo'][0] - spots[k][x.split(':')[-1]]['at'][0], ld['ryo'][1] - spots[k][x.split(':')[-1]]['at'][1])) for x in sib if spots.get(k, {}).get(x.split(':')[-1], {}).get('at')]
                    st_ = 'PASS' if dist < 200 else ('WARN' if sib_d and min(sib_d) < 200 else 'FAIL')
                    r.add('layout', 'return_through_same_door', st_, {'door': tag, 'back_via': bk['door'], 'back_landing': ld.get('ryo'), 'door_at': sp['at'], 'dist': round(dist), 'note': 'WARN = landed at a different door of this room that leads to the same neighbour (two doors into one room)' if st_ == 'WARN' else ''}, k)
                else:
                    r.add('layout', 'return_through_same_door', 'WARN', {'door': tag, 'why': 'door has no spot position (tag-only door); compare on the contact sheet'}, k)
        dead = [(k, d, res.get('line', '')) for (k, d), res in s.tried.items() if not res.get('to')]
        if dead:
            r.add('layout', 'door_candidates_that_did_not_open', 'WARN', [{'room': a, 'id': b.split(':')[-1], 'line': c[:80]} for a, b, c in dead[:20]])
            soft = [{'room': a, 'id': b.split(':')[-1], 'door_hold': s.tried.get((a, b), {}).get('door_hold', '')}
                    for a, b, c in dead if c and s.tried.get((a, b), {}).get('door_hold', '') != b.split(':')[-1]]
            r.add('doors', 'locked_door_no_softlock', 'PASS' if not soft else 'FAIL', soft or {'checked': len(dead)})
        exits = [res for res in s.tried.values() if res.get('to') == 'town']
        r.add('losing', 'front_door_out_to_town', 'PASS' if exits else 'FAIL', {'exits': ['%s:%s' % (e['from'], e['door']) for e in exits]})
        return n

    async def town_entry(s):
        cfg, pg, r = s.cfg, s.pg, s.r
        ts = cfg.get('town_spot')
        tm = [x for x in ([ts] if ts else []) + list(cfg.get('town_marker_ids', [])) if x]
        if tm:  # GGD-385: the street door never wears a sparkle, marker or talk bubble (town_marker_ids = extra street door / door-guard tag ids, e.g. the Club Kitsune bouncer tag)
            try:
                at0 = await J(pg, "(function(ids){var o=null;(INT.c2_town.spots||[]).forEach(function(s){if(ids.indexOf(s.id)>=0&&s.at&&!o)o=s.at});return o})(%s)" % json.dumps(tm))
                if at0: await go_room(pg, 'town', [at0[0], at0[1], 0])
                tinfo = {'spots': jl(await J(pg, "JSON.stringify((INT.c2_town.spots||[]).filter(function(s){return %s.indexOf(s.id)>=0}).map(function(s){return {id:s.id,lab:s.lab||'',r:s.r||null}}))" % json.dumps(tm))) or [], 'tags': []}
                await s.door_marks('town', tinfo, tm)
            except Exception as e_: r.add('doors', 'no_marker_on_doors', 'WARN', 'street entrance probe failed: %r' % (e_,), 'town')
        tdr = cfg.get('town_door_rect')
        if tdr:  # GGD-386 (Erik, Dec 14, 2026): no tree / lamp / prop in front of the building's street door; other town doors are listed as WARN
            try:
                own = jl(await J(pg, X.DOORPROPS + "(%s)" % json.dumps({cfg.get('town_door_id', 'street_door'): tdr}))) or []
                bad = [o for o in own if o['blocked_by']]
                r.add('doors', 'no_prop_blocking_door', 'FAIL' if bad else 'PASS', {'doors': own, 'note': 'Erik Dec 14, 2026: doors are regular doors in the facade; no tree or prop stands in front of one'}, 'town')
                others = jl(await J(pg, "(function(){var o={};Object.keys(C2W.doors||{}).forEach(function(k){var d=C2W.doors[k];if(d&&d.r)o[k]=d.r});return JSON.stringify(o)})()")) or {}
                oth = [o for o in (jl(await J(pg, X.DOORPROPS + "(%s)" % json.dumps(others))) or []) if o['blocked_by']]
                if oth: r.add('doors', 'other_town_doors_blocked_by_props', 'WARN', [{'door': o['door'], 'blocked_by': o['blocked_by']} for o in oth], 'town')
            except Exception as e_: r.add('doors', 'no_prop_blocking_door', 'WARN', 'probe failed: %r' % (e_,), 'town')
        if not ts: r.add('layout', 'town_door_enter', 'SKIP', 'no town_spot in buildings.json'); return False
        at = await J(pg, "(function(id){var s=(INT.c2_town.spots||[]).filter(function(q){return q.id===id})[0];return s&&s.at?s.at:null})('%s')" % ts)
        if not at: r.add('layout', 'town_door_enter', 'WARN', 'town spot %s not found' % ts); return False
        await go_room(pg, 'town', [at[0], at[1], 0])
        res = await s.try_door('town', ts)
        if res.get('to') == cfg['entry']:
            r.add('layout', 'town_door_enter', 'PASS', {'fade': res.get('fade'), 'sounds': res.get('sounds'), 'land': res.get('land')}, 'town')
            r.add('layout', 'fade_on_transition', 'PASS' if res.get('fade') else 'FAIL', {'door': 'town>' + cfg['entry']}, 'town')
            r.add('layout', 'door_sound', 'PASS' if res.get('door_sound') else 'FAIL', {'door': 'town>' + cfg['entry'], 'sounds': res.get('sounds')}, 'town')
            r.add('layout', 'landing_clear_side_by_side', 'PASS' if not (res.get('land') or {}).get('bad') else 'FAIL', {'door': 'town>' + cfg['entry'], 'land': res.get('land')}, cfg['entry'])
            return True
        r.add('layout', 'town_door_enter', 'WARN', {'why': 'town door did not open in this save state (locked / story gate); rooms reached by harness teleport', 'res': res}, 'town')
        return False

    async def door_marks(s, k, info, extra_ids=None):
        """Rule no_marker_on_doors: no FFF_GLINT sparkle and no visible tag (chip, talk bubble, quest mark) on any door: entrances, inner doors, stairwell doors."""
        ids = list(dict.fromkeys(door_cands(info) + list(extra_ids or [])))
        dm = jl(await J(s.pg, X.DOORMARK + "(%s)" % json.dumps(ids))) or {}
        tags = [t for t in dm.get('tags', []) if t.get('visible') or t.get('qm')]
        bad = dm.get('glints', []) + tags
        s.r.add('doors', 'no_marker_on_doors', 'PASS' if not bad else 'FAIL', {'doors_checked': dm.get('doors', ids), 'sparkles_on_doors': dm.get('glints', []), 'markers_on_doors': tags, 'note': 'Erik Dec 14, 2026: a door never gets a sparkle, marker or talk bubble'}, k)

    async def room_pass(s, k, fps=True):
        pg, r, cfg = s.pg, s.r, s.cfg
        await go_room(pg, k); info = s.info[k]
        await pg.wait_for_timeout(600)
        rec = {'k': k, 'n': info['n'], 'w': info['w'], 'h': info['h'], 'in': info['in'], 'block': info['block'], 'open': info['open'], 'track': info['track'], 'spots': info['spots']}
        rec['shot'] = await s.shot('room_' + k)
        # walkable ground
        c = jl(await J(pg, X.COLL + "(30)")); rec['coll'] = c
        r.add('ground', 'no_walking_through_props', 'PASS' if not c['thru'] else 'FAIL', {'n': len(c['thru']), 'sample': c['thru'][:6]}, k)
        if c['n_open']: r.add('ground', 'no_walking_off_floor', 'PASS' if not c['off'] else 'FAIL', {'n': len(c['off']), 'sample': c['off'][:6]}, k)
        else: r.add('ground', 'no_walking_off_floor', 'MANUAL', 'room declares no open[] floor rects', k)
        r.add('ground', 'invisible_wall_candidates', 'PASS' if len(c['inv']) <= 3 else 'WARN', {'n': len(c['inv']), 'sample': c['inv'][:8], 'note': 'blocked cells on the declared floor far from any prop block; magenta on the contact sheet'}, k)
        # reachability of doors from the landing point
        g = c['grid']; st = c['step']
        def cell(x, y): return (min(c['ny'] - 1, max(0, int(y // st))), min(c['nx'] - 1, max(0, int(x // st))))
        def near_ok(x, y):
            j0, i0 = cell(x, y)
            for rad in range(0, 3):
                for j in range(j0 - rad, j0 + rad + 1):
                    for i in range(i0 - rad, i0 + rad + 1):
                        if 0 <= j < c['ny'] and 0 <= i < c['nx'] and g[j][i] == '1': return (j, i)
            return None
        start = near_ok(*(info['in'] or [info['w'] / 2, info['h'] * .8])[:2]); reach = set()
        if start:
            q = [start]; reach.add(start)
            while q:
                j, i = q.pop()
                for dj, di in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    a, b = j + dj, i + di
                    if 0 <= a < c['ny'] and 0 <= b < c['nx'] and g[a][b] == '1' and (a, b) not in reach: reach.add((a, b)); q.append((a, b))
        unreach = []
        for sp in info['spots']:
            if not sp.get('at'): continue
            nc = near_ok(sp['at'][0], sp['at'][1])
            if not nc or nc not in reach: unreach.append(sp['id'])
        rec['unreach'] = unreach
        r.add('layout', 'every_spot_reachable_on_foot', 'PASS' if not unreach else 'FAIL', {'unreachable_from_landing': unreach}, k)
        # Ernest t4566u: bright persistent stars on interactables & full Ch1 Library SAFE ROOM standard
        non_door = [sp for sp in info['spots'] if sp['id'] not in s.doors_of.get(k, []) and not DOOR_ID.match(sp['id'])]
        if non_door:
            gl_info = jl(await J(pg, "(function(){if(typeof glintSync==='function')glintSync(performance.now());if(typeof glintFrame==='function')glintFrame();var b=document.getElementById('wglint'),els=b?Array.from(b.querySelectorAll('i')):[];var maxW=0,cardBad=0,gl=typeof GL!=='undefined'?GL:null;els.forEach(function(e){var cs=getComputedStyle(e);maxW=Math.max(maxW,parseFloat(cs.width)||0);});if(gl&&typeof GLINT_KSC!=='undefined'){for(var i=0;i<gl.n;i++){if(gl.k[i]===5&&(GLINT_KSC[5]<0.7||gl.per[i]>2500))cardBad++;}}return JSON.stringify({n:els.length,maxW:maxW,cardBad:cardBad,cardKsc:(typeof GLINT_KSC!=='undefined'&&GLINT_KSC[5])||0});})()"))
            gl_n = int((gl_info or {}).get('n') or 0); max_w = float((gl_info or {}).get('maxW') or 0); card_bad = int((gl_info or {}).get('cardBad') or 0)
            ok_gl = gl_n > 0 and max_w >= 16 and card_bad == 0
            r.add('interactables', 'visible_interactable_stars', 'PASS' if ok_gl else ('FAIL' if card_bad > 0 else 'WARN'), {'spots': len(non_door), 'glints': gl_n, 'cell_px': max_w, 'card_bad': card_bad}, k)
        if info.get('safe'):
            # t4567u kit applies to real Ch2+ SAFE ROOMS only (D.safe is set on every Ch2 interior): a room is a safe room when it carries the safe-room glow / SAFE ROOM plaque of its own, or plays safe_room
            sf = jl(await J(pg, "JSON.stringify({wsafe:!!document.querySelector('.wsafe'),safeRoom:(!!document.querySelector('.wsafe')||(typeof wTrack==='function'&&wTrack()==='safe_room')),plaque:!!document.querySelector('.lplaq'),track:(typeof wTrack==='function'?wTrack():''),rest:!!((INT[C2R[c2Room()]]||{}).spots||[]).find(q=>/rest|futon|bench/i.test(q.id)),soda:!!((INT[C2R[c2Room()]]||{}).spots||[]).find(q=>/vsoda|soda/i.test(q.id)||q.vm==='soda'),food:!!((INT[C2R[c2Room()]]||{}).spots||[]).find(q=>/vfood|food|snack/i.test(q.id)||q.vm==='food'),bond:!!((INT[C2R[c2Room()]]||{}).spots||[]).find(q=>/bond/i.test(q.id)),firstAid:!!((INT[C2R[c2Room()]]||{}).spots||[]).find(q=>/kit|naid|firstaid/i.test(q.id))})"))
            if not sf.get('safeRoom'): r.add('safe_room', 'not_a_safe_room', 'PASS', {'note': 'no safe-room glow, own plaque or safe_room music'}, k)
            else:
             ok_sf = bool(sf.get('wsafe') and sf.get('plaque') and sf.get('track') == 'safe_room' and sf.get('rest') and sf.get('soda') and sf.get('food') and not sf.get('firstAid'))
             r.add('safe_room', 'safe_room_standard', 'PASS' if ok_sf else 'FAIL', sf, k)
        # enemies
        foes = jl(await J(pg, X.FOES)); rec['foes'] = foes
        if foes:
            bad = [f for f in foes if f['id'] and not re.match(cfg.get('crew') or '^$', f['id'])]
            r.add('enemies', 'only_owner_crew', 'PASS' if not bad else 'FAIL', {'crew': cfg.get('crew'), 'not_crew': [(f['id'], f['look'], f['src']) for f in bad][:8], 'all': [f['id'] for f in foes]}, k)
            dd = []
            for f in foes:
                if f['x'] is None: continue
                for sp in info['spots']:
                    if sp['id'] in s.doors_of.get(k, []) and sp.get('at') and math.hypot(f['x'] - sp['at'][0], f['y'] - sp['at'][1]) < 70: dd.append((f['id'], f['key'], sp['id']))
            r.add('enemies', 'no_enemy_blocking_a_door', 'PASS' if not dd else 'FAIL', dd, k)
            stk = []
            for i in range(len(foes)):
                for j in range(i + 1, len(foes)):
                    a, b = foes[i], foes[j]
                    if a['x'] is None or b['x'] is None: continue
                    if math.hypot(a['x'] - b['x'], a['y'] - b['y']) < 28: stk.append((a['key'] or a['id'], b['key'] or b['id']))
            r.add('enemies', 'no_accidental_stacking', 'PASS' if not stk else 'FAIL', stk, k)
        # people: size vs Sota, bubbles, corruption list
        sz = jl(await J(pg, X.SIZE)); rec['size'] = sz
        if sz and sz.get('sota'):
            small = [(e['who'], e['vis']) for e in sz['els'] if not e['ryo'] and not e['aoi'] and not e['seat'] and e['vis'] < sz['sota'] * 0.97 - 2]
            r.add('people', 'nobody_smaller_than_sota', 'PASS' if not small else 'FAIL', {'sota_px': sz['sota'], 'small': small}, k)
        bb = [b for b in (sz or {}).get('bub', []) if b.get('bad')]
        if (sz or {}).get('bub'): r.add('people', 'talk_bubble_centred_above_head', 'PASS' if not bb else 'FAIL', bb, k)
        npcs = jl(await J(pg, X.NPCS)); rec['npcs'] = npcs
        if npcs:
            ex = set(cfg.get('exempt', [])) | {'n13gk', 'gekko'} if False else set(cfg.get('exempt', []))
            r.add('people', 'corruption_matches_controller', 'MANUAL', {'turned': [n['who'] for n in npcs if n['turned']], 'not_turned': [n['who'] for n in npcs if not n['turned']], 'note': 'the controller of this building must be confirmed by eye; exemptions: Showdown players, Genji, Central Station attendant, Dr. Tsukikage, Sada'}, k)
        # GGD-385 (Erik, Dec 14, 2026): doors never wear a sparkle, marker or talk bubble
        await s.door_marks(k, info)
        # sparkles + reactions
        sp = jl(await J(pg, X.SPARK)); rec['spark'] = sp; items = sp['items']
        mn = 2 if (s.r.type == 'base' or len(s.rooms) > 1) else 1
        r.add('goda', 'interactables_per_room_min_%d' % mn, 'PASS' if len(items) >= mn else 'FAIL', {'n': len(items), 'items': [i['sid'] for i in items]}, k)
        if cfg.get('zones_js') and items:
            zs = jl(await J(pg, "JSON.stringify(%s.map(function(p){return (%s)('%s',p[0],p[1])}))" % (json.dumps([[i['x'], i['y']] for i in items]), cfg['zones_js'], k))) or []
            grid = jl(await J(pg, "JSON.stringify((function(){var o={};for(var x=40;x<%d;x+=80)for(var y=40;y<%d;y+=80){var z=(%s)('%s',x,y);if(z)o[z]=1}return Object.keys(o)})())" % (info['w'] or 1600, info['h'] or 1125, cfg['zones_js'], k))) or []
            per = {z: 0 for z in grid}
            for i, z in zip(items, zs): i['zone'] = z; per[z] = per.get(z, 0) + 1
            rec['zones'] = per
            low = {z: n for z, n in per.items() if z and z != '?' and n < 2}
            unk = per.get('?', 0) + per.get(None, 0)
            r.add('goda', 'interactables_per_sub_room_min_2', 'PASS' if not low and not unk else ('WARN' if unk else 'FAIL'), {'per_sub_room': per, 'note': ('%d interactables fall outside every sub-room rect (zone "?"), so the per-sub-room count is unreliable; judge on the contact sheet' % unk) if unk else ''}, k)
        nos = [i['sid'] for i in items if not i['glint']]
        if items: r.add('goda', 'every_interactable_sparkles', 'PASS' if not nos else 'FAIL', {'no_sparkle': nos, 'glints_in_room': len(sp['gl'])}, k)
        lab = [(i['sid'], i['style']) for i in items if i['style'] and (i['style'].get('op', 0) > 0.05 or i['style'].get('border') or i['style'].get('shadow') or i['style'].get('label'))]
        if items: r.add('goda', 'no_text_labels_or_borders', 'PASS' if not lab else 'FAIL', lab[:8], k)
        reacts = []
        for it in items[:8]:
            await calm(pg)
            await J(pg, FREEZE)  # GGD-388: patrols hold still during the line probe (as props.py / collision.py), so a passing crew man spotting Ryo cannot cut into the item's own line
            b0 = jl(await J(pg, X.AFTER)); await J(pg, "window.__B.snd=[];window.__B.lines=[];1")
            await pg.wait_for_timeout(300); await J(pg, "window.__B.snd=[];window.__B.lines=[];1")
            await J(pg, X.ACT + "('%s')" % it['key']); await pg.wait_for_timeout(500)
            for _p in range(12):
                if await J(pg, "!!(window.__B.lines.length||(W.dlg&&(function(){var d=document.getElementById('wdlg');return !!(d&&(d.textContent||'').trim()&&!d.classList.contains('nqmenu'))})()))") is True: break  # a bare W.dlg flag is not a line yet (a transient flag or the counter menu is not the item's own line)
                await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(300)
            b1 = jl(await J(pg, X.AFTER)); snd = jl(await J(pg, "JSON.stringify(window.__B.snd.map(function(x){return x[1]}))"))
            k2 = await J(pg, "c2Room()")
            ln = jl(await J(pg, "JSON.stringify(window.__B.lines.slice(0,2))")) or []
            line = ' / '.join(ln) or b1.get('line') or b1.get('comment') or ''
            reaction = (b1['anims'] > b0['anims']) or (b1['nodes'] > b0['nodes']) or bool(snd)
            reacts.append({'sid': it['sid'], 'line': line[:90], 'full': line[:400], 'reaction': reaction, 'snd': snd[:3], 'anims': [b0['anims'], b1['anims']], 'left_room': k2 != k})
            await calm(pg)
            if k2 != k: await go_room(pg, k)
        rec['reacts'] = reacts
        await J(pg, "(function(){(W.dgF||[]).forEach(function(f){if(f&&f.stun>1e8)f.stun=0});return 1})()")  # patrols move again after the line probe
        if items:
            noline = [x['sid'] for x in reacts if not x['line']]
            norx = [x['sid'] for x in reacts if not x['reaction']]
            r.add('goda', 'interactable_has_own_line', 'PASS' if not noline else 'FAIL', {'no_line': noline, 'lines': {x['sid']: x['line'][:60] for x in reacts}}, k)
            r.add('goda', 'interactable_visible_reaction', 'PASS' if not norx else 'WARN', {'no_reaction_signal': norx, 'note': 'signal = new Web Animation, new DOM node or a sound on tap; confirm by eye'}, k)
            lines = [x['line'] for x in reacts if x['line']]
            dup = sorted(set(l for l in lines if lines.count(l) > 1))
            if dup: r.add('goda', 'interactable_lines_unique', 'FAIL', dup[:4], k)
        # sound: ambient track
        rec['track'] = await J(pg, "(function(){try{return wTrack()}catch(e){return null}})()")
        r.add('sound', 'room_has_ambient_track', 'PASS' if rec['track'] else 'FAIL', {'track': rec['track'], 'D.mus': info['mus']}, k)
        # fps + footsteps
        if fps:
            await J(pg, "window.__B.snd=[];1"); x0, y0 = (info['in'] or [info['w'] / 2, info['h'] * .8])[:2]
            await put(pg, int(x0), int(y0))
            fpsP = asyncio.ensure_future(pg.evaluate("(m)=>window.__ev(" + json.dumps(X.FPS) + ")(m)", 4000))
            moved = 0; last = jl(await J(pg, X.POS))['ryo']
            for i in range(5):
                await tapw(pg, int(x0 + (220 if i % 2 == 0 else -220)), int(y0 - 40)); await pg.wait_for_timeout(750)
                cur = jl(await J(pg, X.POS))['ryo']; moved += math.hypot(cur[0] - last[0], cur[1] - last[1]); last = cur
            f = jl(await fpsP); rec['fps'] = f
            r.add('perf', 'fps_390x844', 'PASS' if f['fps'] >= 58 else ('WARN' if f['fps'] >= 45 else 'FAIL'), {'fps': f['fps'], 'worst_frame_ms': f['worst'], 'note': 'headless SwiftShader; release still needs the real-device 60 FPS check'}, k)
            snd = jl(await J(pg, "JSON.stringify(window.__B.snd.map(function(x){return x[1]}))")) or []
            st_ = [n for n in snd if STEP_SND.search(n)]
            r.add('sound', 'footstep_sounds', 'PASS' if st_ else ('FAIL' if moved > 60 else 'SKIP'), {'steps': st_[:4], 'all': snd[:8], 'ryo_walked_px': round(moved)}, k)
        s.r.rooms[k] = rec

    async def fights(s, allow=True):
        pg, r, cfg = s.pg, s.r, s.cfg
        types_done = set(); lost = False; won = set()
        for k in s.rooms:
            rec = s.r.rooms.get(k) or {}
            for f in rec.get('foes') or []:
                if f['x'] is None: continue
                ty = f['look'] or f['id']
                if ty in won: continue
                await ensure(pg)
                await go_room(pg, k)
                live = jl(await J(pg, X.FOES)); cand = [q for q in live if q['key'] == f['key'] and q['x'] is not None] or [q for q in live if q['id'] == f['id'] and q['x'] is not None]
                if not cand: continue
                q = cand[0]
                await put(pg, q['x'] - 120, q['y']); await pg.wait_for_timeout(500)
                pre = await s.shot('prefight_%s_%s' % (k, (q['key'] or q['id'])[-20:]))
                spr = jl(await J(pg, "(function(key,x,y){var el=null;(W.dgF||[]).forEach(function(f){if(f.key===key&&f.s&&f.s.el)el=f.s.el});if(!el){var bd=1e9;[].slice.call(document.querySelectorAll('#world .wsp')).forEach(function(e){var s=e._s;if(!s||e.classList.contains('ryo')||e.classList.contains('aoi'))return;var d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;el=e}});if(bd>60)el=null}if(!el)return null;var b=el.getBoundingClientRect();if(!b.width)return null;return [b.left,b.top,b.right,b.bottom].map(Math.round)})('%s',%d,%d)" % (q['key'], q['x'], q['y'])))
                await J(pg, "window.__B.ft=[];window.__B.mus=[];1")
                inb = False
                await pg.wait_for_timeout(1500)
                for i in range(24):
                    lq = [z for z in jl(await J(pg, X.FOES)) if z['key'] == q['key'] and z['x'] is not None] if q['key'] else []
                    tx, ty_ = (lq[0]['x'], lq[0]['y']) if lq else (q['x'], q['y'])
                    ox, oy = [(-30, 0), (30, 0), (0, 20), (0, -20), (-10, 6), (10, -6)][i % 6]
                    await J(pg, "(function(x,y){W.path=[];W.ryo.x=x;W.ryo.y=y;W.ryo.moving=true;place(W.ryo,0);return 1})(%d,%d)" % (tx + ox, ty_ + oy))
                    await pg.wait_for_timeout(300)
                    await tapw(pg, tx, ty_); await pg.wait_for_timeout(300)
                    if await J(pg, GK.INB) is True: inb = True; break
                    if await J(pg, "!!(W.dlg)") is True: await drain(pg, 4, win=True)
                    if await J(pg, GK.INB) is True: inb = True; break
                if not inb:
                    r.add('enemies', 'touch_starts_fight', 'FAIL', {'foe': q}, k); continue
                await pg.wait_for_timeout(1600)
                bt = jl(await J(pg, X.BATTLE)); ft = jl(await J(pg, "JSON.stringify(window.__B.ft)"))
                exp = q['id']
                okf = bool(bt['foe']) and (bt['foe'].startswith(exp) or exp.startswith(bt['foe'].rstrip('g')))
                r.add('enemies', 'fight_loads_bumped_enemy', 'PASS' if okf else 'FAIL', {'bumped': [q['id'], q['look'], q['key']], 'battle': bt, 'fight_call': ft[-1:] if ft else None}, k)
                bshot = await s.shot('battle_%s_%s' % (k, ty))
                feet = await stage_feet(pg, bshot, bshot.replace('.png', '_nofig.png')) if ty not in types_done else None
                if ty not in types_done:
                    s.r.stages.append({'room': k, 'type': ty, 'bumped': q, 'battle': bt, 'shot': bshot, 'pre': pre, 'sprite_box': spr, 'feet': feet, 'mus': jl(await J(pg, "JSON.stringify(window.__B.mus)"))})
                types_done.add(ty)
                win = lost or not allow
                if not win: lost = True
                await drain(pg, 30, win=win)
                for _w in range(8):
                    await settle(pg, 3000); await drain(pg, 8); await calm(pg)
                    if await J(pg, FREE) is True: break
                if win: won.add(ty)
                kk = await J(pg, "c2Room()"); free = await J(pg, FREE)
                if win:
                    gone = not [z for z in jl(await J(pg, X.FOES)) if z['key'] and z['key'] == q['key']]
                    r.add('enemies', 'win_returns_cleanly', 'PASS' if (kk == k and free is True) else 'FAIL', {'room_after': kk, 'free': free}, k)
                    r.add('progress', 'beaten_enemy_stays_down', 'PASS' if gone or not q['key'] else 'FAIL', {'key': q['key']}, k)
                    s.r.notes.append(('beaten', k, q['key']))
                else:
                    go = await pg.evaluate("(()=>{var t=[...document.querySelectorAll('body *')].filter(e=>e.children.length===0&&/^\\s*GAME OVER\\s*$/i.test(e.textContent||'')&&e.getClientRects().length)[0];if(!t)return null;var bs=[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>{var r=b.getBoundingClientRect();return [(b.textContent||'').trim().split(/\\s+/)[0],r.x+r.width/2,r.y+r.height/2]});return bs})()")
                    gshot = None
                    if go:
                        gshot = await s.shot('loss_game_over_%s' % k)
                        pick = [x for x in go if x[0].lower().startswith('retry')] or [x for x in go if x[0].lower().startswith('load')]
                        if pick:
                            await pg.evaluate('window.__old=1'); await pg.touchscreen.tap(pick[0][1], pick[0][2]); await pg.wait_for_timeout(2500)
                            try:
                                c = await pg.evaluate("(()=>{var b=[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length&&/load|continue|yes|ok/i.test(b.textContent||''))[0];if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
                                if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(2500)
                            except Exception: pass
                            await pg.wait_for_timeout(4000); await ensure(pg)
                            for _w in range(6):
                                await drain(pg, 6, win=True); await settle(pg, 2500); await calm(pg)
                                if await J(pg, FREE) is True: break
                        kk = await J(pg, "c2Room()"); free = await J(pg, FREE)
                    pos = jl(await J(pg, X.POS)); safe_rooms = [x for x in s.rooms if (s.info.get(x) or {}).get('safe')]
                    if go: r.add('losing', 'loss_screen', 'MANUAL', {'game_over_buttons': [x[0] for x in go], 'shot': gshot, 'picked': 'Retry (Load reloads the whole page and cannot be driven reliably from the harness)', 'note': 'a loss shows GAME OVER (Retry / Load / Return to Title); the checker took Load. Decide if this meets "a loss puts you back at the safe room or entrance"'}, k)
                    okl = (kk in (cfg['entry'], 'town') or kk == k) and free is True
                    r.add('losing', 'loss_returns_to_safe_room_or_entrance', 'PASS' if kk in (cfg['entry'], 'town') and free is True else 'WARN', {'fought_in': k, 'after_loss': pos, 'free': free, 'note': 'WARN = stayed in the same room (allowed only if that is a safe spot)'}, k)
                if len(won) >= 6: return

    async def map_check(s):
        pg, r = s.pg, s.r
        for k in [s.rooms[0], s.rooms[-1]][:2 if len(s.rooms) > 1 else 1]:
            await go_room(pg, k)
            await J(pg, "try{pause('map')}catch(e){};1"); await pg.wait_for_timeout(900)
            m = jl(await J(pg, X.MAP)); p = await s.shot('map_' + k)
            if s.r.map is None: s.r.map = {'room': k, 'shot': p, 'data': m}
            ok_ = m.get('plan') and m.get('rects', 0) >= len(s.rooms) and m.get('cur') and m.get('you') and m.get('safe') and (m.get('boss') or not s.cfg.get('boss'))
            r.add('map', 'own_floor_plan_with_marker_safe_boss', 'PASS' if ok_ else 'FAIL', m, k)
            await J(pg, "try{phClose()}catch(e){};1"); await J(pg, HUSH); await pg.wait_for_timeout(300)

    async def rest_check(s):
        pg, r = s.pg, s.r; found = []
        for k in s.rooms:
            for sp in s.info[k]['spots']:
                if REST_RE.search(sp.get('lab', '') or '') or re.search(r'rest', sp['id']): found.append((k, sp['id']))
            for t in s.info[k]['tags']:
                if REST_RE.search(t.get('lab', '') or ''): found.append((k, t['key']))
        found = list(dict.fromkeys((k, x.split(':')[-1]) for k, x in found))
        if not found: r.add('map', 'rest_spot_heals', 'FAIL', 'no Rest spot found in any room'); return
        k, sid = found[0]
        if sid == 'dp_rest':
            # masa-depot-fixes BF-009: Ernest removed the depot futon's full heal (it was the herbalist's hook). Rest there must NOT heal and must not show Dr. Tsukikage.
            await go_room(pg, k); await calm(pg); await J(pg, "SAVE.hp=5;try{hudSync&&hudSync()}catch(e){};1")
            await J(pg, X.ACT + "('dp_rest')"); await pg.wait_for_timeout(800)
            txt = ''
            for _i in range(8):
                txt += ' ' + str(await J(pg, "(document.getElementById('wdlg')||{}).innerText||''"))
                await drain(pg, 4); await pg.wait_for_timeout(500)
            hp = jl(await J(pg, "JSON.stringify({hp:SAVE.hp,max:(typeof MAXHP!=='undefined'?MAXHP:null)})"))
            herb = bool(re.search(r'Tsukikage|herbalist|tea', txt, re.I))
            r.add('map', 'rest_spot_heals', 'PASS' if hp['hp'] == 5 and not herb else 'FAIL', {'spot': '%s:%s' % (k, sid), 'hp_after': hp, 'expect': 'no heal, no herbalist (BF-009)', 'herbalist_text': herb}, k)
            r.add('map', 'one_rest_spot', 'PASS' if len(found) == 1 else 'WARN', found)
            return
        await go_room(pg, k); await calm(pg); await J(pg, "SAVE.hp=1;try{hudSync&&hudSync()}catch(e){};1")
        await J(pg, X.ACT + "('%s')" % sid); await pg.wait_for_timeout(800)
        for _i in range(12):
            await drain(pg, 10); await settle(pg, 2000)
            hp = jl(await J(pg, "JSON.stringify({hp:SAVE.hp,max:(typeof MAXHP!=='undefined'?MAXHP:null)})"))
            if hp['hp'] and hp['max'] and hp['hp'] >= hp['max'] * 0.95: break
            await pg.wait_for_timeout(700)
        r.add('map', 'rest_spot_heals', 'PASS' if hp['hp'] and hp['max'] and hp['hp'] >= hp['max'] * 0.95 else 'FAIL', {'spot': '%s:%s' % (k, sid), 'hp_after': hp, 'all_rest_spots': found}, k)
        r.add('map', 'one_rest_spot', 'PASS' if len(found) == 1 else 'WARN', found)

    async def npc_visible_check(s):
        """GGD-388 E (Erik, Dec 15, 2026): every NPC placed in a room in this state must draw on screen at its spot: not hidden, not see-through, its sprite image
        loaded with opaque pixels in its cell, and not buried under a foreground prop (unless the building declares it in 'npc_cover')."""
        pg, r = s.pg, s.r; cover = set(s.cfg.get('npc_cover', []))
        for k in s.rooms:
            await go_room(pg, k); await calm(pg); await J(pg, FREEZE); await pg.wait_for_timeout(900)
            n = await J(pg, "[].slice.call(document.querySelectorAll('#world .wsp.c2npc')).filter(function(e){return e.isConnected&&!e.classList.contains('foe')&&!/^(ryo|aoi)/.test(e.dataset.who||'')}).length")
            bad, ok = [], []
            for i in range(int(n or 0)):
                res = jl(await J(pg, NPCVIS % i))
                if not res: continue
                await pg.wait_for_timeout(450)
                res = jl(await J(pg, NPCVIS2 % i)) or res
                who = res.get('who')
                if res.get('ok') or (res.get('why') == 'covered' and who in cover): ok.append(who)
                else: bad.append(res)
            await J(pg, "(function(){(W.dgF||[]).forEach(function(f){if(f&&f.stun>1e8)f.stun=0});return 1})()")  # patrols move again after the probe
            if int(n or 0): r.add('people', 'npc_visible', 'PASS' if not bad else 'FAIL', {'visible': ok, 'not_visible': bad[:8]}, k)

    async def reload_check(s, site):
        pg, r = s.pg, s.r
        k = s.rooms[-1]; await go_room(pg, k)
        beaten = [n[2] for n in s.r.notes if n[0] == 'beaten' and n[2]]
        await J(pg, "save();1"); await pg.reload(); await pg.wait_for_timeout(2500)
        try:
            await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=120000)
            await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500); await skipall(pg); await J(pg, HUSH)
        except Exception as e: r.add('progress', 'reload', 'FAIL', str(e)[:200]); return
        await J(pg, X.HOOKS); await drain(pg, 8); await settle(pg, 5000)
        k2 = await J(pg, "c2Room()"); ld = jl(await J(pg, X.LAND)) if k2 and k2 != 'town' else jl(await J(pg, X.POS))
        r.add('progress', 'quit_reload_lands_somewhere_safe', 'PASS' if (k2 == 'town' or not (ld or {}).get('bad')) else 'FAIL', {'saved_in': k, 'reloaded_in': k2, 'land': ld}, k)
        if beaten:
            still = []
            for (tag, kk, key) in [n for n in s.r.notes if n[0] == 'beaten']:
                await go_room(pg, kk); live = jl(await J(pg, X.FOES))
                if any(z['key'] == key for z in live): still.append(key)
            r.add('progress', 'beaten_enemies_persist_after_reload', 'PASS' if not still else 'FAIL', {'respawned': still, 'beaten': beaten})

    async def shop_check(s):
        pg, r = s.pg, s.r; menus = []
        for k in s.rooms:
            for sp in s.info[k]['spots']:
                if SHOP_LAB.search(sp.get('lab', '') or '') or re.search(r'(shop|counter|menu|bandai|window)', sp['id']): menus.append((k, sp['id']))
            for t in s.info[k]['tags']:
                if t.get('lab', '') == 'Talk' and s.r.type == 'shop': menus.append((k, t['key']))
        menus = list(dict.fromkeys(menus)); sids = []
        for k, sid in menus[:6]:
            await go_room(pg, k); await calm(pg); await J(pg, "window.__B.shop=[];1")
            await J(pg, X.ACT + "('%s')" % sid)
            opened = None
            for i in range(25):
                await pg.wait_for_timeout(300)
                a = jl(await J(pg, X.AFTER))
                if a['shop'] or a['eatg']: opened = a; break
                if a['dlg']:
                    c = await pg.evaluate(GK.TAPS)
                    if c: await pg.touchscreen.tap(c[0], c[1])
            got = jl(await J(pg, "JSON.stringify(window.__B.shop)")) or []
            if not opened: r.add('shop', 'menu_opens', 'WARN' if not got else 'FAIL', {'spot': sid, 'shop_ids_called': got, 'note': 'no #wshop opened by tapping through'}, k); await calm(pg); continue
            if not got and not opened.get('shop'):
                r.add('shop', 'menu_opens', 'WARN', {'spot': sid, 'note': 'tap opened a minigame/eat scene directly, not a #wshop menu; menu and item checks skipped for this spot, review by eye'}, k); await calm(pg); continue
            sids += got
            await s.shot('shop_%s_%s' % (k, sid.split(':')[-1]))
            items = jl(await J(pg, "JSON.stringify((function(){var o=[];%s.forEach(function(id){var P=SHOPS[id];if(!P)return;(P.items||[]).forEach(function(it){o.push({shop:id,id:it.id||'',n:it.n||it.name||'',hp:it.hp||0,sp:it.sp||0,kind:it.kind||it.t||it.type||'',eat:!!(root.EATG&&EATG.has(it.id))})})});return o})())" % json.dumps(got)))
            r.add('shop', 'menu_opens', 'PASS', {'spot': sid, 'shops': got, 'items': [(i['id'], i['n']) for i in items][:16]}, k)
            # close by a real tap on the close control
            cl = await pg.evaluate("(()=>{var m=document.getElementById('wshop');if(!m)return null;var b=[...m.querySelectorAll('button,[role=button]')].filter(e=>e.getClientRects().length&&/\u2715|close|leave|bye|done|back|x$/i.test((e.textContent||e.getAttribute('aria-label')||'').trim()))[0];if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
            if cl: await pg.touchscreen.tap(cl[0], cl[1]); await pg.wait_for_timeout(700)
            closed = jl(await J(pg, X.AFTER)); free = await J(pg, FREE)
            r.add('shop', 'menu_closes_cleanly', 'PASS' if (cl and not closed['shop'] and free is True) else 'FAIL', {'close_button': bool(cl), 'still_open': closed['shop'], 'free': free}, k)
            await calm(pg)
            food = [i for i in items if i['hp'] or i['sp'] or re.search(r'(food|drink|eat|coffee|tea|milk|soda|noodle|ramen|udon|cake)', (i['kind'] or '') + ' ' + i['n'], re.I)]
            s.r.food = getattr(s.r, 'food', []) + food
        return sids

    async def minigame_check(s, games):
        pg, r = s.pg, s.r; food = getattr(s.r, 'food', [])
        if not food: r.add('shop', 'food_drink_prep_minigame', 'SKIP', 'no food or drink found on the menus opened'); return
        miss = [(i['id'], i['n']) for i in food if not i['eat']]
        r.add('shop', 'every_food_drink_item_has_minigame', 'PASS' if not miss else 'FAIL', {'items': [(i['id'], i['n'], games.get(i['id'])) for i in food], 'no_minigame': miss})
        for it in [i for i in food if i['eat']][:6]:
            await calm(pg)
            o = await J(pg, "(function(id){try{return EATG.open({item:id,who:'ryo'})?1:0}catch(e){return 'err:'+e.message}})('%s')" % it['id'])
            await pg.wait_for_timeout(1500); up = await J(pg, "!!document.getElementById('eatg')")
            p = await s.shot('minigame_%s' % it['id'])
            sim = jl(await J(pg, "(function(id){try{EATG.close&&EATG.close()}catch(e){}try{var r=EATG.sim(id,'win',7);return JSON.stringify(r||null).slice(0,300)}catch(e){return 'err:'+e.message}})('%s')" % it['id']))
            await calm(pg)
            r.add('shop', 'minigame_launches', 'PASS' if up is True else 'FAIL', {'item': it['id'], 'open': o, 'game': games.get(it['id'])})
            r.add('shop', 'minigame_completes_simulated', 'PASS' if sim and not (isinstance(sim, str) and sim.startswith('err')) else 'WARN', {'item': it['id'], 'sim': sim, 'note': 'EATG.sim run; that the finished game GIVES the item is MANUAL'})
        # same mini-game as another shop?
        shops_of_game = {}
        for sid, its in (games.get('__by_shop__') or {}).items():
            for g in set(its): shops_of_game.setdefault(g, set()).add(sid)
        mine = set(games.get(i['id']) for i in food if games.get(i['id']))
        mysh = set(i['shop'] for i in food)
        shared = {g: sorted(shops_of_game.get(g, set()) - mysh) for g in mine if shops_of_game.get(g, set()) - mysh}
        r.add('shop', 'minigame_not_shared_with_another_shop', 'PASS' if not shared else 'WARN', {'games_here': sorted(mine), 'also_used_by': shared, 'note': 'WARN = flag for review: a different shop runs the same mini-game type'})


MANUAL = [
 ('layout', 'No pointless dead ends; each room has a reason to exist'),
 ('map', 'A shortcut back unlocks (the checker lists candidate shortcut doors only)'),
 ('enemies', 'Patrols never trap the player; intentional groups read as a pack / guard pair'),
 ('enemies', 'Levels ramp from the entrance up to the boss (checked against docs/GAME_BALANCE.md)'),
 ('progress', 'Keys and gates can be completed, cannot be skipped by accident, survive save + reload (per-building flags)'),
 ('signpost', 'The next step is always clear: lit door, Aoi hint or the Map next marker'),
 ('after_boss', 'After the boss: enemies clear, music softens, residents inside recover (run with an after-boss test save)'),
 ('sound', 'A separate boss track (the checker logs the music during each fight it starts)'),
 ('people', 'Seated people are drawn with legs on the seat; corruption follows the controller'),
 ('goda', 'Lively staff who move and talk; hand-painted full-pose art, no canvas primitives or CSS squashes; play-through and polish pass'),
 ('stage', 'Battle stage made for this building and alive (light, steam, flicker, signage); fighters overlap no props and stand where they would be in that room'),
 ('balance', 'Enemy levels and rewards come from docs/GAME_BALANCE.md'),
 ('shop', 'Each food/drink mini-game fits the item and is its own design, not a reskin of another shop'),
]

def masa_depot_rules(html):
    """masa-depot-fixes (Ernest, Dec 18 2026): static guardrails BF-006..BF-013. Returns [(section, name, status, info)]."""
    out = []
    def add(name, ok, info): out.append(('masa_depot', name, 'PASS' if ok else 'FAIL', info))
    # BF-006: safe-room vending machines never overlap the punch-card rack (wall x 150..320) or each other
    m = re.search(r"var DPVM = window\.FFF_DPVM = \{ soda: (\d+), food: (\d+), base: (\d+)", html)
    if not m: add('safe_room_vending_no_overlap', False, 'FFF_DPVM not found')
    else:
        so, fo, base = map(int, m.groups())
        racks = [(150, 320)]
        boxes = {'soda': (so - 26, so + 26), 'food': (fo - 26, fo + 26)}
        bad = [n for n, (a, b) in boxes.items() for (ra, rb) in racks if a < rb and b > ra]
        if boxes['soda'][1] > boxes['food'][0] and boxes['food'][1] > boxes['soda'][0]: bad.append('soda/food overlap')
        add('safe_room_vending_no_overlap', not bad and base <= 340, {'soda': boxes['soda'], 'food': boxes['food'], 'base': base, 'rack_x': racks, 'bad': bad})
    add('safe_room_no_mystery_machine', "id: 'vend'" not in html.split('L.dclock', 1)[-1][:6000] and 'md_i_dclock_vend' not in html, 'no painted blue barley-tea machine or its Look spot in the Time clock room')
    # BF-007: safe-room border flush to the walls (side walls x 64 / 1024, wall foot y 230, south wall y 758)
    m = re.search(r"sf\.className = 'wsafe dpsafe';[^\n]*\n\s*sf\.style\.cssText = 'left:(\d+)px;top:(\d+)px;width:(\d+)px;height:(\d+)px", html)
    if not m: add('safe_room_border_flush_to_walls', False, 'dpsafe border style not found')
    else:
        l, t, w, h = map(int, m.groups())
        ok = abs(l - 64) <= 4 and abs(t - 230) <= 4 and abs(l + w - 1024) <= 4 and abs(t + h - 758) <= 4
        add('safe_room_border_flush_to_walls', ok, {'left': l, 'top': t, 'right': l + w, 'bottom': t + h, 'walls': [64, 230, 1024, 758]})
    # BF-009: no herbalist full-heal hook on the depot futon
    m = re.search(r"if \(a === 'dp_rest'\) \{(.*?)\n", html)
    body = re.sub(r'/\*.*?\*/', '', m.group(1)) if m else ''
    add('ch2_safe_room_no_herbalist_heal', bool(m) and 'c2Heal' not in body and 'MAXHP' not in body, {'dp_rest': body[:160]})
    # BF-011: no path/trait names on bond choice buttons (global bondAsk + mid-fight bmCard)
    ba = re.search(r"function bondAsk\(id, cb\) \{[\s\S]*?\n\}", html)
    bc = re.search(r"function bmCard\(id, cb\) \{[\s\S]*?\n    r\.appendChild\(c\);", html)
    bad = []
    if not ba or '<small>' in ba.group(0).split('dialog(', 1)[-1].split('\n', 1)[0]: bad.append('bondAsk prints a trait label')
    if not bc or '<small>' in bc.group(0): bad.append('bmCard prints a trait label')
    add('bond_choices_no_trait_labels', not bad, bad or 'bond choice buttons show only the answer line')
    # BF-012: Masa mid-fight bond has no RAPID_TAPS brake minigame
    mm = html.split('var MOM = { id: ID, map: 1, uiStyle: \'masa_freight\'', 1)
    add('masa_bond_no_midfight_minigame', len(mm) > 1 and 'noPress: 1' in re.sub(r'/\*.*?\*/', '', mm[1][:600]) and 'RAPID_TAPS' not in re.sub(r'/\*.*?\*/', '', mm[1][:600]), 'Masa MOM uses noPress')
    # BF-010: boss room staging + entry cinematic
    add('masa_boss_room_crew_and_intro', 'CREW_AT = [[640, 575], [960, 575]]' in html and 'MASA_AT = [800, 520]' in html and 'function bossRoomCine' in html and "bossRoomCine()" in html, 'Masa at the lift with two flanking crew; entry cinematic hook')
    # BF-013: Heat / alarm tuning
    at = re.search(r"function alarmTick\(dt\) \{[\s\S]*?\n  \}", html)
    a = at.group(0) if at else ''
    rc = re.search(r"if \(k !== AL\.room\) \{([^}]*)\}", a)
    heat_bad = []
    if 'AL_COOL = 18' not in html: heat_bad.append('AL_COOL is not 18')
    if not rc or 'AL.t = 0' in rc.group(1) or 'AL.cool = 0' in rc.group(1): heat_bad.append('room change resets AL.t/AL.cool')
    if "if (k !== 'dclock') { AL.cool += dt;" not in a: heat_bad.append('cooldown not paused in the safe room')
    if 'depotHeat0' not in html: heat_bad.append('street Heat carry-in missing')
    if 'function heatCue' not in html or 'heatCue(); }' not in a: heat_bad.append('Heat chip cue missing')
    add('depot_heat_alarm_tuning', not heat_bad, heat_bad or 'AL_COOL 18, call-in kept across rooms, cooldown paused in dclock, street carry-in, chip cues')
    # BF-014..BF-017: post-fight freight-lift scene (Ernest t4771u-t4777u)
    code = re.sub(r'/\*.*?\*/', '', html, flags=re.S)
    add('masa_lift_scene_post_fight_only', "bondMid: { id: 'c2_masa_after'" not in code and 'function liftThenBond' in code and 'liftThenBond(); }); });' in code,
        'no mid-fight Round 2 bond hook on the Masa fight; the freight-lift scene starts from fightWon after VO.wonFight')
    mm2 = code.split("uiStyle: 'masa_freight'", 1)
    mb = mm2[1][:3000] if len(mm2) > 1 else ''
    add('masa_lift_deterministic_odds_no_foeopen', 'fierce: { band: [3, 3]' in mb and 'strategic: { band: [2, 2]' in mb and 'balanced: { band: [3, 3]' in mb and 'bmFoeOpen' not in mb,
        'Fierce/Balanced stop 3 of 3, Strategic stops 2 of 3; no Masa-moves-first penalty')
    add('masa_lift_no_spoiler_and_brake_wheel', 'IF THEY REACH THE TOWER ROOF' not in code and 'Jam the side emergency brake wheel' in code and "'.bmL .bw{" in html,
        'no crate spoiler caption; Balanced choice names the side emergency brake wheel; brake wheel is part of the lift frame')
    add('masa_lift_save_reload_outside_boss_room', "INT[r.id].c2 === 'dshut'" in code and "r = { id: 'c2_nq_dant', x: 420, y: 330, d: 0 }" in code,
        'after Masa is beaten, a save made in the Lift Shutter room is written as the Lift antechamber (t4777u)')
    return out

def eatg_games(site):
    """static read of the EATG ITEMS table: item id -> game type (noodles, coffee, ...)"""
    t = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    i = t.find('var ITEMS = { /* GGD-51 eatg */')
    if i < 0: return {}
    j = t.find('root.EATG = {', i); blk = t[i:j]
    out = {}
    for m in re.finditer(r"\n\s*([a-z0-9_]+): \{ game: '([a-z_]+)'", blk): out[m.group(1)] = m.group(2)
    return out

def ahash(img, box, w=16, h=6):
    g = img.crop(box).convert('L').resize((w, h)); px = list(g.get_flattened_data()) if hasattr(g, 'get_flattened_data') else list(g.getdata()); av = sum(px) / len(px)
    return ''.join('1' if p > av else '0' for p in px)

def ham(a, b): return sum(1 for x, y in zip(a, b) if x != y)

async def stage_feet(pg, path_a, outp):
    """pixel diff of the battle screen with the fighter layers hidden: changed rows in the top half (enemy) and bottom half (player)"""
    from PIL import Image, ImageChops
    hid = await J(pg, r"""(function(){var g=document.getElementById('game');if(!g)return 0;var n=0;g.querySelectorAll('canvas,div,img').forEach(function(e){var b=e.getBoundingClientRect();if(b.width<30||b.height<30||b.width>=380||b.height>=800)return;if(b.top>690)return;if(e.closest('.card,.hand,#hand'))return;var c=getComputedStyle(e);if(e.tagName!=='CANVAS'&&e.tagName!=='IMG'&&(c.backgroundImage||'none')==='none')return;if(/hp|bar|wave|log|spirit|escape|swap/i.test(e.className+' '+e.id))return;e.dataset.bcHid=1;e.style.visibility='hidden';n++});return n})()""")
    await pg.wait_for_timeout(250); await pg.screenshot(path=outp)
    await J(pg, "document.querySelectorAll('[data-bc-hid]').forEach(function(e){e.style.visibility='';delete e.dataset.bcHid});1")
    a = Image.open(path_a).convert('RGB'); b = Image.open(outp).convert('RGB'); d = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 40 else 0)
    W_, H_ = d.size; px = d.load(); rows = []
    for y in range(H_):
        n = 0
        for x in range(0, W_, 2):
            if px[x, y]: n += 1
        rows.append(n)
    def span(y0, y1):
        ys = [y for y in range(y0, y1) if rows[y] >= 3]
        return [min(ys), max(ys)] if ys else None
    return {'hidden_layers': hid, 'enemy_rows': span(60, 420), 'player_rows': span(420, 700)}

def possessive_scan(site, texts):
    """FAIL any room or crew line where a holder / crew name that ends in s is followed by 's (Nails's, Riders's). Names come from every
    GNAME = {...} map in index.html (bosses: Nails, Masa, Goda, Jin; crews: Punks, Riders, Hustlers, Syndicate). Checks the lines this run
    actually read (rooms + crew) and, statically, every string in index.html plus GNAME[...] + "'s" built at runtime without an s-test."""
    src = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    names = set()
    for m in re.finditer(r"GNAME = \{([^}]*)\}", src):
        for v in re.findall(r"\w+: '([^']+)'", m.group(1)):
            v = re.sub(r'\\u([0-9a-fA-F]{4})', lambda m_: chr(int(m_.group(1), 16)), v)
            if v.lower().endswith('s'): names.add(v)
    if not names: return 'WARN', {'note': 'no GNAME holder/crew name maps found in index.html; the check needs updating'}
    alt = '|'.join(sorted(re.escape(n) for n in names))
    bad = re.compile(r"\b(%s)(?:'|\u2019|\\u2019)s\b" % alt)
    run_hits = sorted(set(t[:120] for t in texts if t and bad.search(t)))
    st_hits = []
    nc = re.sub(r"/\*.*?\*/", lambda m_: '\n' * m_.group(0).count('\n'), src, flags=re.S)  # block comments out, line numbers kept
    for i, ln in enumerate(nc.split('\n'), 1):
        if not any(n in ln for n in names) and 'GNAME[' not in ln: continue
        code = re.sub(r"/\*.*?\*/", '', ln)
        code = re.sub(r"(^|[\s;{}])//.*$", r'\1', code)
        if bad.search(code): st_hits.append('L%d: %s' % (i, bad.search(code).group(0)))
        for mm in re.finditer(r"(GNAME\[[^\]]*\])\s*\+\s*'(?:\\u2019|\u2019|\\')s\b", code):
            if not re.search(r"/s\$/\.test\(", code): st_hits.append('L%d: %s + \'s (no s-test)' % (i, mm.group(1)))
    return ('PASS' if not run_hits and not st_hits else 'FAIL'), {'names_ending_in_s': sorted(names), 'lines_read_this_run_with_bad_possessive': run_hits[:8], 'index_html_strings': st_hits[:8], 'lines_scanned': len([t for t in texts if t]), 'rule': "a name that ends in s takes a bare apostrophe: Nails' men, the Riders' bikes"}

def write_report(rep, outd, ran):
    js = {'building': rep.bid, 'type': rep.type, 'name': rep.cfg.get('name'), 'when': time.strftime('%Y-%m-%d %H:%M %Z'), 'rooms': list(rep.rooms.keys()),
          'edges': rep.edges, 'items': rep.items, 'manual': [{'section': a, 'item': b} for a, b in MANUAL if rep.type == 'base' or a not in ('map', 'enemies', 'after_boss', 'stage', 'progress') or getattr(rep, 'fight_mode', False)],
          'ran': ran, 'stages': rep.stages, 'map': rep.map, 'room_data': rep.rooms}
    json.dump(js, open(os.path.join(outd, 'report.json'), 'w'), indent=1, ensure_ascii=False)
    cnt = {}
    for it in rep.items: cnt[it['status']] = cnt.get(it['status'], 0) + 1
    verdict = 'FAIL' if cnt.get('FAIL') else 'PASS (with warnings)' if cnt.get('WARN') else 'PASS'
    L_ = ['# Building check: %s (%s)' % (rep.cfg.get('name', rep.bid), rep.type), '', 'Run %s. Verdict: **%s**. %s' % (js['when'], verdict, ', '.join('%s %d' % (k, v) for k, v in sorted(cnt.items()))), '',
          'Rooms (%d): %s' % (len(rep.rooms), ', '.join('%s (%s)' % (k, rep.rooms[k].get('n', '')) for k in rep.rooms)), '', 'Contact sheet: contact_sheet.png', '', '## Failures', '']
    for it in rep.items:
        if it['status'] == 'FAIL': L_.append('- **%s / %s** %s: %s' % (it['section'], it['check'], ('[' + it['room'] + ']') if it['room'] else '', str(it['info'])[:400]))
    L_ += ['', '## Warnings (review)', '']
    for it in rep.items:
        if it['status'] == 'WARN': L_.append('- %s / %s %s: %s' % (it['section'], it['check'], ('[' + it['room'] + ']') if it['room'] else '', str(it['info'])[:300]))
    L_ += ['', '## Passed', '']
    agg = {}
    for it in rep.items:
        if it['status'] == 'PASS': agg[(it['section'], it['check'])] = agg.get((it['section'], it['check']), 0) + 1
    for (a, b), n in sorted(agg.items()): L_.append('- %s / %s (x%d)' % (a, b, n))
    L_ += ['', '## Skipped / needs eyes ([manual] in docs/BUILDING_STANDARD.md)', '']
    for it in rep.items:
        if it['status'] in ('MANUAL', 'SKIP'): L_.append('- %s / %s %s: %s' % (it['section'], it['check'], ('[' + it['room'] + ']') if it['room'] else '', str(it['info'])[:200]))
    for m in js['manual']: L_.append('- %s: %s' % (m['section'], m['item']))
    L_ += ['', '## What ran', ''] + ['- ' + x for x in ran]
    open(os.path.join(outd, 'report.md'), 'w').write('\n'.join(L_) + '\n')
    return verdict, cnt

async def ensure(pg):
    """After a Load the game page reloads; wait for it, re-enter the world and re-install the hooks."""
    for _ in range(40):
        try:
            old = await pg.evaluate("!!window.__old")
            if old and _ < 12: await pg.wait_for_timeout(1500); continue
            if await pg.evaluate("typeof window.__ev==='function'&&!!window.__B") is True: return
            if await pg.evaluate("!!window.WORLD_API") is True:
                await pg.wait_for_timeout(1200)
                await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500)
                await skipall(pg); await J(pg, HUSH); await J(pg, X.HOOKS)
                if await pg.evaluate("typeof window.__ev==='function'") is True: return
        except Exception: pass
        await pg.wait_for_timeout(1500)
    L('RECOVER_ERR', 'page did not come back')

async def safe(rep, sec, name, coro):
    try: return await coro
    except Exception as e:
        import traceback; L('TRACE', ' | '.join(x.strip()[:170] for x in traceback.format_exc().split(chr(10)) if 'ch2-combined' in x or x.strip().startswith(('await','if ','for ','r.add','kk','inb'))))
        rep.add(sec, name + '_crashed', 'WARN', 'phase aborted (page navigated or crashed): ' + repr(e)[:200]); return None

# ---------------- GG-244 PR A (Issue #27): generalized Ch2+ boss-room guardrail ----------------
# Permanent Ch2+ boss / sub-boss rule (Chapter 1 is LOCKED and skipped):
#   a. Entering a Ch2+ boss / sub-boss room starts the encounter (cinematics / bond scenes belong before entry or after defeat,
#      never walking past active enemies).
#   b. A post-boss reload places Ryo & Aoi cleanly outside the boss room with the fight + post-boss scene marked done, through the
#      shared route-keyed registry CH2_BOSS_ROOMS / helper (c2RecordBossClear, c2OutsideReloadFor, c2BossOutsideSave in index.html).
#   A room that legitimately hands over to the player's own chosen faction carries exempt: 'own-faction-handover' (+ exemptRoutes).
# Static (no browser). Known pre-PR-C rooms that are not migrated yet report WARN, never FAIL, so PR A stays 0 FAIL; a migrated room
# (listed in CH2_BOSS_MIGRATED) or a broken registry is a FAIL. `building_check.py --boss-rooms` prints the audit table for PR C.
CH2_BOSS_MIGRATED = {'dshut', 'sento', 'arcade', 'gcback', 'ckoff', 'roof'}  # All 6 Ch2 boss rooms migrated (PR A + PR C); any gap is a FAIL
CH2_BOSS_AUDIT = [
    # building, room key, name, chapter, entry evidence (regexes that show entering starts the encounter), outside-reload evidence, exempt routes
    {'building': 'masa_depot', 'room': 'dshut', 'boss': 'Foreman Masa (mb2_depot), turf sub-boss', 'chapter': 2,
     'entry': [r'function bossRoomCine\(\)', r'armBossRoomCine\(\)'],
     'legacy_reload': [r"INT\[r\.id\]\.c2 === 'dshut'", r"r = \{ id: 'c2_nq_dant', x: 420, y: 330, d: 0 \}"],
     'exempt_routes': ['dep'], 'note': 'entry cinematic every visit (BF-010); masa-depot-fixes save redirect dshut -> Lift antechamber dant'},
    {'building': 'goda_bathhouse', 'room': 'sento', 'boss': 'Goda Daizo (mb2_sento), turf sub-boss', 'chapter': 2,
     'entry': [r'function c2LmAutoBoss\(k\)', r"if \(k === 'sento'\)", r'function godaArrive\(\)'], 'legacy_reload': [], 'exempt_routes': ['bat'],
     'note': 'entering sento starts the encounter on non-bat routes (c2LmAutoBoss -> c2LmBoss, Jin bath run -> godaArrive); post-boss reload lands outside in c2_town'},
    {'building': 'nails_arcade', 'room': 'arcade', 'boss': 'Nails Kuroda (mb2_arcade), turf sub-boss', 'chapter': 2,
     'entry': [r'function c2LmAutoBoss\(k\)', r"if \(k === 'arcade'\)", r'CA\.doorScene = doorScene'], 'legacy_reload': [], 'exempt_routes': ['arc'],
     'note': 'entering arcade starts the encounter on non-arc routes and active hostile arc encounters (toll boss/fight, ca_nails_door); post-boss reload lands outside in c2_town'},
    {'building': 'gc_back', 'room': 'gcback', 'boss': 'High-Score Jin (mb2_game), turf sub-boss', 'chapter': 2,
     'entry': [r'function gcBackArrive\(\)', r"bossEnt\('mb2_game'"], 'legacy_reload': [], 'exempt_routes': ['neo'],
     'note': "Jin's route: entering the prize room plays the boss intro, then the fight (gcBackArrive)"},
    {'building': 'casino_back', 'room': 'ckoff', 'boss': 'Punk Tetsu (Club Kitsune back office), named story fight', 'chapter': 2,
     'entry': [r'function clubArrive\(\)', r"startFight\('ckoff'"], 'legacy_reload': [], 'exempt_routes': [],
     'note': "Jin's route hotel stage: entering the back office starts Tetsu's talk, then the fight (clubArrive)"},
    {'building': 'central_tower_roof', 'room': 'roof', 'boss': 'Kagero (c2_boss), Chapter 2 boss', 'chapter': 2,
     'entry': [r"if \(k === 'roof' && c2BossUp\('roof'\)\) c2Now\(function \(\) \{ c2RoofCine\(\); \}\)"], 'legacy_reload': [], 'exempt_routes': [],
     'note': 'arriving on the roof starts the Kagero cinematic, then the fight (c2RoofCine); the ending scene plays on the roof (c2Final)'},
]

def _boss_registry(html):
    """room key -> registry entry source text, from the CH2_BOSS_ROOMS registrations in index.html"""
    out = {}
    if 'var CH2_BOSS_ROOMS = {}' not in html: return None
    for m in re.finditer(r"c2BossRoomReg\('([a-z0-9_]+)', \{", html):
        i = m.end(); depth = 1; j = i
        while j < len(html) and depth:
            c = html[j]
            if c == '{': depth += 1
            elif c == '}': depth -= 1
            j += 1
        out[m.group(1)] = html[i:j]
    return out

def ch2_boss_room_audit(html, building=None):
    """returns (rows, registry_status, registry_info). rows: dicts with status PASS / WARN / FAIL."""
    code = re.sub(r'/\*.*?\*/', '', html, flags=re.S)
    reg = _boss_registry(code)
    helper_ok = reg is not None and all(s in code for s in ('function c2RecordBossClear(', 'function c2OutsideReloadFor(', 'function c2BossOutsideSave(', 'var isaBossOut = intSaveAt;'))
    rows = []
    for a in CH2_BOSS_AUDIT:
        if a['chapter'] < 2: continue  # Chapter 1 is locked
        if building and a['building'] != building: continue
        k = a['room']; ent = reg.get(k) if reg else None
        entry_ok = bool(a['entry']) and all(re.search(p, code) for p in a['entry'])
        legacy_ok = bool(a['legacy_reload']) and all(re.search(s, code) for s in a['legacy_reload'])
        reg_reload = bool(ent) and 'outside' in ent and ('doneFlag' in ent)
        has_exempt = bool(ent) and "exempt: 'own-faction-handover'" in ent
        m_er = re.search(r"exemptRoutes\s*:\s*\[([^\]]*)\]", ent) if ent else None
        er_list = re.findall(r"'([^']+)'", m_er.group(1)) if m_er else []
        exempt_empty_bad = has_exempt and not er_list
        exempt_ok = (not a['exempt_routes']) or (has_exempt and bool(er_list) and all(r in er_list for r in a['exempt_routes']))
        migrated = k in CH2_BOSS_MIGRATED
        bad = []
        if not helper_ok: bad.append('shared registry/helper missing')
        if not entry_ok: bad.append('entering the room does not start the encounter (no entry cinematic/fight hook found)')
        if not (reg_reload or legacy_ok): bad.append('no post-boss outside-reload (room not in CH2_BOSS_ROOMS)')
        elif not ent: bad.append('post-boss outside-reload not registered in CH2_BOSS_ROOMS')
        if exempt_empty_bad: bad.append("exempt: 'own-faction-handover' requires non-empty exemptRoutes")
        if a['exempt_routes'] and not exempt_ok: bad.append("missing exempt: 'own-faction-handover' for route(s) " + ','.join(a['exempt_routes']))
        if migrated and ent and 'legacy: true' in ent and not legacy_ok: bad.append('legacy save handler missing')
        status = 'PASS' if not bad else ('FAIL' if (migrated or not helper_ok) else 'WARN')
        rows.append({'building': a['building'], 'room': k, 'boss': a['boss'], 'entry': 'starts encounter on entry' if entry_ok else 'no entry start (talk / walk-up / confront)',
                     'reload': ('outside via legacy dshut -> dant save + registered' if (legacy_ok and ent) else ('outside via CH2_BOSS_ROOMS' if (reg_reload and ent) else 'none (save lands inside the boss room)')),
                     'exempt': ("own-faction-handover (%s)" % ','.join(a['exempt_routes'])) if a['exempt_routes'] else '-',
                     'migrated': migrated, 'status': status, 'gaps': bad, 'note': a['note'],
                     'pr_c': 'none' if not bad else '; '.join(['start the encounter on entry' if not entry_ok else '', 'register + route outside-reload' if not (reg_reload and ent) else '', 'add exemption marker' if a['exempt_routes'] and not exempt_ok else '']).strip('; ').replace('; ; ', '; ')})
    return rows, helper_ok, sorted(reg.keys()) if reg else []

def ch2_boss_rooms_main(site):
    html = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    rows, helper_ok, keys = ch2_boss_room_audit(html)
    print('Ch2+ boss-room guardrail (GG-244 PR A): shared registry/helper %s; registered rooms: %s; Chapter 1 locked and skipped' % ('found' if helper_ok else 'MISSING', ', '.join(keys) or '-'))
    print('| building | room | boss | entry | post-boss reload | exempt | status | PR C needs |')
    print('|---|---|---|---|---|---|---|---|')
    for r in rows:
        print('| %s | %s | %s | %s | %s | %s | %s | %s |' % (r['building'], r['room'], r['boss'], r['entry'], r['reload'], r['exempt'], r['status'], r['pr_c']))
    cnt = {}
    for r in rows: cnt[r['status']] = cnt.get(r['status'], 0) + 1
    print('CH2 BOSS ROOMS: %d PASS / %d WARN / %d FAIL' % (cnt.get('PASS', 0), cnt.get('WARN', 0), cnt.get('FAIL', 0)))
    return 1 if cnt.get('FAIL') or not helper_ok else 0

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--building'); ap.add_argument('--type', choices=['base', 'shop'])
    ap.add_argument('--boss-rooms', action='store_true', help='GG-244 PR A: static Ch2+ boss-room guardrail audit table (entry starts the encounter, post-boss outside reload, own-faction-handover exemption); Chapter 1 skipped')
    ap.add_argument('--stakes-only', action='store_true', help='only the static Building stakes check (section 19, stakes.py), no browser; every building when --building is omitted')
    ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..')))
    ap.add_argument('--out', default=None); ap.add_argument('--no-fps', action='store_true'); ap.add_argument('--setup-js', default=''); ap.add_argument('--state', default='', help='FFF_BKIT test save for this building, e.g. fresh, before_boss, after_boss+nails, ledger (see docs/BUILDING_STANDARD.md)')
    a = ap.parse_args()
    import subprocess as _grun
    gr = _grun.run([sys.executable, os.path.join(HERE, 'guardrails.py'), '--site', a.site])
    if gr.returncode:
        sys.exit(gr.returncode)
    # Floating boxes: the sprite's solid base must sit on the canvas floor with
    # the contact seam touching it. A detached shadow is a hard FAIL.
    gp = os.path.join(HERE, '..', 'world_props', 'guardrails.py')
    gr = _grun.run([sys.executable, gp, '--site', a.site])
    if gr.returncode:
        sys.exit(gr.returncode)
    # World props: the same phone-sprite rule, in this checker, so a vector jack cannot pass on its own.
    from PIL import Image
    need = ['jack', 'crate', 'cartons', 'pallet', 'cone', 'bike', 'bike_rider', 'scooter', 'vend']
    bad = []
    for name in need:
        fp = os.path.join(a.site, 'world', 'props', name + '.webp')
        if not os.path.isfile(fp):
            bad.append(name + ' missing'); continue
        w, h = Image.open(fp).size
        if max(w, h) > 320 or min(w, h) < 48:
            bad.append('%s %dx%d' % (name, w, h))
    html = open(os.path.join(a.site, 'index.html'), encoding='utf-8').read()
    if "FFF_PROPS.draw(g, 'jack'" not in html:
        bad.append('jack painter has no sprite')
    if bad:
        sys.exit('prop art: ' + '; '.join(bad))
    if a.boss_rooms:
        sys.exit(ch2_boss_rooms_main(a.site))
    if a.stakes_only:
        import stakes; sys.argv = [sys.argv[0], '--site', a.site] + (['--building', a.building] if a.building else []); stakes.main(); return
    if not a.building: ap.error('--building is required (or use --stakes-only)')
    if a.state: os.environ['BC_BKIT'] = '1'
    reg = json.load(open(os.path.join(HERE, 'buildings.json')))
    if a.building not in reg: sys.exit('unknown building id %s; known: %s' % (a.building, ', '.join(k for k in reg if not k.startswith('_'))))
    cfg = reg[a.building]; btype = a.type or cfg.get('type', 'base')
    outd = a.out or os.path.join(HERE, 'out', a.building); os.makedirs(outd, exist_ok=True)
    rep = R(a.building, btype, cfg); ran = []
    games = eatg_games(a.site)
    from playwright.async_api import async_playwright
    errs = []
    async with async_playwright() as p:
        srv, b, ctx, pg = await boot_ch2(p, a.site, errs)
        try:
            await J(pg, X.HOOKS); ran.append('fresh Chapter 2 start (WORLD_API.enter + c2Begin), 390x844 touch, 1x clock, own server port %d' % srv.server_address[1])
            bld = Building(pg, rep, errs, outd)
            e0 = len(errs)
            await J(pg, "(function(K){var e=c2S().e;K.forEach(function(k){delete e[k]});save();return 1})(%s)" % json.dumps(cfg.get('state_keys', [])))
            okr = await go_room(pg, cfg['entry'])
            rep.add('progress', 'old_save_without_building_state_loads', 'PASS' if okr and len(errs) == e0 else 'FAIL', {'state_keys_removed': cfg.get('state_keys', []), 'errors': errs[e0:e0 + 4]}, cfg['entry'])
            await go_room(pg, 'town', [2560, 3300, 0])
            sj = a.setup_js or cfg.get('setup_js')
            if sj: await J(pg, sj); ran.append('setup state: ' + sj[:120])
            if a.state:
                kr = await J(pg, "FFF_BKIT.apply('%s','%s')" % (a.building, a.state.replace("'", '')))
                rep.add('progress', 'kit_state_applied', 'PASS' if kr == 'ok' else 'FAIL', {'state': a.state, 'result': kr}, cfg['entry'])
                ran.append('kit state (FFF_BKIT.apply, debug flag ?bkit=1): ' + a.state)
            if a.state.startswith('after_boss'):
                try:
                    dr = await J(pg, "(function(){try{var d=c2DoorOf('%s');return d&&d.at?JSON.stringify(d.at):null}catch(e){return null}})()" % cfg['entry'])
                    if dr:
                        dx, dy = dr if isinstance(dr, list) else json.loads(dr)
                        await go_room(pg, 'town', [dx, dy + 90, 3]); await pg.wait_for_timeout(2500); await drain(pg, 6)
                        hc = jl(await J(pg, "JSON.stringify((function(){var free=!!((SAVE.mb&&SAVE.mb.c2_boss)||(root.FFF_FC&&FFF_FC.cleared&&FFF_FC.cleared())||root.FFF_FC_CLEAR);var n=document.querySelectorAll('.wsp.c2tw').length,all=document.querySelectorAll('.wsp.c2npc').length;return {free:free,corrupt:n,citizens:all}})())"))
                        rep.add('held', 'front_citizens_corrupted_until_kagero', 'PASS' if (hc['free'] or hc['corrupt'] > 0) else 'FAIL', {'door_at': [dx, dy], 'after_kagero': hc['free'], 'corrupted_citizens_near_front': hc['corrupt'], 'citizens_near_front': hc['citizens'], 'rule': 'a held front shows its controlled (purple) citizens until Kagero frees the town'}, cfg['entry'])
                except Exception as eh:
                    rep.add('held', 'front_citizens_corrupted_until_kagero', 'WARN', 'could not probe the front: %s' % eh, cfg['entry'])
            await bld.town_entry(); ran.append('town door entry via the town spot (player tap path)')
            rooms = await bld.explore(); ran.append('door discovery: every door-like spot/tag in every room activated the player way (stand at its point, tagTap / c2Act); %d transitions' % len([1 for v in bld.tried.values() if v.get('to')]))
            rep.edges = [{'from': v['from'], 'door': v['door'], 'to': v.get('to'), 'fade': v.get('fade'), 'sounds': v.get('sounds')} for v in bld.tried.values()]
            bld.judge_doors()
            for k in rooms: await bld.room_pass(k, fps=not a.no_fps)
            ran.append('per room: collision grid (okAt every 30 px), on-foot reachability, enemies, NPC size vs Sota, bubbles, sparkles + tap reactions, ambient track%s' % ('' if a.no_fps else ', 4 s FPS sample while walking, footsteps'))
            has_fight = any((rep.rooms.get(k) or {}).get('foes') for k in rooms)
            rep.fight_mode = btype == 'base' or has_fight
            if btype == 'shop': rep.add('shop', 'fight_detection', 'PASS', {'fights_in_building': bool(has_fight), 'enemy_and_stage_checks': 'ON' if has_fight else 'off'})
            if rep.fight_mode:
                if has_fight and a.state.startswith('after_boss'):
                    left = [[k, [(f.get('id') or f.get('key') or f.get('look'), f.get('src')) for f in (rep.rooms.get(k) or {}).get('foes') or []]] for k in rooms if (rep.rooms.get(k) or {}).get('foes')]
                    rep.add('enemies', 'after_boss_no_hostile_leftovers', 'FAIL', {'note': 'a battle-triggering foe is still inside after the boss; friendly door guards and posted crew are not in the foe list', 'foes_by_room': left}); print('after_boss: HOSTILE LEFTOVERS', left)
                elif has_fight: await safe(rep, 'enemies', 'fights_phase', bld.fights()); ran.append('fights: one per enemy type per room by walking into it; the first fight is LOST on purpose (loss path), the rest won by the harness')
                elif a.state.startswith('after_boss'): rep.add('enemies', 'any_enemy_inside', 'SKIP', 'after the boss no hostile foe is inside, as designed (BUILDING_STANDARD section 8); a leftover hostile foe would FAIL after_boss_no_hostile_leftovers; the fights run in the before-boss and fresh states'); print('SKIP any_enemy_inside: none left, as designed')
                else: rep.add('enemies', 'any_enemy_inside', 'FAIL' if btype == 'base' else 'SKIP', 'no enemy found in any room in this save state')
                from PIL import Image
                reg_p = os.path.join(os.path.dirname(outd.rstrip('/')), 'stages_seen.json'); seenS = json.load(open(reg_p)) if os.path.exists(reg_p) else {}
                for stg in rep.stages:
                    im = Image.open(stg['shot']); h = ahash(im, (0, 20, 390, 140)); stg['hash'] = h
                    others = sorted(set((bidk.split('|')[0], ham(h, hv)) for bidk, hv in seenS.items() if bidk.split('|')[0] != a.building and ham(h, hv) <= 10))
                    rep.add('stage', 'stage_not_reused_from_another_building', 'PASS' if not others else 'FAIL', {'type': stg['type'], 'same_as': others}, stg['room'])
                    seenS[a.building + '|' + stg['room'] + '|' + stg['type']] = h
                    ft = stg.get('feet') or {}
                    fl = (cfg.get('stage_floor') or {})
                    if fl:
                        bad = [w for w in ('enemy', 'player') if ft.get(w + '_rows') and abs(ft[w + '_rows'][1] - fl.get(w, -999)) > 10]
                        rep.add('stage', 'feet_on_floor_line', 'PASS' if not bad else 'FAIL', {'measured': ft, 'declared': fl}, stg['room'])
                    else:
                        rep.add('stage', 'feet_on_floor_line', 'MANUAL', {'type': stg['type'], 'measured_rows': ft, 'note': 'no floor line declared for this stage yet (Process #4); measured feet rows drawn on the contact sheet'}, stg['room'])
                json.dump(seenS, open(reg_p, 'w'), indent=1)
                ran.append('battle stage: screenshot per enemy type, perceptual hash vs stages seen in other building runs (out/stages_seen.json), fighter-layer pixel diff for feet rows')
            await safe(rep, 'people', 'npc_visible_phase', bld.npc_visible_check()); ran.append('npc_visible: every placed NPC draws (not hidden, not see-through, image loaded with opaque pixels, not buried under a foreground prop unless declared in npc_cover)')
            if btype == 'base':
                await safe(rep, 'map', 'map_phase', bld.map_check()); ran.append("Map: pause('map') in the first and last room, floor-plan svg read")
                await safe(rep, 'map', 'rest_phase', bld.rest_check()); ran.append('rest: SAVE.hp=1, tap the Rest spot, HP must refill')
                cands = [(k, s_['id'], s_.get('lab', '')) for k in rooms for s_ in bld.info[k]['spots'] if re.search(r'(short|lift|ladder|chute|back ?door|hatch)', s_['id'] + ' ' + (s_.get('lab', '') or ''), re.I)]
                rep.add('map', 'shortcut_back_unlocks', 'MANUAL', {'candidates': cands[:8]})
            sids = await safe(rep, 'shop', 'shop_phase', bld.shop_check()); ran.append('menus: tap each counter/menu spot, real tap on its close control')
            if btype == 'shop' or getattr(rep, 'food', None):
                byshop = jl(await J(pg, "JSON.stringify((function(){var o={};Object.keys(SHOPS).forEach(function(k){o[k]=(SHOPS[k].items||[]).map(function(i){return i.id})});return o})())")) or {}
                games['__by_shop__'] = {k: [games.get(i) for i in v if games.get(i)] for k, v in byshop.items()}
                await safe(rep, 'shop', 'minigame_phase', bld.minigame_check(games)); ran.append('food/drink: every menu item checked against the EATG table; EATG.open launch + EATG.sim completion; game type compared with every other shop')
            await safe(rep, 'progress', 'reload_phase', bld.reload_check(a.site)); ran.append('save(), page reload, Continue (WORLD_API.enter): landing + beaten enemies re-checked')
            texts = []
            for k, rr in rep.rooms.items():
                texts.append(rr.get('n', '')); texts += [x.get('line', '') for x in rr.get('reacts', [])]; texts += [s_.get('lab', '') for s_ in rr.get('spots', [])]
            if rep.map: texts.append(json.dumps(rep.map.get('data')))
            fx = [t for t in texts if re.search(r'fox\s*fire|foxfire', t or '', re.I)]
            try:  # GGD-388 D5 3c: a holder or crew name that ends in s takes a bare apostrophe ("Nails' men", never "Nails's")
                for k, rr in rep.rooms.items(): texts += [x.get('full', '') for x in rr.get('reacts', [])]
                _st, _inf = possessive_scan(a.site, texts)
                rep.add('lines', 'holder_possessive_spelling', _st, _inf)
                ran.append('possessive spelling: holder and crew names ending in s, in every room and crew line read this run and every string in index.html')
            except Exception as e: rep.add('lines', 'possessive_check_crashed', 'WARN', repr(e)[:200])
            try:  # section 19 Building stakes (static: buildings.json "stakes" + hooks in index.html; stakes.py)
                import stakes as SK
                for ck, stt, info in (SK.run(a.site, a.building).get(a.building) or {}).get('items', []): rep.add('stakes', ck.split('/', 1)[1], stt, info)
                ran.append('building stakes (section 19): declaration in buildings.json, two-way, cap, live + recap, Library bar, hooks found in index.html (static, stakes.py)')
            except Exception as e: rep.add('stakes', 'stakes_check_crashed', 'WARN', repr(e)[:200])
            try:  # section 20 Prop readability (props.py): is/reads_as, hero close-ups, flat boxes, neat stacking, no perching, yen locale
                os.environ['BC_STATE'] = str(getattr(a, 'state', None) or 'fresh')  # GGD-388: props.load filters only_states on it
                try:  # GGD-388 E: the harness may beat the boss during a fresh/before_boss run; the props then follow the live after-boss state
                    if cfg.get('boss') and await J(pg, "!!(SAVE.mb&&SAVE.mb['%s'])" % cfg['boss']) is True and not os.environ['BC_STATE'].startswith('after_boss'): os.environ['BC_STATE'] = 'after_boss'
                except Exception: pass
                import props as PR
                def _padd(name, status, info, room=''): rep.add('props', name, status, info, room)
                await PR.check(pg, J, a.site, a.building, _padd, os.path.join(a.site, 'review', 'props'), enter=lambda k: go_room(pg, k))
                ran.append('prop readability (section 20): is + reads_as on every prop, 3x hero close-ups in review/props/ (review unlabeled), flat-box detector, neat stacking, no perched props, yen locale (props.py)')
            except Exception as e: rep.add('props', 'props_check_crashed', 'WARN', repr(e)[:200])
            try:  # section 21 Furniture is solid (collision.py): footprints probed with the game's collision grid and a real walk; no spawn inside a prop
                import collision as CO, props as PR2
                def _cadd(name, status, info, room=''): rep.add('collision', name, status, info, room)
                await CO.check_building(pg, J, sys.modules['bclib'], a.building, PR2.load(a.site, a.building)[0], rooms, _cadd, True, lambda k: go_room(pg, k))
                ran.append('furniture is solid (section 21): collision grid + real walk probe at every declared footprint, no enemy/spawn inside a prop (collision.py)')
            except Exception as e: rep.add('collision', 'collision_check_crashed', 'WARN', repr(e)[:200])
            if cfg.get('staging'):
                try:  # section 21b Scene staging is clear (staging.py, CH2-PLAYTEST-FIX #2, Ernest t4477u): no prop / idle enemy on a scripted scene's marks or walk lanes
                    import staging as STG, props as PR3
                    def _sadd(name, status, info, room=''): rep.add('staging', name, status, info, room)
                    await STG.check_building(pg, J, cfg, PR3.load(a.site, a.building)[0], _sadd, lambda k: go_room(pg, k))
                    ran.append('scene staging clear (section 21b): declared props, collision grid and idle enemies/NPCs off every scene mark and walk lane (staging.py)')
                except Exception as e: rep.add('staging', 'staging_check_crashed', 'WARN', repr(e)[:200])
            try:  # section 23 Added props are not oversized (added_props.py, GGD-403 / Erik t2601u): only props NEW against the baseline (BC_BASELINE, default origin/main) vs Ryo and the room's same-kind furniture
                import added_props as AP
                def _aadd(name, status, info, room=''): rep.add('added_props', name, status, info, room)
                await AP.check_rooms(pg, J, list(rooms), _aadd, a.site, os.environ.get('BC_BASELINE') or 'origin/main', enter=lambda k: go_room(pg, k))
                ran.append('added props are not oversized (section 23): props new since the baseline (new image files, .ofp props, new declared props) <= per-kind caps x Ryo and <= 1.3x the room median of the same kind; bond-moment props via added_props.py --moments (added_props.py)')
            except Exception as e: rep.add('added_props', 'added_props_check_crashed', 'WARN', repr(e)[:200])
            if btype == 'base':
                try:  # section 22 Enemy density (density.py, Erik t2452u): foes per 1M walkable px vs the Library's 2.1, FAIL under 80%
                    # GGD-388: measured in its own fresh page at the declared crew state (density.py standalone), not in this page,
                    # where the loss / fight checks above have already knocked crew out (read 10 of 23 in the depot)
                    import subprocess, tempfile
                    _dj = tempfile.mktemp(suffix='.json')
                    subprocess.run([sys.executable, os.path.join(HERE, 'density.py'), '--building', a.building, '--site', a.site, '--json', _dj], timeout=900, capture_output=True)
                    _dr = json.load(open(_dj)).get(a.building) or ['WARN', {'note': 'density.py gave no result'}]
                    rep.add('enemies', 'density_vs_walkable_area', _dr[0], _dr[1])
                    ran.append('enemy density (section 22): live crew per room (game data, not camera) over walkable area (okAt every 30 px); FAIL under 80 pct of 2.1 per 1M px (density.py)')
                except Exception as e: rep.add('enemies', 'density_check_crashed', 'WARN', repr(e)[:200])
            if a.building == 'masa_depot':
                try:  # t4582u (Erik): Masa depot raid visual rules - orphan '...' bubbles, enemies on furniture, facing walls, mixed crews, old Masa sprite
                    import raid_visual as RV
                    await RV.check(pg, J, lambda name, status, info, room='': rep.add('raid', name, status, info, room))
                    ran.append("Masa depot raid visual rules: all 8 depot rooms and the combat rooms after a cleared wave, 3 samples each: zero orphan Talk bubbles, zero enemies on furniture, zero enemies whose drawn facing points into a wall, crew is the orange Rider or a Rider Loader / Mechanic, Masa drawn with the official mb2_depotK sheet")
                except Exception as e: rep.add('raid', 'raid_visual_check_crashed', 'FAIL', repr(e)[:200])
            try:  # v6.7.23 interior polish & door/furniture prevention checks (room_polish.py)
                import room_polish as RP
                await RP.check(pg, J, a.site, lambda name, status, info, room='': rep.add('room_polish', name, status, info, room))
                ran.append('room polish & door/furniture guardrails (v6.7.23): interior_door_fade, door_spawn_beside_arrival_door, connecting_door_side_matches_exterior, door_on_wall_and_standard_size, no_painted_box_behind_framed_door, furniture_solid, counter_talk_reachable, plant_gap, duplicate_door (room_polish.py)')
            except Exception as e: rep.add('room_polish', 'room_polish_check_crashed', 'FAIL', repr(e)[:200])
            rep.add('brand', 'no_fox_fire_branding', 'PASS' if not fx else 'FAIL', fx[:5])
            ran.append('branding scan of room names, labels, lines and Map text')
            new_err = [e for e in errs if 'favicon' not in e]
            rep.add('boot', 'no_console_or_page_errors', 'PASS' if not new_err else 'FAIL', new_err[:6])
        finally:
            try: await b.close()
            except Exception: pass
            srv.shutdown()
    if a.building == 'masa_depot':
        try:  # masa v3 (Ernest t4794u): live hard FAIL if Masa's dedicated kneel / down art is clipped, missing, or replaced by a rotated fallback
            import masa_pose as MP
            st_, info_ = await MP.run(a.site, outd)
            rep.add('masa_depot', 'masa_lift_downed_sprite_unclipped', st_, info_)
        except Exception as e: rep.add('masa_depot', 'masa_lift_downed_sprite_unclipped', 'FAIL', 'check crashed: ' + repr(e)[:200])
        ran.append('masa_lift_downed_sprite_unclipped: live post-fight freight-lift scene, Masa kneel + down: dedicated art used (no *-fallback, no CSS rotate), image loaded, .wpose container aspect fits the image (contain) and no clipping ancestor cuts it > 2 pct')
    for sec_, name_, st_, info_ in masa_depot_rules(html):
        rep.add(sec_, name_, st_, info_)
    if a.building == 'masa_depot':
        try:  # GG-241 (Ernest t4769u): Masa fight balance + Raid Clock / Overtime guardrails, live, hard FAIL
            import masa_balance as MB
            for sec_, name_, st_, info_ in await MB.run(a.site, outd):
                rep.add(sec_, name_, st_, info_)
        except Exception as e: rep.add('masa_balance', 'masa_balance_check_crashed', 'FAIL', 'check crashed: ' + repr(e)[:200])
        ran.append('masa_balance: GG-241 live Level 6 stats (Masa 46-48 HP, Guard cap 5, Pallet Ram 6; Raiders 12-13 HP, Guard cap 2), Heat 0-1 no reinforcement, Heat 2-3 one slot-gated reinforcement with <= 3 standing, Bike Bay Alarm Breaker Heat -1..2 + cancelled reinforcement + ALARM CUT callout, Raid Clock countdown / OVERTIME HUD / prepped Masa / On-Schedule Bonus yen + Spirit, no hidden HP sponge')
    try:  # GG-244 PR A (Issue #27): Ch2+ boss-room guardrail for this building's boss rooms (static; Ch1 skipped; pre-PR-C rooms WARN)
        _bh = open(os.path.join(a.site, 'index.html'), encoding='utf-8').read()
        _brows, _bhelp, _bkeys = ch2_boss_room_audit(_bh, a.building)
        if not _bhelp and a.building == 'masa_depot': rep.add('boss_room', 'ch2_boss_room_registry', 'FAIL', 'shared CH2_BOSS_ROOMS registry / outside-reload helper missing from index.html')
        for _br in _brows:
            rep.add('boss_room', 'ch2_boss_room_entry_and_outside_reload', _br['status'], {'room': _br['room'], 'boss': _br['boss'], 'entry': _br['entry'], 'reload': _br['reload'], 'exempt': _br['exempt'], 'gaps': _br['gaps'], 'pr_c': _br['pr_c']}, _br['room'])
        if _brows: ran.append('Ch2+ boss-room guardrail (GG-244 PR A): entry starts the encounter, post-boss reload outside via CH2_BOSS_ROOMS, own-faction-handover exemption; pre-PR-C rooms WARN (static)')
    except Exception as e: rep.add('boss_room', 'ch2_boss_room_check_crashed', 'WARN', repr(e)[:200])
    ran.append('masa_depot_rules: static BF-006..BF-013 guardrails (safe-room machines, border, futon, bond labels, Masa minigame, boss staging, Heat tuning)')
    verdict, cnt = write_report(rep, outd, ran)
    try:
        import sheet; sheet.build(os.path.join(outd, 'report.json'), os.path.join(outd, 'contact_sheet.png'))
    except Exception as e: L('SHEET_ERR', repr(e))
    L('VERDICT', verdict, cnt, outd)

if __name__ == '__main__':
    asyncio.run(main())
