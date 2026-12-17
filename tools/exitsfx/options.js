/* The Blade and the Flame - ONE building-exit sound for the whole game (Ch1 school + Ch2 town/bases). Options exit_A..exit_E.
 * Pure WebAudio synthesis, no samples (nothing to license). FFF_EXIT.opts.X(ctx, out, t0) schedules option X on any
 * (Offline)AudioContext; FFF_EXIT.bake(ctx, X, cb) renders it once (OfflineAudioContext, ~1 ms) into an AudioBuffer so
 * every exit is one buffer play: no oscillators or loops left running (60fps rule).
 *
 * WIRE-IN (after Erik picks; not applied). Use a NEW key 'exit', not 'door': 'door' (no asset today, so silent) is also
 * called on ENTRIES and room-to-room doors (c2Enter, libGo, artGo, cafGo, fldGo, gymGo, srGo...), which should stay as they are.
 *   1) inside the AUDIO closure after init():  FFF_EXIT.bake(A.ctx, '<pick>', function (b) { A.buf.exit = b; });
 *   2) the exit call sites (index.html line numbers at ch1-int 1d68163):
 *      - Ch1 intExit()            24166  if (!quiet) AU.play('tap')            -> AU.play('exit', { gain: 0.5 })
 *        (covers the main hall exit, classrooms/dungeons/bases that leave through intExit, nurse room, gym)
 *      - Ch1 training side door   24219  intExit(); AU.play('door', {gain:.5}) -> intExit();  (intExit now plays it; avoids a double)
 *      - Ch1 staff room exit      77429  intExit(); AU.play('door', {gain:.45})-> intExit();
 *      - Ch2 c2Out(k)             29901  AU.play('door', { gain: 0.45 })     -> AU.play('exit', { gain: 0.5 })
 *        (every Ch2 shop/base exit, incl. the scripted Nails-route walk-outs at 47922, 48068, 48324)
 *      - c2Leave() calls intExit(true) (quiet) on purpose: Ch2 -> Ch1 travel keeps its own fade, no exit sound.
 *   3) the Nails-route banners that currently stack on the exit (47921, 48067, 48323) move to the c2Out fade-in callback,
 *      so the order in game is: exit sound on reappearing, banner + its 'select'/'roundwin' cue just after.
 * Gains are tuned so the rendered files sit at the same loudness; TRIM[] is the per-option fine trim. */
(function (root) {
  'use strict';
  var SEED = 1234567;
  function rnd() { SEED = (SEED * 1103515245 + 12345) & 0x7fffffff; return SEED / 0x7fffffff; }
  function noise(ctx, dur, pink) {
    var n = Math.max(1, Math.round(ctx.sampleRate * dur)), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), l = 0;
    for (var i = 0; i < n; i++) { var w = rnd() * 2 - 1; if (pink) { l = 0.97 * l + 0.03 * w; d[i] = l * 5; } else d[i] = w; }
    var s = ctx.createBufferSource(); s.buffer = b; return s;
  }
  function env(g, t, pts) { g.gain.setValueAtTime(0.0001, t); pts.forEach(function (p) { g.gain[p[2] === 'lin' ? 'linearRampToValueAtTime' : 'exponentialRampToValueAtTime'](Math.max(0.0001, p[1]), t + p[0]); }); }
  function filt(ctx, type, f, q) { var x = ctx.createBiquadFilter(); x.type = type; x.frequency.value = f; if (q != null) x.Q.value = q; return x; }
  function chain(nodes) { for (var i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); return nodes[nodes.length - 1]; }
  /* a noise burst through one filter with an envelope */
  function burst(ctx, out, t, dur, type, f, q, pts, pink) { var s = noise(ctx, dur, pink), fl = filt(ctx, type, f, q), g = ctx.createGain(); env(g, t, pts); chain([s, fl, g, out]); s.start(t); s.stop(t + dur); return fl; }
  function tone(ctx, out, t, f, dur, type, peak, decay, f2) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); env(g, t, [[0.004, peak], [decay || dur, 0.0001]]); chain([o, g, out]); o.start(t); o.stop(t + dur + 0.02); }
  /* one footstep on asphalt: soft heel thump + grit scuff */
  function step(ctx, out, t, k) { k = k || 1; tone(ctx, out, t, 95, 0.09, 'sine', 0.35 * k, 0.08, 60); burst(ctx, out, t, 0.08, 'bandpass', 1800, 0.9, [[0.004, 0.22 * k], [0.07, 0.0001]]); burst(ctx, out, t + 0.03, 0.06, 'highpass', 3500, 0.7, [[0.005, 0.06 * k], [0.05, 0.0001]]); }

  var opts = {
    /* A: a clean door slide on its rail, a soft stop, then a gentle open-air swell as you step out */
    A: function (ctx, out, t) {
      var rail = burst(ctx, out, t, 0.30, 'bandpass', 420, 2.2, [[0.05, 0.22], [0.24, 0.16, 'lin'], [0.29, 0.0001]], true);
      rail.frequency.setValueAtTime(380, t); rail.frequency.linearRampToValueAtTime(600, t + 0.29);
      tone(ctx, out, t + 0.29, 200, 0.08, 'triangle', 0.26, 0.07, 145); burst(ctx, out, t + 0.29, 0.03, 'bandpass', 2000, 1.4, [[0.002, 0.16], [0.025, 0.0001]]);
      var air = burst(ctx, out, t + 0.30, 0.62, 'lowpass', 400, 0.6, [[0.2, 0.16], [0.6, 0.0001]], true);
      air.frequency.setValueAtTime(400, t + 0.3); air.frequency.exponentialRampToValueAtTime(1800, t + 0.55); air.frequency.exponentialRampToValueAtTime(600, t + 0.9);
    },
    /* B: the night street opens up around you (air swell) and Ryo's first step lands outside */
    B: function (ctx, out, t) {
      var sw = burst(ctx, out, t, 1.0, 'lowpass', 300, 0.7, [[0.35, 0.3], [0.6, 0.2, 'lin'], [0.98, 0.0001]], true);
      sw.frequency.setValueAtTime(300, t); sw.frequency.exponentialRampToValueAtTime(2200, t + 0.4); sw.frequency.exponentialRampToValueAtTime(700, t + 0.95);
      step(ctx, out, t + 0.32, 1); step(ctx, out, t + 0.62, 0.55);
    },
    /* C: a light latch click, then a short outdoor-air whoosh */
    C: function (ctx, out, t) {
      burst(ctx, out, t, 0.022, 'highpass', 2400, 0.7, [[0.002, 0.26], [0.018, 0.0001]]);
      tone(ctx, out, t, 1180, 0.09, 'sine', 0.045, 0.08);
      burst(ctx, out, t + 0.05, 0.025, 'bandpass', 1400, 1.2, [[0.002, 0.2], [0.022, 0.0001]]); tone(ctx, out, t + 0.05, 150, 0.06, 'triangle', 0.2, 0.05, 105);
      var wh = burst(ctx, out, t + 0.1, 0.55, 'bandpass', 700, 0.9, [[0.2, 0.26], [0.53, 0.0001]], true);
      wh.frequency.setValueAtTime(600, t + 0.1); wh.frequency.exponentialRampToValueAtTime(2400, t + 0.32); wh.frequency.exponentialRampToValueAtTime(800, t + 0.64);
    },
    /* D: a warm, soft two-note step-out tone (low, rounded, rising a fifth): a UI cue, not a jingle */
    D: function (ctx, out, t) {
      [[220, 0], [329.6, 0.14]].forEach(function (n) {
        var o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = filt(ctx, 'lowpass', 900, 0.5), g = ctx.createGain();
        o.type = 'triangle'; o.frequency.value = n[0]; o2.type = 'sine'; o2.frequency.value = n[0] * 2.003;
        var g2 = ctx.createGain(); g2.gain.value = 0.18; o2.connect(g2); g2.connect(lp); o.connect(lp);
        env(g, t + n[1], [[0.025, 0.2], [0.42, 0.0001]]); chain([lp, g, out]); o.start(t + n[1]); o2.start(t + n[1]); o.stop(t + n[1] + 0.45); o2.stop(t + n[1] + 0.45);
      });
      burst(ctx, out, t + 0.1, 0.5, 'lowpass', 700, 0.5, [[0.15, 0.05], [0.48, 0.0001]], true);
    },
    /* E: just two quiet footsteps on asphalt with a faint scuff: the most minimal, never tiring */
    E: function (ctx, out, t) {
      step(ctx, out, t + 0.02, 1); step(ctx, out, t + 0.30, 0.8);
      burst(ctx, out, t + 0.32, 0.25, 'bandpass', 2600, 0.8, [[0.03, 0.05], [0.22, 0.0001]]);
    }
  };
  var LEN = { A: 0.95, B: 1.05, C: 0.75, D: 0.7, E: 0.6 };
  /* per-option trim so all five sit at the same loudness (from the render pass, RMS-matched) */
  var TRIM = { A: 1.046, B: 0.324, C: 1.67, D: 0.548, E: 0.72 }; /* baked = same loudness as the 'select' banner cue (300 ms window RMS); call it at gain 0.5 */
  function bake(ctx, k, cb) {
    var OC = root.OfflineAudioContext || root.webkitOfflineAudioContext, sr = (ctx && ctx.sampleRate) || 44100;
    var oc = new OC(1, Math.ceil(sr * LEN[k]), sr), g = oc.createGain(); g.gain.value = TRIM[k]; g.connect(oc.destination); SEED = 1234567; opts[k](oc, g, 0);
    var p = oc.startRendering(); if (p && p.then) p.then(cb); else oc.oncomplete = function (e) { cb(e.renderedBuffer); };
  }
  root.FFF_EXIT = { opts: opts, len: LEN, trim: TRIM, bake: bake };
})(typeof window !== 'undefined' ? window : this);
