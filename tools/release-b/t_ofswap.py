#!/workspace/pwenv/bin/python3
"""t_ofswap.py [tree]: outfit change blank-frame check. Ryo stands in the courtyard wearing Yankii; each switch (to an outfit whose sheet was
never loaded) is watched with back-to-back screenshots of his box for 900 ms. A frame where his box has (almost) no sprite pixels = blank. PASS = 0 blanks."""
import asyncio, sys, os, json, copy, io, time
sys.path.insert(0, '/workspace/bike-merge/harness')
from h import ev, newpage, boot, HUSH
from srv import serve
from playwright.async_api import async_playwright
OUT = os.environ.get('OUT', '/workspace/release-b/logs/ofswap'); TREE = sys.argv[1] if len(sys.argv) > 1 else '/workspace/release-b/wt'; PORT = serve(TREE)
OFS = ['hoodie', 'suit', 'kitsune', 'mariner', 'yuhappi']
async def main():
    errs = []; save = json.load(open(os.path.join(TREE, 'tools/alleycat/save_c1.json'))); res = []
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, PORT, TREE, errs, save=save)
        cons = []; pg.on('console', lambda m: cons.append(m.text) if m.type == 'error' else None)
        await boot(pg, cont=True); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        await ev(pg, "var g=gearS();g.of=g.of||{};['yankii','hoodie','suit','kitsune','mariner','yuhappi'].forEach(function(k){g.of[k]=1});ofWear('ryo','yankii');W.ryo.dir=0;place(W.ryo,0);camera(true);1")
        await pg.wait_for_timeout(2500)
        for k in OFS:
            r = json.loads(await ev(pg, "(function(){var r=W.ryo.el.getBoundingClientRect();return JSON.stringify([r.x,r.y,r.width,r.height])})()"))
            clip = {'x': max(0, r[0]), 'y': max(0, r[1]), 'width': max(4, r[2]), 'height': max(4, r[3])}
            base = await pg.screenshot(clip=clip)
            await ev(pg, "ofWear('ryo','%s');1" % k); t0 = time.time(); fr = []
            while time.time() - t0 < 0.9:
                fr.append(await pg.screenshot(clip=clip))
            od = os.path.join(OUT, k); os.makedirs(od, exist_ok=True); open(od + '/base.png', 'wb').write(base)
            for n, x in enumerate(fr): open(od + '/%03d.png' % n, 'wb').write(x)
            res.append(k); print(k, 'frames', len(fr), flush=True)
            await pg.wait_for_timeout(400)
            await ev(pg, "ofWear('ryo','yankii');1"); await pg.wait_for_timeout(1500)
        await b.close()
    E = [e for e in errs] + [c for c in cons if '404' not in c]; print('ERRS', len(E), E[:3])
    import subprocess; subprocess.run(['/usr/bin/python3', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ofswap_ink.py'), OUT] + res)
asyncio.run(main())
