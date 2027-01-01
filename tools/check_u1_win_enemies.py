#!/usr/bin/env python3
"""Real-tap check for other Chapter 1 enemies during and after a win scene."""
import argparse, json, os, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent

SETUP = r"""(function(){
 SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;
 clearRoam();
 function add(dx,dy,id){
   var s=sprite(id+'_map',false),x=W.ryo.x+dx,y=W.ryo.y+dy;
   s.el.classList.add('foe','roam');s.x=x;s.y=y;
   var q={id:id,s:s,hx:x,hy:y,path:[[x+30,y+10],[x,y]],wait:0,st:'patrol',door:null,t:0,fa:0};
   W.roam.push(q);place(s,0);return q;
 }
 var near=add(85,90,'bully2'),far=add(0,1800,'bully3');
 [near,far].forEach(function(q,i){
   var mate=add(q.s.x-W.ryo.x+42,q.s.y-W.ryo.y+5,'bully4');
   var G={id:'testpair'+i,x:q.s.x,y:q.s.y,cap:2,mem:[q,mate]};
   [q,mate].forEach(function(m){m.grp=G.id;m.grpO=G;});
 });
 window.__near=near;window.__far=far;W.roamT=999;
 WORLD_API.setSmogStage(5);
 var log=window.__enemyLog={samples:[],calls:{fight:0,encounter:0,engage:0,ambStrike:0}};
 var pairs=[];
 // Count triggers while preserving the functions' behavior.
 function count(name,fn){return function(){if(FFF_U1_WIN.state().active)log.calls[name]++;return fn.apply(this,arguments);};}
 fight=count('fight',fight);encounter=count('encounter',encounter);engage=count('engage',engage);ambStrike=count('ambStrike',ambStrike);
 function visual(q){
   var e=q.s.el,c=getComputedStyle(e),r=e.getBoundingClientRect();
   return {x:q.s.x,y:q.s.y,t:q.t,st:q.st,sus:q.sus||0,opacity:+(+c.opacity).toFixed(3),visibility:c.visibility,display:c.display,
     connected:e.isConnected,inRoam:W.roam.indexOf(q)>=0,rect:[r.x,r.y,r.width,r.height].map(Math.round)};
 }
 window.__enemySample=function(){
   return {time:performance.now(),active:FFF_U1_WIN.state().active,hold:!!W.u1WinHold,busy:!!W.busy,
    battle:!!(root.FFF_UI&&FFF_UI.ST&&FFF_UI.ST.inGame&&FFF_UI.ST.b),amb:!!(W.ambOn||W.ambT),
    near:visual(near),far:visual(far),
    corpses:Array.from(document.querySelectorAll('#world .wlie')).map(function(e){return +getComputedStyle(e).opacity;}),
    all:(W.roam||[]).map(function(q){var c=getComputedStyle(q.s.el);return {opacity:+c.opacity,visibility:c.visibility};})};
 };
 var begin=FFF_U1_WIN.begin;
 FFF_U1_WIN.begin=function(){var r=begin.apply(this,arguments);log.samples.push(window.__enemySample());return r;};
 function tick(){var a=window.__enemySample();if(a.active||log.samples.length)log.samples.push(a);requestAnimationFrame(tick);}
 requestAnimationFrame(tick);
 return [visual(near),visual(far)];
})()"""

def main():
 ap=argparse.ArgumentParser(description=__doc__)
 ap.add_argument('--observe',action='store_true',help='Report behavior without asserting')
 ap.add_argument('--record',metavar='MP4')
 args=ap.parse_args()
 src=(HERE/'check_u1_win_gap.py').read_text()
 marker="    page.locator('#hand .card.t-atk').first.tap(timeout=8000)"
 assert marker in src
 src=src[:src.index(marker)]+"    return 1\n"+src[src.index("MIN_GAP = 360.0"):]

 src=src.replace("    hero = 'ryo'","    hero = 'ryo'")
 g={'__file__':str(HERE/'check_u1_win_gap.py'),'__name__':'win_gap_helpers'}
 exec(compile(src,str(HERE/'check_u1_win_gap.py'),'exec'),g)
 httpd,port=g['start_server']()
 out=Path(os.environ.get('WIN_ENEMY_OUT',os.path.join(tempfile.gettempdir(),'fff-win-enemies')))
 out.mkdir(parents=True,exist_ok=True)
 executable=os.environ.get('CHROME_PATH') or ('/opt/google/chrome-159/chrome' if os.path.exists('/opt/google/chrome-159/chrome') else None)
 try:
  with sync_playwright() as p:
   b=p.chromium.launch(headless=True,executable_path=executable,args=['--autoplay-policy=no-user-gesture-required','--disable-gpu-sandbox','--no-sandbox'])
   opts=dict(record_video_dir=str(out),record_video_size={'width':390,'height':844}) if args.record else {}
   ctx=b.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,**opts)
   page=ctx.new_page()
   video_start=time.time()
   errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   html=(ROOT/'index.html').read_text()
   needle='var W = { guards: [], paused: false'
   assert needle in html
   html=html.replace(needle,'root.__ev=function(s){return eval(s)};'+needle,1)
   page.route('**/index.html**',lambda route:route.fulfill(body=html,content_type='text/html'))
   def J(code):return page.evaluate('(s)=>window.__ev(s)',code)
   g['capture'](page,port,'silent','left',False)
   print('Setup enemies:',json.dumps(J(SETUP)),flush=True)
   start=time.time()
   page.locator('#hand .card.t-atk').first.tap(timeout=8000)
   time.sleep(.45)
   page.locator('#preview.live').tap(timeout=8000)
   scene_taps=time.time()
   page.wait_for_function('()=>FFF_U1_WIN.state().active',timeout=25000)
   scene_start=time.time()
   time.sleep(1.1)
   page.screenshot(path=str(out/'during.png'))
   if not args.observe and page.evaluate('()=>FFF_U1_WIN.state().active'):
    xy=J("""(function(){var r=__near.s.el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2];})()""")
    page.touchscreen.tap(max(5,min(385,xy[0])),max(100,min(830,xy[1])))
    natural=page.evaluate('()=>Object.assign({},window.__enemyLog.calls)')
    probe=J("""(function(){
      var n=W.roam.length;
      ambCheck();ambFrame(.1);
      alertOn(__near,W.roam,'near',okSee);
      susStep(__near,1,2);
      ambStrike(__near,'tap','front');engage(__near);
      encounter({id:'amb',n:'bushes',amb:1,x:W.ryo.x,y:W.ryo.y},1);
      return {sameEnemies:W.roam.length===n,spawn:!spawnRoamer(),active:FFF_U1_WIN.state().active,foes:(W.foes||[]).length};
    })()""")
    print('Direct probes:',json.dumps({'natural':natural,'probe':probe}),flush=True)
    assert not any(natural.values()),natural
    assert probe['sameEnemies'] and probe['active'] and probe['spawn'] and probe['foes']==0,probe
    J("for(var __k in __enemyLog.calls)__enemyLog.calls[__k]=0;1")
   end=time.time()+30
   while time.time()<end and page.evaluate('()=>FFF_U1_WIN.state().active'):
    time.sleep(.1)
   assert not page.evaluate('()=>FFF_U1_WIN.state().active'),'win scene did not finish'
   time.sleep(1.2)
   page.screenshot(path=str(out/'after.png'))
   J("""(function(){var q=__near;if(W.roam.indexOf(q)>=0){q.s.x=W.ryo.x+100;q.s.y=W.ryo.y+10;q.hx=q.s.x;q.hy=q.s.y;place(q.s,0);}return 1;})()""")
   time.sleep(1.8)
   final=page.evaluate('()=>window.__enemySample()')
   log=page.evaluate('()=>window.__enemyLog')
   (out/'log.json').write_text(json.dumps(log))
   during=[s for s in log['samples'] if s['active']]
   assert during,'no win scene samples'
   first,last=during[0],during[-1]
   after=[s for s in log['samples'] if not s['active'] and s['time']>last['time']]
   hidden=[s for s in during if s['time']-first['time']>=1000]
   distance=((first['near']['x']-last['near']['x'])**2+(first['near']['y']-last['near']['y'])**2)**.5
   print(json.dumps({'durationMs':round(last['time']-first['time']),'first':first['near'],'last':last['near'],
    'nearMovement':round(distance,2),'states':sorted(set(s['near']['st'] for s in during)),
    'calls':log['calls'],'battleDuring':any(s['battle'] for s in during),'ambushDuring':any(s['amb'] for s in during),
    'after':{k:final[k] for k in ['active','hold','busy','battle','amb','near']},'errors':errors[:5]},indent=2),flush=True)
   if args.record:
    video=page.video
    ctx.close()
    target=Path(args.record).resolve();target.parent.mkdir(parents=True,exist_ok=True)
    offset=max(0,scene_taps-video_start-.15)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss',str(offset),'-i',str(video.path()),'-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-an','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',str(target)],check=True)
    print('Recorded',target,flush=True)
   if not args.observe:
    assert all(s['hold'] for s in during),'input unlocked during win scene'
    assert hidden,'no samples after fade-out'
    for name in ['near','far']:
     for s in during:
      a,z=first[name],s[name]
      assert all(a[k]==z[k] for k in ['x','y','t','st','sus']),f'{name} changed during win: {a} -> {z}'
     assert all(s[name]['opacity']<.01 for s in hidden),f'{name} visible during win'
    assert first['far']['opacity']<.01,'off-screen enemy appeared at map cut'
    assert any(.01<s['near']['opacity']<.99 for s in during if s['time']-first['time']<1000),'visible enemy did not fade out gradually'
    assert all(q['opacity']<.01 or q['visibility']=='hidden' for s in hidden for q in s['all']),'another roamer visible during win'
    assert any(c>.01 for s in during for c in s['corpses']),'defeated enemy was not shown'
    assert not any(log['calls'].values()),log['calls']
    assert not any(s['battle'] or s['amb'] for s in during),'battle or ambush started during win'
    assert after and not after[0]['hold'],'win did not release input'
    assert any(.01<s['near']['opacity']<.99 for s in after if s['time']-after[0]['time']<400),'no gradual fade back in'
    done=[s for s in after if s['time']-after[0]['time']>=500]
    assert done and done[0]['near']['opacity']>.99,'enemy did not fade back in'
    assert any(s['near']['t']>last['near']['t'] for s in after),'enemy AI did not resume after unlock'
    assert any(s['near']['st'] in ('alert','chase','force') or s['near']['sus']>0 or s['battle'] for s in after) or final['battle'],'enemy did not become aggressive again'
   assert not errors,errors[:5]
   b.close()
   print('OBSERVED' if args.observe else 'PASS win enemies',flush=True)
 finally:
  httpd.shutdown()

if __name__=='__main__':
 main()
