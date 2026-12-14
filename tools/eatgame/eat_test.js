/* GGD-90 eat mini-game tuning tests. node tools/eatgame/eat_test.js [index.html]
 * Runs the real EATG logic headless with simulated thumbs (seeded, +-20% wobble per tap) and checks the feel targets. */
const E = require('./load.js')(process.argv[2]);
const I = E._items, N = 100;
let pass = 0, fail = 0;
function ok(c, msg) { if (c) { pass++; console.log('PASS ' + msg); } else { fail++; console.log('FAIL ' + msg); } }
function run(it, mode) { let w = 0, c = 0, b = 0, t = 0; for (let s = 1; s <= N; s++) { const r = E._sim(it, mode, s); if (r.res === 'win') { w++; t += r.t; } else if (r.res === 'close') c++; else b++; } return { w: w / N, c: c / N, b: b / N, t: w ? t / w : 99 }; }
const fmt = r => `win ${Math.round(r.w * 100)}% close ${Math.round(r.c * 100)}% bad ${Math.round(r.b * 100)}% avg win ${r.t.toFixed(1)}s`;

/* GGD-378 quick bites v2 (choke meter, moving sweet spot, one twist per food). Blind thumbs tap the middle button at a rate;
 * 'skill' watches the bar (~50 ms timing error), 'okay' is an average player (~90 ms). */
const bites = Object.keys(I).filter(k => I[k].game === 'bite');
ok(!I.melon, 'the duplicate melon entry is gone (melon bread is melonbread)');
ok(bites.every(k => ['light', 'std', 'heavy'].includes(I[k].tier)), 'every quick bite has a tier (' + bites.length + ' foods)');
const TW = { onigiri: 'wrap', melonbread: 'crack', yakisoba: 'slurp', pudding: 'wobble', lunch: 'order', antoast: 'spread', omurice: 'cut', candy: 'unwrap' };
ok(Object.keys(TW).every(k => I[k].tw === TW[k]), 'each of the 8 foods has its own twist: ' + JSON.stringify(TW));
ok(new Set(Object.values(TW)).size === 8, 'no two foods share a twist');
ok(I.lunch.bn >= I.candy.bn && I.lunch.bsp >= I.candy.bsp && I.lunch.bt >= I.candy.bt, 'hot lunch has the most bites and the fastest cursor, candy bar the fewest and slowest');
for (const it of Object.keys(TW).concat(['yakitori', 'karaage', 'dango', 'edamame', 'sweetroll'])) {
  const m12 = run(it, 12), m6 = run(it, 6), m3 = run(it, 3), sk = run(it, 'skill'), okay = run(it, 'okay'), f = run(it, 'fail');
  ok(m12.w === 0 && m12.b >= 0.98, it + ' mashing 12/s loses: ' + fmt(m12));
  ok(m6.w === 0 && m6.b >= 0.95, it + ' steady 6/s loses: ' + fmt(m6));
  ok(m3.w === 0, it + ' blind 3/s never wins: ' + fmt(m3));
  ok(sk.w >= 0.35 && sk.w <= 0.72, it + ' skilled timing wins about half the time: ' + fmt(sk));
  ok(okay.w <= 0.2 && okay.c >= 0.5, it + ' an average player mostly lands CLOSE: ' + fmt(okay));
  ok(f.b === 1, it + ' 3 taps and stop = BAD: ' + fmt(f));
}
ok(run('lunch', 'skill').w < run('candy', 'skill').w, 'the full-heal hot lunch is harder to win than the candy bar');

/* ramen: same mechanic, lighter numbers. careful thumb: taps at r/s, notices heat >= hi after 0.22s, rests to lo */
function mul(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function noodle(it, r, hi, lo, seed) { const R = mul(seed * 577 + 1); const S = E._newRun(it, 'ryo', seed, null); let rest = false, see = null, nt = 0.3;
  S.script = (S) => { const t = S.pt; if (rest) { if (S.heat <= lo) rest = false; else return; } if (see === null && S.heat >= hi) see = t; if (see !== null && t - see >= 0.22) { rest = true; see = null; return; } if (t >= nt) { E._in(); E._up(); nt = t + (1 / r) * (0.8 + R() * 0.4); } };
  let k = 0; while (S.ph !== 'result' && k++ < 1300) E._step(1 / 60); return { res: S.res, cause: S.cause, t: S.pt }; }
function nrun(it, r, hi, lo) { let w = 0, oh = 0, t = 0; for (let s = 1; s <= N; s++) { const x = noodle(it, r, hi, lo, s); if (x.res === 'win') { w++; t += x.t; } if (x.cause === 'overheat') oh++; } return { w: w / N, oh: oh / N, t: w ? t / w : 99 }; }
ok(I.shoyu.tapP === 0.05 && I.shoyu.tapH === 0.075 && I.shoyu.cool === 0.42, 'shoyu numbers 20 taps / .075 / .42');
ok(I.miso.tapP === 0.048 && I.miso.tapH === 0.08 && I.miso.cool === 0.40, 'miso numbers 21 taps / .08 / .40');
ok(I.tonkotsu.tapP === 0.045 && I.tonkotsu.tapH === 0.08 && I.tonkotsu.cool === 0.40, 'tonkotsu numbers 23 taps / .08 / .40');
for (const it of ['shoyu', 'miso', 'tonkotsu']) {
  for (const [r, hi, lo] of [[5, 0.6, 0.25], [5, 0.75, 0.3], [7, 0.6, 0.25], [7, 0.75, 0.3]]) { const x = nrun(it, r, hi, lo); ok(x.w === 1 && x.t <= 8.5, `${it} careful ${r}/s stop@${hi} rest to ${lo}: win ${x.w * 100}% avg ${x.t.toFixed(1)}s`); }
  const gr = nrun(it, 7, 0.9, 0.3); ok(gr.oh >= 0.8, `${it} greedy 7/s stop@0.9: overheats ${Math.round(gr.oh * 100)}%`);
  const f = E._sim(it, 'fail', 1); ok(f.res === 'bad' && f.cause === 'overheat', `${it} non-stop tapping overheats`);
}
/* GGD-378 phase 2 step A: the reskin groups are split, so no two foods share a twist (or a game mechanic) any more */
const TW2 = { yakitori: 'flip', karaage: 'blow', dango: 'beat', edamame: 'pop' };
ok(Object.keys(TW2).every(k => I[k].tw === TW2[k]), 'yakitori / karaage / dango / edamame each have their own twist: ' + JSON.stringify(TW2));
ok(new Set(Object.keys(TW).map(k => TW[k]).concat(Object.values(TW2))).size === 12, 'twelve bite foods, twelve different twists');
ok(I.fmilk.kind === 'fmilk' && I.cmilk.kind === 'cmilk' && I.fmilk.fizz !== I.cmilk.fizz, 'coffee milk and fruit milk are different games (fruit milk clogs the straw)');
const SODAS = { fizz: 'freeze', cola: 'surge', orange: 'hop', ramune: 'clog', energy: 'surge', cmilk: 'freeze', fmilk: 'clog', cancoffee: 'tab' };
ok(Object.keys(SODAS).every(k => I[k].tw === SODAS[k]), 'every soda has one twist: ' + JSON.stringify(SODAS));
const twc = {}; Object.values(SODAS).forEach(v => { twc[v] = (twc[v] || 0) + 1; }); ok(Object.values(twc).every(n => n <= 2), 'no soda twist is reused by more than two drinks: ' + JSON.stringify(twc));
for (const it of Object.keys(SODAS)) {
  const m12 = run(it, 12), m6 = run(it, 6), m15 = run(it, 1.5), hd = run(it, 'hold'), okay = run(it, 'okay'), sk = run(it, 'skill');
  ok(m12.w === 0 && m6.w === 0 && m15.w === 0, it + ' mashing 12/s, steady 6/s and careless 1.5/s never win: ' + fmt(m12) + ' / ' + fmt(m6));
  ok(hd.w === 0, it + ' holding the whole run never wins: ' + fmt(hd));
  ok(sk.w >= 0.25 && sk.w <= 0.72, it + ' skilled play wins about half the time (gold band + twist): ' + fmt(sk));
  ok(okay.w <= 0.35 && okay.w < sk.w, it + ' an average player rarely wins: ' + fmt(okay));
}
/* GGD-378 phase 2 step B: the seven prep games (udon trio + four drinks) each have their own twist, no primitive on more than two foods */
const XT = { kake: 'slosh', tsukimi: 'pause', nabe: 'vent', hojicha: 'pause', mugi: 'gulp', oolong: 'cue' };
ok(Object.keys(XT).every(k => I[k] && I[k].xtw === XT[k]), 'kake / tsukimi / nabe / hojicha / mugi / oolong each have a twist: ' + JSON.stringify(XT));
const xc = {}; Object.values(XT).forEach(v => { xc[v] = (xc[v] || 0) + 1; }); ok(Object.values(xc).every(n => n <= 2), 'no twist on more than two foods: ' + JSON.stringify(xc));
for (const it of Object.keys(XT)) {
  const m12 = run(it, 12), m6 = run(it, 6), m15 = run(it, 1.5), hd = run(it, 'hold'), okay = run(it, 'okay'), sk = run(it, 'skill');
  ok(m12.w === 0 && m6.w === 0 && m15.w === 0, it + ' mashing 12/s, steady 6/s and careless 1.5/s never win: ' + fmt(m12) + ' / ' + fmt(m6));
  ok(hd.w === 0, it + ' holding / steady slurping never wins: ' + fmt(hd));
  ok(sk.w >= 0.25 && sk.w <= 0.72, it + ' skilled play wins about half the time: ' + fmt(sk));
  ok(okay.w <= 0.35 && okay.w < sk.w, it + ' an average player rarely wins: ' + fmt(okay));
}
/* GGD-378 ph2 (Erik/parent review): canned coffee is a CAN with its own tab-pop twist; the four tea / coffee drinks never share a twist */
ok(I.cancoffee.game === 'soda' && I.cancoffee.kind === 'cancoffee' && I.cancoffee.tw === 'tab', 'canned coffee is a can (soda family, can art, pull-tab twist)');
const DR = { hojicha: I.hojicha.xtw, mugi: I.mugi.xtw, oolong: I.oolong.xtw, cancoffee: I.cancoffee.tw }; ok(new Set(Object.values(DR)).size === 4, 'hojicha / barley tea / oolong / canned coffee each have a different twist (no reskins): ' + JSON.stringify(DR));
/* soda untouched */
ok(I.ramune.chug === 0.20 && I.cola.chug === 0.22 && I.ramune.rec === 0.11, 'soda chug / recovery numbers unchanged (fizz rates retuned in GGD-378 phase 2)');
ok(E._sim('ramune', 'skill', 1).res !== 'bad' && E._sim('ramune', 'fail', 1).cause === 'overflow', 'soda bots: skilled does not go bad, a holder overflows');
console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
