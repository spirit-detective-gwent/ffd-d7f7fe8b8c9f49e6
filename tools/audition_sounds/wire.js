/* v6568-sounds audition SFX. Not wired. After Erik picks, call e.g.
   FFF_AUDITION.hhStart(1) from hhPlay(), or pack the chosen MP3 into ASSETS.snd.
   Uses the game AudioContext when present (AUDIO.st.ctx / FFF_S2ARC.actx),
   same oscillator types as tools/s2/s2arc.js tone()/drum(). */
(function (root) {
  var A = root.FFF_AUDITION = root.FFF_AUDITION || {};

  function actx() {
    try {
      if (root.FFF_S2ARC && root.FFF_S2ARC.actx) return root.FFF_S2ARC.actx();
    } catch (e1) {}
    try {
      var st = root.AUDIO && root.AUDIO.st;
      if (st && st.ctx) return st.ctx;
    } catch (e2) {}
    return null;
  }
  function sfxOn() {
    try {
      var st = root.AUDIO && root.AUDIO.st;
      return !st || st.sfxOn !== false;
    } catch (e) { return true; }
  }
  function out(c) {
    try {
      var st = root.AUDIO && root.AUDIO.st;
      if (st && st.sfx) return st.sfx;
    } catch (e) {}
    return c.destination;
  }
  function now() {
    var c = actx();
    return c && c.state === 'running' ? c.currentTime : 0;
  }
  function tone(f, t, d, type, g, ramp) {
    var c = actx(); if (!c || !sfxOn()) return;
    try {
      var o = c.createOscillator(), a = c.createGain();
      o.type = type || 'square';
      if (ramp) { o.frequency.setValueAtTime(ramp[0], t); o.frequency.exponentialRampToValueAtTime(Math.max(20, ramp[1]), t + d); }
      else o.frequency.setValueAtTime(f, t);
      a.gain.setValueAtTime(0.0001, t);
      a.gain.exponentialRampToValueAtTime(Math.max(0.0002, g || 0.12), t + 0.008);
      a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(a); a.connect(out(c));
      o.start(t); o.stop(t + d + 0.05);
    } catch (e) {}
  }
  function noiseBurst(t, d, g, hp) {
    var c = actx(); if (!c || !sfxOn()) return;
    try {
      var n = Math.max(1, Math.floor(c.sampleRate * d));
      var buf = c.createBuffer(1, n, c.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
      var s = c.createBufferSource(); s.buffer = buf;
      var f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 2000;
      var a = c.createGain();
      a.gain.setValueAtTime(g || 0.2, t);
      a.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(f); f.connect(a); a.connect(out(c));
      s.start(t); s.stop(t + d + 0.02);
    } catch (e) {}
  }
  function kick(t, g) {
    tone(140, t, 0.2, 'sine', g || 0.4, [140, 42]);
  }
  function midi(n) { return 440 * Math.pow(2, (n - 69) / 12); }

  /* ---- handheld startups (1-6), win (1-3), lose (1-3) ---- */
  A.hhStart = function (id, when) {
    var t = (when != null ? when : now()) + 0.02;
    if (id === 1) { noiseBurst(t, 0.03, 0.2, 2500); tone(midi(76), t, 0.22, 'square', 0.12); tone(midi(83), t + 0.30, 0.62, 'square', 0.16); tone(midi(76), t + 0.30, 0.55, 'triangle', 0.07); }
    else if (id === 2) { [72, 76, 79, 84].forEach(function (p, i) { tone(midi(p), t + 0.02 + i * 0.10, 0.85 - i * 0.08, 'triangle', i < 3 ? 0.12 : 0.16); }); tone(midi(60), t + 0.32, 0.9, 'triangle', 0.06); }
    else if (id === 3) { noiseBurst(t, 0.09, 0.16, 1800); tone(0, t + 0.06, 0.38, 'square', 0.1, [midi(55), midi(78)]); [55, 59, 62, 67].forEach(function (p) { tone(midi(p), t + 0.42, 0.9, 'square', 0.08); }); }
    else if (id === 4) { [[76, 0, 0.16, 0.12], [79, 0.16, 0.15, 0.12], [81, 0.31, 0.15, 0.13], [83, 0.46, 0.16, 0.13], [88, 0.66, 0.72, 0.16]].forEach(function (q) { tone(midi(q[0]), t + q[1], q[2], 'triangle', q[3]); }); }
    else if (id === 5) { noiseBurst(t, 0.02, 0.16, 3000); [72, 79, 76, 84].forEach(function (p, i) { tone(midi(p), t + 0.02 + i * 0.13, i < 3 ? 0.11 : 0.55, 'square', 0.14); }); tone(midi(60), t + 0.41, 0.65, 'triangle', 0.06); }
    else { tone(midi(93), t, 0.22, 'square', 0.12); tone(midi(86), t + 0.16, 0.28, 'square', 0.11); tone(midi(78), t + 0.38, 0.78, 'triangle', 0.12); tone(midi(81), t + 0.38, 0.78, 'triangle', 0.1); }
  };
  A.hhWin = function (id, when) {
    var t = (when != null ? when : now()) + 0.02;
    if (id === 1) { [72, 76, 79, 84].forEach(function (p, i) { tone(midi(p), t + 0.02 + i * 0.08, i < 3 ? 0.18 : 0.7, 'square', 0.13); }); tone(midi(84), t + 0.40, 0.18, 'triangle', 0.1); tone(midi(88), t + 0.52, 0.18, 'triangle', 0.09); tone(midi(84), t + 0.64, 0.55, 'triangle', 0.12); }
    else if (id === 2) { [67, 72, 76].forEach(function (p, i) { tone(midi(p), t + 0.02 + i * 0.16, 0.12, 'square', 0.14); }); tone(midi(72), t + 0.55, 0.75, 'square', 0.13); tone(midi(79), t + 0.55, 0.75, 'square', 0.11); }
    else { [79, 81, 79, 81, 79].forEach(function (p, i) { tone(midi(p), t + 0.02 + i * 0.07, 0.08, 'square', 0.11); }); [[79, 0.40, 0.14], [76, 0.52, 0.14], [72, 0.64, 0.14], [84, 0.80, 0.55]].forEach(function (q) { tone(midi(q[0]), t + q[1], q[2], 'triangle', 0.13); }); }
  };
  A.hhLose = function (id, when) {
    var t = (when != null ? when : now()) + 0.02;
    if (id === 1) { [76, 72, 69].forEach(function (p, i) { tone(midi(p), t + 0.02 + i * 0.22, 0.28, 'triangle', 0.12); }); tone(midi(45), t + 0.72, 0.65, 'square', 0.1); }
    else if (id === 2) { tone(0, t + 0.02, 0.55, 'square', 0.11, [midi(71), midi(52)]); tone(midi(64), t + 0.62, 0.78, 'triangle', 0.1); tone(midi(67), t + 0.62, 0.78, 'triangle', 0.08); }
    else { [[67, 0.04, 0.22, 0.12], [63, 0.36, 0.22, 0.11], [60, 0.68, 0.85, 0.1]].forEach(function (q) { tone(midi(q[0]), t + q[1], q[2], 'triangle', q[3]); }); }
  };

  /* ---- arcade cabinet start / win / lose (beefier) ---- */
  A.arcStart = function (id, when) {
    var t = (when != null ? when : now()) + 0.02;
    if (id === 1) { noiseBurst(t, 0.18, 0.22, 3000); kick(t + 0.05, 0.35); [84, 88, 93].forEach(function (p, i) { tone(midi(p), t + 0.28 + i * 0.10, i < 2 ? 0.12 : 0.32, 'square', 0.1); }); }
    else if (id === 2) { tone(58, t, 0.55, 'sine', 0.16); kick(t + 0.42, 0.45); [57, 64, 69].forEach(function (p, i) { tone(midi(p), t + 0.48 + i * 0.16, i < 2 ? 0.28 : 0.7, 'sawtooth', 0.12); }); }
    else { kick(t, 0.5); tone(0, t, 0.4, 'sine', 0.22, [130, 50]); [[50, 57, 0.06, 0.22], [55, 62, 0.22, 0.22], [62, 69, 0.40, 0.95]].forEach(function (q) { tone(midi(q[0]), t + q[2], q[3], 'sawtooth', 0.11); tone(midi(q[1]), t + q[2], q[3], 'sawtooth', 0.12); }); }
  };
  A.arcWin = function (id, when) {
    var t = (when != null ? when : now()) + 0.02;
    if (id === 1) { kick(t, 0.5); noiseBurst(t, 0.4, 0.2, 2000); [60, 64, 67, 72].forEach(function (p, i) { tone(midi(p), t + 0.16 + i * 0.14, i < 3 ? 0.22 : 1.5, 'sawtooth', 0.12); }); [48, 55, 60, 64, 67].forEach(function (p) { tone(midi(p), t + 0.58, 1.55, 'sawtooth', 0.08); }); }
    else if (id === 2) { [[48, 55, 60, 64, 0], [53, 60, 65, 69, 0.36], [55, 62, 67, 71, 0.72]].forEach(function (q) { kick(t + q[4], 0.4); [q[0], q[1], q[2], q[3]].forEach(function (p) { tone(midi(p), t + q[4], 0.26, 'sawtooth', 0.09); }); }); kick(t + 1.14, 0.5); [48, 55, 60, 64, 72].forEach(function (p) { tone(midi(p), t + 1.14, 1.4, 'sawtooth', 0.1); }); }
    else { kick(t, 0.55); [38, 50, 57, 62, 69].forEach(function (p) { tone(midi(p), t + 0.08, 2.4, 'sawtooth', 0.1); }); [74, 76, 81, 86, 81, 76, 74, 81].forEach(function (p, i) { tone(midi(p), t + 0.35 + i * 0.11, 0.16, 'square', 0.07); }); }
  };
  A.arcLose = function (id, when) {
    var t = (when != null ? when : now()) + 0.02;
    if (id === 1) { kick(t, 0.55); [64, 60, 59, 57].forEach(function (p, i) { var d = i < 3 ? 0.4 : 1.4; tone(midi(p), t + 0.22 + i * 0.28, d, 'sawtooth', 0.12); tone(midi(p - 12), t + 0.22 + i * 0.28, d, 'sawtooth', 0.08); }); tone(0, t + 0.9, 1.8, 'sine', 0.14, [55, 32]); }
    else if (id === 2) { kick(t, 0.5); tone(0, t + 0.12, 1.05, 'sawtooth', 0.12, [midi(70), midi(36)]); tone(midi(52), t + 1.15, 1.2, 'sawtooth', 0.12); tone(midi(55), t + 1.15, 1.2, 'sawtooth', 0.08); }
    else { kick(t, 0.5); [50, 56, 55, 61].forEach(function (p) { tone(midi(p), t + 0.04, 0.45, 'sawtooth', 0.1); }); [62, 58, 55, 50].forEach(function (p, i) { tone(midi(p), t + 0.55 + i * 0.28, i < 3 ? 0.35 : 1.4, 'sawtooth', 0.12); }); }
  };
})(typeof window !== 'undefined' ? window : this);
