#!/usr/bin/env python3
"""GG-290 chase music check (bot1): the Chapter 1 -> Chapter 2 chase music on every way into Chapter 2.

Approved (Ernest, Dec 21): ch1_chase never cuts from the bike chase through the platform, Ban's window, the train bridge and the
plaza while Ryo scans the crowd; it cuts to silence when Aoi says "Ryo. Listen." and stays silent through the woman, the shove,
the wall punch and Genji; c2complex starts only with the title slam. A direct Chapter 2 start (Journal, Reset) opens on the train
doors with the chase music.

Enters only through the real routes and never sets W.ch2IntroArc or calls AU.music / sotaChaseMusic itself:
  story_caught        story handoff: FFF_BIKE.start(..., {handoff: 1}), train caught (MB.dep0 = 5), bond path balanced/fierce/strategic
  story_miss_continue same handoff, train missed (MB.dep0 = 0.2) -> "Ban got away" card -> Continue to Chapter 2
  journal_unfinished  title -> Continue -> Journal -> Continue to Chapter Two -> Continue my save, seed pub__ch1_done (chase not finished: rides the chase)
  journal_finished    same Journal route with the chase already finished (direct train bridge)
  reset               Chapter 2 live -> Menu -> Settings -> Reset game -> Reset chapter
Bike steering by the game's demo (FFF_MB_DEMO=1).
Judged from the game's own music state per animation frame, the playing media position (continuity, no restart) and the
world:bike:mus:cut events.
usage: python3 gg290_chase_music_check.py [ROOT] [--sizes 390x844,375x667] [--routes a,b] [--paths balanced,fierce,strategic] [--jobs N]
"""
import asyncio, http.server, socketserver, threading, sys, os, json, time, base64, re, argparse, subprocess, tempfile, shutil
HERE = os.path.dirname(os.path.abspath(__file__))

JS_INIT = "\n(() => {\n  const L = window.__al = [];\n  const t = () => Math.round(performance.now());\n  const AC = window.AudioContext || window.webkitAudioContext;\n  const oConnect = AudioNode.prototype.connect;\n  const taps = new WeakMap();\n  function tap(ctx) {\n    if (taps.has(ctx)) return taps.get(ctx);\n    const an = ctx.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0;\n    taps.set(ctx, an); window.__an = an; window.__ctx = ctx;\n    L.push({t: t(), ev: 'ctx', sr: ctx.sampleRate});\n    return an;\n  }\n  AudioNode.prototype.connect = function(dest, ...rest) {\n    const r = oConnect.call(this, dest, ...rest);\n    try {\n      if (dest && this.context && dest === this.context.destination) {\n        oConnect.call(this, tap(this.context));\n        if (!this.__loggedDest) { this.__loggedDest = 1; L.push({t: t(), ev: 'destConnect', node: this.constructor.name}); }\n      }\n    } catch (e) {}\n    return r;\n  };\n  const oStart = AudioBufferSourceNode.prototype.start;\n  AudioBufferSourceNode.prototype.start = function(when, off, dur) {\n    try {\n      const b = this.buffer; let name = null;\n      const mb = window.AUDIO && window.AUDIO.st && window.AUDIO.st.mbuf;\n      if (mb && b) for (const k in mb) if (mb[k] === b) name = k;\n      L.push({t: t(), ev: 'bufStart', name, dur: b ? +b.duration.toFixed(2) : null, when: when != null ? +when.toFixed(3) : null, off: off != null ? +(+off).toFixed(3) : null, loop: this.loop, ctxT: +this.context.currentTime.toFixed(3)});\n    } catch (e) {}\n    return oStart.call(this, when, off, dur);\n  };\n  const oStop = AudioBufferSourceNode.prototype.stop;\n  AudioBufferSourceNode.prototype.stop = function(when) {\n    try { const b = this.buffer; let name = null; const mb = window.AUDIO && window.AUDIO.st && window.AUDIO.st.mbuf; if (mb && b) for (const k in mb) if (mb[k] === b) name = k; if (name || (b && b.duration > 20)) L.push({t: t(), ev: 'bufStop', name, when: when != null ? +when.toFixed(3) : null, ctxT: +this.context.currentTime.toFixed(3)}); } catch (e) {}\n    return oStop.call(this, when);\n  };\n  const oOsc = OscillatorNode.prototype.start;\n  OscillatorNode.prototype.start = function(when) {\n    try { L.push({t: t(), ev: 'oscStart', type: this.type, f: Math.round(this.frequency.value), when: when != null ? +when.toFixed(3) : null, ctxT: +this.context.currentTime.toFixed(3)}); } catch (e) {}\n    return oOsc.call(this, when);\n  };\n  const oPlay = HTMLMediaElement.prototype.play;\n  HTMLMediaElement.prototype.play = function() { try { L.push({t: t(), ev: 'mediaPlay', src: (this.currentSrc || this.src || '').split('/').slice(-1)[0]}); } catch (e) {} return oPlay.call(this); };\n  const oPause = HTMLMediaElement.prototype.pause;\n  HTMLMediaElement.prototype.pause = function() { try { L.push({t: t(), ev: 'mediaPause', src: (this.currentSrc || this.src || '').split('/').slice(-1)[0]}); } catch (e) {} return oPause.call(this); };\n})();\nwindow.__stDbg = [];\n"
JS_REC = '() => {\n  window.__rec = []; window.__shake = []; window.__shots = [];\n  const wEl = document.getElementById(\'world\');\n  if (wEl) new MutationObserver(() => { if (wEl.classList.contains(\'wshake\')) window.__shake.push(Math.round(performance.now())); }).observe(wEl, {attributes: true, attributeFilter: [\'class\']});\n  const buf = new Float32Array(2048);\n  function rms() { const an = window.__an; if (!an) return null; an.getFloatTimeDomainData(buf); let s = 0, pk = 0; for (let i = 0; i < buf.length; i++) { s += buf[i]*buf[i]; pk = Math.max(pk, Math.abs(buf[i])); } return { rms: +Math.sqrt(s/buf.length).toFixed(5), pk: +pk.toFixed(4) }; }\n  function ent(e) { if (!e || !e.el) return null; const r = e.el.getBoundingClientRect(); return { x: +e.x.toFixed(1), y: +e.y.toFixed(1), dir: e.dir, fr: e.fr, l: +r.left.toFixed(1), t: +r.top.toFixed(1), r: +r.right.toFixed(1), b: +r.bottom.toFixed(1), vis: e.el.style.visibility !== \'hidden\' && getComputedStyle(e.el).display !== \'none\', op: +getComputedStyle(e.el).opacity }; }\n  (function tick() {\n    try {\n      const st = window.FFF_CH2_INTRO ? window.FFF_CH2_INTRO.state() : {};\n      const A = window.AUDIO && window.AUDIO.st;\n      const d = document.getElementById(\'wdlg\'); const on = !!(d && d.classList.contains(\'on\'));\n      const tw = on ? d.querySelector(\'.tw\') : null; const nm = on ? d.querySelector(\'.snm\') : null; const pt = on ? d.querySelector(\'.pt2\') : null;\n      const ts = document.getElementById(\'c2TitleSlam\');\n      const q = { t: Math.round(performance.now()), phase: st.phase, track: A ? (A.track || null) : null, musGain: A && A.mg ? +A.mg.gain.value.toFixed(3) : null,\n        dlg: on ? (tw ? tw.textContent : d.innerText || \'\').replace(/\\u2060/g, \'\').trim().slice(0, 100) : \'\', who: nm ? nm.textContent.trim() : \'\',\n        fast: tw ? tw.querySelectorAll(\'[data-tw="fast"]\').length : 0, nar: tw ? tw.classList.contains(\'nar\') : false,\n        pt: pt ? (pt.style.backgroundImage || getComputedStyle(pt).backgroundImage || \'\').replace(/^.*portraits\\//, \'\').replace(/["\')].*$/, \'\') : \'\',\n        typing: !!(tw && tw.classList.contains(\'typing\') && !tw.classList.contains(\'done\')),\n        pb: document.querySelectorAll(\'#ch2PlatBoard\').length, ban: document.querySelectorAll(\'#ch2BanWin\').length, br: document.querySelectorAll(\'#ch2TrainBridge\').length,\n        au: rms() };\n      if (ts) { const cs = getComputedStyle(ts); let sc = 1; const m = cs.transform; if (m && m !== \'none\') { const p = m.match(/matrix\\(([^)]+)\\)/); if (p) sc = parseFloat(p[1].split(\',\')[0]); }\n        const fl = ts.querySelector(\'.ts-flash\');\n        q.slam = { on: ts.classList.contains(\'on\'), slam: ts.classList.contains(\'slam\'), scale: +sc.toFixed(3), op: +(+cs.opacity).toFixed(3), flash: fl ? +(+getComputedStyle(fl).opacity).toFixed(3) : null, anim: cs.animationName }; }\n      try { const r = window.__ev(\'W.ryo\'), a = window.__ev(\'W.aoi\'); q.ryo = ent(r); q.aoi = ent(a); } catch (e) {}\n      try { const npcs = []; const all = document.querySelectorAll(\'#world .went, #world [data-who]\'); all.forEach(n => { const rr = n.getBoundingClientRect(); if (rr.width > 0 && getComputedStyle(n).visibility !== \'hidden\') npcs.push({ id: n.dataset.who || n.id || n.className, l: +rr.left.toFixed(1), t: +rr.top.toFixed(1), r: +rr.right.toFixed(1), b: +rr.bottom.toFixed(1) }); }); q.ents = npcs.length; } catch (e) {}\n      window.__rec.push(q);\n    } catch (e) { window.__recErr = String(e); }\n    requestAnimationFrame(tick);\n  })();\n}'
JS_ARCLOG = '(() => { if (window.__arc) return; window.__arc = [];\n  const t = () => Math.round(performance.now());\n  const snap = () => { let arc = null, tr = null, chase = null; try { arc = window.__ev(\'W.ch2IntroArc\'); } catch (e) {} try { const A = window.AUDIO && AUDIO.st; tr = A ? (A.track || null) : null; } catch (e) {} try { chase = window.__ev(\'W.ch1Chase\'); } catch (e) {} return { arc, tr, chase }; };\n  let last = \'\';\n  setInterval(() => { const s = snap(); const k = JSON.stringify(s); if (k !== last) { last = k; window.__arc.push(Object.assign({ t: t(), k: \'chg\' }, s)); } }, 30);\n  const hook = () => {\n    try { if (typeof window.__ev(\'sotaChaseCut\') === \'function\' && !window.__cutHooked) { window.__cutHooked = 1;\n      window.__ev(\'(function(){ var o = sotaChaseCut; sotaChaseCut = function (why) { var a0 = W.ch2IntroArc, c0 = W.ch1Chase; var r = o.apply(this, arguments); window.__arc.push({ t: Math.round(performance.now()), k: "sotaChaseCut", why: why, arcBefore: a0, ch1ChaseBefore: c0, trackAfter: (window.AUDIO && AUDIO.st) ? AUDIO.st.track : null }); return r; }; })()\'); } } catch (e) {}\n    try { const AU = window.AUDIO; if (AU && AU.music && !AU.__mh) { const o = AU.music.bind(AU); AU.__mh = 1; AU.music = function (n) { let a = null; try { a = window.__ev(\'W.ch2IntroArc\'); } catch (e) {} window.__arc.push({ t: t(), k: \'music\', to: n, arc: a, stack: (new Error()).stack.split(\'\\n\').slice(2, 5).map(x => x.trim().replace(/http:\\/\\/[^ ]*index.html/, \'\')).join(\' < \') }); return o(n); }; } } catch (e) {}\n  };\n  setInterval(hook, 100); hook();\n})();\n'
JS_EVLOG = "(() => { if (window.__evl) return; window.__evl = [];\n  const wrap = () => { try { const e = window.__ev('ev'); if (typeof e === 'function' && !e.__w) { const f = function (s) { try { if (/mus|station|ban|chapter|c2/.test(String(s))) window.__evl.push([Math.round(performance.now()), String(s)]); } catch (x) {} return e.apply(this, arguments); }; f.__w = 1; window.__ev('(function(f){ ev = f; })')(f); window.__evl.push([Math.round(performance.now()), 'hooked']); } } catch (x) {} };\n  setInterval(wrap, 50); wrap();\n})();\n"
JS_POS = "(() => { if (window.__pos) return; window.__pos = [];\n  const els = new Set(); const bufs = new Map();\n  const oPlay = HTMLMediaElement.prototype.play;\n  HTMLMediaElement.prototype.play = function () { els.add(this); return oPlay.apply(this, arguments); };\n  const oStart = AudioBufferSourceNode.prototype.start;\n  AudioBufferSourceNode.prototype.start = function (when, off) { try { bufs.set(this, { t0: this.context.currentTime, off: off || 0, when: when || 0, b: this.buffer }); } catch (e) {} return oStart.apply(this, arguments); };\n  const oStop = AudioBufferSourceNode.prototype.stop;\n  AudioBufferSourceNode.prototype.stop = function () { try { bufs.delete(this); } catch (e) {} return oStop.apply(this, arguments); };\n  setInterval(() => { try {\n    const A = window.AUDIO && window.AUDIO.st; const mb = A && A.mbuf;\n    const nameOf = (b) => { if (mb && b) for (const k in mb) if (mb[k] === b) return k; return null; };\n    const srcName = (u) => { const m = /([a-z0-9_]+)\\.mp3/.exec(u || ''); return m ? m[1] : null; };\n    const med = []; els.forEach(e => { const n = srcName(e.currentSrc || e.src); if (n && !e.paused) med.push([n, +e.currentTime.toFixed(3)]); });\n    const bf = []; bufs.forEach((v, s) => { const n = nameOf(v.b); if (n) bf.push([n, +(v.off + Math.max(0, s.context.currentTime - Math.max(v.when, v.t0))).toFixed(3)]); });\n    let arc = null, chase = null; try { arc = window.__ev('W.ch2IntroArc'); chase = window.__ev('W.ch1Chase'); } catch (e) {}\n    const I = window.FFF_CH2_INTRO; const st = I ? I.state() : {};\n    window.__pos.push({ t: Math.round(performance.now()), track: A ? (A.track || null) : null, want: A ? (A.want || null) : null, mg: A && A.mus ? +A.mus.gain.value.toFixed(3) : null, med, bf, arc, chase, ph: st.phase || null, mon: A ? A.musicOn : null });\n  } catch (e) {} }, 100);\n})();\n"

import asyncio, http.server, socketserver, threading, sys, os, json, time, base64, re
from playwright.async_api import async_playwright
ROOT = os.path.abspath(os.environ.get('GG290_CM_ROOT') or os.path.join(HERE, '..', '..'))
MODE = PATH = OUT = None; VW, VH = 390, 844
SEED = None
if OUT: os.makedirs(OUT + "/fr", exist_ok=True)
sys.path.insert(0, os.path.join(ROOT, "tools", "scene_check"))
from sclib import SKIPBTN, HUSH, drain, skipall
src = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
src = src.replace("var W = { guards: [], paused: false", "root.__ev=function(s){return eval(s)};var W = { guards: [], paused: false", 1)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(self, *a): pass
httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), H); httpd.daemon_threads = True
threading.Thread(target=httpd.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{httpd.server_address[1]}/index.html"
INIT = JS_INIT
REC = JS_REC
ARCLOG = JS_ARCLOG
EVLOG = JS_EVLOG; POS = JS_POS
STHOOK = """(() => { try { const S = FFF_DISTRICT.station; if (S.__hk) return 1; const o = S.play; S.__hk = 1; S.play = function (op) { const h = o.call(this, op); window.__H = h; window.__stOpt = { kind: op && op.kind, dep: op && op.dep }; return h; }; return 1; } catch (e) { return 'err ' + e.message; } })()"""
STATE = r"""(() => { const I = window.FFF_CH2_INTRO; const st = I ? I.state() : {};
 const d = document.getElementById('wdlg'); const on = !!(d && d.classList.contains('on')); const tw = on ? d.querySelector('.tw') : null;
 const H = window.__H; let pos = null;
 try { if (H) { const g = k => { const e = H[k]; return e ? [+(e.x||0).toFixed(1), +(e.y||0).toFixed(1), e.dir] : null; }; pos = { ryo: g('ryo'), aoi: g('aoi'), ph: H.ph, caught: H.caught }; } } catch (e) {}
 return { phase: st.phase || null, ban: !!document.getElementById('ch2BanWin'), pb: !!document.getElementById('ch2PlatBoard'), br: !!document.getElementById('ch2TrainBridge'),
  title: !!document.getElementById('c2TitleSlam'), stph: H ? H.ph : null, dlg: on, txt: tw ? tw.textContent.trim().slice(0, 80) : '',
  miss: !!document.getElementById('bkmiss'), pos, stn: !!document.querySelector('.stn'), opt: window.__stOpt || null, pn: Math.round(performance.now()) }; })()"""
async def tap_find(pg, sel, txt=None):
    c = await pg.evaluate("([s, t]) => (" + FIND + ")(s, t)", [sel, txt])
    if c: await pg.touchscreen.tap(c[0], c[1])
    return c
async def reach_live(pg):
    await pg.wait_for_timeout(6000)
    for k in range(70):
        await drain(pg, 10)
        d = await pg.evaluate("() => { const d = document.querySelector('#wdlg.on'); if (!d) return null; const r = d.getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2]; }")
        if d: await pg.touchscreen.tap(*d)
        await pg.wait_for_timeout(500)
        if await pg.evaluate("() => FFF_CH2_INTRO.state().phase") == "live_control" and not d: return True
    return False
FIND = "(sel, txt) => { const els = [...document.querySelectorAll(sel)].filter(e => e.offsetParent && (!txt || e.textContent.includes(txt))); if (!els.length) return null; const r = els[0].getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }"

ROUTE = None
CATCH = False
MISS_CONT = False
async def main():
    errs = []; steps = {}
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=["--autoplay-policy=no-user-gesture-required"])
        ctx = await browser.new_context(viewport={"width": VW, "height": VH}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        await ctx.add_init_script("window.FFF_MB_DEMO=1;")
        if SEED:
            st = json.load(open(SEED))["storage"]
            js = "if(!sessionStorage.getItem('seeded')){sessionStorage.setItem('seeded','1');" + "".join("localStorage.setItem(%s,%s);" % (json.dumps(k), json.dumps(v if isinstance(v, str) else json.dumps(v))) for k, v in st.items()) + "}"
            await ctx.add_init_script(js)
        pg = await ctx.new_page()
        async def h(r): await r.fulfill(status=200, content_type="text/html; charset=utf-8", body=src)
        await pg.route("**/index.html**", h)
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: errs.append("pageerror " + str(e)))
        await pg.goto(URL, wait_until="load", timeout=90000)
        await pg.evaluate("v => { window.__NOFORCE = v; }", True)
        await pg.evaluate("v => { window.__CATCH = v; }", CATCH)
        await pg.wait_for_timeout(1500)
        async def J(c): return await pg.evaluate("(c)=>{try{return window.__ev(c)}catch(e){return '__err:'+String(e&&e.message)}}", c)
        async def tap_find(sel, txt=None):
            c = await pg.evaluate("([s,t]) => { const els=[...document.querySelectorAll(s)].filter(e=>e.offsetParent && (!t || e.textContent.includes(t))); if(!els.length) return null; const r=els[0].getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }", [sel, txt])
            if c: await pg.touchscreen.tap(c[0], c[1])
            return c
        cdp = await ctx.new_cdp_session(pg)
        frames = []
        def onframe(params):
            frames.append((params.get("metadata", {}).get("timestamp"), params["data"]))
            asyncio.ensure_future(cdp.send("Page.screencastFrameAck", {"sessionId": params["sessionId"]}))
        cdp.on("Page.screencastFrame", onframe)
        castOn = [False]
        async def cast():
            if os.environ.get("CAST") != "1": return
            if not castOn[0]:
                await cdp.send("Page.startScreencast", {"format": "png", "everyNthFrame": 1, "maxWidth": VW, "maxHeight": VH}); castOn[0] = True; print("cast on", flush=True)
        if MODE == "journal":
            await pg.wait_for_timeout(7500)
            await pg.locator("#btnStory").tap(); await pg.wait_for_timeout(2500)
            for k in range(14):
                loc = pg.locator("button.wnext", has_text="Nice!")
                if not await loc.count() or not await loc.first.is_visible(): break
                await loc.first.tap(); await pg.wait_for_timeout(1800)
            await pg.wait_for_timeout(1500)
            # locate the real menu elements (scaled coordinates missed them at 375x667)
            async def tap_el(sel, label):
                loc = pg.locator(sel)
                n = await loc.count(); hit = None
                for i in range(n):
                    if await loc.nth(i).is_visible(): hit = loc.nth(i); break
                if hit is None: raise RuntimeError(f'journal route: {label} not found/visible ({sel}, {n} matches)')
                await hit.tap(); print('journal route tapped', label, flush=True)
            await tap_el('#wMenu', 'Menu'); await pg.wait_for_timeout(1500)
            await tap_el('[data-a="go"][data-s="journal"]', 'Journal'); await pg.wait_for_timeout(2200)
            await tap_el('[data-a="ch2go"]', 'Continue to Chapter Two'); await pg.wait_for_timeout(1800)
            await pg.evaluate("() => { window.FFF_MB_DEMO = 1; }")
            print('dep0', await J('(function(){ if (window.__CATCH) MB.dep0 = 5; return MB.dep0; })()'), flush=True)
            await pg.evaluate(REC); await pg.evaluate(STHOOK); await pg.evaluate(ARCLOG); await pg.evaluate(EVLOG); await pg.evaluate(POS)
            await cast()
            await pg.get_by_text("Continue my save").first.tap()
        elif MODE == "reset":
            await pg.mouse.click(VW/2, VH/2)
            await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(900)
            for _ in range(10):
                c = await pg.evaluate(SKIPBTN)
                if c: await pg.mouse.click(c[0], c[1])
                await pg.wait_for_timeout(150)
            await J(HUSH)
            await pg.evaluate("WORLD_API.c2Begin(true)")
            await drain(pg, 40)
            live = False
            for k in range(90):
                s = await pg.evaluate(STATE)
                if s["dlg"]: await pg.touchscreen.tap(VW/2, VH*0.88)
                await pg.wait_for_timeout(500)
                if s["phase"] == "live_control" and not s["dlg"]: live = True; break
            steps["live"] = live
            await pg.wait_for_timeout(1000)
            steps["menu"] = bool(await tap_find("#wMenu")); await pg.wait_for_timeout(800)
            await drain(pg, 10)
            c = await tap_find('[data-s="set"]')
            if not c: c = await tap_find("button, [data-a]", "SETTINGS")
            if not c: c = await tap_find("button, [data-a]", "Settings")
            steps["settings"] = bool(c); await pg.wait_for_timeout(800)
            pass
            steps["reset_game"] = bool(await tap_find("#settings [data-a='reset']")); await pg.wait_for_timeout(800)
            await pg.evaluate(REC); await pg.evaluate(STHOOK); await pg.evaluate(ARCLOG); await pg.evaluate(EVLOG); await pg.evaluate(POS)
            c = await tap_find("#settings [data-a='askyes']", "Reset chapter")
            steps["reset_chapter"] = bool(c)
            await cast()
        else:
            await pg.mouse.click(VW/2, VH/2)
            await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(900)
            for _ in range(10):
                c = await pg.evaluate(SKIPBTN)
                if c: await pg.mouse.click(c[0], c[1])
                await pg.wait_for_timeout(150)
            await J("""(function(){ root.FFF_NO_TUT = 1; root.FFF_SKIP_C2_TRANS = 0; root.FFF_SKIP_C2_CINE = 0; W._c2SkipCine = 0;
                SAVE.chapter = 1; SAVE.ch1 = 0; SAVE.gouki = 1; SAVE.intro = 1; if (SAVE.c2 && SAVE.c2.e) SAVE.c2.e.arrive = 0;
                SAVE.bond = SAVE.bond || {}; SAVE.bond.path = '%s'; W.cut = false; W.dlg = false; W.busy = false;
                if (root.AUDIO && root.AUDIO.preloadMusic) root.AUDIO.preloadMusic('c2complex'); return 1; })()""" % PATH)
            await pg.evaluate(REC); await pg.evaluate(STHOOK); await pg.evaluate(ARCLOG); await pg.evaluate(EVLOG); await pg.evaluate(POS)
            await J(HUSH)
            if MODE == "story": print('dep0', await J('(function(){ if (window.__CATCH) MB.dep0 = 5; return MB.dep0; })()'), flush=True)
            if MODE == "miss": print('dep0', await J('(function(){ MB.dep0 = 0.2; return MB.dep0; })()'), flush=True)
            if MODE == "miss": await pg.evaluate("() => { window.__stDbg = []; }")
            await J("FFF_BIKE.start(function(){ window.__bikeDone=1; window.__ev('sotaKbKeyItem')(); window.__ev('fadeBlack')(window.__ev('sotaShrineOff'), window.__ev('chapterCard')); }, { handoff: 1 }); 1")
        t0 = time.time(); states = []; title_t = None; last_adv = 0; lastp = 0; miss_t = None
        MAXS = 420
        while time.time() - t0 < MAXS:
            s = await pg.evaluate(STATE); s["el"] = round(time.time() - t0, 2); states.append(s)
            if MODE in ("story", "miss") and not castOn[0] and s["stn"]: await cast()
            if time.time() - lastp > 10:
                pass  # no debug screenshots (they time out under load and are not needed for the music judgement)
                lastp = time.time(); print(s["el"], s["phase"], s["stph"], s["dlg"], s["txt"][:50], s["pos"], flush=True)
            if s["title"] and title_t is None: title_t = time.time()
            if title_t and time.time() - title_t > 12: break
            if s["miss"] and MISS_CONT and not steps.get("miss_continue"):
                c = await pg.evaluate("() => { const b=[...document.querySelectorAll('button, [role=button], div')].filter(e=>e.offsetParent && e.children.length===0 && /Continue to Chapter 2/.test(e.textContent)); if(!b.length) return null; const r=b[0].getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }")
                if c:
                    await pg.evaluate("() => { const b=[...document.querySelectorAll('button, [role=button], div')].filter(e=>e.offsetParent && e.children.length===0 && /Continue to Chapter 2/.test(e.textContent)); if(b.length) b[0].click(); }")
                    steps["miss_continue"] = round(time.time()-t0, 2); print("miss continue tapped", steps["miss_continue"], flush=True)
            if MODE == "miss" and not MISS_CONT:
                if s["miss"] and miss_t is None: miss_t = time.time()
                if miss_t and time.time() - miss_t > 8: break
                if s["phase"] in ("plaza_arrival", "title_slam", "live_control"): break
            active = s["ban"] or s["pb"] or s["br"] or (s["stph"] in ("platform",) and s["phase"] not in ("plaza_arrival", "title_slam", "live_control"))
            if s["dlg"] and not active and time.time() - last_adv > 0.45:
                nb = await pg.evaluate("() => { const b=[...document.querySelectorAll('#wdlg.on button')].find(b=>/Next|Continue|Close|OK/i.test(b.textContent) && b.offsetParent && !/Auto/i.test(b.textContent)); if(!b) return null; const r=b.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }")
                if nb and os.environ.get('ADV','tap') == 'click':
                    await pg.evaluate("() => { const b=[...document.querySelectorAll('#wdlg.on button')].find(b=>/Next|Continue|Close|OK/i.test(b.textContent) && b.offsetParent && !/Auto/i.test(b.textContent)); if (b) b.click(); }")
                elif nb: await pg.touchscreen.tap(nb[0], nb[1])
                else: await pg.touchscreen.tap(VW/2, VH*0.88)
                last_adv = time.time()
            await pg.wait_for_timeout(60)
        if castOn[0]: await cdp.send("Page.stopScreencast")
        pass
        await pg.wait_for_timeout(300)
        for i, (ts, d) in enumerate(frames):
            open(f"{OUT}/fr/f{i:05d}.png", "wb").write(base64.b64decode(d))
        rec = await pg.evaluate("() => window.__rec || []")
        stdbg = await pg.evaluate("() => window.__stDbg || []")
        arc = await pg.evaluate("() => window.__arc || []")
        evl = await pg.evaluate("() => window.__evl || []")
        al = await pg.evaluate("() => window.__al || []")
        bond = await J("(function(){ return SAVE.bond && SAVE.bond.path; })()")
        pos = await pg.evaluate("() => window.__pos || []")
        flags_end = await J("(function(){ return { arc: W.ch2IntroArc || 0, chase: W.ch1Chase || 0, track: root.AUDIO && root.AUDIO.st.track }; })()")
        json.dump({"flags_end": flags_end, "route": ROUTE, "pos": pos, "mode": MODE, "path": PATH, "bond": bond, "vp": [VW, VH], "steps": steps, "states": states, "rec": rec, "audio": al, "errors": errs,
                   "frameTs": [ts for ts, _ in frames], "stDbg": stdbg, "arc": arc, "evl": evl}, open(f"{OUT}/log.json", "w"))
        print("done frames", len(frames), "states", len(states), "bond", bond, "steps", steps, "errs", errs[:6], flush=True)
        await browser.close()


async def reset_main(VW, VH, OUT):
    errs = []; steps = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, args=["--autoplay-policy=no-user-gesture-required"])
        ctx = await b.new_context(viewport={"width": VW, "height": VH}, device_scale_factor=1, has_touch=True, is_mobile=True)
        await ctx.add_init_script(INIT)
        pg = await ctx.new_page()
        await pg.route(re.compile(r"^http://127\.0\.0\.1:\d+/index\.html"), lambda r: r.fulfill(body=src, content_type="text/html"))
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(URL, wait_until="load", timeout=90000)
        async def J(c): return await pg.evaluate("(c)=>{try{return window.__ev(c)}catch(e){return '__err:'+String(e&&e.message)}}", c)
        await pg.wait_for_timeout(600)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(900)
        await skipall(pg); await J(HUSH)
        await pg.evaluate("WORLD_API.c2Begin(true)")
        steps["live_control"] = await reach_live(pg)
        await pg.wait_for_timeout(1000)
        steps["menu"] = bool(await tap_find(pg, "#wMenu")); await pg.wait_for_timeout(800)
        steps["settings"] = bool(await tap_find(pg, "button, [data-a]", "SETTINGS")); await pg.wait_for_timeout(800)
        steps["reset_game"] = bool(await tap_find(pg, "#settings [data-a='reset']")); await pg.wait_for_timeout(800)
        if False:
            steps["music_off"] = await J("(function(){ try { root.AUDIO.setMusic(false); return root.AUDIO.st.musicOn; } catch (e) { return 'err ' + e.message; } })()")
        await pg.evaluate(REC); await pg.evaluate(ARCLOG); await pg.evaluate(EVLOG); await pg.evaluate(POS)
        c = await tap_find(pg, "#settings [data-a='askyes']", "Reset chapter")
        steps["reset_chapter"] = bool(c)
        t0 = asyncio.get_event_loop().time(); title_t = None; last_adv = 0; states = []
        while asyncio.get_event_loop().time() - t0 < 240:
            s = await pg.evaluate("() => { const st = FFF_CH2_INTRO.state(); const d = document.getElementById('wdlg'); return { phase: st.phase, dlg: !!(d && d.classList.contains('on')), title: !!document.getElementById('c2TitleSlam') }; }")
            s["el"] = round(asyncio.get_event_loop().time() - t0, 2); states.append(s)
            if s["title"] and title_t is None: title_t = asyncio.get_event_loop().time()
            if title_t and asyncio.get_event_loop().time() - title_t > 10: break
            if s["dlg"] and asyncio.get_event_loop().time() - last_adv > 0.45:
                nb = await pg.evaluate("() => { const b=[...document.querySelectorAll('#wdlg.on button')].find(b=>/Next|Continue|Close|OK/i.test(b.textContent) && b.offsetParent && !/Auto/i.test(b.textContent)); if(!b) return null; const r=b.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]; }")
                if nb: await pg.touchscreen.tap(nb[0], nb[1])
                else: await pg.touchscreen.tap(VW/2, VH*0.88)
                last_adv = asyncio.get_event_loop().time()
            await pg.wait_for_timeout(60)
        flags = await J("(function(){ return { arc: W.ch2IntroArc || 0, chase: W.ch1Chase || 0, track: root.AUDIO.st.track }; })()")
        steps["flags_end"] = flags
        rec = await pg.evaluate("() => window.__rec || []"); arc = await pg.evaluate("() => window.__arc || []")
        evl = await pg.evaluate("() => window.__evl || []"); al = await pg.evaluate("() => window.__al || []"); pos = await pg.evaluate("() => window.__pos || []")
        json.dump({"pos": pos, "mode": "reset", "path": None, "steps": steps, "states": states, "rec": rec, "audio": al, "errors": errs, "arc": arc, "evl": evl}, open(OUT + "/log.json", "w"))
        print("done", steps, "errs", errs[:3], flush=True)
        await b.close()


import json, sys
import json, sys
def bare(s): return (s or '').replace('\u2060', '').strip().strip('\u201c\u201d"').strip()
def judge(D):
    d = json.load(open(D + '/log.json'))
    rec = d['rec']; pos = d.get('pos', []); evl = d.get('evl', [])
    out = {}; fails = []
    def chk(ok, name, detail):
        out[name] = (bool(ok), detail)
        if not ok: fails.append(name)
    ban = [q for q in rec if q['ban']]
    t_ban = ban[0]['t'] if ban else None
    br = [q for q in rec if q['br']]
    t_br = br[0]['t'] if br else None
    pl = [q for q in rec if q['phase'] == 'plaza_arrival']
    t_pl = pl[0]['t'] if pl else None
    lis = None
    ai = [i for i, q in enumerate(rec) if q['phase'] == 'plaza_arrival' and q['who'] == 'Aoi']
    if ai:
        # the line starts when Aoi's box opens (music cuts there); confirm the typed text becomes "Ryo. Listen."
        i0 = ai[0]; t0 = rec[i0]['t']
        typed = [bare(q['dlg']) for q in rec[i0:] if q['who'] == 'Aoi' and q['t'] - t0 < 4000]
        if 'Ryo. Listen.' in typed: lis = rec[i0]
    t_lis = lis['t'] if lis else None
    slam = [q for q in rec if q['phase'] == 'title_slam']
    t_slam = slam[0]['t'] if slam else None
    live = [q for q in rec if q['phase'] == 'live_control' and t_slam and q['t'] > t_slam]
    start = t_ban if t_ban else (t_br + 400 if t_br else None)
    chk(start is not None and t_lis is not None and t_slam is not None, 'reached_ban_or_bridge_listen_title', f"ban {t_ban}, bridge {t_br}, plaza {t_pl}, listen {t_lis}, title {t_slam}")
    if start and t_lis and t_slam:
        seg = [q for q in rec if start <= q['t'] < t_lis - 40]
        bad = [q for q in seg if q['track'] != 'ch1_chase']
        chk(len(seg) > 50 and not bad, 'ch1_chase_from_ban_or_doors_until_ryo_listen', f"{len(seg)} frames, {len(bad)} not ch1_chase; tracks seen {sorted(set(str(q['track']) for q in seg))}; first bad {(bad[0]['t'], bad[0]['phase'], bad[0]['track']) if bad else None}")
        sil = [q for q in rec if t_lis + 250 <= q['t'] < t_slam - 50]
        nb = [q for q in sil if q['track'] is not None]
        chk(len(sil) > 50 and not nb, 'silence_from_ryo_listen_until_title', f"{len(sil)} frames, {len(nb)} with music; tracks {sorted(set(str(q['track']) for q in sil))}")
        sl = [q for q in slam if q['t'] > t_slam + 400]
        chk(bool(sl) and all(q['track'] == 'c2complex' for q in sl), 'c2complex_from_title_slam', f"{len(sl)} slam frames, tracks {sorted(set(str(q['track']) for q in sl))}")
        c2b = [q for q in rec if start <= q['t'] < t_slam - 50 and q['track'] == 'c2complex']
        chk(not c2b, 'no_c2complex_before_title', f"{len(c2b)} frames")
        # continuity of playback position
        ps = [p for p in pos if start - 200 <= p['t'] < t_lis]
        samples = []
        for p in ps:
            m = [x for x in p['med'] + p['bf'] if x[0] == 'ch1_chase']
            if m: samples.append((p['t'], m[0][1]))
        jumps = []
        for (t0, p0), (t1, p1) in zip(samples, samples[1:]):
            # a restart puts the position back near the start; a stalled page (heavy load) freezes the page clock and the
            # audio together or apart, but never rewinds the song. Loop wrap (138 s) excluded.
            if p1 < p0 - 0.5 and p0 < 130: jumps.append((t0, p0, t1, p1))
        span = (samples[-1][1] - samples[0][1]) if len(samples) > 1 else 0
        gaps = []
        if samples:
            if samples[0][0] - start > 1500: gaps.append(('start', start, samples[0][0]))
            for (t0, _), (t1, _) in zip(samples, samples[1:]):
                pass
            if t_lis - samples[-1][0] > 1500: gaps.append(('end', samples[-1][0], t_lis))
        else: gaps.append(('none',))
        chk(len(samples) > 20 and not jumps and not gaps, 'ch1_chase_playback_position_continuous_no_restart', f"{len(samples)} samples, position {samples[0][1] if samples else None} -> {samples[-1][1] if samples else None} (span {span:.2f}s), {len(jumps)} jumps {jumps[:3]}")
        # audible: music gain while ch1_chase in the plaza
        gp = [p['mg'] for p in pos if t_pl and t_pl <= p['t'] < t_lis - 100 and p['track'] == 'ch1_chase' and p['mg'] is not None]
        out['info_plaza_gain'] = (True, f"plaza ch1_chase gain min {min(gp) if gp else None} max {max(gp) if gp else None}")
    cuts = [e for e in evl if 'mus:cut' in e[1]]
    early = [e for e in cuts if not e[1].endswith('aoi_silence')]
    chk(not early, 'no_chase_music_cut_before_ryo_listen', f"cuts {[(e[0], e[1].split(':')[-1]) for e in cuts]}")
    pe = [e for e in d.get('errors', []) if 'pageerror' in e]
    chk(not pe, 'no_pageerror', f"{pe[:2]}")
    return out, fails, d

def run_one(a):
    global ARGS, ROUTE, CATCH, MISS_CONT
    ARGS = a
    global MODE, PATH, VW, VH, OUT, SEED
    MODE = a.mode; PATH = a.path; VW, VH = map(int, a.size.split('x')); OUT = a.out; SEED = a.seed
    os.makedirs(OUT + '/fr', exist_ok=True)
    ROUTE = a.route
    CATCH = ROUTE in ('story_caught', 'journal_unfinished')
    MISS_CONT = ROUTE == 'story_miss_continue'
    if a.route == 'reset':
        VW, VH = map(int, a.size.split('x'))
        os.makedirs(a.out, exist_ok=True)
        asyncio.run(reset_main(VW, VH, a.out))
    else:
        asyncio.run(main())

ROUTES = ['story_caught', 'story_miss_continue', 'journal_unfinished', 'journal_finished', 'reset']
def parent(a):
    out = a.out or tempfile.mkdtemp(prefix='gg290_chase_music_')
    os.makedirs(out, exist_ok=True)
    jobs = []
    routes = a.routes.split(',') if a.routes else ROUTES
    paths = a.paths.split(',') if a.paths else ['balanced', 'fierce', 'strategic']
    for size in a.sizes.split(','):
        for r in routes:
            if r.startswith('story'):
                for p in paths: jobs.append((r, p, size))
            else:
                jobs.append((r, 'balanced', size))
    corpus = os.path.join(a.root, 'tools', 'save_check', 'corpus', 'pub__ch1_done.json')
    def seed_for(r, d):
        if r == 'journal_unfinished': return corpus
        if r == 'journal_finished':
            dd = json.load(open(corpus)); w = dd['storage']['fff_world']
            was_str = isinstance(w, str)
            w2 = json.loads(w) if was_str else w
            w2['chase'] = 1
            dd['storage']['fff_world'] = json.dumps(w2) if was_str else w2
            fn = os.path.join(d, 'seed_chase_finished.json'); json.dump(dd, open(fn, 'w')); return fn
        return None
    def launch(job):
        r, p, size = job
        d = os.path.join(out, f'{r}_{p}_{size}'); os.makedirs(d, exist_ok=True)
        mode = {'story_caught': 'story', 'story_miss_continue': 'miss', 'journal_unfinished': 'journal', 'journal_finished': 'journal', 'reset': 'reset'}[r]
        cmd = [sys.executable, os.path.abspath(__file__), '--one', '--root', a.root, '--route', r, '--mode', mode, '--path', p, '--size', size, '--out', d]
        sd = seed_for(r, d)
        if sd: cmd += ['--seed', sd]
        t0 = time.time()
        try:
            with open(os.path.join(d, 'run.log'), 'w') as lf:
                rc = subprocess.run(cmd, stdout=lf, stderr=subprocess.STDOUT, timeout=a.timeout).returncode
            note = f'exit {rc}'
        except subprocess.TimeoutExpired:
            rc = None; note = f'TIMEOUT after {a.timeout}s (not a pass)'
        return job, d, rc, note, round(time.time() - t0)
    import concurrent.futures
    npass = nfail = 0
    print(f'gg290_chase_music_check ROOT {a.root} out {out}', flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=a.jobs) as ex:
        for job, d, rc, note, secs in ex.map(launch, jobs):
            r, p, size = job
            tag = f'{r}{" " + p if r.startswith("story") else ""} {size}'
            try:
                res, fails, dd = judge(d)
            except Exception as e:
                res = {'run_completed': (False, f'no log ({note}): {e}')}
            if rc != 0: res['run_exit'] = (False, note)
            print(f'== {tag} ({secs}s, {note})', flush=True)
            for k, (ok, det) in res.items():
                if k.startswith('info_'): print(f'   INFO {k} :: {det}', flush=True); continue
                print(f'   {"PASS" if ok else "FAIL"} {tag} :: {k} :: {det}', flush=True)
                if ok: npass += 1
                else: nfail += 1
    print(f'SUMMARY: {npass} PASS, {nfail} FAIL across {len(jobs)} runs', flush=True)
    sys.exit(0 if nfail == 0 else 1)

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('root_pos', nargs='?')
    ap.add_argument('--root')
    ap.add_argument('--one', action='store_true')
    ap.add_argument('--route'); ap.add_argument('--mode'); ap.add_argument('--path', default='balanced')
    ap.add_argument('--size', default='390x844'); ap.add_argument('--out'); ap.add_argument('--seed')
    ap.add_argument('--sizes', default='390x844,375x667'); ap.add_argument('--routes'); ap.add_argument('--paths')
    ap.add_argument('--jobs', type=int, default=3); ap.add_argument('--timeout', type=int, default=600)
    a = ap.parse_args()
    a.root = os.path.abspath(a.root or a.root_pos or os.path.join(HERE, '..', '..'))
    if a.one:
        run_one(a)
    else:
        parent(a)
