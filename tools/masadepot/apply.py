#!/usr/bin/env python3
"""masa-depot: repaint + rescale Masa's 13-room depot (FFF_S2P5) in index.html.
Idempotent: re-running on a patched index.html is a no-op (marker check).
1) S2P5 room geometry x1.25 (1280x900 -> 1600x1125): RW/RH, the room tables (doors, spots, blocks,
   arrivals), Masa / clerk pins, popMasa / applyFateArt / takeSeal coordinates. Town coords (DEPOT_*) untouched.
2) Injects kit.js (FFF_MDEP_ART: code-painted rooms) and mdep.js (FFF_MDEP: wiring, sparkles,
   tap reactions, crew posts + fights, ambience, dark-spirit hooks) right after /* S2P5_END */.
"""
import re, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
IDX = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'index.html')
s = open(IDX, encoding='utf-8').read()
MARK = '/* MDEP_BEGIN'
K = 1.25
def sc(m):
    v = int(m.group(0))
    return str(int(round(v * K))) if v >= 40 else m.group(0)

if MARK not in s:
    b = s.index('/* S2P5_BEGIN'); e = s.index('/* S2P5_END */')
    P = s[b:e]
    a0 = P.index('  var RW = 1280, RH = 900;\n  var DEPOT_AT')
    a1 = P.index('  function goDoor(a)')
    span = P[a0:a1]
    out = []
    for ln in span.split('\n'):
        if 'DEPOT_' in ln:
            out.append(ln); continue
        if 'var RW = 1280, RH = 900;' in ln:
            out.append(ln.replace('var RW = 1280, RH = 900;', 'var RW = 1600, RH = 1125; /* masa-depot: x1.25 */')); continue
        # protect \uXXXX escapes, then scale integers >= 40
        parts = re.split(r'(\\u[0-9a-fA-F]{4})', ln)
        out.append(''.join(p if p.startswith('\\u') else re.sub(r'(?<![\w.])\d+(?![\w.])', sc, p) for p in parts))
    span2 = '\n'.join(out)
    P2 = P[:a0] + span2 + P[a1:]
    REP = [
        ("return { x: 540, y: 590, lab: 'Masa'", "return { x: 675, y: 738, lab: 'Masa'"),
        ("return { x: 640, y: 620, lab: 'Lift shutter'", "return { x: 800, y: 775, lab: 'Lift shutter'"),
        ("return { x: 640, y: 400, lab: 'The shutter'", "return { x: 800, y: 500, lab: 'The shutter'"),
        ("want = [540, 590, Math.PI / 2];", "want = [675, 738, Math.PI / 2];"),
        ("want = [640, 620, Math.PI / 2];", "want = [800, 775, Math.PI / 2];"),
        ("var CLK_AT = [550, 518];", "var CLK_AT = [688, 648];"),
        ("MASA = npc('mb2_depot', 640, 620, Math.PI / 2);", "MASA = npc('mb2_depot', 800, 775, Math.PI / 2);"),
        ("lieEl('mb2_depot', 640, 620,", "lieEl('mb2_depot', 800, 775,"),
        ("c2Walk(r, 640, 420, 150 /", "c2Walk(r, 800, 525, 150 /"),
        ("c2Face(r, 760, 180);", "c2Face(r, 950, 225);"),
    ]
    for a, c in REP:
        n = P2.count(a)
        if n != 1: sys.exit('anchor %r x%d' % (a, n))
        P2 = P2.replace(a, c)
    s = s[:b] + P2 + s[e:]
    kit = open(os.path.join(HERE, 'kit.js'), encoding='utf-8').read()
    mdep = open(os.path.join(HERE, 'mdep.js'), encoding='utf-8').read()
    inj = '/* MDEP_BEGIN masa-depot (tools/masadepot) */\n' + kit.rstrip() + '\n' + mdep.rstrip() + '\n/* MDEP_END */\n'
    e2 = s.index('/* S2P5_END */') + len('/* S2P5_END */\n')
    s = s[:e2] + inj + s[e2:]
    open(IDX, 'w', encoding='utf-8').write(s)
    print('patched')
else:
    # refresh the injected kit/mdep only (lets the art iterate without re-scaling)
    kit = open(os.path.join(HERE, 'kit.js'), encoding='utf-8').read()
    mdep = open(os.path.join(HERE, 'mdep.js'), encoding='utf-8').read()
    b = s.index(MARK); e = s.index('/* MDEP_END */\n') + len('/* MDEP_END */\n')
    inj = '/* MDEP_BEGIN masa-depot (tools/masadepot) */\n' + kit.rstrip() + '\n' + mdep.rstrip() + '\n/* MDEP_END */\n'
    s = s[:b] + inj + s[e:]
    open(IDX, 'w', encoding='utf-8').write(s)
    print('refreshed')

# dark-spirit pass: FFF_DSP (tools/masadepot/dspirit.js) goes at the end of the world closure, so it wraps every base module
s = open(IDX, encoding='utf-8').read()
dsp = open(os.path.join(HERE, 'dspirit.js'), encoding='utf-8').read()
blk = '/* DSP_BEGIN dark-spirit pass (tools/masadepot) */\n' + dsp.rstrip() + '\n/* DSP_END */\n'
if '/* DSP_BEGIN' in s:
    b = s.index('/* DSP_BEGIN'); e = s.index('/* DSP_END */\n') + len('/* DSP_END */\n'); s = s[:b] + blk + s[e:]
else:
    anc = '/* CHAL_END */\n'  # the last module inside the world closure (c2S, c2BossOut, ... are closure-scoped)
    if s.count(anc) != 1: sys.exit('dsp anchor')
    i = s.index(anc) + len(anc); s = s[:i] + blk + s[i:]
open(IDX, 'w', encoding='utf-8').write(s)
print('dsp in')

# the battle-closure shim for FFF_DSP: the source check before the wisp / seal smoke, and the plain wisp exported for the map
s = open(IDX, encoding='utf-8').read()
shim = ("/* DSP_UI_BEGIN */ (function () { var sw = spiritWisp, ss = sealSmoke, U = root.FFF_UI;\n"
  "  spiritWisp = function (r, big, tag) { if (U.dspSrc && U.dspSrc(ST)) { ev('wisp:skip:src'); return null; } return sw.apply(this, arguments); };\n"
  "  sealSmoke = function (side) { if (U.dspSrc && U.dspSrc(ST)) { ev('c2:seal:smoke:skip:src'); return; } return ss.apply(this, arguments); };\n"
  "  U.wisp = function (r, big, tag) { return sw(r, big, tag); }; })(); /* DSP_UI_END */\n")
if '/* DSP_UI_BEGIN */' in s:
    b = s.index('/* DSP_UI_BEGIN */'); e = s.index('/* DSP_UI_END */\n') + len('/* DSP_UI_END */\n'); s = s[:b] + shim + s[e:]
else:
    anc = '\nroot.FFF_UI = { holdShow: holdShow,'
    if s.count(anc) != 1: sys.exit('dsp ui anchor')
    i = s.index('\n', s.index(anc) + 1) + 1; s = s[:i] + shim + s[i:]
open(IDX, 'w', encoding='utf-8').write(s)
print('dsp ui in')
