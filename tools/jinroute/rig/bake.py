#!/workspace/pwenv/bin/python3
# bake.py [outdir] [bosses NAILS,TETSU,JIN] [only,keys] : serves this folder on a free port, paints every sheet with boss.js in headless
# Chromium (bake.html). Default outdir: ../../world. File names (see NOTES.md):
#   NAILS -> world/mb2_arcadeB_<key>.webp (new; the old sheets are embedded in index.html, the FFF_BOSSR block re-points them)
#   TETSU -> world/chinpira1B_<key>.webp (new, same reason)
#   JIN   -> world/mb2_gameK_<key>.webp (in place: same names + layouts, so every existing alias keeps working)
#   strike poses -> world/bsp_nails_{w,c}.webp, bsp_punk_{w,c}.webp (Tetsu's), bsp_jin_{w,c}.webp (in place)
import asyncio, sys, os, base64, socket, threading, http.server, functools, json
HERE = os.path.dirname(os.path.abspath(__file__))  # jinroute copy of tools/bossredraw/bake.py: Chip / Ogata / Kanzaki + seated sheets
KEYS = {'CHIP': ['walk', 'run', 'idle', 'hurt', 'kn', 'map', 'fig', 'sit'], 'OGATA': ['walk', 'run', 'idle', 'hurt', 'kn', 'map', 'fig', 'sit'], 'KANZAKI': ['walk', 'run', 'idle', 'hurt', 'kn', 'map', 'fig', 'sit'], 'JINSIT': ['sit'],'NAILS': ['walk', 'run', 'idle', 'hurt', 'kn', 'lie', 'down', 'map', 'fig', 'fig_hurt', 'fig_down', 'bsp_w', 'bsp_c'],
        'TETSU': ['walk', 'run', 'swag', 'idle', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down', 'bsp_w', 'bsp_c'],
        'JIN': ['walk', 'run', 'idle', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down', 'bsp_w', 'bsp_c']}
PRE = {'CHIP': 'jr_chip_', 'OGATA': 'jr_ogata_', 'KANZAKI': 'j6_kanzaki_', 'JINSIT': 'mb2_game_','NAILS': 'mb2_arcadeB_', 'TETSU': 'chinpira1B_', 'JIN': 'mb2_gameKB_'}
BSP = {'NAILS': 'nails', 'TETSU': 'punk', 'JIN': 'jin'}
def fname(v, k): return f'bsp_{BSP[v]}_{k[4:]}.webp' if k.startswith('bsp_') else f'{PRE[v]}{k}.webp'
def serve():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=HERE); h.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv, port
async def main():
    from playwright.async_api import async_playwright
    out = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != '-' else os.path.join(HERE, '..', 'art')
    bosses = sys.argv[2].split(',') if len(sys.argv) > 2 else ['CHIP', 'OGATA', 'KANZAKI', 'JINSIT']
    only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
    os.makedirs(out, exist_ok=True); srv, port = serve(); errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(f'http://127.0.0.1:{port}/bake.html'); await pg.wait_for_function('window.READY')
        for v in bosses:
            rv = 'JIN' if v == 'JINSIT' else v; print(v, 'calib', json.dumps(await pg.evaluate('v=>calib(v)', rv)), flush=True)
            for k in KEYS[v]:
                if only and k not in only: continue
                d = await pg.evaluate('a=>bake(a[0],a[1])', [rv, k])
                open(os.path.join(out, fname(v, k)), 'wb').write(base64.b64decode(d.split(',')[1]))
            print('baked', v, flush=True)
        await b.close()
    srv.shutdown()
    if errs: print('ERRORS', errs); sys.exit(1)
asyncio.run(main())
