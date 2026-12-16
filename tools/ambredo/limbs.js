/* ambredo/limbs.js (peval.py): limb-length audit of the six ambush takedowns. For every frame (step window.__STEP, default 0.25) of the AMB2 moves
 * (RYOB, RYOF, AOIB, AOIF) and the Alley Cats (TD2.RYO, TD2.AOI), the hero's and the enemy skeleton's upper arm, forearm (elbow -> wrist), thigh and shin are measured in 3D
 * and divided by the build's own standing lengths (VARS[who].S: uarm, farm, thigh, shin). Result JSON: {move: {hero: {seg: [max, f]}, enemy: {...}, over: [[who, seg, f, ratio], ...]}} */
(function(){ window.__res=null; var step=window.__STEP||0.25, q=window.__q, rk=(W.ryo&&W.ryo.k)||1, res={}, LIM=window.__LIM||1.15;
 function d3(a,b){return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);}
 function jts(F,who,P){F.use(who);var Q=JSON.parse(JSON.stringify(P));F.grounded(Q);if(Q.air)Q.py+=Q.air;return F.joints(Q);}
 function meas(F,who,P,f,tag,R,Ao){ var S=F.VARS[who]&&F.VARS[who].S; if(!S)return; window.__IKX=[]; var J=jts(F,who,P), IKX=window.__IKX; window.__IKX=null; var m=R[tag]||(R[tag]={}), c=Math.cos(Ao), sn=Math.sin(Ao), d2=function(a,b){return Math.hypot((a[0]-b[0])*c+(a[2]-b[2])*sn,a[1]-b[1]);};
  if(tag==='hero'){ IKX.forEach(function(x){ if(x[1]>0.5)(R.ex||(R.ex=[])).push([f,x[0],+x[1].toFixed(1)]); }); }
  var segs=[['uarmL',J.shL,J.elL,S.uarm],['uarmR',J.shR,J.elR,S.uarm],['farmL',J.elL,J.wrL,S.farm],['farmR',J.elR,J.wrR,S.farm],['thighL',J.hipL,J.kneeL,S.thigh],['thighR',J.hipR,J.kneeR,S.thigh],['shinL',J.kneeL,J.ankL,S.shin],['shinR',J.kneeR,J.ankR,S.shin]];
  segs.forEach(function(s){ if(!s[1]||!s[2]||!s[3])return; var r=d3(s[1],s[2])/s[3], r2=d2(s[1],s[2])/s[3]; if(!m[s[0]]||r>m[s[0]][0])m[s[0]]=[+r.toFixed(3),f,+r2.toFixed(3)]; var k2=s[0]+'_2d'; if(!m[k2]||r2>m[k2][0])m[k2]=[+r2.toFixed(3),f]; if(r>LIM)R.over.push([tag,s[0],f,+r.toFixed(3),+r2.toFixed(3)]); }); }
 var A=FFF_AMB2.rig(), TD=FFF_TD3, T=TD.rig(), vic=TD.vicOf(q.id);
 var ONLY=window.__MVS?window.__MVS.split(','):null; ['RYOB','RYOF','AOIB','AOIF'].forEach(function(mv){ if(ONLY&&ONLY.indexOf(mv)<0)return; var M=A.AMB2[mv], ME=/^AOI/.test(mv)?'AOI':'RYO', K=SPH*rk*(235/272)/TD.hOf(ME),__hs=(function(R0){R0.HSC={};R0.HSC[ME]=R0.heroScale?R0.heroScale(ME,rk,K,TD.hOf(ME)):1;return R0.HSC[ME];})(TD.rig()), R={over:[]}, N=M.N||60;
  for(var f=0;f<=N+1e-6;f+=step){ window.__RCH=[]; var S=M.state(f,vic,{vx:190,gy:186,view:'side',gap:70/K,fly:1},K,true); var a=S.list[0],v=S.list[1],AA0=Math.PI/2+0.38,AR0=Math.PI/2-0.3; var RC=window.__RCH; window.__RCH=null; RC.forEach(function(x){ if(x[1]>1)(R.miss||(R.miss=[])).push([f,x[0],+x[1].toFixed(1)]); }); meas(A,a.who,a.P,f,'hero',R,a.o.A!=null?a.o.A:(ME==='AOI'?AA0:AR0)); meas(A,vic,v.P,f,'enemy',R,v.o.A!=null?v.o.A:AR0); }
  R.over=R.over.slice(0,400); res[mv]=R; });
 ['RYO','AOI'].forEach(function(mv){ if(ONLY&&ONLY.indexOf('TD2.'+mv)<0)return; var P=T.TD2[mv], K=SPH*rk*(235/272)/TD.hOf(mv),__hs=(function(R0){R0.HSC={};R0.HSC[mv]=R0.heroScale?R0.heroScale(mv,rk,K,TD.hOf(mv)):1;return R0.HSC[mv];})(TD.rig()), R={over:[]}; P._c=null;
  for(var f=0;f<=P.N-1+1e-6;f+=step){ window.__RCH=[]; var S=P.state(f,vic,{vx:210,gy:186,ak:1},K); var a=S.list[0],v=S.list[1],AA0=Math.PI/2+0.38,AR0=Math.PI/2-0.3,aa=a.A!=null?a.A:S.A!=null?S.A:(a.who==='AOI'?AA0:AR0),ha=a.o.A!=null?a.o.A:aa; var RC=window.__RCH; window.__RCH=null; RC.forEach(function(x){ if(x[1]>1)(R.miss||(R.miss=[])).push([f,x[0],+x[1].toFixed(1)]); }); meas(T,a.who,a.P,f,'hero',R,ha); meas(T,vic,v.P,f,'enemy',R,v.o.A!=null?v.o.A:ha); }
  R.over=R.over.slice(0,400); res['TD2.'+mv]=R; });
 return JSON.stringify(res); })()
