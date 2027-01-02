#!/usr/bin/env python3
"""Targeted real-tap checks for the Update 1 win scene."""
import argparse, concurrent.futures, importlib.util, json, math, os, subprocess, sys, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE=Path(__file__).resolve().parent
ROOT=HERE.parent
OUT=Path(os.environ.get('WIN_SCENE_OUT',os.path.join(tempfile.gettempdir(),'fff-win-scene')))
OUT.mkdir(parents=True,exist_ok=True)

# name: branch, hero, grade, enemy side
CASES={
 'silent-left-ryo':('silent','ryo','S','left'),
 'silent-right-aoi':('silent','aoi','S','right'),
 'voiced-left-S':('voiced','ryo','S','left'),
 'voiced-right-S':('voiced','aoi','S','right'),
 'voiced-left-A':('voiced','ryo','A','left'),
 'voiced-right-A':('voiced','aoi','A','right'),
 'voiced-right-B':('voiced','aoi','B','right'),
 'voiced-left-C':('voiced','ryo','C','left'),
 'silent-right-ryo':('silent','ryo','A','right'),
 'silent-left-aoi':('silent','aoi','B','left'),
 'voiced-right-C':('voiced','aoi','C','right'),
 'voiced-left-B':('voiced','ryo','B','left'),
}
KEYS={'ryo':[2,3,1,1,2],'aoi':[2,3,2,4,2]}

INIT=r"""(() => {
 window.__audioOutputs=[];
 const oc=AudioNode.prototype.connect, od=AudioNode.prototype.disconnect;
 AudioNode.prototype.connect=function(d,...a){
   const r=oc.call(this,d,...a);
   if(d && d===this.context.destination && !this.__testTap){
     if(!window.__audioOutputs.includes(this))window.__audioOutputs.push(this);
     if(window.__tapAudio)window.__tapAudio(this);
   }
   if(window.__testAudioConnection)window.__testAudioConnection(this,d,a);
   return r;
 };
 AudioNode.prototype.disconnect=function(...a){
   if(a.length===0||a[0]===this.context.destination){
     window.__audioOutputs=window.__audioOutputs.filter(n=>n!==this);
   }
   return od.apply(this,a);
 };
})();"""

def run(name):
 branch,hero,grade,side=CASES[name]
 path=HERE/'check_u1_win_gap.py'
 src=path.read_text()
 src=src.replace("    hero = 'ryo'\n    grade = 'A'",f"    hero = {hero!r}\n    grade = {grade!r}")
 src=src.replace("window.FFF_U1_WIN_PAIR = (hero === 'aoi') ? 14 : 1;",
                 "window.FFF_U1_WIN_PAIR = hero === 'aoi' ? (['S','A'].includes(grade) ? 14 : 19) : (['S','A'].includes(grade) ? 1 : 7);")
 marker="    page.locator('#hand .card.t-atk').first.tap(timeout=8000)"
 assert marker in src
 src=src[:src.index(marker)]+"    return inspect(page)\n"+src[src.index("MIN_GAP = 360.0"):]
 failures={}
 def fail(k,msg):
   failures.setdefault(k,[]).append(msg)

 def inspect(page):
   page.evaluate((HERE/'check_u1_win_scene.js').read_text())
   page.evaluate("() => {for(const n of window.__audioOutputs||[])if(window.__tapAudio)window.__tapAudio(n);}")
   page.evaluate("() => window.__test.installMeter ? window.__test.installMeter() : null")
   page.locator('#hand .card.t-atk').first.tap(timeout=8000)
   time.sleep(.45)
   page.locator('#preview.live').tap(timeout=8000)
   page.wait_for_function("() => FFF_U1_WIN.state().active",timeout=25000)

   taps=[]
   def tap(label,locked=True):
     xy=page.evaluate("""() => {var wb=FFF_U1_WBRIDGE,W=wb.W,m=wb.map.getBoundingClientRect();
       return [m.left+1410*W.S,m.top+3970*W.S];}""")
     get="""() => {var W=FFF_U1_WBRIDGE.W;return {pos:[W.ryo.x,W.ryo.y],busy:!!W.busy,hold:!!W.u1WinHold,active:FFF_U1_WIN.state().active,path:(W.path||[]).length};}"""
     before=page.evaluate(get)
     if locked and not before['active']:
       return
     page.touchscreen.tap(*xy)
     time.sleep(.18)
     after=page.evaluate(get)
     rec={'label':label,'before':before,'after':after}
     taps.append(rec)
     if locked:
       if before['pos']!=after['pos'] or (after['active'] and (not after['busy'] or not after['hold'] or after['path'])):
         fail('input',f'{label}: {rec}')
     else:
       if after['pos']==before['pos']:
         fail('input',f'{label}: hero did not move immediately: {rec}')

   time.sleep(.55)
   tap('initial map scene')
   if branch=='voiced':
     page.wait_for_function("() => ['RYO','AOI'].includes(document.querySelector('#wcomment.u1winbub .name')?.textContent)",timeout=20000)
     time.sleep(.3)
     page.screenshot(path=str(OUT/f'{name}_bubble.png'))
     tap('hero bubble')

   page.wait_for_function("() => !!window.__test.impact",timeout=20000)
   page.screenshot(path=str(OUT/f'{name}_impact.png'))
   time.sleep(.8)
   page.screenshot(path=str(OUT/f'{name}_hold.png'))
   if page.evaluate("FFF_U1_WIN.state().active && !window.__test.drift"):
     tap('final pose hold')
   page.wait_for_function("() => !!window.__test.drift",timeout=15000)
   time.sleep(.25)
   tap('camera drift')
   page.wait_for_function("() => !FFF_U1_WIN.state().active",timeout=20000)
   tap('immediately after release',False)

   # Allow a neutral Ryo to show his normal idle animation after release.
   time.sleep(.2)
   page.evaluate("() => {if(window.__test.meter)window.__test.meter.port.postMessage('stop');}")
   try:
    page.wait_for_function("() => !!window.__test.audio.meter",timeout=3000)
   except Exception:
    fail('audio','audio-thread meter did not report')
   data=page.evaluate("() => {const t=window.__test;return {frames:t.frames,events:t.events,timeline:t.timeline,fails:t.fails,failCounts:t.failCounts||{},music:t.music,sounds:t.sounds,audio:t.audio,impact:t.impact,stamp:t.stamp,drift:t.drift,start:t.start,end:t.end,save:t.save,letters:t.letters,hudElements:t.hudElements,decor:t.decor,ryoChildren:t.ryoChildren,portrait:t.portrait,hud:t.hud,gradeOption:t.gradeOption,letterError:t.letterError};}")
   return data,taps

 ns={'__name__':'win_scene_harness','__file__':str(path),'inspect':inspect}
 exec(compile(src,str(path),'exec'),ns)
 httpd,port=ns['start_server']()
 result={'case':name,'branch':branch,'hero':hero,'grade':grade,'side':side}
 try:
  with sync_playwright() as p:
   exe=os.environ.get('CHROME_PATH')
   if not exe and os.path.exists('/opt/google/chrome-159/chrome'):exe='/opt/google/chrome-159/chrome'
   kw={'headless':True,'args':['--autoplay-policy=no-user-gesture-required','--no-sandbox']}
   if exe:kw['executable_path']=exe
   b=p.chromium.launch(**kw)
   ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,device_scale_factor=1)
   ctx.add_init_script(INIT)
   page=ctx.new_page()
   page.on('pageerror',lambda e:fail('page errors',str(e)))
   data,taps=ns['capture'](page,port,branch,side)
   b.close()
  (OUT/f'{name}_raw.json').write_text(json.dumps(data))
  for k,v in data['fails'].items():
   fail(k,{'count':data['failCounts'].get(k),'samples':v[:3]})
  fs=data['frames'];imp=data['impact'];stamp=data.get('stamp');drift=data.get('drift')
  if not fs or not imp or not stamp or not drift:
   raise AssertionError('missing win, impact, or drift data')
  row=0 if branch=='silent' else {'S':1,'A':2,'B':3,'C':4}[grade]
  actors=[hero] if branch=='silent' else ['ryo','aoi']
  sync={}
  for who in actors:
   key=KEYS[who][row]
   sequence=[]
   for f in fs:
    h=f[who]
    if h and h['win']:
      pose=[h['row'],h['col']]
      if not sequence or sequence[-1]['pose']!=pose:
       sequence.append({'frame':f['frame'],'t':f['t'],'pose':pose})
   entry={'keyFrame':key,'sequence':sequence,'offset':None}
   candidates=[f for f in data['timeline'] if f[2].get(who)==[row,key]]
   if candidates:
     first=candidates[0]
     entry['offset']=first[0]-stamp['frame']
   else:
     fail('sync',f'{who} key frame not observed')
   if entry['offset'] not in (0,):
     fail('sync',f'{who} offset {entry["offset"]}')
   if imp['poses'].get(who)!=[row,key]:
     fail('sync',f'{who} impact pose {imp["poses"].get(who)}, expected {[row,key]}')
   cols=[q['pose'][1] for q in sequence]
   if cols!=[1,2,3,4] or any(q['pose'][0]!=row for q in sequence):
     fail('sync',f'{who} pose sequence {sequence}')
   intervals=[sequence[i+1]['t']-sequence[i]['t'] for i in range(len(sequence)-1)]
   entry['intervalsMs']=intervals
   for i,dt in enumerate(intervals):
     expected=130+(75 if cols and i<len(cols) and cols[i]==key else 0)
     if abs(dt-expected)>65:fail('timing',f'{who} frame {i+1} lasted {dt} ms; expected about {expected}')
   final=[q for q in sequence if q['pose']==[row,4]]
   if final:
     entry['finalHoldMs']=round(data['end']['t']-final[0]['t'])
     entry['finalHoldBeforeDriftMs']=round(drift['t']-final[0]['t'])
   if drift['poses'].get(who)!=[row,4]:fail('timing',f'{who} not holding final pose at drift')
   held=[f for f in fs if final and f['t']>=final[0]['t']]
   if any(not f[who] or not f[who]['win'] or f[who]['col']!=4 for f in held):
     fail('timing',f'{who} lost final pose before release')
   sync[who]=entry

  camera_before_drift=[f for f in fs if f['t']<drift['t']-20 and f.get('rel') is not None]
  if camera_before_drift:
   base=camera_before_drift[0]['cam']
   if any(any(abs(f['cam'][j]-base[j])>.01 for j in range(3)) for f in camera_before_drift):
     fail('timing','camera drift began before count-ups finished')

  # Measure directly from the timestamps of the grade timeline callbacks.
  impact_tl=[v for v in data['timeline'] if v[1]>=0]
  hitstop=None
  if impact_tl:
   first=impact_tl[0]
   samples=[(v[3]-first[3])-(v[1]-first[1]) for v in impact_tl[1:] if 200<=v[3]-first[3]<=400]
   if samples:
     samples.sort()
     hitstop=round(samples[len(samples)//2],1)
  if hitstop is None or not 55<=hitstop<=95:
   fail('hit-stop',f'measured hit-stop {hitstop} ms')

  post=[f for f in fs if imp['t']-2<=f['t']<=imp['t']+900]
  shakes=[]
  for f in post:
   tr=f['fx'][1]
   try:vals=[float(x.replace('px','')) for x in tr.split()] if tr else [0,0]
   except ValueError:vals=[0,0]
   shakes.append(max(abs(x) for x in vals))
  push=max([f['fx'][0] for f in post] or [1])
  shake=max(shakes or [0])
  if not .5<=shake<=8:fail('camera effects',f'shake {shake}')
  if not 1.01<=push<=1.1:fail('camera effects',f'push-in {push}')
  restored=[f for f in fs if f['t']>imp['t']+800]
  if not restored or any(abs(f['fx'][0]-1)>.001 for f in restored):
   fail('camera effects','camera did not ease back out')

  audio=data['audio']
  meter=audio.get('meter') or {}
  peak=meter.get('peak',0)
  db=20*math.log10(peak) if peak>0 else -999
  if db> -1+.01 or db< -2:
   fail('audio',f'mixed stamp peak {db:.2f} dBFS: {audio}')

  rewards=[f['res'] for f in fs if f.get('res')]
  if not rewards:fail('rewards','no reward counters')
  else:
   for i,label in enumerate(['yen','spirit']):
    vals=[r['rows'][i]['value'] for r in rewards if r['rows'][i]['opacity']>.01]
    expected=data['end']['save'][i]-[18,6][i]
    final=rewards[-1]['rows'][i]['value']
    if final!=expected:fail('rewards',f'{label} final {final}, save increased by {expected}')
    if vals!=sorted(vals):fail('rewards',f'{label} count decreased: {vals}')
    if expected>0 and not vals:fail('rewards',f'{label} counter never became visible')
  if drift.get('rewards') and rewards:
   if drift['rewards']!=[r['text'] for r in rewards[-1]['rows']]:
     fail('rewards',f'drift began before counters finished: {drift["rewards"]}')

  bubbles=[]
  for f in fs:
   if f.get('bubble'):
    n=f['bubble']['name']
    if not bubbles or bubbles[-1]!=n:bubbles.append(n)
  if branch=='silent' and bubbles:fail('bubbles',f'silent win bubbles: {bubbles}')
  if branch=='voiced':
   if len(bubbles)!=2 or bubbles[0] in ('RYO','AOI') or bubbles[1]!=hero.upper():
     fail('bubbles',f'voiced bubbles {bubbles}')
  if any('victory' in m.lower() for m in data['music']+data['sounds']):
   fail('music',{'music':data['music'],'sounds':data['sounds']})

  enemy=[f for f in fs if f.get('enemy')]
  if not enemy:fail('sprites','no defeated enemy')
  else:
   aoi_map=0
  # Gap is world-space and checked by the dedicated gap test as well.
  if grade=='S':
   op=imp.get('enemyOpacity')
   if op is None or not .28<=op<=.42:fail('enemy fade',f'S impact enemy opacity {op}')
  if data.get('letterError'):fail('letters',data['letterError'])
  if not data['letters'].get('count'):fail('letters','no grade letter draws observed')
  if data['letters'].get('clipped'):fail('letters',data['letters'])
  for who in actors:
   if sync[who].get('finalHoldBeforeDriftMs',0)<900:
     fail('timing',f'{who} final pose was not held before camera drift')

  result.update({
   'sync':sync,'hitStopMs':hitstop,'shakePx':round(shake,2),'pushIn':round(push,4),
   'audioPeakDb':round(db,3),'audio':audio,'enemyOpacityAtImpact':imp.get('enemyOpacity'),
   'rewards':{'displayed':drift.get('rewards'),'saveBefore':[18,6],'saveAfter':data['end']['save']},
   'bubbles':bubbles,'music':data['music'],'letters':data['letters'],'taps':taps,'frames':len(fs)
  })
 except Exception as e:
   fail('runtime',repr(e))
 finally:
   httpd.shutdown()
 result['failures']=failures
 result['pass']=not failures
 (OUT/f'{name}.json').write_text(json.dumps(result,indent=2))
 print(json.dumps({k:v for k,v in result.items() if k not in ('sync','taps','audio')}),flush=True)
 print('SYNC',json.dumps({w:{k:v for k,v in x.items() if k!='sequence'} for w,x in result.get('sync',{}).items()}),flush=True)
 return 0 if result['pass'] else 1

def main():
 ap=argparse.ArgumentParser(description=__doc__)
 ap.add_argument('--case',action='append',choices=list(CASES))
 ap.add_argument('--all',action='store_true',help='run additional Aoi/Ryo combinations')
 ap.add_argument('--jobs',type=int,default=2)
 ap.add_argument('--worker',action='store_true',help=argparse.SUPPRESS)
 a=ap.parse_args()
 names=a.case or (list(CASES) if a.all else list(CASES)[:8])
 if a.worker:return run(names[0])
 def job(n):
   p=subprocess.run([sys.executable,__file__,'--worker','--case',n],text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
   (OUT/f'{n}.log').write_text(p.stdout)
   print(f'{n}: {"PASS" if p.returncode==0 else "FAIL"}',flush=True)
   if p.returncode:
     for line in p.stdout.splitlines()[-2:]:print(line[:3000],flush=True)
   return p.returncode
 with concurrent.futures.ThreadPoolExecutor(max_workers=max(1,a.jobs)) as ex:
   codes=list(ex.map(job,names))
 return 1 if any(codes) else 0

if __name__=='__main__':
 sys.exit(main())
