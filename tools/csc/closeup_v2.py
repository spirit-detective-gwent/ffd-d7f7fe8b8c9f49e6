
import asyncio, base64, os, subprocess, sys, shutil
sys.path.insert(0, '/workspace/ch2-combined/suites/hh'); from srv import serve
OUT = '/workspace/ch2-combined/review/cheapshot_combo/'; TMP = '/workspace/ch2-combined/ggd333/cu/'
JS = r"""(function(mv, f, look){var F=FFF_AMB2.rig(); var LW=window.FFF_AMBLW; LW.f=0; LW.look=look; var K=1.2, c=window.__cuC||(window.__cuC=document.createElement('canvas')); c.width=1000;c.height=600; var g=c.getContext('2d');
 g.fillStyle='#2b2d3a';g.fillRect(0,0,1000,600);g.fillStyle='#34364a';g.fillRect(0,540,1000,60);g.strokeStyle='#4a4d63';g.beginPath();g.moveTo(0,540);g.lineTo(1000,540);g.stroke();
 window.FFF_CSC.dx=150*K; window.FFF_CSC.dy=0; var M=F.AMB2[mv], S=M.state(f,'THUG_T',{vx:600,gy:540,view:'side',gap:150},K,true); g.setTransform(1,0,0,1,0,0); F.AMB2.paint(g,S,K); g.setTransform(1,0,0,1,0,0);
 g.fillStyle='rgba(255,255,255,.75)';g.font='20px sans-serif';g.fillText(mv+'  f '+f.toFixed(1),16,30); return c.toDataURL('image/png')})"""
MOVES = [m.split(':') for m in os.environ.get('MV','RYOSS:01b_back_sweep_slam_closeup,RYOFK:02b_front_flying_knee_closeup,AOIHK:03b_aoi_back_hammerlock_crack_closeup,AOILH:04b_aoi_front_leg_hook_slam_closeup').split(',')]
VID = os.environ.get('VID','0') == '1'
async def main():
    from playwright.async_api import async_playwright
    port = serve('/workspace/ch2-combined/wt')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        pg = await (await b.new_context(viewport={'width': 1000, 'height': 700})).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=180000); await pg.wait_for_function('window.FFF_AMB2&&window.FFF_CSC', timeout=120000); await pg.wait_for_timeout(1500)
        for mv, name in MOVES:
            N = await pg.evaluate("FFF_AMB2.rig().AMB2['%s'].N" % mv)
            d = TMP + mv + '/'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
            step = 0.5 if VID else 1.0
            n = int(N / step) + 1
            for i in range(n):
                try: u = await pg.evaluate(JS + "('%s',%f,'c2_bosoD')" % (mv, i * step))
                except Exception as ex: print('ERR', mv, i*step, str(ex)[:300]); break
                open(d + 'f_%03d.png' % i, 'wb').write(base64.b64decode(u.split(',')[1]))
            if VID:
                subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-framerate', '30', '-i', d + 'f_%03d.png', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', OUT + name + '_halfspeed.mp4'])
            else:
                subprocess.run('ffmpeg -loglevel error -y -framerate 1 -i %sf_%%03d.png -vf "crop=700:420:250:150,scale=280:-1,tile=6x6" -frames:v 1 %s../%s_sheet.png' % (d, d, mv), shell=True)
            print(mv, 'ok', N)
        print('ERRS', errs); await b.close()
asyncio.run(main())
