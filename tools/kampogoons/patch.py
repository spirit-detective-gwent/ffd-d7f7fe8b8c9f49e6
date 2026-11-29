#!/usr/bin/env python3
"""Apply v6568-kampogoons patches to index.html. Idempotent."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
IDX = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'index.html')


def must_swap(src, old, new, name):
    n = src.count(old)
    if n == 1:
        return src.replace(old, new, 1), True
    if n == 0 and new.strip() and new in src:
        print('  already applied:', name)
        return src, False
    raise SystemExit(f'FAIL {name}: count={n}')


def main():
    src = IDX.read_text(encoding='utf-8')
    applied = []

    # 1. Punch the herbalist block + frontage out of Gōda's map paint.
    old = 'var C2L_HOLE = [[800, 1980, 1280, 2820], [910, 2588, 4920, 2776]];'
    new = 'var C2L_HOLE = [[140, 1980, 800, 2760], [800, 1980, 1280, 2820], [910, 2588, 4920, 2776]]; /* v6568-kampogoons: herbalist block + frontage (clinic 380,2640); gym + east lane already punched */'
    src, ok = must_swap(src, old, new, 'C2L_HOLE')
    if ok:
        applied.append('C2L_HOLE')

    # 2. Drop Kampo lot from Hustler quarter; shrink Bath Row to east of the shop.
    old = "H: [[140, 2760, 700, 3300], /* c2x: Machi Motors (Hustler shop) */ [140, 1580, 1640, 1980], [140, 1980, 600, 2600], [1220, 1980, 1640, 2600], [140, 2600, 880, 2760]],"
    new = "H: [[140, 2760, 700, 3300], /* c2x: Machi Motors (Hustler shop) */ [140, 1580, 1640, 1980], [1220, 1980, 1640, 2600], [600, 2600, 880, 2760]], /* v6568-kampogoons: Kampo shop [140,1980,600,2600] + frontage are neutral */"
    src, ok = must_swap(src, old, new, 'Q.H')
    if ok:
        applied.append('Q.H')

    # 3. Shrink the H4 director area to match.
    old = "H4: { x0: 140, y0: 2600, x1: 880, y1: 2760, g: 'H', name: 'Bath Row' },"
    new = "H4: { x0: 600, y0: 2600, x1: 880, y1: 2760, g: 'H', name: 'Bath Row (east of Kampo)' },"
    src, ok = must_swap(src, old, new, 'AREAS.H4')
    if ok:
        applied.append('AREAS.H4')

    # 4. Neutral shop frontage exclusion (building was already EX_RECT 'herbalist').
    if "['herb_front', 140, 2600, 600, 2760]" in src:
        print('  already applied: EX_RECT.herb_front')
    else:
        old = "    ['herbalist', 140, 1980, 600, 2600], /* v6.5.60: the herbalist moved into the old yakitori building; Fox Mart keeps the old slot quiet too */"
        new = "    ['herbalist', 140, 1980, 600, 2600], /* v6.5.60: the herbalist moved into the old yakitori building; Fox Mart keeps the old slot quiet too */\n    ['herb_front', 140, 2600, 600, 2760], /* v6568-kampogoons: Kampo frontage is a neutral shop block, no gang scenes */"
        src, ok = must_swap(src, old, new, 'EX_RECT.herb_front')
        if ok:
            applied.append('EX_RECT.herb_front')

    # 5. Remove leftover Kitsune-no-Yu / Kampo-frontage H4 scenes.
    old = """    { id: 'H4W1', sec: 'H4', kind: 'wall', g: 'H', act: 'smoke', x: 205, y: 2628, n: 2, name: 'Kitsune-no-Yu wall (west)' },
    { id: 'H4W2', sec: 'H4', kind: 'wall', g: 'H', act: 'dice', x: 422, y: 2742, n: 3, name: 'Machi Motors fence' },
    { id: 'H4K1', sec: 'H4', kind: 'harass', g: 'H', act: 'door', x: 482, y: 2628, n: 2, side: 1, civ: 'npc_clerk', real: 1, name: 'Kitsune-no-Yu noren (east)', ctx: 'Bath tax. Pay up.', thanks: 'I\\u2026 thanks.' },
    { id: 'H4K2', sec: 'H4', kind: 'harass', g: 'H', act: 'door', x: 288, y: 2628, n: 2, side: -1, civ: 'npc_ramen', real: 1, name: 'Kitsune-no-Yu noren (west)', ctx: "Continue fee. You heard me.", thanks: '\\u2026Thank you.' },"""
    new = "    /* v6568-kampogoons: H4W1/H4W2/H4K1/H4K2 were leftover Kitsune-no-Yu / Kampo-frontage scenes; the shop block is neutral. */"
    src, ok = must_swap(src, old, new, 'EVENTS.H4')
    if ok:
        applied.append('EVENTS.H4')

    # 6. playerHolds + spotOk gate in FFF_C2TURF.
    old = """  /* event definition checks */
  function spotOk(E, x, y) {
    if (!E) return true;
    x = x == null ? E.x : x; y = y == null ? E.y : y;
    if (E.kind === 'scrap') { var k = pairBorder(E.a, E.b); return !!k && inList(x, y, B[k].r); }
    return inQ(E.g, x, y);
  }"""
    new = """  /* v6568-kampogoons: streets the player's crew has taken, and rival districts
     that have stood down, are no longer that gang's to loiter in. */
  var GANG_LEAD = { H: 'goda', P: 'nails', R: 'masa', S: 'jin' };
  var LEAD_FAC = { goda: 'sento', nails: 'arcade', jin: 'game', masa: 'depot' };
  function qsWonAt(x, y) {
    try {
      var QS = root.FFF_QS, z, i;
      if (QS && QS.ZONES) {
        for (i = 0; i < QS.ZONES.length; i++) {
          z = QS.ZONES[i];
          if (z && z.r && typeof z.won === 'function' && z.won() && inR(x, y, z.r)) return z;
        }
      }
    } catch (eW) {}
    return null;
  }
  function leadDown(g) {
    var id = GANG_LEAD[g]; if (!id) return false;
    try { if (root.FFF_C2LMAP && typeof FFF_C2LMAP.down === 'function') return !!FFF_C2LMAP.down(id); } catch (eD) {}
    try {
      var st = typeof c2S === 'function' ? c2S() : null, e = st && st.e, fac = LEAD_FAC[id], code;
      if (!e || !fac) return false;
      code = (typeof C2S_FAC === 'object' && C2S_FAC[fac]) || fac;
      if (e['down_' + code]) return true;
      if (e['seal_' + fac] && !(e.run_fac && e.run_fac === code)) return true;
    } catch (e2) {}
    return false;
  }
  function playerHolds(x, y, g) {
    if (qsWonAt(x, y)) return true;
    if (g) return leadDown(g);
    var q = quarterAt(x, y);
    if (q && Q[q]) return leadDown(q);
    return false;
  }
  /* event definition checks */
  function spotOk(E, x, y) {
    if (!E) return true;
    x = x == null ? E.x : x; y = y == null ? E.y : y;
    if (playerHolds(x, y, E.g)) return false;
    if (E.kind === 'scrap') { var k = pairBorder(E.a, E.b); return !!k && inList(x, y, B[k].r); }
    return inQ(E.g, x, y);
  }"""
    src, ok = must_swap(src, old, new, 'TURF.playerHolds')
    if ok:
        applied.append('TURF.playerHolds')

    old = '  root.FFF_C2TURF = { Q: Q, B: B, LET: LET, NAME: NAME, inQ: inQ, inTurf: inTurf, borderAt: borderAt, quarterAt: quarterAt,\n    pairBorder: pairBorder, spotOk: spotOk, menOk: menOk, ryoOk: ryoOk };'
    new = '  root.FFF_C2TURF = { Q: Q, B: B, LET: LET, NAME: NAME, GANG_LEAD: GANG_LEAD, inQ: inQ, inTurf: inTurf, borderAt: borderAt, quarterAt: quarterAt,\n    pairBorder: pairBorder, spotOk: spotOk, menOk: menOk, ryoOk: ryoOk, qsWonAt: qsWonAt, leadDown: leadDown, playerHolds: playerHolds };'
    src, ok = must_swap(src, old, new, 'TURF.export')
    if ok:
        applied.append('TURF.export')

    # 7. Despawn live C2EV scenes on taken / excluded ground.
    old = """      pinMen(L);
      var dd = Math.hypot(r.x - L.def.x, r.y - L.def.y);
      /* Same 760 px max as 13m / t_c2v2 (in at 690-740, out at 800). */
      if (st().auto !== 0 && (root.FFF_C2X_AWAY ? root.FFF_C2X_AWAY(L) : dd > DESPAWN_R)) { dropLive(L, 'away'); continue; }"""
    new = """      pinMen(L);
      var dd = Math.hypot(r.x - L.def.x, r.y - L.def.y);
      if (root.FFF_C2TURF && FFF_C2TURF.playerHolds && FFF_C2TURF.playerHolds(L.def.x, L.def.y, L.def.g)) { dropLive(L, 'taken'); continue; }
      if (exclusionAt(L.def.x, L.def.y)) { dropLive(L, 'exclusion'); continue; }
      /* Same 760 px max as 13m / t_c2v2 (in at 690-740, out at 800). */
      if (st().auto !== 0 && (root.FFF_C2X_AWAY ? root.FFF_C2X_AWAY(L) : dd > DESPAWN_R)) { dropLive(L, 'away'); continue; }"""
    src, ok = must_swap(src, old, new, 'C2EV.tick.taken')
    if ok:
        applied.append('C2EV.tick.taken')

    # 8. FFF_QS: crewpose wall posts + held-turf fill + sweep even when !act().
    old = " *  - every corner that is won gets two Punks posted there for good."
    new = " *  - every corner that is won gets two Punks posted there for good, against a wall or storefront, in a natural idle (lean, squat, phone, sit) — not mid-road, not a facing pair. v6568-kampogoons: the same posts fill any street the player's crew has taken; old-gang C2EV scenes do not stay there."
    src, ok = must_swap(src, old, new, 'QS.header')
    if ok:
        applied.append('QS.header')

    old = """  /* the quest streets: rect (town px), the quest that plays there, "won" test, and the two Punks posted after it */
  var ZONES = [
    { id: 'udon', n: 'Kitsune Udon corner', r: [700, 3250, 1220, 3420], won: function () { return !!E().n13corner; }, posts: null /* the 13u lookout corner keeps its own pair */ },
    { id: 'waga', n: 'Wagashi Row', r: [2380, 3080, 3000, 3300], won: function () { var n = E().nq; return !!(n && n.won && n.won.x3); }, posts: [[2640, 3190], [2700, 3192]] },
    { id: 'west', n: 'West side street', r: [1640, 1980, 1940, 2600], won: q9('cq2_nq_west'), posts: [[1735, 2225], [1840, 2232]] },
    { id: 'hotel', n: 'Hotel Row', r: [1600, 740, 2160, 1010], won: q9('cq2_nq_cold'), posts: [[1690, 965], [1985, 965]] },
    { id: 'wall', n: 'The west wall', r: [140, 850, 700, 1500], won: q9('cq2_nq_paint'), posts: [[255, 1130], [255, 1290]] },
    { id: 'door', n: 'Kitsune-no-Yu door', r: [200, 860, 470, 1010], won: q9('cq2_nq_door'), posts: [[275, 955], [395, 955]] }
  ];"""
    new = """  /* the quest streets: rect (town px), the quest that plays there, "won" test, and the Punks posted after it (against walls, with a natural idle pose) */
  var ZONES = [
    { id: 'udon', n: 'Kitsune Udon corner', r: [700, 3250, 1220, 3420], won: function () { return !!E().n13corner; }, posts: null /* the 13u lookout corner keeps its own pair */ },
    { id: 'waga', n: 'Wagashi Row', r: [2380, 3080, 3000, 3300], won: function () { var n = E().nq; return !!(n && n.won && n.won.x3); }, posts: [{ x: 2666, y: 3168, fa: Math.PI, pose: 'lean', wall: 'E' }, { x: 2654, y: 3224, fa: Math.PI, pose: 'sit', wall: 'E' }] },
    { id: 'west', n: 'West side street', r: [1640, 1980, 1940, 2600], won: q9('cq2_nq_west'), posts: [{ x: 1678, y: 2236, fa: 0, pose: 'lean', wall: 'W' }, { x: 1688, y: 2292, fa: Math.PI / 2, pose: 'squat', wall: 'W' }] },
    { id: 'hotel', n: 'Hotel Row', r: [1600, 740, 2160, 1010], won: q9('cq2_nq_cold'), posts: [{ x: 1696, y: 866, fa: 0, pose: 'lean', wall: 'N' }, { x: 1756, y: 878, fa: Math.PI, pose: 'phone', wall: 'N' }] },
    { id: 'wall', n: 'The west wall', r: [140, 850, 700, 1500], won: q9('cq2_nq_paint'), posts: [{ x: 186, y: 1088, fa: 0, pose: 'lean', wall: 'W' }, { x: 208, y: 1264, fa: Math.PI / 2, pose: 'squat', wall: 'W' }] },
    { id: 'door', n: 'Kitsune-no-Yu door', r: [200, 860, 470, 1010], won: q9('cq2_nq_door'), posts: [{ x: 436, y: 866, fa: Math.PI, pose: 'lean', wall: 'N' }, { x: 468, y: 886, fa: Math.PI / 2, pose: 'phone', wall: 'N' }] }
  ];"""
    src, ok = must_swap(src, old, new, 'QS.ZONES')
    if ok:
        applied.append('QS.ZONES')

    old = """  function exSync() {
    var C = root.FFF_C2EV; if (!C || !C.EX_RECT) return; var a = C.EX_RECT, o = act();
    ZONES.forEach(function (z) { var nm = 'qs_' + z.id, i = -1; for (var j = 0; j < a.length; j++) if (a[j][0] === nm) i = j; if (o && i < 0) a.push([nm].concat(z.r)); else if (!o && i >= 0) a.splice(i, 1); });
  }
  function alive(s) { return s && s.el && s.el.parentNode && !s.gone; }
  function posts() {
    if (!inTown() || typeof c2Npc !== 'function') return;
    ZONES.forEach(function (z) {
      if (!z.posts || !z.won()) return; var L = QS.NP[z.id] || (QS.NP[z.id] = []);
      z.posts.forEach(function (p, i) { if (alive(L[i])) return; var s = c2Npc('c2_punk', p[0], p[1], i ? Math.PI : 0); if (s && s.el) { s.el.classList.add('qsfr'); s.qsfr = z.id; L[i] = s; try { waddle(s, 0, i ? Math.PI : 0); } catch (e) {} } }); });
  }"""
    new = r"""  function exSync() {
    var C = root.FFF_C2EV; if (!C || !C.EX_RECT) return; var a = C.EX_RECT, o = act();
    ZONES.forEach(function (z) {
      var nm = 'qs_' + z.id, i = -1, want;
      for (var j = 0; j < a.length; j++) if (a[j][0] === nm) i = j;
      want = o || !!(z.won && z.won());
      if (want && i < 0) a.push([nm].concat(z.r));
      else if (!want && i >= 0) a.splice(i, 1);
    });
  }
  function alive(s) { return s && s.el && s.el.parentNode && !s.gone; }

  /* v6.5.67 (t781u) / v6568-kampogoons: taken-turf posts sit against walls with a natural idle.
     Reuse the idle and kn sheets. Lean is a slight rotate around the feet via the
     existing place() s.sq hook; squat / sit use the kn sheet; phone is the idle plus
     a tiny in-engine handset. Glance rides this IIFE's 1 Hz sweep; no new rAF,
     interval, or baked sheets. qsfr stays set so roamers leave them alone. */
  function postXY(p) { return p && p.x != null ? [p.x, p.y] : [p[0], p[1]]; }
  function postFa(p, i) { return p && p.fa != null ? p.fa : (i ? Math.PI : 0); }
  function postPose(p) { return (p && p.pose) || 'stand'; }
  function poseRow(s, fa) { try { return typeof bwDir === 'function' ? bwDir(s, fa) : 0; } catch (eR) { return 0; } }
  function leanXf(wall, fa) {
    var d = 11;
    if (wall === 'W') return 'rotate(' + d + 'deg)';
    if (wall === 'E') return 'rotate(' + (-d) + 'deg)';
    if (wall === 'N') return 'rotate(' + (fa > 1.2 && fa < 4.5 ? -d : d) + 'deg)';
    if (wall === 'S') return 'rotate(' + (fa > 1.2 && fa < 4.5 ? d : -d) + 'deg)';
    return 'rotate(' + d + 'deg)';
  }
  function phoneOn(s, on, row) {
    if (!s || !s.el) return;
    var el = s.el.querySelector('.qsph');
    if (!on) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('i'); el.className = 'qsph'; el.setAttribute('aria-hidden', 'true'); s.el.appendChild(el); }
    if (row != null) s.el.setAttribute('data-dir', String(row));
  }
  function dressPost(s, p, i, z, faOver) {
    if (!s || !s.el) return;
    var xy = postXY(p), fa = faOver != null ? faOver : postFa(p, i), pose = postPose(p), row = poseRow(s, fa);
    s.x = xy[0]; s.y = xy[1]; s.qsFa0 = postFa(p, i); s.qsPose = pose; s.qsfr = (z && z.id) || s.qsfr;
    s.el.classList.add('qsfr');
    s.el.style.transformOrigin = '50% 90%';
    s.sq = (pose === 'lean' && p && p.wall) ? leanXf(p.wall, fa) : (pose === 'sit' ? 'translateY(10px) scale(1.02,.9)' : (pose === 'squat' ? 'scale(1.05,.9)' : ''));
    phoneOn(s, pose === 'phone', row);
    try { if (typeof place === 'function') place(s, 0); } catch (eP) {}
    var sh = (pose === 'squat' || pose === 'sit' || pose === 'kn') ? 'c2_punk_kn' : 'c2_punk_idle';
    try {
      if (typeof celLoop === 'function' && (IMG[sh] || (s.ykv && IMG[sh.replace(/^c2_punk_/, s.ykv + '_')]))) {
        celLoop(s, sh, row, { ms: pose === 'phone' ? 280 : 300 });
        if (s.el) s.el.setAttribute('data-dir', String(row));
        return;
      }
    } catch (eC) {}
    try { if (typeof waddle === 'function') waddle(s, 0, fa); } catch (eW) {}
  }
  function postsOf(id) {
    var z = null; ZONES.forEach(function (q) { if (q.id === id) z = q; });
    if (z && z.posts) return z;
    if (QS.HOLD && QS.HOLD[id]) return { id: id, posts: QS.HOLD[id] };
    return z;
  }
  function postIdle() {
    var t = now();
    Object.keys(QS.NP || {}).forEach(function (id) {
      var z = postsOf(id);
      (QS.NP[id] || []).forEach(function (s, i) {
        if (!alive(s) || !z || !z.posts || !z.posts[i]) return;
        var p = z.posts[i], iv = s.qsIv;
        if (!iv) { s.qsIv = { next: t + 1800 + ((i * 900 + id.length * 200) % 3200), on: 0 }; return; }
        if (!iv.on && t >= iv.next) { iv.on = 1; iv.until = t + 1000; dressPost(s, p, i, z, postFa(p, i) + (i % 2 ? -0.55 : 0.55)); }
        else if (iv.on && t >= iv.until) { iv.on = 0; iv.next = t + 2800 + ((i * 1100) % 2400); dressPost(s, p, i, z); }
      });
    });
  }
  function posts() {
    if (!inTown() || typeof c2Npc !== 'function') return;
    ZONES.forEach(function (z) {
      if (!z.posts || !z.won()) return; var L = QS.NP[z.id] || (QS.NP[z.id] = []);
      z.posts.forEach(function (p, i) {
        var xy = postXY(p), fa = postFa(p, i);
        if (!alive(L[i])) {
          var s = c2Npc('c2_punk', xy[0], xy[1], fa);
          if (s && s.el) { s.el.classList.add('qsfr'); s.qsfr = z.id; L[i] = s; }
        }
        if (alive(L[i])) dressPost(L[i], p, i, z);
      });
    });
  }
  function wallOfEvent(e) {
    if (e.y >= 1580 && e.y <= 1680) return 'N';
    if (e.y >= 1900 && e.y <= 2000) return 'S';
    if (e.y >= 2580 && e.y <= 2780) return 'N';
    return 'S';
  }
  function autoHoldPosts() {
    if (!inTown() || typeof c2Npc !== 'function') return;
    QS.HOLD = QS.HOLD || {};
    var EV = (root.FFF_C2EV && FFF_C2EV.EVENTS) || [];
    var by = {}, want = {}, poses = ['lean', 'squat', 'phone', 'sit'];
    EV.forEach(function (e) {
      if (!e || e.kind !== 'wall' || !e.g) return;
      if (!(root.FFF_C2TURF && FFF_C2TURF.leadDown && FFF_C2TURF.leadDown(e.g))) return;
      if (root.FFF_C2EV.exclusionAt && FFF_C2EV.exclusionAt(e.x, e.y)) return;
      if (zoneAt(e.x, e.y)) return;
      (by[e.sec] || (by[e.sec] = [])).push(e);
    });
    Object.keys(by).forEach(function (sec) {
      var id = 'hold_' + sec; want[id] = 1;
      var L = QS.NP[id] || (QS.NP[id] = []);
      var evs = by[sec].slice(0, 2);
      var defs = evs.map(function (e, i) { return { x: e.x, y: e.y, fa: 0, pose: poses[i % poses.length], wall: wallOfEvent(e) }; });
      QS.HOLD[id] = defs;
      defs.forEach(function (p, i) {
        var xy = postXY(p), fa = postFa(p, i);
        if (!alive(L[i])) {
          var s = c2Npc('c2_punk', xy[0], xy[1], fa);
          if (s && s.el) { s.el.classList.add('qsfr'); s.qsfr = id; L[i] = s; }
        }
        if (alive(L[i])) dressPost(L[i], p, i, { id: id, posts: defs });
      });
      for (var k = defs.length; k < L.length; k++) {
        if (alive(L[k])) { try { L[k].el.remove(); } catch (eR) {} L[k].gone = 1; }
      }
      L.length = defs.length;
    });
    Object.keys(QS.NP || {}).forEach(function (id) {
      if (id.indexOf('hold_') !== 0 || want[id]) return;
      (QS.NP[id] || []).forEach(function (s) { if (alive(s)) { try { s.el.remove(); } catch (eC) {} s.gone = 1; } });
      delete QS.NP[id];
      if (QS.HOLD) delete QS.HOLD[id];
    });
  }
  function purgeHeld() {
    var d = W.dgF || [], keep = [], n = 0, T = root.FFF_C2TURF;
    d.forEach(function (f) {
      var hit = f && f.c2 && f.s && !f.gone && !f.qsHold && !f.nq && !f.s2 && !f.n13 && !f.g39ally && !f.s.qsfr && !KEEP.test(f.id || '') && !QCREW.test(f.crew || '');
      var where = hit && ((act() && zoneAt(f.s.x, f.s.y)) || (T && T.playerHolds && T.playerHolds(f.s.x, f.s.y, T.LET && T.LET[f.id])));
      if (where) { try { if (f.s.el) f.s.el.remove(); } catch (e) {} f.gone = 1; n++; } else keep.push(f);
    });
    if (n) { W.dgF = keep; ev('world:qs:purge:' + n); }
  }"""
    src, ok = must_swap(src, old, new, 'QS.posts.crewpose')
    if ok:
        applied.append('QS.posts.crewpose')

    # purge() still exists later; hook sweep and also call purgeHeld from sweep.
    # The original purge stays for the act() path (quest-street roamers + C2CREW + clash).
    # We extend sweep.
    old = '  function sweep() { if (!on() || !inTown()) return; try { exSync(); if (!act()) return; purge(); posts(); slam(); hint(); if (now() - (QS.rt || 0) > 3000) { QS.rt = now(); repair(); } } catch (e) { ev(\'world:qs:err:sweep:\' + (e && e.message)); } }\n  QS.sweep = sweep;'
    new = "  function sweep() { if (!on() || !inTown()) return; try { exSync(); purgeHeld(); posts(); autoHoldPosts(); postIdle(); if (!act()) return; purge(); slam(); hint(); if (now() - (QS.rt || 0) > 3000) { QS.rt = now(); repair(); } } catch (e) { ev('world:qs:err:sweep:' + (e && e.message)); } }\n  QS.sweep = sweep; QS.postXY = postXY; QS.postFa = postFa; QS.postPose = postPose; QS.dressPost = dressPost; QS.postIdle = postIdle; QS.autoHoldPosts = autoHoldPosts;"
    src, ok = must_swap(src, old, new, 'QS.sweep')
    if ok:
        applied.append('QS.sweep')

    old = """    '#qschip b{color:#fff;margin-right:4px}.qscnt{margin:.3em 0;color:#a8381c;font-weight:600}.qscnt b{color:#7a1f0c;margin-right:.25em}';
    document.head.appendChild(st); } catch (eS) {}"""
    new = """    '#qschip b{color:#fff;margin-right:4px}.qscnt{margin:.3em 0;color:#a8381c;font-weight:600}.qscnt b{color:#7a1f0c;margin-right:.25em}' +
    '.wsp.qsfr .qsph{position:absolute;left:66%;top:46%;width:7px;height:12px;margin:0;background:#1a1a22;border:1.5px solid #0a0a10;border-radius:2px;pointer-events:none;z-index:3;box-shadow:0 1px 0 rgba(255,255,255,.15) inset}' +
    '.wsp.qsfr .qsph:after{content:"";position:absolute;left:1px;top:1px;right:1px;height:40%;background:rgba(160,200,230,.55);border-radius:1px}' +
    '.wsp.qsfr[data-dir="2"] .qsph{left:18%;top:47%}' +
    '.wsp.qsfr[data-dir="1"] .qsph{left:70%;top:47%}' +
    '.wsp.qsfr[data-dir="3"] .qsph{left:30%;top:47%}';
    document.head.appendChild(st); } catch (eS) {}"""
    src, ok = must_swap(src, old, new, 'QS.css.phone')
    if ok:
        applied.append('QS.css.phone')


    # 20. v6568-kampogoons signage: cover the baked YU plaque, hang 薬 noren + kanban,
    # hide Yu leftovers on the herbalist, send YU neon to the station bathhouse.
    old = "function facKampo() { var c = cv(124, 34), g = c.getContext('2d'); box(g, 2, 2, 120, 30, '#2f5a3a', 3); jp(g, '\\u6f22\\u65b9', 30, 17, 15, '#f2ead6'); tx(g, 'KAMPO', 82, 18, 13, '#f2ead6', 900); return c; }"
    new = """function facKampo() {
    var c = cv(152, 66), g = c.getContext('2d');
    /* opaque board over the baked YU plaque (world ~320-439, 2469-2527) */
    box(g, 2, 2, 148, 62, '#2a211c', 4);
    box(g, 8, 8, 136, 50, '#2f5a3a', 3, 2, '#1a3022');
    jp(g, '\\u6f22\\u65b9', 48, 33, 22, '#f2ead6');
    tx(g, 'KAMPO', 112, 34, 16, '#f2ead6', 900);
    return c;
  }
  function facKampoNoren() {
    var c = cv(108, 96), g = c.getContext('2d');
    /* Shōwa noren: forest-green panels, 薬 in the middle, wooden rod */
    g.fillStyle = '#3b2a22'; g.fillRect(2, 2, 104, 8);
    g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(2, 2, 104, 8);
    for (var k = 0; k < 3; k++) {
      var nx = 4 + k * 34;
      g.fillStyle = '#254637';
      g.beginPath();
      g.moveTo(nx, 10); g.lineTo(nx + 32, 10); g.lineTo(nx + 32, 84);
      g.quadraticCurveTo(nx + 16, 90, nx, 84); g.closePath(); g.fill();
      g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
    }
    jp(g, '\\u85ac', 54, 48, 28, '#f4efe2');
    return c;
  }
  function facKampoV() {
    var c = cv(50, 220), g = c.getContext('2d');
    /* hanging 薬 kanban, same green/cream as the 漢方 KAMPO board */
    box(g, 3, 3, 44, 214, '#2a211c', 4);
    box(g, 9, 12, 32, 196, '#2f5a3a', 3, 2, '#1a3022');
    g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(12, 16, 5, 188);
    jp(g, '\\u85ac', 25, 110, 30, '#f2ead6');
    return c;
  }"""
    src, ok = must_swap(src, old, new, 'facKampo.herb')
    if ok:
        applied.append('facKampo.herb')

    old = "    if (!FAC.sento) { FAC.sento = facSento(); FAC.kampo = facKampo(); FAC.mart = facMart(); }\n    /* canvases are reused (moved back into the layer on each town pop): no repaint */\n    propEl(FAC.sento, 146, 696, 700, 'fac_sento'); propEl(FAC.kampo, 319, 2495, 2530); propEl(FAC.mart, 4406, 2492, 2530);"
    new = "    if (!FAC.sento) { FAC.sento = facSento(); FAC.kampo = facKampo(); FAC.kampoNoren = facKampoNoren(); FAC.kampoV = facKampoV(); FAC.mart = facMart(); }\n    /* canvases are reused (moved back into the layer on each town pop): no repaint */\n    propEl(FAC.sento, 146, 696, 700, 'fac_sento'); propEl(FAC.kampo, 308, 2466, 2530, 'fac_kampo'); propEl(FAC.kampoNoren, 326, 2524, 2534, 'fac_kampo_noren'); propEl(FAC.kampoV, 544, 2248, 2480, 'fac_kampo_v'); propEl(FAC.mart, 4406, 2492, 2530);"
    src, ok = must_swap(src, old, new, 'facades.kampoPlace')
    if ok:
        applied.append('facades.kampoPlace')

    old = "  /* the baked atlas props follow the move: KAMPO noren + neon to the herbalist, YU neon to the station bathhouse, Fox Mart gets its own painted sign + awning */"
    new = "  /* v6568-kampogoons: Yu leftovers leave the herbalist (YU neon goes to the station bathhouse); Kampo hangs its own 薬 noren + kanban. Fox Mart keeps its painted sign + awning */"
    src, ok = must_swap(src, old, new, 'facades.swapComment')
    if ok:
        applied.append('facades.swapComment')

    old = """  function propAt(key) { return layer.querySelector('i.c2prop[data-p="' + key + '"]'); }
  function propMove(key, x, y) { var e = propAt(key), A = C2W.props && C2W.props.atlas[key]; if (!e || !A) return; e.style.left = (x - A[4]) + 'px'; e.style.top = (y - A[5]) + 'px'; e.style.zIndex = 100 + Math.round(y);
    (W.c2pall || []).forEach(function (p) { if (p.e === e) { p.x = x - A[4]; p.y = y - A[5]; p.off = undefined; } }); }
  function propSwap() {
    propMove('noren_4', -4000, -4000);
    propMove('noren_5', 380, 2526); propMove('vsign_8', 564, 2468); propMove('vsign_7', 524, 700);"""
    new = """  function propAt(key) { return layer.querySelector('i.c2prop[data-p="' + key + '"]'); }
  function propMove(key, x, y) { var e = propAt(key), A = C2W.props && C2W.props.atlas[key]; if (!e || !A) return; e.style.left = (x - A[4]) + 'px'; e.style.top = (y - A[5]) + 'px'; e.style.zIndex = 100 + Math.round(y);
    (W.c2pall || []).forEach(function (p) { if (p.e === e) { p.x = x - A[4]; p.y = y - A[5]; p.off = undefined; } }); }
  function propHideNear(key, x, y, r) {
    var A = C2W.props && C2W.props.atlas[key], list = layer.querySelectorAll('i.c2prop[data-p="' + key + '"]');
    if (!A) return;
    for (var i = 0; i < list.length; i++) {
      var e = list[i], ex = parseFloat(e.style.left) + A[4], ey = parseFloat(e.style.top) + A[5];
      if (Math.abs(ex - x) < r && Math.abs(ey - y) < r) {
        e.style.left = (-4000 - A[4]) + 'px'; e.style.top = (-4000 - A[5]) + 'px';
        (W.c2pall || []).forEach(function (p) { if (p.e === e) { p.x = -4000 - A[4]; p.y = -4000 - A[5]; p.off = undefined; } });
      }
    }
  }
  function propSwap() {
    /* every copy at the old herbalist Yu slots (c2Pop can leave two DOM nodes); leave the station YU neon at 524,700 alone. Same idea as v6567-rc 047717c FFF_V67.propHide. */
    propHideNear('noren_4', 380, 2526, 80);
    propHideNear('noren_5', 380, 2526, 80); propHideNear('vsign_8', 564, 2468, 80); propHideNear('vsign_7', 564, 2468, 80);
    propHideNear('steam', 210, 2374, 80);"""
    src, ok = must_swap(src, old, new, 'propSwap.hideYu')
    if ok:
        applied.append('propSwap.hideYu')

    # Default atlas places so Yu leftovers never spawn on the herbalist even if swap misses.
    src, ok = must_swap(src, '["vsign_7",564,2468,"f"]', '["vsign_7",524,700,"f"]', 'place.vsign_7')
    if ok:
        applied.append('place.vsign_7')
    src, ok = must_swap(src, '["noren_4",380,2526,"f"]', '["noren_4",-4000,-4000,"f"]', 'place.noren_4')
    if ok:
        applied.append('place.noren_4')
    src, ok = must_swap(src, '["steam",210,2374,"f"]', '["steam",-4000,-4000,"f"]', 'place.kampoSteam')
    if ok:
        applied.append('place.kampoSteam')
    src, ok = must_swap(src, '["vsign_8",4656,2468,"f"]', '["vsign_8",-4000,-4000,"f"]', 'place.vsign_8')
    if ok:
        applied.append('place.vsign_8')
    src, ok = must_swap(src, '["noren_5",4470,2526,"f"]', '["noren_5",-4000,-4000,"f"]', 'place.noren_5')
    if ok:
        applied.append('place.noren_5')


    IDX.write_text(src, encoding='utf-8')
    print('patched', IDX)
    print('applied:', ', '.join(applied) if applied else '(all already present)')


if __name__ == '__main__':
    main()
