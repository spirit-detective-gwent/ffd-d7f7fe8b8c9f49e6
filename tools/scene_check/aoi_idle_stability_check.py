#!/usr/bin/env python3
"""GGD-566 permanent guardrail: Aoi idle stability (Erik, Dec 28-29, 2026).

Drives the real player input path (touch-drag floating stick, 390x844 portrait, 1x clock) in classroom-style
rooms with desk aisles (c1a, c1b) and the library carrels (dl_carrels), stopping Ryo at many positions,
including the room spawn and stops straight above / below him after walking up or down.

For every idle window where Ryo stands still for >= 3 s it fails if, once Aoi has settled (or after 1.5 s):
  - Aoi's facing (a.dir or the painted data-dir) changes at all,
  - Aoi's sprite box overlaps Ryo's (aoiBoxOverlap: |dx| < 36 and |dy| < 90),
  - Aoi moves more than 0.3 px in a frame,
  - Aoi stands on a blocked tile.
Also fails if Aoi never settles within 2.5 s of Ryo stopping.

Usage: python3 tools/scene_check/aoi_idle_stability_check.py --site <repo root>
"""
import argparse, asyncio, json, math, os, sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, '..', '..'))

LOG = r"""(function(){ if (window.__aoiIdleLg) return 1; window.__aoiIdleLg = [];
 (function tick(){ var a = W.aoi, r = W.ryo; if (a && r) window.__aoiIdleLg.push([Math.round(performance.now()), +r.x.toFixed(1), +r.y.toFixed(1), r.moving ? 1 : 0,
   +a.x.toFixed(2), +a.y.toFixed(2), a.dir, a.el ? a.el.getAttribute('data-dir') : null, W.stk && W.stk.on ? 1 : 0, W.inside && W.inside.id, okAt(a.x, a.y) ? 1 : 0,
   (Math.abs(a.x - r.x) < 36 && Math.abs(a.y - r.y) < 90) ? 1 : 0, (W.dlg || W.cut || W.paused || W.fading) ? 1 : 0]);
  requestAnimationFrame(tick); })(); return 1 })()"""

SEQS = {
    'c1a': [[0, -1, 700], [1, 0, 500], [0, -1, 500], [-1, 0, 600], [0, -1, 400], [1, 0, 700], [0, 1, 500], [-1, 0, 400], [0, 1, 600], [1, 0, 300], [0, 1, 700], [-1, 0, 500]],
    'c1b': [[0, -1, 700], [1, 0, 500], [0, -1, 500], [-1, 0, 600], [0, -1, 400], [1, 0, 700], [0, 1, 500], [-1, 0, 400], [0, 1, 600], [1, 0, 300], [0, 1, 700], [-1, 0, 500]],
    'dl_carrels': [[0, -1, 500], [1, 0, 400], [-1, 0, 500], [0, 1, 400], [1, 0, 500], [0, -1, 300], [-1, 0, 400], [0, -1, 500], [1, 0, 300], [0, 1, 500]],
}


def windows(log):
    out, i = [], 0
    while i < len(log):
        if log[i][3] == 0 and log[i][8] == 0:
            j = i
            while j < len(log) and log[j][3] == 0 and log[j][8] == 0 and abs(log[j][1] - log[i][1]) < 1 and abs(log[j][2] - log[i][2]) < 1:
                j += 1
            seg = log[i:j]
            if seg[-1][0] - seg[0][0] >= 3000 and not any(s[12] for s in seg):
                out.append(seg)
            i = j
        else:
            i += 1
    return out


def score(seg):
    t0 = seg[0][0]
    k = None
    for n in range(10, len(seg)):
        if all(math.hypot(seg[m][4] - seg[m - 1][4], seg[m][5] - seg[m - 1][5]) < 0.3 for m in range(n - 9, n + 1)):
            k = n
            break
    settle_ms = (seg[k][0] - t0) if k is not None else None
    late = [s for s in seg if s[0] - t0 >= 1500]
    if k is not None and settle_ms < 1500:
        late = seg[k:]
    dirs = [s[6] for s in late]
    painted = [s[7] for s in late]
    ch = sum(1 for n in range(1, len(dirs)) if dirs[n] != dirs[n - 1]) + sum(1 for n in range(1, len(painted)) if painted[n] != painted[n - 1])
    ov = sum(s[11] for s in late)
    mv = sum(1 for n in range(1, len(late)) if math.hypot(late[n][4] - late[n - 1][4], late[n][5] - late[n - 1][5]) > 0.3)
    solid = sum(1 for s in late if not s[10])
    reasons = []
    if settle_ms is None or settle_ms > 2500:
        reasons.append('never settled' if settle_ms is None else 'settled late (%d ms)' % settle_ms)
    if ch:
        reasons.append('%d facing changes' % ch)
    if ov:
        reasons.append('%d overlap frames' % ov)
    if mv:
        reasons.append('%d frames moving after settle' % mv)
    if solid:
        reasons.append('%d frames on a blocked tile' % solid)
    return reasons, ch, ov, mv, settle_ms


async def run(site):
    from sclib import boot_ch1, J, drain, NEXT
    from playwright.async_api import async_playwright

    async def nextdlg(pg):
        for _ in range(8):
            c = await pg.evaluate(NEXT)
            if not c:
                break
            await pg.touchscreen.tap(c[0], c[1])
            await pg.wait_for_timeout(400)

    async def drag(pg, cdp, dx, dy, ms):
        x0, y0 = 195, 560
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x0, 'y': y0, 'id': 1}]})
        for i in range(1, 7):
            await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x0 + dx * 60 * i / 6, 'y': y0 + dy * 60 * i / 6, 'id': 1}]})
            await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(ms)
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

    passes, fails = [], []
    async with async_playwright() as p:
        for room, moves in SEQS.items():
            errs = []
            srv, b, ctx, pg = await boot_ch1(p, site, errs)
            try:
                cdp = await ctx.new_cdp_session(pg)
                await J(pg, 'root.FFF_NO_SPAWN=1;1')
                await J(pg, "WORLD_API.intGoX('%s', {})" % room)
                await pg.wait_for_timeout(2200)
                await drain(pg, 12)
                await nextdlg(pg)
                await J(pg, LOG)
                await pg.wait_for_timeout(3200)  # spawn idle
                for dx, dy, ms in moves:
                    await drag(pg, cdp, dx, dy, ms)
                    await pg.wait_for_timeout(3200)
                    await nextdlg(pg)
                log = await J(pg, 'window.__aoiIdleLg') or []
            finally:
                await b.close()
                try:
                    srv.shutdown()
                except Exception:
                    pass
            wins = windows(log)
            if len(wins) < 4:
                fails.append('%s: only %d idle windows of >= 3 s sampled (input path did not run)' % (room, len(wins)))
            for seg in wins:
                reasons, ch, ov, mv, st = score(seg)
                desc = '%s idle %d ms, Ryo stopped at (%s, %s) in %s, Aoi ends (%s, %s)' % (
                    room, seg[-1][0] - seg[0][0], seg[0][1], seg[0][2], seg[0][9], seg[-1][4], seg[-1][5])
                if reasons:
                    fails.append(desc + ': ' + ', '.join(reasons))
                else:
                    passes.append(desc + ': settled in %s ms, 0 facing changes, 0 overlap, 0 movement' % st)
            if errs:
                print('NOTE: %s page errors: %s' % (room, errs[:3]))
    return passes, fails


def main():
    ap = argparse.ArgumentParser(description='Aoi idle stability guardrail')
    ap.add_argument('--site', default=DEFAULT_SITE)
    args = ap.parse_args()
    passes, fails = asyncio.run(run(os.path.abspath(args.site)))
    for m in passes:
        print('PASS:', m)
    for m in fails:
        print('FAIL:', m)
    print('AOI_IDLE_STABILITY_CHECK: %d PASS / 0 WARN / %d FAIL' % (len(passes), len(fails)))
    sys.exit(0 if not fails and passes else 1)


if __name__ == '__main__':
    main()
