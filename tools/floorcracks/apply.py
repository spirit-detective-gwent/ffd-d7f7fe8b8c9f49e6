#!/usr/bin/env python3
"""floor-cracks (Erik t1237u): apply to index.html. Usage: apply.py INDEX_HTML  (idempotent guard: refuses if already applied)."""
import sys, re
P = sys.argv[1]; s = open(P, encoding='utf-8').read(); FCR = open(__file__.replace('apply.py', 'fcr.js'), encoding='utf-8').read().rstrip('\n')
assert 'fcrEl(' not in s, 'already applied'
def sub(old, new, cnt=1):
    global s
    assert s.count(old) == cnt, (s.count(old), old[:90]); s = s.replace(old, new)
# ---- CSS: gym seams
a = s.index('.wprop.gkseam{height:7px'); b = s.index('.wprop.gkseam.dull{filter')
b2 = s.index('\n', b)
s = s[:a] + """/* floor-cracks (Erik t1237u): the seams are painted fractures now (tools/floorcracks), no straight bars. The halo is its own canvas (.fcg): opacity-only flare. */
#wimap .wprop.fcrk,#wimap .wprop.fcrk-g{filter:none;background:none;border-radius:0;transition:none;pointer-events:none}.fcrk canvas,.fcrk-g canvas{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}
.wprop.gkseam{pointer-events:none}.fcrk .fcg{opacity:.3;transition:opacity .35s;will-change:opacity}.fcrk.flare .fcg{opacity:1}.fcrk .fcg.pulse{animation:ccondp 2.6s ease-in-out infinite alternate}
.fcrk.dull{filter:grayscale(.9) brightness(.55) opacity(.7) !important}.fcrk.dull .fcg{display:none}.fcrk.dim .fcg{animation:none;opacity:.05}.fcrk.dim{filter:brightness(.7) saturate(.6) !important}
.wprop.gkseam.dull{filter:grayscale(.9) brightness(.55) opacity(.6) !important}""" + s[b2:]
# ---- CSS: cafeteria conduit
a = s.index('.wprop.ccond{background:linear-gradient'); b = s.index('@keyframes ccondp')
s = s[:a] + '.wprop.ccond{pointer-events:none}\n' + s[b:]
sub('.wprop.ccond.dim::after{animation:none;opacity:.05}.wprop.ccond.dim{filter', '.wprop.ccond.dim{filter')
sub('.wprop.ccond.dull{filter:grayscale(.9) brightness(.55) opacity(.7) !important}.wprop.ccond.dull::after{display:none}', '.wprop.ccond.dull{filter:grayscale(.9) brightness(.55) opacity(.7) !important}')
# ---- JS engine, before the Art & Music dressing
sub('/* ---- dressing: G.D. posters, wall speakers, the cracks, the reserved seat, the west door; the students on this Roll ---- */', FCR + '\n/* ---- dressing: G.D. posters, wall speakers, the cracks, the reserved seat, the west door; the students on this Roll ---- */')
# ---- Art & Music cracks
old = re.search(r"  \(D\.crack \|\| \[\]\)\.forEach\(function \(p\) \{.*?W\.artBeatEls\.push\(g\); \}\);\n", s, re.S).group(0)
new = """  (D.crack || []).forEach(function (p) { var ang = (p[3] || 0) * Math.PI / 180, cx = p[0] * s, cy = p[1] * s, L = Math.round(360 * p[2] * s * 1.45), a0 = [cx - Math.cos(ang) * L / 2, cy - Math.sin(ang) * L / 2], sp = { seed: 'art_' + k + p[0], w: 3.6 + 1.6 * Math.min(1, p[2]), amp: 8 + 6 * p[2], br: p[2] > 0.7 ? 5 : 3, bl: [30 * Math.max(0.8, p[2]), 78 * Math.max(0.8, p[2])], h: Math.round(150 * Math.max(0.75, p[2])), peak: 0.5, run: 46, pool: 26 * Math.max(0.8, p[2]) },
      a = fcrEl('wprop acrk fcrk', a0, ang, L, Object.assign({ mode: 'body' }, sp)), g = live ? fcrEl('wprop abg acg fcrk-g', a0, ang, L, Object.assign({ mode: 'glow' }, sp)) : null;
    a.style.zIndex = 40; layer.appendChild(a); W.ints.push({ el: a }); W.artDress.push(a); if (g) { g.style.zIndex = 41; layer.appendChild(g); W.ints.push({ el: g }); W.artDress.push(g); }
    if (!live) a.classList.add('dull'); if (g) W.artBeatEls.push(g); });
"""
s = s.replace(old, new)
# ---- Cafeteria conduit
a = s.index('function cafCondEl(R, q, cls) {'); b = s.index('\n', a)
s = s[:a] + """function cafCondEl(R, q, cls) { var cx = (q[0] + q[2]) / 2, a = lw(R, [cx, q[1]]), b = lw(R, [cx, q[3]]), L = Math.max(24, Math.hypot(b[0] - a[0], b[1] - a[1])), e = fcrEl('wprop ccond fcrk ' + (cls || ''), a, Math.atan2(b[1] - a[1], b[0] - a[0]), L, { seed: 'caf_' + q[0] + '_' + q[1], w: 3.8, amp: 7, br: 5, bl: [30, 70], h: 120, peak: 0.5, run: 40, pool: 22, pulse: 1 }); e.style.zIndex = 40; layer.appendChild(e); W.ints.push({ el: e }); (W.cafCond = W.cafCond || []).push(e); return e; }""" + s[b:]
# ---- Gym seams
a = s.index('function gkSeam(k) {'); b = s.index('  layer.appendChild(e); W.ints.push({ el: e }); }', a) + len('  layer.appendChild(e); W.ints.push({ el: e }); }')
s = s[:a] + """function gkSeam(k) { var q = GK_SEAM[k]; if (!q) return; var R = GYMG[k], a = lw(R, q[0]), b = lw(R, q[1]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), e;
  e = fcrEl('wprop gkseam fcrk ' + k + (SAVE.gouki ? ' dull' : ''), a, Math.atan2(dy, dx), L, { seed: 'gk_' + k, w: 4.4, amp: Math.min(13, 6 + L / 90), br: Math.max(3, Math.min(8, Math.round(L / 105))), bl: [34, 88], h: 118, peak: 0.7, run: 52, pool: 30 }); e.style.zIndex = 40;
  layer.appendChild(e); W.ints.push({ el: e }); }""" + s[b:]
# ---- Track: the crack glow (the baked S crack stays; real fractures run out of it)
a = s.index("  if (k === 'track') { var cg = raceP('track', [640, 380]), e = document.createElement('i'); e.className = 'wprop rcg';")
b = s.index("W.raceGlow = e;", a) + len("W.raceGlow = e;")
s = s[:a] + """  if (k === 'track') { var cg = raceP('track', [640, 380]), sp = { seed: 'race_track', w: 3.2, amp: 2.2, br: 3, bl: [34, 76], h: 150, peak: 0.5, run: 70, pool: 24, via: function (px, py) { return [[0, 0], [43, -15], [100, 22], [143, -9]].map(function (q) { return [px + q[0] * R.s, py + q[1] * R.s]; }); } },
      Lr = Math.round(143 * R.s), a0 = [cg[0] - 71 * R.s, cg[1] - 3 * R.s], e = fcrEl('wprop rcg fcrk-g', a0, 0, Lr, Object.assign({ mode: 'glow' }, sp)), e2 = fcrEl('wprop fcrk', a0, 0, Lr, Object.assign({ mode: 'body' }, sp)); e2.style.zIndex = 41; layer.appendChild(e2); W.ints.push({ el: e2 }); e.style.zIndex = 41; layer.appendChild(e); W.ints.push({ el: e }); W.raceGlow = e;""" + s[b:]
open(P, 'w', encoding='utf-8').write(s); print('applied')
