#!/usr/bin/env python3
"""Real New Game -> tap a member of a 2-3 enemy outdoor gang from the front.
Run with /workspace/pwenv/bin/python. Uses the existing recording helpers."""
import base64, json, math, shutil, subprocess, sys, time
from pathlib import Path

sys.path.insert(0, "/workspace/winfix")
import record_punch_entries as R
from playwright.sync_api import sync_playwright

OUT = Path("/workspace/winfix/videos")
WORK = Path("/workspace/winfix/front_group")
WORK.mkdir(exist_ok=True)

def log(*a):
    print(*a, flush=True)

STATE = r"""() => {
 const wb=window.FFF_U1_WBRIDGE, W=wb.W, m=wb.map.getBoundingClientRect(), S=wb.W.S||1;
 const groups=[];
 const foes=(W.roam||[]).filter(q=>q&&q.s&&!q.off).map((q,i)=>{
   const gid=q.grpO||q;
   let g=groups.indexOf(gid); if(g<0){groups.push(gid);g=groups.length-1;}
   const mem=q.grpO&&q.grpO.mem ? q.grpO.mem.filter(o=>o&&o.s&&W.roam.indexOf(o)>=0) : [q];
   const r=q.s.el.getBoundingClientRect();
   const cx=m.left+q.s.x*S;
   const cy=m.top+(q.s.y-(wb.SPH*(q.s.k||1))/2)*S;
   return {i,g,id:q.id,pack:q.pack||null,flank:!!q.flank,gang:!!q.outGang,n:mem.length,
     x:Math.round(q.s.x),y:Math.round(q.s.y),fa:q.fa||0,st:q.st,sus:q.sus||0,
     side:(Math.abs(Math.atan2(Math.sin(Math.atan2(W.ryo.y-q.s.y,W.ryo.x-q.s.x)-(q.fa||0)),
                              Math.cos(Math.atan2(W.ryo.y-q.s.y,W.ryo.x-q.s.x)-(q.fa||0)))) ) > 1.2 ? 'back':'front',
     d:Math.round(Math.hypot(q.s.x-W.ryo.x,q.s.y-W.ryo.y)),
     cx,cy,onscreen:cx>25&&cx<innerWidth-25&&cy>115&&cy<innerHeight-85,
     shown:!!(q.s.el.isConnected&&q.s.el.style.display!=='none')};
 }).sort((a,b)=>a.d-b.d);
 return {ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y)],inside:!!W.inside,
   inGame:document.getElementById('game').classList.contains('on'),
   sw:!!document.getElementById('wswirl'),ambOn:!!W.ambOn,pending:!!W.ambT,
   dlg:!!W.dlg,cut:!!W.cut,busy:!!W.busy,runUp:!!W.runUp,
   win:!!(window.FFF_U1_WIN&&FFF_U1_WIN.state&&FFF_U1_WIN.state().active),
   foes,now:performance.now(),events:window.__evlog||[]};
}"""

def wait_browser():
    while subprocess.run(["pgrep","-f","chrome-headless-shell"],stdout=subprocess.DEVNULL).returncode==0:
        log("Waiting for existing headless browser...")
        time.sleep(3)

DIAG_JS = r"""() => {
  window.__diagAudio=[]; window.__diagFrames=[]; window.__battleDom=[];
  const push=(kind,n,extra)=>{window.__diagAudio.push(Object.assign({t:+performance.now().toFixed(1),kind,n:String(n)},extra||{}));};
  const A=window.AUDIO;
  if(A) for(const k of ['music','play']){
    if(typeof A[k]!=='function') continue;
    const orig=A[k];
    A[k]=function(...args){push('AUDIO.'+k,args[0],{gain:args[1]&&typeof args[1]==='object'?args[1].gain:undefined});return orig.apply(this,args);};
  }
  for(const C of [window.AudioBufferSourceNode,window.OscillatorNode]){
    if(!C)continue;
    const orig=C.prototype.start;
    C.prototype.start=function(...args){push('WebAudio',C===window.OscillatorNode?'oscillator':'buffer',{duration:this.buffer?+this.buffer.duration.toFixed(3):null});return orig.apply(this,args);};
  }
  const origEv=window.FFF_UI.ev;
  const desc=el=>{
    if(!el)return null;
    const cs=getComputedStyle(el),r=el.getBoundingClientRect();
    return {id:el.id,cls:String(el.getAttribute('class')||''),rect:[r.left,r.top,r.width,r.height].map(Math.round),
      display:cs.display,visibility:cs.visibility,opacity:cs.opacity,transform:cs.transform,translate:cs.translate,rotate:cs.rotate,filter:cs.filter};
  };
  window.FFF_UI.ev=function(e){
    const ret=origEv.apply(this,arguments),name=String(e||'');
    if(name==='world:amb2:impact')(window.__evlog=window.__evlog||[]).push({t:+performance.now().toFixed(1),e:name});
    if(name==='world:entry:v3:start'){
      const t0=performance.now();
      const sample=()=>{
        const st=window.FFF_UI.ST||{},f=st.figE;
        window.__diagFrames.push({t:+performance.now().toFixed(1),overlay:desc(document.getElementById('wswirl')),
          game:desc(document.getElementById('game')),enemy:desc(document.getElementById('eFig')),hero:desc(document.getElementById('pFig')),
          extras:Array.from(document.querySelectorAll('.standreg,.spreadfig')).map(desc),
          fig:f?{hit:f.hit,poseT:f.poseT,hurtLock:f.hurtLock,key:f.key}:null});
        if(performance.now()-t0<2600)setTimeout(sample,80);
      };
      sample();
    }
    if(name==='world:entry:v3:end'){
      const b=window.FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b;
      if(b&&b.grp)window.__diagBattle={grp:b.grp.map(g=>({ch:g.ch,hp:g.hp}))};
    }
    if(name==='world:entry:v3:stagger:foe'||name==='world:entry:v3:stagger:hero'){
      setTimeout(()=>{
        const els=Array.from(document.querySelectorAll('body *')).filter(el=>{
          const r=el.getBoundingClientRect(),cs=getComputedStyle(el);
          return r.width>8&&r.height>8&&r.width<320&&r.height<320&&r.top>70&&r.top<560&&cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>0&&
            (el.tagName==='CANVAS'||el.tagName==='IMG');
        });
        window.__battleDom.push(els.slice(0,100).map(desc));
      },80);
    }
    return ret;
  };
}"""


def locate_entry(video, approx):
    """Find the abrupt change from the overworld to the zoomed freeze in the captured video."""
    import numpy as np
    lo=max(0.0,approx-0.45)
    cmd=["ffmpeg","-v","error","-ss",f"{lo:.3f}","-i",str(video),"-t","0.95","-vf","fps=60,scale=78:168",
         "-pix_fmt","gray","-f","rawvideo","-"]
    raw=subprocess.check_output(cmd)
    frames=np.frombuffer(raw,np.uint8)
    if not len(frames): return approx
    frames=frames.reshape(-1,168,78).astype(np.float32)
    best=None
    for i in range(1,len(frames)):
        diff=float(np.abs(frames[i]-frames[i-1]).mean())
        t=lo+i/60
        score=diff/(1+abs(t-approx))
        if best is None or score>best[0]: best=(score,t,diff)
    log("Video entry alignment:",best,"approx",round(approx,3))
    if best and best[2]>12: return best[1]
    return approx

MODE=sys.argv[1] if len(sys.argv)>1 else "front"
assert MODE in ("front","back","enemyhit"), "usage: record_front_group_ambush.py [front|back|enemyhit]"
if MODE!="front":
    WORK=WORK/MODE
    WORK.mkdir(parents=True,exist_ok=True)

def main():
    tmp=WORK/"raw"
    shutil.rmtree(tmp,ignore_errors=True); tmp.mkdir(parents=True)
    httpd,url=R.start_server()
    try:
      with sync_playwright() as pw:
        wait_browser()
        browser=pw.chromium.launch(headless=True,ignore_default_args=["--mute-audio"],
            args=["--autoplay-policy=no-user-gesture-required","--use-fake-ui-for-media-stream"])
        ctx=browser.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,
            record_video_dir=str(tmp),record_video_size={"width":390,"height":844})
        ctx.add_init_script(R.AUDIO_INIT_JS)
        page=ctx.new_page()
        cdp=ctx.new_cdp_session(page)
        t_vid0=time.time()
        page.goto(url,wait_until="domcontentloaded",timeout=30000)
        page.evaluate("() => { localStorage.clear(); localStorage.setItem('fff_set', JSON.stringify({ sfx: true, music: true, fast: true, txt: 'instant', cam: 'on' })); }")
        page.reload(wait_until="domcontentloaded")
        R.play_new_game_to_outdoors_fast(cdp,page)
        page.evaluate(DIAG_JS)
        page.on("pageerror",lambda err:log("PAGE ERROR:",err))

        # P2 and P1 appear south/central after the nurse. P9 is east.
        # Try nearby groups before the longer westward route used previously.
        wps=[(2040,3600),(1440,3500),(2040,2700),(1440,2560),(1440,3000),
             (870,2700),(870,2130),(2040,2400),(1440,1750),(3130,3000)]
        fast=True
        R.set_speed(cdp,page,True)
        ok=page.evaluate("() => window.__startRecAudio()")
        t_aud0=time.time()
        perf_aud0=page.evaluate("() => window.__rec.t0")
        log("Audio started outdoors",ok.get("ok"),ok.get("state"))
        start=time.time()
        wp=0
        wp_time=time.time()
        last_log=0
        handled=0
        last_tap=0
        success=None
        recorded_start_at_1x=None
        speed_log=[]

        def go_normal():
            nonlocal fast,t_aud0,perf_aud0,recorded_start_at_1x
            if t_aud0 is None or fast:
                R.set_speed(cdp,page,False)
                fast=False
                # Restart audio only before a new encounter, allowing a fresh 1x segment.
                if t_aud0 is None:
                    ok=page.evaluate("() => window.__startRecAudio()")
                    t_aud0=time.time()
                    perf_aud0=page.evaluate("() => window.__rec.t0")
                    log("Dropped to 1x; audio started",ok.get("ok"),ok.get("state"))
                recorded_start_at_1x=page.evaluate("() => performance.now()")
                speed_log.append({"t":recorded_start_at_1x,"speed":1})
                log("Speed: 1x",round(recorded_start_at_1x,1))

        def go_fast():
            nonlocal fast
            if not fast:
                R.set_speed(cdp,page,True)
                fast=True
                speed_log.append({"t":page.evaluate("() => performance.now()"),"speed":4})
                log("Speed: 4x")

        def valid_1x(t):
            prev=None
            for change in speed_log:
                if change["t"]<=t: prev=change
                else: break
            return bool(prev and prev["speed"]==1 and t-prev["t"]>=2000)

        while time.time()-start<660:
            st=page.evaluate(STATE)
            ev=st["events"]
            # Inspect each completed strike against the events that follow it.
            strikes=[(i,e) for i,e in enumerate(ev) if e["e"].startswith("world:amb2:strike:")]
            candidates_ev=[]
            for i,e in enumerate(ev):
                n=e["e"]
                if MODE=="front" and n.startswith("world:amb2:strike:ryo:front:tap"): candidates_ev.append((i,e))
                elif MODE=="back" and n.startswith("world:amb2:strike:ryo:back:"): candidates_ev.append((i,e))
                elif MODE=="enemyhit" and n=="world:entry:enemyhit": candidates_ev.append((i,e))
            candidates_ev=[(i,e) for i,e in candidates_ev if valid_1x(e["t"])]
            waiting_for_target=False
            if candidates_ev:
                for i,e in candidates_ev:
                    seg=[]
                    for f in ev[i+1:]:
                        if f["e"].startswith("world:amb2:strike:"): break
                        seg.append(f)
                        if f["e"]=="world:entry:v3:end": break
                    names=[f["e"] for f in seg]
                    if any(n.startswith("world:amb2:ko:") for n in names): continue
                    fought=MODE=="enemyhit" or any(n.startswith("world:amb2:fight:") for n in names)
                    if any(n.startswith("world:amb2:ko") for n in names): continue
                    if "world:entry:v3:end" not in names and st["now"]-e["t"]<8000:
                        if "world:entry:v3:start" in names or st["ambOn"] or st["sw"] or st["inGame"]:
                            waiting_for_target=True
                    if fought and "world:entry:v3:end" in names:
                        success=(e,seg); break
                if success:
                    time.sleep(2.5)
                    break

            if time.time()-last_log>2:
                last_log=time.time()
                log(f"[{'4x' if fast else '1x'} {time.time()-start:.1f}s] ryo={st['ryo']} wp={wps[wp%len(wps)]} "
                    f"battle={st['inGame']} amb={st['ambOn']} dlg={st['dlg']} "
                    + "foes="+str([{k:(round(v,2) if isinstance(v,float) else v) for k,v in f.items()
                                   if k in ('g','id','pack','n','x','y','fa','st','side','d','onscreen')} for f in st['foes'][:8]])
                    + " last="+str(ev[-2:]))

            # The map overlay disappears at the swap, before the battle finishes settling.
            if waiting_for_target:
                time.sleep(.08); continue

            # Unwanted fights: finish with real card inputs and keep looking.
            if st["win"]:
                page.wait_for_function("() => !(window.FFF_U1_WIN && FFF_U1_WIN.state && FFF_U1_WIN.state().active)",timeout=25000)
                time.sleep(.8); continue
            if st["inGame"] and not st["sw"]:
                log("Unwanted battle; playing it through with real inputs.")
                go_fast()
                outcome=R.play_real_battle_to_win(page,max_sec=180,fast=True)
                log("Battle outcome:",outcome)
                if outcome=="TIMEOUT": raise RuntimeError("battle timeout")
                if outcome=="NEW_U1_WIN":
                    page.wait_for_function("() => !(window.FFF_U1_WIN && FFF_U1_WIN.state && FFF_U1_WIN.state().active)",timeout=25000)
                time.sleep(1)
                wp=(wp+1)%len(wps); wp_time=time.time()
                continue
            if st["sw"] or st["runUp"] or st["ambOn"]:
                time.sleep(.1); continue
            if st["dlg"] or st["cut"]:
                R.advance_dialogue_fast(page); time.sleep(.2); continue

            groups=[f for f in st["foes"] if f["gang"] and f["n"]>=2 and f["shown"] and f["st"]!="emerge"]
            nearby=[f for f in st["foes"] if f["shown"] and (f["onscreen"] or f["d"]<750)]
            if nearby and fast:
                go_normal()
                # Interrupt the previous travel input with a short arrow-key press.
                page.keyboard.press("ArrowDown",delay=15)
                time.sleep(2.3)
                continue
            if groups:
                target=groups[0]
                if MODE=="back":
                    calm=[f for f in groups if f["st"] not in ("alert","chase","force")]
                    if calm: target=calm[0]
                # Prefer a group member whose front faces us, if comparable distance.
                same=[f for f in groups if f["g"]==target["g"]]
                desired="back" if MODE=="back" else "front"
                fronts=[f for f in same if f["side"]==desired and f["onscreen"]]
                if fronts: target=fronts[0]

                if True:
                    if fast:
                        go_normal()
                        time.sleep(2.3)  # guarantee at least 2 seconds of 1x before striking
                        continue

                # Once tapped, let the game run Ryo toward the enemy.
                if st["pending"]:
                    time.sleep(.1); continue

                visible=[f for f in same if f["onscreen"]]
                if MODE=="enemyhit":
                    if target["d"]<180 or target["st"] in ("alert","chase","force"):
                        time.sleep(.3); continue
                    R.tap_world_point(page,target["x"]+math.cos(target["fa"])*100,target["y"]+math.sin(target["fa"])*100)
                    time.sleep(.3); continue
                if MODE=="back":
                    if target["side"]=="back" and target["onscreen"] and target["d"]<650:
                        if time.time()-last_tap>.7:
                            log("TAPPING GROUP BACK",target)
                            page.touchscreen.tap(target["cx"],target["cy"])
                            last_tap=time.time()
                        time.sleep(.15); continue
                    dest=target["fa"]+math.pi
                    cur=math.atan2(st["ryo"][1]-target["y"],st["ryo"][0]-target["x"])
                    delta=math.atan2(math.sin(dest-cur),math.cos(dest-cur))
                    ang=dest if target["d"]>220 else cur+max(-1.2,min(1.2,delta))
                    R.tap_world_point(page,target["x"]+math.cos(ang)*110,target["y"]+math.sin(ang)*110)
                    time.sleep(.28); continue
                if target["side"]=="front" and target["onscreen"] and target["d"]<650:
                    if time.time()-last_tap>.7:
                        log("TAPPING GROUP FRONT",target)
                        page.touchscreen.tap(target["cx"],target["cy"])
                        last_tap=time.time()
                        time.sleep(.15)
                    else: time.sleep(.1)
                    continue

                # Move toward the front side of the selected enemy.
                fx=target["x"]+math.cos(target["fa"])*110
                fy=target["y"]+math.sin(target["fa"])*110
                if target["d"]>360:
                    fx,fy=target["x"],target["y"]
                    # Stop short so we don't sprint through the enemy into a fight.
                    dx,dy=st["ryo"][0]-fx,st["ryo"][1]-fy
                    dd=math.hypot(dx,dy) or 1
                    fx+=dx/dd*180; fy+=dy/dd*180

                # If visible enemies are all from behind, circle to their front.
                if target["d"]<=150 and target["side"]!="front":
                    r=st["ryo"]
                    cur=math.atan2(r[1]-target["y"],r[0]-target["x"])
                    delta=math.atan2(math.sin(target["fa"]-cur),math.cos(target["fa"]-cur))
                    ang=cur+max(-1.2,min(1.2,delta))
                    fx=target["x"]+math.cos(ang)*120
                    fy=target["y"]+math.sin(ang)*120

                # Visible chasing enemies are valid; tap one that sees us.
                if target["d"]<330 and visible and time.time()-last_tap>1.0:
                    cand=[f for f in visible if f["side"]=="front"]
                    if cand:
                        f=cand[0]
                        log("TAPPING VISIBLE GROUP FRONT",f)
                        page.touchscreen.tap(f["cx"],f["cy"])
                        last_tap=time.time(); time.sleep(.15); continue

                R.tap_world_point(page,fx,fy)
                time.sleep(.32)
                continue

            if nearby:
                # Skirt lone enemies while looking for a group.
                f=nearby[0]
                ang=math.atan2(st["ryo"][1]-f["y"],st["ryo"][0]-f["x"])+1.25
                kx,ky=math.cos(ang),math.sin(ang)
                key=("ArrowRight" if kx>0 else "ArrowLeft") if abs(kx)>abs(ky) else ("ArrowDown" if ky>0 else "ArrowUp")
                page.keyboard.press(key,delay=180)
                continue
            if not st["foes"] and not fast:
                go_fast()

            wx,wy=wps[wp%len(wps)]
            if math.hypot(st["ryo"][0]-wx,st["ryo"][1]-wy)<110 or time.time()-wp_time>22:
                wp+=1; wp_time=time.time()
                wx,wy=wps[wp%len(wps)]
            dx,dy=wx-st["ryo"][0],wy-st["ryo"][1]
            dd=math.hypot(dx,dy) or 1
            step=min(dd,220)
            R.tap_world_point(page,st["ryo"][0]+dx/dd*step,st["ryo"][1]+dy/dd*step)
            time.sleep(.18)

        data=page.evaluate("""() => ({
          events:window.__evlog||[], sounds:window.__diagAudio||[], frames:window.__diagFrames||[], battleDom:window.__battleDom||[],
          trace:window.__entryTrace||[],
          battle:(window.FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b)?{grp:FFF_UI.ST.b.grp.map(g=>({ch:g.ch,hp:g.hp}))}:(window.__diagBattle||null)
        })""")
        data["timing"]={"speed_log":speed_log,"t_vid0":t_vid0,"t_aud0":t_aud0,"perf_aud0":perf_aud0,"success":bool(success)}
        (WORK/"recording.json").write_text(json.dumps(data,indent=1))
        aud=R.stop_audio_b64(page)
        if aud.get("b64"):
            (WORK/"audio.webm").write_bytes(base64.b64decode(aud["b64"]))
        vid=Path(page.video.path())
        ctx.close(); browser.close()
        shutil.copy2(vid,WORK/"video.webm")
        if not success:
            raise RuntimeError("No front group ambush battle recorded; see recording.json")
        strike,seg=success
        end=next(e for e in seg if e["e"]=="world:entry:v3:end")
        entry=next(e for e in seg if e["e"]=="world:entry:v3:start")
        if MODE=="front": hits=[e for e in seg if e["e"]=="world:amb2f:hit3"]
        elif MODE=="back": hits=[e for e in seg if e["e"].startswith("world:amb2f:hit2")]
        else: hits=[strike]
        hit=hits[-1] if hits else entry
        clip_start=hit["t"]-2000
        clip_end=end["t"]+2000
        aud_ss=max(0.0,(clip_start-perf_aud0)/1000)
        approx=(t_aud0-t_vid0)+(entry["t"]-perf_aud0)/1000
        video_entry=locate_entry(WORK/"video.webm",approx)
        vid_ss=video_entry-(entry["t"]-clip_start)/1000
        duration=(clip_end-clip_start)/1000
        assert aud_ss>=0
        # Keep the earlier failed clip for reference.
        label={"front":"front_ambush","back":"back_ambush","enemyhit":"enemyhit"}[MODE]
        final=OUT/f"entry_{label}_1x.mp4"
        backup=WORK/f"previous_{final.name}"
        if final.exists() and not backup.exists():
            shutil.copy2(final,backup)
        R.mux_av(WORK/"video.webm",aud,final,vid_ss,aud_ss,duration)
        data["timing"].update({"mode":MODE,"hit_to_entry_ms":entry["t"]-hit["t"],"video_entry":video_entry,"approx_video_entry":approx,"clip_start_perf":clip_start,"clip_end_perf":clip_end,"vid_ss":vid_ss,"aud_ss":aud_ss,"duration":duration})
        (WORK/"recording.json").write_text(json.dumps(data,indent=1))
        (OUT/f"entry_{label}_events.json").write_text(json.dumps(data["events"],indent=1))
        for e in [strike]+seg:
            log(f"{(e['t']-strike['t'])/1000:+.3f}s",e)
        log("Hit to entry ms:",round(entry["t"]-hit["t"],1))
        log("Battle:",data["battle"])
    finally:
        httpd.shutdown()

if __name__=="__main__":
    main()
