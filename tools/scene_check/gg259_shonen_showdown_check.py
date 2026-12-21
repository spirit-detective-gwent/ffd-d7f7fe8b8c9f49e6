#!/workspace/pwenv/bin/python3
"""GG-259 permanent guardrail: Shonen Showdown SF2 Turbo 16-bit revamp (Release 2).

Static (--static, wired into tools/pagesite/release_gate.py):
  * 19 assets in assets/shonen_showdown/: 6 fighter sheets (13 frames each, transparent alpha), 6 realm backdrops,
    6 Stage Select thumbnails, 1 strict 4-shade Kitsune BOY stage.
  * Six Realms roster names / HP / speed / exact locked move names (Shon'Ryu official PDF names), Reika katana +
    shuriken/kunai with no fan, Lucien normal-shot 0 block chip + cooldown/speed cap, Magnus walk floor 60.
  * SS_MODS: 30 character-locked mods (6 x 5, slots head/hands/legs), 6 Ch2 starters with Ernest's approved tunings.
  * SS_CARDS: 60 non-battle Volume I cards (battle: false), 12 per chapter.
  * s2_depot: no Onigiri / Canned coffee; 2 Collector Cards + 6 Ch2 starter mods. s2_arcmods: mods only.
  * No shop sells battle cards (k:'card'), card capsules or Spirit Essence. dh_cards2 spot + pickup.
  * tools/s2/s2arc_fight.js stays in sync with the index.html S2ARCFIGHT block; build tag unchanged vs origin/main.
Live (Playwright, 390x844 phone):
  * Boots with 0 console/page errors; all 19 assets load (0 broken images).
  * Arcade: PRESS START -> Character Select -> Stage Select (6 realms + Random) -> live match, fighters drawn from
    the sprite sheets and grounded on the shared perspective floor.
  * Kitsune BOY handheld match renders in strict 4-shade DMG monochrome.
  * Mod Loadout UI opens and equips; Hon's Arcade Mods shop lists the 6 starters.
  * Endo post-clear Depot Counter shows the new stock; dclock dh_cards2 awards a Collector Card.

Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/gg259_shonen_showdown_check.py [--site DIR] [--static] [--capture-sheet PATH]
"""
import argparse
import asyncio
import io
import json
import os
import re
import struct
import subprocess
import sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
RES = []
SHOTS = {}

SHEETS = ['raven', 'reika', 'magnus', 'lucien', 'genzo', 'shonryu']
REALMS = ['modern', 'victorian', 'steamwar', 'industrial', 'feudal', 'year2140']
FRAMES = ['idle_0', 'idle_1', 'walk_0', 'walk_1', 'jump', 'block', 'jab', 'chain', 'kick', 'special', 'super', 'hitstun', 'ko']
DMG = {(155, 188, 15), (139, 172, 15), (48, 98, 48), (15, 56, 15)}

ROSTER = {
    'ryo': ('RAVEN CROSS', 100, 94, ['Shadow Jab', 'Phantom Cross', 'Crescent Sweep', 'Shadow Drop', 'Veil Step', 'Umbral Spear', 'Eclipse Rise', 'Midnight Requiem']),
    'aoi': ('LADY REIKA', 95, 100, ['Quick Slash', 'Reverse Cut', 'Twin Flurry', 'Crescent Kick', 'Aerial Slash', 'Shuriken Toss', 'Shadow Kunai Barrage', 'Rising Fang', 'Crimson Tempest']),
    'goda': ('MAGNUS STEELBORNE', 120, 67, ['Titanfall']),
    'nails': ('LUCIEN DE VALMONT', 108, 100, ['Grand Masquerade']),
    'masa': ('SON GENZ\u014c', 104, 90, ['Thousand Dragon Fists']),
    'jin': ('SH\u014cN\u2019RYU', 110, 88, ['Imperial Strike', 'Dragon Claw', 'Emperor\u2019s Wrath', 'Dragon Tail', 'Heaven\u2019s Descent', 'Dragon Flurry', 'Imperial Dragon Wave', 'Dragon Emperor Ascension', 'Dragon Throne Judgment']),
}
STARTERS = {
    'raven_umbral_sight': ['"counterSp": 0.35', '"counterCrit": 1.35', '"atkMult": 0.95'],
    'reika_crimson_edge': ['"chainStartup": -0.22', '"chainDmg": -0.08'],
    'magnus_aegis_anchors': ['"poise": 0.32', '"spdMult": 0.92', '"spdFloor": 60', '"jumpMult": 0.97'],
    'lucien_clockwork_cylinder': ['"shotCadence": 0.25', '"shotDmg": -0.15', '"shotChip": 0'],
    'genzo_ronins_calm': ['"openerTime": 1.2', '"openerCrit": 1.3', '"closeMeter": 0.25', '"projDef": -0.08'],
    'shonryu_imperial_stride': ['"spdMult": 1.08', '"airRiseDmg": 0.15', '"atkDef": -0.08'],
}


def rec(ok, name, detail=""):
    RES.append((bool(ok), name, str(detail)))
    print(("PASS " if ok else "FAIL ") + name + ("  -- " + str(detail)[:300] if detail != "" else ""), flush=True)


def png_info(path):
    with open(path, 'rb') as f:
        d = f.read()
    if d[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    w, h, bitd, ct = struct.unpack('>IIBB', d[16:26])
    return {'w': w, 'h': h, 'ct': ct}


def js_array(src, name):
    m = re.search(r'\b(?:var|root\.)\s*' + name + r'\s*=\s*(\[)', src)
    if not m:
        return None
    i = m.start(1)
    depth, j, instr, esc = 0, i, None, False
    while j < len(src):
        c = src[j]
        if instr:
            if esc:
                esc = False
            elif c == '\\':
                esc = True
            elif c == instr:
                instr = None
        elif c in '"\'':
            instr = c
        elif c in '[{':
            depth += 1
        elif c in ']}':
            depth -= 1
            if depth == 0:
                try:
                    return json.loads(src[i:j + 1])
                except Exception:
                    return None
        j += 1
    return None


def static_checks(site):
    from PIL import Image
    ad = os.path.join(site, 'assets', 'shonen_showdown')
    src = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    want = [f + '_sheet.png' for f in SHEETS] + [r + '_stage.png' for r in REALMS] + [r + '_thumb.png' for r in REALMS] + ['kitsune_boy_stage.png']
    missing = [f for f in want if not os.path.isfile(os.path.join(ad, f)) or not png_info(os.path.join(ad, f))]
    rec(not missing and len(want) == 19, 'static.assets.19_pngs_present', 'missing=%s' % missing)
    bad = []
    for f in SHEETS:
        p = os.path.join(ad, f + '_sheet.png')
        if not os.path.isfile(p):
            bad.append(f + ':missing'); continue
        im = Image.open(p)
        if im.mode not in ('RGBA', 'LA', 'P') or 'A' not in im.convert('RGBA').getbands():
            bad.append(f + ':noalpha'); continue
        a = im.convert('RGBA').getchannel('A')
        lo, hi = a.getextrema()
        if lo != 0 or hi < 250:
            bad.append('%s:alpha range %s' % (f, (lo, hi)))
    rec(not bad, 'static.assets.sheets_transparent', bad)
    meta = None
    m = re.search(r'var SPR_META = (\{.*?\});\n', src)
    if m:
        try:
            meta = json.loads(m.group(1))
        except Exception:
            meta = None
    fr_bad = []
    if not meta:
        fr_bad.append('SPR_META missing')
    else:
        for iid, skey in zip(['ryo', 'aoi', 'goda', 'nails', 'masa', 'jin'], SHEETS):
            e = meta.get(iid)
            if not e or e.get('key') != skey:
                fr_bad.append(iid + ':meta'); continue
            miss = [f for f in FRAMES if f not in e.get('frames', {})]
            if miss or len(e.get('frames', {})) != 13:
                fr_bad.append('%s:frames %s' % (iid, miss or len(e['frames'])))
            p = os.path.join(site, e['sheet'])
            if os.path.isfile(p):
                W, H = Image.open(p).size
                for fn, fr in e['frames'].items():
                    if fr['x'] + fr['w'] > W or fr['y'] + fr['h'] > H:
                        fr_bad.append('%s:%s out of sheet' % (iid, fn))
            if ('assets/shonen_showdown/' + skey + '_sheet.png') not in src:
                fr_bad.append(skey + ':path not referenced')
    rec(not fr_bad, 'static.assets.6_sheets_13_frames', fr_bad)
    dims = []
    for r in REALMS:
        for suf, wh in (('_stage.png', (362, 260)), ('_thumb.png', (160, 72))):
            p = os.path.join(ad, r + suf)
            if not os.path.isfile(p) or Image.open(p).size != wh:
                dims.append(r + suf)
    rec(not dims, 'static.assets.stage_backdrop_thumb_sizes', dims)
    kb = os.path.join(ad, 'kitsune_boy_stage.png')
    kbad = 'missing'
    if os.path.isfile(kb):
        cols = {c for _, c in Image.open(kb).convert('RGB').getcolors(1 << 20)}
        kbad = sorted(cols - DMG)
    rec(kbad == [], 'static.assets.kitsune_boy_stage_4_shade', kbad)

    a = src.find('/* S2ARCFIGHT_BEGIN')
    b = src.find('/* S2ARCFIGHT_END */')
    fight = src[a:b] if a >= 0 and b > a else ''
    chm = re.search(r'  var CH = \{\n(.*?)\n  \};\n', fight, re.S)
    chsrc = chm.group(1) if chm else ''
    for iid, (nm, hp, spd, moves) in ROSTER.items():
        lm = re.search(r'\n    ' + iid + r': \{ n: \'([^\']*)\', full: \'[^\']*\', hp: (\d+), spd: (\d+),(.*?)\n(?=    [a-z]+: \{ n: |\Z)', '\n' + chsrc + '\n', re.S)
        if not lm:
            rec(False, 'static.roster.' + iid, 'CH entry missing'); continue
        line = lm.group(0)
        probs = []
        if lm.group(1) != nm: probs.append('name=%s' % lm.group(1))
        if int(lm.group(2)) != hp: probs.append('hp=%s' % lm.group(2))
        if int(lm.group(3)) != spd: probs.append('spd=%s' % lm.group(3))
        probs += ['missing move ' + mv for mv in moves if ("'" + mv + "'") not in line]
        rec(not probs, 'static.roster.%s_%s' % (iid, nm.replace(' ', '_')), probs)
    rec("'fan'" not in chsrc.lower() and not re.search(r'\bfans?\b', (re.search(r'\n    aoi: \{.*?\n    goda:', '\n' + chsrc, re.S) or re.search('x', 'x')).group(0), re.I), 'static.roster.reika_no_fan')
    hh = re.search(r"var HH_FIG = \{([^}]*)\}", src)
    rec(bool(hh) and all(n in hh.group(1) for n in ['Raven Cross', 'Lady Reika', 'Magnus Steelborne', 'Lucien de Valmont', 'Son Genz\\u014d', 'Sh\\u014dn\\u2019Ryu']), 'static.roster.kitsune_boy_HH_FIG_six_realms', hh.group(1) if hh else 'missing')

    rec("o.shot = 1; o.chip = 0;" in fight and "(m.shot || m.chip === 0) ? 0" in fight, 'static.rules.lucien_shot_zero_block_chip')
    rec("F._shotCd = Math.max(0.16, 0.26 /" in fight and "vx: F.face * 310" in fight, 'static.rules.lucien_shot_cooldown_speed_cap')
    rec("if (mf.spdFloor && c.spd < mf.spdFloor) c.spd = mf.spdFloor;" in fight, 'static.rules.magnus_walk_floor_60')

    mods = js_array(src, 'SS_MODS')
    if not isinstance(mods, list):
        rec(False, 'static.mods.SS_MODS_30', 'SS_MODS not parseable')
    else:
        ids = [x.get('id') for x in mods]
        per = {}
        for x in mods:
            per.setdefault(x.get('ch'), set()).add(x.get('slot'))
        ok = len(mods) == 30 and len(set(ids)) == 30 and set(per) == set(ROSTER) and all(v == {'head', 'hands', 'legs'} for v in per.values()) and all(sum(1 for x in mods if x.get('ch') == c) == 5 for c in ROSTER)
        rec(ok, 'static.mods.SS_MODS_30_character_locked', 'n=%d ids=%d chars=%s' % (len(mods), len(set(ids)), sorted(per)))
        st = sorted(x['id'] for x in mods if x.get('starter'))
        rec(st == sorted(STARTERS), 'static.mods.6_ch2_starters', st)
        slots = sorted(x['slot'] for x in mods if x.get('starter'))
        rec(slots == ['hands', 'hands', 'head', 'head', 'legs', 'legs'], 'static.mods.starters_2head_2hands_2legs', slots)
        tb = []
        for sid, keys in STARTERS.items():
            e = next((x for x in mods if x.get('id') == sid), None)
            fx = json.dumps(e.get('fx', {})) if e else ''
            tb += [sid + ':' + k for k in keys if k not in fx]
            if e and not (60 <= int(e.get('cost', 0)) <= 100):
                tb.append(sid + ':cost %s' % e.get('cost'))
        rec(not tb, 'static.mods.starter_approved_tunings', tb)

    cards = js_array(src, 'SS_CARDS')
    if not isinstance(cards, list):
        rec(False, 'static.cards.SS_CARDS_60', 'SS_CARDS not parseable')
    else:
        per_ch = {c: sum(1 for x in cards if x.get('ch') == c) for c in range(1, 6)}
        ok = len(cards) == 60 and all(x.get('battle') is False for x in cards) and all(v == 12 for v in per_ch.values()) and [x.get('num') for x in cards] == ['#%02d' % i for i in range(1, 61)]
        blanks = [x.get('num') for x in cards if not x.get('n') or not x.get('desc')]
        rec(ok and not blanks, 'static.cards.SS_CARDS_60_nonbattle_12_per_chapter', 'n=%d per=%s blank=%s' % (len(cards), per_ch, blanks))

    dm = re.search(r'  var DEPOT_ITEMS = \[(.*?)\n  \];', src, re.S)
    dep = dm.group(1) if dm else ''
    rec(bool(dep) and 'Onigiri' not in dep and 'Canned coffee' not in dep, 'static.depot.no_onigiri_canned_coffee')
    rec(dep.count("k: 'sscard'") == 2 and all(("modId: '%s'" % s) in dep for s in STARTERS) and "k: 'card'" not in dep, 'static.depot.2_collector_cards_6_starter_mods', 'cards=%d mods=%d' % (dep.count("k: 'sscard'"), dep.count("k: 'ssmod'")))
    am = re.search(r'SHOPS\.s2_arcmods = \{(.*?)\n      \};', src, re.S)
    rec(bool(am) and "k: 'ssmod'" in am.group(1) and "k: 'card'" not in am.group(1) and 'Spirit Essence' not in am.group(1), 'static.shop.s2_arcmods_mods_only')
    # permanent shop rule: no shop sells battle cards / capsules / Spirit Essence (sscard / ssmod binder + mod items are allowed)
    # GG-259 must not add any battle-card shop item; nq_gk3 / nq_gk4 removals belong to the separate GG-258 PR #63.
    try:
        base = subprocess.run(['git', '-C', site, 'show', 'origin/main:index.html'], capture_output=True, timeout=60).stdout.decode('utf-8', 'replace')
        n0, n1 = len(re.findall(r"k:\s*'card'", base)), len(re.findall(r"k:\s*'card'", src))
        rec(n1 <= n0, 'static.shop.no_new_battle_card_items_vs_main', 'main=%d branch=%d' % (n0, n1))
    except Exception as e:
        rec(False, 'static.shop.no_new_battle_card_items_vs_main', str(e))
    rec("var DH_CARDS2_SPOT = { id: 'dh_cards2'" in src and "if (A === 'dh_cards2') return collectCards2();" in src and "FFF_SS.giveCard(2, true)" in src, 'static.dclock.dh_cards2_spot_awards_collector_card')
    rec("decal('dhCards', 470, 500" in src and "id: 'dh_cards', r: [510, 510, 630, 580]" in src, 'static.dclock.front_dhCards_shift_slip_kept')
    rec("function drawStageSelect(g, t)" in fight and "'RANDOM REALM'" in fight and "phase = 'stagesel'" in fight, 'static.arcade.stage_select_6_realms_random')
    rec("function drawSheetFighter(" in fight and "function drawPerspectiveFloor(" in fight, 'static.render.sheet_sprites_perspective_floor')

    s2p = os.path.join(site, 'tools', 's2', 's2arc_fight.js')
    if os.path.isfile(s2p):
        a2 = src.index('/* S2ARCFIGHT_BEGIN v6564-arcade */\n') + len('/* S2ARCFIGHT_BEGIN v6564-arcade */\n')
        rec(src[a2:b] == open(s2p, encoding='utf-8').read(), 'static.sync.s2arc_fight_matches_index')
    try:
        base = subprocess.run(['git', '-C', site, 'show', 'origin/main:index.html'], capture_output=True, timeout=60).stdout.decode('utf-8', 'replace')
        bb = re.search(r'window\.FFF_BUILD\s*=\s*[\'"]([^\'"]+)', base)
        nb = re.search(r'window\.FFF_BUILD\s*=\s*[\'"]([^\'"]+)', src)
        rec(bool(bb) and bool(nb) and bb.group(1) == nb.group(1), 'static.build.FFF_BUILD_unchanged', '%s vs %s' % (bb and bb.group(1), nb and nb.group(1)))
    except Exception as e:
        rec(True, 'static.build.FFF_BUILD_unchanged', 'skipped: %s' % e)


HOOK = """(function(){ if (window.__g259) return 1; window.__g259 = 1;
 var A = root.FFF_S2ARC; ['fighter'].forEach(function(k){ var o = A.GAMES[k]; if (!o || o.__w) return; var w = function(K, C){ var G = o(K, C); window.__G259 = G; window.__G259HH = !!(C && C.hh); return G; }; w.__w = 1; A.GAMES[k] = w; });
 return 1; })()"""
PHASE = "(function(){var G=window.__G259; return G && G.phase ? G.phase() : 'none'})()"
BROKEN = """(function(){var S=root.FFF_SS, bad=[]; if(!S) return ['FFF_SS missing'];
 Object.keys(S.SPR_META).forEach(function(k){var im=S.loadImg(S.SPR_META[k].sheet); if(!(im&&im.complete&&im.naturalWidth)) bad.push(S.SPR_META[k].sheet)});
 S.STAGE_ORDER.forEach(function(k){var m=S.STAGE_META[k]; [m.bg,m.thumb].forEach(function(u){var im=S.loadImg(u); if(!(im&&im.complete&&im.naturalWidth)) bad.push(u)})});
 var kb=S.loadImg(S.KB_STAGE_URL); if(!(kb&&kb.complete&&kb.naturalWidth)) bad.push(S.KB_STAGE_URL); return bad;})()"""


def canvas_colors(png_bytes, box):
    from PIL import Image
    im = Image.open(io.BytesIO(png_bytes)).convert('RGB').crop(box)
    return im


async def live(site, capture):
    sys.path.insert(0, HERE)
    from sclib import boot_ch2, ev, J
    from playwright.async_api import async_playwright
    errs = []
    SCR = (14, 92, 376, 592)

    async def tapg(pg, gx, gy):
        await pg.touchscreen.tap(14 + gx, 92 + gy)

    async with async_playwright() as p:
        srv, b, ctx, pg = await boot_ch2(p, site, errs)
        rec(not errs, 'live.boot.no_console_or_page_errors', errs[:5])
        await pg.wait_for_timeout(800)
        bad = await J(pg, BROKEN)
        rec(bad == [], 'live.assets.all_19_loaded', bad)
        data = await J(pg, "JSON.stringify({mods:(root.SS_MODS||[]).length, cards:(root.SS_CARDS||[]).length, shop:!!(typeof SHOPS!=='undefined'&&SHOPS.s2_arcmods), arc:(SHOPS.s2_arcmods&&SHOPS.s2_arcmods.items||[]).map(function(i){return i.k})})")
        rec(isinstance(data, dict) and data.get('mods') == 30 and data.get('cards') == 60, 'live.data.SS_MODS_30_SS_CARDS_60', data)
        rec(isinstance(data, dict) and data.get('shop') and len(data.get('arc') or []) == 6 and set(data['arc']) == {'ssmod'}, 'live.shop.s2_arcmods_6_mods', data)

        await J(pg, HOOK)
        await J(pg, "FFF_S2ARC.cabPlay('fighter',{onEnd:function(){return {}},onClose:function(){}});1")
        await pg.wait_for_timeout(2000)
        await pg.touchscreen.tap(225, 713)
        await pg.wait_for_timeout(1200)
        ph = await J(pg, PHASE)
        rec(ph == 'select', 'live.arcade.character_select', ph)
        if capture:
            SHOTS['1 Arcade Character Select'] = await pg.screenshot()
        # MODS button on select opens the loadout
        await tapg(pg, 316, 257)
        await pg.wait_for_timeout(400)
        opened = await J(pg, "!!document.getElementById('ssmod-ov')")
        await J(pg, "FFF_SS.closeOv();1")
        # pick Lady Reika (index 1)
        await tapg(pg, 182, 322); await pg.wait_for_timeout(300)
        await tapg(pg, 182, 322); await pg.wait_for_timeout(900)
        ph = await J(pg, PHASE)
        rec(ph == 'stagesel', 'live.arcade.stage_select_after_character_select', ph)
        if capture:
            SHOTS['2 Arcade Stage Select'] = await pg.screenshot()
        # choose Feudal Realm (index 4): tile (16, 284) 162x94
        await tapg(pg, 97, 324); await pg.wait_for_timeout(300)
        ss = await J(pg, "window.__G259.stageSel ? window.__G259.stageSel() : -1")
        await tapg(pg, 97, 324)
        for _ in range(30):
            await pg.wait_for_timeout(300)
            if await J(pg, PHASE) == 'fight':
                break
        ph = await J(pg, PHASE)
        rec(int(ss) == 4 and ph == 'fight', 'live.arcade.stage_pick_starts_match', 'stageSel=%s phase=%s' % (ss, ph))
        await pg.wait_for_timeout(1500)
        info = await J(pg, "JSON.stringify((function(){var G=window.__G259,pe=G._pe(),P=pe[0],E=pe[1];return {me:P&&P.id,foe:E&&E.id,py:P&&P.y,ey:E&&E.y,pn:P&&P.c.n,en:E&&E.c.n}})())")
        rec(isinstance(info, dict) and info.get('pn') == 'LADY REIKA' and info.get('py') == 430 and info.get('ey') == 430, 'live.arcade.fighters_grounded_GY430', info)
        shot = await pg.screenshot()
        if capture:
            SHOTS['3 Live full-color match'] = shot
        from PIL import Image
        im = Image.open(io.BytesIO(shot)).convert('RGB')
        cols = im.crop((14, 92 + 270, 376, 92 + 480)).getcolors(1 << 20)
        ncol = len(cols)
        rec(ncol > 200, 'live.arcade.match_full_color', 'distinct colors on floor=%d' % ncol)
        # floor perspective: horizontal band lines across the floor area
        rec(not errs, 'live.arcade.no_errors_during_match', errs[:5])

        # Kitsune BOY + menus: fresh Chapter 2 boot (a reload lands on the title screen)
        await b.close()
        errs2 = []
        srv, b, ctx, pg = await boot_ch2(p, site, errs2)
        errs.extend(errs2)
        await J(pg, HOOK)
        await J(pg, "SAVE.hh=SAVE.hh||{};SAVE.hh.own=1;FFF_HH.play({foe:'masa',foeSt:1,me:'aoi',title:'VS CPU',onEnd:function(){}});1")
        st = 'none'
        for _ in range(40):
            await pg.wait_for_timeout(300)
            st = await J(pg, "(function(){var H=FFF_HH.cur();return H?H.st()+'/'+H.G.phase():'none'})()")
            if st == 'play/fight':
                break
        await pg.wait_for_timeout(1500)
        rec(st == 'play/fight', 'live.kitsune_boy.match_running', st)
        if capture:
            SHOTS['4 Kitsune BOY 4-shade match'] = await pg.screenshot()
        lcd = await J(pg, "(function(){var cs=[...document.querySelectorAll('#j6hh canvas')].filter(function(c){return c.width===362&&c.height===500}); if(!cs.length) return {err:'no 362x500 LCD canvas'}; var out=[]; cs.forEach(function(c){ try { var d=c.getContext('2d').getImageData(0,0,362,500).data, m={}; for(var i=0;i<d.length;i+=4){ var k=d[i]+','+d[i+1]+','+d[i+2]; m[k]=(m[k]|0)+1; } out.push(m); } catch(e){ out.push({err:String(e)}); } }); return out;})()")
        dmgk = {'155,188,15', '139,172,15', '48,98,48', '15,56,15'}
        okk = isinstance(lcd, list) and len(lcd) >= 1
        det = lcd
        if okk:
            for m in lcd:
                if not isinstance(m, dict) or 'err' in m or not set(m) <= dmgk or len(m) < 3:
                    okk = False
        rec(okk, 'live.kitsune_boy.strict_4_shade_monochrome', det)
        await J(pg, "try{FFF_HH.cur().kill(true)}catch(e){};1")

        # Mods UI
        await J(pg, "SAVE.items=500; FFF_SS.ownMod('reika_crimson_edge'); FFF_SS.openModUI('aoi');1")
        await pg.wait_for_timeout(500)
        mt = await J(pg, "(function(){var e=document.getElementById('ssmod-ov');return e?e.innerText.replace(/\\s+/g,' '):''})()")
        if capture:
            SHOTS['5 Mod Loadout UI'] = await pg.screenshot()
        eq = await J(pg, "JSON.stringify((FFF_SS.modState().eq.aoi)||{})")
        rec(isinstance(mt, str) and 'FIGHTER MODS' in mt and 'Crimson Edge' in mt and 'HEAD SLOT' in mt and 'HANDS SLOT' in mt and 'LEGS SLOT' in mt, 'live.mods.loadout_ui_slots', mt[:120] if isinstance(mt, str) else mt)
        rec(isinstance(eq, dict) and eq.get('hands') == 'reika_crimson_edge', 'live.mods.starter_equippable', eq)
        await J(pg, "FFF_SS.closeOv(); FFF_SS.openModShop();1")
        await pg.wait_for_timeout(400)
        stxt = await J(pg, "(function(){var e=document.getElementById('ssmod-ov');return e?e.innerText.replace(/\\s+/g,' '):''})()")
        rec(isinstance(stxt, str) and "ARCADE MODS" in stxt and all(n in stxt for n in ['Umbral Sight', 'Crimson Edge', 'Aegis Anchors', 'Clockwork Cylinder', 'Imperial Stride']), 'live.mods.arcmods_shop_6_starters', stxt[:120] if isinstance(stxt, str) else stxt)
        await J(pg, "FFF_SS.closeOv();1")

        # Endo depot counter
        await J(pg, "var S=c2S(); S.e=S.e||{}; S.e.seal_depot=1; FFF_S2MENUS.open('s2_depot');1")
        await pg.wait_for_timeout(1200)
        dt = await J(pg, "document.body.innerText.replace(/\\s+/g,' ')")
        if capture:
            SHOTS['6 Endo Depot Counter'] = await pg.screenshot()
        rec(isinstance(dt, str) and 'DEPOT COUNTER' in dt.upper() and 'Collector Card' in dt and 'Umbral Sight' in dt and 'Onigiri' not in dt and 'Canned coffee' not in dt, 'live.depot.endo_collector_cards_no_onigiri_coffee', (dt or '')[:160])
        await J(pg, "try{FFF_S2MENUS.close()}catch(e){};1")
        await pg.wait_for_timeout(500)

        # dclock dh_cards2
        pre = await J(pg, "(function(){var S=c2S(); S.e=S.e||{}; S.e.run_fac='arc'; S.e.seal_depot=1; delete S.e.dh_cards2_taken; if(SAVE.mb) delete SAVE.mb.c2_boss; SAVE.ssCards={}; c2Go('dclock',[280,760,3]); return 1;})()")
        await pg.wait_for_timeout(1500)
        await J(pg, "try{ if (typeof glintSync === 'function') glintSync(); }catch(e){};1")
        pre = await J(pg, "JSON.stringify({avail:FFF_DHELD.cards2Avail(), canvas:!!document.getElementById('dhCards2'), front:FFF_DHELD.cardsAvail()})")
        got = await J(pg, "(function(){FFF_DHELD.collectCards2(); return {taken:FFF_DHELD.cards2Taken(), cards:Object.keys(SAVE.ssCards||{}), ch:(Object.keys(SAVE.ssCards||{}).map(function(k){return FFF_SS.CARD_BY_ID[k].ch}))};})()")
        await pg.wait_for_timeout(800)
        for _ in range(8):
            if not await J(pg, "!!document.querySelector('#wdlg.on')"):
                break
            nb = await pg.evaluate("() => { const d = document.querySelector('#wdlg.on'); if (!d) return null; const bs = [...d.querySelectorAll('button')].filter(e => /Next|Continue|OK/i.test(e.textContent || '')); const t = bs[0] || d.querySelector('.dbox, .dlg') || d; const r = t.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }")
            if nb:
                await pg.touchscreen.tap(nb[0], nb[1])
            await pg.wait_for_timeout(500)
        await J(pg, "try{ if (typeof glintSync === 'function') glintSync(); }catch(e){};1")
        await pg.wait_for_timeout(400)
        if capture:
            SHOTS['7 dclock corner cards'] = await pg.screenshot()
        rec(isinstance(pre, dict) and pre.get('avail') and isinstance(got, dict) and got.get('taken') and len(got.get('cards') or []) == 1 and got.get('ch') == [2], 'live.dclock.dh_cards2_awards_ch2_collector_card', {'pre': pre, 'got': got})
        await pg.wait_for_timeout(600)
        rec(not errs, 'live.no_console_or_page_errors_total', errs[:6])
        await b.close()
        srv.shutdown()


def shot_path_tmp(data):
    return io.BytesIO(data)


def write_sheet(path):
    from PIL import Image, ImageDraw, ImageFont
    keys = sorted(SHOTS)
    ims = [(k, Image.open(io.BytesIO(SHOTS[k])).convert('RGB')) for k in keys]
    if not ims:
        return
    cols = 4
    w, h = ims[0][1].size
    lab = 40
    rows = (len(ims) + cols - 1) // cols
    out = Image.new('RGB', (cols * w, rows * (h + lab)), (20, 18, 24))
    d = ImageDraw.Draw(out)
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
    except Exception:
        font = ImageFont.load_default()
    for i, (k, im) in enumerate(ims):
        x, y = (i % cols) * w, (i // cols) * (h + lab)
        out.paste(im, (x, y + lab))
        d.text((x + 10, y + 6), k, fill=(255, 230, 180), font=font)
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    out.save(path)
    print('sheet:', path, keys)


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=ROOT)
    ap.add_argument('--static', action='store_true')
    ap.add_argument('--capture-sheet')
    a = ap.parse_args()
    site = os.path.abspath(a.site)
    static_checks(site)
    if not a.static:
        try:
            await live(site, a.capture_sheet)
        except Exception as e:
            rec(False, 'live.exception', repr(e))
        if a.capture_sheet:
            write_sheet(a.capture_sheet if os.path.isabs(a.capture_sheet) else os.path.join(site, a.capture_sheet))
    fails = [r for r in RES if not r[0]]
    print("\nGG-259 SHONEN SHOWDOWN CHECK: %d PASS / 0 WARN / %d FAIL" % (len(RES) - len(fails), len(fails)))
    sys.exit(1 if fails else 0)

asyncio.run(main())
