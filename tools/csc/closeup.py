"""GGD-332 close-up review renders of the two combo follow-ups, straight from the in-game rig code (FFF_AMB2.RYOSS / RYOFK + FFF_AMB2.paint)."""
import asyncio, base64, os, subprocess, sys, shutil
sys.path.insert(0, '/workspace/ch2-combined/suites/hh'); from srv import serve
OUT = '/workspace/ch2-combined/review/cheapshot_combo/'; TMP = '/workspace/ch2-combined/ggd332/cu/'
JS = r"""(function(mv, f, look){var T=FFF_TD3, F=FFF_AMB2.rig(); var LW=window.FFF_AMBLW; LW.f=0; LW.look=look; var K=1.2, c=window.__cuC||(window.__cuC=document.createElement('canvas')); c.width=1000;c.height=600; var g=c.getContext('2d');
 g.fillStyle='#2b2d3a';g.fillRect(0,0,1000,600);g.fillStyle='#34364a';g.fillRect(0,560,1000,40);g.strokeStyle='#4a4d63';g.beginPath();g.moveTo(0,560);g.lineTo(1000,560);g.stroke();
 window.FFF_CSC.dx=140*K; window.FFF_CSC.dy=0; var M=F.AMB2[mv], S=M.state(f,'THUG_T',{vx:640,gy:560,view:'side',gap:140},K,true); F.AMB2.paint(g,S,K);
 if(S.dust){F.AMB2.burst&&0;} g.fillStyle='rgba(255,255,255,.75)';g.font='20px sans-serif';g.fillText(mv+'  f '+f.toFixed(1)+(f>=M.ko&&f<M.ko+0.5?'  << HIT':''),16,30); return c.toDataURL('image/png')})"""
async def main():
    from playwright.async_api import async_playwright
    port = serve('/workspace/ch2-combined/wt')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 1000, 'height': 700})).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=180000); await pg.wait_for_timeout(6000)
        for mv, look, name in (('RYOSS', 'c2_bosoD', '01b_back_sweep_slam_closeup'), ('RYOFK', 'c2_bosoD', '02b_front_flying_knee_closeup')):
            d = TMP + mv + '/'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
            for i in range(0, 61):
                u = await pg.evaluate(JS + "('%s',%f,'%s')" % (mv, i * 0.5, look)); open(d + 'f_%03d.png' % i, 'wb').write(base64.b64decode(u.split(',')[1]))
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', '15', '-i', d + 'f_%03d.png', '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', OUT + name + '_halfspeed.mp4'])
            print(mv, 'ok')
        print('ERRS', errs); await b.close()
asyncio.run(main())
