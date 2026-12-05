# Round 2 (draft H): after Ryo wins round 1, a real short unwinnable fight. Turns 1-2 MISS, turn 3 CAUGHT, turn 4 lands for 0, then Cold Rain KO.
# engine: phase hook before damage maths, and MISS/CAUGHT labels on the dodge event
rep(r"""function resolve00(b, si, me, op, c, fx, add) { /* v6.5.16: resolve() wraps this for Path Echo; v6.5.24 resolve0 wraps it for gear */""",
    r"""function resolve00(b, si, me, op, c, fx, add) { /* v6.5.16: resolve() wraps this for Path Echo; v6.5.24 resolve0 wraps it for gear */
  if (b.banRe && typeof window.banRePhase === 'function') window.banRePhase(b, si, c, fx); /* ch2-ban round 2: every card, guards included */""", 1, 're:hook')
rep(r"""if (b.enfDoom && !b.enfThr && si === 0) { dodged = true; fx.dodged = true; fx.ev.push({ t: 'dodge', side: 1, n: 0 }); fx.log.push(c.n + ': dodged'); }""",
    r"""if (b.enfDoom && !b.enfThr && si === 0) { dodged = true; fx.dodged = true; fx.ev.push({ t: 'dodge', side: 1, n: 0, lb: b.banRe ? (b.reCg ? 'CAUGHT' : 'MISS') : '' }); fx.log.push(c.n + (b.banRe && b.reCg ? ': caught' : (b.banRe ? ': missed' : ': dodged'))); }""", 1, 're:label')
rep(r"""else if (e.t === 'dodge') { floatAt(fe, 'DODGE!', 'dge big', -20);""", r"""else if (e.t === 'dodge') { floatAt(fe, e.lb || 'DODGE!', 'dge big', -20);""", 1, 're:float')
# battle hooks inside CH2BAN
rep(r"""      try { R.battleAura(story); } catch (e2) {}
      return r; };""",
    r"""      try { var c9 = story && story.ctx; if (c9 && c9.banRe && U.ST && U.ST.b) { U.ST.b.banRe = c9.banRe | 0; U.ST.b._reBk = -1; U.ST.b._reKo = 0; evx('re:match:' + c9.banRe); } } catch (e9) {}
      try { R.battleAura(story); } catch (e2) {}
      return r; };""", 1, 're:sm')
rep(r"""g.classList.toggle('chbBan', dark && !!(c.banF || c.c2ban)); };""", r"""g.classList.toggle('chbBan', dark && !!(c.banF || c.c2ban || c.banRe)); };""", 1, 're:aura')
rep(r"""var k = c.hbF || (c.banF ? 'ban' + c.banF : '');""", r"""var k = c.hbF || (c.banF ? 'ban' + c.banF : '') || (c.banRe ? 'banre' + c.banRe : '');""", 1, 're:key')
rep(r"""    if (k === 'ban1') { lucky(win); return; }""",
    r"""    if (k.indexOf('banre') === 0) { var rd = R.reDone; R.reDone = null; evx('re:done:' + k + ':' + (win ? 'win' : 'lose')); if (rd) rd(); else release(); return; }
    if (k === 'ban1') { lucky(win); return; }""", 1, 're:after')
# egg(): the neck roll, the +30, then the real second round
span(r"""  function egg(n, done) {""", r"""hitReact(r, b, fin); }); }); else fin(); }); }""",
r"""  var EGG = { 1: [D('Ban\u2019s legs should go. They don\u2019t. He stands, still, in the rain.'), ['aoi', '\u2026He\u2019s still up.'], D('Ban tilts his head and rolls his neck, slowly. A crack.'), ['enforcer', '\u2026Hm.'], ['enforcer', 'Good.'], ['enforcer', '{slow}Now I stop holding back.{/slow}', { cam: 'bars+push', z: 1.5, ms: 2400 }], ['ryo', 'What?'], ['enforcer', 'Second round.']],
    2: [D('Ban\u2019s legs should go. They don\u2019t. He wipes his mouth. Blood. He looks at it.'), ['enforcer', '\u2026Huh.'], D('He rolls his neck. A crack.'), ['enforcer', 'Good.'], ['enforcer', '{slow}Now I stop holding back.{/slow}', { cam: 'bars+push', z: 1.5, ms: 2400 }], ['enforcer', 'Come on. One for the kid.'], ['ryo', '{shout}Don\u2019t talk about him!{/shout}', { mood: 'rage' }]],
    3: [D('Ban doesn\u2019t fall. He stands very still. His hand opens and closes. It isn\u2019t steady.'), ['enforcer', '\u2026'], D('He rolls his neck. A crack.'), ['enforcer', 'Good.'], ['enforcer', '{slow}Now I stop holding back.{/slow}', { cam: 'bars+push', z: 1.5, ms: 2400 }], ['ryo', '{quiet}Then come on.{/quiet}']] };
  function egg(n, done) { var e = E(); lock(1); evx('egg:' + n);
    var give = (e.banEgg | 0) < 3; if (give) { e.banEgg = (e.banEgg | 0) + 1; SAVE.ess = (SAVE.ess | 0) + 30; save(); try { hud(); } catch (e3) {} evx('egg:ess:' + SAVE.ess); }
    scene(null, EGG[n] || EGG[1], function () { R.reDone = function () { kneel(1); done(give); }; fightRe(n); }); }
  function fightRe(n) { banFoe(n); W.opnPend = null; W.opnAmbVia = null; W.chbKeepBan = 1; evx('re:fight:' + n);
    fight(['enforcer'], false, { dg: 'c2', dgk: 'ban' + n + 're', flv: 10, c2dmg: 1, banRe: n, enfDoom: 1, enfTry: n }); }
  R.fightRe = fightRe; R.egg = egg;
  /* the per-turn phases of round 2 (called by the battle engine before each card's damage maths) */
  var RE_BARK = { 1: ['Slow.', '\u2026', 'No.', '', 'That\u2019s the first.'], 2: ['Hands down. Like the kid.', 'He smiled too.', 'That one for him? Cute.', 'That\u2019s all he gets?', 'Two.'], 3: ['Better.', 'Still not enough.', '\u2026Closer.', '\u2026That one almost counted.', '\u2026Three.'] };
  function reBark(n, i) { var t = (RE_BARK[n] || RE_BARK[1])[i]; if (!t) return; evx('re:bark:' + n + ':' + i);
    setTimeout(function () { var f = document.getElementById('fE'); if (!f) return; var o = document.createElement('div'); o.className = 'chbBark'; o.textContent = t; f.appendChild(o); setTimeout(function () { o.classList.add('out'); }, 1700); setTimeout(function () { o.remove(); }, 2200); }, 420); }
  /* turns 1-2: the dodge path (MISS); turn 3: CAUGHT; turn 4: Ban's floor = his HP, so the hit lands for 0. That sets off the engine's
     existing shrug + string chain (bankoAfterFloor), which now runs to the KO because Ryo's floor drops to 0. Before that, Ryo can't drop below about half. */
  window.banRePhase = function (b, si, c, fx) { var me0 = b.s[0], ban = b.s[1]; if (!ban || !me0) return; var rt = me0.turns | 0;
    b.enfDoom = 1; b.enfX = 2;
    if (si === 0) { b.reCg = rt === 2; if (rt >= 3) { b.enfThr = 1; ban.floor = ban.hp; me0.floor = 0; } else { b.enfThr = 0; ban.floor = 0; me0.floor = reFloor(me0); }
      if (b._reBk !== rt) { b._reBk = rt; if (rt < 4) reBark(b.banRe, rt);
        if (rt < 3 && c && c.t !== 'atk' && c.t !== 'sig' && fx && fx.ev) { fx.ev.push({ t: 'dodge', side: 1, n: 0, lb: b.reCg ? 'CAUGHT' : 'MISS' }); } } }
    else if (rt >= 4) { b.enfThr = 1; ban.floor = ban.hp; me0.floor = 0; if (!b._reKo) { b._reKo = 1; reBark(b.banRe, 4); } }
    else { b.enfThr = 1; ban.floor = 0; me0.floor = reFloor(me0); } };
  /* Erik/parent Dec 4: the humbling is MISS/CAUGHT/0, not HP. Ryo holds at about half until the KO turn (never raised if he came in lower) */
  function reFloor(m) { return Math.max(1, Math.min(m.hp | 0, Math.ceil((m.max || m.hp || 2) * 0.5))); }""", 're:egg')
# bark bubble style
rep(r"""  function aura(s, k2) { if (!s || !s.el || s.el._chbA) return;""",
    r"""  (function () { var st2 = document.createElement('style'); st2.textContent = '.chbBark{position:absolute;left:50%;top:-6px;transform:translate(-50%,-100%);max-width:200px;padding:5px 9px;border-radius:8px;background:rgba(12,14,20,.92);color:#e9edf5;font:600 12px/1.25 system-ui,sans-serif;text-align:center;white-space:normal;z-index:40;pointer-events:none;box-shadow:0 0 0 1px rgba(120,130,150,.5);transition:opacity .4s}.chbBark.out{opacity:0}'; document.head.appendChild(st2); })();
  function aura(s, k2) { if (!s || !s.el || s.el._chbA) return;""", 1, 're:css')
# round 2 is part of the scene: no generic "Aoi gets you to Genji's gym" K.O. card, no tips, nothing lost
rep(r"""  if (win && st.boss && st.ctx && st.ctx.gkPhase === 1) {""",
    r"""  if (!win && st.ctx && st.ctx.banRe) { var kaR = koArt(st, st.koLead || ''); res.ko = { url: kaR.url, fit: kaR.fit, plate: kaR.plate, title: 'DOWN', btn: 'Get up' }; res.html = 'Ban stands over you. He isn\u2019t breathing hard.'; res.banRe = 1; ev('world:settle:banre:' + st.ctx.banRe); return res; }
  if (win && st.boss && st.ctx && st.ctx.gkPhase === 1) {""", 1, 're:settle')
