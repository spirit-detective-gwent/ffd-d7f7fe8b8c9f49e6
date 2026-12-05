# chunk W2B-MUSIC (GGD-195, Erik t1158u-t1160u): "Bittersweet" at the shrine, "Movement Proposition" for the chase. Kevin MacLeod, CC BY 4.0.
# Shrine: fades in over ~2 s as the scene opens, ducks under the four start-up notes, hard-cuts on the last note; the kill stays silent.
# Chase: silent through the engine and the rack hand-off, hard in at full volume at world:bike:start, runs the whole chase, hard-cuts at bkEnd (win or fail) before the gong.
T = 'W2B-MUSIC'
rep(r"""var MUSIC_DIR = 'music/', TRACKS = { c3harbor: 1,""", r"""var MUSIC_DIR = 'music/', TRACKS = { ch1_shrine: 1, ch1_chase: 1, c3harbor: 1,""", tag=T)
rep(r"""var LOOP = { c3harbor: [0.5, 42.2391],""", r"""var LOOP = { ch1_shrine: 1, ch1_chase: 1, c3harbor: [0.5, 42.2391],""", tag=T)
rep(r"""var MUS_CRED = { """, r"""var MUS_CRED = { ch1_shrine: '\u201cBittersweet\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', ch1_chase: '\u201cMovement Proposition\u201d Kevin MacLeod (incompetech.com) \u00b7 CC BY 4.0', """, tag=T)
rep(r"""<li>Chapter One grounds once all four relay bosses are down""",
    r"""<li>Chapter One, the broken shrine at sunset (<code>ch1_shrine.mp3</code>): "Bittersweet" Kevin MacLeod (incompetech.com) · CC BY 4.0. <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">http://creativecommons.org/licenses/by/4.0/</a> Source: <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700004" target="_blank" rel="noopener">https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700004</a></li>
<li>Chapter One, the scooter chase to the station (<code>ch1_chase.mp3</code>): "Movement Proposition" Kevin MacLeod (incompetech.com) · CC BY 4.0. <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">http://creativecommons.org/licenses/by/4.0/</a> Source: <a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100778" target="_blank" rel="noopener">https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100778</a></li>
<li>Chapter One grounds once all four relay bosses are down""", tag=T)
# helpers (next to the shrine's own mute/hush/fade)
rep(r"""function sotaHush() { var A = root.AUDIO && root.AUDIO.st;""",
    r"""/* W2B-MUSIC helpers. The bus level is the engine's own musLevel() rule, read from AUDIO.st. Waiting for a track to decode is a short
 * one-shot setTimeout chain (<= 6 s), never an always-running loop. */
function sotaMusLvl(A) { return A.musicOn && A.sfxOn ? (A.ducked ? 0.14 : (A.hi ? 0.58 : 0.5)) * (A.musVol == null ? 1 : A.musVol) : 0; }
function sotaMusWait(name, fn) { var A = root.AUDIO && root.AUDIO.st, t0 = Date.now(); if (!A) return; (function w() { if (A.track === name && A.src && A.ctx) { fn(A, A.ctx.currentTime); return; } if (A.want !== name || Date.now() - t0 > 6000) return; setTimeout(w, 40); })(); }
function sotaShrineMusic() { var A = root.AUDIO && root.AUDIO.st; if (!A || !AU.music) return; ev('world:sota:mus:shrine');
  try { if (A.ctx) { var t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(0, t); } } catch (e) {}
  AU.music('ch1_shrine'); sotaMusWait('ch1_shrine', function (A, t) { try { A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(0, t); A.mus.gain.linearRampToValueAtTime(sotaMusLvl(A), t + 2.0); } catch (e) {} ev('world:sota:mus:shrine:in'); }); }
function sotaShrineTune(nx) { var A = root.AUDIO && root.AUDIO.st, k = cinK(), st = 0.18, t;
  try { if (A && A.ctx) { t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(A.mus.gain.value, t); A.mus.gain.linearRampToValueAtTime(sotaMusLvl(A) * 0.25, t + 0.3); } } catch (e) {} ev('world:sota:mus:duck');
  setTimeout(function () { var len = sotaSndTune('shrine'); try { if (A && A.ctx) { var c = A.ctx.currentTime + 0.02 + 3 * st; A.mus.gain.cancelScheduledValues(A.ctx.currentTime); A.mus.gain.setValueAtTime(A.mus.gain.value, A.ctx.currentTime); A.mus.gain.setValueAtTime(0, c); } } catch (e) {}
    setTimeout(function () { ev('world:sota:mus:cut'); }, Math.round((0.02 + 3 * st) * 1000));
    setTimeout(function () { try { if (AU.music) AU.music(null); if (root.AUDIO.preloadMusic) root.AUDIO.preloadMusic('ch1_chase'); } catch (e) {} nx(); }, Math.round(len * 1000) + Math.round(450 * Math.max(0.3, k))); }, 320); }
function sotaChaseMusic() { var A = root.AUDIO && root.AUDIO.st; if (!A || !AU.music) return; W.ch1Chase = 1; ev('world:bike:mus:start'); AU.music('ch1_chase');
  sotaMusWait('ch1_chase', function (A, t) { if (!W.ch1Chase) return; try { if (A.sg) { A.sg.gain.cancelScheduledValues(t); A.sg.gain.setValueAtTime(1, t); } A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(sotaMusLvl(A), t); } catch (e) {} ev('world:bike:mus:in'); }); }
function sotaChaseCut(why) { if (!W.ch1Chase) return; W.ch1Chase = 0; var A = root.AUDIO && root.AUDIO.st; try { if (A && A.ctx) { var t = A.ctx.currentTime; A.mus.gain.cancelScheduledValues(t); A.mus.gain.setValueAtTime(0, t); } if (AU.music) AU.music(null); } catch (e) {} ev('world:bike:mus:cut:' + (why || 'end')); }
function sotaHush() { var A = root.AUDIO && root.AUDIO.st;""", tag=T)
rep(r"""function sotaShrine(done) { ev('world:sota:shrine'); W.dlg = true;""", r"""function sotaShrine(done) { ev('world:sota:shrine'); sotaShrineMusic(); W.dlg = true;""", tag=T)
rep(r"""function bikeChase(done, opt) { opt = opt || {}; if (W.bike) return; ev('world:bike:start');""",
    r"""function bikeChase(done, opt) { opt = opt || {}; if (W.bike) return; ev('world:bike:start'); if (opt.handoff) sotaChaseMusic(); /* W2B-MUSIC */""", tag=T)
rep(r"""function bkEnd(B, grade) { if (B.end) return; B.end = grade;""", r"""function bkEnd(B, grade) { if (B.end) return; sotaChaseCut(grade); B.end = grade;""", tag=T)
rep(r"""function bkClose(B) { if (B.closed) return; B.closed = 1;""", r"""function bkClose(B) { if (B.closed) return; sotaChaseCut('close'); B.closed = 1;""", tag=T)
