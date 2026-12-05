#!/usr/bin/env python3
"""exit-sfx (Erik t1351u: exit sound B). Idempotent, marker-bounded. Finds every spot by code, not by line.
1) packs tools/exitsfx/exit_B.mp3 as ASSETS.snd.exit and aliases the never-packed 'door' key to it (VAR.door = ['exit'])
2) intExit plays 'exit' instead of 'tap'; the training side door + staff room drop their doubled 'door' after intExit()
3) c2Out (every Ch2 shop/base exit) and ckLeave (Club Kitsune front door) play 'exit'
4) qBanner calls made in the same tick as an exit fade (Nails walk-outs, Four Corners, takeover-quest briefings...)
   are held until the fade-in has finished, so the banner cue / QUEST COMPLETE jingle no longer stacks on the exit.
c2Leave / chapter travel keep intExit(true) (quiet).  Usage: python3 tools/exitsfx/apply.py [index.html]"""
import base64, sys, pathlib
here = pathlib.Path(__file__).resolve().parent
P = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else here.parent.parent / 'index.html')
s = P.read_text(encoding='utf-8'); s0 = s
def once(old, new, tag):
    global s
    if tag in s: print('skip (already):', tag); return
    n = s.count(old)
    assert n == 1, f'{tag}: anchor found {n}x: {old[:90]!r}'
    s = s.replace(old, new, 1); print('applied:', tag)

b64 = base64.b64encode((here / 'exit_B.mp3').read_bytes()).decode()
once("function pick(name) {\n  var l = VAR[name];",
     "/* EXIT-SFX:BEGIN pack (t1351u: exit sound B, air swell + step-out; WebAudio synth in tools/exitsfx/options.js, baked) */\n"
     "try { root.ASSETS = root.ASSETS || {}; root.ASSETS.snd = root.ASSETS.snd || {}; if (root.ASSETS.snd.exit == null) root.ASSETS.snd.exit = 'data:audio/mpeg;base64," + b64 + "'; } catch (eXs) {}\n"
     "VAR.door = ['exit']; /* 'door' was never packed (silent): every door now plays the one exit sound */\n"
     "/* EXIT-SFX:END pack */\n"
     "function pick(name) {\n  var l = VAR[name];", 'EXIT-SFX:BEGIN pack')
once("if (!quiet) AU.play('tap'); wMus(); }",
     "if (!quiet) AU.play('exit', { gain: 0.5 }); /* EXIT-SFX intExit */ wMus(); }", 'EXIT-SFX intExit')
once("if (ne) W.inRet = ne.out.slice(); intExit(); AU.play('door', { gain: 0.5 }); });",
     "if (ne) W.inRet = ne.out.slice(); intExit(); /* EXIT-SFX train: intExit plays it */ });", 'EXIT-SFX train')
once("W.inRet = SR_OUT[L].slice(); intExit(); AU.play('door', { gain: 0.45 }); });",
     "W.inRet = SR_OUT[L].slice(); intExit(); /* EXIT-SFX staff: intExit plays it */ });", 'EXIT-SFX staff')
once("c2Go('town', [o[0], o[1], 0]); AU.play('door', { gain: 0.45 }); }); }",
     "c2Go('town', [o[0], o[1], 0]); AU.play('exit', { gain: 0.5 }); /* EXIT-SFX c2Out */ }); }", 'EXIT-SFX c2Out')
once("intFade(function () { c2Go('town', [p[0], p[1], 0]); ckSnd('door', 0.5); }); }",
     "intFade(function () { c2Go('town', [p[0], p[1], 0]); AU.play('exit', { gain: 0.5 }); /* EXIT-SFX ckLeave */ }); }", 'EXIT-SFX ckLeave')
HOLD = r"""/* EXIT-SFX:BEGIN banner hold (t1351u): a banner fired in the same tick as an exit fade waits for the fade-in */
(function () {
  if (typeof qBanner !== 'function' || qBanner._exHold) return;
  var qbH = qBanner, Q = [], armed = 0;
  function flush() { var L = Q.splice(0); L.forEach(function (c) { try { qbH.apply(c[0], c[1]); } catch (e) {} }); }
  function wait(n) { if (W && W.fading && n < 40) { setTimeout(function () { wait(n + 1); }, 100); return; } setTimeout(function () { armed = 0; flush(); try { ev('world:exitsfx:banner:held'); } catch (e) {} }, 320); }
  qBanner = function () {
    if (W && W.fading) { Q.push([this, arguments]); if (!armed) { armed = 1; wait(0); } return; }
    var self = this, a = arguments;
    if (armed) { Q.push([self, a]); return; }
    Promise.resolve().then(function () {
      if (W && W.fading) { Q.push([self, a]); if (!armed) { armed = 1; wait(0); } return; }
      try { qbH.apply(self, a); } catch (e) {}
    });
  };
  qBanner._exHold = 1;
})();
/* EXIT-SFX:END banner hold */
"""
once("/* ---------- WORLD_API test hooks ---------- */", HOLD + "/* ---------- WORLD_API test hooks ---------- */", 'EXIT-SFX:BEGIN banner hold')
if s != s0: P.write_text(s, encoding='utf-8'); print('wrote', P)
else: print('no change')
