#!/usr/bin/env python3
"""people_check: checks every person in a chapter against docs/PEOPLE_STANDARD.md.

  python3 tools/people_check/people_check.py --chapter 2 [--html PATH_TO_index.html] [--out DIR] [--quick]

Report-only: it never edits the game. People are DISCOVERED from the game's own data (FFF_ROSTER / FFF_TERR registries,
C2SQ citizens, FFF_HH challengers, CARD_DATA characters, BENT_* boss tables, W.dgF crews) and from a live census of every
Chapter room at 390x844. chapters.json holds only the chapter-level rules (exempt list, controllers, faction colours/enemy ids).
Outputs: <out>/people_report.md, <out>/people_report.json, <out>/sheets/*.png (portrait | sprite | battle close-up, boss eyes + portrait).
"""
import asyncio, json, os, re, sys, math, time, argparse, io
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from pclib import *
import pcjs as JS

ap = argparse.ArgumentParser()
ap.add_argument('--chapter', default='2')
ap.add_argument('--html', default=None, help='index.html to test (default: <repo>/index.html). Use a copy while others edit the file.')
ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..')), help='repo root that holds portraits/, world/, assets/')
ap.add_argument('--out', default=None)
ap.add_argument('--quick', action='store_true', help='skip the interior sweep, the fight-load test and the takeover re-sweeps')
ap.add_argument('--rooms', default='', help='comma list of room keys to limit the interior sweep')
ap.add_argument('--art-only', action='store_true', help='file checks only (E5, A9 grown-man read, C1 possessed iris): no browser, about 20 s; writes people_report.md')
ap.add_argument('--a9-files', nargs='*', default=None, help='measure these close-up files with the A9 rule and print the result (e.g. prep art before install), then exit')
A = ap.parse_args()
SITE = A.site; HTML = A.html or os.path.join(SITE, 'index.html')
OUT = A.out or os.path.join(HERE, 'out', 'ch' + A.chapter); os.makedirs(OUT, exist_ok=True)
SPR = os.path.join(OUT, 'sprites'); os.makedirs(SPR, exist_ok=True)
CH = json.load(open(os.path.join(HERE, 'chapters.json')))[A.chapter]

FIND = []  # findings
def F(rule, tag, sev, who, where, detail):
    FIND.append({'rule': rule, 'tag': tag, 'sev': sev, 'who': who, 'where': where, 'detail': detail})
PASS = {}
def P(rule, n=1): PASS[rule] = PASS.get(rule, 0) + n
def exists(rel):
    if not rel: return False
    rel = rel.split('?')[0]
    if rel.startswith('data:'): return True
    return os.path.isfile(os.path.join(SITE, rel))
def jl(x): return json.loads(x) if isinstance(x, str) else x

PLAYER = re.compile(r'^(ryo|aoi|walker)$')
import glob
# --- A7 three close-up faces (Erik t2503u/t2504u, GGD-343 enemy) ---------------------------------------------------------------
# Every enemy needs: (1) a scared face for the incoming punch, (2) an extremely hurt face, (3) an animated hurt. Enemies NEVER get a grit face.
HERO_RE = re.compile(r'^(ryo|aoi)(_|$)')
A7_STD = {'hi': (744, 1152), 'hurt': (744, 1152), 's1': (372, 576)}       # the 2x standard (GGD-351 f351_ bakes); Ch2 enemies must meet it
A7_SHEET = (832, 1088)                                                    # board hurt sheet: 4 x 4 frames of 208 x 272
A7_CH2_RE = re.compile(r'^(c2_|mb2_|gw_|n13|hb_|chinpira|bouncer|hollow)')   # Chapter 2 owned ids (Ch1 ids are grandfathered: WARN, never edited)
def a7_dims(rel):
    try:
        from PIL import Image
        p = os.path.join(SITE, (rel or '').split('?')[0])
        return Image.open(p).size if os.path.isfile(p) else None
    except Exception: return None
def a7_sheet(zbase):
    for c in (zbase + '_hurt', re.sub(r'^f351_', '', zbase) + '_hurt'):
        d = a7_dims('world/%s.webp' % c)
        if d: return c, d
    return None, None
def a7_extreme_ids():
    """chapters.json "hurt_extreme": ZHI bases (e.g. f351_c2_punkY1) whose hurt close-up shows the extremely-hurt look (swelling, bruise, squeezed eyes, gritted pain mouth, sweat, a little blood) and was signed off by the owner. Colour counting cannot tell a bruise from a purple wisp, so this is a declared list."""
    return set(CH.get('hurt_extreme', []))
# --- A7 full roster: every Chapter 2 enemy ART ID, not just the census keys (GGD-343, Erik t2503u/t2504u) ---------------------------------------
# Paste next to a7_helpers.py.txt (same imports: os, re, glob, json). The census loop only sees census keys; this walks the art files, so alternate looks,
# riders, bouncer, Tetsu (chinpira1B), the boss looks (depotK, gameK, arcadeB, flipY...) and the Gray Coat / Hollow kit cannot hide.
# Declared alias (chapters.json "a7_look_alias": {"mb2_depotK": "mb2_depotM"}): an alternate look that has no close-ups of its own and shows its base look's.
# The alias target must itself pass. Ids in chapters.json "a7_not_enemy" (e.g. citizens, the player roster) are skipped.
A7_ART_RE = re.compile(r'^(c2_|mb2_|gw_|n13|hb_|chinpira|bouncer|hollow|cafe_stu)')
def a7_art_ids(site):
    ids = set()
    w = os.path.join(site, 'world')
    for f in glob.glob(os.path.join(w, '*_fig_hurt.webp')): ids.add(os.path.basename(f)[:-len('_fig_hurt.webp')])          # every raster foe that has a board hurt frame
    for f in glob.glob(os.path.join(w, 'zhi', '*_hi.webp')):
        b = os.path.basename(f)[:-len('_hi.webp')]
        if not b.endswith('_hurt'): ids.add(re.sub(r'^f351_', '', b))
    return sorted(i for i in ids if A7_ART_RE.match(i) and i not in set(CH.get('a7_not_enemy', [])))
def a7_zstate(site, art):
    """which close-up files exist for an art id, and the f351 (2x) standard check. f351_ files win over old ones, like the ZHI table."""
    from PIL import Image
    zd = os.path.join(site, 'world', 'zhi'); out = {}
    for q, suf in (('hi', '_hi'), ('hurt', '_hurt_hi'), ('s1', '_s1')):
        for pre in ('f351_', ''):
            p = os.path.join(zd, pre + art + suf + '.webp')
            if os.path.isfile(p):
                out[q] = (pre + art, Image.open(p).size); break
    return out

A7_ALIAS_DOCS = []   # optional planned-alias lists (e.g. legacy/INSTALL.md); once installed the same lines live in index.html, so a normal run needs none
A7_HURT_RE = re.compile(r"IMG\.([A-Za-z0-9_]+)_hurt\s*=\s*wUrl\('([A-Za-z0-9_]+)'\)")
A7_WIRE_RE = re.compile(r"wire\('([A-Za-z0-9_]+)',\s*'([A-Za-z0-9_]+)'")          # wire('mb2_depot', 'mb2_depotK', ..) copies every pre_<kind> sheet to id_<kind>
A7_GWART_RE = re.compile(r'"([A-Za-z0-9_]+)_hurt":"([^"]+)"')                         # GW_ART registry (hashed files under assets/img)
def a7_hurt_aliases(site):
    """board hurt sheet key -> file path (relative to the site), from everything that wires one: index.html wire() calls, IMG.<key>_hurt = wUrl(..) lines, GW_ART, and A7_ALIAS_DOCS."""
    out = {}; texts = []
    try: texts.append(open(os.path.join(site, 'index.html'), encoding='utf-8', errors='ignore').read())
    except Exception: pass
    for d in A7_ALIAS_DOCS:
        try: texts.append(open(d, encoding='utf-8', errors='ignore').read())
        except Exception: pass
    for tx in texts:
        for k, pre in A7_WIRE_RE.findall(tx): out.setdefault(k, 'world/%s_hurt.webp' % pre)
        for k, f in A7_HURT_RE.findall(tx): out[k] = 'world/%s.webp' % f
        for k, f in A7_GWART_RE.findall(tx): out.setdefault(k, f.split('?')[0])
    return out
def a7_sheet_keys(art):
    """census / IMG keys an art id can be wired under: the id itself and the id without its look suffix (mb2_depotM -> mb2_depot, mb2_sentoY -> mb2_sento)"""
    return [art, re.sub(r'[A-Z]+\d*$', '', art), re.sub(r'[A-Z]\d*$', '', art)]
def a7_board_sheet(site, art):
    """(where, dims): own file by name, else the wired alias (index.html / GW_ART / docs). dims is None when nothing is wired."""
    d = a7_dims('world/%s_hurt.webp' % art)
    if d: return 'world/%s_hurt.webp' % art, d
    al = a7_hurt_aliases(site)
    for k in a7_sheet_keys(art):
        if k in al and a7_dims(al[k]): return al[k], a7_dims(al[k])
    return None, None
def a7_full_findings(site):
    """returns [(severity, art, message)] - severity is fail | warn. Feed each into F(...)."""
    res = []; alias = CH.get('a7_look_alias', {}); ext = set(CH.get('hurt_extreme', []))
    for art in a7_art_ids(site):
        st = a7_zstate(site, art)
        tgt = alias.get(art)
        if tgt:
            ts = a7_zstate(site, tgt)
            if len(ts) == 3 and ts['hi'][0].startswith('f351_'): continue      # declared alias (alternate look, or an old id superseded by an f351 look such as chinpira1 -> chinpira1B); the target is checked on its own
            res.append(('fail', art, 'a7_look_alias target %s has no complete f351 close-up set' % tgt)); continue
        if len(st) < 3:
            miss = [q for q in ('hi', 'hurt', 's1') if q not in st]
            res.append(('fail', art, 'no own close-ups (missing %s) and no a7_look_alias in chapters.json' % ','.join(miss))); continue
        hi, hu, s1 = st['hi'][1], st['hurt'][1], st['s1'][1]
        if not st['hi'][0].startswith('f351_'): res.append(('fail', art, 'legacy close-ups %s, need the 744x1152 f351 standard' % (hi,)))
        elif hi != (744, 1152) or hu != (744, 1152) or s1 != (372, 576): res.append(('fail', art, 'sizes hi %s hurt %s s1 %s, standard 744x1152 / 744x1152 / 372x576' % (hi, hu, s1)))
        elif hi != hu: res.append(('fail', art, 'hurt face is not the scared face size (%s vs %s)' % (hu, hi)))
        if st['hi'][0].startswith('f351_') and st['hi'][0] not in ext: res.append(('warn', art, '%s not in chapters.json hurt_extreme' % st['hi'][0]))
        sn, sh = a7_board_sheet(site, art)
        if sh and sh != (832, 1088): res.append(('fail', art, 'board hurt sheet %s is %s, standard 832x1088' % (sn, sh)))
        elif not sh: res.append(('warn', art, 'no 4x4 board hurt sheet wired (no world/%s_hurt.webp, no wire() / IMG.<key>_hurt alias / GW_ART entry); add the alias, SHC must be 4' % art))
        if glob.glob(os.path.join(site, 'world', 'zhi', '*' + art + '*grit*')): res.append(('fail', art, 'enemy has a grit face (hero-only)'))
    return res
# use in the A7 block, once per run (outside the per-census-key loop):
#   for sev, art, msg in a7_full_findings(SITE): F('A7 full roster: ' + msg.split(' (')[0][:48], 'auto', sev, art, 'enemy', msg)

def is_generic_enemy(who): return bool(re.match(CH['generic_enemy_re'], who or ''))

async def census(pg):
    await J(pg, "window.__pcC=null;" + JS.CENSUS + ".then(function(r){window.__pcC=r});1")
    for _ in range(80):
        await pg.wait_for_timeout(250)
        v = await pg.evaluate("()=>window.__pcC")
        if v: return json.loads(v)
    return {'err': 'census timeout', 'els': []}

SHOT = set()
async def crop_sprites(pg, c):
    """save one live crop per person (first time they are fully on screen)"""
    for e in c['els']:
        w = e['who']
        if not w or e['hidden'] or PLAYER.match(w) or w in SHOT: continue
        b = e['b']
        if b[0] < 0 or b[1] < 60 or b[2] > 390 or b[3] > 844 or b[2] - b[0] < 8: continue
        try:
            png = await pg.screenshot(clip={'x': b[0], 'y': b[1], 'width': b[2] - b[0], 'height': b[3] - b[1]})
            open(os.path.join(SPR, re.sub(r'[^A-Za-z0-9_]', '_', w) + '.png'), 'wb').write(png); SHOT.add(w)
        except Exception as ex: pass

# --- A9 grown-man read + C1 possessed iris (GGD-409, Erik t2643u, Dec 16 2026): file checks, run before the browser starts (also in --quick) ---
import a9lib
def art_checks():
    alias = CH.get('a7_look_alias', {}); ok = set(CH.get('grown_ok', [])); skip = set(CH.get('a9_not_adult', []))
    for art in a7_art_ids(SITE):
        if art in alias or art in skip: continue
        p = os.path.join(SITE, 'world', 'zhi', 'f351_%s_hi.webp' % art)
        if not os.path.isfile(p): continue          # A7 reports the missing set
        m = a9lib.a9_measure(p)
        if art in ok: P('A9'); F('A9 grown_ok (Erik signed off)', 'auto', 'info', art, 'enemy', 'f351_%s_hi: %s' % (art, m)); continue
        if m['state'] == 'grown': P('A9')
        elif m['state'] == 'boy': F('A9 fight face reads as a boy', 'auto', 'fail', art, 'enemy', 'f351_%s_hi over the limit on %s: eyeH %s (max %s), irisH %s (max %s), eyeFW %s (max %s). Redraw with an adult head (GGD-409 bar: Flip / Gouki), or list it in chapters.json grown_ok once Erik signs it off' % (art, ','.join(m['over']), m['eyeH'], a9lib.A9_LIMITS['eyeH'], m['irisH'], a9lib.A9_LIMITS['irisH'], m['eyeFW'], a9lib.A9_LIMITS['eyeFW']))
        else: F('A9 eyes not measurable', 'auto', 'warn', art, 'enemy', 'f351_%s_hi: %s; judge the sheet by eye, then add it to chapters.json grown_ok if Erik signs it off' % (art, m.get('why')))
    iok = set(CH.get('poss_iris_ok', []))
    for f in sorted(glob.glob(os.path.join(SITE, 'portraits', '*_possessed*.webp'))):
        pid = re.sub(r'_possessed(_hi)?\.webp$', '', os.path.basename(f))
        if pid in iok: continue
        if os.path.basename(f).endswith('_possessed.webp') and os.path.isfile(f.replace('_possessed.webp', '_possessed_hi.webp')): continue
        m = a9lib.c1_iris(f)
        if m['state'] == 'iris': F('C1 possessed portrait shows irises', 'auto', 'warn', pid, 'portraits/' + os.path.basename(f), 'glowing eyes are small round irises with the eye white around them %s; a possessed bust shows an empty glow that fills the eye (PEOPLE_STANDARD Core 7)' % m['eyes'])
        else: P('C1 iris')
def art_report():
    md = ['# People check (art only): Chapter %s' % A.chapter, '', 'File checks E5, A9, C1 iris on %s. Report-only.' % SITE, '']
    for sev in ('fail', 'warn', 'info'):
        fs = [f for f in FIND if f['sev'] == sev]; md.append('## %s (%d)' % (sev.upper(), len(fs)))
        for f in sorted(fs, key=lambda f: (f['rule'], f['who'])): md.append('- [%s] **%s** @ %s: %s' % (f['rule'], f['who'], f['where'], f['detail']))
        md.append('')
    md.append('## Passes'); md += ['- %s: %d' % (k, v) for k, v in sorted(PASS.items())]
    open(os.path.join(OUT, 'people_report.md'), 'w').write('\n'.join(md))
    json.dump({'passes': PASS, 'findings': FIND}, open(os.path.join(OUT, 'people_report.json'), 'w'), indent=1)
    print('DONE art-only: fail=%d warn=%d info=%d -> %s' % tuple([len([f for f in FIND if f['sev'] == s_]) for s_ in ('fail', 'warn', 'info')] + [OUT]))

async def main():
    from playwright.async_api import async_playwright
    errs = []; t0 = time.time()
    # E5 body build tag (tools/body_builds/builds.json, docs/PEOPLE_STANDARD.md "Body builds", Erik Dec 15, 2026): every enemy type this chapter declares
    # (factions enemy + variants + enemy_types) must resolve to a build, so a new enemy cannot ship without picking Student / Adult / Heavy / Giant
    try: BB = json.load(open(os.path.join(HERE, '..', 'body_builds', 'builds.json'), encoding='utf-8'))
    except Exception as ex: BB = None; F('E5 body builds file missing', 'auto', 'fail', '-', 'tools/body_builds/builds.json', str(ex))
    if BB:
        e5 = []
        for b_, v in CH['factions'].items(): e5 += [v['enemy']] + v.get('variants', [])
        e5 += CH.get('enemy_types', [])
        for k in dict.fromkeys(e5):
            if k in BB['types'] or k in BB.get('game_ids', {}): P('E5')
            else: F('E5 enemy has no body build', 'auto', 'fail', k, 'chapters.json', '%s is not in tools/body_builds/builds.json (types or game_ids): tag it Student / Adult / Heavy / Giant and make it fit (sprite_check C13); a new build needs Erik\'s OK' % k)
    art_checks()
    if A.art_only: art_report(); return
    async with async_playwright() as p:
        srv, b, ctx, pg = await boot_ch2(p, SITE, HTML, errs)
        L('booted Chapter', A.chapter, 'port', srv.server_address[1])
        await J(pg, JS.HOOK_FIGHT)
        M = await J(pg, JS.META)
        json.dump(M, open(os.path.join(OUT, 'discovered_meta.json'), 'w'), indent=1, ensure_ascii=False)
        RO = M['roster'] or {}
        # ------------------------------------------------------------------ town census (sweep of waypoints)
        TW = M['town'] or {'w': 5040, 'h': 3800}
        WPS = [(x, y) for y in range(450, TW['h'], 700) for x in range(300, TW['w'], 650)]
        TOWN = {}  # key -> el
        SOTA = [None]; SPH = [96]
        async def sweep_town(store, crops=True):
            for (x, y) in WPS:
                await put(pg, x, y); await pg.wait_for_timeout(650)
                if await J(pg, "!!(W.dlg||W.dgFight||W.cut)"): await drain(pg, 8); await J(pg, HUSH)
                if await J(pg, "c2Room()") != 'town': await go(pg, 'town', [x, y, 0])
                c = await census(pg)
                if c.get('sota'): SOTA[0] = c['sota']
                SPH[0] = c.get('sph') or SPH[0]
                for e in c['els']:
                    if not e['who'] or PLAYER.match(e['who']) or e['x'] is None: continue
                    k = '%s@%d,%d' % (e['who'], round(e['x'] / 12), round(e['y'] / 12))
                    if k not in store or (store[k]['hidden'] and not e['hidden']) or (store[k]['vis'] is None and e['vis'] is not None): store[k] = dict(e, wp=[x, y])
                if crops: await crop_sprites(pg, c)
        await sweep_town(TOWN)
        L('town census:', len(TOWN), 'sprite records; Sota painted height', SOTA[0])
        ROOMS = {'town': list(TOWN.values())}
        # ------------------------------------------------------------------ interiors census
        rooms = [r for r in M['rooms'] if r['k'] != 'town']
        if A.rooms: rooms = [r for r in rooms if r['k'] in A.rooms.split(',')]
        if A.quick: rooms = []
        INSHOP = {}; RSC = {'town': 1.0}
        for r in rooms:
            try:
                got = await go(pg, r['k'], r['at'])
                if got != r['k']: F('room_enterable', 'auto', 'info', '-', r['k'], 'c2Go did not enter (got %s)' % got); continue
                c = await census(pg); els = [e for e in c['els'] if e['who'] and not PLAYER.match(e['who'])]
                await crop_sprites(pg, c)
                if (r.get('w') or 0) > 700:  # a second look from the far side of wide rooms (rooms scroll)
                    await put(pg, int(r['w'] * 0.8), int((r.get('h') or 600) * 0.6)); await pg.wait_for_timeout(500)
                    c2 = await census(pg); have = set('%s@%s,%s' % (e['who'], e['x'], e['y']) for e in els)
                    els += [e for e in c2['els'] if e['who'] and not PLAYER.match(e['who']) and '%s@%s,%s' % (e['who'], e['x'], e['y']) not in have]
                    await crop_sprites(pg, c2)
                ROOMS[r['k']] = els
                rs_ = (c.get('ryoBox') or 0) / float(c.get('sph') or 96) if c.get('ryoBox') else 1.0
                cast = sorted(e['box'] for e in els if e['box'] and not e['foe'] and 'jsq' not in e['cls'])
                if rs_ >= 0.99 and cast and cast[-1] < float(c.get('sph') or 96) * 0.9: rs_ = cast[len(cast) // 2] / float(c.get('sph') or 96)  # lane not yet re-scaled by the harness teleport
                RSC[r['k']] = rs_
                if r['k'] in (RO.get('IN') or {}): INSHOP[r['k']] = await J(pg, JS.INROOM)
            except Exception as ex:
                F('room_enterable', 'auto', 'info', '-', r['k'], 'error %s' % ex)
        # shop regulars: each shop in the controller table has its own fixed regulars, the same on every visit
        SHOPREG = {}
        for r in rooms:
            if r['k'] not in INSHOP or r['k'] not in ROOMS: continue
            who1 = sorted(set(e['who'] for e in ROOMS[r['k']] if not e['hidden'] and not e['foe'] and e['who'] and not is_generic_enemy(e['who'])))
            try:
                await go(pg, 'town', [2560, 3300, 0]); await go(pg, r['k'], r['at']); c = await census(pg)
                who2 = sorted(set(e['who'] for e in c['els'] if e['who'] and not PLAYER.match(e['who']) and not e['hidden'] and not e['foe'] and not is_generic_enemy(e['who'])))
            except Exception as ex: who2 = None
            SHOPREG[r['k']] = [who1, who2]
            regs = [pp for pp in INSHOP[r['k']].get('ppl', []) if not pp['keeper']]
            if not regs: F('R1 shop has no fixed regulars', 'auto', 'fail', r['k'], r['k'], 'keeper + %d regulars in FFF_NT.IN; each shop needs its own fixed regulars (people present: %s)' % (len(regs), who1))
            else: P('R1')
            if who2 is not None and who1 != who2: F('R2 shop regulars change between visits', 'auto', 'fail', r['k'], r['k'], 'first visit %s, second visit %s' % (who1, who2))
            elif who2 is not None: P('R2')
        await go(pg, 'town', [2560, 3300, 0])
        json.dump(ROOMS, open(os.path.join(OUT, 'census.json'), 'w'), indent=0, ensure_ascii=False)
        L('rooms censused:', len(ROOMS))

        # ------------------------------------------------------------------ who is who (roles), from the data
        chars = M['chars']; bent = M['bentBeat'] or {}
        def chap(k): c = chars[k]; return re.search(CH['chapter_char_re'], k + ' ' + c['title'] + ' ' + c['school'])
        boss_ids = [k for k in (set(M['foeBoss']) | set(bent.keys())) if k in chars and chap(k) and not re.search(CH['lieutenant_title_re'], chars[k]['title'])]
        lt_ids = [k for k in chars if re.search(CH['lieutenant_title_re'], chars[k]['title']) and chap(k) and not k.endswith('g')]
        for n in (M['lt'] or {}):  # XP3.LT names -> the char whose name carries it
            for k, c in chars.items():
                if n in re.sub(r'[^a-z]', '', (c['name'] or '').lower()) and k not in lt_ids and k not in boss_ids and not k.endswith('g'): lt_ids.append(k)
        enemy_ids = sorted(set([e['who'] for els in ROOMS.values() for e in els if e['foe'] and e['who']] + [i for c in M['c2crew'] for i in c['ids']] + list((RO.get('CREW') or {}).values())))
        enemy_ids = [i for i in enemy_ids if i not in boss_ids and i not in lt_ids]
        hh_npcs = {h['npc']: h for h in M['hh']}
        registered = {}
        for st, lst in (RO.get('OUT') or {}).items():
            for pp in lst: registered.setdefault(pp['who'], []).append('roster:' + st)
        if not isinstance(M['sq'], list): L('WARN side-quest citizens not readable:', M['sq']); M['sq'] = []
        for q in M['sq']: registered.setdefault(q['who'], []).append('sidequest:' + q['q'])
        for h in M['hh']: registered.setdefault(h['npc'], []).append('showdown:' + h['k'])
        roles = {}
        for k in boss_ids: roles[k] = 'boss'
        for k in lt_ids: roles[k] = 'sub-boss/lieutenant'
        for k in enemy_ids: roles.setdefault(k, 'enemy')
        for k in hh_npcs: roles.setdefault(k, 'showdown player')
        everyone = set()
        for els in ROOMS.values():
            for e in els:
                if e['who'] and not PLAYER.match(e['who']): everyone.add(e['who'])
        everyone |= set(registered) | set(boss_ids) | set(lt_ids) | set(enemy_ids)
        for w in everyone:
            if w not in roles: roles[w] = 'enemy' if is_generic_enemy(w) else ('story/companion' if re.match(CH['story_re'], w) else 'citizen/staff')
        ART = jl(await J(pg, JS.ART + '(%s)' % json.dumps(sorted(everyone))))
        json.dump({'roles': roles, 'art': ART, 'registered': registered}, open(os.path.join(OUT, 'roles_art.json'), 'w'), indent=1, ensure_ascii=False)

        # ------------------------------------------------------------------ P: permanence, duplicates, registry
        DECOR = {}
        for room, els in ROOMS.items():
            by = {}
            for e in els:
                if e['hidden'] or e['foe'] or is_generic_enemy(e['who']) or roles.get(e['who']) == 'enemy': continue
                if 'jsq' in e['cls'].split(): DECOR.setdefault(e['who'], set()).add(room); continue
                by.setdefault(e['who'], []).append(e)
            for w, lst in by.items():
                pos = []
                for e in lst:
                    if e['x'] is None: continue
                    if all(math.hypot(e['x'] - q[0], e['y'] - q[1]) > 40 for q in pos): pos.append((e['x'], e['y']))
                if len(pos) > 1: F('P2 duplicate on one map', 'auto', 'fail', w, room, 'drawn %d times: %s (classes: %s)' % (len(pos), pos, sorted(set(e['cls'] for e in lst))))
                else: P('P2')
        where = {}
        for room, els in ROOMS.items():
            for e in els:
                if e['hidden'] or e['foe'] or is_generic_enemy(e['who']) or roles.get(e['who']) == 'enemy' or 'jsq' in e['cls'].split(): continue
                where.setdefault(e['who'], set()).add(room)
        for w, rs in where.items():
            if len(rs) > 1:
                reg_out = [k_ for k_ in registered.get(w, []) if k_.startswith('roster:')]
                F('P4 named person in more than one place' + (' (street resident also indoors)' if reg_out and 'town' in rs else ''), 'auto', 'fail', w, ','.join(sorted(rs)), 'a named person lives in exactly one place; drawn on %d maps in the same state (registry: %s). A scripted story move must remove the first copy.' % (len(rs), registered.get(w, 'none')))
            else: P('P4')
        noreg = {w: sorted(where[w]) for w in sorted(where) if roles.get(w) == 'citizen/staff' and w not in registered}
        if noreg: F('P1 no registry entry', 'auto', 'warn', '%d people' % len(noreg), 'many', 'drawn in the world but in no people registry (FFF_ROSTER.OUT / C2SQ / FFF_HH): ' + '; '.join('%s@%s' % (w, ','.join(v)) for w, v in noreg.items()))
        for w, rs_ in DECOR.items():
            F('P5 queue decor reuses a named person', 'auto', 'warn', w, ','.join(sorted(rs_)), 'non-interactive lane queue extra drawn with the sprite of a named person (Core 1: one place only); give extras their own unnamed art')
        src = open(HTML, encoding='utf-8').read().split('\n')
        for i, ln in enumerate(src):
            if len(ln) > 20000: continue
            if re.search(r'c2Npc\(', ln) and re.search(r'Math\.random\(\)', ln) and not re.search(r'dgfoe|c2foe|wait: Math\.random', ln):
                F('P3 random/temporary spawn code', 'auto', 'warn', '-', 'index.html:%d' % (i + 1), ln.strip()[:220])
        # ------------------------------------------------------------------ S: size floor vs Sota
        s = SOTA[0]; sph = float(SPH[0])
        for room, els in ROOMS.items():
            for e in els:
                if e['hidden'] or e['vis'] is None or not e['who'] or not s: continue
                if re.search(r'_(kn|lie|hurt|dead|down|ko)\b', e['img']) or 'cut' in e['cls'].split() or 'jsq' in e['cls'].split(): continue  # jsq = lane queue decor (reported as P5), drawn at lane scale
                h = e['vis']
                if re.search(r'_sit', e['img']): h = e['box'] * s / sph  # seated art is short by nature: judge the sprite scale (box) against Sota's own scale 1.0
                rs = RSC.get(room, 1.0); fl_ = min(s * rs * 0.97, s * rs - 2)
                if h < fl_: F('S1 smaller than Sota', 'auto', 'fail', e['who'], room, 'painted %.1fpx < Sota floor %.1fpx (Sota %.1f x room scale %.2f; img %s, box %.0f)' % (h, fl_, s, rs, e['img'], e['box']))
                else: P('S1')
        # ------------------------------------------------------------------ O: outdoor placement (registry + live points)
        PTS = jl(await J(pg, JS.POINTS)); OUTR = RO.get('OUT') or {}; turf = M['turf'] or {}
        allout = []
        # Erik Dec 14 2026: every street block has 2-3 fixed outdoor residents (fail on 0-1 or more than 3)
        names = {k: (v.get('name') or k) for k, v in turf.items()}
        for st in sorted(set(list(turf.keys()) + list(OUTR.keys()))):
            lst = OUTR.get(st) or []; n = len(lst)
            if n < CH['block_min'] or n > CH['block_max']: F('O1 street block needs %d-%d fixed outdoor residents' % (CH['block_min'], CH['block_max']), 'auto', 'fail', ','.join(p_['who'] for p_ in lst) or '(nobody)', '%s (%s)' % (st, names.get(st, st)), '%d resident(s)' % n)
            else: P('O1')
            for p_ in lst: allout.append(dict(p_, st=st, blk=(turf.get(st) or {}).get('blk', st)))
        blk = {}
        for p_ in allout: blk.setdefault(p_['blk'], []).append(p_['who'])
        for k, v in blk.items():
            if len(v) > CH['block_max']: F('O2 more than %d per block' % CH['block_max'], 'auto', 'fail', ','.join(v), k, '%d outdoor residents on one block' % len(v))
        live = [e for e in ROOMS['town'] if not e['hidden'] and not e['foe'] and not is_generic_enemy(e['who']) and roles.get(e['who']) != 'enemy' and e['x'] is not None and 'cut' not in e['cls'].split()]
        for i in range(len(live)):
            for j in range(i + 1, len(live)):
                a, c = live[i], live[j]
                if a['who'] == c['who']: continue
                d = math.hypot(a['x'] - c['x'], a['y'] - c['y'])
                if d < CH['min_spacing']: F('O3 residents too close', 'auto', 'fail', a['who'] + '~' + c['who'], 'town', '%.0fpx apart at %s / %s (min %d)' % (d, [a['x'], a['y']], [c['x'], c['y']], CH['min_spacing']))
        for e in live:
            for n, x, y, r in PTS:
                d = math.hypot(e['x'] - x, e['y'] - y)
                if d < r: F('O4 covers a door/lantern/exit', 'auto', 'fail', e['who'], 'town', 'at %s, %.0fpx from %s (clearance %d)' % ([e['x'], e['y']], d, n, r))
        bld = M['bld'] or []
        def wall_ok(p_):
            x, y, w = p_['x'], p_['y'], p_.get('wall', 'N')
            for bd in bld:
                r = bd['r']
                if w == 'N' and r[0] - 30 <= x <= r[2] + 30 and -10 <= y - r[3] <= 90: return bd['id']
                if w == 'S' and r[0] - 30 <= x <= r[2] + 30 and -10 <= r[1] - y <= 90: return bd['id']
                if w == 'W' and r[1] - 30 <= y <= r[3] + 60 and -10 <= x - r[2] <= 90: return bd['id']
                if w == 'E' and r[1] - 30 <= y <= r[3] + 60 and -10 <= r[0] - x <= 90: return bd['id']
            return None
        for p_ in allout:
            if not p_.get('wall'): F('O5 not against a wall', 'auto', 'fail', p_['who'], p_['st'], 'no wall declared'); continue
            if not wall_ok(p_): F('O5 not against a wall', 'auto', 'warn', p_['who'], p_['st'], 'declared wall %s at %s but no C2W.bld building edge within 90px on that side (a stall/fence/canal-rail wall is not in C2W.bld: confirm on the sprite sheet)' % (p_['wall'], [p_['x'], p_['y']]))
            else: P('O5')
        # ------------------------------------------------------------------ B: talk bubble over the head (registered town people)
        seenb = set()
        for e in live:
            if e['who'] in seenb or not registered.get(e['who']): continue
            seenb.add(e['who'])
            await put(pg, e['x'], e['y'] + 70); await pg.wait_for_timeout(900)
            await J(pg, "try{W.tagSig='';tagsBuild()}catch(e){};1"); await pg.wait_for_timeout(300)
            r = await JA(pg, JS.BUBBLE + "('%s')" % e['who'])
            if not isinstance(r, dict) or r.get('err'): F('B1 talk bubble missing/unmeasured', 'auto', 'warn', e['who'], 'town', r); continue
            if not (0 <= r['gap'] <= CH['bubble_gap_max'] and abs(r['dx']) <= CH['bubble_dx_max']): F('B1 talk bubble not centred just above the head', 'auto', 'fail', e['who'], 'town', r)
            else: P('B1')
        # ------------------------------------------------------------------ H2: a painted-in held item belongs to one person
        _seen_held = {}
        _seated = set(str(x).lower() for x in (CH.get('seated_props') or []))   # GGD-309: table / game props (kabu cards, a Showdown handheld) are not held items and may repeat
        for who_, item_ in sorted((CH.get('painted_held') or {}).items()):
            if str(item_).lower() in _seated: continue
            _seen_held.setdefault(str(item_).lower(), []).append(who_)
        for item_, ws_ in sorted(_seen_held.items()):
            if len(ws_) > 1: F('H2 held item shared by 2+ people', 'auto', 'fail', ', '.join(ws_), '-', 'every one holds "%s"; a hand-held item is unique to its person (only a boss possessed look may repeat)' % item_)
            else: P('H2')
        # ------------------------------------------------------------------ J1: an enemy type with a declared job carries a held item that shows it (Erik t2485u)
        # chapters.json enemy_jobs {id: job} and job_items {id: item}. The job item is the one exception to "a held item is unique" (every Rider Loader
        # carries a crate). It must never cover the face or the action: that part is checked by eye on the fig / idle / fight frames (MANUAL).
        # No-job enemies (Ch1 students, plain Riders / Suits / Booth Punks), citizens, staff and bosses must not be given one.
        _jobs = CH.get('enemy_jobs') or {}; _jit = CH.get('job_items') or {}
        for jid, job in sorted(_jobs.items()):
            installed = exists('world/%s_idle.webp' % jid) or exists('world/%s_fig.webp' % jid)
            if not installed: F('J1 job enemy not in the game yet', 'auto', 'info', jid, '-', 'declared job "%s"; checked once its sheets are installed' % job); continue
            if not str(_jit.get(jid) or '').strip(): F('J1 job enemy has no job item', 'auto', 'fail', jid, '-', 'declared job "%s" but no job_items entry: paint the held item that shows the job' % job)
            else:
                P('J1'); F('J1 job item must not cover the face or the action', 'manual', 'info', jid, '-', '%s carries "%s": look at its fig, idle and fight frames' % (jid, _jit[jid]))
        for jid in sorted(set(_jit) - set(_jobs)): F('J1 job item on an enemy with no declared job', 'auto', 'fail', jid, '-', 'carries "%s" but is not in enemy_jobs (no-job enemies, citizens, staff and bosses get no job item)' % _jit[jid])
        # ------------------------------------------------------------------ C: corruption follows the controller; exempt never turned
        exempt_cfg = re.compile(CH['exempt_re'])
        for w in sorted(everyone):
            ex_game = (ART.get(w) or {}).get('exempt')
            if exempt_cfg.match(w) and ex_game is False: F('C6 exempt person missing from the game exempt list', 'auto', 'warn', w, '-', 'the standard exempts them (%s) but FFF_ROSTER.exempt() returns false' % CH['exempt_doc'])
        def corr_check(rows, X, label):
            for r in rows:
                if r['exempt']:
                    if r['glow'] or r['terr']: F('C2 exempt person turned', 'auto', 'fail', r['who'], r['st'], '%s: glow=%s terr=%s' % (label, r['glow'], r['terr']))
                    continue
                if r['own']: continue
                if not r['alive']: F('C1 resident not present', 'auto', 'warn', r['who'], r['st'], label + ': registry resident has no live sprite'); continue
                want = r['slotOwner'] if r['slot'] else r['owner']
                if X is not None and want != X: F('C1 owner not following the controller', 'auto', 'fail', r['who'], r['st'], '%s: owner()=%s, expected %s' % (label, want, X))
                for hc in (r.get('held') or []):
                    ow = CH['possessed_held'].get(hc)
                    if ow != want: F('H2 held item not from the controlling boss', 'auto', 'fail', r['who'], r['st'], '%s: carries %s (%s look) but the controller is %s' % (label, hc, ow, want or 'nobody'))
                    else: P('H2')
                if (want or '') != (r['terr'] or '') or bool(want) != bool(r['glow']): F('C1 look does not follow the controller', 'auto', 'fail', r['who'], r['st'], '%s: controller=%s but sprite glow=%s terr=%s' % (label, want, r['glow'], r['terr']))
                else: P('C1')
                if want:
                    hit = [n for b_, n in CH['boss_names'].items() if b_ != want and re.search(n, r['line'], re.I)]
                    if hit: F('C3 wrong controller in corrupted lines', 'auto', 'fail', r['who'], r['st'], '%s: controller %s, line names %s: "%s"' % (label, want, hit, r['line'][:120]))
                    else: P('C3')
                    a = ART.get(r['who']) or {}
                    if a.get('poss') and r['mood'] != 'possessed': F('C1 possessed portrait not used', 'auto', 'fail', r['who'], r['st'], label + ': has a possessed bust but the line mood is "%s"' % r['mood'])
                elif r['mood'] == 'possessed': F('C1 freed person shows possessed portrait', 'auto', 'fail', r['who'], r['st'], label)
        corr_check(jl(await J(pg, JS.CORR)), None, 'fresh state')
        await put(pg, 2560, 2600)
        towns = {}
        for X in CH['controllers'] + [None]:
            await J(pg, JS.FORCE + '(%s)' % json.dumps(X)); await pg.wait_for_timeout(700)
            corr_check(jl(await J(pg, JS.CORR)), X, 'controller=%s' % X)
            if not A.quick and X in (CH['controllers'][-1], None):
                st = {}; await sweep_town(st, crops=False); towns[X] = st
                await J(pg, JS.FORCE + '(%s)' % json.dumps(X)); await pg.wait_for_timeout(500)
                corr_check(jl(await J(pg, JS.CORR)), X, 'controller=%s after a town walk' % X)
        await J(pg, JS.UNFORCE)
        def ppl(store): return sorted(set(e['who'] for e in store.values() if not e['hidden'] and not e['foe'] and not is_generic_enemy(e['who']) and roles.get(e['who']) != 'enemy'))
        b0 = ppl(TOWN)
        for X, st in towns.items():
            b1 = ppl(st); add = sorted(set(b1) - set(b0)); rem = sorted(set(b0) - set(b1))
            if add or rem: F('C4 takeover changes who is in town', 'auto', 'fail', ','.join(add + rem), 'town', 'controller=%s: added %s, removed %s (also catches non-permanent spawns between two walks)' % (X, add, rem))
            else: P('C4')
        for bo, en in (RO.get('CREW') or {}).items():
            want = CH['factions'].get(bo, {}).get('enemy')
            if want and en != want: F('C5 called-in faction wrong', 'auto', 'fail', bo, 'FFF_ROSTER.CREW', 'calls %s, standard says %s' % (en, want))
            else: P('C5')
        gc = M.get('turfCol') or {}
        for bo, v in CH['factions'].items():
            if gc and gc.get(v['gcol'], '').lower() != v['color'].lower(): F('C5 faction colour differs from the standard', 'auto', 'warn', bo, 'C2L_GCOL', 'game %s, standard %s' % (gc.get(v['gcol']), v['color']))
            elif gc: P('C5')
        for k, v in INSHOP.items():
            for pp in v.get('ppl', []):
                if pp['exempt']:
                    if pp['glow']: F('C2 exempt person turned', 'auto', 'fail', pp['who'], k, 'indoors')
                    continue
                if (v.get('ownerIn') or '') != (pp['terr'] or ''): F('C1 indoor look does not follow the building controller', 'auto', 'fail', pp['who'], k, 'ownerIn=%s terr=%s' % (v.get('ownerIn'), pp['terr']))
                else: P('C1')
        for room, els in ROOMS.items():
            for e in els:
                if e['glow'] and not e['foe'] and not e['hidden']:
                    if exempt_cfg.match(e['who']) or (ART.get(e['who']) or {}).get('exempt'): F('C2 exempt person turned', 'auto', 'fail', e['who'], room, 'census: glowing (%s)' % e['cls'])
                    elif e['who'] not in registered and not any(e['who'] == pp['who'] for v in INSHOP.values() for pp in v.get('ppl', [])): F('C1 turned outside the registry', 'auto', 'warn', e['who'], room, 'glowing sprite not driven by FFF_ROSTER/FFF_TERR (%s)' % e['cls'])
        # ------------------------------------------------------------------ A: art files
        inshop_ppl = set(pp['who'] for v in INSHOP.values() for pp in v.get('ppl', []))
        def ctrl_able(w): return roles.get(w) == 'citizen/staff' and not (ART.get(w) or {}).get('exempt') and not exempt_cfg.match(w) and (w in registered or w in inshop_ppl)
        for w in sorted(everyone):
            a = ART.get(w) or {}; role = roles.get(w)
            if role in ('citizen/staff', 'showdown player', 'sub-boss/lieutenant', 'boss') and not re.match(CH['no_portrait_re'], w):
                if not a.get('neutral') or not exists(a['neutral']): F('A1 neutral portrait missing', 'auto', 'fail' if (w in registered or role != 'citizen/staff') else 'warn', w, role, 'ptPaintUrl -> %r' % a.get('neutral'))
                else: P('A1')
            if ctrl_able(w):
                if not a.get('poss') or not exists(a['poss']): F('A2 possessed portrait missing', 'auto', 'fail', w, role, 'PT_POSS[%s] -> %r' % (a.get('pid'), a.get('poss')))
                else: P('A2')
        for k in boss_ids + lt_ids:
            nm = (chars.get(k) or {}).get('name', k); eye = bent.get(k); ef = (ART.get(k) or {}).get('eye')
            if not ef or not exists(ef): F('A3 eyes close-up missing', 'auto', 'fail', k, roles[k], '%s: BENT_BEAT -> %r, SPL eye strip -> %r' % (nm, eye, ef))
            else: P('A3')
            pid = (eye or '').replace('_eyes', '') or (ART.get(k) or {}).get('pid') or k
            his = [h for h in (M['ptHi'] or {}) if h.split('_')[0] in (pid, 'jr' + pid)]
            hp = ['portraits/%s_hi.webp' % h for h in his if exists('portraits/%s_hi.webp' % h)]
            if not hp: F('A4 hi-res portrait missing', 'auto', 'fail', k, roles[k], '%s: no portraits/%s_*_hi.webp in PT_HI' % (nm, pid))
            else: P('A4')
        for k in enemy_ids + boss_ids + lt_ids:
            a = ART.get(k) or {}; cel = a.get('cel'); z = a.get('zhi')
            if z:  # Ch2 path: ZHI detail bakes (scared hi / s1 + hurt) filmed by the double/triple close-up
                miss = [z[q] for q in ('hi', 'hurt', 's1') if not exists(z.get(q))]
                if miss: F('A5 combo close-up faces missing', 'auto', 'fail', k, 'enemy', 'ZHI[%s] files missing: %s' % (z['key'], miss))
                else: P('A5')
            elif cel:
                miss = [f for f in (cel['src'], 'world/celfoe_%s_face.webp' % cel['id'], 'world/celfoe_%s_pain.webp' % cel['id']) if not exists(f)]
                if miss: F('A5 combo close-up faces missing', 'auto', 'fail', k, 'enemy', 'missing %s' % miss)
                else: P('A5')
            else: F('A5 combo close-up art missing', 'auto', 'fail', k, 'enemy', 'no ZHI detail bake and no P2_CELFOE cel art: the double/triple close-up has no scared/hurt face')
            c = chars.get(k)
            if not c: F('E3 enemy has no character entry', 'auto', 'fail', k, 'enemy', 'CARD_DATA.chars has no %s' % k); continue
            if not c['figPath'] or not exists(c['figPath']): F('A6 battle figure missing', 'auto', 'fail', k, 'enemy', 'fig %s -> %r' % (c['fig'], c['figPath']))
            else: P('A6')
            others = set(d for kk, cc in chars.items() if kk != k and re.sub(r'g$', '', kk) != re.sub(r'g$', '', k) for d in cc['deck'])
            own = [d for d in c['deck'] if d not in others]
            if not (c['ncard'] or c['sig'] or own or any(re.search(r'elite', d, re.I) for d in c['deck'])): F('E3 no own move', 'auto', 'warn', k, roles.get(k), 'no card with ch=%s, no sig, every deck card is shared with another fighter: %s (standard: own move or an "Elite X" move)' % (k, c['deck']))
            else: P('E3')
        # ------------------------------------------------------------------ A7: every Chapter 2 enemy art id has the three close-up faces, no grit (GGD-343, Erik t2503u/t2504u)
        for sev, art, msg in a7_full_findings(SITE): F('A7 full roster: ' + msg.split(' (')[0][:48], 'auto', sev, art, 'enemy', msg)
        P('A7', len([a_ for a_ in a7_art_ids(SITE) if not any(x[1] == a_ for x in a7_full_findings(SITE))]))
        # ------------------------------------------------------------------ A8: hero-as-foe sparring faces (GGD-343, Erik approved)
        # Ryo and Aoi are the only people with a grit face. Every outfit set that has a hero foe face (world/celfoe_<ryo|aoi>[_<set>]_face.webp)
        # must also ship the stern pre-hit face _brace and the on-impact face _grit, so a new outfit cannot ship without them.
        import glob as _g
        for hz in ('ryo', 'aoi'):
            sets = sorted(set(re.sub(r'^celfoe_%s_?|_?face\.webp$' % hz, '', os.path.basename(f)) for f in _g.glob(os.path.join(SITE, 'world', 'celfoe_%s*_face.webp' % hz))))
            if '' not in sets: sets.insert(0, '')
            for st_ in sets:
                base = 'celfoe_%s%s' % (hz, ('_' + st_) if st_ else '')
                miss = [base + suf + '.webp' for suf in ('_brace', '_grit') if not exists('world/' + base + suf + '.webp')]
                if miss: F('A8 hero foe brace/grit face missing', 'auto', 'fail', hz, st_ or 'base', 'missing %s' % miss)
                else: P('A8')
        bal = open(os.path.join(SITE, 'docs', 'GAME_BALANCE.md'), encoding='utf-8').read() if os.path.isfile(os.path.join(SITE, 'docs', 'GAME_BALANCE.md')) else ''
        for k in enemy_ids + boss_ids:
            nm = (chars.get(k) or {}).get('name', '')
            keys = [k, nm] + re.findall(r'[A-Z\u00C0-\u024F][\w\u00C0-\u024F]+', re.sub(r'[\u201c\u201d"]', ' ', nm or ''))
            if bal and not any(q and len(q) > 2 and q in bal for q in keys): F('E4 not in GAME_BALANCE.md', 'auto', 'warn', k, '-', 'neither id nor name (%s) appears in docs/GAME_BALANCE.md' % nm)
        # ------------------------------------------------------------------ E1: enemy faction vs location
        def street_of(x, y):
            for sk, sv in turf.items():
                r = sv.get('r')
                if r and r[0] <= x <= r[2] and r[1] <= y <= r[3]: return sk
            return None
        ground = {}
        for g, sts in (RO.get('GROUND') or {}).items():
            for sk in sts: ground[sk] = g
        fac_of = {v['enemy']: b_ for b_, v in CH['factions'].items()}
        for b_, v in CH['factions'].items():
            for vid in v.get('variants', []): fac_of[vid] = b_
        for room, els in ROOMS.items():
            for e in els:
                if not e['foe'] or e['hidden']: continue
                fid = re.sub(r'(D|g)$', '', (e.get('dg') or {}).get('id') or e['who'])
                fb = fac_of.get(fid)
                if room == 'town':
                    if e['x'] is None: continue
                    sk = street_of(e['x'], e['y']); g = ground.get(sk) if sk else None
                    if g and fb and fb != g: F('E1 enemy outside its faction ground', 'auto', 'fail', e['who'], 'town:%s' % sk, '%s (%s) on %s ground (%s) at %s' % (fid, fb, g, sk, [e['x'], e['y']]))
                    elif g and fb: P('E1')
                else:
                    rinfo = next((r for r in M['rooms'] if r['k'] == room), {})
                    bo = rinfo.get('base'); bosl = None
                    if bo:
                        for b_, v in CH['factions'].items():
                            if re.search(v['name_re'], str(bo), re.I): bosl = b_
                    if bosl and fb and fb != bosl: F('E1 enemy outside its faction base', 'auto', 'fail', e['who'], room, '%s (%s) inside %s base' % (fid, fb, bosl))
                    elif bosl and fb: P('E1')
        # ------------------------------------------------------------------ E2: bumping into an enemy loads exactly that enemy
        if not A.quick:
            tried = set(); cand = []
            for room, els in ROOMS.items():
                for e in els:
                    if e['foe'] and not e['hidden'] and e.get('dg') and e['x'] is not None and e['dg']['id'] not in tried:
                        tried.add(e['dg']['id']); cand.append((room, e))
            for room, e in cand[:CH['fight_samples']]:
                try:
                    await go(pg, room, [e['x'], e['y'] + 160, 0])
                    q = "JSON.stringify((W.dgF||[]).filter(function(f){return f&&f.key==='%s'&&f.s&&f.s.el&&f.s.el.isConnected}).map(function(f){return [Math.round(f.s.x),Math.round(f.s.y),f.id]})[0]||null)" % e['dg']['key']
                    f = await J(pg, q)
                    if not f: F('E2 fight-load not tested', 'auto', 'info', e['who'], room, 'enemy %s not live after re-entry' % e['dg']['key']); continue
                    n0 = await J(pg, "window.__pcF.length")
                    for _ in range(12):
                        f = await J(pg, q)
                        if not f: break
                        await put(pg, f[0] + 8, f[1] + 4); await pg.wait_for_timeout(500)
                        if await J(pg, "window.__pcF.length") > n0 or await J(pg, INB): break
                    await pg.wait_for_timeout(1500)
                    fl = await J(pg, "JSON.stringify(window.__pcF.slice(%d))" % n0)
                    if not fl: F('E2 bump did not start a fight', 'auto', 'warn', e['who'], room, 'touching %s for 6s started no fight (check by hand)' % e['dg']['key'])
                    else:
                        g0 = [re.sub(r'g$', '', str(x)) for x in fl[0]['grp']]
                        if re.sub(r'g$', '', e['dg']['id']) not in g0: F('E2 fight loads a different enemy', 'auto', 'fail', e['who'], room, 'bumped %s, fight group %s' % (e['dg']['id'], fl[0]['grp']))
                        else: P('E2')
                    await drain(pg, 40); await J(pg, HUSH)
                except Exception as ex: F('E2 fight-load not tested', 'auto', 'info', e['who'], room, 'error %s' % ex)
        # ------------------------------------------------------------------ H: Showdown players (fresh state)
        await J(pg, "SAVE.hh=SAVE.hh||{};SAVE.hh.own=1;SAVE.hh.tip=1;save();1")  # a Chapter 2 player owns the handheld (as verify_4streets seeds it)
        for h in M['hh']:
            if not h['room']: F('H2 showdown player has no room', 'auto', 'warn', h['npc'], '-', h); continue
            tk = h['talk'] or [200, 400]
            await go(pg, h['room'], [tk[0] + 40, tk[1] + 60, 0])
            await pg.wait_for_timeout(700); await J(pg, "try{W.tagSig='';tagsBuild()}catch(e){};1"); await pg.wait_for_timeout(400)
            st = jl(await J(pg, "JSON.stringify({hs:(W.hhS||[]).filter(function(q){return q.s&&q.s.el&&q.s.el.parentNode}).map(function(q){return q.id}),tags:(W.tagL||[]).filter(function(t){return /:hh:%s$/.test(t.key)}).map(function(t){return t.el?t.el.className:''}),money:(function(){try{return FFF_HH.purse.money('%s')}catch(e){return null}})()})" % (h['k'], h['k'])))
            if h['k'] not in st['hs'] and CH.get('hh_seed', {}).get(h['k']):
                F('H2 showdown player story-gated (absent on a fresh Chapter 2 start)', 'auto', 'info', h['npc'], h['room'], 'absent until %s; box colour checked after seeding it' % CH['hh_seed'][h['k']])
                await J(pg, CH['hh_seed'][h['k']] + ";save();1"); await go(pg, 'town', [2560, 3300, 0])
                await go(pg, h['room'], [tk[0] + 40, tk[1] + 60, 0]); await pg.wait_for_timeout(700); await J(pg, "try{W.tagSig='';tagsBuild()}catch(e){};1"); await pg.wait_for_timeout(400)
                st = jl(await J(pg, "JSON.stringify({hs:(W.hhS||[]).filter(function(q){return q.s&&q.s.el&&q.s.el.parentNode}).map(function(q){return q.id}),tags:(W.tagL||[]).filter(function(t){return /:hh:%s$/.test(t.key)}).map(function(t){return t.el?t.el.className:''}),money:(function(){try{return FFF_HH.purse.money('%s')}catch(e){return null}})()})" % (h['k'], h['k'])))
            if h['k'] not in st['hs']: F('H2 showdown player absent', 'auto', 'warn', h['npc'], h['room'], st); continue
            if not st['tags']: F('H1 no challenger box', 'auto', 'fail', h['npc'], h['room'], st); continue
            gray = any('hhbk' in c for c in st['tags'])
            if (st['money'] or 0) > 0 and gray: F('H1 gray box while they still have money', 'auto', 'fail', h['npc'], h['room'], st)
            elif (st['money'] or 0) <= 0 and not gray: F('H1 gold box with no money', 'auto', 'fail', h['npc'], h['room'], st)
            else: P('H1')
            if not st['money']: F('H1 starts with no money', 'auto', 'fail', h['npc'], h['room'], st)
        await b.close(); srv.shutdown()
    # ---------------------------------------------------------------------- report + sheets
    import pcsheets
    sheets = pcsheets.build(OUT, SITE, roles, ART, chars, boss_ids + lt_ids, bent, M, SPR)
    rep = {'chapter': A.chapter, 'html': HTML, 'ran': time.strftime('%Y-%m-%d %H:%M %Z'), 'secs': int(time.time() - t0), 'sota_px': SOTA[0],
           'people': {r_: sorted([w for w in roles if roles[w] == r_]) for r_ in sorted(set(roles.values()))}, 'passes': PASS, 'findings': FIND, 'sheets': sheets, 'console_errors': errs[:30]}
    json.dump(rep, open(os.path.join(OUT, 'people_report.json'), 'w'), indent=1, ensure_ascii=False)
    md = ['# People check: Chapter %s' % A.chapter, '', 'Ran %s on %s (%ds). Sota painted height %.1fpx. Report-only.' % (rep['ran'], HTML, rep['secs'], SOTA[0] or 0), '']
    md.append('## People discovered'); md += ['- **%s** (%d): %s' % (r_, len(v), ', '.join(v)) for r_, v in rep['people'].items()]; md.append('')
    for sev in ('fail', 'warn', 'info'):
        fs = [f for f in FIND if f['sev'] == sev]
        md.append('## %s (%d)' % (sev.upper(), len(fs)))
        for f in sorted(fs, key=lambda f: f['rule']): md.append('- [%s] **%s** @ %s: %s' % (f['rule'], f['who'], f['where'], f['detail'] if isinstance(f['detail'], str) else json.dumps(f['detail'], ensure_ascii=False)))
        md.append('')
    md.append('## Passes'); md += ['- %s: %d' % (k, v) for k, v in sorted(PASS.items())]; md.append('')
    md.append('## Review sheets'); md += ['- %s' % s_ for s_ in sheets]; md.append('')
    md.append('## Manual items (not automated)'); md += ['- ' + m for m in CH['manual']]
    open(os.path.join(OUT, 'people_report.md'), 'w').write('\n'.join(md))
    L('DONE findings: fail=%d warn=%d info=%d' % tuple(len([f for f in FIND if f['sev'] == s_]) for s_ in ('fail', 'warn', 'info')), '->', OUT)
if A.a9_files is not None:
    for f_ in A.a9_files: print(os.path.basename(f_), a9lib.a9_measure(f_))
else:
    asyncio.run(main())
