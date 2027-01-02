/* ===================== v6.5.38 batch 3: Chapter 2 waterfront ginger (Rev 5, approved by Ernest 5:22 PM EST), herbalist mugwort gift, Kampo potion W2 + S3 =====================
   1) Tiles: the Rev 5 pink bed (top-left corner to a square end at x 1222), the Rev 4 bottom-deck bed and the moored flower boat are painted into
      9 c2_town tiles (world/c2_r4c0, r4c1, r5c0..r5c6), every sprig spot dug. The boat and its reflection are static.
   2) Boat walk: 57 cells of 30 px (G38G_OVER: the gangplank x 4560-4620 y 3420-3450 + the boat floor) open AFTER the water blocks, c2_town only.
      The gunwale, bow, transom and all other water stay blocked; the gangplank is the only link to the pier.
   3) Ginger (Chapter 2 only; Chapter 3 keeps the v6.5.37 walk-overs): 9 tiny sprigs (same ids hb_p1..p9) drawn over their dug holes while unpicked.
      Tap within G38G.TAP_R of a sprig -> walk to its stand point (18 px north, facing down) -> the pick crouch (sprig in hand) -> +1 ginger
      (one chip: herbAdd's own matFlo; the walk-over's extra matFlo is gone). Walking over a sprig never picks it. Tap during the crouch skips it.
      Picked = dug hole until the next stock cycle (main quest or side-quest turn-in, never a knockout), unchanged. Normal and Scarce: 9.
   4) Herbalist: "Teach me" gives 1 Mugwort Leaf, the quest only waits on ginger; new lines; shop line fixed (pack_batch3.py string subs).
   5) Kampo Potion craft: W2 frames (wkitcraft_pot_1..8) instead of the bandage frames; S3 pour + liquid settle (work + finish). */
var G38G = { TAP_R: 20, TAP_DY: -3, NEAR: 12, REACH: 24, SKIP_GUARD: 400, SPR: G38G_SPR, OVER: G38G_OVER };
SHC.ryo_gpick = 6; SHC.aoi_gpick = 6; SHR.ryo_gpick = 1; SHR.aoi_gpick = 1; /* one 6-cell gutter row, the same cell grid as <who>_cact */
(function () { /* the nine Chapter 2 sprigs move to the Rev 5 pick spots (same ids, so old saves keep their picked state) */
  (C2HERBS || []).forEach(function (h) { var s = G38G.SPR[h.id]; if (s) { h.at = [s.base[0], s.base[1]]; h.p = null; } });
  try { var st = document.createElement('style'); st.textContent = '.g38sprig{position:absolute;display:block;pointer-events:none;background-repeat:no-repeat;background-size:100% 100%;z-index:3}'; document.head.appendChild(st); } catch (eS) {}
  try { if (INT.c2_town) INT.c2_town.G = null; } catch (eG) {}
})();
function g38gCh2() { return typeof chN === 'function' && chN() === 2; }
function g38gTown() { return g38gCh2() && c2Room() === 'town'; }

/* ---- 2) the boat: open the gangplank + floor cells after the water blocks ---- */
var g38gGrid0 = intGrid;
intGrid = function (D) { var G = g38gGrid0.apply(this, arguments), n = 0;
  try { if (D && D.id === 'c2_town' && G38G.OVER) G38G.OVER.forEach(function (r) {
    for (var y = Math.floor(r[1] / D.cell); y < Math.ceil(r[3] / D.cell); y++) for (var x = Math.floor(r[0] / D.cell); x < Math.ceil(r[2] / D.cell); x++) { if (x >= 0 && y >= 0 && x < G.gw && y < G.gh) { G.g[y * G.gw + x] = 0; n++; } } });
    if (n) ev('world:g38g:boat:open:' + n); } catch (eO) {}
  return G; };

/* ---- 3) the sprigs ---- */
var g38gPop0 = g5HerbsPop, g38gTick0 = g5HerbTick;
g5HerbsPop = function () {
  if (!g38gCh2()) return g38gPop0.apply(this, arguments);
  (W.g5h || []).forEach(function (o) { if (o.el) o.el.remove(); }); W.g5h = []; if (c2Room() !== 'town') return; var S = c2Cyc(), box = document.getElementById('c2tiles');
  C2HERBS.forEach(function (h) { var sp = G38G.SPR[h.id]; if (!sp || S.hb[h.id] || !IMG['g38sprig_' + h.id]) return; /* v6568-herbgrow: picked until a two-street half-refill clears it */
    var e = document.createElement('i'), b = sp.box; e.className = 'g38sprig'; e.dataset.hb = h.id;
    e.style.left = b[0] + 'px'; e.style.top = b[1] + 'px'; e.style.width = b[2] + 'px'; e.style.height = b[3] + 'px'; e.style.backgroundImage = 'url(' + IMG['g38sprig_' + h.id] + ')';
    if (box) box.appendChild(e); else { e.style.zIndex = 99; layer.appendChild(e); }
    var o = { el: e, h: h, x: sp.base[0], y: sp.base[1], sx: sp.stand[0], sy: sp.stand[1] }; W.ints.push(o); W.g5h.push(o); });
  ['ryo_gpick', 'aoi_gpick'].forEach(function (k) { if (IMG[k] && !G38G['pre_' + k]) { var im = new Image(); im.src = IMG[k]; G38G['pre_' + k] = im; } });
  ev('world:c2:herbs:' + W.g5h.length);
};
g5HerbTick = function () { if (!g38gCh2()) return g38gTick0.apply(this, arguments); /* Chapter 2: tap to pick, never on walk-over */ };
function g38gHit(x, y) { var best = null;
  (W.g5h || []).forEach(function (o) { if (!o.el || !o.el.isConnected || o.busy) return; var d = Math.hypot(x - o.x, y - (o.y + G38G.TAP_DY)); if (d <= G38G.TAP_R && (!best || d < best.d)) best = { o: o, d: d }; });
  return best && best.o; }
var g38gWalk0 = walkTo;
walkTo = function (x, y, fromTap, run) {
  if (fromTap && G38G.skipT && performance.now() - G38G.skipT < G38G.SKIP_GUARD) { ev('world:g38g:skiptap'); return false; }
  if (fromTap && !W.busy && !W.dlg && g38gTown()) { var o = g38gHit(x, y); if (o) return g38gGo(o, run); }
  return g38gWalk0.apply(this, arguments);
};
function g38gGo(o, run) { var r = W.ryo; ev('world:g38g:tap:' + o.h.id);
  if (Math.hypot(r.x - o.sx, r.y - o.sy) <= G38G.NEAR) { g38gPick(o); return true; }
  var ok = g38gWalk0(o.sx, o.sy, true, run);
  if (ok) W.arrive = { id: 'gpick:' + o.h.id, tagFn: function () { g38gPick(o); } };
  return ok; }
function g38gAct(s, onLift, done) { /* the official pick timing (ACT6_MS) on the ginger pick sheet; the same act slot as actPlay, so walking away cancels it */
  var sh = s && s.el && actWho(s) + '_gpick';
  if (!sh || !IMG[sh] || !s.walker) return actPlay('pick', s, function () { onLift(); done(); });
  actStop(s, true); var a = s.act = { row: 0, fr: 0, n: 6, sh: sh, x: s.x, y: s.y, t: null, done: done, bi: s.el.style.backgroundImage, bs: s.el.style.backgroundSize, dir: s.dir, g38g: 1 };
  s.dir = 0; ev('world:act:' + actWho(s) + ':gpick'); s.el.classList.add('acting');
  (function step() { if (s.act !== a) return; if (Math.hypot(s.x - a.x, s.y - a.y) > 2 || a.fr >= a.n) { actStop(s); return; } actPaint(s); if (a.fr >= 2) onLift();
    a.t = setTimeout(function () { a.fr++; step(); }, Math.round(ACT6_MS[a.fr] * (root.FFF_ACT_K != null ? root.FFF_ACT_K : 1))); })();
  return true; }
function g38gPick(o) { var r = W.ryo;
  if (!o || !o.el || !o.el.isConnected || o.busy || W.busy || W.dlg || !g38gTown()) return false;
  if (Math.hypot(r.x - o.sx, r.y - o.sy) > G38G.REACH) { ev('world:g38g:far:' + o.h.id); return false; }
  o.busy = 1; W.path = []; W.arrive = null; r.x = o.sx; r.y = o.sy; r.v = 0; r.moving = false; r.run = false; r.dir = 0; place(r, 0); W.busy = true; W.g38gPick = o.h.id;
  ev('world:g38g:pick:start:' + o.h.id + ':' + actWho(r));
  var fin = 0, lifted = 0;
  function lift() { if (lifted) return; lifted = 1; o.el.style.display = 'none'; ev('world:g38g:lift:' + o.h.id); }
  function done() { if (fin) return; fin = 1; lift(); document.removeEventListener('pointerdown', skip, true);
    var S = c2Cyc(); S.hb[o.h.id] = (typeof hsHerbMark === 'function' ? hsHerbMark(S) : S.cyc); o.el.remove(); var i = (W.g5h || []).indexOf(o); if (i >= 0) W.g5h.splice(i, 1);
    W.busy = false; W.g38gPick = null; herbAdd(o.h.k, 1); /* herbAdd's wrapper shows the +1 chip, once */
    try { AU.play('ginger_pick', { gain: 0.9 }); } catch (eA) {} ev('world:c2:herb:pick:' + o.h.id); }
  function skip(e) { if (fin) return; G38G.skipT = performance.now(); ev('world:g38g:skip:' + o.h.id); if (r.act && r.act.g38g) { clearTimeout(r.act.t); actStop(r); } done(); }
  setTimeout(function () { if (!fin) document.addEventListener('pointerdown', skip, true); }, 120);
  if (!g38gAct(r, lift, done)) done();
  return true; }

/* ---- 4) herbalist: she gives the first mugwort leaf ---- */
var G38G_GIFT_LINE = '<p class="dim">She presses a sprig of mugwort into Ryo\u2019s palm.</p>';
var G38G_FETCH = 'Mugwort I keep out back. That one is yours. I will give you ginger too. Plant seeds in my pots for more.';
function g38gGift() { SAVE.sc = SAVE.sc || {}; if (SAVE.sc.potGift) return false; SAVE.sc.potGift = 1; SAVE.sc.potLeaf = 1; herbAdd('leaf', 1); save(); ev('world:pot:gift:leaf'); return true; }
function g38gTeach() { /* "Teach me" */
  var gave = g38gGift(), hasG = (typeof herbN === 'function' ? herbN('ginger') : 0) > 0;
  var lines = gave ? [['', G38G_GIFT_LINE]] : [];
  if (hasG) { ev('world:pot:teach:ginger'); scene(null, lines.concat([['tsukikage', 'You already have ginger. Good. Then we start now.']]), function () { SAVE.sc.pot = 'ready'; save(); v630PotCine(); }); return; }
  ev('world:pot:teach:fetch'); scene(null, lines.concat([['tsukikage', G38G_FETCH]]));
}
v630PotGatherTalk = function () {
  var held = v630PotHeld();
  if (held.leaf && held.ginger) { SAVE.sc.pot = 'ready'; save(); return v630PotCine(); }
  if (!held.leaf && g38gGift()) { ev('world:pot:gather:gift'); scene(null, [['', G38G_GIFT_LINE], ['tsukikage', G38G_FETCH]]); return; } /* a save from before batch 3 that was already gathering */
  dialog('<b>Dr. Tsukikage</b><p class="q">\u201cGinger. I will give you one root, and sell you the seed.\u201d</p>', [['I\u2019ll look', null]]);
  ev('world:pot:gather:remind');
};

/* ---- 5) Kampo Potion craft: W2 frames + S3 sound ---- */
var g38gFrame0 = craftSetFrame, g38gPlay0 = craftPlay;
craftSetFrame = function (i) {
  if (!(W.craft && W.craft.id === 'potion')) return g38gFrame0.apply(this, arguments);
  var s = W.ryo, key = 'wkitcraft_pot_' + (i + 1); if (!s || !s.el) return;
  if (!wkitSpr(key)) return g38gFrame0.apply(this, arguments);
  s.moving = false; s.run = false; s.v = 0; s.dir = 0;
  if (wkitLeadWho() !== 'ryo') { if (s._wkitPose) delete s._wkitPose; if (typeof place === 'function') place(s, 0); return; }
  s._wkitPose = key; wkitApplyPoseImg(s, key); if (typeof place === 'function') place(s, 0);
};
craftPlay = function (name) {
  if (W.craft && W.craft.id === 'potion') name = name === 'craft_wrap' ? 'craft_pot_work' : name === 'craft_finish' ? 'craft_pot_finish' : name;
  ev('world:craft:snd:' + name); return g38gPlay0(name);
};
try { root.FFF_B3 = { G38G: G38G, hit: g38gHit, pick: g38gPick, go: g38gGo, gift: g38gGift, teach: g38gTeach, town: g38gTown }; } catch (eB3) {}

/* ===================== v6.5.38 batch 4: Chapter 2 gang territory, Parts A + B (approved by Ernest 6:56 PM EST; Suits change 7:02 PM EST) =====================
   Plan: /workspace/c2-turf/PLAN_v2.md + PATROLS.md.
   A) Kitsune-no-Yu <-> Sato Liquor facade swap (moved tile art, 20 px trim / repeat; C2W door, bld and props moved by pack_batch4.py string subs).
      Quarter dressing: one existing bikes prop by the Riders' garage street, one existing crates prop on the Punks' street.
   B) Four gang quarters. Every gang crew in town is NEUTRAL until provoked (per-gang flag c2S().e.hot_<fac>, saved with the game).
      Provoked = Ryo starts a fight that includes that gang's men in Chapter 2 free roam (Fight tag, faction job fight, clash join, landmark guards).
      The Suits start neutral like the others; c2GangProvoke('neo', 'ck') is the one hook a later Club Kitsune outcome can call.
      Door posts (fixed spot + facing, short sight), street loops (waypoints), border standoffs, the Bath Row ambush, the new t_arcade toll line.
      Clash events X1-X4 (40 %, 3 min per border, one at a time, first visit always), "Back the X" tags + confirm, chases end on the safe lane.
      Zero gang members on: the safe lane, the north Shotengai shopping zone, the plaza, Ramen/Karaoke, the herbalist block, the waterfront
      (except the arcade apron and the east bridge + its foot). Interior landmark guards are one gang each. */
var G38T = {
  FAC: { c2_punk: 'arc', c2_suit: 'neo', c2_hustler: 'bat', c2_boso: 'dep' },
  NAME: { arc: 'Punks', neo: 'Syndicate', bat: 'Hustlers', dep: 'Riders' },
  FACE: { N: -Math.PI / 2, S: Math.PI / 2, E: 0, W: Math.PI },
  /* the safe lane (and its east tail): no sight, no chase, no touch fights there */
  LANE: [[910, 2600, 4900, 2760]],
  /* no gang member ever steps in here */
  NOGO: [[910, 2600, 4900, 2760], [1940, 1980, 3460, 2600], [140, 360, 2140, 1580], [2140, 900, 2760, 1580], [3760, 1980, 4900, 2600]],
  /* waterfront y 3300-3770 minus the arcade apron and the east bridge + foot */
  WATER: [140, 3300, 4900, 3770], WATER_OK: [[2040, 3300, 2320, 3430], [3500, 3300, 3720, 3770]],
  TAG_R: 360,
  CLASH: { r: 600, far: 1100, cool: 180000, p: 0.4 },
  BORDER: {
    X1: { at: [1900, 1800], a: 'p_x1_hus', b: 'p_x1_syn', sa: [1700, 1780], sb: [2100, 1780], n: 'Chūō-dōri' },
    X2: { at: [1790, 2165], a: 'p_x2_hus', b: 'p_x2_pnk', sa: [1790, 1990], sb: [1790, 2340], n: 'the west side street' },
    X3: { at: [2560, 3190], a: 'p_x3_pnk', b: 'p_x3_rid', sa: [2440, 3100], sb: [2680, 3100], n: 'Wagashi row' },
    X4: { at: [3610, 2135], a: 'p_x4_syn', b: 'p_x4_rid', sa: [3610, 1990], sb: [3610, 2290], n: 'the east side street' } },
  CALL: {
    c2_hustler: ['This side of the street pays G\u014dda.', 'Walk it back. This curb\u2019s taken.'],
    c2_suit: ['Jin\u2019s block starts at this crack.', 'You\u2019re on the boss\u2019s pavement.'],
    c2_punk: ['Nails says this curb is ours.', 'Toll\u2019s due. Pay it in teeth.'],
    c2_boso: ['Masa runs this street after dark.', 'Hear the engines? Back off.'] },
  AOI_FIRST: 'Not our fight. Not yet.',
  AOI_JOIN: 'They\u2019ll remember who stepped in.'
};
/* the crews, in place (the chapter swap keeps a reference to this array) */
(function () { var H = 'c2_hustler', P = 'c2_punk', R = 'c2_boso', U = 'c2_suit';
  var L = [
    /* W: Hustlers (G\u014dda), Kitsune-no-Yu on Bath Row + Chuo-dori west */
    { k: 'p_hus_post', ids: [H, H], at: [330, 950], pts: [[270, 950], [390, 950]], face: 'S', sh: 1, tr: 0, z: 'Kitsune-no-Yu door (station)' },
    { k: 'p_hus_street', ids: [H, H], at: [260, 1720], route: [[260, 1720], [1480, 1720], [1480, 1880], [260, 1880]], tr: 40, z: 'Chūō-dōri (west)' },
    { k: 't_alley', ids: [H, H], at: [260, 2690], face: 'W', sh: 1, tr: 60, z: 'Bath Row', turf: 'alley', n: 'the Hustler ambush', roam: 1, join: { id: 'c2_punk', round: 3, nm: 'Punk Brawler', line: 'A Punk Brawler arrives on round 3.' } },
    /* SW: Punks (Nails), Ginko arcade apron + the west side street's canal end */
    { k: 'p_pnk_post', ids: [P, P], at: [2180, 3340], pts: [[2130, 3340], [2230, 3340]], face: 'S', sh: 1, tr: 0, z: 'Ginko arcade apron' },
    { k: 'p_pnk_street', ids: [P, P], at: [1740, 3120], route: [[1740, 3120], [1840, 3120], [1840, 3270], [1740, 3270]], sh: 1, tr: 30, z: 'West side street (canal end)' },
    { k: 't_arcade', ids: [P, P], at: [2180, 3375], face: 'N', sh: 1, tr: 50, z: 'Ginko arcade apron', n: 'the Punk toll line', roam: 1 },
    /* SE: Riders (Masa), the east bridge foot + the east side street's canal end */
    { k: 'p_rid_post', ids: [R, R], at: [3610, 3705], pts: [[3570, 3705], [3650, 3705]], face: 'N', sh: 1, tr: 0, z: 'East canal bridge (south foot)' },
    { k: 'p_rid_street', ids: [R, R], at: [3540, 3080], route: [[3540, 3080], [3680, 3080], [3680, 3270], [3540, 3270]], sh: 1, tr: 30, z: 'East side street (canal end)' },
    { k: 't_bridge', ids: [R, R], at: [3610, 3520], face: 'N', tr: 90, z: 'Canal Bridge (east)', turf: 'bridge', n: 'the B\u014ds\u014dzoku blockade', roam: 1 },
    /* NE: Syndicate (Jin), the Game Center door + Chuo-dori east */
    { k: 'p_syn_post', ids: [U, U], at: [3680, 1640], pts: [[3630, 1640], [3730, 1640]], face: 'S', sh: 1, tr: 0, z: 'Neon Game Center door' },
    { k: 'p_syn_street', ids: [U, U], at: [2900, 1720], route: [[2900, 1720], [4800, 1720], [4800, 1880], [2900, 1880]], tr: 40, z: 'Chūō-dōri (east)' },
    { k: 't_neon', ids: [U, U], at: [3600, 1780], face: 'S', tr: 150, z: 'Club Kitsune Neon Strip', turf: 'neon', n: 'the Suit wall', roam: 1 },
    /* border standoffs (one man a side, short sight) */
    { k: 'p_x1_hus', ids: [H], at: [1750, 1800], face: 'E', sh: 1, tr: 50, z: 'Chūō-dōri (centre)', bd: 'X1' },
    { k: 'p_x1_syn', ids: [U], at: [2050, 1800], face: 'W', sh: 1, tr: 50, z: 'Chūō-dōri (centre)', bd: 'X1' },
    { k: 'p_x2_hus', ids: [H], at: [1790, 2080], face: 'S', sh: 1, tr: 50, z: 'West side street (north)', bd: 'X2' },
    { k: 'p_x2_pnk', ids: [P], at: [1790, 2240], face: 'N', sh: 1, tr: 50, z: 'West side street (north)', bd: 'X2' },
    { k: 'p_x3_pnk', ids: [P], at: [2490, 3190], face: 'E', sh: 1, tr: 50, z: 'Wagashi row', bd: 'X3' },
    { k: 'p_x3_rid', ids: [R], at: [2630, 3190], face: 'W', sh: 1, tr: 50, z: 'Wagashi row', bd: 'X3' },
    { k: 'p_x4_syn', ids: [U], at: [3610, 2040], face: 'S', sh: 1, tr: 50, z: 'East side street (north)', bd: 'X4' },
    { k: 'p_x4_rid', ids: [R], at: [3610, 2230], face: 'N', sh: 1, tr: 50, z: 'East side street (north)', bd: 'X4' },
    /* scout era only: the three unaffiliated thugs fronting Club Kitsune (stay down once beaten) */
    { k: 'gaunt_0', ids: [H], at: [2650, 1790], tr: 120, z: 'Chūō-dōri (Club Kitsune)', gaunt: 1, pre: 1 },
    { k: 'gaunt_1', ids: [H], at: [2800, 1760], tr: 120, z: 'Chūō-dōri (Club Kitsune)', gaunt: 1, pre: 1 },
    { k: 'gaunt_2', ids: [H], at: [2950, 1790], tr: 120, z: 'Chūō-dōri (Club Kitsune)', gaunt: 1, pre: 1 }];
  C2CREW.length = 0; L.forEach(function (c) { C2CREW.push(c); });
  /* landmark interiors: one gang each (arcade Punks, Game Center Suits, Kitsune-no-Yu Hustlers, depot Riders) */
  try { var G = { arcade: P, game: U, sento: H, depot: R }; Object.keys(G).forEach(function (k) { if (C2LM[k] && C2LM[k].guards) C2LM[k].guards.forEach(function (g) { g[0] = G[k]; }); });
    if (C2LM.sento && C2LM.sento.note) C2LM.sento.note = C2LM.sento.note.replace('Lantern Alley\u2019s old sent\u014d', 'Bath Row\u2019s old sent\u014d'); } catch (eL) {}
})();

function g38tIn(x, y, r) { return x >= r[0] && x < r[2] && y >= r[1] && y < r[3]; }
function g38tNoGo(x, y) { for (var i = 0; i < G38T.NOGO.length; i++) if (g38tIn(x, y, G38T.NOGO[i])) return true;
  if (g38tIn(x, y, G38T.WATER)) { for (var j = 0; j < G38T.WATER_OK.length; j++) if (g38tIn(x, y, G38T.WATER_OK[j])) return false; return true; } return false; }
function g38tSafeAt(x, y) { if (!(typeof chN === 'function' && chN() === 2)) return false; for (var i = 0; i < G38T.LANE.length; i++) if (g38tIn(x, y, G38T.LANE[i])) return true; return false; }
function g38tRoam() { var S = c2S(); return !!(S.e && S.e.roam); }
function g38tHot(fac) { return !!(fac && c2S().e['hot_' + fac]); }
/* the single provoke hook (fights call it; a later Club Kitsune outcome can call c2GangProvoke('neo', 'ck')) */
function c2GangProvoke(fac, why) { if (!G38T.NAME[fac]) return false; var S = c2S(); if (S.e['hot_' + fac]) return false; S.e['hot_' + fac] = 1; save(); ev('world:c2:hot:' + fac + ':' + (why || 'fight')); return true; }
function g38tFacOf(f) { return f && G38T.FAC[typeof f === 'string' ? f : f.id] || null; }
function g38tTownCrew(f) { return !!(f && f.c2 && f.crew && !/^(lm_|gaunt_)/.test(f.crew) && c2Room() === 'town'); }

/* neutral until provoked: the uniform gang rule (no sight, no touch fights, a Fight tag with the free first turn) */
var g38tPeace0 = gangPeace;
gangPeace = function (f) { if (g38tPeace0(f)) return true; if (!f || typeof f === 'string' || !(typeof chN === 'function' && chN() === 2)) return false;
  if (!g38tTownCrew(f)) return false; var fac = g38tFacOf(f); return !!fac && !g38tHot(fac); };

/* short sight: 1x reach instead of the 2x Chapter 2 reach */
var g38tSight0 = sightOf;
sightOf = function (q) { var G = g38tSight0(q); if (q && q.g38sh && G && G.rk > 1) return { rk: 1, core: G.core, side: G.side, far: G.far }; return G; };

/* fights provoke the gangs they include (Chapter 2 free roam only; spars, lessons, Club Kitsune and the scout-era gauntlet never do) */
var g38tFight0 = fight;
fight = function (grp, boss, ctx) {
  try { var c = ctx || {};
    if (typeof chN === 'function' && chN() === 2 && g38tRoam() && !boss && c.dg === 'c2' && !c.c2spar && !c.matspar && !c.c2lesson && !c.c2boss
      && !Object.keys(c).some(function (k) { return /^ck/.test(k); }) && !(c.dgks || [c.dgk]).some(function (k) { return /^gaunt_/.test(String(k || '')); })) {
      var seen = {}; (grp || []).forEach(function (id) { var fac = G38T.FAC[id]; if (fac && !seen[fac]) { seen[fac] = 1; c2GangProvoke(fac, c.g38clash ? 'clash' : c.c2fac ? 'job' : 'fight'); } }); }
  } catch (eP) {}
  return g38tFight0.apply(this, arguments); };

/* ---- the crews ---- */
c2Crews = function () { var S = c2S(); if (!S.e.genji) return; var roam = g38tRoam();
  C2CREW.forEach(function (c) { if (c.roam && !roam) return; if (c.pre && roam) return; if (c.turf && !roam) return;
    c.ids.forEach(function (id, i) { var key = c.k + '_' + i; if (S.f[key]) return; g38tSpawn(c, id, i, key); }); });
  ev('world:c2:crews:' + W.dgF.length); };
function g38tSpawn(c, id, i, key, at) { var s = intSprite(id + '_map', SPH * (C2K[id] || 1.15), 'dgfoe'); s.el.classList.add('foe', 'c2foe'); s.el.dataset.cel = 1;
  var p = at || (c.pts ? c.pts[i] : c.route ? [c.route[0][0] + i * 30, c.route[0][1]] : [c.at[0] + (i - (c.ids.length - 1) / 2) * 46, c.at[1] + (i % 2) * 18]);
  s.x = p[0]; s.y = p[1]; place(s, 0);
  var f = { key: key, id: id, s: s, hx: s.x, hy: s.y, tx0: c.at[0], ty0: c.at[1], tr: c.tr, c2: 1, grp: c.k, crew: c.k, tx: null, ty: null, wait: Math.random() * 1.5, st: 'walk', stun: 0, lv: 5 + (id === 'c2_boso' || id === 'c2_suit' ? 1 : 0) };
  if (!c.gaunt) { f.g38m = 1; f.st = 'g38'; f.route = 1; f.face = c.face ? G38T.FACE[c.face] : null; f.fa = f.face != null ? f.face : 0; if (c.sh) f.g38sh = 1;
    if (c.route) { f.wp = c.route.map(function (q) { return [q[0] + i * 30, q[1]]; }); f.wi = 1; } if (c.bd) f.bd = c.bd; waddle(s, 0, f.fa); }
  W.dgF.push(f); return f; }
/* the movement target of a crew member in its own state (post / loop / standoff / clash) */
function g38tTo(f, dt) { var s = f.s, to;
  if (f.clashTo) to = f.clashTo;
  else if (f.g38x) to = f.g38x.home;
  else if (f.wp) { var w = f.wp[f.wi % f.wp.length]; if (Math.hypot(w[0] - s.x, w[1] - s.y) < 3) { f.wi = (f.wi + 1) % f.wp.length; w = f.wp[f.wi]; } to = w; }
  else to = [f.hx, f.hy];
  var d = Math.hypot(to[0] - s.x, to[1] - s.y);
  if (d < 3) { f.stuckT = 0; if (f.g38x && !f.clashTo) { g38tDrop(f); return null; } if (f.clashFa != null) f.fa = f.clashFa; else if (f.face != null && !f.wp) f.fa = f.face; return null; }
  /* blocked (a chase ended somewhere odd): snap home once off screen, or after 8 s */
  var mv = Math.hypot(s.x - (f.lpx || 0), s.y - (f.lpy || 0)); f.lpx = s.x; f.lpy = s.y;
  if (mv < 0.05) { f.stuckT = (f.stuckT || 0) + dt; if (f.stuckT > 1.5 && (!sprCull(s, 160) || f.stuckT > 8)) { var h = f.wp ? f.wp[f.wi % f.wp.length] : f.g38x ? f.g38x.home : [f.hx, f.hy]; s.x = h[0]; s.y = h[1]; place(s, 0); f.stuckT = 0; ev('world:g38t:snap:' + f.key); } } else f.stuckT = 0;
  return to; }
function g38tDrop(f) { var i = W.dgF.indexOf(f); if (i >= 0) W.dgF.splice(i, 1); if (f.s && f.s.el) f.s.el.remove(); ev('world:g38t:xgone:' + f.key); }

/* ---- clash events ---- */
function g38tFoe(k) { return (W.dgF || []).find(function (f) { return f.crew === k && f.s && f.s.el; }) || null; }
function g38tCalm(f) { return f && (f.st === 'g38') && !(f.stun > 0); }
function g38tSay(f, t) { var s = f.s, b = document.createElement('div'); b.className = 'wsay c2say'; b.innerHTML = '<span>' + t + '</span>'; b.style.left = s.x + 'px'; b.style.top = (s.y - SPH * (C2K[f.id] || 1.15) - 22) + 'px'; layer.parentNode.appendChild(b); if (root.FFF_BUB_TRACK) root.FFF_BUB_TRACK(b, s, SPH * (C2K[f.id] || 1.15) + 22);
  setTimeout(function () { b.remove(); }, 2400); ev('world:g38t:say:' + f.id); }
function g38tAoi(t) { if (typeof comment === 'function') comment([['aoi', t]]); else if (W.aoi) bubbleOn(W.aoi, '\u2026'); }
function g38tStart(b, why) { var B = G38T.BORDER[b], A = g38tFoe(B.a), Z = g38tFoe(B.b); if (!A || !Z) return false;
  var S = c2S(), first = !S.e['clash_' + b]; S.e['clash_' + b] = 1; save();
  var ux = Z.hx - A.hx, uy = Z.hy - A.hy, ul = Math.hypot(ux, uy) || 1; ux /= ul; uy /= ul; var vx = -uy, vy = ux, cx = B.at[0], cy = B.at[1];
  var C = W.g38c = { b: b, t: 0, ph: 'call', A: A, Z: Z, xa: null, xz: null, win: null, lies: [], first: first, hits: 0,
    pos: { A: [cx - ux * 24 + vx * 20, cy - uy * 24 + vy * 20], Z: [cx + ux * 24 + vx * 20, cy + uy * 24 + vy * 20], xa: [cx - ux * 24 - vx * 20, cy - uy * 24 - vy * 20], xz: [cx + ux * 24 - vx * 20, cy + uy * 24 - vy * 20] },
    faA: Math.atan2(uy, ux), faZ: Math.atan2(-uy, -ux) };
  g38tSay(A, G38T.CALL[A.id][Math.random() < 0.5 ? 0 : 1]); AU.play('fist', { gain: 0.2 });
  ev('world:g38t:clash:start:' + b + ':' + (first ? 'first' : why || 'roll'));
  if (first) setTimeout(function () { if (W.g38c === C) g38tAoi(G38T.AOI_FIRST); }, 2200);
  return true; }
function g38tMen(C) { return [C.A, C.Z, C.xa, C.xz].filter(function (f) { return f && W.dgF.indexOf(f) >= 0; }); }
function g38tSide(C, f) { return f === C.A || f === C.xa ? 'A' : 'Z'; }
function g38tEnd(C, why) { g38tMen(C).forEach(function (f) { f.clashTo = null; f.clashFa = null; if (f.s && f.s.el) f.s.el.style.visibility = ''; });
  C.lies.forEach(function (le) { le.remove(); }); [C.xa, C.xz].forEach(function (x) { if (x && W.dgF.indexOf(x) >= 0 && x.st === 'g38') { x.clashTo = null; } });
  if (W.g38c === C) W.g38c = null; W.g38cd = W.g38cd || {}; W.g38cd[C.b] = performance.now(); ev('world:g38t:clash:end:' + C.b + ':' + (why || 'done')); }
function g38tClashTick(dt) { var C = W.g38c; if (!C) return; C.t += dt; var B = G38T.BORDER[C.b], r = W.ryo;
  if (!W.dgFight && Math.hypot(r.x - B.at[0], r.y - B.at[1]) > G38T.CLASH.far) { g38tSnapEnd(C); return; }
  /* a provoked side breaks off: its men leave the brawl (normal sight + chase); the others stop and watch */
  var broke = g38tMen(C).some(function (f) { return f.st === 'alert' || f.st === 'chase' || f.st === 'search'; }) || (W.dgFight && g38tMen(C).indexOf(W.dgFight) >= 0);
  if (broke && C.ph !== 'break' && C.ph !== 'down' && C.ph !== 'home') { C.ph = 'break'; C.bt = 0; ev('world:g38t:clash:break:' + C.b);
    g38tMen(C).forEach(function (f) { if (f.st === 'g38') { f.clashTo = [f.s.x, f.s.y]; f.clashFa = Math.atan2(r.y - f.s.y, r.x - f.s.x); } }); }
  if (C.ph === 'call') { if (C.t > 1.2 && !C.said) { C.said = 1; g38tSay(C.Z, G38T.CALL[C.Z.id][Math.random() < 0.5 ? 0 : 1]); }
    if (C.t > 1.6) { C.ph = 'gather'; C.gt = 0; var cA = g38tCrewOf(C.A), cZ = g38tCrewOf(C.Z);
      C.xa = g38tSpawn(cA, C.A.id, 9, 'p_g38x_' + C.b + '_a', B.sa); C.xz = g38tSpawn(cZ, C.Z.id, 9, 'p_g38x_' + C.b + '_b', B.sb);
      [C.xa, C.xz].forEach(function (x, j) { x.g38x = { home: (j ? B.sb : B.sa).slice() }; x.grp = (j ? C.Z : C.A).grp; x.g38sh = 1; x.st = 'g38'; x.face = null; });
      C.A.clashTo = C.pos.A; C.Z.clashTo = C.pos.Z; C.xa.clashTo = C.pos.xa; C.xz.clashTo = C.pos.xz; C.A.clashFa = C.xa.clashFa = C.faA; C.Z.clashFa = C.xz.clashFa = C.faZ;
      if (g38tHot(G38T.FAC[C.A.id]) && g38tHot(G38T.FAC[C.Z.id])) { C.A.grp = C.Z.grp = 'g38c_' + C.b + '_1'; C.xa.grp = C.xz.grp = 'g38c_' + C.b + '_2'; } } return; }
  if (C.ph === 'gather') { C.gt += dt; var here = g38tMen(C).every(function (f) { return f.clashTo && Math.hypot(f.clashTo[0] - f.s.x, f.clashTo[1] - f.s.y) < 6; });
    if (here || C.gt > 5) { C.ph = 'brawl'; C.bt = 0; C.ht = 0; ev('world:g38t:clash:brawl:' + C.b); } return; }
  if (C.ph === 'brawl') { C.bt += dt; C.ht -= dt;
    if (C.ht <= 0) { C.ht = 0.55 + Math.random() * 0.35; var M = g38tMen(C), f = M[Math.floor(Math.random() * M.length)];
      if (f && f.s && f.s.el && typeof hurtPlay === 'function' && sprCull(f.s, 160)) hurtPlay(f.s, f.id); C.hits++; if (Math.random() < 0.35 && f) bubbleOn(f.s, '!'); AU.play('fist', { gain: 0.18 }); }
    if (C.bt > 5) { C.ph = 'down'; C.dt = 0; var pa = 0.5; C.win = Math.random() < pa ? 'A' : 'Z';
      g38tMen(C).forEach(function (f) { if (g38tSide(C, f) === C.win) { f.clashTo = null; f.clashFa = null; return; }
        var le = typeof lieEl === 'function' ? lieEl(f.id, f.s.x, f.s.y, C2K[f.id] || 1.15, f.s.flip) : null; if (le) { le.classList.add('c2lie'); layer.appendChild(le); C.lies.push(le); }
        c2Smoke(f.s.x, f.s.y); f.s.el.style.visibility = 'hidden'; f.downed = 1; });
      ev('world:g38t:clash:win:' + C.b + ':' + (C.win === 'A' ? C.A.id : C.Z.id)); } return; }
  if (C.ph === 'down') { C.dt += dt; if (C.dt > 2.4 && !C.faded) { C.faded = 1; C.lies.forEach(function (le) { le.classList.add('fade'); }); }
    if (C.dt > 3.4) { C.lies.forEach(function (le) { le.remove(); }); C.lies = [];
      g38tMen(C).forEach(function (f) { if (!f.downed) return; f.downed = 0; f.clashTo = null; f.clashFa = null;
        if (f.g38x) { g38tDrop(f); return; } f.s.x = f.hx; f.s.y = f.hy; place(f.s, 0); f.s.el.style.visibility = ''; waddle(f.s, 0, f.face != null ? f.face : 0); });
      C.ph = 'home'; } return; }
  if (C.ph === 'break') { C.bt += dt; if (C.bt > 3.5) { g38tMen(C).forEach(function (f) { if (f.st === 'g38') { f.clashTo = null; f.clashFa = null; } }); C.ph = 'home'; } return; }
  if (C.ph === 'home') { var busy = [C.xa, C.xz].some(function (x) { return x && W.dgF.indexOf(x) >= 0; }); if (!busy || C.t > 60) { [C.xa, C.xz].forEach(function (x) { if (x && W.dgF.indexOf(x) >= 0 && x.st === 'g38') g38tDrop(x); }); g38tEnd(C, 'done'); } } }
function g38tSnapEnd(C) { g38tMen(C).forEach(function (f) { if (f.g38x) { if (f.st === 'g38') g38tDrop(f); return; } if (f.st === 'g38') { f.s.x = f.hx; f.s.y = f.hy; place(f.s, 0); } f.downed = 0; });
  g38tEnd(C, 'left'); }
function g38tCrewOf(f) { return c2Crew(f.crew) || { k: f.crew, at: [f.hx, f.hy], tr: 50 }; }
function g38tClashCheck() { if (W.g38c || !g38tRoam() || W.dgFight || W.dlg || W.busy || W.fading || W.cut || W.paused) return;
  if (typeof tagsLive === 'function' && !tagsLive()) return; var r = W.ryo, now = performance.now(); W.g38cd = W.g38cd || {}; W.g38in = W.g38in || {};
  Object.keys(G38T.BORDER).forEach(function (b) { if (W.g38c) return; var B = G38T.BORDER[b], d = Math.hypot(r.x - B.at[0], r.y - B.at[1]), was = W.g38in[b];
    W.g38in[b] = d < G38T.CLASH.r; if (!W.g38in[b] || was) return; /* one roll per approach */
    if (now - (W.g38cd[b] || -1e12) < G38T.CLASH.cool) { ev('world:g38t:clash:cool:' + b); return; }
    var A = g38tFoe(B.a), Z = g38tFoe(B.b); if (!g38tCalm(A) || !g38tCalm(Z)) return;
    var first = !c2S().e['clash_' + b], roll = root.FFF_G38_ROLL != null ? root.FFF_G38_ROLL : Math.random();
    W.g38cd[b] = now; if (first || roll < G38T.CLASH.p) g38tStart(b, first ? 'first' : 'roll'); else ev('world:g38t:clash:skip:' + b); }); }
/* "Back the X": fight the other side's two men with the free first turn */
function g38tBack(side) { var C = W.g38c; if (!C || W.dgFight || W.busy || (C.ph !== 'call' && C.ph !== 'gather' && C.ph !== 'brawl')) return;
  var backed = side === 'A' ? C.A : C.Z, foes = g38tMen(C).filter(function (f) { return g38tSide(C, f) !== side; }), bf = G38T.FAC[backed.id], ff = G38T.FAC[foes[0].id];
  if (c2S().e.run_fac && ff === c2S().e.run_fac) return; /* GGD-289: never a fight against Ryo's own gang */
  dialog('<b>' + G38T.NAME[bf] + ' vs ' + G38T.NAME[ff] + '</b><p>Step in for the ' + G38T.NAME[bf] + '. The ' + G38T.NAME[ff] + ' will remember you.</p>',
    [['Not our fight', null], ['Back the ' + G38T.NAME[bf], function () { var C2 = W.g38c; if (C2 !== C || W.dgFight) return; foes = foes.filter(function (f) { return W.dgF.indexOf(f) >= 0; }); if (!foes.length) return;
      W.dgFight = foes[0]; W.path = []; ev('world:g38t:join:' + C.b + ':' + bf);
      g38tMen(C).forEach(function (f) { f.clashTo = null; f.clashFa = null; });
      fight(foes.map(function (f) { return f.id; }), false, { dg: 'c2', dgk: foes[0].key, dgks: foes.map(function (f) { return f.key; }), c2pos: foes.map(function (f) { return [f.id, f.s.x, f.s.y]; }), freeOpen: 0 /* v6.5.41: no clash free turn */, toughHp: foes.length === 3 ? (typeof c2v2One3Hp === 'function' ? c2v2One3Hp() : C2HP3) : undefined, g38clash: { b: C.b, backed: bf, fought: ff } });
      C.ph = 'home'; }, 'hot']]); }
var g38tBack0 = c2BackX;
c2BackX = function (win, st) { g38tBack0(win, st); var c = st && st.ctx || {};
  if (c.g38clash && win && !st.escaped) { var S = c2S(), j = c.g38clash; S.stand = S.stand || {}; S.stand[j.backed] = (S.stand[j.backed] | 0) + 1; SAVE.ess = (SAVE.ess | 0) + 2; save();
    if (typeof hud === 'function') hud(); ev('world:g38t:joinwin:' + j.b + ':' + j.backed + ':' + S.stand[j.backed]); setTimeout(function () { g38tAoi(G38T.AOI_JOIN + ' +2 Spirit Essence.'); }, 900); } };

/* ---- tags: the clash join tags; peaceful crews' Fight tags follow their men; clash men show no Fight tag ---- */
var g38tTags0 = c2Tags;
c2Tags = function (id, D) { var out = g38tTags0(id, D); if (c2Room() !== 'town') return out; var C = W.g38c;
  /* load near Ryo: a peaceful man's Fight tag only exists within G38T.TAG_R of Ryo (32 town men would be 32 tags) */
  var near = g38tNearKeys(); out = out.filter(function (t) { return typeof t.key !== 'string' || t.key.indexOf('c2_town:gf:') !== 0 || near.indexOf(t.key.slice(11)) >= 0; });
  if (C) { var men = g38tMen(C).map(function (f) { return 'c2_town:gf:' + f.key; }); out = out.filter(function (t) { return men.indexOf(t.key) < 0; });
    if (C.ph === 'call' || C.ph === 'gather' || C.ph === 'brawl') { var B = G38T.BORDER[C.b];
      [['A', C.A], ['Z', C.Z]].forEach(function (p, j) { var fac = G38T.FAC[p[1].id]; if (g38tHot(fac)) return; var rf = c2S().e.run_fac; if (rf && G38T.FAC[(j ? C.A : C.Z).id] === rf) return; /* GGD-289: after the gang lock, backing one side would mean fighting his own gang's crew: no tag */
        out.push({ key: 'c2_town:g38back:' + p[0], lab: 'Back the ' + G38T.NAME[fac], x: B.at[0] + (j ? 100 : -100), y: B.at[1] - 120, below: false, ax: B.at[0], ay: B.at[1], R: 320, fn: function () { g38tBack(p[0]); } }); }); } }
  return out; };
var g38tSig0 = c2Sig;
c2Sig = function () { var S = c2S(), C = W.g38c; return g38tSig0() + ':g38t' + ['arc', 'neo', 'bat', 'dep'].map(function (k) { return S.e['hot_' + k] ? 1 : 0; }).join('') + (C ? C.b + C.ph : '') + (W.dgF ? W.dgF.length : 0) + (c2Room() === 'town' ? ':n' + g38tNearKeys().join(',') : ''); };
function g38tNearKeys() { var r = W.ryo, R2 = G38T.TAG_R * G38T.TAG_R; if (!r || !W.dgF) return []; return W.dgF.filter(function (f) { var dx = f.s.x - r.x, dy = f.s.y - r.y; return dx * dx + dy * dy < R2; }).map(function (f) { return f.key; }); }
function g38tTagFollow() { (W.tagL || []).forEach(function (t) { if (!t || typeof t.key !== 'string' || t.key.indexOf('c2_town:gf:') !== 0) return; var k = t.key.slice(11), f = (W.dgF || []).find(function (q) { return q.key === k; }); if (!f) return;
  t.x = f.s.x; t.y = f.s.y - SPH * (C2K[f.id] || 1.1) - 8; t.ax = f.s.x; t.ay = f.s.y + 36; }); }

/* ---- the frame + pop hooks ---- */
var g38tPop0 = c2Pop;
c2Pop = function () { if (W.g38c) { W.g38c = null; } W.g38in = {}; return g38tPop0.apply(this, arguments); };
var g38tFrame0 = c2Frame;
c2Frame = function (dt) { g38tFrame0(dt); if (!(typeof chN === 'function' && chN() === 2) || c2Room() !== 'town' || !W.dgF) return;
  try { g38tClashCheck(); g38tClashTick(dt); g38tTagFollow(); } catch (eC) { ev('world:g38t:err:' + (eC && eC.message)); } };

/* the job spots that moved with the crews (the Hustler jobs follow the bathhouse west; the Rider fight goes to the east bridge) */
(function () { try { ['sq_c2_bat_2', 'sq_c2_bat_3', 'sq_c2_bat_4', 'sq_c2_bat_6', 'sq_c2_dep_2'].forEach(function (id) { var D = C2SQ[id], J = V6513_JOB[id]; if (D && J) { D.go = [J[0], J[1]]; D.goLab = J[2]; D.steps = [J[3], D.steps[1]]; } }); } catch (eJ) {} })();

