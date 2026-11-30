"""hh_test: the Kitsune BOY handheld (v6566-handheld, GGD-93). Usage: hh_test.py [ROOT] [SHOTS]
Boots a Chapter One save with every base cleared, then plays the side quest, the six challengers, the menu tab, the cheat pocket,
persistence and a reload in the middle of a match. Uses the box harness in /workspace/fff-testenv/ext/handheld/hhtools (playwright)."""
import asyncio, sys, json, re
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *; from srv import serve; from adv import adv
from pathlib import Path
ROOT = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parents[2])
SHOTS = sys.argv[2] if len(sys.argv) > 2 else '/workspace/fff-testenv/out/handheld/shots'
Path(SHOTS).mkdir(parents=True, exist_ok=True)
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:300] if info != '' else ''), flush=True)
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception: return r
async def tap_btn(pg, sel, rx):
    c = await pg.evaluate("([s,r])=>{var b=[...document.querySelectorAll(s)].find(e=>new RegExp(r).test(e.textContent)&&e.offsetParent!==null);if(!b)return null;var q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]}", [sel, rx])
    if c: await pg.touchscreen.tap(*c)
    return c
async def setup(pg):
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await J(pg, "clearRoam();W.spawnT=1e12;1"); await pg.wait_for_timeout(500); await J(pg, HUSH)
async def to_talk(pg, id):
    # v6568-staffroom: each Ch1 challenger has their own room now; hop there first when they are not in this one
    if not await J(pg, "(W.hhS||[]).some(function(r){return r.id==='%s'})" % id):
        await J(pg, "(function(){var C=FFF_HH.CH['%s'];if(W.inside)intExit(true);if(/^sf_/.test(C.id))fldGo(C.room);else intGo(C.id);return 1})()" % id); await pg.wait_for_timeout(1600); await J(pg, HUSH)
    await J(pg, "var q=W.hhS.filter(function(r){return r.id==='%s'})[0]; W.ryo.x=q.talk[0]; W.ryo.y=q.talk[1]; place(W.ryo,0); camera(true); W.tagSig=''; 1" % id); await pg.wait_for_timeout(900)
async def world_ok(pg, tag):
    """menu, map, swap and movement all respond after the handheld closed"""
    st = await J(pg, "JSON.stringify({p:!!W.paused,d:!!W.dlg,hh:!!document.getElementById('j6hh'),cur:!!FFF_HH.cur()})")
    ok(tag + ': no lock flags', not st['p'] and not st['d'] and not st['hh'] and not st['cur'], st)
    x0 = await J(pg, "W.ryo.x"); y0 = await J(pg, "W.ryo.y")
    for k in ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']:
        await pg.keyboard.down(k); await pg.wait_for_timeout(450); await pg.keyboard.up(k)
        x1 = await J(pg, "W.ryo.x"); y1 = await J(pg, "W.ryo.y")
        if abs(x1 - x0) + abs(y1 - y0) > 4: break
    ok(tag + ': Ryo moves', abs(x1 - x0) + abs(y1 - y0) > 4, [x0, y0, x1, y1])
    await J(pg, "pause('home');1"); await pg.wait_for_timeout(500); m = await J(pg, "JSON.stringify({on:/on/.test(document.getElementById('wpause').className),p:W.paused})")
    await J(pg, "phClose();1"); await pg.wait_for_timeout(300)
    ok(tag + ': menu opens', m['on'] and m['p'], m)
    await J(pg, "pause('map');1"); await pg.wait_for_timeout(600); mp = await J(pg, "JSON.stringify({on:/on/.test(document.getElementById('wpause').className)||!!document.querySelector('.pmap,.ph-map,#wpause svg'),t:W.ptab})")
    await J(pg, HUSH); await pg.wait_for_timeout(300)
    ok(tag + ': map opens', mp['on'], mp)
    a0 = await J(pg, "SAVE.act"); await J(pg, "switchChar();1"); await pg.wait_for_timeout(700); a1 = await J(pg, "SAVE.act"); await J(pg, HUSH)
    if a1 != a0: await J(pg, "switchChar();1"); await pg.wait_for_timeout(500); await J(pg, HUSH)
    ok(tag + ': swap works', a1 != a0, [a0, a1])
    st2 = await J(pg, "JSON.stringify({p:!!W.paused,d:!!W.dlg})"); ok(tag + ': still unlocked after checks', not st2['p'] and not st2['d'], st2)
async def open_match(pg, id, bet=0, pick=True):
    """talk -> Play (real taps) -> [overworld bet dialog: tap No bet / yen N] -> walk-up banter -> the handheld opens"""
    await J(pg, "FFF_HH.talk('%s');1" % id); await pg.wait_for_timeout(700)
    for _ in range(6):  # v6568-staffroom: a normal chat line comes first, then the Play dialog
        if await J(pg, "[...document.querySelectorAll('#wdlg button')].some(function(e){return /^\\W*Play/.test(e.textContent)&&e.offsetParent!==null})"): break
        await J(pg, "(function(){var b=[...document.querySelectorAll('#wdlg button')].find(function(e){return /Next|OK/.test(e.textContent)&&e.offsetParent!==null});if(b)b.click();return 1})()"); await pg.wait_for_timeout(450)
    ask = await J(pg, "JSON.stringify({q:(document.querySelector('#wdlg .d3-q')||{}).textContent||'', strip:(document.querySelector('#wdlg .hhm')||{}).textContent||null, info:(document.querySelector('#wdlg .d2-rest')||{}).textContent||'', btns:[...document.querySelectorAll('#wdlg .d2-opt')].map(function(e){return e.textContent.replace(/[\\u25b8\\s]+/g,' ').trim()})})")
    c = await tap_btn(pg, '#wdlg button', '^\\W*Play')
    if not c: return {'err': 'no play button', 'ask': ask}
    await pg.wait_for_timeout(700); betinfo = None
    if await J(pg, "!!document.querySelector('#wdlg.hhbet')"):
        betinfo = await J(pg, "JSON.stringify({labels:[...document.querySelectorAll('#wdlg .d2-opt')].map(function(e){return e.textContent.replace(/[\\u25b8\\s]+/g,' ').trim()}), q:(document.querySelector('#wdlg .d3-q')||{}).textContent, nm:!!document.querySelector('#wdlg .d3-nm'), face:!!document.querySelector('#wdlg .d3-face'), strip:(document.querySelector('#wdlg .hhm')||{}).textContent||null, lcd:!!document.querySelector('#j6hh, .hh-lcd'), cls:document.getElementById('wdlg').className})")
        await tap_btn(pg, '#wdlg .d2-opt', 'No bet' if not bet else '\u00a5%d' % bet); await pg.wait_for_timeout(700)
    walk = await J(pg, "(document.querySelector('#wdlg .tx')||{}).textContent||''")
    await adv(pg); await pg.wait_for_timeout(1700)
    cur = await J(pg, "JSON.stringify(FFF_HH.cur()?{st:FFF_HH.cur().st(),cfg:FFF_HH.cur().cfg}:null)")
    if not cur: return {'err': 'handheld did not open', 'walk': walk, 'ask': ask, 'bet': betinfo}
    return {'walk': walk, 'cur': cur, 'cfg': cur['cfg'], 'ask': ask, 'bet': betinfo}
async def challenge(pg, id, win=True, shot=None, mid=None, bet=0):
    """walk up, Play (real taps), banter, play, result, Done, after-banter"""
    o = await open_match(pg, id, bet)
    if o.get('err'): return o
    walk, cur = o['walk'], o['cur']
    await pg.wait_for_timeout(3200)
    if mid:
        await J(pg, "(function(){var P=FFF_HH.cur().G._pe()[0]; P.hp=Math.round(P.max*0.2); return 1})()"); await pg.wait_for_timeout(500)
        mid_t = await J(pg, "(function(){var b=document.querySelector('#j6hh .hhmid');return b&&b.classList.contains('on')?b.textContent:''})()")
        await pg.wait_for_timeout(400)
        if shot: await pg.screenshot(path=shot.replace('.png', '_mid.png'))
    else: mid_t = None
    if shot: await pg.screenshot(path=shot)
    await J(pg, "FFF_HH.cur().end(%s);1" % ('true' if win else 'false')); await pg.wait_for_timeout(700)
    res = await J(pg, "JSON.stringify(FFF_HH.cur().res())")
    if shot and bet: await pg.screenshot(path=shot.replace('.png', '_result.png'))
    await tap_btn(pg, '#j6hh .hhres button', 'Done'); await pg.wait_for_timeout(700)
    after = await J(pg, "(document.querySelector('#wdlg .tx')||{}).textContent||''"); who = await J(pg, "(document.querySelector('#wdlg')||{}).className||''")
    n = await adv(pg); await pg.wait_for_timeout(400)
    return {'walk': walk, 'cfg': cur['cfg'], 'res': res, 'after': after, 'n': n, 'mid': mid_t, 'ask': o['ask'], 'bet': o['bet']}
async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []; b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await setup(pg)
        # ---------- static ----------
        html = Path(ROOT, 'index.html').read_text(encoding='utf8'); i = html.index('/* HH_BEGIN'); blk = html[i:html.index('/* HH_END */')]
        ok('no "Chapter 2" / "Chapter Two" in the handheld block', not re.search(r'Chapter (2|Two)|Ch\.? ?2\b', blk))
        BM = Path('/workspace/fff-testenv/ext/handheld/BANTER.md').read_text(encoding='utf8')
        md_lines = [l.replace('Razor Rei', 'Masque').replace('Iron Daimyo', 'Ironclad').replace('Black Comet', 'Long Fang') for l in re.findall(r'^(?:Ryo|Aoi): (.+)$', BM, re.M)];  hb = await J(pg, "JSON.stringify(FFF_HH.banter())")
        flat = []
        def walk(o):
            if isinstance(o, list) and len(o) == 2 and o[0] in ('ryo', 'aoi') and isinstance(o[1], str): flat.append(o[1]); return
            if isinstance(o, list): [walk(x) for x in o]
            elif isinstance(o, dict): [walk(v) for v in o.values()]
        walk(hb)
        ok('BANTER.md wired word for word (every Ryo / Aoi line, nothing added)', sorted(flat) == sorted(md_lines), [len(flat), len(md_lines)])
        ok('three paths keyed fierce / balanced / strategic', sorted(hb.keys()) == ['balanced', 'fierce', 'strategic'])
        st0 = await J(pg, "JSON.stringify({hh:SAVE.hh, tile:/data-s=\"hh\"/.test(phHome())})")
        ok('fresh save: no handheld, no menu tile', not st0['hh'] and not st0['tile'], st0)
        # ---------- hallway door + Staff Room ----------
        await J(pg, "intGo('hall',{at:[1645,262,3]});1"); await pg.wait_for_timeout(1500); await J(pg, HUSH)
        d = await J(pg, "JSON.stringify({patch:!!document.querySelector('.hhsdoor'), spot:INT.hall.spots.some(function(s){return s.id==='sdoor'}), walk:walkableAt(1645,262)})")
        ok('hallway: Staff Room door patch + doorway spot', d['patch'] and d['spot'] and d['walk'], d)
        await pg.screenshot(path=SHOTS + '/01_hall_staff_room_door.png')
        # walk into the doorway for real (the walk-in door mechanic)
        await J(pg, "W.ryo.x=1645;W.ryo.y=400;place(W.ryo,0);camera(true);1"); await pg.wait_for_timeout(500)
        sc = await J(pg, "JSON.stringify(function(){var e=document.querySelector('.hhsdoor').getBoundingClientRect();return [e.x+e.width/2,e.y+e.height*0.6]}())")
        await pg.touchscreen.tap(*sc); await pg.wait_for_timeout(3500)
        inn = await J(pg, "W.inside&&W.inside.id"); ok('tapping the new door walks Ryo in (walk-in doorway, like the classrooms)', inn == 'hstaff', inn)
        if inn != 'hstaff': await J(pg, "intAct('sdoor');1"); await pg.wait_for_timeout(1800)
        await J(pg, HUSH)
        # v6568-staffroom (GGD-107): this room is the On-Call Room now; Sota sits on its sofa and the handheld lives in the annex office box
        sr = await J(pg, "JSON.stringify({n:W.loc, box:!!document.querySelector('.hhboy'), tags:(W.tagL||[]).map(function(t){return t.key}), at:walkableAt(676,458)})")
        ok('On-Call Room: name, no handheld on the desk, Sota there with the gold quest bubble', sr['n'] == 'On-Call Room' and not sr['box'] and 'hstaff:hh:sota' in sr['tags'] and sr['at'], sr)
        await J(pg, "W.ryo.x=676;W.ryo.y=470;place(W.ryo,0);waddle(W.ryo,0,-Math.PI/2);camera(true);W.tagSig='';1"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=SHOTS + '/02_staff_room_desk.png')
        # ---------- Sota's quest ----------
        a = await J(pg, "JSON.stringify({hhS:(W.hhS||[]).map(function(q){return q.id}), tags:(W.tagL||[]).filter(function(t){return /:hh:/.test(t.key)}).map(function(t){return [t.key,t.cls||'']})})")
        ok('On-Call Room: Sota with the gold quest marker only', a['hhS'] == ['sota'] and ['hstaff:hh:sota', ' hhq'] in a['tags'], a)
        jr = await J(pg, "JSON.stringify(sideRows('active').filter(function(r){return r.id==='hh_q'}))")
        ok('Journal: no "A Game in the Staff Room" until Sota gives it', not jr, jr)
        await to_talk(pg, 'sota'); await J(pg, "FFF_HH.talk('sota');1"); await pg.wait_for_timeout(700)
        t1 = await J(pg, "(document.querySelector('#wdlg .tx')||{}).textContent||''"); await adv(pg, 4); await J(pg, HUSH)
        ok('Sota\u2019s opening scene ends cleanly into his menu (no scene lock left)', (await J(pg, "W.scr|0")) == 0)
        await J(pg, "FFF_HH.sota.start();1"); await pg.wait_for_timeout(400); await J(pg, HUSH)
        locs = await J(pg, "JSON.stringify(sideRows('active').map(function(r){return questDetail(r.id).loc}))")
        ok('Sota gives the quest + the Staff Room key', any('Staff Room' in x for x in locs) and (await J(pg, "!!(SAVE.hh.tip&&SAVE.hh.key)")) and 'Psst' in t1, [t1.replace('\u2060', ''), locs])
        # ---------- pickup (sun1-faculty: the annex Print Room paper cabinet) ----------
        await J(pg, "intExit(true);FFF_SR.go('print');W.dgF.forEach(function(f){f.stun=99});1"); await pg.wait_for_timeout(1500); await J(pg, HUSH)
        await J(pg, "W.ryo.x=516;W.ryo.y=432;place(W.ryo,0);waddle(W.ryo,0,0);camera(true);W.tagSig='';1"); await pg.wait_for_timeout(700)
        await J(pg, "dgAct('sr_pcab');1"); await pg.wait_for_timeout(800)
        await pg.screenshot(path=SHOTS + '/03_staff_room_pickup.png')
        await adv(pg); await pg.wait_for_timeout(300); await J(pg, HUSH)
        pk = await J(pg, "JSON.stringify({own:SAVE.hh.own, box:!!document.querySelector('.hhboy'), tile:/data-s=\"hh\"/.test(phHome())})")
        ok('box pickup: own it, box empties, no menu tile until Sota teaches', pk['own'] and not pk['box'] and not pk['tile'], pk)
        await J(pg, "FFF_HH.S().taught=1;save();intExit(true);1"); await pg.wait_for_timeout(600)  # the lesson itself: tools/staffroom/test_staffroom.py
        ok('after the lesson: Menu > More > Handheld appears', await J(pg, "/data-s=\"hh\"/.test(phHome())"))
        await world_ok(pg, 'after pickup')
        # ---------- menu tab ----------
        await J(pg, "pause('home');1"); await pg.wait_for_timeout(500)
        await tap_btn(pg, '#wpause .ph-m', 'Handheld'); await pg.wait_for_timeout(900)
        mt = await J(pg, "JSON.stringify({t:W.ptab, cls:document.getElementById('wpause').className, tabs:[...document.querySelectorAll('#wpause .ph-tabs button')].map(function(b){return b.textContent}), f:document.querySelectorAll('#wpause .hh-f').length, cpu:!!document.querySelector('[data-hh=cpu]')})")
        ok('menu: Handheld tab with Play / Rivals / Cheats, 6 fighter cards, VS CPU', mt['t'] == 'hh' and 'hh' in mt['cls'] and len(mt['tabs']) == 3 and mt['f'] == 6 and mt['cpu'], mt)
        await pg.screenshot(path=SHOTS + '/04_menu_handheld_tab.png')
        fu = await J(pg, "JSON.stringify({unl:SAVE.hh.unl, lk:document.querySelectorAll('#wpause .hh-f.lock').length, pk:[...document.querySelectorAll('#wpause .hh-f em.pk')].map(function(e){return e.textContent})})")
        ok('v6568-hhsp: all 6 fighters unlocked from the start (save migrated), no locked cards, a star perk line on each card', all(fu['unl'].get(k) for k in ['ryo', 'aoi', 'masa', 'nails', 'goda', 'jin']) and fu['unl'].get('allv') and fu['lk'] == 0 and len(fu['pk']) == 6 and all('\u2605' in x for x in fu['pk']), fu)
        await tap_btn(pg, '#wpause .ph-tabs button', 'Rivals'); await pg.wait_for_timeout(600); await pg.screenshot(path=SHOTS + '/04b_menu_rivals.png')
        rv = await J(pg, "document.querySelectorAll('#wpause .hh-r').length"); ok('rivals list: 6 rows', rv == 6, rv)
        # VS CPU from the menu, then back to the menu
        await tap_btn(pg, '#wpause .ph-tabs button', 'Play'); await pg.wait_for_timeout(500)
        await tap_btn(pg, '#wpause .hh-go', 'VS CPU'); await pg.wait_for_timeout(2600)
        cp = await J(pg, "JSON.stringify({cur:!!FFF_HH.cur(), st:FFF_HH.cur()&&FFF_HH.cur().st(), hid:document.getElementById('world').style.visibility})")
        ok('VS CPU opens the handheld (world layers hidden)', cp['cur'] and cp['hid'] == 'hidden', cp)
        await pg.wait_for_timeout(3600)
        FREEZE = "(function(){var pe=FFF_HH.cur().G._pe();pe[1].aiT=99;pe[1].want={};pe[1].ai=true;pe[1].hp=pe[1].max;pe[0].hp=pe[0].max;pe[0].st='idle';pe[0].mv=null;pe[0].stT=0;pe[1].x=pe[0].x+150;return FFF_HH.cur().G.phase()})()"
        ok('match reaches the fight phase', (await J(pg, FREEZE)) == 'fight')
        # controls: keyboard and touch
        await J(pg, FREEZE); x0 = await J(pg, "FFF_HH.cur().G._pe()[0].x"); await pg.keyboard.down('ArrowRight'); await pg.wait_for_timeout(500); await pg.keyboard.up('ArrowRight'); x1 = await J(pg, "FFF_HH.cur().G._pe()[0].x")
        ok('handheld: \u25b6 walks (keyboard)', x1 != x0, [x0, x1])
        vw = await pg.evaluate("[innerWidth, innerHeight]"); s = min(vw[0] / 390, vw[1] / 844); ox = (vw[0] - 390 * s) / 2; oy = (vw[1] - 844 * s) / 2
        def P(x, y): return (ox + x * s, oy + y * s)
        await J(pg, FREEZE); await J(pg, "(function(){var P=FFF_HH.cur().G._pe()[0];P.x=150;return 1})()")
        x0 = await J(pg, "FFF_HH.cur().G._pe()[0].x"); await pg.mouse.move(*P(48, 724)); await pg.mouse.down(); await pg.wait_for_timeout(500); await pg.mouse.up(); x1 = await J(pg, "FFF_HH.cur().G._pe()[0].x")
        ok('handheld: D-pad \u25c0 walks (touch)', x1 < x0, [x0, x1])
        await J(pg, FREEZE); await pg.mouse.move(*P(88, 676)); await pg.mouse.down(); await pg.wait_for_timeout(120); air = await J(pg, "FFF_HH.cur().G._pe()[0].air"); await pg.mouse.up(); await pg.wait_for_timeout(700)
        ok('handheld: D-pad \u25b2 jumps', air, air)
        await J(pg, FREEZE); await pg.mouse.move(*P(334, 696)); await pg.mouse.down(); await pg.wait_for_timeout(60); sa = await J(pg, "FFF_HH.cur().G._pe()[0].st"); await pg.mouse.up(); await pg.wait_for_timeout(500)
        ok('handheld: A attacks', sa == 'atk', sa)
        await J(pg, FREEZE); await J(pg, "(function(){var pe=FFF_HH.cur().G._pe();pe[0].x=80;pe[1].x=300;return 1})()")
        await pg.mouse.move(*P(258, 740)); await pg.mouse.down(); await pg.wait_for_timeout(60); await pg.mouse.up(); await pg.wait_for_timeout(250); sb = await J(pg, "JSON.stringify({st:FFF_HH.cur().G._pe()[0].st, pj:FFF_HH.cur().G._pj()})")
        ok('handheld: B fires a special', sb['st'] == 'atk' or sb['pj'] > 0, sb)
        # ---------- v6567-hh: overworld-style stick (Erik pt666u option 3) ----------
        zn = {}
        for k, (zx, zy) in {'A': (334, 696), 'B': (258, 740), 'A ring': (334 + 50, 696), 'B ring': (258 - 52, 740), 'lcd': (200, 300), 'shell': (200, 790), 'pad': (88, 724), 'bezel': (200, 40)}.items():
            zn[k] = await J(pg, "FFF_HH.zone(%d,%d)" % (zx, zy))
        ok('stick zones: A/B own their circles, a dead margin ring around them, LCD + lower shell + pad = stick, top bezel = nothing',
           zn == {'A': 'a', 'B': 'sp', 'A ring': 'margin', 'B ring': 'margin', 'lcd': 'stk', 'shell': 'stk', 'pad': 'pad', 'bezel': 'none'}, zn)
        async def drag(pts, pause=70):
            await pg.mouse.move(*P(*pts[0])); await pg.mouse.down()
            for q in pts[1:]: await pg.mouse.move(*P(*q), steps=3); await pg.wait_for_timeout(pause)
        await J(pg, FREEZE); await J(pg, "(function(){var P=FFF_HH.cur().G._pe()[0];P.x=150;return 1})()")
        await drag([(200, 300), (206, 300)], 120); dz = await J(pg, "JSON.stringify(FFF_HH.cur().G.in)"); await pg.mouse.up()
        ok('stick: inside the dead zone (6px) nothing moves', not dz.get('l') and not dz.get('r'), dz)
        await J(pg, FREEZE); await J(pg, "(function(){var P=FFF_HH.cur().G._pe()[0];P.x=150;return 1})()"); x0 = await J(pg, "FFF_HH.cur().G._pe()[0].x")
        await drag([(150, 300), (190, 300), (230, 300)], 150); sr = await J(pg, "JSON.stringify({i:FFF_HH.cur().G.in,x:FFF_HH.cur().G._pe()[0].x})")
        await drag([(190, 300), (150, 300)], 150); sl = await J(pg, "JSON.stringify(FFF_HH.cur().G.in)"); await pg.mouse.up(); await pg.wait_for_timeout(120); si = await J(pg, "JSON.stringify(FFF_HH.cur().G.in)")
        ok('stick: drag right walks right, a reversal turns instantly, release stops', sr['i'].get('r') and sr['x'] > x0 and sl.get('l') and not sl.get('r') and not si.get('l') and not si.get('r'), [sr, sl, si])
        await J(pg, FREEZE); await pg.mouse.move(*P(200, 420)); await pg.mouse.down(); await pg.mouse.move(*P(200, 340), steps=4); await pg.wait_for_timeout(100)
        sj = await J(pg, "FFF_HH.cur().G._pe()[0].air"); await pg.mouse.up(); await pg.wait_for_timeout(700)
        ok('stick: a 32px+ swipe up on the lower shell jumps (the arcade rule)', sj, sj)
        await J(pg, FREEZE); await pg.mouse.move(*P(200, 420)); await pg.mouse.down(); await pg.mouse.move(*P(200, 405), steps=3); await pg.wait_for_timeout(100)
        sj2 = await J(pg, "FFF_HH.cur().G._pe()[0].air"); await pg.mouse.up(); await pg.wait_for_timeout(500)
        ok('stick: a short 15px rise does not jump', not sj2, sj2)
        await J(pg, FREEZE); await pg.mouse.move(*P(334, 696)); await pg.mouse.down(); await pg.mouse.move(*P(250, 696), steps=4); await pg.wait_for_timeout(120)
        ka = await J(pg, "JSON.stringify({i:FFF_HH.cur().G.in,st:FFF_HH.cur().G._pe()[0].st})"); await pg.mouse.up(); await pg.wait_for_timeout(500)
        ok('A/B not stolen: a touch that starts on A never becomes a walk (even when dragged left)', not ka['i'].get('l') and not ka['i'].get('r'), ka)
        await J(pg, FREEZE); await pg.mouse.move(*P(334 + 50, 696)); await pg.mouse.down(); await pg.mouse.move(*P(334 + 50 + 4, 696), steps=2); await pg.wait_for_timeout(120)
        mg = await J(pg, "JSON.stringify({i:FFF_HH.cur().G.in,st:FFF_HH.cur().G._pe()[0].st})"); await pg.mouse.up(); await pg.wait_for_timeout(300)
        ok('margin ring around A: neither attacks nor walks', not mg['i'].get('l') and not mg['i'].get('r') and mg['st'] != 'atk', mg)
        await J(pg, "(function(){var P=FFF_HH.cur().G._pe()[0];P.meter=100;return 1})()"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=SHOTS + '/05_handheld_fight.png')
        await J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(600)
        pr = await J(pg, "JSON.stringify({res:FFF_HH.cur().res(), hh:SAVE.hh.qs, items:SAVE.items})")
        ok('VS CPU: no stars, no yen', pr['res']['lines'] == ['Practice \u00b7 no stars, no yen'] and not pr['hh'], pr)
        await tap_btn(pg, '#j6hh .hhres button', 'Done'); await pg.wait_for_timeout(900)
        bm = await J(pg, "JSON.stringify({t:W.ptab, on:/on/.test(document.getElementById('wpause').className), hid:document.getElementById('world').style.visibility})")
        ok('Done returns to the Handheld tab, world layers restored', bm['t'] == 'hh' and bm['on'] and bm['hid'] != 'hidden', bm)
        await J(pg, "phClose();1"); await pg.wait_for_timeout(400)
        await world_ok(pg, 'after VS CPU')
        # ---------- challengers ----------
        await J(pg, "if(W.inside)intExit(true);intGo('hstaff');1"); await pg.wait_for_timeout(1800); await J(pg, HUSH)
        await to_talk(pg, 'sota')
        mk = await J(pg, """JSON.stringify((function(){
          var tags=(W.tagL||[]).filter(function(t){return /:hh:/.test(t.key)}).map(function(t){return {key:t.key,cls:t.cls||'',q:!!t.hhQuest,vs:!!t.hhIcon,tb:!!(t.el&&t.el.querySelector('.tb')),vsi:!!(t.el&&t.el.querySelector('.vsi')),qm:!!(t.el&&t.s?0:1)&&!!document.querySelector('[data-hh="'+t.key.split(':').pop()+'"] .qmark.hhq')};});
          var sota=document.querySelector('[data-hh=sota] .qmark.hhq');
          var rinVs=document.querySelector('#wtags .wtag.vs[data-k="c1a:hh:rin"]');
          var sotaVs=document.querySelector('#wtags .wtag.vs[data-k="hstaff:hh:sota"]');
          return {tags:tags,sotaQm:!!sota,sotaTb:!!document.querySelector('#wtags .wtag[data-k="hstaff:hh:sota"] .tb'),rinVs:!!(rinVs&&rinVs.querySelector('.vsi')),sotaVs:!!sotaVs};
        })())""")
        ok('challenger marker B (v6568-staffroom: after Sota\u2019s lesson): Sota wears the gold challenger ring, no quest marker', mk['sotaVs'] and not mk['sotaQm'], mk)
        await pg.screenshot(path=SHOTS + '/06_challenger_marker.png')
        path = await J(pg, "FFF_HH.path()")
        named = await J(pg, "JSON.stringify(FFF_HH.banter()['%s'].named.sota)" % path)
        r1 = await challenge(pg, 'sota', True, SHOTS + '/07_handheld_vs_sota.png', mid=True)
        ok('walk-up: Sota\u2019s named line for this path plays first', r1.get('walk') and named[0][1].split('{')[0][:8] in r1['walk'].replace('\u2060', ''), [r1.get('walk'), named[0][1]])
        ok('handheld cfg: Blue Lotus \u26051, AI level 0, Kaze \u26051', r1.get('cfg', {}).get('foe') == 'aoi' and r1['cfg']['lv'] == 0 and r1['cfg']['me'] == 'ryo', r1.get('cfg'))
        lows = [hhStrip(x[0][1]) for x in []] if False else None
        ok('mid-match: one short overlay line on low HP', bool(r1.get('mid')), r1.get('mid'))
        ok('first win: +\u00bc\u2605 (v6568-hhsp: no fighter unlock line, all six start unlocked)', '+\u00bc\u2605 KAZE TENMA' in r1['res']['lines'] and not any('NEW FIGHTER' in l for l in r1['res']['lines']), r1['res'])
        hs = await J(pg, "JSON.stringify(SAVE.hh)")
        ok('save: beat sota, ryo 1 quarter, aoi still unlocked, first-win pool used', hs['beat'].get('sota') and hs['qs'].get('ryo') == 1 and hs['unl'].get('aoi') and any(k.endswith(':first') for k in hs['bp']), hs)
        jd = await J(pg, "JSON.stringify(sideRows('done').map(function(r){return r.id}))"); ok('Journal: quest complete after beating Sota', 'hh_q' in jd, jd)
        await world_ok(pg, 'after a challenger match')
        # rematch + loss
        y0 = await J(pg, "SAVE.items|0"); r2 = await challenge(pg, 'sota', True)
        y1 = await J(pg, "SAVE.items|0"); ok('rematch win with no bet: no free payout (v6567), no star, Sota keeps his money', y1 == y0 and (await J(pg, "SAVE.hh.qs.ryo")) == 1 and (await J(pg, "FFF_HH.purse.money('sota')")) == 12 and any('NO BET' in l for l in r2['res']['lines']), [y0, y1, r2.get('res')])
        bp = await J(pg, "JSON.stringify(SAVE.hh.bp)"); ok('rematch win uses the rematch pool', any(k.endswith(':rematch') for k in bp), bp)
        r3 = await challenge(pg, 'rin', False); ok('loss: no reward, loss pool, rin still new', not (await J(pg, "!!SAVE.hh.beat.rin")) and any(k.endswith(':loss') for k in (await J(pg, "JSON.stringify(SAVE.hh.bp)"))), r3.get('res'))
        r4 = await challenge(pg, 'rin', True); ok('Rin: The Ronin (unlocked from the start), CPU \u26051\u00bc', (await J(pg, "!!SAVE.hh.unl.masa")) and abs(r4['cfg']['lv'] - 0.4) < 1e-6, r4.get('cfg'))
        # ---------- v6567-hh: gold marker stays after a win ----------
        await to_talk(pg, 'sota')
        mk2 = await J(pg, "JSON.stringify([...document.querySelectorAll('#wtags .wtag.vs')].map(function(e){return [e.dataset.k,!!e.querySelector('.vsi')]}))")
        await to_talk(pg, 'rin')
        mk2 += await J(pg, "JSON.stringify([...document.querySelectorAll('#wtags .wtag.vs')].map(function(e){return [e.dataset.k,!!e.querySelector('.vsi')]}))")
        ok('gold ring + game icon stay on Sota and Rin after they are beaten (rematch + bet)', ['hstaff:hh:sota', True] in mk2 and ['c1a:hh:rin', True] in mk2, mk2)
        # ---------- v6567-hh: rematch wagers + purses (Erik t673u) ----------
        IDS = ['sota', 'rin', 'kaito', 'haru', 'yuto', 'glitch']
        await J(pg, "SAVE.items=40;hud();1"); await pg.wait_for_timeout(1600)
        pu = await J(pg, "JSON.stringify({m:%s.map(function(k){return FFF_HH.purse.max(k)}), c:%s.map(function(k){return FFF_HH.purse.CAP[k]}), now:%s.map(function(k){return FFF_HH.purse.money(k)}), ch2:FFF_HH.purse.NEXT()})" % (IDS, IDS, IDS))
        ok('purses: Sota 12, Rin 18, Kaito 20, Haru 22, Yuto 22, Glitch 30; caps 3 (Glitch 5); everyone starts full; the next-chapter reset is a TODO constant, not active',
           pu['m'] == [12, 18, 20, 22, 22, 30] and pu['c'] == [3, 3, 3, 3, 3, 5] and pu['now'] == pu['m'] and pu['ch2'] is None, pu)
        mth = await J(pg, """(function(){var P=FFF_HH.purse,o={};SAVE.items=50;
          o.cap=[P.betMax('sota',100),P.betMax('glitch',100),P.betMax('sota',2),P.betMax('sota',0)];SAVE.hh.pu.sota=1;o.cap.push(P.betMax('sota',100));SAVE.hh.pu.sota=12;
          o.w=P.settle('sota',true,3);o.w_i=SAVE.items;o.w_m=P.money('sota');
          o.l=P.settle('sota',false,3);o.l_i=SAVE.items;o.l_m=P.money('sota');
          o.l2=P.settle('sota',false,2);o.l2_m=P.money('sota');o.l2_i=SAVE.items;
          SAVE.hh.pu.sota=2;o.w3=P.settle('sota',true,3);o.w3_i=SAVE.items;o.w3_m=P.money('sota');
          SAVE.items=1;SAVE.hh.pu.rin=15;o.l3=P.settle('rin',false,3);o.l3_i=SAVE.items;o.l3_m=P.money('rin');
          o.z=P.settle('rin',true,0);
          SAVE.hh.pu.sota=12;SAVE.hh.pu.rin=18;SAVE.items=40;hud();return JSON.stringify(o)})()""")
        ok('bet cap = min(cap, your yen, their money): 3, Glitch 5, yen 2 -> 2, yen 0 -> 0, their money 1 -> 1', mth['cap'] == [3, 5, 2, 0, 1], mth['cap'])
        ok('wager math: win +3 (money 12->9), loss -3 (back to 12), a loss never lifts them above their max', (mth['w'], mth['w_i'], mth['w_m']) == (3, 53, 9) and (mth['l'], mth['l_i'], mth['l_m']) == (-3, 50, 12) and mth['l2'] == -2 and mth['l2_m'] == 12 and mth['l2_i'] == 48, mth)
        ok('wager math: you can win no more than they hold, never lose more than you have, no bet moves nothing', (mth['w3'], mth['w3_i'], mth['w3_m']) == (2, 50, 0) and (mth['l3'], mth['l3_i'], mth['l3_m']) == (-1, 0, 16) and mth['z'] == 0, mth)
        await pg.wait_for_timeout(1500)
        # per-character lines, in the overworld dialogue UI
        lines = {}; labels = {}
        for cid in IDS:
            await J(pg, "FFF_HH.bet('%s',function(v){window.__bv=v});1" % cid); await pg.wait_for_timeout(700)
            lines[cid] = await J(pg, "(document.querySelector('#wdlg .d3-q')||{}).textContent||''")
            labels[cid] = await J(pg, "JSON.stringify([...document.querySelectorAll('#wdlg .d2-opt')].map(function(e){return e.textContent.replace(/[\\u25b8\\s]+/g,' ').trim()}))")
            if cid == 'sota': await pg.screenshot(path=SHOTS + '/13_bet_conversation_sota.png')
            if cid == 'glitch': await pg.screenshot(path=SHOTS + '/13b_bet_conversation_glitch.png')
            await J(pg, HUSH); await pg.wait_for_timeout(250)
        ok('six distinct snappy bet lines, one per challenger, none using Witcher wording', len(set(lines.values())) == 6 and all(len(v) > 12 and not re.search(r'wager|gwent|geralt|stakes\?\s*$', v, re.I) for v in lines.values()), lines)
        ok('bet buttons: No bet, \u00a51..\u00a53 (Glitch \u00a51..\u00a55)', all(labels[c] == ['No bet', '\u00a51', '\u00a52', '\u00a53'] for c in IDS[:5]) and labels['glitch'] == ['No bet', '\u00a51', '\u00a52', '\u00a53', '\u00a54', '\u00a55'], labels)
        await J(pg, "SAVE.items=2;SAVE.hh.pu.rin=1;1"); lim = {}
        for cid in ['sota', 'rin']:
            await J(pg, "FFF_HH.bet('%s',function(v){window.__bv=v});1" % cid); await pg.wait_for_timeout(600)
            lim[cid] = await J(pg, "JSON.stringify([...document.querySelectorAll('#wdlg .d2-opt')].map(function(e){return e.textContent.replace(/[\\u25b8\\s]+/g,' ').trim()}))"); await J(pg, HUSH); await pg.wait_for_timeout(250)
        ok('bet buttons are limited by your yen (\u00a52 -> No bet, \u00a51, \u00a52) and by their money (\u00a51 -> No bet, \u00a51)', lim['sota'] == ['No bet', '\u00a51', '\u00a52'] and lim['rin'] == ['No bet', '\u00a51'], lim)
        await J(pg, "SAVE.items=0;window.__bv=null;FFF_HH.bet('kaito',function(v){window.__bv=v});1"); await pg.wait_for_timeout(300)
        ok('no yen: no bet window at all, straight to a no-bet match', (await J(pg, "window.__bv")) == 0 and not (await J(pg, "!!document.querySelector('#wdlg.on.hhbet')")))
        await J(pg, "SAVE.items=40;SAVE.hh.pu.rin=15;hud();1"); await pg.wait_for_timeout(1500)
        # talk menu shows the money before Play; the bet is spoken in the overworld UI (no handheld LCD)
        await to_talk(pg, 'sota')
        await J(pg, """window.__yl=[];window.__pl=[];var wi=document.getElementById('witems');new MutationObserver(function(){var b=wi.querySelector('b');window.__yl.push(+b.textContent)}).observe(wi,{childList:true,characterData:true,subtree:true});
          new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(n){if(n.classList&&n.classList.contains('yen'))window.__pl.push([n.textContent,n.classList.contains('neg')])})})}).observe(document.body,{childList:true,subtree:true});1""")
        yb = await J(pg, "SAVE.items|0")
        r5 = await challenge(pg, 'sota', True, SHOTS + '/14_bet_match_sota.png', bet=3)
        if r5.get('ask'): ok('talk menu shows "Sota\u2019s money \u00a512/\u00a512" before Play, with the bet info', r5['ask']['strip'] == 'Sota\u2019s money\u00a512/\u00a512' and 'optional bet \u00a51\u2013\u00a53' in r5['ask']['info'] and 'Sota\u2019s money' in r5['ask']['info'], r5['ask'])
        bi = r5.get('bet') or {}
        ok('the bet is a conversation in the overworld UI: name plate, portrait, line, buttons, money strip; no handheld LCD, no yen pop mid-menu', bi.get('nm') and bi.get('face') and bi.get('strip') == 'Sota\u2019s money\u00a512/\u00a512' and not bi.get('lcd') and 'd3' in bi.get('cls', '') and bi.get('q') == lines['sota'], bi)
        ok('bet \u00a53 win: result lines BET WON +\u00a53 and the new money', 'BET WON +\u00a53' in r5['res']['lines'] and 'SOTA\u2019S MONEY \u00a59/\u00a512' in r5['res']['lines'], r5.get('res'))
        await pg.wait_for_timeout(1500)
        ya = await J(pg, "SAVE.items|0"); yl = await J(pg, "window.__yl"); pl = await J(pg, "window.__pl")
        ok('bet \u00a53 win: yen +3, Sota\u2019s money 12 -> 9', ya == yb + 3 and (await J(pg, "FFF_HH.purse.money('sota')")) == 9, [yb, ya])
        def subseq(seq, want):
            it = iter(seq); return all(any(x == w for x in it) for w in want)
        ok('HUD \u00a5 counter ticks up number by number (%d, %d, %d, %d) and ends on the true value' % (yb, yb + 1, yb + 2, yb + 3), subseq(yl, [yb, yb + 1, yb + 2, yb + 3]) and (await J(pg, "document.querySelector('#witems b').textContent|0")) == ya and not (await J(pg, "document.getElementById('witems').className.indexOf('hh')>=0")), yl)
        ok('gold +\u00a53 pop-up beside the counter for the win', ['+\u00a53', False] in pl, pl)
        # loss
        await J(pg, "window.__yl=[];window.__pl=[];1"); yb = await J(pg, "SAVE.items|0")
        r6 = await challenge(pg, 'rin', False, SHOTS + '/15_bet_match_rin.png', bet=2); await pg.wait_for_timeout(1500)
        ya = await J(pg, "SAVE.items|0"); yl = await J(pg, "window.__yl"); pl = await J(pg, "window.__pl")
        ok('bet \u00a52 loss: yen -2, Rin\u2019s money 15 -> 17, result BET LOST \u2212\u00a52', ya == yb - 2 and (await J(pg, "FFF_HH.purse.money('rin')")) == 17 and 'BET LOST \u2212\u00a52' in r6['res']['lines'] and 'RIN\u2019S MONEY \u00a517/\u00a518' in r6['res']['lines'], [yb, ya, r6.get('res')])
        ok('HUD \u00a5 counter ticks down (%d, %d, %d) and ends on the true value; red \u2212\u00a52 pop-up' % (yb, yb - 1, yb - 2), subseq(yl, [yb, yb - 1, yb - 2]) and (await J(pg, "document.querySelector('#witems b').textContent|0")) == ya and ['\u2212\u00a52', True] in pl, [yl, pl])
        # no bet, forfeit, broke
        yb = await J(pg, "SAVE.items|0"); r7 = await challenge(pg, 'rin', True)
        ok('no bet = today\u2019s behavior minus the free payout: yen and money unchanged, "NO BET"', (await J(pg, "SAVE.items|0")) == yb and (await J(pg, "FFF_HH.purse.money('rin')")) == 17 and any('NO BET' in l for l in r7['res']['lines']), r7.get('res'))
        yb = await J(pg, "SAVE.items|0"); o8 = await open_match(pg, 'rin', 1)
        lab0 = await J(pg, "document.querySelector('#j6hh .hhx').textContent"); await tap_btn(pg, '#j6hh .hhx', 'Shut off'); await pg.wait_for_timeout(1300); await J(pg, HUSH)
        ok('shutting off before the fight starts is free (sun1-kboy: the "Shut off" switch, no confirm, no forfeit)', lab0 == 'Shut off' and not (await J(pg, "!!FFF_HH.cur()")) and (await J(pg, "SAVE.items|0")) == yb and (await J(pg, "FFF_HH.purse.money('rin')")) == 17, [lab0, yb])
        o9 = await open_match(pg, 'rin', 1)
        for _ in range(40):
            if (await J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()")) == 'play': break
            await pg.wait_for_timeout(250)
        await tap_btn(pg, '#j6hh .hhx', 'Shut off'); await pg.wait_for_timeout(400); lab1 = await J(pg, "(document.querySelector('#j6hh .hhpan.confirm')||{}).textContent||''")
        await tap_btn(pg, '#j6hh .hhpan button', 'Shut off'); await pg.wait_for_timeout(1300); await J(pg, HUSH)
        ok('shutting off mid-fight asks first, then forfeits the stake (sun1-kboy confirm "forfeit \u00a51"), yen -1, Rin\u2019s money +1', 'forfeit \u00a51' in lab1 and (await J(pg, "SAVE.items|0")) == yb - 1 and (await J(pg, "FFF_HH.purse.money('rin')")) == 18, [lab1, yb])
        await world_ok(pg, 'after a forfeit')
        await J(pg, "SAVE.hh.pu.sota=0;1"); await to_talk(pg, 'sota'); yb = await J(pg, "SAVE.items|0")
        r10 = await challenge(pg, 'sota', True, SHOTS + '/16_broke_sota.png')
        ok('broke: "I\u2019m broke. Play for fun?", a "Play for fun" button, money strip \u00a50/\u00a512, no bet window', r10['ask']['q'].startswith('\u201cI\u2019m broke. Play for fun?') and 'Play for fun' in ' '.join(r10['ask']['btns']) and r10['ask']['strip'] == 'Sota\u2019s money\u00a50/\u00a512' and not r10['bet'], r10['ask'])
        ok('broke: the match still plays, nothing changes hands', (await J(pg, "SAVE.items|0")) == yb and (await J(pg, "FFF_HH.purse.money('sota')")) == 0 and any('NO BET' in l for l in r10['res']['lines']), r10.get('res'))
        await J(pg, "SAVE.hh.pu.sota=12;SAVE.hh.pu.kaito=7;save();1")
        # yen pop-up + counter on any yen change (event-driven)
        await J(pg, "SAVE.items=40;hud();1"); await pg.wait_for_timeout(2300); await J(pg, "window.__yl=[];window.__pl=[];SAVE.items+=5;hud();1"); await pg.wait_for_timeout(1500)
        yl = await J(pg, "window.__yl"); pl = await J(pg, "window.__pl")
        ok('yen pop-up: +\u00a55 gold, counter 40 -> 45 one by one', ['+\u00a55', False] in pl and subseq(yl, [40, 41, 42, 43, 44, 45]) and (await J(pg, "document.querySelector('#witems b').textContent|0")) == 45, [pl, yl])
        await J(pg, "window.__yl=[];window.__pl=[];SAVE.items-=7;hud();1"); await pg.wait_for_timeout(1700)
        yl = await J(pg, "window.__yl"); pl = await J(pg, "window.__pl")
        ok('yen pop-up: \u2212\u00a57 red, counter 45 -> 38 one by one', ['\u2212\u00a57', True] in pl and subseq(yl, [45, 44, 43, 42, 41, 40, 39, 38]) and (await J(pg, "document.querySelector('#witems b').textContent|0")) == 38, [pl, yl])
        await J(pg, "window.__yl=[];SAVE.items+=2;hud();1"); await pg.wait_for_timeout(150); await J(pg, "SAVE.items-=1;hud();1"); await pg.wait_for_timeout(1700)
        ok('two quick changes (+2 then -1) end on the true value 39 with the tween classes cleared', (await J(pg, "document.querySelector('#witems b').textContent|0")) == 39 and not (await J(pg, "document.getElementById('witems').className.indexOf('hh')>=0")), await J(pg, "window.__yl"))
        ok('no tween left running (no always-on loop)', not (await J(pg, "!!FFF_HH.yen.st.tw")))
        fz = await J(pg, "typeof fresh==='function'?JSON.stringify({pu:fresh().hh||null}):null"); await J(pg, "(function(){var hs=SAVE.hh;SAVE.hh=null;window.__ng=FFF_HH.purse.money('sota')+'/'+FFF_HH.purse.money('glitch');SAVE.hh=hs;return 1})()")
        ok('NG+ / a new game starts every purse full (fresh save has no purse data)', (await J(pg, "window.__ng")) == '12/30' and (fz is None or fz['pu'] is None), [fz, await J(pg, "window.__ng")])
        # the other rooms
        for gofn, cid, shot in [("if(W.inside)intExit(true);intGo('cmus')", 'kaito', '08_kaito_music_room.png'), ("if(W.inside)intExit(true);intGo('c1b')", 'haru', '09_haru_class_1b.png'), ("if(W.inside)intExit(true);intGo('train')", 'yuto', '10_yuto_training_room.png')]:
            await J(pg, gofn + ";1"); await pg.wait_for_timeout(1900); await J(pg, HUSH)
            q = await J(pg, "JSON.stringify((W.hhS||[]).map(function(q){return {id:q.id,x:q.s.x,y:q.s.y,talk:q.talk,w:walkableAt(q.talk[0],q.talk[1]),ws:walkableAt(q.s.x,q.s.y)}}))")
            me = [x for x in q if x['id'] == cid]
            ok('%s spawns in his room, talk spot walkable' % cid, me and me[0]['w'], q)
            await to_talk(pg, cid); await pg.screenshot(path=SHOTS + '/' + shot)
            rr = await challenge(pg, cid, True)
            ok('%s beaten: %s' % (cid, rr.get('res', {}).get('lines')), (await J(pg, "!!SAVE.hh.beat.%s" % cid)), rr.get('after'))
            if cid == 'yuto':
                ok('the fifth win names K\u014dno (Storehouse Showers)', (await J(pg, "SAVE.hh.hint")) == 'yuto', rr.get('after'))
        # ---------- Glitch ----------
        await J(pg, "fldGo('showers');1"); await pg.wait_for_timeout(1900); await J(pg, HUSH)
        gq = await J(pg, "JSON.stringify((W.hhS||[]).map(function(q){return {id:q.id,x:q.s.x,y:q.s.y,talk:q.talk,w:walkableAt(q.talk[0],q.talk[1]),r:W.inside&&W.inside.id}}))")
        gme = [x for x in gq if x['id'] == 'glitch']
        ok('Glitch spawns in the Storehouse Showers (v6.5.67), talk spot walkable', gme and gme[0]['w'] and gme[0]['r'] == 'sf_showers', gq)
        await to_talk(pg, 'glitch')
        gm = await J(pg, "JSON.stringify([...document.querySelectorAll('#wtags .wtag')].filter(function(e){return /hh:glitch/.test(e.dataset.k)}).map(function(e){return e.className}))")
        ok('Glitch K\u014dno: gold marker once the other five are beaten', gm and 'vs' in gm[0], gm)
        await pg.screenshot(path=SHOTS + '/11_glitch_kono.png')
        rg = await challenge(pg, 'glitch', True)
        ok('Glitch match: Long Fang, \u26052, his hidden DOUBLE SHOT', rg.get('cfg', {}).get('foe') == 'jin' and 'e' in rg['cfg']['dbl'] and abs(rg['cfg']['lv'] - 1.6) < 1e-6, rg.get('cfg'))
        gs = await J(pg, "JSON.stringify(SAVE.hh)")
        # v6568-cheats: the code goes in the Cartridge Case; the card decides load (no auto-load)
        ok('Glitch win: DOUBLE SHOT in the case (not auto-loaded), Long Fang, a rumor only (no lead)', gs.get('cheats', {}).get('dbl') and not gs.get('cOn') and gs.get('unl', {}).get('jin') and gs.get('rumor') and not gs.get('lead'), gs)
        lj = await J(pg, "JSON.stringify(sideRows('active').map(function(r){return r.id}))"); ok('Journal: no arcade lead from Glitch (rumor only)', 'hh_lead' not in lj and 'hh_tour' not in lj, lj)
        await J(pg, "(function(){ var h=FFF_HH.S(); if(h.cheats&&h.cheats.dbl){ h.cOn='dbl'; save(); } return h.cOn; })()")
        await J(pg, "W.hhTab='cht';pause('hh');1"); await pg.wait_for_timeout(800); await pg.screenshot(path=SHOTS + '/12_cheat_pocket.png')
        cc = await J(pg, "JSON.stringify({on:!!document.querySelector('#wpause .hh-c.on'), lk:document.querySelectorAll('#wpause .hh-c.lk').length})"); ok('cheat pocket: DOUBLE SHOT card on + 3 locked', cc['on'] and cc['lk'] == 3, cc)
        await J(pg, "phClose();1"); await pg.wait_for_timeout(300)
        # DOUBLE SHOT loads on start and fires an early SUPER once (bar 30%+, SPECIAL / B), not the old twin-fire held-B or the A+B chord
        await J(pg, "FFF_HH.practice();1"); await pg.wait_for_timeout(3000)
        for _ in range(60):  # sun1-kboy: the boot is 0.5 s longer (ping on the landing); wait for the fight phase, not a fixed time
            if await J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()==='play'&&FFF_HH.cur().G.phase()==='fight'"): break
            await pg.wait_for_timeout(100)
        dq = await J(pg, "JSON.stringify({dbl:FFF_HH.cur().cfg.dbl, pd:FFF_HH.cur().G._pe()[0].dbl})")
        ok('cheat loads on start (player DOUBLE SHOT)', 'p' in dq['dbl'] and dq['pd'], dq)
        await J(pg, "(function(){var G=FFF_HH.cur().G,pe=G._pe();pe[0].x=60;pe[1].x=320;pe[1].aiT=99;pe[1].want={};pe[0].st='idle';pe[0].mv=null;pe[0].meter=55;pe[0].dsUsed=0;return 1})()")
        await J(pg, "(function(){var G=FFF_HH.cur().G;G.press('sp');return 1})()")
        await pg.wait_for_timeout(150)
        ds = await J(pg, "JSON.stringify((function(){var P=FFF_HH.cur().G._pe()[0];return {k:P.mv&&P.mv.k,m:P.meter,u:!!P.dsUsed,n:P.dsN|0}})())")
        ok('DOUBLE SHOT: SPECIAL at bar 55 fires the SUPER early, bar -> 0, once', ds['k'] == 'su' and ds['m'] == 0 and ds['u'] and ds['n'] == 1, ds)
        await J(pg, "FFF_HH.cur().kill(true);1"); await pg.wait_for_timeout(500)
        # stars: four quarters on one fighter = a star, stats up
        await J(pg, "SAVE.hh.qs.ryo=4;SAVE.hh.sel='ryo';save();1"); await J(pg, "FFF_HH.practice();1"); await pg.wait_for_timeout(1500)
        sc = await J(pg, "JSON.stringify(FFF_HH.cur().cfg)"); await J(pg, "FFF_HH.cur().kill(true);1"); await pg.wait_for_timeout(400)
        ok('4 quarters = \u26052: damage, HP and speed up', sc['pk'] > 1 and sc['ph'] > 1 and sc['ps'] > 1, sc)
        # v6568-sounds: start sting, selected-fighter theme, win sting; room music comes back
        await J(pg, "SAVE.hh.sel='ryo';save();FFF_S2ARC.cueClear&&FFF_S2ARC.cueClear();1")
        await J(pg, "FFF_HH.practice();1"); await pg.wait_for_timeout(2000)
        aud = await J(pg, "JSON.stringify({st:FFF_HH.cur()&&FFF_HH.cur().st(), want:AUDIO.st.want, log:FFF_S2ARC.cueLog?FFF_S2ARC.cueLog():[], me:FFF_HH.cur()&&FFF_HH.cur().cfg&&FFF_HH.cur().cfg.me})")
        ok('practice plays the selected fighter theme (fg_ryo)', aud.get('want')=='fg_ryo' and aud.get('me')=='ryo' and aud.get('st') in ('intro','play'), aud)
        ok('practice fired the handheld boot ping (sun1-kboy: on the logo landing)', any(x=='cue:hh:ping' for x in aud.get('log') or []), aud)
        await J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(400)
        win = await J(pg, "JSON.stringify({log:FFF_S2ARC.cueLog?FFF_S2ARC.cueLog():[], want:AUDIO.st.want})")
        ok('practice fired the handheld win sting and stopped the theme', any(x=='cue:hh:win' for x in win.get('log') or []) and win.get('want') in (None, ''), win)
        await J(pg, "FFF_HH.cur().kill(false);1"); await pg.wait_for_timeout(600)
        back = await J(pg, "JSON.stringify({want:AUDIO.st.want, cur:!!FFF_HH.cur()})")
        ok('closing practice restores world music', back.get('want') and not str(back.get('want')).startswith('fg_') and not back.get('cur'), back)

        # pools: no repeat until the pool cycles
        pp = await J(pg, "(function(){var B=FFF_HH.banter()[FFF_HH.path()].walk, seen=[];SAVE.hh.bp={};for(var i=0;i<B.length;i++){var ex=FFF_HH.walkUp('kaito');seen.push(B.indexOf(ex));}return JSON.stringify(seen)})()")
        ok('walk-up pool: no repeats until it cycles', len(set(pp)) == len(pp) and -1 not in pp, pp)
        # ---------- persistence + reload in the middle of a match ----------
        before = await J(pg, "JSON.stringify(SAVE.hh)")
        await J(pg, "FFF_HH.practice();1"); await pg.wait_for_timeout(4600)
        ok('a match is running before the reload', (await J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()")) == 'play')
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await pg.wait_for_timeout(800); await J(pg, HUSH)
        after = await J(pg, "JSON.stringify(SAVE.hh)")
        keys = ['own', 'beat', 'unl', 'cheats', 'cOn', 'rumor', 'hint', 'qs', 'pu']
        ok('save survives a reload', all(before.get(k) == after.get(k) for k in keys), {k: [before.get(k), after.get(k)] for k in keys if before.get(k) != after.get(k)})
        await J(pg, "clearRoam();W.spawnT=1e12;1")
        await world_ok(pg, 'after a reload mid-match')
        ok('purses survive save/load (Kaito 7/20 after a reload)', after.get('pu', {}).get('kaito') == 7 and after['pu'].get('sota') == 12, after.get('pu'))
        ok('no page errors', not errs, errs[:5])
        await b.close()
    n = sum(1 for _, c in R if c); print('\n%d / %d passed' % (n, len(R)))
    sys.exit(0 if n == len(R) else 1)
def hhStrip(t): return re.sub(r'\{/?[a-z]+(=\d+)?\}', '', t)
asyncio.run(main())
