import asyncio,sys,os,json,base64,time,shutil
sys.path.insert(0,'/workspace/pwenv/lib/python3.13/site-packages')
from playwright.async_api import async_playwright
# rec2.py <game dir> <outdir> <port> <mode: fff|aoi>
GD,OUT,PORT,MODE=sys.argv[1:5]
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT)
frames=[]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--mute-audio','--force-device-scale-factor=2'])
    ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=2)
    pg=await ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)[:300]))
    await pg.goto(f'http://127.0.0.1:{PORT}/{GD}/index.html')
    await pg.wait_for_timeout(4000); await pg.mouse.click(195,420)
    who='ryo' if MODE=='fff' else 'aoi'
    await pg.evaluate("""(w)=>{Math.random=(function(){var s=12345;return function(){s=(s*16807)%2147483647;return (s-1)/2147483646;}})();FFF_UI.startMatch(w,{foes:['tut1'],hp:0,boss:false,mini:null,drop:0,partner:w=='ryo'?'Aoi':'Ryo',esc:null,bench:null,pst:{combo:true,hp:46,spirit:40,sig2:null,disc:0,cmax:3}})}""",who)
    await pg.wait_for_timeout(5500)
    try: await pg.wait_for_function("FFF.b.turn===0&&!FFF.busy&&FFF.phase==='play'",timeout=8000)
    except Exception: await pg.evaluate("FFF.b.turn=0;FFF.busy=false;FFF.phase='play';FFF.render()")
    cdp=await ctx.new_cdp_session(pg)
    def onf(ev):
      i=len(frames); fn=f'{OUT}/f{i:05d}.jpg'
      open(fn,'wb').write(base64.b64decode(ev['data'])); frames.append((ev['metadata']['timestamp'],fn))
      asyncio.ensure_future(cdp.send('Page.screencastFrameAck',{'sessionId':ev['sessionId']}))
    cdp.on('Page.screencastFrame',onf)
    await pg.evaluate("window.__L=[];var o=FFF_UI.ev;FFF_UI.ev=function(x){window.__L.push([x,Date.now()]);return o.apply(this,arguments)}")
    marks={}
    if MODE=='fff':
      await pg.evaluate("""(()=>{var s=FFF.b.s[0];s.sig=Object.assign({},CARD_DATA.cards.find(x=>x.id==='r_fff'));s.sig2=null;s.spirit=40;s.hp=s.max=Math.max(s.hp,100);FFF.b.s[1].hp=FFF.b.s[1].max=300;FFF.b.s[1].guard=0;FFF.render()})()""")
      await pg.wait_for_timeout(800)
      await cdp.send('Page.startScreencast',{'format':'jpeg','quality':92,'maxWidth':780,'maxHeight':1688})
      await pg.wait_for_timeout(700)
      r=await pg.evaluate("(()=>{var r=document.querySelector('#btnAct').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
      marks['btn']=time.time(); await pg.mouse.click(*r); await pg.wait_for_timeout(900)
      r=await pg.evaluate("(()=>{var r=document.querySelector('#preview .card, #preview').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
      marks['card']=time.time(); await pg.mouse.click(*r); await pg.wait_for_timeout(9500)
    else:
      await pg.evaluate("""(()=>{var s=FFF.b.s[0],CD=CARD_DATA.cards,base=CD.find(c=>c.id==='a_slash');s.hand=[Object.assign({},base,{u:900})];s.hp=s.max=100;
        var e=FFF.b.s[1];e.hp=e.max=300;e.guard=0;FFF.sel=900;FFF.combo=[];FFF.render();})()""")
      await pg.wait_for_timeout(900)
      await cdp.send('Page.startScreencast',{'format':'jpeg','quality':92,'maxWidth':780,'maxHeight':1688})
      await pg.wait_for_timeout(1000)
      r=await pg.evaluate("(()=>{var el=document.querySelector('#preview .card, #preview');var r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
      marks['card']=time.time(); await pg.mouse.click(*r)
      await pg.wait_for_timeout(9000)
    await cdp.send('Page.stopScreencast')
    L=await pg.evaluate('JSON.stringify(window.__L)')
    print('errs',errs[:5]); print('frames',len(frames))
    json.dump({'frames':frames,'ev':json.loads(L),'marks':marks},open(f'{OUT}/meta.json','w'))
    await b.close()
asyncio.run(main())
