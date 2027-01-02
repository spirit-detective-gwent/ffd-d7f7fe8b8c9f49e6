/* SR_BEGIN v6568-staffroom */
(function () { try {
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
var SRG = {"rooms":{"staff":{"n":"Staff Room","w":1536,"h":864,"floor":"tile","first":"S","doors":{"S":{"to":"ent:N","lab":"ENTRANCE"},"W":{"to":"prin:E","lab":"PRINCIPAL"},"N":{"to":"exit2","lab":"BACK DOOR"}},"nx":[1050,1196],"sx":773,"block":[[116,164,364,256],[548,172,832,272],[856,180,1004,274],[1246,160,1424,266],[196,386,498,558],[616,386,918,558],[1036,386,1338,558],[116,684,236,776],[1350,664,1428,776]],"foes":[{"id":"bully3","b":"patrol","p":[557,330],"pts":[[557,330],[557,720]],"say":"Hall pass. Now."},{"id":"bully4","b":"patrol","p":[1300,630],"pts":[[1300,630],[300,630]],"say":"No students in here!"}],"spots":[["timetable",[150,30,400,136],[400,292],"look"],["wboard",[520,26,900,136],[500,300],"look"],["vphead",[550,186,830,270],[690,306],"look"],["cbox",[860,182,1000,272],[930,310],"box"],["tea",[1250,160,1420,264],[1335,302],"look"]]},"prin":{"n":"Principal","w":864,"h":640,"floor":"carpet","first":"E","doors":{"E":{"to":"staff:W","lab":"STAFF ROOM"}},"block":[[116,160,304,254],[556,160,748,254],[326,300,564,390],[196,468,344,544],[366,478,504,534],[526,468,674,544],[106,478,174,560],[686,476,756,560]],"foes":[{"id":"bully2","b":"chair","p":[445,292],"fa":1.5708}],"spots":[["motto",[330,30,534,110],[432,202],"look"],["vdesk",[330,304,560,386],[450,424],"look"],["trophy",[560,164,744,252],[652,288],"look"]]},"ent":{"n":"Entrance","w":1152,"h":576,"floor":"tile2","first":"W","doors":{"W":{"to":"exit","lab":"EXIT"},"N":{"to":"staff:S","lab":"STAFF ROOM"},"E":{"to":"print:W","lab":"PRINT ROOM"}},"nx":[700,846],"block":[[246,160,564,240],[876,160,1044,258],[476,356,704,396],[124,426,176,480],[956,404,1046,476]],"foes":[{"id":"bully1","b":"face","p":[420,268],"fa":-1.5708,"say":"Finders keepers."}],"spots":[["notice",[170,34,410,122],[300,276],"look"],["shoes",[250,168,560,236],[540,274],"look"],["lockers",[880,168,1040,254],[940,292],"look"],["kitS",[960,400,1042,474],[918,440],"kit"],["drop",[476,300,544,366],[510,388],"drop"]]},"print":{"n":"Print Room","w":768,"h":576,"floor":"tile","first":"W","doors":{"W":{"to":"ent:E","lab":"ENTRANCE"}},"block":[[116,162,334,244],[396,160,672,268],[226,330,474,402],[106,426,204,492],[556,366,672,494]],"foes":[{"id":"bully4","b":"face","p":[465,300],"fa":-1.5708,"say":"You need a form for that."}],"spots":[["copier",[540,170,668,262],[604,304],"look"],["ptable",[230,336,470,402],[350,432],"look"],["pcab",[560,370,668,490],[516,432],"stash"],["flyer",[566,264,642,330],[604,348],"flyer"]]}}};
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
  cbox: 'The \u6ca1\u53ce box. Comics, a yo-yo, somebody\u2019s phone charm. The electronics were moved out. A name tag on a cord: ARAI S., 1-B. Confiscated three times.',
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
/* KBS_SR_BEGIN sun3-kboyscript: "searched every room" counting, the clear trigger and the in-engine "he lied" cutscene.
 * Spliced into the SR block by tools/kboy/kboy_script_edits.py. State lives in SAVE.hh: rs {room:1}, clr (cleared), cine (cutscene seen). */
var KB_SP = { staff: 'sr_cbox', prin: 'sr_vdesk', ent: 'sr_lockers', print: 'sr_pcab' }, KB_RN = ['ent', 'staff', 'prin', 'print'];
function kbRsN() { var h = SAVE.hh || {}, r = h.rs || {}; return KB_RN.filter(function (k) { return r[k]; }).length; }
function kbOn() { var h = SAVE.hh; return !!(h && h.key && !h.taught && !h.clr && !h.lost); }
function kbSearched(a) { var k = srRoom(), h = SAVE.hh; if (!k || KB_SP[k] !== a || !kbOn()) return false; if (srChased()) return false; h.rs = h.rs || {}; if (h.rs[k]) return false;
  h.rs[k] = 1; save(); ev('world:sr:searched:' + k); W.tagSig = ''; try { toast('Searched: ' + SRG.rooms[k].n + ' (' + kbRsN() + '/4)'); } catch (e) {} var rn = kbRsN(); setTimeout(function () { try { if (typeof comment === 'function') comment([['ryo', rn >= 4 ? '{quiet}Nobody at all.{/quiet}' : 'Nobody in this room.']]); } catch (e) {} }, 700); /* W2C K-9a */ kbClear(0); return true; }
function kbBanner() { try { if (typeof qBanner === 'function') qBanner('QUEST UPDATED', 'A Game in the Staff Room', 'Bring them back to Sota'); } catch (e) {} W.tagSig = ''; try { if (root.FFF_HH && root.FFF_HH.rebuild) root.FFF_HH.rebuild(); } catch (e2) {} }
function kbClear(delay) { var h = SAVE.hh; if (!h || h.clr || h.taught || !h.own || kbRsN() < 4) return false; h.clr = 1; save(); ev('world:sr:clear'); setTimeout(function () { kbCineWait(0); }, delay | 0); return true; }
function kbCineWait(n) { var h = SAVE.hh; if (!h || h.cine) return; if (!srRoom()) { h.cine = 1; save(); kbBanner(); return; } /* they left the annex first: the turn-in covers it */
  if (W.dlg || W.dgFight || W.cut || srChased()) { if (n < 40) { setTimeout(function () { kbCineWait(n + 1); }, 400); return; } h.cine = 1; save(); kbBanner(); return; }
  kbCine(); }
function kbCine() { var h = SAVE.hh; if (!h || h.cine) return; h.cine = 1; save(); var r = W.ryo, a = W.aoi, sg = W.scGen | 0; ev('world:sr:cine:start');
  W.cut = 1; W.dlg = true; W.path = []; W.arrive = null; try { stickEnd(); } catch (e) {} r.v = 0; r.moving = false; a.v = 0; a.moving = false; cinBars(1);
  try { opnFace(a, r.x, r.y); rdyOn(r, dirTo(r, a.x, a.y)); } catch (e1) {} /* Ryo drops into his ready stance, Aoi turns to him: in-engine sprites, no picture plates */
  var L = root.FFF_HH.kb.cine(), fin = function () { try { rdyOff(r); } catch (e2) {} cinBars(0); W.cut = 0; W.dlg = false; ev('world:sr:cine:end'); kbBanner(); };
  scene(null, L, function () { if ((W.scGen | 0) !== sg) { W.cut = 0; try { rdyOff(r); } catch (e3) {} cinBars(0); return; } fin(); }); }
/* KBS_SR_END */
function srLocked(e) { var msg = beaten('mb_lib') ? 'Staff Room. Locked tight. Only the janitor\u2019s ring opens it.' : (FLAVOR.staff || 'Staff Room. Locked.');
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
  st.textContent = '.wprop.srfly{left:572px;top:268px;width:60px;height:46px;z-index:414;background-image:url(world/sr_flyer.webp?v=' + BUILD + ')}' +
    '.wprop.srfly.srfly-in{animation:srflyin .7s ease-out 1}@keyframes srflyin{0%{transform:translate(4px,-34px) scale(.7);opacity:0}60%{opacity:1}100%{transform:none}}' +
    '.wprop.srcoin{left:494px;top:318px;width:32px;height:18px;z-index:436;background-image:url(world/sr_coin.webp?v=' + BUILD + ')}';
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
  if (L === 'exit' || L === 'exit2') { W.dlg = true; ev('world:sr:out:' + L); intFade(function () { W.dlg = false; W.inRet = SR_OUT[L].slice(); intExit(); /* EXIT-SFX staff: intExit plays it */ }); return; }
  var to = L.split(':'); W.dlg = true; ev('world:sr:door:' + k + ':' + sp.dr + '>' + to[0]);
  intFade(function () { W.dlg = false; srGo(to[0], SRG.rooms[to[0]].DG[to[1]].land); AU.play('door', { gain: 0.45 }); }); }
function srChased() { return !!(W.dgF && W.dgF.some(function (f) { return f.st === 'chase' || f.st === 'alert'; })); }
function srAct(a) { var I = W.inside, D = INT[I.id], sp = D.spots.find(function (s) { return s.id === a; }); if (!sp) return;
  if (sp.dr) { srDoor(sp); return; }
  kbSearched(a); /* kboyscript: the main spot of each room counts as "searched" */
  if (sp.kind === 'kit') { phOpenKit(srS(), SR_KIT, a, 'world:sr:kit:'); /* v6.5.36 kits: no toast by design, phMatAdd floats each material; the live phOpenKit hides W.libKit */
    if (srKitDone(a) && W.libKit) { var ke = W.libKit.el; ke.classList.add('out'); setTimeout(function () { ke.remove(); }, 500); W.libKit = null; } return; }
  var h = SAVE.hh = SAVE.hh || {};
  if (sp.kind === 'box' && !h.clue && !h.own && !h.lost) { if (srChased()) { toast('Not with them on you.'); ev('world:sr:box:chased'); return; }
    h.clue = 1; save(); AU.play('place'); ev('world:sr:clue'); W.dlg = true;
    scene(null, SR_CLUE, function () { W.dlg = false; try { if (typeof qBanner === 'function') qBanner('QUEST UPDATED', 'A Game in the Staff Room', 'Check the paper cabinet in the Print Room'); } catch (e) {} W.tagSig = ''; }); return; }
  if (sp.kind === 'stash' && !h.own && !h.lost) { if (srChased()) { toast('Not with them on you.'); ev('world:sr:stash:chased'); return; } if (root.FFF_HH && root.FFF_HH.pickup) { root.FFF_HH.pickup(); srAfterPickup(); } return; }
  if (sp.kind === 'flyer' && h.own) { var S2 = srS(), first = !S2.flyer; S2.flyer = 1; save(); ev('world:sr:flyer:' + (first ? 'read' : 'again')); W.dlg = true;
    scene(null, [['', '<p class="dim">A page off the copier, still warm. Big block letters:</p>'], ['', '<p class="dim">\u201cSH\u014cNEN SHOWDOWN \u2014 HANDHELD TOURNAMENT. Neon Game Center, across town. Real players only. Bring your own Kitsune BOY.\u201d</p>'],
      ['ryo', first ? 'Nobody sent this. The copier just printed it.' : 'The tournament flyer. Neon Game Center.', { mood: 'neutral' }]].concat(first ? [['aoi', 'Sota\u2019s going to want to see that.', { mood: 'neutral' }]] : []), function () { W.dlg = false; W.tagSig = ''; }); return; }
  if (sp.kind === 'drop' && srDropOn()) { var S3 = srS(); S3.drop = 1; SAVE.items = (SAVE.items | 0) + SR_DROP; save(); try { if (typeof bumpItems === 'function') bumpItems(); hud(); } catch (e) {} AU.play('pickup', { gain: 0.7 });
    if (W.srCoin) { var ce = W.srCoin; ce.classList.add('out'); setTimeout(function () { ce.remove(); }, 400); W.srCoin = null; } W.tagSig = '';
    try { comment([['ryo', '\u00a5' + SR_DROP + ' he dropped. Finders keepers.']]); } catch (e) {} ev('world:sr:drop:' + SR_DROP); return; }
  var t = SR_LOOK[a.slice(3)]; if (t) { if (typeof comment === 'function') comment([['ryo', t]]); /* sun1-faculty: the comment bubble is text-only (showLine uses textContent), so plain text here; the scene fallback keeps the dim narration markup */ else { W.dlg = true; scene(null, [['', '<p class="dim">' + t + '</p>']], function () { W.dlg = false; }); } ev('world:sr:look:' + a); } }
function srTags(id, D) { var out = [], h = SAVE.hh || {};
  D.spots.forEach(function (s) { if (s.dr) return; if (s.kind === 'kit' && srKitDone(s.id)) return; if (s.kind === 'flyer' && !h.own) return; if (s.kind === 'drop' && !srDropOn()) return;
    var srch = !h.lost && ((s.kind === 'box' && !h.clue && !h.own) || (s.kind === 'stash' && !h.own) || (kbOn() && KB_SP[D.sroom] === s.id && !(h.rs && h.rs[D.sroom])));
    out.push({ key: id + ':' + s.id, lab: s.kind === 'drop' ? 'Pick up' : s.kind === 'flyer' && !srS().flyer ? 'Read' : srch ? 'Search' : 'Look', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: LIB_OBJ_R, vm: false, obj: s.r, cls: srch || s.kind === 'drop' || (s.kind === 'flyer' && !srS().flyer) ? ' srch' : '', act: { int: s.id, face: s.face, id: 'int:' + s.id } }); });
  return out; }
var srPop0 = dgPop; dgPop = function () { var I = W.inside; if (I && INT[I.id] && INT[I.id].sroom) { srPop(); return; } return srPop0.apply(this, arguments); };
var srAct0 = dgAct; dgAct = function (a) { var I = W.inside; if (I && INT[I.id] && INT[I.id].sroom) { srAct(a); return; } return srAct0.apply(this, arguments); };
var srTags0 = dgTags; dgTags = function (id, D) { if (D && D.sroom) { var o = srTags(id, D); try { if (root.FFF_HH && root.FFF_HH.tags) o = o.concat(root.FFF_HH.tags()); } catch (e) {} return o; } return srTags0.apply(this, arguments); };
var srSig0 = dgSig; dgSig = function () { var k = srRoom(); if (k) { var S = srS(), h = SAVE.hh || {}; return ':sr' + k + Object.keys(S.kit).join('') + JSON.stringify(S.kit) + (h.own ? 'o' : '') + (h.clue ? 'c' : ''); } return srSig0.apply(this, arguments); };
/* the On-Call Room door plate in the hallway look text */
try { if (typeof HALL_TXT === 'object' && HALL_TXT) HALL_TXT.d5 = 'On-Call Room. Locked. A cup of tea on the nearest desk is still warm.'; } catch (e) {}
root.FFF_SR = { G: SRG, OLD: SR_OLD, door: srDoorGeo, S: srS, key: srKey, go: srGo, enter: srEnter, act: srAct, tags: srTags, LOOK: SR_LOOK, ring: srRing, kb: { n: kbRsN, search: kbSearched, clear: kbClear, cine: kbCine, SP: KB_SP } };
} catch (eSR) { try { console.warn('SR init', eSR); ev('world:sr:err:init:' + (eSR && eSR.message)); } catch (e2) {} } })();
/* SR_END */
/* GLINT_BEGIN sun3-glint */
/* GLINT sun3-glint (Ernest t3436u): a Chained Echoes-style twinkle next to things Ryo can use. NO word tags, NO box highlight.
 * ONE reusable call:  glintAt(x, y, kind, key)   (world px, same space as the tags)  inside a provider registered with glintReg(name, fn).
 * kinds: 'bond' (a bond-point moment or seat), 'gear' (an accessory / headwear is held here), 'kit' (first-aid supplies), 'look' (story-only object, gone once used: glintSeen(key)), 'quest' (GGD-385: the medium-heavy sparkle for the thing an ACTIVE quest objective needs; glintAt promotes any glint whose key is in FFF_GLINT.quest(key,true) or that sits on a quest-marked (qm) tag, and it falls back to light when the objective is done).
 * NEVER on a door (GGD-385, building_check enforces it): doors carry no sparkle, marker or talk bubble.
 * Cost: ONE cached sprite sheet (6 cel frames x 4 kinds, built once, shared as one data URL), a pool of 24 px DOM sparks, no timers, no rAF, no CSS animation, no full-screen layer.
 * It rides tagsFrame() (already per frame). The twinkle is 6 stepped frames over 0.54 s every 2.3-3.0 s per glint (own phase), so ~80% of the time nothing is showing and the DOM is not touched.
 * Only glints on screen and within 700 px of Ryo are shown. Providers run on tagsBuild() and every 0.5 s (a few array writes). Per-frame work: array reads; strings are built only when a step or position changes.
 * Reduced motion: a steady small star (no pulse). */
var GLINT_N = 64, GLINT_CELL = 24, GLINT_NF = 6, GLINT_KN = 6, GLINT_KIND = { bond: 0, gear: 1, kit: 2, look: 3, quest: 4, card: 5 };
/* GGD-385 + v6.7.49 (Erik): ordinary 'look' sparkles stay light; 'quest' (4) and Collector 'card' (5) use bright phone-readable stars (radius ~8.6px, alpha up to 0.95, >=55% duty cycle) */
var GLINT_COL = [['#bff6ee', '#1d6f7a'], ['#ffe49a', '#7a4a10'], ['#c9f8d2', '#1f6a3a'], ['#f1ecff', '#4a3a78'], ['#ffe9a8', '#a8741a'], ['#ffe88a', '#c97a10']]; /* [body, accent] per kind */
var GLINT_RAD = [2.4, 5.2, 8.6, 11, 7.2, 3.2], GLINT_KSC = [0.34, 0.34, 0.34, 0.32, 0.78, 0.78], GLINT_AL = [0.14, 0.3, 0.4, 0.4, 0.28, 0.14], GLINT_QAL = [0.35, 0.7, 0.95, 0.95, 0.7, 0.35];
var GL = { n: 0, x: new Float32Array(GLINT_N), y: new Float32Array(GLINT_N), k: new Uint8Array(GLINT_N), per: new Float32Array(GLINT_N), ph: new Float32Array(GLINT_N), key: new Array(GLINT_N),
  st: new Int8Array(GLINT_N), sx: new Float32Array(GLINT_N), sy: new Float32Array(GLINT_N), vis: new Int8Array(GLINT_N), pk: new Int8Array(GLINT_N), px: new Float32Array(GLINT_N), py: new Float32Array(GLINT_N),
  prov: [], quiet: {}, qk: {}, qt: [], syncT: -9999, box: null, pool: null, sig: -1, drawn: 0, err: 0, rm: false, force: -1, nd: 0 }; /* force: debug / stills only (a fixed twinkle step for every glint) */
try { GL.rm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (eGM) {}
function glintMap() { SAVE.glint = SAVE.glint && typeof SAVE.glint === 'object' ? SAVE.glint : (SAVE.glint = {}); return SAVE.glint; }
function glintHash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
/* THE reusable call. Providers only (it just writes into preallocated arrays). kind: 'bond' | 'gear' | 'kit' | 'look'. key: stable id (look glints are hidden once glintSeen(key)). */
/* Chapter 1 puzzle spots are quest objects and use the silver quest glint. */
var GLINT_CH1_QUEST_PUZZLES = ['dl_archive:crack', 'am_lobby:acrack', 'am_hall:acrack', 'gy_arena:crack', 'sf_booth:lever', 'gy_lockers:seal', 'gy_weight:seal', 'gy_side:seal', 'dl_av:tapes', 'dl_office:keybox', 'dl_copy:crank', 'sr_staff:sr_cbox', 'sr_print:sr_pcab'];
function glintTiersOn() { return !!(W.inside && SAVE.chapter !== 2 && SAVE.chapter !== 3 && !(typeof INT !== 'undefined' && INT[W.inside.id] && INT[W.inside.id].c2) && !(root.FFF_DEP356 && root.FFF_DEP356.inDep && root.FFF_DEP356.inDep())); }
function glintCh1Kind(kd, key) {
  if (kd === 5) return 5;
  if (W.inside.id === 'mainhall' && (key === 'mh:mh_door' || key === 'look:mainhall:mh_door')) return -1;
  var spot = String(key).indexOf('look:' + W.inside.id + ':') === 0 ? String(key).slice(5) : '';
  if (kd === 4 || GL.qk[key] || (spot && GLINT_CH1_QUEST_PUZZLES.indexOf(spot) >= 0)) return 4;
  if (kd === 1 || kd === 2) return 2;
  if (kd === 3 && W.tagL) for (var i = 0; i < W.tagL.length; i++) {
    var t = W.tagL[i]; if (!t || key !== 'look:' + t.key || t.silent) continue;
    if (t.qm) return 4;
    if (t.lab === 'Pick up') return 2;
  }
  return -1;
}
function glintAt(x, y, kind, key) {
  if (GL.n >= GLINT_N) return; var kd = GLINT_KIND[kind]; if (kd == null) kd = 0; key = key || (kind + ':' + Math.round(x) + ',' + Math.round(y));
  if (W.inside && W.inside.id === 'mainhall' && (key === 'mh:mh_door' || key === 'look:mainhall:mh_door')) return;
  if (kd === 3 && glintMap()[key]) return;
  if (glintTiersOn() && kd !== 5) {
    kd = glintCh1Kind(kd, key);
    if (kd < 0) return;
  } else if (kd !== 4 && glintIsQuest(x, y, key)) kd = 4;
  var i = GL.n++, h = glintHash(key); GL.x[i] = x; GL.y[i] = y; GL.k[i] = kd; GL.key[i] = key; GL.per[i] = kd === 5 ? 1800 + (h % 350) : (glintTiersOn() ? (kd === 4 ? 2200 : 4000) : kd === 4 ? 2000 + (h % 500) : 3400 + (h % 1600)); GL.ph[i] = (h >>> 8) % 3400;
}
function glintIsQuest(x, y, key) { /* GGD-385: an active quest objective's target? explicit keys (FFF_GLINT.quest), the tracked objective's own spot in THIS room (GL.qt, refreshed each sync from questTargets), or a quest-marked tag right on it */
  if (GL.qk[key]) return true;
  for (var qi = 0; qi < GL.qt.length; qi++) if (Math.abs(GL.qt[qi][0] - x) < 130 && Math.abs(GL.qt[qi][1] - y) < 130) return true;
  var list = W.tagL; if (list) for (var i = 0; i < list.length; i++) { var t = list[i]; if (t && t.qm && !t.silent && Math.abs((t.ax != null ? t.ax : t.x) - x) < 44 && Math.abs((t.ay != null ? t.ay : t.y) - y) < 70) return true; }
  return false;
}
function glintReg(name, fn) { for (var i = 0; i < GL.prov.length; i++) if (GL.prov[i][0] === name) { GL.prov[i][1] = fn; return; } GL.prov.push([name, fn]); GL.syncT = -9999; }
function glintSeen(key) { if (!key) return; if (typeof LORE_HINTS !== 'undefined' && loreHintHasTable()) { if (String(key).indexOf('look:') === 0) { var ls = String(key).slice(5), li = ls.indexOf(':'); if (li > 0) loreHintExamine(ls.slice(0, li), ls.slice(li + 1)); } else if (String(key).indexOf('mh:') === 0) loreHintExamine('mainhall', String(key).slice(3)); } var m = glintMap(); if (!m[key]) { m[key] = 1; try { save(); } catch (e) {} } GL.syncT = -9999; }
/* story-only spots of a room: tags with no chip and no box, glint only (the old Look / Search / Read pill is gone) */
function glintQuiet(room, ids) { GL.quiet[room] = GL.quiet[room] || {}; var L = (TAGS_IN[room] = TAGS_IN[room] || {}); ids.forEach(function (id) { GL.quiet[room][id] = 1; OBJ[id] = 1; if (!L[id]) L[id] = 1; }); }
function glintPathOn() { try { return !!(STORY && STORY.bond && STORY.bond(SAVE).path); } catch (e) { return false; } }
function glintSpot(id, sid) { var D = INT[id]; if (!D || !D.spots) return null; for (var i = 0; i < D.spots.length; i++) if (D.spots[i].id === sid) return D.spots[i]; return null; }

/* ---------- providers for Chapter One ---------- */
function glintKits(id) { /* first-aid wall kits that still hold a piece, safe-room kits that are not empty, the nurse's white cabinet while a restock waits */
  var w = typeof wkitWallById === 'function' && wkitWallById(id), s, r;
  if (w) { if (wkitIsStocked(id) && !wkitLooted(id)) { var st = w.states && (w.states.ajar || w.states.open_items); if (st && st.world) glintAt(st.world[0] + st.world_size[0] - 5, st.world[1] + 7, 'kit', 'kit:' + id); else glintAt(w.kit[0] + 14, w.kit[1] - 46, 'kit', 'kit:' + id); } return; }
  s = typeof wkitSafeById === 'function' && wkitSafeById(id);
  if (s) { if (!wkitSafeIsEmpty({ id: id, kitId: s.kitId })) { r = s.r || s.cab_world; glintAt(r[2] - 8, r[1] + 8, 'kit', 'kit:' + id); } return; }
  if (id === 'room' && typeof cabHasStock === 'function' && cabHasStock()) { var c = glintSpot('room', 'cabinet'); if (c) glintAt(c.r[2] - 8, c.r[1] + 10, 'kit', 'kit:cabinet'); }
  if (/^sr_/.test(id) && root.FFF_SR && root.FFF_SR.S) { /* Faculty annex first-aid kit (not in the wall-kit table; srKitDone is local to that IIFE) */
    var Sk = root.FFF_SR.S(), D = INT[id], i, s, g; Sk.kit = Sk.kit || {};
    if (D && D.spots) for (i = 0; i < D.spots.length; i++) { s = D.spots[i]; if (s.kind !== 'kit') continue; g = Sk.kit[s.id]; if (!(g != null && !g.length)) glintAt(s.r[2] - 8, s.r[1] + 8, 'kit', 'kit:' + s.id); }
  }
}
var GLINT_GEAR = { dl_archive: ['lampglass', null], am_print: ['phones', 'mb_art'], cf_dining: ['spork', 'mb_cafe'] }; /* the search spots that really hold a piece (Bando's cap and Gouki's ofuda are drops, not spots) */
function glintGear(id) { var g = GLINT_GEAR[id]; if (!g) return; if (g[1] && !beaten(g[1])) return; if (gearGate(g[0]) || !gearOpen(g[0])) return; var sp = glintSpot(id, 'search'); if (sp) glintAt(sp.r[2] - 8, sp.r[1] + 8, 'gear', 'gear:' + g[0]); }
function glintBond(id) { /* once-only bond moments (BX), the Art Wing sketch wall, the six Ch1 sofas: gone once the XP is taken. Needs a bond path (no path = no XP to get) */
  var D = INT[id]; if (!D || !glintPathOn()) return;
  if (id === 'hall') ['fountain', 'notice', 'ext'].forEach(function (sid) { if (SAVE.bx && SAVE.bx['hall:' + sid]) return; var sp = glintSpot('hall', sid); if (sp) glintAt((sp.r[0] + sp.r[2]) / 2, sp.r[1] + 6, 'bond', 'bx:hall:' + sid); });
  if (id === 'am_kiln') { var S = typeof artS === 'function' ? artS() : null; if (S && !(S.e && S.e.sketch)) { var sk = glintSpot(id, 'sketch'); if (sk) glintAt((sk.r[0] + sk.r[2]) / 2, sk.r[1] + 6, 'bond', 'bx:am_kiln:sketch'); } }
  if (typeof SITR === 'object' && SITR[id] && !D.c2 && !(SAVE.sit && SAVE.sit[sitKey()])) { var so = SITR[id].sofa; glintAt(so[2] - 16, so[1] + 2, 'bond', 'sit:' + id); }
}
glintReg('ch1', function () { var I = W.inside; if (!I || SAVE.chapter === 2 || SAVE.chapter === 3) return; glintKits(I.id); glintGear(I.id); glintBond(I.id); });

/* Hide every leftover Look/Search/Read chip and teal near-box in Ch1, and put a look glint on real interactables (vending, training, talk and empty machines stay cue-less). */
var GLINT_HIDE_LAB = { 'Get drink': 1, 'Get food': 1, 'Train': 1, 'Kick Bag': 1, 'Dummy': 1, 'Craft': 1, 'First aid': 1 };
var GLINT_LOOK_LAB = { Look: 1, Search: 1, Read: 1, 'Read letter': 1, Draw: 1, Play: 1, Use: 1, Lift: 1, Dump: 1, Set: 1, Pull: 1, 'Warm-up': 1, 'Take trophy': 1, 'Place trophies': 1, 'Buy lunch': 1, 'Pick up': 1 };
var GLINT_NPC_LAB = { Talk: 1, Help: 1, Challenge: 1, Unplug: 1 };
function glintCh1() { return !!(W.inside && SAVE.chapter !== 2 && SAVE.chapter !== 3); }
function glintIdOf(t) { return (t && t.act && t.act.int) || ''; }
function glintCovered(t) { /* another provider already glints this object (kit / gear / bond / a room that called glintQuiet) */
  var id = glintIdOf(t), I = W.inside;
  if (!id) return false;
  if (/kit/i.test(id) || id === 'cabinet' || id === 'search' || id === 'sketch') return true;
  if (I && I.id === 'hall' && (id === 'fountain' || id === 'notice' || id === 'ext')) return true;
  if (I && GL.quiet[I.id] && GL.quiet[I.id][id]) return true;
  return false;
}
function glintCue(t) { /* 'look' = hide the chip/box and glint; 'hide' = hide only (no glint); null = leave the tag alone */
  if (!glintCh1() || !t || t.silent || t.qm || GLINT_NPC_LAB[t.lab]) return null;
  if (t.fn && !glintIdOf(t)) return null;
  var id = glintIdOf(t), lab = String(t.lab || '');
  if (t.vm || GLINT_HIDE_LAB[lab] || id === 'naid' || id === 'nsoda' || id === 'vsoda' || id === 'vfood' || id === 'tsoda' || id === 'tfood' || id === 'mat' || id === 'tbag' || id === 'tdummy' || id === 'dcart' || (id && /^v_/.test(id))) return 'hide';
  if (GLINT_LOOK_LAB[lab] || t.obj) return glintCovered(t) ? 'hide' : 'look';
  return null;
}
function glintMarkTags(list) {
  if (!glintCh1() || !list) return;
  for (var i = 0; i < list.length; i++) {
    var t = list[i], c = glintCue(t); if (!c) continue; t._glint = c;
    if (!t.obj) { var sp = t.act && W.inside && glintSpot(W.inside.id, t.act.int); t.obj = (sp && sp.r) ? sp.r : [t.ax - 16, t.ay - 40, t.ax + 16, t.ay]; }
  }
}
glintReg('ch1look', function () {
  var I = W.inside; if (!I || !glintCh1()) return;
  var list = W.tagL || [], i, t, r, x, y, tall;
  for (i = 0; i < list.length; i++) {
    t = list[i]; if (t._glint !== 'look') continue;
    r = t.obj; tall = r && (r[3] - r[1] > 120);
    x = r ? (tall ? (r[0] + r[2]) / 2 : r[2] - 8) : t.x;
    y = r ? (tall ? r[1] + 24 : r[1] + 8) : t.y;
    glintAt(x, y, 'look', 'look:' + t.key);
  }
});

/* ---------- the sprite sheet (built once, device resolution) ---------- */
function glintStar(g, cx, cy, R, ink, fill, line) {
  var q = R * 0.17; g.beginPath(); g.moveTo(cx, cy - R); g.quadraticCurveTo(cx + q, cy - q, cx + R, cy); g.quadraticCurveTo(cx + q, cy + q, cx, cy + R); g.quadraticCurveTo(cx - q, cy + q, cx - R, cy); g.quadraticCurveTo(cx - q, cy - q, cx, cy - R); g.closePath();
  if (line) { g.lineWidth = line; g.strokeStyle = ink; g.lineJoin = 'round'; g.stroke(); } g.fillStyle = fill; g.fill();
}
function glintBright(k, ch1) { return ch1 && k !== 5 ? (k === 4 ? GLINT_KN : GLINT_KN + 1) : k; }
function glintSheet(d) {
  var c = document.createElement('canvas'), W0 = GLINT_CELL * d; c.width = W0 * GLINT_NF; c.height = W0 * (GLINT_KN + 2); var g = c.getContext('2d');
  for (var row = 0; row < GLINT_KN + 2; row++) for (var f = 0; f < GLINT_NF; f++) {
    var bright = row >= GLINT_KN, k = bright ? (row === GLINT_KN ? 4 : 2) : row;
    if (bright) {
      var bx = f * W0 + W0 / 2, by = row * W0 + W0 / 2, quest = row === GLINT_KN;
      var br = (quest ? 5.4 * GLINT_RAD[f] / 11 : 4.1) * d;
      g.save(); g.globalAlpha = quest ? [0.32, 0.64, 0.88, 0.88, 0.64, 0.32][f] : 1;
      var halo = g.createRadialGradient(bx, by, 0, bx, by, br * (quest ? 1.35 : 1.45));
      halo.addColorStop(0, quest ? 'rgba(35,28,45,.30)' : 'rgba(40,34,58,.24)'); halo.addColorStop(1, quest ? 'rgba(35,28,45,0)' : 'rgba(40,34,58,0)');
      g.fillStyle = halo; var hr = br * (quest ? 1.35 : 1.45); g.fillRect(bx - hr, by - hr, hr * 2, hr * 2);
      glintStar(g, bx, by, br, quest ? 'rgba(50,55,68,.78)' : 'rgba(50,55,68,.65)', quest ? '#eef3fa' : '#e3eaf3', (quest ? .8 : .65) * d);
      if (quest) {
        glintStar(g, bx, by, br * .46, null, '#fff', 0);
        if (f === 2 || f === 3) glintStar(g, bx + br * .85, by - br * .75, 1.7 * d, 'rgba(50,55,68,.65)', '#f7faff', .5 * d);
      }
      g.restore(); continue;
    }
    var cx = f * W0 + W0 / 2, cy = row * W0 + W0 / 2, R = GLINT_RAD[f] * GLINT_KSC[k] * d, col = GLINT_COL[k], q = (k === 4 || k === 5), al = (q ? GLINT_QAL : GLINT_AL)[f];
    g.save(); g.globalAlpha = al;
    if (q) { var hg = g.createRadialGradient(cx, cy, 0, cx, cy, R * 1.5); hg.addColorStop(0, 'rgba(255,224,140,.55)'); hg.addColorStop(1, 'rgba(255,224,140,0)'); g.fillStyle = hg; g.beginPath(); g.arc(cx, cy, R * 1.5, 0, 6.2832); g.fill(); }
    if (f === 0 || f === GLINT_NF - 1) { g.beginPath(); g.arc(cx, cy, Math.max(0.8 * d, R * 0.42), 0, 6.2832); g.fillStyle = col[0]; g.fill(); g.restore(); continue; }
    glintStar(g, cx, cy, R, null, col[0], 0); glintStar(g, cx, cy, R * 0.45, null, '#fff', 0);
    if (q && (f === 2 || f === 3)) { var o = R * 0.7, s = R * 0.22; [[1, -1], [-1, 1]].forEach(function (p) { glintStar(g, cx + p[0] * o, cy + p[1] * o, s * 1.8, null, '#fff', 0); }); }
    g.restore();
  }
  return c;
}
function glintEnsure() { /* a pool of tiny DOM sparks (24 px each) under #wtags; one shared sprite sheet as a data URL; no full-screen canvas */
  var host = (typeof view !== 'undefined' && view) || document.getElementById('wv') || document.getElementById('world'); if (!host) return false;
  if (!GL.box) { GL.box = document.createElement('div'); GL.box.id = 'wglint'; GL.box.setAttribute('aria-hidden', 'true'); GL.box.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;z-index:13;pointer-events:none';
    var d = Math.min(window.devicePixelRatio || 1, 3), css = document.createElement('style');
    css.textContent = '#wglint i{position:absolute;left:0;top:0;width:' + GLINT_CELL + 'px;height:' + GLINT_CELL + 'px;margin:-' + (GLINT_CELL / 2) + 'px 0 0 -' + (GLINT_CELL / 2) + 'px;pointer-events:none;display:none;background:url(' + glintSheet(d).toDataURL('image/png') + ') 0 0/' + (GLINT_CELL * GLINT_NF) + 'px ' + (GLINT_CELL * (GLINT_KN + 2)) + 'px no-repeat}#wglint.indep i{filter:drop-shadow(0 0 3px rgba(255,235,165,.95)) brightness(1.45)}';
    (document.head || document.documentElement).appendChild(css); GL.pool = []; }
  if (GL.box.parentNode !== host) { var wt = host.querySelector('#wtags'); if (wt && wt.parentNode === host) host.insertBefore(GL.box, wt); else host.appendChild(GL.box); }
  while (GL.pool.length < GL.n) { var e = document.createElement('i'); GL.box.appendChild(e); GL.pool.push(e); GL.vis[GL.pool.length - 1] = -1; GL.px[GL.pool.length - 1] = -9e9; GL.pk[GL.pool.length - 1] = -1; }
  return true;
}
function glintClear() { if (GL.drawn && GL.pool) { for (var i = 0; i < GL.pool.length; i++) if (GL.vis[i] >= 0) { GL.pool[i].style.display = 'none'; GL.vis[i] = -1; } } GL.drawn = 0; GL.sig = -1; }
function glintQuestSpots() { /* GGD-385: the world spots of the ACTIVE tracked objectives that sit in the room Ryo is in (Chapter 2: main + side targets that carry room + x,y); a sparkle within ~130 px of one becomes the medium-heavy quest sparkle, and drops back to light once the objective moves on */
  var out = []; try { if (!W.inside || typeof c2On !== 'function' || !c2On()) return out; var rm = c2Room(), L = typeof questTargets === 'function' ? questTargets(false) : [];
    if (rm) for (var i = 0; i < L.length; i++) { var t = L[i]; if (t && t.room === rm && t.x != null && t.y != null) out.push([t.x, t.y + 40]); } } catch (e) {} return out; }
function glintSync(now) {
  GL.syncT = now; GL.n = 0; GL.qt = glintQuestSpots(); if (W.inside) for (var i = 0; i < GL.prov.length; i++) { try { GL.prov[i][1](); } catch (e) { if (!GL.err) { GL.err = 1; try { ev('world:glint:err:' + GL.prov[i][0] + ':' + (e && e.message)); } catch (e2) {} } } }
  if (GL.pool) for (var j = GL.n; j < GL.pool.length; j++) if (GL.vis[j] >= 0) { GL.pool[j].style.display = 'none'; GL.vis[j] = -1; } /* a glint that is gone (used / collected) disappears at once */
}
function glintFrame() { /* per frame, from tagsFrame: array reads and a few multiplies. DOM is touched only while a twinkle step or its position changes */
  var now = performance.now(); if (now - GL.syncT > 500 || GL.syncT < 0) glintSync(now);
  if (!GL.n || !W.inside || !tagsLive() || W.sit) { glintClear(); return; }
  var S = W.S, cx0 = W.cam.x, cy0 = W.cam.y, vw = W.vw, vh = W.vh, rx = W.ryo.x, ry = W.ryo.y, any = 0, i, sx, sy, dx, dy, st, t, e;
  var inDep = !!(root.FFF_DEP356 && root.FFF_DEP356.inDep && root.FFF_DEP356.inDep());
  var ch1Bright = glintTiersOn();
  for (i = 0; i < GL.n; i++) {
    sx = (GL.x[i] - cx0) * S; sy = (GL.y[i] - cy0) * S; dx = GL.x[i] - rx; dy = GL.y[i] - ry;
    if (sx < -16 || sx > vw + 16 || sy < -16 || sy > vh + 16 || (!inDep && dx * dx + dy * dy > 490000)) st = -1;
    else if (GL.force >= 0) st = GL.force; else if (GL.rm) st = 2; else if (inDep) { t = (now + GL.ph[i]) % 1100; st = 1 + (((t / 275) | 0) % 4); } else { t = (now + GL.ph[i]) % GL.per[i]; st = ch1Bright && GL.k[i] !== 5 ? (GL.k[i] === 4 ? (t < 1200 ? ((t / 200) | 0) : -1) : (t < 2400 ? 3 : -1)) : GL.k[i] === 5 ? (t < 1140 ? ((t / 190) | 0) : -1) : (GL.k[i] === 4 ? (t < 720 ? ((t / 120) | 0) : -1) : (t < 900 ? ((t / 150) | 0) : -1)); }
    GL.st[i] = st; GL.sx[i] = sx; GL.sy[i] = sy; if (st >= 0) any++;
  }
  if (!any && !GL.drawn) return; /* nothing showing, nothing to hide: no DOM work at all (about 80% of the time) */
  if (!glintEnsure()) return; GL.drawn = any ? 1 : 0;
  if (GL.box) GL.box.classList.toggle('indep', inDep);
  for (i = 0; i < GL.n; i++) {
    st = GL.st[i]; e = GL.pool[i];
    if (st < 0) { if (GL.vis[i] >= 0) { e.style.display = 'none'; GL.vis[i] = -1; } continue; }
    if (GL.vis[i] < 0) e.style.display = 'block';
    var drawK = glintBright(GL.k[i], ch1Bright), gscale = 1;
    if (ch1Bright && GL.k[i] !== 5 && GL.k[i] !== 4) {
      var pt = (now + GL.ph[i]) % GL.per[i], pa = GL.force >= 0 || GL.rm ? .56 : .56 * Math.pow(Math.sin(Math.PI * pt / 2400), 2);
      e.style.opacity = pa.toFixed(3); e._glintSmooth = 1;
    } else if (e._glintSmooth) { e.style.opacity = ''; e._glintSmooth = 0; }
    if (GL.vis[i] !== st || GL.pk[i] !== drawK) { if (GL.pk[i] !== drawK) GL.px[i] = -9e9; e.style.backgroundPosition = (-st * GLINT_CELL) + 'px ' + (-drawK * GLINT_CELL) + 'px'; GL.nd++; GL.pk[i] = drawK; }
    GL.vis[i] = st; sx = Math.round(GL.sx[i]); sy = Math.round(GL.sy[i]);
    if (GL.px[i] !== sx || GL.py[i] !== sy || inDep || e._glintScale !== gscale) { GL.px[i] = sx; GL.py[i] = sy; e._glintScale = gscale; e.style.transform = 'translate(' + sx + 'px,' + sy + 'px)' + (inDep ? (GL.k[i] === 4 ? ' scale(1.25)' : ' scale(1.85)') : (gscale !== 1 ? ' scale(' + gscale + ')' : '')); }
  }
}
/* ---------- hooks: ride the existing tag build / frame, keep story-only tags chip-less ---------- */
(function () { try {
  if (root.FFF_GLINT) return;
  try { glintQuiet('hall', ['fountain', 'notice', 'ext']); } catch (eQ) {} /* so the three bond objects are tappable, with no Read chip or box */
  var td0 = tagDefs; tagDefs = function () { var list = td0.apply(this, arguments) || []; try { glintMarkTags(list); } catch (eM) {} return list; };
  /* GGD-386 (Erik, Dec 14, 2026): a door is a regular door: its tap target carries no text label, chip or near-outline (Club Kitsune street door, club exit, back-rooms door, the casino 'Back rooms' door). The tap still works through the spot / tag hit box. */
  var DOOR_QUIET = /(^|:)(ckdoor|exit|door|ca_bk_door)$/, DOOR_QUIET_ROOMS = /^(c2_town:ckdoor|club:exit|back:door|.*:ca_bk_door)$/;
  var td386 = tagDefs; tagDefs = function () { var list = td386.apply(this, arguments) || []; try { list.forEach(function (t) { if (t && t.key && DOOR_QUIET_ROOMS.test(String(t.key)) && DOOR_QUIET.test(String(t.key))) { t.lab = ''; if (!/ quiet/.test(t.cls || '')) t.cls = (t.cls || '') + ' quiet'; t.qm = false; } }); } catch (eQ) {} return list; };
  var tb0 = tagsBuild; tagsBuild = function () { var r = tb0.apply(this, arguments); GL.syncT = -9999; GL.sig = -1; return r; };
  var tf0 = tagsFrame; tagsFrame = function () { var r = tf0.apply(this, arguments); try { glintFrame(); } catch (e) { if (!GL.err) { GL.err = 1; try { ev('world:glint:err:frame:' + (e && e.message)); } catch (e2) {} } } return r; };
  var lb0 = lootBox; lootBox = function (t) { if (t && t._glint) return true; var I = W.inside, id = t && t.act && t.act.int; if (I && id && GL.quiet[I.id] && GL.quiet[I.id][id]) return true; return lb0.apply(this, arguments); };
  var ia0 = intAct; intAct = function (a) { try { var I = W.inside; if (I && a) { glintSeen('look:' + I.id + ':' + a); if (I.id === 'mainhall') glintSeen('mh:' + a); } } catch (eS) {} return ia0.apply(this, arguments); };
  root.FFF_GLINT = { quest: function (key, on) { if (on === false) delete GL.qk[key]; else GL.qk[key] = 1; GL.syncT = -9999; }, at: glintAt, reg: glintReg, seen: glintSeen, quiet: glintQuiet, S: GL, cue: glintCue, sync: function () { glintSync(performance.now()); return GL.n; } };
  ev('world:glint:ready');
} catch (eGL) { try { ev('world:glint:err:init:' + (eGL && eGL.message)); } catch (e9) {} } })();
try { glintReg('gkbar', function () { if (typeof gymRoom !== 'function' || gymRoom() !== 'side' || !gkLive() || gymS().e.sidebolt) return; var e = W.gkSideEl; if (!e || !e.parentNode) return;
  var x = parseFloat(e.style.left), y = parseFloat(e.style.top); glintAt(x + 31, y + 92, 'look', 'gkbar:grip'); glintAt(x - 6, y + 104, 'look', 'gkbar:end'); }); } catch (eGB) {} /* gym-sidebar (Erik t1284u) */
/* GLINT_END */
/* LORE_HINTS_BEGIN */
/* Shared walk-past lore hints. Keyed by room id, then object id. */
/* LORE_HINTS_DATA_BEGIN */
var LORE_HINTS = {
  "dl_foyer": {
    "notice": {
      "ryo": "Someone scribbled all over that notice.",
      "aoi": "Someone wrote under that notice. Take a look."
    }
  },
  "dl_peri": {
    "papers": {
      "ryo": "Somebody really hates today’s headlines.",
      "aoi": "These newspapers have been altered. Look closer."
    }
  },
  "dl_av": {
    "screen": {
      "ryo": "Projector’s still on. Hope it’s worth watching.",
      "aoi": "The projector is still running. See what it shows."
    }
  },
  "dl_carrels": {
    "easel": {
      "ryo": "Somebody left a petition out. Let’s read it.",
      "aoi": "There’s a petition on that easel."
    }
  },
  "dl_office": {
    "journal": {
      "ryo": "Oh, someone’s diary. I’m reading that.",
      "aoi": "A journal was left here. We should read it."
    },
    "armbands": {
      "ryo": "Council armbands. Not my style.",
      "aoi": "Student Council armbands. See what else is in the box."
    },
    "shelf": {
      "ryo": "Binders. Great. Let’s make this quick.",
      "aoi": "Those binders may tell us where the students went."
    }
  },
  "dl_copy": {
    "copier": {
      "ryo": "Copier’s been busy. Let’s see what it printed.",
      "aoi": "There’s a stack of pages by the copier."
    }
  },
  "dl_gallery": {
    "cases": {
      "ryo": "Fancy books behind glass. One case is empty.",
      "aoi": "One of those display cases is empty. Read the label."
    }
  },
  "dl_ante": {
    "ledger": {
      "ryo": "Somebody kept records in here.",
      "aoi": "There’s a ledger here. Read it."
    }
  },
  "dl_safeB": {
    "roster": {
      "ryo": "Committee list. Let’s see who’s on it.",
      "aoi": "The committee roster is here. Check the names."
    }
  }
};
/* LORE_HINTS_DATA_END */
var LH = { inside: null, save: null, used: false, bubble: null, timer: 0 };
function loreHintHasTable() { for (var k in LORE_HINTS) if (Object.prototype.hasOwnProperty.call(LORE_HINTS, k)) return true; return false; }
function loreHintState(create) {
  var h = SAVE.loreHints;
  if (!h || typeof h !== 'object' || Array.isArray(h)) {
    if (!create) return { shown: {}, seen: {} };
    h = SAVE.loreHints = {};
  }
  if (!h.shown || typeof h.shown !== 'object' || Array.isArray(h.shown)) h.shown = {};
  if (!h.seen || typeof h.seen !== 'object' || Array.isArray(h.seen)) h.seen = {};
  return h;
}
function loreHintOwns(b) {
  return !!(b && LH.bubble === b && b.isConnected && LH.content && LH.content.parentNode && LH.content.parentNode.parentNode === b && b.classList.contains('on'));
}
function loreHintClear() {
  if (LH.timer) clearTimeout(LH.timer);
  if (LH.watch) clearInterval(LH.watch);
  if (LH.raf) cancelAnimationFrame(LH.raf);
  if (LH.observer) LH.observer.disconnect();
  LH.watch = 0; LH.raf = 0; LH.observer = null;
  if (LH.bubble) {
    var b = LH.bubble, sv = LH.saved;
    if (sv) {
      var own = !!(LH.content && LH.content.parentNode && LH.content.parentNode.parentNode === b);
      var current = b.style.getPropertyValue('--col'), currentCls = b.classList, wasOn = currentCls.contains('on'), wasGo = currentCls.contains('go');
      if (sv.css == null) b.removeAttribute('style'); else b.setAttribute('style', sv.css);
      delete b.dataset.loreHint; delete b.dataset.speaker;
      if (own) {
        b.className = sv.cls;
        b.classList.remove('on', 'go');
        b.innerHTML = '';
      } else {
        b.classList.remove('lhcomment', 'below');
        b.classList.toggle('on', wasOn); b.classList.toggle('go', wasGo);
        if (wasOn && current) b.style.setProperty('--col', current);
      }
    } else b.remove();
  }
  LH.timer = 0; LH.bubble = null; LH.saved = null; LH.content = null;
}
function loreHintVisit() {
  if (LH.inside !== W.inside || LH.save !== SAVE) {
    loreHintClear(); LH.inside = W.inside; LH.save = SAVE; LH.used = false;
  }
}
function loreHintExamine(room, id) {
  if (!LORE_HINTS[room] || !Object.prototype.hasOwnProperty.call(LORE_HINTS[room], id)) return;
  var h = loreHintState(true), key = room + ':' + id;
  if (!h.seen[key]) { h.seen[key] = 1; try { save(); } catch (e) {} }
  if (LH.bubble && LH.bubble.dataset.loreHint === key) loreHintClear();
}
function loreHintExamined(room, id) {
  var h = loreHintState(false), key = room + ':' + id, g = SAVE.glint || {};
  if (h.seen[key] || g['look:' + key] || (room === 'mainhall' && g['mh:' + id])) return true;
  var D = INT[room], dg = D && D.dg, old = dg && SAVE.dg && SAVE.dg[dg];
  return !!(old && old.e && typeof old.e === 'object' && old.e[id]);
}
function loreHintEnemyNear(r) {
  var L = (W.dgF || []).concat(W.roam || [], W.foes || []);
  if (W.intBul) L.push(W.intBul);
  if (W.dgRelay) L.push(W.dgRelay);
  if (typeof _ch1DragLive !== 'undefined' && _ch1DragLive) Object.keys(_ch1DragLive).forEach(function (k) {
    var d = _ch1DragLive[k]; if (d) { if (d.b1) L.push(d.b1); if (d.b2) L.push(d.b2); }
  });
  for (var i = 0; i < L.length; i++) {
    var q = L[i]; if (!q || q.dead || q.gone || q.lie || q.down || q.st === 'dead' || q.st === 'down' || q.st === 'ko') continue;
    var p = q.s || q;
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') continue;
    if (p.el && (!p.el.isConnected || (p.el.classList && (p.el.classList.contains('out') || p.el.classList.contains('wlie') || p.el.classList.contains('wdown'))))) continue;
    if (Math.hypot(p.x - r.x, p.y - r.y) <= 180) return true;
  }
  return false;
}
function loreHintBlocked() {
  if (typeof aoiDullTalk === 'function') {
    /* The shared comment element must not cause an active lore hint to block itself. */
    var own = LH.bubble && loreHintOwns(LH.bubble) ? LH.bubble : null, dull;
    try {
      if (own) own.classList.remove('on');
      dull = aoiDullTalk();
    } finally {
      if (own) own.classList.add('on');
    }
    if (dull) return true;
  }
  if (typeof finHold === 'function' && finHold()) return true;
  var game = document.getElementById('game');
  if (!W.on || W.dlg || W.busy || W.cut || W.cutRun || W.scr || W.pan || W.paused || W.fading || W.forced || W.runUp || W.lying || W.sit || W.u1WinHold || W.dgFight || W.ambOn || W.gymGouki || W.gkfx || W.bossBusy || W.gymBossBusy) return true;
  if ((game && game.classList.contains('on')) || (root.FFF_KBC && root.FFF_KBC.isOpen && root.FFF_KBC.isOpen())) return true;
  if (typeof bossHoldStill === 'function' && bossHoldStill()) return true;
  var c = document.getElementById('wcomment');
  if (c && c.classList.contains('on') && !loreHintOwns(c)) return true;
  if (document.querySelector('.wsay:not([data-lore-hint])')) return true;
  return !!(W.ryo && loreHintEnemyNear(W.ryo));
}
function loreHintTick(moved) {
  if (!loreHintHasTable()) { if (LH.bubble) loreHintClear(); return false; }
  loreHintVisit();
  if (!W.inside) return false;
  if (LH.bubble) {
    /* An existing line ends when a scene, battle or enemy interrupts it. */
    if (!loreHintOwns(LH.bubble) || loreHintBlocked()) loreHintClear();
    if (LH.bubble && LH.speaker !== (W.aoi && spWho(W.aoi))) loreHintClear();
    return false;
  }
  if (LH.used || !moved || !W.ryo || !W.aoi || !W.aoi.el || !W.aoi.el.isConnected) return false;
  var room = W.inside.id, entries = LORE_HINTS[room], D = INT[room];
  if (!entries || !D) return false;
  var pc = getComputedStyle(W.aoi.el);
  if (pc.display === 'none' || pc.visibility === 'hidden' || +pc.opacity === 0) return false;
  if (loreHintBlocked()) return false;
  var r = W.ryo, h = loreHintState(false), best = null, bestD = 121;
  Object.keys(entries).forEach(function (id) {
    var key = room + ':' + id, sp = (D.spots || []).find(function (q) { return q.id === id; });
    if (!sp || h.shown[key] || loreHintExamined(room, id)) return;
    var dist;
    if (sp.r) {
      var dx = Math.max(sp.r[0] - r.x, 0, r.x - sp.r[2]), dy = Math.max(sp.r[1] - r.y, 0, r.y - sp.r[3]);
      dist = Math.hypot(dx, dy);
    } else if (sp.at) dist = Math.hypot(sp.at[0] - r.x, sp.at[1] - r.y);
    else return;
    if (sp.at) dist = Math.min(dist, Math.hypot(sp.at[0] - r.x, sp.at[1] - r.y));
    if (dist <= 120 && dist < bestD) { best = { id: id, entry: entries[id] }; bestD = dist; }
  });
  if (!best) return false;
  var who = spWho(W.aoi), line = best.entry && best.entry[who];
  if (!line) return false;
  var partner = W.aoi, b = document.getElementById('wcomment');
  if (!b || !root.FFF_LORE_COMMENT_RENDER) return false;
  /* The existing Ryo/Aoi portrait comment bubble, anchored to the speaking partner. */
  var saved = { css: b.getAttribute('style'), cls: b.className };
  root.FFF_LORE_COMMENT_RENDER(who, line);
  b.dataset.loreHint = room + ':' + best.id; b.dataset.speaker = who;
  b.className = 'on lhcomment';
  var color = b.style.getPropertyValue('--col');
  b.style.cssText = 'position:fixed;left:0;top:0;right:auto;transform:none;animation:none;z-index:96;width:max-content;max-width:min(300px,calc(100vw - 20px));box-sizing:border-box;';
  b.style.setProperty('--col', color);
  LH.content = b.querySelector('.line');
  LH.content.style.whiteSpace = 'normal';
  LH.content.style.overflowWrap = 'anywhere';
  var tail = document.createElement('i'); tail.className = 'u1tail'; b.appendChild(tail);
  LH.saved = saved;
  if (!document.getElementById('loreHintCss')) {
    var css = document.createElement('style'); css.id = 'loreHintCss';
    css.textContent = '#wcomment[data-lore-hint] .u1tail{position:absolute;bottom:-6px;left:50%;width:12px;height:12px;background:rgba(10,10,24,.92);transform:translateX(-50%) rotate(45deg);border-right:1px solid rgba(255,255,255,.16);border-bottom:1px solid rgba(255,255,255,.16);pointer-events:none}'
      + '#wcomment[data-lore-hint].below .u1tail{bottom:auto;top:-6px;transform:translateX(-50%) rotate(225deg)}';
    document.head.appendChild(css);
  }
  function pos() {
    if (!loreHintOwns(b)) {
      if (LH.bubble === b) loreHintClear();
      return;
    }
    var target = partner.el, tr = target && target.getBoundingClientRect(), br = b.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
    var tx = tr && tr.width ? tr.left + tr.width * .5 : vw / 2;
    var tyTop = tr && tr.height ? tr.top + tr.height * .04 : vh * .5;
    var tyBot = tr && tr.height ? tr.bottom : vh * .56;
    var bw = br.width, bh = br.height;
    var left = Math.max(10, Math.min(vw - bw - 10, tx - bw / 2));
    var baseBottom = tyTop - 16, bottom = baseBottom;
    [W.ryo && W.ryo.el, W.aoi && W.aoi.el].forEach(function (e) {
      if (!e || !e.isConnected || e === target) return;
      var r = e.getBoundingClientRect(); if (!r.width || !r.height) return;
      var inset = r.width * .22;
      if (left < r.right - inset && left + bw > r.left + inset && r.top < baseBottom && r.bottom > baseBottom - bh) {
        bottom = Math.min(bottom, baseBottom - Math.max(0, Math.min(12, baseBottom - (r.top - 8))));
      }
    });
    var top = bottom - bh, below = false, hudB = 108;
    var ws = document.getElementById('wstat'); if (ws) hudB = Math.max(hudB, ws.getBoundingClientRect().bottom + 10);
    /* If the other hero stands above the speaker, point up to the speaker from below
       rather than covering the other hero. */
    var coversOther = [W.ryo && W.ryo.el, W.aoi && W.aoi.el].some(function (e) {
      if (!e || !e.isConnected || e === target) return false;
      var r = e.getBoundingClientRect(); if (!r.width || !r.height) return false;
      var inset = r.width * .22;
      return left < r.right - inset && left + bw > r.left + inset && r.top < bottom + 8 && r.bottom > top;
    });
    if (coversOther && tyBot + 16 + bh <= vh - 12) {
      top = tyBot + 16; below = true;
    } else if (top < hudB) {
      if (tyBot + 16 + bh <= vh - 12 && tyBot > hudB) { top = tyBot + 16; below = true; }
      else top = hudB;
    }
    top = Math.max(8, Math.min(vh - bh - 12, top));
    b.classList.toggle('below', below);
    b.style.left = Math.round(left) + 'px';
    b.style.setProperty('top', (below ? Math.ceil(top) : Math.floor(top)) + 'px', 'important');
    tail.style.left = Math.round(Math.max(22, Math.min(bw - 22, tx - left))) + 'px';
    LH.raf = requestAnimationFrame(pos);
  }
  LH.bubble = b; LH.speaker = who; LH.used = true;
  loreHintState(true).shown[b.dataset.loreHint] = 1;
  try { save(); } catch (e) {}
  pos();
  LH.observer = new MutationObserver(function () {
    if (LH.bubble === b && !loreHintOwns(b)) loreHintClear();
  });
  LH.observer.observe(b, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  LH.timer = setTimeout(function () { LH.timer = 0; if (LH.bubble === b) loreHintClear(); }, 2500);
  /* Battles stop the world loop, so watch an active bubble separately. */
  LH.watch = setInterval(function () {
    if (LH.bubble !== b || !loreHintOwns(b) || W.inside !== LH.inside || loreHintBlocked() || LH.speaker !== (W.aoi && spWho(W.aoi))) {
      if (LH.bubble === b) loreHintClear();
    }
  }, 100);
  return true;
}
root.FFF_LORE_HINTS = { table: LORE_HINTS, tick: loreHintTick, examine: loreHintExamine, clear: loreHintClear, state: LH };
/* LORE_HINTS_END */
/* LOOKGL_BEGIN */
/* LOOKGL sun3-ch1-candidate (Ernest t3592u): NO generic 'Look' word tags anywhere in Chapter One. The glint pass (GLINT block above) only cued tags tied to a
 * room spot (t.act.int); scripted tags with their own fn kept the text pill ('Look' on the Rail runners, Gouki's honors sheet, the Side Court circle, Saki,
 * the cafeteria conduit, library students...). Here those become the same look glint as the main hall: no chip, no box, a twinkle where the pill was, gone once used.
 * Tap/action still works exactly as before (the tag stays, chip-less, like every other glint tag). Talk / Help / Challenge / story choices are untouched. */
(function () { try {
  if (typeof glintCue !== 'function' || typeof glintMarkTags !== 'function') return;
  var LOOKGL_LAB = { Look: 1, Search: 1, Read: 1, 'Read letter': 1 };
  var cue0 = glintCue;
  glintCue = function (t) { var c = cue0(t); if (c) return c;
    if (!glintCh1() || !t || t.silent || t.qm || !t.fn || glintIdOf(t)) return null;
    return LOOKGL_LAB[String(t.lab || '')] ? 'look' : null; };
  var mark0 = glintMarkTags;
  glintMarkTags = function (list) { mark0(list); if (!glintCh1() || !list) return;
    for (var i = 0; i < list.length; i++) { var t = list[i]; if (t._glint !== 'look' || !t.fn || glintIdOf(t) || t._lookgl) continue;
      t._lookgl = 1; t.obj = [t.x - 16, t.y - 8, t.x + 16, t.y + 24]; /* the glint sits where the pill was (x + 8, y) */
      (function (t, f, k) { t.fn = function () { glintSeen(k); return f.apply(this, arguments); }; })(t, t.fn, 'look:' + t.key); } };
} catch (eLG) { try { ev('world:lookgl:err:' + (eLG && eLG.message)); } catch (e2) {} } })();
/* LOOKGL_END */
/* LKTAP_BEGIN gymnpc (Ernest t4246u): Ch1's scripted look glints (no 'Look' word anywhere; LOOKGL stays as is) answer a touch. Before: their glint box is
 * pointer-events:none, so a tap fell through to walkTo(), which only walked Ryo over (npcTapAt has no action) or nowhere, and the scene never ran.
 * Opt-in per tag with tapBox(): the glint spot or the thing itself (Murata's body, each Rail runner, Gouki's honors sheet, the Side Court circle).
 * A tap there uses it when Ryo is beside it, else walks up and uses it on arrival. A tap on a room spot (the trophy under Murata's feet) stays the spot's.
 * Use / E / A untouched. No chip or label is shown: the tag keeps its LOOKGL glint, nothing else changes on screen. */
function lkBodyBoxes(L) { var o = []; (L || []).forEach(function (q) { if (q && q.el && q.el.parentNode && !q.gone) o.push([q.x - SPH * 0.4, q.y - SPH * 1.08, q.x + SPH * 0.4, q.y]); }); return o; }
function lkIn(r, x, y, pad) { pad = pad || 0; return r && x >= r[0] - pad && x <= r[2] + pad && y >= r[1] - pad && y <= r[3] + pad; }
function lkTapOn(t, x, y) { if (!t || !t.tapBox || !t.fn) return false; if (lkIn(t.obj, x, y, 14)) return true; var B = []; try { B = t.tapBox() || []; } catch (e) {} return B.some(function (r) { return lkIn(r, x, y, 0); }); }
function lkTapGoal(t, x, y) { var B = []; try { B = (t.tapBox && /:n:/.test(t.key)) ? t.tapBox() || [] : []; } catch (e) {} /* a tapped runner / student: walk to the one tapped (just in front of them), not the group's tag point */
  for (var i = 0; i < B.length; i++) { var r = B[i]; if (lkIn(r, x, y, 0)) { var gx = (r[0] + r[2]) / 2, gy = r[3] + 30; if (typeof okAt !== 'function' || okAt(gx, gy)) return [gx, gy]; } } return [t.ax, t.ay]; }
function lkTapAt(x, y) { if (!W.inside || typeof glintCh1 !== 'function' || !glintCh1()) return null; var L = W.tagL || [];
  for (var i = 0; i < L.length; i++) { var t = L[i]; if (t._glint === 'look' && lkTapOn(t, x, y)) return t; } return null; }
(function () { try {
  if (typeof npcTapAt === 'function') { var nta0 = npcTapAt; npcTapAt = function (x, y) { var t = nta0.apply(this, arguments); try { if (t && t.tapBox && !lkTapOn(t, x, y)) return null; } catch (e) {} return t; }; } /* a tap near, not on, Murata / the runners is not theirs (the trophy under her feet keeps its taps) */
  if (typeof walkTo === 'function') { var wk0 = walkTo;
    walkTo = function (x, y, fromTap) { var t = null; if (fromTap && !W.lkIn) { try { t = lkTapAt(x, y); if (t && !/:n:/.test(t.key) && typeof intSpotAt === 'function' && intSpotAt(x, y)) t = null; } catch (e) { t = null; } }
      if (!t) return wk0.apply(this, arguments);
      if (tagsLive() && tagIn(t)) { ev('world:lktap:use:' + t.key); return tagUse(t); }
      var gq = lkTapGoal(t, x, y); W.lkIn = 1; var r; try { r = wk0.call(this, gq[0], gq[1], true); } finally { W.lkIn = 0; }
      if (r !== false) { W.arrive = { tagFn: t.fn, id: 'tag:' + t.key }; ev('world:lktap:walk:' + t.key); return r; }
      return wk0.apply(this, arguments); }; }
} catch (eLK) { try { ev('world:lktap:err:' + (eLK && eLK.message)); } catch (e2) {} } })();
/* LKTAP_END */
/* MAINHALL_BEGIN sun3-mainhall-wire */
/* MAINHALL sun3-mainhall-wire (Ernest t3654u): the Ch1 main building entrance hall, wired into the build (body of tools/mainhall/inject.py; geometry from hall.json, inlined by the injector).
 * Decisions (Ernest t3662u): the front door is OPEN FROM THE START of Chapter One (no Mizuno gate, no pre-Mizuno block; a quiet scene, not a mission); the front cracks stay bright; the soft-block line plays at most once every 6 s; the back door is sealed for good
 * (drag tracks run to the gym); the charm is flavor only; interactables follow the Faculty building (no enemies). No Look-word tags: every object is a look glint (LOOKGL / FFF_GLINT).
 * Engine pieces reused: INT + intGo/intExit/intGrid (the nurse hallway method), actTo, g38gAct (the ryo_gpick crouch), scene(), comment(), SAVE.sc, place().
 * Per frame: ONE comparison (the frame hook in frame(), only while W.inside.id==='mainhall'); no timers, no new animation. */
(function () { try {
  var G = {"n":"Main Building · Entrance Hall","w":560,"h":1560,"stop_y":752,"in":[280,1392,3]};
  var FR = 15; /* world px per grid cell, as the nurse hall */
  INT.mainhall = { id: 'mainhall', n: G.n, w: G.w, h: G.h, src: 'world/mh_hall.webp', cell: FR,
    open: [[64, G.stop_y, 496, 1468], [196, 1460, 364, 1502]],                 /* the walkable half: the stop line is its top edge */
    block: [[60, 1272, 120, 1462], [440, 1272, 500, 1462]],                    /* the cubby bank and the lockers by the doors */
    'in': G['in'], back: G['in'],
    spots: [{ id: 'exit', r: [190, 1446, 370, 1560], at: [280, 1428], face: 0 },
      { id: 'dark', r: [64, 150, 496, G.stop_y], at: [280, G.stop_y + 20], face: 3 },
      { id: 'mh_cubby', r: [60, 1272, 120, 1462], at: [150, 1380], face: 1 },
      { id: 'mh_lock', r: [440, 1272, 500, 1462], at: [410, 1380], face: 2 },
      { id: 'mh_shoes', r: [322, 1316, 382, 1372], at: [352, 1402], face: 3 },   /* the pair of shoes right of the mat, well away from the backpack */
      { id: 'mh_pack1', r: [132, 1308, 190, 1372], at: [186, 1356], face: 1 },
      { id: 'mh_pack2', r: [102, 1188, 164, 1244], at: [170, 1220], face: 1 },
      { id: 'mh_board', r: [8, 696, 56, 768], at: [92, 780], face: 1 },
      { id: 'mh_ex', r: [504, 700, 556, 786], at: [468, 780], face: 2 },
      { id: 'mh_door', r: [4, 1066, 62, 1150], at: [92, 1100], face: 1 }] };
  /* sun3-glint: NO Look/Search/Read chips and no box highlight. The tags stay (tap / walk-up works) but are invisible; a 'look' glint marks each unused object. */
  var MH_IDS = ['mh_cubby', 'mh_lock', 'mh_shoes', 'mh_pack1', 'mh_pack2', 'mh_board', 'mh_ex', 'mh_door'];
  FFF_GLINT.quiet('mainhall', MH_IDS);
  FFF_GLINT.reg('mainhall', function () { if (!(W.inside && W.inside.id === 'mainhall')) return;
    INT.mainhall.spots.forEach(function (s) { if (MH_IDS.indexOf(s.id) < 0 || s.id === 'mh_door') return; /* the locked door stays usable, but has no sparkle */ var r = s.r, tall = (r[3] - r[1]) > 120;
      FFF_GLINT.at(tall ? (r[0] + r[2]) / 2 : r[2] - 6, tall ? r[1] + 36 : r[1] + 6, 'look', 'mh:' + s.id); }); });
  if (typeof TAG_R !== 'undefined') TAG_R.mainhall = 80;
  var MH_LOOK = {
    mh_cubby: ['aoi', 'Half of these are empty. Their shoes ended up on the floor.'],
    mh_lock: ['ryo', 'A charm in the back. No name on it.'],
    mh_lock2: ['ryo', 'Nothing else. Just an empty hook.'],
    mh_shoes: ['ryo', '\u2026They stepped out of these and haven\u2019t come back.'],
    mh_pack1: ['ryo', 'Still packed. They didn\u2019t even go home.'],
    mh_pack2: ['aoi', 'Gym bags. They were already on their way out.'],
    mh_board: ['aoi', 'Club notices for tomorrow. Nobody\u2019s coming.'],
    mh_ex: ['ryo', 'Never pulled. Whatever this was, it wasn\u2019t a fire.'],
    mh_door: ['aoi', 'Locked. Through the glass\u2026 every chair is empty.']
  };
  function mhSay(line) {
    var say = (typeof root !== 'undefined' && root.comment) || (typeof comment === 'function' && comment);
    if (say) say([line]);
    else { W.dlg = true; scene(null, [line[0] ? line : ['', line[1]]], function () { W.dlg = false; }); }
  }
  window.mhLook = function (a) {
    var S = SAVE.sc || (SAVE.sc = {}); FFF_GLINT.seen('mh:' + a); /* a used object stops glinting */
    if (a === 'mh_lock' && !S.mhCharm) { S.mhCharm = 1; save(); W.tagSig = ''; mhSay(MH_LOOK.mh_lock); ev('world:mainhall:look:charm'); return; }
    var line = (a === 'mh_lock' && S.mhCharm) ? MH_LOOK.mh_lock2 : MH_LOOK[a];
    if (!line) return;
    mhSay(line); ev('world:mainhall:look:' + a);
  };
  var _intAct0 = intAct;
  intAct = function (a) {
    if (W.inside && W.inside.id === 'mainhall') {
      if (a === 'exit') { W.dlg = true; intFade(function () { W.dlg = false; intExit(); }); return; }
      if (a === 'dark') { if (!(SAVE.sc || {}).mhSeen) mhStop(); else mhNudge(); return; } /* tapping the dark half walks to the line: the first time that is the scene, after it the soft block */
      mhLook(a); return;
    }
    return _intAct0.apply(this, arguments);
  };
  window.MHX = { stopY: G.stop_y, bag: [236, 800], busy: 0, nudgeT: -1e9, dec: 0 };

  function prop(id, src, x, y, w, h, z) { var e = document.getElementById(id) || document.createElement('i'); e.id = id;
    e.style.cssText = 'position:absolute;left:' + Math.round(x - w / 2) + 'px;top:' + Math.round(y - h) + 'px;width:' + w + 'px;height:' + h + 'px;background:url(' + src + ') center/100% 100% no-repeat;pointer-events:none;z-index:' + (z != null ? z : Math.round(y));
    if (!e.parentNode) layer.appendChild(e); return e; }
  window.mhProps = function (neat) {
    ['mhbag', 'mhheld', 'mhneat'].forEach(function (i) { var o = document.getElementById(i); if (o) o.remove(); });
    if (neat) prop('mhneat', 'world/mh_bag_neat.webp', MHX.bag[0], MHX.bag[1] + 6, 44, 44); else prop('mhbag', 'world/mh_bag.webp', MHX.bag[0], MHX.bag[1], 64, 52);
  };
  window.mhEnter = function () { intGo('mainhall'); mhProps(!!((SAVE.sc || {}).mhSeen)); };
  /* aoi-finisher bag (Erik t1435u): the Main Hall bag props (mhbag / mhheld / mhneat) sit on the shared interior sprite layer (#wisp) and intClear()
     never removed them, so after the Main Hall the bag stayed at its hall spot (236, 800) in every later room: below the 640-tall rooms, in the black.
     Drop them whenever another room loads or the player steps outside; mhEnter() re-adds them after its own intGo('mainhall'). */
  function mhDrop() { ['mhbag', 'mhheld', 'mhneat'].forEach(function (i) { var o = document.getElementById(i); if (o) o.remove(); }); }
  var _mhIntGo = intGo; intGo = function (id) { if (id !== 'mainhall') mhDrop(); return _mhIntGo.apply(this, arguments); };
  var _mhIntExit = intExit; intExit = function () { mhDrop(); return _mhIntExit.apply(this, arguments); };
  /* the front door (main_s): open from the start of Chapter One (t3662u: no beaten('mb_lib') gate); closed again once Chapter One is done and in Ch2 / Ch3. The hooks in entUse / entNear call these. */
  window.mhOpen = function () { return !!(!SAVE.ch1 && SAVE.chapter !== 2 && SAVE.chapter !== 3); };
  window.mhDoorIn = function () { if (W.inside || W.fading) return; W.path = []; W.dlg = true; ev('world:mainhall:enter');
    intFade(function () { W.dlg = false; mhEnter(); try { AU.play('door', { gain: 0.5 }); } catch (eA) {} }); };
  window.mhBack = function () { return [['aoi', 'Sealed shut. The tracks start here.'], ['ryo', '\u2026And they end at the gym.']]; }; /* the back door (main_n): sealed for good */
  var _entNear0 = entNear;
  entNear = function (b, x, y) { if (b === 'main' && mhOpen()) { var m = entOf('main_s'); if (m) return m; } return _entNear0.apply(this, arguments); }; /* tapping the building walks to the front door (open all Chapter One) */

  /* the stop-line scene: actTo (walk), g38gAct (the existing Ch2 crouch/lift sheet), scene() (the existing dialog) */
  window.mhHeld = function (on) { var o = document.getElementById('mhheld'); if (!on) { if (o) o.remove(); return; } var r = W.ryo; prop('mhheld', 'world/mh_bag_held.webp', r.x + 22, r.y - 6, 36, 46, Math.round(r.y) + 2); };
  window.mhStop = function (cb) {
    if (MHX.busy) return; MHX.busy = 1; W.dlg = true; W.path = []; W.arrive = null; var r = W.ryo, a = W.aoi; r.v = 0; sLock(1, 'mainhall'); /* the stick stays locked through the whole beat (the scene frees its own lock between its end and the second crouch) */ ev('world:mainhall:stop:start');
    var seq = [], step = function () { var f = seq.shift(); if (f) f(); };
    seq.push(function () { actTo(r, MHX.bag[0], MHX.bag[1] - 26, 120, function () { r.dir = 0; place(r, 0); actTo(a, MHX.bag[0] + 58, MHX.bag[1] - 20, 120, function () { a.dir = 1; place(a, 0); step(); }); }); });
    seq.push(function () { g38gAct(r, function () { var o = document.getElementById('mhbag'); if (o) o.remove(); mhHeld(1); }, function () { mhHeld(1); step(); }); });
    seq.push(function () { scene(null, [['aoi', 'Their spirits were pulled out here. He walked them to the gym.', { mood: 'neutral' }], ['ryo', '\u2026All of them.', { mood: 'neutral' }],
      ['aoi', 'Don\u2019t go further, Ryo. There\u2019s nothing left to save in here. They\u2019re in the gym.', { mood: 'neutral' }]], function () { step(); }); });
    seq.push(function () { g38gAct(r, function () { mhHeld(0); mhProps(true); }, function () { step(); }); });
    seq.push(function () { SAVE.sc = SAVE.sc || {}; SAVE.sc.mhSeen = 1; save(); W.dlg = false; MHX.busy = 0; sLock(0, 'mainhall'); ev('world:mainhall:stop:done'); if (cb) cb(); });
    step();
  };
  /* the soft block afterwards: one short Aoi line, at most once every 6 s (walking into the line or tapping the dark area) */
  window.mhNudge = function () { var t = performance.now(); if (t - MHX.nudgeT < 6000 || W.dlg) return; MHX.nudgeT = t; scene(null, [['aoi', 'Not that way, Ryo. They\u2019re in the gym.', { mood: 'neutral' }]], function () { W.dlg = false; }); };
  /* the per-frame check: ONE comparison, run from the frame hook beside intDoorsFrame() */
  window.mhFrame = function () { if (W.dlg || MHX.busy) return;
    if (W.ryo.y <= MHX.stopY + 14) { if (!(SAVE.sc || {}).mhSeen) mhStop(); else mhNudge(); } };

  /* overworld decals: two static images in the map layer under the sprites (front-door cracks, drag tracks from the back stoop to the gym). Added once, from the tile loader. */
  window.mhDecals = function () { if (MHX.dec && document.getElementById('mhowT')) return; MHX.dec = 1;
    [['mhowT', 'world/mh_ow_trk.webp', 1280, 900, 420, 1130], ['mhowD', 'world/mh_ow_door.webp', 1290, 2290, 300, 160]].forEach(function (q) {
      if (document.getElementById(q[0])) return;
      var e = document.createElement('img'); e.id = q[0]; e.decoding = 'async'; e.src = q[1]; e.style.cssText = 'position:absolute;left:' + q[2] + 'px;top:' + q[3] + 'px;width:' + q[4] + 'px;height:' + q[5] + 'px;pointer-events:none;z-index:2'; map.insertBefore(e, layer); }); };
  var _tiles0 = tiles;
  tiles = function () { var o = _tiles0.apply(this, arguments); if (!W.inside && !MHX.dec && SAVE.chapter !== 2 && SAVE.chapter !== 3) mhDecals(); return o; };
} catch (eMH) { try { ev('world:mainhall:err:' + (eMH && eMH.message)); } catch (e2) {} } })();
/* MAINHALL_END */
