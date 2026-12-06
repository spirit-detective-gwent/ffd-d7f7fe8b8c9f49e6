#!/usr/bin/env python3
"""Inject tools/masastreets (ms.js + streets.js + twists + code-painted art, and one more copy of the Wagashi street engine as a factory)
into index.html right after /* WST_END */, and patch the takeover quest (tk.js block) so Masa's four streets run as stealth maps. Idempotent.
Run tools/wagastealth/apply.py first (this block sits after it)."""
import pathlib, json, base64, re
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'; here = root / 'tools/masastreets'; wsd = root / 'tools/wagastealth'
eng = (wsd / 'ws.js').read_text().replace('  /*@ART@*/\n', (wsd / 'art.js').read_text()).replace('  /*@BT@*/\n', (wsd / 'bt.js').read_text())
factory = 'function (__MSDEF) {\n' + eng + '\n}'
ART = {}
for st in ('bridge', 'minato', 'quay', 'approach'):
    g = here / 'gen'
    if not (g / (st + '_night.webp')).exists(): continue
    d = {}
    for k in ('night', 'red', 'bt'):
        f = g / ('%s_%s.webp' % (st, k))
        if f.exists(): d[k] = 'data:image/webp;base64,' + base64.b64encode(f.read_bytes()).decode()
    m = g / (st + '_meta.json')
    if m.exists(): d['wave'] = json.loads(m.read_text()).get('wave', [])
    ART[st] = d
pz = here / 'gen' / 'ryo_drop_default.webp'
if pz.exists(): ART['_ryo'] = {'drop': 'data:image/webp;base64,' + base64.b64encode(pz.read_bytes()).decode()}
tw = here / 'twists.js'
js = (here / 'ms.js').read_text()
js = js.replace('/*@MSART@*/null', json.dumps(ART, separators=(',', ':'))).replace('/*@ENGINE@*/null', factory)
js = js.replace('  /*@TWISTS@*/\n', tw.read_text() if tw.exists() else '').replace('  /*@STREETS@*/\n', (here / 'streets.js').read_text())
B, E = '/* MS_BEGIN */\n', '/* MS_END */\n'
s = idx.read_text()
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
PATCHES = [
  # no town-map crews (and so no bikes / vendor shout-outs) on Masa's four streets: they are stealth street maps now
  ("    if (qOn(QD)) { var d = depSt(); if (d === 'br')",
   "    if (qOn(QD) && !(root.FFF_MS && root.FFF_MS.live)) { var d = depSt(); if (d === 'br')", 1),
  # Masa's Riders always wear the orange look (c2_bosoD), never the Nails-purple look A (Erik t1452u): the crew-look picker honours FFF_LOOK while a street man is built
  ("  function pick(g) { var r = (nPick[g]++ * 2 + 1) % (GW[0] + GW[1]); return GV[g][r < GW[0] ? 0 : 1]; }",
   "  function pick(g) { if (root.FFF_LOOK && root.FFF_LOOK[g]) return root.FFF_LOOK[g]; /* MS */ var r = (nPick[g]++ * 2 + 1) % (GW[0] + GW[1]); return GV[g][r < GW[0] ? 0 : 1]; }", 1),
  # a street taken in its own room: the won flag + turf, quietly (the street already played its red wave), then the old chain
  ("  TK.takeStreet = takeStreet;\n",
   "  TK.takeStreet = takeStreet;\n  TK.quietTake = function (id) { if (stWon(id)) return false; T()['w_' + id] = 1; sv(); ev('world:tk:street:' + id); try { var Tf = root.FFF_C2TURF; if (Tf && Tf.Q && Tf.Q.P && !Tf.Q.P.some(function (r) { return r.join() === ZN[id].r.join(); })) Tf.Q.P.push(ZN[id].r.slice()); } catch (eT) {} quietWin(ZN[id].blk); sv(); return true; }; /* MS */\n  TK.advance = function (id) { advance(id); }; /* MS */\n", 1),
]
for a, b, n in PATCHES:
    if b in s: continue
    c = s.count(a)
    assert c == n, (a[:60], c)
    s = s.replace(a, b)
m = '/* WST_END */\n'
i = s.index(m) + len(m)
s = s[:i] + B + js + ('\n' if not js.endswith('\n') else '') + E + s[i:]
idx.write_text(s)
print('injected', len(js), 'at', i, 'streets', list(ART))
