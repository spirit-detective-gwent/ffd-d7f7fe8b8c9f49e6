"""CH2-PLAYTEST-FIX #10 post-flip stability probe (Erik's Ch2 playtest: after a street turned to Nails' aura, enemies warped and spun all over the map).
Stages the real pole takeover (setups.takeover: FFF_TURFMAP.paint on the street), plays the flip through, then samples EVERY street sprite
(enemies, turned townsfolk, residents: W.ints / W.dgF sprites on the map) every animation frame for --secs seconds while Ryo stands still.
FAIL on: a jump > 60 px in one frame (warp), more than 4 facing changes for a sprite that is not walking (a repeating spin; one spin =
back -> side -> facing Ryo, 2 changes), a sprite with no valid position (NaN), or an ENEMY whose feet stand on a blocked cell (okAt false) or
inside a solid prop (fixed non-enemy residents placed against a wall are WARN).
  /workspace/pwenv/bin/python3 tools/scene_check/postflip_check.py [--boss nails] [--street mi] [--secs 10] [--site DIR]"""
import asyncio, json, os, sys, argparse, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from sclib import *
import setups
from playwright.async_api import async_playwright
HOOK = r"""(function(){if(!window.__wdH){window.__wdH=1;var w0=waddle;waddle=function(s,m,fa){try{if(s&&fa!=null){var q=Math.round(((fa%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/(Math.PI/2))%4;if(s.__fq!==q){s.__fq=q;s.__fn=(s.__fn|0)+1}}}catch(e){}return w0.apply(this,arguments)}}return 1})()"""
REC = r"""(function(secs){var D=window.__PF={fr:[],on:1};var t0=performance.now();function all(){var L=[],seen=new Set();(W.ints||[]).concat((W.dgF||[]).map(function(f){return f&&f.s})).forEach(function(s){if(!s||!s.el||!s.el.isConnected||seen.has(s)||s===W.ryo||s===W.aoi)return;seen.add(s);var c=s.el.classList;if(!(c.contains('c2npc')||c.contains('c2foe')||c.contains('dgfoe')||c.contains('foe')||c.contains('ntnpc')||c.contains('roam')))return;if(getComputedStyle(s.el).display==='none'||getComputedStyle(s.el).visibility==='hidden')return;L.push(s)});return L}
var ids=new Map(),n=0;function id(s){if(!ids.has(s))ids.set(s,(s.el.dataset.who||s.el.dataset.npc||'s')+'#'+(n++));return ids.get(s)}
function tick(){if(!D.on)return;var t=performance.now()-t0;var F=[];all().forEach(function(s){var ok=true,sol=null;try{ok=okAt(s.x,s.y)}catch(e){}try{sol=typeof c2SolidAt==='function'?c2SolidAt(s.x,s.y):null}catch(e){}var foe=(W.dgF||[]).some(function(f){return f&&f.s===s})||s.el.classList.contains('foe')||s.el.classList.contains('c2foe');F.push([id(s),Math.round(s.x),Math.round(s.y),s.__fn|0,ok?1:0,sol,foe?1:0])});D.fr.push([Math.round(t),F]);if(t<secs*1000)requestAnimationFrame(tick);else D.on=0}requestAnimationFrame(tick);return 1})"""
def judge(fr):
    fails = []; last = {}; fa0 = {}; moved = {}; blocked = {}; bad = {}; warn = {}
    for t, F in fr:
        for nm, x, y, fn, ok, sol, foe in F:
            if x is None or y is None:
                bad.setdefault(nm, t); continue
            if nm in last:
                d = math.hypot(x - last[nm][0], y - last[nm][1])
                if d > 60: fails.append('%s jumped %.0f px in one frame at +%d ms (%d,%d)->(%d,%d)' % (nm, d, t, last[nm][0], last[nm][1], x, y))
                if d > 0.5: moved[nm] = moved.get(nm, 0) + d
            else: fa0[nm] = fn
            last[nm] = (x, y, fn)
            if (not ok or sol) and foe: blocked.setdefault(nm, (t, x, y, 'blocked cell' if not ok else 'inside ' + sol))
            elif (not ok or sol): warn.setdefault(nm, (t, x, y))
    for nm, (x, y, fn) in last.items():
        ch = fn - fa0.get(nm, fn)
        if ch > 4 and moved.get(nm, 0) < 30: fails.append('%s changed facing %d times while standing (repeating spin)' % (nm, ch))
    for nm, t in bad.items(): fails.append('%s has no valid position (x/y NaN) from +%d ms' % (nm, t))
    for nm, b in blocked.items(): fails.append('%s stands on a %s at +%d ms (%d,%d)' % (nm, b[3], b[0], b[1], b[2]))
    judge.warn = warn
    return fails
async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--boss', default='nails'); ap.add_argument('--street', default=None); ap.add_argument('--secs', type=float, default=10)
    ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--out', default=os.path.join(HERE, 'out', 'postflip')); a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True); errs = []; cfg = {'boss': a.boss}
    if a.street: cfg['street'] = a.street
    async with async_playwright() as p:
        srv, b, ctx, pg, start = await setups.takeover(p, a.site, errs, cfg)
        await J(pg, HOOK); await start()
        await pg.wait_for_timeout(1500); await setups.settle(pg, ms=60000, quiet=8)
        await pg.screenshot(path=os.path.join(a.out, 'after_flip_%s.png' % a.boss))
        await J(pg, REC + "(%s)" % a.secs); await pg.wait_for_timeout(int(a.secs * 1000) + 800)
        fr = await J(pg, "JSON.stringify(window.__PF.fr)"); fr = json.loads(fr) if isinstance(fr, str) else fr
        await pg.screenshot(path=os.path.join(a.out, 'after_10s_%s.png' % a.boss))
        await b.close(); srv.shutdown()
    fails = judge(fr); n = len(set(x[0] for _, F in fr for x in F))
    json.dump(fr, open(os.path.join(a.out, 'frames_%s.json' % a.boss), 'w'))
    json.dump({'boss': a.boss, 'frames': len(fr), 'sprites': n, 'fails': fails, 'errors': errs[:8]}, open(os.path.join(a.out, 'postflip_%s.json' % a.boss), 'w'), indent=1)
    for nm, w in getattr(judge, 'warn', {}).items(): print('WARN non-enemy %s stands on a blocked cell (%d,%d) (a fixed resident against a wall; not an enemy)' % (nm, w[1], w[2]))
    for f in fails[:30]: print('FAIL', f)
    print('VERDICT', 'FAIL' if fails else 'PASS', 'boss', a.boss, 'frames', len(fr), 'sprites', n, 'fails', len(fails))
    sys.exit(1 if fails else 0)
asyncio.run(main())
