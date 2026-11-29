/* v6.5.67 (Erik t828u): inspect cue is the recorded echo footstep
   (round 4 #10, DeqstersLab, CC0). One mono 64 kbps mp3, default FFF_INTERACT_SFX = 1.
   loreLook uses AUDIO.interactSfx; all nq_lore spots are in Gōda's Kitsune-no-Yu
   (c2_sento / sento, sentoU, sentoK), so this is the building's inspect sound.
   License: tools/interactsfx/SOURCES.md. No attribution required (CC0). */
(function (root) {
  var INFO = [
    { id: 1, name: 'Echo Footstep', desc: 'A recorded distant footstep with a long room echo.' }
  ];
  /* 1-indexed raw base64 of the embed mp3 (no data-URI prefix). */
  var SAMPLE = [
    null,
    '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'
  ];
  var cache = {};
  var inflight = {};

  function cueId(n) {
    n = n | 0;
    return n === 1 ? 1 : 1;
  }

  function b64ToBuf(b64) {
    var bin = atob(b64), n = bin.length, u = new Uint8Array(n), i;
    for (i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return u.buffer;
  }

  function decode(c, id, cb) {
    id = cueId(id);
    if (cache[id]) { cb(cache[id]); return; }
    if (inflight[id]) { inflight[id].push(cb); return; }
    inflight[id] = [cb];
    var ab = b64ToBuf(SAMPLE[id]);
    var settled = 0;
    function done(buf) {
      if (settled) return;
      settled = 1;
      var q = inflight[id] || [];
      delete inflight[id];
      if (buf) cache[id] = buf;
      q.forEach(function (fn) { try { fn(buf || null); } catch (e) {} });
    }
    try {
      var p = c.decodeAudioData(ab.slice(0), function (b) { done(b); }, function () { done(null); });
      if (p && typeof p.then === 'function') p.then(function (b) { done(b); }).catch(function () { done(null); });
    } catch (e) { done(null); }
  }

  function schedule(c, dest, t0, id, vol) {
    id = cueId(id);
    function play(buf) {
      if (!buf || !c) return;
      var s = c.createBufferSource(), g = c.createGain();
      s.buffer = buf;
      g.gain.value = vol;
      s.connect(g); g.connect(dest);
      var t = t0;
      if (typeof c.currentTime === 'number' && t < c.currentTime) t = c.currentTime;
      try { s.start(t); } catch (e) { try { s.start(0); } catch (e2) {} }
    }
    if (cache[id]) { play(cache[id]); return true; }
    decode(c, id, play);
    return true;
  }

  function preload(c) {
    if (!c || !c.decodeAudioData) return;
    decode(c, 1, function () {});
  }

  root.FFF_INTERACT_SFX_INFO = INFO;
  root.FFF_scheduleInteractCue = schedule;
  root.FFF_interactCueId = cueId;
  root.FFF_preloadInteractCues = preload;
  if (root.FFF_INTERACT_SFX == null) root.FFF_INTERACT_SFX = 1;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
