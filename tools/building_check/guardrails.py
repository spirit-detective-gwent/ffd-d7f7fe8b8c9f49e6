#!/usr/bin/env python3
"""Static guardrails for Chapter 1 and Chapter 2 (CH12-POLISH). No browser.

  python3 tools/building_check/guardrails.py [--site DIR]

FAILS when any of these regress:

- Masa's depot shows two Heat readouts, or a doorway sighting can add a Heat rank per man.
- Depot crew is spawned as one bulky c2_boso sheet at the street C2K scale, or patrols are a tight home radius instead of a phased loop.
- A depot loop is too short to walk behind a man (back-ambush).
- A base in buildings.json has no stage_floor line (a floating fighter would not fail the feet check).
- A world prop that is a vehicle or fixture has no solid footprint.
- The level curve HPC.lv = min(9, 5 + seals) is rewritten.
- Player-facing Fox Fire / Foxfire branding shows up in the polish markers.

Exit 1 on any FAIL. Warnings do not fail the run.
"""
import json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = sys.argv[sys.argv.index('--site') + 1] if '--site' in sys.argv else os.path.abspath(os.path.join(HERE, '..', '..'))
IDX = os.path.join(SITE, 'index.html')
src = open(IDX, encoding='utf-8').read()
buildings = json.load(open(os.path.join(HERE, 'buildings.json'), encoding='utf-8'))

FAILS, WARNS, PASSES = [], [], []

def add(st, name, info=''):
    (FAILS if st == 'FAIL' else WARNS if st == 'WARN' else PASSES).append(name)
    print('%s %s%s' % (st, name, (' :: ' + info) if info else ''), flush=True)

def has(needle, name, detail):
    add('PASS' if needle in src else 'FAIL', name, '' if needle in src else detail)

# --- Heat: one readout, paced call, not a per-man spike ---
has('depotOwns', 'heat/single_readout', 'the orange #nsHeat pill must hide while the depot readout (FFF_S2P5.depotHud) is up')
has("oldH.classList.remove('on')", 'heat/orange_pill_cleared', 'depotHud must clear #nsHeat.on')
has("setHeat(heat() + 1, 'spot:", 'heat/no_instant_spot', '') if False else None
add('FAIL' if "setHeat(heat() + 1, 'spot:" in src else 'PASS', 'heat/no_instant_per_man',
    '' if "setHeat(heat() + 1, 'spot:" not in src else 'a spot event still adds a Heat rank per man')
has('payHeat', 'heat/paced_call', 'Heat must rise through payHeat (one rank per room cooldown)')
has('AL_CD = 14', 'heat/room_cooldown', 'a room needs a cooldown so one doorway cannot climb 0 to 3')
has("setHeat(heat() - 1, 'los:", 'heat/cools_on_lost_sight', 'Heat must drop after sustained time unseen')
has("setHeat(heat() - 1, 'clear:", 'heat/cools_on_clean_clear', 'clearing a room before the call completes must cool Heat')

# --- Depot crew: standard sheets, Ryo-scale, phased loops ---
has("L: 'c2_rider_loader'", 'crew/loader_sheet', 'Rider Loader must spawn as c2_rider_loader')
has("M: 'c2_rider_mechanic'", 'crew/mechanic_sheet', 'Rider Mechanic must spawn as c2_rider_mechanic')
has('function depH(fid)', 'crew/dep_scale', 'depot height must go through depH, not the street C2K 1.15/1.20')
add('FAIL' if 'SPH * (C2K[fid] || C2K.c2_boso || 1.15)' in src else 'PASS', 'crew/no_bulky_c2k',
    '' if 'SPH * (C2K[fid] || C2K.c2_boso || 1.15)' not in src else 'depot spawn still uses the bulky C2K fallback')
has("function depH(fid) { if (fid === 'c2_boso') return SPH * 1.08; return SPH; }", 'crew/boso_matches_ryo', 'c2_bosoD uses SPH * 1.08 so the adult Dock Hand matches Ryo (GG-269 #1, Issue #50; the old NS.K 0.86 shrank him)')
has('if (q.dpLoop)', 'ambush/route_wraps', 'routeNext must wrap a depot loop so the man keeps walking and shows his back')
has('q.dpLoop && q.dpRoute', 'ambush/route_kept', 'routeOn must keep the authored loop instead of a 150px home radius')
has('dpPhase', 'ambush/phase_kept', 'each man keeps his phase on the loop so they do not restack after a scan')
has('return h >= 1 ? 1 : 0', 'crew/one_reinforcement', 'Wave 2 is one man on the loop, not a stack')

# geometry of the loops (back-ambush needs a real leg and space between men)
m = re.search(r'var ROUTES = DP\.ROUTES = \{', src)
routes = {}
if not m:
    add('FAIL', 'ambush/routes_present', 'DP.ROUTES block missing')
else:
    blk = src[m.end():m.end() + 2500]
    blk = blk.split('};', 1)[0]
    for rm in re.finditer(r'([a-z]+):\s*(\[(?:\s*\[[^\]]+\],?)*\s*\])', blk):
        pts = [(int(a), int(b)) for a, b in re.findall(r'\[(\d+),\s*(\d+)\]', rm.group(2))]
        routes[rm.group(1)] = pts
    need = ['dyard', 'dbay', 'dcold', 'dbike', 'dloft']
    missing = [k for k in need if k not in routes]
    add('FAIL' if missing else 'PASS', 'ambush/every_crew_room', 'missing ' + ','.join(missing) if missing else '%d loops' % len(routes))
    import math
    bad_leg, bad_gap = [], []
    for k, pts in routes.items():
        if len(pts) < 4:
            bad_leg.append('%s has %d corners' % (k, len(pts))); continue
        segs = []
        for i, a in enumerate(pts):
            b = pts[(i + 1) % len(pts)]
            segs.append(math.hypot(b[0] - a[0], b[1] - a[1]))
        if min(segs) < 80:
            bad_leg.append('%s shortest leg %.0f' % (k, min(segs)))
        per = sum(segs)
        # 3 men phased evenly: gap is perimeter/3 along the loop. A straight-line check of the phase points is the flank gap.
        gap = per / 3.0
        if gap < 140:
            bad_gap.append('%s phase gap %.0f' % (k, gap))
    add('FAIL' if bad_leg else 'PASS', 'ambush/legs_long_enough', '; '.join(bad_leg) or 'every leg >= 80px, 4 corners')
    add('FAIL' if bad_gap else 'PASS', 'ambush/men_spaced', '; '.join(bad_gap) or 'phase gap >= 140px so a back-ambush has room')

# regular enemies stay ambushable: only Giant refuses, and the cheap-shot gate still allows a lone man
has('Giant: { rig:', 'ambush/giant_refuses', 'Giant is the build that cannot be ambushed')
has("return !(q.boss || q.mini || q.c2boss || /^(mb|gouki)/.test(String(q.id || '')))", 'ambush/cheap_gate',
    'opnCheapFoe must still accept a lone regular and refuse only bosses, minis, mb_ and gouki')
bj = json.load(open(os.path.join(SITE, 'tools/body_builds/builds.json'), encoding='utf-8'))
giants = [k for k, v in (bj.get('types') or {}).items() if str(v.get('build', '')).lower() == 'giant']
# game ids tagged Giant are bosses / sub-bosses, not the regular list
regs = []
for g, ids in (bj.get('game_ids') or {}).items():
    t = (bj.get('types') or {}).get(g) or {}
    if str(t.get('build', '')).lower() == 'giant':
        continue
    if isinstance(ids, list):
        regs.extend(ids)
bossish = [i for i in regs if re.match(r'^(mb|mb2_|mb3_|gouki|c3_)', i)]
plain = [i for i in regs if i not in bossish]
add('PASS' if plain else 'FAIL', 'ambush/regulars_not_giant',
    'ambushable regular ids %d; sub-boss ids kept out of that list: %s' % (len(plain), ','.join(bossish[:8]) or 'none'))

# --- stage_floor on every base ---
def bases(tree, into):
    if not isinstance(tree, dict):
        return
    if tree.get('type') == 'base' and tree.get('name'):
        into.append(tree)
    for k, v in tree.items():
        if k.startswith('_') and k != '_ch1_hush':
            continue
        if isinstance(v, dict) and k != 'stakes':
            bases(v, into)
found = []
bases(buildings, found)
# also the ch1 hush block
for k, v in (buildings.get('_ch1_hush') or {}).items():
    if isinstance(v, dict) and v.get('type') == 'base':
        found.append(v)
missing_floor = [b.get('name') for b in found if not (b.get('stage_floor') or {}).get('enemy') or not (b.get('stage_floor') or {}).get('player')]
# de-dupe names
missing_floor = sorted(set(missing_floor))
add('FAIL' if missing_floor else 'PASS', 'stage_floor/every_base',
    'missing ' + '; '.join(missing_floor) if missing_floor else '%d bases declare enemy and player floor rows' % len({b.get('name') for b in found}))

# --- props: a vehicle or fixture is solid ---
PROP_RE = re.compile(r'bike|scooter|moped|motorcycle|cone|vend|pallet|jack|crate|counter|bench|desk|cabinet', re.I)
loose = []
def walk_props(o, bname):
    if isinstance(o, dict):
        if isinstance(o.get('props'), list) and o.get('name'):
            for p in o['props']:
                if not isinstance(p, dict):
                    continue
                if p.get('floor') or p.get('wall') or p.get('walkable') or p.get('sits_on') or p.get('cash'):
                    if p.get('walkable') and PROP_RE.search(p.get('id', '') + ' ' + p.get('is', '')):
                        loose.append('%s %s is walkable' % (o.get('name'), p.get('id')))
                    continue
                label = (p.get('id') or '') + ' ' + (p.get('is') or '')
                if not PROP_RE.search(label):
                    continue
                if not p.get('foot') and not p.get('bbox'):
                    loose.append('%s %s has no footprint' % (o.get('name'), p.get('id')))
        for v in o.values():
            if isinstance(v, (dict, list)) and v is not o.get('props'):
                walk_props(v, bname)
    elif isinstance(o, list):
        for v in o:
            walk_props(v, bname)
walk_props(buildings, '')
add('FAIL' if loose else 'PASS', 'props/fixtures_solid', '; '.join(loose[:8]) or 'vehicles and fixtures declare a footprint and are not walkable')

# --- do not touch the level curve ---
has('return Math.min(9, 5 + seals())', 'balance/hpc_lv_intact', 'HPC.lv must stay min(9, 5 + seals)')

# --- no retired title in the polish markers ---
pol = '\n'.join(l for l in src.splitlines() if 'CH12-POLISH' in l)
fox = re.findall(r'fox\s*fire|foxfire', pol, re.I)
add('FAIL' if fox else 'PASS', 'brand/no_fox_fire', ','.join(fox[:4]))

# --- hand-drawn world props, phone resolution, not the flat vector kit ---
PROP_FILES = ['jack', 'crate', 'cartons', 'pallet', 'cone', 'bike', 'bike_rider', 'scooter', 'vend']
try:
    from PIL import Image
except ImportError:
    Image = None
missing, fat = [], []
prop_dir = os.path.join(SITE, 'world', 'props')
for name in PROP_FILES:
    fp = os.path.join(prop_dir, name + '.webp')
    if not os.path.isfile(fp):
        missing.append(name); continue
    if Image:
        im = Image.open(fp)
        if max(im.size) > 320 or min(im.size) < 48:
            fat.append('%s %dx%d' % (name, im.size[0], im.size[1]))
add('FAIL' if missing else 'PASS', 'props/sprite_files', 'missing ' + ','.join(missing) if missing else '%d phone sprites' % len(PROP_FILES))
add('FAIL' if fat else 'PASS', 'props/phone_resolution', '; '.join(fat) or 'long edge <= 320')
for kind in ('jack', 'crate', 'cone', 'bike', 'vend'):
    needle = "FFF_PROPS.draw(g, '%s'" % kind
    add('PASS' if needle in src else 'FAIL', 'props/blit_' + kind, '' if needle in src else 'painter still has no sprite blit')
tip_ok = 'function helpBannerOff' in src and 'helpBannerOff(id)' in src and "helpBannerOff('')" in src
add('PASS' if tip_ok else 'FAIL', 'tips/close_on_room', '' if tip_ok else 'intGo and intExit must drop an open Help Index banner')
fox_icon = '\\ud83e\\udd8a' in src
add('FAIL' if fox_icon else 'PASS', 'brand/no_fox_icon', 'Help Index / Bond still use the fox emoji' if fox_icon else '')
lo_ok = 'n - last < 25' in src
add('PASS' if lo_ok else 'FAIL', 'tier/lo_30fps', '' if lo_ok else 'the low tier must keep its 30 fps cap')

print('VERDICT', 'FAIL' if FAILS else 'PASS', 'pass', len(PASSES), 'warn', len(WARNS), 'fail', len(FAILS))
sys.exit(1 if FAILS else 0)
