/* Cheap Shot coverage (cslab.py x EVAL coverage.js): every move x every Ch1 / Ch2 enemy look in window.__KEYS ([[key,k],...]).
 * Per enemy: body build (FFF_BODY), sheets present + decodable, and per move: finite joints every 0.5 f, the scripted contacts meeting (attacker joint / saya point
 * vs his joint, within tol rig units), the KO pose lying flat (pelvis + head under 26% of his standing height, lowest point on the floor = no floating / sinking)
 * and lying length proportional to standing height (0.7 - 1.25). Result: JSON in window.__res. */
(function(){ window.__res=null; var TD=FFF_TD3, F=TD.rig(), out=[], KEYS=window.__KEYS||[], rk=(W.ryo&&W.ryo.k)||1;
 var MV={CSAB:{who:'AOI',ko:60.4,end:85,c:[[15.2,'tip','kneeL',16],[37.2,'kneeR','torso',18],[44.2,'kneeR','head',18],[60.4,'tip','chest',16]]},
  CSAF:{who:'AOI',ko:29,end:51,c:[[12,'handL','chest',40],[23,'kneeL','head',18],[29,'mid','head',16]]},
  CSRB:{who:'RYO',ko:19.6,end:49,c:[[9,'handR','pel',22],[19.6,'floor','shL',10]]},
  CSRF:{who:'RYO',ko:33.8,end:49,c:[[11,'handL','chest',40],[26,'ankR','kneeR',16],[33.8,'armR','clav',16]]}}; /* armR: the clothesline forearm (elbow-hand segment) across his neck / collarbone */
 function J(who,P,o,A){F.use(who);var Q=JSON.parse(JSON.stringify(P));F.grounded(Q);var air=Q.air||0;if(air)Q.py+=air;var j=F.joints(Q),c=Math.cos(A),s=Math.sin(A),pr={};for(var n in j){var p=j[n];if(p&&p.length===3)pr[n]=[o.cx+(p[0]*c+p[2]*s)*o.k,o.gy-p[1]*o.k];}return pr;}
 function load(u){return new Promise(function(res){if(!u)return res(false);var e=new Image();e.onload=function(){res(e.naturalWidth>0)};e.onerror=function(){res(false)};e.src=u;});}
 (async function(){ for(var i=0;i<KEYS.length;i++){var key=KEYS[i][0],k=rk*(KEYS[i][2]===2?KEYS[i][1]/1.15:1),q={id:key,s:{k:k,x:0,y:0}},B=FFF_BODY.of(q),row={key:key,build:B.build,k:k,ff:B.ff,flags:[],moves:{}};
   var sh={walk:IMG[key+'_walk'],hurt:IMG[key+'_hurt'],lie:IMG[key+'_lie'],kn:IMG[key+'_kn']};for(var n in sh){var ok=await load(sh[n]);if(!ok)row.flags.push((n==='lie'||n==='kn'||n==='walk'?'WARN ':'FAIL ')+'no '+n+' sheet'+(n==='lie'?' (lies as his turned hurt frame)':n==='walk'?' (stands on hurt frame 3)':''));}
   for(var mv in MV){var M=MV[mv],P=F.TD2[mv],ME=M.who,vic=TD.csVic(q,mv),K=SPH*rk*(235/272)/TD.hOf(ME),vk=SPH*k*B.ff/TD.hOf(vic)/K,SO={vx:210,gy:186,ak:1,vk:vk,lift:B.lift,girth:B.girth},m={bad:[],worst:0};P._c=null;
    try{ for(var f=0;f<=M.end;f+=0.5){var S=P.state(f,vic,SO,K),a=S.list[0],v=S.list[1],ja=J(a.who,a.P,a.o,a.A),jv=J(v.who,v.P,v.o,v.o.A);for(var nn in jv)if(!isFinite(jv[nn][0])||!isFinite(jv[nn][1])){m.bad.push('NaN f'+f);f=1e9;break;}}
     var S0=P.state(0,vic,SO,K),j0=J(vic,S0.list[1].P,S0.list[1].o,S0.list[1].o.A),H=186-Math.min(j0.head[1],j0.neck?j0.neck[1]:1e9),KV=K*vk;
     M.c.forEach(function(c){var S=P.state(c[0],vic,SO,K),a=S.list[0],v=S.list[1],ja=J(a.who,a.P,a.o,a.A),jv=J(v.who,v.P,v.o,v.o.A),p;
      if(c[1]==='tip'||c[1]==='mid'){if(!a.sw){m.bad.push('no saya f'+c[0]);return;}var u=c[1]==='tip'?1:0.5;p=[ja.handR[0]+Math.cos(a.sw.ang)*92*K*(a.sw.L||1)*u,ja.handR[1]+Math.sin(a.sw.ang)*92*K*(a.sw.L||1)*u];}else if(c[1]==='floor'){p=[jv[c[2]][0],186];}else if(c[1]==='armR'){p=ja.handR;}else p=ja[c[1]];
      var t=c[2]==='torso'?(function(){var P0=jv.pel,Q0=jv.neck,vx=Q0[0]-P0[0],vy=Q0[1]-P0[1],u=Math.max(0.25,Math.min(0.85,((p[0]-P0[0])*vx+(p[1]-P0[1])*vy)/(vx*vx+vy*vy||1)));return [P0[0]+vx*u,P0[1]+vy*u];})():c[2]==='clav'?[jv.neck[0],jv.neck[1]+6*KV]:jv[c[2]],d=Math.hypot(p[0]-t[0],p[1]-t[1])/KV;if(c[1]==='armR'){var e0=ja.elR,h0=ja.handR,ex=h0[0]-e0[0],ey=h0[1]-e0[1],u2=Math.max(0,Math.min(1,((t[0]-e0[0])*ex+(t[1]-e0[1])*ey)/(ex*ex+ey*ey||1)));d=Math.hypot(e0[0]+ex*u2-t[0],e0[1]+ey*u2-t[1])/KV;}if(c[1]==='mid'){var tip=[ja.handR[0]+Math.cos(a.sw.ang)*92*K*(a.sw.L||1),ja.handR[1]+Math.sin(a.sw.ang)*92*K*(a.sw.L||1)],hx=ja.handR,vx=tip[0]-hx[0],vy=tip[1]-hx[1],L2=vx*vx+vy*vy,uu=Math.max(0,Math.min(1,((t[0]-hx[0])*vx+(t[1]-hx[1])*vy)/L2));d=Math.hypot(hx[0]+vx*uu-t[0],hx[1]+vy*uu-t[1])/KV;}
      (m.dv=m.dv||[]).push('f'+c[0]+' dx '+((p[0]-t[0])/KV).toFixed(0)+' dy '+((p[1]-t[1])/KV).toFixed(0));m.worst=Math.max(m.worst,d/c[3]);if(d>c[3])m.bad.push('contact f'+c[0]+' '+c[1]+'>'+c[2]+' '+d.toFixed(0)+'u (tol '+c[3]+')');});
     var SE=P.state(M.end,vic,SO,K),ve=SE.list[1],je=J(vic,ve.P,ve.o,ve.o.A),ys=[],xs=[];for(var n2 in je){if(/^(el|wr|hand)/.test(n2))continue;ys.push(je[n2][1]);xs.push(je[n2][0]);}var low=Math.max.apply(null,ys),hi=186-Math.min(je.head[1],je.pel[1]),len=Math.max.apply(null,xs)-Math.min.apply(null,xs);
     m.lie={hi:+(hi/H).toFixed(2),len:+(len/H).toFixed(2),floor:+((low-186)/KV).toFixed(1)};if(hi/H>0.26)m.bad.push('not flat ('+m.lie.hi+' of height)');if(Math.abs(low-186)/KV>8)m.bad.push((low<186?'floating ':'sinking ')+m.lie.floor+'u');if(len/H<0.7||len/H>1.25)m.bad.push('lying length '+m.lie.len+' x height');
     /* painted: his own art must come out (puppet bands / lie sheet), standing about his measured height and lying about as long */
     var VKn=FFF_SPV.begin(F,q,vic,P.side||'back','side',false); await new Promise(function(r){setTimeout(r,250)}); P._c=null; var pz={};
     [0,M.ko,M.end].forEach(function(f){var S=P.state(f,vic,SO,K),v=S.list[1];FFF_SPV.tick(f,S,P.mood?P.mood(f):null);var c=document.createElement('canvas');c.width=420;c.height=240;var g=c.getContext('2d');F.use(VKn);F.figure(g,JSON.parse(JSON.stringify(v.P)),{A:v.o.A,cx:v.o.cx,gy:v.o.gy,k:v.o.k,pitch:0});
      var d=g.getImageData(0,0,420,240).data,x0=1e9,x1=-1,y0=1e9,y1=-1;for(var y=0;y<240;y++)for(var x=0;x<420;x++)if(d[(y*420+x)*4+3]>60){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}pz[f]=x1<0?null:[x1-x0,y1-y0];});
     var Hs=SPH*k*B.ff; m.paint={stand:pz[0]&&+(pz[0][1]/Hs).toFixed(2),lieLen:pz[M.end]&&+(pz[M.end][0]/Hs).toFixed(2),lieH:pz[M.end]&&+(pz[M.end][1]/Hs).toFixed(2)};
     if(!pz[0]||!pz[M.ko]||!pz[M.end])m.bad.push('art not drawn');else{if(m.paint.stand<0.8||m.paint.stand>1.2)m.bad.push('standing art '+m.paint.stand+' x his height');if(m.paint.lieLen<0.7||m.paint.lieLen>1.3)m.bad.push('lying art '+m.paint.lieLen+' x his height');if(m.paint.lieH>0.45)m.bad.push('lying art not flat ('+m.paint.lieH+')');}
    }catch(e){m.bad.push('ERR '+(e&&e.message));}
    m.worst=+m.worst.toFixed(2);row.moves[mv]=m;}
   out.push(row);}
  window.__res=JSON.stringify(out);})();
 return 'WAIT';})()
