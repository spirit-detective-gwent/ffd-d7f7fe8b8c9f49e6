/* move_check.js (cslab.py x EVAL; driven by move_check.py): every Alley Cat (AOI, RYO) and Cheap Shot move (CSAB, CSAF, CSRB, CSRF) x every Ch1 enemy in window.__KEYS ([[key,k,build],...]).
 * Uses each enemy's MEASURED outline (his own art drawn by the FFF_SPV puppet, alpha mask in his sheet px): head top, feet, body width (the waist run, not the sprite box, so a held wrench never counts).
 *  hit   : every scripted contact point lands on his drawn body (<= 6 sheet px from an opaque pixel)
 *  scale : grab / strike points sit at the same fraction of HIS measured head-to-feet height for every enemy (fist catch .45-.80, pelvis .38-.64, chest .56-.86, knee .12-.40, head .78-1.02)
 *  size  : his first move frame is the same height as his standing world sprite (no size jump when the move starts, 0.93-1.07)
 *  plant : feet 1-6 px above the ground point -> his lowest pixel within -3..+9 px of the floor while upright, and the downed body flat on the floor at the end; the hero ends on his feet
 *  sheet : one impact picture per move per enemy (hero + enemy + contact dot). Result JSON in window.__res. */
(function(){ window.__res=null; var AA0=Math.PI/2+0.38,AR0=Math.PI/2-0.3; function aA(a,S){return a.A!=null?a.A:S.A!=null?S.A:(a.who==='AOI'?AA0:AR0);} function vA(v,a,S){return v.o.A!=null?v.o.A:aA(a,S);} var TD=FFF_TD3, F=TD.rig(), rk=(W.ryo&&W.ryo.k)||1, KEYS=window.__KEYS||[], MVS=window.__MVS||['AOI','RYO','CSAB','CSAF','CSRB','CSRF'], out=[];
 var MV={CSAB:{who:'AOI',ko:60.4,end:85,c:[[15.2,'tip','kneeL','knee'],[37.2,'kneeR','torso',''],[44.2,'kneeR','head',''],[60.4,'tip','chest','']]},
  CSAF:{who:'AOI',ko:29,end:51,c:[[12,'handL','fist','fist'],[23,'kneeL','head',''],[29,'mid','head','']]},
  CSRB:{who:'RYO',ko:19.6,end:49,c:[[9,'handR','pel','pel'],[19.6,'slam','','']]},
  CSRF:{who:'RYO',ko:33.8,end:49,c:[[11,'handL','fist','fist'],[26,'ankR','kneeR','knee'],[33.8,'foreR','lariat','lariat']]}};
 var BAND={fist:[0.45,0.80],lariat:[0.62,0.92],pel:[0.38,0.64],chest:[0.56,0.86],knee:[0.12,0.40],head:[0.78,1.02]};
 function J(who,P,o,A){F.use(who);var Q=JSON.parse(JSON.stringify(P));F.grounded(Q);var air=Q.air||0;if(air)Q.py+=air;var j=F.joints(Q),c=Math.cos(A),s=Math.sin(A),pr={};for(var n in j){var p=j[n];if(p&&p.length===3)pr[n]=[o.cx+(p[0]*c+p[2]*s)*o.k,o.gy-p[1]*o.k];}return pr;}
 var CW=700,CH=560,OX=350,OY=470;
 function mask(VKn,v,s,a,S){var c=document.createElement('canvas');c.width=CW;c.height=CH;var g=c.getContext('2d');g.setTransform(s,0,0,s,OX-210*s,OY-186*s);F.use(VKn);F.figure(g,JSON.parse(JSON.stringify(v.P)),{A:vA(v,a,S),cx:v.o.cx,gy:v.o.gy,k:v.o.k,pitch:0});
  var d=g.getImageData(0,0,CW,CH).data,m=new Uint8Array(CW*CH),x0=1e9,x1=-1,y0=1e9,y1=-1;for(var y=0;y<CH;y++)for(var x=0;x<CW;x++)if(d[(y*CW+x)*4+3]>60){m[y*CW+x]=1;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}return {c:c,m:m,x0:x0,x1:x1,y0:y0,y1:y1};}
 function bodyW(M){var H=M.y1-M.y0,ws=[];for(var y=Math.round(M.y0+H*0.42);y<=M.y0+H*0.62;y++){var cx=Math.round((M.x0+M.x1)/2),best=0;var run=0,has=false,L=-1;for(var x=M.x0;x<=M.x1+1;x++){if(x<=M.x1&&M.m[y*CW+x]){if(!run)L=x;run++;}else{if(run&&(L<=cx+12&&x>=cx-12)&&run>best)best=run;run=0;}}if(best)ws.push(best);}ws.sort(function(a,b){return a-b});return ws.length?ws[ws.length>>1]:0;}
 function dist(M,px,py){var best=1e9;for(var y=Math.max(0,py-20);y<Math.min(CH,py+21);y++)for(var x=Math.max(0,px-20);x<Math.min(CW,px+21);x++)if(M.m[y*CW+x]){var d=Math.hypot(x-px,y-py);if(d<best)best=d;}return best;}
 function standH(key,s){return new Promise(function(res){var u=IMG[key+'_walk']||IMG[key+'_hurt'];if(!u)return res(null);var e=new Image();e.onload=function(){var cols=e.naturalWidth/e.naturalHeight>1.2?8:4,cw=e.naturalWidth/cols,ch=e.naturalHeight/4,c=document.createElement('canvas');c.width=cw;c.height=ch;var g=c.getContext('2d');g.drawImage(e,0,0,cw,ch,0,0,cw,ch);var d=g.getImageData(0,0,cw,ch).data,y0=1e9,y1=-1;for(var y=0;y<ch;y++)for(var x=0;x<cw;x++)if(d[(y*cw+x)*4+3]>60){if(y<y0)y0=y;if(y>y1)y1=y;}res(y1<0?null:{h:(y1-y0+1),cellH:ch});};e.onerror=function(){res(null)};e.src=u;});}
 (async function(){ for(var i=0;i<KEYS.length;i++){var key=KEYS[i][0],k=rk,q={id:key,s:{k:k,x:0,y:0}},B=FFF_BODY.of(q),row={key:key,build:B.build,amb:B.amb,moves:{},pics:{}},s=256/(SPH*k),st=await standH(key,s);
   for(var mi=0;mi<MVS.length;mi++){var mv=MVS[mi],cs=/^CS/.test(mv),P=F.TD2[mv],ME=cs?MV[mv].who:mv,vic=cs?TD.csVic(q,mv):TD.vicOf(key),K=SPH*rk*(235/272)/TD.hOf(ME),SO=cs?{vx:210,gy:186,ak:1,vk:SPH*k*B.ff/TD.hOf(vic)/K,lift:B.lift,girth:B.girth}:{vx:210,gy:186,ak:1},m={bad:[],info:{}};
    try{ P._c=null; var VKn=FFF_SPV.begin(F,q,vic,cs?(P.side||'back'):'back','side',false);if(FFF_SPV.setMove)FFF_SPV.setMove(F,P); await new Promise(function(r){setTimeout(r,220)}); P._c=null;
     var ko=cs?MV[mv].ko:(P.ko||P.hitF||Math.round(P.N*0.6)), end=cs?MV[mv].end:P.N-1, f0=cs?0:(mv==='AOI'?30:0);
     function at(f){var S=P.state(f,vic,SO,K);FFF_SPV.tick(f,S,P.mood?P.mood(f):null);return S;}
     var S0=at(f0),M0=mask(VKn,S0.list[1],s,S0.list[0],S0),Hm=M0.y1-M0.y0+1; m.info.H=Hm; m.info.bw=bodyW(M0); m.info.feet=OY-M0.y1;
     if(st){m.info.size=+(Hm/st.h).toFixed(3);if(m.info.size<0.93||m.info.size>1.07)m.bad.push('size jump at move start: first frame '+Hm+' px vs standing sprite '+Math.round(st.h)+' px');}
     var cl=cs?MV[mv].c:null; if(!cl){cl=(P.cues||[]).filter(function(c){return c[0]<ko&&c[0]>=f0;}).map(function(c){return [c[0],'auto','',''];});m.info.cues=cl.map(function(c){return c[0]});}
     if(false){var bf=ko,bd=1e9;for(var ff=ko-14;ff<=ko+1e-6;ff+=0.5){var Sx=at(ff),ax=Sx.list[0],jx=J(ax.who,ax.P,ax.o,aA(ax,Sx)),Mx=mask(VKn,Sx.list[1],s,Sx.list[0],Sx);['handR','handL','ankR','ankL','kneeR','kneeL'].forEach(function(n){if(!jx[n])return;var d=dist(Mx,Math.round(OX+(jx[n][0]-210)*s),Math.round(OY+(jx[n][1]-186)*s));if(d<bd){bd=d;bf=ff;}});if(bd<=1)break;}cl=[[bf,'auto','','']];m.info.hitF=bf;}
     cl.forEach(function(c,ci){var S=at(c[0]),a=S.list[0],v=S.list[1],ja=J(a.who,a.P,a.o,aA(a,S)),M=mask(VKn,v,s,a,S),p;
      if(c[1]==='tip'||c[1]==='mid'){var u=c[1]==='tip'?1:0.5;p=a.sw?[ja.handR[0]+Math.cos(a.sw.ang)*92*K*(a.sw.L||1)*u,ja.handR[1]+Math.sin(a.sw.ang)*92*K*(a.sw.L||1)*u]:ja.handR;}
      else if(c[1]==='slam'){var gap=(OY-M.y1)/s;m.info.slamGap=+gap.toFixed(1);if(gap<-3||gap>9)m.bad.push('f'+c[0]+' slam: his art lands '+gap.toFixed(0)+' px from the floor (want -3..9)');p=null;}
      else if(c[1]==='floor'){var jv=J(v.who,v.P,v.o,vA(v,a,S));p=[jv[c[2]][0],jv[c[2]][1]];}
      else if(c[1]==='auto'){var best=null;['handR','handL','ankR','ankL','kneeR','kneeL','footR','footL','elR','elL'].forEach(function(n){if(!ja[n])return;var px=Math.round(OX+(ja[n][0]-210)*s),py=Math.round(OY+(ja[n][1]-186)*s),d=dist(M,px,py);if(!best||d<best[0])best=[d,n,ja[n]];});if(a.sw){var t=[ja.handR[0]+Math.cos(a.sw.ang)*92*K*(a.sw.L||1),ja.handR[1]+Math.sin(a.sw.ang)*92*K*(a.sw.L||1)],px=Math.round(OX+(t[0]-210)*s),py=Math.round(OY+(t[1]-186)*s),d=dist(M,px,py);if(!best||d<best[0])best=[d,'saya',t];}p=best?best[2]:ja.handR;c=[c[0],best?best[1]:'?','',''];}
      else if(c[1]==='foreR'){p=[(ja.elR[0]+ja.handR[0])/2,(ja.elR[1]+ja.handR[1])/2];}
      else p=ja[c[1]];
      if(!p)return;
      m.info['dbg'+c[0]]=FFF_SPV.cur().dbg;var px=Math.round(OX+(p[0]-210)*s),py=Math.round(OY+(p[1]-186)*s),d=dist(M,px,py),Hc=M.y1-M.y0+1;(m.info.c=m.info.c||[]).push('f'+c[0]+' '+c[1]+' off-body '+(d>99?'>20':d.toFixed(1))+'px');
      if(d>6)m.bad.push('f'+c[0]+' '+c[1]+(c[2]?'>'+c[2]:'')+' misses his body by '+(d>99?'>20':d.toFixed(0))+' px');
      if(c[3]){var n=(M.y1-py)/Math.max(1,Hc),b=BAND[c[3]];m.info['n_'+c[3]]=+n.toFixed(2);if(n<b[0]||n>b[1])m.bad.push('f'+c[0]+' '+c[1]+' at '+n.toFixed(2)+' of his measured height (want '+c[3]+' '+b[0]+'-'+b[1]+')');}
      if(c[0]===ko||ci===cl.length-1){var o=document.createElement('canvas');o.width=CW;o.height=CH;var g=o.getContext('2d');g.fillStyle='#3a3f4c';g.fillRect(0,0,CW,CH);g.fillStyle='#262a33';g.fillRect(0,OY,CW,CH-OY);var fa=s;g.save();g.setTransform(fa,0,0,fa,OX-210*fa,OY-186*fa);F.use(a.who);
       var ab=a.o.k;F.figure(g,JSON.parse(JSON.stringify(a.P)),{A:aA(a,S),cx:a.o.cx,gy:a.o.gy,k:K,pitch:0});g.restore();g.drawImage(M.c,0,0);g.fillStyle='#ff3030';g.beginPath();g.arc(px,py,5,0,7);g.fill();g.fillStyle='#fff';g.font='bold 22px sans-serif';g.fillText(key+' ('+B.build+') '+mv+' f'+c[0],10,26);
       var sc=document.createElement('canvas');sc.width=350;sc.height=280;sc.getContext('2d').drawImage(o,0,0,CW,CH,0,0,350,280);row.pics[mv]=sc.toDataURL('image/png');}});
     /* planted while upright */
     var worst=0,wf=null;for(var f=f0;f<ko;f+=1){var S=at(f),v0=S.list[1],jv0=J(v0.who,v0.P,v0.o,vA(v0,S.list[0],S)),ank=Math.max(jv0.ankL?jv0.ankL[1]:0,jv0.ankR?jv0.ankR[1]:0);if((186-ank)/v0.o.k>6)continue; /* only frames with a foot on the floor (lifts / throws are meant to be airborne) */
      var M=mask(VKn,v0,s,S.list[0],S);if(M.x1<0)continue;if((M.y1-M.y0)<Hm*0.7)continue;var gap=OY-M.y1;if((gap<-3||gap>9)&&Math.abs(gap)>Math.abs(worst)){worst=gap;wf=f;}}if(worst)m.bad.push('foot on the floor but his art '+(worst>0?'floats '+worst:'sinks '+(-worst))+' px (f'+wf+')');
     var SE=at(end),ME2=mask(VKn,SE.list[1],s,SE.list[0],SE);if(ME2.x1<0)m.bad.push('end pose not drawn');else{var lg=OY-ME2.y1;m.info.lieGap=lg;m.info.lieH=+((ME2.y1-ME2.y0+1)/Hm).toFixed(2);if(lg<-3||lg>9)m.bad.push('downed body '+(lg>0?'floating '+lg:'sunk '+(-lg))+' px');if(m.info.lieH>0.45)m.bad.push('downed body not flat ('+m.info.lieH+' of height)');}
     var a1=SE.list[0],ja1=J(a1.who,a1.P,a1.o,aA(a1,SE)),low=Math.max(ja1.ankR?ja1.ankR[1]:0,ja1.ankL?ja1.ankL[1]:0),hd=ja1.head?ja1.head[1]:186;m.info.heroEnd=+((186-hd)/K).toFixed(0);if((186-hd)/K<120)m.bad.push('hero not back on his feet at the end (head '+((186-hd)/K).toFixed(0)+'u up)');if(Math.abs(low-186)/K>14)m.bad.push('hero feet off the floor at the end ('+((low-186)/K).toFixed(0)+'u)');
    }catch(e){m.bad.push('ERR '+(e&&e.message));}
    row.moves[mv]=m;}
   out.push(row);}
  window.__res=JSON.stringify(out);})();
 return 'WAIT';})()
