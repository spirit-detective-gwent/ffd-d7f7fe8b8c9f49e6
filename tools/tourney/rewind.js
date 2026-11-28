/* FFF_CHEATS / REWIND (v6568-tourney, Erik t758u–t761u; hooks compatible with v6568-cheats)
 * REWIND resets a loss, it does not undo an exchange.
 * When Ryo's HP hits 0 and Rewind is equipped and unused this run, the match freezes on a
 * glitchy static frame. A large flickering REWIND button is centred, with a smaller Accept
 * loss under it. A ~4s countdown then auto-accepts the loss. Both buttons ignore taps for
 * the first 500ms (same idea as armGuard / ST._leaveGuard) so a panic tap at KO cannot fire
 * them. Hit areas are at least 44px.
 * Limit: once per tournament run (SAVE.arcTok.tn.rwUsed). Outside the tournament, once per
 * session (FFF_CHEATS._sessUsed). Noted in HANDOFF.
 * Jun, the semifinal, uses Rewind on HIS first loss automatically (flicker tell, then the
 * same rematch), so the player learns what it does.
 */
(function (root) {
  'use strict';
  var ARMED = 500, WINDOW = 4000, MIN_HIT = 44;
  var VHS = 1.15, LABEL = 0.85;

  function evC(k) { try { ev('world:tn:rw:' + k); } catch (e) {} }

  function hhSSafe() {
    try {
      if (root.FFF_HH && typeof root.FFF_HH.S === 'function') {
        var hs = root.FFF_HH.S();
        if (hs) { if (!hs.cheats) hs.cheats = {}; return hs; }
      }
    } catch (e0) {}
    try {
      var S = root.SAVE || (root.SAVE = {});
      var h = S.hh;
      if (!h || typeof h !== 'object') h = S.hh = {};
      if (!h.cheats) h.cheats = {};
      return h;
    } catch (e) { return { cheats: {} }; }
  }
  function tnId() {
    try { var T = root.FFF_TN; return T && T.curId && T.curId(); } catch (e) { return null; }
  }
  function tnStore() {
    try { return root.FFF_TN && root.FFF_TN.store && root.FFF_TN.store(); } catch (e) { return null; }
  }
  function path() {
    try {
      var p = root.SAVE && root.SAVE.bond && root.SAVE.bond.path;
      if (p !== 'fierce' && p !== 'strategic' && p !== 'balanced') {
        var bn = root.STORY && root.STORY.bond;
        if (typeof bn === 'function') {
          var B = bn(root.SAVE);
          p = B && B.path;
        } else if (typeof hhPath === 'function') {
          p = hhPath();
        }
      }
      return p === 'fierce' || p === 'strategic' ? p : 'balanced';
    } catch (e) { return 'balanced'; }
  }
  function inTnMatch(G) {
    try { return !!(G && G._hh && G._hh.tn); } catch (e) { return false; }
  }
  function canPlayerRewind(G) {
    var h = hhSSafe();
    if (!h || h.cOn !== 'rw' || !h.cheats.rw) return false;
    /* only the cabinet-tournament match (cfg.tn set by playNext) spends the run limit;
       a leftover open bracket must not turn a handheld practice into a tournament use */
    if (inTnMatch(G)) {
      var T = tnStore();
      return !(T && T.tn && T.tn.rwUsed);
    }
    return !root.FFF_CHEATS._sessUsed;
  }
  function markUsed(G) {
    if (inTnMatch(G)) {
      var T = tnStore();
      if (T && T.tn) T.tn.rwUsed = 1;
      try { if (typeof save === 'function') save(); } catch (e) {}
    } else {
      root.FFF_CHEATS._sessUsed = 1;
    }
    evC('used');
  }

  var GET = {
    fierce: 'I\'d rather lose clean than win like him.',
    strategic: 'It\'s a tool. Use it smart, not often.',
    balanced: 'Just don\'t let it change you, Ryo.'
  };
  var USE = {
    fierce: 'Don\'t make a habit of that.',
    strategic: 'Smart. That\'s what it\'s for.',
    balanced: 'Just this once, Ryo. Please.'
  };
  function aoiLine(kind) {
    var t = (kind === 'get' ? GET : USE)[path()] || (kind === 'get' ? GET.balanced : USE.balanced);
    evC('aoi:' + kind + ':' + path());
    return t;
  }

  /* ---- CHEAT ACQUIRED card (same #gfind popup as v6568-cheats) ---- */
  var CHEATS = {
    dbl: { n: 'DOUBLE SHOT', fx: 'Fire your special once before it\u2019s fully charged.', how: 'Once per match \u00b7 bar 30%+ \u00b7 press A + B together',
           cd: '\u2191\u2191\u2193\u2193 B A', body: 'Once per match, fire your SUPER before the bar is full.', won: 'Won from Glitch K\u014dno.', lock: 'A shady player carries this one.', mark: 'DS' },
    rw:  { n: 'REWIND', fx: 'When you would lose, rewind the cabinet and rematch from full health \u2014 once.', how: 'Once per tournament run \u00b7 outside, once per session \u00b7 at KO',
           cd: 'KO \u00b7 RW', body: 'When you would lose, rewind the cabinet and rematch from full health.', won: 'Won from Kurosawa Jun.', lock: 'An arcade tournament prize, later', mark: 'RW' }
  };
  var CART = '<svg class="hh-cart" viewBox="0 0 64 64" aria-hidden="true"><rect x="12" y="6" width="40" height="52" rx="5" fill="#4a4658" stroke="#14101c" stroke-width="3"/><path d="M12 14h40" stroke="#14101c" stroke-width="3"/><rect x="18" y="20" width="28" height="22" rx="3" fill="#f2b632" stroke="#14101c" stroke-width="2.5"/><rect x="21" y="23" width="22" height="9" fill="#9bbc0f" stroke="#14101c" stroke-width="1.5"/><text x="32" y="38.5" text-anchor="middle" font-family="system-ui" font-weight="900" font-size="6.5" fill="#2a1c00">RW</text><rect x="20" y="49" width="24" height="9" fill="#d8b24a" stroke="#14101c" stroke-width="2"/><path d="M24 49v9M28 49v9M32 49v9M36 49v9M40 49v9" stroke="#14101c" stroke-width="1.2"/><circle cx="46" cy="10" r="1.6" fill="#7aff9a"/></svg>';

  function ensureTable() {
    var T = root.HH_CHEATS || (root.HH_CHEATS = {});
    Object.keys(CHEATS).forEach(function (k) {
      if (!T[k]) T[k] = CHEATS[k];
      else Object.keys(CHEATS[k]).forEach(function (f) { if (T[k][f] == null) T[k][f] = CHEATS[k][f]; });
    });
    return T;
  }

  function hhCheatCard(id, then) {
    ensureTable();
    /* v6568-cheats generic card (holds the dlg lock): use it whenever the HH block provides it */
    try {
      var gen = root.FFF_HH && root.FFF_HH.cheatCard;
      if (typeof gen === 'function' && gen !== hhCheatCard) return gen.call(root.FFF_HH, id, then);
    } catch (eG) {}
    var C = root.HH_CHEATS[id], h = hhSSafe();
    if (!C) { if (then) then(); return false; }
    h.cheats[id] = 1;
    if (h.gl) h.gl.card = id;
    try { if (typeof save === 'function') save(); } catch (eS) {}
    var WW = root.W || (root.W = {});
    try { WW.dlg = true; WW.path = []; } catch (eW) {}
    try { if (typeof stickEnd === 'function') stickEnd(); } catch (e0) {}
    var o = (typeof gfindEl === 'function') ? gfindEl() : document.getElementById('gfind');
    if (!o) { if (then) then(); return false; }
    WW.gfind = { cheat: id };
    WW.gfindThen = then || null;
    o.setAttribute('aria-label', 'Cheat acquired');
    var cur = h.cOn && h.cOn !== id && root.HH_CHEATS[h.cOn] ? root.HH_CHEATS[h.cOn].n : '';
    o.innerHTML = '<div class="gf-dim"></div><div class="gf-pool"></div><div class="gf-icon" id="gfIcon">' + CART + '</div><div class="gf-stack"><div class="gf-copy"><span class="gf-tag">CHEAT ACQUIRED</span><b class="gf-name">' + C.n + '</b><span class="gf-fx">' + C.fx + '</span></div>' +
      '<div class="gf-acts"><button type="button" class="gf-hot" data-a="load">Load into Handheld</button><button type="button" class="gf-sub" data-a="save">Save to Cartridge Case</button><span class="gf-hint">' + C.how + (cur ? ' \u00b7 replaces ' + cur : '') + '</span></div></div><div class="gf-bagline" id="hhBagline"></div>';
    o.className = 'on';
    evC('card:' + id);
    o.querySelectorAll('button').forEach(function (b) {
      b.onclick = function (e) {
        if (e && e.stopPropagation) e.stopPropagation();
        var WW2 = root.W || (root.W = {});
        if (WW2.gfind && WW2.gfind.lock) return;
        if (!WW2.gfind) WW2.gfind = { cheat: id };
        WW2.gfind.lock = 1;
        var load = b.getAttribute('data-a') === 'load', hs = hhSSafe();
        if (load) hs.cOn = id; /* save: leave cOn as-is unless it was this id already empty */
        if (!load && hs.cOn === id) hs.cOn = '';
        if (load && hs.cOn !== id) hs.cOn = id;
        try { if (typeof save === 'function') save(); } catch (e2) {}
        var bl = document.getElementById('hhBagline');
        if (bl) bl.textContent = load ? 'Loaded into Handheld' : 'Saved to Cartridge Case';
        o.classList.add('bag'); o.classList.add('hhdone');
        evC('card:' + id + ':' + (load ? 'load' : 'save'));
        var to = root.FFF_NATIVE_TO || setTimeout;
        to(function () { if (typeof gfindClose === 'function') gfindClose(); }, 750);
      };
    });
    return true;
  }

  /* ---- glitch flicker tell (same language as v6568-cheats dsFx / Glitch) ---- */
  function flicker(g, F, t, k) {
    if (!F) return;
    var sd = Math.floor(t * 22), cv = g.canvas, x0 = Math.round(F.x - 46), y0 = Math.round(F.y - 150), w = 92, h = 156;
    for (var i = 0; i < 7; i++) {
      var sy = y0 + ((i * 37 + sd * 13) % Math.max(8, h - 8)), sh = 3 + ((i * 5 + sd) % 8), off = (((sd + i * 7) % 5) - 2) * 9 * (0.4 + k);
      try { g.drawImage(cv, x0, sy, w, sh, x0 + off, sy, w, sh); } catch (eG) {}
      g.fillStyle = i % 2 ? 'rgba(0,255,230,' + 0.3 * k + ')' : 'rgba(255,40,140,' + 0.3 * k + ')';
      g.fillRect(x0 + off, sy, w, sh);
    }
    g.fillStyle = 'rgba(0,0,0,' + (0.3 * k) + ')';
    for (var y = y0; y < y0 + h; y += 3) g.fillRect(x0, y, w, 1);
    try { if (typeof otxt === 'function') { /* may be out of scope */ } } catch (eO) {}
    g.fillStyle = '#ff5ac8';
    g.font = 'bold 12px sans-serif';
    g.textAlign = 'center';
    g.fillText('CHEAT CODE?!', F.x, F.y - 172 - (1 - k) * 6);
  }

  function hostOf(g) {
    var cv = g && g.canvas;
    if (!cv) return document.getElementById('world') || document.body;
    var hh = document.getElementById('j6hh');
    if (hh) return hh;
    return cv.parentNode || cv;
  }
  function lastCtx(st) {
    if (st && st._lastG) return st._lastG;
    var hh = document.getElementById('j6hh');
    var cv = (hh && hh.querySelector('canvas')) || document.querySelector('#j6hh canvas');
    return (cv && cv.getContext('2d')) || null;
  }

  function attach(G) {
    if (!G || G._rwHook) return G;
    G._rwHook = 1;
    var st = { mode: null, t0: 0, snap: null, who: null, host: null, el: null };
    G._rw = st;

    function pe() { try { return G._pe ? G._pe() : null; } catch (e) { return null; } }
    function getE() { var a = pe(); return a && a[1]; }
    function getP() { var a = pe(); return a && a[0]; }

    var rawStep = G._rawStep || G.step, rawDraw = G.draw, rawTap = G.tap, rawCont = G.cont, rawStart = G.start, rawReset = G.resetCtrl;
    /* fighter resetCtrl and the shonen hitstop tests restore G.step from G._rawStep;
       keep _rawStep pointing at the real step, never at our wrapper */
    G._rawStep = rawStep;

    function dropPrompt() {
      if (st.el && st.el.parentNode) st.el.parentNode.removeChild(st.el);
      st.el = null;
    }

    function freezeSnap(g) {
      try {
        var cv = g.canvas, o = document.createElement('canvas');
        o.width = cv.width; o.height = cv.height;
        o.getContext('2d').drawImage(cv, 0, 0);
        st.snap = o;
      } catch (e) { st.snap = null; }
    }

    function staticBlit(g, t) {
      var cv = g.canvas, W = cv.width, H = cv.height;
      if (st.snap) {
        try { g.drawImage(st.snap, 0, 0, W, H); } catch (e0) {}
      }
      var sd = Math.floor(t * 18);
      g.fillStyle = 'rgba(0,0,0,0.18)';
      for (var y = 0; y < H; y += 3) g.fillRect(0, y, W, 1);
      for (var i = 0; i < 8; i++) {
        var sy = ((i * 47 + sd * 11) % Math.max(8, H - 6)), sh = 2 + (i % 5), off = (((sd + i * 5) % 7) - 3) * 6;
        try { g.drawImage(cv, 0, sy, W, sh, off, sy, W, sh); } catch (e1) {}
        g.fillStyle = i % 2 ? 'rgba(0,255,230,0.12)' : 'rgba(255,40,140,0.12)';
        g.fillRect(off, sy, W, sh);
      }
    }

    function vhsBlit(g, t, k) {
      var cv = g.canvas, W = cv.width, H = cv.height;
      if (st.snap) { try { g.drawImage(st.snap, 0, 0, W, H); } catch (e0) {} }
      var sh = Math.max(2, Math.round(H * 0.08));
      var y = ((1 - k) * (H + sh) - sh) | 0;
      try { g.drawImage(cv, 0, Math.max(0, y), W, sh, ((Math.sin(t * 40) * 14) | 0), Math.max(0, y), W, sh); } catch (e1) {}
      g.fillStyle = 'rgba(255,255,255,' + (0.12 + 0.2 * k) + ')';
      g.fillRect(0, Math.max(0, y), W, sh);
      g.fillStyle = 'rgba(0,0,0,0.25)';
      for (var yy = 0; yy < H; yy += 2) g.fillRect(0, yy, W, 1);
      g.fillStyle = '#fff';
      g.font = 'bold 18px sans-serif';
      g.textAlign = 'center';
      if (k < 0.35) g.fillText('SIGNAL LOST \u2014 REMATCH!', W / 2, H * 0.42);
    }

    function armButtons(el, onGo, onLoss) {
      var t0 = performance.now();
      st.t0 = t0;
      evC('arm');
      /* full-size catcher, same idea as armGuard: swallow the KO tap and the next 500ms */
      var catcher = document.createElement('div');
      catcher.setAttribute('aria-hidden', 'true');
      catcher.style.cssText = 'position:absolute;inset:0;z-index:3;background:transparent;touch-action:none;-webkit-tap-highlight-color:transparent;';
      function eat(e) { if (e.stopPropagation) e.stopPropagation(); if (e.cancelable) e.preventDefault(); }
      ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend'].forEach(function (evn) {
        catcher.addEventListener(evn, eat, evn.indexOf('touch') === 0 ? { capture: true, passive: false } : true);
      });
      el.appendChild(catcher);
      var go = el.querySelector('[data-rw="go"]'), loss = el.querySelector('[data-rw="loss"]');
      function ready() {
        if (catcher.parentNode) catcher.parentNode.removeChild(catcher);
        evC('armed');
      }
      setTimeout(ready, ARMED);
      function gated(fn) {
        return function (e) {
          if (e && e.stopPropagation) e.stopPropagation();
          if (e && e.cancelable) e.preventDefault();
          if (performance.now() < t0 + ARMED) { evC('guard'); return; }
          fn();
        };
      }
      if (go) go.addEventListener('click', gated(onGo));
      if (loss) loss.addEventListener('click', gated(onLoss));
    }

    function showPrompt(g) {
      dropPrompt();
      var host = hostOf(g);
      try { var cs = getComputedStyle(host); if (cs.position === 'static') host.style.position = 'relative'; } catch (eP) {}
      var el = document.createElement('div');
      el.id = 'rwPrompt';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', 'Rewind');
      el.style.cssText = 'position:absolute;inset:0;z-index:80;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:auto;font-family:system-ui,sans-serif;';
      el.innerHTML = '<style>' +
        '@keyframes rwFlick{0%,100%{opacity:1;filter:none}40%{opacity:.55;filter:hue-rotate(40deg)}70%{opacity:1;filter:hue-rotate(-20deg)}}' +
        '#rwPrompt .rw-go{min-width:200px;min-height:56px;padding:10px 22px;font-size:28px;font-weight:900;letter-spacing:.12em;color:#fff;background:#e11d74;border:3px solid #fff;border-radius:12px;animation:rwFlick .28s steps(2) infinite;cursor:pointer;z-index:2}' +
        '#rwPrompt .rw-loss{min-width:132px;min-height:44px;margin-top:14px;padding:8px 16px;font-size:14px;font-weight:700;color:#f2e8f0;background:rgba(12,8,16,.82);border:1px solid rgba(255,255,255,.45);border-radius:10px;cursor:pointer;z-index:2}' +
        '#rwPrompt .rw-count{margin-top:16px;font-size:18px;font-weight:800;color:#7aff9a;letter-spacing:.08em;z-index:2}' +
        '</style>' +
        '<button type="button" class="rw-go" data-rw="go">REWIND</button>' +
        '<button type="button" class="rw-loss" data-rw="loss">Accept loss</button>' +
        '<div class="rw-count" data-rw="count">4</div>';
      host.appendChild(el);
      st.el = el; st.host = host;
      armButtons(el, accept, decline);
    }

    function tickCount() {
      if (!st.el) return;
      var left = Math.max(0, WINDOW - (performance.now() - st.t0));
      var n = st.el.querySelector('[data-rw="count"]');
      if (n) n.textContent = String(Math.ceil(left / 1000));
      if (left <= 0) decline();
    }

    function accept() {
      if (st.mode !== 'prompt') return;
      dropPrompt();
      st.mode = 'vhs'; st.t0 = performance.now(); st.who = 'p';
      markUsed(G);
      evC('accept');
      try { if (typeof tone === 'function') { tone(140, performance.now() / 1000, 0.2, 'sawtooth', 0.05); tone(90, performance.now() / 1000 + 0.1, 0.3, 'sawtooth', 0.05); } } catch (eT) {}
    }
    function decline() {
      if (st.mode !== 'prompt') return;
      dropPrompt();
      st.mode = null; st.done = 1;
      evC('decline');
    }

    function beginJun(g) {
      st.mode = 'junTell'; st.t0 = performance.now(); st.doneJun = 1;
      evC('jun');
      freezeSnap(g);
      try { if (typeof tone === 'function') { tone(140, performance.now() / 1000, 0.2, 'sawtooth', 0.05); tone(1700, performance.now() / 1000 + 0.05, 0.06, 'square', 0.04); } } catch (eT) {}
    }
    function beginPrompt(g) {
      st.mode = 'prompt'; st.t0 = performance.now(); st.done = 0;
      freezeSnap(g);
      showPrompt(g);
      evC('prompt');
    }

    function afterVhs() {
      st.mode = 'label'; st.t0 = performance.now();
      evC('rematch');
    }
    function doRematch() {
      st.mode = null; st.snap = null;
      dropPrompt();
      try { if (typeof rawCont === 'function') rawCont(); } catch (e) {}
      /* Aoi's short line, on the next intro / pre */
      if (st.who === 'p') {
        try { evC('say:' + aoiLine('use')); } catch (e2) {}
      }
    }

    function wrappedStep(dt) {
      if (st.mode === 'prompt') { tickCount(); return; }
      if (st.mode === 'vhs') {
        if (performance.now() - st.t0 > VHS * 1000) afterVhs();
        return;
      }
      if (st.mode === 'label' || st.mode === 'junTell') {
        var hold = st.mode === 'junTell' ? 0.7 : LABEL;
        if (performance.now() - st.t0 > hold * 1000) {
          if (st.mode === 'junTell') { st.mode = 'vhs'; st.t0 = performance.now(); evC('jun:vhs'); }
          else doRematch();
        }
        return;
      }
      var ph0;
      try { ph0 = G.phase && G.phase(); } catch (e0) { ph0 = null; }
      var r = rawStep(dt);
      var ph;
      try { ph = G.phase && G.phase(); } catch (e1) { ph = null; }
      if (ph === 'ko' && ph0 !== 'ko') {
        var P = getP(), E = getE();
        if (E && E.hp <= 0 && (E.rw || (G._hh && String(G._hh.rw || '').indexOf('e') >= 0)) && !st.doneJun) {
          beginJun(lastCtx(st));
          return;
        }
        if (P && P.hp <= 0 && canPlayerRewind(G)) {
          beginPrompt(lastCtx(st));
          return;
        }
      }
      return r;
    }
    G.step = wrappedStep;

    G.draw = function (g, t) {
      st._lastG = g;
      if (st.mode === 'prompt' || st.mode === 'junTell') {
        if (!st.snap) { rawDraw(g, t); freezeSnap(g); }
        staticBlit(g, t);
        if (st.mode === 'junTell') {
          var E = getE(); if (E) { var TL = (root.FFF_CHEATS && root.FFF_CHEATS.tell) || tellLocal; TL(g, E, t, { k: 1, label: 'CHEAT CODE?!', flicker: true }); }
        }
        return;
      }
      if (st.mode === 'vhs' || st.mode === 'label') {
        var k = Math.min(1, (performance.now() - st.t0) / (st.mode === 'vhs' ? VHS * 1000 : LABEL * 1000));
        vhsBlit(g, t, st.mode === 'label' ? 1 : k);
        if (st.mode === 'label') {
          var cv = g.canvas;
          g.fillStyle = '#fff';
          g.font = 'bold 20px sans-serif';
          g.textAlign = 'center';
          g.fillText('SIGNAL LOST \u2014 REMATCH!', cv.width / 2, cv.height * 0.42);
        }
        return;
      }
      rawDraw(g, t);
    };

    if (rawTap) G.tap = function (x, y, id) {
      if (st.mode) return; /* prompt uses DOM buttons; ignore canvas taps */
      return rawTap(x, y, id);
    };
    if (rawCont) G.cont = function () { var r = rawCont.apply(this, arguments); stampHH(G); return r; };
    if (rawStart) G.start = function () { var r = rawStart.apply(this, arguments); stampHH(G); return r; };
    if (rawReset) G.resetCtrl = function () {
      var r = rawReset.apply(this, arguments);
      if (G._rawStep && G._rawStep !== wrappedStep) rawStep = G._rawStep;
      G._rawStep = rawStep;
      G.step = wrappedStep;
      return r;
    };
    /* expose a restart the tests can call */
    G._rwAccept = accept;
    G._rwDecline = decline;
    return G;
  }

  function stampHH(G) {
    try {
      var a = G._pe && G._pe(); if (!a) return;
      var E = a[1], HH = G._hh;
      if (E && HH && String(HH.rw || '').indexOf('e') >= 0) E.rw = 1;
    } catch (e) {}
  }

  function hookFactory() {
    var A = root.FFF_S2ARC;
    if (!A || !A.GAMES || typeof A.GAMES.fighter !== 'function' || A.GAMES.fighter._rw) return;
    var orig = A.GAMES.fighter;
    A.GAMES.fighter = function (K, C) {
      var G = orig.apply(this, arguments);
      if (G) {
        try { G._hh = C && C.hh; } catch (e) {}
        attach(G);
        stampHH(G);
      }
      return G;
    };
    A.GAMES.fighter._rw = 1;
  }

  function boot() {
    ensureTable();
    hookFactory();
  }
  if (root.FFF_S2ARC) boot();
  else if (root.document) root.document.addEventListener('DOMContentLoaded', boot);

  /* tell adapter with the v6568-cheats signature: tell(g, F, t, { k, label, flicker, col }); the cheats branch overwrites it */
  function tellLocal(g, F, t, o) { flicker(g, F, t, (o && o.k) || 1); }
  /* never wipe the cheats branch's FFF_CHEATS: add our fields, and only fill hhCheatCard / tell / CHEATS when absent */
  var X = root.FFF_CHEATS = root.FFF_CHEATS || {};
  var mine = {
    canPlayerRewind: canPlayerRewind, markUsed: markUsed, path: path, aoiLine: aoiLine,
    hookFactory: hookFactory, attach: attach, ARMED: ARMED, WINDOW: WINDOW, MIN_HIT: MIN_HIT, GET: GET, USE: USE, ev: evC
  };
  Object.keys(mine).forEach(function (k) { X[k] = mine[k]; });
  if (typeof X.hhCheatCard !== 'function') X.hhCheatCard = hhCheatCard;
  if (typeof X.tell !== 'function') X.tell = tellLocal;
  if (!X.CHEATS) X.CHEATS = CHEATS;
  if (X._sessUsed == null) X._sessUsed = false;
  try { ensureTable(); } catch (eT) {}
  try { evC('boot'); } catch (eB) {}
})(typeof window !== 'undefined' ? window : this);
