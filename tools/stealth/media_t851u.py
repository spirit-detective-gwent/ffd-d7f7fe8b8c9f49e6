#!/workspace/pwenv/bin/python3
"""t851u review media: smoking idle mp4 + fixed-lean stills (+ reshoot of the unstacked COIN/hotel shots).
Writes to /workspace/fff-testenv/out/v6568/review_stealth/.
"""
import asyncio, base64, os, shutil, subprocess, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parents[0] / 'hotelpull'))
import sk, chain
from media_stealth import CAM, HIDE, place, clip_post
OUT = Path('/workspace/fff-testenv/out/v6568/review_stealth'); OUT.mkdir(parents=True, exist_ok=True)

async def wait_ember(g, timeout=8):
    t0 = time.monotonic()
    while time.monotonic() - t0 < timeout:
        on = await g.ev("!!document.querySelector('.skemb.on')")
        if on: return True
        await g.wait(80)
    return False

async def record_clip(g, css_rect, seconds=5.2, out_mp4=OUT / 'pose_smoke.mp4'):
    """CDP screencast at real speed, crop to css_rect (x,y,w,h in css px), write mp4."""
    x, y, w, h = [int(v) for v in css_rect]
    # CDP screencast is CSS pixels even when SK_DSF > 1; crop in that space.
    rx, ry, rw, rh = x, y, w, h
    tmp = Path('/tmp/sksmoke'); shutil.rmtree(tmp, ignore_errors=True); tmp.mkdir()
    cdp = await g.ctx.new_cdp_session(g.pg)
    frames = []
    ev = asyncio.Event()
    def on_frame(params):
        frames.append((time.monotonic(), params.get('data')))
        try:
            asyncio.get_event_loop().create_task(cdp.send('Page.screencastFrameAck', {'sessionId': params['sessionId']}))
        except Exception:
            pass
    cdp.on('Page.screencastFrame', on_frame)
    await cdp.send('Page.startScreencast', {'format': 'png', 'everyNthFrame': 1, 'quality': 80})
    await g.wait(int(seconds * 1000))
    try:
        await cdp.send('Page.stopScreencast')
    except Exception:
        pass
    await g.wait(200)
    print('screencast frames', len(frames), 'span', (frames[-1][0] - frames[0][0]) if frames else 0)
    if len(frames) < 8:
        raise SystemExit('too few screencast frames: %d' % len(frames))
    t0 = frames[0][0]
    for i, (t, b64) in enumerate(frames):
        raw = tmp / f'raw_{i:04d}.png'
        raw.write_bytes(base64.b64decode(b64))
    # write concat list with real durations, then crop
    # first decode and crop each, then ffmpeg with framerate from average
    span = frames[-1][0] - frames[0][0]
    fps = max(8, min(30, (len(frames) - 1) / span)) if span > 0.2 else 20
    # crop all via ffmpeg
    cropd = tmp / 'crop'; cropd.mkdir()
    subprocess.check_call(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error',
        '-i', str(tmp / 'raw_%04d.png'),
        '-vf', f'crop={rw}:{rh}:{rx}:{ry}',
        str(cropd / 'f_%04d.png')])
    mp4 = Path(out_mp4)
    subprocess.check_call(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error',
        '-framerate', f'{fps:.3f}', '-i', str(cropd / 'f_%04d.png'),
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-movflags', '+faststart',
        '-t', f'{seconds:.2f}',
        str(mp4)])
    sz = mp4.stat().st_size
    print('wrote', mp4, 'bytes', sz, 'fps', round(fps, 2), 'crop', rw, rh)
    return mp4

async def main():
    os.environ['SK_DSF'] = '2'
    async with sk.G(out=str(OUT)) as g:
        # --- smoking idle video (west street smoker, nq_w1_1) ---
        await sk.boot(g, 'west'); await chain.freeze(g)
        await place(g, 'west')
        P = [p for p in await chain.posts(g) if p['k'] == 'nq_w1_1'][0]
        print('smoker', P)
        # tighter camera just south of him so the loop fills the frame
        await g.ev("W.path=[];W.ryo.x=%d;W.ryo.y=%d;if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;}place(W.ryo,0);camera(true);1" % (P['x'] - 30, P['y'] + 80, P['x'] - 70, P['y'] + 100))
        await g.wait(500); await g.ev(HIDE)
        sx, sy = await sk.scr(g, P['x'], P['y'] - 20)
        w, h = 180, 230
        x = max(0, sx - w / 2); y = max(0, sy - h * 0.62)
        if x + w > 390: x = 390 - w
        if y + h > 844: y = 844 - h
        await wait_ember(g)
        await record_clip(g, (x, y, w, h), seconds=5.3, out_mp4=OUT / 'pose_smoke.mp4')
        await clip_post(g, 'nq_w1_1', 'pose_smoke', 150, 200)

        # --- reshoot unstacked west2 / snack and hotel phone ---
        await g.pg.reload(); await g.wait(2000)
        await sk.boot(g, 'west2'); await chain.freeze(g)
        await place(g, 'west2')
        await g.shot('after_west2', hush=False)
        await clip_post(g, 'nq_w2_0', 'pose_snack', 150, 200)
        await clip_post(g, 'nq_w2_2', 'pose_music', 150, 200)

        await g.pg.reload(); await g.wait(2000)
        await sk.boot(g, 'cold'); await chain.freeze(g)
        await place(g, 'cold')
        await g.shot('after_cold', hush=False)
        await clip_post(g, 'nq_c0_1', 'pose_phone', 150, 200)

        # --- fixed leans: west street (lean + sit) and sento door / Nails poster ---
        await g.pg.reload(); await g.wait(2000)
        await sk.boot(g, 'taken', at=(1790, 2260)); await g.wait(1200)
        # west sidewalk pair
        await g.ev("W.path=[];W.ryo.x=1790;W.ryo.y=2380;if(W.aoi){W.aoi.x=1750;W.aoi.y=2400;}place(W.ryo,0);camera(true);1")
        await g.wait(500); await g.ev(HIDE)
        await g.shot('lean_west', hush=False)
        # close-up of the west lean (+ squat stays in frame if close)
        sx, sy = await sk.scr(g, 1678, 2236 - 16)
        await g.clip('lean_west_close', max(0, sx - 90), max(0, sy - 140), 200, 240)
        p = OUT / 'lean_west_close.png'
        # door + Nails poster
        await g.ev("W.path=[];W.ryo.x=360;W.ryo.y=1120;if(W.aoi){W.aoi.x=320;W.aoi.y=1140;}place(W.ryo,0);camera(true);1")
        await g.wait(600); await g.ev(HIDE)
        await g.shot('lean_door', hush=False)
        await g.shot('crew_smoke_street', hush=False)
        # Nails poster lean (wall post 186,1088)
        await g.ev("W.path=[];W.ryo.x=300;W.ryo.y=1180;if(W.aoi){W.aoi.x=260;W.aoi.y=1200;}place(W.ryo,0);camera(true);1")
        await g.wait(500); await g.ev(HIDE)
        await g.shot('lean_poster', hush=False)
        sx, sy = await sk.scr(g, 186, 1088 - 16)
        await g.clip('lean_poster_close', max(0, sx - 90), max(0, sy - 140), 200, 240)
        # crew smoke close if present
        xy = await g.ev("""(function(){ var Q=FFF_QS, hit=null; Object.keys(Q.NP||{}).forEach(function(z){ (Q.NP[z]||[]).forEach(function(s){ if(s.skSmoke && !hit) hit=[Math.round(s.x), Math.round(s.y), z]; }); }); return hit; })()""")
        print('crew smoke at', xy)
        if xy:
            await g.ev("W.path=[];W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);camera(true);1" % (xy[0], xy[1] + 90))
            await g.wait(500); await g.ev(HIDE)
            # wait a drag frame so the ember is lit
            await wait_ember(g, 6)
            sx, sy = await sk.scr(g, xy[0], xy[1] - 16)
            await g.clip('crew_smoke', max(0, sx - 80), max(0, sy - 120), 160, 200)
        print('errs', g.errs[:8])
        for n in ['pose_smoke.mp4','lean_west.png','lean_door.png','lean_poster.png','after_west2.png','pose_snack.png']:
            f = OUT / n
            print(n, 'OK' if f.exists() else 'MISSING', f.stat().st_size if f.exists() else 0)

asyncio.run(main())
