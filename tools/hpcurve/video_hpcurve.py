#!/workspace/pwenv/bin/python3
"""t854u review clip: Kaneda's upstairs (sentoK) at real speed, guards turning with their cones. -> review_hpcurve/turning_sentoK.mp4"""
import asyncio, sys, functools, threading, subprocess, glob, os
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h
from playwright.async_api import async_playwright
OUT = Path('/workspace/fff-testenv/out/v6568/review_hpcurve'); VD = Path('/tmp/hpc/vid'); VD.mkdir(parents=True, exist_ok=True)
for f in VD.glob('*.webm'): f.unlink()
class VGame(h.Game):
    async def __aenter__(self):
        self.srv = h.TS(('127.0.0.1', self.port), functools.partial(h.Q, directory=str(h.INDEX.parent)))
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.p = await async_playwright().start()
        self.b = await self.p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        self.ctx = await self.b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1, record_video_dir=str(VD), record_video_size={'width': 390, 'height': 844})
        self.pg = await self.ctx.new_page(); self.pg.on('pageerror', lambda e: self.errs.append(str(e)))
        html = h.INDEX.read_text(encoding='utf-8').replace('root.FFF_13U = { CONTEST', 'root.__ev=function(s){return eval(s)};root.FFF_13U = { CONTEST', 1)
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await self.pg.route('**/index.html', rt)
        await self.pg.goto(f'http://127.0.0.1:{self.port}/index.html', timeout=120000); await self.pg.wait_for_timeout(2200)
        return self
HOLD = "(function(){ W.cool=60; W.safe=60; W.dlg=false; W.busy=false; W.cut=false; try{FFF_SCAM.clear()}catch(e){} return 1 })()"
async def main():
    async with VGame(out='/tmp/hpc/shots') as g:
        await g.boot()
        await g.go('sentoK', 1590, 1010, 3); await g.adv(6); await g.hush(); await g.ev(HOLD)
        mark = await g.ev("performance.now()")
        for i in range(32): await g.ev(HOLD); await g.wait(500)   # 16 s of the cycle
        print('turns', await g.ev("FFF_HPC.turns|0"), 'mark', mark)
        vp = g.pg.video
    src = sorted(VD.glob('*.webm'), key=os.path.getmtime)[-1]
    # keep the last 16 s (the boot and the walk-in are cut)
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(src)]).decode().strip())
    ss = max(0, dur - 16.5)
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{ss:.2f}', '-i', str(src), '-t', '16', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart', str(OUT / 'turning_sentoK.mp4')])
    print('wrote', OUT / 'turning_sentoK.mp4', 'from', round(dur, 1), 's')
asyncio.run(main())
