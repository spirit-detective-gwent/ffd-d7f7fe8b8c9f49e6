/* @@CSCF White Focus target marker (Ernest, Dec 15 2026; mockup v6 A2). Static, no flashing: a thin soft warm-white glow hugging each marked man's outline, and a focus blur on the
 * world (sharp near the marked man, blurrier toward the edges). No ctx.filter and no CSS filter: the room is drawn ONCE, when the window opens, into small canvases (1/4 res, and a 1/12 res
 * copy drawn back up through 1/4 for the far field) that sit in the room's own space between the room picture and the sprites, so the camera move carries them, the Alley Cat figures
 * (the lead + the man she is hitting, drawn on the td3 canvas above) and the marked man's own sprite stay sharp, and the HUD (outside the world view) is never touched. Other sprites on the
 * floor are drawn blurred into the same canvases and hidden (class cscbg) while the window is open. The glow is a cached canvas built once per marked man (and once per animation frame he shows). */
CSC.FOCUS = true; CSC.GRADE = false; /* GRADE true = the old blue vignette + muted colour on top (the v5 look) */
var FIM = {};
function fimg(u) { var i = FIM[u]; if (!i) { i = FIM[u] = new Image(); i.src = u; } return i; }
function fcv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
function fdim(p, full) { if (!p || p === 'auto') return null; return /%$/.test(p) ? full * parseFloat(p) / 100 : parseFloat(p); }
function fpos(p, free) { return /%$/.test(p) ? free * parseFloat(p) / 100 : parseFloat(p) || 0; }
function furl(cs) { var m = /url\(["']?([^"')]+)["']?\)/.exec(cs.backgroundImage || ''); return m ? m[1] : null; }
/* the sprite's current frame as {img, sx, sy, sw, sh, w, h}, read from its CSS background (sheet size + position); null when it is not a plain background sprite */
function fcell(el) { var cs = getComputedStyle(el), u = furl(cs); if (!u || /cover|contain/.test(cs.backgroundSize || '')) return null; var im = fimg(u); if (!im.complete || !im.naturalWidth) return null;
  var bw = el.offsetWidth, bh = el.offsetHeight, iw = im.naturalWidth, ih = im.naturalHeight, sz = (cs.backgroundSize || 'auto').split(' '), W0 = fdim(sz[0], bw), H0 = fdim(sz[1] || 'auto', bh);
  if (W0 == null && H0 == null) { W0 = iw; H0 = ih; } else if (W0 == null) W0 = H0 * iw / ih; else if (H0 == null) H0 = W0 * ih / iw; if (!(W0 > 0 && H0 > 0 && bw > 0 && bh > 0)) return null;
  var ps = (cs.backgroundPosition || '0% 0%').split(' '), px = fpos(ps[0], bw - W0), py = fpos(ps[1] || '0px', bh - H0);
  return { img: im, sx: -px * iw / W0, sy: -py * ih / H0, sw: bw * iw / W0, sh: bh * ih / H0, w: bw, h: bh, key: u + '|' + cs.backgroundPosition + '|' + cs.backgroundSize }; }
function fput(g, c, dx, dy, dw, dh) { var sx = c.sx, sy = c.sy, sw = c.sw, sh = c.sh, iw = c.img.naturalWidth, ih = c.img.naturalHeight, kx = dw / sw, ky = dh / sh; /* clip the source rect to the sheet (old Safari refuses an out-of-range source) */
  if (sx < 0) { dx -= sx * kx; dw += sx * kx; sw += sx; sx = 0; } if (sy < 0) { dy -= sy * ky; dh += sy * ky; sh += sy; sy = 0; } if (sx + sw > iw) { dw -= (sx + sw - iw) * kx; sw = iw - sx; } if (sy + sh > ih) { dh -= (sy + sh - ih) * ky; sh = ih - sy; }
  if (sw > 0 && sh > 0 && dw > 0 && dh > 0) g.drawImage(c.img, sx, sy, sw, sh, dx, dy, dw, dh); }
function fxf(el) { var cs = getComputedStyle(el), o = (cs.transformOrigin || '0 0').split(' ').map(parseFloat), a = [1, 0, 0, 1, 0, 0], m = /matrix\(([^)]+)\)/.exec(cs.transform || ''); if (m) a = m[1].split(',').map(parseFloat);
  var sc = cs.scale && cs.scale !== 'none' ? cs.scale.split(' ').map(parseFloat) : null; return { m: a, o: [o[0] || 0, o[1] || 0], s: sc ? [sc[0], sc.length > 1 ? sc[1] : sc[0]] : null, t: cs.transform, sc: cs.scale }; }
function fdraw(g, el) { var c = fcell(el); if (!c) return false; var X = fxf(el); g.save(); g.translate(el.offsetLeft, el.offsetTop); g.translate(X.o[0], X.o[1]); if (X.s) g.scale(X.s[0], X.s[1]); g.transform(X.m[0], X.m[1], X.m[2], X.m[3], X.m[4], X.m[5]); g.translate(-X.o[0], -X.o[1]); fput(g, c, 0, 0, c.w, c.h); g.restore(); return true; }
/* where a point of the sprite's box lands in room space (sprites sit by transform: translate3d, so offsetLeft/Top are 0) */
function fpt(el, px, py) { var X = fxf(el), x = px - X.o[0], y = py - X.o[1], m = X.m; if (X.s) { x *= X.s[0]; y *= X.s[1]; } return [m[0] * x + m[2] * y + m[4] + X.o[0] + el.offsetLeft, m[1] * x + m[3] * y + m[5] + X.o[1] + el.offsetTop]; }
var FGP = 14, FGS = 2;
/* the outline glow: the sprite's silhouette, shadow-blurred (canvas shadowBlur, not a filter) three times from off-canvas so only the soft halo lands on the canvas, in warm white */
function fglow(el) { var c = fcell(el); if (!c) return null; var w = c.w, h = c.h, gc = fcv((w + 2 * FGP) * FGS, (h + 2 * FGP) * FGS), g = gc.getContext('2d'), sp = fcv(gc.width, gc.height), sg = sp.getContext('2d'), far = gc.width + 64;
  sg.scale(FGS, FGS); fput(sg, c, FGP, FGP, w, h); g.shadowColor = 'rgba(246,242,232,1)'; g.shadowOffsetX = far; g.shadowOffsetY = 0;
  [3, 3, 6, 6].forEach(function (b) { g.shadowBlur = b; g.drawImage(sp, -far, 0); }); g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0; g.globalCompositeOperation = 'destination-out'; g.drawImage(sp, 0, 0); /* the halo only: it is drawn OVER his sprite (above the game's own purple drop-shadow aura), so his body is cut out of it */ return { cv: gc, key: c.key }; }
var FH = null;
/* called when the Alley Cat is armed (about a second before the window opens): decode the room picture and take its first halving now, so the window opens without a hitch */
function fwarm() { try { var wd = document.getElementById('world'), box = document.getElementById(wd && wd.classList.contains('inside') ? 'wimap' : 'wmap'), u = box && furl(getComputedStyle(box)); if (!u || (FH && FH.u === u)) return; var bg = fimg(u); if (!bg.complete || !bg.naturalWidth || !box.offsetWidth) return;
  var half = fcv(box.offsetWidth / 2, box.offsetHeight / 2); half.getContext('2d').drawImage(bg, 0, 0, half.width, half.height); FH = { u: u, half: half, w: box.offsetWidth, h: box.offsetHeight }; } catch (e) {} }
function foc(O, L) { var wd = document.getElementById('world'), inside = !!(wd && wd.classList.contains('inside')), box = document.getElementById(inside ? 'wimap' : 'wmap'); if (!box || !L.length) return null;
  var cs0 = getComputedStyle(box), u = furl(cs0); if (!u) return null; var bg = fimg(u); if (!bg.complete || !bg.naturalWidth) return null; var RW = box.offsetWidth, RH = box.offsetHeight; if (!RW || !RH) return null;
  var lo = !!(root.FFF_LOFX && root.FFF_LOFX('cscblur')), N = lo ? 6 : 4, cw = Math.ceil(RW / N), ch = Math.ceil(RH / N), t0 = Date.now(); /* low tier: one 1/6 res layer instead of the 1/4 + far pair */
  var half = FH && FH.u === u && FH.w === RW && FH.h === RH ? FH.half : null; if (!half) { half = fcv(RW / 2, RH / 2); half.getContext('2d').drawImage(bg, 0, 0, half.width, half.height); } /* two halvings = a box filter, no shimmer */
  var A = fcv(cw, ch), ag = A.getContext('2d'); ag.drawImage(half, 0, 0, cw, ch); ag.save(); ag.scale(cw / RW, ch / RH);
  var lay = L[0].s.el.parentNode, keep = [W.ryo && W.ryo.el, W.aoi && W.aoi.el, O.q1 && O.q1.s && O.q1.s.el].concat(L.map(function (q) { return q.s.el; })), hid = [], list = [];
  [].forEach.call(box.children, function (e) { if (e.classList && e.classList.contains('wprop')) list.push(e); }); [].forEach.call(lay.children, function (e) { if (e.classList && e.classList.contains('wsp') && keep.indexOf(e) < 0) list.push(e); });
  list.sort(function (a, b) { return (parseInt(a.style.zIndex) || 0) - (parseInt(b.style.zIndex) || 0); });
  list.forEach(function (e) { var s2 = getComputedStyle(e); if (s2.visibility === 'hidden' || s2.display === 'none' || +s2.opacity < 0.05) return; if (fdraw(ag, e)) { e.classList.add('cscbg'); hid.push(e); } });
  ag.restore();
  var B = null; if (!lo) { var sm = fcv(RW / 12, RH / 12); sm.getContext('2d').drawImage(A, 0, 0, sm.width, sm.height); B = fcv(cw, ch); var bg2 = B.getContext('2d'); bg2.drawImage(sm, 0, 0, cw, ch); }
  function cut(g, cx, cy, rx, ry, stops) { g.save(); g.globalCompositeOperation = 'destination-out'; g.scale(cw / RW, ch / RH); g.translate(cx, cy); g.scale(rx, ry); var gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); stops.forEach(function (s) { gr.addColorStop(s[0], 'rgba(0,0,0,' + s[1] + ')'); }); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore(); }
  function mid(e) { return fpt(e, e.offsetWidth / 2, e.offsetHeight * 0.55); }
  var RA = lo ? 130 : 52, FA = lo ? [[0, 1], [22 / RA, 1], [1, 0]] : [[0, 1], [22 / 52, 1], [1, 0]]; /* alpha = clip((R - 22) / 30): sharp inside 22 px of him, then the near blur; far blur from 40 px, full by 200 px (the mockup's numbers, in room px) */
  L.forEach(function (q) { var m = mid(q.s.el); cut(ag, m[0], m[1], RA, RA, FA); if (B) cut(B.getContext('2d'), m[0], m[1], 200, 200, [[0, 1], [0.2, 1], [1, 0]]); });
  var hl = [W.ryo && W.ryo.el, O.q1 && O.q1.s && O.q1.s.el].filter(function (e) { return e && e.offsetWidth; }); /* the lead + the man she is hitting stay sharp: a feathered ellipse of floor round the pair (their figures are on the td3 canvas above) */
  if (hl.length) { var p1 = mid(hl[0]), p2 = mid(hl[hl.length - 1]), cx = (p1[0] + p2[0]) / 2, cy = (p1[1] + p2[1]) / 2 - 8, rx = Math.abs(p1[0] - p2[0]) / 2 + 40, ry = Math.abs(p1[1] - p2[1]) / 2 + 48; cut(ag, cx, cy, rx, ry, [[0, 1], [0.4, 1], [1, 0]]); if (B) cut(B.getContext('2d'), cx, cy, rx, ry, [[0, 1], [0.4, 1], [1, 0]]); }
  var css = 'position:absolute;left:0;top:0;width:' + RW + 'px;height:' + RH + 'px;pointer-events:none;z-index:1'; A.style.cssText = css; box.appendChild(A); if (B) { B.style.cssText = css; box.appendChild(B); } /* z 1: above the room picture and its props, under the sprite layer (z 2) */
  var Dm = fcv(RW / 8, RH / 8), dg = Dm.getContext('2d'); /* the dim: black 0.26 everywhere, cleared round EVERY marked man (clear to 26 px, back to 0.26 at 96 px), over the room picture + both blur layers (under every sprite), so the sharp floor round the pair is dimmed with the rest */
  dg.fillStyle = 'rgba(0,0,0,0.26)'; dg.fillRect(0, 0, Dm.width, Dm.height);
  L.forEach(function (q) { var m = mid(q.s.el); dg.save(); dg.globalCompositeOperation = 'destination-out'; dg.scale(Dm.width / RW, Dm.height / RH); dg.translate(m[0], m[1]); var gr = dg.createRadialGradient(0, 0, 0, 0, 0, 96); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(26 / 96, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); dg.fillStyle = gr; dg.fillRect(-96, -96, 192, 192); dg.restore(); });
  Dm.style.cssText = css; box.appendChild(Dm);
  var G = L.map(function (q) { return { el: q.s.el, q: q, cv: null, key: '', cache: {} }; });
  function put(g) { var e = g.el, c = fcell(e); if (!c) return; var k = c.key; if (g.cv && g.key === k) { place(g, e); return; } var gl = g.cache[k] || (g.cache[k] = fglow(e)); if (!gl) return; if (!g.cv) { g.cv = document.createElement('canvas'); g.cv.className = 'cscgl'; e.parentNode.insertBefore(g.cv, e.nextSibling); }
    g.cv.width = gl.cv.width; g.cv.height = gl.cv.height; g.cv.getContext('2d').drawImage(gl.cv, 0, 0); g.key = k; place(g, e); }
  function place(g, e) { var X = fxf(e), s = g.cv.style, z = parseInt(e.style.zIndex); s.left = (e.offsetLeft - FGP) + 'px'; s.top = (e.offsetTop - FGP) + 'px'; s.width = (e.offsetWidth + 2 * FGP) + 'px'; s.height = (e.offsetHeight + 2 * FGP) + 'px'; s.zIndex = isNaN(z) ? '' : String(z + 1);
    s.transformOrigin = (X.o[0] + FGP) + 'px ' + (X.o[1] + FGP) + 'px'; s.transform = X.t && X.t !== 'none' ? X.t : ''; s.scale = X.sc && X.sc !== 'none' ? X.sc : ''; }
  G.forEach(put); wd.classList.add('cscwf'); ev('world:csc:foc:' + (lo ? 'lo' : 'hi') + ':' + cw + 'x' + ch + ':' + hid.length + ':' + (Date.now() - t0) + 'ms');
  return { tick: function () { G = G.filter(function (g) { if (O.T.some(function (T) { return T.q.s.el === g.el; })) return true; if (g.cv) g.cv.remove(); return false; }); G.forEach(put); },
    off: function () { A.remove(); Dm.remove(); if (B) B.remove(); G.forEach(function (g) { if (g.cv) g.cv.remove(); }); hid.forEach(function (e) { e.classList.remove('cscbg'); }); if (wd) wd.classList.remove('cscwf'); } }; }
