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
    print(f"SUMMARY: {sum(res)} PASS, {len(res)-sum(res)} FAIL")
asyncio.run(main())
