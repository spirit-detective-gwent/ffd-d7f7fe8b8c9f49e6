#!/usr/bin/env python3
"""Permanent Indoor-Smog Regression Gate (v6.7.48+).

Asserts that the outdoor Chapter 1 purple smog/haze overlay (#smogCv / smogRender):
1. Static guardrails:
   - CSS rule #world.inside #smogCv{display:none!important} exists.
   - smogRender()'s indoor early-return path clears/hides _smogCv (calls smogHide()).
   - wfxTick()'s !live early-return path hides _smogCv (calls smogHide()).
2. Live Playwright checks (390x844 mobile viewport):
   - Outdoors with smog released: #smogCv IS visible (display !== 'none'), has painted
     pixels, and screenshot pixel scan detects purple smog outdoors (prevents trivial pass).
   - Every interior room in the game's INT table (Nurse's Office, Training Room, Hallway,
     all Library / Art & Music / Cafeteria / Storehouse / Gym rooms, and Ch2 interiors):
       * #smogCv is display:none (or absent) and has 0 painted alpha pixels.
       * 0 smog drawImage/clearRect calls run on _smogCtx while indoors (~1 s on key rooms).
       * Screenshot top/bottom band pixel scan on key interiors finds no purple smog band.
   - playGymSmogCombo() indoor-to-outdoor cutaway from Nurse's Office still renders outdoor
     smog during the cutaway and cleanly hides/clears #smogCv when returning indoors.
"""
import argparse, asyncio, functools, http.server, io, os, re, socketserver, sys, threading
from PIL import Image

class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

socketserver.ThreadingTCPServer.allow_reuse_address = True
socketserver.ThreadingTCPServer.daemon_threads = True

def start_server(site):
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(_QuietHandler, directory=site))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port

def check_static(site):
    passes, fails = [], []
    idx = os.path.join(site, 'index.html')
    with open(idx, 'r', encoding='utf-8') as f:
        html = f.read()

    # 1. CSS guardrail
    if re.search(r'#world\.inside\s+#smogCv\s*\{\s*display\s*:\s*none\s*!important\s*\}', html):
        passes.append('static: CSS #world.inside #smogCv { display:none!important } present')
    else:
        fails.append('static: missing CSS guardrail #world.inside #smogCv { display:none!important }')

    # 2. smogRender() indoor early-return must hide/clear _smogCv
    m2 = re.search(r'function smogRender\(now\)\s*\{(.{0,260})', html, re.S)
    if not m2:
        fails.append('static: smogRender(now) not found')
    else:
        head = m2.group(1)
        if re.search(r'if\s*\(\s*W\.inside\s*\|\|\s*!W\.on\s*\)\s*return\s*;', head):
            fails.append('static: smogRender() returns early on (W.inside || !W.on) WITHOUT hiding/clearing _smogCv')
        elif 'smogHide()' in head or ('clearRect' in head and "display = 'none'" in head):
            passes.append('static: smogRender() indoor early-return hides/clears _smogCv')
        else:
            fails.append('static: smogRender() indoor early-return does not clearly hide/clear _smogCv')

    # 3. wfxTick() !live early-return must hide _smogCv
    mw = re.search(r'function wfxTick\(\)\s*\{(.{0,700})', html, re.S)
    if not mw:
        fails.append('static: wfxTick() not found')
    else:
        whead = mw.group(1)
        if re.search(r'if\s*\(\s*!live\s*\)\s*return\s*;', whead):
            fails.append('static: wfxTick() returns early on !live WITHOUT hiding _smogCv')
        elif 'smogHide' in whead or '_smogCv' in whead:
            passes.append('static: wfxTick() !live path hides _smogCv')
        else:
            fails.append('static: wfxTick() !live path does not hide _smogCv')

    return passes, fails

def purple_band_ratio(png_bytes):
    """Return (top_ratio, bot_ratio) of deep purple smog pixels in top/bottom 140px bands."""
    im = Image.open(io.BytesIO(png_bytes)).convert('RGB')
    w, h = im.size
    px = im.load()
    def band_ratio(y0, y1):
        tot = 0
        purp = 0
        for y in range(y0, y1, 3):
            for x in range(0, w, 3):
                r, g, b = px[x, y]
                tot += 1
                if b >= 70 and r >= 35 and b > g * 1.65 and r > g * 1.35 and (b - g) >= 35:
                    purp += 1
        return purp / max(1, tot)
    return band_ratio(0, min(140, h)), band_ratio(max(0, h - 140), h)

async def check_live(site):
    from playwright.async_api import async_playwright
    passes, fails = [], []
    srv, port = start_server(site)
    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(
                headless=True,
                args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
                      '--autoplay-policy=no-user-gesture-required', '--disable-dev-shm-usage']
            )
            ctx = await browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
            page = await ctx.new_page()

            html = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
            needle = 'var W = { guards: [], paused: false'
            assert needle in html, 'world anchor not found'
            html = html.replace(needle, 'root.__ev=function(s){return eval(s)};' + needle, 1)
            await page.route('**/index.html**', lambda route: route.fulfill(body=html, content_type='text/html'))

            await page.goto(f'http://127.0.0.1:{port}/index.html', wait_until='domcontentloaded', timeout=120000)
            await page.wait_for_function('() => !!window.WORLD_API && !!window.__ev', timeout=60000)
            await asyncio.sleep(0.5)

            async def ev(code):
                return await page.evaluate("(c)=>{try{var r=window.__ev(c);return r===undefined?null:r}catch(e){return '__err:'+String(e&&e.message||e)}}", code)

            # Boot directly into Ch1 overworld with smog released
            await page.evaluate('() => window.WORLD_API.enter(true)')
            await asyncio.sleep(0.8)
            await ev("""(function(){
                try { if (window.FFF_SILINTRO_STOP) window.FFF_SILINTRO_STOP(); } catch(e){}
                document.querySelectorAll('.fff-silintro').forEach(function(e){ e.remove(); });
                try { if (typeof unstage === 'function') unstage(); } catch(e){}
                W.scGen = (W.scGen | 0) + 1;
                SAVE.intro = 1; SAVE.chapter = 1; SAVE.ch = 1;
                SAVE.sc = SAVE.sc || {};
                SAVE.sc.nurse = 1; SAVE.sc.nurse2 = 1; SAVE.sc.after = 1; SAVE.sc.why = 1;
                SAVE.sc.ch1SmogOut = 1; SAVE.sc.ch1SmogCombo = 1;
                W.dlg = false; W.busy = false; W.scr = 0; W.cut = false; W.paused = false; W.fading = 0; W.path = [];
                var d = document.getElementById('wdlg'); if (d) { d.className = ''; d.innerHTML = ''; }
                var wo = document.getElementById('wopen'); if (wo) { wo.className = ''; wo.style.display = 'none'; }
                var wf = document.getElementById('wifade'); if (wf) { wf.classList.remove('on'); }
                W.ryo.x = 2040; W.ryo.y = 2100; W.aoi.x = 2040; W.aoi.y = 2150;
                resetTrail(2040, 2100, 3);
                camera(true);
                window.WORLD_API.setSmogStage(1);
                return 1;
            })()""")
            await asyncio.sleep(0.5)

            # 1. Positive outdoor check: smog MUST be visible outdoors
            out_state = await ev("""(function(){
                var cv = document.getElementById('smogCv');
                if (!cv) return { missing: true };
                var ctx = cv.getContext('2d'), d = ctx.getImageData(0, 0, cv.width, cv.height).data, nz = 0;
                for (var i = 3; i < d.length; i += 64) if (d[i] > 10) nz++;
                return { disp: getComputedStyle(cv).display, nz: nz };
            })()""")
            out_png = await page.screenshot()
            out_top, out_bot = purple_band_ratio(out_png)
            if out_state.get('missing') or out_state.get('disp') == 'none' or out_state.get('nz', 0) < 100 or max(out_top, out_bot) < 0.08:
                fails.append(f'live outdoors: smog NOT visible outdoors! state={out_state} top={out_top:.2f} bot={out_bot:.2f}')
            else:
                passes.append(f'live outdoors: smog visible (disp={out_state["disp"]}, nz={out_state["nz"]}, purple_top={out_top:.2f})')

            # Instrument _smogCtx drawImage / clearRect to verify 0 indoor per-frame painting
            await ev("""(function(){
                window.__smogOps = { draw: 0, clear: 0 };
                if (_smogCtx && !_smogCtx.__smogWrapped) {
                    _smogCtx.__smogWrapped = 1;
                    var d0 = _smogCtx.drawImage.bind(_smogCtx);
                    var c0 = _smogCtx.clearRect.bind(_smogCtx);
                    _smogCtx.drawImage = function(){ window.__smogOps.draw++; return d0.apply(this, arguments); };
                    _smogCtx.clearRect = function(){ window.__smogOps.clear++; return c0.apply(this, arguments); };
                }
                return 1;
            })()""")

            # 2. Enumerate EVERY interior room in INT (Ch1 + Ch2)
            room_ids = await ev("Object.keys(INT)")
            if not isinstance(room_ids, list) or len(room_ids) < 5:
                fails.append(f'live rooms: could not enumerate INT ({room_ids})')
                room_ids = ['room', 'train', 'hall']

            key_pixel_rooms = {'room', 'train', 'hall'}
            for rid in room_ids:
                if 'lib' in rid.lower() or rid.startswith('l_'):
                    key_pixel_rooms.add(rid)
                    break
            for rid in room_ids:
                is_c2 = await ev(f"!!(INT[{rid!r}] && INT[{rid!r}].c2)")
                if is_c2:
                    key_pixel_rooms.add(rid)
                    break

            checked_rooms = 0
            room_fails = []
            for idx_r, rid in enumerate(room_ids):
                enter_res = await ev(f"""(function(){{
                    try {{
                        W.dlg = false; W.busy = false; W.cut = false; W.fading = 0; W.dgF = [];
                        intGo({rid!r}, {{}});
                        W.dgF = [];
                        return W.inside && W.inside.id;
                    }} catch (e) {{ return '__err:' + e.message; }}
                }})()""")
                if not enter_res or str(enter_res).startswith('__err:'):
                    continue
                checked_rooms += 1
                await asyncio.sleep(0.06)
                await page.evaluate('() => { window.__smogOps = { draw: 0, clear: 0 }; }')
                wait_s = 0.9 if rid in ('room', 'train', 'hall') else 0.08
                await asyncio.sleep(wait_s)

                st = await ev("""(function(){
                    var cv = document.getElementById('smogCv');
                    if (!cv) return { disp: 'none', nz: 0, ops: window.__smogOps };
                    var ctx = cv.getContext('2d'), d = ctx.getImageData(0, 0, cv.width, cv.height).data, nz = 0;
                    for (var i = 3; i < d.length; i += 128) if (d[i] > 10) nz++;
                    return { disp: getComputedStyle(cv).display, nz: nz, ops: window.__smogOps };
                })()""")

                if st.get('disp') != 'none' or st.get('nz', 0) > 0:
                    room_fails.append(f'{rid}: smog visible/painted indoors (disp={st.get("disp")}, nz={st.get("nz")})')
                elif (st.get('ops') or {}).get('draw', 0) > 0 or (st.get('ops') or {}).get('clear', 0) > 0:
                    room_fails.append(f'{rid}: per-frame smog canvas work indoors ({st.get("ops")})')

                if rid in key_pixel_rooms:
                    shot = await page.screenshot()
                    tr, br = purple_band_ratio(shot)
                    if tr > 0.12 or br > 0.12:
                        room_fails.append(f'{rid}: purple smog band in screenshot (top={tr:.2f}, bot={br:.2f})')

            if room_fails:
                for rf in room_fails[:12]:
                    fails.append('live indoor: ' + rf)
                if len(room_fails) > 12:
                    fails.append(f'live indoor: ... and {len(room_fails) - 12} more rooms failed')
            else:
                passes.append(f'live indoor: all {checked_rooms}/{len(room_ids)} INT rooms clean (display:none, 0 pixels, 0 per-frame smog ops, 0 purple band)')

            # 3. Verify playGymSmogCombo() cutaway from inside Nurse's Office still works and hides smog on return
            await ev("(function(){ W.scGen=(W.scGen|0)+1; W.dlg=false; W.cut=false; W.busy=false; W.dgF=[]; intGo('room', {}); return 1; })()")
            await asyncio.sleep(0.25)
            combo = await page.evaluate("""() => new Promise(resolve => {
                let done = false;
                const t = setTimeout(() => { if (!done) { done = true; resolve({ timeout: true }); } }, 5000);
                window.__smogOps = { draw: 0, clear: 0 };
                window.WORLD_API.playGymSmogCombo(() => {
                    if (done) return; done = true; clearTimeout(t);
                    const cv = document.getElementById('smogCv');
                    resolve({
                        sawOutdoorDraw: (window.__smogOps && window.__smogOps.draw > 0),
                        endDisp: cv ? getComputedStyle(cv).display : 'none',
                        endInside: window.FFF_NGS_WORLD.W.inside && window.FFF_NGS_WORLD.W.inside.id
                    });
                }, { part1Ms: 200, part2Ms: 600 });
            })""")
            if combo.get('timeout') or not combo.get('sawOutdoorDraw') or combo.get('endDisp') != 'none' or combo.get('endInside') != 'room':
                fails.append(f'live smogCombo cutaway: unexpected result {combo}')
            else:
                passes.append(f"live smogCombo cutaway: outdoor sweep drew smog and cleanly hid #smogCv on return to Nurse's Office ({combo})")

            await browser.close()
    finally:
        srv.shutdown()
    return passes, fails

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default='.')
    ap.add_argument('--static', action='store_true')
    args = ap.parse_args()

    passes, fails = check_static(args.site)
    if not args.static:
        lp, lf = asyncio.run(check_live(args.site))
        passes.extend(lp)
        fails.extend(lf)

    for p in passes:
        print('PASS:', p)
    for fl in fails:
        print('FAIL:', fl)
    print(f'indoor_smog_check: {len(passes)} PASS, {len(fails)} FAIL')
    sys.exit(0 if not fails else 1)

if __name__ == '__main__':
    main()
