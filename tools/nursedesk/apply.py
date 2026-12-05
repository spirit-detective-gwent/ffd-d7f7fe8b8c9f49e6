"""nurse-desk: exact-text-replace patch for index.html (run from the repo root; asserts each anchor is unique)."""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf8').read()
n_done = 0
def rep(old, new, name):
    global t, n_done
    c = t.count(old)
    assert c == 1, (name, c)
    t = t.replace(old, new, 1); n_done += 1

# 1. the walk home + side picker (placed right before npcTapAt)
rep("function npcTapAt(x, y) {",
r"""/* v6.5.77 nurse-desk (Erik, Dec 4): after a knockout wake / the first post-fight talk the nurse is left mid-room, in front of the dressing cart.
 * nurseGoHome: she walks (the drawn walk cycle, rAF only while she moves, no loop) back to her desk spot, D.nurse. Her Talk tag and taps
 * are off while she walks, so nothing grabs a tap on the way. nurseSides: the four spots beside her (right / left / above / below). */
function nurseHomeP() { var D = window.INT && INT.room; return D && D.nurse; }
function nurseGoHome(done) {
  var n = W.intNurse, D = INT.room, h = D && D.nurse, fin = function () { if (done) done(); };
  if (!n || !n.el || !n.el.isConnected || !W.inside || W.inside.id !== 'room' || !h || W.intBul || n.chk || n.homing) { fin(); return; }
  if (n.anim) { try { nurseAnimStop(true); } catch (e0) {} }
  var d0 = Math.hypot(n.x - h[0], n.y - h[1]);
  var face = function () { n.homing = 0; n.flip = false; if (n.el.dataset) delete n.el.dataset.flip; if (n.el.dataset && n.el.dataset.cel) waddle(n, 0, Math.PI / 2); else place(n, 0); ev('world:nurse:home'); };
  if (d0 < 6) { face(); fin(); return; }
  var pts = findPath(n.x, n.y, h[0], h[1]);
  if (!pts || !pts.length) { n.x = h[0]; n.y = h[1]; face(); fin(); return; } /* no route: she is simply back at her desk */
  pts = pts.filter(function (q) { return Math.hypot(q[0] - n.x, q[1] - n.y) > 1; }); pts.push([h[0], h[1]]);
  n.homing = 1; n.flip = false; if (n.el.dataset) delete n.el.dataset.flip; ev('world:nurse:homing');
  var i = 0, from = null, t0 = null, dur = 0, fa = 0, k = Math.max(0.05, cinK()), SP = 105, tok = n.homeTok = (n.homeTok | 0) + 1;
  (function st(ts) {
    if (n.homeTok !== tok || W.intNurse !== n || !n.el.isConnected) { if (n.homeTok === tok) n.homing = 0; return; }
    if (t0 == null) { if (i >= pts.length) { n.x = h[0]; n.y = h[1]; face(); fin(); return; } from = [n.x, n.y]; t0 = ts; dur = Math.max(40, Math.hypot(pts[i][0] - from[0], pts[i][1] - from[1]) / SP * 1000 * k); fa = Math.atan2(pts[i][1] - from[1], pts[i][0] - from[0]); }
    var f = Math.max(0, Math.min(1, (ts - t0) / dur)), px = n.x, py = n.y; n.x = from[0] + (pts[i][0] - from[0]) * f; n.y = from[1] + (pts[i][1] - from[1]) * f;
    waddle(n, Math.hypot(n.x - px, n.y - py), fa);
    if (f < 1) { requestAnimationFrame(st); return; }
    i++; t0 = null; if (i < pts.length) { requestAnimationFrame(st); return; }
    n.x = h[0]; n.y = h[1]; face(); fin(); })(performance.now());
}
/* the four spots beside her, nearest to Ryo first (a walkable one only); face = which way Ryo looks (0 down, 1 left, 2 right, 3 up) */
function nurseSides(n) { var c = [{ at: [n.x + 54, n.y + 6], face: 1 }, { at: [n.x - 54, n.y + 6], face: 2 }, { at: [n.x, n.y - 46], face: 0 }, { at: [n.x, n.y + 52], face: 3 }], r = W.ryo, ok = c.filter(function (q) { return okAt(q.at[0], q.at[1]); });
  if (!ok.length) ok = c; ok.sort(function (a, b) { return Math.hypot(a.at[0] - r.x, a.at[1] - r.y) - Math.hypot(b.at[0] - r.x, b.at[1] - r.y); }); return ok; }
/* a tap that lands inside another prop's box (the dressing cart, a machine) and nearer that prop's middle than her body belongs to the prop */
function nurseTapWins(x, y) { var n = W.intNurse, D = W.inside && INT[W.inside.id]; if (!n || !D || n.homing) return false; var dn = Math.hypot(x - n.x, y - (n.y - 45)), win = true;
  (D.spots || []).forEach(function (s) { if (s.id === 'nurse' || !s.r || !(x >= s.r[0] && x <= s.r[2] && y >= s.r[1] && y <= s.r[3])) return; if (Math.hypot(x - (s.r[0] + s.r[2]) / 2, y - (s.r[1] + s.r[3]) / 2) < dn) win = false; }); return win; }
function npcTapAt(x, y) {""", 'helpers')

# npcTapAt: the nurse tag loses a tap that belongs to a nearer prop
rep("if (!/(:n:|:stu:|^room:nurse$)/.test(t.key) || t.ax == null) return; var cx = t.x;",
    "if (!/(:n:|:stu:|^room:nurse$)/.test(t.key) || t.ax == null) return; if (t.key === 'room:nurse' && !nurseTapWins(x, y)) return; var cx = t.x;", 'npcTapAt')

# npcAt: nearest open side of her, not the old left/right-by-Ryo's-x guess
rep("function npcAt(s) { var n = W.intNurse; if (s && s.id === 'nurse' && n) { var l = W.ryo.x < n.x - 10; return { at: [n.x + (l ? -54 : 54), n.y + 6], face: l ? 2 : 1 }; } return s; }",
    "function npcAt(s) { var n = W.intNurse; if (s && s.id === 'nurse' && n) return nurseSides(n)[0]; return s; }", 'npcAt')

# intSpotAt: her sprite box does not eat a tap that belongs to the cart
rep("if (W.intNurse) { var n = W.intNurse; if (Math.abs(x - n.x) < 30 && y > n.y - 100 && y < n.y + 12) return D.spots.find(function (s) { return s.id === 'nurse'; }); }",
    "if (W.intNurse && !W.intNurse.homing) { var n = W.intNurse; if (Math.abs(x - n.x) < 30 && y > n.y - 100 && y < n.y + 12 && nurseTapWins(x, y)) return D.spots.find(function (s) { return s.id === 'nurse'; }); }", 'intSpotAt')

# tagDefs: the nurse's Talk circle is her whole body (any side), the walk-up spot is picked at tap time; no tag while she walks
rep("return L[s.id] && (s.id !== 'nurse' || W.intNurse) && true; })",
    "return L[s.id] && (s.id !== 'nurse' || (W.intNurse && !W.intNurse.homing)) && true; })", 'tagDefs filter')
rep("var na = npcAt(s), nmk = s.id === 'nurse' && typeof nurseMarkKind === 'function' ? nurseMarkKind() : '', mat = s.id === 'mat'; return { key:",
    "var na = npcAt(s), nmk = s.id === 'nurse' && typeof nurseMarkKind === 'function' ? nurseMarkKind() : '', mat = s.id === 'mat'; if (s.id === 'nurse' && W.intNurse) { na = { at: [W.intNurse.x, W.intNurse.y - 14], face: na.face }; } return { key:", 'tagDefs anchor')
rep("floor: mat ? 1 : 0, vm: s.id === 'vend'",
    "floor: mat ? 1 : 0, wk: s.id === 'nurse' ? function () { var q = nurseSides(W.intNurse)[0]; return q.at; } : null, nurseTag: s.id === 'nurse' ? 1 : 0, vm: s.id === 'vend'", 'tagDefs fields')
rep("lab: nmk || L[s.id], qm: nmk, walkUp: !!nmk,",
    "lab: nmk || L[s.id], qm: nmk, walkUp: !!nmk || s.id === 'nurse',", 'walkUp')
rep("R: mat ? 8 : (TAG_R[id] || 80), floor:", "R: mat ? 8 : s.id === 'nurse' ? 82 : (TAG_R[id] || 80), floor:", 'R')

# tagSig: no per-frame rebuild while she walks
rep("(W.intNurse ? 'n' + Math.round(W.intNurse.x) + ',' + Math.round(W.intNurse.y) : '')",
    "(W.intNurse ? W.intNurse.homing ? 'nh' : 'n' + Math.round(W.intNurse.x) + ',' + Math.round(W.intNurse.y) : '')", 'tagSig')

# tagTap / walkTo: walk to the nearest open side of her (computed now, not when the tag was built)
rep("var dest = t.obj ? (reachSide(t.obj, W.ryo.x, W.ryo.y) || [t.ax, t.ay]) : [t.ax, t.ay];",
    "var dest = t.wk ? t.wk() : t.obj ? (reachSide(t.obj, W.ryo.x, W.ryo.y) || [t.ax, t.ay]) : [t.ax, t.ay];", 'tagTap dest')
rep("else if (nt0) { goal.x = nt0.ax; goal.y = nt0.ay; ev('world:tap:npc:' + nt0.key); }",
    "else if (nt0) { var nw = nt0.wk ? nt0.wk() : null; goal.x = nw ? nw[0] : nt0.ax; goal.y = nw ? nw[1] : nt0.ay; ev('world:tap:npc:' + nt0.key); }", 'walkTo npc')

# hooks: she goes home when the scene that moved her is over
rep("scene('', mp(NURSE_TXT.wake2), function () { ev('world:room:wake:done'); W.dlg = false; }); };",
    "scene('', mp(NURSE_TXT.wake2), function () { ev('world:room:wake:done'); W.dlg = false; nurseGoHome(); }); };", 'hook roomIn wake')
rep("W.dlg = false; W.cut = false; ev('world:room:wake:done');\n          });\n        });\n      };",
    "W.dlg = false; W.cut = false; ev('world:room:wake:done'); nurseGoHome();\n          });\n        });\n      };", 'hook v630')
rep("ev('world:room:wake:done'); ev('world:energy:wake:done'); }); };",
    "ev('world:room:wake:done'); ev('world:energy:wake:done'); nurseGoHome(); }); };", 'hook energy')
rep("W.dlg = false; ev('world:nurse:first:done'); if (cxAdd('nurse', 2)) cxNote(['nurse']); }); }); }); };",
    "W.dlg = false; ev('world:nurse:first:done'); nurseGoHome(); if (cxAdd('nurse', 2)) cxNote(['nurse']); }); }); }); };", 'hook post')
open(P, 'w', encoding='utf8').write(t)
print('applied', n_done)
