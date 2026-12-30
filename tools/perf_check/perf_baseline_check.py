#!/usr/bin/env python3
"""Chapter 1 v6.7.52 FPS / smoothness baseline & regression check.

Measures 3 scenes at phone viewport (390x844, deviceScaleFactor=3):
  1. ch1_overworld: walking in the outdoor Chapter 1 overworld (~20 s)
  2. library:       walking through the Library Reading Hall (dl_hall, ~20 s)
  3. nurses_office: Nurse's Office Ota carry-in & staging scene (~16 s)

Usage:
  # Check current site against stored v6.7.52 baseline (default 1 run/scene):
  python3 tools/perf_check/perf_baseline_check.py --site <repo_root>

  # Capture a 3-run median baseline:
  python3 tools/perf_check/perf_baseline_check.py --site <repo_root> --mode baseline --runs 3 --out tools/perf_check/v6752_baseline.json
"""
import argparse
import asyncio
import json
import math
import os
import statistics
import sys
import time

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(REPO_ROOT, 'tools', 'scene_check'))

BASELINE_PATH = os.path.join(HERE, 'v6752_baseline.json')

# Tolerant regression thresholds for headless SwiftShader Chromium (relative to v6.7.52 median).
# Headless software rendering has modest run-to-run jitter; these catch real regressions without flaking.
MAX_AVG_FRAME_MS_RATIO = 1.25   # fail if avg frame time is > 25% worse than baseline
MAX_P95_FRAME_MS_RATIO = 1.40   # fail if p95 frame time is > 40% worse than baseline (min floor +12ms)
MAX_LONG33_RATIO = 2.5          # fail if >33ms frame count is > 2.5x baseline (with min floor)
MIN_LONG33_FLOOR = 15           # allow up to 15 long frames even if baseline was near 0

PERF_HOOK_JS = r"""
(function() {
  if (window.__perfProbe) return 1;
  var origRaf = window.requestAnimationFrame.bind(window);
  var P = window.__perfProbe = {
    active: false,
    t0: 0,
    lastTs: 0,
    dts: [],
    jsWork: [],
    rafId: 0,
    dist: 0,
    lastX: null,
    lastY: null,
    perfEvs: []
  };
  // Lightweight per-callback JS work timer (measures JS CPU time inside rAF callbacks)
  var frameWork = 0;
  var frameTag = -1;
  window.requestAnimationFrame = function(cb) {
    return origRaf(function(ts) {
      if (!P.active) return cb(ts);
      if (ts !== frameTag) {
        if (frameTag >= 0) P.jsWork.push(frameWork);
        frameTag = ts;
        frameWork = 0;
      }
      var s0 = performance.now();
      try {
        return cb(ts);
      } finally {
        frameWork += (performance.now() - s0);
      }
    });
  };
  P.start = function() {
    P.active = true;
    P.t0 = performance.now();
    P.lastTs = 0;
    P.dts = [];
    P.jsWork = [];
    P.dist = 0;
    P.lastX = (typeof W !== 'undefined' && W.ryo) ? W.ryo.x : null;
    P.lastY = (typeof W !== 'undefined' && W.ryo) ? W.ryo.y : null;
    frameWork = 0;
    frameTag = -1;
    function tick(ts) {
      if (!P.active) return;
      if (P.lastTs > 0) {
        var dt = ts - P.lastTs;
        if (dt > 0 && dt < 2000) P.dts.push(dt);
      }
      P.lastTs = ts;
      if (typeof W !== 'undefined' && W.ryo) {
        if (P.lastX !== null) {
          var d = Math.hypot(W.ryo.x - P.lastX, W.ryo.y - P.lastY);
          if (d < 80) P.dist += d;
        }
        P.lastX = W.ryo.x;
        P.lastY = W.ryo.y;
      }
      P.rafId = origRaf(tick);
    }
    P.rafId = origRaf(tick);
    return 1;
  };
  P.stop = function() {
    P.active = false;
    var elapsed = performance.now() - P.t0;
    var dts = P.dts.slice();
    var js = P.jsWork.slice();
    var smogEl = document.getElementById('smogCv');
    var smogVis = !!(smogEl && getComputedStyle(smogEl).display !== 'none');
    var insideId = (typeof W !== 'undefined' && W.inside) ? W.inside.id : null;
    var gEl = document.getElementById('game');
    var inBattle = !!(gEl && gEl.classList.contains('on'));
    return {
      elapsedMs: elapsed,
      dts: dts,
      jsWork: js,
      distPx: P.dist,
      insideId: insideId,
      smogVisible: smogVis,
      inBattle: inBattle,
      ver: (document.getElementById('ver') && document.getElementById('ver').textContent) || '',
      build: window.FFF_BUILD || ''
    };
  };
  return 1;
})();
"""


def percentile(sorted_vals, pct):
    if not sorted_vals:
        return 0.0
    k = (len(sorted_vals) - 1) * (pct / 100.0)
    f = math.floor(k)
    c = math.ceil(k)
    if f == c:
        return sorted_vals[int(k)]
    return sorted_vals[f] * (c - k) + sorted_vals[c] * (k - f)


def summarize_raw(raw):
    dts = raw.get('dts') or []
    js = raw.get('jsWork') or []
    elapsed = raw.get('elapsedMs') or 1.0
    if not dts:
        return {
            'frames': 0, 'elapsedMs': round(elapsed, 1),
            'avgFps': 0.0, 'avgFrameMs': 0.0, 'p50Ms': 0.0, 'p95Ms': 0.0, 'p99Ms': 0.0, 'maxFrameMs': 0.0,
            'longFrames33': 0, 'longFrames50': 0, 'longFrame33Pct': 0.0,
            'avgJsMs': 0.0, 'worstJsMs': 0.0,
            'distPx': round(raw.get('distPx', 0.0), 1),
            'insideId': raw.get('insideId'),
            'smogVisible': raw.get('smogVisible'),
        'inBattle': bool(raw.get('inBattle')),
            'ver': raw.get('ver', ''),
            'build': raw.get('build', ''),
        }
    sd = sorted(dts)
    n = len(sd)
    avg_ms = sum(sd) / n
    avg_fps = n / max(0.001, elapsed / 1000.0)
    long33 = sum(1 for x in sd if x > 33.33)
    long50 = sum(1 for x in sd if x > 50.0)
    avg_js = (sum(js) / len(js)) if js else 0.0
    worst_js = max(js) if js else 0.0
    return {
        'frames': n,
        'elapsedMs': round(elapsed, 1),
        'avgFps': round(avg_fps, 2),
        'avgFrameMs': round(avg_ms, 2),
        'p50Ms': round(percentile(sd, 50), 2),
        'p95Ms': round(percentile(sd, 95), 2),
        'p99Ms': round(percentile(sd, 99), 2),
        'maxFrameMs': round(sd[-1], 2),
        'longFrames33': long33,
        'longFrames50': long50,
        'longFrame33Pct': round(100.0 * long33 / n, 2),
        'avgJsMs': round(avg_js, 2),
        'worstJsMs': round(worst_js, 2),
        'distPx': round(raw.get('distPx', 0.0), 1),
        'insideId': raw.get('insideId'),
        'smogVisible': raw.get('smogVisible'),
        'ver': raw.get('ver', ''),
        'build': raw.get('build', ''),
    }


def median_metrics(runs):
    keys = ['frames', 'elapsedMs', 'avgFps', 'avgFrameMs', 'p50Ms', 'p95Ms', 'p99Ms',
            'maxFrameMs', 'longFrames33', 'longFrames50', 'longFrame33Pct',
            'avgJsMs', 'worstJsMs', 'distPx']
    out = {}
    for k in keys:
        vals = [r[k] for r in runs]
        m = statistics.median(vals)
        out[k] = int(round(m)) if k in ('frames', 'longFrames33', 'longFrames50') else round(float(m), 2)
    out['insideId'] = runs[0].get('insideId')
    out['smogVisible'] = runs[0].get('smogVisible')
    out['inBattle'] = any(r.get('inBattle') for r in runs)
    out['ver'] = runs[0].get('ver', '')
    out['build'] = runs[0].get('build', '')
    out['runs'] = len(runs)
    return out


async def run_overworld(pg, J, duration_s):
    # Ensure outdoors in Ch1 courtyard with weather/smog active; keep safe=999 so battles don't interrupt walking
    await J(pg, """(function(){
      if (W.inside) intExit(true);
      SAVE.chapter = 1; SAVE.ch1 = 0; SAVE.sc = SAVE.sc || {}; SAVE.sc.ch1SmogOut = 1;
      W.safe = 999; W.cool = 999; W.dlg = false; W.cut = false; W.busy = false; W.path = [];
      W.ryo.x = 1660; W.ryo.y = 2360; W.aoi.x = 1660; W.aoi.y = 2410;
      resetTrail(1660, 2360, 3); camera(true);
      return 1;
    })()""")
    await pg.wait_for_timeout(800)
    await J(pg, "window.__perfProbe.start()")
    waypoints = [
        (1960, 2360),
        (1960, 2160),
        (1600, 2160),
        (1600, 2360),
        (1900, 2260),
        (1660, 2260),
    ]
    t_end = time.monotonic() + duration_s
    idx = 0
    while time.monotonic() < t_end:
        wx, wy = waypoints[idx % len(waypoints)]
        idx += 1
        await J(pg, f"(function(){{ W.safe = 999; W.cool = 999; walkTo({wx}, {wy}, true, false); return 1; }})()")
        step_end = min(t_end, time.monotonic() + 3.2)
        while time.monotonic() < step_end:
            await pg.wait_for_timeout(400)
    raw = await J(pg, "window.__perfProbe.stop()")
    return summarize_raw(raw)


async def run_library(pg, J, duration_s):
    # Enter Library Reading Hall (dl_hall)
    await J(pg, """(function(){
      W.safe = 999; W.cool = 999; W.dlg = false; W.cut = false; W.busy = false; W.path = [];
      SAVE.sc = SAVE.sc || {}; SAVE.sc.libIn = 1; SAVE.sc.dlHall = 1;
      intGo('dl_hall');
      W.safe = 999; W.cool = 999; W.dlg = false; W.cut = false; W.busy = false;
      var d = document.getElementById('wdlg'); if (d) { d.className = ''; d.innerHTML = ''; }
      return 1;
    })()""")
    await pg.wait_for_timeout(900)
    await J(pg, """(function(){
      W.scGen = (W.scGen | 0) + 1; W.safe = 999; W.cool = 999;
      W.dlg = false; W.cut = false; W.busy = false; W.scr = 0; W.path = [];
      var d = document.getElementById('wdlg'); if (d) { d.className = ''; d.innerHTML = ''; }
      return 1;
    })()""")
    # Grab room bounds and walkable points around the Reading Hall
    pts = await J(pg, """(function(){
      var D = INT.dl_hall;
      var candidates = [
        [D.in[0], D.in[1]],
        [D.in[0], Math.max(180, D.in[1] - 260)],
        [Math.max(140, D.in[0] - 220), Math.max(200, D.in[1] - 220)],
        [Math.min(D.w - 140, D.in[0] + 180), Math.max(200, D.in[1] - 220)],
        [D.in[0], Math.max(180, D.in[1] - 120)],
        [D.in[0], D.in[1] - 20]
      ];
      return candidates.filter(function(p){ return typeof walkableAt !== 'function' || walkableAt(p[0], p[1]); });
    })()""")
    if not pts or len(pts) < 2:
        pts = [[450, 560], [450, 320], [320, 320], [560, 320]]
    await J(pg, "window.__perfProbe.start()")
    t_end = time.monotonic() + duration_s
    idx = 0
    while time.monotonic() < t_end:
        wx, wy = pts[idx % len(pts)]
        idx += 1
        await J(pg, f"(function(){{ W.safe = 999; W.cool = 999; W.dlg = false; walkTo({wx}, {wy}, true, false); return 1; }})()")
        step_end = min(t_end, time.monotonic() + 3.0)
        while time.monotonic() < step_end:
            await pg.wait_for_timeout(400)
    raw = await J(pg, "window.__perfProbe.stop()")
    return summarize_raw(raw)


async def run_nurses_office(pg, J, duration_s):
    # Enter Nurse's Office and trigger the real Ota carry-in & Nurse's Office scene (with Nurse Shiraishi + bullies)
    await J(pg, """(function(){
      W.safe = 999; W.cool = 999; W.dlg = false; W.cut = false; W.busy = false; W.path = [];
      W.scGen = (W.scGen | 0) + 1;
      SAVE.sc = SAVE.sc || {}; delete SAVE.sc.nurse; delete SAVE.sc.otaIn; delete SAVE.sc.otaBed;
      intGo('room');
      try { if (typeof roomNurse === 'function') roomNurse(); } catch(e){}
      try { if (typeof roomBullies === 'function') roomBullies(); } catch(e){}
      return 1;
    })()""")
    await pg.wait_for_timeout(700)
    await J(pg, "window.__perfProbe.start()")
    # Trigger opnOfficeIn (carry Ota in, seat him, walk to bullies & start Nurse's Office scene)
    await J(pg, "(function(){ try { if (typeof opnOfficeIn === 'function') opnOfficeIn(); } catch(e){} return 1; })()")
    t_end = time.monotonic() + duration_s
    while time.monotonic() < t_end:
        # Advance dialogue gently if #wdlg.on appears so the scene keeps animating smoothly
        await pg.evaluate("""() => {
          var d = document.querySelector('#wdlg.on');
          if (d) {
            var b = [...d.querySelectorAll('button')].find(e => e.offsetParent !== null);
            if (b) b.click();
          }
        }""")
        await pg.wait_for_timeout(900)
    raw = await J(pg, "window.__perfProbe.stop()")
    return summarize_raw(raw)


async def measure_site(site, runs=1, dpr=3, walk_s=20, nurse_s=16, scene_timeout=90):
    from playwright.async_api import async_playwright
    from sclib import boot_ch1, J

    all_runs = {'ch1_overworld': [], 'library': [], 'nurses_office': []}
    errors = []

    scene_runners = [
        ('ch1_overworld', run_overworld, walk_s),
        ('library', run_library, walk_s),
        ('nurses_office', run_nurses_office, nurse_s),
    ]
    for r_idx in range(runs):
        for sc_name, sc_fn, sc_dur in scene_runners:
            errs = []
            async with async_playwright() as p:
                srv, b, ctx, pg = await boot_ch1(p, site, errs, dpr=dpr)
                try:
                    await J(pg, PERF_HOOK_JS)
                    m = await asyncio.wait_for(sc_fn(pg, J, sc_dur), timeout=scene_timeout)
                    all_runs[sc_name].append(m)
                    print(f"  [run {r_idx+1}/{runs}] {sc_name:14s} fps={m['avgFps']} avg={m['avgFrameMs']}ms p95={m['p95Ms']}ms p99={m['p99Ms']}ms >33ms={m['longFrames33']} js={m['avgJsMs']}ms dist={m['distPx']}px smog={m['smogVisible']}", flush=True)
                finally:
                    await b.close()
                    srv.shutdown()
                    srv.server_close()
            errors.extend(errs)

    medians = {sc: median_metrics(all_runs[sc]) for sc in ('ch1_overworld', 'library', 'nurses_office')}
    return {
        'viewport': {'width': 390, 'height': 844, 'dpr': dpr},
        'walk_s': walk_s,
        'nurse_s': nurse_s,
        'runs_per_scene': runs,
        'medians': medians,
        'raw_runs': all_runs,
        'errors': errors,
    }


def compare_to_baseline(result, baseline):
    fails = []
    passes = []
    for sc in ('ch1_overworld', 'library', 'nurses_office'):
        cur = result['medians'][sc]
        base = baseline['medians'][sc]

        if cur.get('inBattle'):
            fails.append(f"{sc}: unexpected battle overlay (#game.on) interrupted scene")
            continue
        if cur['frames'] < 100:
            fails.append(f"{sc}: too few frames ({cur['frames']} < 100)")
            continue
        if sc in ('ch1_overworld', 'library') and cur['distPx'] < 150:
            fails.append(f"{sc}: Ryo barely walked ({cur['distPx']}px < 150px)")
            continue
        if sc == 'ch1_overworld' and cur.get('insideId') is not None:
            fails.append(f"{sc}: expected outdoors (insideId=None), got {cur.get('insideId')}")
            continue
        if sc == 'ch1_overworld' and not cur.get('smogVisible'):
            fails.append(f"{sc}: expected outdoor smog active, got smogVisible=False")
            continue
        if sc in ('library', 'nurses_office') and cur['smogVisible']:
            fails.append(f"{sc}: outdoor smog canvas rendered indoors!")
            continue

        avg_limit = round(base['avgFrameMs'] * MAX_AVG_FRAME_MS_RATIO, 2)
        p95_limit = round(max(base['p95Ms'] * MAX_P95_FRAME_MS_RATIO, base['p95Ms'] + 12.0), 2)
        long33_limit = max(int(math.ceil(base['longFrames33'] * MAX_LONG33_RATIO)), MIN_LONG33_FLOOR)

        sc_fails = []
        if cur['avgFrameMs'] > avg_limit:
            sc_fails.append(f"avgFrameMs {cur['avgFrameMs']}ms > {avg_limit}ms (base {base['avgFrameMs']}ms)")
        if cur['p95Ms'] > p95_limit:
            sc_fails.append(f"p95Ms {cur['p95Ms']}ms > {p95_limit}ms (base {base['p95Ms']}ms)")
        if cur['longFrames33'] > long33_limit:
            sc_fails.append(f"longFrames33 {cur['longFrames33']} > {long33_limit} (base {base['longFrames33']})")

        if sc_fails:
            msg = f"FAIL perf_baseline {sc}: " + "; ".join(sc_fails)
            print(msg, flush=True)
            fails.append(msg)
        else:
            msg = (f"PASS perf_baseline {sc}: fps={cur['avgFps']} (base {base['avgFps']}), "
                   f"avg={cur['avgFrameMs']}ms<={avg_limit}ms, p95={cur['p95Ms']}ms<={p95_limit}ms, "
                   f">33ms={cur['longFrames33']}<={long33_limit}")
            print(msg, flush=True)
            passes.append(msg)

    if result['errors']:
        msg = f"FAIL perf_baseline errors: {len(result['errors'])} console/page errors ({result['errors'][0]})"
        print(msg, flush=True)
        fails.append(msg)
    return passes, fails


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=REPO_ROOT)
    ap.add_argument('--mode', choices=['check', 'baseline'], default='check')
    ap.add_argument('--runs', type=int, default=0)
    ap.add_argument('--dpr', type=int, default=3)
    ap.add_argument('--walk-s', type=int, default=20)
    ap.add_argument('--nurse-s', type=int, default=16)
    ap.add_argument('--scene-timeout', type=int, default=90)
    ap.add_argument('--baseline', default=BASELINE_PATH)
    ap.add_argument('--out', default='')
    args = ap.parse_args()

    runs = args.runs or (3 if args.mode == 'baseline' else 1)
    print(f"perf_baseline_check: mode={args.mode} site={args.site} dpr={args.dpr} runs={runs}", flush=True)
    res = asyncio.run(measure_site(args.site, runs=runs, dpr=args.dpr,
                                   walk_s=args.walk_s, nurse_s=args.nurse_s,
                                   scene_timeout=args.scene_timeout))

    if args.out:
        os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
        with open(args.out, 'w', encoding='utf-8') as f:
            json.dump(res, f, indent=2)
        print(f"Wrote {args.out}", flush=True)

    if args.mode == 'baseline':
        for sc in ('ch1_overworld', 'library', 'nurses_office'):
            m = res['medians'][sc]
            print(f"MEDIAN {sc}: fps={m['avgFps']} avg={m['avgFrameMs']}ms p95={m['p95Ms']}ms p99={m['p99Ms']}ms >33ms={m['longFrames33']} js={m['avgJsMs']}ms worstJs={m['worstJsMs']}ms dist={m['distPx']}px", flush=True)
        sys.exit(0 if not res['errors'] else 1)

    if not os.path.exists(args.baseline):
        print(f"FAIL perf_baseline: baseline file missing: {args.baseline}", flush=True)
        sys.exit(1)
    with open(args.baseline, encoding='utf-8') as f:
        base = json.load(f)
    passes, fails = compare_to_baseline(res, base)
    print(f"perf_baseline_check: {'PASS' if not fails else 'FAIL'} ({len(passes)} pass, {len(fails)} fail)", flush=True)
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
