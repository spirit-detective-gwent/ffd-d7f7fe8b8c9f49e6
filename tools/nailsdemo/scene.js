  /* @@NAILSDEMO scene v2 (Ernest, Dec 11 2026): Nails acts in secret and never knows Ryo and Aoi are there. After the Sabu/Nails exchange he pretends to
   * leave and slips into the dark behind a machine. Sabu's lookout (really Nails's man, standing by the cart) calls to Sabu; Sabu turns toward him and
   * Nails takes him from behind (FFF_TD3 'nails', cine: rear choke, lowered flat, a KO). Nails stands, the lookout comes over, they talk, Nails goes back
   * to his booth with his back turned. From hiding Aoi and Ryo whisper; the lookout stands over Sabu with his back to them; Ryo sneaks up and runs the
   * new Alley Cat (AC2 sweep + elbow) on him while Aoi watches. Then the fox-flame moment and the existing ending. No shadow form, no fox fire in the move. */
  var ND_CALL = [['n13lk', 'Hey, Sabu!']];
  var ND_TALK = [['mb2_arcade', 'Good work. He turned right on cue.'], ['n13lk', 'Told you he would. He trusts me.'], ['mb2_arcade', 'Keep him here till I send for him.']];
  var ND_WHISPER = [['aoi', '{quiet}Did you see that?{/quiet}'], ['ryo', '{quiet}A silent attack from behind\u2026 that\u2019s a good idea. I think I can pull that off too.{/quiet}']];
  var ND_LOW = [['aoi', '{quiet}Low and slow\u2026 don\u2019t let him turn.{/quiet}']];
  var ND_CLEAN = [['aoi', '{quiet}\u2026Okay. That was clean.{/quiet}']];
  var ND_GLOW = {
    balanced: [['', '<p class="dim">Ryo\u2019s knuckles prickle. A thin thread of flame licks up his hand, and is gone. At Aoi\u2019s palm, a pale light flickers and fades.</p>'], ['ryo', '{quiet}It burned, Aoi. Just for a second.{/quiet}'], ['aoi', 'Then be careful what it wants.'], ['aoi', '{quiet}That\u2019s the old seal answering. Both halves.{/quiet}']],
    fierce: [['', '<p class="dim">Ryo\u2019s knuckles prickle. A thin thread of flame licks up his hand, and is gone. At Aoi\u2019s palm, a pale light flickers and fades.</p>'], ['aoi', 'Your hand lit up, Ryo.'], ['ryo', 'Yeah. Next guy finds out.'], ['aoi', 'That\u2019s the old seal answering. Both halves.']],
    strategic: [['', '<p class="dim">Ryo\u2019s knuckles prickle. A thin thread of flame licks up his hand, and is gone. At Aoi\u2019s palm, a pale light flickers and fades.</p>'], ['ryo', 'And the glow. It was in my hand again.'], ['aoi', 'Walk soft, get behind, one strike. Exactly that. And that light in my palm is the old seal answering. Both halves.']]
  };
  var ND_DEMO = {
    balanced: [['ryo', 'I learned it, Aoi.'], ['ryo', 'I\u2019ve got it. I can do it again.'], ['aoi', 'Don\u2019t get cocky. That was one lookout.']],
    fierce: SABU_DEMO.fierce, strategic: SABU_DEMO.strategic
  };
  NM.n13lk = 'Lookout'; PT.n13lk = 'c2_hustler_fig';
  function ndZoomOff(done) { try { if (typeof ambStingRelease === 'function') { ambStingRelease(900, done); return; } if (typeof ambStingEnd === 'function') ambStingEnd(); } catch (eZ) {} if (done) done(); }
  function ndStart(who, q, mir) { var dx = 120; try { dx = root.FFF_TD3.startDX(who, q); } catch (e) {} return [q.s.x + (mir ? dx : -dx), q.s.y]; } /* where the takedown's own creep starts (attacker on the far side of the victim's facing) */
  function sabuScene() {
    var r = ryoSp(), a = aoiSp(), n = AR.nails || (W.c2n && W.c2n.boss); if (!n) { ev('world:13u:err:nonails'); }
    lockIn(1); sabuGuardOn(); beat('in');
    if (n) { n.n13still = 1; n.n13fa = null; }
    var sb = AR.sabu = npc(IMG.n13sb_walk ? 'n13sb' : 'c2_punk', 640, 530, -Math.PI / 2);
    var lk = AR.look = npc('c2_hustler', 330, 572, -0.3); /* the lookout: stands by the cart, watching the booth */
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
        var hid = 0, need = a ? 2 : 1, panDone = 0, HID = [800, 332];
        function maybeWatch() {
          if (!(hid >= need && panDone)) return;
          c2Face(r, 640, 400); if (a) c2Face(a, 640, 400);
          beat('hidden');
          talk([['n13sb', 'Nails, come on. Shops are slow, everybody knows that\u2014'], ['mb2_arcade', 'Gekko\u2019s street. Weeks of nothing. And you said \u2018slow.\u2019']], function () {
            if (!n) { afterDown(); return; }
            /* Nails pretends to leave: out past the booth and into the dark behind the machine; the lights drop once (no strobe, no flash) */
            try { AU.play('tick'); } catch (eT2) {} dim(1, '.5'); beat('lights');
            n.n13fa = null; n.el.style.filter = 'brightness(.75)';
            move(n, [[700, 300], [770, 312], [HID[0], HID[1]]], 66, function () {
              try { n.el.style.visibility = 'hidden'; } catch (eV) {} beat('slip');
              later(1000, lookCall);
            });
          });
        }
        function lookCall() {
          try { waddle(lk, 0, -0.3); } catch (eL) {}
          talk(ND_CALL, function () {
            var q = { id: 'c2_punk', s: sb, fa: Math.PI, st: 'idle', sus: 0, key: 'n13sabu' }, st0 = ndStart('nails', q, true);
            try { waddle(sb, 0, Math.PI); say(sb, 'Yeah\u2014hold on\u2014', 2200); } catch (eB) {} /* Sabu turns toward the cart, his back to the booth */
            n.x = HID[0]; n.y = HID[1]; try { n.el.style.visibility = ''; place(n, 0); } catch (eP) {} beat('creep');
            cam([n, sb].filter(Boolean), null, 0.9); /* the camera settles on the pair before the move */
            later(450, function () {
              move(n, [[st0[0] + 40, st0[1] - 36], [st0[0], st0[1]]], 70, function () { /* round behind him, soft */
                beat('nails:td'); W.ambOn = null; n.el.style.filter = '';
                var T = { q: q, x0: n.x, y0: n.y, who: 'nails', cine: 1, z1: 1.9, zp: 2.5 };
                try {
                  opnTDPlay(n, T, 'nails', false, function () {}, function () { AR._sabuLie = T.lie || null; beat('down'); try { waddle(n, 0, Math.PI / 2); } catch (eW) {} ndZoomOff(function () { later(500, afterDown); }); });
                } catch (eN) { ev('world:13u:err:ndtd:' + (eN && eN.message)); afterDown(); }
              });
            });
          });
        }
        function afterDown() {
          dim(1, '.42');
          cam([n, lk, sb].filter(Boolean), function () {
            if (n) face(n, lk.x, lk.y);
            move(lk, [[548, 470]], 92, function () {
              try { waddle(lk, 0, 0); } catch (eF) {} /* he stands over Sabu facing the booth: his back to the cart */
              talk(ND_TALK, function () {
                beat('talk');
                if (!n) { whisper(); return; }
                n.n13fa = null;
                move(n, [[730, 372], [676, 316], [640, 286]], 78, function () { try { waddle(n, 0, -Math.PI / 2); n.el.style.filter = 'brightness(.62) saturate(.85)'; } catch (eU) {} beat('nails:away'); whisper(); }); /* back to his booth, facing away */
              });
            });
          }, 1.0);
        }
        function whisper() {
          camHigh([r, a].filter(Boolean), function () {
            talk(ND_WHISPER, function () { beat('whisper2'); ryoTry(); });
          }, 1.0);
        }
        function ryoTry() {
          var q2 = { id: 'c2_hustler', s: lk, fa: 0, st: 'idle', sus: 0, key: 'n13look' }, st1 = ndStart('ryo', q2, false), fin = 0;
          function done2() { if (fin) return; fin = 1; ndZoomOff(function () { later(300, function () { try { var rr = ryoSp(); if (rr && a) c2Face(rr, a.x, a.y); if (a) c2Face(a, rr.x, rr.y); } catch (eF) {} cam([r, a, lk].filter(Boolean), function () { talk(ND_CLEAN, function () { beat('clean'); wrapUp(); }); }, 0.8); }); }); }
          cam([r, a, lk].filter(Boolean), function () {
            talk(ND_LOW, function () {
            try { if (a && a.el) a.el.style.visibility = ''; } catch (eAv) {}
            if (a) c2Walk(a, 318, 462, 62, function () { try { c2Face(a, lk.x, lk.y); } catch (e1) {} });
            c2Walk(r, st1[0], st1[1], 58, function () {
              beat('ryo:td'); W.ambOn = null;
              var T2 = { q: q2, x0: r.x, y0: r.y, who: 'ryo', cine: 1, z1: 1.2, zp: 1.5 };
              try { opnTDPlay(r, T2, 'ryo', false, function () {}, function () { AR._lookLie = T2.lie || null; beat('ryo:down'); done2(); }); }
              catch (eR) { ev('world:13u:err:ryotd:' + (eR && eR.message)); done2(); }
            });
            });
          }, 1.0);
        }
        function wrapUp() {
          talk(ND_GLOW[path()] || ND_GLOW.balanced, function () {
            talk(ND_DEMO[path()] || ND_DEMO.balanced, function () {
              alleyCard(function () {
                if (n) { n.n13fa = null; move(n, [[640, 282]], 90, function () { n.bwd = null; waddle(n, 0, Math.PI / 2); n.el.style.filter = 'brightness(.62) saturate(.85)'; beat('nailsback'); }); }
                if (st() === 'paid') go('turn'); sabuGuardOff();
                try { W.camFocus = null; cam(null); } catch (eC) { W.camFocus = null; }
                lockIn(0); W.cut = false; W.busy = false; W.dlg = false; W.c2busy = 0;
                beat('walkup');
              });
            });
          });
        }
        try { move(sb, [[640, 410]], 62, function () { try { waddle(sb, 0, -Math.PI / 2); } catch (eS) {} }); } catch (eM) {}
        c2Walk(r, 158, 430, RUN_SP, function () { hid++; maybeWatch(); });
        if (a) c2Walk(a, 178, 458, RUN_SP, function () { hid++; maybeWatch(); });
        cam([n, sb, lk, lk].filter(Boolean), function () { panDone = 1; maybeWatch(); }, 1.35);
      });
    });
  }

