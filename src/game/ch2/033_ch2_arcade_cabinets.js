/* S2ARCFIGHT_BEGIN v6564-arcade */
/* v6.5.64 Game Center cabinet: SHONEN SHOWDOWN (2D fighter; first shipped under an old working name). v6564-arcade, v6566-shonen (Erik t569u).
 * Character select (six in-universe anime/game heroes on the cast models) -> arcade ladder of 5 matches, best of 3 rounds, 60 s timer.
 * v6566-shonen controls: D-pad left / right, swipe up anywhere to jump. AUTO-BLOCK: you guard on your own whenever you are not
 * attacking (no high / low; chip damage stays; a short lockout after an attack and enemy throws keep a rhythm).
 * Two buttons: ATTACK (tap; keep tapping for the P > P > K chain) and SPECIAL (tap = special, hold 0.4 s+ = charged move).
 * When the super bar is full SPECIAL glows and one tap fires the SUPER. The AI keeps its full move list.
 * Internal ids (fighter / ryo / aoi ...) are unchanged so saves and boards keep working.
 * Fighters are hand-posed skeleton models drawn every frame in each character's outfit. */
(function () {
  try {
  var root = typeof window !== 'undefined' ? window : this;
  var A = root.FFF_S2ARC = root.FFF_S2ARC || { v: 1 };
  A.GAMES = A.GAMES || {}; A.CABS = A.CABS || {};
  A.CABS.fighter = { n: 'Sh\u014dnen Showdown', jp: '\u5c11\u5e74\u5bfe\u6c7a', mqPx: 21, col: '#ff9a3a', body: '#22140e', mq: ['#4a1a06', '#140804'], deck: ['#3a2418', '#1a0e08'],
    tiers: [12000, 30000, 50000],
    seed: [['JIN', 1.45], ['NLS', 1.22], ['GDA', 1.04], ['MSA', 0.86], ['KNZ', 0.7], ['BAN', 0.55], ['TTS', 0.42], ['OGT', 0.3], ['PNT', 0.2], ['KDE', 0.12]],
    mqArt: function (p, x, y, w, h) { var g = p.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(255,120,40,.35)'); g.addColorStop(0.5, 'rgba(255,200,80,0)'); g.addColorStop(1, 'rgba(255,60,90,.35)'); p.fillStyle = g; p.fillRect(x, y, w, h);
      for (var i = 0; i < 9; i++) { p.fillStyle = 'rgba(255,' + (120 + i * 12) + ',40,.25)'; p.beginPath(); p.moveTo(x + 20 + i * 40, y + h); p.quadraticCurveTo(x + 30 + i * 40, y + h - 30 - (i % 3) * 10, x + 24 + i * 40, y + h - 50); p.quadraticCurveTo(x + 40 + i * 40, y + h - 20, x + 44 + i * 40, y + h); p.fill(); } } };

  var PI = Math.PI;
  /* ---------- the cast ---------- */
  var CH = {
    ryo: { n: 'RAVEN CROSS', full: 'The Shadow Disciple · Modern Realm', hp: 100, spd: 94, w: 1, skin: '#e6c0a4', hair: '#d8dce8', top: '#1c1828', top2: '#643298', shirt: '#14121c', pants: '#1a1822', shoe: '#1a1820', trim: '#9850e8', arm: '#1c1828', style: 'openjack', hd: 'tallspike', aura: '164,96,248',
      mv: { p: ['Shadow Jab', 4], p2: 'Phantom Cross', k: ['Crescent Sweep', 9], jk: 'Shadow Drop', sp: ['Veil Step', 11, 'ascent'], spf: ['Umbral Spear', 8, 'proj'], spu: ['Eclipse Rise', 10, 'rise'], su: ['Midnight Requiem', 30, 'fox'] },
      role: 'TECHNICAL · COUNTERFIGHTER', sty: { seq: 'ppk', pP: 'p', kP: 'k' }, stage: 'modern', where: 'Modern Realm · Vesper City' },
    aoi: { n: 'LADY REIKA', full: 'Lady Reika Hayabusa · Victorian Realm', hp: 95, spd: 100, w: 0.9, slim: 0.95, skin: '#f0c8a8', hair: '#121018', top: '#1e1620', top2: '#8a1c28', shirt: '#1e1620', pants: '#1a1822', shoe: '#221c24', trim: '#e83852', wrap: '#c82038', shin: '#2a222c', waist: 0.8, style: 'ninja', hd: 'ninja', aura: '232,56,82',
      mv: { p: ['Quick Slash', 4], p2: 'Reverse Cut', p3: 'Twin Flurry', k: ['Crescent Kick', 8], jk: 'Aerial Slash', sp: ['Shuriken Toss', 10, 'flip'], spf: ['Shadow Kunai Barrage', 7, 'proj'], spu: ['Rising Fang', 10, 'rise'], su: ['Crimson Tempest', 28, 'storm'] },
      role: 'FAST COMBOS · AGILE NINJA', sty: { seq: 'pppk', pP: 'p_palm', kP: 'k_high', pS: 0.85, kS: 0.9, nr: 0.85 }, stage: 'victorian', where: 'Victorian Realm · Hayabusa Shrine' },
    goda: { n: 'MAGNUS STEELBORNE', full: 'The Synthetic Vanguard · Steam-War Realm', hp: 120, spd: 67, w: 1.35, dw: 1.1, skin: '#e0b088', hair: '#141824', top: '#243046', top2: '#384660', shirt: '#1e222a', pants: '#2c303a', shoe: '#24201c', trim: '#f8a434', arm: '#8a7a56', arm2: '#564c34', fist: '#c89e4c', mech: 1, pad: 0.9, padCol: '#988864', waist: 0.7, style: 'cyborg', hd: 'visor', aura: '248,164,52',
      mv: { p: ['Ironbreaker', 6], k: ['Piston Smash', 12], jk: 'Falling Titan', sp: ['Steambreaker', 15, 'cline'], spf: ['Pressure Cannon', 13, 'dash'], spu: ['Hydraulic Uppercut', 12, 'rise'], su: ['Titanfall', 34, 'press'] },
      role: 'HEAVY · HARD TO STAGGER', sty: { seq: 'pk', pP: 'p_hammer', kP: 'k_stomp', tm: [1.25, 1.15, 1.12], po: 0.75 }, stage: 'steamwar', where: 'Steam-War Realm · Blackhaven' },
    nails: { n: 'LUCIEN DE VALMONT', full: 'The Velvet Marksman · Industrial Realm', hp: 108, spd: 100, w: 0.95, slim: 0.88, skin: '#ebd0b8', hair: '#e8e4d8', top: '#1c1624', top2: '#4e2870', shirt: '#f0ecf4', pants: '#1a1820', shoe: '#141218', trim: '#b478f8', arm: '#1c1624', waist: 0.74, wideLeg: 1.05, style: 'masque', hd: 'masque', aura: '188,124,255',
      mv: { p: ['Silver Shot', 4], p2: 'Double Tap', k: ['Aristocrat’s Kick', 9], jk: 'Aerial Salvo', sp: ['Ricochet Waltz', 11, 'heel'], spf: ['Twin Viper', 10, 'proj'], spu: ['Royal Ascension', 10, 'rise'], su: ['Grand Masquerade', 30, 'honor'] },
      role: 'PROJECTILE DUELIST · MOBILITY', sty: { seq: 'ppk', pP: 'p_fence', kP: 'k_side', pR: 52, kR: 78 }, stage: 'industrial', where: 'Industrial Realm · Viremont' },
    masa: { n: 'SON GENZŌ', full: 'The Wandering Dragon · Feudal Realm', hp: 104, spd: 90, w: 1.12, skin: '#dca47c', hair: '#141010', top: '#d86820', top2: '#b85014', shirt: '#1e3a6e', pants: '#222634', shoe: '#c8a070', sandal: 1, trim: '#2a5ec8', sleeve: 1.5, wideLeg: 1.3, waist: 0.9, style: 'kimono', hd: 'kasa', aura: '255,156,56',
      mv: { p: ['Dragon Fist', 5], p2: 'Mountain Breaker', k: ['Sky Dragon Kick', 10], jk: 'Falling Dragon', sp: ['Heaven Strike', 13, 'iai'], spf: ['Heaven Wave', 8, 'proj'], spu: ['Dragon Rising', 11, 'rise'], su: ['Thousand Dragon Fists', 32, 'shutter'] },
      role: 'AGGRESSIVE MARTIAL ARTIST', sty: { seq: 'ppk', pP: 'p_long', kP: 'k_push', pR: 48, kR: 66 }, stage: 'feudal', where: 'Feudal Realm · Hoshigawa' },
    jin: { n: 'SHŌN’RYU', full: 'The Dragon Emperor · Year 2140 Realm', hp: 110, spd: 88, w: 1.08, skin: '#9a6846', hair: '#121016', top: '#18141c', top2: '#a81c24', shirt: '#18141c', pants: '#1a1620', shoe: '#1c181e', trim: '#ffd048', arm: '#9a6846', style: 'openjack', hd: 'tallspike', aura: '255,204,64',
      mv: { p: ['Imperial Strike', 5], p2: 'Dragon Claw', p3: 'Emperor’s Wrath', k: ['Dragon Tail', 9], jk: 'Heaven’s Descent', sp: ['Dragon Flurry', 11, 'flurry'], spf: ['Imperial Dragon Wave', 9, 'proj'], spu: ['Dragon Emperor Ascension', 11, 'rise'], su: ['Dragon Throne Judgment', 32, 'comet'] },
      role: 'DRAGON POWERHOUSE · VILLAIN', sty: { seq: 'pppk', pP: 'p', kP: 'k', pS: 0.92, kS: 0.95 }, stage: 'year2140', where: 'Year 2140 Realm · Neo-Tokyo' }
  };
  /* gg259 commit 2: every CH entry knows its id so menu/select/title/figure draws resolve the v2 sprite sheet (no procedural fallback) */
  Object.keys(CH).forEach(function (k) { CH[k].id = k; });
  var ORDER = ['ryo', 'aoi', 'goda', 'nails', 'masa', 'jin'], LADDER = ['masa', 'aoi', 'goda', 'nails', 'ryo', 'jin'];
  /* v6568-hhsp: what each fighter's SUPER does (move list, VS screen) */
  var SUDESC = { fox: 'RUSH', storm: 'WHIRLWIND', press: 'GRAB', honor: 'COUNTER', shutter: 'DROP', comet: 'UPPERCUT', rush: 'RUSH', drop: 'DROP' };
  /* v6568-hhsp: super damage scale per kind (tuned with tools/hhsp/sim_specials.js so each challenger's win rates stay where they were) */
  var SUDM = { fox: 1, storm: 1, press: 0.8, honor: 1, shutter: 1, comet: 1 };
  /* sun1-lotus: mirror-match accent colours for the CPU side (same outfit, hair and body; only the trim / accent swaps) */
  var MIRROR = { ryo: { top2: '#1e48a0', trim: '#2a5ad0' }, aoi: { trim: '#e04a8a' }, goda: { trim: '#ff9a3a' }, nails: { trim: '#2aa86a' }, masa: { trim: '#c84a4a' }, jin: { trim: '#c82028' } };
  /* v6568-hhsp: the supers land far more often than the old shared rush did, so the bar fills slower (meter gain x k): about one SUPER per fighter per round */
  /* v6568-hhsp: CPU tuning. aiSp: SPECIAL use grows from lv0 to lv (reactive use from rl0), w = per fighter weight; poh = share of Ironclad's poise taken off
     hitstun; arc = special-use scale in the arcade cabinet ladder (AI level = stage there); lo = per fighter AI level offset when the CPU faces YOU (not CPU vs CPU), tuned by tools/hhsp/tune_ch1.js so each Chapter 1 challenger plays like live */
  var AIG = { lv0: 1, rl0: 2, lv: 4, k: 1, arc: 0.5, mid: 0, poh: 0.15, w: { ryo: 1, aoi: 1, goda: 1, nails: 1, masa: 1, jin: 1 }, lo: { ryo: -0.45, aoi: 1.2, goda: 0.43, nails: 1.55, masa: 1.4, jin: 0.15 } }; A.AIG = AIG;
  var SU_GAIN = { k: 0.5, blk: 0.3, blv: 0.05, pl: 1 }; /* blk: CPU guards on the super flash (+0.12 per AI level); pl: your supers' damage scale */
  /* v6568-hhsp (Erik t695u): STAR PERKS. One visible perk per star, per style. Stars 2-5 each carry one full step of power, stars 6-10 half a step
   * (matches the v6568-hhch2 10-star cap: +6/6/4% stats per star to 5, half that to 10). Every fighter's tier N is worth the same: the style
   * perks at 2-3 differ, 4-10 mirror each other. Keys: dm normals dmg, sd specials dmg, ud super dmg, mg meter gain, ah special armor hits,
   * iv special invuln (s), iw Iai window (s), rc normals reach (px), sp walk speed, hp max HP, ch extra chain taps, po less hitstun / push taken.
   * Fighters at the same star level stay even (tools/hhsp/sim_specials.js MODE=matrix). Hookup: C.hh.pst / C.hh.est = star level (1-10). */
  var P0 = { dm: 0, sd: 0, ud: 0, mg: 0, ah: 0, iv: 0, iw: 0, rc: 0, sp: 0, hp: 0, ch: 0, po: 0 };
  function T6(id) { var N = { ryo: ['Shadow Step', 'Umbral+', 'Focus', 'Veil Flow', 'Requiem Edge'], aoi: ['Quick Feet', 'Kunai+', 'Focus', 'Steady', 'Crimson Edge'], masa: ['Wanderer', 'Calm', 'Dragon Reach', 'Wave+', 'Ronin\u2019s Path'],
      nails: ['Footwork', 'Waltz+', 'Poise', 'Flow', 'Final Shot'], goda: ['Servo', 'Quake', 'Hull', 'Reactor', 'Overdrive'], jin: ['Imperial Step', 'Flurry+', 'Breath', 'Steady', 'Dragon\u2019s Edge'] }[id];
    var M = { ryo: [{ sp: 0.03 }, { sd: 0.06 }, { hp: 0.03 }, { mg: 0.06 }, { dm: 0.04 }], aoi: [{ sp: 0.03 }, { sd: 0.06 }, { mg: 0.06 }, { hp: 0.03 }, { dm: 0.04 }], masa: [{ hp: 0.03 }, { mg: 0.06 }, { rc: 3 }, { sd: 0.06 }, { dm: 0.04 }],
      nails: [{ sp: 0.03 }, { sd: 0.06 }, { hp: 0.03 }, { mg: 0.06 }, { dm: 0.04 }], goda: [{ sp: 0.03 }, { sd: 0.06 }, { hp: 0.03 }, { mg: 0.06 }, { dm: 0.04 }], jin: [{ sp: 0.03 }, { sd: 0.06 }, { mg: 0.06 }, { hp: 0.03 }, { dm: 0.04 }] }[id];
    return M.map(function (m, i) { return [N[i], pkTxt(m), m]; }); }
  function pkTxt(m) { var k = Object.keys(m)[0], v = m[k], pc = Math.round(v * 100) + '%';
    return { dm: 'Punches & kicks +' + pc + ' damage', sd: 'Specials +' + pc + ' damage', ud: 'Super +' + pc + ' damage', mg: 'Super bar fills ' + pc + ' faster', ah: 'Special shrugs off ' + v + ' more hit' + (v > 1 ? 's' : ''),
      iv: 'Special untouchable ' + Math.round(v * 1000) + ' ms longer', iw: 'Counter window ' + Math.round(v * 1000) + ' ms longer', rc: 'Punches & kicks reach +' + v, sp: 'Walk ' + pc + ' faster', hp: 'Max HP +' + pc, ch: 'Combo +' + v + ' tap' + (v > 1 ? 's' : ''), po: 'Flinches ' + pc + ' less' }[k]; }
  var PK2 = { /* stars 2-5: [name, mods] (full steps) */
    ryo: [['Veil Spirit', { mg: 0.12 }], ['Phase Guard', { iv: 0.08 }], ['Shadow Combo', { dm: 0.08 }], ['Requiem+', { ud: 0.12 }]],
    aoi: [['Kunai Chain', { ch: 1 }], ['Crimson Veil', { iv: 0.08 }], ['Hayabusa Edge', { dm: 0.08 }], ['Tempest+', { ud: 0.12 }]],
    masa: [['Dragon Reach', { rc: 6 }], ['Mountain Calm', { iw: 0.12 }], ['Heaven Strike+', { sd: 0.12 }], ['Dragon Fists+', { ud: 0.12 }]],
    nails: [['Silver Aim', { rc: 6 }], ['Velvet Poise', { ah: 1 }], ['Duelist', { dm: 0.08 }], ['Masquerade+', { ud: 0.12 }]],
    goda: [['Iron Serum', { po: 0.12 }], ['Steam Core', { ah: 1 }], ['Hydraulic Fist', { dm: 0.08 }], ['Titanfall+', { ud: 0.12 }]],
    jin: [['Imperial Chain', { ch: 1 }], ['Flurry Guard', { iv: 0.08 }], ['Dragon Claw', { dm: 0.08 }], ['Judgment+', { ud: 0.12 }]] };
  var PERKS = {}; Object.keys(PK2).forEach(function (id) { PERKS[id] = PK2[id].map(function (q) { return [q[0], pkTxt(q[1]), q[1]]; }).concat(T6(id)); }); /* PERKS[id][i] = perk at star i + 2 */
  function perkOf(id, st) { var o = {}, q, L = PERKS[id] || [], n = Math.max(1, Math.min(10, Math.floor(st || 1))); for (q in P0) o[q] = 0;
    for (var i = 2; i <= n; i++) { var e = L[i - 2]; if (e) for (q in e[2]) o[q] += e[2][q]; } o.st = n; o.last = n > 1 && L[n - 2] ? L[n - 2][0] : ''; return o; }
  /* GG-259: Unified SS_MODS effect aggregator (shared by player & rival CPUs) */
  function modFxOf(id, overrideIds) {
    var o = { atkMult: 1, defMult: 1, hpMult: 1, spdMult: 1, spdFloor: 0, jumpMult: 1, poise: 0,
      counterSp: 0, counterCrit: 1, chainStartup: 0, chainDmg: 0, shotCadence: 0, shotDmg: 0, shotChip: -1,
      openerTime: 0, openerCrit: 1, closeMeter: 0, closeDist: 95, projDef: 0, airRiseDmg: 0, atkDef: 0,
      mg: 0, sd: 0, ud: 0, rc: 0, spdStart: 0, spRec: 0 };
    var SS = root.FFF_SS; if (!SS || !SS.eqMods) return o;
    var list = SS.eqMods(id, overrideIds);
    list.forEach(function (m) {
      var x = m && m.fx; if (!x) return;
      if (x.atkMult) o.atkMult *= x.atkMult;
      if (x.defMult) o.defMult *= x.defMult;
      if (x.hpMult) o.hpMult *= x.hpMult;
      if (x.spdMult) o.spdMult *= x.spdMult;
      if (x.spdFloor) o.spdFloor = Math.max(o.spdFloor, x.spdFloor);
      if (x.jumpMult) o.jumpMult *= x.jumpMult;
      if (x.poise) o.poise += x.poise;
      if (x.counterSp) o.counterSp += x.counterSp;
      if (x.counterCrit && x.counterCrit > o.counterCrit) o.counterCrit = x.counterCrit;
      if (x.chainStartup) o.chainStartup += x.chainStartup;
      if (x.chainDmg) o.chainDmg += x.chainDmg;
      if (x.shotCadence) o.shotCadence += x.shotCadence;
      if (x.shotDmg) o.shotDmg += x.shotDmg;
      if (x.shotChip === 0) o.shotChip = 0;
      if (x.openerTime) { o.openerTime = x.openerTime; o.openerCrit = Math.max(o.openerCrit, x.openerCrit || 1); }
      if (x.closeMeter) { o.closeMeter += x.closeMeter; if (x.closeDist) o.closeDist = x.closeDist; }
      if (x.projDef) o.projDef += x.projDef;
      if (x.airRiseDmg) o.airRiseDmg += x.airRiseDmg;
      if (x.atkDef) o.atkDef += x.atkDef;
      if (x.mg) o.mg += x.mg;
      if (x.sd) o.sd += x.sd;
      if (x.ud) o.ud += x.ud;
      if (x.rc) o.rc += x.rc;
      if (x.spdStart) o.spdStart += x.spdStart;
      if (x.spRec) o.spRec += x.spRec;
    });
    return o;
  }
    /* v6568-hhsp: balance scale per fighter (HP, all damage, walk speed), tuned with tools/hhsp/tune.js so every pair is 45-55 at stars 1 / 3 / 5 / 10 */
  /* v6568-hhsp: MATCHUP TRIM. The perks are an equal budget per tier, but six different styles still have rock-paper-scissors matchups (armor vs
     pokes, speed vs armor...). MU[star]['a>b'] = x trims damage in that pairing only: a deals x e^x to b, b deals x e^-x to a (|x| <= 0.40; most pairs stay inside 0.35).
     Tuned by tools/hhsp/tune.js (sim: every pair 45-55 % at stars 1 / 3 / 5 / 10), linear between anchors; the handheld uses the two fighters' mean star. */
  var MU = {"1":{"ryo>aoi":-0.014,"ryo>goda":0.234,"ryo>nails":0.137,"ryo>masa":0.13,"ryo>jin":0.092,"aoi>goda":0.258,"aoi>nails":0.152,"aoi>masa":0.14,"aoi>jin":0.083,"goda>nails":-0.13,"goda>masa":-0.146,"goda>jin":-0.163,"nails>masa":-0.011,"nails>jin":-0.039,"masa>jin":-0.048},"3":{"ryo>aoi":0.049,"ryo>goda":0.321,"ryo>nails":0.024,"ryo>masa":0.251,"ryo>jin":0.229,"aoi>goda":0.279,"aoi>nails":0.035,"aoi>masa":0.234,"aoi>jin":0.158,"goda>nails":-0.318,"goda>masa":-0.087,"goda>jin":-0.064,"nails>masa":0.292,"nails>jin":0.166,"masa>jin":-0.032},"5":{"ryo>aoi":0.16,"ryo>goda":0.35,"ryo>nails":0.132,"ryo>masa":0.25,"ryo>jin":0.35,"aoi>goda":0.181,"aoi>nails":-0.006,"aoi>masa":0.154,"aoi>jin":0.176,"goda>nails":-0.271,"goda>masa":-0.179,"goda>jin":-0.031,"nails>masa":0.349,"nails>jin":0.266,"masa>jin":-0.043},"10":{"ryo>aoi":0.174,"ryo>goda":0.35,"ryo>nails":0.121,"ryo>masa":0.271,"ryo>jin":0.4,"aoi>goda":0.14,"aoi>nails":-0.022,"aoi>masa":0.101,"aoi>jin":0.193,"goda>nails":-0.172,"goda>masa":-0.202,"goda>jin":-0.065,"nails>masa":0.322,"nails>jin":0.268,"masa>jin":-0.033}};
  function muOf(a, b, st) { if (a === b) return 1; st = Math.max(1, Math.min(10, st || 1)); var ks = [1, 3, 5, 10], i = 0; while (i < 2 && st > ks[i + 1]) i++;
    var f = (st - ks[i]) / (ks[i + 1] - ks[i]); function x(s) { var M = MU[s] || {}; return M[a + '>' + b] != null ? M[a + '>' + b] : M[b + '>' + a] != null ? -M[b + '>' + a] : 0; }
    return Math.exp(Math.max(-0.40, Math.min(0.40, x(ks[i]) + (x(ks[i + 1]) - x(ks[i])) * f))); }
  A.MU = MU; A.muOf = muOf;
  A.FIGHT_CAST = CH; A.SUDESC = SUDESC; A.SUDM = SUDM; A.SU_GAIN = SU_GAIN; A.PERKS = PERKS; A.perkOf = perkOf;

  /* v6568-cheats (ported onto the hhsp2 fighter): generic one-shot glitch/scanline tell.
     Any cheat can fire it: set F.glT (+ optional F.glLabel), or call FFF_CHEATS.tell(g, F, t, { k, label, flicker, col, dur, txt }).
     REWIND can pass an explicit k + label without owning Double Shot. Specials (Moonfall Heel, Kitsune Ascent,
     Iai, Boiler Line, Lotus Flip, Lotus Veil, Crescent Kick) are untouched. */
  var CHEAT_TELL = 0.7;
  function cheatTell(g, F, t, opt) {
    if (!g || !F) return;
    opt = opt || {};
    var k = opt.k != null ? opt.k : (F.glT > 0 ? F.glT / (opt.dur || CHEAT_TELL) : 0);
    if (!(k > 0)) return;
    var flicker = opt.flicker != null ? !!opt.flicker : !!F.ai;
    var label = opt.label != null ? opt.label : (F.glLabel || (F.ai ? 'CHEAT CODE?!' : ''));
    var col = opt.col || (F.ai ? '#ff5ac8' : '#7aff9a');
    var sd = Math.floor((t || 0) * 22), cv = g.canvas, x0 = Math.round(F.x - 46), y0 = Math.round(F.y - 150), w = 92, h = 156;
    if (flicker) {
      /* 4 sliced blit + every-6px lines: same glitch look, under the 1.5ms tell budget on headless swiftshader (7 self-drawImage + y+=3 was ~1.6ms extra). */
      for (var i = 0; i < 4; i++) { var sy = y0 + ((i * 37 + sd * 13) % Math.max(8, h - 8)), sh = 3 + ((i * 5 + sd) % 8), off = (((sd + i * 7) % 5) - 2) * 9 * (0.4 + k);
        try { g.drawImage(cv, x0, sy, w, sh, x0 + off, sy, w, sh); } catch (eG) {}
        g.fillStyle = i % 2 ? 'rgba(0,255,230,' + 0.3 * k + ')' : 'rgba(255,40,140,' + 0.3 * k + ')'; g.fillRect(x0 + off, sy, w, sh); }
      g.fillStyle = 'rgba(0,0,0,' + (0.3 * k) + ')'; for (var y = y0; y < y0 + h; y += 6) g.fillRect(x0, y, w, 1);
    }
    if (label) {
      try {
        if (opt.txt) opt.txt(g, label, F.x, F.y - 172 - (1 - k) * 6, 12, col);
        else { g.save(); g.fillStyle = col; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText(label, F.x, F.y - 172 - (1 - k) * 6); g.restore(); }
      } catch (eT) {}
    }
  }
  try { root.FFF_CHEATS = root.FFF_CHEATS || {}; root.FFF_CHEATS.tell = cheatTell; root.FFF_CHEATS.TELL = CHEAT_TELL; } catch (eCT) {}

  A.GAMES.fighter = function (K, C) {
    var rr = K.rr, txt = K.txt, otxt = K.otxt, ell = K.ell, poly = K.poly, glow = K.glow, tone = K.tone, drum = K.drum, now = K.now, SW = K.SW, SH = K.SH, INK = K.INK, clamp = K.clamp, mono = K.mono;
    var GY = 430, X0 = 26, X1 = SW - 26;
    var G = { score: 0, stage: 0, stageWord: 'MATCH', stages: [], how: ['Pick a fighter, beat the other five', '\u25c0 \u25b6 walk \u00b7 swipe up anywhere to jump', 'You block on your own when not attacking', 'ATTACK: keep tapping for a 3-hit combo', 'SPECIAL: tap for a special, hold to charge', 'Bar full? SPECIAL glows: tap for SUPER', 'Careful up close: they can grab you'],
      panel: { stick: { x: 92, y: 722, r: 56, c: '#ff9a3a', dpad: 1 }, btns: [{ k: 'a', x: 240, y: 728, r: 44, l: 'ATTACK', c: '#ffd860', sub: 'tap \u00b7 combo', fs: 14 }, { k: 'sp', x: 336, y: 700, r: 44, l: 'SPECIAL', lf: function () { return P && P.meter >= 100 && phase === 'fight' ? 'SUPER' : 'SPECIAL'; }, c: '#5ad8ff', sub: 'tap \u00b7 hold', fs: 13,
        glow: function () { return !!(P && P.meter >= 100 && (phase === 'fight' || phase === 'pre')); }, gc: '255,90,200', gcol: '#ff5ac8', ring: function () { return spHold >= 0 && phase === 'fight' ? Math.min(1, spHold / CHG) : 0; } }] } };
    G.endLine = 'Champion of the Neon Game Center.';
    /* v6566-handheld (GGD-93): C.hh = one match on the Kitsune BOY handheld { me, foe, lv (AI level), pk / ph / ps (your fighter's star boost: damage / hp / speed), dbl ('p' / 'e': DOUBLE SHOT), title, on(ev) } */
    var HH = C && C.hh || null;
    var phase, sel = 0, selT = 0, stageSel = 0, pickedStage = null, P = null, E = null, rnd = 1, wins, rT, roundT, fx, proj, shake, slow, combo, comboT, msg, msgT, bgL = {}, buf = null, bufT = 0, lad = [], sw = {}, freeze = 0, superFlash = 0;
    /* v6566-shonen: SPECIAL hold timer (-1 = up), queued swipe jump, lockout after an attack before auto-block is back */
    G.suStats = {}; /* v6568-hhsp: per fighter [supers fired, landed, blocked] (sim / tests) */
    var spHold = -1, jumpQ = 0, jumpDir = 0, CHG = 0.4, LOCK = 0.14;
    /* v6568-cheats: DOUBLE SHOT = once per match, fire SUPER before the bar is full (DS_MIN+). Wrappers below; no edits to specials. */
    var DS_MIN = 30, DS_TELL = 0.7;
    function dsCan(F) { return !!(F && F.dbl && !F.dsUsed && phase === 'fight' && F.hp > 0 && F.meter >= DS_MIN && F.meter < 100); }
    function dsEarly(F) { if (!dsCan(F)) return false; F.dsUsed = 1; F.glT = DS_TELL; F.glLabel = F.ai ? 'CHEAT CODE?!' : 'DOUBLE SHOT'; G._dsN = (G._dsN | 0) + 1; F.dsN = (F.dsN | 0) + 1;
      if (F.ai) { tone(140, now(), 0.2, 'sawtooth', 0.05); tone(1700, now() + 0.05, 0.06, 'square', 0.04); tone(620, now() + 0.12, 0.06, 'square', 0.04); } else { tone(880, now(), 0.08, 'square', 0.05); tone(1320, now() + 0.07, 0.12, 'square', 0.05); }
      return true; }

    /* ---------- poses: angles (0 = down, + = toward the front), hip height ---------- */
    var POSE = {
      idle: { hip: 52, lean: 0.06, fa: [0.9, 2.3], ba: [0.55, 2.1], fl: [0.28, -0.08], bl: [-0.26, 0.04] },
      walk: { hip: 52, lean: 0.1, fa: [0.9, 2.3], ba: [0.55, 2.1], fl: [0.28, -0.08], bl: [-0.26, 0.04] },
      crouch: { hip: 30, lean: 0.32, fa: [1.0, 2.4], ba: [0.6, 2.2], fl: [1.35, -0.25], bl: [0.5, -1.2] },
      jump: { hip: 54, lean: 0.12, fa: [1.2, 2.4], ba: [0.6, 2.0], fl: [1.3, -0.3], bl: [0.7, -1.0] },
      p: { hip: 52, lean: 0.18, fa: [1.57, 1.6], ba: [0.6, 2.2], fl: [0.36, -0.06], bl: [-0.34, 0.04] },
      k: { hip: 54, lean: -0.32, fa: [0.9, 2.2], ba: [-0.2, 1.4], fl: [1.85, 1.75], bl: [-0.15, 0.02] },
      ck: { hip: 24, lean: 0.25, fa: [1.0, 2.2], ba: [0.1, 1.0], fl: [1.5, 1.5], bl: [0.6, -1.3] },
      jk: { hip: 54, lean: -0.1, fa: [1.2, 2.2], ba: [0.4, 1.8], fl: [1.0, 0.8], bl: [0.6, -1.1] },
      block: { hip: 50, lean: -0.08, fa: [0.6, 2.9], ba: [0.4, 2.8], fl: [0.24, -0.06], bl: [-0.32, 0.06] },
      cblock: { hip: 30, lean: 0.1, fa: [0.7, 2.9], ba: [0.5, 2.8], fl: [1.35, -0.25], bl: [0.5, -1.2] },
      hit: { hip: 50, lean: -0.42, fa: [-0.4, -0.1], ba: [-0.7, -0.3], fl: [0.4, 0.1], bl: [-0.1, 0.1], hd: -0.3 },
      down: { hip: 12, lean: -1.45, fa: [-1.5, -1.5], ba: [-1.8, -1.6], fl: [1.5, 1.5], bl: [1.3, 1.4], hd: -0.2 },
      proj: { hip: 50, lean: 0.24, fa: [1.57, 1.57], ba: [1.45, 1.62], fl: [0.5, -0.1], bl: [-0.45, 0.06] },
      rise: { hip: 64, lean: -0.08, fa: [3.0, 3.05], ba: [0.4, 1.8], fl: [0.7, -0.3], bl: [-0.1, -0.2] },
      dash: { hip: 46, lean: 0.62, fa: [1.3, 0.6], ba: [0.2, 1.2], fl: [0.9, -0.2], bl: [-0.7, -0.1] },
      slide: { hip: 18, lean: -0.9, fa: [-0.6, -0.4], ba: [-1.2, -0.8], fl: [1.62, 1.6], bl: [1.2, 0.4] },
      win: { hip: 54, lean: -0.05, fa: [3.0, 3.1], ba: [0.3, 1.9], fl: [0.2, -0.04], bl: [-0.2, 0.04] },
      lose: { hip: 34, lean: 0.6, fa: [0.2, 0.1], ba: [0.1, 0.0], fl: [1.2, -0.3], bl: [0.9, -1.4], hd: 0.4 },
      lift: { hip: 50, lean: -0.12, fa: [3.05, 3.1], ba: [2.9, 3.0], fl: [0.4, -0.1], bl: [-0.4, 0.06] }, /* v6568-hhsp: Steam Press hold */
      slam: { hip: 40, lean: 0.7, fa: [1.9, 1.2], ba: [1.7, 1.1], fl: [0.7, -0.4], bl: [-0.6, 0.1] },
      counter: { hip: 48, lean: -0.15, fa: [2.2, 2.6], ba: [0.3, 2.4], fl: [0.36, -0.06], bl: [-0.4, 0.04] },
      /* v6568-hhsp (Erik t697u): each style punches and kicks its own way (same skeleton, pose-only) */
      p_palm: { hip: 47, lean: 0.28, fa: [1.72, 1.85], ba: [0.5, 2.3], fl: [0.55, -0.12], bl: [-0.48, 0.06] }, /* Blue Lotus: low open-palm thrust */
      k_high: { hip: 56, lean: -0.52, fa: [1.0, 2.4], ba: [-0.3, 1.2], fl: [2.35, 2.3], bl: [-0.1, 0.02] }, /* Blue Lotus: head-high kick */
      p_long: { hip: 45, lean: 0.38, fa: [1.6, 1.6], ba: [0.25, 1.5], fl: [0.8, -0.22], bl: [-0.8, 0.0] }, /* The Ronin: deep-stance long jab */
      k_push: { hip: 52, lean: -0.24, fa: [0.8, 2.2], ba: [0.2, 1.8], fl: [1.64, 1.6], bl: [-0.2, 0.04] }, /* The Ronin: straight push kick */
      p_fence: { hip: 47, lean: 0.5, fa: [1.62, 1.6], ba: [-2.0, -2.7], fl: [0.95, -0.3], bl: [-0.82, 0.1] }, /* Masque: fencer's thrust, back hand raised */
      k_side: { hip: 54, lean: -0.64, fa: [0.6, 2.0], ba: [-0.4, 1.0], fl: [1.96, 1.96], bl: [-0.05, 0.0] }, /* Masque: long side kick */
      p_hammer: { hip: 50, lean: 0.3, fa: [2.5, 1.5], ba: [0.5, 2.0], fl: [0.4, -0.06], bl: [-0.36, 0.04] }, /* Ironclad: overhand hammer fist */
      k_stomp: { hip: 50, lean: 0.06, fa: [0.9, 2.3], ba: [0.6, 2.1], fl: [1.3, 0.25], bl: [-0.3, 0.04] }, /* Ironclad: knee stomp */
      p_alt: { hip: 50, lean: 0.2, fa: [0.7, 2.0], ba: [1.57, 1.6], fl: [0.36, -0.06], bl: [-0.34, 0.04] }, /* Long Fang: the other fist (chain punches) */
      k_spin: { hip: 56, lean: -0.44, fa: [1.4, 1.8], ba: [-0.6, 0.4], fl: [2.05, 1.85], bl: [0.1, -0.1], hd: -0.15 }, /* Long Fang: spinning kick */
      iai: { hip: 39, lean: 0.04, fa: [1.02, 2.78], ba: [0.42, 1.45], fl: [0.95, -0.22], bl: [-0.92, -0.05], hd: 0.12 }, /* v6568-hhsp2 (Erik t844u): Iai Counter guard stance: front forearm raised as a shield, back hand on the hilt at the hip, legs braced wide and low */
      iaiS: { hip: 42, lean: 0.48, fa: [1.72, 1.62], ba: [-0.55, -1.05], fl: [1.12, -0.32], bl: [-1.02, 0.02] }, /* the counter strike, straight out of the stance: a lunging draw-cut */
      asc0: { hip: 34, lean: 0.38, fa: [0.35, 0.55], ba: [1.1, 2.3], fl: [1.3, -0.25], bl: [-0.55, -0.95] }, /* v6568-hhsp2 Kitsune Ascent: coiled low, fist by the knee */
      asc: { hip: 62, lean: -0.06, fa: [2.82, 3.08], ba: [1.55, 2.65], fl: [0.32, -0.42], bl: [0.05, -0.62] }, /* rising: one fist straight up, the other arm across the chest, legs tucked together for the spin */
      flipT: { hip: 52, lean: 0.35, fa: [1.3, 2.7], ba: [1.1, 2.5], fl: [1.95, 0.35], bl: [1.75, 0.15] }, /* Lotus Flip / Moonfall Heel: tucked somersault */
      flipK: { hip: 46, lean: -0.45, fa: [0.9, 2.2], ba: [-0.4, 0.6], fl: [1.62, 1.6], bl: [0.9, -0.5] }, /* Lotus Flip: lands out of the flip with the front leg shot straight forward at hip height */
      heel0: { hip: 36, lean: 0.3, fa: [0.6, 1.8], ba: [-0.3, 0.3], fl: [1.1, -0.35], bl: [-0.6, -1.0] }, /* Moonfall Heel: crouched spring */
      heelU: { hip: 54, lean: -0.38, fa: [1.2, 1.6], ba: [-1.4, -1.0], fl: [2.95, 3.05], bl: [-0.1, -0.35] }, /* leg raised straight overhead at the top of the jump */
      heelD: { hip: 52, lean: 0.22, fa: [1.6, 2.2], ba: [-1.6, -1.2], fl: [1.55, 0.95], bl: [-0.2, -0.6] }, /* the heel chops down onto the foe */
      clineW: { hip: 46, lean: -0.12, fa: [-0.5, 0.3], ba: [0.6, 1.9], fl: [0.55, -0.15], bl: [-0.5, 0.0] }, /* Boiler Line: arm cocked back, weight back */
      clineA: { hip: 48, lean: 0.34, fa: [1.6, 1.57], ba: [0.1, 1.0], fl: [0.85, -0.35], bl: [-0.75, -0.25] }, /* running, clothesline arm straight out at shoulder height */
      clineB: { hip: 50, lean: 0.34, fa: [1.6, 1.57], ba: [-0.2, 0.7], fl: [-0.25, -0.95], bl: [0.55, -0.05] },
      clineE: { hip: 44, lean: 0.18, fa: [1.75, 1.7], ba: [0.2, 1.2], fl: [0.9, -0.3], bl: [-0.85, 0.0] }, /* skids to a stop, arm still out */
    };
    function lerpPose(a, b, k) { var o = { hip: a.hip + (b.hip - a.hip) * k, lean: a.lean + (b.lean - a.lean) * k, hd: (a.hd || 0) + ((b.hd || 0) - (a.hd || 0)) * k };
      ['fa', 'ba', 'fl', 'bl'].forEach(function (q) { o[q] = [a[q][0] + (b[q][0] - a[q][0]) * k, a[q][1] + (b[q][1] - a[q][1]) * k]; }); return o; }
    function limb(g, x, y, a1, a2, l1, l2, w, col, f, sleeve) { var x1 = x + Math.sin(a1) * l1 * f, y1 = y + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2 * f, y2 = y1 + Math.cos(a2) * l2;
      g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = w + 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      if (sleeve) { g.lineWidth = w * sleeve + 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); }
      g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      if (sleeve) { g.lineWidth = w * sleeve; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); } return [x2, y2, x1, y1]; }
    function fist(g, x, y, r, c) { ell(g, x, y, r, r, c, 2.5); }
    /* ---------- one fighter, drawn from its pose ---------- */
    /* v6568-hhsp (Erik t695u/t697u): same skeleton + poses, better joined: legs tuck under a pants seat at the hip, the back arm starts
       under the torso, the front arm has a shoulder cap, a neck links the head, heads are turned 3/4 toward the foe. No images, no allocations
       beyond what the old figure made (paths are drawn straight onto the context). */
    function quad(g, a, b, c2, d, e, h, i, j, fill, lw) { g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d); g.lineTo(e, h); g.lineTo(i, j); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } }
    function seg(g, x1, y1, x2, y2, w, col) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
    /* forearm wraps / sleeve bands: short cross ticks along a segment */
    function wraps(g, x1, y1, x2, y2, n, w, col) { var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L * w, ny = dx / L * w; g.strokeStyle = col; g.lineWidth = 1.6; g.beginPath();
      for (var i = 1; i <= n; i++) { var k = i / (n + 1), px = x1 + dx * k, py = y1 + dy * k; g.moveTo(px - nx, py - ny); g.lineTo(px + nx + dx / L * 2, py + ny + dy / L * 2); } g.stroke(); }
    /* GG-259: SF2 Turbo 16-bit transparent sprite-sheet renderer (13 frames per champion, strict 4-shade DMG on Kitsune BOY) */
    function ssFrameName(F, t) {
      if (!F) return 'idle_0';
      if (F.st === 'down') return 'ko';
      if (F.st === 'hit') return 'hitstun';
      if (F.st === 'block') return 'block';
      if (F.st === 'jump' || (F.air && F.st !== 'atk')) return 'jump';
      if (F.st === 'walk') return ((Math.floor((F.walkD || 0) / 15) % 2) === 0) ? 'walk_0' : 'walk_1'; /* C4: planted feet, cadence follows distance moved */
      if (F.st === 'atk') {
        var m = F.mv || {};
        if (m.sup || m.k === 'su') return 'super';
        if (m.k === 'sp' || m.k === 'spf' || m.k === 'spu') return 'special';
        if (m.k === 'k' || m.k === 'ck' || m.k === 'jk') return 'kick';
        if ((F.chainN | 0) >= 2) return 'chain';
        return 'jab';
      }
      return ((Math.floor((t || 0) * 3.2 + (F.ai ? 0.5 : 0)) % 2) === 0) ? 'idle_0' : 'idle_1';
    }
    function drawSheetFighter(g, F, t, sc, isLcd) {
      var SS = root.FFF_SS, id = (F.c && F.c.id) || F.id;
      if (!SS || !SS.SPR_META || !SS.SPR_META[id]) return false;
      var meta = SS.SPR_META[id];
      var useGb = !!(isLcd || HH);
      var img = useGb ? (SS.gbSheet(meta.sheet) || SS.loadImg(meta.sheet)) : SS.loadImg(meta.sheet);
      if (!img) return false;
      var ready = img.tagName === 'CANVAS' ? (img.width > 0) : (img.complete && img.naturalWidth > 0);
      if (!ready) return false;
      var fn = F._ssFrame || ssFrameName(F, t);
      var fr = meta.frames[fn] || meta.frames.idle_0;
      if (!fr) return false;
      var k = (sc || 1) * 1.32;
      var dw = Math.round(fr.w * k), dh = Math.round(fr.h * k);
      var fx0 = Math.round(fr.fx * k), fy0 = Math.round(fr.fy * k);
      var f = F.face || 1;
      g.save();
      g.imageSmoothingEnabled = false;
      var shY = F.air ? Math.max(0, GY - F.y) : 0;
      var shScale = Math.max(0.45, 1 - shY / 260);
      g.fillStyle = useGb ? 'rgba(15,56,15,0.45)' : 'rgba(8,6,14,0.42)';
      g.beginPath(); g.ellipse(F.x, F.y + shY + 2, 30 * (sc || 1) * shScale, 7 * (sc || 1) * shScale, 0, 0, PI * 2); g.fill();
      g.translate(F.x, F.y);
      if (f < 0) g.scale(-1, 1);
      if (F.flash > 0) g.filter = useGb ? 'brightness(1.4)' : 'brightness(2.1)';
      g.drawImage(img, fr.x, fr.y, fr.w, fr.h, -fx0, -fy0, dw, dh);
      g.filter = 'none';
      if (F.flash > 0) { /* C4: impact flash on the hit defender: white in the Arcade, brightest DMG shade on Kitsune BOY */
        var fc = flashSpr(img, fr, useGb); if (fc) g.drawImage(fc, -fx0, -fy0, dw, dh);
        if (useGb && fc) { /* C4: 1-pixel brightest-shade rim so the inverted flash silhouette reads against dark background art too */
          g.globalAlpha = 1; for (var fo = 0; fo < 4; fo++) { var fdx = fo === 0 ? -1 : fo === 1 ? 1 : 0, fdy = fo === 2 ? -1 : fo === 3 ? 1 : 0; var fr_ = flashRim(fc); if (fr_) g.drawImage(fr_, -fx0 + fdx, -fy0 + fdy); }
          g.drawImage(fc, -fx0, -fy0, dw, dh); } }

      g.restore();
      F.hand = [F.x + f * dw * 0.38, F.y - dh * 0.62];
      F.footP = [F.x + f * dw * 0.32, F.y - dh * 0.22];
      F.headP = [F.x, F.y - dh * 0.88];
      return true;
    }
    var FLASHC = {}, FLASHR = {};
    function flashRim(fc) { try { if (FLASHR[fc]) return FLASHR[fc]; var c = document.createElement('canvas'); c.width = fc.width; c.height = fc.height; var q = c.getContext('2d'); q.drawImage(fc, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#9bbc0f'; q.fillRect(0, 0, c.width, c.height); FLASHR[fc] = c; return c; } catch (e) { return null; } }
    function flashSpr(img, fr, gb) {
      try { var key = (img.src || 'c') + '|' + fr.x + ',' + fr.y + '|' + (gb ? 1 : 0) + '|' + (img.width || img.naturalWidth); if (FLASHC[key]) return FLASHC[key];
        var c = document.createElement('canvas'); c.width = fr.w; c.height = fr.h; var q = c.getContext('2d'); q.drawImage(img, fr.x, fr.y, fr.w, fr.h, 0, 0, fr.w, fr.h);
        q.globalCompositeOperation = 'source-in'; q.fillStyle = gb ? '#0f380f' : '#ffffff'; q.fillRect(0, 0, fr.w, fr.h); /* C4: Kitsune BOY impact flash = inverted darkest DMG shade (high contrast on the light LCD floor) */ FLASHC[key] = c; return c;
      } catch (e) { return null; } }
    function drawFighter(g, F, t, scale) {
      if (drawSheetFighter(g, F, t, scale, !!HH)) return;
      return drawFighterSkel(g, F, t, scale);
    }
    function drawFighterSkel(g, F, t, scale) {
      var c = F.c, ps = F.pose, f = F.face, w = c.dw || c.w, sc = scale || 1, hurt = F.flash > 0, rx = F.rx || 0, spx = F.spx || 0;
      g.save(); g.translate(F.x, F.y); g.scale(sc, sc);
      ell(g, 0, 0, 30 * w, 6, 'rgba(0,0,0,.35)', 0);
      if (rx) { g.translate(0, -50); g.rotate(rx * f); g.translate(0, 50); } if (spx) g.scale(spx, 1); /* v6568-hhsp2: somersaults turn the whole figure about its middle; spins squash it */
      var hip = -ps.hip, lean = ps.lean, TL = 40, ux = Math.sin(lean) * f, uy = -Math.cos(lean), px = -uy * f, py = ux * f;
      var sx = ux * TL, sy = hip + uy * TL;
      var tw = 13 * w * (c.slim || 1), lw = 11 * Math.sqrt(w) * (c.slim || 1), aw = 9 * Math.sqrt(w) * (c.slim || 1), LL = 25, sk = hurt ? '#fff' : c.skin;
      var top = hurt ? '#fff' : c.top, pants = hurt ? '#fff' : c.pants, arm = hurt ? '#fff' : (c.arm || top), arm2 = hurt ? '#fff' : (c.arm2 || arm);
      var lwP = lw * (c.wideLeg || 1);
      /* joints: 3/4 view, the front side is a little wider */
      var fsx = sx + px * tw * 0.62, fsy = sy + py * tw * 0.62 + 5, bsx = sx - px * tw * 0.5, bsy = sy - py * tw * 0.5 + 5;
      var fhx = px * tw * 0.36, fhy = hip + py * tw * 0.36, bhx = -px * tw * 0.3, bhy = hip - py * tw * 0.3;
      /* back arm (under the torso) + back leg */
      var bh = limb(g, bsx, bsy, ps.ba[0], ps.ba[1], 19, 19, aw, shade(c.arm2 && !hurt ? arm2 : arm), f); fist(g, bh[0], bh[1], 5.5 * Math.sqrt(w), hurt ? '#fff' : (c.fist2 || c.skin));
      if (c.wrap && !hurt) wraps(g, bh[2], bh[3], bh[0], bh[1], 3, aw * 0.5, c.wrap);
      if (c.mech && !hurt) mechJ(g, bh, c, 0.75);
      var bl = limb(g, bhx, bhy, ps.bl[0], ps.bl[1], LL, LL, lwP, shade(pants), f); shoe(g, bl[0], bl[1], f, c.shoe, c.sandal);
      if (c.mech && !hurt) mechJ(g, bl, c, 0.75);
      if (c.shin && !hurt) wraps(g, bl[2], bl[3], bl[0], bl[1], 3, lwP * 0.5, c.shin);
      /* front leg, before the torso so the hip seat covers its top */
      var fl = limb(g, fhx, fhy, ps.fl[0], ps.fl[1], LL, LL, lwP, pants, f); shoe(g, fl[0], fl[1], f, c.shoe, c.sandal);
      if (c.mech && !hurt) mechJ(g, fl, c, 1);
      if (c.shin && !hurt) wraps(g, fl[2], fl[3], fl[0], fl[1], 3, lwP * 0.5, c.shin);
      /* torso: a solid tapered body from the hip seat to the shoulders */
      g.save(); g.translate(0, hip); g.rotate(lean * f);
      var bw = tw + 4, ww = bw * (c.waist || 0.86);
      g.lineJoin = 'round';
      quad(g, -ww - 1, 8, ww + 1, 8, bw + 1, -TL - 2, -bw - 1, -TL - 2, top, 3);
      rr(g, -ww - 2, -6, ww * 2 + 4, 16, 6, pants, 2.5); /* hip seat over the leg tops */
      outfit(g, c, bw, TL, f, hurt, ww);
      g.restore();
      /* neck + head */
      var hx = sx + ux * 15, hy = sy + uy * 15;
      g.lineCap = 'round'; seg(g, sx + ux * 2, sy + uy * 2, hx, hy, 11, INK); seg(g, sx + ux * 2, sy + uy * 2, hx, hy, 7, sk);
      head(g, c, hx, hy, f, (ps.hd || 0) + lean * 0.4, F, t);
      /* front arm with a shoulder cap */
      var fh = limb(g, fsx, fsy, ps.fa[0], ps.fa[1], 19, 19, aw, arm, f, c.sleeve);
      ell(g, fsx, fsy, aw * 0.62 * (c.pad || 1), aw * 0.62 * (c.pad || 1), hurt ? '#fff' : (c.padCol || arm), c.pad ? 2 : 0);
      if (c.wrap && !hurt) wraps(g, fh[2], fh[3], fh[0], fh[1], 3, aw * 0.5, c.wrap);
      if (c.mech && !hurt) mechJ(g, fh, c, 1);
      fist(g, fh[0], fh[1], 6 * Math.sqrt(w), hurt ? '#fff' : (c.fist || c.skin));
      g.restore();
      F.hand = tpt(F, fh[0], fh[1], sc, rx, spx); F.headP = tpt(F, hx, hy, sc, rx, spx); F.footP = tpt(F, fl[0], fl[1], sc, rx, spx);
    }
    function tpt(F, x, y, sc, rx, spx) { x *= spx || 1; if (rx) { var a = rx * F.face, cs = Math.cos(a), sn = Math.sin(a), yy = y + 50, x2 = x * cs - yy * sn; y = x * sn + yy * cs - 50; x = x2; } return [F.x + x * sc, F.y + y * sc]; }
    /* v6568-hhsp2 (Erik t846u): Ironclad's suit joints: a bolted hinge at the elbow / knee, a panel seam and a faint glow line along the forearm / shin */
    function mechJ(g, L, c, k) { var mx = (L[2] + L[0]) / 2, my = (L[3] + L[1]) / 2; seg(g, L[2], L[3], L[0], L[1], 1.3, 'rgba(20,24,30,.55)');
      g.globalAlpha = 0.55 * k + 0.2; seg(g, L[2] + (mx - L[2]) * 0.35, L[3] + (my - L[3]) * 0.35, mx + (L[0] - mx) * 0.4, my + (L[1] - my) * 0.4, 1.3, c.trim); g.globalAlpha = 1;
      ell(g, L[2], L[3], 3.6, 3.6, '#3a404a', 1.6); ell(g, L[2], L[3], 1.3, 1.3, k < 1 ? '#7a8490' : '#c8d0da', 0); }
    function shade(h) { var n = parseInt(h.slice(1), 16), r = (n >> 16) * 0.72 | 0, gg = ((n >> 8) & 255) * 0.72 | 0, b = (n & 255) * 0.72 | 0; return 'rgb(' + r + ',' + gg + ',' + b + ')'; }
    function shoe(g, x, y, f, c, sandal) { if (sandal) { rr(g, x - 6 + (f > 0 ? 0 : -6), y + 1, 14, 4, 2, c, 1.8); seg(g, x - 1, y - 3, x + f * 4, y + 1, 2, '#2a1a10'); return; } rr(g, x - 6 + (f > 0 ? 0 : -6), y - 3, 13, 7, 3, c, 2); }
    function outfit(g, c, bw, TL, f, hurt, ww) { if (hurt) return; var s = c.style, cx = f * 3;
      if (s === 'openjack') { /* Kaze Tenma (t600u, unchanged): sleeveless open jacket over a dark shirt */
        quad(g, cx - 5, -TL - 2, cx + 5, -TL - 2, cx + 4, 6, cx - 4, 6, c.shirt, 0);
        quad(g, -bw, -TL - 2, cx - 5, -TL - 2, cx - 4, 6, -ww, 6, c.top, 2.5); quad(g, bw, -TL - 2, cx + 5, -TL - 2, cx + 4, 6, ww, 6, c.top, 2.5);
        quad(g, -bw + 3, -TL, cx - 6, -TL, cx - 5, 4, -ww + 2, 4, c.top2, 0); quad(g, bw - 3, -TL, cx + 6, -TL, cx + 5, 4, ww - 2, 4, c.top2, 0);
        g.strokeStyle = c.trim; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 5, -TL - 2); g.lineTo(cx - 4, 6); g.moveTo(cx + 5, -TL - 2); g.lineTo(cx + 4, 6); g.stroke(); }
      else if (s === 'ninja') { /* Blue Lotus: black ninja wear, blue trims, short scarf, sash */
        quad(g, cx - 8, -TL - 2, cx + 8, -TL - 2, cx + 2, -TL + 16, cx - 2, -TL + 16, c.top2, 0);
        g.strokeStyle = c.trim; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - 8, -TL); g.lineTo(cx, -TL + 14); g.lineTo(cx + 8, -TL); g.stroke();
        rr(g, -bw - 1, -TL - 6, bw * 2 + 2, 8, 4, c.trim, 2); /* scarf */
        poly(g, [-f * bw + f * 2, -TL - 4, -f * (bw + 14), -TL - 10, -f * (bw + 10), -TL + 2], c.trim, 2);
        rr(g, -ww - 1, -10, ww * 2 + 2, 6, 2, c.trim, 2); }
      else if (s === 'kimono') { /* The Ronin: worn travel kimono, thin obi, wide hakama */
        quad(g, f * -bw, -TL - 3, f * 3, -TL - 3, f * 8, 6, f * -ww, 6, c.top2, 2);
        g.strokeStyle = c.shirt; g.lineWidth = 2.5; g.beginPath(); g.moveTo(f * 3, -TL - 2); g.lineTo(-f * 3, 4); g.stroke();
        g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-bw + 4, -TL + 12); g.lineTo(-bw + 9, -TL + 20); g.moveTo(bw - 6, -TL + 24); g.lineTo(bw - 2, -TL + 30); g.stroke(); /* worn patches */
        rr(g, -ww - 1, -9, ww * 2 + 2, 7, 2, '#2a2a30', 2); }
      else if (s === 'masque') { /* Masque: shirtless, slim; a purple sash with trailing ends */
        g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx - 8, -TL + 10); g.quadraticCurveTo(cx - 2, -TL + 14, cx, -TL + 10); g.quadraticCurveTo(cx + 2, -TL + 14, cx + 8, -TL + 10);
        g.moveTo(cx, -TL + 16); g.lineTo(cx, -12); g.moveTo(cx - 5, -TL + 22); g.lineTo(cx + 5, -TL + 22); g.moveTo(cx - 4, -TL + 29); g.lineTo(cx + 4, -TL + 29); g.stroke();
        rr(g, -ww - 2, -12, ww * 2 + 4, 9, 3, c.trim, 2);
        poly(g, [-f * ww, -10, -f * (ww + 14), 6, -f * (ww + 7), 11, -f * (ww - 2), -4], c.trim, 2); }
      else if (s === 'cyborg') { /* v6568-hhsp2 (Erik t846u): Ironclad's armor has sunk into him: a fitted metal suit over a lean, muscled frame. Chest plates, a segmented
           abdomen, panel seams, a small core light and thin glow lines down the flanks (helmet, mask and red visor unchanged) */
        quad(g, -bw + 2, -TL + 1, cx - 1, -TL + 1, cx - 1, -TL + 15, -bw + 5, -TL + 13, c.top2, 1.6); quad(g, bw - 2, -TL + 1, cx + 1, -TL + 1, cx + 1, -TL + 15, bw - 5, -TL + 13, c.top2, 1.6);
        for (var ab = 0; ab < 3; ab++) { rr(g, cx - 8 + ab * 0.6, -TL + 18 + ab * 7, 7, 5.5, 1.5, c.top2, 1.2); rr(g, cx + 1 - ab * 0.6, -TL + 18 + ab * 7, 7, 5.5, 1.5, c.top2, 1.2); }
        g.strokeStyle = 'rgba(14,18,24,.45)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-bw + 2, -TL + 18); g.lineTo(-ww + 1, -12); g.moveTo(bw - 2, -TL + 18); g.lineTo(ww - 1, -12); g.moveTo(-bw + 1, -TL - 1); g.lineTo(bw - 1, -TL - 1); g.stroke();
        g.strokeStyle = c.trim; g.globalAlpha = 0.75; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-bw + 4, -TL + 16); g.lineTo(-ww + 3, -13); g.moveTo(bw - 4, -TL + 16); g.lineTo(ww - 3, -13); g.stroke(); g.globalAlpha = 1;
        ell(g, cx + f * 5, -TL + 7, 2.4, 2.4, c.trim, 1.2); rr(g, -ww - 1, -10, ww * 2 + 2, 6, 2, '#2a2e36', 2); g.fillStyle = c.trim; g.fillRect(cx - 1.5, -8.5, 3, 3); }
      else if (s === 'mandarin') { /* Long Fang: a crisp button-up with a stand collar */
        rr(g, cx - 7, -TL - 4, 14, 5, 2, c.top, 2);
        g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(cx, -TL + 1); g.lineTo(cx + f, 4); g.stroke();
        g.fillStyle = c.trim; for (var i = 0; i < 4; i++) { g.beginPath(); g.arc(cx + f * 2.5, -TL + 6 + i * 9, 1.6, 0, 7); g.fill(); }
        rr(g, -ww - 1, -8, ww * 2 + 2, 5, 2, '#141418', 0); } }
    function head(g, c, x, y, f, tilt, F, t) { g.save(); g.translate(x, y); g.rotate(tilt * f); var r = 12.5 * (c.w > 1.2 ? 1.1 : 1), sk = F.flash > 0 ? '#fff' : c.skin, h = c.hd;
      /* behind the head: ponytail / braid / scarf knot */
      if (h === 'ninja' || h === 'braid') { var pw = h === 'braid' ? 5 : 8; g.strokeStyle = INK; g.lineWidth = pw + 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-f * 6, -8); g.quadraticCurveTo(-f * 20, -4 + Math.sin(t * 6) * 2, -f * 17, h === 'braid' ? 24 : 16); g.stroke(); g.strokeStyle = c.hair; g.lineWidth = pw; g.stroke(); }
      /* 3/4 face: skull + a jaw pushed toward the foe */
      ell(g, 0, 0, r, r * 1.06, 0, 0); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); ell(g, f * 3.5, 4.5, r * 0.76, r * 0.74, 0, 0); g.stroke();
      ell(g, 0, 0, r, r * 1.06, sk, 0); ell(g, f * 3.5, 4.5, r * 0.76, r * 0.74, sk, 0);
      poly(g, [f * (r + 1), -1, f * (r + 4), 3, f * (r + 1), 5], sk, 0); /* nose */
      g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.moveTo(f * (r + 1), -1); g.lineTo(f * (r + 4), 3); g.lineTo(f * (r + 1), 5); g.stroke();
      ell(g, -f * 5.5, 2, 2.4, 3.2, sk, 1.4); /* ear */
      g.fillStyle = c.hair;
      if (h === 'tallspike') { /* Kaze Tenma: unchanged */
        poly(g, [-13, 0, -16, -16, -9, -12, -12, -28, -4, -16, 0, -32, 5, -18, 11, -30, 10, -12, 16, -18, 13, 0, f * 6, -6, -f * 4, -4], c.hair, 2);
        rr(g, -r - 2, -3, (r + 2) * 2, 5, 2, '#c82028', 2); g.fillStyle = '#c82028'; g.fillRect(-f * (r + 1) - (f > 0 ? 5 : 0), -2, 5, 2); g.fillRect(-f * (r + 2) - (f > 0 ? 7 : 0), 0, 7, 2); }
      else if (h === 'ninja') { /* Blue Lotus: hair over the back half, forehead wrap with a plate */
        g.beginPath(); g.arc(0, -2, r + 1, PI, 0); g.lineTo(-f * 2, 2); g.lineTo(-f * (r + 1), 6); g.closePath(); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
        rr(g, -r - 1, -7, (r + 1) * 2, 5, 2, c.trim, 1.8); rr(g, f * 2 - 5, -8, 10, 7, 1.5, '#c8d0dc', 1.5);
        g.fillStyle = c.trim; g.fillRect(-f * (r + 1) - (f > 0 ? 8 : 0), -6, 8, 2); }
      else if (h === 'kasa') { /* The Ronin: short hair under a wide straw kasa */
        g.beginPath(); g.arc(0, -1, r + 1, PI, 0); g.closePath(); g.fill();
        var straw = '#d4b06a', rib = '#a07838'; poly(g, [0, -r - 13, -r - 22, -2, r + 22, -2], straw, 2.5);
        g.strokeStyle = rib; g.lineWidth = 1.3; g.beginPath(); for (var kI = -3; kI <= 3; kI++) { g.moveTo(0, -r - 12); g.lineTo(kI * 7.5, -2); } g.stroke();
        ell(g, 0, -2, r + 22, 3, '#c4a060', 2); }
      else if (h === 'masque') { /* Masque: cropped dark hair cap; v6568-hhsp2 (Erik t844u): a purple cloth blindfold tied over his eyes, knot and two tails at the back */
        g.beginPath(); g.arc(0, -2, r + 1, PI, 0); g.lineTo(-f * 4, -1); g.lineTo(-f * (r + 1), 4); g.closePath(); g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
        var cl = F.flash > 0 ? '#fff' : '#7a34b0', cd = F.flash > 0 ? '#fff' : '#53207a', fl2 = F.st === 'atk' || F.st === 'jump' || F.air ? 1 : 0;
        poly(g, [-f * (r - 1), -2, -f * (r + 9), 3 + fl2 * 3, -f * (r + 15), 10 - fl2 * 4, -f * (r + 11), 12 - fl2 * 3, -f * (r + 2), 2], cd, 1.8); /* lower tail */
        poly(g, [-f * (r - 1), -4, -f * (r + 12), -6 + fl2 * 2, -f * (r + 19), -1 - fl2 * 2, -f * (r + 15), 3, -f * (r + 1), 0], cl, 1.8); /* upper tail */
        g.beginPath(); g.moveTo(-f * (r + 0.5), -8); g.quadraticCurveTo(f * 2, -10.5, f * (r + 2.2), -8); g.lineTo(f * (r + 1.6), 0.5); g.quadraticCurveTo(f * 2, 2.6, -f * (r + 0.5), 0.5); g.closePath();
        g.fillStyle = cl; g.fill(); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke();
        g.strokeStyle = cd; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-f * (r - 2), -4); g.quadraticCurveTo(f * 2, -6, f * (r + 1), -4.5); g.moveTo(f * 3, -8.6); g.lineTo(f * 6, -1.4); g.stroke(); /* folds */
        ell(g, -f * (r - 0.5), -4, 3.4, 3.8, cd, 1.6); }
      else if (h === 'visor') { /* Ironclad: steel helmet, a red visor, an exposed jaw */
        g.beginPath(); g.arc(0, -1, r + 2, PI, 0); g.lineTo(r + 2, 1); g.lineTo(-r - 2, 1); g.closePath(); g.fillStyle = '#7a828e'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = INK; g.stroke();
        rr(g, f > 0 ? -1 : -r - 4, -4, r + 5, 5, 2, F.flash > 0 ? '#fff' : '#ff4a3a', 1.6); g.strokeStyle = '#4a505c'; g.lineWidth = 2; g.beginPath(); g.moveTo(-f * 4, -r); g.lineTo(-f * 4, -1); g.stroke(); }
      else if (h === 'fang') { /* Long Fang: short dark hair, fringe, sideburn */
        poly(g, [-r - 1, 3, -r - 1, -6, -6, -r - 2, 5, -r - 1, r + 1, -5, f * 7, -6, f * 2, -3, -f * 4, -2, -f * 6, 5], c.hair, 2); g.fillStyle = c.hair; g.fillRect(-f * 4 - 1.5, 0, 3, 7); }
      /* eyes: both on the near side (3/4) */
      if (h !== 'visor' && h !== 'masque') { g.fillStyle = INK; var shut = F.st === 'hit' || F.st === 'down'; g.fillRect(f * 7 - 1, -2, 3, shut ? 1 : 3); g.fillRect(f * 1.5 - 1, -2, 2, shut ? 1 : 3); }
      g.strokeStyle = INK; g.lineWidth = 1.4; g.beginPath(); g.moveTo(f * 4, 9); g.lineTo(f * 8, 9); g.stroke();
      g.restore(); }
    /* ---------- stages (painted once each) ---------- */
    function drawPerspectiveFloor(g, fl) {
      var y0 = 260, y1 = SH, bands = fl.bands || ['#3a3242', '#463c50', '#52465e', '#5e506c', '#6a5a78'];
      var bh = (y1 - y0) / bands.length;
      for (var i = 0; i < bands.length; i++) {
        g.fillStyle = bands[i];
        g.fillRect(0, Math.floor(y0 + i * bh), SW, Math.ceil(bh) + 1);
      }
      g.fillStyle = fl.lip || '#14101c'; g.fillRect(0, y0 - 2, SW, 4);
      g.strokeStyle = fl.line || '#221c2c'; g.lineWidth = 1.5;
      for (var j = 1; j < bands.length; j++) {
        var yy = Math.round(y0 + j * bh);
        g.beginPath(); g.moveTo(0, yy); g.lineTo(SW, yy); g.stroke();
      }
      g.strokeStyle = fl.line2 || 'rgba(255,255,255,0.16)'; g.lineWidth = 1;
      for (var p = -6; p <= 6; p++) {
        var bx = SW / 2 + p * 64, tx = SW / 2 + p * 22;
        g.beginPath(); g.moveTo(tx, y0); g.lineTo(bx, y1); g.stroke();
      }
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, GY + 8, SW, 3);
    }
    function stageBg(k) {
      var SS = root.FFF_SS;
      var key = (HH ? 'kb' : (k || 'modern'));
      if (HH && SS) {
        var kbImg = SS.loadImg(SS.KB_STAGE_URL);
        if (kbImg && kbImg.complete && kbImg.naturalWidth > 0) {
          if (bgL['kb_img']) return bgL['kb_img'];
          bgL['kb_img'] = K.layer(SW, SH, function (g) { g.imageSmoothingEnabled = false; g.drawImage(kbImg, 0, 0, SW, SH); });
          return bgL['kb_img'];
        }
      }
      if (!HH && SS && SS.STAGE_META && SS.STAGE_META[key]) {
        var sm = SS.STAGE_META[key], bImg = SS.loadImg(sm.bg);
        if (bImg && bImg.complete && bImg.naturalWidth > 0) {
          var ck = 'ss_' + key;
          if (bgL[ck]) return bgL[ck];
          bgL[ck] = K.layer(SW, SH, function (g) {
            g.imageSmoothingEnabled = false;
            g.fillStyle = sm.sky || '#0e0a18'; g.fillRect(0, 0, SW, 262);
            g.drawImage(bImg, 0, 0, SW, 260);
            drawPerspectiveFloor(g, sm.floor || {});
          });
          return bgL[ck];
        }
      }
      if (bgL['fb_' + key]) return bgL['fb_' + key];
      bgL['fb_' + key] = K.layer(SW, SH, function (g) {
        var sm0 = SS && SS.STAGE_META && SS.STAGE_META[key];
        g.fillStyle = HH ? '#9bbc0f' : (sm0 ? sm0.sky : '#1a1228'); g.fillRect(0, 0, SW, 260);
        drawPerspectiveFloor(g, HH ? { bands: ['#8bac0f', '#8bac0f', '#306230', '#306230'], line: '#0f380f', line2: '#306230', lip: '#0f380f' } : (sm0 && sm0.floor || {}));
      });
      return bgL['fb_' + key];
    }
    /* ---------- fighters ---------- */
    function mk(id, x, face, ai) { var c0 = CH[id], c = {}; for (var q in c0) c[q] = c0[q]; c.id = id; var mf = modFxOf(id, ai ? (HH && HH.eMods || []) : null); if (mf.hpMult !== 1) c.hp = Math.round(c.hp * mf.hpMult); if (mf.spdMult !== 1) c.spd = Math.round(c.spd * mf.spdMult); if (mf.spdFloor && c.spd < mf.spdFloor) c.spd = mf.spdFloor; return { id: id, mu: 1, c: c, mf: mf, _oocT: 9, _shotCd: 0, x: x, y: GY, vx: 0, vy: 0, face: face, hp: c.hp, max: c.hp, hpLag: c.hp, meter: 0, st: 'idle', stT: 0, mv: null, pose: POSE.idle, flash: 0, crouch: false, ai: ai, aiT: 0, want: {}, inv: 0, air: false, hitDone: false, rushN: 0, cancel: 0 }; }
    var MV = { /* timing: s = startup, a = active, r = recovery, reach, lvl, hs = hitstun, bs = blockstun, kb */
      p: { pose: 'p', s: 0.05, a: 0.08, r: 0.12, reach: 40, lvl: 'mid', hs: 0.24, bs: 0.14, kb: 60 },
      k: { pose: 'k', s: 0.11, a: 0.1, r: 0.24, reach: 56, lvl: 'mid', hs: 0.34, bs: 0.2, kb: 140 },
      ck: { pose: 'ck', s: 0.1, a: 0.1, r: 0.3, reach: 54, lvl: 'low', hs: 0.3, bs: 0.2, kb: 60, kd: 1 },
      jk: { pose: 'jk', s: 0.06, a: 0.5, r: 0.05, reach: 44, lvl: 'over', hs: 0.36, bs: 0.18, kb: 90, air: 1 },
      proj: { pose: 'proj', s: 0.2, a: 0.05, r: 0.36, reach: 0, lvl: 'mid', hs: 0.3, bs: 0.2, kb: 90, chip: 1 },
      dash: { pose: 'dash', s: 0.1, a: 0.26, r: 0.3, reach: 42, lvl: 'mid', hs: 0.4, bs: 0.22, kb: 200, vx: 320, chip: 1, kd: 1 },
      slide: { pose: 'slide', s: 0.08, a: 0.3, r: 0.3, reach: 50, lvl: 'low', hs: 0.4, bs: 0.2, kb: 120, vx: 300, chip: 1, kd: 1 },
      chain: { pose: 'p', s: 0.16, a: 0.12, r: 0.32, reach: 110, lvl: 'mid', hs: 0.4, bs: 0.2, kb: 160, chip: 1 },
      rise: { pose: 'rise', s: 0.03, a: 0.24, r: 0.36, reach: 40, lvl: 'mid', hs: 0.5, bs: 0.2, kb: 120, vy: -470, inv: 0.2, kd: 1, chip: 1 },
      multi: { pose: 'p', s: 0.08, a: 0.6, r: 0.3, reach: 48, lvl: 'mid', hs: 0.16, bs: 0.1, kb: 20, multi: 5, chip: 1 },
      counter: { pose: 'counter', s: 0.03, a: 0.55, r: 0.3, reach: 60, lvl: 'mid', hs: 0.6, bs: 0.2, kb: 220, kd: 1 },
      rush: { pose: 'dash', s: 0.6, a: 0.35, r: 0.4, reach: 46, lvl: 'mid', hs: 1.2, bs: 0.3, kb: 0, vx: 360, chip: 3, sup: 1 },
      drop: { pose: 'rise', s: 0.6, a: 0.25, r: 0.5, reach: 999, lvl: 'mid', hs: 1, bs: 0.3, kb: 120, chip: 4, sup: 1, kd: 1 },
      /* v6568-hhsp (Erik pt687u): one SUPER per fighter (full bar, SPECIAL / B). Times start after the 0.5 s super freeze.
         inv = strike + projectile invulnerable for that long from the start; arm = armor (hits do half damage, no flinch) until stT reaches it. Throws beat both. */
      fox: { pose: 'dash', s: 0.16, a: 0.3, r: 0.45, reach: 46, lvl: 'mid', hs: 2, bs: 0.34, kb: 0, vx: 420, chip: 4, sup: 1, inv: 0.24, kind: 'fox' },
      storm: { pose: 'proj', s: 0.12, a: 0.06, r: 0.5, reach: 0, lvl: 'mid', hs: 0.42, bs: 0.2, kb: 30, chip: 2, sup: 1, inv: 0.22, kind: 'storm' },
      press: { pose: 'p', s: 0.08, a: 0.12, r: 0.62, reach: 46, lvl: 'throw', hs: 2, bs: 0, kb: 0, sup: 1, arm: 0.26, kind: 'press' },
      honor: { pose: 'counter', s: 0.02, a: 0.55, r: 0.4, reach: 110, lvl: 'mid', hs: 0.4, bs: 0.3, kb: 160, chip: 3, sup: 1, kind: 'honor' },
      shutter: { pose: 'rise', s: 0.32, a: 0.16, r: 0.5, reach: 999, lvl: 'over', hs: 1, bs: 0.3, kb: 140, chip: 4, sup: 1, kd: 1, arm: 0.48, kind: 'shutter' },
      comet: { pose: 'rise', s: 0.03, a: 0.36, r: 0.42, reach: 50, lvl: 'mid', hs: 2, bs: 0.3, kb: 0, vy: -620, chip: 3, sup: 1, inv: 0.38, kind: 'comet' },
      thr: { pose: 'p', s: 0.07, a: 0.06, r: 0.42, reach: 26, lvl: 'throw', hs: 0.4, bs: 0, kb: 220, kd: 1 }, /* v6566-shonen: AI grab, beats auto-block */
      /* v6568-hhsp (Erik t696u): one unique SPECIAL per fighter (tap SPECIAL / B), hard to interrupt. ah = hits it shrugs off (half damage, no flinch)
         during startup + active; inv = strike / shot invulnerable from the start; pinv = walks through shots. Throws beat all of them. Recovery stays punishable. */
      /* v6568-hhsp2 (Erik t844u): Kitsune Ascent = invulnerable start, a spinning flame uppercut that rises and hits jumpers; long landing if it misses */
      ascent: { pose: 'asc0', s: 0.06, a: 0.3, r: 0.42, reach: 44, lvl: 'mid', hs: 0.5, bs: 0.24, kb: 120, chip: 2, kd: 1, inv: 0.16, vy: 0, sk: 'ascent' },
      flip: { pose: 'flipT', s: 0.05, a: 0.4, r: 0.28, reach: 50, lvl: 'mid', hs: 0.45, bs: 0.2, kb: 150, chip: 1, kd: 1, inv: 0.26, sk: 'flip' }, /* v6568-hhsp2 (Erik t862u) Blue Lotus SPECIAL: Lotus Flip, low forward flip kick (replaced Lotus Shadow Step) */
      iai: { pose: 'iai', s: 0.03, a: 0.42, r: 0.32, reach: 104, lvl: 'mid', hs: 0.5, bs: 0.24, kb: 200, chip: 2, kd: 1, sk: 'iai' },
      heel: { pose: 'heel0', s: 0.12, a: 0.72, r: 0.44, reach: 54, lvl: 'over', hs: 0.55, bs: 0.24, kb: 90, chip: 2, ah: 1, sk: 'heel' }, /* v6568-hhsp2 (Erik t845u) Moonfall Heel: somersault, overhead heel drop */
      cline: { pose: 'clineW', s: 0.22, a: 0.42, r: 0.46, reach: 46, lvl: 'mid', hs: 0.5, bs: 0.3, kb: 200, vx: 330, chip: 3, kd: 1, ah: 3, sk: 'cline' }, /* v6568-hhsp2 (Erik t844u) Boiler Line: armored running clothesline */
      flurry: { pose: 'p', s: 0.05, a: 0.42, r: 0.28, reach: 46, lvl: 'mid', hs: 0.2, bs: 0.12, kb: 30, vx: 90, multi: 6, chip: 1, inv: 0.12, sk: 'flurry' }
    };
    /* v6568-hhsp: P > P > K chain per style (Blue Lotus 4 hits, Long Fang 5 taps, Ronin / Ironclad 2 heavy hits); star perks can add taps */
    function chainSeq(F) { var q = (F.c.sty && F.c.sty.seq) || 'ppk', n = (F.pk && F.pk.ch) | 0; while (n-- > 0) q = 'p' + q; return q; }
    function moveOf(F, k) { var c = F.c, base, dmg, nm;
      if (k === 'p' || k === 'k') { base = F.air ? MV.jk : (F.crouch && k === 'k') ? MV.ck : MV[k]; dmg = c.mv[k][1] * (F.air ? 1.1 : F.crouch && k === 'k' ? 0.9 : 1); nm = F.air ? 'Jump Attack' : F.crouch && k === 'k' ? 'Sweep' : c.mv[k][0]; }
      else if (k === 'thr') { base = MV.thr; dmg = c.w > 1.2 ? 12 : 10; nm = 'Grab'; }
      else { var m = c.mv[k]; base = MV[m[2]]; dmg = m[1]; nm = m[0]; }
      if (k === 'spf' && !F.ai) dmg = Math.round(dmg * 1.25); /* v6566-shonen: the player's spf is the charged SPECIAL */
      var o = {}; for (var q in base) o[q] = base[q]; o.k = k; o.dmg = dmg; o.n = nm; if (o.kind) o.dm = (SUDM[o.kind] || 1) * (F.ai ? 1 : SU_GAIN.pl);
      var Y = c.sty || {}, pk = F.pk || P0; o.dmg *= F.mu || 1; /* matchup trim */
      if (Y.tm) { o.s *= Y.tm[0]; o.r *= Y.tm[1]; if (Y.tm[2]) o.reach *= Y.tm[2]; } /* tempo: Ironclad slow, Long Fang quick (every move, as before) */
      if ((k === 'p' || k === 'k') && !F.air && !(F.crouch && k === 'k')) { /* standing normals: the style's own pose, reach, speed */
        o.pose = k === 'p' ? (Y.alt && F.altP ? Y.alt : Y.pP || 'p') : Y.kP || 'k'; if (k === 'p' && Y.alt) F.altP = !F.altP;
        if (Y[k + 'R']) o.reach = Y[k + 'R']; if (Y[k + 'S']) o.s *= Y[k + 'S']; if (Y.nr) o.r *= Y.nr; }
      if (k === 'p' || k === 'k') { o.dmg *= 1 + pk.dm; o.reach += pk.rc; }
      if (k === 'sp' || k === 'spf' || k === 'spu') o.dmg *= 1 + pk.sd;
      if (k === 'sp') { if (o.ah) o.ah += pk.ah; if (o.inv) o.inv += pk.iv; if (o.sk === 'iai') o.a += pk.iw; }
      if (o.kind) o.dm *= 1 + pk.ud;
      var mf = F.mf;
      if (mf) {
        if (k === 'p' || k === 'k') {
          o.dmg *= mf.atkMult;
          if (mf.chainDmg && !F.air) o.dmg *= (1 + mf.chainDmg);
          if (mf.chainStartup && !F.air) o.s = Math.max(0.02, o.s * (1 + mf.chainStartup));
          if (mf.spdStart) o.s = Math.max(0.02, o.s * (1 + mf.spdStart));
          if (mf.rc) o.reach += mf.rc;
        }
        if (k === 'sp' || k === 'spf' || k === 'spu') {
          if (mf.sd) o.dmg *= (1 + mf.sd);
          if (mf.spRec) o.r *= (1 + mf.spRec);
        }
        if (o.kind && mf.ud) o.dm *= (1 + mf.ud);
        if (mf.airRiseDmg && (F.air || k === 'spu' || o.pose === 'rise' || k === 'jk')) o.dmg *= (1 + mf.airRiseDmg);
        if (F.id === 'nails' && k === 'p' && !F.air) {
          o.shot = 1; o.chip = 0;
          if (mf.shotDmg) o.dmg *= (1 + mf.shotDmg);
        }
      } else if (F.id === 'nails' && k === 'p' && !F.air) {
        o.shot = 1; o.chip = 0;
      }
      if (F.dk) o.dmg = Math.round(o.dmg * F.dk * 10) / 10; /* v6566-handheld: star boost */
      return o; }
    function doMove(F, k, force) {
      if (force) { /* v6566-shonen: player chain / special cancel, checked by pAct */ }
      else if (F.st === 'atk' && F.cancel > 0 && F.mv && F.mv.hit && (F.mv.k === 'p' || (F.mv.k === 'k' && k !== 'p'))) { /* chain cancel */ }
      else if (!(F.st === 'idle' || F.st === 'walk' || F.st === 'crouch' || (F.st === 'jump' && (k === 'p' || k === 'k')))) return false;
      if (k === 'su') { if (F.meter < 100 && !dsEarly(F)) return false; F.meter = F.dbg ? 15 : 0; if (F.dbg) { gbFire(F); tone(140, now(), 0.2, 'sawtooth', 0.05); tone(1700, now() + 0.05, 0.06, 'square', 0.04); tone(620, now() + 0.12, 0.06, 'square', 0.04); } superFlash = 0.6; freeze = 0.5; if (HH && HH.on && !F.ai) { try { HH.on('super'); } catch (eHH) {} } say(F.c.mv.su[0].toUpperCase() + '!', 1.2); drum('k', now(), 0.6); tone(220, now(), 0.5, 'sawtooth', 0.08); tone(440, now() + 0.2, 0.5, 'square', 0.07); }
      F.mv = moveOf(F, k); F.st = 'atk'; F.stT = 0; if (k === 'thr') say('GRAB!', 0.6); if (k === 'spf' && !F.ai) flashFx(F.x, F.y - 70, F.c.aura); F.hitDone = false; F.cancel = 0; F.rushN = 0; F.mv.hit = false; F.sx = null; if (k === 'su') { if (F.dbg) F.mv.pierce = 1; var s0 = G.suStats[F.id] = G.suStats[F.id] || [0, 0, 0]; s0[0]++; var O1 = F === P ? E : P; if (O1 && O1.ai) O1.aiT = Math.min(O1.aiT, 0.04); else if (O1) O1.lockT = 0; } /* v6568-hhsp: the flash is a warning: a CPU reacts, your auto-block is back at once */
      if (F.mv.inv) F.inv = F.mv.inv; if (F.mv.vy) { F.vy = F.mv.vy; F.air = true; F.vx = F.face * 60; }
      tone(k === 'p' ? 520 : k === 'k' ? 330 : 260, now(), 0.06, 'square', 0.035); return true; }
    function say(m, d) { msg = m; msgT = d || 1; }
    function mtr(F, v) { F.meter = Math.min(100, F.meter + v * SU_GAIN.k * (1 + ((F.pk && F.pk.mg) || 0) + ((F.mf && F.mf.mg) || 0))); } /* v6568-hhsp: meter gain (star perk mg) */
    function boost(F, k, h, sp) { var c = {}, q0; for (q0 in F.c) c[q0] = F.c[q0]; c.hp = Math.round(c.hp * (h || 1)); c.spd = Math.round(c.spd * (sp || 1)); F.c = c; F.hp = F.max = c.hp; F.dk = k || 1; } /* v6566-handheld: a fighter's stars */
    function perks(F, st) { var pk = F.pk = perkOf(F.id, st); if (pk.hp || pk.sp) { var c = F.c; c.hp = Math.round(c.hp * (1 + pk.hp)); c.spd = Math.round(c.spd * (1 + pk.sp)); F.hp = F.max = c.hp; } }
    function setupMatch() { var me = ORDER[sel], foe = lad[G.stage]; P = mk(me, 110, 1, false); E = mk(foe, 252, -1, true);
      if (HH && (HH.look || P.id === E.id)) { var lk = {}, ck, lv; for (ck in E.c) lk[ck] = E.c[ck];
        if (HH.look) for (ck in HH.look) { lv = HH.look[ck]; if (typeof lv === 'string' && /^#[0-9a-f]{3,8}$/i.test(lv) && typeof E.c[ck] === 'string' && E.c[ck].charAt(0) === '#') lk[ck] = lv; }
        if (P.id === E.id && MIRROR[E.id]) for (ck in MIRROR[E.id]) lk[ck] = MIRROR[E.id][ck]; E.c = lk; }
      /* sun1-lotus (Erik t992u): a challenger fights as the SAME fighter you can pick. HH.look may only recolour existing colour fields: style / hd / shape
         are never overridden (the old challenger looks named outfits + hair the hhsp redraw no longer has, so every Ch1 challenger drew bald in a generic body).
         Mirror match (Yuto, or your pick = their fighter): the CPU side wears its MIRROR accent colours so you can tell the two apart. */
      if (HH) { boost(P, HH.pk, HH.ph, HH.ps); boost(E, HH.ek, HH.eh, HH.es); P.dbl = String(HH.dbl || '').indexOf('p') >= 0; E.dbl = String(HH.dbl || '').indexOf('e') >= 0; P.dbg = String(HH.dbg || '').indexOf('p') >= 0; E.dbg = String(HH.dbg || '').indexOf('e') >= 0; /* glitchdbg: DEBUG MODE */
        perks(P, HH.pst || 1); perks(E, HH.est || 1); } /* v6568-hhsp: star perks (arcade cabinet: none) */
      var mst = HH ? ((HH.pst || 1) + (HH.est || 1)) / 2 : 1; P.mu = muOf(P.id, E.id, mst); E.mu = muOf(E.id, P.id, mst);
      rnd = 1; wins = [0, 0]; startRound(); }
    /* kb-facing (Erik pt1222u): turn F toward O. any = also while attacking / down (the round is over). A tie keeps them facing each other. */
    function faceTo(F, O, any) { if (F.air || (!any && (F.st === 'atk' || F.st === 'down'))) return; var d = O.x - F.x; F.face = d > 0 ? 1 : d < 0 ? -1 : (O.face ? -O.face : F.face); }
    function startRound() { P.x = 110; E.x = 252; P.face = 1; E.face = -1; P.y = E.y = GY; P.hp = P.max; E.hp = E.max; [P, E].forEach(function (F) { F.st = 'idle'; F.stT = 0; F.vx = F.vy = 0; F.air = false; F.mv = null; F.flash = 0; F.inv = 0; F.pose = POSE.idle; });
      roundT = 60; phase = 'pre'; rT = 0; spHold = -1; jumpQ = 0; buf = null; bufT = 0; fx = []; proj = []; combo = 0; comboT = 0; slow = 0; shake = 0; freeze = 0;
      [P, E].forEach(function (F) { if (F.dbg && !(F.meter >= 50)) F.meter = 50; }); } /* glitchdbg: DEBUG MODE head start, every round begins with the super bar at 50% */
    G.start = function () { selT = 0; G.stage = 0; G.score = 0;
      if (HH) { sel = Math.max(0, ORDER.indexOf(HH.me)); lad = [HH.foe]; G.stages = [{ n: 'VS ' + CH[HH.foe].n, sub: CH[HH.foe].where, k: HH.foe }]; setupMatch(); phase = 'vs'; return 'intro'; } /* v6566-handheld: one match, no select */
      phase = 'select'; return 'select'; };
    function confirmSel(skipStageSel) { var me = ORDER[sel]; lad = LADDER.filter(function (k) { return k !== me; }).slice(0, 5);
      G.stages = lad.map(function (k) { return { n: 'VS ' + CH[k].n, sub: CH[k].where, k: k }; });
      if (!HH && !skipStageSel) { phase = 'stagesel'; selT = 0; pickedStage = null; return; }
      confirmStageSel(); }
    function confirmStageSel() {
      var me = ORDER[sel], ord = (root.SS_STAGE_ORDER || ['modern', 'victorian', 'steamwar', 'industrial', 'feudal', 'year2140']);
      pickedStage = (stageSel >= 6) ? ord[Math.floor(Math.random() * ord.length)] : ord[stageSel % ord.length];
      try { if (!HH && A.cue) A.cue('arc', 'start'); if (!HH && A.fgMus) A.fgMus(me); } catch (eM) {}
      setupMatch(); phase = 'vs';
    }
    G.cont = function () { setupMatch(); try { if (!HH && A.fgMus) A.fgMus(ORDER[sel]); } catch (eM) {} };
    G.next = function () { G.stage++; setupMatch(); try { if (!HH && A.fgMus) A.fgMus(ORDER[sel]); } catch (eM) {} };
    G.bonus = function () { return [['Match won', 1500 + G.stage * 1000], ['Rounds dropped ' + wins[1], wins[1] ? 0 : 2500]]; };
    var PTI = {}; function ptImg(u) { if (!u) return null; var im = PTI[u]; if (!im) { im = PTI[u] = new Image(); im.src = u; } return im.complete && im.naturalWidth ? im : null; } /* v6568-challengers: portrait bust for the VS splash */
    /* VS splash on the stage intro */
    G.introDraw = function (q, t) { if (!P || !E) return; var k = Math.min(1, t * 2.5);
      var bg = q.createLinearGradient(0, 0, SW, SH); bg.addColorStop(0, '#2a0a06'); bg.addColorStop(0.5, '#140608'); bg.addColorStop(1, '#06102a'); q.fillStyle = bg; q.fillRect(0, 0, SW, SH);
      poly(q, [0, 0, SW * 0.62, 0, SW * 0.38, SH, 0, SH], 'rgba(255,120,40,.22)', 0); poly(q, [SW * 0.62, 0, SW, 0, SW, SH, SW * 0.38, SH], 'rgba(90,160,255,.2)', 0);
      var a = { c: P.c, pose: POSE.win, face: 1, flash: 0, x: 90 - (1 - k) * 160, y: 360, st: 'idle' }, b = { c: E.c, pose: POSE.idle, face: -1, flash: 0, x: 272 + (1 - k) * 160, y: 360, st: 'idle' };
      drawFighter(q, a, t, 1.9); drawFighter(q, b, t, 1.9);
      otxt(q, P.c.n, 90, 400, P.c.n.length > 8 ? 17 : 22, '#ffd860'); otxt(q, E.c.n, 272, 400, E.c.n.length > 8 ? 17 : 22, '#7fe8ff'); txt(q, P.c.full, 90, 422, 9, '#fff', 'center', 700); txt(q, E.c.full, 272, 422, 9, '#fff', 'center', 700);
      if (HH && HH.foeName) { var fim = ptImg(HH.foePt); if (fim) { q.save(); q.beginPath(); q.arc(272, 108, 27, 0, 6.2832); q.clip(); var fw = fim.naturalWidth * 0.84; q.drawImage(fim, fim.naturalWidth * 0.08, fim.naturalHeight * 0.03, fw, fw, 245, 81, 54, 54); q.restore(); q.strokeStyle = '#7fe8ff'; q.lineWidth = 3; q.beginPath(); q.arc(272, 108, 27, 0, 6.2832); q.stroke(); } }
      if (P.pk && P.pk.st > 1) txt(q, '\u2605' + P.pk.st + ' \u00b7 ' + P.pk.last, 90, 440, 9, '#ffd860', 'center', 800); if (E.pk && E.pk.st > 1) txt(q, '\u2605' + E.pk.st + ' \u00b7 ' + E.pk.last, 272, 440, 9, '#7fe8ff', 'center', 800); /* v6568-hhsp: newest perk */
      otxt(q, 'VS', SW / 2, 230, 54 + Math.sin(t * 12) * 3, '#ff5a3a'); txt(q, HH ? (HH.title || 'VS CPU') : 'MATCH ' + (G.stage + 1) + ' / 5', SW / 2, 54, 13, '#ffd860'); txt(q, (HH && HH.foeWhere) || E.c.where, SW / 2, 74, 11, '#e8e0f8', 'center', 700);
      if (!HH && G.stage === 4) otxt(q, 'FINAL BOSS', SW / 2, 470, 18, '#ff4a5a'); if (HH && (HH.dbl || HH.dbg)) { var dp = String(HH.dbl || '').indexOf('p') >= 0, de = String(HH.dbl || '').indexOf('e') >= 0, gp = String(HH.dbg || '').indexOf('p') >= 0, ge = String(HH.dbg || '').indexOf('e') >= 0, rows = [];
        if (dp) rows.push(['CHEAT: DOUBLE SHOT', '#7aff9a']); if (gp) rows.push(['CHEAT: DEBUG MODE', '#7aff9a']); if (de || ge) rows.push(['???: A HIDDEN RULE', '#ff4a5a']);
        rows.forEach(function (r, i) { otxt(q, r[0], SW / 2, rows.length > 1 ? 452 + i * 26 : 470, 16, r[1]); }); } }; /* glitchdbg: rows follow whichever cheats are in the match */
    /* sun1-perf (banner fix): the handheld's result screen stops G.step, so a ROUND / FIGHT! call-out that was still up froze under 'YOU WIN!' on an early end. hush() drops it; banner() is for tests. */
    G.hush = function () { if (/^(ROUND|FIGHT)/.test(msg || '')) msgT = 0; }; G.banner = function () { return msgT > 0 ? msg : ''; };
    /* ---------- input ---------- */
    /* v6566-shonen: ATTACK (a) / SPECIAL (sp) only. SPECIAL fires on release (tap vs hold); with a full bar it fires the SUPER on press. */
    G.press = function (k) {
      if (phase === 'select') { if (k === 'a' || k === 'sp') { if (selT > 0.25) confirmSel(false); } return; }
      if (phase === 'stagesel') { if (k === 'a' || k === 'sp') { if (selT > 0.2) confirmStageSel(); } return; }
      if (phase !== 'fight') return;
      if (k === 'a') { buf = 'a'; bufT = 0.26; return; }
      if (k === 'sp') { if (P && P.meter >= 100) { buf = 'su'; bufT = 0.3; spHold = -1; } else spHold = 0; } };
    G.release = function (k) { if (k !== 'sp' || spHold < 0) return; var h = spHold; spHold = -1; if (phase !== 'fight') return; buf = h >= CHG ? 'spf' : 'sp'; bufT = 0.3; };
    G.swipeUp = function (dx) { if (phase !== 'fight') return; jumpQ = 0.25; jumpDir = dx ? (dx > 0 ? 1 : -1) : 0; };
    G.dir = function (d) {
      if (phase === 'select') { if (d === 'l') sel = (sel + 5) % 6; if (d === 'r') sel = (sel + 1) % 6; if (d === 'u' || d === 'd') sel = (sel + 3) % 6; selT = 0.31; tone(660, now(), 0.04, 'square', 0.04); }
      else if (phase === 'stagesel') {
        if (d === 'l') stageSel = (stageSel + 6) % 7;
        else if (d === 'r') stageSel = (stageSel + 1) % 7;
        else if (d === 'd') stageSel = stageSel < 4 ? stageSel + 2 : 6;
        else if (d === 'u') stageSel = stageSel === 6 ? 4 : (stageSel >= 2 ? stageSel - 2 : 6);
        selT = 0.25; tone(660, now(), 0.04, 'square', 0.04);
      }
    };
    G.tap = function (x, y, id) {
      if (phase === 'select') {
        if (x >= SW - 84 && x <= SW - 8 && y >= 246 && y <= 268 && root.FFF_SS && FFF_SS.openModUI) { FFF_SS.openModUI(ORDER[sel]); return; }
        var i = selHit(x, y); if (i >= 0) { if (i === sel && selT > 0.25) confirmSel(false); else { sel = i; selT = 0.26; tone(660, now(), 0.04, 'square', 0.04); } } return;
      }
      if (phase === 'stagesel') {
        for (var j = 0; j < 6; j++) { var sx = 16 + (j % 2) * 168, sy = 76 + ((j / 2) | 0) * 104; if (x >= sx && x <= sx + 162 && y >= sy && y <= sy + 94) { if (stageSel === j && selT > 0.15) confirmStageSel(); else { stageSel = j; selT = 0.2; tone(660, now(), 0.04, 'square', 0.04); } return; } }
        if (x >= 16 && x <= SW - 16 && y >= 398 && y <= 446) { if (stageSel === 6 && selT > 0.15) confirmStageSel(); else { stageSel = 6; selT = 0.2; tone(660, now(), 0.04, 'square', 0.04); } return; }
        return;
      }
      sw[id] = { x: x, y: y, t: performance.now() }; };
    /* swipe up anywhere on the screen = jump (fires as soon as the finger has gone up 32 px; a diagonal sets the jump direction) */
    G.drag = function (x, y, id) { var S0 = sw[id]; if (!S0 || S0.done || phase !== 'fight') return; var dx = x - S0.x, dy = y - S0.y; if (-dy > 32 && -dy > Math.abs(dx) * 0.8) { S0.done = 1; G.swipeUp(Math.abs(dx) > 24 ? dx : 0); } };
    G.lift = function (id) { delete sw[id]; };
    function selHit(x, y) { for (var i = 0; i < 6; i++) { var cx = 34 + (i % 3) * 102, cy = 280 + ((i / 3) | 0) * 92; if (x > cx && x < cx + 92 && y > cy && y < cy + 84) return i; } return -1; }
    G.lit = function () { return false; }; /* v6566-shonen: SPECIAL glows instead (panel.btns[1].glow) */
    /* ---------- AI ---------- */
    function aiThink(F, O, dt) { var lv = HH ? (O.ai ? HH.lv : Math.max(0, HH.lv + (AIG.lo[F.id] || 0))) : G.stage, W = F.want; F.aiT -= dt; var dist = Math.abs(O.x - F.x);
      if (F.aiT > 0) return; F.aiT = Math.max(0.1, 0.34 - lv * 0.05) * (0.7 + Math.random() * 0.6);
      W.mv = 0; W.crouch = false; W.block = false; W.act = null; W.jump = false;
      var oAtk = O.st === 'atk' && O.stT < O.mv.s + O.mv.a, r = Math.random();
      var incoming = proj.some(function (q) { return q.o === O && Math.abs(q.x - F.x) < 150 && (q.vx > 0) === (F.x > q.x); });
      if (O.st === 'atk' && O.mv && O.mv.k === 'su' && (O.mv.kind === 'fox' || O.mv.kind === 'comet') && O.stT < O.mv.s + 0.08 && dist < 170 && r < SU_GAIN.blk + lv * SU_GAIN.blv) { W.block = true; F.aiT = 0.5; return; }
      if (O.st === 'atk' && O.mv && O.mv.kind === 'press' && O.stT < O.mv.s + 0.05 && dist < 110 && r < SU_GAIN.blk + lv * SU_GAIN.blv) { W.jump = true; W.mv = -1; return; } /* a grab super: hop out */ /* v6568-hhsp: saw the super flash, guard */
      if (O.st === 'atk' && O.mv && O.mv.kind === 'shutter' && O.sx && Math.abs(F.x - O.sx.tx) < 70 && O.stT < O.mv.s + O.mv.a && r < 0.35 + lv * 0.12) { W.mv = -1; if (r < 0.15) W.block = true; return; } /* v6568-hhsp: step out from under the shutter */
      if (incoming && F.meter >= 100 && aiSuper(F, O, dist, r, lv, oAtk, true)) { W.act = 'su'; return; }
      if (incoming && aiSp(F, O, dist, lv, 'shot')) { W.act = 'sp'; return; }
      if (incoming) { if (r < 0.25 + lv * 0.1) { W.jump = true; W.mv = 1; } else if (r < 0.55 + lv * 0.1) W.block = true; return; }
      if (oAtk && F.meter >= 100 && F.c.mv.su[2] === 'honor' && dist < 120 && O.stT < O.mv.s && r < 0.25 + lv * 0.08) { W.act = 'su'; return; }
      if (oAtk && aiSp(F, O, dist, lv, 'atk')) { W.act = 'sp'; return; }
      if (oAtk && dist < 120 && r < 0.2 + lv * 0.14) { W.block = true; W.crouch = O.mv.lvl === 'low' && Math.random() < 0.5 + lv * 0.1; F.aiT = 0.35; return; }
      if (O.air && F.meter >= 100 && F.c.mv.su[2] === 'comet' && dist < 120 && r < 0.45 + lv * 0.1) { W.act = 'su'; return; } /* v6568-hhsp: High Score is an anti-air */
      if (O.air && dist < 130 && O.vy > -200 && r < 0.15 + lv * 0.12) { if (F.c.mv.sp[2] === 'ascent') { if (dist < 80) { W.act = 'sp'; return; } } else if (F.c.mv.spu) { W.act = 'spu'; return; } } /* v6568-hhsp2: Kitsune Ascent is Kaze Tenma's anti-air (he has no up move; only when the jumper is inside its reach) */
      if (F.meter >= 100 && aiSuper(F, O, dist, r, lv, oAtk, false)) { W.act = 'su'; return; }
      /* v6566-shonen: the player auto-blocks, so the AI punishes recovery and grabs a turtle */
      if (!O.ai && O.st === 'atk' && O.mv && O.stT >= O.mv.s + O.mv.a && dist < 90 && r < 0.3 + lv * 0.12) { W.act = dist < 56 ? 'p' : 'k'; return; }
      if (!O.ai && !O.air && (O.st === 'idle' || O.st === 'walk' || O.st === 'block')) { if (dist < 58 && r < 0.22 + lv * 0.07) { W.act = 'thr'; return; } if (dist < 100 && r < 0.12 + lv * 0.04) { W.mv = 1; F.aiT *= 0.6; return; } }
      var shooter = F.c.mv.spf[2] === 'proj';
      if (shooter && F.c.mv.sp[2] === 'ascent' && O.c.mv.sp[2] === 'cline' && dist > 130 && dist < 280 && r < 0.2 + lv * 0.03) { W.act = 'spf'; return; } /* Kaze Tenma keeps the armored heavy out with Gale Fire */
      if (dist > 170) { if (r < 0.28 && shooter) W.act = 'spf'; else if (r < 0.4 && !shooter) W.act = 'spf'; else W.mv = 1; return; }
      if (dist > 70) { if (r < 0.15) { W.jump = true; W.mv = 1; F.jumpAtk = true; } else if (r < 0.35) W.act = 'k'; else if (r < 0.45 && F.c.mv.spf[2] === 'chain') W.act = 'spf'; else if (r < 0.53 && aiSp(F, O, dist, lv, 'mid')) W.act = 'sp'; else W.mv = 1; return; }
      if (r < 0.36) { W.act = 'p'; F.aiCI = 1; F.chainPlan = lv >= 2 && Math.random() < 0.3 + lv * 0.1; } else if (r < 0.56) W.act = 'k'; else if (r < 0.7) { W.crouch = true; W.act = 'k'; } else if (r < 0.78) W.act = aiSp(F, O, dist, lv, 'close') ? 'sp' : 'spf'; else if (r < 0.88) W.mv = -1; else W.block = true; }
    /* v6568-hhsp: when the CPU picks its SPECIAL (each one has a job) */
    /* the CPU's SPECIAL use grows with the AI level: none up to lv0, full by lv (the Chapter 1 challengers, lv 0-1.6, barely use them, so they play like live); reactive use (gr) only from rl0 */
    function aiSp(F, O, dist, lv, ctx) { var k = F.c.mv.sp[2], q = Math.random(), w = (AIG.w[F.id] == null ? 1 : AIG.w[F.id]) * (HH ? 1 : AIG.arc), g = w * Math.max(0, Math.min(1, (lv - AIG.lv0) / (AIG.lv - AIG.lv0))) * AIG.k, gr = w * Math.max(0, Math.min(1, (lv - AIG.rl0) / (AIG.lv - AIG.rl0))) * AIG.k;
      if (ctx === 'shot') return ((k === 'flip' && dist < 170) || (k === 'heel' && dist < 180) || (k === 'iai' && dist < 120)) && q < (0.3 + lv * 0.06) * gr;
      if (ctx === 'atk') return (k === 'iai' && dist < 130 && q < (0.3 + lv * 0.08) * gr) || (k === 'flip' && dist >= 95 && dist < 150 && q < (0.2 + lv * 0.06) * gr) || (k === 'ascent' && dist < 66 && O.mv && O.stT < O.mv.s && q < (0.3 + lv * 0.08) * gr) || (k === 'cline' && dist < 110 && q < (0.15 + lv * 0.05) * gr);
      if (ctx === 'mid') return q < AIG.mid + (1 - AIG.mid) * g && (k === 'flip' ? dist > 100 && dist < 165 : k === 'heel' ? dist > 80 && dist < 170 : false);
      return q < g && k !== 'flip' && (k === 'heel' ? dist > 60 : k === 'ascent' ? O.st === 'atk' || O.air : true); } /* v6568-hhsp2: the Ascent is a reversal / anti-air, not a poke; Boiler Line is not an approach tool */ /* close: the old 'sp' slot (live threw its special here); declined = the fighter's spf */
    /* v6568-hhsp: when the CPU spends a full bar, per super (not every think tick: the 0.1-0.34 s think timer and these odds keep it to a sensible pick) */
    function aiSuper(F, O, dist, r, lv, oAtk, incoming) { var k = F.c.mv.su[2], rec = O.st === 'atk' && O.mv && O.stT >= O.mv.s + O.mv.a, hurt = O.st === 'hit' || O.st === 'down';
      if (hurt) return false;
      if (incoming) return (k === 'storm' || k === 'honor') && r < 0.5;
      if (k === 'fox') return dist < 150 && !O.air && O.st !== 'block' && r < (rec ? 0.85 : 0.45);
      if (k === 'storm') return !O.air && (dist > 80 ? r < 0.35 : rec && r < 0.6);
      if (k === 'press') return dist < 68 && !O.air && r < (oAtk ? 0.55 : O.st === 'block' ? 0.35 : 0.2); /* armor walks through a swing */
      if (k === 'honor') return dist < 100 && r < 0.05;
      if (k === 'shutter') return !O.air && r < (rec ? 0.6 : 0.3);
      if (k === 'comet') return rec && dist < 64 && r < 0.6;
      return dist < 130 && r < 0.6; }
    /* ---------- simulation ---------- */
    function ctrl(F, O, dt) {
      var W, away;
      if (F.ai) { var aiT0 = F.aiT; aiThink(F, O, dt); if (HH && HH.ai && F.aiT > aiT0) aiStyle(F, O, HH.ai); W = F.want; }
      else { var I = G.in, fwd = F.face > 0 ? I.r : I.l, bk = F.face > 0 ? I.l : I.r; W = { mv: fwd ? 1 : bk ? -1 : 0, crouch: false, jump: jumpQ > 0 || !!I.u, block: false, act: null };
        if (W.jump && !W.mv && jumpDir) W.mv = jumpDir * F.face;
        if (pAct(F)) return; }
      /* v6568-hhch2: a Chapter Two customer's own way of playing, layered on the stock decision right after it is made (same CPU level). Chapter One has no HH.ai. */
      function aiStyle(F, O, st) { var W = F.want, d = Math.abs(O.x - F.x), r = Math.random(), atk = O.st === 'atk' && O.mv && O.stT < O.mv.s + O.mv.a, rec = O.st === 'atk' && O.mv && O.stT >= O.mv.s + O.mv.a;
        if (st === 'zoner') { if (d < 150 && !atk && r < 0.55) { W.act = null; W.block = false; W.mv = -1; W.jump = r < 0.04; } else if (d >= 150 && (F.c.mv.sp[2] === 'proj' || F.c.mv.spf[2] === 'proj') && r < 0.6) { W.act = F.c.mv.sp[2] === 'proj' ? 'sp' : 'spf'; W.mv = 0; } /* v6568-hhsp: shots live on spf */ else if (d >= 150 && W.mv === 1 && r < 0.7) W.mv = 0; }
        else if (st === 'grapple') { if (d < 62 && !O.air && r < 0.42) { W.act = 'thr'; W.block = false; } else if (d >= 62 && d < 220 && !W.act && !W.block && r < 0.7) W.mv = 1; }
        else if (st === 'turtle') { if (atk && d < 130 && r < 0.6) { W.block = true; W.act = null; W.mv = 0; W.jump = false; } else if (rec && d < 100 && r < 0.6) { W.act = d < 56 ? 'p' : 'k'; W.block = false; } else if (!atk && d < 150 && W.mv === 1 && r < 0.5) { W.mv = 0; W.block = true; } F.aiT *= 1.15; }
        else if (st === 'rush') { if (W.block && !atk && r < 0.7) { W.block = false; W.mv = 1; } if (W.mv === -1 && r < 0.8) W.mv = 1; if (d < 90 && !W.act && r < 0.75) { W.act = r < 0.35 ? 'p' : 'k'; W.block = false; } F.aiT *= 0.75; }
        else if (st === 'counter') { if (atk && d < 130 && r < 0.5) { W.block = true; W.act = null; W.mv = 0; } else if (rec && d < 110 && r < 0.7) { W.act = d < 56 ? 'p' : (F.c.mv.spf ? 'spf' : 'k'); W.block = false; } else if (!atk && !rec && d < 90 && W.act && r < 0.35) { W.act = null; W.mv = -1; } } }
      F.crouch = false; F.blockW = W.block || (!F.ai && W.mv < 0);
      if (F.st === 'idle' || F.st === 'walk' || F.st === 'crouch') {
        if (W.act && doMove(F, W.act)) { if (!F.ai) { buf = null; bufT = 0; } else W.act = null; return; }
        if (W.jump) { if (!F.ai) { jumpQ = 0; jumpDir = 0; } F.st = 'jump'; F.air = true; F.vy = -690 * ((F.mf && F.mf.jumpMult) || 1); /* C4: snappier jump */ F.vx = W.mv * F.c.spd * 1.25 * F.face; F.stT = 0; tone(300, now(), 0.05, 'triangle', 0.03); W.jump = false; return; }
        if (W.crouch) { F.st = 'crouch'; F.crouch = true; F.vx = 0; return; }
        if (W.mv) { F.st = 'walk'; F.vx = W.mv * F.c.spd * (W.mv < 0 ? 0.8 : 1) * F.face; } else { F.st = 'idle'; F.vx = 0; }
      } else if (F.st === 'jump') { if (W.act === 'p' || W.act === 'k') { doMove(F, W.act); if (!F.ai) { buf = null; bufT = 0; } else W.act = null; } else if (F.ai && F.jumpAtk && O && Math.abs(O.x - F.x) < 90 && F.vy > -100) { doMove(F, 'k'); F.jumpAtk = false; } }
      else if (F.st === 'atk' && W.act && F.cancel > 0) { if (doMove(F, W.act)) { if (!F.ai) { buf = null; bufT = 0; } else W.act = null; } }
      if (F.ai && F.chainPlan && F.st === 'atk' && F.cancel > 0) { var sq = chainSeq(F); if (F.aiCI < sq.length) { if (doMove(F, sq.charAt(F.aiCI))) F.aiCI++; } else { F.chainPlan = false; if (Math.random() < 0.4) doMove(F, 'sp'); } } /* v6568-hhsp: the CPU runs its style's chain, maybe a special to end it */
    }
    /* v6566-shonen: the player's two buttons. ATTACK chains P > P > K (tap again from the end of the active frames, or on hit);
       SPECIAL / charged / SUPER come out from neutral or cancel a connected ATTACK. */
    function pAct(F) { if (!(bufT > 0 && buf)) return false; var k = buf, ok = false, m = F.mv;
      if (k === 'a') {
        var sq = chainSeq(F);
        if (F.st === 'atk' && m && !F.air && F.chainN > 0 && F.chainN < sq.length && (m.k === 'p' || m.k === 'k') && (F.cancel > 0 || F.stT >= m.s + m.a)) { ok = doMove(F, sq.charAt(F.chainN), true); if (ok) F.chainN++; }
        else if (F.st === 'idle' || F.st === 'walk') { ok = doMove(F, 'p'); if (ok) F.chainN = 1; }
        else if (F.st === 'jump') { ok = doMove(F, 'k'); F.chainN = 0; }
      } else if (!F.air) {
        if (F.st === 'idle' || F.st === 'walk') ok = doMove(F, k);
        else if (F.st === 'atk' && m && F.cancel > 0 && m.hit && (m.k === 'p' || m.k === 'k')) { if (k !== 'su' || F.meter >= 100) ok = doMove(F, k, true); }
        if (ok) F.chainN = 0; }
      if (ok) { buf = null; bufT = 0; } return ok; }
    function hitTest(F, O) { var m = F.mv; if (!m || m.k === 'sp' && m.pose === 'proj') return;
      if (m.reach >= 999) return true; /* drop: hits anywhere */
      var dx = (O.x - F.x) * F.face; if (dx < -10) return false; if (dx > m.reach + 18 * O.c.w) return false;
      if (m.lvl === 'low' && O.air) return false; if (!m.air && O.air && O.y < GY - 70 && m.k !== 'spu') return false; return true; }
    /* v6566-shonen t606u: hitstop on a landed hit. Jab ~0.045s, kick/special ~0.06s, scaled by damage and capped at 0.09s.
       Blocked hits ~0.03s. Follow-up hits of a multi are shorter so a slap string does not freeze the round. Super's own 0.5s freeze is never shortened.
       bufT / jumpQ do not tick while freeze > 0 (see G.step), so a buffered ATTACK or SPECIAL is still there after the pause; F.cancel also holds because stepF is skipped. */
    function hitStop(m, blocked, follow) {
      if (G.noHS) return;
      if (follow) { freeze = Math.max(freeze, 0.035); return; }
      if (blocked) { freeze = Math.max(freeze, 0.042); C4.blocks++; return; } /* C4: ~2.5 frames */
      var heavy = !m || m.k !== 'p' || m.sup || m.kd;
      freeze = Math.max(freeze, heavy ? 0.116 : 0.058); /* C4: light ~3.5 frames, heavy / special / super ~7 frames */
    }
    /* ---------- C4: SF2 Turbo hit-impact & combat-feel polish (Arcade + Kitsune BOY) ---------- */
    var C4 = { hits: [], throws: [], puffs: 0, blocks: 0, sfx: [], bounces: 0 };
    var SFXN = { light: 0, heavy: 0, block: 0, special: 0, throw: 0, ko: 0 };
    function sfx(kind) { /* exact contact-frame WebAudio; tone/drum no-op safely while the audio context is locked */
      try { SFXN[kind] = (SFXN[kind] | 0) + 1; C4.sfx.push(kind); if (C4.sfx.length > 40) C4.sfx.shift();
        var t0 = now();
        if (kind === 'light') { tone(1250, t0, 0.035, 'square', 0.05); drum('h', t0, 0.12); }
        else if (kind === 'heavy') { drum('k', t0, 0.65); tone(120, t0, 0.09, 'square', 0.06); }
        else if (kind === 'block') { tone(1850, t0, 0.05, 'triangle', 0.06); tone(2600, t0, 0.03, 'square', 0.03); }
        else if (kind === 'special') { drum('k', t0, 0.6); tone(520, t0, 0.12, 'sawtooth', 0.06); tone(180, t0 + 0.02, 0.1, 'square', 0.05); }
        else if (kind === 'throw') { drum('k', t0, 0.85); drum('k', t0 + 0.05, 0.5); tone(70, t0, 0.16, 'sine', 0.08); }
        else if (kind === 'ko') { drum('k', t0, 0.9); tone(90, t0, 0.25, 'sawtooth', 0.06); }
      } catch (e) {} }
    function microShake(px) { shake = Math.max(shake, px / 20); } /* draw offset = +/-(shake * 20) px */
    function hitTier(m) { if (!m) return 'heavy'; if (m.sup || m.k === 'su') return 'super'; if (m.lvl === 'throw') return 'throw'; if (m.k === 'sp' || m.k === 'spf' || m.k === 'spu' || m.sk) return 'special'; if (m.k === 'p' && !m.kd) return 'light'; return 'heavy'; }
    function spark(x, y, kind, big) { fx.push({ k: 'spark', x: x, y: y, t: 0, kind: kind, big: !!big }); }
    function dust(x) { fx.push({ k: 'dust', x: x, y: GY, t: 0 }); }
    function land(F, O, m, mult) {
      if (O.inv > 0) return 'whiff';
      var r0 = suGuard(F, O, m) || spGuard(F, O, m); if (r0) return r0;
      if (O.st === 'atk' && O.mv && O.mv.pose === 'counter' && O.stT >= O.mv.s && O.stT < O.mv.s + O.mv.a && !m.sup) { /* Shades Flash */ O.stT = O.mv.s + O.mv.a; O.inv = 0.3; flashFx(O.x, O.y - 70, '255,216,96'); say('COUNTER!', 0.8); var mm = moveOf(O, 'sp'); mm.dmg = 12; applyHit(O, F, mm, 1); return 'counter'; }
      if (m.lvl === 'throw') { if (O.air || O.st === 'hit' || O.st === 'down' || O.thr) return 'whiff'; startThrow(F, O, m); return 'hit'; }
      var canBlock, crouchB = false;
      if (!O.ai) canBlock = !O.air && !(O.lockT > 0) && (O.st === 'idle' || O.st === 'walk' || O.st === 'block'); /* v6566-shonen: auto-block, no high / low */
      else { canBlock = O.blockW && !O.air && (O.st === 'idle' || O.st === 'walk' || O.st === 'crouch' || O.st === 'block'); crouchB = O.want.crouch;
        if (canBlock && ((m.lvl === 'low' && !crouchB) || (m.lvl === 'over' && crouchB))) canBlock = false; }
      if (canBlock && m.pierce) { canBlock = false; say('GUARD IGNORED', 0.7); } /* glitchdbg: a DEBUG MODE super goes through a block */
      if (canBlock) { O.st = 'block'; O.stT = 0; O.bsT = m.bs; O.crouch = crouchB; O.vx = -O.face * 170; O.gT = 0.16; O.hp = Math.max(1, O.hp - ((m.shot || m.chip === 0) ? 0 : (m.chip || 0))); mtr(O, O.ai ? 3 : 2); mtr(F, 2); if (!O.ai) G._blocks = (G._blocks | 0) + 1; spark((F.x + O.x) / 2 + O.face * -14, O.y - 62, 'block'); sfx('block'); hitStop(m, true, F.rushN > 1); return 'block'; } /* C4: guard-recoil pose + pushback + cyan guard burst */
      applyHit(F, O, m, mult || 1); return 'hit'; }
    /* v6568-hhsp: whole-number damage, rounded up or down by chance so fractional damage (star boost, matchup trim) is exact on average; whole numbers are unchanged */
    function rdm(x) { var f = Math.floor(x); return f + (Math.random() < x - f ? 1 : 0); }
    function applyHit(F, O, m, mult) {
      var fmf = F.mf, omf = O.mf, isCtr = !!(O.st === 'atk' && O.mv && O.stT < O.mv.s + O.mv.a);
      var dMul = 1;
      if (fmf && isCtr && fmf.counterCrit > 1) dMul *= fmf.counterCrit;
      if (fmf && fmf.openerTime > 0 && (F._oocT || 0) >= fmf.openerTime) dMul *= fmf.openerCrit;
      if (omf && omf.defMult && omf.defMult !== 1) dMul /= omf.defMult;
      if (omf && omf.atkDef && O.st === 'atk') dMul *= (1 - omf.atkDef);
      if (omf && omf.projDef && (m.pose === 'proj' || m.shot)) dMul *= (1 - omf.projDef);
      F._oocT = 0; O._oocT = 0;
      var d = Math.max(1, rdm(m.dmg * mult * dMul)); O.hp = Math.max(0, O.hp - d); O.flash = 0.12; O.hurtSeen = 1; mtr(O, 5);
      var spAdd = 8; if (fmf && isCtr && fmf.counterSp) spAdd *= (1 + fmf.counterSp); if (fmf && fmf.closeMeter && Math.abs(O.x - F.x) < fmf.closeDist) spAdd *= (1 + fmf.closeMeter);
      mtr(F, spAdd);
      var kb = m.kb || 60;
      if (!F.ai && F.chainN >= chainSeq(F).length && F.chainN > 1 && !m.kd) kb = Math.round(kb * 1.2); /* v6566-shonen: a little more push on the chain finisher */
      var po = ((O.c.sty && O.c.sty.po) || 1) * (1 - ((O.pk && O.pk.po) || 0)) * Math.max(0.4, 1 - ((O.mf && O.mf.poise) || 0)); /* v6568-hhsp: Ironclad is hard to stagger: full poise off the push, AIG.poh of it off the hitstun (so combos on him still work) */
      if (m.kd || O.air || O.hp <= 0) { O.st = 'down'; O.stT = 0; O.vy = O.air ? O.vy : -300; O.air = true; O.vx = -O.face * 170; O.bnc = 0; } else { O.st = 'hit'; O.stT = 0; O.hsT = Math.max(0.1, m.hs * (1 - (1 - po) * AIG.poh)); O.vx = -O.face * Math.max(kb, 70) * po; } /* C4: every connected hit forces the hurt/recoil (or knockdown) state */
      if (m) m.hit = true; F.cancel = 0.2; hitStop(m, false, F.rushN > 1);
      if (F === P) { combo = comboT > 0 ? combo + 1 : 1; comboT = 0.9; G.score += d * 10 + (combo >= 3 ? combo * 60 : 0); } else { combo = 0; }
      var tier = hitTier(m), cx = (F.x + O.x) / 2 + O.face * -10, cy = O.y - 64 - Math.random() * 20;
      spark(cx, cy, 'hit', tier !== 'light'); fx.push({ k: 'hit', x: cx, y: cy, t: 0, big: d >= 9 });
      if (O.hp <= 0) { sfx('ko'); microShake(4); } else { sfx(tier === 'light' ? 'light' : tier === 'special' || tier === 'super' ? 'special' : 'heavy'); if (tier !== 'light') microShake(tier === 'super' ? 4 : 3); }
      C4.hits.push({ t: +performance.now().toFixed(0), tier: tier, def: O.id, st: O.st, flash: O.flash > 0, vx: Math.round(O.vx), hs: O.hsT || 0, freeze: +freeze.toFixed(3), hh: !!HH });
      if (C4.hits.length > 30) C4.hits.shift();
      if (O.hp <= 0) { slow = 1; say('K.O.', 2); drum('k', now(), 0.7); drum('k', now() + 0.2, 0.6); } }
    /* C4: readable 3-beat throw: clinch (~160 ms) -> lift / toss arc (~210 ms) -> floor slam */
    var THR_CLINCH = 0.16, THR_TOSS = 0.21;
    function startThrow(F, O, m) {
      var d = Math.max(1, rdm(m.dmg * (F.mu || 1)));
      O.thr = { by: F, t: 0, beat: 1, x0: O.x, dmg: d, m: m, slammed: 0 };
      O.st = 'hit'; O.stT = 0; O.hsT = 9; O.vx = 0; O.vy = 0; O.flash = 0.1; O.hurtSeen = 1; F.cancel = 0.2;
      say('GRAB!', 0.4); tone(240, now(), 0.06, 'square', 0.04); hitStop(m, false, false);
      C4.throws.push({ beat: 1, t: 0, oy: Math.round(O.y), ox: Math.round(O.x) });
    }
    function throwDmg(F, O, d) {
      O.hp = Math.max(0, O.hp - d); mtr(O, 5); mtr(F, 8);
      if (F === P) { combo = comboT > 0 ? combo + 1 : 1; comboT = 0.9; G.score += d * 10; } else combo = 0;
    }
    function stepThrow(O, dt) {
      var T = O.thr, F = T.by; T.t += dt;
      if (T.beat === 1) { /* clinch / grab lock */
        O.x = clamp(F.x + F.face * 30, X0, X1); O.vx = 0; O.st = 'hit';
        if (T.t >= THR_CLINCH) { T.beat = 2; T.t2 = 0; T.x0 = O.x; }
      }
      if (T.beat === 2) { /* lift / toss arc: up and over the thrower */
        T.t2 += dt; var k = Math.min(1, T.t2 / THR_TOSS);
        O.air = true; O.x = clamp(T.x0 - F.face * 64 * k, X0, X1); O.y = GY - Math.sin(k * Math.PI) * 78 - (k > 0.5 ? 0 : 0); O.st = 'hit'; O.vx = 0;
        if (k >= 1) { T.beat = 3; O.y = GY; O.air = false; }
      }
      if (T.beat === 3 && !T.slammed) { /* floor slam */
        T.slammed = 1; O.y = GY; O.air = true; O.vy = -230; O.bnc = 0; O.vx = -F.face * 110; O.st = 'down'; O.stT = 0; O.flash = 0.12;
        throwDmg(F, O, T.dmg); if (T.m) T.m.hit = true;
        dust(O.x); spark(O.x, GY - 12, 'hit', true); microShake(4); freeze = Math.max(freeze, 0.116); sfx(O.hp <= 0 ? 'ko' : 'throw');
        if (O.hp <= 0) { slow = 1; say('K.O.', 2); }
        O.thr = null;
      }
      C4.throws.push({ beat: T.beat, t: +T.t.toFixed(3), oy: Math.round(O.y), ox: Math.round(O.x) }); if (C4.throws.length > 60) C4.throws.shift();
    }
    /* ---------- v6568-hhsp: per-fighter supers ---------- */
    function suKind(F) { return F.st === 'atk' && F.mv && F.mv.k === 'su' ? F.mv.kind : null; }
    function suCount(F, i) { var s0 = G.suStats[F.id]; if (s0 && F.sx && !F.sx.ct) { F.sx.ct = 1; s0[i]++; } }
    /* armor / invulnerability / the Honor catch, checked first in land() */
    function suGuard(F, O, m) { var q = O.st === 'atk' && O.mv && O.mv.k === 'su' ? O.mv : null; if (!q || m.lvl === 'throw') return null; var T = O.stT;
      if (q.kind === 'honor' && !(O.sx && O.sx.f) && T >= q.s && T < q.s + q.a) { O.sx = O.sx || { t: 0, n: 0 }; O.sx.f = F; O.sx.t = 0; O.inv = 1.1; q.a = T - q.s + 0.62; q.pose = 'p';
        F.st = 'hit'; F.stT = 0; F.hsT = 1.4; F.vx = 0; if (F.mv && F.mv.k === 'su') F.mv = null; O.x = clamp(F.x - O.face * 40, X0, X1); O.face = F.x >= O.x ? 1 : -1;
        flashFx(O.x, O.y - 70, '255,216,96'); say('HONOR!', 0.8); tone(1200, now(), 0.08, 'square', 0.05); suCount(O, 1); return 'counter'; }
      if (q.arm && T < q.arm) { var d = Math.max(1, rdm(m.dmg * 0.5)); if (O.hp - d <= 0) return null; O.hp -= d; O.flash = 0.1; mtr(F, 4);
        fx.push({ k: 'arm', x: O.x, y: O.y - 64, t: 0 }); tone(140, now(), 0.06, 'square', 0.04); hitStop(m, true, false); return 'armor'; }
      return null; }
    /* one hit of a super's follow-up string: damage, spark, juggle; last = launch / knockdown */
    function sHit(F, O, d, last, kb) { d = Math.max(1, rdm(d)); O.hp = Math.max(0, O.hp - d); O.flash = 0.1; O.st = 'hit'; spark(O.x - O.face * 6, O.y - 60, 'hit', last); O.stT = 0; O.hsT = Math.max(O.hsT || 0, 0.5);
      if (F === P) { combo = comboT > 0 ? combo + 1 : 1; comboT = 0.9; G.score += d * 10 + 60; }
      fx.push({ k: 'hit', x: O.x - O.face * 6, y: O.y - 50 - Math.random() * 30, t: 0, big: last }); drum(last ? 'k' : 's', now(), last ? 0.6 : 0.3); tone(200 + d * 12, now(), 0.05, 'square', 0.04);
      if (last || O.hp <= 0) { O.st = 'down'; O.stT = 0; O.air = true; O.vy = -300; O.vx = -O.face * (kb || 160); shake = 0.22; freeze = Math.max(freeze, 0.08);
        if (O.hp <= 0) { slow = 1; say('K.O.', 2); drum('k', now() + 0.2, 0.6); if (F === P) G.score += 2000; } }
      else hitStop(null, false, true); }
    function canGrab(F, O, reach) { var dx = (O.x - F.x) * F.face; return dx > -10 && dx < reach + 18 * O.c.w && !O.air && O.st !== 'hit' && O.st !== 'down' && !(O.inv > 0); }
    function suStep(F, O, m, T, dt) { var S = F.sx || (F.sx = { t: 0, n: 0, tx: O.x }), D = m.dmg * (m.dm || 1), k = m.kind; S.t += dt;
      if (k === 'fox') { /* Kaze Tenma: invulnerable flame dash; on contact a 9-hit barrage, on block it stops dead (punishable) */
        if (S.hit) { m.vx = 0; F.vx = 0; O.x = clamp(F.x + F.face * 36, X0, X1); O.vx = 0; if (S.n < 9 && S.t - S.h0 > S.n * 0.055) { S.n++; sHit(F, O, D * 0.75 / 8, S.n >= 9, 220); if (O.hp <= 0) S.n = 9; } return; }
        if (T >= m.s && T < m.s + m.a && !F.hitDone && hitTest(F, O)) { F.hitDone = true; var r = land(F, O, m, 0.25 * (m.dm || 1));
          if (r === 'hit') { S.hit = 1; S.h0 = S.t; S.n = 1; m.a = T - m.s + 0.52; O.hsT = 2; suCount(F, 1); } else if (r === 'block') { m.vx = 0; F.vx = -F.face * 60; m.a = T - m.s; suCount(F, 2); } }
        return; }
      if (k === 'storm') { /* Blue Lotus: a tall ofuda whirlwind that grinds up to 4 hits, eats normal shots, hits jumpers */
        if (T >= m.s && !F.hitDone) { F.hitDone = true; proj.push({ su: 1, x: F.x + F.face * 34, y: F.y - 60, vx: F.face * 230, o: F, m: m, t: 0, n: 0, cd: 0, col: F.c.aura }); tone(520, now(), 0.25, 'sawtooth', 0.05); }
        return; }
      if (k === 'press') { /* Ironclad: armored command grab, lift, then the steam slam. Whiffs on jumpers and is very punishable */
        if (S.hold) { O.x = clamp(F.x + F.face * 4, X0, X1); O.y = F.y - 70 - Math.min(1, S.t - S.h0) * 14; O.air = true; O.vy = 0; O.vx = 0; O.st = 'hit'; O.hsT = 2; m.pose = 'lift';
          if (!S.slam && S.t - S.h0 > 0.42) { S.slam = 1; S.s0 = S.t; m.pose = 'slam'; O.x = clamp(F.x + F.face * 34, X0, X1); O.y = GY; O.air = false; sHit(F, O, D, true, 200); shake = 0.3; }
          return; }
        if (T >= m.s && T < m.s + m.a && !F.hitDone && canGrab(F, O, m.reach)) { F.hitDone = true; S.hold = 1; S.h0 = S.t; F.inv = 1; m.a = T - m.s + 0.6; m.r = 0.3; say('GRAB!', 0.5); tone(160, now(), 0.2, 'sawtooth', 0.06); suCount(F, 1); }
        return; }
      if (k === 'honor') { /* Masque: counter stance. Catch anything but a throw: six-hit beatdown. Nothing came: the chain lash (blockable) */
        if (S.f) { O.vx = 0; if (O.st !== 'down') { O.st = 'hit'; O.hsT = 2; } if (S.n < 6 && S.t > 0.06 + S.n * 0.075) { S.n++; m.pose = S.n % 2 ? 'k' : 'p'; sHit(F, O, D / 6, S.n >= 6, 240); if (O.hp <= 0) S.n = 6; } return; }
        if (T >= m.s + m.a && !F.hitDone) { F.hitDone = true; m.pose = 'p'; S.lash = 1; var dx = (O.x - F.x) * F.face;
          if (dx > -10 && dx < m.reach + 18 * O.c.w && !(O.air && O.y < GY - 70)) { var mm = {}; for (var q in m) mm[q] = m[q]; mm.dmg = D * 0.4; mm.kd = 1; mm.sup = 0; var r2 = land(F, O, mm, 1); if (r2 === 'block') suCount(F, 2); }
          tone(700, now(), 0.06, 'square', 0.04); }
        return; }
      if (k === 'shutter') { /* The Ronin: armored windup, a steel shutter drops where the foe stood. Blockable, dodgeable */
        if (T >= m.s + m.a && !F.hitDone) { F.hitDone = true; S.land = S.t; shake = 0.2; drum('k', now(), 0.6);
          if (Math.abs(O.x - S.tx) < 40 + 14 * O.c.w && O.st !== 'down') { var r3 = land(F, O, m, m.dm || 1); if (r3 === 'hit') suCount(F, 1); else if (r3 === 'block') suCount(F, 2); } }
        return; }
      if (k === 'comet') { /* Long Fang: invulnerable rising uppercut, 5 hits up the screen; long landing lag if it misses */
        if (S.hit) { O.x = clamp(F.x + F.face * 26, X0, X1); O.y = Math.min(GY, F.y - 4); O.air = true; O.vy = F.vy; O.vx = 0;
          if (S.n < 5 && S.t - S.h0 > S.n * 0.07) { S.n++; sHit(F, O, D * 0.7 / 4, S.n >= 5, 180); fx.push({ k: 'pts', x: O.x, y: O.y - 90, t: 0, s: '+' + S.n * 100 }); if (O.hp <= 0) S.n = 5; } }
        else if (T >= m.s && T < m.s + m.a && !F.hitDone) { var dx2 = (O.x - F.x) * F.face; if (dx2 > -10 && dx2 < m.reach + 18 * O.c.w && O.y > F.y - 140 && O.y < F.y + 60) { F.hitDone = true; var r4 = land(F, O, m, 0.3 * (m.dm || 1));
          if (r4 === 'hit') { S.hit = 1; S.h0 = S.t; S.n = 1; O.hsT = 2; suCount(F, 1); } else if (r4 === 'block') suCount(F, 2); } }
        if (!F.air && T > 0.1 && !S.lag) { S.lag = 1; m.r = Math.max(0, T - m.s - m.a) + (S.hit ? 0.12 : m.r); m.a = Math.min(m.a, T - m.s); m.pose = 'crouch'; }
        return; } }
    /* ---------- v6568-hhsp: the six SPECIALS ---------- */
    function cp(m) { var o = {}; for (var q in m) o[q] = m[q]; return o; }
    function spGuard(F, O, m) { var q = O.st === 'atk' && O.mv && O.mv.k === 'sp' && O.mv.sk ? O.mv : null; if (!q || m.lvl === 'throw') return null; var T = O.stT, shot = m.pose === 'proj';
      if (q.sk === 'iai' && !(O.sx && O.sx.c) && T >= q.s && T < q.s + q.a && !m.sup) { /* Iai Counter: catch it, then the draw */
        var S = O.sx = O.sx || { t: 0, n: 0 }; S.c = 1; S.c0 = S.t; O.inv = 0.3; q.pose = 'iai'; /* still in the guard stance; the strike comes out of it next */
        if (!shot) { F.st = 'hit'; F.stT = 0; F.hsT = 0.55; F.vx = 0; if (F.mv && F.mv.k !== 'su') F.mv = null; }
        flashFx(O.x + O.face * 20, O.y - 60, '255,255,255'); say('IAI!', 0.6); tone(1400, now(), 0.06, 'square', 0.05); return 'counter'; }
      if (q.pinv && shot && T < q.s + q.a) return 'whiff';
      if (q.ah > 0 && T < q.s + q.a) { var d = Math.max(1, rdm(m.dmg * 0.5)); if (O.hp - d <= 0) return null; q.ah--; O.hp -= d; O.flash = 0.06; mtr(F, 4);
        fx.push({ k: 'arm', x: O.x, y: O.y - 64, t: 0 }); tone(140, now(), 0.06, 'square', 0.04); hitStop(m, true, false); return 'armor'; }
      return null; }
    function inReach(F, O, r) { var dx = (O.x - F.x) * F.face; return dx > -12 && dx < r + 18 * O.c.w; }
    function spStep(F, O, m, T, dt) { var S = F.sx || (F.sx = { t: 0, n: 0, dir: F.face }), D = m.dmg, k = m.sk, mm, r; S.t += dt;
      if (k === 'ascent') { /* v6568-hhsp2 Kaze Tenma: Kitsune Ascent. Invulnerable from the first frame (inv), a spinning rise wrapped in flame that hits
           grounded foes and jumpers alike, one hit with a knockdown. Comes down slow: a long landing if it missed or was blocked */
        if (!S.up && T >= m.s) { S.up = 1; F.vy = -600; F.air = true; F.vx = F.face * 70; m.pose = 'asc'; tone(330, now(), 0.12, 'sawtooth', 0.05); }
        if (S.up && !S.land) { var ph = S.t * 26, cs0 = Math.cos(ph); F.spx = F.vy < 0 ? (cs0 < 0 ? -1 : 1) * Math.max(0.5, Math.round(Math.abs(cs0) * 4) / 4) : 0; if (F.vy > 80) m.pose = 'jump';
          if (!F.hitDone && T < m.s + m.a) { var dx = (O.x - F.x) * F.face; if (dx > -12 && dx < m.reach + 18 * O.c.w && O.y > F.y - 150 && O.y < F.y + 70) { F.hitDone = true; mm = cp(m); mm.dmg = D; S.r = land(F, O, mm, 1); } } }
        if (S.up && !F.air && T > m.s + 0.05 && !S.land) { S.land = 1; m.pose = 'crouch'; m.a = Math.min(m.a, T - m.s); m.r = Math.max(0, T - m.s - m.a) + (S.r === 'hit' ? 0.12 : S.r === 'block' ? 0.36 : m.r); }
        return; }
      if (k === 'flip') { /* v6568-hhsp2 (t862u) Blue Lotus's SPECIAL: Lotus Flip. A low, quick forward somersault that lands with a straight kick (travels about 120 px) */
        if (!S.up && T >= m.s) { S.up = 1; F.vy = -380; F.air = true; F.vx = F.face * 250; }
        if (S.up && !S.land) { var fp = Math.min(1, (S.t - m.s) / 0.3); if (fp < 1) { F.rx = Math.round(fp * 16) * PI / 8; if (F.rx >= 2 * PI - 0.01) F.rx = 0; } m.pose = fp < 0.94 ? 'flipT' : 'flipK'; /* the whole somersault tucked, then the leg shoots out forward low */
          if (fp >= 0.94 && !F.hitDone && hitTest(F, O) && O.y > GY - 70) { F.hitDone = true; mm = cp(m); mm.dmg = D; S.r = land(F, O, mm, 1); if (S.r !== 'whiff') F.vx = S.r === 'block' ? -F.face * 40 : F.face * 40; } }
        if (S.up && !F.air && T > m.s + 0.05 && !S.land) { S.land = 1; m.pose = 'flipK'; m.a = Math.min(m.a, T - m.s); m.r = Math.max(0, T - m.s - m.a) + (S.r === 'hit' ? 0.1 : S.r === 'block' ? 0.24 : m.r); F.vx = 0; }
        if (S.land && F.stT > m.s + m.a + 0.08) m.pose = 'crouch';
        return; }
      if (k === 'iai') { /* The Ronin: guard stance (forearm up, legs braced); caught anything = he strikes straight out of the stance, a long draw that knocks down. Nothing came = a lighter draw anyway */
        if (S.c) { if (!F.hitDone && S.t - S.c0 > 0.05) { F.hitDone = true; m.pose = 'iaiS'; S.sl = S.t; if (inReach(F, O, m.reach) && !(O.air && O.y < GY - 90)) { mm = cp(m); mm.dmg = D; land(F, O, mm, 1); } m.a = Math.max(0, T - m.s); } return; }
        if (T >= m.s + m.a && !F.hitDone) { F.hitDone = true; m.pose = 'iaiS'; S.sl = S.t; if (inReach(F, O, m.reach) && !(O.air && O.y < GY - 90)) { mm = cp(m); mm.dmg = D * 0.55; mm.kd = 0; land(F, O, mm, 1); } }
        return; }
      if (k === 'heel') { /* v6568-hhsp2 Masque: Moonfall Heel. Springs forward, one somersault on the way up, the leg rises overhead at the top, then the heel
           comes straight down on the foe. Overhead (a crouching guard does not stop it), shrugs off 1 hit; a whiff or a block leaves a long landing */
        if (!S.up && T >= m.s) { S.up = 1; F.vy = -560; F.air = true; F.vx = F.face * 175; tone(600, now(), 0.08, 'triangle', 0.04); }
        if (S.up && !S.land) { var hp = (S.t - m.s) / 0.3; if (hp < 1) { m.pose = 'flipT'; F.rx = Math.round(hp * 16) * PI / 8; if (F.rx >= 2 * PI - 0.01) F.rx = 0; } else m.pose = F.vy < 140 ? 'heelU' : 'heelD';
          if (m.pose === 'heelD' && !F.hitDone) { var dh = (O.x - F.x) * F.face; if (dh > -12 && dh < m.reach + 18 * O.c.w && O.y > F.y - 50) { F.hitDone = true; mm = cp(m); mm.dmg = D; S.r = land(F, O, mm, 1); if (S.r !== 'whiff') F.vx = S.r === 'block' ? -F.face * 70 : 0; } } }
        if (S.up && !F.air && T > m.s + 0.05 && !S.land) { S.land = 1; S.lt = S.t; m.pose = 'heelD'; m.a = Math.min(m.a, T - m.s); m.r = Math.max(0, T - m.s - m.a) + (S.r === 'hit' ? 0.14 : S.r === 'block' ? 0.32 : m.r); F.vx = 0; shake = Math.max(shake, 0.06); }
        if (S.land && S.t - S.lt > 0.1) m.pose = 'crouch';
        return; }
      if (k === 'cline') { /* v6568-hhsp2 Ironclad: Boiler Line. Arm cocked back (armored), then a charge with the arm out at neck height; the clothesline knocks
           down. Shrugs off 3 hits until it connects; stops dead on a block (long recovery, punishable) and skids to a stop on a whiff */
        if (T >= m.s && T < m.s + m.a) { m.pose = ((T * 9) | 0) % 2 ? 'clineB' : 'clineA'; if (!S.st && ((T * 9) | 0) !== S.lp) { S.lp = (T * 9) | 0; fx.push({ k: 'puff', x: F.x - F.face * 18, y: GY - 6, t: 0 }); }
          if (!F.hitDone && hitTest(F, O)) { F.hitDone = true; mm = cp(m); mm.dmg = D; r = land(F, O, mm, 1); S.st = 1; m.pose = 'clineE';
            if (r === 'block' || r === 'counter') { m.vx = 0; F.vx = -F.face * 80; m.a = T - m.s; m.r = 0.56; } else if (r === 'hit') { m.vx = 0; F.vx = 0; m.a = T - m.s; m.r = 0.36; shake = 0.18; } } }
        else if (T >= m.s + m.a) m.pose = 'clineE';
        return; }
      if (k === 'flurry') { /* Long Fang: six quick fists, untouchable for a moment at the start */
        if (T >= m.s && T < m.s + m.a) { m.pose = ((T * 24) | 0) % 2 ? 'p_alt' : 'p'; var n = Math.floor((T - m.s) / (m.a / m.multi));
          if (n >= S.n && S.n < m.multi && hitTest(F, O)) { S.n++; F.rushN = S.n; mm = cp(m); mm.dmg = D / m.multi; if (S.n >= m.multi) mm.kb = 160; land(F, O, mm, 1); } }
        else if (T >= m.s + m.a) m.pose = 'p';
        return; } }
    /* special FX, drawn only while a special is out (no loop of its own) */
    function spDraw(g, F, t) { var m = F.st === 'atk' && F.mv ? F.mv : null; if (!m) return; var k = m.sk, f = F.face, S = F.sx, T = F.stT, a;
      if (m.k === 'spf' && m.pose === 'p' && m.reach > 100 && T >= m.s && T < m.s + m.a && F.hand) { /* Masque's Sash Whip */ g.strokeStyle = F.c.trim; g.lineWidth = 3; g.beginPath(); g.moveTo(F.hand[0], F.hand[1]); g.quadraticCurveTo(F.hand[0] + f * 40, F.hand[1] - 10, F.x + f * m.reach, F.y - 60); g.stroke(); return; }
      if (!k) return;
      if (k === 'ascent' && S && S.up && !S.land && F.vy < 160) { /* flame wrapped around the rising spin */
        for (var i = 0; i < 6; i++) { var an = S.t * 26 + i * 1.05, yy = F.y - 14 - i * 17, rr0 = 20 - i * 1.5, cx2 = F.x + Math.cos(an) * rr0, fr = Math.sin(an) > 0;
          g.globalAlpha = fr ? 0.9 : 0.5; ell(g, cx2, yy, 10 - i * 0.6, 14 - i * 0.8, i % 2 ? '#ffb040' : '#ff6a20', 1.5); ell(g, cx2, yy - 3, 4, 7, '#fff0b0', 0); }
        g.globalAlpha = 1; g.drawImage(glow('255,120,40', 44), F.x - 44, F.y - 110); if (F.hand) g.drawImage(glow('255,160,60', 30), F.hand[0] - 30, F.hand[1] - 30); }
      else if (k === 'ascent' && T < m.s) g.drawImage(glow('255,120,40', 22), F.x - 22 + f * 8, F.y - 40);
      else if (k === 'flip' && S && S.up && !S.land) { g.globalAlpha = 0.6; g.strokeStyle = 'rgb(' + F.c.aura + ')'; g.lineWidth = 3; g.beginPath(); g.arc(F.x, F.y - 50, 40, -PI / 2 + (f > 0 ? 0 : PI), (f > 0 ? 1 : -1) * (F.rx || PI) - PI / 2, f < 0); g.stroke(); g.globalAlpha = 1; }
      else if (k === 'heel' && S && S.up && !S.land && F.footP) { /* the purple streak trailing his leg */
        if (m.pose === 'flipT') { g.globalAlpha = 0.55; g.strokeStyle = '#a050e0'; g.lineWidth = 4; g.beginPath(); g.arc(F.x, F.y - 50, 34, 0, 7); g.stroke(); g.globalAlpha = 1; }
        else { var hx2 = F.footP[0], hy2 = F.footP[1]; g.strokeStyle = 'rgba(150,70,230,.55)'; g.lineWidth = 9; g.beginPath(); g.moveTo(F.x - f * 6, F.y - 150); g.quadraticCurveTo(F.x + f * 30, F.y - 140, hx2, hy2); g.stroke();
          g.strokeStyle = 'rgba(230,200,255,.9)'; g.lineWidth = 2.5; g.stroke(); } }
      else if (k === 'iai') { if (!S || !S.sl) { if (F.hand) { g.strokeStyle = 'rgba(255,240,200,' + (0.4 + 0.3 * Math.sin(t * 30)) + ')'; g.lineWidth = 2.5; g.beginPath(); g.arc(F.hand[0] - f * 2, F.hand[1] + 12, 17, f > 0 ? -1.3 : PI - 0.6, f > 0 ? 0.6 : PI + 1.3); g.stroke(); } } /* guard glint along the raised forearm */
        else if (S.t - S.sl < 0.22 && F.hand) { a = 1 - (S.t - S.sl) / 0.22; g.globalAlpha = a; g.strokeStyle = '#e8eef8'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(F.hand[0], F.hand[1]); g.lineTo(F.hand[0] + f * 44, F.hand[1] - 14); g.stroke(); /* the blade, drawn only for the reach of the draw */
          g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; g.beginPath(); g.arc(F.x, F.y - 60, 60, f > 0 ? -1.2 : PI + 0.2, f > 0 ? -0.2 : PI + 1.2); g.stroke(); g.globalAlpha = 1; } }
      else if (k === 'cline') { if (T < m.s) { if (T > m.s * 0.4) g.drawImage(glow('90,216,255', 26), F.x - 26 - f * 16, F.y - 104); }
        else if (T < m.s + m.a && F.hand && !(S && S.st)) { g.strokeStyle = 'rgba(232,228,220,.6)'; g.lineWidth = 2.5; g.beginPath(); for (var w2 = 0; w2 < 3; w2++) { var y3 = F.hand[1] - 6 + w2 * 7; g.moveTo(F.hand[0] - f * 20, y3); g.lineTo(F.hand[0] - f * (52 + w2 * 8), y3); } g.stroke(); } }
      else if (k === 'flurry' && T >= m.s && T < m.s + m.a) { for (var q2 = 0; q2 < 3; q2++) { g.globalAlpha = 0.5; ell(g, F.x + f * (34 + q2 * 6), F.y - 62 + ((q2 * 7 + (t * 60 | 0)) % 18) - 9, 5, 5, '#f0ece0', 1.5); } g.globalAlpha = 1; } }
    function stormStep(q, O, dt) { q.cd = Math.max(0, q.cd - dt); var F = q.o;
      if (q.n < 4 && q.cd <= 0 && Math.abs(O.x - q.x) < 26 * O.c.w && O.y - 150 < q.y + 40 && O.y > q.y - 50 && O.st !== 'down') { var mm = {}; for (var k0 in q.m) mm[k0] = q.m[k0]; mm.dmg = q.m.dmg * (q.m.dm || 1) / 4; mm.sup = 1; mm.kd = q.n >= 3 ? 1 : 0;
        var r = land(F, O, mm, 1); if (r === 'whiff') return; q.n++; q.cd = 0.1; q.vx *= 0.35; if (q.n === 1 && G.suStats[F.id]) G.suStats[F.id][r === 'hit' ? 1 : 2]++; if (q.n >= 4) q.dead = 1; } }
    /* v6568-hhsp: super FX, drawn only while a super is out (no loop of its own) */
    function suDraw(g, F, t) { var k = suKind(F), S = F.sx; if (!k) return; var f = F.face, m = F.mv, a;
      if (k === 'fox') { for (var i = 0; i < 3 + (S && S.hit ? S.n : 0) && i < 9; i++) { var an = -f * (0.6 + i * 0.28), L = 34 + (i % 3) * 8; g.strokeStyle = 'rgba(255,' + (120 + i * 12) + ',40,.8)'; g.lineWidth = 5; g.beginPath(); g.moveTo(F.x - f * 10, F.y - 50); g.quadraticCurveTo(F.x - f * 30, F.y - 50 - Math.cos(an) * L, F.x - f * (18 + Math.sin(i + t * 9) * 6) + Math.sin(an) * L, F.y - 60 - Math.cos(an) * L); g.stroke(); }
        g.drawImage(glow(F.c.aura, 40), F.x - f * 20 - 40, F.y - 100); }
      else if (k === 'press' && S) { if (S.slam && S.t - S.s0 < 0.4) { a = 1 - (S.t - S.s0) / 0.4; g.globalAlpha = a; for (var j = 0; j < 4; j++) ell(g, F.x + f * 34 + (j - 1.5) * (20 + (1 - a) * 40), GY - 6 - j % 2 * 8, 14 + (1 - a) * 12, 9 + (1 - a) * 6, '#e8e4dc', 1.5); g.globalAlpha = 1; } else if (!S.hold) g.drawImage(glow('255,160,90', 34), F.x - 34, F.y - 98); }
      else if (k === 'honor') { if (!S || !S.f) { g.strokeStyle = '#ffd860'; g.lineWidth = 3; g.beginPath(); g.arc(F.x, F.y - 50, 40 + Math.sin(t * 20) * 3, 0, 7); g.stroke(); var hx = F.headP ? F.headP[0] : F.x, hy = F.headP ? F.headP[1] : F.y - 90; poly(g, [hx + f * 8, hy - 12, hx + f * 11, hy - 2, hx + f * 20, hy, hx + f * 11, hy + 2, hx + f * 8, hy + 12, hx + f * 5, hy + 2, hx - f * 4, hy, hx + f * 5, hy - 2], '#fff', 0); }
        else { g.strokeStyle = '#d8c060'; g.lineWidth = 3; g.beginPath(); for (var c2 = 0; c2 < 7; c2++) g.lineTo(F.x + f * c2 * 8, F.y - 60 + Math.sin(t * 40 + c2) * 12); g.stroke(); } }
      else if (k === 'shutter' && S) { var x0 = S.tx, fall = clamp((F.stT - m.s) / m.a, 0, 1), y1 = S.land ? GY : 70 + (GY - 70) * fall; a = S.land ? Math.max(0, 1 - (S.t - S.land) / 0.5) : 1;
        if (!S.land) ell(g, x0, GY + 2, 30 + 14 * Math.min(1, F.stT / m.s), 6, 'rgba(0,0,0,.5)', 0);
        if (F.stT >= m.s * 0.5) { g.globalAlpha = a; rr(g, x0 - 42, y1 - 150, 84, 150, 2, '#8a96a8', 2.5); for (var sl = 0; sl < 9; sl++) { g.fillStyle = sl % 2 ? '#6e7a8c' : '#9aa6b8'; g.fillRect(x0 - 40, y1 - 148 + sl * 16, 80, 8); } rr(g, x0 - 46, y1 - 8, 92, 8, 2, '#d4b06a', 2); g.globalAlpha = 1; }
        if (S.land && S.t - S.land < 0.3) { g.globalAlpha = 1 - (S.t - S.land) / 0.3; ell(g, x0 - 50, GY - 4, 16, 7, '#c8c0b0', 0); ell(g, x0 + 50, GY - 4, 16, 7, '#c8c0b0', 0); g.globalAlpha = 1; } }
      else if (k === 'comet' && F.air) { for (var c3 = 1; c3 <= 3; c3++) { g.globalAlpha = 0.5 / c3; ell(g, F.x, F.y + c3 * 18, 14 - c3 * 3, 10, '#7ad82a', 0); } g.globalAlpha = 1; g.drawImage(glow('120,255,80', 34), F.x - 34, F.y - 110); } }
    function flashFx(x, y, c) { fx.push({ k: 'flash', x: x, y: y, t: 0, c: c }); }
    function stepF(F, O, dt) {
      if (F.thr) { F.flash = Math.max(0, F.flash - dt); stepThrow(F, dt); if (F.thr) { F.pose = lerpPose(F.pose, POSE.hit || POSE.idle, 0.6); return; } }
      F.ghost = 0; F.rx = 0; F.spx = 0; F.stT += dt; F._oocT = (F._oocT || 0) + dt; F._shotCd = Math.max(0, (F._shotCd || 0) - dt); F.lockT = Math.max(0, (F.lockT || 0) - dt); F.flash = Math.max(0, F.flash - dt); if (F.hpLag == null || F.hpLag < F.hp) F.hpLag = F.hp; else if (F.hpLag > F.hp) F.hpLag = Math.max(F.hp, F.hpLag - Math.max(18, F.max * 0.55) * dt); /* C4: trailing damage drain */ F.inv = Math.max(0, F.inv - dt); F.cancel = Math.max(0, F.cancel - dt);
      if (F.st === 'atk') { var m = F.mv, T = F.stT;
        if (m.vx && T > m.s && T < m.s + m.a) F.vx = F.face * m.vx; else if (!F.air) F.vx *= 0.8;
        if (m.k === 'su' && m.kind) suStep(F, O, m, T, dt);
        else if (m.sk) spStep(F, O, m, T, dt);
        else if (T >= m.s && T < m.s + m.a) {
          if (m.shot && !F.hitDone) {
            F.hitDone = true;
            if (Math.abs(O.x - F.x) <= 46 && Math.abs(O.y - F.y) < 55) { land(F, O, m, 1); }
            else if ((F._shotCd || 0) <= 0) {
              var cad = 1 + ((F.mf && F.mf.shotCadence) || 0);
              F._shotCd = Math.max(0.16, 0.26 / Math.max(0.5, cad));
              proj.push({ x: F.x + F.face * 30, y: F.y - 68, vx: F.face * 310, o: F, m: m, t: 0, col: F.c.aura, shot: 1 });
              tone(620, now(), 0.07, 'square', 0.04);
            }
          }
          else if (m.pose === 'proj' && !F.hitDone) { F.hitDone = true; var sp = F.id === 'aoi' ? 240 : F.id === 'jin' ? 320 : F.id === 'nails' ? 310 : 260; proj.push({ x: F.x + F.face * 30, y: F.y - 66, vx: F.face * sp, o: F, m: m, t: 0, col: F.c.aura }); tone(400, now(), 0.15, 'sawtooth', 0.05); }
          else if (m.multi && hitTest(F, O)) { var n = Math.floor((T - m.s) / (m.a / m.multi)); if (n > (F.rushN | 0) - 1 && F.rushN < m.multi) { F.rushN++; var mm = {}; for (var q in m) mm[q] = m[q]; mm.dmg = m.dmg / m.multi; land(F, O, mm, 1); } }
          else if (m.sup && hitTest(F, O)) { if (!F.hitDone) { F.hitDone = true; F.rushN = 1; if (land(F, O, m, 0.3) === 'hit') { F.rushHit = true; } } else if (F.rushHit && F.rushN < 7 && T > m.s + F.rushN * 0.05) { F.rushN++; O.hp = Math.max(0, O.hp - Math.round(m.dmg * 0.1)); O.flash = 0.1; if (O.st !== 'down' && O.st !== 'hit') { O.st = 'hit'; O.stT = 0; O.hsT = Math.max(O.hsT || 0, 0.3); } spark(O.x - O.face * 8, O.y - 60, 'hit', true); if (F === P) G.score += 60; fx.push({ k: 'hit', x: O.x, y: O.y - 50 - Math.random() * 40, t: 0, big: true }); drum('s', now(), 0.3); if (O.hp <= 0 && O.st !== 'down') { O.st = 'down'; O.air = true; O.vy = -300; slow = 1; say('K.O.', 2); if (F === P) G.score += 2000; } } }
          else if (!m.multi && !m.sup && m.pose !== 'proj' && m.pose !== 'counter' && !F.hitDone && hitTest(F, O)) { F.hitDone = true; land(F, O, m, 1); }
        }
        if (m.air) { if (!F.air) { F.st = 'idle'; F.mv = null; if (!F.ai) F.lockT = LOCK; } }
        else if (T >= m.s + m.a + m.r && !F.air) { F.st = 'idle'; F.mv = null; F.rushHit = false; if (!F.ai) { F.lockT = LOCK; F.chainN = 0; } }
      }
      else if (F.st === 'hit') { F.vx *= 0.85; if (F.stT > F.hsT) F.st = 'idle'; }
      else if (F.st === 'block') { F.vx *= 0.8; if (F.stT > F.bsT) F.st = 'idle'; }
      else if (F.st === 'down') { if (!F.air) { F.vx *= 0.8; if (F.hp > 0 && F.stT > 0.9) { F.st = 'idle'; F.inv = 0.4; } } }
      /* physics */
      if (F.air) { F.vy += (F.st === 'down' ? 1900 : 2250) * dt; /* C4: snappier SF2 Turbo jump arc */ F.y += F.vy * dt; if (F.y >= GY) { F.y = GY; F.vy = 0; F.air = false; if (F.st === 'jump') F.st = 'idle'; if (F.st === 'down') { F.stT = Math.min(F.stT, 0.3); if (!F.bnc) { F.bnc = 1; F.air = true; F.vy = -170; dust(F.x); C4.bounces++; } else if (F.bnc === 1) { F.bnc = 2; dust(F.x); } } } /* C4: small knockdown floor bounce + dust */ }
      var xPrev = F.x; F.x = clamp(F.x + F.vx * dt, X0, X1); if (F.st === 'walk') F.walkD = (F.walkD || 0) + Math.abs(F.x - xPrev); else F.walkD = 0;
      /* pose */
      var tgt = POSE[F.st === 'atk' ? F.mv.pose : F.st === 'walk' ? 'walk' : F.st === 'jump' ? 'jump' : F.st === 'crouch' ? 'crouch' : F.st === 'block' ? (F.crouch ? 'cblock' : 'block') : F.st === 'hit' ? 'hit' : F.st === 'down' ? 'down' : F.st === 'win' ? 'win' : F.st === 'lose' ? 'lose' : 'idle'] || POSE.idle;
      if (F.st === 'walk') { var ph = Math.sin(F.stT * 10); tgt = { hip: 52 + Math.abs(ph) * 2, lean: 0.1, fa: tgt.fa, ba: tgt.ba, fl: [0.3 * ph + 0.1, -0.2 - Math.max(0, ph) * 0.4], bl: [-0.3 * ph - 0.1, -0.2 - Math.max(0, -ph) * 0.4] }; }
      if (F.st === 'idle') { var b2 = Math.sin(performance.now() / 160 + (F.ai ? 1 : 0)); tgt = lerpPose(POSE.idle, POSE.idle, 0); tgt.hip += b2 * 1.5; }
      var snap = F.st === 'atk' || F.st === 'hit' ? 0.6 : 0.3; F.pose = lerpPose(F.pose, tgt, Math.min(1, snap * dt * 60));
    }
    /* C4 review capture: hold the simulation on the exact hit-impact frame (spark + flash) or mid toss-arc frame; drawing keeps running */
    var c4hold = null, c4held = false;
    G.c4arm = function (m) { c4hold = m || null; c4held = false; return 1; };
    G.c4held = function () { return c4held; };
    G.step = function (dt) {
      if (c4held) return;
      if (c4hold && P && E) {
        if (c4hold === 'hit' && C4.hits.length && E.flash > 0 && fx.some(function (f) { return f.k === 'spark'; })) { c4held = true; return; }
        if (c4hold === 'toss' && E.thr && E.thr.beat === 2 && E.y <= GY - 60) { c4held = true; return; }
      }
      if (phase === 'select' || phase === 'stagesel') { selT += dt; return; }
      if (phase === 'vs') { phase = 'pre'; rT = 0; return 'go'; }
      fx.forEach(function (F) { F.t += dt; }); fx = fx.filter(function (F) { return F.t < 0.35; }); msgT = Math.max(0, (msgT || 0) - dt); shake = Math.max(0, shake - dt); superFlash = Math.max(0, superFlash - dt);
      if (freeze > 0) { freeze = Math.max(0, freeze - dt); if (freeze > 0) return; } /* v6566-shonen t606u: bufT holds through hitstop so a buffered input is not eaten */
      bufT = Math.max(0, bufT - dt); jumpQ = Math.max(0, jumpQ - dt); if (spHold >= 0 && phase === 'fight') spHold += dt; comboT -= dt;
      var sdt = slow > 0 ? dt * 0.3 : dt; slow = Math.max(0, slow - dt);
      rT += dt;
      if (phase === 'pre') { faceTo(P, E); faceTo(E, P); if (rT < 0.05) say('ROUND ' + rnd, 1); if (rT > 1.0 && rT - dt <= 1.0) { say('FIGHT!', 0.7); tone(880, now(), 0.2, 'square', 0.07); } if (rT > 1.4) { phase = 'fight'; rT = 0; } stepF(P, E, sdt); stepF(E, P, sdt); return; }
      if (phase === 'fight') {
        roundT -= sdt;
        ctrl(P, E, sdt); ctrl(E, P, sdt);
        faceTo(P, E); faceTo(E, P);
        stepF(P, E, sdt); stepF(E, P, sdt);
        var gap = Math.abs(P.x - E.x), mn = 30 * (P.c.w + E.c.w) / 2; if (gap < mn && !P.air && !E.air && !P.ghost && !E.ghost) { var push = (mn - gap) / 2, d = P.x < E.x ? -1 : 1; P.x = clamp(P.x + d * push, X0, X1); E.x = clamp(E.x - d * push, X0, X1); }
        proj.forEach(function (q) { q.t += sdt; q.x += q.vx * sdt; var O = q.o === P ? E : P; if (q.su) { stormStep(q, O, sdt); return; } if (!q.dead && Math.abs(O.x - q.x) < 22 * O.c.w && (O.y - 120 < q.y && O.y > q.y - 10) && !(O.st === 'down')) { q.dead = 1; var mm = q.m; land(q.o, O, mm, 1); } });
        for (var i = 0; i < proj.length; i++) for (var j = i + 1; j < proj.length; j++) { var a = proj[i], b = proj[j]; if (a.o !== b.o && Math.abs(a.x - b.x) < (a.su || b.su ? 34 : 20)) { if (a.su && !b.su) { b.dead = 1; continue; } if (b.su && !a.su) { a.dead = 1; continue; } a.dead = b.dead = 1; flashFx((a.x + b.x) / 2, a.y, '255,255,255'); } }
        proj = proj.filter(function (q) { if (!q.dead && (q.x <= -20 || q.x >= SW + 20)) { fx.push({ k: 'ppuff', x: clamp(q.x, 4, SW - 4), y: q.y, t: 0, su: !!q.su }); C4.puffs++; } /* C4: dissipation puff when a shot expires at max range */ return !q.dead && q.x > -20 && q.x < SW + 20; });
        if (P.hp <= 0 || E.hp <= 0 || roundT <= 0) { phase = 'ko'; rT = 0; if (roundT <= 0 && P.hp > 0 && E.hp > 0) say('TIME', 1.2); }
        return; }
      if (phase === 'ko') { stepF(P, E, sdt); stepF(E, P, sdt); faceTo(P, E); faceTo(E, P); if (rT > 1.6) { faceTo(P, E, 1); faceTo(E, P, 1); var pw = P.hp / P.max >= E.hp / E.max && P.hp > 0;
          if (pw) { wins[0]++; P.st = 'win'; E.st = E.hp > 0 ? 'lose' : 'down'; var tb = Math.max(0, Math.ceil(roundT)) * 40, vb = P.hp * 20, pb = P.hp >= P.max ? 3000 : 0; G.score += tb + vb + pb; say(pb ? 'PERFECT!' : 'YOU WIN', 1.6); fx.push({ k: 'tally', t: 0, s: 'TIME +' + tb + '  VITALITY +' + vb + (pb ? '  PERFECT +3000' : '') }); }
          else { wins[1]++; E.st = 'win'; P.st = P.hp > 0 ? 'lose' : 'down'; say('YOU LOSE', 1.6); }
          phase = 'post'; rT = 0; } return; }
      if (phase === 'post') { stepF(P, E, sdt); stepF(E, P, sdt); faceTo(P, E, 1); faceTo(E, P, 1); if (rT > 2.2) { if (wins[0] >= 2) { phase = 'done'; return (HH || G.stage >= 4) ? 'win' : 'clear'; } if (wins[1] >= 2) { phase = 'done'; return 'dead'; } rnd++; startRound(); } return; }
    };
    /* ---------- drawing ---------- */
    /* v6568-hhsp (Erik t693u): crisp fighters. fb = { g, k } is the host's fighter buffer (a transparent canvas over the screen at min(dpr, 2));
       the fighters + hit FX go there at k px per design unit, everything else stays on the 1x screen. Sets fb.bb = [x, y, w, h] (design units)
       for the host to post-process / clear next frame. Without fb (intro, results, select) everything draws on g as before. */
    /* v6568-hhsp: cache each fighter pose at the overlay scale (min(dpr, 2)) and blit with drawImage. Path-raster at 2x every frame missed the heat gate. */
    var FSPR = (K.FSPR || { w: 200, h: 240, ox: 100, oy: 220 }), FC = {}, FQ = [], FDEAD = [], FMAX = 72, FMSK = null;
    function qk(v, s) { return Math.round(v / s); }
    function poseKey(F) {
      var SS = root.FFF_SS, id0 = (F.c && F.c.id) || F.id;
      if (SS && SS.SPR_META && SS.SPR_META[id0]) {
        return 'ss|' + id0 + '|' + ssFrameName(F, performance.now() / 1000) + '|' + (F.face > 0 ? 'R' : 'L') + '|' + (F.flash > 0 ? 'F' : '');
      }
      var p = F.pose, a = 0.07, h = 0.25;
      function p2(v) { return qk(v[0], a) + '_' + qk(v[1], a); }
      return F.c.id + (F.rx ? 'r' + qk(F.rx, 0.39) : '') + (F.spx ? 's' + qk(F.spx, 0.25) : '') + (F.face > 0 ? 'R' : 'L') + (F.flash > 0 ? 'F' : '') + qk(p.hip, h) + ',' + qk(p.lean, a) + ',' + qk(p.hd || 0, a) + ':' + p2(p.fa) + p2(p.ba) + p2(p.fl) + p2(p.bl);
    }
    function bakeLcdSpr(c, W, H) {
      if (!FMSK) FMSK = document.createElement('canvas');
      if (FMSK.width < W) FMSK.width = W; if (FMSK.height < H) FMSK.height = H;
      var m = FMSK.getContext('2d'); m.globalCompositeOperation = 'copy'; m.drawImage(c, 0, 0, W, H, 0, 0, W, H);
      var q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0);
      q.globalCompositeOperation = 'color'; q.fillStyle = '#8bac0f'; q.fillRect(0, 0, W, H);
      q.globalCompositeOperation = 'multiply'; q.fillStyle = '#c8d89a'; q.fillRect(0, 0, W, H);
      q.globalCompositeOperation = 'screen'; q.fillStyle = '#0f2a0f'; q.fillRect(0, 0, W, H);
      q.globalCompositeOperation = 'destination-in'; q.drawImage(FMSK, 0, 0, W, H, 0, 0, W, H);
      q.globalCompositeOperation = 'source-over';
    }
    function sprReap() { var i; for (i = 0; i < FDEAD.length; i++) FDEAD[i].width = 0; FDEAD = []; }
    function fighterSpr(F, k, bake) {
      var key = poseKey(F) + '|' + k + (bake || ''), c = FC[key], i, o;
      if (c) { i = FQ.indexOf(key); if (i >= 0) { FQ.splice(i, 1); FQ.push(key); } return c; }
      c = document.createElement('canvas'); var W = Math.ceil(FSPR.w * k), H = Math.ceil(FSPR.h * k);
      c.width = W; c.height = H;
      var q = c.getContext('2d'); q.setTransform(k, 0, 0, k, FSPR.ox * k, FSPR.oy * k);
      var pr = { c: F.c, pose: F.pose, face: F.face, flash: F.flash, x: 0, y: 0, st: F.st || 'idle', air: F.air, rx: F.rx, spx: F.spx }; drawFighter(q, pr, 0, 1); c.hand = pr.hand; c.foot = pr.footP; c.head = pr.headP;
      if (bake === 'lcd') bakeLcdSpr(c, W, H);
      c.ox = FSPR.ox; c.oy = FSPR.oy; c.dw = FSPR.w; c.dh = FSPR.h;
      FC[key] = c; FQ.push(key);
      /* defer width=0 so a sprite already queued for this frame is not nuked mid-flush */
      if (FQ.length > FMAX) { o = FQ.shift(); if (FC[o]) { FDEAD.push(FC[o]); delete FC[o]; } }
      return c;
    }
    function blitFighter(g, F, k, bake, fb, ox) { var c = fighterSpr(F, k, bake); if (c && c.hand) { F.hand = [F.x + c.hand[0], F.y + c.hand[1]]; F.footP = [F.x + c.foot[0], F.y + c.foot[1]]; F.headP = [F.x + c.head[0], F.y + c.head[1]]; } /* v6568-hhsp2: FX anchors (blade, sash, streak) on the sprite path too */ if (fb && fb.blit) { fb.blit(F, c, ox || 0); return; } if (c && c.width) g.drawImage(c, F.x - c.ox, F.y - c.oy, c.dw, c.dh); }
    function sprClear() { sprReap(); for (var i = 0; i < FQ.length; i++) { if (FC[FQ[i]]) FC[FQ[i]].width = 0; } FC = {}; FQ = []; if (FMSK) { FMSK.width = FMSK.height = 0; } }
    function fbBox() { var x0 = Math.min(P.x, E.x) - 120, x1 = Math.max(P.x, E.x) + 120, y0 = Math.min(P.y, E.y) - 205, y1 = GY + 16;
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); return [x0, y0, Math.min(SW, Math.ceil(x1)) - x0, Math.min(SH, Math.ceil(y1)) - y0]; }
    G.draw = function (g, t, fb) {
      sprReap();
      if (phase === 'select') return drawSelect(g, t);
      if (phase === 'stagesel') return drawStageSelect(g, t);
      if (!P) return;
      var ox = shake > 0 ? (Math.random() - 0.5) * 2 * shake * 20 : 0, oy = shake > 0 ? (Math.random() - 0.5) * shake * 20 : 0; g.save(); g.translate(ox, oy); /* C4: 2-4 px micro-shake */
      var curStg = (!HH && G.stage === 0 && pickedStage) ? pickedStage : E.c.stage; K.blit(g, stageBg(curStg), 0, 0);
      if (superFlash > 0) { g.fillStyle = 'rgba(0,0,0,' + Math.min(0.6, superFlash * 1.5) + ')'; g.fillRect(0, 0, SW, SH); }
      proj.forEach(function (q) { if (q.su) { for (var w = 0; w < 4; w++) { var wy = q.y + 34 - w * 26, ww = 14 + w * 6, ph = q.t * 14 + w; ell(g, q.x, wy, ww, 6, 'rgba(' + q.col + ',' + (0.5 + w * 0.1) + ')', 2); rr(g, q.x + Math.cos(ph) * ww - 4, wy - 7, 8, 13, 1.5, '#f8f0d8', 1.5); } g.drawImage(glow(q.col, 40), q.x - 40, q.y - 50); return; } var r = 14 + Math.sin(q.t * 30) * 2; g.drawImage(glow(q.col, 30), q.x - 30, q.y - 30); ell(g, q.x, q.y, r * 0.7, r * 0.55, 'rgba(' + q.col + ',.9)', 2);
        if (q.shot || q.o.id === 'nails') { g.fillStyle = HH ? '#0f380f' : '#f4f0ff'; g.fillRect(q.x - 9, q.y - 2, 18, 4); g.fillStyle = HH ? '#306230' : '#b478f8'; g.fillRect(q.x - 14, q.y - 1, 8, 2); }
        else if (q.o.id === 'aoi') { g.save(); g.translate(q.x, q.y); g.rotate(q.t * 22); g.fillStyle = HH ? '#0f380f' : '#e83852'; for (var si = 0; si < 4; si++) { g.rotate(PI / 2); g.beginPath(); g.moveTo(0, -11); g.lineTo(3, -3); g.lineTo(0, 0); g.lineTo(-3, -3); g.closePath(); g.fill(); } g.restore(); }
        else if (q.o.id === 'ryo') { g.fillStyle = HH ? '#0f380f' : '#9850e8'; g.beginPath(); g.moveTo(q.x + (q.vx > 0 ? 16 : -16), q.y); g.lineTo(q.x - (q.vx > 0 ? 14 : -14), q.y - 6); g.lineTo(q.x - (q.vx > 0 ? 14 : -14), q.y + 6); g.closePath(); g.fill(); }
        else if (q.o.id === 'jin') { ell(g, q.x, q.y, 16, 10, HH ? '#0f380f' : '#ffd048', 2); ell(g, q.x, q.y, 9, 5, HH ? '#9bbc0f' : '#d82828', 0); } });
      var back = P.st === 'atk' ? E : P, front = back === P ? E : P; suDraw(g, back, t); suDraw(g, front, t); spDraw(g, back, t); spDraw(g, front, t);
      /* v6568-hhsp: special FX stay on the 1x layer (hi-res particles were a heat cost). Fighters go on the 2x overlay via a cached sprite blit. */
      if (superFlash > 0) { var F0 = (P.meter === 0 || P.dbg) && P.st === 'atk' && P.mv && P.mv.sup ? P : E; g.drawImage(glow(F0.c.aura, 80), F0.x - 80, F0.y - 150); }
      fx.forEach(function (F) { var a = 1 - F.t / 0.35;
        if (F.k === 'hit') { g.globalAlpha = a; g.drawImage(glow('255,240,160', F.big ? 34 : 24), F.x - (F.big ? 34 : 24), F.y - (F.big ? 34 : 24)); g.strokeStyle = '#fff'; g.lineWidth = 3; for (var i = 0; i < 6; i++) { var an = i * 1.05, r1 = 6 + F.t * 80; g.beginPath(); g.moveTo(F.x + Math.cos(an) * r1, F.y + Math.sin(an) * r1); g.lineTo(F.x + Math.cos(an) * (r1 + 10), F.y + Math.sin(an) * (r1 + 10)); g.stroke(); } g.globalAlpha = 1; }
        else if (F.k === 'blk') { g.globalAlpha = a; g.strokeStyle = '#7fe8ff'; g.lineWidth = 4; g.beginPath(); g.arc(F.x, F.y, 10 + F.t * 60, -1, 1); g.stroke(); g.globalAlpha = 1; }
        else if (F.k === 'arm') { g.globalAlpha = a; g.strokeStyle = '#ff9a3a'; g.lineWidth = 4; g.beginPath(); g.arc(F.x, F.y, 20 + F.t * 50, 0, 7); g.stroke(); g.globalAlpha = 1; }
        else if (F.k === 'spark') { var gb = !!HH, n = F.big ? 10 : 8, R0 = (F.big ? 8 : 5) + F.t * (F.big ? 70 : 50);
          g.globalAlpha = Math.min(1, a * 1.4);
          if (gb) { g.strokeStyle = '#0f380f'; g.fillStyle = F.kind === 'block' ? '#9bbc0f' : '#0f380f'; } /* C4: darkest-shade starburst = high contrast on the light LCD */ else { g.strokeStyle = F.kind === 'block' ? '#7fe8ff' : '#ffd24a'; g.fillStyle = F.kind === 'block' ? '#d8fbff' : '#fff6d0'; }
          g.lineWidth = F.big ? 3 : 2; g.beginPath();
          for (var si = 0; si < n; si++) { var an2 = si * 6.2832 / n + 0.3, r2 = R0 * (si % 2 ? 0.55 : 1); g.moveTo(F.x + Math.cos(an2) * R0 * 0.25, F.y + Math.sin(an2) * R0 * 0.25); g.lineTo(F.x + Math.cos(an2) * (R0 * 0.25 + r2), F.y + Math.sin(an2) * (R0 * 0.25 + r2)); }
          g.stroke(); g.beginPath(); for (var sj = 0; sj < 8; sj++) { var a3 = sj * 0.7854, rr3 = (sj % 2 ? 3 : 7) * (1 - F.t * 1.5 > 0.3 ? 1 - F.t * 1.5 : 0.3) * (F.big ? 1.4 : 1); var px3 = F.x + Math.cos(a3) * rr3, py3 = F.y + Math.sin(a3) * rr3; if (sj) g.lineTo(px3, py3); else g.moveTo(px3, py3); } g.closePath(); g.fill();
          if (gb && F.kind === 'block') { g.strokeStyle = '#9bbc0f'; g.lineWidth = 2; g.beginPath(); g.arc(F.x, F.y, 6 + F.t * 50, 0, 6.2832); g.stroke(); }
          g.globalAlpha = 1; }
        else if (F.k === 'dust') { g.globalAlpha = a * 0.8; var dc = HH ? '#8bac0f' : '#d9cdb8'; for (var di = -1; di <= 1; di++) ell(g, F.x + di * (6 + F.t * 40), F.y - 3 - F.t * 18, 5 + F.t * 22, 3 + F.t * 12, dc, 0); g.globalAlpha = 1; }
        else if (F.k === 'ppuff') { g.globalAlpha = a; var pc = HH ? '#9bbc0f' : '#fff4d8'; for (var pi = 0; pi < 5; pi++) { var pa = pi * 1.2566 + 0.4; g.fillStyle = pc; g.fillRect(Math.round(F.x + Math.cos(pa) * F.t * 40) - 2, Math.round(F.y + Math.sin(pa) * F.t * 30) - 2, F.t < 0.2 ? 5 : 3, F.t < 0.2 ? 5 : 3); } g.globalAlpha = 1; }
        else if (F.k === 'puff') { g.globalAlpha = a * 0.7; ell(g, F.x, F.y - F.t * 30, 8 + F.t * 30, 5 + F.t * 14, '#e8e4dc', 0); g.globalAlpha = 1; }
        else if (F.k === 'pts') { g.globalAlpha = a; otxt(g, F.s, F.x, F.y - F.t * 60, 14, '#7aff9a'); g.globalAlpha = 1; }
        else if (F.k === 'flash') { g.globalAlpha = a; g.drawImage(glow(F.c, 50), F.x - 50, F.y - 50); g.globalAlpha = 1; } });

      var g1 = g;
      if (fb && fb.blit) { g.restore(); fb.bb = fbBox(); blitFighter(null, back, fb.k || 1, fb.bake, fb, ox); blitFighter(null, front, fb.k || 1, fb.bake, fb, ox); }
      else if (fb && fb.g) { g.restore(); fb.bb = fbBox(); if (fb.begin) fb.begin(fb.bb); g = fb.g; g.save(); g.translate(ox, oy || 0);
        blitFighter(g, back, fb.k || 1, fb.bake); blitFighter(g, front, fb.k || 1, fb.bake); g.restore(); g = g1; }
      else { drawFighter(g, back, t); drawFighter(g, front, t); g.restore(); }
      hud(g, t);
    };
    function bar(g, x, y, w, v, max, flip, col, lag) { rr(g, x, y, w, 16, 4, '#1a0a0a', 2.5); var k = clamp(v / max, 0, 1), bw = (w - 4) * k;
      if (lag != null && lag > v) { var lw = (w - 4) * clamp(lag / max, 0, 1); g.fillStyle = HH ? '#306230' : '#ff8a3a'; if (flip) g.fillRect(x + w - 2 - lw, y + 2, lw - bw, 12); else g.fillRect(x + 2 + bw, y + 2, lw - bw, 12); } /* C4: trailing damage-drain segment */
      rr(g, flip ? x + w - 2 - bw : x + 2, y + 2, bw, 12, 3, k > 0.3 ? col : (HH ? '#306230' : '#ff3a3a'), 0); }
    var HUD_BOXES = [];
    function hudName(g, s, x, y, al, maxW) {
      var px = 12; g.font = '900 ' + px + 'px system-ui,"Noto Sans CJK JP",sans-serif';
      var w = g.measureText(s).width;
      while (w > maxW && px > 7) { px -= 0.5; g.font = '900 ' + px + 'px system-ui,"Noto Sans CJK JP",sans-serif'; w = g.measureText(s).width; }
      g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(s, x, y, maxW);
      HUD_BOXES.push({ n: s, x0: al === 'left' ? x : x - w, x1: al === 'left' ? x + w : x, px: px });
    }
    function hud(g, t) {
      HUD_BOXES.length = 0;
      bar(g, 10, 30, 146, P.hp, P.max, false, '#ffd860', P.hpLag); bar(g, SW - 156, 30, 146, E.hp, E.max, true, '#ffd860', E.hpLag);
      /* GG-259 C3: long HUD names (MAGNUS STEELBORNE, LUCIEN DE VALMONT) shrink to stay clear of the round-win circles beside the timer */
      hudName(g, P.c.n, 12, 56, 'left', SW / 2 - 34 - 14 - 5 - 12 - 6); hudName(g, E.c.n, SW - 12, 56, 'right', SW - 12 - (SW / 2 + 34 + 14 + 5 + 12));
      if (P.pk && P.pk.st > 1) txt(g, '\u2605' + P.pk.st, 12, 72, 10, '#ffd860', 'left'); if (E.pk && E.pk.st > 1) txt(g, '\u2605' + E.pk.st, SW - 12, 72, 10, '#ffd860', 'right'); /* v6568-hhsp: star level */
      for (var i = 0; i < 2; i++) { ell(g, SW / 2 - 34 - i * 14, 56, 5, 5, i < wins[0] ? '#ffd860' : 'rgba(255,255,255,.2)', 1.5); ell(g, SW / 2 + 34 + i * 14, 56, 5, 5, i < wins[1] ? '#ffd860' : 'rgba(255,255,255,.2)', 1.5); } /* v6566-shonen: round pips beside the timer so long names fit */
      rr(g, SW / 2 - 22, 28, 44, 34, 6, 'rgba(0,0,0,.6)', 2, '#ffd860'); mono(g, String(Math.max(0, Math.ceil(roundT))), SW / 2, 46, 20, roundT < 10 ? '#ff4a5a' : '#ffd860', 'center');
      /* super bars */
      /* v6566-shonen: one super bar (yours), wide; when full it pulses and says to tap SPECIAL */
      var full = P.meter >= 100; rr(g, 10, SH - 30, SW - 20, 18, 6, '#0a0614', 2.5); rr(g, 13, SH - 27, (SW - 26) * clamp(P.meter / 100, 0, 1), 12, 4, full ? (((t * 6) | 0) % 2 ? '#ff5ac8' : '#ffd860') : '#5ad8ff', 0);
      txt(g, full ? (HH ? 'SUPER READY \u00b7 TAP B' : 'SUPER READY \u00b7 TAP SPECIAL') : 'SUPER', SW / 2, SH - 21, full ? 11 : 10, full ? INK : 'rgba(255,255,255,.85)');
      if (combo >= 2 && comboT > 0) { otxt(g, combo + ' HITS', 70, 120, 20, '#ffd860'); }
      if (msgT > 0) otxt(g, msg, SW / 2, 200, msg.length > 10 ? 24 : 40, msg === 'K.O.' ? '#ff4a3a' : '#fff');
      fx.forEach(function (F) { if (F.k === 'tally') txt(g, F.s, SW / 2, 250, 11, '#7aff9a'); });
      if (phase === 'post' || phase === 'ko') { var tl = null; fx.forEach(function (F) { if (F.k === 'tally') tl = F; }); }
    }
    function drawSelect(g, t) {
      var bg = g.createLinearGradient(0, 0, 0, SH); bg.addColorStop(0, '#2a0a06'); bg.addColorStop(1, '#0a0614'); g.fillStyle = bg; g.fillRect(0, 0, SW, SH);
      var c = CH[ORDER[sel]]; g.drawImage(glow(c.aura, 90), 90 - 90, 170 - 90);
      drawFighter(g, { c: c, pose: lerpPose(POSE.idle, POSE.idle, 0), face: 1, flash: 0, x: 92, y: 268, st: 'idle' }, t, 1.22); /* GG-259 C3: preview stays below SELECT YOUR FIGHTER */
      /* v6566-shonen t604u: keep the tall hair at full size; paint the title last so it sits above the spikes */
      otxt(g, 'SELECT YOUR FIGHTER', SW / 2, 44, 20, '#ffd860');
      otxt(g, c.n, 262, 84, c.n.length > 9 ? 20 : 24, '#fff'); txt(g, c.full, 262, 108, 10, '#ffd860');
      var M = c.mv; [['TAP SPECIAL', M.sp[0]], ['HOLD SPECIAL', M.spf[0]], ['FULL BAR \u00b7 SUPER \u00b7 ' + SUDESC[M.su[2]], M.su[0]]].forEach(function (q, i) { txt(g, q[0], 190, 130 + i * 30, 9, '#7fe8ff', 'left'); txt(g, q[1], 190, 143 + i * 30, 12, '#fff', 'left', 800); });
      txt(g, c.role || '', 262, 218, 10, '#7aff9a', 'center', 800); txt(g, 'HP ' + c.hp + '  \u00b7  SPEED ' + c.spd, 262, 232, 10, 'rgba(255,255,255,.7)');
      for (var i = 0; i < 6; i++) { var C0 = CH[ORDER[i]], x = 34 + (i % 3) * 102, y = 280 + ((i / 3) | 0) * 92, on = i === sel;
        rr(g, x, y, 92, 84, 10, on ? 'rgba(' + C0.aura + ',.35)' : 'rgba(255,255,255,.06)', on ? 4 : 2, on ? '#ffd860' : 'rgba(255,255,255,.25)');
        g.save(); g.beginPath(); g.rect(x + 2, y + 2, 88, 64); g.clip(); drawFighter(g, { c: C0, pose: POSE.idle, face: 1, flash: 0, x: x + 46, y: y + 64, st: 'idle' }, t, 0.39); g.restore(); /* GG-259 C3: whole fighter head-to-feet inside the tile above the name bar */
        g.fillStyle = 'rgba(8,4,12,.72)'; g.fillRect(x + 3, y + 66, 86, 15);
        txt(g, C0.n, x + 46, y + 74, C0.n.length > 13 ? 8 : C0.n.length > 9 ? 9 : 10, on ? '#ffd860' : '#fff'); }
      rr(g, SW - 84, 246, 76, 22, 6, 'rgba(255,216,96,0.18)', 1.5, '#ffd860');
      txt(g, 'MODS', SW - 46, 257, 11, '#ffd860', 'center', 800);
      if (((t * 2) | 0) % 2) txt(g, 'Tap again or press ATTACK for Stage Select', SW / 2, 474, 11, '#7aff9a', 'center', 800);
    }
    function drawStageSelect(g, t) {
      var bg = g.createLinearGradient(0, 0, 0, SH); bg.addColorStop(0, '#140c24'); bg.addColorStop(1, '#080610'); g.fillStyle = bg; g.fillRect(0, 0, SW, SH);
      otxt(g, 'SELECT STAGE', SW / 2, 34, 22, '#ffd860');
      txt(g, 'SIX REALMS HOME STAGES · TOURNAMENT USES HOME REALM', SW / 2, 56, 9, '#7fe8ff', 'center', 700);
      var SS = root.FFF_SS, ord = (SS && SS.STAGE_ORDER) || ['modern', 'victorian', 'steamwar', 'industrial', 'feudal', 'year2140'];
      for (var i = 0; i < 6; i++) {
        var k = ord[i], sm = SS && SS.STAGE_META && SS.STAGE_META[k];
        var sx = 16 + (i % 2) * 168, sy = 76 + ((i / 2) | 0) * 104, on = stageSel === i;
        rr(g, sx, sy, 162, 94, 8, on ? 'rgba(255,216,96,0.22)' : 'rgba(255,255,255,0.06)', on ? 3 : 1.5, on ? '#ffd860' : 'rgba(255,255,255,0.25)');
        if (sm) {
          var th = SS.loadImg(sm.thumb);
          if (th && th.complete && th.naturalWidth > 0) {
            g.save(); g.imageSmoothingEnabled = false; g.drawImage(th, sx + 4, sy + 4, 154, 68); g.restore();
          } else {
            g.fillStyle = sm.sky || '#1c1830'; g.fillRect(sx + 4, sy + 4, 154, 68);
          }
          txt(g, sm.name.toUpperCase(), sx + 81, sy + 82, 10, on ? '#ffd860' : '#fff', 'center', 800);
        }
      }
      var rOn = stageSel === 6;
      rr(g, 16, 398, SW - 32, 46, 8, rOn ? 'rgba(122,255,154,0.25)' : 'rgba(255,255,255,0.08)', rOn ? 3 : 1.5, rOn ? '#7aff9a' : 'rgba(255,255,255,0.3)');
      otxt(g, 'RANDOM REALM', SW / 2, 421, 16, rOn ? '#7aff9a' : '#fff');
      if (((t * 2) | 0) % 2) txt(g, 'Tap again or press ATTACK to start match', SW / 2, 474, 11, '#7aff9a', 'center', 800);
    }
    /* ---------- title ---------- */
    var TT = null;
    G.title = function (g, t) {
      if (!TT) TT = K.layer(SW, SH, function (q) { var bg = q.createLinearGradient(0, 0, 0, SH); bg.addColorStop(0, '#1a0604'); bg.addColorStop(0.55, '#5a1a08'); bg.addColorStop(1, '#ff8a2a'); q.fillStyle = bg; q.fillRect(0, 0, SW, SH);
        for (var i = 0; i < 14; i++) { q.fillStyle = 'rgba(255,200,90,' + (0.05 + (i % 3) * 0.04) + ')'; poly(q, [SW / 2, 260, SW / 2 + Math.cos(i * 0.45) * 400, 260 + Math.sin(i * 0.45) * 400, SW / 2 + Math.cos(i * 0.45 + 0.2) * 400, 260 + Math.sin(i * 0.45 + 0.2) * 400], q.fillStyle, 0); }
        otxt(q, '\u5c11\u5e74\u5bfe\u6c7a', SW / 2, 64, 34, '#ffd860'); otxt(q, 'SH\u014cNEN', SW / 2, 112, 46, '#fff', 'center', '#ff5a1a'); otxt(q, 'SHOWDOWN', SW / 2, 160, 44, '#ff9a3a'); });
      K.blit(g, TT, 0, 0);
      var a = CH[ORDER[((t / 2.2) | 0) % 6]], b = CH[ORDER[(((t / 2.2) | 0) + 3) % 6]];
      drawFighter(g, { c: a, pose: POSE.p, face: 1, flash: 0, x: 100, y: 440, st: 'atk' }, t, 1.3); drawFighter(g, { c: b, pose: POSE.block, face: -1, flash: 0, x: 262, y: 440, st: 'idle' }, t, 1.3); /* GG-259 C3: fighters clear of the subtitle */
      txt(g, '6 FIGHTERS \u00b7 5-MATCH ARCADE LADDER', SW / 2, 196, 12, '#fff'); txt(g, 'Two buttons \u00b7 auto-block \u00b7 supers', SW / 2, 216, 11, '#ffe0c0', 'center', 700);
    };
    G.dispose = function () { sprClear(); bgL = {}; TT = null; };
    G.dbg = function (o) { o = o || {}; if (phase === 'select' || phase === 'stagesel') { if (o.sel != null) sel = o.sel; if (o.stageSel != null) stageSel = o.stageSel; confirmSel(true); phase = 'pre'; } if (o.lives) { P.max = P.hp = 9999; } if (o.foeHp != null) E.hp = o.foeHp; if (o.meter) P.meter = 100; return { phase: phase, p: P && P.hp, e: E && E.hp, foe: E && E.id, me: P && P.id, wins: wins, rnd: rnd }; };
    G.phase = function () { return phase; }; G.setStageSel = function (i) { stageSel = i | 0; }; G.stageSel = function () { return stageSel; }; G._pe = function () { return [P, E]; }; G._pj = function () { return proj.length; };
    /* v6566-handheld: one still figure for the menu cards / LCD (no loop) */
    G.figure = function (q, id, x, y, sc, pose) { var c = CH[id]; if (!c) return; drawFighter(q, { c: c, pose: POSE[pose || 'win'] || POSE.idle, face: 1, flash: 0, x: x, y: y, st: 'idle' }, 0, sc || 1); };
    G.c4 = function () { var fr = function (F) { return F ? { st: F.st, fr: ssFrameName(F, 0), hp: F.hp, lag: F.hpLag, x: Math.round(F.x), y: Math.round(F.y), vx: Math.round(F.vx), flash: F.flash > 0, thr: F.thr ? F.thr.beat : 0, air: !!F.air } : null; };
      return { freeze: freeze, shake: shake, hits: C4.hits.slice(), throws: C4.throws.slice(), puffs: C4.puffs, blocks: C4.blocks, sfx: C4.sfx.slice(), bounces: C4.bounces, fx: fx.map(function (f) { return f.k; }), proj: proj.length, P: fr(P), E: fr(E), phase: phase, hh: !!HH }; };
    G.c4setup = function (o) { o = o || {}; if (!P || !E) return null; [P, E].forEach(function (F) { F.st = 'idle'; F.mv = null; F.vx = 0; F.vy = 0; F.air = false; F.y = GY; F.thr = null; F.inv = 0; F.hp = F.max; F.hpLag = F.max; });
      P.x = o.px == null ? 150 : o.px; E.x = o.ex == null ? 190 : o.ex; P.face = 1; E.face = -1; P.ai = false; if (o.cpuStill) { E.ai = false; E.want = {}; } if (o.noBlock) { E.lockT = 99; } phase = 'fight'; roundT = 60; C4.hits = []; C4.throws = []; C4.puffs = 0; C4.blocks = 0; return G.c4(); };
    G.c4move = function (who, k) { var F = who === 'e' ? E : P; if (!F) return false; F.st = 'idle'; return doMove(F, k); };
    G.c4shot = function () { if (!P) return 0; proj.push({ x: P.x - 30, y: P.y - 66, vx: -300, o: P, m: { dmg: 6, hs: 0.3, bs: 0.2, kb: 90, pose: 'proj', k: 'sp' }, t: 0, col: P.c.aura }); return proj.length; };
    G.hudBoxes = function () { return HUD_BOXES.map(function (h) { return { n: h.n, x0: h.x0, x1: h.x1, px: h.px }; }); };
    G.wins = function () { return wins ? wins.slice() : [0, 0]; };
    G.post = function (g, t) { if (P && E && phase !== 'select') gbFx(g, t);
      if (HH && P && E && phase !== 'select' && phase !== 'stagesel') { /* C4: Kitsune BOY hit / guard starburst drawn after the LCD grade in the brightest + darkest DMG shades, on top of the fighters */
        fx.forEach(function (F) { if (F.k !== 'spark') return; var a = 1 - F.t / 0.35, n = F.big ? 12 : 10, R0 = (F.big ? 16 : 13) + F.t * 40;
          g.save(); g.globalAlpha = Math.min(1, a * 1.4);
          g.beginPath(); for (var si = 0; si <= n; si++) { var an2 = si * 6.2832 / n + 0.3, r2 = (si % 2 ? 0.45 : 1) * R0; var sx = Math.round(F.x + Math.cos(an2) * r2), sy = Math.round(F.y + Math.sin(an2) * r2); if (si) g.lineTo(sx, sy); else g.moveTo(sx, sy); } g.closePath();
          g.fillStyle = '#9bbc0f'; g.fill(); g.strokeStyle = '#0f380f'; g.lineWidth = 2; g.lineJoin = 'miter'; g.stroke();
          g.fillStyle = '#0f380f'; g.fillRect(Math.round(F.x) - 2, Math.round(F.y) - 2, 4, 4);
          g.restore(); });
      } }; /* glitchdbg: hhPlay calls this after hhGreen */
    G._gb = function () { return gbF ? { on: 1, ai: !!gbF.ai, t0: gbT0 } : { on: 0 }; }; /* glitchdbg: test hook (burst state) */
    G._in = function () { return { buf: buf, bufT: bufT, spHold: spHold, jumpQ: jumpQ, blocks: G._blocks | 0, freeze: freeze }; };
    G.resetCtrl = function () { buf = null; bufT = 0; spHold = -1; jumpQ = 0; freeze = 0; G.noHS = false; if (G._rawStep) G.step = G._rawStep; };
    /* v6568-cheats hook (wrappers only; hhsp2 specials / AI / draw stay as written) */
    function dsAI(F, O) { if (!dsCan(F)) return; var dist = Math.abs(O.x - F.x); if (dist > 130 || O.air) return; var W = F.want, r = Math.random(), go = false;
      if (O.st === 'hit' || O.st === 'down') go = r < 0.7;
      else if (O.st === 'atk' && O.mv && O.stT >= O.mv.s + O.mv.a) go = r < 0.6;
      if (!go && F.hp < F.max * 0.45) go = r < 0.5;
      if (!go && roundT < 25) go = r < (roundT < 12 ? 0.9 : 0.5);
      if (!go && F.meter >= 60) go = r < 0.28;
      if (go) { W.act = 'su'; W.block = false; W.crouch = false; W.jump = false; W.mv = 0; } }
    var stepF0 = stepF; stepF = function (F, O, dt) { if (F.glT > 0) F.glT = Math.max(0, F.glT - dt); return stepF0(F, O, dt); };
    var aiThink0 = aiThink; aiThink = function (F, O, dt) { var a0 = F.aiT; aiThink0(F, O, dt); if (F.aiT > a0 && F.dbl && !F.dsUsed) dsAI(F, O); };
    /* v6567: Double Shot is SPECIAL (B) alone.
     * When the cheat is loaded, unused this match, and the meter is at DS_MIN+
     * but not full, pressing SPECIAL fires the SUPER early (once). A full bar
     * is the normal super. A is always a normal attack. No A+SPECIAL chord.
     * Keyboard (x) and the on-screen B both reach this G.press. Glitch AI still
     * uses dsAI / dsEarly; the tell is unchanged. */
    function dsStance(F) { return F && !F.air && (F.st === 'idle' || F.st === 'walk' || F.st === 'crouch' || F.st === 'block' || F.st === 'atk'); }
    function tryDS() {
      if (!dsCan(P) || !dsStance(P)) return false;
      if (!doMove(P, 'su', true)) return false;
      buf = null; bufT = 0; spHold = -1; P.chainN = 0; return true;
    }
    var press0 = G.press;
    G.press = function (k) {
      if (k === 'sp' && P && phase === 'fight' && tryDS()) return;
      return press0(k);
    };
    /* ---------- glitchdbg: DEBUG MODE screen glitch (Ernest t4163u / t4164u / t4165u) ----------
     * One short burst (GB_DUR, overlay clock) every time a DEBUG MODE super fires, from either side. Torn bands + a cyan / pink split (Glitch's side is magenta / violet),
     * 14x8 pixel blocks sliding across the LCD, and a dark scanline pattern. Only ever darkens or tints at <= 0.3 alpha (no bright fill, no fade, no strobing: two fixed levels,
     * the pattern changes every ~60 ms). Nothing is allocated per frame: colours are fixed strings, the scanline pattern is built once, a draw only runs while the burst is on. */
    var GB_DUR = 0.6, gbT0 = -1, gbF = null, gbPat = null;
    var GB_COL = { p: [['rgba(0,230,255,.3)', 'rgba(255,50,190,.3)'], ['rgba(0,230,255,.18)', 'rgba(255,50,190,.18)']], e: [['rgba(255,50,200,.3)', 'rgba(150,60,255,.3)'], ['rgba(255,50,200,.18)', 'rgba(150,60,255,.18)']] };
    function gbH(a, b) { var h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    function gbFire(F) { gbF = F; gbT0 = -1; }
    function gbFx(g, t) { if (!gbF) return; if (gbT0 < 0) gbT0 = t; var e = t - gbT0; if (e >= GB_DUR || e < 0) { gbF = null; return; } glitchBurst(g, gbF, e < GB_DUR * 0.6 ? 0 : 1, e, t); }
    function glitchBurst(g, F, lv, e, t) {
      var cv = g.canvas, fi = (e * 10) | 0, fb = (e * 6) | 0, cc = GB_COL[F.ai ? 'e' : 'p'][lv], i, y, h, o, sx, sy, dx, dir = F.face < 0 ? -1 : 1;
      if (!gbPat) { var pc = document.createElement('canvas'); pc.width = 4; pc.height = 4; var px = pc.getContext('2d'); px.fillStyle = '#000'; px.fillRect(0, 0, 4, 1); gbPat = g.createPattern(pc, 'repeat'); }
      g.save();
      for (i = 0; i < 6; i++) { y = (gbH(fi, i) * (SH - 30)) | 0; h = 5 + ((gbH(fi, i + 9) * 20) | 0); o = Math.round((gbH(fi, i + 20) - 0.5) * (lv ? 20 : 40)); if (o > -5 && o < 5) o = o < 0 ? -7 : 7;
        g.drawImage(cv, 0, y, SW, h, o, y, SW, h); g.globalAlpha = 0.4; g.drawImage(cv, 0, y, SW, h, -(o >> 1) - 3, y, SW, h); g.globalAlpha = 1; g.fillStyle = cc[0]; g.fillRect(0, y, SW, h >> 1); g.fillStyle = cc[1]; g.fillRect(0, y + (h >> 1), SW, h - (h >> 1)); }
      for (i = 0; i < 8; i++) { sx = (gbH(fb, i + 40) * (SW - 14)) | 0; sy = (gbH(fb, i + 60) * (SH - 10)) | 0; dx = ((e * 380 + i * 53) % (SW + 14)) | 0; if (dir < 0) dx = SW - dx;
        g.drawImage(cv, sx, sy, 14, 8, dx - 14, (gbH(fb, i + 80) * (SH - 10)) | 0, 14, 8); }
      g.globalAlpha = lv ? 0.17 : 0.26; g.fillStyle = gbPat; g.fillRect(0, 0, SW, SH); g.restore();
      cheatTell(g, F, t, { k: lv ? 0.5 : 1, flicker: true, label: '', col: F.ai ? '#ff5ac8' : '#7aff9a' }); }
    var intro0 = G.introDraw; G.introDraw = function (q, t) { intro0(q, t); if (HH && P && P.dbl) txt(q, 'B / SPECIAL = ONE EARLY SUPER', SW / 2, 492, 10, '#7aff9a'); };
    function dsFx(g, F, t) { if (!(F.glT > 0)) return; cheatTell(g, F, t, { label: F.glLabel || (F.ai ? 'CHEAT CODE?!' : 'DOUBLE SHOT'), flicker: !!F.ai, txt: otxt, dur: DS_TELL }); }
    var draw0 = G.draw; G.draw = function (g, t, fb) { draw0(g, t, fb); if (!P || !E || phase === 'select' || phase === 'stagesel') return; dsFx(g, E, t); dsFx(g, P, t);
      if (P.dbl && (phase === 'fight' || phase === 'pre')) { var bx = 13 + (SW - 26) * DS_MIN / 100; if (!P.dsUsed) { g.fillStyle = '#7aff9a'; g.fillRect(bx - 1, SH - 29, 2, 16); }
        if (dsCan(P)) txt(g, 'DOUBLE SHOT \u00b7 PRESS B', SW / 2, SH - 40, 11, '#7aff9a'); } };
    return G;
  };
  } catch (eTop) { try { console.warn('S2ARC fight init', eTop); } catch (e2) {} }
})();
/* S2ARCFIGHT_END */
/* S2ARCRACE_BEGIN v6564-arcade */
/* v6.5.64 Game Center cabinet: MIDNIGHT CHUO (top-down night street racer). v6564-arcade.
 * 7 night routes, each with its own road, traffic, hazards and look. Checkpoints extend the clock (run out = continue?).
 * Steer with the arrows (slide between them), BRAKE, NITRO (pick up N cans). Near misses at speed score big. */
(function () {
  try {
  var root = typeof window !== 'undefined' ? window : this;
  var A = root.FFF_S2ARC = root.FFF_S2ARC || { v: 1 };
  A.GAMES = A.GAMES || {}; A.CABS = A.CABS || {};
  A.CABS.street = { n: 'Midnight Chūō', jp: '\u771f\u591c\u4e2d\u592e\u7dda', col: '#7aff9a', body: '#0e1a14', mq: ['#0a2a1a', '#04100a'], deck: ['#1a2a22', '#0a140e'],
    tiers: [12000, 28000, 50000],
    seed: [['MSA', 1.38], ['JIN', 1.25], ['BAN', 1.06], ['MCH', 0.9], ['TTS', 0.72], ['KNZ', 0.58], ['HSE', 0.44], ['OGT', 0.32], ['PNT', 0.2], ['CHY', 0.12]],
    mqArt: function (p, x, y, w, h) { p.fillStyle = 'rgba(122,255,154,.18)'; for (var i = 0; i < 6; i++) p.fillRect(x + 10 + i * 64, y + h - 10, 40, 4); p.fillStyle = 'rgba(255,90,60,.5)'; p.fillRect(x + 8, y + 30, 10, 6); p.fillRect(x + w - 18, y + 30, 10, 6); },
    panelArt: function (p, PY) { var K = A.K; p.save(); p.globalAlpha = 0.9; K.ell(p, 105, PY + 102, 70, 70, null, 0); p.lineWidth = 12; p.strokeStyle = '#0a0a0e'; p.beginPath(); p.arc(105, PY + 102, 62, Math.PI * 1.05, Math.PI * 1.95); p.stroke(); p.lineWidth = 7; p.strokeStyle = '#2a2a32'; p.stroke(); p.restore(); K.txt(p, 'STEER', 105, PY + 40, 9, 'rgba(255,255,255,.55)'); } };

  A.GAMES.street = function (K, C) {
    var rr = K.rr, txt = K.txt, otxt = K.otxt, ell = K.ell, poly = K.poly, glow = K.glow, tone = K.tone, drum = K.drum, now = K.now, SW = K.SW, SH = K.SH, INK = K.INK, clamp = K.clamp, mono = K.mono;
    var ROUTES = [
      { n: 'Chūō-dōri Run', sub: 'Pachinko lights \u00b7 taxis everywhere', len: 26000, time: 41, cp: 2, hw: 104, vmax: 560, traf: 1.0, kinds: ['taxi', 'sedan', 'taxi'], curve: [40, 0.00012, 20, 0.0004], side: 'city', road: '#2a2830', haz: ['cone'], sky: '#140c24' },
      { n: 'Canal Bridge', sub: 'Narrow deck \u00b7 watch the gusts', len: 24000, time: 37, cp: 2, hw: 80, vmax: 600, traf: 0.9, kinds: ['sedan', 'van'], curve: [24, 0.0002, 12, 0.0006], side: 'canal', road: '#30303a', haz: ['gust'], sky: '#0a1430' },
      { n: 'Ginko Shōtengai', sub: 'Arcade roof \u00b7 cones and carts', len: 24000, time: 39, cp: 2, hw: 90, vmax: 580, traf: 0.8, kinds: ['scooter', 'sedan', 'van'], curve: [56, 0.00018, 30, 0.0005], side: 'arcade', road: '#3a3238', haz: ['cone', 'cart'], sky: '#1a0e18' },
      { n: 'Harbor Highway', sub: 'Four lanes \u00b7 trucks merging', len: 32000, time: 47, cp: 3, hw: 132, vmax: 700, traf: 1.3, kinds: ['truck', 'sedan', 'truck', 'bus'], curve: [30, 0.0001, 18, 0.00035], side: 'harbor', road: '#24262c', haz: ['merge'], sky: '#0a1020' },
      { n: 'Rain District', sub: 'Wet roads \u00b7 puddles steal your grip', len: 28000, time: 41, cp: 3, hw: 100, vmax: 620, traf: 1.1, kinds: ['taxi', 'sedan', 'van'], curve: [60, 0.00016, 26, 0.0005], side: 'rain', road: '#1e2430', haz: ['puddle'], wet: 1, sky: '#0a1018' },
      { n: 'Chūō Tunnel', sub: 'Orange lights \u00b7 oncoming lane', len: 28000, time: 39, cp: 3, hw: 112, vmax: 680, traf: 1.0, kinds: ['sedan', 'truck'], curve: [36, 0.00014, 14, 0.0004], side: 'tunnel', road: '#22201c', haz: ['oncoming'], dark: 1, sky: '#100a04' },
      { n: 'Neon Expressway', sub: 'Final route \u00b7 everyone is out tonight', len: 36000, time: 43, cp: 4, hw: 118, vmax: 760, traf: 1.5, kinds: ['taxi', 'truck', 'bus', 'sedan', 'police'], curve: [64, 0.00016, 34, 0.00045], side: 'neon', road: '#1c1a26', haz: ['cone', 'oncoming', 'puddle'], sky: '#0c0420' }
    ];
    var G = { score: 0, stage: 0, stages: ROUTES, stageWord: 'ROUTE', how: ['Steer with \u25c0 \u25b6 (slide between them)', 'Stay on the road, sidewalks slow you', 'Checkpoints add time: beat the clock', 'Pass cars close at speed: NEAR MISS', 'Grab N cans, tap NITRO to burn', 'BRAKE for the tight bends', '7 routes from Chūō-dōri to the Expressway'],
      panel: { btns: [{ k: 'l', x: 62, y: 718, r: 38, l: '\u25c0', c: '#7aff9a', fs: 26, slide: 1 }, { k: 'r', x: 148, y: 718, r: 38, l: '\u25b6', c: '#7aff9a', fs: 26, slide: 1 }, { k: 'brake', x: 252, y: 744, r: 30, l: 'BRAKE', c: '#ff5a6a', fs: 11 }, { k: 'nitro', x: 328, y: 700, r: 34, l: 'NITRO', c: '#5ad8ff', fs: 12, dim: function () { return !nit; } }] } };
    G.endLine = 'Last train\u2019s gone. The night is yours.';
    var R, d, v, x, timeL, cars, objs, pick, fx, spin, inv, nit, nT, cpI, near, nearN, side, rainP, gust, gustT, msg, msgT, wobble, spawnD, sideD, offT;
    var PY = 400;
    function cx(z) { var c = R.curve; return SW / 2 + c[0] * Math.sin(z * c[1]) + c[2] * Math.sin(z * c[3] + 1.3); }
    function hwz(z) { return R.hw + (R.k === 'bridge' ? 0 : 0); }
    function setup() { R = ROUTES[G.stage]; d = 0; v = 200; x = cx(0); timeL = R.time; cars = []; objs = []; pick = []; fx = []; spin = 0; inv = 0; nT = 0; cpI = 1; near = {}; nearN = 0; gust = 0; gustT = 3; spawnD = 600; sideD = 0; offT = 0; side = buildSide(); }
    G.start = function () { G.stage = 0; G.score = 0; nit = 1; setup(); };
    G.cont = function () { timeL = Math.max(timeL, 20); v = 200; spin = 0; inv = 1.5; };
    G.next = function () { G.stage++; setup(); };
    G.bonus = function () { return [['Time left ' + Math.ceil(timeL) + 's', Math.ceil(timeL) * 120], ['Near misses x' + nearN, nearN * 60]]; };
    function say(m, t) { msg = m; msgT = t || 1; }
    G.press = function (k) { if (k === 'nitro' && nit > 0 && nT <= 0) { nit--; nT = 2.6; tone(220, now(), 0.6, 'sawtooth', 0.06); tone(440, now() + 0.1, 0.5, 'sawtooth', 0.05); say('NITRO!', 0.8); } };
    G.dir = function () {};
    /* side scenery tiles (painted once a route): a 362x600 strip that repeats */
    function buildSide() { var k = R.side; return K.layer(SW, 600, function (g) { g.fillStyle = R.sky; g.fillRect(0, 0, SW, 600);
      for (var i = 0; i < 6; i++) { var y = i * 100, L = i % 2;
        if (k === 'city' || k === 'neon' || k === 'rain') { [[0, 50], [SW - 50, 50]].forEach(function (q, j) { rr(g, q[0], y + 4, q[1], 92, 3, ['#2a1a34', '#1a2034', '#301a24'][(i + j) % 3], 2); for (var w = 0; w < 4; w++) { g.fillStyle = (i + w + j) % 3 ? 'rgba(255,220,140,.6)' : 'rgba(0,0,0,.4)'; g.fillRect(q[0] + 8 + (w % 2) * 20, y + 14 + ((w / 2) | 0) * 34, 12, 20); } });
          var nc = ['#ff5ac8', '#5ad8ff', '#ffd860', '#7aff9a'][i % 4]; g.drawImage(glow(K.hexRgb(nc), 30), (L ? SW - 50 : 50) - 30, y + 50 - 30); rr(g, L ? SW - 60 : 46, y + 40, 14, 40, 3, '#0a0610', 2, nc); }
        if (k === 'canal') { g.fillStyle = '#0a1a3a'; g.fillRect(0, y, SW, 100); g.fillStyle = 'rgba(120,180,255,.25)'; for (var wv = 0; wv < 5; wv++) g.fillRect((wv * 79 + i * 31) % SW, y + 20 + wv * 16, 30, 2); g.drawImage(glow('255,200,120', 16), 30, y + 40); g.drawImage(glow('255,200,120', 16), SW - 62, y + 40); }
        if (k === 'arcade') { g.fillStyle = '#2a1a20'; g.fillRect(0, y, SW, 100); [[0, 56], [SW - 56, 56]].forEach(function (q, j) { rr(g, q[0], y + 6, q[1], 88, 4, ['#6a2a2a', '#2a4a6a', '#5a4a1a'][(i + j) % 3], 2); rr(g, q[0] + 4, y + 10, q[1] - 8, 16, 3, ['#ff5a5a', '#5ad8ff', '#ffd860'][(i + j) % 3], 1.5); }); g.drawImage(glow('255,180,120', 24), SW / 2 - 24, y + 26); }
        if (k === 'harbor') { g.fillStyle = '#0a1424'; g.fillRect(0, y, SW, 100); [[4, '#c8402a'], [SW - 44, '#2a6ac8']].forEach(function (q, j) { rr(g, q[0], y + 10 + j * 20, 40, 70, 2, (i + j) % 2 ? q[1] : '#6a6a3a', 2); }); g.drawImage(glow('255,60,60', 8), 20, y + 4); }
        if (k === 'tunnel') { g.fillStyle = '#1a140c'; g.fillRect(0, y, SW, 100); g.fillStyle = '#3a3024'; g.fillRect(0, y, 40, 100); g.fillRect(SW - 40, y, 40, 100); g.drawImage(glow('255,150,40', 40), 20 - 40, y + 50 - 40); g.drawImage(glow('255,150,40', 40), SW - 20 - 40, y + 50 - 40); rr(g, 14, y + 46, 12, 8, 3, '#ffb040', 0); rr(g, SW - 26, y + 46, 12, 8, 3, '#ffb040', 0); }
        if (k === 'rain') { g.fillStyle = 'rgba(90,140,200,.12)'; g.fillRect(0, y, SW, 100); } } }); }
    function carDraw(g, cx2, cy, kind, col, me, ang) { var w = kind === 'truck' || kind === 'bus' ? 38 : kind === 'scooter' ? 14 : 30, h = kind === 'truck' ? 92 : kind === 'bus' ? 100 : kind === 'van' ? 60 : kind === 'scooter' ? 30 : 52;
      g.save(); g.translate(cx2, cy); if (ang) g.rotate(ang);
      rr(g, -w / 2 + 3, -h / 2 + 4, w, h, 8, 'rgba(0,0,0,.35)', 0);
      if (kind === 'scooter') { rr(g, -5, -15, 10, 30, 5, col, 2.5); ell(g, 0, -2, 7, 7, '#2a2a2a', 2); g.restore(); return [w, h]; }
      rr(g, -w / 2, -h / 2, w, h, kind === 'truck' || kind === 'bus' ? 4 : 9, col, 3);
      if (kind === 'truck') { rr(g, -w / 2 + 2, -h / 2 + 2, w - 4, 26, 4, me ? col : '#d8d8e0', 2); rr(g, -w / 2 + 4, -h / 2 + 30, w - 8, h - 34, 2, '#8a8a96', 2); }
      else if (kind === 'bus') { for (var i = 0; i < 5; i++) rr(g, -w / 2 + 4, -h / 2 + 10 + i * 17, 6, 12, 2, '#9ad8f0', 1.5), rr(g, w / 2 - 10, -h / 2 + 10 + i * 17, 6, 12, 2, '#9ad8f0', 1.5); rr(g, -w / 2 + 6, -h / 2 + 3, w - 12, 8, 3, '#9ad8f0', 1.5); }
      else { rr(g, -w / 2 + 4, -h / 2 + 10, w - 8, h * 0.22, 4, 'rgba(150,210,240,.85)', 2); rr(g, -w / 2 + 5, h / 2 - h * 0.28, w - 10, h * 0.16, 4, 'rgba(40,40,60,.8)', 2);
        if (kind === 'taxi') { rr(g, -7, -4, 14, 8, 2, '#fff', 1.5); txt(g, 'TAXI', 0, 0, 5, INK); }
        if (kind === 'police') { rr(g, -w / 2 + 3, -4, w - 6, 8, 2, '#fff', 1); g.drawImage(glow(((now() * 6) | 0) % 2 ? '255,40,40' : '40,80,255', 16), -16, -18); }
        if (me) { g.fillStyle = '#1a1220'; g.fillRect(-3, -h / 2 + 2, 6, h - 4); g.fillStyle = '#ffd860'; g.fillRect(-2, -h / 2 + 2, 4, h - 4); } }
      /* lights: heads at the top for us/same-direction traffic, tail at the bottom */
      g.fillStyle = '#fff6c0'; g.fillRect(-w / 2 + 3, -h / 2 - 1, 6, 3); g.fillRect(w / 2 - 9, -h / 2 - 1, 6, 3); g.fillStyle = '#ff3040'; g.fillRect(-w / 2 + 3, h / 2 - 2, 6, 3); g.fillRect(w / 2 - 9, h / 2 - 2, 6, 3);
      g.restore(); return [w, h]; }
    var KC = { taxi: '#f2c020', sedan: ['#c8302a', '#2a6ac8', '#e8e8f0', '#3a3a44', '#6a2a8a'], van: '#d8d8d0', truck: '#5a6a7a', bus: '#2a8a5a', scooter: '#e85aa0', police: '#1a1a24' };
    function spawn() { var kinds = R.kinds, k = kinds[(Math.random() * kinds.length) | 0], onc = R.haz.indexOf('oncoming') >= 0 && Math.random() < 0.35, merge = R.haz.indexOf('merge') >= 0 && Math.random() < 0.25;
      var off = (Math.random() * 2 - 1) * (R.hw - 30); if (onc) off = -Math.abs(off) - 10;
      var col = KC[k]; if (col.push) col = col[(Math.random() * col.length) | 0];
      cars.push({ k: k, z: d + 900 + Math.random() * 200, off: clamp(off, -R.hw + 24, R.hw - 24), v: onc ? -260 - Math.random() * 120 : 180 + Math.random() * 160 + (k === 'police' ? 220 : 0), col: col, onc: onc, drift: merge ? (Math.random() < 0.5 ? -1 : 1) * 40 : 0 });
      if (Math.random() < 0.45) { var h = R.haz[(Math.random() * R.haz.length) | 0]; if (h === 'cone' || h === 'cart' || h === 'puddle') objs.push({ k: h, z: d + 950 + Math.random() * 300, off: (Math.random() * 2 - 1) * (R.hw - 20) }); }
      if (Math.random() < 0.12) pick.push({ k: 'n', z: d + 1000, off: (Math.random() * 2 - 1) * (R.hw - 30) });
      else if (Math.random() < 0.35) pick.push({ k: 'y', z: d + 1000, off: (Math.random() * 2 - 1) * (R.hw - 30) }); }
    G.step = function (dt) {
      var I = G.in; msgT = Math.max(0, (msgT || 0) - dt); inv = Math.max(0, inv - dt); fx.forEach(function (F) { F.t += dt; }); fx = fx.filter(function (F) { return F.t < 0.8; });
      var vmax = R.vmax * (nT > 0 ? 1.4 : 1); nT = Math.max(0, nT - dt);
      var off = Math.abs(x - cx(d)) > R.hw - 14; if (off) { vmax *= 0.45; offT += dt; if (((offT * 10) | 0) % 2) tone(60, now(), 0.05, 'square', 0.02); }
      if (spin > 0) { spin -= dt; v *= Math.pow(0.4, dt); }
      else if (I.brake) v = Math.max(120, v - 600 * dt); else v = v < vmax ? Math.min(vmax, v + (nT > 0 ? 500 : 190) * dt) : Math.max(vmax, v - 300 * dt);
      var grip = R.wet ? 0.55 : 1, steer = (I.r ? 1 : 0) - (I.l ? 1 : 0); if (spin > 0) steer = 0;
      wobble = (wobble || 0) + (steer * 300 - (wobble || 0)) * Math.min(1, dt * (R.wet ? 3 : 10)); x += wobble * dt * (0.7 + v / 1400) * grip;
      if (R.haz.indexOf('gust') >= 0) { gustT -= dt; if (gustT <= 0) { gust = (Math.random() < 0.5 ? -1 : 1) * 70; gustT = 3 + Math.random() * 2; say(gust < 0 ? '\u2190 GUST' : 'GUST \u2192', 0.8); } x += gust * dt; gust *= Math.pow(0.5, dt); }
      x = clamp(x, 18, SW - 18); d += v * dt; timeL -= dt;
      G.score += Math.round(v * dt / 10);
      spawnD -= v * dt * R.traf; if (spawnD <= 0) { spawn(); spawnD = 380 + Math.random() * 360 - G.stage * 25; }
      /* checkpoints */
      var cpLen = R.len / (R.cp + 1); if (d > cpI * cpLen && cpI <= R.cp) { cpI++; var ext = 16 - Math.min(3, G.stage * 0.5) | 0; timeL += ext; say('CHECKPOINT  +' + ext + 's', 1.2); tone(988, now(), 0.12, 'square', 0.06); tone(1318, now() + 0.12, 0.2, 'square', 0.06); G.score += 300; }
      if (d >= R.len) return G.stage >= ROUTES.length - 1 ? 'win' : 'clear';
      if (timeL <= 0) { timeL = 0; return 'dead'; }
      /* traffic */
      cars.forEach(function (Cr) { Cr.z += Cr.v * dt; if (Cr.drift) { Cr.off = clamp(Cr.off + Cr.drift * dt, -R.hw + 24, R.hw - 24); if (Math.abs(Cr.off) >= R.hw - 25) Cr.drift = -Cr.drift; }
        var sy = PY - (Cr.z - d), sx = cx(Cr.z) + Cr.off, w = Cr.k === 'truck' || Cr.k === 'bus' ? 38 : Cr.k === 'scooter' ? 14 : 30, h = Cr.k === 'truck' ? 92 : Cr.k === 'bus' ? 100 : Cr.k === 'van' ? 60 : Cr.k === 'scooter' ? 30 : 52;
        Cr.sx = sx; Cr.sy = sy;
        if (!inv && Math.abs(sx - x) < (w + 28) / 2 - 2 && Math.abs(sy - PY) < (h + 52) / 2 - 4) { crash(Cr); }
        else if (!Cr.nm && v > 380 && Math.abs(sy - PY) < 30 && Math.abs(sx - x) < (w + 28) / 2 + 16) { Cr.nm = 1; nearN++; var b = 100 + Math.round(v / 10); G.score += b; fx.push({ k: 'pts', x: x, y: PY - 40, t: 0, s: 'NEAR MISS +' + b }); tone(1568, now(), 0.06, 'square', 0.04); } });
      cars = cars.filter(function (Cr) { return Cr.z > d - 300 && Cr.z < d + 1400; });
      objs.forEach(function (O) { var sy = PY - (O.z - d), sx = cx(O.z) + O.off; if (!O.hit && Math.abs(sx - x) < 22 && Math.abs(sy - PY) < 30) { O.hit = 1; if (O.k === 'puddle') { spin = 0.5; say('AQUAPLANE!', 0.8); tone(200, now(), 0.3, 'sine', 0.05); } else { v *= 0.6; fx.push({ k: 'boom', x: sx, y: sy, t: 0 }); drum('s', now(), 0.3); } } });
      objs = objs.filter(function (O) { return O.z > d - 300; });
      pick.forEach(function (Pk) { var sy = PY - (Pk.z - d), sx = cx(Pk.z) + Pk.off; if (!Pk.got && Math.abs(sx - x) < 26 && Math.abs(sy - PY) < 34) { Pk.got = 1; if (Pk.k === 'n') { nit = Math.min(3, nit + 1); say('NITRO +1', 0.7); tone(880, now(), 0.15, 'square', 0.05); } else { G.score += 100; fx.push({ k: 'pts', x: sx, y: sy, t: 0, s: '+100' }); tone(1318, now(), 0.06, 'triangle', 0.05); } } });
      pick = pick.filter(function (Pk) { return !Pk.got && Pk.z > d - 300; });
    };
    function crash(Cr) { inv = 1.2; spin = 0.7; v *= 0.35; Cr.v += 120; drum('k', now(), 0.6); drum('s', now() + 0.05, 0.4); tone(80, now(), 0.4, 'sawtooth', 0.1); fx.push({ k: 'boom', x: x, y: PY - 20, t: 0 }); say('CRASH!', 0.8); }
    G.draw = function (g, t) {
      /* scenery scroll */
      var so = (d * 0.9) % 600; K.blit(g, side, 0, so - 600); K.blit(g, side, 0, so);
      /* road slices */
      for (var sy = -10; sy < SH + 10; sy += 10) { var z = d + (PY - sy), c = cx(z), hw = R.hw;
        g.fillStyle = '#4a4650'; g.fillRect(c - hw - 18, sy, hw * 2 + 36, 11);
        g.fillStyle = R.road; g.fillRect(c - hw, sy, hw * 2, 11);
        var stripe = ((z / 40) | 0) % 2; g.fillStyle = stripe ? '#e8e8f0' : '#c8302a'; g.fillRect(c - hw - 6, sy, 6, 11); g.fillRect(c + hw, sy, 6, 11);
        if (((z / 60) | 0) % 2) { g.fillStyle = 'rgba(255,255,255,.7)'; if (R.hw > 110) { g.fillRect(c - hw / 2 - 2, sy, 4, 11); g.fillRect(c + hw / 2 - 2, sy, 4, 11); } else g.fillRect(c - 2, sy, 4, 11); }
        if (R.haz.indexOf('oncoming') >= 0) { g.fillStyle = '#ffd040'; g.fillRect(c - 7, sy, 3, 11); g.fillRect(c - 2, sy, 3, 11); } }
      /* checkpoint / goal banners */
      var cpLen = R.len / (R.cp + 1); for (var ci = 1; ci <= R.cp + 1; ci++) { var zz = ci * cpLen, by = PY - (zz - d); if (by < -40 || by > SH + 40) continue; var bc = cx(zz), last = ci === R.cp + 1;
        g.fillStyle = last ? '#fff' : '#7aff9a'; for (var q = -R.hw; q < R.hw; q += 16) { g.fillStyle = ((q / 16) | 0) % 2 ? (last ? '#1a1a1a' : '#0a3a1a') : (last ? '#fff' : '#7aff9a'); g.fillRect(bc + q, by - 6, 16, 12); }
        otxt(g, last ? 'GOAL' : 'CHECKPOINT', bc, by - 22, 16, last ? '#ffd860' : '#7aff9a'); }
      objs.forEach(function (O) { var y = PY - (O.z - d), sx = cx(O.z) + O.off; if (y < -40 || y > SH + 40 || O.hit && O.k !== 'puddle') return;
        if (O.k === 'cone') { poly(g, [sx, y - 12, sx + 8, y + 8, sx - 8, y + 8], '#ff7a1a', 2); g.fillStyle = '#fff'; g.fillRect(sx - 4, y - 2, 8, 3); }
        else if (O.k === 'cart') { rr(g, sx - 14, y - 10, 28, 20, 3, '#8a6a3a', 2.5); rr(g, sx - 10, y - 16, 20, 8, 3, '#e8d8b0', 2); }
        else { ell(g, sx, y, 26, 12, 'rgba(120,170,230,.45)', 0); ell(g, sx - 6, y - 3, 10, 3, 'rgba(255,255,255,.35)', 0); } });
      pick.forEach(function (Pk) { var y = PY - (Pk.z - d), sx = cx(Pk.z) + Pk.off; if (y < -30 || y > SH + 30) return; if (Pk.k === 'n') { g.drawImage(glow('90,216,255', 22), sx - 22, y - 22); rr(g, sx - 8, y - 12, 16, 24, 5, '#5ad8ff', 2.5); txt(g, 'N', sx, y, 12, INK); } else { g.drawImage(glow('255,216,96', 16), sx - 16, y - 16); txt(g, '\u00a5', sx, y, 16, '#ffd860'); } });
      cars.forEach(function (Cr) { if (Cr.sy < -80 || Cr.sy > SH + 80) return; carDraw(g, Cr.sx, Cr.sy, Cr.k, Cr.col, false, Cr.onc ? Math.PI : 0); });
      /* the player: headlight cones then the car */
      g.globalAlpha = 0.5; g.drawImage(glow('255,240,190', 50), x - 50, PY - 110); g.globalAlpha = 1;
      if (!(inv > 0 && ((t * 12) | 0) % 2)) carDraw(g, x, PY, 'sedan', '#ff8a2a', true, spin > 0 ? spin * 9 : (wobble || 0) / 3000);
      if (nT > 0) { g.drawImage(glow('90,200,255', 26), x - 26, PY + 16); g.drawImage(glow('255,255,255', 12), x - 12, PY + 28); }
      if (R.dark) { g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(0, 0, SW, SH); g.globalAlpha = 0.6; g.drawImage(glow('255,240,190', 70), x - 70, PY - 150); g.globalAlpha = 1; }
      if (R.wet) { g.strokeStyle = 'rgba(180,210,255,.35)'; g.lineWidth = 1; g.beginPath(); for (var rn = 0; rn < 40; rn++) { var rx = (rn * 97 + t * 40) % SW, ry = (rn * 53 + t * 900) % SH; g.moveTo(rx, ry); g.lineTo(rx - 4, ry + 14); } g.stroke(); }
      fx.forEach(function (F) { var a = 1 - F.t / 0.8; if (F.k === 'boom') { g.globalAlpha = a; g.drawImage(glow('255,160,60', 40), F.x - 40, F.y - 40); g.globalAlpha = 1; } else { g.globalAlpha = a; otxt(g, F.s, F.x, F.y - F.t * 50, 13, '#7aff9a'); g.globalAlpha = 1; } });
      /* HUD */
      rr(g, SW / 2 - 44, 30, 88, 32, 8, 'rgba(0,0,0,.6)', 2, timeL < 8 ? '#ff3a4a' : '#7aff9a'); txt(g, 'TIME', SW / 2, 38, 8, '#fff'); mono(g, String(Math.max(0, Math.ceil(timeL))), SW / 2, 52, 17, timeL < 8 ? '#ff4a5a' : '#7aff9a', 'center');
      rr(g, 8, SH - 64, 112, 54, 10, 'rgba(0,0,0,.6)', 2, '#7aff9a'); mono(g, String(Math.round(v * 0.36)), 92, SH - 40, 24, '#fff', 'right'); txt(g, 'km/h', 100, SH - 32, 9, '#7aff9a', 'left');
      var pr = clamp(d / R.len, 0, 1); rr(g, 14, SH - 20, 100, 6, 3, 'rgba(255,255,255,.2)', 0); rr(g, 14, SH - 20, 100 * pr, 6, 3, '#7aff9a', 0);
      for (var n = 0; n < 3; n++) { rr(g, SW - 26 - n * 20, SH - 40, 14, 22, 4, n < nit ? '#5ad8ff' : 'rgba(255,255,255,.15)', 1.5); } txt(g, 'NITRO', SW - 52, SH - 50, 8, '#5ad8ff');
      if (msgT > 0) otxt(g, msg, SW / 2, 130, 20, '#fff');
    };
    var TT = null;
    G.title = function (g, t) {
      if (!TT) TT = K.layer(SW, SH, function (q) { var sg = q.createLinearGradient(0, 0, 0, SH); sg.addColorStop(0, '#04100a'); sg.addColorStop(0.5, '#0a2a2a'); sg.addColorStop(1, '#3a0a3a'); q.fillStyle = sg; q.fillRect(0, 0, SW, SH);
        poly(q, [SW / 2 - 20, 230, SW / 2 + 20, 230, SW + 60, SH, -60, SH], '#24222c', 0); for (var i = 0; i < 8; i++) { var y = 240 + i * i * 4.5; q.fillStyle = 'rgba(255,255,255,.8)'; q.fillRect(SW / 2 - 1 - i * 0.6, y, 2 + i * 1.2, 4 + i * 2); }
        for (var b = 0; b < 9; b++) { var bx = b < 5 ? b * 30 : SW - (b - 4) * 30; q.fillStyle = '#0c1c18'; q.fillRect(bx - 12, 140 + (b % 3) * 20, 26, 100); }
        otxt(q, '\u771f\u591c\u4e2d\u592e\u7dda', SW / 2, 54, 22, '#7aff9a'); otxt(q, 'MIDNIGHT', SW / 2, 100, 46, '#fff', 'center', '#1a8a4a'); otxt(q, 'CHUO', SW / 2, 150, 52, '#7aff9a'); txt(q, '7 NIGHT ROUTES \u00b7 BEAT THE CLOCK', SW / 2, 196, 12, '#fff'); });
      K.blit(g, TT, 0, 0);
      var k = (t * 0.6) % 1; carDraw(g, SW / 2 + Math.sin(t * 1.4) * 40, 400 - k * 30, 'sedan', '#ff8a2a', true, Math.sin(t * 1.4) * 0.1);
      g.globalAlpha = 0.5; g.drawImage(glow('255,240,190', 50), SW / 2 + Math.sin(t * 1.4) * 40 - 50, 290); g.globalAlpha = 1;
    };
    G.dispose = function () { TT = null; side = null; };
    G.dbg = function (o) { o = o || {}; if (o.lives) timeL = 999; if (o.d) d = o.d; return { d: d, v: v, timeL: timeL, route: R.n, cars: cars.length }; };
    G._s = function () { return { x: x, d: d, cx: cx, cars: cars, objs: objs, R: R, PY: PY }; };
    return G;
  };
  } catch (eTop) { try { console.warn('S2ARC race init', eTop); } catch (e2) {} }
})();
/* S2ARCRACE_END */
/* S2ARCBLAST_BEGIN v6564-arcade */
/* v6.5.64 Game Center cabinet: KITSUNE BLASTER (vertical shooter). v6564-arcade.
 * 5 stages, each with its own scrolling backdrop, enemy wave script and a boss. Power-ups: P (shot level 1-5), B (bomb), S (shield), 1UP.
 * Steer with the stick or drag anywhere on the screen. The ship fires on its own; BOMB clears bullets. */
(function () {
  try {
  var root = typeof window !== 'undefined' ? window : this;
  var A = root.FFF_S2ARC = root.FFF_S2ARC || { v: 1 };
  A.GAMES = A.GAMES || {}; A.CABS = A.CABS || {};
  A.CABS.shooter = { n: 'Kitsune Blaster', jp: '\u72d0\u30d6\u30e9\u30b9\u30bf\u30fc', col: '#ff5ac8', body: '#1a0e26', mq: ['#2a0a3a', '#0a0418'], deck: ['#2a1a3a', '#120a1e'],
    tiers: [20000, 60000, 150000],
    seed: [['JIN', 1.6], ['JIN', 1.42], ['JIN', 1.3], ['KNZ', 1.05], ['TTS', 0.84], ['BAN', 0.66], ['KDE', 0.5], ['OGT', 0.36], ['PNT', 0.24], ['CHY', 0.14]],
    mqArt: function (p, x, y, w, h) { for (var i = 0; i < 30; i++) { p.fillStyle = 'rgba(255,255,255,' + (0.2 + (i % 3) * 0.2) + ')'; p.fillRect(x + (i * 53) % w, y + (i * 29) % h, 2, 2); } } };
  A.GAMES.shooter = function (K, C) {
    var rr = K.rr, txt = K.txt, otxt = K.otxt, ell = K.ell, poly = K.poly, glow = K.glow, tone = K.tone, drum = K.drum, now = K.now, SW = K.SW, SH = K.SH, INK = K.INK, clamp = K.clamp, mono = K.mono;
    var STG = [
      { n: 'Chūō Skyline', sub: 'Over the night market', bg: 'city', boss: { n: 'TANUKI TANK', k: 'tank', hp: 140, col: '#8a6a4a' }, mix: ['dart', 'drone'] },
      { n: 'Canal Lights', sub: 'Lanterns on the water', bg: 'canal', boss: { n: 'KARAOKE MECHA', k: 'speaker', hp: 190, col: '#ff5ac8' }, mix: ['dart', 'drone', 'turret'] },
      { n: 'Hotel Chūō Heights', sub: 'Searchlights and helicopters', bg: 'hotel', boss: { n: 'NIGHT HELI', k: 'heli', hp: 240, col: '#3a4a5a' }, mix: ['drone', 'kami', 'turret', 'carrier'] },
      { n: 'Club Kitsune Storm', sub: 'Lasers on the dance floor', bg: 'club', boss: { n: 'DISCO DOOM', k: 'disco', hp: 300, col: '#c8c8e0' }, mix: ['dart', 'kami', 'drone', 'carrier'] },
      { n: 'Neon Game Center', sub: 'Final stage \u00b7 the gold cabinet', bg: 'neon', boss: { n: 'GOLD CABINET', k: 'cab', hp: 380, col: '#ffd860' }, mix: ['dart', 'drone', 'kami', 'turret', 'carrier'] }
    ];
    var G = { score: 0, stage: 0, stages: STG, how: ['Drag the screen or use the stick to fly', 'Your ship fires on its own', 'P powers up your shot (5 levels)', 'BOMB clears every bullet on screen', 'S = shield, B = bomb, 1UP = life', 'A boss waits at the end of each stage', 'No miss + bombs left = big bonus'],
      panel: { stick: { x: 96, y: 726, r: 46, c: '#ff5ac8' }, btns: [{ k: 'bomb', x: 300, y: 716, r: 40, l: 'BOMB', c: '#ffd860', fs: 14, dim: function () { return !bombs; } }] } };
    G.endLine = 'The gold cabinet is quiet. New high score.';
    var px, py, lives, bombs, lvl, shield, inv, fire, bul, eb, en, items, fx, t0, script, si, boss, scrollY, bgTile, bombT, msg, msgT, miss, drag = null, bossT, warnT;
    var SPR = {};
    function bspr(col, r) { var k = col + r; if (SPR[k]) return SPR[k]; return (SPR[k] = K.layer(r * 4, r * 4, function (g) { g.drawImage(glow(col, r * 2), 0, 0); ell(g, r * 2, r * 2, r * 0.75, r * 0.75, '#fff', 0); })); }
    function tile(k) { return K.layer(SW, SH, function (g) { var top = { city: ['#060818', '#1a1040'], canal: ['#04101e', '#0a2440'], hotel: ['#100a06', '#2a1a10'], club: ['#12041e', '#2a0a3a'], neon: ['#060410', '#1a0a2a'] }[k];
      var sg = g.createLinearGradient(0, 0, 0, SH); sg.addColorStop(0, top[0]); sg.addColorStop(1, top[1]); g.fillStyle = sg; g.fillRect(0, 0, SW, SH);
      for (var i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.15 + (i % 4) * 0.12) + ')'; g.fillRect((i * 89) % SW, (i * 61) % SH, 2, 2); }
      if (k === 'city') { for (var b = 0; b < 14; b++) { var x = (b * 61) % SW, y = (b * 113) % SH; rr(g, x, y, 40, 30, 3, '#1a1830', 1.5, '#2a2850'); g.fillStyle = 'rgba(255,200,120,.5)'; for (var w = 0; w < 6; w++) g.fillRect(x + 4 + (w % 3) * 12, y + 5 + ((w / 3) | 0) * 12, 7, 6); } }
      if (k === 'canal') { g.fillStyle = '#0a2a4a'; g.fillRect(120, 0, 122, SH); for (var l = 0; l < 10; l++) { g.drawImage(glow('255,140,60', 14), 110 - 14 + (l % 2) * 142, l * 50 - 14); } g.fillStyle = 'rgba(120,180,255,.2)'; for (var wv = 0; wv < 20; wv++) g.fillRect(130 + (wv * 37) % 100, (wv * 47) % SH, 20, 2); }
      if (k === 'hotel') { for (var r2 = 0; r2 < 6; r2++) { rr(g, 20 + (r2 % 3) * 110, r2 * 90, 90, 70, 4, '#2a1e14', 2, '#4a3420'); txt(g, 'H', 65 + (r2 % 3) * 110, r2 * 90 + 35, 22, 'rgba(255,216,96,.35)'); } }
      if (k === 'club') { for (var s = 0; s < 12; s++) for (var q = 0; q < 8; q++) { g.fillStyle = (s + q) % 3 === 0 ? 'rgba(255,90,200,.18)' : (s + q) % 3 === 1 ? 'rgba(90,216,255,.14)' : 'rgba(0,0,0,0)'; g.fillRect(q * 46, s * 42, 44, 40); } }
      if (k === 'neon') { for (var c2 = 0; c2 < 8; c2++) { var cx = 30 + (c2 % 4) * 100, cy = (c2 * 70) % SH; rr(g, cx, cy, 50, 60, 4, '#101828', 2, ['#ff5ac8', '#5ad8ff', '#ffd860', '#7aff9a'][c2 % 4]); } } }); }
    /* wave script for a stage: [time, pattern, type, n] */
    function mkScript(s) { var S = STG[s], L = [], tt = 1.5, pats = ['line', 'vee', 'sine', 'side', 'rain'];
      for (var w = 0; w < 14 + s * 2; w++) { var ty = S.mix[w % S.mix.length], p = pats[(w + s) % pats.length]; L.push([tt, p, ty, ty === 'carrier' ? 1 : ty === 'turret' ? 2 : 4 + Math.min(3, s)]); tt += Math.max(1.6, 3.6 - s * 0.35) + (ty === 'carrier' ? 1 : 0); }
      L.push([tt + 2, 'boss']); return L; }
    function setup() { var S = STG[G.stage]; bgTile = tile(S.bg); script = mkScript(G.stage); si = 0; t0 = 0; en = []; eb = []; bul = []; items = []; fx = []; boss = null; scrollY = 0; warnT = 0; miss = 0; px = SW / 2; py = SH - 80; }
    G.start = function () { G.stage = 0; G.score = 0; lives = 3; bombs = 2; lvl = 1; shield = 0; inv = 2; fire = 0; bombT = 0; setup(); };
    G.cont = function () { lives = 3; bombs = 2; inv = 2.5; eb = []; };
    G.next = function () { G.stage++; inv = 2; setup(); };
    G.bonus = function () { return [['No-miss bonus', miss ? 0 : 5000 + G.stage * 2000], ['Bombs left x' + bombs, bombs * 1000], ['Power level ' + lvl, lvl * 300]]; };
    function say(m, d) { msg = m; msgT = d || 1; }
    G.press = function (k) { if (k === 'bomb' && bombs > 0 && bombT <= 0) { bombs--; bombT = 1.2; inv = Math.max(inv, 1.4); eb = []; en.forEach(function (E) { E.hp -= 12; }); if (boss) boss.hp -= 18; drum('k', now(), 0.7); tone(110, now(), 0.8, 'sawtooth', 0.1); say('BOMB!', 0.8); } };
    G.tap = function (x, y, id) { drag = { id: id, x: x, y: y, px: px, py: py }; };
    G.drag = function (x, y, id) { if (!drag || drag.id !== id) return; px = clamp(drag.px + (x - drag.x) * 1.3, 14, SW - 14); py = clamp(drag.py + (y - drag.y) * 1.3, 60, SH - 30); };
    G.lift = function (id) { if (drag && drag.id === id) drag = null; };
    function addEn(ty, x, y, o) { var E = { ty: ty, x: x, y: y, t: 0, hp: { dart: 2, drone: 3, kami: 2, turret: 8, carrier: 26 }[ty] * (1 + G.stage * 0.25), fire: 1 + Math.random() * 2, pts: { dart: 100, drone: 150, kami: 120, turret: 300, carrier: 1500 }[ty], flash: 0 }; for (var q in o) E[q] = o[q]; en.push(E); }
    function wave(p, ty, n) { var i;
      if (ty === 'turret') { for (i = 0; i < n; i++) addEn('turret', 70 + i * (SW - 140) / Math.max(1, n - 1), -30, { vy: 50 }); return; }
      if (ty === 'carrier') { addEn('carrier', SW / 2, -50, { vy: 40, stop: 120 }); return; }
      for (i = 0; i < n; i++) {
        if (p === 'line') addEn(ty, 50 + i * (SW - 100) / (n - 1), -30 - i * 4, { vy: 120, vx: 0 });
        else if (p === 'vee') addEn(ty, SW / 2 + (i - (n - 1) / 2) * 40, -30 - Math.abs(i - (n - 1) / 2) * 30, { vy: 130, vx: 0 });
        else if (p === 'sine') addEn(ty, SW / 2, -30 - i * 44, { vy: 110, sine: 1, amp: 120, ph: 0 });
        else if (p === 'side') addEn(ty, i % 2 ? SW + 20 + i * 20 : -20 - i * 20, 80 + i * 20, { vx: i % 2 ? -150 : 150, vy: 40 });
        else addEn(ty, 30 + Math.random() * (SW - 60), -30 - i * 60, { vy: 160 + Math.random() * 60 }); } }
    function aimed(x, y, sp, spread, n, col) { var a = Math.atan2(py - y, px - x); for (var i = 0; i < n; i++) { var aa = a + (i - (n - 1) / 2) * spread; eb.push({ x: x, y: y, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, c: col || '255,90,200' }); } }
    function ring(x, y, sp, n, off, col) { for (var i = 0; i < n; i++) { var a = off + i * Math.PI * 2 / n; eb.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: col || '255,216,96' }); } }
    function startBoss() { var b = STG[G.stage].boss; warnT = 2.2; boss = { n: b.n, k: b.k, hp: b.hp, max: b.hp, col: b.col, x: SW / 2, y: -80, t: 0, ph: 0, flash: 0, ko: 0 }; tone(80, now(), 1.2, 'sawtooth', 0.1); say('WARNING', 2); }
    function hitP() { if (inv > 0) return; if (shield) { shield = 0; inv = 1; tone(600, now(), 0.2, 'square', 0.06); fx.push({ k: 'ring', x: px, y: py, t: 0 }); return; }
      lives--; miss++; inv = 2.2; lvl = Math.max(1, lvl - 1); eb = []; drum('k', now(), 0.7); tone(70, now(), 0.6, 'sawtooth', 0.1); fx.push({ k: 'boom', x: px, y: py, t: 0, r: 40 }); }
    function kill(E) { G.score += E.pts; fx.push({ k: 'boom', x: E.x, y: E.y, t: 0, r: E.ty === 'carrier' ? 50 : 24 }); drum('s', now(), 0.25);
      var r = Math.random(); if (E.ty === 'carrier' || r < 0.06) items.push({ k: E.ty === 'carrier' ? 'P' : ['P', 'P', 'B', 'S'][(Math.random() * 4) | 0], x: E.x, y: E.y, vy: 60 }); else if (r < 0.065 && G.stage > 1) items.push({ k: '1UP', x: E.x, y: E.y, vy: 60 }); }
    G.step = function (dt) {
      var I = G.in; t0 += dt; scrollY = (scrollY + dt * (60 + G.stage * 10)) % SH; inv = Math.max(0, inv - dt); bombT = Math.max(0, bombT - dt); msgT = Math.max(0, (msgT || 0) - dt); warnT = Math.max(0, warnT - dt);
      var sp = 230; px = clamp(px + (I.sx || 0) * sp * dt, 14, SW - 14); py = clamp(py + (I.sy || 0) * sp * dt, 60, SH - 30);
      /* shots */
      fire -= dt; if (fire <= 0) { fire = 0.11; var pat = [[0], [-7, 7], [-10, 0, 10], [-14, -5, 5, 14], [-16, -8, 0, 8, 16]][lvl - 1]; pat.forEach(function (o, i) { bul.push({ x: px + o, y: py - 18, vx: lvl >= 3 ? o * 6 : 0, vy: -620, d: 1 }); }); if (lvl >= 5) { bul.push({ x: px - 20, y: py, vx: -90, vy: -560, d: 1 }); bul.push({ x: px + 20, y: py, vx: 90, vy: -560, d: 1 }); } if (((t0 * 9) | 0) % 2) tone(1400, now(), 0.025, 'square', 0.01); }
      bul.forEach(function (B) { B.x += B.vx * dt; B.y += B.vy * dt; }); bul = bul.filter(function (B) { return B.y > -10 && !B.dead; });
      while (si < script.length && t0 >= script[si][0]) { var S0 = script[si]; if (S0[1] === 'boss') startBoss(); else wave(S0[1], S0[2], S0[3]); si++; }
      en.forEach(function (E) { E.t += dt; E.flash = Math.max(0, E.flash - dt);
        if (E.sine) { E.y += E.vy * dt; E.x = SW / 2 + Math.sin(E.t * 2 + E.ph) * E.amp; } else if (E.ty === 'kami' && E.t > 0.8 && !E.dive) { E.dive = 1; var a = Math.atan2(py - E.y, px - E.x); E.vx = Math.cos(a) * 260; E.vy = Math.sin(a) * 260; } else { E.x += (E.vx || 0) * dt; E.y += (E.vy || 0) * dt; }
        if (E.stop && E.y > E.stop) { E.vy = 0; E.y = E.stop; E.x = SW / 2 + Math.sin(E.t * 0.8) * 100; }
        E.fire -= dt; if (E.fire <= 0 && E.y > 20 && E.y < SH - 120) { E.fire = (E.ty === 'turret' ? 1.3 : E.ty === 'carrier' ? 0.9 : 2.9) / (1 + G.stage * 0.22); if (E.ty === 'carrier') ring(E.x, E.y, 120, 10 + G.stage * 2, E.t, '255,216,96'); else if (E.ty !== 'kami') aimed(E.x, E.y, 150 + G.stage * 15, 0.2, E.ty === 'turret' ? 3 : 1); }
        bul.forEach(function (B) { if (!B.dead && Math.abs(B.x - E.x) < (E.ty === 'carrier' ? 40 : 16) && Math.abs(B.y - E.y) < (E.ty === 'carrier' ? 28 : 16)) { B.dead = 1; E.hp -= B.d; E.flash = 0.05; } });
        if (inv <= 0 && Math.abs(E.x - px) < 18 && Math.abs(E.y - py) < 18) { hitP(); E.hp = 0; }
        if (E.hp <= 0 && !E.dead) { E.dead = 1; kill(E); } });
      en = en.filter(function (E) { return !E.dead && E.y < SH + 40 && E.x > -80 && E.x < SW + 80; });
      if (boss) { var B = boss; B.t += dt; B.flash = Math.max(0, B.flash - dt);
        if (B.ko) { B.ko += dt; if (((B.ko * 10) | 0) % 2) fx.push({ k: 'boom', x: B.x + (Math.random() - 0.5) * 120, y: B.y + (Math.random() - 0.5) * 60, t: 0, r: 30 }); if (B.ko > 2.4) return G.stage >= STG.length - 1 ? 'win' : 'clear'; }
        else { if (B.y < 110) B.y += 40 * dt; else { B.x = SW / 2 + Math.sin(B.t * 0.7) * 100; B.ph += dt;
            var stage = G.stage, hp = B.hp / B.max, rate = 1 + (1 - hp) * 0.8;
            if (B.ph > 1.1 / rate) { B.ph = 0; var m = ((B.t / 4) | 0) % 3;
              if (B.k === 'tank') { if (m === 0) aimed(B.x, B.y + 30, 170, 0.18, 5); else if (m === 1) ring(B.x, B.y, 130, 12, B.t, '255,160,60'); else { aimed(B.x - 50, B.y + 20, 200, 0, 1); aimed(B.x + 50, B.y + 20, 200, 0, 1); } }
              else if (B.k === 'speaker') { ring(B.x, B.y, 120 + m * 20, 14, B.t * 2, '255,90,200'); if (m === 2) aimed(B.x, B.y, 220, 0.12, 3, '90,216,255'); }
              else if (B.k === 'heli') { aimed(B.x, B.y + 20, 240, 0.08, 3 + m, '255,255,160'); if (m === 1) ring(B.x, B.y, 100, 16, 0, '255,90,90'); }
              else if (B.k === 'disco') { for (var s2 = 0; s2 < 3; s2++) ring(B.x, B.y, 110 + s2 * 25, 10, B.t * 1.7 + s2 * 0.3, ['255,90,200', '90,216,255', '255,216,96'][s2]); }
              else { ring(B.x, B.y, 140, 18, B.t * 2, '255,216,96'); aimed(B.x, B.y, 260, 0.1, 5, '122,255,154'); if (m === 2) ring(B.x, B.y, 90, 24, -B.t, '255,90,200'); } } }
          bul.forEach(function (Bu) { if (!Bu.dead && Math.abs(Bu.x - B.x) < 60 && Math.abs(Bu.y - B.y) < 40) { Bu.dead = 1; B.hp -= Bu.d; B.flash = 0.04; G.score += 10; } });
          if (B.hp <= 0) { B.ko = 0.01; eb = []; G.score += 10000 + G.stage * 5000; say(B.n + ' DOWN', 2); drum('k', now(), 0.8); } } }
      eb.forEach(function (Bu) { Bu.x += Bu.vx * dt; Bu.y += Bu.vy * dt; if (inv <= 0 && Math.abs(Bu.x - px) < 6 && Math.abs(Bu.y - py) < 7) { Bu.dead = 1; hitP(); } });
      eb = eb.filter(function (Bu) { return !Bu.dead && Bu.x > -10 && Bu.x < SW + 10 && Bu.y > -10 && Bu.y < SH + 10; }); if (eb.length > 220) eb.splice(0, eb.length - 220);
      items.forEach(function (It) { It.y += It.vy * dt; if (Math.abs(It.x - px) < 22 && Math.abs(It.y - py) < 22) { It.got = 1; if (It.k === 'P') { if (lvl < 5) lvl++; else G.score += 1000; say(lvl < 5 ? 'POWER UP' : 'MAX POWER +1000', 0.8); } else if (It.k === 'B') { bombs = Math.min(5, bombs + 1); say('BOMB +1', 0.8); } else if (It.k === 'S') { shield = 1; say('SHIELD', 0.8); } else { lives++; say('1UP!', 1); } tone(1046, now(), 0.1, 'square', 0.06); tone(1568, now() + 0.08, 0.15, 'square', 0.06); } });
      items = items.filter(function (It) { return !It.got && It.y < SH + 20; });
      fx.forEach(function (F) { F.t += dt; }); fx = fx.filter(function (F) { return F.t < 0.5; });
      if (lives <= 0) return 'dead';
    };
    function ship(g, x, y, t) { g.save(); g.translate(x, y); poly(g, [0, -20, 9, -4, 18, 8, 6, 6, 0, 14, -6, 6, -18, 8, -9, -4], '#ff9a3a', 2.5); poly(g, [-9, -4, -14, -18, -5, -8], '#ff9a3a', 2); poly(g, [9, -4, 14, -18, 5, -8], '#ff9a3a', 2); ell(g, 0, -4, 4, 6, '#7fe8ff', 1.5);
      g.drawImage(glow('255,160,60', 12 + (((t * 20) | 0) % 2) * 3), -14, 6); g.restore(); }
    function enemy(g, E, t) { var c = E.flash > 0 ? '#fff' : null; g.save(); g.translate(E.x, E.y);
      if (E.ty === 'dart') { poly(g, [0, 14, -14, -8, 0, -2, 14, -8], c || '#ff5ac8', 2); }
      else if (E.ty === 'drone') { ell(g, 0, 0, 13, 10, c || '#5ad8ff', 2); ell(g, 0, 0, 5, 5, '#1a1220', 0); g.fillStyle = '#ff3040'; g.fillRect(-2, -2, 4, 4); poly(g, [-13, 0, -20, -6, -18, 4], c || '#3a8ab0', 1.5); poly(g, [13, 0, 20, -6, 18, 4], c || '#3a8ab0', 1.5); }
      else if (E.ty === 'kami') { g.rotate(Math.atan2(E.vy || 1, E.vx || 0) - Math.PI / 2); poly(g, [0, 16, -8, -10, 8, -10], c || '#ffd860', 2); g.drawImage(glow('255,120,40', 10), -10, -22); }
      else if (E.ty === 'turret') { rr(g, -16, -16, 32, 32, 6, c || '#6a6a7a', 2.5); ell(g, 0, 0, 9, 9, '#3a3a44', 2); var a = Math.atan2(py - E.y, px - E.x); g.rotate(a - Math.PI / 2); rr(g, -3, 0, 6, 18, 2, '#2a2a34', 1.5); }
      else { rr(g, -44, -22, 88, 44, 10, c || '#7a5aa0', 3); rr(g, -30, -30, 60, 14, 6, c || '#9a7ac0', 2.5); ell(g, -26, 6, 7, 7, '#ff3040', 2); ell(g, 26, 6, 7, 7, '#ff3040', 2); txt(g, 'P', 0, 2, 16, '#ffd860'); }
      g.restore(); }
    function bossDraw(g, B, t) { var c = B.flash > 0 ? '#fff' : B.col; g.save(); g.translate(B.x, B.y);
      if (B.k === 'tank') { rr(g, -70, -30, 140, 60, 12, c, 3); rr(g, -40, -54, 80, 34, 10, '#6a4a2a', 3); ell(g, 0, -40, 14, 14, '#f0d8a0', 2.5); g.fillStyle = INK; g.fillRect(-6, -44, 3, 3); g.fillRect(3, -44, 3, 3); rr(g, -6, 20, 12, 30, 3, '#3a3a44', 2.5); [-50, 50].forEach(function (q) { ell(g, q, -10, 12, 16, '#e8302a', 2); g.drawImage(glow('255,90,60', 18), q - 18, -28); }); }
      else if (B.k === 'speaker') { rr(g, -64, -50, 128, 100, 12, '#2a1a3a', 3); [-30, 30].forEach(function (q) { ell(g, q, 0, 24, 24, c, 3); ell(g, q, 0, 10 + Math.sin(t * 12) * 3, 10 + Math.sin(t * 12) * 3, '#1a1220', 0); }); txt(g, '\u266a', 0, -36, 18, '#ffd860'); }
      else if (B.k === 'heli') { rr(g, -50, -24, 100, 48, 20, c, 3); rr(g, 40, -6, 70, 10, 4, c, 2.5); g.strokeStyle = 'rgba(220,220,240,.6)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-90 * Math.cos(t * 30), -30); g.lineTo(90 * Math.cos(t * 30), -30); g.stroke(); rr(g, -30, -14, 30, 18, 6, '#9ad8f0', 2); g.drawImage(glow('255,255,200', 30), -30, 10); }
      else if (B.k === 'disco') { ell(g, 0, 0, 56, 56, c, 3); for (var i = 0; i < 24; i++) { g.fillStyle = (i + ((t * 6) | 0)) % 3 === 0 ? '#ff5ac8' : (i % 3 === 1 ? '#5ad8ff' : '#f2f2ff'); g.fillRect(-40 + (i % 6) * 14, -32 + ((i / 6) | 0) * 16, 11, 13); } g.lineWidth = 3; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, -56); g.lineTo(0, -100); g.stroke(); }
      else { rr(g, -60, -70, 120, 140, 10, '#3a2a08', 4); rr(g, -50, -60, 100, 24, 6, c, 3); txt(g, 'JIN', 0, -48, 16, '#3a2a08'); rr(g, -44, -28, 88, 60, 6, '#0a0a10', 3); mono(g, '999990', 0, 2, 13, '#ffd860', 'center'); rr(g, -50, 40, 100, 20, 4, '#5a4a20', 2.5); ell(g, -20, 50, 6, 6, '#ff3040', 2); ell(g, 10, 50, 6, 6, '#5ad8ff', 2); }
      g.restore(); }
    G.draw = function (g, t) {
      K.blit(g, bgTile, 0, scrollY - SH); K.blit(g, bgTile, 0, scrollY);
      items.forEach(function (It) { g.drawImage(glow(It.k === 'P' ? '255,90,90' : It.k === 'B' ? '255,216,96' : It.k === 'S' ? '90,216,255' : '122,255,154', 18), It.x - 18, It.y - 18); rr(g, It.x - 11, It.y - 9, 22, 18, 5, '#fff', 2); txt(g, It.k, It.x, It.y, It.k.length > 1 ? 8 : 12, INK); });
      en.forEach(function (E) { enemy(g, E, t); });
      if (boss) bossDraw(g, boss, t);
      bul.forEach(function (B) { g.fillStyle = '#ffe9a0'; g.fillRect(B.x - 1.5, B.y - 8, 3, 12); });
      if (!(inv > 0 && ((t * 14) | 0) % 2)) ship(g, px, py, t); if (shield) { g.strokeStyle = 'rgba(90,216,255,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(px, py, 24, 0, 7); g.stroke(); }
      var bs = null; for (var i = 0; i < eb.length; i++) { var Bu = eb[i]; bs = bspr(Bu.c, 5); g.drawImage(bs, Bu.x - 10, Bu.y - 10, 20, 20); }
      fx.forEach(function (F) { var a = 1 - F.t / 0.5; g.globalAlpha = a; if (F.k === 'boom') { g.drawImage(glow('255,180,80', F.r), F.x - F.r, F.y - F.r); } else { g.strokeStyle = '#5ad8ff'; g.lineWidth = 3; g.beginPath(); g.arc(F.x, F.y, 20 + F.t * 80, 0, 7); g.stroke(); } g.globalAlpha = 1; });
      if (bombT > 0.8) { g.fillStyle = 'rgba(255,255,255,' + (bombT - 0.8) * 2 + ')'; g.fillRect(0, 0, SW, SH); }
      /* HUD */
      for (var l = 0; l < Math.min(6, lives); l++) { g.save(); g.translate(14 + l * 18, 42); g.scale(0.45, 0.45); poly(g, [0, -20, 9, -4, 18, 8, 0, 14, -18, 8, -9, -4], '#ff9a3a', 3); g.restore(); }
      for (var b = 0; b < bombs; b++) { ell(g, SW - 16 - b * 16, 42, 6, 6, '#ffd860', 2); }
      txt(g, 'PWR ' + lvl, SW - 16, 60, 9, '#ff5a5a', 'right');
      if (boss && !boss.ko) { rr(g, 50, 52, SW - 100, 10, 4, 'rgba(0,0,0,.6)', 2); rr(g, 52, 54, (SW - 104) * Math.max(0, boss.hp / boss.max), 6, 3, '#ff5ac8', 0); txt(g, boss.n, SW / 2, 72, 10, '#fff'); }
      if (warnT > 0 && ((t * 4) | 0) % 2) { rr(g, 0, 210, SW, 60, 0, 'rgba(255,30,40,.35)', 0); otxt(g, 'WARNING', SW / 2, 240, 34, '#ff4a5a'); }
      else if (msgT > 0) otxt(g, msg, SW / 2, 160, 20, '#fff');
    };
    var TT = null;
    G.title = function (g, t) {
      if (!TT) TT = K.layer(SW, SH, function (q) { var sg = q.createLinearGradient(0, 0, 0, SH); sg.addColorStop(0, '#04020e'); sg.addColorStop(1, '#3a0a4a'); q.fillStyle = sg; q.fillRect(0, 0, SW, SH);
        for (var i = 0; i < 90; i++) { q.fillStyle = 'rgba(255,255,255,' + (0.2 + (i % 4) * 0.2) + ')'; q.fillRect((i * 89) % SW, (i * 47) % SH, 2, 2); }
        otxt(q, '\u72d0\u30d6\u30e9\u30b9\u30bf\u30fc', SW / 2, 58, 22, '#ff5ac8'); otxt(q, 'KITSUNE', SW / 2, 104, 46, '#fff', 'center', '#ff5ac8'); otxt(q, 'BLASTER', SW / 2, 156, 46, '#ff5ac8'); txt(q, '5 STAGES \u00b7 5 BOSSES \u00b7 POWER UP TO LEVEL 5', SW / 2, 200, 11, '#fff'); });
      K.blit(g, TT, 0, 0);
      ship(g, SW / 2 + Math.sin(t) * 80, 380, t); for (var i = 0; i < 5; i++) { g.fillStyle = '#ffe9a0'; g.fillRect(SW / 2 + Math.sin(t) * 80 - 1, 360 - ((t * 400 + i * 50) % 250), 3, 12); }
      [0, 1, 2].forEach(function (i) { enemy(g, { ty: 'dart', x: 100 + i * 80, y: 260 + Math.sin(t * 2 + i) * 20, flash: 0 }, t); });
    };
    G.dispose = function () { TT = null; bgTile = null; SPR = {}; };
    G.dbg = function (o) { o = o || {}; if (o.lives) { lives = 99; } if (o.boss) { si = script.length - 1; t0 = script[si][0]; } if (o.lvl) lvl = o.lvl; return { lives: lives, en: en.length, eb: eb.length, t0: t0, boss: boss && boss.hp }; };
    G._s = function () { return { px: px, py: py, en: en, eb: eb, items: items, boss: boss, set: function (x, y) { px = x; py = y; } }; };
    return G;
  };
  } catch (eTop) { try { console.warn('S2ARC blast init', eTop); } catch (e2) {} }
})();
/* S2ARCBLAST_END */
/* S2ARCEMBER_BEGIN v6564-arcade */
/* v6.5.64 Game Center cabinet: EMBER RUN (side-scrolling platformer). v6564-arcade.
 * You are Ember, a little fire spirit. Run right across 3 worlds x 2 levels (rooftops, the shotengai, shrine hill),
 * stomp or flame the crows and tanuki, collect lanterns, and reach the torii gate at the end of each level. */
(function () {
  try {
  var root = typeof window !== 'undefined' ? window : this;
  var A = root.FFF_S2ARC = root.FFF_S2ARC || { v: 1 };
  A.GAMES = A.GAMES || {}; A.CABS = A.CABS || {};
  A.CABS.ember = { n: 'Ember Run', jp: '\u706b\u306e\u7c89\u30e9\u30f3', col: '#ffd860', body: '#22160a', mq: ['#3a2006', '#140a02'], deck: ['#3a2a14', '#1a1208'],
    tiers: [12000, 28000, 45000],
    seed: [['JIN', 1.4], ['KDE', 1.18], ['CHY', 1.0], ['PNT', 0.84], ['TSO', 0.68], ['BAN', 0.54], ['KNZ', 0.42], ['CLK', 0.3], ['OGT', 0.2], ['TTS', 0.12]],
    mqArt: function (p, x, y, w, h) { for (var i = 0; i < 8; i++) { p.fillStyle = 'rgba(232,48,58,.5)'; p.beginPath(); p.ellipse(x + 24 + i * 46, y + 14, 6, 8, 0, 0, 7); p.fill(); } } };
  A.GAMES.ember = function (K, C) {
    var rr = K.rr, txt = K.txt, otxt = K.otxt, ell = K.ell, poly = K.poly, glow = K.glow, tone = K.tone, drum = K.drum, now = K.now, SW = K.SW, SH = K.SH, INK = K.INK, clamp = K.clamp, mono = K.mono;
    var TS = 24, ROWS = 21, BASE = 17;
    var LV = [
      { n: '1-1 Rooftop Dash', sub: 'World 1 \u00b7 Chūō rooftops', w: 'roof', len: 150, seed: 11, diff: 0 },
      { n: '1-2 Water-Tank Hop', sub: 'World 1 \u00b7 higher, wider gaps', w: 'roof', len: 170, seed: 23, diff: 1 },
      { n: '2-1 Shōtengai Awnings', sub: 'World 2 \u00b7 under the arcade roof', w: 'shop', len: 170, seed: 37, diff: 2 },
      { n: '2-2 Hot Vent Alley', sub: 'World 2 \u00b7 mind the steam', w: 'shop', len: 190, seed: 41, diff: 3 },
      { n: '3-1 Bamboo Steps', sub: 'World 3 \u00b7 shrine hill', w: 'shrine', len: 190, seed: 59, diff: 4 },
      { n: '3-2 The Fox Shrine', sub: 'World 3 \u00b7 final level', w: 'shrine', len: 210, seed: 67, diff: 5 }
    ];
    var G = { score: 0, stage: 0, stages: LV, stageWord: 'LEVEL', how: ['You are Ember, a fire spirit', 'Run right and reach the torii gate', '\u25c0 \u25b6 to run \u00b7 JUMP (hold = higher)', 'FLAME shoots a fireball', 'Stomp crows and tanuki from above', 'Collect lanterns: 50 = extra life', 'Mid-level torii = checkpoint'],
      panel: { btns: [{ k: 'l', x: 58, y: 722, r: 36, l: '\u25c0', c: '#ffd860', fs: 24, slide: 1 }, { k: 'r', x: 142, y: 722, r: 36, l: '\u25b6', c: '#ffd860', fs: 24, slide: 1 }, { k: 'fire', x: 252, y: 750, r: 30, l: 'FLAME', c: '#ff6a3a', fs: 11 }, { k: 'jump', x: 328, y: 704, r: 38, l: 'JUMP', c: '#7fe8ff', fs: 14 }] } };
    G.endLine = 'Ember reached the Fox Shrine. The lanterns are lit.';
    var map, ents, lan, px, py, vx, vy, onG, face, lives, lanN, camX, timeL, fx, inv, fb, fireCd, cpX, deadT, L, bgA, bgB, jumpHeld, coyote, goalX, cpTX, petals;
    var seed = 1; function R() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function tAt(c, r) { if (c < 0 || r < 0) return 1; if (r >= ROWS) return 0; var col = map[c]; return col ? col[r] | 0 : 1; }
  function build() { L = LV[G.stage]; seed = L.seed; var W = L.len; map = []; ents = []; lan = [];
      var h = BASE, c = 0, d = L.diff;
      function col(top, plat) { var a = []; for (var r = 0; r < ROWS; r++) a.push(r >= top ? 1 : 0); if (plat) a[plat] = 2; map.push(a); return a; }
      function gapCol() { var a = []; for (var r = 0; r < ROWS; r++) a.push(0); map.push(a); return a; }
      while (c < 8) { col(h); c++; }
      cpTX = (W / 2) | 0;
      while (c < W - 12) { var k = R(), len;
        if (c >= cpTX - 2 && c <= cpTX + 2) { col(h); c++; continue; }
        if (k < 0.22) { len = 3 + ((R() * 3) | 0); for (var i = 0; i < len; i++) { var a = col(h); if (i === 1 && R() < 0.5 + d * 0.08) ents.push({ k: 'tanuki', x: (c) * TS, y: (h - 1) * TS, vx: -40 - d * 6, alive: 1 }); c++; } }
        else if (k < 0.42) { len = 2 + Math.min(3, (R() * (2 + d * 0.5)) | 0); for (var g2 = 0; g2 < len; g2++) { gapCol(); if (g2 === ((len / 2) | 0)) lan.push({ x: c * TS + 12, y: (h - 4) * TS }); c++; } }
        else if (k < 0.56) { var up = R() < 0.5 && h > 12 ? -1 : h < 18 ? 1 : -1; for (var s = 0; s < 3; s++) { h = clamp(h + up, 11, 18); col(h); c++; } }
        else if (k < 0.72) { len = 4 + ((R() * 3) | 0); var ph = Math.max(3, h - 5 - ((R() * 2) | 0)), run = 0; for (var p = 0; p < len; p++) { var gp = p > 0 && p < len - 1 && run < 2 && R() < 0.35 + d * 0.06; run = gp ? run + 1 : 0; var b = gp ? gapCol() : col(h); for (var q = 0; q < 3 && p + q < len; q++); b[ph] = 2; if (p % 2) lan.push({ x: c * TS + 12, y: (ph - 1) * TS + 6 }); c++; } }
        else if (k < 0.84) { len = 4; for (var v = 0; v < len; v++) { var vc = col(h); if (v === 1 || (v === 2 && d >= 3)) { if (d >= 1) vc[h - 1] = 3; } c++; } lan.push({ x: (c - 2) * TS, y: (h - 4) * TS }); }
        else { len = 5; for (var f = 0; f < len; f++) { col(h); if (f === 2) ents.push({ k: 'crow', x: c * TS, y: (h - 5) * TS, y0: (h - 5) * TS, vx: -60 - d * 8, t: R() * 6, alive: 1 }); lan.push({ x: c * TS + 12, y: (h - 2) * TS }); c++; } }
      }
      while (c < W) { col(h); c++; } goalX = (W - 6) * TS; for (var e = 0; e < 3; e++) lan.push({ x: (W - 10 + e) * TS, y: (h - 3) * TS });
      bgA = sky(L.w); bgB = far(L.w); }
    function sky(w) { return K.layer(SW, SH, function (g) { var c = { roof: ['#0a0620', '#3a1438'], shop: ['#1a0a10', '#4a1a1a'], shrine: ['#06101e', '#2a3a5a'] }[w]; var sg = g.createLinearGradient(0, 0, 0, SH); sg.addColorStop(0, c[0]); sg.addColorStop(1, c[1]); g.fillStyle = sg; g.fillRect(0, 0, SW, SH);
      if (w !== 'shop') { for (var i = 0; i < 50; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.2 + (i % 3) * 0.2) + ')'; g.fillRect((i * 83) % SW, (i * 41) % 260, 2, 2); } ell(g, 290, 90, 30, 30, w === 'shrine' ? '#f8f0d8' : '#ffd860', 0); }
      else { for (var b = 0; b < 8; b++) { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(b * 50, 0, 6, 120); } g.fillStyle = '#2a1a1a'; g.fillRect(0, 0, SW, 40); for (var l = 0; l < 6; l++) { g.drawImage(glow('255,90,60', 18), 20 + l * 64 - 18, 40); ell(g, 20 + l * 64, 58, 7, 9, '#e8303a', 2); } } }); }
    function far(w) { return K.layer(SW * 2, SH, function (g) { for (var i = 0; i < 14; i++) { var x = i * 54, hh = 120 + (i * 37) % 90;
      if (w === 'roof') { rr(g, x, SH - hh - 60, 48, hh + 60, 0, '#1a1030', 0); g.fillStyle = 'rgba(255,210,120,.35)'; for (var wy = 0; wy < 5; wy++) g.fillRect(x + 8 + (wy % 2) * 18, SH - hh - 40 + wy * 26, 10, 12); }
      else if (w === 'shop') { rr(g, x, SH - 260, 50, 200, 0, i % 2 ? '#3a1a1a' : '#2a1a2a', 0); rr(g, x + 4, SH - 250, 42, 20, 4, ['#ff5a5a', '#5ad8ff', '#ffd860'][i % 3], 0); }
      else { g.fillStyle = '#16301e'; for (var bb = 0; bb < 4; bb++) g.fillRect(x + bb * 12, SH - 340 + (bb * 23) % 60, 5, 300); g.fillStyle = 'rgba(30,70,40,.8)'; ell(g, x + 20, SH - 330, 30, 12, 'rgba(30,70,40,.8)', 0); } } }); }
    var TILE = {}, mapCv = null;
    function tile(k, w) { var key = k + w; if (TILE[key]) return TILE[key]; return (TILE[key] = K.layer(TS, TS, function (g) {
      var P = { roof: ['#4a3a5a', '#6a4a7a', '#2a2036'], shop: ['#5a3a2a', '#8a5a3a', '#3a2418'], shrine: ['#5a5a5a', '#7a7a7a', '#3a3a3a'] }[w];
      if (k === 'top') { g.fillStyle = P[0]; g.fillRect(0, 0, TS, TS); g.fillStyle = P[1]; g.fillRect(0, 0, TS, 7); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 7, TS, 2); if (w === 'roof') { g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(2, 2, 8, 2); } if (w === 'shrine') { g.fillStyle = '#3a7a3a'; g.fillRect(0, 0, TS, 4); } }
      else if (k === 'fill') { g.fillStyle = P[2]; g.fillRect(0, 0, TS, TS); g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, 0, TS, 1); g.fillRect(0, 12, TS, 1); g.fillRect(12, 0, 1, 12); g.fillRect(4, 12, 1, 12); }
      else if (k === 'plat') { rr(g, 1, 2, TS - 2, 12, 3, w === 'shop' ? ['#e8403a', '#3a8ae8', '#f2c020'][0] : w === 'shrine' ? '#c8302a' : '#8a6a4a', 2); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(3, 4, TS - 6, 2); }
      else { g.fillStyle = '#3a3a44'; g.fillRect(0, 10, TS, 14); for (var i = 0; i < 3; i++) { g.fillStyle = '#ff6a3a'; poly(g, [i * 8, 12, i * 8 + 4, 0, i * 8 + 8, 12], '#ff8a3a', 1.5); } } })); }
    function bakeMap() {
      var w = map.length * TS, h = ROWS * TS, c, r, col, x, top, v;
      if (mapCv) { mapCv.width = 0; mapCv.height = 0; }
      mapCv = document.createElement('canvas'); mapCv.width = w; mapCv.height = h;
      var mg = mapCv.getContext('2d');
      for (c = 0; c < map.length; c++) {
        col = map[c]; if (!col) continue;
        x = c * TS; top = true;
        for (r = 0; r < ROWS; r++) {
          v = col[r]; if (!v) { top = true; continue; }
          if (v === 1) { K.blit(mg, tile(top ? 'top' : 'fill', L.w), x, r * TS); top = false; }
          else if (v === 2) { K.blit(mg, tile('plat', L.w), x, r * TS); top = true; }
          else { K.blit(mg, tile('vent', L.w), x, r * TS); top = true; }
        }
      }
    }
    function setup() { build(); bakeMap(); px = 3 * TS; py = (BASE - 1) * TS; vx = vy = 0; onG = false; face = 1; camX = 0; timeL = 150 + G.stage * 10; fx = []; fb = []; inv = 1; fireCd = 0; cpX = px; deadT = 0; petals = []; }
    G.start = function () { G.stage = 0; G.score = 0; lives = 3; lanN = 0; setup(); };
    G.cont = function () { lives = 3; respawn(); };
    G.next = function () { G.stage++; setup(); };
    G.bonus = function () { return [['Time left ' + Math.ceil(timeL), Math.ceil(timeL) * 20], ['Goal', 1000 + G.stage * 500]]; };
    function respawn() { px = cpX; camX = clamp(px - SW * 0.4, 0, map.length * TS - SW); fb = []; var c = (px / TS) | 0; for (var r = 0; r < ROWS; r++) if (tAt(c, r)) { py = (r - 1) * TS; break; } vx = vy = 0; inv = 2; deadT = 0; }
    G.press = function (k) { if (k === 'jump') { jumpHeld = true; if (onG || coyote > 0) { vy = -560; onG = false; coyote = 0; tone(523, now(), 0.08, 'triangle', 0.05); tone(784, now() + 0.05, 0.06, 'triangle', 0.04); } }
      if (k === 'fire' && fireCd <= 0) { fireCd = 0.35; fb.push({ x: px + face * 12, y: py - 14, vx: face * 300, vy: 0, t: 0 }); tone(300, now(), 0.1, 'sawtooth', 0.04); } };
    G.release = function (k) { if (k === 'jump') jumpHeld = false; };
    function solid(x, y) { var t = tAt(Math.floor(x / TS), Math.floor(y / TS)); return t === 1 || t === 2; }
    function hazard(x, y) { return tAt(Math.floor(x / TS), Math.floor(y / TS)) === 3; }
    function die(why) { if (deadT > 0 || inv > 0 && why !== 'pit') return; lives--; deadT = 1.4; vy = -420; drum('k', now(), 0.5); tone(392, now(), 0.15, 'square', 0.06); tone(262, now() + 0.15, 0.3, 'square', 0.06); }
    G.step = function (dt) {
      var I = G.in; timeL -= dt; fireCd -= dt; inv = Math.max(0, inv - dt); coyote = Math.max(0, (coyote || 0) - dt);
      fx.forEach(function (F) { F.t += dt; }); fx = fx.filter(function (F) { return F.t < 0.6; });
      if (deadT > 0) { deadT -= dt; vy += 1400 * dt; py += vy * dt; if (deadT <= 0) { if (lives <= 0) return 'dead'; respawn(); } return; }
      if (timeL <= 0) { timeL = 30; die('time'); }
      var want = (I.r ? 1 : 0) - (I.l ? 1 : 0); if (want) face = want; var acc = onG ? 1100 : 700; vx += (want * 175 - vx) * Math.min(1, acc * dt / 175);
      vy += (vy < 0 && jumpHeld ? 900 : 1700) * dt; vy = Math.min(vy, 700);
      /* horizontal */
      var nx = px + vx * dt, hw = 8; if (vx > 0 && (solid(nx + hw, py - 4) || solid(nx + hw, py - 20))) { nx = Math.floor((nx + hw) / TS) * TS - hw - 0.01; vx = 0; } if (vx < 0 && (solid(nx - hw, py - 4) || solid(nx - hw, py - 20))) { nx = Math.floor((nx - hw) / TS + 1) * TS + hw + 0.01; vx = 0; }
      px = Math.max(camX + 8, nx);
      /* vertical */
      var ny = py + vy * dt, was = onG; onG = false;
      if (vy >= 0 && (solid(px - hw + 1, ny) || solid(px + hw - 1, ny))) { ny = Math.floor(ny / TS) * TS; vy = 0; onG = true; }
      else if (vy < 0 && (solid(px - hw + 1, ny - 22) || solid(px + hw - 1, ny - 22))) { ny = Math.floor((ny - 22) / TS + 1) * TS + 22; vy = 0; }
      if (was && !onG && vy >= 0) coyote = 0.09; py = ny;
      if (hazard(px, py - 2) || hazard(px, py + 1)) die('vent');
      if (py > ROWS * TS + 40) { die('pit'); }
      /* camera */
      camX = Math.max(camX, clamp(px - SW * 0.4, 0, map.length * TS - SW));
      /* checkpoint + goal */
      if (cpX < cpTX * TS && px > cpTX * TS) { cpX = cpTX * TS; tone(988, now(), 0.15, 'square', 0.06); fx.push({ k: 'txt', x: px, y: py - 50, t: 0, s: 'CHECKPOINT' }); }
      if (px >= goalX) { G.score += 0; return G.stage >= LV.length - 1 ? 'win' : 'clear'; }
      /* lanterns */
      lan.forEach(function (Ln) { if (!Ln.got && Math.abs(Ln.x - px) < 16 && Math.abs(Ln.y - (py - 12)) < 20) { Ln.got = 1; lanN++; G.score += 50; tone(1318, now(), 0.06, 'triangle', 0.05); fx.push({ k: 'spark', x: Ln.x, y: Ln.y, t: 0 }); if (lanN % 50 === 0) { lives++; fx.push({ k: 'txt', x: px, y: py - 50, t: 0, s: '1UP!' }); tone(1568, now() + 0.1, 0.2, 'square', 0.06); } } });
      /* enemies */
      ents.forEach(function (E) { if (!E.alive) { E.dt = (E.dt || 0) + dt; return; } if (Math.abs(E.x - px) > SW * 1.2) return;
        if (E.k === 'tanuki') { var ex = E.x + E.vx * dt, ahead = E.vx > 0 ? ex + 10 : ex - 10; if (solid(ahead, E.y - 10) || !solid(ahead, E.y + 4)) E.vx = -E.vx; else E.x = ex; }
        else { E.t += dt; E.x += E.vx * dt; E.y = E.y0 + Math.sin(E.t * 3) * 26; }
        var dx = E.x - px, dy = (E.y - 10) - (py - 12);
        if (Math.abs(dx) < 18 && Math.abs(dy) < 20) { if (vy > 60 && py - 10 < E.y - 8) { E.alive = 0; vy = -380; G.score += 200; drum('s', now(), 0.3); fx.push({ k: 'txt', x: E.x, y: E.y - 30, t: 0, s: '200' }); } else die('hit'); } });
      fb.forEach(function (F) { F.t += dt; F.x += F.vx * dt; F.vy += 900 * dt; F.y += F.vy * dt; if (solid(F.x, F.y + 6)) { F.vy = -260; F.y -= 2; } if (solid(F.x + Math.sign(F.vx) * 6, F.y)) F.dead = 1;
        ents.forEach(function (E) { if (E.alive && Math.abs(E.x - F.x) < 16 && Math.abs(E.y - 10 - F.y) < 18) { E.alive = 0; F.dead = 1; G.score += 150; fx.push({ k: 'spark', x: E.x, y: E.y - 10, t: 0 }); drum('s', now(), 0.25); } }); });
      fb = fb.filter(function (F) { return !F.dead && F.t < 1.4; });
      if (L.w === 'shrine' && petals.length < 14 && Math.random() < 0.2) petals.push({ x: Math.random() * SW, y: -10, v: 40 + Math.random() * 40, ph: Math.random() * 6 });
      petals.forEach(function (Pt) { Pt.y += Pt.v * dt; Pt.ph += dt * 2; }); petals = petals.filter(function (Pt) { return Pt.y < SH; });
    };
    function ember(g, x, y, t, f) { var run = Math.abs(vx) > 20 && onG, bob = run ? Math.abs(Math.sin(t * 16)) * 3 : 0; g.save(); g.translate(x, y - bob); g.scale(f, 1);
      g.drawImage(glow('255,170,60', 22), -22, -34);
      /* flame tail */ var tw = Math.sin(t * 10) * 3; poly(g, [-6, -10, -22, -18 + tw, -26, -30 + tw, -16, -24, -10, -16], '#ff8a2a', 2); poly(g, [-9, -12, -20, -20 + tw, -15, -18], '#ffd860', 0);
      ell(g, 0, -11, 10, 9, '#ff9a3a', 2.5); ell(g, 2, -7, 6, 4, '#fff3d8', 0);
      ell(g, 6, -22, 8, 7, '#ff9a3a', 2.5); poly(g, [1, -27, 3, -36, 7, -28], '#ff9a3a', 2); poly(g, [8, -28, 12, -36, 13, -26], '#ff9a3a', 2); poly(g, [11, -22, 17, -20, 11, -18], '#fff3d8', 1.5);
      g.fillStyle = INK; g.fillRect(8, -24, 2, 3); ell(g, 16, -20, 1.5, 1.5, INK, 0);
      var lg = run ? Math.sin(t * 16) * 4 : 0; rr(g, -6 + lg, -4, 5, 6, 2, '#c85a1a', 1.5); rr(g, 3 - lg, -4, 5, 6, 2, '#c85a1a', 1.5);
      g.restore(); }
    function lantern(g, x, y, t) { g.drawImage(glow('255,90,60', 14), x - 14, y - 14); ell(g, x, y, 6, 8, '#e8303a', 2); g.fillStyle = '#2a1a1a'; g.fillRect(x - 3, y - 10, 6, 2); g.fillRect(x - 3, y + 8, 6, 2); }
    function enemyD(g, E, t) { g.save(); g.translate(E.x, E.y); if (!E.alive) { g.globalAlpha = Math.max(0, 1 - (E.dt || 0) * 2); g.scale(1, 0.4); }
      if (E.k === 'tanuki') { var f = E.vx > 0 ? 1 : -1; g.scale(f, 1); ell(g, 0, -10, 12, 10, '#8a6a4a', 2.5); ell(g, 6, -20, 8, 7, '#8a6a4a', 2.5); rr(g, 2, -24, 10, 5, 2, '#3a2a1a', 0); ell(g, 9, -21, 1.5, 1.5, '#fff', 0); ell(g, -12, -8, 6, 4, '#6a4a2a', 2); ell(g, 0, -7, 6, 5, '#e8d8b8', 0); txt(g, '\u2620', 0, -32, 1, 'rgba(0,0,0,0)'); rr(g, -14, -18, 8, 10, 3, '#f2e0b0', 1.5); }
      else { var fl = Math.sin(t * 14) * 6; ell(g, 0, -10, 10, 7, '#1a1a24', 2); poly(g, [-4, -12, -18, -18 - fl, -8, -8], '#2a2a34', 1.5); poly(g, [4, -12, 18, -18 - fl, 8, -8], '#2a2a34', 1.5); poly(g, [-10, -12, -16, -10, -10, -8], '#ffd040', 1); ell(g, -5, -12, 1.5, 1.5, '#ff3040', 0); }
      g.restore(); }
    G.draw = function (g, t) {
      K.blit(g, bgA, 0, 0); var fo = -(camX * 0.3) % (SW * 2); K.blit(g, bgB, fo, 0); if (fo + SW * 2 < SW) K.blit(g, bgB, fo + SW * 2, 0);
      g.save(); g.translate(-Math.round(camX), 0);
      if (mapCv) g.drawImage(mapCv, 0, 0);
      var c0 = Math.floor(camX / TS), c1 = Math.min(map.length - 1, c0 + Math.ceil(SW / TS) + 1);
      /* vent steam still flickers live; solid tiles come from the baked strip */
      for (var c = c0; c <= c1; c++) { var col = map[c]; if (!col) continue; var x = c * TS;
        for (var r = 0; r < ROWS; r++) { if (col[r] !== 3) continue; if (((t * 3 + c) | 0) % 3 === 0) { g.globalAlpha = 0.4; g.drawImage(glow('255,255,255', 14), x - 2, r * TS - 26); g.globalAlpha = 1; } } }
      /* checkpoint torii + goal gate */
      var cx = cpTX * TS, cy = colTop(cpTX); torii(g, cx, cy, 0.8, cpX >= cx); var gx = goalX + TS, gy = colTop((goalX / TS | 0) + 1); torii(g, gx, gy, 1.5, true); otxt(g, 'GOAL', gx, gy - 110, 16, '#ffd860');
      lan.forEach(function (Ln) { if (!Ln.got && Ln.x > camX - 20 && Ln.x < camX + SW + 20) lantern(g, Ln.x, Ln.y + Math.sin(t * 3 + Ln.x) * 2, t); });
      ents.forEach(function (E) { if (E.x > camX - 30 && E.x < camX + SW + 30 && (E.alive || (E.dt || 0) < 0.5)) enemyD(g, E, t); });
      fb.forEach(function (F) { g.drawImage(glow('255,140,40', 14), F.x - 14, F.y - 14); ell(g, F.x, F.y, 5, 5, '#ffd860', 1.5); });
      if (!(inv > 0 && ((t * 12) | 0) % 2) || deadT > 0) ember(g, px, py, t, face);
      fx.forEach(function (F) { var a = 1 - F.t / 0.6; if (F.k === 'spark') { g.globalAlpha = a; g.drawImage(glow('255,216,96', 18), F.x - 18, F.y - 18); g.globalAlpha = 1; } else { g.globalAlpha = a; otxt(g, F.s, F.x, F.y - F.t * 40, 13, '#fff'); g.globalAlpha = 1; } });
      g.restore();
      petals.forEach(function (Pt) { ell(g, Pt.x + Math.sin(Pt.ph) * 10, Pt.y, 3, 2, 'rgba(255,190,210,.8)', 0); });
      /* HUD */
      lantern(g, 18, 42, t); txt(g, '\u00d7' + lanN, 30, 42, 13, '#fff', 'left'); ember(g, SW / 2 - 30, 52, 0, 1); txt(g, '\u00d7' + lives, SW / 2 - 14, 42, 13, '#fff', 'left');
      txt(g, 'TIME ' + Math.max(0, Math.ceil(timeL)), SW - 12, 42, 13, timeL < 30 ? '#ff4a5a' : '#ffd860', 'right');
      var pr = clamp(px / goalX, 0, 1); rr(g, 60, SH - 16, SW - 120, 6, 3, 'rgba(255,255,255,.2)', 0); rr(g, 60, SH - 16, (SW - 120) * pr, 6, 3, '#ffd860', 0); ell(g, 60 + (SW - 120) * (cpTX * TS / goalX), SH - 13, 4, 4, cpX >= cpTX * TS ? '#7aff9a' : '#c8302a', 1.5);
    };
    function colTop(c) { for (var r = 0; r < ROWS; r++) if (tAt(c, r) === 1) return r * TS; return BASE * TS; }
    function torii(g, x, y, s, lit) { g.save(); g.translate(x, y); g.scale(s, s); var c = lit ? '#e8302a' : '#7a3a3a'; rr(g, -26, -60, 7, 60, 2, c, 2); rr(g, 19, -60, 7, 60, 2, c, 2); rr(g, -34, -66, 68, 8, 3, c, 2); rr(g, -30, -52, 60, 5, 2, c, 2); rr(g, -38, -72, 76, 6, 3, '#2a1a1a', 2); if (lit) g.drawImage(glow('255,120,60', 30), -30, -90); g.restore(); }
    var TT = null;
    G.title = function (g, t) {
      if (!TT) TT = K.layer(SW, SH, function (q) { var sg = q.createLinearGradient(0, 0, 0, SH); sg.addColorStop(0, '#0a0620'); sg.addColorStop(1, '#5a2a1a'); q.fillStyle = sg; q.fillRect(0, 0, SW, SH);
        for (var i = 0; i < 40; i++) { q.fillStyle = 'rgba(255,255,255,.5)'; q.fillRect((i * 83) % SW, (i * 41) % 200, 2, 2); }
        for (var c = 0; c < 16; c++) { var h = 360 + ((c * 7) % 3) * 24 - (c > 10 ? 40 : 0); if (c === 5 || c === 6) continue; q.fillStyle = '#3a2a4a'; q.fillRect(c * 24, h, 24, SH - h); q.fillStyle = '#6a4a7a'; q.fillRect(c * 24, h, 24, 6); }
        otxt(q, '\u706b\u306e\u7c89\u30e9\u30f3', SW / 2, 56, 22, '#ffd860'); otxt(q, 'EMBER', SW / 2, 104, 52, '#fff', 'center', '#ff6a1a'); otxt(q, 'RUN', SW / 2, 158, 52, '#ffd860');
        txt(q, 'A SIDE-SCROLLING PLATFORMER', SW / 2, 198, 12, '#fff'); txt(q, 'Run and jump Ember the fire spirit', SW / 2, 220, 11, '#ffe0b0', 'center', 700); txt(q, 'across 3 worlds to the Fox Shrine gate', SW / 2, 238, 11, '#ffe0b0', 'center', 700); });
      K.blit(g, TT, 0, 0);
      var k = (t * 0.35) % 1, x = 20 + k * 320, y = 360 - (x > 120 && x < 168 ? Math.sin((x - 120) / 48 * Math.PI) * 60 + 0 : 0) - (x > 264 ? 0 : 0);
      var save = vx; vx = 100; onG = true; ember(g, x, y + (x > 264 ? 0 : 0), t, 1); vx = save; torii(g, 330, 336, 0.9, true);
      [[90, 320], [150, 280], [210, 330]].forEach(function (p) { lantern(g, p[0], p[1] + Math.sin(t * 3 + p[0]) * 3, t); });
    };
    G.dispose = function () { TT = null; TILE = {}; bgA = bgB = null; if (mapCv) { mapCv.width = mapCv.height = 0; } mapCv = null; };
    G.dbg = function (o) { o = o || {}; if (o.lives) { lives = 99; inv = 999; } if (o.x) { px = o.x; camX = Math.max(0, px - SW * 0.4); respawnAt(); } return { px: px, py: py, lives: lives, lan: lanN, len: map.length, goal: goalX }; };
    function respawnAt() { var c = (px / TS) | 0; for (var r = 0; r < ROWS; r++) if (tAt(c, r)) { py = (r - 1) * TS; break; } }
    G._s = function () { return { px: px, py: py, vx: vx, vy: vy, onG: onG, tAt: tAt, TS: TS, ents: ents, goalX: goalX, lan: lan, map: map }; };
    return G;
  };
  } catch (eTop) { try { console.warn('S2ARC ember init', eTop); } catch (e2) {} }
})();
/* S2ARCEMBER_END */
/* CH2BOND_BEGIN v6563-bond */
/* v6.5.63 (GGD-29) Ch2 bond moments. M1 to M5 pay 700/350/140 up to 935/468/187 (Grinder halves them through bondGain).
 * M1 = c2_goda: a staged scene after the fight with G\u014dda (Punk / Nails route; it replaces the pre-fight c2lm_sento call).
 * M2 is reserved as c2_masa_after (Masa's depot shutter, after he falls; scene comes with medallion-2 phase 5). PAY alias c2_cheap kept. M3..M5: c2_offer, c2_ledger, c2_eve, pay only.
 * Source note: this block is NOT part of the nq pack. Keep it when the pack is rebuilt; the pack's c2BossOut override is wrapped, not replaced. */
(function (root) {
  if (typeof c2S !== 'function' || typeof BOND_Q !== 'object' || typeof BOND_TXT !== 'object' || typeof BOND_MID !== 'object' || !STORY || !STORY.BOND || typeof c2BossOut !== 'function') return;
  var PAY = STORY.BOND.PAY;
  PAY.c2nq_door = { best: 120, mid: 60, clash: 24 }; /* was the silent 118/59/24 default; now the Ch2 call rate */
  PAY.c2_goda = { best: 700, mid: 350, clash: 140 }; PAY.c2_masa_after = { best: 760, mid: 380, clash: 152 }; PAY.c2_cheap = PAY.c2_masa_after /* alias: old reserved id */; PAY.c2_offer = { best: 820, mid: 410, clash: 164 };
  PAY.c2_ledger = { best: 880, mid: 440, clash: 176 }; PAY.c2_eve = { best: 935, mid: 468, clash: 187 };
  var BOND_CH2 = ['c2_goda', 'c2_masa_after', 'c2_offer', 'c2_ledger', 'c2_eve'];
  root.FFF_CH2BOND = { ids: BOND_CH2, pay: PAY };
  BOND_Q.c2_goda = { q: '<b>Aoi asks</b><p>He\u2019s getting up for the medallion. What do we do with him?</p>', o: { fierce: ['Put him down, clean and fast', 'Fierce'], strategic: ['Make him a deal', 'Strategic'], balanced: ['Help him up and show him the fire\u2019s fine', 'Compassionate'] } };
  BOND_MID.c2_goda = 'strategic';
  BOND_TXT.c2_goda = { _mx: 1, _noReact: 1,
    fierce: {
      fierce: [['{LEAD}', '{shout}Sit down, \u014dzeki.{/shout}', { hype: 1 }], ['{PARTNER}', 'Keep it clean. I will be right behind you.']],
      strategic: [['{LEAD}', '{brisk}Hold it. Hear the offer first.{/brisk}'], ['{PARTNER}', 'A deal. From you. Make it count.']],
      balanced: [['{LEAD}', 'Stop.{p} Lean on me, old man.'], ['{PARTNER}', '{quiet}You would catch him after all that steam.{/quiet}']] },
    strategic: {
      fierce: [['{LEAD}', 'He won\u2019t stop.{p} {fast}Drop him.{/fast}', { hype: 1 }], ['{PARTNER}', 'You are not talking him down. I will stay close when he drops.']],
      strategic: [['{LEAD}', '{brisk}Sit. Your fire\u2019s fine. Here\u2019s what we do.{/brisk}'], ['{PARTNER}', 'He\u2019s got the numbers. Let him talk.']],
      balanced: [['{LEAD}', 'Nobody\u2019s taking your fire.{p} Stand with us.'], ['{PARTNER}', 'Stand him up, but I want a hand on that boiler too.']] },
    balanced: {
      fierce: [['{LEAD}', 'I\u2019m sorry, old man.{p} Sit down.'], ['{PARTNER}', '{quiet}I hate this part.{/quiet} Do not hit him twice.']],
      strategic: [['{LEAD}', 'Hear us out.{p} Then decide.'], ['{PARTNER}', 'There\u2019s a deal on that clay, if he wants it.']],
      balanced: [['{LEAD}', '{slow}Come on. Lean on me.{/slow} You don\u2019t have to stand alone.'], ['{PARTNER}', '{quiet}Good. He should not have to get up by himself.{/quiet}']] } };

  /* ---------- helpers ---------- */
  function E() { return c2S().e; }
  function nailsRun() { try { return E().run_fac === 'arc'; } catch (e) { return false; } }
  function ck() { try { return Math.max(0.25, cinK()); } catch (e) { return 1; } }
  function later(ms, fn) { setTimeout(function () { try { fn(); } catch (e) { ev('world:c2bond:err:' + (e && e.message)); } }, Math.round(ms * ck())); }
  var GS = null; /* the live staging: { lie, g, x, y, fx: [elements] } */
  function fxEl(el) { if (GS) GS.fx.push(el); return el; }
  function glow(x, y, col, w, ms) { var d = document.createElement('i'); d.style.cssText = 'position:absolute;left:0;top:0;width:' + w + 'px;height:' + w + 'px;margin:' + (-w / 2) + 'px 0 0 ' + (-w / 2) + 'px;border-radius:50%;pointer-events:none;z-index:9000;background:radial-gradient(circle,' + col + ' 0%,rgba(255,150,60,.0) 70%);opacity:0;transform:translate3d(' + x + 'px,' + y + 'px,0)';
    layer.appendChild(d); try { d.animate([{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1 }, { opacity: 0, scale: 1.25 }], { duration: ms || 1400, easing: 'ease-out' }).onfinish = function () { d.remove(); }; } catch (e) { setTimeout(function () { d.remove(); }, ms || 1400); } return d; }
  function paper(x, y, rot, kind) { var d = document.createElement('i');
    d.style.cssText = 'position:absolute;left:0;top:0;width:' + (kind ? 30 : 24) + 'px;height:' + (kind ? 20 : 30) + 'px;pointer-events:none;z-index:' + (100 + Math.round(y)) + ';background:#efe6cf;border:2px solid #2a211c;border-radius:2px;box-shadow:0 2px 0 rgba(0,0,0,.35);transform:translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rot + 'deg);opacity:0;transition:opacity .35s';
    d.innerHTML = kind ? '<b style="position:absolute;left:3px;top:4px;right:3px;font:900 5px/1 system-ui,sans-serif;color:#b3261e;border:1px solid #b3261e;padding:1px 0;text-align:center;letter-spacing:.04em">CONDEMNED</b><s style="position:absolute;left:4px;right:4px;bottom:4px;height:2px;background:#8a7f66;box-shadow:0 -4px 0 #8a7f66"></s>' : '<s style="position:absolute;left:3px;right:3px;top:5px;height:2px;background:#8a7f66;box-shadow:0 5px 0 #8a7f66,0 10px 0 #8a7f66,0 15px 0 #8a7f66"></s><b style="position:absolute;right:3px;bottom:3px;width:7px;height:7px;border-radius:50%;background:#b3261e"></b>';
    layer.appendChild(d); requestAnimationFrame(function () { d.style.opacity = '1'; }); return fxEl(d); }
  function fadeOut(el, ms) { if (!el) return; try { el.style.transition = 'opacity ' + (ms || 600) + 'ms'; el.style.opacity = '0'; } catch (e) {} setTimeout(function () { try { el.remove(); } catch (e2) {} }, (ms || 600) + 60); }
  function gKneel(g, row) { if (g) { celLoop(g, 'mb2_sento_kn', row || 0, { ms: 360, frames: [0, 1, 2, 3, 2, 1] }); } }
  function gStand(g, fa) { if (g) { celLoopOff(g); waddle(g, 0, fa == null ? Math.PI / 2 : fa); place(g, 0); } }
  function mkG(x, y) { var g = c2Npc('mb2_sento', x, y, Math.PI / 2); g.el.dataset.npc = 'mb2_sento'; GS.g = g; if (W.c2n) W.c2n.godaS = g; return g; }
  function seal() { var L = C2LM.sento; return L && L.sealAt ? L.sealAt : [880, 300]; }
  function halfway() { var s = seal(), fx = GS.x + (s[0] - GS.x) * 0.5, fy = GS.y + (s[1] - GS.y) * 0.5; var P = c2Ok(fx, fy, GS.x, GS.y); return P; }
  root.FFF_CH2BOND.gs = function () { return GS; };

  /* the lying sprite is held through the scene (c2LmBack calls this) */
  c2LieHold = function (k, le, bx, by) { if (k !== 'sento' || !nailsRun()) return false; GS = { lie: le, g: null, x: bx, y: by, fx: [], fate: null }; le.classList.remove('fade'); le.dataset.npc = 'mb2_sento'; return true; };

  /* ---------- the stagings ---------- */
  function godaRise(next) { if (!GS || !GS.lie) { next(); return; }
    later(350, function () { try { GS.lie.lieFr(1); } catch (e) {} });
    later(1150, function () { var g = mkG(GS.x, GS.y); gKneel(g, 0); try { GS.lie.remove(); } catch (e) {} GS.lie = null; AU.play('place', { gain: 0.5 });
      later(1300, function () { /* up on the bad knee, then the slow, limping walk for the medallion */
        gStand(g, -Math.PI / 4); var P = halfway(); c2Walk(g, P[0], P[1], 44 / ck(), function () { gKneel(g, 2); later(500, next); }); }); }); }
  function ryoTo(dx, dy, sp, done) { var r = actorSp('ryo'), g = GS.g || { x: GS.x, y: GS.y }; var P = c2Ok(g.x + dx, g.y + dy, r.x, r.y); c2Walk(r, P[0], P[1], sp / ck(), function () { c2Face(r, g.x, g.y); if (done) done(); }); }
  function aoiTo(dx, dy, sp, done) { var a = actorSp('aoi'), g = GS.g || { x: GS.x, y: GS.y }; if (!a) { if (done) done(); return; } var P = c2Ok(g.x + dx, g.y + dy, a.x, a.y); c2Walk(a, P[0], P[1], sp / ck(), function () { c2Face(a, g.x, g.y); if (done) done(); }); }
  /* Fierce: one right hook, then he is caught on the way down */
  function stageKO(next) { var r = actorSp('ryo'), g = GS.g;
    aoiTo(70, 42, 150, null);
    ryoTo(-62, 10, 240, function () { rdyOn(r, 2); later(260, function () { rdyOff(r);
      c2Walk(r, r.x + 40, r.y, 520 / ck(), function () { AU.play('fist', { gain: 1 }); setTimeout(function () { AU.play('hit', { gain: 0.8 }); }, 80); try { wSparks(); wShake(); } catch (e) {}
        glow(g.x, g.y - 90, 'rgba(255,240,200,.95)', 170, 520); var le = lieEl('mb2_sento', g.x, g.y, C2K.mb2_sento); if (le) { le.classList.add('c2lie'); le.dataset.npc = 'mb2_sento'; layer.appendChild(le); W.ints.push({ el: le }); GS.lie = le; le.lieFr(0); }
        try { g.el.remove(); } catch (e2) {} GS.g = null; ev('world:c2:goda:ko'); later(700, next); }); }); }); }
  /* Strategic: the two letters go down on the clay between them */
  function stageDeal(next) { var g = GS.g, a = actorSp('aoi');
    aoiTo(-70, 34, 130, function () { AU.play('place', { gain: 0.6 }); paper(g.x - 46, g.y + 10, -8, 1); later(260, function () { paper(g.x - 22, g.y + 22, 6, 0); AU.play('place', { gain: 0.5 }); }); });
    ryoTo(64, 30, 130, function () { later(900, next); }); }
  function stageDealWalk(next) { var g = GS.g, s = seal(), P = c2Ok(s[0] - 40, s[1] + 40, g.x, g.y); gStand(g, -Math.PI / 4);
    c2Walk(g, P[0], P[1], 56 / ck(), function () { c2Face(g, s[0], s[1]); try { bubbleOn(g, '\u2026'); } catch (e) {} glow(s[0], C2LM.sento.seal ? C2LM.sento.seal[1] + 30 : s[1], 'rgba(255,190,90,.9)', 150, 1300); glow(g.x, g.y - 74, 'rgba(255,210,140,.9)', 80, 1100); AU.play('pl_heal', { gain: 0.5 }); later(1200, next); }); }
  /* Compassionate: a hand, a shoulder, and the walk to the boiler */
  function stageHelp(next) { var g = GS.g; ryoTo(-46, 8, 110, function () { try { bubbleOn(actorSp('ryo'), '\u2026'); } catch (e) {} later(900, function () { gStand(g, 0); later(450, next); }); }); aoiTo(60, 40, 130, null); }
  function stageHelpWalk(next) { var g = GS.g, r = actorSp('ryo'), a = actorSp('aoi'), s = seal(), P = c2Ok(s[0] - 50, s[1] + 46, g.x, g.y); gStand(g, 0);
    var done = 0, one = function () { if (++done < 2) return; c2Face(g, s[0], s[1]); c2Face(r, s[0], s[1]); later(500, next); };
    c2Walk(g, P[0], P[1], 50 / ck(), one); c2Walk(r, P[0] - 34, P[1] + 8, 50 / ck(), one);
    if (a) c2Walk(a, P[0] - 72, P[1] + 30, 62 / ck(), null); }
  function stageHelpPalm(next) { var s = seal(), gy = C2LM.sento.seal ? C2LM.sento.seal[1] + 30 : s[1], g = GS.g; glow(s[0] - 14, gy, 'rgba(255,170,80,.95)', 170, 1700); if (g) glow(g.x - 18, g.y - 74, 'rgba(255,200,120,.95)', 90, 1500); AU.play('fire_whoosh', { gain: 0.35 }); later(260, function () { AU.play('pl_heal', { gain: 0.6 }); }); later(1500, next); }

  /* ---------- the rows ---------- */
  /* Fierce: Sato and Tome-baa enter from the boiler-corridor door, lift G\u014dda, and walk him back out (up toward the stairs). Camera stays held; they leave the frame. */
  var CARRYC = { w: 520, h: 300, cw: 536, ch: 316, g: 8, base: 288, frames: 4, src: 'world/mb2_sentoY_carry.webp' };
  function carrySc() { return SPH / 272; }
  function carryStop() { if (!GS) return; if (GS.carryT) { clearInterval(GS.carryT); GS.carryT = 0; } if (GS.carryRaf) { cancelAnimationFrame(GS.carryRaf); GS.carryRaf = 0; } GS.carryGo = 0; }
  function carryFr(f, left) { var e = GS && GS.carry, C = CARRYC, sc = carrySc(); if (!e) return;
    var r = left ? 1 : 0; e.style.backgroundPosition = dpx(-(f * C.cw + C.g) * sc) + 'px ' + dpx(-(r * C.ch + C.g) * sc) + 'px'; e.dataset.cfr = f; }
  function carryPlace(x, y) { var e = GS && GS.carry, C = CARRYC, sc = carrySc(); if (!e) return;
    GS.cx = x; GS.cy = y; e.style.transform = 'translate3d(' + (x - C.w * sc / 2).toFixed(1) + 'px,' + (y - C.base * sc).toFixed(1) + 'px,0)'; e.style.zIndex = 100 + Math.round(y); }
  function mkCarry(x, y) { var C = CARRYC, sc = carrySc(), e = document.createElement('div');
    e.className = 'wsp'; e.dataset.npc = 'mb2_sento_carry';
    e.style.width = (C.w * sc).toFixed(1) + 'px'; e.style.height = (C.h * sc).toFixed(1) + 'px';
    e.style.backgroundImage = 'url(' + C.src + ((root.FFF_BUILD) ? '?v=' + root.FFF_BUILD : '') + ')';
    e.style.backgroundSize = (4 * C.cw * sc).toFixed(1) + 'px ' + (2 * C.ch * sc).toFixed(1) + 'px';
    e.style.backgroundRepeat = 'no-repeat'; e.style.pointerEvents = 'none';
    var host = (GS.lie && GS.lie.parentNode) || layer; host.appendChild(e);
    GS.carry = e; if (GS.fx) GS.fx.push(e); carryFr(0, 0); carryPlace(x, y); return e; }
  function hideCarrier(s) { if (s && s.el) { try { if (s.walker) animWalk(s, 0); else waddle(s, 0, s.fa); } catch (eH) {} fadeOut(s.el, 180); } }
  function liftToCarry() { if (!GS) return; var x = GS.x, y = GS.y + 8;
    hideCarrier(GS.sato); hideCarrier(GS.tome);
    if (GS.lie) { fadeOut(GS.lie, 160); GS.lie = null; }
    mkCarry(x, y); ev('world:c2:goda:carry:lift'); }
  function carryBob() { if (!GS || !GS.carry) return; carryStop();
    var t0 = performance.now(), x = GS.cx, y = GS.cy;
    (function tick() { if (!GS || !GS.carry || GS.carryGo) return;
      carryPlace(x, y + Math.sin((performance.now() - t0) / 380) * 1.4); GS.carryRaf = requestAnimationFrame(tick); })(); }
  /* 60 fps: the group walks as one, frame from distance, no camera follow */
  function carryWalk(tx, ty, sp, done) { if (!GS || !GS.carry) { if (done) done(); return; }
    carryStop(); GS.carryGo = 1; var last = performance.now(), t0 = last, x0 = GS.cx, y0 = GS.cy, dist0 = 0;
    var lim = 1000 * (Math.hypot(tx - x0, ty - y0) / Math.max(20, sp)) + 2500;
    /* same stepper as c2Walk: always read performance.now() (not the rAF timestamp), so virtual-time clips stay smooth */
    (function step() { if (!GS || !GS.carry) { if (done) done(); return; }
      var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      var dx = tx - GS.cx, dy = ty - GS.cy, d = Math.hypot(dx, dy), mv = Math.min(d, sp * dt);
      if (d < 1.5 || now - t0 > lim) { carryPlace(tx, ty); carryFr((GS.carry.dataset.cfr | 0), tx < x0); if (done) done(); return; }
      carryPlace(GS.cx + dx / d * mv, GS.cy + dy / d * mv);
      dist0 += mv; carryFr(Math.floor(dist0 / 12) % 4, tx < x0);
      GS.carryRaf = requestAnimationFrame(step); })(); }
  function stageCarryIn(next) { if (!GS) { next(); return; }
    var doorX = 780, doorY = 500, x = GS.x, y = GS.y;
    try { if (root.FFF_SCAM) FFF_SCAM.st.keep = true; } catch (eK) {}
    var sato = c2Npc('nq_bandai', doorX, doorY - 14, Math.PI), tome = c2Npc('nq_tome', doorX + 24, doorY + 20, Math.PI);
    GS.sato = sato; GS.tome = tome; if (sato && sato.el) { sato.el.dataset.npc = 'nq_bandai'; GS.fx.push(sato.el); }
    if (tome && tome.el) { tome.el.dataset.npc = 'nq_tome'; GS.fx.push(tome.el); }
    ev('world:c2:goda:carry:in');
    c2WalkAll([[sato, x - 36, y + 8, 70 / ck()], [tome, x + 40, y + 16, 70 / ck()]], function () {
      c2Face(sato, x, y); c2Face(tome, x, y); later(280, function () { liftToCarry(); later(200, function () { carryBob(); next(); }); }); }); }
  function stageCarryOut(next) { if (!GS || !GS.carry) { fadeLie(next); return; }
    try { if (root.FFF_SCAM) FFF_SCAM.st.keep = true; } catch (eK) {}
    ev('world:c2:goda:carry:out');
    carryWalk(820, 500, 62 / ck(), function () { fadeOut(GS.carry, 500); GS.carry = null; fadeLie(function () { GS.sato = GS.tome = null; next(); }); }); }

  var VQ = { fierce: [['aoi', 'East. Wagashi row. The Riders.'], ['ryo', '{shout}Masa, then.{/shout}', { hype: 1 }]], strategic: [['aoi', 'Wagashi row first. The club can wait.'], ['ryo', 'We take the street. Then Masa.']], balanced: [['aoi', 'Wagashi row. East of here.'], ['ryo', 'We\u2019ll see them. The club can wait.']] };
  function CF(z, o) { return Object.assign({ cam: 'frame', at: 'mb2_sento', at2: 'ryo', z: z || 1.7, f: 0.3, ms: 1500 }, o || {}); }
  function F(fn) { return ['@fn', function (next) { try { if (root.FFF_SCAM) FFF_SCAM.st.keep = true; } catch (eK) {} /* no dialogue box during a staged beat: the camera frame holds (no watchdog zoom-out) */ fn(next); }]; }
  function fadeLie(next) { if (GS && GS.lie) { fadeOut(GS.lie, 1100); GS.lie = null; } later(1100, next); }
  /* the answer's rows are appended to the @bond L2 so they play in the same dock before the medallion pry */
  function seqFor(ans, P) {
    var vq = VQ[P] || VQ.balanced;
    if (ans === 'fierce') return [F(stageKO), ['ryo', '{quiet}Gently enough.{/quiet}', CF(1.7)], ['aoi', '\u2026He\u2019s breathing. Out cold, but breathing.'], F(stageCarryIn), ['', '<p class="dim">Old Sato and Tome-baa carry him up the stairs. He doesn\u2019t open his eyes.</p>'], F(stageCarryOut), ['', '<p class="dim">A pickup slip is pinned under the boiler lamp. One name in pencil: <b>TETSU</b>. Club Kitsune, back office.</p>'], ['aoi', 'Tetsu sits in Jin\u2019s club.{p} {quiet}We can\u2019t touch Jin\u2019s ground yet.{/quiet}'], ['ryo', 'Then we don\u2019t.']].concat(vq);
    if (ans === 'strategic') return [F(stageDeal), ['aoi', 'Condemned by March. The parts never came. They don\u2019t want your fire lit. They want your basement.', CF(1.7)], ['ryo', '{brisk}You give us the crates, the route, the nights. We give the city a boiler with no parts.{/brisk}'], ['mb2_sento', '\u2026{p=500}{slow}A deal.{/slow} Nobody\u2019s offered me one that wasn\u2019t a loan.'], F(stageDealWalk), ['mb2_sento', 'Tetsu sits in Jin\u2019s club. You can\u2019t walk Jin\u2019s ground yet.{p} The crates used to run east. Masa\u2019s Riders. Wagashi row.', CF(1.7, { at2: null })]].concat(vq);
    return [F(stageHelp), ['mb2_sento', '\u2026{p=600}An \u014dzeki doesn\u2019t take a hand.', CF(1.7)], ['ryo', 'Then take it as a favor to me.'], ['aoi', '{quiet}Tome-baa! Towels. Hot water.{/quiet}'], F(stageHelpWalk), ['ryo', 'The fire\u2019s lit. It\u2019s been lit all along. The medallion\u2019s only chalk.', CF(1.7)], ['ryo', 'Break it {slow}with{/slow} me.'], F(stageHelpPalm), ['aoi', 'The alley can pay for the parts. {quiet}It\u2019s been paying for the water for thirty years.{/quiet}'], ['mb2_sento', 'Tetsu sits in Jin\u2019s club.{p} {slow}Leave that ground alone for now.{/slow} East. Wagashi row. Masa and the Riders.{p} {slow}Tome-baa will tell you the rest.{/slow}']].concat(vq); }
  function pathNow() { try { return STORY.bond(SAVE).path || 'balanced'; } catch (e) { return 'balanced'; } }
  /* Post-pick staging (carry on Fierce, Tetsu rumor, east-to-Masa pointer) is appended to bondAsk's L2.
   * A trailing @fn that splices into `rows` is invisible to scene(): a later wrapper copies `pre` via .map(),
   * so the engine treated the @fn as last and jumped to the medallion pry. L2 plays in the same dialogue dock before c2LmSeal. */
  function afterPick(L2) { var ans = ((STORY.bond(SAVE) || {}).picks || {}).c2_goda || pathNow(), e = E(); if (GS) GS.fate = ans; ev('world:c2:goda:' + ans);
    e.godaFate = ans === 'fierce' ? 'ko' : ans === 'strategic' ? 'deal' : 'help'; if (ans === 'strategic') e.ckTip = 1; try { save(); } catch (x) {}
    return (L2 || []).concat(seqFor(ans, pathNow())); }
  function godaRows() { var e = E(); e.ckNamed = 1; e.nq = e.nq && typeof e.nq === 'object' ? e.nq : {}; e.nq.named = 1; try { save(); } catch (x) {}
    return [['mb2_sento', '\u2026{p=600}{slow}Thirty years since anyone put me on the clay.{/slow}', { cam: 'bars+push', at: 'mb2_sento', z: 1.7, f: 0.3, ms: 2600 }], F(godaRise),
      ['mb2_sento', '\u2026Not the medallion.{p} {slow}It keeps the fire lit.{/slow}', CF(1.7)], ['aoi', 'He\u2019s going to throw himself on it.']]; } /* GGD-391 M2: the dead @bond c2_goda row is gone; the bond moment c2_goda (BM_GODA) plays after the boss-out lines */

  /* ---------- wiring ---------- */
  var bo1 = c2BossOut; c2BossOut = function (k) { if (k === 'sento' && nailsRun() && GS && GS.lie) return godaRows(); return bo1.apply(this, arguments); };
  var ba1 = bondAsk; bondAsk = function (id, cb) { if (id === 'c2lm_sento' && nailsRun()) { ev('world:c2:goda:skipold'); cb([]); return; } if (id === 'c2_goda' && !window.__bmGodaMid) return ba1.call(this, id, function (L2) { cb(afterPick(L2)); }); return ba1.apply(this, arguments); }; /* the Punk run asks c2_goda after the fight instead; post-pick rows ride on L2 so they play before the medallion pry */
  var sl1 = c2LmSeal; c2LmSeal = function (k) { if (GS) { var g = GS; if (g.carryT) clearInterval(g.carryT); if (g.carryRaf) cancelAnimationFrame(g.carryRaf); GS = null; fadeOut(g.lie, 700); fadeOut(g.g && g.g.el, 700); g.fx.forEach(function (d) { fadeOut(d, 500); }); if (W.c2n && W.c2n.godaS === g.g) W.c2n.godaS = null; } return sl1.apply(this, arguments); };
  /* G\u014dda stands at the bath counter after the Compassionate answer; the free-soak flag resets on each visit */
  var cp1 = c2Pop; c2Pop = function () { var r = cp1.apply(this, arguments); try { if (nailsRun() && c2Room() === 'sento') { W.godaSoak = 0; var e = E();
    if (e.godaFate === 'help' && e.seal_sento && W.c2n && !W.c2n.godaC) { var g = c2Npc('mb2_sento', 650, 925, Math.PI / 2); g.el.dataset.npc = 'mb2_sento'; W.c2n.godaC = g; } } } catch (e2) { ev('world:c2bond:err:pop:' + (e2 && e2.message)); } return r; };
})(window);
/* CH2BOND_END */
/* ==== CH2XP v1 BEGIN (block B: bond values, Kagero's bond, chain XP, held-street callers, garrison refill trigger) ==== */
(function (root) {
  if (!STORY || !STORY.BOND || !STORY.BOND.PAY) return; var PAY = STORY.BOND.PAY;
  function P(b) { return { best: b, mid: Math.round(b / 2), clash: Math.round(b / 5) }; }
  PAY.c2nq_door = P(14); PAY.c2_masa_after = P(100); PAY.c2_cheap = PAY.c2_masa_after; PAY.c2_goda = P(100); PAY.c2_jin_after = P(105); /* GGD-362 (Erik, Dec 13 2026): moments 100/100/105/110/110/115/250, door 14 */
  PAY.c2_ledger = P(110); PAY.c2_offer = P(110); PAY.c2_eve = P(115); PAY.c2_kagero = P(250);
  ['arcade', 'game', 'sento', 'depot'].forEach(function (k) { PAY['c2lm_' + k] = P(6); }); /* GGD-362: Ch2 landmark calls 20 -> 6 */
  if (root.FFF_CH2BOND && root.FFF_CH2BOND.ids && root.FFF_CH2BOND.ids.indexOf('c2_kagero') < 0) root.FFF_CH2BOND.ids.push('c2_kagero');
  if (typeof BOND_Q === 'object') {
    BOND_Q.c2_kagero = { q: '<b>Aoi asks</b><p>He\u2019s ash. His medallion is in two halves at your feet, the crack is a hairline, and the Tower is still full of his books. What do we do before we leave?</p>',
      o: { fierce: ['Burn the ledgers and the stands. Leave nothing to climb', 'Fierce'], strategic: ['Take the ledgers and both halves to Genji. Every name is a lead', 'Strategic'], balanced: ['Find the names in the ledgers and reach them first', 'Compassionate'] } };
    BOND_MID.c2_kagero = 'strategic';
    BOND_TXT.c2_kagero = { _mx: 1, _noReact: 1,
      fierce: {
        fierce: [['{LEAD}', '{shout}Burn it. The books, the stands, the trade counter.{/shout}', { hype: 1 }], ['{PARTNER}', 'Every name in them is a person he used.'], ['{LEAD}', 'Then they get their names back when the paper\u2019s gone.'], ['{PARTNER}', 'Fine. I keep the slip. That one points somewhere.']],
        strategic: [['{LEAD}', 'No fire. The books go to Genji, and the halves with them.'], ['{PARTNER}', 'You want to read first and burn after.'], ['{LEAD}', 'I want to know who else is climbing before I swing.'], ['{PARTNER}', 'Then you carry the ledgers. I take the slip.']],
        balanced: [['{LEAD}', 'Leave the fire. Find the people in the books.'], ['{PARTNER}', 'Names, not a bonfire. That\u2019s not like you.'], ['{LEAD}', 'I\u2019m still angry. I just want them to hear it\u2019s over from us.'], ['{PARTNER}', 'Then I read, you knock.']] },
      strategic: {
        fierce: [['{LEAD}', 'Burn the lot. We have the slip. That\u2019s the page that matters.'], ['{PARTNER}', 'You\u2019d torch a hundred leads for one.'], ['{LEAD}', 'I\u2019d torch the stands so nobody climbs back up.'], ['{PARTNER}', 'Then I grab Tsuge\u2019s receipt book first. Quickly.']],
        strategic: [['{LEAD}', '{brisk}Everything goes to Genji. Ledgers, halves, the stand log.{/brisk}'], ['{PARTNER}', 'The master book, the chart, the Meeting Room letter.'], ['{LEAD}', 'Thirty-six, forty, Hakuen. It\u2019s one line if we read it right.'], ['{PARTNER}', 'Then we carry it, and I read on the way down.']],
        balanced: [['{LEAD}', 'Names first. The ledgers go to Genji once we\u2019ve warned them.'], ['{PARTNER}', 'Every name is a lead. That\u2019s both plans.'], ['{LEAD}', 'One day late for the books. Not for the people.'], ['{PARTNER}', 'I\u2019ll copy the list. You make the first call.']] },
      balanced: {
        fierce: [['{LEAD}', 'I\u2019m sorry. The books burn.'], ['{PARTNER}', '{quiet}You don\u2019t have to apologise to paper.{/quiet}'], ['{LEAD}', 'It was never the paper. It\u2019s what they did with it.'], ['{PARTNER}', 'Then burn it, and stand by me while it goes.']],
        strategic: [['{LEAD}', 'Take them to Genji. He\u2019ll know what\u2019s in them.'], ['{PARTNER}', 'And the people in them?'], ['{LEAD}', 'He\u2019ll tell us who to reach first.'], ['{PARTNER}', 'Fine. We carry it down together.']],
        balanced: [['{LEAD}', '{slow}Names first. Every one of them.{/slow}'], ['{PARTNER}', 'The people he squeezed to fill four medallions.'], ['{LEAD}', 'And the ones who never found out why they were tired.'], ['{PARTNER}', 'Then we start tonight. I\u2019ll bring the list. You bring the lantern.']] } };
    if (typeof BCALL_NAME === 'object') BCALL_NAME.c2_kagero = 'Kager\u014d\u2019s roof';
    if (typeof BANTER === 'object') BANTER.c2_kagero = {
      fierce: [['aoi', 'You\u2019re allowed to be glad it\u2019s over.'], ['ryo', 'I\u2019m glad it\u2019s over. I\u2019m not glad about the roof.'], ['aoi', 'Neither am I. Come on.']],
      strategic: [['aoi', 'Tower floor plan, ledger index, rank slip. That\u2019s our whole next chapter in one bag.'], ['ryo', 'You say that like it\u2019s a present.'], ['aoi', 'It is. A heavy one.']],
      balanced: [['ryo', 'Eleven names on the first page.'], ['aoi', 'Eleven doors. We\u2019ll knock on every one.'], ['ryo', 'Quietly.'], ['aoi', 'Obviously.']] };
  }
  /* Kagero's bond: right after the roof win, before the Ch2 ending (c2Final). Aoi pockets the rank slip whatever the answer (the ending's own beat). */
  if (typeof c2Final === 'function') { var fin0 = c2Final; c2Final = function () { var self = this, a = arguments, B = STORY.bond(SAVE) || {};
    var go = function () { W.dlg = false; return fin0.apply(self, a); };
    if (!xp2Ch2() || (c2S().e || {}).ch2done || !B.path || (B.picks || {}).c2_kagero || typeof bondAsk !== 'function' || !BOND_Q.c2_kagero) return go();
    W.dlg = true; ev('world:xp3:kagero:ask'); try { bondAsk('c2_kagero', function (L2) { if (L2 && L2.length) scene(null, L2, go); else go(); }); } catch (eK) { ev('world:xp3:kagero:err:' + (eK && eK.message)); go(); } }; }
  /* chain XP: each faction step pays XP3.CHAIN on completion (reason sqh: Grinder halves it) */
  if (typeof c2FacComplete === 'function') { XP3.fc0 = c2FacComplete; c2FacComplete = function (id) { var s0 = (c2Sq(id) || {}).st, r = XP3.fc0.apply(this, arguments); /* XP3.fc0: the wrapped completion (tests can stand in for it) */
    try { if (xp2Ch2() && s0 !== 9 && (c2Sq(id) || {}).st === 9 && STORY.bondGain && STORY.bond(SAVE).path) { var g = STORY.bondGain(SAVE, XP3.CHAIN, 'sqh'); save(); ev('world:xp3:chain:' + id + ':' + (g ? g.n : 0)); if (g && typeof toast === 'function') toast('+' + g.n + ' XP' + (g.up ? ' \u00b7 Lv up!' : '')); } } catch (eC) {}
    return r; }; }
  /* held-street callers: once a gang stands down, its street patrol is replaced by a caller pair (generic: no stealth rules, any route) that
   * respawns like a street crew (3 min, 2 min Grinder) and pays as a repeat. XP3.CALLER = the caller ids. */
  XP3.CALLER = ['c2_punk', 'c2_punk'];
  /* one walk loop per gang's home street (the v2 street-patrol loops, open road): a held street gets its callers here. Any gang, no stealth rules. */
  XP3.CALL_AT = { bat: { route: [[260, 1720], [1100, 1720], [1100, 1880], [260, 1880]], tr: 40, z: 'Chūō-dōri (west)' }, arc: { route: [[1765, 2810], [1840, 2810], [1840, 2950], [1765, 2950]], tr: 30, z: 'West side street (south)' },
    dep: { route: [[3540, 3060], [3680, 3060], [3680, 3240], [3540, 3240]], tr: 30, z: 'East side street (garage)' }, neo: { route: [[4250, 1720], [4800, 1720], [4800, 1880], [4250, 1880]], tr: 40, z: 'Chūō-dōri (Joyride end)' } };
  function c2xpCallers() { var add = []; if (!xp2Ch2() || typeof C2CREW === 'undefined' || typeof c2v2Down !== 'function') return add;
    Object.keys(XP3.CALL_AT).forEach(function (fac) { var A = XP3.CALL_AT[fac], k = 'cx_' + fac; if (!c2v2Down(fac) || C2CREW.some(function (o) { return o.k === k; })) return;
      var cx = { k: k, ids: XP3.CALLER.slice(0, 2), route: A.route.map(function (p) { return p.slice(); }), at: A.route[0].slice(), tr: A.tr, z: A.z, n: 'the held-street callers', c2caller: 1, c2held: fac };
      C2CREW.push(cx); C2V2.KIND[k] = 'street'; add.push(k); ev('world:xp3:caller:' + k); }); return add; }
  root.FFF_C2XP.callers = c2xpCallers;
  if (typeof c2Crews === 'function') { var cr0 = c2Crews; c2Crews = function () { try { c2xpCallers(); } catch (eX) { ev('world:xp3:caller:err:' + (eX && eX.message)); } return cr0.apply(this, arguments); }; }
  /* garrison refill trigger: back in the town from a Ch2 base whose arc boss has fallen -> its won men come back next visit */
  if (typeof c2Pop === 'function') { var cp0 = c2Pop; c2Pop = function () { try { if (xp2Ch2()) { var k = c2Room(), I = W.inside; if (k === 'town' && W.c2xpBase) { c2xpRefill(W.c2xpBase); W.c2xpBase = null; } else if (I && k && k !== 'town') W.c2xpBase = String(I.id).split(/[_:]/)[0]; } } catch (eR) {} return cp0.apply(this, arguments); }; }
})(window);
/* ==== CH2XP v1 END (block B) ==== */

