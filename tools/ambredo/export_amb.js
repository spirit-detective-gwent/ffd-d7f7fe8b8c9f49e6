/* ambredo/export_amb.js (peval.py, env EVAL_OUT): every sampled frame of the AMB2 ambush takedowns as TWO separate figures at their own sprite-sheet scale, like
 * tools/move_check/export_frames.js does for the Alley Cats: the hero (cel rig, 235 px figure in a 272 cell) and the enemy (his own art via the FFF_SPV puppet / lie sheet,
 * 1 sheet px = SPH*k/256). window.__MVS = 'RYOB,RYOF,AOIB,AOIF', window.__STEP = frame step (default 1). Result: [[name, dataURL], ...] (KO versions, side view). */
(function(){ window.__res=null; window.FFF_SPV_NOSH=1; var F=FFF_AMB2.rig(), TD=FFF_TD3, q=window.__q, rk=(W.ryo&&W.ryo.k)||1, out=[], step=window.__STEP||1;
 var SIDE={RYOB:'back',AOIB:'back',RYOF:'front',AOIF:'front'}, AA0=Math.PI/2+0.38, AR0=Math.PI/2-0.3;
 function crop(c,name){var g=c.getContext('2d'),W=c.width,H=c.height,d=g.getImageData(0,0,W,H).data,x0=1e9,x1=-1,y0=1e9,y1=-1;for(var y=0;y<H;y++)for(var x=0;x<W;x++)if(d[(y*W+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<0){out.push([name,null]);return;}var m=14,o=document.createElement('canvas');o.width=x1-x0+1+2*m;o.height=y1-y0+1+2*m;o.getContext('2d').drawImage(c,x0,y0,x1-x0+1,y1-y0+1,m,m,x1-x0+1,y1-y0+1);out.push([name,o.toDataURL('image/png')]);}
 (async function(){ var mvs=(window.__MVS||'RYOB,RYOF,AOIB,AOIF').split(',');
  for(var i=0;i<mvs.length;i++){ var mv=mvs[i], M=F.AMB2[mv], ME=/^AOI/.test(mv)?'AOI':'RYO', vic=TD.vicOf(q.id), VKn=(window.FFF_SPV_OLN=1,FFF_SPV.begin)(F,q,vic,SIDE[mv],'side',false); await new Promise(function(r){setTimeout(r,400)});
   var K=SPH*rk*(235/272)/TD.hOf(ME),__hs=(function(R0){R0.HSC={};R0.HSC[ME]=R0.heroScale?R0.heroScale(ME,rk,K,TD.hOf(ME)):1;return R0.HSC[ME];})(TD.rig()), N=M.N||M.NK||60, GAP=70/K;
   for(var f=0;f<=N+1e-6;f+=step){ var S=M.state(f,VKn,{vx:190,gy:186,view:'side',gap:GAP,fly:1},K,true),a=S.list[0],v=S.list[1]; if(M.pupOn) FFF_SPV.tick(f,S,M.mood?M.mood(f):null); else FFF_SPV.tick(f,S);
    var fa=window.__HFA||(window.__HFA=(function(){try{var bs=parseFloat(getComputedStyle(W.ryo.el).backgroundSize);return bs>0?1664/bs:272/(SPH*rk);}catch(e){return 272/(SPH*rk);}})()) /* @@HEROSIZE v5: sheet px per game px = the walk sheet's width (1664) over its in-game background-size, so a hero at his in-game size exports at the original sheet's scale (the old 272/SPH assumed the cell was SPH px tall; in game it is 91.4) */, c=document.createElement('canvas'); c.width=900; c.height=700; var g=c.getContext('2d'); g.setTransform(fa,0,0,fa,450-a.o.cx*fa,560-a.o.gy*fa); F.use(a.who); F.figure(g,JSON.parse(JSON.stringify(a.P)),{A:a.o.A!=null?a.o.A:(ME==='AOI'?AA0:AR0),cx:a.o.cx,gy:a.o.gy,k:a.o.k||K,pitch:0});
    crop(c,(ME==='AOI'?'aoi':'ryo')+'_amb_'+mv+'_f'+f.toFixed(1));
    var fv=256/(SPH*rk), c2=document.createElement('canvas'); c2.width=900; c2.height=700; var g2=c2.getContext('2d'); g2.setTransform(fv,0,0,fv,450-v.o.cx*fv,560-v.o.gy*fv); F.use(VKn); F.figure(g2,JSON.parse(JSON.stringify(v.P)),{A:v.o.A!=null?v.o.A:(ME==='AOI'?AA0:AR0),cx:v.o.cx,gy:v.o.gy,k:v.o.k||K,pitch:0});
    crop(c2,q.id+'_amb_'+mv+'_f'+f.toFixed(1)); } }
  window.__res=JSON.stringify(out);})();
 return 'WAIT';})()
