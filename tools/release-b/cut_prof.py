#!/workspace/pwenv/bin/python3
"""trace the main thread around world:sota:rack:cut (the lot run's teleport under black) and list the biggest events inside the long task"""
import asyncio, sys, os, json, time, copy
sys.path.insert(0, '/workspace/bike-merge/harness')
from h import ev, newpage, boot, HUSH
from srv import serve
from playwright.async_api import async_playwright
TREE = os.environ.get('SITE', '/workspace/release-b/wt'); PORT = serve(TREE)
async def main():
    errs = []; save = json.load(open(os.path.join(TREE, 'tools/alleycat/save_c1.json')))
    s = copy.deepcopy(save); s['ch1'] = 0; s['ch2'] = 0; s['chapter'] = 1; s.pop('chase', None); s.pop('bike', None); s['gouki'] = 1; s['sc'].pop('ending', None)
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, PORT, TREE, errs, save=s)
        await pg.add_init_script("window.FFF_MB_DEMO=1;window.FFF_BIKE_BOT='pro';"); await pg.reload(); await pg.wait_for_timeout(2500)
        await boot(pg, cont=True); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        await ev(pg, "W.dlg=true; mbPreload(); 1"); await pg.wait_for_timeout(9000)
        cdp = await ctx.new_cdp_session(pg); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', {'interval': 200}); await cdp.send('Profiler.start')
        await ev(pg, "sotaShrineSet(); W.ryo.x=548; W.ryo.y=1500; W.aoi.x=584; W.aoi.y=1506; place(W.ryo,0); place(W.aoi,0); camera(true); W.dlg=true; W.cut=true; sotaRackHandoff(function(){ W.dlg=false; }); 'ok'")
        await pg.wait_for_timeout(6000)
        pr = await cdp.send('Profiler.stop'); json.dump(pr['profile'], open('/workspace/release-b/logs/cut_prof.json','w')); await b.close()
asyncio.run(main())
