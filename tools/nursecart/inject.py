#!/usr/bin/env python3
"""v6568-nursecart: Ch1 nurse lesson - after the cabinet grab Ryo walks to the dressing cart, sets the gauze and tape down,
then the nurse's first-wrap scene + lesson station start there. Idempotent (markers @@FFF_NC_BEGIN/END)."""
import sys, re
from pathlib import Path
p = Path(sys.argv[1]) / 'index.html'; s = p.read_text()
OLD_HEAD = """/* the nurse lesson ends at the cart now, not in the Bag */
v630DressFetch = (function (f0) { return function () {
  phMatAdd('gauze', 1); phMatAdd('tape', 1);
  SAVE.sc = SAVE.sc || {}; SAVE.sc.dress = 'cine'; save();
  try { if (typeof cabArtSync === 'function') cabArtSync(); } catch (eC) {}
  try { v630SeeMat('gauze'); v630SeeMat('tape'); } catch (e0) {}
  W.dlg = true;
  try { nurseAnim('band'); } catch (e) {}
  try { actPlay('bandage'); } catch (e2) {}
  ev('world:dress:cine');
  scene(null, [
    ['', '<p class="dim">Shiraishi rolls the cart over and wraps her own hand, neat and tight. Ryo copies it. The gauze bunches. The tape sticks to itself.</p>'],
    ['nurse', 'Good enough. Now one for the bag. Pull it tight on the beat.']
  ], function () { try { nurseAnimStop(true); } catch (e) {} W.v630Lesson = 'dress'; W.dlg = false; hsStation('dress', { lesson: true }); });
}; })(v630DressFetch);"""
NEW = r"""/* the nurse lesson ends at the cart now, not in the Bag */
/* @@FFF_NC_BEGIN v6568-nursecart (Erik t903u): after the cabinet grab Ryo walks to the dressing cart (letterbox, a small camera
 * drift that follows him), sets the gauze and tape down on it, and THEN the first-wrap scene and the lesson station start there.
 * Input stays locked (W.cut + W.dlg) the whole way; a 6 s watchdog snaps him to the cart so it can never hang. Uses W.cutRun /
 * W.pan inside the existing world frame: no new loop. FFF_NC_OFF=1 restores the old in-place start. */
var NC = { dx: -40, dy: 4, sp: 150, lift: 200, reach: 420, stand: 240, drift: 0.14, driftMax: 22, wd: 6000 };
function ncSupplies(on) {
  var e = document.getElementById('ncsup');
  if (!on) { if (e && e.parentNode) e.remove(); return; }
  var wsp = document.getElementById('wisp'); if (!wsp || e) return;
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 26 14" width="26" height="14"><ellipse cx="13" cy="12.6" rx="11" ry="1.4" fill="rgba(40,50,60,.3)"/>' +
    '<rect x="2" y="3.5" width="11" height="8" rx="1.6" fill="#fbfaf6" stroke="#14110d" stroke-width="1.3"/><path d="M4.5 5.5h6M4.5 7.5h6M4.5 9.5h6" stroke="#d9d3c4" stroke-width=".9"/>' +
    '<ellipse cx="19.5" cy="8" rx="4.6" ry="4.2" fill="#f2efe6" stroke="#14110d" stroke-width="1.3"/><ellipse cx="19.5" cy="8" rx="1.8" ry="1.6" fill="#b9b2a2" stroke="#14110d" stroke-width=".8"/></svg>';
  e = document.createElement('i'); e.id = 'ncsup'; e.setAttribute('aria-hidden', 'true');
  e.style.cssText = 'position:absolute;pointer-events:none;width:26px;height:14px;margin-left:-13px;background:url("data:image/svg+xml,' + encodeURIComponent(svg) + '") 0 0/100% 100% no-repeat';
  e.style.left = (HS_CART.at[0] + 2) + 'px'; e.style.top = (HS_CART.at[1] - 51) + 'px'; e.style.zIndex = String(101 + HS_CART.at[1]);
  wsp.appendChild(e); if (W.ints) W.ints.push({ el: e });
}
function ncCartWalk(done) {
  var r = W.ryo, gen = W.scGen | 0, fired = false, wd = null, to = [HS_CART.at[0] + NC.dx, HS_CART.at[1] + NC.dy]; /* beside the cart's left end, facing it, so the cart and what he sets down stay in view */
  if (root.FFF_NC_OFF || !r || !r.el || !W.inside || W.inside.id !== 'room') { done(); return; }
  W.cut = 1; W.ncCut = 1; W.path = []; W.arrive = null; r.v = 0; r.moving = false; r.run = false; W.run = false; W.dlg = true;
  try { cinBars(1); } catch (eB) {}
  ev('world:nc:walk');
  var pts = null; try { pts = findPath(r.x, r.y, to[0], to[1]); } catch (eP) { pts = null; }
  pts = (pts || []).map(function (q) { return [q[0], q[1]]; });
  if (pts.length) pts[pts.length - 1] = [to[0], to[1]]; else pts = [[to[0], to[1]]];
  var c0 = [W.cam.x, W.cam.y], r0 = [r.x, r.y];
  W.pan = { nc: 1, run: function () { if (!W.ncCut || !W.ryo) return; if (!scOk(gen) || !W.inside || W.inside.id !== 'room') { bail(); return; } var k = NC.drift, m = NC.driftMax;
    W.cam.x += (c0[0] + Math.max(-m, Math.min(m, (W.ryo.x - r0[0]) * k)) - W.cam.x) * 0.12;
    W.cam.y += (c0[1] + Math.max(-m, Math.min(m, (W.ryo.y - r0[1]) * k)) - W.cam.y) * 0.12; } };
  W.cutRun = function (dt) { if (!scOk(gen) || !W.inside || W.inside.id !== 'room') { bail(); return; } var t = pts[0]; if (!t) return; var dx = t[0] - r.x, dy = t[1] - r.y, d = Math.hypot(dx, dy), st = NC.sp / Math.max(0.05, cinK()) * dt;
    if (d <= st) { r.x = t[0]; r.y = t[1]; pts.shift(); } else { r.x += dx / d * st; r.y += dy / d * st; }
    var gx = to[0] - r.x, gy = to[1] - r.y; if (Math.hypot(gx, gy) > 4) r.dir = Math.abs(gx) > Math.abs(gy) ? (gx < 0 ? 1 : 2) : (gy < 0 ? 3 : 0); /* steady facing toward the cart, no zigzag flicker */ animWalk(r, Math.min(d, st)); place(r, 0); if (!pts.length) arrive(); }; var run0 = W.cutRun;
  wd = setTimeout(function () { ev('world:nc:watchdog'); arrive(); }, NC.wd);
  function bail() { if (fired) return; fired = true; clearTimeout(wd); ev('world:nc:bail'); off(1); } /* scene reset / room change mid-walk: let go at once */
  function arrive() { if (fired) return; fired = true; clearTimeout(wd); W.cutRun = null;
    if (!scOk(gen) || !W.inside || W.inside.id !== 'room') { ev('world:nc:bail'); off(1); return; }
    r.x = to[0]; r.y = to[1]; r.dir = 2; r.moving = false; r.v = 0; animWalk(r, 0); place(r, 0); ev('world:nc:at');
    var k = Math.max(0.05, cinK()), T = function (f, ms) { setTimeout(function () { if (!scOk(gen)) { ev('world:nc:bail'); off(1); return; } f(); }, Math.round(ms * k)); };
    try { wkitSetReachPose(2, 'open'); } catch (e1) {}
    T(function () { try { wkitSetReachPose(2, 'reach'); } catch (e2) {} ncSupplies(true); try { AU.play('place', { gain: 0.55 }); } catch (eA) {} ev('world:nc:set');
      T(function () { try { wkitSetReachPose(2, 'stand'); } catch (e3) {}
        T(function () { try { wkitClearPose(); } catch (e4) {} off(); ev('world:nc:done'); done(); }, NC.stand); }, NC.reach); }, NC.lift); }
  function off(drop) { var mine = W.ncCut; try { wkitClearPose(); } catch (eP) {}
    if (drop) { var dd = document.getElementById('wdlg'); if (!(dd && dd.offsetParent) && !document.getElementById('hsst')) W.dlg = false; } /* the lesson will not go on from here: never leave the input lock behind (state stays 'cine', the cart's Craft tag resumes it) */
    W.ncCut = 0; if (mine) { W.cut = 0; if (W.cutRun === run0) W.cutRun = null; } if (W.pan && W.pan.nc) W.pan = null; try { cinBars(0); } catch (eB) {}
    try { var a = W.aoi, n = 20; if (a && W.ryo) { W.trail = []; for (var i = 0; i <= n; i++) W.trail.push([a.x + (W.ryo.x - a.x) * i / n, a.y + (W.ryo.y - a.y) * i / n]); } } catch (eT) {} }
}
v630DressFetch = (function (f0) { return function () {
  phMatAdd('gauze', 1); phMatAdd('tape', 1);
  SAVE.sc = SAVE.sc || {}; SAVE.sc.dress = 'cine'; save();
  try { if (typeof cabArtSync === 'function') cabArtSync(); } catch (eC) {}
  try { v630SeeMat('gauze'); v630SeeMat('tape'); } catch (e0) {}
  W.dlg = true;
  ev('world:dress:cine');
  ncCartWalk(function () {
    W.dlg = true;
    try { nurseAnim('band'); } catch (e) {}
    try { actPlay('bandage'); } catch (e2) {}
    scene(null, [
      ['', '<p class="dim">Shiraishi rolls the cart over and wraps her own hand, neat and tight. Ryo copies it. The gauze bunches. The tape sticks to itself.</p>'],
      ['nurse', 'Good enough. Now one for the bag. Pull it tight on the beat.']
    ], function () { try { nurseAnimStop(true); } catch (e) {} ncSupplies(false); W.v630Lesson = 'dress'; W.dlg = false; hsStation('dress', { lesson: true }); });
  });
}; })(v630DressFetch);
/* @@FFF_NC_END */"""
if '@@FFF_NC_BEGIN' in s:
    s = re.sub(r"/\* the nurse lesson ends at the cart now, not in the Bag \*/\n/\* @@FFF_NC_BEGIN.*?/\* @@FFF_NC_END \*/", lambda m: NEW, s, count=1, flags=re.S)
else:
    assert s.count(OLD_HEAD) == 1, 'anchor'
    s = s.replace(OLD_HEAD, NEW, 1)
p.write_text(s); print('ok')
