(() => {
const WB=FFF_U1_WBRIDGE,W=WB.W;
const T=window.__test={frames:[],events:[],timeline:[],fails:{},music:[],sounds:[],taps:[],audio:{stampPeak:0,mixPeak:0,duckMin:1},hud:[],img:{}};
const now=()=>performance.now();
let frame=0,lastTs=-1;
const raf=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=function(cb){return raf(function(ts){if(ts!==lastTs){lastTs=ts;frame++;}return cb(ts);});};
function fail(cat,msg,extra){if(!T.fails[cat])T.fails[cat]=[];if(T.fails[cat].length<12)T.fails[cat].push({frame:frame,t:Math.round(now()),msg:msg,extra:extra});T.failCounts=T.failCounts||{};T.failCounts[cat]=(T.failCounts[cat]||0)+1;}
T.fail=fail;
function rect(e){if(!e||!e.isConnected)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(v=>Math.round(v*10)/10);}
function overlap(a,b){if(!a||!b)return false;return Math.min(a[2],b[2])-Math.max(a[0],b[0])>1&&Math.min(a[3],b[3])-Math.max(a[1],b[1])>1;}
function hero(who){
 const s=WB.actorSp(who);if(!s||!s.el)return null;
 const e=s.el,cs=getComputedStyle(e),bg=e.style.backgroundImage||'';
 const win=bg.includes('_u1win');
 const bs=(e.style.backgroundSize||'').split(' '),bp=(e.style.backgroundPosition||'').split(' ');
 return {pos:[s.x,s.y],rect:rect(e),bg:bg,win:win,
 row:win?Math.round(-parseFloat(bp[1])/(parseFloat(bs[1])/5)):null,
 col:win?Math.round(-parseFloat(bp[0])/(parseFloat(bs[0])/4))+1:null,
 dir:s.dir,visible:e.isConnected&&cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>.01,
 bp:e.style.backgroundPosition};
}
function poses(){const p={};for(const w of ['ryo','aoi']){const h=hero(w);p[w]=h&&h.win?[h.row,h.col]:null;}return p;}
T.poses=poses;

window.addEventListener('u1win:stamp-impact',e=>{
 const le=document.querySelector('.wlie'),wv=document.getElementById('wv');
 T.impact={frame,t:now(),detail:e.detail,poses:poses(),enemyOpacity:le?+getComputedStyle(le).opacity:null,
 cam:[W.cam.x,W.cam.y,W.S],scale:wv.style.scale};
 T.events.push({type:'impact',frame,t:now()});
});
window.addEventListener('u1win:drift-start',()=>{
 const r=document.getElementById('u1WinRes');
 T.drift={frame,t:now(),poses:poses(),cam:[W.cam.x,W.cam.y,W.S],
 rewards:r?[...r.querySelectorAll('.u1val')].map(e=>e.textContent):null};
});

const grade=FFF_U1_GRADE,start=grade.start;
grade.start=function(opt){
 const o=Object.assign({},opt);
 if(opt.onTimeline)o.onTimeline=function(rel){
   const ret=opt.onTimeline.apply(this,arguments);
   T.rel=rel;
   if(rel>=0&&!T.stamp)T.stamp={frame,t:now(),rel,poses:poses()};
   T.timeline.push([frame,Math.round(rel*100)/100,poses(),now()]);
   return ret;
 };
 if(opt.onImpact)o.onImpact=function(info){
   const ret=opt.onImpact.apply(this,arguments);
   // Read the finished state of this rendered frame, after the impact callback.
   if(T.impact)T.impact.poses=poses();
   if(T.timeline.length)T.timeline[T.timeline.length-1][2]=poses();
   return ret;
 };
 T.gradeOption={grade:opt.grade,hero:opt.hero,leadMs:opt.leadMs};
 return start.call(this,o);
};

const imgs={};
function loadImage(bg){
 const m=/url\(["']?(.*?)["']?\)/.exec(bg||'');
 if(!m)return null;
 const u=m[1];
 if(!imgs[u]){const im=new Image();im.src=u;imgs[u]=im;}
 return imgs[u];
}

// Measure actual final output, including both the stamp and other audio.
const ctxA=AUDIO.st&&AUDIO.st.ctx;
if(ctxA){
 try{
  const proc=ctxA.createScriptProcessor(512,2,2),zero=ctxA.createGain();zero.gain.value=0;
  const connect=AudioNode.prototype.connect,disconnect=AudioNode.prototype.disconnect;
  connect.call(proc,zero);connect.call(zero,ctxA.destination);
  const tapped=new Set();
  function tap(n){
   if(n===proc||n===zero||n.context!==ctxA||tapped.has(n))return;
   tapped.add(n);connect.call(n,proc);
   if(T.meter)connect.call(n,T.meter);
  }
  AudioNode.prototype.connect=function(dest,...args){
   const r=connect.call(this,dest,...args);
   if(dest===ctxA.destination)tap(this);
   return r;
  };
  AudioNode.prototype.disconnect=function(...args){
   if(tapped.has(this)){
    if(args.length===0||args[0]===ctxA.destination){
      try{disconnect.call(this,proc);}catch(e){}
       try{if(T.meter)disconnect.call(this,T.meter);}catch(e){}
      tapped.delete(this);
    }
   }
   return disconnect.apply(this,args);
  };
  // The current final output is discovered below if it was connected before this hook.
  const out=AUDIO.st.out;
  T.audio.initialOut=!!out;
  proc.onaudioprocess=e=>{
   if(!T.audio.active)return;
   let p=0;
   for(let c=0;c<e.inputBuffer.numberOfChannels;c++){const d=e.inputBuffer.getChannelData(c);for(let i=0;i<d.length;i++)p=Math.max(p,Math.abs(d[i]));}
   T.audio.mixPeak=Math.max(T.audio.mixPeak,p);
   T.audio.blocks=(T.audio.blocks||0)+1;
  };

   T.installMeter=async()=>{
     function meterWorker(){
       class WinTestMeter extends AudioWorkletProcessor{
         constructor(){
           super();this.on=false;this.peak=0;this.blocks=0;
           this.port.onmessage=e=>{
             if(e.data==='start'){this.on=true;this.peak=0;this.blocks=0;}
             else {this.on=false;this.port.postMessage({peak:this.peak,blocks:this.blocks,done:true});}
           };
         }
         process(inputs,outputs){
           const input=inputs[0]||[];
           if(this.on){
             this.blocks++;
             for(const ch of input)for(let i=0;i<ch.length;i++)this.peak=Math.max(this.peak,Math.abs(ch[i]));
           }
           for(const ch of outputs[0]||[])ch.fill(0);
           return true;
         }
       }
       registerProcessor('win-test-meter',WinTestMeter);
     }
     const url=URL.createObjectURL(new Blob(['('+meterWorker.toString()+')();'],{type:'application/javascript'}));
     await ctxA.audioWorklet.addModule(url);
     URL.revokeObjectURL(url);
     const m=new AudioWorkletNode(ctxA,'win-test-meter',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2],channelCount:2,channelCountMode:'explicit'});
     m.__testTap=true;
     T.meter=m;
     m.port.onmessage=e=>{T.audio.meter=e.data;};
     for(const n of tapped)connect.call(n,m);
     connect.call(m,ctxA.destination);
   };
   window.__tapAudio=tap;
 }catch(e){T.audio.error=String(e);}
}
window.__testAudioConnection=function(n,d,args){
 if(!T.started)return;
 const isWorklet=window.AudioWorkletNode&&d instanceof AudioWorkletNode&&args[1]===1;
 const isFallback=d instanceof GainNode&&d.channelCountMode==='explicit';
 if(!isWorklet&&!isFallback)return;
 T.audio.active=true;
 if(T.meter)T.meter.port.postMessage('start');
 T.audio.start=now();
 T.audio.mixer=isWorklet?'worklet':'fallback';
 T.audio.stampEnd=now()+1800;
};
const bs=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(...args){
 const r=bs.apply(this,args);
 if(T.started&&this.buffer){
   const b=this.buffer;
   if(T.audio.active && !T.audio.sourcePeak){
     let p=0;
     for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++)p=Math.max(p,Math.abs(d[i]));}
     T.audio.sourcePeak=p;
     T.audio.sourceDuration=b.duration;
   }
   this.addEventListener('ended',()=>{
     if(T.audio.active&&T.audio.sourceDuration===this.buffer.duration){
       setTimeout(()=>{T.audio.active=false;},40);
     }
   });
 }
 return r;
};
function TTTActive(){return !!T.started;}

// Track letter drawing. The letter artwork is 300 x 310 units (600 x 620 px).
const draw=CanvasRenderingContext2D.prototype.drawImage;
T.letters={count:0,clipped:0};
CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
 const ret=draw.call(this,img,...args);
 try{
  if(this.canvas&&this.canvas.id==='u1GradeFx'&&img&&img.width===600&&img.height===620){
   const m=this.getTransform(),c=this.canvas;
   if(!img.__bb){
     const d=img.getContext('2d').getImageData(0,0,img.width,img.height).data;
     let x0=img.width,y0=img.height,x1=0,y1=0;
     for(let y=0;y<img.height;y++)for(let x=0;x<img.width;x++)if(d[(y*img.width+x)*4+3]>80){x0=Math.min(x0,x);x1=Math.max(x1,x+1);y0=Math.min(y0,y);y1=Math.max(y1,y+1);}
     img.__bb=[x0,y0,x1,y1];
   }
   const b=img.__bb,[dx,dy,dw,dh]=args;
   const pts=[[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]].map(p=>{
     const x=dx+p[0]/img.width*dw,y=dy+p[1]/img.height*dh;
     return [(m.a*x+m.c*y+m.e)/c.width*innerWidth,(m.b*x+m.d*y+m.f)/c.height*innerHeight];
   });
   const box=[Math.min(...pts.map(p=>p[0])),Math.min(...pts.map(p=>p[1])),Math.max(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[1]))];
   const top=+(c.dataset.bandTop||0),bottom=+(c.dataset.bandBottom||innerHeight);
   // The rotated corners of a bounding box can extend slightly beyond the actual rotated letter.
   // Check actual corner points only; alpha is measured on the same transformed artwork below if needed.
   T.letters.count++;
   if(box[0]<-1||box[2]>innerWidth+1||box[1]<top-1||box[3]>bottom+1){
     T.letters.clipped++;
     T.letters.samples=T.letters.samples||[];
     if(T.letters.samples.length<15)T.letters.samples.push({frame,box:box.map(v=>Math.round(v)),top,bottom,alpha:this.globalAlpha});
   }
  }
 }catch(e){T.letterError=String(e);}
 return ret;
};

const au=AUDIO,om=au.music;
if(om)au.music=function(...args){if(TTTActive())T.music.push(String(args[0]));return om.apply(this,args);};
const op=au.play;
au.play=function(...args){if(TTTActive())T.sounds.push(String(args[0]));return op.apply(this,args);};

let seen=false,prev=null;
function sample(){
 const st=FFF_U1_WIN.state();
 if(st.active){
  if(!seen){
   seen=true;T.started=true;
   T.start={frame,t:now(),pos:[W.ryo.x,W.ryo.y]};
   T.save=[WB.SAVE.items|0,WB.SAVE.ess|0];
   // Discover elements that may implement Ryo's eye blink.
   T.decor=[...document.querySelectorAll('[class*="eye" i],[id*="eye" i],[class*="blink" i],[id*="blink" i],[class*="lid" i]')].slice(0,30).map(e=>({id:e.id,cls:String(e.className),html:e.outerHTML.slice(0,300)}));
   T.ryoChildren=WB.actorSp('ryo').el.outerHTML.slice(0,1800);
   T.hudElements=[...document.querySelectorAll('#world *')].filter(e=>!e.closest('#wv')).map(e=>{
      const r=e.getBoundingClientRect(),cs=getComputedStyle(e);
      return {tag:e.tagName,id:e.id,cls:String(e.className),rect:[r.left,r.top,r.width,r.height].map(Math.round),bg:cs.backgroundImage.slice(0,160),anim:cs.animationName};
   }).filter(e=>e.rect[0]<110&&e.rect[1]<110&&e.rect[2]>0);
   T.portrait=document.elementsFromPoint(45,45).map(e=>({id:e.id,cls:String(e.className),html:e.outerHTML.slice(0,700)}));
  }
  const g=document.getElementById('game'),le=document.querySelector('.wlie'),cv=document.getElementById('u1GradeFx');
  const b=document.querySelector('#wcomment.u1winbub'),res=document.getElementById('u1WinRes'),wv=document.getElementById('wv');
  const gc=g?getComputedStyle(g):null;
  const onMap=!g||gc.display==='none'||+gc.opacity<.01||!g.classList.contains('on');
  const f={frame,t:Math.round(now()),onMap,cam:[W.cam.x,W.cam.y,W.S],busy:!!W.busy,hold:!!W.u1WinHold,
   fx:wv?[parseFloat(wv.style.scale||'1')||1,wv.style.translate||'']:[1,''],
   ryo:hero('ryo'),aoi:hero('aoi'),enemy:le?rect(le):null,enemyOpacity:le?+getComputedStyle(le).opacity:null,
   music:AUDIO.st?String(AUDIO.st.track||'')+'/'+String(AUDIO.st.want||''):'',rel:T.rel==null?null:T.rel};
  if(onMap){
   for(const who of ['ryo','aoi']){
    const h=f[who];
    if(!h||!h.visible||!h.rect||h.rect[2]<=h.rect[0]){fail('sprites',who+' missing',h);continue;}
    const im=loadImage(h.bg);
    if(!im)fail('sprites',who+' has no sprite image',h);
    else if(im.complete&&!im.naturalWidth)fail('sprites',who+' image failed',h.bg);
    if(h.dir!==0&&h.dir!==3)fail('facing',who+' side-facing direction '+h.dir,h);
    if(!h.win){
      const sp=WB.actorSp(who),e=sp.el;
      const bs=parseFloat(e.style.backgroundSize.split(' ')[1]||0),bp=parseFloat(e.style.backgroundPosition.split(' ')[1]||0);
      if(bs>0){const row=Math.floor(((-bp/bs)*4)+.05);if(row!==0&&row!==3)fail('facing',who+' displayed side-facing row '+row,h);}
    }else if(h.col<1||h.col>4||h.row<0||h.row>4)fail('sprites',who+' invalid pose frame',h);
   }
  }
  if(!f.busy||!f.hold)fail('input','input unlocked before win scene ended',{busy:f.busy,hold:f.hold});
  if(/victory/i.test(f.music))fail('music','victory music',f.music);
  if(b){
   const name=b.querySelector('.name')?.textContent||'',target=name==='RYO'?WB.actorSp('ryo').el:name==='AOI'?WB.actorSp('aoi').el:le;
   const br=rect(b),tr=rect(target);
   f.bubble={name,rect:br,target:tr};
   if(!br||!tr||br[0]<0||br[1]<0||br[2]>innerWidth+1||br[3]>innerHeight+1)fail('bubbles','bubble or speaker outside screen',f.bubble);
   else{
    const cx=tr&&((tr[0]+tr[2])/2);
    if(!(br[0]<=tr[2]&&br[2]>=tr[0]&&br[3]<=tr[1]+8&&tr[1]-br[3]<=55))fail('bubbles','bubble not directly above '+name,f.bubble);
   }
  }
  if(cv&&cv.style.display!=='none'&&+getComputedStyle(cv).opacity>.01&&cv.dataset.bandTop!=null){
   // Read a narrow row across potentially overlapping objects; use full scan every third frame on small areas.
   const dpr=cv.width/innerWidth,top=+cv.dataset.bandTop,bottom=+cv.dataset.bandBottom;
   f.gradeBand=[top,bottom,cv.dataset.band];
   const obstacles=[];
   if(le&&f.enemyOpacity>.01){obstacles.push(['enemy',rect(le)]);(le.ambSh||[]).forEach(sh=>obstacles.push(['enemy shadow',rect(sh)]));}
   if(b)obstacles.push(['bubble',rect(b)]);
   if(frame%3===0||!T.gradePixels){
    let pixels=0;
    for(const [label,r] of obstacles){
     if(!r)continue;
     const y0=Math.max(0,Math.ceil(Math.max(top,r[1])*dpr)),y1=Math.min(cv.height,Math.floor(Math.min(bottom,r[3])*dpr));
     const x0=Math.max(0,Math.ceil(r[0]*dpr)),x1=Math.min(cv.width,Math.floor(r[2]*dpr));
     if(x1>x0&&y1>y0){
      const d=cv.getContext('2d').getImageData(x0,y0,x1-x0,y1-y0).data;
      let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>40)n++;
      if(n>0)fail('overlap','stamp overlaps '+label,{band:[top,bottom],rect:r,pixels:n});
     }
    }
   }
  }
  if(res){
   const rr=rect(res);
   f.res={rect:rr,opacity:+getComputedStyle(res).opacity,rows:[...res.querySelectorAll('.u1row')].map(row=>{
    const v=row.querySelector('.u1val'),cs=getComputedStyle(row),vc=getComputedStyle(v);
    return {text:v.textContent,value:parseInt(v.textContent.replace(/[^\d-]/g,''),10),opacity:+cs.opacity,font:parseFloat(vc.fontSize),rect:rect(v)};
   })};
   if(!res.classList.contains('out')){
    for(const row of f.res.rows)if(row.opacity>.8){
      const r=row.rect;
      if(row.font<20||r[0]<0||r[1]<0||r[2]>innerWidth||r[3]>innerHeight)fail('rewards','reward unreadable or outside screen',row);
      if(f.gradeBand&&overlap([rr[0],r[1],rr[2],r[3]],[0,f.gradeBand[0],innerWidth,f.gradeBand[1]])){
        // Compare reward against actual grade pixels.
        if(cv&&frame%3===0){
         const dpr=cv.width/innerWidth,x=Math.max(0,Math.floor(r[0]*dpr)),y=Math.max(0,Math.floor(r[1]*dpr));
         const w=Math.min(cv.width-x,Math.ceil((r[2]-r[0])*dpr)),h=Math.min(cv.height-y,Math.ceil((r[3]-r[1])*dpr));
         if(w>0&&h>0){const d=cv.getContext('2d').getImageData(x,y,w,h).data;let n=0;for(let i=3;i<d.length;i+=16)if(d[i]>100)n++;if(n>5)fail('rewards','stamp covers reward text',row);}
        }
      }
    }
   }
  }
  // Capture HUD portrait changes as a candidate for blinking.
  const port=document.querySelector('#wface,#wport,#wavatar,#whudFace,.wface,.wavatar,.hudface');
  const signs=[...document.querySelectorAll('[class*="eye" i],[id*="eye" i],[class*="blink" i],[id*="blink" i]')].map(e=>e.id+'.'+e.className+'|'+e.getAttribute('style')+'|'+getComputedStyle(e).backgroundPosition).join(';');
  if(signs&&T.hud[T.hud.length-1]?.v!==signs)T.hud.push({t:f.t,v:signs});
  T.frames.push(f);
  prev=f;
 }else if(seen&&!T.end){
  T.end={frame,t:now(),pos:[W.ryo.x,W.ryo.y],busy:!!W.busy,hold:!!W.u1WinHold,save:[WB.SAVE.items|0,WB.SAVE.ess|0]};
  setTimeout(()=>{T.audio.active=false;},300);
 }
 raf(sample);
}
raf(sample);
})();