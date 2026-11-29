/* v6.5.67 (Erik t808u): eerie environmental inspect cues.
   Physical room sounds with echo (creak, well, pipe, drip, floorboard, latch),
   0.6–1.8 s, WebAudio oscillators + noise + delay only (no samples).
   FFF_INTERACT_SFX = 1..6, default 1.
   Shared by index.html (via AUDIO.interactSfx) and the offline renderer. */
(function (root) {
  var INFO = [
    { id: 1, name: 'Door Creak', desc: 'A slow wooden door easing open on a dry hinge.' },
    { id: 2, name: 'Well Pebble', desc: 'A pebble falls, then a plop echoes down the well.' },
    { id: 3, name: 'Pipe Groan', desc: 'A distant metal pipe stresses and rings in the walls.' },
    { id: 4, name: 'Cave Drip', desc: 'A single drip, then the cave answers it back.' },
    { id: 5, name: 'Floorboard', desc: 'An old board gives, with a faint breath of wind.' },
    { id: 6, name: 'Rusty Latch', desc: 'A chain shifts and a rusty latch settles, with echo.' }
  ];

  function cueId(n) {
    n = n | 0;
    return n >= 1 && n <= 6 ? n : 1;
  }

  function noiseBuf(c) {
    var n = Math.max(1, Math.round(c.sampleRate * 0.6)), b = c.createBuffer(1, n, c.sampleRate);
    var d = b.getChannelData(0), i, acc = 0;
    for (i = 0; i < n; i++) { acc = acc * 0.96 + (Math.random() * 2 - 1) * 0.04; d[i] = acc * 8 + (Math.random() * 2 - 1) * 0.25; }
    return b;
  }

  function tone(c, dest, type, f0, f1, t0, dur, peak, atk) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1 && Math.abs(f1 - f0) > 0.5) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    atk = atk == null ? 0.01 : atk;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + Math.max(0.003, atk));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest);
    o.start(t0); o.stop(t0 + dur + 0.03);
    return o;
  }

  function noise(c, dest, t0, dur, peak, f0, q, type, atk, f1) {
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf(c); s.loop = true;
    f.type = type || 'bandpass';
    f.frequency.setValueAtTime(Math.max(40, f0), t0);
    if (f1 && Math.abs(f1 - f0) > 1) f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    f.Q.value = q || 4;
    atk = atk == null ? 0.006 : atk;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t0); s.stop(t0 + dur + 0.02);
    return { s: s, f: f, g: g };
  }

  /* Stick-slip wood scrape: bandpassed noise amplitude-modulated at a slow, falling rate. */
  function creak(c, dest, t0, dur, f0, f1, q, peak, rate0, rate1) {
    var s = c.createBufferSource(), bp = c.createBiquadFilter(), am = c.createGain(), out = c.createGain();
    s.buffer = noiseBuf(c); s.loop = true;
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(Math.max(80, f0), t0);
    bp.frequency.exponentialRampToValueAtTime(Math.max(80, f1 || f0), t0 + dur * 0.62);
    if (f0) bp.frequency.exponentialRampToValueAtTime(Math.max(80, (f0 + (f1 || f0)) * 0.45), t0 + dur);
    bp.Q.value = q || 9;
    var lfo = c.createOscillator(), lg = c.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(rate0 || 12, t0);
    lfo.frequency.linearRampToValueAtTime(rate1 || 7, t0 + dur);
    lg.gain.value = peak * 0.72;
    am.gain.setValueAtTime(peak * 0.22, t0);
    lfo.connect(lg); lg.connect(am.gain);
    out.gain.setValueAtTime(0.0001, t0);
    out.gain.exponentialRampToValueAtTime(1, t0 + 0.08);
    out.gain.setValueAtTime(1, t0 + dur * 0.35);
    out.gain.exponentialRampToValueAtTime(0.35, t0 + dur * 0.55);
    out.gain.exponentialRampToValueAtTime(1, t0 + dur * 0.7);
    out.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(bp); bp.connect(am); am.connect(out); out.connect(dest);
    s.start(t0); s.stop(t0 + dur + 0.02);
    lfo.start(t0); lfo.stop(t0 + dur + 0.02);
  }

  /* One-shot delay echo. Feedback is ramped to 0 so nothing keeps running. */
  function echoBus(c, dest, t, delayS, fbAmt, lpHz, life) {
    var del = c.createDelay(2.0), fb = c.createGain(), lp = c.createBiquadFilter(), dryIn = c.createGain();
    del.delayTime.setValueAtTime(delayS, t);
    fb.gain.setValueAtTime(fbAmt, t);
    fb.gain.setValueAtTime(fbAmt, t + life * 0.55);
    fb.gain.exponentialRampToValueAtTime(0.0001, t + life);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(lpHz, t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(200, lpHz * 0.35), t + life);
    dryIn.connect(dest);
    dryIn.connect(del);
    del.connect(lp); lp.connect(fb); fb.connect(del);
    lp.connect(dest);
    return dryIn;
  }

  function schedule(c, dest, t, id, vol) {
    id = cueId(id);
    vol = vol == null ? 0.55 : vol;
    t = t || 0;
    if (id === 1) {
      /* Door Creak ~1.55 s */
      var d1 = echoBus(c, dest, t, 0.09, 0.28, 1400, 1.5);
      tone(c, d1, 'sine', 70, 42, t, 0.12, vol * 0.28, 0.008);
      creak(c, d1, t + 0.04, 1.42, 380, 780, 10, vol * 0.9, 13, 6.5);
      creak(c, d1, t + 0.18, 1.2, 220, 410, 7, vol * 0.4, 8, 5);
      tone(c, d1, 'sine', 180, 130, t + 0.2, 1.15, vol * 0.1, 0.2);
    } else if (id === 2) {
      /* Well Pebble ~1.8 s */
      var w = echoBus(c, dest, t, 0.26, 0.64, 2400, 1.78);
      noise(c, w, t, 0.03, vol * 0.7, 3200, 6, 'bandpass', 0.002);
      tone(c, w, 'sine', 2100, 2100, t, 0.04, vol * 0.22, 0.002);
      noise(c, w, t + 0.06, 0.28, vol * 0.22, 1800, 3, 'bandpass', 0.04, 350);
      tone(c, w, 'sine', 720, 160, t + 0.07, 0.28, vol * 0.16, 0.03);
      tone(c, w, 'sine', 190, 52, t + 0.34, 0.2, vol * 0.7, 0.006);
      noise(c, w, t + 0.34, 0.1, vol * 0.35, 280, 2, 'lowpass', 0.004);
      tone(c, w, 'sine', 90, 40, t + 0.36, 0.22, vol * 0.28, 0.01);
    } else if (id === 3) {
      /* Pipe Groan ~1.7 s — a few inharmonic metal modes, no triangle stack */
      var p = echoBus(c, dest, t, 0.24, 0.58, 1400, 1.7);
      noise(c, p, t, 0.28, vol * 0.16, 640, 3.5, 'bandpass', 0.06, 380);
      tone(c, p, 'sine', 73, 64, t, 1.62, vol * 0.4, 0.12);
      tone(c, p, 'sine', 121, 106, t, 1.55, vol * 0.34, 0.14);
      tone(c, p, 'sine', 197, 172, t + 0.05, 1.45, vol * 0.22, 0.16);
      tone(c, p, 'sine', 263, 229, t + 0.08, 1.3, vol * 0.12, 0.18);
      tone(c, p, 'sine', 411, 358, t + 0.1, 1.05, vol * 0.07, 0.2);
    } else if (id === 4) {
      /* Cave Drip ~1.55 s — discrete, dulling echoes */
      function drip(at, pk, f0, f1, dur) {
        tone(c, dest, 'sine', f0, f1, at, dur, pk, 0.003);
        noise(c, dest, at, 0.025, pk * 0.35, 2400, 5, 'bandpass', 0.002);
      }
      drip(t, vol * 0.85, 1320, 280, 0.16);
      drip(t + 0.29, vol * 0.48, 1180, 250, 0.18);
      drip(t + 0.61, vol * 0.3, 980, 220, 0.2);
      drip(t + 0.96, vol * 0.18, 820, 190, 0.22);
      drip(t + 1.34, vol * 0.1, 700, 170, 0.24);
    } else if (id === 5) {
      /* Floorboard + wind ~1.4 s */
      var wind = c.createBufferSource(), wlp = c.createBiquadFilter(), wg = c.createGain();
      wind.buffer = noiseBuf(c); wind.loop = true;
      wlp.type = 'lowpass'; wlp.frequency.value = 620; wlp.Q.value = 0.6;
      wg.gain.setValueAtTime(0.0001, t);
      wg.gain.exponentialRampToValueAtTime(vol * 0.16, t + 0.35);
      wg.gain.setValueAtTime(vol * 0.14, t + 0.8);
      wg.gain.exponentialRampToValueAtTime(0.0001, t + 1.58);
      wind.connect(wlp); wlp.connect(wg); wg.connect(dest);
      wind.start(t); wind.stop(t + 1.62);
      creak(c, dest, t + 0.03, 0.32, 820, 1280, 11, vol * 0.85, 16, 10);
      creak(c, dest, t + 0.3, 0.28, 560, 740, 9, vol * 0.7, 12, 7);
      tone(c, dest, 'sine', 90, 60, t + 0.3, 0.12, vol * 0.18, 0.006);
    } else {
      /* Rusty Latch ~1.4 s */
      var L = echoBus(c, dest, t, 0.19, 0.48, 2600, 1.38);
      function clink(at, f, pk, dur) {
        tone(c, L, 'sine', f, f * 0.92, at, dur, pk, 0.002);
        tone(c, L, 'triangle', f * 1.53, f * 1.4, at, dur * 0.7, pk * 0.28, 0.002);
        noise(c, L, at, 0.03, pk * 0.4, f * 1.1, 6, 'bandpass', 0.002);
      }
      clink(t, 1880, vol * 0.45, 0.09);
      clink(t + 0.08, 2460, vol * 0.38, 0.08);
      clink(t + 0.17, 1640, vol * 0.4, 0.1);
      noise(c, L, t + 0.2, 0.22, vol * 0.22, 900, 3, 'bandpass', 0.03, 500);
      clink(t + 0.33, 2120, vol * 0.32, 0.08);
      clink(t + 0.44, 1380, vol * 0.28, 0.09);
      tone(c, L, 'sine', 210, 70, t + 0.58, 0.14, vol * 0.7, 0.004);
      noise(c, L, t + 0.58, 0.06, vol * 0.4, 700, 2, 'lowpass', 0.003);
      clink(t + 0.6, 980, vol * 0.22, 0.07);
    }
    return id;
  }

  root.FFF_INTERACT_SFX_INFO = INFO;
  root.FFF_scheduleInteractCue = schedule;
  root.FFF_interactCueId = cueId;
  if (root.FFF_INTERACT_SFX == null) root.FFF_INTERACT_SFX = 1;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
