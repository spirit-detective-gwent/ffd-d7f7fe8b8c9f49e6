#!/usr/bin/env python3
"""Check a run_flow log for pop-ins / pop-outs. usage: analyze.py log.json yes|no|other"""
import json, sys
L = json.load(open(sys.argv[1])); mode = sys.argv[2]
res = []
def ok(n, c, d=''):
    res.append(c); print('PASS' if c else 'FAIL', n, d)
man = [(i, p['manScr'], p.get('fade'), p.get('cut')) for i, p in enumerate(L) if p.get('manScr')]
first = man[0] if man else None
if first:
    ok('spokesman first appears off the bottom/side of the screen (feet below the view or outside it)', first[1][1] > 844 + 60 or first[1][0] < -40 or first[1][0] > 430, first[1])
    last_i = man[-1][0]
    nxt = L[last_i + 1] if last_i + 1 < len(L) else None
    if mode == 'yes':
        ok('spokesman removed only while the screen is black (wfade up)', bool(L[last_i].get('fade') or (nxt and nxt.get('fade'))), {'fade': L[last_i].get('fade'), 'next': nxt and nxt.get('fade')})
    else:
        lm = man[-1][1]
        ok('spokesman leaves the screen before he is removed', lm[1] > 844 + 60 or lm[0] < -40 or lm[0] > 430, lm)
else:
    print('NOTE no spokesman sprite seen in log (kept man may be off-sampling)')
cut = [p for p in L if p.get('cutGo')]
if mode == 'yes':
    ok('cinematic 2 ran (Flip walked on)', any(p.get('flipScr') for p in L))
    fs = [p for p in L if p.get('flipScr')]
    ok('Flip first seen above the view (up the street)', fs and fs[0]['flipScr'][1] < 0, fs and fs[0]['flipScr'])
    ok('card shown', any(p.get('intro') for p in L))
    ok('Ryo never moved by the player during the scene', len({tuple(p['ryo']) for p in L if p.get('ryo')}) == 1)
bad = [p['t'] for p in L if p.get('cutGo') and not p.get('cut') and not p.get('dlg') and p.get('n13') == 'cut']
ok('input lock held through cinematic 2 (no W.cut gap)', not bad, bad[:5])
sys.exit(0 if all(res) else 1)
