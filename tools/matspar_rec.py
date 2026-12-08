#!/usr/bin/env python3
"""matspar_rec.py tree outdir path [act] [mode]: records the training-mat spar scene in-game at 1x.
path = fierce|strategic|balanced|none ; act = ryo|aoi ; mode = flow (intro, menu, enhance drill, close -> ending) | spar (intro, Spar button, battle skip) """
import asyncio, sys, os, json, glob, shutil, subprocess, socket, functools, http.server, threading, time
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'alleycat')); from h import *
tree, out, path = sys.argv[1:4]; act = sys.argv[4] if len(sys.argv) > 4 else 'ryo'; mode = sys.argv[5] if len(sys.argv) > 5 else 'flow'
tag = sys.argv[6] if len(sys.argv) > 6 else f'{path}_{act}_{mode}'
os.makedirs(out, exist_ok=True)
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
async def main():
    async with async_playwright() as p:
        TV = time.time(); errs = []; vd = f'/tmp/matv_{tag}'; shutil.rmtree(vd, ignore_errors=True)
        b, ctx, pg = await newpage(p, port, tree, errs, save=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'alleycat/save_c1.json'))), video=vd)
        pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text)); pg.on('response', lambda r: r.status >= 400 and errs.append('http%d:%s' % (r.status, r.url)))
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await ev(pg, "(function(){window.__all=[];var e0=ev;ev=function(s){try{if(/mat|train|enh/.test(s))window.__all.push([Math.round(performance.now()),s])}catch(e){};return e0.apply(this,arguments)};return 1})()")
        await ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;SAVE.enhIntro=1;SAVE.ess=60;1")
        pth = '' if path == 'none' else path
        await ev(pg, "SAVE.bond=SAVE.bond||{};SAVE.bond.path=%s;1" % json.dumps(pth or None))
        if act == 'aoi': await ev(pg, "switchChar('aoi');1")
        await ev(pg, "intGo('train');1"); await pg.wait_for_timeout(2500); await ev(pg, HUSH)
        await ev(pg, "W.dlg=false;W.cut=false;1")
        await ev(pg, "window.__errs=[];1")
        await pg.wait_for_timeout(300); TS = time.time() - TV
        await ev(pg, "trainMat();1")
        print('start', await ev(pg, "JSON.stringify([W.ryo.x,W.ryo.y,W.aoi.x,W.aoi.y,actWho(W.ryo),actWho(W.aoi),W.S,SPW,SPH])"))
        for i in range(80):
            if await pg.evaluate("!!document.querySelector('#wenh.on')"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(900)
        CLICK = "(sel)=>{var b=document.querySelector(sel); if(b) b.click(); return !!b}"
        async def waitEnd(max_ms=9000):
            await pg.wait_for_timeout(300)
            for i in range(max_ms // 100):
                if not await pg.evaluate("!!document.getElementById('matskip')"): break
                await pg.wait_for_timeout(100)
        if mode == 'flow':
            await pg.evaluate(CLICK, '#ehGo'); await pg.wait_for_timeout(700)
            await pg.evaluate(CLICK, '#wenh .erow'); await pg.wait_for_timeout(700)
            await pg.evaluate(CLICK, '#wenh .erow'); await pg.wait_for_timeout(800)
            await pg.evaluate(CLICK, '#ehTrain'); await waitEnd(); await pg.wait_for_timeout(1300)
            await pg.screenshot(path=f'{out}/{tag}_result.png')
            await pg.evaluate(CLICK, '#ehX'); await waitEnd(); await pg.wait_for_timeout(1200)
        elif mode in ('sparwin', 'sparlose', 'spardraw'):
            await ev(pg, "window.__fought=0;fight=function(){window.__fought=1;return 1};1")
            await pg.evaluate(CLICK, '#ehSpar'); await waitEnd(); await pg.wait_for_timeout(900)
            if mode != 'spardraw': await ev(pg, "W.matOut='%s';matEnd();1" % ('win' if mode == 'sparwin' else 'lose'))
            else: await ev(pg, "matEnd();1")
            await waitEnd(); await pg.wait_for_timeout(1200)
        TE = time.time() - TV
        await pg.screenshot(path=f'{out}/{tag}_end.png')
        log = await ev(pg, "JSON.stringify(window.__all)"); print('LOG', log)
        await ctx.close(); await b.close()
        v = glob.glob(vd + '/*.webm')
        if v:
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.2f' % max(0, TS - 0.4), '-t', '%.2f' % (TE - TS + 0.8), '-i', v[0], '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', f'{out}/{tag}.mp4']); shutil.rmtree(vd, ignore_errors=True)
        print('ERR', len(errs), errs[:8]); print('CLIP', f'{out}/{tag}.mp4')
    srv.shutdown()
asyncio.run(main())
