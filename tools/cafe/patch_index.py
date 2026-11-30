#!/usr/bin/env python3
"""v6568-cafe (Erik t722u): patch index.html in this worktree. Idempotent."""
from pathlib import Path
import sys
p = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/cafe') / 'index.html'
src = p.read_text()
orig = src
subs = []

def rep(old, new, label):
    global src
    if new.strip() in src and old not in src:
        print('skip (already applied)', label)
        return
    n = src.count(old)
    if n != 1:
        raise SystemExit('expected 1 occurrence of %s, found %d' % (label, n))
    src = src.replace(old, new, 1)
    print('ok', label)

rep(
    "var GRD_T = { sp: 58, pause: 1.3, look: 0.5, turn: 0.55, t: 0.55, carryR: 1.25, carryT: 0.5, peek: 80, team: 4, bark: 1.6 };",
    "var GRD_T = { sp: 81, tell: 0.3, look: 1.0, turn: 0.55, t: 0.55, carryR: 1.25, carryT: 0.5, peek: 80, team: 4, bark: 1.6 }; /* t722u: 1.4x walk, look-back 1.0 s telegraphed 0.3 s */",
    'GRD_T')

rep(
    """/* ---- GGD-89 room guards (v6.5.66; t583u patrol). One per crate room, part of the main quest only. He walks a loop round the room
 * (CAF_GRD[k].pts, picture px) and stops at each corner: a look-around (GRD_T.pause, +-GRD_T.look rad), then a turn to the next leg.
 * Sight is the normal seeK/susStep (vision cone, "?" then "!"), with his own NOTICE (q.N); the cone element follows his spot and
 * facing. Props block his line of sight (losClear), so the furniture is cover. Doorway landings are safe to peek from (grdPeek).
 * SPOTTED ("!"): he barks for backup and 4 more (CAF_FOES) burst in through the doors; touching any of them is ONE fight of 5
 * (guard + 4, the normal group fight). Reached from behind unseen: a solo fight with him. A win resolves him (S.f['g'+room]); a flee or
 * a lost chase sends the backups away and him back to his loop. No roamers ever in his room (t583u). Everything here runs inside
 * dgFrame, which only runs while you are in a Cafeteria room: no new always-on loop. */""",
    """/* ---- GGD-89 room guards (v6.5.66; t583u patrol; t722u look-back). One per crate room, part of the main quest only. He walks a
 * loop (CAF_GRD[k].pts) at GRD_T.sp (1.4x the old 58). At each corner he telegraphs (~0.3 s "?" / head-turn), then turns around
 * and looks back (the cone sweeps behind) for GRD_T.look, then turns to the next leg. Sight is the normal seeK/susStep; the cone
 * follows his spot and facing. Props are cover (losClear). Doorway landings are safe to peek from (grdPeek). FIRST SPOT ("!"):
 * he barks for backup and 4 more (CAF_FOES) burst in (unchanged). SECOND SPOT (S.sp[key] after a flee / re-entry): the same
 * call, persisted in the save. Reached from behind unseen: a solo fight. A win resolves him (S.f['g'+room]) and grdConeOff
 * removes the cone (and it stays gone on leave / re-enter / reload). A flee or a lost chase sends the backups away and him
 * back to his loop. No roamers ever in his room. Everything here runs inside dgFrame: no new always-on loop. */""",
    'guard comment')

# cone off helper — insert just before grdCone
rep(
    "function grdCone(f) { var e = document.createElement('i'), R = f.N0.r; e.className = 'wgcone';",
    "function grdConeOff(f) { if (!f) return; var e = f.cone; f.cone = null; f.N = null; f._ck = ''; if (e) { try { e.remove(); } catch (eC) {} } ev('world:cafe:guard:coneoff:' + (f.key || '')); }\n"
    "function grdCone(f) { var e = document.createElement('i'), R = f.N0.r; e.className = 'wgcone';",
    'grdConeOff')

# persist spot count in grdCall; keep first-spot bark+backups
rep(
    "function grdCall(f) { var R = CAFG[cafRoom()], doors = (f.peek || []).slice(); f.team = f.key; f.spot = 1; ev('world:cafe:guard:spot:' + f.key);",
    "function grdCall(f) { var R = CAFG[cafRoom()], doors = (f.peek || []).slice(); f.team = f.key; f.spot = 1;\n"
    "  var S = cafS(); S.sp = S.sp || {}; S.sp[f.key] = (S.sp[f.key] | 0) + 1; save(); ev('world:cafe:guard:spot:' + f.key + ':' + S.sp[f.key]);",
    'grdCall spot count')

# look-back step + telegraph
old_step = """function grdHome(f) { f.st = 'grd'; f.ph = 'look'; f.gT = GRD_T.pause; f.lk0 = f.fa; f.turn = null; f.rp = null; f.sus = 0; f.qm = 0; f.s.runK = 0; if (f.team) grdDismiss(f); f._ck = ''; grdConeSet(f); ev('world:cafe:guard:home:' + f.key); }
/* the loop: walk to the next corner, look around, turn to the next leg */
function grdStep(f, dt) { if (f.hold) return 0; var P = f.pts, s = f.s;
  if (f.ph === 'walk') { var t = P[f.pi], dx = t[0] - s.x, dy = t[1] - s.y, dd = Math.hypot(dx, dy), st = GRD_T.sp * dt;
    if (dd <= st) { s.x = t[0]; s.y = t[1]; f.ph = 'look'; f.gT = GRD_T.pause; f.lk0 = f.fa; ev('world:cafe:guard:corner:' + f.key + ':' + f.pi); return dd; }
    s.x += dx / dd * st; s.y += dy / dd * st; f.fa = Math.atan2(dy, dx); if (Math.abs(dx) > 2) s.flip = dx < 0; return st; }
  if (f.ph === 'look') { f.gT -= dt; f.fa = f.lk0 + Math.sin((1 - Math.max(0, f.gT) / GRD_T.pause) * Math.PI * 2) * GRD_T.look; if (f.gT > 0) return 0;
    var n = (f.pi + 1) % P.length; f.turn = { a0: f.lk0, d: angD(Math.atan2(P[n][1] - s.y, P[n][0] - s.x), f.lk0), t: 0 }; f.pi = n; f.ph = 'turn'; return 0; }
  if (f.turn) { f.turn.t += dt; var u = Math.min(1, f.turn.t / GRD_T.turn); f.fa = f.turn.a0 + f.turn.d * u; if (u >= 1) { f.turn = null; f.ph = 'walk'; } } else f.ph = 'walk'; return 0; }"""

new_step = """function grdTell(f) { if (f._told) return; f._told = 1; if (typeof bubbleOn === 'function') bubbleOn(f.s, '?'); ev('world:cafe:guard:tell:' + f.key); }
function grdHome(f) { f.st = 'grd'; f.ph = 'tell'; f.gT = GRD_T.tell; f.lk0 = f.fa; f._told = 0; f.turn = null; f.rp = null; f.sus = 0; f.qm = 0; f.s.runK = 0; if (f.team) grdDismiss(f); f._ck = ''; grdConeSet(f); grdTell(f); ev('world:cafe:guard:home:' + f.key); }
/* the loop: walk to the next corner, telegraph, look back (cone sweeps behind), turn to the next leg */
function grdStep(f, dt) { if (f.hold) return 0; var P = f.pts, s = f.s;
  if (f.ph === 'walk') { var t = P[f.pi], dx = t[0] - s.x, dy = t[1] - s.y, dd = Math.hypot(dx, dy), st = GRD_T.sp * dt;
    if (dd <= st) { s.x = t[0]; s.y = t[1]; f.ph = 'tell'; f.gT = GRD_T.tell; f.lk0 = f.fa; f._told = 0; grdTell(f); ev('world:cafe:guard:corner:' + f.key + ':' + f.pi); return dd; }
    s.x += dx / dd * st; s.y += dy / dd * st; f.fa = Math.atan2(dy, dx); if (Math.abs(dx) > 2) s.flip = dx < 0; return st; }
  if (f.ph === 'tell') { f.gT -= dt; f.fa = f.lk0 + angD(f.lk0 + Math.PI, f.lk0) * (0.2 * (1 - Math.max(0, f.gT) / GRD_T.tell)); if (f.gT > 0) return 0;
    f.ph = 'look'; f.gT = GRD_T.look; f.lkBack = f.lk0 + angD(f.lk0 + Math.PI, f.lk0); return 0; }
  if (f.ph === 'look') { f.gT -= dt; var tot = GRD_T.look, u = 1 - Math.max(0, f.gT) / tot, sw = 0.35 / tot;
    if (u < sw) f.fa = f.lk0 + (f.lkBack - f.lk0) * (u / sw);
    else f.fa = f.lkBack + Math.sin((u - sw) / Math.max(1e-3, 1 - sw) * Math.PI) * 0.18;
    if (f.gT > 0) return 0;
    var n = (f.pi + 1) % P.length; f.turn = { a0: f.fa, d: angD(Math.atan2(P[n][1] - s.y, P[n][0] - s.x), f.fa), t: 0 }; f.pi = n; f.ph = 'turn'; return 0; }
  if (f.turn) { f.turn.t += dt; var u = Math.min(1, f.turn.t / GRD_T.turn); f.fa = f.turn.a0 + f.turn.d * u; if (u >= 1) { f.turn = null; f.ph = 'walk'; } } else f.ph = 'walk'; return 0; }"""

rep(old_step, new_step, 'grdHome/grdStep look-back')

rep(
    "function cafS() { var o = dgS('cafe'); ['e', 'v', 'vm', 'kit', 'cr', 'f'].forEach(function (q) { o[q] = o[q] && typeof o[q] === 'object' ? o[q] : {}; }); return o; }",
    "function cafS() { var o = dgS('cafe'); ['e', 'v', 'vm', 'kit', 'cr', 'f', 'sp'].forEach(function (q) { o[q] = o[q] && typeof o[q] === 'object' ? o[q] : {}; }); return o; }",
    'cafS.sp')

rep(
    "function cafPop() { var I = W.inside, D = INT[I.id], k = D.cafe, R = CAFG[k], S = cafS(), b = beaten('mb_cafe'); W.dgF = []; W.dgRelay = null; W.libN = {}; W.artW = []; W.cafCr = null;",
    "function cafPop() { var I = W.inside, D = INT[I.id], k = D.cafe, R = CAFG[k], S = cafS(), b = beaten('mb_cafe'); W.dgF = []; W.dgRelay = null; W.libN = {}; W.artW = []; W.cafCr = null;\n"
    "  try { if (layer) layer.querySelectorAll('.wgcone').forEach(function (e) { e.remove(); }); } catch (eCone) {}",
    'cafPop clear cones')

rep(
    "function cafCarryEl() { var r = W.ryo, e = r.el && r.el.querySelector('.wcarry'); if (W.carry && !e && r.el) { e = document.createElement('b'); e.className = 'wcarry'; e.style.backgroundImage = 'url(' + IMG.cf_crate + ')'; r.el.appendChild(e); } else if (!W.carry && e) e.remove(); }",
    "function cafCarryEl() { var r = W.ryo, e = r.el && r.el.querySelector('.wcarry'), who = r && r.el && (r.el.getAttribute('data-who') || 'ryo'), sheet = who + '_carry';\n"
    "  var useSheet = W.carry && String(W.carry).indexOf('h:') !== 0 && IMG[sheet];\n"
    "  if (useSheet) { if (e) e.remove(); if (r) { r.sheet = null; place(r, 0); } return; }\n"
    "  if (W.carry && !e && r.el) { e = document.createElement('b'); e.className = 'wcarry'; e.style.backgroundImage = 'url(' + IMG.cf_crate + ')'; r.el.appendChild(e); } else if (!W.carry && e) e.remove();\n"
    "  if (r && !W.carry) { r.sheet = null; place(r, 0); } }",
    'cafCarryEl sheet')

rep(
    "fs.forEach(function (f) { f.s.el.classList.add('out'); setTimeout(function () { f.s.el.remove(); }, 600); W.dgF.splice(W.dgF.indexOf(f), 1); });",
    "fs.forEach(function (f) { if (typeof grdConeOff === 'function') grdConeOff(f); f.s.el.classList.add('out'); setTimeout(function () { f.s.el.remove(); }, 600); W.dgF.splice(W.dgF.indexOf(f), 1); });",
    'dgAfter cone off')

rep(
    "var sh = (s.el.getAttribute('data-who') || 'ryo') + (s.rdy ? '_rdy' : s.run ? '_jog' : '_walk');",
    "var whoG = s.el.getAttribute('data-who') || 'ryo', holdK = (W.carry && s === W.ryo) ? (String(W.carry).indexOf('h:') === 0 ? 'hcarry' : 'carry') : null; if (holdK && !IMG[whoG + '_' + holdK]) holdK = null; var sh = whoG + (s.rdy ? '_rdy' : s.run ? '_jog' : holdK ? '_' + holdK : '_walk');",
    'place() carry gait')

rep(
    "var OF_KEYS = ['hoodie', 'rider', 'suit', 'sukajan'], OF_SH = ['walk', 'jog', 'rdy', 'kn', 'amb', 'ambv'], OF_BASE = {};",
    "var OF_KEYS = ['hoodie', 'rider', 'suit', 'sukajan'], OF_SH = ['walk', 'jog', 'rdy', 'kn', 'amb', 'ambv', 'carry', 'hcarry'], OF_BASE = {};\n"
    "['ryo', 'aoi'].forEach(function (w) { ['carry', 'hcarry'].forEach(function (s) { IMG[w + '_' + s] = wUrl(w + '_' + s); SHC[w + '_' + s] = 8; }); });",
    'OF_SH carry/hcarry + school sheets')


rep(
    "function fldCarryEl() { var r = W.ryo, e = r.el && r.el.querySelector('.wcarry'); if (W.carry && !e && r.el) { e = document.createElement('b'); e.className = 'wcarry fh'; e.style.backgroundImage = 'url(' + (IMG.sf_hurdle || IMG.cf_crate) + ')'; r.el.appendChild(e); } else if (!W.carry && e) e.remove(); }",
    "function fldCarryEl() { var r = W.ryo, e = r.el && r.el.querySelector('.wcarry'), who = r && r.el && (r.el.getAttribute('data-who') || 'ryo'), sheet = who + '_hcarry';\n"
    "  var useSheet = W.carry && String(W.carry).indexOf('h:') === 0 && IMG[sheet];\n"
    "  if (useSheet) { if (e) e.remove(); if (r) { r.sheet = null; place(r, 0); } return; }\n"
    "  if (W.carry && !e && r.el) { e = document.createElement('b'); e.className = 'wcarry fh'; e.style.backgroundImage = 'url(' + (IMG.sf_hurdle || IMG.cf_crate) + ')'; r.el.appendChild(e); } else if (!W.carry && e) e.remove();\n"
    "  if (r && !W.carry) { r.sheet = null; place(r, 0); } }",
    'fldCarryEl sheet')

if src == orig:
    raise SystemExit('no changes written')
p.write_text(src)
print('wrote', p, 'delta', len(src) - len(orig), 'bytes')
