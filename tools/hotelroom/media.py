#!/workspace/pwenv/bin/python3
"""Review media: after stills + an mp4 of the whole elevator scene (desk offer -> ride -> arrival -> rest).  OUT=/workspace/v6568/review_hotelroom"""
import asyncio, os, sys, time, glob, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('OUT', '/workspace/v6568/review_hotelroom'); VD = '/workspace/v6568/hotelroom_shots/vid'
os.makedirs(VD, exist_ok=True)
for f in glob.glob(VD + '/*.webm'): os.remove(f)
os.environ['VID'] = VD
import h
async def main():
    t_ctx = time.time()
    async with h.Game(out=OUT) as g:
        await g.boot()
        await g.ev("(function(){ var S=c2S(); S.rest6=null; SAVE.hp=14; SAVE.sp=5; SAVE.items=300; SAVE.bond.path='fierce'; SAVE.bond.lock=1; c2S().e.hrN=0; save(); hud(); })()")
        await g.enter('hotel', 640, 430); await g.wait(800)
        await g.shot('after_lobby_bubble', hush=False)
        await g.ev("document.querySelector('#wtags .wtag[data-k=\"c2_nq_hotel:nq_hotel_desk\"]').click()"); await g.wait(600)
        await g.shot('after_offer', hush=False)
        t_click = time.time()
        await g.ev("[...document.querySelectorAll('#wdlg button')].find(function(b){return /Rent a room/.test(b.textContent)}).click()")
        shots = {}
        for i in range(400):
            p = await g.ev("[c2Room(), FFF_HR.running(), !!document.getElementById('hrlift')&&document.getElementById('hrlift').firstChild.style.transform, (document.getElementById('hrfade')||{style:{}}).style.opacity, !!document.querySelector('#wdlg.on'), Math.round(W.ryo.y), !!document.querySelector('#wrest.on'), Math.round(W.aoi.y)]")
            if p[0] == 'hotel' and p[2] and 'translateX(-' in p[2] and 'open' not in shots: shots['open'] = 1; await g.wait(200); await g.pg.screenshot(path=OUT + '/after_doors_open.png')
            if p[0] == 'hup' and p[3] == '0' and p[5] == 296 and 'out' not in shots: shots['out'] = 1; await g.pg.screenshot(path=OUT + '/after_upper_floor_out.png')
            if p[0] == 'hup' and p[6] and 'rest' not in shots: shots['rest'] = 1; await g.pg.screenshot(path=OUT + '/after_rest.png')
            c = await g.pg.evaluate(h.NX)
            if c and p[4]: await g.wait(900); await g.pg.touchscreen.tap(*c)
            if i > 20 and not p[1] and not p[6] and 'rest' in shots: break
            await g.wait(150)
        await g.wait(1500)
        t_end = time.time()
    vids = glob.glob(VD + '/*.webm'); print(vids, t_click - t_ctx, t_end - t_ctx)
    if vids:
        ss = max(0, t_click - t_ctx - 1.0)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', '%.2f' % ss, '-i', vids[0], '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-an', OUT + '/hotelroom_elevator.mp4'], check=True)
asyncio.run(main())
