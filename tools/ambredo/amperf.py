#!/usr/bin/env python3
"""amperf.py OUT.json WHO MODE [LOOK] : real-time (no virtual clock) perf of ONE ambush takedown (MODE back | front | alley) on a lone LOOK (enforcer) in a Ch1 room,
set up like amrec.py (KO forced). rAF frame times while the move canvas (canvas.td3) is up: fps, median, p99 and the 3 worst frames.
PROFILE=hi: 390x844 DPR3 unthrottled (iPhone 15 class, 60 fps target). PROFILE=6s: 375x667 DPR2 + CPU throttle RATE (10) + TIER=lo (the iPhone 6s model, 30 fps floor).
Env RUNS (1), ROOM (dl_hall), TREE."""
import asyncio, sys, os, json, functools, http.server, threading, socket, re, statistics
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '../ch2stage/harness')); import h as H
from playwright.async_api import async_playwright
out, who, mode = sys.argv[1:4]; look = sys.argv[4] if len(sys.argv) > 4 else 'enforcer'
PROF = os.environ.get('PROFILE', 'hi'); RUNS = int(os.environ.get('RUNS', '1')); room = os.environ.get('ROOM', 'dl_hall')
if PROF == '6s': os.environ['DSF'] = '2'
else: os.environ['DSF'] = '3'
tree = os.path.abspath(os.environ.get('TREE') or os.path.join(HERE, '../..'))
src = open(os.path.join(HERE, 'amrec.py')).read(); SPAWN = re.search(r'SPAWN = r"""(.*?)"""', src, re.S).group(1); PIN = re.search(r'^PIN = "(.*)"$', src, re.M).group(1)
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
FT = "(function(){window.__ft=[];var l=performance.now();(function f(t){window.__ft.push([t,t-l,document.querySelector('#world canvas.td3')?1:0]);l=t;requestAnimationFrame(f)})(l);return 1})()"
async def one(p):
    errs = []
    b, ctx, pg = await H.newpage(p, port, tree, errs, save=json.load(open(os.path.join(HERE, '../alleycat/save_c1.json'))))
    if PROF == '6s': await pg.set_viewport_size({'width': 375, 'height': 667}); await pg.add_init_script("window.FFF_TIER_FORCE='lo'")
    if os.environ.get('INIT'): await pg.add_init_script(os.environ['INIT'])
    await pg.reload(); await pg.wait_for_timeout(2500); await H.boot(pg, cont=True)
    await H.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;try{clearRoam()}catch(e){};W.spawnT=1e12;1")
    await H.ev(pg, "intGo('%s');1" % room); await pg.wait_for_timeout(2500); await H.ev(pg, H.HUSH)
    xy = await H.ev(pg, "(function(){var r=W.ryo,S=W.S||1;return [Math.round(r.x-20/S),Math.round(r.y+190/S)]})()"); await H.ev(pg, "window.__XY=%s;1" % json.dumps(xy))
    await H.ev(pg, "(function(){ ambFight=function(q){W.ambOn=null;W.busy=false;if(q&&q.s&&q.s.el)q.s.el.style.visibility='';}; var f0=ambFx;ambFx=function(){f0.apply(this,arguments);return {ko:1}}; return 1})()")
    await H.ev(pg, "(%s)('%s','%s','%s',0)" % (SPAWN, who, look, mode)); await pg.wait_for_timeout(1500); await H.ev(pg, PIN); await H.ev(pg, H.HUSH); await pg.wait_for_timeout(1500)
    tier = await H.ev(pg, "String((window.FFF_TIER||{}).tier||'?')"); rate = float(os.environ.get('RATE', '10' if PROF == '6s' else '1'))
    if rate != 1: await (await ctx.new_cdp_session(pg)).send('Emulation.setCPUThrottlingRate', {'rate': rate})
    await H.ev(pg, FT); await pg.wait_for_timeout(500)
    await H.ev(pg, "(function(){var q=window.__L[0];" + ("opnTD(q);" if mode == 'alley' else "ambStrike(q,'tap','%s');" % ('front' if mode == 'front' else 'back')) + "return 1})()")
    seen = False
    for i in range(300):
        await pg.wait_for_timeout(100); on = await H.ev(pg, "!!document.querySelector('#world canvas.td3')")
        if on: seen = True
        if seen and not on: break
    await pg.wait_for_timeout(500); ft = json.loads(await H.ev(pg, "JSON.stringify(window.__ft)")); olc = await H.ev(pg, "JSON.stringify([window.__OLHIT||0,window.__OLMISS||0,window.__OLBAD||0])"); await b.close()
    d = [x[1] for x in ft if x[2]]
    if not d: return dict(profile=PROF, tier=tier, error='no move canvas', errors=errs[:3])
    d2 = sorted(d, reverse=True); budget = 33.34 if PROF == '6s' else 16.67
    return dict(profile=PROF, tier=tier, rate=rate, who=who, mode=mode, n=len(d), secs=round(sum(d) / 1000, 2), fps=round(1000 * len(d) / sum(d), 1), median_ms=round(statistics.median(d), 1),
                worst_ms=[round(x, 1) for x in d2[:3]], over_1p5x_budget=sum(1 for x in d if x > 1.5 * budget), olcache_hit_miss=olc, errors=errs[:3])
async def main():
    async with async_playwright() as p:
        R = []
        for k in range(RUNS): r = await one(p); R.append(r); print(json.dumps(r), flush=True)
    json.dump(R, open(out, 'w'), indent=1)
asyncio.run(main())
