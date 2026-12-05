# Locked #8: leaving the Nurse's Office the first time. Both auto-walk a few steps into the hallway (Aoi beside Ryo), the camera
# settles, the Chapter 1 title card plays with input locked, then the 'Tap to walk. Double-tap to run.' tip: the first tap
# dismisses it and gives control. No door marker. The card plays only here.
rep(r"""if (!SAVE.intro && nurseDone()) { ev('world:open:office:leave'); afterOpen(); }""",
    r"""if (!SAVE.intro && nurseDone()) { ev('world:open:office:leave'); exitWalk(afterOpen); }""", tag='V8')
rep(r"""_nto(function () { if (!ok) document.addEventListener('pointerdown', tp, true); }, q ? 100 : 1000); }""",
    r"""_nto(function () { if (!ok && !W.chLock) document.addEventListener('pointerdown', tp, true); }, q ? 100 : 1000); } /* ch1-script #8: W.chLock = no tap-skip (input locked) */
/* ch1-script #8: out of the office door, both take a few steps into the hallway side by side, then the camera settles */
function exitWalk(next) { var r = W.ryo, a = W.aoi, gen = W.scGen | 0; W.dlg = true; W.cut = 1; W.path = []; ev('world:open:exit:walk');
  var to = [r.x - 70, r.y + 120], ok = typeof walkableAt === 'function' ? walkableAt : function () { return true; }; if (!ok(to[0], to[1])) to = [r.x - 40, r.y + 90]; if (!ok(to[0], to[1])) to = [r.x, r.y + 70];
  var aTo = [to[0] - 58, to[1] + 2]; if (!ok(aTo[0], aTo[1])) aTo = [to[0] + 58, to[1] + 2]; a.el.style.visibility = '';
  a.x = r.x + 4; a.y = r.y - 6; place(a, 0);
  setTimeout(function () { if (!scOk(gen)) return; opnMove([{ s: r, to: to, sp: 150 }, { s: a, to: aTo, sp: 150, delay: 120 }], function () { if (!scOk(gen)) return;
    r.dir = 3; a.dir = 3; animWalk(r, 0); animWalk(a, 0); place(r, 0); place(a, 0); resetTrail(r.x, r.y, 3); W.trail = W.trail.map(function () { return [aTo[0], aTo[1]]; }).concat([[r.x, r.y]]); ev('world:open:exit:settle');
    setTimeout(function () { if (!scOk(gen)) return; W.cut = 0; next(); }, 450); }); }, 320); }
/* ch1-script #8: input lock = one transparent layer over everything (taps do nothing) from the card until the walking tip is dismissed */
function chLockOn() { var L = document.getElementById('wchLock'); if (L) return L; L = document.createElement('div'); L.id = 'wchLock'; L.style.cssText = 'position:fixed;inset:0;z-index:9000;background:transparent;touch-action:none';
  ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'mousedown'].forEach(function (t) { L.addEventListener(t, function (e) { e.preventDefault(); e.stopPropagation(); if (t === 'pointerdown' && L.onTip) L.onTip(); }, { passive: false }); });
  document.body.appendChild(L); ev('world:intro:lock:on'); return L; }
/* ch1-script #8: the light walking tip after the title: the first tap anywhere dismisses it (it does not walk) and gives control */
function walkTip() { var L = chLockOn(), c = document.getElementById('wwtip'); if (!c) { c = document.createElement('div'); c.id = 'wwtip'; c.setAttribute('role', 'status');
    c.style.cssText = 'position:fixed;left:50%;bottom:21%;transform:translateX(-50%);z-index:9001;pointer-events:none;padding:10px 18px;border-radius:999px;background:rgba(16,22,32,.78);border:1.5px solid rgba(234,223,196,.5);color:#f4ecd6;font:700 16px/1.2 system-ui;white-space:nowrap;opacity:0;transition:opacity .35s';
    c.textContent = 'Tap to walk. Double-tap to run.'; document.body.appendChild(c); }
  W.dlg = true; ev('world:intro:walktip'); requestAnimationFrame(function () { c.style.opacity = '1'; });
  setTimeout(function () { L.onTip = function () { L.onTip = null; c.style.opacity = '0'; setTimeout(function () { c.remove(); }, 400); setTimeout(function () { L.remove(); W.dlg = false; W.path = []; ev('world:intro:lock:off'); }, 80);
    SAVE.intro = 1; save(); ev('world:intro:done'); ev('world:intro:walktip:off');
    if ((SAVE.chapter | 0) <= 1) { var q = typeof qCur === 'function' && qCur(); if (q && q.d) { qBanner('NEW OBJECTIVE', q.d.n, (q.d.steps[q.st || 0] || q.d.steps[0])); ev('world:objective:postnurse'); } } }; }, 250); }""", tag='V8')
rep(r"""setTimeout(function () { chTitle(function () { intro(3); }, function () { W.opMus = 0; ev('world:music:map:title'); }); }, T.gap); }""",
    r"""W.chLock = 1; chLockOn(); setTimeout(function () { chTitle(function () { W.chLock = 0; walkTip(); }, function () { W.opMus = 0; ev('world:music:map:title'); }); }, T.gap); } /* ch1-script #8: the card with input locked, then the walking tip (the How to play page stays in the Codex) */""", tag='V8')
