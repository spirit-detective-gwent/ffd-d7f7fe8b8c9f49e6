/* FFF_TN (v6568-tourney): Chapter 2 arcade tokens, the Neon Game Center tournament, seating, and NG+ carry.
 * Prices live in ONE table (TN_ECON) so they can be retuned in one place. Erik t706u-t711u, t719u+.
 * Tokens come from the fighter-cabinet tournament (never yen, never betting, never the old tokOf 1/3/6/10 medal table).
 * A first run's maximum token total equals UNI_COST: exactly one uniform set. Tokens carry into NG+ (SAVE.arcTok, ngKeep'd).
 * A prize-counter purchase unlocks a matched Ryo+Aoi pair (the team-set rule).
 * Stay compatible with v6568-sounds: cabPlay only gains an optional opts.hh; we never touch fgMus/cue/sting paths.
 */
(function () {
  try {
    var root = typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this);

    /* ---------- economy (the only place payouts and UNI_COST are defined) ---------- */
    var TN_ECON = {
      win: 1,            /* each token-paying tournament win (Shin, Takeru, 4 rivals, MAX). Jun's prize is REWIND, not a token. */
      flawless: 1,       /* once, if the run records at least one flawless tournament win (max path always gets this) */
      cheater: 2,        /* extra on beating MAX, on top of the regular win */
      cabBonus: 1,       /* one-time token from each of the 4 non-fighter cabinets */
      otherCabs: ['shooter', 'ember', 'gun', 'street'],
      bracket: ['shin', 'takeru', 'nene', 'gan', 'ren', 'kyoko', 'jun', 'max'], /* jun = semifinal, prize is REWIND */
      uniCost: 0         /* filled by firstRunMax(); also written onto S2P6.UNI_COST */
    };
    function firstRunMax() {
      var fights = TN_ECON.bracket.filter(function (id) { return id !== 'jun'; }).length;
      return fights * TN_ECON.win + TN_ECON.flawless + TN_ECON.cheater + TN_ECON.otherCabs.length * TN_ECON.cabBonus;
    }
    TN_ECON.uniCost = firstRunMax(); /* 7 paying wins *1 + 1 flawless + 2 cheater + 4 cab = 14 (Jun pays the REWIND cheat, not a token) */

    var CAST = {
      shin:   { n: '\u014cta Shin',        sub: 'The kid on the cabinet',     pre: 'tn_shinY',   npc: 'tn_shin',   f: 'ryo',  lv: 1.4, ai: 'masher',
                line: [['tn_shin', 'Hey! This is MY cabinet. Best two of three. I never lose.'], ['ryo', 'You\u2019re on, kid.']],
                win:  [['tn_shin', 'No way! I pressed everything!'], ['aoi', 'Everything at once is how you lose.']] },
      takeru: { n: 'Mizushima Takeru',     sub: 'Top of the board',           pre: 'tn_takeruY', npc: 'tn_takeru', f: 'masa', lv: 2.4, ai: 'balanced',
                line: [['tn_takeru', 'I\u2019ve held first place since spring. If you beat the kid, you play me.'], ['aoi', 'He\u2019s the one the board is named after.']],
                win:  [['tn_takeru', 'Hah. First place was getting dusty anyway.'], ['ryo', 'Good game.']] },
      nene:   { n: '\u014cshiro Nene',    sub: 'Rival \u00b7 the zoner',     pre: 'tn_neneY',   npc: 'tn_nene',   f: 'aoi',  lv: 2.2, ai: 'zoner',
                line: [['tn_nene', 'Move. I had next. Since you beat Takeru, I\u2019ll take the slot.'], ['aoi', 'Keep your distance. She will.']] },
      gan:    { n: 'Tsukada Gan',          sub: 'Rival \u00b7 the turtle',    pre: 'tn_ganY',    npc: 'tn_gan',    f: 'goda', lv: 2.3, ai: 'turtle',
                line: [['tn_gan', 'I wait. You come to me. That\u2019s the whole game.'], ['ryo', 'Fine. I\u2019ll come to you.']] },
      ren:    { n: 'Kirishima Ren',        sub: 'Rival \u00b7 poke / spacing',pre: 'tn_renY',    npc: 'tn_ren',    f: 'nails',lv: 2.5, ai: 'counter',
                line: [['tn_ren', 'No blocking. We go until someone drops.'], ['aoi', 'He never stops coming. Make it count.']] },
      kyoko:  { n: 'Hanamura Ky\u014dko', sub: 'Rival \u00b7 rushdown',      pre: 'tn_kyokoY',  npc: 'tn_kyoko',  f: 'jin',  lv: 2.6, ai: 'rush',
                line: [['tn_kyoko', 'I don\u2019t start fights. I finish the ones you start.'], ['ryo', 'Then I\u2019ll start this one.']] },
      jun:    { n: 'Kurosawa \u201cRewind\u201d Jun', sub: 'Semifinal \u00b7 arcade regular', pre: 'tn_junY', npc: 'tn_jun', f: 'nails', lv: 2.7, ai: 'counter', rewind: 1,
                line: [['tn_jun', 'Semifinal. I\u2019m a regular here. Play me straight \u2014 or as straight as the cabinet allows.'], ['aoi', 'He sounds pleased with himself.'], ['ryo', 'Then we\u2019ll see what the cabinet allows.']] },
      max:    { n: 'Arisaka J\u014d \u201cMAX\u201d', sub: 'The cheater',   pre: 'tn_maxY',    npc: 'tn_max',    f: 'ryo',  lv: 3.0, ai: 'rush', cheat: 1,
                line: [['tn_max', 'Cute bracket. I\u2019m in, and I don\u2019t play fair.'], ['aoi', 'He\u2019s cheating. Call it when you see it.'], ['ryo', 'I\u2019ll beat him anyway.']],
                win:  [['tn_max', 'Lucky. The machine is crooked, not me.'], ['aoi', 'The machine was fine. You weren\u2019t.']] }
    };

    function evT(k) { try { ev('world:tn:' + k); } catch (e) {} }
    function P6() { return root.FFF_S2P6; }
    function Xarc() { return root.FFF_S2ARC; }

    /* ---------- SAVE.arcTok: survives NG+ ---------- */
    function store() {
      var S = root.SAVE || (root.SAVE = {});
      var T = S.arcTok;
      if (!T || typeof T !== 'object') T = S.arcTok = {};
      T.tok = T.tok | 0; T.spent = T.spent | 0;
      T.paidCab = T.paidCab || {};
      T.tn = T.tn || { step: 0, beaten: {}, flawlessGot: 0, started: 0, done: 0, crowd: 0 };
      T.tn.beaten = T.tn.beaten || {};
      if (!T.mig) {
        try {
          var P = P6(), a = P && P.A6 && P.A6();
          if (a) { T.tok += (a.tok | 0); T.spent += (a.spent | 0); a.tok = 0; a.spent = 0; }
        } catch (eM) {}
        T.mig = 1;
      }
      return T;
    }
    function have() { var T = store(); return (T.tok | 0) - (T.spent | 0); }
    function addTok(n, why) { n = n | 0; if (!n) return 0; var T = store(); T.tok = (T.tok | 0) + n; try { var P = P6(), a = P && P.A6 && P.A6(); if (a) a.tok = T.tok; } catch (e) {} evT('tok:+' + n + ':' + (why || '')); return n; }
    function spend(n) { n = n | 0; var T = store(); if (have() < n) return false; T.spent = (T.spent | 0) + n; try { var P = P6(), a = P && P.A6 && P.A6(); if (a) a.spent = T.spent; } catch (e) {} evT('tok:spend:' + n); return true; }

    function syncPrize() {
      /* keep A6().tok/spent in lockstep so existing prize() math stays correct, then stamp UNI_COST */
      try {
        var P = P6(), a = P && P.A6 && P.A6(), T = store();
        if (a) { a.tok = T.tok; a.spent = T.spent; }
        if (P) { P.UNI_COST = TN_ECON.uniCost; if (P.UNI) Object.keys(P.UNI).forEach(function (g) { (P.UNI[g] || []).forEach(function (u) { u[2] = TN_ECON.uniCost; }); }); }
      } catch (e) {}
    }

    /* ---------- portraits + walkers ---------- */
    function registerArt() {
      var ids = Object.keys(CAST).map(function (k) { return CAST[k]; }).concat([{ pre: 'tn_emiY', npc: 'tn_emi' }]);
      ids.forEach(function (C) {
        try { if (typeof nqOwnLook === 'function') nqOwnLook(C.npc, C.pre, 'npc_clerk'); } catch (e) {}
        try { ['walk', 'idle', 'map', 'fig'].forEach(function (sh) { if (typeof IMG !== 'undefined') IMG[C.npc + '_' + sh] = (typeof wUrl === 'function' ? wUrl(C.pre + '_' + sh) : 'world/' + C.pre + '_' + sh + '.webp'); }); } catch (e2) {}
        try { if (typeof PT_PAINT === 'object') PT_PAINT[C.npc] = C.npc; } catch (e3) {}
        try { if (typeof PT_HAS === 'object') PT_HAS[C.npc + '_neutral'] = 1; } catch (e4) {}
        try { if (typeof NM === 'object' && C.n) NM[C.npc] = C.n; } catch (e5) {}
        try { if (typeof C2K === 'object') C2K[C.npc] = 1.05; } catch (e6) {}
      });
      /* ambient sitters (map + fig only) */
      ['tn_a_iz1Y', 'tn_a_iz2Y', 'tn_a_kr2Y', 'tn_a_rm1Y', 'tn_a_gk3Y'].forEach(function (pre) {
        var id = pre.replace(/Y$/, '');
        try { ['map', 'fig', 'walk', 'idle'].forEach(function (sh) { if (typeof IMG !== 'undefined') IMG[id + '_' + sh] = (typeof wUrl === 'function' ? wUrl(pre + '_' + sh) : 'world/' + pre + '_' + sh + '.webp'); }); } catch (e) {}
      });
    }

    /* ---------- tournament state machine ---------- */
    function st() { return store().tn; }
    function curId() { var s = st(); if (s.done) return null; return TN_ECON.bracket[s.step | 0] || null; }
    function cur() { var id = curId(); return id ? CAST[id] : null; }

    function shouldIntercept(id) {
      if (id !== 'fighter') return false;
      var s = st();
      if (s.done) return false;
      return true; /* first use of the fighter cabinet starts or continues the bracket */
    }

    function challengeLines(id) {
      var C = CAST[id], L = (C.line || []).slice();
      if (id === 'takeru') {
        L = L.concat([['', '<p class="dim">A small crowd gathers at the cabinet. The Regular leans in. Someone starts a running commentary.</p>']]);
      }
      return L;
    }

    function payoutFor(id, flawless, won) {
      if (!won) return 0;
      if (id === 'jun') return 0; /* prize is the REWIND cheat, not tokens; keeps first-run max at 14 */
      var n = TN_ECON.win;
      if (id === 'max') n += TN_ECON.cheater;
      var s = st();
      if (flawless && !s.flawlessGot) { n += TN_ECON.flawless; s.flawlessGot = 1; }
      return n;
    }

    function afterFight(id, won, flawless) {
      var s = st(), C = CAST[id], P = P6();
      if (!won) { evT('lose:' + id); return; }
      s.beaten[id] = 1;
      var tok = payoutFor(id, flawless, true);
      addTok(tok, 'tn:' + id + (flawless ? ':fl' : ''));
      try { if (P && P.sv) P.sv(); else if (typeof sv === 'function') sv(); else if (typeof save === 'function') save(); } catch (e) {}
      s.step = (s.step | 0) + 1;
      if (id === 'takeru') s.crowd = 1;
      if (!curId()) { s.done = 1; evT('done'); }
      evT('win:' + id + ':+' + tok);
      return { tokens: tok, next: curId(), lines: (C && C.win) || [] };
    }

    function playNext() {
      var P = P6(), X = Xarc(), id = curId(), C = cur();
      if (!P || !X || !X.cabPlay) { evT('err:nacab'); return true; }
      if (!C) { evT('idle:done'); return P.cab && P.cab('fighter'); } /* tournament over: free play, no tokOf */
      var s = st();
      if (!s.started) { s.started = 1; evT('start'); try { if (typeof toastS === 'function') toastS('Journal: The cabinet tournament'); } catch (eJ) {} }
      function go() {
        try { if (W.ryo) { W.ryo.v = 0; W.path = []; } } catch (e) {}
        stepAside('fighter');
        var cfg = { me: 'ryo', foe: C.f, lv: C.lv, title: 'VS ' + C.n.toUpperCase(), ai: C.ai, dbl: C.cheat ? 'e' : '', rw: C.rewind ? 'e' : '', tn: id };
        X.cabPlay('fighter', {
          hh: cfg,
          canAgain: function () { return false; },
          onEnd: function (res) {
            res = res || {};
            var won = !res.quit && ((res.cleared) || (res.tier >= 2) || (res.won === true) || ((res.score | 0) > 0 && !res.dead));
            /* flawless: the bonus table uses "Rounds dropped 0" \u2192 2500, or res.flawless if the game set it */
            var fl = !!(res.flawless || (res.tally && res.tally.some && res.tally.some(function (b) { return /Rounds dropped 0/.test(String(b[0] || '')) && (b[1] | 0) > 0; })));
            if (res.quit) return { best: 0, tokens: 0, note: 'Walked away', medal: 0 };
            var out = afterFight(id, won, fl) || { tokens: 0 };
            return { best: res.score | 0, tokens: out.tokens | 0, note: won ? (C.n + (fl ? ' \u00b7 flawless' : ' \u00b7 win')) : 'Lost', medal: won ? 3 : 0, tn: 1, junWin: !!(won && id === 'jun') };
          },
          onClose: function (res, again) {
            try { if (root.AUDIO && root.AUDIO.music) root.AUDIO.music('ck_surf'); } catch (eM) {}
            try { if (P.resetPaint) P.resetPaint('gc'); if (typeof paintRoom === 'function') paintRoom(); } catch (eP) {}
            stepBack();
            if (res && res.junWin) {
              junConfront();
              return;
            }
            if (res && res.tn && (res.tokens | 0) > 0) {
              var nxt = cur(), lines = (CAST[id] && CAST[id].win) || [];
              if (nxt) lines = lines.concat([['', '<p class="dim">Tokens: ' + have() + ' \u25ce. ' + nxt.n + ' steps up to the cabinet.</p>']]);
              else lines = lines.concat([['', '<p class="dim">The bracket is over. Tokens: ' + have() + ' \u25ce \u2014 enough, at best, for one set at the prize counter.</p>']]);
              try { if (typeof talk === 'function' && lines.length) { if (typeof lockIn === 'function') lockIn(1); talk(lines, function () { if (typeof lockIn === 'function') lockIn(0); }); } } catch (eL) {}
            }
          }
        });
      }
      var lines = challengeLines(id);
      try {
        if (typeof talk === 'function') {
          if (typeof lockIn === 'function') lockIn(1);
          talk(lines, function () { if (typeof lockIn === 'function') lockIn(0); go(); });
        } else go();
      } catch (eT) { go(); }
      return true;
    }

    /* ---------- other cabinets: one-time small bonus, no tokOf ---------- */
    function otherCabEnd(res, oldEnd) {
      res = res || {};
      var id = res.id;
      /* still record bests/boards via the original, but drop its token grant */
      var prevTok = 0, a;
      try { a = P6() && P6().A6 && P6().A6(); prevTok = a ? (a.tok | 0) : 0; } catch (e) {}
      var info = oldEnd ? oldEnd(res) : {};
      try {
        a = P6() && P6().A6 && P6().A6();
        if (a) {
          var granted = (a.tok | 0) - prevTok;
          if (granted > 0) a.tok = prevTok; /* strip the old tokOf / repeat-run payout */
        }
      } catch (e2) {}
      var note = (info && info.note) || '';
      var tok = 0;
      if (!res.quit && id && TN_ECON.otherCabs.indexOf(id) >= 0) {
        var T = store();
        if (!T.paidCab[id]) { T.paidCab[id] = 1; tok = addTok(TN_ECON.cabBonus, 'cab:' + id); note = 'One-time cabinet bonus'; }
        else note = note || 'Already collected this cabinet\u2019s bonus';
      }
      try { if (P6() && P6().sv) P6().sv(); else if (typeof sv === 'function') sv(); } catch (e3) {}
      if (info) { info.tokens = tok; info.note = note; }
      evT('cab:' + id + ':+' + tok);
      return info || { tokens: tok, note: note };
    }

    /* ---------- seating + companions step aside ---------- */
    var SEATS = [
      { cab: 'shooter', x: 150, y: 268, fa: -Math.PI / 2, who: 'tn_a_iz1' },
      { cab: 'ember',   x: 470, y: 268, fa: -Math.PI / 2, who: 'tn_a_kr2' },
      { cab: 'gun',     x: 630, y: 268, fa: -Math.PI / 2, who: 'tn_a_rm1' },
      { cab: 'street',  x: 790, y: 268, fa: -Math.PI / 2, who: 'tn_a_gk3' }
    ];
    var WAIT = { fighter: [330, 420], shooter: [170, 420], ember: [490, 420], gun: [650, 420], street: [810, 420] };
    var CAST_S = {};
    var ASIDE = [];

    function inGc() { try { return (P6() && P6().room && P6().room()) === 'gc'; } catch (e) { return false; } }

    function seat() {
      if (!inGc()) {
        Object.keys(CAST_S).forEach(function (k) { try { if (CAST_S[k] && CAST_S[k].el) CAST_S[k].el.remove(); } catch (e) {} });
        CAST_S = {};
        return;
      }
      registerArt();
      SEATS.forEach(function (q) {
        if (CAST_S[q.who] && CAST_S[q.who].el && CAST_S[q.who].el.parentNode) return;
        try {
          var s;
          if (typeof c2Npc === 'function') s = c2Npc(q.who, q.x, q.y, q.fa);
          else if (P6() && P6().npc) s = P6().npc(q.who, q.x, q.y, q.fa);
          if (s) { s._tnSeat = q; CAST_S[q.who] = s; evT('seat:' + q.who); }
        } catch (eS) { evT('err:seat:' + q.who); }
      });
      /* rivals in the crowd after Takeru, or the current challenger at the fighter cabinet */
      placeBracket();
    }

    function placeBracket() {
      var s = st(), id = curId();
      if (!inGc()) return;
      /* current challenger stands at the fighter cabinet */
      if (id && CAST[id]) {
        var key = 'foe';
        try { if (CAST_S[key] && CAST_S[key].el) CAST_S[key].el.remove(); } catch (e) {}
        try {
          var C = CAST[id], x = 330, y = 268;
          var sp = (typeof c2Npc === 'function') ? c2Npc(C.npc, x, y, -Math.PI / 2) : null;
          if (sp) CAST_S[key] = sp;
        } catch (e2) {}
      } else {
        try { if (CAST_S.foe && CAST_S.foe.el) CAST_S.foe.el.remove(); CAST_S.foe = null; } catch (e3) {}
      }
    }

    function walkTo(sp, x, y) {
      if (!sp) return;
      try {
        if (typeof walkTo === 'function' && walkTo !== arguments.callee) { /* avoid name clash */ }
        sp.x = x; sp.y = y; if (typeof place === 'function') place(sp, 0);
      } catch (e) { try { sp.x = x; sp.y = y; } catch (e2) {} }
    }

    function stepAside(cab) {
      ASIDE = [];
      var w = WAIT[cab] || [400, 420];
      /* Aoi */
      try {
        if (W.aoi && W.aoi.el) {
          ASIDE.push({ who: 'aoi', s: W.aoi, x: W.aoi.x, y: W.aoi.y });
          walkTo(W.aoi, w[0] + 40, w[1]);
        }
      } catch (eA) {}
      /* seated customer at this cabinet + current rival */
      Object.keys(CAST_S).forEach(function (k) {
        var s = CAST_S[k]; if (!s) return;
        var at = (s._tnSeat && s._tnSeat.cab === cab) || k === 'foe';
        if (!at) return;
        ASIDE.push({ who: k, s: s, x: s.x, y: s.y });
        walkTo(s, w[0] - 30, w[1]);
      });
      evT('aside:' + cab);
    }
    function stepBack() {
      ASIDE.forEach(function (q) { try { walkTo(q.s, q.x, q.y); } catch (e) {} });
      ASIDE = [];
      evT('back');
    }

    /* ---------- hooks ---------- */

    function junConfront() {
      var Ch = root.FFF_CHEATS, p = (Ch && Ch.path && Ch.path()) || 'balanced';
      var aoi = (Ch && Ch.aoiLine && Ch.aoiLine('get')) || 'Just don\u2019t let it change you, Ryo.';
      var lines = [
        ['ryo', 'We saw the flicker.'],
        ['aoi', 'Relax. We won\u2019t tell. But you owe us.'],
        ['tn_jun', 'Heh. Takes one to know one.'],
        ['aoi', aoi]
      ];
      function card() {
        try {
          if (Ch && Ch.hhCheatCard) Ch.hhCheatCard('rw');
        } catch (eC) {}
      }
      try {
        if (typeof talk === 'function') {
          if (typeof lockIn === 'function') lockIn(1);
          talk(lines, function () { if (typeof lockIn === 'function') lockIn(0); card(); });
        } else card();
      } catch (eL) { card(); }
      evT('jun:confront:' + p);
    }

    function hookCabPlay() {
      var X = Xarc(); if (!X || !X.cabPlay || X._tnHh) return;
      var orig = X.cabPlay;
      X.cabPlay = function (id, opts) {
        opts = opts || {};
        /* v6568-sounds-compatible: only add opts.hh onto a copied cabinet object; sting / fgMus paths stay with cabPlay itself. */
        if (opts.hh && X.CABS && X.CABS[id]) {
          var _mk = orig;
          /* patch happens inside orig if we temporarily swap CABS[id] */
          var prev = X.CABS[id];
          try {
            var C0 = Object.create(prev); C0.hh = opts.hh; X.CABS[id] = C0;
            return _mk.call(X, id, opts);
          } finally { X.CABS[id] = prev; }
        }
        return orig.call(X, id, opts);
      };
      X._tnHh = 1;
    }

    function hookP6() {
      var P = P6(); if (!P || P._tnHook) return;
      var oldCab = P.cab, oldEnd = P.cabEnd, oldPop = P.popGc, oldBuy = P.buyUni, oldPrize = P.prize;
      if (oldCab) P.cab = function (id) {
        syncPrize();
        if (shouldIntercept(id)) return playNext();
        stepAside(id);
        var r = oldCab.apply(this, arguments);
        return r;
      };
      if (oldEnd) P.cabEnd = function (res) {
        /* tournament fights go through playNext's own onEnd; this catches free-play + other cabinets */
        if (res && res.tn) return res;
        return otherCabEnd(res, oldEnd);
      };
      if (oldPop) P.popGc = function () { var r = oldPop.apply(this, arguments); try { seat(); } catch (e) {} return r; };
      if (oldBuy) P.buyUni = function (u) {
        /* team-set rule: one purchase unlocks the look for Ryo and Aoi (a single of-key both can wear). */
        var ok = oldBuy.apply(this, arguments);
        try {
          var g = typeof gearS === 'function' ? gearS() : (root.SAVE && root.SAVE.gear);
          if (g) { g.of = g.of || {}; g.of[u[1]] = 1; g.ofNew = g.ofNew || {}; g.ofNew[u[1]] = 1; }
          evT('buy:' + u[1] + ':team');
        } catch (e) {}
        return ok;
      };
      if (oldPrize) P.prize = function () { syncPrize(); return oldPrize.apply(this, arguments); };
      /* wrap onClose of free-play to stepBack: cab() already sets onClose; we piggyback via popGc after paint */
      P._tnHook = 1;
      syncPrize();
    }

    function hookNg() {
      try { if (typeof ngKeep === 'function') ngKeep(['arcTok']); } catch (e) {}
    }

    function hookTokOf() {
      /* token-only tournament payouts: kill the old medal table (1/3/6/10) and repeat-run drip */
      try {
        var X = Xarc();
        if (X && !X._tnTok) {
          X.tokOf = function () { return 0; };
          X.TOK_REPEAT_MAX = 0;
          X._tnTok = 1;
        }
        evT('tokof:off');
      } catch (e) {}
    }

    function hookHhTourney() {
      var H = root.FFF_HH; if (!H || !H.tourney || H._tnTourney) return;
      var old = H.tourney;
      H.tourney = function () {
        try {
          var h = H.S && H.S(); if (h) h.tq = 1;
          if (typeof save === 'function') save();
        } catch (e) {}
        var s = st(), msg;
        if (s.done) msg = [['j6_gamer', 'Bracket\u2019s over. You ran the cabinet. Tokens are at the prize counter.']];
        else if (s.started) msg = [['j6_gamer', 'Fighter cabinet. ' + (cur() ? cur().n + ' is waiting.' : 'Keep going.')]];
        else msg = [['ryo', 'We heard you\u2019re running a tournament.'],
          ['j6_gamer', 'Sh\u014dnen Showdown. The real cabinet, not the toys. The kid\u2019s been camping first machine all week.'],
          ['j6_gamer', 'Beat him, and Takeru will take the stick. After that the regulars will come to you, one at a time.'],
          ['aoi', 'Tokens only, I assume.'],
          ['j6_gamer', 'Tokens only. Prize counter, end of the row.']];
        try {
          if (typeof scene === 'function') { W.dlg = true; scene(null, msg.map(function (l) { return [l[0], l[1], { mood: 'neutral' }]; }), function () { W.dlg = false; }); }
          else if (typeof talk === 'function') talk(msg);
        } catch (e2) { try { old(); } catch (e3) {} }
        evT('gamer:talk');
      };
      H._tnTourney = 1;
    }

    function boot() {
      registerArt();
      hookNg();
      hookTokOf();
      hookCabPlay();
      try { if (root.FFF_CHEATS && root.FFF_CHEATS.hookFactory) root.FFF_CHEATS.hookFactory(); } catch (eRw) {}
      hookP6();
      hookHhTourney();
      evT('boot:' + TN_ECON.uniCost);
    }

    root.FFF_TN = {
      ECON: TN_ECON, firstRunMax: firstRunMax, store: store, have: have, addTok: addTok, spend: spend,
      CAST: CAST, cur: cur, curId: curId, playNext: playNext, shouldIntercept: shouldIntercept, junConfront: junConfront, store: store, payoutFor: payoutFor, firstRunMax: firstRunMax,
      payoutFor: payoutFor, otherCabEnd: otherCabEnd, seat: seat, stepAside: stepAside, stepBack: stepBack,
      boot: boot, ev: evT
    };

    /* boot now if the world is already up, and again on DOM ready so we wrap S2P6 / HH / S2ARC after they exist */
    if (root.FFF_S2P6 || root.FFF_S2ARC) boot();
    if (root.document) {
      if (root.document.readyState === 'loading') root.document.addEventListener('DOMContentLoaded', boot);
      else setTimeout(boot, 0);
    }
  } catch (eTN) {
    try { ev('world:tn:err:init:' + (eTN && eTN.message)); } catch (e2) {}
  }
})();
