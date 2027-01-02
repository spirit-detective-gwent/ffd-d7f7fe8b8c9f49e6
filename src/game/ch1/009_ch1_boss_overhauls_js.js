/* MIZUNO_OVERHAUL_JS_BEGIN */
var MZB = null;
var MIZ_ART = {
  kneel: 'assets/ch1-bosses/mizuno/mizuno_kneeling_vulnerable.webp',
  corrupt: 'assets/ch1-bosses/mizuno/mizuno_corrupted_sprite.webp',
  blast: 'assets/ch1-bosses/mizuno/mizuno_corrupted_blast_pose.webp',
  cIdle: 'assets/ch1-bosses/mizuno/crack_idle.webp',
  cDmg: 'assets/ch1-bosses/mizuno/crack_damaged.webp',
  cShat: 'assets/ch1-bosses/mizuno/crack_shattered.webp'
};
function mizIsOn() { return !!(MZB && ST.b && ST.foe === 'mb_lib' && !ST.b._ended); }
function mizCleanup() {
  mizCancelAoi();
  mizChipsClear();
  var old = $('#mizStage'); if (old) old.remove();
  var g = $('#game'); if (g) { g.classList.remove('miz-on'); g.classList.remove('miz-p2'); }
  try { mizFxCleanup(); } catch (eFx) {} /* GG-431 */
  MZB = null;
}
function mizSetPose(pose) {
  if (!MZB) return;
  if (MZB.ko) pose = 'kneel';
  if (pose !== 'kneel' && pose !== 'blast') pose = 'corrupt';
  MZB.pose = pose;
  var sp = $('#mizSprite'), au = $('#mizAura');
  if (sp) {
    sp.className = 'pose-' + pose + (MZB.ko ? ' ko' : '') + (sp.classList.contains('ko-overlay') ? ' ko-overlay' : '');
    var src = pose === 'kneel' ? (root.FFF_BRUISE ? root.FFF_BRUISE.subbossUrl(MIZ_ART.kneel, 'mizuno_kneeling_vulnerable.webp') : MIZ_ART.kneel) : pose === 'blast' ? MIZ_ART.blast : MIZ_ART.corrupt;
    if (sp.getAttribute('src') !== src) sp.setAttribute('src', src);
  }
  if (au) au.classList.toggle('on', pose === 'corrupt' || pose === 'blast');
  if ($('#foeRow.miz-chips') && mizIsOn()) mizChipsSync();
}
/* GG-444: visual target indicators only; chip taps reuse the existing sprite and Crack handlers. */
function mizChipsClear() {
  var notch = $('#mizP2Notch'); if (notch) notch.remove();
  var row = $('#foeRow'); if (!row || (!row.classList.contains('miz-chips') && !row.classList.contains('boss-chips'))) return;
  if (row._mizSwapT) { clearTimeout(row._mizSwapT); row._mizSwapT = 0; }
  row._mizAlive = undefined; row._mizPlace = '';
  row.innerHTML = ''; row.classList.remove('miz-chips', 'boss-chips', 'boss-swap'); row.style.display = 'none'; row.style.left = ''; row.style.top = '';
  var home = $('#fE .fside'); if (home && row.parentElement !== home) home.appendChild(row);
}
function mizChipsPlace() {
  if (!mizIsOn()) return;
  var row = $('#foeRow'), stage = $('#stage');
  if (!row || !stage || !row.classList.contains('miz-chips')) return;
  var op = row.offsetParent; if (!op) return false;
  var sr = stage.getBoundingClientRect(), or = op.getBoundingClientRect();
  if (!sr.width || !or.width) return false;
  var sc = or.width / (op.offsetWidth || or.width) || 1;
  var w = row.offsetWidth, land = innerWidth > innerHeight && innerHeight <= 500;
  var x, y;
  if (land) {
    x = sr.right - (w + 30) * sc;
    var tb2 = $('#stage .topbar');
    y = tb2 ? tb2.getBoundingClientRect().bottom + 4 * sc : sr.top + 36 * sc;
  } else if (innerWidth > innerHeight) {
    x = sr.right - (w + 34) * sc;
    y = sr.top + 10 * sc;
  } else {
    x = sr.right - (w + 26) * sc;
    y = sr.top + 4 * sc;
  }
  var left = Math.round((x - or.left) / sc - op.clientLeft + op.scrollLeft) + 'px';
  var top = Math.round((y - or.top) / sc - op.clientTop + op.scrollTop) + 'px';
  if (row.style.left !== left) row.style.left = left;
  if (row.style.top !== top) row.style.top = top;
  return true;
}
window.addEventListener('resize', function () { if (mizIsOn()) { mizChipsPlace(); requestAnimationFrame(mizChipsPlace); } });
function mizChipsSync() {
  if (!mizIsOn()) return;
  var alive = MZB.crackHp > 0;
  var target = MZB.ko ? '' : ((!alive || MZB.target === 'boss') ? 'boss' : 'crack');
  var ms = $('#mizStage'); if (ms) ms.classList.toggle('tgt-boss', target === 'boss');
  var row = $('#foeRow'); if (!row) return;
  if (!row.classList.contains('miz-chips') || row.querySelectorAll('.miz-chip').length !== 2) {
    if (ST.b.grp && ST.b.grp.length > 1) return;
    row.innerHTML = '';
    row.classList.add('boss-chips', 'miz-chips');
    row._mizAlive = alive;
    var chipStage = $('#stage'); if (chipStage && row.parentElement !== chipStage) chipStage.appendChild(row);
    ['boss', 'crack'].forEach(function (kind) {
      var name = kind === 'boss' ? 'Mizuno' : 'Spirit Crack';
      var c = el('button', 'fchip boss-chip miz-chip mch-' + kind,
        '<span class="bch-plate" aria-hidden="true"></span><i></i>' +
        (kind === 'boss' ? '<em class="mch-imm-badge">IMMUNE</em>' : '') +
        '<b class="mch-name">' + name + '</b>' +
        '<span class="mch-hp" role="progressbar" aria-valuemin="0"><u></u><b></b>' +
        (kind === 'boss' ? '<s class="miz-tick top" id="mizP2Notch" aria-hidden="true"></s><s class="miz-tick bot" aria-hidden="true"></s>' : '') + '</span>' +
        (kind === 'boss' ? '<span class="mch-sub"><em class="mch-hand"></em><span class="mch-bsm" role="meter" aria-label="Mizuno special meter"><i></i></span></span><span class="mch-cracks" aria-hidden="true"></span><span class="mch-shards" aria-hidden="true"><s></s><s></s><s></s><s></s></span>' : '') +
        '<span class="bch-brk" aria-hidden="true"><s class="tl"></s><s class="tr"></s><s class="bl"></s><s class="br"></s></span>');
      c.type = 'button'; c.dataset.miz = kind;
      c.onclick = function (e) {
        e.stopPropagation();
        var g = $('#game'); if (g && g.classList.contains('p1-lock')) return;
        var t = $(kind === 'boss' ? '#mizBossHit' : '#mizCrack');
        if (t && typeof t.onclick === 'function') t.onclick(e);
      };
      row.appendChild(c);
    });
  } else if (row._mizAlive !== undefined && row._mizAlive !== alive) {
    row._mizAlive = alive;
    row.classList.remove('boss-swap');
    void row.offsetWidth;
    row.classList.add('boss-swap');
    if (row._mizSwapT) clearTimeout(row._mizSwapT);
    row._mizSwapT = setTimeout(function () { row.classList.remove('boss-swap'); row._mizSwapT = 0; }, 340);
  }
  if (row.style.display !== '') row.style.display = '';
  var foe = ST.b.s[1];
  var view = ST.view && ST.view[1] ? ST.view[1] : foe;
  ['boss', 'crack'].forEach(function (kind) {
    var c = row.querySelector('[data-miz="' + kind + '"]'); if (!c) return;
    var hp = Math.max(0, kind === 'boss' ? view.hp : MZB.crackHp);
    var max = kind === 'boss' ? view.max : MZB.crackMax;
    var down = kind === 'boss' ? !!MZB.ko : !alive;
    var human = kind === 'boss' && (MZB.pose === 'kneel' || !alive);
    var on = target === kind;
    var imm = kind === 'boss' && alive && !MZB.ko;
    var name = kind === 'boss' ? 'Mizuno' : 'Spirit Crack';
    var key = [hp, max, down, on, imm, human].join('|');
    c.classList.toggle('mch-faded', alive && !MZB.ko && !on);
    if (c._mizKey === key) return;
    c._mizKey = key;
    var pct = Math.max(0, Math.min(100, hp / (max || 1) * 100));
    var hpEl = c.querySelector('.mch-hp');
    if (hpEl) {
      hpEl.querySelector('u').style.width = pct + '%';
      var num = hpEl.querySelector('b'); if (num) num.textContent = hp + '/' + max;
      hpEl.classList.toggle('mid', pct <= 50 && pct > 25); hpEl.classList.toggle('crit', pct <= 25);
      hpEl.setAttribute('aria-valuenow', String(hp));
      hpEl.setAttribute('aria-valuemax', String(max));
      hpEl.setAttribute('aria-label', name + ' HP ' + hp + ' of ' + max);
    }
    c.dataset.hp = hp + '/' + max;
    c.title = name + ' (' + hp + '/' + max + ' HP' + (imm ? ', IMMUNE' : down && kind === 'crack' ? ', shattered' : '') + ')';
    c.classList.toggle('on', on); c.classList.toggle('down', down); c.classList.toggle('mch-imm', imm);
    c.classList.toggle('mch-human', human);
    c.classList.toggle('mch-hidden', kind === 'crack' && !alive);
    c.dataset.form = kind === 'crack' ? 'crack' : human ? 'human' : 'monster';
    c.setAttribute('aria-pressed', on ? 'true' : 'false');
    c.setAttribute('aria-label', 'Target ' + name + ', ' + hp + '/' + max + ' HP' + (imm ? ', IMMUNE' : down && kind === 'crack' ? ', shattered' : ''));
  });
  var bc = row.querySelector('[data-miz="boss"]');
  if (bc) {
    var hd = bc.querySelector('.mch-hand'), src = $('#eInfo');
    var ht = src ? (src.textContent || '').trim() : '';
    if (hd && hd.textContent !== ht) hd.textContent = ht;
    var bm = bc.querySelector('.mch-bsm > i'), sm = $('#fE .fhud .bsm > i'), smw = sm ? sm.style.width : '0%';
    if (bm && bm.style.width !== smw) bm.style.width = smw;
    var p2 = !!MZB.p2;
    if (p2 && bc._mizP2 !== true) {
      bc._mizP2 = true;
      bc.classList.remove('mch-burst'); void bc.offsetWidth; bc.classList.add('mch-burst');
      if (bc._mizBurstT) clearTimeout(bc._mizBurstT);
      bc._mizBurstT = setTimeout(function () { bc.classList.remove('mch-burst'); bc._mizBurstT = 0; }, 560);
    } else if (!p2) bc._mizP2 = false;
    bc.classList.toggle('mch-p2', p2);
    var stage = 0;
    if (!p2) {
      var vv = ST.view && ST.view[1] ? ST.view[1] : ST.b.s[1];
      var mx = vv && vv.max ? vv.max : 0, hpNow = vv ? vv.hp : 0, thr = MIZ_CFG.p2Threshold;
      if (mx && hpNow < mx) {
        var span = Math.max(1, mx - thr);
        var frac = (mx - hpNow) / span;
        if (hpNow <= thr + Math.max(2, span * 0.1) || frac >= 0.9) stage = 3;
        else if (frac >= 2 / 3) stage = 2;
        else if (frac >= 1 / 3) stage = 1;
      }
    }
    bc.dataset.crackStage = String(stage);
    bc.classList.toggle('mch-crk1', stage === 1);
    bc.classList.toggle('mch-crk2', stage === 2);
    bc.classList.toggle('mch-crk3', stage === 3);
    var bs = bc.querySelector('.mch-bsm'), srcm = $('#fE .fhud .bsm');
    if (bs && srcm) { var col = srcm.style.getPropertyValue('--c'); if (col && bs.style.getPropertyValue('--c') !== col) { bs.style.setProperty('--c', col); bm.style.background = col; } }
  }
  var stg = $('#stage');
  var pk = [innerWidth, innerHeight, stg ? stg.clientWidth : 0, stg ? stg.clientHeight : 0, alive].join('|');
  if (row._mizPlace !== pk) { row._mizPlace = mizChipsPlace() === false ? '' : pk; }
}
function mizNotchSync() {
  if (!mizIsOn()) return;
  var ticks = document.querySelectorAll('#foeRow .mch-boss .miz-tick');
  if (MZB.p2) { ticks.forEach(function (t) { t.style.display = 'none'; }); return; }
  var v = ST.view && ST.view[1] ? ST.view[1] : ST.b.s[1];
  if (!v || !v.max) return;
  var left = Math.max(0, Math.min(100, MIZ_CFG.p2Threshold / v.max * 100)) + '%';
  ticks.forEach(function (t) { if (t.style.display) t.style.display = ''; if (t.style.left !== left) t.style.left = left; });
}
function mizSync() {
  if (!mizIsOn()) return;
  try { mizTellSync(); mizP2KneelSync(); } catch (eTs) {}
  try { mizAoiCalloutCheck(); } catch (eAc2) {}
  var cr = $('#mizCrack'), ci = $('#mizCrackImg'), br = $('#mizBossRing'), ib = $('#mizImmBadge');
  var alive = MZB.crackHp > 0;
  if (cr) {
    cr.classList.toggle('shattered', !alive);
    cr.classList.toggle('p2big', !!MZB.p2); /* GG-443: Phase 2 Spirit Crack is visibly larger */
    cr.classList.toggle('dmg', alive && MZB.crackHp <= 6);
    cr.classList.toggle('targeted', alive && MZB.target === 'crack');
    if (ci) {
      var csrc = !alive ? MIZ_ART.cShat : MZB.crackHp <= 6 ? MIZ_ART.cDmg : MIZ_ART.cIdle;
      if (ci.getAttribute('src') !== csrc) ci.setAttribute('src', csrc);
    }
  }
  if (br) br.classList.toggle('on', !MZB.ko && (!alive || MZB.target === 'boss'));
  if (ib) ib.classList.toggle('off', !alive || !!MZB.ko);
  var sp = $('#mizSprite');
  if (sp && MZB.pose === 'kneel' && root.FFF_BRUISE) { var ksrc = root.FFF_BRUISE.subbossUrl(MIZ_ART.kneel, 'mizuno_kneeling_vulnerable.webp'); if (sp.getAttribute('src') !== ksrc) sp.setAttribute('src', ksrc); }
  if (sp && MZB.ko) sp.classList.add('ko');
  mizNotchSync();
  mizChipsSync();
}
function mizKoIs(lose) { return lose === 1 && !!ST && ST.foe === 'mb_lib' && !!MZB; }
function mizKoKneel() {
  if (!MZB || ST.foe !== 'mb_lib') return;
  MZB.ko = true;
  mizCancelAoi();
  mizSetPose('kneel');
  var story = ST.story, ctx = story && story.ctx;
  if (story && !(ctx && ctx.rematch) && !(ctx && (ctx.c2spar || ctx.matspar)) && !MZB.worldKneel) {
    if (root.FFF_MIZ_WORLD_KNEEL) { MZB.worldKneel = true; try { root.FFF_MIZ_WORLD_KNEEL(); } catch (eWk) { ev('mizuno:worldkneel:err'); } }
  }
}
/* One kneeling Mizuno: the KO overlay takes the exact place of his battle sprite, which is hidden at once. */
function mizKoPose(r) {
  mizKoKneel();
  var sp = $('#mizSprite'), prev = $('#game .kopose[data-kind="mizuno-kneel"]');
  if (prev) return prev;
  var box = sp && sp.getBoundingClientRect();
  if (!box || !box.width) box = { left: r.left, top: r.top, width: r.width, height: r.height };
  var src = root.FFF_BRUISE ? root.FFF_BRUISE.subbossUrl(MIZ_ART.kneel, 'mizuno_kneeling_vulnerable.webp') : MIZ_ART.kneel;
  var el = document.createElement('img'); el.className = 'kopose kneel on'; el.alt = ''; el.src = src;
  el.dataset.fig = 'mizuno_fig'; el.dataset.kind = 'mizuno-kneel';
  el.style.cssText = 'left:' + box.left + 'px;top:' + box.top + 'px;width:' + box.width + 'px;height:' + box.height + 'px;object-fit:fill;filter:none;transition:none';
  ($('#game') || document.body).appendChild(el);
  if (sp) sp.classList.add('ko-overlay');
  var stand = $('#fE .fbody'); if (stand) hideFallenBody(stand);
  ev('fin:pose:kneel:mizuno'); return el;
}
var MIZ_SFX_GAIN = { mz_atk_light: 0.55, mz_atk_heavy: 0.85, mz_prep: 0.85, mz_big_impact: 0.85 };
function mizSfxRegister() {
  root.ASSETS = root.ASSETS || {}; root.ASSETS.snd = root.ASSETS.snd || {};
  Object.keys(MIZ_SFX_GAIN).forEach(function (n) { if (!root.ASSETS.snd[n]) root.ASSETS.snd[n] = 'assets/ch1-bosses/mizuno/' + n + '.mp3'; });
}
mizSfxRegister();
function mizSfx(n, off) {
  try {
    mizSfxRegister();
    var o = { gain: MIZ_SFX_GAIN[n] };
    if (off > 0) o.off = off;
    var ok = root.AUDIO.play(n, o);
    ev('mizuno:sfx:' + n);
    return ok;
  } catch (e) { return false; }
}
/* The big clip's burst begins 1.10 s in (peak near 1.30 s). Start before contact; never change fight timing. */
function mizBigStart(b, leadMs, want) {
  var me = b && b.s[0];
  var st = { b: b, started: false };
  if (!me || (me.guard | 0) >= want) return st;
  if (leadMs >= 1100) { st.started = true; mizSfx('mz_big_impact'); }
  else { st.started = true; mizSfx('mz_big_impact', Math.max(0, (1100 - leadMs) / 1000)); }
  return st;
}
/* Detention Slam itself is only 320 ms long. Use the existing gap between turns to lead into it. */
function mizSlamEarly(b, turnMs) {
  if (!b || !MZB || ST.b !== b || ST.foe !== 'mb_lib' || b.over || b.turn !== 1 || MZB.ko) return;
  if (!(MZB.crackHp > 0 && b.s[1] && b.s[1].hp > 0) || b.s[1].stun) return;
  if (MZB.slamSfx && MZB.slamSfx.b === b) return;
  if ((MZB.guardBroken | 0) > 0 || (MZB.recover | 0) > 0 || mizSilenceDue() || !mizSlamDue() || MZB.freshGuard) return;
  MZB.slamSfx = mizBigStart(b, (turnMs + 320) / (ST.speed || 1), MIZ_CFG.slam[mizPhaseKey()]);
}
function mizCardActive() { return !!(MZB && ST.foe === 'mb_lib' && MZB.cardSfx && MZB.cardSfx.b === ST.b); }
function mizCardHeavy() {
  if (!mizCardActive()) return false;
  if (!MZB.cardSfx.played) { MZB.cardSfx.played = true; mizSfx('mz_atk_heavy'); }
  return true;
}
function mizGenericCue(snd) {
  return /^(whoosh|cutin|hit|hit_.+|fist|kick|slash|combo\d.*|tap|punch.*)$/.test(String(snd || ''));
}
root.FFF_MIZ_CUE = function (snd) {
  if (!mizCardActive() || !mizGenericCue(snd)) return false;
  mizCardHeavy(); return true;
};
function mizInit() {
  if (root.FFF_MIZ_WORLD_KNEEL_END) root.FFF_MIZ_WORLD_KNEEL_END();
  mizCleanup();
  if (!ST.b || ST.foe !== 'mb_lib') return;
  var stg = $('#stage'); if (!stg) return;
  Object.keys(MIZ_ART).forEach(function (k) { var im = new Image(); im.src = MIZ_ART[k]; });
  MZB = { crackHp: 12, crackMax: 12, target: 'crack', pose: 'corrupt', p2: false, vuln: 0, punish: false, recover: 0, guardBroken: 0, silN: 0, silStopped: false, freshGuard: false, turns: 0, ko: false, cyc: 0, marks: 0, warn: null, silCancel: false, hold: false }; /* GG-442: no Phase 1 HP floor */
  var g = $('#game'); if (g) g.classList.add('miz-on');
  var wrap = document.createElement('div');
  wrap.id = 'mizStage';
  wrap.innerHTML =
    '<div id="mizAura" class="on"></div>' +
    '<div id="mizBossRing"></div>' +
    '<img id="mizSprite" class="pose-corrupt" src="' + MIZ_ART.corrupt + '" alt="">' +
    '<div id="mizImmBadge">IMMUNE</div>' +
    '<button id="mizBossHit" type="button" aria-label="Target Mizuno"></button>' +
    '<button id="mizCrack" type="button" aria-label="Target Spirit Crack">' +
      '<div id="mizCrackRing"></div>' +
      '<img id="mizCrackImg" src="' + MIZ_ART.cIdle + '" alt="">' +
    '</button>';
  stg.appendChild(wrap);
  $('#mizCrack').onclick = function (e) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (!mizIsOn() || MZB.crackHp <= 0 || ST.busy) return;
    MZB.target = 'crack';
    try { AU.play('ui_sel', { gain: 0.45 }); } catch (eS) {}
    ev('mizuno:target:crack');
    mizSync();
  };
  $('#mizBossHit').onclick = function (e) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (!mizIsOn() || ST.busy) return;
    MZB.target = 'boss';
    try { AU.play('ui_sel', { gain: 0.45 }); } catch (eS) {}
    ev('mizuno:target:boss');
    mizSync();
  };
  mizSetPose('corrupt');
  mizSync();
  try { if (AU && AU.ensure) ['mizuno_monster_light', 'mizuno_monster_strong', 'mz_atk_light', 'mz_atk_heavy', 'mz_prep', 'mz_big_impact', 'miz_crack_hit1', 'miz_crack_hit2', 'miz_crack_shatter', 'mizuno_monster_hurt_01', 'mizuno_monster_hurt_02', 'mizuno_monster_hurt_03', 'mizuno_monster_hurt_heavy_01', 'mizuno_monster_hurt_heavy_02', 'mizuno_monster_hurt_heavy_03'].forEach(function (n) { AU.ensure(n); }); } catch (ePre) {}
  ev('mizuno:init:68:12:corrupt');
}
function mizWaveAt(x, y) {
  var wrap = $('#mizStage'); if (!wrap) return;
  var w = document.createElement('div');
  w.className = 'miz-wave';
  if (x != null) w.style.left = x + 'px';
  if (y != null) w.style.top = y + 'px';
  wrap.appendChild(w);
  setTimeout(function () { if (w.parentNode) w.remove(); }, 680);
}
function mizVig(red) {
  var g = $('#game'); if (!g) return;
  var v = document.createElement('div');
  v.className = 'miz-vig' + (red ? ' red' : '');
  g.appendChild(v);
  setTimeout(function () { if (v.parentNode) v.remove(); }, 600);
}
function mizFlashSprite() {
  var sp = $('#mizSprite'); if (!sp) return;
  sp.classList.add('hit');
  setTimeout(function () { if (sp) sp.classList.remove('hit'); }, 180);
}
function mizSpendPlayerCard(me, mv) {
  var needRefresh = false;
  var _cc = mizComboCards(me, mv);
  if (_cc && _cc.length > 1) return mizSpendCombo(me, _cc); /* GG-431: consume every combo card and pay the normal combo cost */
  if (mv.sig) {
    me.spirit = 0;
  } else {
    var idx = me.hand.findIndex(function (c) { return c.u === mv.u; });
    if (idx >= 0) {
      var used = me.hand.splice(idx, 1)[0];
      me.deck.push(used);
      var sg = (RU.spiritGain && RU.spiritGain[used.r || 'common']) || 5;
      me.spirit = Math.min(RU.spiritMax, (me.spirit | 0) + sg);
    }
  }
  if (!mv.sig && me.hand.length === 0) {
    for (var si2 = me.deck.length - 1; si2 > 0; si2--) { var sj = Math.floor(Math.random() * (si2 + 1)); var t2 = me.deck[si2]; me.deck[si2] = me.deck[sj]; me.deck[sj] = t2; }
    me.hand = me.deck.splice(0, RU.hand);
    me.hands = (me.hands | 0) + 1;
    me.spirit = Math.min(RU.spiritMax, (me.spirit | 0) + (RU.refreshSpirit || 10));
    needRefresh = true;
  }
  return needRefresh;
}
async function mizHitImmune(card, mv) {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true; ST.sel = null; ST.combo = [];
  if (ST.swapOpen) { ST.swapOpen = false; ST.mark = []; if (me && !me.mulled) me.mulled = true; }
  var needRefresh = mizSpendPlayerCard(me, mv);
  me.turns = (me.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 1;
  ST.view = null; render(false);
  try { AU.play('tap', { gain: 0.75 }); } catch (eW) {}
  await sleep(140);
  if (ST.b !== b) return;
  mizWaveAt(195, 142);
  try { floatAt(sideEl(1).querySelector('.fbody'), 'IMMUNE!', 'sbecho', -42); } catch (eFl) {}
  addLog('<b>Mizuno is invulnerable!</b> Shatter the Spirit Crack first!');
  ev('mizuno:immune:block');
  var _cn = (mv.combo && mv.combo.length) || 1;
  mizMonsterHurt(_cn >= 2); /* GG-431: his body was struck (0 damage) -> monster-form hurt */
  if (_cn >= 2) mizClearMarks(_cn, true); /* GG-431 final: Double/Triple on immune Mizuno: 0 HP damage, clears the Red Marks, combo spent */
  MZB.target = 'crack';
  mizSync();
  await sleep(420);
  if (ST.b !== b) return;
  if (needRefresh) { try { render(true); } catch (eRf) {} }
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  afterTurn();
}
async function mizHitCrack(card, mv) {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true; ST.sel = null; ST.combo = [];
  if (ST.swapOpen) { ST.swapOpen = false; ST.mark = []; if (me && !me.mulled) me.mulled = true; }
  var hits = Math.max(1, card.hits | 0);
  var base = Math.max(1, (card.v | 0) * hits);
  var _kc = mizComboCards(me, mv);
  if (_kc && _kc.length > 1) { /* GG-431: a combo on the Crack deals every combo card's damage (+ combo bonus) */
    var _cb = E.comboBonus(_kc.length); base = 0;
    _kc.forEach(function (x) { if (x.t === 'atk') base += Math.max(1, (x.v | 0) * Math.max(1, x.hits | 0)) + _cb; });
    base = Math.max(1, base);
  }
  var bonus = (me.buff | 0);
  var dmg = Math.max(1, base + bonus);
  if (me.buff > 0) me.buff = 0;
  var needRefresh = mizSpendPlayerCard(me, mv);
  me.turns = (me.turns | 0) + 1;
  b.n = (b.n | 0) + 1;
  b.turn = 1;
  ST.view = null;
  render(false);
  try { AU.play('whoosh', { gain: 0.65 }); } catch (eW) {}
  await sleep(140);
  if (ST.b !== b) return;
  var _wasLastSec = mizSilenceBannerState().dueNext; /* GG-442: Punish only on NEXT TURN! break */
  MZB.crackHp = Math.max(0, MZB.crackHp - dmg);
  var cr = $('#mizCrack');
  if (cr) { cr.classList.add('hit'); setTimeout(function () { if (cr) cr.classList.remove('hit'); }, 180); }
  try { AU.play('miz_crack_hit', { gain: 0.9 }); } catch (eH) {} /* GG-421: the Spirit Crack has its own hit sound, never Mizuno's voice */
  try { sparks(285, 152, '#d8a6ff', 16); } catch (eSp) {}
  try { floatAt(cr || sideEl(1).querySelector('.fbody'), '-' + dmg, 'dmg', -12); } catch (eFl) {}
  stageShake();
  mizSync();
  ev('mizuno:crack:hit:' + dmg + ':' + MZB.crackHp);
  addLog('<b>' + CH[ST.me].name.split(' ')[0] + ':</b> ' + card.n + ' strikes the Spirit Crack for ' + dmg + '.');
  if (MZB.crackHp <= 0) {
    await sleep(220);
    if (ST.b !== b) return;
    try { AU.play('miz_crack_shatter', { gain: 1.0 }); } catch (eSh) {} /* GG-421: Spirit Crack shatter sound */
    mizWaveAt(285, 152);
    mizWaveAt(195, 148);
    try { sparks(285, 152, '#ffffff', 22); sparks(285, 152, '#c87eff', 20); } catch (eSp2) {}
    bigShake();
    hitStopMs(90);
    b.s[1].stun = 1;
    MZB.vuln = 2;
    MZB.punish = !!_wasLastSec;
    MZB.recover = 0;
    MZB.guardBroken = 0;
    MZB.target = 'boss';
    mizSetPose('kneel');
    mizSync();
    if (MZB.punish) {
      try { floatAt(sideEl(1).querySelector('.fbody'), 'VULNERABLE! PUNISH!', 'sbecho', -46); } catch (eFl2) {}
      addLog('<b>Last-second Crack shatter!</b> Mizuno drops to his knees — <b>VULNERABLE!</b> 2 turns to <b>PUNISH (+' + MIZ_CFG.punishBonus + ' dmg)</b>!');
      ev('mizuno:crack:shatter:punish');
      try { mizAoiCallout(3); } catch (eA3) {}
    } else {
      try { floatAt(sideEl(1).querySelector('.fbody'), 'CRACK SHATTERED!', 'sbecho', -42); } catch (eFl2) {}
      addLog('<b>Spirit Crack shattered!</b> Mizuno drops to his knees for 2 turns (normal damage — break on NEXT TURN! for Punish).');
      ev('mizuno:crack:shatter:early');
    }
    MZB.silN = 0; MZB.silStopped = true; ev('mizuno:silence:timer:reset'); /* breaking the Crack stops and resets the Silence timer; Red Marks persist */
    mizTellSyncSafe();
    ev('mizuno:crack:shatter');
    await sleep(740);
  } else {
    await sleep(320);
  }
  if (ST.b !== b) return;
  if (needRefresh) { try { render(true); } catch (eRf) {} }
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  afterTurn();
}
async function mizReformCrack() {
  if (!mizIsOn() || ST.b.s[1].hp <= 0) return;
  var b = ST.b;
  MZB.vuln = 0;
  MZB.punish = false;
  MZB.recover = 0;
  MZB.guardBroken = 0;
  b.s[1].stun = 0;
  MZB.crackHp = MZB.crackMax;
  MZB.target = 'crack';
  MZB.turns = 0;
  MZB.silN = 0; MZB.silStopped = false; ev('mizuno:silence:timer:restart'); /* GG-431 final: Silence timer restarts at 3 on reform; marks persist */
  mizTellSyncSafe();
  mizSetPose('corrupt');
  mizWaveAt(195, 148);
  mizWaveAt(285, 152);
  try { AU.play('cutin', { gain: 0.65 }); } catch (eC) {}
  try { sparks(195, 146, '#c67dff', 20); sparks(285, 152, '#ffffff', 16); } catch (eSp) {}
  mizSync();
  try { floatAt($('#mizCrack') || sideEl(1).querySelector('.fbody'), 'CRACK REFORMED!', 'sbecho', -26); } catch (eFl) {}
  addLog('<b class="e">Mizuno:</b> snaps back into Corrupted Spirit — the Spirit Crack reforms!');
  ev('mizuno:crack:reform');
  await sleep(680);
}
async function mizHeavySurge() {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true;
  ev('mizuno:heavy:start');
  addLog('<b class="e">Mizuno:</b> <b>Corrupted Spirit Surge!</b> (Brace with Guard!)');
  mizWaveAt(195, 148);
  mizSetPose('corrupt');
  try { AU.play('cutin', { gain: 0.78, rate: 0.85 }); } catch (eC) {}
  try { sparks(195, 142, '#ff6bf2', 26); } catch (eS1) {}
  await sleep(620);
  if (ST.b !== b) return;
  mizSetPose('blast');
  var wrap = $('#mizStage');
  if (wrap) {
    var chg = document.createElement('div'); chg.className = 'miz-charge'; wrap.appendChild(chg);
    setTimeout(function () { if (chg.parentNode) chg.remove(); }, 380);
  }
  try { AU.play('whoosh', { gain: 0.88, rate: 0.65 }); } catch (eW) {}
  await sleep(340);
  if (ST.b !== b) return;
  ev('mizuno:heavy:fire');
  try { AU.play('mizuno_monster_strong', { gain: 0.45 }); } catch (eMG) {} /* GG-421: Spirit Surge is Mizuno himself attacking, deeper monster filter */
  if (wrap) {
    var bm = document.createElement('div'); bm.className = 'miz-beam'; wrap.appendChild(bm);
    var ob = document.createElement('div'); ob.className = 'miz-orb'; wrap.appendChild(ob);
    setTimeout(function () { if (bm.parentNode) bm.remove(); if (ob.parentNode) ob.remove(); }, 540);
  }
  await sleep(280);
  if (ST.b !== b) return;
  var raw = MZB.p2 ? 7 : 5;
  var blk = Math.min(me.guard | 0, raw);
  me.guard = Math.max(0, (me.guard | 0) - blk);
  var dmg = Math.max(0, raw - blk);
  me.hp = Math.max(0, me.hp - dmg);
  ev('hit:0:' + dmg);
  if (dmg > 0) {
    try { ch1SubbossHeroHurt(); } catch (eP2) {}
    try { AU.play(hurtOf(0), { gain: 0.85 }); AU.play('hit', { gain: 0.95, rate: 0.66 }); } catch (eH) {}
    bigShake();
    mizVig(true);
    try { sparks(195, 520, '#d088ff', 28); sparks(195, 520, '#ff6b7a', 18); } catch (eS2) {}
    try { floatAt(sideEl(0).querySelector('.fbody'), '-' + dmg, 'dmg', -24); } catch (eFl) {}
  } else {
    try { AU.play('guard', { gain: 0.9 }); } catch (eG) {}
    try { sparks(195, 520, '#7fefff', 20); } catch (eS3) {}
    try { floatAt(sideEl(0).querySelector('.fbody'), 'BLOCKED', 'blk', -24); } catch (eFl2) {}
  }
  ST.view = null;
  render(false);
  addLog('<b class="e">Mizuno:</b> ' + (dmg > 0 ? ('Spirit Surge hits Ryo for ' + dmg + (blk ? ' (' + blk + ' blocked)' : '') + '.') : 'Spirit Surge blocked cleanly!'));
  await sleep(520);
  if (ST.b !== b) return;
  mizSetPose('corrupt');
  if (me.hp <= 0) { ST.busy = false; ST.anim = false; endMatch(1); return; }
  /* Return control exactly as Corrupted Spirit Hand Blast does; endTurn() does not exist. */
  b.s[1].turns = (b.s[1].turns | 0) + 1;
  b.n = (b.n | 0) + 1;
  b.turn = 0;
  await sleep(200);
  if (ST.b !== b) return;
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  afterTurn();
}
async function mizCorruptedBlast(step) {
  var b = ST.b, foe = b.s[1], me = b.s[0];
  ST.busy = true; ST.anim = true;
  ev('mizuno:corrupt:start');
  addLog('<b class="e">Mizuno:</b> Corrupted Spirit Hand Blast!');
  mizWaveAt(195, 148);
  mizSetPose('corrupt');
  mizVig(false);
  try { sparks(195, 142, '#c67dff', 18); } catch (eS1) {}
  await sleep(520);
  if (ST.b !== b) return;
  mizSetPose('blast');
  var wrap = $('#mizStage');
  if (wrap) {
    var chg = document.createElement('div'); chg.className = 'miz-charge'; wrap.appendChild(chg);
    setTimeout(function () { if (chg.parentNode) chg.remove(); }, 340);
  }
  mizSfx('mz_atk_light');
  await sleep(300);
  if (ST.b !== b) return;
  ev('mizuno:blast:fire');
  try { AU.play('mizuno_monster_light', { gain: 0.45 }); } catch (eMG) {} /* GG-421: Hand Blast beam is Mizuno himself attacking, monster filter */
  if (wrap) {
    var bm = document.createElement('div'); bm.className = 'miz-beam'; wrap.appendChild(bm);
    var ob = document.createElement('div'); ob.className = 'miz-orb'; wrap.appendChild(ob);
    setTimeout(function () { if (bm.parentNode) bm.remove(); if (ob.parentNode) ob.remove(); }, 500);
  }
  await sleep(270);
  if (ST.b !== b) return;
  var raw = MIZ_CFG.chip[mizPhaseKey()];
  var blk = Math.min(me.guard | 0, raw);
  me.guard = Math.max(0, (me.guard | 0) - blk);
  var dmg = Math.max(0, raw - blk);
  me.hp = Math.max(0, me.hp - dmg);
  ev('hit:0:' + dmg);
  if (dmg > 0) {
    try { ch1SubbossHeroHurt(); } catch (eP2) {}
    try { AU.play(hurtOf(0), { gain: 0.72 }); } catch (eH) {}
    bigShake();
    mizVig(true);
    try { sparks(195, 520, '#d088ff', 18); sparks(195, 520, '#ff6b7a', 10); } catch (eS2) {}
    try { floatAt(sideEl(0).querySelector('.fbody'), '-' + dmg, 'dmg', -24); } catch (eFl) {}
  } else {
    try { AU.play('guard', { gain: 0.85 }); } catch (eG) {}
    try { sparks(195, 520, '#7fefff', 14); } catch (eS3) {}
    try { floatAt(sideEl(0).querySelector('.fbody'), 'BLOCKED', 'blk', -24); } catch (eFl2) {}
  }
  ST.view = null;
  render(false);
  addLog('<b class="e">Mizuno:</b> ' + (dmg > 0 ? ('Hand Blast chips Ryo for ' + dmg + (blk ? ' (' + blk + ' blocked)' : '') + '.') : 'Hand Blast blocked cleanly (' + blk + ' Guard)!'));
  await sleep(500);
  if (ST.b !== b) return;
  mizSetPose('corrupt');
  if (MZB.freshGuard && MIZ_CFG.ledger.freshGuardBlocksMark) {
    ev('mizuno:marks:blocked:freshguard');
    addLog('<b>Ryo\'s fresh Guard</b> keeps Mizuno from marking him in the Detention Ledger (' + (MZB.marks | 0) + '/3).');
    try { floatAt(sideEl(0).querySelector('.fbody'), 'NO MARK', 'sbecho', -48); } catch (eNm) {}
  } else {
    MZB.marks = Math.min(MIZ_CFG.ledger.marksToSlam, (MZB.marks | 0) + MIZ_CFG.ledger.markPerChip);
    mizFxCheck(); ev('mizuno:marks:' + MZB.marks); addLog('<b class="e">Mizuno:</b> marks Ryo in the Detention Ledger (' + MZB.marks + '/3).');
  }
  MZB.freshGuard = false;
  mizTellSync();
  await mizEndEnemyTurn(b, me);
}
async function mizPhase2() {
  if (!mizIsOn() || MZB.p2) return;
  var b = ST.b;
  MZB.p2 = true;
  try { var _g2 = $('#game'); if (_g2) _g2.classList.add('miz-p2'); } catch (eP2c) {}
  mizNotchSync();
  MZB.vuln = 0;
  MZB.punish = false;
  MZB.recover = 0;
  MZB.guardBroken = 0;
  b.s[1].stun = 0;
  ST.busy = true; ST.anim = true;
  ev('mizuno:phase2:start');
  if (b.s[1]) b.s[1].floor = 0; /* GG-431: once Phase 2 starts he can be beaten normally */
  try { await mizPhase2Transition(b); } catch (eTr) { ev('mizuno:phase2:fxerr:' + (eTr && eTr.message)); }
  if (ST.b !== b || !mizIsOn()) return;
  addLog('<b class="e">CORRUPTED SPIRIT:</b> Mizuno unleashes the Corrupted Spirit — the Spirit Crack reforms!');
  var bn = $('#banner');
  if (bn) { bn.innerHTML = '<em>CORRUPTED SPIRIT</em>'; bn.className = 'on'; }
  mizSetPose('corrupt');
  mizVig(false);
  mizWaveAt(195, 148);
  bigShake();
  try { AU.play('cutin', { gain: 0.75 }); } catch (eC) {}
  try { sparks(195, 146, '#d490ff', 26); } catch (eS1) {}
  await sleep(620);
  if (ST.b !== b) return;
  MZB.crackHp = MZB.crackMax;
  MZB.target = 'crack';
  MZB.turns = 0;
  MZB.silN = 0; MZB.silStopped = false; MZB.freshGuard = false; /* GG-431 final: Phase 2 starts with the Silence timer fresh at 3; Red Marks persist */
  ev('mizuno:phase2:timer:fresh:marks:' + (MZB.marks | 0));
  mizTellSyncSafe();
  mizWaveAt(285, 152);
  try { sparks(285, 152, '#ffffff', 18); sparks(285, 152, '#b96cff', 20); } catch (eS2) {}
  try { AU.play('hit', { gain: 0.65, rate: 1.25 }); } catch (eH) {}
  mizSync();
  try { floatAt($('#mizCrack') || sideEl(1).querySelector('.fbody'), 'CRACK REFORMED', 'sbecho', -26); } catch (eFl) {}
  await sleep(820);
  if (ST.b !== b) return;
  if (bn) bn.className = '';
  mizSetPose('corrupt');
  mizSync();
  ev('mizuno:phase2:done');
}
root.FFF_MIZUNO = function () {
  if (!mizIsOn()) return null;
  return {
    hp: ST.b.s[1].hp, max: ST.b.s[1].max,
    ryoHp: ST.b.s[0].hp, ryoMax: ST.b.s[0].max,
    crackHp: MZB.crackHp, crackMax: MZB.crackMax,
    target: MZB.target, pose: MZB.pose, p2: MZB.p2, vuln: MZB.vuln, punish: !!MZB.punish, recover: MZB.recover | 0, guardBroken: MZB.guardBroken | 0, silN: MZB.silN | 0, marks: MZB.marks | 0, freshGuard: !!MZB.freshGuard, turns: MZB.turns, immune: MZB.crackHp > 0
  };
};

/* GG-431_MIZUNO_SPECIALS_BEGIN */
/* Cycle tables (Ernest approved final design, Dec 30 6:56 PM): BOTH big moves in BOTH phases, fixed learnable order.
 * Spaced so the two big moves never land back to back (one chip turn between Silence and the Slam build-up).
 * step = Mizuno's action while the Spirit Crack is up (the countdown pauses while he kneels and carries on after the Crack reforms).
 * act: 'chip' (Hand Blast) | 'silence' | 'slam'. mark: Red Marks added after the chip (P1 +1 per marked turn, P2 +2 = faster).
 * warn (shown after the action): sil2 / sil1 = Silence IN 2 TURNS / NEXT TURN!, slam2 / slam1 = Detention Slam.
 *
 *  turn | action                         | warning shown afterwards
 *  T1   | chip + Red Mark                | SILENCE IN THE STACKS - IN 2 TURNS (P1: Double or Triple on Mizuno / P2: Triple cancels, Double halves)
 *  T2   | chip + Red Mark                | SILENCE IN THE STACKS - NEXT TURN!
 *  T3   | SILENCE IN THE STACKS          | -
 *  T4   | chip                           | -
 *  T5   | chip + Red Mark                | DETENTION SLAM - IN 2 TURNS (Block: Guard)
 *  T6   | chip + Red Mark                | DETENTION SLAM - NEXT TURN!
 *  T7   | DETENTION SLAM (marks reset)   | -   then back to T1
 */
/* ===== MIZUNO RULES (Ernest FINAL, Dec 30 7:23-7:34 PM), both phases, config-driven =====
 * Silence in the Stacks: runs only while the Crack is up. Banner counts IN 3 TURNS -> IN 2 TURNS -> NEXT TURN!,
 *   and Silence fires on the 4th enemy turn with the Crack up. Breaking the Crack stops and resets the timer;
 *   it restarts at 3 when the Crack reforms. Silence takes priority over the Slam (one move per enemy turn).
 *   Counter: break the Crack in time. Combos on Mizuno no longer cancel Silence.
 * Detention Ledger: every enemy turn that is not Silence is a chip that adds 1 Red Mark, unless Ryo played a
 *   FRESH Guard that same player turn. On the turn the 3rd mark would land, Detention Slam happens instead; marks clear.
 *   Marks persist through Crack break/reform and into Phase 2. Slam warning when the ledger is at 2/3.
 * Double/Triple on immune Mizuno: 0 HP damage, clears marks. On kneeling Mizuno: full damage, clears marks.
 * Guard mitigates (normal Guard pool) on chip, Silence and Slam. */
var MIZ_CFG = {
  silence: {
    firesOnEnemyTurn: 4,
    banners: { 1: 'IN 3 TURNS', 2: 'IN 2 TURNS', 3: 'NEXT TURN!' }, /* keyed by enemy turns with the Crack up since the timer (re)started */
    dmg: { p1: 8, p2: 10 },
    counter: 'Counter: break the Spirit Crack'
  },
  ledger: {
    marksToSlam: 3,
    markPerChip: 1,
    freshGuardBlocksMark: true,
    slamWarnAt: 2,
    slamWarn: 'SLAM NEXT TURN!',
    slamCounter: 'Counter: fresh Guard to Guard Break',
    persistThroughCrackBreak: true,
    persistIntoPhase2: true
  },
  chip: { p1: 2, p2: 3 },
  slam: { p1: 8, p2: 10 },
  p2Threshold: 34,
  punishBonus: 6
};
function mizPhaseKey() { return MZB && MZB.p2 ? 'p2' : 'p1'; }
function mizSilenceBannerState() {
  if (!MZB || MZB.crackHp <= 0 || MZB.silStopped) return { dueNext: false, text: null };
  var silN = MZB.silN | 0;
  if (silN <= 0) return { dueNext: false, text: null };
  var delay = ((MZB.recover | 0) > 0 ? 1 : 0) + ((MZB.guardBroken | 0) > 0 ? 1 : 0);
  var rem = (MIZ_CFG.silence.firesOnEnemyTurn - silN) + delay;
  if (rem <= 1) return { dueNext: true, text: 'NEXT TURN!' };
  if (rem === 2) return { dueNext: false, text: 'IN 2 TURNS' };
  if (rem === 3) return { dueNext: false, text: 'IN 3 TURNS' };
  return { dueNext: false, text: null };
}
function mizSilenceDue() { return !!MZB && MZB.crackHp > 0 && !MZB.silStopped && !((MZB.recover | 0) > 0) && !((MZB.guardBroken | 0) > 0) && ((MZB.silN | 0) + 1) >= MIZ_CFG.silence.firesOnEnemyTurn; }
function mizSlamDue() { return !!MZB && MZB.crackHp > 0 && !((MZB.recover | 0) > 0) && !((MZB.guardBroken | 0) > 0) && (MZB.marks | 0) >= MIZ_CFG.ledger.marksToSlam - 1; }
function mizResetSilenceTimer() { if (!MZB) return; MZB.silN = 0; MZB.silStopped = false; mizTellSyncSafe(); }
function mizTellSyncSafe() { try { if (typeof mizTellSync === 'function') mizTellSync(); } catch (e) {} try { mizAoiCalloutCheck(); } catch (eAc) {} }
function mizSilenceTelegraphed() { return !!(MZB && (MZB.warn === 'sil2' || MZB.warn === 'sil1' || MZB.warn === 'both') && !MZB.silCancel); }
/* ---------- warning UI (native tell style) ---------- */
function mizTellEl() { var e = document.getElementById('mizTell'); if (!e) { e = document.createElement('div'); e.id = 'mizTell'; document.body.appendChild(e); } return e; }
function mizMarksEl() { var e = document.getElementById('mizMarks'); if (!e) { e = document.createElement('div'); e.id = 'mizMarks'; e.innerHTML = '<span>DETENTION LEDGER</span><i></i><i></i><i></i><b></b>'; document.body.appendChild(e); } return e; }

/* ===== GG-443: Mizuno fight polish + Aoi battle callouts (Ernest picked take 2 for all three) ===== */
function mizFinalBlowFx() {
  try { mizKoKneel(); } catch (eMzK) {}
  var g = $('#game'); if (!g) return;
  var fl = document.createElement('div'); fl.className = 'miz-ko-flash'; g.appendChild(fl);
  setTimeout(function () { if (fl.parentNode) fl.remove(); }, 760);
  var slowed = [];
  try { slowed = (document.getAnimations ? document.getAnimations() : []).filter(function (a) { return a.playState === 'running'; }); slowed.forEach(function (a) { try { a.playbackRate = 0.35; } catch (e) {} }); } catch (eA) {}
  ev('mizuno:finalblow:slowmo');
  setTimeout(function () { slowed.forEach(function (a) { try { a.playbackRate = 1; } catch (e) {} }); ev('mizuno:finalblow:slowmo:end'); }, 700);
}
var MIZ_AOI_CALLOUT = {
  1: { file: 'voice_pack/ch1/aoi/aoi_miz_callout_1.mp3', text: 'Kazan, it\u2019s about to go off. Break it, now!' },
  2: { file: 'voice_pack/ch1/aoi/aoi_miz_callout_2.mp3', text: 'He\u2019s winding up. Guard, Kazan!' },
  3: { file: 'voice_pack/ch1/aoi/aoi_miz_callout_3.mp3', text: 'He\u2019s open. Hit him!' }
};
var MIZ_AOI_GAIN = 0.58; /* battle callout range 0.55-0.60; no BGM ducking */
function mizAoiCallout(n) {
  if (!mizIsOn() || !MZB) return false;
  MZB.aoiCalled = MZB.aoiCalled || {};
  if (MZB.aoiCalled[n]) return false;
  MZB.aoiCalled[n] = true;
  var c = MIZ_AOI_CALLOUT[n];
  try { if (root.AUDIO && root.AUDIO.playFile) root.AUDIO.playFile(c.file, { gain: MIZ_AOI_GAIN }); } catch (eP) {}
  try { var _te = document.getElementById('mizTell'); ev('mizuno:aoi:callout:' + n + ':tell:' + ((_te && _te.textContent) || '').replace(/\s+/g, ' ').slice(0, 90)); } catch (eT) { ev('mizuno:aoi:callout:' + n); }
  try {
    var cap = document.getElementById('mizAoiCap');
    if (!cap) { cap = document.createElement('div'); cap.id = 'mizAoiCap'; document.body.appendChild(cap); }
    cap.innerHTML = '<b>Aoi</b>' + c.text; cap.classList.add('on');
    clearTimeout(cap._t); cap._t = setTimeout(function () { cap.classList.remove('on'); }, n === 1 ? 3600 : n === 2 ? 3000 : 1900);
  } catch (eC) {}
  return true;
}
/* Jan 1 2027: one prep sound before every big attack; Aoi follows it when her existing callout is due. */
function mizWarnActive(n) {
  if (!MZB) return false;
  if (n === 1) return MZB.acting !== 'silence' && mizSilenceBannerState().dueNext;
  if (n === 2) return !MZB.acting && (MZB.marks | 0) >= MIZ_CFG.ledger.slamWarnAt && !((MZB.guardBroken | 0) > 0) && !((MZB.recover | 0) > 0) && MZB.crackHp > 0 && !mizSilenceDue();
  return false;
}
function mizCancelAoi() {
  if (!MZB || !MZB.aoiPending) return;
  clearTimeout(MZB.aoiPending.timer);
  MZB.aoiPending = null;
}
function mizPrepReset() {
  if (!MZB) return;
  MZB.prep = null;
  mizCancelAoi();
}
function mizPrepReconcile() {
  if (!MZB || !MZB.prep) return;
  var left = MZB.prep.kinds.filter(mizWarnActive);
  if (!left.length) { mizPrepReset(); return; }
  if (MZB.aoiPending) {
    var q = MZB.aoiPending;
    if (!mizWarnActive(q.n)) {
      mizCancelAoi();
      /* Let another still-active warning type request its own callout. */
      q = null;
    } else {
      q.more = (q.more || []).filter(mizWarnActive);
    }
  }
  if (MZB.prep) MZB.prep.kinds = left;
}
function mizAoiQueue(n) {
  if (!mizIsOn() || !MZB || MZB.ko || (ST.b && ST.b.over)) return;
  if (MZB.aoiCalled && MZB.aoiCalled[n]) return;
  var q = MZB.aoiPending;
  if (q) {
    if (q.n !== n && (q.more || []).indexOf(n) < 0) (q.more = q.more || []).push(n);
    return;
  }
  var m = MZB, b = ST.b;
  q = MZB.aoiPending = { n: n, more: [], timer: 0 };
  function fire() {
    if (MZB !== m || m.aoiPending !== q) return;
    m.aoiPending = null;
    if (!mizIsOn() || ST.b !== b || m.ko || b.over) return;
    var list = [q.n].concat(q.more).filter(mizWarnActive);
    if (!list.length) return;
    mizAoiCallout(list[0]);
    if (list.length > 1) {
      /* Both warnings were visible: keep the two spoken warnings from overlapping. */
      var rest = list.slice(1);
      var q2 = m.aoiPending = { n: rest[0], more: [], timer: 0 };
      q2.timer = setTimeout(function () {
        if (MZB !== m || m.aoiPending !== q2) return;
        m.aoiPending = null;
        if (mizIsOn() && ST.b === b && !m.ko && !b.over && mizWarnActive(q2.n)) mizAoiCallout(q2.n);
      }, list[0] === 1 ? 3600 : 3000);
    }
  }
  q.timer = setTimeout(fire, Math.max(0, (m.prepEnd || 0) - performance.now()));
}
function mizAoiCalloutCheck() {
  if (!mizIsOn() || MZB.ko || (ST.b && ST.b.over)) return;
  var e = document.getElementById('mizTell');
  if (!e || !e.classList.contains('on')) return;
  var txt = e.textContent || '';
  var kinds = [];
  if (txt.indexOf('SILENCE IN THE STACKS \u2014 NEXT TURN!') >= 0) kinds.push(1);
  if (txt.indexOf('SLAM NEXT TURN!') >= 0) kinds.push(2);
  if (!kinds.length) return;
  mizPrepReconcile();
  var fresh = kinds.filter(function (n) { return !MZB.prep || MZB.prep.kinds.indexOf(n) < 0; });
  if (fresh.length) {
    if (!MZB.prep) {
      MZB.prep = { kinds: kinds.slice() };
      MZB.prepEnd = performance.now() + 2544;
      mizSfx('mz_prep');
    } else {
      /* A second warning added to an already prepared attack uses the same prep sound. */
      MZB.prep.kinds = MZB.prep.kinds.concat(fresh);
    }
  }
  kinds.forEach(function (n) { mizAoiQueue(n); });
}
function mizTellSync() {
  if (!mizIsOn() || MZB.ko || (ST.b && ST.b.over)) { mizCancelAoi(); mizTellHide(); return; }
  mizPrepReconcile();
  var bnOn = document.getElementById('banner');
  if (bnOn && bnOn.classList.contains('on')) { var e0 = document.getElementById('mizTell'); if (e0) e0.classList.remove('on'); return; }
  var e = mizTellEl(), lines = [];
  if (MZB.acting === 'silence') {
    lines.push({ t: 'SILENCE IN THE STACKS', when: 'FIRING!', hint: MIZ_CFG.silence.counter, next: true });
  } else if (MZB.acting === 'slam') {
    lines.push({ t: 'DETENTION SLAM', when: 'FIRING!', hint: MIZ_CFG.ledger.slamCounter, next: true });
  } else if ((MZB.vuln | 0) > 0 && MZB.crackHp <= 0) {
    var tl = MZB.vuln + (MZB.vuln === 1 ? ' TURN LEFT' : ' TURNS LEFT');
    if (MZB.punish) lines.push({ cls: 'pun', t: 'VULNERABLE \u2014 PUNISH!', when: '+' + MIZ_CFG.punishBonus + ' DMG (' + tl + ')', hint: 'Last-second Crack break bonus' });
    else lines.push({ cls: 'kneel', t: 'MIZUNO KNEELING', when: tl, hint: 'Normal damage; break on NEXT TURN! for Punish' });
  } else {
    if ((MZB.guardBroken | 0) > 0) {
      lines.push({ cls: 'gb', t: 'GUARD BREAK!', when: 'FREE TURN', hint: 'Mizuno skips his next turn' });
    } else if ((MZB.recover | 0) > 0) {
      if (document.querySelector('.float.dmg')) { clearTimeout(MZB._recT); MZB._recT = setTimeout(function () { try { mizTellSync(); } catch (eRt) {} }, 160); }
      else lines.push({ cls: 'rec', t: 'RECOVERING\u2026', when: 'NEXT ENEMY TURN', hint: 'No attack, no mark' });
    }
    var sbs = mizSilenceBannerState();
    if (sbs.text) lines.push({ t: 'SILENCE IN THE STACKS', when: sbs.text, hint: MIZ_CFG.silence.counter, next: sbs.dueNext });
    if ((MZB.marks | 0) >= MIZ_CFG.ledger.slamWarnAt) {
      if ((MZB.guardBroken | 0) > 0) { /* marks cleared */ }
      else if ((MZB.recover | 0) > 0) lines.push({ t: 'DETENTION SLAM', when: 'AFTER RECOVERY', hint: MIZ_CFG.ledger.slamCounter, next: false });
      else if (mizSilenceDue()) lines.push({ t: 'DETENTION SLAM', when: 'AFTER SILENCE', hint: MIZ_CFG.ledger.slamCounter, next: false });
      else lines.push({ t: 'DETENTION SLAM', when: MIZ_CFG.ledger.slamWarn, hint: MIZ_CFG.ledger.slamCounter, next: true });
    }
  }
  if (!lines.length) { e.classList.remove('on'); }
  else {
    e.innerHTML = lines.map(function (q) {
      var cls = 'tl' + (q.next ? ' next' : '') + (q.cls ? ' ' + q.cls : '');
      return '<div class="' + cls + '">' + q.t + ' \u2014 <em>' + q.when + '</em><small>(' + q.hint + ')</small></div>';
    }).join('');
    e.classList.toggle('red', !!MZB.p2); /* Phase 2: red versions of both big moves, red warning banner */
    e.classList.add('on');
  }
  var hud = document.querySelector('#fE .fhud'), r = hud ? hud.getBoundingClientRect() : { bottom: 150, left: 10 };
  var top = Math.round(r.bottom + 8);
  var ib = document.getElementById('mizImmBadge'), ibb = ib ? ib.getBoundingClientRect().bottom : 0;
  top = Math.round(Math.max(top, ibb + 6)); /* GG-431: keep the warning clear of the IMMUNE badge */
  e.style.top = top + 'px'; e.style.left = Math.round(Math.max(8, r.left)) + 'px';
  var m = mizMarksEl(), n = MZB.marks | 0;
  if (n > 0) {
    var its = m.querySelectorAll('i'); for (var i = 0; i < its.length; i++) its[i].classList.toggle('on', i < n);
    m.querySelector('b').textContent = n + '/3';
    var rf = document.getElementById('pFig') || (sideEl(0) && sideEl(0).querySelector('.fbody')), rr = rf ? rf.getBoundingClientRect() : null; /* GG-431: the Detention Ledger sits on Ryo */
    if (rr && rr.width) { m.style.top = Math.round(Math.max(4, rr.top - 24)) + 'px'; m.style.left = Math.round(rr.left + rr.width / 2) + 'px'; m.style.transform = 'translateX(-50%)'; }
    else { m.style.top = Math.round(top) + 'px'; m.style.left = '8px'; }
    m.classList.add('on');
  } else m.classList.remove('on');
  try { mizAoiCalloutCheck(); } catch (eAc3) {}
}
function mizTellHide() { var e = document.getElementById('mizTell'); if (e) e.classList.remove('on'); var m = document.getElementById('mizMarks'); if (m) m.classList.remove('on'); }
/* ---------- fx helpers ---------- */
function mizFxLayer() { var st = $('#stage'); if (!st) return null; var l = document.getElementById('mizFx'); if (!l || l.parentNode !== st) { if (l) l.remove(); l = document.createElement('div'); l.id = 'mizFx'; st.appendChild(l); } return l; }
function mizFxTop() { var l = document.getElementById('mizFxTop'); if (!l) { l = document.createElement('div'); l.id = 'mizFxTop'; document.body.appendChild(l); } return l; }
function mizRectIn(el, host) { if (!el || !host) return null; var r = el.getBoundingClientRect(), h = host.getBoundingClientRect(); if (!r.width || !h.width) return null; var sx = h.width / (host.offsetWidth || h.width) || 1; return { x: (r.left - h.left) / sx, y: (r.top - h.top) / sx, w: r.width / sx, h: r.height / sx, cx: (r.left - h.left + r.width / 2) / sx, cy: (r.top - h.top + r.height / 2) / sx }; }
function mizRyoRect(host) { var f = document.getElementById('pFig'); var r = mizRectIn(f, host); if (!r) { var b = sideEl(0) && sideEl(0).querySelector('.fbody'); r = mizRectIn(b, host); } return r; }
function mizMizRect(host) { return mizRectIn($('#mizSprite'), host); }
function mizLowFlash() { return !!(ST.set && ST.set.flash === 'low') || document.documentElement.classList.contains('lessflash'); }
function mizShakeLevel() { var s = ST.set && ST.set.shake; return s === 'off' ? 0 : s === 'low' ? 0.5 : s === 'high' ? 1.3 : 1; }
function mizLater(el, ms) { setTimeout(function () { if (el && el.parentNode) el.remove(); }, ms); }
function mizAnim(el, frames, opt) { try { if (el.animate) return el.animate(frames, opt); } catch (e) {} return null; }
/* orbiting torn pages around Mizuno's aura */
async function mizFxOrbit(red, ms) {
  var L = mizFxLayer(); if (!L) return; var m = mizMizRect(L); if (!m) return;
  var pages = [], N = 9;
  for (var i = 0; i < N; i++) { var p = document.createElement('div'); p.className = 'mzp' + (red ? ' red' : ''); p.style.width = '11px'; p.style.height = '15px'; p.style.left = (m.cx - 5.5) + 'px'; p.style.top = (m.cy - 7.5) + 'px'; L.appendChild(p); pages.push(p); }
  var t0 = performance.now();
  await new Promise(function (res) {
    function fr(now) {
      var t = (now - t0) / ms; if (!L.isConnected) return res();
      var tight = 1 - 0.35 * Math.min(1, t);
      pages.forEach(function (p, i) { var a = i * Math.PI * 2 / N + t * 7.5; var rx = (m.w * 0.72 + 10) * tight, ry = (m.h * 0.42 + 6) * tight; p.style.transform = 'translate(' + (Math.cos(a) * rx).toFixed(1) + 'px,' + (Math.sin(a) * ry).toFixed(1) + 'px) rotate(' + (a * 57 + t * 400).toFixed(0) + 'deg)'; p.style.opacity = Math.min(1, t * 4); });
      if (t < 1) requestAnimationFrame(fr); else res();
    }
    requestAnimationFrame(fr);
  });
  return pages;
}
/* pages slam down into a gravity ring around Ryo */
async function mizFxGravity(pages, red) {
  var L = mizFxLayer(); if (!L) return; var r = mizRyoRect(L); if (!r) { (pages || []).forEach(function (p) { p.remove(); }); return; }
  var col = red ? '255,60,80' : '170,80,255', core = red ? '120,8,30' : '40,8,80';
  (pages || []).forEach(function (p, i) {
    var a = i * Math.PI * 2 / (pages.length || 1);
    mizAnim(p, [{ transform: p.style.transform, opacity: 1 }, { transform: 'translate(' + (r.cx - 5 - parseFloat(p.style.left)) + 'px,' + (r.cy - 7 - parseFloat(p.style.top) + Math.sin(a) * 10) + 'px) rotate(' + (i * 70) + 'deg) scale(.8)', opacity: .95 }], { duration: 300, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' });
    mizLater(p, 760);
  });
  await sleep(280);
  var ring = document.createElement('div'); ring.className = 'mzr';
  var rw = Math.max(90, r.w * 1.9), rh = Math.max(34, r.w * 0.7);
  ring.style.cssText = 'left:' + (r.cx - rw / 2) + 'px;top:' + (r.y + r.h - rh / 2) + 'px;width:' + rw + 'px;height:' + rh + 'px;border:3px solid rgba(' + col + ',.95);box-shadow:0 0 18px rgba(' + col + ',.9),inset 0 0 26px rgba(' + core + ',.85);background:radial-gradient(ellipse,rgba(' + core + ',.55),rgba(' + core + ',0) 70%)';
  L.appendChild(ring);
  mizAnim(ring, [{ transform: 'scale(1.8)', opacity: 0 }, { transform: 'scale(.92)', opacity: 1 }, { transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.15)', opacity: 0 }], { duration: 720, easing: 'ease-out' });
  mizLater(ring, 760);
  var dome = document.createElement('div');
  dome.style.cssText = 'position:absolute;pointer-events:none;left:' + (r.cx - rw / 2) + 'px;top:' + (r.y - r.h * 0.25) + 'px;width:' + rw + 'px;height:' + (r.h * 1.35) + 'px;border-radius:50% 50% 46% 46%;background:radial-gradient(ellipse at 50% 60%,rgba(' + col + ',.10),rgba(' + core + ',.42) 70%,rgba(' + col + ',.55) 100%);mix-blend-mode:screen';
  L.appendChild(dome);
  mizAnim(dome, [{ transform: 'scaleY(.2)', opacity: 0 }, { transform: 'scaleY(1)', opacity: .9, offset: .35 }, { opacity: .6, offset: .7 }, { opacity: 0 }], { duration: 700, easing: 'ease-out' });
  mizLater(dome, 740);
}
/* diagonal crimson-violet check slash across Ryo */
function mizFxCheck() {
  var L = mizFxLayer(); if (!L) return; var r = mizRyoRect(L); if (!r) return;
  var s = Math.max(46, r.h * 0.95), x = r.cx - s / 2, y = r.cy - s / 2;
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.style.cssText = 'position:absolute;pointer-events:none;left:' + x + 'px;top:' + y + 'px;width:' + s + 'px;height:' + s + 'px;overflow:visible;filter:drop-shadow(0 0 5px #ff3f8a) drop-shadow(0 0 10px #9b3bff)';
  svg.innerHTML = '<path d="M14 46 L38 74 L88 16" fill="none" stroke="#ff4f9a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 46 L38 74 L88 16" fill="none" stroke="#ffd6ea" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
  L.appendChild(svg);
  var pth = svg.querySelector('path'), len = 150;
  try { len = pth.getTotalLength(); } catch (e) {}
  svg.querySelectorAll('path').forEach(function (q) { q.style.strokeDasharray = len; mizAnim(q, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' }); });
  mizAnim(svg, [{ opacity: 1, offset: 0 }, { opacity: 1, offset: .7 }, { opacity: 0 }], { duration: 1000, easing: 'linear' });
  mizLater(svg, 1050);
}
/* overhead spectral DETENTION stamp + shockwave rings */
async function mizFxStamp(red) {
  var L = mizFxLayer(); if (!L) return; var r = mizRyoRect(L); if (!r) return;
  var w = Math.max(54, r.w * 1.25), h = w * 1.25;
  var st = document.createElement('div');
  st.className = 'miz-stamp';
  st.style.cssText = 'position:absolute;pointer-events:none;left:' + (r.cx - w / 2) + 'px;top:' + (r.cy - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:6px;border:3px solid ' + (red ? 'rgba(255,60,70,.96)' : 'rgba(255,90,170,.95)') + ';background:' + (red ? 'linear-gradient(180deg,rgba(140,12,24,.6),rgba(70,6,16,.65))' : 'linear-gradient(180deg,rgba(120,20,90,.55),rgba(60,10,80,.6))') + ';box-shadow:0 0 16px ' + (red ? 'rgba(255,50,60,.85)' : 'rgba(230,60,170,.85)') + ',inset 0 0 14px ' + (red ? 'rgba(255,110,110,.5)' : 'rgba(255,120,200,.5)') + ';display:flex;flex-direction:column;align-items:center;justify-content:center;color:' + (red ? '#ffd9d6' : '#ffd6f0') + ';font:900 13px/1.1 "Noto Serif CJK JP",serif;text-shadow:0 0 6px ' + (red ? '#ff4040' : '#ff5ab0') + '';
  st.innerHTML = '<span style="font-size:20px;letter-spacing:2px">留置</span><span style="font:800 8px/1.2 system-ui,sans-serif;letter-spacing:1.5px;margin-top:3px">DETENTION</span>';
  L.appendChild(st);
  mizAnim(st, [{ transform: 'translateY(-120px) scale(1.6)', opacity: 0 }, { transform: 'translateY(-60px) scale(1.3)', opacity: .9, offset: .5 }, { transform: 'translateY(0) scale(1)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' });
  await sleep(320);
  [0, 1, 2].forEach(function (k) {
    var ring = document.createElement('div'); ring.className = 'mzr';
    var rw = Math.max(80, r.w * 1.8), rh = rw * 0.36;
    ring.style.cssText = 'left:' + (r.cx - rw / 2) + 'px;top:' + (r.y + r.h - rh / 2) + 'px;width:' + rw + 'px;height:' + rh + 'px;border:3px solid ' + (red ? 'rgba(255,70,80,.92)' : 'rgba(255,90,180,.9)') + ';box-shadow:0 0 14px ' + (red ? 'rgba(255,40,50,.8)' : 'rgba(200,60,255,.8)');
    L.appendChild(ring);
    mizAnim(ring, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(' + (1.5 + k * 0.35) + ')', opacity: 0 }], { duration: 520, delay: k * 90, easing: 'ease-out', fill: 'forwards' });
    mizLater(ring, 900);
  });
  /* the stamp clears promptly so Ryo is seen recoiling */
  mizAnim(st, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.08)', opacity: 0 }], { duration: 260, delay: 120, easing: 'ease-in', fill: 'forwards' });
  mizLater(st, 420);
}
/* impact close-up on Ryo: push-in, 1-frame flash + faint speed lines, harder shake, recoil + knockback, wood dust */
async function mizImpactCloseup(red) {
  var st = $('#stage'); if (!st) return;
  var b = ST.b;
  ev('mizuno:impact:closeup:' + (red ? 'red' : 'violet'));
  var r = mizRyoRect(st);
  var shk = mizShakeLevel();
  if (r) { st.style.transformOrigin = r.cx.toFixed(0) + 'px ' + r.cy.toFixed(0) + 'px'; }
  st.classList.add('miz-push');
  st.style.transform = 'scale(1.16)';
  /* 1-frame white/violet (or crimson) flash with faint radial speed lines */
  if (!mizLowFlash()) {
    var top = mizFxTop();
    var fl = document.createElement('div');
    fl.className = 'miz-iflash';
    fl.style.cssText = 'position:absolute;inset:0;background:' + (red ? 'rgba(255,225,225,.62)' : 'rgba(246,236,255,.62)');
    top.appendChild(fl); mizLater(fl, 40);
    var sl = document.createElement('div');
    sl.className = 'miz-ilines';
    var cx = '50%', cy = '70%';
    if (r) { var sr = st.getBoundingClientRect(); cx = (sr.left + r.cx * (sr.width / (st.offsetWidth || sr.width))) + 'px'; cy = (sr.top + r.cy * (sr.height / (st.offsetHeight || sr.height))) + 'px'; }
    sl.style.cssText = 'position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at ' + cx + ' ' + cy + ',' + (red ? 'rgba(255,90,110,.22)' : 'rgba(200,150,255,.22)') + ' 0deg 1.6deg,transparent 1.6deg 12deg);-webkit-mask-image:radial-gradient(circle at ' + cx + ' ' + cy + ',transparent 0 18%,#000 40%,transparent 78%);mask-image:radial-gradient(circle at ' + cx + ' ' + cy + ',transparent 0 18%,#000 40%,transparent 78%)';
    top.appendChild(sl);
    mizAnim(sl, [{ opacity: .9 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' });
    mizLater(sl, 300);
  }
  hitStopMs(70);
  if (shk > 0) {
    st.classList.remove('shake', 'shake2'); void st.offsetWidth; st.classList.add('shake2');
    var amp = 7 * shk, t0 = performance.now();
    (function wob(now) { var t = (now - t0) / 480; if (t >= 1 || !st.classList.contains('miz-push')) { return; } st.style.translate = ((Math.random() - .5) * 2 * amp * (1 - t)).toFixed(1) + 'px ' + ((Math.random() - .5) * 2 * amp * (1 - t)).toFixed(1) + 'px'; requestAnimationFrame(wob); })(t0);
    setTimeout(function () { st.classList.remove('shake2'); st.style.translate = ''; }, 540);
  }
  /* Ryo hurt recoil with brief knockback */
  var fb = sideEl(0) && sideEl(0).querySelector('.fbody');
  if (fb) { mizAnim(fb, [{ transform: 'translate(0,0)' }, { transform: 'translate(-12px,3px) rotate(-4deg)', offset: .25 }, { transform: 'translate(-6px,1px)', offset: .6 }, { transform: 'translate(0,0)' }], { duration: 520, easing: 'ease-out' }); }
  /* wood-dust burst at Ryo's feet */
  var L = mizFxLayer();
  if (L && r) {
    for (var i = 0; i < 12; i++) {
      var d = document.createElement('div');
      var sz = 4 + (i % 4) * 2;
      d.style.cssText = 'position:absolute;pointer-events:none;border-radius:50%;left:' + (r.cx - sz / 2) + 'px;top:' + (r.y + r.h - sz / 2) + 'px;width:' + sz + 'px;height:' + sz + 'px;background:radial-gradient(circle,rgba(214,184,140,.85),rgba(150,110,70,.35) 60%,rgba(120,90,60,0) 100%)';
      L.appendChild(d);
      var dx = (i - 5.5) * 7 + (i % 2 ? 4 : -4), dy = -10 - (i % 5) * 6;
      mizAnim(d, [{ transform: 'translate(0,0) scale(.6)', opacity: .9 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(1.6)', opacity: .55, offset: .5 }, { transform: 'translate(' + (dx * 1.4) + 'px,' + (dy * 0.6 + 10) + 'px) scale(2.2)', opacity: 0 }], { duration: 620, easing: 'ease-out' });
      mizLater(d, 660);
    }
  }
  await sleep(560);
  if (ST.b !== b) { st.style.transform = ''; st.classList.remove('miz-push'); return; }
  st.style.transform = 'scale(1)';
  await sleep(220);
  st.style.transform = ''; st.style.transformOrigin = ''; st.style.translate = ''; st.classList.remove('miz-push');
  ev('mizuno:impact:closeup:end');
}
/* ---------- Phase 2 field ---------- */
function mizP2Layer() {
  var st = $('#stage'); if (!st) return null;
  var l = document.getElementById('mizP2');
  if (!l || l.parentNode !== st) { if (l) l.remove(); l = document.createElement('div'); l.id = 'mizP2'; l.innerHTML = '<div class="dk"></div>'; st.insertBefore(l, st.firstChild); }
  return l;
}
function mizP2Veins(l, animate) {
  var cr = mizRectIn($('#mizCrack'), l), ry = mizRyoRect(l); if (!cr || !ry) return;
  var old = l.querySelector('svg.veins'); if (old) old.remove();
  var x0 = cr.cx, y0 = cr.y + cr.h * 0.55, x1 = ry.cx, y1 = ry.y + ry.h * 0.55;
  var paths = [];
  var seeds = [[0, 0], [-0.18, 0.12], [0.16, -0.1], [-0.08, -0.18], [0.22, 0.2]];
  seeds.forEach(function (s, k) {
    var pts = [], N = 14;
    for (var i = 0; i <= N; i++) {
      var t = i / N; var x = x0 + (x1 - x0) * t + s[0] * 160 * Math.sin(Math.PI * t), y = y0 + (y1 - y0) * t + s[1] * 120 * Math.sin(Math.PI * t);
      if (i > 0 && i < N) { x += ((i * 7 + k * 13) % 5 - 2) * 4; y += ((i * 3 + k * 5) % 5 - 2) * 4; }
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    paths.push('<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + (k % 2 ? '#c21d5a' : '#e0336e') + '" stroke-width="' + (k === 0 ? 3.2 : 1.8) + '" stroke-linecap="round" stroke-linejoin="round" opacity=".9" style="filter:drop-shadow(0 0 4px #ff3a78)"/>');
    /* small branches */
    for (var bq = 3; bq < N - 1; bq += 3) {
      var t2 = bq / N; var bx = x0 + (x1 - x0) * t2 + s[0] * 160 * Math.sin(Math.PI * t2), by = y0 + (y1 - y0) * t2 + s[1] * 120 * Math.sin(Math.PI * t2);
      paths.push('<polyline points="' + bx.toFixed(1) + ',' + by.toFixed(1) + ' ' + (bx + (bq % 2 ? 18 : -16)).toFixed(1) + ',' + (by + 14).toFixed(1) + ' ' + (bx + (bq % 2 ? 30 : -26)).toFixed(1) + ',' + (by + 18).toFixed(1) + '" fill="none" stroke="#d4265f" stroke-width="1.3" opacity=".8"/>');
    }
  });
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'veins'); svg.innerHTML = paths.join('');
  l.appendChild(svg);
  if (animate) {
    svg.querySelectorAll('polyline').forEach(function (p, i) { var len = 600; try { len = p.getTotalLength(); } catch (e) {} p.style.strokeDasharray = len; mizAnim(p, [{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 1500, delay: (i % 5) * 80, easing: 'ease-out', fill: 'forwards' }); });
  }
}
function mizP2Floaters(l, n, rise) {
  var W = l.offsetWidth || 390;
  for (var i = 0; i < n; i++) {
    var bk = i % 3 === 0, p = document.createElement('div');
    p.className = 'mzp' + (bk ? ' bk' : '');
    var w = bk ? 16 : 10, h = bk ? 12 : 14;
    var x = 10 + ((i * 53) % Math.max(40, W - 30)), y = rise ? (20 + (i * 17) % 90) : (10 + (i * 29) % 110);
    p.style.cssText += ';left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;opacity:.85';
    l.appendChild(p);
    var dur = rise ? 2600 + (i % 4) * 400 : 5200 + (i % 5) * 700;
    mizAnim(p, [{ transform: 'translate(0,' + (rise ? 40 : 0) + 'px) rotate(' + (i * 31) + 'deg)', opacity: 0 }, { transform: 'translate(' + ((i % 2) ? 8 : -8) + 'px,' + (rise ? -10 : 8) + 'px) rotate(' + (i * 31 + 40) + 'deg)', opacity: .9, offset: .3 }, { transform: 'translate(' + ((i % 2) ? -6 : 6) + 'px,' + (rise ? -30 : -6) + 'px) rotate(' + (i * 31 + 90) + 'deg)', opacity: .8, offset: .75 }, { transform: 'translate(0,' + (rise ? -40 : 0) + 'px) rotate(' + (i * 31 + 120) + 'deg)', opacity: rise ? 0 : .7 }], { duration: dur, iterations: rise ? 1 : Infinity, easing: 'ease-in-out' });
    if (rise) mizLater(p, dur + 50);
  }
}
function mizP2Arcs(l) {
  var m = mizMizRect(l); if (!m) return;
  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'arcs');
  var out = [];
  for (var k = 0; k < 4; k++) {
    var pts = [], a0 = k * 1.6;
    for (var i = 0; i <= 6; i++) { var a = a0 + i * 0.35; var rr = m.w * 0.55 + (i % 2 ? 7 : -3); pts.push((m.cx + Math.cos(a) * rr).toFixed(1) + ',' + (m.cy + Math.sin(a) * rr * 0.9).toFixed(1)); }
    out.push('<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + (k % 2 ? '#ff4a86' : '#d68cff') + '" stroke-width="1.6" style="filter:drop-shadow(0 0 3px #ff5a9a)"><animate attributeName="opacity" values="0;.95;0;.6;0" dur="' + (0.9 + k * 0.2) + 's" repeatCount="indefinite"/></polyline>');
  }
  svg.innerHTML = out.join('');
  l.appendChild(svg);
}
function mizP2AmbientOn() {
  var l = mizP2Layer(); if (!l) return;
  l.classList.add('on');
  if (!l.querySelector('svg.veins')) mizP2Veins(l, false);
  if (!l.querySelector('.mzp')) mizP2Floaters(l, 9, false);
  if (!l.querySelector('svg.arcs')) mizP2Arcs(l);
}
function mizP2KneelSync() { var l = document.getElementById('mizP2'); if (l && MZB) l.classList.toggle('kneel', !(MZB.crackHp > 0)); }
function mizFxCleanup() {
  mizChipsClear();
  var oldNotch = $('#mizP2Notch'); if (oldNotch) oldNotch.remove();
  ['mizFx', 'mizFxTop', 'mizP2', 'mizTell', 'mizMarks', 'mizAoiCap'].forEach(function (id) { var e = document.getElementById(id); if (e) e.remove(); });
  var st = $('#stage'); if (st) { st.style.transform = ''; st.style.translate = ''; st.style.transformOrigin = ''; st.classList.remove('miz-push'); }
}
/* ---------- combo spending on the Mizuno handlers (every combo card consumed, normal combo cost paid) ---------- */
function mizComboCards(me, mv) {
  if (!mv || !mv.combo || mv.combo.length < 2) return null;
  return mv.combo.map(function (u) { return me.hand.find(function (h) { return h.u === u; }); }).filter(Boolean);
}
function mizSpendCombo(me, cards) {
  var cost = E.comboCost(cards, me), gain = E.comboGain(cards), sp0 = me.spirit;
  me.spirit -= cost;
  cards.forEach(function (x) { var i = me.hand.indexOf(x); if (i >= 0) me.hand.splice(i, 1); me.deck.push(x); });
  for (var _si = me.deck.length - 1; _si > 0; _si--) { var _sj = Math.floor(Math.random() * (_si + 1)); var _t = me.deck[_si]; me.deck[_si] = me.deck[_sj]; me.deck[_sj] = _t; } /* engine shuffle() is not in this scope */
  cards.forEach(function (x) { me.spirit = Math.min(RU.spiritMax, me.spirit + E.cardGain(x)); });
  me.spirit = Math.max(0, Math.min(RU.spiritMax, me.spirit)); if (gain >= cost && me.spirit < Math.min(RU.spiritMax, sp0)) me.spirit = Math.min(RU.spiritMax, sp0);
  var refresh = false;
  if (me.hand.length === 0) {
    for (var si2 = me.deck.length - 1; si2 > 0; si2--) { var sj = Math.floor(Math.random() * (si2 + 1)); var t2 = me.deck[si2]; me.deck[si2] = me.deck[sj]; me.deck[sj] = t2; }
    me.hand = me.deck.splice(0, RU.hand);
    me.hands = (me.hands | 0) + 1;
    me.spirit = Math.min(RU.spiritMax, (me.spirit | 0) + (RU.refreshSpirit || 10));
    refresh = true;
  }
  ev('mizuno:combo:spent:' + cards.length + ':cost' + cost);
  return refresh;
}
function mizComboLabel(n) { return n >= 3 ? 'TRIPLE' : 'DOUBLE'; }
/* GG-431 final: a Double or Triple on Mizuno clears the Detention Ledger (Red Marks) to 0. Never cancels Silence. */
function mizClearMarks(n, immune) {
  if (!mizIsOn() || !(n >= 2)) return false;
  var had = MZB.marks | 0;
  MZB.marks = 0;
  ev('mizuno:ledger:clear:' + n + ':' + had + (immune ? ':immune' : ':kneel'));
  var fb = sideEl(1).querySelector('.fbody');
  if (had > 0) {
    try { floatAt(fb, 'LEDGER CLEARED!', 'sbecho', -64); } catch (e) {}
    addLog('<b>' + mizComboLabel(n) + ' on Mizuno:</b> the Detention Ledger is cleared' + (immune ? ' (no damage — he is immune while the Spirit Crack stands).' : '.'));
  }
  mizTellSync();
  return had > 0;
}
function mizMonsterHurt(heavy) {
  /* GG-431: Mizuno's monster-form hurt voice (his own hurt clips through the monster filter); only when HIS body is hit */
  try { AU.play(heavy ? 'mizuno_monster_hurt_heavy' : 'mizuno_monster_hurt', { gain: heavy ? 0.6 : 0.5 }); } catch (e) {}
  ev('mizuno:monsterhurt:' + (heavy ? 'heavy' : 'light'));
}
/* ---------- enemy turn ---------- */
async function mizEnemyTurn() {
  if (!mizIsOn()) return;
  MZB.turns = (MZB.turns | 0) + 1;
  var pk = mizPhaseKey();
  if ((MZB.guardBroken | 0) > 0) {
    MZB.guardBroken = 0;
    MZB.freshGuard = false;
    ev('mizuno:turn:' + pk + ':guardbroken_skip');
    await mizGuardBrokenSkip();
    return;
  }
  if ((MZB.recover | 0) > 0) {
    MZB.recover = 0;
    MZB.freshGuard = false;
    ev('mizuno:turn:' + pk + ':recover');
    await mizRecoverTurn();
    return;
  }
  if (mizSilenceDue()) {
    /* Silence takes priority: one move per enemy turn. A Slam that was due waits until after Silence + Recovery. */
    MZB.silN = 0;
    ev('mizuno:turn:' + pk + ':silence');
    MZB.freshGuard = false;
    await mizSilence({ act: 'silence', dmg: MIZ_CFG.silence.dmg[pk], red: !!MZB.p2 });
    return;
  }
  MZB.silN = (MZB.silN | 0) + 1;
  if (mizSlamDue()) {
    if (MZB.freshGuard) {
      ev('mizuno:turn:' + pk + ':guardbreak');
      MZB.freshGuard = false;
      await mizGuardBreak({ act: 'guardbreak', red: !!MZB.p2 });
      return;
    }
    ev('mizuno:turn:' + pk + ':slam');
    MZB.freshGuard = false;
    await mizDetentionSlam({ act: 'slam', dmg: MIZ_CFG.slam[pk], red: !!MZB.p2 });
    return;
  }
  ev('mizuno:turn:' + pk + ':chip:sil' + MZB.silN);
  await mizCorruptedBlast({ act: 'chip' });
}
async function mizGuardBreak(step) {
  mizPrepReset();
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true;
  ev('mizuno:guardbreak:start');
  addLog('<b>GUARD BREAK!</b> Ryo\u2019s fresh Guard shatters Detention Slam (0 damage, Ledger cleared) \u2014 Mizuno loses his next turn!');
  mizSetPose('blast');
  var bn = $('#banner');
  if (bn) { bn.innerHTML = '<em>GUARD BREAK!</em>'; bn.className = 'on'; }
  try { AU.play('guard', { gain: 0.95 }); AU.play('cutin', { gain: 0.65, rate: 1.15 }); } catch (eGb) {}
  try { sparks(195, 520, '#7fefff', 22); sparks(195, 160, '#ffe08a', 18); } catch (eSp) {}
  stageShake();
  try { hitStopMs(110); ev('mizuno:guardbreak:hitstop'); } catch (eGh) {}
  me.guard = 0;
  ev('hit:0:0');
  ev('mizuno:guardbreak');
  try { floatAt(sideEl(0).querySelector('.fbody'), 'GUARD BREAK!', 'blk', -24); } catch (eFl0) {}
  try { floatAt(sideEl(1).querySelector('.fbody'), 'GUARD BREAK!', 'sbecho', -48); } catch (eFl1) {}
  MZB.marks = 0; ev('mizuno:marks:clear:guardbreak');
  MZB.guardBroken = 1; ev('mizuno:guardbroken:queued');
  ST.view = null; render(false);
  await sleep(680);
  if (ST.b !== b) return;
  if (bn) bn.className = '';
  mizSetPose('corrupt');
  mizAfterAction(step);
  await mizEndEnemyTurn(b, me);
}
async function mizGuardBrokenSkip() {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true;
  try { floatAt(sideEl(1).querySelector('.fbody'), 'BROKEN!', 'sbecho', -42); } catch (eFl) {}
  addLog('<b class="e">Mizuno:</b> reels from the Guard Break and loses his turn!');
  await sleep(520);
  if (ST.b !== b) return;
  mizSetPose('corrupt');
  mizTellSync();
  await mizEndEnemyTurn(b, me);
}
async function mizRecoverTurn() {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true;
  try { floatAt(sideEl(1).querySelector('.fbody'), 'RECOVERING\u2026', 'sbecho', -42); } catch (eFl) {}
  addLog('<b class="e">Mizuno:</b> catches his breath (Recovering\u2026 \u2014 no attack, no mark).');
  await sleep(520);
  if (ST.b !== b) return;
  mizSetPose('corrupt');
  mizTellSync();
  await mizEndEnemyTurn(b, me);
}
function mizAfterAction(step) { /* kept for callers: refresh banners */
  mizTellSync();
}
async function mizEndEnemyTurn(b, me) {
  if (MZB) MZB.slamSfx = null;
  var foe = b.s[1];
  foe.turns = (foe.turns | 0) + 1;
  b.n = (b.n | 0) + 1;
  b.turn = 0;
  if (me.hp <= 0) {
    b.over = true; b.winner = 1;
    mizTellHide();
    ST.shown = null; ST.anim = false; ST.busy = false;
    await koPhase();
    return;
  }
  await sleep(200);
  if (ST.b !== b) return;
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  if (MZB) MZB.acting = null;
  mizTellSync();
  afterTurn();
}
async function mizSilence(step) {
  var b = ST.b, me = b.s[0];
  var red = !!step.red, dmgWant = step.dmg || 8;
  ST.busy = true; ST.anim = true; MZB.acting = 'silence'; mizPrepReset(); mizTellSync();
  var cancelled = false; /* GG-431 final: combos on Mizuno no longer cancel or halve Silence */
  ev('mizuno:silence:start' + (red ? ':p2' : ''));
  if (cancelled) {
    addLog('<b class="e">Mizuno:</b> Silence in the Stacks fizzles — the ' + 'combo broke it.');
    mizSetPose('corrupt');
    try { AU.play('whoosh', { gain: 0.6 }); } catch (eW) {}
    try { floatAt($('#mizSprite') || sideEl(1).querySelector('.fbody'), 'FIZZLED', 'sbecho', -30); } catch (eF) {}
    await sleep(600);
    if (ST.b !== b) return;
    mizAfterAction(step);
    await mizEndEnemyTurn(b, me);
    return;
  }
  addLog('<b class="e">Mizuno:</b> <b>Silence in the Stacks!</b>' + (red ? ' (Empowered)' : ''));
  mizSetPose('corrupt');
  var mzBig = mizBigStart(b, 900 + 280 / (ST.speed || 1), dmgWant);
  var pages = await mizFxOrbit(red, 900);
  if (ST.b !== b) return;
  mizSetPose('blast');
  try { AU.play(step.red ? 'mizuno_monster_strong' : 'mizuno_monster_light', { gain: 0.45 }); } catch (eMG) {} /* GG-431: big attacks use Mizuno's monster-filtered grunt; the deeper one for the Phase 2 red versions */
  ev('mizuno:silence:fire');
  await mizFxGravity(pages, red);
  if (ST.b !== b) return;
  var raw = dmgWant;
  var blk = Math.min(me.guard | 0, raw);
  me.guard = Math.max(0, (me.guard | 0) - blk);
  var dmg = Math.max(0, raw - blk);
  me.hp = Math.max(0, me.hp - dmg);
  ev('hit:0:' + dmg);
  ev('mizuno:silence:hit:' + dmg);
  if (dmg > 0) {
    try { ch1SubbossHeroHurt(); } catch (eP2) {}
    try { AU.play(hurtOf(0), { gain: 0.85 }); } catch (eH) {}
    mizVig(true);
    try { floatAt(sideEl(0).querySelector('.fbody'), '-' + dmg, 'dmg', -24); } catch (eFl) {}
    ST.view = null; render(false);
    await mizImpactCloseup(red);
  } else {
    try { AU.play('guard', { gain: 0.9 }); } catch (eG) {}
    try { floatAt(sideEl(0).querySelector('.fbody'), 'BLOCKED', 'blk', -24); } catch (eFl2) {}
    ST.view = null; render(false);
  }
  if (ST.b !== b) return;
  addLog('<b class="e">Mizuno:</b> ' + (dmg > 0 ? ('Silence in the Stacks hits Ryo for ' + dmg + (blk ? ' (' + blk + ' blocked)' : '') + '.') : 'Silence in the Stacks blocked cleanly!'));
  MZB.recover = 1; ev('mizuno:recover:queued:silence');
  mizSetPose('corrupt');
  await sleep(500);
  if (ST.b !== b) return;
  await mizEndEnemyTurn(b, me);
}
async function mizDetentionSlam(step) {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true; MZB.acting = 'slam'; mizPrepReset(); mizTellSync();
  ev('mizuno:slam:start');
  addLog('<b class="e">Mizuno:</b> <b>Detention Slam!</b>' + (step.red ? ' (Empowered)' : ''));
  mizSetPose('blast');
  try { AU.play(step.red ? 'mizuno_monster_strong' : 'mizuno_monster_light', { gain: 0.45 }); } catch (eMG) {} /* GG-431: big attacks use Mizuno's monster-filtered grunt; the deeper one for the Phase 2 red versions */
  if (MZB.slamSfx && MZB.slamSfx.b === b) MZB.slamSfx = null; else mizBigStart(b, 320 / (ST.speed || 1), step.dmg || 8);
  await mizFxStamp(!!step.red); /* P2: crimson stamp */
  if (ST.b !== b) return;
  var raw = step.dmg || 8;
  var blk = Math.min(me.guard | 0, raw); /* GG-431 final: Guard mitigates the Slam by the normal Guard amount */
  me.guard = Math.max(0, (me.guard | 0) - blk);
  var dmg = Math.max(0, raw - blk), guarded = blk > 0;
  me.hp = Math.max(0, me.hp - dmg);
  ev('hit:0:' + dmg);
  ev('mizuno:slam:hit:' + dmg + (guarded ? ':guarded:' + blk : ''));
  if (dmg > 0) {
    try { ch1SubbossHeroHurt(); } catch (eP2) {}
    try { AU.play(hurtOf(0), { gain: 0.85 }); } catch (eH) {}
    mizVig(true);
    try { floatAt(sideEl(0).querySelector('.fbody'), '-' + dmg, 'dmg', -24); } catch (eFl) {}
    ST.view = null; render(false);
    await mizImpactCloseup(!!step.red); /* P2: crimson impact flash */
  } else {
    try { AU.play('guard', { gain: 0.9 }); } catch (eG) {}
    try { sparks(195, 520, '#7fefff', 20); } catch (eS3) {}
    try { floatAt(sideEl(0).querySelector('.fbody'), 'BLOCKED', 'blk', -24); } catch (eFl2) {}
    ST.view = null; render(false);
  }
  if (ST.b !== b) return;
  addLog('<b class="e">Mizuno:</b> ' + (dmg > 0 ? ('Detention Slam hits Ryo for ' + dmg + (blk ? ' (' + blk + ' blocked by Guard)' : '') + '.') : 'Detention Slam fully absorbed by Guard!'));
  MZB.marks = 0; ev('mizuno:marks:clear:slam'); /* marks clear after the Slam */
  MZB.recover = 1; ev('mizuno:recover:queued:slam');
  mizSetPose('corrupt');
  await sleep(500);
  if (ST.b !== b) return;
  await mizEndEnemyTurn(b, me);
}
async function mizPhase2Transition(b) {
  /* GG-431: approved Dec 26 transition — lamps flicker into a deep purple blackout, books and torn pages lift, crimson-violet veins
   * branch from the Crack toward Ryo, crimson-violet arcs crackle in Mizuno's aura. Then the quieter ambient stays for Phase 2. */
  var l = mizP2Layer(); if (!l) return;
  ev('mizuno:phase2:transition');
  var dk = l.querySelector('.dk');
  if (dk && !mizLowFlash()) {
    dk.style.transition = 'none';
    mizAnim(dk, [{ opacity: 0 }, { opacity: .7 }, { opacity: .25 }, { opacity: .85 }, { opacity: .4 }, { opacity: 1 }], { duration: 1100, easing: 'linear', fill: 'forwards' });
    setTimeout(function () { dk.style.transition = ''; dk.style.opacity = ''; l.classList.add('on'); }, 1110);
  } else l.classList.add('on');
  await sleep(700);
  if (ST.b !== b) return;
  mizP2Floaters(l, 12, true);
  await sleep(900);
  if (ST.b !== b) return;
  mizP2Veins(l, true);
  try { AU.play('whoosh', { gain: 0.6 }); } catch (eW) {}
  await sleep(1500);
  if (ST.b !== b) return;
  mizP2Arcs(l);
  bigShake();
  await sleep(1100);
  if (ST.b !== b) return;
  mizP2AmbientOn();
  ev('mizuno:phase2:transition:done');
}
/* GG-431_MIZUNO_SPECIALS_END */
/* MIZUNO_OVERHAUL_JS_END */
/* MAI_OVERHAUL_JS_BEGIN */
var MAB = null;
var MAI_ART = {
  seated: 'assets/ch1-bosses/mai/mai_seated_painting.webp',
  e0: 'assets/ch1-bosses/mai/easel_0.webp',
  e1: 'assets/ch1-bosses/mai/easel_1.webp',
  e2: 'assets/ch1-bosses/mai/easel_2.webp',
  e3: 'assets/ch1-bosses/mai/easel_3.webp',
  eShat: 'assets/ch1-bosses/mai/easel_shattered.webp',
  kn: 'world/mai_kn.webp'
};
function maiIsOn() { return !!(MAB && ST.b && ST.foe === 'mb_art' && !ST.b._ended); }
function maiCleanup() {
  var old = $('#maiStage'); if (old) old.remove();
  var g = $('#game'); if (g) g.classList.remove('mai-on');
  MAB = null;
}
function maiSetPose(pose) {
  if (!MAB) return;
  MAB.pose = pose === 'kneel' ? 'kneel' : 'seated';
  var se = $('#maiSeated'), kn = $('#maiKneel'), au = $('#maiAura');
  if (se) {
    se.classList.toggle('off', MAB.pose === 'kneel' || !!MAB.ko);
    if (MAB.pose === 'seated') se.classList.remove('knock');
  }
  if (se && root.FFF_BRUISE) { var _ms = root.FFF_BRUISE.subbossUrl(MAI_ART.seated, 'mai_seated_painting.webp'); if (se.getAttribute('src') !== _ms) se.setAttribute('src', _ms); }
  if (kn) {
    if (root.FFF_BRUISE) kn.style.backgroundImage = 'url(' + root.FFF_BRUISE.subbossUrl(MAI_ART.kn, 'mai_kn.webp') + ')';
    kn.classList.toggle('on', MAB.pose === 'kneel' && !MAB.ko);
    kn.classList.toggle('ko', !!MAB.ko);
  }
  if (au) au.classList.toggle('on', MAB.pose === 'seated' && !MAB.ko);
}
function maiSync() {
  if (!maiIsOn()) return;
  var cv = $('#maiCanvas'), ci = $('#maiCanvasImg'), ct = $('#maiCanvasHp .mct'), cf = $('#maiCanvasHp .mcf'), br = $('#maiBossRing'), ib = $('#maiImmBadge');
  var alive = MAB.canvasHp > 0;
  if (cv) {
    cv.classList.toggle('shattered', !alive);
    cv.classList.toggle('dmg', alive && MAB.canvasHp <= 7);
    cv.classList.toggle('targeted', alive && MAB.target === 'canvas');
    if (ci) {
      var csrc = !alive ? MAI_ART.eShat : MAB.canvasHp >= 12 ? MAI_ART.e0 : MAB.canvasHp >= 8 ? MAI_ART.e1 : MAB.canvasHp >= 4 ? MAI_ART.e2 : MAI_ART.e3;
      if (ci.getAttribute('src') !== csrc) ci.setAttribute('src', csrc);
    }
    if (ct) ct.textContent = MAB.canvasHp + '/' + MAB.canvasMax;
    if (cf) cf.style.width = Math.max(0, Math.round(MAB.canvasHp / MAB.canvasMax * 100)) + '%';
  }
  if (br) br.classList.toggle('on', !alive || MAB.target === 'boss');
  if (ib) ib.classList.toggle('off', !alive || !!MAB.ko);
  if (MAB.ko) maiSetPose(MAB.pose);
}
function maiInit() {
  maiCleanup();
  if (!ST.b || ST.foe !== 'mb_art') return;
  var stg = $('#stage'); if (!stg) return;
  Object.keys(MAI_ART).forEach(function (k) { var im = new Image(); im.src = MAI_ART[k]; });
  MAB = { canvasHp: 15, canvasMax: 15, target: 'canvas', pose: 'seated', p2: false, vuln: 0, turns: 0, ko: false };
  var g = $('#game'); if (g) g.classList.add('mai-on');
  var wrap = document.createElement('div');
  wrap.id = 'maiStage';
  wrap.innerHTML =
    '<div id="maiAura" class="on"></div>' +
    '<div id="maiBossRing"></div>' +
    '<img id="maiSeated" src="' + MAI_ART.seated + '" alt="">' +
    '<div id="maiKneel"></div>' +
    '<div id="maiImmBadge">IMMUNE</div>' +
    '<button id="maiBossHit" type="button" aria-label="Target Mai"></button>' +
    '<button id="maiCanvas" type="button" aria-label="Target Cursed Canvas">' +
      '<div id="maiCanvasRing"></div>' +
      '<img id="maiCanvasImg" src="' + MAI_ART.e0 + '" alt="">' +
      '<div id="maiCanvasHp"><span class="mct">15/15</span><span class="mcb"><i class="mcf"></i></span></div>' +
    '</button>';
  stg.appendChild(wrap);
  $('#maiCanvas').onclick = function (e) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (!maiIsOn() || MAB.canvasHp <= 0 || ST.busy) return;
    MAB.target = 'canvas';
    try { AU.play('ui_sel', { gain: 0.45 }); } catch (eS) {}
    ev('mai:target:canvas');
    maiSync();
  };
  $('#maiBossHit').onclick = function (e) {
    if (e && e.stopPropagation) e.stopPropagation();
    if (!maiIsOn() || ST.busy) return;
    MAB.target = 'boss';
    try { AU.play('ui_sel', { gain: 0.45 }); } catch (eS) {}
    ev('mai:target:boss');
    maiSync();
  };
  maiSetPose('seated');
  maiSync();
  ev('mai:init:84:15:seated');
}
function maiFlashSprite() {
  var el = MAB && MAB.pose === 'kneel' ? $('#maiKneel') : $('#maiSeated');
  if (!el) return;
  el.classList.add('hit');
  setTimeout(function () { if (el) el.classList.remove('hit'); }, 180);
}
function maiVig() {
  var g = $('#game'); if (!g) return;
  var v = document.createElement('div');
  v.className = 'mai-vig';
  g.appendChild(v);
  setTimeout(function () { if (v.parentNode) v.remove(); }, 600);
}
async function maiHitImmune(card, mv) {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true; ST.sel = null; ST.combo = [];
  if (ST.swapOpen) { ST.swapOpen = false; ST.mark = []; if (me && !me.mulled) me.mulled = true; }
  var needRefresh = mizSpendPlayerCard(me, mv);
  me.turns = (me.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 1;
  ST.view = null; render(false);
  try { AU.play('tap', { gain: 0.75 }); } catch (eW) {}
  await sleep(140);
  if (ST.b !== b) return;
  try { floatAt(sideEl(1).querySelector('.fbody'), 'IMMUNE!', 'sbecho', -42); } catch (eFl) {}
  addLog('<b>Mai is invulnerable!</b> Shatter the Cursed Canvas first!');
  ev('mai:immune:block');
  MAB.target = 'canvas';
  maiSync();
  await sleep(400);
  if (ST.b !== b) return;
  if (needRefresh) { try { render(true); } catch (eRf) {} }
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  afterTurn();
}
async function maiHitCanvas(card, mv) {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true; ST.sel = null; ST.combo = [];
  if (ST.swapOpen) { ST.swapOpen = false; ST.mark = []; if (me && !me.mulled) me.mulled = true; }
  var dmg = Math.max(1, (card.v | 0) + (me.buff | 0));
  if (me.buff > 0) me.buff = 0;
  var needRefresh = mizSpendPlayerCard(me, mv);
  me.turns = (me.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 1;
  ST.view = null; render(false);
  try { AU.play('whoosh', { gain: 0.65 }); } catch (eW) {}
  await sleep(140);
  if (ST.b !== b) return;
  MAB.canvasHp = Math.max(0, MAB.canvasHp - dmg);
  var cv = $('#maiCanvas');
  if (cv) { cv.classList.add('hit'); setTimeout(function () { if (cv) cv.classList.remove('hit'); }, 180); }
  try { AU.play('hit', { gain: 0.85 }); } catch (eH) {}
  try { sparks(250, 146, '#ff8ad8', 16); } catch (eSp) {}
  try { floatAt(cv || sideEl(1).querySelector('.fbody'), '-' + dmg, 'dmg', -12); } catch (eFl) {}
  stageShake();
  maiSync();
  ev('mai:canvas:hit:' + dmg + ':' + MAB.canvasHp);
  addLog('<b>' + CH[ST.me].name.split(' ')[0] + ':</b> ' + card.n + ' slashes the Cursed Canvas for ' + dmg + '.');
  if (MAB.canvasHp <= 0) {
    await sleep(220);
    if (ST.b !== b) return;
    try { AU.play('hit', { gain: 0.95, rate: 0.68 }); AU.play('fist', { gain: 0.65, rate: 0.78 }); } catch (eSh) {}
    var se = $('#maiSeated');
    if (se) se.classList.add('knock');
    try { sparks(250, 146, '#ffffff', 22); sparks(180, 148, '#ff70cc', 20); } catch (eSp2) {}
    bigShake();
    hitStopMs(90);
    await sleep(210);
    if (ST.b !== b) return;
    b.s[1].stun = 1;
    MAB.vuln = 2;
    MAB.target = 'boss';
    maiSetPose('kneel');
    maiSync();
    try { floatAt(sideEl(1).querySelector('.fbody'), 'CANVAS SHATTERED!', 'sbecho', -42); } catch (eFl2) {}
    addLog('<b>Cursed Canvas shattered!</b> Mai’s chair topples — 2 vulnerable turns to punish!');
    ev('mai:canvas:shatter');
    await sleep(660);
  } else {
    await sleep(300);
  }
  if (ST.b !== b) return;
  if (needRefresh) { try { render(true); } catch (eRf) {} }
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  afterTurn();
}
async function maiReformCanvas() {
  if (!maiIsOn() || ST.b.s[1].hp <= 0) return;
  var b = ST.b;
  MAB.vuln = 0;
  b.s[1].stun = 0;
  MAB.canvasHp = MAB.canvasMax;
  MAB.target = 'canvas';
  MAB.turns = 0;
  maiSetPose('seated');
  try { AU.play('cutin', { gain: 0.65 }); } catch (eC) {}
  try { sparks(250, 146, '#ff80d4', 20); sparks(180, 148, '#ffffff', 14); } catch (eSp) {}
  maiSync();
  try { floatAt($('#maiCanvas') || sideEl(1).querySelector('.fbody'), 'CANVAS REFORMED!', 'sbecho', -26); } catch (eFl) {}
  addLog('<b class="e">Mai:</b> returns to her easel — a fresh Cursed Canvas rises!');
  ev('mai:canvas:reform');
  await sleep(640);
}
async function maiBrushSweep() {
  var b = ST.b, foe = b.s[1], me = b.s[0];
  ST.busy = true; ST.anim = true;
  ev('mai:brush:start');
  addLog('<b class="e">Mai:</b> Cursed Brushstroke Sweep!');
  maiVig();
  try { AU.play('whoosh', { gain: 0.8, rate: 0.85 }); } catch (eW) {}
  var wrap = $('#maiStage');
  if (wrap) {
    var s1 = document.createElement('div'); s1.className = 'mai-stroke'; wrap.appendChild(s1);
    setTimeout(function () { if (s1.parentNode) s1.remove(); }, 420);
  }
  await sleep(220);
  if (ST.b !== b) return;
  if (wrap) {
    var s2 = document.createElement('div'); s2.className = 'mai-stroke rev'; wrap.appendChild(s2);
    setTimeout(function () { if (s2.parentNode) s2.remove(); }, 420);
  }
  await sleep(160);
  if (ST.b !== b) return;
  var raw = MAB.p2 ? 9 : 7;
  var blk = Math.min(me.guard | 0, raw);
  me.guard = Math.max(0, (me.guard | 0) - blk);
  var dmg = Math.max(1, raw - blk);
  me.hp = Math.max(0, me.hp - dmg);
  ev('hit:0:' + dmg);
  ev('mai:brush:hit:' + dmg);
  try { ch1SubbossHeroHurt(); } catch (eP2) {}
  try { AU.play(hurtOf(0), { gain: 0.8 }); AU.play('hit', { gain: 0.92, rate: 0.78 }); } catch (eH) {}
  bigShake();
  try { sparks(195, 520, '#ff6ec8', 22); sparks(195, 520, '#b940ff', 14); } catch (eS2) {}
  try { floatAt(sideEl(0).querySelector('.fbody'), '-' + dmg, 'dmg', -24); } catch (eFl) {}
  ST.view = null;
  render(false);
  addLog('<b class="e">Mai:</b> Brushstroke Sweep slashes Ryo for ' + dmg + (blk ? ' (' + blk + ' blocked)' : '') + '.');
  await sleep(460);
  if (ST.b !== b) return;
  foe.turns = (foe.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 0;
  if (me.hp <= 0) {
    b.over = true; b.winner = 1;
    ST.shown = null; ST.anim = false; ST.busy = false;
    await koPhase();
    return;
  }
  await sleep(180);
  if (ST.b !== b) return;
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  afterTurn();
}
async function maiPhase2() {
  if (!maiIsOn() || MAB.p2) return;
  var b = ST.b;
  MAB.p2 = true;
  MAB.vuln = 0;
  b.s[1].stun = 0;
  ST.busy = true; ST.anim = true;
  ev('mai:phase2:start');
  addLog('<b class="e">CURSED CANVAS:</b> Crimson pigment floods the Art Wing — Mai paints a darker Cursed Canvas!');
  var bn = $('#banner');
  if (bn) { bn.innerHTML = '<em>CURSED CANVAS</em>'; bn.className = 'on'; }
  maiSetPose('seated');
  maiVig();
  bigShake();
  try { AU.play('cutin', { gain: 0.78 }); } catch (eC) {}
  try { sparks(180, 148, '#ff52b8', 26); } catch (eS1) {}
  await sleep(580);
  if (ST.b !== b) return;
  MAB.canvasHp = MAB.canvasMax;
  MAB.target = 'canvas';
  MAB.turns = 0;
  try { sparks(250, 146, '#ffffff', 18); sparks(250, 146, '#ff48aa', 22); } catch (eS2) {}
  maiSync();
  try { floatAt($('#maiCanvas') || sideEl(1).querySelector('.fbody'), 'CANVAS REFORMED', 'sbecho', -26); } catch (eFl) {}
  await sleep(760);
  if (ST.b !== b) return;
  if (bn) bn.className = '';
  maiSync();
  ev('mai:phase2:done');
}
root.FFF_MAI = function () {
  if (!maiIsOn()) return null;
  return {
    hp: ST.b.s[1].hp, max: ST.b.s[1].max,
    ryoHp: ST.b.s[0].hp, ryoMax: ST.b.s[0].max,
    canvasHp: MAB.canvasHp, canvasMax: MAB.canvasMax,
    target: MAB.target, pose: MAB.pose, p2: MAB.p2, vuln: MAB.vuln, turns: MAB.turns, immune: MAB.canvasHp > 0
  };
};
/* MAI_OVERHAUL_JS_END */
/* KURATA_OVERHAUL_JS_BEGIN */
var KUB = null;
var KUR_ART = {
  stand: 'assets/ch1-bosses/kurata/kurata_standing.webp',
  kneel: 'assets/ch1-bosses/kurata/kurata_kneeling_vulnerable.webp',
  sp1: 'assets/ch1-bosses/kurata/hunger_spirit_p1.webp',
  sp2: 'assets/ch1-bosses/kurata/hunger_spirit_p2.webp',
  cart: 'assets/ch1-bosses/kurata/serving_cart.webp',
  cartHot: 'assets/ch1-bosses/kurata/serving_cart_hot.webp',
  sl1: 'assets/ch1-bosses/kurata/spirit_slash1_l2r.webp',
  sl2: 'assets/ch1-bosses/kurata/spirit_slash2_r2l.webp',
  sl3: 'assets/ch1-bosses/kurata/spirit_slash3_cross.webp'
};
function kurIsOn() { return !!(KUB && ST.b && ST.foe === 'mb_cafe' && !ST.b._ended); }
function kurCleanup() {
  var old = $('#kurStage'); if (old) old.remove();
  var g = $('#game'); if (g) g.classList.remove('kur-on', 'kur-invert');
  KUB = null;
}
function kurSetPose(pose) {
  if (!KUB) return;
  KUB.pose = pose === 'kneel' ? 'kneel' : 'stand';
  var sp = $('#kurSprite');
  if (sp) {
    sp.className = 'pose-' + KUB.pose + (KUB.ko ? ' ko' : '');
    var src = KUB.pose === 'kneel' ? (root.FFF_BRUISE ? root.FFF_BRUISE.subbossUrl(KUR_ART.kneel, 'kurata_kneeling_vulnerable.webp') : KUR_ART.kneel) : KUR_ART.stand;
    if (sp.getAttribute('src') !== src) sp.setAttribute('src', src);
  }
}
function kurSync() {
  if (!kurIsOn()) return;
  if (ST.b && ST.b.serve) { delete ST.b.serve; var _sc2 = document.getElementById('srvChip'); if (_sc2) _sc2.remove(); }
  var ct = $('#kurCart'), ci = $('#kurCartImg'), mt = $('#kurMitBar .kmt'), mf = $('#kurMitBar .kmf'), br = $('#kurBossRing'), ib = $('#kurImmBadge'), hsp = $('#kurSpirit'), shud = $('#kurSpiritHud');
  var alive = KUB.mit > 0;
  if (ct) {
    ct.classList.toggle('broken', !alive);
    if (ci) {
      var csrc = KUB.p2 ? KUR_ART.cartHot : KUR_ART.cart;
      if (ci.getAttribute('src') !== csrc) ci.setAttribute('src', csrc);
    }
    if (mt) mt.textContent = 'GUARD ' + KUB.mit + '/' + KUB.mitMax;
    if (mf) mf.style.width = Math.max(0, Math.round(KUB.mit / KUB.mitMax * 100)) + '%';
  }
  if (hsp) {
    var ssrc = KUB.p2 ? KUR_ART.sp2 : KUR_ART.sp1;
    if (hsp.getAttribute('src') !== ssrc) hsp.setAttribute('src', ssrc);
    hsp.className = (KUB.ko ? 'ko' : KUB.spiritStage >= 3 ? 'st3' : KUB.spiritStage === 2 ? 'st2' : '');
  }
  if (shud) {
    shud.className = KUB.spiritStage >= 3 ? 'st3' : '';
    var lbl = shud.querySelector('.kst');
    if (lbl) lbl.textContent = 'HUNGER ' + (KUB.spiritStage === 3 ? 'III' : KUB.spiritStage === 2 ? 'II' : 'I');
    shud.querySelectorAll('.ksp i').forEach(function (el, idx) { el.classList.toggle('on', idx < KUB.spiritStage); });
  }
  if (br) br.classList.toggle('on', !alive);
  if (ib) ib.classList.toggle('off', !alive || !!KUB.ko);
  var sp = $('#kurSprite');
  if (sp && KUB.ko) sp.classList.add('ko');
}
function kurInit() {
  kurCleanup();
  if (!ST.b || ST.foe !== 'mb_cafe') return;
  var stg = $('#stage'); if (!stg) return;
  Object.keys(KUR_ART).forEach(function (k) { var im = new Image(); im.src = KUR_ART[k]; });
  if (ST.b && ST.b.serve) delete ST.b.serve; var _sc = document.getElementById('srvChip'); if (_sc) _sc.remove();
  KUB = { mit: 15, mitMax: 15, spiritStage: 1, pose: 'stand', p2: false, vuln: 0, turns: 0, ko: false };
  var g = $('#game'); if (g) g.classList.add('kur-on');
  var wrap = document.createElement('div');
  wrap.id = 'kurStage';
  wrap.innerHTML =
    '<img id="kurSpirit" src="' + KUR_ART.sp1 + '" alt="">' +
    '<div id="kurBossRing"></div>' +
    '<img id="kurSprite" class="pose-stand" src="' + KUR_ART.stand + '" alt="">' +
    '<div id="kurImmBadge">IMMUNE</div>' +
    '<div id="kurSpiritHud"><span class="kst">HUNGER I</span><span class="ksp"><i class="on"></i><i></i><i></i></span></div>' +
    '<button id="kurBossHit" type="button" aria-label="Target Kurata"></button>' +
    '<button id="kurCart" type="button" aria-label="Serving Tray Guard">' +
      '<img id="kurCartImg" src="' + KUR_ART.cart + '" alt="">' +
      '<div id="kurMitBar"><span class="kmt">GUARD 15/15</span><span class="kmb"><i class="kmf"></i></span></div>' +
    '</button>';
  stg.appendChild(wrap);
  kurSetPose('stand');
  kurSync();
  ev('kurata:init:92:15:stand');
}
function kurFlashSprite() {
  var sp = $('#kurSprite'); if (!sp) return;
  sp.classList.add('hit');
  setTimeout(function () { if (sp) sp.classList.remove('hit'); }, 180);
}
async function kurHitMitigation(card, mv) {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true; ST.sel = null; ST.combo = [];
  if (ST.swapOpen) { ST.swapOpen = false; ST.mark = []; if (me && !me.mulled) me.mulled = true; }
  var dmg = Math.max(1, (card.v | 0) + (me.buff | 0));
  if (me.buff > 0) me.buff = 0;
  var needRefresh = mizSpendPlayerCard(me, mv);
  me.turns = (me.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 1;
  ST.view = null; render(false);
  try { AU.play('whoosh', { gain: 0.65 }); } catch (eW) {}
  await sleep(140);
  if (ST.b !== b) return;
  KUB.mit = Math.max(0, KUB.mit - dmg);
  var ct = $('#kurCart');
  if (ct) { ct.classList.add('hit'); setTimeout(function () { if (ct) ct.classList.remove('hit'); }, 180); }
  try { AU.play('hit', { gain: 0.85, rate: 1.1 }); } catch (eH) {}
  try { sparks(255, 146, '#ffd26a', 16); } catch (eSp) {}
  try { floatAt(ct || sideEl(1).querySelector('.fbody'), '-' + dmg + ' GUARD', 'dmg', -12); } catch (eFl) {}
  stageShake();
  kurSync();
  ev('kurata:mit:hit:' + dmg + ':' + KUB.mit);
  addLog('<b>' + CH[ST.me].name.split(' ')[0] + ':</b> ' + card.n + ' chips Kurata’s Serving Tray Guard by ' + dmg + ' (IMMUNE).');
  if (KUB.mit > 0) {
    /* 1-HP Serving Tray Counterattack */
    await sleep(190);
    if (ST.b !== b) return;
    me.hp = Math.max(1, me.hp - 1);
    ev('kurata:tray:counter:1');
    try { ch1SubbossHeroHurt(); } catch (eP2) {}
    try { AU.play('tap', { gain: 0.85 }); } catch (eC) {}
    try { sparks(195, 520, '#ffcf68', 10); } catch (eS2) {}
    try { floatAt(sideEl(0).querySelector('.fbody'), '-1 TRAY!', 'dmg', -24); } catch (eFlC) {}
    ST.view = null; render(false);
    addLog('<b class="e">Kurata:</b> Serving Tray counter clips Ryo for 1 DMG!');
    await sleep(300);
  } else {
    /* Mitigation shattered -> 2 vulnerable kneeling turns */
    await sleep(220);
    if (ST.b !== b) return;
    try { AU.play('hit', { gain: 0.95, rate: 0.65 }); AU.play('fist', { gain: 0.7, rate: 0.72 }); } catch (eSh) {}
    try { sparks(255, 146, '#ffffff', 22); sparks(195, 146, '#ffaa40', 20); } catch (eSp2) {}
    bigShake();
    hitStopMs(90);
    b.s[1].stun = 1;
    KUB.vuln = 2;
    kurSetPose('kneel');
    kurSync();
    try { floatAt(sideEl(1).querySelector('.fbody'), 'GUARD BROKEN!', 'sbecho', -42); } catch (eFl2) {}
    addLog('<b>Serving Tray Guard broken!</b> Kurata drops to his knees — 2 vulnerable turns to punish!');
    ev('kurata:mit:break');
    await sleep(680);
  }
  if (ST.b !== b) return;
  if (needRefresh) { try { render(true); } catch (eRf) {} }
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  afterTurn();
}
async function kurReformMit() {
  if (!kurIsOn() || ST.b.s[1].hp <= 0) return;
  var b = ST.b;
  KUB.vuln = 0;
  b.s[1].stun = 0;
  KUB.mit = KUB.mitMax;
  kurSetPose('stand');
  try { AU.play('cutin', { gain: 0.65 }); } catch (eC) {}
  try { sparks(255, 146, '#ffd26a', 20); } catch (eSp) {}
  kurSync();
  try { floatAt($('#kurCart') || sideEl(1).querySelector('.fbody'), 'GUARD RESTORED!', 'sbecho', -26); } catch (eFl) {}
  addLog('<b class="e">Kurata:</b> hefts his Serving Tray back up — Guard restored!');
  ev('kurata:mit:reform');
  await sleep(620);
}
async function kurAllYouCanEat() {
  var b = ST.b, foe = b.s[1], me = b.s[0], wrap = $('#kurStage'), g = $('#game');
  ST.busy = true; ST.anim = true;
  ev('kurata:ayce:start');
  addLog('<b class="e">Kurata:</b> Hunger Spirit Stage 3 — ALL-YOU-CAN-EAT!');
  function addSlash(src) {
    if (!wrap) return;
    var im = document.createElement('img');
    im.className = 'kur-slash';
    im.src = src;
    wrap.appendChild(im);
    setTimeout(function () { if (im.parentNode) im.remove(); }, 300);
  }
  function addGouge(dx, dy, rot) {
    if (!wrap) return;
    var dg = document.createElement('div');
    dg.className = 'kur-gouge';
    dg.style.left = (125 + dx) + 'px';
    dg.style.top = (510 + dy) + 'px';
    dg.style.transform = 'rotate(' + rot + 'deg)';
    wrap.appendChild(dg);
    setTimeout(function () { if (dg.parentNode) dg.remove(); }, 1600);
  }
  /* Beat 1: fast L->R slash */
  addSlash(KUR_ART.sl1);
  addGouge(-16, -6, -12);
  try { AU.play('whoosh', { gain: 0.85, rate: 1.05 }); AU.play('hit', { gain: 0.85, rate: 0.9 }); } catch (e1) {}
  try { ch1SubbossHeroHurt(); } catch (eP1) {}
  stageShake();
  try { sparks(180, 515, '#ff8830', 14); } catch (eSp1) {}
  await sleep(220);
  if (ST.b !== b) return;
  /* Beat 2: fast R->L slash */
  addSlash(KUR_ART.sl2);
  addGouge(14, 4, 11);
  try { AU.play('whoosh', { gain: 0.88, rate: 0.95 }); AU.play('hit', { gain: 0.9, rate: 0.82 }); } catch (e2) {}
  try { ch1SubbossHeroHurt(); } catch (eP2) {}
  stageShake();
  try { sparks(210, 520, '#ff5520', 16); } catch (eSp2) {}
  /* ... brief suspense beat before BOOM */
  await sleep(340);
  if (ST.b !== b) return;
  /* Beat 3: BOOM cross-slash + 2-frame inverted impact frame + crimson edge pulse */
  addSlash(KUR_ART.sl3);
  addGouge(0, 12, -3);
  if (g) {
    g.classList.add('kur-invert');
    setTimeout(function () { if (g) g.classList.remove('kur-invert'); }, 40);
    var v = document.createElement('div'); v.className = 'kur-vig'; g.appendChild(v);
    setTimeout(function () { if (v.parentNode) v.remove(); }, 560);
  }
  var raw = KUB.p2 ? 12 : 9;
  var blk = Math.min(me.guard | 0, raw);
  me.guard = Math.max(0, (me.guard | 0) - blk);
  var dmg = Math.max(1, raw - blk);
  me.hp = Math.max(0, me.hp - dmg);
  ev('hit:0:' + dmg);
  ev('kurata:ayce:hit:' + dmg);
  try { ch1SubbossHeroHurt(); } catch (eP3) {}
  try { AU.play(hurtOf(0), { gain: 0.85 }); AU.play('hit', { gain: 0.98, rate: 0.6 }); AU.play('fist', { gain: 0.78, rate: 0.65 }); } catch (e3) {}
  bigShake();
  hitStopMs(85);
  try { sparks(195, 520, '#ffffff', 22); sparks(195, 520, '#ff3a20', 22); } catch (eSp3) {}
  try { floatAt(sideEl(0).querySelector('.fbody'), '-' + dmg, 'dmg', -28); } catch (eFl) {}
  /* Reset Hunger Spirit to Stage 1 WITHOUT touching Mitigation */
  KUB.spiritStage = 1;
  kurSync();
  ST.view = null; render(false);
  addLog('<b class="e">Kurata:</b> All-You-Can-Eat slams Ryo for ' + dmg + (blk ? ' (' + blk + ' blocked)' : '') + '! Hunger Spirit resets (Guard untouched).');
  await sleep(520);
  if (ST.b !== b) return;
  foe.turns = (foe.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 0;
  if (me.hp <= 0) {
    b.over = true; b.winner = 1;
    ST.shown = null; ST.anim = false; ST.busy = false;
    await koPhase();
    return;
  }
  await sleep(180);
  if (ST.b !== b) return;
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  afterTurn();
}
async function kurPhase2() {
  if (!kurIsOn() || KUB.p2) return;
  var b = ST.b, g = $('#game');
  KUB.p2 = true;
  KUB.vuln = 0;
  b.s[1].stun = 0;
  ST.busy = true; ST.anim = true;
  ev('kurata:phase2:start');
  addLog('<b class="e">OVEN BLAST:</b> The kitchen flares crimson — Kurata’s Guard restores!');
  var bn = $('#banner');
  if (bn) { bn.innerHTML = '<em>OVEN BLAST</em>'; bn.className = 'on'; }
  kurSetPose('stand');
  if (g) {
    var ov = document.createElement('div'); ov.className = 'kur-oven'; g.appendChild(ov);
    setTimeout(function () { if (ov.parentNode) ov.remove(); }, 760);
  }
  bigShake();
  try { AU.play('cutin', { gain: 0.78 }); AU.play('rumble', { gain: 0.45 }); } catch (eC) {}
  try { sparks(195, 146, '#ff9830', 28); } catch (eS1) {}
  await sleep(600);
  if (ST.b !== b) return;
  KUB.mit = KUB.mitMax;
  KUB.spiritStage = Math.max(KUB.spiritStage, 2);
  kurSync();
  try { floatAt($('#kurCart') || sideEl(1).querySelector('.fbody'), 'OVEN BLAST!', 'sbecho', -26); } catch (eFl) {}
  await sleep(760);
  if (ST.b !== b) return;
  if (bn) bn.className = '';
  kurSync();
  ev('kurata:phase2:done');
}
root.FFF_KURATA = function () {
  if (!kurIsOn()) return null;
  return {
    hp: ST.b.s[1].hp, max: ST.b.s[1].max,
    ryoHp: ST.b.s[0].hp, ryoMax: ST.b.s[0].max,
    mit: KUB.mit, mitMax: KUB.mitMax,
    spiritStage: KUB.spiritStage, pose: KUB.pose, p2: KUB.p2, vuln: KUB.vuln, turns: KUB.turns, immune: KUB.mit > 0
  };
};
/* KURATA_OVERHAUL_JS_END */
/* BANDO_OVERHAUL_JS_BEGIN */
var BAN = null;
var BAN_ART = {
  sprintCycle: 'assets/ch1-bosses/bando/bando_sprint_cycle.webp',
  sp1: 'assets/ch1-bosses/bando/bando_spirit_p1_sprint_cycle.webp',
  sp2: 'assets/ch1-bosses/bando/bando_spirit_p2_sprint_cycle.webp',
  crouch: 'assets/ch1-bosses/bando/blitz_1_crouch.webp',
  dash: 'assets/ch1-bosses/bando/blitz_2_dash.webp',
  impact: 'assets/ch1-bosses/bando/blitz_3_impact.webp',
  hurdle: 'assets/ch1-bosses/bando/hurdle_intact.webp',
  smashed: 'assets/ch1-bosses/bando/hurdle_smashed.webp',
  grab: 'assets/ch1-bosses/bando/ryo_hurdle_1_grab.webp',
  lift: 'assets/ch1-bosses/bando/ryo_hurdle_2_lift.webp',
  thr: 'assets/ch1-bosses/bando/ryo_hurdle_3_throw.webp',
  aoiGrab: 'assets/ch1-bosses/bando/aoi_hurdle_1_grab.webp',
  aoiLift: 'assets/ch1-bosses/bando/aoi_hurdle_2_lift.webp',
  aoiThr: 'assets/ch1-bosses/bando/aoi_hurdle_3_throw.webp',
  kn: 'world/bando_kn.webp'
};
/* Normalized 720x1280 background-image coordinates for the 3 infield hurdles */
var BAN_HURDLE_IMG = [
  { x: 146, y: 558 },
  { x: 360, y: 282 },
  { x: 574, y: 558 }
];
/* Measured 720x1280 centerline along the upper half-oval terracotta running track */
var BAN_TRACK_CTRL = [
  [12, 820], [28, 680], [44, 520], [64, 372],
  [108, 286], [192, 224], [276, 198], [360, 192],
  [444, 198], [528, 224], [612, 286],
  [656, 372], [676, 520], [692, 680], [708, 820]
];
var BAN_APEX_IMG = { x: 360, y: 192 };
var BAN_SPRINT_BG = ['0% 0%', '14.2857% 0%', '28.5714% 0%', '42.8571% 0%', '57.1429% 0%', '71.4286% 0%', '85.7143% 0%', '100% 0%'];
function banPlayerArt() { var aoi = ST.me === 'aoi'; return { grab: aoi ? BAN_ART.aoiGrab : BAN_ART.grab, lift: aoi ? BAN_ART.aoiLift : BAN_ART.lift, thr: aoi ? BAN_ART.aoiThr : BAN_ART.thr }; }

function banIsOn() { return !!(BAN && ST.b && ST.foe === 'mb_field' && !ST.b._ended); }
function banStopLapLoop() {
  if (BAN && BAN.rafId) {
    cancelAnimationFrame(BAN.rafId);
    BAN.rafId = 0;
  }
}
function banHeroEl() {
  return (ST.me === 'aoi' ? ($('#p2aStand') || $('#p2Stand')) : $('#p2Stand')) || $('#pFig');
}
function banHeroBasePt() {
  var stg = $('#stage'), el = banHeroEl();
  if (!stg || !el) return banRyoStagePt();
  var sr = stg.getBoundingClientRect();
  var prevX = el.style.getPropertyValue('--ban-hx'), prevY = el.style.getPropertyValue('--ban-hy');
  if (prevX || prevY) { el.style.setProperty('--ban-hx', '0px'); el.style.setProperty('--ban-hy', '0px'); }
  var er = el.getBoundingClientRect();
  if (prevX) el.style.setProperty('--ban-hx', prevX); if (prevY) el.style.setProperty('--ban-hy', prevY);
  return { x: (er.left + er.width * 0.5) - sr.left, y: er.bottom - sr.top };
}
function banMoveHeroTo(tx, ty, basePt) {
  var el = banHeroEl(); if (!el) return;
  var bp = basePt || banHeroBasePt();
  el.style.setProperty('--ban-hx', Math.round(tx - bp.x) + 'px');
  el.style.setProperty('--ban-hy', Math.round(ty - bp.y) + 'px');
}
function banReturnHero(instant) {
  [$('#p2Stand'), $('#p2aStand'), $('#pFig')].forEach(function (el) {
    if (!el) return;
    if (instant) el.style.transition = 'none';
    el.style.setProperty('--ban-hx', '0px');
    el.style.setProperty('--ban-hy', '0px');
    if (instant) { void el.offsetWidth; el.style.transition = ''; }
  });
}
function banHeroStrike() {
  try {
    if (ST.me === 'aoi' && root.P2A_STAND && root.P2A_STAND.cardPlay) root.P2A_STAND.cardPlay('strike');
    else if (root.P2_STAND && root.P2_STAND.cardPlay) root.P2_STAND.cardPlay('strike');
  } catch (e) {}
}
function banHeroHurt() {
  try { bossHeroHurt(260); } catch (e) {}
}
function banHeroField() {
  try {
    var pf = document.getElementById('pFig');
    if (ST.me === 'aoi' && root.P2A_STAND && pf) root.P2A_STAND.start('field', pf, 0);
    else if (root.P2_STAND && pf) root.P2_STAND.start('field', pf, 0);
  } catch (e) {}
}
function banCamZoom(x, y, sc, durMs, speedP2) {
  var stg = $('#stage'), sl = $('#banSpeedLines');
  if (!stg) return;
  var w = stg.offsetWidth || 390, h = stg.offsetHeight || 540;
  var cx = Math.max(40, Math.min(w - 40, x)), cy = Math.max(40, Math.min(h - 20, y));
  stg.classList.add('ban-cam');
  stg.style.transition = 'scale ' + (durMs || 260) + 'ms cubic-bezier(.18,.84,.26,1)';
  stg.style.transformOrigin = Math.round(cx) + 'px ' + Math.round(cy) + 'px';
  stg.style.scale = String(sc);
  if (sl) { sl.classList.toggle('p2', !!speedP2); sl.classList.add('on'); }
}
function banCamReset(durMs) {
  var stg = $('#stage'), sl = $('#banSpeedLines');
  if (sl) sl.classList.remove('on', 'p2');
  if (!stg) return;
  if (!durMs) { stg.style.transition = 'none'; stg.style.scale = ''; stg.style.transformOrigin = ''; stg.classList.remove('ban-cam'); return; }
  stg.style.transition = 'scale ' + durMs + 'ms cubic-bezier(.22,.82,.26,1)';
  stg.style.scale = '1';
  setTimeout(function () { if (stg) { stg.style.transition = ''; stg.style.scale = ''; stg.style.transformOrigin = ''; stg.classList.remove('ban-cam'); } }, durMs + 30);
}
function banCleanup() {
  banStopLapLoop();
  banCamReset(0);
  banReturnHero(true);
  var old = $('#banStage'); if (old) old.remove();
  var g = $('#game'); if (g) g.classList.remove('ban-on', 'ban-ryo-hide', 'bando-wide', 'bando-night');
  BAN = null;
}
/* Map 720x1280 track background image coordinates onto #stage local px using exact cover projection */
function banTrackPt(imgX, imgY) {
  var stg = $('#stage'), gm = $('#game');
  if (!stg || !gm) return { x: Math.round(imgX * 0.54), y: Math.round(imgY * 0.54) };
  var sr = stg.getBoundingClientRect(), gr = gm.getBoundingClientRect();
  var sc = Math.max(gr.width / 720, gr.height / 1280);
  var ox = (gr.width - 720 * sc) * 0.5;
  var oy = (gr.height - 1280 * sc) * 0.5;
  var vx = gr.left + ox + imgX * sc;
  var vy = gr.top + oy + imgY * sc;
  return { x: +(vx - sr.left).toFixed(1), y: +(vy - sr.top).toFixed(1) };
}
function banBuildTrackLUT() {
  if (!BAN) return;
  var pts = BAN_TRACK_CTRL.map(function (p) { return banTrackPt(p[0], p[1]); });
  /* Dense piecewise-linear arc-length resampling (120 uniform-speed samples) */
  var cum = [0], total = 0;
  for (var i = 1; i < pts.length; i++) {
    var dx = pts[i].x - pts[i - 1].x, dy = pts[i].y - pts[i - 1].y;
    total += Math.hypot(dx, dy);
    cum.push(total);
  }
  var N = 120, lut = [];
  for (var k = 0; k <= N; k++) {
    var d = (k / N) * total;
    var seg = 0;
    while (seg < cum.length - 2 && cum[seg + 1] < d) seg++;
    var segLen = Math.max(0.001, cum[seg + 1] - cum[seg]);
    var t = (d - cum[seg]) / segLen;
    var x = pts[seg].x + (pts[seg + 1].x - pts[seg].x) * t;
    var y = pts[seg].y + (pts[seg + 1].y - pts[seg].y) * t;
    /* Smooth tangent angle clamped to +-18deg so silhouette stays crisp */
    var ang = Math.atan2(pts[seg + 1].y - pts[seg].y, Math.max(12, pts[seg + 1].x - pts[seg].x)) * (180 / Math.PI);
    if (ang > 18) ang = 18;
    if (ang < -18) ang = -18;
    lut.push({ x: x, y: y, deg: ang });
  }
  BAN.lut = lut;
  BAN.apex = banTrackPt(BAN_APEX_IMG.x, BAN_APEX_IMG.y);
}
function banPlaceRunner(x, y, deg, op) {
  if (!BAN) return;
  BAN.x = x; BAN.y = y;
  var rw = BAN.elWrap || $('#banRunnerWrap');
  var tl = BAN.elTilt || $('#banRunnerTilt');
  if (rw) {
    rw.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    if (op != null) rw.style.opacity = String(op);
  }
  if (tl) tl.style.transform = 'rotate(' + (deg || 0).toFixed(1) + 'deg)';
}
function banSampleLap(u) {
  if (!BAN || !BAN.lut || !BAN.lut.length) return { x: 195, y: 128, deg: 0 };
  var lut = BAN.lut, maxI = lut.length - 1;
  var f = Math.max(0, Math.min(1, u)) * maxI;
  var i0 = Math.floor(f), i1 = Math.min(maxI, i0 + 1), t = f - i0;
  return {
    x: lut[i0].x + (lut[i1].x - lut[i0].x) * t,
    y: lut[i0].y + (lut[i1].y - lut[i0].y) * t,
    deg: lut[i0].deg + (lut[i1].deg - lut[i0].deg) * t
  };
}
function banStartLapLoop() {
  if (!banIsOn() || BAN.rafId) return;
  BAN.lastTs = performance.now();
  function step(now) {
    if (!banIsOn()) { banStopLapLoop(); return; }
    var dt = Math.min(50, Math.max(0, now - BAN.lastTs));
    BAN.lastTs = now;
    if (BAN.pose === 'sprint' && !BAN.ko && !BAN.lapPaused) {
      var visDur = BAN.p2 ? 1450 : 2100;
      var offDur = BAN.p2 ? 1150 : 1800;
      var totalDur = visDur + offDur;
      BAN.lapMs = (BAN.lapMs + dt * (BAN.boostMul || 1)) % totalDur;
      if (BAN.lapMs < visDur) {
        var u = BAN.lapMs / visDur;
        BAN.lapU = u;
        if (BAN.offScreen) {
          BAN.offScreen = false;
          BAN.lapsCompleted = (BAN.lapsCompleted | 0) + 1;
          ev('bando:lap:reenter:' + BAN.lapsCompleted);
        }
        /* Cycle 8-frame forward-leaning sprint strip at 22fps (P1) / 28fps (P2) to match track speed */
        var fps = BAN.p2 ? 28 : 22;
        var fi = Math.floor(now * fps / 1000) & 7;
        if (fi !== BAN.lastFi) {
          BAN.lastFi = fi;
          var bgp = BAN_SPRINT_BG[fi];
          var spEl = BAN.elSprint || $('#banSpriteSprint');
          var stEl = BAN.elSpirit || $('#banSpirit');
          if (spEl) spEl.style.backgroundPosition = bgp;
          if (stEl) stEl.style.backgroundPosition = bgp;
        }
        var pt = banSampleLap(u);
        var bounce = (fi === 1 || fi === 2 || fi === 5 || fi === 6) ? -1.5 : 0;
        var edgeOp = u < 0.06 ? (u / 0.06) : (u > 0.94 ? ((1 - u) / 0.06) : 1);
        banPlaceRunner(pt.x, pt.y + bounce, pt.deg, +edgeOp.toFixed(2));
        if (BAN.p2 && edgeOp > 0.5 && (now - (BAN.lastEmberTs || 0)) >= 75) {
          BAN.lastEmberTs = now;
          var elay = $('#banEmberLayer');
          if (elay && elay.childElementCount < 18) {
            var em = document.createElement('i');
            em.className = 'ban-ember-streak';
            em.style.left = pt.x.toFixed(1) + 'px';
            em.style.top = (pt.y - 2).toFixed(1) + 'px';
            em.style.transform = 'rotate(' + pt.deg.toFixed(1) + 'deg)';
            elay.appendChild(em);
            setTimeout(function () { if (em.parentNode) em.remove(); }, 480);
          }
        }
      } else {
        /* Unseen lower half of the oval track */
        BAN.lapU = -1;
        if (!BAN.offScreen) {
          BAN.offScreen = true;
          banPlaceRunner(BAN.x, BAN.y, 0, 0);
          ev('bando:lap:offscreen');
        }
      }
    }
    BAN.rafId = requestAnimationFrame(step);
  }
  BAN.rafId = requestAnimationFrame(step);
}
function banEnsureVisibleOnArc() {
  if (!BAN) return { x: 195, y: 128 };
  var visDur = BAN.p2 ? 1450 : 2100;
  if (BAN.offScreen || BAN.lapU < 0.18 || BAN.lapU > 0.82) {
    BAN.offScreen = false;
    BAN.lapMs = visDur * 0.44;
    BAN.lapU = 0.44;
    var pt = banSampleLap(0.44);
    banPlaceRunner(pt.x, pt.y, pt.deg, 1);
    return pt;
  }
  return { x: BAN.x, y: BAN.y };
}
function banRyoStagePt() {
  var stg = $('#stage'), p2 = $('#p2Stand') || $('#pFig');
  if (!stg || !p2) return { x: 195, y: 420 };
  var sr = stg.getBoundingClientRect(), pr = p2.getBoundingClientRect();
  return {
    x: Math.round(pr.left - sr.left + pr.width * 0.5),
    y: Math.round(pr.top - sr.top + pr.height * 0.92)
  };
}
function banSetPose(pose) {
  if (!BAN) return;
  BAN.pose = pose;
  var sSpr = BAN.elSprint || $('#banSpriteSprint');
  var sKn = $('#banSpriteKneel'), sImg = $('#banSpriteImg'), sp = $('#banSpirit');
  if (sSpr) sSpr.className = (pose === 'sprint' ? ('on' + (BAN.p2 ? ' p2' : '')) : '') + (BAN.ko ? ' ko' : '');
  if (sKn) sKn.className = (pose === 'kneel' ? 'on' : '') + (BAN.ko ? ' ko' : '');
  if (sImg) {
    var imgSrc = '', cls = '';
    if (pose === 'crouch') { imgSrc = BAN_ART.crouch; cls = 'on pose-crouch'; }
    else if (pose === 'dash') { imgSrc = BAN_ART.dash; cls = 'on pose-dash'; }
    else if (pose === 'impact') { imgSrc = BAN_ART.impact; cls = 'on pose-impact'; }
    if (imgSrc && sImg.getAttribute('src') !== imgSrc) sImg.setAttribute('src', imgSrc);
    sImg.className = cls + (BAN.ko ? ' ko' : '');
  }
  if (sp) {
    var showSp = (pose === 'sprint' || pose === 'dash' || pose === 'impact') && !BAN.ko;
    sp.className = showSp ? (BAN.p2 ? 'p2' : 'p1') : 'off';
  }
  if (pose !== 'sprint') {
    BAN.offScreen = false;
    var rw = BAN.elWrap || $('#banRunnerWrap');
    if (rw) rw.style.opacity = '1';
  }
}
function banPositionHurdles() {
  var stg = $('#stage'); if (!stg) return;
  BAN_HURDLE_IMG.forEach(function (ref, idx) {
    var btn = $('#banHurdle' + idx); if (!btn) return;
    var pt = banTrackPt(ref.x, ref.y);
    btn.style.left = pt.x + 'px';
    btn.style.top = pt.y + 'px';
  });
}
function banSync() {
  if (!banIsOn()) return;
  if (ST.b && ST.b.lane) { delete ST.b.lane; var _lc = document.getElementById('laneChip'); if (_lc) _lc.remove(); }
  if (ST.b && ST.b.elite) ST.b.elite.used = 1;
  var gb = $('#banGuardBar'), gt = $('#banGuardBar .bgt'), gf = $('#banGuardBar .bgf');
  var ib = $('#banImmBadge'), br = $('#banBossRing'), lh = $('#banLapHud');
  var alive = BAN.guard > 0 && !BAN.ko;
  if (gb) {
    gb.className = (BAN.p2 ? 'p2' : '') + (!alive ? ' off' : '');
    if (gt) gt.textContent = 'SPRINT GUARD ' + BAN.guard + '/' + BAN.guardMax;
    if (gf) gf.style.width = Math.max(0, Math.round(BAN.guard / BAN.guardMax * 100)) + '%';
  }
  if (ib) ib.className = (BAN.p2 ? 'p2' : '') + (!alive ? ' off' : '');
  if (br) br.classList.toggle('on', !alive && !BAN.ko);
  if (lh) {
    var maxLap = BAN.p2 ? 2 : 3;
    var nextHot = alive && BAN.lap >= maxLap - 1;
    lh.className = (BAN.p2 ? 'p2' : '') + (nextHot ? ' hot' : '');
    var lt = lh.querySelector('.blt');
    if (lt) lt.textContent = (BAN.p2 ? 'ANCHOR ' : 'LAP ') + Math.min(BAN.lap, maxLap) + '/' + maxLap;
    var pips = lh.querySelector('.blp');
    if (pips) {
      var ph = '';
      for (var i = 0; i < maxLap; i++) ph += '<i' + (i < BAN.lap ? ' class="on"' : '') + '></i>';
      pips.innerHTML = ph;
    }
  }
  var canHurdle = alive && ST.b && ST.b.turn === 0 && !ST.busy && !ST.b.over && !BAN.intro;
  for (var h = 0; h < 3; h++) {
    var btn = $('#banHurdle' + h); if (!btn) continue;
    var smashed = !BAN.hurdles[h];
    var im = btn.querySelector('img');
    var hsrc = smashed ? BAN_ART.smashed : BAN_ART.hurdle;
    if (im && im.getAttribute('src') !== hsrc) im.setAttribute('src', hsrc);
    btn.className = 'ban-hurdle ' + (smashed ? 'smashed' : (canHurdle ? 'ready' : 'locked'));
    btn.disabled = smashed || !canHurdle;
  }
  if (BAN.ko) banSetPose(BAN.pose);
}
function banFlashSprite() {
  ['#banSpriteSprint', '#banSpriteKneel', '#banSpriteImg'].forEach(function (sel) {
    var el = $(sel);
    if (el && el.classList.contains('on')) {
      el.classList.add('hit');
      setTimeout(function () { if (el) el.classList.remove('hit'); }, 180);
    }
  });
}
async function banOpeningSnap(b) {
  if (!banIsOn() || ST.b !== b) return;
  BAN.intro = true; ST.busy = true;
  BAN.lapPaused = true;
  banPlaceRunner(BAN.apex.x, BAN.apex.y, 0, 1);
  banSetPose('kneel');
  banSync();
  ev('bando:intro:kneel');
  await sleep(520);
  if (!banIsOn() || ST.b !== b) return;
  banSetPose('crouch');
  try { AU.play('whoosh', { gain: 0.6, rate: 1.15 }); } catch (e1) {}
  try { sparks(BAN.apex.x, BAN.apex.y - 16, '#c580ff', 14); } catch (e2) {}
  ev('bando:intro:crouch');
  await sleep(460);
  if (!banIsOn() || ST.b !== b) return;
  BAN.intro = false;
  BAN.lapPaused = false;
  BAN.lapMs = (BAN.p2 ? 1450 : 2100) * 0.5;
  banSetPose('sprint');
  banStartLapLoop();
  try { AU.play('cutin', { gain: 0.72 }); } catch (e3) {}
  try { sparks(BAN.apex.x, BAN.apex.y - 18, '#b064ff', 22); } catch (e4) {}
  try { floatAt(BAN.elWrap || sideEl(1).querySelector('.fbody'), 'FULL SPRINT!', 'sbecho', -56); } catch (e5) {}
  if (!ST._p1IntroHold) ST.busy = false;
  banSync();
  ev('bando:intro:sprint');
}
function banInit() {
  banCleanup();
  if (!ST.b || ST.foe !== 'mb_field') return;
  var stg = $('#stage'); if (!stg) return;
  ST.b.s[1].max = 86; ST.b.s[1].hp = 86;
  if (ST.b.lane) delete ST.b.lane;
  var _lc = document.getElementById('laneChip'); if (_lc) _lc.remove();
  if (ST.b.elite) ST.b.elite.used = 1;
  BAN = {
    guard: 18, guardMax: 18, vuln: 0, lap: 0, p2: false, ko: false,
    hurdles: [true, true, true], pose: 'kneel', intro: true, turns: 0,
    lut: [], apex: { x: 195, y: 128 }, x: 195, y: 128,
    rafId: 0, lastTs: 0, lapMs: 0, lapU: 0.5, lapPaused: true,
    offScreen: false, lapsCompleted: 0, lastFi: -1, boostMul: 1, lastEmberTs: 0,
    elWrap: null, elTilt: null, elSprint: null, elSpirit: null
  };
  var g = $('#game'); if (g) g.classList.add('ban-on', 'bando-wide');
  var wrap = document.createElement('div');
  wrap.id = 'banStage';
  wrap.innerHTML =
    '<div id="banNightOverlay"></div><div id="banEmberLayer"></div><div id="banBaton"></div><div id="banSpeedLines"></div>' +
    '<div id="banGuardBar"><div class="bgt">SPRINT GUARD 18/18</div><div class="bgtr"><div class="bgf"></div></div></div>' +
    '<div id="banImmBadge">IMMUNE · FULL SPRINT</div>' +
    '<div id="banLapHud"><span class="blt">LAP 0/3</span><span class="blp"><i></i><i></i><i></i></span></div>' +
    '<div id="banRunnerWrap">' +
      '<div id="banRunnerTilt">' +
        '<div id="banBossRing"></div>' +
        '<div id="banSpirit" class="off"></div>' +
        '<div id="banSpriteSprint"></div>' +
        '<div id="banSpriteKneel"></div>' +
        '<img id="banSpriteImg" src="' + BAN_ART.crouch + '" alt="">' +
      '</div>' +
    '</div>' +
    '<button type="button" id="banHurdle0" class="ban-hurdle locked" aria-label="Throw left hurdle"><img src="' + BAN_ART.hurdle + '" alt=""></button>' +
    '<button type="button" id="banHurdle1" class="ban-hurdle locked" aria-label="Throw center hurdle"><img src="' + BAN_ART.hurdle + '" alt=""></button>' +
    '<button type="button" id="banHurdle2" class="ban-hurdle locked" aria-label="Throw right hurdle"><img src="' + BAN_ART.hurdle + '" alt=""></button>' +
    '<img id="banRyoActor" src="' + BAN_ART.grab + '" alt="">' +
    '<img id="banProjHurdle" src="' + BAN_ART.hurdle + '" alt="">';
  stg.appendChild(wrap);
  BAN.elWrap = $('#banRunnerWrap');
  BAN.elTilt = $('#banRunnerTilt');
  BAN.elSprint = $('#banSpriteSprint');
  BAN.elSpirit = $('#banSpirit');
  [0, 1, 2].forEach(function (idx) {
    var btn = $('#banHurdle' + idx);
    if (btn) btn.addEventListener('click', function () { banThrowHurdle(idx); });
  });
  banBuildTrackLUT();
  banPositionHurdles();
  banPlaceRunner(BAN.apex.x, BAN.apex.y, 0, 1);
  banSetPose('kneel');
  banSync();
  render(false);
  ev('bando:init:86:18:wide');
  var _bRef = ST.b;
  setTimeout(function () { banOpeningSnap(_bRef); }, 80);
}
async function banBreakGuard(b) {
  await sleep(200);
  if (ST.b !== b) return;
  BAN.lapPaused = true;
  BAN.offScreen = false;
  banPlaceRunner(BAN.apex.x, BAN.apex.y, 0, 1);
  try { AU.play('hit', { gain: 0.96, rate: 0.65 }); AU.play('fist', { gain: 0.75, rate: 0.7 }); } catch (eSh) {}
  try { sparks(BAN.apex.x, BAN.apex.y - 16, '#ffffff', 22); sparks(BAN.apex.x, BAN.apex.y - 16, BAN.p2 ? '#ff4b8e' : '#c580ff', 22); } catch (eSp) {}
  bigShake();
  hitStopMs(90);
  b.s[1].stun = 1;
  BAN.vuln = 2;
  banSetPose('kneel');
  banSync();
  try { floatAt(BAN.elWrap || sideEl(1).querySelector('.fbody'), 'GUARD BROKEN!', 'sbecho', -56); } catch (eFl) {}
  addLog('<b>Sprint Guard broken!</b> Bandō trips to a knee — 2 vulnerable turns to punish!');
  ev('bando:guard:break');
  await sleep(620);
}
async function banThrowHurdle(idx) {
  if (!banIsOn() || ST.busy || !ST.b || ST.b.over || ST.b.turn !== 0 || BAN.intro) return;
  if (BAN.guard <= 0 || !BAN.hurdles[idx]) return;
  var b = ST.b, me = b.s[0];
  var btn = $('#banHurdle' + idx), proj = $('#banProjHurdle');
  ST.busy = true; ST.anim = true; ST.sel = null; ST.combo = [];
  if (ST.swapOpen) { ST.swapOpen = false; ST.mark = []; if (me && !me.mulled) me.mulled = true; }
  me.turns = (me.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 1;
  banSync();
  ev('bando:hurdle:start:' + idx);
  var basePt = banHeroBasePt();
  var hPt = banTrackPt(BAN_HURDLE_IMG[idx].x, BAN_HURDLE_IMG[idx].y);
  banMoveHeroTo(hPt.x, hPt.y + 18, basePt);
  try { AU.play('whoosh', { gain: 0.72, rate: 1.15 }); } catch (e1) {}
  await sleep(240);
  if (ST.b !== b) { banReturnHero(true); return; }
  banHeroStrike();
  try { AU.play('pl_atk_' + ST.me, { gain: 0.85 }); } catch (e2) {}
  await sleep(140);
  if (ST.b !== b) { banReturnHero(true); return; }
  if (btn) btn.style.opacity = '0';
  var tgt = banEnsureVisibleOnArc();
  BAN.lapPaused = true;
  try { sparks(hPt.x, hPt.y - 6, ST.me === 'aoi' ? '#7ef0ff' : '#ffd26a', 12); } catch (e2s) {}
  if (proj) {
    proj.style.transition = 'none';
    proj.style.left = hPt.x + 'px';
    proj.style.top = (hPt.y - 12) + 'px';
    proj.style.transform = 'translate(-50%,-50%) rotate(-12deg)';
    proj.classList.add('on');
    void proj.offsetWidth;
    proj.style.transition = '';
    proj.style.left = tgt.x + 'px';
    proj.style.top = (tgt.y - 18) + 'px';
    proj.style.transform = 'translate(-50%,-50%) rotate(28deg) scale(.86)';
  }
  try { AU.play('whoosh', { gain: 0.85, rate: 0.9 }); } catch (e3) {}
  await sleep(260);
  if (ST.b !== b) { banReturnHero(true); return; }
  if (proj) proj.classList.remove('on');
  BAN.hurdles[idx] = false;
  if (btn) btn.style.opacity = '';
  BAN.guard = Math.max(0, BAN.guard - 9);
  banFlashSprite();
  try { AU.play('hit', { gain: 0.92, rate: 0.95 }); AU.play('fist', { gain: 0.7, rate: 0.85 }); } catch (e4) {}
  try { sparks(tgt.x, tgt.y - 18, '#ffd26a', 20); sparks(tgt.x, tgt.y - 18, '#ffffff', 10); } catch (e5) {}
  try { floatAt(BAN.elWrap || sideEl(1).querySelector('.fbody'), '-9 GUARD (HURDLE!)', 'dmg', -48); } catch (e6) {}
  stageShake();
  banSync();
  ev('bando:hurdle:hit:' + idx + ':' + BAN.guard);
  addLog('<b>' + CH[ST.me].name.split(' ')[0] + ':</b> knocks a lane hurdle into Bandō’s path — 9 Sprint Guard DMG, 0 Slipstream Burn!');
  await sleep(200);
  if (ST.b !== b) { banReturnHero(true); return; }
  banReturnHero(false);
  await sleep(220);
  if (ST.b !== b) return;
  if (BAN.guard <= 0) {
    await banBreakGuard(b);
  } else {
    BAN.lapPaused = false;
  }
  if (ST.b !== b) return;
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  banSync();
  render(false);
  afterTurn();
}
async function banHitSprintGuard(card, mv) {
  var b = ST.b, me = b.s[0], rw = BAN.elWrap || $('#banRunnerWrap');
  ST.busy = true; ST.anim = true; ST.sel = null; ST.combo = [];
  if (ST.swapOpen) { ST.swapOpen = false; ST.mark = []; if (me && !me.mulled) me.mulled = true; }
  var dmg = Math.max(1, (card.v | 0) + (me.buff | 0));
  if (mv && mv.u2) dmg += 2;
  var needRefresh = mizSpendPlayerCard(me, mv);
  me.turns = (me.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 1;
  if (needRefresh && me.sp < 10) me.sp = Math.min(me.spMax, me.sp + 10);
  banEnsureVisibleOnArc();
  var basePt = banHeroBasePt();
  var midPt = banTrackPt(360, 495);
  BAN.lapPaused = true;
  banMoveHeroTo(midPt.x, midPt.y, basePt);
  try { AU.play('whoosh', { gain: 0.72, rate: 1.15 }); } catch (e0) {}
  await sleep(230);
  if (ST.b !== b) { banReturnHero(true); return; }
  if (rw) rw.classList.add('dashing');
  banPlaceRunner(midPt.x + 8, midPt.y - 34, 0, 1);
  banHeroStrike();
  try { AU.play('pl_atk_' + ST.me, { gain: 0.8 }); } catch (e1a) {}
  await sleep(140);
  if (ST.b !== b) { banReturnHero(true); return; }
  BAN.guard = Math.max(0, BAN.guard - dmg);
  banFlashSprite();
  try { AU.play('block', { gain: 0.9, rate: 1.05 }); } catch (e1b) {}
  try { sparks(midPt.x + 6, midPt.y - 42, BAN.p2 ? '#ff68a2' : '#c580ff', 14); } catch (e2) {}
  try { floatAt(BAN.elWrap || sideEl(1).querySelector('.fbody'), 'IMMUNE · -' + dmg + ' GUARD', 'sbecho', -50); } catch (e3) {}
  stageShake();
  banSync();
  addLog('<b>' + CH[ST.me].name.split(' ')[0] + ':</b> strikes Bandō mid-field — 0 HP (IMMUNE), -' + dmg + ' Sprint Guard.');
  ev('bando:guard:hit:' + dmg + ':' + BAN.guard);
  await sleep(260);
  if (ST.b !== b) { banReturnHero(true); return; }
  if (BAN.guard <= 0) {
    if (rw) rw.classList.remove('dashing');
    banPlaceRunner(BAN.apex.x, BAN.apex.y, 0, 1);
    banReturnHero(false);
    await sleep(220);
    if (ST.b !== b) return;
    await banBreakGuard(b);
  } else {
    ev('bando:counter:midfield');
    banSetPose('dash');
    banPlaceRunner(Math.max(46, midPt.x - 42), midPt.y - 24, 6, 1);
    try { AU.play('whoosh', { gain: 0.85, rate: 1.15 }); } catch (e4) {}
    await sleep(170);
    if (ST.b !== b) { banReturnHero(true); return; }
    banSetPose('impact');
    banPlaceRunner(Math.max(40, midPt.x - 14), midPt.y - 10, 0, 1);
    var rawBurn = BAN.p2 ? 8 : 6;
    var blk = Math.min(me.guard | 0, rawBurn);
    me.guard = Math.max(0, (me.guard | 0) - blk);
    var burnDmg = Math.max(0, rawBurn - blk);
    me.hp = Math.max(0, me.hp - burnDmg);
    ev('hit:0:' + burnDmg);
    ev('bando:burn:' + rawBurn + ':' + burnDmg);
    banHeroHurt();
    banMoveHeroTo(midPt.x, midPt.y + 16, basePt);
    try { AU.play(hurtOf(0), { gain: 0.85 }); AU.play('hit', { gain: 0.92, rate: 0.8 }); } catch (e4b) {}
    try { sparks(midPt.x, midPt.y - 18, BAN.p2 ? '#ff4b8e' : '#b868ff', 20); sparks(midPt.x, midPt.y - 18, '#ffffff', 10); } catch (e5) {}
    try { floatAt(banHeroEl() || sideEl(0).querySelector('.fbody'), '-' + burnDmg + ' SLIPSTREAM', 'dmg', -24); } catch (e6) {}
    stageShake();
    ST.view = null; render(false);
    addLog('<b class="e">Slipstream Counter!</b> Bandō shoulder-tackles ' + CH[ST.me].name.split(' ')[0] + ' mid-field for ' + burnDmg + ' DMG' + (blk ? ' (' + blk + ' blocked)' : '') + '!');
    await sleep(380);
    if (ST.b !== b) { banReturnHero(true); return; }
    if (rw) rw.classList.remove('dashing');
    banPlaceRunner(BAN.apex.x, BAN.apex.y, 0, 1);
    banSetPose('sprint');
    BAN.lapPaused = false;
    banReturnHero(false);
    await sleep(240);
    if (ST.b !== b) return;
    banHeroField();
  }
  if (ST.b !== b) return;
  if (me.hp <= 0) {
    b.over = true; b.win = 1;
    ST.anim = false; ST.busy = false;
    render(false);
    afterTurn();
    return;
  }
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  banSync();
  render(false);
  afterTurn();
}
async function banRegularTackle(onImp) {
  var b = ST.b, rw = BAN.elWrap || $('#banRunnerWrap');
  var wasPaused = BAN.lapPaused, prevPose = BAN.pose;
  BAN.lapPaused = true; BAN.offScreen = false;
  var ryoPt = banRyoStagePt();
  var startPt = { x: BAN.x, y: BAN.y };
  if (rw) rw.classList.add('dashing');
  banSetPose('dash');
  banPlaceRunner((startPt.x + ryoPt.x) * 0.5, (startPt.y + ryoPt.y) * 0.52, 6, 1);
  try { AU.play('whoosh', { gain: 0.85, rate: 1.1 }); } catch (e1) {}
  await sleep(200);
  if (ST.b !== b) return;
  banSetPose('impact');
  banPlaceRunner(Math.max(40, ryoPt.x - 22), ryoPt.y - 8, 0, 1);
  banHeroHurt();
  try { AU.play('hit', { gain: 0.9, rate: 0.82 }); } catch (e2) {}
  try { sparks(ryoPt.x, ryoPt.y - 22, BAN.p2 ? '#ff4b8e' : '#b868ff', 16); } catch (e3) {}
  stageShake();
  if (typeof onImp === 'function') onImp();
  ev('bando:regular:tackle');
  await sleep(320);
  if (ST.b !== b) return;
  if (rw) rw.classList.remove('dashing');
  banPlaceRunner(BAN.apex.x, BAN.apex.y, 0, 1);
  banSetPose(BAN.guard > 0 ? 'sprint' : prevPose);
  BAN.lapPaused = BAN.guard > 0 ? false : wasPaused;
}
async function banReformSprint() {
  if (!banIsOn() || ST.b.s[1].hp <= 0) return;
  var b = ST.b;
  BAN.vuln = 0;
  b.s[1].stun = 0;
  BAN.guard = BAN.guardMax;
  BAN.lapPaused = true;
  banPlaceRunner(BAN.apex.x, BAN.apex.y, 0, 1);
  banSetPose('crouch');
  try { AU.play('whoosh', { gain: 0.65, rate: 1.15 }); } catch (e1) {}
  await sleep(260);
  if (ST.b !== b) return;
  BAN.lapPaused = false;
  BAN.lapMs = (BAN.p2 ? 1450 : 2100) * 0.5;
  banSetPose('sprint');
  banStartLapLoop();
  try { AU.play('cutin', { gain: 0.68 }); } catch (eC) {}
  try { sparks(BAN.apex.x, BAN.apex.y - 18, BAN.p2 ? '#ff4b8e' : '#c580ff', 22); } catch (eSp) {}
  banSync();
  try { floatAt(BAN.elWrap || sideEl(1).querySelector('.fbody'), 'SPRINT RESTORED!', 'sbecho', -56); } catch (eFl) {}
  addLog('<b class="e">Bandō:</b> snaps back into Full Sprint — Sprint Guard restored!');
  ev('bando:guard:reform');
  await sleep(560);
}
async function banPhase2() {
  if (!banIsOn() || BAN.p2) return;
  var b = ST.b, g = $('#game');
  BAN.p2 = true;
  BAN.vuln = 0;
  BAN.lap = 0;
  b.s[1].stun = 0;
  ST.busy = true; ST.anim = true;
  BAN.lapPaused = true;
  BAN.offScreen = false;
  banPlaceRunner(BAN.apex.x, BAN.apex.y, 0, 1);
  ev('bando:phase2:start');
  addLog('<b class="e">NIGHT-MEET ANCHOR LEG:</b> Crimson-violet speed surges! Bandō snaps into overdrive Sprint!');
  var bn = $('#banner');
  if (g) g.classList.add('bando-night');
  if (bn) { bn.innerHTML = '<em>NIGHT-MEET ANCHOR LEG</em>'; bn.className = 'on'; }
  banCamZoom(BAN.apex.x, BAN.apex.y - 16, 1.80, 300, true);
  banSetPose('crouch');
  if (g) {
    var fl = document.createElement('div'); fl.className = 'ban-blitz-flash'; g.appendChild(fl);
    setTimeout(function () { if (fl.parentNode) fl.remove(); }, 500);
  }
  bigShake();
  try { AU.play('cutin', { gain: 0.82 }); AU.play('rumble', { gain: 0.45 }); } catch (eC) {}
  try { sparks(BAN.apex.x, BAN.apex.y - 18, '#ff4b8e', 28); } catch (eS1) {}
  await sleep(480);
  if (ST.b !== b) return;
  BAN.guard = BAN.guardMax;
  BAN.lapPaused = false;
  BAN.lapMs = 1450 * 0.5;
  banSetPose('sprint');
  banStartLapLoop();
  banSync();
  try { floatAt(BAN.elWrap || sideEl(1).querySelector('.fbody'), 'ANCHOR LEG!', 'sbecho', -56); } catch (eFl) {}
  await sleep(460);
  if (ST.b !== b) { banCamReset(0); return; }
  banCamReset(380);
  await sleep(360);
  if (ST.b !== b) return;
  if (bn) bn.className = '';
  banSync();
  ev('bando:phase2:done');
}
async function banAnchorBlitz() {
  var b = ST.b, foe = b.s[1], me = b.s[0], g = $('#game'), stg = $('#banStage');
  ST.busy = true; ST.anim = true;
  var ryoPt = banHeroBasePt();
  var isP2 = !!BAN.p2;
  ev('bando:blitz:start:' + (isP2 ? 'p2_relay' : 'p1_stampede'));
  function microFlash(ms) {
    if (!stg) return;
    var mf = document.createElement('div');
    mf.className = 'ban-micro-flash';
    stg.appendChild(mf);
    setTimeout(function () { if (mf.parentNode) mf.remove(); }, ms || 45);
  }
  function applyRelayHit(rawDmg, popLabel, colHex, heavy) {
    var blk = Math.min(me.guard | 0, rawDmg);
    me.guard = Math.max(0, (me.guard | 0) - blk);
    var dmg = Math.max(0, rawDmg - blk);
    me.hp = Math.max(0, me.hp - dmg);
    ev('hit:0:' + dmg);
    ev('bando:blitz:hit:' + rawDmg + ':' + dmg);
    banHeroHurt();
    try { AU.play(hurtOf(0), { gain: heavy ? 0.92 : 0.74 }); AU.play('hit', { gain: heavy ? 1.0 : 0.85, rate: heavy ? 0.6 : 0.95 }); } catch (eS) {}
    try { sparks(ryoPt.x, ryoPt.y - 26, '#ffffff', heavy ? 24 : 10); sparks(ryoPt.x, ryoPt.y - 26, colHex, heavy ? 28 : 14); } catch (eSp) {}
    try { floatAt(banHeroEl() || sideEl(0).querySelector('.fbody'), '-' + dmg + ' ' + popLabel, 'dmg', heavy ? -34 : -20); } catch (eF) {}
    if (heavy) bigShake(); else stageShake();
    ST.view = null; render(false);
    return dmg;
  }
  function spawnPhantom(uPos, p2Mode, fi) {
    var el = document.createElement('div');
    el.className = 'ban-phantom-sp ' + (p2Mode ? 'p2' : 'p1');
    el.style.backgroundPosition = BAN_SPRINT_BG[(fi | 0) & 7];
    var pt = banSampleLap(uPos);
    el.style.transform = 'translate3d(' + pt.x.toFixed(1) + 'px,' + pt.y.toFixed(1) + 'px,0)';
    if (stg) stg.appendChild(el);
    return { el: el, pt: pt };
  }
  if (!isP2) {
    addLog('<b class="e">Bandō:</b> PHANTOM LANE STAMPEDE!');
    BAN.lapPaused = false;
    BAN.boostMul = 1.75;
    banSetPose('sprint');
    banStartLapLoop();
    banCamZoom(BAN.apex.x, BAN.apex.y - 14, 1.65, 280, false);
    try { AU.play('cutin', { gain: 0.78 }); } catch (e1) {}
    try { sparks(BAN.apex.x, BAN.apex.y - 14, '#c580ff', 22); } catch (eS1) {}
    try { floatAt(BAN.elWrap || sideEl(1).querySelector('.fbody'), 'PHANTOM STAMPEDE!', 'sbecho', -56); } catch (eF1) {}
    await sleep(420);
    if (ST.b !== b) { BAN.boostMul = 1; banCamReset(0); return; }
    banCamZoom(ryoPt.x, ryoPt.y - 34, 1.75, 210, false);
    var lanes = [0.24, 0.50, 0.76];
    var totalDmg = 0;
    for (var i = 0; i < lanes.length; i++) {
      var ph = spawnPhantom(lanes[i], false, i * 2);
      try { AU.play('whoosh', { gain: 0.78, rate: 1.05 + i * 0.1 }); } catch (eW) {}
      try { sparks(ph.pt.x, ph.pt.y - 14, '#b868ff', 10); } catch (eSp0) {}
      void ph.el.offsetWidth;
      var ox = (i - 1) * 14;
      ph.el.style.transform = 'translate3d(' + (ryoPt.x + ox).toFixed(1) + 'px,' + (ryoPt.y - 10).toFixed(1) + 'px,0)';
      await sleep(210);
      if (ST.b !== b) { if (ph.el.parentNode) ph.el.remove(); BAN.boostMul = 1; banCamReset(0); return; }
      microFlash(45);
      await sleep(45);
      if (ST.b !== b) { if (ph.el.parentNode) ph.el.remove(); BAN.boostMul = 1; banCamReset(0); return; }
      totalDmg += applyRelayHit(6, 'PHANTOM!', '#b868ff', i === 2);
      ph.el.style.opacity = '0';
      (function (node) { setTimeout(function () { if (node.parentNode) node.remove(); }, 200); })(ph.el);
      await sleep(115);
      if (ST.b !== b) { BAN.boostMul = 1; banCamReset(0); return; }
    }
    BAN.boostMul = 1;
    banCamReset(320);
    await sleep(260);
    banHeroField();
    addLog('<b class="e">Phantom Lane Stampede:</b> 3 violet spirits blitz ' + CH[ST.me].name.split(' ')[0] + ' for ' + totalDmg + ' DMG!');
  } else {
    addLog('<b class="e">Bandō:</b> GHOST 4×100m RELAY STAMPEDE!');
    BAN.lapPaused = false;
    BAN.boostMul = 1.9;
    banSetPose('sprint');
    banStartLapLoop();
    banCamZoom(BAN.apex.x, BAN.apex.y - 14, 1.70, 260, true);
    try { AU.play('cutin', { gain: 0.85 }); } catch (e1) {}
    try { floatAt(BAN.elWrap || sideEl(1).querySelector('.fbody'), 'GHOST 4×100m RELAY!', 'sbecho', -56); } catch (eF1) {}
    var baton = $('#banBaton');
    var relayLanes = [0.24, 0.50, 0.76];
    var runners = relayLanes.map(function (u, idx) { return spawnPhantom(u, true, idx * 2 + 1); });
    if (baton) {
      var p0 = runners[0].pt;
      baton.style.transition = 'none';
      baton.style.transform = 'translate3d(' + p0.x.toFixed(1) + 'px,' + (p0.y - 22).toFixed(1) + 'px,0) rotate(-14deg)';
      baton.classList.add('on');
      void baton.offsetWidth;
      baton.style.transition = '';
    }
    for (var bi = 0; bi < runners.length; bi++) {
      var rp = runners[bi].pt;
      if (baton) baton.style.transform = 'translate3d(' + rp.x.toFixed(1) + 'px,' + (rp.y - 22).toFixed(1) + 'px,0) rotate(' + (bi * 12 - 12) + 'deg)';
      try { sparks(rp.x, rp.y - 18, '#ff4888', 12); } catch (eSb) {}
      try { AU.play('whoosh', { gain: 0.7, rate: 1.2 + bi * 0.12 }); } catch (eWb) {}
      await sleep(165);
      if (ST.b !== b) { if (baton) baton.classList.remove('on'); runners.forEach(function (r) { if (r.el.parentNode) r.el.remove(); }); BAN.boostMul = 1; banCamReset(0); return; }
    }
    banCamZoom(ryoPt.x, ryoPt.y - 34, 1.85, 200, true);
    var totalP2 = 0;
    for (var ri = 0; ri < runners.length; ri++) {
      var rph = runners[ri];
      var rox = (ri - 1) * 16;
      rph.el.style.transform = 'translate3d(' + (ryoPt.x + rox).toFixed(1) + 'px,' + (ryoPt.y - 10).toFixed(1) + 'px,0)';
      try { AU.play('whoosh', { gain: 0.8, rate: 1.15 + ri * 0.1 }); } catch (eWr) {}
      await sleep(180);
      if (ST.b !== b) { if (baton) baton.classList.remove('on'); runners.forEach(function (r) { if (r.el.parentNode) r.el.remove(); }); BAN.boostMul = 1; banCamReset(0); return; }
      totalP2 += applyRelayHit(4, 'RELAY!', '#ff4888', false);
      rph.el.style.opacity = '0';
      (function (node) { setTimeout(function () { if (node.parentNode) node.remove(); }, 180); })(rph.el);
      await sleep(95);
    }
    var anchor = spawnPhantom(0.50, true, 6);
    if (baton) baton.style.transform = 'translate3d(' + anchor.pt.x.toFixed(1) + 'px,' + (anchor.pt.y - 22).toFixed(1) + 'px,0) rotate(10deg)';
    try { AU.play('whoosh', { gain: 0.95, rate: 0.85 }); } catch (eWa) {}
    void anchor.el.offsetWidth;
    anchor.el.style.transform = 'translate3d(' + ryoPt.x.toFixed(1) + 'px,' + (ryoPt.y - 10).toFixed(1) + 'px,0)';
    if (baton) baton.style.transform = 'translate3d(' + ryoPt.x.toFixed(1) + 'px,' + (ryoPt.y - 26).toFixed(1) + 'px,0) rotate(22deg)';
    await sleep(210);
    if (ST.b !== b) { if (baton) baton.classList.remove('on'); if (anchor.el.parentNode) anchor.el.remove(); BAN.boostMul = 1; banCamReset(0); return; }
    if (g) {
      var hs = document.createElement('div');
      hs.className = 'ban-hitstop-flash';
      g.appendChild(hs);
      setTimeout(function () { if (hs.parentNode) hs.remove(); }, 140);
    }
    BAN.lapPaused = true;
    await sleep(100);
    if (ST.b !== b) { if (baton) baton.classList.remove('on'); if (anchor.el.parentNode) anchor.el.remove(); BAN.boostMul = 1; banCamReset(0); return; }
    BAN.lapPaused = false;
    if (stg) {
      var sh = document.createElement('div');
      sh.className = 'ban-anchor-shock';
      sh.style.left = ryoPt.x + 'px';
      sh.style.top = (ryoPt.y - 20) + 'px';
      stg.appendChild(sh);
      setTimeout(function () { if (sh.parentNode) sh.remove(); }, 520);
    }
    totalP2 += applyRelayHit(10, 'ANCHOR!', '#ff3870', true);
    setTimeout(function () { try { bigShake(); } catch (eSh2) {} }, 90);
    if (baton) baton.classList.remove('on');
    anchor.el.style.opacity = '0';
    setTimeout(function () { if (anchor.el.parentNode) anchor.el.remove(); }, 220);
    BAN.boostMul = 1;
    await sleep(360);
    banCamReset(360);
    await sleep(280);
    banHeroField();
    addLog('<b class="e">Ghost 4×100m Relay Stampede:</b> 3 relay spirits + overdrive Anchor Slam deal ' + totalP2 + ' DMG!');
  }
  if (ST.b !== b) return;
  /* RL-24: Stampede replaces Bando's normal attack, so it must end his turn too. */
  BAN.lap = 0;
  if (me.hp <= 0) {
    b.over = true; b.winner = 1;
    ST.shown = null; ST.anim = false; ST.busy = false;
    banSync(); render(false);
    await koPhase();
    return;
  }
  foe.turns = (foe.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 0;
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  banEnsureVisibleOnArc();
  banSync();
  render(false);
  afterTurn();
}

/* GOUKI_OVERHAUL_JS_BEGIN */
var GKB = null;
var GK_ART = {
  stand: 'world/bf_gouki_fig.webp',
  hurt: 'world/bf_gouki_fig_hurt.webp',
  kneel: 'assets/ch1-bosses/gouki/gouki_kn_pose.webp',
  shieldL: 'assets/ch1-bosses/gouki/gouki_arm_shield_l.webp',
  shieldR: 'assets/ch1-bosses/gouki/gouki_arm_shield_r.webp',
  anchorL: 'assets/ch1-bosses/gouki/gouki_arm_anchor_l.webp',
  anchorR: 'assets/ch1-bosses/gouki/gouki_arm_anchor_r.webp',
  fist: 'assets/ch1-bosses/gouki/gouki_arm_fist.webp',
  clapL: 'assets/ch1-bosses/gouki/gouki_arm_clap_l.webp',
  clapR: 'assets/ch1-bosses/gouki/gouki_arm_clap_r.webp',
  grasp: 'assets/ch1-bosses/gouki/gouki_arm_grasp.webp',
  colossal: 'assets/ch1-bosses/gouki/gouki_colossal_fist.webp'
};

function gkIsOn() {
  if (!GKB || !ST.b || ST.foe !== 'gouki' || ST.b._ended) return false;
  if (ST.story && ST.story.ctx && ST.story.ctx.gkFin) return false;
  return true;
}
function gkHasArms() {
  return !!(GKB && GKB.phase < 3 && (GKB.armL > 0 || GKB.armR > 0));
}
function gkCleanup() {
  ['#gkStage', '#gkSpeedLines'].forEach(function (s) {
    var el = document.querySelector(s);
    if (el) el.remove();
  });
  var stg = $('#stage');
  if (stg) { stg.style.scale = ''; stg.style.transformOrigin = ''; stg.style.transition = ''; stg.classList.remove('gk-cam'); }
  var g = $('#game');
  if (g) g.classList.remove('gk-on', 'gk-p1', 'gk-p2', 'gk-p3');
  GKB = null;
}
function gkHeroEl() {
  return (ST.me === 'aoi' ? ($('#p2aStand') || $('#p2Stand')) : $('#p2Stand')) || $('#pFig');
}
function gkRyoStagePt() {
  var stg = $('#stage'), el = gkHeroEl();
  if (!stg) return { x: 195, y: 390 };
  var sr = stg.getBoundingClientRect();
  if (el) {
    var er = el.getBoundingClientRect();
    if (er.width > 0 && er.height > 0) {
      return { x: (er.left + er.width * 0.5) - sr.left, y: (er.top + er.height * 0.56) - sr.top };
    }
  }
  return { x: (stg.offsetWidth || 390) * 0.5, y: (stg.offsetHeight || 520) * 0.78 };
}
function gkBossStagePt() {
  var stg = $('#stage'), bw = $('#gkBossWrap');
  if (stg && bw) {
    var sr = stg.getBoundingClientRect(), br = bw.getBoundingClientRect();
    return { x: br.left - sr.left, y: br.top - sr.top - 28 };
  }
  return { x: (stg && stg.offsetWidth ? stg.offsetWidth : 390) * 0.5, y: 138 };
}
function gkHeroHurt() {
  try { bossHeroHurt(280); } catch (e) {}
}
function gkHeroStrike() {
  try {
    if (ST.me === 'aoi' && root.P2A_STAND && root.P2A_STAND.cardPlay) root.P2A_STAND.cardPlay('strike');
    else if (root.P2_STAND && root.P2_STAND.cardPlay) root.P2_STAND.cardPlay('strike');
  } catch (e) {}
}
function gkCamZoom(x, y, sc, durMs, p2Style) {
  var stg = $('#stage'), sl = $('#gkSpeedLines');
  if (!stg) return;
  var w = stg.offsetWidth || 390, h = stg.offsetHeight || 520;
  var cx = Math.max(40, Math.min(w - 40, x)), cy = Math.max(40, Math.min(h - 20, y));
  stg.classList.add('gk-cam');
  stg.style.transition = 'scale ' + (durMs || 240) + 'ms cubic-bezier(.18,.84,.26,1)';
  stg.style.transformOrigin = Math.round(cx) + 'px ' + Math.round(cy) + 'px';
  stg.style.scale = String(sc);
  if (sl) { sl.classList.toggle('p2', !!p2Style); sl.classList.add('on'); }
}
function gkCamReset(durMs) {
  var stg = $('#stage'), sl = $('#gkSpeedLines');
  if (sl) sl.classList.remove('on', 'p2');
  if (!stg) return;
  if (!durMs) { stg.style.transition = 'none'; stg.style.scale = ''; stg.style.transformOrigin = ''; stg.classList.remove('gk-cam'); return; }
  stg.style.transition = 'scale ' + durMs + 'ms cubic-bezier(.22,.82,.26,1)';
  stg.style.scale = '1';
  setTimeout(function () { if (stg) { stg.style.transition = ''; stg.style.scale = ''; stg.style.transformOrigin = ''; stg.classList.remove('gk-cam'); } }, durMs + 30);
}
function gkShockAt(x, y) {
  var fx = $('#gkFxLayer'); if (!fx) return;
  var el = document.createElement('div');
  el.className = 'gk-shock';
  el.style.left = Math.round(x) + 'px';
  el.style.top = Math.round(y) + 'px';
  fx.appendChild(el);
  setTimeout(function () { if (el.parentNode) el.remove(); }, 460);
}
function gkHitstopFlash() {
  var fx = $('#gkFxLayer'); if (!fx) return;
  var el = document.createElement('div');
  el.className = 'gk-hitstop-flash';
  fx.appendChild(el);
  setTimeout(function () { if (el.parentNode) el.remove(); }, 250);
}
function gkSetPose(pose) {
  if (!GKB) return;
  GKB.pose = pose;
  var img = $('#gkBossImg'); if (!img) return;
  img.classList.remove('kneel', 'hurt', 'ko');
  if (pose === 'kneel') { img.src = GK_ART.kneel; img.classList.add('kneel'); }
  else if (pose === 'hurt') { img.src = GK_ART.hurt; img.classList.add('hurt'); }
  else if (pose === 'ko') { img.src = GK_ART.kneel; img.classList.add('kneel', 'ko'); }
  else { img.src = GK_ART.stand; }
}
function gkFlashSprite() {
  var img = $('#gkBossImg'); if (!img || !GKB) return;
  var prev = GKB.pose;
  if (prev === 'stand') gkSetPose('hurt');
  img.classList.add('hit');
  setTimeout(function () {
    if (!img) return;
    img.classList.remove('hit');
    if (GKB && GKB.pose === 'hurt' && !GKB.ko) gkSetPose(GKB.vuln > 0 ? 'kneel' : 'stand');
  }, 190);
}
function gkAutoTarget() {
  if (!GKB) return;
  if (GKB.phase >= 3 || (!GKB.armL && !GKB.armR)) { GKB.target = 'boss'; return; }
  if (GKB.target === 'armL' && GKB.armL <= 0) GKB.target = GKB.armR > 0 ? 'armR' : 'boss';
  if (GKB.target === 'armR' && GKB.armR <= 0) GKB.target = GKB.armL > 0 ? 'armL' : 'boss';
  if (GKB.target !== 'armL' && GKB.target !== 'armR' && GKB.target !== 'boss') {
    GKB.target = GKB.armL > 0 ? 'armL' : (GKB.armR > 0 ? 'armR' : 'boss');
  }
}
function gkSync() {
  if (!gkIsOn()) return;
  gkAutoTarget();
  var g = $('#game'), b = ST.b, foe = b.s[1];
  if (g) {
    g.classList.add('gk-on');
    g.classList.toggle('gk-p1', GKB.phase === 1);
    g.classList.toggle('gk-p2', GKB.phase === 2);
    g.classList.toggle('gk-p3', GKB.phase === 3);
  }
  var barHp = GKB.phase === 1 ? Math.max(0, foe.hp - 160) : (GKB.phase === 2 ? Math.max(0, foe.hp - 85) : Math.max(0, foe.hp));
  var barMax = GKB.phase === 1 ? 60 : (GKB.phase === 2 ? 75 : 85);
  var specMax = GKB.phase === 3 ? 3 : 4;
  var specIn = Math.max(1, specMax - GKB.specCd);
  var pill = $('#gkPhasePill');
  if (pill) {
    var phName = GKB.phase === 1 ? 'BAR 1/3 · GUARD' : (GKB.phase === 2 ? 'BAR 2/3 · TEN-ARM' : 'BAR 3/3 · OVERDRIVE');
    var cdTxt = gkHasArms() ? (' · SPECIAL IN ' + specIn) : (GKB.vuln > 0 ? (' · VULNERABLE ' + GKB.vuln + 'T') : (' · CRUSH IN ' + specIn));
    pill.textContent = phName + ' (' + barHp + '/' + barMax + ')' + cdTxt;
  }
  var bar = $('#gkBarrierAura');
  if (bar) {
    bar.classList.toggle('on', gkHasArms());
    bar.classList.toggle('p2', GKB.phase === 2);
  }
  var ring = $('#gkBossRing');
  if (ring) ring.classList.toggle('on', !gkHasArms() && !GKB.ko);
  var aL = $('#gkArmL'), aR = $('#gkArmR');
  var isP2 = GKB.phase === 2;
  if (aL) {
    aL.classList.toggle('dead', GKB.phase >= 3 || GKB.armL <= 0);
    aL.classList.toggle('targeted', GKB.target === 'armL' && GKB.armL > 0);
    var imL = aL.querySelector('img');
    if (imL) imL.src = isP2 ? GK_ART.anchorL : GK_ART.shieldL;
    var flL = aL.querySelector('.gk-arm-hp-fill'), txL = aL.querySelector('.gk-arm-hp-txt');
    if (flL) flL.style.width = Math.max(0, Math.min(100, (GKB.armL / GKB.armMax) * 100)) + '%';
    if (txL) txL.textContent = GKB.armL + '/' + GKB.armMax;
  }
  if (aR) {
    aR.classList.toggle('dead', GKB.phase >= 3 || GKB.armR <= 0);
    aR.classList.toggle('targeted', GKB.target === 'armR' && GKB.armR > 0);
    var imR = aR.querySelector('img');
    if (imR) imR.src = isP2 ? GK_ART.anchorR : GK_ART.shieldR;
    var flR = aR.querySelector('.gk-arm-hp-fill'), txR = aR.querySelector('.gk-arm-hp-txt');
    if (flR) flR.style.width = Math.max(0, Math.min(100, (GKB.armR / GKB.armMax) * 100)) + '%';
    if (txR) txR.textContent = GKB.armR + '/' + GKB.armMax;
  }
  var tL = $('#gkTetherL'), tLc = $('#gkTetherLc'), tR = $('#gkTetherR'), tRc = $('#gkTetherRc');
  var showL = GKB.phase < 3 && GKB.armL > 0;
  var showR = GKB.phase < 3 && GKB.armR > 0;
  if (tL) tL.style.opacity = showL ? '1' : '0';
  if (tLc) tLc.style.opacity = showL ? '1' : '0';
  if (tR) tR.style.opacity = showR ? '1' : '0';
  if (tRc) tRc.style.opacity = showR ? '1' : '0';
  if (GKB.ko) gkSetPose('ko');
}

function gkInit() {
  gkCleanup();
  if (!ST.b || ST.foe !== 'gouki') return;
  if (ST.story && ST.story.ctx && ST.story.ctx.gkFin) return;
  var b = ST.b, stg = $('#stage'), g = $('#game');
  if (!stg || !g) return;
  var isLoop = !!(ST.story && ST.story.ctx && ST.story.ctx.gkLoop);
  if (isLoop) {
    b.s[1].max = 85; b.s[1].hp = 85;
  } else {
    b.s[1].max = 220; b.s[1].hp = 220;
  }
  GKB = {
    phase: isLoop ? 3 : 1,
    isLoop: isLoop,
    armL: isLoop ? 0 : 12,
    armR: isLoop ? 0 : 12,
    armMax: 12,
    target: isLoop ? 'boss' : 'armL',
    vuln: 0,
    specCd: 0,
    turns: 0,
    pose: 'stand',
    ko: false
  };
  var sw = stg.offsetWidth || 390;
  var cx = Math.round(sw * 0.5);
  var armLX = Math.round(sw * 0.27), armRX = Math.round(sw * 0.73), armY = 228;
  var haloAngles = [-68, -48, -28, -10, 10, 28, 48, 68];
  var haloHtml = haloAngles.map(function (ang, idx) {
    var rad = (ang * Math.PI) / 180;
    var rx = Math.round(Math.sin(rad) * 56);
    var ry = Math.round(-Math.cos(rad) * 32) - 8;
    var dur = (2.1 + (idx % 4) * 0.28).toFixed(2) + 's';
    return '<div class="gk-halo-arm" style="left:' + rx + 'px;top:' + ry + 'px;--a0:' + (ang - 5) + 'deg;--a1:' + (ang + 5) + 'deg;--dur:' + dur + '"><img src="' + GK_ART.grasp + '" alt=""></div>';
  }).join('');

  var stageDiv = document.createElement('div');
  stageDiv.id = 'gkStage';
  stageDiv.innerHTML =
    '<div id="gkHaze"></div>' +
    '<div id="gkFissureGlow"></div>' +
    '<div id="gkTenArmHalo">' + haloHtml + '</div>' +
    '<svg id="gkTetherSvg" viewBox="0 0 ' + sw + ' 520" preserveAspectRatio="none">' +
      '<defs><linearGradient id="gkTetherGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ff4fa8"/><stop offset="50%" stop-color="#e37bff"/><stop offset="100%" stop-color="#ff4fa8"/></linearGradient></defs>' +
      '<path id="gkTetherL" class="gk-tether-line" d="M ' + armLX + ' ' + (armY - 24) + ' Q ' + Math.round((armLX + cx) * 0.5) + ' 116 ' + cx + ' 134"/>' +
      '<path id="gkTetherLc" class="gk-tether-core" d="M ' + armLX + ' ' + (armY - 24) + ' Q ' + Math.round((armLX + cx) * 0.5) + ' 116 ' + cx + ' 134"/>' +
      '<path id="gkTetherR" class="gk-tether-line" d="M ' + armRX + ' ' + (armY - 24) + ' Q ' + Math.round((armRX + cx) * 0.5) + ' 116 ' + cx + ' 134"/>' +
      '<path id="gkTetherRc" class="gk-tether-core" d="M ' + armRX + ' ' + (armY - 24) + ' Q ' + Math.round((armRX + cx) * 0.5) + ' 116 ' + cx + ' 134"/>' +
    '</svg>' +
    '<div id="gkPhasePill"></div>' +
    '<div id="gkBossWrap">' +
      '<div id="gkBossShadow"></div>' +
      '<div id="gkBossRing"></div>' +
      '<div id="gkBarrierAura"></div>' +
      '<img id="gkBossImg" src="' + GK_ART.stand + '" alt="Gōki Daimon">' +
      '<button id="gkBossHitbox" type="button" aria-label="Target Gōki"></button>' +
    '</div>' +
    '<div id="gkArmL" class="gk-arm" style="left:' + armLX + 'px;top:' + armY + 'px">' +
      '<div class="gk-arm-inner"><img src="' + GK_ART.shieldL + '" alt="Left Construct Arm"></div>' +
      '<div class="gk-arm-ring"></div>' +
      '<div class="gk-arm-hp"><div class="gk-arm-hp-bar"><div class="gk-arm-hp-fill"></div></div><div class="gk-arm-hp-txt">12/12</div></div>' +
    '</div>' +
    '<div id="gkArmR" class="gk-arm" style="left:' + armRX + 'px;top:' + armY + 'px">' +
      '<div class="gk-arm-inner"><img src="' + GK_ART.shieldR + '" alt="Right Construct Arm"></div>' +
      '<div class="gk-arm-ring"></div>' +
      '<div class="gk-arm-hp"><div class="gk-arm-hp-bar"><div class="gk-arm-hp-fill"></div></div><div class="gk-arm-hp-txt">12/12</div></div>' +
    '</div>' +
    '<div id="gkFxLayer"></div>';
  stg.appendChild(stageDiv);

  var sl = document.createElement('div');
  sl.id = 'gkSpeedLines';
  g.appendChild(sl);

  var armLEl = $('#gkArmL'), armREl = $('#gkArmR'), bossHit = $('#gkBossHitbox');
  if (armLEl) armLEl.addEventListener('click', function () {
    if (!gkIsOn() || GKB.armL <= 0) return;
    GKB.target = 'armL'; try { AU.play('tap', { gain: 0.5 }); } catch (e) {} gkSync();
  });
  if (armREl) armREl.addEventListener('click', function () {
    if (!gkIsOn() || GKB.armR <= 0) return;
    GKB.target = 'armR'; try { AU.play('tap', { gain: 0.5 }); } catch (e) {} gkSync();
  });
  if (bossHit) bossHit.addEventListener('click', function () {
    if (!gkIsOn()) return;
    GKB.target = 'boss'; try { AU.play('tap', { gain: 0.5 }); } catch (e) {}
    if (gkHasArms()) {
      var bar = $('#gkBarrierAura');
      if (bar) { bar.classList.remove('ping'); void bar.offsetWidth; bar.classList.add('ping'); }
      try { floatAt($('#gkBossWrap'), 'IMMUNE!', 'sbecho', -64); } catch (e) {}
    }
    gkSync();
  });

  g.classList.add('gk-on');
  gkSync();
  ev('gouki:init:' + (isLoop ? 'loop_p3:85' : 'p1:220'));
}

function gkSpendPlayerCard(me, mv) {
  var needRefresh = false;
  if (mv && mv.sig) {
    me.spirit = 0;
  } else if (mv && Array.isArray(mv.combo) && mv.combo.length) {
    mv.combo.forEach(function (uid) {
      var idx = me.hand.findIndex(function (c) { return c.u === uid; });
      if (idx >= 0) {
        var used = me.hand.splice(idx, 1)[0];
        me.deck.push(used);
        var sg = (RU.spiritGain && RU.spiritGain[used.r || 'common']) || 5;
        me.spirit = Math.min(RU.spiritMax, (me.spirit | 0) + sg);
      }
    });
  } else if (mv) {
    var idx2 = me.hand.findIndex(function (c) { return c.u === mv.u; });
    if (idx2 >= 0) {
      var used2 = me.hand.splice(idx2, 1)[0];
      me.deck.push(used2);
      var sg2 = (RU.spiritGain && RU.spiritGain[used2.r || 'common']) || 5;
      me.spirit = Math.min(RU.spiritMax, (me.spirit | 0) + sg2);
    }
  }
  if (!(mv && mv.sig) && me.hand.length === 0) {
    for (var si2 = me.deck.length - 1; si2 > 0; si2--) { var sj = Math.floor(Math.random() * (si2 + 1)); var t2 = me.deck[si2]; me.deck[si2] = me.deck[sj]; me.deck[sj] = t2; }
    me.hand = me.deck.splice(0, RU.hand);
    me.hands = (me.hands | 0) + 1;
    me.spirit = Math.min(RU.spiritMax, (me.spirit | 0) + (RU.refreshSpirit || 10));
    needRefresh = true;
  }
  return needRefresh;
}

function gkCalcMoveDmg(me, card, mv) {
  var total = 0;
  if (mv && Array.isArray(mv.combo) && mv.combo.length) {
    mv.combo.forEach(function (uid) {
      var c = me.hand.find(function (x) { return x.u === uid; });
      if (c && (c.t === 'atk' || c.t === 'sig')) total += Math.max(1, (c.v | 0) * Math.max(1, c.hits | 0));
    });
  }
  if (total <= 0 && card) total = Math.max(1, (card.v | 0) * Math.max(1, card.hits | 0));
  return Math.max(1, total + (me.buff | 0));
}

async function gkHitImmune(card, mv) {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true; ST.sel = null; ST.combo = [];
  if (ST.swapOpen) { ST.swapOpen = false; ST.mark = []; if (me && !me.mulled) me.mulled = true; }
  var needRefresh = gkSpendPlayerCard(me, mv);
  me.turns = (me.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 1;
  ST.view = null; render(false);
  gkHeroStrike();
  try { AU.play('tap', { gain: 0.85 }); } catch (e) {}
  await sleep(160);
  if (ST.b !== b) return;
  var bar = $('#gkBarrierAura');
  if (bar) { bar.classList.remove('ping'); void bar.offsetWidth; bar.classList.add('ping'); }
  var bp = gkBossStagePt();
  try { sparks(bp.x, bp.y, '#e37bff', 14); } catch (e) {}
  try { floatAt($('#gkBossWrap'), 'IMMUNE!', 'sbecho', -64); } catch (e) {}
  addLog('<b>Gōki’s Manifested Guard holds!</b> Shatter both Construct Arms first!');
  ev('gouki:immune:block');
  GKB.target = GKB.armL > 0 ? 'armL' : 'armR';
  gkSync();
  await sleep(420);
  if (ST.b !== b) return;
  if (needRefresh) { try { render(true); } catch (eRf) {} }
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  afterTurn();
}

async function gkHitArm(which, card, mv) {
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true; ST.sel = null; ST.combo = [];
  if (ST.swapOpen) { ST.swapOpen = false; ST.mark = []; if (me && !me.mulled) me.mulled = true; }
  var dmg = gkCalcMoveDmg(me, card, mv);
  if (me.buff > 0) me.buff = 0;
  var needRefresh = gkSpendPlayerCard(me, mv);
  me.turns = (me.turns | 0) + 1; b.n = (b.n | 0) + 1; b.turn = 1;
  ST.view = null; render(false);
  gkHeroStrike();
  try { AU.play('whoosh', { gain: 0.7 }); } catch (eW) {}
  await sleep(150);
  if (ST.b !== b) return;
  var isL = which === 'armL';
  var armEl = isL ? $('#gkArmL') : $('#gkArmR');
  if (isL) GKB.armL = Math.max(0, GKB.armL - dmg);
  else GKB.armR = Math.max(0, GKB.armR - dmg);
  if (armEl) { armEl.classList.add('hit'); setTimeout(function () { if (armEl) armEl.classList.remove('hit'); }, 180); }
  var stg = $('#stage'), ax = isL ? (stg.offsetWidth || 390) * 0.25 : (stg.offsetWidth || 390) * 0.75, ay = 152;
  try { AU.play('hit', { gain: 0.88 }); } catch (eH) {}
  try { sparks(ax, ay, GKB.phase === 2 ? '#ff4d94' : '#e07aff', 18); } catch (eSp) {}
  try { floatAt(armEl || $('#gkBossWrap'), '-' + dmg, 'dmg', -14); } catch (eFl) {}
  stageShake();
  var rem = isL ? GKB.armL : GKB.armR;
  var armName = (isL ? 'Left ' : 'Right ') + (GKB.phase === 2 ? 'Anchor Arm' : 'Shield-Arm');
  addLog('<b>' + CH[ST.me].name.split(' ')[0] + ':</b> ' + (card ? card.n : 'Strike') + ' cracks the ' + armName + ' for ' + dmg + ' DMG!');
  ev('gouki:arm:hit:' + which + ':' + dmg + ':' + rem);
  if (rem <= 0) {
    try { AU.play('fist', { gain: 0.75, rate: 0.72 }); } catch (eF) {}
    try { sparks(ax, ay, '#ffffff', 22); sparks(ax, ay, '#ff4fa8', 18); } catch (eSp2) {}
    try { floatAt(armEl || $('#gkBossWrap'), 'SHATTERED!', 'sbecho', -28); } catch (eFl2) {}
    addLog('<b>' + armName + ' shattered!</b>');
    ev('gouki:arm:break:' + which);
  }
  gkSync();
  if (GKB.armL <= 0 && GKB.armR <= 0) {
    await sleep(240);
    if (ST.b !== b) return;
    await gkBreakArms();
  } else {
    await sleep(320);
  }
  if (ST.b !== b) return;
  if (needRefresh) { try { render(true); } catch (eRf) {} }
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  afterTurn();
}

async function gkBreakArms() {
  var b = ST.b, bp = gkBossStagePt();
  GKB.specCd = 0;
  GKB.vuln = 2;
  GKB.target = 'boss';
  b.s[1].stun = 1;
  gkSetPose('kneel');
  gkShockAt(bp.x, bp.y);
  gkHitstopFlash();
  bigShake();
  hitStopMs(90);
  try { AU.play('hit', { gain: 0.96, rate: 0.62 }); AU.play('cutin', { gain: 0.7 }); } catch (e) {}
  try { sparks(bp.x, bp.y, '#ffffff', 26); sparks(bp.x, bp.y, '#d870ff', 22); } catch (eSp) {}
  try { floatAt($('#gkBossWrap'), 'GUARD BROKEN — 2 TURNS!', 'sbecho', -68); } catch (eFl) {}
  addLog('<b>Barrier shattered!</b> Gōki drops to one knee — vulnerable for 2 turns!');
  ev('gouki:guard:break:p' + GKB.phase);
  gkSync();
  await sleep(480);
}

async function gkReformArms() {
  if (!gkIsOn() || ST.b.s[1].hp <= 0 || GKB.phase >= 3) return;
  var b = ST.b, bp = gkBossStagePt();
  GKB.vuln = 0;
  GKB.specCd = 0;
  b.s[1].stun = 0;
  GKB.armMax = GKB.phase === 2 ? 14 : 12;
  GKB.armL = GKB.armMax;
  GKB.armR = GKB.armMax;
  GKB.target = 'armL';
  gkSetPose('stand');
  gkShockAt(bp.x, bp.y);
  try { AU.play('cutin', { gain: 0.72 }); } catch (e) {}
  try { sparks(bp.x, bp.y, GKB.phase === 2 ? '#ff4d94' : '#c870ff', 24); } catch (eSp) {}
  try { floatAt($('#gkBossWrap'), GKB.phase === 2 ? 'ANCHOR ARMS REFORMED!' : 'SHIELD-ARMS REFORMED!', 'sbecho', -68); } catch (eFl) {}
  addLog('<b class="e">Gōki:</b> rises — Manifested Construct Arms reform!');
  ev('gouki:guard:reform:p' + GKB.phase);
  gkSync();
  await sleep(460);
}

function gkGrantSecondWind() {
  var b = ST.b; if (!b || !GKB || GKB.isLoop) return;
  var me = b.s[0];
  var oldHp = me.hp, oldSp = me.spirit;
  me.hp = Math.min(me.max, me.hp + 12);
  me.spirit = Math.min(RU.spiritMax, (me.spirit | 0) + 10);
  var dh = me.hp - oldHp, ds = me.spirit - oldSp;
  var fx = $('#gkFxLayer');
  if (fx) {
    var sw = document.createElement('div'); sw.className = 'gk-sw-flash'; fx.appendChild(sw);
    setTimeout(function () { if (sw.parentNode) sw.remove(); }, 760);
  }
  try { AU.play('pl_heal', { gain: 0.85 }); } catch (e) {}
  var rp = gkRyoStagePt();
  try { sparks(rp.x, rp.y - 16, '#7affdf', 20); } catch (eSp) {}
  try { floatAt(gkHeroEl() || sideEl(0).querySelector('.fbody'), 'SECOND WIND +' + dh + ' HP · +' + ds + ' SP', 'sbecho', -56); } catch (eFl) {}
  addLog('<b>Second Wind!</b> Ryo &amp; Aoi recover +' + dh + ' HP and +' + ds + ' Spirit!');
  ev('gouki:secondwind:' + dh + ':' + ds);
}

async function gkPhase2() {
  if (!gkIsOn() || GKB.phase >= 2) return;
  var b = ST.b, bp = gkBossStagePt();
  b.s[1].hp = 160;
  b.over = false; b.winner = null;
  GKB.phase = 2;
  GKB.vuln = 0;
  GKB.specCd = 0;
  b.s[1].stun = 0;
  GKB.armMax = 14;
  GKB.armL = 14;
  GKB.armR = 14;
  GKB.target = 'armL';
  ST.busy = true; ST.anim = true;
  ev('gouki:phase2:start');
  gkSetPose('stand');
  var bn = $('#banner');
  if (bn) { bn.innerHTML = '<em>THE TEN-ARM GRASP</em>'; bn.className = 'on'; }
  gkCamZoom(bp.x, bp.y + 8, 1.58, 320, false);
  gkShockAt(bp.x, bp.y);
  bigShake();
  try { AU.play('cutin', { gain: 0.88 }); AU.play('rumble', { gain: 0.5 }); } catch (e) {}
  try { sparks(bp.x, bp.y, '#ff4fa8', 32); } catch (eSp) {}
  gkSync();
  try { syncBossPhaseMusic(); } catch (eM) {}
  await sleep(950);
  if (ST.b !== b) { gkCamReset(0); return; }
  gkCamReset(320);
  await sleep(340);
  if (ST.b !== b) return;
  gkGrantSecondWind();
  ST.view = null; render(false);
  addLog('<b class="e">THE TEN-ARM GRASP:</b> Spectral arms erupt from the gym fissure! Two heavier Anchor Arms lock his barrier!');
  await sleep(700);
  if (bn) bn.className = '';
  ev('gouki:phase2:done');
}

async function gkPhase3() {
  if (!gkIsOn() || GKB.phase >= 3) return;
  var b = ST.b, bp = gkBossStagePt();
  b.s[1].hp = 85;
  b.over = false; b.winner = null;
  GKB.phase = 3;
  GKB.vuln = 0;
  GKB.specCd = 0;
  b.s[1].stun = 0;
  GKB.armL = 0;
  GKB.armR = 0;
  GKB.target = 'boss';
  ST.busy = true; ST.anim = true;
  ev('gouki:phase3:start');
  gkSetPose('stand');
  var bn = $('#banner');
  if (bn) { bn.innerHTML = '<em>SOVEREIGN OVERDRIVE</em>'; bn.className = 'on'; }
  gkCamZoom(bp.x, bp.y + 8, 1.66, 320, true);
  gkHitstopFlash();
  gkShockAt(bp.x, bp.y);
  bigShake();
  hitStopMs(100);
  try { AU.play('cutin', { gain: 0.92 }); AU.play('rumble', { gain: 0.6 }); AU.play('hit', { gain: 0.85, rate: 0.58 }); } catch (e) {}
  try { sparks(bp.x, bp.y, '#ff3366', 36); sparks(bp.x, bp.y, '#ffffff', 22); } catch (eSp) {}
  gkSync();
  try { syncBossPhaseMusic(); } catch (eM) {}
  await sleep(980);
  if (ST.b !== b) { gkCamReset(0); return; }
  gkCamReset(320);
  await sleep(340);
  if (ST.b !== b) return;
  gkGrantSecondWind();
  ST.view = null; render(false);
  addLog('<b class="e">SOVEREIGN OVERDRIVE:</b> His barrier blows out for good! The fissure burns red-hot — finish Gōki head-on!');
  await sleep(700);
  if (bn) bn.className = '';
  ev('gouki:phase3:done');
}

function gkApplyHeroDmg(rawDmg, sparkCol, heavy) {
  var b = ST.b, me = b.s[0];
  if (me.dodge > 0) {
    me.dodge--;
    try { floatAt(gkHeroEl() || sideEl(0).querySelector('.fbody'), 'DODGE!', 'sbecho', -48); } catch (e) {}
    return { dmg: 0, blk: rawDmg, dodged: true };
  }
  var blk = Math.min(me.guard | 0, rawDmg);
  me.guard = Math.max(0, (me.guard | 0) - blk);
  var dmg = Math.max(0, rawDmg - blk);
  me.hp = Math.max(0, me.hp - dmg);
  gkHeroHurt();
  var rp = gkRyoStagePt();
  try { AU.play('hit', { gain: heavy ? 0.96 : 0.82, rate: heavy ? 0.72 : 0.92 }); } catch (e) {}
  try { sparks(rp.x, rp.y - 10, sparkCol || '#ff4fa8', heavy ? 22 : 14); } catch (eSp) {}
  if (heavy) bigShake(); else stageShake();
  try { floatAt(gkHeroEl() || sideEl(0).querySelector('.fbody'), dmg > 0 ? ('-' + dmg) : 'BLOCKED', dmg > 0 ? 'dmg' : 'sbecho', -44); } catch (eFl) {}
  ST.view = null; render(false);
  return { dmg: dmg, blk: blk, dodged: false };
}

function gkSpawnProj(src, x, y, w, h, rot) {
  var fx = $('#gkFxLayer'); if (!fx) return null;
  var el = document.createElement('div');
  el.className = 'gk-proj';
  el.style.width = w + 'px';
  el.style.height = h + 'px';
  el.style.marginLeft = Math.round(-w * 0.5) + 'px';
  el.style.marginTop = Math.round(-h * 0.5) + 'px';
  el.style.transform = 'translate3d(' + Math.round(x) + 'px,' + Math.round(y) + 'px,0) rotate(' + (rot || 0) + 'deg) scale(.82)';
  el.style.opacity = '0';
  el.innerHTML = '<img src="' + src + '" alt="">';
  fx.appendChild(el);
  return el;
}

async function gkAtkKnuckleSlam() {
  var b = ST.b, rp = gkRyoStagePt(), stg = $('#stage');
  var oneArm = (GKB.armL > 0 ? 1 : 0) + (GKB.armR > 0 ? 1 : 0) <= 1;
  var raw = oneArm ? 2 : 3;
  var fromL = GKB.armL > 0;
  var sx = fromL ? (stg.offsetWidth || 390) * 0.27 : (stg.offsetWidth || 390) * 0.73, sy = 202;
  var el = gkSpawnProj(GK_ART.fist, sx, sy, 62, 62, fromL ? -14 : 14);
  if (el) {
    void el.offsetWidth;
    el.style.transition = 'transform .2s ease-out, opacity .14s ease';
    el.style.opacity = '1';
    el.style.transform = 'translate3d(' + Math.round(sx) + 'px,' + Math.round(sy - 26) + 'px,0) rotate(' + (fromL ? -22 : 22) + 'deg) scale(1.06)';
  }
  try { AU.play('whoosh', { gain: 0.72, rate: 1.05 }); } catch (e) {}
  await sleep(220);
  if (ST.b !== b) { if (el && el.parentNode) el.remove(); return; }
  if (el) {
    el.style.transition = 'transform .18s cubic-bezier(.16,.88,.24,1)';
    el.style.transform = 'translate3d(' + Math.round(rp.x) + 'px,' + Math.round(rp.y - 6) + 'px,0) rotate(0deg) scale(1.12)';
  }
  await sleep(180);
  if (ST.b !== b) { if (el && el.parentNode) el.remove(); return; }
  var res = gkApplyHeroDmg(raw, '#d870ff', false);
  gkShockAt(rp.x, rp.y - 6);
  addLog('<b class="e">Gōki:</b> Construct Knuckle Slam hits for ' + res.dmg + ' DMG' + (res.blk ? ' (' + res.blk + ' blocked)' : '') + '!');
  ev('gouki:atk:knuckle_slam:' + raw + ':' + res.dmg);
  await sleep(220);
  if (el) { el.style.opacity = '0'; setTimeout(function () { if (el.parentNode) el.remove(); }, 180); }
}

async function gkAtkIronClap() {
  var b = ST.b, rp = gkRyoStagePt();
  gkCamZoom(rp.x, rp.y - 18, 1.56, 260, false);
  try { AU.play('cutin', { gain: 0.78 }); } catch (e) {}
  try { floatAt($('#gkBossWrap'), 'IRON CLAP!', 'sbecho', -66); } catch (eFl) {}
  var cL = gkSpawnProj(GK_ART.clapL, rp.x - 120, rp.y - 12, 96, 110, -16);
  var cR = gkSpawnProj(GK_ART.clapR, rp.x + 120, rp.y - 12, 96, 110, 16);
  if (cL && cR) {
    void cL.offsetWidth;
    cL.style.transition = 'transform .26s ease-out, opacity .18s ease';
    cR.style.transition = 'transform .26s ease-out, opacity .18s ease';
    cL.style.opacity = '1'; cR.style.opacity = '1';
    cL.style.transform = 'translate3d(' + Math.round(rp.x - 92) + 'px,' + Math.round(rp.y - 14) + 'px,0) rotate(-10deg) scale(1.06)';
    cR.style.transform = 'translate3d(' + Math.round(rp.x + 92) + 'px,' + Math.round(rp.y - 14) + 'px,0) rotate(10deg) scale(1.06)';
  }
  await sleep(340);
  if (ST.b !== b) { if (cL) cL.remove(); if (cR) cR.remove(); gkCamReset(0); return; }
  try { AU.play('whoosh', { gain: 0.85, rate: 0.85 }); } catch (e) {}
  if (cL && cR) {
    cL.style.transition = 'transform .14s cubic-bezier(.14,.92,.22,1)';
    cR.style.transition = 'transform .14s cubic-bezier(.14,.92,.22,1)';
    cL.style.transform = 'translate3d(' + Math.round(rp.x - 18) + 'px,' + Math.round(rp.y - 10) + 'px,0) rotate(6deg) scale(1.12)';
    cR.style.transform = 'translate3d(' + Math.round(rp.x + 18) + 'px,' + Math.round(rp.y - 10) + 'px,0) rotate(-6deg) scale(1.12)';
  }
  await sleep(145);
  if (ST.b !== b) { if (cL) cL.remove(); if (cR) cR.remove(); gkCamReset(0); return; }
  gkHitstopFlash();
  gkShockAt(rp.x, rp.y - 10);
  hitStopMs(75);
  var res = gkApplyHeroDmg(6, '#ff66d9', true);
  addLog('<b class="e">Gōki:</b> <b>IRON CLAP!</b> Giant construct palms crush for ' + res.dmg + ' DMG' + (res.blk ? ' (' + res.blk + ' blocked)' : '') + '!');
  ev('gouki:atk:iron_clap:6:' + res.dmg);
  if (root.__GOUKI_DBG && root.__GOUKI_DBG._onImpact) root.__GOUKI_DBG._onImpact('clap');
  await sleep(460);
  if (cL) { cL.style.opacity = '0'; setTimeout(function () { if (cL.parentNode) cL.remove(); }, 180); }
  if (cR) { cR.style.opacity = '0'; setTimeout(function () { if (cR.parentNode) cR.remove(); }, 180); }
  gkCamReset(280);
  await sleep(290);
}

async function gkAtkSpectralSnare() {
  var b = ST.b, rp = gkRyoStagePt();
  var oneArm = (GKB.armL > 0 ? 1 : 0) + (GKB.armR > 0 ? 1 : 0) <= 1;
  var hits = oneArm ? [1, 2] : [2, 2];
  var g1 = gkSpawnProj(GK_ART.grasp, rp.x - 28, rp.y + 52, 54, 72, -14);
  var g2 = gkSpawnProj(GK_ART.grasp, rp.x + 28, rp.y + 52, 54, 72, 14);
  try { AU.play('whoosh', { gain: 0.75, rate: 0.96 }); } catch (e) {}
  if (g1 && g2) {
    void g1.offsetWidth;
    g1.style.transition = 'transform .2s cubic-bezier(.16,.88,.24,1), opacity .14s ease';
    g2.style.transition = 'transform .2s cubic-bezier(.16,.88,.24,1), opacity .14s ease';
    g1.style.opacity = '1'; g2.style.opacity = '1';
    g1.style.transform = 'translate3d(' + Math.round(rp.x - 16) + 'px,' + Math.round(rp.y - 6) + 'px,0) rotate(-6deg) scale(1.04)';
    g2.style.transform = 'translate3d(' + Math.round(rp.x + 16) + 'px,' + Math.round(rp.y - 6) + 'px,0) rotate(6deg) scale(1.04)';
  }
  await sleep(210);
  if (ST.b !== b) { if (g1) g1.remove(); if (g2) g2.remove(); return; }
  var r1 = gkApplyHeroDmg(hits[0], '#ff4d94', false);
  await sleep(190);
  if (ST.b !== b) { if (g1) g1.remove(); if (g2) g2.remove(); return; }
  if (g1 && g2) {
    g1.style.transform = 'translate3d(' + Math.round(rp.x - 10) + 'px,' + Math.round(rp.y + 10) + 'px,0) rotate(8deg) scale(1.1)';
    g2.style.transform = 'translate3d(' + Math.round(rp.x + 10) + 'px,' + Math.round(rp.y + 10) + 'px,0) rotate(-8deg) scale(1.1)';
  }
  var r2 = gkApplyHeroDmg(hits[1], '#ff4d94', false);
  gkShockAt(rp.x, rp.y);
  var tot = r1.dmg + r2.dmg;
  addLog('<b class="e">Gōki:</b> Spectral Snare erupts from the fissure for ' + tot + ' DMG (' + hits.join('+') + ')!');
  ev('gouki:atk:spectral_snare:' + (hits[0] + hits[1]) + ':' + tot);
  await sleep(220);
  if (g1) { g1.style.opacity = '0'; setTimeout(function () { if (g1.parentNode) g1.remove(); }, 180); }
  if (g2) { g2.style.opacity = '0'; setTimeout(function () { if (g2.parentNode) g2.remove(); }, 180); }
}

async function gkAtkTenArmCrush() {
  var b = ST.b, rp = gkRyoStagePt();
  gkCamZoom(rp.x, rp.y - 16, 1.62, 260, true);
  try { AU.play('cutin', { gain: 0.84 }); } catch (e) {}
  try { floatAt($('#gkBossWrap'), 'TEN-ARM CRUSH!', 'sbecho', -66); } catch (eFl) {}
  var ring = [];
  var offsets = [[-64, 18, -32], [-42, -16, -20], [-18, -32, -8], [18, -32, 8], [42, -16, 20], [64, 18, 32]];
  offsets.forEach(function (o) {
    var el = gkSpawnProj(GK_ART.grasp, rp.x + o[0], rp.y + 62, 52, 68, o[2]);
    if (el) {
      ring.push({ el: el, ox: o[0], oy: o[1], rot: o[2] });
      void el.offsetWidth;
      el.style.transition = 'transform .24s cubic-bezier(.16,.88,.24,1), opacity .16s ease';
      el.style.opacity = '0.95';
      el.style.transform = 'translate3d(' + Math.round(rp.x + o[0]) + 'px,' + Math.round(rp.y + o[1]) + 'px,0) rotate(' + o[2] + 'deg) scale(1.04)';
    }
  });
  await sleep(300);
  if (ST.b !== b) { ring.forEach(function (r) { r.el.remove(); }); gkCamReset(0); return; }
  var hits = [2, 2, 4], tot = 0;
  for (var i = 0; i < hits.length; i++) {
    var isLast = i === 2;
    ring.forEach(function (r) {
      r.el.style.transition = 'transform .14s cubic-bezier(.14,.92,.22,1)';
      var k = isLast ? 0.22 : (0.58 - i * 0.14);
      r.el.style.transform = 'translate3d(' + Math.round(rp.x + r.ox * k) + 'px,' + Math.round(rp.y + r.oy * k) + 'px,0) rotate(' + (r.rot * 0.4) + 'deg) scale(' + (isLast ? 1.15 : 1.04) + ')';
    });
    if (isLast) { gkHitstopFlash(); gkShockAt(rp.x, rp.y - 6); hitStopMs(80); if (root.__GOUKI_DBG && root.__GOUKI_DBG._onImpact) root.__GOUKI_DBG._onImpact('tenarm'); }
    var res = gkApplyHeroDmg(hits[i], isLast ? '#ff3377' : '#ff66c4', isLast);
    tot += res.dmg;
    await sleep(isLast ? 340 : 185);
    if (ST.b !== b) { ring.forEach(function (r) { r.el.remove(); }); gkCamReset(0); return; }
  }
  addLog('<b class="e">Gōki:</b> <b>TEN-ARM CRUSH!</b> Spectral arms slam center court for ' + tot + ' DMG (2+2+4)!');
  ev('gouki:atk:ten_arm_crush:8:' + tot);
  ring.forEach(function (r) { r.el.style.opacity = '0'; setTimeout(function () { if (r.el.parentNode) r.el.remove(); }, 200); });
  gkCamReset(280);
  await sleep(290);
}

async function gkAtkPhantomBarrage() {
  var b = ST.b, rp = gkRyoStagePt(), bp = gkBossStagePt();
  var hits = [1, 2, 2], tot = 0;
  var starts = [[-44, -14], [44, -14], [-32, 6], [32, 6]];
  for (var i = 0; i < 3; i++) {
    var s = starts[i];
    var el = gkSpawnProj(GK_ART.fist, bp.x + s[0], bp.y + s[1], 56, 56, s[0] < 0 ? -12 : 12);
    try { AU.play('whoosh', { gain: 0.72, rate: 1.05 + i * 0.1 }); } catch (e) {}
    if (el) {
      void el.offsetWidth;
      el.style.transition = 'transform .17s cubic-bezier(.14,.9,.22,1), opacity .1s ease';
      el.style.opacity = '1';
      el.style.transform = 'translate3d(' + Math.round(rp.x + (i - 1) * 14) + 'px,' + Math.round(rp.y - 8) + 'px,0) rotate(0deg) scale(1.08)';
    }
    await sleep(175);
    if (ST.b !== b) { if (el && el.parentNode) el.remove(); return; }
    var res = gkApplyHeroDmg(hits[i], '#ff3b7f', i === 2);
    tot += res.dmg;
    if (i === 2) gkShockAt(rp.x, rp.y - 8);
    if (el) { el.style.opacity = '0'; (function (n) { setTimeout(function () { if (n.parentNode) n.remove(); }, 160); })(el); }
    await sleep(95);
    if (ST.b !== b) return;
  }
  addLog('<b class="e">Gōki:</b> Phantom Barrage fires construct fists for ' + tot + ' DMG (1+2+2)!');
  ev('gouki:atk:phantom_barrage:5:' + tot);
}

async function gkAtkColossalCrush() {
  var b = ST.b, rp = gkRyoStagePt();
  gkCamZoom(rp.x, rp.y - 26, 1.72, 280, true);
  try { AU.play('cutin', { gain: 0.92 }); AU.play('rumble', { gain: 0.55 }); } catch (e) {}
  try { floatAt($('#gkBossWrap'), 'COLOSSAL CONSTRUCT CRUSH!', 'sbecho', -68); } catch (eFl) {}
  var fist = gkSpawnProj(GK_ART.colossal, rp.x, rp.y - 195, 168, 168, 0);
  if (fist) {
    void fist.offsetWidth;
    fist.style.transition = 'transform .32s ease-out, opacity .2s ease';
    fist.style.opacity = '1';
    fist.style.transform = 'translate3d(' + Math.round(rp.x) + 'px,' + Math.round(rp.y - 118) + 'px,0) scale(1.05)';
  }
  await sleep(360);
  if (ST.b !== b) { if (fist) fist.remove(); gkCamReset(0); return; }
  // Hit 1 (2 dmg) & Hit 2 (3 dmg) shock pulses as colossal fist descends
  var tot = 0;
  var r1 = gkApplyHeroDmg(2, '#ff4d94', false); tot += r1.dmg;
  if (fist) {
    fist.style.transition = 'transform .16s ease-in';
    fist.style.transform = 'translate3d(' + Math.round(rp.x) + 'px,' + Math.round(rp.y - 76) + 'px,0) scale(1.12)';
  }
  await sleep(180);
  if (ST.b !== b) { if (fist) fist.remove(); gkCamReset(0); return; }
  var r2 = gkApplyHeroDmg(3, '#ff3377', false); tot += r2.dmg;
  await sleep(150);
  if (ST.b !== b) { if (fist) fist.remove(); gkCamReset(0); return; }
  // Final colossal slam (5 dmg) + 100ms crimson-white hit-stop flash + double-shake + radial shockwave
  try { AU.play('whoosh', { gain: 0.9, rate: 0.72 }); } catch (e) {}
  if (fist) {
    fist.style.transition = 'transform .12s cubic-bezier(.12,.94,.2,1)';
    fist.style.transform = 'translate3d(' + Math.round(rp.x) + 'px,' + Math.round(rp.y - 16) + 'px,0) scale(1.22)';
  }
  await sleep(125);
  if (ST.b !== b) { if (fist) fist.remove(); gkCamReset(0); return; }
  gkHitstopFlash();
  gkShockAt(rp.x, rp.y - 10);
  hitStopMs(100);
  var r3 = gkApplyHeroDmg(5, '#ffffff', true); tot += r3.dmg;
  setTimeout(function () { if (ST.b === b) { bigShake(); gkShockAt(rp.x, rp.y - 10); } }, 120);
  addLog('<b class="e">Gōki:</b> <b>COLOSSAL CONSTRUCT CRUSH!</b> Overhead fist slams the court for ' + tot + ' DMG (2+3+5)!');
  ev('gouki:atk:colossal_crush:10:' + tot);
  if (root.__GOUKI_DBG && root.__GOUKI_DBG._onImpact) root.__GOUKI_DBG._onImpact('colossal');
  await sleep(520);
  if (fist) { fist.style.opacity = '0'; setTimeout(function () { if (fist.parentNode) fist.remove(); }, 200); }
  gkCamReset(300);
  await sleep(310);
}

async function gkEnemyTurn() {
  if (!gkIsOn()) return;
  var b = ST.b, me = b.s[0];
  ST.busy = true; ST.anim = true;
  GKB.turns++;
  GKB.specCd++;
  var specMax = GKB.phase === 3 ? 3 : 4;
  var doSpec = GKB.specCd >= specMax;
  if (doSpec) GKB.specCd = 0;
  gkSync();
  if (GKB.phase === 1) {
    if (doSpec) await gkAtkIronClap();
    else await gkAtkKnuckleSlam();
  } else if (GKB.phase === 2) {
    if (doSpec) await gkAtkTenArmCrush();
    else await gkAtkSpectralSnare();
  } else {
    if (doSpec) await gkAtkColossalCrush();
    else await gkAtkPhantomBarrage();
  }
  if (ST.b !== b) return;
  b.s[1].turns = (b.s[1].turns | 0) + 1;
  b.n = (b.n | 0) + 1;
  b.turn = 0;
  if (me.hp <= 0) {
    b.over = true; b.winner = 1;
    ST.anim = false; ST.busy = false;
    gkSync(); render(false);
    await koPhase();
    return;
  }
  ST.shown = null; ST.view = null; ST.anim = false; ST.ff = false; ST.busy = false;
  gkSync(); render(false);
  afterTurn();
}

root.__GOUKI_DBG = {
  launch: function (opts) {
    opts = opts || {};
    var story = { foes: ['gouki'], boss: true, ctx: Object.assign({ gkPhase: 1 }, opts.ctx || {}) };
    startMatch(opts.me || 'ryo', story);
    try { var g = $('#game'); if (g) g.setAttribute('data-bfx', 'gym_arena'); } catch (e) {}
    return GKB ? Object.assign({}, GKB, { hp: ST.b.s[1].hp, max: ST.b.s[1].max }) : null;
  },
  playAtk: function (targetKey) {
    if (!ST.b || !GKB) return Promise.resolve('no-battle');
    if (targetKey) { GKB.target = targetKey; gkSync(); }
    var me = ST.b.s[0];
    var c = me.hand.find(function (x) { return x.t === 'atk'; }) || me.hand[0];
    if (!c) return Promise.resolve('no-card');
    return doPlay(0, { u: c.u });
  },
  state: function () { return GKB ? Object.assign({}, GKB, { hp: ST.b && ST.b.s[1].hp, max: ST.b && ST.b.s[1].max, pHp: ST.b && ST.b.s[0].hp }) : null; },
  setSpecCd: function (n) { if (GKB) { GKB.specCd = n; gkSync(); } },
  setArmHp: function (l, r) { if (GKB) { GKB.armL = l; GKB.armR = r; gkSync(); } },
  setBossHp: function (hp) { if (ST.b && ST.b.s[1]) { ST.b.s[1].hp = hp; gkSync(); render(false); } },
  triggerPhase2: function () { return gkPhase2(); },
  triggerPhase3: function () { return gkPhase3(); },
  runAttack: function (name) {
    if (name === 'knuckle') return gkAtkKnuckleSlam();
    if (name === 'clap') return gkAtkIronClap();
    if (name === 'snare') return gkAtkSpectralSnare();
    if (name === 'tenarm') return gkAtkTenArmCrush();
    if (name === 'barrage') return gkAtkPhantomBarrage();
    if (name === 'colossal') return gkAtkColossalCrush();
  }
};
/* GOUKI_OVERHAUL_JS_END */

