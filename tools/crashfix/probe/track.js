(()=>{ if(window.__mt) return; const M=window.__mt={cv:[],img:[],bm:[],err:[]};
 const ce=Document.prototype.createElement;
 Document.prototype.createElement=function(t){const e=ce.apply(this,arguments); const n=String(t).toLowerCase();
   if(n==='canvas'){ let st=''; try{st=(new Error().stack||'').split('\n').slice(2,4).join('|').replace(/http[^ )]*index.html/g,'')}catch(x){} M.cv.push([new WeakRef(e),st]); }
   else if(n==='img') M.img.push(new WeakRef(e)); return e};
 const I=window.Image; window.Image=function(w,h){const e=new I(w,h); M.img.push(new WeakRef(e)); return e}; window.Image.prototype=I.prototype;
 if(window.createImageBitmap){const cib=window.createImageBitmap; window.createImageBitmap=function(){return cib.apply(window,arguments).then(b=>{M.bm.push(new WeakRef(b));return b})}}
 const sd=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src'); M.src={};
 Object.defineProperty(HTMLImageElement.prototype,'src',{get:sd.get,configurable:true,set:function(v){ try{ const k=String(v).startsWith('data:')?('data#'+String(v).length+'#'+String(v).slice(-24)):String(v).replace(/^https?:\/\/[^/]+\//,''); if(!M.src[k]){ M.src[k]=(new Error().stack||'').split('\n').slice(2,5).join('|').replace(/http[^ )]*index.html/g,'').slice(0,240) } }catch(e){} return sd.set.call(this,v)}});
 M.ab=[];
 const BAC=window.BaseAudioContext||window.AudioContext; if(BAC&&BAC.prototype.decodeAudioData){ const dad=BAC.prototype.decodeAudioData;
   BAC.prototype.decodeAudioData=function(buf,ok,bad){ const st=(new Error().stack||'').split('\n').slice(2,5).join('|').replace(/http[^ )]*index.html/g,'').slice(0,200); const n=buf&&buf.byteLength;
     const wrap=b=>{ try{ M.ab.push([new WeakRef(b),st,n]) }catch(e){} return b };
     const p=dad.call(this,buf,ok?function(b){wrap(b);ok(b)}:undefined,bad); if(p&&p.then) return p.then(wrap); return p } }
 window.__absnap=function(){ let tot=0,n=0; const by={}; M.ab=M.ab.filter(r=>{const b=r[0].deref(); if(!b)return false; const sz=b.length*b.numberOfChannels*4; tot+=sz; n++; const k=r[1].split('|')[0]; by[k]=(by[k]||[0,0]); by[k][0]++; by[k][1]+=sz; return true});
   const big=M.ab.map(r=>{const b=r[0].deref(); return b?[Math.round(b.duration*10)/10,b.numberOfChannels,b.sampleRate,Math.round(b.length*b.numberOfChannels*4/1e5)/10,r[2],r[1].slice(0,120)]:null}).filter(Boolean).sort((a,b)=>b[3]-a[3]).slice(0,15);
   return {n,MB:Math.round(tot/1e5)/10,by:Object.entries(by).map(e=>[e[0],e[1][0],Math.round(e[1][1]/1e5)/10]),big} };
 window.addEventListener('error',e=>M.err.push('err:'+e.message));
 window.addEventListener('unhandledrejection',e=>M.err.push('rej:'+String(e.reason&&e.reason.stack||e.reason).slice(0,300)));
 window.__msnap=function(top){ const seen=new Set(); let cvN=0,cvB=0,cvDom=0,cvBig=[]; const bySt={};
   const add=(c,st)=>{ if(seen.has(c))return; seen.add(c); const b=c.width*c.height*4; if(!b)return; cvN++; cvB+=b; if(c.isConnected)cvDom++; const k=st||'dom'; bySt[k]=(bySt[k]||0)+b; if(b>4e6) cvBig.push([c.width,c.height,c.isConnected?1:0,(st||'').slice(0,160)]) };
   M.cv=M.cv.filter(r=>{const c=r[0].deref(); if(!c)return false; add(c,r[1]); return true});
   document.querySelectorAll('canvas').forEach(c=>add(c,''));
   let imN=0,imB=0; const iseen=new Set();
   const addi=i=>{ if(iseen.has(i))return; iseen.add(i); if(i.complete&&i.naturalWidth){imN++; imB+=i.naturalWidth*i.naturalHeight*4} };
   M.img=M.img.filter(r=>{const i=r.deref(); if(!i)return false; addi(i); return true}); document.querySelectorAll('img').forEach(addi);
   let bmN=0,bmB=0; M.bm=M.bm.filter(r=>{const b=r.deref(); if(!b)return false; if(b.width){bmN++; bmB+=b.width*b.height*4} return true});
   let bg=0; try{ /* css bg images not counted */ }catch(e){}
   const st=Object.entries(bySt).sort((a,b)=>b[1]-a[1]).slice(0,top||8).map(e=>[Math.round(e[1]/1e6),e[0].slice(0,200)]);
   cvBig.sort((a,b)=>b[0]*b[1]-a[0]*a[1]);
   return {cvN,cvMB:+(cvB/1e6).toFixed(1),cvDom,imN,imMB:+(imB/1e6).toFixed(1),bmN,bmMB:+(bmB/1e6).toFixed(1),big:cvBig.slice(0,12),bySt:st,heap:performance.memory?Math.round(performance.memory.usedJSHeapSize/1e6):null,err:M.err.slice(-5),nerr:M.err.length} };
})();
