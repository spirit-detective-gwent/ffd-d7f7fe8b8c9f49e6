/*BKTEST_BEGIN*/
/* TEST ONLY (Ernest, Dec 8 2026): "Bike chase (test)" in the Menu home list. REMOVE BEFORE THE REAL LAUNCH (delete BKTEST_BEGIN..BKTEST_END).
 * It plays only the motor-scooter chase frame (chase/index.html, the same embedded frame and host hand-over the story opens at mbOpen), on top of
 * the paused map. It never runs the story's ride-out, station scene or mbEnd, so nothing writes SAVE.chk / SAVE.chase / SAVE.bike / essence.
 * Belt and braces: SAVE and the fff_* localStorage keys are snapshotted when it starts and put back exactly when it closes. The frame closes
 * itself after the chase's hand-off point (win or reach the station) or with the "Exit test" button at the top. No loops: one polling
 * timeout chain while the frame loads (stops at ready or 20 s). */
var BKT = { on: 0 };
function bktSnap() { var ls = {}; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^fff/.test(k)) ls[k] = localStorage.getItem(k); } } catch (e) {} return { save: JSON.stringify(SAVE), ls: ls }; }
function bktRestore(S) { var ch = 0;
  try { if (JSON.stringify(SAVE) !== S.save) { var o = JSON.parse(S.save); Object.keys(SAVE).forEach(function (k) { if (!(k in o)) delete SAVE[k]; }); Object.assign(SAVE, o); ch++; } } catch (e) {}
  try { var now = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^fff/.test(k)) now[k] = 1; }
    Object.keys(now).forEach(function (k) { if (!(k in S.ls)) { localStorage.removeItem(k); ch++; } });
    Object.keys(S.ls).forEach(function (k) { if (localStorage.getItem(k) !== S.ls[k]) { localStorage.setItem(k, S.ls[k]); ch++; } }); } catch (e2) {}
  return ch; }
function bktStart() { if (BKT.on || W.bike || MBF) { try { toast('The chase is busy right now.'); } catch (e) {} return; }
  BKT.on = 1; BKT.snap = bktSnap(); ev('world:bktest:start'); try { phClose(); } catch (e) {}
  var wd = document.getElementById('world'); BKT.hold = { p: W.paused, d: W.dlg, v: wd ? wd.style.visibility : '' }; W.paused = true; W.dlg = true;
  var F = mbPreload(), n = 0; F.onEnd = function () { ev('world:bktest:end'); }; F.onHand = function () { ev('world:bktest:hand'); setTimeout(bktStop, 1200); }; F.onReset = function (ph) { ev('world:bktest:reset:' + ph); };
  var x = BKT.x = document.createElement('button'); x.type = 'button'; x.id = 'bktX'; x.textContent = '\u2715 Exit test';
  x.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 62px);right:8px;z-index:960;font:600 12px/1 system-ui,sans-serif;color:#fff;background:rgba(20,16,32,.82);border:1px solid rgba(255,255,255,.35);border-radius:14px;padding:7px 11px;pointer-events:auto';
  x.onclick = function (e) { e.stopPropagation(); bktStop(); }; document.body.appendChild(x);
  mbQuiet(1);
  (function w() { if (!BKT.on || MBF !== F) return; if (!F.ready && ++n < 400) { setTimeout(w, 50); return; } if (!F.ready) { ev('world:bktest:timeout'); bktStop(); return; }
    if (wd) wd.style.visibility = 'hidden'; F.fr.style.visibility = 'visible'; F.fr.style.pointerEvents = 'auto'; mbGo(); try { if (F.win && F.win.SFX) F.win.SFX.unlock(); } catch (e1) {}
    requestAnimationFrame(function () { F.fr.style.opacity = '1'; try { F.fr.contentWindow.focus(); } catch (e2) {} }); ev('world:bktest:go'); })(); }
function bktStop() { if (!BKT.on) return; BKT.on = 0; try { mbDrop(); } catch (e) {} if (BKT.x) { BKT.x.remove(); BKT.x = null; }
  var wd = document.getElementById('world'), H = BKT.hold || {}; if (wd) wd.style.visibility = H.v || ''; W.paused = false; W.dlg = !!(document.querySelector('#wdlg.on') || W.cut); /* it starts from the Menu, which held both: back to free play */
  var ch = bktRestore(BKT.snap); BKT.snap = null; ev('world:bktest:stop:restored:' + ch); try { camera(true); } catch (e3) {} }
root.FFF_BKTEST = { start: bktStart, stop: bktStop, on: function () { return !!BKT.on; } };
var phHomeBk = phHome;
phHome = function () { var h = phHomeBk.apply(this, arguments), q = '<button type="button" class="ph-q" data-a="bktest" style="border-style:dashed"><span><b>Bike chase (test)</b><small>Test only \u00b7 your save is not touched</small></span></button>';
  return h.indexOf('<div class="ph-more">') >= 0 ? h.replace('<div class="ph-more">', q + '<div class="ph-more">') : h; };
var phShellBk = phShell;
phShell = function (tab) { var r = phShellBk.apply(this, arguments);
  if (tab === 'home') { var b = document.querySelector('#wpause .ph-q[data-a="bktest"]'); if (b) b.onclick = function (e) { e.stopPropagation(); try { AU.play('ui_sel'); } catch (e2) {} bktStart(); }; }
  return r; };
/*BKTEST_END*/
