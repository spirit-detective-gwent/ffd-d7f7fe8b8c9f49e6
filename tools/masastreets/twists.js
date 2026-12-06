  /* MINATO-SO: Over the Washing Lines (the balcony route). Stairwell doors glint teal; up there Ryo is out of every ground cone, lamp and ear
     (only a layer:'up' man sees him). Taps hop node to node (a finite slide), tap the stair door to come down, tap an unaware man under the
     balcony to drop: a short code-painted drop (crouch on the rail, vault, fall with the shadow growing, land with dust + a hit flash) into
     the normal Alley Cat (ambStrike 'tap','back'). No new takedown, no always-on loop: the slide and the drop are finite rAF runs. */
  function msCss2() { if (document.getElementById('mscss2')) return; var st = document.createElement('style'); st.id = 'mscss2'; st.textContent = [
    '.msshd{position:absolute;left:0;top:0;width:34px;height:12px;margin:-6px 0 0 -17px;border-radius:50%;background:rgba(0,0,0,.45);pointer-events:none;z-index:59}',
    '.msring{position:absolute;width:30px;height:12px;margin:-6px 0 0 -15px;border-radius:50%;border:2px solid rgba(232,220,196,.8);box-shadow:0 0 6px rgba(232,220,196,.4);pointer-events:none;z-index:8999;animation:msRing .5s ease-out forwards}@keyframes msRing{from{transform:scale(.4);opacity:.95}to{transform:scale(3.4,2.6);opacity:0}}',
    '.msdust{position:absolute;width:70px;height:26px;margin:-13px 0 0 -35px;border-radius:50%;pointer-events:none;z-index:9000;background:radial-gradient(closest-side,rgba(220,206,180,.85),rgba(200,186,160,.35) 60%,rgba(200,186,160,0));animation:msDust .38s ease-out forwards}',
    '@keyframes msDust{0%{transform:scale(.3);opacity:.9}100%{transform:scale(1.7);opacity:0}}',
    '.msflash{position:absolute;width:90px;height:90px;margin:-45px 0 0 -45px;pointer-events:none;z-index:9001;background:radial-gradient(closest-side,rgba(255,255,255,.95),rgba(255,240,200,.5) 40%,rgba(255,230,180,0));animation:msFlash .22s ease-out forwards}',
    '@keyframes msFlash{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.25);opacity:0}}',
    '.msup{filter:drop-shadow(0 0 3px rgba(150,255,200,.75))}'
  ].join('\n'); document.head.appendChild(st); }
  TW.levels = function (D, ns) {
    var T = D.twist, UP = null, MOV = 0, DROP = 0, NODE = {}; T.nodes.forEach(function (n) { NODE[n.id] = n; });
    function A() { return ns.api; }
    function stairOf(nid) { return T.stairs.filter(function (s) { return s.node === nid; })[0]; }
    function aoiTo(x, y) { try { if (W.aoi) { W.aoi.x = x; W.aoi.y = y; W.aoi.path = []; place(W.aoi, 0); } } catch (e) {} }
    function setUp(n) { UP = n; var r = W.ryo; try { r.el.classList.toggle('msup', !!n); } catch (e) {} if (n) { r.x = n.at[0]; r.y = n.at[1]; W.path = []; r.v = 0; place(r, 0); aoiTo(n.at[0], n.at[1] + 16); chip('<b>UPSTAIRS</b>'); } else chip(''); W.tagSig = ''; }
    function fade(fn) { var r = W.ryo, e = r && r.el; MOV = 1; if (e) { e.style.transition = 'opacity .16s'; e.style.opacity = '0'; }
      later(170, function () { fn(); if (e) e.style.opacity = '1'; later(180, function () { if (e) { e.style.transition = ''; e.style.opacity = ''; } MOV = 0; }); }); }
    function goUp(s) { var a = A(); if (!a || UP || MOV || a.busy()) return; a.evw('ms:up:' + s.id); a.snd('swish', 0.25); try { poseBuild(1, function () {}); poseBuild(-1, function () {}); } catch (ew) {} fade(function () { setUp(NODE[s.node]); }); }
    function goDown(s) { var a = A(); if (!UP || MOV) return; a.evw('ms:down:' + s.id); a.snd('swish', 0.25); fade(function () { setUp(null); var r = W.ryo; r.x = s.ground[0]; r.y = s.ground[1]; place(r, 0); aoiTo(s.ground[0], s.ground[1] + 14); }); }
    function hop(to) { var a = A(), fr = UP; if (!fr || MOV || fr.links.indexOf(to.id) < 0) return false; MOV = 1; a.evw('ms:hop:' + fr.id + ':' + to.id);
      var r = W.ryo, d = Math.hypot(to.at[0] - fr.at[0], to.at[1] - fr.at[1]), dur = Math.min(4000, d / 150 * 1000), t0 = performance.now();
      /* Erik t1461u: the hop used to set x/y directly with his idle frame, so he slid (backwards too). Now it is a real walk: facing from the direction of travel, the 8-frame walk cycle advanced by the distance covered, footsteps included. */
      (function st() { if (!UP || !inRm()) { MOV = 0; r.moving = false; return; } var u = Math.min(1, (performance.now() - t0) / dur), ox = r.x, oy = r.y; r.x = fr.at[0] + (to.at[0] - fr.at[0]) * u; r.y = fr.at[1] + (to.at[1] - fr.at[1]) * u; r.v = 0; W.path = [];
        var dx = r.x - ox, dy = r.y - oy, mv = Math.hypot(dx, dy); if (mv > 0.05) r.dir = faceDir(r.dir, dx, dy); r.moving = u < 1 && mv > 0; r.run = false; r.lean = 0; animWalk(r, mv); aoiTo(r.x, r.y + 16);
        if (u < 1) requestAnimationFrame(st); else { MOV = 0; r.moving = false; animWalk(r, 0); UP = to; W.tagSig = ''; a.evw('ms:at:' + to.id); } })(); return true; }
    function inRm() { var a = A(); return !!(a && a.inRoom()); }
    function under(f) { return UP && Math.hypot(f.s.x - UP.at[0], f.s.y - UP.at[1]) <= T.dropR; }
    /* dedicated drop poses (Erik t1456u): re-posed from the equipped outfit's OWN painted sheets (<act>_kn kneel frames, <act>_jog stride frame), cut per frame on a canvas, cached; no new art files */
    var PZ = {};
    function poseSrc(k) { try { return IMG[(SAVE.act || 'ryo') + '_' + k]; } catch (e) { return null; } }
    /* painted poses (paint/ryo_drop.py -> gen/ryo_drop_default.webp: A crouch | B leap | C three-point landing): the DEFAULT outfit only; every other outfit falls back to the re-posed kn/jog frames below */
    var PAINT = { img: null, ready: 0 };
    function defaultOutfit() { try { return (SAVE.act || 'ryo') === 'ryo' && !ofEq('ryo'); } catch (e) { return false; } }
    function paintBuild(face, cb) { if (!window.FFF_MS_PAINTPOSES) return false; /* painted set (paint/ryo_drop.py) is OFF by default (Erik t1461u): every outfit uses the re-posed frames below */ var src = ART && ART._ryo && ART._ryo.drop; if (!src || !defaultOutfit()) return false; var id = 'paint|' + face;
      if (PZ[id]) { cb(PZ[id]); return true; }
      function slice() { var o = {}; ['crouch', 'leap', 'land'].forEach(function (k, i) { var cv = document.createElement('canvas'); cv.width = 208; cv.height = 272; var g = cv.getContext('2d'); if (face < 0) { g.translate(208, 0); g.scale(-1, 1); } g.drawImage(PAINT.img, i * 208, 0, 208, 272, 0, 0, 208, 272); o[k] = cv.toDataURL(); }); PZ[id] = o; cb(o); }
      if (PAINT.ready) { slice(); return true; }
      if (!PAINT.img) { PAINT.img = new Image(); PAINT.img.onload = function () { PAINT.ready = 1; (PAINT.q || []).forEach(function (f) { f(); }); PAINT.q = []; }; PAINT.img.src = src; }
      (PAINT.q = PAINT.q || []).push(slice); return true; }
    function poseBuild(face, cb) { if (paintBuild(face, cb)) return; var kS = poseSrc('kn'), jS = poseSrc('jog'), rS = poseSrc('rdy'), wS = poseSrc('walk'); if (!kS || !jS || !rS || !wS) { cb(null); return; } var id = kS + '|' + jS + '|' + rS + '|' + face; if (PZ[id]) { cb(PZ[id]); return; }
      var k = new Image(), j = new Image(), r = new Image(), w = new Image(), n = 0; function go() { if (++n < 4) return; try { var row = face < 0 ? 1 : 2, o = {};
          /* alpha-bbox of a cell drawn through a transform: [top, bottom, left, right] in cell px */
          function box(cv) { var d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, t = 1e9, b = -1, l = 1e9, rr = -1; for (var y = 0; y < cv.height; y++) for (var x = 0; x < cv.width; x++) if (d[(y * cv.width + x) * 4 + 3] > 40) { if (y < t) t = y; if (y > b) b = y; if (x < l) l = x; if (x > rr) rr = x; } return b < 0 ? null : [t, b, l, rr]; }
          function draw(img, c, rr, rot, sx, sy, dx, dy) { var cv = document.createElement('canvas'); cv.width = 208; cv.height = 272; var g = cv.getContext('2d'); g.translate(104 + dx, 252 + dy); g.rotate(rot * Math.PI / 180); g.scale(sx, sy); g.drawImage(img, c * 208, rr * 272, 208, 272, -104, -252, 208, 272); return cv; }
          /* the walk sprite's own standing figure is the reference: every pose is normalised so its visible height is THAT x f (Erik t1462u: no shrinking in the air, <=5% squash) and its feet sit on the walk sprite's baseline, centred in the cell (3 passes of measure + correct) */
          var wb = (function () { var cv = document.createElement('canvas'); cv.width = 208; cv.height = 272; cv.getContext('2d').drawImage(w, 0, 0, 208, 272, 0, 0, 208, 272); return box(cv); })(), TH = wb ? wb[1] - wb[0] + 1 : 190, FB = wb ? wb[1] : 259;
          function cell(img, c, rot, f, sq) { sq = sq || 1; var sc = 1, dx = 0, dy = 7, cv = null; for (var p = 0; p < 4; p++) { cv = draw(img, c, row, rot, sc * sq, sc, dx, dy); var bb = box(cv); if (!bb) break; sc *= TH * f / (bb[1] - bb[0] + 1); dx += 104 - (bb[2] + bb[3]) / 2; dy += FB - bb[1]; } return cv.toDataURL(); }
          /* A: coiled (ready-stance frame, ~3% squash, leaning in); B: the stride frame (jacket flare) leaning into the fall, full height; C: kneel frame brought to standing height, 5% squash with a touch of spread */
          o.crouch = cell(r, 0, face * 8, 0.99, 1.02); o.leap = cell(j, 3, face * 14, 1.0, 1); o.land = cell(k, 2, face * 10, 0.97, 1.04); PZ[id] = o; cb(o); } catch (e) { cb(null); } }
      k.onload = go; j.onload = go; r.onload = go; w.onload = go; k.onerror = j.onerror = r.onerror = w.onerror = function () { cb(null); }; k.src = kS; j.src = jS; r.src = rS; w.src = wS; }
    ns.poseSheet = function (face) { return new Promise(function (res) { poseBuild(face || 1, res); }); };
    function drop(f) { var a = A(), r = W.ryo, e = r.el, n = UP; if (!n || DROP || MOV) return; DROP = 1; MOV = 1; a.evw('ms:drop:' + f.key);
      var K = D.scale || 1, tx = f.s.x - Math.cos(f.fa) * 26 * K, ty = f.s.y - Math.sin(f.fa) * 26 * K, sh = document.createElement('div'); sh.className = 'msshd'; layer.appendChild(sh);
      var t0 = performance.now(), D0 = 900, x0 = r.x, y0 = r.y; e.style.scale = '1 1'; e.style.translate = '0 0'; a.snd('swish', 0.4);
      var pz = null, pe = null, pcur = ''; poseBuild(tx >= x0 ? 1 : -1, function (o) { pz = o; });
      function pose(k2) { if (!pz) return; if (!pe) { pe = e.cloneNode(false); pe.classList.add('mspose'); var cs = getComputedStyle(e), sc = (parseFloat(e.style.backgroundSize.split(' ')[1]) || 0) / 1088 || (parseFloat(cs.height) / 252), bw = parseFloat(cs.width), bh = parseFloat(cs.height); pe.style.backgroundSize = (208 * sc) + 'px ' + (272 * sc) + 'px'; pe.style.backgroundPosition = ((bw - 208 * sc) / 2).toFixed(2) + 'px ' + ((bh - 272 * sc) / 2).toFixed(2) + 'px'; pe.style.backgroundRepeat = 'no-repeat'; e.parentNode.insertBefore(pe, e.nextSibling); e.style.visibility = 'hidden'; }
        if (pcur !== k2) { pcur = k2; pe.style.backgroundImage = 'url(' + pz[k2] + ')'; pe.dataset.p = k2; } pe.style.transform = e.style.transform; pe.style.translate = e.style.translate; pe.style.scale = e.style.scale; pe.style.zIndex = e.style.zIndex; }
      pose('crouch');
      (function st() { var t = performance.now() - t0;
        if (!inRm()) { cl(); return; }
        if (t < 200) { pose('crouch'); sh.style.transform = 'translate3d(' + x0 + 'px,' + y0 + 'px,0) scale(' + (0.5 * K) + ')'; sh.style.opacity = '.25'; requestAnimationFrame(st); return; }
        if (t < 780) { var ft = (t - 200) / 580, u = ft < 0.7 ? ft / 0.7 * 0.8 : 0.8 + (ft - 0.7) / 0.3 * 0.2, h = 34 * (1 - u) + 16 * Math.sin(Math.PI * u); r.x = x0 + (tx - x0) * u; r.y = y0 + (ty - y0) * u; place(r, 0);
          e.style.scale = '1 1'; e.style.translate = '0 ' + (-h).toFixed(1) + 'px'; pose('leap'); sh.style.transform = 'translate3d(' + r.x.toFixed(1) + 'px,' + r.y.toFixed(1) + 'px,0) scale(' + ((0.45 + 0.55 * u) * K).toFixed(2) + ')'; sh.style.opacity = (0.25 + 0.6 * u).toFixed(2); requestAnimationFrame(st); return; }
        if (!st.l) { st.l = 1; r.x = tx; r.y = ty; place(r, 0); e.style.translate = '0 2px'; e.style.scale = '1 1'; pose('land'); sh.remove();
          var du = document.createElement('div'); du.className = 'msdust'; du.style.left = tx + 'px'; du.style.top = ty + 'px'; layer.appendChild(du);
          var fl = document.createElement('div'); fl.className = 'msflash'; fl.style.left = f.s.x + 'px'; fl.style.top = (f.s.y - 40) + 'px'; layer.appendChild(fl);
          var rg = document.createElement('div'); rg.className = 'msring'; rg.style.left = tx + 'px'; rg.style.top = ty + 'px'; layer.appendChild(rg);
          later(520, function () { du.remove(); fl.remove(); rg.remove(); });
          try { var wp = layer.parentNode; if (wp && wp.animate) wp.animate([{ translate: '0 0' }, { translate: '-4px 3px' }, { translate: '4px -2px' }, { translate: '-2px 1px' }, { translate: '0 0' }], { duration: 180, easing: 'ease-out' }); } catch (e3) {} }
        if (t < D0) { requestAnimationFrame(st); return; }
        cl(); setUp(null); aoiTo(tx - 20, ty + 14);
        if (a.alive(f) && !a.busy()) { a.evw('ms:land:' + f.key); a.evw('ac:' + f.key + ':drop'); ambStrike(f, 'tap', 'back'); } })();
      function cl() { DROP = 0; MOV = 0; e.style.scale = ''; e.style.translate = ''; e.style.visibility = ''; try { if (pe) pe.remove(); } catch (e4) {} try { sh.remove(); } catch (e2) {} } }
    function near(x, y, p, R) { return Math.hypot(x - p[0], y - p[1]) <= R; }
    ns.up = function () { return UP ? UP.id : ''; };
    ns.goUp = function (sid) { var s = T.stairs.filter(function (q) { return q.id === sid; })[0]; if (s) goUp(s); };
    ns.hopTo = function (nid) { return NODE[nid] ? hop(NODE[nid]) : false; };
    ns.moving = function () { return !!MOV; };
    return {
      pop: function () { msCss2(); UP = null; MOV = 0; DROP = 0; },
      leave: function () { if (UP) setUp(null); UP = null; MOV = 0; DROP = 0; chip(''); try { W.ryo.el.classList.remove('msup'); } catch (e) {} },
      tick: function () { if (!UP) return; var a = A(); if (a && (a.ST().st === 'done' || a.seq())) { setUp(null); return; } if (MOV) return; var r = W.ryo; if (r.x !== UP.at[0] || r.y !== UP.at[1] || (W.path && W.path.length)) { r.x = UP.at[0]; r.y = UP.at[1]; W.path = []; r.v = 0; try { W.stv = null; } catch (e) {} place(r, 0); } },
      blind: function (f) { return !!(UP || DROP) && f.p.layer !== 'up'; },
      deaf: function () { return !!(UP || DROP); },
      strike: function (f) { if (!UP) return false; if (under(f)) drop(f); return true; },
      tags: function (out, id) {
        if (!UP) { T.stairs.forEach(function (s) { out.push({ key: id + ':ms_s_' + s.id, lab: 'Stairs', silent: 1, obj: s.door, x: s.ground[0], y: s.ground[1] - 70, ax: s.ground[0], ay: s.ground[1], R: 40, walkUp: true, vm: false, fn: function () { goUp(s); } }); }); return out; }
        var o = out.filter(function (t) { var m = /:ws_ac_(.+)$/.exec(t.key); if (!m) return false; var f = A().live().filter(function (q) { return q.key === m[1]; })[0]; return f && under(f); });
        var s = stairOf(UP.id); if (s) o.push({ key: id + ':ms_d_' + s.id, lab: 'Down', silent: 1, x: UP.at[0], y: UP.at[1] - 70, ax: UP.at[0], ay: UP.at[1], R: 40, vm: false, fn: function () { goDown(s); } });
        return o; },
      tap: function (x, y) { if (!UP) return null; if (MOV) return true; var a = A();
        var f = a.live().filter(function (q) { return Math.abs(x - q.s.x) < 34 && y > q.s.y - 70 && y < q.s.y + 16; })[0];
        if (f) { if (under(f) && a.acOk(f)) drop(f); else a.evw('ms:tap:nodrop:' + f.key); return true; }
        var s = stairOf(UP.id); if (s && (inR2(s.door, x, y, 18) || near(x, y, UP.at, 30))) { goDown(s); return true; }
        var best = null; UP.links.forEach(function (k) { var n = NODE[k]; if (near(x, y, n.at, 60) && (!best || Math.hypot(x - n.at[0], y - n.at[1]) < Math.hypot(x - best.at[0], y - best.at[1]))) best = n; });
        if (best) { hop(best); return true; }
        a.evw('ms:tap:up:none'); return true; },
      glints: function (G) { var a = A(); if (!a || a.seq() || a.ST().st === 'done') return false;
        if (!UP) { T.stairs.forEach(function (s) { G.at(s.door[2] - 4, s.door[1] + 6, 'bond', 'ms:s:' + s.id); G.at(s.door[0] + 4, (s.door[1] + s.door[3]) / 2, 'bond', 'ms:s2:' + s.id); }); return false; }
        UP.links.forEach(function (k) { var n = NODE[k]; G.at(n.at[0] + 6, n.at[1] - 10, 'bond', 'ms:n:' + k); });
        var s = stairOf(UP.id); if (s) G.at(s.door[2] - 4, s.door[1] + 6, 'bond', 'ms:s:' + s.id); return true; }
    };
  };
  function inR2(r, x, y, m) { return x >= r[0] - m && x <= r[2] + m && y >= r[1] - m && y <= r[3] + m; }
  /* one-shot synth tones on the game's own audio context + sfx volume (horn, beeper) */
  function msTone(spec) { try { var A = AU.st; if (!A || !A.ctx || A.sfxOn === false) return; var c = A.ctx, t = c.currentTime, v0 = A.sfxVol == null ? 1 : A.sfxVol;
    spec.forEach(function (n) { var o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), s = t + (n.at || 0); o.type = n.type || 'sawtooth'; o.frequency.setValueAtTime(n.f, s); lp.type = 'lowpass'; lp.frequency.value = n.lp || 700;
      g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, (n.v || 0.08) * v0), s + 0.08); g.gain.setValueAtTime(Math.max(0.0002, (n.v || 0.08) * v0), s + n.d - 0.15); g.gain.exponentialRampToValueAtTime(0.0001, s + n.d);
      o.connect(lp); lp.connect(g); g.connect(A.master || c.destination); o.start(s); o.stop(s + n.d + 0.05); }); } catch (e) {} }
  /* SOUTH QUAY: Fog Tide. One analytic clock (paused when something owns the screen): clear -> thicken -> fog -> thin. Sight range and hearing
     radius follow the fog (rngK + CFG hear radii from their base), cones resize only while easing (<= 10 Hz). Foghorn 1.5 s before it thickens. */
  TW.fog = function (D, ns) {
    var T = D.twist, tc = T.start, H0 = null, VEIL = null, k0 = '', lastC = 0, horned = -1, fq = 0;
    function A() { return ns.api; }
    function amt(t) { var c = t % T.cycle; if (c < T.thick) return 0; if (c < T.thick + T.easeIn) return (c - T.thick) / T.easeIn; if (c < T.thin) return 1; return Math.max(0, 1 - (c - T.thin) / T.easeOut); }
    function stepK(t) { var c = t % T.cycle; return c < T.thick ? 'clear' : c < T.thick + T.easeIn ? 'ease' : c < T.thin ? 'fog' : 'ease'; }
    function lerp(a, b, u) { return a + (b - a) * u; }
    function apply(u, force) { var a = A(); if (!a) return; var L = T.levels; ns.rngK = lerp(L.clear.sight, L.fog.sight, u); var hk = lerp(L.clear.hear, L.fog.hear, u);
      if (H0) { a.CFG.hearR = H0.hearR * hk; a.CFG.closeR = H0.closeR * hk; a.CFG.walkR = H0.walkR * hk; }
      var now = performance.now(); if (force || now - lastC > 100) { lastC = now; a.live().forEach(function (f) { try { a.coneSize(f); a.coneDraw(f); } catch (e) {} }); }
      if (VEIL) VEIL.style.opacity = (L.fog.veil * u).toFixed(3); }
    function chipF(k) { chip('<b>FOG</b><i class="' + (k === 'clear' ? 'hot' : '') + '">\u25cf</i><i class="' + (k === 'ease' ? 'hot' : '') + '">\u25cf</i><i class="' + (k === 'fog' ? 'hot' : '') + '">\u25cf</i>'); }
    function horn() { var a = A(); a.evw('ms:quay:horn'); msTone([{ f: 98, d: 1.1, v: 0.09, lp: 520 }, { f: 73, d: 1.3, v: 0.09, lp: 480, at: 1.15 }]);
      try { var hl = el('mshorn'); hl.style.left = T.horn.light[0] + 'px'; hl.style.top = T.horn.light[1] + 'px'; later(1300, function () { hl.remove(); }); } catch (e) {} }
    ns.clock = function (t) { if (t != null) { tc = t; k0 = ''; } return tc; };
    ns.fog = function () { return { k: stepK(tc), u: +amt(tc).toFixed(2), rngK: +(ns.rngK || 1).toFixed(2), hearR: A() ? Math.round(A().CFG.hearR) : 0 }; };
    return {
      pop: function () { var a = A(); tc = T.start; k0 = ''; horned = -1; H0 = { hearR: a.CFG.hearR, closeR: a.CFG.closeR, walkR: a.CFG.walkR };
        VEIL = el('msveil'); VEIL.style.width = D.street.w + 'px'; VEIL.style.height = D.street.h + 'px'; apply(amt(tc), true); chipF(stepK(tc)); },
      leave: function () { var a = A(); if (a && H0) { a.CFG.hearR = H0.hearR; a.CFG.closeR = H0.closeR; a.CFG.walkR = H0.walkR; } ns.rngK = 1; VEIL = null; chip(''); },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (k0 !== 'end') { k0 = 'end'; if (VEIL) { VEIL.style.transition = 'opacity 1.2s'; } apply(0, true); chip(''); a.evw('ms:quay:lift'); } return; }
        if (a.busy() || W.wsSeen || a.grace() > 0 || a.seq()) return;
        tc += dt; var u = amt(tc), k = stepK(tc), cyc = Math.floor(tc / T.cycle), c = tc % T.cycle;
        if (c >= T.thick - T.horn.lead && c < T.thick && horned !== cyc) { horned = cyc; horn(); }
        if (k !== k0) { k0 = k; chipF(k); a.evw('ms:quay:' + k); apply(u, true); }
        else if (k === 'ease' || Math.abs(u - fq) > 0.001) apply(u, false);
        fq = u; }
    };
  };
  /* DEPOT APPROACH: Wire Is Glass. Chain-link blocks walking but not sight (wires sit in block[] only). A lure across a wire walks the man round
     through his side's gate (and back the same way). The forklift shuttles a pallet stack along pen B (an analytic x; its rect is a live opaque
     rect), its beeper on the westbound leg masks footsteps near it. Floodlight towers light per Alert notch; the siren lamp blinks once per notch
     at the finale. No chip. */
  TW.wire = function (D, ns) {
    var T = D.twist, S = T.shuttle, tc = 0, FK = null, OR = null, TOW = [], SIR = null, H0 = null, bl = 0, k0 = '';
    var cyc = S.legs.reduce(function (a, l) { return a + l[1]; }, 0);
    function A() { return ns.api; }
    function at(t) { var c = t % cyc, x = S.x[0], acc = 0; for (var i = 0; i < S.legs.length; i++) { var L = S.legs[i]; if (c < acc + L[1]) { var u = (c - acc) / L[1];
          if (L[0] === 'E') return { x: S.x[0] + (S.x[1] - S.x[0]) * u, leg: 'E' }; if (L[0] === 'W') return { x: S.x[1] - (S.x[1] - S.x[0]) * u, leg: 'W' }; return { x: i === 1 ? S.x[1] : S.x[0], leg: 'pause' }; } acc += L[1]; } return { x: x, leg: 'pause' }; }
    function wireBetween(y0, y1) { return T.wires.filter(function (w) { return (y0 - w.y) * (y1 - w.y) < 0; })[0]; }
    function gateOf(w, x) { var best = null; w.gaps.forEach(function (g) { var gx = (g[0] + g[1]) / 2; if (!best || Math.abs(gx - x) < Math.abs(best - x)) best = gx; }); return best; }
    function fkSvg() { return '<svg width="64" height="96" viewBox="0 0 64 96"><rect x="7" y="2" width="50" height="50" rx="3" fill="#9a6c3e" stroke="#17141a" stroke-width="2.4"/><path d="M7 19H57M7 36H57" stroke="#6e4a28" stroke-width="2"/>' +
      '<rect x="18" y="52" width="4" height="10" fill="#5a5a60"/><rect x="42" y="52" width="4" height="10" fill="#5a5a60"/><rect x="10" y="60" width="44" height="34" rx="6" fill="#e8b830" stroke="#17141a" stroke-width="2.4"/>' +
      '<rect x="18" y="66" width="28" height="18" rx="3" fill="#2a2a32"/><circle cx="32" cy="74" r="6" fill="#c96a3a" stroke="#17141a" stroke-width="1.4"/><circle cx="32" cy="73" r="3.6" fill="#3a2a22"/><circle cx="52" cy="62" r="3" fill="#ff9a2a" class="msbcn"/></svg>'; }
    ns.clock = function (t) { if (t != null) tc = t; return tc; };
    ns.fork = function () { var p = at(tc); return { x: Math.round(p.x), leg: p.leg, rect: OR ? OR.slice() : null }; };
    return {
      pop: function () { var a = A(), K = D.scale || 1; tc = 0; k0 = ''; H0 = { hearR: a.CFG.hearR, closeR: a.CFG.closeR, walkR: a.CFG.walkR };
        OR = [0, S.y - S.size[1] / 2, 0, S.y + S.size[1] / 2]; var op = D.street.opaque; if (op.indexOf(OR) < 0) { for (var i = op.length - 1; i >= 0; i--) if (op[i]._fk) op.splice(i, 1); OR._fk = 1; op.push(OR); }
        FK = el('msfork', fkSvg()); var n = 0; try { n = a.alertN() | 0; } catch (e) {}
        TOW = T.towers.map(function (t) { var e = el('mstower' + (n >= t.on ? ' on' : '')); e.style.left = t.at[0] + 'px'; e.style.top = t.at[1] + 'px'; return e; });
        SIR = el('mssiren'); SIR.style.left = T.siren[0] + 'px'; SIR.style.top = T.siren[1] + 'px'; bl = 0; },
      leave: function () { var a = A(); if (a && H0) { a.CFG.hearR = H0.hearR; a.CFG.closeR = H0.closeR; a.CFG.walkR = H0.walkR; } FK = SIR = null; TOW = []; },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if ((s.st === 'done' || s.fin) && !bl && SIR) { bl = 1; var n = 0; try { n = Math.min(3, a.alertN() | 0); } catch (e) {} a.evw('ms:siren:' + n); if (n > 0) { SIR.style.setProperty('--n', n); SIR.classList.add('blink'); } }
        if (!(a.busy() || W.wsSeen || a.grace() > 0 || a.seq())) tc += dt;
        var p = at(tc), K = D.scale || 1, hw = S.size[0] / 2; OR[0] = p.x - hw; OR[2] = p.x + hw;
        if (FK) { FK.style.transform = 'translate3d(' + (p.x - 32 * K).toFixed(1) + 'px,' + (S.y - 26 * K).toFixed(1) + 'px,0) scale(' + K + ')' + (p.leg === 'W' ? '' : ''); FK.style.zIndex = 100 + S.y; FK.classList.toggle('back', p.leg === 'W'); }
        if (p.leg !== k0) { k0 = p.leg; if (p.leg === 'W') msTone([{ f: 1180, d: 0.22, v: 0.03, type: 'square', lp: 3000 }, { f: 1180, d: 0.22, v: 0.03, type: 'square', lp: 3000, at: 0.5 }, { f: 1180, d: 0.22, v: 0.03, type: 'square', lp: 3000, at: 1.0 }]); }
        var r = W.ryo, near = p.leg === 'W' && r && Math.hypot(r.x - p.x, r.y - S.y) < S.beep.r, hk = near ? S.beep.hearMul : 1;
        if (H0) { a.CFG.hearR = H0.hearR * hk; a.CFG.closeR = H0.closeR * hk; a.CFG.walkR = H0.walkR * hk; }
        /* lures across a wire go round through the gate on his side (there, and back the same way) */
        a.live().forEach(function (f) { var L = f.lure; if (!L) return;
          if (L.ph === 0 && !L.msG) { var w = wireBetween(f.s.y, L.to[1]); if (w) { L.msG = 1; L.msFin = L.to.slice(); var gx = gateOf(w, f.s.x); L.msGate = [gx, w.y + (f.s.y > w.y ? 18 : -18)]; L.msGate2 = [gx, w.y + (f.s.y > w.y ? -18 : 18)]; L.to = L.msGate; L.msSt = 1; a.evw('ms:lure:via:' + f.key); } }
          else if (L.msG && L.ph === 1 && L.msSt === 1) { L.ph = 0; L.to = L.msGate2; L.msSt = 2; }
          else if (L.msG && L.ph === 1 && L.msSt === 2) { L.ph = 0; L.to = L.msFin; L.msSt = 3; }
          else if (L.msG && L.ph === 2 && L.msSt === 3) { L.msSt = 4; L.ph = 0; L.to = L.msGate2; L.t = 0; L.msBack = 1; }
          else if (L.msBack && L.ph === 1 && L.msSt === 4) { L.ph = 0; L.to = L.msGate; L.msSt = 5; }
          else if (L.msBack && L.ph === 1 && L.msSt === 5) { L.ph = 2; L.msSt = 6; } });
      }
    };
  };
