#!/usr/bin/env python3
"""people_check S2 (proposed, GGD-309): every Ch2 NPC sheet must come from the Ch2 rig (cast2/cast3), or be listed as backlog.
A pixel heuristic cannot tell the old model from the rig (tested: it passes flat sheets), so S2 is provenance-based:
  S2a  every id in roster_ch2 is in rig[] (already Ch2 rig), redrawn{} (baked by the redraw tools) or backlog[] -> unknown ids FAIL (a new NPC must declare its rig)
  S2b  every redrawn{} sheet in the manifest is installed: sha256 of wt/world/<id>_<sheet>.webp equals the baked file's sha256 -> otherwise FAIL ('not installed')
  S2c  backlog[] must be empty at release time (--release) -> otherwise FAIL
Usage: people_check_S2.py [WT] [--manifest=rig_manifest.json] [--release]   (manifest is rig_manifest.json beside this file)
Output files are named <id>_<sheet>.webp under out_redraw/b*/ ; INSTALL copies them to wt/world/ under the same names."""
import sys, os, json, hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
WT = next((a for a in sys.argv[1:] if not a.startswith('--')), os.path.abspath(os.path.join(HERE, '..', '..')))
mf = next((a[11:] for a in sys.argv if a.startswith('--manifest=')), os.path.join(HERE, 'rig_manifest.json'))
M = json.load(open(mf)); release = '--release' in sys.argv; bad = 0
known = set(M['rig']) | set(M['redrawn']) | set(M['backlog'])
for i in M['roster_ch2']:
    if i not in known: print('FAIL S2a unknown rig source:', i); bad += 1
for i, d in sorted(M['redrawn'].items()):
    for sheet, sha in sorted(d.items()):
        f = os.path.join(WT, 'world', '%s_%s.webp' % (i, sheet))
        got = hashlib.sha256(open(f, 'rb').read()).hexdigest() if os.path.exists(f) else None
        if got != sha: print('FAIL S2b not installed:', i, sheet); bad += 1
if release:
    for i in M['backlog']: print('FAIL S2c still old-model:', i); bad += 1
print('S2: %d problem(s); rig=%d redrawn=%d backlog=%d' % (bad, len(M['rig']), len(M['redrawn']), len(M['backlog'])))
sys.exit(1 if bad else 0)
