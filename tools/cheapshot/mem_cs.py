#!/usr/bin/env python3
"""mem_cs.py OUT.json : long-session leak check for the Alley Cat -> Cheap Shot chain. REPS (48) chains in ONE page (CYCLE: ryo back, ryo front, aoi back, aoi front, ...), lone bully1 man 2 (KO), the multi-target window every 4th chain (EXTRA).
Every SAMPLE (6) chains: forced GC, then JS heap, DOM nodes, canvases alive (WeakRefs hooked at createElement: count + backing MB, connected or not), Image objects alive (decoded MB = w*h*4), #world canvases / .cscgl / .cscbg / focus layers left in the DOM, running animations, listeners (Performance metrics).
Env PT_SPEED (4: harness clock x4), TIER, ROOM, CONTROL. Expect: flat after the first few chains."""
import asyncio, sys, os, json, functools, http.server, threading, socket, re
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../ch2stage/harness')); import h as H
from playwright.async_api import async_playwright
out = sys.argv[1]; tree = os.path.abspath(os.path.join(HERE, '../..')); room = os.environ.get('ROOM', 'dl_hall'); REPS = int(os.environ.get('REPS', '48')); SAMPLE = int(os.environ.get('SAMPLE', '6'))
os.environ.setdefault('PT_SPEED', '4')
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
src = open(os.path.join(HERE, 'csrec.py')).read()
SPAWN = re.search(r'SPAWN = r"""(.*?)"""', src, re.S).group(1); PIN = re.search(r'^PIN = "(.*)"$', src, re.M).group(1)
TRACK = r"""(function(){var M=window.__mt={cv:[],img:[]},ce=document.createElement.bind(document);document.createElement=function(t){var e=ce.apply(null,arguments);try{if(String(t).toLowerCase()==='canvas')M.cv.push(new WeakRef(e))}catch(x){}return e};
 var I=window.Image;window.Image=function(w,h){var i=new I(w,h);M.img.push(new WeakRef(i));return i};window.Image.prototype=I.prototype;
 window.__census=function(){var cn=0,cb=0,cc=0,s=new Set();M.cv.forEach(function(r){var c=r.deref();if(!c||s.has(c))return;s.add(c);cn++;var b=c.width*c.height*4;cb+=b;if(c.isConnected)cc+=b});
  var inn=0,ib=0,is=new Set();M.img.forEach(function(r){var i=r.deref();if(!i||is.has(i))return;is.add(i);if(i.naturalWidth){inn++;ib+=i.naturalWidth*i.naturalHeight*4}});
  var w=document.getElementById('world')||document;return {cvN:cn,cvMB:+(cb/1e6).toFixed(1),cvConnMB:+(cc/1e6).toFixed(1),imgN:inn,imgMB:+(ib/1e6).toFixed(1),worldCanvas:w.querySelectorAll('canvas').length,cscgl:w.querySelectorAll('.cscgl').length,cscbg:w.querySelectorAll('.cscbg').length,cscEl:w.querySelectorAll('[class*=csc]').length,anims:document.getAnimations().length,dom:document.getElementsByTagName('*').length}}})()"""
CYC = [('ryo', 'back'), ('ryo', 'front'), ('aoi', 'back'), ('aoi', 'front')]
async def main():
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await H.newpage(p, port, tree, errs, save=json.load(open(os.path.join(HERE, '../alleycat/save_c1.json'))))
        pg.on('console', lambda m: m.type == 'error' and errs.append('console:' + m.text[:200]))
        await pg.add_init_script(TRACK)
        if os.environ.get('TIER'): await pg.add_init_script("window.FFF_TIER_FORCE='%s'" % os.environ['TIER'])
        await pg.reload(); await pg.wait_for_timeout(2500); await H.boot(pg, cont=True)
        cdp = await ctx.new_cdp_session(pg); await cdp.send('Performance.enable'); await cdp.send('HeapProfiler.enable')
        await H.ev(pg, "(function(){window.__all=[];var e0=ev;ev=function(s){try{if(/td3:(start|end|cs:start)|csc:(open|close)/.test(s))window.__all.push(s)}catch(e){};return e0.apply(this,arguments)};return 1})()")
        await H.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;try{clearRoam()}catch(e){};W.spawnT=1e12;1")
        await H.ev(pg, "intGo('%s');1" % room); await pg.wait_for_timeout(2500); await H.ev(pg, H.HUSH)
        await H.ev(pg, "window.__XY=[450,500];1"); await H.ev(pg, "(function(){ ambFight=function(q){ev('world:amb2:fight:stub');W.ambOn=null;W.busy=false;}; return 1})()")
        async def sample(k):
            await cdp.send('HeapProfiler.collectGarbage'); await cdp.send('HeapProfiler.collectGarbage'); await pg.wait_for_timeout(300)
            m = {x['name']: x['value'] for x in (await cdp.send('Performance.getMetrics'))['metrics']}
            c = await H.ev(pg, "window.__census()"); c.update(chain=k, heapMB=round(m['JSHeapUsedSize'] / 1e6, 2), nodes=int(m['Nodes']), listeners=int(m['JSEventListeners'])); return c
        rows = [await sample(0)]; print(json.dumps(rows[-1]), flush=True); fails = 0
        for k in range(1, REPS + 1):
            who, side = CYC[(k - 1) % 4]
            await H.ev(pg, "window.__all=[];document.querySelectorAll('#world .wlie,#world .wdown,#world canvas.amb2f,#world canvas.td3').forEach(function(e){e.remove()});1")
            await H.ev(pg, "window.__EX=%s;1" % ('[[70,40,0,"csx0"],[100,-40,3.14159,"csx1"]]' if k % 4 == 0 else '[]'))
            await H.ev(pg, "(%s)('%s','bully1','%s',0)" % (SPAWN, who, side)); await pg.wait_for_timeout(600); await H.ev(pg, PIN); await pg.wait_for_timeout(200)
            if os.environ.get('CONTROL'):  # CONTROL=1: spawn + remove only (no chain), to separate harness / spawn leftovers from the chain's own
                await pg.wait_for_timeout(1500)
                if k % SAMPLE == 0: rows.append(await sample(k)); print(json.dumps(rows[-1]), flush=True)
                continue
            await H.ev(pg, "(function(){var q=window.__L[0];opnTD(q);return 1})()")
            opened = False
            for i in range(120):
                await pg.wait_for_timeout(100)
                if await H.ev(pg, "!!(window.FFF_CSC&&FFF_CSC.on)"): opened = True; break
            if opened:
                await pg.wait_for_timeout(500)
                tg = json.loads(await H.ev(pg, "JSON.stringify(FFF_CSC.targets())")); pk = tg[len(tg) - 1 if k % 8 == 0 else 0]
                await pg.touchscreen.tap(pk['x'], pk['y'])
            else: fails += 1
            for i in range(200):
                await pg.wait_for_timeout(100)
                E = await H.ev(pg, "JSON.stringify(window.__all)")
                if opened and 'td3:cs:start' in E and len(re.findall('td3:end', E)) >= 2: break
            await pg.wait_for_timeout(1200)
            if k % SAMPLE == 0: rows.append(await sample(k)); print(json.dumps(rows[-1]), flush=True)
        await H.ev(pg, "document.querySelectorAll('#world .wlie,#world .wdown,#world canvas.amb2f,#world canvas.td3').forEach(function(e){e.remove()});1"); await pg.wait_for_timeout(1500)
        rows.append(await sample(REPS + 1)); print(json.dumps(rows[-1]), flush=True)
        json.dump({'rows': rows, 'window_not_opened': fails, 'errors': errs[:5]}, open(out, 'w'), indent=1); await b.close()
asyncio.run(main())
