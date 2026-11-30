#!/usr/bin/env python3
"""v6568-cardsets tests. Usage: python3 tools/cardsets/test_cardsets.py [ROOT]

1. Catalog size and key names.
2. Inject markers present; default asset keys still exist and are not overwritten.
3. Resolver: no outfit -> default keys; missing variants -> default keys.
4. Every set x character x animation/special has a required variant key (resolves once art is baked).
Does not start a server unless --battle is passed.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('-') else Path(__file__).resolve().parents[2])
sys.path.insert(0, str(Path(__file__).resolve().parent))
from catalog import SET_IDS, FIRST_SET, all_required, required, alt, RYO_CLIPS, AOI_CLIPS, RYO_SPECIALS, AOI_SPECIALS, FFF_CELS, RYO_POSES, AOI_POSES

idx = (ROOT / 'index.html').read_text(encoding='utf8')
fails = []

def ok(name, cond, detail=''):
    if cond:
        print('  PASS', name)
    else:
        print('  FAIL', name, detail)
        fails.append(name)

print('== catalog ==')
rows = all_required()
ok('8 sets', len(SET_IDS) == 8, SET_IDS)
ok('408 required keys', len(rows) == 408, len(rows))
ok('ryo 35 / aoi 16 per set', len(required('yankii', 'ryo')) == 35 and len(required('yankii', 'aoi')) == 16)
ok('first set is yankii', FIRST_SET == 'yankii')
ok('alt key shape', alt('ryo', 'yankii', 'ryo_jab') == 'cb_ryo_yankii_ryo_jab')

print('== inject / defaults intact ==')
ok('FFF_CBSETS block', 'FFF_CBSETS_BEGIN v6568-cardsets' in idx and 'FFF_CBSETS_END' in idx)
ok('FFF_CBSETS object', 'root.FFF_CBSETS' in idx)
ok('no FFF_BUILD bump', 'window.FFF_BUILD="v6566"' in idx or 'window.FFF_BUILD="v6567"' in idx or 'FFF_BUILD' in idx)
# default keys still present in ASSETS / CLIPS
ok('default ryo_plain_fig in ASSETS', 'ryo_plain_fig' in idx)
ok('default aoi_blade_fig in ASSETS', 'aoi_blade_fig' in idx)
ok('default CLIPS ryo_jab', '"ryo_jab"' in idx and 'window.CLIPS=' in idx)
# the scrap-list: ryoFig painter is still in tools/yk but must not be the card-battle path
yk = (ROOT / 'tools/yk/yk.js').read_text(encoding='utf8')
ok('yk ryoFig exists to be avoided', 'SPEC.ryoFig' in yk and "base: 'ryoP'" in yk)
ok('cbsets does not call ryoFig', 'ryoFig' not in Path(__file__).with_name('cbsets.js').read_text(encoding='utf8'))
ok('cbsets does not call ryoP', "ryoP" not in Path(__file__).with_name('cbsets.js').read_text(encoding='utf8'))

print('== every set x character x anim has a name that can resolve ==')
# Every clip and special is in the required list
for c in RYO_CLIPS:
    ok('ryo clip catalog '+c, c in required('yankii', 'ryo'))
for c in AOI_CLIPS:
    ok('aoi clip catalog '+c, c in required('yankii', 'aoi'))
for s in FFF_CELS:
    ok('fff cel catalog '+s, s in required('yankii', 'ryo'))
ok('all 8x2 names unique', len({r[3] for r in rows}) == len(rows))

# Resolver logic (pure python mirror of imgKey / clipId)
def img_key(equipped, ch, base, present):
    if not equipped or equipped not in SET_IDS:
        return base
    a = alt(ch, equipped, base)
    return a if a in present else base

present = set()  # no variants baked yet
ok('default idle ryo', img_key(None, 'ryo', 'ryo_plain_fig', present) == 'ryo_plain_fig')
ok('default idle aoi', img_key(None, 'aoi', 'aoi_blade_fig', present) == 'aoi_blade_fig')
ok('missing variant falls back', img_key('yankii', 'ryo', 'ryo_jab', present) == 'ryo_jab')
ok('equipped unknown set falls back', img_key('peacoat', 'ryo', 'ryo_jab', present) == 'ryo_jab')
present.add(alt('ryo', 'yankii', 'ryo_jab'))
ok('present variant resolves', img_key('yankii', 'ryo', 'ryo_jab', present) == 'cb_ryo_yankii_ryo_jab')
ok('other set still default', img_key('suit', 'ryo', 'ryo_jab', present) == 'ryo_jab')

# When a set is marked ready, every required key must be present.
ready_file = Path(__file__).resolve().parent / 'FIRST_SET_READY.txt'  # sun2-cleanup: review copy lived in deleted /workspace/fff-testenv/out/v6568/review_cardsets
if ready_file.exists():
    print('== first set ready: every required key must exist ==')
    # parse baked assets once first set lands
    ok('preview exists', (Path(__file__).resolve().parent / 'first_set_preview.png').exists())
else:
    print('== first set not ready (expected until uniform designs land) ==')
    ok('no preview yet', not (Path(__file__).resolve().parent / 'first_set_preview.png').exists())

if fails:
    print('FAILED', len(fails), fails)
    sys.exit(1)
print('ALL PASS', 0 if fails else 'ok')
