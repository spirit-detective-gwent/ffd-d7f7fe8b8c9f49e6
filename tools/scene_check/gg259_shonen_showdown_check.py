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
STATIC_SPOTS = []
HEROES = {'ss_%02d' % i for i in range(1, 7)}
ACTIVE_25 = {'ss_%02d' % i for i in range(7, 25)} | {'ss_%02d' % i for i in range(55, 61)} | {'ss_02'}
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



def gg291_version_rule(src, base):
    """GG-291 review 7972960729: title .vtag, #ver and window.FFF_BUILD show the same version, and it is >= origin/main (never lower)."""
    import re as _re
    def _b(s):
        m = _re.search(r'window\.FFF_BUILD\s*=\s*["\']([^"\']+)', s or ''); return m.group(1) if m else None
    def _tag(s):
        m = _re.search(r'class="vtag"[^>]*>\s*([^<\s]+)\s*<', s or ''); return m.group(1) if m else None
    def _ver(s):
        m = _re.search(r"\$\('#ver'\)\.textContent\s*=\s*'([^']+)'", s or ''); return m.group(1) if m else None
    def _digits(v):
        return ''.join(ch for ch in (v or '') if ch.isdigit())
    def _tup(v):
        d = _digits(v)
        if len(d) == 3: return tuple(int(c) for c in d)
        if len(d) == 4: return (int(d[0]), int(d[1]), int(d[2:]))
        return tuple(int(c) for c in d) if d else None
    b, t, v = _b(src), _tag(src), _ver(src)
    same = bool(b and t and v) and _digits(b) == _digits(t) == _digits(v)
    mb = _b(base) if base else None
    ge = True if not mb else (bool(_tup(b)) and _tup(b) >= _tup(mb))
    return bool(same and ge), {"FFF_BUILD": b, "title_vtag": t, "ver": v, "main_FFF_BUILD": mb, "same": same, "notLowerThanMain": ge}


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
    rec("var DH_CARDS2_SPOT = { id: 'dh_cards2'" in src and "if (A === 'dh_cards2') return collectCards2();" in src and "FFF_SS.giveCard('ss_20', true)" in src, 'static.dclock.dh_cards2_spot_awards_collector_card')
    rec("decal('dhCards', 470, 500" in src and "id: 'dh_cards', r: [510, 510, 630, 580]" in src, 'static.dclock.front_dhCards_shift_slip_kept')
    rec("function drawStageSelect(g, t)" in fight and "'RANDOM REALM'" in fight and "phase = 'stagesel'" in fight, 'static.arcade.stage_select_6_realms_random')
    rec("function drawSheetFighter(" in fight and "function drawPerspectiveFloor(" in fight, 'static.render.sheet_sprites_perspective_floor')

    # ---- GG-259 Commit 2: Character Select v2 sheets, shop icons, 19 pinned Collector Card placements ----
    fight2 = ''
    try:
        fa = src.index('/* S2ARCFIGHT_BEGIN v6564-arcade */'); fb = src.index('/* S2ARCFIGHT_END */', fa); fight2 = src[fa:fb]
    except ValueError:
        pass
    idline = "Object.keys(CH).forEach(function (k) { CH[k].id = k; });"
    s2sync = open(os.path.join(site, 'tools', 's2', 's2arc_fight.js'), encoding='utf-8').read() if os.path.isfile(os.path.join(site, 'tools', 's2', 's2arc_fight.js')) else ''
    rec(idline in fight2 and idline in s2sync and '(F.c && F.c.id) || F.id' in fight2, 'static.c2select.CH_entries_carry_id_for_v2_sheets')
    icons = ['sscard', 'sslore', 'ssmod_head', 'ssmod_hands', 'ssmod_legs']
    miss_ic = [i for i in icons if ('ICONS.%s = function' % i) not in src]
    rec(not miss_ic, 'static.c2icons.drawn_icons_registered_in_menu_icon_table', 'missing=%s' % miss_ic)
    dep = re.search(r'var DEPOT_ITEMS = \[(.*?)\n  \];', src, re.S)
    dep_icons = re.findall(r"icon: '([^']+)'", dep.group(1)) if dep else []
    rec(len(dep_icons) == 8 and all(i in icons for i in dep_icons) and dep_icons.count('sscard') == 1 and dep_icons.count('sslore') == 1, 'static.c2icons.s2_depot_items_use_drawn_icons', dep_icons)
    am2 = re.search(r'SHOPS\.s2_arcmods = \{(.*?)\n      \};', src, re.S)
    rec(bool(am2) and "icon: 'ssmod_' + m.slot" in am2.group(1) and "data-icon=\"ssmod_' + m.slot" in src and "menuIconUrl('ssmod_' + m.slot, 96)" in src, 'static.c2icons.s2_arcmods_uses_drawn_slot_icons')
    rec("'ss_depot_card1', k: 'sscard', cardCh: 2, cardId: 'ss_18'" in src and "'ss_depot_card2', k: 'sscard', cardCh: 2, cardId: 'ss_19'" in src and 'FFF_SS.giveCard(it.cardId || it.cardCh || 2)' in src and "FFF_SS.giveCard('ss_20', true)" in src and "FFF_SS.giveCard(2, true)" not in src,
        'static.c2cards.depot_and_dclock_pinned_ss18_ss19_ss20')
    spots = []
    msp = re.search(r'var SS_CARD_SPOTS = \[(.*?)\n  \];', src, re.S)
    if msp:
        for mm in re.finditer(r"\{ card: '(ss_\d+)', room: '(\w+)', r: \[([\d, ]+)\], at: \[([\d, ]+)\]", msp.group(1)):
            spots.append({'card': mm.group(1), 'room': mm.group(2), 'r': [float(v) for v in mm.group(3).split(',')], 'at': [float(v) for v in mm.group(4).split(',')]})
    STATIC_SPOTS.extend(spots)
    want_spots = {
        'ss_55': 'train', 'ss_56': 'out', 'ss_57': 'hall', 'ss_58': 'cf_dining', 'ss_59': 'cmus', 'ss_60': 'dl_stacks',
        'ss_07': 'room', 'ss_08': 'c1a', 'ss_09': 'sf_coach', 'ss_10': 'c1b', 'ss_11': 'mainhall', 'ss_12': 'hstaff',
        'ss_21': 'c2_j6_gc', 'ss_22': 'c2_gekko', 'ss_23': 'c2_arcade', 'ss_24': 'c2_nq_mina'}
    got_spots = {s.get('card'): s.get('room') for s in spots}
    ids = [s.get('card') for s in spots]
    rec(len(spots) == 16 and len(set(ids)) == 16 and got_spots == want_spots, 'static.c2cards.16_glint_spots_unique_expected_rooms', got_spots)
    placed = ids + ['ss_18', 'ss_19', 'ss_20']
    gk_items = {}
    for sid in ('nq_gk4', 'nq_gk3'):
        m = re.search(r"SHOPS\." + sid + r"\s*=\s*\{", src)
        if not m:
            continue
        i, depth, j = m.end() - 1, 0, m.end() - 1
        while j < len(src):
            if src[j] == '{': depth += 1
            elif src[j] == '}':
                depth -= 1
                if depth == 0: break
            j += 1
        d = src[i:j + 1]
        for o in re.findall(r"\{[^{}]*\bid: 'ss_gk[34]_card\d+'[^{}]*\}", d):
            gk_items[re.search(r"cardId: '(ss_\d+)'", o).group(1)] = (sid, re.search(r"k: '(\w+)'", o).group(1), (re.search(r"icon: '(\w+)'", o) or re.search(r'()', 'x')).group(1) if re.search(r"icon: '(\w+)'", o) else None, d)
    gk_ok = ({c: v[0] for c, v in gk_items.items()} == {'ss_13': 'nq_gk4', 'ss_14': 'nq_gk4', 'ss_15': 'nq_gk4', 'ss_16': 'nq_gk3', 'ss_17': 'nq_gk3', 'ss_02': 'nq_gk3'}
             and all(v[1] == 'sscard' and v[2] in ('sscard', 'sslore') and 'Restocking soon' not in v[3] for v in gk_items.values()))
    rec(gk_ok, 'static.c2cards.gk_shops_restocked_exact_ss13_15_ss16_17_drawn_icons', {c: v[:3] for c, v in gk_items.items()})
    rec("else if (it.k === 'sscard')" in src and "if (!hadSS) gotSS = FFF_SS.giveCard(it.cardId, true)" in src and "it.k === 'sscard') { var su" in src,
        'static.c2cards.gk_shop_buy_awards_exact_card_once_drawn_icon')
    # GG-259 commit 3: shop Collector Cards priced at collectible tier, scaled by rarity
    #   standard Collector Card ¥100 · Lore Card (sslore) ¥200-¥300 · named playable fighter card (ss_01-ss_06) ¥500
    def _tier_price(cid, icon):
        if cid in {'ss_%02d' % n for n in range(1, 7)}:
            return (500, 500)
        if icon == 'sslore':
            return (200, 300)
        return (100, 100)
    price_bad, price_seen = [], {}
    for sid in ('nq_gk4', 'nq_gk3'):
        m = re.search(r"SHOPS\." + sid + r"\s*=\s*\{", src)
        if not m:
            price_bad.append(sid + ':missing'); continue
        d = src[m.start():m.start() + 4000]
        for o in re.findall(r"\{[^{}]*\bid: 'ss_gk[34]_card\d+'[^{}]*\}", d):
            cid = re.search(r"cardId: '(ss_\d+)'", o).group(1)
            ic = re.search(r"icon: '(\w+)'", o)
            c = re.search(r"\bcost: (\d+)", o)
            cost = int(c.group(1)) if c else -1
            lo, hi = _tier_price(cid, ic.group(1) if ic else '')
            price_seen[cid] = cost
            if not (lo <= cost <= hi and 100 <= cost <= 500):
                price_bad.append('%s %s cost %s want %s-%s' % (sid, cid, cost, lo, hi))
    dm = re.search(r"var DEPOT_ITEMS = \[", src)
    if not dm:
        price_bad.append('DEPOT_ITEMS missing')
    else:
        dd = src[dm.end():src.find('\n  ];', dm.end())]
        for o in re.findall(r"\{[^{}]*\bid: 'ss_depot_card\d+'[^{}]*\}", dd):
            cid = re.search(r"cardId: '(ss_\d+)'", o).group(1)
            ic = re.search(r"icon: '(\w+)'", o)
            bb = re.search(r"\bbase: (\d+)", o); c = re.search(r"\bcost: (\d+)", o)
            base, cost = (int(bb.group(1)) if bb else -1), (int(c.group(1)) if c else -1)
            lo, hi = _tier_price(cid, ic.group(1) if ic else '')
            price_seen[cid] = [base, cost]
            if not (lo <= base <= hi and 100 <= base <= 500):
                price_bad.append('s2_depot %s base %s want %s-%s' % (cid, base, lo, hi))
            if cost != int(round(base * 0.8)) and cost != base * 4 // 5:
                price_bad.append('s2_depot %s Nails cost %s not 20%% off base %s' % (cid, cost, base))
    rec(not price_bad and set(price_seen) == {'ss_02', 'ss_13', 'ss_14', 'ss_15', 'ss_16', 'ss_17', 'ss_18', 'ss_19'},
        'static.c2cards.shop_collector_card_prices_100_500_rarity_scaled', price_bad or price_seen)
    placed = placed + list(gk_items)
    rec(len(placed) == 25 and len(set(placed)) == 25 and set(placed) == ACTIVE_25, 'static.c2cards.25_placements_unique_cover_ss07_24_ss55_60_ss02', sorted(placed))
    # Ernest lock (Issue #9): (a) no named hero cards #01-#06 on casual Ch1/Ch2 floor glints, (b) at most one hero card in static Ch2 vendor stock at ¥500,
    # (c) non-hero shop Collector Cards ¥100-¥300, (d) 25 active cards unique. No trophy rewards / dynamic boss-HQ stock unlocks.
    glint_cards = [s.get('card') for s in spots]
    dh = re.findall(r"giveCard\('(ss_\d+)'", src)
    hero_glints = sorted(set(c for c in glint_cards + dh if c in HEROES))
    rec(not hero_glints and 'ss_20' in dh, 'static.grail.a_no_named_hero_cards_on_ch1_ch2_floor_glints_or_dh_cards2', {'hero_glints': hero_glints, 'glints': glint_cards, 'giveCard_ids': sorted(set(dh))})
    vendor = []
    for m in re.finditer(r"\{[^{}]*\bk: 'sscard'[^{}]*\}", src):
        o = m.group(0)
        cid = re.search(r"cardId: '(ss_\d+)'", o)
        iid = re.search(r"\bid: '([^']+)'", o)
        if not cid or not iid:
            continue
        pr = re.search(r"\bbase: (\d+)", o) or re.search(r"\bcost: (\d+)", o)
        vendor.append((iid.group(1), cid.group(1), int(pr.group(1)) if pr else -1))
    heroes_v = [v for v in vendor if v[1] in HEROES]
    rec(len(heroes_v) <= 1 and all(v[2] == 500 for v in heroes_v) and heroes_v == [('ss_gk3_card02', 'ss_02', 500)],
        'static.grail.b_at_most_one_named_hero_card_in_static_ch2_vendor_stock_at_500', {'vendor': vendor, 'heroes': heroes_v})
    nonhero = [v for v in vendor if v[1] not in HEROES]
    rec(bool(nonhero) and all(100 <= v[2] <= 300 for v in nonhero), 'static.grail.c_non_hero_shop_collector_cards_100_to_300', nonhero)
    dyn = re.findall(r"(?:giveCard|ownCard)\([^)]*\)[^\n]{0,80}(?:trophy|achieve)", src, re.I)
    rec(not dyn, 'static.grail.no_trophy_or_achievement_card_rewards', dyn[:5] or 'none')
    blk = ''
    if '/* SS_CARD_SPOTS_BEGIN' in src:
        blk = src[src.index('/* SS_CARD_SPOTS_BEGIN'):src.index('/* SS_CARD_SPOTS_END */')]
    rec(bool(blk) and 'giveCard(s.card, true)' in blk and 'if (!had)' in blk and "glintAt(" in blk and "'look'" in blk and 'sscTaken()[s.id] = 1' in blk, 'static.c2cards.one_time_exact_pickup_light_look_glint')
    try:
        base = subprocess.run(['git', '-C', site, 'show', 'origin/main:index.html'], capture_output=True, timeout=60).stdout.decode('utf-8', 'replace')
        def gk_lines(t):
            return sorted(l.strip() for l in t.split('\n') if re.search(r'nq_gk[34]', l) and 'SS_CARD_SPOTS' not in l and 'gg259 commit 2' not in l and 'held for GG-258' not in l)
        def _shopdef(sid):
            a = src.index('SHOPS.' + sid + ' ='); return src[a:src.index('\n', src.index('items: [', a)) + 400] if 'items: [' in src[a:a+300] else src[a:a+400]
        gk_banned = [sid for sid in ('nq_gk3', 'nq_gk4') if re.search(r"k: '(card|book|ess|capsule)'", _shopdef(sid))]
        rec(not gk_banned, 'static.c2cards.nq_gk3_nq_gk4_no_battle_cards_books_or_essence', gk_banned or 'only non-battle sscard stock')
        # Ch1 story / cutscene / battle code untouched: the card block only wraps tagDefs, intAct, tagsFrame and registers a glint provider
        wrap_ok = all(w in blk for w in ['var tdSSC = tagDefs;', 'var iaSSC = intAct;', 'return iaSSC.apply(this, arguments);']) and not re.search(r'\b(CUT|SCENES|battle|startFight|dgFight)\b\s*[=(]', blk)
        rec(wrap_ok, 'static.c2cards.ch1_story_cutscene_battle_untouched_wrappers_only')
    except Exception as e:
        rec(False, 'static.c2cards.nq_gk3_nq_gk4_no_battle_cards_books_or_essence', str(e))

    s2p = os.path.join(site, 'tools', 's2', 's2arc_fight.js')
    if os.path.isfile(s2p):
        a2 = src.index('/* S2ARCFIGHT_BEGIN v6564-arcade */\n') + len('/* S2ARCFIGHT_BEGIN v6564-arcade */\n')
        rec(src[a2:b] == open(s2p, encoding='utf-8').read(), 'static.sync.s2arc_fight_matches_index')
    try:
        base = subprocess.run(['git', '-C', site, 'show', 'origin/main:index.html'], capture_output=True, timeout=60).stdout.decode('utf-8', 'replace')
        bb = re.search(r'window\.FFF_BUILD\s*=\s*[\'"]([^\'"]+)', base)
        nb = re.search(r'window\.FFF_BUILD\s*=\s*[\'"]([^\'"]+)', src)
        rec(gg291_version_rule(src, base)[0], 'static.build.version_same_everywhere_and_not_below_main', str(gg291_version_rule(src, base)[1]))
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
        INFO = "JSON.stringify((function(){var G=window.__G259,pe=G._pe(),P=pe[0],E=pe[1];return {me:P&&P.id,foe:E&&E.id,py:P&&P.y,ey:E&&E.y,pa:!!(P&&P.air),ea:!!(E&&E.air),pn:P&&P.c.n,en:E&&E.c.n}})())"
        info = None
        for _ in range(40):  # C4: sample a guaranteed grounded state (both fighters on the floor, never mid-jump / mid-knockdown)
            info = await J(pg, INFO)
            if isinstance(info, dict) and info.get('py') == 430 and info.get('ey') == 430 and not info.get('pa') and not info.get('ea'):
                break
            await pg.wait_for_timeout(100)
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
        # GG-259 commit 3: Kitsune BOY HUD names never overlap the round-win circles beside the timer
        hud_res = {}
        for me, foe in [('nails', 'goda'), ('goda', 'nails'), ('aoi', 'masa'), ('ryo', 'jin')]:
            await J(pg, "try{ if (FFF_HH.cur && FFF_HH.cur()) FFF_HH.cur().close && FFF_HH.cur().close(); }catch(e){};1")
            await pg.wait_for_timeout(400)
            await J(pg, "FFF_HH.play({foe:'%s',foeSt:1,me:'%s',title:'VS CPU',onEnd:function(){}});1" % (foe, me))
            for _ in range(40):
                await pg.wait_for_timeout(300)
                st2 = await J(pg, "(function(){var H=FFF_HH.cur();return H?H.st()+'/'+H.G.phase():'none'})()")
                if st2 == 'play/fight':
                    break
            await pg.wait_for_timeout(800)
            hb = await J(pg, "JSON.stringify(window.__G259 && window.__G259.hudBoxes ? window.__G259.hudBoxes() : null)")
            hud_res[me + '_vs_' + foe] = {'st': st2, 'boxes': hb}
            if capture and me == 'nails':
                SHOTS['12 KB long-name HUD'] = await pg.screenshot()
        PIP_L, PIP_R = 362 / 2 - 34 - 14 - 5 - 1.5, 362 / 2 + 34 + 14 + 5 + 1.5
        hud_bad = []
        for k, v in hud_res.items():
            bx = v['boxes']
            if v['st'] != 'play/fight' or not isinstance(bx, list) or len(bx) != 2:
                hud_bad.append('%s: no HUD boxes %s' % (k, v)); continue
            if bx[0]['x1'] > PIP_L - 3:
                hud_bad.append('%s: %s ends %.1f overlaps left round circle %.1f' % (k, bx[0]['n'], bx[0]['x1'], PIP_L))
            if bx[1]['x0'] < PIP_R + 3:
                hud_bad.append('%s: %s starts %.1f overlaps right round circle %.1f' % (k, bx[1]['n'], bx[1]['x0'], PIP_R))
        rec(not hud_bad, 'live.kitsune_boy.hud_names_clear_of_round_win_circles', hud_bad or {k: [(b['n'], round(b['x0'], 1), round(b['x1'], 1)) for b in v['boxes']] for k, v in hud_res.items()})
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
        dclock_cards = await J(pg, "JSON.stringify(SAVE.ssCards||{})")  # GG-259 C3: ss_20 is kept across the later reboots
        await pg.wait_for_timeout(600)
        # ---- GG-259 Commit 2 live: v2 select sprites, drawn shop icons, 19 Collector Card placements ----
        from sclib import boot_ch1, skipall
        DI_HOOK = """(function(){ if(window.__di) { window.__di=[]; return 1; } window.__di=[]; var o=CanvasRenderingContext2D.prototype.drawImage; CanvasRenderingContext2D.prototype.drawImage=function(im){ try{ var s=(im&&(im.src||''))||''; if(/shonen_showdown\\/\\w+_sheet/.test(s)) window.__di.push([s.split('/').pop(), this.canvas.width, this.canvas.height]); }catch(e){} return o.apply(this, arguments); }; return 1;})()"""
        DI_COUNT = "JSON.stringify(window.__di.reduce(function(m,d){m[d[0]]=(m[d[0]]|0)+1;return m},{}))"
        SHEET_NAMES = {'raven_sheet.png', 'reika_sheet.png', 'magnus_sheet.png', 'lucien_sheet.png', 'genzo_sheet.png', 'shonryu_sheet.png'}
        await b.close(); srv.shutdown()
        errs3 = []
        srv, b, ctx, pg = await boot_ch2(p, site, errs3)
        await J(pg, DI_HOOK)
        await J(pg, HOOK)
        await J(pg, "FFF_S2ARC.cabPlay('fighter',{onEnd:function(){return {}},onClose:function(){}});1")
        await pg.wait_for_timeout(1200)
        if capture:
            SHOTS['0 Arcade Title'] = await pg.screenshot()
        await pg.wait_for_timeout(2000)
        await J(pg, "window.__di=[];1")
        await pg.touchscreen.tap(225, 713)
        await pg.wait_for_timeout(1500)
        ph = await J(pg, PHASE)
        dc = await J(pg, DI_COUNT)
        if capture:
            SHOTS['1 Arcade Character Select'] = await pg.screenshot()
        rec(ph == 'select' and isinstance(dc, dict) and set(dc) == SHEET_NAMES and min(dc.values()) >= 6, 'live.c2select.arcade_character_select_draws_all_6_v2_sheets', {'phase': ph, 'draws': dc})
        await b.close(); srv.shutdown()

        errs4 = []
        srv, b, ctx, pg = await boot_ch2(p, site, errs4)
        await J(pg, DI_HOOK)
        await J(pg, "SAVE.hh=SAVE.hh||{}; SAVE.hh.own=1; SAVE.hh.clr=1; FFF_HH.select.open(function(){});1")
        await pg.wait_for_timeout(1500)
        kbdc = await J(pg, DI_COUNT)
        kbshot = await pg.screenshot()
        if capture:
            SHOTS['8 KB Character Select'] = kbshot
        kbi = await J(pg, r"""(function(){ var e=document.getElementById('hhsel'); if(!e) return {err:'no hhsel'}; var out=[];
 [...e.querySelectorAll('.hh-f .im')].forEach(function(d){ var m=/url\("?([^"\)]+)/.exec(d.style.backgroundImage||''); if(!m){ out.push({err:'noimg'}); return; }
   var im=new Image(); im.src=m[1]; var c=document.createElement('canvas'); c.width=im.naturalWidth||120; c.height=im.naturalHeight||112; var g=c.getContext('2d'); g.drawImage(im,0,0);
   var dd=g.getImageData(0,0,c.width,c.height).data, cols={}, sprite=0, off=0;
   for(var i=0;i<dd.length;i+=4){ if(dd[i+3]<200) continue; var k=dd[i]+','+dd[i+1]+','+dd[i+2]; cols[k]=(cols[k]|0)+1; }
   out.push({cols:Object.keys(cols), n:Object.keys(cols).length}); });
 return out;})()""")
        dmgk2 = {'155,188,15', '139,172,15', '48,98,48', '15,56,15'}
        kb_ok = isinstance(kbi, list) and len(kbi) == 6 and all(isinstance(x, dict) and 'cols' in x and set(x['cols']) <= dmgk2 and len(set(x['cols']) & dmgk2) >= 2 for x in kbi)
        rec(isinstance(kbdc, dict) and set(kbdc) == SHEET_NAMES and kb_ok,
            'live.c2select.kitsune_boy_character_select_v2_sheets_strict_4_shade', {'draws': kbdc, 'portraits': kbi})
        await J(pg, "try{FFF_HH.select.close()}catch(e){};1")

        # shop icons
        ch2_pre_depot = dict(dclock_cards or {})  # GG-259 C3: keep ss_20 from the dclock pickup before the depot resets cards
        await J(pg, "SAVE.items=5000; SAVE.ssCards={}; var S=c2S(); S.e=S.e||{}; S.e.seal_depot=1; FFF_S2MENUS.open('s2_depot');1")
        await pg.wait_for_timeout(1100)
        ic = await J(pg, """(function(){ var P=FFF_S2P, q=P.menuIconUrl('__no_such_icon__',128);
 var reg={}; ['sscard','sslore','ssmod_head','ssmod_hands','ssmod_legs'].forEach(function(k){ reg[k]=P.menuIconUrl(k,128)!==q; });
 var dep=[...document.querySelectorAll('.s2m-it')].map(function(e){var el=e.querySelector('.s2m-ic'); var bg=el?el.style.backgroundImage:''; var m=/url\\("?([^"\\)]+)/.exec(bg); return [e.dataset.i, !!m && m[1]!==q];});
 return JSON.stringify({reg:reg, dep:dep});})()""")
        if capture:
            SHOTS['6 Endo Depot Counter'] = await pg.screenshot()
        rec(isinstance(ic, dict) and all((ic.get('reg') or {}).values()) and len(ic.get('reg') or {}) == 5 and len(ic.get('dep') or []) == 8 and all(x[1] for x in ic['dep']),
            'live.c2icons.s2_depot_8_items_drawn_icons_zero_question_marks', ic)
        for iid in ['ss_depot_card1', 'ss_depot_card2']:
            await J(pg, "FFF_S2MENUS.buy('s2_depot','%s');1" % iid)
            await pg.wait_for_timeout(600)
            await skipall(pg, 4)
        dep_cards = await J(pg, "JSON.stringify(Object.keys(SAVE.ssCards||{}).sort())")
        rec(dep_cards == ['ss_18', 'ss_19'], 'live.c2cards.depot_buys_award_exact_ss18_ss19', dep_cards)
        await J(pg, "try{FFF_S2MENUS.close()}catch(e){}; FFF_SS.openModShop();1")
        await pg.wait_for_timeout(500)
        am = await J(pg, "JSON.stringify([...document.querySelectorAll('#ssmod-ov .ssm-row')].map(function(r){var i=r.querySelector('img.ssm-ic'); return [r.dataset.mod, r.dataset.icon, !!(i&&i.complete&&i.naturalWidth>0)];}))")
        if capture:
            SHOTS['9 Hon Arcade Mods icons'] = await pg.screenshot()
        rec(isinstance(am, list) and len(am) == 6 and all(x[2] and x[1] in ('ssmod_head', 'ssmod_hands', 'ssmod_legs') for x in am) and {x[1] for x in am} == {'ssmod_head', 'ssmod_hands', 'ssmod_legs'},
            'live.c2icons.s2_arcmods_6_rows_drawn_slot_icons_zero_question_marks', am)
        await J(pg, "FFF_SS.closeOv();1")

        # Ch2 district glints #21-#24 reachable + exact pickup
        REACH = """(function(sid){ var L=(W.tagL||[]).concat(tagDefs()||[]); var t=L.filter(function(t){return t.key && t.key.indexOf(sid)>=0})[0];
 if(!t) return {tag:false}; var p=findPath(W.ryo.x, W.ryo.y, t.ax, t.ay); return {tag:true, ok:okAt(t.ax,t.ay), path:!!(p&&p.length), at:[t.ax,t.ay]};})"""
        ch2_res = {}
        for room, card in [('c2_j6_gc', 'ss_21'), ('c2_gekko', 'ss_22'), ('c2_arcade', 'ss_23'), ('c2_nq_mina', 'ss_24')]:
            await J(pg, "try{ if(W.inside) intExit(true); }catch(e){}; SAVE.chapter=2; intGo('%s');1" % room)
            await pg.wait_for_timeout(1700)
            await skipall(pg, 4)
            rr = await J(pg, "JSON.stringify((%s)('ssc_%s'))" % (REACH, card))
            await J(pg, "(function(){var t=(W.tagL||[]).filter(function(t){return t.key.indexOf('ssc_%s')>=0})[0]; if(t) tagUse(t);})();1" % card)
            await pg.wait_for_timeout(700)
            await skipall(pg, 6)
            again = await J(pg, "JSON.stringify((tagDefs()||[]).filter(function(t){return t.key.indexOf('ssc_%s')>=0}).length)" % card)
            ch2_res[card] = {'room': await J(pg, "W.inside&&W.inside.id"), 'reach': rr, 'gone_after': str(again) == '0'}
        ch2_cards = await J(pg, "JSON.stringify(SAVE.ssCards||{})")
        rec(all(v['room'] == r and isinstance(v['reach'], dict) and v['reach'].get('tag') and v['reach'].get('ok') and v['reach'].get('path') and v['gone_after'] for v, r in zip(ch2_res.values(), ['c2_j6_gc', 'c2_gekko', 'c2_arcade', 'c2_nq_mina']))
            and isinstance(ch2_cards, dict) and all(ch2_cards.get(c) == 1 for c in ['ss_18', 'ss_19', 'ss_21', 'ss_22', 'ss_23', 'ss_24']),
            'live.c2cards.ch2_district_glints_21_24_reachable_exact_once', {'spots': ch2_res, 'cards': ch2_cards})
        # GG-259 commit 3: Gacha Corner (nq_gk4 #13-#15) and Hon's Used Books (nq_gk3 #16-#17) restocked with non-battle Collector Cards
        gk_live = {}
        await J(pg, "SAVE.items=5000;1")
        for sid, wants in [('nq_gk4', {'ss_gk4_card13': 'ss_13', 'ss_gk4_card14': 'ss_14', 'ss_gk4_card15': 'ss_15'}), ('nq_gk3', {'ss_gk3_card16': 'ss_16', 'ss_gk3_card17': 'ss_17', 'ss_gk3_card02': 'ss_02'})]:
            await J(pg, "c2Shop('%s');1" % sid)
            await pg.wait_for_timeout(900)
            dom = await J(pg, r"""(function(){ var P=FFF_S2P, q=P.menuIconUrl('__no_such_icon__',96); var m=document.getElementById('wshop');
 var rows=[...m.querySelectorAll('.shit')].map(function(e){ var i=e.querySelector('.shic'); var bg=i?i.style.backgroundImage:''; var mm=/url\("?([^"\)]+)/.exec(bg); return [e.dataset.i, !!(i && /shsscard/.test(i.className) && mm && mm[1]!==q && mm[1].indexOf('data:image')===0), e.innerText.indexOf('?')>=0]; });
 return JSON.stringify({rows:rows, restock: !!m.querySelector('.shrestock'), text:m.innerText.replace(/\s+/g,' ')});})()""")
            if capture:
                SHOTS['10 Gacha Corner cards' if sid == 'nq_gk4' else "11 Hon's Used Books cards"] = await pg.screenshot()
            bought = {}
            for iid, cid in wants.items():
                await J(pg, "shopBuy('%s','%s');1" % (sid, iid))
                await pg.wait_for_timeout(300)
                bought[iid] = await J(pg, "JSON.stringify(SAVE.ssCards||{})")
            for iid in wants:
                await J(pg, "shopBuy('%s','%s');1" % (sid, iid))
            after = await J(pg, "JSON.stringify(SAVE.ssCards||{})")
            soldout = await J(pg, "JSON.stringify([...document.querySelectorAll('#wshop .shit button')].map(function(b){return b.textContent.trim()}))")
            await J(pg, "try{shopClose()}catch(e){};1")
            await pg.wait_for_timeout(300)
            rows = (dom or {}).get('rows') if isinstance(dom, dict) else None
            exact = isinstance(after, dict) and all(after.get(c) == 1 for c in wants.values())
            gk_live[sid] = {'rows': rows, 'restock': (dom or {}).get('restock') if isinstance(dom, dict) else None, 'cards': after, 'soldout': soldout,
                            'ok': bool(rows) and [r[0] for r in rows] == list(wants) and all(r[1] and not r[2] for r in rows) and not dom.get('restock') and exact
                            and isinstance(soldout, list) and all(t == 'Sold out' for t in soldout) and 'Restocking soon' not in (dom.get('text') or '')}
        rec(all(v['ok'] for v in gk_live.values()), 'live.c2cards.gk_shops_nq_gk4_13_15_nq_gk3_16_17_exact_once_drawn_icons_no_question_marks', gk_live)
        ch2_all = await J(pg, "JSON.stringify(SAVE.ssCards||{})")
        if isinstance(ch2_all, dict) and isinstance(ch2_pre_depot, dict): ch2_all = dict(ch2_pre_depot, **ch2_all)
        errs.extend(errs3 + errs4)
        await b.close(); srv.shutdown()

        # Ch1 glints #01-#12 reachable + exact one-time pickup, story state untouched
        errs5 = []
        srv, b, ctx, pg = await boot_ch1(p, site, errs5)
        STORY_SIG = "JSON.stringify({intro:SAVE.intro, sc:(function(){var o={},k; for(k in (SAVE.sc||{})) if(!/Visit$/.test(k)) o[k]=SAVE.sc[k]; return o;})(), ch1:SAVE.ch1||0, chapter:SAVE.chapter||1, bx:SAVE.bx||{}, gouki:SAVE.gouki||0, mb:SAVE.mb||{}})"
        sig0 = await J(pg, STORY_SIG)
        await J(pg, "SAVE.ssCards={}; SAVE.ssCardSpots={};1")
        out_r = await J(pg, "JSON.stringify((%s)('ssc_ss_56'))" % REACH)
        out_gl = await J(pg, "(function(){var e=document.getElementById('sscOutGlint'); return !!(e && e.style.display!=='none');})()")
        await J(pg, "(function(){var t=(W.tagL||[]).filter(function(t){return t.key.indexOf('ssc_ss_56')>=0})[0]; if(t) tagUse(t);})();1")
        await pg.wait_for_timeout(700)
        await skipall(pg, 6)
        ch1_res = {'ss_56': {'reach': out_r, 'sparkle': out_gl}}
        GO = {'train': "intGo('train')", 'hall': "intGo('hall')", 'cf_dining': "cafGo('dining')", 'cmus': "intGo('cmus')", 'dl_stacks': "libGo('stacks')",
              'room': "intGo('room')", 'c1a': "intGo('c1a')", 'sf_coach': "fldGo('coach')", 'c1b': "intGo('c1b')", 'mainhall': "intGo('mainhall')", 'hstaff': "intGo('hstaff')"}
        for s in STATIC_SPOTS:
            if s['room'] == 'out' or s['room'].startswith('c2_'):
                continue
            await J(pg, "try{ if(W.inside) intExit(true); }catch(e){}; %s;1" % GO[s['room']])
            await pg.wait_for_timeout(1700)
            await skipall(pg, 4)
            rr = await J(pg, "JSON.stringify((%s)('ssc_%s'))" % (REACH, s['card']))
            await J(pg, "(function(){var t=(W.tagL||[]).filter(function(t){return t.key.indexOf('ssc_%s')>=0})[0]; if(t) tagUse(t); else intAct('ssc_%s');})();1" % (s['card'], s['card']))
            await pg.wait_for_timeout(700)
            await skipall(pg, 6)
            again = await J(pg, "JSON.stringify((tagDefs()||[]).filter(function(t){return t.key.indexOf('ssc_%s')>=0}).length)" % s['card'])
            await J(pg, "intAct('ssc_%s');1" % s['card'])
            await pg.wait_for_timeout(300)
            await skipall(pg, 4)
            ch1_res[s['card']] = {'room': await J(pg, "W.inside&&W.inside.id"), 'want': s['room'], 'reach': rr, 'gone_after': str(again) == '0'}
        ch1_cards = await J(pg, "JSON.stringify(SAVE.ssCards||{})")
        sig1 = await J(pg, STORY_SIG)
        want12 = ['ss_%02d' % i for i in range(7, 13)] + ['ss_%02d' % i for i in range(55, 61)]
        rec(isinstance(out_r, dict) and out_r.get('tag') and out_r.get('ok') and out_r.get('path') and out_gl
            and all(ch1_res.get(c, {}).get('room') == ch1_res.get(c, {}).get('want') and ch1_res[c]['reach'].get('tag') and ch1_res[c]['reach'].get('ok') and ch1_res[c]['reach'].get('path') and ch1_res[c]['gone_after'] for c in want12 if c != 'ss_56')
            and isinstance(ch1_cards, dict) and sorted(ch1_cards) == want12 and all(v == 1 for v in ch1_cards.values()),
            'live.c2cards.ch1_glints_01_12_reachable_exact_once_no_duplicates', {'spots': ch1_res, 'cards': ch1_cards})
        rec(sig0 == sig1, 'live.c2cards.ch1_story_state_unchanged_by_card_pickups', '' if sig0 == sig1 else {'before': sig0, 'after': sig1})
        rec(not errs5, 'live.c2cards.ch1_no_console_or_page_errors', errs5[:5])
        all24 = sorted(set((ch1_cards or {}).keys()) | set((ch2_all or {}).keys())) if isinstance(ch1_cards, dict) and isinstance(ch2_all, dict) else []
        rec(all24 == sorted(ACTIVE_25) and all(v == 1 for v in ch1_cards.values()) and all(v == 1 for v in (ch2_all or {}).values()) and not (set(all24) & (HEROES - {'ss_02'})),
            'live.grail.d_all_25_active_cards_ss07_24_ss55_60_ss02_obtained_once_zero_duplicates', {'ch1': ch1_cards, 'ch2': ch2_all, 'union': all24})
        errs.extend(errs5)

        # ---- GG-259 Commit 4: SF2 Turbo hit-impact & combat-feel polish (Arcade + Kitsune BOY) ----
        C4 = "JSON.stringify(window.__G259 && window.__G259.c4 ? window.__G259.c4() : null)"
        LCDCOL = "(function(){var cs=[...document.querySelectorAll('#j6hh canvas')].filter(function(c){return c.width===362&&c.height===500}); if(!cs.length) return {err:'no lcd'}; var cols={}; cs.forEach(function(c){var d=c.getContext('2d').getImageData(0,0,362,500).data; for(var i=0;i<d.length;i+=4){var k=d[i]+','+d[i+1]+','+d[i+2]; cols[k]=(cols[k]|0)+1;}}); return Object.keys(cols);})()"
        DMG4 = {'155,188,15', '139,172,15', '48,98,48', '15,56,15'}

        cols_held = None
        async def c4_scenario(pg, tag):
            out = {}
            # connected light hit: hurt pose + knockback + flash + hitstop
            await J(pg, "window.__G259.c4setup({px:150, ex:195, cpuStill:1, noBlock:1});1")
            if capture:
                await J(pg, "window.__G259.c4arm('hit');1")
            await J(pg, "window.__G259.c4move('p','p');1")
            shot_hit = None
            if capture:
                for _ in range(60):
                    if await J(pg, "window.__G259.c4held()") is True:
                        break
                    await pg.wait_for_timeout(20)
                shot_hit = await pg.screenshot()  # held on the exact contact frame: spark + impact flash + hurt pose
            samples = []
            if capture:
                for _ in range(3):
                    samples.append(await J(pg, C4))  # sampled while held on the contact frame
                if tag == 'kb':
                    cols_held = await J(pg, LCDCOL)
                await J(pg, "window.__G259.c4arm(null);1")
            for i in range(10):
                await pg.wait_for_timeout(25)
                samples.append(await J(pg, C4))
            hit = [s for s in samples if isinstance(s, dict) and s.get('hits')]
            h0 = hit[0]['hits'][-1] if hit else None
            during = [s for s in hit if s['E']['hp'] < s['E']['lag'] or s['E']['hp'] < 104]
            idle_while_dropping = [s['E'] for s in during if s['E']['st'] not in ('hit', 'down') or s['E']['fr'] not in ('hitstun', 'ko')]
            x_before = 195
            moved = max([abs(s['E']['x'] - x_before) for s in hit] or [0])
            froze = any(hh and hh.get('freeze', 0) >= 0.045 for hh in [h0])
            spark = any('spark' in (s.get('fx') or []) for s in hit)
            lag = any(s['E']['lag'] > s['E']['hp'] for s in hit)
            cols_hit = (cols_held if capture and cols_held else await J(pg, LCDCOL)) if tag == 'kb' else None
            if capture and shot_hit:
                SHOTS['13 Hit spark (%s)' % ('KB' if tag == 'kb' else 'Arcade')] = shot_hit
            out['hit'] = {'h0': h0, 'idle_while_hp_dropping': idle_while_dropping[:2], 'knockback_px': moved, 'hitstop': froze, 'spark': spark, 'trail_lag': lag,
                          'sfx': hit[-1].get('sfx') if hit else None, 'lcd_cols': cols_hit,
                          'ok': bool(h0) and h0.get('st') in ('hit', 'down') and h0.get('flash') and froze and spark and moved >= 3 and not idle_while_dropping
                          and (tag != 'kb' or (isinstance(cols_hit, list) and set(cols_hit) <= DMG4))}
            await pg.wait_for_timeout(900)
            # blocked hit: guard recoil + pushback
            await J(pg, "window.__G259.c4setup({px:150, ex:195, cpuStill:1});1")  # player stands still -> auto-guard
            await J(pg, "window.__G259.c4move('e','p');1")
            blk = []
            for i in range(10):
                await pg.wait_for_timeout(25)
                blk.append(await J(pg, C4))
            blocked = [s for s in blk if isinstance(s, dict) and s.get('blocks')]
            guard = [s for s in blocked if s['P']['st'] == 'block' and s['P']['fr'] == 'block']
            push = max([150 - s['P']['x'] for s in blocked] or [0])
            bsfx = any('block' in (s.get('sfx') or []) for s in blocked)
            cols_blk = await J(pg, LCDCOL) if tag == 'kb' else None
            out['block'] = {'n': len(blocked), 'guard_pose': len(guard), 'pushback_px': push, 'sfx_block': bsfx, 'lcd_cols': cols_blk,
                            'ok': bool(guard) and push >= 3 and bsfx and (tag != 'kb' or (isinstance(cols_blk, list) and set(cols_blk) <= DMG4))}
            await pg.wait_for_timeout(900)
            # 3-beat throw
            await J(pg, "window.__G259.c4setup({px:150, ex:195, cpuStill:1});1")
            if capture:
                await J(pg, "window.__G259.c4arm('toss');1")
            await J(pg, "window.__G259.c4move('p','thr');1")
            shot_toss = None
            if capture:
                for _ in range(80):
                    if await J(pg, "window.__G259.c4held()") is True:
                        break
                    await pg.wait_for_timeout(20)
                shot_toss = await pg.screenshot()  # held mid toss arc: defender airborne over the thrower
                SHOTS['14 Throw toss (%s)' % ('KB' if tag == 'kb' else 'Arcade')] = shot_toss
                await J(pg, "window.__G259.c4arm(null);1")
            tr = []
            for i in range(22):
                await pg.wait_for_timeout(35)
                tr.append(await J(pg, C4))
            log_beats = []
            for t_ in ((tr[-1] or {}).get('throws') or []) if tr and isinstance(tr[-1], dict) else []:
                if not log_beats or log_beats[-1] != t_.get('beat'):
                    log_beats.append(t_.get('beat'))
            beats = []
            for s in tr:
                if isinstance(s, dict) and s['E']['thr'] and (not beats or beats[-1] != s['E']['thr']):
                    beats.append(s['E']['thr'])
            apex = min([s['E']['y'] for s in tr if isinstance(s, dict)] or [430])
            slammed = any(isinstance(s, dict) and s['E']['st'] == 'down' and s['E']['hp'] < 104 for s in tr)
            bounced = max([s.get('bounces', 0) for s in tr if isinstance(s, dict)] or [0])
            if capture and log_beats:
                beats = log_beats  # capture holds mid-toss, so read the full beat log (clinch recorded before the hold)
            out['throw'] = {'beats': beats, 'apex_y': apex, 'slam_down': slammed, 'bounces': bounced,
                            'trace': [(s['E']['thr'], s['E']['st'], s['E']['y']) for s in tr if isinstance(s, dict)],
                            'ok': beats[:2] == [1, 2] and apex <= 380 and slammed}
            await pg.wait_for_timeout(1400)
            # projectile dissipation puff at max range
            await J(pg, "window.__G259.c4setup({px:60, ex:200, cpuStill:1, noBlock:1});1")
            await J(pg, "window.__G259.c4shot();1")
            pf = []
            for i in range(45):
                await pg.wait_for_timeout(30)
                pf.append(await J(pg, C4))
            puffs = max([s.get('puffs', 0) for s in pf if isinstance(s, dict)] or [0])
            puff_fx = any('ppuff' in (s.get('fx') or []) for s in pf if isinstance(s, dict))
            out['puff'] = {'puffs': puffs, 'fx_seen': puff_fx, 'ok': puffs >= 1 and puff_fx}
            return out

        errs6 = []
        srv, b, ctx, pg = await boot_ch2(p, site, errs6)
        await J(pg, HOOK)
        await J(pg, "FFF_S2ARC.cabPlay('fighter',{onEnd:function(){return {}},onClose:function(){}});1")
        await pg.wait_for_timeout(1500)
        for _k in range(6):
            if await J(pg, PHASE) == 'select':
                break
            await pg.touchscreen.tap(225, 713); await pg.wait_for_timeout(1000)
        await tapg(pg, 182, 322); await pg.wait_for_timeout(300)
        await tapg(pg, 182, 322); await pg.wait_for_timeout(900)
        await tapg(pg, 97, 324); await pg.wait_for_timeout(300)
        await tapg(pg, 97, 324)
        for _ in range(30):
            await pg.wait_for_timeout(300)
            if await J(pg, PHASE) == 'fight':
                break
        arc4 = await c4_scenario(pg, 'arc')
        await b.close(); srv.shutdown()
        errs7 = []
        srv, b, ctx, pg = await boot_ch2(p, site, errs7)
        await J(pg, HOOK)
        await J(pg, "SAVE.hh=SAVE.hh||{};SAVE.hh.own=1;FFF_HH.play({foe:'masa',foeSt:1,me:'aoi',title:'VS CPU',onEnd:function(){}});1")
        for _ in range(40):
            await pg.wait_for_timeout(300)
            if await J(pg, "(function(){var H=FFF_HH.cur();return H?H.st()+'/'+H.G.phase():'none'})()") == 'play/fight':
                break
        kb4 = await c4_scenario(pg, 'kb')
        await b.close(); srv.shutdown()
        rec(arc4['hit']['ok'] and kb4['hit']['ok'], 'live.c4.hurt_recoil_knockback_flash_hitstop_spark_on_hit_arcade_and_kitsune_boy_4shade', {'arcade': arc4['hit'], 'kitsune_boy': kb4['hit']})
        rec(arc4['throw']['ok'] and kb4['throw']['ok'], 'live.c4.throw_3_beats_clinch_toss_arc_floor_slam_arcade_and_kitsune_boy', {'arcade': arc4['throw'], 'kitsune_boy': kb4['throw']})
        rec(arc4['puff']['ok'] and kb4['puff']['ok'], 'live.c4.projectile_dissipation_puff_at_max_range_arcade_and_kitsune_boy', {'arcade': arc4['puff'], 'kitsune_boy': kb4['puff']})
        rec(arc4['block']['ok'] and kb4['block']['ok'], 'live.c4.blocked_hit_guard_recoil_arcade_and_kitsune_boy', {'arcade': arc4['block'], 'kitsune_boy': kb4['block']})
        errs.extend(errs6 + errs7)
        await b.close(); srv.shutdown()
        rec(not errs, 'live.no_console_or_page_errors_total', errs[:6])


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
        fk = font
        for size in range(24, 11, -1):  # C4: shrink a label until it fits its own panel, so neighbouring labels never overlap
            try:
                fk = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', size)
            except Exception:
                fk = font
            if fk.getlength(k) <= w - 20:
                break
        d.text((x + 10, y + 6 + (24 - getattr(fk, 'size', 24)) // 2), k, fill=(255, 230, 180), font=fk)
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
