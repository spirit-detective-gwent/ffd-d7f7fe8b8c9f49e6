/* CRASHFIX v2 STREAM: BGM streams through <audio> elements into the same gain graph (A.sg -> A.mus), so no track is decoded into PCM
 * (47-59 MB per track before). Loops stay gapless: each track has two voices; shortly before loopEnd the idle voice starts at loopStart,
 * is re-aligned while still silent, and a short equal-power crossfade at the seam hides the hand-over. Whole-file loops (LOOP 1) use the same
 * seam at duration - 0.03 s (no mp3 padding gap). Fades, ducking and the sync start work as before. Falls back to the buffer path if the
 * browser cannot route a media element (A.strm stays 0). */
var SEAM = 0.09, SILENT_WAV = 'data:audio/wav;base64,UklGRnQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YVAAAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
function stVoice() { var el = new Audio(), n = null; el.preload = 'auto'; try { el.setAttribute('playsinline', ''); el.setAttribute('webkit-playsinline', ''); } catch (e) {}
  n = A.ctx.createMediaElementSource(el); var g = A.ctx.createGain(); g.gain.value = 0; n.connect(g); return { el: el, n: n, g: g, busy: 0 }; }
function streamInit() { /* runs inside the unlock tap: every pooled element is played once there, so later plays need no gesture (iOS) */
  if (A.strm || A.noStrm || !A.ctx || !A.ctx.createMediaElementSource || !root.Audio) return;
  try { A.pool = []; for (var i = 0; i < 4; i++) { var v = stVoice(); A.pool.push(v); v.el.muted = true; v.el.src = SILENT_WAV; var p = v.el.play(); (function (el) { if (p && p.then) p.then(function () { el.pause(); el.muted = false; }, function () { el.muted = false; }); else { el.pause(); el.muted = false; } })(v.el); }
    A.strm = 1; A.stT = { arm: stArm, loop: stLoop }; evMus('stream:on'); } catch (e) { A.strm = 0; A.noStrm = 1; A.pool = []; evMus('stream:off'); } }
function stTake() { for (var i = 0; i < A.pool.length; i++) if (!A.pool[i].busy) { A.pool[i].busy = 1; return A.pool[i]; }
  var v = stVoice(); v.busy = 1; A.pool.push(v); evMus('stream:grow:' + A.pool.length); return v; }
function stFree(v) { if (!v) return; try { v.el.pause(); } catch (e) {} try { v.g.gain.cancelScheduledValues(0); v.g.gain.value = 0; v.g.disconnect(); } catch (e2) {} v.el.onended = null; v.el.onloadedmetadata = null; v.el._pend = null; v.el._wantPlay = 0; v.busy = 0; }
function stPlay(el) { if (el._pend != null) { el._wantPlay = 1; return; } el._wantPlay = 0; try { var p = el.play(); if (p && p.catch) p.catch(function () { evMus('stream:playfail'); }); } catch (e) {} }
function stSet(v, url, pos) { var el = v.el; if (!el._stMeta) { el._stMeta = 1; el.addEventListener('loadedmetadata', function () { if (el._pend == null) return; try { el.currentTime = el._pend; } catch (e) {} el._pend = null; if (el._wantPlay) stPlay(el); }); }
  if (el.getAttribute('src') !== url) { el._pend = pos; el._wantPlay = 0; el.src = url; try { el.load(); } catch (e) {} return; }
  if (el.readyState < 1) { el._pend = pos; return; } el._pend = null; try { el.currentTime = pos; } catch (e2) {} }
function stLoop(T) { var lp = LOOP[T.name], d = T.cur.el.duration; if (!lp) return null;
  if (lp.length && lp[1] > (lp[0] || 0)) return [lp[0] || 0, Math.min(lp[1], d || lp[1])];
  return d > 1 ? [0, Math.max(0.05, d - 0.03)] : null; }
function stArm(T) { clearTimeout(T.tm); if (T.dead || !LOOP[T.name]) return; var r = stLoop(T); if (!r || T.cur.el._pend != null || T.cur.el.paused || T.cur.el.seeking) { T.tm = setTimeout(function () { stArm(T); }, 250); return; } /* wait until the voice really plays at its start position */
  var left = r[1] - T.cur.el.currentTime; T.tm = setTimeout(function () { stPrep(T); }, Math.max(0, (left - 1.6) * 1000)); }
function stPrep(T) { if (T.dead) return; var r = stLoop(T), cur = T.cur, el = cur.el; if (!r) return stArm(T); var left = r[1] - el.currentTime;
  if (left > 1.9) return stArm(T); if (el.paused && !A._pageHid) return stArm(T);
  var nx = T.cur === T.a ? T.b : T.a; nx.g.gain.cancelScheduledValues(0); nx.g.gain.value = 0;
  if (r[0] - left < 0.3) { /* loop start near 0 (whole-file loops): the idle voice waits, seeked to loopStart, and starts on the seam */
    stSet(nx, musicUrl(T.name), r[0]); T.tm = setTimeout(function () { stLate(T, nx); }, Math.max(0, (left - 0.3) * 1000)); return; }
  stSet(nx, musicUrl(T.name), Math.max(0, r[0] - left)); stPlay(nx.el);
  T.tm = setTimeout(function () { stSeam(T, nx); }, Math.max(0, (left - 0.45) * 1000)); }
function stLate(T, nx) { if (T.dead) return; var r = stLoop(T), cur = T.cur, el = cur.el, left = r[1] - el.currentTime, c = A.ctx;
  if (nx.el.readyState < 2 || nx.el._pend != null) { evMus('stream:seamjump'); T.tm = setTimeout(function () { if (T.dead) return; try { el.currentTime = r[0]; } catch (e1) {} stArm(T); }, Math.max(0, left * 1000)); return; }
  var lead = A.stLead == null ? 0.04 : A.stLead, F = 0.05, Ts = c.currentTime + Math.max(0, left);
  setTimeout(function () { if (!T.dead) stPlay(nx.el); }, Math.max(0, (left - lead) * 1000));
  try { nx.g.gain.cancelScheduledValues(0); nx.g.gain.setValueAtTime(0, c.currentTime); nx.g.gain.setValueAtTime(0, Math.max(c.currentTime, Ts - F / 2)); nx.g.gain.linearRampToValueAtTime(1, Ts + F / 2);
    cur.g.gain.cancelScheduledValues(0); cur.g.gain.setValueAtTime(1, c.currentTime); cur.g.gain.setValueAtTime(1, Math.max(c.currentTime, Ts - F / 2)); cur.g.gain.linearRampToValueAtTime(0, Ts + F / 2); } catch (e2) { nx.g.gain.value = 1; cur.g.gain.value = 0; }
  T.cur = nx; T.seams = (T.seams | 0) + 1;
  setTimeout(function () { if (T.dead || T.cur !== nx) return; try { cur.el.pause(); } catch (e3) {}
    var err = nx.el.currentTime - (r[0] + c.currentTime - Ts); if (Math.abs(err) < 0.3) A.stLead = Math.max(0, Math.min(0.25, lead - 0.7 * err)); /* learn this device's play() latency */
    T.lastErr = err; stArm(T); }, (Math.max(0, left) + 0.35) * 1000); }
function stSeam(T, nx) { if (T.dead) return; var r = stLoop(T), cur = T.cur, el = cur.el, left = r[1] - el.currentTime;
  if (nx.el.readyState < 2 || nx.el.paused || nx.el._pend != null) { /* idle voice not buffered yet (slow network): jump back on the playing voice instead */
    try { nx.el.pause(); } catch (e0) {} evMus('stream:seamjump'); T.tm = setTimeout(function () { if (T.dead) return; try { el.currentTime = r[0] + Math.max(0, el.currentTime - r[1]); } catch (e1) {} stArm(T); }, Math.max(0, left * 1000)); return; }
  var err = (nx.el.currentTime - r[0]) + left; /* nx should sit 'left' seconds before loopStart */
  if (Math.abs(err) > 0.02) { try { nx.el.currentTime = Math.max(0, nx.el.currentTime - err); } catch (e) {} }
  var c = A.ctx, t = c.currentTime + Math.max(0, left) - SEAM / 2, i, N = 8, up = new Float32Array(N + 1), dn = new Float32Array(N + 1);
  for (i = 0; i <= N; i++) { up[i] = Math.sin(i / N * Math.PI / 2); dn[i] = Math.cos(i / N * Math.PI / 2); }
  try { nx.g.gain.cancelScheduledValues(0); nx.g.gain.setValueAtTime(0, c.currentTime); nx.g.gain.setValueCurveAtTime(up, Math.max(c.currentTime, t), SEAM);
    cur.g.gain.cancelScheduledValues(0); cur.g.gain.setValueAtTime(1, c.currentTime); cur.g.gain.setValueCurveAtTime(dn, Math.max(c.currentTime, t), SEAM); } catch (e2) { nx.g.gain.value = 1; cur.g.gain.value = 0; }
  T.cur = nx; T.seams = (T.seams | 0) + 1;
  setTimeout(function () { if (T.dead || T.cur === cur) return; try { cur.el.pause(); } catch (e3) {} stArm(T); }, (Math.max(0, left) + SEAM / 2 + 0.15) * 1000); }
function loadTrackS(name, cb) { if (!canFetch() || !(TRACKS[name] || name === 'c2complex' || name === 'c2descent')) return; if (cb) setTimeout(function () { cb(true); }, 0); }
function stopTrackS(fade, lin) {
  var prev = A.track, T = A.src, g = A.sg, t = now(); A.gen = (A.gen | 0) + 1; A.src = null; A.sg = null; A.track = null; A.stream = null; A.el = null;
  if (prev) A.fading = prev;
  if (!T) return;
  var hold = lin ? lin + 0.05 : (fade || 0.25) * 4;
  try { if (lin) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t); g.gain.linearRampToValueAtTime(0, t + lin); }
    else g.gain.setTargetAtTime(0, t, fade || 0.25); } catch (e) {}
  setTimeout(function () { T.dead = 1; clearTimeout(T.tm); stFree(T.a); stFree(T.b); try { g.disconnect(); } catch (e) {} if (A.fading === prev) A.fading = null; }, hold * 1000 + 40);
}
function startTrackS(name, slow) {
  var had = !!A.src, prev = A.track, wait = slow && had ? SLOW.out : 0, fin = slow ? SLOW['in'] : 0.6;
  if (prev && prev !== name) A.fading = prev;
  stopTrackS(0.3, wait); if (!A.ctx) return;
  var c = A.ctx; A.susStart = c.state !== 'running'; if (A.susStart) { try { var rp = c.resume(); if (rp && rp.catch) rp.catch(function () {}); } catch (e) {} }
  var g = c.createGain(), T = { name: name, a: stTake(), b: stTake(), g: g, gen: 0 }; T.cur = T.a; T.a.g.connect(g); T.b.g.connect(g); T.a.g.gain.value = 1; T.b.g.gain.value = 0;
  var t0 = now() + wait, off = 0, sy = A.sync && A.sync.name === name ? A.sync : null; A.sync = null;
  if (sy) { var dt = sy.t - now(); if (dt >= sy.pos) { t0 = now() + (dt - sy.pos); off = 0; } else { t0 = now(); off = Math.max(0, sy.pos - dt); }
    A.syncInfo = { name: name, start: t0, off: off, hitAt: t0 + (sy.pos - off), want: sy.t, pos: sy.pos, fin: fin }; }
  g.gain.value = 0.0001; g.gain.setValueAtTime(0.0001, now()); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(1, t0 + fin); g.connect(A.mus);
  stSet(T.a, musicUrl(name), off); if (LOOP[name]) stSet(T.b, musicUrl(name), 0); /* buffer the 2nd voice now so the first seam has data */
  [T.a, T.b].forEach(function (v) { v.el.onended = function () { if (T.dead || T.cur !== v || !LOOP[name]) return; var r = stLoop(T); try { v.el.currentTime = r ? r[0] : 0; } catch (e) {} stPlay(v.el); stArm(T); evMus('stream:endjump'); }; });
  var gen = A.gen = (A.gen | 0); T.gen = gen;
  setTimeout(function () { if (T.dead || A.src !== T) return; stPlay(T.a.el); stArm(T); }, Math.max(0, (t0 - now()) * 1000));
  T.a.el.onloadedmetadata = function () { if (name === 'c2complex' && T.a.el.duration < 150 && A.src === T) { evMus('short:' + Math.round(T.a.el.duration)); stopTrackS(0.1); } };
  A.src = T; A.sg = g; A.track = name; A.el = T.a.el; A.stream = T;
  A.loop = { name: name, on: !!LOOP[name], start: 0, end: 0, buffer: false, stream: true };
  if (REPLAY[name] && !LOOP[name]) { T.a.el.onended = function () { if ((A.gen | 0) !== gen || A.src !== T) return; if (A.want !== name || !A.musicOn || !A.sfxOn) return; try { T.a.el.currentTime = 0; } catch (e) {} stPlay(T.a.el); evMus('replay:' + name); }; }
  A.heard = A.heard || {}; A.heard[name] = 1;
  if (A.keep === name) A.keep = null;
  if (root.document && !A._stVis) { A._stVis = 1; root.document.addEventListener('visibilitychange', function () { var S = A.src; if (!A.strm || !S || !S.cur) return;
    if (root.document.hidden) { S.hidPause = 1; try { S.a.el.pause(); S.b.el.pause(); } catch (e) {} clearTimeout(S.tm); } });
    root.addEventListener('fff-resume', function () { var S = A.src; if (!S || !S.hidPause || S.dead) return; S.hidPause = 0; stPlay(S.cur.el); stArm(S); }); }
}
