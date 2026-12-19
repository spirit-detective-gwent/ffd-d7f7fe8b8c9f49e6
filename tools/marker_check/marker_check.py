#!/usr/bin/env python3
"""marker_check.py (Issue #36): Live 390x844 Playwright guardrail for:
  A1  Ban's encounter hides .qmark/.wtag with #wdlg.on AND during cutscene beats without #wdlg.on
  A2  Ch1 interior dialogue hides .qmark/.wtag
  A3  Ch1 Library quest accept immediately clears overhead marker with no reload
  A4  Declining a quest restores the marker with st === 1
  A5  Ch2 quest accept immediately clears overhead marker with no reload
  A6  Post-Ban restore proves body.scene-busy clears and markers return cleanly (never sticks)
  B1  Walking past alley NPCs with .wtag.talk shows steady world-space head height (no vertical jump/flicker)
  C1  360-degree talk on open-floor talkable NPC (N, S, E, W) turns NPC to face Ryo; counter shopkeeper works across counter

Usage:
  /workspace/pwenv/bin/python3 tools/marker_check/marker_check.py [--capture review/issue36_markers_bubbles_360.png]
"""
import argparse
import functools
import http.server
import socketserver
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass


socketserver.ThreadingTCPServer.allow_reuse_address = True
socketserver.ThreadingTCPServer.daemon_threads = True


def start_server(directory: Path):
    handler = functools.partial(QuietHandler, directory=str(directory))
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def make_2x2(panels, out_path: Path):
    from PIL import Image, ImageDraw, ImageFont

    imgs = [Image.open(p).convert("RGB") for p, _ in panels]
    w, h = imgs[0].size
    pad = 12
    bar = 34
    cw = w * 2 + pad * 3
    ch = (h + bar) * 2 + pad * 3
    canvas = Image.new("RGB", (cw, ch), (18, 20, 28))
    draw = ImageDraw.Draw(canvas)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
    except Exception:
        font = ImageFont.load_default()

    coords = [
        (pad, pad),
        (pad * 2 + w, pad),
        (pad, pad * 2 + h + bar),
        (pad * 2 + w, pad * 2 + h + bar),
    ]
    for (img, (_, label)), (x, y) in zip(zip(imgs, panels), coords):
        draw.rectangle([x, y, x + w, y + bar], fill=(28, 32, 46))
        draw.text((x + 10, y + 8), label, fill=(245, 240, 220), font=font)
        canvas.paste(img, (x, y + bar))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out_path)


def J(page, expr: str):
    return page.evaluate("(s) => window.__ev(s)", expr)


def new_page(browser, port: int, html_injected: str):
    ctx = browser.new_context(
        viewport={"width": 390, "height": 844},
        is_mobile=True,
        has_touch=True,
        device_scale_factor=1,
    )
    page = ctx.new_page()
    page.route("**/index.html**", lambda route: route.fulfill(body=html_injected, content_type="text/html"))
    page.goto(f"http://127.0.0.1:{port}/index.html", timeout=120000)
    page.wait_for_function("() => !!(window.WORLD_API && window.__ev)", timeout=90000)
    page.wait_for_timeout(400)
    return ctx, page


def clear_world_locks(page):
    J(
        page,
        """(function(){
          try { if (typeof unstage === 'function') unstage(); } catch (e) {}
          try { if (typeof phClose === 'function') phClose(); } catch (e) {}
          try { if (root.FFF_SCAM && FFF_SCAM.end) FFF_SCAM.end(); } catch (e) {}
          W.scGen = (W.scGen | 0) + 1;
          W.dlg = false; W.busy = false; W.scr = 0; W.cut = false; W.fading = false;
          W.pan = null; W.forced = null; W.lying = false;
          W.chbBusy = false; W.dgFight = false; W.runUp = false; W.path = [];
          var d = document.getElementById('wdlg'); if (d) { d.className = ''; d.innerHTML = ''; }
          if (typeof syncSceneBusy === 'function') syncSceneBusy();
          return 1;
        })()""",
    )


def advance_and_pick(page, btn_regex: str, max_steps: int = 30):
    """Advance dialogue lines until a button matching btn_regex appears, wait past choiceGuardUntil, click it, and drain follow-up lines."""
    picked = False
    for _ in range(max_steps):
        page.wait_for_timeout(120)
        res = page.evaluate(
            """(pat) => {
              var re = new RegExp(pat, 'i');
              var btns = [].slice.call(document.querySelectorAll('#wdlg button'));
              var b = btns.find(x => re.test(x.textContent || ''));
              if (b) return 'ready_btn';
              var d = document.getElementById('wdlg');
              if (d && d.classList.contains('on')) { d.click(); return 'adv'; }
              return 'closed';
            }""",
            btn_regex,
        )
        if res == "ready_btn":
            page.wait_for_timeout(420)
            page.evaluate(
                """(pat) => {
                  var re = new RegExp(pat, 'i');
                  var btns = [].slice.call(document.querySelectorAll('#wdlg button'));
                  var b = btns.find(x => re.test(x.textContent || ''));
                  if (b) b.click();
                }""",
                btn_regex,
            )
            picked = True
            for _ in range(20):
                page.wait_for_timeout(120)
                st = page.evaluate(
                    """() => {
                      var d = document.getElementById('wdlg');
                      if (d && d.classList.contains('on')) { d.click(); return 'adv'; }
                      return 'closed';
                    }"""
                )
                if st == "closed":
                    break
            break
        if res == "closed":
            break
    page.wait_for_timeout(150)
    return picked


def dismiss_intro(page):
    """Dismiss the silhouette opening overlay (.fff-silintro) and assert the live world is on screen."""
    for _ in range(6):
        n = page.evaluate("() => document.querySelectorAll('.fff-silintro').length")
        if not n:
            break
        # DOM click: the Skip button can sit outside Playwright's hit-test viewport on mobile emulation
        clicked = page.evaluate("""() => {
          var b = document.querySelector('.fff-silintro button');
          if (b) { b.click(); return true; }
          try { if (window.FFF_SIL_CTL && FFF_SIL_CTL.skip) { FFF_SIL_CTL.skip(); return true; } } catch (e) {}
          return false;
        }""")
        if not clicked:
            break
        page.wait_for_timeout(700)
    page.wait_for_timeout(400)
    vis = page.evaluate(
        """() => {
          var sil = document.querySelectorAll('.fff-silintro').length;
          var w = document.getElementById('world');
          var on = !!(w && w.classList.contains('on'));
          var r = w ? w.getBoundingClientRect() : null;
          return { sil: sil, worldOn: on, w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0 };
        }"""
    )
    if vis["sil"] or not vis["worldOn"] or vis["w"] < 100:
        raise RuntimeError(f"silhouette opening still covering the game: {vis}")
    return vis


def boot_ch2(browser, port, html_injected):
    ctx, page = new_page(browser, port, html_injected)
    page.touchscreen.tap(195, 420)
    page.evaluate("WORLD_API.enter(true)")
    page.wait_for_timeout(900)
    J(page, "root.FFF_NO_TUT=1; W._c2SkipCine=1; 1")
    page.evaluate("WORLD_API.c2Begin(true)")
    page.wait_for_timeout(1600)
    clear_world_locks(page)
    J(
        page,
        """(function(){
          var S = c2S(); S.e = S.e || {}; S.e.genji = 1; S.e.intro = 1; S.e.c2loss = 0;
          S.qa = 'cq2_scout';
          save();
          if (typeof c2Go === 'function') c2Go('town');
          return 1;
        })()""",
    )
    page.wait_for_timeout(450)
    clear_world_locks(page)
    J(page, "if (typeof refreshAllQMarks === 'function') refreshAllQMarks(); 1")
    page.wait_for_timeout(200)
    dismiss_intro(page)
    return ctx, page


def boot_ch1(browser, port, html_injected):
    ctx, page = new_page(browser, port, html_injected)
    page.touchscreen.tap(195, 420)
    page.evaluate("WORLD_API.enter(true)")
    page.wait_for_timeout(1000)
    J(page, "root.FFF_NO_TUT=1; 1")
    clear_world_locks(page)
    J(
        page,
        """(function(){
          SAVE.intro = 1; SAVE.sc = SAVE.sc || {};
          SAVE.sc.opening = 1; SAVE.sc.nurse = 1; SAVE.sc.nurse1 = 1; SAVE.sc.after = 1; SAVE.sc.why = 1;
          SAVE.lib = SAVE.lib || {}; SAVE.lib.kenta = 1;
          SAVE.saved = ['mb_lib'];
          SAVE.beaten = SAVE.beaten || {}; SAVE.beaten.mb_lib = 1;
          SAVE.sq = {};
          save();
          if (typeof intGo === 'function') intGo('room');
          W.intBul = 0;
          return 1;
        })()""",
    )
    page.wait_for_timeout(450)
    clear_world_locks(page)
    dismiss_intro(page)
    return ctx, page


def run_checks(capture_path=None):
    results = []

    def rec(cid, ok, detail):
        status = "PASS" if ok else "FAIL"
        results.append((cid, ok, detail))
        print(f"{status} {cid}: {detail}", flush=True)

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    needle = "var W = { guards: [], paused: false"
    assert needle in html, "world anchor not found in index.html"
    html_injected = html.replace(needle, "root.__ev=function(s){return eval(s)};" + needle, 1)

    httpd, port = start_server(ROOT)
    tmp_dir = Path("/workspace/issue36_work/panels")
    if capture_path:
        tmp_dir.mkdir(parents=True, exist_ok=True)
    panel_files = {}

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                args=[
                    "--use-gl=swiftshader",
                    "--enable-unsafe-swiftshader",
                    "--autoplay-policy=no-user-gesture-required",
                    "--disable-dev-shm-usage",
                ],
            )

            # ================================================================
            # CH2 SUITE: A1, A6, A5, B1, C1
            # ================================================================
            ctx2, page = boot_ch2(browser, port, html_injected)

            # Ban only spawns while c2S().qa === 'cq2_scout'; the story moves qa on to cq2_arrive after boot.
            J(page, "(function(){ var S = c2S(); S.e = S.e || {}; S.e.c2loss = 0; S.qa = 'cq2_scout'; save(); if (typeof v640EnfSync === 'function') v640EnfSync(); return 1; })()")
            page.wait_for_timeout(300)
            clear_world_locks(page)
            dismiss_intro(page)

            # ---- A1: Ban's encounter hides .qmark/.wtag both with #wdlg.on AND during cutscene beat without #wdlg.on ----
            a1 = J(
                page,
                """(function(){
                  var enf = W.c2n && W.c2n.enforcer;
                  if (!enf) return { err: 'no W.c2n.enforcer' };
                  W.ryo.x = enf.x; W.ryo.y = enf.y + 44;
                  place(W.ryo, 0); camera(true); tagsFrame();
                  var preBusy = document.body.classList.contains('scene-busy');
                  var preVis = [].slice.call(document.querySelectorAll('#wtags .wtag:not(.quiet), #wmap .qmark, #wimap .qmark')).filter(function(e){
                    var cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility === 'visible';
                  }).length;

                  v640Enforcer();
                  syncSceneBusy();
                  var dlgOn = !!document.querySelector('#wdlg.on');
                  var dlgBusy = document.body.classList.contains('scene-busy');
                  var dlgLeaks = [].slice.call(document.querySelectorAll('.qmark, .wtag')).filter(function(e){
                    var cs = getComputedStyle(e);
                    return cs.visibility !== 'hidden' || cs.pointerEvents !== 'none';
                  }).length;
                  return { preBusy: preBusy, preVis: preVis, dlgOn: dlgOn, dlgBusy: dlgBusy, dlgLeaks: dlgLeaks };
                })()""",
            )
            if capture_path and not a1.get("err"):
                p1 = tmp_dir / "p1_ban_hidden.png"
                page.screenshot(path=str(p1))
                panel_files["p1"] = (p1, "1. Ban encounter: markers hidden")

            a1_cut = J(
                page,
                """(function(){
                  close();
                  W.dlg = false;
                  W.cut = true;
                  syncSceneBusy();
                  var wdlgOff = !document.querySelector('#wdlg.on');
                  var cutBusy = document.body.classList.contains('scene-busy');
                  var cutLeaks = [].slice.call(document.querySelectorAll('.qmark, .wtag')).filter(function(e){
                    var cs = getComputedStyle(e);
                    return cs.visibility !== 'hidden' || cs.pointerEvents !== 'none';
                  }).length;
                  return { wdlgOff: wdlgOff, cutBusy: cutBusy, cutLeaks: cutLeaks };
                })()""",
            )
            ok_a1 = (
                not a1.get("err")
                and (not a1["preBusy"])
                and a1["preVis"] > 0
                and a1["dlgOn"]
                and a1["dlgBusy"]
                and a1["dlgLeaks"] == 0
                and a1_cut["wdlgOff"]
                and a1_cut["cutBusy"]
                and a1_cut["cutLeaks"] == 0
            )
            rec("A1", ok_a1, f"preVis={a1.get('preVis')} dlgLeaks={a1.get('dlgLeaks')} cutBusy={a1_cut.get('cutBusy')} cutLeaks={a1_cut.get('cutLeaks')} err={a1.get('err')}")

            # ---- A6: Post-Ban restore proves body.scene-busy clears and markers return cleanly ----
            clear_world_locks(page)
            page.wait_for_timeout(120)
            a6 = J(
                page,
                """(function(){
                  var enf = W.c2n && W.c2n.enforcer;
                  if (enf) { W.ryo.x = enf.x; W.ryo.y = enf.y + 44; place(W.ryo, 0); camera(true); }
                  tagsFrame();
                  var busy = document.body.classList.contains('scene-busy');
                  var wdlg = !!document.querySelector('#wdlg.on');
                  var live = tagsLive();
                  var boxOff = document.getElementById('wtags') && document.getElementById('wtags').classList.contains('off');
                  var vis = [].slice.call(document.querySelectorAll('#wtags .wtag:not(.quiet), #wmap .qmark, #wimap .qmark')).filter(function(e){
                    var cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility === 'visible';
                  }).length;
                  return { busy: busy, wdlg: wdlg, live: live, boxOff: boxOff, vis: vis };
                })()""",
            )
            rec("A6", (not a6["busy"]) and (not a6["wdlg"]) and a6["live"] and (not a6["boxOff"]) and a6["vis"] > 0, f"sceneBusy={a6['busy']} wdlg={a6['wdlg']} live={a6['live']} boxOff={a6['boxOff']} restoredVis={a6['vis']}")

            # ---- A5: Ch2 quest accept/decline (Sakai Yuto, sq_yuto, in the school hallway while SAVE.chapter === 2).
            # Ch2 town side quests (sq_c2_*) were removed from Chapter 2, so no Ch2 town citizen wears a quest '!'.
            def yuto_snap():
                return J(page, """(function(){
                  var q = (W.hhS || []).find(function(q){ return q.id === 'yuto'; });
                  var qm = q && q.s && q.s.el ? q.s.el.querySelector('.qmark') : null;
                  return { ch: SAVE.chapter, st: sqState('sq_yuto').st, hasQm: !!qm, text: qm ? qm.textContent : '',
                           qmVis: qm ? getComputedStyle(qm).visibility : '', busy: document.body.classList.contains('scene-busy'),
                           wdlg: !!document.querySelector('#wdlg.on') };
                })()""")

            def yuto_talk():
                J(page, """(function(){
                  var q = (W.hhS || []).find(function(q){ return q.id === 'yuto'; });
                  if (q) { W.ryo.x = q.s.x; W.ryo.y = q.s.y + 40; place(W.ryo, 0); camera(true); }
                  tagsFrame();
                  var t = (W.tagL || []).find(function(t){ return /:hh:yuto$/.test(t.key); });
                  if (t) tagUse(t);
                  return 1;
                })()""")
                page.wait_for_timeout(800)

            def yuto_to_choice():
                for _ in range(60):
                    st = page.evaluate("""() => ({ on: !!document.querySelector('#wdlg.on'), btns: [].map.call(document.querySelectorAll('#wdlg button'), b => b.textContent) })""")
                    if st["on"] and any("Accept" in x for x in st["btns"]):
                        return True
                    if not st["on"]:
                        return False
                    page.evaluate("() => { var d = document.getElementById('wdlg'); if (d) d.click(); }")
                    page.wait_for_timeout(300)
                return False

            def yuto_pick(label):
                page.wait_for_timeout(450)
                page.evaluate("(c) => { var b = [].slice.call(document.querySelectorAll('#wdlg button')).find(x => x.textContent.indexOf(c) >= 0); if (b) b.click(); }", label)
                for _ in range(40):
                    page.wait_for_timeout(250)
                    st = page.evaluate("""() => ({ on: !!document.querySelector('#wdlg.on'), btns: [].map.call(document.querySelectorAll('#wdlg button'), b => b.textContent) })""")
                    if not st["on"]:
                        break
                    if not any("Accept" in x or "Not now" in x for x in st["btns"]):
                        page.evaluate("() => { var d = document.getElementById('wdlg'); if (d) d.click(); }")
                page.wait_for_timeout(700)
                J(page, "tagsFrame(); if (typeof refreshAllQMarks === 'function') refreshAllQMarks(); 1")
                page.wait_for_timeout(150)

            J(page, "intGo('hall'); 1")
            page.wait_for_timeout(1200)
            clear_world_locks(page)
            dismiss_intro(page)
            a5_pre = yuto_snap()

            # decline first: 'Not now' keeps st === 1 and the '!' returns visibly
            yuto_talk()
            dec_choice = yuto_to_choice()
            if dec_choice:
                yuto_pick("Not now")
            a5_dec = yuto_snap()

            # accept: st === 2 and the '!' clears immediately, no reload
            yuto_talk()
            picked_a5 = yuto_to_choice()
            if picked_a5:
                yuto_pick("Accept")
            a5_post = yuto_snap()

            ok_a5 = (
                a5_pre.get("ch") == 2
                and a5_pre.get("st") == 1
                and a5_pre.get("hasQm")
                and a5_pre.get("text") == "!"
                and a5_pre.get("qmVis") == "visible"
                and dec_choice
                and a5_dec.get("st") == 1
                and a5_dec.get("hasQm")
                and a5_dec.get("qmVis") == "visible"
                and (not a5_dec.get("busy"))
                and picked_a5
                and a5_post.get("st") == 2
                and (not a5_post.get("hasQm"))
                and (not a5_post.get("busy"))
            )
            rec("A5", ok_a5, f"yuto pre={a5_pre} declineChoice={dec_choice} declined={a5_dec} acceptPicked={picked_a5} accepted={a5_post}")

            # back to Ch2 town for B1 / C1
            J(page, "c2Go('town'); 1")
            page.wait_for_timeout(900)
            clear_world_locks(page)
            dismiss_intro(page)

            # ---- B1: Walking past alley NPC with .wtag.talk shows steady world-space head height ----
            b1 = J(
                page,
                """(function(){
                  var sp = W.c2cit && W.c2cit.npc_clerk;
                  if (!sp) return { err: 'no npc_clerk' };
                  W.ryo.x = sp.x - 160; W.ryo.y = sp.y + 44;
                  place(W.ryo, 0); camera(true); tagsFrame();
                  if (root.FFF_BUB && FFF_BUB.sync) FFF_BUB.sync();
                  tagsFrame();
                  var t = (W.tagL || []).find(function(x){ return x.key === 'c2_town:cit:npc_clerk'; });
                  if (!t || !t.el) return { err: 'no talk tag for npc_clerk' };
                  var span0 = t.el.querySelector('span');
                  var ty0 = t.y;
                  var relYs = [];
                  var sameDom = true;
                  var badBottom = false;
                  for (var step = 0; step < 12; step++) {
                    W.ryo.x = sp.x - 150 + step * 28;
                    W.ryo.y = sp.y + 44;
                    place(W.ryo, 0); camera(true);
                    if (step === 5) W.tagSig = '';
                    tagsFrame();
                    if (root.FFF_BUB && FFF_BUB.sync) FFF_BUB.sync();
                    tagsFrame();
                    var curT = (W.tagL || []).find(function(x){ return x.key === 'c2_town:cit:npc_clerk'; });
                    if (!curT || !curT.el) return { err: 'tag missing at step ' + step };
                    var curSpan = curT.el.querySelector('span');
                    if (curSpan !== span0) sameDom = false;
                    if (curSpan.style.bottom && curSpan.style.bottom !== '' && curSpan.style.bottom !== '0px') badBottom = true;
                    var sr = sp.el.getBoundingClientRect();
                    var br = curSpan.getBoundingClientRect();
                    relYs.push(Number((br.bottom - sr.top).toFixed(2)));
                  }
                  var drift = Math.max.apply(null, relYs) - Math.min.apply(null, relYs);
                  return { ty0: ty0, sameDom: sameDom, badBottom: badBottom, drift: Number(drift.toFixed(2)), relYs: relYs };
                })()""",
            )
            if capture_path and not b1.get("err"):
                J(
                    page,
                    """(function(){
                      var sp = W.c2cit && W.c2cit.npc_clerk;
                      if (sp) { W.ryo.x = sp.x - 56; W.ryo.y = sp.y + 36; W.ryo.dir = 2; place(W.ryo, 0); camera(true); tagsFrame(); }
                      return 1;
                    })()""",
                )
                page.wait_for_timeout(120)
                p3 = tmp_dir / "p3_bubble_steady.png"
                page.screenshot(path=str(p3))
                panel_files["p3"] = (p3, "3. .wtag.talk: steady world-space head")
            ok_b1 = not b1.get("err") and b1["sameDom"] and (not b1["badBottom"]) and b1["drift"] <= 2.0
            rec("B1", ok_b1, f"drift={b1.get('drift')}px sameDom={b1.get('sameDom')} badBottom={b1.get('badBottom')} err={b1.get('err')}")

            # ---- C1: 360-degree talk on open-floor NPC (N, S, E, W) + NPC faces Ryo + counter shopkeeper preserved ----
            # Use the uncorrupted open-floor Ch2 citizen from A5 (who_ch2) so every talk opens #wdlg directly
            c1_who = "npc_attendant"
            c1_open = {"dirs": []}
            for dname, dx, dy, wantDir in [("N", 0, -52, 3), ("S", 0, 52, 0), ("E", 52, 0, 2), ("W", -52, 0, 1)]:
                clear_world_locks(page)
                page.wait_for_timeout(80)
                res_d = J(
                    page,
                    f"""(function(){{
                      var who = {c1_who!r}, sp = W.c2cit && W.c2cit[who];
                      if (!sp) return {{ err: 'no ' + who }};
                      W.ryo.x = sp.x + ({dx}); W.ryo.y = sp.y + ({dy});
                      place(W.ryo, 0); camera(true); tagsFrame();
                      var key = 'c2_town:cit:' + who;
                      var t = (W.tagL || []).find(function(x){{ return x.key === key; }});
                      var inOk = !!(t && tagIn(t));
                      var nearT = tagNear();
                      var nearOk = !!(nearT && nearT.key === key);
                      if (t) tagUse(t);
                      var dlgOpened = !!document.querySelector('#wdlg.on') || !!W.dlg || !!document.querySelector('.ntsay');
                      var facedDir = sp.dir;
                      var attrDir = sp.el.getAttribute('data-dir');
                      return {{ name: {dname!r}, inOk: inOk, nearOk: nearOk, dlgOpened: dlgOpened, facedDir: facedDir, attrDir: attrDir, wantDir: {wantDir} }};
                    }})()""",
                )
                c1_open["dirs"].append(res_d)

            if capture_path:
                clear_world_locks(page)
                page.wait_for_timeout(80)
                J(
                    page,
                    f"""(function(){{
                      var who = {c1_who!r}, sp = W.c2cit && W.c2cit[who];
                      W.ryo.x = sp.x - 52; W.ryo.y = sp.y - 6;
                      place(W.ryo, 0); camera(true); tagsFrame();
                      var t = (W.tagL || []).find(function(x){{ return x.key === 'c2_town:cit:' + who; }});
                      if (t) tagUse(t);
                      camera(true);
                      return 1;
                    }})()""",
                )
                page.wait_for_timeout(120)
                p4 = tmp_dir / "p4_360_talk.png"
                page.screenshot(path=str(p4))
                panel_files["p4"] = (p4, "4. 360° talk from side: NPC faces Ryo")
                clear_world_locks(page)

            c1_counter = J(
                page,
                """(function(){
                  c2Go('gekko');
                  W.cut = false; W.dlg = false; W.busy = false; W.fading = false; close();
                  var D = INT.c2_gekko;
                  var spSpot = D && (D.spots || []).find(function(s){ return s.id === 'gekko'; });
                  if (!spSpot) return { err: 'no gekko spot' };
                  W.ryo.x = spSpot.at[0]; W.ryo.y = spSpot.at[1];
                  place(W.ryo, 0); camera(true); tagsFrame();
                  var t = (W.tagL || []).find(function(x){ return x.key === 'c2_gekko:gekko'; });
                  var inOk = !!(t && tagIn(t));
                  var counterBlocked = typeof okAt === 'function' ? !okAt(575, 210) : true;
                  if (t) tagUse(t);
                  var dlgOpened = !!document.querySelector('#wdlg.on') || !!W.dlg;
                  close(); W.dlg = false;
                  return { inOk: inOk, counterBlocked: counterBlocked, dlgOpened: dlgOpened };
                })()""",
            )
            ok_c1_dirs = all(
                (not d.get("err")) and d["inOk"] and d["nearOk"] and d["dlgOpened"] and d["facedDir"] == d["wantDir"]
                for d in c1_open["dirs"]
            )
            ok_c1_cnt = (
                not c1_counter.get("err")
                and c1_counter["inOk"]
                and c1_counter["counterBlocked"]
                and c1_counter["dlgOpened"]
            )
            rec("C1", ok_c1_dirs and ok_c1_cnt, f"who={c1_who} openDirs={c1_open['dirs']} counter={c1_counter}")
            ctx2.close()

            # ================================================================
            # CH1 SUITE: A2, A4, A3
            # ================================================================
            ctx1, page = boot_ch1(browser, port, html_injected)
            J(
                page,
                """(function(){
                  SAVE.lib = SAVE.lib || {}; SAVE.lib.kenta = 1;
                  var st = sqState('sq_kenta'); st.st = 1; st.item = 0; save();
                  var hasKenta = (W.intStu || []).some(function(s){ return s && s.el && s.el.dataset.npc === 'kenta'; });
                  if (!hasKenta && typeof stuSprite0 === 'function') {
                    var ks = stuSprite0('kenta', 1) || stuSprite('kenta');
                    if (ks) {
                      ks.x = W.ryo.x + 56; ks.y = W.ryo.y - 10;
                      ks.el.dataset.npc = 'kenta';
                      place(ks, 0);
                      W.intStu = (W.intStu || []).concat([ks]);
                    }
                  }
                  refreshAllQMarks();
                  camera(true); tagsFrame();
                  return 1;
                })()""",
            )
            page.wait_for_timeout(200)

            # ---- A2: Ch1 interior dialogue hides .qmark/.wtag ----
            a2 = J(
                page,
                """(function(){
                  var preVis = [].slice.call(document.querySelectorAll('#wimap .qmark, #wtags .wtag:not(.quiet)')).filter(function(e){
                    var cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility === 'visible';
                  }).length;
                  dialog('<p>Interior dialogue test</p>', [['OK', null, 'hot']]);
                  syncSceneBusy();
                  var dlgOn = !!document.querySelector('#wdlg.on');
                  var leaks = [].slice.call(document.querySelectorAll('#wimap .qmark, #wtags .wtag')).filter(function(e){
                    var cs = getComputedStyle(e); return cs.visibility !== 'hidden' || cs.pointerEvents !== 'none';
                  }).length;
                  close();
                  return { preVis: preVis, dlgOn: dlgOn, leaks: leaks };
                })()""",
            )
            page.wait_for_timeout(120)
            a2_after = J(page, "({ busy: document.body.classList.contains('scene-busy') })")
            ok_a2 = a2["preVis"] > 0 and a2["dlgOn"] and a2["leaks"] == 0 and (not a2_after["busy"])
            rec("A2", ok_a2, f"preVis={a2['preVis']} dlgOn={a2['dlgOn']} leaks={a2['leaks']} afterBusy={a2_after['busy']}")

            # ---- A4: Declining a quest restores the marker with st === 1 ----
            J(
                page,
                """(function(){
                  var ks = (W.intStu || []).find(function(s){ return s && s.el && s.el.dataset.npc === 'kenta'; });
                  sqTalk('kenta', ks); return 1;
                })()""",
            )
            picked_a4 = advance_and_pick(page, r"Not now")
            a4 = J(
                page,
                """(function(){
                  var ks = (W.intStu || []).find(function(s){ return s && s.el && s.el.dataset.npc === 'kenta'; });
                  var qm = ks && ks.el ? ks.el.querySelector('.qmark') : null;
                  var vis = qm ? getComputedStyle(qm).visibility : 'none';
                  return { st: sqState('sq_kenta').st, hasQm: !!qm, text: qm ? qm.textContent : '', vis: vis, busy: document.body.classList.contains('scene-busy') };
                })()""",
            )
            ok_a4 = picked_a4 and a4["st"] == 1 and a4["hasQm"] and a4["text"] == "!" and a4["vis"] == "visible" and (not a4["busy"])
            rec("A4", ok_a4, f"picked={picked_a4} st={a4['st']} hasQm={a4['hasQm']} text={a4['text']!r} vis={a4['vis']} busy={a4['busy']}")

            # ---- A3: Ch1 Library quest accept immediately clears overhead marker with no reload ----
            J(
                page,
                """(function(){
                  var ks = (W.intStu || []).find(function(s){ return s && s.el && s.el.dataset.npc === 'kenta'; });
                  sqTalk('kenta', ks); return 1;
                })()""",
            )
            picked_a3 = advance_and_pick(page, r"Accept")
            a3 = J(
                page,
                """(function(){
                  var ks = (W.intStu || []).find(function(s){ return s && s.el && s.el.dataset.npc === 'kenta'; });
                  var qm = ks && ks.el ? ks.el.querySelector('.qmark') : null;
                  var tag = (W.tagL || []).find(function(t){ return t.key === 'room:stu:kenta'; });
                  return { st: sqState('sq_kenta').st, hasQm: !!qm, tagQm: !!(tag && tag.qm), busy: document.body.classList.contains('scene-busy') };
                })()""",
            )
            if capture_path:
                p2 = tmp_dir / "p2_quest_accepted.png"
                page.screenshot(path=str(p2))
                panel_files["p2"] = (p2, "2. Quest accepted: marker cleared (no reload)")
            ok_a3 = picked_a3 and a3["st"] == 2 and (not a3["hasQm"]) and (not a3["tagQm"]) and (not a3["busy"])
            rec("A3", ok_a3, f"picked={picked_a3} st={a3['st']} hasQm={a3['hasQm']} tagQm={a3['tagQm']} busy={a3['busy']}")
            ctx1.close()

            browser.close()
    finally:
        httpd.shutdown()

    if capture_path and len(panel_files) == 4:
        ordered = [panel_files["p1"], panel_files["p2"], panel_files["p3"], panel_files["p4"]]
        make_2x2(ordered, Path(capture_path))
        print(f"CAPTURE saved: {capture_path}", flush=True)

    passed = sum(1 for _, ok, _ in results if ok)
    failed = sum(1 for _, ok, _ in results if not ok)
    print(f"SUMMARY: {passed} PASS, {failed} FAIL", flush=True)
    return 0 if failed == 0 else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--capture", default=None, help="Optional 2x2 review PNG output path")
    args = ap.parse_args()
    sys.exit(run_checks(capture_path=args.capture))


if __name__ == "__main__":
    main()
