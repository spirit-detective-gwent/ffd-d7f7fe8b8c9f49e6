/* ===== New Game Plus = the normal new-game start (fresh()) plus a whitelist of carried-over keys =====
 * Nothing is "reset by hand" any more: ngBuild() starts from fresh() and copies only what is registered here, so every system added
 * later (roaming packs, Ch2 quests, boss splashes, ...) starts clean in NG+ with no extra work. To carry something over:
 *   ngKeep(['key', ...])                        always carried (Codex, tips, recipes, counters ...)
 *   ngOpt({ k, sec, title, ch, keys, apply })   a row on the New Game Plus screen: its keys are carried, apply(S, choice, opts) edits them
 *   ngSkill('gang' | 'tech', { k: 'saveKey' })  a learned-skill store. One line: the Gang skills / Genji's techniques option
 *                                               (Keep / Learn again) clears it. { k: 'cxNew', prefix: 'gsk_' } clears only those entries. */
var NG_OPTS = [], NG_KEEP = {}, NG_SKILLS = { gang: [], tech: [] };
/* === NGPLUS_FOLIO_JS_BEGIN === */
var NG_SETTINGS = ['binds', 'padBinds', 'padRev', 'pcScale', 'rumble', 'autoRun', 'audioMode', 'txtSize', 'musVol', 'sfxVol', 'shake', 'cam', 'flash', 'deadz', 'autoAdv', 'sort', 'ambRate', 'hhCon']; /* GGD-362: xpMode (Grinder) removed */
function ngKeep(keys) { keys.forEach(function (k) { NG_KEEP[k] = 1; }); }
function ngSkill(group, st) { (NG_SKILLS[group] = NG_SKILLS[group] || []).push(st); NG_KEEP[st.k] = 1; }
function ngSkillReset(S, group) { (NG_SKILLS[group] || []).forEach(function (st) {
  if (st.prefix) { var m = S[st.k]; if (m && typeof m === 'object') Object.keys(m).forEach(function (n) { if (n.indexOf(st.prefix) === 0) delete m[n]; }); }
  else S[st.k] = st.def === undefined ? null : JSON.parse(JSON.stringify(st.def)); }); }
function ngOpt(d) { d.keys = d.keys || []; NG_OPTS.push(d); ngKeep(d.keys); return d; }
function ngChars(S) { return [S].concat(Object.keys(S.chars || {}).map(function (k) { return S.chars[k]; }).filter(Boolean)); }
function ngFoeNow() { var cur = (root.FFF_UI && root.FFF_UI.ST && root.FFF_UI.ST.set && root.FFF_UI.ST.set.foeStr) || 'normal'; return (cur === 'weak' || cur === 'strong' || cur === 'max') ? cur : 'normal'; }
/* Always kept across all NG+ presets (Codex, Story Journal, tutorial tips, taught recipes, bag size, counters) */
ngKeep(['cx', 'cxNew', 'cxItem', 'cxFood', 'cxSeen', 'sodaSeen', 'gseen', 'tips', 'tipsV', 'icard', 'journalLog', 'craft', 'n9craft', 'phBag', 'phMig', 'bagUp', 'wins', 'losses', 'essV', 'enhIntro']);

/* Approved 9-row Collector's Folio New Game+ registry (data-driven: future features add a row via ngOpt).
 * Maps all 12 legacy NG+ options plus Collector's Folio (resets in Classic & Fresh) and Shōnen Showdown (keeps in Classic, resets in Fresh). */
ngOpt({
  k: 'diff', title: 'Difficulty', sub: '', layout: 'four',
  base: ngFoeNow, fresh: 'normal', keepV: 'normal',
  ch: [['weak', 'Story'], ['normal', 'Normal'], ['strong', 'Hard'], ['max', 'Hardest']],
  rv: { weak: 'Story', normal: 'Normal', strong: 'Hard', max: 'Hardest' },
  apply: function (S, v) { S.foeStr = (v === 'weak' || v === 'strong' || v === 'max') ? v : 'normal'; }
});
ngOpt({
  k: 'bond', title: 'Bond Level', sub: 'Ryo &amp; Aoi\u2019s shared Bond Level &amp; XP', layout: 'stack',
  base: 'keep', fresh: 'reset', keepV: 'keep',
  ch: [['keep', 'Keep current Bond Level'], ['reset', 'Reset Bond Level']],
  rv: { keep: 'Keep current Bond Level', reset: 'Reset Bond Level' },
  keys: ['bond', 'c2hp'],
  apply: function (S, v, o) {
    /* Maps legacy 'bond' (path) + 'level' (Bond XP & c2hp). Honors legacy direct path/level callers too. */
    if (v === 'reset' || (o && o.level === 'reset')) {
      S.bond = { path: null, px: 0, picks: {} };
      S.c2hp = 0;
    } else if (v === 'fierce' || v === 'strategic' || v === 'balanced') {
      S.bond = S.bond || { px: 0, picks: {} };
      S.bond.path = v;
    } else {
      if (S.bond && typeof S.bond === 'object') {
        S.bond.picks = {};
        delete S.bond.ask;
      }
    }
  }
});
ngOpt({
  k: 'cards', title: 'Cards', sub: 'Collection &amp; decks',
  base: 'keep', fresh: 'fresh', keepV: 'keep',
  ch: [['keep', 'Keep collection'], ['fresh', 'Starter deck']],
  rv: { keep: 'Keep collection', fresh: 'Starter deck' },
  keys: ['deck', 'own', 'cards', 'nk', 'chars'],
  apply: function (S, v) {
    if (v === 'fresh') {
      ngChars(S).forEach(function (C) { C.deck = null; C.own = null; C.cards = null; C.nk = 0; });
      if (typeof STORY !== 'undefined' && STORY && STORY.ensure) STORY.ensure(S);
    }
  }
});
ngOpt({
  k: 'upgrades', title: 'Card upgrades', sub: 'Enhancements &amp; Spirit essences',
  base: 'keep', fresh: 'reset', keepV: 'keep',
  ch: [['keep', 'Keep'], ['reset', 'Reset']],
  rv: { keep: 'Kept', reset: 'Reset' },
  keys: ['lv', 'lp', 'sigLv', 'ds', 'ess', 'seal', 'books'],
  apply: function (S, v, o) {
    /* Maps legacy 'enh' (lv/lp/sigLv/ds) + 'ess' (ess/seal/books). */
    var resetEnh = (v === 'reset') || (o && o.enh === 'fresh');
    var resetEss = (v === 'reset') || (o && o.ess === 'reset');
    if (resetEnh) {
      var back = 0;
      ngChars(S).forEach(function (C) { back += refundChar(C); });
      if (!resetEss) S.ess = (S.ess | 0) + back;
    }
    if (resetEss) {
      S.ess = 0; S.seal = 0; S.books = { common: 0, uncommon: 0 };
    }
  }
});
ngOpt({
  k: 'skills', title: 'Skills &amp; Techniques', sub: 'Genji\u2019s techniques &amp; street skills',
  base: 'keep', fresh: 'reset', keepV: 'keep',
  ch: [['keep', 'Keep'], ['reset', 'Learn again']],
  rv: { keep: 'Kept', reset: 'Learn again' },
  keys: ['crewRep'],
  apply: function (S, v, o) {
    /* Maps legacy 'tech' (Genji lessons) + 'gang' (street/gang skills) + 'rep' (Crew standing). */
    var rstTech = (v === 'reset') || (o && o.tech === 'reset');
    var rstGang = (v === 'reset') || (o && o.gang === 'reset');
    var rstRep = (v === 'reset') || (o && o.rep === 'reset');
    if (rstTech) ngSkillReset(S, 'tech');
    if (rstGang) ngSkillReset(S, 'gang');
    var st = (S.dg && S.dg.c2 && S.dg.c2.stand) || S.crewRep || {};
    S.crewRep = rstRep ? { arc: 0, neo: 0, bat: 0, dep: 0 } : { arc: st.arc | 0, neo: st.neo | 0, bat: st.bat | 0, dep: st.dep | 0 };
  }
});
ngOpt({
  k: 'items', title: 'Healing ingredients', sub: 'Healing items &amp; recipe ingredients',
  base: 'keep', fresh: 'reset', keepV: 'keep',
  ch: [['keep', 'Keep'], ['reset', 'Reset']],
  rv: { keep: 'Kept', reset: 'Reset' },
  keys: ['heal', 'soda', 'sodaOn', 'sodaK', 'herbs'],
  apply: function (S, v) {
    if (v === 'reset') {
      S.heal = []; S.soda = {}; S.sodaOn = 0; S.sodaK = '';
      S.herbs = S.herbs && typeof S.herbs === 'object' ? S.herbs : {};
      ['leaf', 'ginger', 'gauze', 'tape', 'kelp', 'bonito', 'pearl'].forEach(function (k) { S.herbs[k] = 0; });
    }
  }
});
ngOpt({
  k: 'folio', title: 'Collector\u2019s Folio', sub: 'Your Sh\u014dnen Showdown collector cards',
  base: 'reset', fresh: 'reset', keepV: 'keep', /* Classic NG+ & Fresh Start both reset Collector's Folio; Custom lets player choose */
  ch: [['keep', 'Keep'], ['reset', 'Reset']],
  rv: { keep: 'Kept', reset: 'Reset' },
  keys: ['ssCards', 'ssCardSpots'],
  apply: function (S, v) {
    if (v === 'reset') {
      S.ssCards = {};
      S.ssCardSpots = {};
    } else {
      if (!S.ssCards || typeof S.ssCards !== 'object') S.ssCards = {};
      if (!S.ssCardSpots || typeof S.ssCardSpots !== 'object') S.ssCardSpots = {};
    }
  }
});
ngOpt({
  k: 'equip', title: 'Equipment &amp; Yen', sub: 'Accessories &amp; money',
  base: 'keep', fresh: 'reset', keepV: 'keep',
  ch: [['keep', 'Keep'], ['reset', 'Reset']],
  rv: { keep: 'Kept', reset: 'Reset' },
  keys: ['gear', 'items'],
  apply: function (S, v, o) {
    /* Maps legacy 'acc' (accessories/outfits/ofuda) + 'yen' (SAVE.items). */
    var rstAcc = (v === 'reset') || (o && o.acc === 'hide');
    var rstYen = (v === 'reset') || (o && o.yen === 'reset');
    if (rstAcc && S.gear) {
      delete S.gear.ofudaHold; delete S.gear.ofudaWait;
      S.gear.own = {}; S.gear.of = {}; S.gear.ofNew = {};
      Object.keys(S.gear.eq || {}).forEach(function (ch) {
        if (S.gear.eq[ch]) { S.gear.eq[ch].head = null; S.gear.eq[ch].acc = null; S.gear.eq[ch].tm = null; }
      });
    }
    if (rstYen) S.items = 0;
  }
});
ngOpt({
  k: 'shogun', title: 'Shōnen Showdown', sub: 'Kitsune BOY, tokens &amp; fighter gear',
  base: 'keep', fresh: 'reset', keepV: 'keep', /* Classic NG+ keeps Shōnen Showdown; Fresh Start resets it; Custom lets player choose */
  ch: [['keep', 'Keep'], ['reset', 'Reset']],
  rv: { keep: 'Kept', reset: 'Reset' },
  keys: ['hh', 'arcTok', 'ssMods'],
  apply: function (S, v) {
    if (v === 'reset') {
      S.hh = null;
      S.arcTok = null;
      S.ssMods = { owned: {}, eq: {} };
    }
  }
});

/* learned-skill stores: add a line here when a new learned skill gets a save key (or a Codex flag) */
ngSkill('tech', { k: 'c2les', def: null }); ngSkill('tech', { k: 'c2lesReady', def: '' }); ngSkill('tech', { k: 'c2kos', def: 0 }); ngSkill('tech', { k: 'evoLesson', def: 0 }); ngSkill('tech', { k: 'genjiTeach', def: 0 });
ngSkill('gang', { k: 'gsk', def: null }); ngSkill('gang', { k: 'cxNew', prefix: 'gsk_' });

function v640NgBase() { var o = {}; NG_OPTS.forEach(function (d) { o[d.k] = typeof d.base === 'function' ? d.base() : d.base; }); return o; }
function v640NgFresh() { var o = {}; NG_OPTS.forEach(function (d) { o[d.k] = d.fresh; }); return o; }
function v640NgSame(a, b) { return a && b && NG_OPTS.every(function (d) { return a[d.k] === b[d.k]; }); }
function v640NgMode() {
  var o = W.ngOpt || v640NgBase();
  if (W.ngCustomPin) return 'custom';
  if (v640NgSame(o, v640NgBase())) return 'classic';
  if (v640NgSame(o, v640NgFresh())) return 'fresh';
  return 'custom';
}
/* the whole New Game Plus start as a pure function: old save + choices -> the save the run starts from (fresh() + the carried keys) */
function ngBuild(old, o) {
  var S = JSON.parse(JSON.stringify(old || fresh())), N = fresh();
  o = o || v640NgBase();
  if (!S.chars || typeof S.chars !== 'object') S.chars = {};
  NG_OPTS.forEach(function (d) {
    var v = o[d.k];
    if (v == null) v = typeof d.base === 'function' ? d.base() : d.base;
    if (d.apply) d.apply(S, v, o);
  });
  NG_SETTINGS.forEach(function (k) { if (S[k] !== undefined) N[k] = S[k]; });
  Object.keys(NG_KEEP).forEach(function (k) { if (S[k] !== undefined) N[k] = S[k]; });
  N.foeStr = S.foeStr || 'normal';
  N.ngp = ((old && old.ngp) | 0) + 1;
  /* Ernest (Dec 21, 2026): lifetime wins / losses: Classic NG+ keeps them, Fresh Start resets them to 0. Custom resets them to 0 when Bond Level is reset (or when Custom uses the Fresh Start choices) and keeps them otherwise. No menu row. */
  if (!v640NgSame(o, v640NgBase()) && (v640NgSame(o, v640NgFresh()) || o.bond === 'reset' || o.level === 'reset')) { N.wins = 0; N.losses = 0; }
  Object.keys(N.chars || {}).forEach(function (k) { var C = N.chars[k]; if (C) { C.gouki = 0; C.sp = 0; } });
  /* Ernest (Dec 22, 2026): anything missed last run can be found again in NG+ (its normal bond / quest / choice rules still apply). In every NG+ mode: clear the missed-unlock marks, the library lamp flag, Bando's cap "Later" wait, the old gear.keys (Locker 47 was removed on Dec 22, 2026; this only clears the old key from saves made before) and the old parked fighter HP (a stale low value made the paid hotel rest look needed at full health). */
  if (N.gear && typeof N.gear === 'object') { delete N.gear.miss; delete N.gear.lampOk; delete N.gear.capWait; delete N.gear.keys; }
  Object.keys(N.chars || {}).forEach(function (k) { var C = N.chars[k]; if (C && typeof C === 'object') delete C.hp; });
  if (N.bond && typeof N.bond === 'object') {
    N.bond.picks = {}; delete N.bond.ask;
    if (!N.bond.path) { delete N.bond.lock; N.bond.px = N.bond.px | 0; }
  }
  try { if (typeof STORY !== 'undefined' && STORY && STORY.ensure) STORY.ensure(N); } catch (e) {}
  return N;
}
function v640NgOpen(review) {
  var pickedOk = false; try { pickedOk = !!(root.FFF_NG_FROM_PICK && root.FFF_NG_PICK && root.FFF_NG_SLOT_OK && root.FFF_NG_SLOT_OK(root.FFF_NG_PICK)); } catch (ePk) {}
  if (!pickedOk && !v640Cleared() && !(SAVE && (SAVE.ch1 || SAVE.gouki))) { toast('Locked until Gouki.'); return; }
  try { if (!pickedOk && !SAVE.ch1 && !SAVE.gouki) load(); } catch (e) {}
  if (!W.ngOpt) { W.ngOpt = v640NgBase(); W.ngCustomPin = false; }
  NG_OPTS.forEach(function (d) { if (W.ngOpt[d.k] == null) W.ngOpt[d.k] = typeof d.base === 'function' ? d.base() : d.base; });
  var o = W.ngOpt, mode = v640NgMode(), box = document.getElementById('ngplus');
  if (!box) { box = document.createElement('div'); box.id = 'ngplus'; document.getElementById('app').appendChild(box); }
  function optBtns(d) {
    var cls = 'ngf-opt' + (d.layout === 'four' ? ' four' : '');
    return '<div class="' + cls + '">' + d.ch.map(function (p) {
      return '<button type="button" data-k="' + d.k + '" data-v="' + p[0] + '"' + (o[d.k] === p[0] ? ' class="on"' : '') + '>' + p[1] + '</button>';
    }).join('') + '</div>';
  }
  function rowHtml(d, idx) {
    var num = '<span class="ngf-n">' + (idx + 1) + '</span>';
    var titleBlock = '<div class="ngf-t"><b>' + d.title + '</b>' + (d.sub ? '<small>' + d.sub + '</small>' : '') + '</div>';
    if (d.layout === 'stack') {
      return '<div class="ngf-rw stack" data-row="' + d.k + '">' + num + '<div class="ngf-mid">' + titleBlock + optBtns(d) + '</div></div>';
    }
    return '<div class="ngf-rw" data-row="' + d.k + '">' + num + titleBlock + optBtns(d) + '</div>';
  }
  var h = '<div class="ngf-shell">';
  if (!review) {
    h += '<div class="ngf-top"><button type="button" class="ngf-back" data-a="back">\u2039 Back</button><h1 class="ngf-title">New Game +</h1><span></span></div>';
    h += '<p class="ngf-lead">Start a new playthrough. Choose what carries over.</p>';
    h += '<div class="ngf-pre">';
    h += '<button type="button" data-pre="classic"' + (mode === 'classic' ? ' class="on"' : '') + '><b>Classic NG+</b><small>Keep power \u00b7 new Folio</small></button>';
    h += '<button type="button" data-pre="fresh"' + (mode === 'fresh' ? ' class="on"' : '') + '><b>Fresh Start</b><small>Reset everything</small></button>';
    h += '<button type="button" data-pre="custom"' + (mode === 'custom' ? ' class="on"' : '') + '><b>Custom</b><small>Pick each row</small></button>';
    h += '</div>';
    h += '<div class="ngf-rows">' + NG_OPTS.map(rowHtml).join('') + '</div>';
    h += '<p class="ngf-foot">Codex entries &amp; Story Journal always stay with you.</p>';
    h += '<div class="ngf-actions"><button type="button" class="ngf-cta" data-a="review">Review \u203a</button></div>';
  } else {
    var modeLbl = mode === 'classic' ? 'Classic NG+' : mode === 'fresh' ? 'Fresh Start' : 'Custom';
    h += '<div class="ngf-top"><button type="button" class="ngf-back" data-a="edit">\u2039 Back</button><h1 class="ngf-title">Review</h1><span></span></div>';
    h += '<p class="ngf-lead">Here\u2019s how this run will start.</p>';
    h += '<div class="ngf-rev-pill">' + modeLbl + '</div>';
    h += '<div class="ngf-rows">';
    NG_OPTS.forEach(function (d, idx) {
      var val = o[d.k];
      var isKeep = (d.k === 'diff') ? true : (val === (typeof d.keepV === 'function' ? d.keepV() : (d.keepV || 'keep')));
      var valTxt = (d.rv && d.rv[val]) || val;
      h += '<div class="ngf-rev-row" data-row="' + d.k + '"><span class="ngf-n">' + (idx + 1) + '</span><i class="ngf-mark' + (isKeep ? ' keep' : '') + '">' + (isKeep ? '\u2713' : '\u25cb') + '</i><b>' + d.title + '</b><em' + (isKeep ? '' : ' class="rst"') + '>' + valTxt + '</em></div>';
    });
    h += '</div>';
    h += '<p class="ngf-foot">Your cleared save stays safe in its slot. Codex entries &amp; Story Journal always stay with you.</p>';
    h += '<div class="ngf-actions"><button type="button" class="ngf-cta" data-a="start">Start New Game +</button><button type="button" class="ngf-subbtn" data-a="edit">Edit choices</button></div>';
  }
  h += '</div>';
  box.innerHTML = h;
  box.className = 'on ngf';
  box.onclick = function (evn) {
    var b = evn.target.closest('button'); if (!b) return;
    if (b.dataset.pre) {
      try { AU.play('ui_sel'); } catch (e) {}
      if (b.dataset.pre === 'fresh') { W.ngCustomPin = false; W.ngOpt = v640NgFresh(); }
      else if (b.dataset.pre === 'classic') { W.ngCustomPin = false; W.ngOpt = v640NgBase(); }
      else { W.ngCustomPin = true; if (!W.ngOpt) W.ngOpt = v640NgBase(); }
      v640NgOpen(false); return;
    }
    if (b.dataset.k) {
      try { AU.play('ui_sel'); } catch (e) {}
      W.ngOpt[b.dataset.k] = b.dataset.v;
      if (!v640NgSame(W.ngOpt, v640NgBase()) && !v640NgSame(W.ngOpt, v640NgFresh())) W.ngCustomPin = false;
      v640NgOpen(false); return;
    }
    if (b.dataset.a === 'review') { try { AU.play('ui_sel'); } catch (e) {} v640NgOpen(true); return; }
    if (b.dataset.a === 'edit') { try { AU.play(b.classList.contains('ngf-back') ? 'ui_back' : 'ui_sel'); } catch (e) {} v640NgOpen(false); return; }
    if (b.dataset.a === 'back') { try { AU.play('ui_back'); } catch (e) {} box.className = ''; if (root.FFF_NG_FROM_PICK && typeof root.FFF_NG_SHOW_SLOTS === 'function') { ST.inWorld = false; try { root.FFF_NG_SHOW_SLOTS(); } catch (ePk) {} } return; }
    if (b.dataset.a === 'start') { try { AU.play('ui_sel'); } catch (e) {} box.className = ''; v640NgStart(W.ngOpt); }
  };
  ev('world:ngplus:open:' + (review ? 'review' : mode));
}
/* === NGPLUS_FOLIO_JS_END === */
function v640JournalSnap() {
  var names = [];
  try { if (typeof doneStoryRows === 'function') doneStoryRows().forEach(function (r) { if (r.n) names.push(r.n); }); } catch (e) {}
  if (typeof C2SQ_IDS !== 'undefined') C2SQ_IDS.forEach(function (id) { if ((c2Sq(id).st | 0) === 9) names.push(C2SQ[id].n); });
  SAVE.journalLog = names.filter(function (n, i) { return names.indexOf(n) === i; });
}
function v640NgStart(o) {
  o = o || v640NgBase();
  /* v6.5.13 (Ernest): New Game Plus from the title never entered the world. The map loop and camera never started, so the
   * opening froze at the bottom of the school map, and the save it wrote (opening not done) reloaded as an empty map. */
  var cold = !built || !W.on;
  try { if (!built) { if (!W.ryo) build(); built = true; W.restored = true; W.placed = true; } } catch (e) {}
  /* GGD-519: from the title picker the run is built from the chosen slot (Auto-save or Slots 1-3), not from whatever SAVE holds */
  var chosenBlob = null;
  try { if (root.FFF_NG_FROM_PICK && root.FFF_NG_PICK && root.FFF_NG_SLOT_OK && root.FFF_NG_SLOT_OK(root.FFF_NG_PICK)) chosenBlob = JSON.parse(JSON.stringify(root.FFF_NG_PICK)); } catch (ePk) {}
  root.FFF_NG_PICK = null; root.FFF_NG_FROM_PICK = false;
  if (chosenBlob) { Object.keys(SAVE).forEach(function (k) { delete SAVE[k]; }); Object.keys(chosenBlob).forEach(function (k) { SAVE[k] = chosenBlob[k]; }); }
  else { try { if (!SAVE.ch1 && !SAVE.gouki) load(); } catch (e2) {} }
  v640JournalSnap();
  /* back up the live autosave (fff_world) before the NG+ run replaces it; manual Slots 1-3 are never written here */
  try { var bakRaw = chosenBlob ? localStorage.getItem('fff_world') : null; localStorage.setItem(NGP_BAK, bakRaw || JSON.stringify(SAVE)); localStorage.setItem(NGP_BAK + '_t', String(Date.now())); localStorage.setItem(NGP_BAK + '_src', 'ngp'); /* dualgate */ } catch (e3) {}
  if (SAVE.act && SAVE.act !== 'ryo' && typeof switchChar === 'function') { try { switchChar('ryo'); } catch (e4) {} }
  var N = ngBuild(SAVE, o); /* GGD-519: when a picker slot was chosen, SAVE now holds that slot's blob (journal snap + Ryo swap applied), so Classic / Fresh / Custom build from it */
  try { if (typeof root.FFF_QDONE_RESET === 'function') root.FFF_QDONE_RESET('ngp'); } catch (eQd) {} /* v6.5.65: a new run's quest completes ring again */
  /* leave the world the way Reset story / Leave chapter do, then become the new save in place */
  W.scGen = (W.scGen | 0) + 1; try { if (typeof scKill === 'function') scKill(); } catch (eK) {}
  W.opMus = 0; W.opMapOn = 0; W.opFade = 0; W.scr = 0; W.ch1CardLive = 0;
  if (W.inside && typeof intExit === 'function') intExit(true);
  Object.keys(SAVE).forEach(function (k) { delete SAVE[k]; }); Object.keys(N).forEach(function (k) { SAVE[k] = N[k]; });
  try { var U = root.FFF_UI; if (U && U.ST && U.ST.set) { U.ST.set.foeStr = SAVE.foeStr; localStorage.setItem('fff_set', JSON.stringify(U.ST.set)); } } catch (eS) {}
  W.dgF = []; W.dgRelay = null; W.gymGouki = null; W.intBul = null; W.intNurse = null; W.carry = null; W.bxMem = {}; W.sitMem = {}; W.lvHud = null;
  W.gymBossBusy = 0; W.gkFx = 0; W.gkFloor = null; W._gkLast = null; /* v6.5.66: no Gouki finale runtime from the last run leaks into the NG+ gym */
  var world = document.getElementById('world'); if (world) world.classList.remove('inside', 'inroom', 'c2', 'c2town', 'c3');
  try { chSync(); } catch (eC) {}
  try { if (typeof c2ApplyHp === 'function') c2ApplyHp(); } catch (eH) {}
  SAVE.hp = MAXHP; SAVE.sp = 0;
  try { pcApply(); } catch (eP) {}
  var bqN = document.getElementById('wquest'); if (bqN) { bqN._qgen = (bqN._qgen | 0) + 1; bqN.className = ''; bqN.style.visibility = 'hidden'; bqN.dataset.k = ''; bqN.dataset.done = ''; }
  clearRoam(); W.crowdL = {}; W.fire = 0; if (typeof restockVend === 'function') restockVend();
  if (W.ryo) { W.ryo.x = SAVE.x; W.ryo.y = SAVE.y; W.ryo.dir = 3; if (W.aoi) { W.aoi.x = SAVE.x; W.aoi.y = SAVE.y + 60; } resetTrail(SAVE.x, SAVE.y, 3); leaderSprites(); }
  if (typeof syncMinis === 'function') syncMinis();
  save(); if (typeof hud === 'function') hud();
  try { if (typeof nurseSyncName === 'function') nurseSyncName(); } catch (eNS) {}
  ev('world:ngplus:' + SAVE.ngp + ':' + v640NgMode());
  if (cold) { W.dlg = false; W.paused = false; enter(false); return; } /* v6.5.13: enter() shows the map, starts its loop and camera, then the opening (SAVE.intro is 0) */
  var wp = document.getElementById('wpause'); if (wp && wp.classList.contains('on')) { wp.className = ''; wp.innerHTML = ''; } W.paused = false; W.path = [];
  if (root.FFF_UI && root.FFF_UI.show) root.FFF_UI.show('world');
  W.on = true; if (root.FFF) root.FFF.inWorld = true; W.dlg = true;
  try { layout(); camera(true); place(W.ryo); if (W.aoi) place(W.aoi); } catch (e5) {}
  if (!W.introRun) { W.introRun = true; var g = W.scGen | 0; setTimeout(function () { W.introRun = false; if ((W.scGen | 0) !== g) return; if (!SAVE.intro && typeof intro === 'function') intro(0); }, 120); }
}
var pause640 = pause;
pause = function (tab) { v640ClearReadyFloat(); return pause640(tab); };
var phOpenSettings640 = phOpenSettings;
phOpenSettings = function (from) { v640ClearReadyFloat(); return phOpenSettings640(from); };
root.FFF_NG_OPEN = function () { v640NgOpen(false); };
root.FFF_NG = { opts: NG_OPTS, keep: NG_KEEP, settings: NG_SETTINGS, skills: NG_SKILLS, build: ngBuild, base: v640NgBase, fresh: v640NgFresh, start: v640NgStart }; /* tests: tools/ngp_test.py */
root.V640 = {
  cleared: v640Cleared,
  openNg: function (review) { v640NgOpen(!!review); },
  check: function () {
    var out = { fee: (C2SQ.sq_c2_neo_2.fight || []).join(',') };
    try { if (!W.ryo) build(); } catch (e0) { out.build = String(e0 && e0.message || e0); }
    SAVE.chapter = 2; if (typeof aoiDullExpire === 'function') aoiDullExpire(); SAVE.craft = { potion: 1 }; SAVE.sc = { pot: 'learned' }; SAVE.hp = 40; SAVE.items = 20;
    var S = c2S(); S.e.sumire = 1; S.on = 1;
    try { c2Sumire(); var dlg = document.getElementById('wdlg'); out.herb = { on: !!(dlg && dlg.classList.contains('on')), labels: [].map.call(dlg ? dlg.querySelectorAll('button') : [], function (b) { return b.textContent; }).slice(0, 4) }; }
    catch (e) { out.herb = { threw: String(e && e.message || e) }; }
    SAVE.craft = {}; SAVE.sc = { pot: 'gather' }; SAVE.herbs = { leaf: 2, ginger: 0 };
    try { v630PotGatherTalk(); out.heldLeaf = (document.getElementById('wdlg').innerText || '').slice(0, 140); SAVE.herbs.ginger = 1; v630PotGatherTalk(); out.heldBoth = (document.getElementById('wdlg').innerText || '').indexOf('Bitter means') >= 0; }
    catch (e2) { out.heldErr = String(e2 && e2.message || e2); }
    out.pot = SAVE.sc && SAVE.sc.pot;
    S.e.roam = 1; S.qa = 'cq2_dig'; S.q.cq2_dig = 0; SAVE.qa = 'cq2_dig'; SAVE.qs = SAVE.qs || {}; SAVE.qs.cq2_dig = 0;
    ['sq_c2_arc_1', 'sq_c2_neo_1', 'sq_c2_bat_1', 'sq_c2_dep_1'].forEach(function (id) { c2Sq(id).st = 2; });
    SAVE.qTrack = 'sq_c2_bat_1'; SAVE.qTrackPick = 1;
    out.track = v640TrackId();
    out.targets = (c2Targets() || []).map(function (t) { return (v640PingLoud(t) ? '*' : '') + t.qid; });
    var bath = c2Sq('sq_c2_bat_2'); bath.st = 2; S.f.t_alley_0 = 1; S.f.t_alley_1 = 1; v640Repair();
    out.bath = c2Sq('sq_c2_bat_2').st;
    try { c2Go('town', [1200, 900, 0]); } catch (e3) { out.go = String(e3 && e3.message || e3); }
    out.mus = (AU.st.want || '') + '/' + (AU.st.track || '');
    out.room = W.inside && W.inside.id;
    try {
      if (typeof intGo === 'function') intGo('dl_gallery');
      var openN = 0, row = [];
      for (var x = 450; x <= 740; x += 20) { var ok = okAt(x, 210); row.push(ok ? 1 : 0); if (ok) openN++; }
      out.gallery = { open: openN, row: row.join('') };
    } catch (e4) { out.gallery = String(e4 && e4.message || e4); }
    return out;
  },
  journal: function () {
    try {
      var s = document.getElementById('settings'); if (s) s.classList.remove('on');
      var n = document.getElementById('ngplus'); if (n) n.className = '';
      if ($('#wdlg')) $('#wdlg').classList.remove('on');
      W.dlg = false; W.on = true;
      if (root.FFF_UI && root.FFF_UI.show) root.FFF_UI.show('world');
      pause('journal');
    } catch (e) {}
  },
  ready: function () { v640ReadyPop('sq_c2_bat_1'); },
  worldPop: function () {
    v640ClearReadyFloat();
    var p = document.getElementById('wpause'); if (p) { p.className = ''; p.innerHTML = ''; }
    var n = document.getElementById('ngplus'); if (n) n.className = '';
    var s = document.getElementById('settings'); if (s) s.classList.remove('on');
    var d = document.getElementById('wdlg'); if (d) d.classList.remove('on');
    W.paused = false; W.dlg = false; W.v640ReadyQ = ''; W.on = true;
    if (!W.ryo) build();
    try { c2Go('town', [1400, 1100, 0]); } catch (e) {}
    if (root.FFF_UI && root.FFF_UI.show) root.FFF_UI.show('world');
    if (typeof layout === 'function') layout();
    if (typeof camera === 'function') camera(true);
    place(W.ryo, 0); if (W.aoi) place(W.aoi, 0);
    var drew = v640ReadyDraw('sq_c2_bat_1');
    var r = W.ryo.el.getBoundingClientRect();
    var card = document.querySelector('#wpause .obj');
    return { drew: drew, menu: v640MenuOn(), floats: document.querySelectorAll('.float.qready').length, ryo: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }, journal: card ? card.textContent : '' };
  },
  journalText: function () {
    this.journal();
    var cards = [].map.call(document.querySelectorAll('#wpause .jcard'), function (el) { return el.innerText.replace(/\s+/g, ' ').trim(); });
    return cards;
  },
  settings: function (tab) { W.phSetTab = tab || 'play'; try { phOpenSettings('title'); } catch (e) {} },
  musNow: function () { var el = AU.st.el; return (AU.st.want || '') + '/' + (AU.st.track || '') + '/' + (AU.st.stream ? 'stream' : (AU.st.mbuf && AU.st.mbuf.c2complex ? 'decoded' : 'nodec')) + (el ? '/' + Math.round(el.duration || 0) + (el.paused ? '/paused' : '/play') : ''); },
  town: function () { try { c2Go('town', [1200, 900, 0]); } catch (e) {} return W.inside && W.inside.id; },
  cold: function () {
    SAVE.ch1 = 0; SAVE.gouki = 0;
    if (SAVE.chars) Object.keys(SAVE.chars).forEach(function (k) { if (SAVE.chars[k]) SAVE.chars[k].gouki = 0; });
    localStorage.setItem('fff_world', JSON.stringify({ ch1: 1, gouki: 1, x: 10, y: 10, intro: 1 }));
    var cleared = v640Cleared();
    W.phSetTab = 'play';
    try { phOpenSettings('title'); } catch (e) {}
    var b = document.querySelector('[data-a="ng"]');
    return { cleared: cleared, text: b ? b.innerText.replace(/\n/g, ' | ') : '', disabled: !!(b && b.disabled) };
  }
};

var c2Begin640 = c2Begin;
c2Begin = function (freshStart) { c2Begin640(freshStart); try { v640Repair(); } catch (e) {} };

