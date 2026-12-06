  function angD(a, b) { var d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
  function segHit(x0, y0, x1, y1, r) { /* segment vs rect (Liang-Barsky) */ var dx = x1 - x0, dy = y1 - y0, p = [-dx, dx, -dy, dy], q = [x0 - r[0], r[2] - x0, y0 - r[1], r[3] - y0], u0 = 0, u1 = 1;
    for (var i = 0; i < 4; i++) { if (p[i] === 0) { if (q[i] < 0) return false; } else { var t = q[i] / p[i]; if (p[i] < 0) { if (t > u1) return false; if (t > u0) u0 = t; } else { if (t < u0) return false; if (t < u1) u1 = t; } } } return true; }
  function segNear(x0, y0, x1, y1, c, r) { var dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((c[0] - x0) * dx + (c[1] - y0) * dy) / L)) : 0; if (t < 0.04 || t > 0.96) return false; return Math.hypot(x0 + dx * t - c[0], y0 + dy * t - c[1]) < r; }
  function inRect(x, y, r) { return x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]; }
  function twCss() { if (document.getElementById('jstwcss')) return; var st = document.createElement('style'); st.id = 'jstwcss'; st.textContent = [
    /* Rush Hour: top-down code-painted buses / vans, headlight tells, traffic lights, the entry bus */
    '.jsveh{position:absolute;left:0;top:0;pointer-events:none;will-change:transform;border-radius:10px;box-shadow:0 8px 12px rgba(0,0,0,.55),inset 0 0 0 2px #17141a}',
    '.jsveh>i{position:absolute;left:12%;right:12%;border-radius:4px;background:repeating-linear-gradient(180deg,#9fc4d8 0 16px,#2a3440 16px 19px);box-shadow:inset 0 0 0 1.5px #17141a}',
    '.jsveh>b{position:absolute;left:8%;right:8%;height:7%;border-radius:4px;background:#1c2230;box-shadow:inset 0 0 0 1.5px #17141a}',
    '.jsveh>u{position:absolute;width:16%;height:9px;border-radius:50%;background:#fff6c0;box-shadow:0 0 14px 6px rgba(255,240,170,.55)}',
    '.jsveh>s{position:absolute;width:14%;height:6px;border-radius:3px;background:#e0303e;box-shadow:0 0 8px 3px rgba(224,48,62,.5)}',
    '.jsglow{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,rgba(255,240,170,.7),rgba(255,240,170,0));opacity:0;transition:opacity .3s}.jsglow.on{opacity:1}',
    '.jstl{position:absolute;width:12px;height:30px;margin:-30px 0 0 -6px;pointer-events:none;border-radius:4px;background:#1c1f26;box-shadow:inset 0 0 0 1.5px #0d0e12,0 3px 4px rgba(0,0,0,.5)}',
    '.jstl>i{position:absolute;left:3px;width:6px;height:6px;border-radius:50%;background:#333840}.jstl>i:nth-child(1){top:3px}.jstl>i:nth-child(2){top:12px}.jstl>i:nth-child(3){top:21px;background:#3ad36a;box-shadow:0 0 8px 3px rgba(58,211,106,.55)}',
    '.jstl.red>i:nth-child(3){background:#333840;box-shadow:none}.jstl.red>i:nth-child(1){background:#ff3a3a;box-shadow:0 0 10px 4px rgba(255,58,58,.7)}',
    '#jsBusIn{position:absolute;inset:0;z-index:5200;pointer-events:none;overflow:hidden}#jsBusIn>div{position:absolute;top:34%;left:-120%;width:120%;height:34%;border-radius:22px;background:linear-gradient(#3a8a66,#2f7a5a 70%,#1f5a40);box-shadow:inset 0 0 0 4px #17141a,0 20px 30px rgba(0,0,0,.6);animation:jsBus 1.35s cubic-bezier(.45,0,.55,1) forwards}',
    '#jsBusIn>div>i{position:absolute;top:12%;height:38%;width:13%;border-radius:6px;background:linear-gradient(#bfe0f0,#7aa6c0);box-shadow:inset 0 0 0 3px #17141a}#jsBusIn>div>b{position:absolute;bottom:-9%;width:12%;height:26%;border-radius:50%;background:#1a1a1e;box-shadow:inset 0 0 0 5px #3a3a40}',
    '@keyframes jsBus{to{transform:translateX(200%)}}',
    /* Neon Flicker: live neon signs over the art, the dark veil */
    '.jsneon{position:absolute;pointer-events:none;font:900 21px/1 system-ui,sans-serif;letter-spacing:.06em;white-space:nowrap;transition:opacity .08s}',
    '.jspool{position:absolute;pointer-events:none;border-radius:50%;mix-blend-mode:screen;transition:opacity .08s}.jspool.off{opacity:0}.jspool.buzz{animation:jsBz .12s steps(2) infinite}',
    '.jsneon.v{writing-mode:vertical-rl;text-orientation:upright;letter-spacing:.02em}',
    '.jsneon.off{opacity:.08}.jsneon.buzz{animation:jsBz .12s steps(2) infinite}@keyframes jsBz{0%{opacity:1}100%{opacity:.25}}',
    '.jsveil{position:absolute;left:0;top:0;pointer-events:none;background:#05040a;opacity:0;transition:opacity .09s}',
    '.jsveil.wake{animation:jsWake 1.3s steps(1) forwards}@keyframes jsWake{0%{opacity:1}30%{opacity:1}36%{opacity:.35}44%{opacity:.95}52%{opacity:.2}60%{opacity:.8}70%{opacity:0}100%{opacity:0}}',
    /* Camera Rounds: rooftop camera boxes + their sweeping cones */
    '.jscam{position:absolute;width:20px;height:14px;margin:-7px 0 0 -10px;pointer-events:none;border-radius:3px;background:#2a2e36;box-shadow:inset 0 0 0 1.5px #0d0e12,0 2px 3px rgba(0,0,0,.6)}',
    '.jscam>i{position:absolute;right:-5px;top:3px;width:7px;height:8px;border-radius:2px;background:#151820}.jscam>b{position:absolute;left:3px;top:3px;width:4px;height:4px;border-radius:50%;background:#ff3030;box-shadow:0 0 6px 2px rgba(255,48,48,.7);animation:jsRec 1.2s steps(2) infinite}',
    '@keyframes jsRec{50%{opacity:.2}}',
    '.jscone{position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 50%;background:radial-gradient(farthest-side at 0 50%,rgba(170,220,255,.30),rgba(170,220,255,.06));will-change:transform}',
    '.jscone.jsh{background:radial-gradient(farthest-side at 0 50%,rgba(255,80,80,.5),rgba(255,80,80,.1))}'
  ].join('\n'); document.head.appendChild(st); }
  /* CHUO-DŌRI: Rush Hour. One clock (paused while something owns the screen). Vehicles enter on a schedule (T.sched, T.cycle s), headlight glow
     T.tell s before; each drives its lane end to end at T.speed px/s. A vehicle between a Suit and Ryo blinds that Suit (sight line vs its rect).
     A vehicle holds at the stop line while Ryo stands on a crosswalk. The traffic lights turn red one by one in the takeover transition. */
  TW.rush = function (D, ns) {
    var T = D.twist, H = D.street.h, tc = 0, wb = false, V = [], GL = [], TL = [], ph0 = '', lastU = -1, red = 0;
    function A() { return ns.api; }
    function rect(v) { return [v.x - v.w / 2, v.y - v.len / 2, v.x + v.w / 2, v.y + v.len / 2]; }
    function mk(kind, lane) { var K = T.kinds[kind], L = T.lanes[lane], v = { kind: kind, lane: lane, dir: L.dir, len: K.len, w: K.w, x: (L.x0 + L.x1) / 2, y: L.dir > 0 ? -K.len / 2 - 10 : H + K.len / 2 + 10 };
      var e = el('jsveh'), win = K.len > 200 ? '<i style="top:12%;bottom:12%"></i>' : '<i style="top:30%;bottom:10%"></i>';
      e.innerHTML = win + '<b style="top:4%"></b><u style="left:12%;top:-3px"></u><u style="right:12%;top:-3px"></u><s style="left:10%;bottom:-2px"></s><s style="right:10%;bottom:-2px"></s>';
      e.style.width = K.w + 'px'; e.style.height = K.len + 'px'; e.style.background = 'linear-gradient(90deg,' + K.col + ',' + K.roof + ' 50%,' + K.col + ')'; v.el = e; V.push(v); draw(v); evg('rush:' + kind + ':' + (L.dir > 0 ? 's' : 'n')); return v; }
    function draw(v) { v.el.style.transform = 'translate3d(' + (v.x - v.w / 2).toFixed(1) + 'px,' + (v.y - v.len / 2).toFixed(1) + 'px,0)' + (v.dir > 0 ? ' rotate(180deg)' : ''); v.el.style.zIndex = String(100 + Math.round(v.y + v.len / 2)); }
    function held(v, dy) { var r = W.ryo; if (!r) return false; var on = T.walks.filter(function (w) { return inRect(r.x, r.y, w); }); if (!on.length) return false;
      var f0 = v.dir > 0 ? v.y + v.len / 2 : v.y - v.len / 2, f1 = f0 + dy, b = v.dir > 0 ? v.y - v.len / 2 : v.y + v.len / 2;
      return on.some(function (w) { return v.dir > 0 ? (f1 >= w[1] - 26 && b < w[1]) : (f1 <= w[3] + 26 && b > w[3]); }); }
    function chipF(s) { chip('<b>RUSH HOUR</b><i class="' + (s === 'cover' ? 'jsh' : '') + '">' + (s === 'cover' ? 'BUS \u00b7 walk' : s === 'tell' ? 'headlights' : 'traffic') + '</i>'); }
    function cover() { var r = W.ryo, a = A(); if (!r || !a) return false; return a.live().some(function (f) { return V.some(function (v) { return segHit(f.s.x, f.s.y - 20, r.x, r.y - 8, rect(v)); }); }); }
    ns.vehicles = function () { return V.map(function (v) { return { kind: v.kind, lane: v.lane, y: Math.round(v.y), r: rect(v).map(Math.round) }; }); };
    ns.clock = function (t) { if (t != null) { tc = t; lastU = -1; } return tc; };
    ns.spawn = function (kind, lane, y) { var v = mk(kind, lane); if (y != null) { v.y = y; draw(v); } return v; }; /* test harness */
    ns.cover = cover;
    function busIn() { var w = document.getElementById('world'); if (!w || document.getElementById('jsBusIn')) return; var o = document.createElement('div'); o.id = 'jsBusIn';
      o.innerHTML = '<div><i style="left:6%"></i><i style="left:22%"></i><i style="left:38%"></i><i style="left:54%"></i><i style="left:70%"></i><b style="left:12%"></b><b style="left:76%"></b></div>'; w.appendChild(o); evg('rush:busin'); later(1500, function () { o.remove(); }); }
    return {
      pop: function () { twCss(); tc = 0; wb = false; V = []; ph0 = ''; lastU = -1; red = 0; busIn();
        GL = T.lanes.map(function (L) { var g = el('jsglow'); g.style.left = ((L.x0 + L.x1) / 2) + 'px'; g.style.top = (L.dir > 0 ? 10 : H - 10) + 'px'; g.style.zIndex = '90'; return g; });
        TL = T.lights.map(function (p) { var e = el('jstl', '<i></i><i></i><i></i>'); e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; e.style.zIndex = String(100 + p[1]); return e; }); chipF('traffic'); },
      leave: function () { V = []; GL = []; TL = []; },
      blind: function (f) { var r = W.ryo; if (!r) return false; for (var i = 0; i < V.length; i++) if (segHit(f.s.x, f.s.y - 20, r.x, r.y - 8, rect(V[i]))) return true; return false; },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { ph0 = 'end'; chip(''); TL.forEach(function (e, i) { later(120 + i * 380, function () { e.classList.add('red'); }); }); evg('rush:lights:red'); } return; }
        if (a.busy() || W.wsSeen || a.grace() > 0) { wb = true; return; }
        if (wb) { wb = false; }
        tc += dt; var u = tc % T.cycle, tell = false;
        T.sched.forEach(function (q) { var tt = (q.t - T.tell + T.cycle) % T.cycle;
          if (lastU >= 0 && ((lastU < q.t && u >= q.t) || (lastU > u && (q.t <= u || q.t > lastU)))) mk(q.kind, q.lane);
          var dd = (q.t - u + T.cycle) % T.cycle; if (dd > 0 && dd < T.tell) { tell = true; if (GL[q.lane]) GL[q.lane].classList.add('on'); } });
        if (!tell) GL.forEach(function (g) { g.classList.remove('on'); });
        lastU = u;
        for (var i = V.length - 1; i >= 0; i--) { var v = V[i], dy = v.dir * T.speed * dt; if (held(v, dy)) { if (!v.hold) { v.hold = 1; evg('rush:hold'); } continue; } v.hold = 0; v.y += dy; draw(v);
          if ((v.dir > 0 && v.y - v.len / 2 > H + 20) || (v.dir < 0 && v.y + v.len / 2 < -20)) { try { v.el.remove(); } catch (e) {} V.splice(i, 1); } }
        var st = cover() ? 'cover' : tell ? 'tell' : 'traffic'; if (st !== ph0) { ph0 = st; chipF(st); } }
    };
  };
  /* EAST SIDE STREET: Neon Flicker. One clock over T.cycle s; inside each T.dark window the signs cut out (the alley goes dark, every cone x T.k);
     T.tell s before, they buzz and stutter. Entry: the veil flickers off under the first sign. */
  TW.flicker = function (D, ns) {
    var T = D.twist, tc = 0, wb = false, VEIL = null, SG = [], ph0 = '', lastC = 0;
    function A() { return ns.api; }
    function phaseAt(t) { var u = t % T.cycle; for (var i = 0; i < T.dark.length; i++) { var w = T.dark[i]; if (u >= w[0] && u < w[1]) return 'dark'; if (u >= w[0] - T.tell && u < w[0]) return 'buzz'; } return 'lit'; }
    function apply(ph) { var a = A(); if (!a) return; ns.rngK = ph === 'dark' ? T.k : 1; a.live().forEach(function (f) { try { a.coneSize(f); a.coneDraw(f); } catch (e) {} });
      if (VEIL) VEIL.style.opacity = ph === 'dark' ? String(T.veil) : '0'; SG.forEach(function (e) { e.classList.toggle('off', ph === 'dark'); e.classList.toggle('buzz', ph === 'buzz'); }); }
    function chipF(ph) { chip('<b>NEON</b><i class="' + (ph === 'dark' ? 'jsh' : '') + '">' + (ph === 'dark' ? 'DARK \u00b7 move' : ph === 'buzz' ? 'buzzing' : 'lit') + '</i>'); }
    var FP = null; ns.force = function (v) { FP = v || null; ph0 = FP || ''; if (FP) { apply(FP); chipF(FP); } }; /* test harness: 'dark' | 'lit' | null = clock */
    ns.phase = function () { return ph0; }; ns.clock = function (t) { if (t != null) { tc = t; ph0 = ''; } return tc; };
    return {
      pop: function () { twCss(); tc = 0; wb = false; ph0 = ''; ns.rngK = 1;
        VEIL = el('jsveil'); VEIL.style.width = D.street.w + 'px'; VEIL.style.height = D.street.h + 'px'; VEIL.style.zIndex = '3000'; VEIL.classList.add('wake'); later(1400, function () { if (VEIL) VEIL.classList.remove('wake'); });
        SG = T.signs.map(function (g) { var e = el('jsneon' + (g[4] === 'v' ? ' v' : '')); e.textContent = g[2]; e.style.left = g[0] + 'px'; e.style.top = g[1] + 'px'; e.style.zIndex = '3001';
          e.style.color = 'rgb(' + g[3] + ')'; e.style.textShadow = '0 0 4px rgb(' + g[3] + '),0 0 12px rgba(' + g[3] + ',.8),0 0 22px rgba(' + g[3] + ',.5)'; e.style.transform = 'translate(-50%,-50%)'; return e; });
        T.signs.forEach(function (g) { var p = el('jspool'), r = g[4] === 'v' ? 150 : 210, x = g[0] + (g[4] !== 'v' ? 0 : g[0] < D.street.w / 2 ? 70 : -70), y = g[1] + (g[4] === 'v' ? 0 : 70); /* the colour each sign throws on the wet street */
          p.style.left = (x - r) + 'px'; p.style.top = (y - r) + 'px'; p.style.width = p.style.height = (2 * r) + 'px'; p.style.zIndex = '96'; p.style.background = 'radial-gradient(closest-side,rgba(' + g[3] + ',.34),rgba(' + g[3] + ',.12) 55%,rgba(' + g[3] + ',0))'; SG.push(p); });
        evg('flicker:wake'); chipF('lit'); },
      leave: function () { var a = A(); ns.rngK = 1; if (a) a.MEN.forEach(function (f) { try { a.coneSize(f); a.coneDraw(f); } catch (e) {} }); VEIL = null; SG = []; },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { ph0 = 'end'; apply('lit'); chip(''); } return; }
        if (a.busy() || W.wsSeen || a.grace() > 0) { wb = true; return; }
        if (wb) { wb = false; tc = 0; }
        tc += dt; var ph = FP || phaseAt(tc);
        if (ph !== ph0) { ph0 = ph; apply(ph); chipF(ph); evg('flicker:' + ph); if (ph === 'buzz') { try { a.snd('ui', 0.18); } catch (e) {} } } }
    };
  };
  /* NORTH-EAST BLOCKS: Camera Rounds. Each rooftop camera eases between angles a0..a1 (period per, offset off). Ryo inside a camera's cone (range,
     half-angle, line of sight, not hidden) for T.see s = the nearest Suit is called (a normal front fight from that Suit's zone). */
  TW.cams = function (D, ns) {
    var T = D.twist, tc = 0, wb = false, EL = [], SEEN = [], ph0 = '', HOT = [];
    function A() { return ns.api; }
    function angOf(c, t) { return c.a0 + (c.a1 - c.a0) * (0.5 - 0.5 * Math.cos(2 * Math.PI * (t + c.off) / c.per)); }
    function sees(c, a, t) { var r = W.ryo; if (!r) return false; var dx = r.x - c.at[0], dy = (r.y - 8) - c.at[1], d = Math.hypot(dx, dy); if (d > c.rng) return false;
      if (Math.abs(angD(Math.atan2(dy, dx), angOf(c, t))) > c.ang * Math.PI / 180) return false; if (a.hidden()) return false; var lx = c.at[0] + dx / d * 16, ly = c.at[1] + dy / d * 16; return a.losOk(lx, ly, r.x, r.y - 8); } /* the lens sits on the wall face: sight starts 16px out */
    function drawCone(i, t) { var c = T.cams[i], e = EL[i]; if (!e) return; var h = 2 * c.rng * Math.tan(c.ang * Math.PI / 180);
      var an = angOf(c, t); e.cone.style.transform = 'translate3d(' + c.at[0] + 'px,' + (c.at[1] - h / 2).toFixed(1) + 'px,0) rotate(' + an.toFixed(3) + 'rad)'; e.box.style.transform = 'rotate(' + an.toFixed(2) + 'rad)'; }
    function nearest() { var a = A(), r = W.ryo, best = null, bd = 1e9; a.live().forEach(function (f) { var d = Math.hypot(f.s.x - r.x, f.s.y - r.y); if (d < bd) { bd = d; best = f; } }); return best; }
    var FA = null, MU = false; ns.force = function (v) { FA = v; }; ns.mute = function (v) { MU = !!v; }; /* test harness: mute = cameras never call a Suit */ /* test harness: freeze every camera at its a0 (true) or a1 (false) end; null = clock */
    function tOf(c) { return FA == null ? tc : (FA ? -c.off : c.per / 2 - c.off); }
    ns.ang = function (i) { return angOf(T.cams[i], tOf(T.cams[i])); }; ns.sees = function (i) { var a = A(); return a ? sees(T.cams[i], a, tOf(T.cams[i])) : false; };
    ns.clock = function (t) { if (t != null) { tc = t; } return tc; };
    function chipF(h) { chip('<b>CAMERAS</b><i class="' + (h ? 'jsh' : '') + '">' + (h ? '\u25cf REC \u00b7 move' : 'sweeping') + '</i>'); }
    return {
      pop: function () { twCss(); tc = 0; wb = false; ph0 = ''; SEEN = T.cams.map(function () { return 0; }); HOT = T.cams.map(function () { return false; });
        EL = T.cams.map(function (c) { var box = el('jscam', '<i></i><b></b>'), cone = el('jscone'), h = 2 * c.rng * Math.tan(c.ang * Math.PI / 180);
          box.style.left = c.at[0] + 'px'; box.style.top = c.at[1] + 'px'; box.style.zIndex = '2600'; box.style.transform = 'rotate(' + ((c.a0 + c.a1) / 2).toFixed(3) + 'rad)';
          cone.style.width = c.rng + 'px'; cone.style.height = h + 'px'; cone.style.zIndex = '95'; cone.style.clipPath = 'polygon(0 50%,100% 0,100% 100%)'; return { box: box, cone: cone }; });
        T.cams.forEach(function (c, i) { drawCone(i, tOf(c)); }); chipF(false); },
      leave: function () { EL = []; },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { ph0 = 'end'; EL.forEach(function (e) { e.cone.style.opacity = '0'; }); chip(''); } return; }
        if (a.busy() || W.wsSeen || a.grace() > 0) { wb = true; return; }
        if (wb) { wb = false; SEEN = SEEN.map(function () { return 0; }); }
        if (FA == null) tc += dt; var any = false;
        T.cams.forEach(function (c, i) { var t = tOf(c); drawCone(i, t); var v = sees(c, a, t);
          if (v !== HOT[i]) { HOT[i] = v; EL[i].cone.classList.toggle('jsh', v); if (v) evg('cam:hot:' + i); }
          SEEN[i] = v ? SEEN[i] + dt : 0; if (v) any = true;
          if (v && !MU && SEEN[i] >= T.see && !a.busy() && !W.wsSeen) { SEEN[i] = 0; var f = nearest(); if (f) { evg('cam:spot:' + i + ':' + f.key); try { a.snd('ui', 0.4); } catch (e) {} a.spotted(f, 'camera'); } } });
        var st = any ? 'rec' : 'sweep'; if (st !== ph0) { ph0 = st; chipF(any); } }
    };
  };
  /* THE NEON STRIP: The Queue. T.n gamers stand in T.slots places from the club door down the street (x = T.x, every T.gap px), with gaps.
     Every T.step s the whole line shuffles forward one place (T.walk s of walking); the head goes in at the door and a new gamer joins the tail.
     A Suit's sight line that passes within T.r px of a body in the line is blocked (crowd cover). */
  TW.queue = function (D, ns) {
    var T = D.twist, tc = 0, wb = false, P = [], ph0 = '', mv = 0, nx = 0, look = 0;
    function A() { return ns.api; }
    function sy(k) { return T.y0 + k * T.gap; }
    var OCC = [0, 1, 2, 4, 5, 6, 8, 9, 11, 12, 13, 14];
    function spawn(slot) { var a = A(), id = T.folk[look++ % T.folk.length], k = (a && a.CFG && a.CFG.chK) || 1, s = null;
      try { s = c2Npc(id, T.x, sy(slot), -Math.PI / 2); s.el.classList.add('wsnpc', 'jsq'); s.el.style.pointerEvents = 'none'; s.k = k; s.el.style.width = (SPW * k) + 'px'; s.el.style.height = (SPH * k) + 'px'; place(s, 0); waddle(s, 0, -Math.PI / 2); } catch (e) { evg('err:queue:' + (e && e.message)); }
      return s ? { s: s, slot: slot, y0: sy(slot), y1: sy(slot) } : null; }
    function body(p) { return [p.s.x, p.s.y - 22 * (p.s.k || 1)]; }
    ns.line = function () { return P.map(function (p) { return p.slot; }); }; ns.bodies = function () { return P.map(function (p) { return [Math.round(p.s.x), Math.round(p.s.y)]; }); };
    ns.clock = function (t) { if (t != null) tc = t; return tc; };
    var FQ = null; ns.force = function (v) { FQ = v; }; /* test harness: true = hold the line still */
    function chipF(m) { chip('<b>THE QUEUE</b><i class="' + (m ? 'jsh' : '') + '">' + (m ? 'MOVING \u00b7 move' : 'waiting') + '</i>'); }
    function shuffle() { var a = A(); evg('queue:step'); mv = T.walk;
      P.forEach(function (p) { p.y0 = p.s.y; p.slot -= 1; p.y1 = sy(Math.max(0, p.slot)); });
      var head = P.filter(function (p) { return p.slot < 0; }); head.forEach(function (p) { p.gone = 1; p.y1 = T.door[1]; });
      later(Math.round(T.walk * 1000) + 60, function () { head.forEach(function (p) { try { p.s.el.style.transition = 'opacity .3s'; p.s.el.style.opacity = '0'; later(320, function () { try { p.s.el.remove(); } catch (e) {} }); } catch (e) {} });
        P = P.filter(function (p) { return !p.gone; }); var tail = P.length ? Math.max.apply(null, P.map(function (p) { return p.slot; })) : -1;
        head.forEach(function () { tail = Math.min(T.slots - 1, tail + (nx++ % 3 === 2 ? 2 : 1)); var q = spawn(tail); if (q) { q.s.el.style.opacity = '0'; q.s.el.style.transition = 'opacity .35s'; void q.s.el.offsetWidth; q.s.el.style.opacity = '1'; P.push(q); } }); });
      try { a.snd('step', 0.12); } catch (e) {} }
    return {
      pop: function () { tc = 0; wb = false; ph0 = ''; mv = 0; nx = 0; look = 0; P = []; OCC.slice(0, T.n).forEach(function (k) { var q = spawn(k); if (q) P.push(q); }); chipF(false); evg('queue:pop:' + P.length); },
      leave: function () { P = []; },
      blind: function (f) { var r = W.ryo; if (!r) return false; for (var i = 0; i < P.length; i++) { if (P[i].gone) continue; if (segNear(f.s.x, f.s.y - 20, r.x, r.y - 8, body(P[i]), T.r * (P[i].s.k || 1))) return true; } return false; },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { ph0 = 'end'; chip(''); } return; }
        if (mv > 0) { mv = Math.max(0, mv - dt); var u = 1 - mv / T.walk; P.forEach(function (p) { var ny = p.y0 + (p.y1 - p.y0) * u, d = Math.abs(ny - p.s.y); if (p.gone) p.s.x = T.x + (T.door[0] - T.x) * u; p.s.y = ny; place(p.s, 0); waddle(p.s, mv > 0 ? d : 0, p.gone ? Math.atan2(T.door[1] - p.y0, T.door[0] - T.x) : -Math.PI / 2); }); }
        if (a.busy() || W.wsSeen || a.grace() > 0) { wb = true; return; }
        if (wb) { wb = false; tc = 0; }
        if (FQ) return;
        tc += dt; if (tc >= T.step) { tc -= T.step; shuffle(); }
        var st = mv > 0 ? 'mv' : 'wait'; if (st !== ph0) { ph0 = st; chipF(mv > 0); } }
    };
  };
