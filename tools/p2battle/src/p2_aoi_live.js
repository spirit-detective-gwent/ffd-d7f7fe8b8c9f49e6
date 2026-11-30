/* painted2 LIVE standing AOI (capture/prototype only, not integrated): the old in-game Aoi sprite (#pFig) is hidden for good and the
 * back-turned standing Aoi (p2_aoi_stand.js) holds her battle slot. Default = FIELD stance (guard + ready bounce); relaxed idle only after
 * 5 s with no card touch / play on the player's turn; guard snap on any card touch, play, enemy action or turn change; hurt on a hit;
 * victory once the foe is down. No timers of its own: it rides the stand's render loop (P2A_STAND.onFrame) + DOM/game events. */
(function (root) {
  if (root._P2A_LIVE) return; root._P2A_LIVE = 1;
  var css = document.createElement('style'); css.textContent = 'body.p2-live #pFig{visibility:hidden !important}body.p2-live #fP .fbody canvas.fig{visibility:hidden !important}'; /* also the fighter canvas the game re-creates at the KO, and her old idle light-blade / wind plates (.standreg overlay) */
  var on = false, busy = false, mode = null, until = 0, seen = { turn: null, phase: null, sel: null, combo: null };
  function fig() { return document.getElementById('pFig'); }
  function ST() { return root.FFF_UI && FFF_UI.ST; }
  function won() { try { var b = ST().b; return !!(b && b.s[1] && b.s[1].hp <= 0); } catch (e) { return false; } }
  function myTurn() { try { var S = ST(), b = S.b; return S.phase === 'play' && b && b.turn === 0 && !S.busy && !b.over; } catch (e) { return false; } }
  function poke() { if (root.P2A_STAND) root.P2A_STAND.poke(); }
  function go(m, off) { var f = fig(); if (!f || !root.P2A_STAND) return; if (!css.parentNode) document.head.appendChild(css); root.P2A_STAND.start(m, f, off || 0); mode = m; }
  function onEv(s) { if (/^(play:|clash:start:|tap:card|input:)/.test(s)) poke(); if (!on || busy) return; var now = performance.now();
    if (/^hit:0:/.test(s)) { go('hurt', 300); until = now + 1300; } }
  function hook() { var S = ST(), A = S && S.events; if (!A || A.__p2live) return; A.__p2live = 1; var p = A.push; A.push = function (s) { try { onEv(String(s)); } catch (e) {} return p.apply(this, arguments); }; }
  /* per-frame check on the existing stand render loop: returns true when it switched modes */
  /* the game also paints her old sprite on per-fighter overlay canvases (card-play/new-hand pose clips on .spreadfig, the idle light-blade
     plate on .standreg); the foe's are left alone, only hers are hidden, checked on the frame we already draw */
  function hideOld() { var f = null; try { f = figOf(0); } catch (e) {} if (!f) return; [f.spread, f.standCv].forEach(function (c) { if (c && c.style.visibility !== 'hidden') c.style.visibility = 'hidden'; }); }
  function showOld() { var f = null; try { f = figOf(0); } catch (e) {} if (!f) return; [f.spread, f.standCv].forEach(function (c) { if (c) c.style.visibility = ''; }); }
  function onFrame(now, m) { if (on) hideOld(); if (!on || busy) return false; hook(); var S = ST();
    if (S) { var k = [S.b ? S.b.turn : null, S.phase, S.sel, JSON.stringify(S.combo || null)]; if (k[0] !== seen.turn || k[1] !== seen.phase || k[2] !== seen.sel || k[3] !== seen.combo) { seen = { turn: k[0], phase: k[1], sel: k[2], combo: k[3] }; poke(); } }
    if (won()) { if (m !== 'victory') { go('victory'); return true; } return false; }
    if (m === 'hurt' && now > until) { go('field'); return true; }
    if (m !== 'field' && m !== 'hurt' && m !== 'victory') { go('field'); return true; }
    return false; }
  /* any touch on the hand = snap to guard */
  document.addEventListener('pointerdown', function (e) { var t = e.target; if (t && t.closest && t.closest('#hand, #handRow')) poke(); }, true);
  root.P2A_LIVE = { start: function () { on = true; hook(); if (root.P2A_STAND) { root.P2A_STAND.onFrame = onFrame; root.P2A_STAND.ctx = myTurn; } poke(); go('field'); return 1; },
    pause: function () { if (!on) return; busy = true; if (root.P2A_STAND) root.P2A_STAND.stop(); mode = null; },
    resume: function (keepBoard) { if (!on) return; busy = false; poke(); if (keepBoard) { busy = true; return; } go(won() ? 'victory' : 'field'); },
    stop: function () { on = false; busy = false; mode = null; if (root.P2A_STAND) { root.P2A_STAND.stop(); if (root.P2A_STAND.onFrame === onFrame) root.P2A_STAND.onFrame = null; } showOld(); }, on: function () { return on; } };
})(typeof window !== 'undefined' ? window : this);
