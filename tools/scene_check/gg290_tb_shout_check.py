#!/usr/bin/env python3
"""GGD-477: the gold "Next train - move!" caption (.tb-shout) is gone from the train bridge.
Reaches Chapter 2 as a player, opens the menu -> SETTINGS -> Reset game -> "Reset chapter" (Settings reset of Chapter Two,
which plays the direct train bridge), then records every frame of that bridge.
Checks: the caption element never exists and the text "Next train - move!" never appears on screen during the bridge;
the bridge length (added -> removed) matches the old code within 150 ms (old length passed in via env TB_OLD_LEN_MS, or
reported when not given).
usage: python3 gg290_tb_shout_check.py [ROOT]"""
import re, sys, os, time, json, asyncio, threading, socketserver, http.server, base64
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", ".."))
OUT = os.environ.get("TB_OUT", "/workspace/hotfix477/items_a_e/shout")
TAG = os.environ.get("TB_TAG", "run")
sys.path.insert(0, "/workspace/wt-hotfix-pr72-visuals/tools/scene_check")
from sclib import skipall, J, HUSH, drain
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s,*a): pass
res = []
def check(ok, name, detail):
    res.append(bool(ok)); print(("PASS " if ok else "FAIL ") + name + " :: " + detail, flush=True)
REC = r"""() => { window.__rec = []; window.__txt = [];
  new MutationObserver(ms => { for (const m of ms) {
    for (const n of m.addedNodes) if (n.id === 'ch2TrainBridge') window.__rec.push({ t: performance.now(), k: 'bridge_added' });
    for (const n of m.removedNodes) if (n.id === 'ch2TrainBridge') window.__rec.push({ t: performance.now(), k: 'bridge_removed' });
  } }).observe(document.body, { childList: true, subtree: true });
  (function tick(){ try {
    const br = document.getElementById('ch2TrainBridge');
    if (br) { const sh = br.querySelector('.tb-shout'); const vis = sh ? (getComputedStyle(sh).opacity > 0.05 && sh.getBoundingClientRect().width > 0) : false;
      const txt = document.body.innerText || '';
      window.__rec.push({ t: performance.now(), k: 'tick', shoutEl: !!sh, shoutVis: vis, txt: /Next train\s*[\u2014-]\s*move/.test(txt), shut: br.classList.contains('shut') }); }
    const pb = document.querySelector('#ch2PlatBoard .pb-shout'); if (pb && getComputedStyle(pb).opacity > 0.05) window.__pb = 1;
  } catch (e) {}
  requestAnimationFrame(tick); })(); }"""
FIND = "(sel, txt) => { const els = [...document.querySelectorAll(sel)].filter(e => e.offsetParent && (!txt || e.textContent.includes(txt))); if (!els.length) return null; const r = els[0].getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2, els[0].textContent.trim().slice(0,40)]; }"
async def tap_find(pg, sel, txt=None):
    c = await pg.evaluate("([s, t]) => (" + FIND + ")(s, t)", [sel, txt])
    if not c: return None
    await pg.touchscreen.tap(c[0], c[1]); return c
async def reach_live(pg):
    await pg.wait_for_timeout(6000)
    for k in range(70):
        await drain(pg, 10)
        d = await pg.evaluate("() => { const d = document.querySelector('#wdlg.on'); if (!d) return null; const r = d.getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2]; }")
        if d: await pg.touchscreen.tap(*d)
        await pg.wait_for_timeout(500)
        if await pg.evaluate("() => FFF_CH2_INTRO.state().phase") == "live_control" and not d: return True
    return False
async def main():
    srv = socketserver.TCPServer(("127.0.0.1",0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, has_touch=True, is_mobile=True)
        pg = await ctx.new_page()
        raw = open(ROOT+"/index.html", encoding="utf-8").read()
        hook = raw.replace("var W = { guards: [], paused: false", "root.__ev=function(s){return eval(s)};var W = { guards: [], paused: false", 1)
        await pg.route(re.compile(r"^http://127\.0\.0\.1:\d+/index\.html"), lambda r: r.fulfill(body=hook, content_type="text/html"))
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(url, wait_until="load", timeout=90000)
        await pg.wait_for_timeout(600)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(900)
        await skipall(pg); await J(pg, HUSH)
        await pg.evaluate("WORLD_API.c2Begin(true)")
        live = await reach_live(pg)
        steps = {"live_control": live}
        await pg.wait_for_timeout(1000)
        steps["menu"] = bool(await tap_find(pg, "#wMenu")); await pg.wait_for_timeout(800)
        steps["settings"] = bool(await tap_find(pg, "button, [data-a]", "SETTINGS")); await pg.wait_for_timeout(800)
        steps["reset_game"] = bool(await tap_find(pg, "#settings [data-a='reset']")); await pg.wait_for_timeout(800)
        await pg.evaluate(REC)
        frames = []; cdp = await ctx.new_cdp_session(pg)
        def onframe(params):
            frames.append((params["metadata"].get("timestamp"), params["data"]))
            asyncio.ensure_future(cdp.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]}))
        cdp.on("Page.screencastFrame", onframe)
        c = await tap_find(pg, "#settings [data-a='askyes']", "Reset chapter")
        steps["reset_chapter"] = c[2] if c else None
        if c: await cdp.send("Page.startScreencast", {"format": "png", "everyNthFrame": 1, "maxWidth": 390, "maxHeight": 844})
        t0 = time.time(); seen = None
        while time.time() - t0 < 40:
            st = await pg.evaluate("() => ({ br: !!document.getElementById('ch2TrainBridge'), n: window.__rec.filter(e => e.k === 'bridge_removed').length })")
            if st["br"] and seen is None: seen = time.time()
            if st["n"] and not st["br"]: await pg.wait_for_timeout(500); break
            await pg.wait_for_timeout(30)
        if c: await cdp.send("Page.stopScreencast")
        await pg.screenshot(path=f"{OUT}/{TAG}_after_bridge.png")
        rec = await pg.evaluate("() => window.__rec")
        off = await pg.evaluate("() => performance.timeOrigin")
        await b.close()
    fr = sorted([(ts*1000-off, d) for ts, d in frames if ts])
    for i, (t, d) in enumerate(fr): open(f"{OUT}/fr_{TAG}_{i:03d}.png", "wb").write(base64.b64decode(d))
    print("steps", json.dumps(steps), flush=True)
    add = [e for e in rec if e["k"] == "bridge_added"]; rem = [e for e in rec if e["k"] == "bridge_removed"]
    ticks = [e for e in rec if e["k"] == "tick"]
    if not steps.get("reset_chapter") or not add or not ticks:
        check(False, "reset_chapter_bridge_seen", f"steps {steps}; bridge added {len(add)}, ticks {len(ticks)}")
    else:
        el = sum(1 for e in ticks if e["shoutEl"]); vis = sum(1 for e in ticks if e["shoutVis"]); tx = sum(1 for e in ticks if e["txt"])
        check(el == 0 and tx == 0, "no_next_train_move_caption", f"bridge frames {len(ticks)}: .tb-shout present in {el}, visible in {vis}, text 'Next train - move!' on screen in {tx}")
        ln = round(rem[0]["t"] - add[0]["t"]) if rem else None
        old = os.environ.get("TB_OLD_LEN_MS")
        ok = ln is not None and (old is None or abs(ln - float(old)) <= 150)
        check(ok, "bridge_length_unchanged", f"bridge added -> removed {ln} ms" + (f"; old code {old} ms" if old else " (old code reference not given)"))
    check(not errs, "no_pageerror", f"pageerrors {errs[:2]}")
    print(f"SUMMARY: {sum(res)} PASS, {len(res)-sum(res)} FAIL")
asyncio.run(main())
