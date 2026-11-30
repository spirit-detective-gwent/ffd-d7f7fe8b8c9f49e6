"""v6568-hhsp: a short clip + a still of each fighter's SPECIAL in a real Kitsune BOY match (dpr 3, crisp fighter overlay on).
usage: clip_specials.py ROOT OUTDIR [fighters]  ->  OUTDIR/special_<id>.mp4 (about 2.4 s) + OUTDIR/special_<id>.png
The foe's AI is parked; for the Iai Counter the foe throws a punch into the stance. Video is the page screencast, cut with ffmpeg."""
import asyncio, sys, json, os, time, subprocess, glob, shutil
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools'); from h import *; from srv import serve
ROOT, OUT = sys.argv[1], sys.argv[2]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
# fighter: (foe, my x, foe x, still at seconds after the tap, foe punches at seconds)
PLAN = {'ryo': ('goda', 120, 250, 0.36, None), 'aoi': ('masa', 150, 205, 0.22, None), 'masa': ('jin', 150, 215, 0.5, 0.05),
        'nails': ('aoi', 110, 250, 0.3, None), 'goda': ('ryo', 150, 200, 0.42, None), 'jin': ('goda', 150, 195, 0.3, None)}
async def main():
    port = serve(ROOT); errs = []; vd = '/tmp/clipvid'; shutil.rmtree(vd, ignore_errors=True); os.makedirs(vd); os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=3, record_video_dir=vd, record_video_size={'width': 390, 'height': 844})
        T0 = time.monotonic(); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        html = body(os.path.join(ROOT, 'index.html'))
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await pg.route('**/index.html', rt); await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(2500)
        await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(SAVE0)); await pg.reload(); await pg.wait_for_timeout(2500)
        await boot(pg, cont=True); await ev(pg, HUSH); await ev(pg, "SAVE.hh={own:1,tip:1};save();1")
        cuts = {}
        for me, (foe, px, ex, still, punch) in PLAN.items():
            if ONLY and me not in ONLY: continue
            await ev(pg, "FFF_HH.cur()&&FFF_HH.cur().kill(true);FFF_HH.play({foe:'%s',foeSt:1,me:'%s',title:'VS CPU',onEnd:function(){}});1" % (foe, me))
            for i in range(80):
                await pg.wait_for_timeout(250)
                if await ev(pg, "var H=FFF_HH.cur();H?H.st()+'/'+H.G.phase():'none'") == 'play/fight': break
            await ev(pg, "var G=FFF_HH.cur().G,pe=G._pe(),P=pe[0],E=pe[1];P.x=%d;E.x=%d;P.face=1;E.face=-1;P.st=E.st='idle';P.vx=E.vx=0;E.ai=false;E.want={};window.__park=setInterval(function(){P.hp=P.max;E.hp=Math.max(E.hp,E.max*0.5)},100);1" % (px, ex))
            await pg.wait_for_timeout(700); t_a = time.monotonic() - T0
            await ev(pg, "var G=FFF_HH.cur().G;G.press('sp');setTimeout(function(){G.release('sp')},60);1")
            if punch is not None:
                await pg.wait_for_timeout(int(punch * 1000)); await ev(pg, "var G=FFF_HH.cur().G,E=G._pe()[1];E.ai=true;E.aiT=99;E.want={act:'p'};setTimeout(function(){E.want={}},150);1")
                await pg.wait_for_timeout(int(max(0, still - punch) * 1000))
            else: await pg.wait_for_timeout(int(still * 1000))
            mv = await ev(pg, "var P=FFF_HH.cur().G._pe()[0];JSON.stringify({st:P.st,sk:P.mv&&P.mv.sk,n:P.mv&&P.mv.n,pose:P.mv&&P.mv.pose})")
            await pg.screenshot(path=f'{OUT}/special_{me}.png'); await pg.wait_for_timeout(1500); t_b = time.monotonic() - T0
            await ev(pg, "clearInterval(window.__park);1"); cuts[me] = (t_a - 0.5, t_b + 0.2); print(me, mv, round(t_a, 2), round(t_b, 2), flush=True)
        await ev(pg, "FFF_HH.cur()&&FFF_HH.cur().kill(true);1"); await ctx.close(); await b.close()
    src = glob.glob(vd + '/*.webm')[0]
    for me, (a, z) in cuts.items():
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.2f' % a, '-i', src, '-t', '%.2f' % (z - a), '-vf', 'scale=390:-2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-an', f'{OUT}/special_{me}.mp4'], check=True)
    print('errs', errs[:5])
asyncio.run(main())
