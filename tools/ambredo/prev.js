/* ambredo/prev.js (peval.py): a quick review strip of one AMB2 move: window.__MV, window.__FS = [f, ...]; both figures on one canvas per frame (side view, KO),
 * enemy first then the hero, labelled; window.__ZM = zoom (2). Result: dataURL of the strip. */
(function(){ window.__res=null; window.FFF_SPV_NOSH=0; var F=FFF_AMB2.rig(), TD=FFF_TD3, q=window.__q, rk=(W.ryo&&W.ryo.k)||1, mv=window.__MV, fs=window.__FS, Z=window.__ZM||2;
 var SIDE={RYOB:'back',AOIB:'back',RYOF:'front',AOIF:'front'}, AA0=Math.PI/2+0.38, AR0=Math.PI/2-0.3;
 (async function(){ var td=/^TD2\./.test(mv); if(td){F=TD.rig();} var M=td?F.TD2[mv.slice(4)]:F.AMB2[mv], ME=td?mv.slice(4):(/^AOI/.test(mv)?'AOI':'RYO'), vic=TD.vicOf(q.id), VKn=FFF_SPV.begin(F,q,vic,td?'back':SIDE[mv],'side',false); if(td){ if(FFF_SPV.setMove)FFF_SPV.setMove(F,M); M._c=null; } await new Promise(function(r){setTimeout(r,500)});
  var K=SPH*rk*(235/272)/TD.hOf(ME),__hs=(function(R0){R0.HSC={};R0.HSC[ME]=R0.heroScale?R0.heroScale(ME,rk,K,TD.hOf(ME)):1;return R0.HSC[ME];})(TD.rig()), GAP=70/K, CWd=300, CHt=200, out=document.createElement('canvas'); out.width=CWd*Z*fs.length; out.height=CHt*Z; var G=out.getContext('2d'); G.fillStyle='#dfe6d8'; G.fillRect(0,0,out.width,out.height);
  var fprev=-1;
  for(var i=0;i<fs.length;i++){ var f=fs[i];
   for(var ff=Math.max(0,Math.floor(f)-3); ff<f; ff+=0.5){ var S0=td?M.state(ff,vic,{vx:120,gy:170,ak:1},K):M.state(ff,VKn,{vx:120,gy:170,view:'side',gap:GAP,fly:1},K,true); if(td||M.pupOn) FFF_SPV.tick(ff,S0,M.mood?M.mood(ff):null); else FFF_SPV.tick(ff,S0); }
   var S=td?M.state(f,vic,{vx:120,gy:170,ak:1},K):M.state(f,VKn,{vx:120,gy:170,view:'side',gap:GAP,fly:1},K,true),a=S.list[0],v=S.list[1]; if(td||M.pupOn) FFF_SPV.tick(f,S,M.mood?M.mood(f):null); else FFF_SPV.tick(f,S);
   G.save(); G.translate(i*CWd*Z,0); G.scale(Z,Z); G.beginPath(); G.rect(0,0,CWd,CHt); G.clip(); G.strokeStyle='#999'; G.beginPath(); G.moveTo(0,170); G.lineTo(CWd,170); G.stroke();
   var vic1=function(){ F.use(VKn); F.figure(G,JSON.parse(JSON.stringify(v.P)),{A:v.o.A!=null?v.o.A:(a.o.A!=null?a.o.A:(S.A!=null?S.A:AR0)),cx:v.o.cx,gy:v.o.gy,k:v.o.k||K,pitch:0}); };
   var hero=function(){ if(M.paintHero) M.paintHero(G,a,K); else { F.use(a.who); F.figure(G,JSON.parse(JSON.stringify(a.P)),{A:a.o.A!=null?a.o.A:(a.A!=null?a.A:S.A!=null?S.A:(ME==='AOI'?AA0:AR0)),cx:a.o.cx,gy:a.o.gy,k:td?K:(a.o.k||K),pitch:0}); } };
   vic1(); hero(); G.fillStyle='#c00'; G.font='10px sans-serif'; G.fillText('f'+f,3,11); G.restore(); }
  window.__res=out.toDataURL('image/png');})();
 return 'WAIT';})()
