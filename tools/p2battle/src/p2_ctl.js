/* v6.5.70 painted2 battle controller: starts the matching standing hero (P2_LIVE = Ryo, P2A_LIVE = Aoi) when a battle screen is up
 * with Ryo or Aoi as the player's fighter, switches when the player's fighter changes, and stops it when the battle screen goes away.
 * The old player sprite is hidden only while a painted hero is live (body.p2-live); the overworld and portraits are untouched.
 * No loop of its own: it runs on game events (ev) and one MutationObserver on #game's class. Kill switch: window.FFF_P2_OFF = 1. */
(function (root) {
  if (root._P2_CTL) return; root._P2_CTL = 1;
  var cur = null, mo = null, tmr = 0, tries = 0;
  function LV(ch) { return ch === 'ryo' ? root.P2_LIVE : ch === 'aoi' ? root.P2A_LIVE : null; }
  function want() { try { if (root.FFF_P2_OFF) return null; var g = document.getElementById('game'); if (!g || !g.classList.contains('on') || !ST.b) return null; var me = chOfSide(0); return (me === 'ryo' && root.P2_ON) || (me === 'aoi' && root.P2A_ON) ? me : null; } catch (e) { return null; } }
  function stopCur() { if (!cur) return; var was = cur, L = LV(was); cur = null; clearTimeout(tmr); tmr = 0; try { if (L) L.stop(); } catch (e) {} document.body.classList.remove('p2-live', 'p2-ryo', 'p2-aoi'); ev('p2:live:stop:' + was); }
  function tryStart(ch) { clearTimeout(tmr); tmr = 0; if (want() !== ch || cur !== ch) return; var L = LV(ch), f = document.getElementById('pFig'), r = f && f.getBoundingClientRect();
    if (!L || !r || r.width < 4 || r.height < 4) { if (++tries < 20) tmr = setTimeout(function () { tryStart(ch); }, 150); else { ev('p2:live:nofig:' + ch); stopCur(); } return; }
    try { if (ch === 'ryo' && root.P2_PREP) root.P2_PREP(); if (ch === 'aoi' && root.P2A_PREP) root.P2A_PREP(); } catch (eP) {} /* preload the fire / foe art so the first strike already has it */
    try { L.start(); document.body.classList.add('p2-live', 'p2-' + ch); ev('p2:live:start:' + ch); } catch (e) { ev('p2:live:err:' + (e && e.message)); stopCur(); } }
  var inSync = false; /* ev() inside stopCur/tryStart re-enters through the ev hook: never recurse */
  function sync() { if (inSync) return; inSync = true; try { var w = want(); if (w === cur) return; stopCur(); if (!w) return; cur = w; tries = 0; tmr = setTimeout(function () { tryStart(w); }, 60); } finally { inSync = false; } }
  function observe() { if (mo) return; var g = document.getElementById('game'); if (!g || !root.MutationObserver) return; mo = new MutationObserver(function () { sync(); }); mo.observe(g, { attributes: true, attributeFilter: ['class'] }); }
  var ev0 = ev; ev = function (s) { var r = ev0.apply(this, arguments); if (typeof s === 'string' && (s.lastIndexOf('match:', 0) === 0 || (cur && chOfSide(0) !== cur))) { observe(); sync(); } return r; };
  root.P2_CTL = { sync: sync, cur: function () { return cur; } };
})(typeof window !== 'undefined' ? window : this);
