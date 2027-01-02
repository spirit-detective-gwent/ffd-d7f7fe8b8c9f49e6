#!/usr/bin/env python3
"""Record back ambush, front group ambush and enemy-first entry in one real New Game.
Uses the three opening-area rescue groups, each with two enemies.
Run: /workspace/pwenv/bin/python tools/record_three_battle_entries.py
All movement and attacks use keyboard or touch input. Game state is read only."""
import base64, heapq, json, math, shutil, subprocess, sys, time, traceback
from pathlib import Path

sys.path.insert(0, "/workspace/winfix")
sys.path.insert(0, str(Path(__file__).resolve().parent))
_args = sys.argv[:]
sys.argv = [sys.argv[0], "front"]
import record_front_group_ambush as F
sys.argv = _args
R = F.R
from playwright.sync_api import sync_playwright

OUT = Path("/workspace/winfix/videos")
WORK = Path("/workspace/winfix/front_group/three")
WORK.mkdir(parents=True, exist_ok=True)
GROUPS = {1: (2140, 2480), 2: (1520, 2490), 3: (910, 2240)}
# Back first while Ryo is healthy; all three groups face north.
def _parse_plan():
    if len(sys.argv) > 1 and sys.argv[1].strip():
        out = []
        for tok in sys.argv[1].split(","):
            m, g = tok.strip().split(":")
            out.append((m.strip(), int(g.strip())))
        return out
    return [("back", 1), ("front", 3)]
PLAN = _parse_plan()
LABEL = {"back": "back_ambush", "front": "front_ambush", "enemyhit": "enemyhit"}

def log(*a):
    print(*a, flush=True)

ALL_EVENTS = r"""() => {
 window.__allEv=[];
 const o=FFF_UI.ev;
 FFF_UI.ev=function(e){
   const name=String(e||'');
   if(!name.startsWith('world:step')&&!name.startsWith('world:c1e:group:spawn')&&!name.startsWith('world:open:clear'))
     window.__allEv.push({t:+performance.now().toFixed(1),e:name});
   if(name==='world:entry:v3:end'){
     const b=window.FFF_UI.ST&&FFF_UI.ST.b;
     if(b&&b.grp)window.__battleGroups=window.__battleGroups||[];
     if(b&&b.grp)window.__battleGroups.push({t:performance.now(),grp:b.grp.map(g=>({ch:g.ch,hp:g.hp}))});
   }
   return o.apply(this,arguments);
 };
 // Observe newly added visual elements during ambushes without changing them.
 window.__fxAdded=[];
 new MutationObserver(ms=>{
   const W=FFF_U1_WBRIDGE.W;
   if(!W||!(W.ambOn||W.ambT||document.getElementById('wswirl')))return;
   for(const m of ms)for(const n of m.addedNodes){
     if(n.nodeType!==1)continue;
     const r=n.getBoundingClientRect(),cs=getComputedStyle(n);
     if(window.__fxAdded.length<300)window.__fxAdded.push({t:+performance.now().toFixed(1),tag:n.tagName,id:n.id,
       cls:String(n.getAttribute('class')||''),rect:[r.left,r.top,r.width,r.height].map(Math.round),
       background:cs.backgroundImage.slice(0,180),opacity:cs.opacity});
   }
 }).observe(document.body,{childList:true,subtree:true});
}"""

def main():
    tmp = WORK / "raw"
    shutil.rmtree(tmp, ignore_errors=True)
    tmp.mkdir(parents=True)
    F.wait_browser()
    httpd, url = R.start_server()
    captures = {}
    try:
      with sync_playwright() as pw:
        browser = pw.chromium.launch(headless=True, ignore_default_args=["--mute-audio"],
            args=["--autoplay-policy=no-user-gesture-required", "--use-fake-ui-for-media-stream"])
        ctx = browser.new_context(viewport={"width":390,"height":844}, has_touch=True, is_mobile=True,
            record_video_dir=str(tmp), record_video_size={"width":390,"height":844})
        ctx.add_init_script(R.AUDIO_INIT_JS)
        page = ctx.new_page()
        cdp = ctx.new_cdp_session(page)
        t_vid0 = time.time()
        page.on("pageerror", lambda err: log("PAGE ERROR:", err))
        try:
          page.goto(url, wait_until="domcontentloaded", timeout=30000)
          page.evaluate("() => { localStorage.clear(); localStorage.setItem('fff_set', JSON.stringify({ sfx: true, music: true, fast: true, txt: 'instant', cam: 'on' })); }")
          page.reload(wait_until="domcontentloaded")
          R.play_new_game_to_outdoors_fast(cdp, page)
          page.evaluate(F.DIAG_JS)
          page.evaluate(ALL_EVENTS)
          R.set_speed(cdp, page, False)
          ok = page.evaluate("() => window.__startRecAudio()")
          t_aud0 = time.time()
          perf_aud0 = page.evaluate("() => window.__rec.t0")
          log("Audio started", ok)
          speed = [{"t":perf_aud0,"speed":1}]

          def set_speed(fast):
              R.set_speed(cdp, page, fast)
              speed.append({"t":page.evaluate("() => performance.now()"),"speed":4 if fast else 1})

          def state():
              return page.evaluate(F.STATE)

          def events(since):
              return page.evaluate("s => window.__allEv.filter(e=>e.t>=s)", since)

          def targets(gid):
              return page.evaluate("""id => [...document.querySelectorAll('.ch1-drag-sp[data-drag-role=bully]')]
                .filter(e=>e.dataset.dragId===String(id)).map(e=>{
                  const r=e.getBoundingClientRect(),wb=FFF_U1_WBRIDGE,W=wb.W,m=wb.map.getBoundingClientRect(),S=W.S||1;
                  return {cx:r.left+r.width/2,cy:r.top+r.height/2,x:(r.left+r.width/2-m.left)/S,
                    y:(r.bottom-m.top)/S,w:r.width,visible:r.width>0&&getComputedStyle(e).visibility!=='hidden'};
                })""", gid)

          def plan(x, y, avoid=True, step=30):
              st = state()
              sx, sy = st["ryo"]
              info = page.evaluate("""([sx,sy,x,y,step,avoid]) => {
                const wb=FFF_U1_WBRIDGE,W=wb.W;
                const minx=Math.max(0,Math.floor((Math.min(sx,x)-600)/step)*step);
                const miny=Math.max(0,Math.floor((Math.min(sy,y)-600)/step)*step);
                const nx=Math.ceil((Math.max(sx,x)+600-minx)/step)+1;
                const ny=Math.ceil((Math.max(sy,y)+600-miny)/step)+1;
                const patrol=(W.roam||[]).filter(q=>q&&q.s).map(q=>[q.s.x,q.s.y]);
                const done=(wb.SAVE.ch1DragEv||{});
                const groups=[[1,2140,2480],[2,1520,2490],[3,910,2240]].filter(g=>!done[g[0]]);
                let cells='';
                for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
                  const a=minx+i*step,b=miny+j*step;
                  let free=wb.floorFree(a,b);
                  // Main School Building south door: walking into it enters the hall.
                  if(a>=1280&&a<=1600&&b>=2360&&b<=2490)free=false;
                  if(free&&avoid){
                    if(groups.some(g=>Math.hypot(a-g[1],b-g[2])<125))free=false;
                    if(patrol.some(p=>Math.hypot(a-p[0],b-p[1])<170))free=false;
                  }
                  cells+=free?'1':'0';
                }
                return {minx,miny,nx,ny,cells};
              }""", [sx,sy,x,y,step,avoid])
              ox,oy,nx,ny,cells=info["minx"],info["miny"],info["nx"],info["ny"],info["cells"]
              def cell(a,b): return (round((a-ox)/step),round((b-oy)/step))
              def pos(c): return (ox+c[0]*step,oy+c[1]*step)
              def free(c): return 0<=c[0]<nx and 0<=c[1]<ny and cells[c[1]*nx+c[0]]=="1"
              s,g=cell(sx,sy),cell(x,y)
              def nearest(c):
                  if free(c): return c
                  for radius in range(1,12):
                      opts=[(math.hypot(i,j),(c[0]+i,c[1]+j)) for i in range(-radius,radius+1) for j in range(-radius,radius+1) if free((c[0]+i,c[1]+j))]
                      if opts:return min(opts)[1]
                  return None
              s=nearest(s);g=nearest(g)
              if s is None or g is None:return None
              q=[(0,s)];cost={s:0};prev={}
              while q:
                  _,c=heapq.heappop(q)
                  if c==g:break
                  for di,dj in [(1,0),(-1,0),(0,1),(0,-1),(1,1),(1,-1),(-1,1),(-1,-1)]:
                      n=(c[0]+di,c[1]+dj)
                      if not free(n):continue
                      if di and dj and (not free((c[0]+di,c[1])) or not free((c[0],c[1]+dj))):continue
                      nc=cost[c]+math.hypot(di,dj)
                      if nc<cost.get(n,1e9):
                          cost[n]=nc;prev[n]=c
                          heapq.heappush(q,(nc+math.hypot(g[0]-n[0],g[1]-n[1]),n))
              if g not in cost:return None
              path=[g]
              while path[-1]!=s:path.append(prev[path[-1]])
              path.reverse()
              return [pos(c) for c in path]

          def goto(x,y,timeout=45,avoid=True,sprint=True):
              path=plan(x,y,avoid)
              if not path:
                  time.sleep(1)
                  path=plan(x,y,avoid)
              if not path:raise RuntimeError(f"No path from {state()['ryo']} to {(x,y)}")
              t=time.time();idx=0;held=set();planned=t
              def setkeys(keys):
                  nonlocal held
                  keys=set(keys)
                  for k in held-keys:page.keyboard.up(k)
                  for k in keys-held:page.keyboard.down(k)
                  held=keys
              try:
                while time.time()-t<timeout:
                  st=state()
                  if st["inGame"] or st["sw"] or st["ambOn"] or st["runUp"] or st["pending"]:
                      return "encounter"
                  if st["dlg"] or st["cut"]:
                      setkeys([]);R.advance_dialogue_fast(page);time.sleep(.15);continue
                  rx,ry=st["ryo"]
                  if math.hypot(rx-path[-1][0],ry-path[-1][1])<22:return "arrived"
                  if avoid and time.time()-planned>1.5:
                      planned=time.time()
                      if any(f["d"]<300 for f in st["foes"]):
                          new=plan(x,y,avoid)
                          if new:path=new;idx=0
                  idx=min(range(idx,min(len(path),idx+8)),key=lambda i:math.hypot(rx-path[i][0],ry-path[i][1]))
                  target=path[min(len(path)-1,idx+2)]
                  dx,dy=target[0]-rx,target[1]-ry
                  keys=[]
                  if abs(dx)>max(5,abs(dy)*.414):keys.append("ArrowRight" if dx>0 else "ArrowLeft")
                  if abs(dy)>max(5,abs(dx)*.414):keys.append("ArrowDown" if dy>0 else "ArrowUp")
                  if sprint and math.hypot(rx-path[-1][0],ry-path[-1][1])>100:keys.append("Shift")
                  setkeys(keys)
                  time.sleep(.06)
                return "timeout"
              finally:setkeys([])

          for number,(mode,gid) in enumerate(PLAN):
              gx,gy=GROUPS[gid]
              # South side is behind the group; north side is in front.
              dest=(gx-30,gy+(204 if mode=="back" else -216))
              log("Travel",mode,"group",gid,"from",state()["ryo"],"to",dest)
              set_speed(False)
              try:
                  result=goto(*dest,timeout=60)
              finally:
                  pass
              set_speed(False)
              log("Approach result",result,state()["ryo"])
              if result=="timeout":
                  result=goto(*dest,timeout=30)
              if result!="arrived":
                  raise RuntimeError(f"Approach failed: {mode}: {result}; {events(perf_aud0)[-20:]}")
              # Ensure the whole clip, including two seconds before contact, is at 1x.
              time.sleep(2.5)
              since=page.evaluate("() => performance.now()")
              ts=targets(gid)
              log("Targets",ts)
              if not ts:raise RuntimeError(f"Group {gid} missing")
              target=ts[0]
              if mode in ("front","back"):
                  if not (20<target["cx"]<370 and 100<target["cy"]<770):
                      raise RuntimeError(f"Target offscreen: {target}")
                  page.touchscreen.tap(target["cx"],target["cy"])
              else:
                  # Walk slowly into the front of the enemy without running.
                  result=goto(gx-30,gy-20,timeout=8,avoid=False,sprint=False)
                  log("Enemy-first contact",result)
                  # The group blocks the last steps, so keep walking into them without running.
                  tclose=time.time()
                  page.keyboard.down("ArrowDown")
                  try:
                      while time.time()-tclose<6:
                          names=[e["e"] for e in events(since)]
                          if any(n.startswith("world:ch1drag:engage:") or n=="world:entry:v3:start" or n.startswith("world:amb2:strike:") for n in names):
                              break
                          time.sleep(.08)
                  finally:
                      page.keyboard.up("ArrowDown")
                  log("Enemy-first close", state()["ryo"], [e["e"] for e in events(since) if "ch1drag" in e["e"] or "strike" in e["e"] or "entry" in e["e"]])

              started=time.time()
              done=False
              while time.time()-started<18:
                  if any(e["e"]=="world:entry:v3:end" for e in events(since)):
                      done=True;break
                  time.sleep(.1)
              time.sleep(2.6)
              data=page.evaluate("""s => {
                const es=window.__allEv.filter(e=>e.t>=s-2500);
                const end=es.find(e=>e.e==='world:entry:v3:end'&&e.t>=s);
                const until=end?end.t+2500:performance.now();
                return {events:es.filter(e=>e.t<=until),
                  sounds:(window.__diagAudio||[]).filter(e=>e.t>=s-2500&&e.t<=until),
                  frames:(window.__diagFrames||[]).filter(e=>e.t>=s&&e.t<=until),
                  fx:(window.__fxAdded||[]).filter(e=>e.t>=s&&e.t<=until),
                  battle:(window.__battleGroups||[]).filter(e=>e.t>=s).slice(-1),
                  scroll:[scrollX,scrollY]};
              }""",since)
              data["mode"]=mode;data["group"]=gid;data["speed"]=list(speed)
              data["timing"]={"t_vid0":t_vid0,"t_aud0":t_aud0,"perf_aud0":perf_aud0,"action":since}
              captures[mode]=data
              (WORK/f"{mode}.json").write_text(json.dumps(data,indent=1))
              page.screenshot(path=str(WORK/f"{mode}_battle.png"))
              names=[e["e"] for e in data["events"] if e["t"]>=since]
              log("Captured",mode,"done",done,[n for n in names if any(k in n for k in ("strike","amb2f:hit","entry:v3","ch1drag","world:fight"))])
              if not done:raise RuntimeError(f"{mode} did not finish battle entry")
              if mode=="front" and not any(n.startswith("world:amb2:strike:ryo:front:tap") for n in names):
                  raise RuntimeError("Unexpected front encounter")
              if mode=="back" and not any(n.startswith("world:amb2:strike:ryo:back:") for n in names):
                  raise RuntimeError("Unexpected back encounter")
              if mode=="enemyhit" and not any(n.startswith("world:ch1drag:engage:") for n in names):
                  raise RuntimeError("Unexpected enemy-first encounter")
              if number==len(PLAN)-1:break

              set_speed(True)
              for attempt in range(4):
                  outcome=R.play_real_battle_to_win(page,max_sec=120,fast=True)
                  log("Battle outcome",outcome)
                  if outcome=="NEW_U1_WIN":
                      try:page.wait_for_function("() => !(window.FFF_U1_WIN && FFF_U1_WIN.state && FFF_U1_WIN.state().active)",timeout=25000)
                      except Exception:log("Win screen wait expired")
                  time.sleep(1)
                  for _ in range(20):
                      st=state()
                      if st["dlg"] or st["cut"]:
                          R.advance_dialogue_fast(page);time.sleep(.25)
                      else:break
                  if not state()["inGame"]:break
              set_speed(False)
              log("Returned",state()["ryo"],"HP",page.evaluate("() => FFF_U1_WBRIDGE.SAVE.hp"))
        except Exception:
          traceback.print_exc()
          try:page.screenshot(path=str(WORK/"error.png"))
          except Exception:pass
        finally:
          try:
              aud=R.stop_audio_b64(page)
              (WORK/"audio.webm").write_bytes(base64.b64decode(aud.get("b64") or ""))
          except Exception:
              aud={}
              traceback.print_exc()
          vid=Path(page.video.path())
          ctx.close()
          shutil.copy2(vid,WORK/"video.webm")
          browser.close()
    finally:
      httpd.shutdown()
    export(WORK,captures,aud)

def hit_event(data):
    mode=data["mode"];action=data["timing"]["action"]
    ev=[e for e in data["events"] if e["t"]>=action]
    entry=next(e for e in ev if e["e"]=="world:entry:v3:start")
    if mode=="front":
        hits=[e for e in ev if e["e"].startswith("world:amb2f:hit3")]
    elif mode=="back":
        hits=[e for e in ev if e["e"].startswith("world:amb2f:hit2") and e["t"]<=entry["t"]]
        if not hits:hits=[e for e in ev if e["e"]=="world:amb2:impact"]
    else:
        hits=[e for e in ev if e["e"].startswith("world:ch1drag:engage:")]
        # The overworld hit sound is the enemy-first contact cue.
        sounds=[s for s in data["sounds"] if s["kind"]=="AUDIO.play" and s["n"]=="hit" and entry["t"]-300<=s["t"]<=entry["t"]]
        if sounds:hits=[{"t":sounds[-1]["t"],"e":"AUDIO.play:hit"}]
    hit=hits[-1] if hits else entry
    return hit,entry,next(e for e in ev if e["e"]=="world:entry:v3:end")

def export(work,captures,aud):
    for mode,data in captures.items():
        try:
            hit,entry,end=hit_event(data)
            tm=data["timing"]
            start=hit["t"]-2000;finish=end["t"]+2000
            approx=(tm["t_aud0"]-tm["t_vid0"])+(entry["t"]-tm["perf_aud0"])/1000
            # Align to the battle swap as well, using a broad window only for diagnostics.
            video_entry=F.locate_entry(work/"video.webm",approx)
            vid_ss=video_entry-(entry["t"]-start)/1000
            aud_ss=(start-tm["perf_aud0"])/1000
            label=LABEL[mode];final=OUT/f"entry_{label}_1x.mp4"
            backup=work/f"previous_{final.name}"
            if final.exists() and not backup.exists():shutil.copy2(final,backup)
            R.mux_av(work/"video.webm",aud,final,vid_ss,aud_ss,(finish-start)/1000)
            tm.update(hit=hit,hit_to_entry_ms=entry["t"]-hit["t"],video_entry=video_entry,
                      approx_video_entry=approx,clip_start_perf=start,clip_end_perf=finish,
                      vid_ss=vid_ss,aud_ss=aud_ss,duration=(finish-start)/1000)
            (work/f"{mode}.json").write_text(json.dumps(data,indent=1))
            (OUT/f"entry_{label}_events.json").write_text(json.dumps(
                {"events":[{"clip_s":round((e["t"]-start)/1000,3),**e} for e in data["events"] if start<=e["t"]<=finish],
                 "audio":[{"clip_s":round((e["t"]-start)/1000,3),**e} for e in data["sounds"] if start<=e["t"]<=finish],
                 "battle":data.get("battle"),"timing":tm},indent=1))
            log(mode,"hit to entry ms",round(entry["t"]-hit["t"],1))
        except Exception:
            traceback.print_exc()

if __name__=="__main__":
    main()
