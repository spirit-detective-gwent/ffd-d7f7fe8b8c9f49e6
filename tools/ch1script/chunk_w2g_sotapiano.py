# chunk W2G-SOTAPNO (Erik t1204u): the Music Room piano scene.
# (1) Ryo and Aoi walked a straight line from the doorway (480,520 / 470,572) to the bench and cut through the front-left chair
#     (block [398,422,442,478]). They now walk the open lane left of the chair columns first (sotaVia/sotaLane), from any start.
# (2) The keys looped (sotaTuneLoop(1) on room entry) until the fade AFTER Sota had walked out. Now the four notes play only on the
#     lines flagged { keys: ... } (sotaKeysL), stop when the line closes, and are hard-stopped (gain ramp + osc stop) when Sota stands.
T = 'W2G-SOTAPNO'
# --- (2) flag the lines about the keys ---
rep(r"""  scared1: [['', '<p class="dim">Sota sits at the piano, back to the door. He taps four keys. Again.</p>'],""",
    r"""  scared1: [['', '<p class="dim">Sota sits at the piano, back to the door. He taps four keys. Again.</p>', { keys: 'once' }],""", tag=T)
rep(r"""    ['s_boy', 'I keep playing these four notes. It\u2019s the only thing that still sounds normal.'],""",
    r"""    ['s_boy', 'I keep playing these four notes. It\u2019s the only thing that still sounds normal.', { keys: 'loop' }],""", tag=T)
rep(r"""    ['', '<p class="dim">Sota breathes out. The four notes come again, softer. A game\u2019s start-up tune.</p>'],""",
    r"""    ['', '<p class="dim">Sota breathes out. The four notes come again, softer. A game\u2019s start-up tune.</p>', { keys: 'soft' }],""", tag=T)
# no loop on room entry
rep(r"""        sotaTuneLoop(1);
      W.ryo.x = 480; W.ryo.y = 520;""",
    r"""        /* W2G-SOTAPNO: no keys on entry; they play only on the lines about them (sotaKeysL) */
      W.ryo.x = 480; W.ryo.y = 520;""", tag=T)
rep(r"""    sotaN(SOTA_X.scared1), [['@fn', function (nx) { actTo(W.ryo, SOTA_PNO.bx + 50, SOTA_PNO.fy + 4, 140, function () {""",
    r"""    sotaKeysL(sotaN(SOTA_X.scared1)), [['@fn', function (nx) { sotaVia(W.ryo, sotaLane(W.ryo, 352).concat([[SOTA_PNO.bx + 50, SOTA_PNO.fy + 4]]), 140, function () {""", tag=T)
rep(r"""sotaRyoKneelSide(); setTimeout(nx, 200); }); actTo(W.aoi, SOTA_PNO.bx + 122, SOTA_PNO.fy + 44, 120, function () { W.aoi.dir = 1; animWalk(W.aoi, 0); }); }]],
    sotaN(SOTA_X.scared2),""",
    r"""sotaRyoKneelSide(); setTimeout(nx, 200); }); sotaVia(W.aoi, sotaLane(W.aoi, 374).concat([[SOTA_PNO.bx + 122, SOTA_PNO.fy + 44]]), 120, function () { W.aoi.dir = 1; animWalk(W.aoi, 0); }); }]],
    sotaKeysL(sotaN(SOTA_X.scared2)),""", tag=T)
# stop the keys the moment he stands
rep(r"""ev('world:sota:scared:walkout'); sotaPianoStand(kid);""",
    r"""ev('world:sota:scared:walkout'); sotaTuneLoop(0); ev('world:sota:keys:off:stand:' + (W.sotaTL ? 'timer' : '-') + ':' + (W.sotaKey ? 'osc' : '-')); sotaPianoStand(kid);""", tag=T)
rep(r"""var lvl = (kind === 'clean' ? 0.05 : piano ? 0.11 : 0.1) * v;""",
    r"""var lvl = (kind === 'clean' ? 0.05 : piano ? (W.sotaKeySoft ? 0.05 : 0.11) : 0.1) * v; /* W2G-SOTAPNO: the 'softer' pass */""", tag=T)
# remember the sounding pass so it can be cut off
rep(r"""  o.connect(g); g.connect(X.o); o.start(t); vb.start(t); sotaNode(X, o, t + len + 0.05); sotaNode(X, vb, t + len + 0.05); return len; }""",
    r"""  o.connect(g); g.connect(X.o); o.start(t); vb.start(t); sotaNode(X, o, t + len + 0.05); sotaNode(X, vb, t + len + 0.05); if (piano) W.sotaKey = { c: c, g: g, n: [o, vb] }; return len; }""", tag=T)
rep(r"""/* the Music Room: Sota taps the start-up tune on the piano keys, over and over, for as long as the scene runs (cleared on exit) */
function sotaTuneLoop(on) { if (W.sotaTL) { clearTimeout(W.sotaTL); W.sotaTL = 0; } if (!on) return; ev('world:sota:tune:loop'); (function go() { var len = sotaSndTune('piano'); W.sotaTL = setTimeout(go, Math.round((len + 0.75) * 1000)); })(); }""",
    r"""/* the Music Room: Sota taps the start-up tune on the piano keys. W2G-SOTAPNO: on = 1 loops (only while the 'loop' line is open), 'once' / 'soft' = one pass;
 * 0 clears the timer AND fades out the pass still sounding (80 ms), so nothing rings on after the line or after he stands. The loop also ends itself if the scene is gone. */
function sotaKeyCut() { var K = W.sotaKey; W.sotaKey = null; if (!K) return; try { var t = K.c.currentTime; K.g.gain.cancelScheduledValues(t); K.g.gain.setValueAtTime(Math.max(0.0001, K.g.gain.value), t); K.g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); K.n.forEach(function (n) { try { n.stop(t + 0.1); } catch (e1) {} }); } catch (e) {} }
function sotaTuneLoop(on) { var was = !!(W.sotaTL || W.sotaKey); if (W.sotaTL) { clearTimeout(W.sotaTL); W.sotaTL = 0; } if (!on) { sotaKeyCut(); if (was) ev('world:sota:tune:stop'); return; } sotaKeyCut();
  if (on === 'once' || on === 'soft') { ev('world:sota:tune:' + on); W.sotaKeySoft = on === 'soft'; sotaSndTune('piano'); W.sotaKeySoft = false; return; }
  ev('world:sota:tune:loop'); (function go() { W.sotaTL = 0; if (!W.on || !W.cut || !W.inside || W.inside.id !== 'cmus') { sotaKeyCut(); ev('world:sota:tune:stop:gone'); return; } var len = sotaSndTune('piano'); W.sotaTL = setTimeout(go, Math.round((len + 0.75) * 1000)); })(); }
/* W2G-SOTAPNO: lines flagged { keys: 'once' | 'loop' | 'soft' } get the keys while that line is open, then silence */
function sotaKeysL(L) { var out = []; L.forEach(function (l) { var k = l && l[2] && l[2].keys; if (!k) { out.push(l); return; }
  out.push(['@fn', function (nx) { sotaTuneLoop(k === 'loop' ? 1 : k); nx(); }], l, ['@fn', function (nx) { sotaTuneLoop(0); nx(); }]); }); return out; }
/* W2G-SOTAPNO: walk a list of points; sotaLane = the open lane left of the chair columns (chairs x 398-822, rows y 258-368 / 422-478) */
function sotaVia(s, pts, spd, cb) { var i = 0; (function nx() { if (i >= pts.length) { if (cb) cb(); return; } var p = pts[i++]; actTo(s, p[0], p[1], spd, nx); })(); }
function sotaLane(s, lx) { if (!s || s.x < lx + 12) return []; var y = s.y > 478 ? Math.max(530, Math.min(562, s.y)) : s.y < 258 ? 236 : 395; return [[s.x, y], [lx, y]]; }""", tag=T)
