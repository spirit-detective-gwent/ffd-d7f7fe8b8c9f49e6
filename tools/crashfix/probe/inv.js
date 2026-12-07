(async()=>{ const M=window.__mt; const res={img:{},bg:{},cv:[],layers:[]};
 const key=s=>s.startsWith('data:')?('data#'+s.length+'#'+s.slice(-24)):s.replace(/^https?:\/\/[^/]+\//,'');
 (M?M.img:[]).forEach(r=>{const i=r.deref(); if(i&&i.complete&&i.naturalWidth){res.img[key(i.currentSrc||i.src)]=[i.naturalWidth,i.naturalHeight,i.isConnected?1:0]}});
 document.querySelectorAll('img').forEach(i=>{ if(i.complete&&i.naturalWidth) res.img[key(i.currentSrc||i.src)]=[i.naturalWidth,i.naturalHeight,1]});
 const urls=new Set();
 for(const e of document.querySelectorAll('*')){ const cs=getComputedStyle(e); const s=[cs.backgroundImage,getComputedStyle(e,'::before').backgroundImage,getComputedStyle(e,'::after').backgroundImage].join(' ');
   (s.match(/url\("([^"]+)"\)/g)||[]).forEach(u=>urls.add(u.slice(5,-2)));
   if(e.offsetWidth*e.offsetHeight>100000 && (cs.willChange!=='auto'||cs.filter!=='none'||cs.backdropFilter&&cs.backdropFilter!=='none'||cs.mixBlendMode!=='normal') && cs.display!=='none') res.layers.push([e.tagName+'#'+e.id+'.'+String(e.className).slice(0,40),e.offsetWidth,e.offsetHeight,cs.willChange,cs.filter.slice(0,40),(cs.backdropFilter||'').slice(0,20)]);
 }
 for(const u of urls){ await new Promise(r=>{const i=new Image(); i.onload=()=>{res.bg[key(u)]=[i.naturalWidth,i.naturalHeight];r()}; i.onerror=r; i.src=u; setTimeout(r,3000)}) }
 return res })()
