/* move_check/export_frames.js (cslab.py x EVAL): renders every sampled frame of one move as TWO separate figures at their OWN sprite-sheet scale:
 * the hero (cel rig, sheet scale: 235 px figure in a 272 cell) and the enemy (his own art via the FFF_SPV puppet / lie sheet, 1 sheet px = SPH*k/256).
 * window.__MV = move key (CSAB, CSAF, CSRB, CSRF, AOI, RYO = the Alley Cats), window.__LOOK = enemy key, window.__STEP = frame step. Result: [[name, dataURL], ...] */
(function(){ window.__res=null; var AA0=Math.PI/2+0.38,AR0=Math.PI/2-0.3; function aA(a,S){return a.A!=null?a.A:S.A!=null?S.A:(a.who==='AOI'?AA0:AR0);} function vA(v,a,S){return v.o.A!=null?v.o.A:aA(a,S);} window.FFF_SPV_NOSH=1; var TD=FFF_TD3, F=TD.rig(), mv=window.__MV, key=window.__LOOK||'bully1', step=window.__STEP||2, rk=(W.ryo&&W.ryo.k)||1;
 var q={id:key,s:{k:rk,x:0,y:0}}, P=F.TD2[mv], cs=/^CS/.test(mv), ME=cs?(mv.charAt(2)==='A'?'AOI':'RYO'):mv, B=FFF_BODY.of(q), vic=cs?TD.csVic(q,mv):TD.vicOf(key);
 var K=SPH*rk*(235/272)/TD.hOf(ME), SO=cs?{vx:210,gy:186,ak:1,vk:SPH*rk*B.ff/TD.hOf(vic)/K,lift:B.lift,girth:B.girth}:{vx:210,gy:186,ak:1}, out=[];
 function crop(c,name){var g=c.getContext('2d'),W=c.width,H=c.height,d=g.getImageData(0,0,W,H).data,x0=1e9,x1=-1,y0=1e9,y1=-1;for(var y=0;y<H;y++)for(var x=0;x<W;x++)if(d[(y*W+x)*4+3]>8){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
  if(x1<0){out.push([name,null]);return;}var m=14,o=document.createElement('canvas');o.width=x1-x0+1+2*m;o.height=y1-y0+1+2*m;o.getContext('2d').drawImage(c,x0,y0,x1-x0+1,y1-y0+1,m,m,x1-x0+1,y1-y0+1);out.push([name,o.toDataURL('image/png')]);}
 (async function(){ var VKn=FFF_SPV.begin(F,q,vic,cs?(P.side||'back'):'back','side',false);if(FFF_SPV.setMove)FFF_SPV.setMove(F,P); await new Promise(function(r){setTimeout(r,400)}); P._c=null;
  var start=cs?0:(mv==='AOI'?30:0), end=P.N-1; if(window.__F0!=null)start=window.__F0; if(window.__F1!=null)end=Math.min(end,window.__F1); /* optional frame range (quick re-checks) */
  for(var f=start;f<=end+1e-6;f+=step){ var S=P.state(f,vic,SO,K),a=S.list[0],v=S.list[1]; FFF_SPV.tick(f,S,P.mood?P.mood(f):null);
   var fa=272/(SPH*rk), c=document.createElement('canvas'); c.width=900; c.height=700; var g=c.getContext('2d'); g.setTransform(fa,0,0,fa,450-a.o.cx*fa,560-a.o.gy*fa); F.use(a.who); F.figure(g,JSON.parse(JSON.stringify(a.P)),{A:aA(a,S),cx:a.o.cx,gy:a.o.gy,k:K,pitch:0});
   crop(c,(ME==='AOI'?'aoi':'ryo')+'_mc_'+mv+'_f'+f.toFixed(1));
   var fv=256/(SPH*rk), c2=document.createElement('canvas'); c2.width=900; c2.height=700; var g2=c2.getContext('2d'); g2.setTransform(fv,0,0,fv,450-v.o.cx*fv,560-v.o.gy*fv); F.use(VKn); F.figure(g2,JSON.parse(JSON.stringify(v.P)),{A:vA(v,a,S),cx:v.o.cx,gy:v.o.gy,k:v.o.k,pitch:0});
   crop(c2,key+'_mc_'+mv+'_f'+f.toFixed(1)); }
  window.__res=JSON.stringify(out);})();
 return 'WAIT';})()
