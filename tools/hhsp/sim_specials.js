/* v6568-hhsp: headless Shonen Showdown handheld sim. Compares one s2arc_fight.js build per run.
 * node tools/hhsp/sim_specials.js <fight.js> [n] [seed]  -> JSON per challenger:
 *   pl  = scripted player (Kaze Tenma 1 star, "smart" bot from tools/s2/test_shonen_sim.js) match win rate vs the challenger CPU
 *   mash = button-masher player (walks in, taps ATTACK, fires SUPER when full) match win rate
 *   cc  = CPU-vs-CPU: challenger fighter at its level vs each other fighter at the same level, challenger win rate
 *   ttk = mean seconds per round (scripted player matches), sup = supers fired per match (both sides), hitP = super hit rate
 * v6568-hhsp: MODE=matrix STARS=1,3,5,10 -> every pair of fighters, both CPU at the same star level (boost + star perks + AI level), sides alternated:
 *   { "<st>": { "a>b": a's match win % } }. Stars past 5 use the v6568-hhch2 half-step boost. C.hh.pst / est carry the star level (perks). */
global.window = global; global.performance = { now: () => 0 };
global.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) };
const fs = require('fs'), path = require('path');
const FJ = path.resolve(process.argv[2]), N = +process.argv[3] || 300; let seed = +process.argv[4] || 12345;
function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; } Math.random = rnd;
const R = path.resolve(__dirname, '../..');
eval(fs.readFileSync(R + '/tools/s2/s2arc_cab.js', 'utf8')); let SRC = fs.readFileSync(FJ, 'utf8'); if (process.env.SRC) for (const [x, y] of JSON.parse(process.env.SRC[0] === '@' ? fs.readFileSync(process.env.SRC.slice(1), 'utf8') : process.env.SRC)) { if (SRC.indexOf(x) < 0) throw new Error('SRC miss: ' + x); SRC = SRC.split(x).join(y); } eval(SRC); /* SRC = [[find, replace], ...] experiments */
const A = window.FFF_S2ARC, K = A.K; if (process.env.SUDM && A.SUDM) { const o = JSON.parse(process.env.SUDM); ['gain', 'blk', 'blv', 'pl'].forEach(q => { if (o[q] != null) { A.SU_GAIN[q === 'gain' ? 'k' : q] = o[q]; delete o[q]; } }); Object.assign(A.SUDM, o); } K.tone = () => {}; if (process.env.STY) { const o = JSON.parse(process.env.STY); for (const k in o) Object.assign(A.FIGHT_CAST[k].sty, o[k]); } if (process.env.AIG && A.AIG) Object.assign(A.AIG, JSON.parse(process.env.AIG)); K.drum = () => {}; if (process.env.MU && A.MU) { const o = JSON.parse(process.env.MU); for (const st in o) A.MU[st] = o[st]; }
const CHL = { sota: ['aoi', 1], rin: ['masa', 1.25], kaito: ['nails', 1.5], haru: ['goda', 1.75], yuto: ['ryo', 2], glitch: ['jin', 2, 'e'] };
const FIG = ['ryo', 'aoi', 'goda', 'nails', 'masa', 'jin'];
function boost(st) { const k = Math.max(0, st - 1), a = Math.min(k, 4), b = Math.max(0, k - 4); return { k: 1 + 0.06 * a + 0.03 * b, h: 1 + 0.06 * a + 0.03 * b, s: 1 + 0.04 * a + 0.02 * b }; } /* = v6568-hhch2 hhBoost (identical to live up to 5) */
function match(me, foe, st, dbl, mode, meSt) {
  const mb = boost(meSt || 1), eb = boost(st); let sup = 0, supHit = 0, rounds = 0, tsum = 0, t = 0;
  const C = Object.create(A.CABS.fighter); C.hh = { me, foe, pst: meSt || 1, est: st, lv: Math.max(0, (st - 1) * 1.6), pk: mb.k, ph: mb.h, ps: mb.s, ek: eb.k, eh: eb.h, es: eb.s, dbl: dbl || '', title: 'SIM', on() {} };
  const G = A.GAMES.fighter(K, C); G.in = {}; G.start(); let sp = 0, lastSt = {};
  for (let f = 0; f < 60 * 60 * 8; f++) {
    const [P, E] = G._pe(); const W = G.in; W.l = W.r = false;
    if (mode === 'cc' && !P.ai) { P.ai = true; P.want = {}; P.aiT = 0; }
    [P, E].forEach((F, i) => { const k = F.st === 'atk' && F.mv && F.mv.k === 'su' && F.stT < 0.02; if (k && !lastSt[i]) { sup++; F._simSu = 1; } lastSt[i] = k; });
    if (G.phase() === 'fight' && mode === 'mash') { const dist = Math.abs(E.x - P.x), fw = P.face > 0 ? 'r' : 'l'; if (dist > 60) W[fw] = true; if (rnd() < 0.2) G.press('a'); if (P.meter >= 100 && rnd() < 0.05) G.press('sp'); }
    if (G.phase() === 'fight' && mode === 'pl') {
      const dist = Math.abs(E.x - P.x), fw = P.face > 0 ? 'r' : 'l', bk = P.face > 0 ? 'l' : 'r';
      if (sp > 0) { sp--; if (sp === 0) G.release('sp'); }
      else {
        const eRec = E.st === 'atk' && E.stT > E.mv.s + E.mv.a;
        if (P.meter >= 100 && dist < 120) { G.press('sp'); }
        else if (dist > 150) { if (rnd() < 0.03) { G.press('sp'); sp = rnd() < 0.4 ? 30 : 2; } else W[fw] = true; }
        else if (dist > 58) { if (rnd() < 0.01) G.swipeUp(fw === 'r' ? 30 : -30); else W[fw] = true; }
        else if (E.st === 'block' && rnd() < 0.5) W[bk] = true;
        else if (eRec || rnd() < 0.14) G.press('a');
      }
    }
    if (G.phase() === 'fight') t += 1 / 60;
    const res = G.step(1 / 60);
    if (G.phase() === 'ko' && t > 0) { rounds++; tsum += t; t = 0; }
    if (res === 'clear' || res === 'win' || res === 'dead') { addSu(G, mode + ':' + foe); return { w: res === 'dead' ? 0 : 1, sup, rounds, tsum }; }
  }
  return { w: 0, sup, rounds, tsum, timeout: 1 };
}
const out = {}, SU = {};
if (process.env.MODE === 'matrix') { const STARS = (process.env.STARS || '1,3,5,10').split(',').map(Number), M = {};
  for (const st of STARS) { M[st] = {}; for (let i = 0; i < FIG.length; i++) for (let j = i + 1; j < FIG.length; j++) { const a = FIG[i], b = FIG[j]; let w = 0;
      for (let n = 0; n < N; n++) { if (n % 2) w += 1 - match(b, a, st, '', 'cc', st).w; else w += match(a, b, st, '', 'cc', st).w; }
      M[st][a + '>' + b] = +(100 * w / N).toFixed(1); } }
  const sum = {}; for (const st in M) { sum[st] = {}; FIG.forEach(f => { let t = 0, c = 0; for (const k in M[st]) { const [a, b] = k.split('>'); if (a === f) { t += M[st][k]; c++; } else if (b === f) { t += 100 - M[st][k]; c++; } } sum[st][f] = +(t / c).toFixed(1); }); }
  console.log(JSON.stringify({ matrix: M, avg: sum })); process.exit(0); }
function addSu(G, tag) { const st = G.suStats; if (!st) return; for (const k in st) { const key = tag + ':' + k; SU[key] = SU[key] || [0, 0, 0]; st[k].forEach((v, i) => SU[key][i] += v); } }
for (const id in CHL) { if (process.env.ONLY && process.env.ONLY.split(',').indexOf(id) < 0) continue; const [f, st, dbl] = CHL[id]; let w = 0, mw = 0, sup = 0, rs = 0, ts = 0, cw = 0, cn = 0;
  for (let i = 0; i < N; i++) { const r = match('ryo', f, st, dbl, 'pl'); w += r.w; sup += r.sup; rs += r.rounds; ts += r.tsum; }
  for (let i = 0; i < N; i++) mw += match('ryo', f, st, dbl, 'mash').w;
  const per = Math.max(1, Math.round(N / 5));
  if (!process.env.NOCC) FIG.filter(x => x !== f).forEach(o => { for (let i = 0; i < per; i++) { const r = match(o, f, st, dbl, 'cc', st); cw += 1 - r.w; cn++; } });
  out[id] = { foe: f, st, pl: +(100 * w / N).toFixed(1), mash: +(100 * mw / N).toFixed(1), cc: +(100 * cw / cn).toFixed(1), ttk: +(ts / Math.max(1, rs)).toFixed(1), sup: +(sup / N).toFixed(2) };
}
console.log(JSON.stringify(out)); if (process.env.SU) console.log(JSON.stringify(SU));
