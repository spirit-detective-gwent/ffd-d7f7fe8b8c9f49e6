/* ---- floor-cracks (Erik t1237u): real fractures in place of the straight "seam" bars. ONE generator + painter shared by the Gym seams, the Art & Music
 * cracks, the Cafeteria conduit and the Track crack. Reference art: Gouki's Main Court crack (gy_arena) and Mizuno's Archive crack (dl_archive): ink #1c1622
 * edge, violet #6a32b0 / #a868d8, lavender core #b890ff, soft violet halo and pool. Each crack is painted ONCE when its room is entered (seeded by name, so it is
 * the same every visit) onto static canvases: no per-frame work, no new loops. The halo is its own canvas so the opacity-only flare / pulse stays as before.
 * fcrEl(cls, a, ang, L, o): the crack's first end sits at world point a, it runs L px along angle ang. o: seed, w (max half-width), amp (meander), br (branches),
 * bl [min,max] branch length, h (box height), pad, mode 'both' | 'body' | 'glow', peak (0..1, where the fracture is widest), run (hairline run-out past the ends), via (local points). */
function fcrRng(s) { var h = 2166136261 >>> 0, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return function () { h = (h + 0x6D2B79F5) >>> 0; var t = Math.imul(h ^ (h >>> 15), 1 | h); t = ((t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t) >>> 0; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function fcrZig(rnd, a, b, o) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, st = o.step || [9, 22], ph = rnd() * 6.283, wv = o.waves || (1.4 + rnd() * 2), pts = [[a[0], a[1]]], d = 0, t, env, off;
  for (;;) { d += st[0] + rnd() * (st[1] - st[0]); if (d > L - st[0] * 0.7) break; t = d / L; env = o.tip ? 1 - t * 0.6 : 0.3 + 0.7 * Math.sin(Math.PI * t);
    off = o.amp * env * (0.6 * Math.sin(t * wv * 6.283 + ph) + 0.55 * (rnd() * 2 - 1)); if (rnd() < 0.16) off += o.amp * env * (rnd() * 2 - 1) * 0.9;
    pts.push([a[0] + ux * d + nx * off, a[1] + uy * d + ny * off]); }
  pts.push([b[0], b[1]]); return pts; }
function fcrBuild(rnd, pts, wmax, tip, pk) { var n = pts.length, hw = [], Lp = [], Rp = [], i, t, a, b, dx, dy, d, nx, ny, h, tw, pe = pk && pk > 0.05 && pk < 0.95 ? Math.log(0.5) / Math.log(pk) : 1;
  for (i = 0; i < n; i++) { t = i / (n - 1); a = pts[Math.max(0, i - 1)]; b = pts[Math.min(n - 1, i + 1)]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = Math.hypot(dx, dy) || 1; nx = -dy / d; ny = dx / d;
    tw = tip ? Math.pow(1 - t, 0.8) : Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, pe))), 0.65); h = Math.max(i === 0 || i === n - 1 ? 0.04 : 0.45, wmax * tw * (0.55 + 0.9 * rnd())); hw.push(h);
    Lp.push([pts[i][0] + nx * h * (0.7 + 0.6 * rnd()), pts[i][1] + ny * h * (0.7 + 0.6 * rnd())]); Rp.push([pts[i][0] - nx * h * (0.7 + 0.6 * rnd()), pts[i][1] - ny * h * (0.7 + 0.6 * rnd())]); }
  return { p: pts, h: hw, L: Lp, R: Rp, w: wmax }; }
function fcrGen(o) { var rnd = fcrRng(o.seed), a = o.a, b = o.b, segs = [], pts = [], k, t, i, idx, base, tang, ang, side, len, per, sn, ex, ey, bp, br, sub, mid, ang2, len2, m, lim = o.lim, dir = o.dir || 0, cd = Math.cos(dir), sd = Math.sin(dir), nb = o.br | 0, bl = o.bl || [30, 80];
  if (o.via) { for (i = 0; i < o.via.length - 1; i++) { var z = fcrZig(rnd, o.via[i], o.via[i + 1], { amp: o.amp, step: o.step, waves: 1 }); pts = pts.concat(i ? z.slice(1) : z); } } else pts = fcrZig(rnd, a, b, { amp: o.amp, step: o.step, waves: o.waves });
  segs.push(fcrBuild(rnd, pts, o.w, 0, o.peak));
  function room(x, y, an, ln) { /* shorten a branch so it stays inside the box */ var px = x + Math.cos(an) * ln, py = y + Math.sin(an) * ln, c = o.W - 3, d = 3, f = 1;
    if (px < d) f = Math.min(f, (x - d) / Math.max(1, x - px)); if (px > c) f = Math.min(f, (c - x) / Math.max(1, px - x)); if (py < d) f = Math.min(f, (y - d) / Math.max(1, y - py)); if (py > o.H - d) f = Math.min(f, (o.H - d - y) / Math.max(1, py - y)); return ln * Math.max(0, f); }
  for (k = 0; k < nb; k++) { t = 0.1 + 0.8 * ((k + 0.25 + rnd() * 0.5) / nb); idx = Math.max(1, Math.min(pts.length - 2, Math.round(t * (pts.length - 1)))); base = pts[idx];
    tang = Math.atan2(pts[idx + 1][1] - pts[idx - 1][1], pts[idx + 1][0] - pts[idx - 1][0]); side = (k % 2 ? 1 : -1) * (rnd() < 0.2 ? -1 : 1); ang = tang + (rnd() < 0.3 ? Math.PI : 0) + side * (0.45 + rnd() * 0.75);
    len = room(base[0], base[1], ang, bl[0] + rnd() * (bl[1] - bl[0])); if (len < 16) continue;
    ex = base[0] + Math.cos(ang) * len; ey = base[1] + Math.sin(ang) * len; bp = fcrZig(rnd, base, [ex, ey], { amp: Math.max(1.5, o.amp * 0.4 * Math.min(1, len / 80)), step: [7, 15], tip: 1 }); br = fcrBuild(rnd, bp, o.w * (0.34 + 0.14 * rnd()), 1); br.br = 1; segs.push(br);
    if (rnd() < 0.5 && bp.length > 4) { m = Math.floor(bp.length * (0.4 + rnd() * 0.25)); mid = bp[m]; ang2 = ang + (rnd() < 0.5 ? 1 : -1) * (0.5 + rnd() * 0.5); len2 = room(mid[0], mid[1], ang2, len * (0.35 + rnd() * 0.2));
      if (len2 > 12) { sub = fcrZig(rnd, mid, [mid[0] + Math.cos(ang2) * len2, mid[1] + Math.sin(ang2) * len2], { amp: 1.6, step: [6, 11], tip: 1 }); sub = fcrBuild(rnd, sub, o.w * 0.17, 1); sub.br = 2; segs.push(sub); } } }
  if (o.run) [[pts[0], pts[1], -1], [pts[pts.length - 1], pts[pts.length - 2], 1]].forEach(function (q) { var j, an = Math.atan2(q[0][1] - q[1][1], q[0][0] - q[1][0]) + (rnd() * 0.5 - 0.25), ln = room(q[0][0], q[0][1], an, o.run * (0.6 + rnd() * 0.6)); if (ln < 14) return;
    var rp = fcrZig(rnd, q[0], [q[0][0] + Math.cos(an) * ln, q[0][1] + Math.sin(an) * ln], { amp: 2.2, step: [6, 12], tip: 1 }); rp = fcrBuild(rnd, rp, Math.max(1, o.w * 0.2), 1); rp.br = 2; segs.push(rp); });
  return { segs: segs, rnd: rnd }; }
function fcrPath(g, P, rev) { var n = P.length, i; g.moveTo(P[0][0], P[0][1]); for (i = 1; i < n; i++) g.lineTo(P[i][0], P[i][1]); }
function fcrInner(s, f, dy) { var n = s.p.length, A = [], B = [], i; for (i = 0; i < n; i++) { A.push([s.p[i][0] + (s.L[i][0] - s.p[i][0]) * f, s.p[i][1] + (s.L[i][1] - s.p[i][1]) * f + dy]); B.push([s.p[i][0] + (s.R[i][0] - s.p[i][0]) * f, s.p[i][1] + (s.R[i][1] - s.p[i][1]) * f + dy]); } return [A, B]; }
function fcrPoly(g, A, B) { var i; g.beginPath(); fcrPath(g, A); for (i = B.length - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); }
function fcrDrawBody(g, geo, o) { var rnd = geo.rnd;
  geo.segs.forEach(function (s) { var n = s.p.length, i, big = !s.br, vein = s.br === 2 || s.w < 2.6, A, B, ab;
    if (vein) { /* hairline veins like Mizuno's: thin violet with a faint ink edge, tapering */
      for (i = 0; i < n - 1; i++) { var wi = Math.max(0.6, s.h[i] * 1.5), t = i / (n - 1); g.lineCap = 'round'; g.beginPath(); g.moveTo(s.p[i][0], s.p[i][1]); g.lineTo(s.p[i + 1][0], s.p[i + 1][1]); g.strokeStyle = 'rgba(28,22,34,' + (0.55 * (1 - t * 0.5)).toFixed(2) + ')'; g.lineWidth = wi + 1.5; g.stroke();
        g.beginPath(); g.moveTo(s.p[i][0], s.p[i][1]); g.lineTo(s.p[i + 1][0], s.p[i + 1][1]); g.strokeStyle = t > 0.7 ? '#8a62c8' : '#a374e0'; g.lineWidth = Math.max(0.6, wi * 0.7); g.stroke(); } return; }
    /* 1. ink edge */ fcrPoly(g, s.L, s.R); g.fillStyle = '#1c1622'; g.fill(); g.lineJoin = 'miter'; g.miterLimit = 2.2; g.lineWidth = s.br ? 1.6 : 2.4; g.strokeStyle = '#1c1622'; g.stroke();
    /* 2. violet wall of the fracture */ ab = fcrInner(s, 0.72, 0); fcrPoly(g, ab[0], ab[1]); g.fillStyle = '#3a1c68'; g.fill();
    /* 3. the dark depth, dropped a hair toward the camera so one wall reads as shaded */ ab = fcrInner(s, 0.46, 0.7); fcrPoly(g, ab[0], ab[1]); g.fillStyle = '#0f0818'; g.fill();
    /* 4. the lit core: broken into pieces, widest where the fracture is deepest */
    g.lineCap = 'butt'; for (i = 0; i < n - 1; i++) { if (rnd() < 0.12 && i > 0 && i < n - 2) continue; g.beginPath(); g.moveTo(s.p[i][0], s.p[i][1]); g.lineTo(s.p[i + 1][0], s.p[i + 1][1]); g.strokeStyle = '#a868d8'; g.lineWidth = Math.max(0.8, s.h[i] * 0.62); g.stroke(); }
    g.lineCap = 'round'; for (i = 0; i < n - 1; i++) { if (s.h[i] < 1.7 || rnd() < 0.2) continue; g.beginPath(); g.moveTo(s.p[i][0], s.p[i][1]); g.lineTo(s.p[i + 1][0], s.p[i + 1][1]); g.strokeStyle = '#d9c2ff'; g.lineWidth = Math.max(0.7, s.h[i] * 0.24); g.stroke(); }
    /* 5. the lip of the upper edge catches the light; the lower edge is left in shadow */
    g.lineCap = 'round'; ['L', 'R'].forEach(function (sd) { var E = s[sd]; for (i = 0; i < n - 1; i++) { if (E[i][1] - s.p[i][1] > -0.3) continue; g.beginPath(); g.moveTo(E[i][0], E[i][1] - 0.9); g.lineTo(E[i + 1][0], E[i + 1][1] - 0.9); g.strokeStyle = 'rgba(255,236,255,.34)'; g.lineWidth = 0.9; g.stroke(); } });
    /* 6. broken edge: a few chips and dust specks beside the wider stretches */
    if (big) for (i = 1; i < n - 1; i++) { if (s.h[i] < 2 || rnd() > 0.42) continue; var sd2 = rnd() < 0.5 ? s.L[i] : s.R[i], dxx = sd2[0] - s.p[i][0], dyy = sd2[1] - s.p[i][1], dl = Math.hypot(dxx, dyy) || 1, off = 2 + rnd() * 5, cx = sd2[0] + dxx / dl * off, cy = sd2[1] + dyy / dl * off, sz = 1.1 + rnd() * 2.2, r0 = rnd() * 6.283;
      g.beginPath(); g.moveTo(cx + Math.cos(r0) * sz, cy + Math.sin(r0) * sz); g.lineTo(cx + Math.cos(r0 + 2.3) * sz * 0.8, cy + Math.sin(r0 + 2.3) * sz * 0.8); g.lineTo(cx + Math.cos(r0 + 4.1) * sz, cy + Math.sin(r0 + 4.1) * sz); g.closePath(); g.fillStyle = 'rgba(28,22,34,.78)'; g.fill();
      g.beginPath(); g.moveTo(cx + Math.cos(r0) * sz, cy + Math.sin(r0) * sz - 0.6); g.lineTo(cx + Math.cos(r0 + 2.3) * sz * 0.8, cy + Math.sin(r0 + 2.3) * sz * 0.8 - 0.6); g.strokeStyle = 'rgba(255,236,255,.28)'; g.lineWidth = 0.7; g.stroke(); } }); }
function fcrDrawGlow(g, geo, o) { var best = null; g.lineCap = 'round'; g.lineJoin = 'round'; var k = o.dpr || 1;
  geo.segs.forEach(function (s) { var n = s.p.length, i; if (s.br === 2) return; g.save(); g.shadowColor = 'rgba(168,104,216,.95)'; g.shadowBlur = (s.br ? 8 : 16) * k; g.beginPath(); fcrPath(g, s.p); g.strokeStyle = 'rgba(168,104,216,.5)'; g.lineWidth = s.br ? Math.max(1.2, s.w * 1.2) : s.w * 1.1 + 2; g.stroke(); g.restore();
    if (!s.br) for (i = 0; i < n; i++) if (!best || s.h[i] > best.h) best = { h: s.h[i], x: s.p[i][0], y: s.p[i][1] }; });
  if (best && o.pool !== 0) { var rx = o.pool || 30, ry = rx * 0.42, gr; g.save(); g.translate(best.x, best.y); g.scale(1, ry / rx); gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(196,128,200,.42)'); gr.addColorStop(0.65, 'rgba(176,112,208,.26)'); gr.addColorStop(1, 'rgba(168,104,216,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 6.283); g.fill(); g.restore(); } }
function fcrCv(W, H, dpr) { var c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none'; var g = c.getContext('2d'); g.scale(dpr, dpr); return [c, g]; }
function fcrEl(cls, a, ang, L, o) { var pad = Math.round(o.pad == null ? 34 : o.pad), H = Math.round(o.h || 96), W = Math.ceil(L + pad * 2), e = document.createElement('i'), mode = o.mode || 'both', dpr = Math.min(2, window.devicePixelRatio || 1), geo, c;
  if (W * H * dpr * dpr > 3e6) dpr = Math.max(1, Math.sqrt(3e6 / (W * H)));
  e.className = cls; e.style.left = (a[0] - pad) + 'px'; e.style.top = (a[1] - H / 2) + 'px'; e.style.width = W + 'px'; e.style.height = H + 'px'; e.style.transformOrigin = pad + 'px ' + (H / 2) + 'px'; e.style.transform = 'rotate(' + ang.toFixed(4) + 'rad)';
  geo = fcrGen({ seed: o.seed, a: [pad, H / 2], b: [pad + L, H / 2], via: o.via ? o.via(pad, H / 2) : null, dir: 0, W: W, H: H, lim: H / 2 - 4, w: o.w || 4, amp: o.amp || 8, step: o.step || [9, 22], waves: o.waves, br: o.br == null ? 4 : o.br, bl: o.bl || [30, 80], peak: o.peak || 0.5, run: o.run == null ? 40 : o.run });
  if (mode !== 'glow') { c = fcrCv(W, H, dpr); fcrDrawBody(c[1], geo, o); c[0].className = 'fcb'; e.appendChild(c[0]); }
  if (mode !== 'body') { c = fcrCv(W, H, dpr); fcrDrawGlow(c[1], geo, { dpr: dpr, pool: o.pool }); c[0].className = mode === 'both' ? 'fcg' + (o.pulse ? ' pulse' : '') : 'fcgo'; e.appendChild(c[0]); }
  return e; }
