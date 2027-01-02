function partyCheer(lv) { if (W.cheerLv === lv) return; W.cheerLv = lv; ev('party:level:' + lv);
  var old = document.getElementById('plv'); if (old) old.remove();
  var e = document.createElement('div'); e.id = 'plv'; e.setAttribute('role', 'status');
  e.innerHTML = '<b>Party level up</b><span>Ryo and Aoi</span><em>Lv ' + lv + '</em>';
  (document.getElementById('world') || document.body).appendChild(e);
  requestAnimationFrame(function () { e.classList.add('on'); });
  if (root.AUDIO && root.AUDIO.partyChime) root.AUDIO.partyChime();
  setTimeout(function () { e.classList.remove('on'); setTimeout(function () { if (e.parentNode) e.remove(); }, 400); }, 2200);
}
root.partyCheer = partyCheer;
root.GK_CAP = { fierce: 'We finally clicked. Something had to break.', strategic: 'No signal needed. We already knew.', balanced: 'We gave him a chance. He should\u2019ve taken it.' };
/* Phone UI batch. Menu, journal, bag, crafting, quick bar, library door reach.
 * Loaded last, inside the world closure. Does not touch finisher or deck rules. */
HITEM.dress = { n: '20% Healing Dressing', pct: 0.2, ic: '\ud83e\ude79', rank: 2 };
var PH_MAT = { gauze: 'Clean Gauze', tape: 'Medical Tape', leaf: 'Mugwort Leaf', ginger: 'Ginger Root' };
var PH_MAT_D = {
  gauze: 'A dressing ingredient. Found in safe-room kits, wall kits and the nurse\u2019s cabinet.',
  tape: 'A dressing ingredient. Found in safe-room kits, wall kits and the nurse\u2019s cabinet.',
  leaf: 'A potion ingredient. Grown in the clinic\u2019s top-row pots from mugwort seed (Dr. Tsukikage sells it). She gives you the first one for the Kampo lesson.',
  ginger: 'A potion ingredient. Grown in the clinic\u2019s bottom-row pots from ginger seed (Dr. Tsukikage sells it). She gives you the first one for the Kampo lesson.'
};
/* menu-fixes 2.7 (Erik approved): Chapter 1 shows plain herb text, no Chapter 2 hints */
var PH_MAT_D1 = { leaf: 'A potion ingredient. A bitter, fragrant herb leaf.', ginger: 'A potion ingredient. A knob of fresh ginger root.' };
function phEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function phMatN(k) { var h = (typeof herbS === 'function') ? herbS() : (SAVE.herbs = SAVE.herbs || {}); if (h[k] == null) h[k] = 0; return h[k] | 0; }
function phMatAdd(k, n) { if ((n | 0) > 0 && (k === 'gauze' || k === 'tape') && typeof SAVE !== 'undefined' && SAVE && (SAVE.chapter | 0) === 2) { ev('world:c2gauze:block:' + k); return phMatN(k); } /* c2gauze (Ernest t4231u/t4235u): no gauze or tape from any Chapter 2 source */ var h = (typeof herbS === 'function') ? herbS() : (SAVE.herbs = SAVE.herbs || {}); h[k] = Math.max(0, (h[k] | 0) + (n | 0)); save(); ev('world:phone:mat:' + k + ':' + h[k]); return h[k]; }
function phStacks() { var m = {}; (SAVE.heal || []).forEach(function (k) { if (HITEM[k]) m[k] = (m[k] || 0) + 1; }); return m; }
function phCount(k) { return phStacks()[k] | 0; }
hSlots = function () { return 9999; };
bagBuy = function () { toast('The bag is not upgraded. It already holds every stack.'); ev('world:bag:up:retired'); };
root.FFF_BAGFULL = function () { return false; };
function phMigrate(raw) {
  if (SAVE.phBag === 1) return SAVE.phMig;
  var heal = Array.isArray(SAVE.heal) ? SAVE.heal.filter(function (k) { return HITEM[k]; }) : [];
  var counts = {}; heal.forEach(function (k) { counts[k] = (counts[k] || 0) + 1; });
  SAVE.heal = heal;
  var bagUp = (SAVE.bagUp | 0) || (raw && raw.bagUp | 0) || 0;
  SAVE.bagUp = bagUp;
  SAVE.phMig = { v: 1, kept: heal.length, counts: counts, bagUpIgnored: bagUp, note: 'Existing health items stayed in the bag as stacks. The slot cap and the Essence bag upgrade are retired. bagUp was not refunded and is ignored.' };
  SAVE.phBag = 1;
  if (!SAVE.qTrack && typeof qCur === 'function') { var q = qCur(); if (q && q.id) SAVE.qTrack = q.id; }
  save(); ev('world:phone:migrate:' + heal.length);
  return SAVE.phMig;
}
var loadPhone = load;
load = function () {
  var raw = null;
  try { raw = JSON.parse(localStorage.getItem('fff_world') || 'null'); } catch (e) {}
  var r = loadPhone();
  try { phMigrate(raw); } catch (e2) { ev('world:phone:migrate:err'); }
  return r;
};
/* v6564-craft: Ch1 street foes drop a material 8% of the time per foe (was 20%); Ch2 stays 4%. A first mini-boss win gives ONE material in
 * Chapter 1 (c2gauze: Ch2 minis give none). Bosses drop nothing. The kind balances the pair (whichever of gauze / tape you hold fewer of). */
var MAT_P_CH1 = 0.08, MAT_P_CH2 = 0.04;
function koDropKind(i, g, t) { if (root.FFF_MAT_KIND === 'gauze' || root.FFF_MAT_KIND === 'tape') return root.FFF_MAT_KIND; if (g == null) { g = phMatN('gauze'); t = phMatN('tape'); } if (g !== t) return g < t ? 'gauze' : 'tape'; return (i % 2) ? 'tape' : 'gauze'; }
var MAT_LAB = { gauze: 'Gauze', tape: 'Tape' };
/* tapefx (Ernest t4219u, settled since v6.5.36): gauze and tape NEVER get a centre '+1' pill or a toast, from any source (wall kits,
 * safe-room cabinets, the nurse cabinet restock and lesson, enemy drops, and any loot path added later). The only feedback is the
 * top-right chips (#wmats: phMatAdd -> matFlo bump + '+1' float). Enforced at the emitters (matPopShow, koQuietMats, cabTake, toast)
 * so a new caller cannot bring the pill back. Guard: tools/tapefx/check_tapefx.py; test: tools/tapefx/test_tapefx.py. */
var MAT_BADGE_ONLY = { gauze: 1, tape: 1 };
function matPopOk(k) { return !MAT_BADGE_ONLY[k]; }
root.FFF_MAT_BADGE_ONLY = MAT_BADGE_ONLY;
/* v6564-craft: Ryo carries at most DRESS_CAP crafted dressings. Crafting stops at the cap; extra materials stay as materials; a save with more keeps them. */
var DRESS_CAP = 5;
function dressRoom() { return Math.max(0, DRESS_CAP - phCount('dress')); }
var phCraftMax0 = phCraftMax;
phCraftMax = function (need) { var m = phCraftMax0(need); if (need && need[0] && need[0][0] === 'gauze') m = Math.min(m, dressRoom()); return m; };
/* the '+1 Gauze' / '+1 Tape' pill: small, top-centre, never blocks a tap, one CSS fade (no loop). It waits until the result screen is gone. */
function matPopShow(list) {
  list = (list || []).filter(matPopOk); if (!list.length) { ev('world:mat:nopop:badge'); return; } /* tapefx: gauze/tape are badge-only */
  var host = document.getElementById('world') || document.body, box = document.getElementById('wmatpop');
  if (!box) { box = document.createElement('div'); box.id = 'wmatpop'; host.appendChild(box); }
  list.slice(0, 4).forEach(function (k) { var e = document.createElement('i'); e.className = 'mp ' + k; e.textContent = '+1 ' + (MAT_LAB[k] || k); box.appendChild(e); setTimeout(function () { if (e.parentNode) e.remove(); }, 2300); });
  try { AU.play('place', { gain: 0.35 }); } catch (eA) {}
  ev('world:mat:pop:' + list.join(','));
}
function matPopFlush() { var q = W.matPopQ; if (q && q.length) q = W.matPopQ = q.filter(matPopOk); /* tapefx */ if (!q || !q.length) { W.matPopT = 0; return; } if (!W.on) { if ((W.matPopT = (W.matPopT | 0) + 1) > 120) { W.matPopQ = []; W.matPopT = 0; return; } setTimeout(matPopFlush, 500); return; } W.matPopQ = []; W.matPopT = 0; matPopShow(q); }
/* v6568-nodroppop (Erik t905u): enemy drops (street foes 'foe', first mini win 'mini', Ch1 + Ch2, herbs too) no longer show the centre '+1' pill;
 * phMatAdd's matFlo already fills and ticks the top-right chips (#wmats). Only non-enemy sources (the nurse cabinet restock) still queue the pill. */
var KO_DROP_NOPOP = { foe: 1, mini: 1, cabinet: 1 }; /* tapefx: the nurse cabinet restock is badge-only too */
function koQuietMats(list, why) { list.forEach(function (k) { phMatAdd(k, 1); }); ev('world:mat:drop:' + why + ':' + list.join(',')); if (KO_DROP_NOPOP[why]) { ev('world:mat:nopop:' + why); return; } list = list.filter(matPopOk); if (!list.length) { ev('world:mat:nopop:badge:' + why); return; } W.matPopQ = (W.matPopQ || []).concat(list); setTimeout(matPopFlush, W.on ? 120 : 500); } /* W.on is false while the battle result screen covers the world; matPopFlush re-arms every 500 ms until the world is back */
healDrops = function (st, res) { ev('world:heal:drop:none'); if (!st || !res) return; var ch = SAVE.chapter | 0; if (ch !== 1 && ch !== 2) return; if (st.boss || (st.ctx && st.ctx.c2boss)) return;
  var g = phMatN('gauze'), t = phMatN('tape');
  if (st.mini) { if (!res.firstMini || ch === 2) { if (ch === 2) ev('world:c2gauze:mini:nodrop'); return; } /* c2gauze (pt4245u): no first-win drop from Ch2 minis */ var n = ch >= 2 ? 2 : 1, got = []; for (var i = 0; i < n; i++) { var kk = koDropKind(i, g, t); got.push(kk); if (kk === 'gauze') g++; else t++; } if (n >= 2 && got[0] === got[1]) got[1] = got[0] === 'gauze' ? 'tape' : 'gauze'; koQuietMats(got, 'mini'); return; }
  var foes = (st.foes || []).length || 1, p = root.FFF_MAT_P != null ? root.FFF_MAT_P : (ch >= 2 ? MAT_P_CH2 : MAT_P_CH1), drop = [];
  for (var j = 0; j < foes; j++) { var r = root.FFF_MAT_ROLL != null ? root.FFF_MAT_ROLL : Math.random(); if (r < p) { var k2 = koDropKind(j, g, t); drop.push(k2); if (k2 === 'gauze') g++; else t++; } }
  if (drop.length) koQuietMats(drop, 'foe'); };
if (root.FFF_KO) root.FFF_KO.drop = healDrops;
qReward = function () {
  var ch1 = (SAVE.chapter | 0) < 3; /* v6564-craft: Chapter 1 hand-ins pay Bond XP only; no gauze, tape or bandages. c2gauze (Ernest t4235u): Chapter 2 too (the hs block adds the Kampo herbs after the lesson). Chapter 3 is unchanged. */
  if (!ch1) { phMatAdd('gauze', QREW.band); phMatAdd('tape', QREW.band); }
  var xp = STORY && STORY.BOND && STORY.BOND.XP.QUEST | 0, g = xp && STORY.bondGain && STORY.bond(SAVE).path ? STORY.bondGain(SAVE, xp, 'quest') : null;
  save(); hud(); ev('world:quest:reward:mats:' + (ch1 ? 0 : QREW.band) + ':' + xp);
  if (ch1) return (xp ? '+' + xp + ' Bond XP' : 'Done') + (g && g.up ? ' \u00b7 Lv up!' : '');
  return '+' + QREW.band + ' Clean Gauze \u00b7 +' + QREW.band + ' Medical Tape' + (xp ? ' \u00b7 +' + xp + ' XP' : '') + (g && g.up ? ' \u00b7 Lv up!' : '');
};
if (typeof rewardMain === 'function') rewardMain = function (id) {
  if (id === 'q_gouki' || id === 'q_ch1') return 'Chapter One finale \u2014 ' + (!window.FFF_DBL_ON || window.FFF_DBL_ON() ? 'the Shared Double Attack and ' : '') + 'the road to Chapter Two'; /* dualgate */
  if (id === 'q_nurse') return 'First aid + your first leads';
  var xp = (STORY && STORY.BOND && STORY.BOND.XP.QUEST) | 0;
  if ((SAVE.chapter | 0) < 3) return xp ? '+' + xp + ' Bond XP' : 'Story progress'; /* v6564-craft: no Chapter 1 material rewards; c2gauze: none in Chapter 2 either (herbs after the Kampo lesson, hs block) */
  return QREW.band + ' Clean Gauze and ' + QREW.band + ' Medical Tape' + (xp ? ' \u00b7 +' + xp + ' Bond XP' : '');
};
function phAsMats(list) {
  var out = [];
  (list || []).forEach(function (it) {
    if (it === 'gauze' || it === 'tape' || it === 'leaf' || it === 'ginger') out.push(it);
    else if (it === 'potion') { out.push('leaf'); out.push('ginger'); }
    else { out.push('gauze'); out.push('tape'); }
  });
  return out;
}
function phOpenKit(S, kit, id, evn) {
  if (!kit) return;
  if (S.kit[id] && !S.kit[id].length) { toast('This kit has already been emptied.'); ev(evn + id + ':empty'); return; }
  var left = S.kit[id] ? phAsMats(S.kit[id]) : phAsMats((root.FFF_SUP && root.FFF_SUP.kitCab[id]) ? root.FFF_SUP.safeGive(id, kit) : kit.give); /* v6565-supplyrooms: the safe-room kit piece comes from the per-save layout */
  var got = []; left.forEach(function (k) { phMatAdd(k, 1); got.push(k); });
  S.kit[id] = []; save(); W.tagSig = ''; hud(); AU.play('place');
  toast('First-aid kit: ' + got.map(function (k) { return PH_MAT[k] || k; }).join(', ') + '.');
  ev(evn + id + ':' + got.join(','));
}
libKit = function (id) { var R = LIBG[libRoom()]; phOpenKit(libS(), R && R.kit, id, 'world:lib:kit:'); };
if (typeof artKit === 'function') artKit = function (id) { phOpenKit(artS(), ARTG.kiln && ARTG.kiln.kit, id, 'world:art:kit:'); };
if (typeof cafKit === 'function') cafKit = function (id) { phOpenKit(cafS(), CAFG.staff && CAFG.staff.kit, id, 'world:cafe:kit:'); };
if (typeof fldKit === 'function') fldKit = function (id) { phOpenKit(fldS(), FLDG.coach && FLDG.coach.kit, id, 'world:field:kit:'); };
if (typeof gymKit === 'function') gymKit = function (id) { phOpenKit(gymS(), GYMG.annex && GYMG.annex.kit, id, 'world:gym:kit:'); };
var doorLip0 = doorLip, doorNear0 = doorNear;
doorLip = function (sp, x, y) { return doorLip0(sp, x, y); };
doorNear = function () { return doorNear0(); };
var intSpotAt0 = intSpotAt;
intSpotAt = function (x, y) {
  var sp = intSpotAt0(x, y);
  if (!sp || !W.inside) return sp;
  var D = INT[W.inside.id]; if (!(D && D.lib)) return sp;
  var hit = false;
  try { (typeof tagDefs === 'function' ? tagDefs() : []).forEach(function (t) { if (!/:n:/.test(t.key)) return; if (Math.hypot(x - t.x, y - t.y) < 78) hit = true; }); } catch (e) {}
  return hit ? null : sp;
};
var questTargets0 = questTargets;
questTargets = function (all) {
  var list = questTargets0(true);
  if (all) return list;
  var id = '';
  try { id = phTrackId(); } catch (e) { id = SAVE.qTrack || ''; }
  return list.filter(function (t) { return t && t.qid === id; });
};
function phSvg(d) { return '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8">' + d + '</svg>'; }
var PH_IC = {
  player: phSvg('<path d="M14 34c0-6 4-8 10-8s10 2 10 8"/><circle cx="24" cy="18" r="6"/><path d="M10 16c2-6 6-8 8-6M30 10c2-2 6 0 8 6"/>'),
  deck: phSvg('<rect x="12" y="10" width="16" height="22" rx="2"/><rect x="20" y="16" width="16" height="22" rx="2"/><path d="M28 22h6"/>'),
  equip: phSvg('<path d="M10 34l10-22 4 8 8-4-6 18z"/><path d="M30 12l8 4-10 20"/>'),
  bag: phSvg('<path d="M16 20h16v16H16z"/><path d="M20 20v-4a4 4 0 0 1 8 0v4"/><path d="M16 26h16"/>'),
  journal: phSvg('<path d="M12 10h18v28H12z"/><path d="M30 16c4 0 6 2 6 6v12"/>'),
  bond: phSvg('<path d="M16 22c0-4 8-4 8 2 0-6 8-6 8-2 0 8-8 12-8 12s-8-4-8-12z"/>'),
  codex: phSvg('<path d="M16 12h6v24h-6zM26 12h6v24h-6zM14 36h20"/>'),
  saves: phSvg('<path d="M14 10h16v28H14z"/><path d="M22 20v10M18 26l4 4 4-4"/>'),
  set: phSvg('<circle cx="24" cy="24" r="6"/><path d="M24 10v4M24 34v4M10 24h4M34 24h4M14 14l3 3M31 31l3 3M34 14l-3 3M17 31l-3 3"/>')
};
function phUseType(k) {
  if (k === 'later') { AU.play('tap'); toast('No third healing recipe is defined.'); return false; }
  if (typeof gkHealLocked === 'function' && gkHealLocked()) { AU.play('tap'); toast('Not during this.'); ev('world:heal:locked:gouki'); return false; }
  var i = (SAVE.heal || []).indexOf(k);
  if (i < 0) { AU.play('tap'); toast('None in the bag.'); return false; }
  return useHeal(i);
}
function phQuick() {
  var bg = $('#wbag'); if (!bg) return;
  var st = phStacks();
  var slots = [
    { k: 'dress', pct: '20%', n: st.dress | 0, label: '20% Healing Dressing' },
    { k: 'potion', pct: '25%', n: st.potion | 0, label: '25% Kampo Potion' },
    { k: 'later', lock: 1, label: 'Third recipe not defined' }
  ];
  bg.className = 'has phquick';
  bg.innerHTML = slots.map(function (s) {
    if (s.lock) return '<button type="button" class="phq lock" data-k="later" aria-label="' + s.label + '"><b>+</b></button>';
    return '<button type="button" class="phq' + (s.n ? '' : ' off') + '" data-k="' + s.k + '" aria-label="' + s.label + ', ' + s.n + ' in the bag"><i class="ic"><span>' + HITEM[s.k].ic + '</span></i><b>' + s.pct + '</b><em class="n">x' + s.n + '</em></button>';
  }).join('');
}
var hudPhone = hud;
hud = function () { hudPhone(); try { phQuick(); } catch (e) {} };
function phClose() {
  var o = $('#wpause'); if (o) { o.className = ''; o.innerHTML = ''; }
  W.paused = false; W.ptab = ''; try { root.FFF_FRZ_SETTLE('menu'); } catch (eS) {}
  setTimeout(function () { if (!$('#wdlg').classList.contains('on') && !(STORY && STORY.isOpen && STORY.isOpen()) && !W.cut && !(W.scr > 0)) W.dlg = false; }, 40); /* save-solid: a Menu opened mid-scene must not unlock input on Close */
}
root.FFF_PHONE_BRIDGE = { /* GG-259 phone binder: lets the binder overlay (outside this closure) reuse the phone Menu close / Back */
  close: function () { phClose(); },
  home: function () { try { pause('home'); } catch (e) { phClose(); } },
  hold: function () { W.paused = true; W.dlg = true; },
  state: function () { return { paused: !!W.paused, dlg: !!W.dlg, ptab: W.ptab || '' }; },
  sfx: function (n) { try { AU.play(n); } catch (e) {} },
  ev: function (n) { try { ev(n); } catch (e) {} }
};
function phScrollSave() { var b = document.querySelector('#wpause .ph-body'); if (b) { W.phScroll = W.phScroll || {}; W.phScroll[W.ptab || 'home'] = b.scrollTop; } }
function phScrollBack() { var b = document.querySelector('#wpause .ph-body'); var y = W.phScroll && W.phScroll[W.ptab]; if (b && y) b.scrollTop = y; }
function phWho() { return (W.pch === 'aoi' || W.pch === 'ryo') ? W.pch : (SAVE.act === 'aoi' ? 'aoi' : 'ryo'); }
function phSp(ch) { if (ch === SAVE.act) return SAVE.sp | 0; var c = SAVE.chars && SAVE.chars[ch]; return c && c.sp != null ? c.sp | 0 : 0; }
function phFace(ch) { return '<i class="ph-port" style="' + faceCss(ch, 74) + '"></i>'; }
var pause0 = pause;
function phLegacy(tab, back) {
  W.phBack = back || 'home';
  pause0(tab);
  var o = $('#wpause'); if (!o) return;
  o.classList.add('ph-legacy');
  var tabs = o.querySelector('.ptabs'); if (tabs) tabs.remove();
  var foot = o.querySelector('.pfoot'); if (foot) foot.remove();
  var ph = o.querySelector('.ph');
  var title = { map: 'Map', set: 'Settings', saves: 'Saves', codex: 'Codex' }[tab] || 'Menu';
  if (ph) {
    ph.innerHTML = '<button type="button" class="ph-back">Back</button><b>' + title + '</b>';
    ph.querySelector('.ph-back').onclick = function (e) {
      e.stopPropagation(); AU.play('ui_back');
      if (W.phFrom === 'hud' && tab === 'map') { W.phFrom = ''; phClose(); return; }
      pause(W.phBack || 'home');
    };
  }
}
function phRows() {
  if (typeof sqEnsureAll === 'function') sqEnsureAll();
  if (typeof qEnsure === 'function') qEnsure();
  return (typeof mainQuestRows === 'function' ? mainQuestRows('active') : []).concat(typeof sideRows === 'function' ? sideRows('active') : []);
}
function phTrackId() {
  var rows = phRows(), ids = rows.map(function (r) { return r.id; });
  if (SAVE.qTrack && ids.indexOf(SAVE.qTrack) >= 0) return SAVE.qTrack;
  var q = typeof qCur === 'function' ? qCur() : null;
  if (q && ids.indexOf(q.id) >= 0) return q.id;
  return ids[0] || '';
}
function phObj(o) {
  var step = '';
  (o.steps || []).some(function (s) { if (!s[1]) { step = s[0]; return true; } return false; });
  return step || o.prog || '';
}
function phJournal() {
  var tab = W.jtab === 'done' ? 'done' : 'progress', track = phTrackId(), rows = phRows();
  var h = '<div class="ph-tabs" role="tablist"><button type="button" data-a="jtab" data-s="progress"' + (tab === 'progress' ? ' class="on"' : '') + '>In progress</button><button type="button" data-a="jtab" data-s="done"' + (tab === 'done' ? ' class="on"' : '') + '>Completed</button></div>';
  if (tab === 'done') {
    var done = (typeof doneStoryRows === 'function' ? doneStoryRows() : []).concat(typeof sideRows === 'function' ? sideRows('done') : []);
    if (!done.length) h += '<p class="dim">No completed quests yet.</p>';
    done.forEach(function (r) {
      var o = typeof questDetail === 'function' ? questDetail(r.id) : { n: r.n, kind: r.kind, reward: '' };
      h += '<article class="jmini"><span class="badge ' + (o.kind === 'side' ? 'side' : '') + '">' + (o.kind === 'side' ? 'Side quest' : 'Main story') + '</span><h3>' + phEsc(o.n || r.n) + '</h3><p>\u2713 Completed</p>' + (o.reward ? '<p class="dim">' + phEsc(o.reward) + '</p>' : '') + '</article>';
    });
    h += phJumps();
    return h;
  }
  if (!rows.length) { h += '<p>No quests in progress.</p>' + phJumps(); return h; }
  var ordered = rows.slice().sort(function (a, b) { if (a.id === track) return -1; if (b.id === track) return 1; if (a.kind !== b.kind) return a.kind === 'main' ? -1 : 1; return 0; });
  var top = ordered[0];
  ordered.forEach(function (r, idx) {
    var o = questDetail(r.id), mine = r.id === track || (idx === 0 && r.id === top.id && r.id === track);
    if (r.id === track) {
      h += '<article class="jcard" data-q="' + r.id + '"><div class="badges"><span class="badge ' + (o.kind === 'side' ? 'side' : '') + '">' + (o.kind === 'side' ? 'Side quest' : 'Main story') + '</span><span class="badge track">Tracking</span></div><h2>' + phEsc(o.n) + '</h2><p class="dim">NEXT OBJECTIVE</p><p class="obj">' + phEsc(phObj(o)) + '</p><p>Location: ' + phEsc(o.loc || '') + '</p><ul class="chk">' + (o.steps || []).map(function (s) { return '<li class="' + (s[1] ? 'ok' : 'now') + '">' + phEsc(s[0]) + '</li>'; }).join('') + '</ul><details class="story"><summary>Story details</summary><p>' + phEsc(o.prog || '') + (o.giver ? ' Giver: ' + phEsc(o.giver) + '.' : '') + (o.reward ? ' Reward: ' + phEsc(o.reward) + '.' : '') + '</p></details><button type="button" class="ph-cta" data-a="showmap" data-q="' + r.id + '">Show on map</button></article>';
      if (ordered.length > 1) h += '<h3>Other quests</h3>';
    } else {
      h += '<article class="jmini"><span class="badge ' + (o.kind === 'side' ? 'side' : '') + '">' + (o.kind === 'side' ? 'Side quest' : 'Main story') + '</span><h3>' + phEsc(o.n) + '</h3><p>Next: ' + phEsc(phObj(o)) + '</p><p>Location: ' + phEsc(o.loc || '') + '</p><button type="button" class="ph-cta" data-a="track" data-q="' + r.id + '">Track quest</button></article>';
    }
  });
  h += phJumps();
  return h;
}
function phJumps() {
  var h = '';
  if (typeof goukiDown === 'function' && goukiDown() && typeof c2On === 'function' && !c2On()) h += '<button type="button" class="ph-go" data-a="ch2go">Continue to Chapter Two</button>';
  if (SAVE.ch2 && typeof WD !== 'undefined' && WD.c3 && typeof chN === 'function' && chN() !== 3) h += '<button type="button" class="ph-go" data-a="ch3go">Continue to Chapter Three</button>';
  if (typeof goukiDown === 'function' && goukiDown()) h += '<button type="button" class="ph-go" data-a="ngplus">New Game Plus</button>';
  return h;
}
function phPlayer() {
  var ch = phWho(), X = STORY && STORY.bondBar ? STORY.bondBar(SAVE) : { lv: playerLv(), at: 0, need: 1, frac: 0 };
  var h = '<div class="who-row"><div class="ph-switch" role="tablist"><button type="button" data-a="pch" data-ch="ryo"' + (ch === 'ryo' ? ' class="on"' : '') + '>Ryo</button><button type="button" data-a="pch" data-ch="aoi"' + (ch === 'aoi' ? ' class="on"' : '') + '>Aoi</button></div>' + phFace(ch) + '</div>';
  h += '<p class="dim">Name</p><h2 style="margin:0;font:700 42px/1 Georgia,serif">' + CNAME[ch] + '</h2><p class="dim">' + SURNAME[ch] + (ch === SAVE.act ? ' \u00b7 Lead' : ' \u00b7 Partner') + '</p>';
  h += '<div class="ph-lv"><b>' + (X.lv || playerLv()) + '</b><span><small>Bond XP ' + (X.at | 0) + ' / ' + (X.need | 0) + ((STORY && STORY.bond && STORY.BOND && STORY.bond(SAVE).path) ? ' \u00b7 ' + STORY.BOND.N[STORY.bond(SAVE).path] : '') + '</small><i class="bar"><i style="width:' + Math.round((X.frac || 0) * 100) + '%"></i></i></span></div>';
  h += '<div class="vit"><p><b>HP</b><em>' + SAVE.hp + ' / ' + MAXHP + '</em></p><i class="bar hp"><i style="width:' + Math.round(SAVE.hp / MAXHP * 100) + '%"></i></i><p><b>Spirit</b><em>' + phSp(ch) + ' / ' + SPMAX + '</em></p><i class="bar"><i style="width:' + Math.round(phSp(ch) / SPMAX * 100) + '%"></i></i></div>'; try { if (typeof aptHtml === 'function') h += aptHtml(ch); } catch (eA) {} /* v6.5.15 Aptitude */
  h += '<h3>Equipped effects</h3>';
  var any = false;
  ['head', 'acc'].forEach(function (s) {
    var id = gearEq(s, ch); if (!id || !GEAR[id]) return; any = true;
    h += '<div class="fx"><span><small>' + (s === 'head' ? 'Headwear' : 'Accessory') + '</small><b>' + phEsc(GEAR[id].n) + '</b><small>Equipped by ' + CNAME[ch] + '</small><small>' + phEsc(GEAR[id].fx) + '</small></span></div>';
  });
  var of4 = typeof ofEq === 'function' && ofSlotOpen() ? ofEq(ch) : null; /* menu-fixes 1.4: the Chapter 2 outfit */
  if (of4) { any = true; h += '<div class="fx"><span><small>Outfit</small><b>' + phEsc((typeof OF_N !== 'undefined' && OF_N[of4]) || of4) + '</b><small>Worn by ' + CNAME[ch] + '</small><small>Changes how ' + CNAME[ch] + ' looks. No stat change.</small></span></div>'; }
  if (!any) h += '<p class="dim">Nothing equipped. Effects show here when a piece is worn.</p>';
  if (SAVE.sodaOn && SAVE.sodaK && SODA_K[SAVE.sodaK]) h += '<div class="fx"><span><b>' + SODA_K[SAVE.sodaK].n + ' soda</b><small>' + phEsc(SODA_K[SAVE.sodaK].fx) + '. Not a heal. One soda works at a time.</small></span></div>';
  h += '<button type="button" class="ph-cta" data-a="go" data-s="equip">View equipment</button>';
  return h;
}
function phGearBits(slot, ch) {
  var g = gearS(), mine = Object.keys(GEAR).filter(function (id) { return GEAR[id].slot === slot && g.own[id]; });
  var cur = gearEq(slot, ch), open = W.phEq && W.phEq.open === slot, label = slot === 'head' ? 'HEADWEAR' : 'ACCESSORY';
  var h = '<section class="ph-sec"><button type="button" class="hd" data-a="gopen" data-s="' + slot + '">' + label + '<span>' + (open ? '\u25b4' : '\u25be') + '</span></button>';
  if (!cur && !mine.length) h += '<p>' + (slot === 'head' ? 'No headwear equipped' : 'No accessory equipped') + '</p><p class="dim">None in the bag yet.</p>';
  else if (!cur) h += '<p>' + (slot === 'head' ? 'No headwear equipped' : 'No accessory equipped') + '</p><button type="button" class="ph-use" data-a="gopen" data-s="' + slot + '">Choose ' + (slot === 'head' ? 'headwear' : 'accessory') + '</button>';
  else { /* v6.5.85 acc-off: no Look On/Off */
    h += '<div class="fx">' + (gearImg(cur) || '') + '<span><b>' + phEsc(GEAR[cur].n) + '</b><small>' + phEsc(GEAR[cur].fx) + '</small></span></div>';
    h += '<div class="eqacts"><button type="button" data-a="guneq" data-s="' + slot + '">Unequip</button></div>'; }
  if (open) {
    if (!mine.length) h += '<p class="dim">No pieces of this kind are in the bag.</p>';
    mine.forEach(function (id) {
      var G = GEAR[id], on = cur === id, wearer = ['ryo', 'aoi'].filter(function (k) { return gearEq(slot, k) === id; });
      var who = wearer.length ? 'Equipped by ' + wearer.map(function (k) { return CNAME[k]; }).join(' & ') : 'In bag \u00b7 Not equipped';
      h += '<button type="button" class="grow' + ((W.phEq && W.phEq.sel === id) ? ' sel' : '') + '" data-a="gsel" data-s="' + slot + '" data-g="' + id + '">' + (gearImg(id) || '') + '<span><b>' + phEsc(G.n) + '</b><small>' + who + '</small><small>' + phEsc(G.fx) + '</small></span>' + (on && wearer.indexOf(ch) >= 0 ? '<em class="eq">Equipped</em>' : '') + '</button>';
    });
    var sel = W.phEq && W.phEq.sel && GEAR[W.phEq.sel] && GEAR[W.phEq.sel].slot === slot ? W.phEq.sel : '';
    if (sel) h += phGearAct(slot, sel, ch);
  }
  return h + '</section>';
}
function phGearAct(slot, id, ch) {
  var G = GEAR[id], on = gearEq(slot, ch) === id, oth = other(ch), taken = gearEq(slot, oth) === id, cur = gearEq(slot, ch);
  if (on) return '<p class="dim">Equipped on ' + CNAME[ch] + '.</p>';
  if (!taken) return '<button type="button" class="ph-cta" data-a="equip" data-s="' + slot + '" data-g="' + id + '">Equip on ' + CNAME[ch] + '</button>';
  var lines = [];
  if (cur && GEAR[cur]) lines.push('<li class="loss">' + CNAME[ch] + ' loses ' + phEsc(GEAR[cur].sh || GEAR[cur].fx) + '.</li>');
  lines.push('<li class="gain">' + CNAME[ch] + ' gains ' + phEsc(G.sh || G.fx) + '.</li>');
  lines.push('<li class="loss">' + CNAME[oth] + ' loses ' + phEsc(G.sh || G.fx) + '.</li>');
  if (cur && GEAR[cur]) lines.push('<li>' + phEsc(GEAR[cur].n) + ' return to the bag.</li>');
  return '<div class="ph-for"><b>For ' + CNAME[ch] + '</b><p>Current: ' + (cur && GEAR[cur] ? phEsc(GEAR[cur].n) : 'empty') + '</p><p>Selected: ' + phEsc(G.n) + '</p><ul>' + lines.join('') + '</ul><button type="button" class="ph-cta" data-a="transfer" data-s="' + slot + '" data-g="' + id + '">Transfer from ' + CNAME[oth] + '</button></div>';
}
function phEquipAsk(slot, id, ch) {
  var G = GEAR[id], cur = gearEq(slot, ch), oth = other(ch), lines = [];
  if (cur && GEAR[cur]) lines.push('<li class="loss">' + CNAME[ch] + ' loses ' + phEsc(GEAR[cur].sh || GEAR[cur].fx) + '.</li>');
  lines.push('<li class="gain">' + CNAME[ch] + ' gains ' + phEsc(G.sh || G.fx) + '.</li>');
  lines.push('<li class="loss">' + CNAME[oth] + ' loses ' + phEsc(G.sh || G.fx) + '.</li>');
  if (cur && GEAR[cur]) lines.push('<li>' + phEsc(GEAR[cur].n) + ' return to the bag.</li>');
  var o = $('#wpause'); if (o) o.className = ''; W.paused = false;
  dialog('<b>Confirm transfer</b><p>' + phEsc(G.n) + ': ' + CNAME[oth] + ' \u2192 ' + CNAME[ch] + '</p><ul class="ph-cons">' + lines.join('') + '</ul>', [
    ['Cancel', function () { pause('equip'); }],
    ['Confirm transfer', function () { gearSet(slot, id, ch); toast(G.n + ' equipped on ' + CNAME[ch] + '.'); W.phEq.sel = id; W.phEq.flash = id; pause('equip'); }, 'hot ph-ok']
  ]);
}
function ofSlotOpen() {
  if (SAVE.chapter >= 2) return true;
  try { if (typeof OF_KEYS !== 'undefined' && typeof ofOwned === 'function' && OF_KEYS.some(ofOwned)) return true; } catch (e0) {}
  return false;
}
function dollArt(ch) {
  var key = ch === 'aoi' ? 'aoi_blade' : 'ryo_plain';
  var of = typeof ofEq === 'function' && ofSlotOpen() ? ofEq(ch) : null; /* menu-fixes 3.1: the equipped outfit's art, the uniform art as the fallback */
  if (of) { /* GG-290 QC: a non-default Ch2+ outfit keeps its existing outfit-aware art (never overridden by the default Retina pose) */
    if (IMG['cb_' + ch + '_' + of + '_' + key]) return IMG['cb_' + ch + '_' + of + '_' + key];
    return IMG[key] || '';
  }
  return 'assets/menu-poses/' + (ch === 'aoi' ? 'aoi_equip_fullbody.webp' : 'ryo_equip_fullbody.webp'); /* default outfit: keyed transparent Retina full-body pose */
}
/* menu-fixes 3.2: outfit tile thumbnail (outfit art where it exists, otherwise a clean hanger tile) */
function ofThumb(ch, k) { var key = ch === 'aoi' ? 'aoi_blade' : 'ryo_plain', u = IMG['cb_' + ch + '_' + k + '_' + key]; return u ? '<span class="of-th"><img src="' + u + '" alt=""></span>' : '<span class="of-th none"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 15a4 4 0 1 1 4-4M24 15v4L7 31c-2 1.5-1 4 1.5 4h31c2.5 0 3.5-2.5 1.5-4L24 19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'; }
function phEquip() {
  var ch = phWho(), sel, cur, G, ac, ping, sheet, mine, h, locked;
  W.phEq = W.phEq || {};
  if (!W.phEq.selSlot) W.phEq.selSlot = W.phEq.open || 'head';
  sel = W.phEq.selSlot;
  sheet = !!W.phEq.sheet && (sel === 'head' || sel === 'acc' || sel === 'tm');
  h = '<div class="doll' + (sheet ? ' sheet-on' : '') + '">';
  h += '<div class="doll-tabs" role="tablist">';
  ['ryo', 'aoi'].forEach(function (k) {
    h += '<button type="button" data-a="pch" data-ch="' + k + '"' + (k === ch ? ' class="on"' : '') + '>' +
      '<i class="ph-port" style="' + faceCss(k, 40) + '"></i><span><b>' + CNAME[k].toUpperCase() + '</b></span></button>'; /* v6.7.14 fix2: Equipment tabs read RYO / AOI only (no Lead / Partner) */
  });
  h += '</div>';
  h += '<div class="doll-stage ' + ch + '"><div class="doll-art" style="background-image:url(' + dollArt(ch) + ')"></div>';
  [['head', 'HEAD'], ['acc', 'ACC'], ['tm', 'OUTFIT']].forEach(function (sl) {
    var s = sl[0], lab = sl[1], on = sel === s, filled = false, inner = '', lock = false;
    ping = hasNewGear(s);
    if (s === 'tm') {
      lock = !ofSlotOpen();
      filled = !lock && typeof ofEq === 'function' && ofEq(ch);
      inner = lock ? '<span class="plus" aria-hidden="true"></span>' : (filled ? '<span class="plus">+</span>' : '<span class="plus">+</span>');
    } else {
      cur = gearEq(s, ch); filled = !!cur;
      inner = filled ? (gearIco(cur, '') ) : '<span class="plus">+</span>';
    }
    h += '<button type="button" class="dslot ' + s + (on ? ' on' : '') + (filled ? ' filled' : '') + (lock ? ' lock' : '') +
      '" data-a="gopen" data-s="' + s + '">' + inner + '<span class="lab">' + lab + '</span>' +
      (ping && !lock ? '<i class="gping" aria-label="New"></i>' : '') + '</button>';
  });
  h += '</div>';
  /* detail card */
  if (sel === 'tm') {
    locked = !ofSlotOpen();
    h += '<div class="doll-card"><div class="ico' + (locked ? ' lock' : '') + '"><span class="plus">' + (locked ? '' : '+') + '</span></div><div><small class="k">OUTFIT</small><b>' +
      (locked ? 'Locked' : (typeof ofEq === 'function' && ofEq(ch) ? 'Equipped' : 'Empty')) + '</b><p>' +
      (locked ? 'Outfits unlock later.' : 'Wardrobe pieces you own.') + '</p></div></div>';
  } else {
    cur = gearEq(sel, ch); G = cur && GEAR[cur];
    h += '<div class="doll-card"><div class="ico">' + (G ? gearIco(cur, '') : '<span class="plus">+</span>') + '</div><div><small class="k">' +
      (sel === 'head' ? 'HEADWEAR' : 'ACCESSORY') + '</small><b>' + (G ? phEsc(G.n) : 'Empty') + '</b><p>' +
      (G ? phEsc(G.sh || G.fx) : (sel === 'head' ? 'No headwear equipped' : 'No accessory equipped')) + '</p></div></div>';
  }
  if (sheet) {
    if (sel === 'tm') {
      h += '<div class="doll-sheet" id="dollSheet"><button type="button" class="grab" data-a="gshut" aria-label="Close"></button><button type="button" class="ds-close" data-a="gshut" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button><h3>Outfit</h3>'; /* menu-fixes 3.3 */
      if (!ofSlotOpen()) h += '<p class="ds-empty">Outfits unlock later.</p>';
      else {
        h += '<div class="ds-grid">';
        (typeof OF_KEYS !== 'undefined' ? OF_KEYS : []).forEach(function (k) {
          if (typeof ofOwned === 'function' && !ofOwned(k)) return;
          var on = typeof ofEq === 'function' && ofEq(ch) === k;
          h += '<button type="button" class="dtile oft' + (on ? ' sel' : '') + '" data-a="ofeq" data-o="' + k + '">' + ofThumb(ch, k) + '<b>' + phEsc(OF_N[k] || k) + '</b><small class="of-d">' + phEsc(typeof ofDescFor === 'function' ? ofDescFor(k, ch) : ((typeof OF_D !== 'undefined' && OF_D[k]) || '')) + '</small><small class="of-s">' + (on ? 'Equipped' : 'In the locker') + '</small>' + (on ? '<i class="eq">Equipped</i>' : '') + '</button>'; /* menu-fixes 3.2: locked outfits stay hidden (no names) */
        });
        h += '</div><div class="ds-foot"><button type="button" class="ph-cta" data-a="ofeq" data-o="">School uniform</button></div>';
      }
      h += '</div>';
    } else {
      mine = Object.keys(GEAR).filter(function (id) { return GEAR[id].slot === sel && gearS().own[id]; });
      cur = gearEq(sel, ch);
      if (!W.phEq.sel || (GEAR[W.phEq.sel] && GEAR[W.phEq.sel].slot !== sel)) W.phEq.sel = cur || mine[0] || '';
      h += '<div class="doll-sheet" id="dollSheet"><button type="button" class="grab" data-a="gshut" aria-label="Close"></button><button type="button" class="ds-close" data-a="gshut" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></button><h3>' + /* menu-fixes 3.3 */
        (sel === 'head' ? 'Headwear' : 'Accessories') + '</h3>';
      if (!mine.length) h += '<p class="ds-empty">No pieces of this kind are in the bag.</p>';
      else {
        h += '<div class="ds-grid">';
        mine.forEach(function (id) {
          var Gg = GEAR[id], on = cur === id, neu = !!(W.phEq.flashNew && W.phEq.flashNew[id]) || (typeof gearIsNew === 'function' && gearIsNew(id));
          h += '<button type="button" class="dtile' + (W.phEq.sel === id ? ' sel' : '') + (neu ? ' neu' : '') + '" data-a="gsel" data-g="' + id + '" data-s="' + sel + '">' +
            (neu ? '<i class="new">NEW</i>' : '') +
            (on ? '<i class="eq">Equipped</i>' : (neu && cur && cur !== id ? '<i class="up" aria-label="Upgrade"></i>' : '')) +
            gearIco(id, '') + '<b>' + phEsc(Gg.n) + '</b><small>' + phEsc(Gg.sh || Gg.fx) + '</small></button>';
        });
        h += '</div>';
      }
      h += '<div class="ds-foot">' + (W.phEq.sel && GEAR[W.phEq.sel] ? phGearAct(sel, W.phEq.sel, ch) : '') +
        (cur && GEAR[cur] && W.phEq.sel === cur ? '<div class="eqacts"><button type="button" data-a="guneq" data-s="' + sel + '">Unequip</button></div>' : '') +
        '</div></div>';
    }
  }
  h += '</div>';
  return h;
}

function phItemRows() {
  var st = phStacks(), order = ['dress', 'bandage', 'potion', 'candy'].concat(Object.keys(st));
  var seen = {}, heals = [];
  order.forEach(function (k) { if (seen[k] || !st[k] || !HITEM[k]) return; seen[k] = 1; heals.push(k); });
  return heals;
}
function phItems() {
  W.phSel = W.phSel || '';
  var h = '<div class="ph-sheet"><h3 class="sec-h">Items</h3>', heals = phItemRows(), st = phStacks();
  if (!heals.length && !sodaN()) h += '<p class="dim">No items yet.</p>';
  heals.forEach(function (k) {
    var H = HITEM[k];
    h += '<button type="button" class="item' + (W.phSel === k ? ' on' : '') + '" data-a="isel" data-k="' + k + '"><span><b>' + H.ic + ' ' + phEsc(H.n) + '</b><small>Restores ' + Math.round(H.pct * 100) + '% max HP' + (k === 'potion' && (SAVE.chapter | 0) >= 2 ? ' (35% on a Fine drink)' : '') + (k === 'candy' ? ', full HP on a mini-game win' : '') + '. Used from the bag.</small></span><em class="ct">x' + st[k] + '</em></button>'; /* v6.5.63-eat */
  });
  Object.keys(SODAS).forEach(function (k) {
    if (!(SAVE.soda[k] > 0)) return;
    h += '<button type="button" class="item' + (W.phSel === 'soda:' + k ? ' on' : '') + '" data-a="isel" data-k="soda:' + k + '"><span><b>\ud83e\udd64 ' + phEsc(SODAS[k]) + '</b><small>+5 Spirit. \u00a53. Drunk on the map.</small></span><em class="ct">x' + (SAVE.soda[k] | 0) + '</em></button>';
  });
  var ub3 = phUseBar(); if (ub3) h += '<div class="ph-usebar">' + ub3 + '</div>'; /* menu-fixes 2.3: sticky, clear of the iOS home bar */
  if (SAVE.sota && SAVE.sota.kbKey) h += '<h3 class="sec-h">Key items</h3><div class="item keyitem" data-k="kb_broken"><span><b>\ud83c\udfae Sota\u2019s Kitsune BOY (broken)</b><small>' + (SAVE.hh && SAVE.hh.cracked ? 'Cracked across the screen now. Tap to look.' : 'Taped corners. The screen won\u2019t come on.') + '</small></span></div>'; /* W2B */
  var g = gearS(), own = Object.keys(GEAR).filter(function (id) { return g.own[id]; });
  if (own.length) {
    h += '<h3 class="sec-h">Equipment</h3>';
    own.forEach(function (id) {
      var wearer = ['ryo', 'aoi'].filter(function (c) { return gearEq(GEAR[id].slot, c) === id; });
      h += '<button type="button" class="item" data-a="go" data-s="equip"><span><b>' + phEsc(GEAR[id].n) + '</b><small>' + phEsc(GEAR[id].fx) + '</small><small>' + (wearer.length ? 'Equipped by ' + wearer.map(function (c) { return CNAME[c]; }).join(' & ') : 'In bag \u00b7 Not equipped') + '</small></span></button>';
    });
  }
  var mats = ['gauze', 'tape', 'leaf', 'ginger'].filter(function (k) { return phMatN(k) > 0; });
  if (mats.length) {
    h += '<h3 class="sec-h">Materials</h3>';
    mats.forEach(function (k) { h += '<div class="item"><span><b>' + phEsc(PH_MAT[k]) + '</b><small>' + phEsc(((SAVE.chapter | 0) < 2 && PH_MAT_D1[k]) || PH_MAT_D[k]) + '</small></span><em class="ct">x' + phMatN(k) + '</em></div>'; });
  }
  if ((typeof chN === 'function' ? chN() : (SAVE.chapter | 0) || 1) === 1) h += '<p class="dim">Vending food is eaten at the machine: \u00a5' + FOOD.cost + ', +' + Math.round(FOOD.pct * 100) + '% HP, on the spot. It is not stored. Sodas are \u00a5' + SODA.cost + ' and restore +5 Spirit on the map.</p>';
  return h + '</div>';
}
function phUseBar() {
  var k = W.phSel || '';
  if (k.indexOf('soda:') === 0) {
    var sk = k.slice(5), dis = !(SAVE.soda[sk] > 0) || SAVE.sodaOn;
    return '<button type="button" class="ph-use" data-a="drink" data-k="' + sk + '"' + (dis ? ' disabled' : '') + '>' + (SAVE.sodaOn ? 'A soda is already working' : 'Drink soda') + '</button>';
  }
  if (HITEM[k]) {
    var hdis = !(phStacks()[k] > 0) || SAVE.hp >= MAXHP;
    return '<button type="button" class="ph-use" data-a="use" data-k="' + k + '"' + (hdis ? ' disabled' : '') + '>' + (SAVE.hp >= MAXHP ? 'HP is full' : 'Use ' + HITEM[k].n) + '</button>';
  } /* v6.5.63-eat */
  return '';
}
function phCraftMax(need) { var m = 99; need.forEach(function (n) { m = Math.min(m, Math.floor(phMatN(n[0]) / n[1])); }); return m; }
function phCraft() {
  W.phQty = W.phQty || { dress: 1, potion: 1 };
  var ch2 = typeof c2On === 'function' && c2On();
  var recs = [
    { id: 'dress', n: '20% Healing Dressing', pct: 20, need: [['gauze', 1], ['tape', 1]], out: 'dress', ok: !!(SAVE.craft && SAVE.craft.dress), note: (SAVE.craft && SAVE.craft.dress) ? 'Nurse Shiraishi taught this. 1 Clean Gauze + 1 Medical Tape.' : 'No recipe yet. The nurse teaches this from her cabinet.' },
    { id: 'potion', n: 'Kampo Potion', pct: 25, need: [['leaf', 1], ['ginger', 1]], out: 'potion', ok: !!(SAVE.craft && SAVE.craft.potion), note: (SAVE.craft && SAVE.craft.potion) ? 'Dr. Tsukikage taught this. 1 Mugwort Leaf + 1 Ginger Root.' : 'No recipe yet. Dr. Tsukikage teaches it in Chapter 2.' }
  ];
  var h = '<div class="ph-sheet">';
  recs.forEach(function (R) {
    var q = Math.max(1, W.phQty[R.id] | 0), cap = phCraftMax(R.need), have = phCount(R.out);
    if (q > Math.max(1, cap)) q = Math.max(1, cap);
    W.phQty[R.id] = q;
    h += '<article class="rec"><b>' + (HITEM[R.out] ? HITEM[R.out].ic + ' ' : '') + R.n + '</b><p>Restores ' + R.pct + '% max HP</p><p class="dim">' + R.note + '</p>';
    R.need.forEach(function (n) { h += '<p>' + phEsc(PH_MAT[n[0]]) + ' \u00b7 ' + phMatN(n[0]) + ' owned \u00b7 ' + (n[1] * q) + ' needed</p>'; });
    var can = R.ok && cap >= 1, dis = can ? '' : ' disabled';
    h += '<div class="qty"><button type="button" class="qend" data-a="qmin" data-r="' + R.id + '"' + dis + '>Min</button><button type="button" data-a="q" data-r="' + R.id + '" data-d="-1">\u2212</button><b>' + q + '</b><button type="button" data-a="q" data-r="' + R.id + '" data-d="1">+</button><button type="button" class="qend qmax" data-a="qmax" data-r="' + R.id + '"' + dis + '>Max</button></div>';
    h += '<p class="dim">Makes ' + q + ' \u00b7 In bag ' + have + ' \u2192 ' + (have + (R.ok && cap >= q ? q : 0)) + ' \u00b7 Max ' + cap + '</p>';
    var word = R.id === 'potion' ? (q > 1 ? 'potions' : 'potion') : (q > 1 ? 'dressings' : 'dressing');
    var craftLab = !R.ok ? 'Recipe not learned' : cap < q ? 'Need ingredients' : 'Craft ' + q + ' ' + word;
    h += '<button type="button" class="ph-use" data-a="craft" data-r="' + R.id + '"' + (!R.ok || cap < q ? ' disabled' : '') + '>' + craftLab + '</button></article>';
  });
  h += '<article class="rec"><b>Third healing recipe</b><p class="dim">Not defined. Chapter 3 adds no new recipe. This quick-bar slot stays empty.</p></article></div>';
  return h;
}
function phDoCraft(id) {
  var R = id === 'potion'
    ? { need: [['leaf', 1], ['ginger', 1]], out: 'potion', name: 'potion', ch2: true }
    : { need: [['gauze', 1], ['tape', 1]], out: 'dress', name: 'dressing', ch2: false };
  if (!(SAVE.craft && SAVE.craft[id === 'potion' ? 'potion' : 'dress'])) { toast('You have not been taught that recipe.'); return; }
  var q = Math.max(1, (W.phQty && W.phQty[id]) | 0);
  if (phCraftMax(R.need) < q) { toast('Not enough ingredients.'); return; }
  R.need.forEach(function (n) { phMatAdd(n[0], -n[1] * q); });
  for (var i = 0; i < q; i++) SAVE.heal.push(R.out);
  save(); hud(); AU.play('place');
  toast('Crafted ' + q + ' ' + R.name + (q > 1 ? 's' : '') + '.');
  ev('world:phone:craft:' + R.out + ':' + q);
  W.phBagTab = 'items'; W.phSel = R.out; pause('bag');
}
function phBag() {
  var tab = W.phBagTab === 'craft' ? 'craft' : 'items';
  return '<div class="ph-tabs"><button type="button" data-a="btab" data-s="items"' + (tab === 'items' ? ' class="on"' : '') + '>Items</button><button type="button" data-a="btab" data-s="craft"' + (tab === 'craft' ? ' class="on"' : '') + '>Crafting</button></div>' + (tab === 'craft' ? phCraft() : phItems());
}
function phHome() {
  function card(s, ic, name, sub, ping) { return '<button type="button" class="ph-card" data-a="go" data-s="' + s + '">' + PH_IC[ic] + '<span><b>' + name + '</b><small>' + sub + '</small></span>' + (ping ? '<i class="gping" aria-label="New"></i>' : '') + '</button>'; }
  function more(s, ic, name) { return '<button type="button" class="ph-m" data-a="go" data-s="' + s + '">' + PH_IC[ic] + name + '</button>'; }
  return '<div class="ph-banner">Primary</div><div class="ph-grid">' + card('player', 'player', 'Player', 'Character overview') + card('deck', 'deck', 'Deck', 'Manage cards') + card('equip', 'equip', 'Equipment', 'Gear and effects', typeof hasNewGear === 'function' && hasNewGear()) + card('bag', 'bag', 'Bag', 'Items and crafting') + '</div><div class="ph-more"><i>\u25c6</i> More</div><div class="ph-mgrid">' + more('journal', 'journal', 'Journal') + more('bond', 'bond', 'Bond') + more('codex', 'codex', 'Codex') + more('saves', 'saves', 'Saves') + more('set', 'set', 'Settings') + '</div><p class="ph-foot">The map is the icon beside Menu.</p>';
}
function phTitle(tab) {
  return { home: 'Menu', player: 'Player', equip: 'Equipment', bag: 'Bag', journal: 'Journal', bond: 'Bond' }[tab] || 'Menu';
}
function phBody(tab) {
  if (tab === 'player') return phPlayer();
  if (tab === 'equip') return phEquip();
  if (tab === 'bag') return phBag();
  if (tab === 'journal') return phJournal();
  if (tab === 'bond') return typeof bondPane === 'function' ? bondPane() : '';
  return phHome();
}
function phShell(tab) {
  if (tab === 'hh' && window.FFF_KBC && typeof window.FFF_KBC.open === 'function') { return window.FFF_KBC.open({ mode: 'handheld', startScreen: 'boot' }); } /* v6.7.17: phone MENU > KITSUNE BOY opens the Kitsune BOY Color handheld */
  phScrollSave();
  var o = $('#wpause'); W.ptab = tab; W.paused = true; W.dlg = true; W.path = []; if (W.ryo) W.ryo.v = 0;
  var track = tab === 'journal' ? phTrackId() : '', name = '';
  if (track && typeof questDetail === 'function') { try { name = questDetail(track).n; } catch (e) {} }
  var back = tab === 'home' ? '<button type="button" class="ph-x" data-a="close">Close</button>' : '<button type="button" class="ph-back" data-a="back">Back</button>';
  var slim = tab === 'journal' && name ? '<em class="ph-slim">Tracking: ' + phEsc(name) + '</em>' : '';
  o.className = 'on ph ' + tab + (W.phBagTab === 'craft' && tab === 'bag' ? ' craft' : '');
  o.innerHTML = '<div class="ph-shell"><header class="ph-top">' + (tab === 'home' ? '' : back) + '<div><b>' + phTitle(tab) + '</b>' + (tab === 'home' ? '<i class="ph-rule"></i>' : '') + '</div>' + slim + (tab === 'home' ? back : '') + '</header><div class="ph-body">' + phBody(tab) + '</div></div>';
  try { if (window.FFF_BDH && window.FFF_BDH.tick) window.FFF_BDH.tick(); } catch (eBdh) {} /* v6.7.16: hide the boss level notice the instant the phone MENU opens (phShell path) */
  phClicks(o, tab);
  phScrollBack();
  var body = o.querySelector('.ph-body');
  if (body) body.addEventListener('scroll', function () { o.classList.toggle('scrolled', body.scrollTop > 28); }, { passive: true });
  ev('world:menu:' + tab);
}
function phDeck() {
  if (!STORY || !STORY.open) { toast('Deck is not available.'); return; }
  var o = $('#wpause'); if (o) o.className = '';
  W.paused = false; W.dlg = true;
  STORY.open(SAVE, { canSpend: true, tab: 'deck', save: function () { save(); hud(); }, onSwitch: function () { if (typeof switchChar === 'function') switchChar(); }, onClose: function () { pause('home'); } });
  ev('world:menu:deck:' + SAVE.act);
}
function phClicks(o, tab) {
  o.onclick = function (e) { e.stopPropagation(); };
  o.querySelectorAll('button').forEach(function (b) {
    b.onclick = function (e) {
      e.stopPropagation(); var a = b.dataset.a;
      if (a === 'close' || a === 'back') { AU.play('ui_back');
        if (a === 'close') { phClose(); return; }
        if (tab === 'bag' && W.phBagFrom) { var to = W.phBagFrom; W.phBagFrom = ''; pause(to); return; } pause('home'); return; }
      if (a !== 'guneq' && a !== 'equip' && a !== 'ofeq') AU.play('ui_sel');
      if (a === 'go') {
        var s = b.dataset.s;
        if (s === 'deck') { phDeck(); return; }
        if (s === 'map') { W.phFrom = 'menu'; phLegacy('map', 'home'); return; }
        if (s === 'set' || s === 'saves' || s === 'codex') { W.phFrom = 'menu'; W.phBack = 'home'; pause(s); return; }
        if (s === 'bag') W.phBagTab = 'items';
        if (s === 'equip') { W.pch = phWho(); W.phEq = W.phEq || {}; W.phEq.sheet = 0; }
        pause(s); return;
      }
      if (a === 'pch') { W.pch = b.dataset.ch; W.phEq = W.phEq || {}; pause(tab); return; }
      if (a === 'jtab') { W.jtab = b.dataset.s === 'done' ? 'done' : 'progress'; pause('journal'); return; }
      if (a === 'track') { SAVE.qTrack = b.dataset.q; SAVE.qTrackPick = 1; save(); toast('Tracking updated. One tracked quest.'); ev('world:quest:track:' + SAVE.qTrack); pause('journal'); return; }
      if (a === 'showmap') { SAVE.qTrack = b.dataset.q || phTrackId(); SAVE.qTrackPick = 1; save(); W.phFrom = 'journal'; phLegacy('map', 'journal'); return; }
      if (a === 'gopen') { W.phEq = W.phEq || {}; var sl = b.dataset.s; if (W.phEq.sheet && W.phEq.selSlot === sl) { W.phEq.sheet = 0; pause('equip'); return; } W.phEq.selSlot = sl; W.phEq.open = sl; W.phEq.sheet = 1; if (sl !== 'tm' && typeof gearViewSlot === 'function') gearViewSlot(sl); pause('equip'); return; } if (a === 'gshut') { W.phEq = W.phEq || {}; W.phEq.sheet = 0; pause('equip'); return; }
      if (a === 'gsel') { W.phEq = W.phEq || {}; W.phEq.open = b.dataset.s; W.phEq.selSlot = b.dataset.s || W.phEq.selSlot; W.phEq.sheet = 1; W.phEq.sel = b.dataset.g; if (typeof gearMarkSeen === 'function') gearMarkSeen(b.dataset.g); if (typeof gearSeenPersist === 'function') gearSeenPersist(); pause('equip'); return; }
      if (a === 'guneq') { AU.play('gear_off', { gain: 0.9 }); gearSet(b.dataset.s, null, phWho()); toast('Back in the bag.'); pause('equip'); return; }
      if (a === 'glook') { pause('equip'); return; } /* v6.5.85 acc-off: look toggle gone */
      if (a === 'equip') {
        var gid = b.dataset.g, sl = b.dataset.s, ch = phWho();
        if (gearEq(sl, ch) === gid) { toast(GEAR[gid].n + ' is already equipped.'); return; }
        gearSet(sl, gid, ch); toast(GEAR[gid].n + ' equipped on ' + CNAME[ch] + '.'); W.phEq.sel = gid; pause('equip'); return;
      }
      if (a === 'transfer') { phEquipAsk(b.dataset.s, b.dataset.g, phWho()); return; }
      if (a === 'ofeq' && typeof ofWear === 'function') { if (!b.dataset.o) AU.play('gear_off', { gain: 0.9 }); ofWear(phWho(), b.dataset.o || null); toast(b.dataset.o ? 'Equipped.' : 'Back in the school uniform.'); pause('equip'); return; }
      if (a === 'btab') { W.phBagTab = b.dataset.s === 'craft' ? 'craft' : 'items'; pause('bag'); return; }
      if (a === 'isel') { W.phSel = b.dataset.k; pause('bag'); return; }
      if (a === 'use') { var uk = b.dataset.k; W.phBagTab = 'items'; if (uk === 'candy' && typeof phClose === 'function') { phClose(); phUseType(uk); return; } phUseType(uk); pause('bag'); return; } /* v6.5.63-eat */
      if (a === 'drink') { W.phBagTab = 'items'; if (typeof phClose === 'function') phClose(); drinkSoda(b.dataset.k); return; } /* v6.5.63-eat: close the bag before the overlay */
      if (a === 'q' || a === 'qmin' || a === 'qmax') { var r = b.dataset.r, d = +b.dataset.d; W.phQty = W.phQty || {}; var need = r === 'potion' ? [['leaf', 1], ['ginger', 1]] : [['gauze', 1], ['tape', 1]]; var raw = phCraftMax(need), cap = Math.max(1, raw), qn = (W.phQty[r] | 0) || 1; if (a === 'qmin') qn = 1; else if (a === 'qmax') qn = Math.max(1, raw); else qn = Math.max(1, Math.min(cap, qn + d)); W.phQty[r] = qn; pause('bag'); return; }
      if (a === 'craft') { phDoCraft(b.dataset.r); return; }
      if (a === 'ch2go') { phClose(); if (typeof c2Ask === 'function') c2Ask(); return; }
      if (a === 'ch3go') { phClose(); if (typeof c3Ask === 'function') c3Ask(); return; }
      if (a === 'ngplus') { phClose(); if (typeof ngAsk === 'function') ngAsk(); return; }
    };
  });
}
pause = function (tab) {
  if (W.busy) return;
  try { phMigrate(); } catch (e) {}
  if (typeof tab !== 'string' || !tab) tab = 'home';
  if (tab === 'cards') tab = 'deck';
  if (tab === 'gear') tab = 'equip';
  if (tab === 'items') { W.phBagTab = 'items'; tab = 'bag'; }
  if (tab === 'craft') { W.phBagTab = 'craft'; tab = 'bag'; }
  if (tab === 'deck') { phDeck(); return; }
  if (tab === 'set' || tab === 'settings') { phOpenSettings('world'); return; }
  if (tab === 'saves') { phSavesScreen(); try { if (window.FFF_BDH && window.FFF_BDH.tick) window.FFF_BDH.tick(); } catch (eBdh) {} return; }
  if (tab === 'map' || tab === 'codex') { phLegacy(tab, W.phBack || 'home'); return; }
  if (tab === 'status' || tab === 'switch' || tab === 'up') tab = 'player';
  phShell(tab);
  try { if (window.FFF_BDH && window.FFF_BDH.tick) window.FFF_BDH.tick(); } catch (eBdh) {} /* v6.7.16: phone MENU pause()/pause('home') bypasses the original pause(); hide the boss level notice now */
};
var buildPhone = build;
build = function () {
  buildPhone();
  var hudEl = document.getElementById('whud'), menu = document.getElementById('wMenu');
  if (hudEl && menu && !document.getElementById('wMap')) {
    var b = document.createElement('button');
    b.id = 'wMap'; b.type = 'button'; b.setAttribute('aria-label', 'Map');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.7" d="M9 4 4 6.2V20l5-2 6 2 5-2.2V4l-5 2.2L9 4z"/><path fill="none" stroke="currentColor" stroke-width="1.7" d="M9 4v14M15 6.2V20"/></svg>';
    b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    b.onclick = function (e) { e.stopPropagation(); AU.play('ui_sel'); W.phFrom = 'hud'; W.phBack = 'home'; pause('map'); };
    menu.parentNode.insertBefore(b, menu);
  }
  if (menu) menu.onclick = function (e) { e.stopPropagation(); AU.play('ui_sel'); W.phFrom = 'menu'; pause('home'); };
  var bag = document.getElementById('wbag');
  if (bag) bag.onclick = function (e) {
    e.stopPropagation();
    var hit = e.target.closest && e.target.closest('button[data-k]');
    if (!hit) return;
    phUseType(hit.dataset.k);
  };
};
function phPrices() {
  return {
    unchanged: false, /* v6.5.66 (Erik t572u): soda \u00a53, food \u00a57, hot lunch \u00a512, one-time hot lunch, half HP / full on a win (t575u) */
    soda: { yen: SODA.cost, effect: 'Not a heal. +5 Spirit on the map when you drink it, full Spirit on a chug win. No next-fight buff.' },
    food: { yen: FOOD.cost, heal: Math.round(FOOD.pct * 100) + '% HP eaten at the machine, not stored' },
    bandageMachine: { yen: AID.cost, heal: '20% stored bandage' },
    potionShop: { yen: (STORY && STORY.POTION && STORY.POTION.cost) || 3, heal: '35% stored potion' },
    nurseFull: { yen: (typeof HEAL !== 'undefined' && HEAL.full) || 1, heal: 'full HP' },
    craftCh1: '1 Clean Gauze + 1 Medical Tape = 20% dressing. Chapter 1 only: kits and the nurse\u2019s cabinet. Chapter 2 sells and drops neither.',
    craftCh2: '1 Mugwort Leaf + 1 Ginger Root = 35% potion. Ingredients already defined. Gated to Chapter 2.',
    income: 'Each bully rolls 50% of \u00a51 (expected \u00a50.5). A relay rolls 50% of \u00a52 (expected \u00a51). Gouki alone rolls 50% of \u00a53 (expected \u00a51.5), plus \u00a51 of that roll per joiner before the half.',
    recommendation: 'v6.5.66: Chapter 1 food and drink now match Chapter 2 (about \u00a50.5 per HP). Soda \u00a53, machine food \u00a57 (30% HP), hot lunch \u00a512, once per playthrough (half HP, full HP on an eating-game win). Potion stays \u00a56. The harbor machines share the soda and food prices. Chapter 2 shop sodas are \u00a53 too (harbor cold box, Dagashi Fumi, Machi Motors; Machi Motors stays \u00a52 at Nails\u2019 price). The \u00a54 bandage machine, the nurse and candy are unchanged. Fight yen is unchanged.'
  };
}
function phSetUI() { return root.FFF_UI; }
function phSaveSet() {
  var s = phSetUI().ST.set;
  try { localStorage.setItem('fff_set', JSON.stringify(s)); } catch (e) {}
  ['musVol', 'sfxVol', 'shake', 'cam', 'flash', 'deadz', 'txtSize', 'autoRun', 'rumble', 'audioMode', 'pcScale', 'foeStr', 'ambRate'].forEach(function (k) { if (s[k] != null) SAVE[k] = s[k]; }); SAVE.xpMode = 'normal'; /* GGD-362: Grinder removed */
  try { if (W.ryo) save(); } catch (e2) {}
  try { phSetUI().comfortSync(); } catch (e3) {}
}
function phDesktop() { try { return !(window.matchMedia && matchMedia('(pointer: coarse)').matches); } catch (e) { return true; } }
function phPadOn() { return !!(root.INPUT && root.INPUT.padInfo && root.INPUT.padInfo()); }
function phOpenSettings(from) {
  var U = phSetUI();
  W.phSetTab = W.phSetTab || 'game'; W.phAsk = null;
  W.phSetFrom = ''; /* menu-fixes 5.1: remember the Menu screen Settings was opened from, so Back returns there */
  if (from === 'world') { if (W.paused && W.ptab && $('#wpause.on.ph')) W.phSetFrom = W.ptab; var bx = document.getElementById('wbxp'); if (bx) bx.remove(); phClose(); U.ST.backTo = 'world'; W.on = false; }
  else if (from === 'title') U.ST.backTo = '';
  phRenderSet();
  U.show('settings');
}
function phSetClose() { var b = document.querySelector('#settings .back'); if (b) b.click(); else phSetUI().show('title'); }
function phSeg(a, cur, opts) {
  return '<div class="set-seg">' + opts.map(function (o) { return '<button type="button" data-a="' + a + '" data-v="' + o[0] + '"' + (String(o[0]) === String(cur) ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>';
}
function phRow(title, sub, ctrl) { return '<div class="set-row"><span><b>' + title + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span>' + (ctrl || '') + '</div>'; }
function phSw(a, on) { return '<button type="button" class="set-sw' + (on ? ' on' : '') + '" data-a="' + a + '" role="switch" aria-pressed="' + (on ? 'true' : 'false') + '"></button>'; }
function phSavesBlock() {
  var h = '<div class="set-saves">', live = !!(W && W.ryo);
  for (var i = 0; i <= SLOTS; i++) {
    var s = slotSum(slotRead(i)), lab = i === 0 ? 'Auto-save' : 'Slot ' + i;
    h += '<div class="set-slot"><b>' + lab + '</b><small>' + (s && !s.bad ? phEsc(slotLine(s)) : 'Empty') + '</small><span>';
    if (i > 0 && live) h += '<button type="button" data-a="ssave" data-slot="' + i + '">Save</button>';
    if (s && !s.bad) h += '<button type="button" data-a="sload" data-slot="' + i + '">Load</button>';
    if (i > 0 && s) h += '<button type="button" data-a="sdel" data-slot="' + i + '">Delete</button>';
    h += '</span></div>';
  }
  /* menu-fixes 5.2: the GGD-408 older rolling autosaves (fff_auto2 / fff_auto3), Load only, same labels as Menu > Saves */
  var olds = [2, 3].map(function (n) { var oo = slotRead('a' + n), ss = slotSum(oo); return ss && !ss.bad ? { n: n, o: oo, s: ss } : null; }).filter(Boolean);
  if (olds.length) {
    h += '<p class="set-old-h">Older autosaves</p>';
    olds.forEach(function (q) {
      var why = typeof svAutoWhy === 'function' ? svAutoWhy(q.o) : '';
      h += '<div class="set-slot old"><b>Autosave ' + q.n + '</b><small>' + (why ? phEsc(why) + ' \u00b7 ' : '') + phEsc(slotLine(q.s)) + '</small><span>' + (live && typeof slotLoad === 'function' ? '<button type="button" data-a="aload" data-auto="' + q.n + '">Load</button>' : '') + '</span></div>';
    });
    h += '<p class="set-old-f">Older autosaves are backups: Load only.</p>';
  }
  return h + '</div>';
}
/* menu-fixes 5.3: the version line reads window.FFF_BUILD at runtime ("v670" -> "v6.7.0") */
function phVerText() { var b = String(window.FFF_BUILD || ''), d = b.replace(/\D/g, ''); return d.length >= 3 ? 'v' + d.charAt(0) + '.' + d.charAt(1) + '.' + d.slice(2) : (b || 'unknown'); }
function phRenderSet() {
  var U = phSetUI(), s = U.ST.set, box = document.getElementById('setBox'); if (!box) return;
  if (s.musVol == null) s.musVol = 100; if (s.sfxVol == null) s.sfxVol = 100;
  var tab = ['controls', 'sound', 'display'].indexOf(W.phSetTab) >= 0 ? W.phSetTab : 'play'; /* GG-289 QC: locked 4 Collector's Folio tabs Play | Controls | Display | Sound */
  var prev = box.querySelector('.set-scroll'), y = prev && W.phSetKeep ? prev.scrollTop : 0; W.phSetKeep = false;
  var h = '<div class="set-shell"><header class="set-top"><button type="button" class="ph-back" data-a="setx">Back</button><div><b>Settings</b><i class="ph-rule"></i></div></header>';
  h += '<div class="set-tabs cf-set-tabs4" role="tablist">' + [['play', 'Play'], ['controls', 'Controls'], ['display', 'Display'], ['sound', 'Sound']].map(function (t) { return '<button type="button" role="tab" data-a="stab" data-v="' + t[0] + '"' + (tab === t[0] ? ' class="on" aria-selected="true"' : ' aria-selected="false"') + '>' + t[1] + '</button>'; }).join('') + '</div>';
  h += '<div class="set-scroll">';
  if (W.phAsk) h += '<section class="set-card set-ask"><b>' + W.phAsk.title + '</b><p>' + W.phAsk.body + '</p><div class="set-askb"><button type="button" data-a="askno">Cancel</button>' + (W.phAsk.alt2 ? '<button type="button" data-a="askalt2">' + W.phAsk.alt2 + '</button>' : '') + (W.phAsk.alt ? '<button type="button" class="' + (/^bike/.test(W.phAsk.altKind || '') ? '' : 'set-reset') + '" data-a="askalt">' + W.phAsk.alt + '</button>' : '') + '<button type="button" class="' + (W.phAsk.danger ? 'set-reset' : '') + '" data-a="askyes">' + W.phAsk.yes + '</button></div></section>';
  if (tab === 'game') {
    h += '<section class="set-card set-game"><p class="set-k">GAMEPLAY</p>';
    /* v6.5.32: Highlight hidden items row removed */
    
    h += '<div class="set-row col set-foe"><span><b>Enemy strength</b><small>Story is gentler. Hard: higher-level enemies hit harder. Hardest: bosses and lieutenants also save an elite move. Same XP and Essence on every setting.</small></span>' + phSeg('foe', s.foeStr === 'weak' || s.foeStr === 'strong' || s.foeStr === 'max' ? s.foeStr : 'normal', [['weak', 'Story'], ['normal', 'Normal'], ['strong', 'Hard'], ['max', 'Hardest']]) + '</div>';
    /* GGD-362: the XP mode row (Normal / Grinder) is gone; the Enemy strength row above is the difficulty */
    h += '</section>';
  } else if (tab === 'sound') {
    h += '<section class="set-card"><p class="set-k">AUDIO</p>';
    var allOn = s.sfx !== false && s.music !== false, dimA = allOn ? '' : ' disabled aria-disabled="true"'; /* menu-fixes 5.6 */
    h += phRow('All sound', 'Master on / off for music and effects', phSw('allsound', allOn));
    h += '<div class="set-vols' + (allOn ? '' : ' set-dim') + '">';
    h += phRow('Music volume', allOn ? 'Music bus' : 'Turn on All sound to change', '<em id="musPct">' + (s.musVol | 0) + '%</em>');
    h += '<input class="set-range" id="musRange" type="range" min="0" max="100" value="' + (s.musVol | 0) + '" aria-label="Music volume"' + dimA + '>';
    h += phRow('Effects volume', allOn ? 'Hits, taps and other effects' : 'Turn on All sound to change', '<em id="sfxPct">' + (s.sfxVol | 0) + '%</em>');
    h += '<input class="set-range" id="sfxRange" type="range" min="0" max="100" value="' + (s.sfxVol | 0) + '" aria-label="Effects volume"' + dimA + '>';
    h += '</div>';
    var mode = s.audioMode === 'hifi' || s.audioMode === 'phone' ? s.audioMode : 'auto';
    h += '<div class="set-row col"><span><b>Audio profile</b><small>Auto, studio, or phone speaker</small></span>' + phSeg('audio', mode, [['auto', 'Auto'], ['hifi', 'Studio'], ['phone', 'Phone']]) + '</div></section>';
  } else if (tab === 'display') {
    var tz = ['sm', 'md', 'lg', 'xl'].indexOf(s.txtSize) >= 0 ? s.txtSize : 'md';
    var sh = ['normal', 'low', 'high', 'off'].indexOf(s.shake) >= 0 ? s.shake : 'normal';
    h += '<section class="set-card"><p class="set-k">TEXT &amp; MOTION</p>';
    h += '<div class="set-row col"><span><b>Text size</b><small>Dialogue and menu text</small></span>' + phSeg('tsz', tz, [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large'], ['xl', 'Extra']]) + '</div>';
    h += phRow('Fast animations', 'Play battle moves at 2\u00d7 speed', phSw('fast', !!s.fast));
    h += '<div class="set-row col"><span><b>Screen shake</b><small>Camera shake on heavy hits</small></span>' + phSeg('shake', sh, [['off', 'Off'], ['low', 'Low'], ['normal', 'Normal'], ['high', 'High']]) + '</div>';
    h += phRow('Combo close-up camera', 'Zoom in on doubles and triples', phSw('cam', s.cam !== 'off')); /* v6.5.59 */
    h += phRow('Bright flashes', 'Allow bright battle flashes', phSw('flash', s.flash !== 'low'));
    if (innerWidth >= 1024 && innerHeight >= 600) {
      var pc = ['150', '125', '100'].indexOf(String(s.pcScale)) >= 0 ? String(s.pcScale) : '150';
      h += '<div class="set-row col"><span><b>PC scale</b><small>How big the game draws on a desktop</small></span>' + phSeg('pc', pc, [['100', '100%'], ['125', '125%'], ['150', '150%']]) + '</div>';
    }
    h += '</section>';
  } else if (tab === 'controls') {
    /* GG-289 QC: Controls tab (locked mockup 14) */
    var stick = s.ctl !== 'buttons', pad = phPadOn(), desk = phDesktop();
    h += '<section class="set-card"><p class="set-k">CONTROLS</p>';
    h += phRow('Touch controls', 'Floating stick or on-screen buttons', '<div class="set-seg cf-ctl-seg" role="group" aria-label="Touch controls"><button type="button" data-a="ctl" data-v="stick"' + (stick ? ' class="on"' : '') + '>Floating stick</button><button type="button" data-a="ctl" data-v="buttons"' + (!stick ? ' class="on"' : '') + '>Buttons</button></div>').replace('<div class="set-row">', '<div class="set-row col cf-ctl-row">');
    h += phRow('Auto-run', 'Keep running without holding the stick', phSw('autorun', !!s.autoRun));
    h += phRow('Map pings', 'Only the tracked quest pulses', phSw('ping', typeof pingOn === 'function' ? pingOn() : true));
    h += '</section>';
    h += '<section class="set-card set-pad" id="setPad"><button type="button" class="set-padb" data-a="padopen"' + (pad ? '' : ' disabled') + '><svg class="set-padi" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="10" fill="#24384f"/><path fill="#d5e4f2" d="M7 15.5c0-2.2 2.2-4 5.2-4h11.6c3 0 5.2 1.8 5.2 4V22c0 2-1.6 3.6-3.6 3.6h-1.4l-2.2-2.4h-7.6l-2.2 2.4H10.6C8.6 25.6 7 24 7 22v-6.5z"/><path fill="#24384f" d="M12.2 15.2v1.7h-1.7v1.8h1.7v1.7h1.8v-1.7h1.7v-1.8h-1.7v-1.7h-1.8zm8.6 2.1a1.35 1.35 0 110 2.7 1.35 1.35 0 010-2.7zm3.3 2.5a1.35 1.35 0 110 2.7 1.35 1.35 0 010-2.7z"/></svg><span><b class="set-padlab">' + (pad ? 'Controller connected' : 'No controller connected') + '</b><small>' + (pad ? 'Rumble, dead zone, and button mapping' : 'Connect a controller to open rumble and mapping') + '</small></span>' + (pad ? '<em>' + (W.setPadOpen ? '\u25B4' : '\u25BE') + '</em>' : '') + '</button>';
    if (pad && W.setPadOpen) {
      var rm = ['normal', 'high', 'light', 'off'].indexOf(s.rumble) >= 0 ? s.rumble : 'normal';
      var dz = ['normal', 'tight', 'wide'].indexOf(s.deadz) >= 0 ? s.deadz : 'normal';
      h += phRow('Rumble', 'Vibration strength', '');
      h += phSeg('rumble', rm, [['off', 'Off'], ['light', 'Light'], ['normal', 'Normal'], ['high', 'High']]);
      h += phRow('Dead zone', 'Stick sensitivity near center', '');
      h += phSeg('dead', dz, [['tight', 'Tight'], ['normal', 'Normal'], ['wide', 'Wide']]);
      h += '<button type="button" class="set-link" data-a="padedit">' + (U.ST.padRebind ? 'Hide button mapping' : 'Button mapping') + '</button>';
      if (U.ST.padRebind && root.INPUT && root.INPUT.padBindHtml) h += '<div class="set-bind">' + root.INPUT.padBindHtml() + '</div>';
    }
    if (desk) {
      h += '<button type="button" class="set-link" data-a="keys">' + (U.ST.rebind ? 'Hide keyboard and mouse' : 'Keyboard and mouse') + '</button>';
      if (U.ST.rebind && root.INPUT && root.INPUT.bindHtml) h += '<div class="set-bind">' + root.INPUT.bindHtml() + '</div>';
    }
    h += '</section>';
  } else {
    var stick = s.ctl !== 'buttons', pad = phPadOn(), desk = phDesktop();
    var ts2 = ['slow', 'medium', 'fast', 'instant'].indexOf(s.txt) >= 0 ? s.txt : 'medium';
    h += '<section class="set-card"><p class="set-k">PLAY</p>';
    h += '<div class="set-row col"><span><b>Text speed</b><small>How fast dialogue types out</small></span>' + phSeg('txt', ts2, [['slow', 'Slow'], ['medium', 'Medium'], ['fast', 'Fast'], ['instant', 'Instant']]) + '</div>';
    h += phRow('Auto-advance', 'Advance story text automatically', phSw('auto', typeof autoOn === 'function' ? autoOn() : false));
    h += phRow('Help tips', 'Show narrator tips while you play', phSw('tips', s.tips !== false));
    h += '<div class="set-row col set-foe"><span><b>Enemy strength</b><small>Story is gentler. Hard: higher-level enemies hit harder. Hardest: bosses and lieutenants also save an elite move. Same XP and Essence on every setting.</small></span>' + phSeg('foe', s.foeStr === 'weak' || s.foeStr === 'strong' || s.foeStr === 'max' ? s.foeStr : 'normal', [['weak', 'Story'], ['normal', 'Normal'], ['strong', 'Hard'], ['max', 'Hardest']]) + '</div>'; /* menu-fixes 5.4: moved here from the Gameplay tab */
    h += '</section>';
    h += '<p class="set-k out">GAME DATA</p><section class="set-card bare">';
    if (U.ST.inGame) h += '<button type="button" class="set-data" data-a="quit"><b>Quit match</b><small>Leave the current battle</small></button>';
    h += '<button type="button" class="set-data set-reset" data-a="reset"><b>Reset game</b><small>Asks to confirm before erasing</small></button>';
    h += '</section>';
  }
  h += '<button type="button" class="set-ver" data-a="ver" aria-label="Copy the version">Version ' + phVerText() + ' \u00b7 build ' + phEsc(String(window.FFF_BUILD || '')) + '<small>Tap to copy</small></button>'; /* menu-fixes 5.3; GG-289 QC: on every Settings tab */
  h += '</div></div>';
  box.innerHTML = h;
  var sc = box.querySelector('.set-scroll'); if (sc && W.phAsk && W.phAsk !== W.phAskShown) { sc.scrollTop = 0; W.phAskShown = W.phAsk; } else if (sc && y) sc.scrollTop = y; if (!W.phAsk) W.phAskShown = null; /* a new confirm card (it renders at the top) scrolls into view */
  phSetWire(box);
}
function phSetWire(box) {
  var U = phSetUI(), s = U.ST.set;
  function paint() { W.phSetKeep = true; phRenderSet(); }
  function vol(key, v) { v = Math.max(0, Math.min(100, Math.round(+v || 0))); s[key] = v; phSaveSet(); var lab = document.getElementById(key === 'musVol' ? 'musPct' : 'sfxPct'); if (lab) lab.textContent = v + '%'; }
  var mus = box.querySelector('#musRange'), sfx = box.querySelector('#sfxRange'), last = 0;
  if (mus) mus.oninput = function () { vol('musVol', mus.value); };
  if (sfx) sfx.oninput = function () { vol('sfxVol', sfx.value); var now = performance.now(); if (now - last > 180) { last = now; AU.play('gear_on', { gain: 0.8 }); } };
  box.querySelectorAll('button').forEach(function (b) {
    b.onclick = function (e) {
      e.stopPropagation(); var a = b.dataset.a, v = b.dataset.v;
      if (a === 'setx' || a === 'askno') AU.play('ui_back'); else AU.play('ui_sel');
      if (a === 'setx') { var from5 = U.ST.backTo === 'world' ? W.phSetFrom : ''; W.phSetFrom = ''; phSetClose(); if (from5 && typeof pause === 'function') { W.on = true; pause(from5); } return; } /* menu-fixes 5.1 */
      if (a === 'ver') { var vt = phVerText(); try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(vt); } catch (eV) {} toast('Copied: ' + vt); return; } /* menu-fixes 5.3 */
      if (a === 'aload') { var an = +b.dataset.auto, ao = slotRead('a' + an), as5 = slotSum(ao); if (!as5 || as5.bad) return; var aw = typeof svAutoWhy === 'function' ? svAutoWhy(ao) : ''; W.phAsk = { kind: 'aload', slot: an, title: 'Load Autosave ' + an + '?', yes: 'Load', body: (aw ? aw + ' \u00b7 ' : '') + phEsc(slotLine(as5)) + '. The game you are playing now is replaced. Your current autosave is kept as the newest older autosave, so nothing is lost.' }; paint(); return; } /* menu-fixes 5.2 */
      if (a === 'stab') { W.phSetTab = v; W.phSetKeep = false; phRenderSet(); return; }
      if (a === 'allsound') { var on = !(s.sfx !== false && s.music !== false); s.sfx = on; s.music = on; phSaveSet(); try { AU.setSfx(on); AU.setMusic(on); } catch (e1) {} paint(); return; }
      if (a === 'audio') { s.audioMode = v; phSaveSet(); if (AU.setProfile) AU.setProfile(v); paint(); return; }
      if (a === 'tsz') { s.txtSize = v; phSaveSet(); try { U.txtSizeSync(); } catch (e2) {} paint(); return; }
      if (a === 'txt') { s.txt = v; phSaveSet(); ev('set:txt:' + v); paint(); return; }
      if (a === 'fast') { s.fast = !s.fast; phSaveSet(); paint(); return; }
      if (a === 'shake') { s.shake = v; phSaveSet(); paint(); return; }
      if (a === 'cam') { s.cam = s.cam === 'off' ? 'on' : 'off'; phSaveSet(); ev('set:cam:' + s.cam); paint(); return; } /* v6.5.59 */
      if (a === 'flash') { s.flash = s.flash === 'low' ? 'normal' : 'low'; phSaveSet(); paint(); return; }
      if (a === 'pc') { s.pcScale = v; phSaveSet(); try { pcApply(); } catch (e3) {} paint(); return; }
      if (a === 'ctl') { s.ctl = (v === 'stick' || v === 'buttons') ? v : (s.ctl === 'buttons' ? 'stick' : 'buttons'); if (typeof setCtl === 'function') setCtl(s.ctl); else phSaveSet(); paint(); return; }
      if (a === 'autorun') { s.autoRun = !s.autoRun; SAVE.autoRun = !!s.autoRun; phSaveSet(); paint(); return; }
      if (a === 'tips') { s.tips = s.tips === false; phSaveSet(); paint(); return; }
      /* v6.5.32: findhi click removed */
      if (a === 'foe') { s.foeStr = v; phSaveSet(); paint(); return; }
      /* v6.5.62: Street ambushes setting removed */
      if (a === 'ping') { if (typeof setPing === 'function') setPing(!pingOn()); paint(); return; }
      if (a === 'auto') { if (typeof autoSet === 'function') autoSet(!autoOn()); paint(); return; }
      if (a === 'padopen') { if (!phPadOn()) return; W.setPadOpen = !W.setPadOpen; paint(); return; }
      if (a === 'rumble') { s.rumble = v; phSaveSet(); if (root.INPUT) { root.INPUT.setRumble(v); if (v !== 'off') root.INPUT.rumble('test'); } paint(); return; }
      if (a === 'dead') { s.deadz = v; phSaveSet(); paint(); return; }
      if (a === 'padedit') { U.ST.padRebind = !U.ST.padRebind; paint(); return; }
      if (a === 'keys') { U.ST.rebind = !U.ST.rebind; paint(); return; }
      if (a === 'saves') { W.phSaves = !W.phSaves; paint(); return; }
      if (a === 'ng') { if (typeof goukiDown === 'function' && !goukiDown()) return; phSetClose(); if (typeof ngAsk === 'function') ngAsk(); return; }
      if (a === 'quit') { var q = document.getElementById('quit'); if (q) q.click(); return; }
      if (a === 'help') { phSetClose(); if (U.ST.backTo === 'world' && typeof pause === 'function') { W.cxs = 'how'; W.on = true; pause('codex'); } else U.show('how'); return; }
      if (a === 'reset') {
        W.phAsk = { kind: 'reset', title: 'Reset story progress?', yes: 'Reset', danger: true, body: 'Position, HP, spirit, yen, cards and upgrades go back to the start. Settings stay.' };
        if (typeof c2On === 'function' && c2On() && typeof chN === 'function' && chN() === 3) { W.phAsk.title = 'Reset Chapter Three?'; W.phAsk.yes = 'Reset chapter'; W.phAsk.alt = 'Full Reset (Ch. 1)'; W.phAsk.altKind = 'reset'; W.phAsk.body = 'Chapter Three starts over. Full Reset starts the whole story over at the Chapter One opening.'; W.phAsk.kind = 'reset3'; }
        else if (typeof c2On === 'function' && c2On()) { W.phAsk.title = 'Reset Chapter Two?'; W.phAsk.yes = 'Reset chapter'; W.phAsk.alt = 'Full Reset (Ch. 1)'; W.phAsk.altKind = 'reset'; W.phAsk.body = 'Chapter Two starts over from how it was when you arrived. Full Reset starts the whole story over at the Chapter One opening.'; W.phAsk.kind = 'reset2'; }
        if (root.FFF_BIKERIDE && root.FFF_BIKERIDE.ok()) { W.phAsk.alt2 = root.FFF_BIKERIDE.label; W.phAsk.alt2Kind = 'bikeask'; } /* Ernest t4051u: the third start point */
        paint(); return;
      }
      if (a === 'askno') { W.phAsk = null; paint(); return; }
      if (a === 'askalt2') { if (!(root.FFF_BIKERIDE && root.FFF_BIKERIDE.ok())) { W.phAsk = null; paint(); return; } W.phAsk = { kind: 'bikekeep', title: root.FFF_BIKERIDE.label + '?', yes: 'Keep my progress', alt: 'Fresh preset', altKind: 'bikefresh', body: root.FFF_BIKERIDE.body }; paint(); return; }
      if (a === 'askyes' || a === 'askalt') { var kind = a === 'askalt' ? (W.phAsk && W.phAsk.altKind) : (W.phAsk && W.phAsk.kind), slot = W.phAsk && W.phAsk.slot; W.phAsk = null; phSetDoAsk(kind, slot); return; }
      if (a === 'ssave' || a === 'sload' || a === 'sdel') {
        var sl = +b.dataset.slot;
        W.phAsk = { kind: a, slot: sl, title: (a === 'ssave' ? 'Save over slot ' : a === 'sload' ? 'Load slot ' : 'Delete slot ') + (sl || 'auto') + '?', yes: a === 'ssave' ? 'Save' : a === 'sload' ? 'Load' : 'Delete', danger: a === 'sdel', body: a === 'sload' ? 'The game you are playing is replaced by this slot.' : a === 'sdel' ? 'This slot is cleared. The game you are playing stays.' : 'This slot will hold the game you are playing.' };
        paint(); return;
      }
      if (a === 'bindreset' && root.INPUT) { var B = root.INPUT.resetBinds(); s.binds = B; SAVE.binds = B; phSaveSet(); paint(); return; }
      if (a === 'padbindreset' && root.INPUT) { var P = root.INPUT.resetPadBinds(); s.padBinds = P; s.padRev = 611; SAVE.padBinds = P; SAVE.padRev = 611; phSaveSet(); paint(); return; }
      if (a === 'bind' && root.INPUT) { root.INPUT.capture(b.dataset.act, +b.dataset.i, function (B2) { s.binds = B2; SAVE.binds = B2; phSaveSet(); if (document.getElementById('settings').classList.contains('on')) phRenderSet(); }); paint(); return; }
      if (a === 'padbind' && root.INPUT && b.dataset.act) { root.INPUT.capturePad(b.dataset.act, +b.dataset.i, function (B3) { s.padBinds = B3; s.padRev = 611; SAVE.padBinds = B3; SAVE.padRev = 611; phSaveSet(); if (document.getElementById('settings').classList.contains('on')) phRenderSet(); }); paint(); return; }
    };
  });
}
function phSetDoAsk(kind, slot) {
  if (kind === 'reset') { phSetClose(); if (typeof reset === 'function') reset(); return; }
  if (kind === 'reset2') { phSetClose(); if (typeof c2Reset === 'function') c2Reset(); return; }
  if (kind === 'reset3') { phSetClose(); if (typeof c3Reset === 'function') c3Reset(); return; }
  if (kind === 'bikekeep' || kind === 'bikefresh') { phSetClose(); if (root.FFF_BIKERIDE) root.FFF_BIKERIDE.start(kind === 'bikefresh'); return; }
  if (kind === 'aload') { if ((slot === 2 || slot === 3) && W.ryo && typeof slotLoad === 'function') { phSetClose(); slotLoad('a' + slot); W.on = true; } return; } /* menu-fixes 5.2: same load path as Menu > Saves */
  if (kind === 'ssave') { if (typeof slotWrite === 'function') slotWrite(slot); }
  else if (kind === 'sdel') { if (typeof slotDel === 'function') slotDel(slot); }
  else if (kind === 'sload') {
    var o = slotRead(slot);
    if (o && !o.bad) {
      if (!(W.ryo && typeof slotLoad === 'function')) { try { if (root.FFF_SV && root.FFF_SV.put) root.FFF_SV.put('fff_world', JSON.stringify(o), 1); else localStorage.setItem('fff_world', JSON.stringify(o)); } catch (e) {} } /* slotLoad copies the slot in itself (verified) and reloads */
      if (W.ryo && typeof slotLoad === 'function') { phSetClose(); slotLoad(slot); W.on = true; }
      else { phSetClose(); phSetUI().ST.inWorld = true; if (root.WORLD_API && root.WORLD_API.resume) root.WORLD_API.resume(); }
    }
  }
  if (document.getElementById('settings').classList.contains('on')) phRenderSet();
}
function phBindOpeners() {
  var setBtn = document.getElementById('btnSet'), battleMenu = document.getElementById('gMenu');
  if (setBtn) setBtn.onclick = function () { AU.play('ui_sel'); phOpenSettings('title'); };
  if (battleMenu) battleMenu.onclick = function () { AU.play('ui_sel'); phOpenSettings('battle'); };
}
phBindOpeners();
document.addEventListener('click', function (e) {
  var t = e.target && e.target.closest ? e.target.closest('#btnSet, #gMenu') : null;
  if (!t || t.dataset.phSet) return;
  e.preventDefault();
  e.stopPropagation();
  AU.play('ui_sel');
  phOpenSettings(t.id === 'gMenu' ? 'battle' : 'title');
}, true);
setTimeout(phBindOpeners, 0);
if (root.FFF_UI) root.FFF_UI.renderSet = phRenderSet;
root.PHONE = { migrate: phMigrate, matAdd: phMatAdd, matN: phMatN, count: phCount, prices: phPrices, use: phUseType, craft: phDoCraft, settings: phRenderSet };

/* Nov 9 phone batch. Loaded after the phone UI, inside the world closure. */
root.N9_NO_PATH = true;
try {
  if (AU && AU.play && !AU.play._n9) {
    var n9Play = AU.play;
    AU.play = function (name, opt) {
      try { (root.N9AUD = root.N9AUD || []).push({ t: performance.now(), n: name }); } catch (e) {}
      return n9Play.apply(this, arguments);
    };
    AU.play._n9 = 1;
  }
} catch (e) {}
var N9_SLAM = ['qslam_glove', 'qslam_taiko', 'qslam_crunch', 'qslam_bass', 'qslam_final'];
/* Impact offsets measured on the approved recordings (ms from the start of the file to the punch). */
var N9_HIT = { qslam_glove: 294, qslam_whoosh: 300, qslam_taiko: 294, qslam_crunch: 294, qslam_bass: 294, qslam_final: 300 };
var N9_BOWL = 400;

function n9Legacy(raw) {
  /* A file written by 6.3.0 or later always contains these keys (fresh() includes them, even as 0 / {}).
     A save from before 6.3.0 does not. n9craft:0 on a 6.3.0 file is a new game, not an old one. */
  if (!raw || typeof raw !== 'object' || typeof raw.x !== 'number') return false;
  if (Object.prototype.hasOwnProperty.call(raw, 'n9craft')) return false;
  if (Object.prototype.hasOwnProperty.call(raw, 'craft')) return false;
  return true;
}
function n9Migrate(raw) {
  SAVE.craft = SAVE.craft && typeof SAVE.craft === 'object' ? SAVE.craft : {};
  if (!SAVE.n9craft) {
    if (n9Legacy(raw)) {
      var herbs = SAVE.herbs || {}, herbN = (herbs.gauze | 0) + (herbs.tape | 0) + (herbs.leaf | 0) + (herbs.ginger | 0);
      var inCh2 = (SAVE.chapter | 0) >= 2;
      var played = (SAVE.fights | 0) > 0 || herbN > 0 || inCh2;
      if (played && !SAVE.craft.dress) SAVE.craft.dress = 1;
      if ((herbN > 0 || inCh2) && !SAVE.craft.potion) SAVE.craft.potion = 1;
    }
    SAVE.n9craft = 1;
    try { save(); } catch (e) {}
  }
  SAVE.sodaOn = 0; SAVE.sodaK = '';
  /* v6.3.4: a saved Charge Up flag is ignored. Sneak Attack is still offered on its own rules. The flag is left on the save. */
  SAVE.bagUp = SAVE.bagUp | 0;
  if (SAVE.herbs && SAVE.herbs.tape == null) SAVE.herbs.tape = 0;
  ev('world:n9:migrate');
}
var loadN9 = load;
load = function () {
  var raw = null;
  try { raw = JSON.parse(localStorage.getItem('fff_world') || 'null'); } catch (e) {}
  var r = loadN9();
  try { n9Migrate(raw); } catch (e2) { ev('world:n9:migrate:err'); }
  return r;
};

/* v6565-nursecab (Erik pt506u): the white cabinet restocks once after each Ch1 MAIN quest completes (q_mb_* relays and q_gouki;
 * side quests and Ch2/Ch3 main quests do not count). No timer. One restock is exactly one Dressing Cart recipe: 1 Clean Gauze +
 * 1 Medical Tape. It waits in the cabinet until taken; several completions before a visit do not stack (SAVE.cabR is 0/1).
 * The old 60 s SAVE.cabT key is ignored. NG+ starts cabR fresh and restocks again on its own main quests. */
var CAB_RESTOCK = [['gauze', 1], ['tape', 1]], CAB_AMT = '1 Clean Gauze + 1 Medical Tape';
function cabQuestDone(id) {
  if (!/^q_(mb_[a-z]+|gouki)$/.test(id || '')) return;
  if (SAVE.cabR) { ev('world:cabinet:stocked:keep:' + id); return; }
  SAVE.cabR = 1; save(); ev('world:cabinet:stocked:' + id); cabArtSync();
}
function cabTake() {
  if (!SAVE.cabR) return;
  SAVE.cabR = 0;
  var list = [];
  CAB_RESTOCK.forEach(function (r) { for (var i = 0; i < r[1]; i++) list.push(r[0]); });
  /* tapefx (Ernest t4219u): no centre '+1 Gauze' / '+1 Tape' pill (and so no QUEST COMPLETE hold either). koQuietMats adds them
   * (phMatAdd -> matFlo bumps the top-right chips at once) and returns before the pill for why 'cabinet'. */
  if (typeof koQuietMats === 'function') koQuietMats(list, 'cabinet'); else list.forEach(function (k) { phMatAdd(k, 1); });
  list.forEach(function (k) { try { v630SeeMat(k); } catch (e) {} });
  save(); ev('world:cabinet:restock'); cabArtSync();
}
/* v6565-nursecab (Erik pt511u): the glass shelves of the white cabinet (painted into world/int_room.webp) show little gauze/tape
 * packs. With no restock waiting they must not show, so an "empty shelves" patch (the same art with the ten packs painted out,
 * 168x55 art px at 44,28, opaque only over the packs so the frame and shelf lines are never redrawn) sits over them. Shown when the cabinet has nothing for you; hidden while a restock waits (SAVE.cabR)
 * or the dressing-lesson gauze is in there (sc.dress 'fetch'). Synced on room entry, take, restock and lesson fetch. No loop. */
var CAB_EMPTY_IMG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKgAAAA3CAYAAACYewEiAAABmElEQVR42u3dXU7CQBQG0Jmmu1DQHfiz/zVI3IEa18H4RFRoaaG3ZArnPBED9jJz+5U0w5ASAABcVk4ppc3nd4n4Zy8P9zmqsMOaxpZY9mpaz1hTx4Dm4cM9r+/yLPXkrgkuPbP+p57V6qJjdEovtbWeOSVLj5NSpucc7jxfSm8/T9aMiZU8FCu/qm3QXEa8qzTy3d+y0lz0cNvg4W/MIDVrDUFwYJViECQoN5ag+hQJCucm6NZILNKIecvLvqshQdGgoEG55s+gRHEfVIKiQcElnqiPFbsHJ66nKctp0CUEqdVMgxfAcqR5B/8IAAAAAAAAAABAv2q3X3z7iqnpdR1f09Hd5LpeuLeb3NNjTE3vHzFjFFXPHDVVvLtd0z3Lg8qMNZ159JkWCO/vJJdHFjTnitno3e2sqA9mX9NYvpNE1VpnPRIUpiRo9iUqam7QOtlxD5d4JGiMGu7xIUFhGQla8vZfIpaOe2FdmwfvnidJNahwRxcgQSu9xo9YLGJnLA0KE5Nm0vPalA5/oZYraoV8fssAAMzkByaPYGXdIa4HAAAAAElFTkSuQmCC';
function cabHasStock() { return !!(SAVE.cabR || (SAVE.sc && SAVE.sc.dress === 'fetch')); }
function cabArtSync() {
  try {
    var lay = (typeof layer !== 'undefined' && layer) || document.getElementById('wisp');
    var e = document.getElementById('wcabempty'), inRoom = !!(W.inside && W.inside.id === 'room');
    if (!inRoom || cabHasStock()) { if (e) e.style.display = 'none'; return; }
    if (!e || !lay || e.parentNode !== lay) {
      if (e) e.remove();
      if (!lay) return;
      e = document.createElement('i'); e.id = 'wcabempty'; e.setAttribute('aria-hidden', 'true');
      e.style.cssText = 'position:absolute;pointer-events:none;background:url(' + CAB_EMPTY_IMG + ') 0 0/100% 100% no-repeat;left:27.296px;top:17.370px;width:104.222px;height:34.120px;z-index:85';
      lay.appendChild(e); if (W.ints) W.ints.push({ el: e });
    }
    e.style.display = '';
  } catch (eA) {}
}
if (typeof roomVend === 'function') { var roomVendNC = roomVend; roomVend = function () { var r = roomVendNC.apply(this, arguments); cabArtSync(); return r; }; }

function n9Cabinet() {
  /* v6564-craft took the timed restock out; v6565-nursecab brings back a small one, per main quest (see cabQuestDone).
   * The dressing lesson fetch still goes through v630DressFetch. The free +12 HP bandage every 90 seconds is untouched. */
  var b = [['Close', null]], body;
  if (SAVE.cabR) {
    body = '<b>White cabinet</b><p>Fresh supplies are in: <b>' + CAB_AMT + '</b>. Enough for one dressing at the Dressing Cart.</p><p class="dim">Restocks after you finish a main quest.</p>';
    b.push(['Take gauze and tape', function () { cabTake(); }, 'hot']);
    ev('world:cabinet:open');
  } else {
    body = '<b>White cabinet</b><p>The nurse\'s own supplies. Nothing set out for you right now.</p><p class="dim">Restocks after you finish a main quest: ' + CAB_AMT + '.</p>';
    ev('world:cabinet:closed');
  }
  dialog(body, b, (typeof nursePtUrl === 'function' && nursePtUrl()) || 'nurse_fig'); /* v6564-nurse painted bust */
}

function n9Slam(step, need) {
  var last = step >= need, snd = last ? 'qslam_whoosh' : N9_SLAM[(Math.max(1, step) - 1) % N9_SLAM.length];
  var hit = N9_HIT[snd] || 40;
  try { if (AU && AU.play) AU.play(snd, { gain: 0.9 }); } catch (e) {}
  ev('world:slam:' + step + '/' + need + ':' + snd);
  setTimeout(function () {
    var old = document.getElementById('n9slam'); if (old) old.remove();
    var e = document.createElement('div'); e.id = 'n9slam'; e.className = 'on'; e.textContent = step + '/' + need;
    (document.getElementById('world') || document.body).appendChild(e);
    setTimeout(function () { e.classList.add('out'); setTimeout(function () { if (e.parentNode) e.remove(); }, 280); }, 720);
  }, hit);
}

function n9LevelFire(lv) {
  if (W.n9lv === lv) return; W.n9lv = lv;
  try { if (AU && AU.play) AU.play('levelup_bowl', { gain: 0.85 }); } catch (e) {}
  ev('party:level:show:' + lv);
  setTimeout(function () {
    ev('party:level:bloom:' + lv);
    [W.ryo, W.aoi].forEach(function (s) {
      if (!s || !s.el) return;
      var lab = document.createElement('b'); lab.className = 'n9lv'; lab.textContent = 'Lv ' + lv; s.el.appendChild(lab);
      setTimeout(function () { if (lab.parentNode) lab.remove(); }, 2100);
    });
  }, N9_BOWL);
}
var partyCheerN9 = partyCheer;
partyCheer = function (lv) { W.lvPend = lv; ev('party:level:defer:' + lv); };
root.partyCheer = partyCheer;
/* v6.5.15 (Ernest): Bond level-up CARD. Replaces the floating "Lv N" over Ryo / Aoi and the levelup_bowl cue. A level gained
 * anywhere (fight, story choice, banter, quest) is queued (SAVE.bond.lq, so a reload keeps it) and shown full screen once the
 * player is back in control: after the result screen / card drops, or after the dialogue of a story choice ends. Never in a
 * fight, a cinematic or a dialogue. Two levels at once = one card after the other. Sound: levelup_gong (sound O, one for all paths). */
/* v6.5.16: Bond Lv 6-10 (Ernest): Lv 6 Path Perk II, Lv 7 Path Echo, Lv 8 Sync Break II, Lv 9 In Sync, Lv 10 Bond Awakening */
var LV_TITLE = { 6: 'Path Perk II', 7: 'Path Echo', 8: 'Sync Break II', 9: 'In Sync', 10: 'Bond Awakening' };
var ECHO_T = { fierce: '+1 guard break on that card', strategic: 'add +1 Mark to the enemy', balanced: 'add +1 Rebound' };
var AWK = { fierce: ['Burns all foes', 'Burn the Line also sets every foe ablaze: 3 damage a turn, for 3 turns.'], strategic: ['Stun', 'Final Bell also stuns the target: it loses its next turn.'], balanced: ['Heal 3 + Guard 3', 'Spring Tide also heals 3 HP and gives Guard 3.'] };
function lvPerks(p, lv) { var m = {}, d = STORY.bondDmg(lv);
  m.spec = { n: 'Special', v: String(d), t: 'Your special hits for ' + d + '.' };
  var spp = lv >= 4 ? 10 : lv >= 2 ? 5 : 0; if (spp) m.sp = { n: 'Start Spirit', v: '+' + spp, t: 'Every fight starts with ' + spp + ' more Spirit.' }; /* GGD-362 */
  if (p === 'fierce') { var br = lv >= 3 ? 2 : 1; m.brk = { n: 'Guard break', v: '+' + br, t: 'Your special cracks ' + br + ' more Guard.' };
    if (lv >= 2 && lv < 5) m.burn = { n: 'Burn', v: '1 / turn · 3 turns', t: 'After your special hits, the enemy burns for 1 damage a turn, for 3 turns.' }; /* GGD-362 */
    if (lv >= 5) { var bu = lv >= 6 ? 3 : 2; m.burn = { n: 'Burn', v: bu + ' / turn \u00b7 3 turns', t: 'After your special hits, the enemy burns for ' + bu + ' damage a turn, for 3 turns.' }; } }
  else if (p === 'strategic') { var mk = lv >= 6 ? 4 : lv >= 3 ? 3 : 2, ct = lv >= 6 ? 3 : lv >= 3 ? 2 : 1; m.mark = { n: 'Mark', v: '+' + mk, t: 'After your special hits, the next attack on that enemy (either fighter) does +' + mk + '.' };
    m.ctr = { n: 'Counters', v: '+' + ct, t: 'When you counter, you hit back for ' + ct + ' extra.' };
    if (lv >= 5) { var ks = lv >= 6 ? 15 : 10, bs = lv >= 6 ? 10 : 5; m.fuel = { n: 'Combo Fuel', v: 'Keep +' + ks + ' · Bench +' + bs, t: 'After your special hits, you keep ' + ks + ' Spirit and your benched partner gains ' + bs + ' Spirit.' }; }
    else if (lv >= 4) m.fuel = { n: 'Combo Fuel', v: 'Keep +5 · Bench +5', t: 'After your special hits, you keep 5 Spirit and your benched partner gains 5 Spirit.' };
    else if (lv >= 2) m.fuel = { n: 'Partner Sync', v: 'Bench +5', t: 'After your special hits, your benched partner gains 5 Spirit.' }; } /* GGD-362 */
  else if (p === 'balanced') { var bt = lv >= 6 ? 4 : lv >= 5 ? 3 : lv >= 2 ? 2 : 1, bg = lv >= 6 ? 5 : lv >= 5 ? 4 : 2; /* GGD-362 */
    m.bulw = { n: 'Bulwark', v: bt + (bt === 1 ? ' turn' : ' turns') + ' \u00b7 Guard ' + bg, t: 'After your special hits, your Guard is topped up to ' + bg + ' at the end of each of your turns for ' + bt + ' enemy turn' + (bt === 1 ? '' : 's') + '.' };
    if (lv >= 4) { var cap = lv >= 6 ? 10 : lv >= 5 ? 6 : 3; m.reb = { n: 'Rebound', v: 'up to ' + cap, t: 'While Bulwark is up, damage your Guard stops is stored (up to ' + cap + ') and released as bonus damage on your next attack\u2019s first hit.' }; } }
  if (lv >= 7 && ECHO_T[p]) { var ep = lv >= 10 ? 35 : 20; m.echo = { n: 'Path Echo', v: ep + '%', t: p === 'strategic' ? ('Path Echo: each regular attack has a ' + ep + '% chance to add +1 Mark to the enemy.') : p === 'balanced' ? ('Path Echo: each regular attack has a ' + ep + '% chance to add +1 Rebound.') : ('Your regular attack cards have a ' + ep + '% chance to echo your path: ' + ECHO_T[p] + '. A small spark shows when it does.') }; }
  if (lv >= 8) m.sb2 = { n: 'Sync Break II', v: '+3', t: 'The partner who tags in on a break hits +3 with their first card, and that card always echoes.' };
  if (lv >= 9) m.sync = { n: 'In Sync', v: '+5 Spirit', t: 'Your benched partner gains 5 Spirit on each new hand and on each break.' };
  if (lv >= 10 && AWK[p]) m.awake = { n: 'Bond Awakening', v: AWK[p][0], t: AWK[p][1] };
  return m; }
/* what changed from lv - 1 to lv: [{ n, old (null = new), v, t }] */
function lvDiff(p, lv) { var a = lvPerks(p, Math.max(1, lv - 1)), b = lvPerks(p, lv), out = [];
  Object.keys(b).forEach(function (k) { var o = lv > 1 ? a[k] : null; if (o && o.v === b[k].v) return; out.push({ n: b[k].n, old: o ? o.v : null, v: b[k].v, t: b[k].t }); });
  return out; }
var LVC_FOX = '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M14 36 L22 7 L36 30 Z" fill="var(--rc)" stroke="var(--rd)" stroke-width="2" stroke-linejoin="round"/><path d="M66 36 L58 7 L44 30 Z" fill="var(--rc)" stroke="var(--rd)" stroke-width="2" stroke-linejoin="round"/><path d="M20 32 L24 16 L32 29 Z" fill="#f3c3b0"/><path d="M60 32 L56 16 L48 29 Z" fill="#f3c3b0"/><ellipse cx="40" cy="48" rx="21" ry="19" fill="var(--path)" stroke="var(--rd)" stroke-width="2.4"/><ellipse cx="40" cy="56" rx="11" ry="8" fill="var(--path2)"/><ellipse cx="40" cy="54.5" rx="3.2" ry="2.4" fill="#2a1a08"/><circle cx="31" cy="44" r="2.7" fill="#10203a"/><circle cx="49" cy="44" r="2.7" fill="#10203a"/><path d="M28 61 Q40 68 52 61" fill="none" stroke="var(--rd)" stroke-width="2" stroke-linecap="round"/><path d="M8 58 Q4 44 16 40" fill="none" stroke="var(--rc)" stroke-width="3" stroke-linecap="round"/></svg>';
function lvcHtml(p, lv) { var N = STORY.BOND.N[p] || '';
  var rows = lvDiff(p, lv).map(function (r) { return '<div class="row"><div class="hd"><strong>' + (r.old == null ? '<span class="pill">NEW</span>' : '') + r.n + '</strong><span class="chg">' + (r.old != null ? '<span class="old">' + r.old + '</span><span class="arr">\u2192</span>' : '') + '<span class="new">' + r.v + '</span></span></div><p>' + r.t + '</p></div>'; }).join('');
  return '<div class="lcard"><i class="rgem"></i><span class="rlab">Bond</span><div class="art">' + LVC_FOX + '<div class="lvk">Bond</div><div class="lvn">Lv ' + lv + '</div><div class="pname">' + N + '</div></div><div class="txt">' + (LV_TITLE[lv] ? '<p class="lvt">' + LV_TITLE[lv] + '</p>' : '') + rows + '</div></div><p class="wcap">BOND LEVEL UP</p><button type="button" class="wnext">Nice!</button>'; }
function lvQ() { var B = STORY && STORY.bond ? STORY.bond(SAVE) : null; if (!B) return []; if (!Array.isArray(B.lq)) B.lq = []; return B.lq; }
function lvQueue(lv, from) { if (!(lv > 1)) return; var q = lvQ(), a = from != null && from < lv ? from + 1 : lv; for (var l = a; l <= lv; l++) if (q.indexOf(l) < 0) q.push(l); q.sort(function (x, y) { return x - y; }); ev('party:level:queue:' + q.join(',')); }
var LVC_MODAL = '#wspot.on,#wdlg.on,#wcards.on,#wpause.on,#wcrawl.on,#wchap.on,#clog.on,#result.on,#game.on,#title.on,#settings.on,#wlvc.on,#wcomment.on,#wrest.on,#holdPause.on,#wchT.on,#whelp.on,#bkui'; /* CHH */
function lvCalm() {
  try {
    if (!W.on || !SAVE.intro || W.lvcOn) return false;
    if (!stickFree()) return false;
    if (root.FFF_HELD) return false;
    if ((root.FFF_UI && root.FFF_UI.ST && root.FFF_UI.ST.inGame) || (root.ST && root.ST.inGame)) return false;
    if (W.busy || W.cut || W.dlg || W.scr || W.pan || W.fading || W.qBusy) return false;
    if (root.__chHold && root.__chHold()) return false; /* CHH: held through the Ch1 -> Ch2 scooter chase */
    if (document.querySelector(LVC_MODAL)) return false;
    if (document.getElementById('wfade') || document.getElementById('wchap')) return false; /* v6.5.29: fadeBlack / chapter card even after .on is cleared */
    try { if (typeof c2On === 'function' && c2On()) { var _cs = typeof c2S === 'function' ? c2S() : null; if (_cs && !_cs.e.arrive) return false; } } catch (eC2) {}
    try { var _hallS = artS(); if (_hallS && _hallS.e && _hallS.e.hallbRun && !_hallS.e.hallb) return false; } catch (eHall) {}
    try { var _cafS = cafS(); if (_cafS && _cafS.e && _cafS.e.bondRun && !_cafS.e.bond) return false; } catch (eCaf) {}
    try { var _fldS = fldS(); if (_fldS && _fldS.e && _fldS.e.bondRun && !_fldS.e.bond) return false; } catch (eFld) {}
    if (W.libPend) return false; /* hold the Level Up card until a pending post-fight scene (e.g. hallb2) starts */
    return true;
  } catch (e) { return false; }
}
function lvDefer() {
  if (!W || !W.lvcOn) return;
  var e = document.getElementById('wlvc');
  if (e) { try { e.className = ''; e.innerHTML = ''; } catch (e0) {} }
  W.lvcOn = 0; W.lvcCalm = 0;
  try { if (!document.querySelector('#wdlg.on')) W.dlg = false; } catch (e1) {}
  ev('party:level:defer');
}
function lvShow() { var q = lvQ(); if (!q.length) return; if (root.__chHold && root.__chHold()) return; /* CHH */ var B = STORY.bond(SAVE), p = B.path; if (!p) { q.length = 0; return; }
  var e = document.getElementById('wlvc'); if (!e) { e = document.createElement('div'); e.id = 'wlvc'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Bond level up'); document.body.appendChild(e); }
  var lv = q[0]; W.lvcOn = 1; W.dlg = true; W.path = []; W.arrive = null; try { stickEnd(); } catch (e0) {} W.stv = null;
  e.innerHTML = lvcHtml(p, lv); e.className = 'on ' + p; e.dataset.lv = lv; ev('party:level:card:' + lv + ':' + p);
  try { if (AU && AU.play) AU.play('levelup_gong', { gain: 0.62 }); } catch (e1) {}
  var b = e.querySelector('.wnext'), LOCK = root.FFF_LVC_LOCK != null ? root.FFF_LVC_LOCK : 700;
  b.disabled = true;
  var arm = armModalUnlock(b, LOCK);
  var _nto = (root.FFF_NATIVE_TO || setTimeout);
  function take() {
    if (arm.locked() || b.__took) return; b.__took = 1; /* CHH: one take, by click or pointerup */
    b.onclick = null;
    try { AU.play('place', { gain: 0.7 }); } catch (e2) {}
    var i = q.indexOf(lv); if (i >= 0) q.splice(i, 1); save(); ev('party:level:nice:' + lv); e.classList.add('take');
    _nto(function () { e.className = ''; e.innerHTML = ''; if (q.length) { W.lvcOn = 0; lvShow(); return; } W.lvcOn = 0; W.dlg = false; try { hud(); } catch (e3) {} }, 320);
  }
  b.onclick = function (ev0) { if (ev0 && ev0.stopPropagation) ev0.stopPropagation(); take(); };
  b.addEventListener('pointerup', function (ev0) { if (ev0 && ev0.stopPropagation) ev0.stopPropagation(); take(); }); /* CHH */
}
partyCheer = function (lv, from) { lvQueue(lv, from); try { save(); } catch (e) {} };
root.partyCheer = partyCheer;
root.lvDefer = lvDefer; root.lvShow = lvShow; root.lvCalm = lvCalm;
n9LevelFire = function (lv) { lvQueue(lv); };
W.lvcCalm = 0;
(function () {
  var si = (root.FFF_NATIVE_SI || setInterval);
  si(function () { var oh = !lvQ().length && typeof ofudaHoldDue === 'function' && ofudaHoldDue(); if ((!lvQ().length && !oh) || !lvCalm()) { W.lvcCalm = 0; return; } W.lvcCalm += 240; if (W.lvcCalm >= (root.FFF_LVC_WAIT != null ? root.FFF_LVC_WAIT : 720)) { W.lvcCalm = 0; if (oh) ofudaHoldShow(); else lvShow(); } }, 240); /* v6566-ofuda: the held Spirit Ofuda rides the Level Up hold (after any queued level cards) */
})();
/* v6.5.15 (Ernest): the Aptitude box on Menu > Player (Ryo and Aoi tabs), under HP and Spirit: path, one line, the special and
 * its damage, and only the perk values unlocked now (lvPerks = BOND.PERK / bondSig / bondFight), plus what the path pairs with. */
var APT = { fierce: ['Breaks guards and burns foes down.', 'hit and guard-break cards'], strategic: ['Sets up your next hits.', 'set-up and follow-up attack cards'], balanced: ['Dodges and outlasts.', 'guard and heal cards'] };
function aptHtml(ch) { if (!STORY || !STORY.bond) return ''; var B = STORY.bond(SAVE), p = B.path; if (!p || !APT[p]) return ''; var lv = STORY.bondLv(SAVE), C = root.ENGINE.cards(), id = ch === 'aoi' ? STORY.BOND.ASIG[p] : STORY.BOND.SIG[p], m = lvPerks(p, lv);
  var PL = { brk: 'Guard break ', burn: 'Burn ', mark: 'Mark ', ctr: 'Counters ', fuel: '', sp: 'Start Spirit ', dodge: 'Dodge ', bm: 'Guard break + Mark ', echo: 'Path Echo ', sb2: 'Sync Break II ', sync: 'In Sync ', awake: 'Awakening: ', bulw: 'Bulwark ', reb: 'Rebound ' }; /* v6.5.16 Lv 6-10; menu-restore: bulw/reb labels (were 'undefined') */
  var pills = Object.keys(m).filter(function (k) { return k !== 'spec'; }).map(function (k) { var v = k === 'burn' ? m[k].v.split(' ')[0] : m[k].v; return '<span class="apt-pill">' + (PL[k] || '') + v + '</span>'; }).join('');
  return '<div class="apt-box" data-path="' + p + '"><small class="apt-k">Aptitude</small><h3 class="apt-path">' + STORY.BOND.N[p] + '</h3><p class="apt-line">' + APT[p][0] + '</p><p class="apt-sig"><small>Special</small>' + ((C[id] && C[id].n) || id) + ' \u00b7 ' + STORY.bondDmg(lv) + ' dmg</p>' + (pills ? '<div class="apt-row">' + pills + '</div>' : '') + '<p class="apt-tip"><b>Pairs well with:</b> ' + APT[p][1] + '.</p></div>'; }
root.FFF_LVC = { queue: function () { return lvQ().slice(); }, diff: lvDiff, show: lvShow, calm: lvCalm };
setInterval(function () {
  if (!W.lvPend || !W.on || W.dlg || W.busy || W.paused) return;
  if (root.ST && root.ST.inGame) return;
  var moving = (W.ryo && W.ryo.moving) || (W.path && W.path.length);
  if (!moving) return;
  var lv = W.lvPend; W.lvPend = 0; n9LevelFire(lv);
}, 240);

