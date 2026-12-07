/* FFF_CA (casino-arc): Nails' route from the end of debrief 3 to the Four Corners turn-in (design: /workspace/goda-plan/NAILS_ROUTE_FULL_DRAFT.md 4-8 + revisions,
 * decisions in tools/casino/NOTES.md). Replaces the old Nails' Toll (tk.js P4, switched off by tollLive) on this route.
 * Beats: casino debrief line (all paths) -> secret Cheap Shot lesson -> Who Backs Us? (alone / pitch) -> the casino (back-door guard, corridor, ckback, Tetsu, ledger)
 * and the heist (2 rooms + nback, Flip in the Hold, alarm) in either order -> Nails at the door (Cheap Shot special) -> Genji (4 medallions + ledger).
 * No always-on loops: frame work rides c2Frame, only in the rooms it owns. */
(function () {
  try {
  if (typeof c2S !== 'function' || typeof c2Frame !== 'function' || !root.FFF_TKQ) { try { ev('world:ca:skip'); } catch (e0) {} return; }
  var PI = Math.PI, U_ = -PI / 2, D_ = PI / 2, L_ = PI, R_ = 0;
  var CA = root.FFF_CA = { v: 1 };
  root.FFF_TK_CHEAP = 1; /* no early Cheap Shot grant on Nails' route: it is learned in the secret lesson */
  function evc(k) { try { ev('world:ca:' + k); } catch (e) {} }
  CA.evc = evc;
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evc('err:later:' + (e && e.message)); } }, ms); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function nailsRun() { return on() && E().run_fac === 'arc'; }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.ambT || W.opnOn || W.scr || W.c2busy || document.getElementById('nqsting')); }
  function talk(L, done) { W.dlg = true; W.path = []; try { stickEnd(); } catch (e) {} scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  function whenFree(fn, n) { n = n || 0; if (!busy()) { try { fn(); } catch (e) { evc('err:free:' + (e && e.message)); } return; } later(n < 160 ? 250 : 1000, function () { whenFree(fn, n + 1); }); }
  function st() { var e = E(); if (!e.ca || typeof e.ca !== 'object') e.ca = {}; return e.ca; }
  CA.st = st;
  function d3Done() { var e = E(); return !!(e.tk && e.tk.d3); }
  /* the route is live once debrief 3 is done on Nails' run (before Nails' own medallion, or after it was won at the door) */
  function live() { var e = E(); return nailsRun() && d3Done() && (!e.seal_arcade || !!(e.ca && e.ca.betray)); } /* S5: taking Nails' own medallion at the door does not end the route (the casino stays open) */
  CA.live = live; CA.on = function () { try { return nailsRun() && d3Done(); } catch (e) { return false; } };
  CA.nailsRun = nailsRun; CA.busy = busy; CA.talk = talk; CA.whenFree = whenFree; CA.later = later; CA.sv = sv; CA.room = room; CA.E = E;

  /* ---------------- S1: debrief 3 - the casino comes up on every path ---------------- */
  var CASINO = [['ryo', 'Club Kitsune\u2019s still Tetsu\u2019s. That\u2019s the last of Jin\u2019s strip.'], ['mb2_arcade', 'Tetsu\u2019s club. The coats like Tetsu. I\u2019m not spending Punks on the coats\u2019 pet. {slow}Not my problem.{/slow}']];
  var D3RF = [['ryo', 'You got your box. We got an envelope.'], ['mb2_arcade', 'That\u2019s the deal you shook on.']];
  CA.CASINO = CASINO;
  function d3Fix() { var TK = root.FFF_TKQ, JB = root.FFF_JB; if (!TK || !TK.NB || !JB || !JB.D3) return false; var NB = TK.NB;
    if (NB._ca) return true; NB.d3 = JB.D3.concat(CASINO); if (NB.d3R) NB.d3R = Object.assign({}, NB.d3R, { fierce: D3RF }); NB._ca = 1; evc('d3:casino'); return true; }
  CA.d3Fix = d3Fix; later(30, d3Fix); later(600, d3Fix);
  if (typeof c2LmBoss === 'function') { var lb0 = c2LmBoss; c2LmBoss = function (k) { try { if (k === 'arcade') d3Fix(); } catch (e) {} return lb0.apply(this, arguments); }; }

  /* the Cheap Shot card says where it came from */
  try { if (typeof OPN_CX !== 'undefined' && OPN_CX.cheap) OPN_CX.cheap.explain = 'Learned from Nails. He doesn\u2019t know. A man who never saw you doesn\u2019t get a fight: walk up behind him and put him down before anyone turns round.'; } catch (eX) {}

  /*@BEATS@*/

  evc('ready');
  } catch (e) { try { root.__CA_ERR = (e && e.stack) || String(e); ev('world:ca:err:init:' + (e && e.message)); } catch (e1) {} }
})();
