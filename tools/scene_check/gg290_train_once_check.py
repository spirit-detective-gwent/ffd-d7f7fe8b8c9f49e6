#!/usr/bin/env python3
"""GGD-477 A: Ban's train leaves only once, on the REAL Chapter 1 route (the bike chase -> station, as a player reaches it),
so the district art (train image, station atlas) is loaded the way it is in play.
usage: python3 gg290_train_once_check.py [ROOT]    env A_SIZES=390x844,375x667  A_TAG=run
Doors ('platform' grade) checks, per size:
  - the train image and station atlas are loaded, and the train is drawn on screen in the first visible platform frame after
    Ban's close-up (lavender train-body pixels in the train band; the unloaded direct start shows only the dusk sky there);
  - in that frame the train's distance and speed match its own departure curve v = 20 + 60 a^2, x = 20 a + 20 a^3, at
    a = 0.616 s (the close-up's pull-away from u = 0.78 of 2.8 s) + time from the departure start (close-up hand-back) to this frame;
  - the train is further along than in the last frame before the close-up, only moves one way, and starts moving only once;
  - it keeps moving through +600 ms.
Times from the close-up start are reported: departure sound, train off view, scene end, first closing line."""
import re, sys, os, time, json, asyncio, threading, socketserver, http.server, base64
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", ".."))
OUT = os.environ.get("A_OUT", "/workspace/hotfix477/items_a_e/A_real")
TAG = os.environ.get("A_TAG", "run")
sys.path.insert(0, "/workspace/wt-hotfix-pr72-visuals/tools/scene_check")
from sclib import skipall, J, HUSH
from playwright.async_api import async_playwright
from PIL import Image
import numpy as np, io
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s,*a): pass
REC = r"""() => { window.__rec = []; window.__snd = []; window.__dlg = [];
  try { const P = AudioBufferSourceNode.prototype; if (!P.__hs) { P.__hs = 1; const os_ = P.start;
    P.start = function () { let n = null; try { n = this.buffer ? this.buffer.duration : null; } catch (e) {}
      let nm = null; try { const bufs = root.AUDIO && AUDIO.st && AUDIO.st.buf; if (bufs) for (const k in bufs) if (bufs[k] === this.buffer) nm = k; } catch (e) {}
      window.__snd.push({ t: performance.now(), dur: n == null ? null : +n.toFixed(3), name: nm }); return os_.apply(this, arguments); }; } } catch (e) {}
  new MutationObserver(() => { const d = document.getElementById('wdlg'); if (d && /\bon\b/.test(d.className)) { const tx = d.innerText.trim(); const L = window.__dlg; if (!L.length || L[L.length-1].tx !== tx) L.push({ t: performance.now(), tx }); } })
    .observe(document.body, { attributes: true, childList: true, subtree: true, characterData: true });
  (function tick(){ try { const H = window.__H; const bw = document.getElementById('ch2BanWin');
    const I = (window.FFF_DISTRICT && FFF_DISTRICT.img) || {}; const ok = im => im && (im.complete ? im.naturalWidth > 0 : im.width > 0);
    if (H) window.__rec.push({ t: performance.now(), ph: H.ph, trx: H.tr ? H.tr.x : null, v: H.tr ? H.tr.v : null, dep: H.dep || 0, end: H.end || 0, done: H.done,
      bw: !!bw, trainLoaded: !!ok(I.train), stationLoaded: !!ok(I.station) });
  } catch(e) {}
  requestAnimationFrame(tick); })(); }"""
res = []
def check(ok, name, detail):
    res.append(bool(ok)); print(("PASS " if ok else "FAIL ") + name + " :: " + detail, flush=True)
def curve(a):
    a = min(a, 2.0)
    return 20*a + 20*a**3, min(260, 20 + 60*a*a)
def lavender(png, vw, vh):
    a = np.asarray(Image.open(io.BytesIO(png)).convert("RGB")).astype(int)
    sx, sy = a.shape[1] / 390.0, a.shape[0] / 844.0
    band = a[int(156*sy):int(200*sy), int(10*sx):int(380*sx)]
    m = (band[:,:,2] > band[:,:,0] + 20) & (band[:,:,2] > 110) & (band[:,:,0] > 70) & (band[:,:,0] < 170)
    return int(m.sum())
async def run(b, vw, vh, tag):
    srv = socketserver.TCPServer(("127.0.0.1",0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
    ctx = await b.new_context(viewport={"width": vw, "height": vh}, device_scale_factor=1, has_touch=True, is_mobile=True)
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
    await pg.evaluate("""() => { const S = FFF_DISTRICT.station, orig = S.play; S.play = function (o) { const h = orig.call(this, o); window.__H = h; window.__kind = o.kind; return h; }; }""")
    await pg.evaluate(REC)
    await J(pg, "root.FFF_NO_TUT=1; root.FFF_SKIP_C2_TRANS=0; root.FFF_SKIP_C2_CINE=0; W._c2SkipCine=0; SAVE.chapter=1; SAVE.ch1=0; SAVE.gouki=1; SAVE.intro=1; if (SAVE.c2 && SAVE.c2.e) SAVE.c2.e.arrive=0; W.ch2IntroArc=1; root.FFF_MB_DEMO=1; window.__stDbg=[]; window.FFF_BIKE.start(function(){ window.__bikeDone=1; window.__ev('sotaKbKeyItem')(); window.__ev('fadeBlack')(window.__ev('sotaShrineOff'), window.__ev('chapterCard')); }, {handoff:1}); 1")
    frames = []; cdp = await ctx.new_cdp_session(pg); started = False
    def onframe(params):
        frames.append((params["metadata"].get("timestamp"), params["data"]))
        asyncio.ensure_future(cdp.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]}))
    cdp.on("Page.screencastFrame", onframe)
    t0 = time.time(); doneAt = None
    while time.time() - t0 < 260:
        st = await pg.evaluate("() => ({ ph: window.__H ? window.__H.ph : null, done: window.__H ? window.__H.done : null })")
        if st["ph"] == "platform" and not started:
            await cdp.send("Page.startScreencast", {"format": "png", "everyNthFrame": 1, "maxWidth": vw, "maxHeight": vh}); started = True
        if st["done"] and doneAt is None: doneAt = time.time()
        if doneAt and time.time() - doneAt > 9: break
        await pg.wait_for_timeout(25)
    if started: await cdp.send("Page.stopScreencast")
    rec = await pg.evaluate("() => window.__rec"); snd = await pg.evaluate("() => window.__snd"); dlg = await pg.evaluate("() => window.__dlg")
    kind = await pg.evaluate("() => window.__kind")
    off = await pg.evaluate("() => performance.timeOrigin")
    await ctx.close(); srv.shutdown()
    fr = sorted([(ts*1000-off, base64.b64decode(d)) for ts, d in frames if ts])
    return rec, snd, dlg, kind, fr, errs
def bright(png):
    return float(np.asarray(Image.open(io.BytesIO(png)).convert("L")).astype(int).mean())
async def main():
    sizes = [tuple(map(int, s.split("x"))) for s in os.environ.get("A_SIZES", "390x844,375x667").split(",")]
    summary = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        for vw, vh in sizes:
            tag = f"{vw}x{vh}"
            rec, snd, dlg, kind, fr, errs = await run(b, vw, vh, tag)
            R = [e for e in rec if e.get("trx") is not None]
            bw = [e for e in R if e["bw"]]
            if not bw or not fr:
                check(False, f"closeup_seen_{tag}", f"close-up not observed (kind {kind})"); continue
            tc = bw[0]["t"]; tgone = bw[-1]["t"]
            i0 = R.index(bw[0]); pre = R[i0-1]
            # screencast frames: first visible platform frame after the close-up (overlay gone and picture bright again)
            def near(t): return min(R, key=lambda e: abs(e["t"] - t))
            vis = [(t, d) for t, d in fr if t > tgone - 50 and bright(d) > 80 and not near(t)["bw"]]
            if not vis:
                check(False, f"first_visible_after_{tag}", "no visible platform frame after the close-up"); continue
            tv, dv = vis[0]; fv = near(tv)
            lav = lavender(dv, vw, vh)
            open(f"{OUT}/chk_{TAG}_{tag}_first_visible.png", "wb").write(dv)
            later = near(tv + 600)
            check(fv["trainLoaded"] and fv["stationLoaded"] and lav >= 3000, f"train_loaded_and_drawn_first_visible_{tag}",
                  f"kind {kind}; train image loaded {fv['trainLoaded']}, station atlas loaded {fv['stationLoaded']}; lavender train-body px in train band {lav} (need >= 3000)")
            dep0 = [e for e in R if e["dep"]][0]["t"]  # the moment the close-up hands back and the departure starts (the overlay is removed 300 ms later)
            a = 0.616 + (tv - dep0) / 1000
            cd, cvv = curve(a)
            dist = -(fv["trx"] + 766.95); spd = -fv["v"]
            check(abs(dist - cd) <= 3.0 and abs(spd - cvv) <= 6.0, f"first_visible_matches_departure_curve_{tag}",
                  f"moved {dist:.2f} px, v {spd:.2f}; curve at a={a:.3f} s: {cd:.2f} px, v {cvv:.2f}")
            after = [e for e in R if e["t"] >= fv["t"]]
            back = sum(1 for i in range(1, len(after)) if after[i]["trx"] > after[i-1]["trx"] + 0.01)
            starts = sum(1 for i in range(1, len(R)) if abs(R[i-1]["v"] or 0) < 0.01 and abs(R[i]["v"] or 0) > 0.01)
            pred = -(pre["trx"] + 766.95)
            check(dist > pred + 15 and later["trx"] < fv["trx"] - 5 and back == 0 and starts == 1, f"further_along_and_still_moving_{tag}",
                  f"moved before close-up {pred:.2f} px, first visible {dist:.2f} px, +600 ms {-(later['trx']+766.95):.2f} px (v {-later['v']:.1f}); backward frames {back}, starts {starts}")
            dep = [e for e in R if e["dep"]]
            en = [e for e in R if e["end"]]; dn = [e for e in R if e["done"]]
            dsnd = [s for s in snd if dep and s["t"] >= dep[0]["t"] - 30]
            first_line = [x for x in dlg if dn and x["t"] >= dn[0]["t"] - 200]
            tm = {"departure_starts_ms": round(dep[0]["t"] - tc) if dep else None,
                  "sounds_after_departure": [(round(s["t"] - tc), s["name"], s["dur"]) for s in dsnd][:8],
                  "train_off_view_ms": round(en[0]["t"] - tc) if en else None,
                  "scene_end_ms": round(dn[0]["t"] - tc) if dn else None,
                  "first_closing_line_ms": round(first_line[0]["t"] - tc) if first_line else None,
                  "lines": [(round(x["t"] - tc), x["tx"].replace("\n", " ")[:70]) for x in dlg if x["t"] > tc],
                  "pageerrors": len(errs)}
            print(f"TIMES {tag} :: " + json.dumps(tm, ensure_ascii=False), flush=True)
            summary[tag] = tm
        await b.close()
    json.dump(summary, open(f"{OUT}/A_check_{TAG}.json", "w"), indent=1, ensure_ascii=False)
    print(f"SUMMARY: {sum(res)} PASS, {len(res)-sum(res)} FAIL")
asyncio.run(main())
