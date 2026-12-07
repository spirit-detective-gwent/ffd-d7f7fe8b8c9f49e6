(()=>{ const out=[]; const all=document.querySelectorAll('*'); let bgN=0; const bgs={};
 for(const e of all){ const cs=getComputedStyle(e); const r=e.getBoundingClientRect(); const bi=cs.backgroundImage;
   if(bi&&bi!=='none'){ bgN++; const k=bi.slice(0,60); bgs[k]=(bgs[k]||0)+1; }
   const area=e.offsetWidth*e.offsetHeight; const comp=(cs.transform!=='none'||cs.willChange!=='auto'||cs.filter!=='none'||cs.position==='fixed');
   if(area>390*844*1.5 && cs.display!=='none' && cs.visibility!=='hidden') out.push([e.tagName+'#'+e.id+'.'+String(e.className).slice(0,30),e.offsetWidth,e.offsetHeight,cs.transform.slice(0,40),cs.willChange,cs.filter.slice(0,30),bi.slice(0,50)]);
 }
 out.sort((a,b)=>b[1]*b[2]-a[1]*a[2]);
 return {n:all.length,bgN,big:out.slice(0,25),imgs:[...document.images].filter(i=>i.isConnected&&i.naturalWidth).map(i=>[i.naturalWidth,i.naturalHeight,(i.currentSrc||i.src).slice(0,40),i.offsetWidth,i.offsetHeight]).sort((a,b)=>b[0]*b[1]-a[0]*a[1]).slice(0,25)}
})()
