#!/usr/bin/env python3
"""GGD-477: second-train boarding (playPlatformBoard) against the approved design /workspace/approved-designs/second_train_boarding/SPEC.md.
Reached through the real Chapter 1 route (bike chase -> station -> Ban -> second train boarding), at 390x844 and 375x667.
Sizes are read from the canvas draw calls (sprite/train drawImage, door panel and track-bed fillRect); positions from the scene's
own per-frame samples (FFF_CH2_INTRO.state().platBoardSamples) and the talk box DOM rects; frames by CDP screencast.
usage: python3 gg290_boarding_check.py [ROOT]   env BD_SIZES=390x844,375x667  BD_TAG=run  BD_OLD_LEN='{"390x844": 2320}'"""
import re, sys, os, time, json, asyncio, threading, socketserver, http.server, base64, io
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", ".."))
OUT = os.environ.get("BD_OUT", "/workspace/hotfix477/items_a_e/board")
TAG = os.environ.get("BD_TAG", "run")
sys.path.insert(0, "/workspace/wt-hotfix-pr72-visuals/tools/scene_check")
from sclib import skipall, J, HUSH
from playwright.async_api import async_playwright
from PIL import Image
import numpy as np
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s,*a): pass
res = []
def check(ok, name, detail):
    res.append(bool(ok)); print(("PASS " if ok else "FAIL ") + name + " :: " + detail, flush=True)
REC = r"""() => { window.__rec = [];
  const rect = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [+r.left.toFixed(1), +r.top.toFixed(1), +r.width.toFixed(1), +r.height.toFixed(1)]; };
  (function tick(){ try {
    const pb = document.getElementById('ch2PlatBoard'), br = document.getElementById('ch2TrainBridge'); const H = window.__H;
    const e = { t: performance.now(), pb: !!pb, br: !!br, ph: FFF_CH2_INTRO.state().phase, stn: H ? H.ph : null };
    if (pb) { const d = pb.querySelector('.pb-dlg'), sh = pb.querySelector('.pb-shout'); const pt = d ? d.querySelector('.pt2') : null;
      e.dlg = !!d; e.dlgOn = d ? d.classList.contains('on') : null; e.dlgOp = d ? +(+getComputedStyle(d).opacity).toFixed(3) : null; e.dlgRect = rect(d); e.ptRect = rect(pt);
      e.dlgPE = d ? getComputedStyle(d).pointerEvents : null; e.pbShout = !!sh;
      e.shoutOp = sh ? +(+getComputedStyle(sh).opacity).toFixed(3) : null;
      const S = FFF_CH2_INTRO.state().platBoardSamples; e.s = S && S.length ? S[S.length-1] : null; }
    if (br) { const dl = br.querySelector('.tb-door.l'); let dx = null; if (dl) { const m = getComputedStyle(dl).transform; const p = m && m !== 'none' ? m.match(/matrix\(([^)]+)\)/) : null; dx = p ? +(+p[1].split(',')[4]).toFixed(1) : 0; } e.doorX = dx; }
    window.__rec.push(e);
  } catch(err) { window.__recErr = String(err); }
  requestAnimationFrame(tick); })(); }"""
HOOK = r"""() => { window.__draws = [];
  const P = CanvasRenderingContext2D.prototype, od = P.drawImage;
  P.drawImage = function () { try { const cv = this.canvas; const pb = cv.closest && cv.closest('#ch2PlatBoard'); const H = window.__H;
    const inStn = H && H.cv === cv && H.ph === 'platform';
    if ((pb || inStn) && arguments.length >= 5) { const a = arguments; const im = a[0]; const src = (im.src || '').split('/').slice(-1)[0];
      window.__draws.push({ t: performance.now(), where: pb ? 'board' : 'stn', src, sy: this.getTransform().d, dx: a.length >= 9 ? a[5] : a[1], dy: a.length >= 9 ? a[6] : a[2], dw: a.length >= 9 ? a[7] : a[3], dh: a.length >= 9 ? a[8] : a[4] }); } } catch (e) {}
    return od.apply(this, arguments); };
  const ofr = P.fillRect;
  P.fillRect = function (x, y, w, h) { try { const cv = this.canvas; if (cv.closest && cv.closest('#ch2PlatBoard')) { const f = String(this.fillStyle);
      if (f === '#5a627c' || f === '#2b2934') window.__draws.push({ t: performance.now(), where: 'board', src: 'fill' + f, dx: x, dy: y, dw: w, dh: h }); } } catch (e) {}
    return ofr.apply(this, arguments); }; }"""
async def run(b, vw, vh, taps):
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
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(900)
    await skipall(pg); await J(pg, HUSH)
    await pg.evaluate("""() => { const S = FFF_DISTRICT.station, orig = S.play; S.play = function (o) { const h = orig.call(this, o); window.__H = h; return h; }; }""")
    await pg.evaluate(REC); await pg.evaluate(HOOK)
    await J(pg, "root.FFF_NO_TUT=1; root.FFF_SKIP_C2_TRANS=0; root.FFF_SKIP_C2_CINE=0; W._c2SkipCine=0; SAVE.chapter=1; SAVE.ch1=0; SAVE.gouki=1; SAVE.intro=1; if (SAVE.c2 && SAVE.c2.e) SAVE.c2.e.arrive=0; W.ch2IntroArc=1; root.FFF_MB_DEMO=1; window.__stDbg=[]; window.FFF_BIKE.start(function(){ window.__bikeDone=1; window.__ev('sotaKbKeyItem')(); window.__ev('fadeBlack')(window.__ev('sotaShrineOff'), window.__ev('chapterCard')); }, {handoff:1}); 1")
    frames = []; cdp = await ctx.new_cdp_session(pg); started = False
    def onframe(params):
        frames.append((params["metadata"].get("timestamp"), params["data"]))
        asyncio.ensure_future(cdp.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]}))
    cdp.on("Page.screencastFrame", onframe)
    t0 = time.time(); pbSeen = None; tapped = []
    while time.time() - t0 < 280:
        st = await pg.evaluate("() => ({ stn: window.__H ? window.__H.ph : null, pb: !!document.getElementById('ch2PlatBoard') })")
        if st["stn"] == "platform" and not started:
            await cdp.send("Page.startScreencast", {"format": "png", "everyNthFrame": 1, "maxWidth": vw, "maxHeight": vh}); started = True
        if st["pb"] and pbSeen is None: pbSeen = time.time()
        if taps and pbSeen and 0.3 < time.time() - pbSeen < 2.2:
            await pg.touchscreen.tap(vw/2, vh*0.8); tapped.append(round((time.time()-pbSeen)*1000)); await pg.wait_for_timeout(250)
        if pbSeen and time.time() - pbSeen > 6: break
        await pg.wait_for_timeout(25)
    if started: await cdp.send("Page.stopScreencast")
    rec = await pg.evaluate("() => window.__rec"); draws = await pg.evaluate("() => window.__draws")
    samples = await pg.evaluate("() => FFF_CH2_INTRO.state().platBoardSamples")
    off = await pg.evaluate("() => performance.timeOrigin")
    await ctx.close(); srv.shutdown()
    fr = sorted([(ts*1000-off, base64.b64decode(d)) for ts, d in frames if ts])
    return rec, draws, samples, fr, errs, tapped
def analyse(rec, draws, samples, fr, vw, vh, tag, tapped, errs):
    S = vw / 390.0; platY = vh * 0.44; doorX = vw * 0.54
    pb = [e for e in rec if e["pb"]]
    if not pb or not samples:
        check(False, f"boarding_seen_{tag}", "boarding scene not reached"); return None
    t0 = pb[0]["t"]
    brs = [e for e in rec if e["br"] and e["t"] > t0]
    tbr = brs[0]["t"] if brs else None
    bd = [d for d in draws if d["where"] == "board"]
    out = {}
    # sizes
    ryo = [d["dh"] for d in bd if d["src"].startswith("ryo_jog")]; aoi = [d["dh"] for d in bd if d["src"].startswith("aoi_jog")]
    stn = [d["dh"] * (d.get("sy") or 1) for d in draws if d["where"] == "stn" and (d["src"].startswith("ryo_") or d["src"].startswith("aoi_"))]  # station canvas is scaled by u = vw/390
    train = [d for d in bd if d["src"].startswith("bike_ch2_train")]
    panels = [d for d in bd if d["src"] == "fill#5a627c"]
    bed = [d for d in bd if d["src"] == "fill#2b2934"]
    stnH = max(set(round(x, 2) for x in stn), key=lambda v: stn.count(round(v, 2)) and stn.count(v)) if stn else None
    stnHs = sorted(set(round(x, 2) for x in stn))
    out["sizes"] = {"ryo": sorted(set(round(x, 2) for x in ryo)), "aoi": sorted(set(round(x, 2) for x in aoi)), "first_platform": stnHs,
                     "train_h": round(train[0]["dh"], 2) if train else None, "train_top": round(train[0]["dy"], 2) if train else None,
                     "train_bottom": round(train[0]["dy"] + train[0]["dh"], 2) if train else None,
                     "panel": (round(panels[0]["dw"], 2), round(panels[0]["dh"], 2)) if panels else None,
                     "panel_top": round(panels[0]["dy"], 2) if panels else None, "panel_bottom": round(panels[0]["dy"] + panels[0]["dh"], 2) if panels else None,
                     "bed_top": round(bed[0]["dy"], 2) if bed else None}
    z = out["sizes"]; want = 74.84 * S
    fp_ok = bool(stnHs) and all(abs(x - want) <= 0.05 for x in stnHs)
    ok = ryo and aoi and all(abs(x - want) <= 0.05 for x in ryo + aoi) and fp_ok
    check(ok, f"character_sizes_match_first_platform_{tag}", f"boarding Ryo {z['ryo']} Aoi {z['aoi']}; first platform Ryo/Aoi {stnHs}; standard 74.84*S = {want:.2f}")
    door_w = None
    if panels:
        left = min(panels, key=lambda d: d["dx"]); right = max(panels, key=lambda d: d["dx"])
        door_l = left["dx"] + left["dw"]; door_r = right["dx"]; door_w = door_r - door_l
    z["door_w"] = round(door_w, 2) if door_w else None
    ok = (train and abs(train[0]["dh"] - 109.32 * S) <= 0.05 and abs(train[0]["dy"] + train[0]["dh"] - platY) <= 0.6
          and panels and abs(panels[0]["dw"] - 16 * S) <= 0.05 and abs(panels[0]["dh"] - 80 * S) <= 0.05 and abs(door_w - 40 * S) <= 0.1
          and abs(z["panel_bottom"] - (platY - 6 * S)) <= 0.6 and bed and abs(bed[0]["dy"] - (platY - 18)) <= 0.6)
    check(bool(ok), f"train_door_sizes_{tag}", f"train h {z['train_h']} (want {109.32*S:.2f}), top {z['train_top']}, bottom {z['train_bottom']} (platY {platY:.2f}); door {z['door_w']} x {z['panel'][1] if panels else None} (want {40*S:.2f} x {80*S:.2f}); panels {z['panel'][0] if panels else None} wide (want {16*S:.2f}); sill {z['panel_bottom']} (want {platY - 6*S:.2f}); track bed top {z['bed_top']} (want {platY-18:.2f})")
    # end points
    last = samples[-1]
    er = (doorX + 5 * S, platY - 8 * S); ea = (doorX - 6 * S, platY - 14 * S)
    out["end"] = {"ryo": (last["ryo"]["x"], last["ryo"]["y"]), "aoi": (last["aoi"]["x"], last["aoi"]["y"]), "want_ryo": tuple(round(v, 2) for v in er), "want_aoi": tuple(round(v, 2) for v in ea)}
    ok = abs(last["ryo"]["x"] - er[0]) <= 0.6 and abs(last["ryo"]["y"] - er[1]) <= 0.6 and abs(last["aoi"]["x"] - ea[0]) <= 0.6 and abs(last["aoi"]["y"] - ea[1]) <= 0.6
    check(ok, f"end_points_{tag}", f"Ryo {out['end']['ryo']} (want {out['end']['want_ryo']}), Aoi {out['end']['aoi']} (want {out['end']['want_aoi']}); Ryo in front: {last['ryo']['y'] > last['aoi']['y']}")
    # inside doorway before doors move: last boarding frame before the bridge; bodies from the drawn cells (visible body ~0.3 of cell width each side)
    sill = platY - 6 * S
    inside = None
    if panels and tbr:
        rw = 19 * S / 2; aw = 22 * S / 2
        r_ok = last["ryo"]["x"] - rw >= door_l - 0.5 and last["ryo"]["x"] + rw <= door_r + 0.5 and last["ryo"]["y"] <= sill + 0.5 and last["ryo"]["y"] - 66 * S >= z["panel_top"] - 0.5
        a_ok = last["aoi"]["x"] - aw >= door_l - 0.5 and last["aoi"]["x"] + aw <= door_r + 0.5 and last["aoi"]["y"] <= sill + 0.5 and last["aoi"]["y"] - 66 * S >= z["panel_top"] - 0.5
        moves = [e for e in brs if e.get("doorX") is not None and e["doorX"] > -200]
        inside = (r_ok, a_ok)
        check(r_ok and a_ok, f"both_inside_doorway_before_doors_move_{tag}", f"door opening x {door_l:.1f}-{door_r:.1f}, top {z['panel_top']}, sill {sill:.2f}; Ryo body x {last['ryo']['x']-rw:.1f}-{last['ryo']['x']+rw:.1f} feet {last['ryo']['y']}: {r_ok}; Aoi body x {last['aoi']['x']-aw:.1f}-{last['aoi']['x']+aw:.1f} feet {last['aoi']['y']}: {a_ok}; bridge doors start moving at {round(moves[0]['t']-t0) if moves else None} ms")
    # talk box
    on = [e for e in pb if e.get("dlgOn")]
    vis = [e for e in pb if (e.get("dlgOp") or 0) > 0.05]
    shout = any(e.get("pbShout") for e in pb)
    ton = round(on[0]["t"] - t0) if on else None
    toff = round(on[-1]["t"] - t0) if on else None
    gone = None
    if on:
        aft = [e for e in pb if e["t"] > on[-1]["t"] and (e.get("dlgOp") or 0) <= 0.05]
        gone = round(aft[0]["t"] - t0) if aft else None
    old_shout_on = [round(e["t"] - t0) for e in pb if (e.get("shoutOp") or 0) > 0.05]
    out["talk"] = {"on_ms": ton, "off_ms": toff, "faded_ms": gone, "pb_shout": shout, "old_caption_visible": (old_shout_on[0], old_shout_on[-1]) if old_shout_on else None}
    doors_move = tbr - t0 if tbr else None
    check(ton is not None and 1100 <= ton <= 1230 and toff is not None and 2020 <= toff <= 2140 and gone is not None and tbr is not None and gone < doors_move + 5,
          f"talk_box_timing_{tag}", f"on at {ton} ms (want 1150), off class at {toff} ms (want 2080), fully faded at {gone} ms; bridge (doors) starts {round(doors_move) if doors_move else None} ms" + (f"; old .pb-shout visible {out['talk']['old_caption_visible']}" if old_shout_on else ""))
    # overlap while visible
    ov = []; nvis = 0
    for e in vis:
        s = e.get("s")
        if not s: continue
        nvis += 1
        boxes = [r for r in (e.get("dlgRect"), e.get("ptRect")) if r and r[2] > 0]
        for who, half in (("ryo", 19 * S / 2 + 3 * S), ("aoi", 22 * S / 2 + 3 * S)):
            x, y = s[who]["x"], s[who]["y"]; hgt = 74.84 * S
            bx = (x - half, y - hgt, x + half, y + 2)
            for r in boxes:
                if bx[0] < r[0] + r[2] and bx[2] > r[0] and bx[1] < r[1] + r[3] and bx[3] > r[1]:
                    ov.append((round(e["t"] - t0), who))
    pe = set(e.get("dlgPE") for e in pb if e.get("dlg"))
    out["overlap"] = {"visible_frames": nvis, "overlaps": ov[:5], "n": len(ov), "pointer_events": sorted(str(x) for x in pe)}
    check(nvis > 0 and not ov, f"talk_box_never_overlaps_actors_{tag}", f"visible frames {nvis}, overlaps {len(ov)} {ov[:3]}; pointer-events {sorted(str(x) for x in pe)}")
    check(not shout, f"no_pb_shout_{tag}", f".pb-shout element present: {shout}" + (f"; visible {out['talk']['old_caption_visible']} ms" if old_shout_on else ""))
    # run length: boarding element shown -> bridge start
    ln = round(tbr - t0) if tbr else None
    old = json.loads(os.environ.get("BD_OLD_LEN", "{}")).get(tag)
    out["len_ms"] = ln; out["taps"] = tapped
    ok = ln is not None and (abs(ln - old) <= 120 if old else True)
    check(ok, f"run_length{'_with_taps' if tapped else ''}_{tag}", f"boarding start -> bridge start {ln} ms" + (f"; old code {old} ms" if old else "") + (f"; taps at {tapped} ms" if tapped else ""))
    check(not errs, f"no_pageerror_{tag}", f"pageerrors {errs[:2]}")
    # stills
    if tbr:
        i = max(i for i, (t, _) in enumerate(fr) if t < tbr - 5)
        open(f"{OUT}/{TAG}_{tag}_end.png", "wb").write(fr[i][1])
    if on:
        tm = (on[0]["t"] + on[-1]["t"]) / 2
        i = min(range(len(fr)), key=lambda i: abs(fr[i][0] - tm))
        open(f"{OUT}/{TAG}_{tag}_talk.png", "wb").write(fr[i][1])
    return out
async def main():
    sizes = [tuple(map(int, s.split("x"))) for s in os.environ.get("BD_SIZES", "390x844,375x667").split(",")]
    summary = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        for vw, vh in sizes:
            tag = f"{vw}x{vh}"
            rec, draws, samples, fr, errs, tapped = await run(b, vw, vh, False)
            summary[tag] = analyse(rec, draws, samples, fr, vw, vh, tag, [], errs)
            rec, draws, samples, fr, errs, tapped = await run(b, vw, vh, True)
            pb = [e for e in rec if e["pb"]]; brs = [e for e in rec if e["br"] and pb and e["t"] > pb[0]["t"]]
            ln = round(brs[0]["t"] - pb[0]["t"]) if pb and brs else None
            base = summary[tag]["len_ms"] if summary.get(tag) else None
            pbshout = any(e.get("pbShout") for e in pb)
            check(ln is not None and base is not None and abs(ln - base) <= 120 and len(tapped) >= 3, f"taps_do_not_pause_or_skip_{tag}",
                  f"with {len(tapped)} taps at {tapped} ms: boarding start -> bridge start {ln} ms; without taps {base} ms")
            summary[tag + "_taps"] = {"len_ms": ln, "taps": tapped}
        await b.close()
    json.dump(summary, open(f"{OUT}/BD_summary_{TAG}.json", "w"), indent=1)
    print(f"SUMMARY: {sum(res)} PASS, {len(res)-sum(res)} FAIL")
asyncio.run(main())
