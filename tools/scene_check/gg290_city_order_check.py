#!/usr/bin/env python3
"""GGD-477 B: second-train route order. Starts close to the moment with FFF_CH2_INTRO.transitionFromCh1 (platform boarding ->
train bridge), records every frame (screencast) plus overlay state.
Checks: from the bridge start until the brief black is fully opaque, no frame shows the city (neon city pixels), including
through the door windows; the platform stays visible while the doors close; after the black the city is shown; timing of the
black and bridge unchanged (reported).
usage: python3 gg290_city_order_check.py [ROOT]"""
import re, sys, os, time, json, asyncio, threading, socketserver, http.server, base64
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", ".."))
OUT = os.environ.get("B_OUT", "/workspace/hotfix477/items_a_e")
TAG = os.environ.get("B_TAG", "run")
SD = f"{OUT}/B_frames_{TAG}"; os.makedirs(SD, exist_ok=True)
VW, VH = 390, 844
sys.path.insert(0, "/workspace/wt-hotfix-pr72-visuals/tools/scene_check")
from sclib import skipall, J, HUSH
from playwright.async_api import async_playwright
from PIL import Image
import numpy as np
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s,*a): pass
REC = r"""() => { window.__rec = [];
  const op = el => el ? +(+getComputedStyle(el).opacity).toFixed(3) : null;
  (function tick(){ try {
    const pb = document.getElementById('ch2PlatBoard'), br = document.getElementById('ch2TrainBridge');
    const blk = br ? br.querySelector('.tb-black') : null, dl = br ? br.querySelector('.tb-door.l') : null;
    let dx = null; if (dl) { const m = getComputedStyle(dl).transform; const p = m && m !== 'none' ? m.match(/matrix\(([^)]+)\)/) : null; dx = p ? +(+p[1].split(',')[4]).toFixed(1) : 0; }
    window.__rec.push({ t: performance.now(), ph: FFF_CH2_INTRO.state().phase, pb: !!pb, br: !!br, shut: br ? br.classList.contains('shut') : null, doorX: dx, blkOp: op(blk), blkOn: blk ? blk.classList.contains('on') : null });
  } catch(e) {}
  requestAnimationFrame(tick); })(); }"""
res = []
def check(ok, name, detail):
    res.append(bool(ok)); print(("PASS " if ok else "FAIL ") + name + " :: " + detail, flush=True)
def city_px(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(int)
    # neon city streaks: cyan / magenta / amber, saturated and bright
    sat = ((a.max(2) - a.min(2)) > 90) & (a.max(2) > 120)
    return int(sat.sum()), float(a.mean())
async def main():
    srv = socketserver.TCPServer(("127.0.0.1",0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={"width": VW, "height": VH}, device_scale_factor=1, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        raw = open(ROOT+"/index.html", encoding="utf-8").read()
        hook = raw.replace("var W = { guards: [], paused: false", "root.__ev=function(s){return eval(s)};var W = { guards: [], paused: false", 1)
        await pg.route(re.compile(r"^http://127\.0\.0\.1:\d+/index\.html"), lambda r: r.fulfill(body=hook, content_type="text/html"))
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(url, wait_until="load", timeout=90000)
        await pg.wait_for_timeout(600)
        await pg.evaluate("WORLD_API.enter(true)")
        await pg.wait_for_timeout(900)
        await skipall(pg); await J(pg, HUSH)
        await pg.evaluate(REC)
        frames = []
        cdp = await ctx.new_cdp_session(pg)
        def onframe(params):
            frames.append((params["metadata"].get("timestamp"), params["data"]))
            asyncio.ensure_future(cdp.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]}))
        cdp.on("Page.screencastFrame", onframe)
        await J(pg, "root.FFF_NO_TUT=1; root.FFF_SKIP_C2_TRANS=0; root.FFF_SKIP_C2_CINE=0; W._c2SkipCine=0; SAVE.chapter=1; SAVE.ch1=0; SAVE.gouki=1; SAVE.intro=1; if (SAVE.c2 && SAVE.c2.e) SAVE.c2.e.arrive=0; FFF_CH2_INTRO.transitionFromCh1(function(){}); 1")
        await cdp.send("Page.startScreencast", {"format": "png", "everyNthFrame": 1, "maxWidth": VW, "maxHeight": VH})
        t0 = time.time(); brSeen = None
        while time.time() - t0 < 30:
            st = await pg.evaluate("() => ({ br: !!document.getElementById('ch2TrainBridge'), ph: FFF_CH2_INTRO.state().phase })")
            if st["br"] and brSeen is None: brSeen = time.time()
            if brSeen and time.time() - brSeen > 4.5: break
            await pg.wait_for_timeout(20)
        await cdp.send("Page.stopScreencast")
        rec = await pg.evaluate("() => window.__rec")
        off = await pg.evaluate("() => performance.timeOrigin")
        await b.close()
    fr = sorted([(ts*1000-off, d) for ts, d in frames if ts])
    rows = []
    for i, (t, d) in enumerate(fr):
        fn = f"{SD}/f{i:03d}.png"; open(fn, "wb").write(base64.b64decode(d))
        c, m = city_px(fn)
        e = min(rec, key=lambda e: abs(e["t"] - t))
        rows.append({"i": i, "t": t, "city": c, "mean": round(m, 1), "br": e["br"], "pb": e["pb"], "blkOp": e["blkOp"], "blkOn": e["blkOn"], "doorX": e["doorX"]})
    brs = [e for e in rec if e["br"]]
    if not brs:
        check(False, "bridge_seen", "no bridge"); print("0 PASS, 1 FAIL"); return
    tb = brs[0]["t"]
    full = [e["t"] for e in brs if (e["blkOp"] or 0) >= 0.999]
    tFull = full[0] if full else None
    onT = next((e["t"] for e in brs if e["blkOn"]), None)
    offT = next((e["t"] for e in brs if onT and e["t"] > onT and not e["blkOn"]), None)
    brEnd = next((e["t"] for e in rec if e["t"] > tb and not e["br"]), None)
    before = [r for r in rows if tb - 20 <= r["t"] < (tFull or tb + 650)]
    # platform baseline: frames just before the bridge
    base = [r["city"] for r in rows if tb - 300 <= r["t"] < tb - 20]
    baseMax = max(base) if base else 0
    early = [r for r in before if r["br"] and r["city"] > baseMax * 1.25]
    closing = [r for r in before if r["br"] and (r["blkOp"] or 0) < 0.05]
    plat_visible = [r for r in closing if r["city"] <= baseMax * 1.25 and r["mean"] > 30]
    after = [r for r in rows if offT and r["t"] > offT + 250 and r["br"]]
    city_after = [r for r in after if r["city"] > baseMax * 1.25]
    print("frame log (ms from bridge start): " + "; ".join(f"{round(r['t']-tb)}:city{r['city']}/blk{r['blkOp']}/door{r['doorX']}" for r in rows if tb - 60 <= r["t"] <= tb + 1150), flush=True)
    check(len(early) == 0, "no_city_before_black_opaque", f"frames before black fully opaque showing city: {len(early)} " + str([(round(r['t']-tb), r['city']) for r in early[:6]]) + f"; platform baseline city px max {baseMax}")
    check(len(closing) > 0 and len(plat_visible) == len(closing), "platform_visible_while_doors_close", f"{len(plat_visible)}/{len(closing)} door-closing frames show the platform")
    check(len(city_after) > 0, "city_shown_after_black", f"{len(city_after)}/{len(after)} frames after the black show the city")
    check(not errs, "no_pageerror", f"pageerrors {len(errs)}")
    print(f"timing: black on at {round(onT-tb) if onT else None} ms, fully opaque at {round(tFull-tb) if tFull else None} ms, black off at {round(offT-tb) if offT else None} ms, bridge removed at {round(brEnd-tb) if brEnd else None} ms (from bridge start)")
# ---- GGD-477 city fix: pixel-only judgement (captured frames lag the page clock by ~1.8 s on the live story route)
from PIL import Image
import numpy as np
def feats(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(int); H, W = a.shape[:2]
    w = np.concatenate([a[int(H*.16):int(H*.68), int(W*.08):int(W*.44)].reshape(-1, 3), a[int(H*.16):int(H*.68), int(W*.56):int(W*.92)].reshape(-1, 3)])
    mx = w.max(1); mn = w.min(1); r_, g_, b_ = w[:, 0], w[:, 1], w[:, 2]
    sat = float((((mx - mn) > 70) & (mx > 110)).mean() * 100)
    mag = float(((r_ > g_ + 50) & (b_ > g_ + 20) & (mx > 90)).mean() * 100)
    bright = float((w.mean(1) > 140).mean() * 100)
    full = float(a.mean())
    side = float(min(a[int(H*.4):int(H*.65), int(W*.02):int(W*.07)].mean(), a[int(H*.4):int(H*.65), int(W*.93):int(W*.98)].mean()))
    return dict(full=full, wm=float(w.mean()), sat=sat, mag=mag, bright=bright, side=side)
def cls(f):
    if f["full"] < 8: return "black"
    if f["mag"] >= 0.3 and f["sat"] >= 3.0: return "city"
    if f["bright"] >= 10.0 and f["sat"] < 1.0: return "station"
    if f["sat"] >= 1.5: return "platform"
    return "other"
def judge(paths, route):
    """paths: frames in capture order. returns list of (ok, name, detail) and the label sequence."""
    F = [feats(p) for p in paths]; C = [cls(f) for f in F]
    out = []
    # doors open: after the black stretch, the side door bands turn bright (plaza) for the first time
    blacks = [i for i, c in enumerate(C) if c == "black"]
    if route == "story":
        # the brief black: first run of black frames that follows platform frames
        b0 = next((i for i in blacks if any(c == "platform" for c in C[:i])), None)
    else:
        b0 = None
    if b0 is not None:
        b1 = b0
        while b1 + 1 < len(C) and C[b1 + 1] in ("black", "other") and F[b1 + 1]["full"] < 14: b1 += 1
    else:
        b1 = None
    search_from = (b1 + 1) if b1 is not None else 0
    # doors opening: side door bands bright (plaza), or the first station frame that leads straight into that (doors starting to slide)
    dop = next((i for i in range(search_from, len(F)) if F[i]["side"] > 80 or (C[i] == "station" and i + 1 < len(F) and F[i+1]["side"] > 80)), None)
    end = dop if dop is not None else len(F)
    seq = []
    for c in C[:end]:
        if not seq or seq[-1][0] != c: seq.append([c, 1])
        else: seq[-1][1] += 1
    sq = " ".join(f"{c}x{n}" for c, n in seq)
    if route == "story":
        plat_before = b0 is not None and sum(1 for c in C[:b0] if c == "platform") >= 3
        out.append((b0 is not None and plat_before, "phases_captured_platform_then_black", f"black stretch starts at frame {b0}, platform frames before it {sum(1 for c in C[:b0] if c == 'platform') if b0 is not None else 0}; doors open at frame {dop}; sequence until doors open: {sq}"))
        pre_city = [i for i in range(0, b0 if b0 is not None else 0) if C[i] == "city"]
        out.append((b0 is not None and not pre_city, "no_city_in_windows_before_black", f"{len(pre_city)} city frames before the black {pre_city[:5]}"))
        after = list(range(b1 + 1, end)) if b1 is not None else []
    else:
        after = list(range(0, end))
    city = [i for i in after if C[i] == "city"]
    station = [i for i in after if C[i] == "station"]
    first_city = city[0] if city else None
    station_before_city = [i for i in station if first_city is None or i < first_city]
    out.append((dop is not None and len(city) >= 5, "city_drawn_in_windows_after_black", f"{len(city)} city frames after the black and before the doors open (need >= 5); doors open frame {dop}; sequence: {sq}"))
    out.append((dop is not None and len(after) > 0 and not station, "no_station_through_windows_before_doors_open", f"{len(station)} station frames after the black and before the doors open ({len(station_before_city)} before any city) {station[:6]}; sequence: {sq}"))
    return out, C, sq

# ---- GGD-477 city fix: live routes, real screenshot pixels inside the door windows, forced frame stall across the brief black ----
LIVE_OUT = os.environ.get("B_LIVE_OUT", "/workspace/hotfix477/cityprob/co_live")
STALL_JS = r"""() => { if (window.__stallArm) return; window.__stallArm = 1; window.__stalls = [];
  /* forced frame stall: animation-frame callbacks (the bridge's draw tick) are held back 120-260 ms while timers keep their own time,
     so no tick runs while the brief black is fully opaque, as when the story route drops frames */
  const raf = window.requestAnimationFrame.bind(window); let armed = 0, until = 0;
  const iv = setInterval(() => { const br = document.getElementById('ch2TrainBridge');
    if (br && !armed) { armed = 1; const t = performance.now(); armed = t; until = t + 1100; } }, 8);
  window.requestAnimationFrame = function (cb) { return raf(function (ts) { const now = performance.now();
    if (armed && now < until && now - armed > 380) { const due = now + 200; window.__stalls.push(Math.round(now)); setTimeout(() => cb(ts), 200); } else cb(ts); }); }; }"""
LREC = r"""() => { if (window.__lrec) return; window.__lrec = [];
  (function tick(){ try { const br = document.getElementById('ch2TrainBridge'), pb = document.getElementById('ch2PlatBoard');
    const blk = br ? br.querySelector('.tb-black') : null;
    window.__lrec.push({ t: performance.now(), br: !!br, pb: !!pb, shut: br ? br.classList.contains('shut') : null, blkOn: blk ? blk.classList.contains('on') : null, blkOp: blk ? +(+getComputedStyle(blk).opacity).toFixed(3) : null });
  } catch (e) {}
  requestAnimationFrame(tick); })(); }"""
def seed_js(fix):
    st = json.load(open(fix))["storage"]
    return "if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');" + "".join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in st.items()) + "}"
def win_px(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(int); H, Wd = a.shape[:2]
    w = np.concatenate([a[int(H*.16):int(H*.68), int(Wd*.08):int(Wd*.44)].reshape(-1, 3), a[int(H*.16):int(H*.68), int(Wd*.56):int(Wd*.92)].reshape(-1, 3)])
    mx = w.max(1); mn = w.min(1); r_, g_, b_ = w[:, 0], w[:, 1], w[:, 2]
    sat = ((mx - mn) > 70) & (mx > 110)
    mag = (r_ > g_ + 50) & (b_ > g_ + 20) & (mx > 90)  # magenta neon streaks/signs: only the city has them in the windows
    return float(w.mean()), float(sat.mean() * 100), float((w.mean(1) > 140).mean() * 100), float(mag.mean() * 100)
def classify(m, sat, bright, mag):
    if m < 12: return "black"
    if mag >= 0.3 and sat >= 3.0: return "city"
    if bright >= 10.0 and sat < 1.0: return "station"
    if sat >= 1.5: return "platform"
    return "other"
async def live_route(p, srv, route, stall):
    import re as _re
    fix = ROOT + "/tools/save_check/corpus/" + ("pub__ch2_early.json" if route == "direct" else "pub__ch1_done.json")
    tag = f"{route}_{'stall' if stall else 'nostall'}"; sd = f"{LIVE_OUT}/{TAG}_{tag}"; os.makedirs(sd, exist_ok=True)
    b = await p.chromium.launch(headless=True)
    ctx = await b.new_context(viewport={"width": VW, "height": VH}, device_scale_factor=1, has_touch=True, is_mobile=True)
    await ctx.add_init_script(seed_js(fix))
    pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/index.html", wait_until="load", timeout=90000)
    await pg.wait_for_timeout(9000)
    await pg.locator("#btnStory").tap(); await pg.wait_for_timeout(2500)
    for k in range(14):
        loc = pg.locator("button.wnext", has_text="Nice!")
        if not await loc.count() or not await loc.first.is_visible(): break
        await loc.first.tap(); await pg.wait_for_timeout(1800)
    await pg.wait_for_timeout(2000)
    if route == "story":
        await pg.evaluate("() => { window.FFF_MB_DEMO = 1; }")
        await pg.touchscreen.tap(359, 31); await pg.wait_for_timeout(1500)
        await pg.touchscreen.tap(102, 677); await pg.wait_for_timeout(1500)
        await pg.locator('[data-a=reset]').tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-a=askalt2]').tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-a=askyes]').tap()
        t0 = time.time()
        while time.time() - t0 < 30:
            rl = pg.get_by_text("Ride", exact=False)
            if await rl.count() and await rl.first.is_visible():
                await pg.wait_for_timeout(1000); await rl.first.tap(); break
            await pg.wait_for_timeout(300)
    else:
        if await pg.get_by_text("Autosave").count() and await pg.get_by_text("Autosave").first.is_visible():
            await pg.get_by_text("Autosave").first.tap(); await pg.wait_for_timeout(2500)
        for k in range(20):
            loc = pg.locator("button").filter(has_text=_re.compile(r"^(Next|OK)"))
            if not await loc.count() or not await loc.first.is_visible(): break
            await loc.first.tap(); await pg.wait_for_timeout(1600)
        await pg.wait_for_timeout(2000)
        await pg.evaluate("() => { window.FFF_MB_DEMO = 1; }")
        await pg.touchscreen.tap(359, 31); await pg.wait_for_timeout(1500)
        await pg.touchscreen.tap(102, 677); await pg.wait_for_timeout(1500)
        await pg.locator('[data-a=reset]').tap(); await pg.wait_for_timeout(1500)
        await pg.locator('[data-a=askyes]').tap()
    await pg.evaluate(LREC)
    if stall: await pg.evaluate(STALL_JS)
    frames = []; cdp = await ctx.new_cdp_session(pg); started = False
    def onframe(params):
        frames.append((params["metadata"].get("timestamp"), params["data"]))
        asyncio.ensure_future(cdp.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]}))
    cdp.on("Page.screencastFrame", onframe)
    t0 = time.time(); brSeen = None
    while time.time() - t0 < 330:
        s = await pg.evaluate("() => ({ pb: !!document.getElementById('ch2PlatBoard'), br: !!document.getElementById('ch2TrainBridge') })")
        if (s["pb"] or s["br"]) and not started:
            await cdp.send("Page.startScreencast", {"format": "png", "everyNthFrame": 1, "maxWidth": VW, "maxHeight": VH}); started = True
        if s["br"] and brSeen is None: brSeen = time.time()
        if brSeen and time.time() - brSeen > 4.5: break
        await pg.wait_for_timeout(30)
    if started: await cdp.send("Page.stopScreencast")
    rec = await pg.evaluate("() => window.__lrec"); off = await pg.evaluate("() => performance.timeOrigin")
    stalls = await pg.evaluate("() => window.__stalls || []")
    await b.close()
    brs = [e for e in rec if e["br"]]
    if not brs:
        check(False, f"{tag}_bridge_seen", "no train bridge on this route"); return
    tb = brs[0]["t"]
    paths = []
    for i, (ts, d) in enumerate(sorted([(ts * 1000 - off, d) for ts, d in frames if ts])):
        fn = f"{sd}/f{i:03d}.png"; open(fn, "wb").write(base64.b64decode(d)); paths.append(fn)
    if stall:
        check(len(stalls) > 0, f"{tag}_frame_stall_forced", f"forced animation-frame delays: {len(stalls)}")
    if not paths:
        check(False, f"{tag}_frames_captured", "no frames captured"); return
    out, C, sq = judge(paths, route)
    print(f"[{tag}] {len(paths)} frames, judged from pixels only; sequence: {sq}", flush=True)
    for ok, name, detail in out:
        check(ok, f"{tag}_{name}", detail)
    check(not errs, f"{tag}_no_pageerror", f"pageerrors {len(errs)}")

async def main_all():
    await main()
    srv = socketserver.TCPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        for route, stall in (("story", True), ("story", False), ("direct", True)):
            await live_route(p, srv, route, stall)
async def main_sum():
    await main_all()
    print(f"SUMMARY: {sum(res)} PASS, {len(res)-sum(res)} FAIL")
asyncio.run(main_sum())
