/* ================= v4.67 PAUSE MENU REDESIGN (Journal · Player · Codex · Equipment) ================= */
/* Loaded via MENUS67 splice. Redefines PTABS/LEGT and key panes; call sites stay in pause(). */

var PTABS = [['map', '\ud83d\uddfa\ufe0f', 'Map'], ['journal', '\ud83d\udcd3', 'Journal'], ['player', '\ud83e\udd4b', 'Player'], ['codex', '\ud83d\udcdc', 'Codex'], ['saves', '\ud83d\udcbe', 'Saves'], ['set', '\u2699\ufe0f', 'Settings']];
var LEGT = { cards: ['player', 'deck'], 'switch': ['player', 'status'], up: ['player', 'status'], gear: ['player', 'gear'], bag: ['player', 'items'], items: ['player', 'items'], bond: ['player', 'status'], status: ['player', 'status'], quests: ['journal', 'active'], story: ['journal', 'main'], more: ['set', ''] }; /* pause('journal') is canonical \u2014 do not force jtab */

var JTAB = [['active', 'Active'], ['main', 'Main'], ['side', 'Side'], ['done', 'Completed']];
var JFLT = [['all', 'All'], ['story', 'Story'], ['side', 'Side']];
var CXCAT = [['cast', 'Cast'], ['foes', 'Enemies'], ['stu', 'Students'], ['places', 'Places'], ['food', 'Food']];
var PSUBS = [['status', '\ud83d\udcaa', 'Status'], ['deck', '\ud83c\udccf', 'Deck'], ['gear', '\ud83d\udee1\ufe0f', 'Equipment'], ['items', '\ud83c\udf92', 'Items']];

var SQ_WHO_ROOM = { kenta: ['Ishida Kenta', "Nurse's Hallway"], ayaf: ['Kimura Aya', 'Music Room'], aya: ['Kimura Aya', 'Music Room'], rikuf: ['Ono Riku', 'Class 1-A'], riku: ['Ono Riku', 'Class 1-A'], yuto: ['Sakai Yuto', "Nurse's Hallway"] }; /* kbhome: rescued Yuto is back in the Nurse's Hallway (his Bando quest unlocks after Bando, so he is always there for it) */
var SQ_REW = { sq_kenta: '5 Spirit Essence', sq_aya: '5 Spirit Essence', sq_riku: '5 Spirit Essence', sq_yuto: '5 Spirit Essence' };

function jTab() { return ({ active: 1, main: 1, side: 1, done: 1 }[W.jtab] ? W.jtab : 'active'); }
function jFlt() { return ({ all: 1, story: 1, side: 1 }[W.jflt] ? W.jflt : 'all'); }
function pSub() { return ({ status: 1, deck: 1, gear: 1, items: 1 }[W.psub] ? W.psub : 'status'); }
function pWho() { return (W.pch === 'aoi' || W.pch === 'ryo') ? W.pch : (SAVE.act === 'aoi' ? 'aoi' : 'ryo'); }

function mainQuestCard() {
  qEnsure();
  var q = qCur();
  if (!q || !q.d) {
    if (SAVE.ch1) return '<div class="jqcard main done"><span class="jbadge main">MAIN</span><b>Chapter One Complete</b><p class="dim">The man from the shrine is still out there.</p><em class="jok">\u2713 Completed</em></div>';
    return '<div class="jqcard main dim"><span class="jbadge main">MAIN</span><b>No active main quest</b><p class="dim">Talk to the nurse after you meet her to pick up the next lead.</p></div>';
  }
  var st = q.st | 0, steps = q.d.steps || [];
  return '<div class="jqcard main"><span class="jbadge main">MAIN</span><b>' + q.d.n + '</b><small>Story quest</small><ol class="jsteps">' + steps.map(function (s, i) {
    return '<li class="' + (i < st ? 'ok' : i === st ? 'on' : '') + '">' + s + '</li>';
  }).join('') + '</ol></div>';
}

function sideQuestCard(id, mode) {
  if (typeof SQDEF === 'undefined' || !SQDEF[id]) return '';
  var D = SQDEF[id], s = typeof sqState === 'function' ? sqState(id) : { st: 0 }, wr = SQ_WHO_ROOM[D.who] || [D.who, 'Nurse\'s Building'];
  if (typeof artQGone === 'function' && artQGone(id)) { if (mode === 'side') return '<div class=\"jqcard side miss\"><span class=\"jbadge side\">SIDE</span><b>' + D.n + '</b><p class=\"dim\">Missed \u2014 ' + artQWho(id) + ' was marched to the gym.</p></div>'; return ''; }
  var st = s.st | 0;
  if (typeof libQGone === 'function' && libQGone(id)) { if (mode === 'side') return '<div class="jqcard side miss"><span class="jbadge side">SIDE</span><b>' + D.n + '</b><p class="dim">Missed \u2014 Yuto was taken to Gouki.</p></div>'; return ''; }
  if (id === 'sq_kenta' && beaten('mb_lib') && !(typeof libS === 'function' && libS() && libS().kenta) && st < 1) {
    if (mode === 'side') return '<div class="jqcard side miss"><span class="jbadge side">SIDE</span><b>' + D.n + '</b><p class="dim">Missed \u2014 Kenta left before rescue.</p></div>';
    return '';
  }
  if (mode === 'active' && st !== 2 && st !== 3) return '';
  if (mode === 'done' && st !== 9) return '';
  if (mode === 'side' && st === 0 && !beaten(D.mb)) return '<div class="jqcard side lock"><span class="jbadge side">SIDE</span><b>' + D.n + '</b><p class="dim">Locked \u2014 clear the related base first.</p></div>';
  if (mode === 'side' && st === 1) return '<div class="jqcard side avail"><span class="jbadge side">SIDE</span><b>' + D.n + '</b><small>Available \u00b7 ' + wr[0] + ' \u00b7 ' + wr[1] + '</small><p class="dim">Reward: ' + (SQ_REW[id] || '') + '</p><em class="javail">Talk to accept</em></div>';
  if (mode === 'side' && st < 1) return '';
  var steps = (D.steps || []).map(function (lab, i) {
    var ok = false;
    var ph = sqPh(id); ok = st === 9 || (st >= 2 && i < ph);
    var on = !ok && ((st === 2 && i === ph) || (i === 2 && st === 3));
    var extra = '';
    return '<li class="' + (ok ? 'ok' : on ? 'on' : '') + '">' + lab + extra + '</li>';
  }).join('');
  var ready = st === 3 ? ' <em class="jready">Ready to turn in</em>' : '';
  var done = st === 9 ? '<em class="jok">\u2713 Completed</em><p class="dim">Reward earned: ' + (SQ_REW[id] || '') + '</p>' : '<p class="dim">Reward: ' + (SQ_REW[id] || '') + '</p>';
  return '<div class="jqcard side' + (st === 3 ? ' ready' : '') + (st === 9 ? ' done' : '') + '"><span class="jbadge side">SIDE</span><b>' + D.n + '</b><small>' + wr[0] + ' \u00b7 ' + wr[1] + '</small>' + ready + '<ol class="jsteps">' + steps + '</ol>' + done + '</div>';
}

function completedStoryCards() {
  qEnsure();
  var out = '', seen = {};
  function add(id, note) {
    if (seen[id]) return; seen[id] = 1;
    var d = qDef(id); if (!d) return;
    out += '<div class="jqcard main done"><span class="jbadge story">STORY</span><b>' + d.n + '</b><em class="jok">\u2713 Completed</em>' + (note ? '<p class="dim">' + note + '</p>' : '') + '</div>';
  }
  Object.keys(SAVE.qs || {}).forEach(function (k) { if ((SAVE.qs[k] | 0) === 9) add(k); });
  if (told('nurse') && nurseDone()) out = '<div class="jqcard main done"><span class="jbadge story">STORY</span><b>Met the School Nurse</b><em class="jok">\u2713 Completed</em><p class="dim">Patched up and briefed in the Infirmary.</p></div>' + out;
  if (goukiDown()) add('q_gouki', 'Gouki fell. The gym went quiet.');
  if (SAVE.ch1) out += '<div class="jqcard main done"><span class="jbadge story">STORY</span><b>Chapter 1: His Game, Your Clock</b><em class="jok">\u2713 Completed</em><p class="dim">Family send-off at the shrine. Chapter Two: Fall Three, Burn Four is open.</p></div>';
  if (!out) out = '<p class="dim">No completed story quests yet.</p>';
  return out;
}

function journalPane() { /* v4.69 (Ernest #8): clean name-only rows; tap one for its Quest Details window */
  if (typeof sqEnsureAll === 'function') sqEnsureAll();
  qEnsure();
  var tab = jTab(), flt = jFlt(), h = '<div class="jrn" data-t="' + tab + '"><div class="jtabs" role="tablist">';
  var actN = mainQuestRows('active').length + sideRows('active').length;
  JTAB.forEach(function (t) {
    h += '<button data-a="jtab" data-s="' + t[0] + '"' + (t[0] === tab ? ' class="on" aria-selected="true"' : '') + '>' + t[1] + (t[0] === 'active' && actN ? '<i class="jpill">' + actN + '</i>' : '') + '</button>';
  });
  h += '</div><div class="jpane">';
  if (W.jq) { var ok = (typeof SQDEF !== 'undefined' && SQDEF[W.jq]) || (typeof C2SQ !== 'undefined' && C2SQ[W.jq]) || qDef(W.jq) || W.jq === 'q_nurse' || W.jq === 'q_ch1'; if (ok) return h + questDetailHtml(W.jq) + '</div></div>'; W.jq = null; }
  var rows = function (L, empty) { return L.length ? '<div class="jrows">' + L.map(jRow).join('') + '</div>' : '<p class="dim">' + empty + '</p>'; };
  if (tab === 'active') {
    var m = mainQuestRows('active');
    h += '<h4>Main</h4>' + (m.length ? rows(m) : SAVE.ch1 ? (c2On() ? (chN() === 3 ? '<p class="dim">' + (SAVE.ch3 ? 'Chapter Three complete. Kitsune Bay is quiet. Chapter Four: the Elders are coming.' : 'Kitsune Bay is open. The harbor crews and bases are not in this build.') + '</p>' : '<p class="dim">Talk to Genji at the gym for the next lead.</p>' + (SAVE.ch2 && WD.c3 ? '<button class="jngp jc2" data-a="ch3go">\u25b6 Continue to Chapter Three</button>' : '')) : '<p class="dim">Chapter One complete. Chapter Two is open.</p><button class="jngp jc2" data-a="ch2go">\u25b6 Continue to Chapter Two</button>') : '<p class="dim">No active main quest. Talk to the nurse for the next lead.</p>');
    h += '<h4>Side</h4>' + rows(sideRows('active'), 'No side quests in progress. Check <b>Side</b> for student requests in the Nurse\'s building.');
  } else if (tab === 'main') {
    h += '<h4>Main Story</h4>' + rows(mainQuestRows('main').concat(doneStoryRows()), 'No story quests yet.');
    var nb = MINIS.filter(function (m) { return beaten(m.id); }).length;
    h += '<details class="jstory"><summary>' + CH_TITLE[0] + ': ' + CH_TITLE[1] + (SAVE.ch1 ? ' <span class="ok">Complete</span>' : '') + '</summary><ul class="jgoals">' + storyGoals(nb) + '</ul></details>';
    if (goukiDown() && !c2On()) h += '<button class="jngp jc2" data-a="ch2go">\u25b6 Continue to Chapter Two \u2014 The Central District</button>';
    if (SAVE.ch2 && WD.c3 && chN() !== 3) h += '<button class="jngp jc2 jc3" data-a="ch3go">\u25b6 Continue to Chapter Three \u2014 Kitsune Bay</button>'; /* v6.0 */
    if (goukiDown()) h += '<button class="jngp" data-a="ngplus">\u2726 Start New Game Plus</button>';
  } else if (tab === 'side') {
    h += '<h4>Side Quests</h4>' + rows(sideRows('side'), 'No side quests yet.');
  } else {
    h += '<div class="jflt" role="tablist">' + JFLT.map(function (f) { return '<button data-a="jflt" data-s="' + f[0] + '"' + (f[0] === flt ? ' class="on"' : '') + '>' + f[1] + '</button>'; }).join('') + '</div>';
    if (flt === 'all' || flt === 'story') h += '<h4>Story</h4>' + rows(doneStoryRows(), 'No completed story quests yet.');
    if (flt === 'all' || flt === 'side') h += '<h4>Side</h4>' + rows(sideRows('done'), 'No completed side quests yet.');
  }
  return h + '</div></div>';
}

function pchSwitch(ch) {
  return '<div class="pchsw" role="tablist">' + ['ryo', 'aoi'].map(function (k) {
    return '<button data-a="pch" data-ch="' + k + '"' + (k === ch ? ' class="on"' : '') + '><i style="' + faceCss(k, 40) + '"></i><span><b>' + CNAME[k] + '</b><small>' + (k === SAVE.act ? 'Lead' : 'Partner') + '</small></span></button>';
  }).join('') + '</div>';
}

function statusVitals() {
  return '<div class="pstHud"><span class="wvit"><i class="whp"></i><b>HP</b><em>' + SAVE.hp + '/' + MAXHP + '</em><i class="wbar"><i style="width:' + Math.round(SAVE.hp / MAXHP * 100) + '%"></i></i></span>' +
    '<span class="wvit"><i class="wsp"></i><b>Spirit</b><em>' + SAVE.sp + '/' + SPMAX + '</em><i class="wbar sp"><i style="width:' + Math.round((SAVE.sp | 0) / SPMAX * 100) + '%"></i></i></span>' +
    '<span class="wlv"><b>Lv</b> ' + playerLv() + '</span></div>';
}

function statusEffects(ch) {
  var pills = [], lead = ch === SAVE.act;
  ['head', 'acc'].forEach(function (s) {
    var id = gearEq(s, ch); if (!id || !GEAR[id]) return;
    pills.push('<span class="sfx' + (lead ? '' : ' dim') + '"><b>' + GEAR[id].n + '</b> ' + (GEAR[id].sh || GEAR[id].fx) + (lead ? '' : ' <small>(when leading)</small>') + '</span>');
  });
  if (SAVE.sodaOn && SAVE.sodaK && SODA_K[SAVE.sodaK]) {
    var sk = SODA_K[SAVE.sodaK]; pills.push('<span class="sfx soda">\u26a1 ' + sk.n + ': ' + sk.fx + '</span>');
  }
  if (typeof dblUnlocked === 'function' && dblUnlocked()) pills.push('<span class="sfx dbl">Shared Double Attack unlocked</span>');
  if (!pills.length) pills.push('<span class="sfx dim">No active buffs</span>');
  return '<div class="sfxbox"><h4>Active Effects</h4>' + pills.join('') + '</div>';
}

function statusBondBlock() {
  if (!STORY || !STORY.bond) return '<p class="dim">Bond unavailable.</p>';
  var B = STORY.bond(SAVE), BD = STORY.BOND, ICON = { fierce: '\ud83d\udd25', strategic: '\ud83c\udf0a', balanced: '\u262f\ufe0f' }, C = root.ENGINE.cards(), p = B.path, X = STORY.bondBar(SAVE), lv = X.lv;
  var h = '<div class="pstBond">';
  if (!p) h += '<p class="dim"><b>No path yet.</b> Chosen in the courtyard after the first fights.</p>';
  else {
    var rs = C[BD.SIG[p]] || { n: BD.SIG[p] }, as = C[BD.ASIG[p]] || { n: BD.ASIG[p] };
    h += '<div class="bcol ' + p + ' cur">' + ringSvg(p, lv, Math.max(5, lv), X.frac, true) + '<b>' + ICON[p] + ' ' + BD.N[p] + '</b><small>LOCKED PATH \u00b7 PARTY LV ' + lv + '</small>' +
      '<span class="bxp ' + p + '" role="progressbar" aria-valuemin="0" aria-valuemax="' + X.need + '" aria-valuenow="' + X.at + '"><i style="width:' + Math.round(X.frac * 100) + '%"></i><em>' + X.at + ' / ' + X.need + ' XP</em></span>' +
      '<em>Ryo: ' + rs.n + ' \u00b7 Aoi: ' + as.n + ' \u00b7 ' + STORY.bondDmg(lv) + ' dmg</em><span class="bperk">' + BD.PERK[p][Math.min(BD.PERK[p].length, lv) - 1] + '</span></div>';
  }
  h += '<p class="bfox">\ud83d\udd25 ' + flameMood() + '</p>';
  var picks = Object.keys(B.picks || {});
  h += '<details class="bcalls"><summary>Aoi\u2019s calls <small>' + picks.length + '</small></summary>';
  if (!picks.length) h += '<p class="dim">None yet.</p>';
  else {
    h += '<ul class="bpicks">' + picks.map(function (id) {
      var Q = bondQ(id), a = B.picks[id], g = id === 'first' ? 'path' : STORY.bondGrade(p, a, BOND_MID[id]);
      return '<li>' + bondCallName(id) + ': <b>' + (Q && Q.o[a] ? Q.o[a][0] : a) + '</b></li>';
    }).join('') + '</ul>';
  }
  return h + '</details></div>';
}

function gearSeenInit() {
  var g = gearS(); g.seen = g.seen && typeof g.seen === 'object' ? g.seen : {};
  /* existing owned gear without a seen flag counts as seen (pre-v4.67 saves) */
  Object.keys(g.own || {}).forEach(function (id) { if (g.seen[id] == null) g.seen[id] = 1; });
  return g;
}
function gearMarkSeen(id) { var g = gearSeenInit(); if (id) { g.seen[id] = 1; if (typeof gearSeenPersist === 'function') gearSeenPersist(); save(); } }
function gearIsNew(id) { var g = gearSeenInit(); return !!(g.own[id] && !g.seen[id]); }
function hasNewGear(slot) {
  var g = gearSeenInit();
  return Object.keys(GEAR).some(function (id) {
    if (!g.own[id]) return false;
    if (slot && GEAR[id].slot !== slot) return false;
    return !g.seen[id];
  });
}
function gearAvailCount(slot, ch) {
  var g = gearSeenInit(), n = 0, free = 0;
  Object.keys(GEAR).forEach(function (id) {
    if (GEAR[id].slot !== slot || !g.own[id]) return;
    n++;
    if (gearEq(slot, ch) !== id) free++;
  });
  return { own: n, avail: free, neu: hasNewGear(slot) };
}

function gearLoadout(ch) {
  var g = gearSeenInit(), h = '<div class="gload" data-ch="' + ch + '"><div class="gloadTop">' +
    '<i class="gport" style="background-image:url(' + IMG[ch === 'ryo' ? 'ryo_plain' : 'aoi_blade'] + ')">' + gearPt(ch) + '</i><div class="gslboxes">';
  [['head', 'Headwear', '\ud83c\udf92'], ['acc', 'Accessory', '\u2728'], ['tm', 'Outfit', '\ud83d\udd12']].forEach(function (sl) {
    var s = sl[0];
    if (s === 'tm') { h += ofBox(ch); return; } /* v5.2: the Outfit slot (Chapter Two wardrobe) */
    var cur = gearEq(s, ch), G = cur && GEAR[cur], ac = gearAvailCount(s, ch);
    var badge = (ac.neu ? '<i class="gnew">NEW</i>' : '') + (ac.own ? '<i class="gown">' + ac.own + ' owned</i>' : '<i class="gown dim">0 owned</i>');
    if (!cur && ac.avail) badge += '<i class="gav">available</i>';
    h += '<button class="gslbox' + (cur ? ' on' : '') + (ac.neu ? ' neu' : '') + '" data-a="gpick" data-s="' + s + '"><span class="gic">' + (G ? gearImg(cur) : sl[2]) + '</span><em>' + sl[1] + '</em>' +
      (G ? '<b>' + G.n + '</b><small>' + (G.sh || '') + '</small>' : '<b class="dim">Empty</b><small>Tap to choose</small>') + badge +
      '</button>'; /* v6.5.85 acc-off: Show/Hide removed */
  });
  var ownN = Object.keys(GEAR).filter(function (id) { return g.own[id] && !GEAR[id].ch2; }).length;
  h += '</div></div><p class="dim gnote">Found ' + ownN + '/' + GEAR_N + ' gear in Chapter One.</p></div>';
  return h;
}

function gearPicker(ch, slot) {
  var g = gearSeenInit(), mine = Object.keys(GEAR).filter(function (id) { return GEAR[id].slot === slot && g.own[id]; }), cur = gearEq(slot, ch), sel = W.gsel && mine.indexOf(W.gsel) >= 0 ? W.gsel : (cur || mine[0] || '');
  var h = '<div class="gpickr" data-s="' + slot + '"><div class="gpickh"><button data-a="gback">\u2039 Loadout</button><b>' + (slot === 'head' ? 'Headwear' : 'Accessories') + '</b></div>';
  if (!mine.length) {
    h += '<div class="gempty"><p>No ' + (slot === 'head' ? 'headwear' : 'accessories') + ' yet.</p><p class="dim">' + (slot === 'head' ? 'Search deep rooms after each boss. Each one leaves one piece behind, if you earn it.' : 'Search deep rooms after each boss. Each one leaves one piece behind, if you earn it.') + '</p><button data-a="gback">\u2039 Back to Loadout</button></div>';
    return h + '</div>';
  }
  h += '<div class="gigrid">';
  if (cur) h += '<button class="gitile empty" data-a="geq" data-s="' + slot + '" data-g=""><span>\u2205</span><small>Unequip</small></button>';
  mine.forEach(function (id) {
    var G = GEAR[id], on = cur === id, oth = gearEq(slot, other(ch)) === id, neu = gearIsNew(id);
    h += '<button class="gitile' + (on ? ' on' : '') + (sel === id ? ' sel' : '') + (neu ? ' neu' : '') + '" data-a="gins" data-g="' + id + '" data-s="' + slot + '">' +
      (gearImg(id) || '<span>' + (slot === 'head' ? '\ud83c\udf80' : '\u2728') + '</span>') +
      (neu ? '<i class="gnew">NEW</i>' : '') + (on ? '<i class="gchk">\u2713</i>' : oth ? '<i class="goth">' + CNAME[other(ch)] + '</i>' : '') + '</button>';
  });
  h += '</div>';
  if (sel && GEAR[sel]) {
    var G = GEAR[sel], on = cur === sel, oth = gearEq(slot, other(ch)) === sel, wear = ['ryo', 'aoi'].filter(function (k) { return gearEq(slot, k) === sel; });
    h += '<div class="gins"><div class="ginpic">' + (gearImg(sel, 'gbig') || '') + '</div><div class="gintx"><b>' + G.n + '</b><p><b>Effect</b> ' + G.fx + '</p>' +
      (G.lore ? '<p class="dim">' + G.lore + '</p>' : '') + '<p class="dim">Found in the ' + G.where + '.</p><p class="dim">Worn by: ' + (wear.length ? wear.map(function (k) { return CNAME[k]; }).join(' & ') : 'Nobody') + '</p>' +
      '<div class="ginacts"><button class="' + (on ? '' : 'hot') + '" data-a="geq" data-s="' + slot + '" data-g="' + (on ? '' : sel) + '">' + (on ? 'Unequip' : oth ? 'Move from ' + CNAME[other(ch)] + ' & Equip' : 'Equip') + '</button>' +
      '</div></div></div>'; /* v6.5.85 acc-off: 'Show/Hide on sprite' removed */
  }
  return h + '</div>';
}

function gearPane(inPl) {
  var ch = pWho(); W.gch = ch; gearSeenInit();
  var h = '<div class="pgear v467" data-ch="' + ch + '">';
  if (W.gpick === 'tm' && ofOpen()) h += ofPicker(ch); else if (W.gpick === 'head' || W.gpick === 'acc') h += gearPicker(ch, W.gpick);
  else h += gearLoadout(ch);
  return h + '</div>';
}

function playerPane() {
  var ch = pWho(), sub = pSub(); W.pch = ch; W.pv = null;
  if (sub === 'gear') W.gch = ch;
  var neu = hasNewGear() || ['head', 'acc'].some(function (s) { var ac = gearAvailCount(s, ch); return !gearEq(s, ch) && ac.avail > 0; });
  var h = '<div class="ppl v467" data-s="' + sub + '" data-ch="' + ch + '"><div class="psub four" role="tablist">';
  PSUBS.forEach(function (t) {
    h += '<button data-a="psub" data-s="' + t[0] + '"' + (t[0] === sub ? ' class="on" aria-current="page"' : '') + '><i>' + t[1] + '</i>' + t[2] + (t[0] === 'gear' && neu ? '<i class="gdot" aria-label="new gear"></i>' : '') + '</button>';
  });
  h += '</div>';
  ev('world:menu:player:' + ch + ':' + sub);
  if (sub === 'status') {
    h += pchSwitch(ch) + '<div class="pstHero"><i class="pbig" style="background-image:url(' + ((typeof ptPaintUrl === 'function' && ptPaintUrl(ch, 'neutral')) || IMG[ch === 'ryo' ? 'ryo_plain' : 'aoi_blade']) + ')">' + gearPt(ch) + '</i><div class="phi"><b>' + CNAME[ch] + ' ' + SURNAME[ch] + '</b><small>' + (ch === SAVE.act ? '\u2713 Lead' : 'Partner') + '</small>' + statusVitals() + '</div></div>' + statusEffects(ch) + statusBondBlock();
  } else if (sub === 'deck') {
    var C = ch === SAVE.act ? SAVE : (SAVE.chars[ch] || {}), n = (C.deck || []).length;
    h += pchSwitch(ch) + '<p class="pnote">' + n + ' cards in deck \u00b7 tap a card for the full viewer</p><div class="pdeck" data-ch="' + ch + '"><h4>Current deck <small>' + n + '</small></h4><div class="pdg" data-w="deck"></div><h4>Owned, not in the deck <small class="pdsn"></small></h4><div class="pdg" data-w="spare"></div><p class="pnote">Deck changes and upgrades happen at the <b>Training Room</b> table.</p></div>';
    ev('world:menu:cards');
  } else if (sub === 'gear') {
    h += pchSwitch(ch) + gearPane(true); ev('world:gear:pane:' + ch + ':' + (W.gpick || 'loadout'));
  } else {
    h += itemsPane();
  }
  return h + '</div>';
}

/* ---- Codex categories (Monster Hunter split) ---- */
var CX_CAST = [
  { id: 'ryo', n: 'Ryo Kazan', img: 'ryo_plain_fig', role: 'Flame-Touched Transfer Student', lore: 'Delinquent transfer chosen by the Flame. Heavy fists, Ember Breaker specials that burn through a guard, leads from the front.', always: 1 },
  { id: 'aoi', n: 'Aoi Hayase', img: 'aoi_blade_fig', role: 'Shrine Heir & Partner', lore: 'Disciplinary officer and Warden heir. Blade and talisman work; keeps Ryo honest.', always: 1 },
  { id: 'nurse', n: (typeof nurseLabel === 'function' ? nurseLabel() : 'Nurse'), img: 'nurse_fig', role: 'Infirmary Ally', lore: 'Heals, briefs, and houses rescued students. Campus intel hub.', need: function () { return nurseDone() || told('nurse'); } },
  { id: 'warden1', n: 'Sora', img: 'warden1_fig', role: 'Shrine Warden', lore: 'Family at the broken shrine.', need: function () { return !!(SAVE.ch1 || SAVE.sc && SAVE.sc.fox); } },
  { id: 'warden2', n: 'Kenji', img: 'warden2_fig', role: 'Shrine Warden', lore: 'Family at the broken shrine.', need: function () { return !!(SAVE.ch1 || SAVE.sc && SAVE.sc.fox); } },
  { id: 'warden3', n: 'Yuki', img: 'warden3_fig', role: 'Shrine Warden', lore: 'Family at the broken shrine.', need: function () { return !!(SAVE.ch1 || SAVE.sc && SAVE.sc.fox); } },
  { id: 'ota', n: 'Ota', img: 'ota_fig', get role() { return (SAVE.sc && SAVE.sc.rdDead === 'ota') ? 'Intro Student \u00b7 Drained' : 'Intro Student'; },
    get lore() { return (SAVE.sc && SAVE.sc.rdDead === 'ota') ? 'The student you and Aoi pulled out of the hallway crowd on the first day and carried to the nurse\u2019s office. He was getting better in the lower cot until Gouki walked in and drained him. He never woke.' : 'The student you and Aoi pulled out of the hallway crowd on the first day and carried to the nurse\u2019s office. He is resting in the lower cot, weak but getting better.'; },
    need: function () { return !!(SAVE.sc && SAVE.sc.otaIn); } } /* arai-nurse */
];
var CX_STU = [ /* v4.72 #20: every student has a cel portrait (img) */
  { id: 'hina', n: 'Nishino Hina', img: 'hina_fig', where: 'Library', sq: null },
  { id: 'kenta', n: 'Ishida Kenta', img: 'kenta_fig', where: 'Library Stacks', sq: 'sq_kenta' },
  { id: 'mio', n: 'Takeda Mio', img: 'mio_fig', where: 'Library', sq: null },
  { id: 'yuto', n: 'Sakai Yuto', img: 'yuto_fig', where: 'Library / Hallway', sq: 'sq_yuto' },
  { id: 'kaedef', n: 'Hoshino Kaede', img: 'kaedef_fig', where: 'Art & Music Wing', sq: null },
  { id: 'rikuf', n: 'Ono Riku', img: 'rikuf_fig', where: 'Art & Music Wing', sq: 'sq_riku' },
  { id: 'ayaf', n: 'Kimura Aya', img: 'ayaf_fig', where: 'Art & Music Wing', sq: 'sq_aya' },
  { id: 'art_stu', n: 'Fujii Kaito', img: 'art_stu_fig', where: 'the Print Studio', sq: null, got: function () { return typeof artKaitoMet === 'function' ? artKaitoMet() : !!(typeof artS === 'function' && artS().e && artS().e.hallb); } } /* sun3-dread-art: Kaito is met at the print press now (the bond scene's first-year is nameless) */,
  { id: 'cafe_stu', n: 'Taniguchi Haru', img: 'cafe_stu_fig', where: 'the Cafeteria Break Room', sq: null, got: function () { return !!(typeof cafS === 'function' && cafS().e && cafS().e.bond); } }
];
var CX_PLACE_IDS = ['shrine', 'gym', 'infirmary', 'hall', 'library', 'artwing', 'cafeteria', 'storehouse', 'dungeon', 'pool', 'science', 'oldwing', 'vend'];

function cxFoodTried(k) {
  SAVE.cxFood = SAVE.cxFood || {};
  if (SAVE.cxFood[k]) return true;
  if (HITEM[k] && (SAVE.heal || []).indexOf(k) >= 0) return true;
  return !!SAVE.cxFood[k];
}
function cxFoodMark(k) { SAVE.cxFood = SAVE.cxFood || {}; SAVE.cxFood[k] = 1; save(); }

function cxCatList(cat) {
  if (cat === 'cast') return CX_CAST.map(function (e) { var ok = e.always || (e.need && e.need()); return { id: e.id, lab: ok ? e.n : '???', sub: e.role, ok: ok, raw: e }; });
  if (cat === 'foes') {
    var out = [];
    [{ id: 'gouki', tier: 'Boss' }].concat(
      [{ id: 'mb_lib', tier: 'Sub-Boss' }, { id: 'mb_art', tier: 'Sub-Boss' }, { id: 'mb_cafe', tier: 'Sub-Boss' }, { id: 'mb_field', tier: 'Sub-Boss' }, { id: 'hall_mon', tier: 'Mini-Boss' }],
      ['bully1', 'bully2', 'bully3', 'bully4'].map(function (id) { return { id: id, tier: 'Delinquent' }; }),
      (c2On() || ['c2_punk', 'c2_suit', 'c2_boso', 'c2_hustler'].some(function (k) { return cxLv(k) > 0; }) ? ['c2_punk', 'c2_suit', 'c2_boso', 'c2_hustler'] : []).map(function (id) { return { id: id, tier: 'Street Crew' }; }) /* v5.1 */,
          ).forEach(function (e) {
      var lv = cxLv(e.id), ok = lv > 0 || (e.id.indexOf('mb_') === 0 && known(e.id)) || (e.id === 'gouki' && (known('gouki') || goukiDown() || told('gouki')));
      out.push({ id: e.id, lab: ok ? cxName(e.id) : '???', sub: e.tier, ok: ok, tier: e.tier });
    });
    return out;
  }
  if (cat === 'stu') return CX_STU.map(function (e) {
    var rescued = !!(SAVE.saved && SAVE.saved.indexOf(e.id.replace(/f$/, '')) >= 0) || (e.id === 'kenta' && typeof libS === 'function' && libS() && libS().kenta) || (SAVE.saved && ['hina','kenta','mio','yuto','kaede','riku','aya'].some(function () { return false; }));
    /* rescued via SAVE.saved using base ids from QSTU */
    var base = e.id.replace(/f$/, '');
    var ok = !!(SAVE.saved && (SAVE.saved.indexOf(base) >= 0 || SAVE.saved.indexOf(e.id) >= 0)); if (e.got) ok = e.got();
    if (e.id === 'kenta' && beaten('mb_lib') && !(typeof libS === 'function' && libS() && libS().kenta)) return { id: e.id, lab: 'Ishida Kenta', sub: 'Missed', ok: 1, miss: 1, raw: e };
    return { id: e.id, lab: ok ? e.n : '???', sub: ok ? ((SAVE.sc && SAVE.sc.rdDead && e.id === SAVE.sc.rdDead + 'f') ? 'Lost \u00b7 drained in the nurse\u2019s office' : 'Rescued \u2713 \u00b7 ' + e.where) : 'Unmet', ok: ok, raw: e };
  });
  if (cat === 'places') return CX_PLACE_IDS.map(function (id) {
    var ok = cxLv(id) > 0 || (id === 'infirmary' && nurseDone()) || (id === 'gym' && (told('gouki') || goukiDown())) || (id === 'shrine' && told('fox'));
    return { id: id, lab: ok ? cxName(id) : '???', sub: (CXD[id] && CXD[id].k) || 'Place', ok: ok };
  });
  if (cat === 'food') {
    var out = [];
    Object.keys(FOODS).forEach(function (k) {
      var F = FOODS[k], tried = cxFoodTried(k);
      out.push({ id: 'food_' + k, lab: F.ic + ' ' + F.n, sub: tried ? 'Tried' : 'Food machine', ok: 1, food: k, kind: 'food' });
    });
    Object.keys(HITEM).forEach(function (k) {
      var H = HITEM[k], tried = cxFoodTried(k) || (SAVE.heal || []).indexOf(k) >= 0;
      out.push({ id: 'heal_' + k, lab: H.ic + ' ' + H.n, sub: tried ? 'Found' : 'Recovery', ok: 1, heal: k, kind: 'heal' });
    });
    return out;
  }
  return [];
}

function cxCatInfo(cat, item) {
  if (!item || !item.ok) return '<div class="cxinfo"><b>???</b><p class="dim">Not discovered yet.</p></div>';
  if (cat === 'cast') {
    var e = item.raw, img = ((e.id === 'aoi' || e.id === 'ryo') && typeof ptPaintUrl === 'function' && ptPaintUrl(e.id, 'neutral')) || ((e.id === 'nurse' || (e.img === 'nurse_fig')) && typeof nursePtUrl === 'function' && nursePtUrl()) || ((e.img && IMG[e.img]) ? IMG[e.img] : (IMG[e.img + '_fig'] || ''));
    return '<div class="cxinfo">' + (img ? '<i class="cxpt" style="background-image:url(' + img + ')"></i>' : '') + '<b>' + e.n + '</b><small>' + e.role + '</small><p>' + e.lore + '</p></div>';
  }
  if (cat === 'food') {
    if (item.kind === 'food') {
      var F = FOODS[item.food], heal = Math.round(FOOD.pct * MAXHP);
      return '<div class="cxinfo"><b style="font-size:28px">' + F.ic + '</b><b>' + F.n + '</b><small>Food machine \u00b7 \u00a5' + FOOD.cost + '</small><p>Eaten on the spot for <b>+' + Math.round(FOOD.pct * 100) + '% HP</b> (+' + heal + ').</p><p class="dim">' + (cxFoodTried(item.food) ? 'Tried.' : 'Not tried yet.') + '</p></div>';
    }
    var H = HITEM[item.heal], flat = Math.round(H.pct * MAXHP);
    return '<div class="cxinfo"><b style="font-size:28px">' + H.ic + '</b><b>' + H.n + '</b><small>Carryable \u00b7 ' + Math.round(H.pct * 100) + '% HP (+' + flat + ')</small><p>From First Aid, drops, or Training stock. Use in Menu \u203a Player \u203a Items.</p><p class="dim">' + (cxFoodTried(item.heal) || (SAVE.heal || []).indexOf(item.heal) >= 0 ? 'Found / carried.' : 'Not found yet.') + '</p></div>';
  }
  if (cat === 'stu') {
    var e = item.raw;
    if (item.miss) return '<div class="cxinfo"><b>' + e.n + '</b><small>Missed</small><p class="dim">Left the Library without joining the nurse\'s hallway group.</p></div>';
    var hang = SQ_WHO_ROOM[e.id] || SQ_WHO_ROOM[e.id.replace(/f$/, '')] || null;
    var sq = e.sq && typeof SQDEF !== 'undefined' && SQDEF[e.sq] ? SQDEF[e.sq].n : '';
    return '<div class="cxinfo">' + (e.img && IMG[e.img] ? '<i class="cxpt" style="background-image:url(' + IMG[e.img] + ')"></i>' : '') + '<b>' + e.n + '</b><small>Rescued \u2713 \u00b7 was trapped in ' + e.where + '</small>' +
      (hang ? '<p>Now in the ' + hang[1] + '.</p>' : '<p>Safe in the Nurse\'s building.</p>') +
      (sq ? '<p class="dim">Side quest: ' + sq + '</p>' : '') + '</div>';
  }
  /* foes + places: reuse CXD dossier */
  var id = item.id, e = CXD[id] || {}, lv = cxLv(id), c = CD.chars[id] || {}, person = !!CD.chars[id];
  var img = (id === 'nurse' && typeof nursePtUrl === 'function' && nursePtUrl()) || (e.img && IMG[e.img] ? IMG[e.img] : '');
  var h = '<div class="cxinfo">' + (img ? '<i class="cxpt" style="background-image:url(' + img + ')"></i>' : '') + '<b>' + cxName(id) + '</b><small>' + (item.tier || c.title || e.k || '') + '</small>';
  if (e.a) h += '<p>' + e.a + '</p>';
  else if (person) h += '<p>' + (c.title || 'Possessed delinquent') + '. ' + (c.hp || 18) + ' HP.</p>';
  if (id.indexOf('bully') === 0 || person) h += cxLvInfo(id);
  if (person) h += '<p class="cxc"><b>Cards:</b> ' + cxCards(id) + '</p>';
  if (id.indexOf('bully') === 0) h += '<p class="dim">Drop: 10% Common card. Ambush near campus level.</p>';
  if (id === 'gouki') h += '<p class="dim">Gym Boss \u00b7 HP 46. Dark relic revival until you finish him.</p>';
  if (e.b) h += lv >= 2 ? '<p class="cxb">' + e.b + '</p>' : '<p class="dim">' + (e.more || 'Win against them to learn more.') + '</p>';
  if (id === 'mb_lib' || id === 'quietlamp') { var ql = CXD.quietlamp; if (ql) h += '<p class="dim"><b>' + ql.n + '</b> \u2014 ' + ql.a + '</p>'; }
  return h + '</div>';
}

function codexPane(sec) {
  sec = sec || W.cxs || 'enc';
  if (sec !== 'how' && sec !== 'enc' && sec !== 'soda') sec = 'enc';
  var h = '<div class="cxsec"><button data-a="cxs" data-s="enc"' + (sec === 'enc' ? ' class="on"' : '') + '>Encyclopedia</button><button data-a="cxs" data-s="soda"' + (sec === 'soda' ? ' class="on"' : '') + '>Sodas</button><button data-a="cxs" data-s="how"' + (sec === 'how' ? ' class="on"' : '') + '>How to Play</button></div>';
  if (sec === 'soda') {
    var sk = Object.keys(SODA_K), ss = SODA_K[W.cxSoda] ? W.cxSoda : sk[0], seen = SAVE.sodaSeen || {};
    return h + '<div class="cxenc cxsoda"><div class="cxlist">' + sk.map(function (k) { return '<button data-a="cxsoda" data-k="' + k + '"' + (k === ss ? ' class="on"' : '') + ' style="color:' + SODA_K[k].c + '"><small>Soda</small>' + SODA_K[k].n + '</button>'; }).join('') +
      '</div><div class="cxinfo"><b style="color:' + SODA_K[ss].c + '">' + SODA_K[ss].ic + ' ' + SODA_K[ss].n + '</b><small>' + SODA_K[ss].fx + '</small><p>' + SODA_K[ss].d + '</p><p class="dim">' + (seen[ss] ? 'You have tried this one.' : 'Not tried yet.') + ' Every machine sells the same can (\u00a5' + SODA.cost + '); the flavour is a surprise until you drink it. One soda per fight.</p>' + SODA_IND + '</div></div>';
  }
  if (sec === 'how') {
    var tips = Object.keys(CXD).filter(function (id) { return CXD[id].k === 'Tip'; }).sort();
    return h + '<div class="cxhow">' + HOWTO.map(function (t) { return '<h4>' + t[0] + '</h4><p>' + t[1] + '</p>'; }).join('') +
      (tips.length ? '<h4>Unlocked Tips</h4>' + tips.map(function (id) { return '<details class="cxtip"><summary>' + (CXD[id].n || id) + '</summary><p>' + (CXD[id].a || '') + '</p></details>'; }).join('') : '') + '</div>';
  }
  var cat = ({ cast: 1, foes: 1, stu: 1, places: 1, food: 1 }[W.cxCat] ? W.cxCat : 'cast');
  var list = cxCatList(cat);
  var sel = list.find(function (x) { return x.id === W.cxSel; }) || list.find(function (x) { return x.ok; }) || list[0];
  if (sel) W.cxSel = sel.id;
  h += '<div class="cxcats" role="tablist">' + CXCAT.map(function (c) { return '<button data-a="cxcat" data-s="' + c[0] + '"' + (c[0] === cat ? ' class="on"' : '') + '>' + c[1] + '</button>'; }).join('') + '</div>';
  h += '<div class="cxenc"><div class="cxlist">' + list.map(function (x) {
    return '<button data-a="cx" data-id="' + x.id + '"' + (sel && x.id === sel.id ? ' class="on"' : '') + '><small>' + (x.sub || '') + '</small>' + x.lab + '</button>';
  }).join('') + '</div>' + cxCatInfo(cat, sel) + '</div>';
  return h;
}

/* Override gear action handler for two-step picker + NEW clearing */
function gearAct(a, b) {
  var ch = pWho(); W.gch = ch;
  if (a === 'gch' || a === 'pch') { /* pch handled in pause */ }
  if (a === 'gpick') {
    if (b.dataset.s === 'tm') { if (!ofOpen()) return; W.gpick = 'tm'; ev('world:gear:pick:tm'); pause('player'); pRefocus('.gitile.on, .gback'); return; }
    W.gpick = b.dataset.s; W.gsel = gearEq(W.gpick, ch) || null; ev('world:gear:pick:' + W.gpick);
  } else if (a === 'gback') { W.gpick = null; W.gsel = null; }
  else if (a === 'gins') { W.gsel = b.dataset.g; gearMarkSeen(W.gsel); ev('world:gear:ins:' + W.gsel); }
  else if (a === 'gsl') { W.gpick = b.dataset.s === 'tm' && !ofOpen() ? null : b.dataset.s; }
  else if (a === 'ofeq') { if (!b.dataset.o) AU.play('gear_off', { gain: 0.9 }); ofWear(ch, b.dataset.o || null); pause('player'); pRefocus('.gitile.on'); return; }
  else if (a === 'geq') {
    var gid = b.dataset.g || null; if (gid) gearMarkSeen(gid);
    if (!gid) AU.play('gear_off', { gain: 0.9 });
    var r = gearSet(b.dataset.s, gid, ch);
  } else if (a === 'ghide') gearHide(b.dataset.s, b.dataset.on === '1', ch);
  var focus = a === 'gpick' ? '.gitile, .gback' : a === 'gback' ? '.gslbox[data-s="' + (b.dataset.s || 'head') + '"]' : '.gitile.sel, .gslbox.on, .psub button[data-s="gear"]';
  pause('player'); pRefocus(focus);
}

function legApply(tab) {
  if (!LEGT[tab]) return tab;
  var L = LEGT[tab];
  if (L[0] === 'player') {
    W.pv = null; W.pch = W.pch || SAVE.act;
    if (L[1] === 'deck' || L[1] === 'gear' || L[1] === 'items' || L[1] === 'status') {
      W.psub = L[1];
      if (L[1] === 'gear' && (W.gch === 'aoi' || W.gch === 'ryo')) W.pch = W.gch;
    }
  } else if (L[0] === 'journal') {
    if (L[1]) W.jtab = L[1];
  } else if (L[1]) W.sset = L[1];
  return L[0];
}

/* ================= v4.69 (Ernest #7 / #8): every active quest on the map at once + Journal rows + Quest Details ================= */
var QT_DG = { mb_lib: 'lib', mb_art: 'art', mb_cafe: 'cafe', mb_field: 'field' };
var QT_BOSS = { lib: 'archive', art: 'stage', cafe: 'dining', field: 'track', gym: 'arena' };
var QT_BLD = { lib: 'Library', art: 'Art & Music Wing', cafe: 'Cafeteria', field: 'Sports Storehouse', gym: 'Gym' };
var QT_PLACE = { lib: 'library', art: 'artwing', cafe: 'cafeteria', field: 'storehouse' };
var SQ_ITEMROOM = { sq_kenta: 'ante', sq_aya: 'stage', sq_riku: 'dock', sq_yuto: 'booth' }; /* t738u: point the tracker at the holder rooms (Dish Room / Timing Booth), not the old kitchen / bay spots */
var SQ_GIVER_ROOM = { kenta: "Nurse's Hallway", yuto: "Nurse's Hallway", ayaf: 'Music Room', rikuf: 'Class 1-A' };
var SQ_PING_ROOM = { kenta: 'Hallway', yuto: 'Hallway', ayaf: 'Music Room', rikuf: 'Class 1-A' }; /* short turn-in room on the campus ping (same room the journal names) */
function qtG(dg) { return dg === 'lib' ? LIBG : dg === 'art' ? ARTG : dg === 'cafe' ? CAFG : dg === 'field' ? FLDG : dg === 'gym' ? GYMG : null; }
function qtRoomN(dg, k) { var G = qtG(dg), R = G && G[k]; if (!R) return QT_BLD[dg] || ''; return (QT_BLD[dg] || '') + ' \u00b7 ' + R.n.replace(/^[^\u00b7]*\u00b7 /, '').replace(/ \(safe room\)/, ''); }
function qtFoeRooms(dg) { var G = qtG(dg); return G ? Object.keys(G).filter(function (k) { return (G[k].foes || []).length; }) : []; }
function qOffMap() { SAVE.qOff = SAVE.qOff && typeof SAVE.qOff === 'object' ? SAVE.qOff : {}; return SAVE.qOff; }
function qIsOff(id) { return !!qOffMap()[id]; }
function qSetOff(id, off) { var m = qOffMap(); if (off) m[id] = 1; else delete m[id]; save(); ev('world:quest:track:' + id + ':' + (off ? 'inactive' : 'active')); }
function qtPlace(id) { return PLACES.find(function (z) { return z.id === id; }); }
function qtNurse(lab) { var n = qtPlace('infirmary'); return n ? { x: n.x, y: n.y - 30, lab: lab || 'Nurse' } : null; }
/* main quest: where it points right now (campus spot, building, rooms) */
function qtMain() {
  if (c2On()) return c2QT(); /* v5.0 Chapter Two */
  if (!SAVE.intro || SAVE.ch1) return null;
  if (!nurseDone()) { var n0 = qtNurse('Nurse'); return n0 ? { qid: 'main', kind: 'main', lab: 'Nurse', x: n0.x, y: n0.y, loc: "Infirmary \u00b7 Nurse's Office", rooms: [] } : null; }
  qEnsure(); var q = qCur(), r = null;
  if (q && q.d) {
    if (qReady()) { var n1 = qtNurse(); return n1 ? { qid: q.id, kind: 'main', lab: 'Nurse', x: n1.x, y: n1.y, loc: "Infirmary \u00b7 Nurse's Office", rooms: [] } : null; }
    if (q.id === 'q_gouki') return SAVE.gouki ? null : { qid: q.id, kind: 'main', lab: 'Gouki', x: GYM.x, y: GYM.y - 120, dg: 'gym', rooms: ['arena'], loc: qtRoomN('gym', 'arena') };
    var mq = MINIS.find(function (z) { return 'q_' + z.id === q.id; });
    if (mq) { if (beaten(mq.id)) { var n2 = qtNurse(); return n2 ? { qid: q.id, kind: 'main', lab: 'Nurse', x: n2.x, y: n2.y, loc: "Infirmary \u00b7 Nurse's Office", rooms: [] } : null; }
      var dg = QT_DG[mq.id], rooms = [QT_BOSS[dg]];
      if (dg === 'art' && typeof artMurN === 'function' && artMurN() < 3) { var S = artS(); rooms = ['clay', 'print', 'band'].filter(function (k) { var m = (ARTP[k] || [])[0]; return m && m.m && !(S.mur && S.mur[m.m]); }); if (!rooms.length) rooms = ['stage']; }
      return { qid: q.id, kind: 'main', lab: (mq.id === 'mb_lib' && !mzMet()) ? 'Library' : CD.chars[mq.id] ? CD.chars[mq.id].name.split(' ')[0] : 'Relay', x: mq.x, y: mq.y - 70, dg: dg, rooms: rooms, loc: qtRoomN(dg, rooms[0]) }; }
  }
  var m = nextRelay(); if (m && !known(m.id)) { var n3 = qtNurse(); return n3 ? { qid: 'main', kind: 'main', lab: 'Nurse', x: n3.x, y: n3.y, loc: "Infirmary \u00b7 Nurse's Office", rooms: [] } : null; }
  if (m) { var dg2 = QT_DG[m.id]; return { qid: 'main', kind: 'main', lab: (m.id === 'mb_lib' && !mzMet()) ? 'Library' : CD.chars[m.id] ? CD.chars[m.id].name.split(' ')[0] : 'Relay', x: m.x, y: m.y - 70, dg: dg2, rooms: [QT_BOSS[dg2]], loc: qtRoomN(dg2, QT_BOSS[dg2]) }; }
  if (!SAVE.gouki && !goukiDown()) return { qid: 'main', kind: 'main', lab: 'Gouki', x: GYM.x, y: GYM.y - 120, dg: 'gym', rooms: ['arena'], loc: qtRoomN('gym', 'arena') };
  return r; }
/* side quest: active (2) or ready (3) */
function qtSide(id) {
  if (typeof SQDEF === 'undefined' || !SQDEF[id]) return null; var D = SQDEF[id], s = sqState(id); if (s.st !== 2 && s.st !== 3) return null;
  var giv = SQ_WHO_ROOM[D.who] || [D.who, "Nurse's Hallway"];
  if (s.st === 3 || s.item) { var n = qtNurse(); return n ? { qid: id, kind: 'side', lab: giv[0].split(' ').pop() + ' \u00b7 ' + (SQ_PING_ROOM[D.who] || SQ_GIVER_ROOM[D.who] || giv[1]), x: n.x, y: n.y, rooms: [], loc: 'Infirmary \u00b7 ' + (SQ_GIVER_ROOM[D.who] || giv[1]) } : null; }
  var pl = qtPlace(QT_PLACE[D.dg]), rooms = id === 'sq_kenta' ? [] : id === 'sq_riku' ? (s.fl.rm || ['cooler', 'dock']).slice() : [SQ_ITEMROOM[id]];
  return { qid: id, kind: 'side', lab: QT_BLD[D.dg] === 'Sports Storehouse' ? 'Storehouse' : QT_BLD[D.dg] === 'Art & Music Wing' ? 'Art & Music' : QT_BLD[D.dg], x: pl ? pl.x : 0, y: pl ? pl.y - 40 : 0, noPl: !pl, dg: D.dg, rooms: rooms,
    loc: id === 'sq_kenta' ? QT_BLD[D.dg] + ' \u00b7 follow the voice' : id === 'sq_riku' ? QT_BLD[D.dg] + ' \u00b7 find both before the clock runs out' : qtRoomN(D.dg, SQ_ITEMROOM[id]) }; }
/* every quest with a live target; tracked = Active only (Inactive hides its markers) */
function questTargets(all) { if (c2On()) return c2Targets(all); /* v5.1: Ch.2 main + side */ var out = [], m = qtMain(); if (m && (all || !qIsOff(m.qid))) out.push(m);
  if (typeof SQ_IDS !== 'undefined') SQ_IDS.forEach(function (id) { var t = qtSide(id); if (t && !t.noPl && (all || !qIsOff(id))) out.push(t); });
  return out; }
/* campus pings: gold = Main, cyan = Side; quests sharing a spot fan out so none hides another */
function campusPings(omw, omh) { if (!pingOn()) return ''; var T = questTargets(false), seen = {}, h = '';
  T.forEach(function (t) { var key = Math.round(t.x / 40) + ',' + Math.round(t.y / 40), n = seen[key] = (seen[key] || 0) + 1, i = n - 1, ox = i ? (i % 2 ? 14 : -14) * Math.ceil(i / 2) : 0, oy = i ? 6 : 0;
    var loud = t.loud !== false; h += '<i class="mk ' + (loud ? 'ping' : 'quiet') + ' ' + t.kind + '" data-id="' + (t.kind === 'main' ? (t.lab === 'Nurse' ? 'nurse' : t.qid) : 'sq:' + t.qid) + '" data-q="' + t.qid + '" style="left:' + (t.x / omw * 100).toFixed(2) + '%;top:' + (t.y / omh * 100).toFixed(2) + '%;margin-left:' + ox + 'px;margin-top:' + oy + 'px"><b></b><span' + (i ? ' class="lo"' : '') + '>' + (t.kind === 'main' ? 'Next: ' : 'Side: ') + t.lab + '</span></i>'; });
  if (T.length) setTimeout(function () { ev('world:ping:map:' + T.map(function (t) { return t.qid; }).join(',')); }, 0);
  return h; }
/* floor-plan pings on the exact target room(s) of every active quest in this building */
function planPings(dg) { if (!pingOn()) return ''; var G = qtG(dg); if (!G) return ''; var h = '', per = {}, n = 0;
  questTargets(false).forEach(function (t) { if (t.dg !== dg) return; (t.rooms || []).forEach(function (k) { var R = G[k]; if (!R) return; var p = R.plan, i = per[k] = (per[k] || 0) + 1, cx = (p[0] + p[2]) / 2 + (i - 1) * 0.26 - (i > 1 ? 0.13 : 0), cy = p[1] + (p[3] - p[1]) * 0.28;
    n++; h += '<g class="qpg ' + t.kind + '" data-q="' + t.qid + '" data-room="' + k + '"><circle class="qpr" cx="' + cx.toFixed(3) + '" cy="' + cy.toFixed(3) + '" r="0.1"><animate attributeName="r" values="0.08;0.24" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="1.6s" repeatCount="indefinite"/></circle><circle class="qpd" cx="' + cx.toFixed(3) + '" cy="' + cy.toFixed(3) + '" r="0.075"/></g>'; }); });
  if (n) setTimeout(function () { ev('world:ping:plan:' + dg + ':' + n); }, 0);
  return h; }
function planDg() { var I = W.inside && INT[W.inside.id]; if (!I) return ''; if (I.c2) return 'c2'; return I.cafe ? 'cafe' : I.art ? 'art' : I.field ? 'field' : I.gym ? 'gym' : I.lib ? 'lib' : ''; }
function withPlanPings(html) { var dg = planDg(); if (!dg) return html; var i = html.lastIndexOf('</svg>'); return i < 0 ? html : html.slice(0, i) + planPings(dg) + html.slice(i); }

/* ---- Journal rows + details ---- */
function mainQuestRows(mode) { qEnsure(); var q = qCur(), rows = [];
  if (q && q.d && mode !== 'done') rows.push({ id: q.id, kind: 'main', n: q.d.n, st: qIsOff(q.id) ? 'off' : 'on' });
  return rows; }
function doneStoryRows() { qEnsure(); var rows = [], seen = {};
  if (told('nurse') && nurseDone()) rows.push({ id: 'q_nurse', kind: 'main', n: 'Met the School Nurse', st: 'done' });
  Object.keys(SAVE.qs || {}).forEach(function (k) { if ((SAVE.qs[k] | 0) === 9 && !seen[k]) { seen[k] = 1; var d = qDef(k); if (d) rows.push({ id: k, kind: 'main', n: d.n, st: 'done' }); } });
  if (goukiDown() && !seen.q_gouki) rows.push({ id: 'q_gouki', kind: 'main', n: qDef('q_gouki').n, st: 'done' });
  if (SAVE.ch1) rows.push({ id: 'q_ch1', kind: 'main', n: 'Chapter 1: His Game, Your Clock', st: 'done' });
  return rows; }
function sideRows(mode) { var rows = []; if (typeof sqMigrate === 'function') sqMigrate();
  if (typeof SQ_IDS !== 'undefined') SQ_IDS.forEach(function (id) { var D = SQDEF[id], s = sqState(id), st = s.st | 0;
    var missed = (id === 'sq_kenta' && beaten('mb_lib') && !(typeof libS === 'function' && libS() && libS().kenta) && st < 1) || (typeof libQGone === 'function' && libQGone(id)); if (!missed && typeof artQGone === 'function' && artQGone(id)) missed = true;
    if (mode === 'active') { if (st === 2 || st === 3) rows.push({ id: id, kind: 'side', n: D.n, st: st === 3 ? 'ready' : qIsOff(id) ? 'off' : 'on' }); return; }
    if (mode === 'done') { if (st === 9) rows.push({ id: id, kind: 'side', n: D.n, st: 'done' }); return; }
    if (missed) rows.push({ id: id, kind: 'side', n: D.n, st: 'missed' });
    else if (st === 0) rows.push({ id: id, kind: 'side', n: D.n, st: 'lock' });
    else rows.push({ id: id, kind: 'side', n: D.n, st: st === 1 ? 'avail' : st === 9 ? 'done' : st === 3 ? 'ready' : qIsOff(id) ? 'off' : 'on' }); });
  if ((SAVE.chapter | 0) >= 2 && typeof c2SqRows === 'function') rows = rows.concat(c2SqRows(mode)); /* this chapter's givers, including ones not accepted yet */
  if (typeof C2SQ !== 'undefined' && typeof c2Sq === 'function') Object.keys(C2SQ).forEach(function (id) {
    if (rows.some(function (r) { return r.id === id; })) return;
    var D = C2SQ[id], st = c2Sq(id).st | 0;
    if (mode === 'active') { if (st === 2 || st === 3) rows.push({ id: id, kind: 'side', n: D.n, st: st === 3 ? 'ready' : 'on' }); return; }
    if (mode === 'done') { if (st === 9) rows.push({ id: id, kind: 'side', n: D.n, st: 'done' }); return; }
    if (st >= 1) rows.push({ id: id, kind: 'side', n: D.n, st: st === 1 ? 'avail' : st === 9 ? 'done' : st === 3 ? 'ready' : 'on' });
  });
  return rows; }
var JST = { on: ['ACTIVE', 'on'], off: ['INACTIVE', 'off'], ready: ['TURN IN', 'rdy'], done: ['\u2713', 'ok'], avail: ['NEW', 'av'], lock: ['LOCKED', 'lk'], missed: ['MISSED', 'lk'] };
function jRow(r) { var S = JST[r.st] || ['', ''];
  return '<button class="jrow ' + r.kind + ' st-' + r.st + '" data-a="jq" data-q="' + r.id + '"><span class="jbadge ' + (r.kind === 'main' ? 'story' : 'side') + '">' + (r.kind === 'main' ? 'STORY' : 'SIDE') + '</span><b>' + r.n + '</b><i class="jst ' + S[1] + '">' + (r.st === 'on' ? '<em></em>' : '') + S[0] + '</i></button>'; }
function rewardMain(id) { if (id === 'q_gouki' || id === 'q_ch1') return 'Chapter One finale \u2014 ' + (!window.FFF_DBL_ON || window.FFF_DBL_ON() ? 'the Shared Double Attack and ' : '') + 'the road to Chapter Two'; /* dualgate */ if (id === 'q_nurse') return 'First aid + your first leads'; var xp = (STORY && STORY.BOND && STORY.BOND.XP.QUEST) | 0;
  return xp ? '+' + xp + ' Bond XP' : 'Story progress'; }
function questDetail(id) { var isSide = typeof SQDEF !== 'undefined' && !!SQDEF[id], o = { id: id, kind: isSide ? 'side' : 'main' }; if (/^cq[23]_/.test(id)) return c2QDetail(id, o); if (/^sq_c[23]_/.test(id)) return c2SqDetail(id, o);
  if (isSide) { var D = SQDEF[id], s = sqState(id), st = s.st | 0, giv = SQ_WHO_ROOM[D.who] || [D.who, ''], t = qtSide(id);
    o.n = D.n; o.giver = giv[0]; o.reward = SQ_REW[id] || '';
    o.prog = (typeof libQGone === 'function' && libQGone(id)) ? 'Missed \u2014 Yuto was taken to Gouki before you could ask.' : st === 9 ? 'Completed \u2014 reward earned.' : st === 3 ? 'Ready to turn in to ' + giv[0] + '.' : st === 1 ? 'Not accepted yet \u2014 talk to ' + giv[0] + ' to start.' : st === 0 ? (id === 'sq_kenta' && beaten('mb_lib') && !(libS() && libS().kenta) ? 'Missed \u2014 Kenta left before you rescued him.' : 'Locked \u2014 clear the ' + QT_BLD[D.dg] + ' first.')
      : !s.item ? sqStepLabel(id) + '.' : D.steps[2] + '.'; if (typeof artQGone === 'function' && artQGone(id)) o.prog = 'Missed \u2014 ' + artQWho(id) + ' was marched to the gym before you could ask.';
    o.loc = st === 9 ? 'Infirmary \u00b7 ' + (SQ_GIVER_ROOM[D.who] || giv[1]) : st === 1 || st === 3 ? 'Infirmary \u00b7 ' + (SQ_GIVER_ROOM[D.who] || giv[1]) : t ? t.loc : QT_BLD[D.dg];
    o.steps = D.steps.map(function (lab, i) { var ph = sqPh(id), ok = st === 9 || (st >= 2 && i < ph); return [lab, ok]; });
    o.canTrack = st === 2 || st === 3; o.off = qIsOff(id); o.status = st === 9 ? 'done' : st === 3 ? 'ready' : st === 2 ? (o.off ? 'off' : 'on') : st === 1 ? 'avail' : 'lock'; return o; }
  var NN = NURSE_NAME + ' (School Nurse)'; o.giver = id === 'q_ch1' ? 'The Kitsune Shrine' : NN;
  if (id === 'q_nurse') { o.n = 'Met the School Nurse'; o.prog = 'Completed \u2014 patched up and briefed.'; o.loc = "Infirmary \u00b7 Nurse's Office"; o.reward = rewardMain(id); o.status = 'done'; o.steps = []; return o; }
  if (id === 'q_ch1') { o.n = 'Chapter 1: His Game, Your Clock'; o.prog = 'Completed \u2014 family send-off at the shrine. Chapter Two: Fall Three, Burn Four is open.'; o.loc = 'Kitsune Shrine'; o.reward = rewardMain(id); o.status = 'done'; o.steps = []; return o; }
  var d = qDef(id) || { n: id, steps: [] }, cur = qCur(), st2 = (SAVE.qs && SAVE.qs[id]) | 0, active = cur && cur.id === id, tm = active ? qtMain() : null;
  o.n = d.n; o.reward = rewardMain(id); o.steps = d.steps.map(function (lab, i) { return [lab, st2 === 9 || (active && i < cur.st)]; });
  o.prog = st2 === 9 ? 'Completed.' : active ? (qReady() ? 'Ready to report back to ' + NURSE_NAME + '.' : 'Step ' + (cur.st + 1) + ' / ' + d.steps.length + ' \u2014 ' + d.steps[cur.st]) : 'Not started.';
  var mq = MINIS.find(function (z) { return 'q_' + z.id === id; }), dg = mq ? QT_DG[mq.id] : id === 'q_gouki' ? 'gym' : '';
  o.loc = tm ? tm.loc : st2 === 9 && dg ? qtRoomN(dg, QT_BOSS[dg]) : dg ? qtRoomN(dg, QT_BOSS[dg]) : "Infirmary \u00b7 Nurse's Office";
  o.canTrack = !!active; o.off = qIsOff(id); o.status = st2 === 9 ? 'done' : active ? (o.off ? 'off' : 'on') : 'lock'; return o; }
function questDetailHtml(id) { var o = questDetail(id), S = JST[o.status] || ['', ''];
  var h = '<div class="jdet ' + o.kind + '" data-q="' + id + '"><div class="jdh"><button class="jback" data-a="jqback" aria-label="Back to quests">\u2039 Back</button><span class="jbadge ' + (o.kind === 'main' ? 'story' : 'side') + '">' + (o.kind === 'main' ? 'Main Quest' : 'Side Quest') + '</span><i class="jst ' + S[1] + '">' + S[0] + '</i></div>';
  h += '<h3>' + o.n + '</h3><dl class="jdl"><dt>Quest giver</dt><dd class="jd-giver">' + o.giver + '</dd><dt>Progress</dt><dd class="jd-prog">' + o.prog + '</dd><dt>Location</dt><dd class="jd-loc">' + o.loc + '</dd><dt>Reward</dt><dd class="jd-rew">' + o.reward + '</dd></dl>';
  if (o.steps && o.steps.length) h += '<ol class="jsteps">' + o.steps.map(function (s) { return '<li class="' + (s[1] ? 'ok' : '') + '">' + s[0] + '</li>'; }).join('') + '</ol>';
  if (o.canTrack) h += '<button class="jtrack ' + (o.off ? 'off' : 'on') + '" data-a="jqtog" data-q="' + id + '" aria-pressed="' + (!o.off) + '"><i></i><span>' + (o.off ? 'Inactive \u2014 tap to track (map marker on)' : 'Active \u2014 tap to stop tracking (map marker off)') + '</span></button>';
  return h + '</div>'; }

