#!/workspace/pwenv/bin/python3
"""Log every sound (AU.play, qBanner, raw WebAudio buffer/osc starts) around building exits, Ch1 + Ch2."""
import asyncio, json, http.server, socketserver, threading, functools, socket, sys
from pathlib import Path
from playwright.async_api import async_playwright
import os
SRC = os.environ.get('EX_ROOT', str(Path(__file__).resolve().parents[2]))
OUT = Path(os.environ.get('EX_OUT','/workspace/exit-wire/run'))
def freeport():
    s=socket.socket(); s.bind(('127.0.0.1',0)); p=s.getsockname()[1]; s.close(); return p
PORT=freeport()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address=True; daemon_threads=True
def serve():
    s=TS(('127.0.0.1',PORT),functools.partial(Q,directory=SRC)); threading.Thread(target=s.serve_forever,daemon=True).start(); return s
def body():
    t=Path(SRC+'/index.html').read_text(encoding='utf-8')
    n='var W = { guards: [], paused: false'; assert n in t
    return t.replace(n,'root.__ev=function(s){return eval(s)};'+n,1)
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def ev(pg,c):
    return await pg.evaluate("""(c)=>{var r=window.__ev(c);try{return JSON.parse(JSON.stringify(r===undefined?null:r))}catch(e){return String(r)}}""",c)
RAW = r"""
(function(){ if (window.__raw) return; window.__raw=1; window.__slog=[];
 function st(){ try{ return (new Error().stack||'').split('\n').slice(3,9).map(s=>s.trim().slice(0,160)); }catch(e){return []} }
 window.__srec=function(src,n,x){ window.__slog.push({t:Math.round(performance.now()),src:src,n:n,x:x||null,in:!!(window.W&&W.inside),room:(window.W&&W.inside&&W.inside.id)||'',st:st()}); };
 var bs=AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start=function(){ try{ var d=this.buffer?Math.round(this.buffer.duration*1000):0; if(!this.loop) __srec('buf.start',d+'ms'); }catch(e){} return bs.apply(this,arguments); };
 var os=OscillatorNode.prototype.start; OscillatorNode.prototype.start=function(){ try{ __srec('osc.start',this.type+':'+Math.round(this.frequency.value)); }catch(e){} return os.apply(this,arguments); };
})();
"""
HOOK = r"""
(function(){ if (window.__hk) return 'already'; window.__hk=1;
  var p0=AU.play; AU.play=function(n,o){ __srec('AU.play',String(n),{gain:o&&o.gain,has:!!(AU&&1)}); return p0.apply(this,arguments); };
  var qb=qBanner; qBanner=function(k,t,s){ __srec('qBanner',String(k),{t:t,s:s}); return qb.apply(this,arguments); };
  if (AU.music){ var m0=AU.music; AU.music=function(n){ __srec('AU.music',String(n)); return m0.apply(this,arguments); }; }
  return 'hooked'; })()
"""
HUSH = r"""(function(){ try{ if(typeof phClose==='function')phClose(); }catch(e){} W.paused=false; W.dlg=false; W.cut=false; W.busy=false; W.path=[]; W.fading=0; var d=document.getElementById('wdlg'); if(d){d.className='';d.innerHTML='';} return 1; })()"""
async def skipall(pg,n=10):
    for i in range(n):
        c=await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(250); c=await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(280)
async def window(pg,label,code,ms=2600):
    await ev(pg,"window.__slog=[];1")
    await ev(pg,code)
    await pg.wait_for_timeout(ms)
    log=await ev(pg,"window.__slog")
    ban=await ev(pg,"(document.getElementById('wquest')&&document.getElementById('wquest').innerText||'').replace(/\\s+/g,' ').slice(0,120)")
    print('=====',label,'banner:',repr(ban))
    for x in log:
        if x['src'] in ('osc.start',) : continue
        print(' ',x['t'],x['src'],x['n'],json.dumps(x['x'],ensure_ascii=False) if x['x'] else '', '|', (x['st'][0] if x['st'] else ''))
    oscs=[x for x in log if x['src']=='osc.start']
    if oscs: print('  osc starts:',len(oscs),[o['n'] for o in oscs][:12], oscs[0]['st'][:3])
    return {'label':label,'banner':ban,'log':log}
CHECK = []
def chk(name, ok, info=''):
    CHECK.append((name, bool(ok))); print(('PASS ' if ok else 'FAIL ') + name, info)
def names(log): return [x['n'] for x in log if x['src']=='AU.play']
def bufs_after(log, i):
    # the buffer start right after AU.play index i (same ms)
    for x in log[i+1:i+3]:
        if x['src']=='buf.start': return x['n']
    return None
async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    serve(); html=body(); res=[]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        pg=await ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e: errs.append('page: '+str(e)[:200]))
        pg.on('console',lambda m: errs.append('console.error: '+m.text[:200]) if m.type=='error' else None)
        async def rt(r): await r.fulfill(body=html,content_type='text/html')
        await pg.route('**/index.html',rt)
        await pg.add_init_script(RAW)
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html')
        await pg.wait_for_function("()=>!!(window.WORLD_API&&window.__ev)",timeout=180000)
        await pg.wait_for_timeout(800); await pg.touchscreen.tap(195,420)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await skipall(pg)
        await ev(pg,HUSH); await ev(pg,HOOK)
        await ev(pg,"AUDIO.init();AUDIO.wake&&AUDIO.wake();1"); await pg.wait_for_timeout(500)
        await ev(pg,"window.__ens={};['exit','door'].forEach(function(n){AUDIO.ensure(n,function(b){__ens[n]=b?Math.round(b.duration*1000):null})});1"); await pg.wait_for_timeout(1500)
        ens=await ev(pg,"__ens"); chk('exit asset decodes (~1.1 s)', ens.get('exit') and 900<ens['exit']<1300, ens)
        await ev(pg,"intGo('hall');1"); await pg.wait_for_timeout(600); await ev(pg,HUSH)
        r=await window(pg,'CH1 hall exit',"intAct('exit');1"); n=names(r['log'])
        chk('ch1 hall exit plays exit, no tap', n.count('exit')==1 and 'tap' not in n, n)
        i=[k for k,x in enumerate(r['log']) if x['src']=='AU.play' and x['n']=='exit']
        chk('ch1 exit buffer starts', i and bufs_after(r['log'],i[0]), bufs_after(r['log'],i[0]) if i else None)
        await ev(pg,HUSH); await ev(pg,"intGo('train');1"); await pg.wait_for_timeout(600); await ev(pg,HUSH)
        r=await window(pg,'CH1 training side door',"intAct('odoor');1"); n=names(r['log'])
        chk('ch1 training side door: one exit, no door double', n.count('exit')==1 and 'door' not in n and 'tap' not in n, n)
        await ev(pg,HUSH)
        await ev(pg,"window.FFF_SKIP_C2_CINE=1;W._c2SkipCine=1;1")
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(3000); await skipall(pg,14); await ev(pg,HUSH)
        await ev(pg,"var S=c2S();S.e=S.e||{};['arrive','gymIn','genji','herbBrief','sumire','informant','infPunk','c2sRep','roam','called','c2lMap','cliIn'].forEach(function(k){S.e[k]=1});save();1")
        for k in ['gym','clinic','depot']:
            await ev(pg,HUSH); await ev(pg,f"c2Go('{k}');1"); await pg.wait_for_timeout(900); await skipall(pg,4); await ev(pg,HUSH)
            r=await window(pg,f'CH2 exit {k}',f"c2Out('{k}');1",2400); n=names(r['log'])
            i=[j for j,x in enumerate(r['log']) if x['src']=='AU.play' and x['n']=='exit']
            chk(f'ch2 {k} exit plays exit (buffer started)', len(i)==1 and bufs_after(r['log'],i[0]), n[:6])
            await skipall(pg,4)
        await ev(pg,HUSH)
        r=await window(pg,'plain banner (no exit) still immediate',"qBanner('NEW QUEST','Test','x');1",900)
        tq=[x['t'] for x in r['log'] if x['src']=='AU.play' and x['n']=='select']
        chk('banner without exit plays at once', len(tq)==1, tq)
        await pg.wait_for_timeout(3500)
        await ev(pg,HUSH); await ev(pg,"c2Go('arcade');1"); await pg.wait_for_timeout(900); await skipall(pg,4); await ev(pg,HUSH)
        r=await window(pg,'CH2 Nails win exit (QUEST COMPLETE + c2Out same tick, as nailsClose)',"qBanner('QUEST COMPLETE','Behind on the Tin','');c2Out('arcade');1",3200)
        L=r['log']; te=[x['t'] for x in L if x['src']=='AU.play' and x['n']=='exit']; tw=[x['t'] for x in L if x['src']=='AU.play' and x['n'] in ('roundwin','select')]
        chk('nails win exit: exit sound first, quest-complete after the fade-in', te and tw and tw[0]-te[0]>=250, {'exit':te,'qcue':tw,'gap':(tw[0]-te[0]) if te and tw else None})
        chk('nails win banner still shown (quest-complete cue = roundwin)', [x['n'] for x in L if x['src']=='AU.play' and x['n']=='roundwin'], tw)
        await ev(pg,HUSH)
        r=await window(pg,'CH2 entry door (alias)',"c2Enter('gym');1",1500); n=names(r['log'])
        i=[j for j,x in enumerate(r['log']) if x['src']=='AU.play' and x['n']=='door']
        chk('door key now audible (aliased to exit)', i and bufs_after(r['log'],i[0]), n[:5])
        await skipall(pg,6); await ev(pg,HUSH)
        try:
            await ev(pg,"c2Go('club');1"); await pg.wait_for_timeout(900); await skipall(pg,4); await ev(pg,HUSH)
            r=await window(pg,'Club Kitsune front door (ckLeave)',"ckLeave();1",1500); n=names(r['log'])
            chk('club ckLeave plays exit', 'exit' in n, n[:5])
        except Exception as e: print('club skipped', e)
        await pg.screenshot(path=str(OUT/'after_exits.png'))
        print('ERRS',errs[:10]); chk('0 page / console errors', not errs, len(errs))
        Path(OUT/'log.json').write_text(json.dumps(res,indent=1,ensure_ascii=False))
        await b.close()
    print('RESULT %d/%d' % (sum(1 for c in CHECK if c[1]), len(CHECK)))
asyncio.run(main())
