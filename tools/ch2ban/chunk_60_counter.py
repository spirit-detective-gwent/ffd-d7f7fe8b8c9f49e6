# Count-based, route-agnostic Ban pacing (draft I/J): boss counter, base-exit trigger, door staging, save/reload, single Tower fallback.
rep(r"""  function armBan() { var e = E(), L = lessons(); if (!e.hbDone || e.banDue) return;
    if (!e.banL2 && (e.gbDown | 0) >= 1) { e.banDue = 2; save(); evx('ban:due:2'); return; }
    if (e.banL2 && !e.banL3 && (e.gbDown | 0) >= 2 && L.cover) { e.banDue = 3; save(); evx('ban:due:3'); } }""",
r"""  /* ch2-ban v6.5.77: gang bosses are counted in the order they fall (bases sealed + Tetsu), whatever the route.
     Loss 2 waits at the door of the 2nd boss's base, loss 3 at the 4th's. The 5th (the patron) never gets Ban. */
  function bossOrder() { var e = E(); if (!Array.isArray(e.bossOrd)) e.bossOrd = []; return e.bossOrd; }
  function bossN() { return bossOrder().length; }
  function orderSync() { var e = E(), o = bossOrder(), ch = 0;
    try { (typeof C2LMK !== 'undefined' ? C2LMK : []).forEach(function (k) { if (e['seal_' + k] && o.indexOf(k) < 0) { o.push(k); ch = 1; } }); } catch (x) {}
    if (e.ckSlip && o.indexOf('club') < 0) { o.push('club'); ch = 1; }
    if (ch) { if (o.length >= 2 && !e.banAt2) e.banAt2 = o[1]; if (o.length >= 4 && !e.banAt4) e.banAt4 = o[3]; save(); evx('boss:n:' + o.length + ':' + o.join(',')); } return o.length; }
  root.c2BossN = R.bossN = bossN; R.orderSync = orderSync; R.bossOrder = bossOrder;
  function armBan() { var e = E(), L = lessons(), n = bossN(); if (!e.hbDone || e.banDue) return;
    if (!e.banL2 && n >= 2 && n < 5) { e.banDue = 2; save(); evx('ban:due:2'); return; }
    if (e.banL2 && !e.banL3 && n >= 4 && n < 5 && L.cover) { e.banDue = 3; save(); evx('ban:due:3'); } }
  function baseOfRoom(rm) { if (!rm || rm === 'town') return ''; if (rm === 'club' || rm === 'ckback') return 'club'; return (typeof C2LMK !== 'undefined' && C2LMK.indexOf(rm) >= 0) ? rm : ''; }
  /* runs every frame but only does work when the room changes: leaving a base into the town */
  function exitWatch() { var rm = typeof c2Room === 'function' ? c2Room() : null; if (rm === R._rm) return; var was = R._rm; R._rm = rm; if (rm !== 'town') return;
    var first = !R._seen; R._seen = 1; orderSync(); armBan(); var e = E(), n = e.banDue | 0, o = bossOrder(), wb = baseOfRoom(was), wi = o.indexOf(wb);
    if (n && !W.chbTrack && wi !== 4) { var want = n === 2 ? e.banAt2 : e.banAt4, ti = o.indexOf(want);
      if ((wb && wb === want) || (wb && wi >= 0 && ti >= 0 && wi > ti && wi < 4) || first) { R._pend = n; evx('ban:pend:' + n + ':' + (wb || (first ? 'load' : '?'))); return; } }
    if (wb && wi >= 0 && wi < 4 && !e['seed_' + wb] && (wi === 0 || wi === 2 || wb === 'sento') && !(n && (wb === e.banAt2 || wb === e.banAt4))) { R._seed = [wb, wi]; } }
  function doorTick() { if (R._pend && !W.chbTrack && idle()) { var e = E(), n = e.banDue | 0; if (!n) { R._pend = 0; return; } if (n === 3 && !lessons().cover) { R._pend = 0; return; } R._pend = 0; trackScene(n); return; }
    if (R._seed && idle()) { var sd = R._seed; R._seed = 0; seedScene(sd[0], sd[1]); } }
  R.exitWatch = exitWatch; R.doorTick = doorTick;
  /* Ban is staged on walkable ground right by the door Ryo just came out of, inside the camera */
  function banSpotNear(r, n, dx) { var C = n === 3 ? [[dx * 120, 0], [dx * 120, -30], [-dx * 120, 0], [dx * 170, 0], [0, -110], [0, 110]] : [[-dx * 130, 0], [-dx * 130, -30], [dx * 130, 0], [-dx * 180, 0], [dx * 180, 0], [0, -110], [0, 110]], i, x, y; /* side by side first, so both stay above the dialog box */
    for (i = 0; i < C.length; i++) { x = r.x + C[i][0]; y = r.y + C[i][1]; if (x < 80 || y < 120 || x > 4960 || y > 3960) continue;
      try { if (okAt(x, y) && okAt(x, y - 34) && okAt((x + r.x) / 2, (y + r.y) / 2)) return [x, y]; } catch (e) {} }
    var p = c2Ok(r.x + dx * 230, r.y, r.x - dx * 230, r.y); if (!okAt(p[0], p[1])) p = [r.x, r.y - 60]; return p; }
  R.banSpotNear = banSpotNear;
  /* in-base seeding (draft D11): chalk tally after boss 1 and 3, the empty coat on the bathhouse hook */
  function seedScene(wb, wi) { var e = E(); e['seed_' + wb] = 1; save(); lock(1); evx('seed:' + wb + ':' + wi);
    var coat = wb === 'sento', marks = wi === 0 ? 'One mark' : 'Three marks';
    var L = coat ? [D('By the bathhouse door, a long gray coat hangs on a hook. Nobody in it.'), ['aoi', '{quiet}It\u2019s still warm.{/quiet}'], ['ryo', '{quiet}He was here. The whole time.{/quiet}']]
      : [D('On the doorframe, fresh chalk. ' + marks + '. Like someone keeping score.'), D('At the end of the street, for a second: a tall man, hands low. Then nobody.'), ['aoi', '{quiet}Was that\u2026{/quiet}'], ['ryo', '{quiet}He\u2019s counting.{/quiet}']];
    seedCard(coat ? 'coat' : (wi === 0 ? 1 : 3), function () { sc(L, function () { release(); }); }); }
  function seedCard(kind, done) { var k = typeof cinK === 'function' ? cinK() : 1, o = document.createElement('div'); o.id = 'chbSeed';
    o.style.cssText = 'position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;pointer-events:none;background:rgba(4,6,10,.5);opacity:0;transition:opacity .35s';
    var tally = '', i; if (kind !== 'coat') for (i = 0; i < kind; i++) tally += '<line x1="' + (34 + i * 16) + '" y1="40" x2="' + (30 + i * 16) + '" y2="96" stroke="#eef0f2" stroke-width="5" stroke-linecap="round" opacity=".9"/>';
    o.innerHTML = kind === 'coat'
      ? '<svg viewBox="0 0 200 260" width="200" height="260"><rect width="200" height="260" rx="10" fill="#5b4a3a"/><g stroke="#4a3b2e" stroke-width="2">' + [30, 60, 90, 120, 150, 180, 210, 240].map(function (y) { return '<line x1="0" y1="' + y + '" x2="200" y2="' + y + '"/>'; }).join('') + '</g>'
        + '<circle cx="100" cy="34" r="6" fill="#9a9488"/><path d="M100 36 q0 10 -6 14" stroke="#9a9488" stroke-width="3" fill="none"/>'
        + '<path d="M84 50 q16 -8 32 0 l26 28 l-8 160 h-68 l-8 -160 z" fill="#6f747c" stroke="#3c4047" stroke-width="2"/><path d="M100 48 l-10 40 l10 60 l10 -60 z" fill="#555a62"/><path d="M84 50 l-22 30 l6 70 M116 50 l22 30 l-6 70" stroke="#3c4047" stroke-width="2" fill="none"/></svg>'
      : '<svg viewBox="0 0 220 260" width="220" height="260"><rect width="220" height="260" rx="10" fill="#262a33"/><rect x="14" y="14" width="192" height="232" rx="4" fill="none" stroke="#3b404b" stroke-width="6"/>' + tally
        + '<g transform="translate(150,120)"><ellipse cx="0" cy="128" rx="26" ry="5" fill="#0b0d12" opacity=".6"/><path d="M-9 -2 a9 10 0 1 1 18 0 a9 10 0 1 1 -18 0" fill="#0e1016"/><path d="M-16 12 q16 -8 32 0 l6 70 l-6 44 h-10 l-2 -40 l-4 40 h-10 l-2 -44 z" fill="#0e1016"/><path d="M-16 14 l-6 48 l6 4 M16 14 l6 48 l-6 4" stroke="#0e1016" stroke-width="7" fill="none" stroke-linecap="round"/></g></svg>';
    document.body.appendChild(o); requestAnimationFrame(function () { o.style.opacity = '1'; }); evx('seed:card:' + kind);
    setTimeout(function () { o.style.opacity = '0'; setTimeout(function () { o.remove(); done(); }, 380); }, Math.round(2000 * k)); }
  R.seedScene = seedScene;""", 1, 'cnt:arm')
# the random 4-12s street timer is gone; the frame hook watches room changes instead
rep(r"""  function tick(dt) { if (!on()) return; acc += dt; acc1 += dt;""",
    r"""  function tick(dt) { if (!on()) return; try { exitWatch(); } catch (eW) { if (!R.errW) { R.errW = 1; evx('err:exit:' + (eW && eW.message)); } } acc += dt; acc1 += dt;""", 1, 'cnt:tick')
rep(r"""    if (acc1 >= 1) { acc1 = 0; kgSync(); sweep(); armBan();""", r"""    if (acc1 >= 1) { acc1 = 0; kgSync(); sweep(); orderSync(); armBan();""", 1, 'cnt:sync')
rep(r"""    if (e.hbDone) trackTick(d); }
  R.tick = tick;""", r"""    if (e.hbDone) doorTick(); }
  R.tick = tick;""", 1, 'cnt:door')
rep(r"""var dx = r.dir === 1 ? -1 : 1, x = r.x + dx * 230, y = r.y, p = c2Ok(x, y, r.x - dx * 230, r.y); if (!okAt(p[0], p[1])) p = [r.x, r.y - 60];""",
    r"""var dx = r.dir === 1 ? -1 : 1, p = banSpotNear(r, n, dx);""", 1, 'cnt:spot')
rep(r"""    function go() { if (b) waddle(b, 0, Math.PI / 2); var L = n === 2 ?""", r"""    function go() { if (b) waddle(b, 0, Math.PI / 2); W.camFocus = [W.ryo, b, W.aoi].filter(Boolean); var L = n === 2 ?""", 1, 'cnt:cam')
# Tower fallback: one short owed fight at most, never two in a row
span(r"""      if (e.hbDone && (!e.banL2 || !e.banL3)) { var n = !e.banL2 ? 2 : 3;""", r"""scene(null, L, function () { lock(0); fightBan(n); }); return; }""",
r"""      if (e.hbDone && (!e.banL2 || !e.banL3)) { var n = 3; if (!e.banL2) { e.banL2 = 1; e.banOwed = 1; save(); } evx('tower:owed:' + n); W.chbTrack = n; W.chbKeepBan = 1; lock(1); if (b) W.c2n.chbBan = b;
        var L = [['enforcer', 'You skipped a few.'], ['enforcer', 'I count anyway.'], ['ryo', 'Then count this.']];
        scene(null, L, function () { lock(0); fightBan(n); }); return; }""", 'cnt:tower')
