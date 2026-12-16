#!/usr/bin/env python3
"""Body types for the takedowns (Ernest t-bodytypes, Dec 15 2026).
Scans every enemy look in the game (IMG *_hurt sheets, players excluded), measures the stand frame's art (bodytypes_probe.js in the real page)
and sorts each into one of the four builds: Student / Adult / Heavy / Giant (slim and short -> Student, big -> Heavy, boss -> Giant; tools/body_builds/builds.json wins when present, see tools/move_check/body_import.py). Writes bodytypes.json + bodytypes.md and prints the FFF_BODY tag table.
  usage: bodytypes.py [--raw saved_probe.json]
Height is relative to Ryo: ff * k / (0.864 * chapter scale)  (Ryo's figure fills 235/272 = 0.864 of his cell; Ch2 crews are drawn at 1.15, Ch1 at 1).
"""
import json, subprocess, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
BOSS = {'c2_boss', 'gouki', 'mb2_sento', 'n13flip', 'c3_boss', 'kuroda', 'mb2_arcade', 'j6_dealer', 'c2_doorman'}
def probe():
    if '--raw' in sys.argv: return json.load(open(sys.argv[sys.argv.index('--raw') + 1]))
    out = subprocess.run(['/workspace/pwenv/bin/python3', 'cslab.py', 'x', 'EVAL', 'bodytypes_probe.js'], cwd=HERE, capture_output=True, text=True, timeout=300).stdout
    line = [l for l in out.splitlines() if l.startswith('EVAL ')][-1]; return json.loads(line[5:])
def build(e):
    m = e['m'] or {}; ff = m.get('ff', 0.86); base = 1.15 if e['ch'] == 2 else 1.0
    h = ff * e['k'] / (0.864 * base); g = max(m.get('shW', 0.32), m.get('hipW', 0.32))
    if e['key'] in BOSS or h >= 1.18: b = 'Giant'
    elif g >= 0.42 or (h >= 1.12 and g >= 0.40): b = 'Heavy'
    elif h < 0.9: b = 'Student'
    elif g < 0.30: b = 'Student'
    else: b = 'Adult'
    return b, round(h, 3), round(g, 3)
def main():
    rows = probe(); tab = []
    for e in sorted(rows, key=lambda e: (e['ch'], e['key'])):
        b, h, g = build(e); m = e['m'] or {}
        miss = [x for x in ('walk', 'lie', 'kn') if not e[x]]
        tab.append(dict(key=e['key'], ch=e['ch'], build=b, h_rel=h, girth=g, k=e['k'], ff=m.get('ff'), head_top=m.get('top'), head_w=m.get('head'), shoulder_y=m.get('shY'), shoulder_w=m.get('shW'), hip_w=m.get('hipW'), rig=e['vic'], missing=miss))
    json.dump(tab, open(HERE / 'bodytypes.json', 'w'), indent=1)
    md = ['| key | ch | build | height vs Ryo | girth | k | fill | head top | shoulder y | shoulder w | hip w | rig | missing |', '|' + '---|' * 13]
    for t in tab: md.append('| %s | %d | %s | %.2f | %.2f | %.3g | %s | %s | %s | %s | %s | %s | %s |' % (t['key'], t['ch'], t['build'], t['h_rel'], t['girth'], t['k'], t['ff'], t['head_top'], t['shoulder_y'], t['shoulder_w'], t['hip_w'], t['rig'], ','.join(t['missing']) or '-'))
    (HERE / 'bodytypes.md').write_text('\n'.join(md) + '\n')
    tags = {t['key']: [t['build'], t['ff']] for t in tab if t['ch'] in (1, 2) and t['build'] != 'Adult'}
    ffa = {t['key']: t['ff'] for t in tab if t['ch'] in (1, 2) and t['build'] == 'Adult'}
    js = ','.join('%s:%s' % (k, json.dumps(v, separators=(',', ':'))) for k, v in sorted(tags.items())) + ',' + ','.join('%s:%s' % (k, v) for k, v in sorted(ffa.items()))
    (HERE / 'bodytypes_tags.js').write_text('{' + js + '}')
    from collections import Counter
    print('builds', dict(Counter((t['ch'], t['build']) for t in tab))); print('missing', [(t['key'], t['missing']) for t in tab if t['missing']])
main()
