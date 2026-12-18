/* codex_check registry dump: evaluated inside the booted game (read-only; never writes SAVE).
   Re-derives every Codex-worthy entity straight from the game's live tables, independently of the Codex module,
   so codex_check can diff "what the game has" against "what the Codex knows" (CODEX2). */
(function () {
  var out = { ok: 1, ch: 0, ents: [], errs: [], codex2: null, alias: null, skip: null, cxd: {}, menu: {}, texts: {}, old: {}, hooks: {} };
  function E(where, e) { out.errs.push(where + ': ' + (e && e.message || e)); }
  function g(name) { try { return eval(name); } catch (e) { return undefined; } }
  var NMx = g('NM') || {}, CDc = (g('CD') || {}).chars || {}, PTx = g('PT') || {}, IMGx = g('IMG') || {};
  var seen = {};
  function portrait(id, alt) {
    var u = '';
    try { if (typeof ptPaintUrl === 'function') u = ptPaintUrl(id, 'neutral') || ''; } catch (e) {}
    if (!u && PTx[id] && IMGx[PTx[id]]) u = IMGx[PTx[id]];
    if (!u && IMGx[id + '_fig']) u = IMGx[id + '_fig'];
    if (!u && CDc[id] && CDc[id].fig && IMGx[CDc[id].fig]) u = IMGx[CDc[id].fig];
    if (!u && alt) for (var i = 0; i < alt.length; i++) { if (alt[i] && IMGx[alt[i]]) { u = IMGx[alt[i]]; break; } }
    return u;
  }
  function add(kind, id, name, src, extra) {
    if (!id) return;
    var k = kind + ':' + id, r = seen[k];
    if (!r) { r = seen[k] = { kind: kind, id: id, name: name || '', src: [] }; out.ents.push(r); }
    if (!r.name && name) r.name = name;
    if (r.src.indexOf(src) < 0) r.src.push(src);
    if (extra) Object.keys(extra).forEach(function (x) { if (r[x] == null || r[x] === '') r[x] = extra[x]; });
    return r;
  }
  try { out.ch = typeof v630Ch === 'function' ? v630Ch() : (typeof chN === 'function' ? chN() : 0); } catch (e) { E('ch', e); }

  /* ---------- fighters: CD.chars (g twins and _j join variants fold into their base id) ---------- */
  try {
    Object.keys(CDc).forEach(function (k) {
      if (k === 'ryo' || k === 'aoi') return;
      var base = k, via = '';
      if (/g$/.test(k) && CDc[k.slice(0, -1)]) { base = k.slice(0, -1); via = 'g-twin'; }
      else if (/_j$/.test(k) && CDc[k.slice(0, -2)]) { base = k.slice(0, -2); via = 'join'; }
      var c = CDc[base] || {};
      var r = add('fighter', base, NMx[base] || c.name || '', 'CD.chars', { title: c.title || '', boss: !!c.boss, hp: c.hp || 0, story: !!c.story, tut: !!c.tut });
      if (via) { r.variants = r.variants || []; if (r.variants.indexOf(k) < 0) r.variants.push(k); }
    });
  } catch (e) { E('fighters', e); }

  /* ---------- named people: NM, roster (street + home + extras), challengers, Showdown players, students, cast ---------- */
  try { Object.keys(NMx).forEach(function (k) { if (!seen['fighter:' + k]) add('named', k, NMx[k], 'NM'); }); } catch (e) { E('NM', e); }
  try {
    var R = g('FFF_ROSTER') || {};
    Object.keys(R.OUT || {}).forEach(function (st) { (R.OUT[st] || []).forEach(function (o) { if (!seen['fighter:' + o.who]) add('named', o.who, NMx[o.who] || '', 'ROSTER.OUT', { street: st }); }); });
    Object.keys(R.HOME || {}).forEach(function (k) { if (!seen['fighter:' + k]) add('named', k, NMx[k] || '', 'ROSTER.HOME', { home: R.HOME[k] }); });
    Object.keys(R.XT || {}).forEach(function (k) { if (!seen['fighter:' + k]) add('named', k, NMx[k] || '', 'ROSTER.XT', { street: R.XT[k] }); });
  } catch (e) { E('roster', e); }
  try { var C = g('FFF_CHAL'); (C && C.LIST || []).forEach(function (c) { add('named', c.npc || c.id, c.n, 'CHAL', { chal: c.id, chHint: c.ch }); }); } catch (e) { E('chal', e); }
  try { var H = g('FFF_HH'); var HC = H && H.CH || {}; Object.keys(HC).forEach(function (k) { var c = HC[k]; add('named', c.npc || k, c.n, 'HH.CH', { hh: k, chHint: c.ch || 1, where: c.where || '' }); }); } catch (e) { E('hh', e); }
  try { (g('CX_STU') || []).forEach(function (s) { add('named', s.id, s.n, 'CX_STU', { where: s.where }); }); } catch (e) { E('stu', e); }
  try { add('named', 'genji', 'Genji Kurogane', 'v630Cast'); add('named', 'tsukikage', 'Dr. Tsukikage', 'v630Cast'); } catch (e) {}
  /* The codex prints the full name. The HUD keeps the given name in NM and the family name in SURNAME. */
  try { var SU = g('SURNAME') || {}; out.ents.forEach(function (e) { if (SU[e.id] && e.name && e.name.indexOf(' ' + SU[e.id]) < 0) e.name = e.name + ' ' + SU[e.id]; }); } catch (e) {}

  /* ---------- places: interiors (INT), street rooms, roster and Four Corners street labels ---------- */
  try { var I = g('INT') || {}; Object.keys(I).forEach(function (k) { var r = I[k] || {}; add('room', k, r.n || '', 'INT', { dg: r.dg || '', c2: r.c2 || '' }); }); } catch (e) { E('INT', e); }
  try { var RN = (g('FFF_ROSTER') || {}).NAME || {}; Object.keys(RN).forEach(function (k) { add('street', 'st_' + k, RN[k], 'ROSTER.NAME'); }); } catch (e) { E('streets', e); }
  try { var Q = g('FFF_C2QUAD'); var B = Q && Q.BOSS || {}; Object.keys(B).forEach(function (b) { (B[b].streets || []).forEach(function (s) { var r = add('street', 'st_' + s.id, s.name, 'C2QUAD', { boss: b }); if (r.name !== s.name) { r.alt = r.alt || []; if (r.alt.indexOf(s.name) < 0) r.alt.push(s.name); } }); }); } catch (e) { E('quad', e); }

  /* ---------- items: snacks, shop menus (any table of priced rows), gear, herbs, outfits, heals, sodas, key items ---------- */
  function priced(v) { return Array.isArray(v) && v.length && v.every(function (x) { return x && typeof x === 'object' && typeof x.n === 'string' && ('cost' in x || 'base' in x || 'base0' in x); }); }
  function itemRow(x, src) {
    var id = x.id || '';
    if (x.k === 'outfit') return add('item', 'outfit_' + (x.of || id.replace(/^of_/, '')), x.n, src, { sub: 'outfit' });
    if (x.k === 'herb') return add('item', 'mat_' + (x.hb || id), x.n, src, { sub: 'material' });
    if (x.k) return add('item', x.k + '_' + id, x.n, src, { sub: x.k });
    return add('item', 'food_' + id, x.n, src, { sub: x.drink ? 'drink' : 'food' });
  }
  try { var F = g('FOODS') || {}; Object.keys(F).forEach(function (k) { add('item', 'food_' + k, F[k].n, 'FOODS', { sub: 'food' }); }); } catch (e) { E('FOODS', e); }
  try {
    var roots = ['GK_MENU', 'FFF_NQ', 'FFF_S2', 'FFF_S2P2', 'FFF_S2MENUS', 'FFF_S2P6', 'SHOPS'], vis = [];
    (function walk(v, path, d) {
      if (!v || typeof v !== 'object' || d > 3 || vis.indexOf(v) >= 0) return; vis.push(v);
      if (priced(v)) { v.forEach(function (x) { itemRow(x, path); }); return; }
      if (Array.isArray(v)) return;
      Object.keys(v).forEach(function (k) {
        var x; try { x = v[k]; } catch (e) { return; }
        if (typeof x === 'function') { if (k === 'items') { try { var r = x.call(v); if (priced(r)) r.forEach(function (y) { itemRow(y, path + '.items()'); }); } catch (e) {} } return; }
        walk(x, path + '.' + k, d + 1);
      });
    })(roots.reduce(function (o, k) { var v = g(k); if (v) o[k] = v; return o; }, {}), 'shops', 0);
  } catch (e) { E('menus', e); }
  try { var G = g('GEAR') || {}; Object.keys(G).forEach(function (k) { if (!G[k].soon) add('item', 'gear_' + k, G[k].n, 'GEAR', { sub: 'gear' }); }); } catch (e) { E('GEAR', e); }
  try { var HB = g('HERB') || {}; Object.keys(HB).forEach(function (k) { add('item', 'mat_' + k, HB[k].n, 'HERB', { sub: 'material' }); }); } catch (e) { E('HERB', e); }
  try { var PM = g('PH_MAT') || {}; Object.keys(PM).forEach(function (k) { add('item', 'mat_' + k, PM[k], 'PH_MAT', { sub: 'material' }); }); } catch (e) { E('PH_MAT', e); }
  try { var SD = g('SODAS') || {}; Object.keys(SD).forEach(function (k) { add('item', 'soda', SD[k], 'SODAS', { sub: 'drink' }); }); } catch (e) { E('SODAS', e); }
  try { var HI = g('HEAL_ITEM_BY_CHAPTER') || {}; Object.keys(HI).forEach(function (c) { var v = HI[c]; (Array.isArray(v) ? v : [v]).forEach(function (h) { var id = typeof h === 'string' ? h : (h && (h.key || h.id || h.k)); if (id) add('item', 'heal_' + id, '', 'HEAL_ITEM_BY_CHAPTER', { sub: 'heal', chHint: +c || 0 }); }); }); } catch (e) { E('heals', e); }
  ['candy', 'dress'].forEach(function (k) { add('item', 'heal_' + k, k === 'candy' ? 'Candy bar' : 'Healing Dressing', 'v630Items', { sub: 'heal', chHint: 1 }); });
  add('item', 'heal_potion', 'Kampo Potion', 'v630Items', { sub: 'heal', chHint: 2 });
  try { var CX = g('CXD') || {}; Object.keys(CX).forEach(function (k) { if (/key item/i.test(CX[k].k || '')) add('item', k, CX[k].n, 'CXD.k=Key Item', { sub: 'key' }); }); } catch (e) {}

  /* ---------- guide: How to Play pages, HELP tips, techniques, gang moves ---------- */
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
  try { (g('HOWTO') || []).forEach(function (t) { add('guide', 'how_' + slug(t[0]), t[0], 'HOWTO', { sub: 'mechanic' }); }); } catch (e) { E('HOWTO', e); }
  try { var HP = g('HELP') || {}, TA = g('TIP_ALIAS') || {}; Object.keys(HP).forEach(function (k) { add('guide', 'tip_' + (TA[k] || k), (HP[k] || [])[0] || '', 'HELP', { sub: 'tip' }); }); out.texts.help = HP; out.tipAlias = TA; } catch (e) { E('HELP', e); }
  try { var T = g('C2TECH') || {}; Object.keys(T).forEach(function (k) { add('guide', 'tech_' + k, T[k].n, 'C2TECH', { sub: 'technique' }); }); } catch (e) { E('C2TECH', e); }
  try { var O = g('OPN'), OC = g('OPN_CX') || {}; ((O && O.KEYS) || []).forEach(function (k) { var n = (OC[k] && OC[k].n && OC[k].n[0]) || (O.UPN && O.UPN[k]) || (O.NAME && O.NAME[k] && O.NAME[k].ryo) || k; add('guide', 'gsk_' + k, n, 'OPN.KEYS', { sub: 'technique', alt: OC[k] && OC[k].n }); }); } catch (e) { E('OPN', e); }
  add('guide', 'bond', 'The Bond', 'n9BondArticle', { sub: 'mechanic' });

  /* ---------- the Codex the game ships today ---------- */
  try { var CX2 = g('CODEX2'); if (CX2 && typeof CX2 === 'object') { out.codex2 = {}; Object.keys(CX2).forEach(function (k) { var e = CX2[k] || {}; var o = {}; Object.keys(e).forEach(function (f) { var v = e[f]; if (typeof v !== 'function') o[f] = v; }); ['tab','group','role','blurb','hint','name','pt','icon','unlock','flag'].forEach(function (f) { if (o[f] == null) o[f] = ''; }); if (!o.rooms) o.rooms = null; out.codex2[k] = o; }); } } catch (e) { E('CODEX2', e); }
  try { var AL = g('CODEX2_ALIAS'); if (AL) out.alias = AL; var SK = g('CODEX2_SKIP'); if (SK) out.skip = SK; var LG = g('CODEX2_LEGACY'); if (LG) out.legacy = LG; var VT = g('CODEX2_VIRTUAL'); if (VT) out.virtual = VT; } catch (e) {}
  try { var CXa = g('CXD') || {}; Object.keys(CXa).forEach(function (k) { var e = CXa[k] || {}; out.cxd[k] = { k: e.k || '', n: e.n || '', a: String(e.a || ''), b: String(e.b || ''), img: e.img || '' }; }); } catch (e) { E('CXD', e); }
  try { out.old.foes = (g('V630_FOES') || []).map(function (f) { return f[0]; }); } catch (e) {}
  try { out.old.places = Object.keys(g('V630_PLACES') || {}); } catch (e) {}
  try { out.old.v630S = (g('V630S') || []).map(function (s) { return [s.room || '', s.cx || s.id || '', s.place || s.unlock || '']; }); } catch (e) {}
  try { out.old.v630S_town = (g('V630S') || []).filter(function (s) { return s.room === 'c2_town'; }).length; } catch (e) {}
  try { out.texts.howto = (g('HOWTO') || []).map(function (t) { return [t[0], String(t[1] || '')]; }); } catch (e) {}
  try { out.menu.top = (g('PTABS') || []).map(function (t) { return t[2]; }); } catch (e) {}
  /* the old (pre-CODEX2) Codex: which ids it can list at all (for the report-only baseline) */
  try {
    var L = out.old.rows = { foes: out.old.foes || [], places: [], cast: [], stu: [], chal: [], items: [], guide: [] };
    try { L.places = v630Places().map(function (x) { return x.id; }); } catch (e) {}
    try { L.cast = v630Cast().map(function (x) { return x.id; }); } catch (e) {}
    try { L.stu = (g('CX_STU') || []).map(function (s) { return s.id; }); } catch (e) {}
    try { L.chal = ((g('FFF_CHAL') || {}).LIST || []).map(function (c) { return c.npc || c.id; }); } catch (e) {}
    try { L.items = ['heal_candy', 'heal_dress', 'heal_potion', 'soda', 'mat_gauze', 'mat_tape', 'mat_leaf', 'mat_ginger'].concat(Object.keys(g('FOODS') || {}).map(function (k) { return 'food_' + k; })).concat(['lampglass', 'phones', 'spork', 'hachimaki', 'ofuda'].map(function (k) { return 'gear_' + k; })); } catch (e) {}
    try { var hs = String(g('v630HowList')); var m, re = /\n\s*(\w+): function/g; while ((m = re.exec(hs))) L.guide.push(m[1]); } catch (e) {}
    L.guide = L.guide.concat((g('HOWTO') || []).map(function (t) { return 'how_' + slug(t[0]); })).concat(['bond', 'tech_sneak', 'tech_assist', 'tech_cover']).concat((((g('OPN') || {}).KEYS) || []).map(function (k) { return 'gsk_' + k; }));
  } catch (e) { E('oldrows', e); }
  /* portraits of the CODEX2 people / enemy rows themselves (pt override or the row id) */
  try { if (out.codex2) { out.rowPt = {}; Object.keys(out.codex2).forEach(function (k) { var e = out.codex2[k]; if (e.tab === 'people' || e.tab === 'enemies') out.rowPt[k] = portrait(e.pt || k, CDc[e.pt || k] ? [CDc[e.pt || k].art] : null); }); } } catch (e) { E('rowPt', e); }
  try { var PP = g('PT_POSS') || {}; out.possUrls = Object.keys(PP).map(function (k) { return PP[k]; }); } catch (e) {}
  out.hooks = { cxSeen: typeof g('cxSeen') === 'function', cxBackfill: typeof g('cxBackfill') === 'function', CX2: typeof g('CX2') === 'object' && !!g('CX2') };

  /* portraits for every person / fighter (K6); the file check happens in Python */
  out.ents.forEach(function (r) { if (r.kind === 'fighter' || r.kind === 'named') { try { r.pt = portrait(r.id, CDc[r.id] ? [CDc[r.id].art] : null); } catch (e) { r.pt = ''; } } });
  return out;
})()