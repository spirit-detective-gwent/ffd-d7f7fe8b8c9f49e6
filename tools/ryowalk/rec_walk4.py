import os
"""rec_walk2.py <tree> <out.mp4> [label]: Ch1 Central Courtyard; the harness clock runs at K=0.25 (performance.now / Date.now / rAF / timers, injected
by the harness only, game files untouched) so 2x-DPR screenshots can be taken densely; frames are retimed to game time -> plays at real speed.
Walk: down, up, left, right (keyboard). Also writes <out>_frames/meta.json with Ryo's on-screen rect per frame."""
import sys, asyncio, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from common import *
K = 0.25
SLOW = """(function(){var K=%s,pn=performance.now.bind(performance),t0=pn(),dn=Date.now,d0=dn();performance.now=function(){return t0+(pn()-t0)*K};Date.now=function(){return Math.round(d0+(dn()-d0)*K)};
var raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=function(cb){return raf(function(t){cb(t0+(t-t0)*K)})};
var st=window.setTimeout,si=window.setInterval;window.setTimeout=function(f,ms){var a=[].slice.call(arguments,2);return st.apply(window,[f,(ms||0)/K].concat(a))};window.setInterval=function(f,ms){var a=[].slice.call(arguments,2);return si.apply(window,[f,(ms||0)/K].concat(a))};})()""" % K
CLR = "(function(){root.FFF_NO_TUT=1;root.FFF_SKIP_INTRO=1;W.scGen=(W.scGen|0)+1;root.FFF_ESC_ROLL=0;try{unstage&&unstage()}catch(e){};SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"
TREE = Path(sys.argv[1]); OUT = Path(sys.argv[2])
PLAN = [(None, 600), ('ArrowDown', 2000), ('ArrowUp', 2000), ('ArrowDown', 2000), ('ArrowLeft', 2000), ('ArrowRight', 2000), (None, 500), ('Shift+ArrowLeft', 1700), ('Shift+ArrowRight', 1700), (None, 800)]  # game ms: each leg ~2 s, no hard cuts (the 2nd down brings him to the clear lawn row for left / right)
SIDEROW = int(os.environ.get('SIDEROW', '1770')); START = os.environ.get('START', '1840,1560').split(',')
async def main():
    errs = []; shots = []
    async with async_playwright() as p:
        port = freeport(); h = TS(('127.0.0.1', port), handler(TREE)); threading.Thread(target=h.serve_forever, daemon=True).start()
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:400])); pg.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3000); await pg.touchscreen.tap(195, 420)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
        await ev(pg, CLR); await pg.wait_for_timeout(800); await skipall(pg); await ev(pg, CLR)
        await ev(pg, "(function(){W.ryo.x=%s;W.ryo.y=%s;W.aoi.actMove=1;W.aoi.x=W.ryo.x-85;W.aoi.y=W.ryo.y+120;W.aoi.dir=0;W.aoi.moving=false;place(W.ryo,0);place(W.aoi,0);return 1})()" % (START[0], START[1])); await pg.wait_for_timeout(1500)
        if os.environ.get('BRIGHT'): await pg.evaluate("()=>{var st=document.createElement('style');st.textContent='#wsky,#wrain{display:none!important}';document.head.appendChild(st)}")  # review only: hide the rain + sky-tint overlays so the steps read
        await pg.evaluate(SLOW)  # from here the page clock runs at K
        await pg.wait_for_timeout(300)
        GET = "(function(){var r=W.ryo.el.getBoundingClientRect();return [performance.now(),r.x,r.y,r.width,r.height,W.ryo.dir,W.ryo.fr,Math.round(W.ryo.x),Math.round(W.ryo.y)]})()"
        d = OUT.parent / (OUT.stem + '_frames'); d.mkdir(parents=True, exist_ok=True)
        for f in d.glob('*.jpg'): f.unlink()
        i = 0
        BEHIND = {'ArrowDown': (25, -75), 'ArrowUp': (25, 75), 'ArrowLeft': (80, 18), 'ArrowRight': (-80, 18)}
        for key, ms in PLAN:
            if key == 'TP':  # a hard cut to a clear row of the lawn for the side walk (the tree / fountain block the first row)
                await ev(pg, "(function(){W.ryo.x=1840;W.ryo.y=%s;W.trail=[];W.aoi.x=1745;W.aoi.y=%s+95;place(W.ryo,0);place(W.aoi,0);return 1})()" % (SIDEROW, SIDEROW)); continue
            if key:
                for kk in key.split('+'): await pg.keyboard.down(kk)
            t_end = time.time() + ms / 1000 / K
            while time.time() < t_end:
                a = await ev(pg, GET); jb = await pg.screenshot(type='jpeg', quality=93); c = await ev(pg, GET)
                (d / ('%05d.jpg' % i)).write_bytes(jb); shots.append([(a[0] + c[0]) / 2] + c[1:] + [key]); i += 1
            if key:
                for kk in reversed(key.split('+')): await pg.keyboard.up(kk)
        await b.close(); h.shutdown()
    print('shots', len(shots), 'errs', errs)
    json.dump({'shots': shots}, open(d / 'meta.json', 'w'))
    ts = [s[0] / 1000 for s in shots]; lines = []
    for i in range(len(ts)):
        lines.append("file '%05d.jpg'" % i); lines.append('duration %.4f' % max(0.004, (ts[i + 1] - ts[i]) if i + 1 < len(ts) else 0.04))
    lines.append("file '%05d.jpg'" % (len(ts) - 1)); (d / 'list.txt').write_text('\n'.join(lines) + '\n')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '17', '-movflags', '+faststart', str(OUT.resolve())], check=True, cwd=str(d))
    gaps = sorted(ts[i + 1] - ts[i] for i in range(len(ts) - 1)); print('frame gap game-ms median %.1f max %.1f' % (gaps[len(gaps) // 2] * 1000, gaps[-1] * 1000))
    if errs: sys.exit(2)
asyncio.run(main())
