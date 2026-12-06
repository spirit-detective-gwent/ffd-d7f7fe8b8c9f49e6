"""Apply the minimal, marked MS hook points to tools/wagastealth/ws.js (idempotent: each edit checks its own marker)."""
import sys, pathlib
p = pathlib.Path(sys.argv[1]); s = p.read_text()
E = [
 ("  var WS = root.FFF_WST = { v: 2 };\n",
  "  /* MS_HOOK: street registry. tools/masastreets/apply.py instances this same engine once per extra street; __MSDEF is that street's definition (absent for Wagashi Row). */\n"
  "  var DEF = (typeof __MSDEF !== 'undefined' && __MSDEF) || null, GID = DEF ? DEF.gid : 'ws_gate';\n"
  "  var WS = DEF ? DEF.ns : (root.FFF_WST = { v: 2 });\n"),
 ("  var STREET = WS.STREET = {\n", "  var STREET = WS.STREET = (DEF && DEF.street) || { /* MS_HOOK */\n"),
 ("    throwR: 200, lookT: 4.0, lureR: 360, freeze: 0.3 };\n", "    throwR: 200, lookT: 4.0, lureR: 360, freeze: 0.3 };\n  if (DEF && DEF.cfg) Object.assign(CFG, DEF.cfg); /* MS_HOOK */\n"),
 ("  var ROUTES = WS.routes = {\n", "  var ROUTES = WS.routes = (DEF && DEF.routes) || { /* MS_HOOK */\n"),
 ("  /*@BT@*/\n", "  /*@BT@*/\n  if (DEF) { if (DEF.paint) paintStreet = DEF.paint; if (DEF.waveItems) waveItems = DEF.waveItems; if (DEF.btHook) btHook = DEF.btHook; } /* MS_HOOK: the street's own art + battle stage */\n"),
 ("  var BLOCK = [\n", "  var BLOCK = (DEF && DEF.street.block) || [ /* MS_HOOK */\n"),
 ("src: 'world/ws_row.paint',", "src: 'world/' + (DEF ? KEY : 'ws_row') + '.paint', /* MS_HOOK */"),
 ("      open: [[0, 205, 600, 1820]], ", "      open: (DEF && DEF.street.open) || [[0, 205, 600, 1820]], "),
 ("      spots: [{ id: 'exit', r: [230, 1796, 370, 1820], at: [300, 1806], face: 0 }] };", "      spots: [(DEF && DEF.street.exit) || { id: 'exit', r: [230, 1796, 370, 1820], at: [300, 1806], face: 0 }] };"),
 ("C2W.doors.ws_row = GATE;", "C2W.doors[DEF ? KEY : 'ws_row'] = GATE; /* MS_HOOK */"),
 ("INT.c2_town.spots.push({ id: 'ws_gate',", "INT.c2_town.spots.push({ id: GID,"),
 ("    STEAM = document.createElement('div'); STEAM.className = 'wssteam';", "    if (!DEF) STEAM = document.createElement('div'); if (STEAM) { STEAM.className = 'wssteam';"),
 ("STEAM.style.top = '808px'; layer.appendChild(STEAM); W.ints.push({ el: STEAM });\n", "STEAM.style.top = '808px'; layer.appendChild(STEAM); W.ints.push({ el: STEAM }); } /* MS_HOOK: Wagashi's vent only */\n"),
 ("    hud(); letterbox(s.st !== 'done'); evw('pop:'", "    if (DEF && DEF.pop) { try { DEF.pop(); } catch (eD) { evw('err:mspop:' + (eD && eD.message)); } } /* MS_HOOK */\n    hud(); letterbox(s.st !== 'done'); evw('pop:'"),
 ("  var OPAQUE = [", "  var OPAQUE = (DEF && DEF.street.opaque) || [ /* MS_HOOK */"),
 ("  function rngOf(f) { return f.p.rng; }", "  function rngOf(f) { return f.p.rng * (WS.rngK || 1); } /* MS_HOOK: rngK (fog) */"),
 ("if (!r || f.off || f.stun > 0) return 0; var sx", "if (!r || f.off || f.stun > 0) return 0; if (DEF && DEF.blind && DEF.blind(f)) return 0; /* MS_HOOK */ var sx"),
 ("    var s = f.s, can = !busy() && !W.wsSeen && tagsLive() && GRACE <= 0; f.mv = 0;", "    var s = f.s, can = !busy() && !W.wsSeen && tagsLive() && GRACE <= 0 && !(DEF && DEF.deaf && DEF.deaf(f)); f.mv = 0; /* MS_HOOK: deaf (upper level) */"),
 ("var pts = [[520, 288], [640, 286]];", "var pts = STREET.scoutPath || [[520, 288], [640, 286]]; /* MS_HOOK */"),
 ("  function strike(f) { if (!acOk(f))", "  function strike(f) { if (DEF && DEF.strike && acOk(f) && DEF.strike(f)) return; /* MS_HOOK: the balcony drop */ if (!acOk(f))"),
 ("  function rain(on) { var A = ax();", "  function rain(on) { if (on && STREET.dry) return; /* MS_HOOK */ var A = ax();"),
 ("    alertSync();\n    if (!(S2.qOn", "    alertSync();\n    if (DEF) { if (DEF.town) DEF.town(); return; } /* MS_HOOK: the street's own town side */\n    if (!(S2.qOn"),
 ("  function alertDraw(nw) { var w = $('#world'); if (!w) return;", "  function alertDraw(nw) { if (DEF) return; /* MS_HOOK: one bar (Wagashi's instance draws it) */ var w = $('#world'); if (!w) return;"),
 ("if (k === KEY) { if (POPPED !== W.inside) popRoom(); } else { if (was === KEY) {", "if (k === KEY) { if (POPPED !== W.inside) popRoom(); } else { if (was === KEY) { if (DEF && DEF.leave) try { DEF.leave(); } catch (eL) {} /* MS_HOOK */"),
 ("    if (k !== KEY) return; dt = Math.min(0.1, dt || 0.016);", "    if (k !== KEY) return; dt = Math.min(0.1, dt || 0.016); if (DEF && DEF.tick) DEF.tick(dt); /* MS_HOOK: the twist clock */"),
 ("out = out.filter(function (t) { return t.key !== 'c2_town:ws_gate'; });", "out = out.filter(function (t) { return t.key !== 'c2_town:' + GID; });"),
 ("if (k === 'town' && a === 'ws_gate') {", "if (k === 'town' && a === GID) {"),
 ("if (c && c.wsHeard && !c.wsCalled && b", "if (inRoom() && c && c.wsHeard && !c.wsCalled && b"),
 ("    try { var NB = root.FFF_TKQ && FFF_TKQ.NB; if (NB && NB.d1 && !NB._ws)", "    try { var NB = root.FFF_TKQ && FFF_TKQ.NB; if (!DEF && NB && NB.d1 && !NB._ws)"),
 ("FFF_GLINT.reg('wst', glints);", "FFF_GLINT.reg(DEF ? 'wst_' + KEY : 'wst', glints);"),
 ("  WS.install = install;\n", "  if (DEF && DEF.bind) DEF.bind({ ST: ST, AL: AL, sv: sv, posted: posted, live: live, MEN: MEN, alive: alive, spotted: spotted, markSeen: markSeen, scoutGo: scoutGo, sight: sight, hidden: hidden, coneSize: coneSize, coneDraw: coneDraw, evw: evw, snd: snd, sfx: sfx, later: later, busy: busy, inRoom: inRoom, route: route, CFG: CFG, light: light, losOk: losOk, inR: inR, dRyo: dRyo, acOk: acOk, sideOf: sideOf, hud: hud, alertN: alertN, talk: talk, npc: npc, mkBike: mkBike, lockIn: lockIn, afterFight: afterFight, zoneOf: zoneOf, enter: enter, questOn: questOn, seq: function () { return SEQ; }, grace: function () { return GRACE; }, paintRoom: paintRoom, scr: scr }); /* MS_HOOK: the street module's handle on this instance */\n  WS.install = install;\n"),
 ("      case 'pace': { var P = f.pc || (f.pc = { dir: 1, w: 0 }); if (P.w > 0) { P.w -= dt; return Math.PI / 2; } var tx = P.dir > 0 ? p.pace[1] : p.pace[0]; if (step(f, [tx, p.y], 46, dt)) { P.dir = -P.dir; P.w = 2.6; } return P.dir > 0 ? 0 : Math.PI; }",
  "      case 'pace': { var P = f.pc || (f.pc = { dir: 1, w: 0 }); if (P.w > 0) { P.w -= dt; return p.paceY ? p.fa : Math.PI / 2; } var tx = P.dir > 0 ? p.pace[1] : p.pace[0]; if (step(f, p.paceY ? [p.x, tx] : [tx, p.y], 46, dt)) { P.dir = -P.dir; P.w = 2.6; } return p.paceY ? (P.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (P.dir > 0 ? 0 : Math.PI); } /* MS_HOOK: paceY */"),
 ("function () { strike(f); } });\n    return out; }", "function () { strike(f); } });\n    if (DEF && DEF.tags) out = DEF.tags(out, id) || out; /* MS_HOOK: balcony nodes / stairs */\n    return out; }"),
 ("  function tapStreet(x, y) { if (INTAP || !inRoom() || busy()) return null;\n", "  function tapStreet(x, y) { if (INTAP || !inRoom() || busy()) return null;\n    if (DEF && DEF.tap) { var rq = DEF.tap(x, y); if (rq != null) return rq; } /* MS_HOOK: the upper level owns taps */\n"),
 ("/:ws_[hp]_/.test(t.key)", "/:(ws_[hp]|ms_s)_/.test(t.key)"),
 ("var G = root.FFF_GLINT; if (!G) return;\n    HIDES.forEach", "var G = root.FFF_GLINT; if (!G) return; if (DEF && DEF.glints && DEF.glints(G)) return; /* MS_HOOK */\n    HIDES.forEach"),
 ("    if (HUD._h !== h) { HUD._h = h; HUD.innerHTML = h; }\n", "    if (DEF && DEF.hudHtml) { h = DEF.hudHtml(s, nDown(), posted().length, CARRY ? ICON[CARRY.kind] : ''); HUD.className = 'ms'; } /* MS_HOOK: the top-right street chip */\n    if (HUD._h !== h) { HUD._h = h; HUD.innerHTML = h; }\n"),
 ("$('#world').appendChild(WH); W.ints.push({ el: WH }); }\n", "$('#world').appendChild(WH); W.ints.push({ el: WH }); if (DEF) WH.className = 'ms'; /* MS_HOOK: whistle stacks top-right */ }\n"),
 ("  var BK = 0.8; /* the code-painted bike at the town scale */", "  var BK = 0.8 * ((DEF && DEF.cfg && DEF.cfg.chK) || 1); /* the code-painted bike at the town scale; MS_HOOK: the street's character scale */"),
 ("          var st = document.createElement('div'); st.id = 'wsStamp'; st.style.setProperty('--c', 'rgb(' + A.color + ')'); st.innerHTML = '<b>' + STREET.name + '</b><i>' + A.ground + '</i>'; $('#world').appendChild(st); void st.offsetWidth; st.classList.add('on');",
  "          var st = DEF && root.FFF_STAMP ? root.FFF_STAMP.show({ name: STREET.name, ground: A.ground, color: A.color, glyph: A.banner && A.banner.glyph }) : null; /* MS_HOOK: the shared hanko stamp */\n          if (!st) { st = document.createElement('div'); st.id = 'wsStamp'; st.style.setProperty('--c', 'rgb(' + A.color + ')'); st.innerHTML = '<b>' + STREET.name + '</b><i>' + A.ground + '</i>'; $('#world').appendChild(st); void st.offsetWidth; st.classList.add('on'); }"),
 ("    var id = p.sprite, s = intSprite(id + '_map', SPH * CFG.chK, 'dgfoe');", "    var id = p.sprite; try { if (id === 'c2_boso') root.FFF_LOOK = { c2_boso: 'c2_bosoD' }; } catch (eL) {} /* MS_HOOK (Erik t1452u): Masa's Riders always wear the orange look B, never the Nails-purple look A */\n    var s = intSprite(id + '_map', SPH * CFG.chK, 'dgfoe'); root.FFF_LOOK = null;"),
 ("    if (typeof ambStrike === 'function') { var st0 = ambStrike; ambStrike = function (q, via, sd) {",
  "    if (typeof ambFx === 'function' && DEF) { var af0 = ambFx; ambFx = function (side, d) { return af0.call(this, side, W.wsNoKO ? Math.max(d, -1) : d); }; } /* MS_HOOK: Erik rule - sneaking up on a Masa-street man ALWAYS opens the Alley Cat fight, never a silent knockout */\n"
  "    if (typeof ambStrike === 'function') { var st0 = ambStrike; ambStrike = function (q, via, sd) {"),
 ("evw('strike:front:' + q.key + ':' + via); return st0.call(this, q, via, 'front'); }",
  "evw('strike:front:' + q.key + ':' + via); W.wsNoKO = !!DEF; try { return st0.call(this, q, via, 'front'); } finally { W.wsNoKO = 0; } } /* MS_HOOK no-KO */"),
 ("evw('strike:back:' + q.key + ':' + via); return st0.call(this, q, via, 'back'); }",
  "evw('strike:back:' + q.key + ':' + via); W.wsNoKO = !!DEF; try { return st0.call(this, q, via, 'back'); } finally { W.wsNoKO = 0; } } /* MS_HOOK no-KO */"),
]
n = 0
for a, b in E:
    if b in s: continue
    c = s.count(a)
    assert c == 1, ('count', c, a[:80])
    s = s.replace(a, b); n += 1
p.write_text(s); print('applied', n, 'of', len(E))
