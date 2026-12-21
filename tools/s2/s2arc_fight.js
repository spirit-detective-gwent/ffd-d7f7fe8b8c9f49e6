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
