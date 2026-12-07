#!/workspace/pwenv/bin/python3
"""Listen check (headless Chromium): taps the music bus (A.mus) and the whole mix (A.comp) with a ScriptProcessor, records PCM.
SEAMS: for each track, start it 3 s before its loop end (music(name,{sync})), record 6 s, write wav + seam stats (RMS dip, click energy).
NOSTRM=1 forces the old buffer path (reference). OUT dir."""
import asyncio, json, os, sys, wave, struct
sys.path.insert(0, '/workspace/ch2-arrival/tools/ch2arr'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
SITE = os.environ['SITE']; OUTD = os.environ.get('OUT', '/workspace/crash-fix/probe/listen'); os.makedirs(OUTD, exist_ok=True)
import lib2 as L2
from lib2 import *
import h as HH, xform
TAP = r"""(()=>{const A=AUDIO.st,c=A.ctx;if(window.__tap)return 1;const T=window.__tap={mus:[],all:[],t0:c.currentTime,rec:0};
function mk(src,key){const sp=c.createScriptProcessor(1024,1,1);const z=c.createGain();z.gain.value=0;src.connect(sp);sp.connect(z);z.connect(c.destination);
 sp.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0);if(T.rec)T[key].push(Array.from(d));T[key+'R']=Math.max(T[key+'R']||0,Math.sqrt(d.reduce((a,b)=>a+b*b,0)/d.length));};T[key+'sp']=sp;}
mk(A.mus,'mus');mk(A.comp,'all');T.sr=c.sampleRate;return 1})()"""
async def main():
    import rsrv; port = rsrv.serve(SITE); res = {}
    async with async_playwright() as p:
        if os.environ.get('ENGINE') == 'webkit':
            b = await p.webkit.launch(); dev = dict(p.devices['iPhone 15']); dev.pop('default_browser_type', None); dev['device_scale_factor'] = 1; ctx = await b.new_context(**dev)
        else:
            b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror:' + str(e)[:300])); pg.on('console', lambda m: (m.type == 'error') and errs.append('console:' + m.text[:200]))
        html = xform.xform(HH.body(os.path.join(SITE, 'index.html')))
        async def rt(route): await route.fulfill(body=html, content_type='text/html')
        await pg.route('**/index.html', rt)
        await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3000)
        if os.environ.get('NOSTRM'): await pg.evaluate("AUDIO.st.noStrm=1")
        await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(2500)
        await pg.evaluate(TAP)
        res['strm'] = await pg.evaluate("AUDIO.st.strm||0")
        tracks = os.environ.get('TRACKS', 'title,battle_ryo,map,gym,lib,battle_hakuen').split(',')
        for name in tracks:
            lp = await pg.evaluate("(n)=>{var l=AUDIO.st&&window.AUDIO&&null;return null}", name)
            info = await pg.evaluate("""(n)=>new Promise(ok=>{AUDIO.music(null);setTimeout(()=>{var a=new Audio('music/'+n+'.mp3');a.onloadedmetadata=()=>ok(a.duration);a.onerror=()=>ok(-1)},900)})""", name)
            loop = await pg.evaluate("(n)=>{var s=document.documentElement.innerHTML;return null}", name)
            lpv = await pg.evaluate("(n)=>{try{return (0,eval)('typeof LOOP')}catch(e){return 'x'}}", name)
            res.setdefault('dur', {})[name] = info
        await pg.evaluate("window.__tap.rec=0")
        # loop table straight from the page source
        import re
        src = open(os.path.join(SITE, 'index.html'), encoding='utf-8').read()
        m = re.search(r'var LOOP = \{([^}]*)\}', src); LOOP = {}
        for k, v in re.findall(r'(\w+): (\[[^\]]*\]|1)', m.group(1)): LOOP[k] = json.loads(v)
        for name in tracks:
            d = res['dur'][name]; lp = LOOP.get(name)
            end = (lp[1] if isinstance(lp, list) else d - 0.03); start = lp[0] if isinstance(lp, list) else 0
            await pg.evaluate("AUDIO.music(null)"); await pg.wait_for_timeout(1800)
            await pg.evaluate("(a)=>{window.__tap.mus=[];window.__tap.all=[];window.__tap.rec=1;AUDIO.music(a[0],{sync:{inS:0.8,pos:a[1]}})}", [name, end - 3.0])
            await pg.wait_for_timeout(7500)
            dat = await pg.evaluate("(()=>{var T=window.__tap;T.rec=0;var s=(AUDIO.st.src&&AUDIO.st.src.seams)||0;return {mus:T.mus,sr:T.sr,seams:s,track:AUDIO.st.track}})()")
            x = np.array([v for blk in dat['mus'] for v in blk], dtype=np.float32); sr = dat['sr']
            with wave.open(os.path.join(OUTD, name + '.wav'), 'wb') as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(int(sr)); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
            # RMS in 10 ms windows; ignore the fade-in (first 1.6 s)
            win = int(sr * 0.01); n = len(x) // win; r = np.sqrt((x[:n * win].reshape(n, win) ** 2).mean(1) + 1e-12)
            body = r[160:] if n > 200 else r
            hp = np.abs(np.diff(x)); hpw = hp[:(len(hp) // win) * win].reshape(-1, win).max(1)
            res.setdefault('seam', {})[name] = {'loop': [start, round(end, 3)], 'seams': dat['seams'], 'track': dat['track'], 'sec': round(len(x) / sr, 2),
                'rms_med': float(np.median(body)), 'rms_min10ms': float(body.min()) if len(body) else 0, 'dip_ratio': float(body.min() / (np.median(body) + 1e-9)) if len(body) else 0,
                'quiet10ms_n': int((body < np.median(body) * 0.1).sum()), 'click_max_over_p99': float(hpw[160:].max() / (np.percentile(hpw[160:], 99) + 1e-9)) if len(hpw) > 200 else 0}
            L('SEAM', name, json.dumps(res['seam'][name]))
        res['errs'] = errs
        json.dump(res, open(os.path.join(OUTD, 'listen.json'), 'w'), indent=1); L('errs', errs[:5])
        await b.close()
asyncio.run(main())
