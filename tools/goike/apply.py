"""goike-nurse apply.py: rebuild the edits on a clean cae5a5c index.html (idempotent: refuses if the marker is present)."""
import json, re, sys
P = 'index.html'; t = open(P, encoding='utf8').read()
assert '@@GOIKE_RAID_BEGIN' not in t
A = json.load(open('tools/goike/kaede_assets.json'))
def rep(old, new, cnt=1):
    global t
    assert t.count(old) == cnt, (t.count(old), old[:80]); t = t.replace(old, new)
# ---- script lines (q_mb_art) ----
rep(r"""['', '<p class="dim">He stops at Aya\u2019s cot.</p>'],""", r"""['', '<p class="dim">He stops at the curtained cot, where Hoshino Kaede lies under a thin blanket, clay still dried on her sleeves.</p>'],""")
rep(r"""He lays a hand on Aya\u2019s shoulder. Purple light pulls out of her, thread by thread, into his fist. Her eyes go empty.</p>'],""", r"""He lays a hand on Kaede\u2019s shoulder. Purple light pulls out of her, thread by thread, into his fist. Her face goes gray. Her eyes go empty, then close, and she doesn\u2019t move again.</p>'],""")
rep(r"""One punch. Ryo hits the medicine cabinet and doesn\u2019t get up.</p>'],""", r"""One punch. Ryo flies back across the floor, hits the wall between the vending machines and slides down. He doesn\u2019t get up.</p>'],""")
rep(r"""    ['@fn', raidWake],
    ['nurse', 'Easy. Stay down a second.', { mood: 'sad' }],""", r"""    ['@fn', raidWake],
    ['nurse', 'Easy. Stay down a second.', { mood: 'sad' }],
    ['@fn', raidCheck],
    ['', '<p class="dim">Shiraishi-sensei kneels by the cot. She presses two fingers to Kaede\u2019s neck, waits, and draws the sheet up over her face.</p>'],""")
rep(r"""    ['nurse', 'Ota came round in minutes. Mizuno\u2019s readers took an hour.', { mood: 'sad' }], /* clock beat 2 */
    ['nurse', '{slow}Aya isn\u2019t waking at all.{/slow}', { mood: 'sad' }],
    ['aoi', 'It\u2019s longer every time he takes from them. And he\u2019s had the rest of them since the plaza.', { mood: 'neutral' }],""", r"""    ['nurse', 'Kaede came in cold and weak, but she was breathing and talking. Ryo pulled her off that wheel himself.', { mood: 'sad' }], /* clock beat 2 */
    ['nurse', '{slow}She\u2019s gone. There\u2019s nothing left in her to wake.{/slow}', { mood: 'sad' }],
    ['aoi', 'That\u2019s what a drain is. It doesn\u2019t knock them out. It empties them, and nothing comes back. And he\u2019s still got the rest of them up in that gym.', { mood: 'neutral' }],""")
rep(r"""['nurse', 'Ota was up and talking in minutes. Mizuno\u2019s readers took the better part of an hour.', { mood: 'neutral' }], ['aoi', 'Every time he takes from them, it takes longer to come back.', { mood: 'neutral' }],""", r"""['nurse', 'Ota was up and talking in minutes. Mizuno\u2019s readers took the better part of an hour. Whatever put them under only knocked them out.', { mood: 'neutral' }], ['aoi', 'The Stacks were fog and noise. Nobody in there was being drained. Not yet.', { mood: 'neutral' }],""")
rep(r"""['nurse', 'Aya\u2019s breathing has slowed. And those three boys he took\u2026 the longer he holds them, the slower they\u2019ll come back. Whatever you\u2019re doing, do it fast.', { mood: 'sad' }], /* sun3-ch1: clock beat 3, tied to Aya and the three */""", r"""['nurse', 'Kaede\u2019s gone. And those three boys he took\u2026 the longer he holds them, the less of them there will be to save. Whatever you\u2019re doing, do it fast.', { mood: 'sad' }], /* sun3-ch1: clock beat 3, tied to Kaede and the three */""")
rep(r"""    ['aya', 'Mai kept saying the cafeteria""", r"""    ['nurse', 'Kaede, bed. Now. You\u2019re ice-cold.', { mood: 'sad' }], /* Kaede walks in with the cohort, goes straight to the top cot, lies down (Erik t1231u) */
    ['@fn', rdBed],
    ['kaede', '{slow}The wheel kept pulling\u2026 even after it stopped.{/slow}', { mood: 'sad' }],
    ['nurse', 'It never drained you. But it took something. Rest. Don\u2019t try to stand.', { mood: 'sad' }],
    ['aya', 'Mai kept saying the cafeteria""")
# ---- Kaede walks in with the cohort ----
rep("function stuWalkIn(id, done) { var D = INT.room, L = ", "function stuWalkIn(id, done) { if (id === 'mb_art' && typeof rdVicIn === 'function') rdVicIn(); var D = INT.room, L = ")
rep("var D = INT.room, L = (QSTU[id] || []).filter(function (b) { return !(b[0] === 'kenta'", "var D = INT.room, L = (QSTU[id] || []).filter(function (b) { return !(id === 'mb_art' && b[0] === 'kaedef') && !(b[0] === 'kenta'")
rep("function artLostId(id) { id = artId(id); if (!ART_HNM[id]) return false;", "function artLostId(id) { id = artId(id); if (!ART_HNM[id]) return false; if (SAVE.sc && SAVE.sc.rdDead === id) return true; /* goike-nurse: drained and dead in the nurse's office (Gouki raid): gone from the Wing, the hall, the roster */")
rep("return { id: e.id, lab: ok ? e.n : '???', sub: ok ? ('Rescued \\u2713 \\u00b7 ' + e.where) : 'Unmet', ok: ok, raw: e };", "return { id: e.id, lab: ok ? e.n : '???', sub: ok ? ((SAVE.sc && SAVE.sc.rdDead && e.id === SAVE.sc.rdDead + 'f') ? 'Lost \\u00b7 drained in the nurse\\u2019s office' : 'Rescued \\u2713 \\u00b7 ' + e.where) : 'Unmet', ok: ok, raw: e };")
rep("scene('quest_' + id, out, function () { W.qBusy = 0; W.dlg = false; stuWalkOut(", "if (id === 'mb_art' && typeof rdFallbackLines === 'function') out = rdFallbackLines(out); scene('quest_' + id, out, function () { W.qBusy = 0; W.dlg = false; stuWalkOut(")
rep("function sotaShrineLines() { var lost = sotaLostIds().map(sotaFirst), saved", "function sotaShrineLines() { var lost = sotaLostIds().map(sotaFirst).concat(SAVE.sc && SAVE.sc.rdDead === 'kaede' ? ['Kaede'] : []), saved")
rep("sv = by('saved'), fr = by('held'), lo = by('lost'), b0 = artTallyBase();", "sv = by('saved').filter(function (n) { return !(SAVE.sc && SAVE.sc.rdDead && n === ART_HNM[SAVE.sc.rdDead]); }), fr = by('held'), lo = by('lost'), b0 = artTallyBase();")
rep("lo.join(', ') + '</p>' : '<p><b>Sent to the gym:</b> nobody</p>') +", "lo.join(', ') + '</p>' : '<p><b>Sent to the gym:</b> nobody</p>') + (SAVE.sc && SAVE.sc.rdDead === 'kaede' ? '<p class=\"lost\"><b>Drained in the nurse\\u2019s office:</b> Hoshino Kaede</p>' : '') +")
# ---- replace the raid staging (raidIn .. raidWake) with the marked block ----
i = t.index('function raidIn(next)'); j = t.index('function raidTail(next)')
BLOCK = r"""/* @@GOIKE_RAID_BEGIN goike-nurse (Erik t1221u/t1224u): the raid, restaged. Hoshino Kaede (freed in the Wing; no quest, not an opponent) rests on the top cot from the hand-in walk-in; Gouki walks AROUND everyone (rdPath), drains her (fatal), Ryo lands between the two vending machines, the nurse checks her and covers her. Art: tools/goike/paint_yuna.py. */
IMG.kaede_rest = '__REST__'; IMG.kaede_drain = '__DRAIN__'; IMG.kaede_dead = '__DEAD__'; IMG.kaede_sheet = '__SHEET__';
var RDY = { seat: [455, 272], stand: [392, 266], hand: [418, 268], land: [283, 172], deadTop: 150, deadX: 483, bedAt: [440, 290], sheet: [430, 156, 107, 189] };
function rdPose(el, pose) { var s = SPH / 272 * 1.3, w = 130 * s, h = 275 * s;
  el.style.backgroundImage = 'url(' + IMG['kaede_' + pose] + ')'; el.style.backgroundSize = '100% 100%'; el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px'; el.dataset.pose = pose;
  var z = 100 + Math.round(RDY.deadTop + h - 40); if (pose === 'sheet') { var b = RDY.sheet; el.style.width = b[2] + 'px'; el.style.height = b[3] + 'px'; el.style.transform = 'translate3d(' + b[0] + 'px,' + b[1] + 'px,0)'; el.style.zIndex = z; return; } /* ONE hospital sheet over the whole bed */
  el.style.transform = 'translate3d(' + (RDY.deadX - w / 2).toFixed(1) + 'px,' + RDY.deadTop + 'px,0)'; el.style.zIndex = z; }
function rdVicMake() { if (W.raidVic) return W.raidVic; var e = document.createElement('div'); e.className = 'wsp rdvic'; e.dataset.who = 'kaede'; rdPose(e, 'rest'); layer.appendChild(e); W.ints.push({ el: e }); W.raidVic = e; ev('world:raid:vic:in');
  if (W.rdBedNext) { var n = W.rdBedNext; W.rdBedNext = null; setTimeout(n, 350); } return e; }
/* Kaede (freed from the Wing's pottery wheel; no quest, not an opponent): the wheel had started pulling at her. She walks in with the cohort, straight to the top cot, and lies down */
function rdVicIn() { if (W.rdNoVic || W.raidVic || !INT.room || !(W.inside && W.inside.id === 'room')) return; var D = INT.room, s = stuSprite0('kaedef', 1) || stuSprite('kaedef'); if (!s) { rdVicMake(); return; }
  s.x = D.in[0] - 30; s.y = D.in[1] + 20; place(s, 0); var pts = rdPath(s.x, s.y, RDY.stand[0], RDY.stand[1], []);
  opnPath(s, pts, 100, {}, function () { opnMove([{ s: s, to: RDY.bedAt, sp: 50 }], function () { if (s.el.parentNode) s.el.remove(); rdVicMake(); }); }); }
/* script hook: the lines wait until she is lying down (failsafe so a stalled walk never hangs the scene) */
function rdBed(next) { if (W.rdNoVic || W.raidVic || !raidOk()) { next(); return; } W.rdBedNext = next; setTimeout(function () { if (W.rdBedNext === next) { W.rdBedNext = null; rdVicMake(); next(); } }, 14000); }
function rdAvoid(extra) { var a = []; [W.ryo, W.aoi, W.intNurse].concat(W.intStu || []).forEach(function (s) { if (s && s.el && s.el.parentNode) a.push([s.x, s.y]); }); return a.concat(extra || []); }
/* a walk that goes around people: A* with a ring of blocked cells around each standing character (retried with smaller rings, then straight) */
function rdPath(x0, y0, x1, y1, avoid, R) { var pts = null, rs = [R || 24, 16, 9];
  for (var q = 0; q < rs.length && !pts; q++) { var cl = [], n = Math.ceil(rs[q] / CELL); (avoid || []).forEach(function (p) { var c = cellOf(p[0], p[1]); for (var dy = -n; dy <= n; dy++) for (var dx = -n; dx <= n; dx++) { if (dx * dx + dy * dy > n * n) continue; var cx = c[0] + dx, cy = c[1] + dy; if (cx < 0 || cy < 0 || cx >= GW || cy >= GH) continue; var ix = cy * GW + cx; if (!GRID[ix]) { GRID[ix] = 1; cl.push(ix); } } });
    try { pts = findPath(x0, y0, x1, y1); } finally { cl.forEach(function (ix) { GRID[ix] = 0; }); } }
  return pts && pts.length ? pts : [[x1, y1]]; }
function rdThreads(from, to, ms) { if (!document.getElementById('rdStyle')) { var st = document.createElement('style'); st.id = 'rdStyle'; st.textContent = '@keyframes rdth{from{stroke-dashoffset:60}to{stroke-dashoffset:0}}.rdth path{stroke-dasharray:6 5;animation:rdth .5s linear infinite}'; document.head.appendChild(st); }
  var x0 = Math.min(from[0], to[0]) - 20, y0 = Math.min(from[1], to[1]) - 24, w = Math.abs(from[0] - to[0]) + 40, h = Math.abs(from[1] - to[1]) + 48, fx = from[0] - x0, fy = from[1] - y0, tx = to[0] - x0, ty = to[1] - y0, ps = '';
  [-14, -7, 0, 7, 14].forEach(function (o, i) { ps += '<path d="M' + fx + ' ' + (fy + o * 0.4) + ' C' + (fx + (tx - fx) * 0.35) + ' ' + (fy + o) + ' ' + (fx + (tx - fx) * 0.65) + ' ' + (ty - o) + ' ' + tx + ' ' + ty + '" fill="none" stroke="' + (i % 2 ? '#d9a8ff' : '#a45cff') + '" stroke-width="' + (i === 2 ? 2.2 : 1.4) + '" stroke-linecap="round"/>'; });
  var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('class', 'rdth wsp'); s.setAttribute('width', w); s.setAttribute('height', h); s.style.cssText = 'position:absolute;left:' + x0 + 'px;top:' + y0 + 'px;pointer-events:none;z-index:' + (100 + Math.round(Math.max(from[1], to[1])) + 8) + ';filter:drop-shadow(0 0 3px #b070ff)'; s.innerHTML = ps; layer.appendChild(s); W.ints.push({ el: s }); setTimeout(function () { s.remove(); }, ms); return s; }
function raidIn(next) { if (!raidOk()) { next(); return; } var dr = raidSpot('door'), g = W.raidGk = intSprite('gouki_map', SPH * GK_K, 'raidgk'), r = W.ryo, a = W.aoi; g.x = dr[0]; g.y = dr[1] + 20; waddle(g, 0, -Math.PI / 2); place(g, 0); AU.play('door', { gain: 0.6 });
  var rt = [r.x - 48, r.y - 36], at = [a.x + 46, a.y - 56]; /* Ryo and Aoi give him the doorway */
  opnMove([{ s: r, to: rt, sp: 120 }, { s: a, to: at, sp: 120 }], function () {});
  var av = [rt, at, W.intNurse && [W.intNurse.x, W.intNurse.y]].concat((W.intStu || []).map(function (s) { return [s.x, s.y]; })).filter(Boolean);
  opnPath(g, rdPath(g.x, g.y, RDY.stand[0], RDY.stand[1], av), 85, { delay: 350 }, function () { opnFace(g, RDY.seat[0], RDY.seat[1]); opnFace(W.ryo, g.x, g.y); opnFace(W.aoi, g.x, g.y); ev('world:raid:gouki:in'); next(); }); }
function raidDrain(next) { var g = W.raidGk, y = (raidOk() && !W.rdNoVic) ? rdVicMake() : null; if (!raidOk() || !g) { next(); return; }
  opnMove([{ s: g, to: RDY.hand, sp: 60 }], function () { opnFace(g, RDY.seat[0], RDY.seat[1]); var k = opnK(); if (y) y.style.filter = 'drop-shadow(0 0 5px #b070ff)'; rdThreads([RDY.deadX - 6, RDY.deadTop + 30], [g.x - 12, g.y - 40], 1500 * k); AU.play('swirl', { gain: 0.45 }); ev('world:raid:drain');
    if (y) { opnT(function () { rdPose(y, 'drain'); }, 600); opnT(function () { rdPose(y, 'dead'); y.style.filter = ''; AU.play('fist', { gain: 0.25 }); ev('world:raid:vic:dead'); }, 1350); } opnT(next, 1700); }); }
function raidPunch(next) { var r = W.ryo, g = W.raidGk; if (!g) { next(); return; } var tx = g.x - 46, ty = g.y + 26;
  opnPath(r, rdPath(r.x, r.y, tx, ty, rdAvoid().filter(function (p) { return Math.hypot(p[0] - r.x, p[1] - r.y) > 2; }).concat([[g.x, g.y]])), 420, { run: 1 }, function () { AU.play('fist', { gain: 0.85 }); try { wShake(); } catch (e0) {} var f = document.createElement('div'); f.id = 'opnSlash'; f.className = 'flash'; document.body.appendChild(f); setTimeout(function () { f.remove(); }, 600);
    opnMove([{ s: r, to: RDY.land, sp: 1100 }], function () { AU.play('fist', { gain: 0.4 }); var le = lieEl('ryo', r.x, r.y, 1, r.x > g.x, 1); if (le) { layer.appendChild(le); W.ints.push({ el: le }); W.raidLie = le; r.el.style.visibility = 'hidden'; } opnFace(W.aoi, r.x, r.y); ev('world:raid:punch'); opnT(next, 650); }); }); }
function raidStand(next) { var g = W.raidGk, r = W.ryo; if (g && W.raidLie) { opnPath(g, rdPath(g.x, g.y, r.x + 44, r.y + 50, rdAvoid().filter(function (p) { return Math.hypot(p[0] - r.x, p[1] - r.y) > 2; })), 90, {}, function () { opnFace(g, r.x, r.y); ev('world:raid:over'); next(); }); } else next(); }
function raidOut(next) { var g = W.raidGk, dr = raidSpot('door'); if (!g || !dr) { raidDim(0); next(); return; } var r = W.ryo, to = [dr[0], dr[1] + 30];
  opnPath(g, rdPath(g.x, g.y, to[0], to[1], rdAvoid().filter(function (p) { return Math.hypot(p[0] - r.x, p[1] - r.y) > 2; }).concat([[RDY.land[0], RDY.land[1]]])), 100, {}, function () { opnRm(g); W.raidGk = null; raidDim(0); if (W.raidW) { W.raidW.remove(); W.raidW = null; } ev('world:raid:gouki:out'); next(); }); }
function raidWake(next) { SAVE.sc = SAVE.sc || {}; SAVE.sc.raid = 1; if (!W.rdNoVic) SAVE.sc.rdDead = 'kaede'; save(); fadeBlack(function () { if (W.raidLie) { W.raidLie.remove(); W.raidLie = null; } var r = W.ryo, p = INT.room.wakeP || [r.x, r.y], n = W.intNurse; r.x = p[0]; r.y = p[1]; r.el.style.visibility = ''; place(r, 0); if (n) opnFace(r, n.x, n.y); resetTrail(r.x, r.y, 3); }, function () { ev('world:raid:wake'); next(); }); }
/* the nurse walks to the cot, kneels, checks, draws the sheet over Kaede, and goes back to her spot; nobody wakes */
function raidCheck(next) { var n = W.intNurse, y = W.raidVic; if (!n || !y || !raidOk()) { next(); return; } var home = [n.x, n.y], k = opnK();
  opnPath(n, rdPath(n.x, n.y, 398, 300, rdAvoid().filter(function (p) { return Math.hypot(p[0] - n.x, p[1] - n.y) > 2; })), 100, {}, function () { opnFace(n, RDY.deadX, 230); try { opnNurseKneel(n, 1); } catch (eK) {} ev('world:raid:nurse:check');
    opnT(function () { rdPose(y, 'sheet'); AU.play('tick', { gain: 0.4 }); ev('world:raid:vic:sheet'); }, 1300); opnT(function () { try { opnNurseKneel(n, 0); } catch (eK) {} opnPath(n, rdPath(n.x, n.y, home[0], home[1], rdAvoid().filter(function (p) { return Math.hypot(p[0] - n.x, p[1] - n.y) > 2; })), 90, {}, function () { opnFace(n, W.ryo.x, W.ryo.y); next(); }); }, 2000); }); }
/* if Kaede was already marched to the gym there is no cot victim: Gouki takes what is left of the cot, and the lines say so */
function rdFallbackLines(out) { W.raidVic = null; W.rdBedNext = null; W.rdNoVic = !!(typeof artLostId === 'function' && artLostId('kaede')); if (!W.rdNoVic) return out; ev('world:raid:novic');
  return out.map(function (l) { var t = (l && l[1] && typeof l[1] === 'string') ? l[1] : '';
    if (l && l[0] === '@fn' && (l[1] === raidCheck || l[1] === rdBed)) return null;
    if (l && l[0] === 'kaede' && /wheel kept pulling/.test(t)) return null;
    if (l && l[0] === 'nurse' && /Kaede, bed|never drained you/.test(t)) return null;
    if (/Hoshino Kaede lies under/.test(t)) return ['', '<p class="dim">He stops at the curtained cot. Nobody lies there now. The blanket still holds a dent where someone did.</p>'];
    if (/lays a hand on Kaede/.test(t)) return ['', '<p class="dim">He lays a hand flat on the empty blanket. A last thread of purple light pulls out of it, into his fist, like he is collecting what is left of someone.</p>'];
    if (/kneels by the cot/.test(t)) return null;
    if (l && l[0] === 'ryo' && /Get your hand off her/.test(t)) return ['ryo', '{shout}Get away from that cot!{/shout}', l[2]];
    if (l && l[0] === 'nurse' && /Kaede came in cold/.test(t)) return ['nurse', '{slow}He didn\u2019t come for anyone in this room. He came for what was left of the ones he already took.{/slow}', { mood: 'sad' }];
    if (l && l[0] === 'nurse' && /nothing left in her to wake/.test(t)) return null;
    return l; }).filter(Boolean); }
/* @@GOIKE_RAID_END */
""".replace('__REST__', A['kaede_rest']).replace('__DRAIN__', A['kaede_drain']).replace('__DEAD__', A['kaede_dead']).replace('__SHEET__', A['kaede_sheet'])
t = t[:i] + BLOCK + t[j:]
open(P, 'w', encoding='utf8').write(t); print('ok', len(t))
