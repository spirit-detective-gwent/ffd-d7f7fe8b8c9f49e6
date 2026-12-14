"""sun1-kboy shared harness (playwright, box tools in /workspace/fff-testenv/ext/handheld/hhtools)."""
import sys, json, os
_HHT = __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))), 'testenv') + '/hhtools'  # tools/testenv/hhtools (was /workspace/fff-testenv/ext/handheld/hhtools)
sys.path.insert(0, _HHT)
from h import *  # noqa: F401,F403  (async_playwright, ev, body, skipall, HUSH)
from srv import serve  # noqa: F401
SAVE0 = json.load(open(_HHT + '/save_c1.json'))
HOOK = r'''(()=>{window.__snd=[];const L=(k,v)=>{window.__snd.push([Math.round(performance.now()),k,v]);};
 const os=OscillatorNode.prototype.start; OscillatorNode.prototype.start=function(){try{L('osc',this.type+':'+Math.round(this.frequency.value))}catch(e){} return os.apply(this,arguments)};
 const bs=AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start=function(){try{L('buf',(this.buffer?this.buffer.duration.toFixed(2):'?'))}catch(e){} return bs.apply(this,arguments)};
 window.__hookAU=function(){var A=window.AUDIO; if(!A||A.__h)return; A.__h=1; var p=A.play,m=A.music; A.play=function(n){L('AU.play',String(n));return p.apply(this,arguments)}; A.music=function(n){L('AU.music',String(n));return m.apply(this,arguments)};
  var S=window.FFF_S2ARC; if(S&&S.cue){var c=S.cue;S.cue=function(a,b){L('cue',a+':'+b);return c.apply(this,arguments)}}};
 window.__ev2=[]; window.__fps=function(ms){return new Promise(r=>{var a=[],l=performance.now(),e=l+ms;function f(t){a.push(t-l);l=t;if(t<e)requestAnimationFrame(f);else{var b=a.slice().sort((x,y)=>x-y);var avg=a.reduce((x,y)=>x+y,0)/a.length;r({n:a.length,fps:+(1000/avg).toFixed(1),p95:+b[Math.floor(b.length*.95)].toFixed(1),max:+b[b.length-1].toFixed(1),over50:a.filter(x=>x>50).length})}}requestAnimationFrame(f)})};
})()'''
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception: return r
async def snd(pg):
    return await pg.evaluate("(()=>{var a=window.__snd;window.__snd=[];return a})()")
async def open_game(p, root, mobile=True, dsf=2, errs=None):
    port = serve(root)
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
    kw = dict(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=dsf) if mobile else dict(viewport={'width': 1366, 'height': 800}, device_scale_factor=1)
    ctx = await b.new_context(**kw); pg = await ctx.new_page()
    if errs is not None: pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script(HOOK)
    html = body(os.path.join(root, 'index.html'))
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto(f'http://127.0.0.1:{port}/index.html', timeout=120000); await pg.wait_for_timeout(2500)
    await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(SAVE0)); await pg.reload(); await pg.wait_for_timeout(2500)
    if mobile: await pg.touchscreen.tap(195, 420)
    else: await pg.mouse.click(683, 400)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500)
    if mobile: await skipall(pg)
    await ev(pg, HUSH); await ev(pg, "root.FFF_NO_TUT=1")
    await J(pg, "clearRoam();W.spawnT=1e12;1"); await pg.wait_for_timeout(500); await J(pg, HUSH)
    await J(pg, "(function(){var h=FFF_HH.S();h.own=1;h.taught=1;h.tip=1;h.key=1;save();return 1})()")
    await pg.evaluate("window.__hookAU()")
    await J(pg, "(function(){var f=FFF_UI&&FFF_UI.ev;if(f&&!FFF_UI.__k){FFF_UI.__k=1;FFF_UI.ev=function(k){try{if(/^hh:|^world:hh|hh/.test(String(k)))window.__ev2.push([Math.round(performance.now()),String(k)])}catch(e){}return f.apply(this,arguments)}}return 1})()")
    return b, ctx, pg
def geo_js(): return "(()=>{var W0=innerWidth,H0=innerHeight,s=Math.min(W0/390,H0/844);return [s,(W0-390*s)/2,(H0-844*s)/2]})()"
