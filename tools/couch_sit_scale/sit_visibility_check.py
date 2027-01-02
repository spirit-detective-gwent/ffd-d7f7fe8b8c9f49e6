#!/usr/bin/env python3
import threading, http.server, socketserver, json, os, shutil
from playwright.sync_api import sync_playwright
import argparse, base64, io, sys, time, math
from PIL import Image
import numpy as np

HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.abspath(os.path.join(HERE,'..','..'))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self,*a,**k):
        super().__init__(*a, directory=ROOT, **k)
    def log_message(self,*a): pass
httpd=socketserver.TCPServer(('127.0.0.1',0), H)
port=httpd.server_address[1]
threading.Thread(target=httpd.serve_forever, daemon=True).start()
URL=f'http://127.0.0.1:{port}/index.html'

def setup(page, room):
    page.goto(URL, wait_until='domcontentloaded')
    page.clock.run_for(800)
    page.wait_for_function("() => !!(window.WORLD_API && window.WORLD_API.couchTestX)", timeout=20000)
    page.evaluate("""(room) => {
        try { localStorage.clear(); } catch(e) {}
        const T0 = window.WORLD_API.couchTestX;
        const S0 = T0.SAVE(); S0.intro = 1; S0.sc = S0.sc || {}; S0.sc.lib_in = 1; S0.sc.lib_safe = 1; S0.tips = { howto: 1, libdg: 1, safe: 1, safe_rest: 1 }; T0.save();
        window.WORLD_API.enter(true);
        const T = window.WORLD_API.couchTestX;
        T.SAVE().act = 'ryo';
        T.leaderSprites();
        window.WORLD_API.sitGoX(room);
    }""", room)
    page.clock.run_for(2500)
    page.evaluate("""() => {
      const T=window.WORLD_API.couchTestX, W=T.W();
      W.dlg=false; W.busy=false; W.cut=false; W.fading=false; W._couchPromptOpen=0;
      const d=document.getElementById('wdlg'); if(d) d.className='';
      T.libS().v={safeA:1,safeB:1,foyer:1};
    }""")
    page.clock.run_for(900)

def state(page):
    return page.evaluate("() => { const s=window.WORLD_API.couchTestX.W().sit; return s ? {phase:s.phase, leadT:s.leadT, partT:s.partT, standT:s.standT, chatting:s.chatting} : {phase:null}; }")




def decode(b):
    return np.array(Image.open(io.BytesIO(b)).convert('RGB')).astype(np.int16)

def run_room(browser, room, outdir=None):
    ctx=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1)
    page=ctx.new_page()
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.clock.install()
    setup(page,room)
    cdp=ctx.new_cdp_session(page)
    def capture():
        return base64.b64decode(cdp.send('Page.captureScreenshot',{'format':'png','fromSurface':True})['data'])

    tick=0
    clock_ms=0
    def step():
        nonlocal tick,clock_ms
        tick+=1
        target=round(tick*1000/60)
        page.clock.run_for(target-clock_ms)
        clock_ms=target

    n=0
    checked=0
    failures=[]
    seen={'ryo':set(),'aoi':set()}
    minimum={'ryo':10**9,'aoi':10**9}

    def shot(check=True):
        nonlocal n,checked
        b=capture()
        if outdir:
            with open(os.path.join(outdir,f'{n:04d}.png'),'wb') as f: f.write(b)
        if check:
            info=page.evaluate("""() => {
              const W=window.WORLD_API.couchTestX.W();
              return {phase:W.sit&&W.sit.phase,chars:[W.ryo,W.aoi].filter(Boolean).map(s=>{
                const e=s.el,r=e.getBoundingClientRect();
                return {who:e.dataset.who,key:s.sitKey||null,sheet:s.sheet,bg:getComputedStyle(e).backgroundImage,
                        connected:e.isConnected,rect:[r.left,r.top,r.right,r.bottom]};
              })};
            }""")
            # The tested screenshot is taken immediately. Only afterwards hide the characters,
            # without advancing the clock, to obtain the background at the same camera position.
            page.evaluate("""() => {const W=window.WORLD_API.couchTestX.W();
              [W.ryo,W.aoi].filter(Boolean).forEach(s=>{s.el._visBefore=s.el.style.visibility;s.el.style.setProperty('visibility','hidden','important');});}""")
            hidden=capture()
            page.evaluate("""() => {const W=window.WORLD_API.couchTestX.W();
              [W.ryo,W.aoi].filter(Boolean).forEach(s=>{s.el.style.removeProperty('visibility');if(s.el._visBefore)s.el.style.visibility=s.el._visBefore;delete s.el._visBefore;});}""")
            # Let restored sprites repaint is intentionally not done: the next checked frame
            # advances the game and is captured immediately, so a decode gap still fails.
            a=decode(b); h=decode(hidden)
            diff=np.abs(a-h).max(axis=2)>30
            checked+=1
            for c in info['chars']:
                who=c['who']
                x0,y0,x1,y1=c['rect']
                xa=max(0,math.floor(x0)); ya=max(0,math.floor(y0))
                xb=min(a.shape[1],math.ceil(x1)); yb=min(a.shape[0],math.ceil(y1))
                count=int(diff[ya:yb,xa:xb].sum()) if xb>xa and yb>ya else 0
                minimum[who]=min(minimum.get(who,10**9),count)
                if c['key']: seen.setdefault(who,set()).add(c['key'].split('_sit_')[-1] if '_sit_' in c['key'] else 'SEAT')
                if count<60 or not c['connected']:
                    failures.append({'room':room,'frame':n,'phase':info['phase'],'who':who,'key':c['key'],'pixels':count})
                    if outdir:
                        with open(os.path.join(outdir,f'fail_{n:04d}_{who}.png'),'wb') as f:f.write(b)
        n+=1

    if outdir:
        shutil.rmtree(outdir,ignore_errors=True); os.makedirs(outdir)
    page.evaluate("() => window.WORLD_API.sitTapX()")
    for _ in range(24): page.clock.run_for(16)
    page.clock.pause_at(page.evaluate("Date.now()")/1000+1)
    btn=page.locator('#wdlg button',has_text='Rest')
    if not btn.count(): raise RuntimeError(room+': rest prompt missing')
    # Dispatch the actual button so a paused animation frame cannot block locator stability checks.
    btn.dispatch_event('click')
    ended=False
    for i in range(180):
        st=state(page)
        shot()
        if st['phase']=='seated':
            ended=True; break
        step()
    if not ended: raise RuntimeError(room+': did not sit: '+str(state(page)))

    for i in range(600):
        st=state(page)
        ready=page.evaluate("""() => {const s=window.WORLD_API.couchTestX.W().sit;return !!s&&s.phase==='seated'&&!s.chatting&&!s.restPending&&!s.resting;}""")
        if ready and i>=8: break
        if i<8: shot()
        step()
    ok=page.evaluate("() => window.WORLD_API.sitStandX()")
    if not ok: raise RuntimeError(room+': could not stand: '+str(state(page)))
    ended=False
    for i in range(120):
        shot()
        st=state(page)
        if not st['phase']:
            ended=True; break
        step()
    if not ended: raise RuntimeError(room+': did not finish standing')
    if outdir:
        for _ in range(12):
            step(); shot(check=False)

    expected={'S1','S2','S3','S4','SEAT','U1','U2','U3','U4'}
    for who in ['ryo','aoi']:
        missing=expected-seen[who]
        if missing: failures.append({'room':room,'who':who,'missing_frames':sorted(missing)})
    for e in errors: failures.append({'room':room,'page_error':e})
    print(f'{room}: checked {checked} rendered frames; minimum visible pixels {minimum}; failures {len(failures)}',flush=True)
    for f in failures: print('FAIL',json.dumps(f),flush=True)
    ctx.close()
    return failures

def main():
    ap=argparse.ArgumentParser(description='Scan every sit and get-up frame for missing characters on both seat types.')
    ap.add_argument('--record',help='Record frames into this directory as dl_safeA/ and dl_safeB/')
    args=ap.parse_args()
    failures=[]
    with sync_playwright() as p:
        browser=p.chromium.launch()
        for room in ['dl_safeA','dl_safeB']:
            out=os.path.join(args.record,room) if args.record else None
            failures.extend(run_room(browser,room,out))
        browser.close()
    return 1 if failures else 0

if __name__=='__main__':
    try: code=main()
    finally: httpd.shutdown()
    sys.exit(code)
