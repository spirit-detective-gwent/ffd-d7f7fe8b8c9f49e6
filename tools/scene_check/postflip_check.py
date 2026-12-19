"""CH2-PLAYTEST-FIX #10 / GG-263 post-flip stability + standalone CSS transform guardrail.
1) Static guardrail: rejects any standalone CSS rotate/scale on .wsp rules/keyframes, any standalone translate/rotate/scale on .g368* rules/keyframes,
   and any s.el.animate() with standalone translate/rotate/scale inside flinch().
2) Runtime Playwright probe: stages the real pole takeover (setups.takeover: FFF_TURFMAP.paint on the street), plays the flip through, then samples
   EVERY street sprite every animation frame for --secs seconds while Ryo stands still.
   FAIL on:
   - screen-vs-world drift > 15 px (standalone CSS rotate/scale/translate shifting .wsp away from s.x, s.y)
   - jump > 60 px in one frame (warp)
   - > 4 facing changes for a sprite that is not walking (repeating spin)
   - NaN position
   - ENEMY standing on a blocked cell or inside a solid prop.
3) Negative --self-test: proves static + runtime checks FAIL on injected regressions.

  /workspace/pwenv/bin/python3 tools/scene_check/postflip_check.py [--boss nails|masa|goda|jin|all] [--street mi] [--secs 6] [--site DIR] [--self-test]"""
import asyncio, json, os, re, sys, argparse, math
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
from sclib import *
import setups
from playwright.async_api import async_playwright

HOOK = r"""(function(){if(!window.__wdH){window.__wdH=1;var w0=waddle;waddle=function(s,m,fa){try{if(s&&fa!=null){var q=Math.round(((fa%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/(Math.PI/2))%4;if(s.__fq!==q){s.__fq=q;s.__fn=(s.__fn|0)+1}}}catch(e){}return w0.apply(this,arguments)}}return 1})()"""

REC = r"""(function(secs){var D=window.__PF={fr:[],on:1};var t0=performance.now();function all(){var L=[],seen=new Set();(W.ints||[]).concat((W.dgF||[]).map(function(f){return f&&f.s})).forEach(function(s){if(!s||!s.el||!s.el.isConnected||seen.has(s)||s===W.ryo||s===W.aoi)return;seen.add(s);var c=s.el.classList;if(!(c.contains('c2npc')||c.contains('c2foe')||c.contains('dgfoe')||c.contains('foe')||c.contains('ntnpc')||c.contains('roam')))return;if(getComputedStyle(s.el).display==='none'||getComputedStyle(s.el).visibility==='hidden')return;L.push(s)});return L}
var ids=new Map(),n=0;function id(s){if(!ids.has(s))ids.set(s,(s.el.dataset.who||s.el.dataset.npc||'s')+'#'+(n++));return ids.get(s)}
function tick(){if(!D.on)return;var t=performance.now()-t0;var F=[];var mp=document.getElementById('wmap');var mr=mp?mp.getBoundingClientRect():null;var sc=(W&&W.S)||1;try{var rrS=W.ryo.el.getBoundingClientRect().width/(parseFloat(getComputedStyle(W.ryo.el).width)||64.5);if(rrS>0&&isFinite(rrS))sc=rrS;}catch(eM){} /* GG-263: total live screen-to-world scale (#wmap + every ancestor transform/zoom), read off Ryo */all().forEach(function(s){var ok=true,sol=null;try{ok=okAt(s.x,s.y)}catch(e){}try{sol=typeof c2SolidAt==='function'?c2SolidAt(s.x,s.y):null}catch(e){}var foe=(W.dgF||[]).some(function(f){return f&&f.s===s})||s.el.classList.contains('foe')||s.el.classList.contains('c2foe');var dr=0;if(sc>0&&W.cam&&isFinite(s.x)&&isFinite(s.y)){var er=s.el.getBoundingClientRect();if(er.width>0&&er.height>0){var vw=window.innerWidth,vh=window.innerHeight;var rr=W.ryo.el.getBoundingClientRect();var wx=W.ryo.x+((er.left+er.width/2)-(rr.left+rr.width/2))/sc;var wy=W.ryo.y+(er.bottom-rr.bottom)/sc;dr=Math.round(Math.hypot(wx-s.x,wy-s.y)*10)/10;}}F.push([id(s),Math.round(s.x),Math.round(s.y),s.__fn|0,ok?1:0,sol,foe?1:0,dr])});D.fr.push([Math.round(t),F]);if(t<secs*1000)requestAnimationFrame(tick);else D.on=0}requestAnimationFrame(tick);return 1})"""

DRIFT_LIMIT_PX = 15.0

def check_static(html_text):
    """Static guardrail: reject standalone CSS rotate/scale on .wsp, standalone translate/rotate/scale on .g368*, and standalone translate/rotate/scale in flinch()."""
    fails = []
    lines = html_text.splitlines()
    # 1. Collect @keyframes that use standalone rotate/scale (strictly banned on .wsp) or translate (banned on .g368*)
    kf_rot_scale = set()
    kf_any_trs = set()
    for i, ln in enumerate(lines, 1):
        for m in re.finditer(r'@keyframes\s+([A-Za-z0-9_-]+)\s*\{([^}]*(?:\{[^}]*\}[^}]*)*)\}', ln):
            name, body = m.group(1), m.group(2)
            if re.search(r'(?:^|[{;\s])(rotate|scale)\s*:', body):
                kf_rot_scale.add(name)
            if re.search(r'(?:^|[{;\s])(translate|rotate|scale)\s*:', body):
                kf_any_trs.add(name)
    # 2. Check CSS rules
    for i, ln in enumerate(lines, 1):
        if '.wsp' in ln and '@keyframes' not in ln:
            if re.search(r'(?:^|[{;\s])(rotate|scale)\s*:', ln):
                fails.append('static L%d: standalone CSS rotate/scale directly on .wsp: %s' % (i, ln.strip()[:120]))
            for k in kf_rot_scale:
                if re.search(r'animation[^;]*\b' + re.escape(k) + r'\b', ln):
                    fails.append('static L%d: .wsp uses @keyframes %s with standalone rotate/scale' % (i, k))
        if re.search(r'\.g368(sh|stiff|coin)\b', ln):
            if re.search(r'(?:^|[{;\s])(translate|rotate|scale)\s*:', ln):
                fails.append('static L%d: standalone CSS translate/rotate/scale on .g368*: %s' % (i, ln.strip()[:120]))
            for k in kf_any_trs:
                if re.search(r'animation[^;]*\b' + re.escape(k) + r'\b', ln):
                    fails.append('static L%d: .g368* uses @keyframes %s with standalone translate/rotate/scale' % (i, k))
    # 3. Check flinch(s, kind) body in FFF_G368
    m_fl = re.search(r'function flinch\s*\(\s*s\s*,\s*kind\s*\)\s*\{[\s\S]{0,1600}?\n\s*var t\s*=', html_text)
    if m_fl:
        body = m_fl.group(0)
        if re.search(r'\.animate\s*\(', body) and re.search(r'\b(translate|rotate|scale)\s*:', body):
            fails.append('static flinch(): calls .animate() with standalone translate/rotate/scale directly on .wsp')
    return fails

def judge(fr):
    fails = []; last = {}; fa0 = {}; moved = {}; blocked = {}; bad = {}; warn = {}; drifted = {}
    for t, F in fr:
        for row in F:
            nm, x, y, fn, ok, sol, foe = row[:7]
            dr = row[7] if len(row) > 7 else 0.0
            if x is None or y is None:
                bad.setdefault(nm, t); continue
            if dr > DRIFT_LIMIT_PX:
                prev = drifted.get(nm)
                if prev is None or dr > prev[0]:
                    drifted[nm] = (dr, t, x, y)
            if nm in last:
                d = math.hypot(x - last[nm][0], y - last[nm][1])
                if d > 60: fails.append('%s jumped %.0f px in one frame at +%d ms (%d,%d)->(%d,%d)' % (nm, d, t, last[nm][0], last[nm][1], x, y))
                if d > 0.5: moved[nm] = moved.get(nm, 0) + d
            else: fa0[nm] = fn
            last[nm] = (x, y, fn)
            if (not ok or sol) and foe: blocked.setdefault(nm, (t, x, y, 'blocked cell' if not ok else 'inside ' + sol))
            elif (not ok or sol): warn.setdefault(nm, (t, x, y))
    for nm, (dr, t, x, y) in drifted.items():
        fails.append('%s screen-vs-world drift %.1f px (> %.0f px) at +%d ms (%d,%d)' % (nm, dr, DRIFT_LIMIT_PX, t, x, y))
    for nm, (x, y, fn) in last.items():
        ch = fn - fa0.get(nm, fn)
        if ch > 4 and moved.get(nm, 0) < 30: fails.append('%s changed facing %d times while standing (repeating spin)' % (nm, ch))
    for nm, t in bad.items(): fails.append('%s has no valid position (x/y NaN) from +%d ms' % (nm, t))
    for nm, b in blocked.items(): fails.append('%s stands on a %s at +%d ms (%d,%d)' % (nm, b[3], b[0], b[1], b[2]))
    judge.warn = warn
    return fails

def self_test():
    """Negative self-test proving static + runtime checks catch regressions."""
    errs = []
    # 1. Static: standalone scale on .wsp
    if not check_static("#wimap .wsp.bad{scale:-1 1}\n"):
        errs.append("self-test 1: failed to catch standalone scale on .wsp")
    # 2. Static: standalone translate on .g368sh
    if not check_static(".g368sh{animation:g368sh .1s}@keyframes g368sh{0%{translate:0 0}50%{translate:-3px 0}}\n"):
        errs.append("self-test 2: failed to catch standalone translate on .g368sh")
    # 3. Static: standalone scale on .g368stiff
    if not check_static(".g368stiff{animation:g368stiff 2s forwards}@keyframes g368stiff{0%{scale:1 1}100%{scale:1 1.01}}\n"):
        errs.append("self-test 3: failed to catch standalone scale on .g368stiff")
    # 4. Static: flinch() using s.el.animate with rotate/translate
    if not check_static("function flinch(s, kind) { s.el.animate([{ translate: '0 0', rotate: '-6deg' }], { duration: 400 }); }\n    var t = 700;"):
        errs.append("self-test 4: failed to catch flinch() .animate() with standalone rotate/translate")
    # 5. Runtime: screen-vs-world drift > 15px
    rt_f = judge([[100, [['npc#0', 500, 900, 0, 1, None, 0, 24.5]]]])
    if not any('drift' in x for x in rt_f):
        errs.append("self-test 5: failed to catch >15px screen-vs-world drift")
    # 6. Runtime: clean sprite passes
    rt_ok = judge([[100, [['npc#0', 500, 900, 0, 1, None, 0, 1.2]]]])
    if rt_ok:
        errs.append("self-test 6: clean sprite unexpectedly failed: %s" % rt_ok)
    if errs:
        for e in errs: print("FAIL", e)
        print("SELF-TEST FAIL (%d errors)" % len(errs))
        return 1
    print("SELF-TEST PASS (6/6 negative & positive checks verified)")
    return 0

async def probe_boss(p, site, boss, street, secs):
    errs = []
    cfg = {'boss': boss}
    if street: cfg['street'] = street   # None = that boss's own default street (mi / ap / bt / ch)
    srv, b, ctx, pg, start = await setups.takeover(p, site, errs, cfg)
    try:
        await J(pg, HOOK); await start()
        for _ in range(90):
            c = await pg.evaluate(NEXT)
            if c: await pg.touchscreen.tap(c[0], c[1])
            if await J(pg, "!FFF_G352.on&&!W.dlg"): break
            await pg.wait_for_timeout(400)
        await J(pg, "(%s)(%d)" % (REC, secs))
        await pg.wait_for_timeout((secs + 1) * 1000)
        fr = await pg.evaluate("()=>window.__PF.fr")
    finally:
        await b.close(); srv.shutdown()
    fails = judge(fr); n = len({r[0] for _, F in fr for r in F})
    if errs: fails.append('page errors: ' + '; '.join(errs[:3]))
    for nm, w in getattr(judge, 'warn', {}).items():
        print('WARN [%s] non-enemy %s stands on a blocked cell (%d,%d) (fixed resident against wall; not an enemy)' % (boss, nm, w[1], w[2]))
    for f in fails[:30]: print('FAIL [%s]' % boss, f)
    print('PROBE boss=%s frames=%d sprites=%d fails=%d' % (boss, len(fr), n, len(fails)))
    return len(fails)

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--boss', default='nails')
    ap.add_argument('--street', default=None)
    ap.add_argument('--secs', type=int, default=6)
    ap.add_argument('--site', default=ROOT)
    ap.add_argument('--self-test', action='store_true')
    ap.add_argument('--static-only', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        sys.exit(self_test())
    html_path = os.path.join(a.site, 'index.html')
    with open(html_path, 'r', encoding='utf-8') as f:
        static_fails = check_static(f.read())
    for sf in static_fails: print('FAIL', sf)
    print('STATIC fails=%d' % len(static_fails))
    if a.static_only:
        print('VERDICT', 'FAIL' if static_fails else 'PASS')
        sys.exit(1 if static_fails else 0)
    bosses = ['nails', 'masa', 'goda', 'jin'] if a.boss == 'all' else [a.boss]
    total_fails = len(static_fails)
    async with async_playwright() as p:
        for boss in bosses:
            total_fails += await probe_boss(p, a.site, boss, a.street, a.secs)
    print('VERDICT', 'FAIL' if total_fails else 'PASS', 'boss', a.boss, 'total_fails', total_fails)
    sys.exit(1 if total_fails else 0)

if __name__ == '__main__':
    asyncio.run(main())
