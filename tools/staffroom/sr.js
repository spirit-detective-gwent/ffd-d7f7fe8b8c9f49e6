/* ======================= v6568-staffroom (GGD-107, Erik t914u / t919u / t921u): the Staff Room annex on Staff Walk =======================
 * Six rooms (entry hall, faculty office, VP office, copy room, meeting room, staff locker room), 1152x864 each, painted in-engine by
 * tools/staffroom/paint_annex.py from rooms.json. They are generic dungeon rooms (dg:'staff', deep) so the existing Ch1 roamer
 * awareness / chase / touch-fight loop (dgFrame) runs them: no new loop. The doors on Staff Walk stay locked until Sota hands Ryo the
 * janitor's key (SAVE.hh.key). The faculty office confiscation box holds the handheld (FFF_HH.pickup). One first-aid kit (lockers). */
var SRG = /*@@SRG@@*/null;
var SR_DOOR = { W: { id: 'gW', r: [28, 323, 91, 562], at: [110, 450], face: 1, land: [170, 450, 2] }, E: { id: 'gE', r: [1055, 330, 1125, 562], at: [1032, 450], face: 2, land: [972, 450, 1] },
  N: { id: 'gN', r: [506, 7, 640, 150], at: [573, 178], face: 3, land: [573, 238, 0] }, S: { id: 'gS', r: [453, 800, 690, 850], at: [571, 828], face: 0, land: [571, 700, 3] } };
var SR_OUT = { exit: [2040, 2220, 1], exit2: [2340, 1950, 3] }; /* staff_w / staff_n .out on Staff Walk */
var SR_FOES = ['bully1', 'bully2', 'bully3', 'bully4'];
var SR_LOOK = {
  notice: 'Faculty notices. \u201cStaff meeting moved.\u201d \u201cStaff meeting cancelled.\u201d \u201cStaff meeting: do not come.\u201d',
  shoes: 'Teachers\u2019 shoe lockers. Every pair of indoor slippers is still here. Their outdoor shoes are gone.',
  timetable: 'This week\u2019s timetable. Every free period is filled in with the same word, in red: GYM.',
  tea: 'The kettle\u2019s still warm. Six cups poured. Nobody drank them.',
  motto: '\u8aa0\u5b9f \u2014 Sincerity. Somebody\u2019s fixed it crooked.',
  vdesk: 'The Vice Principal\u2019s desk. A sticky note: \u201cCall the Gouki family back.\u201d Underlined three times.',
  copier: 'Still warm. The last copy is a blank page with a fist print in the middle.',
  ptable: 'Stacks of handouts. \u201cWhat to do if a student is acting strangely.\u201d The second page is missing.',
  wboard: 'Meeting notes, half-erased. You can still read: \u201c...the hum... call the nurse...\u201d',
  lockers: 'Staff lockers. One\u2019s open: a tracksuit, a whistle, and a framed photo of a cat.',
  cbox: 'A box marked \u6ca1\u53ce. Confiscated. Comics, a yo-yo, somebody\u2019s phone charm.' };
var SR_KIT = { give: ['gauze', 'tape'] };
function srS() { var o = dgS('staff'); o.kit = o.kit || {}; o.v = o.v || {}; return o; }
function srKey() { try { if (root.FFF_HH) root.FFF_HH.S(); } catch (e) {} var h = SAVE.hh; /* hhS() runs the old-save migration first */ return !!(h && (h.key || h.own || h.taught)); }
function srRoom() { var I = W.inside; return I && INT[I.id] && INT[I.id].sroom || null; }
Object.keys(SRG.rooms).forEach(function (k) { var R = SRG.rooms[k], spots = [];
  R.doors.forEach(function (d) { var L = R.link[d], D = SR_DOOR[d], id = L === 'exit' || L === 'exit2' ? L : D.id; spots.push({ id: id, r: D.r.slice(), at: D.at.slice(), face: D.face, dr: d }); });
  R.spots.forEach(function (s) { spots.push({ id: 'sr_' + s[0], r: s[1].slice(), at: s[2].slice(), face: 3, kind: s[3] }); });
  var first = R.doors[0];
  INT['sr_' + k] = { id: 'sr_' + k, n: R.n, w: 1152, h: 864, src: 'world/sr_' + k + '.webp', cell: 15, dg: 'staff', sroom: k, deep: 1, open: [[100, 155, 1050, 785]], block: R.block.map(function (r) { return r.slice(); }),
    'in': SR_DOOR[first].land.slice(), back: SR_DOOR[first].land.slice(), spots: spots };
  TAGS_IN['sr_' + k] = {}; });
LV.dg.staff = LV.dg.lib + 1; LV0.dg.staff = LV0.dg.lib + 1; /* a notch above the Library: it comes right after it */
function srGo(k, land, ret) { var out = !W.inside; intGo('sr_' + k, { at: land || INT['sr_' + k]['in'] }); if (out) W.inRet = (ret || SR_OUT.exit).slice(); W.cool = Math.max(W.cool || 0, 1.4); W.libArm = {}; srPop(); var S = srS(); if (!S.v[k]) { S.v[k] = 1; save(); } ev('world:sr:in:' + k); }
var srRest0 = intRestore; intRestore = function () { var s = SAVE.int; if (s && s.id && /^sr_/.test(s.id) && INT[s.id] && !W.inside && !(SAVE.chapter === 2 || SAVE.chapter === 3)) { try { srGo(INT[s.id].sroom, [s.x, s.y, s.d | 0], SR_OUT.exit); if (!okAt(W.ryo.x, W.ryo.y)) { var p = INT[s.id]['in']; W.ryo.x = p[0]; W.ryo.y = p[1]; resetTrail(p[0], p[1], s.d | 0); camera(true); place(W.ryo); } ev('world:int:restore:' + s.id); return true; } catch (e) { ev('world:int:restore:fail:' + s.id); return false; } } return srRest0.apply(this, arguments); };
function srEnter(side) { var h = SAVE.hh = SAVE.hh || {}; if (!h.ann) { h.ann = 1; save(); try { if (typeof qBanner === 'function') qBanner('QUEST UPDATED', 'A Game in the Staff Room', 'Find the confiscation box in the faculty office'); } catch (e) {} }
  W.path = []; W.dlg = true; ev('world:sr:enter:' + side);
  intFade(function () { W.dlg = false; if (side === 'N') srGo('office', SR_DOOR.N.land, SR_OUT.exit2); else srGo('hall', SR_DOOR.W.land, SR_OUT.exit); AU.play('door', { gain: 0.45 }); }); }
function srLocked(e) { var msg = beaten('mb_lib') ? 'Staff Room. Locked tight. The janitor has every key in the school on one ring. Somebody might know where it is.' : (FLAVOR.staff || 'Staff Room. Locked.');
  if (typeof sayLocked === 'function') sayLocked(msg); else toast('\ud83d\udd12 ' + msg); ev('world:locked:staff'); ev('world:ent:no:' + e.id);
  var bk = findPath(W.ryo.x, W.ryo.y, e.out[0], e.out[1]); if (bk && bk.length) { W.path = bk; W.goal = bk[bk.length - 1]; } return false; }
var srEnt0 = entUse; entUse = function (e) { if (e && e.b === 'staff' && !(typeof c2On === 'function' && c2On())) { W.entArm = false; stickEnd(); W.stv = null; W.path = []; W.arrive = null; W.ryo.v = 0; W.ryo.moving = false; ev('world:ent:' + e.id + ':staff');
    if (!srKey()) return srLocked(e);
    if (W.inside || W.fading) return false; if (!(SAVE.hh && SAVE.hh.keyUsed)) { SAVE.hh.keyUsed = 1; save(); toast('\ud83d\udd11 Sota\u2019s key turns. The Staff Room door opens.'); }
    W.entRet = e.out.slice(); srEnter(e.side === 'N' ? 'N' : 'W'); return true; }
  return srEnt0.apply(this, arguments); };
function srPop() { var I = W.inside, D = INT[I.id], k = D.sroom, R = SRG.rooms[k], S = srS(); W.dgF = []; W.dgRelay = null;
  R.foes.forEach(function (p, i) { var key = 's' + k + i; if (S.f[key]) return; var id = SR_FOES[(i + k.length) % SR_FOES.length], s = intSprite(IMG[id + '_map'] ? id + '_map' : id, SPH, 'dgfoe'); s.el.classList.add('foe');
    s.x = p[0]; s.y = p[1]; place(s, 0); waddle(s, 0, Math.PI / 2); W.dgF.push({ key: key, id: id, s: s, hx: p[0], hy: p[1], tx: null, ty: null, wait: 0.6 + Math.random() * 1.5, st: 'walk', stun: 0 }); });
  D.spots.forEach(function (s) { if (s.kind === 'kit' && !srKitDone(s.id)) { var kr = s.r; W.libKit = libProp('dl_kit', (kr[0] + kr[2]) / 2, kr[1] + (kr[3] - kr[1]) * 0.62, 46, 40, 'lkit'); } });
  if (k === 'office' && !(SAVE.hh && SAVE.hh.own)) { var e = document.createElement('i'); e.className = 'wprop hhboy'; e.style.cssText = 'left:906px;top:586px;width:28px;height:20px;background-image:url(world/hh_boy.webp?v=' + BUILD + ');z-index:' + (100 + 668); layer.appendChild(e); W.ints.push({ el: e, x: 920, y: 606 }); }
  ev('world:dg:pop:' + I.id + ':' + W.dgF.length); }
function srKitDone(id) { var g = srS().kit[id]; return g != null && !g.length; }
function srDoor(sp) { var k = srRoom(), R = SRG.rooms[k], L = R.link[sp.dr];
  if (L === 'exit' || L === 'exit2') { W.dlg = true; ev('world:sr:out:' + L); intFade(function () { W.dlg = false; W.inRet = SR_OUT[L].slice(); intExit(); AU.play('door', { gain: 0.45 }); }); return; }
  var to = L.split(':'); W.dlg = true; ev('world:sr:door:' + k + ':' + sp.dr + '>' + to[0]);
  intFade(function () { W.dlg = false; srGo(to[0], SR_DOOR[to[1]].land); AU.play('door', { gain: 0.45 }); }); }
function srAct(a) { var I = W.inside, D = INT[I.id], sp = D.spots.find(function (s) { return s.id === a; }); if (!sp) return;
  if (sp.dr) { srDoor(sp); return; }
  if (sp.kind === 'kit') { phOpenKit(srS(), SR_KIT, a, 'world:sr:kit:'); if (srKitDone(a) && W.libKit) { var ke = W.libKit.el; ke.classList.add('out'); setTimeout(function () { ke.remove(); }, 500); } return; }
  if (sp.kind === 'box' && !(SAVE.hh && SAVE.hh.own)) { if (W.dgF && W.dgF.some(function (f) { return f.st === 'chase' || f.st === 'alert'; })) { toast('Not with them on you.'); return; } if (root.FFF_HH && root.FFF_HH.pickup) root.FFF_HH.pickup(); return; }
  var t = SR_LOOK[a.slice(3)]; if (t) { if (typeof comment === 'function') comment([['ryo', t]]); /* sun1-faculty: the comment bubble is text-only (showLine uses textContent), so plain text here; the scene fallback keeps the dim narration markup */ else { W.dlg = true; scene(null, [['', '<p class="dim">' + t + '</p>']], function () { W.dlg = false; }); } ev('world:sr:look:' + a); } }
function srTags(id, D) { var out = [], own = !!(SAVE.hh && SAVE.hh.own);
  D.spots.forEach(function (s) { if (s.dr) return; if (s.kind === 'kit' && srKitDone(s.id)) return;
    out.push({ key: id + ':' + s.id, lab: s.kind === 'box' && !own ? 'Search' : 'Look', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: LIB_OBJ_R, vm: false, obj: s.r, cls: s.kind === 'box' && !own ? ' srch' : '', act: { int: s.id, face: s.face, id: 'int:' + s.id } }); });
  return out; }
var srPop0 = dgPop; dgPop = function () { var I = W.inside; if (I && INT[I.id] && INT[I.id].sroom) { srPop(); return; } return srPop0.apply(this, arguments); };
var srAct0 = dgAct; dgAct = function (a) { var I = W.inside; if (I && INT[I.id] && INT[I.id].sroom) { srAct(a); return; } return srAct0.apply(this, arguments); };
var srTags0 = dgTags; dgTags = function (id, D) { if (D && D.sroom) { var o = srTags(id, D); try { if (root.FFF_HH && root.FFF_HH.tags) o = o.concat(root.FFF_HH.tags()); } catch (e) {} return o; } return srTags0.apply(this, arguments); };
var srSig0 = dgSig; dgSig = function () { var k = srRoom(); if (k) { var S = srS(); return ':sr' + k + Object.keys(S.kit).join('') + JSON.stringify(S.kit) + (SAVE.hh && SAVE.hh.own ? 'o' : ''); } return srSig0.apply(this, arguments); };
/* the On-Call Room door plate in the hallway look text */
try { if (typeof HALL_TXT === 'object' && HALL_TXT) HALL_TXT.d5 = 'On-Call Room. Locked. A cup of tea on the nearest desk is still warm.'; } catch (e) {}
/* hall Yuto (Clearing the Track Lanes) steps aside once that quest is done and his handheld self waits in the Training Room */
var srHS0 = hallStu; hallStu = function () { var row = null, i = -1; try { if (beaten('mb_field') && sqState('sq_yuto').st === 9) { for (var j = 0; j < HSTU.length; j++) if (HSTU[j][1] === 'yuto' && HSTU[j][2] === 'hall') { i = j; break; } if (i >= 0) row = HSTU.splice(i, 1)[0]; } } catch (e) {}
  try { return srHS0.apply(this, arguments); } finally { if (row) HSTU.splice(i, 0, row); } };
root.FFF_SR = { G: SRG, DOOR: SR_DOOR, S: srS, key: srKey, go: srGo, enter: srEnter, act: srAct, tags: srTags, LOOK: SR_LOOK };
