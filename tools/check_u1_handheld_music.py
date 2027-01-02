#!/usr/bin/env python3
"""Kitsune BOY: map music stops when powered on and resumes when powered off or left.
Uses real touch input through MENU > KITSUNE BOY and the handheld power switch.
"""
import sys,time,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path[:0]=[str(ROOT/'tools'),str(ROOT/'tools'/'scene_check')]
import check_u1_win_gap as g
import sclib as S
from playwright.sync_api import sync_playwright

def boot(p,port):
 b=p.chromium.launch(headless=True,executable_path='/opt/google/chrome-159/chrome',args=['--autoplay-policy=no-user-gesture-required','--disable-gpu-sandbox','--no-sandbox'])
 ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True)
 page=ctx.new_page()
 html=open(ROOT/'index.html').read()
 html=html.replace('var W = { guards: [], paused: false','root.__ev=function(s){return eval(s)};var W = { guards: [], paused: false',1)
 page.route('**/index.html**',lambda route:route.fulfill(body=html,content_type='text/html'))
 page.goto(f'http://127.0.0.1:{port}/index.html',wait_until='domcontentloaded')
 page.wait_for_function('()=>!!(window.WORLD_API&&window.__ev&&window.FFF_KBC)',timeout=25000)
 page.wait_for_timeout(2000)
 page.touchscreen.tap(195,420)
 J=lambda c:page.evaluate('(c)=>window.__ev(c)',c)
 J("""(function(){var S=SAVE;S.intro=1;S.chapter=1;S.act='ryo';S.sc=S.sc||{};S.sc.nurse=1;S.sc.after=1;S.sc.why=1;S.sc.intro=1;WORLD_API.enter(true);if(window.FFF_SILINTRO_STOP)FFF_SILINTRO_STOP();return 1})()""")
 page.wait_for_timeout(1500)
 for i in range(6):
  c=page.evaluate(S.SKIPBTN)
  if not c:break
  page.touchscreen.tap(c[0],c[1]);page.wait_for_timeout(200)
 J(S.HUSH)
 J("""(function(){try{unstage&&unstage()}catch(e){};W.scGen=(W.scGen|0)+1;SAVE.intro=1;SAVE.chapter=1;SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;AUDIO.music(wTrack());return 1})()""")
 page.wait_for_timeout(1200)
 return b,ctx,page,J

BUTTONS="""()=>Array.from(document.querySelectorAll('button,[role=button],[role=tab]')).filter(e=>{var r=e.getBoundingClientRect(),c=getComputedStyle(e);return r.width>0&&r.height>0&&c.visibility!=='hidden'&&c.display!=='none'}).map(e=>{var r=e.getBoundingClientRect();return [e.id,e.className&&String(e.className),e.getAttribute('aria-label'),(e.innerText||'').trim().slice(0,60),Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)].join('|')})"""


STATE="""() => {
 const a=AUDIO.st, an=window.__hhAnalyser;
 let rms=0;
 if(an){const d=new Float32Array(an.fftSize);an.getFloatTimeDomainData(d);rms=Math.sqrt(d.reduce((s,v)=>s+v*v,0)/d.length);}
 return {open:FFF_KBC.isOpen(),power:FFF_KBC.state().STATE.power,screen:FFF_KBC.state().STATE.screen,
 hold:!!a.kbcHold,want:a.want||null,track:a.track||null,playing:!!(a.src||a.lay),rms:+rms.toFixed(6),
 context:a.ctx&&a.ctx.state,musicOn:a.musicOn};
}"""

def main():
 httpd,port=g.start_server()
 with sync_playwright() as p:
  b=None
  try:
   b,ctx,page,J=boot(p,port)
   errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.on('console',lambda m:errors.append(m.text) if 'Kitsune BOY map music' in m.text else None)
   page.evaluate("""() => {
     const a=AUDIO.st;
     window.__hhAnalyser=a.ctx.createAnalyser();
     window.__hhAnalyser.fftSize=2048;
     a.mus.connect(window.__hhAnalyser);
     const zero=a.ctx.createGain();zero.gain.value=0;
     window.__hhAnalyser.connect(zero);zero.connect(a.ctx.destination);
   }""")
   def state(label):
    s=page.evaluate(STATE);print(label,json.dumps(s),flush=True);return s
   def kb(x,y):
    c=page.locator('#kb').bounding_box()
    page.touchscreen.tap(c['x']+x/390*c['width'],c['y']+y/844*c['height'])
   def wait_map(label,track):
    page.wait_for_function("""t=>{const a=AUDIO.st;return !a.kbcHold&&(a.lay||a.src)&&a.track===t}""",arg=track,timeout=15000)
    page.wait_for_timeout(900)
    s=state(label)
    assert not s['hold'] and s['playing'],s
    assert s['rms']>0.00001,('map music signal is silent',s)
    return s
   def silent(label,track):
    before=state(label+' immediately')
    assert before['hold'] and not before['playing'] and not before['want'],before
    page.evaluate("t=>{AUDIO.music(t);AUDIO.ensureMusic(true);AUDIO.music('ck_surf');AUDIO.music(t);}",track)
    J("wMus();1")
    page.wait_for_timeout(1000)
    s=state(label+' later')
    assert s['open'] and s['hold'] and not s['playing'] and not s['want'],s
    assert s['rms']<0.0005,s

   track=J("wTrack()")
   J("Object.assign(FFF_HH.S(),{own:1,taught:1});1")
   wait_map('before',track)
   page.locator('#wMenu').tap(timeout=10000)
   page.locator('.cf-hh-bar').tap()
   page.wait_for_function("()=>FFF_KBC.isOpen()")
   silent('power on',track)
   assert page.evaluate("FFF_KBC.audioState().muted") is False

   # Power the handheld off with its physical switch.
   kb(53,19)
   page.wait_for_function("()=>!FFF_KBC.isOpen()",timeout=5000)
   wait_map('power off',track)

   # Older saves have no handheld-music state.
   J("SAVE.hh={own:1,beat:{sota:1}};1")
   print('legacy handheld save',J("JSON.stringify(FFF_HH.S())"),flush=True)
   # Powering off returns to the menu.
   page.wait_for_timeout(300)
   if not page.locator('.cf-hh-bar').is_visible():
      page.locator('#wMenu').tap(timeout=10000)
   page.locator('.cf-hh-bar').tap()
   page.wait_for_function("()=>FFF_KBC.isOpen()")
   silent('second open with legacy handheld save',track)
   # Leaving by another route uses the common close path.
   page.evaluate("""() => {window.__closeAudio=null;FFF_KBC.close();}""")
   page.wait_for_function("()=>!FFF_KBC.isOpen()")
   wait_map('leave',track)

   # Arcade entry stops the map track itself; leaving must still restore music.
   J("""(function(){AUDIO.music(null);window.__callbackAudio=null;
       FFF_KBC.open({mode:'arcade',startScreen:'stagesel',onClose:function(){
         window.__callbackAudio={hold:!!AUDIO.st.kbcHold,want:AUDIO.st.want||null};
         AUDIO.music('ck_surf');}});return 1})()""")
   page.wait_for_timeout(500)
   s=state('arcade open')
   assert s['open'] and s['hold'] and not s['playing'],s
   page.evaluate("FFF_KBC.close()")
   cb=page.evaluate("window.__callbackAudio")
   print('arcade callback',cb,flush=True)
   assert cb and not cb['hold'] and cb['want']==track,cb
   wait_map('arcade callback track', 'ck_surf')

   # Music disabled by the player stays disabled on return.
   J("AUDIO.setMusic(false);AUDIO.music(null);1")
   page.evaluate("FFF_KBC.open({mode:'handheld',startScreen:'boot'})")
   page.wait_for_timeout(300)
   s=state('muted open')
   assert s['hold'] and not s['playing'],s
   page.evaluate("FFF_KBC.close()")
   page.wait_for_timeout(600)
   s=state('muted close')
   assert not s['hold'] and not s['playing'] and s['musicOn'] is False,s
   assert not errors,errors
   print('PASS handheld map music',flush=True)
  finally:
   if b:b.close()
   httpd.shutdown()

if __name__=='__main__':
 main()
