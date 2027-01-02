/* ================= v4.66 SIDE QUESTS + BASE REFILL (4 sub-boss bases ONLY) =================
 * Post-clear: peaceful while still inside; on ANY exit (foot / portal / nurse carry-out) mark
 * refill + clear visit patrol flags. Gouki gym NEVER refills (t1115u).
 * Four HSTU student side quests: v5.3 (t1167u) each one rewards 1 guaranteed Common card (was kenta 1 Uncommon, the others 2 Commons).
 */
var SQ_IDS = ['sq_kenta', 'sq_aya', 'sq_riku', 'sq_yuto'];
var SQDEF = {
  sq_kenta: { n: 'A Voice in the Stacks', who: 'kenta', room: 'hall', mb: 'mb_lib', dg: 'lib', need: 0, item: 'bout',
    steps: ['Follow the voice to the back of the Library', 'Break the guard\'s hold on the first-year', 'Tell Kenta in the Nurse\'s Hallway'],
    offer: [['kenta', 'Kazan. After you left, I heard someone in the Stacks.', { mood: 'neutral' }], ['kenta', 'A first-year was with me when the shelf came down. I got out. They didn\'t.', { mood: 'sad' }], ['kenta', 'The possessed are back in there. I can\'t go. My leg\u2026 I just can\'t.', { mood: 'sad' }], ['kenta', 'If you get close, you\'ll hear them. Follow the voice. Please.', { mood: 'sad' }], ['kenta', 'If the guard walks them out, they go to the gym.', { mood: 'sad' }], ['kenta', 'After you dropped their boss, they packed the aisles. More of them. Closer.', { mood: 'sad' }]],
    offerA: { fierce: [['aoi', 'He can\'t walk. So we go.', { hype: 0, mood: 'neutral' }]], strategic: [['aoi', 'We follow the voice. We don\'t clear the whole floor.', { hype: 0, mood: 'neutral' }]], balanced: [['aoi', 'He\'s right. We don\'t leave them.', { hype: 0, mood: 'neutral' }]] },
    offerR: [['ryo', 'Then we go back.', { hype: 1, mood: 'neutral' }]],
    accept: [['kenta', 'I\'ll wait here. If you hear them, don\'t leave them.', { mood: 'sad' }]],
    turn: [['kenta', 'They\'re out? They\'re actually out?', { mood: 'happy' }], ['kenta', 'I left them. I won\'t forget that.', { mood: 'sad' }], ['kenta', 'Here. It\'s not enough. Take it anyway.', { mood: 'neutral' }]],
    prog: ['I keep thinking I hear them from here. Follow the voice. The Library.', 'You heard them? Then don\'t stop. Don\'t leave them there.', 'You found them? Come on. Tell me they\'re out.'],
    idleDone: 'They\'re with the nurse. I can stand still now. Almost.',
    rarity: 'common', pair: 0 },
  sq_aya: { n: 'The Beat Started Again', who: 'ayaf', room: 'cmus', mb: 'mb_art', dg: 'art', need: 0, item: 'drum',
    steps: ['Reach the Music Hall stage without being seen', 'Get the first-year off the stage', 'Return to Aya in the Music Room'],
    offer: [['aya', 'Listen. Do you hear that?', { mood: 'neutral' }], ['aya', 'The walls are drumming again. That\'s not an echo. That\'s eight bars. A first-year\'s eight bars.', { mood: 'sad' }], ['aya', 'Someone from the drumline went back for their sheet. I told them not to.', { mood: 'sad' }], ['aya', 'A hall monitor has the Wing locked down. Don\'t fight the whole floor. Stay out of his sight and get them off that stage.', { mood: 'sad' }], ['aya', 'Miss a beat and Mai\'s drum walks them out.', { mood: 'sad' }], ['aya', 'They posted more in the Wing after you took their boss down. The halls are tighter now.', { mood: 'sad' }]],
    offerA: { fierce: [['aoi', 'Fine. In and out.', { mood: 'neutral' }]], strategic: [['aoi', 'Practice Hall, then the stage door. We move when he looks away.', { mood: 'neutral' }]], balanced: [['aoi', 'They\'re still keeping time in there. We get them out.', { mood: 'neutral' }]] },
    offerR: [['ryo', 'Then we go get them.', { hype: 1, mood: 'neutral' }]],
    accept: [['aya', 'I\'ll stay with the others. Don\'t let that beat take them.', { mood: 'sad' }]],
    turn: [['aya', 'They\'re shaking, but they\'re here.', { mood: 'happy' }], ['aya', 'I heard that pattern and I almost went myself.', { mood: 'sad' }], ['aya', 'Take these. Just\u2026 don\'t waste time.', { mood: 'neutral' }]],
    prog: ['If the beat gets faster, we\'re too late. Stay out of his sight.', 'The Music Hall stage. That\'s where I couldn\'t stop. That\'s where they are.', 'The walls are quiet. Please tell me that\'s because they\'re out.'],
    idleDone: 'They\'re with the others. The kit can stay quiet.',
    rarity: 'common', pair: 0 },
  sq_riku: { n: 'They Went Back for Food', who: 'rikuf', room: 'c1a', mb: 'mb_cafe', dg: 'cafe', need: 0, item: 'rations',
    steps: ['Find Taro and Jun before they\'re moved', 'Walk them out of the Cafeteria', 'Bring them back to Riku in Class 1-A'],
    offer: [['riku', 'Two kids from 1-A went back to the cafeteria.', { mood: 'neutral' }], ['riku', 'Nobody will touch Kurata\'s trays. The little ones haven\'t eaten. Those two said they\'d grab the sealed rations and run.', { mood: 'sad' }], ['riku', 'That was before the line filled up again. They haven\'t come back.', { mood: 'sad' }], ['riku', 'They\'re hiding. Find both of them before the possessed sweep the rooms. Then walk them out. Please hurry.', { mood: 'sad' }], ['riku', 'The van leaves at six. They\'ll be on it.', { mood: 'sad' }], ['riku', 'After you dropped the one in the cafeteria, they stuffed the rooms. More patrols, and they\'re sweeping closer.', { mood: 'sad' }]],
    offerA: { fierce: [['aoi', 'Then we move. Now.', { hype: 0, mood: 'neutral' }]], strategic: [['aoi', 'Back rooms, short clock, out the front. Kitchen lanes.', { hype: 0, mood: 'neutral' }]], balanced: [['aoi', 'They went back for the class. We bring both of them.', { hype: 0, mood: 'neutral' }]] },
    offerR: [],
    accept: [['riku', 'I\'m staying with the class. Don\'t let them stay in there.', { mood: 'sad' }]],
    turn: [['riku', 'They\'re here. And they brought the sealed ones.', { mood: 'happy' }], ['riku', 'I let them go. I thought it would be a minute.', { mood: 'sad' }], ['riku', 'These are for both of you. Eat when you can. Then keep moving.', { mood: 'neutral' }]],
    prog: ['They said they\'d only be a minute. Find both of them.', 'If you\'ve got one, don\'t leave the other.', 'You have them? Get back here. The class is waiting.'],
    idleDone: 'They ate. They\'re staying put. That\'s all I wanted.',
    rarity: 'common', pair: 0 },
  sq_yuto: { n: 'I Left Them in the Booth', who: 'yuto', room: 'hall', mb: 'mb_field', dg: 'field', need: 0, item: 'spikes',
    steps: ['Talk Hoshi out of the Timing Booth', 'Walk him out of the Storehouse', 'Return to Yuto in the Nurse\'s Hallway'], /* kbhome: back to v6.5.86 */
    offer: [['yuto', 'I can\'t stop pacing. It\'s not the hum this time.', { mood: 'sad' }], ['yuto', 'A first-year from the track team went back to the Storehouse. For their spikes. They said they couldn\'t run home without them.', { mood: 'sad' }], ['yuto', 'I told them to wait. I just stood here. The place filled up again.', { mood: 'sad' }], ['yuto', 'I\'m supposed to be fast. They\'re in the Timing Booth. They won\'t come out on their own. Talk them out, then bring them back.', { mood: 'sad' }], ['yuto', 'Bando needs a first-year for the rail tonight.', { mood: 'sad' }], ['yuto', 'After you dropped their boss in the Storehouse, they put more on the floor. They\'re guarding closer now.', { mood: 'sad' }]],
    offerA: { fierce: [['aoi', 'Then we don\'t stand here.', { hype: 0, mood: 'neutral' }]], strategic: [['aoi', 'Booth, then the bay door. We talk, then we walk.', { hype: 0, mood: 'neutral' }]], balanced: [['aoi', 'He froze. We won\'t.', { hype: 0, mood: 'neutral' }]] },
    offerR: [['ryo', 'Then we run.', { hype: 1, mood: 'neutral' }]],
    accept: [['yuto', 'I\'ll be here. If I\'m still walking, it means they\'re not back.', { mood: 'sad' }]],
    turn: [['yuto', 'They\'re out.', { mood: 'happy' }], ['yuto', '{quiet}I watched the rail fill up from the window. I kept looking for their face.{/quiet}', { mood: 'sad' }], ['yuto', 'These are for you. I\'m done standing still.', { mood: 'neutral' }]],
    prog: ['Don\'t let me just stand here and wait. The Timing Booth.', 'They won\'t leave unless you talk them out.', 'You have them? I\'m done walking this hall. Bring them here.'],
    idleDone: 'I\'m taking them to the nurse. Then I\'m done standing still.',
    rarity: 'common', pair: 0 }
};
function sqState(id) { SAVE.sq = SAVE.sq && typeof SAVE.sq === 'object' ? SAVE.sq : (SAVE.sq = {}); var o = SAVE.sq[id]; if (!o || typeof o !== 'object') { o = SAVE.sq[id] = { st: 0, kills: 0, item: 0, ph: 0, fl: {} }; } o.kills = o.kills | 0; o.item = o.item | 0; o.st = o.st | 0; o.ph = o.ph | 0; if (!o.fl || typeof o.fl !== 'object') o.fl = {}; return o; }
/* Older files stored an accepted quest as SAVE.qs[id] (0 = in progress, 9 = turned in) or a bare 1 on SAVE.sq[id] for "noted". The journal reads the object. */
function sqMigrate() {
  SAVE.sq = SAVE.sq && typeof SAVE.sq === 'object' && !Array.isArray(SAVE.sq) ? SAVE.sq : {};
  SAVE.qs = SAVE.qs && typeof SAVE.qs === 'object' ? SAVE.qs : {};
  SQ_IDS.forEach(function (id) {
    var raw = SAVE.sq[id], qs = Object.prototype.hasOwnProperty.call(SAVE.qs, id) ? (SAVE.qs[id] | 0) : null;
    if (raw && typeof raw === 'object') { raw.st = raw.st | 0; raw.kills = raw.kills | 0; raw.item = raw.item | 0; if (qs === 9 && raw.st < 2) raw.st = 9; else if (qs != null && qs !== 9 && raw.st < 2) raw.st = 2; return; }
    var st = 0;
    if (qs === 9) st = 9;
    else if (qs != null) st = 2;
    SAVE.sq[id] = { st: st, kills: 0, item: 0 };
  });
  if (typeof C2SQ !== 'undefined' && typeof c2Sq === 'function') Object.keys(C2SQ).forEach(function (id) {
    if (!Object.prototype.hasOwnProperty.call(SAVE.qs, id)) return;
    var s = c2Sq(id), qs = SAVE.qs[id] | 0;
    if (s.st) return;
    s.st = qs === 9 ? 9 : 2;
  });
}
function sqNames() { var n = {}; SQ_IDS.forEach(function (id) { n[SQDEF[id].n] = 1; }); if (typeof C2SQ !== 'undefined') Object.keys(C2SQ).forEach(function (id) { if (C2SQ[id] && C2SQ[id].n) n[C2SQ[id].n] = 1; }); return n; }
/* A new run: accepted, progress, completed, rewards claimed, and the giver's quest talk. Story journal names can stay. */
function sqWipe(which) {
  var all = which !== 'c2' && which !== 'c3';
  if (all || which === 'c1') SAVE.sq = {};
  if (SAVE.dg && typeof SAVE.dg === 'object') {
    if ((all || which === 'c2') && SAVE.dg.c2) SAVE.dg.c2.sq = {};
    if ((all || which === 'c3') && SAVE.dg.c3) SAVE.dg.c3.sq = {};
  }
  var drop = all ? /^(sq_|cq2_|cq3_)/ : which === 'c2' ? /^(sq_c2_|cq2_)/ : /^(sq_c3_|cq3_)/;
  if (SAVE.qOff) Object.keys(SAVE.qOff).forEach(function (k) { if (drop.test(k)) delete SAVE.qOff[k]; });
  if (SAVE.qs) Object.keys(SAVE.qs).forEach(function (k) { if (/^sq_/.test(k) && (all || (which === 'c2' && /^sq_c2_/.test(k)) || (which === 'c3' && /^sq_c3_/.test(k)))) delete SAVE.qs[k]; });
  if (SAVE.qTrack && drop.test(SAVE.qTrack)) { SAVE.qTrack = ''; SAVE.qTrackPick = 0; }
  if (all) SAVE.stuT = {};
  var names = sqNames();
  if (SAVE.journalLog) SAVE.journalLog = SAVE.journalLog.filter(function (n) { return !names[n]; });
  ev('world:sq:wipe:' + (which || 'all'));
}
/* st: 0 locked/unavailable, 1 available, 2 active, 3 ready (turn-in), 9 done */
function sqUnlock(id) { var D = SQDEF[id]; if (!D || !beaten(D.mb)) return false; if (typeof artQGone === 'function' && artQGone(id)) return false; /* sun3-dread-art: Aya / Riku were marched to the gym */ if (id === 'sq_yuto' && typeof libQGone === 'function' && libQGone(id)) return false; /* t3446u: Yuto was taken east */
  if (id === 'sq_kenta') { var ok = false; try { ok = !!(typeof libS === 'function' && libS() && libS().kenta); } catch (e) { ok = false; } if (!ok) return false; } var s = sqState(id); if (s.st === 0) { s.st = 1; save(); ev('world:sq:unlock:' + id); } return true; }
function sqEnsureAll() { SQ_IDS.forEach(sqUnlock); }
function sqWho(id) { return (SQDEF[id] && SQDEF[id].who) || ''; }
function sqForNpc(npc) { sqEnsureAll(); var id = null; SQ_IDS.forEach(function (k) { if (sqWho(k) === npc || sqWho(k).replace(/f$/, '') === npc) id = k; }); return id; }
function sqActive() { return SQ_IDS.filter(function (k) { return sqState(k).st === 2; }); }
function sqMarkKind(npc) { var id = sqForNpc(npc); if (!id) return ''; var s = sqState(id); if (s.st === 1) return '!'; if (s.st === 3) return '?'; return ''; }
function sqStepLabel(id) { var D = SQDEF[id], s = sqState(id); if (!D) return ''; if (s.st === 9) return 'Done'; if (s.st === 1) return D.steps[0]; if (s.st === 3 || s.item) return D.steps[D.steps.length - 1];
  if (s.st === 2) return D.steps[(s.ph | 0) >= 1 ? 1 : 0]; return ''; }
function sqListHtml() { sqEnsureAll(); var bits = []; SQ_IDS.forEach(function (id) { var D = SQDEF[id], s = sqState(id); if (!D || s.st === 0) return;
  if (s.st === 9) { bits.push('<span>\u2713 ' + D.n + '</span>'); return; }
  var ph = s.st === 1 ? 0 : sqPh(id), steps = D.steps.map(function (t, i) {
    var ok = s.st === 9 || (s.st >= 2 && i < ph), on = !ok && ((s.st === 1 && i === 0) || (s.st >= 2 && i === ph));
    return '<li class="' + (ok ? 'ok' : on ? 'on' : '') + '">' + t + '</li>';
  }).join('');
  bits.push('<div class="qa sq"><strong>' + D.n + '</strong><ol>' + steps + '</ol></div>'); });
  return bits.join(''); }
/* ---- refill ---- */
function dgRefilled(dg) { return !!(SAVE.dgRf && SAVE.dgRf[dg]); }
function dgFoeSpots(dg, R) { /* v6568-rooms (Erik t728u/t731u): foesRf join only after the clear+refill, so cafe crate-room guards stay solo during Lunch Duty and the bay arrival pair stays a pair */
  return (R.foes || []).concat(((dgRefilled(dg) || (dg === 'lib' && typeof libHushRf === 'function' && libHushRf(R))) && R.foesRf) || [], /* stakes: two Cards fill the reinforcement spots */ (dgRefilled(dg) && R.foesX) || []); }
function dgShouldSpawn(dg, mb) { if (!beaten(mb)) return true; /* pre-clear: normal */ return dgRefilled(dg); /* post-clear: only after an exit */ }
function dgRfVisit(dg) { var S = dg === 'lib' ? libS() : dg === 'art' ? artS() : dg === 'cafe' ? cafS() : dg === 'field' ? fldS() : null; if (!S) return null; S.rf = S.rf && typeof S.rf === 'object' ? S.rf : {}; return S.rf; }
function dgRfDown(dg, key) { var rf = dgRfVisit(dg); if (rf) { rf[key] = 1; save(); } }
function dgRfClear(dg) { var S = dg === 'lib' ? libS() : dg === 'art' ? artS() : dg === 'cafe' ? cafS() : dg === 'field' ? fldS() : null; if (!S) return; S.rf = {}; }
function dgMarkRefill(dg) { /* called on exit from a cleared sub-boss base \u2014 NEVER gym */
  var mb = { lib: 'mb_lib', art: 'mb_art', cafe: 'mb_cafe', field: 'mb_field' }[dg]; if (!mb || !beaten(mb)) return;
  SAVE.dgRf = SAVE.dgRf || {}; SAVE.dgRf[dg] = 1; dgRfClear(dg); save(); ev('world:dg:refill:' + dg); }
function dgExitMaybeRefill() { /* inspect current interior before intExit clears it */
  var I = W.inside; if (!I) return; var D = INT[I.id]; if (!D) return;
  if (D.lib) dgMarkRefill('lib'); else if (D.art) dgMarkRefill('art'); else if (D.cafe) dgMarkRefill('cafe'); else if (D.field) dgMarkRefill('field');
  /* gym intentionally omitted (t1115u) */ }
/* ---- kills / items ---- */
function sqOnKill(dg, n) { /* t3280u: no kill quotas; roaming enemies are optional */ return 0; }
function sqHasItem(id) { return !!(sqState(id).item); }
function sqGiveItem(id) { var D = SQDEF[id], s = sqState(id); if (!D || s.st !== 2 || s.item) return false; try { sqFolHand(id); } catch (eH) {}
  s.item = 1; s.ph = 2; save(); ev('world:sq:item:' + id); try { sqRescue(id); } catch (eR) { ev('world:sq:rescue:err'); } sqCheckReady(id); return true; }
function sqCheckReady(id) { var D = SQDEF[id], s = sqState(id); if (!D || s.st !== 2) return; if (s.item) { s.st = 3; if (!s.pop) { s.pop = 1; save(); ev('world:sq:ready:' + id); if (typeof v640ReadyPop === 'function') v640ReadyPop(id); } else { save(); ev('world:sq:ready:' + id); } } }
function sqStart(id) { var D = SQDEF[id], s = sqState(id); if (!D || s.st !== 1) return; s.st = 2; s.kills = 0; s.item = 0; s.ph = 0; s.fl = {}; save(); if (D.dg) dgMarkRefill(D.dg); /* v5.3 #11: a cleared base refills for the job */
  qBanner('NEW QUEST', D.n, D.steps[0]); ev('world:sq:start:' + id); if (typeof refreshAllQMarks === 'function') refreshAllQMarks(); }
function sqEssence(n) { var add = Math.max(0, n | 0); SAVE.ess = Math.max(0, SAVE.ess | 0) + add; save();
  try { hud(); } catch (e) {} ev('world:sq:ess:' + add + ':' + SAVE.ess); return add; }
function sqGrantCards(id, done) { sqEssence(5); ev('world:sq:reward:' + id + ':ess5'); if (done) done(); }
function sqTurnIn(id, done) { var D = SQDEF[id], s = sqState(id); if (!D || s.st !== 3) { if (done) done(); return; }
  W.dlg = true; scene(null, D.turn, function () {
    s.st = 9; save(); qBanner('QUEST COMPLETE', D.n, ''); ev('world:sq:done:' + id); if (typeof c2RefreshCycle === 'function') c2RefreshCycle('sq:' + id);
    if (id === 'sq_aya' && CLS_LOOK && CLS_LOOK.cmus) CLS_LOOK.cmus.cab = 'Sheet music, sorted neatly. The first-year\'s drum part is back. Nobody is playing it.';
    var sx = XP2.SQH[id] | 0, sg = sx && STORY && STORY.bondGain && STORY.bond(SAVE).path ? STORY.bondGain(SAVE, sx, 'sqh') : null; if (sg) { save(); hud(); ev('world:sq:bond:' + id + ':' + sg.n); } /* v6.5.15 side-quest hand-in XP; bar fills, no toast */
    sqGrantCards(id, function () { W.dlg = false; if (typeof refreshAllQMarks === 'function') refreshAllQMarks(); if (done) done(); });
  }); }
function sqTalk(npc, s) { /* called from hall student talk when they have a side quest */
  var id = sqForNpc(npc); if (!id) return false; sqUnlock(id); var D = SQDEF[id], st = sqState(id); if (!D || st.st === 0) return false;
  if (st.st === 9) { if (!D.idleDone) return false; s.pause = 1; W.dlg = true; scene(null, [[npc.replace(/f$/, ''), D.idleDone]], function () { W.dlg = false; s.pause = 0; }); return true; }
  s.pause = 1; W.dlg = true;
  if (st.st === 1) {
    scene(null, D.offer.concat(pathLines(D.offerA || []), D.offerR || [], [['', '<p class="dim">Accept this side quest?</p>']]), function () {
      dialog('<b>' + D.n + '</b><p class="dim">' + D.steps[0] + '</p>', [
        ['Not now', function () { W.dlg = false; s.pause = 0; ev('world:sq:defer:' + id); if (typeof refreshAllQMarks === 'function') refreshAllQMarks(); }],
        ['Accept', function () { sqStart(id); scene(null, D.accept, function () { W.dlg = false; s.pause = 0; if (typeof refreshAllQMarks === 'function') refreshAllQMarks(); }); }, 'hot']
      ]);
    });
    return true;
  }
  if (st.st === 3) { sqTurnIn(id, function () { s.pause = 0; }); return true; }
  if (st.st === 2) {
    var tip = !st.item ? ((D.prog && D.prog[(st.ph | 0) >= 1 || (id === 'sq_riku' && st.fl.f && (st.fl.f[0] || st.fl.f[1])) ? 1 : 0]) || D.steps[0]) : ((D.prog && D.prog[2]) || D.steps[2]);
    scene(null, [[npc.replace(/f$/, ''), tip]], function () { W.dlg = false; s.pause = 0; });
    return true;
  }
  return false; }
/* Kenta: Ren is in the Silent Study Room, the farthest room from the Library door (t3280u) */
function sqLibBoutTag(out, k) { if (k !== 'ante') return; var id = 'sq_kenta', D = SQDEF[id], s = sqState(id); if (s.st !== 2 || s.item) return;
  var R = LIBG.ante, at = lw(R, SQ_SPOT.bout);
  out.push({ key: 'lib:bout', lab: '', silent: 1, x: at[0], y: at[1] - 62, below: false, ax: at[0], ay: at[1] + 30, R: 140, cls: ' sqi', sqf: 'bully2', sqq: 'sq_kenta', sqg: [16, -34], sqfs: [['bully4', 86, -28]], sqs: [['rs_ren', -28, -60, 2]], sqzone: 180, px: at[0], py: at[1], fn: function () { sqLibBoutAmbush(); } }); } /* sun3-guard2 (t3389u): both bout guards are on the map */
function sqLibBoutAmbush() { var id = 'sq_kenta', s = sqState(id); if (s.st !== 2 || s.item || W.busy || W.dlg || W.sqBoutGo) return;
  W.dlg = true; W.sqBoutGo = 1; scene(null, [['', '<p class="dim">Two of them stand over a first-year curled under an overturned reading desk, a locked ledger held up like a shield.</p>'], ['ryo', 'Get away from them.', { hype: 1, mood: 'neutral' }]], function () {
    W.dlg = false; ev('world:sq:bout:ambush');
    fight(['bully2', 'bully4'], false, sqRushCtx({ dg: 'lib', dgk: 'sq_bout', dgks: ['sq_bout'], dgm: W.inside && W.inside.id, sqItem: 'sq_kenta' }));
  }); }
/* Aya: Sho on the stage. If the monitor was beaten in the hall there is no second fight: walk up and she is free */
function sqArtDrumTag(out, k) { if (k !== 'stage') return; var id = 'sq_aya', D = SQDEF[id], s = sqState(id); if (s.st !== 2 || s.item) return; var won = !!s.fl.fought;
  var R = ARTG.stage, at = lw(R, SQ_SPOT.drum);
  out.push({ key: 'art:drum', lab: '', silent: 1, x: at[0], y: at[1] - SPH - 8, below: false, ax: at[0], ay: at[1] + 30, R: 105, cls: ' sqi', sqf: won ? null : 'bully3', sqq: 'sq_aya', sqs: [['rs_sho', -84, 10, 2]], sqfree: won ? sqAyaFree : null, px: at[0], py: at[1], fn: won ? sqAyaFree : function () { sqArtDrumFight(); } }); }
function sqArtDrumFight() { var s = sqState('sq_aya'); if (s.st !== 2 || s.item || W.busy) return;
  W.dlg = true; scene(null, [['', '<p class="dim">The hall monitor is already here, waving a drum sheet like a baton. A first-year is still keeping time at the kit, eyes glazed.</p>'], ['aoi', 'That sheet is theirs. End this.', { mood: 'neutral' }]], function () {
    W.dlg = false; fight(['bully3'], false, sqRushCtx({ dg: 'art', dgk: 'sq_drum', dgks: ['sq_drum'], dgm: W.inside && W.inside.id, sqItem: 'sq_aya' }));
  }); }
/* Riku: Taro and Jun hide in two of the deep rooms; the one fight is the exit guard (bully4) once both are found */
function sqCafeRationsTag(out, k) { var id = 'sq_riku', s = sqState(id); if (s.st !== 2 || s.item || !s.fl.rm || !s.fl.f) return; var R = CAFG[k]; if (!R) return;
  [0, 1].forEach(function (i) { if (s.fl.rm[i] !== k || s.fl.f[i]) return; var at = lw(R, s.fl.hs[i]), fn = function () { sqRikuFound(i); };
    out.push({ key: 'cafe:rk' + i, lab: '', silent: 1, x: at[0], y: at[1] - 62, below: false, ax: at[0], ay: at[1] + 30, R: 60, cls: ' sqi', sqq: id, sqs: [[i ? 'rs_jun' : 'rs_taro', i ? -74 : 0, i ? 8 : 0, i ? 0 : 2]], sqfree: fn, px: at[0], py: at[1], fn: fn }); });
  if (k === 'line' && s.fl.f[0] && s.fl.f[1] && !s.fl.fought) { var g = lw(R, SQ_GUARD.riku);
    out.push({ key: 'cafe:exitg', lab: '', silent: 1, x: g[0], y: g[1] - 62, below: false, ax: g[0], ay: g[1] + 30, R: 95, cls: ' sqi', sqf: 'bully4', sqq: id, sqzone: 215, px: g[0], py: g[1], fn: function () { sqRikuExitFight(); } }); } }
/* Yuto: Hoshi in the Timing Booth (talk, no fight there); the one fight is bully1 in the Locker Corridor on the way back */
function sqFieldSpikesTag(out, k) { var id = 'sq_yuto', s = sqState(id); if (s.st !== 2 || s.item) return;
  if (k === 'booth') { var R = FLDG.booth, at = lw(R, SQ_SPOT.spikes), fol = !!s.fl.fol;
    out.push({ key: 'field:spikes', lab: '', silent: 1, x: at[0], y: at[1] - 62, below: false, ax: at[0], ay: at[1] + 30, R: 95, cls: ' sqi', sqq: id, sqs: fol ? null : [['rs_hoshi', -82, 12, 0]], sqfree: fol ? null : sqYutoTalk, px: at[0], py: at[1], fn: fol ? function () {} : sqYutoTalk }); }
  if (k === 'lockers' && s.fl.fol && !s.fl.fought) { var R2 = FLDG.lockers, g = lw(R2, SQ_GUARD.yuto);
    out.push({ key: 'field:lockg', lab: '', silent: 1, x: g[0], y: g[1] - 62, below: false, ax: g[0], ay: g[1] + 30, R: 95, cls: ' sqi', sqf: 'bully1', sqq: id, sqzone: 215, px: g[0], py: g[1], fn: function () { sqYutoLockerFight(); } }); } }
/* v5.3 #11: every Ch1 step-2 prop has a guard now; the guard stays put until you walk up (t738u), then the win hands over the item */
function sqGuardFight(id, foe, dg, key, lines) { var s = sqState(id); if (s.st !== 2 || s.item || W.busy) return; W.dlg = true;
  scene(null, lines, function () { W.dlg = false; fight([foe], false, sqRushCtx({ dg: dg, dgk: key, dgks: [key], dgm: W.inside && W.inside.id, sqItem: id })); }); }
/* hook after a dungeon fight win */
function sqAfterFight(win, st) { W.sqBoutGo = 0; if (!win || !st || !st.ctx) return;
  try { sqFightWon(st); } catch (eW) { ev('world:sq:won:err'); }
  if (st.ctx.sqItem) sqGiveItem(st.ctx.sqItem);
  sqRefresh(); }
/* v4.69: rebuild the room's tags + glowing Step-2 props the moment quest progress changes (the room signature now carries sqSig) */
function sqSig() { if (typeof SAVE === 'undefined' || !SAVE) return ''; var o = SAVE.sq || {}; return ':sq' + SQ_IDS.map(function (id) { var s = o[id]; return s ? (s.st | 0) + '.' + (s.ph | 0) + '.' + (s.item | 0) + (s.fl ? (s.fl.f ? 'f' + s.fl.f.join('') : '') + (s.fl.fol ? 'o' + s.fl.fol.length : '') + (s.fl.fought ? 'x' : '') + (s.fl.talk ? 't' : '') + (s.fl.rm ? s.fl.rm.join('') + (s.fl.tries | 0) : '') : '') : '0'; }).join(',') + (SAVE.qOff ? ':o' + Object.keys(SAVE.qOff).filter(function (k) { return SAVE.qOff[k]; }).join(',') : ''); }
function sqRefresh() { try { if (W.inside) { tagsBuild(); } if (typeof sqPaintMarks === 'function') sqPaintMarks(); if (typeof qMark === 'function') qMark(); } catch (e) {} ev('world:sq:refresh'); }
/* v4.69: the visible cel-drawn Step-2 pickups (code-drawn SVG, ink outline + flat cel fills, warm glow ring; no raster sprites) */
var SQ_SPOT = { bout: [520, 195], drum: [500, 430], drumB: [820, 500], rations: [640, 380], spikes: [560, 430] }; /* t583u: Dish Room aisle / Timing Booth floor */ /* v6.5.42 b13i: open aisle, not behind the bay table */
var SQ_PROP_SVG = {
  bout: '<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="30" cy="40" rx="24" ry="4" fill="rgba(0,0,0,.35)"/><g stroke="#1c1622" stroke-width="1.6" stroke-linejoin="round"><path d="M8 30 L30 36 L52 30 L30 24Z" fill="#e9dcc0"/><path d="M8 26 L30 32 L52 26 L30 20Z" fill="#f6ecd4"/><path d="M8 22 L30 28 L52 22 L30 16Z" fill="#fffaf0"/><path d="M8 22 L8 30 L30 36 L30 28Z" fill="#d9c8a2"/><path d="M30 28 L30 36 L52 30 L52 22Z" fill="#c8b48a"/><path d="M19 19 L41 25" stroke="#c4161c" stroke-width="3"/><path d="M26 17 L26 6 L36 6 L36 20" fill="#7a3b1f"/></g><path d="M14 22 L25 25 M15 24.5 L23 26.8" stroke="#6b5a40" stroke-width="1"/><text x="31" y="15" font-size="6" font-weight="900" fill="#ffe7a0" text-anchor="middle" font-family="system-ui">BOUT</text></svg>',
  drum: '<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="30" cy="40" rx="20" ry="4" fill="rgba(0,0,0,.35)"/><g stroke="#1c1622" stroke-width="1.6" stroke-linejoin="round"><path d="M14 36 L18 6 L46 6 L42 36Z" fill="#fffaf0"/><path d="M42 36 L46 6 L49 9 L45 38Z" fill="#d9c8a2"/></g><g stroke="#1c1622" stroke-width=".9"><path d="M19 12 H43 M18.6 15 H42.6 M18.2 18 H42.2 M17.8 21 H41.8 M17.4 24 H41.4 M17 27 H41"/></g><g fill="#1c1622"><ellipse cx="23" cy="18" rx="2" ry="1.5"/><ellipse cx="30" cy="15" rx="2" ry="1.5"/><ellipse cx="37" cy="21" rx="2" ry="1.5"/><path d="M25 18 V10 M32 15 V8 M39 21 V13" stroke="#1c1622" stroke-width="1"/></g><text x="30" y="33.5" font-size="5" font-weight="900" fill="#c4161c" text-anchor="middle" font-family="system-ui">DRUMS</text></svg>',
  rations: '<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="30" cy="40" rx="24" ry="4" fill="rgba(0,0,0,.35)"/><g stroke="#1c1622" stroke-width="1.6" stroke-linejoin="round"><path d="M8 20 L30 26 L30 38 L8 32Z" fill="#3f6fae"/><path d="M30 26 L52 20 L52 32 L30 38Z" fill="#2c5288"/><path d="M8 20 L30 14 L52 20 L30 26Z" fill="#6a98d4"/><path d="M19 17 L41 23" stroke="#f0c23a" stroke-width="3"/></g><path d="M12 25 L25 29 M12 28 L22 31" stroke="#fffaf0" stroke-width="1.4"/><circle cx="41" cy="29" r="3.2" fill="#c4161c" stroke="#1c1622" stroke-width="1"/><text x="30" y="11" font-size="6" font-weight="900" fill="#ffe7a0" text-anchor="middle" font-family="system-ui">SEALED</text></svg>',
  spikes: '<svg viewBox="0 0 60 44" aria-hidden="true"><ellipse cx="30" cy="40" rx="24" ry="4" fill="rgba(0,0,0,.35)"/><g stroke="#1c1622" stroke-width="1.6" stroke-linejoin="round"><path d="M6 32 Q6 22 14 21 L22 18 Q26 26 32 28 L32 34 L8 35Z" fill="#e24a3a"/><path d="M8 35 L32 34" stroke-width="2.4"/><path d="M28 30 Q28 20 36 19 L44 16 Q48 24 54 26 L54 32 L30 33Z" fill="#f0f0f0"/><path d="M30 33 L54 32" stroke-width="2.4"/></g><path d="M12 25 L18 23 M34 23 L40 21" stroke="#1c1622" stroke-width="1.2"/><path d="M38 24 L50 28" stroke="#3f86d6" stroke-width="2.2"/><g fill="#9aa3ad" stroke="#1c1622" stroke-width=".6"><path d="M10 35 l1 3 l1 -3Z"/><path d="M17 35 l1 3 l1 -3Z"/><path d="M24 34.6 l1 3 l1 -3Z"/><path d="M34 33 l1 3 l1 -3Z"/><path d="M41 32.8 l1 3 l1 -3Z"/><path d="M48 32.5 l1 3 l1 -3Z"/></g></svg>' };
var SQ_PROP_W = { bout: 78, drum: 92, rations: 112, spikes: 88 }; /* Ch1 pickups, world px wide (viewBox is 60x44): a ledger / sheet folder / crate / spike pair next to a 128 px student */
var SQ_RESCUE = {
  rs_ren: ['\u2026You found me. Okay\u2014okay, I\u2019m going!', 'The dark came back the minute you left. I thought I was next.'],
  rs_taro: ['We made it\u2014tell Riku we\u2019re coming!', 'Go, go, go!'],
  rs_jun: ['I\u2019m right behind you!', 'Tell Riku we\u2019re coming.'],
  rs_sho: ['The beat stopped\u2026 I\u2019m out of here. Thank you!', 'He made me keep time. I couldn\u2019t stop.'],
  rs_hoshi: ['We\u2019re out\u2014tell Yuto I\u2019m running!', 'Out, out, out!']
};
/* the five rescued first-years: full cel models on the student rigs (tools/ch1sq/mk_students.py -> world/rs_*): 8-frame 4-way walk, idle, scared cower, map stand */
['rs_ren', 'rs_taro', 'rs_sho', 'rs_jun', 'rs_hoshi'].forEach(function (k) { ['walk', 'map', 'idle', 'cower'].forEach(function (sh) { IMG[k + '_' + sh] = wUrl(k + '_' + sh); });
  IMG[k + '_run'] = IMG[k + '_walk']; SHC[k + '_walk'] = 8; SHC[k + '_run'] = 8; SHC[k + '_idle'] = 4; SHC[k + '_cower'] = 4; BW_IDS[k] = 1; });
NM.rs_ren = 'Ren'; NM.rs_taro = 'Taro'; NM.rs_jun = 'Jun'; NM.rs_sho = 'Sho'; NM.rs_hoshi = 'Hoshi';
function sqFreeNear(x, y) { if (typeof okAt !== 'function' || okAt(x, y)) return [x, y]; for (var r = 10; r <= 120; r += 10) for (var a = 0; a < 16; a++) { var px = x + Math.cos(Math.PI * a / 8) * r, py = y + Math.sin(Math.PI * a / 8) * r; if (okAt(px, py)) return [px, py]; } return [x, y]; }
/* beat 1 (relief): stand up out of the cower, breathe out, a line; beat 2: walk fast to the room door and out (the stock walk cycle; no new run) */
function sqRescue(id) { var L = (W.sqStu || []).filter(function (q) { return q.sqq === id && q.el && q.el.parentNode; }); if (!L.length || !W.inside) return false;
  var rid = W.inside.id, door = (INT[rid] && INT[rid]['in']) || null;
  W.sqStu = (W.sqStu || []).filter(function (q) { return L.indexOf(q) < 0; }); W.sqProps = (W.sqProps || []).filter(function (o) { return L.indexOf(o) < 0; }); /* keep them through the prop rebuild */
  L.forEach(function (q, i) { var who = q.el.dataset.npc, row = q.cRow || 0, lines = SQ_RESCUE[who] || ['Thank you!'];
    setTimeout(function () { if (!q.el.parentNode) return; celLoop(q, who + '_idle', row, { ms: 300 }); var m = document.createElement('i'); m.className = 'wemo'; m.textContent = '\u2665'; q.el.appendChild(m); setTimeout(function () { m.remove(); }, 1000); ev('world:sq:relief:' + who); }, 400 + i * 260);
    setTimeout(function () { if (q.el.parentNode && W.inside && W.inside.id === rid) { try { actSay(q, lines[0], 1500); } catch (e) {} } }, 1450 + i * 850);
    setTimeout(function () { if (!q.el.parentNode || !door || !W.inside || W.inside.id !== rid) { if (q.el.parentNode) q.el.remove(); return; }
      ev('world:sq:rescue:out:' + who); try { if (lines[1]) actSay(q, lines[1], 1500); } catch (eL) {} sqRescueWalk(q, [door[0], door[1]], function () { q.gone = 1; q.el.style.transition = 'opacity .3s'; q.el.style.opacity = '0'; setTimeout(function () { if (q.el.parentNode) q.el.remove(); ev('world:sq:rescue:gone:' + who); }, 320); }); }, 3100 + i * 700); });
  ev('world:sq:rescue:' + id); return true; }
function sqRescueWalk(q, to, done) { var pts = null; try { pts = findPath(q.x, q.y, to[0], to[1]); } catch (e) { pts = null; } if (!pts || pts.length < 2) pts = [[q.x, q.y], [to[0], to[1]]];
  var i = 1, last = performance.now(), sp = 150;
  (function st(ts) { if (!q.el.parentNode || q.gone) return; var dt = Math.min(0.05, Math.max(0.001, (ts - last) / 1000)); last = ts; var mv = sp * dt, ox = q.x, oy = q.y, fa = q._fa == null ? Math.PI / 2 : q._fa;
    while (mv > 0 && i < pts.length) { var dx = pts[i][0] - q.x, dy = pts[i][1] - q.y, d = Math.hypot(dx, dy); if (d < 0.01) { i++; continue; } fa = Math.atan2(dy, dx); if (d <= mv) { q.x = pts[i][0]; q.y = pts[i][1]; mv -= d; i++; } else { q.x += dx / d * mv; q.y += dy / d * mv; mv = 0; } }
    q._fa = fa; waddle(q, Math.hypot(q.x - ox, q.y - oy), fa); place(q, 0);
    if (i >= pts.length) { done(); return; } requestAnimationFrame(st); })(performance.now()); }
function sqPropsSync() { var want = W.inside ? (W.tagL || []).filter(function (t) { return (t.sqp && SQ_PROP_SVG[t.sqp]) || t.sqs || t.sqf; }) : [], key = (W.inside ? W.inside.id : '') + '|' + want.map(function (t) { return (t.sqp || t.key) + '@' + Math.round(t.px) + ',' + Math.round(t.py) + (t.sqs ? 's' + t.sqs.length : '') + (t.sqf ? 'f' : '') + (t.sqfs ? 'g' + t.sqfs.length : '') + (t.sqfree ? 'u' : ''); }).join(';');
  if (key === W.sqPropKey && (W.sqProps || []).every(function (o) { return o.el && o.el.parentNode; })) return; /* idempotent: tag rebuilds never flicker the props */
  W.sqPropKey = key; var liveFol = (W.sqFol || []).map(function (f) { return f.s; }); (W.sqProps || []).forEach(function (o) { if (liveFol.indexOf(o) >= 0) return; if (o.el && o.el.parentNode) o.el.remove(); }); W.sqProps = (W.sqProps || []).filter(function (o) { return liveFol.indexOf(o) >= 0 && o.el && o.el.parentNode; }); W.sqStu = (W.sqStu || []).filter(function (q) { return q.el && q.el.parentNode && liveFol.indexOf(q) < 0; });
  want.forEach(function (t) { var hasP = t.sqp && SQ_PROP_SVG[t.sqp], pw = hasP ? (SQ_PROP_W[t.sqp] || 60) : 60;
    if (hasP) { var ph = Math.round(pw * 44 / 60), e = document.createElement('i'); e.className = 'wprop sqprop sq-' + t.sqp; e.innerHTML = '<b class="sqglow"></b>' + SQ_PROP_SVG[t.sqp]; e.style.width = pw + 'px'; e.style.height = ph + 'px'; e.style.left = Math.round(t.px - pw / 2) + 'px'; e.style.top = Math.round(t.py - ph * 0.91) + 'px'; e.style.zIndex = 100 + Math.round(t.py); layer.appendChild(e); var o = { el: e, x: t.px, y: t.py }; W.ints.push(o); W.sqProps.push(o); }
    if (t.sqf) { var f = intSprite(IMG[t.sqf + '_map'] ? t.sqf + '_map' : t.sqf, SPH, 'dgfoe'); f.el.classList.add('sqfoe'); f.x = t.px + (t.sqg ? t.sqg[0] : hasP ? Math.round(pw / 2) + 28 : 0); f.y = t.py + (t.sqg ? t.sqg[1] : hasP ? 6 : 0); f.sqt = t; /* v5.3/t738u: Ch1 guards stay put (sqProxTick); C2/C3 still rush on sight */ place(f, 0); try { waddle(f, 0, Math.PI); } catch (e2) {} W.sqProps.push(f); }
    (t.sqfs || []).forEach(function (g) { var id = g[0], f2 = intSprite(IMG[id + '_map'] ? id + '_map' : id, SPH, 'dgfoe'); f2.el.classList.add('sqfoe'); f2.x = t.px + (g[1] | 0); f2.y = t.py + (g[2] | 0); f2.sqt = { sqf: id, sqg: [g[1] | 0, g[2] | 0], fn: t.fn, sqzone: t.sqzone, sqq: t.sqq, key: t.key }; place(f2, 0); try { waddle(f2, 0, Math.PI); } catch (e3) {} W.sqProps.push(f2); }); /* sun3-guard2 */
    (t.sqs || []).forEach(function (q) { if ((W.sqFol || []).some(function (f) { return f.n === q[0]; })) return; var sp = stuSprite0(q[0], 1); if (!sp) return; var fp = sqFreeNear(t.px + (q[1] | 0), t.py + (q[2] | 0)); sp.x = fp[0]; sp.y = fp[1]; sp.sqq = t.sqq; sp.cRow = q[3] | 0; sp.sqFree = t.sqfree || null; sp.el.classList.add('sqrescue'); place(sp, 0); celLoop(sp, q[0] + '_cower', sp.cRow, { ms: 190 }); W.sqProps.push(sp); (W.sqStu = W.sqStu || []).push(sp); });
    ev('world:sq:prop:' + (t.sqp || t.key)); }); }
/* white ! / ? over HSTU quest givers */
function sqPaintMarks() { (W.intStu || []).forEach(function (s) { if (!s || !s.el) return; var npc = s.el.dataset.npc, k = sqMarkKind(npc); var m = s.el.querySelector('.qmark');
  if (!k) { if (m) m.remove(); return; } if (!m) { m = document.createElement('i'); m.className = 'qmark sqw'; s.el.appendChild(m); } m.textContent = k; m.style.color = '#fff'; }); }
var loadSq = load;
load = function () { var r = loadSq(); try { sqMigrate(); } catch (e) { ev('world:sq:migrate:err'); } return r; };
/* ================= REDESIGN (Ernest t3280u): the four rescues are routes, not kill quotas =================
 * Each target sits in the farthest room from the entrance. Kenta: follow the voice. Aya: sneak past one hall monitor (the only
 * visible cone). Riku: find both kids before a clock, then walk them out. Yuto: talk Hoshi out (Bond path), then walk him out.
 * Exactly one fight per quest. Roaming enemies are untouched: same AI, same ids, just more of them (foesX) once the base is refilled. */
var SQ_T = { sq_kenta: ['lib', 'ante'], sq_aya: ['art', 'stage'], sq_riku: ['cafe', 'dock'], sq_yuto: ['field', 'booth'] };
var SQ_HIDE = { cooler: [[260, 470], [800, 470]], dock: [[180, 700], [200, 210]], dish: [[900, 470], [280, 640]] }; /* Riku: two hide spots per deep room (pic px) */
var SQ_RK_PAIRS = [['cooler', 'dock'], ['dock', 'dish'], ['dish', 'cooler']]; /* [Taro's room, Jun's room]; a retry moves to the next pair */
var SQ_MON = { hall: { pts: [[333, 275], [725, 275], [725, 450], [333, 450]], r: 280, a: 38, id: 'bully3' } }; /* Aya's hall monitor loop (pic px, s 1.2) */
var SQ_GUARD = { riku: [700, 700], yuto: [470, 600] }; /* the one-fight guards: Dish-side exit lane (Lunch Line), Locker Corridor lane */
var SQ_YT = { /* Yuto's Bond-path talk: the line that reaches Hoshi, and the impatient miss */
  fierce: { btn: 'You can freeze here or you can move. We\u2019re walking out. Now.', hit: ['ryo', 'You can freeze here or you can move. We\u2019re walking out. Now.'], rep: '\u2026Okay. Okay, I\u2019m up.' },
  strategic: { btn: 'Aoi in front, me behind. Short path to the bay door. You stay between us.', hit: ['ryo', 'Aoi in front, me behind. Short path to the bay door. You stay between us.'], rep: 'A path. I can do a path.' },
  balanced: { btn: 'You\u2019re not running alone. We\u2019re here. One step at a time, and we don\u2019t stop.', hit: ['ryo', 'You\u2019re not running alone. We\u2019re here. One step at a time, and we don\u2019t stop.'], rep: 'Don\u2019t let go of that.' },
  miss: 'We don\u2019t have time for this. Just go.', missRep: 'I can\u2019t. I can\u2019t.' };
function sqIn() { var I = W.inside, D = I && INT[I.id]; if (!D) return null; return D.lib ? ['lib', D.lib] : D.art ? ['art', D.art] : D.cafe ? ['cafe', D.cafe] : D.field ? ['field', D.field] : null; }
function sqPh(id) { var s = sqState(id); return s.st === 3 || s.item ? 2 : (s.ph | 0) >= 1 ? 1 : 0; }
function sqPhSet(id, ph) { var s = sqState(id), D = SQDEF[id]; if (s.st !== 2 || s.item || (s.ph | 0) >= ph) return; s.ph = ph; save(); ev('world:sq:phase:' + id + ':' + ph); try { qBanner('QUEST UPDATED', D.n, D.steps[ph]); } catch (e) {} try { sqRefresh(); } catch (e2) {} }
/* ---- Kenta: warmer / colder ---- */
function sqLibDist(from) { var G = LIBG, dist = {}, q = [from]; dist[from] = 0; while (q.length) { var k = q.shift(); Object.keys(G[k].doors).forEach(function (d) { var to = G[k].doors[d].to; if (!to) return; var n = to.split(':')[0]; if (!G[n] || dist[n] != null) return; dist[n] = dist[k] + 1; q.push(n); }); } return dist; }
function sqKentaRank(k) { var d = sqLibDist('ante')[k]; return d === 0 ? 3 : d === 1 ? 2 : d === 2 ? 1 : 0; }
function sqKentaListen(k, how) { var s = sqState('sq_kenta'); if (s.st !== 2 || s.item) return; var rk = sqKentaRank(k), last = W.sqKR == null ? -1 : W.sqKR; W.sqKR = rk;
  var txt = rk === 3 ? 'Right here.' : how === 'spot' ? (rk === 2 ? 'Closer.' : rk === 1 ? 'Faint.' : 'Fainter.') : rk > last ? 'Closer.' : rk < last ? 'Fainter.' : (rk === 2 ? 'Close.' : 'Faint.');
  if (last === -1 && how !== 'spot' && rk < 3) txt = 'There. A voice\u2026 very faint.';
  try { AU.play('tick', { gain: [0.05, 0.12, 0.24, 0.4][rk] }); } catch (e) {} toast(txt); ev('world:sq:listen:' + k + ':' + rk + ':' + txt);
  if (!s.fl.hear && last === -1) { s.fl.hear = 1; save(); setTimeout(function () { try { actSay(W.aoi, 'There. Don\u2019t lose it.', 1700); } catch (e) {} }, 900); } }
function sqKentaBeat() { if (W.sqHB) return; W.sqHB = setInterval(function () { var s = sqState('sq_kenta'), at = sqIn(); if (!at || at[0] !== 'lib' || s.st !== 2 || s.item) { clearInterval(W.sqHB); W.sqHB = null; return; } if (W.dlg || W.busy || document.hidden) return; var rk = sqKentaRank(at[1]); try { AU.play('tick', { gain: [0.03, 0.08, 0.16, 0.3][rk] }); } catch (e) {} }, 2600); }
/* ---- followers: a trail follower on the stock walk cycle (no run sheet) ---- */
function sqFolSync() { var at = sqIn(), want = []; ['sq_riku', 'sq_yuto'].forEach(function (id) { var s = sqState(id), t = SQ_T[id]; if (s.st === 2 && !s.item && s.fl.fol && at && at[0] === t[0]) s.fl.fol.forEach(function (n) { want.push([id, n]); }); });
  W.sqFol = (W.sqFol || []).filter(function (f) { return f.s && f.s.el && f.s.el.isConnected && !f.gone; });
  want.forEach(function (w, i) { if (W.sqFol.some(function (f) { return f.n === w[1]; })) return; var q = (W.sqStu || []).filter(function (o) { return o.el && o.el.dataset.npc === w[1] && o.el.isConnected; })[0]; var sp = q || stuSprite0(w[1], 1); if (!sp) return; if (q) { W.sqStu = (W.sqStu || []).filter(function (o) { return o !== q; }); W.sqProps = (W.sqProps || []).filter(function (o) { return o !== q; }); } else { var p = sqFreeNear(W.ryo.x + (i ? 36 : -36), W.ryo.y + 56 + i * 10); sp.x = p[0]; sp.y = p[1]; } sp.sqq = w[0]; sp.cRow = sp.cRow || 0; sp.el.classList.add('sqrescue'); place(sp, 0); celLoopOff(sp); waddle(sp, 0, Math.PI / 2); W.sqFol.push({ id: w[0], n: w[1], s: sp, i: i }); ev('world:sq:follow:' + w[1]); });
  return W.sqFol; }
function sqFolTick(dt) { var F = W.sqFol; if (!F || !F.length || !W.trail) return; var t = W.trail;
  F.forEach(function (f, i) { var a = f.s, need = 96 + i * 62, acc = 0, tx = a.x, ty = a.y, found = false;
    for (var j = t.length - 1; j > 0; j--) { var d = Math.hypot(t[j][0] - t[j - 1][0], t[j][1] - t[j - 1][1]); if (acc + d >= need) { var k = (need - acc) / d; tx = t[j][0] + (t[j - 1][0] - t[j][0]) * k; ty = t[j][1] + (t[j - 1][1] - t[j][1]) * k; found = true; break; } acc += d; }
    if (!found && t.length) { tx = t[0][0]; ty = t[0][1]; }
    var dx = tx - a.x, dy = ty - a.y, dd = Math.hypot(dx, dy), want = dd < 2 ? 0 : Math.min(Math.max(SPEED * 1.1, (W.ryo.v || 0) * 1.1), dd * 5 + 20); f.v = f.v || 0; f.v += Math.max(-2400 * dt, Math.min(1600 * dt, want - f.v));
    var st = Math.min(dd, f.v * dt), ox = a.x, oy = a.y; if (st > 0.05) { a.x += dx / dd * st; a.y += dy / dd * st; f.fa = Math.atan2(dy, dx); if (Math.abs(dx) > 1) a.flip = dx < 0; }
    waddle(a, Math.hypot(a.x - ox, a.y - oy), f.fa == null ? Math.PI / 2 : f.fa); place(a, 0); }); }
function sqFolHand(id) { var F = (W.sqFol || []).filter(function (f) { return f.id === id; }); if (!F.length) return; W.sqStu = W.sqStu || []; F.forEach(function (f) { f.gone = 1; f.s.sqq = id; f.s.cRow = f.s.bwd != null ? f.s.bwd : 0; W.sqStu.push(f.s); }); W.sqFol = (W.sqFol || []).filter(function (f) { return f.id !== id; }); var s = sqState(id); s.fl.fol = null; }
function sqFolDrop(id) { (W.sqFol || []).forEach(function (f) { if (f.id === id) { f.gone = 1; if (f.s.el) f.s.el.remove(); } }); W.sqFol = (W.sqFol || []).filter(function (f) { return f.id !== id; }); }
/* ---- Aya: one hall monitor, one visible cone ---- */
function sqMonSpawn(k, R) { var G = SQ_MON[k]; if (!G || !R) return null; var s = sqState('sq_aya'); if (s.st !== 2 || s.item || s.fl.fought || s.fl.stage) return null;
  var gs = intSprite(G.id + '_map', SPH, 'dgfoe'); gs.el.classList.add('foe', 'wguard'); var pts = G.pts.map(function (q) { return lw(R, q); }); gs.x = pts[0][0]; gs.y = pts[0][1]; place(gs, 0);
  var f = { key: 'sq_mon', id: G.id, s: gs, hx: pts[0][0], hy: pts[0][1], tx: null, ty: null, st: 'grd', route: 1, stun: 0, wait: 0, grd: G, pts: pts, pi: 1, ph: 'walk', gT: 0, peek: [], nobk: 1, fa: Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]),
    N0: { r: G.r * R.s, a: G.a, t: GRD_T.t }, Nc: { r: G.r * R.s, a: G.a, t: GRD_T.t } }; f.N = f.N0; f._cr = false; waddle(gs, 0, f.fa); W.dgF.push(f); grdCone(f); ev('world:sq:monitor:spawn'); return f; }
/* ---- Riku: the clock ---- */
function sqRikuPlan(s, fresh) { var fl = s.fl; if (!fl.tries) fl.tries = 0; var pr = SQ_RK_PAIRS[fl.tries % SQ_RK_PAIRS.length], v = fl.tries % 2; fl.rm = pr.slice(); fl.hs = [SQ_HIDE[pr[0]][v], SQ_HIDE[pr[1]][1 - v]]; fl.f = [0, 0]; fl.fol = null; s.ph = 0; save(); }
function sqRikuHud() { var h = document.getElementById('sqtim'); if (!h) { h = document.createElement('div'); h.id = 'sqtim'; h.innerHTML = '<b></b><i><u></u></i>'; (document.getElementById('world') || document.body).appendChild(h); } return h; }
function sqRikuHudOff() { var h = document.getElementById('sqtim'); if (h) h.remove(); }
function sqRikuStart() { var s = sqState('sq_riku'); if (s.st !== 2 || s.item || W.sqTim) return; var fl = s.fl; if (!fl.rm || (fl.f && fl.f[0] && fl.f[1] && !fl.fol)) sqRikuPlan(s); W.sqTim = { t: fl.tries ? 105 : 90, max: fl.tries ? 105 : 90 }; ev('world:sq:timer:start:' + W.sqTim.t); sqRikuHud(); try { sqRefresh(); } catch (e) {} }
function sqRikuTick(dt) { var T = W.sqTim; if (!T) return; var s = sqState('sq_riku'), at = sqIn(); if (s.st !== 2 || s.item || !at || at[0] !== 'cafe') { W.sqTim = null; sqRikuHudOff(); return; }
  var both = s.fl.f && s.fl.f[0] && s.fl.f[1], h = sqRikuHud(), n = (s.fl.f[0] ? 1 : 0) + (s.fl.f[1] ? 1 : 0);
  if (W.dgFight) { T.fight = 1; } else if (T.fight) { T.fight = 0; T.t = Math.max(T.t, 15); }
  if (!both && !W.dlg && !W.busy && !W.dgFight && !W.cut && !W.fading && !W.paused) { T.t -= Math.min(0.1, dt || 0.016); }
  h.querySelector('b').textContent = both ? 'Walk them out' : 'Find Taro & Jun ' + n + '/2 \u00b7 ' + Math.max(0, Math.ceil(T.t)) + 's'; h.querySelector('u').style.width = (both ? 100 : Math.max(0, T.t / T.max * 100)) + '%'; h.classList.toggle('low', !both && T.t < 20);
  if (!both && T.t <= 0 && !W.fading) sqRikuExpire(); }
function sqRikuExpire() { var s = sqState('sq_riku'), fl = s.fl; W.sqTim = null; sqRikuHudOff(); W.dlg = true; ev('world:sq:timer:expire'); try { toast('They\u2019re being moved.'); } catch (e) {}
  fl.tries = (fl.tries | 0) + 1; sqFolDrop('sq_riku'); sqRikuPlan(s); intFade(function () { W.dlg = false; cafGo('line'); AU.play('door', { gain: 0.6 }); try { sqRefresh(); } catch (e2) {} }); }
function sqRikuFound(i) { var s = sqState('sq_riku'), fl = s.fl; if (s.st !== 2 || s.item || !fl.f || fl.f[i] || W.busy || W.dlg) return; fl.f[i] = 1; fl.fol = fl.fol || []; var nm = i ? 'rs_jun' : 'rs_taro'; fl.fol.push(nm); var both = fl.f[0] && fl.f[1]; save();
  var q = (W.sqStu || []).filter(function (o) { return o.el && o.el.dataset.npc === nm; })[0]; if (q) { celLoop(q, nm + '_idle', q.cRow || 0, { ms: 300 }); var m = document.createElement('i'); m.className = 'wemo'; m.textContent = '\u2665'; q.el.appendChild(m); setTimeout(function () { m.remove(); }, 1000); try { actSay(q, i ? 'The crate\u2019s still sealed. I didn\u2019t touch Kurata\u2019s trays. I swear.' : 'You came! We were going to run. We couldn\u2019t.', 2200); } catch (e) {} }
  ev('world:sq:found:' + nm); setTimeout(function () { try { actSay(W.ryo, 'Stay with me. We\u2019re going.', 1500); } catch (e) {} }, 900);
  if (both) { sqPhSet('sq_riku', 1); setTimeout(function () { try { var a = W.sqFol && W.sqFol[0]; actSay(a ? a.s : W.aoi, 'We\u2019re moving\u2014don\u2019t stop!', 1600); } catch (e) {} }, 2300); }
  setTimeout(function () { try { sqFolSync(); sqRefresh(); } catch (e) {} }, 1300); }
/* ---- Yuto: talk Hoshi down ---- */
function sqYutoTalk() { var s = sqState('sq_yuto'), fl = s.fl; if (s.st !== 2 || s.item || W.busy || W.dlg) return; if (fl.talk) { sqYutoFollow(); return; }
  W.dlg = true; var P = bondPathKey(), HIT = SQ_YT[P] || SQ_YT.fierce; ev('world:sq:talk:open');
  var intro = !fl.seen ? [['', '<p class="dim">A first-year sits against the timing board, a stopwatch clutched in both hands. He doesn\u2019t look up.</p>'], ['ryo', 'Hey. We\u2019re here to get you out.', { mood: 'neutral' }]] : [['aoi', 'Again. Slower.', { mood: 'neutral' }]]; fl.seen = 1; save();
  scene(null, intro, function () { var opts = [[HIT.btn, function () { sqYutoHit(HIT); }, 'hot'], [SQ_YT.miss, function () { sqYutoMiss(); }, '']]; if (Math.random() < 0.5) opts.reverse(); dialog('<b>Talk Hoshi out</b><p class="dim">Say it the way that reaches him.</p>', opts); }); }
function sqYutoMiss() { ev('world:sq:talk:miss'); scene(null, [['ryo', SQ_YT.miss, { mood: 'neutral' }], ['rs_hoshi', SQ_YT.missRep, { mood: 'sad' }], ['aoi', 'Again. Slower.', { mood: 'neutral' }]], function () { sqYutoTalkAgain(); }); }
function sqYutoTalkAgain() { var P = bondPathKey(), HIT = SQ_YT[P] || SQ_YT.fierce, opts = [[HIT.btn, function () { sqYutoHit(HIT); }, 'hot'], [SQ_YT.miss, function () { sqYutoMiss(); }, '']]; if (Math.random() < 0.5) opts.reverse(); dialog('<b>Talk Hoshi out</b><p class="dim">Slower. Say it the way that reaches him.</p>', opts); }
function sqYutoHit(HIT) { var s = sqState('sq_yuto'), fl = s.fl; ev('world:sq:talk:hit:' + bondPathKey()); scene(null, [HIT.hit.concat([{ mood: 'neutral' }]), ['rs_hoshi', HIT.rep, { mood: 'happy' }]], function () { fl.talk = 1; save(); W.dlg = false; sqYutoFollow(); }); }
function sqYutoFollow() { var s = sqState('sq_yuto'), fl = s.fl; if (s.st !== 2 || s.item) return; fl.talk = 1; fl.fol = ['rs_hoshi']; save(); var q = (W.sqStu || []).filter(function (o) { return o.el && o.el.dataset.npc === 'rs_hoshi'; })[0]; if (q) { celLoop(q, 'rs_hoshi_idle', q.cRow || 0, { ms: 300 }); var m = document.createElement('i'); m.className = 'wemo'; m.textContent = '\u2665'; q.el.appendChild(m); setTimeout(function () { m.remove(); }, 1000); try { actSay(q, 'I\u2019m running\u2014tell Yuto I\u2019m running!', 1900); } catch (e) {} }
  sqPhSet('sq_yuto', 1); setTimeout(function () { try { sqFolSync(); sqRefresh(); } catch (e) {} }, 900); }
/* ---- the one fight per quest ---- */
function sqRikuExitFight() { var id = 'sq_riku', s = sqState(id); if (s.st !== 2 || s.item || s.fl.fought || W.busy || W.dlg) return; W.dlg = true; scene(null, [['', '<p class="dim">A possessed student steps out of the Lunch Line and blocks the way to the exit, tray raised like a shield.</p>'], ['aoi', 'Behind us, you two. Stay close.', { mood: 'neutral' }]], function () { W.dlg = false; fight(['bully4'], false, sqRushCtx({ dg: 'cafe', dgk: 'sq_exit', dgks: ['sq_exit'], dgm: W.inside && W.inside.id, sqItem: id })); }); }
function sqYutoLockerFight() { var id = 'sq_yuto', s = sqState(id); if (s.st !== 2 || s.item || s.fl.fought || W.busy || W.dlg) return; W.dlg = true; scene(null, [['', '<p class="dim">A possessed track captain steps out of the lockers, blocking the corridor to the bay door.</p>'], ['aoi', 'Keep him behind you, Ryo. Go.', { mood: 'neutral' }]], function () { W.dlg = false; fight(['bully1'], false, sqRushCtx({ dg: 'field', dgk: 'sq_lock', dgks: ['sq_lock'], dgm: W.inside && W.inside.id, sqFought: id })); }); }
/* a win: the guard is down; Kenta / Aya / Riku / Yuto each finish from here */
function sqFightWon(st) { var c = st && st.ctx, k = c && c.dgk; if (!k) return; var id = k === 'sq_mon' ? 'sq_aya' : k === 'sq_exit' ? 'sq_riku' : k === 'sq_lock' ? 'sq_yuto' : k === 'sq_bout' ? 'sq_kenta' : k === 'sq_drum' ? 'sq_aya' : ''; if (!id) return; var s = sqState(id); if (s.st !== 2) return; s.fl.fought = 1; save(); ev('world:sq:fought:' + id);
  if (k === 'sq_mon') { sqPhSet('sq_aya', 1); try { toast('He\u2019s down. Get to the stage.'); } catch (e) {} }
  if (k === 'sq_lock') { try { toast('Corridor clear. Keep walking.'); } catch (e) {} } }
function sqAyaFree() { var s = sqState('sq_aya'); if (s.st !== 2 || s.item || W.busy || W.dlg) return; sqGiveItem('sq_aya'); }
/* ---- room hooks ---- */
function sqFlowRoom(dg, k) { try {
  var D, s;
  if (dg === 'lib') { s = sqState('sq_kenta'); if (s.st === 2 && !s.item) { sqKentaListen(k); sqKentaBeat(); if (k === 'ante') sqPhSet('sq_kenta', 1); } }
  if (dg === 'art') { s = sqState('sq_aya'); if (s.st === 2 && !s.item) { if (k === 'stage') { s.fl.stage = 1; save(); sqPhSet('sq_aya', 1); } if (k === 'hall') sqMonSpawn('hall', ARTG.hall); } }
  if (dg === 'cafe') { s = sqState('sq_riku'); if (s.st === 2 && !s.item) { if (!W.sqTim) sqRikuStart(); } }
  if (dg === 'field') { s = sqState('sq_yuto'); if (s.st === 2 && !s.item && !W.sqYIn) W.sqYIn = 1; }
  sqFolSync(); } catch (e) { ev('world:sq:room:err:' + (e && e.message)); } }
function sqFlowExit() { try { var s = sqState('sq_riku'); if (s.st === 2 && !s.item && (s.fl.fol || (s.fl.f && (s.fl.f[0] || s.fl.f[1])))) { sqFolDrop('sq_riku'); sqRikuPlan(s); } if (W.sqTim) { W.sqTim = null; sqRikuHudOff(); }
  var y = sqState('sq_yuto'); if (y.st === 2 && !y.item && y.fl.fol) { sqFolDrop('sq_yuto'); y.fl.fol = null; save(); } W.sqYIn = 0; } catch (e) {} }
function sqFlowTick(dt) { var at = sqIn(); if (!at) return; var r = W.ryo; if (!r) return;
  sqFolTick(dt); sqRikuTick(dt);
  if (W.dlg || W.busy || W.cut || W.fading || W.runUp || W.dgFight) return;
  var now = performance.now();
  (W.sqStu || []).forEach(function (q) { if (!q.sqFree || !q.el || !q.el.isConnected) return; var d = Math.hypot(q.x - r.x, q.y - r.y); if (q.sqHit) { if (d > 170) q.sqHit = 0; return; } if (d <= 92) { q.sqHit = 1; ev('world:sq:near:' + q.el.dataset.npc); try { q.sqFree(); } catch (e) { ev('world:sq:free:err:' + e.message); } } });
  /* guard zones: the one fight triggers when you come within reach even if you skirt the guard */
  (W.sqProps || []).forEach(function (f) { if (!f || !f.sqt || !f.sqt.sqzone || !f.el || !f.el.isConnected) return; if (now < (f.sqZT || 0)) return; var d = Math.hypot(f.x - r.x, f.y - r.y); if (d <= f.sqt.sqzone && d > 118 && f.sqt.fn) { f.sqZT = now + 5000; try { f.sqt.fn(); } catch (e) {} } });
  /* the escorts finish at the building door */
  var s = sqState('sq_riku'), y = sqState('sq_yuto');
  if (at[0] === 'cafe' && at[1] === 'line' && s.st === 2 && !s.item && s.fl.f && s.fl.f[0] && s.fl.f[1] && (W.sqFol || []).filter(function (f) { return f.id === 'sq_riku'; }).length === 2) { var ex = lw(CAFG.line, CAFG.line.doors.exit.at); if (Math.hypot(r.x - ex[0], r.y - ex[1]) < 200) { if (s.fl.fought) sqGiveItem('sq_riku'); else if (now > (W.sqXT || 0)) { W.sqXT = now + 5000; sqRikuExitFight(); } } }
  if (at[0] === 'field' && at[1] === 'bay' && y.st === 2 && !y.item && y.fl.fol && y.fl.fought && (W.sqFol || []).some(function (f) { return f.id === 'sq_yuto'; })) { var ey = lw(FLDG.bay, FLDG.bay.doors.exit.at); if (Math.hypot(r.x - ey[0], r.y - ey[1]) < 200) sqGiveItem('sq_yuto'); } }

var SQ_FOESX = {"lib:foyer":[[378,344]],"lib:hall":[[309,582],[514,609]],"lib:gallery":[[1071,383],[946,333]],"lib:ante":[[295,310]],"art:lobby":[[1015,595]],"art:clay":[[642,658]],"art:hall":[[471,408],[783,421]],"art:band":[[624,281]],"art:print":[[955,760]],"cafe:line":[[775,370],[355,670]],"cafe:kitchen":[[415,685],[1000,640]],"cafe:cooler":[[685,715]],"cafe:dock":[[805,685]],"cafe:dish":[[610,385]],"field:bay":[[955,745],[880,385]],"field:lockers":[[730,490],[145,610]],"field:track":[[508,571]],"field:booth":[[985,325]]};
Object.keys(SQ_FOESX).forEach(function (k) { var a = k.split(':'), G = { lib: LIBG, art: ARTG, cafe: CAFG, field: FLDG }[a[0]]; if (G && G[a[1]]) G[a[1]].foesX = SQ_FOESX[k]; });
/* hooks: room arrival, building exit, per-frame tick (inside dgFrame) */
var libGoRd = libGo; libGo = function (k, at) { var r = libGoRd.apply(this, arguments); sqFlowRoom('lib', k); return r; };
var artGoRd = artGo; artGo = function (k, at) { var r = artGoRd.apply(this, arguments); sqFlowRoom('art', k); return r; };
var cafGoRd = cafGo; cafGo = function (k, at) { var r = cafGoRd.apply(this, arguments); sqFlowRoom('cafe', k); return r; };
var fldGoRd = fldGo; fldGo = function (k, at) { var r = fldGoRd.apply(this, arguments); sqFlowRoom('field', k); return r; };
var intExitRd = intExit; intExit = function () { try { sqFlowExit(); } catch (e) {} return intExitRd.apply(this, arguments); };
var libLookRd = libLook; libLook = function (k, a) { var r = libLookRd.apply(this, arguments); try { var q = sqState('sq_kenta'); if (q.st === 2 && !q.item) sqKentaListen(k, 'spot'); } catch (e) {} return r; };
root.SIDEQ_API = { sqFlowTick: sqFlowTick, sqFlowRoom: sqFlowRoom, sqSig: sqSig, sqRefresh: sqRefresh, sqPropsSync: sqPropsSync, SQ_SPOT: SQ_SPOT, sqEssence: sqEssence, sqState: sqState, sqStart: sqStart, sqUnlock: sqUnlock, sqEnsureAll: sqEnsureAll, dgRefilled: dgRefilled, dgShouldSpawn: dgShouldSpawn, dgMarkRefill: dgMarkRefill, dgExitMaybeRefill: dgExitMaybeRefill, sqOnKill: sqOnKill, sqGiveItem: sqGiveItem, sqTalk: sqTalk, sqListHtml: sqListHtml, sqAfterFight: sqAfterFight, SQDEF: SQDEF, sqPaintMarks: sqPaintMarks, sqMigrate: sqMigrate, sqWipe: sqWipe };

