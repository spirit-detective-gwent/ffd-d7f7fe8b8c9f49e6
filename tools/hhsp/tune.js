/* v6568-hhsp: matchup-trim tuner. node tools/hhsp/tune.js [iters] [n] [stars]
 * Runs sim_specials.js MODE=matrix (one child per star level, PAR at a time, waits while load > 6) and nudges each pair's trim
 * MU[st]['a>b'] (a deals x e^x to b) toward 50 %. MU0 = start table (JSON), FINAL = file for the last table, AVG (second-half mean) + matrices. Paste the last MU into
 * s2arc_fight.js. One JSON line per iteration. */
const { execFile } = require('child_process'), os = require('os'), path = require('path'), fs = require('fs');
const IT = +process.argv[2] || 6, N = +process.argv[3] || 200, STARS = (process.argv[4] || '1,3,5,10').split(','), PAR = +process.env.PAR || 2, GAIN = +process.env.GAIN || 0.6;
const SIM = path.join(__dirname, 'sim_specials.js'), FJ = path.resolve(__dirname, '../s2/s2arc_fight.js');
let MU = process.env.MU0 ? JSON.parse(process.env.MU0) : {}, HIST = [], AVG = null; /* AVG = mean table over the second half of the run (less noise): use it */ STARS.forEach(s => { MU[s] = MU[s] || {}; });
const wait = () => new Promise(r => { (function chk() { if (os.loadavg()[0] > 6) setTimeout(chk, 15000); else r(); })(); });
function run(st, seed) { return new Promise((res, rej) => execFile('node', [SIM, FJ, String(N), String(seed)], { env: Object.assign({}, process.env, { MODE: 'matrix', STARS: st, MU: JSON.stringify(MU) }), maxBuffer: 1e7 }, (e, o) => e ? rej(e) : res(JSON.parse(o.trim().split('\n').pop())))); }
(async () => { for (let it = 0; it < IT; it++) { const out = {}; let q = STARS.slice();
    while (q.length) { await wait(); const b = q.splice(0, PAR); const r = await Promise.all(b.map((st, i) => run(st, 1000 + it * 7 + i))); r.forEach((x, i) => { out[b[i]] = x; }); }
    const worst = {}; for (const st of STARS) { worst[st] = 0; for (const k in out[st].matrix[st]) worst[st] = Math.max(worst[st], Math.abs(out[st].matrix[st][k] - 50)); }
    console.log(JSON.stringify({ it, worst, avg: Object.fromEntries(STARS.map(st => [st, out[st].avg[st]])), matrix: Object.fromEntries(STARS.map(st => [st, out[st].matrix[st]])), MU }));
    if (it >= Math.floor(IT / 2)) { HIST.push(JSON.parse(JSON.stringify(MU))); const avg = {}; for (const st of STARS) { avg[st] = {}; for (const k in MU[st]) avg[st][k] = +(HIST.reduce((s, h) => s + (h[st][k] || 0), 0) / HIST.length).toFixed(3); } AVG = avg; }
    if (process.env.FINAL) fs.writeFileSync(process.env.FINAL, JSON.stringify({ MU, AVG, out }));
    for (const st of STARS) for (const k in out[st].matrix[st]) { const w = out[st].matrix[st][k], x = MU[st][k] || 0; MU[st][k] = +Math.max(-0.35, Math.min(0.35, x + GAIN * (50 - w) / 100)).toFixed(3); } } })();
