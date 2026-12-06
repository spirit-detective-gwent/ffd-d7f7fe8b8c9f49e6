  /* UDON CORNER: Fryer Roar. The shop's vent fan roars T.roar s (steam puff = the tell, 0.8 s before), then is quiet T.quiet s.
     While it roars, every hearing radius (run, walk, close) drops to T.k (40%), so Ryo can walk past; quiet = full range. One analytic clock,
     paused while something owns the screen; restarts at "quiet" after a fight. */
  TW.fryer = function (D, ns) {
    var T = D.twist, tc = 0, ph0 = '', wb = false, PF = null, base = null;
    function A() { return ns.api; }
    function setK(k) { var a = A(); if (!a) return; var C = a.CFG; if (!base) base = { h: C.hearR, w: C.walkR, c: C.closeR }; C.hearR = base.h * k; C.walkR = base.w * k; C.closeR = base.c * k;
      a.MEN.forEach(function (f) { try { f.ring.style.width = f.ring.style.height = (2 * C.hearR) + 'px'; f.ring._tf = ''; a.coneDraw(f); } catch (e) {} }); }
    function chipF(st) { chip('<b>FRYER</b><i class="' + (st === 'roar' ? 'hot' : '') + '">' + (st === 'roar' ? 'ROAR \u00b7 walk' : st === 'tell' ? 'spinning up' : 'quiet') + '</i>'); }
    function phase(st) { ph0 = st; evg('fryer:' + st); chipF(st); var a = A();
      if (st === 'tell') { if (PF) { PF.classList.remove('on'); void PF.offsetWidth; PF.classList.add('on'); } }
      if (st === 'roar') { setK(T.k); try { a.snd('rumble', 0.25); } catch (e) {} }
      if (st === 'quiet') { setK(1); if (PF) PF.classList.remove('on'); } }
    ns.phase = function () { return ph0; };
    ns.clock = function (t) { if (t != null) { tc = t; ph0 = ''; } return tc; };
    return {
      pop: function () { tc = 0; ph0 = ''; wb = false; PF = el('gspuff', '<i></i><i></i><i></i>'); PF.style.left = T.vent[0] + 'px'; PF.style.top = T.vent[1] + 'px'; },
      leave: function () { setK(1); PF = null; ph0 = ''; },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { setK(1); chip(''); ph0 = 'end'; if (PF) PF.classList.remove('on'); } return; }
        if (a.busy() || W.wsSeen || a.grace() > 0) { if (!wb) { wb = true; } return; }
        if (wb) { wb = false; tc = 0; ph0 = ''; }
        tc += dt; var P = T.roar + T.quiet, u = tc % P, st = u < T.quiet - T.tell ? 'quiet' : u < T.quiet ? 'tell' : 'roar';
        if (st !== ph0) phase(st); }
    };
  };
  function angD(a, b) { var d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; }
  function twCss() { if (document.getElementById('gstwcss')) return; var st = document.createElement('style'); st.id = 'gstwcss'; st.textContent = [
    '.gsshut{position:absolute;pointer-events:none;transform-origin:50% 0;transition:transform .45s cubic-bezier(.5,0,.3,1);background:repeating-linear-gradient(180deg,#8d939c 0 3px,#5d636c 3px 5px);box-shadow:inset 0 0 0 1.5px #2a211c,0 2px 4px rgba(0,0,0,.5)}',
    '.gsshut.up{transform:scaleY(.07)}',
    '.gslamp{position:absolute;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;pointer-events:none;background:#4a4030;box-shadow:inset 0 0 0 1.5px #2a211c}',
    '.gslamp.tell{animation:gsLb .3s steps(2) infinite}.gslamp.up{background:#ffd23a;box-shadow:0 0 14px 6px rgba(255,210,58,.55),inset 0 0 0 1.5px #2a211c}',
    '@keyframes gsLb{0%{background:#ffd23a;box-shadow:0 0 12px 5px rgba(255,210,58,.5)}100%{background:#4a4030}}',
    '.gsrefl{position:absolute;pointer-events:none;transform-origin:0 50%;background:linear-gradient(90deg,rgba(190,220,255,.32),rgba(190,220,255,0));clip-path:polygon(0 50%,100% 0,100% 100%);transition:opacity .2s}',
    '.gsrefl.hot{background:linear-gradient(90deg,rgba(255,110,90,.5),rgba(255,110,90,0))}',
    '.gsdoor{position:absolute;pointer-events:none;border-radius:50%;box-shadow:inset 0 0 0 2px #2a211c}',
    '.gsdoor>i{position:absolute;left:50%;top:50%;width:100%;height:5px;margin:-2.5px 0 0 -50%;background:linear-gradient(90deg,#c9a24a,#e8f2ff 30%,#e8f2ff 70%,#c9a24a);box-shadow:0 0 0 1.5px #2a211c}',
    '.gsdoor>i:nth-child(2){transform:rotate(90deg)}.gsdoor.turn{animation:gsDr 1.5s linear}@keyframes gsDr{to{transform:rotate(90deg)}}'
  ].join('\n'); document.head.appendChild(st); }
  /* WEST SIDE STREET: Shutter Sale. Banks of roller shutters rise one at a time (bell + yellow lamp, T.tell s), stay up T.open s, roll down.
     A watcher stands in two of the shop fronts: while his shutter is down he is behind it (blind, no Alley Cat); up, he watches the lane
     through the open front with a narrow fixed cone, and can be taken from outside that cone. The decoy banks open on empty, lit shops. */
  TW.shutter = function (D, ns) {
    var T = D.twist, tc = 0, ph0 = '', wb = false, EL = [], st = [], FB = null;
    function A() { return ns.api; }
    function bankOf(f) { if (!f || !f.p) return -1; for (var i = 0; i < T.banks.length; i++) { var m = T.banks[i].man; if (m && Math.abs(f.p.x - m[0]) < 4 && Math.abs(f.p.y - m[1]) < 4) return i; } return -1; }
    function shut(f) { var b = bankOf(f); return b >= 0 && st[b] !== 'up'; }
    function chipF(s) { chip('<b>SHUTTERS</b><i class="' + (s === 'up' ? 'hot' : '') + '">' + (s === 'up' ? 'OPEN' : s === 'tell' ? 'bell' : 'shut') + '</i>'); }
    function apply() { var a = A(); if (!a) return; EL.forEach(function (e, i) { e.s.classList.toggle('up', st[i] === 'up'); e.l.className = 'gslamp' + (st[i] === 'up' ? ' up' : st[i] === 'tell' ? ' tell' : ''); });
      a.MEN.forEach(function (f) { var b = bankOf(f); if (b < 0) return; var hid = st[b] !== 'up'; try { f.cone.style.opacity = hid ? '0' : ''; f.ring.style.opacity = hid ? '0' : ''; f.s.el.style.filter = hid ? 'brightness(.35)' : ''; } catch (e) {} }); }
    function set(b, s) { var ch = false; for (var i = 0; i < T.banks.length; i++) { var v = i === b ? s : 'down'; if (st[i] !== v) { ch = true; st[i] = v; } } if (!ch) return; var a = A();
      if (s === 'tell') { try { a.snd('ui', 0.35); } catch (e) {} evg('shutter:tell:' + T.banks[b].id); }
      if (s === 'up') { try { a.snd('rumble', 0.2); } catch (e) {} evg('shutter:up:' + T.banks[b].id); }
      chipF(s); apply(); }
    ns.banks = function () { return st.slice(); };
    ns.force = function (b) { FB = b; ph0 = ''; }; /* test harness: hold one bank up (null = normal clock) */
    ns.clock = function (t) { if (t != null) { tc = t; } return tc; };
    return {
      pop: function () { twCss(); tc = 0; ph0 = ''; wb = false; st = T.banks.map(function () { return ''; }); EL = T.banks.map(function (b) { var r = b.r, s = el('gsshut'), l = el('gslamp');
          s.style.left = r[0] + 'px'; s.style.top = r[1] + 'px'; s.style.width = (r[2] - r[0]) + 'px'; s.style.height = (r[3] - r[1]) + 'px'; s.style.zIndex = String(100 + r[3] + 30);
          l.style.left = b.lamp[0] + 'px'; l.style.top = b.lamp[1] + 'px'; l.style.zIndex = String(100 + r[3] + 31); return { s: s, l: l }; }); set(-1, 'down'); chipF('down'); },
      leave: function () { EL = []; ph0 = ''; },
      blind: function (f) { return shut(f); },
      strike: function (f) { return shut(f); },
      tags: function (out) { var a = A(); if (!a) return out; return out.filter(function (t) { var m = /:ws_ac_(.+)$/.exec(t.key || ''); if (!m) return true; var f = a.MEN.filter(function (q) { return q.key === m[1]; })[0]; return !shut(f); }); },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { ph0 = 'end'; set(-1, 'down'); chip(''); } return; }
        if (a.busy() || W.wsSeen || a.grace() > 0) { wb = true; return; }
        if (wb) { wb = false; tc = 0; set(-1, 'down'); }
        if (FB != null) { if (ph0 !== 'F' + FB) { ph0 = 'F' + FB; set(FB, 'up'); } return; }
        tc += dt; var P = T.period, n = T.order.length, i = Math.floor(tc / P) % n, u = tc % P, b = T.order[i];
        var ph = u < T.tell ? 'tell' : u < T.tell + T.open ? 'up' : 'down'; var k = b + ':' + ph; if (k !== ph0) { ph0 = k; set(b, ph); } }
    };
  };
  /* HOTEL ROW: Mirror Glass + the revolving door. A cone that hits the hotel's glass front throws a second, dimmer cone back off the glass
     (reflection: same angle, the range that is left, at least 90). Ryo standing in a reflection, not hidden, for T.see s is spotted by
     that man. The revolving door turns every T.period s; while it is half-turned (T.turn s) it is a moving wall: any sight line through it is blind,
     and the glass behind it throws no reflection. */
  TW.mirror = function (D, ns) {
    var T = D.twist, tc = 0, turning = false, wb = false, RF = {}, SEEN = {}, DR = null, ph0 = '';
    function A() { return ns.api; }
    function segHit(x0, y0, x1, y1, r) { /* segment vs rect (Liang-Barsky) */ var dx = x1 - x0, dy = y1 - y0, p = [-dx, dx, -dy, dy], q = [x0 - r[0], r[2] - x0, y0 - r[1], r[3] - y0], u0 = 0, u1 = 1;
      for (var i = 0; i < 4; i++) { if (p[i] === 0) { if (q[i] < 0) return false; } else { var t = q[i] / p[i]; if (p[i] < 0) { if (t > u1) return false; if (t > u0) u0 = t; } else { if (t < u0) return false; if (t < u1) u1 = t; } } } return true; }
    function refl(f) { var fa = f.fa, sy = Math.sin(fa); if (f.off || sy > -0.15) return null; var rng = f.p.rng, best = null;
      T.glass.forEach(function (g) { var t = (g.y - f.s.y) / sy; if (t <= 0 || t >= rng) return; var hx = f.s.x + Math.cos(fa) * t; if (hx < g.x0 || hx > g.x1) return;
        if (turning && hx > T.door.r[0] - 10 && hx < T.door.r[2] + 10) return; if (!best || t < best.t) best = { t: t, x: hx, y: g.y, fa: -fa, R: Math.max(90, rng - t), A: f.p.ang * Math.PI / 180 }; }); return best; }
    function draw(f, r) { var e = RF[f.key]; if (!r) { if (e) e.style.opacity = '0'; return; } if (!e) { e = RF[f.key] = el('gsrefl'); }
      var h = 2 * r.R * Math.tan(r.A); e.style.opacity = '1'; e.style.left = r.x + 'px'; e.style.top = (r.y - h / 2) + 'px'; e.style.width = r.R + 'px'; e.style.height = h + 'px'; e.style.zIndex = String(100 + Math.round(r.y) + 4); e.style.transform = 'rotate(' + r.fa + 'rad)'; }
    var FT = null; ns.force = function (v) { FT = v; }; /* test harness: hold the door turning (true) / still (false) / null = clock */
    ns.turning = function () { return turning; }; ns.refl = function (k) { var a = A(), f = a && a.MEN.filter(function (q) { return q.key === k; })[0]; return f ? refl(f) : null; };
    ns.clock = function (t) { if (t != null) tc = t; return tc; };
    function chipF(s) { chip('<b>DOOR</b><i class="' + (s ? 'hot' : '') + '">' + (s ? 'TURNING \u00b7 blind' : 'glass') + '</i>'); }
    return {
      pop: function () { twCss(); tc = 0; turning = false; RF = {}; SEEN = {}; wb = false; ph0 = ''; var r = T.door.r; DR = el('gsdoor', '<i></i><i></i>'); DR.style.left = r[0] + 'px'; DR.style.top = r[1] + 'px'; DR.style.width = (r[2] - r[0]) + 'px'; DR.style.height = (r[3] - r[1]) + 'px'; DR.style.zIndex = String(100 + r[3]); chipF(false); },
      leave: function () { RF = {}; DR = null; },
      blind: function (f) { var r = W.ryo; return !!(turning && r && segHit(f.s.x, f.s.y - 20, r.x, r.y - 8, T.door.r)); },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { ph0 = 'end'; turning = false; Object.keys(RF).forEach(function (k) { RF[k].style.opacity = '0'; }); chip(''); } return; }
        if (a.busy() || W.wsSeen || a.grace() > 0) { wb = true; return; }
        if (wb) { wb = false; tc = 0; SEEN = {}; }
        tc += dt; var u = tc % T.period, tn = FT != null ? FT : u > T.period - T.turn;
        if (tn !== turning) { turning = tn; chipF(tn); evg('door:' + (tn ? 'turn' : 'still')); if (DR) { DR.classList.remove('turn'); if (tn) { void DR.offsetWidth; DR.classList.add('turn'); try { a.snd('door', 0.25); } catch (e) {} } } }
        var r = W.ryo; a.live().forEach(function (f) { var q = refl(f); draw(f, q); if (!q || !r) { SEEN[f.key] = 0; return; }
          var dx = r.x - q.x, dy = (r.y - 8) - q.y, d = Math.hypot(dx, dy), inC = d < q.R && Math.abs(angD(Math.atan2(dy, dx), q.fa)) < q.A && !a.hidden();
          SEEN[f.key] = inC ? (SEEN[f.key] || 0) + dt : 0; if (RF[f.key]) RF[f.key].classList.toggle('hot', inC);
          if (inC && SEEN[f.key] >= T.see && !a.busy() && !W.wsSeen) { SEEN[f.key] = 0; evg('mirror:spot:' + f.key); a.spotted(f, 'mirror'); } }); }
    };
  };
  /* WEST WALL: Spray Beats + the train. Each tagger works in four beats of T.beat s: spray, spray, shake the can (rattle = the tell), look round
     (he turns to face the plaza, held T.look s, then back to the wall). Crews are out of step (T.off per man, by station). Facing the wall his cone dies
     on the bricks; looking round it sweeps the plaza. Every T.train s an elevated train passes: T.quiet s of rumble, every hearing radius x T.k. */
  TW.spray = function (D, ns) {
    var T = D.twist, tc = 0, wb = false, base = null, ph0 = '', TR = null, rum = false, BEAT = {}, FS = null;
    function A() { return ns.api; }
    function setK(k) { var a = A(); if (!a) return; var C = a.CFG; if (!base) base = { h: C.hearR, w: C.walkR, c: C.closeR }; C.hearR = base.h * k; C.walkR = base.w * k; C.closeR = base.c * k;
      a.MEN.forEach(function (f) { try { f.ring.style.width = f.ring.style.height = (2 * C.hearR) + 'px'; f.ring._tf = ''; } catch (e) {} }); }
    function offOf(f) { var o = T.off[Math.round(f.p.y)]; return o == null ? 0 : o; }
    function beatOf(f, t) { if (FS) return 'spray'; var L = T.beat * 3 + T.look, u = (t + offOf(f)) % L; return u < T.beat * 2 ? 'spray' : u < T.beat * 3 ? 'shake' : 'look'; }
    function wallFa(f) { return f.p.wallFa != null ? f.p.wallFa : (f.p.wallFa = f.p.fa); }
    ns.beat = function (k) { return BEAT[k] || ''; }; ns.force = function (v) { FS = v || null; }; /* test harness: pin every tagger on 'spray' */ ns.rumble = function () { return rum; };
    ns.clock = function (t) { if (t != null) tc = t; return tc; };
    function chipF() { var a = A(), r = W.ryo, best = null, bd = 1e9; if (a && r) a.live().forEach(function (f) { var d = Math.hypot(f.s.x - r.x, f.s.y - r.y); if (d < bd) { bd = d; best = f; } });
      var b = best ? BEAT[best.key] : ''; chip(rum ? '<b>TRAIN</b><i class="hot">RUMBLE \u00b7 run</i>' : '<b>' + (b === 'look' ? 'LOOK' : b === 'shake' ? 'RATTLE' : 'SPRAY') + '</b><i class="' + (b === 'spray' ? 'hot' : '') + '">' + (b === 'look' ? 'hide' : b === 'shake' ? 'freeze' : 'move') + '</i>'); }
    return {
      pop: function () { twCss(); tc = 0; wb = false; ph0 = ''; rum = false; BEAT = {}; TR = el('gstrain'); TR.style.top = T.rail + 'px'; TR.style.zIndex = '60';
        if (!document.getElementById('gstrcss')) { var st = document.createElement('style'); st.id = 'gstrcss'; st.textContent = '.gstrain{position:absolute;left:-760px;width:700px;height:46px;margin-top:-23px;pointer-events:none;border-radius:10px;background:repeating-linear-gradient(90deg,#b8bcc4 0 60px,#ffe6a8 60px 84px,#b8bcc4 84px 140px);box-shadow:inset 0 0 0 2px #2a211c,0 6px 10px rgba(0,0,0,.5);opacity:.92}.gstrain.go{animation:gsTr 4s linear}@keyframes gsTr{to{transform:translateX(1360px)}}'; document.head.appendChild(st); } },
      leave: function () { setK(1); var a = A(); if (a) a.MEN.forEach(function (f) { if (f.p.wallFa != null) f.p.fa = f.p.wallFa; }); TR = null; },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { ph0 = 'end'; setK(1); chip(''); } return; }
        if (a.busy() || W.wsSeen || a.grace() > 0) { wb = true; return; }
        if (wb) { wb = false; tc = 0; if (rum) { rum = false; setK(1); } }
        tc += dt; var r = W.ryo;
        a.live().forEach(function (f) { var b = beatOf(f, tc), w = wallFa(f); if (BEAT[f.key] !== b) { BEAT[f.key] = b; f.p.fa = b === 'look' ? w + Math.PI : w;
            if (b === 'shake' && r && Math.hypot(f.s.x - r.x, f.s.y - r.y) < 420) { try { a.snd('ui', 0.22); } catch (e) {} } evg('spray:' + f.key + ':' + b); } });
        var u = tc % T.train, rm = u > T.train - T.quiet;
        if (rm !== rum) { rum = rm; setK(rm ? T.k : 1); evg('train:' + (rm ? 'on' : 'off')); if (rm && TR) { TR.classList.remove('go'); void TR.offsetWidth; TR.classList.add('go'); try { a.snd('rumble', 0.45); } catch (e) {} } }
        chipF(); }
    };
  };
  /* BATH ROW: Steam Grates + Kaneda. Three floor grates puff in a 1-2-3 pattern every T.period s; each puff is T.puff s of cover: a sight line that
     passes within T.r of a steaming grate is blind. Kaneda (the lieutenant, station sprite c2_doorman) carries a lantern: steam never blinds him.
     Canon rule: no Alley Cat on lieutenants. Kaneda's tag reads "Fight" and a tap (or an approach from behind) opens a normal front fight. */
  TW.steam = function (D, ns) {
    var T = D.twist, tc = 0, wb = false, ph0 = '', ON = [], EL = [], FS = null;
    function A() { return ns.api; }
    function boss(f) { return !!(f && f.p && f.p.sprite === 'c2_doorman'); }
    function near(x0, y0, x1, y1, c, r) { var dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((c[0] - x0) * dx + (c[1] - y0) * dy) / L)) : 0; return Math.hypot(x0 + dx * t - c[0], y0 + dy * t - c[1]) < r; }
    function chipF() { var n = ON.filter(Boolean).length; chip('<b>STEAM</b><i class="' + (n ? 'hot' : '') + '">' + (n ? ON.map(function (o, i) { return o ? (i + 1) : ''; }).join('') + ' \u00b7 cover' : 'clear') + '</i>'); }
    ns.steam = function () { return ON.slice(); }; ns.force = function (v) { FS = v; }; /* test harness: true = all grates steaming, false = none, null = clock */
    ns.clock = function (t) { if (t != null) tc = t; return tc; };
    return {
      pop: function () { twCss(); tc = 0; wb = false; ph0 = ''; ON = T.grates.map(function () { return false; });
        if (!document.getElementById('gsstcss')) { var st = document.createElement('style'); st.id = 'gsstcss'; st.textContent = '.gssteam{position:absolute;width:150px;height:150px;margin:-110px 0 0 -75px;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(closest-side,rgba(240,242,248,.85),rgba(240,242,248,.45) 55%,rgba(240,242,248,0))}.gssteam.on{opacity:1;animation:gsSt 3s ease-in-out}@keyframes gsSt{0%{transform:scale(.5)}30%{transform:scale(1.05)}100%{transform:scale(1.15) translateY(-10px)}}'; document.head.appendChild(st); }
        EL = T.grates.map(function (g) { var e = el('gssteam'); e.style.left = g[0] + 'px'; e.style.top = g[1] + 'px'; e.style.zIndex = String(100 + g[1] + 60); return e; }); chipF(); },
      leave: function () { EL = []; ON = []; },
      blind: function (f) { var r = W.ryo; if (!r || boss(f)) return false; for (var i = 0; i < T.grates.length; i++) if (ON[i] && near(f.s.x, f.s.y - 20, r.x, r.y - 8, T.grates[i], T.r)) return true; return false; },
      strike: function (f) { if (!boss(f)) return false; var a = A(); try { a.evw('kaneda:front'); } catch (e) {} try { ambStrike(f, 'tap', 'front'); } catch (e2) {} return true; },
      tags: function (out) { var a = A(); if (!a) return out; out.forEach(function (t) { var m = /:ws_ac_(.+)$/.exec(t.key || ''); if (!m) return; var f = a.MEN.filter(function (q) { return q.key === m[1]; })[0]; if (boss(f)) { t.lab = 'Fight'; t.silent = false; } }); return out; },
      tick: function (dt) { var a = A(); if (!a) return; var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { ph0 = 'end'; ON = ON.map(function () { return false; }); EL.forEach(function (e) { e.classList.remove('on'); }); chip(''); } return; }
        if (a.busy() || W.wsSeen || a.grace() > 0) { wb = true; return; }
        if (wb) { wb = false; tc = 0; }
        tc += dt; var u = tc % T.period, ch = false;
        T.grates.forEach(function (g, i) { var v = FS != null ? !!FS : (u >= i * T.step && u < i * T.step + T.puff); if (ON[i] !== v) { ON[i] = v; ch = true; if (EL[i]) { EL[i].classList.remove('on'); if (v) { void EL[i].offsetWidth; EL[i].classList.add('on'); } } if (v) { try { a.snd('whoosh', 0.18); } catch (e) {} evg('steam:' + (i + 1)); } } });
        if (ch) chipF(); }
    };
  };
