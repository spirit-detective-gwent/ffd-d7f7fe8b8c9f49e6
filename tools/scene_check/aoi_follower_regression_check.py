#!/usr/bin/env python3
"""RL-20 follower regression check (Aoi core).

Drives the leader with real touch input and, for the second case, taps the real
#wSwap button so Ryo follows Aoi. No positions are set directly.

For each follower it asserts:
  - x reversals while the leader is moving stay low (reroute flip),
  - unnatural facing flip-flops: painted facing A -> B -> A within 1 s while the leader moves,
    where the middle facing does not match the follower's own displacement, plus facing
    changes while the follower is stopped,
  - a stopped follower is painted on its own walk sheet's standing frame,
  - no settle creep: after the follower stops while the leader stays idle, it does not move again,
  - while the leader moves, the follower does not travel against his direction for 3+ frames or 3+ px,
  - no standing-frame slide: the follower does not translate more than 0.5 px while drawn on a
    held standing frame.

Usage: python3 tools/scene_check/aoi_follower_regression_check.py --site <repo root>
"""
import argparse, asyncio, math, os, sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, '..', '..'))

STAND = {'aoi_walk': {5, 11}, 'ryo_walk': {2, 6}}
FV = {'0': (0, 1), '1': (-1, 0), '2': (1, 0), '3': (0, -1)}

MAX_XREV = 12
MAX_UNNATURAL_FACE = 0
MAX_STOPPED_FACE = 0
MAX_STILL_POSE = 0
MAX_SLIDE = 0
MAX_RESTART = 0

LOG = r"""(function(){ if (window.__flwLg) return 1; window.__flwLg = [];
 (function tick(){ var a = W.aoi, r = W.ryo, I = window.__idleInspect;
  if (a && r && I) { var pa = I.inspect(a), pr = I.inspect(r);
   window.__flwLg.push([Math.round(performance.now()), +r.x.toFixed(1), +r.y.toFixed(1), r.moving ? 1 : 0, r.run ? 1 : 0, pr.sheet, pr.frame,
     +a.x.toFixed(2), +a.y.toFixed(2), a.moving ? 1 : 0, a.run ? 1 : 0, pa.sheet, pa.frame, a.dir, a.el.getAttribute('data-dir'),
     W.inside && W.inside.id, (W.dlg || W.cut || W.paused || W.fading) ? 1 : 0,
     a.el.getAttribute('data-who') || '']); }
  requestAnimationFrame(tick); })(); return 1 })()"""


MAX_OPP_FRAMES = 3   # a streak of this many frames moving against the leader fails
MAX_OPP_PX = 3.0     # or this many px of opposite travel in one streak


def opposite(log):
    """RL-20 wrong-way detour: while the leader moves, streaks where the follower's displacement
    points against the leader's smoothed travel (dot < -0.05). Same measure as the detour probe."""
    streaks, cur = [], None
    lvx = lvy = 0.0
    for k in range(1, len(log)):
        e, p = log[k], log[k - 1]
        if e[15] != p[15]:
            cur = None; lvx = lvy = 0.0; continue
        rdx, rdy = e[1] - p[1], e[2] - p[2]
        lvx = lvx * 0.6 + rdx; lvy = lvy * 0.6 + rdy
        adx, ady = e[7] - p[7], e[8] - p[8]
        if math.hypot(adx, ady) > 30 or math.hypot(rdx, rdy) > 30:
            cur = None; continue
        if not e[3]:
            cur = None; continue
        n = math.hypot(lvx, lvy)
        if n < 0.3:
            continue
        along = (adx * lvx + ady * lvy) / n
        rn = math.hypot(rdx, rdy)
        inst_along = (adx * rdx + ady * rdy) / rn if rn >= 0.3 else along
        if along < -0.05 and inst_along < -0.05:
            if cur is None:
                cur = {'t0': e[0], 'frames': 0, 'px': 0.0, 'room': e[15]}
                streaks.append(cur)
            cur['frames'] += 1; cur['px'] += -along
        elif along > 0.05 or math.hypot(adx, ady) < 0.05:
            cur = None
    big = [s for s in streaks if s['frames'] >= MAX_OPP_FRAMES or s['px'] >= MAX_OPP_PX]
    return streaks, big


STAND_RESET_MS = 100  # follower still this long = standing; a direction held from before the stand is not carried over


def xrev(log):
    """x reversals while the leader moves. If the follower stood still (>= STAND_RESET_MS) between two
    opposite x moves, the old direction is forgotten, so starting off the other way after a stand is not a reversal.
    A one- or two-frame pause inside a back-and-forth jitter does not reset it, so real reversals still count."""
    out, prev = [], 0
    still_since = None
    for k in range(1, len(log)):
        e, p = log[k], log[k - 1]
        if e[15] != p[15]:
            prev = 0; still_since = None
            continue
        dx = e[7] - p[7]
        moved = math.hypot(dx, e[8] - p[8]) >= 0.15
        if not moved:
            if still_since is None:
                still_since = p[0]
            if e[0] - still_since >= STAND_RESET_MS:
                prev = 0
        else:
            still_since = None
        if e[3] and abs(dx) > 0.3:
            sg = 1 if dx > 0 else -1
            if prev and sg != prev:
                out.append(e[0])
            prev = sg
        elif not e[3]:
            prev = 0
    return out


MAX_OVERLAP_FRAMES = 6  # body boxes overlapping this many consecutive samples (~100 ms) fails


def overlap(log):
    """Leader and follower body boxes overlapping at the same depth (feet at y, zIndex = 100 + y): |dx| < 34 and |dy| < 22.
    Returns (longest streak in samples, number of streaks longer than MAX_OVERLAP_FRAMES, details)."""
    runs, cur = [], None
    for e in log:
        ov = abs(e[7] - e[1]) < 34 and abs(e[8] - e[2]) < 22 and not e[16]
        if ov:
            if cur is None:
                cur = {'t0': e[0], 't1': e[0], 'n': 0, 'room': e[15]}
                runs.append(cur)
            cur['t1'] = e[0]; cur['n'] += 1
        else:
            cur = None
    bad = [c for c in runs if c['n'] > MAX_OVERLAP_FRAMES]
    return max([c['n'] for c in runs] or [0]), bad


def facing(log):
    ch, stopped = [], 0
    for k in range(1, len(log)):
        e, p = log[k], log[k - 1]
        if e[15] != p[15] or e[16] or p[16]:
            continue
        if str(e[14]) != str(p[14]):
            ch.append(k)
            if math.hypot(e[7] - p[7], e[8] - p[8]) < 0.15:
                stopped += 1
    raw = bad = 0
    details = []
    for i in range(1, len(ch)):
        k0, k1 = ch[i - 1], ch[i]
        a0, b0 = str(log[k0 - 1][14]), str(log[k0][14])
        a1, b1 = str(log[k1 - 1][14]), str(log[k1][14])
        if b1 == a0 and a1 == b0 and log[k1][0] - log[k0][0] <= 1000 and (log[k0][3] or log[k1][3]):
            dx = log[k1][7] - log[k0][7]
            dy = log[k1][8] - log[k0][8]
            fx, fy = FV.get(b0, (0, 0))
            m = math.hypot(dx, dy)
            align = (fx * dx + fy * dy) / m if m > 0.5 else 0.0
            raw += 1
            if align < 0.35:
                bad += 1
                details.append((log[k0][0], a0, b0, log[k1][0], round(align, 2), log[k1][15]))
    return raw, bad, stopped, details


def still_pose(log):
    bad, run = [], 0
    for k in range(1, len(log)):
        e, p = log[k], log[k - 1]
        if e[15] != p[15] or e[16]:
            run = 0
            continue
        d = math.hypot(e[7] - p[7], e[8] - p[8])
        if d > 0.05 or d > 30:
            run = 0
            continue
        run += 1
        if run < 3:
            continue
        sh, fr = e[11], e[12]
        if sh and str(sh).endswith(('_jog', '_run')):
            bad.append((e[0], sh, fr, e[15]))
        elif sh in STAND and fr not in STAND[sh]:
            bad.append((e[0], sh, fr, e[15]))
    return bad


def slide(log):
    bad = []
    for k in range(2, len(log)):
        e, p, q = log[k], log[k - 1], log[k - 2]
        if e[15] != p[15] or p[15] != q[15] or e[16]:
            continue
        sh, fr = e[11], e[12]
        st = STAND.get(sh)
        if not st or fr not in st:
            continue
        psh, pfr = p[11], p[12]
        held = psh == sh and pfr == fr
        from_jog = bool(psh) and str(psh).endswith(('_jog', '_run'))
        stood_before = math.hypot(p[7] - q[7], p[8] - q[8]) <= 0.3
        if not (from_jog or (held and stood_before)):
            continue
        d = math.hypot(e[7] - p[7], e[8] - p[8])
        if 0.5 < d < 40:
            bad.append((e[0], sh, fr, round(d, 2), e[15]))
    return bad


def restarts(log):
    out = []
    i, n = 0, len(log)
    while i < n:
        e = log[i]
        if e[3] != 0 or e[16]:
            i += 1
            continue
        j = i
        while j < n and log[j][3] == 0 and not log[j][16] and log[j][15] == e[15] and abs(log[j][1] - e[1]) < 1 and abs(log[j][2] - e[2]) < 1:
            j += 1
        seg = log[i:j]
        i = j
        if len(seg) < 4 or seg[-1][0] - seg[0][0] < 1500:
            continue
        state, still_from, stop_t = 'start', None, None
        for k in range(1, len(seg)):
            d = math.hypot(seg[k][7] - seg[k - 1][7], seg[k][8] - seg[k - 1][8])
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
            if state == 'stopped' and d > 0.5:
                out.append((stop_t, t, round(d, 2), seg[0][15]))
                state, still_from = 'moving', None
    return out


async def tap_swap(pg):
    box = await pg.locator('#wSwap').bounding_box()
    if not box:
        raise RuntimeError('#wSwap not visible')
    await pg.touchscreen.tap(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
    await pg.wait_for_timeout(1200)


async def drive(site, swap):
    from playwright.async_api import async_playwright
    from sclib import boot_ch1, J
    import idle_pose_check as idle
    import aoi_idle_stability_check as stab
    errs = []
    async with async_playwright() as p:
        srv, b, ctx, pg = await boot_ch1(p, site, errs)
        try:
            cdp = await ctx.new_cdp_session(pg)
            await idle.enter(pg, 'c1a')
            await J(pg, "(function(){(window.__idleFixtures||[]).forEach(function(f){var i=W.foes.indexOf(f);if(i>=0)W.foes.splice(i,1);f.s.el.remove();});window.__idleFixtures=[];return 1;})()")
            await idle.prepare(pg, site)
            await J(pg, "(function(){" + idle.COMMON + "return 1})()")
            if swap:
                await tap_swap(pg)
            who = await J(pg, "[SAVE.act, W.ryo.el.dataset.who, W.aoi.el.dataset.who]")
            await J(pg, LOG)
            await pg.wait_for_timeout(1500)

            async def leg(dx, dy, ms, sprint):
                await idle.touch_move(pg, cdp, dx, dy, ms, sprint)
                await pg.wait_for_timeout(3000)

            await leg(-1, 0, 900, False)
            await leg(1, 0, 650, True)
            await leg(0, -1, 700, False)
            await leg(0, 1, 600, True)
            await leg(1, 0, 800, False)
            entries = []
            await stab.door_tour(pg, cdp, entries)
            await pg.wait_for_timeout(2500)
            await leg(1, 0, 800, False)
            await leg(-1, 0, 600, True)
            await leg(0, -1, 700, False)
            for dx, dy, ms, sprint in ((1, 0, 700, False), (-1, 0, 500, True), (0, 1, 650, False), (1, 1, 800, True)):
                await leg(dx, dy, ms, sprint)
            # desk-aisle stops through real touch, the place settle creep showed up
            await idle.enter(pg, 'c1a')
            await pg.wait_for_timeout(1800)
            if swap:
                act = await J(pg, 'SAVE.act')
                if act != 'aoi':
                    await tap_swap(pg)
            for dx, dy, ms in ((0, -1, 700), (1, 0, 500), (0, -1, 500), (-1, 0, 600), (0, -1, 400), (1, 0, 700), (0, 1, 500), (-1, 0, 400), (0, 1, 600), (1, 0, 300), (0, 1, 700), (-1, 0, 500)):
                await leg(dx, dy, ms, False)
            await idle.enter(pg, 'c1b')
            await pg.wait_for_timeout(1800)
            if swap:
                act = await J(pg, 'SAVE.act')
                if act != 'aoi':
                    await tap_swap(pg)
            for dx, dy, ms in ((0, -1, 700), (1, 0, 500), (0, -1, 500), (-1, 0, 600), (0, 1, 500), (-1, 0, 400), (0, 1, 600), (1, 0, 700)):
                await leg(dx, dy, ms, True)
            await pg.wait_for_timeout(1500)
            log = await J(pg, 'window.__flwLg') or []
        finally:
            await b.close()
            try:
                srv.shutdown()
            except Exception:
                pass
    return who, log, errs


def judge(label, who, log, expect_follower):
    passes, fails = [], []
    follower = who[2] if who else None
    if follower != expect_follower:
        fails.append('%s: follower is %s, expected %s (slots %s)' % (label, follower, expect_follower, who))
        return passes, fails
    if len(log) < 200:
        fails.append('%s: only %d samples' % (label, len(log)))
        return passes, fails
    xr = xrev(log)
    opp, opp_big = opposite(log)
    ov_max, ov_bad = overlap(log)
    raw, bad, stopped, det = facing(log)
    pose = still_pose(log)
    sl = slide(log)
    rs = restarts(log)
    nums = 'xrev %d, facing flip-flops raw %d / unnatural %d, facing changes while stopped %d, stopped non-standing %d, standing slide %d, settle restarts %d, opposite streaks %d / significant %d (max %d frames, %.1f px), overlap longest %d samples / streaks over %d: %d' % (
        len(xr), raw, bad, stopped, len(pose), len(sl), len(rs), len(opp), len(opp_big), max([o['frames'] for o in opp] or [0]), max([o['px'] for o in opp] or [0]), ov_max, MAX_OVERLAP_FRAMES, len(ov_bad))
    checks = [
        (len(xr) <= MAX_XREV, 'reversals', '%d x reversals while the leader moves (limit %d)' % (len(xr), MAX_XREV)),
        (bad <= MAX_UNNATURAL_FACE, 'facing', '%d unnatural facing flip-flops (limit %d); raw A-B-A %d' % (bad, MAX_UNNATURAL_FACE, raw)),
        (stopped <= MAX_STOPPED_FACE, 'stopped facing', '%d facing changes while the follower was stopped (limit %d)' % (stopped, MAX_STOPPED_FACE)),
        (len(pose) <= MAX_STILL_POSE, 'standing pose', '%d stopped frames not on a standing frame (limit %d)%s' % (len(pose), MAX_STILL_POSE, ('; first %s' % (pose[0],)) if pose else '')),
        (len(sl) <= MAX_SLIDE, 'slide', '%d standing-frame slides (limit %d)%s' % (len(sl), MAX_SLIDE, ('; first %s' % (sl[0],)) if sl else '')),
        (len(rs) <= MAX_RESTART, 'settle creep', '%d settle restarts (limit %d)%s' % (len(rs), MAX_RESTART, ('; first %s' % (rs[0],)) if rs else '')),
        (len(opp_big) == 0, 'opposite direction', '%d streaks moving against the leader for >= %d frames or >= %.1f px (limit 0)%s' % (len(opp_big), MAX_OPP_FRAMES, MAX_OPP_PX, ('; first %s' % ([(o['t0'], o['room'], o['frames'], round(o['px'], 1)) for o in opp_big[:4]],)) if opp_big else '')),
        (len(ov_bad) == 0, 'overlap', '%d stretches where the leader and follower boxes overlap for more than %d samples (longest %d)%s' % (len(ov_bad), MAX_OVERLAP_FRAMES, ov_max, ('; first %s' % ([(c['t0'], c['room'], c['n']) for c in ov_bad[:4]],)) if ov_bad else '')),
    ]
    for ok, name, msg in checks:
        line = '%s %s: %s' % (label, name, msg)
        (passes if ok else fails).append(line)
    print('NUMBERS %s: %s' % (label, nums))
    if det:
        print('UNNATURAL %s: %s' % (label, det[:8]))
    return passes, fails


async def run(site):
    passes, fails = [], []
    for swap, label, expect in ((False, 'Aoi following Ryo', 'aoi'), (True, 'Ryo following Aoi', 'ryo')):
        who, log, errs = await drive(site, swap)
        if errs:
            fails.append('%s: page errors %s' % (label, errs[:2]))
        p, f = judge(label, who, log, expect)
        passes.extend(p)
        fails.extend(f)
    return passes, fails


def main():
    ap = argparse.ArgumentParser(description='RL-20 follower regression check')
    ap.add_argument('--site', default=DEFAULT_SITE)
    args = ap.parse_args()
    passes, fails = asyncio.run(run(os.path.abspath(args.site)))
    for m in passes:
        print('PASS:', m)
    for m in fails:
        print('FAIL:', m)
    print('AOI_FOLLOWER_REGRESSION_CHECK: %d PASS / 0 WARN / %d FAIL' % (len(passes), len(fails)))
    sys.exit(0 if not fails and passes else 1)


if __name__ == '__main__':
    main()
