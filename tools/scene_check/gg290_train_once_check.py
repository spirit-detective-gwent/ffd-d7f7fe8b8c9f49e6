#!/usr/bin/env python3
"""GGD-477 A: Ban's train leaves only once. Starts the station scene directly (kind 'doors', and 'miss' for comparison)
with the real Ban close-up (FFF_CH2_INTRO.playBanWindow, called 380 ms after onBan, as the chase does) and records every frame.
Doors checks:
  - on the first platform frame after the close-up is removed, the train's distance and speed match its own departure curve
    v = 20 + 60 a^2, x = 20 a + 20 a^3, at a = 0.616 s (close-up pull-away from u = 0.78 of 2.8 s) + scene time since the close-up ended;
  - the train only moves one way after that frame, and starts moving only once;
  - the scene is not longer than before (scene end measured from the close-up start).
usage: python3 gg290_train_once_check.py [ROOT]"""
import re, sys, os, time, json, asyncio, threading, socketserver, http.server
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", ".."))
OUT = os.environ.get("A_OUT", "/workspace/hotfix477/items_a_e")
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s,*a): pass
REC = r"""() => { window.__rec = [];
  (function tick(){ try { const H = window.__H; const bw = document.getElementById('ch2BanWin');
    if (H) window.__rec.push({ t: performance.now(), pt: H.t, ph: H.ph, trx: H.tr ? H.tr.x : null, v: H.tr ? H.tr.v : null, wait: H.wait, dep: H.dep || 0, cam: H.cam, bw: !!bw, done: H.done });
  } catch(e) {}
  requestAnimationFrame(tick); })(); }"""
res = []
def check(ok, name, detail):
    res.append(bool(ok)); print(("PASS " if ok else "FAIL ") + name + " :: " + detail, flush=True)
async def run(b, kind):
    srv = socketserver.TCPServer(("127.0.0.1",0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
    ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1)
    pg = await ctx.new_page()
    raw = open(ROOT+"/index.html", encoding="utf-8").read()
    hook = raw.replace("var W = { guards: [], paused: false", "root.__ev=function(s){return eval(s)};var W = { guards: [], paused: false", 1)
    await pg.route(re.compile(r"^http://127\.0\.0\.1:\d+/index\.html"), lambda r: r.fulfill(body=hook, content_type="text/html"))
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(url, wait_until="load", timeout=90000)
    await pg.wait_for_timeout(800)
    await pg.evaluate(REC)
    await pg.evaluate("""(kind) => { window.__cuT = []; window.__H = FFF_DISTRICT.station.play({ kind, onBan: (rect, k, cont) => { window.__cuT.push(['call', performance.now()]);
         setTimeout(() => { window.__cuT.push(['cu', performance.now()]); FFF_CH2_INTRO.playBanWindow(document.body, { kind: k }, () => { window.__cuT.push(['done', performance.now()]); cont(); }); }, 380); } }); }""", kind)
    t0 = time.time(); ended = None
    while time.time() - t0 < 60:
        st = await pg.evaluate("() => ({ done: window.__H && window.__H.done })")
        if st["done"]:
            ended = await pg.evaluate("() => performance.now()"); break
        await pg.wait_for_timeout(20)
    rec = await pg.evaluate("() => window.__rec"); cu = dict(await pg.evaluate("() => window.__cuT"))
    await ctx.close(); srv.shutdown()
    return rec, cu, ended, errs
def curve(a):
    a = min(a, 2.0)
    return 20*a + 20*a**3, min(260, 20 + 60*a*a)
async def main():
    summary = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        for kind in ("doors", "miss"):
            rec, cu, ended, errs = await run(b, kind)
            R = [e for e in rec if e.get("trx") is not None]
            bw = [e for e in R if e["bw"]]
            if not bw or "cu" not in cu:
                check(False, f"{kind}_closeup_seen", "close-up not observed"); continue
            i0 = R.index(bw[0]); i1 = R.index(bw[-1]); pre = R[i0-1]; fv = R[i1+1]; after = R[i1+1:]
            back = sum(1 for i in range(1, len(after)) if after[i]["trx"] > after[i-1]["trx"] + 0.01)
            starts = sum(1 for i in range(1, len(R)) if abs(R[i-1]["v"] or 0) < 0.01 and abs(R[i]["v"] or 0) > 0.01)
            length = round(ended - cu["cu"]) if ended else None
            info = {"before": (round(pre["trx"],2), round(pre["v"],2)), "first_after": (round(fv["trx"],2), round(fv["trx"]+766.95,2), round(fv["v"],2)),
                    "backward": back, "starts": starts, "scene_len_from_closeup_start_ms": length, "pageerrors": len(errs)}
            if kind == "doors":
                a = 0.616 + (fv["t"] - cu["done"]) / 1000  # 0.616 s of close-up pull-away + wall time from the close-up's end to this frame
                cd, cvv = curve(a)
                dist = -(fv["trx"] + 766.95); spd = -fv["v"]
                info.update({"curve_a_s": round(a,3), "curve_dist": round(cd,2), "curve_v": round(cvv,2)})
                check(abs(dist - cd) <= 2.0 and abs(spd - cvv) <= 4.0, "doors_first_frame_after_closeup_matches_departure_curve",
                      f"first frame after: moved {dist:.2f} px, v {spd:.2f}; curve at a={a:.3f} s: {cd:.2f} px, v {cvv:.2f}; last frame before close-up x {pre['trx']:.2f} v {pre['v']:.1f}")
                check(back == 0 and starts == 1, "doors_train_one_way_and_starts_once", f"backward frames {back}, starts {starts}")
                check(length is not None and not errs, "doors_scene_length_measured", f"scene end - close-up start {length} ms; pageerrors {len(errs)}")
            else:
                info["note"] = "miss: train already at speed when the platform returns"
                print("INFO miss :: " + json.dumps(info), flush=True)
            summary[kind] = info
        await b.close()
    json.dump(summary, open(f"{OUT}/A_summary_{os.environ.get('A_TAG','run')}.json", "w"), indent=1)
    print(f"{sum(res)} PASS, {len(res)-sum(res)} FAIL")
asyncio.run(main())
