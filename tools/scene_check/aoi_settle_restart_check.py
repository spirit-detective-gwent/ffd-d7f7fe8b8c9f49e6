#!/usr/bin/env python3
"""Aoi settle restart guardrail (Aoi core, idle pose / settle creep).

While Ryo stands still, Aoi may walk to her settle spot, but once she has stopped she must not start moving again
before Ryo moves. The settle creep broke this: the no-way-around branch stopped her un-settled, and a later route
refresh gave her a way around, so she stopped, then crept a few px and stopped again.

Cases:
  - the placement repro (place2.py): Ryo stopped at (553.6, 548.3) facing down, Aoi at (573.2, 524) and at the
    second creep stop (576.21, 529.94), with the stale settle route, in c1a and c1b;
  - random stops through real touch input (floating stick, walk and sprint) in c1a, c1b and dl_stacks.

A stop is >= 100 ms with no sample moving more than 0.3 px. A restart is a later sample that moves more than 0.5 px
while Ryo is still idle at the same spot.

Usage: python3 tools/scene_check/aoi_settle_restart_check.py --site <repo root> [--seed N]
"""
import argparse, asyncio, json, math, os, random, sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, '..', '..'))

LOG = r"""(function(){ if (window.__aoiRsLg) return 1; window.__aoiRsLg = [];
 (function tick(){ var a = W.aoi, r = W.ryo; if (a && r) window.__aoiRsLg.push([Math.round(performance.now()), +r.x.toFixed(2), +r.y.toFixed(2), r.moving ? 1 : 0,
   +a.x.toFixed(2), +a.y.toFixed(2), a.dir, W.inside && W.inside.id, (W.dlg || W.cut || W.paused || W.fading) ? 1 : 0]);
  requestAnimationFrame(tick); })(); return 1 })()"""


def restarts(log, t_from=None, t_to=None):
    """Return [(t_stop, t_restart, px)] where Aoi stopped and moved again while Ryo stayed idle."""
    out = []
    i = 0
    n = len(log)
    while i < n:
        e = log[i]
        if e[3] != 0 or e[8]:
            i += 1
            continue
        j = i
        while j < n and log[j][3] == 0 and not log[j][8] and log[j][7] == e[7] and abs(log[j][1] - e[1]) < 1 and abs(log[j][2] - e[2]) < 1:
            j += 1
        seg = log[i:j]
        i = j
        if t_from is not None:
            seg = [s for s in seg if t_from <= s[0] <= t_to]
        if len(seg) < 4 or seg[-1][0] - seg[0][0] < 1500:
            continue
        state = 'start'  # start -> moving -> stopped
        still_from = None
        stop_t = None
        for k in range(1, len(seg)):
            d = math.hypot(seg[k][4] - seg[k - 1][4], seg[k][5] - seg[k - 1][5])
            if d > 30:
                state, still_from, stop_t = 'start', None, None
                continue
            t = seg[k][0]
            if state == 'start':
                if d > 0.5:
                    state = 'moving'
                elif d <= 0.3:
                    if still_from is None:
                        still_from = seg[k - 1][0]
                    if t - still_from >= 100:
                        state, stop_t = 'stopped', still_from
                continue
            if state == 'moving':
                if d <= 0.3:
                    if still_from is None:
                        still_from = seg[k - 1][0]
                    if t - still_from >= 100:
                        state, stop_t = 'stopped', still_from
                else:
                    still_from = None
                continue
            if state == 'stopped':
                if d > 0.5:
                    out.append((stop_t, t, round(d, 2), seg[0][7]))
                    state, still_from = 'moving', None
    return out


PLACE = [
    ('c1a', 573.2, 524, [[577.5, 547.5], [611.6, 548.3]], 20),
    ('c1b', 573.2, 524, [[577.5, 547.5], [611.6, 548.3]], 20),
    ('c1a', 576.21, 529.94, [[577.5, 532.5], [577.5, 547.5], [611.6, 548.3]], 0),
    ('c1b', 576.21, 529.94, [[577.5, 532.5], [577.5, 547.5], [611.6, 548.3]], 0),
]


async def nextdlg(pg):
    from sclib import NEXT
    for _ in range(8):
        c = await pg.evaluate(NEXT)
        if not c:
            break
        await pg.touchscreen.tap(c[0], c[1])
        await pg.wait_for_timeout(400)


async def run(site, seed, place_only=False):
    from playwright.async_api import async_playwright
    from sclib import boot_ch1, J, drain
    import idle_pose_check as idle
    passes, fails = [], []
    async with async_playwright() as p:
        for room, ax, ay, route, age in PLACE:
            errs = []
            srv, b, ctx, pg = await boot_ch1(p, site, errs)
            try:
                await J(pg, 'root.FFF_NO_SPAWN=1;1')
                await J(pg, "WORLD_API.intGoX('%s', {})" % room)
                await pg.wait_for_timeout(2200)
                await drain(pg, 12)
                await nextdlg(pg)
                await idle.prepare(pg, site)
                await J(pg, LOG)
                await pg.wait_for_timeout(200)
                t0 = await J(pg, """(function(){var r=W.ryo,a=W.aoi;
                  r.x=553.6;r.y=548.3;r.v=0;r.moving=false;r.run=false;r.dir=0;
                  a.x=%f;a.y=%f;a.v=170;a.moving=true;a.dir=0;
                  resetTrail(r.x, r.y - 66, 0);
                  a._idl={rx:r.x, ry:r.y, room:W.inside&&W.inside.id, spot:[611.6,548.3], settled:false, face:null, route:%s, rtAge:%d, stuck:0, dead:0};
                  a._entryFace=null; place(r,0);place(a,0); camera(true);
                  return Math.round(performance.now())})()""" % (ax, ay, json.dumps(route), age))
                await pg.wait_for_timeout(3000)
                log = await J(pg, 'window.__aoiRsLg') or []
            finally:
                await b.close()
                try:
                    srv.shutdown()
                except Exception:
                    pass
            t0 = int(t0)
            log = [e for e in log if e[0] >= t0 - 5]
            label = 'placement repro %s: Ryo stopped at (553.6, 548.3), Aoi at (%s, %s)' % (room, ax, ay)
            rs = restarts(log)
            moved = sum(1 for k in range(1, len(log)) if math.hypot(log[k][4] - log[k - 1][4], log[k][5] - log[k - 1][5]) > 0.5)
            end = log[-1] if log else None
            if len(log) < 30:
                fails.append(label + ': only %d samples' % len(log))
            elif rs:
                fails.append(label + ': Aoi stopped and moved again %d time(s) while Ryo stayed idle; first stop t+%d ms, restart t+%d ms (%.2f px)' % (
                    len(rs), rs[0][0] - t0, rs[0][1] - t0, rs[0][2]))
            else:
                passes.append(label + ': no stop-then-move while Ryo stayed idle; Aoi ends (%s, %s), %d moving samples' % (end[4], end[5], moved))

        rng = random.Random(seed)
        for room in (() if place_only else ('c1a', 'c1b', 'dl_stacks')):
            errs = []
            srv, b, ctx, pg = await boot_ch1(p, site, errs)
            stops = []
            try:
                await idle.enter(pg, room)
                await idle.prepare(pg, site)
                cdp = await ctx.new_cdp_session(pg)
                await J(pg, LOG)
                here = await J(pg, 'W.inside && W.inside.id')
                for n in range(8):
                    dx, dy = rng.choice([(1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, 1), (1, -1), (-1, -1)])
                    sprint = rng.random() < 0.5
                    ms = rng.randint(350, 1100)
                    await idle.touch_move(pg, cdp, dx, dy, ms, sprint=sprint)
                    ts = int(await J(pg, "Math.round(performance.now())"))
                    await pg.wait_for_timeout(3200)
                    stops.append((n + 1, ts, (dx, dy), 'sprint' if sprint else 'walk'))
                log = await J(pg, 'window.__aoiRsLg') or []
                endroom = await J(pg, 'W.inside && W.inside.id')
            finally:
                await b.close()
                try:
                    srv.shutdown()
                except Exception:
                    pass
            if here != room:
                fails.append('random stops %s: room did not load (got %s)' % (room, here))
                continue
            for n, ts, d, gait in stops:
                seg = [e for e in log if ts - 50 <= e[0] <= ts + 3150]
                idle_samples = [e for e in seg if e[3] == 0 and not e[8]]
                label = 'random stop %s #%d (%s %s, seed %d)' % (room, n, gait, d, seed)
                if len(idle_samples) < 60:
                    fails.append(label + ': Ryo did not stay idle after the stop (%d idle samples)' % len(idle_samples))
                    continue
                rs = restarts(seg)
                if rs:
                    fails.append(label + ': Aoi stopped and moved again %d time(s) while Ryo stayed idle; first stop t=%d, restart t=%d (%.2f px) in %s' % (
                        len(rs), rs[0][0], rs[0][1], rs[0][2], rs[0][3]))
                else:
                    passes.append(label + ': Aoi did not stop and move again while Ryo stayed idle')
            if endroom != room:
                print('NOTE: random stops %s ended in %s' % (room, endroom))
    return passes, fails


def main():
    ap = argparse.ArgumentParser(description='Aoi settle restart guardrail')
    ap.add_argument('--site', default=DEFAULT_SITE)
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--place-only', action='store_true', help='run only the placement repro cases')
    args = ap.parse_args()
    passes, fails = asyncio.run(run(os.path.abspath(args.site), args.seed, args.place_only))
    for m in passes:
        print('PASS:', m)
    for m in fails:
        print('FAIL:', m)
    print('AOI_SETTLE_RESTART_CHECK: %d PASS / 0 WARN / %d FAIL' % (len(passes), len(fails)))
    sys.exit(0 if not fails and passes else 1)


if __name__ == '__main__':
    main()
