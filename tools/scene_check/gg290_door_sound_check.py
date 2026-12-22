#!/usr/bin/env python3
"""GGD-477 item E: Chapter 1 station platform, 'doors' ending - approved slide-only door sound.

Design: origin/bot1/subway-door-sound @ 18209e9f, docs/design/subway_door_sound/SPEC.md (with the user's change:
start 1.05 s after arrival on the scene clock, not setTimeout).

For 'doors' (caught the train), bond paths balanced / fierce / strategic, 390x844 and 375x667, reached the way a
player does (Chapter 1 -> chase autopilot -> station):
  1. ch2_platform_door_slide is packed in ASSETS.snd, not in VAR, and 'door' / 'exit' are not repointed
  2. it plays exactly once, through AUDIO.play, gain 0.562
  3. it starts about 1.05 s after arrival (chime), doors still start closing at 1.1 s, and the sound's
     "doors meet" (0.55 s into the file) lands as the doors finish closing (1.6 s after arrival)
  4. the old synth thunk (square 110 Hz + sine 70 Hz) is not played in this branch
  5. with the sound switch off (AUDIO sfx off) the slide is not played
Usage: python3 tools/scene_check/gg290_door_sound_check.py [--quick]
"""
import asyncio, json, os, re, sys, threading, time, http.server, socketserver
sys.dont_write_bytecode = True
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from sclib import skipall, J, HUSH

class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a):
        pass

def start_server():
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), Quiet)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, httpd.server_address[1]

HOOK = r"""() => { window.__au = []; window.__osc = []; window.__door = [];
  const AP = Object.getPrototypeOf(AUDIO);
  if (!AUDIO.__wrapped) { const op = AUDIO.play.bind(AUDIO);
    AUDIO.play = function (n, o) { const r = op(n, o); window.__au.push({ n: n, gain: o && o.gain, t: performance.now(), r: r, sfxOn: !!(AUDIO.st && AUDIO.st.sfxOn) }); return r; };
    AUDIO.__wrapped = 1; }
  if (!window.__srcWrapped) { window.__src = []; const cs = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (w) { try { window.__src.push({ t: performance.now(), d: this.buffer ? +this.buffer.duration.toFixed(3) : null }); } catch (e) {} return cs.apply(this, arguments); };
    window.__srcWrapped = 1; }
  if (!window.__oscWrapped) { const co = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (w) { try { window.__osc.push({ t: performance.now(), f: this.frequency.value, type: this.type }); } catch (e) {} return co.apply(this, arguments); };
    window.__oscWrapped = 1; }
  const S = FFF_DISTRICT.station, orig = S.play;
  S.play = function (o) { const h = orig.call(this, o); window.__H = h; return h; };
  (function tick() { try { const H = window.__H; if (H && H.ph === 'platform') { const L = {}; (window.__stDbg || []).forEach(e => { if (e[7] === 'platform') L[e[0]] = e; });
      window.__door.push({ t: performance.now(), pt: H.t, door: H.tr.door, arr: H.a || 0, cl: H.cl || 0, ds: H.ds || 0 }); } } catch (e) {}
    requestAnimationFrame(tick); })();
}"""

def static_checks():
    html = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    res = {}
    res["packed"] = '"ch2_platform_door_slide":"data:audio/mpeg;base64,' in html
    m = re.search(r"\bVAR\s*=\s*\{", html)
    var_txt = html[m.start():m.start() + 6000] if m else ""
    res["notInVar"] = "ch2_platform_door_slide" not in var_txt
    res["doorMapping"] = "VAR.door = ['exit']" in html
    # the packed bytes equal the design mp3
    import base64, hashlib
    mm = re.search(r'"ch2_platform_door_slide":"data:audio/mpeg;base64,([^"]+)"', html)
    design = "/workspace/hotfix477/items_a_e/design_door/ch2_platform_door_slide.mp3"
    res["bytesMatchDesign"] = bool(mm) and os.path.isfile(design) and base64.b64decode(mm.group(1)) == open(design, "rb").read()
    return res

async def _wait(pg):
    t0 = time.time()
    while time.time() - t0 < 240:
        st = await pg.evaluate("() => { const H = window.__H; return H ? { ph: H.ph, done: H.done, cl: H.cl || 0, pt: H.t } : null; }")
        if st and st["ph"] == "platform" and st["cl"] and st["pt"] - st["cl"] > 2.5:
            break
        if st and st["done"]:
            break
        await pg.wait_for_timeout(100)

async def run_case(browser, url, path, vp, muted=False):
    ctx = await browser.new_context(viewport={"width": vp[0], "height": vp[1]}, has_touch=True, is_mobile=True)
    pg = await ctx.new_page()
    raw = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    hook = raw.replace("var W = { guards: [], paused: false", "root.__ev=function(s){return eval(s)};var W = { guards: [], paused: false", 1)
    async def rt(route):
        await route.fulfill(body=hook, content_type="text/html")
    await pg.route(re.compile(r"^http://127\.0\.0\.1:\d+/index\.html"), rt)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(url, wait_until="load", timeout=90000)
    await pg.wait_for_timeout(600)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(900)
    await skipall(pg)
    await J(pg, HUSH)
    await pg.evaluate(HOOK)
    mute_state = None
    if muted:
        mute_state = await pg.evaluate("""() => { try { const AU = window.AUDIO; if (AU.st) { AU.st.sfxOn = false; } return AU.st ? AU.st.sfxOn : null; } catch (e) { return 'err ' + e; } }""")
    if os.environ.get("DOOR_DIRECT") == "1":
        await pg.evaluate("() => { window.__stDbg = []; window.FFF_DISTRICT.station.play({ kind: 'doors' }); }")
        await _wait(pg)
        data = await pg.evaluate("() => ({ au: window.__au, osc: window.__osc, src: window.__src, door: window.__door, caught: window.__H ? window.__H.caught : null })")
        await ctx.close()
        return data, errs, mute_state
    await J(pg, "root.FFF_NO_TUT=1; SAVE.bond = SAVE.bond || {}; SAVE.bond.path = '" + path + "'; SAVE.chapter=1; SAVE.ch1=0; SAVE.gouki=1; SAVE.intro=1; if (SAVE.c2 && SAVE.c2.e) SAVE.c2.e.arrive=0; W.ch2IntroArc=1; root.FFF_MB_DEMO=1; window.__stDbg=[]; window.FFF_BIKE.start(function(){ window.__bikeDone=1; }, {handoff:1}); 1")
    t0 = time.time()
    while time.time() - t0 < 240:
        st = await pg.evaluate("() => { const H = window.__H; return H ? { ph: H.ph, done: H.done, cl: H.cl || 0, pt: H.t } : null; }")
        if st and st["ph"] == "platform" and st["cl"] and st["pt"] - st["cl"] > 2.5:
            break
        if st and st["done"]:
            break
        await pg.wait_for_timeout(100)
    data = await pg.evaluate("() => ({ au: window.__au, osc: window.__osc, src: window.__src, door: window.__door, caught: window.__H ? window.__H.caught : null })")
    await ctx.close()
    return data, errs, mute_state

def analyse(data, muted):
    fails = []
    door = data["door"]
    out = {"caught": data["caught"], "muted": muted}
    if not door:
        return out, ["no platform samples"]
    arr = next((e for e in door if e["arr"]), None)
    cl = next((e for e in door if e["cl"]), None)
    closed = next((e for e in door if e["cl"] and e["door"] <= 0.001), None)
    if not arr or not cl:
        return out, ["arrival or door close not seen"]
    t_arr = arr["t"] - (arr["pt"] - arr["arr"]) * 1000  # wall time of arrival
    slides = [a for a in data["au"] if a["n"] == "ch2_platform_door_slide"]
    # AUDIO.play returns false when the clip is still decoding; it then starts from the decode callback.
    # Count actual sound starts: AudioBufferSourceNode.start with the slide's buffer (~0.836 s).
    played = [x for x in (data.get("src") or []) if x["d"] is not None and abs(x["d"] - 0.836) < 0.04 and x["t"] >= t_arr - 500]
    out["playReturned"] = [a["r"] for a in slides]
    out["srcDurations"] = sorted(set(x["d"] for x in (data.get("src") or []) if x["t"] >= t_arr - 500), key=lambda v: (v is None, v))
    out["slideCalls"] = len(slides)
    out["slidePlayed"] = len(played)
    out["gains"] = sorted(set(a["gain"] for a in slides))
    # old thunk: square osc at 110 Hz followed by sine 70 Hz within 60 ms
    osc = data["osc"]
    thunks = []
    for i, o in enumerate(osc):
        if o["type"] == "square" and abs(o["f"] - 110) < 0.5:
            if any(p["type"] == "sine" and abs(p["f"] - 70) < 0.5 and 0 <= p["t"] - o["t"] < 80 for p in osc[i + 1:i + 4]):
                thunks.append(round(o["t"] - t_arr, 1))
    out["thunks"] = thunks
    if thunks:
        fails.append(f"old thunk played {len(thunks)}x (ms from arrival {thunks})")
    out["doorStartAfterArrivalS"] = round(cl["pt"] - arr["arr"], 3)
    if closed:
        out["doorsClosedAfterArrivalS"] = round(closed["pt"] - arr["arr"], 3)
    if not (1.08 <= cl["pt"] - arr["arr"] <= 1.2):
        fails.append(f"doors started {cl['pt'] - arr['arr']:.3f}s after arrival, expected 1.1s")
    if muted:
        if played:
            fails.append(f"sound switch off but slide played {len(played)}x")
        return out, fails
    if len(slides) != 1 or len(played) != 1:
        fails.append(f"slide called {len(slides)}x, played {len(played)}x, expected exactly once")
    if slides and any(abs((a["gain"] or 0) - 0.562) > 1e-6 for a in slides):
        fails.append(f"gain {out['gains']} != 0.562")
    if slides:
        st_after = (slides[0]["t"] - t_arr) / 1000
        out["slideStartAfterArrivalS"] = round(st_after, 3)
        if not (1.03 <= st_after <= 1.12):
            fails.append(f"slide started {st_after:.3f}s after arrival, expected ~1.05s")
        if closed:
            meet = st_after + 0.55
            close_t = closed["pt"] - arr["arr"]
            out["doorsMeetVsDoorsClosedS"] = round(meet - close_t, 3)
            if abs(meet - close_t) > 0.07:
                fails.append(f"'doors meet' at {meet:.3f}s vs doors closed at {close_t:.3f}s after arrival")
    return out, fails

async def main():
    quick = "--quick" in sys.argv
    st = static_checks()
    st_ok = all(st.values())
    print(f"[{'PASS' if st_ok else 'FAIL'}] door_sound_static_packed_not_in_var_door_mapping_unchanged -- {json.dumps(st)}", flush=True)
    npass, nfail = int(st_ok), int(not st_ok)
    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/index.html"
    paths = ["balanced"] if quick else ["balanced", "fierce", "strategic"]
    vps = [(390, 844)] if quick else [(390, 844), (375, 667)]
    cases = [(p, v, False) for p in paths for v in vps] + [("balanced", (390, 844), True)]
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True, args=["--autoplay-policy=no-user-gesture-required"])
            for path, vp, muted in cases:
                data, errs, mute_state = await run_case(browser, url, path, vp, muted)
                out, fails = analyse(data, muted)
                if muted:
                    out["sfxOnAfterMute"] = mute_state
                if errs:
                    fails.append(f"page errors {errs[:2]}")
                ok = not fails
                npass += ok; nfail += (not ok)
                name = f"door_sound_doors_{path}_{vp[0]}x{vp[1]}" + ("_sound_off" if muted else "")
                print(f"[{'PASS' if ok else 'FAIL'}] {name} -- {json.dumps(out)}" + (f" FAILS: {fails}" if fails else ""), flush=True)
            await browser.close()
    finally:
        httpd.shutdown()
    print(f"SUMMARY: {npass} PASS, {nfail} FAIL", flush=True)
    sys.exit(0 if nfail == 0 else 1)

if __name__ == "__main__":
    asyncio.run(main())
