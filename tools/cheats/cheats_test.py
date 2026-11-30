"""cheats_test: v6568-cheats (GGD-124, Erik t745u). Usage: cheats_test.py [ROOT] [SHOTS]
DOUBLE SHOT = once per match, fire your SUPER early (bar 30%+, press B / SPECIAL), bar resets to 0. CPU cheat holders (Glitch) use it with AI timing + a one-shot tell.
Story: the 5th challenger beaten (any order) hints at Glitch's cheat, the confrontation after beating Glitch plays once and the code is granted; save/reload + NG+.
Uses the box harness in /workspace/fff-testenv/ext/handheld/hhtools (playwright)."""
import asyncio, sys, json, re, time
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *; from srv import serve; from adv import adv
from pathlib import Path
ROOT = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parents[2])
SHOTS = sys.argv[2] if len(sys.argv) > 2 else '/workspace/fff-testenv/out/v6568/review_cheats'
Path(SHOTS).mkdir(parents=True, exist_ok=True)
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:400] if info != '' or not cond else ''), flush=True)
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception: return r
async def tap_btn(pg, sel, rx):
    c = await pg.evaluate("([s,r])=>{var b=[...document.querySelectorAll(s)].find(e=>new RegExp(r).test(e.textContent)&&e.offsetParent!==null);if(!b)return null;var q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]}", [sel, rx])
    if c: await pg.touchscreen.tap(*c)
    return c
HOOK = """(function(){window.__SC=[];if(!window.__scw){window.__scw=1;var __o=scene;scene=function(a,L,f){if(!arguments[3])window.__SC.push((L||[]).map(function(l){return [l[0],l[1]]}));return __o.apply(this,arguments)}}return 1})()"""
async def setup(pg, path='balanced'):
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
    await J(pg, "clearRoam();W.spawnT=1e12;1"); await pg.wait_for_timeout(400); await J(pg, HUSH)
    await J(pg, HOOK)
    await J(pg, "(function(){SAVE.bond=SAVE.bond||{};SAVE.bond.path='%s';var h=FFF_HH.S();h.own=1;h.tip=1;h.key=1;h.ann=1;h.taught=1;return 1})()" % path)
async def goto_room(pg, id):
    C = await J(pg, "JSON.stringify({dg:FFF_HH.CH.%s.dg,room:FFF_HH.CH.%s.room})" % (id, id))
    if C.get('dg'):
        fn = {'lib': "libGo('%s')", 'art': "artGo('%s')", 'cafe': "cafGo('%s')", 'field': "fldGo('%s')"}[C['dg']] % C['room']
    else:  # v6568-staffroom: Ch1 challengers have their own rooms (same hop as hh_test.to_talk)
        fn = "(function(){var C=FFF_HH.CH['%s'];if(W.inside)intExit(true);if(/^sf_/.test(C.id))fldGo(C.room);else intGo(C.id);return 1})()" % id
    await J(pg, fn + ";1"); await pg.wait_for_timeout(1900); await J(pg, HUSH)
    await J(pg, "FFF_HH.spawn();W.tagSig='';1"); await pg.wait_for_timeout(500)
async def scenes(pg):
    return await J(pg, "JSON.stringify(window.__SC)")
async def challenge(pg, id, win=True, shot=None):
    """talk -> Play (real tap) -> walk-up banter -> match -> result -> Done -> after scenes (advanced). returns the scenes captured since the call"""
    await goto_room(pg, id)
    await J(pg, "window.__SC.length=0;1")
    await J(pg, "FFF_HH.talk('%s');1" % id); await pg.wait_for_timeout(700)
    for _ in range(6):  # v6568-staffroom: a normal chat line comes first, then the Play dialog (same as hh_test.open_match)
        if await J(pg, "[...document.querySelectorAll('#wdlg button')].some(function(e){return /^\\W*Play/.test(e.textContent)&&e.offsetParent!==null})"): break
        await J(pg, "(function(){var b=[...document.querySelectorAll('#wdlg button')].find(function(e){return /Next|OK/.test(e.textContent)&&e.offsetParent!==null});if(b)b.click();return 1})()"); await pg.wait_for_timeout(450)
    await J(pg, "window.__SC.length=0;1")  # drop the new chat-first line; capture from Play on, as before
    if not await tap_btn(pg, '#wdlg button', '^\\W*Play'): return {'err': 'no play button', 'sc': []}
    await pg.wait_for_timeout(700)
    if await J(pg, "!!document.querySelector('#wdlg.hhbet')"):
        await tap_btn(pg, '#wdlg .d2-opt', 'No bet'); await pg.wait_for_timeout(700)
    await adv(pg); await pg.wait_for_timeout(1700)
    if not await J(pg, "!!FFF_HH.cur()"): return {'err': 'handheld did not open', 'sc': []}
    await pg.wait_for_timeout(3300)
    if shot: await pg.screenshot(path=shot)
    await J(pg, "FFF_HH.cur().end(%s);1" % ('true' if win else 'false')); await pg.wait_for_timeout(700)
    res = await J(pg, "JSON.stringify(FFF_HH.cur().res())")
    for i in range(20):
        if await tap_btn(pg, '#j6hh .hhres button', 'Done'): break
        await pg.wait_for_timeout(400)
    await pg.wait_for_timeout(900)
    await J(pg, "window.__SC.length=1" if False else "1")
    n = await adv(pg, 40); await pg.wait_for_timeout(400)
    return {'res': res, 'sc': await scenes(pg), 'n': n}
CARD = "JSON.stringify((function(){var o=document.getElementById('gfind');if(!o||o.className.indexOf('on')<0)return null;var q=function(c){var e=o.querySelector(c);return e?e.textContent:null};return {tag:q('.gf-tag'),name:q('.gf-name'),fx:q('.gf-fx'),btns:[].map.call(o.querySelectorAll('.gf-acts button'),function(b){return b.textContent}),hint:q('.gf-hint'),svg:!!o.querySelector('.gf-icon svg'),dlg:!!W.dlg}})())"
async def card(pg):
    r = await J(pg, CARD); return None if r in ('null', None) else r
async def card_choose(pg, which, shot=None):
    c = await card(pg)
    if shot and c: await pg.wait_for_timeout(700); await pg.screenshot(path=shot)
    await tap_btn(pg, '#gfind button', which); await pg.wait_for_timeout(1200)
    return c
def flat(sc): return [l for s in sc for l in s]
async def match(pg, dbl, foe='jin', st=2, me='ryo'):
    """open a handheld match and wait for the fight phase; foe frozen (no AI think) unless told otherwise"""
    await J(pg, "(function(){if(FFF_HH.cur())FFF_HH.cur().kill(true);FFF_HH.play({foe:'%s',foeSt:%s,me:'%s',ch:'',dbl:'%s',title:'TEST',onResult:function(){return []},onEnd:function(){}});return 1})()" % (foe, st, me, dbl))
    for i in range(40):
        await pg.wait_for_timeout(500)
        if await J(pg, "FFF_HH.cur()&&FFF_HH.cur().G.phase()")  == 'fight': break
    return await J(pg, "FFF_HH.cur().G.phase()")
FREEZE = "(function(){var G=FFF_HH.cur().G,pe=G._pe();if(G.resetCtrl)G.resetCtrl();pe[1].aiT=99;pe[1].want={};pe[1].hp=pe[1].max;pe[0].hp=pe[0].max;pe[0].st='idle';pe[0].mv=null;pe[0].stT=0;pe[0].air=false;pe[0].vx=0;pe[0].vy=0;pe[1].x=pe[0].x+190;pe[1].st='idle';pe[1].mv=null;return 1})()"
PE = "JSON.stringify((function(){var pe=FFF_HH.cur().G._pe(),P=pe[0],E=pe[1];return {pm:P.meter,pu:!!P.dsUsed,pn:P.dsN|0,pst:P.st,pk:P.mv&&P.mv.k,em:E.meter,eu:!!E.dsUsed,en:E.dsN|0,pg:P.glT||0,eg:E.glT||0,pdbl:!!P.dbl,edbl:!!E.dbl}})())"
async def press_b(pg, hold=0.12):
    """Keyboard SPECIAL (x). Double Shot fires on press; release ends a normal special hold if it didn't."""
    await pg.keyboard.down('x'); await pg.wait_for_timeout(int(hold * 1000)); await pg.keyboard.up('x')
async def press_a(pg, hold=0.12):
    """Keyboard Attack (z). A alone is always a normal attack, never Double Shot."""
    await pg.keyboard.down('z'); await pg.wait_for_timeout(int(hold * 1000)); await pg.keyboard.up('z')

async def t_static():
    html = Path(ROOT, 'index.html').read_text(encoding='utf8'); i = html.index('/* HH_BEGIN'); blk = html[i:html.index('/* HH_END */')]
    ok('old twin-fire Double Shot is gone', 'm.twin' not in html and 'F.mv.twin' not in html)
    bl = re.sub(r'var HH_BANTER = .*', '', blk)
    ok('no stale "fires twice / no recharge" text outside the generated HH_BANTER line', 'fires twice' not in html and 'no recharge' not in bl.lower() and 'Special twice' not in bl)
    ok('description updated in the cheat pocket', 'Once per match, fire your SUPER before the bar is full' in blk and 'press B / SPECIAL' in blk and 'A + B together' not in blk)
    ok('big HH_BANTER line untouched (override block instead)', 'HH_BANTER_PATCH' in blk)
    ok('cheat registry is a mergeable table on root.HH_CHEATS (later cheats add an entry)', 'root.HH_CHEATS = root.HH_CHEATS || {}' in blk and 'if (!HH_CHEATS.dbl)' in blk)
    ok('CHEAT ACQUIRED card and Cartridge Case tiles are generic over the registry', 'function hhCheatCard' in blk and 'function hhCaseTiles' in blk and 'function hhCart' in blk)
    ok('glitch-flicker tell is a shared cheatTell (fighter IIFE) exported on FFF_CHEATS.tell', 'function cheatTell' in html and 'FFF_CHEATS.tell = cheatTell' in html)
    ok('FFF_HH exports CHEATS, cheatCard, cart, tell', 'cheatCard: hhCheatCard' in blk and 'CHEATS: HH_CHEATS' in blk)

async def t_banter(pg):
    b = await J(pg, "JSON.stringify(FFF_HH.banter())"); g = json.dumps({k: v['glitch'] for k, v in b.items()})
    ok('runtime glitch banter (all 3 paths) has no old-Double-Shot wording', not re.search(r'Special twice|Two specials|two specials|no recharge|no wait|firing twice|Two shots', g), g[:200])
    ok('runtime glitch walk-up banter: no location claims (live Glitch sits in the Coach Office; no "showers"/"stall wall")', not re.search(r'shower|stall', g, re.I))
    ok('3 paths x (ap, win, loss) x 2 variants', all(len(v['glitch'][k]) == 2 for v in b.values() for k in ('ap', 'win', 'loss')))

async def t_engine(pg):
    ph = await match(pg, 'p'); ok('match reaches the fight phase (player has Double Shot)', ph == 'fight', ph)
    st = await J(pg, PE); ok('P.dbl armed for the player, not the CPU', st['pdbl'] and not st['edbl'], st)
    await J(pg, FREEZE); await J(pg, "FFF_HH.cur().G._pe()[0].meter=20;1"); await press_b(pg); await pg.wait_for_timeout(150)
    st = await J(pg, PE); ok('bar 20 (< 30): SPECIAL does NOT fire early', st['pk'] != 'su' and not st['pu'] and st['pm'] >= 20, st)
    await J(pg, FREEZE); await J(pg, "FFF_HH.cur().G._pe()[0].meter=55;1"); await pg.wait_for_timeout(100)
    await pg.screenshot(path=SHOTS + '/ds_armed_hud.png')
    await press_a(pg); await pg.wait_for_timeout(120)
    st = await J(pg, PE); ok('bar 55: A alone is a normal attack, cheat unspent', st['pk'] != 'su' and not st['pu'] and st['pm'] >= 55, st)
    await J(pg, FREEZE); await J(pg, "FFF_HH.cur().G._pe()[0].meter=55;1"); await pg.wait_for_timeout(80)
    await press_b(pg); await pg.wait_for_timeout(120)
    st = await J(pg, PE); ok('bar 55: SPECIAL fires the SUPER early, bar -> 0, used', st['pk'] == 'su' and st['pm'] == 0 and st['pu'] and st['pn'] == 1, st)
    await pg.screenshot(path=SHOTS + '/ds_player_fires.png')
    await pg.wait_for_timeout(2500); await J(pg, FREEZE); await J(pg, "(function(){var P=FFF_HH.cur().G._pe()[0];P.meter=70;return 1})()"); await press_b(pg); await pg.wait_for_timeout(150)
    st = await J(pg, PE); ok('cannot be used twice in one match (bar 70, SPECIAL again)', st['pk'] != 'su' and st['pn'] == 1 and st['pm'] >= 70, st)
    # a rematch round keeps it used (once per BATTLE, not per round)
    await J(pg, "(function(){var G=FFF_HH.cur().G,P=G._pe()[0];P.hp=P.max;return 1})()")
    # full bar: ordinary SUPER still works and does not spend the cheat in a fresh match
    ph = await match(pg, 'p'); await J(pg, FREEZE); await J(pg, "FFF_HH.cur().G._pe()[0].meter=100;1"); await press_b(pg); await pg.wait_for_timeout(150)
    st = await J(pg, PE); ok('full bar: SPECIAL is the normal super; the cheat stays unspent', st['pk'] == 'su' and st['pm'] == 0 and not st['pu'], st)
    # no cheat: SPECIAL is a normal special, not an early super
    ph = await match(pg, ''); await J(pg, FREEZE); await J(pg, "FFF_HH.cur().G._pe()[0].meter=55;1"); await press_b(pg); await pg.wait_for_timeout(150)
    st = await J(pg, PE); ok('no cheat equipped: SPECIAL at 55 does not fire a super', st['pk'] != 'su' and st['pm'] >= 55 and not st['pdbl'], st)
    # real trusted tap on the on-screen SPECIAL (B) button
    ph = await match(pg, 'p'); await J(pg, FREEZE); await J(pg, "FFF_HH.cur().G._pe()[0].meter=60;1")
    vw = await pg.evaluate("[innerWidth, innerHeight]"); s = min(vw[0] / 390, vw[1] / 844); ox = (vw[0] - 390 * s) / 2; oy = (vw[1] - 844 * s) / 2
    B = (ox + 258 * s, oy + 740 * s)
    await pg.touchscreen.tap(*B); await pg.wait_for_timeout(150)
    st = await J(pg, PE); ok('on-screen SPECIAL tap fires it', st['pk'] == 'su' and st['pm'] == 0 and st['pu'], st)
    if await J(pg, "!!FFF_HH.cur()"): await J(pg, "FFF_HH.cur().kill(true);1")

async def t_ai(pg):
    """run whole matches headlessly by stepping the real fighter engine (handheld paused by leaving the play state), player is a punching bag"""
    ph = await match(pg, 'e', foe='jin', st=2)
    await J(pg, "FFF_HH.cur().go('hold');1")  # tick no longer steps the game; we step it
    SIM = """(function(n, dblE){var G=FFF_HH.cur().G, out=[]; for(var m=0;m<n;m++){ G.cont(); var pe=G._pe(); var P=pe[0],E=pe[1]; E.dbl=dblE; P.dbl=false; var t=0,fr=0,rec=null,first=null,maxN=0,dupe=false,tellOK=null,fx=null; var rounds=0, lastPhase='';
        for(var i=0;i<60*190;i++){ P.hp=P.max; var ph0=G.phase(); var m0=E.meter; var r=G.step(1/60); t+=1/60;
          if(E.dsN>maxN){ maxN=E.dsN; if(maxN===1){ first=t; rec={meterBefore:m0, meterAfter:E.meter, glT:E.glT, st:E.st, k:E.mv&&E.mv.k, hp:E.hp/E.max, dist:Math.abs(P.x-E.x)}; } else dupe=true; }
          if(G.phase()==='done') break; if(r==='clear'||r==='win'||r==='dead') break; if(P.st==='down'&&P.air===false&&G.phase()==='post') {} }
        out.push({n:E.dsN|0, first:first, rec:rec, tellEnd:E.glT||0}); }
      return JSON.stringify(out)})"""
    N = 14
    t0 = time.time(); res = await J(pg, SIM + "(%d,true)" % N); dt = time.time() - t0
    used = [r for r in res if r['n'] >= 1]
    ok('NPC cheat holder used Double Shot in %d/%d simulated matches (>= 85%%)' % (len(used), N), len(used) >= 0.85 * N, [r['n'] for r in res])
    ok('never more than once per match', all(r['n'] <= 1 for r in res), [r['n'] for r in res])
    ok('fired between 30%% and 99%% of the bar, bar reset to 0, tell armed at that moment', all(30 <= r['rec']['meterBefore'] < 100 and r['rec']['meterAfter'] == 0 and abs(r['rec']['glT'] - 0.7) < 0.02 for r in used), [r['rec'] for r in used[:3]])
    ok('fires from a neutral stance within reach (<=130px)', all(r['rec']['dist'] <= 135 for r in used), [round(r['rec']['dist']) for r in used])
    ok('tell is one-shot: glow timer is 0 again by the end of the match', all(r.get('tellEnd', 0) == 0 for r in res))
    fs = sorted(round(r['first'], 1) for r in used); print('INFO first-use times (s into the match):', fs, 'sim %.1fs' % dt, flush=True)
    res0 = await J(pg, SIM + "(6,false)")
    ok('control: a CPU without the cheat never fires early', all(r['n'] == 0 for r in res0), [r['n'] for r in res0])
    # draw the tell and check it paints + costs little
    await J(pg, "(function(){var G=FFF_HH.cur().G;G.cont();var pe=G._pe();for(var i=0;i<140;i++)G.step(1/60);pe[1].dbl=true;pe[1].meter=50;pe[1].dsUsed=0;pe[1].glT=0.5;return 1})()")
    px = await J(pg, """(function(){var G=FFF_HH.cur().G,c=document.createElement('canvas');c.width=362;c.height=500;var g=c.getContext('2d');var pe=G._pe();
      function dig(){var d=g.getImageData(0,0,362,500).data,s=0;for(var i=0;i<d.length;i+=4)s=(s*31+d[i]+d[i+1]*3+d[i+2]*7)|0;return s}
      var t0=performance.now();for(var i=0;i<60;i++)G.draw(g,1+i/22);var withG=(performance.now()-t0)/60;var a=dig();pe[1].glT=0;var t1=performance.now();for(var i=0;i<60;i++)G.draw(g,1+i/22);var wo=(performance.now()-t1)/60;var b=dig();
      pe[1].glT=0.5;G.draw(g,3.3);var c1=dig();G.draw(g,3.5);var c2=dig();return JSON.stringify({withG:withG,without:wo,diff:a!==b,jitter:c1!==c2})})()""")
    ok('tell paints (differs from a clean frame) and jitters between frames', px['diff'] and px['jitter'], px)
    ok('tell draw cost under 1.5 ms/frame extra (headless swiftshader)', px['withG'] - px['without'] < 1.5, px)
    if await J(pg, "!!FFF_HH.cur()"): await J(pg, "FFF_HH.cur().kill(true);1")

async def t_tellshot(pg):
    """live frame of Glitch firing, for the review shot"""
    ph = await match(pg, 'e', foe='jin', st=2)
    await J(pg, "FFF_HH.cur().go('hold');1")
    await J(pg, "(function(){var G=FFF_HH.cur().G,pe=G._pe(),P=pe[0],E=pe[1];P.hp=P.max;for(var i=0;i<30;i++)G.step(1/60);E.x=P.x+80;E.face=-1;P.face=1;E.meter=62;E.dsUsed=0;E.st='idle';E.mv=null;E.aiT=99;E.want={act:'su'};for(var i=0;i<4;i++){P.hp=P.max;G.step(1/60)}return 1})()")
    st = await J(pg, PE); ok('forced Glitch super: early fire visible (su, bar 0, used, tell armed)', st['eu'] and st['en'] == 1 and st['eg'] > 0, st)
    await pg.wait_for_timeout(250); await J(pg, "FFF_HH.cur().go('hold');1")
    await pg.screenshot(path=SHOTS + '/ds_glitch_tell_a.png'); await pg.wait_for_timeout(110); await pg.screenshot(path=SHOTS + '/ds_glitch_tell_b.png')
    if await J(pg, "!!FFF_HH.cur()"): await J(pg, "FFF_HH.cur().kill(true);1")

def names(sc): return [l[0] for l in flat(sc)]
async def beat_all_but(pg, keep):
    await J(pg, "(function(){var h=FFF_HH.S();h.beat={};h.bn=[];h.w=0;h.l=0;['sota','rin','kaito','haru','yuto'].forEach(function(k){if(k!=='%s'){h.beat[k]=1;if(h.bn.indexOf(k)<0)h.bn.push(k)}});delete h.beat.glitch;h.hint=null;h.cheats={};h.cOn='';h.gl={};return 1})()" % keep)

async def t_story(pg):
    ORDER = ['sota', 'rin', 'kaito', 'haru', 'yuto']
    HINT_KEY = {'sota': 'in', 'rin': 'in', 'kaito': 'in', 'haru': 'in', 'yuto': 'in'}
    texts = {}
    for fifth in ORDER:
        await setup(pg); await beat_all_but(pg, fifth)
        r = await challenge(pg, fifth, True)
        L = flat(r['sc']) if r.get('sc') else []
        hint = [l for l in L if re.search(r'cheat', l[1], re.I) and l[0] == FFF_NPC[fifth]]
        h = await J(pg, "JSON.stringify({hint:FFF_HH.S().hint,five:FFF_HH.five()})")
        ok('5th beaten = %s: they hint at the cheat (own portrait id %s), h.hint set' % (fifth, FFF_NPC[fifth]), len(hint) == 1 and h['hint'] == fifth and h['five'] == 5, [h, [l for l in L if l[0] == FFF_NPC[fifth]]])
        mine = [l for l in L if l[0] == FFF_NPC[fifth]]
        t = ' '.join(l[1] for l in mine)
        texts[fifth] = [l[1] for l in mine]
        ok('  %s line: can\'t beat him + "cheat or something"-style hint + go challenge him / you seem good' % fifth, re.search(r"can.?t (beat|touch)|lose every", t, re.I) and re.search(r'cheat', t, re.I) and re.search(r'seem good|you.?re good|you two are good|you two seem good', t, re.I) and re.search(r'(challenge|beat|see)', t, re.I), t)
        ok('  %s line names where Glitch is, and does not say "plays dirty"' % fifth, re.search(r'Coach|Showers', t) and 'dirty' not in t, t)
        ok('  %s: portrait exists for the speaker' % fifth, await J(pg, "!!(typeof dlgPtUrl==='function'&&dlgPtUrl('%s'))" % FFF_NPC[fifth]))
        # before the 5th, nobody else mentions cheats in their lines
    # the first four never mention a cheat
    await setup(pg); await J(pg, "(function(){var h=FFF_HH.S();h.beat={};h.bn=[];h.hint=null;return 1})()")
    ment = []
    for k in ORDER[:4]:
        r = await challenge(pg, k, True); L = flat(r['sc'])
        ment += [l for l in L if re.search(r'cheat|dirty|hidden rule|code', l[1], re.I)]
    ok('beating the first four: no student / Ryo / Aoi line mentions a cheat, code, or "plays dirty"', not ment, ment)
    # same with the walk-up banter of the 5th
    return texts
FFF_NPC = {'sota': 's_boy', 'rin': 's_pony', 'kaito': 'hc_kaito', 'haru': 'hc_haru', 'yuto': 'yuto'}  # v6568-challengers: chal.js overrides HH_CH.*.npc for Kaito/Haru/Glitch

async def t_confront(pg):
    for path in ['fierce', 'balanced', 'strategic']:
        await setup(pg, path); await beat_all_but(pg, 'none'); await J(pg, "FFF_HH.S().hint='yuto';1")
        # walk-up banter must not claim to know about a cheat beyond the student's hint; the first (lost) match
        r = await challenge(pg, 'glitch', True, shot=SHOTS + '/glitch_match_%s.png' % path if path == 'balanced' else None)
        sc = r['sc']; L = flat(sc)
        txt = [l[1] for l in L]
        i_conf = next((i for i, l in enumerate(L) if l[0] == 'glitch' and re.search(r'pocket code|Maybe|noticed', l[1])), -1)
        i_fine = next((i for i, l in enumerate(L) if l[0] == 'glitch' and l[1].startswith('Fine. The code')), -1)
        before = L[:i_conf]
        ok('[%s] after beating Glitch: Ryo / Aoi call out the cheat, he resists, then "Fine. The code\'s yours" (in that order)' % path, 0 < i_conf < i_fine and any(l[0] in ('ryo', 'aoi') and re.search(r'cheat', l[1], re.I) for l in L[:i_fine]), [(l[0], l[1][:50]) for l in L[:i_fine + 1]])
        ok('[%s] speakers use their own art: ryo / aoi / glitch only, all with portraits' % path, set(names(sc)) <= {'ryo', 'aoi', 'glitch'}, set(names(sc)))
        h = await J(pg, "JSON.stringify({c:FFF_HH.S().cheats,on:FFF_HH.S().cOn,conf:FFF_HH.S().gl.conf,beat:!!FFF_HH.S().beat.glitch})")
        ok('[%s] code is in the Cartridge Case, NOT auto-loaded, confrontation flagged, Glitch beaten' % path, h['c'].get('dbl') == 1 and h['on'] == '' and h['conf'] == 1 and h['beat'], h)
        pick = 'Save to Cartridge Case' if path == 'fierce' else 'Load into Handheld'
        c = await card_choose(pg, pick, SHOTS + '/cheat_acquired_card.png' if path == 'balanced' else None)
        ok('[%s] CHEAT ACQUIRED card (accessory-pickup popup): tag, name, one-line effect, two buttons, cartridge icon' % path, c and c['tag'] == 'CHEAT ACQUIRED' and c['name'] == 'DOUBLE SHOT' and 'once before it' in c['fx'] and 'press B' in c['hint'] and 'A + B' not in c['hint'] and c['btns'] == ['Load into Handheld', 'Save to Cartridge Case'] and c['svg'] and c['dlg'], c)
        h = await J(pg, "JSON.stringify({c:FFF_HH.S().cheats,on:FFF_HH.S().cOn,card:FFF_HH.S().gl.card,open:!!document.querySelector('#gfind.on'),dlg:!!W.dlg})")
        ok('[%s] "%s": %s, card closed, world unlocked, pending flag cleared' % (path, pick, 'loaded into the slot' if pick[0] == 'L' else 'stored, slot stays empty'), h['c'].get('dbl') == 1 and h['on'] == ('dbl' if pick[0] == 'L' else '') and not h['card'] and not h['open'] and not h['dlg'], h)
        ok('[%s] result screen no longer announces the cheat before the confrontation' % path, 'CHEAT' not in json.dumps(r['res']), r['res'])
        ok('[%s] banter describes the new rule (early super, once)' % path, any(re.search(r'early|before the bar|half bar|off a half', l[1], re.I) for l in L[i_fine:]), [l[1] for l in L[i_fine:]])
        if path == 'balanced':
            await pg.screenshot(path=SHOTS + '/confront_end_state.png')
        # rematch: no second confrontation, cheat still there
        r2 = await challenge(pg, 'glitch', True); sc2 = r2.get('sc', []); L2 = flat(sc2)
        ok('[%s] rematch win: the confrontation does not play again, cheat stays' % path, not any(re.search(r'pocket code|Maybe|noticed|Hand it over|Give it to us', l[1]) for l in L2) and (await J(pg, "FFF_HH.S().cheats.dbl")) == 1 and (await card(pg)) is None, [l[1][:40] for l in L2])
    # loss first, then win
    await setup(pg, 'balanced'); await beat_all_but(pg, 'none'); await J(pg, "FFF_HH.S().hint='yuto';1")
    r = await challenge(pg, 'glitch', False); L = flat(r['sc'])
    ok('loss to Glitch: no confrontation, no cheat, loss banter mentions the flicker / early super', (await J(pg, "!FFF_HH.S().cheats.dbl&&!FFF_HH.S().gl.conf")) and not any(l[0] == 'glitch' and 'out of my light' not in l[1] for l in L) and any(re.search(r'flicker|before his bar|super', l[1], re.I) for l in L), [l[1][:50] for l in L])
    r = await challenge(pg, 'glitch', True); L = flat(r['sc'])
    ok('then win: confrontation plays once, code goes in the case, card shows', (await J(pg, "FFF_HH.S().cheats.dbl===1&&FFF_HH.S().gl.conf===1&&FFF_HH.S().cOn===''")) and any(l[0] == 'glitch' for l in L) and (await card(pg)) is not None)
    await card_choose(pg, 'Save to Cartridge Case')
    return

async def t_persist(pg):
    await setup(pg, 'fierce'); await beat_all_but(pg, 'none'); await J(pg, "FFF_HH.S().hint='yuto';1")
    r = await challenge(pg, 'glitch', True); await card_choose(pg, 'Save to Cartridge Case')
    await J(pg, "save();1")
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await J(pg, "clearRoam();W.spawnT=1e12;1"); await J(pg, HUSH); await J(pg, HOOK)
    h = await J(pg, "JSON.stringify({c:FFF_HH.S().cheats,on:FFF_HH.S().cOn,conf:FFF_HH.S().gl.conf,beat:FFF_HH.S().beat.glitch,hint:FFF_HH.S().hint})")
    ok('after save + reload: cheat stays in the case (not loaded), flags, beaten, hint persist', h['c'].get('dbl') == 1 and h['on'] == '' and h['conf'] == 1 and h['beat'] == 1 and h['hint'] == 'yuto', h)
    ph = await match(pg, '' if not await J(pg, "FFF_HH.S().cOn") else 'p'); st = await J(pg, PE); ok('stored (not loaded) cheat is not active in a match', not st['pdbl'], st)
    if await J(pg, "!!FFF_HH.cur()"): await J(pg, "FFF_HH.cur().kill(true);1")
    # menu: Handheld > Cheats
    await J(pg, "pause('hh');1"); await pg.wait_for_timeout(700)
    tab = await J(pg, "JSON.stringify({tabs:[].map.call(document.querySelectorAll('#wpause .ph-tabs button'),function(b){return b.textContent}),cp:(document.querySelector('#wpause .hh-cp')||{}).textContent})")
    ok('Handheld menu summary says the Cartridge Case', 'Cartridge Case' in (tab['cp'] or '') and 'in the Cartridge Case' in tab['cp'], tab)
    await tap_btn(pg, '#wpause .ph-tabs button', 'Cheats'); await pg.wait_for_timeout(600)
    body = await J(pg, "(document.querySelector('#wpause .hh-cg')||{}).textContent||''"); head = await J(pg, "(document.querySelector('#wpause .hh3')||{}).textContent||''")
    ok('Cheats tab: Cartridge Case heading, slot empty, Double Shot new description, tap = Load into Handheld', 'Cartridge Case' in head and 'empty' in head and 'Once per match' in body and 'Load into Handheld' in body and 'twice' not in body, [head, body])
    await pg.screenshot(path=SHOTS + '/cheat_menu_case.png')
    await pg.evaluate("()=>document.querySelector('#wpause [data-hh=cheat]').click()"); await pg.wait_for_timeout(700)
    st1 = await J(pg, "JSON.stringify({on:FFF_HH.S().cOn,head:(document.querySelector('#wpause .hh3')||{}).textContent})")
    ok('menu: tapping the case entry loads it (one slot), heading shows loaded', st1['on'] == 'dbl' and 'loaded' in st1['head'], st1)
    await pg.screenshot(path=SHOTS + '/cheat_menu_loaded.png')
    await J(pg, HUSH); await J(pg, "(function(){try{phClose()}catch(e){}return 1})()")
    ph = await match(pg, 'p'); await J(pg, FREEZE); await J(pg, "FFF_HH.cur().G._pe()[0].meter=55;1"); await press_b(pg); await pg.wait_for_timeout(150)
    st = await J(pg, PE); ok('loaded from the menu: works in a match', st['pk'] == 'su' and st['pm'] == 0 and st['pu'], st)
    if await J(pg, "!!FFF_HH.cur()"): await J(pg, "FFF_HH.cur().kill(true);1")
    await J(pg, "pause('hh');1"); await pg.wait_for_timeout(600); await tap_btn(pg, '#wpause .ph-tabs button', 'Cheats'); await pg.wait_for_timeout(500)
    await pg.evaluate("()=>document.querySelector('#wpause [data-hh=cheat]').click()"); await pg.wait_for_timeout(600)
    ok('menu: tapping again takes it out, back in the case', (await J(pg, "FFF_HH.S().cOn===''&&FFF_HH.S().cheats.dbl===1")))
    await pg.evaluate("()=>document.querySelector('#wpause [data-hh=cheat]').click()"); await pg.wait_for_timeout(600); await J(pg, "save();1")
    await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await J(pg, "clearRoam();W.spawnT=1e12;1"); await J(pg, HUSH); await J(pg, HOOK)
    ok('loaded state survives a reload', (await J(pg, "FFF_HH.S().cOn==='dbl'&&FFF_HH.S().cheats.dbl===1")))
    await J(pg, HUSH); await J(pg, "(function(){try{phClose()}catch(e){}return 1})()")
    # NG+: the handheld save starts fresh (hh is a fresh() key), so the cheat story + card play again in the new run
    ng = await J(pg, "JSON.stringify((function(){var N=FFF_NG.build(SAVE,FFF_NG.base());return {hh:N.hh,ngp:N.ngp}})())")
    ok('NG+ build: handheld save starts fresh (no cheat in the case, nothing loaded, no flags)', ng['hh'] in (None, {}) and ng['ngp'] >= 2, ng)
    await J(pg, "SAVE.hh=null;1"); await J(pg, "(function(){var h=FFF_HH.S();h.own=1;h.tip=1;h.key=1;h.ann=1;h.taught=1;return 1})()")
    await beat_all_but(pg, 'none'); await J(pg, "FFF_HH.S().hint='yuto';1")
    r = await challenge(pg, 'glitch', True); L = flat(r['sc'])
    ok('NG+ run: confrontation plays again once, card shows again', any(l[0] == 'glitch' and re.search(r'pocket code|Maybe|noticed', l[1]) for l in L) and (await J(pg, "FFF_HH.S().cheats.dbl===1&&FFF_HH.S().gl.conf===1")) and (await card(pg)) is not None)
    await card_choose(pg, 'Load into Handheld')
    ok('NG+ run: loaded from the card', (await J(pg, "FFF_HH.S().cOn")) == 'dbl')

RW_ENTRY = "{n:'REWIND',fx:'When you would lose, rewind the cabinet and rematch from full health — once.',how:'Once per tournament run · outside, once per session · at KO',cd:'KO · RW',body:'When you would lose, rewind the cabinet and rematch from full health.',won:'Won from Kurosawa Jun.',lock:'An arcade tournament prize, later.',mark:'RW'}"
async def t_generic(pg):
    """The registry, card, case, and tell must work for a later cheat (tourney REWIND) without editing this branch's menus."""
    api = await J(pg, "JSON.stringify((function(){var C=window.FFF_CHEATS||{},H=window.FFF_HH||{},T=window.HH_CHEATS||{};return {hasT:!!(T.dbl&&T.dbl.n==='DOUBLE SHOT'&&T.dbl.fx&&T.dbl.how),same:T===H.CHEATS&&T===C.CHEATS,card:typeof H.cheatCard==='function'&&typeof C.hhCheatCard==='function',tell:typeof C.tell==='function'&&typeof H.tell==='function',cart:typeof H.cart==='function'&&/<svg/.test(H.cart('B A')||'')} })())")
    ok('runtime API: one shared HH_CHEATS table, card + tell + cart exported on FFF_HH and FFF_CHEATS', api and api.get('hasT') and api.get('same') and api.get('card') and api.get('tell') and api.get('cart'), api)
    await J(pg, "(function(){try{phClose()}catch(e){}try{gfindClose()}catch(e2){}window.HH_CHEATS.rw="+RW_ENTRY+";var h=FFF_HH.S();h.cheats=h.cheats||{};h.cheats.rw=0;return 1})()")
    await J(pg, "pause('hh');1"); await pg.wait_for_timeout(600)
    await tap_btn(pg, '#wpause .ph-tabs button', 'Cheats'); await pg.wait_for_timeout(500)
    locked = await J(pg, "JSON.stringify((function(){var p=document.getElementById('wpause'), rw=p&&p.querySelector('[data-v=rw]');return {body:p?p.innerText:'',rwBtn:!!rw,prize:/arcade tournament prize/.test(p?p.innerText:'')}})())")
    ok('unown REWIND (registry only) shows the locked prize tile, not a load button', locked and locked['prize'] and not locked['rwBtn'] and 'DOUBLE SHOT' in (locked['body'] or ''), locked)
    await J(pg, "(function(){FFF_HH.S().cheats.rw=1;try{phClose()}catch(e){}pause('hh');return 1})()"); await pg.wait_for_timeout(600)
    await tap_btn(pg, '#wpause .ph-tabs button', 'Cheats'); await pg.wait_for_timeout(500)
    owned = await J(pg, "JSON.stringify((function(){var p=document.getElementById('wpause'), rw=p&&p.querySelector('button[data-v=rw]'), dbl=p&&p.querySelector('button[data-v=dbl]');return {body:p?p.innerText:'',rw:!!rw,dbl:!!dbl,rwN:rw?rw.querySelector('b')&&rw.querySelector('b').textContent:'',load:/Load into Handheld/.test(rw&&rw.textContent||'')}})())")
    ok('owned REWIND appears in the Cartridge Case beside Double Shot, with Load into Handheld', owned and owned['rw'] and owned['dbl'] and owned['rwN']=='REWIND' and owned['load'] and 'DOUBLE SHOT' in (owned['body'] or ''), owned)
    await J(pg, "(function(){try{phClose()}catch(e){}FFF_HH.cheatCard('rw');return 1})()"); await pg.wait_for_timeout(500)
    c = await card(pg)
    ok('CHEAT ACQUIRED card is generic: REWIND name, one-line effect, Load/Save buttons, cartridge stamp', c and c['tag']=='CHEAT ACQUIRED' and c['name']=='REWIND' and 'rewind the cabinet' in (c['fx'] or '').lower() and c['btns']==['Load into Handheld','Save to Cartridge Case'] and c['svg'] and 'tournament' in (c['hint'] or '').lower() and 'DOUBLE SHOT' in (c['hint'] or ''), c)
    await pg.screenshot(path=SHOTS + '/cheat_registry_rewind_card.png')
    await card_choose(pg, 'Load into Handheld')
    ok('Load into Handheld equips the one slot with the new cheat (replaces Double Shot)', (await J(pg, "FFF_HH.S().cOn"))=='rw' and (await J(pg, "FFF_HH.S().cheats.rw===1&&FFF_HH.S().cheats.dbl===1")))
    paint = await J(pg, "JSON.stringify((function(){var c=document.createElement('canvas');c.width=200;c.height=200;var g=c.getContext('2d');g.fillStyle='#112233';g.fillRect(0,0,200,200);FFF_CHEATS.tell(g,{x:100,y:160,ai:1,glT:0},0.3,{k:1,label:'REWIND',flicker:true,col:'#ff5ac8'});var d=g.getImageData(0,0,200,200).data,n=0;for(var i=0;i<d.length;i+=4) if(d[i]!==0x11||d[i+1]!==0x22||d[i+2]!==0x33) n++; return {n:n,ok:n>20}})())")
    ok('generic tell accepts an explicit k + label (the hook REWIND will use) and paints', paint and paint.get('ok'), paint)
    await J(pg, "(function(){delete window.HH_CHEATS.rw;var h=FFF_HH.S();delete h.cheats.rw;if(h.cOn==='rw')h.cOn='dbl';try{gfindClose()}catch(e){}try{phClose()}catch(e2){}return 1})()")

async def main():
    port = serve(ROOT)
    await t_static()
    async with async_playwright() as p:
        errs = []; b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await setup(pg)
        await t_banter(pg)
        await t_engine(pg)
        await t_ai(pg)
        await t_tellshot(pg)
        await t_story(pg)
        await t_confront(pg)
        await t_persist(pg)
        await t_generic(pg)
        ok('no page errors', not errs, errs[:3])
        await b.close()
    bad = [n for n, c in R if not c]; print('\n%d checks, %d FAIL' % (len(R), len(bad))); [print('  FAIL', n) for n in bad]
    sys.exit(1 if bad else 0)
asyncio.run(main())
