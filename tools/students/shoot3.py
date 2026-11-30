#!/workspace/pwenv/bin/python3
"""shoot3.py (scene recorder: CDP screencast frames + ev log, --after implied)
shoot2.py <worktree> <outdir> [port] [--swap]: New Game -> courtyard -> tut1/2/3 battles, screenshots at each."""
import asyncio, sys, functools, http.server, socketserver, threading, base64, os
from pathlib import Path
from playwright.async_api import async_playwright
A=[a for a in sys.argv[1:] if not a.startswith('--')]; root=Path(A[0]); OUT=Path(A[1]); PORT=int(A[2]) if len(A)>2 else 52971
SWAP='--swap' in sys.argv; sys.argv.append('--after'); import json, time; OUT.mkdir(parents=True,exist_ok=True)
class TS(socketserver.ThreadingTCPServer): allow_reuse_address=True; daemon_threads=True
def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self,*a): pass
        def do_GET(self):
            if self.path.split('?',1)[0] in ('/','/index.html'):
                raw=(root/'index.html').read_bytes(); n=b'root.WORLD_API = {'
                raw=raw.replace(n,b'root.__ev=function(s){return eval(s)};'+n,1)
                self.send_response(200); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(len(raw))); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h=TS(('127.0.0.1',PORT),functools.partial(Q,directory=str(root))); threading.Thread(target=h.serve_forever,daemon=True).start(); return h
BTN="""(re)=>{var b=[...document.querySelectorAll('button')].filter(e=>new RegExp(re).test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,b[0].textContent.trim().slice(0,24)]}"""
INB="""()=>{var t=document.body.innerText||'';return /TURN \\d/.test(t)&&/Pick a card|Deck \\d/.test(t)}"""
async def main():
    h=serve()
    async with async_playwright() as p:
        b=await p.chromium.launch(headless=True,args=['--disable-dev-shm-usage'])
        ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True)
        pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3500)
        if SWAP:
            MAP={'stu_tanaka':'bully1','stu_mori':'bully4','stu_kimura':'bully2'}; M2={}
            for f in Path('/workspace/fff-testenv/out/v6568/art').glob('*.webp'):
                for a,bb in MAP.items():
                    if f.stem.startswith(a+'_'): M2[bb+f.stem[len(a):]]='data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode()
            n=await pg.evaluate("""(M)=>{var I=__ev('IMG'),n=0;for(var k in M){I[k]=M[k]; if(window.ASSETS&&ASSETS.img)ASSETS.img[k]=M[k]; n++;} return n}""",M2); print('swapped',n,sorted(M2),flush=True)
        if '--log' in sys.argv:
            await pg.evaluate("""()=>{var I=__ev('IMG');window.__acc={};Object.keys(I).filter(k=>/^(bully[124]|stu_)/.test(k)).forEach(k=>{var v=I[k];Object.defineProperty(I,k,{get(){window.__acc[k]=(window.__acc[k]||0)+1;return v},set(n){v=n},configurable:true,enumerable:true})})}""")
        await pg.evaluate("""()=>{window.__evl=[];__ev("ev=(function(o){return function(n){try{var R=null;if(/rise:fr|kneel1|rise:end/.test(n)&&W.cutB){R=W.cutB.map(function(s){var r=s.el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]})} window.__evl.push([performance.timeOrigin+performance.now(),n,R])}catch(e){} return o.apply(this,arguments)}})(ev)")}""")
        FR=OUT/'frames'; FR.mkdir(exist_ok=True); fl=[]; st={'on':False,'n':0,'stop':False}
        async def shots():
            while not st['stop']:
                if not st['on']: await asyncio.sleep(0.05); continue
                t=time.time()*1000; st['n']+=1; fn=FR/f"f{st['n']:05d}.jpg"
                try: await pg.screenshot(path=str(fn),type='jpeg',quality=90,clip={'x':0,'y':380,'width':390,'height':400},animations='allow')
                except Exception: continue
                fl.append([(t+time.time()*1000)/2,fn.name])
        shotT=asyncio.ensure_future(shots())
        await pg.evaluate("document.getElementById('btnNew').click()"); await pg.wait_for_timeout(2500)
        for i in range(30):
            c=await pg.evaluate(BTN,'^Skip')
            if c: await pg.touchscreen.tap(c[0],c[1])
            await pg.wait_for_timeout(450)
        # courtyard: walk the dialog until the bullies are framed (a few Next presses), shoot
        court=0; fight=0; step=0
        while step<int(os.environ.get('MAXSTEP','260')):
            step+=1
            if await pg.evaluate(INB):
                st['on']=True; fight+=1; await pg.wait_for_timeout(1800)
                await pg.screenshot(path=str(OUT/f'battle_tut{fight}.png')); print('battle',fight,flush=True)
                if fight>=3 and '--after' not in sys.argv: break
                # win the scripted lesson
                FIND="""([re,miny])=>{var R=new RegExp(re);var el=[...document.querySelectorAll('*')].filter(x=>x.offsetParent!==null&&x.children.length===0&&R.test((x.textContent||'').trim()));el=el.filter(x=>x.getBoundingClientRect().y>=miny);if(!el.length)return null;var r=el[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
                async def tapt(re,miny=0):
                    c=await pg.evaluate(FIND,[re,miny])
                    if c: await pg.touchscreen.tap(c[0],c[1]); await pg.wait_for_timeout(700)
                    return c
                for k in range(6):
                    if not await pg.evaluate(INB): break
                    if fight==1: await tapt('^Street Jab$',650)
                    elif fight==2:
                        c1=await pg.evaluate("""()=>{var el=[...document.querySelectorAll('*')].filter(x=>x.offsetParent!==null&&x.children.length===0&&/^Street Jab$/.test((x.textContent||'').trim())&&x.getBoundingClientRect().y>650);return el.map(e=>{var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})}""")
                        for c in c1[:2]: await pg.touchscreen.tap(c[0],c[1]); await pg.wait_for_timeout(700)
                    else: await tapt('^Fox Fire Fist$',600)
                    await tapt('TAP TO PLAY')
                    await pg.wait_for_timeout(3500)
                for k in range(40):
                    if not await pg.evaluate(INB): break
                    await pg.wait_for_timeout(150)
                st['on']=True
                if fight==3: await pg.evaluate("()=>{window.FFF_CIN_K=4}")  # recorder only: slow the cines 4x, the cut plays the rise back at 4x
                await pg.wait_for_timeout(2500)
                continue
            if fight>=3 and await pg.evaluate("()=>window.FFF_CIN_K===4&&__ev('1')&&(window.__evl||[]).some(e=>e[1]=='world:cin:rise:end')"):
                await pg.wait_for_timeout(4000); await pg.evaluate("()=>{delete window.FFF_CIN_K}")
            c=await pg.evaluate(BTN,'^(Next|Skip|Continue|OK)')
            if not c and '--after' in sys.argv:
                c=await pg.evaluate("""()=>{var b=[...document.querySelectorAll('#wdlg button, .dlg button, button.hot')].filter(e=>e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,b[0].textContent.trim().slice(0,30)]}""")
                if c: print('choice',c[2],flush=True)
            if c: await pg.touchscreen.tap(c[0],c[1])
            if False: await pg.screenshot(path=str(OUT/f'aft_{step:03d}.png'))
            if '--after' in sys.argv and await pg.evaluate("()=>!!document.getElementById('wchT')"): print('title reached',step); break
            if step==20: await pg.screenshot(path=str(OUT/'dbg20.png'))
            if court<3 and step in (3,8,14):
                court+=1; await pg.wait_for_timeout(600); await pg.screenshot(path=str(OUT/f'court_{court}.png'))
                hid=await pg.evaluate("""()=>{var n=[];['wdlg','wport','wpt'].forEach(i=>{var e=document.getElementById(i);if(e){e.dataset.v=e.style.visibility;e.style.visibility='hidden';n.push(i)}});document.querySelectorAll('[class*=portrait],[id*=port]').forEach(e=>{e.dataset.v=e.style.visibility;e.style.visibility='hidden'});return n}""")
                await pg.wait_for_timeout(120); await pg.screenshot(path=str(OUT/f'court_{court}_clean.png'))
                await pg.evaluate("""()=>{document.querySelectorAll('[data-v]').forEach(e=>{e.style.visibility=e.dataset.v||''})}""")
            await pg.wait_for_timeout(650)
        await pg.wait_for_timeout(500); st['on']=False; st['stop']=True; await shotT
        json.dump({'frames':fl,'ev':await pg.evaluate("()=>window.__evl"),'dpr':2,'clipy':380},open(OUT/'log.json','w'))
        print('steps',step,'fights',fight,errs[:3],len(fl),'frames',flush=True)
        if '--log' in sys.argv: print('ACC',await pg.evaluate("()=>window.__acc"))
        await b.close()
    h.shutdown()
asyncio.run(main())
