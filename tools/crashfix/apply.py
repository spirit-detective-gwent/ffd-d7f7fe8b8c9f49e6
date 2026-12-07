#!/usr/bin/env python3
"""CRASHFIX v1 (GGD-274, Erik t1644u-t1648u): iPhone tab crashes at battle entry (Ch1 first fight, Ch2 gym ring) = WebKit memory.
Re-runnable on any tree off d70877f:  python3 tools/crashfix/apply.py [tree_dir]   (default: this repo)
Every edit is anchored on exactly one occurrence of OLD text, or skipped when its NEW text is already there.
 1 index.html: every non-Latin-1 character inside inline <script> bodies is written as a \\uXXXX escape. One such character made
   WebKit/Blink hold the whole 45 MB + 16.5 MB scripts as 16-bit strings (source kept for the page's lifetime): ~63 MB saved.
   (Strings, comments, regexes and template text keep the same value. Run this LAST, after other injectors: their anchors may
   contain literal curly quotes/dashes; this step only touches characters > U+00FF.)
 2 battle backdrop: '#world.behind #wv{filter:brightness(.5) saturate(.8) blur(2px)}' (a software filter over the 5040x4032
   live-map layer + rain layers) becomes the same filter as a backdrop-filter on #world.behind::after (composited natively on iOS).
 3 music: only one BGM track is decoded at a time. A new track fades the old one out first and decodes after it is released
   (was: old + new decoded together, ~47 + 59 MB at battle entry); preloads do not decode a 2nd track while one plays.
 4 silintro: the intro's decoded music/sfx buffers (~78 MB) and raw mp3s are dropped when the intro player is destroyed.
 5 battle swirl: the sprite-sheet Image cache (SWC, ~40 MB decoded at each battle entry) is dropped after the snapshot.
"""
import sys, re, pathlib
ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parents[2])
IDX = ROOT / 'index.html'; INTRO = ROOT / 'silintro' / 'intro.js'
def edit(t, old, new, tag):
    if new in t: print('skip (done)', tag); return t
    n = t.count(old)
    assert n == 1, '%s: anchor found %d times' % (tag, n)
    print('edit', tag); return t.replace(old, new, 1)

t = IDX.read_text(encoding='utf-8')
# ---- 2 battle backdrop
t = edit(t, '#world.behind #wv{filter:brightness(.5) saturate(.8) blur(2px)}',
         '#world.behind #wv{filter:none}/* CRASHFIX v1: same dim + blur, composited: backdrop-filter on an overlay instead of a software filter over the live-map layers */'
         '#world.behind::after{content:"";position:absolute;left:0;top:0;right:0;bottom:0;z-index:2147483000;pointer-events:none;-webkit-backdrop-filter:brightness(.5) saturate(.8) blur(2px);backdrop-filter:brightness(.5) saturate(.8) blur(2px)}', 'backdrop')
# ---- 3 music: one decoded track at a time
t = edit(t, "  if (Object.keys(k).length < 2) { var extra = A.fading || A.keep; if (extra && !k[extra]) k[extra] = 1; }",
         "  if (Object.keys(k).length < 2) { var extra = A.fading || (A.track ? null : A.keep); /* CRASHFIX v1: no preloaded 2nd track while one plays */ if (extra && !k[extra]) k[extra] = 1; }", 'musKeep')
t = edit(t, "    .then(function (ab) { decodeAB(ab, function (b) {\n      A.loading[name] = 0;",
         "    .then(function (ab) { (function go(n) { if (A.fading && A.fading !== name && A.mbuf[A.fading] && n < 80) { setTimeout(function () { go(n + 1); }, 50); return; } /* CRASHFIX v1: decode after the outgoing track is released */ decodeAB(ab, function (b) {\n      A.loading[name] = 0;", 'loadTrack-a')
t = edit(t, "    }, function () { A.loading[name] = 0; if (A.loadCbs) delete A.loadCbs[name]; evMus('decode-fail:' + name); }); })\n    .catch(",
         "    }, function () { A.loading[name] = 0; if (A.loadCbs) delete A.loadCbs[name]; evMus('decode-fail:' + name); }); })(0); })\n    .catch(", 'loadTrack-b')
t = t.replace("  if (A.track && A.track !== name && A.src && !A.mbuf[name]) stopTrack(0.15,", "  if (!A.strm && A.track && A.track !== name && A.src && !A.mbuf[name]) stopTrack(0.15,")  # v1 -> v2 upgrade
t = edit(t, "  if (A.track === name && A.src) return;\n  loadTrack(name, function () {",
         "  if (A.track === name && A.src) return;\n  if (!A.strm && A.track && A.track !== name && A.src && !A.mbuf[name]) stopTrack(0.15, A.slow ? SLOW.out : 0); /* CRASHFIX v1: fade the old track out now; the new one decodes once it is released */\n  loadTrack(name, function () {", 'music')
t = edit(t, "  var room = musKeep(); if (!room[name] && Object.keys(room).length >= 2) return;",
         "  var room = musKeep(); if (!room[name] && Object.keys(room).length >= 2) return; if (A.track && A.track !== name && !A.mbuf[name]) return; /* CRASHFIX v1 */", 'preloadMusic')
# ---- 5 swirl image cache
t = t.replace('Object.keys(SWC).forEach(function (k) { var im = SWC[k]; if (!(im && im.complete && !im.naturalWidth)) delete SWC[k]; }); /* CRASHFIX v1: drop the sheet copies once the picture is taken (keep failed ones so they are not re-requested) */', "Object.keys(SWC).forEach(function (k) { var im = SWC[k]; if (im && im.tagName === 'IMG' && !(im.complete && !im.naturalWidth)) delete SWC[k]; }); /* CRASHFIX v1.1: drop the sheet <img> copies once the picture is taken (room canvases/stubs other modules put here stay; failed loads stay so they are not re-requested) */")  # v1.1 upgrade
t = t.replace("  try { snapMap(snap, dpr); } catch (x) { ev('world:swirl:snapfail'); } SWC = {}; /* CRASHFIX v1: drop the sheet copies once the picture is taken */\n", "  try { snapMap(snap, dpr); } catch (x) { ev('world:swirl:snapfail'); } Object.keys(SWC).forEach(function (k) { var im = SWC[k]; if (im && im.tagName === 'IMG' && !(im.complete && !im.naturalWidth)) delete SWC[k]; }); /* CRASHFIX v1.1: drop the sheet <img> copies once the picture is taken (room canvases/stubs other modules put here stay; failed loads stay so they are not re-requested) */\n")  # v1 -> v1.1 upgrade
t = edit(t, "  try { snapMap(snap, dpr); } catch (x) { ev('world:swirl:snapfail'); }\n",
         "  try { snapMap(snap, dpr); } catch (x) { ev('world:swirl:snapfail'); } Object.keys(SWC).forEach(function (k) { var im = SWC[k]; if (im && im.tagName === 'IMG' && !(im.complete && !im.naturalWidth)) delete SWC[k]; }); /* CRASHFIX v1.1: drop the sheet <img> copies once the picture is taken (room canvases/stubs other modules put here stay; failed loads stay so they are not re-requested) */\n", 'swirl')
# ---- 6 (v2) music streams through <audio> + MediaElementSource (no decoded PCM); see stream.js
STREAM = (pathlib.Path(__file__).resolve().parent / 'stream.js').read_text(encoding='utf-8').rstrip('\n') + '\n'
t = edit(t, "  trimMusic();\n}\n\nfunction evMus(k) {", "  trimMusic();\n}\n" + STREAM + "\nfunction evMus(k) {", 'stream-fns')
t = edit(t, "function loadTrack(name, cb) {\n  if (A.mbuf[name])", "function loadTrack(name, cb) {\n  if (A.strm) return loadTrackS(name, cb); /* CRASHFIX v2 */\n  if (A.mbuf[name])", 'stream-load')
t = edit(t, "\n  var prev = A.track, s = A.src, g = A.sg, t = now(); A.gen", "\n  if (A.strm) return stopTrackS(fade, lin); /* CRASHFIX v2 */\n  var prev = A.track, s = A.src, g = A.sg, t = now(); A.gen", 'stream-stop')
t = edit(t, "function startTrack(name, slow) {\n  var had", "function startTrack(name, slow) {\n  if (A.strm) return startTrackS(name, slow); /* CRASHFIX v2 */\n  var had", 'stream-start')
t = edit(t, "  A.ready = true; setMusic(A.musicOn); return true;\n}\nfunction now()", "  try { streamInit(); } catch (e) {} /* CRASHFIX v2: inside the unlock tap */\n  A.ready = true; setMusic(A.musicOn); return true;\n}\nfunction now()", 'stream-init')
# ---- 7 (v2) SFX decode on first use; rarely used clips are freed again
t = edit(t, "  var q = first.filter(function (k) { return sndAll[k]; }).concat(Object.keys(sndAll).filter(function (k) { return first.indexOf(k) < 0; })), qi = 0;",
         "  var q = first.filter(function (k) { return sndAll[k]; }), qi = 0; /* CRASHFIX v2: only the core clicks decode at unlock (all 192 clips were ~40 MB decoded); every other clip decodes on first use (play/whenSnd/ensure/has) and idle ones are freed again (sfxTrim) */", 'sfx-lazy')
t = edit(t, "  snd[k] = ''; /* drop the data URI. It is never decoded again, and the buffer is never evicted. */\n",
         "  /* CRASHFIX v2: the data URI stays, so a clip freed by sfxTrim can decode again */\n", 'sfx-keepraw')
t = edit(t, "    A.buf[k] = b; var q = A.sfxQ[k] || []; delete A.sfxQ[k];",
         "    A.buf[k] = b; if (!A.sfxT) A.sfxT = {}; A.sfxT[k] = Date.now(); sfxTrim(k); var q = A.sfxQ[k] || []; delete A.sfxQ[k];", 'sfx-trimhook')
t = edit(t, "/* opt: {rate, gain, delay, off (start this many s into the recording, v4.31.1), dur, fadeIn, p (play with this probability), voice (spoken line, obeys SHOUT)} */\nfunction play(name, opt) {",
         "/* CRASHFIX v2: decoded SFX stay under SFX_BUDGET bytes; the least recently played non-core clips idle for 20 s+ are dropped (checked on each new decode, no timer) */\n"
         "var SFX_CORE = { tap: 1, select: 1, blip: 1, swirl: 1, hit: 1, whoosh: 1, tick: 1 }, SFX_BUDGET = 12e6;\n"
         "function sfxTrim(keep) { var tot = 0, sz = {}, nowT = Date.now(), n = 0; Object.keys(A.buf).forEach(function (k) { var b = A.buf[k]; if (b && b.length) { sz[k] = b.length * b.numberOfChannels * 4; tot += sz[k]; } });\n"
         "  if (tot <= SFX_BUDGET) return; var T = A.sfxT || {};\n"
         "  Object.keys(sz).filter(function (k) { return !SFX_CORE[k] && k !== keep && nowT - (T[k] || 0) > 20000 && !(A.waitSnd && A.waitSnd[k]); }).sort(function (a, b) { return (T[a] || 0) - (T[b] || 0); })\n"
         "    .forEach(function (k) { if (tot <= SFX_BUDGET * 0.75) return; tot -= sz[k]; delete A.buf[k]; n++; });\n"
         "  if (n) evMus('sfx:free:' + n); }\n"
         "/* opt: {rate, gain, delay, off (start this many s into the recording, v4.31.1), dur, fadeIn, p (play with this probability), voice (spoken line, obeys SHOUT)} */\nfunction play(name, opt) {", 'sfx-trim')
t = edit(t, "  var c = A.ctx, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (opt.delay || 0);\n",
         "  if (A.sfxT) A.sfxT[name] = Date.now(); /* CRASHFIX v2: last use, for sfxTrim */\n  var c = A.ctx, s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (opt.delay || 0);\n", 'sfx-lastuse')
t = edit(t, "if (A.ctx && A.buf[name]) { cb(); return; } if (!A.waitSnd) A.waitSnd = {};",
         "if (A.ctx && A.buf[name]) { cb(); return; } if (A.ctx) takeSfx(name); /* CRASHFIX v2: lazy decode */ if (!A.waitSnd) A.waitSnd = {};", 'sfx-when')
t = edit(t, "has: function (n) { return !!A.buf[n]; }", "has: function (n) { if (!A.buf[n] && A.ctx) takeSfx(n); /* CRASHFIX v2: warm it for next time */ return !!A.buf[n]; }", 'sfx-has')
# ---- 1 Latin-1 scripts (last)
def esc_body(m):
    def r(c):
        o = ord(c.group(0))
        if o > 0xFFFF: o -= 0x10000; return '\\u%04x\\u%04x' % (0xD800 + (o >> 10), 0xDC00 + (o & 0x3FF))
        return '\\u%04x' % o
    return m.group(1) + re.sub(r'[^\x00-\xff]', r, m.group(2)) + '</script>'
n0 = sum(len(re.findall(r'[^\x00-\xff]', m.group(2))) for m in re.finditer(r'(<script(?:\s[^>]*)?>)(.*?)</script>', t, flags=re.S))
assert 'String.raw' not in ''.join(m.group(0) for m in re.finditer(r'String\.raw`[^`]*[^\x00-\xff][^`]*`', t)), 'non-Latin-1 inside String.raw'
t = re.sub(r'(<script(?:\s[^>]*)?>)(.*?)</script>', esc_body, t, flags=re.S)
print('latin1: escaped', n0, 'characters in inline scripts')
IDX.write_text(t, encoding='utf-8')

s = INTRO.read_text(encoding='utf-8')
s = edit(s, "Player.prototype.destroy = function () { this.stop(); this.layers.destroy(); };",
         "Player.prototype.destroy = function () { this.stop(); this.layers.destroy(); var au = this.audio; this.audio = null; /* CRASHFIX v1: free the intro's decoded music + sfx (~78 MB) once it fades */ if (au && IntroAudio._warm === au) { IntroAudio._warm = null; setTimeout(function () { au.buf = {}; au.raw = {}; }, 700); } };", 'intro-destroy')
INTRO.write_text(s, encoding='utf-8')
print('CRASHFIX v1 applied to', ROOT)
