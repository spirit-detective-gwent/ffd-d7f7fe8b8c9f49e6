#!/usr/bin/env python3
"""perf_cs.py OUT.json WHO SIDE : real-time (no virtual clock) perf of the Alley Cat -> Cheap Shot chain on bully1 in a Ch1 room.
rAF frame times, split into segments: alleycat (the Alley Cat takedown), window (the Cheap Shot selection window, open -> tap), move (the Cheap Shot, cs:start -> end), recovery (end -> +1.2 s).
Env: TIER=hi|lo (FFF_TIER_FORCE), RATE=<cpu throttle> (applied after boot), RUNS (3), EXTRA/PICK (multi-target window), HOLD (s of window before the tap, 2.0), ROOM.
Calibrated 6s model (as the p6s tools): FFF_TRACE=<dir> FFF_PROFILE=6s TIER=lo RATE=1, then tools/p6s/split.py --log <this log>. Tier profiles: hi = 390x844 DPR3 unthrottled (iPhone 15 class, 60 fps target); lo = FFF_PROFILE=6s (375x667 DPR2) + RATE=10 + TIER=lo (iPhone 6s model, 30 fps floor; PYTHONPATH=<p6s>/site)."""
import asyncio, sys, os, json, functools, http.server, threading, socket, re, statistics
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../ch2stage/harness')); import h as H
from playwright.async_api import async_playwright
out, who, side = sys.argv[1], sys.argv[2], sys.argv[3]
tree = os.environ.get('TREE') or os.path.abspath(os.path.join(HERE, '../..')); room = os.environ.get('ROOM', 'dl_hall'); RUNS = int(os.environ.get('RUNS', '3')); HOLD = float(os.environ.get('HOLD', '2.0'))
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
src = open(os.path.join(HERE, 'csrec.py')).read()
SPAWN = re.search(r'SPAWN = r"""(.*?)"""', src, re.S).group(1)
PIN = re.search(r'^PIN = "(.*)"$', src, re.M).group(1)
FT = "(function(){window.__ft=[];var l=performance.now();(function f(t){window.__ft.push([t,t-l]);l=t;requestAnimationFrame(f)})(l);return 1})()"
def stats(ft, t0, t1, budget):
    d = [x[1] for x in ft if t0 < x[0] <= t1]
    if not d: return None
    d2 = sorted(d, reverse=True)
    return dict(n=len(d), secs=round(sum(d) / 1000, 2), fps=round(1000 * len(d) / sum(d), 1), median_ms=round(statistics.median(d), 1), p99_ms=round(d2[max(0, int(len(d) * .01) - 0)] if len(d) > 100 else d2[0], 1), worst_ms=[round(x, 1) for x in d2[:3]], over_1p5x_budget=sum(1 for x in d if x > 1.5 * budget), over_33_4=sum(1 for x in d if x > 33.4))
async def one(p, k):
    errs = []
    b, ctx, pg = await H.newpage(p, port, tree, errs, save=json.load(open(os.path.join(HERE, '../alleycat/save_c1.json'))))
    pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text[:200]))
    if os.environ.get('TIER'): await pg.add_init_script("window.FFF_TIER_FORCE='%s'" % os.environ['TIER'])
    await pg.reload(); await pg.wait_for_timeout(2500); await H.boot(pg, cont=True)
    await H.ev(pg, "(function(){window.__all=[];var e0=ev;ev=function(s){try{if(/td3|csc|amb2:(sting|strike|ko|fight)/.test(s)&&!/csc:foc|csc:sfx/.test(s))window.__all.push([performance.now(),s])}catch(e){};return e0.apply(this,arguments)};return 1})()")
    await H.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;try{clearRoam()}catch(e){};W.spawnT=1e12;1")
    await H.ev(pg, "intGo('%s');1" % room); await pg.wait_for_timeout(2500); await H.ev(pg, H.HUSH)
    await H.ev(pg, "window.__XY=%s;1" % json.dumps([450, 500]))
    await H.ev(pg, "window.__EX=%s;1" % json.dumps([[float(x) if i < 3 else x for i, x in enumerate(q.split(','))] for q in os.environ.get('EXTRA', '').split(';') if q]))
    await H.ev(pg, "(function(){ ambFight=function(q){ev('world:amb2:fight:stub');W.ambOn=null;W.busy=false;}; return 1})()")
    sp = await H.ev(pg, "(%s)('%s','bully1','%s',0)" % (SPAWN, who, side))
    await pg.wait_for_timeout(1500); await H.ev(pg, PIN); await pg.wait_for_timeout(500)
    tier = await H.ev(pg, "String((window.FFF_TIER||{}).tier||'?')")
    rate = float(os.environ.get('RATE', '1'))
    if rate != 1: await (await ctx.new_cdp_session(pg)).send('Emulation.setCPUThrottlingRate', {'rate': rate})
    await H.ev(pg, FT)
    await H.ev(pg, "(function(){var q=window.__L[0];opnTD(q);return 1})()")
    opened = False
    for i in range(300):
        await pg.wait_for_timeout(100)
        if await H.ev(pg, "!!(window.FFF_CSC&&FFF_CSC.on)"): opened = True; break
    tap = None
    if opened:
        await pg.wait_for_timeout(int(HOLD * 1000))
        tg = json.loads(await H.ev(pg, "JSON.stringify(FFF_CSC.targets())"))
        pk = tg[int(os.environ['PICK'])] if os.environ.get('PICK') else tg[0]
        await pg.touchscreen.tap(pk['x'], pk['y']); tap = True
    end = None
    for i in range(400):
        await pg.wait_for_timeout(100)
        E = await H.ev(pg, "JSON.stringify(window.__all.map(function(e){return e[1]}))")
        if re.search(r'td3:cs:start', E) and len(re.findall(r'td3:end', E)) >= 2: end = i; break
    await pg.wait_for_timeout(1500)
    ev_ = json.loads(await H.ev(pg, "JSON.stringify(window.__all)")); ft = json.loads(await H.ev(pg, "JSON.stringify(window.__ft)"))
    t = lambda pat, nth=0, last=False: ([e[0] for e in ev_ if re.search(pat, e[1])] or [None])[-1 if last else nth]
    ac0, ac1 = t(r'td3:start'), t(r'td3:end', 0); w0, w1 = t(r'csc:open'), t(r'csc:close:pick'); m0, m1 = t(r'td3:cs:start'), t(r'td3:end', last=True)
    budget = 33.34 if tier == 'lo' else 16.67
    res = dict(tier=tier, rate=rate, who=who, side=side, run=k, errors=errs[:3], moves=[e[1] for e in ev_ if 'td3:cs:start' in e[1]])
    if ac0 and ac1: res['alleycat'] = stats(ft, ac0, ac1, budget)
    if w0 and w1: res['window'] = stats(ft, w0, w1, budget)
    if m0 and m1: res['move'] = stats(ft, m0, m1, budget); res['recovery'] = stats(ft, m1, m1 + 1200, budget)
    for nm, a0, a1 in (('alleycat', ac0, ac1), ('window', w0, w1), ('move', m0, m1)):
        if a0 and a1: print('S6WIN %s_%s_%s_%s %.1f %.1f' % (nm, who, side, k, a0, a1), flush=True)  # for tools/p6s/split.py --log (FFF_TRACE): the calibrated iPhone 6s model
    await b.close(); return res
async def main():
    async with async_playwright() as p:
        R = []
        for k in range(RUNS):
            r = await one(p, k); R.append(r); print(json.dumps(r), flush=True)
    json.dump(R, open(out, 'w'), indent=1)
asyncio.run(main())
