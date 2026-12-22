#!/usr/bin/env python3
"""GGD-477 problem 2: Journal route, Continue > Journal > 'Continue to Chapter Two' > 'Continue my save' with the bike chase never finished.
Real taps at 390x844 from the title, seeded with tools/save_check/corpus/pub__ch1_done.json, bike steering by the game's demo (FFF_MB_DEMO=1).
Judged from captured screenshot pixels only (captured frames lag the page clock): after the station scene goes black and before the train scene,
no frame may show the Chapter 1 school map or its HUD; the ride, station, black and train phases must all be captured.
usage: python3 gg290_no_school_flash_check.py [ROOT]"""
import sys, os, time, json, asyncio, threading, socketserver, http.server, base64
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", ".."))
OUT = os.environ.get("NSF_OUT", "/workspace/hotfix477/cityprob/jn/check"); TAG = os.environ.get("NSF_TAG", "run")
SD = f"{OUT}/{TAG}"; os.makedirs(SD, exist_ok=True)
from playwright.async_api import async_playwright
from PIL import Image
import numpy as np
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s,*a): pass
res = []
def check(ok, name, detail):
    res.append(bool(ok)); print(("PASS " if ok else "FAIL ") + name + " :: " + detail, flush=True)
from PIL import Image
import numpy as np
def feats(p):
    a = np.asarray(Image.open(p).convert("RGB")).astype(int); H, W = a.shape[:2]
    hud = a[int(H*.015):int(H*.08), 0:int(W*.55)].reshape(-1, 3)
    dark = float((hud.mean(1) < 45).mean() * 100)
    band = a[int(H*.25):int(H*.75)].reshape(-1, 3)
    mx = band.max(1); mn = band.min(1)
    sat = float((((mx - mn) > 70) & (mx > 110)).mean() * 100)
    return dict(full=float(a.mean()), hud=dark, sat=sat)
def label(f):
    if f["full"] < 8: return "black"
    if 30 <= f["hud"] <= 62 and 15 < f["full"] < 100: return "school"
    if f["hud"] < 8 and f["full"] > 110: return "station"
    if f["sat"] >= 3.0 and f["full"] < 80: return "train"
    # NOTE: during the ride, frames of the bike ride's own "CHOOSE" prompt (Shoulder Roll / Hard Brake / Flame Wall, with the
    # Aoi / gap / Ryo bars at the top) fall in the school/HUD range and are labelled "school". They are only counted before the
    # ride; the rules below start at the last station frame, so this mislabel does not weaken the station-to-train rules.
    return "ride" if f["full"] >= 80 else "other"
def judge(paths):
    F = [feats(p) for p in paths]; C = [label(f) for f in F]
    out = []
    # the station scene: last long run of station frames
    st = [i for i, c in enumerate(C) if c == "station"]
    ride = [i for i, c in enumerate(C) if c == "ride"]
    if not st:
        return [(False, "phases_captured", "no station scene captured")], C
    s_end = st[-1]
    b0 = next((i for i in range(s_end + 1, len(C)) if C[i] == "black"), None)
    tr = next((i for i in range((b0 or s_end) + 1, len(C)) if C[i] == "train"), None)
    seq = []
    for c in C[(ride[0] if ride else 0):(tr + 12 if tr else len(C))]:
        if not seq or seq[-1][0] != c: seq.append([c, 1])
        else: seq[-1][1] += 1
    sq = " ".join(f"{c}x{n}" for c, n in seq)
    phases = len(ride) >= 5 and len(st) >= 5 and b0 is not None and tr is not None
    out.append((phases, "phases_captured_ride_station_black_train", f"ride frames {len(ride)}, station frames {len(st)}, black after station at {b0}, train scene at {tr}; sequence from the ride: {sq}"))
    gap = list(range(b0, tr)) if (b0 is not None and tr is not None) else []
    school = [i for i in gap if C[i] == "school"]
    out.append((phases and not school, "no_school_map_or_hud_between_station_black_and_train", f"{len(school)} school/HUD frames between the black after the station and the train scene {school[:8]}; sequence: {sq}"))
    # GGD-477 train start: after the last station frame, the next frame must be the opaque black (the bridge starts covered),
    # so no city (or school) frame may come between the station and the first opaque black; the black must be captured.
    b1 = next((i for i in range(s_end + 1, len(C)) if C[i] == "black"), None)
    between = list(range(s_end + 1, b1)) if b1 is not None else list(range(s_end + 1, len(C)))
    bad = [(i, C[i]) for i in between if C[i] != "black"]
    out.append((b1 is not None and b1 == s_end + 1, "black_right_after_station_no_city_before_black",
                f"last station frame {s_end}, first opaque black after it {b1}; {len(bad)} frames between {bad[:8]}"))
    # info: the earlier black before the ride (toPickup), reported only
    fb = next((i for i, c in enumerate(C) if c == "black"), None)
    pre = [i for i in range(fb or 0, ride[0] if ride else 0) if C[i] == "school"] if fb is not None else []
    return out, C, sq, len(pre)

async def main():
    srv = socketserver.TCPServer(("127.0.0.1", 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    st = json.load(open(ROOT + "/tools/save_check/corpus/pub__ch1_done.json"))["storage"]
    js = "if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');" + "".join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in st.items()) + "}"
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(js)
        pg = await ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://127.0.0.1:{srv.server_address[1]}/index.html", wait_until="load", timeout=90000)
        await pg.wait_for_timeout(9000)
        await pg.locator("#btnStory").tap(); await pg.wait_for_timeout(2500)
        for k in range(14):
            loc = pg.locator("button.wnext", has_text="Nice!")
            if not await loc.count() or not await loc.first.is_visible(): break
            await loc.first.tap(); await pg.wait_for_timeout(1800)
        await pg.wait_for_timeout(1500)
        await pg.touchscreen.tap(359, 31); await pg.wait_for_timeout(1500)
        await pg.touchscreen.tap(316, 207); await pg.wait_for_timeout(2200)
        await pg.touchscreen.tap(195, 374); await pg.wait_for_timeout(1800)
        await pg.evaluate("() => { window.FFF_MB_DEMO = 1; }")
        frames = []; cdp = await ctx.new_cdp_session(pg)
        def onframe(params):
            frames.append(params["data"])
            asyncio.ensure_future(cdp.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]}))
        cdp.on("Page.screencastFrame", onframe)
        await cdp.send("Page.startScreencast", {"format": "jpeg", "quality": 80, "everyNthFrame": 2, "maxWidth": 390, "maxHeight": 844})
        await pg.get_by_text("Continue my save").first.tap()
        t0 = time.time(); brSeen = None
        while time.time() - t0 < 330:
            br = await pg.evaluate("() => !!document.getElementById('ch2TrainBridge')")
            if br and brSeen is None: brSeen = time.time()
            if brSeen and time.time() - brSeen > 4: break
            await pg.wait_for_timeout(40)
        await cdp.send("Page.stopScreencast")
        await b.close()
    paths = []
    for i, d in enumerate(frames):
        fn = f"{SD}/f{i:04d}.jpg"; open(fn, "wb").write(base64.b64decode(d)); paths.append(fn)
    if not paths:
        check(False, "frames_captured", "no frames captured")
    else:
        out, C, sq, pre = judge(paths)
        print(f"info: frames after the last station frame: " + " ".join(f"{i}:{c}" for i, c in enumerate(C) if 0 <= i - max([k for k, x in enumerate(C) if x == "station"] or [10**9]) <= 16), flush=True)
        print(f"{len(paths)} frames captured; sequence: {sq}", flush=True)
        print(f"info: school/HUD frames between the first black (before the ride, the pickup fade) and the ride: {pre} (reported only)", flush=True)
        for ok, name, detail in out: check(ok, name, detail)
    check(not errs, "no_pageerror", f"pageerrors {len(errs)}")
    print(f"SUMMARY: {sum(res)} PASS, {len(res)-sum(res)} FAIL")
    sys.exit(0 if all(res) else 1)
asyncio.run(main())
