#!/workspace/pwenv/bin/python3
"""Review media: stills + an mp4 of the whole elevator scene (desk offer -> walk in -> doors close -> rest meter in the dark -> doors open -> walk out).
  OUT=/workspace/fff-testenv/out/v6567/review_elev  FFD_INDEX=<index.html>"""
import asyncio, os, sys, time, glob, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('OUT', '/workspace/fff-testenv/out/v6567/review_elev'); VD = OUT + '/vid'
os.makedirs(VD, exist_ok=True); os.makedirs(OUT, exist_ok=True)
for f in glob.glob(VD + '/*.webm'): os.remove(f)
os.environ['VID'] = VD
import h
from pathlib import Path
h.INDEX = Path(os.environ.get('FFD_INDEX') or (Path(__file__).resolve().parents[2] / 'index.html'))
async def main():
    t_ctx = time.time()
    async with h.Game(out=OUT) as g:
        await g.boot()
        await g.ev("(function(){ var S=c2S(); S.rest6=null; SAVE.hp=14; SAVE.sp=5; SAVE.items=300; SAVE.bond.path='fierce'; SAVE.bond.lock=1; c2S().e.hrN=0; save(); hud(); })()")
        await g.enter('hotel', 640, 430); await g.wait(800)
        await g.shot('elev_0_lobby', hush=False)
        await g.wait(1200); await g.ev("(function(){ W.path=[]; W.ryo.x=640; W.ryo.y=400; place(W.ryo,0); W.aoi.x=570; W.aoi.y=430; place(W.aoi,0); camera(true); return 1 })()"); await g.wait(400)
        bx = await g.ev("""(function(){ var b=document.querySelector('#wtags .wtag[data-k="c2_nq_hotel:nq_hotel_desk"]'); if(!b) return null; var t=b.getBoundingClientRect(); return [t.x+t.width/2, t.y+t.height/2] })()""")
        if bx: await g.tap(*bx)
        for _ in range(20):
            if await g.ev("!!document.querySelector('#wdlg.on button')"): break
            await g.wait(200)
        if not await g.ev("!!document.querySelector('#wdlg.on button')"): await g.ev("FFF_HR.desk('Quiet night. Thanks to you.')")
        await g.wait(600)
        await g.shot('elev_0_offer', hush=False)
        t_click = time.time()
        await g.ev("[...document.querySelectorAll('#wdlg button')].find(function(b){return /Rent a room/.test(b.textContent)}).click()")
        shots = {}
        for i in range(500):
            p = await g.ev("[c2Room(), FFF_HR.running(), !!document.getElementById('hrlift')&&document.getElementById('hrlift').firstChild.style.transform, (document.getElementById('hrfade')||{style:{}}).style.opacity, !!document.querySelector('#wdlg.on'), Math.round(W.ryo.y), !!document.querySelector('#wrest.on'), Math.round(W.aoi.y)]")
            if p[0] == 'hotel' and p[2] and 'translateX(0' in p[2] and p[5] <= 228 and p[3] in (None, '', '0') and 'closed' not in shots: shots['closed'] = 1; await g.wait(750); await g.pg.screenshot(path=OUT + '/elev_1_doors_closed_lobby.png')
            if p[0] == 'hup' and p[6] and 'rest' not in shots: shots['rest'] = 1; await g.wait(1200); await g.pg.screenshot(path=OUT + '/elev_2_rest_in_dark.png')
            if p[0] == 'hup' and not p[6] and p[2] and 'translateX(-' in p[2] and p[5] > 240 and 'out' not in shots: shots['out'] = 1; await g.pg.screenshot(path=OUT + '/elev_3_stepping_out.png')
            c = await g.pg.evaluate(h.NX)
            if c and p[4]: await g.wait(900); await g.pg.touchscreen.tap(*c)
            if i > 20 and not p[1] and not p[6] and 'rest' in shots: break
            await g.wait(120)
        await g.wait(1500)
        t_end = time.time()
    vids = glob.glob(VD + '/*.webm'); print(vids, t_click - t_ctx, t_end - t_ctx)
    if vids:
        ss = max(0, t_click - t_ctx - 1.0)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.2f' % ss, '-i', vids[0], '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-an', OUT + '/hotelroom_elevator_v2.mp4'], check=True)
asyncio.run(main())
