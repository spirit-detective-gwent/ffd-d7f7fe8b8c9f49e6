#!/usr/bin/env python3
"""Inject tools/takeover/tk.js into index.html just before the FFF_LN block (inside the world closure). Idempotent."""
import sys, re, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'
js = (root / 'tools/takeover/tk.js').read_text()
B, E = '/* TKQ_BEGIN */\n', '/* TKQ_END */\n'
s = idx.read_text()
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
# ---- the fixed Punks order (FFF_TKQ.ORDER, Erik t1268u-t1270u): earlier chain modules ask root.FFF_TK_PRE(k) "may boss k's chain start?" ----
PRE = "(typeof root.FFF_TK_PRE === 'function' ? root.FFF_TK_PRE('%s') : %s)"
PATCHES = [
  ("function punkAfterSeal() { return on() && nailsRun() && !!E().seal_sento; }",
   "function punkAfterSeal() { return on() && nailsRun() && " + PRE % ('depot', '!!E().seal_sento') + "; } /* TKQ order */", 5),
  ("function p6Enter() { return on() && nailsRun() && !!E().seal_sento && p5Done(); }",
   "function p6Enter() { return on() && nailsRun() && " + PRE % ('game', '(!!E().seal_sento && p5Done())') + "; } /* TKQ order */", 1),
  ("if (st13() === 'done' && !NS().udon && nailsRun() && dist(r, 950, 3360) < 520)",
   "if (st13() === 'done' && !NS().udon && nailsRun() && " + PRE % ('sento', 'true') + " && dist(r, 950, 3360) < 520) /* TKQ order */", 1),
  ("own = 'arcade', order = ['depot', 'game', 'sento'];",
   "own = 'arcade', order = (root.FFF_TKQ && root.FFF_TKQ.ORDER) ? root.FFF_TKQ.ORDER.filter(function (k) { return k !== 'arcade'; }) : ['depot', 'game', 'sento']; /* TKQ order */", 1),
  ("function c2lRivals() { var own = c2lOwnLm(); return c2lKeys().filter(function (k) { return k !== own; }); }",
   "function c2lRivals() { var own = c2lOwnLm(); if (own === 'arcade' && window.FFF_TKQ && window.FFF_TKQ.ORDER) return window.FFF_TKQ.ORDER.filter(function (k) { return k !== own; }); return c2lKeys().filter(function (k) { return k !== own; }); } /* TKQ order */", 1),
  ("var others = (C2LMK || []).filter(function (q) { return q !== k; }).every(function (q) { return e['seal_' + q]; });",
   "if (k === 'arcade' && window.FFF_TKQ && window.FFF_TKQ.briefDue && window.FFF_TKQ.briefDue() >= 0) return null; /* TKQ: Nails' briefing is held inside his own arcade; the door must open for it */ var others = (C2LMK || []).filter(function (q) { return q !== k; }).every(function (q) { return e['seal_' + q]; });", 1),
  ("if (on() && !k && st13() === 'done' && !NS().udon && nailsRun()) return { qid: id || 'nq_udon',",
   "if (on() && !k && st13() === 'done' && !NS().udon && nailsRun() && " + PRE % ('sento', 'true') + ") return { qid: id || 'nq_udon', /* TKQ order */", 1),
  ("if (t.key.indexOf(':s2_stair') >= 0 || t.key.indexOf(':s2_talk_') >= 0 || t.key.indexOf(':s2_to_') >= 0) return room() === 'mina' || room() === 'mshop';",
   "if (t.key.indexOf(':s2_stair') >= 0 || (t.key.indexOf(':s2_talk_') >= 0 && !/:s2_talk_(kaji|sada)$/.test(t.key)) || t.key.indexOf(':s2_to_') >= 0) return room() === 'mina' || room() === 'mshop'; /* TKQ: the Minato filter hid Kaji's and Sada's Talk tags in their own rooms (soft-lock); their phase modules gate them */", 1),
]
for a, b, n in PATCHES:
    if b in s: continue  # already applied (b may contain a, so test b first: a re-run must change nothing)
    c = s.count(a)
    assert c == n, (a[:50], c)
    s = s.replace(a, b)
m = '\n/* FFF_LN: the Coin Laundry on Gym Lane'
i = s.index(m) + 1
s = s[:i] + B + js + ('\n' if not js.endswith('\n') else '') + E + s[i:]
idx.write_text(s)
print('injected', len(js), 'at', i)
