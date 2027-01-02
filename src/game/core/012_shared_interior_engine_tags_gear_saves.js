/* ================= v4.12 THE WALKABLE NURSE'S OFFICE =================
 * The office is a real place now, walked with the same engine as the grounds (same tap-walk / double-tap-run, same walk
 * and jog sheets, same scale, same camera). Entering swaps the engine's map (CELL / GW / GH / MW / MH / GRID and the map /
 * sprite layer) to an interior map: first a long school hallway (the nurse's door at the far end, flavor doors on the way),
 * then the infirmary itself. Art: assets/world/int_hall.webp (2x) and int_room.webp (tools/make_interior.py, generated in
 * the style of the map tiles, see CREDITS.md). All coordinates below are interior world px (the hallway at 1:1 with its
 * 1x art, the room at 0.62 of its picture px). Leaving the hallway puts you back at the office door outside. */
var RK = 0.62; function rk(a) { return a.map(function (v) { return Math.round(v * RK); }); }
var INT = {
  hall: { id: 'hall', n: 'School Hallway', w: 2030, h: 720, src: 'world/int_hall.webp', cell: 15,
    open: [[40, 232, 1992, 662]], block: [[0, 0, 104, 300], [0, 0, 70, 380]],
    in: [214, 400, 2], back: [1909, 262, 0], /* GGD-520: was [150, 400, 2]; Aoi lands 54 px behind Ryo (x=96), under the west-exit wall patch (.hallwexit right edge x=104) and got clipped. At x=214 she lands at x=160, fully on the hallway floor */
    spots: [{ id: 'ndoor', r: [1852, 56, 2010, 226], at: [1909, 258], face: 3 }, { id: 'exit', r: [0, 340, 82, 420], at: [118, 400], face: 1 },
      { id: 'fountain', r: [1508, 150, 1552, 224], at: [1530, 246], face: 3 }, { id: 'ext', r: [1556, 150, 1596, 224], at: [1576, 246], face: 3 },
      { id: 'notice', r: [1494, 74, 1602, 150], at: [1548, 246], face: 3 },
      { id: 'd1', r: [404, 70, 492, 214], at: [448, 246], face: 3 }, { id: 'd2', r: [654, 70, 742, 214], at: [698, 246], face: 3 },
      { id: 'd3', r: [904, 70, 992, 214], at: [948, 246], face: 3 }, { id: 'd4', r: [1155, 70, 1243, 214], at: [1199, 246], face: 3 },
      { id: 'tdoor', r: [1405, 70, 1493, 214], at: [1449, 246], face: 3 }, // v4.13.1: the Training room door (was the locked Staff room)
      { id: 'lockers', r: [112, 70, 272, 224], at: [192, 246], face: 3 }, { id: 'lockers', r: [488, 72, 588, 224], at: [538, 246], face: 3 },
      { id: 'lockers', r: [738, 72, 838, 224], at: [788, 246], face: 3 }, { id: 'lockers', r: [988, 72, 1088, 224], at: [1038, 246], face: 3 },
      { id: 'lockers', r: [1238, 72, 1338, 224], at: [1288, 246], face: 3 }, { id: 'lockers', r: [1604, 72, 1766, 224], at: [1685, 246], face: 3 }] },
  /* v4.34 (Ernest correction): the nurse's office is back to its pre-v4.33 layout (vending machine up top, doorway at the bottom); he meant the Training Room */
  room: { id: 'room', n: 'Nurse\u2019s Office', w: 536, h: 714, src: 'world/int_room.webp', cell: 15,
    open: [rk([52, 196, 828, 1062]), rk([334, 1040, 528, 1088])],
    block: [rk([36, 0, 248, 206]), [160, 96, 212, 127], [354, 96, 406, 127], rk([36, 282, 204, 486]), rk([660, 212, 860, 578]), rk([696, 578, 860, 868]),
      rk([16, 612, 98, 738]), rk([20, 732, 190, 924])],
    in: rk([430, 1030]).concat([3]), back: rk([430, 1030]).concat([3]),
    nurse: rk([238, 470]), nurseFirst: rk([132, 236]), cot: rk([772, 528]), cotStand: rk([612, 432]), wakeP: rk([610, 302]), wakeN: rk([520, 342]),
    bullies: [['bully1', rk([222, 262]), 1], ['bully2', rk([298, 330]), 1], ['bully4', rk([340, 236]), 1]],
    down: [['bully1_down', rk([330, 640])], ['bully2_down', rk([347, 470])] /* GGD-520: was rk([470, 470]) = [291, 291], overlapping the dressing cart; x=215 clears cart and desk */, ['bully4_down', rk([520, 800])]],
    stage: rk([430, 640]), postAt: rk([420, 900]),
    spots: [{ id: 'door', r: rk([310, 960, 552, 1152]), at: rk([430, 1060]), face: 0 }, { id: 'cabinet', r: rk([36, 0, 248, 200]), at: rk([150, 232]), face: 3 },
      { id: 'naid', r: [160, 21, 212, 127], at: [186, 152], face: 3 }, { id: 'nsoda', r: [354, 21, 406, 127], at: [380, 152], face: 3 }, /* v4.34 (Ernest, t857u): the old drink machine is gone; the training room's two machines stand here (left, by the nurse: First Aid bandages; right: sodas). No food machine here */ { id: 'curtain', r: rk([600, 206, 860, 576]), at: rk([622, 420]), face: 2 },
      { id: 'cot', r: rk([700, 580, 860, 866]), at: rk([660, 660]), face: 2 },
      { id: 'board', r: rk([20, 732, 192, 924]), at: rk([236, 830]), face: 1 }, { id: 'nurse', r: rk([36, 282, 204, 486]), at: rk([290, 470]), face: 1 }] },
  /* v4.13.1: the training room, through the Training door in the nurse's hallway (art: int_train.webp, tools/make_train.py; picture px x 0.62).
   * v4.15 (Ernest): ONLY the deck table on the left is a tap target: it opens the Training Room panel on its Deck tab (the same panel's
   * Upgrade tab is where cards are trained). The punching bag, dummy, sparring mat and card rack stay as scenery (still solid).
   * Two machines stand against the top wall (world px, not picture px): a soda machine left of the window and a food (sandwich) machine
   * right of it, the same art and the same purchase as the corridor ones, but they never run out. */
  train: { id: 'train', n: 'Training Room', w: 536, h: 714, src: 'world/int_train.webp', cell: 15,
    open: [rk([50, 155, 815, 1070]), rk([370, 1050, 500, 1110]), rk([574, 110, 690, 170])], /* v4.34: + the walk-in to the top exit */
    /* v4.20: the middle sparring mat is a flat floor mat, so it is walkable (no block) */
    block: [rk([100, 150, 182, 250]), rk([706, 150, 804, 272]), rk([36, 500, 168, 720]), rk([40, 390, 160, 490]), rk([680, 860, 830, 990]), rk([748, 298, 864, 698])], /* bag, dummy, rolled mats, foam roller, towels, equipment rack. The mat is walkable. */
    in: rk([436, 1040]).concat([0]), back: rk([436, 1040]).concat([0]),
    spots: [{ id: 'door', r: rk([324, 990, 549, 1152]), at: rk([436, 1062]), face: 3 },
      { id: 'mat', r: rk([200, 340, 660, 800]), at: rk([430, 820]), face: 3 },
      { id: 'odoor', r: rk([570, 0, 694, 152]), at: rk([632, 206]), face: 3 }] } /* back-wall exit stays at the top, right of the window */
};
var HALL_TXT = { d1: 'Class 1-A. Locked. The chairs are stacked on the desks, except one, turned to face the window.',
  d2: 'Class 1-B. Locked. Half the desks have been dragged toward the north windows. Toward the gym.',
  d3: 'Music room. Locked. A metronome is still ticking somewhere inside.',
  d4: 'Science lab. Locked. Every beaker on the shelf hums the same low note.',
  d5: 'Staff room. Locked. A cup of tea on the nearest desk is still warm.', tdoor: 'Training room. Locked for now: see the nurse first.',
  notice: 'Bulletin board: the club fair schedule, a lost-umbrella notice, and a track meet flyer with Bando Rikiya\u2019s face scribbled out.',
  fountain: 'A drinking fountain. The water tastes like pennies.', ext: 'A fire extinguisher, inspected last spring. Wrong kind of fire.',
  lockers: 'Shoe lockers. A few doors hang open. Somebody left in a hurry.' };
var ROOM = INT.room; W.room = null; W.inside = null;
function intDom() { var m = $('#wimap'); if (m) return m; m = document.createElement('div'); m.id = 'wimap'; m.innerHTML = '<div id="wisp"></div>'; view.appendChild(m); return m; }
function intGrid(D) { var gw = Math.ceil(D.w / D.cell), gh = Math.ceil(D.h / D.cell), g = new Uint8Array(gw * gh).fill(1);
  function fill(r, v) { for (var y = Math.max(0, Math.floor(r[1] / D.cell)); y < Math.min(gh, Math.ceil(r[3] / D.cell)); y++) for (var x = Math.max(0, Math.floor(r[0] / D.cell)); x < Math.min(gw, Math.ceil(r[2] / D.cell)); x++) g[y * gw + x] = v; }
  D.open.forEach(function (r) { fill(r, 0); }); D.block.forEach(function (r) { fill(r, 1); }); easeDoorLanes(D, g, gw, gh); return { gw: gw, gh: gh, g: g }; }
/* v6.1: a one-cell gap between a doorway and a piece of furniture wedges Ryo. Open one furniture cell beside any doorway so the lip stays walkable. */
function easeDoorLanes(D, g, gw, gh) { var cell = D.cell, spots = D.spots || [], blocks = D.block || [], n = 0;
  function furn(x, y) { var px = (x + 0.5) * cell, py = (y + 0.5) * cell; for (var i = 0; i < blocks.length; i++) { var b = blocks[i]; if (px >= b[0] && px < b[2] && py >= b[1] && py < b[3]) return true; } return false; }
  function nearDoor(x, y) { var px = (x + 0.5) * cell, py = (y + 0.5) * cell; for (var i = 0; i < spots.length; i++) { var s = spots[i], r = s.r; if (!r || !TRANS[s.id]) continue; if (px >= r[0] - 96 && px <= r[2] + 96 && py >= r[1] - 96 && py <= r[3] + 96) return true; } return false; }
  function cut(x, y) { if (x < 1 || y < 1 || x >= gw - 1 || y >= gh - 1 || !g[y * gw + x] || !furn(x, y)) return; g[y * gw + x] = 0; n++; }
  for (var y = 1; y < gh - 1; y++) for (var x = 1; x < gw - 1; x++) { if (g[y * gw + x] || !nearDoor(x, y)) continue;
    if (g[y * gw + x - 1] && g[y * gw + x + 1]) { if (furn(x - 1, y)) cut(x - 1, y); else cut(x + 1, y); }
    if (g[(y - 1) * gw + x] && g[(y + 1) * gw + x]) { if (furn(x, y - 1)) cut(x, y - 1); else cut(x, y + 1); } }
  if (n) ev('world:lane:ease:' + (D.id || '') + ':' + n); }
function intClear() { if (typeof LH !== 'undefined') { loreHintClear(); LH.inside = null; LH.used = false; } if (typeof bossPhase1CleanWorld === 'function') bossPhase1CleanWorld(); try { if (root.FFF_U1_WIN && root.FFF_U1_WIN.cleanup) root.FFF_U1_WIN.cleanup(true); } catch (eU1C) {} (W.ints || []).forEach(function (s) { s.gone = 1; }); if (W.frT) { clearInterval(W.frT); W.frT = null; } patOff(); nurseAnimStop(true); (W.ints || []).forEach(function (s) { s.el.remove(); }); W.ints = []; W.intNurse = null; W.intBul = null; W.intStu = []; W.intDown = null; W.intOta = null; W.otaB = null; var b = $('#wiboard'); if (b) b.remove(); /* arai-nurse: drop raid refs */ if (W.raidW && W.raidW.remove) W.raidW.remove(); W.raidVic = null; W.raidLie = null; W.raidGk = null; W.raidW = null; W.rdBedNext = null; }
/* CH2-PLAYTEST-FIX #10 (Erik's Ch2 playtest: after a street flipped to Nails' aura, street enemies warped and spun around the map; one stood in the middle of the map).
 * Every frame, before a Ch2 street enemy moves: a position that is not a number, or that jumped > 60 px since the last frame without a scripted reason
 * (fight, ambush, takedown, cutscene, stun, join, a fresh spawn), is put back where he stood; an enemy left on a blocked cell is moved to the nearest open
 * spot once; his patrol resumes from where he stands (home = here, no walk back across the map). A resync can never jump or respin him. */
function c2FoeGuard(f, okIn) { var s = f.s; if (!s || !s.el) return; var scripted = !!(W.dgFight || W.ambOn || W.opnOn || W.cut || W.fading || f.ambd || f.join || f.stun > 0 || f.downed || f.st === 'emerge' || f.allowJump);
  if (!isFinite(s.x) || !isFinite(s.y)) { if (isFinite(f._lx)) { s.x = f._lx; s.y = f._ly; } else { s.x = f.hx; s.y = f.hy; } place(s, 0); ev('world:c2:foe:nan:' + (f.key || f.id)); }
  else if (f._lx != null && !scripted && Math.hypot(s.x - f._lx, s.y - f._ly) > 60) { ev('world:c2:foe:warp:' + (f.key || f.id) + ':' + Math.round(Math.hypot(s.x - f._lx, s.y - f._ly))); s.x = f._lx; s.y = f._ly; f.tx = null; f.ty = null; f.path = []; f.hx = s.x; f.hy = s.y; place(s, 0); }
  if (!scripted && !f._okc && typeof okAt === 'function' && !okAt(s.x, s.y)) { f._okc = 1; for (var rr = 10; rr <= 80; rr += 10) { var hit = null; for (var a = 0; a < 16 && !hit; a++) { var x = s.x + Math.cos(a * Math.PI / 8) * rr, y = s.y + Math.sin(a * Math.PI / 8) * rr; if (okAt(x, y)) hit = [x, y]; } if (hit) { s.x = hit[0]; s.y = hit[1]; f.hx = s.x; f.hy = s.y; place(s, 0); ev('world:c2:foe:unstuck:' + (f.key || f.id)); break; } } }
  else if (okAt(s.x, s.y)) f._okc = 0;
  if (scripted) { f._lx = null; return; } f._lx = s.x; f._ly = s.y; }
function intSprite(img, h, cls) { var k = h / SPH, s = sprite(img, false, k); s.el.style.backgroundPosition = '50% 100%'; if (cls) s.el.classList.add(cls); s.el._s = s; W.ints.push(s); return s; }
function intFade(mid, done, onReveal) { var ms = root.FFF_HALL_MS != null ? Math.min(260, root.FFF_HALL_MS) : 260, f = $('#wifade');
  if (!f) { f = document.createElement('div'); f.id = 'wifade'; $('#world').appendChild(f); } f.style.transitionDuration = ms + 'ms'; W.fading = true; ev('world:int:fade');
  requestAnimationFrame(function () { f.classList.add('on'); }); setTimeout(function () { if (mid) mid(); doorHold(function () { f.classList.remove('on'); if (onReveal) onReveal(); setTimeout(function () { W.fading = false; if (done) done(); }, ms + 30); }); }, ms + 30); }
/* CH2-PLAYTEST-FIX #3 (Ernest t4478u, Chained Echoes standard): every door, enter AND exit. The black stays fully up after the room switch until the new
 * room has really been drawn with Ryo, Aoi and every NPC already at their final spots: two painted frames + DOOR_HOLD ms (the world loop runs under the
 * black, so followers / spawns / the camera settle there), then the leads and camera are re-placed once more and only then the black lifts.
 * No actor is ever shown at a stale or wrong spot (the doorway, the old room's coordinates, the top of the screen). tools/building_check/door_flash.py checks it per frame. */
var DOOR_HOLD = 130;
function doorAoiSnap() { /* CH2-PLAYTEST-FIX #3: Aoi stands on her follow spot (the point on Ryo's trail she is walking to) before the black lifts, so she never creeps the last few px in view */
  var a = W.aoi, t = W.trail; if (!a || !a.el || !t || !t.length || W.ambOn || W.g38Ring || W.matSeen || a.actMove || (W.ryo && W.ryo.actMove)) return; /* W.cut is up during c2Enter's own fade: she still lands on her spot */ var need = W.hid ? 26 : 66, acc = 0, tx = t[0][0], ty = t[0][1];
  for (var i = t.length - 1; i > 0; i--) { var d = Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (acc + d >= need) { var k = (need - acc) / d; tx = t[i][0] + (t[i - 1][0] - t[i][0]) * k; ty = t[i][1] + (t[i - 1][1] - t[i][1]) * k; break; } acc += d; }
  if (Math.hypot(tx - a.x, ty - a.y) > 160) { aoiRest(); return; } if (typeof okAt !== 'function' || okAt(tx, ty)) { a.x = tx; a.y = ty; } a.v = 0; aoiRest(); a.v = 0; a.moving = false; try { animWalk(a, 0); } catch (e) {} }
function aoiRest() { /* CH2-PLAYTEST-FIX #3: run her real follow() behind the black until she is at rest, so the reveal never shows her finishing the walk */
  try { if (typeof follow !== 'function' || !W.aoi || !W.trail || !W.trail.length) return; for (var n = 0; n < 240; n++) { follow(1 / 60); if (!W.aoi.moving && n > 4) break; } W.aoi.v = 0; W.aoi.moving = false; animWalk(W.aoi, 0); } catch (e) {} }
function doorSettle() { try { doorAoiSnap(); [W.ryo, W.aoi].forEach(function (s) { if (s && s.el) place(s, 0); }); if (typeof camera === 'function') camera(true); } catch (e) {} }
function doorPinAoi() { /* CH2-PLAYTEST-FIX #3 (Chained Echoes) + Release 3B: hold Aoi's revealed spot during fade lift, and cancel immediately if the active room changes so old-room coordinates can never pull her back */
  var a = W.aoi; if (!a || !a.el) return; var x = a.x, y = a.y, t0 = performance.now(), rid = W.inside ? W.inside.id : '';
  (function hold() { var curRid = W.inside ? W.inside.id : ''; if (!W.aoi || W.aoi !== a || curRid !== rid || W.g38Ring || performance.now() - t0 > 480 || (W.ryo && W.ryo.moving) || W.ambOn || (W.c2a || []).some(function (q) { return q.s === a; })) return; if (a.x !== x || a.y !== y) { a.x = x; a.y = y; a.v = 0; a.moving = false; try { animWalk(a, 0); place(a, 0); } catch (e) {} } requestAnimationFrame(hold); })(); }
function sceneOwnsDoor() { return !!W.sceneDoor; } /* GG-419 scene-door rule (Ernest, Dec 30 2026): while a scripted scene owns placement, the door-hold never re-places Ryo / Aoi; normal doors keep the door-hold */
function doorHold(reveal) { var n = 0, go = function () { if (n++) return; if (sceneOwnsDoor()) { try { if (typeof camera === 'function') camera(true); } catch (eO) {} ev('world:door:scene:owns'); } else doorSettle(); requestAnimationFrame(function () { if (!sceneOwnsDoor()) doorSettle(); ev('world:door:reveal'); reveal(); if (!sceneOwnsDoor()) doorPinAoi(); }); };
  requestAnimationFrame(function () { requestAnimationFrame(function () { setTimeout(go, root.FFF_HALL_MS != null ? Math.min(DOOR_HOLD, 40) : DOOR_HOLD); }); }); setTimeout(go, 700); /* hidden tab: rAF may not run; never strand the black */ }
/* switch the engine onto interior map id; o: { at: [x, y, dir], mode } */
/* v4.42 #3 (Ernest): no more students lined up outside the doors. Classrooms 1-A, 1-B and the Music room open into small drawn
 * interiors with desks (tools/v442/class.js). The students you freed stand in natural spots: a crowd in the hallway, a few in the
 * classrooms. Each shows the white "..." Talk bubble and says their own line in the normal dialogue box. Most stay put; the walkers
 * copy the Arts & Crafts freed-student roam (same speed, range and waits). v4.46 t1051u: nurse office holds ONLY the current hand-in cohort during the cinematic, then they leave to these spots (one presence). */
var HSTU = [ // [base cleared, student id, room, x, y, facing (angle), line, walks]
  ['mb_lib', 'hina', 'hall', 770, 318, 0, 'Mio says the gym hums at night. I believe her now.'],
  ['mb_lib', 'mio', 'hall', 842, 306, Math.PI, 'I counted the hums. Seven a minute. Don\u2019t laugh.'],
  ['mb_lib', 'kenta', 'hall', 808, 362, -Math.PI / 2, 'I keep thinking I hear someone in the Stacks. I can\'t go back in.'],
  ['mb_art', 'rikuf', 'c1a', 410, 420, Math.PI, 'I keep watching the door. They haven\'t come back.'],
  ['mb_art', 'kaedef', 'c1b', 690, 330, -Math.PI / 2, 'Thanks for getting us out, Kazan. I mean it.'],
  ['mb_art', 'ayaf', 'cmus', 380, 470, Math.PI / 2, 'Do you hear that? The walls are keeping time.', 1]];
var CLS_DOOR = { d1: 'c1a', d2: 'c1b', d3: 'cmus' };
function clsInt(id, n, door, block) { var dx = INT.hall.spots.find(function (s) { return s.id === door; }).at[0];
  return { id: id, n: n, w: 960, h: 640, src: 'world/int_' + id + '.webp', cell: 15, stu: 1, hdoor: door, open: [[80, 180, 880, 570], [438, 560, 522, 636]], block: block,
    in: [480, 548, 0], back: [dx, 262, 3], spots: [{ id: 'door', r: [432, 560, 528, 640], at: [480, 556], face: 0 }, { id: 'chalk', r: [330, 40, 630, 150], at: [480, 256], face: 3 }].concat(CLS_OBJ[id]) }; }
/* v4.43 (Ernest t1039u): no Enter / Read signs. The classroom objects themselves glow and are the tap targets */
var CLS_OBJ = { c1a: [{ id: 'tdesk', r: [395, 180, 565, 240], at: [480, 256], face: 3 }, { id: 'cab', r: [100, 176, 180, 250], at: [140, 266], face: 3 }, { id: 'desk', r: [300, 270, 372, 334], at: [336, 350], face: 3 }],
  c1b: [{ id: 'tdesk', r: [395, 180, 565, 240], at: [480, 256], face: 3 }, { id: 'cab', r: [790, 176, 870, 250], at: [830, 266], face: 3 }, { id: 'desk', r: [590, 270, 662, 334], at: [626, 350], face: 3 }],
  cmus: [{ id: 'piano', r: [120, 180, 330, 272], at: [225, 290], face: 3 }, { id: 'cab', r: [740, 176, 870, 262], at: [805, 278], face: 3 }] };
var CLS_LOOK = { c1a: { tdesk: 'A stack of quizzes. Every name has the same doodle: a little gym.', cab: 'Spare chalk and a cracked globe.', desk: 'Someone carved \u201cHELP\u201d, then scratched it out.' },
  c1b: { tdesk: 'An attendance book. This week, nobody was absent. Not one.', cab: 'Lost-and-found. Mostly gym shoes.', desk: 'A note: \u201cMeet at the gym after?\u201d Unsigned.' },
  cmus: { piano: 'One key sticks. It hums when you let go.', cab: 'Sheet music, sorted neatly. One drum part is missing.' } };
function clsDesks() { var b = []; [150, 300, 590, 740].forEach(function (x) { [270, 370, 470].forEach(function (y) { b.push([x + 2, y + 6, x + 70, y + 62]); }); }); return b; }
INT.hall.stu = 1;
INT.c1a = clsInt('c1a', 'Class 1-A', 'd1', clsDesks().concat([[395, 180, 565, 240], [100, 176, 180, 250]]));
INT.c1b = clsInt('c1b', 'Class 1-B', 'd2', clsDesks().concat([[395, 180, 565, 240], [790, 176, 870, 250]]));
INT.cmus = clsInt('cmus', 'Music Room', 'd3', [[120, 180, 330, 272], [740, 176, 870, 262]].concat([0, 1, 2, 3, 4].reduce(function (a, i) { var cx = 420 + i * 95; return a.concat([[cx - 22, 258, cx + 22, 368], [cx - 22, 422, cx + 22, 478]]); }, [])));
var CLS_TXT = { c1a: 'Tomorrow\u2019s date in neat chalk. Under it, smaller: \u201cIs the gym still humming?\u201d', c1b: 'A seating chart. Three names are crossed out, then written back in.',
  cmus: 'A half-finished scale. Somebody stopped mid-note.' };
/* patch7h (t3282u): after the Library, Ota leaves the nurse's bed and stands in Class 1-A as a talkable NPC */
var OTA_NPC = { room: 'c1a', x: 400, y: 500, fa: Math.PI / 2, lines: [
  ['ota', 'I\u2026 I\u2019m okay. Thanks. For carrying me.'],
  ['ota', 'Don\u2019t go near Gouki. Not after what I saw.'],
  ['ota', 'I\u2019ll stay here. Just\u2026 give me a minute.']
] };
function otaNpcSpawn() { return null; /* GG-419 (Ernest, Dec 30 2026): Ota is drained by Gouki in the raid; he never stands alive in Class 1-A afterwards (life-state rule, docs/PEOPLE_STANDARD.md) */ var id = W.inside && W.inside.id; if (id !== OTA_NPC.room || !otaLeftBed()) return null;
  if ((W.intStu || []).some(function (s) { return s.el && s.el.dataset.npc === 'ota'; })) return null;
  var s = typeof stuSprite0 === 'function' ? stuSprite0('art_stu', 1) : null; if (!s) return null;
  s.el.dataset.npc = 'ota'; s.el.classList.add('hstu'); s.lines = OTA_NPC.lines; s.x = OTA_NPC.x; s.y = OTA_NPC.y;
  place(s, 0); waddle(s, 0, OTA_NPC.fa); W.intStu = W.intStu || []; W.intStu.push(s); ev('world:ota:npc:' + id); return s; }
function yutoAway() { return true; } /* kbspread: Yuto's ONE spot is the Storehouse Coach's Office (he is not a hallway student any more) */
function hallStu() { var id = W.inside && W.inside.id; W.intStu = []; if (!id || !INT[id].stu) return; var out = [];
  if (typeof sqEnsureAll === 'function') sqEnsureAll();
  HSTU.forEach(function (h) { if (h[2] !== id || !beaten(h[0])) return;
    if (h[1] === 'kenta' && !(typeof libS === 'function' && libS().kenta)) return; /* v4.66 missable */
    if (typeof libLostId === 'function' && libLostId(h[1])) return; /* t3437u: Lost Hina / Mio are gone for good */
    var s = stuSprite0(h[1], 1); if (!s) return; s.el.classList.add('hstu'); s.lines = [[h[1].replace(/f$/, ''), h[6]]]; s.x = h[3]; s.y = h[4]; place(s, 0); waddle(s, 0, h[5]); W.intStu.push(s); out.push(h[1]);
    if (h[7]) hsRoam(s, h); });
  if (otaNpcSpawn()) out.push('ota');
  if (typeof sqPaintMarks === 'function') sqPaintMarks();
  if (typeof artHallGone === 'function') artHallGone(id); ev('world:hallstu:' + id + ':' + out.join(',')); if (id === 'hall' && typeof libHallGone === 'function') libHallGone(); }
function hsRoam(s, h) { var w = { hx: s.x, hy: s.y, wait: 1 + Math.random() * 2, to: null, fa: h[5] }, last = 0; s.hsw = w; /* the Arts & Crafts freed-student roam (artFrame), step for step */
  (function st(ts) { if (!s.el.parentNode || s.gone) return; var dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016; last = ts; var mv = 0;
    if (!s.pause && !W.dlg && !W.cut && !W.busy) { if (!w.to) { w.wait -= dt; if (w.wait <= 0) { var a = Math.random() * 6.283, d = 40 + Math.random() * 120, tx = w.hx + Math.cos(a) * d, ty = w.hy + Math.sin(a) * d * 0.6; if (okAt(tx, ty)) w.to = [tx, ty]; else if (!okAt(s.x, s.y) && okAt(w.hx, w.hy)) w.to = [w.hx, w.hy]; else w.wait = 0.5; } }
      else { var dx = w.to[0] - s.x, dy = w.to[1] - s.y, dd = Math.hypot(dx, dy), stp = 34 * dt; if (dd < 2) { w.to = null; w.wait = 1.5 + Math.random() * 2.5; } else { var nx = s.x + dx / dd * Math.min(stp, dd), ny = s.y + dy / dd * Math.min(stp, dd); if (okAt(nx, ny) || !okAt(s.x, s.y)) { s.x = nx; s.y = ny; mv = Math.min(stp, dd); s.flip = dx < 0; w.fa = Math.atan2(dy, dx); } else w.to = null; } }
      waddle(s, mv, w.fa); place(s, 0); if (!w.seen && mv) { w.seen = 1; ev('world:hallstu:roam:' + s.el.dataset.npc); } }
    requestAnimationFrame(st); })(performance.now()); }
/* v6.5.42 (Ernest 17:25): the nurse's hallway sign. The red-cross badge baked into world/int_hall.webp sat on the 'Nurse' plate and
 * hid the word; this 2x patch (122x33 world px at 1850,35) repaints the plate clean and puts the badge on the wall beside it. Only
 * while the hallway uses that exact picture. */
var NSIGN = { src: 'assets/img/293d700b4c0dee57.webp', box: [1850, 35, 122, 33], art: 'world/int_hall.webp' };
function nsignOn() { return !!(W.inside && W.inside.id === 'hall' && INT.hall && INT.hall.src === NSIGN.art); }
function nsignSync(m, id) { var e = m.querySelector('.wnsign'), on = id === 'hall' && INT.hall && INT.hall.src === NSIGN.art && !INT.hall.tiles;
  if (!on) { if (e) e.style.display = 'none'; return; }
  if (!e) { e = document.createElement('i'); e.className = 'wnsign'; var b = NSIGN.box; e.style.cssText = 'position:absolute;left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;background:url(' + NSIGN.src + ') 0 0/100% 100% no-repeat;pointer-events:none;z-index:0'; m.insertBefore(e, m.firstChild); }
  e.style.display = 'block'; ev('world:hall:nsign'); }
function intGo(id, o) { o = o || {}; if (typeof helpBannerOff === 'function') helpBannerOff(id); if (typeof wvZoomClear === 'function') wvZoomClear(); if (typeof hallbEarlyExit === 'function') hallbEarlyExit(); if (typeof cafBondEarlyExit === 'function') cafBondEarlyExit(); if (typeof fldBondEarlyExit === 'function') fldBondEarlyExit(); var D = INT[id], m = intDom(), sp = $('#wisp');
  document.querySelectorAll('.wcxn').forEach(function (c) { if (c.dataset.ids && !c.dataset.back) { c.dataset.back = 1; CXQ.unshift(c.dataset.ids.split(',')); ev('world:codex:requeue:' + c.dataset.ids); } c.remove(); }); // v4.12: a notice never sits over an interior
  if (!W.inside) { W.out = { cell: CELL, gw: GW, gh: GH, mw: MW, mh: MH, grid: GRID, map: map, layer: layer }; W.inRet = W.entRet || nurseAt(); W.entRet = null; clearRoam(); } /* v4.29: back out of the doorway you came in by */
  var G = D.G || (D.G = intGrid(D)); CELL = D.cell; GW = G.gw; GH = G.gh; MW = D.w; MH = D.h; GRID = G.g;
  m.style.width = D.w + 'px'; m.style.height = D.h + 'px'; m.style.backgroundImage = D.tiles ? 'none' : 'url(' + D.src + '?v=' + BUILD + ')'; m.dataset.int = id; nsignSync(m, id); if (!D.c2) $('#world').classList.remove('c2', 'c2town');
  map = m; layer = sp; [W.ryo.el, W.aoi.el, W.ryo.ovEl, W.aoi.ovEl].filter(Boolean).forEach(function (e) { sp.appendChild(e); }); try { W._imgPin = []; var _pks = ['ryo_walk', 'aoi_walk', 'ryo_jog', 'aoi_jog']; if (id === 'room' || id === 'nurse' || id === 'infirmary' || id === 'hall') _pks = _pks.concat(['nurse_walk', 'nurse_idle', 'ota_sit', 'ota_walk']); _pks.forEach(function (k) { var u = IMG[k]; if (u) { var im = new Image(); im.decoding = 'async'; im.src = u; if (im.decode) im.decode().catch(function () {}); W._imgPin.push(im); } }); setTimeout(function () { try { if (!W.inside || W.inside.id !== id) return; var seen = {}; W._imgPin.forEach(function (im) { seen[im.src] = 1; }); (sp ? sp.querySelectorAll('.sp, .wsp, [style*="world/"]') : []).forEach(function (el) { var bg = el.style && el.style.backgroundImage || ''; var m = bg.match(/url\(["']?([^"')]+)["']?\)/); if (m && m[1] && !seen[m[1]]) { seen[m[1]] = 1; var im2 = new Image(); im2.decoding = 'async'; im2.src = m[1]; if (im2.decode) im2.decode().catch(function () {}); W._imgPin.push(im2); } }); } catch (eP2) {} }, 60); } catch (eW) {} m.appendChild($('#wmark')); m.appendChild($('#wbub'));
  $('#world').classList.add('inside'); $('#world').classList.toggle('inroom', id === 'room'); intClear();
  W.inside = { id: id, mode: o.mode || {} }; if (typeof aoiDullEntered === 'function') aoiDullEntered(); W.path = []; W.arrive = null; W.run = false; W.ryo.v = 0; W.forced = null; W.cut = false;
  var at = o.at || D['in']; W.ryo.x = at[0]; W.ryo.y = at[1]; W.ryo.dir = at[2] != null ? at[2] : 3; var bx = at[2] === 2 ? -54 : at[2] === 1 ? 54 : 0, by = at[2] === 3 ? 54 : at[2] === 0 ? -54 : 0;
  W.aoi.v = 0; W.aoi.moving = false; W.aoi.run = false; W.aoi.lean = 0; W.aoi.opnMv = 0; W.aoi.x = at[0] + bx; W.aoi.y = at[1] + by; try { if ((bx || by) && !okAt(W.aoi.x, W.aoi.y)) { var aoK = [[-bx, -by], [by, bx], [-by, -bx], [0, 0]].filter(function (o) { return okAt(at[0] + o[0], at[1] + o[1]); })[0] || [0, 0]; W.aoi.x = at[0] + aoK[0]; W.aoi.y = at[1] + aoK[1]; } } catch (eA) {} /* v6.7.40: Aoi lands cleanly on a walkable floor tile with zero leftover chase velocity in Ch1 & Ch2 */ W.aoi.dir = W.ryo.dir; /* GGD-566: entering c1a, Aoi spawns beside Ryo at her settle spot, outside his box, facing the same way, already settled */
  if (id) { /* GGD-566: every room entry (c1a, c1b, dl_carrels, ...) places Aoi settled beside or behind Ryo, outside his sprite, on walkable floor */ try { var _sp0 = (typeof aoiIdlePick === 'function') ? aoiIdlePick(W.aoi, W.ryo, W.aoi.x, W.aoi.y) : null; if (_sp0 && typeof aoiIdleSpotOk === 'function' && aoiIdleSpotOk(_sp0[0], _sp0[1], W.ryo.x, W.ryo.y)) { W.aoi.x = _sp0[0]; W.aoi.y = _sp0[1]; } else { var _side = [[-58, 0], [58, 0], [0, 58], [0, -58]]; for (var _si = 0; _si < _side.length; _si++) { var _sx = W.ryo.x + _side[_si][0], _sy = W.ryo.y + _side[_si][1]; if (aoiIdleSpotOk(_sx, _sy, W.ryo.x, W.ryo.y)) { W.aoi.x = _sx; W.aoi.y = _sy; break; } } } W.aoi.dir = W.ryo.dir; W.aoi._idl = { rx: W.ryo.x, ry: W.ryo.y, room: id, spot: [W.aoi.x, W.aoi.y], settled: true, face: W.ryo.dir, route: null, stuck: 0 }; W.aoi._entryFace = W.ryo.dir; W.aoi._ufDir = W.ryo.dir; W.aoi._ftr = []; } catch (eSp) {} } /* GG-410: entry facing also becomes the RL-20 unified facing, and the old room's travel history is dropped, so the end-of-frame facing cannot restore it */
  resetTrail(at[0], at[1], W.ryo.dir); if (bx || by) { W.trail = []; var _adx = W.aoi.x - at[0], _ady = W.aoi.y - at[1]; for (var i = 0; i < 20; i++) W.trail.push([at[0] + _adx * (20 - i) / 20, at[1] + _ady * (20 - i) / 20]); W.trail.push([at[0], at[1]]); }
  W.loc = D.n; var lc0 = $('#wloc'); lc0.textContent = D.n; lc0.classList.toggle('long', D.n.length > 15); lc0.classList.toggle('xlong', D.n.length > 24); layout(); camera(true); place(W.ryo); place(W.aoi); hud();
  W.dgF = []; W.dgRelay = null; W.wasSafe = false; if (id === 'train') trainSideDoor(); if (id === 'room') roomVend(); ev('world:int:' + id); if (typeof smogRender === 'function') smogRender(performance.now()); /* smogClearOnIntEnter */ if (AU && AU.stormBed && ch1IntroHold()) AU.stormBed(false, 0.7); if (id === 'hall') { ev('world:hall:on'); if (typeof sotaHall === 'function') sotaHall(); } /* sun3-sota: the scared scene (not in hallStu: dread_lib_stakes owns that tail) */ if (D.stu) hallStu(); wMus(); if (typeof ptWarmOpeners === 'function') { try { (root.requestIdleCallback || setTimeout)(ptWarmOpeners, root.requestIdleCallback ? { timeout: 2000 } : 200); } catch (eWarm) {} } }
function intExit(quiet) { if (!W.inside) return; var _wasNurseRoom = (W.inside.id === 'room'); if (_wasNurseRoom && SAVE && SAVE.sc && (SAVE.chapter | 0) <= 1 && (SAVE.sc.nurse || SAVE.sc.nurse2 || SAVE.sc.nurse3 || SAVE.qa === 'q_mb_lib')) SAVE.sc.ch1SmogOut = 1; /* v6.7.35: leaving the office after the first nurse visit releases the smog (any exit, incl. quiet) */ if (typeof helpBannerOff === 'function') helpBannerOff(''); if (typeof libHushHud === 'function') setTimeout(libHushHud, 0); if (typeof artHushHud === 'function') setTimeout(artHushHud, 0); if (typeof raceHud === 'function') setTimeout(raceHud, 0); if (typeof hallbEarlyExit === 'function') hallbEarlyExit(); if (typeof cafBondEarlyExit === 'function') cafBondEarlyExit(); if (typeof fldBondEarlyExit === 'function') fldBondEarlyExit(); if (typeof ckBarEl === 'function') ckBarEl(false); if (typeof dgExitMaybeRefill === 'function') dgExitMaybeRefill(); /* v4.66: refill 4 sub-boss bases on ANY exit; never gym */ if (W.carry && typeof fldDrop === 'function' && String(W.carry).indexOf('h:') === 0) fldDrop('leave'); else if (W.carry && typeof cafDrop === 'function') cafDrop('leave'); if (typeof gymLeave === 'function' && W.inside && INT[W.inside.id] && INT[W.inside.id].gym) gymLeave(); var O = W.out; ev('world:int:out'); var lkh = document.getElementById('lkeys'); if (lkh) lkh.classList.remove('on'); W._imgPin = []; intClear(); W.inside = null; W.room = null;
  CELL = O.cell; GW = O.gw; GH = O.gh; MW = O.mw; MH = O.mh; GRID = O.grid; map = O.map; layer = O.layer;
  [W.ryo.el, W.aoi.el].forEach(function (e) { layer.appendChild(e); W.ryo.el.classList.remove('lying'); }); map.appendChild($('#wmark')); map.appendChild($('#wbub'));
  $('#world').classList.remove('inside', 'inroom'); W.lying = false; W.cut = false;
  var rt = W.inRet || nurseAt(), nu = exitAt(rt), od = rt[2] != null ? rt[2] : 0, ob = [[0, -40], [40, 0], [-40, 0], [0, 40]][od]; W.ryo.x = nu[0]; W.ryo.y = nu[1]; W.ryo.dir = od; W.aoi.x = W.ryo.x + ob[0]; W.aoi.y = W.ryo.y + ob[1]; resetTrail(W.ryo.x, W.ryo.y, od); try { /* GGD-566: outdoor entry places Aoi settled beside or behind Ryo (was 40 px straight above him, overlapping his sprite), facing the way he faces */
    var _ob = od === 0 ? [[-58, 0], [58, 0], [0, -58]] : od === 3 ? [[-58, 0], [58, 0], [0, 58]] : od === 1 ? [[0, -58], [0, 58], [58, 0]] : [[0, -58], [0, 58], [-58, 0]];
    for (var _oi = 0; _oi < _ob.length; _oi++) { var _ox = W.ryo.x + _ob[_oi][0], _oy = W.ryo.y + _ob[_oi][1]; if (okAt(_ox, _oy)) { W.aoi.x = _ox; W.aoi.y = _oy; break; } }
    W.aoi.dir = od; W.aoi.v = 0; W.aoi.moving = false; W.aoi._idl = { rx: W.ryo.x, ry: W.ryo.y, room: null, spot: [W.aoi.x, W.aoi.y], settled: true, face: od, route: null, stuck: 0 }; W.aoi._entryFace = od; W.aoi._ufDir = od; W.aoi._ftr = []; resetTrail(W.ryo.x, W.ryo.y, od); /* GG-410: sync the unified facing on the outdoor exit too */
    if (W.aoi.x !== W.ryo.x || W.aoi.y !== W.ryo.y) { W.trail = []; var _ax = W.aoi.x - W.ryo.x, _ay = W.aoi.y - W.ryo.y; for (var _ti = 0; _ti < 20; _ti++) W.trail.push([W.ryo.x + _ax * (20 - _ti) / 20, W.ryo.y + _ay * (20 - _ti) / 20]); W.trail.push([W.ryo.x, W.ryo.y]); }
  } catch (eOut) {} W.entArm = false; /* v4.29: facing away from the doorway */ W.path = []; W.loc = null;
  W.safe = Math.max(W.safe, 3); W.cool = Math.max(W.cool, 3); layout(); camera(true); hud(); place(W.ryo); place(W.aoi); save(); ev('world:room:off'); if (!quiet) AU.play('exit', { gain: 0.5 }); /* EXIT-SFX intExit */ wMus();
  if (_wasNurseRoom && !quiet && SAVE && SAVE.sc && (SAVE.sc.nurse2 || SAVE.sc.nurse3 || SAVE.qa === 'q_mb_lib') && !SAVE.sc.ch1SmogCombo && !beaten('mb_lib') && !SAVE.ch1 && typeof playGymSmogCombo === 'function') {
    setTimeout(function () {
      if (W.inside || W.fading || W.scr || W.paused || W.pan || W.runUp || W.cut || W.dlg) return;
      if (SAVE.sc.ch1SmogCombo) return;
      SAVE.sc.ch1SmogCombo = 1; save();
      playGymSmogCombo();
    }, 260);
  } }
/* v6.5.77 nurse-desk (Erik, Dec 4): after a knockout wake / the first post-fight talk the nurse is left mid-room, in front of the dressing cart.
 * nurseGoHome: she walks (the drawn walk cycle, rAF only while she moves, no loop) back to her desk spot, D.nurse. Her Talk tag and taps
 * are off while she walks, so nothing grabs a tap on the way. nurseSides: the four spots beside her (right / left / above / below). */
function nurseHomeP() { var D = window.INT && INT.room; return D && D.nurse; }
function nurseGoHome(done) {
  var n = W.intNurse, D = INT.room, h = D && D.nurse, fin = function () { if (done) done(); };
  if (!n || !n.el || !n.el.isConnected || !W.inside || W.inside.id !== 'room' || !h || W.intBul || n.chk || n.homing) { fin(); return; }
  if (n.anim) { try { nurseAnimStop(true); } catch (e0) {} }
  var d0 = Math.hypot(n.x - h[0], n.y - h[1]);
  var face = function () { n.homing = 0; n.flip = false; if (n.el.dataset) delete n.el.dataset.flip; if (n.el.dataset && n.el.dataset.cel) waddle(n, 0, Math.PI / 2); else place(n, 0); ev('world:nurse:home'); };
  if (d0 < 6) { face(); fin(); return; }
  var pts = findPath(n.x, n.y, h[0], h[1]);
  if (!pts || !pts.length) { n.x = h[0]; n.y = h[1]; face(); fin(); return; } /* no route: she is simply back at her desk */
  pts = pts.filter(function (q) { return Math.hypot(q[0] - n.x, q[1] - n.y) > 1; }); pts.push([h[0], h[1]]);
  n.homing = 1; n.flip = false; if (n.el.dataset) delete n.el.dataset.flip; ev('world:nurse:homing');
  var i = 0, from = null, t0 = null, dur = 0, fa = 0, k = Math.max(0.05, cinK()), SP = 105, tok = n.homeTok = (n.homeTok | 0) + 1;
  (function st(ts) {
    if (n.homeTok !== tok || W.intNurse !== n || !n.el.isConnected) { if (n.homeTok === tok) n.homing = 0; return; }
    if (t0 == null) { if (i >= pts.length) { n.x = h[0]; n.y = h[1]; face(); fin(); return; } from = [n.x, n.y]; t0 = ts; dur = Math.max(40, Math.hypot(pts[i][0] - from[0], pts[i][1] - from[1]) / SP * 1000 * k); fa = Math.atan2(pts[i][1] - from[1], pts[i][0] - from[0]); }
    var f = Math.max(0, Math.min(1, (ts - t0) / dur)), px = n.x, py = n.y; n.x = from[0] + (pts[i][0] - from[0]) * f; n.y = from[1] + (pts[i][1] - from[1]) * f;
    waddle(n, Math.hypot(n.x - px, n.y - py), fa);
    if (f < 1) { requestAnimationFrame(st); return; }
    i++; t0 = null; if (i < pts.length) { requestAnimationFrame(st); return; }
    n.x = h[0]; n.y = h[1]; face(); fin(); })(performance.now());
}
/* the four spots beside her, nearest to Ryo first (a walkable one only); face = which way Ryo looks (0 down, 1 left, 2 right, 3 up) */
function nurseSides(n) { var c = [{ at: [n.x + 54, n.y + 6], face: 1 }, { at: [n.x - 54, n.y + 6], face: 2 }, { at: [n.x, n.y - 46], face: 0 }, { at: [n.x, n.y + 52], face: 3 }], r = W.ryo, ok = c.filter(function (q) { return okAt(q.at[0], q.at[1]); });
  if (!ok.length) ok = c; ok.sort(function (a, b) { return Math.hypot(a.at[0] - r.x, a.at[1] - r.y) - Math.hypot(b.at[0] - r.x, b.at[1] - r.y); }); return ok; }
/* a tap that lands inside another prop's box (the dressing cart, a machine) and nearer that prop's middle than her body belongs to the prop */
function nurseTapWins(x, y) { var n = W.intNurse, D = W.inside && INT[W.inside.id]; if (!n || !D || n.homing) return false; var dn = Math.hypot(x - n.x, y - (n.y - 45)), win = true;
  (D.spots || []).forEach(function (s) { if (s.id === 'nurse' || !s.r || !(x >= s.r[0] && x <= s.r[2] && y >= s.r[1] && y <= s.r[3])) return; if (Math.hypot(x - (s.r[0] + s.r[2]) / 2, y - (s.r[1] + s.r[3]) / 2) < dn) win = false; }); return win; }
function npcTapAt(x, y) { var best = null, bd = 1e9; try { tagDefs().forEach(function (t) { if (!/(:n:|:stu:|^room:nurse$)/.test(t.key) || t.ax == null) return; if (t.key === 'room:nurse' && !nurseTapWins(x, y)) return; var cx = t.x; if (Math.abs(x - cx) < 40 && y > t.y - 50 && y < t.y + 130) { var d = Math.abs(x - cx); if (d < bd) { bd = d; best = t; } } }); } catch (e) {} return best; }
function npcAt(s) { var n = W.intNurse; if (s && s.id === 'nurse' && n) return nurseSides(n)[0]; return s; } /* v4.37c (Ernest): walk to where the nurse stands now, not her old spot */
function intSpotAt(x, y) { if (!W.inside) return null; var D = INT[W.inside.id], best = null, ba = 1e9;
  if (W.intNurse && !W.intNurse.homing) { var n = W.intNurse; if (Math.abs(x - n.x) < 30 && y > n.y - 100 && y < n.y + 12 && nurseTapWins(x, y)) return D.spots.find(function (s) { return s.id === 'nurse'; }); }
  D.spots.forEach(function (s) { if (s.id === 'nurse' && W.intNurse) return; var r = s.r; if (s._bdoorVis) r = doorTrigRect(s) || r; var a = (r[2] - r[0]) * (r[3] - r[1]); if (x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3] && a < ba) { ba = a; best = s; } }); return best; } // the smallest box under the tap wins
/* v4.39 (Ernest): tiny Ryo/Aoi bond moments on objects in places you already know (once each, 1-3 bond XP, like the Wing's sketch wall) */
var BX = { 'hall:fountain': [2, [
    ['ryo', 'Drink something. Then we move.', { mood: 'neutral' }],
    ['aoi', 'You first. I haven\u2019t ordered anything, and I\u2019m not stopping long.', { mood: 'neutral' }],
    ['ryo', '{quiet}\u2026Water\u2019s there if you want it.{/quiet}', { mood: 'neutral' }]]],
  'hall:notice': [2, [
    ['aoi', 'Talent show. Your name\u2019s here. Is this another joke at someone\u2019s expense?', { mood: 'neutral' }],
    ['ryo', 'It\u2019s at mine. I didn\u2019t write it.', { mood: 'neutral' }],
    ['aoi', '{slow}\u2026Then I shouldn\u2019t have assumed.{/slow} Still not letting you tear the whole board down.', { mood: 'neutral' }]]],
  'hall:ext': [1, [
    ['ryo', 'If the fire gets out of hand, there\u2019s your chance to say you told me so.', { mood: 'neutral' }],
    ['aoi', 'I\u2019d rather you listened before I needed the extinguisher.', { mood: 'neutral' }]]] };
function bxMoment(I, a) { var k = I.id + ':' + a, B = BX[k]; SAVE.bx = SAVE.bx || {}; W.bxMem = W.bxMem || {}; if (!B || SAVE.bx[k] || W.bxMem[k] || W.dlg) return false; W.bxMem[k] = 1; ev('world:bx:start:' + k);
  scene(null, B[1], function () { W.dlg = false; var g = STORY && STORY.bondGain ? STORY.bondGain(SAVE, B[0], 'banter') : null; ev('world:bx:' + k + ':' + (g ? B[0] : 0)); if (g) { SAVE.bx[k] = 1; save(); bxpPop(B[0], g.up); } else { W.bxMem[k] = 0; } hud(); }); return true; }
function intAct(a) { var I = W.inside; if (!I) return; if (typeof loreHintExamine === 'function') loreHintExamine(I.id, a); ev('world:int:act:' + I.id + ':' + a); if (bxMoment(I, a)) return; if (I.id === 'room') ev('world:room:act:' + a);
  if (INT[I.id].dg) { dgAct(a); return; }
  if (I.id === 'train') { if (a === 'odoor') { W.dlg = true; ev('world:train:odoor'); intFade(function () { W.dlg = false; var ne = entOf('infirmary_n'); if (ne) W.inRet = ne.out.slice(); intExit(); /* EXIT-SFX train: intExit plays it */ }); return; } /* v4.29: the side door straight outside */ if (a === 'door') { W.dlg = true; intFade(function () { W.dlg = false; intGo('hall', { at: [1449, 262, 3] }); }); return; } // v4.13.1: the training room
    if (a === 'mat' || a === 'table') { trainMat(); return; }
    if (a === 'tsoda' || a === 'tfood') { trainVendAct(a); } return; }
  if (INT[I.id].hdoor) { if (a === 'door') { W.dlg = true; intFade(function () { W.dlg = false; intGo('hall', { at: INT[I.id].back }); }); return; } if (a === 'chalk') { if (!(typeof sayKey === 'function' && sayKey('cls', I.id + '_chalk'))) sayLocked(CLS_TXT[I.id]); ev('world:cls:chalk:' + I.id); } else if (CLS_LOOK[I.id] && CLS_LOOK[I.id][a]) { if (!(typeof sayKey === 'function' && sayKey('cls', I.id + '_' + a + (I.id === 'cmus' && a === 'piano' && SAVE.sota && SAVE.sota.s2 ? '2' : '')))) sayLocked(CLS_LOOK[I.id][a]); ev('world:cls:look:' + I.id + ':' + a); } return; }
  if (I.id === 'hall') {
    if (a === 'ndoor') { W.dlg = true; intFade(function () { W.dlg = false; roomIn(); }); return; }
    if (a === 'exit') { W.dlg = true; intFade(function () { W.dlg = false; var fe = entOf('infirmary_s'); if (fe) W.inRet = fe.out.slice(); intExit(); }); return; }
    if (CLS_DOOR[a]) { W.dlg = true; AU.play('door', { gain: 0.5 }); intFade(function () { W.dlg = false; intGo(CLS_DOOR[a]); ev('world:cls:in:' + CLS_DOOR[a]); }); return; } // v4.42 #3: the classrooms are open
    if (a === 'tdoor' && nurseDone()) { W.dlg = true; intFade(function () { W.dlg = false; intGo('train'); ev('world:train:on'); if (cxAdd('hall', 1)) setTimeout(function () { cxNote(['hall']); }, 1400); }); return; }
    if (HALL_TXT[a]) { if (!(typeof sayKey === 'function' && sayKey('hall', a))) sayLocked(HALL_TXT[a]); ev('world:hall:spot:' + a); } return; }
  var S = NURSE_TXT.spot;
  if (W.intBul && a !== 'door') return; // the first-visit scene is running
  if (a === 'door') { W.dlg = true; intFade(function () { intGo('hall', { at: INT.hall.back });
      if (!SAVE.intro && nurseDone()) { ev('world:open:office:leave'); exitWalk(afterOpen); } else { W.dlg = false; } }); return; }
  if (a === 'nurse') { infirmary(); return; }
  if (a === 'board') { ev('world:board'); dialog('<div class="chalkhd"><b>Survival Notes</b></div><ul class="rbl chalknotes">' + boardLines().map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>', [['OK', null, 'hot']], 'nurse_fig'); var _db = document.getElementById('wdlg'); if (_db) _db.classList.add('chalk'); return; }
  if (a === 'cabinet') { n9Cabinet(); return; }
  if (a === 'nsoda' || a === 'naid') { roomVendAct(a); return; }
  if (a === 'vend2') a = 'vend'; // v4.33: the second machine on the right wall
  if (a === 'vend') { var n = sodaN(); dialog('<b>Drink corner</b><p>' + S.vend + '</p>' + (n ? '<p class="dim">You have ' + n + ' soda' + (n > 1 ? 's' : '') + ' with you.</p>' : ''), (n && !SAVE.sodaOn ? [['Drink a soda', function () { drinkSoda('ramune'); }, 'hot']] : []).concat([['Close', null]]), null); return; }
  if (a === 'curtain' && typeof artS === 'function' && artS().f.ref && !(typeof artLostId === 'function' && artLostId('aya'))) { ev('world:refuge:aya'); scene(null, [['', '<p class="dim">Kimura Aya sits on the curtained cot with a cup of tea.</p>'], ['aya', 'The nurse let me stay. The drums are quiet now.', { mood: 'neutral' }]]); return; } // v4.37c refuge
  if (S[a]) { if (!(typeof sayKey === 'function' && sayKey('nurse', a))) sayLocked(S[a]); }
}
/* v4.36 / v4.49 t1065u: chalkboard tips board "Survival Notes" (was Standing Orders); nurse gives quests; newest 3 unlocked tips */
var ORDERS = [[0, 'Tap Guard just as the hit lands. A clean Guard blocks the most.'], [0, 'Hurt? Tap the nurse for a free bandage (+12 HP, every 90 seconds), or use a bandage from your bag.'],
  [0, 'Spirit Essence from a fight trains a card on the mat.'], [1, 'Sodas work once per fight. Drink one before a tough battle.'],
  [1, 'Hide in bushes and shadows, then tap Use beside a bully to ambush.'], [2, 'Save health items for long fights; heal before you drop low.'],
  [4, 'Gouki hits hard. Go in at full HP, best cards upgraded.']];
function boardLines() { var n = MINIS.length - minisLeft(), l = ORDERS.filter(function (o) { return n >= o[0]; }).map(function (o) { return o[1]; }); return l.slice(-3); }
function nurseHeal(free, done) { // the rest bar, HP back to full
  var h0 = SAVE.hp, chk = !!(W.inside && W.intNurse && IMG.nurse_chk), rs = chk ? REST_CHK_S : REST_S; /* v4.29 (Ernest): her first heal (the opening, after the three bullies) is the full check-up, as at any full heal */
  W.busy = true; var o = $('#wrest'); o.style.setProperty('--rt', rs + 's'); o.className = 'on act'; try { AU.play('heal', { gain: 0.5 }); } catch (eA) {} ev('world:rest:start'); try { if (chk) healAnim('check'); else actPlay('bandage'); } catch (eH) {} /* v4.12: the nurse's bandage */
  restFinishArm(o, (root.FFF_REST_MS || rs * 1000), function () { try { if (chk) healAnimEnd(); } catch (e0) {} o.className = ''; SAVE.hp = MAXHP; save(); hud(); var e = $('#wstat'); if (e) { e.classList.remove('heal'); void e.offsetWidth; e.classList.add('heal'); } W.busy = false; try { AU.play('pl_heal'); } catch (e1) {} ev('world:heal:' + (free ? 'nurse' : 'full')); ev('world:rest:done'); if (typeof vitFlo === 'function') vitFlo('hp', MAXHP - h0); if (done) done(); }); }
var OBED = { x: 778, y: 708, bTop: 640, bH: 214, bW: 150 }; // image px of the LOWER cot: Ota's (the intro student; he stays here)
var BED = { x: 778, y: 385, bTop: 317, bH: 190, bW: 150, talkDx: 52, talkDy: 6, walkMax: 6000 }; // image px of the TOP cot: where Ryo / Aoi wake after a KO (arai-nurse: the lower cot is Ota's)
function bedOn(D) { var r = W.ryo, x = Math.round(BED.x * RK), y = Math.round(BED.y * RK); r.el.classList.add('inbed'); r.x = x; r.y = y; r.dir = 0; r.v = 0; W.path = []; place(r, 0); if (r.el.dataset) r.el.dataset.dir = 0;
  var b = document.createElement('i'); b.className = 'wblanket'; b.style.left = Math.round((BED.x - BED.bW / 2) * RK) + 'px'; b.style.top = Math.round(BED.bTop * RK) + 'px'; b.style.width = Math.round(BED.bW * RK) + 'px'; b.style.height = Math.round(BED.bH * RK) + 'px'; b.style.zIndex = 100 + y + 2;
  layer.appendChild(b); W.ints.push({ el: b }); W.bedB = b; ev('world:room:bed:' + SAVE.act); }
function bedOff(D) { var r = W.ryo; if (W.bedB) { W.bedB.remove(); W.bedB = null; } r.el.classList.remove('inbed'); W.lying = false; r.x = Math.round((BED.x - BED.bW / 2 - 60) * RK); r.y = Math.round((BED.y + 20) * RK); place(r, 0); /* arai-nurse: trail reset off the cot */ if (typeof resetTrail === 'function') resetTrail(r.x, r.y, 3); }
/* sun3-ch1 (approved draft section 7): NURSE_RAID, the midpoint, staged in the nurse's office with the room's own spots */
var RAID_TAIL = { fierce: [['ryo', 'Next time I see him, I don\u2019t stop.', { mood: 'angry' }], ['aoi', 'Next time you listen, or he puts you through the wall again.', { mood: 'neutral' }]],
  strategic: [['aoi', 'He came for the safe room. That means we\u2019re hurting him.', { mood: 'neutral' }], ['ryo', '{brisk}Then we hurt him faster. Cafeteria.{/brisk}', { mood: 'neutral' }]],
  balanced: [['ryo', '{slow}I couldn\u2019t even get to him.{/slow}', { mood: 'sad' }], ['aoi', 'Neither could I. So we get to the rest of them first.', { mood: 'neutral' }]] };
function raidSpot(id) { var D = INT.room, q = D && (D.spots || []).find(function (z) { return z.id === id; }); return q ? q.at : null; }
function raidOk() { return !!(W.inside && W.inside.id === 'room' && INT.room); }
function raidDim(on) { var e = document.getElementById('raidDim'); if (on && !e) { e = document.createElement('div'); e.id = 'raidDim'; document.body.appendChild(e); requestAnimationFrame(function () { e.classList.add('on'); }); }
  else if (!on && e) { e.classList.remove('on'); setTimeout(function () { e.remove(); }, 600); } }
function raidFlicker(next) { raidDim(1); AU.play('swirl', { gain: 0.3 }); ev('world:raid:dim'); opnT(next, 900); }
/* @@GOIKE_RAID_BEGIN goike-nurse (Erik t1221u/t1224u) + arai-nurse (Erik t1615u/t1617u): the raid, restaged. Ota, the intro student the nurse put in the LOWER cot, lies there from the intro until the Art Wing hand-in; Gouki walks AROUND everyone (rdPath), drains him (fatal), Ryo lands between the two vending machines, the nurse checks him and covers him. Art: tools/arainurse/ota.js (bed overlays ota_bed_*). */
IMG.kaede_sheet = 'assets/img/b59b01e548916d3d.webp';
/* the LOWER cot (the old top-cot numbers + 160); k scales the overlay up to the mattress */
var RDY = { seat: [455, 432], stand: [392, 426], hand: [418, 428], land: [283, 172], deadTop: 362, deadX: 483, k: 1.2, sheet: [440, 366, 86, 150], nurseAt: [394, 436] };
function rdPose(el, pose) { var s = SPH / 272 * 1.3 * (RDY.k || 1), zh = 275 * s; if (pose !== 'sheet') s *= (RDY.bs || 1); var w = 130 * s, h = (RDY.ih || 275) * s; /* @@ODAFACE bed (Ernest t4121u, t4135u): the _lt overlays (sheet shortened) and the WHOLE figure scaled by RDY.bs; centred on the same x, top nudged by RDY.bdy so his head stays on the pillow; same z */
  el.style.backgroundImage = 'url(' + (pose === 'sheet' ? IMG.kaede_sheet : IMG['ota_bed_' + pose]) + ')'; el.style.backgroundSize = '100% 100%'; el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px'; el.dataset.pose = pose;
  var z = 100 + Math.round(RDY.deadTop + zh - 40); if (pose === 'sheet') { var b = RDY.sheet; el.style.width = b[2] + 'px'; el.style.height = b[3] + 'px'; el.style.transform = 'translate3d(' + b[0] + 'px,' + b[1] + 'px,0)'; el.style.zIndex = z; return; } /* ONE hospital sheet over the whole bed */
  el.style.transform = 'translate3d(' + (RDY.deadX - w / 2).toFixed(1) + 'px,' + (RDY.deadTop + (RDY.bdy || 0)) + 'px,0)'; el.style.zIndex = z; }
function rdVicMake() { if (W.raidVic) return W.raidVic; var e = document.createElement('div'); e.className = 'wsp rdvic'; e.dataset.who = 'ota'; rdPose(e, 'rest'); layer.appendChild(e); W.ints.push({ el: e }); W.raidVic = e; ev('world:raid:vic:in');
  if (W.rdBedNext) { var n = W.rdBedNext; W.rdBedNext = null; setTimeout(n, 350); } return e; }
/* script hook: the lines wait until he is lying down (failsafe so a stalled walk never hangs the scene) */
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
    opnMove([{ s: r, to: RDY.land, sp: 1100 }], function () { AU.play('fist', { gain: 0.4 }); var le = lieEl(rdHero(), r.x, r.y, 1, r.x < g.x, 1); /* herolie (Ernest t4194u): whoever charged lands (the leader slot), head toward the wall, away from Gouki */ if (le) { layer.appendChild(le); W.ints.push({ el: le }); W.raidLie = le; r.el.style.visibility = 'hidden'; } opnFace(W.aoi, r.x, r.y); ev('world:raid:punch'); opnT(next, 650); }); }); }
function raidStand(next) { var g = W.raidGk, r = W.ryo; if (g && W.raidLie) { opnPath(g, rdPath(g.x, g.y, r.x + 44, r.y + 50, rdAvoid().filter(function (p) { return Math.hypot(p[0] - r.x, p[1] - r.y) > 2; })), 90, {}, function () { opnFace(g, r.x, r.y); ev('world:raid:over'); next(); }); } else next(); }
function raidOut(next) { var g = W.raidGk, dr = raidSpot('door'); if (!g || !dr) { raidDim(0); next(); return; } var r = W.ryo, to = [dr[0], dr[1] + 30];
  opnPath(g, rdPath(g.x, g.y, to[0], to[1], rdAvoid().filter(function (p) { return Math.hypot(p[0] - r.x, p[1] - r.y) > 2; }).concat([[RDY.land[0], RDY.land[1]]])), 100, {}, function () { opnRm(g); W.raidGk = null; raidDim(0); if (W.raidW) { W.raidW.remove(); W.raidW = null; } ev('world:raid:gouki:out'); next(); }); }
function raidWake(next) { SAVE.sc = SAVE.sc || {}; SAVE.sc.raid = 1; if (!W.rdNoVic) SAVE.sc.rdDead = 'ota'; save(); fadeBlack(function () { if (W.raidLie) { W.raidLie.remove(); W.raidLie = null; } var r = W.ryo, p = INT.room.wakeP || [r.x, r.y], n = W.intNurse; r.x = p[0]; r.y = p[1]; r.el.style.visibility = ''; place(r, 0); if (n) opnFace(r, n.x, n.y); resetTrail(r.x, r.y, 3); }, function () { ev('world:raid:wake'); next(); }); }
/* the nurse walks to the cot, kneels, checks, draws the sheet over Ota, and goes back to her spot; nobody wakes */
function raidCheck(next) { var n = W.intNurse, y = W.raidVic; if (!n || !y || !raidOk()) { next(); return; } var home = (typeof INT !== 'undefined' && INT.room && INT.room.nurse) ? [INT.room.nurse[0], INT.room.nurse[1]] : [n.x, n.y], k = opnK(); /* W2-RAIDHOME: back to her desk spot, not wherever she stood */
  opnPath(n, rdPath(n.x, n.y, RDY.nurseAt[0], RDY.nurseAt[1], rdAvoid().filter(function (p) { return Math.hypot(p[0] - n.x, p[1] - n.y) > 2; })), 100, {}, function () { opnFace(n, RDY.deadX, RDY.deadTop + 80); try { opnNurseKneel(n, 1); } catch (eK) {} ev('world:raid:nurse:check');
    opnT(function () { rdPose(y, 'sheet'); AU.play('tick', { gain: 0.4 }); ev('world:raid:vic:sheet'); }, 1300); opnT(function () { try { opnNurseKneel(n, 0); } catch (eK) {} opnPath(n, rdPath(n.x, n.y, home[0], home[1], rdAvoid().filter(function (p) { return Math.hypot(p[0] - n.x, p[1] - n.y) > 2; })), 90, {}, function () { opnFace(n, W.ryo.x, W.ryo.y); next(); }); }, 2000); }); }
/* if there is no Ota in the cot (a save that never got the intro bed scene) Gouki takes what is left of the cot, and the lines say so */
function rdFallbackLines(out) { W.rdBedNext = null; W.rdNoVic = !(SAVE.sc && SAVE.sc.otaBed); if (!W.rdNoVic) return out; W.raidVic = null; ev('world:raid:novic');
  return out.map(function (l) { var t = (l && l[1] && typeof l[1] === 'string') ? l[1] : '';
    if (l && l[0] === '@fn' && (l[1] === raidCheck || l[1] === rdBed)) return null;
    if (l && l[0] === 'ota') return null;
    if (l && l[0] === 'nurse' && /You are, Ota/.test(t)) return null;
    if (/Ota lies under/.test(t)) return ['', '<p class="dim">He stops at the lower cot. Nobody lies there now. The blanket still holds a dent where someone did.</p>'];
    if (/lays a hand on Ota/.test(t)) return ['', '<p class="dim">He lays a hand flat on the empty blanket. A last thread of purple light pulls out of it, into his fist, like he is collecting what is left of someone.</p>'];
    if (/kneels by the cot/.test(t)) return null;
    if (l && l[0] === 'ryo' && /Get your hand off him/.test(t)) return ['ryo', '{shout}Get away from that cot!{/shout}', l[2]];
    if (l && l[0] === 'nurse' && /Ota came in cold/.test(t)) return ['nurse', '{slow}He didn\u2019t come for anyone in this room. He came for what was left of the ones he already took.{/slow}', { mood: 'sad' }];
    if (l && l[0] === 'nurse' && /nothing left in him to wake/.test(t)) return null;
    return l; }).filter(Boolean); }
/* @@GOIKE_RAID_END */
/* @@HEROLIE_RAID_BEGIN herolie (Ernest t4194u): the raid follows whoever you are playing. The leader slot (W.ryo) is the one who charges Gouki and
 * takes the punch; with Aoi leading it is Aoi who shouts, charges, lands between the vending machines and wakes, and the lines that named Ryo swap
 * speaker / pronoun. Ryo playing: the script is unchanged. */
function rdHero() { var r = W.ryo, w = r && r.el && r.el.dataset ? r.el.dataset.who : ''; return (w === 'aoi' || w === 'ryo') ? w : (SAVE.act === 'aoi' ? 'aoi' : 'ryo'); }
var RAID_TAIL_AOI = { fierce: [['aoi', '{quiet}Next time I see him, I don\u2019t miss.{/quiet}', { mood: 'angry' }], ['ryo', 'Next time you wait for me. Or he puts you through the wall again.', { mood: 'neutral' }]],
  strategic: RAID_TAIL.strategic,
  balanced: [['aoi', '{slow}I couldn\u2019t even get to him.{/slow}', { mood: 'sad' }], ['ryo', 'Neither could I. So we get to the rest of them first.', { mood: 'neutral' }]] };
function rdHeroLines(out) { if (rdHero() !== 'aoi') return out; ev('world:raid:hero:aoi');
  return out.map(function (l) { var t = (l && typeof l[1] === 'string') ? l[1] : '';
    if (l && l[0] === 'ryo' && (/Get your hand off him/.test(t) || /Get away from that cot/.test(t))) return ['aoi', t, l[2]];
    if (l && l[0] === '' && /One punch\. Ryo flies back/.test(t)) return ['', '<p class="dim">One punch. Aoi flies back across the floor, hits the wall between the vending machines and slides down. She doesn\u2019t get up.</p>'];
    if (l && l[0] === 'aoi' && /^\{fast\}Kazan!\{\/fast\}$/.test(t)) return ['ryo', '{shout}Aoi!{/shout}', l[2]];
    if (l && l[0] === 'ryo' && /He walked right in/.test(t)) return ['aoi', 'He walked right in. {slow}I didn\u2019t even reach him.{/slow}', l[2]];
    if (l && l[0] === 'aoi' && /He wasn.t fighting you\. He was feeding/.test(t)) return ['ryo', 'He wasn\u2019t even fighting you. He was feeding.', l[2]];
    return l; }); }
/* @@HEROLIE_RAID_END */
/* @@FFF_OTAR_BEGIN (tools/arainurse: Ota, the Ch1 intro student, drawn on the new rig by ota.js and baked to world/ota_*.webp; he stays in the lower cot and is Gouki's victim in the nurse's-office raid)
 * Registers his sheets (walk/run/idle/sit/map/fig + the three sickbed overlays), points the intro's Ota sprite (OGM.ota) at them and gives him his own painted portrait
 * (portraits/ota_neutral|sad). No loops: the bed overlay is one div that lives with the room (W.ints) and is dropped when it is left. */
(function () {
  try {
    var V = 'ota1';
    ['ota_walk', 'ota_run', 'ota_idle', 'ota_sit', 'ota_map', 'ota_fig', 'ota_bed_rest', 'ota_bed_drain', 'ota_bed_dead'].forEach(function (k) { IMG[k] = /^ota_bed_/.test(k) ? 'world/' + k + '_lt.webp?v=lt1' : 'world/' + k + '.webp?v=' + V; }); RDY.ih = 497 / 2; RDY.bs = 0.78; RDY.bdy = 6; /* @@ODAFACE (Ernest t4121u): Ota in the bed at his real height (tools/odaface/bedfit.py: the sheet over his legs shortened, head and torso untouched; 260x550 -> 260x497) */ /* v6.5.84 (Erik t3897u): the bed art was repainted at Ota's walking-sprite scale (tools/arainurse/ota.js bedBust), so it gets its own cache key */
    SHC.ota_idle = 4; SHC.ota_walk = 8; SHC.ota_run = 8; SHC.ota_sit = 4; BW_IDS.ota = 1;
    OGM.ota = 'ota'; PT.ota = 'ota_fig'; PT.ota_fig = 'ota_fig'; NM.ota = 'Ota';
    if (typeof PT_PAINT === 'object') { PT_PAINT.ota = 'ota'; PT_PAINT.ota_fig = 'ota'; }
    if (typeof PT_HAS === 'object') { PT_HAS.ota_neutral = 1; PT_HAS.ota_sad = 1; }
    root.FFF_OTAR = { v: 1 };
    ev('world:otar:ready');
  } catch (eO) { try { ev('world:otar:err:' + (eO && eO.message)); } catch (e2) {} }
})();
/* the lower cot shows Ota as ONE overlay (pillow, bust, blanket) from the moment he is put to bed until the raid; no separate sprite + blanket */
function otaBedLook(o) { try { if (o && o.el) o.el.style.visibility = 'hidden'; if (W.otaB) { W.otaB.remove(); W.otaB = null; } if (!W.raidVic && raidOk()) rdPose(rdVicMake(), 'rest'); } catch (eB) {} }
/* @@FFF_OTAR_END */
function raidTail(next) { if (typeof nurseGoHome === 'function') nurseGoHome(); /* W2-RAIDHOME: safety net (no-op when she is already home): the nurse never stands mid-room after the raid */ var T = rdHero() === 'aoi' ? RAID_TAIL_AOI : RAID_TAIL; scene(null, T[bondPathKey()] || T.balanced, next); }
function roomNurse(at, scared) { var D = INT.room, use = IMG.nurse_map && IMG.nurse_walk && !root.FFF_NO_BW, n = W.intNurse = intSprite(use ? 'nurse_map' : 'nurse', 90, 'rn-nurse'); n.x = at[0]; n.y = at[1]; if (scared) n.el.classList.add('scared'); if (use) { n.el.dataset.cel = 1; waddle(n, 0, Math.PI / 2); } else place(n, 0); return n; }
/* nurse-fix: the patient clip (<who>_pat) was fetched only when the bandaging starts, so he blinked out for its load; fetch it with the nurse */
var roomNurse0 = roomNurse; roomNurse = function () { var r = roomNurse0.apply(this, arguments); try { W._imgPin = W._imgPin || []; ['nurse_walk', 'nurse_idle', 'nurse_kn', 'nurse_chk', 'ryo_pat', 'aoi_pat'].forEach(function (k) { var u = IMG[k]; if (u) { var im = new Image(); im.decoding = 'async'; im.src = u; if (im.decode) im.decode().catch(function () {}); W._imgPin.push(im); } }); } catch (e) {} return r; };
function roomBullies() { var D = INT.room; W.intBul = D.bullies.map(function (b) { if (IMG[b[0] + '_walk'] && IMG[b[0] + '_map'] && !root.FFF_NO_BW) { var c = intSprite(b[0] + '_map', SPH, 'rbully'); c.x = b[1][0]; c.y = b[1][1]; waddle(c, 0, b[2] ? Math.PI : 0); c.el.dataset.cel = 1; return c; } /* v4.28: the opening's three bullies, cel everywhere (their walk model's stand frame) */
  var s = intSprite(IMG[b[0]] ? b[0] : b[0] + '_map', SPH, 'rbully'); s.x = b[1][0]; s.y = b[1][1]; s.flip = !!b[2]; place(s, 0, s.flip ? ' scaleX(-1)' : ''); return s; }); }
function roomBoard() { var D = INT.room, b = $('#wiboard') || document.createElement('i'); b.id = 'wiboard'; b.className = ''; b.textContent = ''; /* v4.36: no quest marker on the tips board */ var r = D.spots.find(function (s) { return s.id === 'board'; }).r; b.style.left = ((r[0] + r[2]) / 2) + 'px'; b.style.top = (r[1] - 6) + 'px'; map.appendChild(b); }
/* the room itself: mode {} a visit (first visit = the scene), {post} after the office fight, {wake} after a defeat */
function roomIn(mode) { mode = mode || {}; var D = INT.room, first = !nurseDone() && !mode.post;
  var at = mode.at ? mode.at : mode.wake ? D.cot.concat([0]) : mode.post ? D.postAt.concat([3]) : D['in']; intGo('room', { at: at, mode: mode }); W.room = { mode: mode };
  if (first) { roomNurse(D.nurseFirst, true); roomBullies(); } else roomNurse(mode.wake ? D.wakeN : D.nurse);
  if (!first) { qEnsure(); roomStudents(null); qMark(); if (SAVE.sc && SAVE.sc.otaBed && !otaLeftBed()) roomOtaBed(); } /* v4.46: no parked cohorts. patch7g: Ota stays in the lower cot on later visits (skipped on a wake-in-bed, that cot is Ryo/Aoi's). patch7h: after the Library he leaves the bed. */
  if (mode.post) W.intDown = D.down.map(function (b, j) { var id = b[0].replace('_down', ''), le = lieEl(id, b[1][0], b[1][1] - 6, 1, j === 1, 1); if (le) { layer.appendChild(le); W.ints.push({ el: le }); return { el: le }; } // v4.27: laid out in cel
    var i = document.createElement('img'); i.className = 'idown'; i.src = IMG[b[0]]; i.style.left = (b[1][0] - 58) + 'px'; i.style.top = (b[1][1] - 34) + 'px'; i.style.zIndex = 100 + b[1][1]; layer.appendChild(i); W.ints.push({ el: i }); return { el: i }; }); // the three of them, knocked out on the floor
  roomBoard(); ev('world:room:on' + (mode.wake ? ':wake' : first ? ':first' : mode.post ? ':post' : mode.restore ? ':restore' : ''));
  if (mode.wake) { if (!first && mode.energy && typeof energyKoWake === 'function') { energyKoWake(D); return; } if (!first && typeof v630KoWake === 'function') { v630KoWake(D); return; } /* v4.37a (Ernest t898u): whoever fell (Ryo or Aoi) wakes LYING IN THE BED (front frame under a cel blanket, head on
     * the pillow), gets out, walks over to the nurse and talks to her. Health / yen rules unchanged (they happen before this). */
    W.lying = true; W.cut = true; W.cutRun = null; W.aoi.x = D.wakeP[0]; W.aoi.y = D.wakeP[1]; W.aoi.dir = 2; place(W.aoi, 0); W.dlg = true; bedOn(D);
    var ln = first ? NURSE_TXT.wake0 : NURSE_TXT.wake, pid = other(SAVE.act), mp = function (L) { return L.map(function (l) { return [l[0] === '{P}' ? pid : l[0], ntx(l[1])]; }); };
    setTimeout(function () { scene('', mp(ln), function () { bedOff(D); ev('world:room:bed:up');
      var tx = first ? D.cotStand : [D.wakeN[0] + BED.talkDx, D.wakeN[1] + BED.talkDy], fin = function () { W.runUp = false; W.ryo.dir = first ? 0 : dirTo(W.ryo, D.wakeN[0], D.wakeN[1]); place(W.ryo, 0); resetTrail(W.ryo.x, W.ryo.y, W.ryo.dir); W.cut = false;
        if (first) { ev('world:room:wake:done'); firstScene(true); return; } ev('world:room:bed:atnurse'); scene('', mp(NURSE_TXT.wake2), function () { ev('world:room:wake:done'); W.dlg = false; nurseGoHome(); }); };
      W.runUp = true; W.dlg = false; W.cut = false; var t0 = performance.now(), ok = walkTo(tx[0], tx[1], true, false); if (ok === false) { W.ryo.x = tx[0]; W.ryo.y = tx[1]; fin(); return; }
      (function wait() { if ((!W.path || !W.path.length) && performance.now() - t0 > 300 || performance.now() - t0 > BED.walkMax) { W.path = []; W.dlg = true; fin(); return; } setTimeout(wait, 60); })(); }); }, 160); return; }
  if (first && W.opnCarryIn) { W.dlg = true; opnOfficeIn(); return; } // patch7g: carried in, set down, then walk to the bullies
  if (first) { W.dlg = true; var p = findPath(W.ryo.x, W.ryo.y, D.stage[0], D.stage[1]); W.path = p || []; W.arrive = { intStage: 1 }; ev('world:room:walkin'); if (!W.path.length) arrived(); return; } // you walk in, then they see you
  if (mode.post) { W.dlg = true; tell('nurse'); tell('gouki'); SAVE.sc.kn = 1; SAVE.sc.k_mb_lib = 1; save(); /* v4.14: she names Mizuno only; v6564-nurse: intro card waits until she says her name in nurse2 */
    var afterNurse2 = function () { W.dlg = true; nurseHeal(true, function () { SAVE.sc.nurse = 1; nurseSyncName(); save(); try { nurseQuestArm(); } catch (eQA) {} roomBoard(); scene('nurse4', [['@tip', 'bond']], function () { (W.intDown || []).forEach(function (s) { s.el.classList.add('out'); }); setTimeout(function () { (W.intDown || []).forEach(function (s) { s.el.remove(); }); W.intDown = null; }, 900); W.dlg = false; ev('world:nurse:first:done'); nurseGoHome(); if (cxAdd('nurse', 2)) cxNote(['nurse']); }); }); };
    var goNurse2 = function () { scene('nurse2', null, afterNurse2); };
    if (roomOtaSeat()) { ev('world:open:ota:post'); opnOtaBed(goNurse2); } else goNurse2(); return; }
  if (qReady() && !mode.wake) { W.dlg = true; setTimeout(function () { qTurnIn(); }, Math.round(500 * cinK())); return; } /* v4.35: back with a quest done: hand it in */
  if (mode.restore) return; var bl = NURSE_TXT.back; var nline = bl[(SAVE.fights | 0) % bl.length]; if (typeof nurseSay === 'function') nurseSay(nline); else if (typeof comment === 'function') comment(['ryo', nline]);
}
function firstScene(woke) { W.dlg = true; (W.intBul || []).forEach(function (s) { if (s.el.dataset.cel) { s.bwd = null; waddle(s, 0, Math.atan2(W.ryo.y - s.y, W.ryo.x - s.x)); return; } s.flip = s.x > W.ryo.x ? true : false; place(s, 0, s.flip ? ' scaleX(-1)' : ''); }); // they turn to face you (v4.28: cel, the facing row)
  var L = SCENES.nurse1; if (woke) L = L.slice(1).map(function (l) { return l[0] === 'bully4' && /walked in/.test(l[1]) ? [l[0], 'Look who\u2019s awake. The delinquent and a new girl.'] : l; });
  scene(woke ? '' : 'nurse1', woke ? L : null, function () { ev('world:scene:end:nurse1'); nurseFight(); });
  if (W.opnAfterCb) { var _c = W.opnAfterCb; W.opnAfterCb = null; _c(); } }
function nurseFight() { if (!W.inside) return; ev('world:nurse:fight'); W.fwRafNext = 1; var B = (W.intBul || []).filter(function (b) { return b && b.el && b.el.parentNode; }), r = W.ryo, f = B.slice().sort(function (a, b) { return Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y); })[0];
  scriptedFight({ key: 'nurse', lines: null, grp: ['bully1', 'bully2', 'bully4'], foe: f ? { x: B.reduce(function (a, b) { return a + b.x; }, 0) / B.length, y: B.reduce(function (a, b) { return a + b.y; }, 0) / B.length } : null, charge: B, ctx: { nurse: 1, fastWalk: 1 } }); /* v6.5.42 t2894u: the bullies fast-walk in; Ryo still runs */ } // v4.37a: both sides charge
/* v4.11 API names kept: roomEnter (walk in from the door outside: the hallway), roomOpen (straight into the room), roomLeave */
function roomEnter() { if (W.inside || W.fading) return; ev('world:room:enter'); W.path = []; W.dlg = true; intFade(function () { W.dlg = false; intGo('hall');
  if (root.FFF_HALL_AUTO) { var s = INT.hall.spots[0]; setTimeout(function () { walkTo((s.r[0] + s.r[2]) / 2, (s.r[1] + s.r[3]) / 2, true, true); }, 30); } }); } // test hook: the old suites run straight down the hallway
function roomOpen(mode) { roomIn(mode); }
function roomLeave() { intExit(); }
function rmAct(a) { intAct(a); }
CXD.nurse = { k: 'Ally', n: (typeof nurseLabel === 'function' ? nurseLabel() : 'Nurse'), img: 'nurse_fig', get a() { return mzUi('The school nurse. Sharp, careful, and braver than she thinks. She ran into Mizuno at lunch and sent you after him; each time you come back, she tells you what she has heard since. Come back after your battles and tap her in the Nurse\u2019s Office for a heal; her chalkboard lists what she knows. The training room is next door.', 'The school nurse. Sharp, careful, and braver than she thinks. She sent you to the Library to save the students; each time you come back, she tells you what she has heard since. Come back after your battles and tap her in the Nurse\u2019s Office for a heal; her chalkboard lists what she knows. The training room is next door.'); } };
CX_ORDER.splice(CX_ORDER.indexOf('infirmary'), 0, 'nurse');
/* v4.13 dropped cards: the card itself, big in the won-card spotlight, "Card dropped from <name>", Next (locked for the first
 * second, as on the victory screen); several drops one after another. */
var DROP_LOCK = 1000, DROP_AUTO = 5000;
function armModalUnlock(btn, ms, onReady) {
  var t0 = performance.now(), done = 0;
  var to = (root.FFF_NATIVE_TO || setTimeout);
  var si = (root.FFF_NATIVE_SI || setInterval);
  var cii = (root.FFF_NATIVE_CII || clearInterval);
  var iv = 0;
  function ready() {
    if (done) return; done = 1;
    try { if (iv) cii(iv); } catch (e0) {}
    try { if (btn) btn.disabled = false; } catch (e1) {}
    if (onReady) try { onReady(); } catch (e2) {}
  }
  to(ready, ms | 0);
  iv = si(function () { if (performance.now() - t0 >= (ms | 0)) ready(); }, 80);
  return { t0: t0, ready: ready, locked: function () { return !done && performance.now() - t0 < (ms | 0) - 20; } };
}
function dropFrom(st) { var f = (st.foes || []).filter(Boolean); if (f.length !== 1) return ''; var id = String(f[0]), c = CD.chars[id] || CD.chars[id.replace(/_j$/, '')] || CD.chars[id.replace(/g$/, '')]; return c && c.name || ''; }
function dropSpot(ids, from, done) { var q = (ids || []).slice(), CARDS = root.ENGINE.cards(); if (!q.length) { if (done) done(); return; }
  var s = $('#wspot'); if (!s) { s = document.createElement('div'); s.id = 'wspot'; document.body.appendChild(s); }
  W.dlg = true; W.path = []; W.arrive = null; stickEnd(); W.stv = null; var tf = $('#wtoast'); if (tf) tf.classList.remove('go'); // the win line was already on the result screen
  (function next() { var id = q.shift(), c = CARDS[id]; if (!c) { if (q.length) next(); else fin(); return; }
    s.innerHTML = ''; s.appendChild(UI.cardEl(Object.assign({ u: 'ws' }, c), 'big'));
    var cap = document.createElement('p'); cap.className = 'wcap'; var fo = (W.dropCh || {})[id]; cap.textContent = (from ? 'Card dropped from ' + from : 'Card dropped') + (fo ? ' \u00b7 for ' + CNAME[fo] : ''); /* v4.30.1: always who it is for */ /* v4.30: a drop for the partner says so */ s.appendChild(cap);
    var b = document.createElement('button'); b.className = 'hot wnext'; b.textContent = q.length ? 'Next' : 'Nice!'; b.disabled = true; s.appendChild(b); // a quick acknowledge (like the old text box's reply); it also goes on its own after DROP_AUTO
    s.className = 'on r-' + (c.rarity || 'common'); AU.play('deal', { gain: 0.8 }); AU.play('buff', { gain: 0.5 }); ev('world:drop:spot:' + id);
    var lockMs = root.FFF_DROP_LOCK != null ? root.FFF_DROP_LOCK : DROP_LOCK;
    var autoMs = root.FFF_DROP_AUTO != null ? root.FFF_DROP_AUTO : DROP_AUTO;
    var _nto = (root.FFF_NATIVE_TO || setTimeout), _nci = (root.FFF_NATIVE_CI || clearTimeout);
    var arm = armModalUnlock(b, lockMs, function () { ev('world:drop:unlock:' + id); });
    var auto = _nto(function () { if (s.classList.contains('on') && !s.classList.contains('take')) { ev('world:drop:auto:' + id); arm.ready(); b.onclick({ stopPropagation: function () {} }); } }, autoMs);
    b.onclick = function (e) { e.stopPropagation(); if (arm.locked()) return; _nci(auto); AU.play('place', { gain: 0.7 }); ev('world:drop:next:' + id); s.classList.add('take');
      _nto(function () { s.className = ''; s.innerHTML = ''; if (q.length) next(); else fin(); }, 320); }; })();
  function fin() { W.dlg = false; ev('world:drop:done'); if (done) done(); } }
/* ================= v4.13 GLOWING TAGS: how you enter and use things =================
 * Every door you can go through and every thing you can use wears a small glowing tag (Enter / Get drink / Read / Exit /
 * Use / Talk), always visible. Tap the tag when you stand close enough (it lights up brighter) and it happens; too far and
 * it says "Move closer". Walking (stick, keys, taps on the ground or on the door itself) never opens anything, so there is no
 * re-entry loop, no latch and nothing to reset: it works every time you are in range. Keyboard: E or Enter (shown on the tag);
 * interact() is the one action a controller button can call later. */
var TAG_WALK = {}; // v4.13.1: indoors a tap on a door or an object walks up to it and uses it (no indoor door tags any more)
/* v4.13.1 (Ernest): Enter tags stay ONLY on the building doors outside. Indoors the doorways are natural again: walk into one
 * (or tap it) and you go through; a doorway only arms once you have stepped ~70 px away from it, so coming through it
 * never bounces you straight back. Things you use (chalkboard, cabinet, vending / food machines, the deck table in the Training Room (v4.15: the only one there),
 * a search spot, the vending machines outside) have no word tag: the object itself glows softly and is the tap target;
 * E / Enter and the controller's Use button still use the nearest one. People (the nurse, relays, Gouki) keep their tags. */
var TRANS = { exit: 1, ndoor: 1, d1: 1, d2: 1, d3: 1, door: 1, deep: 1, tdoor: 1, odoor: 1, exit2: 1, exit3: 1 }, OBJ = { notice: 1, board: 1, cabinet: 1, vend: 1, vend2: 1, nsoda: 1, naid: 1, vsoda: 1, vfood: 1, tsoda: 1, tfood: 1, search: 1, table: 1, chalk: 1, tdesk: 1, cab: 1, desk: 1, piano: 1 }; // v4.15: bag / dummy / mat / rack are scenery now
/* v6.1 doorways: the whole rectangle (plus the walkable lip on the room side) is the door. The door you just came through stays quiet until you step off its lip, so a spawn inside it never bounces and a tight room never needs a 70 px arming walk. */
function rectDist(r, x, y) { if (!r) return 1e9; var dx = x < r[0] ? r[0] - x : x > r[2] ? x - r[2] : 0, dy = y < r[1] ? r[1] - y : y > r[3] ? y - r[3] : 0; return Math.hypot(dx, dy); }
function reachSide(r, x, y) { if (!r) return null; var m = 22, pts = [], xs = [r[0] + 16, (r[0] + r[2]) / 2, r[2] - 16], ys = [r[1] + 16, (r[1] + r[3]) / 2, r[3] - 16], best = null, bd = 1e9;
  xs.forEach(function (px) { pts.push([px, r[1] - m], [px, r[3] + m]); }); ys.forEach(function (py) { pts.push([r[0] - m, py], [r[2] + m, py]); });
  pts.forEach(function (p) { if (!okAt(p[0], p[1])) return; var d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = p; } }); return best; }
function doorSpot(sp) { return !!(sp && TRANS[sp.id]); }
/* v6.7.32 (Erik): the activation rectangle of a rendered N/E/W door follows the door that is actually drawn.
 * Along the wall, the span is the rendered door box (FFF_BDOOR_ALL stores it on the spot as _bdoorVis),
 * so blank wall above, below, or beside a standardized door never activates it. Across the wall, the
 * existing tight sill lip on the room side is kept, so touching the door itself still walks through.
 * South flat thresholds, and doors with no rendered overlay, keep the previous rectangle. */
function doorTrigRect(sp) {
  if (!sp || !sp.r) return null;
  var r = sp.r, D = W.inside && INT[W.inside.id], o0 = D && D.open && D.open[0];
  var x0 = r[0], y0 = r[1], x1 = r[2], y1 = r[3];
  if (o0) {
    if (y0 < o0[1] && y1 > o0[1] + 22) y1 = o0[1] + 22;
    if (y1 > o0[3] && y0 < o0[3] - 28) y0 = o0[3] - 28;
    if (x0 < o0[0] && x1 > o0[0] + 28) x1 = o0[0] + 28;
    if (x1 > o0[2] && x0 < o0[2] - 28) x0 = o0[2] - 28;
  }
  var v = sp._bdoorVis;
  if (v && v.box && D && v.room === D.id) {
    if (v.side === 'E' || v.side === 'W') {
      y0 = v.box[1]; y1 = v.box[1] + v.box[3];
      /* the north-wall floor trim above can clip a side door whose old rect starts high on the wall;
         keep the room-side sill from the door's own rectangle so the drawn door stays reachable */
      x0 = r[0]; x1 = r[2];
      if (o0) {
        if (x0 < o0[0] && x1 > o0[0] + 28) x1 = o0[0] + 28;
        if (x1 > o0[2] && x0 < o0[2] - 28) x0 = o0[2] - 28;
      }
    } else if (v.side === 'N') {
      x0 = v.box[0]; x1 = v.box[0] + v.box[2];
    }
  }
  return [x0, y0, x1, y1];
}
function doorLip(sp, x, y) {
  if (!sp) return false;
  if (!sp.r) return Math.hypot(x - sp.at[0], y - sp.at[1]) < 16;
  var t = doorTrigRect(sp);
  return x >= t[0] && x <= t[2] && y >= t[1] && y <= t[3];
}
function doorNear() { if (!W.inside) return null; var D = INT[W.inside.id]; if (!D || !D.spots) return null; var ryo = W.ryo, best = null, bd = 1e9;
  D.spots.forEach(function (sp) { if (!doorSpot(sp) || !sp.r) return; var d = rectDist(doorTrigRect(sp) || sp.r, ryo.x, ryo.y); if (d === 0 && d < bd) { bd = d; best = sp; } }); return best; }
function propCloser(sp) { var t = tagNear(); if (!t || !t.act || doorSpot({ id: t.act.int })) return false; var dd = rectDist(sp.r, W.ryo.x, W.ryo.y), td = Math.hypot(W.ryo.x - t.ax, W.ryo.y - t.ay); return td + 8 < dd || td < 72; }
/* a Chapter 1 door that stays shut until its hurdles, crates, murals, keys or seals are done. null = an ordinary doorway. */
function ch1Gate(sp) { var I = W.inside; if (!I || !sp) return null; var D = INT[I.id], id = sp.id, dd;
  if (D.lib && typeof LIBG !== 'undefined' && LIBG[D.lib] && (dd = LIBG[D.lib].doors[id]) && dd.lock) return libLocked(D.lib, id) ? 'lock' : 'open';
  if (D.art && typeof ARTG !== 'undefined' && ARTG[D.art] && (dd = ARTG[D.art].doors[id]) && dd.lock === 'wall') return artMurN() < 3 ? 'lock' : 'open';
  if (D.cafe && typeof CAFG !== 'undefined' && CAFG[D.cafe] && (dd = CAFG[D.cafe].doors[id]) && dd.lock === 'shutter') return cafOpen() ? 'open' : 'lock';
  if (D.gym && typeof GYMG !== 'undefined' && GYMG[D.gym] && (dd = GYMG[D.gym].doors[id]) && dd.lock === 'seals') return gymOpen() ? 'open' : 'lock';
  return null; }
function ch1Act(id) { var D = INT[W.inside.id]; if (D.lib) libAct(id); else if (D.art) artAct(id); else if (D.cafe) cafAct(id); else if (D.gym) gymAct(id); }
function useDoor(sp) { var I = W.inside; if (!I || !sp) return false; W.doorHold = sp.id; ev('world:int:walkin:' + I.id + ':' + sp.id); stickEnd(); W.stv = null; W.path = []; W.ryo.v = 0; W.arrive = { int: sp.id, face: sp.face, id: 'int:' + sp.id }; arrived(); return true; }
function intDoorsFrame() { var I = W.inside; if (!I || !W.on) return; var D = INT[I.id]; if (!D || !D.spots) return;
  if (W.doorFor !== I) { W.doorFor = I; W.doorHold = null; D.spots.forEach(function (sp) { if ((doorSpot(sp) || ch1Gate(sp)) && doorLip(sp, W.ryo.x, W.ryo.y)) W.doorHold = sp.id; }); }
  if (!tagsLive() || W.intBul || W.arrive || root.FFF_DOOR_AUTO) return; var r = W.ryo, held = W.doorHold;
  if (held) { var hs = D.spots.find(function (s) { return s.id === held; }); if (!hs || (!doorLip(hs, r.x, r.y) && (r.moving || !hs.at || Math.hypot(r.x - hs.at[0], r.y - hs.at[1]) > 28))) { W.doorHold = held = null; W.doorBeepId = null; ev('world:door:armed'); } }
  for (var i = 0; i < D.spots.length; i++) { var sp = D.spots[i]; if (sp.id === held || !doorLip(sp, r.x, r.y)) continue; var gate = ch1Gate(sp);
    if (gate === 'lock') { W.doorHold = sp.id; ch1Act(sp.id); return; }
    if (!gate && D.c2 && root.FFF_BDOOR && FFF_BDOOR.locked && FFF_BDOOR.locked(c2Room(), sp.id)) { W.doorHold = sp.id; stickEnd(); W.stv = null; W.path = []; W.ryo.v = 0; c2Act(sp.id); return; }
    if (gate === 'open' || doorSpot(sp)) { if (propCloser(sp)) return; useDoor(sp); return; } } }
var TAGS_IN = { hall: { notice: 'Read' }, c1a: { chalk: 1, tdesk: 1, cab: 1, desk: 1 }, c1b: { chalk: 1, tdesk: 1, cab: 1, desk: 1 }, cmus: { chalk: 1, piano: 1, cab: 1 }, /* v4.43 (t1039u): classroom doors are walk-in doorways like the nurse's; objects glow, no words */ room: { board: 'Read', cabinet: 'Use', naid: 'First aid', nsoda: 'Get drink', nurse: 'Talk' }, train: { mat: 'Train' } };
var TAG_R = { out: 96, vm: 84, hall: 96, room: 72 };
function tagPlace(p) { return !!(p && !p.mini && (p.vm || p.boss)); } /* v4.29: the nurse's office is a walk-in doorway now (no Enter tag) */ // v4.13: the Training Hall lives in the nurse's office now
var TAG_FOE = { mini: 130, boss: 150 }; // v4.13 (9:09): Challenge over each relay, Fight over Gouki; range from where Ryo stands to meet them
function tagDefs() {
  if (W.inside) { var id = W.inside.id, D = INT[id], L = TAGS_IN[id] || {}; if (W.intBul) return []; // the first-visit scene: nothing to use yet
    if (D.dg) return dgTags(id, D);
    var stuT = id === 'room' || D.stu ? (W.intStu || []).filter(function (q) { return (q.lines || STU_NPC[q.el.dataset.npc]) && q.el.parentNode && !W.qBusy; }).map(function (q) { var mk = typeof sqMarkKind === 'function' ? sqMarkKind(q.el.dataset.npc) : ''; return { key: id + ':stu:' + q.el.dataset.npc, lab: mk || 'Talk', qm: mk || '', walkUp: !!mk, x: q.x, y: q.y - 92, below: false, ax: q.x, ay: q.y + 40, R: 75, vm: false, fn: function () { stuTalk(q); } }; }) : []; /* v4.69 (Ernest #9): quest givers wear only the clean floating white ! / ? (no Quest / Turn in pill) */
    return stuT.concat(D.spots.filter(function (s) { return L[s.id] && (s.id !== 'nurse' || (W.intNurse && !W.intNurse.homing)) && true; }).map(function (s) { var r = s.r, x = (r[0] + r[2]) / 2, y = r[1] - 4, below = false;
      if (s.id === 'exit') { x = s.at[0] - 22; y = s.at[1] - 62; } else if (s.id === 'door') { y = r[1] + 2; } else if (s.id === 'nurse' && W.intNurse) { x = W.intNurse.x; y = W.intNurse.y - 96; }
      else if (s.id === 'board' || s.id === 'cabinet' || s.id === 'vend' || s.id === 'vend2' || s.id === 'tsoda' || s.id === 'tfood' || s.id === 'nsoda' || s.id === 'naid') { y = r[3] + 4; below = true; } else if (s.id === 'ndoor') { y = r[3] + 4; below = true; }
      var na = npcAt(s), nmk = s.id === 'nurse' && typeof nurseMarkKind === 'function' ? nurseMarkKind() : '', mat = s.id === 'mat'; if (s.id === 'nurse' && W.intNurse) { na = { at: [W.intNurse.x, W.intNurse.y - 14], face: na.face }; } return { key: id + ':' + s.id, lab: nmk || L[s.id], qm: nmk, walkUp: !!nmk || s.id === 'nurse', x: x, y: nmk ? y + 4 : y, below: below, ax: na.at[0], ay: na.at[1], R: mat ? 8 : s.id === 'nurse' ? 82 : (TAG_R[id] || 80), floor: mat ? 1 : 0, wk: s.id === 'nurse' ? function () { var q = nurseSides(W.intNurse)[0]; return q.at; } : null, nurseTag: s.id === 'nurse' ? 1 : 0, vm: s.id === 'vend' || s.id === 'vend2' || s.id === 'nsoda' || s.id === 'naid' || s.id === 'tsoda' || s.id === 'tfood', obj: mat ? s.r : (OBJ[s.id] ? s.r : null), cls: mat ? ' mat' : '', act: { int: s.id, face: na.face, id: 'int:' + s.id } }; })); }
  var foes = [], nd = nurseDone(); (W.minis || []).forEach(function (sp, i) { var m = MINIS[i], b = beaten(m.id); if (dgOn() && !SAVE.ch1) return; /* v4.29: the relay waits inside: walk in through its doorways (entUse) */ if (b && !SAVE.ch1) return; // a beaten relay is gone until the spirits come back
      foes.push({ key: 'out:' + m.id, lab: b ? 'Talk' : 'Challenge', x: sp.x, y: sp.y - SPH * (sp.k || 1.22) - 2, below: false, ax: m.x, ay: m.y + 40, R: TAG_FOE.mini, vm: false, cls: b ? '' : ' mb', no: !b && !nd,
        fn: function () { ev('world:mini:near:' + m.id + ':tag'); if (b) spiritDialog(m); else miniDialog(m); } }); });
  /* v4.29: the gym's side door is a walk-in doorway on its east wall (entUse 'gymside') */
  return foes.concat(PLACES.filter(tagPlace).map(function (p) { var v = p.vm && VMS.find(function (q) { return q.id === p.vm; });
    if (p.boss) return null; /* v6.5.66 (Erik): the old outdoor 'Fight' tag over Gouki / the gym is gone (it fought him outright, skipping the gym, and in NG+ looped him). v4.71 Hold #13: walk (or tap) into the doorway */ /* v4.71 Hold #13: no floating Enter over the gym doors: walk (or tap) into the doorway */
    return v ? { key: 'out:' + p.id, lab: 'Get drink', x: v.x, y: v.y - 46, below: false, ax: p.x, ay: p.y, R: TAG_R.vm, vm: true, obj: [v.x - 26, v.y - 98, v.x + 26, v.y + 6], act: p }
      : { key: 'out:' + p.id, lab: 'Enter', x: p.x, y: p.y + 8, below: true, ax: p.x, ay: p.y, R: TAG_R.out, vm: false, act: p }; }).filter(Boolean)); }
function tagsLive() { return W.on && !W.runUp && !W.busy && !W.dlg && !W.pan && !W.cut && !W.forced && !W.paused && !W.fading && !W.lying; }
/* sun1-int (v6.5.69): finale hold. While Gouki's Main Court finale runs (gymBoss -> gkCine -> bossEnt -> gkFight) or Ryo is in the Neon Game Center
 * (floor / prize room, Jin's sequence), no roamer may notice, chase, touch-fight or join: dgFrame's `can` is false, so alerts drop to scan and chases to search.
 * Fixes ngpgouki: a roaming Hothead / Gym Bruiser touch-fight in the arena swallowed the finale (timing, more likely on slower frames). No new loop. */
function finHold() { if (W.gymBossBusy || W.gkCine || W.gkLock) return true; var I = W.inside, D = I && INT[I.id]; return !!(D && D.j6 && (D.c2 === 'gc' || D.c2 === 'gcback')); }
function syncSceneBusy() {
  try {
    var on = !!(W.cut || W.dlg || W.busy || W.dgFight || W.chbBusy || W.runUp || W.fading || (root.FFF_G355 && FFF_G355.on) || (root.FFF_G352 && FFF_G352.on) || document.querySelector('#wdlg.on'));
    document.body.classList.toggle('scene-busy', on);
  } catch (e) {}
}
root.syncSceneBusy = syncSceneBusy;
function refreshAllQMarks() {
  var fns = [
    typeof qMark === 'function' ? qMark : null,
    typeof sqPaintMarks === 'function' ? sqPaintMarks : null,
    typeof c2SqPaint === 'function' ? c2SqPaint : null,
    typeof g38Mark === 'function' ? g38Mark : null,
    typeof stgMarks === 'function' ? stgMarks : (typeof root.stgMarks === 'function' ? root.stgMarks : null),
    typeof hhPaintMarks === 'function' ? hhPaintMarks : (typeof root.hhPaintMarks === 'function' ? root.hhPaintMarks : null),
    typeof lshpRefreshMarks === 'function' ? lshpRefreshMarks : null
  ];
  for (var i = 0; i < fns.length; i++) { if (typeof fns[i] === 'function') { try { fns[i](); } catch (e) {} } }
  try { if (W.on && typeof tagsBuild === 'function') { W.tagSig = ''; tagsBuild(); } } catch (eT) {}
  syncSceneBusy();
}
root.refreshAllQMarks = refreshAllQMarks;
var BEHIND_KEYS = /(?:^|:)(gekko|nq_udon_order|nq_hotel_desk|nq_tome|s2_hase_shop|s2_talk_mori|nurse)$/;
function isTalkTag(t) { return !!(t && !t.silent && !t.vm && (t.lab === 'Talk' || t.qm)); }
function isBehindCounter(sp, key) {
  if (sp && sp.el && sp.el.dataset && sp.el.dataset.behind === '1') return true;
  return !!(key && BEHIND_KEYS.test(String(key)));
}
function tagNpcSprite(t) {
  if (!t) return null;
  if (t._sp && t._sp.el && t._sp.el.parentNode) return t._sp;
  var k = String(t.key || ''), m, sp = null;
  if ((m = /:cit:([^:]+)$/.exec(k)) && W.c2cit && W.c2cit[m[1]]) sp = W.c2cit[m[1]];
  else if ((m = /:stu:([^:]+)$/.exec(k)) && W.intStu) { for (var i = 0; i < W.intStu.length; i++) if (W.intStu[i] && W.intStu[i].el && W.intStu[i].el.dataset.npc === m[1]) { sp = W.intStu[i]; break; } }
  else if ((m = /:hh:([^:]+)$/.exec(k)) && W.hhS) { for (var j = 0; j < W.hhS.length; j++) if (W.hhS[j] && W.hhS[j].id === m[1]) { sp = W.hhS[j].s; break; } }
  else if ((m = /:shop:([^:]+)$/.exec(k)) && W.c2shop && W.c2shop[m[1]]) sp = W.c2shop[m[1]];
  else if (/:enforcer$/.test(k) && W.c2n && W.c2n.enforcer) sp = W.c2n.enforcer;
  else if (/:informant$/.test(k) && W.c2n && W.c2n.informant) sp = W.c2n.informant;
  else if (/:nurse$/.test(k) && W.intNurse) sp = W.intNurse;
  else if (/:nq_hotel_desk$/.test(k) && W.c2n && (W.c2n.nq_clerk || W.c2n.nq)) sp = W.c2n.nq_clerk || W.c2n.nq;
  else if (/:(nq_udon_order|nq_motors_shop)$/.test(k) && W.c2n && W.c2n.nq) sp = W.c2n.nq;
  if (!sp || !sp.el || !sp.el.parentNode) {
    sp = null;
    var best = null, bd = 110, tx = t.x, ty = t.ay != null ? t.ay : t.y;
    var list = document.querySelectorAll('#world .wsp');
    for (var n = 0; n < list.length; n++) {
      var el = list[n], s = el._s;
      if (!s || s === W.ryo || s === W.aoi || !el.parentNode) continue;
      if (el.classList.contains('foe') && !el.classList.contains('c2npc')) continue;
      var dx = Math.abs(s.x - tx), dy = Math.abs(s.y - ty);
      if (dx < 56 && dy < 110) { var d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = s; } }
    }
    sp = best;
  }
  t._sp = (sp && sp.el && sp.el.parentNode) ? sp : null;
  return t._sp;
}
function faceNpcToRyo(s) {
  if (!s || !s.el || !W.ryo) return;
  if (s.el.classList.contains('lshp')) return;
  if (s.loop && /_sit|trance|cower/.test(String(s.loop.sh || ''))) return;
  var dx = W.ryo.x - s.x, dy = W.ryo.y - s.y;
  var dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
  var ang = Math.atan2(dy, dx);
  s.dir = dir; s.fa = ang;
  if (s.walker) { if (typeof animWalk === 'function') animWalk(s, 0); if (typeof place === 'function') place(s, 0); }
  else if (typeof bwSheet === 'function' && bwSheet(s)) { waddle(s, 0, ang); }
  else { if (Math.abs(dx) > 6) s.flip = dx < 0; if (typeof waddle === 'function') waddle(s, 0, ang); else if (typeof place === 'function') place(s, 0); }
  try { s.el.setAttribute('data-dir', '' + dir); } catch (e) {}
}
function talkWalkDest(sp, t) {
  var ryo = W.ryo, best = null, bd = 1e9, rad = 52;
  var dirs = [[0, 1], [0, -1], [1, 0], [-1, 0], [0.71, 0.71], [-0.71, 0.71], [0.71, -0.71], [-0.71, -0.71]];
  for (var i = 0; i < dirs.length; i++) {
    var px = sp.x + dirs[i][0] * rad, py = sp.y + dirs[i][1] * rad;
    if (typeof okAt === 'function' && !okAt(px, py)) continue;
    var d = Math.hypot(px - ryo.x, py - ryo.y);
    if (d < bd) { bd = d; best = [px, py]; }
  }
  return best || [t.ax, t.ay];
}
function tagIn(t) {
  if (!t || !W.ryo) return false;
  if (t.obj && rectDist(t.obj, W.ryo.x, W.ryo.y) < 42) return true;
  if (Math.hypot(W.ryo.x - t.ax, W.ryo.y - t.ay) < t.R) return true;
  if (isTalkTag(t)) {
    var sp = tagNpcSprite(t);
    if (sp && !isBehindCounter(sp, t.key)) {
      var r360 = Math.max(t.R || 90, 96);
      if (Math.hypot(W.ryo.x - sp.x, W.ryo.y - sp.y) < r360) return true;
    }
  }
  return false;
}
function tagNear() {
  var best = null, bd = 1e9, ryo = W.ryo;
  (W.tagL || []).forEach(function (t) {
    var inside = t.floor && t.obj && ryo.x >= t.obj[0] && ryo.x <= t.obj[2] && ryo.y >= t.obj[1] && ryo.y <= t.obj[3];
    var d = inside ? 0 : Math.hypot(ryo.x - t.ax, ryo.y - t.ay);
    var inR = inside || d < t.R;
    if (!inside && isTalkTag(t)) {
      var sp = tagNpcSprite(t);
      if (sp && !isBehindCounter(sp, t.key)) {
        var ds = Math.hypot(ryo.x - sp.x, ryo.y - sp.y), r360 = Math.max(t.R || 90, 96);
        if (ds < d) d = ds;
        if (ds < r360) inR = true;
      }
    }
    if (inR && d < bd) { bd = d; best = t; }
  });
  return best;
}
function tagSig() { return (W.inside ? W.inside.id + (W.intBul ? 'b' : '') + (W.qBusy ? 'q' : '') + (W.intStu || []).map(function (q) { return Math.round(q.x / 12) + ',' + Math.round(q.y / 12); }).join(';') + (W.intNurse ? W.intNurse.homing ? 'nh' : 'n' + Math.round(W.intNurse.x) + ',' + Math.round(W.intNurse.y) : '') : 'out') + ':' + PLACES.filter(tagPlace).length + ':' + (nurseDone() ? 1 : 0) + (SAVE.ch1 ? 1 : 0) + MINIS.map(function (m) { return beaten(m.id) ? 1 : 0; }).join('') + dgSig() + (typeof sqSig === 'function' ? sqSig() : '') + (W.inside ? ':m' + (typeof nurseMarkKind === 'function' ? nurseMarkKind() : '') : ''); } /* v4.69: side-quest state rebuilds the room's tags/props */
function lootBox(t) { if (t.v630) return !!t.v630.kind; var id = t.act && t.act.int; return id === 'cabinet' || id === 'naid' || id === 'search' || !!(id && /^kit/.test(id)); }
function tagsBuild() { var box = $('#wtags'), host = (typeof view !== 'undefined' && view) || $('#wv') || $('#world'); if (!box) { box = document.createElement('div'); box.id = 'wtags'; host.appendChild(box);
    box.addEventListener('pointerdown', function (e) { if (e.target.closest('.wtag')) e.stopPropagation(); });
    box.addEventListener('click', function (e) { var b = e.target.closest('.wtag'); if (!b) return; e.stopPropagation(); var t = (W.tagL || []).find(function (q) { return q.key === b.dataset.k; }); if (t) tagTap(t); }); }
  else if (host && box.parentNode !== host) host.appendChild(box); /* v6.5.67: #wtags lives under #wv so a leftover cinematic scale on #wv keeps the glow on the art */
  var prev = {}; [].forEach.call(box.children, function (c) { var k = c.dataset && c.dataset.k; if (k) prev[k] = c; else c.remove(); });
  W.tagL = tagDefs(); W.tagSig = tagSig(); box.classList.toggle('leg', !!root.FFF_DOOR_AUTO); /* Issue #36: reuse .wtag DOM elements in place by key so bubbles never flash/recreate */
  W.tagL.forEach(function (t) {
    if (t.silent) { var hi = prev[t.key]; if (hi && hi.tagName === 'I' && hi.classList.contains('quiet')) { delete prev[t.key]; } else { hi = document.createElement('i'); hi.className = 'wtag quiet'; hi.dataset.k = t.key; hi.setAttribute('aria-hidden', 'true'); hi.style.cssText = 'display:none;pointer-events:none'; box.appendChild(hi); } t.el = hi; t.sx = t.sy = t.sw = null; t.on = null; t.vis = null; return; }
    if (t.obj) { var gCls = 'wtag obj' + (t.vm ? ' vm' : '') + (t.cls || '') + (lootBox(t) ? ' loot' : ''), g = prev[t.key]; if (g && g.tagName === 'I' && g.classList.contains('obj')) { delete prev[t.key]; var gN = g.classList.contains('near'), gS = g.classList.contains('stand'); g.className = gCls + (gN ? ' near' : '') + (gS ? ' stand' : ''); } else { g = document.createElement('i'); g.className = gCls; g.dataset.k = t.key; g.setAttribute('aria-hidden', 'true'); box.appendChild(g); } t.el = g; t.sx = t.sy = t.sw = null; t.on = g.classList.contains('near'); t.st = g.classList.contains('stand'); t.vis = null; return; }
    var bCls = 'wtag' + (t.vm ? ' vm' : '') + (t.below ? ' dn' : '') + (t.cls || '') + (t.no ? ' no' : '') + (t.lab === 'Talk' ? ' talk' : '') + (t.lab === 'Help' ? ' help' : '') + (t.qm ? ' help qm' : '');
    var al = t.qm ? (t.qm === '?' ? 'Quest ready to turn in' : 'Quest available') : t.lab === 'Help' ? 'Needs help' : t.lab;
    var html = t.qm ? '<span class="qx qhit" aria-hidden="true"></span><kbd>' + okKey() + '</kbd>' : t.lab === 'Help' ? '<span class="qx">!</span><kbd>' + okKey() + '</kbd>' : t.lab === 'Talk' ? '<span class="tb"><b></b><b></b><b></b></span><kbd>' + okKey() + '</kbd>' : '<span>' + t.lab + '</span><kbd>' + okKey() + '</kbd>';
    var b = prev[t.key];
    if (b && b.tagName === 'BUTTON') { delete prev[t.key]; var bN = b.classList.contains('near'); b.className = bCls + (bN ? ' near' : ''); if (b.getAttribute('aria-label') !== al) b.setAttribute('aria-label', al); if (b._html !== html) { b.innerHTML = html; b._html = html; } }
    else { b = document.createElement('button'); b.className = bCls; b.dataset.k = t.key; b.type = 'button'; b.setAttribute('aria-label', al); b.innerHTML = html; b._html = html; box.appendChild(b); }
    t.el = b; t.sx = t.sy = null; t.on = b.classList.contains('near'); t.vis = null;
    if (t.lab === 'Talk' && root.FFF_BUB && typeof root.FFF_BUB.lockTag === 'function') { try { root.FFF_BUB.lockTag(t); } catch (eB) {} }
  });
  Object.keys(prev).forEach(function (k) { try { prev[k].remove(); } catch (e) {} });
  if (typeof sqPropsSync === 'function') sqPropsSync(); if (typeof qMark === 'function' && W.intNurse) qMark(); }
/* v4.13 map pings: a pulsing marker over the next story event (the nurse's office, then the relays one by one in the order
 * the nurse names them, then Gouki). v4.13.1: it lives on the Map tab only (a pulsing ping); no on-screen arrow. Menu > More > Map pings turns it off. */
var CHAIN = ['mb_lib', 'mb_art', 'mb_cafe', 'mb_field'];
function pingOn() { try { return localStorage.getItem('fff_ping') !== '0'; } catch (e) { return true; } }
function setPing(on) { try { localStorage.setItem('fff_ping', on ? '1' : '0'); } catch (e) {} ev('world:ping:' + (on ? 'on' : 'off')); }
function nextRelay() { for (var i = 0; i < CHAIN.length; i++) if (!beaten(CHAIN[i])) return MINIS.find(function (m) { return m.id === CHAIN[i]; }); return null; }
function pingTarget() {
  if (!SAVE.intro || SAVE.ch1) return null;
  if (!nurseDone()) { var n = PLACES.find(function (q) { return q.id === 'infirmary'; }); return n ? { id: 'nurse', x: n.x, y: n.y - 30, lab: 'Nurse' } : null; }
  /* v4.37b / v4.68: marker follows the ACTIVE main quest step, then an active side quest building / nurse turn-in */
  qEnsure(); var q = qCur(), nu = function () { var n3 = PLACES.find(function (z) { return z.id === 'infirmary'; }); return n3 ? { id: 'nurse', x: n3.x, y: n3.y - 30, lab: 'Nurse' } : null; };
  if (q && q.d) { if (qReady()) return nu(); if (q.id === 'q_gouki') return SAVE.gouki ? null : { id: 'gouki', x: GYM.x, y: GYM.y - 120, lab: 'Gouki' };
    var mq = MINIS.find(function (z) { return 'q_' + z.id === q.id; }); if (mq) return beaten(mq.id) ? nu() : { id: mq.id, x: mq.x, y: mq.y - 70, lab: (mq.id === 'mb_lib' && !mzMet()) ? 'Library' : CD.chars[mq.id] ? CD.chars[mq.id].name.split(' ')[0] : 'Relay' }; }
  var m = nextRelay(); if (m && !known(m.id)) { var n2 = PLACES.find(function (q) { return q.id === 'infirmary'; }); return n2 ? { id: 'nurse', x: n2.x, y: n2.y - 30, lab: 'Nurse' } : null; } /* v4.14: she tells you who is next */
  if (m) return { id: m.id, x: m.x, y: m.y - 70, lab: (m.id === 'mb_lib' && !mzMet()) ? 'Library' : CD.chars[m.id] ? CD.chars[m.id].name.split(' ')[0] : 'Relay' };
  /* v4.68: if main is idle/cleared, ping the best active side quest (ready \u2192 nurse hallway; else its base on campus) */
  if (typeof SQDEF !== 'undefined' && typeof sqState === 'function') {
    var SQ_DG = { lib: 'library', art: 'artwing', cafe: 'cafeteria', field: 'storehouse' }, SQ_LAB = { lib: 'Library', art: 'Art & Music', cafe: 'Cafeteria', field: 'Storehouse' };
    var best = null;
    ['sq_kenta', 'sq_aya', 'sq_riku', 'sq_yuto'].forEach(function (id) {
      var D = SQDEF[id], s = sqState(id); if (!D || !s || (s.st !== 2 && s.st !== 3)) return;
      if (s.st === 3) { best = best || nu(); return; }
      var pid = SQ_DG[D.dg], pl = pid && PLACES.find(function (z) { return z.id === pid; });
      if (pl && !best) best = { id: 'sq:' + id, x: pl.x, y: pl.y - 40, lab: SQ_LAB[D.dg] || D.n };
    });
    if (best) return best;
  }
  if (!SAVE.gouki) return { id: 'gouki', x: GYM.x, y: GYM.y - 120, lab: 'Gouki' };
  return null; }
function pingFrame() { var e0 = $('#wping'); if (e0) e0.remove(); return; /* v4.13.1: retired (the ping is on the Map tab) */
  var el = $('#wping'), t = pingOn() && !W.inside && tagsLive() ? pingTarget() : null;
  if (!t) { if (el) el.style.display = 'none'; W.pingId = null; return; }
  if (!el) { el = document.createElement('div'); el.id = 'wping'; el.innerHTML = '<i></i><b></b>'; $('#world').appendChild(el); }
  if (W.pingId !== t.id) { W.pingId = t.id; el.querySelector('b').textContent = t.lab; ev('world:ping:at:' + t.id); }
  var S = W.S, sx = (t.x - W.cam.x) * S, sy = (t.y - W.cam.y) * S, m = 34, inV = sx > m && sx < W.vw - m && sy > m + 40 && sy < W.vh - m - 60;
  el.style.display = ''; el.classList.toggle('edge', !inV);
  if (inV) { el.style.transform = 'translate(' + Math.round(sx) + 'px,' + Math.round(sy) + 'px)'; el.style.setProperty('--a', '0deg'); }
  else { var cx = W.vw / 2, cy = W.vh / 2, dx = sx - cx, dy = sy - cy, k = Math.min((cx - m) / Math.max(1, Math.abs(dx)), (cy - m - 50) / Math.max(1, Math.abs(dy))); el.style.transform = 'translate(' + Math.round(cx + dx * k) + 'px,' + Math.round(cy + dy * k) + 'px)'; el.style.setProperty('--a', (Math.atan2(dy, dx) * 180 / Math.PI + 90).toFixed(0) + 'deg'); }
}
function tagsFrame() {
  syncSceneBusy();
  if (W.tagSig !== tagSig()) tagsBuild(); var box = $('#wtags'); if (!box) return;
  var live = tagsLive(), S = W.S, vw = W.vw, vh = W.vh; box.classList.toggle('off', !live); if (!live) return;
  var nb = tagNear();
  W.tagL.forEach(function (t) { if (t.obj) { var o = t.obj, ox = Math.round((o[0] - W.cam.x) * S), oy = Math.round((o[1] - W.cam.y) * S), ow = Math.round((o[2] - o[0]) * S), oh = Math.round((o[3] - o[1]) * S), ov = ox + ow > -20 && ox < vw + 20 && oy + oh > -20 && oy < vh + 20, oon = t === nb;
      if (ov !== t.vis) { t.vis = ov; t.el.style.display = ov ? '' : 'none'; } if (!ov) return;
      if (ox !== t.sx || oy !== t.sy || ow !== t.sw) { t.sx = ox; t.sy = oy; t.sw = ow; t.el.style.transform = 'translate(' + ox + 'px,' + oy + 'px)'; t.el.style.width = ow + 'px'; t.el.style.height = oh + 'px'; }
      if (oon !== t.on) { t.on = oon; t.el.classList.toggle('near', oon); if (oon) ev('world:tag:near:' + t.key); }
      if (t.flr) { var ost = W.ryo.x >= o[0] && W.ryo.x <= o[2] && W.ryo.y >= o[1] && W.ryo.y <= o[3]; if (ost !== t.st) { t.st = ost; t.el.classList.toggle('stand', ost); } } /* v6.5.66 floorwalk: a floor prop's outline dims while Ryo stands on it, so he never sits under a glass box */ return; }
    if (t.silent) return;
    var sx = Math.round((t.x - W.cam.x) * S), sy = Math.round((t.y - W.cam.y) * S), vis = sx > -80 && sx < vw + 80 && sy > -40 && sy < vh + 40, on = t === nb;
    if (vis !== t.vis) { t.vis = vis; t.el.style.display = vis ? '' : 'none'; } if (!vis) return;
    if (sx !== t.sx || sy !== t.sy) { t.sx = sx; t.sy = sy; t.el.style.transform = 'translate(' + sx + 'px,' + sy + 'px)'; }
    if (on !== t.on) { t.on = on; t.el.classList.toggle('near', on); if (on) { ev('world:tag:near:' + t.key); if (cxAdd('tags', 1)) cxNote(['tags']); } } }); }
function tagTap(t) { var wasGuard = W.sscGuard; var res = tagTapInner(t); if (t && W.arrive && sscGuardSpot(W.arrive)) { if (!W.sscGuard || W.sscGuard.phase !== 'pick') sscGuardSet(W.arrive); } return res; }
function tagTapInner(t) { if (!tagsLive()) return false; AU.init && UI.unlock(); if (t && !t.no && t.key === 'dl_carrels:ssc_ss_10' && W.inside && W.inside.id === 'dl_carrels' && !W.forced && Math.hypot(W.ryo.x - t.ax, W.ryo.y - t.ay) >= 12) { if (walkTo(t.ax, t.ay, true)) { W.arrive = { tagFn: t.fn, id: 'tag:' + t.key }; sscGuardSet(W.arrive); ev('world:tag:walkup:' + t.key); return true; } }
  if (t.no) { toast('Not yet'); ev('world:tag:no:' + t.key); return false; } // a relay before the nurse has explained them
  if (!tagIn(t)) { var sp360 = isTalkTag(t) ? tagNpcSprite(t) : null, open360 = !!(sp360 && !isBehindCounter(sp360, t.key)); var dest = t.wk ? t.wk() : t.obj ? (reachSide(t.obj, W.ryo.x, W.ryo.y) || [t.ax, t.ay]) : open360 ? talkWalkDest(sp360, t) : [t.ax, t.ay]; var wa = t.fn ? { tagFn: t.fn, id: 'tag:' + t.key } : t.act; if ((t.obj || t.walkUp || open360) && !W.forced && walkTo(dest[0], dest[1], true)) { W.arrive = wa; ev('world:tag:walkup:' + t.key); return true; } toast('Move closer'); ev('world:tag:far:' + t.key); return false; } return tagUse(t); } /* v6.1: a glowing prop click uses it when you are beside the rectangle, otherwise walks to a reachable edge */
function tagUse(t) { if (typeof loreHintHasTable === 'function' && loreHintHasTable() && t && t.fn && W.inside) { var lhPrefix = W.inside.id + ':'; if (String(t.key || '').indexOf(lhPrefix) === 0) loreHintExamine(W.inside.id, String(t.key).slice(lhPrefix.length)); } ev('world:tag:use:' + t.key); W.dlgArm = performance.now() + 380; stickEnd(); W.stv = null; W.path = []; W.run = false; W.ryo.v = 0; AU.play('tap');
  if (isTalkTag(t)) { var spT = tagNpcSprite(t); if (spT) { if (W.ryo && W.ryo.walker) { var rdx = spT.x - W.ryo.x, rdy = spT.y - W.ryo.y; W.ryo.dir = Math.abs(rdx) > Math.abs(rdy) ? (rdx < 0 ? 1 : 2) : (rdy < 0 ? 3 : 0); place(W.ryo, 0); } if (!isBehindCounter(spT, t.key)) faceNpcToRyo(spT); } }
  if (t.fn) { W.arrive = null; t.fn(); return true; }
  if (!t.act.int) { W.ryo.dir = 3; place(W.ryo, 0); } W.arrive = t.act; arrived(); return true; }
function interact() { if (!tagsLive()) return false; var dr = doorNear(), t = tagNear(); if (dr && rectDist(dr.r, W.ryo.x, W.ryo.y) < 78 && !propCloser(dr)) { var dd = rectDist(dr.r, W.ryo.x, W.ryo.y), td = t ? Math.hypot(W.ryo.x - t.ax, W.ryo.y - t.ay) : 1e9; if (!t || dd < td) { ev('world:door:use:' + dr.id); return useDoor(dr); } } /* v6.1: A / E uses a doorway you are in, unless a person or a hurdle, crate or seal is closer */ if (t) { if (t.no) return tagTap(t); return tagUse(t); } if (ambTry('use')) return true; /* no door and no tag: Use still ambushes an unaware enemy in reach */ ev('world:tag:none'); return false; }
/* a controller's Use button (A / Cross, button 0) does what E does: one press, one interact() */
function padUse() { if (root.INPUT && root.FFF_PAD_A == null) return; /* v4.16: input.js handles the controller */ var g = navigator.getGamepads ? navigator.getGamepads() : null, on = false; if (g) for (var i = 0; i < g.length; i++) if (g[i] && g[i].buttons && g[i].buttons[0] && g[i].buttons[0].pressed) on = true;
  if (root.FFF_PAD_A != null) on = !!root.FFF_PAD_A; if (on && !W.padA && $('#world').classList.contains('on')) { ev('world:pad:use'); interact(); } W.padA = on; }
/* where you come out of the office: a few steps clear of its door on open ground (v4.12 put you on the doorstep, inside the old walk-in trigger) */
function exitAt(d) { var od = d[2] != null ? d[2] : 0, C = od === 3 ? [[0, -20], [0, -6], [-48, 0], [48, 0], [0, 20]] : od === 1 ? [[-20, 0], [-6, 0], [0, -40], [0, 40], [20, 0]] : od === 2 ? [[20, 0], [6, 0], [0, -40], [0, 40], [-20, 0]] : [[0, 46], [0, 34], [-48, -6], [48, -6], [-40, -24], [40, -24], [0, -44]]; /* v4.29: d[2] = which way the doorway faces */ for (var i = 0; i < C.length; i++) { var x = d[0] + C[i][0], y = d[1] + C[i][1]; if (okAt(x, y) && los(d[0], d[1] - 6, x, y)) return [x, y]; } return d; }
/* v4.13 save inside: the hallway / office and where you stand (not during the first-visit scene, a wake-up or the post-fight talk) */
function dgRestK(id) { var m = /^d[hr]_(\w+)$/.exec(id || ''); return m && DGS[m[1]] && m[1] !== 'lib' && m[1] !== 'art' && DGS[m[1]].mb ? m[1] : null; }
function intSaveAt() { var I = W.inside; if (!I || !INT[I.id] || W.dgFight || W.intBul || W.intDown || W.lying || (I.mode && (I.mode.wake || I.mode.post) && W.dlg)) return null;
  return { id: I.id, x: Math.round(W.ryo.x), y: Math.round(W.ryo.y), d: W.ryo.dir | 0 }; }
function intRestore() { try { return intRestoreInner(); } finally { if (typeof AD !== 'undefined') AD.visit = null; } }
function intRestoreInner() { var s = SAVE.int; if ((SAVE.chapter === 2 || SAVE.chapter === 3 && WD.c3) && C2W) return c2Restore(s); if (!s || !s.id || W.inside) return false; if (!INT[s.id]) { ev('world:int:restore:miss:' + s.id); return false; } var at = [s.x, s.y, s.d], D = INT[s.id];
  try {
    var gk = dgRestK(s.id); if (gk) { intGo(s.id, { at: at }); W.inRet = dgDoor(MINIS.find(function (m) { return m.id === DGS[gk].mb; })); dgPop(); }
    else if (s.id === 'room') roomIn({ restore: 1, at: at }); else if (D.lib) libGo(D.lib, at); else if (D.art) artGo(D.art, at); else if (D.cafe) cafGo(D.cafe, at); else if (D.field) fldGo(D.field, at); else if (D.gym && typeof gymGo === 'function') gymGo(D.gym, at); else intGo(s.id, { at: at });
  } catch (e) { ev('world:int:restore:fail:' + s.id); return false; }
  if (!okAt(W.ryo.x, W.ryo.y)) { var p = D['in']; if (p) { W.ryo.x = p[0]; W.ryo.y = p[1]; resetTrail(p[0], p[1], s.d | 0); camera(true); place(W.ryo); } }
  ev('world:int:restore:' + s.id); return true; }
/* v4.13: a lock without a dialog (the map would ignore every touch) clears itself */
function dlgGuard(dt) { var d = $('#wdlg'); if (W.dlg && !(d && d.classList.contains('on')) && !document.querySelector('#wspot.on,#wlvc.on,#hsst,#hsmg,#hsbw,#cf-tut-modal') && !W.busy && !W.fading && !W.cut && !W.pan && !W.path.length && !document.querySelector('#game.on')) { W.dlgT = (W.dlgT || 0) + dt; if (W.dlgT > 3) { W.dlg = false; W.dlgT = 0; ev('world:dlg:unstick'); } } else W.dlgT = 0; }
CX_ORDER.unshift('tags');
/* v4.13.1: the Bond system explained here (the decision screen itself shows no hints) */
CXD.bond = { k: 'Tip', n: 'Bond', a: 'Ryo and Aoi share one <b>Bond</b>. In the courtyard, Ryo\u2019s answer to Aoi locks his path for the whole game. Your path, Specials, and perks are in <b>Codex \u2192 Tutorials \u2192 The Bond</b>. The perks you have already unlocked are also in <b>Menu \u2192 Player \u2192 Bond</b>.' };
CX_ORDER.push('bond');
/* ================= v4.13 MINI-DUNGEONS, GEAR, VENDING INSIDE, SAFE ROOMS =================
 * Each relay now waits in the deepest room of their own building (Persona-style, one corridor + one deep room):
 *   Library Archive (Mizuno), Art & Music Wing (Kurosawa Mai), Cafeteria (Kurata), Sports Storehouse (Bando Rikiya).
 * The corridor's first bay is a SAFE ROOM (nobody follows you in; a soda machine and a food machine stand there), the rest
 * of the corridor and the deep room have patrolling possessed students (touch = fight; beaten ones stay down). Each deep
 * room hides one Chapter One gear item (Search). Gouki's gym has its own interior: dense with patrols until the relays
 * fall (2 per relay still standing). NEW world = dgOn(): on in the game; the pre-v4.13 suites (FFF_DOOR_AUTO) keep the
 * relays outdoors unless they set FFF_DG: 1. */
function dgOn() { return root.FFF_DG != null ? !!+root.FFF_DG : !root.FFF_DOOR_AUTO; }
var DGK = 0.7; function dk(a) { return a.map(function (v) { return Math.round(v * DGK); }); }
var DGS = { // per dungeon: the relay, names, the deep room's blocked boxes / hidden item / where the relay stands (picture px)
  lib: { mb: 'mb_lib', n: 'Library', item: 'lampglass', blocks: [[0, 0, 250, 190], [528, 0, 768, 190], [0, 0, 75, 860], [700, 0, 768, 880], [70, 280, 220, 505], [50, 565, 215, 810], [560, 240, 735, 395]],
    search: [[500, 560, 700, 860], [600, 700, 3]], relay: [385, 300], spot: 'scattered books',
    doors: ['Reading room. The lamps are on, the chairs are empty, and every book is open to the same page.', 'The stacks. Someone has pulled every book on the old Warden seals off the shelf.', 'Periodicals. The newspapers are all from the same day.', 'Copy room. The machine is printing the same blank page, over and over.', 'Librarian\u2019s office. Locked. A note on the door: back soon. It is dated three weeks ago.'],
    foes: { hall: [[880, 420], [1300, 360], [1700, 470]], room: [[300, 620], [470, 470]] } },
  art: { mb: 'mb_art', n: 'Art & Music Wing', item: 'phones', blocks: [[35, 60, 225, 330], [0, 290, 125, 900], [560, 40, 745, 245], [575, 255, 760, 460], [65, 680, 185, 820]],
    search: [[230, 300, 330, 420], [280, 440, 3]], relay: [470, 300], spot: 'paint-spattered floor',
    doors: ['Studio 1. Every canvas is painted the same purple.', 'Studio 2. A half-finished portrait of Gouki, all teeth.', 'Practice room. A metronome ticks, out of time with itself.', 'Band room. Drumsticks snapped in half, dozens of them.', 'Kiln room. Warm. Too warm.'],
    foes: { hall: [[900, 380], [1250, 470], [1650, 380]], room: [[420, 640], [300, 520]] } },
  cafe: { mb: 'mb_cafe', n: 'Cafeteria', item: 'spork', blocks: [[40, 70, 720, 230], [25, 335, 235, 495], [15, 585, 230, 755]],
    search: [[520, 660, 720, 830], [500, 760, 2]], relay: [395, 300], spot: 'spilled lunch trays',
    doors: ['Pantry. Every shelf of melon bread is empty.', 'Kitchen. A rice cooker is still steaming.', 'Storage. Crates of lunch trays, stacked into a wall.', 'Staff room. A sign: \u201cNo seconds.\u201d Someone crossed it out.', 'Dish room. The tap is running.'],
    foes: { hall: [[850, 460], [1220, 380], [1600, 450]], room: [[540, 480], [300, 860]] } },
  field: { mb: 'mb_field', n: 'Sports Storehouse', item: 'hachimaki', blocks: [[25, 20, 220, 195], [550, 20, 735, 195], [215, 85, 560, 180], [20, 200, 195, 480], [15, 540, 135, 800], [625, 235, 745, 445]],
    search: [[625, 235, 745, 445], [585, 340, 2]], relay: [330, 300], spot: 'ball cart',
    doors: ['Locker room A. A track uniform hangs in every locker.', 'Locker room B. The benches are pushed into a ring.', 'Showers. Dry, but the floor is wet with footprints going in circles.', 'Coach\u2019s office. A stopwatch, still running.', 'Gear room. Hurdles, lined up toward the gym.'],
    foes: { hall: [[920, 440], [1320, 400], [1720, 440]], room: [[420, 560], [250, 860]] } } };
var DGYM = { n: 'Gym (inside)', item: 'ofuda', blocks: [[90, 0, 675, 262], [0, 225, 78, 495], [690, 225, 768, 495]], search: [[540, 200, 600, 280], [570, 300, 3]], spot: 'stage ladder',
  foes: [[200, 360], [560, 360], [380, 440], [160, 560], [600, 560], [300, 680], [470, 690], [380, 820]] };
var DSAFE = 640; // corridor x below this = the safe room
function dgRoom(k, C) { return { id: 'dr_' + k, n: C.n + (k === 'gym' ? '' : ' \u00b7 deep room'), w: 538, h: 717, src: 'world/dr_' + k + '.webp', cell: 15, dg: k, deep: 1,
  open: [dk([40, 120, 728, 940]), dk([330, 920, 440, 995])], block: C.blocks.map(dk), 'in': dk([384, 900]).concat([3]), back: dk([384, 900]).concat([3]),
  relay: C.relay ? dk(C.relay) : null, spots: [{ id: 'door', r: dk([290, 880, 480, 1000]), at: dk([384, 905]), face: 0 }, { id: 'search', r: dk(C.search[0]), at: dk(C.search[1]), face: C.search[1][2] }] }; }
function dgHall(k, C) { var H = INT.hall; return { id: 'dh_' + k, n: C.n, w: H.w, h: H.h, src: 'world/dh_' + k + '.webp', cell: H.cell, dg: k, open: H.open, block: H.block, 'in': H['in'], back: H.back,
  spots: [{ id: 'deep', r: H.spots[0].r, at: H.spots[0].at, face: 3 }, { id: 'exit', r: [0, 340, 112, 420], at: [74, 400], face: 1 },
    { id: 'vsoda', r: [306, 110, 356, 232], at: [331, 250], face: 3 }, { id: 'vfood', r: [372, 110, 422, 232], at: [397, 250], face: 3 }].concat(
    ['d1', 'd2', 'd3', 'd4', 'd5'].map(function (d, i) { return { id: d, r: H.spots[5 + i].r, at: H.spots[5 + i].at, face: 3 }; })) }; }
Object.keys(DGS).forEach(function (k) { if (k === 'lib') return; /* v4.17: the library is the 13-room dungeon (src/libdg.js) */ INT['dh_' + k] = dgHall(k, DGS[k]); INT['dr_' + k] = dgRoom(k, DGS[k]); });
INT.dr_gym = dgRoom('gym', DGYM);
TAGS_IN.dr_gym = {};
Object.keys(DGS).forEach(function (k) { if (k === 'lib') return; TAGS_IN['dh_' + k] = { vsoda: 'Get drink', vfood: 'Get food' }; TAGS_IN['dr_' + k] = {}; });
['deep'].forEach(function (a) { TAG_WALK[a] = 1; }); // v4.17 fix: the corridor soda / food machines and the Search spot are glowing objects (v4.13.1), so a tap on them must USE them; listing them here made a tap only walk up (the machines looked dead)
function dgOfMb(mb) { for (var k in DGS) if (DGS[k].mb === mb) return k; return null; }
function dgS(k) { SAVE.dg = SAVE.dg && typeof SAVE.dg === 'object' ? SAVE.dg : {}; var o = SAVE.dg[k] = SAVE.dg[k] || {}; o.f = o.f || {}; return o; }
function dgDoor(m) { var e = m && m.ent && entOf(m.ent); return e ? e.out.slice() : [m.x, m.y + 40]; } /* v4.29: outside the relay's main doorway */
/* walk in from the relay's corner: the corridor */
function dgEnter(k, at) { if (k === 'lib') { libEnter(); return; } if (k === 'art') { artEnter(); return; } if (k === 'cafe') { cafEnter(); return; } if (k === 'field') { fldEnter(); return; } if (k === 'gym') { gymEnter(); return; } /* v4.55 Gouki gym */ /* v4.48 #15 unique Sports Storehouse */ var C = k === 'gym' ? null : DGS[k]; if (W.fading) return; W.path = []; W.dlg = true; ev('world:dg:enter:' + k);
  var ret = W.entRet || (k === 'gym' ? (entOf('gym_e') ? entOf('gym_e').out.slice() : gymSide()) : dgDoor(MINIS.find(function (m) { return m.id === C.mb; })));
  intFade(function () { W.dlg = false; var out = !W.inside; intGo(k === 'gym' ? 'dr_gym' : 'dh_' + k, { at: at }); if (out || ret) W.inRet = ret; dgPop(); AU.play('door', { gain: 0.6 });
    if (k !== 'gym' && !dgS(k).seen) { dgS(k).seen = 1; save(); helpTip('dgsafe', { t: C.n, h: '<p>The first bay is a <b>safe room</b>. Nobody follows you in there.</p>' }); } }); }
function dgDeep(k) { W.dlg = true; intFade(function () { W.dlg = false; intGo('dr_' + k); dgPop(); ev('world:dg:deep:' + k);
  if (STORY && STORY.bond && !STORY.bond(SAVE).picks['dg_' + k] && !SAVE.sc['dgin_' + k] && !beaten(DGS[k].mb)) { W.dlg = true; setTimeout(function () { SAVE.sc['dgin_' + k] = 1; save(); scene(null, DG_IN[k], function () { W.dlg = false; }); }, 120); } }); } /* v4.37 (Ernest): one decision per building, after its sub-boss; the walk-in decision (dg_*) is gone */
var DG_IN = {
  lib: [['', '<p class="dim">Rows of shelves. In the middle of the floor, a crack leaks purple light, and Mizuno stands over it, reading aloud from a book with no words.</p>'], ['aoi', 'That crack is Gouki\u2019s. It feeds him through Mizuno. Careful.', { mood: 'neutral' }], ['ryo', '{quiet}Quiet ones always snap the hardest.{/quiet}', { mood: 'neutral' }]],
  art: [['', '<p class="dim">Drums, a piano, easels. A crack in the floor beats like a heart, and Kurosawa Mai keeps time with it.</p>'], ['aoi', 'That\u2019s Gouki\u2019s crack setting her tempo. She just plays along.', { mood: 'neutral' }], ['ryo', 'Then we break the rhythm.', { hype: 1, mood: 'neutral' }]],
  cafe: [['', '<p class="dim">Lunch trays everywhere. Kurata sits at the end of a purple line in the floor, eating, and eating.</p>'], ['aoi', '{slow}That purple line in the floor. Gouki put it there.{/slow}', { mood: 'neutral' }], ['ryo', 'He\u2019s not even hungry.{p} {slow}Gouki is eating through him.{/slow}', { mood: 'neutral' }]],
  field: [['', '<p class="dim">Mats, hurdles, a ball cart. Bando Rikiya is running laps around a crack in the floor, and he isn\u2019t getting tired.</p>'], ['aoi', 'Gouki\u2019s crack, right in the lane. And look at his feet. He hasn\u2019t stopped in days.', { mood: 'neutral' }], ['ryo', 'Then I\u2019ll stop him for him.', { hype: 1, mood: 'neutral' }]] };
BOND_Q.dg = { q: '<b>Aoi\u2019s call</b><p>The relay hasn\u2019t seen you yet. How do you go in?</p>',
  o: { fierce: ['Straight at them', 'Fierce'], strategic: ['Watch how they move first', 'Strategic'], balanced: ['Together, one step at a time', 'Compassionate'] } };
BOND_TXT.dg = { _mx: 1,
  fierce: {
    fierce: [
    ['ryo', 'No sneaking. Let them see me coming.', { hype: 1, mood: 'neutral' }],
    ['', '<p class="dim">The fire flares in his hands, sharp and eager.</p>'],
    ['aoi', 'That was loud enough. Everything in there heard you. Stay sharp.', { mood: 'neutral' }],
    ['ryo', 'Good. Let them come.', { mood: 'neutral' }]],
    balanced: [
    ['aoi', 'Side by side. If one of us gets hit, the other covers.', { mood: 'neutral' }],
    ['ryo', 'Deal.', { mood: 'neutral' }],
    ['', '<p class="dim">The fire settles, warm and even.</p>'],
    ['aoi', 'I can cover a hit. I can\u2019t cover you ignoring me.', { mood: 'sad' }],
    ['ryo', 'Then call it before I move.', { mood: 'neutral' }]],
    strategic: [
    ['aoi', 'They favor the left. See how they turn every time Gouki\u2019s crack pulses? It steers them.', { mood: 'neutral' }],
    ['', '<p class="dim">The fire goes still. His eyes sharpen.</p>'],
    ['ryo', 'How long are we watching?', { mood: 'neutral' }],
    ['aoi', 'Until we know what\u2019s about to hit us. Try it.', { mood: 'neutral' }]] },
  balanced: {
    fierce: [
    ['ryo', 'No sneaking. Let them see me coming.', { hype: 1, mood: 'neutral' }],
    ['', '<p class="dim">The fire flares in his hands, sharp and eager.</p>'],
    ['aoi', 'You want them looking at you. Fine. Make sure you can take it.', { mood: 'neutral' }],
    ['ryo', 'Better me than someone who can\u2019t.', { mood: 'neutral' }]],
    balanced: [
    ['aoi', 'Side by side. If one of us gets hit, the other covers.', { mood: 'neutral' }],
    ['ryo', 'Deal.', { mood: 'neutral' }],
    ['', '<p class="dim">The fire settles, warm and even.</p>'],
    ['aoi', 'Covering each other only works if you leave room.', { mood: 'neutral' }],
    ['ryo', 'I\u2019m trying. Tell me which side you need.', { mood: 'neutral' }]],
    strategic: [
    ['aoi', 'They favor the left. See how they turn every time Gouki\u2019s crack pulses? It steers them.', { mood: 'neutral' }],
    ['', '<p class="dim">The fire goes still. His eyes sharpen.</p>'],
    ['ryo', 'Don\u2019t wait so long that someone else gets hurt.', { mood: 'neutral' }],
    ['aoi', 'I\u2019m looking for the way in that doesn\u2019t get you hurt too.', { mood: 'neutral' }]] },
  strategic: {
    fierce: [
    ['ryo', 'No sneaking. Let them see me coming.', { hype: 1, mood: 'neutral' }],
    ['', '<p class="dim">The fire flares in his hands, sharp and eager.</p>'],
    ['aoi', 'Then make the approach draw their eyes. I\u2019ll watch the opening.', { mood: 'neutral' }],
    ['ryo', 'One loud entrance. You read what it buys us.', { mood: 'neutral' }]],
    balanced: [
    ['aoi', 'Side by side. If one of us gets hit, the other covers.', { mood: 'neutral' }],
    ['ryo', 'Deal.', { mood: 'neutral' }],
    ['', '<p class="dim">The fire settles, warm and even.</p>'],
    ['aoi', 'You take their attention. I\u2019ll cover the turn.', { mood: 'neutral' }],
    ['ryo', 'Then we change sides before they settle.', { mood: 'neutral' }]],
    strategic: [
    ['aoi', 'They favor the left. See how they turn every time Gouki\u2019s crack pulses? It steers them.', { mood: 'neutral' }],
    ['', '<p class="dim">The fire goes still. His eyes sharpen.</p>'],
    ['ryo', '{brisk}They turn on the pulse. We move just before it.{/brisk}', { mood: 'neutral' }],
    ['aoi', 'Leave them turning away from us.', { mood: 'neutral' }]] } };
/* patrols: possessed students walking a small beat; they chase when you come close and start a fight on contact. The
 * corridor's safe room is off limits to them. Beaten ones stay down (until New Game Plus). */
function dgFoeList(id) { var D = INT[id]; if (!D || !D.dg) return []; var k = D.dg;
  if (k === 'gym') { var n = Math.min(DGYM.foes.length, 2 * minisLeft()); return DGYM.foes.slice(0, n).map(function (p, i) { return { key: 'g' + i, at: dk(p) }; }); }
  var F = DGS[k].foes; return D.deep ? F.room.map(function (p, i) { return { key: 'r' + i, at: dk(p) }; }) : F.hall.map(function (p, i) { return { key: 'h' + i, at: p }; }); }
function dgPop() { var I = W.inside; if (!I) return; var D = INT[I.id]; if (D.c2) { c2Pop(); return; } if (D.lib) { libPop(); return; } if (D.art) { artPop(); return; } if (D.cafe) { cafPop(); return; } if (D.field) { fldPop(); return; } if (D.gym) { gymPop(); return; } W.dgF = []; if (!D.dg) return; var S0 = dgS(D.dg);
  dgFoeList(I.id).forEach(function (f, i) { if (S0.f[f.key]) return; var id = BULLIES[(i + D.dg.length) % BULLIES.length], s = intSprite(IMG[id + '_map'] ? id + '_map' : id, SPH, 'dgfoe'); s.el.classList.add('foe');
    s.x = f.at[0]; s.y = f.at[1]; place(s, 0); W.dgF.push({ key: f.key, id: id, s: s, hx: f.at[0], hy: f.at[1], tx: null, ty: null, wait: Math.random() * 1.5, st: 'walk', stun: 0 }); });
  if (D.deep && D.relay && D.dg !== 'gym') { var mb = DGS[D.dg].mb; if (!beaten(mb)) { var r = mbSprite(mb, SPH); r.el.classList.add('dgrelay'); r.el.dataset.mb = mb; r.x = D.relay[0]; r.y = D.relay[1]; place(r, 0); W.dgRelay = r; } else W.dgRelay = null; } else W.dgRelay = null;
  if (!D.deep) dgSafeMark(); dgVend(); ev('world:dg:pop:' + I.id + ':' + W.dgF.length); }
function dgSafeMark() { var e = document.createElement('i'); e.className = 'wsafe'; e.innerHTML = '<b>SAFE ROOM</b>'; e.style.left = '112px'; e.style.top = '236px'; e.style.width = (DSAFE - 112) + 'px'; e.style.height = '420px'; layer.appendChild(e); W.ints.push({ el: e }); }
function dgVend() { var I = W.inside, D = INT[I.id]; if (!D.dg || D.deep) return; [['vsoda', ''], ['vfood', ' food']].forEach(function (v) { var sp = D.spots.find(function (s) { return s.id === v[0]; }), e = document.createElement('i');
  e.className = 'wvend in' + v[1]; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = ((sp.r[0] + sp.r[2]) / 2) + 'px'; e.style.top = (sp.r[3] - 6) + 'px'; e.style.zIndex = 100 + sp.r[3]; layer.appendChild(e); W.ints.push({ el: e }); }); }
function inSafe() { var I = W.inside; if (I && (I.id === 'room' || INT[I.id].id === 'room')) return true; /* v6.7.40: Nurse's Office = Safe/quiet layer */ if (I && INT[I.id].c2) return INT[I.id].c2 !== 'town' && !INT[I.id].c2lm; /* v5.2: the landmarks are not */ /* v5.1: the hubs are safe, the streets are not */ if (I && (INT[I.id].art || INT[I.id].cafe || INT[I.id].field || INT[I.id].gym)) return !!INT[I.id].safe; if (I && INT[I.id].lib) return !!INT[I.id].safe; /* v4.17: the library's two safe rooms */ return !!(I && INT[I.id].dg && !INT[I.id].deep && W.ryo.x < DSAFE); }
/* v6.7.49: Collector Card pickup protection. Ryo walk-up, kneel and reveal cannot be interrupted by dungeon patrols. */
function sscGuardSpot(act) {
  if (!act || !W.inside || !root.SS_CARD_SPOTS) return null;
  var ids = [String(act.int || ''), String(act.id || '').split(':').pop()];
  for (var i = 0; i < root.SS_CARD_SPOTS.length; i++) { var c = root.SS_CARD_SPOTS[i]; if (c.room === W.inside.id && ids.indexOf(c.id) >= 0) return c; }
  return null;
}
function sscGuardSet(act) {
  if (W.sscGuard && W.sscGuard.phase === 'pick') return;
  var c = sscGuardSpot(act);
  W.sscGuard = c ? { s: c, phase: 'walk', t: performance.now(), path: [], tick: 0 } : null;
}
function sscGuardNow() {
  var g = W.sscGuard; if (!g) return null;
  var room = W.inside ? W.inside.id : 'out', now = performance.now();
  if (room !== g.s.room) { W.sscGuard = null; return null; }
  if (g.phase === 'walk') {
    if (now - g.t > 500 && !sscGuardSpot(W.arrive)) { W.sscGuard = null; return null; }
    if (now - g.t > 15000) { W.sscGuard = null; return null; }
    return g;
  }
  if (now - g.t < 700) return g;
  if (document.getElementById('sscReveal') || W.dlg || document.querySelector('#wdlg.on')) {
    if (now - g.t < 15000) return g;
  }
  if (W.ryo && W.ryo.act && W.ryo.act.pickup && now - g.t < 3000) return g;
  W.sscGuard = null; W.cool = Math.max(W.cool || 0, 0.8);
  return null;
}
function carrelPatrolReserved(x, y) {
  /* The back-left corner holds Collector Card #10; patrol routes stay out of it and out of Aoi's place beside Ryo. */
  return !!(W.inside && W.inside.id === 'dl_carrels' && x < 365 && y < 278);
}
function sscAoiStep(a, r, g, dt) {
  var tx = 316, ty = 155;
  if (Math.hypot(a.x - tx, a.y - ty) > 2) {
    g.tick -= dt;
    if (Math.hypot(a.x - tx, a.y - ty) < 90 && losClear(a.x, a.y, tx, ty, okAt)) { g.path = [[tx, ty]]; }
    else if (!g.path.length || g.tick <= 0) { g.path = findPath(a.x, a.y, tx, ty) || []; g.tick = 0.35; }
    var step = SPEED * 1.35 * dt, moved = 0;
    var x0 = a.x, y0 = a.y;
    while (step > 0 && g.path.length) {
      var q = g.path[0], dx = q[0] - a.x, dy = q[1] - a.y, d = Math.hypot(dx, dy);
      if (d < 0.8) { g.path.shift(); continue; }
      var m = Math.min(d, step), nx = a.x + dx / d * m, ny = a.y + dy / d * m;
      if (!okAt(nx, ny)) { g.path = []; break; }
      a.x = nx; a.y = ny; step -= m; moved += m;
      if (m >= d) g.path.shift();
    }
    a.moving = moved > 0; a.v = moved > 0 ? moved / Math.max(dt, 0.001) : 0; a.lean = 0;
    aoiFaceStep(a, x0, y0, r, false);
    animWalk(a, moved);
  } else {
    a.v = 0; a.moving = false; a.lean = 0; a.run = false;
    a.dir = 1; a.idle = Math.max(a.idle || 0, 2);
    animWalk(a, 0);
    /* Aoi's 12-frame side walk stands with feet together on frame 5. */
    a.ph = 5; a.fr = 5; place(a, 0);
  }
}

function dgFrame(dt) { var I = W.inside; if (!I || !INT[I.id].dg || !W.dgF) return; if (INT[I.id].c2) { c2Frame(dt); if (!(INT[I.id].c2 === 'town' || INT[I.id].c2lm) || !W.dgF.length || !W.inside) { trailRec(dt); return; } } /* v5.2: the landmark crews too */ /* v5.1: the town's street crews run the same awareness loop below */ if (INT[I.id].lib) libFrame(); if (INT[I.id].art) artFrame(dt); if (INT[I.id].cafe) cafFrame(dt); if (INT[I.id].field) fldFrame(dt); if (INT[I.id].gym) gymFrame(dt); var live = tagsLive() && W.cool <= 0, r = W.ryo, safe = inSafe(), D = INT[I.id];
  var _aiN = performance.now(), tickAI = !dgFrame._aiT || (_aiN - dgFrame._aiT >= 80); if (tickAI) dgFrame._aiT = _aiN; /* v6.5.18: town / interior NPC AI at ~12 Hz */
  if (safe !== W.wasSafe) { W.wasSafe = safe; ev('world:safe:' + (safe ? 'in' : 'out')); if (!D.c2) { try { wMus(); } catch (eM) {} } /* v6.5.64: Ch1 safe room music follows the x-based flip */ if (safe && !D.c2 && !HQ.some(function (q) { return q[0] === 'dgsafe'; })) helpTip('safe_rest', { t: 'Safe room', h: '<p>Nobody follows you in here.</p><p>Sit on the couch to <b>rest</b>. Time passes, you recover to <b>full health</b>, and the regular <b>guards return</b> to their posts.</p><p>While the base’s boss is still around, resting also sets off an alarm, and removes one of their alert marks if you have any.</p>' }); }
  /* v4.22: the same awareness as outside (vision cones, "?" then "!", straight beats with corner looks, group aggro) */
  var okIn = function (x, y) { return okAt(x, y) && (D.deep || x > DSAFE + 20) && !(D.c2 === 'town' && typeof g38tNoGo === 'function' && g38tNoGo(x, y)); }, can = live && !safe && !finHold() && !(D.c2 === 'town' && typeof g38tSafeAt === 'function' && g38tSafeAt(r.x, r.y)); /* v6.5.38 b4: gangs never enter the neutral zones; nothing sees, chases or fights on the safe lane */
  trailRec(dt); if (W.u1WinHold) return; hearSweep();
  var DTO = dt, pickupGuard = sscGuardNow(); W.dgF.forEach(function (f) {
    if (pickupGuard) { if (f.s && f.s.el) { f.s.runK = 0; if (f.s._sscHeld !== 1) { f.s._sscHeld = 1; waddle(f.s, 0, f.fa); } } if (f.hrE && f.hrE._v !== 0) { f.hrE._v = 0; f.hrE.style.display = 'none'; } return; }
    if (f.s) f.s._sscHeld = 0; if (f && f.s && f.c2 && D.c2 === 'town') c2FoeGuard(f, okIn); /* CH2-PLAYTEST-FIX #10 */ var dt = DTO, s = f.s, d = Math.hypot(r.x - s.x, r.y - s.y), mv = 0, px = s.x, py = s.y; f.t = (f.t || 0) + dt; var on = sprCull(s, 160);
    if (!on && d >= 320 && !f.grd && !f.c2 && f.st !== 'alert' && f.st !== 'chase' && f.st !== 'search' && f.st !== 'g38') { f.offDt = (f.offDt || 0) + dt; if (!tickAI) return; dt = f.offDt; f.offDt = 0; } /* t3280u: far, offscreen roamers step at the ~12 Hz tick (same moves, a third of the work) */
    if (f.bzT > 0) { f.bzT -= dt; if (f.st === 'alert' || f.st === 'chase' || f.ambd) f.bzT = 0; else return; } /* sun3-dread-art: Mai's downbeat holds the patrol ~1 s (not a stun: still ambushable) */
    stampNotice(f); if (f.stun > 0) { f.stun -= dt; if (f.stun <= 0 && f.wvA && typeof waveWake === 'function') { f.wvA = 0; waveWake(f, W.dgF, okAt); } if (f.grd) grdVis(f); return; } if (f.ambd) return; /* v4.23: being ambushed */ hearStep(f, dt, d, can, okIn);
    if (f.grd) { if (f.st === 'grd') { var gmv = f.hrW > 0 ? 0 : grdStep(f, dt); if (f.hrB > 0) hearBlend(f, dt); if (on) waddle(s, gmv, f.fa); } grdVis(f); } /* GGD-89 room guard loop */
    if (f.g38m && !f.route) { f.route = 1; f.st = 'g38'; } else if (!f.route) { f.fa = Math.random() * 6.283; routeOn(f, f.c2 ? c2Turf(f, okIn) : okIn, null); f.wait = Math.random() * 1.2; }
    var to = null, sp = 46;
    var peace = f.c2 && typeof gangPeace === 'function' && gangPeace(f);
    if (peace && (f.st === 'alert' || f.st === 'chase')) { f.st = 'scan'; f.wait = AW.lookT; f.sus = 0; s.runK = 0; }
    if (!f.warmed && d < 460 && root.P2_WARMFOE) { f.warmed = 1; try { root.P2_WARMFOE(f.id); } catch (eW) {} } /* fxperf (GG-150): a roamer closing in -> its battle art is fetched + decoded in idle slots now, not on the frame the fight starts */
    var hot = f.st === 'alert' || f.st === 'chase' || d < 280; f.aiDt = Math.min(0.25, (f.aiDt || 0) + dt); /* v6.5.30: sight time since the last AI tick */
    if (f.post != null && f.st !== 'alert' && f.st !== 'chase' && Math.hypot(s.x - f.hx, s.y - f.hy) <= 3) { f.fa = f.post; s.x = f.hx; s.y = f.hy; }
    if (tickAI || hot) { var sdt = f.aiDt; f.aiDt = 0;
    if (f.st !== 'alert' && f.st !== 'chase') { var k = !peace && can && (!D.art || artOnCam(s.x, s.y)) && !(f.c2 && hidFrom(d)) && !(f.grd && grdPeek(f)) ? (f.post != null && D.lib === 'foyer' && f.key === 'foyer0' && r.x <= lw(LIBG.foyer, [584, 0])[0] ? 0 : seeK(f, r.x, r.y, okAt)) : 0; /* GG-417: the foyer bully faces the doors but leaves the passage to them open */ /* v5.2 Hidden: sight shrinks to arm's length */ /* v4.37c: Wing patrols only notice you on camera */ if (susStep(f, k, sdt) && can) { alertOn(f, W.dgF, d < AW.sense ? 'near' : 'sight', okAt); if (!f.nobk) groupPull(f, W.dgF, okAt); /* t3280u: the quest monitor fights alone */ } else if (k > 0 && !f.grd) f.fa += angD(Math.atan2(r.y - s.y, r.x - s.x), f.fa) * Math.min(1, dt * 2); }
    if (f.st === 'alert') { if (!can) f.st = 'scan', f.wait = AW.lookT, f.lk0 = f.fa; else { f.at -= dt; f.fa = Math.atan2(r.y - s.y, r.x - s.x); if (f.at <= 0) { f.st = 'chase'; chaseSee(f, r); ev('world:chase:run:' + f.key); } } }
    else if (f.st === 'chase') { f.chaseT = performance.now(); var seen = can && (d < AW.sense || losClear(s.x, s.y, r.x, r.y, okAt) && !(f.c2 && hidFrom(d))); if (seen) chaseSee(f, r); else f.lost = (f.lost || 0) + dt;
      if (!can || f.lost > CHASE.lostT || d > chaseFar()) { f.st = 'search'; s.runK = 0; f.sT = CHASE.searchT; bubbleOn(s, '?'); ev('world:aware:lost:' + f.key); } else { to = seen ? [r.x, r.y] : (trailNext(f) || [f.lx, f.ly]); sp = baseWalkOn() ? FAST_WALK : chaseSpd(); if (!f._bwEv && baseWalkOn()) { f._bwEv = 1; ev('world:basewalk:chase:' + f.key); } } }
    else if (f.st === 'search') { s.runK = 0; to = [f.lx, f.ly]; if (Math.hypot(f.lx - s.x, f.ly - s.y) < 4) { f.st = 'scan'; f.wait = f.sT || AW.lookT; f.sT = 0; f.lk0 = f.fa; to = null; } }
    else if (f.st === 'scan') { f.wait -= dt; f.fa = f.lk0 + Math.sin(f.t * 3.2) * 1.1; if (f.wait <= 0) { f.sus = 0; f.qm = 0; if (f.grd) { f.st = 'ret'; f.rp = null; if (f.team) grdDismiss(f); ev('world:cafe:guard:ret:' + f.key); } else if (f.g38m) f.st = 'g38'; else routeOn(f, f.c2 ? c2Turf(f, okIn) : okIn, null); } }
    else if (f.st === 'g38') { to = g38tTo(f, dt); if (f.g38sp) sp = f.g38sp; }
    else if (f.st === 'ret') { to = grdRetTo(f); }
    else if (f.st === 'patrol') { to = f.goal; if (Math.hypot(f.goal[0] - s.x, f.goal[1] - s.y) < 3) { f.st = 'look'; f.wait = AW.pause[0] + Math.random() * (AW.pause[1] - AW.pause[0]); f.lk0 = f.fa; to = null; } }
    else if (f.st === 'look') { f.wait -= dt; f.fa = f.lk0 + Math.sin(f.t * 2.4) * 0.8; if (f.wait <= 0) { var nx = routeNext(f); if (nx) { f.goal = nx; f.st = 'patrol'; } else { f.wait = 1.5; f.lk0 += Math.PI / 2; } } }
    } else { if (f.st === 'g38') { to = g38tTo(f, dt); if (f.g38sp) sp = f.g38sp; } else if (f.st === 'ret') to = grdRetTo(f); else if (f.st === 'patrol') to = f.goal; else if (f.st === 'search') to = [f.lx, f.ly]; else if (f.st === 'look' || f.st === 'scan') f.wait -= dt; }
    if (f.post != null && f.st !== 'alert' && f.st !== 'chase') to = null; else if (f.lrOnly && to && f.st !== 'alert' && f.st !== 'chase') to = [to[0], f.hy]; else if (f.udOnly && to && f.st !== 'alert' && f.st !== 'chase') to = [f.hx, to[1]];
    if (to && !(f.hrW > 0)) { var dx = to[0] - s.x, dy = to[1] - s.y, dd = Math.hypot(dx, dy), st = sp * dt; if (dd > 0.5) { var nx2 = s.x + dx / dd * Math.min(st, dd), ny2 = s.y + dy / dd * Math.min(st, dd);
      if (okIn(nx2, ny2) && (!carrelPatrolReserved(nx2, ny2) || carrelPatrolReserved(s.x, s.y))) { s.x = nx2; s.y = ny2; mv = Math.min(st, dd); if (Math.abs(dx) > 2) s.flip = dx < 0; } else if (f.st === 'patrol' || f.st === 'search') { f.st = 'scan'; f.wait = AW.lookT * 0.6; f.lk0 = f.fa; } else if (f.st === 'ret') { f.rp = null; } } } // blocked: stop and look (the next beat starts from here)
    if (mv > 0.3) f.fa = Math.atan2(s.y - py, s.x - px); if ((f.hrW > 0 || (f.hrLock && f.st === 'scan')) && !f.grd) hearFace(f, dt); if (f.hrW > 0 && !f.grd) hearFace(f, dt); if ((f.post != null || f.lrOnly || f.udOnly) && libEntryFace(f, dt, on)) { /* GG-417: posted Library bully drawn at his post */ } else if (on && !(f.grd && f.st === 'grd')) waddle(s, mv, f.fa); /* v6.5.18: offscreen town crews skip the blit */
    if (peace) { /* disguised: they do not start a fight by touching you. A Fight tag does. */ }
    else if (can && d < 34 && !W.dgFight && !(f.c2 && W.hid && f.st !== 'chase' && f.st !== 'alert')) {
      if (typeof ambCtxOk === 'function' && ambCtxOk() && typeof ambOkFoe === 'function' && ambOkFoe(f) && typeof ambSide === 'function' && ambSide(f) === 'back') { ambStrike(f, 'sneak', 'back'); return; }
      if (root.FFF_OPN_BREAK && root.FFF_OPN_BREAK(f)) return; /* v6.5.40 b9b: Riders' chase break (and no touch fight while he's still down) */
      var cap2 = f.c2 && c2Room() === 'town'; var grp = cap2 ? [f] : noticedPack(f, W.dgF); if (f.nobk) grp = [f]; if (f.team) grp = W.dgF.filter(function (o) { return o.team === f.team; }).sort(function (a, b) { return (b.grd ? 1 : 0) - (a.grd ? 1 : 0); }); var c2vh = cap2 && typeof c2v2Touch === 'function' ? c2v2Touch(f, grp, D, I) : 0; if (c2vh === 'defer') return; if (cap2) { W.dgF.forEach(function (o) { if (o !== f && o.c2 && o.grp === f.grp && grp.length < 2) grp.push(o); }); try { if (typeof waveNote === 'function') waveNote(f, W.dgF, grp, 2); } catch (eWn) {} }
      W.dgFight = f; W.path = []; r.v = 0; ev('world:dg:touch:' + I.id + ':' + f.key); if (grp.length > 1) ev('world:aware:dgjoin:' + grp.length); AU.play('hit', { gain: 0.5 });
      W.fLv = grpLv(grp); var crw = f.crew && typeof c2Crew === 'function' ? c2Crew(f.crew) : null;
      grp.forEach(function (o) { if (o !== f && o.s && o.s.el) o.s.el.style.visibility = 'hidden'; });
      var ids0 = grp.map(function (o) { return o.id; }), join0 = crw && crw.join ? crw.join : null, pack = cap2 && typeof c2StreetPack === 'function' ? c2StreetPack(ids0, join0) : { ids: ids0, join: join0 };
      fight(pack.ids, false, { dg: D.dg, dgk: f.key, dgks: grp.map(function (o) { return o.key; }), dgm: I.id, toughHp: D.c2 && pack.ids.length === 3 ? C2HP3 : undefined, c2pos: D.c2 ? grp.map(function (o) { return [o.id, o.s.x, o.s.y]; }) : undefined, joinIn: pack.join || undefined, laneAmb: pack.join ? 1 : undefined }); } }); }
/* ==== FFF_HEAR BEGIN (tools/hearing) ==== */
/* FFF_HEAR (sun3-hearing; Ernest t3402u): footstep hearing for the guards INSIDE the five Chapter 1 buildings (Library, Art & Music Wing,
 * Cafeteria, Sports Storehouse, Gouki's gym). Source: tools/hearing/hearing.js, spliced into index.html by tools/hearing/inject.py.
 *   RUNNING (sprint, W.run + moving) inside HEAR.r px of a guard who has not noticed you: after HEAR.trig s he shows a "?", turns toward the
 *   sound and holds for HEAR.turn s. A roaming guard then goes to look (the existing 'search' state, then 'scan', then back to his beat), but
 *   never closer than HEAR.stand px to where you were heard and never further than HEAR.walkMax px. A cafeteria room guard (his own sight-cone
 *   and BACKUP loop, grd) only turns (his cone swings round with him), holds HEAR.hold s and carries on: grdStep is paused, nothing else of
 *   it is touched. WALKING is silent. Hearing sets no suspicion (sus / qm), calls no alert, no chase, no fight and no backup: only the vision
 *   cones do (v4.24 removed proximity sensing on purpose). Not for: the overworld patrol, the Ch2 streets, the Staff Room, backups (bk / team),
 *   the Art Hall monitor (starts alerted), and nobody while a tapped ambush run is in progress (HEAR.ambush is that flag, not the ambush lock below).
 *   When he hears you (t3411u / t3419u): he turns to face you and is locked (hrLock) through the turn, the look, and HEAR.lock s
 *   after he is back on his beat. While locked, ambSees treats him as having noticed you and ambSide is 'front'. A strike from
 *   behind makes him turn to face Ryo and flows straight into the existing FRONT ambush (same path as being noticed mid-ambush:
 *   front animation, ctx.amb.side = 'front'). No refusal, no pause, no toast, no extra stop. After the cooldown, back ambush is normal.
 *   Each hearing guard has ONE soft pastel-lavender disc (a cached half-resolution bitmap, one transform write when he moves, only on screen,
 *   z 58 under the sprites and under the yellow vision cone) marking HEAR.r; it brightens for a moment when he hears you. */
var HEAR = { r: 150, dg: { lib: 1, art: 1, cafe: 1, field: 1, gym: 1 }, trig: 0.18, turn: 0.6, hold: 1.0, cd: 2.2, lock: 2, walkMax: 110, stand: 72, search: 1.4, blend: 0.3, hot: 1.2, ambush: false, rgb: '188,166,255', turnSp: 6 };
var HEAR_IMG = {}, HEAR_SHOW = ['patrol', 'look', 'scan', 'search', 'grd']; /* only a guard on his beat shows the circle (not the scripted Storehouse bay pair, 'fldent') */
(function () { var st = document.createElement('style'); st.id = 'fffhearcss';
  st.textContent = '.whear{position:absolute;left:0;top:0;pointer-events:none;background:center/100% 100% no-repeat;will-change:transform;z-index:58;opacity:.9}.whear.hearhot{opacity:1}';
  document.head.appendChild(st); })();
function hearImg(R, hot) { var k = R + ':' + (hot ? 1 : 0); if (HEAR_IMG[k]) return HEAR_IMG[k]; var h = Math.ceil(R / 2), c = document.createElement('canvas'); c.width = c.height = 2 * h;
  var x = c.getContext('2d'), g = x.createRadialGradient(h, h, 0, h, h, h), m = hot ? 1.7 : 1, col = HEAR.rgb;
  g.addColorStop(0, 'rgba(' + col + ',' + (0.06 * m) + ')'); g.addColorStop(0.82, 'rgba(' + col + ',' + (0.15 * m) + ')'); g.addColorStop(0.93, 'rgba(' + col + ',' + (0.34 * m) + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
  x.fillStyle = g; x.fillRect(0, 0, 2 * h, 2 * h); return (HEAR_IMG[k] = 'url(' + c.toDataURL() + ')'); }
/* decode both bitmaps once, when the first circle appears, so the first 'heard' flash never decodes mid-frame */
function hearWarm() { if (HEAR.warm) return; HEAR.warm = 1; [0, 1].forEach(function (h) { var m = /url\((.*)\)$/.exec(hearImg(HEAR.r, h)); if (!m) return; var im = new Image(); im.src = m[1].replace(/^"|"$/g, ''); if (im.decode) im.decode().catch(function () {}); HEAR.keep = (HEAR.keep || []).concat([im]); }); }
/* one of the guards that hear: inside a Ch1 building only; never a backup, a Ch2 crew, or the scripted Art Hall monitor */
function hearElig(f) { var I = W.inside, D = I && INT[I.id]; return !!(D && D.dg && HEAR.dg[D.dg] && !D.c2 && !f.bk && !f.team && !f.c2 && f.key !== 'hallb_mon' && f.id !== 'hall_mon'); }
function hearAware(f) { return f.st === 'alert' || f.st === 'chase' || f.st === 'force' || f.st === 'emerge'; }
function hearRunning() { var r = W.ryo; return !!(r && r.moving && W.run && !W.carry && W.on && !W.busy && !W.cut && !W.dlg && (HEAR.ambush || !(W.ambT || W.ambOn))); }
function hearLock(f) { if (!f || !(f.hrLock > 0)) return false; /* GGD-338: a stealth-alley foe who heard you from behind (hrBack, Ch2 only; Ch1 never sets it) stays a back / Alley Cat strike for a regular foe */ try { if (f.hrBack && typeof acAlways === 'function' && acAlways(f)) return false; } catch (e) {} return true; } /* t3411u / t3419u: heard, still investigating, or in the post-patrol cooldown: a strike is a front ambush */
function hearBusy(f) { return !!(f.hrW > 0 || f.hrInv || f.st === 'search' || f.st === 'scan'); }
function hearTickLock(f, dt) {
  if (!f.hrLock) return;
  if (hearBusy(f)) { f.hrLockT = 0; return; }
  f.hrLockT = (f.hrLockT || 0) + dt;
  if (f.hrLockT >= HEAR.lock) { f.hrLock = 0; f.hrLockT = 0; ev('world:hear:unlock:' + (f.key || '')); } }
/* while he is investigating, keep turning toward where Ryo is now (so circling behind him does not leave his back open) */
function hearTrack(f) { var r = W.ryo; if (!r || !f.hrLock) return; f.hrA = Math.atan2(r.y - f.s.y, r.x - f.s.x); }
function hearStep(f, dt, d, can, okIn) {
  if (!hearElig(f)) return;
  var s = f.s, r = W.ryo;
  if (hearAware(f)) { f.hrW = 0; f.hT = 0; hearVis(f); return; }
  if (f.hrCd > 0) f.hrCd -= dt; if (f.hrHot > 0) f.hrHot -= dt;
  if (f.hrW > 0) { f.hrW -= dt; if (f.grd) hearFace(f, dt); /* turn toward the heard spot (hrA set in hearGo); do not track Ryo mid-turn or B3 / the '?' read as chasing him */
    if (f.st === 'look' || f.st === 'scan') f.lk0 = f.hrA; if (f.hrW <= 0) hearEnd(f, okIn); }
  else if (f.hrLock && f.st === 'scan') { hearTrack(f); if (f.grd) hearFace(f, dt); if (f.lk0 != null) f.lk0 = f.hrA; }
  else if (can && f.hrCd <= 0 && (f.st === 'patrol' || f.st === 'look' || f.st === 'scan' || f.st === 'grd')) {
    if (d <= HEAR.r && hearRunning() && !(W.ambT === f && typeof ambSide === 'function' && ambSide(f) === 'back')) { f.hT = (f.hT || 0) + dt; if (f.hT >= HEAR.trig) hearGo(f); } else if (f.hT) f.hT = Math.max(0, f.hT - dt * 2); }
  if (f.hrInv) { if (f.st !== 'search') f.hrInv = 0; else if (d < HEAR.stand) { f.st = 'scan'; f.wait = HEAR.search; f.lk0 = Math.atan2(r.y - s.y, r.x - s.x); f.hrInv = 0; ev('world:hear:stop:' + (f.key || '')); } } /* never walks up to YOU: he stops short of where you are now, so a touch fight is never his doing */
  hearTickLock(f, dt);
  hearVis(f); }
/* turn toward the heard bearing at HEAR.turnSp rad/s (a head turn, not a snap); his look-around sway is overridden while he listens */
function hearFace(f, dt) { if (f.hrF == null) f.hrF = f.fa; var da = angD(f.hrA, f.hrF), mx = HEAR.turnSp * dt; f.hrF += Math.abs(da) <= mx ? da : (da > 0 ? mx : -mx); f.fa = f.hrF; /* own angle: the state code resets fa every AI tick */ if (Math.abs(Math.cos(f.hrA)) > 0.08) f.s.flip = Math.cos(f.hrA) < 0; }
function hearGo(f) { var s = f.s, r = W.ryo; f.hT = 0; f.hrA = Math.atan2(r.y - s.y, r.x - s.x); f.hrX = r.x; f.hrY = r.y; f.hrW = f.grd ? HEAR.hold : HEAR.turn; f.hrHot = HEAR.hot; f.hrF = f.fa; f.hrLock = 1; f.hrLockT = 0;
  if (typeof bubbleOn === 'function') bubbleOn(s, '?'); ev('world:hear:heard:' + (f.key || '') + ':' + (f.grd ? 'turn' : 'look')); }
/* the turn is over: a roamer goes to look (short walk, never up to where you were), a room guard just carries on with his loop */
function hearEnd(f, okIn) { var s = f.s; f.hrW = 0; f.hrCd = HEAR.cd;
  if (f.grd) { f.hrFrom = f.fa; f.hrB = HEAR.blend; return; }
  var dx = f.hrX - s.x, dy = f.hrY - s.y, dist = Math.max(1, Math.hypot(dx, dy)), w = Math.min(HEAR.walkMax, dist - HEAR.stand), gx = s.x, gy = s.y;
  for (; w >= 12; w -= 12) { var tx = s.x + dx / dist * w, ty = s.y + dy / dist * w; if (okIn(tx, ty) && losClear(s.x, s.y, tx, ty, okIn)) { gx = tx; gy = ty; break; } }
  f.lk0 = f.hrA; f.sT = HEAR.search;
  if (gx !== s.x || gy !== s.y) { f.lx = gx; f.ly = gy; f.lsr = 0; f.st = 'search'; f.hrInv = 1; s.runK = 0; ev('world:hear:investigate:' + (f.key || '')); }
  else { f.st = 'scan'; f.wait = HEAR.search; ev('world:hear:look:' + (f.key || '')); } }
/* the room guard's facing eases back from where he looked to where his loop has him facing (grdStep sets fa every frame) */
function hearBlend(f, dt) { f.hrB -= dt; var u = Math.max(0, f.hrB) / HEAR.blend; f.fa += angD(f.hrFrom, f.fa) * u; }
function hearVis(f) {
  var e = f.hrE, want = HEAR_SHOW.indexOf(f.st) >= 0 && !(f.stun > 0) && !f.ambd && visible(f.s.x, f.s.y, HEAR.r * 1.05 + 40);
  if (!want) { if (e && e._v !== 0) { e._v = 0; e.style.display = 'none'; } return; }
  if (!e) { e = document.createElement('i'); e.className = 'whear'; e.style.width = e.style.height = (2 * HEAR.r) + 'px'; e.style.margin = (-HEAR.r - 18) + 'px 0 0 ' + (-HEAR.r) + 'px'; e.style.backgroundImage = hearImg(HEAR.r, 0); e._h = 0; hearWarm();
    f.hrE = e; f._hk = ''; layer.appendChild(e); W.ints.push({ el: e }); (W.hrC || (W.hrC = [])).push(f); ev('world:hear:circle:' + (f.key || '')); }
  if (e._v !== 1) { e._v = 1; e.style.display = ''; f._hk = ''; }
  var hot = f.hrHot > 0 ? 1 : 0; if (e._h !== hot) { e._h = hot; e.classList.toggle('hearhot', !!hot); e.style.backgroundImage = hearImg(HEAR.r, hot); }
  var k = Math.round(f.s.x) + ',' + Math.round(f.s.y); if (k !== f._hk) { f._hk = k; e.style.transform = 'translate(' + Math.round(f.s.x) + 'px,' + Math.round(f.s.y) + 'px)'; } }
/* circles whose guard is gone (beaten, ambushed, room left) go with him */
function hearSweep() { var L = W.hrC; if (!L || !L.length) return;
  for (var i = L.length - 1; i >= 0; i--) { var f = L[i]; if (f.hrE && W.dgF && W.dgF.indexOf(f) >= 0 && !f.ambd) { if (f.stun > 0 && f.hrE._v !== 0) { f.hrE._v = 0; f.hrE.style.display = 'none'; } continue; } if (f.hrE) { try { f.hrE.remove(); } catch (eH) {} f.hrE = null; } L.splice(i, 1); } }
/* t3419u / t3420u: while locked, he has noticed you. A strike from behind snaps him to face Ryo and goes straight into the existing front ambush (front animation, ctx.amb.side = 'front') \u2014 the same as being noticed during a back ambush. No refusal, no pause, no toast, no extra stop. */
function hearFaceRyo(q) { var r = W.ryo; if (!r || !q || !q.s) return;
  q.fa = Math.atan2(r.y - q.s.y, r.x - q.s.x); q.hrA = q.hrF = q.lk0 = q.fa;
  if (Math.abs(Math.cos(q.fa)) > 0.08) q.s.flip = Math.cos(q.fa) < 0;
  if (typeof waddle === 'function') waddle(q.s, 0, q.fa); place(q.s, 0); }
function hearHookAmb() { if (HEAR.hooked || typeof ambSees !== 'function' || typeof ambSide !== 'function') return; HEAR.hooked = 1;
  var sees = ambSees, side = ambSide, strike = ambStrike;
  ambSees = function (q) { return hearLock(q) || sees(q); };
  ambSide = function (q) { return hearLock(q) ? 'front' : side(q); };
  ambStrike = function (q, via, sd) { if (hearLock(q)) { hearFaceRyo(q); ev('world:hear:frontamb:' + (q.key || '') + ':' + (via || '')); return strike(q, via, 'front'); } return strike(q, via, sd); };
  ev('world:hear:hookamb'); }
hearHookAmb();
/* ==== FFF_HEAR END ==== */
function dgAfter(win, st) { var c = st && st.ctx; if (!c || !c.dg) return; if (win && c.dg === 'art' && c.amb && c.amb.ko && typeof artQuiet === 'function') artQuiet('ko'); /* sun3-dread-art: a quiet knockout wipes a Mark */ if (win && c.dg === 'cafe' && c.amb && c.amb.ko && typeof cafQuiet === 'function') cafQuiet('ko'); /* sun3-dread-cafe */ if (win && c.dg === 'gym' && c.amb && c.amb.ko && typeof gkQuiet === 'function') gkQuiet('ko'); /* sun3-dread-gouki */ var ks = c.dgks || [c.dgk], fs = (W.dgF || []).filter(function (q) { return ks.indexOf(q.key) >= 0; }); W.dgFight = null;
  if (win && !st.escaped) { ks.forEach(function (k) { if (c.dg === 'cafe' && /^g(cooler|dock|bakery)$/.test(k)) { var cs = dgS('cafe'); if (cs.crGrd) delete cs.crGrd[k.slice(1)]; } if (c.dg === 'gym' && SAVE.gouki && typeof gymS === 'function' && gymS().postRf) { var gs = gymS(); gs.rf = gs.rf && typeof gs.rf === 'object' ? gs.rf : {}; gs.rf[k] = 1; } else if (typeof dgRefilled === 'function' && dgRefilled(c.dg) && typeof dgRfDown === 'function') dgRfDown(c.dg, k); else dgS(c.dg).f[k] = 1; }); save(); fs.forEach(function (f) { if (typeof grdConeOff === 'function') grdConeOff(f); f.s.el.classList.add('out'); setTimeout(function () { f.s.el.remove(); }, 600); W.dgF.splice(W.dgF.indexOf(f), 1); }); ks.forEach(function (k) { ev('world:dg:down:' + c.dg + ':' + k); }); if (typeof sqAfterFight === 'function') sqAfterFight(win, st); }
  else fs.forEach(function (f) { f.stun = 3; f.st = 'scan'; f.wait = AW.lookT; f.lk0 = f.fa || 0; f.sus = 0; }); if (W.inside && c.dg === 'c2' && W.ryo && typeof ambSafeSpot === 'function') { var _rs = ambSafeSpot(W.ryo.x, W.ryo.y, W.ryo.x, W.ryo.y); if (_rs[0] !== W.ryo.x || _rs[1] !== W.ryo.y) { W.ryo.x = _rs[0]; W.ryo.y = _rs[1]; place(W.ryo, 0); } } } // v4.22 / v4.66 refill visit flags + side-quest kills + GG-269 #3
/* the indoor soda + food machines (two per building: soda + food). Food: \u00a57, heals 30% at once, 3 per machine, 4 foods */
var FOODS = { melon: { n: 'Melon bread', ic: '\ud83c\udf48' }, onigiri: { n: 'Onigiri', ic: '\ud83c\udf59' }, yakisoba: { n: 'Yakisoba bread', ic: '\ud83e\udd56' }, pudding: { n: 'Custard pudding', ic: '\ud83c\udf6e' } }, FOOD = { cost: 7, pct: 0.3, uses: 3 }, DSODA = 2;
function dgVendAct(a) { var k = INT[W.inside.id].dg, S0 = dgS(k);
  if (a === 'vsoda') { var n = S0.soda == null ? DSODA : S0.soda, c = SODA.cost; ev('world:dg:vend:' + k);
    dialog('<b>Soda machine</b><p><strong>Soda</strong> \u00b7 \u00a5' + c + '. Restores 5 Spirit when you drink it. In this machine: <b>' + (n ? n + ' left' : 'SOLD OUT') + '</b>. Your yen: <b>\u00a5' + SAVE.items + '</b>.</p>',
      [['Not now', null], [n ? (SAVE.items < c ? 'Buy \u00b7 need \u00a5' + c : 'Buy \u00a5' + c) : 'Sold out', function () { S0.soda = n - 1; SAVE.items -= c; SAVE.soda.ramune = (SAVE.soda.ramune | 0) + 1; save(); hud(); bumpItems(); AU.play('place'); vendFx(); toast('A soda in your bag (' + sodaN() + ').'); ev('world:dg:soda:' + k + ':' + S0.soda); }, 'hot buy', !n || SAVE.items < c]]); return; }
  var u = S0.food == null ? FOOD.uses : S0.food, c2 = FOOD.cost, h = Math.ceil(MAXHP * FOOD.pct); ev('world:dg:food:' + k);
  dialog('<b>Food machine</b><p>\u00a5' + c2 + ' each, eaten on the spot: <b>+' + h + ' HP</b> (30%). ' + (u ? u + ' left in this machine.' : '<b>SOLD OUT</b>') + ' Your yen: <b>\u00a5' + SAVE.items + '</b>.</p>',
    [['Not now', null]].concat(Object.keys(FOODS).map(function (f) { return [FOODS[f].ic + ' ' + FOODS[f].n, function () { eatFood(k, f); }, 'hot food', !u || SAVE.items < c2 || SAVE.hp >= MAXHP]; }))); }
function eatFood(k, f) { var inf = k === 'train', lm = /^lib:/.test(k) ? k.slice(4) : null, S0 = inf ? { food: 'inf' } : lm ? { food: libVmLeft(lm) } : dgS(k), u = inf ? 1 : S0.food == null ? FOOD.uses : S0.food; if (!u || SAVE.items < FOOD.cost || !FOODS[f] || (lm && SAVE.hp >= MAXHP)) return false; // v4.15: k 'train' = the training room machine, never runs out; v4.17: 'lib:<machine>' = a library safe-room machine, 3 in all
  if (!inf) S0.food = u - 1; if (lm) { libS().vm[lm] = S0.food; libVmPaint(); } SAVE.items -= FOOD.cost; var h0 = SAVE.hp; SAVE.hp = Math.min(MAXHP, SAVE.hp + Math.ceil(MAXHP * FOOD.pct)); save(); hud(); bumpItems();
  eatFx(FOODS[f].ic, FOODS[f].n, h0); ev('world:food:eat:' + f + ':' + S0.food); return true; }
/* v4.70 Hold #14: every food buy (all machines + the Cafeteria lunch counter) and every machine pickup share one animation path:
 * eat = actPlay('eat') + the floating .wfood icon over the active character + the heal sound + the HP toast; vend = actPlay('vend'). */
function eatFx(ic, nm, h0, msg) { var s = actLead() || W.ryo; AU.play('pl_heal', { gain: 0.6 }); actPlay('eat', s);
  var p = document.createElement('i'); p.className = 'wfood'; p.textContent = ic; p.style.left = s.x + 'px'; p.style.top = (s.y - SPH - 8) + 'px'; layer.appendChild(p); setTimeout(function () { p.remove(); }, 2000);
  if (typeof vitFlo === 'function') vitFlo('hp', SAVE.hp - h0); ev('world:fx:eat:' + nm); }
function vendFx() { actPlay('vend'); ev('world:fx:vend'); }
/* v4.15: the training room's soda + food machines: same art, same prices, same effects as the others, unlimited stock */
function trainVend() { var D = INT.train; [['tsoda', ''], ['tfood', ' food']].forEach(function (v) { var sp = D.spots.find(function (s) { return s.id === v[0]; }), e = document.createElement('i');
  e.className = 'wvend in tvend' + v[1]; e.dataset.tv = v[0]; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = ((sp.r[0] + sp.r[2]) / 2) + 'px'; e.style.top = (sp.r[3] - 6) + 'px'; e.style.zIndex = 100 + sp.r[3]; layer.appendChild(e); W.ints.push({ el: e }); }); }
function trainVendAct(a) { var it = SAVE.items;
  if (a === 'tsoda') { var c = SODA.cost; ev('world:train:vend');
    dialog('<b>Vending Machine</b><p><strong>' + SODAS.ramune + '</strong> \u00b7 \u00a5' + c + ' each. Restores 5 Spirit on the map.</p><p class="vst"><span>In this machine: <b>never runs out</b></span><span>Your yen: <b>\u00a5' + it + '</b></span><span>Your sodas: <b>\ud83e\udd64' + sodaN() + '</b></span></p>',
      [['Not now', null], [it < c ? 'Buy 1 \u00b7 need \u00a5' + c : 'Buy 1 \u00a5' + c, function () { buyTrainSoda(1); }, 'hot buy', it < c], [it < 2 * c ? 'Buy 2 \u00b7 need \u00a5' + 2 * c : 'Buy 2 \u00a5' + 2 * c, function () { buyTrainSoda(2); }, 'hot buy2', it < 2 * c]]); return; }
  var c2 = FOOD.cost, h = Math.ceil(MAXHP * FOOD.pct); ev('world:train:food');
  dialog('<b>Food machine</b><p>\u00a5' + c2 + ' each, eaten on the spot: <b>+' + h + ' HP</b> (30%). This machine never runs out. Your yen: <b>\u00a5' + it + '</b>.</p>',
    [['Not now', null]].concat(Object.keys(FOODS).map(function (f) { return [FOODS[f].ic + ' ' + FOODS[f].n, function () { eatFood('train', f); }, 'hot food', it < c2 || SAVE.hp >= MAXHP]; }))); }
/* v4.34 (Ernest, t857u): the nurse's office machines (moved from the training room). Right: sodas (\u00a53).
 * left: FIRST AID cabinet (visual). It does not sell ready-made bandages; dressings are crafted from gauze + tape in the Bag. */
var AID = { cost: 4 };
function roomVend() { var D = INT.room; [['naid', ' aid'], ['nsoda', '']].forEach(function (v) { var sp = D.spots.find(function (s) { return s.id === v[0]; }), e = document.createElement('i');
  e.className = 'wvend in tvend' + v[1]; e.dataset.tv = v[0]; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = ((sp.r[0] + sp.r[2]) / 2) + 'px'; e.style.top = (sp.r[3] - 6) + 'px'; e.style.zIndex = 100 + sp.r[3]; layer.appendChild(e); W.ints.push({ el: e }); }); }
function roomVendAct(a) { var it = SAVE.items;
  if (a === 'nsoda') { trainVendAct('tsoda'); return; } /* the soda machine: \u00a53 like every soda machine, never runs out */
  ev('world:room:aid');
  dialog('<b>First Aid machine</b><p>It doesn\u2019t sell bandages. Wrap a 20% dressing from gauze and tape at the nurse\u2019s cart.</p>', [['Close', null]]); }
function buyBandage() { ev('world:aid:buy:blocked'); return false; }
function buyTrainSoda(q) { q = q === 2 ? 2 : 1; if (SAVE.items < SODA.cost * q) return false;
  SAVE.items -= SODA.cost * q; SAVE.soda.ramune = (SAVE.soda.ramune | 0) + q; save(); hud(); bumpItems(); AU.play('place'); vendFx();
  toast((q > 1 ? '2 sodas' : 'A soda') + ' in your bag (' + sodaN() + ' soda' + (sodaN() > 1 ? 's' : '') + ').'); ev('world:train:buy' + (q > 1 ? ':x2' : '')); return true; }
function dgAct(a) { var I = W.inside, D = INT[I.id], k = D.dg; if (D.c2) { c2Act(a); return; } if (D.lib) { libAct(a); return; } if (D.art) { artAct(a); return; } if (D.cafe) { cafAct(a); return; } if (D.field) { fldAct(a); return; } if (D.gym) { gymAct(a); return; }
  if (a === 'exit' || (a === 'door' && (k === 'gym'))) {
    /* t1051u: Sports Storehouse (generic) exit Yes/No nurse after Bando */
    if (a === 'exit' && k === 'field' && beaten('mb_field') && typeof qReady === 'function' && qReady() && !(dgS('field').e || {}).port) {
      fldPortAsk(function () { W.dlg = true; intFade(function () { W.dlg = false; intExit(); }); }); return; }
    W.dlg = true; intFade(function () { W.dlg = false; intExit(); }); return; }
  if (a === 'door') { W.dlg = true; intFade(function () { W.dlg = false; intGo('dh_' + k, { at: INT['dh_' + k].back }); dgPop(); }); return; }
  if (a === 'deep') { dgDeep(k); return; }
  if (a === 'vsoda' || a === 'vfood') { dgVendAct(a); return; }
  if (a === 'search') { var g = (k === 'gym' ? DGYM : DGS[k]).item; if (!gearOpen(g)) { if (typeof comment === 'function') comment(SAY.hint.nothing_here); else toast('Nothing here.'); return; } gearFind(g, (k === 'gym' ? DGYM : DGS[k]).spot); return; }
  if (/^d[1-5]$/.test(a) && DGS[k]) { if (typeof sayLocked === 'function') sayLocked(DGS[k].doors[+a.slice(1) - 1]); else toast(DGS[k].doors[+a.slice(1) - 1]); ev('world:dg:spot:' + a); } }
function dgTags(id, D) { if (D.c2) return c2Tags(id, D); if (D.lib) return libTags(id, D); if (D.art) return artTags(id, D); if (D.cafe) return cafTags(id, D); if (D.field) return fldTags(id, D); if (D.gym) return gymTags(id, D); var L = TAGS_IN[id] || {}, out = D.spots.filter(function (s) { return L[s.id]; }).map(function (s) { var r = s.r, x = (r[0] + r[2]) / 2, y = r[1] - 4, below = false;
    if (s.id === 'exit') { x = s.at[0] - 22; y = s.at[1] - 62; } else if (s.id === 'door') { y = r[1] + 2; } else if (s.id === 'deep' || s.id === 'vfood') { y = r[3] + 4; below = true; } else if (s.id === 'vsoda') { y = r[1] - 4; } /* soda tag above, food tag below: the two machines stand side by side */
    return { key: id + ':' + s.id, lab: L[s.id], x: x, y: y, below: below, ax: s.at[0], ay: s.at[1], R: 80, vm: s.id === 'vsoda' || s.id === 'vfood', obj: OBJ[s.id] ? s.r : null, act: { int: s.id, face: s.face, id: 'int:' + s.id } }; });
  var se = D.spots.find(function (s) { return s.id === 'search'; }), g = se && (D.dg === 'gym' ? DGYM : DGS[D.dg]).item;
  if (se && gearOpen(g) && Math.hypot(W.ryo.x - se.at[0], W.ryo.y - se.at[1]) < 110) out.push({ key: id + ':search', lab: 'Search', x: (se.r[0] + se.r[2]) / 2, y: se.r[1] - 4, below: false, ax: se.at[0], ay: se.at[1], R: 70, cls: ' srch', obj: se.r, act: { int: 'search', face: se.face, id: 'int:search' } });
  if (W.dgRelay) { var mb = W.dgRelay.el.dataset.mb, m = MINIS.find(function (q) { return q.id === mb; }); out.push({ key: id + ':relay', lab: 'Challenge', x: W.dgRelay.x, y: W.dgRelay.y - SPH * 1.22 - 2, below: false, ax: W.dgRelay.x, ay: W.dgRelay.y + 34, R: 110, cls: ' mb', fn: function () { ev('world:mini:near:' + mb + ':tag'); miniDialog(m); } }); }
  return out; }
/* Gouki's gym: a side door next to him */
function gymSide() { var g = W.gouki || { x: GYM.x, y: GYM.y - 42 }, C = [[110, 40], [-110, 40], [130, 70], [-130, 70]]; for (var i = 0; i < C.length; i++) { var x = g.x + C[i][0], y = g.y + C[i][1]; if (walkableAt(x, y)) return [x, y]; } return [g.x + 110, g.y + 60]; }
/* ---------- v4.18 GEAR (was v4.13): Ryo and Aoi each have a HEADWEAR and an ACCESSORY slot, plus a TRANSMOG slot that stays
 * locked until Chapter Two (looks only, no outfits in Chapter One). Headwear = a small battle bonus at the start of a fight;
 * accessory = a different small bonus. Chapter One plan: five pieces (two headwear, three accessories), one per relay
 * building and one in Gouki's gym. v4.18 adds only Mizuno's Lampglass Charm (Library Archive); the other four are defined
 * here as data and can't be found yet (soon: 1). Gear is worn and swapped in Menu > Gear; it is never upgraded in
 * Chapter One (card upgrades stay in the Training Room by the nurse). Each piece is one object: it can be worn by one of
 * the two at a time. ---------- */
var GEAR = { /* v6.5.24 Ch1 boss gear (Ernest t2422-t2433): every effect fires once per fight, only for the one wearing it */
  lampglass: { n: 'Lampglass Earring', slot: 'acc', img: 'gear_lampglass', ov: 'gear_lamp_ov', where: 'The Library', from: 'mb_lib', lamp: 8,
    fx: 'Each fight, one enemy card is read. When they play it, you gain +8 Spirit.', sh: 'read card played \u00b7 +8 Spirit', pop: '+8 Spirit on read card',
    lore: 'A drop of the quiet lamp\u2019s violet glass on a silver hook. Mizuno used to read the room by it. Now it reads the fight.' },
  phones: { n: 'Drumline Headphones', slot: 'head', img: 'gear_phones', ov: 'gear_phones_ov', where: 'Art & Music Wing', from: 'mb_art', a1: 2, fx: 'Your first attack in every fight: +2 damage.', sh: 'first attack +2', pop: '+2 ATK first hit' },
  hachimaki: { n: 'Bando\u2019s Black Cap', slot: 'head', img: 'gear_hachimaki', ov: 'gear_cap_ov', where: 'Sports Storehouse', from: 'mb_field', cap: 3,
    fx: 'After you dodge an attack, your next attack: +3 damage. Once a fight.', sh: 'after a dodge \u00b7 next attack +3', pop: '+3 ATK after a dodge', lore: 'Bando\u2019s cap. Still warm. Inside the band, a tally stitched in tiny marks, one for every lap.' },
  spork: { n: 'Spork Pin', slot: 'acc', img: 'gear_spork', where: 'Cafeteria', from: 'mb_cafe', spork: 2,
    fx: 'Your first hit after a special: +2 damage and heal 3 HP. Once a fight.', sh: 'hit after a special \u00b7 +2, heal 3', pop: '+2 ATK, +3 HP after special', lore: 'Kurata\u2019s server pin, a little steel spork. Second helpings, but for you.' },
  ofuda: { n: 'Spirit Ofuda', slot: 'acc', img: 'gear_ofuda', where: 'Dropped by Gouki', from: 'gouki', ofuda: 2,
    fx: 'The first time you crack a guard with Pierce, or land a counter, the tag burns them for 2. Once a fight.', sh: 'Pierce guard crack or counter \u00b7 burn 2', pop: '+2 burn on crack or counter',
    lore: 'A paper tag from Gouki\u2019s court. The ink still smells like smoke.' } };
var GSLOTS = [['head', 'Headwear'], ['acc', 'Accessory'], ['tm', 'Outfit']], GEAR_N = 5;
/* save-compatible: v4.13-v4.17 saves had a global hide per slot, the Librarian's Omamori ('glasses') from the same Archive
 * spot, and could hold pieces that are not in v4.18 yet: those are kept aside in g.later (given back when they return) */
function gearS() { var g = SAVE.gear = SAVE.gear && typeof SAVE.gear === 'object' ? SAVE.gear : {}; g.own = g.own || {}; g.eq = g.eq || {}; g.later = g.later || {}; delete g.eq['[object Object]']; if (g.hide) delete g.hide['[object Object]']; /* NG+ diag: saves written while the portrait-mood tagger had added a third entry to ['ryo', 'aoi'] carry this junk key */
  ['ryo', 'aoi'].forEach(function (c) { g.eq[c] = g.eq[c] || {}; });
  if (!g.v || g.v < 418) { var oh = g.hide || {}; if (g.own.glasses) { g.own.lampglass = 1; delete g.own.glasses; }
    Object.keys(g.own).forEach(function (id) { if (!GEAR[id] || GEAR[id].soon) { g.later[id] = g.own[id]; delete g.own[id]; } });
    ['ryo', 'aoi'].forEach(function (c) { ['head', 'acc'].forEach(function (s) { var id = g.eq[c][s]; if (id === 'glasses') id = 'lampglass'; g.eq[c][s] = id && g.own[id] && GEAR[id] && GEAR[id].slot === s ? id : null; }); });
    if (g.eq.ryo.acc && g.eq.ryo.acc === g.eq.aoi.acc) g.eq.aoi.acc = null;
    g.hide = { ryo: {}, aoi: {} }; ['head', 'acc'].forEach(function (s) { if (oh[s] === 1) g.hide.ryo[s] = g.hide.aoi[s] = 1; }); g.v = 418; }
  g.hide = g.hide || {}; ['ryo', 'aoi'].forEach(function (c) { g.hide[c] = g.hide[c] || {}; }); return g; }
function gearHas(id) { return !!gearS().own[id]; }
function gearHid(ch, s) { return true; } /* v6.5.85 acc-off (Ernest t4059u): accessories never show on the characters; no look toggle */ // old saves' g.hide flags are kept in the save but ignored // unset = the piece's own default (hid0)
function gearOpen(id) { return !!(id && GEAR[id] && !GEAR[id].soon && !gearHas(id) && !(gearS().miss || {})[id]); } // can still be found here (v6.5.24: not after a missed unlock)
/* v6.5.24 Ch1 boss gear unlocks (Ernest t2422-t2433). '' = it is there, 'later' = not yet (bond level short: the spot stays),
 * 'never' = missed for this run (the spot empties after one look). Bond: 90 / 240 / 470 / 792. */
var GEAR_MISS = {
  lampglass: { never: 'It\u2019s empty.', later: 'It\u2019s empty.' },
  phones: { never: 'It\u2019s empty.', later: 'It\u2019s empty.' },
  spork: { never: 'It\u2019s empty.', later: 'It\u2019s empty.' },
  hachimaki: { never: 'It\u2019s empty.', later: 'It\u2019s empty.' },
  ofuda: { never: 'It\u2019s empty.', later: 'It\u2019s empty.' } };
function gearLampEarned() { var g = gearS(); return g.lampOk === 1 || (g.lampOk == null && beaten('mb_lib')); } /* null + beaten = a pre-v6.5.24 save */
function gearLampHint() { return gearLampEarned() && !gearHas('phones'); } /* mention the earring only when it is actually there */
function artPhonesHint() { return !gearHas('lampglass') && !gearLampEarned(); } /* Riku drawer lines: earring not earned/owned */
function gearTempoOk() { var S = artS(), t = S.tp || {}; return Object.keys(ART_MUR).every(function (m) { return !!S.mur[m] && t[m] !== 0; }); }
function gearCapCheck() { /* late grant: beaten Bando, conditions met later */
  var g = gearS(); if (!g.capWait || gearHas('hachimaki') || gearGate('hachimaki')) return false;
  g.capWait = 0; g.own.hachimaki = 1; g.seen = g.seen || {}; g.seen.hachimaki = 0; gearSeenPersist(); save();
  ev('world:gear:cap:grant'); try { AU.play('place'); } catch (e0) {} try { if (typeof gfindShow === 'function') gfindShow('hachimaki', SAVE.act || 'ryo', 'late'); } catch (e1) {}
  return true; }
function gearCapOnWin(then) {
  if (gearHas('hachimaki')) { if (then) then(); return; }
  var gt = gearGate('hachimaki');
  if (!gt) {
    ev('world:gear:cap:drop');
    scene(null, [['', '<p class="dim">Bando\u2019s lucky cap slipped off.</p>']], function () { W.gfindThen = then; gearFind('hachimaki', 'Bando'); if (!document.querySelector('#gfind.on') && then) then(); });
    return;
  }
  if (gt === 'later') { gearS().capWait = 1; save(); ev('world:gear:cap:wait'); }
  if (then) then();
}
function gearGate(id) {
  var B = STORY && STORY.bond ? STORY.bond(SAVE) : { path: null, picks: {} }, lv = STORY && STORY.bondLv ? STORY.bondLv(SAVE) : 1, pk = B.picks || {};
  if (id === 'lampglass') return gearHas('phones') ? 'never' : !beaten('mb_lib') ? 'later' : gearLampEarned() ? '' : 'never'; /* one or the other: Mai first + headphones = no earring */
  if (id === 'phones') return gearHas('lampglass') || gearLampEarned() ? 'never' : gearTempoOk() ? '' : 'never';
  if (id === 'spork') return !B.path ? 'later' : B.path !== 'strategic' || (pk.mini_mb_cafe && pk.mini_mb_cafe !== 'strategic') ? 'never' : !pk.mini_mb_cafe || lv < 3 ? 'later' : '';
  if (id === 'hachimaki') return !B.path ? 'later' : B.path !== 'balanced' ? 'never' : lv < 3 ? 'later' : '';
  if (id === 'ofuda') return !B.path ? 'later' : B.path !== 'fierce' || (pk.dg_gouki && pk.dg_gouki !== 'fierce') ? 'never' : lv < 4 ? 'later' /* GKBOND: no gym-doors question any more */ : '';
  return '';
}
function gearTry(id, spot) { var gt = gearGate(id); if (!gt) { ev('world:gear:gate:ok:' + id); gearFind(id, spot); return; }
  var L = GEAR_MISS[id] || {}, line = (gt === 'later' ? L.later : L.never) || 'Nothing else here.';
  if (gt === 'never') { var g = gearS(); g.miss = g.miss || {}; g.miss[id] = 1; save(); }
  W.tagSig = ''; ev('world:gear:miss:' + id + ':' + gt);
  if (typeof comment === 'function') comment([['ryo', line]]); else toast(line); }

function gearEq(slot, ch) { var g = gearS(), id = g.eq[ch || SAVE.act][slot]; return id && GEAR[id] && g.own[id] ? id : null; }
function gearFx(k, ch) { var t = 0; ['head', 'acc'].forEach(function (s) { var id = gearEq(s, ch); if (id && GEAR[id][k]) t += GEAR[id][k]; }); return t; }
function gearOn(ch) { return ['head', 'acc'].map(function (s) { return gearEq(s, ch); }).filter(Boolean); }
function gearImg(id, cls) { var G = GEAR[id]; if (!(G && G.img && IMG[G.img])) return ''; var im = '<img class="' + (cls || 'gic') + '" alt="" src="' + IMG[G.img] + '">'; return G.slot === 'acc' ? '<span class="ashine">' + im + '</span>' : im; } /* v4.34: accessories sparkle */
/* v6.5.24 pickup reveal + paper-doll Equipment + unseen pings */
function gearSeenPersist() {
  var g = gearS();
  g.seen = g.seen && typeof g.seen === 'object' ? g.seen : {};
  try { SAVE.gseen = JSON.parse(JSON.stringify(g.seen)); } catch (e) { SAVE.gseen = g.seen; }
  return g;
}
function gearSeenRestore() {
  var g = gearS();
  g.seen = g.seen && typeof g.seen === 'object' ? g.seen : {};
  var bak = SAVE.gseen;
  if (bak && typeof bak === 'object') {
    Object.keys(bak).forEach(function (id) {
      if (g.seen[id] == null && bak[id] != null) g.seen[id] = bak[id];
    });
  }
  return gearSeenPersist();
}
function gearViewSlot(slot) {
  var g = gearSeenInit();
  W.phEq = W.phEq || {};
  W.phEq.flashNew = W.phEq.flashNew || {};
  Object.keys(GEAR).forEach(function (id) {
    if (slot && GEAR[id] && GEAR[id].slot === slot) delete W.phEq.flashNew[id];
  });
  Object.keys(GEAR).forEach(function (id) {
    if (!g.own[id] || !GEAR[id] || (slot && GEAR[id].slot !== slot)) return;
    if (!g.seen[id]) W.phEq.flashNew[id] = 1;
    g.seen[id] = 1;
  });
  gearSeenPersist();
  save();
  ev('world:gear:view:' + (slot || 'all'));
}
function gearPop(G) {
  if (!G) return '';
  if (G.pop) return G.pop; /* v6.5.24 */
  if (G.a1) return '+' + G.a1 + ' ATK first hit';
  if (G.sp0) return '+' + G.sp0 + ' Spirit';
  if (G.rv) return 'Read +' + G.rv;
  if (G.hw) return '+' + Math.round(G.hw * 100) + '% HP per win';
  return G.sh || G.fx || '';
}
function gearIco(id, cls) {
  var html = gearImg(id, cls);
  if (html) return html;
  return '<span class="gf-ph ' + (cls || '') + '" aria-hidden="true">\u2726</span>';
}
function gearSrc(id) {
  var G = GEAR[id];
  return (G && G.img && IMG[G.img]) ? IMG[G.img] : '';
}
function gfindEl() {
  var o = document.getElementById('gfind');
  if (!o) {
    o = document.createElement('div');
    o.id = 'gfind';
    o.setAttribute('role', 'dialog');
    o.setAttribute('aria-label', 'Found gear');
    (document.getElementById('world') || document.body).appendChild(o);
  }
  return o;
}
function gfindClose(after) {
  var o = document.getElementById('gfind');
  W.gfind = null;
  try { if (!document.querySelector('#wdlg.on,#wpause.on,#wlvc.on')) W.dlg = false; } catch (e0) {}
  if (o) { o.className = ''; o.innerHTML = ''; }
  ev('world:gfind:close');
  var fn = after || W.gfindThen; W.gfindThen = null;
  if (fn) try { fn(); } catch (e1) {}
}
function gfindShow(id, who, spot) {
  var G = GEAR[id]; if (!G) return;
  who = who || SAVE.act || 'ryo';
  var filled = !!gearEq(G.slot, who);
  var cur = gearEq(G.slot, who);
  W.gfind = { id: id, who: who, slot: G.slot, filled: filled };
  W.dlg = true; W.path = [];
  try { stickEnd(); } catch (e0) {}
  var o = gfindEl();
  var tag = G.slot === 'head' ? 'HEADWEAR' : 'ACCESSORY';
  var h = '<div class="gf-dim"></div><div class="gf-pool"></div>';
  h += '<div class="gf-icon" id="gfIcon">' + gearIco(id, '') + '</div>';
  if (!filled) {
    h += '<div class="gf-stack"><div class="gf-copy"><span class="gf-tag">' + tag + '</span><b class="gf-name">' + phEsc(G.n) + '</b><span class="gf-fx">' + phEsc(G.fx) + '</span></div>';
    h += '<div class="gf-acts"><button type="button" class="gf-hot" data-a="equip">Equip</button><button type="button" class="gf-sub" data-a="stash">Stash</button></div></div>';
  } else {
    var C = GEAR[cur];
    h += '<div class="gf-stack"><div class="gf-copy"><span class="gf-tag">' + tag + '</span><b class="gf-name">' + phEsc(G.n) + '</b></div>';
    h += '<div class="gf-cmp"><div class="gf-col cur"><span class="lab">CURRENT</span>' + gearIco(cur, '') + '<b>' + phEsc(C.n) + '</b><small>\u25bc ' + phEsc(C.sh || C.fx) + '</small></div>';
    h += '<div class="gf-arrow">\u21c4</div>';
    h += '<div class="gf-col neu"><span class="lab">NEW</span>' + gearIco(id, '') + '<b>' + phEsc(G.n) + '</b><small>\u25b2 ' + phEsc(G.sh || G.fx) + '</small></div></div>';
    h += '<div class="gf-acts"><button type="button" class="gf-hot" data-a="swap">Swap</button><button type="button" class="gf-sub" data-a="keep">Keep current</button><span class="gf-hint">New piece goes to your bag</span></div></div>';
  }
  h += '<div class="gf-bagline">Added to bag</div>';
  o.innerHTML = h;
  o.className = 'on';
  ev('world:gfind:show:' + id + ':' + who + ':' + (filled ? 'swap' : 'empty'));
  o.querySelectorAll('button').forEach(function (b) {
    b.onclick = function (e) {
      if (e && e.stopPropagation) e.stopPropagation();
      if (W.gfind && W.gfind.lock) return;
      var a = b.getAttribute('data-a');
      if (a === 'equip' || a === 'swap') gfindWear();
      else if (a === 'stash' || a === 'keep') gfindStash();
    };
  });
}
function gfindTarget(who) {
  var s = who === 'aoi' ? W.aoi : W.ryo;
  var el = s && s.el;
  if (!el) return { x: window.innerWidth * 0.3, y: window.innerHeight * 0.55 };
  var r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height * 0.28 };
}
function gfindWear() {
  var st = W.gfind, G, who, icon, from, to, dur, t0;
  if (!st || st.lock) return;
  G = GEAR[st.id]; who = st.who;
  st.lock = 1;
  ev('world:gfind:wear:' + st.id + ':' + who);
  var o = document.getElementById('gfind'), ic = document.getElementById('gfIcon');
  if (o) o.classList.add('fly');
  icon = ic || (o && o.querySelector('.gf-icon'));
  from = icon ? icon.getBoundingClientRect() : { left: window.innerWidth / 2 - 40, top: window.innerHeight * 0.4, width: 80, height: 80 };
  to = gfindTarget(who);
  var x0 = from.left + from.width / 2, y0 = from.top + from.height / 2;
  dur = 420;
  t0 = performance.now();
  if (icon) {
    icon.style.left = x0 + 'px';
    icon.style.top = y0 + 'px';
    icon.style.width = from.width + 'px';
    icon.style.height = from.height + 'px';
    icon.style.margin = '0';
    icon.style.transform = 'translate(-50%,-50%)';
    icon.style.animation = 'none';
  }
  function tick(now) {
    var t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 2.6);
    var x = x0 + (to.x - x0) * e, y = y0 + (to.y - y0) * e;
    var sc = 1 - 0.62 * e;
    if (icon) {
      icon.style.left = x + 'px';
      icon.style.top = y + 'px';
      icon.style.transform = 'translate(-50%,-50%) scale(' + sc + ')';
    }
    if (t < 1) requestAnimationFrame(tick);
    else gfindLand(st, to);
  }
  requestAnimationFrame(tick);
}
function gfindLand(st, at) {
  var G = GEAR[st.id]; /* v6.5.24: the landing ring and stat pop are gone */
  /* gearSet plays equip_swish once, at landing, and paints the sprite */
  gearSet(st.slot, st.id, st.who);
  ev('world:gfind:land:' + st.id + ':' + st.who);
  var to = (root.FFF_NATIVE_TO || setTimeout);
  to(function () { gfindClose(); }, 300);
}
function gfindStash() {
  var st = W.gfind, o, to;
  if (!st || st.lock) return;
  st.lock = 1;
  ev('world:gfind:stash:' + st.id + ':' + st.who);
  o = document.getElementById('gfind');
  if (o) o.classList.add('bag');
  try { AU.play('place', { gain: 0.7 }); } catch (e0) {}
  /* remains NEW (seen = 0); pings land on the Equipment menu + slot */
  gearSeenPersist();
  save();
  to = (root.FFF_NATIVE_TO || setTimeout);
  to(function () { gfindClose(); }, 700);
}
function gearFind(id, spot) {
  var G = GEAR[id], g = gearS(), who, first, dl;
  if (!G || G.soon) return;
  first = !g.own[id];
  g.own[id] = 1;
  g.seen = g.seen || {};
  if (first) g.seen[id] = 0;
  who = SAVE.act || 'ryo';
  if (!g.eq[who]) g.eq[who] = {};
  /* v6.5.24: never auto-equip; picker chooses Equip/Stash or Swap/Keep */
  gearSeenPersist();
  save();
  ev('world:gear:find:' + id);
  W.tagSig = '';
  if (!first) { try { toast(G.n + ' is already in the bag.'); } catch (e1) {} return; }
  try { AU.play('place'); } catch (e2) {}
  dl = function () { gfindShow(id, who, spot); };
  if (!actPlay('pick', null, dl)) dl();
}

function gearSet(slot, id, ch) { var g = gearS(); ch = ch || SAVE.act; if (slot !== 'head' && slot !== 'acc') return false; if (id && (!GEAR[id] || GEAR[id].slot !== slot || !g.own[id])) return false;
  if (!g.eq[ch]) g.eq[ch] = {}; var prev = g.eq[ch][slot] || null; var o = other(ch); if (!g.eq[o]) g.eq[o] = {}; var moved = id && g.eq[o][slot] === id; if (moved) g.eq[o][slot] = null; g.eq[ch][slot] = id || null; save(); gearPaint(); if (id && prev !== id) { AU.play('equip_swish', { gain: 0.9 }); ev('world:equip:snd:' + ch + ':' + slot + ':' + id); } ev('world:gear:eq:' + ch + ':' + slot + ':' + (id || 'none') + (moved ? ':from:' + o : '')); return moved ? o : true; }
function gearHide(slot, on, ch) { /* v6.5.85 acc-off (Ernest t4059u): accessories never show on the characters; no look toggle */ }
function gearVis(ch) { return []; } /* v6.5.85 acc-off (Ernest t4059u): accessories never show on the characters; no look toggle */ 
function gearPaint() { [['ryo', W.ryo], ['aoi', W.aoi]].forEach(function (p) { var s = p[1]; if (!s || !s.el) return; var ch = s.el.dataset.who === 'aoi' ? 'aoi' : s.el.dataset.who === 'ryo' ? 'ryo' : p[0], want = gearVis(ch).join(',');
  if (s.el.dataset.gear === want) return; s.el.dataset.gear = want; s.el.querySelectorAll('.wgear').forEach(function (e) { e.remove(); });
  var vis = gearVis(ch); s.el._gov = []; s.el.querySelectorAll('.wgov').forEach(function (e) { e.remove(); });
  vis.forEach(function (id) { if (id === 'hachimaki') return; if (GOV_IDS[id]) { var o = document.createElement('b'); o.className = 'wgov g-' + id; s.el.appendChild(o); s.el._gov.push({ id: id, e: o, k: '' }); return; }
    var e = document.createElement('b'); e.className = 'wgear g-' + id; var ovk = GEAR[id].ov && IMG[GEAR[id].ov] ? GEAR[id].ov : GEAR[id].img; e.style.backgroundImage = 'url(' + IMG[ovk] + ')'; s.el.appendChild(e); });
  if (!s.el._gov.length) s.el._gov = null; else gearOvSync(s.el, s.sheet, s.el.style.backgroundSize, s.el.style.backgroundPosition, s.fr, s.dir);
  if (/^(ryo|aoi)_(walk|jog|rdy)$/.test(s.sheet || '')) { var shk = s.sheet; if (s._shk !== shk && IMG[shk]) { s._shk = shk; s.el.style.backgroundImage = 'url(' + IMG[shk] + ')'; } } }); }
var GOV_IDS = { phones: 1, lampglass: 1, spork: 1, ofuda: 1 }; /* v6.5.24 (Ernest): drawn on the walking sprite, frame by frame; the Black Cap is its own sheet */
function gearPt(ch) { return ''; /* v6.5.24 (Ernest): no gear badges anywhere; gear shows on the map sprite only */ var v = gearVis(ch); return v.length ? '<span class="ptgear">' + v.map(function (id) { return '<i class="pg-' + id + '" title="' + GEAR[id].n + '">' + gearImg(id) + '</i>'; }).join('') + '</span>' : ''; }
/* the per-fight bonuses of the fighter you play, folded into the fight's starting state (engine: pst.buff / spirit / read) */
function gearPst(pst, who) { var ch = who || SAVE.act, a1 = gearFx('a1', ch), lamp = gearFx('lamp', ch), spk = gearFx('spork', ch), cap = gearFx('cap', ch), ofu = gearFx('ofuda', ch); /* v6.5.24: wearer-only, once per fight */
  if (a1) pst.buff = (pst.buff | 0) + a1; if (lamp) { pst.read = 1; pst.lamp = lamp; } if (spk) pst.gspork = spk; if (cap) pst.gbcap = cap; if (ofu) pst.gofuda = ofu; return pst; }
/* sun3-dread-lib: the shared per-pick fight payoff (BOND_CHOICES_PLAN s2). The payoff follows the PICK, not the grade. A pick on a BOND_FIGHT id stamps SAVE.bst = { id, pk }; the next fight built for that id folds it in with bondPst(pst, id) (one-shot, deleted when consumed).
 * Fierce: first attack +2 (pst.buff, stacks with the Headphones). Strategic: one free redraw (pst.freeDisc, never doubled by Orange soda). Compassionate: +5 Spirit (pst.spPlus, additive, capped). BOND_FIGHT is empty here: the Mizuno pick has no fight (its payoff is the lead routing). */
var BOND_PAY = { fierce: { buff: 2 }, strategic: { freeDisc: 1 }, balanced: { spPlus: 5 } }, BOND_FIGHT = {};
function bondStamp(id, pk) { if (!BOND_FIGHT[id] || !BOND_PAY[pk]) return false; SAVE.bst = { id: id, pk: pk }; ev('world:bond:pay:stamp:' + id + ':' + pk); return true; }
function bondPst(pst, id) { var b = SAVE.bst; if (!pst || !b || b.id !== id || !BOND_PAY[b.pk]) return pst; var P = BOND_PAY[b.pk]; delete SAVE.bst;
  if (P.buff) pst.buff = (pst.buff | 0) + P.buff; if (P.freeDisc) pst.freeDisc = Math.max(pst.freeDisc | 0, P.freeDisc); if (P.spPlus) pst.spPlus = (pst.spPlus | 0) + P.spPlus; ev('world:bond:pay:use:' + id + ':' + b.pk); return pst; }
/* v4.18 Gear tab (menu): one character at a time (Ryo / Aoi switch at the top), the three slots with what is worn, its bonus
 * and Hide / Show, then the pieces you own for the picked slot. Every control is a plain button (touch, mouse, keys, pad). */
/* v4.21: keys / controller keep their place in the Player tab (the fighter you came back from, the page you opened) instead of jumping to the tab bar */
function pRefocus(sel) { var n = document.querySelector('#wpause ' + sel); if (n && root.INPUT && root.INPUT.refocus) root.INPUT.refocus(n); }
/* v4.31 Player tab: long bars (Ryo, Aoi, Bond, Items). A fighter bar opens their page: big photo, Gear and Deck (the Deck is
 * also one tap from the photo). The Lead is switched with the HUD button next to the menu button. */
function playerPane() { var ch = W.pch === 'ryo' || W.pch === 'aoi' ? W.pch : null, pv = !ch && (W.pv === 'items' || W.pv === 'bond') ? W.pv : null, sub = W.psub === 'gear' ? 'gear' : 'deck';
  var h = '<div class="ppl" data-ch="' + (ch || '') + '" data-s="' + (ch ? sub : pv || 'pick') + '">';
  if (pv) { h += '<div class="pplh"><button class="pback" data-a="pback" aria-label="Back to Player">\u2039 Player</button><b>' + (pv === 'bond' ? '<svg class="hxmark" viewBox="0 0 24 16" width="1.15em" height="0.8em" aria-hidden="true" focusable="false"><path d="M7 14.2c-2.4-1.2-3.2-3.4-2.4-5.4.7-1.8 2.2-2.4 2.4-4.6.2 2.2 1.7 2.8 2.4 4.6.8 2 .1 4.2-2.4 5.4z" fill="currentColor"/><path d="M15 1.8l1.2 9.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M13.1 12.5h5.8" stroke="#f3d48a" stroke-width="1.6" stroke-linecap="round"/></svg> Bond' : '\ud83c\udf92 Items') + '</b></div>';
    if (pv === 'bond') { h += bondPane(); ev('world:bond:pane'); } else h += itemsPane(); return h + '</div>'; }
  if (!ch) { ev('world:menu:player:pick');
    h += '<p class="pnote plv">Ryo and Aoi share one <b>Party Lv ' + playerLv() + '</b> and one health pool, HP ' + SAVE.hp + '/' + MAXHP + '.</p><div class="pbars">' + ['ryo', 'aoi'].map(function (k) { var C = k === SAVE.act ? SAVE : (SAVE.chars[k] || {}), n = (C.deck || []).length, gv = gearVis(k).length + ['head', 'acc'].filter(function (s) { return gearEq(s, k) && gearHid(k, s); }).length;
      return '<button class="pbar pchar ' + k + (k === SAVE.act ? ' act' : '') + '" data-a="pch" data-ch="' + k + '" data-k="' + k + '"><i class="pface" style="' + faceCss(k, 92) + '"></i><span class="pbx"><b>' + CNAME[k] + ' ' + SURNAME[k] + '</b><small>' + (k === SAVE.act ? '\u2713 Lead (playing)' : 'Partner (follows you)') + ' \u00b7 ' + (n ? n + ' cards' : 'starter deck') + (gv ? ' \u00b7 ' + gv + ' gear' : '') + '</small></span><em>\u203a</em></button>'; }).join('');
    h += bondBar() + itemsBar() + '</div>';
    return h + '</div>'; }
  var C = ch === SAVE.act ? SAVE : (SAVE.chars[ch] || {}), n = (C.deck || []).length, lead = ch === SAVE.act;
  h += '<div class="pplh"><button class="pback" data-a="pback" aria-label="Back to Player">\u2039 Player</button><b>' + CNAME[ch] + ' ' + SURNAME[ch] + '</b><small>' + (lead ? 'Lead' : 'Partner') + ' \u00b7 Party Lv ' + playerLv() + ' \u00b7 HP ' + SAVE.hp + '/' + MAXHP + '</small></div>' +
    '<div class="phero ' + ch + '"><i class="pbig" style="background-image:url(' + ((typeof ptPaintUrl === 'function' && ptPaintUrl(ch, 'neutral')) || IMG[ch === 'ryo' ? 'ryo_plain' : 'aoi_blade']) + ')"></i><div class="phi"><b>' + CNAME[ch] + '</b><small>' + (lead ? '\u2713 Lead: you are playing ' + CNAME[ch] + '.' : 'Partner: follows you and tags in.') + '</small>' +
    '<button class="pdeckb" data-a="deck" data-ch="' + ch + '"><i>\ud83c\udccf</i><span><b>Deck</b><small>' + (n ? n + ' cards' : 'starter deck') + ' \u00b7 owned cards</small></span></button>' + gearPt(ch) + '</div></div>' +
    '<div class="psub two">' + [['gear', '\ud83d\udee1\ufe0f', 'Gear'], ['deck', '\ud83c\udccf', 'Deck']].map(function (t) { return '<button data-a="psub" data-s="' + t[0] + '"' + (t[0] === sub ? ' class="on" aria-current="page"' : '') + '><i>' + t[1] + '</i>' + t[2] + '</button>'; }).join('') + '</div>';
  ev('world:menu:player:' + ch + ':' + sub);
  if (sub === 'deck') { ev('world:menu:cards'); h += '<div class="pdeck" data-ch="' + ch + '"><h4>Current deck <small>' + n + '</small></h4><div class="pdg" data-w="deck"></div><h4>Owned, not in the deck <small class="pdsn"></small></h4><div class="pdg" data-w="spare"></div><p class="pnote">Tap a card for the full view. Deck changes and upgrades happen at the <b>Training Room</b> table (the Training door in the nurse\u2019s hallway).</p></div>'; }
  else { W.gch = ch; h += gearPane(true); ev('world:gear:pane:' + ch + ':' + (W.gsl || 'acc')); }
  return h + '</div>'; }
/* the Deck page: the current deck and the spare owned cards as small pictures (identical copies grouped xN) */
function deckFill(o, ch) { if (!STORY || !UI.ST.cardEl) return; var T = ch === SAVE.act ? SAVE : viewOf(ch), sp = T.cards.filter(function (r) { return T.deck.indexOf(r.k) < 0; }).map(function (r) { return r.k; });
  [['deck', T.deck], ['spare', sp]].forEach(function (w) { var box = o.querySelector('.pdg[data-w="' + w[0] + '"]'); if (!box) return; var gs = STORY.groups(T, w[1]);
    if (!gs.length) box.innerHTML = '<p class="dim">' + (w[0] === 'deck' ? 'No cards.' : 'Every card you own is in the deck.') + '</p>';
    gs.forEach(function (g) { var b = document.createElement('button'); b.className = 'pdc'; b.dataset.a = 'deck'; b.dataset.ch = ch; b.dataset.tab = w[0] === 'deck' ? 'deck' : 'own'; b.dataset.id = g.r.id; b.appendChild(UI.ST.cardEl(g.c, 'hand')); var lb = STORY.upLabel(g.r), cp = document.createElement('span'); cp.innerHTML = '\u00d7' + g.keys.length + (lb ? ' <em>' + lb + '</em>' : ''); b.appendChild(cp); box.appendChild(b); }); });
  var sn = o.querySelector('.pdsn'); if (sn) sn.textContent = sp.length; ev('world:menu:deck:fill:' + ch + ':' + T.deck.length + ':' + sp.length); }
var BICON = { fierce: '\ud83d\udd25', strategic: '\ud83c\udf0a', balanced: '\u262f\ufe0f' };
function bondBar() { if (!STORY || !STORY.bond) return ''; var B = STORY.bond(SAVE), BD = STORY.BOND, p = B.path, X = STORY.bondBar(SAVE), C = root.ENGINE.cards();
  var inner = !p ? '<b>Bond</b><small>No path yet: chosen in the courtyard, right after the first fights.</small><small>Party Lv ' + X.lv + '</small>' :
    '<b>Bond</b><small class="bpth">' + BD.N[p] + ' path \u00b7 Party Lv ' + X.lv + '</small><span class="bxp ' + p + '" role="progressbar" aria-label="Party bond XP" aria-valuemin="0" aria-valuemax="' + X.need + '" aria-valuenow="' + X.at + '"><i style="width:' + Math.round(X.frac * 100) + '%"></i><em>' + X.at + ' / ' + X.need + ' XP</em></span><small>Ryo: ' + (C[BD.SIG[p]] || { n: BD.SIG[p] }).n + ' \u00b7 Aoi: ' + (C[BD.ASIG[p]] || { n: BD.ASIG[p] }).n + ' \u00b7 ' + STORY.bondDmg(X.lv) + ' dmg</small>';
  return '<button class="pbar pbondb ' + (p || 'none') + '" data-a="pv" data-v="bond" data-k="bond"><i class="pbico">' + (p ? BICON[p] : '<svg class="hxmark" viewBox="0 0 24 16" width="1.15em" height="0.8em" aria-hidden="true" focusable="false"><path d="M7 14.2c-2.4-1.2-3.2-3.4-2.4-5.4.7-1.8 2.2-2.4 2.4-4.6.2 2.2 1.7 2.8 2.4 4.6.8 2 .1 4.2-2.4 5.4z" fill="currentColor"/><path d="M15 1.8l1.2 9.4" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M13.1 12.5h5.8" stroke="#f3d48a" stroke-width="1.6" stroke-linecap="round"/></svg>') + '</i><span class="pbx pbc">' + inner + '</span><em>\u203a</em></button>'; }
function itemsBar() { var ns = Object.keys(SAVE.soda || {}).reduce(function (a, k) { return a + (SAVE.soda[k] | 0); }, 0);
  return '<button class="pbar pitems" data-a="pv" data-v="items" data-k="items"><i class="pbico">\ud83c\udf92</i><span class="pbx"><b>Items</b><small>' + yenTxt(SAVE.items) + ' \u00b7 ' + essTxt(SAVE.ess) + ' ' + essName() + ' \u00b7 \ud83e\udd64 ' + ns + ' soda' + (ns === 1 ? '' : 's') + ' \u00b7 \u271a ' + SAVE.heal.length + '/' + hSlots() + ' health</small></span><em>\u203a</em></button>'; }
/* v4.31 Items (the old Bag): sodas, health items (bandages, candy, potions), yen and Essence; used right here */
function hSlots() { return HSLOTS0 + Math.min(BAGUP.length, (typeof SAVE !== 'undefined' && SAVE && SAVE.bagUp) | 0); } /* v4.39 (Ernest): the bag upgrade, bought with Essence on the Bag page */
function bagBuy() { var n = SAVE.bagUp | 0, c = BAGUP[n]; if (c == null) return; if ((SAVE.ess | 0) < c) { toast('Needs ' + c + ' ' + essName() + '.'); return; } SAVE.ess -= c; SAVE.bagUp = n + 1; save(); ev('world:bag:up:' + hSlots() + ':' + SAVE.ess); toast('Bigger bag: ' + hSlots() + ' health slots.'); hud(); }
function itemsPane() { var sl = Object.keys(SODAS).filter(function (k) { return (SAVE.soda[k] | 0) > 0; });
  return '<div class="pbag"><h4>\ud83e\udd64 Sodas</h4>' + (sl.length ? '<ul class="psd">' + sl.map(function (k) { return '<li>' + SODAS[k] + ' <b>\u00d7' + SAVE.soda[k] + '</b><button class="use" data-a="drink" data-k="' + k + '"' + (SAVE.sodaOn ? ' disabled' : '') + '>Drink</button></li>'; }).join('') + '</ul>' : '<p class="dim">No sodas. Buy one at a vending machine.</p>') +
    (sl.length ? '<p class="dim">A soda restores +5 Spirit on the map. \u00a53. No next-fight buff.</p>' : '') +
    '<h4>\u271a Health items <small>' + SAVE.heal.length + '/' + hSlots() + '</small></h4>' + (BAGUP[SAVE.bagUp | 0] != null ? '<p class="pbup"><button class="use" data-a="bagup"' + ((SAVE.ess | 0) < BAGUP[SAVE.bagUp | 0] ? ' disabled' : '') + '>Bigger bag (+1 slot) \u00b7 ' + BAGUP[SAVE.bagUp | 0] + ' ' + essName() + '</button></p>' : '<p class="dim">Bag fully upgraded.</p>') + (SAVE.heal.length ? '<ul class="phl">' + SAVE.heal.map(function (k, i) { return '<li>' + HITEM[k].ic + ' ' + HITEM[k].n + ' <small>+' + Math.round(HITEM[k].pct * 100) + '% HP</small><button class="use" data-a="heal" data-i="' + i + '"' + (SAVE.hp >= MAXHP ? ' disabled' : '') + '>Use</button></li>'; }).join('') + '</ul>' : '<p class="dim">None yet. Beaten bullies sometimes drop candy bars and bandages; potions are sold in the Training Room.</p>') +
    '<h4>\ud83d\udcb4 Yen and ' + essName() + '</h4><ul class="pcur"><li><b class="yen">' + yenTxt(SAVE.items) + '</b> yen <small>food, drinks and potions; the nurse bandages for +12 HP, free, every 90 seconds</small></li><li><b class="ess">' + essTxt(SAVE.ess) + '</b> ' + essName() + ' <small>enhancement on the training mat. Fights release it. Cards stay.</small></li></ul>' + (typeof c2ItemsX === 'function' ? c2ItemsX() : '') /* v5.3 Skill Books + the herb pouch */ + '<p class="dim">Headwear and accessories: Player \u203a a fighter \u203a Gear.</p></div>'; }
function gearPane(inPl) { var g = gearS(), ch = W.gch === 'aoi' || W.gch === 'ryo' ? W.gch : SAVE.act, sel = W.gsl === 'head' || W.gsl === 'acc' || W.gsl === 'tm' ? W.gsl : 'acc', own = Object.keys(GEAR).filter(function (id) { return g.own[id]; });
  var h = '<div class="pgear" data-ch="' + ch + '">' + (inPl ? '' : '<div class="gwho" role="tablist">' + ['ryo', 'aoi'].map(function (k) { return '<button class="gch' + (k === ch ? ' on' : '') + '" data-a="gch" data-ch="' + k + '" aria-selected="' + (k === ch) + '"><i style="background-image:url(' + IMG[k === 'ryo' ? 'ryo_plain' : 'aoi_blade'] + ')"></i><b>' + CNAME[k] + '</b><small>' + (k === SAVE.act ? 'playing' : 'partner') + '</small></button>'; }).join('') + '</div>') + '<div class="gslots">';
  GSLOTS.forEach(function (sl) { var s = sl[0], cur = s === 'tm' ? null : gearEq(s, ch), G = cur && GEAR[cur];
    h += '<div class="gslot' + (s === sel ? ' on' : '') + (s === 'tm' ? ' lock' : '') + '" data-s="' + s + '"><button class="gpick" data-a="gsl" data-s="' + s + '"' + (s === 'tm' ? ' aria-disabled="true"' : '') + '><span class="gico">' + (G ? gearImg(cur) : s === 'tm' ? '\ud83d\udd12' : '') + '</span><span class="gtx"><em>' + sl[1] + '</em>' +
      (s === 'tm' ? '<b>Locked</b><small>Outfits open in Chapter Two. Looks only, no bonus.</small>' : G ? '<b>' + G.n + '</b><small>' + G.sh + '</small>' : '<b class="dim">Empty</b><small>' + (s === 'head' ? 'Headwear: a bonus at the start of each fight' : 'Accessory: a bonus that works all fight') + '</small>') + '</span></button>' +
      /* v6.5.85 acc-off: Show/Hide look button removed */ ''+ '</div>'; });
  h += '</div>';
  if (sel === 'tm') h += '<div class="glist"><p class="dim">\ud83d\udd12 Outfits open in Chapter Two. An outfit changes how ' + CNAME[ch] + ' looks without touching the bonuses; no outfits exist in Chapter One.</p></div>';
  else { var mine = Object.keys(GEAR).filter(function (id) { return GEAR[id].slot === sel && g.own[id]; }), cur = gearEq(sel, ch);
    h += '<div class="glist"><h4>' + (sel === 'head' ? 'Headwear' : 'Accessories') + ' <small>' + mine.length + ' owned</small></h4>' + (mine.length ? mine.map(function (id) { var G = GEAR[id], on = cur === id, oth = gearEq(sel, other(ch)) === id;
      /* v4.43 #13 (Ernest): one compact row per piece: small icon, a one-line short effect, Equip/Unequip + Details on the same row */
      return '<div class="gitem grow' + (on ? ' worn' : '') + '" data-g="' + id + '">' + (gearImg(id) || '<i class="gnoimg">' + (sel === 'head' ? '\ud83c\udf80' : '\u2728') + '</i>') + '<div class="gl1"><b>' + G.n + '</b><span>' + G.sh + (oth ? ' <em class="warn">\u00b7 on ' + CNAME[other(ch)] + '</em>' : '') + '</span></div><button class="' + (on ? '' : 'hot') + '" data-a="geq" data-s="' + sel + '" data-g="' + (on ? '' : id) + '">' + (on ? 'Unequip' : 'Equip') + '</button><button class="gdbt" data-a="gdet" data-g="' + id + '">Details</button></div>'; }).join('')
      : '<p class="dim">' + (sel === 'head' ? 'No headwear yet. Two pieces are out there in Chapter One.' : mzUi('No accessories yet. Beat Mizuno in the library and search his back room.', 'No accessories yet. Save the students in the library and search the back room.')) + '</p>') + '</div>'; }
  return h + '<p class="dim gnote">Found ' + own.filter(function (id) { return !GEAR[id].ch2; }).length + '/' + GEAR_N + ' this chapter. One relay building hides each piece, and Gouki\u2019s gym one more. Gear is never upgraded in Chapter One. It works for whoever is playing; the partner keeps theirs on.</p></div>'; }
/* v4.43 #13: Details = a full-screen item view (like the card-drop screen): big picture, full lore, the effect, who wears it */
function gearDet(id) { var G = GEAR[id]; if (!G) return; var o = document.getElementById('gdet'); if (o) o.remove(); var w = ['ryo', 'aoi'].filter(function (k) { return gearEq(G.slot, k) === id; });
  o = document.createElement('div'); o.id = 'gdet'; o.className = 'on'; o.setAttribute('role', 'dialog');
  o.innerHTML = '<div class="gdin"><small class="gdk">' + (G.slot === 'head' ? 'Headwear' : 'Accessory') + '</small><div class="gdpic">' + (gearImg(id, 'gdimg') || '<i class="gnoimg">' + (G.slot === 'head' ? '\ud83c\udf80' : '\u2728') + '</i>') + '</div><h3>' + G.n + '</h3>' +
    '<p class="gdfx"><b>Effect</b>' + G.fx + '</p>' + (G.lore ? '<p class="gdlore">' + G.lore + '</p>' : '') + '<p class="gdwho"><b>Worn by</b>' + (w.length ? w.map(function (k) { return CNAME[k]; }).join(' and ') : 'Nobody right now') + '</p>' +
    '<p class="gdwhere">Found in the ' + G.where + '.</p><button class="hot" data-gd="x">Back</button></div>';
  document.body.appendChild(o); AU.play('ui_sel'); ev('world:gear:det:' + id); var bk = o.querySelector('button'); bk.onclick = function () { AU.play('ui_back'); o.remove(); ev('world:gear:det:close'); }; try { bk.focus(); } catch (e) {} }
function gearAct(a, b) { var ch = W.gch === 'aoi' || W.gch === 'ryo' ? W.gch : SAVE.act;
  if (a === 'gch') { W.gch = b.dataset.ch; ev('world:gear:ch:' + W.gch); }
  else if (a === 'gsl') { W.gsl = b.dataset.s; if (W.gsl === 'tm' && !ofOpen()) return; }
  else if (a === 'geq') { if (!b.dataset.g) { AU.play('gear_off', { gain: 0.9 }); ev('world:gear:snd:off'); } var r = gearSet(b.dataset.s, b.dataset.g || null, ch); if (typeof r === 'string') toast(GEAR[b.dataset.g].n + ' moved from ' + CNAME[r] + ' to ' + CNAME[ch] + '.'); }
  else if (a === 'ghide') gearHide(b.dataset.s, b.dataset.on === '1', ch);
  var k = b.dataset.a + (b.dataset.s || '') + (b.dataset.ch || ''); pause('gear'); var n = [].find.call(document.querySelectorAll('#wpause .pgear button'), function (e) { return e.dataset.a + (e.dataset.s || '') + (e.dataset.ch || '') === k; }) || document.querySelector('#wpause .pgear .gitem button'); if (n && root.INPUT && root.INPUT.refocus) root.INPUT.refocus(n); }
/* ---------- v4.13 SAVES: the game auto-saves all the time (the Auto slot); 3 manual slots; old saves can be reset ---------- */
var SLOTS = 3, SAVE_V = 413;
function slotKey(i) { return (i === 'a2' || i === 'a3') ? 'fff_auto' + i.slice(1) : 'fff_slot' + i; } /* GGD-360: 'a2' / 'a3' = the older rolling autosaves */
function slotRead(i) { try { var o = JSON.parse(localStorage.getItem(i === 0 ? 'fff_world' : slotKey(i)) || 'null'); return o; } catch (e) { return { bad: 1 }; } }
function slotSum(o) { if (!o) return null; if (o.bad || typeof o.x !== 'number') return { bad: 1 }; var mb = Object.keys(o.mb || {}).length, st = o.chapter === 3 ? 'Chapter Three \u00b7 Kitsune Bay' : o.chapter === 2 ? 'Chapter Two \u00b7 Kitsune-Ch\u016b\u014d' : o.ch1 ? 'Chapter One complete' : o.gouki ? 'Gouki beaten' : mb ? mb + '/4 relays' : (o.sc && o.sc.nurse) ? 'Met the nurse' : o.intro ? 'Chapter One' : 'Opening';
  return { who: CNAME[o.act === 'aoi' ? 'aoi' : 'ryo'], st: st + (o.ngp ? ' \u00b7 NG+' : ''), w: o.wins | 0, t: o.svT || 0, old: (o.svV | 0) < SAVE_V }; }
function slotWrite(i) { save(); try { var o = JSON.parse(localStorage.getItem('fff_world')); o.svT = Date.now(); localStorage.setItem(slotKey(i), JSON.stringify(o)); ev('world:slot:save:' + i); toast('Saved to slot ' + i + '.'); return true; } catch (e) { toast('Could not save.'); return false; } }
function slotLoad(i) { var o = slotRead(i), s = slotSum(o); if (!s || s.bad) return false; W.scGen = (W.scGen | 0) + 1; var bqL = $('#wquest'); if (bqL) { bqL._qgen = (bqL._qgen | 0) + 1; bqL.className = ''; bqL.style.visibility = 'hidden'; bqL.dataset.k = ''; bqL.dataset.done = ''; } if (W.inside) intExit(true); /* v4.37b (Ernest): leave the room BEFORE writing the slot: intExit saves, and that save used to overwrite the slot's room with "outside" */
  var hadBooks = !!(o.books && ((o.books.common | 0) > 0 || (o.books.uncommon | 0) > 0));
  try { localStorage.setItem('fff_world', JSON.stringify(o)); } catch (e) { return false; } ev('world:slot:load:' + i);
  var keep = SAVE; W.placed = false; SAVE = fresh(); load(); if (hadBooks && i > 0) { try { localStorage.setItem(slotKey(i), JSON.stringify(SAVE)); } catch (e2) {} } W.lvHud = null; if (STORY) STORY.ensure(SAVE); W.restored = false; clearRoam(); W.crowdL = {}; W.ryo.x = SAVE.x; W.ryo.y = SAVE.y; W.aoi.x = SAVE.x; W.aoi.y = SAVE.y + 60; resetTrail(SAVE.x, SAVE.y, 3); syncMinis(); syncVend(); leaderSprites(); gearPaint(); camera(true); hud();
  W.restored = true; if (SAVE.intro && intRestore()) { try { AU.music(wTrack()); } catch (e) {} } W.placed = true; /* v4.37b (Ernest): back into the saved room, spot and facing (only the world start used to do this, so a slot load left you outside) */
  toast('Loaded slot ' + i + '.'); if (GK_RESUME && root.__chResume && root.__chResume(true, true)) GK_RESUME = false; /* CHH */ if (GK_RESUME) { GK_RESUME = false; setTimeout(function () { gkStuckResume(); }, 450); } return keep !== SAVE; }
function slotDel(i) { try { localStorage.removeItem(slotKey(i)); } catch (e) {} ev('world:slot:del:' + i); }
function savesMenu() { pause('saves'); } // v4.31: the Saves tab (was a dialog)
CXD.quietlamp = { k: 'Lore', n: 'The Quiet Lamp', get a() { return mzUi('Mizuno\u2019s committee journal, in the library office. Sept 3: a petition against the shoving, 214 signatures. Sept 20: it came back from the council unopened. Oct 2: a crack opened in the archive floor overnight; the council said it was old wiring. Oct 9: the crack started talking: make them listen. Daimon\u2019s people brought him a lamp, carried in by a girl from the Arts and Crafts studio, a gift from G., and when it was lit nobody shouted. Oct 14, today, 12:40: he handed over the sign-up sheets in the infirmary corridor, and the nurse saw him.', 'The committee journal, in the library office. Sept 3: a petition against the shoving, 214 signatures. Sept 20: it came back from the council unopened. Oct 2: a crack opened in the archive floor overnight; the council said it was old wiring. Oct 9: the crack started talking: make them listen. Daimon\u2019s people brought him a lamp, carried in by a girl from the Arts and Crafts studio, a gift from G., and when it was lit nobody shouted. Oct 14, today, 12:40: he handed over the sign-up sheets in the infirmary corridor, and the nurse saw him.'); }, more: 'The rest is in the Archive.', get b() { return mzUi('The lamp burst in sparks when Mizuno fell, the light drained out of the crack and the three students it held woke up. He gave the council the names of everyone who signed, then sent twelve of the quiet ones to the gym. He told himself he only wanted somebody to finally hear him. The line was Gouki\u2019s. The choice was his.', 'The lamp burst in sparks at the end, the light drained out of the crack and the three students it held woke up. He gave the council the names of everyone who signed, then sent twelve of the quiet ones to the gym. He told himself he only wanted somebody to finally hear him. The line was Gouki\u2019s. The choice was his.'); } };
CXD.gear = { k: 'Tip', n: 'Gear', a: 'Each piece of gear you find is listed in <b>Codex \u2192 Items \u2192 Gear</b>, with what it does. Wear, swap and hide them in Menu \u203a Player \u203a Equipment: hidden gear still works. Each piece is one object, so equipping it on one moves it off the other.', b: 'Gear: small once-a-fight bonuses for whoever wears it.' }; /* v4.37b Codex: the enemy accessory marker; v6.5.24 text */
Object.keys(HELP).forEach(function (k) { var H = HELP[k]; if (!CXD['tip_' + k] && !CXD[k] && H && H[0] && H[1]) CXD['tip_' + k] = { k: 'Tip', n: H[0].replace(/<[^>]*>/g, ''), a: H[1].replace(/<\/?p>/g, ' ').trim() }; }); /* v4.37d: every tip has a Codex entry */
(function () { /* GG-440: Library help is copied into the Codex at startup */
  function bind(o, k) { var old = o[k]; if (typeof old !== 'string') return; var before = old.replace(/Mizuno(?:’|')s library/, 'The library');
    Object.defineProperty(o, k, { configurable: true, enumerable: true, get: function () { return mzUi(old, before); }, set: function (v) { old = v; } }); }
  if (HELP.libdg) bind(HELP.libdg, 1);
  if (CXD.tip_libdg) bind(CXD.tip_libdg, 'a');
})();
CX_ORDER.push('dungeon', 'quietlamp', 'gear');
function dgSig() { var I = W.inside; if (!I || !INT[I.id].dg) return ''; if (INT[I.id].c2) return c2Sig(); if (INT[I.id].lib) return libSig(); if (INT[I.id].art) return artSig(); if (INT[I.id].cafe) return cafSig(); if (INT[I.id].field) return fldSig(); if (INT[I.id].gym) return gymSig(); var D = INT[I.id], se = D.spots.find(function (q) { return q.id === 'search'; }), g = se && (D.dg === 'gym' ? DGYM : DGS[D.dg]).item;
  return ':dg' + (W.dgRelay ? 'r' : '') + (se && gearOpen(g) && Math.hypot(W.ryo.x - se.at[0], W.ryo.y - se.at[1]) < 110 ? 's' : ''); }
