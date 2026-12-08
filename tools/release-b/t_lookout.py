#!/workspace/pwenv/bin/python3
"""t_lookout.py: opens the Ch2 lookout talk (CH2BAN.lookout) and reads the first narration line off the screen; checks no console/page errors."""
import asyncio, sys, os, json
sys.path.insert(0, '/workspace/bike-merge/harness')
from h import ev, newpage, boot, HUSH
from srv import serve
from playwright.async_api import async_playwright
TREE = sys.argv[1] if len(sys.argv) > 1 else '/workspace/release-b/wt'; PORT = serve(TREE)
async def main():
    errs = []; save = json.load(open(os.path.join(TREE, 'tools/alleycat/save_c1.json')))
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, PORT, TREE, errs, save=save)
        cons = []; pg.on('console', lambda m: cons.append(m.text) if m.type == 'error' else None)
        await boot(pg, cont=True); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        await ev(pg, "W.dlg=false;W.busy=false;CH2BAN.lookout();1"); await pg.wait_for_timeout(4000)
        txt = await ev(pg, "(document.querySelector('#dlg')||document.querySelector('.dlg')||document.body).innerText.slice(0,400)")
        await pg.screenshot(path='/workspace/release-b/logs/lookout.png')
        await b.close()
    ok = 'Chiyo' in txt and 'Lucky 7 corner' not in txt.split('\n')[0]
    print('TEXT', json.dumps(txt[:300])); print('ERRS', errs[:3], [c for c in cons if '404' not in c][:3])
    print('RESULT lookout', 'PASS' if ok and not errs else 'FAIL')
asyncio.run(main())
