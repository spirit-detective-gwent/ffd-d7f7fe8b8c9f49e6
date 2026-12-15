#!/usr/bin/env python3
"""body_import.py: copies tools/body_builds/builds.json (the other bot's four-build table: Student / Adult / Heavy / Giant,
ambush flag, head / shoulder / feet points per enemy) into index.html as FFF_BODY.J, between /*@@BODYJ*/ and /*@@BODYJ_END*/.
FFF_BODY.of() then takes each enemy's build, ambush flag and fill (head->feet) from it instead of the measured T table.
Accepts a list of rows or a {key: row} map; field aliases: build|body|type, ambush|amb|can_ambush, shoulder|shoulders, body_w|width, cell_h.
  usage: body_import.py [--check]   (--check only prints what it would write; exit 2 when builds.json is not there yet)"""
import json, sys, re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]; SRC = ROOT / 'tools/body_builds/builds.json'
if not SRC.exists(): print('builds.json not present yet:', SRC.relative_to(ROOT)); sys.exit(2)
raw = json.load(open(SRC)); rows = raw.get('enemies', raw) if isinstance(raw, dict) else raw
if isinstance(rows, dict): rows = [dict(v, key=k) for k, v in rows.items()]
def pick(r, *ks):
    for k in ks:
        if k in r: return r[k]
J = {}
for r in rows:
    k = pick(r, 'key', 'id', 'look')
    if not k: continue
    J[k] = {kk: vv for kk, vv in dict(build=pick(r, 'build', 'body', 'type'), ambush=pick(r, 'ambush', 'amb', 'can_ambush'), head=pick(r, 'head'),
            shoulder=pick(r, 'shoulder', 'shoulders'), feet=pick(r, 'feet'), body_w=pick(r, 'body_w', 'width', 'bodyW'), cell_h=pick(r, 'cell_h', 'cellH')).items() if vv is not None}
txt = json.dumps(J, separators=(',', ':'))
print('rows', len(J), 'builds', sorted({v.get('build') for v in J.values() if v.get('build')}))
if '--check' in sys.argv: sys.exit(0)
p = ROOT / 'index.html'; s = p.read_text()
s2, n = re.subn(r'/\*@@BODYJ\*/.*?/\*@@BODYJ_END\*/', lambda m: '/*@@BODYJ*/ J: ' + txt + ' /*@@BODYJ_END*/', s, count=1, flags=re.S)
assert n == 1, 'marker missing'; p.write_text(s2); print('wrote FFF_BODY.J')
