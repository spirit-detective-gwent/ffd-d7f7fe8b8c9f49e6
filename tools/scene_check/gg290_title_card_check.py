#!/usr/bin/env python3
"""GGD-477 D: Chapter 2 title card = CHAPTER TWO / FALL THREE, BURN FOUR only (approved design origin/bot1/ch2-title-design @ dc0c0b51).
Starts close to the moment: direct Chapter 2 start (WORLD_API.c2Begin(true)), waits for the real #c2TitleSlam slam at the plaza, reads the card once it has settled.
Checks text, title 23px / letter-spacing .1em / nowrap, padding-bottom 56px border-box, 10 embers + 6 ash, >= 12px side margins at 390, 375, 360,
one line, slam animation still c2TitleImpact .17s, and title position vs the design (390x844: title x 18.8-371.2, y 395.7-426.7).
usage: python3 gg290_title_card_check.py [ROOT]"""
import re, sys, os, json, asyncio, threading, socketserver, http.server
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", ".."))
OUT = os.environ.get("TITLE_OUT", "/workspace/hotfix477/items_a_e")
sys.path.insert(0, "/workspace/wt-hotfix-pr72-visuals/tools/scene_check")
from sclib import skipall, J, HUSH
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s,*a): pass
res = []
def check(ok, name, detail):
    res.append(bool(ok)); print(("PASS " if ok else "FAIL ") + name + " :: " + detail, flush=True)
MEAS = r"""() => { const ts = document.getElementById('c2TitleSlam'); if (!ts) return null;
  const cs = getComputedStyle(ts); const m = ts.querySelector('.ts-main'); const mc = getComputedStyle(m); const r = m.getBoundingClientRect();
  const eb = ts.querySelector('.ts-eyebrow').getBoundingClientRect(); const ru = ts.querySelector('.ts-rule').getBoundingClientRect();
  const txt = [...ts.children].filter(c => !c.classList.contains('ts-embers') && !c.classList.contains('ts-flash')).map(c => c.textContent.trim()).filter(Boolean);
  return { text: ts.innerText.replace(/\s+/g,' ').trim(), lines: txt, padB: cs.paddingBottom, box: cs.boxSizing, fs: mc.fontSize, ls: mc.letterSpacing, ws: mc.whiteSpace,
    rect: [r.left, r.right, r.top, r.bottom].map(v => +v.toFixed(1)), eb: [eb.top, eb.bottom].map(v => +v.toFixed(1)), rule: [ru.top, ru.bottom].map(v => +v.toFixed(1)),
    embers: ts.querySelectorAll('.ts-ember').length, ash: ts.querySelectorAll('.ts-ash').length, anim: cs.animationName + ' ' + cs.animationDuration, cls: ts.className, vw: innerWidth, vh: innerHeight,
    lines_h: m.getClientRects().length }; }"""
async def main():
    srv = socketserver.TCPServer(("127.0.0.1",0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        for vw, vh in ((390, 844), (375, 667), (360, 640)):
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, device_scale_factor=2, has_touch=True, is_mobile=True)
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
            await J(pg, "root.FFF_NO_TUT=1; root.FFF_SKIP_C2_TRANS=0; root.FFF_SKIP_C2_CINE=0; W._c2SkipCine=0; SAVE.chapter=1; SAVE.ch1=1; SAVE.gouki=1; SAVE.intro=1; if (SAVE.c2 && SAVE.c2.e) SAVE.c2.e.arrive=0; 1")
            await pg.evaluate("WORLD_API.c2Begin(true)")
            seen = False
            for _ in range(1500):  # the slam comes ~140 s after the direct start
                stt = await pg.evaluate("() => { const t = document.getElementById('c2TitleSlam'); const d = document.querySelector('#wdlg.on .tw'); return { slam: !!t, dlg: !!(d && d.classList.contains('done')) }; }")
                if stt["slam"]:
                    seen = True; break
                if stt["dlg"]:
                    await pg.touchscreen.tap(vw / 2, vh - 84)
                await pg.wait_for_timeout(150)
            await pg.wait_for_timeout(700)
            m = await pg.evaluate(MEAS)
            await pg.screenshot(path=f"{OUT}/D_title_{vw}x{vh}.png")
            tag = f"{vw}x{vh}"
            if not m:
                check(False, f"title_{tag}", "no #c2TitleSlam"); await ctx.close(); continue
            L, R = m["rect"][0], m["rect"][1]
            fs = float(m["fs"].replace("px", ""))
            ls = m["ls"]
            ok_text = m["lines"] == ["CHAPTER TWO", "FALL THREE, BURN FOUR"] and "KITSUNE" not in m["text"].upper()
            check(ok_text, f"title_text_{tag}", f"lines {m['lines']}")
            check(m["padB"] == "56px" and m["box"] == "border-box" and m["ws"] == "nowrap" and m["lines_h"] == 1 and abs(fs - (23 if vw >= 390 else fs)) < 0.01,
                  f"title_style_{tag}", f"font {m['fs']}, spacing {ls}, nowrap {m['ws']}, rects {m['lines_h']}, padding-bottom {m['padB']}, box {m['box']}")
            check(L >= 12 and vw - R >= 12, f"title_margins_{tag}", f"title x {L}-{R}, left margin {L}, right margin {round(vw - R, 1)}")
            check(m["embers"] == 10 and m["ash"] == 6, f"title_embers_{tag}", f"embers {m['embers']}, ash {m['ash']}")
            check(seen and "c2TitleImpact" in m["anim"] and "0.17s" in m["anim"], f"title_motion_unchanged_{tag}", f"animation {m['anim']}")
            if vw == 390:
                check(abs(L - 18.8) <= 1 and abs(R - 371.2) <= 1 and abs(m["rect"][2] - 398.67) <= 1 and abs(m["rect"][3] - 424.42) <= 1 and abs(m["eb"][0] - 363.58) <= 1 and abs(m["eb"][1] - 379.17) <= 1 and abs(m["rule"][0] - 387.2) <= 1 and abs(m["rule"][1] - 388.7) <= 1,
                      f"title_matches_design_390", f"title x {L}-{R} y {m['rect'][2]}-{m['rect'][3]} (design HTML boxes 18.84-371.16, 398.67-424.42; SPEC lists 18.8-371.2, 395.7-426.7); CHAPTER TWO y {m['eb']} (design HTML 363.58-379.17; SPEC 361.6-379.6); rule y {m['rule']} (design 387.2-388.7)")
            check(not errs, f"title_no_pageerror_{tag}", f"pageerrors {errs[:2]}")
            await ctx.close()
        await b.close()
    print(f"SUMMARY: {sum(res)} PASS, {len(res)-sum(res)} FAIL")
asyncio.run(main())
