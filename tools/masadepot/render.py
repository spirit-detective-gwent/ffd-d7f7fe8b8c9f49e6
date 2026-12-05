#!/workspace/pwenv/bin/python3
import asyncio, base64, sys, os
from playwright.async_api import async_playwright
KEYS = sys.argv[1].split(',') if len(sys.argv) > 1 else ['dyard','dclock','dbay','dcrate','dcold','dcage','dbike','dloft','dbreak','dtun','dman','dant','dshut']
OUT = '/workspace/masa-depot/look/prev'; os.makedirs(OUT, exist_ok=True)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file:///workspace/masa-depot/wt/tools/masadepot/preview.html'); await pg.wait_for_function('window.READY')
        for k in KEYS:
            d = await pg.evaluate("k=>draw(k,{dbg:%s})" % ('true' if os.environ.get('DBG') else 'false'), k)
            open(f'{OUT}/{k}.png', 'wb').write(base64.b64decode(d.split(',')[1]))
        print('errs', errs); await b.close()
asyncio.run(main())
