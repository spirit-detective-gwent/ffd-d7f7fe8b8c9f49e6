"""tools/hanabi/lib_hb.py: shared harness for the Hanabi Shot / Senko Arc review clips and perf. Boots Ch2 the real way (title -> world -> c2Begin, as
tools/cheapshot/alleyfix/lib_ch2.boot_ch2) with optional init scripts (virtual clock, tier force), backs Goda's crew (run_fac bat) and stands a real 3-man Ch2
crew (C2CREW + g38tSpawn, kind 'street' so no backup joins) on the East side street, Ryo / Aoi about 200 px away."""
import os, sys, json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent; TREE = str(HERE.parent.parent); os.environ.setdefault('TREE', TREE)
sys.argv = sys.argv[:1] + [TREE + '/index.html'] + sys.argv[1:]
sys.path.insert(0, str(HERE.parent / 'cheapshot' / 'alleyfix'))
import lib_ch2 as m
m.PORT = int(os.environ.get('PORT', '8977'))
ev, skipall, HUSH, serve, async_playwright, body = m.ev, m.skipall, m.HUSH, m.serve, m.async_playwright, m.body
VCLK = re.search(r'VCLK = r"""(.*?)"""', open(HERE.parent / 'cheapshot' / 'rec.py').read(), re.S).group(1)
async def boot(p, errs, inits=(), vp=(390, 844), dpr=None, path='balanced'):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    kw = dict(viewport={'width': vp[0], 'height': vp[1]}, is_mobile=True, has_touch=True)
    if dpr: kw['device_scale_factor'] = dpr
    ctx = await b.new_context(**kw)
    for s in inits: await ctx.add_init_script(s)
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:240])); pg.on('console', lambda c: c.type == 'error' and errs.append('console:' + c.text[:200]))
    html = body()
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto(f'http://127.0.0.1:{m.PORT}/index.html', timeout=120000); await pg.wait_for_timeout(2800)
    await pg.touchscreen.tap(vp[0] // 2, vp[1] // 2); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1600); await skipall(pg)
    await ev(pg, "root.FFF_NO_TUT=1"); await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await skipall(pg); await ev(pg, HUSH)
    await ev(pg, """(function(path){ SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path=path; SAVE.bond.lock=1; try{STORY.ensure(SAVE)}catch(e){} return 1; })('%s')""" % path)
    return b, ctx, pg
STATE = r"""(function(lv2, who){ var st=c2S(); st.e=st.e||{}; var e=st.e; e.arrive=1; e.gymIn=1; e.genji=1; e.c2sRep=1; e.roam=1; e.called=1; e.c2lMap=1; e.run_fac='bat';
  st.q=st.q||{}; ['cq2_n_meet','cq2_n_tin','cq2_n_look','cq2_arrive','cq2_locks'].forEach(function(k){st.q[k]=9}); e.n13='done'; e.n13corner=1;
  SAVE.gsk={}; FFF_OPN.grant('hanabi',true); if(lv2) SAVE.gsk.finale=1; SAVE.sp=Math.max(SAVE.sp|0,60); SAVE.intro=1; if(who==='aoi'&&SAVE.act!=='aoi') switchChar('aoi'); if(who==='ryo'&&SAVE.act==='aoi') switchChar('ryo'); try{c2QSync();save()}catch(x){} return JSON.stringify({gsk:SAVE.gsk,act:SAVE.act}); })"""
CREW = r"""(function(id, n, hx, hy){ var c={k:'hb_rev', ids:[], at:[hx+190,hy], tr:0, z:'Chuo-dori (west)', n:'the review crew'}; for(var i=0;i<n;i++) c.ids.push(id);
  if(!C2CREW.some(function(o){return o.k===c.k})) C2CREW.push(c); C2V2.KIND[c.k]='street';
  var P=[[hx+188,hy],[hx+226,hy-24],[hx+230,hy+22],[hx+262,hy-2],[hx+268,hy+30]], men=[];
  for(var j=0;j<n;j++){ var f=g38tSpawn(c,id,j,c.k+'_'+j,P[j]); f.c2v2=1; f.fa=Math.PI; f.face=Math.PI; f.wait=999; f.s.flip=true; waddle(f.s,0,Math.PI); men.push(f); }
  var r=W.ryo; W.path=[]; W.arrive=null; r.x=hx; r.y=hy; r.dir=2; place(r,0); if(W.aoi&&W.aoi!==r){W.aoi.x=hx-46; W.aoi.y=hy+20; place(W.aoi,0);} try{camera(true)}catch(e){}
  window.__men=men; return JSON.stringify(men.map(function(f){return [f.id,Math.round(f.s.x),Math.round(f.s.y)]})); })"""
HOLD = r"""(function(){ W.scr=0; /* a skipped intro scene can leave its input lock on (harness only) */ (window.__men||[]).forEach(function(f){ f.st='g38'; f.fa=Math.PI; f.sus=0; f.qm=0; f.wait=999; f.tx=null; f.ty=null; if(f.s){f.s.x=f.hx;f.s.y=f.hy;} }); return 1; })()"""
PICK = r"""(function(){ W.busy=false; W.cool=0; W.opnCdT=0; W.opnPkT=0; var P=opnPick(); W.__P=P; return P?JSON.stringify({id:P.q.id,mode:P.mode,d:Math.round(P.d)}):JSON.stringify({none:1,ctx:opnCtxOk(),dbg:{on:W.on,busy:W.busy,dlg:W.dlg,pan:W.pan,cut:W.cut,scr:W.scr,paused:W.paused,fading:W.fading,lying:W.lying,dg:!!W.dgFight,amb:!!W.ambOn,opn:!!W.opnOn,ru:!!W.runUp,forced:!!W.forced,tags:typeof tagsLive==='function'?tagsLive():null,room:c2Room(),frz:c2v2Frozen(),frzT:W.c2v2FrzT-performance.now(),go:W.c2v2Go,g39:W.g39ambd,safe:g38tSafeAt(W.ryo.x,W.ryo.y)},men:(window.__men||[]).map(function(f){return opnFoeOk(f)})}); })()"""
FIRE = r"""(function(){ var P=W.__P; if(!P) return 'nop'; opnFire(P,'rec'); return 'fired'; })()"""
LOG = r"""(function(){ window.__hb=[]; var e0=ev; ev=function(s){ try{ if(/hb2|opn:|c2v2:go|match:start|swirl|sk2|senko/.test(String(s))) window.__hb.push([Math.round(performance.now()), String(s)]); }catch(e){} return e0.apply(this,arguments); }; return 1; })()"""
LANE = r"""(function(x0,x1,y0,y1){ for(var y=y0;y<=y1;y+=8) for(var x=x0;x<=x1;x+=16){ var ok=true; for(var d=-10;d<=300&&ok;d+=6){ if(!okAt(x+d,y)||!okAt(x+d,y-30)||!okAt(x+d,y+34)) ok=false; } if(ok) return JSON.stringify([x,y]); } return 'null'; })"""
async def setup(pg, who='ryo', lv2=False, n=3, enemy='c2_boso', hx=640, hy=1736):
    st = await ev(pg, STATE + "(%d,'%s')" % (1 if lv2 else 0, who))
    await ev(pg, "c2Go('town',[%d,%d,0]);1" % (hx, hy)); await pg.wait_for_timeout(2600); await ev(pg, HUSH); await skipall(pg, 3); await ev(pg, HUSH)
    ln = json.loads(await ev(pg, LANE + "(%d,%d,%d,%d)" % (hx - 20, hx + 260, hy - 16, hy + 40)))
    if ln: hx, hy = ln
    print('lane', ln, flush=True)
    crew = await ev(pg, CREW + "('%s',%d,%d,%d)" % (enemy, n, hx, hy)); await ev(pg, LOG)
    await pg.wait_for_timeout(900); await ev(pg, HOLD); await ev(pg, HUSH)
    return st, crew
