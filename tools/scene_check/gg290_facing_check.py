#!/usr/bin/env python3
"""GGD-477 C: Kitsune-Chuo arrival facing. Ryo and Aoi both face us (dir 0, drawn data-dir 0) from the first frame
after the black until they start walking, on both routes:
  direct: WORLD_API.c2Begin(true)
  story:  FFF_CH2_INTRO.transitionFromCh1(...) (the platform-boarding route), started close to the moment.
Also records black timing (tb-black .on added -> removed, and bridge lifetime) via MutationObserver, and the
positions when the bridge ends / the arrival cinematic places them again.
usage: python3 gg290_facing_check.py [ROOT]   env FACE_SIZES=390x844,375x667"""
import re, sys, os, json, asyncio, threading, socketserver, http.server, time
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", ".."))
OUT = os.environ.get("FACE_OUT", "/workspace/hotfix477/items_a_e")
sys.path.insert(0, "/workspace/wt-hotfix-pr72-visuals/tools/scene_check")
from sclib import skipall, J, HUSH
from playwright.async_api import async_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s,*a): pass
REC = r"""() => { window.__rec = []; window.__mut = [];
  const q = s => s ? { x: +s.x.toFixed(2), y: +s.y.toFixed(2), dir: s.dir, dd: s.el ? s.el.getAttribute('data-dir') : null } : null;
  new MutationObserver(ms => { for (const m of ms) { const el = m.target; const id = el.id || (el.className && String(el.className).indexOf('tb-black') >= 0 ? 'tb-black' : '');
      if (id === 'tb-black' || id === 'ch2TrainBridge') window.__mut.push({ t: performance.now(), id, cls: el.getAttribute('class'), attr: m.attributeName, added: m.type === 'childList' ? [...m.addedNodes].map(n => n.id || '').join(',') : null, removed: m.type === 'childList' ? [...m.removedNodes].map(n => n.id || '').join(',') : null }); } })
    .observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true, subtree: true });
  (function tick(){ try {
    const R = window.__ev('W.ryo'), A = window.__ev('W.aoi');
    const br = document.getElementById('ch2TrainBridge'), blk = br ? br.querySelector('.tb-black') : null;
    window.__rec.push({ t: performance.now(), ph: window.FFF_CH2_INTRO ? FFF_CH2_INTRO.state().phase : null, br: !!br,
      blkOp: blk ? +getComputedStyle(blk).opacity : null, blkOn: blk ? blk.classList.contains('on') : null, ryo: q(R), aoi: q(A) });
  } catch(e) {}
  requestAnimationFrame(tick); })(); }"""
res = []
def check(ok, name, detail):
    res.append(ok); print(("PASS " if ok else "FAIL ") + name + " :: " + detail, flush=True)
async def run(b, route, vw, vh):
    srv = socketserver.TCPServer(("127.0.0.1",0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html"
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
    await pg.evaluate(REC)
    if route == "story":
        await J(pg, "root.FFF_NO_TUT=1; root.FFF_SKIP_C2_TRANS=0; root.FFF_SKIP_C2_CINE=0; W._c2SkipCine=0; SAVE.chapter=1; SAVE.ch1=0; SAVE.gouki=1; SAVE.intro=1; if (SAVE.c2 && SAVE.c2.e) SAVE.c2.e.arrive=0; FFF_CH2_INTRO.transitionFromCh1(function(){}); 1")
    else:
        await J(pg, "root.FFF_NO_TUT=1; root.FFF_SKIP_C2_TRANS=0; root.FFF_SKIP_C2_CINE=0; W._c2SkipCine=0; SAVE.chapter=1; SAVE.ch1=1; SAVE.gouki=1; SAVE.intro=1; 1")
        await pg.evaluate("WORLD_API.c2Begin(true)")
    t0 = time.time(); shot = False
    while time.time() - t0 < 40:
        st = await pg.evaluate("() => ({ ph: FFF_CH2_INTRO.state().phase, br: !!document.getElementById('ch2TrainBridge'), blk: (() => { const b = document.querySelector('#ch2TrainBridge .tb-black'); return b ? b.classList.contains('on') : null; })() })")
        if st["br"] and st["blk"] is False and not shot:
            await pg.wait_for_timeout(60)
            await pg.screenshot(path=f"{OUT}/C_{route}_{vw}x{vh}_first_visible.png"); shot = True
        if st["ph"] == "plaza_arrival" and not st["br"]:
            await pg.wait_for_timeout(3500); break
        await pg.wait_for_timeout(40)
    rec = [e for e in await pg.evaluate("() => window.__rec") if e.get("ryo")]
    mut = await pg.evaluate("() => window.__mut")
    await ctx.close(); srv.shutdown()
    return rec, mut, errs
def analyse(rec, mut):
    bi = [i for i, e in enumerate(rec) if e["br"]]
    if not bi: return None
    seg = rec[max(0, bi[0]-2):]
    end = [i for i, e in enumerate(seg) if not e["br"] and i > 2]
    endi = end[0] if end else len(seg)-1
    onidx = [i for i in range(endi+1) if seg[i]["blkOn"]]
    fv = onidx[-1] + 1 if onidx else None
    hold = []
    if fv is not None:
        y0 = seg[fv]["ryo"]["y"]
        for e in seg[fv:]:
            if abs(e["ryo"]["y"] - y0) > 0.3: break
            hold.append(e)
    bad = [e for e in hold if not (e["ryo"]["dir"] == 0 and e["aoi"]["dir"] == 0 and e["ryo"]["dd"] == "0" and e["aoi"]["dd"] == "0")]
    tb = [m for m in mut if m["id"] == "tb-black" and m["attr"] == "class"]
    ons = [m["t"] for m in tb if "on" in (m["cls"] or "").split()]
    offs = [m["t"] for m in tb if "on" not in (m["cls"] or "").split()]
    tOn = ons[0] if ons else None
    tOff = next((t for t in offs if tOn is not None and t > tOn), None)
    bstart = next((m["t"] for m in mut if m["added"] and "ch2TrainBridge" in m["added"]), None)
    bend = next((m["t"] for m in mut if m["removed"] and "ch2TrainBridge" in m["removed"]), None)
    pre = seg[endi-1]; post = seg[endi] if endi < len(seg) else pre
    pos = {k: {"before_end": (pre[k]["x"], pre[k]["y"]), "after_end": (post[k]["x"], post[k]["y"]),
               "dx": round(post[k]["x"] - pre[k]["x"], 2), "dy": round(post[k]["y"] - pre[k]["y"], 2)} for k in ("ryo", "aoi")}
    # GGD-477 Aoi 2px: neither Ryo nor Aoi moves between the first visible frame and the arrival placement (bridge end)
    still = None
    if fv is not None:
        f0 = seg[fv]; moved = []
        for e in seg[fv:endi+1]:
            for k in ("ryo", "aoi"):
                if abs(e[k]["x"] - f0[k]["x"]) > 0.05 or abs(e[k]["y"] - f0[k]["y"]) > 0.05:
                    moved.append((k, round(e["t"] - f0["t"]), (f0[k]["x"], f0[k]["y"]), (e[k]["x"], e[k]["y"])))
        still = {"frames": endi + 1 - fv, "moved": moved[:4], "n_moved": len(moved),
                 "first": {k: (f0[k]["x"], f0[k]["y"]) for k in ("ryo", "aoi")},
                 "arrival": {k: (seg[endi][k]["x"], seg[endi][k]["y"]) for k in ("ryo", "aoi")}}
    return {"still": still, "first_visible": hold[0] if hold else None, "hold_frames": len(hold), "not_facing": len(bad),
            "bad": [(e["ryo"]["dir"], e["aoi"]["dir"]) for e in bad[:3]],
            "black_on_to_off_ms": round(tOff - tOn, 1) if tOn and tOff else None,
            "bridge_life_ms": round(bend - bstart, 1) if bstart and bend else None, "pos": pos}
async def main():
    sizes = [tuple(map(int, s.split("x"))) for s in os.environ.get("FACE_SIZES", "390x844,375x667").split(",")]
    summary = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True)
        for route in ("direct", "story"):
            for vw, vh in sizes:
                rec, mut, errs = await run(b, route, vw, vh)
                a = analyse(rec, mut)
                tag = f"{route}_{vw}x{vh}"
                summary[tag] = a
                if not a or not a["first_visible"]:
                    check(False, f"facing_{tag}", "bridge/black not observed"); continue
                fv = a["first_visible"]
                check(a["not_facing"] == 0 and not errs, f"facing_{tag}",
                      f"first frame after black: ryo dir {fv['ryo']['dir']}/{fv['ryo']['dd']}, aoi dir {fv['aoi']['dir']}/{fv['aoi']['dd']}; frames until walk {a['hold_frames']}, not facing {a['not_facing']} {a['bad']}; "
                      f"black on->off {a['black_on_to_off_ms']} ms, bridge life {a['bridge_life_ms']} ms; pos at bridge end {json.dumps(a['pos'])}; pageerrors {len(errs)}")
                st_ = a["still"]
                check(bool(st_) and st_["n_moved"] == 0, f"no_move_first_visible_to_arrival_{tag}",
                      (f"frames {st_['frames']}; first visible ryo {st_['first']['ryo']} aoi {st_['first']['aoi']} (aoi - ryo x {round(st_['first']['aoi'][0]-st_['first']['ryo'][0],2)}); "
                       f"arrival placement ryo {st_['arrival']['ryo']} aoi {st_['arrival']['aoi']}; moved samples {st_['n_moved']} {st_['moved']}") if st_ else "no first visible frame")
        await b.close()
    json.dump(summary, open(f"{OUT}/C_summary_{os.environ.get('FACE_TAG','run')}.json", "w"), indent=1)
    print(f"SUMMARY: {sum(res)} PASS, {len(res)-sum(res)} FAIL")
asyncio.run(main())
