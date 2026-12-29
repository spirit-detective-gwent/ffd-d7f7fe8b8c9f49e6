#!/usr/bin/env python3
"""Permanent game-wide idle-pose guardrail (Erik, Dec 29, 2026).

Real touch input: Ryo walks and stops, then sprints and stops, in classrooms, library carrels, a hall and outdoors.
Two seconds after each stop, inspect the painted sheet and frame of every visible character that can move.
Valid standing frames are derived from the loaded game's animWalk(), waddle() and celIdleOf().

Usage: python3 tools/scene_check/idle_pose_check.py --site <repo root>
"""
import argparse, asyncio, json, os, re, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, '..', '..'))
ROOMS = ['c1a', 'c1b', 'dl_carrels', 'hall', 'outdoor']

# Read-only inspection of what is actually painted (background image + background position).
COMMON = r"""
window.__idleInspect = (function () {
 if (window.__idleInspect) return window.__idleInspect;
 var cache = new Map(), cacheN = -1, ids = new WeakMap(), nextId = 1;
 function names() {
   var ks = Object.keys(IMG);
   if (cacheN !== ks.length) {
     cache = new Map(); cacheN = ks.length;
     ks.forEach(function (k) { var u = IMG[k]; if (typeof u !== 'string') return;
       if (!cache.has(u)) cache.set(u, []); cache.get(u).push(k); });
   }
   return cache;
 }
 function standFrames(nc) {
   var src = window.__idleAnimSource || animWalk.toString(), m = /var q\s*=\s*NC\s*\/\s*(\d+)[\s\S]*?f\s*!==\s*(\d+)\s*\*\s*q/.exec(src);
   var lim = /if\s*\(\s*NC\s*>=\s*(\d+)\s*\)\s*\{\s*var q/.exec(src);
   var twelve = /NC\s*===\s*12\s*\?\s*(\d+)\s*:\s*q[\s\S]*?NC\s*===\s*12\s*\?\s*(\d+)\s*:\s*3\s*\*\s*q/.exec(src);
   if (twelve && nc === 12) return [+twelve[1], +twelve[2]];
   if (twelve && lim && nc >= +lim[1]) { var q12 = nc / 4; return [q12, 3 * q12]; }
   if (m && lim && nc >= +lim[1]) { var q = nc / +m[1]; return [q, +m[2] * q]; }
   if (!m || !lim) throw new Error('cannot derive standing frames from animWalk');
   var legacy = /else if\s*\(\s*f\s*%\s*(\d+)\s*===\s*(\d+)\s*\)\s*s\.ph\s*=\s*\(f\s*\+\s*(\d+)\)/.exec(src), out = [];
   if (!legacy) throw new Error('cannot derive legacy standing frames from animWalk');
   for (var f = 0; f < nc; f++) if (f % +legacy[1] !== +legacy[2]) out.push(f);
   return out;
 }
 function npcFrames(nc) {
   var m = /fr\s*=\s*m\s*\?\s*[\s\S]*?\s:\s*\(nc\s*===\s*(\d+)\s*\?\s*(\d+)\s*:\s*(\d+)\)/.exec(window.__idleWaddleSource || waddle.toString());
   if (!m) throw new Error('cannot derive standing frame from waddle');
   return [nc === +m[1] ? +m[2] : +m[3]];
 }
 function idleFrames(s) {
   var src = celPaint.toString(), at = src.indexOf('L.frames');
   var arr = at >= 0 ? src.slice(at).split('[')[1] : null, m = arr ? [null, arr.split(']')[0]] : null;
   if (!m) throw new Error('cannot derive idle frames from celLoop');
   var sh = celIdleOf(s);
   return sh ? { sheet: sh, frames: (s.loop && s.loop.sh === sh && s.loop.frames) ? s.loop.frames.slice() : m[1].split(',').map(Number) } : null;
 }
 function visible(el) {
   if (!el || !el.isConnected) return false;
   var q = el.getBoundingClientRect();
   if (q.width <= 0 || q.height <= 0 || q.right <= 0 || q.left >= innerWidth || q.bottom <= 0 || q.top >= innerHeight) return false;
   for (var e = el; e && e.nodeType === 1; e = e.parentElement) {
     var cs = getComputedStyle(e);
     if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse' || +cs.opacity === 0) return false;
   }
   return true;
 }
 function painted(s, prefer) {
   var el = s.el, bg = el.style.backgroundImage || '', m = /^url\(["']?([\s\S]*?)["']?\)$/.exec(bg), list = [];
   if (m) list = names().get(m[1]) || [];
   var sh = null;
   for (var i = 0; i < prefer.length; i++) if (prefer[i] && list.indexOf(prefer[i]) >= 0) { sh = prefer[i]; break; }
   if (!sh && list.length) sh = list[0];
   var fr = null, row = null;
   if (sh) {
     var bp = (el.style.backgroundPosition || '').trim().split(/\s+/).map(parseFloat),
         bs = (el.style.backgroundSize || '').trim().split(/\s+/).map(parseFloat), c = shCols(sh);
     if (isFinite(bp[0]) && isFinite(bs[0])) {
       if (SHC[sh]) {
         var cw = bs[0] / c, ch = bs[1] / (SHR[sh] || 4);
         fr = Math.round((-bp[0] / cw * 208 - SHG) / 208);
         row = isFinite(bp[1]) ? Math.round((-bp[1] / ch * 272 - SHG) / 272) : null;
       } else {
         fr = Math.round(-bp[0] / (bs[0] / 4));
         row = isFinite(bp[1]) ? Math.round(-bp[1] / (bs[1] / 4)) : null;
       }
     }
   }
   return { sheet: sh, sheets: list, frame: fr, row: row };
 }
 function inspect(s) {
   var el = s.el;
   if (!ids.has(s)) ids.set(s, nextId++);
   var who = el.getAttribute('data-who') || '', bw = !s.walker && typeof bwSheet === 'function' ? bwSheet(s) : null;
   var idle = !s.walker && typeof celIdleOf === 'function' ? idleFrames(s) : null;
   var p = painted(s, [s.loop && s.loop.sh, s.walker ? s.sheet : null, el.getAttribute('data-bw'), s.sheet, bw, s.src]);
   var err = [], kind = '';
   var running = p.sheet && /_(jog|run)$/.test(p.sheet);
   if (s.walker) {
     who = who || 'ryo';
     var walk = who + '_walk';
     if (W.carry && s === W.ryo) {
       var hold = String(W.carry).indexOf('h:') === 0 ? 'hcarry' : 'carry';
       if (IMG[who + '_' + hold]) walk = who + '_' + hold;
     }
     // Intentional story poses: kneeling, seated, item use, scripted cel loops, attack-ready stance.
     if (s.act || s.loop || s.sitKey || s._wkitPose || el.getAttribute('data-kn') === 'still' || s.amb || el.classList.contains('lying')) kind = 'story pose';
     else if (s.rdy) kind = 'ready pose';
     else if (typeof osupLive === 'function' && osupLive(s)) kind = 'support pose';
     else {
       kind = 'walker';
       var valid = standFrames(shCols(walk));
       if (p.sheet !== walk) err.push('sheet ' + p.sheet + ', expected ' + walk);
       if (valid.indexOf(p.frame) < 0) err.push('painted frame ' + p.frame + ', standing frames ' + valid.join('/'));
       if (s.sheet !== walk) err.push('state sheet ' + s.sheet);
       if (valid.indexOf(s.fr) < 0) err.push('state frame ' + s.fr);
       if (s.run) err.push('run flag still set');
       if (s.lean) err.push('lean ' + s.lean);
       if (p.row !== null && p.row !== s.dir && !(SHR[p.sheet] === 1)) err.push('painted direction ' + p.row + ', expected ' + s.dir);
     }
   } else if (s.hurtA || el.classList.contains('lying') || s.sitOn || el.getAttribute('data-kn') === 'still') kind = 'story pose';
   else if (s.loop && !(idle && s.loop.sh === idle.sheet)) kind = 'story pose';
   else if (idle && p.sheet === idle.sheet) {
     kind = 'idle loop';
     if (idle.frames.indexOf(p.frame) < 0) err.push('idle frame ' + p.frame);
   } else if (bw) {
     kind = 'npc';
     var nf = npcFrames(shCols(bw));
     if (idle && !el.classList.contains('dgfoe')) err.push('expected idle sheet ' + idle.sheet + ', got ' + p.sheet);
     else {
       if (p.sheet !== bw) err.push('sheet ' + p.sheet + ', expected ' + bw);
       if (nf.indexOf(p.frame) < 0) err.push('painted frame ' + p.frame + ', standing frame ' + nf.join('/'));
     }
   } else kind = 'static';
   if (running && kind !== 'story pose') err.push('still on running sheet ' + p.sheet);
   return { id: ids.get(s), name: (s === W.ryo ? 'leader:' : s === W.aoi ? 'follower:' : '') + (who || s.src || p.sheet || '?'),
     sheet: p.sheet, frame: p.frame, row: p.row, run: !!s.run, kind: kind, errors: err, x: s.x, y: s.y };
 }
 return { inspect: inspect, visible: visible, standFrames: standFrames };
})();
""";

INSTALL = "(function(){" + COMMON + r"""
 if (window.__idlePose) return 1;
 var P = window.__idlePose = { chars: [], known: new Set(), hist: new Map(), gaits: { ryoRun: 0, ryoWalk: 0, aoiRun: 0, aoiWalk: 0 }, npcMoved: 0 };
 function add(s) { if (s && typeof s === 'object' && s.el && s.el.nodeType === 1 && !P.known.has(s)) { P.known.add(s); P.chars.push(s); } }
 P.scan = function () {
   var seen = new Set();
   function walk(o, d) {
     if (!o || typeof o !== 'object' || seen.has(o) || d > 4 || o.nodeType || o === window) return;
     seen.add(o);
     if (o.el && o.el.nodeType === 1) { add(o); return; }
     var ks = Object.keys(o); if (ks.length > 1500) return;
     for (var i = 0; i < ks.length; i++) { try { var v = o[ks[i]]; if (v && typeof v === 'object') walk(v, d + 1); } catch (e) {} }
   }
   walk(W, 0);
   if (typeof CEL_LOOPS !== 'undefined') CEL_LOOPS.forEach(add);
 };
 add(W.ryo); add(W.aoi);
 // Observe every animated sprite, including ones held by closures. The wrappers only register objects.
 ['animWalk', 'waddle', 'celLoop'].forEach(function (n) {
   var old = eval(n);
   var wrap = function (s) {
     add(s);
     return old.apply(this, arguments);
   };
   // Keep the original source available so the checker derives frames from the game itself.
   wrap.toString = function () { return old.toString(); };
   if (n === 'animWalk') animWalk = wrap;
   else if (n === 'waddle') waddle = wrap;
   else celLoop = wrap;
 });
 (function tick() {
   try {
     add(W.ryo); add(W.aoi);
     var r = W.ryo, a = W.aoi, now = performance.now();
     if (r && r.moving) { if (r.run) P.gaits.ryoRun++; else P.gaits.ryoWalk++; }
     if (a && a.moving) { if (a.run) P.gaits.aoiRun++; else P.gaits.aoiWalk++; }
     P.chars.forEach(function (s) {
       var h = P.hist.get(s);
       if (!h) { P.hist.set(s, { x: s.x, y: s.y, t: now - 10000 }); return; }
       if (Math.hypot(s.x - h.x, s.y - h.y) > 0.05) {
         h.x = s.x; h.y = s.y; h.t = now;
         if (s !== r && s !== a) h.moved = 1;
       }
     });
   } catch (e) { P.error = String(e); }
   requestAnimationFrame(tick);
 })();
 P.scan();
 return 1;
})()"""

SAMPLE = r"""(function(){
 var P = window.__idlePose, I = window.__idleInspect;
 if (!P) return { error: 'logger missing' };
 P.scan();
 var now = performance.now(), out = [], t = 0;
 P.chars.forEach(function (s) {
   if (!s.el || !I.visible(s.el)) return;
   var h = P.hist.get(s), lead = s === W.ryo || s === W.aoi;
   var still = h ? now - h.t : 10000;
   if (!lead && still < 200) {
     var z = I.inspect(s); z.moving = true; out.push(z); return;
   }
   var v = I.inspect(s); v.still = Math.round(still); v.moved = !!(h && h.moved); out.push(v);
 });
 return { error: P.error || null, room: W.inside ? W.inside.id : 'outdoor', chars: out,
   busy: !!(W.dlg || W.cut || W.paused || W.fading || W.dgFight || W.ambOn), gaits: P.gaits };
})()"""

# Setup only: find open floor near the spawn and add a walking student and a bully, because several rooms
# start empty. They move through the game's normal world loop; Ryo himself is always moved by touch.
SETUP = r"""(function(){
 var r = W.ryo, a = W.aoi, best = null;
 var dirs = [[1,0],[0,-1],[0,1],[-1,0]];
 function clear(x,y,dx,dy,len) {
   for (var d=0; d<=len; d+=8) {
     if (!okAt(x+dx*d,y+dy*d) || !aoiOkAt(x+dx*d,y+dy*d)) return false;
   }
   return true;
 }
 for (var rad=0; rad<=300 && !best; rad+=30) {
   for (var ox=-rad; ox<=rad && !best; ox+=30) for (var oy=-rad; oy<=rad && !best; oy+=30) {
     if (Math.max(Math.abs(ox),Math.abs(oy))!==rad) continue;
     var x=r.x+ox,y=r.y+oy;
     for (var i=0;i<dirs.length;i++) {
       var dx=dirs[i][0],dy=dirs[i][1];
       if (clear(x,y,dx,dy,280) && clear(x-dy*75,y+dx*75,dx,dy,280) && clear(x+dy*75,y-dx*75,dx,dy,280)
           && clear(x-dx*80,y-dy*80,dx,dy,80)) { best=[x,y,dx,dy]; break; }
     }
   }
 }
 if (!best) {
   for (var i2=0;i2<dirs.length;i2++){ var dd=dirs[i2]; if(clear(r.x,r.y,dd[0],dd[1],250)){best=[r.x,r.y,dd[0],dd[1]];break;} }
 }
 if (!best) return null;
 r.x=best[0];r.y=best[1];a.x=best[0]-58;a.y=best[1]; /* beside Ryo, outside his box; behind him on a vertical heading overlaps */
 r.v=a.v=0;r.moving=a.moving=false;resetTrail(r.x,r.y,r.dir);a.dir=r.dir;a._idl={rx:r.x,ry:r.y,room:W.inside&&W.inside.id,spot:[a.x,a.y],settled:true,face:r.dir,route:null,stuck:0};
 place(r,0);place(a,0);camera(true);
 var fixtures=[];
 ['hina','bully1'].forEach(function(id,n){
   if(!IMG[id+'_map'] || !IMG[id+'_walk']) return;
   var s=sprite(id+'_map',false);
   var side=n===0?1:-1;
   s.x=best[0]-best[3]*75*side+best[2]*30;s.y=best[1]+best[2]*75*side+best[3]*30;
   place(s,0);waddle(s,0,Math.PI/2);
   var f={s:s,tx:null,ty:null,fa:Math.PI/2};W.foes.push(f);fixtures.push(f);
 });
 window.__idleFixtures=fixtures;
 window.__idleDir=[best[2],best[3]];
 return best;
})()"""


async def prepare(pg, site):
    """Read the original waddle source from the tested build (the game wraps waddle at runtime)."""
    from sclib import J
    src = []
    with open(os.path.join(site, 'index.html'), encoding='utf-8') as f:
        active = False
        for line in f:
            if line.startswith('function waddle('):
                active = True
            if active:
                src.append(line)
                if line.rstrip() == '}':
                    break
    if not src:
        raise RuntimeError('waddle source not found')
    anim = []
    with open(os.path.join(site, 'index.html'), encoding='utf-8') as f:
        active = False
        for line in f:
            if line.startswith('function animWalk('):
                active = True
            if active:
                anim.append(line)
                if line.rstrip() == '}':
                    break
    if not anim:
        raise RuntimeError('animWalk source not found')
    return await J(pg, 'window.__idleWaddleSource=' + json.dumps(''.join(src)) + ';window.__idleAnimSource=' + json.dumps(''.join(anim)) + ';1')


async def nextdlg(pg):
    from sclib import NEXT
    for _ in range(8):
        c = await pg.evaluate(NEXT)
        if not c:
            break
        await pg.touchscreen.tap(c[0], c[1])
        await pg.wait_for_timeout(400)


async def touch_move(pg, cdp, dx, dy, ms, sprint=False, during=None):
    dist = 60 if sprint else 30
    x0, y0 = 195, 560
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0, 'id': 1}]})
    try:
        for i in range(1, 5):
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [
                {'x': x0 + dx * dist * i / 4, 'y': y0 + dy * dist * i / 4, 'id': 1}]})
            await pg.wait_for_timeout(25)
        if during:
            await during()
        await pg.wait_for_timeout(ms)
    finally:
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
    loop = asyncio.get_running_loop()
    return loop.time()


async def enter(pg, room):
    from sclib import J, drain
    await J(pg, 'root.FFF_NO_SPAWN=1;1')
    if room != 'outdoor':
        await J(pg, "WORLD_API.intGoX('%s', {})" % room)
        await pg.wait_for_timeout(2200)
        await drain(pg, 12)
        await nextdlg(pg)


async def run(site, rooms=None):
    from sclib import boot_ch1, J
    from playwright.async_api import async_playwright
    passes, fails = [], []
    async with async_playwright() as p:
        for room in rooms or ROOMS:
            errs = []
            srv, b, ctx, pg = await boot_ch1(p, site, errs)
            try:
                cdp = await ctx.new_cdp_session(pg)
                await enter(pg, room)
                setup = await J(pg, SETUP)
                if not isinstance(setup, list):
                    fails.append('%s: could not find an open movement path: %s' % (room, setup))
                    continue
                await prepare(pg, site)
                installed = await J(pg, INSTALL)
                if installed != '1':
                    fails.append('%s: logger install failed: %s' % (room, installed))
                    continue
                await pg.wait_for_timeout(1800)
                dx, dy = setup[2], setup[3]
                # Walk, stop, sprint, stop.
                cases = [('walk', 1, 850, False), ('sprint', 1, 600, True), ('walk', 1, 700, False), ('sprint', 1, 600, True)]
                home = await J(pg, '[W.ryo.x, W.ryo.y]')
                for gait, sign, ms, sprint in cases:
                    # setup only: put the pair back on the open start spot so every case starts with room in both directions
                    await J(pg, '(function(){var r=W.ryo,a=W.aoi,d=window.__idleDir;r.x=%s;r.y=%s;a.x=r.x-d[0]*60;a.y=r.y-d[1]*60;r.v=a.v=0;r.moving=a.moving=false;resetTrail(r.x,r.y,r.dir);a._idl=null;place(r,0);place(a,0);camera(true);return 1})()' % (home[0], home[1]))
                    await pg.wait_for_timeout(2600)
                    await J(pg, 'window.__idlePose.gaits={ryoRun:0,ryoWalk:0,aoiRun:0,aoiWalk:0};1')

                    async def move_npcs(sprint=sprint, sign=sign):
                        code = """(function(){(window.__idleFixtures||[]).forEach(function(f,n){
                          f.s.runK=%s; var o=(f._side=-1*(f._side||1))*40;
                          f.tx=f.s.x+%s*o; f.ty=f.s.y+%s*o; });return 1;})()""" % (
                            '1' if sprint else '0', dx, dy)
                        await J(pg, code)

                    stopped = await touch_move(pg, cdp, dx * sign, dy * sign, ms, sprint, during=move_npcs)
                    wait = 2.0 - (asyncio.get_running_loop().time() - stopped)
                    if wait > 0:
                        await asyncio.sleep(wait)
                    s = await J(pg, SAMPLE)
                    label = '%s %s -> stop' % (room, gait)
                    if not isinstance(s, dict) or s.get('error'):
                        fails.append('%s: sampling failed: %s' % (label, s))
                        continue
                    g = s['gaits']
                    problems = []
                    if s['room'] != room:
                        problems.append('left the area (now %s)' % s['room'])
                    if s['busy']:
                        problems.append('dialogue, cutscene or battle interrupted free movement')
                    if sprint:
                        if not g['ryoRun']:
                            problems.append('Ryo never sprinted')
                        if not g['aoiRun']:
                            problems.append('follower never sprinted')
                    else:
                        if not g['ryoWalk'] or g['ryoRun']:
                            problems.append('Ryo did not walk: %s' % g)
                    names = [c['name'] for c in s['chars']]
                    if not any(n.startswith('leader:') for n in names) or not any(n.startswith('follower:') for n in names):
                        problems.append('leader or follower not visible')
                    for c in s['chars']:
                        if c.get('moving'):
                            if c['name'].startswith(('leader:', 'follower:')):
                                problems.append(c['name'] + ' still moving 2 s after stop')
                            continue
                        if c['errors']:
                            problems.append('%s [%s frame %s]: %s' % (c['name'], c['sheet'], c['frame'], '; '.join(c['errors'])))
                        elif c['kind'] == 'ready pose':
                            problems.append('%s still in attack-ready pose during free movement' % c['name'])
                    if problems:
                        fails.append(label + ': ' + ' | '.join(problems))
                    else:
                        desc = ', '.join('%s=%s:%s%s' % (c['name'], c['sheet'], c['frame'], ' (moving NPC)' if c.get('moving') else '') for c in s['chars'])
                        passes.append(label + ': ' + desc)
                seen = await J(pg, "(window.__idleFixtures||[]).map(function(f){var h=window.__idlePose.hist.get(f.s);return !!(h&&h.moved)})")
                if not isinstance(seen, list) or len(seen) < 2 or not all(seen):
                    fails.append('%s: nearby student and bully did not both move and stop: %s' % (room, seen))
                pageerrs = [e for e in errs if e.startswith('pageerror:')]
                if pageerrs:
                    fails.append('%s: page errors: %s' % (room, pageerrs[:3]))
            finally:
                await b.close()
                try:
                    srv.shutdown()
                except Exception:
                    pass
    return passes, fails


def main():
    ap = argparse.ArgumentParser(description='Game-wide idle pose guardrail')
    ap.add_argument('--site', default=DEFAULT_SITE)
    ap.add_argument('--rooms', nargs='+', choices=ROOMS, default=ROOMS)
    args = ap.parse_args()
    passes, fails = asyncio.run(run(os.path.abspath(args.site), args.rooms))
    for m in passes:
        print('PASS:', m)
    for m in fails:
        print('FAIL:', m)
    print('IDLE_POSE_CHECK: %d PASS / 0 WARN / %d FAIL' % (len(passes), len(fails)))
    sys.exit(0 if not fails and passes else 1)


if __name__ == '__main__':
    main()
