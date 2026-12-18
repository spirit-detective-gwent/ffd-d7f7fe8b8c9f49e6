#!/workspace/pwenv/bin/python3
"""react_bake.py [outdir] [only,bases] : bakes the drawn opener-reaction sheets (react.html) for every Ch2 crew look the gang openers can hit,
on each look's own rig, at its walk-sheet scale. Writes <outdir>/hbr_<base>.webp (default world/) and tools/hanabi/hbr_meta.json
(per-frame anchor x + shadow span), then refreshes the HBR_META block in hanabi2.js (re-run apply.py after)."""
import asyncio, sys, os, json, base64, functools, http.server, threading, re
HERE = os.path.dirname(os.path.abspath(__file__)); TOOLS = os.path.dirname(HERE)
LOOKS = {  # base sheet name -> (rig, global, setter, look, scale)  (the same K as each rig's own bake.html)
    'c2_bosoK1': ('ch2redraw/cast2.js', 'PUNK', 'use', 'K1', 1.08), 'c2_bosoK2': ('ch2redraw/cast2.js', 'PUNK', 'use', 'K2', 1.08),
    'c2_hustlerY': ('ch2redraw/cast2.js', 'PUNK', 'use', 'HU', 1.08),
    'c2_punkY1': ('punksredraw/punks.js', 'PUNK', 'use', 'Y1', 1.08), 'c2_punkY2': ('punksredraw/punks.js', 'PUNK', 'use', 'Y2', 1.08), 'c2_punkY3': ('punksredraw/punks.js', 'PUNK', 'use', 'Y3', 1.08),
    'c2_suitN1': ('suitsredraw/suits.js', 'SUITS', 'setLook', 'suit', 0.97), 'c2_suitN2': ('suitsredraw/suits.js', 'SUITS', 'setLook', 'runner', 0.97)}
def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=TOOLS); h.log_message = lambda *a: None
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=s.serve_forever, daemon=True).start(); return s, s.server_address[1]
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(TOOLS, '..', 'world'); only = sys.argv[2].split(',') if len(sys.argv) > 2 else list(LOOKS)
    mp = os.path.join(HERE, 'hbr_meta.json'); META = json.load(open(mp)) if os.path.exists(mp) else {}
    srv, port = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        for base in only:
            rig, obj, setter, look, k = LOOKS[base]
            await pg.goto('http://127.0.0.1:%d/hanabi/react.html?rig=%s&obj=%s' % (port, rig, obj)); await pg.wait_for_timeout(1500); print('pgerr', errs[:3]) if errs else None; await pg.wait_for_function('window.READY')
            r = await pg.evaluate('bakeReact(%s,%s,%s)' % (json.dumps(look), json.dumps(setter), k))
            open(os.path.join(out, 'hbr_%s.webp' % base), 'wb').write(base64.b64decode(r['img'].split(',')[1])); META[base] = r['meta']
            bad = [i for i, m in enumerate(r['meta']) if m['fit'][0] < 0 or m['fit'][1] > 319 or m['fit'][2] < 0]
            print(base, 'ok', 'CLIPPED frames %s' % bad if bad else '')
        await b.close()
    json.dump(META, open(mp, 'w'), indent=0)
    hb = os.path.join(HERE, 'hanabi2.js'); s = open(hb).read()
    slim = {k: [[m['ax'], m['sx'][0], m['sx'][1]] for m in v] for k, v in META.items()}
    s2 = re.sub(r'/\*@@HBR_META\*/.*?/\*@@HBR_META_END\*/', lambda _m: '/*@@HBR_META*/' + json.dumps(slim, separators=(',', ':')) + '/*@@HBR_META_END*/', s, flags=re.S)
    if s2 != s: open(hb, 'w').write(s2); print('hanabi2.js HBR_META updated')
    print('errors', errs[:5])
asyncio.run(main())
