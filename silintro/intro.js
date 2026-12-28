// The Blade and the Flame — silhouette intro (Canvas2D only, no image files). Standalone module.
// Usage: FFFSilIntro.play({ parent, onDone }) -> controller { skip(), destroy() }.  Test page: silintro/test.html
// Built from silintro/src/*.js by silintro/build.py — edit the sources, not this file.
(function (root) {
'use strict';
// LIB: every static layer is painted by this function's scenes. It runs in a Worker (OffscreenCanvas) when it can,
// so the big paints never block the frame loop; the main thread keeps its own copy for geometry and as a fallback.
function LIB(G) {
const W = 390, H = 844;
let DPR = 2, CW = 780, CH = 1688, VT = [2, 0, 0, 2, 0, 0];
// ---- drawing helpers (from the approved style frames, /workspace/sun3/intro/frames.js) ----
// ---------- utilities ----------
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
function lerp(a, b, t) { return a + (b - a) * t; }
function newCanvas(w, h) { if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function mk() { const c = newCanvas(CW, CH); const x = c.getContext('2d'); x.setTransform(VT[0], VT[1], VT[2], VT[3], VT[4], VT[5]); return [c, x]; }
function vgrad(ctx, y0, y1, stops) { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([t, c]) => g.addColorStop(t, c)); return g; }
function radial(ctx, x, y, r, stops) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([t, c]) => g.addColorStop(t, c)); return g; }
function blob(ctx, x, y, r, stops, op = 'source-over') { ctx.save(); ctx.globalCompositeOperation = op; ctx.fillStyle = radial(ctx, x, y, r, stops); ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }

// smooth 1D noise from sines
function noise1(seed) { const r = rng(seed); const o = []; for (let i = 0; i < 6; i++) o.push([r() * 6.28, 0.6 + r() * 0.8]); return (x, f = 1) => { let v = 0, a = 1, fr = f, n = 0; for (let i = 0; i < 6; i++) { v += Math.sin(x * fr * o[i][1] + o[i][0]) * a; n += a; a *= 0.52; fr *= 2.03; } return v / n; }; }

function ridge(ctx, { y, amp, seed, freq = 0.012, fill, rim, rimW = 1.2, rimBlur = 6, peak = 0, bottom = H, sharp = 0 }) {
  const n = noise1(seed); const pts = [];
  for (let x = -10; x <= W + 10; x += 2) { let v = n(x, freq); if (sharp) v = 1 - Math.abs(v) * 2 * sharp - (1 - sharp); pts.push([x, y - v * amp - (peak ? peak(x) : 0)]); }
  ctx.beginPath(); ctx.moveTo(-10, bottom); pts.forEach(p => ctx.lineTo(p[0], p[1])); ctx.lineTo(W + 10, bottom); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill();
  if (rim) { ctx.save(); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.strokeStyle = rim; ctx.lineWidth = rimW; ctx.shadowColor = rim; ctx.shadowBlur = rimBlur; ctx.stroke(); ctx.restore(); }
  return pts;
}

// painterly brush streaks
function streaks(ctx, { seed, n, y0, y1, color, len = [40, 140], th = [1, 4], alpha = [0.02, 0.07], tilt = 0.08, x0 = -40, x1 = W + 40 }) {
  const r = rng(seed); ctx.save();
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), L = lerp(len[0], len[1], r()), t = lerp(th[0], th[1], r());
    ctx.globalAlpha = lerp(alpha[0], alpha[1], r()); ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, L / 2, t / 2, (r() - 0.5) * tilt, 0, 6.283); ctx.fill();
  }
  ctx.restore();
}

function grain(ctx, amt = 10, seed = 7) {
  const c = ctx.canvas, im = ctx.getImageData(0, 0, c.width, c.height), d = im.data, r = rng(seed);
  for (let i = 0; i < d.length; i += 4) { const v = (r() - 0.5) * amt; d[i] += v; d[i + 1] += v; d[i + 2] += v; }
  ctx.putImageData(im, 0, 0);
}

function vignette(ctx, s = 0.75) {
  ctx.save(); const g = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H * 0.48, H * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${s})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// Silhouette with rim light: draw(ctx,color) paints the shape. rim shows on the side opposite (dx,dy).
function sil(ctx, draw, { base = '#000', rim = null, dx = -2, dy = 1, glow = null, blur = 0, alpha = 1, solid = false }) {
  const [c, x] = mk();
  if (rim && solid) { // opaque body, rim band laid on top (no see-through when rim alpha < 1)
    draw(x, base); const [c2, x2] = mk(); draw(x2, rim); x2.globalCompositeOperation = 'destination-out'; x2.save(); x2.translate(dx, dy); draw(x2, '#000'); x2.restore();
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(c2, 0, 0); x.restore();
  } else { draw(x, rim || base);
  if (rim) { x.globalCompositeOperation = 'source-atop'; x.save(); x.translate(dx, dy); draw(x, base); x.restore(); } }
  ctx.save(); ctx.globalAlpha = alpha; if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = blur * DPR; }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c, 0, 0); ctx.restore();
  return c;
}

// ---------- human figure from a pose ----------
// pose units: height 1, feet at y=0, facing right; y negative up.
const POSES = {
  stand: { head: [0, -.915], neck: [0, -.83], shL: [-.1, -.79], shR: [.1, -.79], elL: [-.13, -.62], elR: [.13, -.62], hL: [-.14, -.46], hR: [.14, -.46], hipL: [-.065, -.5], hipR: [.065, -.5], kL: [-.07, -.26], kR: [.07, -.26], fL: [-.08, 0], fR: [.08, 0] },
  pushBack: { head: [0, -.915], neck: [0, -.83], shL: [-.11, -.79], shR: [.11, -.79], elL: [-.22, -.75], elR: [.22, -.75], hL: [-.27, -.83], hR: [.27, -.83], hipL: [-.07, -.5], hipR: [.07, -.5], kL: [-.11, -.26], kR: [.11, -.26], fL: [-.16, 0], fR: [.16, 0] },
  push: { head: [.07, -.885], neck: [.05, -.8], shL: [-.01, -.77], shR: [.08, -.77], elL: [.18, -.74], hL: [.32, -.8], elR: [.22, -.7], hR: [.37, -.74], hipL: [-.04, -.48], hipR: [.03, -.48], kL: [-.13, -.26], kR: [.15, -.28], fL: [-.24, 0], fR: [.18, 0] },
  seal: { head: [.02, -.915], neck: [.01, -.835], shL: [-.03, -.79], shR: [.05, -.79], elL: [.16, -.78], hL: [.3, -.8], elR: [.18, -.74], hR: [.33, -.76], hipL: [-.04, -.5], hipR: [.04, -.5], kL: [-.06, -.26], kR: [.07, -.26], fL: [-.1, 0], fR: [.1, 0] },
  sealBack: { head: [0, -.915], neck: [0, -.83], shL: [-.11, -.79], shR: [.11, -.79], elL: [-.2, -.9], elR: [.2, -.9], hL: [-.23, -1.03], hR: [.23, -1.03], hipL: [-.07, -.5], hipR: [.07, -.5], kL: [-.09, -.26], kR: [.09, -.26], fL: [-.12, 0], fR: [.12, 0] },
  sealFront: { head: [0, -.915], neck: [0, -.83], shL: [-.11, -.79], shR: [.11, -.79], elL: [-.22, -.74], elR: [.22, -.74], hL: [-.2, -.6], hR: [.2, -.6], hipL: [-.07, -.5], hipR: [.07, -.5], kL: [-.08, -.26], kR: [.08, -.26], fL: [-.1, 0], fR: [.1, 0] },
  kneel: { head: [.09, -.66], neck: [.05, -.6], shL: [-.01, -.57], shR: [.06, -.57], elL: [.08, -.43], hL: [.15, -.31], elR: [.11, -.44], hR: [.19, -.33], hipL: [-.05, -.31], hipR: [.02, -.31], kL: [-.09, -.03], kR: [.16, -.27], fL: [-.29, -.01], fR: [.19, 0] },
  slump: { head: [.16, -.5], neck: [.11, -.47], shL: [.03, -.47], shR: [.1, -.47], elL: [.18, -.25], hL: [.24, -.02], elR: [.2, -.3], hR: [.3, -.04], hipL: [-.06, -.3], hipR: [.0, -.3], kL: [.05, -.02], kR: [.1, -.03], fL: [-.22, 0], fR: [-.16, 0] },
  plunge: { head: [.12, -.86], neck: [.09, -.79], shL: [.02, -.76], shR: [.1, -.76], elL: [.2, -.66], hL: [.3, -.66], elR: [.22, -.62], hR: [.31, -.6], hipL: [-.06, -.47], hipR: [.03, -.47], kL: [-.19, -.22], kR: [.19, -.3], fL: [-.36, 0], fR: [.23, 0] },
};

function figure(ctx, pose, x, y, h, color, o = {}) {
  const P = POSES[pose] || pose; const f = o.flip ? -1 : 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(h * f, h);
  ctx.fillStyle = ctx.strokeStyle = color; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const L = (a, w) => { ctx.lineWidth = w; ctx.beginPath(); a.forEach((k, i) => { const p = P[k]; i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); };
  const bulk = o.bulk || 1;
  L(['hipL', 'kL', 'fL'], .085 * bulk); L(['hipR', 'kR', 'fR'], .085 * bulk);
  // torso
  ctx.beginPath(); const s1 = P.shL, s2 = P.shR, h1 = P.hipL, h2 = P.hipR;
  ctx.moveTo(s1[0] - .02 * bulk, s1[1]); ctx.lineTo(s2[0] + .02 * bulk, s2[1]); ctx.lineTo(h2[0] + .02 * bulk, h2[1] + .02); ctx.lineTo(h1[0] - .02 * bulk, h1[1] + .02); ctx.closePath(); ctx.fill();
  ctx.lineWidth = .08 * bulk; ctx.stroke();
  L(['neck', 'shL'], .07 * bulk); L(['neck', 'shR'], .07 * bulk);
  L(['shL', 'elL', 'hL'], .062 * bulk); L(['shR', 'elR', 'hR'], .062 * bulk);
  // hands
  [P.hL, P.hR].forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], .034 * bulk, 0, 6.283); ctx.fill(); });
  // neck + head
  L(['neck', 'head'], .055 * bulk);
  const hr = .068 * (o.headScale || 1); ctx.beginPath(); ctx.arc(P.head[0], P.head[1], hr, 0, 6.283); ctx.fill();
  if (o.hood) { // hood: peaked cowl draping back to shoulders
    const hx = P.head[0], hy = P.head[1]; ctx.beginPath();
    ctx.moveTo(hx + hr * .9, hy + hr * .3); ctx.quadraticCurveTo(hx + hr * 1.1, hy - hr * 1.5, hx - hr * .2, hy - hr * 1.55);
    ctx.quadraticCurveTo(hx - hr * 1.5, hy - hr * .9, hx - hr * 1.7, hy + hr * 1.9); ctx.lineTo(hx + hr * .4, hy + hr * 1.6); ctx.closePath(); ctx.fill();
  }
  if (o.robe) { // robe from chest down, hem with ragged flutter
    const r = o.robe; const hem = r.hem || .04, wl = r.wl || -.2, wr = r.wr || .2, sw = r.sway || 0;
    ctx.beginPath(); ctx.moveTo(s1[0] - .03, s1[1] + .06); ctx.lineTo(s2[0] + .03, s2[1] + .06);
    ctx.quadraticCurveTo(h2[0] + .06, h2[1], wr + sw, -hem);
    const steps = 7; for (let i = 1; i <= steps; i++) { const t = i / steps; ctx.lineTo(lerp(wr, wl, t) + sw * (1 - t * .5), -hem + (i % 2 ? .025 : 0)); }
    ctx.quadraticCurveTo(h1[0] - .06, h1[1], s1[0] - .03, s1[1] + .06); ctx.closePath(); ctx.fill();
  }
  if (o.extra) o.extra(ctx, P);
  ctx.restore();
  return P;
}
function jointAt(P, k, x, y, h, flip) { const p = P[k]; return [x + p[0] * h * (flip ? -1 : 1), y + p[1] * h]; }

// ---------- fire ----------
function tongue(ctx, x, y, len, w, ang) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(-w, 0);
  ctx.bezierCurveTo(-w, -len * .45, w * .2, -len * .6, 0, -len); ctx.bezierCurveTo(w * .4, -len * .55, w * 1.1, -len * .4, w, 0);
  ctx.quadraticCurveTo(0, w * .9, -w, 0); ctx.fill(); ctx.restore();
}
function samplePose(P, x, y, h, flip, n, r) {
  const segs = [['hipL', 'kL'], ['kL', 'fL'], ['hipR', 'kR'], ['kR', 'fR'], ['shL', 'elL'], ['elL', 'hL'], ['shR', 'elR'], ['elR', 'hR'], ['neck', 'hipL'], ['neck', 'hipR'], ['neck', 'head'], ['shL', 'shR'], ['head', 'head'], ['head', 'neck']];
  const out = []; for (let i = 0; i < n; i++) { const s = segs[Math.floor(r() * segs.length)]; const a = jointAt(P, s[0], x, y, h, flip), b = jointAt(P, s[1], x, y, h, flip); const t = r(); out.push([lerp(a[0], b[0], t) + (r() - .5) * h * .07, lerp(a[1], b[1], t) + (r() - .5) * h * .07]); }
  return out;
}


// ---------- shadow creatures: one smooth hunched ghoul outline ----------
function smoothPath(ctx, pts, closed = true) {
  const n = pts.length; const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let m = mid(pts[n - 1], pts[0]); ctx.moveTo(m[0], m[1]);
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; const mm = mid(p, q); ctx.quadraticCurveTo(p[0], p[1], mm[0], mm[1]); }
  if (closed) ctx.closePath();
}
function shade(ctx, x, y, h, seed, color = '#040307', o = {}) {
  // a faceless wraith: leaning column of smoke, crown torn into wisps, long clawed arms reaching ahead
  const r = rng(seed); const d = o.dir ?? 1; const lean = o.lean ?? (.14 + r() * .12); const j = () => (r() - .5) * .06;
  const T = (a, b) => [x + (a - b * lean) * h * d * (o.wide || 1), y + b * h];
  const U = [[-.3 + j(), .02], [-.23, -.2 + j()], [-.2, -.44], [-.17 + j(), -.64], [-.13, -.8],
    [-.16, -.94 + j()], [-.07, -.86], [-.03, -1.02 + j()], [.03, -.88], [.09, -.97 + j()], [.11, -.82],
    [.15, -.7], [.16 + j(), -.52], [.2, -.32], [.32 + j(), .02], [.12, -.02], [0, .03 + j()], [-.14, -.01]];
  const base = U.map(([a, b]) => T(a, b));
  const pts = []; base.forEach((p, i) => { const q = base[(i + 1) % base.length]; pts.push(p); for (let k = 1; k < 3; k++) { const t = k / 3; pts.push([lerp(p[0], q[0], t) + (r() - .5) * h * .06, lerp(p[1], q[1], t) + (r() - .5) * h * .04]); } });
  ctx.save(); ctx.fillStyle = color; ctx.beginPath(); smoothPath(ctx, pts); ctx.fill();
  // arms: long, thin, clawed
  for (let a = 0; a < 2; a++) {
    const s = T(.08 - a * .08, -.68 + a * .04), reach = .5 + r() * .14 - a * .1, drop = .3 + r() * .14;
    const e = T(.1 + reach, -.68 + drop + a * .06);
    const c1 = T(.25, -.76 + a * .05), c2 = T(.1 + reach * .8, -.66 + drop * .5);
    tendril(ctx, s, c1, c2, e, h * (.05 - a * .012), color);
    for (let f = 0; f < 3; f++) { const fe = [e[0] + d * h * (.06 + r() * .04), e[1] + h * (f - 1) * .05 + h * .03]; tendril(ctx, [e[0] - d * h * .01, e[1]], [e[0] + d * h * .03, e[1]], [lerp(e[0], fe[0], .7), lerp(e[1], fe[1], .7)], fe, h * .012, color); }
  }
  // smoke peeling off the crown
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const p = T(-.08 + i * .05, -.9 - (i % 2) * .06); ctx.lineWidth = h * (.026 - i * .004); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.bezierCurveTo(p[0] - d * h * .12, p[1] - h * .06, p[0] - d * h * .18, p[1] - h * .16, p[0] - d * h * (.28 + r() * .2), p[1] - h * (.1 + r() * .16)); ctx.stroke(); }
  for (let i = 0; i < 4; i++) { const bx = x - d * h * (.15 + i * .1); ctx.beginPath(); ctx.ellipse(bx, y, h * (.12 + r() * .1), h * .04, 0, 0, 6.283); ctx.fill(); }
  ctx.restore();
}
// filled tapered tendril along a cubic
function tendril(ctx, p0, p1, p2, p3, w0, col) {
  const N = 24, L = [], R = [];
  const B = t => { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; };
  for (let i = 0; i <= N; i++) { const t = i / N, a = B(t), b = B(Math.min(1, t + .01)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = w0 * (1 - t) * (1 - t * .3); L.push([a[0] - dy / l * w, a[1] + dx / l * w]); R.push([a[0] + dy / l * w, a[1] - dx / l * w]); }
  ctx.fillStyle = col; ctx.beginPath(); L.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); R.reverse().forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.fill();
}
function pine(ctx, x, y, h, col, seed) {
  const r = rng(seed); ctx.fillStyle = col; ctx.fillRect(x - h * .015, y - h * .2, h * .03, h * .2);
  const tiers = 7; ctx.beginPath(); ctx.moveTo(x, y - h);
  for (let i = 1; i <= tiers; i++) { const t = i / tiers, w = h * (.06 + t * .2) * (.85 + r() * .3), yy = y - h + t * h * .85; ctx.lineTo(x + w, yy); ctx.lineTo(x + w * .45, yy - h * .02); }
  for (let i = tiers; i >= 1; i--) { const t = i / tiers, w = h * (.06 + t * .2) * (.85 + r() * .3), yy = y - h + t * h * .85; ctx.lineTo(x - w * .45, yy - h * .02); ctx.lineTo(x - w, yy); }
  ctx.closePath(); ctx.fill();
}

function stars(ctx, seed, n, y0, y1, a = .6) { const r = rng(seed); ctx.save(); ctx.fillStyle = '#fff'; for (let i = 0; i < n; i++) { ctx.globalAlpha = r() * a; const s = r() < .08 ? 1.3 : .7; ctx.fillRect(r() * W, lerp(y0, y1, r()), s, s); } ctx.restore(); }

// seal mark carved in the stones: ring + vertical stroke + three bars (reads as a sigil, not a face)
function sealMark(ctx, x, y, s, col, blur = 12) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.shadowColor = col; ctx.shadowBlur = blur; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - s * 1.35); ctx.lineTo(x, y + s * 1.35);
  [-.45, 0, .45].forEach((k, i) => { const w = s * (i === 1 ? .72 : .5); ctx.moveTo(x - w, y + k * s); ctx.lineTo(x + w, y + k * s); }); ctx.stroke(); ctx.restore();
}
function sealStone(ctx, x, y, w, h, o = {}) {
  const r = rng(o.seed || 9);
  const pts = [[-.5, 0], [-.53, -.3], [-.47, -.7], [-.3, -.94], [-.02, -1], [.26, -.92], [.44, -.66], [.5, -.3], [.52, 0]].map(([a, b]) => [x + a * w + (r() - .5) * w * .04, y + b * h]);
  const path = c => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
  sil(ctx, (c, k) => { c.fillStyle = k; path(c); c.fill(); }, { base: o.fill || '#0b0d16', rim: o.rim, dx: o.dx ?? 2, dy: o.dy ?? 2, glow: o.glow, blur: o.blur || 0 });
  // faint surface texture
  ctx.save(); path(ctx); ctx.clip(); streaks(ctx, { seed: 5, n: 30, y0: y - h, y1: y, x0: x - w / 2, x1: x + w / 2, color: o.tex || '#fff', len: [8, 30], th: [1, 2], alpha: [.02, .05], tilt: 2 }); ctx.restore();
  return path;
}
function warden(ctx, pose, x, y, h, o = {}) {
  const top = o.top || 'rgba(245,248,255,.96)', bot = o.bot || 'rgba(170,195,235,.78)';
  return sil(ctx, (c, k) => { const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, top); g.addColorStop(1, bot); figure(c, pose, x, y, h, g, { hood: true, robe: o.robe || { wl: -.19, wr: .19 }, flip: o.flip }); }, { glow: o.glow || 'rgba(160,195,255,.85)', blur: o.blur ?? 14, alpha: o.alpha ?? 1 });
}

function spiritFlow(ctx, pose, x, y, h, flip, I = 1) {
  const P = POSES[pose]; const J = k => jointAt(P, k, x, y, h, flip);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const hd = J('head'); blob(ctx, hd[0], hd[1] - h * .02, h * .24, [[0, `rgba(255,255,255,${.95 * I})`], [.3, `rgba(200,225,255,${.3 * I})`], [1, 'rgba(150,190,255,0)']], 'lighter');
  [['head', 'neck', 'shL', 'elL', 'hL'], ['head', 'neck', 'shR', 'elR', 'hR']].forEach(chain => {
    for (const [w, a] of [[h * .05, .14], [h * .018, .5], [h * .007, 1]]) { ctx.strokeStyle = `rgba(240,248,255,${a * I})`; ctx.lineWidth = w; ctx.beginPath(); chain.forEach((k, i) => { const p = J(k); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke(); }
    [.4, .7].forEach(t => { const segs = chain.length - 1, f = t * segs, i = Math.floor(f), u = f - i; const a = J(chain[i]), b = J(chain[i + 1]); blob(ctx, lerp(a[0], b[0], u), lerp(a[1], b[1], u), h * .045, [[0, `rgba(255,255,255,${I})`], [1, 'rgba(200,220,255,0)']], 'lighter'); });
  });
  ['hL', 'hR'].forEach(k => { const p = J(k); blob(ctx, p[0], p[1], h * .13, [[0, `rgba(255,255,255,${I})`], [.25, `rgba(210,230,255,${.45 * I})`], [1, 'rgba(160,200,255,0)']], 'lighter'); });
  ctx.restore();
  return [J('hL'), J('hR')];
}
function dimWarden(ctx, pose, x, y, h, o = {}) { return warden(ctx, pose, x, y, h, Object.assign({ top: 'rgba(150,170,210,.55)', bot: 'rgba(70,90,140,.5)', glow: 'rgba(140,175,255,.45)', blur: 10 }, o)); }
function school(ctx) {
  ctx.fillStyle = '#070912';
  ctx.beginPath(); ctx.moveTo(176, 560); ctx.lineTo(176, 330); ctx.lineTo(W + 10, 300); ctx.lineTo(W + 10, 560); ctx.closePath(); ctx.fill();
  ctx.fillRect(278, 236, 44, 100); ctx.beginPath(); ctx.moveTo(272, 240); ctx.lineTo(300, 208); ctx.lineTo(328, 240); ctx.fill();
  ctx.save(); ctx.strokeStyle = 'rgba(170,195,235,.45)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(300, 266, 11, 0, 6.283); ctx.moveTo(300, 266); ctx.lineTo(300, 258); ctx.moveTo(300, 266); ctx.lineTo(306, 269); ctx.stroke(); ctx.restore();
  const r = rng(81); for (let row = 0; row < 4; row++) for (let i = 0; i < 8; i++) { const t = i / 8; const x = lerp(188, W - 8, t), top = lerp(344, 316, t) + row * 56, ww = lerp(15, 19, t), wh = lerp(28, 34, t); ctx.fillStyle = r() < .1 ? 'rgba(130,160,210,.3)' : 'rgba(34,46,74,.6)'; ctx.fillRect(x, top, ww, wh); }
  ctx.save(); ctx.strokeStyle = 'rgba(190,210,245,.55)'; ctx.lineWidth = 1.1; ctx.shadowColor = '#cfe0ff'; ctx.shadowBlur = 6; ctx.beginPath(); ctx.moveTo(176, 330); ctx.lineTo(278, 320); ctx.moveTo(322, 316); ctx.lineTo(W + 10, 300); ctx.moveTo(176, 330); ctx.lineTo(176, 560); ctx.moveTo(272, 240); ctx.lineTo(300, 208); ctx.lineTo(328, 240); ctx.stroke(); ctx.restore();
  // old wing with a curved tile roof
  ctx.fillStyle = '#05060c'; ctx.fillRect(-10, 470, 200, 100);
  const roof = () => { ctx.beginPath(); ctx.moveTo(-20, 476); ctx.quadraticCurveTo(70, 470, 110, 420); ctx.lineTo(170, 420); ctx.quadraticCurveTo(178, 462, 208, 474); ctx.lineTo(208, 480); ctx.lineTo(-20, 482); ctx.closePath(); };
  roof(); ctx.fill(); ctx.save(); ctx.strokeStyle = 'rgba(190,210,245,.5)'; ctx.lineWidth = 1.1; ctx.shadowColor = '#cfe0ff'; ctx.shadowBlur = 5; roof(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(34,46,74,.55)'; for (let i = 0; i < 6; i++) ctx.fillRect(10 + i * 30, 496, 16, 44);
}
function gouki(c, k, gx, gy, h) {
  // hulking brute in profile facing LEFT, fist driven down into the stone. Units of h, feet at 0 (drawn facing right, mirrored).
  c.save(); c.translate(gx, gy); c.scale(-h, h); c.fillStyle = c.strokeStyle = k; c.lineCap = 'round'; c.lineJoin = 'round';
  const S = (pts, w) => { c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
  // long coat flaring behind
  c.beginPath(); c.moveTo(-.04, -.66); c.quadraticCurveTo(-.2, -.44, -.3, -.12); c.lineTo(-.2, -.15); c.lineTo(-.17, -.07); c.quadraticCurveTo(-.08, -.3, .06, -.44); c.closePath(); c.fill();
  // legs, braced wide
  S([[-.02, -.45], [-.12, -.24], [-.22, -.02]], .14); S([[.08, -.45], [.2, -.25], [.24, -.02]], .14);
  c.beginPath(); c.ellipse(-.25, -.025, .075, .032, 0, 0, 6.283); c.ellipse(.29, -.025, .075, .032, 0, 0, 6.283); c.fill();
  // heavy torso, leaning into the blow
  c.beginPath(); smoothPath(c, [[-.08, -.43], [.12, -.46], [.24, -.62], [.25, -.78], [.14, -.9], [.0, -.9], [-.08, -.82], [-.13, -.62]]); c.fill();
  // back arm swung back
  S([[.0, -.8], [-.14, -.67], [-.19, -.5]], .12); c.beginPath(); c.arc(-.195, -.49, .062, 0, 6.283); c.fill();
  // head low and forward between the shoulders, rough hair at the back
  S([[.14, -.82], [.2, -.86]], .09); c.beginPath(); c.arc(.215, -.885, .066, 0, 6.283); c.fill();
  c.beginPath(); c.ellipse(.18, -.92, .06, .035, -.4, 0, 6.283); c.fill();
  // front arm driven down into the stone
  S([[.17, -.79], [.3, -.7], [.42, -.63]], .14); c.beginPath(); c.arc(.44, -.62, .085, 0, 6.283); c.fill();
  c.restore();
}
function vesselForm(c, k, cx, top, h, wd = 1) {
  // weak-spirit "vessel": the same plain human form as the Wardens' bodies, no clothing, hair or detail.
  // h = full height; head at top. Back view (symmetric).
  c.fillStyle = k; const U = (a, b) => [cx + a * h * wd, top + b * h];
  c.beginPath(); c.ellipse(cx, top + .075 * h, .062 * h * Math.sqrt(wd), .074 * h, 0, 0, 6.283); c.fill();
  c.beginPath(); smoothPath(c, [U(-.035, .13), U(-.1, .175), U(-.155, .2), U(-.172, .27), U(-.17, .42), U(-.15, .52), U(-.128, .55),
    U(-.118, .62), U(-.112, .8), U(-.1, 1.02), U(-.02, 1.02), U(0, .62), U(.02, 1.02), U(.1, 1.02), U(.112, .8), U(.118, .62), U(.128, .55),
    U(.15, .52), U(.17, .42), U(.172, .27), U(.155, .2), U(.1, .175), U(.035, .13)]); c.fill();
  c.fillRect(cx - .032 * h * wd, top + .12 * h, .064 * h * wd, .05 * h);
}
function vessel(ctx, cx, top, h, o = {}) {
  // soft, slightly wispy edges: a blurred halo, the body, then a few wisps lifting off the outline
  const col = o.col || '#06040a', glow = o.glow || 'rgba(255,150,80,.55)';
  ctx.save(); ctx.filter = `blur(${Math.max(1.5, h * .012)}px)`; ctx.globalAlpha = o.alpha ?? 1;
  const [c1, x1] = mk(); vesselForm(x1, glow, cx, top, h * 1.0, o.wide || 1);
  // soft wisps of the halo lifting off the shoulders and head (in the glow colour, so they read as vapour, not sticks)
  { const r = rng(o.seed || 31); x1.globalAlpha = .28; x1.fillStyle = glow; for (let i = 0; i < 10; i++) { const sd = i % 2 ? 1 : -1, t = r(); const px = cx + sd * h * lerp(.04, .16, t), py = top + h * lerp(.1, .22, t) - (t < .3 ? h * .06 : 0); tongue(x1, px, py, h * (.025 + r() * .03), h * (.006 + r() * .004), sd * (.3 + r() * .4)); } x1.globalAlpha = 1; } ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(c1, -1.5 * DPR, -2 * DPR); ctx.drawImage(c1, 1.5 * DPR, -2 * DPR); ctx.restore();
  ctx.save(); ctx.globalAlpha = o.alpha ?? 1; ctx.filter = `blur(${Math.max(.8, h * .004)}px)`; const [c2, x2] = mk(); vesselForm(x2, col, cx, top, h, o.wide || 1);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(c2, 0, 0); ctx.restore();
}
function swordsman(c, k, sx, sy, h, o = {}) {
  // hand-authored lunge, facing right: both hands on the hilt in front of the chest. Units of h, feet at 0.
  c.save(); c.translate(sx, sy); c.scale(h, h); c.fillStyle = c.strokeStyle = k; c.lineCap = 'round'; c.lineJoin = 'round';
  const s = o.thin || 1; const S = (pts, w) => { c.lineWidth = w * s; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
  // streaming scarf and tied hair (drawn first, behind)
  if (!o.core) { tendril(c, [-.02, -.73], [-.14, -.76], [-.24, -.66], [-.42, -.7], .045, k); tendril(c, [.0, -.71], [-.12, -.66], [-.22, -.6], [-.36, -.58], .03, k); tendril(c, [.06, -.88], [-.04, -.92], [-.12, -.88], [-.24, -.94], .022, k); }
  // legs
  S([[-.02, -.47], [-.17, -.26], [-.32, -.04]], .1); S([[-.32, -.04], [-.38, -.01]], .05);
  S([[.05, -.47], [.2, -.31], [.22, -.03]], .1); S([[.22, -.02], [.29, -.01]], .05);
  // hakama-like flare at the hips
  if (!o.core) { c.beginPath(); c.moveTo(-.08, -.5); c.lineTo(.1, -.5); c.lineTo(.2, -.3); c.lineTo(.05, -.36); c.lineTo(-.16, -.28); c.closePath(); c.fill(); }
  // torso, leaning into the thrust
  c.beginPath(); smoothPath(c, [[-.07, -.46], [.09, -.47], [.13, -.6], [.11, -.71], [.06, -.765], [-.04, -.75], [-.08, -.62]]); c.fill();
  // arms to the hilt
  S([[.0, -.71], [.15, -.56], [.29, -.55]], .065); S([[.07, -.71], [.2, -.62], [.3, -.6]], .065);
  c.beginPath(); c.arc(.3, -.585, .035 * s, 0, 6.283); c.fill();
  // head + topknot
  S([[.05, -.75], [.09, -.8]], .05); c.beginPath(); c.ellipse(.1, -.835, .052 * s, .062 * s, .2, 0, 6.283); c.fill();
  if (!o.core) { c.beginPath(); c.arc(.075, -.9, .022, 0, 6.283); c.fill(); }
  c.restore();
  return [sx + .3 * h, sy - .585 * h];
}
// ---- animated-intro figures: the flaming swordsman in several poses, Gouki walking / winding up ----
// Swordsman pose units: h = height, feet at y=0, facing right (flip mirrors). Hand-authored so every pose reads as a person.
const SW_POSES = {
  plunge: { legs: [[[-.02, -.47], [-.17, -.26], [-.32, -.04]], [[.05, -.47], [.2, -.31], [.22, -.03]]], feet: [[[-.32, -.04], [-.38, -.01]], [[.22, -.02], [.29, -.01]]],
    torso: [[-.07, -.46], [.09, -.47], [.13, -.6], [.11, -.71], [.06, -.765], [-.04, -.75], [-.08, -.62]],
    arms: [[[.0, -.71], [.15, -.56], [.29, -.55]], [[.07, -.71], [.2, -.62], [.3, -.6]]], hand: [.3, -.585], neck: [[.05, -.75], [.09, -.8]], head: [.1, -.835, .2], knot: [.075, -.9],
    tip: [.3, -.05], scarf: 1 },
  raise: { legs: [[[-.03, -.45], [-.2, -.26], [-.32, -.02]], [[.05, -.45], [.21, -.29], [.25, -.02]]], feet: [[[-.32, -.02], [-.38, -.005]], [[.25, -.02], [.32, -.005]]],
    torso: [[-.08, -.44], [.08, -.45], [.11, -.58], [.1, -.7], [.05, -.75], [-.05, -.74], [-.09, -.6]],
    arms: [[[.0, -.71], [.1, -.84], [.17, -.97]], [[.06, -.71], [.15, -.83], [.19, -.96]]], hand: [.18, -.97], neck: [[.03, -.74], [.05, -.79]], head: [.055, -.83, .1], knot: [.02, -.89],
    tip: [.5, -1.36], scarf: 1 },
  slashA: { legs: [[[-.03, -.46], [-.2, -.27], [-.36, -.03]], [[.05, -.46], [.24, -.3], [.27, -.02]]], feet: [[[-.36, -.03], [-.42, -.005]], [[.27, -.02], [.34, -.005]]],
    torso: [[-.07, -.45], [.09, -.46], [.14, -.59], [.13, -.7], [.08, -.755], [-.03, -.745], [-.08, -.61]],
    arms: [[[.08, -.71], [.23, -.68], [.37, -.65]], [[.0, -.71], [-.12, -.63], [-.21, -.57]]], hand: [.38, -.65], neck: [[.07, -.745], [.11, -.79]], head: [.12, -.825, .3], knot: [.09, -.89],
    tip: [.92, -.5], scarf: 1, backHand: [-.215, -.565] },
  slashB: { legs: [[[-.02, -.46], [-.14, -.25], [-.27, -.02]], [[.05, -.46], [.18, -.27], [.18, -.02]]], feet: [[[-.27, -.02], [-.33, -.005]], [[.18, -.02], [.25, -.005]]],
    torso: [[-.07, -.45], [.08, -.46], [.12, -.6], [.1, -.71], [.05, -.76], [-.05, -.745], [-.09, -.61]],
    arms: [[[.06, -.71], [.2, -.8], [.3, -.9]], [[.0, -.71], [.16, -.78], [.28, -.88]]], hand: [.3, -.895], neck: [[.04, -.75], [.07, -.8]], head: [.075, -.835, .15], knot: [.04, -.9],
    tip: [.66, -1.3], scarf: 1 },
  rest: { legs: [[[-.02, -.47], [-.06, -.25], [-.1, -.02]], [[.05, -.47], [.09, -.25], [.12, -.02]]], feet: [[[-.1, -.02], [-.16, -.005]], [[.12, -.02], [.19, -.005]]],
    torso: [[-.07, -.46], [.08, -.47], [.1, -.6], [.09, -.71], [.04, -.765], [-.05, -.75], [-.08, -.62]],
    arms: [[[.06, -.71], [.1, -.58], [.14, -.47]], [[-.02, -.71], [-.06, -.58], [-.06, -.47]]], hand: [.14, -.465], neck: [[.03, -.76], [.04, -.8]], head: [.045, -.835, .05], knot: [.01, -.9],
    tip: [.42, -.06], scarf: .6 },
};
function swForm(c, k, sx, sy, h, pose, o = {}) {
  const P = SW_POSES[pose]; const f = o.flip ? -1 : 1;
  c.save(); c.translate(sx, sy); c.scale(h * f, h); c.fillStyle = c.strokeStyle = k; c.lineCap = 'round'; c.lineJoin = 'round';
  const s = o.thin || 1; const S = (pts, w) => { c.lineWidth = w * s; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
  if (!o.core && P.scarf) { const a = P.scarf, n = P.neck[0], hd = P.head; tendril(c, [n[0] - .07, n[1] + .02], [n[0] - .19, n[1] - .01], [n[0] - .29, n[1] + .09 * a], [n[0] - .47 * a, n[1] + .05 * a], .045, k);
    tendril(c, [n[0] - .05, n[1] + .04], [n[0] - .17, n[1] + .09], [n[0] - .27, n[1] + .15 * a], [n[0] - .41 * a, n[1] + .17 * a], .03, k);
    tendril(c, [P.knot[0], P.knot[1] + .02], [P.knot[0] - .1, P.knot[1] - .02], [P.knot[0] - .18, P.knot[1] + .02], [P.knot[0] - .3 * a, P.knot[1] - .04 * a], .022, k); }
  P.legs.forEach(l => S(l, .1)); P.feet.forEach(l => S(l, .05));
  if (!o.core) { const [a, b] = P.legs; c.beginPath(); c.moveTo(a[0][0] - .06, a[0][1] - .03); c.lineTo(b[0][0] + .05, b[0][1] - .03); c.lineTo(lerp(b[0][0], b[1][0], .55) + .03, lerp(b[0][1], b[1][1], .55)); c.lineTo(b[0][0], b[0][1] + .1); c.lineTo(lerp(a[0][0], a[1][0], .6) - .02, lerp(a[0][1], a[1][1], .6)); c.closePath(); c.fill(); }
  c.beginPath(); smoothPath(c, P.torso); c.fill();
  P.arms.forEach(a => S(a, .065));
  c.beginPath(); c.arc(P.hand[0], P.hand[1], .035 * s, 0, 6.283); c.fill(); if (P.backHand) { c.beginPath(); c.arc(P.backHand[0], P.backHand[1], .03 * s, 0, 6.283); c.fill(); }
  S(P.neck, .05); c.beginPath(); c.ellipse(P.head[0], P.head[1], .052 * s, .062 * s, P.head[2], 0, 6.283); c.fill();
  if (!o.core) { c.beginPath(); c.arc(P.knot[0], P.knot[1], .022, 0, 6.283); c.fill(); }
  c.restore();
  const J = q => [sx + q[0] * h * f, sy + q[1] * h];
  return { hand: J(P.hand), tip: J(P.tip), head: J(P.head) };
}
function swPts(sx, sy, h, pose, flip) { const P = SW_POSES[pose], f = flip ? -1 : 1, J = q => [sx + q[0] * h * f, sy + q[1] * h]; return { hand: J(P.hand), tip: J(P.tip), head: J(P.head) }; }
// points along the outline used for fire tongues (live and baked)
function swEdges(pose, sx, sy, h, flip) {
  const P = SW_POSES[pose], f = flip ? -1 : 1, out = []; const J = q => [sx + q[0] * h * f, sy + q[1] * h];
  const seg = (a, b, n) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; out.push(J([lerp(a[0], b[0], t), lerp(a[1], b[1], t)])); } };
  P.torso.forEach((p, i) => seg(p, P.torso[(i + 1) % P.torso.length], 2)); P.arms.forEach(a => { seg(a[0], a[1], 2); seg(a[1], a[2], 2); });
  P.legs.forEach(l => { seg(l[0], l[1], 2); seg(l[1], l[2], 2); }); for (let i = 0; i < 4; i++) out.push(J([P.head[0], P.head[1] - .03]));
  return out;
}
// the full burning man, baked: glowing body, ember core, flames, white-hot sword. Returns hand/tip/head points.
function fireMan(ctx, sx, sy, sh, pose, o = {}) {
  const flip = !!o.flip, P = SW_POSES[pose];
  if (o.sword !== false) { const g = swPts(sx, sy, sh, pose, flip); // sword behind the body glow
    ctx.save(); ctx.lineCap = 'round'; ctx.shadowColor = '#ffd080'; ctx.shadowBlur = 14; ctx.strokeStyle = '#fff4da'; ctx.lineWidth = Math.max(2.2, sh * .013);
    const dx = g.tip[0] - g.hand[0], dy = g.tip[1] - g.hand[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    ctx.beginPath(); ctx.moveTo(g.hand[0] - ux * sh * .08, g.hand[1] - uy * sh * .08); ctx.lineTo(g.tip[0], g.tip[1]); ctx.stroke();
    ctx.lineWidth = Math.max(2, sh * .011); ctx.beginPath(); const gx = g.hand[0] + ux * sh * .045, gy = g.hand[1] + uy * sh * .045; ctx.moveTo(gx - uy * sh * .045, gy + ux * sh * .045); ctx.lineTo(gx + uy * sh * .045, gy - ux * sh * .045); ctx.stroke(); ctx.restore(); }
  sil(ctx, (c, k) => swForm(c, k, sx, sy, sh, pose, { flip }), { base: '#ffcf6a', glow: 'rgba(255,110,20,1)', blur: o.blur ?? 24, alpha: o.alpha ?? 1 });
  { const [bc, bx] = mk(); swForm(bx, '#fff', sx, sy, sh, pose, { flip }); bx.globalCompositeOperation = 'source-atop'; bx.filter = 'blur(5px)'; swForm(bx, '#f0661a', sx + 1, sy + 1, sh, pose, { flip, core: true, thin: .6 });
    bx.filter = 'none'; bx.fillStyle = radial(bx, sx - 30 * (flip ? -1 : 1), sy, sh * .8, [[0, 'rgba(150,30,0,.55)'], [1, 'rgba(150,30,0,0)']]); bx.fillRect(-W, -H, 3 * W, 3 * H);
    ctx.save(); ctx.globalAlpha = o.alpha ?? 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bc, 0, 0); ctx.restore(); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = o.alpha ?? 1; const fr = rng(o.seed || 101), E = swEdges(pose, sx, sy, sh, flip), hd = swPts(sx, sy, sh, pose, flip).head;
  const lean = (flip ? .55 : -.55);
  for (let i = 0; i < 24; i++) { ctx.fillStyle = i % 3 ? 'rgba(255,120,25,.42)' : 'rgba(255,220,140,.45)'; tongue(ctx, hd[0] + (fr() - .5) * sh * .06, hd[1] - sh * .02 + (fr() - .5) * sh * .03, sh * (.07 + fr() * .13), sh * (.012 + fr() * .01), lean * 1.6 + (fr() - .5) * .6); }
  for (let i = 0; i < (o.flames ?? 150); i++) { const e = E[Math.floor(fr() * E.length)]; const px = e[0] + (fr() - .5) * sh * .05, py = e[1] + (fr() - .5) * sh * .05; const g = fr(); ctx.fillStyle = g < .5 ? 'rgba(255,85,10,.32)' : g < .85 ? 'rgba(255,150,40,.3)' : 'rgba(255,225,150,.36)'; tongue(ctx, px, py, sh * (.04 + fr() * .1), sh * (.01 + fr() * .014), lean + (fr() - .5) * .6); }
  ctx.restore();
  return swPts(sx, sy, sh, pose, flip);
}

// Gouki (anonymous): hulking profile facing LEFT (drawn facing right, mirrored). 'walk' = mid-stride, 'wind' = over the stone, fist cocked overhead.
function goukiPose(c, k, gx, gy, h, pose) {
  c.save(); c.translate(gx, gy); c.scale(-h, h); c.fillStyle = c.strokeStyle = k; c.lineCap = 'round'; c.lineJoin = 'round';
  const S = (pts, w) => { c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); };
  if (pose === 'walk') {
    c.beginPath(); c.moveTo(-.06, -.7); c.quadraticCurveTo(-.2, -.46, -.27, -.16); c.lineTo(-.18, -.18); c.lineTo(-.14, -.1); c.quadraticCurveTo(-.06, -.32, .05, -.46); c.closePath(); c.fill();
    S([[-.01, -.45], [-.09, -.24], [-.18, -.03]], .14); S([[.08, -.45], [.15, -.25], [.2, -.03]], .14);
    c.beginPath(); c.ellipse(-.2, -.03, .075, .032, .2, 0, 6.283); c.ellipse(.25, -.025, .075, .032, 0, 0, 6.283); c.fill();
    c.beginPath(); smoothPath(c, [[-.1, -.43], [.1, -.46], [.18, -.62], [.18, -.8], [.08, -.92], [-.05, -.91], [-.13, -.8], [-.15, -.6]]); c.fill();
    S([[-.02, -.83], [-.11, -.66], [-.12, -.5]], .12); c.beginPath(); c.arc(-.12, -.48, .062, 0, 6.283); c.fill();
    S([[.12, -.86], [.16, -.9]], .09); c.beginPath(); c.arc(.17, -.935, .066, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(.13, -.97, .06, .035, -.4, 0, 6.283); c.fill();
    S([[.12, -.83], [.2, -.66], [.24, -.5]], .13); c.beginPath(); c.arc(.245, -.48, .07, 0, 6.283); c.fill();
  } else { // wind-up over the stone
    c.beginPath(); c.moveTo(-.06, -.68); c.quadraticCurveTo(-.22, -.46, -.32, -.14); c.lineTo(-.22, -.16); c.lineTo(-.18, -.08); c.quadraticCurveTo(-.08, -.3, .05, -.45); c.closePath(); c.fill();
    S([[-.02, -.45], [-.13, -.24], [-.23, -.02]], .14); S([[.08, -.45], [.2, -.26], [.25, -.02]], .14);
    c.beginPath(); c.ellipse(-.26, -.025, .075, .032, 0, 0, 6.283); c.ellipse(.3, -.025, .075, .032, 0, 0, 6.283); c.fill();
    c.beginPath(); smoothPath(c, [[-.08, -.43], [.12, -.46], [.22, -.62], [.22, -.8], [.12, -.92], [-.02, -.92], [-.1, -.82], [-.13, -.62]]); c.fill();
    S([[.16, -.8], [.28, -.7], [.36, -.6]], .12); c.beginPath(); c.arc(.37, -.58, .065, 0, 6.283); c.fill(); // lead arm reaching for the stone
    S([[.17, -.89], [.22, -.93]], .09); c.beginPath(); c.arc(.24, -.95, .066, 0, 6.283); c.fill(); c.beginPath(); c.ellipse(.2, -.99, .06, .035, -.4, 0, 6.283); c.fill();
    S([[.02, -.86], [-.06, -1.02], [.04, -1.14]], .14); c.beginPath(); c.arc(.05, -1.17, .085, 0, 6.283); c.fill(); // fist cocked high
  }
  c.restore();
}
// ---- scenes, part A: the beginning, fighting back, the seals ----
const SC = {};
function ridgePts({ y, amp, seed, freq = 0.012, peak = 0, sharp = 0 }) { const n = noise1(seed); const pts = []; for (let x = -10; x <= W + 10; x += 2) { let v = n(x, freq); if (sharp) v = 1 - Math.abs(v) * 2 * sharp - (1 - sharp); pts.push([x, y - v * amp - (peak ? peak(x) : 0)]); } return pts; }
function yAt(pts, x) { for (let i = 1; i < pts.length; i++) if (pts[i][0] >= x) { const a = pts[i - 1], b = pts[i], t = (x - a[0]) / (b[0] - a[0] || 1); return lerp(a[1], b[1], t); } return pts[pts.length - 1][1]; }
const R1 = { far: { y: 462, amp: 16, seed: 21, freq: .022 }, r2: { y: 492, amp: 22, seed: 22, freq: .012 }, r3: { y: 540, amp: 28, seed: 23, freq: .009 }, r4: { y: 615, amp: 30, seed: 24, freq: .008 }, r5: { y: 720, amp: 36, seed: 25, freq: .006 } };

// 1. hills and rivers under a pale glow (frame 1 without the dark)
SC.hillsBg = (ctx, p) => {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#05060d'], [.28, '#0e1126'], [.46, '#2a2d54'], [.53, '#7a77a0'], [.58, '#3a3b63'], [1, '#07080f']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  stars(ctx, 11, 110, 70, 360);
  blob(ctx, 240, 452, 250, [[0, 'rgba(255,250,236,.6)'], [.22, 'rgba(215,210,240,.24)'], [1, 'rgba(120,120,180,0)']], 'lighter');
  streaks(ctx, { seed: 3, n: 120, y0: 150, y1: 430, color: '#c9c6ea', len: [70, 240], th: [2, 7], alpha: [.015, .045] });
  streaks(ctx, { seed: 4, n: 50, y0: 380, y1: 450, color: '#fff6e6', len: [40, 160], th: [1, 3], alpha: [.03, .08] });
  ridge(ctx, Object.assign({ fill: '#4c4c78', rim: 'rgba(255,248,232,.75)', rimBlur: 8 }, R1.far));
  ridge(ctx, Object.assign({ fill: '#34355e', rim: 'rgba(235,230,255,.45)' }, R1.r2));
  const rv = t => [238 + Math.sin(t * 6.5 + .3) * 80 * t - 50 * t, lerp(482, 900, t * t * .4 + t * .6)];
  const river = () => { ctx.beginPath(); for (let i = 0; i <= 50; i++) { const t = i / 50, q = rv(t); ctx.lineTo(q[0] - 1.5 - t * t * 70, q[1]); } for (let i = 50; i >= 0; i--) { const t = i / 50, q = rv(t); ctx.lineTo(q[0] + 1.5 + t * t * 70, q[1]); } ctx.closePath(); };
  ridge(ctx, Object.assign({ fill: '#232444', rim: 'rgba(215,210,245,.3)' }, R1.r3));
  ctx.save(); river(); ctx.clip(); ctx.fillStyle = vgrad(ctx, 482, 900, [[0, 'rgba(255,248,232,.95)'], [.25, 'rgba(180,178,220,.55)'], [1, 'rgba(50,50,95,.35)']]); ctx.fillRect(0, 470, W, 430);
  streaks(ctx, { seed: 26, n: 60, y0: 500, y1: 860, color: '#fff', len: [6, 30], th: [.6, 1.4], alpha: [.1, .3], tilt: .05 }); ctx.restore();
  ridge(ctx, Object.assign({ fill: 'rgba(18,19,38,.93)', rim: 'rgba(200,195,235,.22)' }, R1.r4));
  ridge(ctx, Object.assign({ fill: '#0a0b14', rim: 'rgba(190,185,230,.14)', bottom: H + 200 }, R1.r5));
  ctx.fillStyle = '#0a0b14'; ctx.fillRect(-W, H, 3 * W, H);
};
// the dark tide over those hills; p.shift pushes it further right, p.swarm adds more shapes
SC.hillsDark = (ctx, p = {}) => {
  const sh = p.shift || 0; const far = ridgePts(R1.far), r2 = ridgePts(R1.r2), r3 = ridgePts(R1.r3), r4 = ridgePts(R1.r4), r5 = ridgePts(R1.r5);
  const edge = yy => 60 + sh + (yy - 440) * .32;
  sil(ctx, (x, col) => {
    x.fillStyle = col; const n = noise1(77);
    x.save(); x.beginPath(); x.moveTo(-10, H + 200); far.forEach(q => x.lineTo(q[0], q[1] + 1)); x.lineTo(W + 10, H + 200); x.closePath(); x.clip();
    x.beginPath(); x.moveTo(-W, 440);
    for (let yy = 440; yy <= 1000; yy += 3) x.lineTo(edge(yy) + n(yy, .03) * 26 + Math.max(0, n(yy * 1.7, .06)) * 30, yy);
    x.lineTo(-W, 1000); x.closePath(); x.fill();
    [[far, 210, 3], [r2, 250, 5], [r3, 300, 7], [r4, 340, 9], [r5, 380, 12]].forEach(([pts, reach, w]) => {
      const sel = pts.filter(q => q[0] > 0 && q[0] < reach + sh); x.beginPath();
      sel.forEach((q, i) => { const t = i / sel.length; const ww = w * (1 - t) * (1 + .4 * Math.sin(i * .3)); i ? x.lineTo(q[0], q[1] - ww * .4) : x.moveTo(q[0], q[1] - ww * .4); });
      for (let i = sel.length - 1; i >= 0; i--) { const t = i / sel.length; const ww = w * (1 - t); x.lineTo(sel[i][0], sel[i][1] + ww * 1.6); }
      x.closePath(); x.fill();
    });
    x.restore();
    [[18, 462, 44, 5], [54, 458, 58, 6], [94, 462, 40, 7], [128, 457, 52, 8], [164, 462, 36, 9], [194, 463, 26, 10]].forEach(([a, b, c, d]) => shade(x, a + sh * .8, b + 6, c, d, col, { dir: 1 }));
    [[30, 568, 100, 12], [104, 628, 116, 13], [44, 770, 176, 15]].forEach(([a, b, c, d]) => shade(x, a + sh, b, c, d, col, { dir: 1 }));
    if (p.swarm) [[150, 600, 110, 31], [220, 690, 150, 32], [300, 560, 80, 33], [250, 520, 60, 34], [330, 640, 120, 35]].forEach(([a, b, c, d]) => shade(x, a, b, c, d, col, { dir: 1 }));
  }, { base: '#020104', rim: p.rim || 'rgba(175,155,235,.85)', dx: -1, dy: 1.2, glow: 'rgba(80,50,150,.5)', blur: 12 });
};

// 1b. Wardens standing on a crest against the glow (bg + figures as separate layers)
const CREST = { y: 640, amp: 26, seed: 31, freq: .007 };
const CREST_W = [[92, 112, 1], [146, 128, 1], [196, 142, 0], [246, 128, 0], [300, 112, 0]];
SC.crestBg = (ctx) => {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#04050c'], [.3, '#10142c'], [.5, '#2c3260'], [.62, '#8c8cb6'], [.7, '#262a4c'], [1, '#05060c']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  stars(ctx, 17, 140, 60, 420, .7);
  streaks(ctx, { seed: 18, n: 110, y0: 180, y1: 520, color: '#cfd2f2', len: [70, 240], th: [2, 7], alpha: [.015, .045] });
  blob(ctx, 196, 560, 300, [[0, 'rgba(255,252,240,.7)'], [.2, 'rgba(210,215,250,.25)'], [1, 'rgba(120,130,200,0)']], 'lighter');
  ridge(ctx, { y: 560, amp: 20, seed: 32, freq: .02, fill: '#3e4170', rim: 'rgba(255,250,240,.6)' });
  // the dark massing on the far hills, both sides
  sil(ctx, (x, col) => { x.fillStyle = col; const n = noise1(33); x.beginPath(); x.moveTo(-10, 620); for (let xx = -10; xx <= W + 10; xx += 3) { const side = Math.max(0, Math.abs(xx - 196) - 70) / 130; x.lineTo(xx, 572 - side * 26 + n(xx, .05) * 6); } x.lineTo(W + 10, 620); x.closePath(); x.fill();
    [[20, 560, 40, 1, 1], [56, 566, 34, 2, 1], [336, 562, 40, 3, -1], [372, 556, 46, 4, -1], [96, 574, 28, 5, 1], [300, 572, 30, 6, -1]].forEach(([a, b, c, d, dir]) => shade(x, a, b, c, d, col, { dir })); },
    { base: '#05040a', rim: 'rgba(180,165,240,.7)', dx: 0, dy: 1.2 });
  ridge(ctx, Object.assign({ fill: '#090a14', rim: 'rgba(240,240,255,.7)', rimBlur: 8, bottom: H + 200 }, CREST));
  ctx.fillStyle = '#090a14'; ctx.fillRect(-W, H, 3 * W, H);
};
SC.crestWardens = (ctx, p = {}) => { const pts = ridgePts(CREST), soft = p.soft ? { top: 'rgba(232,240,255,.8)', bot: 'rgba(120,145,205,.55)', glow: 'rgba(160,190,255,.6)', blur: 10 } : {};
  CREST_W.forEach(([x, h, f]) => { const y = yAt(pts, x) + 3; warden(ctx, 'stand', x, y, h, Object.assign({ flip: !!f, robe: { wl: -.2, wr: .2 } }, soft)); }); };

// 2a. the north pass (frame 2) — bg and Wardens split
SC.passBg = (ctx) => {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#0a0f19'], [.25, '#1b2738'], [.45, '#62758d'], [.53, '#a8b8c9'], [.6, '#4a586c'], [1, '#121924']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  stars(ctx, 12, 50, 70, 220, .4);
  streaks(ctx, { seed: 5, n: 120, y0: 120, y1: 440, color: '#d8e4f0', len: [50, 200], th: [2, 8], alpha: [.015, .05], tilt: .2 });
  ridge(ctx, { y: 418, amp: 60, seed: 43, freq: .022, fill: '#55657a', rim: 'rgba(255,255,255,.8)', sharp: 1 });
  ridge(ctx, { y: 452, amp: 30, seed: 44, freq: .018, fill: '#3a485e', rim: 'rgba(235,242,255,.5)', sharp: 1 });
  blob(ctx, 195, 500, 210, [[0, 'rgba(255,255,255,.55)'], [.25, 'rgba(200,225,255,.22)'], [1, 'rgba(120,160,255,0)']], 'lighter');
  sil(ctx, (x, col) => {
    x.fillStyle = col; const n = noise1(91); x.beginPath(); x.moveTo(80, 470);
    for (let xx = 80; xx <= 310; xx += 3) x.lineTo(xx, 450 + n(xx, .05) * 8); x.lineTo(310, 500); x.lineTo(80, 500); x.closePath(); x.fill();
    [[112, 468, 62, 3, 1], [278, 470, 64, 4, -1], [150, 478, 84, 5, 1], [240, 480, 88, 6, -1], [196, 470, 72, 8, 1], [126, 500, 104, 9, 1], [266, 502, 108, 10, -1], [196, 506, 96, 11, 1]].forEach(([a, b, c, d, dir]) => shade(x, a, b, c, d, col, { dir: dir, lean: .22 }));
  }, { base: '#05060b', rim: 'rgba(190,175,245,.75)', dx: 0, dy: 1.6, glow: 'rgba(40,20,80,.5)', blur: 8 });
  const wall = (side) => {
    const n = noise1(side ? 41 : 42); const pts = [];
    for (let y = -10; y <= 900; y += 3) { const t = (y + 10) / 870; let xx = lerp(8, 92, Math.min(1, t * 1.6)) + n(y, .025) * 16 + n(y, .1) * 5; if (t > .62) xx = 92 + n(y, .025) * 16 - (t - .62) * 300; pts.push([side ? W - xx : xx, y]); }
    const path = () => { ctx.beginPath(); ctx.moveTo(side ? W + 60 : -60, -10); pts.forEach(q => ctx.lineTo(...q)); ctx.lineTo(side ? W + 60 : -60, H + 60); ctx.closePath(); };
    const g = ctx.createLinearGradient(side ? W - 110 : 110, 0, side ? W : 0, 0); g.addColorStop(0, side ? '#3b4a60' : '#43546b'); g.addColorStop(.35, '#1e2838'); g.addColorStop(1, '#0d121b');
    path(); ctx.fillStyle = g; ctx.fill();
    ctx.save(); path(); ctx.clip(); ctx.filter = 'blur(1.2px)'; const r = rng(side ? 45 : 46);
    for (let i = 0; i < 9; i++) { const k = Math.floor(10 + r() * 170), q0 = pts[k], q = pts[k + 8 + Math.floor(r() * 10)]; const s = side ? 1 : -1; ctx.fillStyle = `rgba(220,232,248,${.12 + r() * .14})`; ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q[0], q[1]); ctx.lineTo(q[0] + s * (14 + r() * 24), q[1] + 8 + r() * 16); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(240,246,255,.7)'; ctx.lineWidth = 1.3; ctx.shadowColor = '#fff'; ctx.shadowBlur = 7; ctx.beginPath(); pts.slice(0, 190).forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.stroke(); ctx.restore();
  };
  wall(0); wall(1);
  ctx.fillStyle = vgrad(ctx, 480, H, [[0, '#aebdcd'], [.3, '#5f6f85'], [1, '#121924']]);
  ctx.beginPath(); ctx.moveTo(-10, 570); ctx.quadraticCurveTo(W / 2, 486, W + 10, 570); ctx.lineTo(W + 10, H + 60); ctx.lineTo(-10, H + 60); ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [w, a] of [[24, .07], [8, .22], [2.2, .9]]) { ctx.strokeStyle = `rgba(230,240,255,${a})`; ctx.lineWidth = w; ctx.shadowColor = '#dde8ff'; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(70, 534); ctx.quadraticCurveTo(195, 490, 320, 534); ctx.stroke(); }
  const rr = rng(49); for (let i = 0; i < 46; i++) { const t = rr(), px = lerp(78, 312, t), py = 534 - Math.sin(t * Math.PI) * 22; ctx.strokeStyle = `rgba(230,240,255,${.05 + rr() * .12})`; ctx.lineWidth = 1 + rr() * 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (rr() - .5) * 8, py - 18 - rr() * 46); ctx.stroke(); }
  ctx.restore();
};
const PASS_W = [[118, 676, 120], [196, 660, 128], [276, 678, 118], [156, 732, 152], [240, 740, 156]];
SC.passWardens = (ctx) => PASS_W.forEach(([x, y, h]) => {
  const P = POSES.pushBack; ['hL', 'hR'].forEach(k => { const [hx, hy] = jointAt(P, k, x, y, h); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(210,230,255,.13)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(lerp(hx, 195, .4), 520); ctx.stroke(); ctx.restore(); });
  warden(ctx, 'pushBack', x, y, h, { robe: { wl: -.21, wr: .21, sway: .03 } }); });

// 2b. desert ruins at night: Wardens back to back on a dune, ringed by the dark
function desertSky(ctx) {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#04050b'], [.3, '#111526'], [.47, '#3a3448'], [.55, '#8a6a5a'], [.6, '#3a2a30'], [1, '#0a0709']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  stars(ctx, 21, 150, 50, 400, .7);
  ctx.save(); ctx.fillStyle = '#f6e7c8'; ctx.shadowColor = '#ffd9a0'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(292, 404, 62, 0, 6.283); ctx.fill(); ctx.restore();
  blob(ctx, 292, 404, 260, [[0, 'rgba(255,225,180,.45)'], [.3, 'rgba(220,150,110,.15)'], [1, 'rgba(120,70,60,0)']], 'lighter');
  streaks(ctx, { seed: 22, n: 60, y0: 330, y1: 460, color: '#1a1220', len: [60, 220], th: [3, 8], alpha: [.25, .5], tilt: .04 });
  streaks(ctx, { seed: 23, n: 90, y0: 150, y1: 430, color: '#e8c8b0', len: [60, 220], th: [2, 7], alpha: [.012, .035] });
  ridge(ctx, { y: 470, amp: 14, seed: 24, freq: .01, fill: '#4a3a44', rim: 'rgba(255,225,180,.6)' });
  // ruins on the far dune: broken columns, a fallen arch
  ctx.save(); ctx.fillStyle = '#1c1420'; const cr = rng(25);
  [[28, 60], [52, 86], [76, 44], [100, 70], [124, 30]].forEach(([x, hh]) => { ctx.beginPath(); ctx.moveTo(x - 7, 474); ctx.lineTo(x - 7, 474 - hh); ctx.lineTo(x - 2, 474 - hh - 5 * cr()); ctx.lineTo(x + 3, 474 - hh + 4); ctx.lineTo(x + 7, 474 - hh - 2); ctx.lineTo(x + 7, 474); ctx.fill(); ctx.fillRect(x - 9, 474 - hh - 2, 18, 4); });
  ctx.beginPath(); ctx.moveTo(326, 476); ctx.lineTo(326, 420); ctx.quadraticCurveTo(352, 384, 378, 420); ctx.lineTo(378, 476); ctx.lineTo(368, 476); ctx.lineTo(368, 424); ctx.quadraticCurveTo(352, 400, 336, 424); ctx.lineTo(336, 476); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,170,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(326, 420); ctx.quadraticCurveTo(352, 384, 378, 420); ctx.stroke(); ctx.restore();
}
SC.desertBg = (ctx) => {
  desertSky(ctx);
  ridge(ctx, { y: 540, amp: 26, seed: 26, freq: .008, fill: '#2a2028', rim: 'rgba(255,215,170,.35)' });
  sil(ctx, (x, col) => { const r = rng(27); for (let i = 0; i < 16; i++) { const t = i / 15, xx = lerp(-10, W + 10, t) + (r() - .5) * 14; if (Math.abs(xx - 196) < 60) continue; shade(x, xx, 552 + r() * 30 + Math.abs(xx - 196) * .06, 52 + r() * 30, 70 + i, col, { dir: xx < 196 ? 1 : -1, lean: .2 }); } },
    { base: '#060408', rim: 'rgba(255,190,150,.65)', dx: 0, dy: 1.4, glow: 'rgba(90,40,60,.4)', blur: 8 });
  ctx.fillStyle = vgrad(ctx, 580, H, [[0, '#5a4440'], [.25, '#2a1e22'], [1, '#08060a']]); ctx.beginPath(); ctx.moveTo(-10, 660); ctx.quadraticCurveTo(196, 560, W + 10, 660); ctx.lineTo(W + 10, H + 60); ctx.lineTo(-10, H + 60); ctx.fill();
  ctx.save(); ctx.strokeStyle = 'rgba(255,220,180,.5)'; ctx.lineWidth = 1.2; ctx.shadowColor = '#ffd0a0'; ctx.shadowBlur = 6; ctx.beginPath(); ctx.moveTo(-10, 660); ctx.quadraticCurveTo(196, 560, W + 10, 660); ctx.stroke(); ctx.restore();
  streaks(ctx, { seed: 28, n: 50, y0: 620, y1: 840, color: '#ffd8b0', len: [30, 120], th: [1, 2], alpha: [.02, .05], tilt: .1 });
};
const DESERT_W = [[150, 640, 118, 1, 'push'], [178, 628, 106, 1, 'pushBack'], [216, 628, 106, 0, 'pushBack'], [244, 640, 118, 0, 'push']];
SC.desertWardens = (ctx) => {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [w, a] of [[18, .06], [6, .2], [1.8, .85]]) { ctx.strokeStyle = `rgba(255,245,230,${a})`; ctx.lineWidth = w; ctx.shadowColor = '#ffe8d0'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.ellipse(196, 640, 128, 150, 0, Math.PI * 1.02, Math.PI * 1.98); ctx.stroke(); } ctx.restore();
  blob(ctx, 196, 560, 140, [[0, 'rgba(255,248,235,.25)'], [1, 'rgba(255,220,190,0)']], 'lighter');
  DESERT_W.forEach(([x, y, h, f, pose]) => warden(ctx, pose, x, y, h, { flip: !f, top: 'rgba(255,250,240,.95)', bot: 'rgba(220,200,190,.75)', glow: 'rgba(255,225,190,.8)', robe: { wl: -.2, wr: .2, sway: .03 } }));
};
SC.desertFg = (ctx) => sil(ctx, (x, col) => { [[16, 820, 210, 41, 1], [376, 830, 230, 42, -1], [70, 860, 150, 43, 1]].forEach(([a, b, c, d, dir]) => shade(x, a, b, c, d, col, { dir, lean: .25 })); },
  { base: '#030204', rim: 'rgba(255,180,140,.55)', dx: 0, dy: 1.5 });

// 2c. storm coast: shadow waves crash on the rocks the Wardens hold
SC.coastBg = (ctx) => {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#03060a'], [.25, '#0a1820'], [.42, '#1e3a44'], [.5, '#6a8a8c'], [.54, '#2a4550'], [1, '#050a0e']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  blob(ctx, 110, 430, 260, [[0, 'rgba(230,250,245,.5)'], [.25, 'rgba(160,210,210,.18)'], [1, 'rgba(60,110,120,0)']], 'lighter');
  streaks(ctx, { seed: 51, n: 80, y0: 60, y1: 420, color: '#02070a', len: [80, 260], th: [6, 16], alpha: [.2, .45], tilt: .1 });
  streaks(ctx, { seed: 52, n: 120, y0: 100, y1: 430, color: '#cfe8e8', len: [60, 220], th: [2, 6], alpha: [.015, .04], tilt: .1 });
  ctx.fillStyle = vgrad(ctx, 446, H, [[0, '#3a5a60'], [.2, '#142a32'], [1, '#03080b']]); ctx.fillRect(-W, 446, 3 * W, H);
  ctx.save(); ctx.strokeStyle = 'rgba(230,250,245,.7)'; ctx.lineWidth = 1; ctx.shadowColor = '#dff'; ctx.shadowBlur = 6; ctx.beginPath(); ctx.moveTo(-W, 446); ctx.lineTo(2 * W, 446); ctx.stroke(); ctx.restore();
  streaks(ctx, { seed: 53, n: 120, y0: 450, y1: 760, color: '#dff4f0', len: [20, 90], th: [.8, 2], alpha: [.03, .09], tilt: .02 });
};
SC.coastWaves = (ctx) => sil(ctx, (x, col) => {
  const wave = (bx, by, wd, ht, seed) => { const n = noise1(seed); x.beginPath(); x.moveTo(bx - wd * .6, by + 140); x.lineTo(bx - wd * .6, by);
    for (let i = 0; i <= 30; i++) { const t = i / 30; const px = lerp(bx - wd * .6, bx + wd * .3, t), py = by - Math.sin(t * Math.PI * .9) * ht - n(px, .06) * 8; x.lineTo(px, py); }
    x.quadraticCurveTo(bx + wd * .5, by - ht * 1.05, bx + wd * .55, by - ht * .7); x.quadraticCurveTo(bx + wd * .42, by - ht * .82, bx + wd * .36, by - ht * .5); x.lineTo(bx + wd * .4, by + 140); x.closePath(); x.fill();
    const r = rng(seed + 1); for (let i = 0; i < 6; i++) { const t = .3 + r() * .65, px = lerp(bx - wd * .4, bx + wd * .45, t), py = by - Math.sin(Math.min(1, t) * Math.PI * .9) * ht - 4; tendril(x, [px, py + 6], [px + 14, py - 26 - r() * 20], [px + 34, py - 40 - r() * 30], [px + 48 + r() * 24, py - 24 - r() * 30], 5 + r() * 4, col); }
    for (let i = 0; i < 3; i++) shade(x, bx - wd * .3 + i * wd * .25, by - ht * .55 + i * 8, ht * .55, seed + 10 + i, col, { dir: 1, lean: .35 }); };
  wave(70, 560, 260, 90, 61); wave(10, 650, 300, 130, 64); wave(120, 760, 330, 170, 67);
}, { base: '#02050a', rim: 'rgba(180,240,235,.75)', dx: -1.2, dy: 1.4, glow: 'rgba(40,90,110,.45)', blur: 10 });
const COAST_W = [[262, 676, 118], [318, 664, 132], [368, 680, 110]];
SC.coastRocks = (ctx) => {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [w, a] of [[22, .07], [7, .2], [2, .85]]) { ctx.strokeStyle = `rgba(225,250,250,${a})`; ctx.lineWidth = w; ctx.shadowColor = '#e0fff8'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.moveTo(250, 470); ctx.quadraticCurveTo(196, 600, 232, 760); ctx.stroke(); } ctx.restore();
  sil(ctx, (c, k) => { c.fillStyle = k; c.beginPath(); c.moveTo(170, H + 60); c.lineTo(188, 760); c.lineTo(214, 700); c.lineTo(244, 684); c.lineTo(282, 676); c.lineTo(320, 668); c.lineTo(356, 676); c.lineTo(W + 20, 672); c.lineTo(W + 20, H + 60); c.closePath(); c.fill(); },
    { base: '#060a0e', rim: 'rgba(200,240,240,.6)', dx: 1.5, dy: 1.5, solid: true });
  COAST_W.forEach(([x, y, h]) => warden(ctx, 'push', x, y, h, { flip: true, top: 'rgba(240,255,252,.95)', bot: 'rgba(170,215,215,.75)', glow: 'rgba(170,240,235,.8)', robe: { wl: -.2, wr: .2, sway: -.04 } }));
};

// 3. sealing a stone with spirit light, four settings (frame 3)
function forestBg(ctx, warm) {
  ctx.fillStyle = vgrad(ctx, 0, H, warm ? [[0, '#060206'], [.3, '#1a0810'], [.48, '#4a1a18'], [.56, '#8a3a1c'], [.62, '#2a0c0c'], [1, '#050102']] : [[0, '#02050a'], [.3, '#08141c'], [.48, '#163038'], [.56, '#2e5054'], [.62, '#0e2024'], [1, '#020608']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  stars(ctx, 61, 120, 60, 360, warm ? .25 : .7);
  streaks(ctx, { seed: 62, n: 100, y0: 160, y1: 440, color: warm ? '#ffb090' : '#a8d0d0', len: [60, 220], th: [2, 7], alpha: [.012, .04] });
  const far = ridgePts({ y: 470, amp: 26, seed: 63, freq: .012 }), near = ridgePts({ y: 520, amp: 30, seed: 64, freq: .009 });
  ridge(ctx, { y: 470, amp: 26, seed: 63, freq: .012, fill: warm ? '#2a0e10' : '#0c1c22', rim: warm ? 'rgba(255,170,110,.5)' : 'rgba(190,230,230,.45)' });
  const pr = rng(65); for (let i = 0; i < 34; i++) { const x = pr() * W, y = yAt(far, x) + 8; pine(ctx, x, y, 34 + pr() * 34, warm ? '#1e0a0c' : '#0a161c', 200 + i); }
  ridge(ctx, { y: 520, amp: 30, seed: 64, freq: .009, fill: warm ? '#140607' : '#060e12', rim: warm ? 'rgba(255,150,90,.3)' : 'rgba(170,215,215,.25)' });
  for (let i = 0; i < 26; i++) { const x = pr() * W, y = yAt(near, x) + 10; pine(ctx, x, y, 60 + pr() * 60, warm ? '#0c0405' : '#04090c', 300 + i); }
}
function sealSetting(ctx, pal) {
  if (pal === 'mountain') {
    ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#03050b'], [.3, '#0b1324'], [.5, '#22324f'], [.58, '#1a2640'], [1, '#03050a']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
    stars(ctx, 13, 160, 60, 380, .75);
    streaks(ctx, { seed: 6, n: 100, y0: 180, y1: 430, color: '#a8bce0', len: [60, 220], th: [2, 8], alpha: [.015, .045] });
    ridge(ctx, { y: 420, amp: 85, seed: 51, freq: .016, fill: '#0f1729', rim: 'rgba(205,222,255,.55)', sharp: 1 });
    ridge(ctx, { y: 470, amp: 36, seed: 52, freq: .014, fill: '#0a101d', rim: 'rgba(190,210,255,.25)', sharp: 1 });
    ctx.fillStyle = vgrad(ctx, 480, H, [[0, '#0e1524'], [1, '#03050a']]);
  } else if (pal === 'desert') { desertSky(ctx); ctx.fillStyle = vgrad(ctx, 480, H, [[0, '#2a1e24'], [1, '#060406']]); }
  else if (pal === 'coast') { SC.coastBg(ctx); ctx.fillStyle = vgrad(ctx, 480, H, [[0, '#0e1a1e'], [1, '#020507']]); }
  else { forestBg(ctx, pal === 'ridgeWarm'); ctx.fillStyle = vgrad(ctx, 480, H, pal === 'ridgeWarm' ? [[0, '#1a0809'], [1, '#040102']] : [[0, '#08141a'], [1, '#020507']]); }
  ctx.beginPath(); ctx.moveTo(-10, 520); ctx.quadraticCurveTo(W / 2, 470, W + 10, 520); ctx.lineTo(W + 10, H + 80); ctx.lineTo(-10, H + 80); ctx.fill();
}
const SEAL_TINT = { mountain: ['rgba(225,238,255,.9)', 'rgba(200,220,255,.5)', '#090b14'], desert: ['rgba(255,236,210,.9)', 'rgba(255,215,180,.45)', '#0e0a0c'], coast: ['rgba(215,250,245,.9)', 'rgba(180,240,230,.45)', '#060c0e'], ridge: ['rgba(215,245,240,.9)', 'rgba(180,230,225,.45)', '#050b0d'], ridgeWarm: ['rgba(255,210,170,.9)', 'rgba(255,170,110,.45)', '#120607'] };
// warden placements around the stone: [pose, x, y, h, flip, robe, kind]  kind: 0 normal, 1 emptied (kneeling, no flow)
function sealLayout(pal, o = {}) {
  const cx = 195, cy = 586, L = [['sealFront', cx, cy - 64, 96, false, null, 0]];
  if (o.few) { L.push(['seal', 92, 610, 132, false, null, 0], ['seal', 298, 610, 132, true, null, 0]); return L; }
  L.push([pal === 'desert' ? 'kneel' : 'seal', 80, 610, 132, false, null, pal === 'desert' ? 1 : 0], ['seal', 310, 610, 132, true, null, 0]);
  L.push(['sealBack', 126, 712, 170, false, { wl: -.22, wr: .22 }, 0], ['sealBack', 264, 712, 170, false, { wl: -.22, wr: .22 }, 0]);
  return L;
}
SC.seal = (ctx, p) => {
  const pal = p.pal, tint = SEAL_TINT[pal], cx = 195, cy = 586, top = cy - 140; sealSetting(ctx, pal);
  if (p.noSeal) { sealStone(ctx, cx, cy, 78, 140, { fill: tint[2], rim: tint[0], dx: 0, dy: 2.5, glow: tint[1], blur: 10 }); return; }
  blob(ctx, cx, cy - 70, 240, [[0, 'rgba(220,235,255,.3)'], [.3, 'rgba(140,175,250,.1)'], [1, 'rgba(80,120,220,0)']], 'lighter');
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(6px)';
  const pg = ctx.createLinearGradient(0, 60, 0, top); pg.addColorStop(0, 'rgba(200,220,255,0)'); pg.addColorStop(1, 'rgba(220,235,255,.25)'); ctx.fillStyle = pg; ctx.beginPath(); ctx.moveTo(cx - 6, 60); ctx.lineTo(cx + 6, 60); ctx.lineTo(cx + 26, top + 10); ctx.lineTo(cx - 26, top + 10); ctx.fill();
  ctx.restore();
  const lay = sealLayout(pal, p), I = p.I ?? .45;
  const wtint = pal === 'desert' ? { top: 'rgba(225,205,190,.55)', bot: 'rgba(140,110,100,.5)', glow: 'rgba(255,215,180,.4)' } : pal === 'coast' || pal === 'ridge' ? { top: 'rgba(170,215,210,.55)', bot: 'rgba(70,120,120,.5)', glow: 'rgba(160,235,225,.4)' } : {};
  const draw = (w) => { const [pose, x, y, h, flip, robe, kind] = w; dimWarden(ctx, pose, x, y, h, Object.assign({ flip, alpha: kind ? .6 : 1 }, robe ? { robe } : {}, wtint)); if (!kind) spiritFlow(ctx, pose, x, y, h, flip, I * (h < 100 ? .8 : 1)); };
  draw(lay[0]);
  sealStone(ctx, cx, cy, 78, 140, { fill: tint[2], rim: tint[0], dx: 0, dy: 2.5, glow: tint[1], blur: 10 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; sealMark(ctx, cx, cy - 76, 15, 'rgba(240,248,255,.6)', 10); ctx.restore();
  lay.slice(1).forEach(draw);
};

// 3b. the world forgot: shrines glowing faintly across the land, one Warden keeping watch
SC.world = (ctx) => {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#03040a'], [.35, '#0b1022'], [.52, '#1e2648'], [.6, '#141a34'], [1, '#03040a']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  stars(ctx, 71, 220, 40, 470, .8);
  streaks(ctx, { seed: 72, n: 90, y0: 200, y1: 480, color: '#b8c4ea', len: [60, 220], th: [2, 7], alpha: [.012, .035] });
  const rs = [{ y: 500, amp: 30, seed: 73, freq: .014, fill: '#1c2244', rim: 'rgba(210,220,255,.4)' }, { y: 560, amp: 34, seed: 74, freq: .01, fill: '#121733', rim: 'rgba(200,210,255,.28)' }, { y: 640, amp: 40, seed: 75, freq: .008, fill: '#090c1c', rim: 'rgba(190,200,250,.2)' }];
  const shr = [[40, 0], [150, 0], [300, 0], [92, 1], [244, 1], [356, 1], [170, 2]];
  rs.forEach((o, i) => { const pts = ridge(ctx, Object.assign({ bottom: H + 80 }, o)); shr.filter(s => s[1] === i).forEach(([x]) => { const y = yAt(pts, x) + 4, s = 1 + i * .5;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.filter = 'blur(2px)'; ctx.fillStyle = vgrad(ctx, y - 46 * s, y, [[0, 'rgba(220,235,255,0)'], [1, 'rgba(220,235,255,.3)']]); ctx.beginPath(); ctx.moveTo(x - 1, y - 46 * s); ctx.lineTo(x + 1, y - 46 * s); ctx.lineTo(x + 5 * s, y); ctx.lineTo(x - 5 * s, y); ctx.fill(); ctx.restore();
    blob(ctx, x, y - 3 * s, 16 * s, [[0, 'rgba(255,255,255,.9)'], [.3, 'rgba(200,220,255,.35)'], [1, 'rgba(150,180,255,0)']], 'lighter');
    ctx.fillStyle = '#05060c'; ctx.beginPath(); ctx.moveTo(x - 4 * s, y + 2); ctx.lineTo(x - 3 * s, y - 9 * s); ctx.lineTo(x + 3 * s, y - 10 * s); ctx.lineTo(x + 4 * s, y + 2); ctx.fill(); }); });
  sil(ctx, (c, k) => { c.fillStyle = k; c.beginPath(); c.moveTo(214, H + 60); c.lineTo(236, 740); c.lineTo(272, 712); c.lineTo(330, 700); c.lineTo(W + 20, 706); c.lineTo(W + 20, H + 60); c.closePath(); c.fill(); }, { base: '#04050a', rim: 'rgba(200,210,255,.5)', dx: 1, dy: 1.5, solid: true });
  warden(ctx, 'stand', 318, 704, 148, { flip: true, top: 'rgba(225,235,255,.85)', bot: 'rgba(150,170,220,.6)', glow: 'rgba(170,195,255,.6)', blur: 12, robe: { wl: -.2, wr: .2, sway: -.03 } });
};
// ---- scenes, part B: the ridge (shadows, the fire, the army, the sacrifice) ----
// shadows boiling out of the treeline on one side (side -1 left, 1 right)
SC.ridgeShadows = (ctx, p) => { const sd = p.side, warm = p.warm;
  sil(ctx, (x, col) => { const r = rng(sd > 0 ? 111 : 112); const ox = sd > 0 ? W + 10 : -10;
    x.fillStyle = col; x.beginPath(); x.moveTo(ox, 470); const n = noise1(sd > 0 ? 113 : 114);
    for (let y = 470; y <= 900; y += 4) x.lineTo(ox - sd * (70 + (y - 470) * .18 + n(y, .03) * 26), y); x.lineTo(ox, 900); x.closePath(); x.fill();
    for (let i = 0; i < 7; i++) { const y = 520 + i * 44 + r() * 20, h = 70 + i * 22 + r() * 20, xx = ox - sd * (60 + r() * 70 + i * 8); shade(x, xx, y, h, 120 + i + (sd > 0 ? 20 : 0), col, { dir: -sd, lean: .3 }); }
    for (let i = 0; i < 5; i++) { const y0 = 540 + i * 60; tendril(x, [ox, y0], [ox - sd * 80, y0 - 30], [ox - sd * 130, y0 + 10], [ox - sd * (170 + r() * 50), y0 - 20 + r() * 30], 9, col); } },
  { base: '#020305', rim: warm ? 'rgba(255,160,90,.75)' : 'rgba(170,220,215,.7)', dx: sd * 1.2, dy: 1.2, glow: warm ? 'rgba(120,40,10,.4)' : 'rgba(40,90,90,.4)', blur: 10 }); };
// the fallen: Wardens on their knees around the stone
const FALL_W = [['kneel', 92, 640, 132, false], ['slump', 300, 650, 120, true], ['kneel', 190, 520, 84, false]];
SC.fallen = (ctx, p) => FALL_W.forEach(([pose, x, y, h, f], i) => warden(ctx, pose, x, y, h, { flip: f, top: p.warm ? 'rgba(255,225,200,.6)' : 'rgba(200,235,230,.55)', bot: p.warm ? 'rgba(170,120,100,.4)' : 'rgba(110,150,150,.38)', glow: p.warm ? 'rgba(255,200,160,.4)' : 'rgba(170,230,225,.42)', blur: 10, alpha: i === 2 ? .7 : 1, robe: { wl: -.22, wr: .2, hem: .02 } }));
// the swarm closing over them (center gap shrinks with p.close)
SC.swarm = (ctx, p) => sil(ctx, (x, col) => { const r = rng(131), gap = lerp(150, 60, p.close || 0);
  for (let i = 0; i < 14; i++) { const sd = i % 2 ? 1 : -1, k = i >> 1, xx = 195 + sd * (gap + k * 26 + r() * 20), yy = 560 + k * 40 + r() * 20; shade(x, xx, yy, 80 + k * 26, 140 + i, col, { dir: -sd, lean: .32 }); } },
  { base: '#020204', rim: p.warm ? 'rgba(255,150,80,.8)' : 'rgba(170,220,215,.7)', dx: 0, dy: 1.3, glow: p.warm ? 'rgba(140,50,10,.5)' : 'rgba(30,70,80,.4)', blur: 10 });
// the swordsman alone on a full layer (pose + placement)
SC.man = (ctx, p) => fireMan(ctx, p.x, p.y, p.h, p.pose, { flip: p.flip, seed: p.seed });
// quiet beat: the ridge saved; Wardens standing again behind him
SC.quiet = (ctx) => { sealSetting(ctx, 'ridge'); const cx = 195, cy = 586;
  blob(ctx, cx, cy - 70, 200, [[0, 'rgba(255,200,150,.25)'], [1, 'rgba(255,140,60,0)']], 'lighter');
  sealStone(ctx, cx, cy, 78, 140, { fill: '#08090c', rim: 'rgba(255,215,170,.75)', dx: 0, dy: 2.5, glow: 'rgba(255,170,110,.35)', blur: 8 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; sealMark(ctx, cx, cy - 76, 15, 'rgba(225,245,240,.55)', 8); ctx.restore();
  [[96, 612, 128, false], [150, 560, 100, false], [250, 560, 100, true]].forEach(([x, y, h, f]) => dimWarden(ctx, 'stand', x, y, h, { flip: f, top: 'rgba(200,235,230,.6)', bot: 'rgba(90,130,130,.5)', glow: 'rgba(170,235,225,.45)' })); };

// --- the army at the door (frame 4 pieces) ---
SC.armySky = (ctx) => { ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#050206'], [.2, '#160510'], [.36, '#3e1119'], [.45, '#8a3018'], [.53, '#d06a30'], [.58, '#6a2014'], [.66, '#1a0709'], [1, '#040102']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  streaks(ctx, { seed: 8, n: 140, y0: 100, y1: 470, color: '#ffa070', len: [60, 220], th: [2, 8], alpha: [.015, .045], tilt: .12 }); };
const RIFT = { rx: 226, y0: 120, y1: 430, cy: 275 };
SC.rift = (ctx) => { const { rx, y0, y1 } = RIFT, n1 = noise1(61), n2 = noise1(62), jr = rng(66);
  const edgePts = (side, w) => { const pts = []; for (let y = y0; y <= y1; y += 3) { const t = (y - y0) / (y1 - y0); const half = Math.pow(Math.sin(t * Math.PI), .65) * w; const cxr = rx + (t - .5) * 34 + n1(y, .012) * 10; const jag = (n2(y * (side > 0 ? 1 : 1.3), .09) * .5 + (jr() - .5) * .5) * w * .28; pts.push([cxr + side * (half + jag), y]); } return pts; };
  const rift = (w) => { const L = edgePts(-1, w), R = edgePts(1, w); ctx.beginPath(); L.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); R.reverse().forEach(q => ctx.lineTo(...q)); ctx.closePath(); };
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  blob(ctx, rx, 280, 230, [[0, 'rgba(215,170,255,.3)'], [.5, 'rgba(150,90,220,.1)'], [1, 'rgba(120,60,200,0)']], 'lighter');
  ctx.filter = 'blur(4px)'; const rr0 = rng(67); for (let i = 0; i < 16; i++) { const yy = lerp(y0 + 40, y1 - 40, rr0()), side = rr0() < .5 ? -1 : 1, L = 60 + rr0() * 120, a0 = side < 0 ? Math.PI + (rr0() - .5) * .5 : (rr0() - .5) * .5; ctx.fillStyle = `rgba(220,190,255,${.04 + rr0() * .05})`; ctx.beginPath(); ctx.moveTo(rx, yy); ctx.lineTo(rx + Math.cos(a0 - .06) * L, yy + Math.sin(a0 - .06) * L); ctx.lineTo(rx + Math.cos(a0 + .06) * L, yy + Math.sin(a0 + .06) * L); ctx.fill(); }
  ctx.filter = 'blur(8px)'; ctx.fillStyle = 'rgba(200,160,255,.4)'; rift(48); ctx.fill(); ctx.filter = 'none'; ctx.restore();
  ctx.save(); rift(34); ctx.fillStyle = 'rgba(250,240,255,.95)'; ctx.shadowColor = '#e0c8ff'; ctx.shadowBlur = 18; ctx.fill(); ctx.restore();
  ctx.save(); rift(22); ctx.clip(); ctx.fillStyle = radial(ctx, rx, 275, 160, [[0, '#6a3aa8'], [.5, '#a77ce0'], [1, '#e8d8ff']]); ctx.fillRect(rx - 80, y0, 160, y1 - y0);
  stars(ctx, 68, 40, y0, y1, .9); ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(70,20,30,.45)'; ctx.lineWidth = 2; ctx.filter = 'blur(1px)'; ctx.lineJoin = 'round'; [-1, 1].forEach(sd => { const P = edgePts(sd, 38); ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(q[0] + sd * 2, q[1]) : ctx.moveTo(q[0] + sd * 2, q[1])); ctx.stroke(); }); ctx.restore(); };
SC.army = (ctx) => { const ar = rng(63); const nn = noise1(64);
  sil(ctx, (x, col) => { x.fillStyle = col; x.strokeStyle = col; x.beginPath(); x.moveTo(-W, 620); for (let xx = -W; xx <= 2 * W; xx += 1.5) { const bump = Math.abs(Math.sin(xx * .8 + nn(xx, .3) * 3)) * 4; x.lineTo(xx, 452 - bump + nn(xx, .02) * 5); } x.lineTo(2 * W, 620); x.closePath(); x.fill();
    x.lineCap = 'round'; for (let i = 0; i < 300; i++) { const xx = -40 + ar() * (W + 80), b = 452 + ar() * 6, L = 8 + ar() * 22; x.lineWidth = .7 + ar() * .5; x.beginPath(); x.moveTo(xx, b); x.lineTo(xx + (ar() - .5) * 6, b - L); x.stroke(); } }, { base: '#4a1812', rim: 'rgba(255,170,110,.6)', dx: 0, dy: 1 });
  const tones = ['#3a120f', '#2a0d0b', '#1c0808', '#110405', '#070203'];
  for (let row = 0; row < 5; row++) { const yy = 466 + row * 20, sz = 30 + row * 22, cnt = 20 - row * 3;
    sil(ctx, (x, col) => { x.fillStyle = col; for (let i = -1; i <= cnt; i++) { const xx = (i + .5) / cnt * W + (ar() - .5) * 16; if (Math.abs(xx - 210) < 30 + row * 18) continue; shade(x, xx, yy, sz, 300 + row * 40 + i, col, { dir: xx < 210 ? 1 : -1, lean: .3 }); } },
      { base: tones[row], rim: `rgba(255,${150 - row * 10},${100 - row * 10},${.55 + row * .08})`, dx: 0, dy: 1.3 }); } };
const F4 = { sx: 112, sy: 706, sh: 272, cx: 112 + .3 * 272 + 2, cy: 712, stH: 104 };
SC.ground4 = (ctx, p) => { const { cx, cy, stH } = F4, stTop = cy - stH;
  ctx.fillStyle = vgrad(ctx, 600, H, [[0, '#1c0909'], [1, '#030102']]); ctx.beginPath(); ctx.moveTo(-10, 640); ctx.quadraticCurveTo(W / 2, 600, W + 10, 640); ctx.lineTo(W + 10, H + 80); ctx.lineTo(-10, H + 80); ctx.fill();
  [[-24, 760, 380, 3], [414, 760, 370, 6]].forEach(([x, y, h, s]) => pine(ctx, x, y, h, '#050102', s));
  blob(ctx, cx, stTop, 230, [[0, `rgba(255,235,200,${.45 * (p.glow ?? 1)})`], [.22, `rgba(255,140,50,${.22 * (p.glow ?? 1)})`], [1, 'rgba(255,60,0,0)']], 'lighter');
  if (p.w === 'spent') { warden(ctx, 'kneel', 300, 716, 118, { flip: true, top: 'rgba(205,222,252,.55)', bot: 'rgba(120,140,190,.38)', glow: 'rgba(180,205,255,.45)', blur: 10, robe: { wl: -.22, wr: .2, hem: .02 } });
    warden(ctx, 'slump', 362, 726, 100, { flip: true, top: 'rgba(205,222,252,.36)', bot: 'rgba(120,140,190,.24)', glow: 'rgba(180,205,255,.3)', blur: 8, robe: { wl: -.22, wr: .2, hem: .02 } }); }
  if (p.w === 'seal') SEAL4.forEach(([pose, x, y, h, f]) => { dimWarden(ctx, pose, x, y, h, { flip: f, top: 'rgba(235,225,240,.6)', bot: 'rgba(140,120,150,.5)', glow: 'rgba(230,210,255,.45)' }); spiritFlow(ctx, pose, x, y, h, f, .4); }); };
const SEAL4 = [['seal', 84, 716, 126, false], ['seal', 306, 716, 126, true], ['sealFront', 196, 652, 84, false]];
function stonePath4() { const { cx, cy, stH } = F4, sr = rng(76); return [[-.5, 0], [-.55, -.42], [-.5, -.88], [-.34, -1], [-.04, -1.03], [.3, -.99], [.48, -.86], [.53, -.42], [.5, 0]].map(([a, b]) => [cx + a * 116 + (sr() - .5) * 5, cy + b * stH]); }
function cracks4() { const { cx, cy, stH } = F4, stTop = cy - stH, cr = rng(74), out = []; for (let i = 0; i < 6; i++) { let px = cx + (cr() - .5) * 8, py = stTop + 1; const L = [[px, py]]; for (let k = 0; k < 5; k++) { px += (cr() - .5) * 28; py += 13 + cr() * 9; L.push([px, py]); } out.push(L); } return out; }
SC.stone4 = (ctx, p) => { const { cx, cy, stH } = F4, stTop = cy - stH, pts = stonePath4(), lit = p.lit ?? 1;
  const path = c => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); };
  sil(ctx, (c, k) => { c.fillStyle = k; path(c); c.fill(); }, { base: '#2c120b', rim: 'rgba(255,190,120,.7)', dx: 1.2, dy: 2.2, glow: 'rgba(255,150,60,.35)', blur: 8 });
  ctx.save(); path(ctx); ctx.clip(); ctx.fillStyle = vgrad(ctx, stTop, cy, [[0, `rgba(255,165,95,${.6 * lit})`], [.45, `rgba(160,60,25,${.25 * lit})`], [1, 'rgba(0,0,0,.4)']]); ctx.fillRect(cx - 80, stTop - 5, 160, stH + 10);
  streaks(ctx, { seed: 77, n: 40, y0: stTop, y1: cy, x0: cx - 60, x1: cx + 60, color: '#ffb080', len: [10, 40], th: [1, 2], alpha: [.03, .07], tilt: 2.4 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; sealMark(ctx, cx, stTop + 50, 16, `rgba(255,${p.cracks ? 220 : 200},170,${.35 + .3 * lit})`, 8); ctx.restore();
  if (p.cracks) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,236,190,.95)'; ctx.lineWidth = 1.3; ctx.shadowColor = '#ffa040'; ctx.shadowBlur = 8; cracks4().forEach(L => { ctx.beginPath(); L.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.stroke(); }); }
  ctx.restore(); };
SC.blade4 = (ctx) => { const { sx, sy, sh, cx, cy, stH } = F4, stTop = cy - stH, hilt = [sx + .3 * sh, sy - .585 * sh];
  ctx.save(); ctx.lineCap = 'butt'; ctx.shadowColor = '#ffd080'; ctx.shadowBlur = 14; ctx.strokeStyle = '#fff4da'; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.moveTo(hilt[0], hilt[1] - 22); ctx.lineTo(hilt[0], hilt[1] - 10); ctx.moveTo(hilt[0], hilt[1] + 12); ctx.lineTo(cx, stTop + 14); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hilt[0] - 12, hilt[1] + 12); ctx.lineTo(hilt[0] + 12, hilt[1] + 12); ctx.stroke(); ctx.restore();
  blob(ctx, cx, stTop + 2, 44, [[0, 'rgba(255,255,240,1)'], [.3, 'rgba(255,170,70,.55)'], [1, 'rgba(255,80,0,0)']], 'lighter'); };
// the plunging swordsman exactly as in the approved frame 4 (body only; blade/stone are their own layers)
SC.man4 = (ctx, p) => { const { sx, sy, sh } = F4;
  if (p.pose && p.pose !== 'plunge') { fireMan(ctx, p.x ?? sx, p.y ?? sy, p.h ?? sh, p.pose, { flip: p.flip, sword: true }); return; }
  sil(ctx, (c, k) => swordsman(c, k, sx, sy, sh), { base: '#ffcf6a', glow: 'rgba(255,110,20,1)', blur: 24 });
  { const [bc, bx] = mk(); swordsman(bx, '#fff', sx, sy, sh); bx.globalCompositeOperation = 'source-atop'; bx.filter = 'blur(5px)'; swordsman(bx, '#f0661a', sx + 1, sy + 1, sh, { core: true, thin: .6 });
    bx.filter = 'none'; bx.fillStyle = radial(bx, sx - 30, sy, sh * .8, [[0, 'rgba(150,30,0,.55)'], [1, 'rgba(150,30,0,0)']]); bx.fillRect(-W, -H, 3 * W, 3 * H);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bc, 0, 0); ctx.restore(); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const fr = rng(101);
  const edge = [[-.04, -.75], [.04, -.77], [.08, -.89], [.12, -.86], [-.08, -.62], [-.08, -.52], [-.3, -.69], [-.38, -.7], [-.22, -.66], [-.14, -.89], [-.22, -.94], [-.12, -.32], [.0, -.5]];
  for (let i = 0; i < 26; i++) { const px = sx + (.1 + (fr() - .5) * .08) * sh, py = sy + (-.86 + (fr() - .5) * .05) * sh; ctx.fillStyle = i % 3 ? 'rgba(255,120,25,.42)' : 'rgba(255,220,140,.45)'; tongue(ctx, px, py, sh * (.07 + fr() * .13), sh * (.012 + fr() * .01), -.9 + (fr() - .5) * .6); }
  for (let i = 0; i < 160; i++) { const e = edge[Math.floor(fr() * edge.length)]; const px = sx + (e[0] + (fr() - .5) * .05) * sh, py = sy + (e[1] + (fr() - .5) * .05) * sh; const g = fr(); ctx.fillStyle = g < .5 ? 'rgba(255,85,10,.32)' : g < .85 ? 'rgba(255,150,40,.3)' : 'rgba(255,225,150,.36)'; tongue(ctx, px, py, sh * (.04 + fr() * .1), sh * (.01 + fr() * .014), -.55 + (fr() - .5) * .6); }
  ctx.restore(); };
// ---- scenes, part C: today (the school, the break) and the flame ----
// centuries over the same stone
function leafTree(ctx, x, y, h, col, seed) { const r = rng(seed); ctx.fillStyle = col; ctx.fillRect(x - h * .025, y - h * .5, h * .05, h * .5);
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(x + (r() - .5) * h * .5, y - h * (.55 + r() * .4), h * (.12 + r() * .1), 0, 6.283); ctx.fill(); } }
SC.season = (ctx, p) => { const s = p.s, cx = 195, cy = 600;
  const pal = { spring: [['#03080c', '#123038', '#2e5a58', '#10201e'], '#0a1c1a', 'rgba(200,250,230,.7)'], autumn: [['#080406', '#2a1418', '#7a3a20', '#24100a'], '#1a0a06', 'rgba(255,200,140,.7)'], winter: [['#060a12', '#1e2a40', '#6a7c98', '#28324a'], '#141a26', 'rgba(240,248,255,.85)'] }[s];
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, pal[0][0]], [.35, pal[0][1]], [.55, pal[0][2]], [.62, pal[0][3]], [1, '#020204']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  stars(ctx, 150 + s.length, 140, 50, 420, .7);
  ctx.save(); ctx.fillStyle = '#eef0f8'; ctx.shadowColor = '#dfe6ff'; ctx.shadowBlur = 30; ctx.beginPath(); ctx.arc(s === 'autumn' ? 290 : 110, 200, 34, 0, 6.283); ctx.fill(); ctx.restore();
  const far = ridge(ctx, { y: 500, amp: 30, seed: 151, freq: .01, fill: pal[1], rim: pal[2] });
  const tr = rng(152); for (let i = 0; i < 30; i++) { const x = tr() * W, y = yAt(far, x) + 8; s === 'autumn' ? leafTree(ctx, x, y, 40 + tr() * 30, '#140806', 160 + i) : pine(ctx, x, y, 40 + tr() * 40, pal[1], 160 + i); }
  ctx.fillStyle = vgrad(ctx, 520, H, s === 'winter' ? [[0, '#8a9ab4'], [.3, '#3a4660'], [1, '#0a0e16']] : [[0, pal[0][3]], [1, '#020204']]);
  ctx.beginPath(); ctx.moveTo(-10, 560); ctx.quadraticCurveTo(W / 2, 520, W + 10, 560); ctx.lineTo(W + 10, H + 80); ctx.lineTo(-10, H + 80); ctx.fill();
  [[-30, 800, 420, 5], [420, 800, 400, 6], [40, 700, 230, 7], [350, 690, 220, 8]].forEach(([x, y, h, sd]) => s === 'autumn' ? leafTree(ctx, x, y, h, '#070302', sd) : pine(ctx, x, y, h, '#030405', sd));
  sealStone(ctx, cx, cy + 40, 96, 170, { fill: '#08090c', rim: pal[2], dx: 0, dy: 2.5, glow: pal[2], blur: 8 });
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; sealMark(ctx, cx, cy - 52, 17, 'rgba(255,170,90,.6)', 8); ctx.restore();
  if (s === 'winter') { ctx.fillStyle = 'rgba(235,242,255,.85)'; ctx.beginPath(); ctx.ellipse(cx, cy - 126, 36, 8, 0, 0, 6.283); ctx.fill(); }
  if (s === 'autumn') { const lr = rng(153); for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(${200 + lr() * 55 | 0},${80 + lr() * 60 | 0},30,${.3 + lr() * .4})`; ctx.beginPath(); ctx.ellipse(lr() * W, 560 + lr() * 280, 2 + lr() * 2, 1 + lr(), lr() * 3, 0, 6.283); ctx.fill(); } }
};
// --- the school (frame 5 pieces) ---
const F5 = (() => { const gx = 322, gy = 704, gh = 322, fist = [gx - .44 * gh, gy - .62 * gh], sw = 158, cx = fist[0] - sw / 2 + 4, cy = gy - 2, stTop = cy - 222; const cr = rng(87); const crack = [[fist[0] - 6, fist[1] + 4]]; for (let i = 1; i <= 8; i++) { const t = i / 8; crack.push([lerp(fist[0] - 6, cx - 4, t) + (cr() - .5) * 18, lerp(fist[1] + 4, cy - 6, t)]); } return { gx, gy, gh, fist, sw, cx, cy, stTop, crack }; })();
SC.schoolSky = (ctx) => { ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#03050c'], [.3, '#0e1832'], [.55, '#1d2b4e'], [.7, '#0a1020'], [1, '#03040a']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  const mx = 104, my = 214; blob(ctx, mx, my, 280, [[0, 'rgba(220,232,255,.5)'], [.2, 'rgba(150,175,230,.18)'], [1, 'rgba(60,80,140,0)']], 'lighter');
  ctx.save(); ctx.fillStyle = '#e9eefb'; ctx.shadowColor = '#cfe0ff'; ctx.shadowBlur = 40; ctx.beginPath(); ctx.arc(mx, my, 56, 0, 6.283); ctx.fill(); ctx.restore();
  streaks(ctx, { seed: 83, n: 40, y0: 180, y1: 400, color: '#0a1022', len: [80, 240], th: [4, 10], alpha: [.25, .5], tilt: .05 }); stars(ctx, 84, 70, 60, 260, .5); };
SC.schoolBld = (ctx) => { school(ctx); };
SC.schoolGround = (ctx) => { ctx.fillStyle = vgrad(ctx, 560, H, [[0, '#0d1222'], [1, '#020306']]); ctx.fillRect(-W, 566, 3 * W, H);
  ctx.save(); ctx.globalAlpha = .3; ctx.strokeStyle = '#2a3658'; ctx.lineWidth = 1; for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-10, 586 + i * i * 4.4); ctx.lineTo(W + 10, 583 + i * i * 4.4); ctx.stroke(); } ctx.restore(); };
function torii(ctx) { const { cx, cy, stTop } = F5; ctx.save(); ctx.fillStyle = '#05060b'; const tx = cx, tTop = stTop - 50; ctx.fillRect(tx - 92, tTop + 14, 9, cy - tTop - 14); ctx.fillRect(tx + 83, tTop + 14, 9, cy - tTop - 14);
  ctx.beginPath(); ctx.moveTo(tx - 118, tTop + 10); ctx.quadraticCurveTo(tx, tTop + 22, tx + 118, tTop + 10); ctx.lineTo(tx + 122, tTop - 4); ctx.quadraticCurveTo(tx, tTop + 8, tx - 122, tTop - 4); ctx.fill(); ctx.fillRect(tx - 100, tTop + 34, 200, 7);
  ctx.strokeStyle = 'rgba(190,210,245,.45)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tx - 122, tTop - 4); ctx.quadraticCurveTo(tx, tTop + 8, tx + 122, tTop - 4); ctx.stroke(); ctx.restore(); }
function outline5() { const { cx, cy, sw, stTop } = F5; return [[cx - sw * .5, cy - 14], [cx - sw * .54, cy - 110], [cx - sw * .48, stTop + 40], [cx - sw * .3, stTop + 6], [cx - sw * .05, stTop - 4], [cx + sw * .26, stTop + 4], [cx + sw * .46, stTop + 34], [cx + sw * .52, cy - 120], [cx + sw * .5, cy - 14]]; }
const poly = (c, pts) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); };
// the intact shrine stone by the old wing (before the blow)
SC.shrine = (ctx) => { const { cx, cy, sw, stTop } = F5, ol = outline5(); torii(ctx);
  ctx.save(); ctx.fillStyle = '#0a0c15'; ctx.fillRect(cx - sw * .62, cy - 16, sw * 1.24, 20); ctx.fillStyle = 'rgba(190,210,245,.25)'; ctx.fillRect(cx - sw * .62, cy - 16, sw * 1.24, 1); ctx.restore();
  sil(ctx, (c, k) => { c.fillStyle = k; poly(c, ol); c.fill(); }, { base: '#0f1220', rim: 'rgba(205,220,255,.6)', dx: 1.2, dy: 1.2, solid: true });
  ctx.save(); poly(ctx, ol); ctx.clip(); streaks(ctx, { seed: 88, n: 50, y0: stTop, y1: cy, x0: cx - sw / 2, x1: cx + sw / 2, color: '#b8c8ee', len: [10, 40], th: [1, 2], alpha: [.03, .06], tilt: 2.4 }); sealMark(ctx, cx, stTop + 78, 26, 'rgba(170,190,240,.5)', 6); ctx.restore();
  ctx.save(); ctx.strokeStyle = '#6a5e42'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - sw * .54, cy - 96); ctx.quadraticCurveTo(cx, cy - 70, cx + sw * .52, cy - 98); ctx.stroke();
  ctx.fillStyle = '#d8d4c4'; [-.3, 0, .3].forEach(k => { const x = cx + k * sw, y = cy - 80 + Math.abs(k) * -20; ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.lineTo(x + 2, y + 10); ctx.lineTo(x + 6, y + 10); ctx.lineTo(x, y + 22); ctx.lineTo(x - 2, y + 12); ctx.lineTo(x - 6, y + 12); ctx.closePath(); ctx.fill(); }); ctx.restore(); };
SC.gouki = (ctx, p) => sil(ctx, (c, k) => p.pose === 'punch' ? gouki(c, k, p.x ?? F5.gx, F5.gy, F5.gh) : goukiPose(c, k, p.x ?? F5.gx, F5.gy, F5.gh, p.pose), { base: '#010103', rim: 'rgba(212,226,255,.95)', dx: 2.4, dy: 2.4, glow: 'rgba(120,150,230,.3)', blur: 10 });
SC.smoke5 = (ctx) => { const { crack, cx, cy } = F5; sil(ctx, (x, col) => {
    x.fillStyle = col; const br = rng(85);
    for (let p = 0; p < 3; p++) { const o = crack[p], ang = -Math.PI / 2 + (p - 1) * .35 - .25; let px = o[0], py = o[1], rad = 5; const wob = br() * 6, top = 200 + p * 40; for (let st = 0; st < 80; st++) { px += Math.cos(ang) * 6 + Math.sin(st * .25 + wob) * 3; py += Math.sin(ang) * 6; rad = Math.min(18, rad + .4); for (let q = 0; q < 3; q++) { x.beginPath(); x.arc(px + (br() - .5) * rad * 1.1, py + (br() - .5) * rad * .6, rad * (.45 + br() * .55), 0, 6.283); x.fill(); } if (py < top) break; } }
    for (let i = 0; i < 7; i++) { const o = crack[1 + (i % 7)], a = Math.PI + (br() - .5) * 1.6; tendril(x, o, [o[0] + Math.cos(a) * 50, o[1] + Math.sin(a) * 30], [o[0] + Math.cos(a) * 100, o[1] + Math.sin(a) * 80 - 40], [o[0] + Math.cos(a) * (140 + br() * 60), o[1] - 60 - br() * 90], 6 + br() * 4, col); }
    x.beginPath(); x.ellipse(cx + 10, cy + 6, 170, 18, 0, 0, 6.283); x.fill();
  }, { base: '#030206', rim: 'rgba(170,150,245,.75)', dx: -1.5, dy: 2, glow: 'rgba(90,50,170,.5)', blur: 16 }); };
SC.broken5 = (ctx) => { const { cx, cy, sw, stTop, crack } = F5, outline = outline5(); torii(ctx);
  const half = (side) => { const pts = []; if (side < 0) { outline.slice(0, 5).forEach(q => pts.push(q)); crack.forEach(q => pts.push([q[0] - 3, q[1]])); } else { [...crack].reverse().forEach(q => pts.push([q[0] + 3, q[1]])); outline.slice(4).forEach(q => pts.push(q)); } return pts; };
  ctx.save(); ctx.fillStyle = '#0a0c15'; ctx.fillRect(cx - sw * .62, cy - 16, sw * 1.24, 20); ctx.fillStyle = 'rgba(190,210,245,.25)'; ctx.fillRect(cx - sw * .62, cy - 16, sw * 1.24, 1); ctx.restore();
  [[-1, -4, 2, -.035], [1, 4, 0, .035]].forEach(([side, ox, oy, rot]) => sil(ctx, (c, k) => { c.save(); c.translate(cx, cy); c.rotate(rot); c.translate(-cx + ox, -cy + oy); c.fillStyle = k; poly(c, half(side)); c.fill(); c.restore(); }, { base: '#0f1220', rim: 'rgba(205,220,255,.6)', dx: 1.2, dy: 1.2, solid: true }));
  ctx.save(); poly(ctx, outline); ctx.clip(); streaks(ctx, { seed: 88, n: 50, y0: stTop, y1: cy, x0: cx - sw / 2, x1: cx + sw / 2, color: '#b8c8ee', len: [10, 40], th: [1, 2], alpha: [.03, .06], tilt: 2.4 });
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cx - 4, H); ctx.clip(); ctx.translate(-5, 2); sealMark(ctx, cx, stTop + 78, 26, 'rgba(170,190,240,.5)', 6); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(cx + 2, 0, W, H); ctx.clip(); ctx.translate(5, 0); sealMark(ctx, cx, stTop + 78, 26, 'rgba(170,190,240,.5)', 6); ctx.restore();
  ctx.restore();
  ctx.save(); ctx.strokeStyle = '#6a5e42'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - sw * .54, cy - 96); ctx.quadraticCurveTo(cx - sw * .25, cy - 78, cx - 12, cy - 96); ctx.lineTo(cx - 16, cy - 76); ctx.moveTo(cx + 12, cy - 100); ctx.quadraticCurveTo(cx + sw * .25, cy - 80, cx + sw * .52, cy - 98); ctx.moveTo(cx + 12, cy - 100); ctx.lineTo(cx + 18, cy - 82); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,170,80,.8)'; ctx.lineWidth = 2; ctx.shadowColor = '#ff9030'; ctx.shadowBlur = 10; ctx.beginPath(); crack.slice(2, 7).forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.stroke(); ctx.restore(); };

// --- the flame (frame 6 pieces) ---
SC.f6bg = (ctx) => {
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#040309'], [.3, '#130a1d'], [.46, '#2e1634'], [.58, '#120a18'], [1, '#030205']]); ctx.fillRect(-W, -H, 3 * W, 3 * H);
  streaks(ctx, { seed: 91, n: 110, y0: 100, y1: 420, color: '#c48ec8', len: [60, 220], th: [2, 8], alpha: [.012, .04] });
  stars(ctx, 95, 60, 70, 260, .45);
  const roofLine = () => { ctx.beginPath(); ctx.moveTo(-W, 320); ctx.lineTo(176, 320); ctx.lineTo(176, 270); ctx.lineTo(220, 250); ctx.lineTo(264, 270); ctx.lineTo(264, 320); ctx.lineTo(2 * W, 320); };
  ctx.fillStyle = '#080512'; roofLine(); ctx.lineTo(2 * W, 560); ctx.lineTo(-W, 560); ctx.fill();
  ctx.save(); ctx.strokeStyle = 'rgba(255,150,100,.35)'; ctx.lineWidth = 1; roofLine(); ctx.stroke(); ctx.restore();
  const wins = []; for (let row = 0; row < 3; row++) for (let i = -2; i < 12; i++) wins.push([10 + i * 38, 340 + row * 58]);
  const wr = rng(92); wins.forEach(([x, y]) => { const dark = wr() < .6; ctx.fillStyle = dark ? '#030106' : 'rgba(90,50,120,.4)'; ctx.fillRect(x, y, 20, 32); });
  blob(ctx, 200, 240, 260, [[0, 'rgba(150,80,190,.32)'], [.5, 'rgba(90,40,130,.14)'], [1, 'rgba(40,10,60,0)']], 'lighter'); };
const SH6 = { base: '#030106', rim: 'rgba(200,150,250,.8)', dx: 1, dy: 1.6, glow: 'rgba(110,50,170,.6)', blur: 12 };
SC.f6flood = (ctx) => sil(ctx, (x, col) => { x.fillStyle = col;
  x.beginPath(); x.moveTo(-W, 610); const n = noise1(93); for (let xx = -W; xx <= 2 * W; xx += 3) x.lineTo(xx, 512 + n(xx, .03) * 16); x.lineTo(2 * W, 610); x.closePath(); x.fill();
  [[30, 528, 54, 1], [84, 522, 44, 2], [318, 524, 50, 3], [366, 530, 58, 4]].forEach(([a, b, c, d]) => shade(x, a, b, c, d, col, { dir: a < 195 ? 1 : -1 }));
  [[40, 560, -20, 760, 14], [110, 556, 60, 700, 10], [290, 556, 360, 720, 12], [350, 560, 420, 780, 14], [200, 566, 250, 640, 8]].forEach(([ax, ay, bx2, by, w]) => tendril(x, [ax, ay], [ax, ay + 40], [lerp(ax, bx2, .6), lerp(ay, by, .5)], [bx2, by], w, col)); }, SH6);
SC.f6claws = (ctx) => sil(ctx, (x, col) => { x.fillStyle = col; const r = rng(92);
  const claws = [[30, 322, 6, 170, 24], [118, 322, 92, 120, 28], [206, 256, 236, 104, 22], [300, 322, 330, 150, 26], [372, 322, 404, 196, 20]];
  const hand = (tx, ty, ang, sz) => { x.save(); x.translate(tx, ty); x.rotate(ang); x.beginPath(); x.ellipse(sz * .35, 0, sz * .7, sz * .55, 0, 0, 6.283); x.fill();
    [-.42, -.14, .14, .4].forEach((sp, f) => { const L = sz * (1.5 + (f === 1 || f === 2 ? .35 : 0) + r() * .3); const b0 = [sz * .8, sp * sz * 1.1]; const curl = .7 + r() * .4;
      const p1 = [b0[0] + L * .45, b0[1] + sp * L * .5], p2 = [b0[0] + L * .85, b0[1] + sp * L * .7 + L * .15 * curl], p3 = [b0[0] + L * .9, b0[1] + sp * L * .6 + L * .45 * curl]; tendril(x, b0, p1, p2, p3, sz * .17, col); });
    tendril(x, [sz * .2, -sz * .45], [sz * .5, -sz * 1.0], [sz * .9, -sz * 1.1], [sz * 1.1, -sz * .8], sz * .16, col); x.restore(); };
  claws.forEach(([bx, by, tx, ty, w], i) => { const sway = (i % 2 ? 1 : -1) * 40; const c1 = [bx + sway, by - (by - ty) * .35], c2 = [tx - sway * .8, ty + (by - ty) * .3];
    tendril(x, [bx, by + 30], c1, c2, [tx, ty], w, col); const ang = Math.atan2(ty - c2[1], tx - c2[0]);
    tendril(x, [lerp(c2[0], tx, .3), lerp(c2[1], ty, .3)], [lerp(c2[0], tx, .6), lerp(c2[1], ty, .6)], [tx, ty], [tx + Math.cos(ang) * 6, ty + Math.sin(ang) * 6], w * .55, col); hand(tx, ty, ang, w * .9); });
  [[150, 322, 46, 21, 1], [338, 322, 40, 22, -1], [214, 256, 34, 23, 1]].forEach(([a2, b2, c2, d2, dir]) => shade(x, a2, b2, c2, d2, col, { dir, lean: .1 })); }, SH6);
SC.f6students = (ctx, p = {}) => { const L = p.kind === 'strong' ? [[196, 404, 150, .75, 1.45], [110, 452, 90, .4, 1], [290, 456, 86, .38, 1]] : p.kind === 'kind' ? [[176, 420, 130, .7, 1], [222, 432, 112, .65, 1], [320, 460, 80, .35, 1]] : [[268, 470, 74, .55, 1], [296, 478, 66, .4, 1], [60, 476, 70, .45, 1], [234, 484, 58, .3, 1]];
  L.forEach(([x0, t0, h0, a0, wide], i) => { ctx.save(); vessel(ctx, x0, t0, h0, { col: p.kind === 'kind' ? 'rgba(170,150,200,.75)' : 'rgba(150,120,200,.7)', glow: p.kind === 'kind' ? 'rgba(230,200,255,.4)' : 'rgba(170,140,230,.35)', alpha: a0, seed: 50 + i, wide }); ctx.restore(); }); };
SC.f6front = (ctx) => { sil(ctx, (x, col) => { x.fillStyle = col; const n = noise1(94); x.beginPath(); x.moveTo(-W, 600); for (let xx = -W; xx <= 2 * W; xx += 3) x.lineTo(xx, 528 + n(xx, .04) * 10); x.lineTo(2 * W, 600); x.closePath(); x.fill(); }, { base: '#030106', rim: 'rgba(185,130,240,.5)', dx: 0, dy: 1.4 });
  ctx.fillStyle = vgrad(ctx, 560, H, [[0, '#0d0812'], [1, '#020103']]); ctx.fillRect(-W, 580, 3 * W, H); };
const RYO = { x: 138, top: 470, h: 470 };
SC.ryo = (ctx) => { const { x: vx, top: vtop, h: vh } = RYO;
  blob(ctx, 240, 740, 240, [[0, 'rgba(255,120,40,.2)'], [1, 'rgba(255,80,0,0)']], 'lighter');
  vessel(ctx, vx, vtop, vh, { col: '#07050b', glow: 'rgba(255,140,70,.5)', seed: 41 });
  { const [ec, ex] = mk(); vesselForm(ex, '#fff', vx, vtop, vh); ex.globalCompositeOperation = 'source-in'; const ecx = vx, ecy = vtop + .3 * vh;
    ex.fillStyle = radial(ex, ecx, ecy, 105, [[0, 'rgba(255,170,70,.75)'], [.18, 'rgba(255,110,30,.4)'], [.55, 'rgba(200,50,10,.12)'], [1, 'rgba(120,20,0,0)']]); ex.fillRect(-W, -H, 3 * W, 3 * H);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; ctx.filter = `blur(${2 * DPR}px)`; ctx.drawImage(ec, 0, 0); ctx.restore(); } };
// spec = { s: scene, p: params, v: [zoom, fx, fy] pre-zoomed view, b: [x, y, w, h] crop box in screen space }
function build(spec, dpr) {
  DPR = dpr; const v = spec.v || [1, W / 2, H / 2], b = spec.b || [0, 0, W, H], z = v[0];
  CW = Math.ceil(b[2] * dpr); CH = Math.ceil(b[3] * dpr); VT = [dpr * z, 0, 0, dpr * z, dpr * (W / 2 - v[1] * z - b[0]), dpr * (H / 2 - v[2] * z - b[1])];
  const c = newCanvas(CW, CH), x = c.getContext('2d', spec.o ? { alpha: false } : undefined); x.setTransform(VT[0], VT[1], VT[2], VT[3], VT[4], VT[5]);
  if (!SC[spec.s]) throw new Error('no scene ' + spec.s); SC[spec.s](x, spec.p || {});
  if (spec.o) return { c, box: b };
  // crop to the painted pixels so sprite layers cost only their own area per frame
  const d = x.getImageData(0, 0, CW, CH).data; let x0 = CW, y0 = CH, x1 = -1, y1 = -1;
  for (let yy = 0; yy < CH; yy += 2) { const row = yy * CW * 4; for (let xx = 0; xx < CW; xx += 2) if (d[row + xx * 4 + 3] > 2) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; } }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 1; } x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(CW, x1 + 5); y1 = Math.min(CH, y1 + 5);
  const w = x1 - x0, h = y1 - y0; if (w * h > CW * CH * .85) return { c, box: b };
  const o = newCanvas(w, h); o.getContext('2d').drawImage(c, x0, y0, w, h, 0, 0, w, h);
  return { c: o, box: [b[0] + x0 / dpr, b[1] + y0 / dpr, w / dpr, h / dpr] };
}
return { build, shade, SC, POSES, jointAt, sealLayout, SEAL4, F4, F5, RIFT, RYO, CREST, CREST_W, ridgePts, yAt, swEdges, swPts, cracks4, tongue, sealMark, noise1 };
}
// ---- player runtime (main thread): layer cache + worker, timeline, camera, live effects, captions, skip ----
const W = 390, H = 844;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const easeOut = t => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
const easeIn = t => { t = clamp(t, 0, 1); return t * t * t; };
const seg = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
const LM = LIB(root); // main-thread copy: geometry for live effects + fallback builder

// ---------- layers: built off-thread when possible ----------
function Layers(dpr) {
  const S = { dpr, map: new Map(), queue: [], busy: 0, worker: null, built: 0, buildMs: 0, mode: 'main' };
  try {
    if (typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined' && !root.FFF_SIL_NO_WORKER) {
      const src = 'const L=(' + LIB.toString() + ')(self);onmessage=function(e){var d=e.data,t0=performance.now();try{var r=L.build(d.spec,d.dpr);var b=r.c.transferToImageBitmap();postMessage({key:d.key,b:b,box:r.box,ms:performance.now()-t0},[b]);}catch(err){postMessage({key:d.key,err:String(err&&err.stack||err)});}};';
      S.url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })); S.worker = new Worker(S.url); S.mode = 'worker';
      S.worker.onmessage = e => { const d = e.data, it = S.map.get(d.key); S.busy = 0; if (d.err) { console.error('[silintro] build', d.key, d.err); if (it) it.err = d.err; } else { S.buildMs += d.ms; S.built++; if (it && !it.dead) { it.img = d.b; it.box = d.box; it.ready = true; it.w = it.done && it.done(); } else if (d.b.close) d.b.close(); } pump(); };
      S.worker.onerror = e => { console.warn('[silintro] worker failed, building on the main thread', e.message); S.worker = null; S.mode = 'main'; S.busy = 0; pump(); };
    }
  } catch (e) { S.worker = null; }
  const keyOf = spec => JSON.stringify(spec);
  function pump() { if (S.busy || !S.queue.length) return; const key = S.queue.shift(), it = S.map.get(key); if (!it || it.dead || it.ready) return pump();
    S.busy = 1; if (S.worker) { S.worker.postMessage({ key, spec: it.spec, dpr: S.dpr }); return; }
    // main-thread fallback: one layer per task so the frame loop keeps running between builds
    setTimeout(() => { const t0 = performance.now(); try { const r = LM.build(it.spec, S.dpr); it.img = r.c; it.box = r.box; it.ready = true; } catch (err) { console.error('[silintro] build', key, err); it.err = String(err); } S.buildMs += performance.now() - t0; S.built++; S.busy = 0; pump(); }, 0); }
  S.want = (specs) => { specs.forEach(spec => { const key = keyOf(spec); if (!S.map.has(key)) { S.map.set(key, { spec, ready: false }); S.queue.push(key); } }); pump(); };
  S.get = spec => { const it = S.map.get(keyOf(spec)); return it && it.ready && it.img ? it : null; };
  S.ready = specs => specs.every(spec => { const it = S.map.get(keyOf(spec)); return it && (it.ready || it.err); });
  S.keep = (specs) => { const keep = new Set(specs.map(keyOf)); for (const [k, it] of S.map) if (!keep.has(k)) { it.dead = true; if (it.img && it.img.close) it.img.close(); S.map.delete(k); } S.queue = S.queue.filter(k => keep.has(k)); };
  S.destroy = () => { S.keep([]); if (S.worker) S.worker.terminate(); if (S.url) URL.revokeObjectURL(S.url); };
  return S;
}

// ---------- sprites ----------
const SPR = {};
function glowSprite(rgb) { if (SPR[rgb]) return SPR[rgb]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.14, `rgba(${rgb},.75)`); g.addColorStop(.42, `rgba(${rgb},.22)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return SPR[rgb] = c; }
function softSprite(rgb) { const k = 's' + rgb; if (SPR[k]) return SPR[k]; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(.5, `rgba(${rgb},.35)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return SPR[k] = c; }

// ---------- per-shot drawing context ----------
function Ctx(P) { this.P = P; }
Ctx.prototype.begin = function (shot, t, alpha, first) { this.first = !!first; this.c = this.P.ctx; this.dpr = this.P.dpr; this.shot = shot; this.t = t; this.alpha = alpha; this.cam = { z: 1, fx: W / 2, fy: H / 2 }; this.sh = [0, 0]; };
Ctx.prototype.camera = function (z, fx, fy) { this.cam = { z: Math.max(1, z), fx, fy }; };
Ctx.prototype.shake = function (amp, f = 31) { const t = this.t; this.sh = [amp * (Math.sin(t * f) + .5 * Math.sin(t * f * 2.3 + 1)), amp * (Math.cos(t * f * 1.1 + 2) + .5 * Math.sin(t * f * 1.9))]; };
Ctx.prototype.applyCam = function (par = 1) { const z = 1 + (this.cam.z - 1) * par, hw = W / (2 * z), hh = H / (2 * z);
  const fx = clamp(W / 2 + (this.cam.fx - W / 2) * Math.min(1, par), hw, W - hw), fy = clamp(H / 2 + (this.cam.fy - H / 2) * Math.min(1, par), hh, H - hh), d = this.dpr;
  this.c.setTransform(d * z, 0, 0, d * z, d * (W / 2 - fx * z + this.sh[0]), d * (H / 2 - fy * z + this.sh[1])); };
Ctx.prototype.img = function (name, o = {}) { const spec = this.shot.L[name]; if (!spec) return; const it = this.P.layers.get(spec); if (!it) return; const a = this.alpha * (o.a ?? 1); if (a <= .003) { this.first = false; return; }
  const c = this.c; c.save(); this.applyCam(o.par ?? 1); c.globalAlpha = Math.min(1, a); if (o.op) c.globalCompositeOperation = o.op; else if (this.first && spec.o && a >= 1 && !o.dx && !o.dy && !o.clip && !o.s && !o.sx && !o.sy) c.globalCompositeOperation = 'copy'; this.first = false;
  if (o.clip) { c.beginPath(); c.rect(o.clip[0], o.clip[1], o.clip[2], o.clip[3]); c.clip(); }
  if (o.dx || o.dy) c.translate(o.dx || 0, o.dy || 0);
  const sx = o.sx ?? o.s ?? 1, sy = o.sy ?? o.s ?? 1; if (sx !== 1 || sy !== 1) { const ox = o.ox ?? W / 2, oy = o.oy ?? H / 2; c.translate(ox, oy); c.scale(sx, sy); c.translate(-ox, -oy); }
  const b = it.box || spec.b || [0, 0, W, H]; c.drawImage(it.img, b[0], b[1], b[2], b[3]); c.restore(); };
// live effects in a layer's logical space (v = [z, fx, fy] view used by that layer)
Ctx.prototype.fx = function (v, fn, par = 1) { const c = this.c; c.save(); this.applyCam(par); if (v) c.transform(v[0], 0, 0, v[0], W / 2 - v[1] * v[0], H / 2 - v[2] * v[0]); c.globalAlpha = this.alpha; fn(c, this.alpha); c.restore(); };
Ctx.prototype.screen = function (fn) { const c = this.c; c.save(); c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.globalAlpha = this.alpha; fn(c, this.alpha); c.restore(); };
// helpers used inside fx (c already transformed)
let FXQ = 1; const setFXQ = q => { FXQ = q; };
function glow(c, x, y, r, rgb, a, A = 1) { if (a * A <= (FXQ < 1 ? .03 : .004) || r <= 0) return; const o = c.globalCompositeOperation, ga = c.globalAlpha; c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a * A); c.drawImage(glowSprite(rgb), x - r, y - r, 2 * r, 2 * r); c.globalAlpha = ga; c.globalCompositeOperation = o; }
function soft(c, x, y, r, rgb, a, A = 1, op = 'source-over') { if (a * A <= .004 || r <= 0) return; const o = c.globalCompositeOperation, ga = c.globalAlpha; c.globalCompositeOperation = op; c.globalAlpha = Math.min(1, a * A); c.drawImage(softSprite(rgb), x - r, y - r, 2 * r, 2 * r); c.globalAlpha = ga; c.globalCompositeOperation = o; }
function fillAll(c, col, a, A = 1, op = 'source-over') { if (a * A <= .003) return; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = op; c.globalAlpha = Math.min(1, a * A); c.fillStyle = col; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); }
const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------- v3: shadow creatures spilling out of a rift (live; sprites made once on the main thread) ----------
const CRE = [];
function creatures() { if (CRE.length) return CRE; const S = 1.5, w = 150, h = 120;
  [[401, .2, 1], [402, .3, 1.1], [403, .16, .95], [404, .55, 1.3], [405, .62, 1.4], [406, .5, 1.2]].forEach(([seed, lean, wide]) => {
    const c = document.createElement('canvas'); c.width = w * S; c.height = h * S; const x = c.getContext('2d'); x.scale(S, S);
    const ht = lean > .4 ? 78 : 100; LM.shade(x, 52, 112, ht, seed, 'rgba(200,160,255,.95)', { dir: 1, lean, wide });
    x.globalCompositeOperation = 'source-atop'; x.translate(-1.4, 1.1); LM.shade(x, 52, 112, ht, seed, '#06030b', { dir: 1, lean, wide });
    CRE.push({ c, w, h, fx: 52, fy: 112, ht, crawl: lean > .4 }); }); return CRE; }
// o: m mouth [x,y], g ground y where the stream lands, n creatures, k reach 0..1, sc size, tx [x0,x1] spread, ty [y0,y1] depth, up = how far inside the rift they start
function spill(c, t, A, o) { const k = o.k ?? 1; if (k <= .002 || A <= .003) return; const [mx, my] = o.m, g = o.g, sc = o.sc ?? 1, n = Math.ceil((o.n ?? 16) * FXQ), CR = creatures();
  const tx = o.tx || [0, 390], ty = o.ty || [g + 20, g + 200], up = (o.up ?? 46) * sc, lean = o.lean ?? .1, ga = c.globalAlpha;
  // the pour: a dark tapered ribbon from the mouth to the ground, rimmed in rift light
  const ks = clamp(k * 2.2, 0, 1), yb = lerp(my, g, ks); if (yb > my + 2) {
    const L = [], Rr = []; for (let y = my; y <= yb + .1; y += 6) { const s = (y - my) / Math.max(1, g - my), x = mx + (y - my) * lean + Math.sin(y * .05 - t * 3) * 3 * sc * s, hw = (4 + 24 * Math.pow(s, 1.2)) * sc * (.85 + .15 * Math.sin(y * .11 + t * 5)); L.push([x - hw, y]); Rr.push([x + hw, y]); }
    c.save(); c.globalAlpha = A * .92; c.fillStyle = '#05030a'; c.beginPath(); L.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); for (let i = Rr.length - 1; i >= 0; i--) c.lineTo(Rr[i][0], Rr[i][1]); c.closePath(); c.fill();
    if (FXQ >= 1) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = A * .5; c.strokeStyle = 'rgba(175,125,255,.7)'; c.lineWidth = 1.1; [L, Rr].forEach(P => { c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }); } c.restore();
    const kp = clamp((k - .4) / .6, 0, 1); if (kp > 0) { const bx = mx + (g - my) * lean; c.save(); c.globalAlpha = A * .85 * kp; c.fillStyle = '#04020a'; c.beginPath(); c.ellipse(bx, g + 6 * sc, (30 + 90 * kp) * sc, (6 + 14 * kp) * sc, 0, 0, 6.283); c.fill(); c.restore(); } }
  for (let i = 0; i < n; i++) { const v = .2 + hash(i, 1) * .12, p = ((t * v + hash(i, 2)) % 1 + 1) % 1, gate = clamp((k - p) / .1, 0, 1); if (gate <= 0) continue;
    const spr = CR[i % CR.length], side = hash(i, 3) < .5 ? -1 : 1, txi = lerp(tx[0], tx[1], hash(i, 4)), tyi = lerp(ty[0], ty[1], Math.pow(hash(i, 5), .8)), bx = mx + (g - my) * lean;
    let x, y, hgt, a = 1, dir = Math.sign(txi - bx) || side, bob = 0;
    if (p < .2) { const e = p / .2; x = mx + (hash(i, 6) - .5) * 16 * sc; y = lerp(my - up, my + 4 * sc, easeIn(e)); hgt = lerp(14, 24, e) * sc; a = clamp(e * 4, 0, 1); }
    else if (p < .42) { const e = (p - .2) / .22; y = lerp(my, g, easeIn(e)); x = mx + (y - my) * lean + (hash(i, 6) - .5) * 10 * sc * e; hgt = lerp(24, 32, e) * sc; }
    else { const e = (p - .42) / .58, ee = easeOut(e); x = lerp(bx, txi, ee); y = lerp(g, tyi, ee); hgt = lerp(32, 34 + 62 * ((tyi - g) / Math.max(1, ty[1] - g)), ee) * sc * (o.big ?? 1); bob = -Math.abs(Math.sin(t * 7 + i * 1.7)) * hgt * .05; a = 1 - seg(e, .86, 1); }
    const aa = A * a * gate; if (aa <= .01) continue; const crawl = p >= .42, sp = crawl ? CR[(i % 3) + 3] : CR[i % 3], s = hgt / sp.ht;
    c.save(); c.globalAlpha = Math.min(1, aa); c.translate(x, y + bob); c.scale(dir * s * (p >= .2 && p < .42 ? .85 : 1), s * (p >= .2 && p < .42 ? 1.18 : 1)); c.drawImage(sp.c, -sp.fx, -sp.fy, sp.w, sp.h); c.restore(); }
  c.globalAlpha = ga; }
// drifting particles: deterministic in t
function motes(c, t, n, box, rgb, o = {}) { n = Math.ceil(n * FXQ); const [x0, y0, w, h] = box, vy = o.vy ?? -14, vx = o.vx ?? 0, A = o.A ?? 1, spImg = glowSprite(rgb), op0 = c.globalCompositeOperation, ga0 = c.globalAlpha, oa = o.a ?? .7, or = o.r ?? 2.2, cut = FXQ < 1 ? .03 : .004;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) { const sp = .6 + hash(i, 1) * .8, x = x0 + (((hash(i, 2) * w + vx * sp * t + Math.sin(t * .7 + i) * 6) % w) + w) % w, y = y0 + (((hash(i, 3) * h + vy * sp * t) % h) + h) % h;
    const tw = .5 + .5 * Math.sin(t * (1.5 + hash(i, 4) * 3) + i), aa = oa * tw * A; if (aa <= cut) continue; const r = or * (.6 + hash(i, 5)) * 3; c.globalAlpha = aa < 1 ? aa : 1; c.drawImage(spImg, x - r, y - r, r * 2, r * 2); }
  c.globalAlpha = ga0; c.globalCompositeOperation = op0; }
function rain(c, t, n, A, rgb = '200,230,235', ang = .25, len = 26) { c.save(); c.strokeStyle = `rgba(${rgb},.32)`; c.lineWidth = 1; c.globalAlpha = A; c.beginPath();
  for (let i = 0; i < n; i++) { const sp = 700 + hash(i, 1) * 400, x = ((hash(i, 2) * (W + 200) - t * sp * ang) % (W + 200) + W + 200) % (W + 200) - 100, y = ((hash(i, 3) * (H + 100) + t * sp) % (H + 100)) - 50; c.moveTo(x, y); c.lineTo(x - len * ang, y + len); } c.stroke(); c.restore(); }
function snow(c, t, n, A) { c.save(); c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const s = hash(i, 1) * 1.7 + .3, sp = 30 + s * 40, x = ((hash(i, 2) * W + Math.sin(t * .8 + i) * 14 - t * 18 * s) % W + W) % W, y = ((hash(i, 3) * H + t * sp) % H); c.globalAlpha = A * (.25 + hash(i, 4) * .6); c.fillRect(x, y, s * 1.6, s * 1.4); } c.restore(); }
// polyline helpers
function along(pts, s) { let L = 0; const d = []; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); d.push(l); L += l; } let r = clamp(s, 0, 1) * L; for (let i = 0; i < d.length; i++) { if (r <= d[i]) { const k = d[i] ? r / d[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; } r -= d[i]; } return pts[pts.length - 1]; }
function lerp(a, b, t) { return a + (b - a) * t; }
function bez3(P0, P1, P2, P3, t) { const u = 1 - t; return [u * u * u * P0[0] + 3 * u * u * t * P1[0] + 3 * u * t * t * P2[0] + t * t * t * P3[0], u * u * u * P0[1] + 3 * u * u * t * P1[1] + 3 * u * t * t * P2[1] + t * t * t * P3[1]]; }
// a fire streak along a cubic from t0 to t1 (trail tapering back)
function streak(c, P, t1, len, A, o = {}) { const t0 = Math.max(0, t1 - len), N = 12, pts = new Array(N + 1), w0 = o.w0 ?? 46; for (let i = 0; i <= N; i++) pts[i] = bez3(P[0], P[1], P[2], P[3], lerp(t0, t1, i / N)); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
  for (const [w, a, col] of [[w0, .06, '255,80,20'], [w0 * .48, .14, '255,115,30'], [w0 * .2, .42, '255,170,70'], [w0 * .075, .95, '255,240,205']]) {
    for (let i = 0; i < N; i++) { const p = pts[i], q = pts[i + 1], k = (i + 1) / N; c.strokeStyle = `rgba(${col},${a * Math.pow(k, .8) * A})`; c.lineWidth = w * (.15 + k * .85); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
  c.restore(); const hd = bez3(...P, t1); glow(c, hd[0], hd[1], o.head ?? 60, '255,170,70', .9, A);
  for (let i = 0; i < 14; i++) { const tt = t1 - hash(i, 7) * len, p = bez3(...P, Math.max(0, tt)), off = 10 + hash(i, 8) * 18; glow(c, p[0] + (hash(i, 9) - .5) * off, p[1] + (hash(i, 10) - .5) * off, 3 + hash(i, 11) * 4, '255,190,90', .8 * (1 - hash(i, 7)), A); } return hd; }
// live flame tongues around a set of edge points (flicker in t)
function flames(c, t, E, sh, n, A, lean = -.55, o = {}) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = A;
  for (let i = 0; i < n; i++) { const e = E[i % E.length], ph = t * (5 + hash(i, 1) * 5) + i, life = (ph % 1), k = Math.floor(ph);
    const px = e[0] + (hash(i, k + 2) - .5) * sh * .05, py = e[1] + (hash(i, k + 3) - .5) * sh * .05 - life * sh * .03, L = sh * (.04 + hash(i, k + 4) * .09) * Math.sin(life * Math.PI), w = sh * (.008 + hash(i, 5) * .012);
    if (L < 1) continue; const g = hash(i, 6); c.fillStyle = g < .5 ? 'rgba(255,90,15,.42)' : g < .85 ? 'rgba(255,150,40,.4)' : 'rgba(255,225,150,.45)'; LM.tongue(c, px, py, L, w, lean + (hash(i, k + 7) - .5) * .7); }
  c.restore(); }
// spirit light pulsing from each Warden's head down the arms to the hands, then over the stone
function spiritPulse(c, t, ws, mark, A, o = {}) { const P = LM.POSES, rate = o.rate ?? .9, I = o.I ?? 1, op0 = c.globalCompositeOperation, ga0 = c.globalAlpha, spA = glowSprite('220,235,255'), spB = glowSprite('225,238,255'), spC = glowSprite('210,230,255');
  c.globalCompositeOperation = 'lighter';
  const drawG = (sp, x, y, r, a) => { const aa = a * A; if (aa <= .006 || r <= 0) return; c.globalAlpha = aa < 1 ? aa : 1; c.drawImage(sp, x - r, y - r, r * 2, r * 2); };
  for (let wi = 0; wi < ws.length; wi++) { const [pose, x, y, h, flip, robe, kind] = ws[wi]; if (kind) continue; const fl = o.flick ? o.flick(wi) : 1, ii = I * fl; if (ii <= .01) continue;
    const J = k => LM.jointAt(P[pose], k, x, y, h, flip), hd = J('head');
    drawG(spA, hd[0], hd[1] - h * .02, h * .26 * (.85 + .15 * Math.sin(t * 3 + wi)), .55 * ii);
    for (let ci = 0; ci < 2; ci++) { const ch = ci ? ['head', 'neck', 'shR', 'elR', 'hR'] : ['head', 'neck', 'shL', 'elL', 'hL'], pts = ch.map(J);
      for (let k = 0; k < 3; k++) { const s = ((t * rate + k / 3 + wi * .17) % 1), p = along(pts, s); drawG(spB, p[0], p[1], h * .07, .9 * ii * Math.sin(s * Math.PI) + .2 * ii); }
      const hn = pts[4]; drawG(spC, hn[0], hn[1], h * .16 * (.8 + .2 * Math.sin(t * 6 + ci)), .8 * ii);
      if (mark) { for (let k = 0; k < 2; k++) { const s = ((t * rate * 1.3 + k / 2 + wi * .23 + ci * .1) % 1); drawG(spB, lerp(hn[0], mark[0], s), lerp(hn[1], mark[1], s) - Math.sin(s * Math.PI) * 14, h * .05, .85 * ii * Math.sin(s * Math.PI)); } } } }
  if (mark) drawG(spC, mark[0], mark[1], 60 * (.9 + .1 * Math.sin(t * 4)), .7 * I);
  c.globalAlpha = ga0; c.globalCompositeOperation = op0; }
function rings(c, t, cx, cy, A, rgb = '225,238,255', o = {}) { c.save(); c.globalCompositeOperation = 'lighter'; c.lineWidth = o.lw ?? 1.6;
  for (let k = 0; k < (o.n ?? 3); k++) { const s = (((t * (o.rate ?? .45) + k / (o.n ?? 3)) % 1) + 1) % 1, r = lerp(o.r0 ?? 40, o.r1 ?? 210, s), a = (1 - s) * (o.a ?? .6); c.strokeStyle = `rgba(${rgb},${a * A})`; c.beginPath(); c.ellipse(cx, cy, r, r * (o.flat ?? .25), 0, 0, 6.283); c.stroke(); } c.restore(); }
// ---- the timeline: one shot per visual beat, each paired with its narrator line(s) (script: story/intro-script-v1.md) ----
const OPAQUE = { hillsBg: 1, crestBg: 1, passBg: 1, desertBg: 1, coastBg: 1, seal: 1, world: 1, quiet: 1, armySky: 1, season: 1, schoolSky: 1, f6bg: 1 };
const sp = (s, p, v, b) => { const o = { s }; if (OPAQUE[s]) o.o = 1; if (p) o.p = p; if (v) o.v = v; if (b) o.b = b; return o; };
const ACC = { violet: 'rgba(200,190,255,.9)', ice: 'rgba(200,225,255,.95)', sand: 'rgba(255,215,170,.95)', sea: 'rgba(190,240,235,.95)', fire: 'rgba(255,170,80,.95)', moon: 'rgba(190,175,255,.95)' };
const V_CREST = [1.8, 196, 500], V_DOOR = [1.6, 210, 470], V_BLADE = [1.7, 196, 590], V_CRACK = [1.8, 150, 585], V_HERO = [1.9, 232, 515];
const SEAL_MARK = [195, 510];
const L_RIDGE = sp('seal', { pal: 'ridge', few: 1 }), L_RIDGE0 = sp('seal', { pal: 'ridge', noSeal: 1 }), L_RIDGEW = sp('seal', { pal: 'ridgeWarm', noSeal: 1 });
const L_SWARM = sp('swarm', { close: .5, warm: 1 }), L_FALLW = sp('fallen', { warm: 1 });
const MAN_RAISE = sp('man', { pose: 'raise', x: 180, y: 800, h: 330 }), MAN_A = sp('man', { pose: 'slashA', x: 150, y: 800, h: 330, seed: 7 }), MAN_B = sp('man', { pose: 'slashB', x: 196, y: 800, h: 330, seed: 9 });
const L4 = { sky: sp('armySky'), rift: sp('rift'), army: sp('army') };
const L5 = { sky: sp('schoolSky'), bld: sp('schoolBld'), gnd: sp('schoolGround'), shr: sp('shrine') };
const L5B = { sky: sp('schoolSky'), bld: sp('schoolBld'), gnd: sp('schoolGround'), smoke: sp('smoke5'), brk: sp('broken5'), gp: sp('gouki', { pose: 'punch' }), rift: sp('rift') };
const L6 = { bg: sp('f6bg'), claws: sp('f6claws'), flood: sp('f6flood'), front: sp('f6front') };
const view = (L, v) => { const o = {}; for (const k in L) o[k] = Object.assign({}, L[k], { v }); return o; };
const BEZ6 = [[480, 30], [330, 90], [300, 330], [214, 454]];
const RYO_EMBER = [138, 470 + .3 * 470];
function draw5(R, extra = {}) { R.img('sky'); R.img('bld', extra.bld || {}); R.img('gnd'); }

const SHOTS = [
  // 1. THE BEGINNING
  { id: 'dark', lead: .9, lines: ['Before the first cities, there was the dark.'], tail: .5, cut: 'hard', acc: ACC.violet, L: {},
    render(R, u, t) { R.fx(null, (c, A) => { const g = ease(seg(t, .2, 2.4)); glow(c, 195, 430, 70 + 50 * g + 6 * Math.sin(t * 2), '230,235,255', .35 * g, A); glow(c, 195, 430, 14 + 6 * g, '255,255,255', .5 * g, A); motes(c, t, 26, [60, 300, 270, 260], '210,215,255', { a: .35 * g, A, vy: -6 }); }); } },
  { id: 'hills', lines: ['It had no face. It only wanted in.'], tail: .3, acc: ACC.violet, L: { bg: sp('hillsBg'), dark: sp('hillsDark') },
    render(R, u, t) { R.camera(lerp(1.14, 1.04, ease(u)), lerp(205, 195, u), lerp(480, 450, u)); R.img('bg'); R.img('dark', { dx: lerp(-80, 0, easeOut(u * 1.1)), par: 1.15 });
      R.fx(null, (c, A) => motes(c, t, 18, [0, 420, 220, 360], '170,150,240', { a: .4, A, vy: -10, vx: 12 }), 1.15); } },
  { id: 'crest', lines: ['And there were those who stood against it.'], tail: .2, acc: ACC.ice, L: { bg: sp('crestBg'), w: sp('crestWardens') },
    render(R, u, t) { R.camera(lerp(1.0, 1.1, ease(u)), 196, lerp(500, 560, u)); R.img('bg'); const g = easeOut(seg(u, .05, .45)); R.img('w', { a: g, dy: lerp(10, 0, g) });
      R.fx(null, (c, A) => { glow(c, 196, 600, 160 * g, '230,238,255', .35 * g, A); rings(c, t, 196, 640, A * g, '235,240,255', { r0: 30, r1: 260, flat: .12, rate: .5, a: .45 }); motes(c, t, 20, [40, 480, 310, 260], '230,236,255', { a: .5 * g, A }); }); } },
  { id: 'wardens', lines: ['The Wardens.'], tail: .35, xf: .25, acc: ACC.ice, L: view({ bg: sp('crestBg'), w: sp('crestWardens', { soft: 1 }) }, V_CREST),
    render(R, u, t) { R.camera(lerp(1.0, 1.07, ease(u)), 196, lerp(440, 420, u)); R.img('bg'); R.img('w', { par: 1.2 });
      R.fx(V_CREST, (c, A) => { CREST_HEADS.forEach(([x, y, h], i) => glow(c, x, y, h * .22 * (.9 + .1 * Math.sin(t * 3 + i)), '225,235,255', .22, A)); motes(c, t, 16, [100, 470, 200, 160], '235,240,255', { a: .6, A, r: 1.4 }); }, 1.2); } },
  // 2. FIGHTING BACK
  { id: 'north', lines: ['In the north, they held the passes.'], tail: .2, acc: ACC.ice, L: { bg: sp('passBg'), w: sp('passWardens') },
    render(R, u, t) { R.camera(lerp(1.16, 1.02, easeOut(u)), 196, lerp(560, 520, u)); R.img('bg'); R.img('w', { par: 1.4, dy: lerp(14, 0, easeOut(u)) });
      R.fx(null, (c, A) => { for (let i = 0; i < 9; i++) { const s = i / 8, x = lerp(78, 312, s), y = 534 - Math.sin(s * Math.PI) * 22; glow(c, x, y, 26 + 8 * Math.sin(t * 5 + i * 1.7), '220,235,255', .35 + .2 * Math.sin(t * 7 + i), A); } }); R.fx(null, (c, A) => snow(c, t, 140, A), 1.5); } },
  { id: 'south', lines: ['In the south, they held the sands.'], tail: .2, acc: ACC.sand, L: { bg: sp('desertBg'), w: sp('desertWardens'), fg: sp('desertFg') },
    render(R, u, t) { R.camera(lerp(1.0, 1.12, ease(u)), 196, lerp(600, 580, u)); R.img('bg'); R.img('w', { a: .82 + .18 * Math.sin(t * 9) * Math.sin(t * 3.1), par: 1.15 }); R.img('fg', { par: 1.6, dx: lerp(-14, 10, u) });
      R.fx(null, (c, A) => { c.save(); c.fillStyle = 'rgba(255,220,180,.10)'; for (let i = 0; i < 40; i++) { const x = ((hash(i, 1) * W * 1.4 + t * (120 + hash(i, 2) * 90)) % (W * 1.4)) - 40, y = 560 + hash(i, 3) * 280; c.globalAlpha = A * (.4 + hash(i, 4) * .6); c.fillRect(x, y, 30 + hash(i, 5) * 60, 1); } c.restore(); }, 1.3); } },
  { id: 'sea', lines: ['By the sea, they held the shore.'], tail: .2, acc: ACC.sea, L: { bg: sp('coastBg'), waves: sp('coastWaves'), rocks: sp('coastRocks') },
    render(R, u, t) { R.camera(lerp(1.08, 1.0, ease(u)), lerp(180, 200, u), 560); R.img('bg'); const surge = Math.sin(t * 2.4); R.img('waves', { dx: lerp(-30, 6, ease(u)) + surge * 4, dy: 12 - surge * 14, par: 1.1 });
      R.img('rocks', { par: 1.25 }); R.fx(null, (c, A) => { for (let i = 0; i < 14; i++) { const k = (t * 1.3 + hash(i)) % 1, x = 208 + hash(i, 2) * 50 - k * 40, y = 700 - k * 120 * hash(i, 3) - 20 * hash(i, 4); glow(c, x, y, 8 + 10 * k, '220,250,250', .35 * (1 - k), A); } rain(c, t, 90, A); }, 1.25); } },
  { id: 'returned', lines: ['But the dark always returned.'], tail: .3, acc: ACC.violet, L: { bg: sp('hillsBg'), dark: sp('hillsDark', { shift: 200, swarm: 1 }) },
    render(R, u, t) { R.camera(lerp(1.02, 1.16, ease(u)), lerp(220, 250, u), lerp(520, 540, u)); const dx = lerp(-300, 0, easeOut(seg(u, 0, .75)));
      R.fx(null, (c, A) => {}); R.img('bg'); R.fx(null, (c, A) => LIGHTS8.forEach(([x, y], i) => { const front = 80 + dx + 200 + (y - 440) * .32; glow(c, x, y, 16 + 4 * Math.sin(t * 6 + i), '235,240,255', x > front ? .75 : 0, A); }));
      R.img('dark', { dx, par: 1.1 }); R.shake(u < .7 ? 1.2 : 0); } },
  // 3. THE SEALS
  { id: 'sealM', lines: ['So they gave it something it could not break.'], tail: .2, acc: ACC.ice, L: { bg: sp('seal', { pal: 'mountain' }) },
    render(R, u, t) { R.camera(lerp(1.16, 1.04, ease(u)), 195, lerp(540, 560, u)); R.img('bg'); R.fx(null, (c, A) => { rings(c, t, 195, 586, A); spiritPulse(c, t, LM.sealLayout('mountain'), SEAL_MARK, A, { I: ease(seg(u, 0, .3)) }); }); } },
  { id: 'sealD', lines: ['A piece of their own spirit, poured into stone.'], tail: .2, acc: ACC.sand, L: { bg: sp('seal', { pal: 'desert' }) },
    render(R, u, t) { R.camera(1.1, lerp(170, 220, ease(u)), 570); R.img('bg'); R.fx(null, (c, A) => { rings(c, t, 195, 586, A, '255,235,210'); spiritPulse(c, t, LM.sealLayout('desert'), SEAL_MARK, A); }); } },
  { id: 'sealC', lines: ['Shrine by shrine. Seal by seal.'], tail: .25, acc: ACC.sea, L: { bg: sp('seal', { pal: 'coast' }) },
    render(R, u, t) { const lock = seg(u, .5, .62); R.camera(lerp(1.0, 1.22, ease(u)), 195, lerp(560, 520, u)); R.shake(lock > 0 && lock < 1 ? 1.6 : 0); R.img('bg');
      R.fx(null, (c, A) => { if (lock < 1) rings(c, t, 195, 586, A * (1 - lock), '215,250,245', { rate: -.6 }); spiritPulse(c, t, LM.sealLayout('coast'), SEAL_MARK, A, { I: 1 - .6 * lock });
        const f = Math.sin(lock * Math.PI); glow(c, 195, 510, 40 + 200 * f, '220,255,250', .9 * f + .25 * (u > .62 ? 1 : 0), A); c.save(); c.globalCompositeOperation = 'lighter'; LM.sealMark(c, 195, 510, 15, `rgba(235,255,250,${(.3 + .7 * ease(lock)) * A})`, 0); c.restore(); }); } },
  // 4. THE RIDGE
  { id: 'ridge', lines: ['But not every seal held.'], tail: .3, acc: ACC.sea, L: { bg: L_RIDGE, rift: sp('rift') },
    render(R, u, t) { R.camera(lerp(1.1, 1.0, ease(u)), 195, 560); R.img('bg'); const fl = i => .45 + .55 * Math.max(0, Math.sin(t * 13 + i * 2) * Math.sin(t * 5.3 + i)), o = easeOut(seg(u, .28, .62));
      riftR(R, o); R.shake(o > 0 && o < 1 ? 2.5 : 0);
      R.fx(null, (c, A) => { tearFlash(c, A, RR.cx, RR.cy, RR.s, o); spill(c, t, A, Object.assign({}, RIDGE_SPILL, { k: .32 * seg(u, .55, 1) })); spiritPulse(c, t, LM.sealLayout('ridge', { few: 1 }), SEAL_MARK, A, { flick: fl, I: lerp(1, .6, u) }); }); } },
  { id: 'surge', lines: ['Here, the dark ran deepest.'], tail: .2, xf: .25, acc: ACC.sea, L: { bg: L_RIDGE, rift: sp('rift'), sl: sp('ridgeShadows', { side: -1 }), sr: sp('ridgeShadows', { side: 1 }) },
    render(R, u, t) { const g = easeOut(seg(u, .3, 1) * 1.15); R.camera(lerp(1.0, 1.12, ease(u)), 195, 580); R.shake(1.4 * (1 - u)); R.img('bg'); riftR(R);
      R.fx(null, (c, A) => spill(c, t, A, Object.assign({}, RIDGE_SPILL, { k: lerp(.32, 1, ease(seg(u, 0, .6))), n: 20 })));
      R.fx(null, (c, A) => spiritPulse(c, t, LM.sealLayout('ridge', { few: 1 }), SEAL_MARK, A, { I: lerp(.7, .25, u), flick: i => Math.max(0, Math.sin(t * 19 + i * 3)) }));
      R.img('sl', { dx: lerp(-220, -30, g), par: 1.2 }); R.img('sr', { dx: lerp(220, 30, g), par: 1.2 }); } },
  { id: 'fall', lines: ['And the Wardens began to fall.'], tail: .2, acc: ACC.sea, L: { bg: L_RIDGE0, rift: sp('rift'), fw: sp('fallen', {}), sw: sp('swarm', { close: .15 }) },
    render(R, u, t) { R.camera(lerp(1.0, 1.14, ease(u)), 195, lerp(600, 620, u)); R.img('bg'); riftR(R); R.fx(null, (c, A) => spill(c, t, A, Object.assign({}, RIDGE_SPILL, { n: 22 }))); R.img('fw', { a: lerp(1, .55, u) * (.85 + .15 * Math.sin(t * 11)) });
      R.img('sw', { s: lerp(1.0, 1.1, ease(u)), oy: 860, dy: lerp(30, 0, easeOut(u)), par: 1.15 }); } },
  { id: 'fire', lines: ['Then the fire came.'], lead: .9, tail: .55, beat: .2, xf: .2, acc: ACC.fire, L: { cool: L_RIDGE0, bg: L_RIDGEW, rift: sp('rift'), fw: L_FALLW, cfw: sp('fallen', {}), csw: sp('swarm', { close: .5 }), sw: L_SWARM, man: MAN_RAISE },
    render(R, u, t, d) { const land = .38 * d, k = clamp((t - land + .42) / .42, 0, 1), after = t > land; R.camera(lerp(1.08, 1.0, ease(u)) + (after ? .05 * Math.exp(-(t - land) * 5) : 0), 196, 600); R.shake(after ? 6 * Math.exp(-(t - land) * 6) : .5);
      R.img(after ? 'bg' : 'cool'); if (!after) { R.img('bg', { a: ease(seg(t, land - .3, land)) }); } riftR(R, 1, after ? lerp(1, .75, seg(t - land, 0, 1.2)) : 1);
      R.fx(null, (c, A) => spill(c, t, A * (after ? 1 - seg(t - land, 0, .7) : 1), Object.assign({}, RIDGE_SPILL, { n: 22 }))); R.img(after ? 'fw' : 'cfw');
      R.img(after ? 'sw' : 'csw', { s: after ? lerp(1.04, 1.12, easeOut((t - land) / 1.2)) : 1, oy: 900, a: after ? lerp(1, .8, seg(t - land, 0, 1)) : 1, par: 1.15 });
      R.fx(null, (c, A) => { const b = ease(seg(t, 0, land)); glow(c, -20, 80, 420 * b, '255,120,30', .55 * b, A); glow(c, 40, 120, 120 * b, '255,220,160', .5 * b, A); });
      if (k > 0) R.img('man', { dy: lerp(-620, 0, easeIn(k)), par: 1.25 });
      R.fx(null, (c, A) => { if (!after) return; const s = t - land; glow(c, 196, 790, 260 * easeOut(s * 3), '255,150,60', .8 * Math.exp(-s * 2.5), A); fillAll(c, '#ffd9a0', .55 * Math.exp(-s * 7), A, 'lighter');
        for (let i = 0; i < 40; i++) { const a = -Math.PI * hash(i, 1), v = 120 + hash(i, 2) * 320, x = 196 + Math.cos(a) * v * s, y = 790 + Math.sin(a) * v * s + 200 * s * s; glow(c, x, y, 3 + hash(i, 3) * 4, '255,200,110', .9 * Math.exp(-s * 1.4), A); }
        flames(c, t, LM.swEdges('raise', 180, 800, 330, false), 330, 40, A * .7); }, 1.25); } },
  { id: 'slash', lines: ['A wanderer. No name. No home.'], tail: .3, beat: 0.2, xf: .15, acc: ACC.fire, L: { bg: L_RIDGEW, rift: sp('rift'), fw: L_FALLW, sw: L_SWARM, a: MAN_A, b: MAN_B, r: MAN_RAISE },
    render(R, u, t, d) { const hits = [.06, .36, .64].map(x => x * d), n = hits.filter(h => t >= h).length, since = n ? t - hits[n - 1] : 9;
      R.camera(1.02 + .07 * Math.exp(-since * 6), 196 + (n % 2 ? 8 : -8), 600); R.shake(5 * Math.exp(-since * 9)); R.img('bg'); riftR(R, 1, .7); R.fx(null, (c, A) => spill(c, t, A * .55, Object.assign({}, RIDGE_SPILL, { n: 8, k: .45 }))); R.img('fw');
      R.img('sw', { s: 1.12 + n * .1 + .1 * easeOut(since), oy: 900, a: [1, .7, .42, .16][n] * (1 - .25 * easeOut(since * 2)), par: 1.15 });
      const pose = n === 0 ? 'r' : n === 2 ? 'b' : n === 1 ? 'a' : 'a'; R.img(n >= 3 ? 'a' : pose, { par: 1.25, dx: (1 - easeOut(since * 8)) * (n % 2 ? -18 : 18) });
      R.fx(null, (c, A) => { if (since < .45) { const s = since / .45, arcs = [[196, 600, 250, -2.6, .2, 1], [210, 560, 230, .9, -2.3, -1], [180, 620, 270, -2.9, .5, 1]][(n - 1) % 3];
          c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; const [ax, ay, ar, a0, a1] = arcs, e = lerp(a0, a1, easeOut(s * 2.2)), st = lerp(a0, e, Math.min(1, s * 1.4));
          for (const [w, al] of [[34, .12], [12, .35], [3, .95]]) { c.strokeStyle = `rgba(255,${200 + 40 * (w < 5)},${120 + 100 * (w < 5)},${al * (1 - s) * A})`; c.lineWidth = w; c.beginPath(); c.arc(ax, ay, ar, Math.min(st, e), Math.max(st, e)); c.stroke(); } c.restore();
          for (let i = 0; i < 24; i++) { const a = hash(i + n * 30, 1) * 6.28, v = 100 + hash(i, 2) * 260; c.fillStyle = `rgba(6,3,8,${.85 * (1 - s) * A})`; c.beginPath(); c.ellipse(196 + Math.cos(a) * (120 + v * s), 600 + Math.sin(a) * (80 + v * s * .7), 10 + hash(i, 4) * 16, 4 + hash(i, 5) * 6, a, 0, 6.283); c.fill(); } }
        const P = [['r', 'raise', 180], ['a', 'slashA', 150], ['b', 'slashB', 196], ['a', 'slashA', 150]][Math.min(3, n)]; flames(c, t, LM.swEdges(P[1], P[2], 800, 330, false), 330, 34, A * .6); }, 1.25); } },
  { id: 'burned', lines: ['Only a spirit that burned.'], tail: .35, acc: ACC.fire, L: view({ bg: L_RIDGEW, man: MAN_RAISE }, V_HERO),
    render(R, u, t) { R.camera(lerp(1.0, 1.1, ease(u)), 196, lerp(440, 420, u)); R.img('bg'); R.img('man', { par: 1.15 });
      R.fx(V_HERO, (c, A) => { flames(c, t, LM.swEdges('raise', 180, 800, 330, false), 330, 70, A * .8); motes(c, t, 30, [120, 330, 240, 300], '255,170,80', { a: .8, A, vy: -40, r: 1.6 }); }, 1.15); } },
  { id: 'saved', lines: ['For one night, the ridge was saved.'], tail: .7, acc: ACC.fire, L: { bg: sp('quiet'), man: sp('man', { pose: 'rest', x: 304, y: 812, h: 300, flip: true, seed: 11 }) },
    render(R, u, t) { R.camera(lerp(1.12, 1.0, ease(u)), lerp(230, 196, u), 560); R.img('bg'); R.img('man', { par: 1.3 });
      R.fx(null, (c, A) => { flames(c, t, LM.swEdges('rest', 304, 812, 300, true), 300, 26, A * .5, .55); motes(c, t, 24, [0, 300, 390, 520], '255,180,100', { a: .55, A, vy: -12, r: 1.4 }); glow(c, 195, 510, 50 + 6 * Math.sin(t * 2), '255,190,120', .35, A); }, 1.3); } },
  { id: 'rift', lines: ['But that was only the beginning.'], tail: .2, cut: 'flash', flash: '#e9d8ff', acc: ACC.violet, L: Object.assign({ gnd: sp('ground4', { w: 'none', glow: .5 }), st: sp('stone4', { lit: .55 }) }, L4),
    render(R, u, t) { const o = easeOut(seg(t, 0, .9)); R.camera(lerp(1.0, 1.07, ease(u)), 210, lerp(400, 430, u)); R.shake(3 * Math.exp(-t * 3)); R.img('sky'); R.img('rift', { sy: lerp(.04, 1, o), sx: lerp(.4, 1, o), ox: RIFT.rx, oy: RIFT.cy });
      R.fx(null, (c, A) => spill(c, t, A, Object.assign({}, BIG_SPILL, { k: ease(seg(t, .45, 2.2)) }))); R.img('army', { a: ease(seg(t, .5, 2.0)), dy: lerp(26, 0, easeOut(seg(t, .5, 2.4))) }); R.img('gnd', { par: 1.15 }); R.img('st', { par: 1.15 }); } },
  { id: 'door', lines: ['The true dark was already at the door.'], tail: .2, acc: ACC.violet, L: view(L4, V_DOOR),
    render(R, u, t) { R.camera(lerp(1.0, 1.14, ease(u)), 200, lerp(440, 470, u)); R.img('sky'); R.img('rift', { par: .9 }); R.fx(V_DOOR, (c, A) => spill(c, t, A, BIG_SPILL), .95); R.img('army', { s: lerp(1, 1.06, u), oy: 700, par: 1.1 });
      R.fx(V_DOOR, (c, A) => motes(c, t, 20, [120, 300, 200, 200], '220,180,255', { a: .5, A, vy: 8, r: 1.3 })); } },
  { id: 'notenough', lines: ['Their spirits were not enough.'], tail: .25, acc: ACC.ice, L: Object.assign({ gnd: sp('ground4', { w: 'seal', glow: .4 }), st: sp('stone4', { lit: .45 }) }, L4),
    render(R, u, t) { R.camera(lerp(1.1, 1.02, ease(u)), 196, 600); R.img('sky'); R.img('rift'); R.fx(null, (c, A) => spill(c, t, A, Object.assign({}, BIG_SPILL, { n: 12 }))); R.img('army', { dy: lerp(0, -6, u) }); R.img('gnd'); R.img('st');
      R.fx(null, (c, A) => { spiritPulse(c, t, SEAL4K, [F4.cx, F4.cy - F4.stH + 30], A, { I: lerp(1, .6, u), flick: i => .6 + .4 * Math.sin(t * 9 + i) });
        const g = ease(seg(u, .25, 1)); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; LM.cracks4().forEach((L, i) => { const k = clamp(g * 1.6 - i * .1, 0, 1); if (k <= 0) return; c.strokeStyle = `rgba(255,236,190,${.9 * A})`; c.lineWidth = 1.4; c.beginPath(); const n = Math.max(1, Math.round(k * (L.length - 1))); for (let j = 0; j <= n; j++) j ? c.lineTo(...L[j]) : c.moveTo(...L[j]); c.stroke(); }); c.restore();
        glow(c, F4.cx, F4.cy - 60, 50 * g, '255,170,80', .6 * g, A); R.shake(g > .2 ? .8 : 0); }); } },
  { id: 'everything', lines: ['So he gave it everything.'], tail: .55, beat: 0.8, xf: .3, acc: ACC.fire, L: Object.assign({ gnd: sp('ground4', { w: 'spent', glow: .6 }), st: sp('stone4', { lit: .5, cracks: 1 }), stL: sp('stone4', { lit: 1, cracks: 1 }), rest: sp('man4', { pose: 'rest', x: 112, y: 706, h: 272 }), man: sp('man4'), blade: sp('blade4') }, L4),
    render(R, u, t, d) { const cut = .36 * d, after = t >= cut, s = t - cut;
      if (!after) { const k = ease(t / cut); R.camera(lerp(1.18, 1.12, k), lerp(212, 150, ease(seg(t, .4 * cut, cut))), lerp(470, 600, ease(seg(t, .35 * cut, cut)))); }
      else R.camera(lerp(1.0, 1.36, ease(s / (d - cut))), lerp(196, 190, s / (d - cut)), lerp(560, 610, ease(s / (d - cut))));
      R.shake(after ? 4 * Math.exp(-s * 7) : 0); R.img('sky'); R.img('rift'); R.fx(null, (c, A) => spill(c, t, A, Object.assign({}, BIG_SPILL, { n: 12 }))); R.img('army'); R.img('gnd');
      if (!after) { R.img('rest', { par: 1.05 }); R.img('st'); R.fx(null, (c, A) => flames(c, t, LM.swEdges('rest', 112, 706, 272, false), 272, 34, A * .6), 1.05); }
      else { R.img('man', { dy: -40 * Math.exp(-s * 20) }); R.img('stL'); R.img('blade');
        R.fx(null, (c, A) => { flames(c, t, F4E, 272, 46, A * .6, -.55); glow(c, F4.cx, F4.cy - F4.stH, 140 * easeOut(s * 4), '255,180,90', .9 * Math.exp(-s * 2), A); fillAll(c, '#ffc890', .5 * Math.exp(-s * 8), A, 'lighter'); }); } } },
  { id: 'body', lines: ['His body. His fiery spirit.'], tail: .35, beat: 0.4, xf: .3, acc: ACC.fire, L: Object.assign(view(Object.assign({ gnd: sp('ground4', { w: 'spent', glow: .8 }), st: sp('stone4', { lit: 1, cracks: 1 }), man: sp('man4'), blade: sp('blade4') }, L4), V_BLADE)),
    render(R, u, t) { R.camera(lerp(1.0, 1.12, ease(u)), 196, lerp(430, 470, u)); R.img('sky'); R.img('rift'); R.img('army'); R.img('gnd');
      const fade = ease(seg(u, .08, .85)); R.img('man', { a: lerp(1, .05, fade) }); R.img('st'); R.img('blade');
      R.fx(V_BLADE, (c, A) => { const hilt = F4H, top = [F4.cx, F4.cy - F4.stH + 4];
        flames(c, t, F4E, 272, Math.round(lerp(50, 10, fade)), A * lerp(.7, .2, fade), -.55);
        const I = .3 + .7 * Math.sin(Math.min(1, u * 1.3) * Math.PI * .5); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
        F4E.forEach((e, i) => { const path = []; for (let j = 0; j <= 14; j++) path.push(bez3(e, [lerp(e[0], hilt[0], .45), e[1] + 24 + 10 * Math.sin(t * 3 + i)], [hilt[0] - 14 + 4 * Math.sin(t * 5 + i), hilt[1] - 8], hilt, j / 14)); path.push([hilt[0], hilt[1] + 12], [lerp(hilt[0], top[0], .5), lerp(hilt[1] + 12, top[1], .5)], top);
          for (const [w, a] of [[7, .1], [2.6, .32], [1, .7]]) { c.strokeStyle = `rgba(255,${w < 2 ? 230 : 150},${w < 2 ? 170 : 50},${a * I * A * (.55 + .45 * fade)})`; c.lineWidth = w; c.beginPath(); path.forEach((q, j) => j ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }
          for (let k = 0; k < 3; k++) { const ph = (t * (.9 + hash(i, 1) * .5) + k / 3 + hash(i, 2)) % 1, q = along(path, ph); glow(c, q[0], q[1], 5 + 4 * hash(i, k), '255,215,140', .9 * I, A); } }); c.restore();
        glow(c, top[0], top[1], 60 + 80 * fade + 6 * Math.sin(t * 9), '255,200,120', .55 + .4 * fade, A); glow(c, F4.cx, F4.cy - 50, 70 * fade, '255,150,60', .5 * fade, A); }); } },
  { id: 'sealed', lines: ['Sealed in the stone, holding back the dark.'], tail: .45, cut: 'flash', flash: '#fff2d8', flashLen: .5, acc: ACC.fire, L: Object.assign({ gnd: sp('ground4', { w: 'spent', glow: 1 }), st: sp('stone4', { lit: 1.3, cracks: 1 }) }, L4),
    render(R, u, t) { const k = easeOut(seg(t, .1, 1.6)); R.camera(lerp(1.12, 1.0, ease(u)), 196, lerp(560, 480, u)); R.shake(5 * Math.exp(-t * 3));
      R.img('sky'); R.img('rift', { sy: lerp(1, .02, k), sx: lerp(1, .5, k), ox: RIFT.rx, oy: RIFT.cy, a: 1 - seg(t, 1.2, 1.8) }); R.img('army', { dy: lerp(0, -46, k), s: lerp(1, .9, k), oy: 470, a: lerp(1, .3, k) }); R.img('gnd'); R.img('st');
      R.fx(null, (c, A) => { const top = [F4.cx, F4.cy - F4.stH + 10]; glow(c, top[0], top[1], 240 * (1 - .4 * k) + 10 * Math.sin(t * 7), '255,190,110', .75, A); glow(c, top[0], top[1], 60, '255,250,235', .9, A);
        c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 2; j++) { const s = easeOut(seg(t, j * .25, 1.4 + j * .25)); c.strokeStyle = `rgba(255,210,150,${.7 * (1 - s) * A})`; c.lineWidth = 3 - j; c.beginPath(); c.ellipse(top[0], top[1] + 50, 40 + 520 * s, (40 + 520 * s) * .3, 0, 0, 6.283); c.stroke(); } c.restore();
        motes(c, t, 30, [0, 380, 390, 380], '255,190,110', { a: .7, A, vy: -30, r: 1.4 }); }); } },
  // 5. TODAY
  { id: 'centuries', lines: ['Centuries passed.'], tail: .9, acc: ACC.moon, L: { a: sp('season', { s: 'spring' }), b: sp('season', { s: 'autumn' }), c: sp('season', { s: 'winter' }) },
    render(R, u, t) { R.camera(lerp(1.04, 1.12, u), 195, 560); R.img('a'); R.img('b', { a: ease(seg(u, .28, .4)) }); R.img('c', { a: ease(seg(u, .62, .74)) });
      R.fx(null, (c, A) => { glow(c, 195, 548, 30 + 4 * Math.sin(t * 2), '255,170,90', .4, A); if (u > .3 && u < .75) motes(c, t, 26, [0, 0, 390, 844], '255,140,60', { a: .4 * Math.sin(seg(u, .3, .75) * Math.PI), A, vy: 60, vx: 20, r: 1.2 }); if (u > .62) snow(c, t, 120, A * ease(seg(u, .62, .74))); }); } },
  { id: 'world', lines: ['The world forgot the Wardens, and what they gave.'], tail: .4, acc: ACC.ice, L: { bg: sp('world') },
    render(R, u, t) { R.camera(lerp(1.28, 1.0, ease(u)), lerp(300, 196, ease(u)), lerp(640, 422, ease(u))); R.img('bg');
      R.fx(null, (c, A) => { WORLD_SHRINES.forEach(([x, y, s], i) => glow(c, x, y, 10 * s * (1 + .3 * Math.sin(t * 2 + i * 2)), '225,235,255', .5 * lerp(1, .25, ease(seg(u, .3, 1))), A)); motes(c, t, 14, [0, 380, 390, 300], '220,230,255', { a: .3, A, r: 1.2 }); }); } },
  { id: 'forgot', lines: ['And it forgot the dark.'], tail: .3, acc: ACC.moon, L: L5,
    render(R, u, t) { R.camera(lerp(1.16, 1.06, ease(u)), 200, lerp(520, 500, u)); const rise = easeOut(seg(u, 0, .85)); R.img('sky'); R.img('bld', { dy: lerp(300, 0, rise), clip: [-W, -H, 3 * W, H + 566] }); R.img('gnd'); R.img('shr'); } },
  { id: 'school', lines: ['A school was built on the ridge.'], tail: .2, acc: ACC.moon, L: L5,
    render(R, u, t) { R.camera(lerp(1.0, 1.1, ease(u)), lerp(190, 230, u), lerp(470, 440, u)); draw5(R); R.img('shr'); } },
  { id: 'kitsune', lines: ['Kitsune Ridge Academy.'], tail: .45, xf: .3, acc: ACC.moon, L: L5,
    render(R, u, t) { R.camera(lerp(1.34, 1.42, u), lerp(296, 300, u), lerp(330, 310, u)); draw5(R); R.img('shr');
      R.fx(null, (c, A) => { for (let i = 0; i < 5; i++) { const on = seg(u, .1 + i * .12, .25 + i * .12); glow(c, 200 + hash(i, 1) * 180, 350 + Math.floor(hash(i, 2) * 4) * 56, 18, '150,180,235', .25 * on, A); } }); } },
  { id: 'nobody', lines: ['Nobody remembered what slept beneath it.'], tail: .3, acc: ACC.fire, L: L5,
    render(R, u, t) { const k = ease(seg(u, 0, .8)); R.camera(lerp(1.3, 1.2, k), lerp(290, 115, k), lerp(330, 590, k)); draw5(R); R.img('shr');
      R.fx(null, (c, A) => { const b = .5 + .5 * Math.sin(t * 2.4); glow(c, F5.cx, F5.cy - 4, 90 + 20 * b, '255,120,40', .25 + .2 * b * k, A); glow(c, F5.cx, F5.stTop + 78, 30 + 6 * b, '255,170,90', .25 * k, A); }); } },
  { id: 'until', lines: ['Until someone did.'], tail: .6, beat: 0.3, acc: ACC.moon, L: Object.assign({ walk: sp('gouki', { pose: 'walk' }), wind: sp('gouki', { pose: 'wind' }) }, L5),
    render(R, u, t, d) { R.camera(lerp(1.1, 1.06, u), lerp(240, 220, u), 560); draw5(R); R.img('shr'); const w = easeOut(seg(u, 0, .62)), sw = ease(seg(u, .62, .76));
      R.img('walk', { dx: lerp(230, 0, w), dy: -Math.abs(Math.sin(w * Math.PI * 3)) * 5, a: 1 - sw, par: 1.1 }); R.img('wind', { a: sw, par: 1.1 }); } },
  { id: 'broke', lines: ['And the seal broke.'], tail: .4, beat: 0.7, cut: 'flash', flash: '#d8d0ff', acc: ACC.moon, L: L5B,
    render(R, u, t) { R.camera(lerp(1.16, 1.02, ease(u)), 200, 520); R.shake(7 * Math.exp(-t * 4)); draw5(R); const o5 = easeOut(seg(t, .25, 1.2)); R.img('smoke', { a: ease(seg(t, 0, .6)), sy: lerp(.35, 1, easeOut(seg(t, 0, 1.4))), oy: 600, ox: F5.crack[3][0] }); riftAt(R, R5.cx, R5.cy, R5.s, o5); R.img('brk'); R.fx(null, (c, A) => { tearFlash(c, A, R5.cx, R5.cy, R5.s, o5); spill(c, t, A, Object.assign({}, SCHOOL_SPILL, { k: .6 * seg(u, .4, 1) })); }); R.img('gp');
      R.fx(null, (c, A) => { const f = F5.fist; glow(c, f[0] - 4, f[1] + 2, 60 + 80 * easeOut(t * 2), '200,180,255', .9 * Math.exp(-t * 2), A); glow(c, F5.crack[4][0], F5.crack[4][1], 26 + 6 * Math.sin(t * 9), '255,170,80', .8, A);
        c.save(); c.globalCompositeOperation = 'lighter'; for (let j = 0; j < 2; j++) { const s = easeOut(seg(t, j * .12, .9 + j * .12)); c.strokeStyle = `rgba(200,190,255,${.6 * (1 - s) * A})`; c.lineWidth = 2; c.beginPath(); c.ellipse(f[0] - 4, f[1] + 2, (30 + 160 * s) * .45, 30 + 160 * s, 0, 0, 6.283); c.stroke(); } c.restore();
        c.save(); for (let i = 0; i < 14; i++) { const a = -Math.PI * (.15 + hash(i, 1) * 1.1), v = 160 + hash(i, 2) * 260, s = Math.min(t, 1.6), x = f[0] + Math.cos(a) * v * s, y = f[1] + Math.sin(a) * v * s * .8 + 260 * s * s, z = 3 + hash(i, 3) * 6;
          c.fillStyle = '#0b0d16'; c.strokeStyle = `rgba(210,222,255,${.6 * A})`; c.lineWidth = .8; c.globalAlpha = A; c.beginPath(); c.moveTo(x, y - z); c.lineTo(x + z, y + z * .3); c.lineTo(x - z * .6, y + z * .8); c.closePath(); c.fill(); c.stroke(); } c.restore(); }); } },
  { id: 'pouring', lines: ['The dark came pouring back in.'], tail: .2, acc: ACC.moon, L: L5B,
    render(R, u, t) { R.camera(lerp(1.04, 1.0, ease(u)), 200, lerp(520, 470, u)); draw5(R); R.img('smoke', { s: lerp(1, 1.12, u), oy: 700, ox: F5.crack[3][0] }); riftAt(R, R5.cx, R5.cy, R5.s); R.img('brk'); R.fx(null, (c, A) => spill(c, t, A, Object.assign({}, SCHOOL_SPILL, { k: lerp(.6, 1, ease(seg(u, 0, .5))), n: 24 }))); R.img('gp');
      R.fx(null, (c, A) => { const g = easeOut(u); const n = LM.noise1(301); c.save(); c.globalAlpha = A; c.fillStyle = '#030206'; c.beginPath(); c.moveTo(60, 740); for (let x = 60; x <= 60 + 400 * g; x += 6) c.lineTo(x, 700 - 26 * Math.sin((x - 60) / 400 * Math.PI) * (1 - (x - 60) / 420) + n(x + t * 40, .05) * 8); c.lineTo(60 + 400 * g, 860); c.lineTo(-20, 860); c.lineTo(-20, 740); c.closePath(); c.fill();
        c.beginPath(); for (let x = 60; x <= 60 + 400 * g; x += 6) { const y = 700 - 26 * Math.sin((x - 60) / 400 * Math.PI) * (1 - (x - 60) / 420) + n(x + t * 40, .05) * 8; x === 60 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = `rgba(185,140,250,${.6 * A})`; c.lineWidth = 1.2; c.stroke(); c.restore(); glow(c, F5.crack[4][0], F5.crack[4][1], 24, '255,170,80', .6, A); motes(c, t, 30, [0, 200, 390, 560], '150,110,240', { a: .5, A, vy: -40, r: 1.4 }); }); } },
  // 6. THE FLAME
  { id: 'halls', lines: ['Into the halls. Into the students.'], tail: .2, acc: ACC.moon, L: Object.assign({ stu: sp('f6students', {}) }, L6),
    render(R, u, t) { R.camera(lerp(1.12, 1.0, ease(u)), 200, lerp(420, 440, u)); R.img('bg'); R.img('claws', { dy: lerp(150, 0, easeOut(seg(u, 0, .7))), clip: [-W, -H, 3 * W, H + 330] }); R.img('flood', { dy: lerp(30, 0, easeOut(u)) });
      R.img('stu', { a: .7 + .3 * Math.sin(t * 7) * Math.sin(t * 2.3) }); R.img('front'); R.fx(null, (c, A) => { [[268, 500], [296, 505], [60, 505], [234, 506]].forEach(([x, y], i) => glow(c, x, y, 30, '160,100,240', .35 * (.5 + .5 * Math.sin(t * 5 + i)), A)); }); } },
  { id: 'notalone', lines: ["But it wasn't alone."], tail: .3, acc: ACC.fire, L: view(L5B, V_CRACK),
    render(R, u, t) { R.camera(lerp(1.0, 1.1, ease(u)), 196, 440); R.img('sky'); R.img('bld'); R.img('gnd'); R.img('smoke'); R.img('brk'); R.img('gp');
      R.fx(V_CRACK, (c, A) => { const p = F5.crack[4], b = ease(seg(u, .2, 1)), fl = .6 + .4 * Math.sin(t * 17) * Math.sin(t * 6); glow(c, p[0], p[1], 16 + 34 * b * fl, '255,180,80', .55 + .45 * b, A); glow(c, p[0], p[1], 5 + 5 * b, '255,250,230', .85 * b, A); motes(c, t, 20, [60, 520, 160, 160], '140,100,230', { a: .5, A, vy: -20, r: 1 }); }); } },
  { id: 'free', lines: ['The flame was free.'], tail: .35, xf: .15, acc: ACC.fire, L: view(L5B, V_CRACK),
    render(R, u, t, d) { const go = .3 * d, s = t - go; R.camera(lerp(1.1, 1.0, ease(u)), 196, lerp(440, 380, ease(u))); R.shake(s > 0 ? 3 * Math.exp(-s * 5) : .6); R.img('sky'); R.img('bld'); R.img('gnd'); R.img('smoke'); R.img('brk'); R.img('gp');
      R.fx(V_CRACK, (c, A) => { const p = F5.crack[4]; if (s < 0) { const b = 1 + .6 * (t / go); glow(c, p[0], p[1], 30 * b, '255,180,80', .9, A); glow(c, p[0], p[1], 8 * b, '255,250,230', .9, A); return; }
        const P = [p, [p[0] + 10, p[1] - 80], [p[0] - 30, p[1] - 200], [p[0] + 60, p[1] - 420]]; streak(c, P, Math.min(1, easeOut(s * 1.3)), .5, A, { w0: 22, head: 26 });
        glow(c, p[0], p[1], 50 * Math.exp(-s * 3), '255,200,120', .9, A); for (let i = 0; i < 24; i++) { const a = -Math.PI * hash(i, 1), v = 40 + hash(i, 2) * 90; glow(c, p[0] + Math.cos(a) * v * s, p[1] + Math.sin(a) * v * s, 1.5 + hash(i, 3) * 2, '255,200,110', .9 * Math.exp(-s * 1.5), A); } }); } },
  { id: 'strongest', lines: ["It didn't look for the strongest."], tail: .2, acc: ACC.fire, L: Object.assign({ stu: sp('f6students', { kind: 'strong' }) }, L6),
    render(R, u, t) { R.camera(1.1, lerp(170, 230, ease(u)), 430); R.img('bg'); R.img('claws'); R.img('flood'); R.img('stu'); R.img('front');
      R.fx(null, (c, A) => { streak(c, [[-80, 120], [100, 60], [260, 230], [480, 150]], clamp(u * 1.25, 0, 1), .45, A, { w0: 26, head: 34 }); glow(c, 196, 470, 60, '160,110,240', .25, A); }); } },
  { id: 'kindest', lines: ["It didn't look for the kindest."], tail: .2, acc: ACC.fire, L: Object.assign({ stu: sp('f6students', { kind: 'kind' }) }, L6),
    render(R, u, t) { R.camera(1.1, lerp(230, 170, ease(u)), 440); R.img('bg'); R.img('claws'); R.img('flood'); R.img('stu'); R.img('front');
      R.fx(null, (c, A) => { streak(c, [[470, 200], [300, 110], [140, 260], [-90, 170]], clamp(u * 1.25, 0, 1), .45, A, { w0: 26, head: 34 }); glow(c, 200, 480, 60, '230,200,255', .2, A); }); } },
  { id: 'burnedlike', lines: ['It looked for a spirit that burned like its own.'], tail: .2, beat: 0.4, acc: ACC.fire, L: Object.assign({ stu: sp('f6students', {}), ryo: sp('ryo') }, L6),
    render(R, u, t) { R.camera(lerp(1.0, 1.12, ease(u)), lerp(196, 175, u), lerp(470, 560, ease(u))); R.img('bg'); R.img('claws'); R.img('flood'); R.img('stu'); R.img('front');
      R.fx(null, (c, A) => streak(c, BEZ6, lerp(.15, .9, easeIn(seg(u, 0, 1)) * .4 + seg(u, 0, 1) * .6), .55, A, { w0: 64, head: 100 }));
      R.img('ryo', { par: 1.2 }); R.fx(null, (c, A) => { const k = seg(u, 0, 1), b = .6 + .4 * Math.sin(t * (4 + 6 * k)); glow(c, RYO_EMBER[0], RYO_EMBER[1], 22 + 30 * k * b, '255,150,60', .55 + .35 * k, A); glow(c, RYO_EMBER[0], RYO_EMBER[1], 8 + 4 * k, '255,235,200', .7, A); }, 1.2); } },
  { id: 'found', lines: ['And it found the worst student Kitsune Ridge ever had.'], tail: .5, beat: 0.7, xf: .1, acc: ACC.fire, L: Object.assign({ stu: sp('f6students', {}), ryo: sp('ryo') }, L6),
    render(R, u, t) { const dark = ease(seg(u, .3, .85)); R.camera(lerp(1.12, 1.26, ease(u)), 175, 580); R.shake(4 * Math.exp(-t * 4));
      ['bg', 'claws', 'flood', 'stu', 'front'].forEach(k => R.img(k, { a: 1 - dark })); R.fx(null, (c, A) => streak(c, BEZ6, 1, lerp(.55, 0, seg(t, 0, .25)), A * (1 - seg(t, 0, .3)), { w0: 64, head: 100 })); R.img('ryo', { par: 1.2, a: 1 - .85 * dark });
      R.fx(null, (c, A) => { const p = RYO_EMBER, k = Math.exp(-t * 2.2); /* FFF_TITLE2: no full-screen flash; the ember swells locally */
        glow(c, p[0], p[1], 90 + 150 * k, '255,150,60', .5 * k + .3, A); glow(c, p[0], p[1], 20 + 20 * k, '255,240,210', .9, A); }, 1.2); } },
  { id: 'title', lines: [], lead: .2, tail: 4.3, xf: .8, title: 1, acc: ACC.fire, L: {},
    /* FFF_TITLE2 intro card (pt4038u): the same film as the title screen, out of the dark that 'found' leaves: a steel slash, the words ignite
       (THE BLADE AND in steel, THE FLAME in fire), one heavy hit with a ring and embers, the tag line rises. Local glows only, nothing full-screen. */
    render(R, u, t) { R.screen((c, A) => { fillAll(c, '#000', 1, A);
      const SL = .55, SL1 = .78, LK = 2.55, WI = [[1.05, 1.3], [1.18, 1.62], [1.56, 1.82], [1.76, 2.02], [1.9, 2.5]];
      const k = ease(seg(t, .2, 1.6)), lk = t - LK, kick = lk > 0 ? 1 + .05 * (1 - easeOut(lk / .36)) : 1, cam = lerp(.955, 1, ease(seg(t, .4, 4.2)));
      const sh = lk > 0 ? 3 * Math.exp(-lk * 7) : 0, CX = 195, CY = 412;
      motes(c, t, 40, [0, 470, 390, 374], '255,150,60', { a: .45 * k, A, vy: -22, r: 1.3 });
      glow(c, CX, 440, 230, '255,110,30', .13 * k, A);
      c.save(); c.translate(CX + sh * Math.sin(t * 61), CY + sh * Math.cos(t * 47)); c.scale(cam * kick, cam * kick); c.translate(-CX, -CY);
      c.font = 'italic 900 42px "Arial Black", Impact, system-ui'; c.textAlign = 'left'; c.letterSpacing = '0px';
      const L = [['THE ', 'BLADE ', 'AND'], ['THE ', 'FLAME']], Y = [393, 431], WD = [];
      L.forEach((ws, li) => { const full = ws.join(''), x0 = CX - c.measureText(full).width / 2; let pre = '';
        ws.forEach(w => { const x = x0 + c.measureText(pre).width, wd = c.measureText(w.trim()).width; WD.push({ w: w.trim(), x, wd, y: Y[li] }); pre += w; }); });
      WD.forEach((d, i) => { const [a, b] = WI[i], q = seg(t, a, b); if (q <= 0) return; const fire = i >= 2, band = fire ? 90 : 52, f = lerp(d.x - 8, d.x + d.wd + band + 6, q);
        c.globalAlpha = A;
        if (q >= 1) c.fillStyle = '#d5dbe3';
        else { const g = c.createLinearGradient(f - band, 0, f + 6, 0);
          (fire ? [[0, '#d5dbe3'], [.2, '#e8cba6'], [.4, '#ffc87c'], [.55, '#ffe3a6'], [.66, '#fff4d2'], [.8, '#ff9638'], [.9, '#e8501a'], [1, 'rgba(232,80,26,0)']]
                : [[0, '#d5dbe3'], [.55, '#eaf3ff'], [.7, '#ffffff'], [.82, '#9fcfff'], [1, 'rgba(159,207,255,0)']]).forEach(s => g.addColorStop(s[0], s[1]));
          c.fillStyle = g; }
        c.fillText(d.w, d.x, d.y);
        if (q < 1) { const fx = Math.min(f - band * .3, d.x + d.wd), fo = 1 - seg(f - band * .3, d.x + d.wd, d.x + d.wd + band * .7), rgb = fire ? '255,140,50' : '170,215,255';
          glow(c, fx, d.y - 15, fire ? 26 : 18, rgb, (fire ? .5 : .4) * fo, A);
          if (fire) for (let j = 0; j < 5; j++) { const r = hash(i * 7 + j, 3), up = ((t * 60 + r * 30) % 30); glow(c, fx - r * 18, d.y - 28 - up, 2 + r * 2.5, '255,170,80', .85 * fo * (1 - up / 30), A); } } });
      c.restore(); c.globalAlpha = A;
      if (t > SL && t < SL1 + .7) { const p = easeOut(seg(t, SL, SL1)), ax = -24, ay = 452, bx = 414, by = 356, hx = lerp(ax, bx, p), hy = lerp(ay, by, p), fade = t < SL1 ? 1 : Math.exp(-(t - SL1) * 6);
        c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        const g = c.createLinearGradient(ax, ay, hx, hy); g.addColorStop(0, 'rgba(255,120,50,0)'); g.addColorStop(.7, `rgba(255,170,110,${.5 * fade})`); g.addColorStop(1, `rgba(235,245,255,${.95 * fade})`);
        c.strokeStyle = g; c.lineWidth = 2.4; c.beginPath(); c.moveTo(ax, ay); c.lineTo(hx, hy); c.stroke(); c.restore();
        if (t < SL1 + .05) glow(c, hx, hy, 30, '190,225,255', .7, A);
        for (let i = 0; i < 18; i++) { const s0 = SL + (SL1 - SL) * hash(i, 1), age = t - s0; if (age < 0 || age > .6) continue; const px = lerp(ax, bx, easeOut(seg(s0, SL, SL1))), py = lerp(ay, by, easeOut(seg(s0, SL, SL1)));
          const an = -Math.PI * (.2 + .6 * hash(i, 2)), v = 60 + 120 * hash(i, 3); glow(c, px + Math.cos(an) * v * age, py + Math.sin(an) * v * age + 90 * age * age, 1.6 + hash(i, 4) * 1.6, '255,200,130', .85 * (1 - age / .6), A); } }
      if (lk > 0 && lk < 1.2) { const p = easeOut(seg(lk, 0, .7)), fa = 1 - seg(lk, 0, .9);
        c.save(); c.globalAlpha = A * .5 * fa; c.strokeStyle = '#ff9a50'; c.lineWidth = 3 - 2.4 * p; c.beginPath(); c.ellipse(CX, CY, 60 + 170 * p, 22 + 60 * p, -.12, 0, Math.PI * 2); c.stroke(); c.restore();
        glow(c, CX, CY, 150, '255,130,50', .22 * Math.exp(-lk * 3.2), A);
        for (let i = 0; i < 32; i++) { const an = Math.PI * 2 * hash(i, 5), v = 70 + 160 * hash(i, 6), age = lk; if (age > .9) break; glow(c, CX + Math.cos(an) * v * age * 1.6, CY + Math.sin(an) * v * age * .7 + 60 * age * age, 1.5 + hash(i, 7) * 2, '255,180,90', .9 * (1 - age / .9), A); } }
      { const tq = easeOut(seg(t, LK + .15, LK + .6)); if (tq > 0) { c.save(); c.globalAlpha = A * tq; c.font = '600 13px system-ui, sans-serif'; c.letterSpacing = '4px'; c.textAlign = 'center'; c.fillStyle = '#8fa1b3';
        c.fillText('DRAW YOUR FATE', CX + 2, 466 + 12 * (1 - tq)); c.restore(); } }
      c.globalAlpha = A; }); } },
];
const TITLE_GRAD = c => { const g = c.createLinearGradient(0, 384, 0, 470); g.addColorStop(0, '#fff1cf'); g.addColorStop(.5, '#ffb24a'); g.addColorStop(1, '#e0561a'); return g; };
const CREST_HEADS = (() => { const pts = LM.ridgePts(LM.CREST); return LM.CREST_W.map(([x, h]) => { const y = LM.yAt(pts, x) + 3; return [x, y - .915 * h, h]; }); })();
const LIGHTS8 = [[250, 470], [300, 474], [340, 468], [280, 560], [330, 610], [230, 640], [300, 720], [360, 520]];
const WORLD_SHRINES = [[40, 488, 1], [150, 486, 1], [300, 478, 1], [92, 548, 1.5], [244, 538, 1.5], [356, 546, 1.5], [170, 626, 2]];
const F4 = LM.F4, F5 = LM.F5, RIFT = LM.RIFT;
// v3: the rift (a tear in the sky) and the dark pouring out of it; same tear opens again when the seal breaks
function riftAt(R, cx, cy, s, o = 1, a = 1) { if (o <= 0) return; R.img('rift', { a, ox: RIFT.rx, oy: RIFT.cy, dx: cx - RIFT.rx, dy: cy - RIFT.cy, sx: s * lerp(.4, 1, o), sy: s * lerp(.04, 1, o) }); }
const riftMouth = (cx, cy, s) => [cx + s * 17, cy + s * 155];
const RR = { cx: 272, cy: 235, s: .6 }, RR_M = riftMouth(RR.cx, RR.cy, RR.s);
const RIDGE_SPILL = { m: RR_M, g: 482, tx: [10, 380], ty: [520, 770], sc: 1, n: 20, lean: -.12, up: 80 };
const riftR = (R, o = 1, a = 1) => riftAt(R, RR.cx, RR.cy, RR.s, o, a);
function tearFlash(c, A, cx, cy, s, o) { if (o <= 0 || o >= 1) return; const f = Math.sin(o * Math.PI); glow(c, cx, cy, 160 * s * f + 20, '210,170,255', .7 * f, A); }
const BIG_SPILL = { m: [243, 428], g: 462, tx: [-10, 400], ty: [470, 560], sc: .85, n: 18, lean: 0, up: 150, big: .8 };
const R5 = { cx: 105, cy: 330, s: .42 }, R5_M = riftMouth(R5.cx, R5.cy, R5.s);
const SCHOOL_SPILL = { m: R5_M, g: 486, tx: [40, 400], ty: [600, 790], sc: .9, n: 20, lean: .05, up: 50 };
const F4H = [F4.sx + .3 * F4.sh, F4.sy - .585 * F4.sh];
const F4E = [[-.04, -.75], [.04, -.77], [.08, -.89], [.12, -.86], [-.08, -.62], [-.08, -.52], [-.3, -.69], [-.38, -.7], [-.22, -.66], [-.14, -.89], [-.22, -.94], [-.12, -.32], [.0, -.5], [.15, -.6], [.25, -.59]].map(([a, b]) => [F4.sx + a * F4.sh, F4.sy + b * F4.sh]);
const SEAL4K = LM.SEAL4.map(([pose, x, y, h, f]) => [pose, x, y, h, f, null, 0]);
// ---------- intro audio: The Illusionist (CC BY 4.0) + sparse CC0 SFX ----------
// Cues fire on the intro clock (Player.t) so a layer stall never lets the sound run ahead.
// iOS: unlock() must run inside the starting tap (silent buffer + resume). Prefers the game AudioContext when it exists.
const AU_SPRITE = {
  wind: [0, 20], drone: [20.08, 10], magic: [30.16, 5.5], shimmer: [35.74, 4.2847],
  revswell: [40.1047, 2.4], crack: [42.5847, 1.8], riser: [44.4647, 6.2], army: [50.7447, 16],
  boom: [66.8247, 3], fwhoosh: [69.9047, 3.8571], landboom: [73.8419, 4.5], flame: [78.4219, 3.8],
  sword: [82.3019, 0.4106], braam: [82.7924, 4], synth: [86.8724, 4], crackle: [90.9524, 8],
  whump: [99.0324, 3.5], glass: [102.6124, 4.5], fwhoosh2: [107.1924, 4.5], quake: [111.7724, 10],
  rumble: [121.8524, 16]
};
const AU_RISER_PEAK = 2.48, AU_FWHOOSH_PEAK = 2.40;
// one-shots: [clockTime, sprite, dB, rate, duckDb, duckHold]. Beds are handled separately.
// Land / sword / seal-break / title are the ones that should read clearly under the music.
function auDb(v) { return Math.pow(10, v / 20); }
function auBase() {
  try {
    const list = document.getElementsByTagName('script');
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i].src || '';
      if (/intro(?:_v2ref)?\.js(?:\?|$)/.test(s)) return s.replace(/[^/?#]+(?:\?.*)?$/, '') + 'audio/';
    }
  } catch (e) {}
  return 'audio/';
}
function auWant(kind) {
  const A = root.AUDIO && root.AUDIO.st;
  if (!A) return true;
  if (kind === 'music') return A.musicOn !== false;
  if (kind === 'sfx') return A.sfxOn !== false;
  return true;
}

function IntroAudio() {
  this.base = auBase(); this.ctx = null; this.shared = false; this.ready = false;
  this.raw = {}; this.buf = {}; this.nodes = []; this.fired = {}; this.beds = {};
  this.t = 0; this.paused = false; this.started = false; this.musOff = 0; this.musSrc = null;
  this.duck = 1; this.master = this.musGain = this.duckGain = this.sfxGain = null;
  this.fadeOutFrom = 146.8; this.fadeOutDur = 2.11; /* v6.7.36: fade with the later title card after the voice-timed intro */ this.alive = true;
  this._load = this.load();
}
IntroAudio.prototype.load = function () {
  const A = this, get = (name) => fetch(A.base + name, { credentials: 'same-origin' }).then(r => { if (!r.ok) throw new Error(name + ' ' + r.status); return r.arrayBuffer(); }).then(b => { A.raw[name] = b; });
  return Promise.all([get('illusionist.mp3'), get('sfx.mp3')]).catch(e => { A.err = e; console.warn('[silintro] audio', e); });
};
IntroAudio.prototype.unlock = function () {
  const A = this, C = root.AudioContext || root.webkitAudioContext; if (!C && !(root.AUDIO && root.AUDIO.st && root.AUDIO.st.ctx)) return false;
  try { if (root.AUDIO && root.AUDIO.init) root.AUDIO.init(); } catch (e) {}
  const shared = root.AUDIO && root.AUDIO.st && root.AUDIO.st.ctx;
  if (shared) { A.ctx = shared; A.shared = true; }
  else if (!A.ctx) { try { A.ctx = new C({ latencyHint: 'interactive' }); } catch (e) { try { A.ctx = new C(); } catch (e2) { return false; } } }
  try { if (root.navigator && root.navigator.audioSession) root.navigator.audioSession.type = 'playback'; } catch (e) {}
  try {
    const s = A.ctx.createBufferSource(); s.buffer = A.ctx.createBuffer(1, 1, 22050); s.connect(A.ctx.destination); s.start(0);
  } catch (e) {}
  if (A.ctx.state !== 'running' && A.ctx.resume) A.ctx.resume().catch(function () {});
  A._graph(); A._decode(); return true;
};
IntroAudio.prototype._graph = function () {
  const A = this; if (!A.ctx || A.master) return;
  A.master = A.ctx.createGain(); A.master.gain.value = 0.9;
  A.duckGain = A.ctx.createGain(); A.duckGain.gain.value = 1;
  A.musGain = A.ctx.createGain(); A.musGain.gain.value = 0;
  A.sfxGain = A.ctx.createGain(); A.sfxGain.gain.value = auWant('sfx') ? 1 : 0;
  A.musGain.connect(A.duckGain); A.duckGain.connect(A.master); A.sfxGain.connect(A.master);
  A.master.connect(A.ctx.destination);
};
IntroAudio.prototype._decode = function () {
  const A = this; if (!A.ctx || A._dec) return A._dec;
  const dec = (name, key) => {
    if (A.buf[key] || !A.raw[name]) return Promise.resolve();
    const copy = A.raw[name].slice(0);
    const p = A.ctx.decodeAudioData(copy);
    return (p && p.then ? p : new Promise((ok, bad) => A.ctx.decodeAudioData(copy, ok, bad))).then(b => { A.buf[key] = b; });
  };
  A._dec = A._load.then(() => Promise.all([dec('illusionist.mp3', 'music'), dec('sfx.mp3', 'sfx')])).then(() => { A.ready = !!(A.buf.music && A.buf.sfx); });
  return A._dec;
};
IntroAudio.prototype.begin = function (t) {
  const A = this; A.alive = true; A.started = true; A.t = t || 0; A.fired = {}; A.paused = false;
  A._decode().then(() => { if (!A.alive || !A.started) return; A._startMusic(A.t); A._syncBeds(A.t, false); });
};
IntroAudio.prototype._startMusic = function (t) {
  const A = this; A._stopSrc(A.musSrc); A.musSrc = null;
  if (!A.buf.music || !A.musGain || !auWant('music')) return;
  if (t >= A.buf.music.duration - 0.05) return;
  const s = A.ctx.createBufferSource(); s.buffer = A.buf.music; s.connect(A.musGain);
  try { s.start(0, Math.max(0, t)); } catch (e) { return; }
  A.musSrc = s; A.musOff = t; A._musCtx0 = A.ctx.currentTime; A._setMusVol(t, true);
};
IntroAudio.prototype._setMusVol = function (t, snap) {
  const A = this; if (!A.musGain) return;
  let g = auWant('music') ? 0.78 : 0;
  if (t < 2.5) g *= t <= 0 ? 0 : (t / 2.5);
  if (t >= A.fadeOutFrom) g *= clamp(1 - (t - A.fadeOutFrom) / A.fadeOutDur, 0, 1);
  const now = A.ctx ? A.ctx.currentTime : 0;
  try { if (snap) A.musGain.gain.setValueAtTime(g, now); else A.musGain.gain.setTargetAtTime(g, now, 0.04); } catch (e) { A.musGain.gain.value = g; }
};
IntroAudio.prototype._stopSrc = function (s) { if (!s) return; try { s.stop(0); } catch (e) {} try { s.disconnect(); } catch (e) {} };
IntroAudio.prototype._playSfx = function (name, whenT, gainDb, rate, fadeIn, fadeOut, until) {
  const A = this, sp = AU_SPRITE[name]; if (!sp || !A.buf.sfx || !A.sfxGain || !auWant('sfx') || !A.ctx) return null;
  const s = A.ctx.createBufferSource(), g = A.ctx.createGain();
  s.buffer = A.buf.sfx; s.playbackRate.value = rate || 1;
  const start = sp[0], dur = sp[1], now = A.ctx.currentTime;
  g.gain.value = 0; s.connect(g); g.connect(A.sfxGain);
  const att = fadeIn || 0.02, out = fadeOut || 0.08, playDur = Math.min(dur, (until != null ? until : dur));
  const peak = auDb(gainDb);
  try {
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(peak, now + att);
    if (out && playDur > att + out) { g.gain.setValueAtTime(peak, now + playDur - out); g.gain.linearRampToValueAtTime(0, now + playDur); }
  } catch (e) { g.gain.value = peak; }
  try { s.start(0, start, playDur); } catch (e) { return null; }
  const node = { s, g, name, t0: whenT, t1: whenT + playDur / (rate || 1) };
  A.nodes.push(node); s.onended = () => { A.nodes = A.nodes.filter(n => n !== node); };
  return node;
};
IntroAudio.prototype._killNodes = function (fast) {
  const A = this, now = A.ctx ? A.ctx.currentTime : 0;
  A.nodes.forEach(n => {
    try { if (!fast && n.g) { n.g.gain.cancelScheduledValues(now); n.g.gain.setTargetAtTime(0, now, 0.04); } } catch (e) {}
    setTimeout(() => A._stopSrc(n.s), fast ? 0 : 120);
  }); A.nodes = []; A.beds = {};
};
// cue table — clock times from tools/tl.js + in-shot peaks in shots.js
IntroAudio.prototype._oneshots = function () {
  const land = silRemapTime(44.763), p1 = silRemapTime(47.264), p2 = silRemapTime(48.233), p3 = silRemapTime(49.137), plunge = silRemapTime(66.87), broke = silRemapTime(97.90), found = silRemapTime(121.90);
  return [
    // spirit into stone
    { id: 'magic', t: silRemapTime(28.90), name: 'magic', db: -14 },
    { id: 'shimmer', t: silRemapTime(29.80), name: 'shimmer', db: -16 },
    // seal flickers, then the rift tears
    { id: 'flick', t: silRemapTime(34.60), name: 'revswell', db: -12, fadeIn: 0.05 },
    { id: 'crack', t: silRemapTime(35.70), name: 'crack', db: -12 },
    { id: 'rift', t: silRemapTime(36.85) - AU_RISER_PEAK, name: 'riser', db: -6, duck: 3, duckAt: silRemapTime(36.85), hold: 0.5 },
    // Wardens fall
    { id: 'fallboom', t: silRemapTime(41.00), name: 'boom', db: -12 },
    // fire arrives + landing (hero)
    { id: 'fwhoosh', t: land - AU_FWHOOSH_PEAK, name: 'fwhoosh', db: -6 },
    { id: 'land', t: land, name: 'landboom', db: -2, duck: 6, hold: 0.4, rel: 0.8 },
    { id: 'flame', t: land, name: 'flame', db: -6 },
    // three sword cuts + the plunge into the stone
    { id: 'sw1', t: p1, name: 'sword', db: -6, rate: 1.0 },
    { id: 'sw2', t: p2, name: 'sword', db: -6, rate: 0.89 },
    { id: 'sw3', t: p3, name: 'sword', db: -6, rate: 1.12 },
    { id: 'sw4', t: plunge - 0.18, name: 'sword', db: -5, rate: 0.82 },
    // the true dark at the door
    { id: 'braam', t: silRemapTime(56.60), name: 'braam', db: -8, duck: 2, hold: 0.6 },
    // sword into the stone
    { id: 'plunge', t: plunge, name: 'synth', db: -6, duck: 3, hold: 0.4 },
    { id: 'plungeSh', t: plunge, name: 'shimmer', db: -14, rate: 0.5 },
    // sealing flash
    { id: 'sealRev', t: silRemapTime(72.61) - 2.2, name: 'revswell', db: -8 },
    { id: 'sealWh', t: silRemapTime(72.61), name: 'whump', db: -6, duck: 3, hold: 0.4 },
    // seal breaks (hero, same riser as the first tear)
    { id: 'brokeR', t: broke - AU_RISER_PEAK, name: 'riser', db: -4, duck: 6, duckAt: broke, hold: 0.5, rel: 0.8 },
    { id: 'brokeG', t: broke, name: 'glass', db: -4 },
    // the flame is free, then it finds him
    { id: 'freeWh', t: silRemapTime(109.50), name: 'fwhoosh2', db: -10 },
    { id: 'found', t: found, name: 'flame', db: -6 },
    { id: 'foundB', t: found, name: 'boom', db: -8, duck: 4, hold: 0.35, rel: 0.7 },
    // title slam
    { id: 'titleSw', t: TL.titleAt + 0.53, name: 'sword', db: -8, rate: 0.9 },
    { id: 'titleCr', t: TL.titleAt + 1.05, name: 'crackle', db: -16, until: 1.9, fadeOut: 1.3 },
    { id: 'title', t: TL.titleAt + 2.55, name: 'synth', db: -3 }
  ];
};
IntroAudio.prototype._bedSpecs = function () {
  const land = silRemapTime(44.763);
  return [
    { id: 'openWind', name: 'wind', t0: silRemapTime(0.0), t1: silRemapTime(8.0), db: -20, fadeIn: 0.6, fadeOut: 1.4 },
    { id: 'openDrone', name: 'drone', t0: silRemapTime(0.0), t1: silRemapTime(8.0), db: -22, fadeIn: 0.8, fadeOut: 1.4 },
    // low army rumble / marching swell as the creatures pour from the rift (hard cut on the landing)
    { id: 'army1', name: 'army', t0: silRemapTime(36.90), t1: land, db: -16, db1: -9, fadeIn: 0.8, fadeOut: 0.05, cut: 1 },
    { id: 'army1b', name: 'rumble', t0: silRemapTime(37.40), t1: land, db: -20, db1: -14, fadeIn: 1.0, fadeOut: 0.05, cut: 1 },
    // ember crackle under the fading body
    { id: 'bodyCr', name: 'crackle', t0: silRemapTime(66.90), t1: silRemapTime(72.60), db: -22, fadeIn: 0.4, fadeOut: 1.4 },
    // the army at the door, under the big rift
    { id: 'army2', name: 'army', t0: silRemapTime(59.44), t1: silRemapTime(66.87), db: -14, db1: -10, fadeIn: 0.6, fadeOut: 0.3 },
    // quiet centuries / school
    { id: 'night', name: 'wind', t0: silRemapTime(76.30), t1: silRemapTime(94.60), db: -24, fadeIn: 1.2, fadeOut: 1.5 },
    // dark pours back into the school, cut at "it wasn't alone"
    { id: 'army3', name: 'quake', t0: silRemapTime(101.15), t1: silRemapTime(106.90), db: -14, fadeIn: 0.4, fadeOut: 0.15, cut: 1 },
    { id: 'army3b', name: 'army', t0: silRemapTime(101.15), t1: silRemapTime(106.90), db: -18, db1: -14, fadeIn: 0.5, fadeOut: 0.15, cut: 1 },
    // ember grows as the flame searches, then the ignite
    { id: 'searchCr', name: 'crackle', t0: silRemapTime(117.72), t1: silRemapTime(122.80), db: -20, db1: -14, fadeIn: 0.5, fadeOut: 0.8 }
  ];
};
IntroAudio.prototype._syncBeds = function (t, paused) {
  const A = this; if (paused || !A.ready) return;
  A._bedSpecs().forEach(b => {
    const on = t >= b.t0 && t < b.t1;
    if (on && !A.beds[b.id] && !A.fired['bed:' + b.id]) {
      A.fired['bed:' + b.id] = 1;
      const node = A._playSfx(b.name, t, b.db, 1, b.fadeIn || 0.3, b.fadeOut || 0.3, b.t1 - t + (b.fadeOut || 0.3));
      A.beds[b.id] = { node, spec: b };
    }
    const rec = A.beds[b.id];
    if (rec && rec.node && rec.node.g && b.db1 != null) {
      const u = clamp((t - b.t0) / Math.max(0.01, b.t1 - b.t0), 0, 1), g = auDb(b.db + (b.db1 - b.db) * u);
      try { rec.node.g.gain.setTargetAtTime(g, A.ctx.currentTime, 0.08); } catch (e) {}
    }
    if (!on && rec) {
      const now = A.ctx.currentTime;
      try { rec.node.g.gain.setTargetAtTime(0, now, rec.spec.cut ? 0.02 : 0.08); } catch (e) {}
      delete A.beds[b.id];
    }
  });
};
IntroAudio.prototype._fireShots = function (t) {
  const A = this; if (!A.ready) return;
  A._oneshots().forEach(c => {
    if (A.fired[c.id] || t < c.t || t > c.t + 0.35) return;
    A.fired[c.id] = 1;
    A._playSfx(c.name, t, c.db, c.rate || 1, c.fadeIn, c.fadeOut, c.until);
    if (c.duck) A._duckAt = { t: c.duckAt != null ? c.duckAt : c.t, db: c.duck, hold: c.hold || 0.35, rel: c.rel || 0.6 };
  });
};
IntroAudio.prototype._applyDuck = function (t) {
  const A = this; if (!A.duckGain) return;
  let db = 0;
  const d = A._duckAt;
  if (d) {
    const rel = d.rel || 0.6, hold = d.hold || 0.35, att = 0.05;
    if (t < d.t - att) db = 0;
    else if (t < d.t) db = d.db * (1 - (d.t - t) / att);
    else if (t < d.t + hold) db = d.db;
    else if (t < d.t + hold + rel) db = d.db * (1 - (t - d.t - hold) / rel);
    else { db = 0; A._duckAt = null; }
  }
  const g = auDb(-db);
  try { A.duckGain.gain.setTargetAtTime(g, A.ctx.currentTime, 0.03); } catch (e) { A.duckGain.gain.value = g; }
};
IntroAudio.prototype.tick = function (t, paused) {
  const A = this; A.t = t;
  if (!A.started || !A.alive) return;
  if (A.sfxGain) { const want = auWant('sfx') ? 1 : 0; try { A.sfxGain.gain.setTargetAtTime(want, A.ctx ? A.ctx.currentTime : 0, 0.04); } catch (e) {} }
  if (paused) {
    A._stall = (A._stall || 0) + 0.016;
    if (A._stall > 0.25 && !A.paused) { A.paused = true; A._pause(); }
    return;
  }
  A._stall = 0;
  if (A.paused) { A.paused = false; A._resume(t); }
  if (!A.musSrc && A.buf.music && auWant('music')) A._startMusic(t);
  A._setMusVol(t, false);
  A._fireShots(t);
  A._syncBeds(t, false);
  A._applyDuck(t);
};
IntroAudio.prototype._pause = function () {
  const A = this; A._stopSrc(A.musSrc); A.musSrc = null; A._killNodes(true);
};
IntroAudio.prototype._resume = function (t) {
  const A = this; A.fired = {}; // re-arm only future cues
  A._oneshots().forEach(c => { if (c.t < t - 0.05) A.fired[c.id] = 1; });
  A._bedSpecs().forEach(b => { if (b.t1 <= t) A.fired['bed:' + b.id] = 1; else delete A.fired['bed:' + b.id]; });
  A._startMusic(t); A.beds = {}; A._syncBeds(t, false);
};
IntroAudio.prototype.seek = function (t) {
  const A = this; A.t = t; A._killNodes(true); A.fired = {}; A.beds = {}; A._duckAt = null;
  A._oneshots().forEach(c => { if (c.t < t - 0.05) A.fired[c.id] = 1; });
  A._bedSpecs().forEach(b => { if (b.t1 <= t) A.fired['bed:' + b.id] = 1; });
  if (A.started && A.alive) { A._startMusic(t); A._syncBeds(t, false); }
};
IntroAudio.prototype.stop = function (fade) {
  const A = this; A.alive = false; A.started = false;
  const now = A.ctx ? A.ctx.currentTime : 0, f = fade == null ? 0.25 : fade;
  try { if (A.master) { A.master.gain.cancelScheduledValues(now); A.master.gain.setTargetAtTime(0, now, f / 3); } } catch (e) {}
  const done = () => { A._stopSrc(A.musSrc); A.musSrc = null; A._killNodes(true); if (A.master) try { A.master.gain.value = 0.9; } catch (e) {} };
  if (f > 0) setTimeout(done, f * 1000 + 40); else done();
};

// prefetch as soon as the module loads (decode waits for unlock / AudioContext)
IntroAudio.warm = function () { if (!IntroAudio._warm) IntroAudio._warm = new IntroAudio(); return IntroAudio._warm; };
if (typeof document !== 'undefined') { try { IntroAudio.warm(); } catch (e) {} }
// ---------- timeline ----------
// v2: slower - each line holds long enough to read twice, then the image holds a beat
/* v6.7.36: silhouette captions follow the approved continuous narrator clips.
   Each caption lasts its clip plus a 0.20s breath. The visual hold sits at the END of the shot,
   after she finishes, so her speech is not broken up. Emphasis shots linger longer. */
const VOICE_DUR = {
  'Before the first cities, there was the dark.': 3.121,
  'It had no face. It only wanted in.': 3.170,
  'And there were those who stood against it.': 2.325,
  'The Wardens.': 1.090,
  'In the north, they held the passes.': 2.250,
  'In the south, they held the sands.': 2.300,
  'By the sea, they held the shore.': 2.230,
  'But the dark always returned.': 2.200,
  'So they gave it something it could not break.': 2.720,
  'A piece of their own spirit, poured into stone.': 3.215,
  'Shrine by shrine. Seal by seal.': 3.235,
  'But not every seal held.': 1.960,
  'Here, the dark ran deepest.': 2.320,
  'And the Wardens began to fall.': 2.160,
  'Then the fire came.': 1.865,
  'A wanderer. No name. No home.': 2.685,
  'Only a spirit that burned.': 2.050,
  'For one night, the ridge was saved.': 2.640,
  'But that was only the beginning.': 1.760,
  'The true dark was already at the door.': 2.675,
  'Their spirits were not enough.': 2.025,
  'So he gave it everything.': 1.820,
  'His body. His fiery spirit.': 2.505,
  'Sealed in the stone, holding back the dark.': 3.335,
  'Centuries passed.': 1.405,
  'The world forgot the Wardens, and what they gave.': 3.210,
  'And it forgot the dark.': 1.730,
  'A school was built on the ridge.': 2.140,
  'Kitsune Ridge Academy.': 1.875,
  'Nobody remembered what slept beneath it.': 2.720,
  'Until someone did.': 1.390,
  'And the seal broke.': 1.590,
  'The dark came pouring back in.': 2.250,
  'Into the halls. Into the students.': 2.530,
  "But it wasn't alone.": 1.470,
  'The flame was free.': 1.685,
  "It didn't look for the strongest.": 1.945,
  "It didn't look for the kindest.": 1.935,
  'It looked for a spirit that burned like its own.': 3.445,
  'And it found the worst student Kitsune Ridge ever had.': 4.385
};
const BREATH = 0.20;
const EMPHASIS = new Set(['fire','slash','burned','saved','rift','door','notenough','everything','body','sealed','school','kitsune','nobody','until','broke','pouring','halls','notalone','free','strongest','kindest','burnedlike','found']);
const lineDur = s => (VOICE_DUR[s] != null ? VOICE_DUR[s] : clamp(1.02 + .047 * s.length, 2.0, 3.8)) + BREATH;
const TL = (() => { let T = 0; const caps = []; SHOTS.forEach((s, i) => { s.i = i; s.xf = s.cut === 'hard' || s.cut === 'flash' ? 0 : (s.xf ?? .4); if (i && s.xf) T -= s.xf * .5; s.T = T;
  const lead = s.lead ?? .15; /* v6.7.36: keep the next line close; the scene hold is the shot tail */
  let k = T + lead;
  s.lines.forEach((l, j) => {
    const d = lineDur(l);
    caps.push({ text: l, t0: k, t1: k + d, acc: s.acc, shot: i });
    k += d;
    if (j < s.lines.length - 1) k += 0; /* same-shot captions already include the 0.20s breath */
  });
  let hold;
  if (!s.lines.length) hold = s.tail ?? .2;
  else if (s.id === 'found') hold = 1.55;
  else if (EMPHASIS.has(s.id)) hold = 1.35;
  else hold = 0.68;
  s.hold = hold;
  s.d = (k - T) + hold;
  T += s.d; });
  return { shots: SHOTS, caps, total: T, titleAt: SHOTS[SHOTS.length - 1].T }; })();
/* Keep intro SFX on the shot they were authored against, scaled with that shot's new length. */
const OLD_SHOT = {
  dark:[0,4.69], hills:[4.49,7.76], crest:[7.56,11.10], wardens:[10.97,13.68], north:[13.48,16.69], south:[16.49,19.66], sea:[19.46,22.53], returned:[22.33,25.37],
  sealM:[25.17,28.85], sealD:[28.65,32.43], sealC:[32.23,35.31], ridge:[35.11,37.90], surge:[37.78,40.62], fall:[40.42,43.40], fire:[43.30,47.15], slash:[47.07,50.31],
  burned:[50.11,53.05], saved:[52.85,56.56], rift:[56.56,59.64], door:[59.44,62.79], notenough:[62.59,65.62], everything:[65.47,69.37], body:[69.22,72.61], sealed:[72.61,76.45],
  centuries:[76.25,79.50], world:[79.30,83.37], forgot:[83.17,85.92], school:[85.72,88.80], kitsune:[88.65,91.50], nobody:[91.30,94.85], until:[94.65,97.90], broke:[97.90,101.35],
  pouring:[101.15,104.13], halls:[103.93,107.10], notalone:[106.90,109.55], free:[109.47,112.17], strongest:[111.97,115.09], kindest:[114.89,117.92], burnedlike:[117.72,121.95], found:[121.90,127.01], title:[126.61,131.11]
};
function silRemapTime(t) {
  let best = null;
  for (const s of SHOTS) {
    const o = OLD_SHOT[s.id]; if (!o) continue;
    if (t >= o[0] - 0.001 && t < o[1] - 0.001) best = s;
  }
  if (!best) {
    if (t < 0) return t;
    best = SHOTS[SHOTS.length - 1];
  }
  const o = OLD_SHOT[best.id], od = Math.max(0.01, o[1] - o[0]);
  const u = (t - o[0]) / od;
  return best.T + u * best.d;
}
function shotAt(t) { let i = 0; while (i + 1 < SHOTS.length && SHOTS[i + 1].T <= t) i++; return i; }
function specsOf(i) { const s = SHOTS[i]; return s ? Object.values(s.L) : []; }

// ---------- static overlays: caption band + vignette, grain tile, caption text ----------
function makeOverlay(dpr) { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr);
  const g = x.createRadialGradient(W / 2, H * .45, H * .25, W / 2, H * .48, H * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.68)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  const b = x.createLinearGradient(0, H - 240, 0, H); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(.45, 'rgba(0,0,0,.55)'); b.addColorStop(1, 'rgba(0,0,0,.92)'); x.fillStyle = b; x.fillRect(0, H - 240, W, 240);
  const tp = x.createLinearGradient(0, 0, 0, 80); tp.addColorStop(0, 'rgba(0,0,0,.85)'); tp.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = tp; x.fillRect(0, 0, W, 80); return c; }
function makeGrain() { const c = document.createElement('canvas'); c.width = c.height = 192; const x = c.getContext('2d'), im = x.createImageData(192, 192), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = Math.random() * 13; } x.putImageData(im, 0, 0); return c; }
function wrapBalanced(ctx, text, maxW) { const words = text.split(' '); if (ctx.measureText(text).width <= maxW) return [text];
  let best = null; for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '); const wa = ctx.measureText(a).width, wb = ctx.measureText(b).width; if (wa > maxW || wb > maxW) continue; const score = Math.max(wa, wb) - (/[,.]$/.test(a) ? 40 : 0); if (!best || score < best[0]) best = [score, [a, b]]; }
  return best ? best[1] : [text]; }
const CAP_FONT = '19px Georgia, "Palatino Linotype", "Book Antiqua", Palatino, serif', CAP_TOP = H - 220;
function makeCaption(cap, dpr) { const c = document.createElement('canvas'); c.width = W * dpr; c.height = 220 * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(0, -CAP_TOP);
  const size = 19; x.font = CAP_FONT; x.textAlign = 'center'; try { x.letterSpacing = '0.4px'; } catch (e) {}
  const lines = wrapBalanced(x, cap.text, 330), lh = size * 1.45, by = H - 96 - (lines.length - 1) * lh, oy = by - size - 12;
  x.strokeStyle = 'rgba(234,223,196,.35)'; x.lineWidth = .7; x.beginPath(); x.moveTo(W / 2 - 46, oy); x.lineTo(W / 2 - 8, oy); x.moveTo(W / 2 + 8, oy); x.lineTo(W / 2 + 46, oy); x.stroke();
  x.fillStyle = cap.acc || 'rgba(255,190,110,.9)'; x.beginPath(); x.moveTo(W / 2, oy - 3); x.lineTo(W / 2 + 3, oy); x.lineTo(W / 2, oy + 3); x.lineTo(W / 2 - 3, oy); x.fill();
  x.shadowColor = 'rgba(0,0,0,.95)'; x.shadowBlur = 8; x.fillStyle = '#ffffff'; /* v6.7.44 (Ernest t6169u): crisp bright white captions */ lines.forEach((l, i) => x.fillText(l, W / 2, by + i * lh)); return c; }

// ---------- the player ----------
function Player(canvas, opts = {}) {
  const P = this; P.opts = opts; P.canvas = canvas; P.dpr = opts.dpr || Math.min(2, root.devicePixelRatio || 1); /* v6.7.40: crisp 2x Retina backing store (eliminates 2.25x 3x-DPR fill-rate tax on iPhones) */ canvas.width = W * P.dpr; canvas.height = H * P.dpr;
  P.ctx = canvas.getContext('2d', { alpha: false }); P.layers = Layers(P.dpr); P.R = new Ctx(P); P.grain = makeGrain();
  P.caps = TL.caps.map(c => Object.assign({}, c)); P.t = 0; P.stall = 0; P.frames = []; P.total = TL.total; P.quality = 1;
  // dynamic resolution: the layers stay at the base dpr; the output canvas steps down when frames run long (and back up when there is room)
  P.base = P.dpr;
  P.floor = P.base >= 2 ? 1.5 : Math.max(.75, +(P.base * .5).toFixed(2));
  P.levels = [1, .85, .75].map(k => Math.max(P.floor, +(P.base * k).toFixed(2))).filter((v, i, a) => a.indexOf(v) === i); P.lv = 0; P.ema = 16.7; P.lvT = 0; P.lvLog = [];
  P.slowT = 0; P.fastT = 0; P.adaptPrev = 0; P._domFx = !!opts.domFx; P._grainEl = opts.grainEl || null; P._capCanvas = (opts.domFx && opts.capCanvas) ? opts.capCanvas : null; P._capCtx = P._capCanvas ? P._capCanvas.getContext('2d') : null; P._capDpr = opts.capDpr || 2; P._grainK = -1;
  P.setRes(P.base);
}
Player.prototype.setRes = function (d) { const P = this; P.dpr = d; P.canvas.width = Math.round(W * d); P.canvas.height = Math.round(H * d); P.ctx = P.canvas.getContext('2d', { alpha: false });
  P.overlay = P._domFx ? null : makeOverlay(d); P.grainPat = P._domFx ? null : P.ctx.createPattern(P.grain, 'repeat'); P.caps.forEach(c => c.img = null); };
Player.prototype.adapt = function (ms, now) { const P = this; if (P.opts.fixedDpr) return;
  const dt = P.adaptPrev ? Math.min(250, now - P.adaptPrev) : 0; P.adaptPrev = now;
  P.ema += (Math.min(ms, 120) - P.ema) * .08;
  if (P.t < 3) { P.slowT = 0; return; } /* v6.7.37: ignore startup / decode spikes in the first 3 s */
  if (now - P.lvT < 700) return;
  if (P.ema > 20.5) { P.slowT += dt; P.fastT = 0; } else if (P.ema < 15) { P.fastT += dt; P.slowT = 0; } else { P.slowT = 0; P.fastT = 0; }
  let lv = P.lv;
  if (P.slowT >= 900 && lv < P.levels.length - 1) lv++; /* v6.7.40: step down smoothly within Retina floor (1.5x-2x) on sustained overrun */
  else if (P.fastT >= 1200 && lv > 0) lv--; /* recover quickly once frames are comfortable again */
  if (lv === P.lv) return;
  P.lv = lv; P.lvT = now; P.slowT = 0; P.fastT = 0; P.ema = 16.7; P.setRes(P.levels[lv]); setFXQ(P.levels[lv] < 1 ? .55 : 1); P.lvLog.push([+P.t.toFixed(1), P.levels[lv]]); };
Player.prototype.need = function (t) { const i = shotAt(t), s = SHOTS[i], out = specsOf(i); if (i && t - s.T < s.xf) out.push(...specsOf(i - 1)); return out; };
Player.prototype.prefetch = function (t) { const i = shotAt(t), want = [], keep = []; for (let k = i - 1; k <= i + 2; k++) { const sp = specsOf(k); if (k >= i) want.push(...sp); keep.push(...sp); } this.layers.keep(keep); this.layers.want(specsOf(i)); this.layers.want(want); };
Player.prototype.draw = function (t) {
  const P = this, c = P.ctx, R = P.R, d = P.dpr; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  const i = shotAt(t), s = SHOTS[i], lt = t - s.T, a = s.xf ? clamp(lt / s.xf, 0, 1) : 1;
  const under = a < 1 && i; if (under) { const q = SHOTS[i - 1], qt = t - q.T; R.begin(q, qt, 1, true); q.render(R, qt / q.d, qt, q.d); }
  R.begin(s, lt, s.xf ? ease(a) : 1, !under); s.render(R, clamp(lt / s.d, 0, 1.2), lt, s.d);
  if (s.cut === 'flash') { const f = Math.exp(-lt / (s.flashLen || .3) * 2.2); if (f > .01) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha = f; c.fillStyle = s.flash || '#fff'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; if (P.overlay) c.drawImage(P.overlay, 0, 0);
  // captions (cached per line)
  /* v6.7.44 (Ernest t6169u): with the v6.7.40 DOM vignette/caption-band + grain layers sitting ABOVE the canvas, captions painted on the
     canvas were darkened by the bottom band (up to 92% black). Draw them on their own layer above those DOM layers instead. */
  const cc = P._capCanvas, cd = cc ? (P._capDpr || 2) : d, cg = cc ? P._capCtx : c;
  if (cc) { cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalAlpha = 1; cg.clearRect(0, 0, cc.width, cc.height); }
  P.caps.forEach(cp => { if (t < cp.t0 - .05 || t > cp.t1 + .05) { if (cp.img && (t > cp.t1 + 2 || t < cp.t0 - 6)) cp.img = null; return; } const fa = Math.min(clamp((t - cp.t0) / .28, 0, 1), clamp((cp.t1 - t) / .32, 0, 1)); if (fa <= 0) return;
    if (P.running && P._lastVoiceCap !== cp) { P._lastVoiceCap = cp; try { var vTxt = cp.lines ? cp.lines.join(' ') : (cp.text || ''); if (root.CH1_VOICE && vTxt) root.CH1_VOICE.playLine('narrator', vTxt, { source: 'silintro/intro.js SHOTS' }); /* v6.7.32: live captions are TL.caps {text}, not SHOTS {lines} */ } catch (eV) {} }
    if (!cp.img || (cc && cp.imgDpr !== cd)) { cp.img = makeCaption(cp, cd); cp.imgDpr = cd; } cg.globalAlpha = ease(fa); cg.drawImage(cp.img, 0, CAP_TOP * cd + (1 - ease(fa)) * 3 * cd); cg.globalAlpha = 1; });
  if (P._grainEl && P.quality > 0) { const k = Math.floor(t * 12); if (k !== P._grainK) { P._grainK = k; P._grainEl.style.transform = 'translate3d(' + (-((hash(k, 1) * 192) | 0)) + 'px,' + (-((hash(k, 2) * 192) | 0)) + 'px,0)'; } }
  else if (P.grainPat && P.quality > 0 && P.dpr >= Math.min(1.5, P.base)) { c.save(); const k = Math.floor(t * 24); c.translate((hash(k, 1) * 192) | 0, (hash(k, 2) * 192) | 0); c.fillStyle = P.grainPat; c.fillRect(-192, -192, c.canvas.width + 192, c.canvas.height + 192); c.restore(); }
};
// live playback
Player.prototype.play = function (onEnd) {
  const P = this; P.running = true; P.onEnd = onEnd; let last = null; P.prefetch(0);
  if (P.opts.noAudio) P.audio = null; else { P.audio = (typeof IntroAudio !== 'undefined' && IntroAudio.warm) ? IntroAudio.warm() : null; if (P.audio) P.audio.unlock(); }
  const tick = (now) => { if (!P.running) return; P.raf = requestAnimationFrame(tick); if (root.FFF_HELD || document.hidden) { last = null; if (P.audio) P.audio._stall = 0; return; } /* true pause: the game's hold (app hidden, Menu) freezes the intro clock; the first frame after it adds no time */ const dt = last == null ? 0 : Math.min(.1, (now - last) / 1000); if (last != null) { P.frames.push(now - last); P.adapt(now - last, now); } last = now;
    if (P.wait) { if (!P.layers.ready(P.need(P.t))) { P.stall += dt; if (P.audio) P.audio.tick(P.t, true); return; } P.wait = false; }
    let nt = P.t + dt; if (!P.layers.ready(P.need(nt))) { P.stall += dt; P.wait = true; P.layers.want(P.need(nt)); if (P.t > 0) { if (P.audio) P.audio.tick(P.t, true); return; } }
    P.t = nt; P.prefetch(P.t); P.draw(P.t); if (P.audio) P.audio.tick(P.t, false);
    if (!P.holdTitle && P.t >= P.total) { P.running = false; cancelAnimationFrame(P.raf); P.onEnd && P.onEnd('end'); } };
  // wait for the first shots before the clock starts
  const start = () => { if (!P.running) return; if (P.layers.ready(P.need(0)) && P.layers.ready(specsOf(1))) { if (P.audio) P.audio.begin(P.t || 0); P.raf = requestAnimationFrame(tick); } else setTimeout(start, 30); };
  P.ctx.fillStyle = '#000'; P.ctx.fillRect(0, 0, P.canvas.width, P.canvas.height); start();
};
Player.prototype.seek = function (t) { this.t = clamp(t, 0, this.total); this._lastVoiceCap = null; try { if (root.CH1_VOICE) root.CH1_VOICE.stop('silintro:seek'); } catch (eV) {} this.prefetch(this.t); if (this.audio) this.audio.seek(this.t); };
Player.prototype.stop = function () { this.running = false; this._lastVoiceCap = null; try { if (root.CH1_VOICE) root.CH1_VOICE.stop('silintro:stop'); } catch (eV) {} cancelAnimationFrame(this.raf); if (this.audio) this.audio.stop(0.2); };
Player.prototype.destroy = function () { this.stop(); this.layers.destroy(); var au = this.audio; this.audio = null; /* CRASHFIX v1: free the intro's decoded music + sfx (~78 MB) once it fades */ if (au && IntroAudio._warm === au) { IntroAudio._warm = null; setTimeout(function () { au.buf = {}; au.raw = {}; }, 700); } };
// deterministic still (used for review video / contact sheet)
Player.prototype.renderAt = function (t) { const P = this; P.prefetch(t); P.layers.want(P.need(t));
  return new Promise(res => { const go = () => { if (P.layers.ready(P.need(t))) { try { P.draw(t); } catch (e) { console.error('[silintro] draw', t, e && e.stack || e); } res(t); } else setTimeout(go, 15); }; go(); }); };
Player.prototype.stats = function () { const f = this.frames.slice(5), n = f.length, sum = f.reduce((a, b) => a + b, 0), s = f.slice().sort((a, b) => a - b);
  return { frames: n, fps: n ? +(1000 * n / sum).toFixed(1) : 0, p50: n ? +s[n >> 1].toFixed(1) : 0, p95: n ? +s[Math.floor(n * .95)].toFixed(1) : 0, worst: n ? +s[n - 1].toFixed(1) : 0, over33: f.filter(x => x > 33.4).length, stallS: +this.stall.toFixed(2), built: this.layers.built, buildMs: Math.round(this.layers.buildMs), mode: this.layers.mode, res: this.lvLog.slice(-12), dprNow: this.dpr }; };

// ---------- public API: full-screen overlay, tap = jump to the title, Skip = leave ----------
function play(o = {}) {
  const host = o.parent || document.body, wrap = document.createElement('div'); wrap.className = 'fff-silintro'; wrap.setAttribute('role', 'dialog'); wrap.setAttribute('aria-label', 'Intro');
  wrap.style.cssText = 'position:fixed;inset:0;z-index:' + (o.z || 260) + ';background:#000;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none';
  const cv = document.createElement('canvas'); cv.style.cssText = 'display:block;max-width:100%;max-height:100%;aspect-ratio:390/844;height:100%;object-fit:contain';
  const sk = document.createElement('button'); sk.type = 'button'; sk.textContent = 'Skip \u25b8\u25b8'; sk.setAttribute('aria-label', 'Skip intro');
  sk.style.cssText = 'position:absolute;top:max(14px,env(safe-area-inset-top));right:14px;padding:9px 14px;border:1px solid rgba(234,223,196,.35);border-radius:18px;background:rgba(0,0,0,.45);color:#eadfc4;font:15px Georgia,serif;letter-spacing:.5px;opacity:.8;z-index:2';
  const stage = document.createElement('div'); stage.style.cssText = 'position:relative;overflow:hidden;flex:none';
  cv.style.cssText = 'display:block;width:100%;height:100%';
  const ov = document.createElement('div'); ov.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 32%,rgba(0,0,0,.68) 100%),linear-gradient(180deg,rgba(0,0,0,.85) 0%,rgba(0,0,0,0) 9.5%,rgba(0,0,0,0) 71.5%,rgba(0,0,0,.55) 84.3%,rgba(0,0,0,.92) 100%)';
  const gr = document.createElement('div'); gr.style.cssText = 'position:absolute;left:0;top:0;width:calc(100% + 192px);height:calc(100% + 192px);pointer-events:none;will-change:transform;background-repeat:repeat;background-image:url(' + makeGrain().toDataURL() + ')';
  stage.appendChild(cv); stage.appendChild(ov); stage.appendChild(gr);
  const capCv = document.createElement('canvas'); capCv.className = 'fff-silcap'; /* v6.7.44: caption layer above the DOM vignette + grain */
  const capDpr = Math.min(2, root.devicePixelRatio || 1); capCv.width = Math.round(W * capDpr); capCv.height = Math.round(H * capDpr);
  capCv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';
  stage.appendChild(capCv);
  const canSkip = o.allowSkip !== false;
  window.FFF_SILINTRO_STOP = () => finish('skip');
  wrap.appendChild(stage); if (canSkip) wrap.appendChild(sk); host.appendChild(wrap);
  const fit = () => { const r = Math.min(innerWidth / W, innerHeight / H); stage.style.width = (W * r) + 'px'; stage.style.height = (H * r) + 'px'; }; fit(); addEventListener('resize', fit);
  const P = new Player(cv, Object.assign({ domFx: true, grainEl: gr, capCanvas: capCv, capDpr: capDpr }, o)); let done = false;
  if (typeof IntroAudio !== 'undefined') { try { const a = IntroAudio.warm(); a.unlock(); } catch (e) {} }
  const finish = (why) => { if (done) return; done = true; if (P.audio) P.audio.stop(0.35); P.destroy(); removeEventListener('resize', fit); removeEventListener('keydown', key, true); /* FFF_TITLE2: the card lifts away (a slow reveal, no quick fade to the bright courtyard) */ wrap.style.boxShadow = '0 70px 70px 10px rgba(0,0,0,.85)'; wrap.style.transition = 'transform 1.3s cubic-bezier(.42,0,.58,1)'; wrap.style.transform = 'translateY(calc(-100% - 150px))'; setTimeout(() => wrap.remove(), 1340); o.onDone && o.onDone(why, P.stats()); };
  const toTitle = () => { if (!canSkip) return; if (P.t < TL.titleAt) { P.seek(TL.titleAt); } else finish('tap'); };
  wrap.addEventListener('pointerdown', e => { if (!canSkip || e.target === sk) return; e.preventDefault(); e.stopPropagation(); toTitle(); });
  sk.addEventListener('pointerdown', e => e.stopPropagation()); sk.addEventListener('click', e => { if (!canSkip) return; e.stopPropagation(); finish('skip'); });
  const key = e => { if (!canSkip) return; if (e.key === 'Escape') { e.preventDefault(); finish('skip'); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toTitle(); } }; addEventListener('keydown', key, true);
  P.holdTitle = !!o.holdTitle; P.play(() => finish('end'));
  return { player: P, skip: () => finish('skip'), toTitle, destroy: () => finish('destroy'), el: wrap };
}
root.FFFSilIntro = { play, Player, timeline: TL, version: 'silintro-v4', IntroAudio: typeof IntroAudio !== 'undefined' ? IntroAudio : undefined, _Ctx: Ctx };
})(typeof window !== 'undefined' ? window : self);
