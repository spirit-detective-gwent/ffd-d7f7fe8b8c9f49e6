#!/workspace/pwenv/bin/python3
"""lab.py JSFILE OUTPREFIX : load the page (no game start), run JSFILE (an expression returning {name: dataURL}) and save the PNGs."""
import asyncio, os, sys, json, base64
from pathlib import Path
HERE = Path(__file__).resolve().parent; os.environ.setdefault('TREE', str(HERE.parent.parent))
sys.path.insert(0, str(HERE)); import lib_ch2 as m
from playwright.async_api import async_playwright
m.PORT = int(os.environ.get('PORT', '8988'))
async def main():
    async with async_playwright() as p:
        m.serve(m.PORT, os.environ['TREE']); errs = []
        b = await p.chromium.launch(args=['--disable-dev-shm-usage']); pg = await b.new_page(viewport={'width': 390, 'height': 844})
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); html = m.body()
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await pg.route('**/index.html', rt); await pg.goto(f'http://127.0.0.1:{m.PORT}/index.html', timeout=120000); await pg.wait_for_timeout(2500)
        r = await m.ev(pg, open(sys.argv[1]).read())
        if isinstance(r, str): print(r[:2000]); r = {}
        for k, v in (r or {}).items():
            if isinstance(v, str) and v.startswith('data:image'):
                open(f'{sys.argv[2]}_{k}.png', 'wb').write(base64.b64decode(v.split(',', 1)[1])); print('wrote', k)
            else: print(k, v)
        print('errs', errs[:5]); await b.close()
asyncio.run(main())
