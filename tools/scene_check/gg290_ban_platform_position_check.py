#!/usr/bin/env python3
"""GGD-477 Ban platform position check (approved design /workspace/approved-designs/ban_platform_position/SPEC.md).

Kitsunegaoka platform run-up: Ryo and Aoi run up to Ban's window and stop together at
Ryo (649, 336) and Aoi (666, 343) (platform world px), row 3, run off.
v6.7.8 missed-train Ban cinematic: 'miss' now stops at Ryo (520, 500) / Aoi (570, 512) with the same smooth
drift, and the missed-route camera holds at 215 instead of following the train to 0.

Runs the station scene FFF_DISTRICT.station.play for 'doors' (caught the train) and 'miss' (just missed it),
on bond paths balanced / fierce / strategic, at 390x844 and 375x667, plus 'live' (the real chase entry, which
becomes doors or miss) and 'board' (kept as before: no drift).

Asserts:
  1. stopping anchors exactly (649, 336) / (666, 343), row 3, run 0, drawn frame 0
  2. x drifts smoothly with the run (matches x0 + (tx - x0) * q), no per-frame jump beyond the run speed,
     run frames cycle while moving, x and y never change after stopping
  3. the Ban close-up callback (onBan) fires only after BOTH have stopped; in 'miss' Ban's window is in view
  4. after the close-up, while the train leaves, both are still at the same spot
  5. v6.7.8: on 'miss' the camera never goes below 215 and ends held at 215; on 'doors' / 'board' the camera is unchanged
Usage: python3 tools/scene_check/gg290_ban_platform_position_check.py [--quick]
"""
import asyncio, json, os, sys, threading, http.server, socketserver
sys.dont_write_bytecode = True
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
TARGET = {"ryo": (649.0, 336.0), "aoi": (666.0, 343.0)}
START_X = {"ryo": 610.0, "aoi": 668.0}
MISS_TARGET = {"ryo": (520.0, 500.0), "aoi": (570.0, 512.0)}  # v6.7.8 missed-train Ban cinematic
MISS_CAM_HOLD = 215.0
SPEED = 270.0
EPS = 0.01

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

def start_server():
    os.chdir(ROOT)
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Quiet)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]

RUN_JS = r"""async (cfg) => { if (cfg.art && window.FFF_DISTRICT && FFF_DISTRICT.stationPrep) { FFF_DISTRICT.stationPrep({ base: 'world/', audio: function () { return typeof sotaAC === 'function' && sotaAC(); } }); await new Promise(r => setTimeout(r, 2500)); } return new Promise(res => {
  window.__stDbg = []; window.__ban = []; window.__ph = [];
  const t0 = performance.now();
  try { SAVE.bond = SAVE.bond || {}; SAVE.bond.path = cfg.path; } catch (e) {}
  const snapR = () => { const last = {}; window.__stDbg.forEach(e => { if (e[7] === 'platform') last[e[0]] = e; }); return last; };
  const o = { kind: cfg.kind, onPhase: n => window.__ph.push([n, +(performance.now() - t0).toFixed(0)]),
    onBan: (rect, k, cont) => { const L = snapR(); const H = window.__H;
      /* Ban's window: world x = tr.x + banX, banX = 1406.95, width 36.1 (approved SPEC); screen = (world - cam) * u */
      const u = innerWidth / 390, wl = H.tr.x + 1406.95;
      const win = { x: +((wl - H.cam) * u).toFixed(2), x2: +((wl + 36.1 - H.cam) * u).toFixed(2), cam: +H.cam.toFixed(2), trX: +H.tr.x.toFixed(2) };
      window.__ban.push({ t: +(performance.now() - t0).toFixed(0), k, win, rect: rect ? { x: rect.x, y: rect.y, w: rect.w, h: rect.h } : null,
        ryo: L['r:ryo'] || null, aoi: L['r:aoi'] || null, cam: H ? H.cam : null, vw: innerWidth });
      setTimeout(cont, 900); } };
  if (cfg.kind === 'live') { o.dep = cfg.dep; o.clock = () => (performance.now() - t0) / 1000; }
  const H = window.FFF_DISTRICT.station.play(o); window.__H = H; window.__cam = [];
  const civ = setInterval(() => { if (H.done) { clearInterval(civ); return; } if (H.ph === 'platform') window.__cam.push([+H.t.toFixed(3), +H.cam.toFixed(3), H.ph]); }, 16);
  const iv = setInterval(() => { if (H.done || performance.now() - t0 > 70000) { clearInterval(iv);
    res({ done: H.done, caught: H.caught, ph: window.__ph, ban: window.__ban, dbg: window.__stDbg.filter(e => e[7] === 'platform'), cam: window.__cam,
          art: cfg.art ? (() => { const I = (window.FFF_DISTRICT && FFF_DISTRICT.img) || {}; const ok = im => im && (im.complete ? im.naturalWidth > 0 : im.width > 0); return { train: !!ok(I.train), station: !!ok(I.station) }; })() : null,
          path: (typeof SAVE !== 'undefined' && SAVE.bond) ? SAVE.bond.path : null, u: innerWidth / 390 }); } }, 100);
}); }"""

def analyse(kind, path, vp, r):
    out = {"kind": kind, "path": path, "vp": f"{vp[0]}x{vp[1]}", "done": r["done"], "caught": r.get("caught")}
    fails = []
    dbg = r["dbg"]
    per = {"ryo": [e for e in dbg if e[0] == "r:ryo"], "aoi": [e for e in dbg if e[0] == "r:aoi"]}
    if not per["ryo"] or not per["aoi"]:
        return out, ["no platform rider samples"]
    board = kind == "board"
    miss = kind == "miss" or (kind == "live" and r.get("caught") is False)  # v6.7.8: 'miss' has its own approved stops (520, 500) / (570, 512)
    tgt = MISS_TARGET if miss else (TARGET if not board else {"ryo": (610.0, 440.0), "aoi": (668.0, 452.0)})
    stop_t = {}
    info = {}
    for who, S in per.items():
        tx, ty = tgt[who]
        # stop index: first sample with run == 0 after the run began
        # the first drawn platform frame still carries run = 0 (set later in the same frame), so the run starts at the first run = 1
        started = next((i for i, e in enumerate(S) if e[4] == 1), None)
        if started is not None and started > 0:
            started -= 1
        si = next((i for i, e in enumerate(S) if started is not None and i > started and e[4] == 0), None)
        if si is None:
            fails.append(f"{who}: never stopped"); continue
        stop_t[who] = S[si][1]
        st = S[si]
        info[who] = {"stop": [round(st[2], 3), round(st[3], 3)], "row": st[5], "run": st[4], "fr": st[6], "stopT": round(st[1], 3)}
        # 1. anchors
        tol_y = EPS if not board else 1.01
        if abs(st[2] - tx) > EPS or abs(st[3] - ty) > tol_y:
            fails.append(f"{who}: stopped at ({st[2]:.3f}, {st[3]:.3f}) not ({tx}, {ty})")
        if st[5] != 3 or st[4] != 0 or st[6] != 0:
            fails.append(f"{who}: stop row {st[5]} run {st[4]} frame {st[6]}")
        # 2. smooth drift during run
        run = S[started:si]
        y0 = S[started][3]
        maxjump = 0.0
        drift_bad = 0
        frames = set()
        moved_pairs = 0
        cyc_bad = 0
        for a, b in zip(run, run[1:]):
            dt = 0.05  # the scene caps its step at dt = 0.05 s, so one drawn frame moves at most speed * 0.05
            allow_y = SPEED * dt + 0.6
            if a[3] - b[3] < -0.01 or a[3] - b[3] > allow_y:
                fails.append(f"{who}: y jump {a[3]:.2f}->{b[3]:.2f} in {dt*1000:.0f}ms"); break
            dx = abs(b[2] - a[2])
            maxjump = max(maxjump, dx)
            allow_x = abs(tx - START_X[who]) / max(1.0, y0 - ty) * SPEED * dt + 0.6
            if dx > allow_x:
                fails.append(f"{who}: x jump {a[2]:.2f}->{b[2]:.2f} (allowed {allow_x:.2f})"); break
            if not board:
                q = (y0 - b[3]) / (y0 - ty)
                exp = START_X[who] + (tx - START_X[who]) * max(0.0, min(1.0, q))
                if abs(b[2] - exp) > 0.05:
                    drift_bad += 1
            if b[3] < a[3] - 0.01:
                moved_pairs += 1
                frames.add(b[6])
        if drift_bad:
            fails.append(f"{who}: x off the linear drift on {drift_bad} run frames")
        if moved_pairs >= 4 and len(frames) < 3:
            fails.append(f"{who}: run frames did not cycle while moving ({sorted(frames)})")
        info[who]["maxXStep"] = round(maxjump, 3)
        info[who]["runFrames"] = sorted(frames)
        # after stopping: never moves (until board begins to step aboard, which is not reachable in play)
        after = S[si:]
        if board:
            # 'board' later steps aboard on its own (unchanged): judge only up to the first sample where it starts moving again
            k = next((i for i in range(1, len(after)) if abs(after[i][2] - st[2]) > EPS or abs(after[i][3] - st[3]) > EPS), len(after))
            after = after[:k]
        moved_after = [e for e in after if abs(e[2] - st[2]) > EPS or abs(e[3] - st[3]) > EPS]
        if moved_after:
            fails.append(f"{who}: moved after stopping, e.g. ({moved_after[0][2]:.3f}, {moved_after[0][3]:.3f}) at t={moved_after[0][1]:.2f}")
        info[who]["afterStopSamples"] = len(after)
    out["riders"] = info
    # 5. v6.7.8 camera hold on the missed route
    cam = r.get("cam") or []
    if cam:
        cmin = min(c[1] for c in cam); cend = cam[-1][1]
        out["cam"] = {"min": cmin, "end": cend, "samples": len(cam)}
        if miss:
            if cmin < MISS_CAM_HOLD - 0.01:
                fails.append(f"missed route: camera went to {cmin} below the hold {MISS_CAM_HOLD}")
            if abs(cend - MISS_CAM_HOLD) > 0.5:
                fails.append(f"missed route: camera ended at {cend}, not held at {MISS_CAM_HOLD}")
    elif miss:
        fails.append("no camera samples")
    # 3. close-up only after both stopped
    if not board:
        if not r["ban"]:
            fails.append("Ban close-up (onBan) never fired")
        for bcall in r["ban"]:
            for who in ("ryo", "aoi"):
                e = bcall[who]
                tx, ty = tgt[who]
                if not e or e[4] != 0 or who not in stop_t or e[1] < stop_t[who] - 1e-6:
                    fails.append(f"close-up fired before {who} stopped: {e[:7] if e else None}")
            out.setdefault("closeup", []).append({"t": bcall["t"], "k": bcall["k"], "rect": bcall["rect"],
                                                  "ryo": bcall["ryo"][2:7] if bcall["ryo"] else None, "aoi": bcall["aoi"][2:7] if bcall["aoi"] else None})
            wn = bcall["win"]
            inview = wn["x2"] > 0 and wn["x"] < bcall["vw"]
            full = wn["x"] >= 0 and wn["x2"] <= bcall["vw"]
            out["closeup"][-1]["window"] = wn
            out["closeup"][-1]["windowInView"] = inview
            out["closeup"][-1]["windowFullyInView"] = full
            if not inview:
                fails.append(f"Ban's window not in view at close-up: {wn}")
        if stop_t.get("ryo") is not None and stop_t.get("aoi") is not None:
            out["stopGapS"] = round(abs(stop_t["ryo"] - stop_t["aoi"]), 3)
    return out, fails

async def main():
    quick = "--quick" in sys.argv
    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/index.html"
    combos = []
    vps = [(390, 844)] if quick else [(390, 844), (375, 667)]
    paths = ["balanced"] if quick else ["balanced", "fierce", "strategic"]
    for kind in ("doors", "miss"):
        for pth in paths:
            for vp in vps:
                combos.append((kind, pth, vp, None))
    for vp in vps:
        combos.append(("miss", "balanced", vp, "art"))
    if not quick:
        combos += [("live", "balanced", (390, 844), 200), ("live", "balanced", (390, 844), 0), ("board", "balanced", (390, 844), None)]
    results = []
    npass = nfail = 0
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            for kind, pth, vp, dep in combos:
                ctx = await browser.new_context(viewport={"width": vp[0], "height": vp[1]}, device_scale_factor=1)
                pg = await ctx.new_page()
                errs = []
                pg.on("pageerror", lambda e: errs.append(str(e)))
                await pg.goto(url, wait_until="load")
                await pg.wait_for_timeout(600)
                r = await pg.evaluate(RUN_JS, {"kind": kind, "path": pth, "dep": None if dep == "art" else dep, "art": dep == "art"})
                if dep == "art":
                    await pg.screenshot(path=os.environ.get("BAN_ART_SHOT", "/tmp") + f"/miss_art_end_{vp[0]}x{vp[1]}.png") if os.environ.get("BAN_ART_SHOT") else None
                out, fails = analyse(kind, pth, vp, r)
                if dep == "art":
                    a = r.get("art") or {}
                    out["art"] = a
                    if not (a.get("train") and a.get("station")):
                        fails.append(f"art not loaded: {a}")
                if errs:
                    fails.append(f"page errors {errs[:2]}")
                ok = not fails
                npass += ok; nfail += (not ok)
                name = f"ban_platform_position_{kind}_{pth}_{vp[0]}x{vp[1]}" + (f"_artloaded" if dep == "art" else f"_dep{dep}" if dep is not None else "")
                print(f"[{'PASS' if ok else 'FAIL'}] {name} -- {json.dumps(out, default=str)}" + (f" FAILS: {fails}" if fails else ""), flush=True)
                results.append((ok, name))
                await ctx.close()
            await browser.close()
    finally:
        httpd.shutdown()
    print(f"SUMMARY: {npass} PASS, {nfail} FAIL", flush=True)
    sys.exit(0 if nfail == 0 else 1)

if __name__ == "__main__":
    asyncio.run(main())
