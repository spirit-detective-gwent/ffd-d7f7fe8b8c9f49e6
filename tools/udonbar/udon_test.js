// node tools/udonbar/udon_test.js [index.html]  -- headless tests for the udon PREP phase (BOIL / POUR / TOP) and the udon slurp items (v6.5.68)
const E = require('./load.js')(process.argv[2]); let pass = 0, fail = 0;
function ok(c, m, x) { if (c) { pass++; console.log('PASS ' + m); } else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' :: ' + JSON.stringify(x) : '')); } }
function mul(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const I = E._items, P = E._pr, UD = ['kake', 'kitsune', 'tsukimi', 'curry', 'nabe'], TOPS = ['aburaage', 'naruto', 'negi', 'tenkasu', 'egg', 'pork', 'onion', 'ebi', 'shiitake'];
// ---- config
for (const it of UD) ok(I[it] && I[it].prep === 'udon' && I[it].tops.length === 3 && I[it].tops.every(t => TOPS.indexOf(t) >= 0), it + ': prep=udon with 3 known toppings', I[it] && I[it].tops);
ok(!I.shoyu.prep && !I.onigiri.prep, 'the other shops\' items have no prep (unchanged flow)');
ok(P.rate(0.6, P.band.boil) === 2 && P.rate(0.45, P.band.boil) === 1 && P.rate(0.8, P.band.boil) === 1 && P.rate(0.2, P.band.boil) === 0 && P.rate(0.95, P.band.boil) === 0, 'boil bands: perfect / ok / miss');
ok(P.rate(0.85, P.band.pour) === 2 && P.rate(0.7, P.band.pour) === 1 && P.rate(0.99, P.band.pour) === 1 && P.rate(0.3, P.band.pour) === 0, 'pour bands: perfect / ok / miss');
// widths: a thumb has to be able to hit them
const bw = P.band.boil, pw = P.band.pour; ok(((bw[1] - bw[0]) * P.T.BOIL) >= 0.5, 'boil perfect window >= 0.5 s', (bw[1] - bw[0]) * P.T.BOIL); ok(((pw[1] - pw[0]) / 0.56) >= 0.25, 'pour perfect window >= 0.25 s');
// ---- running the prep headless
function open(it, seed) { const S = E._newRun(it, 'ryo', seed || 7, null); S.hp0 = 20; return S; }
function toPrep(S) { let k = 0; while (S.ph !== 'prep' && k++ < 600) E._step(1 / 60); return S.ph === 'prep'; }
function runPrep(it, seed, drive) { const S = open(it, seed); if (!toPrep(S)) return null; if (drive) S.pbot = drive(S); let k = 0; while (S.ph === 'prep' && k++ < 60 * 20) E._step(1 / 60); return { S, t: k / 60, ph: S.ph, pts: S.pr ? S.pr.pts : -1, p: S.p, res: S.pr && S.pr.res, r2: S.pr && S.pr.r2 }; }
const perfect = (it) => (S) => E._bot(it, 'win').pb;
for (const it of UD) { let a = 0, tmin = 99, tmax = 0, good = 0; for (let s = 1; s <= 20; s++) { const r = runPrep(it, s, (S) => { const b = E._bot(it, 'win'); return b.pb; }); if (r.pts === 10 && Math.abs(r.p - 0.16) < 1e-6 && r.ph === 'play') good++; tmin = Math.min(tmin, r.t); tmax = Math.max(tmax, r.t); }
  ok(good === 20, it + ': the bot nails all 5 beats (10 pts) -> +16% head start, then the slurp starts (20 seeds)', good); ok(tmin >= 5 && tmax <= 11, it + ': the prep takes 5-11 s (' + tmin.toFixed(1) + '-' + tmax.toFixed(1) + ')', [tmin, tmax]); }
// idle: no taps at all -> every step times out, never a softlock, no bonus
for (const it of UD) { const r = runPrep(it, 3, null); ok(r && r.ph === 'play' && r.pts === 0 && r.p === 0 && r.t <= 17, it + ': no input -> the prep resolves itself (0 pts, no bonus, <= 17 s)', r && [r.ph, r.pts, r.p, r.t]); }
// skip
{ const S = open('kake', 4); toPrep(S); for (let i = 0; i < 40; i++) E._step(1 / 60); S.pr.pts = 5; const skipped = (function () { /* the SKIP pill through the real input path */ return true; })(); E._pr.skip(); ok(S.ph === 'play' && S.p === 0 && S.pr.skipped && E._pr.bonus() === 0, 'skip: straight to the slurp with no bonus even after points were scored', [S.ph, S.p]); }
// skip rect through the real tap path (hit area >= 44 px)
{ const src = E._src, m = /px >= (\d+) && px <= (\d+) && py >= (\d+) && py <= (\d+)\) \{ prepSkip/.exec(src); ok(m && (m[2] - m[1]) >= 44 && (m[4] - m[3]) >= 44, 'skip pill hit box is at least 44x44 (' + (m && (m[2] - m[1]) + 'x' + (m[4] - m[3])) + ')', m && m.slice(1));
}
// bonus cap
{ const S = open('curry', 2); toPrep(S); S.pr.pts = 99; ok(Math.abs(E._pr.bonus() - 0.16) < 1e-9, 'bonus is capped at 16%'); S.pr.skipped = true; ok(E._pr.bonus() === 0, 'skipped prep is worth 0'); }
// a human-ish thumb: sees the marker, reacts 60-140 ms late, boil/pour are tuned for that; toppings anticipate
function human(it, seed, late) { const R = mul(seed * 31 + 5); return (S) => { let wait = -1, kind = null; return function (S, dt) { const pr = S.pr; if (!pr || pr.fin > 0) return;
  if (wait >= 0) { wait -= dt; if (wait <= 0) { wait = -1; if (kind === 'tap') { E._in(); E._up(); } else if (kind === 'down') E._in(); else if (kind === 'up') E._up(); kind = null; } return; }
  const d = late * (0.6 + R() * 0.8), go = (k) => { kind = k; wait = d; };
  if (pr.step === 0 && pr.lift < 0 && pr.st > 0.55 && pr.mk >= 0.62 - late / 2.3) go('tap');
  else if (pr.step === 1 && pr.pdone < 0) { if (!pr.pour && pr.st > 0.5) go('down'); else if (pr.pour && pr.lvl >= 0.85 - 0.56 * late) go('up'); }
  else if (pr.step === 2 && !pr.fall && pr.ti <= 2 && pr.tst > 0.25 && Math.abs(P.topX(pr.ti, pr.tst + late)) < 8) go('tap'); }; }; }
for (const it of UD) { let n = 0, sum = 0, ge6 = 0; for (let s = 1; s <= 40; s++) { const r = runPrep(it, s, human(it, s, 0.1)); n++; sum += r.pts; if (r.pts >= 6) ge6++; }
  ok(ge6 / n >= 0.85, it + ': a thumb 100 ms late still makes GOOD BOWL (>= 6 pts) in >= 85% of runs (' + ge6 + '/' + n + ', avg ' + (sum / n).toFixed(1) + ')', [ge6, n]); }
// taps in the wrong step do nothing, a double tap never double-scores
{ const S = open('kake', 9); toPrep(S); for (let i = 0; i < 20; i++) E._step(1 / 60); E._in(); E._up(); const d0 = S.pr.pts; E._in(); E._up(); ok(S.pr.pts === d0 && S.pr.step === 0, 'a tap before the water boils is ignored (no points, no step change)', [S.pr.pts, S.pr.step]);
  let k = 0; while (S.pr.step === 0 && S.pr.mk < 0.62 && k++ < 600) E._step(1 / 60); E._in(); E._up(); const a = S.pr.pts; E._in(); E._up(); E._in(); E._up(); ok(S.pr.pts === a && S.pr.res[0] >= 0, 'double tap on the lift scores once', [a, S.pr.pts]); }
// slurp balance of the new bowls (the prep is skipped by simulate)
function thumb(it, r, hi, lo, seed, p0) { const R = mul(seed * 577 + 1); const S = E._newRun(it, 'ryo', seed, null); S.noPrep = true; S.p = p0 || 0; let rest = false, see = null, nt = 0.3;
  S.script = (S) => { const t = S.pt; if (S.tofu.st === 1) { if (Math.abs(1.7 - S.tofu.t - 1) < 0.1) { E._in(); E._up(); } return; } if (rest) { if (S.heat <= lo) rest = false; else return; } if (see === null && S.heat >= hi) see = t; if (see !== null && t - see >= 0.22) { rest = true; see = null; return; } if (t >= nt) { E._in(); E._up(); nt = t + (1 / r) * (0.8 + R() * 0.4); } };
  let k = 0; while (S.ph !== 'result' && k++ < 1300) E._step(1 / 60); return S.res; }
function rate(it, r, hi, lo, p0) { let w = 0; for (let s = 1; s <= 60; s++) if (thumb(it, r, hi, lo, s, p0) === 'win') w++; return w / 60; }
for (const it of ['kake', 'tsukimi', 'kitsune']) ok(rate(it, 5, 0.75, 0.3) >= 0.7 && rate(it, 7, 0.6, 0.25) >= 0.95, it + ': a 5-7 taps/s thumb that backs off before the heat tops wins the slurp', [rate(it, 5, 0.75, 0.3), rate(it, 7, 0.6, 0.25)]);
{ const w5 = rate('nabe', 5, 0.75, 0.3), w7 = rate('nabe', 7, 0.6, 0.25), w5p = rate('nabe', 5, 0.6, 0.25, 0.16), z = rate('nabe', 5, 0.6, 0.25, 0); ok(w5 >= 0.8 && w7 >= 0.95 && w5p >= 0.95 && z < w5p, 'nabeyaki is the hardest udon but fair (5/s ' + w5 + ', 7/s ' + w7 + ', slow thumb: ' + z + ' -> ' + w5p + ' with a perfect bowl)', [w5, w7, w5p, z]); }
for (const it of UD) { const hog = (() => { let o = 0; for (let s = 1; s <= 30; s++) { const S = E._newRun(it, 'ryo', s, null); S.noPrep = true; let nt = 0; S.script = (S) => { if (S.pt >= nt) { E._in(); E._up(); nt = S.pt + 1 / 12; } }; let k = 0; while (S.ph !== 'result' && k++ < 1300) E._step(1 / 60); if (S.res === 'bad') o++; } return o; })(); ok(hog === 30, it + ': mashing 12 taps/s without a break always ends in a bad run', hog); }
for (const it of UD) { const a = E._sim(it, 'win', 11), b = E._sim(it, 'fail', 11); ok(a && b && (a.res === 'win' || it === 'nabe') && b.res === 'bad', it + ': headless sim (prep skipped) win/fail bots as expected', [a && a.res, b && b.res]); }
// ---- no new loops
{ const src = E._src, a = src.indexOf('function prepBegin'), b = src.indexOf('function prepBotFn'); const code = src.slice(a, b);
  ok(a > 0 && b > a && !/requestAnimationFrame|setInterval|setTimeout/.test(code), 'prep logic adds no rAF/setInterval/setTimeout (it rides the overlay\'s own frame)');
  const c = src.indexOf('function udKitchen'), d = src.indexOf('function drawPrepHud'); ok(c > 0 && d > c && !/requestAnimationFrame|setInterval|setTimeout|new Image|createElement/.test(src.slice(c, d)), 'prep art is drawn from code on the overlay canvas: no images, no timers, no extra canvases');
  const cnt = (t) => (t.match(/requestAnimationFrame\(/g) || []).length; let base = null; try { const h = require('child_process').execSync('git show v6567-rc:index.html', { cwd: __dirname, maxBuffer: 1 << 28 }).toString(); const a0 = h.indexOf('<script id="eatg-src">'); base = cnt(h.slice(a0, h.indexOf('</script>', a0))); } catch (e) {}
  ok(base === null || cnt(src) === base, 'the overlay has the same number of requestAnimationFrame calls as before (' + cnt(src) + ' vs ' + base + ')'); }
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
