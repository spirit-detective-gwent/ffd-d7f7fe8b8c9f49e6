#!/usr/bin/env python3
"""One-time production patch of the painted2 prototype copies in src/ (run once after copying from /workspace/cardanim/ots).
Idempotent: refuses to patch a file twice. Makes every strike promise always resolve (watchdog, hidden tab, fast-forward,
exceptions), applies every unfired hit, maps every hero card to a shot, scopes the sprite hiding to a live battle."""
import re, sys, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src')
def rd(f): return open(os.path.join(D, f), encoding='utf-8').read()
def wr(f, s): open(os.path.join(D, f), 'w', encoding='utf-8').write(s)
def rep(s, a, b, f, n=1):
    c = s.count(a)
    if c != n: sys.exit('%s: anchor count %d != %d: %r' % (f, c, n, a[:80]))
    return s.replace(a, b)

WRAP = r'''  var clash0 = clashAnim, combo0 = comboAnim, powTurn = -1;
  /* production (v6.5.70): every hero attack card has a shot; the promise ALWAYS resolves and every hit is ALWAYS applied
     (fast-forward, hidden tab, a draw error or a missing canvas fall back to applying the hits at once) */
  function use(si) { try { return !!root.%(ON)s && !root.FFF_P2_OFF && si === 0 && chOfSide(si) === '%(CH)s' && !ST.ff && !document.hidden && root.%(PREP)s() && !!figOf(0) && !!figOf(1); } catch (e) { return false; } }
  function kindOf(card) { var h = card.hits || 1; if (lethal()) return 'finA'; if (root.%(FORCE)s) return root.%(FORCE)s; if (h >= 3) return 'triple'; if (h === 2) return 'double';
    if (%(LIGHT)s) return '%(LK)s'; var tn = ST.b ? (ST.b.n != null ? ST.b.n : ST.b.turn) : 0, k = powTurn !== tn ? 'single' : 'power'; powTurn = tn; return k; } /* close-up on the first power single each turn; signature cards use the closest shared shot (card shot maps) */
  clashAnim = function (si, card, onImpact, o) {
    if (!card || card.t !== 'atk' || !use(si)) return clash0.apply(this, arguments);
    var kind = kindOf(card), hit = false; function once() { if (hit) return; hit = true; ev('clash:impact:' + si); if (onImpact) onImpact(); }
    ev('clash:start:' + si); ev('%(P)s:kind:' + kind + ':' + card.id);
    var pr; try { pr = perform(kind, si, function (i) { if (!i) once(); }); } catch (e) { pr = Promise.reject(e); }
    return pr.catch(function (e) { ev('%(P)s:err:' + (e && e.message)); try { var f0 = figCv(0); if (f0) f0.style.visibility = ''; if (root.%(LIVE)s && root.%(LIVE)s.on()) root.%(LIVE)s.resume(); } catch (eR) {} }).then(function () { once(); return wait(60); }).then(function () { ev('clash:end:' + si); });
  };
  comboAnim = function (si, n, hits) {
    if (!(n >= 2) || !hits || !hits.length || !use(si)) return combo0.apply(this, arguments);
    var ipcs = [], done = {}, kind = n >= 3 ? 'triple' : 'double', nShot = n >= 3 ? 3 : 2; ev('combo:rush:' + si); ev('%(P)s:kind:' + kind);
    function one(i) { if (done[i]) return; done[i] = 1; var h = hits[i]; if (!h) return; ev('combo:punch:' + (i + 1) + ':' + si); ev('clash:impact:' + si); ipcs.push(impactPhase({ ev: h.part.ev, card: h.part.card, noHurt: i < hits.length - 1 }, h.view)); }
    function all() { for (var j = 0; j < hits.length; j++) one(j); }
    var pr; try { pr = perform(kind, si, function (i) { if (i >= nShot - 1) all(); else one(i); }); } catch (e) { pr = Promise.reject(e); }
    return pr.catch(function (e) { ev('%(P)s:err:' + (e && e.message)); try { var f0 = figCv(0); if (f0) f0.style.visibility = ''; if (root.%(LIVE)s && root.%(LIVE)s.on()) root.%(LIVE)s.resume(); } catch (eR) {} }).then(function () { all(); return Promise.all(ipcs); }).then(function () { ev('clash:end:' + si); });
  };
})();
'''

def engine(f, P, LIVE, ON, CH, PREP, FORCE, LIGHT, LK):
    s = rd(f)
    if 'production (v6.5.70)' in s: print(f, 'already patched'); return
    s = rep(s, "(function frame() {\n      var t = performance.now() - t0",
        "var over = false, wd = setTimeout(function () { ev('%s:watchdog'); finish(true); }, dur + 2000); function onVis() { if (document.hidden) { ev('%s:hidden'); finish(true); } } document.addEventListener('visibilitychange', onVis);\n"
        "    function frame() { if (over) return; try { step(); } catch (eF) { ev('%s:err:' + (eF && eF.message)); finish(true); } }\n"
        "    function step() {\n      var t = performance.now() - t0" % (P, P, P), f)
    # tail: from the perf line to the end of perform
    m = re.search(r"\n      if \(kill && !ST\.ff\) \{ clean\(true\);(.*?)\n      ev\('%s:out:' \+ kind\); res\(\);\n    \}\)\(\); \}\); \}" % P, s, re.S)
    if not m: sys.exit(f + ': tail not found')
    hold = m.group(0).split('\n')[1].strip()  # the kill-hold line
    hold = hold.replace('if (kill && !ST.ff)', 'if (kill && !ST.ff && !forced)')
    tail = ("\n      finish(false);\n    }\n"
            "    function finish(forced) { if (over) return; over = true; clearTimeout(wd); document.removeEventListener('visibilitychange', onVis);\n"
            "      impT.forEach(function (ti, i) { if (!fired['i' + i]) { fired['i' + i] = 1; ev('%s:impact:' + (i + 1) + ':late'); try { impact(i); } catch (eI) { ev('%s:err:impact'); } } });\n"
            "      try { %s } catch (eC) { ev('%s:err:clean'); }\n"
            "      ev('%s:out:' + kind); res(); }\n"
            "    frame(); }); }") % (P, P, hold, P, P)
    s = s[:m.start()] + tail + s[m.end():]
    i = s.index('  var clash0 = clashAnim')
    s = s[:i] + WRAP % dict(LIVE=LIVE, ON=ON, CH=CH, PREP=PREP, FORCE=FORCE, LIGHT=LIGHT, LK=LK, P=P)
    wr(f, s); print(f, 'patched')

engine('p2_engine.js', 'p2', 'P2_LIVE', 'P2_ON', 'ryo', 'P2_PREP', 'P2_FORCE', "/^r_(jab|crack|gcrack|meas)$|jab|meas/.test(card.id || '') || (card.v || 0) <= 2", 'jab')
engine('p2_aoi_engine.js', 'p2a', 'P2A_LIVE', 'P2A_ON', 'aoi', 'P2A_PREP', 'P2A_FORCE', "(card.v || 0) <= 4", 'slash')

HIDE = "function hideOld() { var f = null; try { f = figOf(0); } catch (e) {} if (!f) return; [f.spread, f.standCv].forEach(function (c) { if (c && c.style.visibility !== 'hidden') c.style.visibility = 'hidden'; }); }\n  function showOld() { var f = null; try { f = figOf(0); } catch (e) {} if (!f) return; [f.spread, f.standCv].forEach(function (c) { if (c) c.style.visibility = ''; }); }"
STOP = "\n    stop: function () { on = false; busy = false; mode = null; if (root.%(ST)s) { root.%(ST)s.stop(); if (root.%(ST)s.onFrame === onFrame) root.%(ST)s.onFrame = null; } showOld(); }, on: function () { return on; } };"

def live(f, STAND, aoi):
    s = rd(f)
    if 'function showOld' in s: print(f, 'already patched'); return
    css = ("body.p2-live #pFig{visibility:hidden !important}body.p2-live #fP .fbody canvas.fig{visibility:hidden !important}")
    s = re.sub(r"css\.textContent = '[^']*';", "css.textContent = '%s';" % css, s, count=1)
    if aoi:
        s = rep(s, "function hideOld() { var f = root.__fig && root.__fig(0); if (!f) return; [f.spread, f.standCv].forEach(function (c) { if (c && c.style.visibility !== 'hidden') c.style.visibility = 'hidden'; }); }", HIDE, f)
    else:
        s = rep(s, "  function onFrame(now, m) { if (!on || busy) return false;", "  " + HIDE + "\n  function onFrame(now, m) { if (on) hideOld(); if (!on || busy) return false;", f)
    s = rep(s, "go(won() ? 'victory' : 'field'); } };", "go(won() ? 'victory' : 'field'); }," + STOP % dict(ST=STAND), f)
    wr(f, s); print(f, 'patched')

live('p2_live.js', 'P2_STAND', False)
live('p2_aoi_live.js', 'P2A_STAND', True)
