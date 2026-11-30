"""v6568-staffroom (GGD-107) + sun1-faculty (4 rooms, note -> Print Room cabinet) end-to-end: Sota's quest, the key, the annex, the box, the lesson, challenger rooms + gating, old saves.
Usage: test_staffroom.py [ROOT] [SHOTS]   (playwright: /workspace/pwenv/bin/python3)"""
import asyncio, json, sys, time
from pathlib import Path
sys.path.insert(0, '/workspace/handheld/hhtools')
from h import *
from srv import serve
from playwright.async_api import async_playwright

ROOT = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parents[2])
SHOTS = Path(sys.argv[2] if len(sys.argv) > 2 else '/workspace/v6568/review_staffroom'); SHOTS.mkdir(parents=True, exist_ok=True)
SAVE0 = json.load(open('/workspace/handheld/hhtools/save_c1.json'))
R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:300] if info != '' else ''), flush=True)
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception: return r
WJ = '\u2060\u200b\u200c\u200d\ufeff'
def clean(t): return ''.join(ch for ch in (t or '') if ch not in WJ).lstrip('\u25b8').strip()
DLG = """JSON.stringify((function(){var d=document.getElementById('wdlg');return {on:!!(d&&/\\bon\\b/.test(d.className)),t:d?d.textContent:'',b:d?[...d.querySelectorAll('button')].filter(function(e){return e.offsetParent!==null}).map(function(e){return e.textContent.trim()}):[]};})())"""
async def dlg(pg): 
    d = await J(pg, DLG); d['t'] = clean(d.get('t')); d['b'] = [clean(x) for x in d.get('b', [])]; return d
async def click_btn(pg, rx):
    return await J(pg, """(function(){var d=document.getElementById('wdlg');var b=[...d.querySelectorAll('button')].filter(function(e){return e.offsetParent!==null&&new RegExp(%s,'i').test(e.textContent.replace(/[\\u2060\\u200b-\\u200d\\ufeff]/g,''))})[0];if(!b)return 0;b.click();return 1})()""" % json.dumps(rx))
async def advance(pg, stop_rx=None, n=24):
    """tap through scene lines; stop when a button matching stop_rx shows (returns the dialog) or the box closes"""
    seen = []
    for _ in range(n):
        await pg.wait_for_timeout(380)
        d = await dlg(pg)
        if d['t']: seen.append(d['t'])
        if stop_rx and any(__import__('re').search(stop_rx, b, __import__('re').I) for b in d['b']): return d, seen
        if not d['on']: return d, seen
        if not await click_btn(pg, '^(Next|Continue|OK|Close|\u203a|\u25b6)'):
            await J(pg, "(function(){var d=document.getElementById('wdlg');if(d)d.click();return 1})()")
    return await dlg(pg), seen
async def shot(pg, name):
    await pg.wait_for_timeout(250); await pg.screenshot(path=str(SHOTS / name)); return str(SHOTS / name)
async def frame(pg, x, y, d=0):
    await J(pg, "(function(){W.ryo.x=%d;W.ryo.y=%d;W.ryo.dir=%d;W.aoi.x=%d;W.aoi.y=%d;place(W.ryo,0);place(W.aoi,0);camera(true);W.tagSig='force';return 1})()" % (x, y, d, x - 40, y + 10))
    await pg.wait_for_timeout(350)

STATE = """(function(mb, hh, sqy){ SAVE.ch1=0; SAVE.gouki=0; SAVE.ngp=0; var wc=document.getElementById('wchap'); if(wc) wc.remove(); SAVE.chapter=1; SAVE.int=null; SAVE.dgRf=null; SAVE.mb=SAVE.mb||{};
  ['mb_lib','mb_art','mb_cafe','mb_field'].forEach(function(k){delete SAVE.mb[k];}); mb.forEach(function(k){SAVE.mb[k]=1;});
  SAVE.hh=hh; if(SAVE.dg) delete SAVE.dg.staff; if(SAVE.qOff) delete SAVE.qOff.hh_q; if(typeof sqState==='function'){ var s=sqState('sq_yuto'); s.st=sqy; } save(); return 1; })(%s,%s,%d)"""
async def load_state(pg, mb, hh='null', sqy=0):
    await J(pg, STATE % (json.dumps(mb), hh, sqy))
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await ev(pg, "clearRoam();W.spawnT=1e12;var wc=document.getElementById('wchap'); if(wc) wc.remove();1"); await pg.wait_for_timeout(300); await ev(pg, HUSH)
async def room(pg, rid):
    await ev(pg, HUSH)
    if rid.startswith('sr_'): await J(pg, "if(W.inside)intExit(true);FFF_SR.go('%s');1" % rid[3:])
    else:
        fn = {'dl_': "libGo('%s')", 'am_': "artGo('%s')", 'cf_': "cafGo('%s')", 'sf_': "fldGo('%s')"}.get(rid[:3])
        await J(pg, "if(W.inside)intExit(true);" + ((fn % rid[3:]) if fn else "intGo('%s')" % rid) + ";1")
    await pg.wait_for_timeout(1300); await ev(pg, HUSH); await J(pg, "W.tagSig='force';tagsBuild();1"); await pg.wait_for_timeout(200)
HHSNAP = """JSON.stringify({in:W.inside&&W.inside.id, hh:(W.hhS||[]).filter(function(q){return q.s&&q.s.el&&q.s.el.parentNode}).map(function(q){var m=q.s.el.querySelector('.qmark.hhq');return {id:q.id,x:Math.round(q.s.x),y:Math.round(q.s.y),mark:m?m.textContent:''}}),
  tags:(W.tagL||[]).filter(function(t){return /:hh:/.test(t.key)}).map(function(t){return {k:t.key,ring:!!t.hhIcon,q:!!t.hhQuest,cls:t.cls||''}})})"""
ROOMS_C1 = ['hstaff', 'c1a', 'c1b', 'cmus', 'train', 'hall', 'dl_ante', 'am_print', 'cf_staff', 'sf_coach', 'sf_showers']
HOME = {'sota': 'hstaff', 'rin': 'c1a', 'haru': 'c1b', 'kaito': 'cmus', 'yuto': 'train', 'glitch': 'sf_showers'}
async def census(pg):
    found = {}; snaps = {}
    for rid in ROOMS_C1:
        await room(pg, rid); s = await J(pg, HHSNAP); snaps[rid] = s
        for q in s['hh']: found.setdefault(q['id'], []).append(rid)
    return found, snaps
async def ent(pg, eid):
    await ev(pg, HUSH); await J(pg, "if(W.inside)intExit(true);1"); await pg.wait_for_timeout(500)
    r = await J(pg, "(function(){var e=entOf('%s');W.ryo.x=e.out[0];W.ryo.y=e.out[1];place(W.ryo,0);camera(true);return String(entUse(e))})()" % eid)
    for _ in range(8):
        await pg.wait_for_timeout(400)
        if await J(pg, "!!(W.inside || /ocked/.test(((document.getElementById('wcomment')||{}).textContent||'')+((document.getElementById('wdlg')||{}).textContent||'')))"): break
    return r, await J(pg, "JSON.stringify({in:W.inside&&W.inside.id,x:Math.round(W.ryo.x),y:Math.round(W.ryo.y),txt:((document.getElementById('wdlg')||{}).textContent||'')+' | '+((document.getElementById('wtoast')||{}).textContent||'')+' | '+((document.getElementById('wcomment')||{}).textContent||'')})")

async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        ALL = ['mb_lib', 'mb_art', 'mb_cafe', 'mb_field']

        # ---------- 1. before the Library: no Sota, annex locked ----------
        await load_state(pg, [])
        found, _ = await census(pg)
        ok('fresh Ch1 (no base cleared): no challenger anywhere', not found, found)
        r, st = await ent(pg, 'staff_w')
        ok('fresh: Staff Room door stays locked (no key; a story beat may take over the screen in this synthetic state)', not str(st['in'] or '').startswith('sr_') and r == 'false' and not await J(pg, 'FFF_SR.key()'), [r, st])

        # ---------- 2. Library cleared: Sota only gold marker; annex locked; no quest in Journal ----------
        await load_state(pg, ['mb_lib'])
        found, snaps = await census(pg)
        ok('after Library: Sota sits in the On-Call Room (hstaff), Rin in 1-A, Haru in 1-B, nobody else', found == {'sota': ['hstaff'], 'rin': ['c1a'], 'haru': ['c1b']}, found)
        s = snaps['hstaff']; sota = [q for q in s['hh'] if q['id'] == 'sota']
        ok('Sota on the sofa at [255,532] with a gold "!"', sota and sota[0]['x'] == 255 and sota[0]['y'] == 532 and sota[0]['mark'] == '!', s)
        ok('Sota talk bubble is the gold quest one (hhq), no challenger ring', any(t['q'] and not t['ring'] for t in s['tags']), s['tags'])
        ok('Rin / Haru: plain chat bubble (no gold ring, no marker) before the quest', all(not t['ring'] and not t['q'] for rid in ('c1a', 'c1b') for t in snaps[rid]['tags']) and all(not q['mark'] for rid in ('c1a', 'c1b') for q in snaps[rid]['hh']), [snaps['c1a'], snaps['c1b']])
        n = await J(pg, "document.querySelectorAll('.qmark.hhq').length")
        rows = await J(pg, "JSON.stringify({a:sideRows('active').map(function(r){return r.id}), live:v640Live('hh_q'), pins:questTargets(true).filter(function(t){return t.qid==='hh_q'}).length})")
        ok('quest NOT in the Journal / map before Sota gives it', 'hh_q' not in rows['a'] and not rows['live'] and rows['pins'] == 0, rows)
        r, st = await ent(pg, 'staff_w')
        ok('after Library, no key: Staff Room west door locked (message mentions the janitor\u2019s key ring)', st['in'] is None and 'Locked' in st['txt'] and 'janitor' in st['txt'], st)
        await J(pg, "camera(true);1"); await pg.wait_for_timeout(1800); await shot(pg, '01_annex_locked_before_key.png'); await ev(pg, HUSH)
        r, st = await ent(pg, 'staff_n')
        ok('after Library, no key: north door locked too', not str(st['in'] or '').startswith('sr_'), st)
        hall = await J(pg, "INT.hstaff.n")
        ok('hstaff is named "On-Call Room"', hall == 'On-Call Room', hall)
        # Rin talks normally only (t919u)
        await room(pg, 'c1a'); await frame(pg, 530, 372, 2)
        await J(pg, "FFF_HH.talk('rin');1"); d, seen = await advance(pg, 'Play|Bet|Practice|Challenge')
        ok('before the quest: Rin just chats, no Play option', not any('Play' in x or 'Bet' in x for x in d['b']) and seen, {'seen': seen[-2:], 'b': d['b']})
        await shot(pg, '02_rin_chat_only.png'); await ev(pg, HUSH)

        # ---------- 3. Sota: FF8 talk menu ----------
        await room(pg, 'hstaff'); await frame(pg, 255, 576, 3)
        await shot(pg, '03_oncall_sota_marker.png')
        await J(pg, "FFF_HH.talk('sota');1")
        d, seen = await advance(pg, 'gossip')
        ok('Sota opens with a gossip line + a game line', any('hum' in x for x in seen) and any('Sh\u014dnen Showdown' in x for x in seen), seen)
        ok('then the choice: Latest gossip / Tell me about the game / Later', d['b'][:3] == ['Latest gossip', 'Tell me about the game', 'Later'] or set(['Latest gossip', 'Tell me about the game']) <= set(d['b']), d['b'])
        await shot(pg, '04_sota_choice.png')
        await click_btn(pg, '^Latest gossip'); d, seen = await advance(pg, 'gossip')
        ok('"Latest gossip" tells gossip and comes back to the menu (no quest yet)', seen and 'Latest gossip' in d['b'] and not await J(pg, "!!(SAVE.hh&&SAVE.hh.tip)"), seen[-1:])
        await J(pg, "root.__toasts=[]; if(!root.__tw){root.__tw=1; var __t0=toast; toast=function(t){root.__toasts.push(String(t)); return __t0.apply(this,arguments)};} 1")
        await click_btn(pg, 'about the game'); await pg.wait_for_timeout(500); await shot(pg, '05_sota_game_line.png')
        d, seen = await advance(pg, 'gossip')
        txt = ' '.join(seen)
        ok('game option: why he hides, confiscated console, other one in the Staff Room building, possessed guys', all(w in txt for w in ('hiding', 'Confiscated', 'Staff Room building', 'possessed')), txt[:400])
        ok('Sota hands over a key swiped from the janitor\u2019s key ring', 'janitor' in txt and 'key ring' in txt, txt[-300:])
        h = await J(pg, "JSON.stringify(SAVE.hh)")
        ok('quest starts only now: tip=1 and key=1', h.get('tip') == 1 and h.get('key') == 1, h)
        tq = await J(pg, "JSON.stringify({toast:root.__toasts, q:(document.getElementById('wquest')||{}).textContent})")
        ok('"Got: Staff Room Key" toast + NEW QUEST banner', any('Got:' in t and 'Staff Room Key' in t for t in tq['toast']) and 'A Game in the Staff Room' in (tq['q'] or ''), tq)
        await shot(pg, '06_got_key.png'); await ev(pg, HUSH)
        await J(pg, "W.tagSig='force';tagsBuild();FFF_HH.give.paint();1")
        s = await J(pg, HHSNAP)
        ok('while the quest runs: no marker on Sota', all(not q['mark'] for q in s['hh']) and all(not t['q'] for t in s['tags']), s)
        await J(pg, "FFF_HH.talk('sota');1"); d, seen = await advance(pg, 'gossip')
        ok('talking again: short "again" line + menu with "About the Staff Room"', 'About the Staff Room' in d['b'], d['b'])
        await ev(pg, HUSH)
        # Journal + map
        det = await J(pg, "JSON.stringify({a:sideRows('active').map(function(r){return r.id}), d:questDetail('hh_q'), pins:questTargets(true).filter(function(t){return t.qid==='hh_q'})})")
        ok('Journal: "A Game in the Staff Room" active, 5 steps, step 1 done, key item noted', 'hh_q' in det['a'] and len(det['d']['steps']) == 5 and det['d']['steps'][0][1] and 'Staff Room Key' in det['d']['prog'] + det['d']['steps'][0][0], det['d'])
        ok('map pin on the annex (Staff Walk)', det['pins'] and det['pins'][0]['lab'] == 'Staff Room' and abs(det['pins'][0]['x'] - 2190) < 80, det['pins'])
        await J(pg, "if(W.inside)intExit(true);1"); await pg.wait_for_timeout(600)
        await J(pg, "W.jq=null; W.jtab='active'; pause('journal');1"); await pg.wait_for_timeout(900); await shot(pg, '07_journal_list.png')
        await J(pg, "W.jq='hh_q'; W.jtab='active'; pause('journal');1"); await pg.wait_for_timeout(900)
        jd = await J(pg, "(document.getElementById('wpause')||{}).textContent||''")
        ok('Journal detail renders the 5 steps + key item', all(w in jd for w in ('Talk to Arai Sota', 'Unlock the Staff Room', 'confiscation box in the Staff Room', 'Print Room paper cabinet', 'Bring the handheld back', 'Staff Room Key')), jd[:600])
        await shot(pg, '08_journal_detail.png')
        await J(pg, "try{phClose()}catch(e){}; W.paused=false; W.dlg=false; pause('map');1"); await pg.wait_for_timeout(1500)
        pins = await J(pg, "JSON.stringify([...document.querySelectorAll('#wpause .pmap .mk')].map(function(e){return (e.dataset.q||'')+'|'+e.textContent+'|'+e.className}))")
        ok('pause map shows the Staff Room pin', any('hh_q' in x or 'Staff Room' in x for x in pins), pins)
        await shot(pg, '09_map_pin.png')
        await J(pg, "try{phClose()}catch(e){}; var w=document.getElementById('wpause'); if(w) w.className=''; W.paused=false; W.dlg=false; 1"); await ev(pg, HUSH)

        # ---------- 4. the key opens the doors ----------
        r, st = await ent(pg, 'staff_n')
        ok('with the key: north (back) door opens into the Staff Room', st['in'] == 'sr_staff', st)
        await J(pg, "intExit(true);1"); await pg.wait_for_timeout(600)
        out0 = await J(pg, "JSON.stringify([Math.round(W.ryo.x),Math.round(W.ryo.y)])")
        r, st = await ent(pg, 'staff_w')
        ok('with the key: west door opens into the Staff Entrance', st['in'] == 'sr_ent' and await J(pg, "SAVE.hh.ann") == 1, st)
        # real walk-in from outside
        await J(pg, "intExit(true);1"); await pg.wait_for_timeout(700)
        await J(pg, "(function(){var e=entOf('staff_w');W.ryo.x=e.out[0]-30;W.ryo.y=e.out[1];place(W.ryo,0);camera(true);var p=findPath(W.ryo.x,W.ryo.y,e.at[0]+10,e.at[1]);W.path=p||[];if(p&&p.length)W.goal=p[p.length-1];return 1})()")
        for _ in range(20):
            await pg.wait_for_timeout(400)
            if await J(pg, "!!(W.inside&&W.inside.id==='sr_ent')"): break
        ok('walking into the west doorway on Staff Walk goes in', await J(pg, "!!(W.inside&&W.inside.id==='sr_ent')"))
        # every room + doors + roamers
        fps_rooms = {}
        walk = [('ent', None), ('staff', 'gN'), ('prin', 'gW'), ('staff', 'gE'), ('ent', 'gS'), ('print', 'gE'), ('ent', 'gW')]  # sun1-faculty: 4 rooms
        cur = 'ent'
        for i, (k, door) in enumerate(walk):
            if door:
                await ev(pg, HUSH); await J(pg, "W.dgF=(W.dgF||[]);dgAct('%s');1" % door); await pg.wait_for_timeout(1300)
                got = await J(pg, "W.inside&&W.inside.id")
                ok('door %s from %s leads to %s' % (door, cur, k), got == 'sr_' + k, got); cur = k
            st = await J(pg, "JSON.stringify({foes:(W.dgF||[]).length, land:[Math.round(W.ryo.x),Math.round(W.ryo.y)], okAt:okAt(W.ryo.x,W.ryo.y)})")
            if k not in fps_rooms:
                ok('%s: possessed students (%d) and a walkable landing' % (k, st['foes']), st['foes'] >= 1 and st['okAt'], st)
                land = await J(pg, "JSON.stringify((function(){var D=INT[W.inside.id],o=[];D.spots.forEach(function(s){if(s.dr){o.push([s.id,okAt(s.at[0],s.at[1])]);}});return o})())")
                ok('%s: every door spot stands on the floor' % k, all(x[1] for x in land), land)
                await J(pg, "W.dgF.forEach(function(f){f.stun=99});1")  # freeze for the photo
                await shot(pg, '10_room_%s.png' % k); await J(pg, "W.dgF.forEach(function(f){f.stun=0});1")
                fps_rooms[k] = 1
        # roamers see / chase / touch-fight (existing loop)
        await room(pg, 'sr_print'); await J(pg, "(function(){var f=W.dgF[0];W.cool=0;W.ryo.x=f.s.x+20;W.ryo.y=f.s.y;place(W.ryo,0);camera(true);return 1})()")
        fight = False
        for _ in range(15):
            await pg.wait_for_timeout(300)
            if await J(pg, "!!W.dgFight || !!(W.fightCtx) || /on/.test((document.getElementById('battle')||{}).className||'')"): fight = True; break
        ok('touching a roamer starts a fight (dgFrame)', fight)
        await shot(pg, '11_fight_start.png')
        # resolve the fight as a win through the game's own after-hook, then reload
        await J(pg, "(function(){try{dgAfter(true,{ctx:{dg:'staff',dgk:W.dgFight&&W.dgFight.key||'sprint0'}})}catch(e){} return 1})()")
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await ev(pg, HUSH)
        down = await J(pg, "JSON.stringify(dgS('staff').f)")
        await room(pg, 'sr_print')
        ok('a beaten roamer stays down (dgS(staff).f)', down.get('sprint0') == 1 and await J(pg, "W.dgF.length") == 0, down)
        # kit
        await room(pg, 'sr_ent'); await frame(pg, 918, 440, 3)
        before = await J(pg, "JSON.stringify(Object.assign({}, (typeof herbS==='function'?herbS():SAVE.herbs)||{}))")
        await J(pg, "root.__toasts=[]; if(!root.__tw){root.__tw=1; var __t0=toast; toast=function(t){root.__toasts.push(String(t)); return __t0.apply(this,arguments)};} dgAct('sr_kitS');1"); await pg.wait_for_timeout(500)
        k1 = await J(pg, "JSON.stringify({kit:dgS('staff').kit, mats:Object.assign({}, (typeof herbS==='function'?herbS():SAVE.herbs)||{})})")
        ok('staff entrance first-aid kit gives gauze + tape (mat float, no card), then empties', (k1['mats'].get('gauze', 0) - before.get('gauze', 0)) == 1 and (k1['mats'].get('tape', 0) - before.get('tape', 0)) == 1 and k1['kit'].get('sr_kitS') == [], {'before': before, **k1})
        tags = await J(pg, "JSON.stringify(W.tagL.map(function(t){return t.key}))")
        ok('emptied kit tag goes away', not any('kitS' in t for t in tags), tags)
        ok('kit message shows in Ch1 (keep-list) as "Staff first-aid kit: ..."', any(t.startswith('Staff first-aid kit:') for t in await J(pg, "JSON.stringify(root.__toasts)")) and 'Staff first-aid kit' in await J(pg, "(document.getElementById('wtoast')||{}).textContent||''"), await J(pg, "JSON.stringify(root.__toasts)"))
        # the box (sun1-faculty): a note pointing to the Print Room; the handheld is in the paper cabinet there
        await room(pg, 'sr_staff'); await J(pg, "W.dgF.forEach(function(f){f.stun=99});1"); await frame(pg, 930, 310, 3)
        tags = await J(pg, "JSON.stringify(W.tagL.map(function(t){return t.key+'|'+t.lab}))")
        ok('Staff Room confiscation box shows "Search" before the clue', 'sr_staff:sr_cbox|Search' in tags, tags)
        await J(pg, "root.__toasts=[];W.dgF[0].st='chase';dgAct('sr_cbox');1"); await pg.wait_for_timeout(400)
        ch = await J(pg, "JSON.stringify({clue:SAVE.hh.clue||0,t:root.__toasts,vis:(document.getElementById('wtoast')||{}).textContent})")
        ok('box blocked while chased ("Not with them on you." shows in Ch1)', not ch['clue'] and 'Not with them on you.' in ch['t'] and 'Not with them' in (ch['vis'] or ''), ch)
        await J(pg, "W.dgF.forEach(function(f){f.st='walk';f.wait=1e9});W.dlg=false;1")
        await J(pg, "dgAct('sr_cbox');1"); await pg.wait_for_timeout(500); await shot(pg, '12_staff_box_note.png'); d, seen = await advance(pg)
        h = await J(pg, "JSON.stringify(SAVE.hh)")
        ok('box gives the note pointing to the Print Room paper cabinet (clue=1, not own yet)', h.get('clue') == 1 and not h.get('own') and any('Print Room paper cabinet' in x for x in seen), seen)
        det = await J(pg, "JSON.stringify({d:questDetail('hh_q'), pins:questTargets(true).filter(function(t){return t.qid==='hh_q'})})")
        ok('Journal: step 3 (box) done, step 4 "Print Room paper cabinet" next; pin still on the annex', det['d']['steps'][2][1] and not det['d']['steps'][3][1] and 'Print Room' in det['d']['prog'] and det['pins'] and det['pins'][0]['lab'] == 'Staff Room', det)
        await J(pg, "W.tagSig='force';tagsBuild();1"); tags = await J(pg, "JSON.stringify(W.tagL.map(function(t){return t.key+'|'+t.lab}))")
        ok('after the note the box is a Look', 'sr_staff:sr_cbox|Look' in tags, tags)
        await room(pg, 'sr_print'); await J(pg, "W.dgF.forEach(function(f){f.stun=99;f.st='walk';f.wait=1e9});1"); await frame(pg, 516, 432, 3)
        await shot(pg, '12b_print_cabinet_handheld.png')
        tags = await J(pg, "JSON.stringify(W.tagL.map(function(t){return t.key+'|'+t.lab}))")
        ok('Print Room paper cabinet shows "Search" with the handheld on it', 'sr_print:sr_pcab|Search' in tags and await J(pg, "!!document.querySelector('.hhboy')"), tags)
        await J(pg, "root.__toasts=[];dgAct('sr_pcab');1"); d, seen = await advance(pg); await pg.wait_for_timeout(300)
        h = await J(pg, "JSON.stringify(SAVE.hh)")
        ok('cabinet gives the Kitsune BOY (own=1), no "Sota said play him" line', h.get('own') == 1 and not any('play him' in x for x in seen) and any('KITSUNE BOY' in x for x in seen), seen)
        ok('"Got: Kitsune BOY handheld" shows in Ch1', 'Got: Kitsune BOY' in (await J(pg, "(document.getElementById('wtoast')||{}).textContent||''")), await J(pg, "JSON.stringify(root.__toasts)"))
        ok('no Handheld menu / rings yet (taught=0)', not h.get('taught'), h)
        det = await J(pg, "JSON.stringify({d:questDetail('hh_q'), pins:questTargets(true).filter(function(t){return t.qid==='hh_q'})})")
        ok('Journal at step 5 "Bring the handheld back to Sota"; pin moves to the nurse side', det['d']['steps'][3][1] and not det['d']['steps'][4][1] and det['pins'] and det['pins'][0]['lab'] == 'Sota', det)
        await room(pg, 'sr_staff'); await J(pg, "dgAct('exit2');1"); await pg.wait_for_timeout(1400)
        pos = await J(pg, "JSON.stringify({in:W.inside&&W.inside.id,x:Math.round(W.ryo.x),y:Math.round(W.ryo.y)})")
        ok('Staff Room back door leads out onto Staff Walk (north side)', pos['in'] is None and abs(pos['x'] - 2340) < 40 and abs(pos['y'] - 1950) < 40, pos)
        await room(pg, 'sr_ent'); await J(pg, "dgAct('exit');1"); await pg.wait_for_timeout(1400)
        pos = await J(pg, "JSON.stringify({in:W.inside&&W.inside.id,x:Math.round(W.ryo.x),y:Math.round(W.ryo.y)})")
        ok('Staff Entrance exit leads out onto Staff Walk (west side)', pos['in'] is None and abs(pos['x'] - 2040) < 40 and abs(pos['y'] - 2220) < 40, pos)
        # Rin still chat only
        await room(pg, 'c1a'); s = await J(pg, HHSNAP)
        ok('holding the handheld but not taught: Rin still has no ring', all(not t['ring'] for t in s['tags']), s)
        await room(pg, 'hstaff'); await J(pg, "FFF_HH.give.paint();1"); s = await J(pg, HHSNAP)
        ok('Sota shows a gold "?" when you bring it back', any(q['id'] == 'sota' and q['mark'] == '?' for q in s['hh']), s)
        await frame(pg, 255, 576, 3); await shot(pg, '13_sota_turnin_marker.png')
        await J(pg, "FFF_HH.talk('sota');1"); d, seen = await advance(pg, None, 14)
        ok('Sota teaches the game (lesson lines)', any('Guard' in x or 'SUPER' in x for x in seen), seen[-3:])
        await pg.wait_for_timeout(1500)
        h = await J(pg, "JSON.stringify(SAVE.hh)")
        cur = await J(pg, "JSON.stringify(FFF_HH.cur()?{id:FFF_HH.cur().id||FFF_HH.cur().opp||1}:null)")
        ok('quest complete (taught=1) and the first handheld match vs Sota opens', h.get('taught') == 1 and cur, {'cur': cur})
        await shot(pg, '14_first_match.png')
        await J(pg, "try{FFF_HH.pane&&document.querySelectorAll('.hhpane,#hhpane,#hhp').forEach(function(e){e.remove()})}catch(e){};1")
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await ev(pg, HUSH)
        det = await J(pg, "JSON.stringify({a:sideRows('active').map(function(r){return r.id}), d:sideRows('done').map(function(r){return r.id}), pins:questTargets(true).filter(function(t){return t.qid==='hh_q'}).length})")
        ok('Journal: quest moves to Done, pin gone', 'hh_q' not in det['a'] and 'hh_q' in det['d'] and det['pins'] == 0, det)
        await room(pg, 'c1a'); s = await J(pg, HHSNAP)
        ok('after the lesson: Rin wears the gold ring', any(t['ring'] for t in s['tags']), s)
        await frame(pg, 530, 372, 2); await shot(pg, '15_rin_ring_after.png')
        await J(pg, "FFF_HH.talk('rin');1"); d, seen = await advance(pg, 'Play|Bet|Practice')
        ok('after the lesson: Rin chats, then the Play dialog with pre-match talk', any(__import__('re').search('Play|Bet|Practice', x) for x in d['b']), {'seen': seen[-2:], 'b': d['b']})
        await shot(pg, '16_rin_play.png'); await ev(pg, HUSH)

        # ---------- 5. placement with all bases cleared ----------
        await load_state(pg, ALL, "{own:1,tip:1,key:1,ann:1,taught:1,beat:{sota:1},unl:{ryo:1},qs:{},bn:[],cheats:{},bp:{},named:{},gl:{}}", 9)
        found, snaps = await census(pg)
        want = {k: [v] for k, v in HOME.items()}
        ok('all bases cleared: each challenger in their own room (Sota On-Call, Rin 1-A, Haru 1-B, Kaito Music, Yuto Training, Glitch Showers)', found == want, found)
        ok('nobody in the Nurse\u2019s Hallway / Library Silent Study / Print Studio / Coach\u2019s Office / Cafeteria Staff Room', not any(r in sum(found.values(), []) for r in ('hall', 'dl_ante', 'am_print', 'sf_coach', 'cf_staff')), found)
        hy = await J(pg, "(function(){intExit(true);intGo('hall');return JSON.stringify((W.intStu||[]).map(function(s){return s.el.dataset.npc}))})()")
        ok('hall Yuto (Track Lanes giver) steps aside once that quest is done', 'yuto' not in (hy or ''), hy)
        for rid, (x, y, dd) in {'c1b': (480, 514, 3), 'cmus': (236, 454, 3), 'train': (130, 604, 3)}.items():
            await room(pg, rid); await frame(pg, x, y, dd); await shot(pg, '17_challenger_%s.png' % rid)
            ok('%s: challenger stands on a walkable spot' % rid, await J(pg, "(function(){var q=W.hhS[0];return !!q&&okAt(q.talk[0],q.talk[1])})()"))
        await load_state(pg, ALL, "{own:1,tip:1,key:1,ann:1,taught:1,beat:{sota:1},unl:{ryo:1},qs:{},bn:[],cheats:{},bp:{},named:{},gl:{}}", 2)
        hy = await J(pg, "(function(){intExit(true);intGo('hall');return JSON.stringify((W.intStu||[]).map(function(s){return s.el.dataset.npc}))})()")
        ok('hall Yuto stays while his Track Lanes quest is still running', 'yuto' in (hy or ''), hy)

        # ---------- 6. old saves (t919u) ----------
        old = "{own:1,tip:1,unl:{ryo:1},qs:{},beat:{rin:1,kaito:1},stars:{rin:2},bn:[],cheats:{},bp:{},named:{},gl:{}}"
        await load_state(pg, ALL, old)
        h = await J(pg, "JSON.stringify(FFF_HH.S())")
        ok('old save (handheld picked up, played Rin/Kaito, never Sota): key+ann granted, taught=0, wins kept', h.get('key') == 1 and h.get('ann') == 1 and not h.get('taught') and h['beat'].get('rin') == 1, h)
        det = await J(pg, "JSON.stringify({a:sideRows('active').map(function(r){return r.id}), d:questDetail('hh_q')})")
        ok('old save: quest active at "Bring the handheld back to Sota"', 'hh_q' in det['a'] and det['d']['steps'][3][1] and not det['d']['steps'][4][1], det['d'].get('prog'))
        await room(pg, 'c1a'); s = await J(pg, HHSNAP)
        ok('old save: Rin has no ring until Sota teaches', s['hh'] and all(not t['ring'] for t in s['tags']), s)
        menu = await J(pg, "String(phHome())")
        ok('old save: no Handheld entry in the menu yet', 'data-s="hh"' not in menu, menu[-200:])
        await room(pg, 'hstaff'); await J(pg, "FFF_HH.talk('sota');1"); d, seen = await advance(pg, None, 14); await pg.wait_for_timeout(1200)
        ok('old save: returning to Sota completes it (taught=1)', await J(pg, "SAVE.hh.taught") == 1)
        await J(pg, "document.querySelectorAll('.hhpane,#hhpane,#hhp').forEach(function(e){e.remove()});1")
        old2 = "{own:1,tip:1,unl:{ryo:1},qs:{},beat:{sota:1,rin:1},bn:[],cheats:{},bp:{},named:{},gl:{}}"
        await load_state(pg, ALL, old2)
        h = await J(pg, "JSON.stringify(FFF_HH.S())")
        ok('old save that already beat Sota: quest counted done (taught=1)', h.get('taught') == 1, h)
        await room(pg, 'c1a'); s = await J(pg, HHSNAP)
        ok('old save that beat Sota: rings on right away', any(t['ring'] for t in s['tags']), s)
        await load_state(pg, ['mb_lib'], "{tip:1,unl:{ryo:1},qs:{},beat:{},bn:[],cheats:{},bp:{},named:{},gl:{}}")
        r, st = await ent(pg, 'staff_w')
        ok('old save with only the old Sota tip: key granted, door opens', st['in'] == 'sr_ent', st)

        # ---------- 7. restore inside the annex ----------
        await J(pg, "FFF_SR.go('staff',[773,700,0]);save();1"); await pg.wait_for_timeout(800)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await ev(pg, HUSH); await pg.wait_for_timeout(600)
        st = await J(pg, "JSON.stringify({in:W.inside&&W.inside.id,foes:(W.dgF||[]).length,ret:W.inRet})")
        ok('a save inside the annex restores into the same room with its roamers', st['in'] == 'sr_staff' and st['foes'] >= 1, st)

        ok('no page errors', not errs, errs[:5])
        await b.close()
    n = sum(1 for _, c in R if c); print('\n%d/%d passed' % (n, len(R)))
    (SHOTS / 'test_staffroom.log').write_text('\n'.join(('PASS ' if c else 'FAIL ') + t for t, c in R) + '\n%d/%d passed\n' % (n, len(R)))
asyncio.run(main())
