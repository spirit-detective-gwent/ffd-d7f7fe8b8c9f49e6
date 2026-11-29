/* v6.5.67 FFF_ESCINT: keep a short _runAt window across pointercancel so a real ESCAPE
 * tap is not thrown away as a ghost click. Playwright touchscreen.tap (and some mobile
 * browsers) fire pointercancel before click, which clears ST._runPtr; the bindMenus
 * guard then rejects a trusted click. _runAt is set on pointerdown and left alone on
 * pointercancel; a trusted click within WIN_MS of that pointerdown is treated as armed.
 * Capture-phase click runs before the bindMenus onclick, so this survives a later
 * bindMenus() rewrite of btn.onclick. tapRun stays in the original closure. */
(function (root) {
  if (root.FFF_ESCINT && root.FFF_ESCINT.v >= 1) return;
  var WIN_MS = 400;
  function now() {
    return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  }
  function ST() { return root.FFF_UI && root.FFF_UI.ST; }
  function arm(btn) {
    if (!btn || btn._escAt) return;
    btn._escAt = 1;
    btn.addEventListener('pointerdown', function (e) {
      var S = ST(); if (!S) return;
      S._runPtr = e.pointerId;
      S._runAt = now();
    }, true);
    btn.addEventListener('click', function (e) {
      var S = ST(); if (!S || !e || !e.isTrusted || S._runPtr != null) return;
      if (S._runAt != null && now() - S._runAt <= WIN_MS) S._runPtr = 1;
    }, true);
  }
  function hook() {
    try { arm(document.getElementById('btnRun')); } catch (e) {}
  }
  hook();
  if (typeof bindMenus === 'function' && !bindMenus._escAt) {
    var bm0 = bindMenus;
    bindMenus = function () {
      var r = bm0.apply(this, arguments);
      hook();
      return r;
    };
    bindMenus._escAt = 1;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook);
  setTimeout(hook, 0);
  root.FFF_ESCINT = { v: 1, hook: hook, WIN_MS: WIN_MS };
})(window);
