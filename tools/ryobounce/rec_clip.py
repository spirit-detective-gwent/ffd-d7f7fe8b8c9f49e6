#!/workspace/pwenv/bin/python3
"""ryobounce review clips: a real battle, Ryo plays one single and one stacked (x3) Energy card per sound variant A..D.
CDP screencast frames (epoch timestamps) + the hop-start time of each play -> one mp4 per variant with the sound laid in at the hop start.
usage: rec_clip.py <tree> <outdir> <soundsdir>   -> <outdir>/clip_<V>.mp4 (390x844), closeup_<V>.mp4"""
import sys, os, json, asyncio, base64, subprocess, time
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'test_bounce.py')).read().split('VIDEO =')[0])
SND = Path(sys.argv[3]); VARS = os.environ.get('VARS', 'A,B,C,D').split(',')
def mux(OUT, SND, VARS):
    meta = json.load(open(OUT / 'meta.json')); ts = meta['ts']; plays = meta['plays']; FPS = 30
    for v in VARS:
        segs = []
        for (vv, tag, t0) in [x for x in plays if x[0] == v]:
            a, z = t0 - 0.45, t0 + 1.35; idx = [i for i, t in enumerate(ts) if a <= t <= z]
            if not idx: continue
            lst = OUT / ('seg_%s_%s.txt' % (v, tag)); lines = []
            for k, i in enumerate(idx):
                dur = (ts[idx[k + 1]] - ts[i]) if k + 1 < len(idx) else 0.05; lines.append("file 'frames/%05d.jpg'" % i); lines.append('duration %.4f' % max(0.01, dur))
            lines.append("file 'frames/%05d.jpg'" % idx[-1]); lst.write_text('\n'.join(lines) + '\n')
            first = ts[idx[0]]; delay = int((t0 - first) * 1000)
            seg = OUT / ('seg_%s_%s.mp4' % (v, tag))
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(lst), '-i', str(SND / ('egy_%s.mp3' % v)),
                '-filter_complex', '[0:v]fps=%d,scale=390:844:flags=lanczos,format=yuv420p[v];[1:a]adelay=%d|%d,apad=whole_dur=%.3f[a]' % (FPS, delay, delay, (z - a)), '-map', '[v]', '-map', '[a]', '-t', '%.3f' % (idx and (ts[idx[-1]] - first + 0.05)),
                '-c:v', 'libx264', '-crf', '20', '-c:a', 'aac', '-b:a', '128k', str(seg)], check=True, cwd=str(OUT))
            segs.append(seg)
            cl = OUT / ('seg_%s_%s_close.mp4' % (v, tag))
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(lst), '-i', str(SND / ('egy_%s.mp3' % v)),
                '-filter_complex', ('[0:v]fps=%d,crop=' + os.environ.get('CROP', '150:150:120:436') + ',scale=640:640:flags=lanczos,format=yuv420p[v];[1:a]adelay=%d|%d,apad=whole_dur=%.3f[a]') % (FPS, delay, delay, (z - a)), '-map', '[v]', '-map', '[a]', '-t', '%.3f' % (ts[idx[-1]] - first + 0.05),
                '-c:v', 'libx264', '-crf', '20', '-c:a', 'aac', '-b:a', '128k', str(cl)], check=True, cwd=str(OUT))
        for suf, nm in (('', 'clip'), ('_close', 'closeup')):
            L = OUT / ('cat_%s%s.txt' % (v, suf)); L.write_text(''.join("file 'seg_%s_%s%s.mp4'\n" % (v, t, suf) for t in ('single', 'stack') if (OUT / ('seg_%s_%s%s.mp4' % (v, t, suf))).exists()))
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(L), '-c', 'copy', str(OUT / ('%s_%s.mp4' % (nm, v)))], check=True, cwd=str(OUT))

async def main():
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(TREE))); threading.Thread(target=h.serve_forever, daemon=True).start()
    frames = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: RES['errs'].append(str(e)[:400])); pg.on('console', lambda m: RES['console'].append(m.text[:300]) if m.type == 'error' else None)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3000); await pg.touchscreen.tap(195, 420)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
        await ev(pg, PROBE)
        assert await start_battle(pg, 'ryo'); await pg.wait_for_timeout(1000)
        cdp = await ctx.new_cdp_session(pg)
        async def on_frame(ev_):
            frames.append((ev_['metadata']['timestamp'], base64.b64decode(ev_['data']))); await cdp.send('Page.screencastFrameAck', {'sessionId': ev_['sessionId']})
        cdp.on('Page.screencastFrame', lambda e: asyncio.ensure_future(on_frame(e)))
        await cdp.send('Page.startScreencast', {'format': 'jpeg', 'quality': 88, 'everyNthFrame': 1, 'maxWidth': 780, 'maxHeight': 1688})
        plays = []
        for v in VARS:
            TIER_SPS = {'W2_s': [5], 'W2_m': [10, 5], 'W2_l': [10, 10]}  # energy tiers (Erik t1376u): one merged play each
            for n, tag in (((len(TIER_SPS[v]), 'single'),) if v in TIER_SPS else ((1, 'single'), (3, 'stack'))):
                assert await to_play(pg, 30000); await ev(pg, "P2_STAND.poke()"); await pg.wait_for_timeout(600)
                PLAYS = PLAY.replace("var pick=H.slice(0,o.n);", "while(H.length<o.n){H.push(Object.assign({},H[0],{u:(H[0].u||0)+1000+H.length}))}var pick=H.slice(0,o.n);").replace("c.cost=0;", "c.cost=0;if(o.sps)c.sp=o.sps[pick.indexOf(c)];").replace("me.spirit=40;", "me.spirit=3;")
                await ev(pg, PLAYS + "(%s)" % json.dumps({'id': 'r_ouen', 'n': n, 'hp': 300, 'sps': TIER_SPS.get(v)}))
                for _ in range(120):
                    t0 = await pg.evaluate("()=>{var e=(window.__evs||[]).filter(function(x){return x[1]==='p2:gplay:start:hop'});return e.length?performance.timeOrigin+e[0][0]:null}")
                    if t0: break
                    await pg.wait_for_timeout(20)
                plays.append((v, tag, t0 / 1000.0)); print(v, tag, t0, flush=True); await pg.wait_for_timeout(1500)
        await cdp.send('Page.stopScreencast'); await b.close()
    print('frames', len(frames), 'errs', RES['errs'], RES['console'], flush=True)
    d = OUT / 'frames'; d.mkdir(exist_ok=True)
    for i, (t, jb) in enumerate(frames): (d / ('%05d.jpg' % i)).write_bytes(jb)
    ts = [f[0] for f in frames]; json.dump({'ts': ts, 'plays': plays}, open(OUT / 'meta.json', 'w'))
    mux(OUT, SND, VARS)
if '--mux' in sys.argv: mux(OUT, SND, VARS)
else: asyncio.run(main())
