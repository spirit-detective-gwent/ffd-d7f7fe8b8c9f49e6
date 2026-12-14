"""Test-harness-only speed factor (Erik t1185u). PT_SPEED=4 -> every new browser context gets an init script that scales
performance.now / Date.now / rAF timestamps and divides setTimeout/setInterval delays; Page.wait_for_timeout is divided too (min 40 ms).
window.__setSpeed(f) changes it live (clock stays continuous). bike_1x(pg): the scooter chase runs at 1x from world:bike:start
through world:bike:station:platform (bike physics are frame-timed). Game files are never touched."""
import os
F = float(os.environ.get('PT_SPEED', '1') or 1)
WF = [F]  # current harness wait divisor (set_speed changes it)
SHIM = r"""(()=>{ if (window.__ts) return; var S = window.__ts = { f: %s, base: %s };
 var pn = performance.now.bind(performance), dn = Date.now.bind(Date);
 var bp = pn(), vp0 = bp, bd = dn(), vd0 = bd;
 function vp() { return vp0 + (pn() - bp) * S.f; } function vd() { return vd0 + (dn() - bd) * S.f; }
 window.__setSpeed = function (f) { vp0 = vp(); bp = pn(); vd0 = vd(); bd = dn(); S.f = f; return f; };
 performance.now = vp; Date.now = vd;
 var raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = function (cb) { return raf(function () { cb(vp()); }); };
 var st = window.setTimeout, si = window.setInterval;
 window.setTimeout = function (fn, d) { var a = [].slice.call(arguments, 2); return st.apply(window, [fn, (+d || 0) / S.f].concat(a)); };
 window.setInterval = function (fn, d) { var a = [].slice.call(arguments, 2); return si.apply(window, [fn, Math.max(4, (+d || 0) / S.f)].concat(a)); };
})();""" % (F, F)
BIKE = r"""(function(){ if (!window.__ts || !root.FFF_UI || FFF_UI.__spd) return 0; FFF_UI.__spd = 1; var f = FFF_UI.ev;
 FFF_UI.ev = function (k) { try { k = String(k); if (k === 'world:bike:start') { window.__setSpeed(1); (window.__spdlog = window.__spdlog || []).push('1x@' + k); }
   else if (k === 'world:bike:station:platform' || /^world:bike:(close|end:road)$/.test(k)) { if (window.__ts.f !== window.__ts.base) { window.__setSpeed(window.__ts.base); (window.__spdlog = window.__spdlog || []).push(window.__ts.base + 'x@' + k); } } } catch (e) {} return f.apply(this, arguments); }; return 1 })()"""
def install():
    if F == 1: return
    from playwright.async_api import Browser, Page
    if getattr(Browser, '_pt_speed', 0): return
    Browser._pt_speed = 1
    nc = Browser.new_context
    async def new_context(self, *a, **k):
        c = await nc(self, *a, **k); await c.add_init_script(SHIM); return c
    Browser.new_context = new_context
    wt = Page.wait_for_timeout
    async def wait_for_timeout(self, ms): return await wt(self, max(40, ms / WF[0]) if WF[0] != 1 else ms)
    Page.wait_for_timeout = wait_for_timeout
async def bike_1x(pg):
    """call after the game has booted (FFF_UI exists); harmless at 1x"""
    if F == 1: return 0
    return await pg.evaluate("window.__ev ? window.__ev(%r) : 0" % BIKE)
install()
async def set_speed(pg, f):
    """switch game + harness speed mid-run (e.g. rerun one step at 1x)"""
    if F == 1: return 0
    WF[0] = f
    return await pg.evaluate("window.__ts ? (window.__ts.base = %s, window.__setSpeed(%s)) : 0" % (f, f))
