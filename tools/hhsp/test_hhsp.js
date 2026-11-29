/* v6568-hhsp unit checks (headless engine): node tools/hhsp/test_hhsp.js [index.html]
 * star perks (one per star 2-10, equal budget per tier), renames, specials (move kinds, armor, Iai catch, shadow step), BAL hookup. */
global.window = global; global.performance = { now: () => 0 };
global.document = { createElement: () => ({ getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() {} }) }) }) };
const fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '../..'); let seed = 7; Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
eval(fs.readFileSync(R + '/tools/s2/s2arc_cab.js', 'utf8')); eval(fs.readFileSync(R + '/tools/s2/s2arc_fight.js', 'utf8'));
const A = window.FFF_S2ARC, K = A.K; K.tone = () => {}; K.drum = () => {};
let pass = 0, fail = 0; function ok(n, c, i) { if (c) pass++; else fail++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' :: ' + JSON.stringify(i))); }
const FIG = ['ryo', 'aoi', 'goda', 'nails', 'masa', 'jin'], CAST = A.FIGHT_CAST;
const U = { dm: .08, sd: .12, ud: .12, mg: .12, ah: 1, iv: .08, iw: .12, rc: 6, ch: 1, po: .12, sp: .06, hp: .06 };
ok('names', FIG.map(f => CAST[f].n).join() === 'KAZE TENMA,BLUE LOTUS,IRONCLAD,MASQUE,THE RONIN,LONG FANG', FIG.map(f => CAST[f].n));
const SPN = { ryo: 'KITSUNE ASCENT', aoi: 'LOTUS SHADOW STEP', masa: 'IAI COUNTER', nails: 'MOONFALL HEEL', goda: 'BOILER LINE', jin: 'DRAGON FLURRY' };
FIG.forEach(f => { const s = JSON.stringify(CAST[f]); ok(f + ': unique special ' + SPN[f], s.toUpperCase().indexOf(SPN[f]) >= 0); });
FIG.forEach(f => { const L = A.PERKS[f]; ok(f + ': 9 perks (stars 2-10), named, text', L && L.length === 9 && L.every(q => q[0] && q[1] && Object.keys(q[2]).length === 1) && new Set(L.map(q => q[0])).size === 9, L && L.map(q => q[0]));
  L.forEach((q, i) => { const k = Object.keys(q[2])[0], b = q[2][k] / U[k], want = i < 4 ? 1 : 0.5; if (Math.abs(b - want) > 1e-9) ok(f + ' star ' + (i + 2) + ' budget ' + want, false, [k, q[2][k]]); }); });
for (let st = 2; st <= 10; st++) { const b = FIG.map(f => { const p = A.perkOf(f, st); let t = 0; for (const k in U) t += (p[k] || 0) / U[k]; return +t.toFixed(6); }); ok('equal cumulative budget at star ' + st, new Set(b).size === 1, b); }
ok('perkOf(1) = no perk', FIG.every(f => Object.keys(U).every(k => !A.perkOf(f, 1)[k])));
{ const s = JSON.stringify(A.MU); A.MU[1] = { 'ryo>goda': 0.2 }; A.MU[3] = { 'ryo>goda': 0.1 }; A.MU[10] = { 'ryo>goda': 0.9 }; A.MU[5] = {};
  ok('muOf: pair trim, mirrored, interpolated, capped', Math.abs(A.muOf('ryo', 'goda', 1) - Math.exp(0.2)) < 1e-9 && Math.abs(A.muOf('goda', 'ryo', 1) - Math.exp(-0.2)) < 1e-9 && Math.abs(A.muOf('ryo', 'goda', 2) - Math.exp(0.15)) < 1e-9 && Math.abs(A.muOf('ryo', 'goda', 10) - Math.exp(0.40)) < 1e-9 && A.muOf('aoi', 'jin', 5) === 1 && A.muOf('ryo', 'ryo', 1) === 1);
  const o = JSON.parse(s); for (const k in o) A.MU[k] = o[k]; }
/* specials in a live engine */
function game(me, foe, pst, est) { const C = Object.create(A.CABS.fighter); C.hh = { me, foe, pst: pst || 1, est: est || 1, lv: 0, pk: 1, ph: 1, ps: 1, ek: 1, eh: 1, es: 1, dbl: '', title: 'T', on() {} };
  const G = A.GAMES.fighter(K, C); G.in = {}; G.start(); for (let i = 0; i < 600 && G.phase() !== 'fight'; i++) G.step(1 / 60); const [P, E] = G._pe(); E.ai = false; E.aiT = 1e9; return { G, P, E }; }
function tapSp(G) { G.press('sp'); G.step(1 / 60); G.release('sp'); for (let i = 0; i < 3; i++) G.step(1 / 60); }
function run(G, s, fn) { for (let i = 0; i < s * 60; i++) { if (fn) fn(); G.step(1 / 60); } }
/* v6568-hhsp2: Kitsune Ascent: invulnerable start, rises, hits and knocks down up close; anti-air; a whiff lands with a longer recovery */
{ const g = game('ryo', 'goda'); g.P.x = 150; g.E.x = 190; tapSp(g.G); const k0 = g.P.mv && g.P.mv.sk, inv0 = g.P.inv; let h0 = g.E.hp, up = false, dn = false, t = 0; run(g.G, 1.4, () => { g.E.lockT = 9; if (g.P.air) up = true; if (g.E.st === 'down') dn = true; if (g.P.st === 'atk') t++; });
  ok('Kitsune Ascent: sk ascent, invulnerable start, rises, hits, knocks down', k0 === 'ascent' && inv0 > 0 && up && g.E.hp < h0 && dn, [k0, inv0, up, h0, g.E.hp, dn]);
  const w = game('ryo', 'goda'); w.P.x = 100; w.E.x = 300; tapSp(w.G); let tw = 0; run(w.G, 1.6, () => { if (w.P.st === 'atk') tw++; }); ok('Kitsune Ascent: a whiff recovers slower than a hit', tw > t + 10, [t, tw]); }
{ const g = game('ryo', 'jin'); g.P.x = 150; g.E.x = 185; g.E.air = true; g.E.y = 330; g.E.vy = 0; g.E.st = 'jump'; tapSp(g.G); let h0 = g.E.hp; run(g.G, 0.5); ok('Kitsune Ascent: hits a jumper (anti-air)', g.E.hp < h0, [h0, g.E.hp]); }
{ const g = game('aoi', 'goda'); g.P.x = 120; g.E.x = 225; g.P.ai = true; g.P.aiT = 99; g.P.want = { act: 'spu' }; let h0 = g.E.hp, x0 = g.P.x, flip = false, k0 = null; run(g.G, 0.9, () => { g.E.lockT = 9; g.P.aiT = 99; if (g.P.rx) flip = true; if (g.P.mv && !k0) k0 = g.P.mv.sk; });
  ok('Lotus Flip (Blue Lotus up): flips forward, travels, hits', k0 === 'flip' && flip && g.P.x > x0 + 40 && g.E.hp < h0, [k0, flip, x0, g.P.x, h0, g.E.hp]); }
/* v6568-hhsp2 (t860u): Kaze Tenma's up move is the Fox Wheel Kick: a hop and a flat kick, no flip, hits a jumper */
{ const g = game('ryo', 'goda'); g.P.x = 150; g.E.x = 200; g.P.ai = true; g.P.aiT = 99; g.P.want = { act: 'spu' }; let h0 = g.E.hp, flip = false, air = false, pose = null; run(g.G, 0.7, () => { g.E.lockT = 9; g.P.aiT = 99; if (g.P.st === 'atk') g.P.want = {}; if (g.P.rx) flip = true; if (g.P.air) air = true; if (g.P.mv && !pose) pose = g.P.mv.pose; });
  ok('Fox Wheel Kick: hop + wheel kick, no flip, hits', pose === 'wheelK' && air && !flip && g.E.hp < h0, [pose, air, flip, h0, g.E.hp]); }
{ const g = game('ryo', 'jin'); g.P.x = 150; g.E.x = 195; g.E.air = true; g.E.y = 340; g.E.vy = 0; g.E.st = 'jump'; g.P.ai = true; g.P.aiT = 99; g.P.want = { act: 'spu' }; let h0 = g.E.hp; run(g.G, 0.45, () => { g.P.aiT = 99; if (g.P.st === 'atk') g.P.want = {}; g.E.vy = Math.min(g.E.vy, 0); }); ok('Fox Wheel Kick: hits a jumper', g.E.hp < h0, [h0, g.E.hp]); }
{ const g = game('aoi', 'goda'); g.P.x = 150; g.E.x = 200; tapSp(g.G); const k0 = g.P.mv && g.P.mv.sk; let past = false; run(g.G, 0.6, () => { if (g.P.x > g.E.x + 5) past = true; }); ok('Lotus Shadow Step: steps through the foe', k0 === 'shadow' && past, [k0, g.P.x, g.E.x]); }
{ const g = game('goda', 'jin'); g.P.x = 150; g.E.x = 200; tapSp(g.G); const k0 = g.P.mv && g.P.mv.sk; g.E.st = 'idle'; g.E.mv = null; const pre = g.P.st;
  g.E.face = -1; g.E.x = 190; let interrupted = false; run(g.G, 0.05); g.G.dbgHit ? 0 : 0; const st0 = g.P.mv && g.P.mv.sk;
  /* v6568-hhsp2 */ ok('Boiler Line: sk cline, armored run', k0 === 'cline' && g.P.mv.ah >= 3 && g.P.mv.vx > 200, g.P.mv); }
{ const g = game('goda', 'aoi'); g.P.x = 120; g.E.x = 230; tapSp(g.G); let h0 = g.E.hp, dn = false; run(g.G, 1.2, () => { g.E.lockT = 9; if (g.E.st === 'down') dn = true; }); ok('Boiler Line: runs in, clothesline knocks down', g.E.hp < h0 && dn, [h0, g.E.hp, dn]); }
{ const g = game('masa', 'ryo'); g.P.x = 150; g.E.x = 200; tapSp(g.G); ok('Iai Counter: sk iai stance with a catch window', g.P.mv && g.P.mv.sk === 'iai' && g.P.mv.a >= 0.4, g.P.mv); }
{ const g = game('nails', 'ryo'); g.P.x = 120; g.E.x = 240; tapSp(g.G); const m = g.P.mv; let h0 = g.E.hp, top = 999, flip = false; run(g.G, 1.2, () => { top = Math.min(top, g.P.y); if (g.P.rx) flip = true; });
  ok('Moonfall Heel: sk heel, overhead, armored, flips and comes down on the foe', m && m.sk === 'heel' && m.lvl === 'over' && m.ah >= 1 && flip && top < 430 - 80 && g.E.hp < h0, [m && m.sk, flip, top, h0, g.E.hp]); }
{ const g = game('jin', 'goda'); g.P.x = 150; g.E.x = 190; tapSp(g.G); const m = g.P.mv; let h0 = g.E.hp; run(g.G, 1.2); ok('Dragon Flurry: sk flurry, multi-hit', m && m.sk === 'flurry' && (m.multi | 0) >= 4 && g.E.hp < h0, [m, h0, g.E.hp]); }
{ const g = game('ryo', 'goda', 3, 1); ok('perks applied in a handheld match (pst 3 = Ascent Guard: Kitsune Ascent untouchable longer)', g.P.pk && g.P.pk.iv === 0.08 && g.P.pk.mg === 0.12, g.P.pk); }
const ix = process.argv[2] || R + '/index.html'; if (fs.existsSync(ix)) { const t = fs.readFileSync(ix, 'utf8'); ['Razor Rei', 'RAZOR REI', 'Iron Daimyo', 'IRON DAIMYO', 'Black Comet', 'BLACK COMET'].forEach(n => ok('no "' + n + '" in index.html', t.indexOf(n) < 0)); }
console.log(`hhsp unit: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
