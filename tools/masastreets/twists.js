  /* MINATO-SO: Over the Washing Lines (the balcony route). Stairwell doors glint teal; up there Ryo is out of every ground cone, lamp and ear
     (only a layer:'up' man sees him). Taps hop node to node (a finite slide), tap the stair door to come down, tap an unaware man under the
     balcony to drop: a short code-painted drop (crouch on the rail, vault, fall with the shadow growing, land with dust + a hit flash) into
     the normal Alley Cat (ambStrike 'tap','back'). No new takedown, no always-on loop: the slide and the drop are finite rAF runs. */
  function msCss2() { if (document.getElementById('mscss2')) return; var st = document.createElement('style'); st.id = 'mscss2'; st.textContent = [
    '.msshd{position:absolute;left:0;top:0;width:34px;height:12px;margin:-6px 0 0 -17px;border-radius:50%;background:rgba(0,0,0,.45);pointer-events:none;z-index:59}',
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
    function goUp(s) { var a = A(); if (!a || UP || MOV || a.busy()) return; a.evw('ms:up:' + s.id); a.snd('swish', 0.25); fade(function () { setUp(NODE[s.node]); }); }
    function goDown(s) { var a = A(); if (!UP || MOV) return; a.evw('ms:down:' + s.id); a.snd('swish', 0.25); fade(function () { setUp(null); var r = W.ryo; r.x = s.ground[0]; r.y = s.ground[1]; place(r, 0); aoiTo(s.ground[0], s.ground[1] + 14); }); }
    function hop(to) { var a = A(), fr = UP; if (!fr || MOV || fr.links.indexOf(to.id) < 0) return false; MOV = 1; a.evw('ms:hop:' + fr.id + ':' + to.id);
      var r = W.ryo, d = Math.hypot(to.at[0] - fr.at[0], to.at[1] - fr.at[1]), dur = Math.min(4000, d / 150 * 1000), t0 = performance.now();
      (function st() { if (!UP || !inRm()) { MOV = 0; return; } var u = Math.min(1, (performance.now() - t0) / dur); r.x = fr.at[0] + (to.at[0] - fr.at[0]) * u; r.y = fr.at[1] + (to.at[1] - fr.at[1]) * u; r.v = 0; W.path = []; place(r, 0); aoiTo(r.x, r.y + 16);
        if (u < 1) requestAnimationFrame(st); else { MOV = 0; UP = to; W.tagSig = ''; a.evw('ms:at:' + to.id); } })(); return true; }
    function inRm() { var a = A(); return !!(a && a.inRoom()); }
    function under(f) { return UP && Math.hypot(f.s.x - UP.at[0], f.s.y - UP.at[1]) <= T.dropR; }
    function drop(f) { var a = A(), r = W.ryo, e = r.el, n = UP; if (!n || DROP || MOV) return; DROP = 1; MOV = 1; a.evw('ms:drop:' + f.key);
      var tx = f.s.x - Math.cos(f.fa) * 26, ty = f.s.y - Math.sin(f.fa) * 26, sh = document.createElement('div'); sh.className = 'msshd'; layer.appendChild(sh);
      var t0 = performance.now(), D0 = 500, x0 = r.x, y0 = r.y; e.style.scale = '1 .82'; e.style.translate = '0 4px'; a.snd('swish', 0.4);
      (function st() { var t = performance.now() - t0;
        if (!inRm()) { cl(); return; }
        if (t < 120) { sh.style.transform = 'translate3d(' + x0 + 'px,' + y0 + 'px,0) scale(.5)'; sh.style.opacity = '.25'; requestAnimationFrame(st); return; }
        if (t < 400) { var u = (t - 120) / 280, h = 34 * (1 - u) + 16 * Math.sin(Math.PI * u); r.x = x0 + (tx - x0) * u; r.y = y0 + (ty - y0) * u; place(r, 0);
          e.style.scale = '1 1'; e.style.translate = '0 ' + (-h).toFixed(1) + 'px'; sh.style.transform = 'translate3d(' + r.x.toFixed(1) + 'px,' + r.y.toFixed(1) + 'px,0) scale(' + (0.45 + 0.55 * u).toFixed(2) + ')'; sh.style.opacity = (0.25 + 0.6 * u).toFixed(2); requestAnimationFrame(st); return; }
        if (!st.l) { st.l = 1; r.x = tx; r.y = ty; place(r, 0); e.style.translate = '0 2px'; e.style.scale = '1.06 .9'; sh.remove();
          var du = document.createElement('div'); du.className = 'msdust'; du.style.left = tx + 'px'; du.style.top = ty + 'px'; layer.appendChild(du);
          var fl = document.createElement('div'); fl.className = 'msflash'; fl.style.left = f.s.x + 'px'; fl.style.top = (f.s.y - 40) + 'px'; layer.appendChild(fl);
          later(420, function () { du.remove(); fl.remove(); }); }
        if (t < D0) { requestAnimationFrame(st); return; }
        cl(); setUp(null); aoiTo(tx - 20, ty + 14);
        if (a.alive(f) && !a.busy()) { a.evw('ms:land:' + f.key); a.evw('ac:' + f.key + ':drop'); ambStrike(f, 'tap', 'back'); } })();
      function cl() { DROP = 0; MOV = 0; e.style.scale = ''; e.style.translate = ''; try { sh.remove(); } catch (e2) {} } }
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
