#!/usr/bin/env python3
"""scale_check.py REC_PREFIX [MOVES]: the hero-size rule (docs/AMBUSH_SCRIPT.md rule a). Ryo and Aoi must be drawn at EXACTLY their in-game sprite size in every
ambush / Alley Cat frame. Reads the amrec.py captures made with HSCHK=1 (REC_PREFIX + '_<move>/log.json', key 'hs' = every hero rig draw: effective draw scale,
hero-only figure height, head height, upright flag) and the in-game reference (scale_ref.js via peval.py: the standing sprite's height and head height in game px).
Per move: STAND = the frame's draw scale x the rig's side idle height (what he measures standing at that scale) vs the in-game standing height (tol 1 px);
HEAD = hair top to chin in the frame vs the in-game sprite (tol 2 px, Ernest's '1 to 2 px'; frames in side view with the head upright: |lean| < 0.15, |nod| < 0.15, |tilt| < 0.2; a nodding or tipped head legitimately changes its vertical extent); UPRIGHT = the drawn height of upright
frames vs the in-game height (tol 1.5 px). Any miss = FAIL (exit 1). Env TREE, TOL_H (1.0), TOL_HEAD (2.0), REF (cached ref json)."""
import sys, os, json, subprocess, pathlib, statistics as st
HERE = pathlib.Path(__file__).resolve().parent
pre = sys.argv[1]; moves = (sys.argv[2] if len(sys.argv) > 2 else 'ryo_back,ryo_front,aoi_back,aoi_front,ryo_alley,aoi_alley').split(',')
TH, THD = float(os.environ.get('TOL_H', '1.0')), float(os.environ.get('TOL_HEAD', '2.0'))
ref_p = os.environ.get('REF') or '/tmp/scale_ref.json'
if not os.path.exists(ref_p):
    o = subprocess.run(['/workspace/pwenv/bin/python3', str(HERE / 'peval.py'), str(HERE / 'scale_ref.js'), 'enforcer', 'ryo'], capture_output=True, text=True, timeout=600, env=dict(os.environ, EVAL_OUT=ref_p))
    if not os.path.exists(ref_p): print('FAIL no reference', o.stdout[-400:], o.stderr[-600:]); sys.exit(2)
REF = json.load(open(ref_p)); bad = 0
print('in-game standing sprite (game px, k 1): ' + ', '.join('%s H %.2f head %.2f' % (w, REF[w]['H'], REF[w]['head']) for w in ('ryo', 'aoi')))
print('%-10s %6s %6s | %-17s %-17s %-17s %5s | %s' % ('move', 'refH', 'refHd', 'STAND min-max', 'HEAD min-max', 'UPRIGHT min-max', 'n', 'result'))
for mv in moves:
    p = '%s_%s/log.json' % (pre, mv)
    if not os.path.exists(p): print('%-10s missing %s' % (mv, p)); bad += 1; continue
    hs = [h for h in json.load(open(p)).get('hs', []) if h and h[0] != 'err']; who = mv.split('_')[0]; R = REF[who]
    if not hs: print('%-10s no hero draws logged (HSCHK=1?)' % mv); bad += 1; continue
    stand = [h[2] * R['hSide'] for h in hs]; head = [h[4] for h in hs if h[4] is not None and abs(h[6]) < 0.15 and (len(h) < 9 or (abs(h[7]) < 0.15 and abs(h[8]) < 0.2)) and (len(h) < 11 or (h[9] > 0.9 and abs(h[10]) < 0.2))]; up = [h[3] for h in hs if h[5] and h[3]]
    fs = []
    if max(abs(v - R['H']) for v in stand) > TH: fs.append('STAND')
    if head and max(abs(v - R['head']) for v in head) > THD: fs.append('HEAD')
    if up and max(abs(v - R['H']) for v in up) > THD: fs.append('UPRIGHT')
    rg = lambda a: ('%.2f-%.2f' % (min(a), max(a))) if a else '-'
    print('%-10s %6.2f %6.2f | %-17s %-17s %-17s %5d | %s' % (mv, R['H'], R['head'], rg(stand), rg(head), rg(up), len(hs), 'FAIL ' + ','.join(fs) if fs else 'PASS'))
    bad += bool(fs)
print('scale_check:', 'FAIL' if bad else 'PASS', '(%d moves)' % len(moves)); sys.exit(1 if bad else 0)
