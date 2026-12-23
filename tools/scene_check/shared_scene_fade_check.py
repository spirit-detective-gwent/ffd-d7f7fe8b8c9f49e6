#!/usr/bin/env python3
"""GGD-492 shared scene-change fade check (window.FFF_SCENE_FADE).

Real title screen (v6.7.7) -> title Settings (Version v6.7.7 / build v677) -> New Game writes a save ->
reload -> title -> Continue (as a player) -> live Chapter 1 world. Then the new reusable helper is called
from the page (it is not wired into any scene yet) and sampled every animation frame:
  computed veil opacity, real rendered pixels (Playwright screencast JPEGs, decoded), pointer-events,
  and what a touch in the middle of the screen would hit.
Cases: sync prepare; async prepare (~250 ms) + waitReady predicate; overlapping calls (queued);
prepare throws (veil must lift). Also: zero page errors, helper idle at load, intFade unchanged vs the base.
Runs at 390x844 and 375x667.  Usage: /workspace/pwenv/bin/python3 tools/scene_check/shared_scene_fade_check.py [--site DIR]
"""
import argparse, asyncio, base64, functools, http.server, io, json, os, socketserver, subprocess, sys, threading, time
from PIL import Image
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BASE_REF = "33e922503c5f180bd208eba21b7c9e2fad3b370f"  # origin/bot2/ring-enhance-restyle (v6.7.6), the branch point


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve(root):
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


SAMPLER = r"""() => {
  const S = window.__sff = { samples: [], marks: {}, running: false };
  const f = () => document.getElementById('sfad');
  S.mark = (k) => { S.marks[k] = performance.now(); };
  S.start = () => { S.samples = []; S.marks = {}; S.running = true; tick(); };
  S.stop = () => { S.running = false; };
  function tick() {
    if (!S.running) return;
    const v = f(), cs = v ? getComputedStyle(v) : null;
    S.samples.push({ t: performance.now(), op: cs ? parseFloat(cs.opacity) : -1, pe: cs ? cs.pointerEvents : '' });
    requestAnimationFrame(tick);
  }
  S.state = () => { const v = f(), cs = getComputedStyle(v); return { op: parseFloat(cs.opacity), pe: cs.pointerEvents, vis: cs.visibility, active: v.classList.contains('active'), busy: window.FFF_SCENE_FADE.busy() }; };
  return true;
}"""

HIT = "() => { const e = document.elementFromPoint(innerWidth/2, innerHeight/2); return e ? (e.id || String(e.className) || e.tagName) : null; }"


def frame_stats(jpeg_bytes):
    im = Image.open(io.BytesIO(jpeg_bytes)).convert("RGB")
    w, h = im.size
    px = im.load()
    n = 0; dark = 0
    step = 4
    for y in range(0, h, step):
        for x in range(0, w, step):
            r, g, b = px[x, y]
            n += 1
            if max(r, g, b) <= 12:
                dark += 1
    return {"dark": dark / n}


def last_before(samples, t):
    best = None
    for s in samples:
        if s["t"] <= t:
            best = s
        else:
            break
    return best


async def run_size(p, port, W, H, results):
    def rec(ok, name, detail=""):
        results.append((bool(ok), f"{W}x{H}", name, str(detail)))
        print(f"  [{'PASS' if ok else 'FAIL'}] {W}x{H} {name}" + (f" :: {detail}" if detail else ""), flush=True)

    browser = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    bctx = await browser.new_context(viewport={"width": W, "height": H}, is_mobile=True, has_touch=True, device_scale_factor=1)
    pg = await bctx.new_page()
    errs = []
    pg.on("pageerror", lambda e: errs.append("pageerror:" + str(e)[:200]))
    pg.on("console", lambda m: errs.append("console:" + m.text[:200]) if m.type == "error" else None)
    url = f"http://127.0.0.1:{port}/index.html"

    # ---- real title screen ----
    await pg.goto(url, wait_until="domcontentloaded")
    await pg.wait_for_selector("#title.on", timeout=60000)
    await pg.wait_for_timeout(3500)
    t = await pg.evaluate("""() => ({ tag: document.querySelector('#title .vtag').textContent.trim(), build: window.FFF_BUILD,
        title: !!document.querySelector('#title.on'), fade: typeof window.FFF_SCENE_FADE,
        idle: (() => { const c = getComputedStyle(document.getElementById('sfad')); return [c.opacity, c.pointerEvents, c.visibility]; })() })""")
    rec(t["title"] and t["tag"] == "v6.7.7" and t["build"] == "v677", "title_screen_shows_v6.7.7_build_v677", t)
    rec(t["fade"] == "function" and t["idle"][0] == "0" and t["idle"][1] == "none", "helper_present_and_idle_veil_hidden_no_pointer", t["idle"])

    # ---- Settings from the title ----
    await pg.tap("#btnSet")  # the first touch on the title only unlocks audio / lifts the start gate
    await pg.wait_for_timeout(800)
    if not await pg.evaluate("() => !!document.querySelector('#settings.on')"):
        await pg.tap("#btnSet")
    await pg.wait_for_timeout(1200)
    sv = await pg.evaluate("""() => { const vis = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
        return { on: !!document.querySelector('#settings.on'), v: [...document.querySelectorAll('.set-ver')].filter(vis).map(e => e.textContent.trim()) }; }""")
    rec(sv["on"] and any(x.startswith("Version v6.7.7 · build v677") for x in sv["v"]), "settings_shows_Version_v6.7.7_build_v677", sv)
    await pg.tap("#settings .ph-back")
    await pg.wait_for_timeout(1000)
    rec(await pg.evaluate("() => !!document.querySelector('#title.on')"), "back_to_title_from_settings")

    # ---- a Chapter 1 save (intro finished) in this browser, reload -> title -> Continue, as a player ----
    save = json.load(open(os.path.join(ROOT, "tools", "alleycat", "save_c1.json")))
    await pg.evaluate("(c) => localStorage.setItem('fff_world', c)", json.dumps(save))
    await pg.goto(url, wait_until="domcontentloaded")
    await pg.wait_for_timeout(4500)
    st = await pg.evaluate("() => ({ title: !!document.querySelector('#title.on'), cont: !document.getElementById('btnStory').disabled, tag: document.querySelector('#title .vtag').textContent.trim() })")
    rec(st["title"] and st["cont"] and st["tag"] == "v6.7.7", "reload_lands_on_title_v6.7.7_with_Continue_enabled", st)
    await pg.tap("#btnStory")
    await pg.wait_for_timeout(900)
    if not await pg.evaluate("() => !!document.querySelector('#world.on')"):
        await pg.tap("#btnStory")  # first touch on the title only lifts the start gate
    await pg.wait_for_timeout(4000)
    w = await pg.evaluate("() => ({ world: !!document.querySelector('#world.on'), title: !!document.querySelector('#title.on'), intro: !!document.querySelector('.fff-silintro canvas') })")
    rec(w["world"] and not w["title"], "continue_loads_real_game_world", w)

    # ---- frame sampler (rAF) + screencast (real rendered pixels) ----
    await pg.evaluate(SAMPLER)
    cdp = await bctx.new_cdp_session(pg)
    shots = []

    def on_frame(params):
        shots.append((time.monotonic(), base64.b64decode(params["data"])))
        asyncio.ensure_future(cdp.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]}))
    cdp.on("Page.screencastFrame", on_frame)

    async def run_case(js_call):
        shots.clear()
        await cdp.send("Page.startScreencast", {"format": "jpeg", "quality": 80, "everyNthFrame": 1})
        await pg.wait_for_timeout(300)
        t_wall0 = time.monotonic()
        t_perf0 = await pg.evaluate("() => performance.now()")
        await pg.evaluate("() => __sff.start()")
        call = asyncio.ensure_future(pg.evaluate(js_call))
        during = None
        for _ in range(120):
            if call.done():
                break
            st = await pg.evaluate("() => __sff.state()")
            if st["active"] and st["op"] > 0.5:
                during = dict(st)
                during["hit"] = await pg.evaluate(HIT)
                break
            await pg.wait_for_timeout(15)
        res = await call
        await pg.wait_for_timeout(500)
        await pg.evaluate("() => __sff.stop()")
        await cdp.send("Page.stopScreencast")
        await pg.wait_for_timeout(200)
        post = await pg.evaluate("() => __sff.state()")
        post["hit"] = await pg.evaluate(HIT)
        data = await pg.evaluate("() => ({ s: __sff.samples, m: __sff.marks })")
        frames = []
        for tw, bts in list(shots):
            st = frame_stats(bts)
            st["t"] = t_perf0 + (tw - t_wall0) * 1000.0
            frames.append(st)
        c = {"res": res, "during": during, "post": post, "samples": data["s"], "marks": data["m"], "frames": frames}
        return derive(c)

    def derive(c):
        smp, m = c["samples"], c["marks"]
        pa = m.get("prepareStart")
        cov = None
        for s in smp:
            if pa is not None and s["t"] > pa:
                break
            if s["op"] >= 0.999:
                cov = s["t"]; break
        m["covered"] = cov
        anchor = m.get("readyDone") or m.get("prepareEnd") or pa
        lift = None
        for s in smp:
            if anchor is not None and s["t"] >= anchor and s["op"] < 0.999:
                lift = s["t"]; break
        if lift is not None:
            last_full = None
            for s in smp:
                if s["t"] < lift and s["op"] >= 0.999:
                    last_full = s["t"]
            m["lift"] = last_full if last_full is not None else lift
        else:
            m["lift"] = None
        return c

    def check_main(name, c):
        m, smp, fr = c["marks"], c["samples"], c["frames"]
        pa = m.get("prepareStart")
        s_at = last_before(smp, pa) if pa is not None else None
        cov, lift = m.get("covered"), m.get("lift")
        lg = c["res"].get("log", {}) if isinstance(c["res"], dict) else {}
        rec(pa is not None and s_at is not None and s_at["op"] >= 0.999, f"{name}_a_veil_computed_fully_opaque_before_prepare",
            {"opacityAtPrepare": s_at and s_at["op"], "coveredBy": lg.get("coveredBy")})
        before = [f for f in fr if pa is not None and cov is not None and cov - 5 <= f["t"] <= pa]
        mn = min((f["dark"] for f in before), default=-1)
        rec(before and mn >= 0.995, f"{name}_a_rendered_pixels_black_before_prepare", {"frames": len(before), "minDarkFraction": round(mn, 4), "screencastFrames": len(fr)})
        inside = [s for s in smp if pa is not None and lift is not None and pa <= s["t"] <= lift]
        min_op = min((s["op"] for s in inside), default=-1)
        fin = [f for f in fr if pa is not None and lift is not None and pa - 5 <= f["t"] <= lift]
        mn_d = min((f["dark"] for f in fin), default=-1)
        rec(inside and min_op >= 0.999, f"{name}_b_veil_stays_opaque_through_prepare_until_lift", {"samples": len(inside), "minOpacity": min_op})
        rec(fin and mn_d >= 0.995, f"{name}_b_rendered_pixels_stay_black_until_lift", {"frames": len(fin), "minDarkFraction": round(mn_d, 4) if fin else None})
        post = c["post"]
        rec(post["op"] <= 0.001 and post["pe"] == "none" and not post["active"] and not post["busy"], f"{name}_c_veil_gone_and_pointer_events_none_after", post)
        tail = fr[-3:]
        rec(tail and max(f["dark"] for f in tail) < 0.9, f"{name}_c_rendered_scene_visible_after_lift", {"lastDark": [round(f["dark"], 3) for f in tail]})
        d = c["during"]
        rec(d is not None and d["pe"] == "auto" and d.get("hit") == "sfad", f"{name}_d_input_locked_by_veil_during_fade", d)
        rec(post["hit"] != "sfad", f"{name}_d_input_restored_after_fade", {"hitAfter": post["hit"]})
        rec(lg.get("coveredBy") == "transitionend" and lg.get("liftedBy") == "transitionend", f"{name}_both_transitions_confirmed_by_transitionend",
            {"coveredBy": lg.get("coveredBy"), "liftedBy": lg.get("liftedBy")})

    SYNC = """async () => { const S = __sff;
        return await window.FFF_SCENE_FADE({ label: 'sync', prepare: () => { S.mark('prepareStart'); S.mark('prepareEnd'); } }); }"""
    check_main("sync", await run_case(SYNC))

    ASYNC = """async () => { const S = __sff; let ready = false;
        return await window.FFF_SCENE_FADE({ label: 'async',
          prepare: async () => { S.mark('prepareStart'); await new Promise(r => setTimeout(r, 250)); S.mark('prepareEnd'); setTimeout(() => { ready = true; }, 200); },
          waitReady: () => { if (ready) { if (!S.marks.readyDone) S.mark('readyDone'); return true; } return false; } }); }"""
    c2 = await run_case(ASYNC)
    check_main("async_prepare_waitReady", c2)
    lg = c2["res"].get("log", {})
    rec(lg.get("ready") == "predicate", "async_prepare_waitReady_predicate_was_awaited", lg.get("ready"))
    pa, pe_ = c2["marks"].get("prepareStart"), c2["marks"].get("prepareEnd")
    rd, lift = c2["marks"].get("readyDone"), c2["marks"].get("lift")
    rec(pa and pe_ and pe_ - pa >= 240, "async_prepare_really_took_about_250ms", pa and pe_ and round(pe_ - pa))
    rec(rd and lift and lift >= rd, "async_veil_held_until_waitReady_true", {"readyDone": rd, "lift": lift})

    OVER = """async () => { const S = __sff; const order = [];
        const a = window.FFF_SCENE_FADE({ label: 'A', prepare: async () => { S.mark('prepareStart'); order.push('A-start'); await new Promise(r => setTimeout(r, 300)); order.push('A-end'); S.mark('prepareEnd'); } });
        await new Promise(r => setTimeout(r, 60));
        const b = window.FFF_SCENE_FADE({ label: 'B', prepare: () => { order.push('B'); S.marks.bOp = window.FFF_SCENE_FADE.opacity(); } });
        const ra = await a, rb = await b; return [ra, rb, order]; }"""
    c3 = await run_case(OVER)
    rr = c3["res"]
    order = rr[2]
    rec(order == ["A-start", "A-end", "B"] and rr[1]["log"].get("queued") is True, "overlap_second_call_queued_until_first_finished", {"order": order, "queuedFlag": rr[1]["log"].get("queued")})
    rec(rr[0]["ok"] and rr[1]["ok"], "overlap_both_calls_resolved_ok")
    post = c3["post"]
    rec(post["op"] <= 0.001 and post["pe"] == "none" and not post["busy"], "overlap_veil_clean_after_both", post)
    bop = c3["marks"].get("bOp")
    rec(bop is not None and bop >= 0.999, "overlap_B_prepare_ran_only_when_fully_covered", {"opacityAtBPrepare": bop})
    # no frame where B's work happened while visible: samples between A prepare start and end fully opaque
    m = c3["marks"]
    seg = [s for s in c3["samples"] if m.get("prepareStart") and m.get("prepareEnd") and m["prepareStart"] <= s["t"] <= m["prepareEnd"]]
    rec(seg and min(s["op"] for s in seg) >= 0.999, "overlap_A_prepare_fully_covered", {"min": seg and min(s["op"] for s in seg)})

    ERR = """async () => { const S = __sff; const out = await window.FFF_SCENE_FADE({ label: 'throw', prepare: async () => { S.mark('prepareStart'); await new Promise(r => setTimeout(r, 150)); S.mark('prepareEnd'); throw new Error('scene prepare failed (test)'); } });
        return { ok: out.ok, error: String(out.error && out.error.message || out.error), log: out.log }; }"""
    c4 = await run_case(ERR)
    r4 = c4["res"]
    rec(r4["ok"] is False and "scene prepare failed" in r4["error"], "throw_in_prepare_reported_in_result", r4["error"])
    pa = c4["marks"].get("prepareStart")
    s_at = last_before(c4["samples"], pa) if pa else None
    rec(s_at is not None and s_at["op"] >= 0.999, "throw_prepare_still_started_only_when_covered", s_at and s_at["op"])
    post = c4["post"]
    rec(post["op"] <= 0.001 and post["pe"] == "none" and not post["active"] and not post["busy"], "throw_e_veil_lifted_and_reset_after_error", post)
    tail = c4["frames"][-3:]
    rec(tail and max(f["dark"] for f in tail) < 0.9, "throw_e_rendered_scene_visible_after_error", [round(f["dark"], 3) for f in tail])
    rec(post["hit"] != "sfad", "throw_e_input_restored_after_error", post["hit"])

    r5 = await pg.evaluate("""async () => { const out = await window.FFF_SCENE_FADE(() => { throw new Error('sync boom'); }); return { ok: out.ok }; }""")
    await pg.wait_for_timeout(300)
    st5 = await pg.evaluate("() => __sff.state()")
    rec(r5["ok"] is False and st5["op"] <= 0.001 and st5["pe"] == "none" and not st5["active"], "throw_sync_prepare_function_form_also_cleans_up", st5)
    r6 = await pg.evaluate("""async () => { const out = await window.FFF_SCENE_FADE({ prepare: () => {}, waitReady: () => { throw new Error('ready boom'); } }); return { ok: out.ok }; }""")
    await pg.wait_for_timeout(300)
    st6 = await pg.evaluate("() => __sff.state()")
    rec(r6["ok"] is False and st6["op"] <= 0.001 and st6["pe"] == "none" and not st6["active"], "throw_in_waitReady_also_cleans_up", st6)

    alive = await pg.evaluate("() => !!document.querySelector('#world.on')")
    rec(alive, "world_still_showing_after_all_fade_cases")
    rec(len(errs) == 0, "zero_js_page_errors", errs[:5])
    await browser.close()


def intfade_unchanged(site):
    try:
        base = subprocess.run(["git", "-C", site, "show", f"{BASE_REF}:index.html"], capture_output=True, text=True, check=True).stdout
    except Exception as e:
        return None, f"base unavailable: {e}"
    cur = open(os.path.join(site, "index.html"), encoding="utf-8").read()

    def block(s):
        i = s.index("function intFade(mid, done)")
        j = s.index("function doorHold(reveal)", i)
        k = s.index("#wifade{")
        return s[i:j] + s[k:s.index("\n", s.index("#wifade.on", k))]
    same = block(base) == block(cur)
    diff = subprocess.run(["git", "-C", site, "diff", "--unified=0", BASE_REF, "--", "index.html"], capture_output=True, text=True).stdout
    removed = [l for l in diff.splitlines() if l.startswith("-") and not l.startswith("---")]
    only_version = all(("v6.7.6" in l or "v676" in l) for l in removed)
    return (same and only_version), {"intFade_and_wifade_identical": same, "removed_lines": len(removed), "removed_only_version_strings": only_version}


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=ROOT)
    a = ap.parse_args()
    srv, port = serve(a.site)
    results = []
    async with async_playwright() as p:
        for W, H in ((390, 844), (375, 667)):
            print(f"== {W}x{H} ==", flush=True)
            await run_size(p, port, W, H, results)
    ok, det = intfade_unchanged(a.site)
    results.append((bool(ok), "static", "existing_intFade_wifade_unchanged_only_version_lines_changed", str(det)))
    print(f"  [{'PASS' if ok else 'FAIL'}] static existing_intFade_wifade_unchanged_only_version_lines_changed :: {det}")
    for W, H in ((390, 844), (375, 667)):
        rs = [r for r in results if r[1] == f"{W}x{H}"]
        print(f"{W}x{H}: {sum(r[0] for r in rs)} PASS / {sum(not r[0] for r in rs)} FAIL")
    print(f"TOTAL: {sum(r[0] for r in results)} PASS / {sum(not r[0] for r in results)} FAIL")
    srv.shutdown()
    sys.exit(0 if all(r[0] for r in results) else 1)

asyncio.run(main())
