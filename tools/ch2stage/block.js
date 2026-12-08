  /* CH2STG_BEGIN (CH2STG v1, Erik t1723u / t1724u): the arrival -> Hunting Ban beats STAGED so what the narration says is what the player sees.
   * Dialog word for word: every staged action is an '@fn' row (scene() runs it, then goes on), inserted before the line it shows.
   * Art: code-painted sheets from tools/ch2stage/rig (Ryo v7 / Aoi v4 rig + Tetsu's boss rig): world/ch2s_<job>.webp, drawn by poseEl() at the
   * walk-sheet scale (SPH*k/256 per cell px). Finite setTimeout / rAF chains only (no loops); everything is removed by stgClear(). */
  var SM = {"cot":{"cw":360,"ch":150,"ax":180,"gy":132,"n":1,"rows":1},"bowl":{"cw":60,"ch":44,"ax":30,"gy":40,"n":1,"rows":1},"ryo_clench":{"cw":208,"ch":272,"ax":104,"gy":259,"n":4,"rows":4},"ryo_situp":{"cw":420,"ch":300,"ax":200,"gy":244,"n":4,"rows":1},"aoi_seat":{"cw":300,"ch":272,"ax":150,"gy":259,"n":2,"rows":1},"aoi_wrap":{"cw":300,"ch":272,"ax":150,"gy":259,"n":3,"rows":1},"aoi_ribs":{"cw":208,"ch":272,"ax":104,"gy":259,"n":4,"rows":4},"pair_help":{"cw":300,"ch":272,"ax":146,"gy":259,"n":2,"rows":1},"tetsu_look":{"cw":208,"ch":272,"ax":104,"gy":259,"n":4,"rows":2}};
  Object.keys(SM).forEach(function (j) { if (typeof wUrl === 'function') IMG['ch2s_' + j] = wUrl('ch2s_' + j); });
  var STG = R.STG = { els: [], held: [] };
  function sev(t) { evx('stg:' + t); if (root.__STG_DBG) (root.__stgT = root.__stgT || []).push([Math.round(performance.now()), t]); } /* __STG_DBG: harness-only timeline */
  function host() { var r = W.ryo; return r && r.el && r.el.parentNode; }
  function cinMs(ms) { return Math.round(ms * (typeof cinK === 'function' ? cinK() : 1)); }
  function later(ms, fn) { setTimeout(function () { try { fn(); } catch (e) { sev('err:' + (e && e.message)); } }, cinMs(ms)); }
  function poseEl(j, x, y, k, fr, row, z) { var m = SM[j], h = host(); if (!m || !h || !IMG['ch2s_' + j]) return null; var sc = SPH * (k || 1) / 256, e = document.createElement('div');
    e.className = 'wsp ch2s'; e.dataset.stg = j; e.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;background-repeat:no-repeat;width:' + (m.cw * sc).toFixed(1) + 'px;height:' + (m.ch * sc).toFixed(1) + 'px;background-image:url(' + IMG['ch2s_' + j] + ');background-size:' + (m.n * m.cw * sc).toFixed(1) + 'px ' + (m.rows * m.ch * sc).toFixed(1) + 'px';
    e.fr = function (f, r) { e.style.backgroundPosition = (-(f | 0) * m.cw * sc).toFixed(1) + 'px ' + (-(r | 0) * m.ch * sc).toFixed(1) + 'px'; e.dataset.fr = f | 0; };
    e.at = function (x2, y2, z2) { e.style.transform = 'translate3d(' + (x2 - m.ax * sc).toFixed(1) + 'px,' + (y2 - m.gy * sc).toFixed(1) + 'px,0)' + (e.flipped ? ' scaleX(-1)' : ''); e.style.zIndex = 100 + Math.round(z2 == null ? y2 : z2); e.wx = x2; e.wy = y2; };
    e.fr(fr, row); e.at(x, y, z); h.appendChild(e); STG.els.push(e); return e; }
  function kOf(s) { if (!s) return 1; if (s === W.ryo || s === W.aoi) return s.k || 1; var id = s.el && s.el.dataset.who; return (typeof C2K !== 'undefined' && id && C2K[id]) || 1.15; }
  /* hold: the sprite is hidden and a pose sheet stands in its exact spot */
  function hold(s, j, fr, row, dx, dy) { if (!s || !s.el) return null; free(s); var e = poseEl(j, s.x + (dx || 0), s.y + (dy || 0), kOf(s), fr, row == null ? (SM[j] && SM[j].rows > 1 ? (s.dir | 0) : 0) : row);
    if (!e) return null; s.el.style.visibility = 'hidden'; s._stg = e; STG.held.push(s); return e; }
  function free(s) { if (!s) return; if (s._stg) { try { s._stg.remove(); } catch (e) {} s._stg = null; } if (s.el && !(s === W.ryo && W.chbLie)) s.el.style.visibility = ''; }
  function frames(e, L, ms, done) { var i = 0; (function nx() { if (!e || !e.parentNode) { if (done) done(); return; } var q = L[i]; e.fr(q, e.dataset.row | 0); if (++i >= L.length) { if (done) later(ms, done); return; } later(ms, nx); })(); }
  function framesR(e, row, L, ms, done) { e.dataset.row = row; frames(e, L, ms, done); }
  function fx(cls, x, y, ms) { var h = host(); if (!h) return null; var i = document.createElement('i'); i.className = cls; i.style.left = x.toFixed(1) + 'px'; i.style.top = y.toFixed(1) + 'px'; /* left/top, not transform: the keyframes own transform */ i.style.zIndex = 100 + Math.round(y) + 60; h.appendChild(i); later(ms || 700, function () { try { i.remove(); } catch (e) {} }); return i; }
  function bark(s, t, ms) { var el = s && (s._stg || s.el); if (!el) return; var vis = s._stg ? s._stg : s.el; var o = document.createElement('div'); o.className = 'chbBark'; o.textContent = t; vis.appendChild(o); later(ms || 1500, function () { o.classList.add('out'); }); later((ms || 1500) + 500, function () { try { o.remove(); } catch (e) {} }); }
  function F(fn) { return ['@fn', function (next) { var n = 0, go = function () { if (n++) return; next(); }; try { fn(go); } catch (e) { sev('err:' + (e && e.message)); go(); } }]; }
  /* insert staged rows before the first line whose text matches (dialog rows are never changed) */
  function ins(L, rules) { var out = (L || []).slice(); rules.forEach(function (q) { for (var i = 0; i < out.length; i++) { var l = out[i]; if (l && typeof l[1] === 'string' && q[0].test(l[1])) { out.splice(q[2] ? i + 1 : i, 0, F(q[1])); return; } } sev('miss:' + q[0].source.slice(0, 24)); }); return out; }
  function stgClear() { try { dlgTop(0); } catch (e) {}  STG.held.slice().forEach(function (s) { free(s); }); STG.held = []; STG.els.forEach(function (e) { try { e.remove(); } catch (x) {} }); STG.els = []; (STG.npcs || []).forEach(function (s) { try { s.el.remove(); } catch (x) {} }); STG.npcs = []; (STG.quiet || []).forEach(function (e) { try { e.style.visibility = ''; } catch (x) {} }); STG.quiet = []; var n = document.getElementById('ch2sNight'); if (n) n.remove(); W.camFocus = null; try { if (window.FFF_SCAM && FFF_SCAM.st && FFF_SCAM.st.keep) FFF_SCAM.reset(500); } catch (e) {} }
  function darkFlash() { var d = document.createElement('div'); d.className = 'ch2sDk'; document.body.appendChild(d); setTimeout(function () { try { d.remove(); } catch (e) {} }, 700); }
  function dlgTop(on1) { var d = document.getElementById('wdlg'); clearInterval(STG.dlgT); STG.dlgT = null; if (!d) return;
    function up() { if (typeof dlgDockTop === 'function') dlgDockTop(d); else { d.classList.add('dock-top'); d.style.top = '112px'; d.style.bottom = 'auto'; } }
    function dn() { if (typeof dlgDockBottom === 'function') dlgDockBottom(d); else { d.classList.remove('dock-top'); d.style.top = ''; d.style.bottom = ''; } }
    if (on1) { up(); STG.dlgT = setInterval(up, 250); } else dn(); } /* the gym door sits at the bottom of the room: dock the box at the top (the game's own dock-top) while the door walk/exit plays; re-applied because dlgPlace re-docks on each line */
  STG.dlgTop = dlgTop;
  function shot(L, z, ms, gy) { try { if (window.FFF_SCAM) { var ok = FFF_SCAM.shot(L.filter(Boolean), { z: z || 1.45, ms: ms || 800, f: 1, gy: gy || 0.5 }); sev('shot:' + ok + ':' + L.filter(Boolean).length); return ok; } } catch (e) { sev('shot:err:' + e.message); } return false; } /* a held push on the people the beat is about; the scene's end eases it out */
  STG.shot = shot; STG.fxT = function (c, x, y, ms) { return fx(c, x, y, ms); };
  STG.clear = stgClear; STG.poseEl = poseEl; STG.hold = hold; STG.free = free; STG.ins = ins;
  (function () { if (document.getElementById('ch2scss')) return; var st = document.createElement('style'); st.id = 'ch2scss';
    st.textContent = '.ch2sDk{position:fixed;inset:0;z-index:60;pointer-events:none;background:radial-gradient(closest-side,rgba(70,10,110,.35),rgba(6,0,14,.8));opacity:0;animation:ch2sDk .55s ease-out 1}@keyframes ch2sDk{0%{opacity:0}18%{opacity:1}100%{opacity:0}}.ch2sFl{position:absolute;left:0;top:0;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;pointer-events:none;opacity:0;background:radial-gradient(closest-side,rgba(6,0,14,.95),rgba(48,10,72,.55) 45%,rgba(120,40,170,.18) 70%,rgba(40,10,60,0));animation:ch2sFl .6s ease-out 1}' +
      '@keyframes ch2sFl{0%{opacity:0;transform:scale(.3)}22%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.7)}}' +
      '.ch2sHit{position:absolute;left:0;top:0;width:56px;height:56px;margin:-28px 0 0 -28px;pointer-events:none;border-radius:50%;opacity:0;background:radial-gradient(closest-side,rgba(255,255,240,1),rgba(255,230,150,.6) 50%,rgba(255,220,140,0));animation:ch2sHit .3s ease-out 1}' +
      '@keyframes ch2sHit{0%{opacity:0;transform:scale(.4)}30%{opacity:1}100%{opacity:0;transform:scale(1.3)}}' +
      '.ch2sGlow{position:absolute;left:0;top:0;pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,rgba(255,226,170,.55),rgba(255,200,120,.22) 55%,rgba(255,200,120,0))}' +
      '.ch2sProp{position:absolute;left:0;top:0;pointer-events:none}' +
      '#ch2sNight{position:fixed;inset:0;pointer-events:none;z-index:40;background:rgba(10,14,40,.42);transition:opacity .8s}';
    document.head.appendChild(st); })();
  function npc(id, x, y, fa) { if (typeof c2Npc !== 'function' || !IMG[id + '_map']) return null; var s = c2Npc(id, x, y, fa == null ? Math.PI / 2 : fa); s.el.classList.add('chbN'); (STG.npcs = STG.npcs || []).push(s); return s; }
  function walk(s, x, y, sp, done) { c2Walk(s, x, y, sp, done || function () {}); }
  function both(n, done) { return function () { if (--n === 0 && done) done(); }; }
  function punches(r, foe, n, done, onHit) { var fl = foe.x < r.x; var i = 0; (function one() { if (i++ >= n) { if (done) done(); return; }
      var k = i; try { g5Strip(r, 0, [3, 3, i % 2 ? 4 : 6, i % 2 ? 4 : 6, 3], 90, null, { flip: fl }); } catch (e) {}
      later(190, function () { var dx = fl ? -12 : 12; r.x += dx; place(r, 0); later(150, function () { r.x -= dx; place(r, 0); }); sfx('fist', 0.8); sfx('hit', 0.5); fx('ch2sHit', foe.x + (fl ? 16 : -16), foe.y - SPH * 0.62, 300); if (onHit) onHit(k); }); later(700, one); })(); }
  function aoiShow() { var a = W.aoi; if (a && a.el) { a.el.style.visibility = ''; a.el.style.display = ''; a.el.style.opacity = ''; aoiPose(0); } return a; }

  /* ---------- 1. the Tetsu bump (Central Station Plaza) ---------- */
  STG.bump = function (r, ch) { sev('bump'); STG.bumpT = Date.now(); STG.bumpOK = 0; STG.bumpW = null; STG.lookSeen = 0; var cx = (r.x + ch.x) / 2, cy = Math.min(r.y, ch.y) - SPH * 0.62; shot([r, ch], 2.1, 600, 0.45);
    later(900, function () { /* the push lands first, then the contact plays on screen */ darkFlash(); fx('ch2sFl', cx, cy, 800); fx('ch2sHit', cx, cy + 6, 300); sfx('hit', 0.9); try { flash(ch); } catch (e) {}
      hitReact(r, ch, function () { sev('bump:clench'); var e = hold(r, 'ryo_clench', 0, r.dir | 0); shot([r], 2.9, 600, 0.42); /* the clench close-up on Ryo */
        function settled() { sev('bump:settled'); shot([r, ch], 2.2, 800, 0.42); STG.bumpOK = 1; var w = STG.bumpW; STG.bumpW = null; if (w) w(); } /* then back out to a wide frame that still holds the man walking away */
        if (e) framesR(e, r.dir | 0, [0, 1, 2, 3, 2, 3, 2], 380, settled); else settled(); }); });
    /* After the contact Tetsu walks on past Ryo and glances back over his shoulder, still walking. It starts when the bouncer's line ("Leave him.") comes up and plays under it;
     * the row after that line waits for it to finish, so a quick tapper never skips it and a slow reader never waits. */
    var base = (C2SC.cine1 || []).filter(function (l) { return l && l[0] !== '@fn'; }), look = { done: 0, w: null };
    function lookDone() { if (look.done++) return; var w = look.w; look.w = null; if (w) w(); }
    function startLook() { sev('look:start'); var gx = r.x + 80, gy = ch.y + 14; later(500, function () { shot([r, ch], 2.2, 1500, 0.42); });
      walk(ch, gx, gy, 95, function () { var row = r.x < ch.x ? 1 : 0; ch.dir = row ? 1 : 2; var e = hold(ch, 'tetsu_look', 0, row); if (!e) { lookDone(); return; } sev('tetsu:look'); STG.lookSeen = 1; shot([r, ch], 2.2, 1000, 0.42);
        var t0 = performance.now(), x0 = ch.x, sc = cinMs(1); /* keeps walking on while his head turns: 45 px over the 1.6 s glance */
        (function mv() { if (!e.parentNode) return; var k = Math.min(1, (performance.now() - t0) / (1600 * (typeof cinK === 'function' ? cinK() : 1))); ch.x = x0 + 45 * k; e.at(ch.x, ch.y); if (k < 1) requestAnimationFrame(mv); })();
        framesR(e, row, [0, 1, 2, 2, 3, 3, 3, 2], 200, function () { framesR(e, row, [2, 1, 0], 130, function () { place(ch, 0); free(ch); lookDone(); }); }); }); }
    C2SC.cine1 = base.slice(0, 1).concat([F(function (go) { if (STG.bumpOK) { startLook(); go(); } else { STG.bumpW = function () { startLook(); }; go(); } })], base.slice(1), [F(function (go) { if (look.done) go(); else look.w = go; })]); };
  /* arrival2: Ryo's hand (open, look, fist), the salaryman shouldered by the same man, papers on the plaza; balanced: Ryo kneels by him */
  STG.arrival2 = function (L) { var sal = null, papers = [];
    /* the staged bump now shows Tetsu glancing back once as he walks on: the narration says so instead of "never turns around" (only when the glance really played) */
    if (STG.lookSeen) L = (L || []).map(function (l) { return l && typeof l[1] === 'string' && /^<p class="dim">The man never turns around\. /.test(l[1]) ? [l[0], l[1].replace('The man never turns around. ', 'The man glances back once, then walks on. ')].concat(l.slice(2)) : l; });
    function salIn(go) { var r = W.ryo, ch = W.c2n && W.c2n.cinCh; var x = (ch && ch.el && ch.el.parentNode ? ch.x : r.x + 200) + 70, y = (ch ? ch.y : r.y + 60) + 6; sal = npc('c2_suit', x + 160, y, Math.PI); if (!sal) { go(); return; }
      walk(sal, x + 20, y, 150, function () { if (ch && ch.el && ch.el.parentNode) { fx('ch2sHit', sal.x - 8, sal.y - SPH * 0.6, 260); } sfx('hit', 0.45); try { hitReact(sal, ch || r); } catch (e) {}
        for (var i = 0; i < 5; i++) { var p = document.createElement('i'); p.className = 'ch2sProp'; p.style.cssText += ';width:' + (9 + i % 2 * 3) + 'px;height:' + (12 - i % 2 * 2) + 'px;background:#f4f2ea;border:1px solid #16121c;box-shadow:0 1px 0 rgba(0,0,0,.3)'; var px = sal.x - 34 + i * 15, py = sal.y + 6 + (i % 3) * 6;
          p.style.transform = 'translate3d(' + px + 'px,' + py + 'px,0) rotate(' + (i * 37 - 50) + 'deg)'; p.style.zIndex = 100 + Math.round(py); host().appendChild(p); STG.els.push(p); papers.push(p); }
        var bc = document.createElement('i'); bc.className = 'ch2sProp'; bc.style.cssText += ';width:22px;height:15px;background:#5a3b22;border:2px solid #16121c;border-radius:3px'; bc.style.transform = 'translate3d(' + (sal.x + 16) + 'px,' + (sal.y - 4) + 'px,0) rotate(-12deg)'; bc.style.zIndex = 100 + Math.round(sal.y); host().appendChild(bc); STG.els.push(bc);
        sfx('drop', 0.5); go(); }); }
    function trem(go) { var r = W.ryo, e = r._stg || hold(r, 'ryo_clench', 1, r.dir | 0); if (!e) { go(); return; } framesR(e, r.dir | 0, [1, 0, 1, 0, 1], 160, go); }
    function fist(go) { var r = W.ryo, e = r._stg || hold(r, 'ryo_clench', 1, r.dir | 0); if (!e) { go(); return; } framesR(e, r.dir | 0, [1, 2, 3], 220, go); }
    function kneelBy(go) { var r = W.ryo; free(r); if (!sal) { go(); return; } walk(r, sal.x - 40, sal.y + 4, 220, function () { c2Face(r, sal.x, sal.y); kneel(1); papers.forEach(function (p, i) { later(300 + i * 120, function () { try { p.remove(); } catch (e) {} }); }); later(900, go); }); }
    function standUp(go) { var r = W.ryo; kneel(0); var ch = W.c2n && W.c2n.cinCh; if (ch && ch.el && ch.el.parentNode) c2Face(r, ch.x, ch.y); else { r.dir = 2; animWalk(r, 0); } if (sal) walk(sal, sal.x + 400, sal.y + 20, 120, function () { try { sal.el.remove(); } catch (e) {} }); later(300, go); }
    function end(go) { stgClear(); go(); }
    var rules = [[/It is trembling/, trem], [/shoulders a salaryman/, salIn], [/closes the fist hard/, fist], [/flexes his hand twice/, fist], [/already kneeling by the salaryman/, kneelBy], [/He watches the two men go/, standUp], [/flexes his hand and steadies it/, fist]];
    var out = ins(L, rules.filter(function (q) { return L.some(function (l) { return l && typeof l[1] === 'string' && q[0].test(l[1]); }); })); out.push(F(end)); return out; };

  /* ---------- 2. Genji's refusal: Ryo walks to the gym door, stops, the camera pushes in, then the per-path exit ---------- */
  var DOOR = [640, 872];
  STG.genjiOut = function (L) { var p = P(), out = L.slice();
    var walkDoor = F(function (go) { var r = W.ryo, a = aoiShow(), g = typeof g38G === 'function' ? g38G() : null; W.cut = true; W.dlg = true; sev('genji:door'); dlgTop(1); if (a) { a.x = r.x + 56; a.y = r.y + 14; place(a, 0); } var n = both(2, function () { r.dir = 0; animWalk(r, 0); place(r, 0); if (a) c2Face(a, r.x, r.y); shot([r, a].filter(Boolean), 1.3, 900, 0.4); later(1100, go); }); try { if (g && g.el) g.el.querySelectorAll('.qmark').forEach(function (q) { q.remove(); }); } catch (e) {}
      walk(r, DOOR[0], DOOR[1] - 30, 140, n); if (a) walk(a, DOOR[0] + 70, DOOR[1] - 110, 110, n); else n(); });
    var exit = F(function (go) { var r = W.ryo, a = W.aoi; sev('genji:exit:' + p);
      function out1() { walk(r, DOOR[0], DOOR[1] + 70, 130, function () { r.el.style.visibility = 'hidden'; if (a) { c2Face(a, DOOR[0], DOOR[1] + 60); } later(250, go); }); }
      if (p === 'fierce') { walk(r, DOOR[0], DOOR[1] + 40, 220, function () { sfx('door', 1); try { wShake(); } catch (e) {} r.el.style.visibility = 'hidden'; if (a) c2Face(a, DOOR[0], DOOR[1] + 60); later(400, go); }); }
      else if (p === 'strategic') { walk(r, DOOR[0], DOOR[1] + 60, 110, function () { sfx('door', 0.35); r.el.style.visibility = 'hidden'; if (a) c2Face(a, DOOR[0], DOOR[1] + 60); later(500, go); }); }
      else { var g = typeof g38G === 'function' ? g38G() : null; if (g) c2Face(r, g.x, g.y); r.lean = 9; place(r, 0); later(380, function () { r.lean = 0; place(r, 0); later(200, function () { sfx('door', 0.25); out1(); }); }); } });
    return [walkDoor, exit].concat(out); };

  /* ---------- 3. the Alley Enforcer: Ryo's hits land, the man does not move, the dark flash, Ryo to one knee, then down; Aoi calls out ---------- */
  STG.enfLoss = function (L) { var s = spr('hbEnf'), ST = { punched: 0, done: 0, wait: null };
    function moveS(dx) { if (!s) return; s.x += dx; place(s, 0); }
    return ins(L, [[/Ryo lands a clean one/, function (go) { var r = W.ryo, a = aoiShow(); if (!s) { ST.punched = 1; go(); return; } kneel(0); lieOff();
        var ex = s.x + 80, rx = ex - 40; /* the enforcer steps off the wall, clear of the lamp post; Ryo squares up on him */
        W.camFocus = [r, s, a].filter(Boolean); if (a) { a.x = r.x - 70; a.y = r.y + 24; place(a, 0); c2Face(a, ex, s.y); }
        var n = both(a ? 3 : 2, function () { c2Face(r, s.x, s.y); c2Face(s, r.x, r.y); shot([r, s, a], 1.45, 700); later(800, function () { punches(r, s, 2, function () { ST.punched = 1; if (ST.wait) ST.wait(); }); go(); }); });
        walk(s, ex, s.y + 4, 110, n); walk(r, rx, s.y + 6, 150, n); if (a) walk(a, rx - 56, s.y + 26, 150, n); }],
      [/A dark flash, a heavy thud/, function (go) { var r = W.ryo, a = W.aoi; if (!s) { kneel(1); ST.done = 1; go(); return; }
        function fire() { /* third punch lands: dark flare + thud, the enforcer gives one step and Ryo goes down */
          punches(r, s, 1, null, function () { darkFlash(); fx('ch2sFl', (r.x + s.x) / 2, r.y - SPH * 0.6, 800); try { flash(s); } catch (e) {} sfx('hit', 1); moveS(s.x > r.x ? -14 : 14); later(90, function () { moveS(s.x > r.x ? 14 : -14); });
            later(260, function () { hitReact(r, s, function () { kneel(1); later(650, function () { kneel(0); lie(1); try { wShake(); } catch (e) {} if (a) { walk(a, r.x + (s.x > r.x ? -64 : 64), r.y + 26, 240, function () { c2Face(a, r.x, r.y); bark(a, 'Ryo!'); later(900, function () { ST.done = 1; if (ST.wait2) ST.wait2(); }); }); } else { ST.done = 1; if (ST.wait2) ST.wait2(); } }); }); }); }); }
        if (ST.punched) fire(); else ST.wait = fire; go(); }],
      [/A dark flash, a heavy thud/, function (go) { if (ST.done) go(); else ST.wait2 = go; }, 2]]); };

  /* ---------- 4. Clear the Block: Ryo fights ahead alone; Aoi surrounded (3 max), down on one knee holding her ribs, ten steps back ---------- */
  STG.blockLoss = function (won, L) { var r = W.ryo, a = aoiShow(), G = [], g1 = spr('hbG1'), g2 = spr('hbG2');
    /* Won branch: the whole beat plays on the open crossing east of Lucky 7 (dark asphalt, no hanging lanterns, no props): Ryo + the last guard in the south, Aoi ~255 px north of him,
     * the three guards come at her from the north and the east. Townsfolk standing in that view are hidden until stgClear (restored there). */
    var WON = { r: [3530, 2742], a: [3548, 2488], start: [[-34, -310], [250, -120], [196, 96]], end: [[-50, -4], [50, -10], [6, -46]] }; /* left / right / behind her, so none of them stands in front of her and she stays readable */
    function quiet() { var h = host(); if (!h) return; var own = [r, a, g1, g2].filter(Boolean).map(function (s) { return s.el; }); STG.quiet = STG.quiet || [];
      [].forEach.call(h.querySelectorAll('.wsp'), function (e) { if (own.indexOf(e) >= 0 || e.classList.contains('ch2s') || e.classList.contains('chbN') || e.style.visibility === 'hidden') return; var q = e.getBoundingClientRect(); if (q.right < -20 || q.left > 410 || q.bottom < 40 || q.top > 700) return; e.style.visibility = 'hidden'; STG.quiet.push(e); }); }
    function setup() { var x0 = r.x; free(r); lieOff(); a = aoiShow();
      if (won) { r.x = WON.r[0]; r.y = WON.r[1]; r.dir = 1; place(r, 0); try { resetTrail(r.x, r.y, 0); } catch (e) {} if (a) { a.x = WON.a[0]; a.y = WON.a[1]; a.dir = 0; place(a, 0); }
        if (g1) { g1.x = r.x + 48; g1.y = r.y; place(g1, 0); try { c2Face(g1, r.x, r.y); } catch (e) {} } c2Face(r, r.x + 60, r.y); }
      else if (a) { a.x = x0 - 250; a.y = r.y + 20; a.dir = 1; place(a, 0); }
      var ring = won ? WON.start : [[-50, 0]]; G = []; ring.forEach(function (o, i) { var s = i === 0 && g2 ? g2 : npc(i % 2 ? 'bouncer' : 'c2_hustler', a.x + o[0], a.y + o[1]); if (s) { s.x = a.x + o[0]; s.y = a.y + o[1]; place(s, 0); try { c2Face(s, a.x, a.y); } catch (e) {} G.push(s); } });
      W.camFocus = [r, a].filter(Boolean); if (won) { try { camera(true); } catch (e) {} quiet(); } }
    function guardsHit(go) { var n = G.length; if (!a || !n) { go(); return; } G.forEach(function (s, i) { later(i * 220, function () { fx('ch2sHit', a.x + (s.x < a.x ? -10 : 10), a.y - SPH * 0.55, 240); sfx('hit', 0.55); }); });
      later(n * 220 + 120, function () { a.dir = 0; var e = hold(a, 'aoi_ribs', 0, a.dir | 0); if (!e) { go(); return; } framesR(e, a.dir | 0, [0, 1, 2, 3], 230, go); }); }
    function once(fn) { var d = 0; return function () { if (d++) return; fn(); }; }
    function pair(startFn, maxMs) { var S = { done: 0, w: null }; function fin() { if (S.done++) return; if (S.w) S.w(); }
      return [function (go) { var f = once(fin); startFn(f); later(maxMs || 5000, f); go(); }, function (go) { if (S.done) go(); else S.w = once(go); }]; }
    function wonBranch() {
      var A = pair(function (fin) { if (!g1) { fin(); return; } punches(r, g1, 2, function () { var e = hold(g1, 'aoi_ribs', 0, 0); if (e) { e.remove(); g1.el.style.visibility = ''; } try { kneelNpc(g1); } catch (x) {} later(500, fin); }); }, 4500);
      /* B: the camera swings onto Aoi, the three guards walk in from the north and the east (one beat each), the hits land one by one, she folds onto one knee */
      var B = pair(function (fin) { if (g1 && g1.el) { g1.el.style.transition = 'opacity .8s'; g1.el.style.opacity = '0'; } if (!a) { fin(); return; } var pr = G.slice(); shot([a].concat(pr), 1.9, 800, 0.34);
        var n = both(pr.length || 1, function () { shot([a].concat(pr), 2.5, 600, 0.34); guardsHit(function () { later(1200, fin); }); }); if (!pr.length) n();
        pr.forEach(function (s, i) { later(i * 260, function () { walk(s, a.x + WON.end[i % 3][0], a.y + WON.end[i % 3][1], 150, n); }); }); }, 9000);
      /* C: the guards scatter, Ryo runs back to her (camera on both), then the pair pose (a closer shot) holds through the line */
      var C = pair(function (fin) { if (!a) { fin(); return; } c2Face(r, a.x, a.y); shot([r, a], 1.7, 700, 0.4); later(450, function () { G.forEach(function (s, i) { walk(s, s.x + (i - 1) * 260, s.y - 140 - i * 40, 230, function () { s.el.style.transition = 'opacity .4s'; s.el.style.opacity = '0'; }); });
        walk(r, a.x - 34, a.y + 8, 260, function () { free(a); var p = poseEl('pair_help', (r.x + a.x) / 2, a.y + 8, r.k || 1, 0, 0); if (p) { r.el.style.visibility = 'hidden'; a.el.style.visibility = 'hidden'; STG.held.push(r, a); frames(p, [0, 1, 0, 1], 380); shot([r, a], 2.1, 800, 0.36); } later(1000, fin); }); }); }, 9000);
      return [F(function (go) { setup(); var fin = once(function () { shot([r, a], 1.3, 700, 0.4); later(800, go); }); later(900, fin); })].concat(ins(L, [[/The last guard on Ryo/, A[0]], [/The last guard on Ryo/, A[1], 1], [/Behind him, a sound/, B[0]], [/Behind him, a sound/, B[1], 1], [/He was always ten steps away/, C[0]], [/He was always ten steps away/, C[1], 1]])); }
    if (won) return wonBranch();
    /* lost branch: Ryo is pinned on the right and goes down first; Aoi is ~250px away at the far end with one guard on her; then the pair walk over to her. Each beat starts as its line appears (the action plays under the text); the next row waits for it to finish. */
    var P1 = pair(function (fin) { var s = STG.npcs[STG.npcs.length - 1] || g2; hitReact(r, s || r, function () { lie(1); try { wShake(); } catch (e) {} if (a) bark(a, 'Ryo!'); later(700, fin); }); }, 3500);
    var P2 = pair(function (fin) { var pr = STG.npcs.slice(-2).filter(function (x) { return x && x.el; }); if (!a) { fin(); return; } var n = both(pr.length || 1, function () { G = G.concat(pr).slice(0, 3); guardsHit(function () { later(1400, fin); }); }); if (!pr.length) n(); pr.forEach(function (s, i) { walk(s, a.x + (i ? 44 : -6), a.y + (i ? -10 : 34), 170, n); }); }, 9000);
    return [F(function (go) { setup(); var fin = once(function () { shot([r, a], 1.2, 700); later(800, go); }); var pr = [npc('bouncer', r.x + 100, r.y - 8), npc('c2_hustler', r.x + 112, r.y + 22)].filter(Boolean);
        var n = both(pr.length || 1, fin); pr.forEach(function (s, i) { walk(s, r.x + 40, r.y + (i ? 18 : -14), 170, n); }); if (!pr.length) n(); later(4000, fin); })].concat(ins(L, [[/A hard hit\. Ryo hits the ground/, P1[0]], [/A hard hit\. Ryo hits the ground/, P1[1], 1],
      [/Then they turn on her/, P2[0]], [/Then they turn on her/, P2[1], 1]])); };
  function kneelNpc(s) { var id = s.el && s.el.dataset.who; if (id && IMG[id + '_kn'] && typeof frameBg === 'function') { s.el.style.backgroundImage = 'url(' + IMG[id + '_kn'] + ')'; frameBg(s.el, id + '_kn', 2, 0, s.el.offsetWidth, s.el.offsetHeight); } }

  /* ---------- 5. the gym wakes: a cot, Ryo lies on it and sits up into the scene, Aoi sits with her sword across her knees, Genji in the doorway (backlit) / at the ropes ---------- */
  var COT = [1060, 560], SEAT = [960, 590], BAG = [1000, 430];
  function cotOn() { var e = poseEl('cot', COT[0], COT[1], 1, 0, 0, COT[1] - 40); return e; }
  function ryoCot(fr) { var r = W.ryo; if (!r) return null; lieOff(); r.x = COT[0] - 10; r.y = COT[1] - 6; place(r, 0); var sc = SPH * (r.k || 1) / 256; var e = r._stg; if (!e) { e = poseEl('ryo_situp', COT[0] - 6, COT[1] - 62 * sc, r.k || 1, fr, 0, COT[1] - 20); if (e) { r.el.style.visibility = 'hidden'; r._stg = e; STG.held.push(r); var f0 = e.fr, by = e.wy, bz = COT[1] - 20; e.fr = function (f, rw) { f0(f, rw); if (e.wx != null) e.at(e.wx, by + ((f | 0) === 2 ? 24 * sc : 0), bz); }; } } else e.fr(fr, 0); return e; } /* the half-raised frame (2) is drawn high on its sheet; drop it 24 sheet px so his seat stays on the mattress instead of floating */
  function flipEl(e, j, k) { var m = SM[j]; if (!e || !m) return e; var sc = SPH * (k || 1) / 256; e.style.transformOrigin = (m.ax * sc).toFixed(1) + 'px 0'; e.flipped = 1; var z = (parseInt(e.style.zIndex, 10) || 100) - 100; e.at(e.wx, e.wy, z); return e; } /* mirror a pose about its anchor so she faces the cot */
  function aoiSit(j, fr) { var a = W.aoi; if (!a) return null; a.x = SEAT[0]; a.y = SEAT[1]; place(a, 0); return flipEl(hold(a, j || 'aoi_seat', fr || 0, 0), j || 'aoi_seat', a.k || 1); }
  function sitUp2(go, to) { var e = W.ryo && W.ryo._stg; if (!e) { go(); return; } var L2 = to === 1 ? [0, 1, 2] : [2, 1, 0]; frames(e, L2, 260, go); } /* tries to sit up: lifts to the half-raised frame (2), settles back */
  function sitUp(go, to) { var e = W.ryo && W.ryo._stg; if (!e) { go(); return; } var L2 = to === 1 ? [0, 1] : to === 0 ? [1, 0] : [0, 1, 2, 3]; frames(e, L2, 300, go); }
  function standFromCot(go) { var r = W.ryo; free(r); STG.held = STG.held.filter(function (s) { return s !== r; }); r.x = COT[0] - 90; r.y = COT[1] + 26; r.dir = 0; animWalk(r, 0); place(r, 0); go && go(); }
  function genjiTo(x, y, face, go) { var g = typeof g38G === 'function' ? g38G() : null; if (!g) { if (go) go(); return; } walk(g, x, y, 120, function () { if (face) c2Face(g, face[0], face[1]); if (go) go(); }); }
  function backlight(on1) { var g = typeof g38G === 'function' ? g38G() : null, old = document.getElementById('ch2sGl'); if (old) old.remove(); if (!on1 || !g) return; var h = host(); var o = document.createElement('i'); o.id = 'ch2sGl'; o.className = 'ch2sGlow'; var w = SPH * 1.6;
    o.style.width = w + 'px'; o.style.height = (w * 1.3) + 'px'; o.style.transform = 'translate3d(' + (g.x - w / 2) + 'px,' + (g.y - w * 1.15) + 'px,0)'; o.style.zIndex = 100 + Math.round(g.y) - 2; h.appendChild(o); STG.els.push(o); }
  function wakeSet(withSit) { stgClear(); cotOn(); ryoCot(0); if (withSit !== false) aoiSit('aoi_seat', 0); }
  /* the first visible frame after the black must already be the cot scene: the world camera is snapped onto the cast (no slide while the fade lifts) */
  function snapCam() { var g = typeof g38G === 'function' ? g38G() : null; W.camFocus = [W.ryo, W.aoi, g].filter(Boolean); try { camera(true); } catch (e) {} }
  /* STG.wake3Pre runs in threeDays' fadeBlack mid (under the black), so the cot, Ryo, Aoi, the bowl and Genji at his bag are all there from the first visible frame */
    STG.wake3Pre = function () { wakeSet(); STG.bowl = poseEl('bowl', COT[0] - 120, COT[1] + 8, 1, 0, 0); var g = typeof g38G === 'function' ? g38G() : null; if (g) { g.x = BAG[0]; g.y = BAG[1]; place(g, 0); c2Face(g, BAG[0] + 40, BAG[1] - 60); } snapCam(); STG.w3pre = 1; return true; };
  STG.wakeEnf = function (L) { STG.pre = function () { wakeSet(); var g = typeof g38G === 'function' ? g38G() : null; if (g) { g.x = COT[0] + 95; g.y = COT[1] + 34; place(g, 0); c2Face(g, COT[0], COT[1]); } snapCam(); };
    return [F(function (go) { if (STG.pre) { STG.pre(); STG.pre = null; } go(); })].concat(ins(L, [
      [/Ryo tries to sit up\. Genji presses/, function (go) { var g = typeof g38G === 'function' ? g38G() : null, gx = g ? g.x : 0, gy = g ? g.y : 0;
        /* plays under the narration line (go() at once): Ryo lifts, Genji steps in and presses him back down as the line is read */
        sitUp2(function () { later(350, function () { sitUp2(function () { if (g) walk(g, gx, gy, 70, function () { c2Face(g, COT[0], COT[1]); }); }, 0); }); }, 1);
        if (g) { later(200, function () { walk(g, gx - 30, gy - 12, 90, function () { c2Face(g, COT[0], COT[1]); }); }); } go(); }],
      [/He finishes the tape and stands/, function (go) { genjiTo(DOOR[0], DOOR[1] - 26, [COT[0], COT[1]], function () { backlight(1); go(); }); }]])); };
  STG.wakeBlk = function (L) { function pre() { wakeSet(false); aoiSit('aoi_wrap', 0); var g = typeof g38G === 'function' ? g38G() : null; if (g) { g.x = G38.ROPES.r[0]; g.y = G38.ROPES.r[1] + 40; place(g, 0); c2Face(g, SEAT[0], SEAT[1]); } snapCam(); } STG.pre = pre;
    return [F(function (go) { if (STG.pre) { STG.pre(); STG.pre = null; } go(); })].concat(ins(L, [
      [/He looks at Aoi, who is wrapping her own hand/, function (go) { var a = W.aoi; if (a && a._stg) frames(a._stg, [0, 1, 2], 260); sitUp(go); }],
      [/Genji picks up the tape/, function (go) { genjiTo(COT[0] + 95, COT[1] + 34, COT, function () { later(400, function () { genjiTo(G38.ROPES.r[0], G38.ROPES.r[1] + 40, null, go); }); }); }]])); };
  /* the three-day wake (CH2BAN threeDays -> FFF_FC.wake): rows go into FC.wakeLines' two halves */
  STG.wake3 = function (P2) { var night = function (on1) { var n = document.getElementById('ch2sNight'); if (on1 && !n) { n = document.createElement('div'); n.id = 'ch2sNight'; document.body.appendChild(n); } else if (!on1 && n) { n.style.opacity = '0'; later(800, function () { try { n.remove(); } catch (e) {} }); } };
    var set = F(function (go) { if (STG.w3pre) { STG.w3pre = 0; go(); return; } wakeSet(); var b = poseEl('bowl', COT[0] - 120, COT[1] + 8, 1, 0, 0); STG.bowl = b; genjiTo(BAG[0], BAG[1], [BAG[0] + 40, BAG[1] - 60], go); });
    var A = ins(P2.a, [[/Night\. Ryo is at the gym door/, function (go) { night(1); var r = W.ryo; sitUp(function () { standFromCot(); walk(r, DOOR[0], DOOR[1] - 24, 90, function () { r.dir = 0; animWalk(r, 0); place(r, 0); go(); }); }); }],
      [/^<p class="dim">Aoi finds him there/, function (go) { var a = W.aoi; free(a); walk(a, DOOR[0] + 46, DOOR[1] - 54, 110, function () { c2Face(a, W.ryo.x, W.ryo.y); go(); }); }],
      [/She walks him back to the cot/, function (go) { var r = W.ryo, a = W.aoi, n = both(2, function () { ryoCot(0); aoiSit('aoi_seat', 0); go(); }); walk(r, COT[0] - 60, COT[1] + 20, 80, n); walk(a, SEAT[0] + 30, SEAT[1] + 10, 80, n); }],
      [/A day passes\. The light changes/, function (go) { night(0); later(500, go); }],
      [/Ryo throws the blanket off/, function (go) { sitUp(go); }],
      [/The sound of the bag stops/, function (go) { genjiTo(G38.ROPES.r[0], G38.ROPES.r[1], null, function () { var g = g38G(); if (g) { g.dir = 1; try { animWalk(g, 0); } catch (e) { waddle(g, 0, Math.PI); } place(g, 0); } go(); }); }]]);
    var B = ins(P2.b, [[/^<p class="dim">Genji turns around at last/, function (go) { var g = typeof g38G === 'function' ? g38G() : null; if (g) c2Face(g, COT[0], COT[1]); later(300, go); }],
      [/Ryo stands\. He wobbles/, function (go) { var r = W.ryo, a = W.aoi; standFromCot(); var x0 = r.x; [6, -5, 3, 0].forEach(function (d, i) { later(140 * (i + 1), function () { r.x = x0 + d; place(r, 0); }); }); free(a); walk(a, r.x - 40, r.y + 4, 150, function () { c2Face(a, r.x, r.y); c2Face(r, a.x, a.y); go(); }); }]]);
    return { a: [set].concat(A), b: B, fb: P2.fb }; };
  /* ---------- 6. in-world '!' over the person to talk to: the game's own white side-quest marker (<i class="qmark sqw">!</i>, as on Genji at lesson time) ---------- */
  function mk(s, on1, hi) { /* hi: the NPC also wears a 'Talk' tag bubble at head height, so the '!' sits above it instead of under it */ if (!s || !s.el) return; var m = s.el.querySelector('.qmark[data-stg]'); if (!on1) { if (m) m.remove(); return; } if (s.el.querySelector('.qmark:not([data-stg])')) return; if (!m) { m = document.createElement('i'); m.className = 'qmark sqw'; m.dataset.stg = 1; m.textContent = '!'; m.style.color = '#fff'; if (hi) m.style.top = '-56px'; s.el.appendChild(m); } }
  function stgMarks() { if (!on()) return; var S = c2S(), e = S.e || {}, st = step(), busy = !!(W.cut || W.chbBusy);
    /* a refresh that lands mid-cutscene (the noodle-cart plant, a street clash) clears the marks; re-check once the scene ends (one short timer while busy, nothing when idle) */
    if (busy) { if (!STG.mkT) STG.mkT = setTimeout(function () { STG.mkT = 0; try { stgMarks(); } catch (eR) {} }, 500); } else if (STG.mkT) { clearTimeout(STG.mkT); STG.mkT = 0; }
    mk(spr('hbVend'), !busy && st === 0 && !e.hbV, 1); mk(spr('hbLook'), !busy && st === 0 && !e.hbL, 1); mk(spr('hbEnf'), !busy && st === 1 && !e.hbE); mk(spr('hbG1'), !busy && st === 2 && !e.hbB); mk(spr('hbBan'), !busy && st === 3 && !e.banL1);
    var g = typeof g38G === 'function' ? g38G() : null; if (g) mk(g, !busy && typeof CQ !== 'undefined' && S.qa === CQ.arrive && !e.genji && c2Room() === 'gym'); }
  STG.marks = stgMarks;
  /* CH2STG_END */
