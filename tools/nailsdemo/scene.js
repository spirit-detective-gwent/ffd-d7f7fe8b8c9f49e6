  /* @@NAILSDEMO scene (Ernest, Dec 11 2026): Nails shows the move for real. The lights drop once (no strobe, no flash), Sabu turns toward the dead
   * sign, Nails comes out of the booth and round behind him and chokes him out (FFF_TD3 'nails', cine: the AC2 feel, a KO, he stays down on the floor).
   * Nails turns to the cart: he knew they were watching. Ryo answers, then runs the new Alley Cat (the AC2 sweep + elbow) on Sabu's lookout, who is
   * frozen watching Nails. Both men stay down (lying flat, their own lie art) until the turn-in. No shadow form, no glow, no fox fire. */
  var ND_SEE = [['mb2_arcade', 'See that? He never knew I was there. Get behind \u2019em and they\u2019re done.']];
  var ND_RYO = [['ryo', 'A silent attack from behind\u2026 that\u2019s a good idea. I think I can pull that off too.']];
  function ndZoomOff(done) { try { if (typeof ambStingRelease === 'function') { ambStingRelease(900, done); return; } if (typeof ambStingEnd === 'function') ambStingEnd(); } catch (eZ) {} if (done) done(); }
  function ndStart(who, q) { var dx = 120; try { dx = root.FFF_TD3.startDX(who, q); } catch (e) {} return [q.s.x - dx, q.s.y]; } /* where the takedown's own creep starts (attacker on his left) */
  function sabuScene() {
    var r = ryoSp(), a = aoiSp(), n = AR.nails || (W.c2n && W.c2n.boss); if (!n) { ev('world:13u:err:nonails'); }
    lockIn(1); sabuGuardOn(); beat('in');
    if (n) { n.n13still = 1; n.n13fa = null; }
    var sb = AR.sabu = npc(IMG.n13sb_walk ? 'n13sb' : 'c2_punk', 640, 530, -Math.PI / 2);
    var lk = AR.look = npc('c2_hustler', 330, 572, -0.6); /* Sabu's lookout: hangs back by the cart, watching the booth */
    if (n) { n.x = 640; n.y = 300; place(n, 0); waddle(n, 0, Math.PI / 2); n.el.style.filter = 'brightness(.75)'; }
    dim(1, '.42');
    r.x = 612; r.y = 820; place(r); if (a) { a.x = 668; a.y = 836; place(a); }
    try { var ld = W.ryo; resetTrail(ld.x, ld.y, 3); } catch (eT) {}
    c2Face(r, 640, 400); if (a) c2Face(a, 640, 400);
    W.camFocus = [r, a].filter(Boolean);
    try { W.pan = null; if (W.cam) { var ct = (typeof camAt === 'function') ? camAt(r.x, (a && a.y || r.y)) : [r.x, r.y]; W.cam.x = ct[0]; W.cam.y = ct[1]; } camera(true); } catch (eC0) {}
    beat('enter');
    later(200, function () {
      talk(SABU_WHISPER[path()] || SABU_WHISPER.balanced, function () {
        beat('whisper');
        var RUN_SP = (typeof FAST_WALK === 'number' ? FAST_WALK : 178);
        var hid = 0, need = a ? 2 : 1, panDone = 0;
        function maybeWatch() {
          if (!(hid >= need && panDone)) return;
          c2Face(r, 640, 400); if (a) c2Face(a, 640, 400);
          beat('hidden');
          talk([['n13sb', 'Nails, come on. Shops are slow, everybody knows that\u2014'], ['mb2_arcade', 'Gekko\u2019s street. Weeks of nothing. And you said \u2018slow.\u2019']], function () {
            /* the lights drop once */
            try { AU.play('tick'); } catch (eT2) {} dim(1, '.55'); beat('lights');
            later(300, function () { try { waddle(sb, 0, 0); bubbleOn(sb, '?'); } catch (eB) {} }); /* Sabu turns toward the sign that went out */
            later(700, function () {
              var q = { id: 'c2_punk', s: sb, fa: 0, st: 'idle', sus: 0, key: 'n13sabu' }, st0 = ndStart('nails', q);
              if (!n) { afterDown(); return; }
              n.el.style.filter = ''; n.n13fa = null;
              move(n, [[560, 330], [st0[0] - 10, st0[1] - 50], [st0[0], st0[1]]], 92, function () { /* out of the booth, round behind him, soft */
                beat('nails:td'); W.ambOn = null;
                var T = { q: q, x0: n.x, y0: n.y, who: 'nails', cine: 1, z1: 1.9, zp: 2.5 };
                try {
                  opnTDPlay(n, T, 'nails', false, function () {}, function () { AR._sabuLie = T.lie || null; beat('down'); ndZoomOff(function () { later(250, afterDown); }); });
                } catch (eN) { ev('world:13u:err:ndtd:' + (eN && eN.message)); afterDown(); }
              });
            });
          });
        }
        function afterDown() {
          if (n) { face(n, r.x, r.y); n.el.style.filter = ''; }
          dim(1, '.42');
          talk(ND_SEE, function () {
            beat('see');
            camHigh([r, a], function () {
              talk(ND_RYO, function () { beat('ryo:too'); ryoTry(); });
            }, 1.0);
          });
        }
        function ryoTry() {
          var q2 = { id: 'c2_hustler', s: lk, fa: 0, st: 'idle', sus: 0, key: 'n13look' }, st1 = ndStart('ryo', q2), fin = 0;
          try { waddle(lk, 0, 0); } catch (eW) {}
          function done2() { if (fin) return; fin = 1; ndZoomOff(function () { later(300, function () { try { var rr = ryoSp(); if (rr && a) c2Face(rr, a.x, a.y); if (a) c2Face(a, rr.x, rr.y); } catch (eF) {} wrapUp(); }); }); }
          c2Walk(r, st1[0], st1[1], 110, function () {
            beat('ryo:td'); W.ambOn = null;
            var T2 = { q: q2, x0: r.x, y0: r.y, who: 'ryo', cine: 1, z1: 1.9, zp: 2.5 };
            try { r.snk = 0; opnTDPlay(r, T2, 'ryo', false, function () {}, function () { AR._lookLie = T2.lie || null; beat('ryo:down'); done2(); }); }
            catch (eR) { ev('world:13u:err:ryotd:' + (eR && eR.message)); done2(); }
          });
          if (a) c2Walk(a, st1[0] - 70, st1[1] - 30, 100, function () { try { c2Face(a, lk.x, lk.y); } catch (e1) {} });
        }
        function wrapUp() {
          talk(SABU_DEMO[path()] || SABU_DEMO.balanced, function () {
            alleyCard(function () {
              if (n) { n.n13fa = null; move(n, [[640, 282]], 90, function () { n.bwd = null; waddle(n, 0, Math.PI / 2); n.el.style.filter = 'brightness(.62) saturate(.85)'; beat('nailsback'); }); }
              if (st() === 'paid') go('turn'); sabuGuardOff();
              try { W.camFocus = null; cam(null); } catch (eC) { W.camFocus = null; }
              lockIn(0); W.cut = false; W.busy = false; W.dlg = false; W.c2busy = 0;
              beat('walkup');
            });
          });
        }
        try { move(sb, [[640, 410]], 62, function () { try { waddle(sb, 0, -Math.PI / 2); } catch (eS) {} }); } catch (eM) {}
        c2Walk(r, 158, 430, RUN_SP, function () { hid++; maybeWatch(); });
        if (a) c2Walk(a, 178, 458, RUN_SP, function () { hid++; maybeWatch(); });
        cam([n, sb], function () { panDone = 1; maybeWatch(); }, 1.35);
      });
    });
  }

