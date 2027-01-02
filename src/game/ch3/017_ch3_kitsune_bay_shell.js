/* ================= v6.0 CHAPTER THREE: KITSUNE BAY (the harbor map shell) =================
 * The old harbor crews, bosses, and bases are gone so a new harbor can be written without mixing those characters in.
 * What stays: the outdoor map, the station door, chapter travel, and the sheets Chapter 1 / Chapter 2 already borrow.
 * Kept on purpose (Ch1 station chase, Ch2 shop aliases, izakaya patrons, crowd, body class):
 *   npc3_ferry (Machi, station commuters, the lane waterer), npc3_net (Old Sato, Mr. Hon, izakaya net mender, Hayami's rig base),
 *   npc3_stall (Ms. Kanda's alias source, viaduct and plaza pedestrians), npc3_fish (izakaya fishmonger),
 *   npc3_kid and npc3_fence (portrait / sheet tables; the kid is not placed on a Ch2 street),
 *   nami (folk and dagashi body-scale base), c3_mari (district crowd and plaza pedestrians; not a fighter).
 * Tatsumi, the harbor bosses, and the crew fighters are not in this build. */
var C3W = WD.c3 || null;
function chN() { return typeof SAVE !== 'undefined' && SAVE && SAVE.chapter === 3 && C3W ? 3 : typeof SAVE !== 'undefined' && SAVE && SAVE.chapter === 2 ? 2 : 1; }
var C3KEEP = ['npc3_fish', 'npc3_net', 'npc3_ferry', 'npc3_kid', 'npc3_fence', 'npc3_stall', 'nami'];
C3KEEP.forEach(function (k) { ['walk', 'idle', 'map', 'fig'].forEach(function (s) { if (!IMG[k + '_' + s]) IMG[k + '_' + s] = wUrl(k + '_' + s); }); PT[k] = k + '_fig'; BW_IDS[k] = 1; SHC[k + '_walk'] = 8; SHC[k + '_idle'] = 4; });
['walk', 'run', 'kn', 'hurt', 'lie', 'map', 'fig'].forEach(function (s) { if (!IMG['c3_mari_' + s]) IMG['c3_mari_' + s] = wUrl('c3_mari_' + s); });
PT.c3_mari = 'c3_mari_fig'; BW_IDS.c3_mari = 1; SHC.c3_mari_walk = 8; SHC.c3_mari_run = 8; SHC.c3_mari_kn = 4; SHC.c3_mari_hurt = 4;
IMG.c3_map = wUrl('c3_map');
/* same scales the Chapter 2 aliases and the izakaya patrons already used */
C2K.npc3_fish = 1.02; C2K.npc3_net = 1.06; C2K.npc3_ferry = 1.08; C2K.npc3_kid = 0.9; C2K.npc3_fence = 1.12; C2K.npc3_stall = 1.02; C2K.nami = 0.98; C2K.c3_mari = 1.16;
var C3R = { town: 'c3_town' }, C3COVER = [{ id: 'c_steam1', k: 'steam', at: [2860, 900], r: [2815, 860, 2905, 935] }, { id: 'c_steam2', k: 'steam', at: [3450, 2120], r: [3405, 2080, 3495, 2160] },
  { id: 'c_tarp1', k: 'tarp', at: [1900, 2480], r: [1850, 2440, 1950, 2500] }, { id: 'c_tarp2', k: 'tarp', at: [2950, 2560], r: [2900, 2520, 3000, 2580] },
  { id: 'c_fog', k: 'fog', at: [4000, 2600], r: [3830, 2540, 4170, 2690] }];
function c3Water(W3) { var w = W3.water, gr = (W3.ground || []).filter(function (g) { return g[0] === 'grate'; }).map(function (g) { return g[1]; }).sort(function (a, b) { return a[0] - b[0]; }), out = [], x = w[0];
  gr.forEach(function (g) { if (g[0] > x) out.push([x, w[1], g[0], w[3]]); x = Math.max(x, g[2]); }); if (x < w[2]) out.push([x, w[1], w[2], w[3]]); return out.length ? out : [w]; }
if (C3W) {
  C3W.hides = (C3W.hides || []).concat(C3COVER.map(function (c) { return { id: c.id, k: c.k, at: c.at, r: c.r }; }));
  var c3Blocks = [].concat(C3W.bld.map(function (b) { return b.r; }), [C3W.station, C3W.viaduct], c3Water(C3W), C3W.edges || [], C3W.pblocks || [], (C3W.vend || []).map(function (v) { return [v[2] - 30, v[3] - 34, v[2] + 30, v[3]]; }));
  var c3Sp = [];
  c3Sp.push({ id: 'c2sta', r: C3W.doors.station.r, at: C3W.doors.station.at, face: 3 });
  (C3W.vend || []).forEach(function (v) { var X = v[2], Y = v[3]; c3Sp.push({ id: 'v_' + v[0], r: [X - 26, Y - 100, X + 26, Y + 6], at: [X, Y + 26], face: 3, vm: v[1] }); });
  INT.c3_town = { id: 'c3_town', n: 'Kitsune Bay', w: C3W.w, h: C3W.h, src: 'world/c3_r0c0.webp', tiles: 1, cell: 30, dg: 'c2', c2: 'town', c3: 1, deep: 1, safe: 0, mus: 'c3harbor',
    open: C3W.ground.map(function (g) { return g[1]; }), base: c3Blocks, block: c3Blocks, 'in': [C3W.start[0], C3W.start[1], 3], back: [C3W.start[0], C3W.start[1], 3], spots: c3Sp };
  TAGS_IN.c3_town = {};
}
var CH2SNAP = null, CH3T = null;
function chGet() { return { C2W: C2W, C2R: C2R, C2HUB: C2HUB, C2DROP: C2DROP, C2PUNK: C2PUNK, C2CINE2: C2CINE2, C2_HEAL_LBL: C2_HEAL_LBL, C2BOUNCER: C2BOUNCER, C2_INTEL: C2_INTEL, C2_TEA: C2_TEA, C2_TEA_LINES: C2_TEA_LINES,
  C2_GENJI_IDLE: C2_GENJI_IDLE, C2_GENJI_TAPE: C2_GENJI_TAPE, C2_GENJI_DRILL: C2_GENJI_DRILL, C2_GENJI_DOC: C2_GENJI_DOC, C2_TEA_SAY: C2_TEA_SAY, C2_PLAN_N: C2_PLAN_N, C2_GIVER: C2_GIVER, C2CREW: C2CREW, C2TURF: C2TURF, C2SQ_IDS: C2SQ_IDS,
  C2TALIS: C2TALIS, C2LMK: C2LMK, C2LM: C2LM, C2LMZ: C2LMZ, SHOPS: SHOPS, C2_FENCE_INTEL: C2_FENCE_INTEL, C2HERBS: C2HERBS, KREC: KREC, HERB: HERB, G5BAG: G5BAG, C2_MUG: C2_MUG, KET_N: KET_N, KET_Q: KET_Q, KET_SVG: KET_SVG,
  C2_BOOK_NOTE: C2_BOOK_NOTE, C2_HERB_NOTE: C2_HERB_NOTE, C2TRANS_CAP: C2TRANS_CAP, C2TRANS_GATE: C2TRANS_GATE, C2TRANS_SG: C2TRANS_SG, CQ: CQ, C2SC: C2SC, C2CALL: C2CALL, C2CALL_G: C2CALL_G, c2HerbDrop: c2HerbDrop }; }
function chSet(o) { C2W = o.C2W; C2R = o.C2R; C2HUB = o.C2HUB; C2DROP = o.C2DROP; C2PUNK = o.C2PUNK; C2CINE2 = o.C2CINE2; C2_HEAL_LBL = o.C2_HEAL_LBL; C2BOUNCER = o.C2BOUNCER; C2_INTEL = o.C2_INTEL; C2_TEA = o.C2_TEA; C2_TEA_LINES = o.C2_TEA_LINES;
  C2_GENJI_IDLE = o.C2_GENJI_IDLE; C2_GENJI_TAPE = o.C2_GENJI_TAPE; C2_GENJI_DRILL = o.C2_GENJI_DRILL; C2_GENJI_DOC = o.C2_GENJI_DOC; C2_TEA_SAY = o.C2_TEA_SAY; C2_PLAN_N = o.C2_PLAN_N; C2_GIVER = o.C2_GIVER; C2CREW = o.C2CREW; C2TURF = o.C2TURF; C2SQ_IDS = o.C2SQ_IDS;
  C2TALIS = o.C2TALIS; C2LMK = o.C2LMK; C2LM = o.C2LM; C2LMZ = o.C2LMZ; SHOPS = o.SHOPS; C2_FENCE_INTEL = o.C2_FENCE_INTEL; C2HERBS = o.C2HERBS; KREC = o.KREC; HERB = o.HERB; G5BAG = o.G5BAG; C2_MUG = o.C2_MUG; KET_N = o.KET_N; KET_Q = o.KET_Q; KET_SVG = o.KET_SVG;
  C2_BOOK_NOTE = o.C2_BOOK_NOTE; C2_HERB_NOTE = o.C2_HERB_NOTE; C2TRANS_CAP = o.C2TRANS_CAP; C2TRANS_GATE = o.C2TRANS_GATE; C2TRANS_SG = o.C2TRANS_SG; CQ = o.CQ; C2SC = o.C2SC; C2CALL = o.C2CALL; C2CALL_G = o.C2CALL_G; c2HerbDrop = o.c2HerbDrop; }
/* map art and the chapter level only. Genji and Dr. Tsukikage keep their own names; the old coach alias is not applied. */
var CH_ALIAS0 = {};
function chAlias(n) {
  if (!('c2' in CH_ALIAS0)) CH_ALIAS0.c2 = { map: IMG.c2_map, lv: LV.dg.c2 };
  IMG.c2_map = n === 3 ? IMG.c3_map : CH_ALIAS0.c2.map; LV.dg.c2 = n === 3 ? 6 : CH_ALIAS0.c2.lv; }
function chUse(n) { n = n === 3 && CH3T ? 3 : 2; if (W.chCur === n) return; if (!CH2SNAP) CH2SNAP = chGet(); chSet(n === 3 ? CH3T : CH2SNAP); chAlias(n); W.chCur = n; ev('world:ch:use:' + n); }
function chSync() { if (typeof SAVE === 'undefined' || !SAVE) return; chUse(SAVE.chapter === 3 && C3W ? 3 : 2); }
function chWith(n, fn) { var c0 = SAVE.chapter; if (n === c0 || (n === 2 && c0 !== 3)) return fn(); SAVE.chapter = n; chSync(); try { return fn(); } finally { SAVE.chapter = c0; chSync(); } }
var c2On0 = c2On; c2On = function () { chSync(); return SAVE.chapter === 2 || (SAVE.chapter === 3 && !!C3W); };
var dgS0 = dgS; dgS = function (k) { if (k === 'c2' && typeof SAVE !== 'undefined' && SAVE && SAVE.chapter === 3 && C3W) { chSync(); k = 'c3'; } return dgS0(k); };
var c2Room0 = c2Room; c2Room = function () { chSync(); var I = W.inside, D = I && INT[I.id]; if (D && D.c2 && !!D.c3 !== (chN() === 3)) return null; return c2Room0(); };
var C3SC = { cine0: [['', '<p class="dim">Kitsune Bay. The harbor map is quiet.</p>']], cine1: [], cine2: [['aoi', 'Nothing is set up on this bay yet.', { mood: 'neutral' }]], punkWarn: '' };
if (C3W) {
  CH3T = { C2W: C3W, C2R: C3R, C2HUB: {}, C2DROP: { tot: C2DROP.tot, com: C2DROP.com, unc: C2DROP.unc }, C2PUNK: 'npc3_ferry', C2CINE2: 'npc3_ferry', C2_HEAL_LBL: C2_HEAL_LBL, C2BOUNCER: [-9999, -9999], C2_INTEL: [], C2_TEA: C2_TEA, C2_TEA_LINES: [],
    C2_GENJI_IDLE: [], C2_GENJI_TAPE: [], C2_GENJI_DRILL: [], C2_GENJI_DOC: '', C2_TEA_SAY: [], C2_PLAN_N: {}, C2_GIVER: '', C2CREW: [], C2TURF: [], C2SQ_IDS: [],
    C2TALIS: [-9999, -9999], C2LMK: [], C2LM: {}, C2LMZ: {}, SHOPS: {}, C2_FENCE_INTEL: {},
    C2HERBS: [], KREC: KREC, HERB: HERB, G5BAG: {}, C2_MUG: C2_MUG, KET_N: KET_N, KET_Q: KET_Q, KET_SVG: KET_SVG,
    C2_BOOK_NOTE: C2_BOOK_NOTE, C2_HERB_NOTE: C2_HERB_NOTE,
    C2TRANS_CAP: '<b>Chapter Three</b><span>Kitsune Bay</span>', C2TRANS_GATE: 'KITSUNE-CHUO STATION', C2TRANS_SG: [['KITSUNE BAY', '#46e0ff', 0.05, 3]],
    CQ: { arrive: 'cq3_arrive', hq: 'cq3_hq', scout: 'cq3_scout', turf: 'cq3_turf', locks: 'cq3_locks' }, C2SC: C3SC, C2CALL: {}, C2CALL_G: [], c2HerbDrop: c2HerbDrop };
}
MUS_CRED.c3harbor = '\u201cKitsune Bay at Low Tide\u201d \u00b7 original procedural loop, stereo (The Blade and the Flame)';
var C3TARP = '<svg viewBox="0 0 110 74" aria-hidden="true"><ellipse cx="55" cy="70" rx="50" ry="5" fill="rgba(0,0,0,.35)"/><g stroke="#14110d" stroke-width="2.4" stroke-linejoin="round"><path d="M8 66 L12 22 Q55 6 98 22 L102 66Z" fill="#2f6f8a"/><path d="M12 22 Q55 6 98 22 Q60 30 12 22Z" fill="#4c95b0"/><path d="M30 18 L28 66 M55 13 L55 66 M80 18 L82 66" fill="none" stroke-width="1.6"/></g><path d="M8 44 Q55 52 102 44" fill="none" stroke="#c9a24a" stroke-width="3"/><path d="M18 30 Q40 26 52 30" stroke="#8fd0e6" stroke-width="2" fill="none"/></svg>';
function c3CoverPop() { (W.c3cov || []).forEach(function (e) { e.remove(); }); W.c3cov = [];
  C3COVER.forEach(function (c) { var e = document.createElement('i'), w = c.r[2] - c.r[0], h = c.r[3] - c.r[1]; e.className = 'c3cov ' + c.k; e.dataset.cov = c.id;
    e.style.left = c.r[0] + 'px'; e.style.top = c.r[1] + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.zIndex = c.k === 'fog' ? 9000 + Math.round(c.r[3] / 10) : 100 + Math.round(c.r[3]);
    e.innerHTML = c.k === 'steam' ? '<u></u><b></b><b></b><b></b>' : c.k === 'tarp' ? C3TARP : '<b></b><b></b><b></b>'; layer.appendChild(e); W.ints.push({ el: e }); W.c3cov.push(e); });
  ev('world:c3:cover:' + W.c3cov.length); }
function c3Quiet() { if (chN() !== 3) return; var S = c2S(); S.f = S.f || {}; S.e = S.e || {}; S.f.punk1 = 1; S.e.punkGone = 1; S.e.arrive = 1; }
var c2Pop0 = c2Pop; c2Pop = function () { chSync(); c3Quiet(); c2Pop0(); var on = chN() === 3 && !!c2Room(); $('#world').classList.toggle('c3', on); if (on && c2Room() === 'town') c3CoverPop(); };
var c2Final0 = c2Final; c2Final = function () { if (chN() === 3) return; return c2Final0(); };
var c2Station0 = c2Station; c2Station = function () { if (chN() === 3) return c3Station(); return c2Station0(); };
var c2Restore0 = c2Restore; c2Restore = function (s) { chSync(); c3Quiet(); return c2Restore0(s); };
var c2QDetail0 = c2QDetail; c2QDetail = function (id, o) { if (/^(cq3_|sq_c3_)/.test(id)) return null; return c2QDetail0(id, o); };
var c2SqDetail0 = c2SqDetail; c2SqDetail = function (id, o) { if (/^sq_c3_/.test(id)) return null; return c2SqDetail0(id, o); };
function c3Preset() { c2Preset(); SAVE.ch2 = 1; SAVE.items = 40; SAVE.ess = 30; SAVE.heal = ['potion', 'bandage', 'bandage']; SAVE.soda = { ramune: 2 };
  SAVE.dg = SAVE.dg || {}; SAVE.dg.c2 = { on: 1, e: { arrive: 1, gymIn: 1, cliIn: 1, genji: 1, sumire: 1, reveal: 1, punkGone: 1, talis: 1, turf_neon: 1, turf_bridge: 1, turf_alley: 1, seal_arcade: 1, seal_game: 1, seal_sento: 1, seal_depot: 1, roofMet: 1, bossWon: 1, ch2done: 1 }, f: { punk1: 1, bouncer1: 1 }, q: {}, vm: {} };
  ['mb2_arcade', 'mb2_game', 'mb2_sento', 'mb2_depot', 'c2_boss'].forEach(function (k) { SAVE.mb[k] = 1; });
  if (STORY && STORY.bond && STORY.bondTot) { var B = STORY.bond(SAVE); B.px = Math.max(B.px | 0, STORY.bondTot(5)); } ev('world:c3:preset'); }
function c3Keep() { return { binds: SAVE.binds, pcScale: SAVE.pcScale, padBinds: SAVE.padBinds, padRev: SAVE.padRev, rumble: SAVE.rumble, autoRun: SAVE.autoRun, audioMode: SAVE.audioMode, txtSize: SAVE.txtSize }; }
function c3Put(k) { SAVE.binds = k.binds; SAVE.pcScale = k.pcScale; SAVE.padBinds = k.padBinds; SAVE.padRev = k.padRev || 611; SAVE.rumble = k.rumble; SAVE.autoRun = k.autoRun; SAVE.audioMode = k.audioMode || 'auto'; SAVE.txtSize = k.txtSize || 'md'; try { pcApply(); } catch (e) {} }
function c3TransVars() { chSync(); if (!CH3T) return; C2TRANS_CAP = CH3T.C2TRANS_CAP; C2TRANS_GATE = CH3T.C2TRANS_GATE; C2TRANS_SG = CH3T.C2TRANS_SG; }
function c3Begin(freshStart) { if (!C3W) return; if (typeof aoiDullExpire === 'function') { aoiDullExpire(); save(); } ev('world:c3:begin:' + (freshStart ? 'fresh' : 'carry'));
  var go = function () { if (freshStart) { var kp = c3Keep(); c3Preset(); c3Put(kp); SAVE.c3pre = 1; }
    if (W.inside) intExit(true); $('#world').classList.remove('c2', 'c2town', 'c3'); SAVE.chapter = 3; if (typeof aoiDullExpire === 'function') aoiDullExpire(); chSync(); var S = c2S(); S.on = 1; S.f = S.f || {}; S.e = S.e || {}; S.f.bouncer1 = 1; S.f.punk1 = 1; S.e.punkGone = 1; S.e.arrive = 1; SAVE.hp = MAXHP; SAVE.ch1 = 1; c2QSync(); save();
    clearRoam(); W.crowdL = {}; leaderSprites(); hud(); c2Go('town', [C3W.start[0], C3W.start[1], 3]); AU.music(wTrack()); ev('world:c3:in'); };
  var e3 = SAVE.dg && SAVE.dg.c3 && SAVE.dg.c3.e, arrived = !freshStart && !!(e3 && e3.arrive);
  if (!root.FFF_SKIP_C2_TRANS && !arrived) { c3TransVars(); W.dlg = true; c2Trans(function () { W.dlg = false; go(); }, function () { toast('Kitsune Bay \u00b7 Chapter Three'); }); return; }
  W.dlg = true; fadeBlack(function () { W.dlg = false; go(); }, function () { toast('Kitsune Bay \u00b7 Chapter Three'); }); }
function c3Reset() { if (!C3W) return; W.scGen = (W.scGen | 0) + 1; scKill(); if ($('#wpause').classList.contains('on')) { $('#wpause').className = ''; W.paused = false; }
  if (W.inside) intExit(true); $('#world').classList.remove('inside', 'inroom', 'c2', 'c2town', 'c3'); var kp = c3Keep(), pre = !!SAVE.c3pre;
  if (pre) c3Preset(); else { SAVE.dg = SAVE.dg && typeof SAVE.dg === 'object' ? SAVE.dg : {};
    delete SAVE.dg.c3;
    Object.keys(SAVE.qs || {}).forEach(function (k) { if (/^(cq3_|sq_c3_)/.test(k)) delete SAVE.qs[k]; }); SAVE.qa = ''; if (SAVE.qOff) Object.keys(SAVE.qOff).forEach(function (k) { if (/^(cq3_|sq_c3_)/.test(k)) delete SAVE.qOff[k]; }); if (typeof sqWipe === 'function') sqWipe('c3'); }
  c3Put(kp); SAVE.c3pre = pre ? 1 : 0; SAVE.hp = MAXHP; SAVE.sp = 0; SAVE.chapter = 3; if (typeof aoiDullExpire === 'function') aoiDullExpire(); W.lvHud = null; chSync(); save(); ev('world:c3:reset:' + (pre ? 'preset' : 'carry'));
  clearRoam(); W.crowdL = {}; leaderSprites(); hud(); c3Begin(false); }
function c3Title() { enter(true); if (chN() === 3) return; setTimeout(function () { c3Ask(); }, 350); }
function c3Ask() { var has = !!SAVE.ch2;
  dialog('<b>Chapter Three \u2014 Kitsune Bay</b><p>The harbor map. The old crews and bases are not in this build. ' + (has ? 'Your decks, Shared Double, Bond, Essence, yen, gear, outfits and sodas come with you.' : 'No cleared Chapter Two here yet: start with a balanced preset (Bond Lv 5, Shared Double, \u00a540).') + '</p>',
    [['Not now', function () { if (!SAVE.intro) leave(); }]].concat(has ? [['Fresh preset', function () { c3Begin(true); }], ['Continue my save', function () { c3Begin(false); }, 'hot']] : [['Start Chapter Three', function () { c3Begin(true); }, 'hot']])); }
function c3Station() { var b = [['Stay', null]]; if (SAVE.ch2 || (SAVE.dg && SAVE.dg.c2)) b.push(['Kitsune-Ch\u016b\u014d (Ch. 2)', function () { c3Leave(2); }]); b.push(['Kitsune Ridge (Ch. 1)', function () { c3Leave(1); }, 'hot']);
  dialog0('<b>Kitsune Bay Station \u00b7 Platform 2</b><p>Ride the Kitsune line inland? Cards, Bond, Essence, yen, gear and sodas come with you. Come back any time from <b>Menu \u203a Journal</b>.</p>', b); }
function c3Leave(n) { ev('world:c3:leave:' + n); if (n === 2) { SAVE.chapter = 2; if (typeof aoiDullExpire === 'function') aoiDullExpire(); SAVE.qa = ''; chSync(); $('#world').classList.remove('c3'); save(); c2Begin(false); return; }
  SAVE.chapter = 1; SAVE.qa = ''; W.dlg = true; fadeBlack(function () { W.dlg = false; intExit(true); chSync(); $('#world').classList.remove('c2', 'c2town', 'c3'); W.inRet = null; camera(true); save(); AU.music(wTrack()); toast('Back at Kitsune Ridge Academy.'); }); }
function c3Api() { return { on: chN() === 3, room: c2Room(), qa: '', seals: 0, S: chN() === 3 ? c2S() : null, w: C3W ? [C3W.w, C3W.h] : null, start: C3W ? C3W.start.slice() : null,
  cover: C3COVER.map(function (c) { return { id: c.id, k: c.k, at: c.at.slice() }; }), hides: C3W ? (C3W.hides || []).length : 0, crews: 0, sq: [], shops: [], krec: [], herbs: null,
  drop: CH3T ? CH3T.C2DROP : null, mini: DROPT.c3mini, boss: DROPT.c2boss, cine: function () { return null; }, final: function () { return null; }, tx: function (s) { return s; } }; }
