/* ======================= v6568-staffroom (GGD-107) + sun1-faculty (Erik t990u, approved 4-room build): the Staff Room annex on Staff Walk =======================
 * Four rooms of their own size (rooms.json, painted in-engine by tools/staffroom/paint_annex.py):
 *   staff  Staff Room 1536x864   the confiscation box holds a note: the electronics went to the Print Room (SAVE.hh.clue); 2 desk patrols
 *   prin   Principal's Office    the story crumb (sticky note); a kid in the principal's chair: "Detention. For you."
 *   ent    Staff Entrance        shoe lockers, staff lockers, the first-aid kit; a rummager with his back to you; one unanswered phone ring
 *   print  Print Room            the handheld in the paper cabinet (FFF_HH.pickup); a guy at the copier, back turned
 * Generic dungeon rooms (dg:'staff', deep): the Ch1 roamer awareness / chase / touch-fight loop (dgFrame) runs them, no new loop.
 * Foe beats reuse dgFrame states: 'sr_face' has no branch there, so he holds his facing (and only turns as he notices you); patrols are a
 * fixed ping-pong route. The doors on Staff Walk stay locked until Sota hands Ryo the janitor's key (SAVE.hh.key).
 * Old saves (6 rooms): SR_OLD maps hall/lock -> ent, office/meet -> staff, vp -> prin, copy -> print (restore point, visits, cleared rooms). */
var SRG = /*@@SRG@@*/null;
var SR_OLD = { hall: 'ent', office: 'staff', vp: 'prin', copy: 'print', meet: 'staff', lock: 'ent' };
var SR_OUT = { exit: [2040, 2220, 1], exit2: [2340, 1950, 3] }; /* staff_w / staff_n .out on Staff Walk */
var SR_LOOK = {
  notice: 'Faculty notices. \u201cStaff meeting moved.\u201d \u201cStaff meeting cancelled.\u201d \u201cStaff meeting: do not come.\u201d',
  shoes: 'Teachers\u2019 shoe lockers. Every pair of indoor slippers is still here. Their outdoor shoes are gone.',
  timetable: 'This week\u2019s timetable. Every free period is filled in with the same word, in red: GYM.',
  tea: 'The kettle\u2019s still warm. Six cups poured. Nobody drank them.',
  motto: '\u8aa0\u5b9f \u2014 Sincerity. Somebody\u2019s fixed it crooked.',
  vdesk: 'The Principal\u2019s desk. A sticky note: \u201cCall the Gouki family back.\u201d Underlined three times.',
  copier: 'Still warm. The last copy is a blank page with a fist print in the middle.',
  ptable: 'Stacks of handouts. \u201cWhat to do if a student is acting strangely.\u201d The second page is missing.',
  wboard: 'Meeting notes, half-erased. You can still read: \u201c...the hum... call the nurse...\u201d',
  lockers: 'Staff lockers. One\u2019s open: a tracksuit, a whistle, and a framed photo of a cat.',
  cbox: 'The \u6ca1\u53ce box. Comics, a yo-yo, somebody\u2019s phone charm. The electronics were moved out.',
  vphead: 'The vice principal\u2019s desk, at the head of the room where he can see everyone. His stamp pad is still open. On his desk phone, a sticky note across the receiver: \u201cDON\u2019T ANSWER.\u201d',
  trophy: 'Trophy case. Kendo, judo, a choir prize from 1998. One shelf is empty, and the label under it is scratched off.',
  pcab: 'The paper cabinet. Reams of A4, and an empty shoebox marked \u6ca1\u53ce.' };
var SR_CLUE = [['', '<p class="dim">The \u6ca1\u53ce box. Comics, a yo-yo, a phone charm. No electronics. A note is taped to the lid:</p>'],
  ['', '<p class="dim">\u201cConfiscated electronics moved to the Print Room paper cabinet. Students keep breaking in here. \u2014 Vice Principal\u201d</p>'],
  ['aoi', 'The Print Room. It\u2019s off the entrance.', { mood: 'neutral' }]];
var SR_KIT = { give: ['gauze', 'tape'] };
function srYc(h) { return Math.round(158 + (h - 78 - 158) * 0.465); }
function srDoorGeo(R, d) { var w = R.w, h = R.h, yc = srYc(h);
  if (d === 'W') return { r: [28, yc - 127, 91, yc + 112], at: [110, yc], face: 1, land: [170, yc, 2] };
  if (d === 'E') return { r: [w - 97, yc - 120, w - 27, yc + 112], at: [w - 120, yc], face: 2, land: [w - 180, yc, 1] };
  if (d === 'N') { var cx = Math.round((R.nx[0] + R.nx[1]) / 2); return { r: [R.nx[0] + 7, 7, R.nx[1] - 6, 150], at: [cx, 178], face: 3, land: [cx, 238, 0] }; }
  return { r: [R.sx - 118, h - 64, R.sx + 119, h - 14], at: [R.sx, h - 92], face: 0 /* on the floor just above the gap (the band below is wall) */, land: [R.sx, h - 164, 3] }; }
function srS() { var o = dgS('staff'); o.kit = o.kit || {}; o.v = o.v || {}; o.f = o.f || {};
  if (!o.m4) { o.m4 = 1; /* sun1-faculty: old 6-room visits / cleared rooms -> the 4 rooms */
    var oldF = { hall: 2, office: 2, vp: 1, copy: 1, meet: 1, lock: 1 }, cleared = {};
    Object.keys(oldF).forEach(function (k) { var all = true, any = false; for (var i = 0; i < oldF[k]; i++) { if (o.f['s' + k + i]) any = true; else all = false; } if (any && all) cleared[k] = 1; if (o.v[k]) { o.v[SR_OLD[k]] = 1; } });
    ['hall', 'office', 'vp', 'copy'].forEach(function (k) { if (!cleared[k]) return; var n = SRG.rooms[SR_OLD[k]].foes.length; for (var i = 0; i < n; i++) o.f['s' + SR_OLD[k] + i] = 1; }); }
  return o; }
function srKey() { try { if (root.FFF_HH) root.FFF_HH.S(); } catch (e) {} var h = SAVE.hh; /* hhS() runs the old-save migration first */ return !!(h && (h.key || h.own || h.taught)); }
function srRoom() { var I = W.inside; return I && INT[I.id] && INT[I.id].sroom || null; }
function srK(k) { return SR_OLD[k] || k; }
Object.keys(SRG.rooms).forEach(function (k) { var R = SRG.rooms[k], spots = [], G = {};
  Object.keys(R.doors).forEach(function (d) { var L = R.doors[d].to, g = srDoorGeo(R, d); G[d] = g; spots.push({ id: L === 'exit' || L === 'exit2' ? L : 'g' + d, r: g.r.slice(), at: g.at.slice(), face: g.face, dr: d }); });
  R.DG = G;
  R.spots.forEach(function (s) { spots.push({ id: 'sr_' + s[0], r: s[1].slice(), at: s[2].slice(), face: 3, kind: s[3] }); });
  var first = R.first || Object.keys(R.doors)[0];
  INT['sr_' + k] = { id: 'sr_' + k, n: R.n, w: R.w, h: R.h, src: 'world/sr_' + k + '.webp', cell: 15, dg: 'staff', sroom: k, deep: 1, open: [[100, 155, R.w - 102, R.h - 79]], block: R.block.map(function (r) { return r.slice(); }),
    'in': G[first].land.slice(), back: G[first].land.slice(), spots: spots };
  TAGS_IN['sr_' + k] = {}; });
LV.dg.staff = LV.dg.lib + 1; LV0.dg.staff = LV0.dg.lib + 1; /* a notch above the Library: it comes right after it */
function srGo(k, land, ret) { k = srK(k); var out = !W.inside; intGo('sr_' + k, { at: land || INT['sr_' + k]['in'] }); if (out) W.inRet = (ret || SR_OUT.exit).slice(); W.cool = Math.max(W.cool || 0, 1.4); W.libArm = {}; srPop(); var S = srS(); if (!S.v[k]) { S.v[k] = 1; save(); } ev('world:sr:in:' + k); srBeat(k, out); }
var srRest0 = intRestore; intRestore = function () { var s = SAVE.int; if (s && s.id && /^sr_/.test(s.id) && !W.inside && !(SAVE.chapter === 2 || SAVE.chapter === 3)) {
    var old = s.id.slice(3), k = srK(old), moved = k !== old || !INT[s.id]; /* sun1-faculty: a save in a cut / renamed room resumes at the new room's door */
    if (!INT['sr_' + k]) return srRest0.apply(this, arguments);
    try { srGo(k, moved ? null : [s.x, s.y, s.d | 0], SR_OUT.exit); if (moved) { ev('world:sr:migrate:' + old + '>' + k); save(); } if (!okAt(W.ryo.x, W.ryo.y)) { var p = INT['sr_' + k]['in']; W.ryo.x = p[0]; W.ryo.y = p[1]; resetTrail(p[0], p[1], s.d | 0); camera(true); place(W.ryo); } ev('world:int:restore:sr_' + k); return true; } catch (e) { ev('world:int:restore:fail:' + s.id); return false; } }
  return srRest0.apply(this, arguments); };
function srEnter(side) { var h = SAVE.hh = SAVE.hh || {}; if (!h.ann) { h.ann = 1; save(); try { if (typeof qBanner === 'function') qBanner('QUEST UPDATED', 'A Game in the Staff Room', 'Find the confiscation box in the Staff Room'); } catch (e) {} }
  W.path = []; W.dlg = true; ev('world:sr:enter:' + side);
  intFade(function () { W.dlg = false; if (side === 'N') srGo('staff', SRG.rooms.staff.DG.N.land, SR_OUT.exit2); else srGo('ent', SRG.rooms.ent.DG.W.land, SR_OUT.exit); AU.play('door', { gain: 0.45 }); }); }
function srLocked(e) { var msg = beaten('mb_lib') ? 'Staff Room. Locked tight. The janitor has every key in the school on one ring. Somebody might know where it is.' : (FLAVOR.staff || 'Staff Room. Locked.');
  if (typeof sayLocked === 'function') sayLocked(msg); else toast('\ud83d\udd12 ' + msg); ev('world:locked:staff'); ev('world:ent:no:' + e.id);
  var bk = findPath(W.ryo.x, W.ryo.y, e.out[0], e.out[1]); if (bk && bk.length) { W.path = bk; W.goal = bk[bk.length - 1]; } return false; }
var srEnt0 = entUse; entUse = function (e) { if (e && e.b === 'staff' && !(typeof c2On === 'function' && c2On())) { W.entArm = false; stickEnd(); W.stv = null; W.path = []; W.arrive = null; W.ryo.v = 0; W.ryo.moving = false; ev('world:ent:' + e.id + ':staff');
    if (!srKey()) return srLocked(e);
    if (W.inside || W.fading) return false; if (!(SAVE.hh && SAVE.hh.keyUsed)) { SAVE.hh.keyUsed = 1; save(); toast('\ud83d\udd11 Sota\u2019s key turns. The Staff Room door opens.'); }
    W.entRet = e.out.slice(); srEnter(e.side === 'N' ? 'N' : 'W'); return true; }
  return srEnt0.apply(this, arguments); };
function srOwn() { return !!(SAVE.hh && SAVE.hh.own); }
function srPop() { var I = W.inside, D = INT[I.id], k = D.sroom, R = SRG.rooms[k], S = srS(); W.dgF = []; W.dgRelay = null;
  R.foes.forEach(function (F, i) { var key = 's' + k + i; if (S.f[key]) return; var id = F.id, s = intSprite(IMG[id + '_map'] ? id + '_map' : id, SPH, 'dgfoe'); s.el.classList.add('foe');
    s.x = F.p[0]; s.y = F.p[1]; place(s, 0);
    var f = { key: key, id: id, s: s, hx: F.p[0], hy: F.p[1], tx: null, ty: null, wait: 0.6 + Math.random() * 1.5, st: 'walk', stun: 0, srb: F.b, say: F.say || '' };
    if (F.b === 'patrol') { f.route = F.pts.map(function (q) { return q.slice(); }); f.ri = 0; f.dirR = 1; f.st = 'look'; f.wait = 0.3 + Math.random() * 0.6; f.fa = Math.atan2(F.pts[1][1] - F.pts[0][1], F.pts[1][0] - F.pts[0][0]); f.lk0 = f.fa; }
    else { f.route = [F.p.slice()]; f.st = 'sr_face'; f.fa = F.fa || 0; f.lk0 = f.fa; } /* sr_face: dgFrame has no branch for it, so he holds this facing until he notices you */
    waddle(s, 0, f.fa); W.dgF.push(f); });
  D.spots.forEach(function (s) { if (s.kind === 'kit' && !srKitDone(s.id)) { var kr = s.r; W.libKit = libProp('dl_kit', (kr[0] + kr[2]) / 2, kr[1] + 22, 46, 40, 'lkit'); } });
  if (k === 'print' && srOwn()) srFlyerEl(false); W.srCoin = null; if (k === 'ent' && srDropOn()) srCoinEl();
  if (k === 'print' && !srOwn()) { var e = document.createElement('i'); e.className = 'wprop hhboy'; e.style.cssText = 'left:600px;top:364px;width:28px;height:20px;background-image:url(world/hh_boy.webp?v=' + BUILD + ');z-index:' + (100 + 492); layer.appendChild(e); W.ints.push({ el: e, x: 614, y: 384 }); }
  ev('world:dg:pop:' + I.id + ':' + W.dgF.length); }
/* the small moments: one ring from the Staff Room when you come in; the principal's-chair kid calls you out */
function srRing() { try { var A = root.AUDIO && root.AUDIO.st; if (!A || !A.ctx || !A.sfxOn) return false; var c = A.ctx, t = c.currentTime + 0.05, vol = 0.06 * (A.sfxVol == null ? 1 : A.sfxVol);
    var o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain(); o.type = 'square'; lp.type = 'lowpass'; lp.frequency.value = 1900; g.gain.setValueAtTime(0.0001, t);
    for (var b = 0; b < 2; b++) { var t0 = t + b * 1.3; for (var i = 0; i < 18; i++) o.frequency.setValueAtTime(i % 2 ? 1560 : 1250, t0 + i * 0.05);
      g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.03); g.gain.setValueAtTime(vol, t0 + 0.86); g.gain.linearRampToValueAtTime(0.0001, t0 + 0.9); }
    o.connect(lp); lp.connect(g); g.connect(A.fx || A.master); o.start(t); o.stop(t + 2.3); A.live.push(o); o.onended = function () { var n = A.live.indexOf(o); if (n >= 0) A.live.splice(n, 1); };
    return true; } catch (e) { return false; } } /* one scheduled ring (two trills, 2.2 s), then the oscillator stops: no loop */
function srBark(f, txt) { var b = document.createElement('i'); b.className = 'wgbark srbark'; b.textContent = txt; b.style.left = Math.round(f.s.x) + 'px'; b.style.top = Math.round(f.s.y - 104) + 'px'; layer.appendChild(b); W.ints.push({ el: b }); setTimeout(function () { b.remove(); }, 2200); }
function srBeat(k, fromOut) { var S = srS();
  if (k === 'ent' && fromOut) { var nRing = W.srRingN = (W.srRingN | 0) + 1, first = !S.rang; /* the first time, wait out the key toast + quest banner (a bubble under them never shows) */
    setTimeout(function () { if (srRoom() !== 'ent' || W.srRingN !== nRing) return; if (srRing()) ev('world:sr:ring');
      if (first) setTimeout(function () { if (srRoom() !== 'ent' || W.srRingN !== nRing || W.dlg || W.dgFight) return; S.rang = 1; save(); try { comment([['aoi', 'A phone. Nobody\u2019s picking up.']]); ev('world:sr:ring:line'); } catch (e) {} }, 1500);
      else if (!S.rang2) setTimeout(function () { if (srRoom() !== 'ent' || W.srRingN !== nRing || W.dlg || W.dgFight) return; S.rang2 = 1; save(); try { comment([['ryo', 'Still ringing. Whoever it is really wants somebody to pick up.']]); ev('world:sr:ring:line2'); } catch (e) {} }, 1300); }, first ? 5600 : 1100); } /* added: Ryo's line on the second visit */
  if (k === 'prin') { var kid = (W.dgF || []).find(function (f) { return f.srb === 'chair'; }), aoiFirst = !S.aoiP && !!kid;
    if (aoiFirst) { S.aoiP = 1; save(); setTimeout(function () { if (srRoom() !== 'prin' || W.dlg || W.dgFight) return; try { comment([['aoi', '...Is he sitting in the principal\u2019s chair?']]); ev('world:sr:prin:aoi'); } catch (e) {} }, 350); } /* added: Aoi, first time in */
    if (!kid) return; var n = W.srBarkN = (W.srBarkN | 0) + 1;
    setTimeout(function () { if (srRoom() !== 'prin' || W.srBarkN !== n || W.dgF.indexOf(kid) < 0 || W.dgFight || kid.st === 'chase') return; kid.fa = Math.atan2(W.ryo.y - kid.s.y, W.ryo.x - kid.s.x); waddle(kid.s, 0, kid.fa); srBark(kid, 'Detention. For you.'); AU.play('select', { gain: 0.6 }); ev('world:sr:bark:detention');
      setTimeout(function () { if (srRoom() !== 'prin' || W.srBarkN !== n || W.dgF.indexOf(kid) < 0 || W.dgFight || W.dlg) return; var r = W.ryo; if (losClear(kid.s.x, kid.s.y, r.x, r.y, okAt)) alertOn(kid, W.dgF, 'sight', okAt); else { kid.route = [[kid.s.x, kid.s.y], [595, 288], [600, 432], [300, 432]]; kid.ri = 0; kid.dirR = 1; kid.st = 'look'; kid.wait = 0; kid.path = []; kid.fa = 0; } /* the desk hides you: he gets up and comes round its east end and along the front, then keeps that beat (dgFrame route walk; his cone picks you up on the way) */ ev('world:sr:kid:up'); }, 1500); }, aoiFirst ? 2300 : 900); } }
/* walk-fix liveliness: each annex foe says one line the first time he notices you per visit (hooked on alertOn, no per-frame code) */
var srAlert0 = alertOn; alertOn = function (q) { var r = srAlert0.apply(this, arguments); try { if (q && q.say && !q.said && srRoom() && q.s && q.s.el && q.s.el.parentNode) { q.said = 1; srBark(q, q.say); ev('world:sr:say:' + q.key); } } catch (e) {} return r; };
/* added (Erik-approved walk2 ideas): the copier's tournament flyer after the pickup, the rummager's dropped yen, the enemies' line at fight start */
var SR_DROP = 10;
(function () { if (document.getElementById('srcss')) return; var st = document.createElement('style'); st.id = 'srcss';
  st.textContent = '.wprop.srfly{left:574px;top:272px;width:54px;height:40px;z-index:372;background:#f7f5ee;border:2px solid #2a2430;border-radius:3px;transform:rotate(-7deg);box-shadow:3px 4px 0 rgba(0,0,0,.18);' +
    'background-image:linear-gradient(#2a2430,#2a2430),linear-gradient(#c33,#c33),linear-gradient(#8a8590,#8a8590),linear-gradient(#8a8590,#8a8590);background-size:34px 5px,24px 3px,38px 2px,30px 2px;background-position:9px 6px,14px 15px,7px 23px,11px 29px;background-repeat:no-repeat}' +
    '.wprop.srfly.srfly-in{animation:srflyin .7s ease-out 1}@keyframes srflyin{0%{transform:translate(4px,-34px) rotate(0deg) scale(.7);opacity:0}60%{opacity:1}100%{transform:rotate(-7deg)}}' +
    '.wprop.srcoin{left:404px;top:300px;width:30px;height:16px;z-index:416;background:radial-gradient(ellipse at 35% 40%,#fff6b0 0 18%,#f2c94c 19% 62%,#b8891d 63%);border:2px solid #4a3410;border-radius:50%;box-shadow:9px 5px 0 -2px #e0b23a,9px 5px 0 0 #4a3410}' +
    '.wprop.srcoin.out,.wprop.srfly.out{opacity:0;transition:opacity .35s}';
  document.head.appendChild(st); })(); /* one-shot animations only */
function srDropOn() { var S = srS(); return !!(S.f.sent0 && !S.drop); }
function srFlyerEl(fresh) { if (W.srFly && W.srFly.parentNode) return W.srFly; var e = document.createElement('i'); e.className = 'wprop srfly' + (fresh ? ' srfly-in' : ''); layer.appendChild(e); W.ints.push({ el: e }); W.srFly = e; return e; }
function srCoinEl() { var e = document.createElement('i'); e.className = 'wprop srcoin'; layer.appendChild(e); W.ints.push({ el: e }); W.srCoin = e; return e; }
function srAfterPickup() { var n = 0; (function wait() { if (srRoom() !== 'print') return; if (W.dlg) { if (++n < 40) setTimeout(wait, 400); return; } /* waits out the pickup scene, then stops (no standing loop) */
    setTimeout(function () { if (srRoom() !== 'print' || W.dlg) return; srFlyerEl(true); AU.play('place', { gain: 0.5 }); W.tagSig = ''; try { comment([['ryo', '...The copier just turned itself on.']]); } catch (e) {} ev('world:sr:flyer:out'); }, 900); })(); }
var srAfter0 = dgAfter; dgAfter = function (win, st) { var r = srAfter0.apply(this, arguments); try { var c = st && st.ctx; if (win && c && c.dg === 'staff' && (c.dgks || [c.dgk]).indexOf('sent0') >= 0 && srRoom() === 'ent' && srDropOn() && !W.srCoin) { srCoinEl(); W.tagSig = ''; ev('world:sr:drop:show'); } } catch (e) {} return r; };
var srFight0 = fight; fight = function (grp, boss, ctx) { var f = W.dgFight, self = this, args = arguments;
  if (ctx && ctx.dg === 'staff' && srRoom() && f && f.say && !f.said && f.s && f.s.el) { f.said = 1; srBark(f, f.say); W.busy = true; W.path = []; ev('world:sr:say:fight:' + f.key); /* they always get their line: it shows over him, then the fight */
    setTimeout(function () { W.busy = false; srFight0.apply(self, args); }, 900); return; }
  return srFight0.apply(this, arguments); };
function srKitDone(id) { var g = srS().kit[id]; return g != null && !g.length; }
function srDoor(sp) { var k = srRoom(), R = SRG.rooms[k], L = R.doors[sp.dr].to;
  if (L === 'exit' || L === 'exit2') { W.dlg = true; ev('world:sr:out:' + L); intFade(function () { W.dlg = false; W.inRet = SR_OUT[L].slice(); intExit(); AU.play('door', { gain: 0.45 }); }); return; }
  var to = L.split(':'); W.dlg = true; ev('world:sr:door:' + k + ':' + sp.dr + '>' + to[0]);
  intFade(function () { W.dlg = false; srGo(to[0], SRG.rooms[to[0]].DG[to[1]].land); AU.play('door', { gain: 0.45 }); }); }
function srChased() { return !!(W.dgF && W.dgF.some(function (f) { return f.st === 'chase' || f.st === 'alert'; })); }
function srAct(a) { var I = W.inside, D = INT[I.id], sp = D.spots.find(function (s) { return s.id === a; }); if (!sp) return;
  if (sp.dr) { srDoor(sp); return; }
  if (sp.kind === 'kit') { phOpenKit(srS(), SR_KIT, a, 'world:sr:kit:'); /* v6.5.36 kits: no toast by design, phMatAdd floats each material; the live phOpenKit hides W.libKit */
    if (srKitDone(a) && W.libKit) { var ke = W.libKit.el; ke.classList.add('out'); setTimeout(function () { ke.remove(); }, 500); W.libKit = null; } return; }
  var h = SAVE.hh = SAVE.hh || {};
  if (sp.kind === 'box' && !h.clue && !h.own) { if (srChased()) { toast('Not with them on you.'); ev('world:sr:box:chased'); return; }
    h.clue = 1; save(); AU.play('place'); ev('world:sr:clue'); W.dlg = true;
    scene(null, SR_CLUE, function () { W.dlg = false; try { if (typeof qBanner === 'function') qBanner('QUEST UPDATED', 'A Game in the Staff Room', 'Check the paper cabinet in the Print Room'); } catch (e) {} W.tagSig = ''; }); return; }
  if (sp.kind === 'stash' && !h.own) { if (srChased()) { toast('Not with them on you.'); ev('world:sr:stash:chased'); return; } if (root.FFF_HH && root.FFF_HH.pickup) { root.FFF_HH.pickup(); srAfterPickup(); } return; }
  if (sp.kind === 'flyer' && h.own) { var S2 = srS(), first = !S2.flyer; S2.flyer = 1; save(); ev('world:sr:flyer:' + (first ? 'read' : 'again')); W.dlg = true;
    scene(null, [['', '<p class="dim">A page off the copier, still warm. Big block letters:</p>'], ['', '<p class="dim">\u201cSH\u014cNEN SHOWDOWN \u2014 HANDHELD TOURNAMENT. Neon Game Center, across town. Real players only. Bring your own Kitsune BOY.\u201d</p>'],
      ['ryo', first ? 'Nobody sent this. The copier just printed it.' : 'The tournament flyer. Neon Game Center.', { mood: 'neutral' }]].concat(first ? [['aoi', 'Sota\u2019s going to want to see that.', { mood: 'neutral' }]] : []), function () { W.dlg = false; W.tagSig = ''; }); return; }
  if (sp.kind === 'drop' && srDropOn()) { var S3 = srS(); S3.drop = 1; SAVE.items = (SAVE.items | 0) + SR_DROP; save(); try { if (typeof bumpItems === 'function') bumpItems(); hud(); } catch (e) {} AU.play('pickup', { gain: 0.7 });
    if (W.srCoin) { var ce = W.srCoin; ce.classList.add('out'); setTimeout(function () { ce.remove(); }, 400); W.srCoin = null; } W.tagSig = '';
    try { comment([['ryo', '\u00a5' + SR_DROP + ' he dropped. Finders keepers.']]); } catch (e) {} ev('world:sr:drop:' + SR_DROP); return; }
  var t = SR_LOOK[a.slice(3)]; if (t) { if (typeof comment === 'function') comment([['ryo', t]]); /* sun1-faculty: the comment bubble is text-only (showLine uses textContent), so plain text here; the scene fallback keeps the dim narration markup */ else { W.dlg = true; scene(null, [['', '<p class="dim">' + t + '</p>']], function () { W.dlg = false; }); } ev('world:sr:look:' + a); } }
function srTags(id, D) { var out = [], h = SAVE.hh || {};
  D.spots.forEach(function (s) { if (s.dr) return; if (s.kind === 'kit' && srKitDone(s.id)) return; if (s.kind === 'flyer' && !h.own) return; if (s.kind === 'drop' && !srDropOn()) return;
    var srch = (s.kind === 'box' && !h.clue && !h.own) || (s.kind === 'stash' && !h.own);
    out.push({ key: id + ':' + s.id, lab: s.kind === 'drop' ? 'Pick up' : s.kind === 'flyer' && !srS().flyer ? 'Read' : srch ? 'Search' : 'Look', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: LIB_OBJ_R, vm: false, obj: s.r, cls: srch || s.kind === 'drop' || (s.kind === 'flyer' && !srS().flyer) ? ' srch' : '', act: { int: s.id, face: s.face, id: 'int:' + s.id } }); });
  return out; }
var srPop0 = dgPop; dgPop = function () { var I = W.inside; if (I && INT[I.id] && INT[I.id].sroom) { srPop(); return; } return srPop0.apply(this, arguments); };
var srAct0 = dgAct; dgAct = function (a) { var I = W.inside; if (I && INT[I.id] && INT[I.id].sroom) { srAct(a); return; } return srAct0.apply(this, arguments); };
var srTags0 = dgTags; dgTags = function (id, D) { if (D && D.sroom) { var o = srTags(id, D); try { if (root.FFF_HH && root.FFF_HH.tags) o = o.concat(root.FFF_HH.tags()); } catch (e) {} return o; } return srTags0.apply(this, arguments); };
var srSig0 = dgSig; dgSig = function () { var k = srRoom(); if (k) { var S = srS(), h = SAVE.hh || {}; return ':sr' + k + Object.keys(S.kit).join('') + JSON.stringify(S.kit) + (h.own ? 'o' : '') + (h.clue ? 'c' : ''); } return srSig0.apply(this, arguments); };
/* the On-Call Room door plate in the hallway look text */
try { if (typeof HALL_TXT === 'object' && HALL_TXT) HALL_TXT.d5 = 'On-Call Room. Locked. A cup of tea on the nearest desk is still warm.'; } catch (e) {}
/* hall Yuto (Clearing the Track Lanes) steps aside once that quest is done and his handheld self waits in the Training Room */
var srHS0 = hallStu; hallStu = function () { var row = null, i = -1; try { if (beaten('mb_field') && sqState('sq_yuto').st === 9) { for (var j = 0; j < HSTU.length; j++) if (HSTU[j][1] === 'yuto' && HSTU[j][2] === 'hall') { i = j; break; } if (i >= 0) row = HSTU.splice(i, 1)[0]; } } catch (e) {}
  try { return srHS0.apply(this, arguments); } finally { if (row) HSTU.splice(i, 0, row); } };
root.FFF_SR = { G: SRG, OLD: SR_OLD, door: srDoorGeo, S: srS, key: srKey, go: srGo, enter: srEnter, act: srAct, tags: srTags, LOOK: SR_LOOK, ring: srRing };
