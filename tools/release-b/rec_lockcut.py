#!/workspace/pwenv/bin/python3
"""rec_lockcut.py <out.mp4>: the scooter lot, from the run up to the lot (fade in after the cut) through the lock cut, the take-out and the ride-off
(to the push-in freeze). Harness-only slow clock (performance.now / rAF / timers x1/K, plus CDP Animation.setPlaybackRate(1/K) for the WAAPI camera),
dense screenshots, retimed to game time and resampled to a true 60 fps. The chain-snap sample is muxed at its game time (the only sound in the clip)."""
import asyncio, sys, os, json, time, copy, subprocess, shutil
sys.path.insert(0, '/workspace/bike-merge/harness')
from h import ev, newpage, boot, HUSH
from srv import serve
from playwright.async_api import async_playwright
TREE = os.environ.get('SITE', '/workspace/release-b/wt'); PORT = serve(TREE); OUT = os.path.abspath(sys.argv[1]); K = float(os.environ.get('K', '8'))
D = OUT[:-4] + '_frames'
async def main():
    errs = []; save = json.load(open(os.path.join(TREE, 'tools/alleycat/save_c1.json')))
    s = copy.deepcopy(save); s['ch1'] = 0; s['ch2'] = 0; s['chapter'] = 1; s.pop('chase', None); s.pop('bike', None); s['gouki'] = 1; s['sc'].pop('ending', None)
    shutil.rmtree(D, ignore_errors=True); os.makedirs(D)
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, PORT, TREE, errs, save=s, clock=True)
        cons = []; pg.on('console', lambda m: cons.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script("window.FFF_MB_DEMO=1;window.FFF_BIKE_BOT='pro';"); await pg.reload(); await pg.wait_for_timeout(2500)
        await boot(pg, cont=True); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        await ev(pg, "window.__evs=[]; var e0=ev; ev=function(k){ window.__evs.push([performance.now(),String(k)]); return e0.apply(this,arguments) }; 1")
        await ev(pg, "W.dlg=true; mbPreload(); 1"); await pg.wait_for_timeout(9000)
        cdp = await ctx.new_cdp_session(pg); await cdp.send('Animation.enable')
        await ev(pg, "sotaShrineSet(); W.ryo.x=548; W.ryo.y=1500; W.aoi.x=584; W.aoi.y=1506; place(W.ryo,0); place(W.aoi,0); camera(true); W.dlg=true; W.cut=true; sotaRackHandoff(function(){ W.dlg=false; bikeChase(function(){ }, {handoff:1}); }); 'ok'")
        # run at normal speed to the cut (under black), then slow everything down
        while True:
            evs = await pg.evaluate("window.__evs ? 1 : 0")
            e = json.loads(await ev(pg, "JSON.stringify(window.__evs.map(function(e){return e[1]}))"))
            if 'world:sota:rack:cut' in e: break
            await pg.wait_for_timeout(20)
        await pg.evaluate("window.__setSlow(%s)" % K); await cdp.send('Animation.setPlaybackRate', {'playbackRate': 1 / K})
        GET = "performance.now()"; shots = []; i = 0; tend = None; t_start = time.time()
        while time.time() - t_start < 900:
            a = await pg.evaluate(GET); jb = await pg.screenshot(type='jpeg', quality=92); c = await pg.evaluate(GET)
            open(os.path.join(D, '%05d.jpg' % i), 'wb').write(jb); shots.append((a + c) / 2); i += 1
            if i % 25 == 0:
                E = json.loads(await ev(pg, "JSON.stringify(window.__evs)"))
                fz = [t for t, k in E if k == 'world:mb:freeze']
                if fz and tend is None: tend = fz[0] + 900
                if tend and c > tend: break
        E = json.loads(await ev(pg, "JSON.stringify(window.__evs)"))
        await b.close()
    T = {}
    for t, k in E:
        T.setdefault(k, t)
    t0 = T['world:sota:rack:cut'] + 300  # the fade back from black
    keep = [(j, t) for j, t in enumerate(shots) if t >= t0]
    # true 60 fps: output frame n shows the newest shot taken at or before game time n/60 s (the concat demuxer
    # rounds image timestamps to 1/25 s, which doubled frames, so frames are resampled here and piped in at exactly 60 fps)
    seqd = os.path.join(D, 'seq60'); os.makedirs(seqd, exist_ok=True)
    for f in os.listdir(seqd): os.remove(os.path.join(seqd, f))
    nf = int((keep[-1][1] - t0) / (1000 / 60)) + 1; j = 0
    for n in range(nf):
        tn = t0 + n * 1000 / 60
        while j + 1 < len(keep) and keep[j + 1][1] <= tn: j += 1
        os.symlink(os.path.join(D, '%05d.jpg' % keep[j][0]), os.path.join(seqd, '%05d.jpg' % n))
    snd = [t for t, k in E if k.startswith('world:sota:snd:rack:chainsnap')]
    gaps = sorted(keep[n + 1][1] - keep[n][1] for n in range(len(keep) - 1))
    meta = {'K': K, 'shots': len(keep), 'gap_game_ms_median': gaps[len(gaps) // 2], 'gap_game_ms_max': gaps[-1], 'T': {k: round(v - t0) for k, v in T.items() if k.startswith(('world:sota:rack', 'world:mb', 'world:bike', 'world:sota:snd'))}, 'errs': errs[:5], 'cons': cons[:5]}
    json.dump(meta, open(os.path.join(D, 'meta.json'), 'w'), indent=1)
    vid = OUT[:-4] + '_v.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '60', '-i', 'seq60/%05d.jpg', '-vf', 'format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-r', '60', vid], check=True, cwd=D)
    if snd:
        ms = max(0, round(snd[0] - t0))
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', vid, '-i', '/workspace/sfx/chainsnap/1_blade-slash-chain.mp3', '-filter_complex', '[1:a]adelay=%d|%d,apad[a]' % (ms, ms), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', OUT], check=True)
        os.remove(vid)
    else: os.replace(vid, OUT)
    print(json.dumps(meta, indent=1))
asyncio.run(main())
