/* v6568-hhsp: Chapter 1 tuner. node tools/hhsp/tune_ch1.js [iters] [n]
 * Nudges AIG.lo[fighter] (the CPU's AI level offset vs YOU) until each Chapter 1 challenger's scripted-player win rate (pl) matches live
 * (tools/hhsp/out/sim_live.json). Splits the seeds over PAR children. MU = matchup trim table (JSON) to sim with; LO0 = start offsets. */
const { execFile } = require('child_process'), os = require('os'), path = require('path'), fs = require('fs');
const IT = +process.argv[2] || 5, N = +process.argv[3] || 400, PAR = +process.env.PAR || 3;
const SIM = path.join(__dirname, 'sim_specials.js'), FJ = path.resolve(__dirname, '../s2/s2arc_fight.js'), LIVE = JSON.parse(fs.readFileSync(path.join(__dirname, 'out/sim_live.json'), 'utf8').trim().split('\n')[0]);
const CF = { sota: 'aoi', rin: 'masa', kaito: 'nails', haru: 'goda', yuto: 'ryo', glitch: 'jin' };
let LO = process.env.LO0 ? JSON.parse(process.env.LO0) : { ryo: 0, aoi: 0, goda: 0, nails: 0, masa: 0, jin: 0 };
const wait = () => new Promise(r => { (function chk() { if (os.loadavg()[0] > 6) setTimeout(chk, 15000); else r(); })(); });
function run(seed, n) { return new Promise((res, rej) => execFile('node', [SIM, FJ, String(n), String(seed)], { env: Object.assign({}, process.env, { NOCC: '1', AIG: JSON.stringify({ lo: LO }) }), maxBuffer: 1e7 }, (e, o) => e ? rej(e) : res(JSON.parse(o.trim().split('\n')[0])))); }
(async () => { for (let it = 0; it < IT; it++) { await wait(); const rs = await Promise.all(Array.from({ length: PAR }, (_, i) => run(5000 + it * 31 + i * 7, Math.round(N / PAR))));
    const pl = {}, mash = {}; for (const c in CF) { pl[c] = +(rs.reduce((t, r) => t + r[c].pl, 0) / PAR).toFixed(1); mash[c] = +(rs.reduce((t, r) => t + r[c].mash, 0) / PAR).toFixed(1); }
    const d = Object.fromEntries(Object.keys(CF).map(c => [c, +(pl[c] - LIVE[c].pl).toFixed(1)]));
    console.log(JSON.stringify({ it, pl, d, mash, LO }));
    for (const c in CF) { const f = CF[c]; LO[f] = +Math.max(-2, Math.min(3, LO[f] + 0.08 * d[c])).toFixed(2); } } })();
