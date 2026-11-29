/* v6.5.67 (Erik t805u): mysterious "you noticed something" interact cues.
   Resident Evil-style puzzle-notice stings, 0.4–1.2 s, WebAudio oscillators
   + short noise only (no samples). FFF_INTERACT_SFX = 1..6, default 1.
   Shared by index.html (via AUDIO.interactSfx) and the offline renderer. */
(function (root) {
  var INFO = [
    { id: 1, name: 'Glass Notice', desc: 'A glassy high chime with a short reverb tail.' },
    { id: 2, name: 'Low Swell', desc: 'A low string swell answered by a soft bell.' },
    { id: 3, name: 'Music Box', desc: 'Two unresolved music-box notes, slightly inharmonic.' },
    { id: 4, name: 'Crystal Drop', desc: 'Three descending glass tones that fade into the room.' },
    { id: 5, name: 'Muted Piano', desc: 'A felt-hammer piano dyad, quiet and close.' },
    { id: 6, name: 'Hollow Ping', desc: 'A hollow wood knock, then a high airy ping.' }
  ];

  function cueId(n) {
    n = n | 0;
    return n >= 1 && n <= 6 ? n : 1;
  }

  function noiseBuf(c) {
    var n = Math.max(1, Math.round(c.sampleRate * 0.25));
    var b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), i;
    for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  function tone(c, dest, type, f0, f1, t0, dur, peak, atk) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1 && Math.abs(f1 - f0) > 0.5) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    atk = atk == null ? 0.01 : atk;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + Math.max(0.004, atk));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest);
    o.start(t0); o.stop(t0 + dur + 0.03);
    return o;
  }

  function noise(c, dest, t0, dur, peak, f0, q, type, atk) {
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf(c); s.loop = true;
    f.type = type || 'bandpass'; f.frequency.setValueAtTime(f0, t0); f.Q.value = q || 4;
    atk = atk == null ? 0.004 : atk;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t0); s.stop(t0 + dur + 0.02);
  }

  function schedule(c, dest, t, id, vol) {
    id = cueId(id);
    vol = vol == null ? 0.55 : vol;
    t = t || 0;
    if (id === 1) {
      /* Glass Notice ~1.05 s */
      tone(c, dest, 'sine', 2093, 2093, t, 0.95, vol * 0.62, 0.008);
      tone(c, dest, 'sine', 2101, 2101, t, 0.85, vol * 0.18, 0.01);
      tone(c, dest, 'triangle', 1568, 1568, t, 0.8, vol * 0.22, 0.012);
      tone(c, dest, 'sine', 3136, 3136, t, 0.55, vol * 0.16, 0.008);
      tone(c, dest, 'sine', 2093, 2093, t + 0.13, 0.78, vol * 0.26, 0.012);
      tone(c, dest, 'sine', 2093, 2093, t + 0.27, 0.65, vol * 0.11, 0.014);
    } else if (id === 2) {
      /* Low Swell ~1.15 s */
      tone(c, dest, 'triangle', 110, 98, t, 1.12, vol * 0.42, 0.22);
      tone(c, dest, 'sawtooth', 55, 49, t, 1.1, vol * 0.12, 0.28);
      tone(c, dest, 'sine', 880, 880, t + 0.22, 0.82, vol * 0.48, 0.012);
      tone(c, dest, 'sine', 1760, 1760, t + 0.22, 0.55, vol * 0.16, 0.01);
      tone(c, dest, 'triangle', 1320, 1320, t + 0.24, 0.6, vol * 0.12, 0.014);
    } else if (id === 3) {
      /* Music Box ~0.9 s — F#6 then D6, slightly inharmonic */
      tone(c, dest, 'triangle', 1480, 1480, t, 0.7, vol * 0.55, 0.006);
      tone(c, dest, 'sine', 2964, 2964, t, 0.4, vol * 0.14, 0.005);
      tone(c, dest, 'sine', 2220, 2220, t, 0.45, vol * 0.08, 0.006);
      tone(c, dest, 'triangle', 1174.7, 1174.7, t + 0.22, 0.72, vol * 0.5, 0.007);
      tone(c, dest, 'sine', 2352, 2352, t + 0.22, 0.38, vol * 0.12, 0.006);
    } else if (id === 4) {
      /* Crystal Drop ~1.05 s — Eb7, Bb6, F6 */
      tone(c, dest, 'sine', 2489, 2489, t, 0.7, vol * 0.5, 0.007);
      tone(c, dest, 'sine', 2498, 2498, t, 0.55, vol * 0.12, 0.008);
      tone(c, dest, 'sine', 1864.7, 1864.7, t + 0.1, 0.75, vol * 0.46, 0.008);
      tone(c, dest, 'sine', 1396.9, 1396.9, t + 0.21, 0.85, vol * 0.42, 0.01);
      tone(c, dest, 'triangle', 698.5, 698.5, t + 0.21, 0.7, vol * 0.12, 0.02);
    } else if (id === 5) {
      /* Muted Piano ~1.0 s — A4 + E5 */
      noise(c, dest, t, 0.045, vol * 0.22, 1800, 0.8, 'lowpass', 0.002);
      tone(c, dest, 'sine', 440, 440, t, 0.95, vol * 0.5, 0.004);
      tone(c, dest, 'triangle', 880, 880, t, 0.55, vol * 0.16, 0.004);
      tone(c, dest, 'sine', 659.25, 659.25, t + 0.04, 0.9, vol * 0.4, 0.005);
      tone(c, dest, 'triangle', 1318.5, 1318.5, t + 0.04, 0.45, vol * 0.1, 0.006);
    } else {
      /* Hollow Ping ~1.05 s */
      tone(c, dest, 'sine', 190, 70, t, 0.14, vol * 0.45, 0.004);
      noise(c, dest, t, 0.07, vol * 0.2, 420, 2.4, 'bandpass', 0.003);
      tone(c, dest, 'sine', 2637, 2637, t + 0.11, 0.88, vol * 0.42, 0.01);
      tone(c, dest, 'sine', 2648, 2648, t + 0.11, 0.7, vol * 0.1, 0.012);
      tone(c, dest, 'sine', 2637, 2637, t + 0.38, 0.6, vol * 0.12, 0.02);
    }
    return id;
  }

  root.FFF_INTERACT_SFX_INFO = INFO;
  root.FFF_scheduleInteractCue = schedule;
  root.FFF_interactCueId = cueId;
  if (root.FFF_INTERACT_SFX == null) root.FFF_INTERACT_SFX = 1;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
