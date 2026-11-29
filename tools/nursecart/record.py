#!/workspace/pwenv/bin/python3
"""v6568-nursecart review video: cabinet tap -> reach -> walk to the cart -> set down -> first-wrap scene -> lesson station.
usage: record.py <worktree> <port> <outdir>"""
import sys, time, os, json
from nclib import *
OUT = Path(sys.argv[3]); OUT.mkdir(parents=True, exist_ok=True)
NEXT = "(()=>{var b=[...document.querySelectorAll('#wdlg button')].find(e=>/Next|^OK$/.test(e.textContent.trim())&&e.offsetParent);if(b){b.click();return 1}return 0})()"
TYPED = "(()=>{var d=document.getElementById('wdlg');if(!d||!d.offsetParent)return 0;return W.typing?0:1})()"
async def main():
    h = serve(root, PORT)
    marks = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True,
          record_video_dir=str(OUT / 'raw'), record_video_size={'width': 390, 'height': 844},
          user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mobile/15E148 Safari/604.1')
        pg = await ctx.new_page(); t0 = time.time(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3500)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500); await skipall(pg, 12)
        await ev(pg, SETUP); await go_nurse(pg)
        await ev(pg, "(function(){ W.ryo.x=205; W.ryo.y=300; W.ryo.dir=3; place(W.ryo,0); if(W.aoi){W.aoi.x=225; W.aoi.y=360; place(W.aoi,0);} W.trail=[]; for(var i=0;i<=20;i++) W.trail.push([225-20*i/20, 360-60*i/20]); FFF_UI.ST.events.length=0; return 1})()")
        await pg.wait_for_timeout(1200)
        # the cabinet, tapped like a player would (screen coords of the cabinet's middle)
        sc = await ev(pg, "(function(){var sp=INT.room.spots.find(function(s){return s.id==='cabinet'}).r, S=W.S; var x=(sp[0]+sp[2])/2, y=(sp[1]+sp[3])*0.6; var m=document.getElementById('wimap')||document.querySelector('#world .map'); var r=(document.getElementById('world')).getBoundingClientRect(); return [(x-W.cam.x)*S + r.left, (y-W.cam.y)*S + r.top]})()")
        marks['tap'] = time.time() - t0
        await pg.touchscreen.tap(sc[0], sc[1])
        r = None
        for i in range(60):
            await pg.wait_for_timeout(100)
            e = await ev(pg, "FFF_UI.ST.events.slice()")
            if 'world:nc:walk' in e and 'walk' not in marks: marks['walk'] = time.time() - t0
            if 'world:nc:set' in e and 'set' not in marks: marks['set'] = time.time() - t0
            if any(x.startswith('world:act:') for x in e): marks['wrap'] = time.time() - t0; break
        # read the two scene lines at a comfortable pace
        for i in range(4):
            prev = None
            for k in range(40):
                cur = await ev(pg, "(()=>{var d=document.getElementById('wdlg');return d&&d.offsetParent?d.innerText:''})()")
                if cur and cur == prev: break
                prev = cur; await pg.wait_for_timeout(250)
            await pg.wait_for_timeout(1300)
            if await ev(pg, "document.getElementById('hsst')?1:0"): break
            await ev(pg, NEXT)
            if await ev(pg, "document.getElementById('hsst')?1:0"): break
        for k in range(30):
            if await ev(pg, "document.getElementById('hsst')?1:0"): break
            await pg.wait_for_timeout(100)
        marks['station'] = time.time() - t0
        await pg.wait_for_timeout(1800)
        await ev(pg, "(function(){document.querySelector('#hsst .cr').click();return 1})()")
        marks['craft'] = time.time() - t0
        await pg.wait_for_timeout(1600)
        marks['end'] = time.time() - t0
        marks['events'] = await ev(pg, "FFF_UI.ST.events.filter(function(e){return /^world:(dress|nc|act|hs|wkit|walk|int)/.test(e)})")
        marks['errs'] = errs
        vp = await pg.video.path()
        await ctx.close(); await b.close()
    h.shutdown()
    marks['raw'] = str(vp)
    (OUT / 'marks.json').write_text(json.dumps(marks, indent=1)); print(json.dumps(marks))
asyncio.run(main())
