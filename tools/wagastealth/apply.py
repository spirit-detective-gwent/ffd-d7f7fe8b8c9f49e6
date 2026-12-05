#!/usr/bin/env python3
"""Inject tools/wagastealth/ws.js (+ art.js spliced in at /*@ART@*/) into index.html right after /* TKQ_END */ (inside the world closure),
and patch the S2 Wagashi Row quest's journal / marker / stage for the 'wst' stealth stage. Idempotent."""
import pathlib
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'
here = root / 'tools/wagastealth'
js = (here / 'ws.js').read_text().replace('  /*@ART@*/\n', (here / 'art.js').read_text()).replace('  /*@BT@*/\n', (here / 'bt.js').read_text())
B, E = '/* WST_BEGIN */\n', '/* WST_END */\n'
s = idx.read_text()
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
PATCHES = [
  # the marker points at the Chuo Shotengai gate while the street is held
  ("    if (t === 'clash') { p = X3C; lab = 'Wagashi row'; }\n    return { qid: QID,",
   "    if (t === 'clash') { p = X3C; lab = 'Wagashi row'; }\n    if (t === 'wst') { p = [2560, 3236]; lab = 'Wagashi row'; } /* WST */\n    return { qid: QID,", 1),
  # the journal: one street-takeover step instead of the two waves + the clash
  ("    var w = { w1: 0, w2: 1, clash: 2, done: 3, sawshop: -1, open: -1 }[s]; if (w == null) w = -1; if (done) w = 3;\n",
   "    if (s === 'wst' || (done && root.FFF_WST && root.FFF_WST.did && root.FFF_WST.did())) { out.push({ lab: 'Take Wagashi Row from Masa\\u2019s Riders', state: done ? 'ok' : 'cur', hint: 'Through the Chu\\u014d Shotengai gate. Eight Riders. Stay out of their sight.' }); return out; } /* WST */\n    var w = { w1: 0, w2: 1, clash: 2, done: 3, sawshop: -1, open: -1 }[s]; if (w == null) w = -1; if (done) w = 3;\n", 1),
  ("state: done || s === 'sawshop' || s === 'w1' || s === 'w2' || s === 'clash' || s === 'done' ? 'ok'",
   "state: done || s === 'sawshop' || s === 'w1' || s === 'w2' || s === 'clash' || s === 'wst' || s === 'done' ? 'ok'", 1),
  ("r.hint = qOn() ? (stg() === 'clash' ? 'The middle of Wagashi row. Flip brings two.' : 'Wagashi row. Flip is on the Punk side.')",
   "r.hint = qOn() ? (stg() === 'wst' ? 'Wagashi row. The Chu\\u014d Shotengai gate.' : stg() === 'clash' ? 'The middle of Wagashi row. Flip brings two.' : 'Wagashi row. Flip is on the Punk side.')", 1),
]
for a, b, n in PATCHES:
    if b in s: continue
    c = s.count(a)
    assert c == n, (a[:60], c)
    s = s.replace(a, b)
m = '/* TKQ_END */\n'
i = s.index(m) + len(m)
s = s[:i] + B + js + ('\n' if not js.endswith('\n') else '') + E + s[i:]
idx.write_text(s)
print('injected', len(js), 'at', i)
