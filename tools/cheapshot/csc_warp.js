/* @@CSCW (Ernest, Dec 15 2026): the Cheap Shot window's steady phaser, steady05 "Dark Twin Phasers" (cue work: /workspace/cheapshot-cue/warp_steady, drop-in + CUE_PARAMS.md "Steady phaser"). */
/* Cheap Shot target-window STEADY phaser, drop-in for the @@FFF_CSC block. Start in CSC.slo, stop in go() and close(). Keep only the chosen entry in WARPS. Respects sfx switch + volume like CSC.phase. */
(function (root) {
  var NB = null;
  function noiseBuf(c) { if (NB && NB.sampleRate === c.sampleRate) return NB; var n = Math.round(c.sampleRate * 3), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), s = 9; for (var i = 0; i < n; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } return (NB = b); }
  function auto(p, pts, t0, k) { p.setValueAtTime(Math.max(pts[0][1], 0.0001), t0 + pts[0][0] * k); for (var i = 1; i < pts.length; i++) p.exponentialRampToValueAtTime(Math.max(pts[i][1], 0.0001), t0 + pts[i][0] * k); }
  function layers(c, dest, list, t0, k, nodes) {
    var end = 0;
    list.forEach(function (L) {
      var src, g = c.createGain(), last = L.g[L.g.length - 1][0], t1 = L.t1 == null ? last : L.t1, head; end = Math.max(end, t1 * k);
      if (L.k === 'o') { src = c.createOscillator(); src.type = L.w; auto(src.frequency, L.f, t0, k); if (L.det) src.detune.value = L.det; }
      else { src = c.createBufferSource(); src.buffer = noiseBuf(c); src.loop = true; if (L.off) src.loopStart = 0; }
      g.gain.value = 0.0001; auto(g.gain, L.g, t0, k); nodes.push(src, g); head = src;
      (L.flt ? [].concat(L.flt) : []).forEach(function (F) { var f = c.createBiquadFilter(); f.type = F.type; f.Q.value = F.q || 1; auto(f.frequency, F.f, t0, k); head.connect(f); head = f; nodes.push(f); });
      if (L.vib && src.detune) { var vo = c.createOscillator(), vg = c.createGain(); vo.frequency.value = L.vib.hz; vg.gain.value = L.vib.c; vo.connect(vg); vg.connect(src.detune); vo.start(t0); vo.stop(t0 + t1 * k + 0.4); nodes.push(vo, vg); }
      if (L.am) { var ag = c.createGain(), ao = c.createOscillator(), ad = c.createGain(); ag.gain.value = 1 - L.am.d / 2; ao.type = 'sine'; auto(ao.frequency, L.am.f, t0, k); ad.gain.value = L.am.d / 2; ao.connect(ad); ad.connect(ag.gain); head.connect(ag); head = ag; ao.start(t0); ao.stop(t0 + t1 * k + 0.4); nodes.push(ag, ao, ad); }
      head.connect(g); g.connect(dest); src.start(t0 + (L.t0 || 0) * k, L.off || 0); src.stop(t0 + t1 * k + 0.4);
    });
    return end;
  }
  function shaper(c) { var ws = c.createWaveShaper(), cv = new Float32Array(2049); for (var q = 0; q < 2049; q++) { var x = q / 1024 - 1; cv[q] = 0.85 * Math.tanh(x / 0.85); } ws.curve = cv; ws.oversample = '2x'; return ws; }
  /* steady specs (spec.steady): constant pitch, constant level after a 0.6 s fade-in, phaser sweeps at a fixed period, built for ANY length (no time-stretch), so the
   * game can play exactly CSC.WIN long and the wave keeps its rate. Layer: {k, w, hz, lvl, det, vib, am:{hz,d}, flt:[{type,q,hz} | {type:'allpass',q,lo,hi,per,ph}]} */
  function expand(spec, len) {
    var env = function (a) { return [[0, 0.0001], [0.08, a * 0.03], [0.32, a * 0.35], [0.6, a], [len - 0.3, a], [len, 0.0001]]; };
    var sweep = function (F) { var pts = [], half = F.per / 2, up = !(F.ph >= 0.5), t = 0; pts.push([0, up ? F.lo : F.hi]); while (t + half < len + half) { t += half; up = !up; pts.push([Math.min(t, len + half), up ? F.lo : F.hi]); } return pts; };
    return spec.layers.map(function (L) { var o = { k: L.k, g: env(L.lvl) }; if (L.k === 'o') { o.w = L.w; o.f = [[0, L.hz], [len, L.hz]]; if (L.det) o.det = L.det; if (L.vib) o.vib = L.vib; }
      if (L.am) o.am = { f: [[0, L.am.hz], [len, L.am.hz]], d: L.am.d };
      if (L.flt) o.flt = L.flt.map(function (F) { return F.per ? { type: F.type, q: F.q, f: sweep(F) } : { type: F.type, q: F.q, f: [[0, F.hz], [len, F.hz]] }; });
      return o; });
  }
  function play(c, bus, spec, t0, vol, opts) {
    opts = opts || {}; var k = opts.len && spec.len && !spec.steady ? opts.len / spec.len : 1, v = vol == null ? 1 : vol; if (spec.steady) spec = Object.assign({}, spec, { layers: expand(spec, opts.len || spec.len) });
    var out = c.createGain(), rel = c.createGain(), ws = shaper(c), nodes = [out, rel, ws], tail = [];
    out.gain.value = (spec.m == null ? 1 : spec.m) * v; rel.gain.value = 1; out.connect(rel); if (spec.sat === 0) rel.connect(bus); else { rel.connect(ws); ws.connect(bus); }
    var end = layers(c, out, spec.layers, t0, k, nodes), done = false;
    function cleanup(ms) { setTimeout(function () { nodes.concat(tail).forEach(function (x) { try { x.stop && x.stop(); } catch (e) {} try { x.disconnect(); } catch (e) {} }); }, ms); }
    var h = { end: end, release: function (t) { if (done) return; done = true; var T = t == null ? c.currentTime : t, R = spec.relT || 0.3;
      rel.gain.setValueAtTime(1, T); rel.gain.linearRampToValueAtTime(0, T + R); /* linear: holds level early, so it crossfades into the tail instead of dipping first */
      if (spec.tail) { var tg = c.createGain(); tg.gain.value = (spec.tm == null ? spec.m : spec.tm) * v; tg.connect(ws); tail.push(tg); layers(c, tg, spec.tail, T, 1, tail); }
      cleanup((T - c.currentTime + R + 0.6) * 1000); } };
    cleanup((t0 - c.currentTime + end + 0.8) * 1000);
    return h;
  }
  root.CueEngine2 = { play: play, expand: expand };
})(typeof window !== 'undefined' ? window : globalThis);

var WARPS = [{"id":"steady05","steady":true,"len":7,"m":0.6821,"tm":0.6005,"relT":0.3,"layers":[{"k":"n","flt":[{"type":"highpass","q":0.7,"hz":230},{"type":"lowpass","q":0.7,"hz":1100}],"lvl":0.55},{"k":"n","flt":[{"type":"highpass","q":0.7,"hz":230},{"type":"lowpass","q":0.7,"hz":1100},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0}],"lvl":0.55},{"k":"o","w":"sawtooth","hz":82.4,"flt":[{"type":"highpass","q":0.7,"hz":150},{"type":"lowpass","q":0.9,"hz":850}],"lvl":0.24},{"k":"o","w":"sawtooth","hz":82.4,"flt":[{"type":"highpass","q":0.7,"hz":150},{"type":"lowpass","q":0.9,"hz":850},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0.5},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0.5},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0.5},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0.5}],"lvl":0.24},{"k":"o","w":"sawtooth","hz":123.5,"flt":[{"type":"highpass","q":0.7,"hz":160},{"type":"lowpass","q":0.9,"hz":850}],"lvl":0.15},{"k":"o","w":"sawtooth","hz":123.5,"flt":[{"type":"highpass","q":0.7,"hz":160},{"type":"lowpass","q":0.9,"hz":850},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0.5},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0.5},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0.5},{"type":"allpass","q":0.6,"lo":300,"hi":2200,"per":1.75,"ph":0.5}],"lvl":0.15}],"tail":[{"k":"n","flt":{"type":"bandpass","f":[[0,900],[0.35,200]],"q":1.2},"g":[[0,0.0001],[0.07,0.3],[0.38,0.0001]]},{"k":"o","w":"sine","f":[[0,165],[0.32,82.5]],"g":[[0,0.0001],[0.06,0.24],[0.34,0.0001]]},{"k":"o","w":"triangle","f":[[0,247.5],[0.28,123.75]],"g":[[0,0.0001],[0.06,0.08],[0.3,0.0001]],"flt":{"type":"lowpass","f":[[0,1200],[0.3,1200]],"q":0.7}}]}];
CSC.warpStart = function (id) { CSC.warpStop(); var A = root.AUDIO && root.AUDIO.st; if (!A || !A.ctx || !A.sfxOn) return false; try { var c = A.ctx, bus = A.fx || A.master, vol = A.sfxVol == null ? 1 : A.sfxVol; if (!bus) return false; if (c.state === 'suspended') c.resume(); var spec = null; WARPS.forEach(function (s) { if (s.id === (id || CSC.warpId || 'steady05')) spec = s; }); if (!spec) return false; CSC.warpH = CueEngine2.play(c, bus, spec, c.currentTime + 0.005, vol, { len: CSC.WIN / 1000 }); ev('world:csc:sfx:warp:' + spec.id); return true; } catch (e) { ev('world:csc:sfx:err'); return false; } };
CSC.warpStop = function () { var h = CSC.warpH; CSC.warpH = null; if (h) try { h.release(); } catch (e) {} };
