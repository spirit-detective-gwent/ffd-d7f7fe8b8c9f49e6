# Locked #9: outdoor bully scene (BEAT_INTO_LINE). 3 on screen: a lead in front, 2 escorts holding the victim's arms, slow synced
# walk, purple possessed eye glint (a static pseudo-element, no per-foe filter). Round 2 = 2 reinforcements walk in from the gym side when the fight starts. Wider dull-purple
# bubble. Victim pool of 3 (never the same twice in a row). Tone pass: TEND_CONDUIT says crack, not line.
rep(r"""  BEAT_INTO_LINE: { eng: 'He said everyone goes.', delay: 8, esc: 1, say: ['Walk.', 'On your feet.', 'He said everyone goes.', 'Up.'], vic: ['I was going\u2026 I was going.'], tell: 'Up.', walk: ['Walk.', 'Keep walking.', 'He said everyone goes.'], freed: 'I was going. My legs just wouldn\u2019t move.' },""",
    r"""  BEAT_INTO_LINE: { eng: 'You\u2019re on the list too.', delay: 8, esc: 2, say: ['Gouki wants him.'], vic: ['My legs won\u2019t stop\u2026'], tell: 'Gouki wants him.', walk: ['Keep walking.', 'Everyone goes to Gouki.', 'Don\u2019t fight it.'], freed: 'I couldn\u2019t stop walking. Like something had my legs.' },""", tag='V9')
rep(r"""TEND_CONDUIT: { eng: 'Leave the line alone.', delay: 10, esc: 1, say: ['Keep it open.', 'He laid this.',""",
    r"""TEND_CONDUIT: { eng: 'Leave the crack alone.', delay: 10, esc: 1, say: ['Keep it open.', 'He opened this.',""", tag='V9')
rep(r"""  } else if (type === 'BEAT_INTO_LINE') {
    L = layout0(sp, 'STAGED_FIGHT', R); L.say = T.say;
    for (i = L.m.length - 1; i >= 0; i--) if (L.m[i].who === 'hurt') { w = L.m.splice(i, 1)[0]; L.stu = { x: w.x, y: w.y, fa: Math.PI, cower: 1 }; }""",
    r"""  } else if (type === 'BEAT_INTO_LINE') { /* ch1-script #9: lead in front (toward the gym), the victim, an escort on each arm */
    L = { m: [], props: [], stu: null, cour: null, say: T.say, kind: type };
    var cb = Math.cos(ga), sb = Math.sin(ga);
    L.stu = { x: x, y: y + 6, fa: ga, cower: 1 };
    L.m.push({ x: x + cb * 44, y: y + 6 + sb * 30, a: { k: 'idle', fa: ga }, who: 'bully1' });
    L.m.push({ x: x - sb * 22, y: y + 7 + cb * 15, a: { k: 'idle', fa: ga }, who: 'bully2' });
    L.m.push({ x: x + sb * 22, y: y + 7 - cb * 15, a: { k: 'idle', fa: ga }, who: 'bully3' });""", tag='V9')
rep(r"""if (L.stu) scn.stu = person(L.stu, sp);""",
    r"""if (L.stu) scn.stu = (type === 'BEAT_INTO_LINE' && typeof owVicPerson === 'function' && owVicPerson(L.stu)) || person(L.stu, sp);""", tag='V9')
rep(r"""bubbleOn(q.s, scn.say[Math.floor(rnd() * scn.say.length)]); scn.sayT = 3.5 + rnd() * 3; }""",
    r"""owBub(q.s, scn.say[Math.floor(rnd() * scn.say.length)], 2200); scn.sayT = 3.5 + rnd() * 3; }""", tag='V9')
rep(r"""if (typeof bubbleOn === 'function') bubbleOn(ld.s, tk.T.tell);""", r"""owBub(ld.s, tk.T.tell, 2000);""", tag='V9')
rep(r"""function owBub(s, t, ms) { try { var b = document.createElement('div'); b.className = 'wbub2';""",
    r"""function owBub(s, t, ms) { try { var b = document.createElement('div'); b.className = 'wbub2' + (t && t.length > 2 ? ' owtalk' : ''); /* ch1-script #9: wide dull-purple bubble */""", tag='V9')
rep(r"""function bubbleOn(s, t) { var b = document.createElement('div'); b.className = 'wbub2';""",
    r"""function bubbleOn(s, t) { var b = document.createElement('div'); b.className = 'wbub2' + (t && t.length > 2 ? ' owwide' : ''); /* ch1-script #9: a word never wraps one per line */""", tag='V9')
rep(r""".wbub2{position:absolute;z-index:5000;width:26px;""",
    r""".wbub2.owwide,.wbub2.owtalk{width:max-content;max-width:210px;min-width:40px;height:auto;margin:-36px 0 0 0;translate:-50% 0;padding:5px 10px;border-radius:10px;font:800 13px/1.25 system-ui,sans-serif;color:#222;white-space:nowrap;text-align:center}
.wsp.oweye::after{content:'';position:absolute;left:50%;top:13%;width:30px;height:12px;margin-left:-15px;border-radius:50%;background:radial-gradient(circle at 36% 50%,#f0d8ff 0 1.2px,rgba(179,107,255,.85) 2.4px,transparent 5px),radial-gradient(circle at 64% 50%,#f0d8ff 0 1.2px,rgba(179,107,255,.85) 2.4px,transparent 5px),radial-gradient(ellipse at 50% 50%,rgba(150,80,255,.35),transparent 70%);pointer-events:none} /* ch1-script #9: possessed eye glint, no filter (cheap on roamers) */
.wbub2.owtalk{background:#4d3d63;color:#efe6ff;box-shadow:0 0 0 1.5px #8c76ad,0 2px 0 #000}
.wbub2{position:absolute;z-index:5000;width:26px;""", tag='V9')
rep(r"""/*OWDREAD_END*/
c1eGroupsTick = director;""", r"""/* ---- ch1-script #9 (BEAT_INTO_LINE) ---- */
['owv_girl', 'owv_boy'].forEach(function (k) { ['walk', 'idle', 'cower', 'map'].forEach(function (p) { if (!IMG[k + '_' + p]) IMG[k + '_' + p] = 'world/' + k + '_' + p + '.webp?v=' + BUILD; }); SHC[k + '_walk'] = 8; SHC[k + '_idle'] = 4; SHC[k + '_cower'] = 4; if (typeof BW_IDS === 'object' && BW_IDS) BW_IDS[k] = 1; });
var OW_VIC = { cafe_stu: { line: 'My legs won\u2019t stop\u2026', lead: 'Gouki wants him.' }, owv_girl: { line: 'Please\u2026 I don\u2019t want to go in there.', lead: 'Gouki wants her.' }, owv_boy: { line: 'I didn\u2019t do anything. Why me?', lead: 'Gouki wants him.' } };
function owVicPerson(o) { /* a pool of 3, never the same one twice in a row */
  var keys = Object.keys(OW_VIC).filter(function (k) { return IMG[k + '_map'] && k !== SAVE.owLV; }); if (!keys.length) return null;
  var pick = root.FFF_OWV && OW_VIC[root.FFF_OWV] ? root.FFF_OWV : keys[Math.floor(rnd() * keys.length)], s; SAVE.owLV = pick;
  s = sprite(pick + '_map', false); s.src = pick + '_map'; s.x = o.x; s.y = o.y; s.id = pick; s.c1xStu = 1; s.owVic = pick;
  s.el.classList.add('hstu'); s.el.dataset.npc = pick; s.el.dataset.cel = '1'; s.el.style.pointerEvents = 'none';
  s.bw = pick + '_walk'; s.sheet = pick + '_walk'; place(s, 0);
  celLoop(s, pick + '_cower', rowOf(o.fa), { ms: 240 }); evx('vic:' + pick); return s; }
var owSpawnB = spawn;
spawn = function (sp, type, force) { var scn = owSpawnB.apply(this, arguments); if (!scn || type !== 'BEAT_INTO_LINE' || !scn.tk) return scn;
  var V = OW_VIC[(scn.stu && scn.stu.owVic) || 'cafe_stu'] || OW_VIC.cafe_stu;
  scn.tk.T = Object.assign({}, scn.tk.T, { vic: [V.line], tell: V.lead, say: [V.lead] }); scn.say = [V.lead];
  scn.mem.forEach(function (q) { if (q.s && q.s.el) q.s.el.classList.add('oweye'); }); return scn; };
var owWalkB0 = owWalk;
owWalk = function (scn, M, dt) { if (scn.type !== 'BEAT_INTO_LINE') return owWalkB0.apply(this, arguments);
  var tk = scn.tk, lead = tk.lead, s = lead.s, ok = typeof walkableAt === 'function' ? walkableAt : function () { return true; };
  lead.path = tk.path; var px = s.x, py = s.y, mv = stepAlong(lead, OW.SPD * 0.72 * dt); /* slow, synced march */
  if (mv > 0.2) lead.fa = Math.atan2(s.y - py, s.x - px); lead.fa0 = lead.fa; lead.hx = s.x; lead.hy = s.y; waddle(s, mv, lead.fa);
  var h = lead.fa, cs = Math.cos(h), sn = Math.sin(h), vx = s.x - cs * 40, vy = s.y - sn * 28; if (!ok(vx, vy)) { vx = s.x; vy = s.y; }
  if (tk.vic && tk.vic.el) { owStep(tk.vic, vx, vy, OW.SPD * 1.05, dt, h); vx = tk.vic.x; vy = tk.vic.y; }
  tk.esc.forEach(function (q, i) { if (M.indexOf(q) < 0 || !q.s) return; var side = (i % 2 ? 1 : -1) * 22, tx = vx - sn * side, ty = vy + cs * side * 0.7 + 1; if (!ok(tx, ty)) { tx = vx; ty = vy + 1; }
    owStep(q.s, tx, ty, OW.SPD * 1.1, dt, h); q.fa = h; q.fa0 = h; q.hx = q.s.x; q.hy = q.s.y; });
  scn.sp.at = [s.x, s.y]; scn.pos = scn.sp.at; scn.bb = [s.x - 130, s.y - 140, s.x + 130, s.y + 50];
  tk.vt -= dt; if (tk.vt <= 0 && tk.vic && visible(s.x, s.y, 30) && !W.dlg && !W.busy) { var vl = tk.T.vic; owBub(tk.vic, vl[Math.floor(rnd() * vl.length)], 2400); tk.vt = 5 + rnd() * 3; }
  if (!path0(lead) || (typeof gymEnergyDist === 'function' && gymEnergyDist(s.x, s.y) < OW.ARRIVE)) owArrive(scn, M); };
/* round 2: when the fight starts, 2 more walk in from the gym side; they are the second wave (3 then 2) */
var owGS0 = gangSplit;
gangSplit = function (n) { if (W.owR2 && n === 5) { W.owR2 = 0; return [3, 2]; } return owGS0(n); };
var owStartB = c1eStart;
c1eStart = function (q) { var s = sceneOf(q); if (!s || s.type !== 'BEAT_INTO_LINE' || s.r2 || owAlive(s).length !== 3) return owStartB.apply(this, arguments);
  s.r2 = 1; var c = [0, 0]; owAlive(s).forEach(function (m) { c[0] += m.s.x / 3; c[1] += m.s.y / 3; });
  var ga = owGymAng(c[0], c[1]), ok = typeof walkableAt === 'function' ? walkableAt : function () { return true; }, grp = q.grpO, R2 = [];
  [-1, 1].forEach(function (sd, i) { var d = 190, x, y; for (; d > 60; d -= 30) { x = c[0] + Math.cos(ga) * d - Math.sin(ga) * sd * 26; y = c[1] + Math.sin(ga) * d * 0.8 + Math.cos(ga) * sd * 18; if (ok(x, y)) break; }
    var tx = c[0] + Math.cos(ga) * 70 - Math.sin(ga) * sd * 30, ty = c[1] + Math.sin(ga) * 50 + Math.cos(ga) * sd * 20; if (!ok(tx, ty)) { tx = x; ty = y; }
    var m = packMember(i ? 'bully4' : 'bully2', x, y, { pack: s.id, st: 'talk', fa: ga + Math.PI, lv: q.lv }); m.talk = 1; m.fixed = 1; m.c1x = s.id; m.act = 'c1x'; m.c1xA = { k: 'idle', fa: ga + Math.PI };
    if (grp) { m.grpO = grp; grp.mem.push(m); } s.mem.push(m); m.s.el.classList.add('oweye'); R2.push([m, tx, ty]); });
  W.owR2 = 1; evx('r2:' + s.sp.id); var t0 = performance.now(), last = t0;
  (function step(now) { var dt = Math.min(0.05, (now - last) / 1000); last = now; R2.forEach(function (e) { if (e[0].s && e[0].s.el) owStep(e[0].s, e[1], e[2], OW.SPD * 0.8, dt, Math.atan2(W.ryo.y - e[0].s.y, W.ryo.x - e[0].s.x)); }); if (now - t0 < 1900) requestAnimationFrame(step); })(t0);
  var ban0 = root.FFF_C1E_BAN_MS; root.FFF_C1E_BAN_MS = ban0 != null ? ban0 : 1900; try { return owStartB.apply(this, arguments); } finally { if (ban0 == null) delete root.FFF_C1E_BAN_MS; else root.FFF_C1E_BAN_MS = ban0; } };
/*OWDREAD_END*/
c1eGroupsTick = director;""", tag='V9')
