#!/usr/bin/env python3
"""Deterministic room snapshots against approved internal baselines.

  python3 tools/scene_check/room_snapshot_check.py --site .
  python3 tools/scene_check/room_snapshot_check.py --site . --rooms hall,dl_hall
  python3 tools/scene_check/room_snapshot_check.py --site . --update-baselines

Reports text only. Never send diff images to Ernest. One headless browser only.
Chapter 2 rooms and building doors block when the change touches shared room or
world code; see tools/pagesite/chapter2_policy.py.
"""
import argparse
import asyncio
import fcntl
import hashlib
import importlib.util
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import time
from pathlib import Path

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)

DEFAULT_BASELINES = os.path.join(HERE, 'room_baselines')
OUTDOOR = 'ch1_outdoor'
MAX_SIDE = 720

INIT = r"""(() => {
 const R={perf:performance.now.bind(performance),raf:window.requestAnimationFrame.bind(window),caf:window.cancelAnimationFrame.bind(window),
 st:window.setTimeout.bind(window),ct:window.clearTimeout.bind(window),si:window.setInterval.bind(window),ci:window.clearInterval.bind(window)};
 let manual=false,vt=0,seed=0x5eed1234,rid=0,tid=100000000;
 function reseed(s){seed=(s>>>0)||1;}
 function random(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;}
 Math.random=random;
 try{
   const old=crypto.getRandomValues.bind(crypto);
   crypto.getRandomValues=function(a){if(ArrayBuffer.isView(a)){const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(let i=0;i<b.length;i++)b[i]=Math.floor(random()*256);return a;}return old(a);};
 }catch(e){}
 const now=()=>manual?vt:R.perf();
 Object.defineProperty(performance,'now',{value:now,configurable:true,writable:true});
 const ND=Date,epoch=ND.UTC(2027,0,1,12,0,0);
 const FD=new Proxy(ND,{
   apply(){return new ND(epoch+now()).toString();},
   construct(target,args,newTarget){return Reflect.construct(ND,args.length?args:[epoch+now()],ND);}
 });
 try{window.Date=FD;Date.now=()=>Math.floor(epoch+now());}catch(e){}

 const rafs=new Map(),timers=new Map();
 window.requestAnimationFrame=function(cb){
   const id=++rid,it={cb:cb};
   rafs.set(id,it);
   if(!manual)it.native=R.raf(ts=>{if(manual||!rafs.has(id))return;rafs.delete(id);cb(ts);});
   return id;
 };
 window.cancelAnimationFrame=function(id){const it=rafs.get(id);if(it){rafs.delete(id);if(it.native!=null)R.caf(it.native);}};
 function report(e){R.st(()=>{throw e;},0);}
 function invoke(t){try{if(typeof t.cb==='function')t.cb(...t.args);else (0,eval)(String(t.cb));}catch(e){report(e);}}
 function schedule(cb,delay,args,repeat){
   const id=++tid;delay=Math.max(0,Number(delay)||0);
   const t={cb,delay,args,repeat};timers.set(id,t);
   if(manual)t.due=vt+delay;
   else{
     t.start=R.perf();
     const run=()=>{if(!timers.has(id))return;if(repeat)t.start=R.perf();else timers.delete(id);invoke(t);};
     t.native=repeat?R.si(run,delay):R.st(run,delay);
   }
   return id;
 }
 window.setTimeout=function(cb,delay,...args){return schedule(cb,delay,args,false);};
 window.setInterval=function(cb,delay,...args){return schedule(cb,delay,args,true);};
 window.clearTimeout=window.clearInterval=function(id){
   const t=timers.get(id);
   if(t){timers.delete(id);if(t.native!=null){R.ct(t.native);R.ci(t.native);}}
   else{R.ct(id);R.ci(id);}
 };
 function start(){
   if(manual)return;
   vt=R.perf();manual=true;
   for(const t of timers.values()){R.ct(t.native);R.ci(t.native);t.native=null;t.due=vt+Math.max(0,t.delay-(vt-t.start));}
 }
 function advance(frames){
   start();
   for(let f=0;f<frames;f++){
     const target=vt+50;
     let guard=0;
     while(guard++<3000){
       let best=null,key=null;
       for(const [id,t] of timers){if(t.due<=target&&(!best||t.due<best.due)){best=t;key=id;}}
       if(!best)break;
       vt=Math.max(vt,best.due);
       if(best.repeat)best.due=vt+Math.max(1,best.delay);else timers.delete(key);
       invoke(best);
     }
     vt=target;
     const list=Array.from(rafs.values());rafs.clear();
     for(const it of list){try{it.cb(vt);}catch(e){report(e);}}
   }
   return vt;
 }
 window.__roomClock={start,advance,reseed,now,nativeTimeout:R.st};
})();"""

SETUP = r"""(function(){
  var R = window.__roomCheck = window.__roomCheck || {};
  if (R.ready) return 1;
  var nativeLayout = layout;
  layout = function(){
    nativeLayout();
    var S0 = W.S;
    W.vw = 390; W.vh = 844;
    W.Sbase = 390 / 560;
    applyCamS();
    if (S0 !== W.S && W.inside) W.inside.hb = null;
  };
  fight = function(){ return null; };
  R.restore = function(obj){
    Object.keys(SAVE).forEach(function(k){ delete SAVE[k]; });
    Object.assign(SAVE, JSON.parse(JSON.stringify(obj)));
  };
  R.changed = [];
  R.unview = function(){
    for (var i=R.changed.length-1;i>=0;i--){
      var c=R.changed[i];
      if(c[2]) c[0].style.setProperty(c[1],c[2],c[3]); else c[0].style.removeProperty(c[1]);
    }
    R.changed=[];
  };
  R.set = function(e,prop,val){
    if(!e)return;
    R.changed.push([e,prop,e.style.getPropertyValue(prop),e.style.getPropertyPriority(prop)]);
    e.style.setProperty(prop,val,'important');
  };
  R.clear = function(){
    R.unview();
    try{ if(typeof phClose==='function') phClose(); }catch(e){}
    try{ if(typeof unstage==='function' && (W.cut||W.cutRun)) unstage(); }catch(e){}
    W.paused=false; W.dlg=false; W.cut=false; W.busy=false; W.path=[]; W.arrive=null;
    W.fading=0; W.pan=null; W.camFocus=null;
    try{ W.scGen=(W.scGen|0)+1; }catch(e){}
    var d=document.getElementById('wdlg'); if(d){d.className='';d.innerHTML='';}
    root.FFF_NO_TUT=1;
  };
  R.images = new Map();
  R.waitAssets = function(){
    var urls=new Set(), m;
    var els=[map].concat(Array.from(map.querySelectorAll('*')));
    var bg=map.style.backgroundImage;
    els.forEach(function(e){
      var b=(e.style && e.style.backgroundImage)||'';
      var re=/url\(["']?([^"')]+)["']?\)/g;
      while((m=re.exec(b))) urls.add(m[1]);
      if(e.tagName==='IMG' && (e.currentSrc||e.src)) urls.add(e.currentSrc||e.src);
    });
    var promises=[];
    urls.forEach(function(u){
      if(!R.images.has(u)){
        var im=new Image(); im.src=u;
        R.images.set(u, im.decode ? im.decode().catch(function(){}) : Promise.resolve());
      }
      promises.push(R.images.get(u));
    });
    if(document.fonts && document.fonts.ready) promises.push(document.fonts.ready);
    return new Promise(function(resolve){
      var done=false;
      var finish=function(){if(!done){done=true;resolve(1);}};
      Promise.all(promises).then(finish,finish);
      __roomClock.nativeTimeout(finish,2500);
    });
  };
  R.ready=true;
  return 1;
})()"""

DISCOVER = r"""(function(){
 var out=[{id:'ch1_outdoor',chapter:1,name:'Chapter 1 outdoors'}];
 Object.keys(INT).forEach(function(k){
   var d=INT[k];
   if(!d || d.legacyDisabled || !d['in']) return;
   var ch=3;
   if(d.c3 || /^c3_/.test(k)) ch=3;
   else if(d.c2 || /^c2_/.test(k)) ch=2;
   else ch=1;
   out.push({id:k,chapter:ch,name:d.n||d.name||k});
 });
 return out;
})()"""

ENTER = r"""(function(C){
 var R=window.__roomCheck;
 R.clear();
 if(W.inside) intExit(true);
 R.restore(C.save);
 __roomClock.reseed(C.seed);
 layout();
 fight=function(){return null;};
 if(C.id==='ch1_outdoor'){
   W.ryo.x=1440;W.ryo.y=3300;W.ryo.dir=3;
   W.aoi.x=1440;W.aoi.y=3360;W.aoi.dir=3;
   resetTrail(1440,3300,3);camera(true);place(W.ryo,0);place(W.aoi,0);
 }else{
   var D=INT[C.id];
   if(!D) throw new Error('room missing: '+C.id);
   if(D.c2 && C.chapter!==1){
     SAVE.chapter=C.chapter;
     var key=C2R[D.c2]===C.id ? D.c2 : null;
     if(C.id!=='c3_town' && key) c2Go(key);
     else intGo(C.id);
   }else intGo(C.id);
 }
 R.entry={
   ryo:[W.ryo.x,W.ryo.y,W.ryo.dir||0],
   aoi:[W.aoi.x,W.aoi.y,W.aoi.dir||0]
 };
 R.place=function(pos){
   W.path=[];W.arrive=null;W.run=false;
   [['ryo',W.ryo],['aoi',W.aoi]].forEach(function(pair){
     var p=pos[pair[0]],s=pair[1];
     s.v=0;s.moving=false;s.run=false;s.x=p[0];s.y=p[1];s.dir=p[2];
     place(s,0);
   });
   camera(true);
 };
 return {entry:R.entry,actual:W.inside?W.inside.id:'ch1_outdoor'};
})"""

PREPARE = r"""(function(C){
 var R=window.__roomCheck;
 var pos=C.positions||R.entry;
 R.place(pos);
 try{ if(typeof phClose==='function') phClose(); }catch(e){}
 W.pan=null;
 var D=W.inside?INT[W.inside.id]:null;
 var big=!D||D.tiles||MW>2600||MH>2600;
 document.getAnimations().forEach(function(a){
   try{
     var timing=a.effect && a.effect.getComputedTiming ? a.effect.getComputedTiming() : {};
     if(timing.endTime!==undefined && isFinite(timing.endTime)) a.finish();
     else {a.pause();a.currentTime=0;}
   }catch(e){try{a.pause();}catch(_){}}
 });
 // The bathhouse blackout appears only after a boss tick and varies with visit
 // history. Hide this overlay during capture so the room beneath is compared.
 var veil=document.getElementById('gg279BoilerBlackout');
 if(veil)R.set(veil,'display','none');
 // Freeze the time-dependent idle dance of bathhouse attendants without hiding them.
 document.querySelectorAll('.wsp').forEach(function(e){
   var t=e.style.transform||'';
   var fixed=t.replace(/\s*translateY\(1\.5px\)\s*scaleY\(0?\.985\)/,'');
   if(fixed!==t)R.set(e,'transform',fixed);
 });
 var world=document.getElementById('world'),wv=document.getElementById('wv');
 Array.from(world.children).forEach(function(e){if(e!==wv)R.set(e,'display','none');});
 var path=[],e=wv;
 while(e && e!==document.documentElement){path.push(e);e=e.parentElement;}
 path.forEach(function(node){
   var parent=node.parentElement;if(!parent)return;
   Array.from(parent.children).forEach(function(sib){
     if(sib!==node && sib.tagName!=='STYLE' && sib.tagName!=='SCRIPT') R.set(sib,'display','none');
   });
   R.set(node,'opacity','1');
 });
 ['#wglint','#wtags','#wmark','#wbub'].forEach(function(sel){
   document.querySelectorAll(sel).forEach(function(x){R.set(x,'display','none');});
 });
 var clip;
 if(!big){
   var sc=Math.min(720/MW,720/MH,1);
   var w=Math.max(1,Math.round(MW*sc)),h=Math.max(1,Math.round(MH*sc));
   [document.getElementById('app'),world,wv].forEach(function(x){
     R.set(x,'width','800px');R.set(x,'height','800px');
     R.set(x,'max-width','none');R.set(x,'max-height','none');
     R.set(x,'min-width','0');R.set(x,'min-height','0');
     R.set(x,'transform','none');
   });
   R.set(map,'display','block');
   R.set(map,'left','0');R.set(map,'top','0');R.set(map,'transform-origin','0 0');
   R.set(map,'transform','scale('+sc+')');
   clip={x:0,y:0,width:w,height:h};
 }else{
   R.set(wv,'transform','none');
   clip={x:0,y:0,width:390,height:844};
 }
 // Known animated overlays and ambient-life elements. Large overlay canvases are
 // hidden for this capture so the room underneath is still checked; localized
 // effects are masked.
 var pattern=/(^|[\s_-])(flicker\w*|ambient\w*|amblife|lifeamb|motes?|particles?|sparkles?|glints?|wglint|wfxg|wfxs|wfxf|c2amb|fog\w*|mist|haze|wglow|wrain|wembers?|tembers|raindrop)([\s_-]|$)/i;
 var masks=[];
 // These zero-sized or full-screen hosts contain moving fog and ambient life.
 // Hide only the effect during capture so the ground beneath remains checked.
 ['#wfxf','#c2amb','#wfxg'].forEach(function(sel){
   document.querySelectorAll(sel).forEach(function(host){R.set(host,'display','none');});
 });
 var candidates=Array.from(wv.querySelectorAll('*'));
 candidates.forEach(function(x){
   var cls=typeof x.className==='string'?x.className:(x.getAttribute('class')||'');
   var label=(x.id||'')+' '+cls;
   if(!pattern.test(label))return;
   var cs=getComputedStyle(x);
   if(cs.display==='none'||cs.visibility==='hidden')return;
   var r=x.getBoundingClientRect();
   var x0=Math.max(0,r.left-clip.x),y0=Math.max(0,r.top-clip.y);
   var x1=Math.min(clip.width,r.right-clip.x),y1=Math.min(clip.height,r.bottom-clip.y);
   if(x1<=x0||y1<=y0)return;
   if((x1-x0)*(y1-y0)>clip.width*clip.height*.18){
     R.set(x,'visibility','hidden');
   }else{
     masks.push([Math.floor(x0)-2,Math.floor(y0)-2,Math.ceil(x1)+2,Math.ceil(y1)+2].map(function(v,i){
       return Math.max(0,Math.min(i%2?clip.height:clip.width,v));
     }));
   }
 });
 var objects=[];
 map.querySelectorAll('.wprop,.wsp,.c2prop,.wtall,.wvend,.wsign').forEach(function(x){
   var cs=getComputedStyle(x);
   if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)return;
   var r=x.getBoundingClientRect();
   if(r.width<=0||r.height<=0||r.right<=clip.x||r.bottom<=clip.y||r.left>=clip.x+clip.width||r.top>=clip.y+clip.height)return;
   objects.push({
     k:x.tagName.toLowerCase()+'.'+(typeof x.className==='string'?x.className:''),
     who:x.getAttribute('data-npc')||x.getAttribute('data-who')||x.id||'',
     b:[Math.round(r.left-clip.x),Math.round(r.top-clip.y),Math.round(r.right-clip.x),Math.round(r.bottom-clip.y)]
   });
 });
 return {clip:clip,masks:masks,entry:R.entry,positions:pos,world:[MW,MH],
         actual:W.inside?W.inside.id:'ch1_outdoor',objects:objects};
})"""


def git_head(site):
    try:
        return subprocess.check_output(['git', '-C', str(site), 'rev-parse', 'HEAD'], text=True, stderr=subprocess.DEVNULL).strip()
    except Exception:
        return 'unknown'


def chapter2_report_only():
    """Use the gate's existing Chapter 2 switch."""
    path = os.path.join(REPO, 'tools', 'pagesite', 'release_gate.py')
    import ast
    tree = ast.parse(Path(path).read_text(encoding='utf-8'))
    for node in tree.body:
        if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == 'CHAPTER2_REPORT_ONLY_BUILDINGS' for t in node.targets):
            value = node.value
            if isinstance(value, ast.Call) and value.args:
                return bool(ast.literal_eval(value.args[0]))
            return bool(ast.literal_eval(value))
    raise RuntimeError('CHAPTER2_REPORT_ONLY_BUILDINGS not found in release_gate.py')


def classify_change(site, base=None):
    path = os.path.join(REPO, 'tools', 'pagesite', 'chapter2_policy.py')
    spec = importlib.util.spec_from_file_location('chapter2_policy', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module.classify(os.path.abspath(site), base=base)


def load_json(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def write_json(path, data):
    path = Path(path)
    tmp = path.with_suffix(path.suffix + '.tmp')
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=1, sort_keys=True) + '\n', encoding='utf-8')
    os.replace(tmp, path)


def region_name(box, size):
    cx = (box[0] + box[2]) / 2 / max(1, size[0])
    cy = (box[1] + box[3]) / 2 / max(1, size[1])
    h = 'left' if cx < 1 / 3 else ('right' if cx > 2 / 3 else 'center')
    v = 'top' if cy < 1 / 3 else ('bottom' if cy > 2 / 3 else 'middle')
    if v == 'middle' and h == 'center':
        return 'center'
    if h == 'center':
        return v + '-center'
    return v + '-' + h


def describe_box(box, size):
    return '%s [%d,%d,%d,%d]' % ((region_name(box, size),) + tuple(int(v) for v in box))


def object_changes(before, after, size):
    """Detect small DOM props or characters that appear, disappear, or move."""
    from collections import defaultdict
    groups0, groups1 = defaultdict(list), defaultdict(list)
    for o in before:
        groups0[(o['k'], o['who'])].append(o['b'])
    for o in after:
        groups1[(o['k'], o['who'])].append(o['b'])
    changes = []
    for key in sorted(set(groups0) | set(groups1)):
        a = list(groups0[key])
        b = list(groups1[key])
        # Match unchanged objects first.
        for x in list(a):
            match = next((y for y in b if max(abs(x[i] - y[i]) for i in range(4)) <= 2), None)
            if match is not None:
                a.remove(x)
                b.remove(match)
        name = key[0] + ((':' + key[1]) if key[1] else '')
        if len(a) == len(b):
            for x in a:
                y = min(b, key=lambda z: sum(abs(x[i] - z[i]) for i in range(4)))
                b.remove(y)
                changes.append('%s moved from %s to %s' % (name, describe_box(x, size), describe_box(y, size)))
        else:
            for x in a:
                changes.append('%s vanished or moved at %s' % (name, describe_box(x, size)))
            for y in b:
                changes.append('%s appeared or moved at %s' % (name, describe_box(y, size)))
    return changes


def compare_images(base, current, masks):
    import numpy as np
    from PIL import ImageFilter
    from scipy import ndimage

    if base.size != current.size:
        return ['image size changed from %dx%d to %dx%d' % (base.size + current.size)]
    a = np.asarray(base.convert('RGB').filter(ImageFilter.GaussianBlur(.6)), dtype=np.int16)
    b = np.asarray(current.convert('RGB').filter(ImageFilter.GaussianBlur(.6)), dtype=np.int16)
    h, w = a.shape[:2]

    def unmatched(x, y):
        # A pixel is tolerated if the other image has a similar color within 1 px.
        best = np.abs(x - y).max(axis=2)
        py = np.pad(y, ((1, 1), (1, 1), (0, 0)), mode='edge')
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx == 0 and dy == 0:
                    continue
                d = np.abs(x - py[1 + dy:1 + dy + h, 1 + dx:1 + dx + w]).max(axis=2)
                np.minimum(best, d, out=best)
        return best > 32

    changed = unmatched(a, b) | unmatched(b, a)
    for x0, y0, x1, y1 in masks:
        changed[max(0, y0):min(h, y1), max(0, x0):min(w, x1)] = False
    changed = ndimage.binary_opening(changed, structure=np.ones((2, 2), dtype=bool))
    labels, count = ndimage.label(ndimage.binary_dilation(changed, iterations=2))
    regions = []
    if count:
        for idx, sl in enumerate(ndimage.find_objects(labels), 1):
            if sl is None:
                continue
            local = (labels[sl] == idx) & changed[sl]
            n = int(local.sum())
            if n < 28:
                continue
            ys, xs = np.nonzero(local)
            box = [int(xs.min() + sl[1].start), int(ys.min() + sl[0].start),
                   int(xs.max() + sl[1].start + 1), int(ys.max() + sl[0].start + 1)]
            regions.append((n, box))
    regions.sort(key=lambda r: -r[0])
    out = []
    total = int(changed.sum())
    for n, box in regions[:6]:
        x0, y0, x1, y1 = box
        sel = changed[y0:y1, x0:x1]
        delta = b[y0:y1, x0:x1].mean(axis=2) - a[y0:y1, x0:x1].mean(axis=2)
        mean = float(delta[sel].mean()) if sel.any() else 0
        kind = 'lighter area' if mean > 12 else ('darker area' if mean < -12 else 'changed area')
        out.append('%s: %s, %d px' % (describe_box(box, current.size), kind, n))
    if len(regions) > 6:
        out.append('%d more changed regions' % (len(regions) - 6))
    if not out and total > max(300, int(w * h * .004)):
        ys, xs = np.nonzero(changed)
        box = [int(xs.min()), int(ys.min()), int(xs.max() + 1), int(ys.max() + 1)]
        out.append('%s: scattered changes, %d px' % (describe_box(box, current.size), total))
    return out


def compare_room(base_meta, base_image, meta, image, extra_masks):
    masks = list(base_meta.get('masks', [])) + list(meta.get('masks', [])) + list(extra_masks)
    changes = []
    if base_meta.get('world') != meta.get('world'):
        changes.append('room dimensions changed from %s to %s' % (base_meta.get('world'), meta.get('world')))
    for who in ('ryo', 'aoi'):
        p = base_meta.get('entry', {}).get(who)
        q = meta.get('entry', {}).get(who)
        if p and q and max(abs(float(p[i]) - float(q[i])) for i in range(2)) > 2:
            changes.append('%s entry position moved from %s to %s' % (who, p[:2], q[:2]))
    changes.extend(object_changes(base_meta.get('objects', []), meta.get('objects', []), image.size))
    if base_image.size != image.size or base_image.tobytes() != image.tobytes():
        changes.extend(compare_images(base_image, image, masks))
    return changes


def encode(image):
    from PIL import Image
    buf = io.BytesIO()
    image.convert('RGB').save(buf, format='JPEG', quality=90, optimize=True)
    data = buf.getvalue()
    return data, Image.open(io.BytesIO(data)).convert('RGB')


def filename(room):
    safe = re.sub(r'[^A-Za-z0-9_.-]', '_', room)
    return safe + '.jpg'


def seed_for(room):
    return int(hashlib.sha256(room.encode('utf-8')).hexdigest()[:8], 16) or 1


class Game:
    def __init__(self, pg, sclib):
        self.pg = pg
        self.S = sclib

    async def call(self, code):
        result = await self.S.ev(self.pg, code)
        if isinstance(result, str) and result.startswith('__err:'):
            raise RuntimeError(result[6:])
        if isinstance(result, str):
            try:
                return json.loads(result)
            except ValueError:
                return result
        return result

    async def advance(self, frames):
        await self.pg.evaluate('(n)=>__roomClock.advance(n)', frames)

    async def save(self):
        return await self.call('JSON.parse(JSON.stringify(SAVE))')


def install_init(p):
    original = p.chromium.launch

    async def launch(*args, **kwargs):
        browser = await original(*args, **kwargs)
        new_context = browser.new_context

        async def context(*a, **kw):
            kw.setdefault('timezone_id', 'UTC')
            kw.setdefault('locale', 'en-US')
            ctx = await new_context(*a, **kw)
            await ctx.add_init_script(script=INIT)
            return ctx

        browser.new_context = context
        return browser

    p.chromium.launch = launch


async def capture_all(args, manifest, callback):
    import sclib as S
    from PIL import Image
    from playwright.async_api import async_playwright

    base_dir = Path(args.baselines)
    site = os.path.abspath(args.site)
    selected = [x.strip() for x in (args.rooms or '').split(',') if x.strip()]
    browser = srv = None
    errs = []
    fixtures = {}
    fix_path = base_dir / 'fixed_saves.json'
    if fix_path.exists():
        fixtures = load_json(fix_path)

    async with async_playwright() as p:
        install_init(p)
        try:
            srv, browser, ctx, pg = await S.boot_ch1(p, site, errs)
            g = Game(pg, S)
            if '1' not in fixtures:
                if not args.update_baselines:
                    raise RuntimeError('fixed save missing; run --update-baselines first')
                fixtures['1'] = await g.save()
            await pg.evaluate('()=>__roomClock.start()')
            await g.call(SETUP)
            await pg.set_viewport_size({'width': 800, 'height': 844})
            await g.call('layout();1')
            discovered = await g.call(DISCOVER)
            if getattr(args, 'walk_in', False):
                import room_walkin_check
                if '2' not in fixtures and args.chapter != '1':
                    await g.call("""(function(){
                      try{c2Preset();}catch(e){}
                      SAVE.chapter=2;SAVE.c2pre=1;
                      var s=c2S();s.on=1;s.room='town';
                      return 1;
                    })()""")
                    fixtures['2'] = await g.save()
                wres, wcounts = await room_walkin_check.run_walkin(args, manifest, fixtures, g, pg, discovered)
                args.walkin_results = wres
                args.walkin_counts = wcounts
                return fixtures
            by_id = {r['id']: r for r in discovered}
            import room_doors_check
            door_ids = dict(room_doors_check.DOORS)
            unknown = [r for r in selected if r not in by_id and r not in manifest.get('rooms', {}) and r not in door_ids]
            if unknown:
                raise RuntimeError('unknown room(s): ' + ', '.join(unknown))
            rooms = [r for r in discovered if not selected or r['id'] in selected]
            if args.skip_chapter2:
                rooms = [r for r in rooms if r['chapter'] != 2]
            if args.doors_only:
                rooms = []
            if args.chapter == '1':
                rooms = [r for r in rooms if r['chapter'] == 1]
            elif args.chapter == '2':
                rooms = [r for r in rooms if r['chapter'] != 1]
            rooms.sort(key=lambda r: 0 if r['chapter'] == 1 else 1)
            await callback('discovered', discovered, None, None)

            second_ready = False
            for room in rooms:
                rid = room['id']
                started = time.time()
                try:
                    if room['chapter'] != 1 and not second_ready:
                        await g.call('__roomCheck.clear();if(W.inside)intExit(true);W._c2SkipCine=1;1')
                        if '2' not in fixtures:
                            if not args.update_baselines:
                                raise RuntimeError('Chapter 2 fixed save missing; run --update-baselines first')
                            # Initialize the later-chapter systems without playing the intro.
                            await g.call("""(function(){
                              try{c2Preset();}catch(e){}
                              SAVE.chapter=2;SAVE.c2pre=1;
                              var s=c2S();s.on=1;s.room='town';
                              return 1;
                            })()""")
                            fixtures['2'] = await g.save()
                        second_ready = True
                    save = fixtures['1' if room['chapter'] == 1 else '2']
                    old = manifest.get('rooms', {}).get(rid)
                    positions = None if (args.update_baselines or not old) else old.get('positions')
                    entered = await g.call('(' + ENTER + ')(' + json.dumps({
                        'id': rid, 'chapter': room['chapter'], 'save': save, 'seed': seed_for(rid)
                    }) + ')')
                    await g.advance(2)
                    await wait_assets(pg)
                    await g.advance(6)
                    meta = await g.call('(' + PREPARE + ')(' + json.dumps({'positions': positions}) + ')')
                    await wait_assets(pg)
                    actual = meta['actual']
                    if actual != rid:
                        raise RuntimeError('loaded %s instead of %s' % (actual, rid))
                    shot = await pg.screenshot(type='png', clip=meta['clip'], animations='allow', caret='hide')
                    image = Image.open(io.BytesIO(shot)).convert('RGB')
                    meta['chapter'] = room['chapter']
                    meta['name'] = room['name']
                    await g.call('__roomCheck.unview();1')
                    await callback('room', room, image, meta)
                except Exception as exc:
                    try:
                        await g.call('__roomCheck.unview();1')
                    except Exception:
                        pass
                    await callback('error', room, str(exc).splitlines()[0][:400], None)
                if args.verbose:
                    print('  time %s %.2fs' % (rid, time.time() - started), flush=True)

            run_building_doors = (
                args.chapter != '1' and not args.skip_chapter2 and not args.no_doors
                and (args.rooms is None or args.doors_only or any(
                    r in dict(__import__('room_doors_check').DOORS)
                    or any(r in targets for _, targets in __import__('room_doors_check').DOORS)
                    for r in selected))
            )
            if run_building_doors:
                import room_doors_check
                if '2' not in fixtures:
                    raise RuntimeError('Chapter 2 fixed save missing; run --update-baselines first')
                def report(label, errors):
                    args.door_results.append((label, errors))
                doors, quests = await room_doors_check.run_doors(g, fixtures['2'], manifest, args, report)
                args.door_manifest = (doors, quests)
        finally:
            if browser is not None:
                await browser.close()
            if srv is not None:
                srv.shutdown()
                srv.server_close()
    return fixtures


async def wait_assets(pg):
    await asyncio.wait_for(pg.evaluate("() => Promise.resolve(window.__roomCheck.waitAssets()).then(() => 1)"), timeout=8)


async def run(args):
    from PIL import Image
    started = time.time()
    base_dir = Path(args.baselines)
    manifest_path = base_dir / 'manifest.json'
    if manifest_path.exists():
        manifest = load_json(manifest_path)
    elif args.update_baselines:
        manifest = {'schema': 1, 'rooms': {}}
    else:
        print('FAIL room snapshots: baseline manifest missing: %s' % manifest_path)
        return 1

    report_only_enabled = chapter2_report_only()
    if args.chapter2_mode == 'auto' and report_only_enabled and not args.update_baselines:
        decision = classify_change(args.site, args.base)
        report_only_enabled = not decision['blocking']
        if decision.get('skip') and not args.rooms and args.chapter == 'all':
            args.skip_chapter2 = True
        print('CHAPTER 2 POLICY: %s; %s' % (decision['mode'], decision['summary']), flush=True)
    if args.chapter2_mode == 'block':
        report_only_enabled = False
    elif args.chapter2_mode == 'report':
        report_only_enabled = True
    args.door_results = []
    counts = {'PASS': 0, 'FAIL': 0, 'REPORT': 0}
    door_counts = {'PASS': 0, 'FAIL': 0, 'REPORT': 0}
    grouped = {name: {'pass': 0, 'warn': 0, 'fail': 0, 'lines': []}
               for name in ('chapter1', 'chapter2')}
    captured = {}
    update_errors = []
    commit = git_head(args.site)

    group_passes = {'chapter1': 0, 'chapter2': 0}

    def is_report(chapter):
        return report_only_enabled and chapter == 2

    def fail(room, chapter, changes):
        report = is_report(chapter)
        counts['REPORT' if report else 'FAIL'] += 1
        prefix = 'WARN' if report else 'FAIL'
        suffix = ' (Chapter 2 report-only)' if report else ''
        group = grouped['chapter2' if chapter == 2 else 'chapter1']
        group['warn' if report else 'fail'] += 1
        group['lines'].append('%s %s: %s' % (prefix, room, changes[0]))
        group['lines'].extend('  %s: %s' % (room, c) for c in changes[1:8])
        print('%s %s%s: %s' % (prefix, room, suffix, changes[0]), flush=True)
        for change in changes[1:8]:
            print('  %s: %s' % (room, change), flush=True)
        if len(changes) > 8:
            print('  %s: %d more changes' % (room, len(changes) - 8), flush=True)

    async def callback(kind, room, image, meta):
        if kind == 'discovered':
            live = {r['id'] for r in room}
            selected = [x.strip() for x in (args.rooms or '').split(',') if x.strip()]
            for rid, old in sorted(manifest.get('rooms', {}).items()):
                if selected and rid not in selected:
                    continue
                if args.doors_only or (args.skip_chapter2 and old.get('chapter') == 2):
                    continue
                if args.chapter == '1' and old.get('chapter') != 1:
                    continue
                if args.chapter == '2' and old.get('chapter') == 1:
                    continue
                if rid not in live:
                    if args.update_baselines:
                        captured[rid] = None
                    else:
                        fail(rid, old.get('chapter', 1), ['room vanished since approved baseline'])
            return
        rid = room['id']
        if kind == 'error':
            if args.update_baselines:
                update_errors.append(rid)
                print('FAIL %s: could not capture baseline: %s' % (rid, image), flush=True)
            else:
                fail(rid, room['chapter'], ['could not capture: ' + image])
            return
        data, decoded = encode(image)
        meta.pop('clip', None)
        if args.update_baselines:
            meta['file'] = filename(rid)
            meta['approved_commit'] = commit
            meta['sha256'] = hashlib.sha256(data).hexdigest()
            captured[rid] = (data, meta)
            counts['PASS'] += 1
            if args.verbose:
                print('CAPTURED %s' % rid, flush=True)
            return
        old = manifest.get('rooms', {}).get(rid)
        if not old:
            fail(rid, room['chapter'], ['new room has no approved baseline; review it and run --update-baselines --rooms ' + rid])
            return
        path = base_dir / old['file']
        if not path.exists():
            fail(rid, room['chapter'], ['approved baseline image missing: ' + old['file']])
            return
        with Image.open(path) as im:
            baseline = im.convert('RGB')
        extra = manifest.get('extra_masks', {}).get(rid, [])
        changes = compare_room(old, baseline, meta, decoded, extra)
        if changes:
            # A Chapter 1 or shared room must remain blocking.
            chapter = room['chapter'] if old.get('chapter') != 1 else 1
            fail(rid, chapter, changes)
        else:
            counts['PASS'] += 1
            group_passes['chapter2' if room['chapter'] == 2 and old.get('chapter') != 1 else 'chapter1'] += 1
            if args.verbose:
                print('PASS %s' % rid, flush=True)

    fixtures = await capture_all(args, manifest, callback)
    if getattr(args, 'walk_in', False):
        wres = getattr(args, 'walkin_results', [])
        wc = getattr(args, 'walkin_counts', {'PASS': 0, 'FAIL': 0, 'UNREACHABLE': 0})
        status = 'FAIL' if wc.get('FAIL', 0) else 'PASS'
        print('RESULT walk_in_check %s: %d rooms, %d PASS, %d FAIL, %d UNREACHABLE; %.1fs' %
              (status, len(wres), wc.get('PASS', 0), wc.get('FAIL', 0), wc.get('UNREACHABLE', 0), time.time() - started), flush=True)
        if args.json:
            write_json(args.json, {'complete': True, 'mode': 'walk-in', 'counts': wc, 'results': wres, 'seconds': round(time.time() - started, 2)})
        return 1 if wc.get('FAIL', 0) else 0

    for label, errors in args.door_results:
        if errors:
            before = dict(counts)
            fail(label, 2, errors)
            for k in ('FAIL', 'REPORT'):
                if counts[k] != before[k]:
                    door_counts[k] += 1
                    counts[k] -= 1
        else:
            door_counts['PASS'] += 1
            group_passes['chapter2'] += 1
            if args.verbose:
                print('PASS %s' % label, flush=True)

    if args.update_baselines:
        if update_errors:
            print('RESULT room_snapshot_check FAIL: baseline not changed; %d room(s) could not be captured: %s' %
                  (len(update_errors), ', '.join(update_errors)))
            return 1
        base_dir.mkdir(parents=True, exist_ok=True)
        rooms = dict(manifest.get('rooms', {}))
        for rid, item in captured.items():
            if item is None:
                old = rooms.pop(rid, None)
                if old:
                    (base_dir / old['file']).unlink(missing_ok=True)
            else:
                data, meta = item
                (base_dir / meta['file']).write_bytes(data)
                rooms[rid] = meta
        manifest['schema'] = 1
        manifest['approved_commit'] = commit
        manifest['rooms'] = rooms
        manifest.setdefault('extra_masks', {})
        if hasattr(args, 'door_manifest'):
            doors, quests = args.door_manifest
            saved_doors = dict(manifest.get('chapter2_doors', {})) if args.rooms else {}
            saved_doors.update(doors)
            import room_doors_check
            if not args.rooms:
                for door, targets in room_doors_check.DOORS:
                    saved_doors.setdefault(door, targets)
            manifest['chapter2_doors'] = saved_doors
            manifest['chapter2_door_quests'] = quests
        write_json(base_dir / 'fixed_saves.json', fixtures)
        write_json(manifest_path, manifest)
        print('RESULT room_snapshot_check UPDATED %d rooms at %s in %.1fs' %
              (sum(1 for v in captured.values() if v is not None), commit[:12], time.time() - started))
        return 0

    total = sum(counts.values())
    blocking = counts['FAIL'] + door_counts['FAIL']
    warnings = counts['REPORT'] + door_counts['REPORT']
    status = 'FAIL' if blocking else ('WARN' if warnings else 'PASS')
    door_total = sum(door_counts.values())
    print('DOORS chapter2: %d buildings, %d PASS, %d WARN, %d FAIL%s' %
          (door_total, door_counts['PASS'], door_counts['REPORT'], door_counts['FAIL'],
           ' (skipped)' if not door_total else ''), flush=True)
    print('RESULT room_snapshot_check %s: %d rooms, %d PASS, %d WARN, %d FAIL; baseline %s; %.1fs' %
          (status, total, counts['PASS'], counts['REPORT'], counts['FAIL'],
           str(manifest.get('approved_commit', 'unknown'))[:12], time.time() - started), flush=True)
    if args.json:
        write_json(args.json, {
            'complete': True,
            'rooms': counts,
            'doors': door_counts,
            'groups': grouped,
            'group_passes': group_passes,
            'door_results': [{'check': label, 'errors': errors} for label, errors in args.door_results],
            'seconds': round(time.time() - started, 2),
        })
    if total + door_total == 0:
        print('FAIL room snapshots: no rooms were checked')
        return 1
    return 1 if blocking else 0


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--site', default=REPO, help='Game checkout to load (default: this repository)')
    parser.add_argument('--baselines', default=DEFAULT_BASELINES, help='Baseline directory')
    parser.add_argument('--rooms', help='Comma-separated room ids to check or re-approve')
    parser.add_argument('--chapter', choices=['all', '1', '2'], default='all', help='1 = Chapter 1 and shared; 2 = later chapters')
    parser.add_argument('--update-baselines', action='store_true', help='Approve current screenshots as new baselines')
    parser.add_argument('--skip-chapter2', action='store_true', help='Skip Chapter 2 rooms and building doors')
    parser.add_argument('--chapter2-mode', choices=['auto', 'block', 'report'], default='auto',
                        help='auto = classify the current change; block or report = override for this run')
    parser.add_argument('--base', help='Compare this checkout against a specific base commit for Chapter 2 policy')
    parser.add_argument('--no-doors', action='store_true', help='Skip Chapter 2 building door traversal')
    parser.add_argument('--doors-only', action='store_true', help='Run only Chapter 2 building door traversal')
    parser.add_argument('--walk-in', action='store_true', help='Real-tap walk-in check across Ch1 and Ch2 interiors')
    parser.add_argument('--json', help='Write a machine-readable text report')
    parser.add_argument('--verbose', action='store_true')
    args = parser.parse_args(argv)
    if args.doors_only and (args.no_doors or args.chapter == '1' or args.skip_chapter2):
        parser.error('--doors-only cannot be combined with --no-doors, --chapter 1, or --skip-chapter2')
    if args.doors_only and args.update_baselines:
        parser.error('--doors-only cannot update baselines')
    lock_path = os.path.join(tempfile.gettempdir(), 'ffd-room-snapshot-browser.lock')
    with open(lock_path, 'w') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        try:
            return asyncio.run(run(args))
        except Exception as exc:
            print('FAIL room_snapshot_check: %s: %s' % (type(exc).__name__, exc), flush=True)
            return 1


if __name__ == '__main__':
    sys.exit(main())
