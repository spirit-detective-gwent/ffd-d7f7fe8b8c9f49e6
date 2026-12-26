// tools/mbchase/pack.py: proto7 game.js + embed patches (atlas/font files, EMB start line, BAN, host hand-over)
// The Blade and the Flame - scooter chase prototype (Part 1). Plain JS, no deps.
(async()=>{
'use strict';
const W=390,H=844,RY=640,PXM=4,V0=135,LOST=90;
const UI=!/[?&]classic=1/.test(location.search);   // glass DOM HUD (chase/ui.js); ?classic=1 keeps the old canvas HUD for comparison
window.chaseSfx=window.chaseSfx||function(n){if(n==='barrelPulse'||n==='banTell')snd(n)};   // banTell = F6 rev+click then E2 'Yo!' (one file), barrelPulse = B1 beep; both lazy-loaded   // sound hooks ('banTell','barrelPulse'); the audio layer overrides this

const snd=(n,d,a)=>{if(window.SNDLOG)SNDLOG.push([window.VF||0,n,d||0,a||0]);if(window.SFX)SFX.play(n,d||0,a||0)};
const Q=new URLSearchParams(location.search);
const DEMO=Q.has('demo'), CAPTURE=Q.has('capture'), SIM=Q.has('sim'), EMB=Q.has('emb'), HOST=window.FFF_HOST||null;
let SEED=+(Q.get('seed')||1);
const cv=document.getElementById('c'), ctx=cv.getContext('2d');
function fit(){const s=Math.min(innerWidth/W,innerHeight/H); const k=s>=1?Math.max(1,Math.floor(s*100)/100):s; cv.style.width=Math.round(W*k)+'px'; cv.style.height=Math.round(H*k)+'px';if(UI&&window.CUI){CUI.init();CUI.fit(cv.getBoundingClientRect(),cv.clientWidth/W)}}
addEventListener('resize',fit); fit();
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return c};
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(x,y)=>{let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
function vnoise(x,y){const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi;const a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);const ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy}
const ss=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const strHash=s=>{let h=7;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};

// ---------------- assets ----------------
const IMG={};
{const AT=window.ATLAS,im=new Image();await new Promise(r=>{im.onload=r;im.onerror=r;im.src=AT.src});for(const k in AT.f){const [x,y,w,h]=AT.f[k];const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);IMG[k]=c}}
{const ff=new FontFace('PS2P','url('+window.FONT_URL+')');try{await ff.load();document.fonts.add(ff)}catch(e){}}
const cropC=(im,x0,x1)=>{const c=mk(x1-x0,im.height);c.getContext('2d').drawImage(im,x0,0,x1-x0,im.height,0,0,x1-x0,im.height);return c};
RESTYLE.install(IMG);   // all scenery / cars / riders are painted in code (restyle.js); only the two HUD faces still come from the atlas
const META={};for(const k in RESTYLE.OLD){const o=RESTYLE.OLD[k];META[k]={top:o[0],foot:o[1],hx:o[2],cx:o[3],w:o[4],h:o[5]}}   // hit boxes / placement keep the old art's measurements

function meta(k){if(META[k])return META[k];const im=IMG[k];const c=mk(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);
 const d=g.getImageData(0,0,im.width,im.height).data;let top=1e9,foot=-1;const rows=[];
 for(let y=0;y<im.height;y++){let a=1e9,b=-1;for(let x=0;x<im.width;x++)if(d[(y*im.width+x)*4+3]>0){a=Math.min(a,x);b=Math.max(b,x)}rows.push([a,b]);if(b>=0){top=Math.min(top,y);foot=Math.max(foot,y)}}
 const avg=(y0,y1)=>{let s=0,n=0;for(let y=y0;y<=y1;y++)if(rows[y]&&rows[y][1]>=0){s+=(rows[y][0]+rows[y][1])/2;n++}return n?s/n:im.width/2};
 return META[k]={top,foot,hx:avg(top,top+7),cx:avg(foot-5,foot),w:im.width,h:im.height};}
const TINT={};
function tint(k,col){const key=k+col;if(TINT[key])return TINT[key];const im=IMG[k];const c=mk(im.width,im.height),g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,im.width,im.height);return TINT[key]=c}

// pixel font: rasterise with the real font then threshold alpha -> crisp 1-bit glyph strips
const TXT=new Map();
function hex(c){return [parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}
function textImg(s,size,col){const k=s+'|'+size+'|'+col;let c=TXT.get(k);if(c)return c;
 c=mk(Math.max(1,s.length*size),size+2);const g=c.getContext('2d');g.font=size+'px PS2P';g.textBaseline='top';g.fillStyle='#fff';g.fillText(s,0,0);
 const id=g.getImageData(0,0,c.width,c.height),D=id.data,[r,gg,b]=hex(col);
 for(let i=0;i<D.length;i+=4){if(D[i+3]>=100){D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255}else D[i+3]=0}
 g.putImageData(id,0,0);TXT.set(k,c);return c}
function text(s,x,y,size,col,align,shadow=true){s=String(s);const w=s.length*size;let xx=align==='c'?x-Math.round(w/2):align==='r'?x-w:x;xx|=0;y|=0;
 for(let i=0;i<s.length;i++){const ch=s[i];if(ch===' ')continue;if(shadow)ctx.drawImage(textImg(ch,size,'#140e1c'),xx+i*size+1,y+1);ctx.drawImage(textImg(ch,size,col),xx+i*size,y)}}
function box(x0,y0,x1,y1,fill,edge,edge2='#140e1c'){ctx.fillStyle=edge2;ctx.fillRect(x0,y0,x1-x0+1,y1-y0+1);ctx.fillStyle=edge;ctx.fillRect(x0+1,y0+1,x1-x0-1,y1-y0-1);ctx.fillStyle=fill;ctx.fillRect(x0+3,y0+3,x1-x0-5,y1-y0-5)}
function pcircle(g,cx,cy,r,col){g.fillStyle=col;for(let y=-r;y<=r;y++){const w=Math.floor(Math.sqrt(r*r-y*y+0.25*r));g.fillRect(cx-w,cy+y,2*w+1,1)}}
const GLOW=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.35,'rgba(255,255,255,0.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return c})();
const GLOWC={};
function glowImg(col){if(GLOWC[col])return GLOWC[col];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.drawImage(GLOW,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,64,64);return GLOWC[col]=c}
function glow(g,x,y,r,col,a=1){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a;g.imageSmoothingEnabled=true;g.drawImage(glowImg(col),x-r,y-r,2*r,2*r);g.restore()}

// ---------------- route geometry ----------------
const SEGS=[];let TOT=0;
ROUTE.parts.forEach(p=>p.segments.forEach(s=>{s.partId=p.id;s.partTitle=p.title;s.d0=TOT;TOT+=s.len;s.d1=TOT;SEGS.push(s)}));
const BACK=260,AHEAD=900,N=TOT+BACK+AHEAD;
const CX=new Float32Array(N),HWa=new Float32Array(N),SI=new Int16Array(N);
{let x=ROUTE.startX,w=SEGS[0].w;for(let i=0;i<BACK;i++){CX[i]=x;HWa[i]=w/2;SI[i]=0}
 SEGS.forEach((s,si)=>{const base=x,pw=w,wT=s.wT||220;for(let k=0;k<s.len;k++){const f=k/s.len;let sx=0;(s.shifts||[]).forEach(([a,b,dx])=>sx+=dx*ss((f-a)/(b-a)));
  const i=s.d0+k+BACK;CX[i]=base+sx;HWa[i]=(k<wT?lerp(pw,s.w,ss(k/wT)):s.w)/2;SI[i]=si}
  let sx=0;(s.shifts||[]).forEach(([a,b,dx])=>sx+=dx);x=base+sx;w=s.w});
 for(let i=TOT+BACK;i<N;i++){CX[i]=x;HWa[i]=w/2;SI[i]=SEGS.length-1}}
const ix=d=>clamp(Math.round(d)+BACK,0,N-1);
function cxAt(d){const f=d+BACK,i=clamp(Math.floor(f),0,N-2),t=clamp(f-i,0,1);return CX[i]+(CX[i+1]-CX[i])*t}
const hwAt=d=>HWa[ix(d)];
const segAt=d=>SEGS[SI[ix(d)]];
const slopeAt=d=>(cxAt(d+6)-cxAt(d-6))/12;
const hwhAt=d=>{const s=slopeAt(d);return hwAt(d)*Math.sqrt(1+s*s)};
const row=d=>N-1-(Math.round(d)+BACK);
const swOf=hw=>hw<=42?4:Math.round(lerp(4,12,ss((hw-42)/28)));
function themeAt(d){const s=segAt(d);if(s.theme==='school'&&d-s.d0>318)return 'residential';return s.theme}
function edgeX(d,side,off=0){const s=segAt(d);const e=hwhAt(d)+swOf(hwAt(d))+off;return side==='L'?cxAt(d)-e:cxAt(d)+e}
const laneFrac=hw=>ss((hw-45)/25);
const laneX=(d,lane)=>{const hw=hwAt(d);return cxAt(d)+(lane==='L'?-1:1)*(6+(hw*0.5-6)*laneFrac(hw))};

// ---------------- world bake ----------------
const world=mk(W,N),wg=world.getContext('2d');
const TB=200; // theme blend length: ground/road styles dither-cross-fade over this many px at every segment join
let DH=0; // road half-width at the start of the current dash cell: a dash is wholly on or wholly off
const RC=RESTYLE.RGB,INKC=RESTYLE.inkRGB,cl01=v=>v<0?0:v>1?1:v;
function mixc(O,c,a){if(a<=0)return;if(a>=1){O[0]=c[0];O[1]=c[1];O[2]=c[2]}else{O[0]+=(c[0]-O[0])*a;O[1]+=(c[1]-O[1])*a;O[2]+=(c[2]-O[2])*a}}
const lineA=v=>cl01(1.15-Math.abs(v)*1.6);   // anti-aliased 1px ink line centred on v=0
// overworld cel ground: flat blue-grey asphalt (clean: no pickups/sparkles), light curb, warm sidewalk with seams, sage lawn patches with a thin dark outline
function pix(s,th,x,d,au,hw,sw,n,n2,O){const road=s.road,dd=d+4000;let c;
 if(au<hw){const e=hw-au;
  if(road==='market'){const t=((Math.floor(x/12)+Math.floor(dd/12))%2);c=t?RC.pave:RC.walk;O[0]=c[0];O[1]=c[1];O[2]=c[2];if((dd%12)<1||(x%12)<1)mixc(O,RC.paveSeam,0.9)}
  else if(road==='plaza'){c=RC.asph;O[0]=c[0];O[1]=c[1];O[2]=c[2];if(vnoise(x/38+5,d/38)>0.74)mixc(O,RC.asphD,0.7);if(e<=3){mixc(O,RC.pave,1);if((dd%16)<1||(x%16)<1)mixc(O,RC.paveSeam,0.9)}else if(e<5)mixc(O,RC.asphD,1)}
  else{c=RC.asph;O[0]=c[0];O[1]=c[1];O[2]=c[2];if(e<5)mixc(O,RC.asphD,1);else if(vnoise(x/38+5,d/38)>0.74)mixc(O,RC.asphD,0.7);
   if(DH>=58&&(dd%28)<16)mixc(O,RC.dash,cl01(1.7-au));}
  mixc(O,INKC,lineA(e-0.15)*0.95)}
 else if(au<hw+2){c=RC.curb;O[0]=c[0];O[1]=c[1];O[2]=c[2];if(au-hw>1.3)mixc(O,RC.curbD,0.9);mixc(O,INKC,lineA(au-hw-0.15)*0.95)}
 else if(au<hw+sw){c=RC.walk;O[0]=c[0];O[1]=c[1];O[2]=c[2];if((dd%16)<1||(sw>8&&Math.abs(au-hw-7)<0.5))mixc(O,RC.walkSeam,1);mixc(O,INKC,lineA(au-hw-sw+0.35)*0.85)}
 else{const gx=x;
  if(th==='hill'){c=RC.grass;O[0]=c[0];O[1]=c[1];O[2]=c[2];if(vnoise(gx/5,d/5)>0.62)mixc(O,RC.grassL,0.45);if(hash(Math.floor(gx*0.9),Math.floor(d*0.9))>0.985)mixc(O,RC.grassD,0.9)}
  else{let lv=0,thr=1,seam=16,sc=26,so=3;
   if(th==='residential'){sc=22;so=7;thr=0.55;seam=14;lv=vnoise(x/sc+so,d/sc)}else if(th==='town'){thr=0.7;lv=vnoise(x/sc+so,d/sc)}else if(th==='market')seam=10;
   if(lv>thr){c=RC.grass;O[0]=c[0];O[1]=c[1];O[2]=c[2];if(vnoise(gx/5,d/5)>0.62)mixc(O,RC.grassL,0.45);if(hash(Math.floor(gx*0.9),Math.floor(d*0.9))>0.985)mixc(O,RC.grassD,0.9)}
   else{c=RC.pave;O[0]=c[0];O[1]=c[1];O[2]=c[2];if((dd%seam)<1||(Math.floor(au)%seam)<1)mixc(O,RC.paveSeam,1);
    if(thr<1&&lv>thr-0.16){const q=1.4;if(vnoise((x+q)/sc+so,d/sc)>thr||vnoise((x-q)/sc+so,d/sc)>thr||vnoise(x/sc+so,(d+q)/sc)>thr||vnoise(x/sc+so,(d-q)/sc)>thr)mixc(O,INKC,0.9)}}}}
}
{const id=wg.createImageData(W,N),D=id.data,O1=[0,0,0],O2=[0,0,0];
 for(let i=0;i<N;i++){const d=i-BACK,r=N-1-i,si=SI[i],s=SEGS[si],sp=si>0?SEGS[si-1]:null,cx=CX[i],hw=HWa[i];
  const sl=(CX[Math.min(N-1,i+6)]-CX[Math.max(0,i-6)])/12,c=1/Math.sqrt(1+sl*sl);
  const th=themeAt(d),sw=swOf(hw);
  const f=(sp&&d<s.d0+TB&&d>=s.d0)?ss((d-s.d0)/TB):1;const thp=sp?(sp.theme==='school'?'residential':sp.theme):th;
  {const k=(d+4000)%28;DH=HWa[Math.max(0,i-k)]}
  for(let x=0;x<W;x++){const u=(x+0.5-cx)*c,au=Math.abs(u),n=hash(x,d),n2=0;
   if(f<1){if(au<hw+sw){pix(sp,thp,x,d,au,hw,sw,n,n2,O2);pix(s,th,x,d,au,hw,sw,n,n2,O1);for(let q=0;q<3;q++)O1[q]=O2[q]+(O1[q]-O2[q])*f}
    else if((vnoise(x/10+9,d/10)*0.8+0.1)>f)pix(sp,thp,x,d,au,hw,sw,n,n2,O1);else pix(s,th,x,d,au,hw,sw,n,n2,O1)}
   else pix(s,th,x,d,au,hw,sw,n,n2,O1);
   const o=(r*W+x)*4;D[o]=O1[0];D[o+1]=O1[1];D[o+2]=O1[2];D[o+3]=255}}
 wg.putImageData(id,0,0);}
// decals
function chevron(x,d,col){const y=row(d);wg.fillStyle=col;for(let t=0;t<9;t++){wg.fillRect(Math.round(x-t*1.4)-1,y+t,3,1);wg.fillRect(Math.round(x+t*1.4)-1,y+t,3,1)}}
const CROSS=[];
SEGS.forEach(s=>{
 if(s.chevrons){for(let d=s.d0+80;d<s.d0+s.len*(s.crest||0.7)-20;d+=64){chevron(laneX(d,'R'),d,'rgba(232,222,196,0.9)');chevron(laneX(d,'L'),d+32,'rgba(232,222,196,0.75)')}
  const dc=s.d0+s.len*(s.crest||0.7);for(let k=0;k<3;k++){wg.fillStyle='rgba(255,230,180,0.10)';const y=row(dc+k*3);wg.fillRect(0,y,W,2)}}
 if(s.crossing){const dX=s.d0+s.crossing.at;CROSS.push({dX,seg:s});
  for(let d=dX-20;d<=dX+20;d++){const y=row(d),cx=cxAt(d),hwh=hwhAt(d);
   for(let x=0;x<W;x++){const on=Math.abs(x-cx)<hwh+12;const n=hash(x,d);let c;
    if(on){c=Math.abs(d-dX)<16?[64+n*8,62+n*8,66+n*8]:null}else{c=[112+n*22,100+n*20,90+n*18];if(Math.abs(d-dX)<12&&(x%8)<3)c=[70,52,40]}
    if(c){wg.fillStyle=`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;wg.fillRect(x,y,1,1)}}}
  for(const off of[-7,7]){wg.fillStyle='#b8b8c4';wg.fillRect(0,row(dX+off),W,2);wg.fillStyle='#5a5a66';wg.fillRect(0,row(dX+off)+2,W,1)}
  // stop lines + zebra
  const cs=cxAt(dX-30);wg.fillStyle='#d8d4cc';wg.fillRect(Math.round(cs),row(dX-30),Math.round(hwAt(dX)),3);wg.fillRect(Math.round(cxAt(dX+30)-hwAt(dX)),row(dX+30),Math.round(hwAt(dX)),3);
  for(let x=Math.round(cs-hwAt(dX))+6;x<cs+hwAt(dX)-8;x+=14){wg.fillStyle='rgba(216,212,204,0.9)';wg.fillRect(x,row(dX-46),8,10)}}
 // proto7: the flooded dip - standing water across both lanes, the dusk sky in it, a ragged edge and ripple lines
 if(s.puddle){const d0=s.d0+s.puddle.at-s.puddle.len/2,d1=d0+s.puddle.len;for(let d=Math.floor(d0)-8;d<=d1+8;d++){const y=row(d),cx=cxAt(d),hw=hwAt(d),u=(d-d0)/(d1-d0);
   for(let x=0;x<W;x++){const au=Math.abs(x-cx);const e=hw-3-(1-Math.sin(Math.PI*clamp(u,0,1)))*hw*0.9-vnoise(x/9,d/7)*14;const edge=Math.min(u*(d1-d0),(1-u)*(d1-d0))+vnoise(x/11+5,d/9)*10-5;
    if(au<e&&edge>0){const n=hash(x,d),r=vnoise(x/40,d/5);let R=58+r*16,G=70+r*14,B=96+r*18;if(Math.sin(d*0.55+x*0.03)>0.93){R+=40;G+=34;B+=30}if(vnoise(x/18+9,d/18)>0.74){R=R*0.6+52;G=G*0.6+40;B=B*0.6+48}if(edge<3){R=R*0.7+30;G=G*0.7+30;B=B*0.7+34}
     wg.fillStyle=`rgb(${R|0},${G|0},${B|0})`;wg.fillRect(x,y,1,1)}}}}
 if(s.roadwork){const dc=s.d0+s.roadwork.at;for(let d=dc-60;d<dc+90;d++){const y=row(d),cx=cxAt(d);for(let x=Math.round(cx+8);x<Math.round(cx+hwAt(d)-6);x++){const n=hash(x,d);wg.fillStyle=`rgb(${(58+n*10)|0},${(54+n*10)|0},${(62+n*10)|0})`;wg.fillRect(x,y,1,1)}}}
 if(s.lot){const C=cxAt(s.d0+s.lot.row),d0=s.d0;wg.fillStyle='#e8c84a';wg.fillRect(Math.round(C+18),row(d0+452),2,row(d0+246)-row(d0+452));wg.fillRect(Math.round(C+18),row(d0+452),150,2);
   for(const rd of[280,340,400]){for(let k=0;k<10;k++){const x=Math.round(C+22+16*k);wg.fillStyle='rgba(236,234,226,0.85)';wg.fillRect(x,row(d0+rd+40),1,42)}wg.fillStyle='rgba(236,234,226,0.85)';wg.fillRect(Math.round(C+22),row(d0+rd+40),144,1)}
   // painted entry arrow and 駐輪 lettering-free bike symbol in the aisle
   for(let t=0;t<7;t++){wg.fillStyle='rgba(236,234,226,0.8)';wg.fillRect(Math.round(C+86-t),row(d0+214)+t,1+2*t,1)}wg.fillRect(Math.round(C+85),row(d0+207),3,14)}
 if(s.station){const dv=s.d0+s.station.at+168;for(let d=dv;d<dv+60;d++){const y=row(d);for(let x=0;x<W;x++){let c=d<dv+8?RC.curb:d<dv+11?RC.curbD:RC.pave;if(d>=dv+11&&(((d-dv)%14)===0||(x%14)===0))c=RC.paveSeam;if(d>=dv+8&&d<dv+11&&false)c=INKC;if(d===dv+11)c=INKC;wg.fillStyle=`rgb(${c[0]},${c[1]},${c[2]})`;wg.fillRect(x,y,1,1)}}}
});
// static objects
const OBJ=[],LIGHTS=[],POLES=[];
const A=k=>IMG['env/'+k]||IMG['veh/'+k];
function placeAt(k,x,d,o={}){const im=A(k);if(!im)return;OBJ.push({im,x:Math.round(x),d,shadow:o.shadow!==false,k})}
function place(k,side,d,off=0){const im=A(k);if(!im)return null;let lim=side==='L'?1e9:-1e9;
 for(let dd=d;dd<=d+im.height;dd+=4){const e=edgeX(dd,side,off);lim=side==='L'?Math.min(lim,e):Math.max(lim,e)}
 const x=side==='L'?lim-im.width:lim;placeAt(k,x,d);return x}
function scenery(s){const rnd=mulberry(strHash(s.id));const th=s.theme;
 const pick=a=>a[Math.floor(rnd()*a.length)];
 if(th==='market'){marketScenery(s,rnd,pick);return}
 if(th==='plaza'){plazaScenery(s,rnd,pick);return}
 for(const side of['L','R']){let d=s.d0+(side==='L'?20:90)+rnd()*40;
  if(th==='school'){continue}
  while(d<s.d1-30){const r=rnd();let k;
   if(th==='residential')k=r<0.55?pick(['oldhouse','house_blue']):r<0.75?'tree':'plants';
   else if(th==='town')k=r<0.6?pick(['shop','apartment','house_blue','oldhouse']):r<0.8?'tree':pick(['plants','bicycle']);
   else k=r<0.5?'tree':r<0.7?pick(['house_blue','oldhouse']):'plants';
   const im=A(k);if(s.crossStreet){const c=s.d0+s.crossStreet.at,h=s.crossStreet.w/2+6;if(d<c+h&&d+im.height*0.9>c-h){d=c+h+2;continue}}
   const lim=edgeX(d,side,6);const room=side==='L'?lim:W-lim;
   if(room<30){d+=40;continue}
   place(k,side,d,k==='tree'?2:k==='plants'||k==='bicycle'?3:8);
   d+=(k==='tree'?im.height*0.45:k==='plants'||k==='bicycle'?30:im.height*0.82)+rnd()*26}}
 if(s.road==='two'||s.road==='alley'){for(let d=s.d0+70+(strHash(s.id)%90);d<s.d1-20;d+=250){if(s.crossStreet&&Math.abs(d-s.d0-s.crossStreet.at)<s.crossStreet.w/2+8)continue;const side=(Math.floor(d/250)%2)?'R':'L';const x=place('pole',side,d,-swOf(hwAt(d))-29);if(x!==null)POLES.push({x:x+23,d,side})}}
 if(th==='town'){for(let d=s.d0+150;d<s.d1;d+=330){const x=place('lamp','R',d,-36);if(x!==null)LIGHTS.push({x:x+8,d:d+70,r:26,col:'#ffbf70',a:0.55})}}
 if(th==='hill'){for(let d=s.d0+TB;d<s.d1-TB-60;d+=28){for(const side of['L','R']){const x=edgeX(d,side,13);const y=row(d);wg.fillStyle='#d0d0d8';wg.fillRect(Math.round(x)-1,y-6,2,7);wg.fillStyle='#e8e8ee';
   for(let k=0;k<28;k++){const xx=edgeX(d+k,side,13);wg.fillRect(Math.round(xx)-1,row(d+k)-5,3,2)}}}}
 (s.props||[]).forEach(p=>{const d=s.d0+p.at;if(p.x!==undefined)placeAt(p.a,p.x,d);else{const off=p.a==='lamp'?(p.side==='R'?-36:-14):(p.off||0);const x=place(p.a,p.side,d,off);
   if(p.a==='lamp'&&x!==null)LIGHTS.push({x:x+8,d:d+70,r:26,col:'#ffbf70',a:0.55})}});
 if(s.signs){const s2=slopeAt(s.d0+s.signs.at[0]);s.signs.at.forEach(a=>{const d=s.d0+a;const side=slopeAt(d)>0?'L':'R';OBJ.push({sign:side,x:Math.round(edgeX(d,side,6)),d})})}
 if(s.cones){const c0=s.d0+s.cones.at;for(let k=0;k<s.cones.n;k++){const d=c0+k*12;const f=Math.min(1,k/3);const x=lerp(edgeX(d,'R',-14),cxAt(d)+6,f);placeAt('cones',x-12,d)}
  for(let k=0;k<6;k++){const d=c0+s.cones.n*12+k*26;placeAt('cones',cxAt(d)+4,d)}placeAt('barrier',cxAt(c0+250)+30,c0+250)
  s.coneEnd=c0+s.cones.n*12+6*26}
 if(s.crossing){const dX=s.d0+s.crossing.at;placeAt('xing_signal',edgeX(dX-26,'R',2),dX-26);placeAt('xing_signal',edgeX(dX+26,'L',2)-32,dX+26);
  // a car waiting on the far side + cross street furniture
 }
}
// proto7: the 1999 shopping street - shop fronts shoulder to shoulder, A-boards and crates on the edge, lantern strings across
const SHOPS=[];   // shop fronts that can drop their shutter at runtime (the market win)
function marketScenery(s,rnd,pick){
 for(const side of['L','R']){let d=s.d0+(side==='L'?120:150);const ord=[0,1,2,3,4,5,6,7,8,9].map(v=>[rnd(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);let i=0;
  while(d<s.d1-40){const k='mshop_'+ord[i++%10];const im=A(k);const x=place(k,side,d,2);if(x!==null)SHOPS.push({x,d,w:im.width,h:im.height,side,sh:0,tsh:0,t0:0});d+=Math.round(im.height*0.80)}}
 for(let d=s.d0+260;d<s.d1-60;d+=58+Math.floor(rnd()*40)){const side=rnd()<0.5?'L':'R';const k=pick(['signstand','crates','plants','bicycle']);place(k,side,d,-10)}
 for(let d=s.d0+230;d<s.d1-40;d+=150){const xl=edgeX(d,'L',-4),xr=edgeX(d,'R',-4),y=row(d)-58;wg.strokeStyle='rgba(30,22,36,0.7)';wg.lineWidth=1;wg.beginPath();for(let t=0;t<=16;t++){const f=t/16;const x=lerp(xl,xr,f),yy=y+10*4*f*(1-f);t?wg.lineTo(x,yy):wg.moveTo(x,yy)}wg.stroke();
  for(let t=1;t<8;t++){const f=t/8;LANT.push({x:Math.round(lerp(xl,xr,f))-4,y:Math.round(y+10*4*f*(1-f)),d})}}}
const LANT=[];
// proto7: the station plaza - 狐ヶ丘駅, its motorbike lot (駐輪場: rows of parked scooters and small motorbikes, pay locks, the attendant booth, the sign), a bicycle shed, phone box, lamps
const LOT={slots:[],ride:{}};
function plazaScenery(s,rnd,pick){const d0=s.d0,C=cxAt(d0+s.lot.row);LOT.C=C;LOT.row=d0+s.lot.row;
 placeAt('station',C-151,d0+s.station.at);LOT.station={x:C,d:d0+s.station.at};
 const cols=[0,1,2,3,4,5,6,7,8,9];let b=0;
 [[280,[0,1,7,8,9]],[340,[0,1,2,3,5,6,7,8]],[400,[0,2,3,4,5,6,8,9]]].forEach(([rd,ks])=>ks.forEach(k=>{const x=C+30+16*k;placeAt('paylock',x-5,d0+rd+34);placeAt('pbike_'+((b++*7+rd)%10),x-7,d0+rd)}));
 LOT.ride={aoi:C+30+16*2.5,ryo:C+30+16*4.5};   // the two empty slots in the front row (between the parked bikes)
 placeAt('booth',C-26,d0+246);placeAt('lotsign',C+124,d0+236,{shadow:false});
 placeAt('bikeshed',C-168,d0+330);placeAt('phonebooth',C-150,d0+150);placeAt('lamp',C-120,d0+40);LIGHTS.push({x:C-112,d:d0+110,r:26,col:'#ffbf70',a:0.55});
 placeAt('lamp',C-60,d0+470);LIGHTS.push({x:C-52,d:d0+540,r:26,col:'#ffbf70',a:0.55});placeAt('tree',C-170,d0+470);placeAt('plants',C-100,d0+600);placeAt('plants',C+110,d0+600);
 for(const k of[-1,1]){LIGHTS.push({x:C+k*50,d:d0+s.station.at+30,r:34,col:'#ffd08a',a:0.6})}}
let GATE=null;
SEGS.forEach(s=>{if(s.gate){const dg=s.d0+s.gate.at;GATE={d:dg};placeAt('gate_pl',edgeX(dg,'L',2)-IMG['env/gate_pl'].width,dg);placeAt('gate_pr',edgeX(dg,'R',2),dg)}});
SEGS.forEach(scenery);
OBJ.sort((a,b)=>b.d-a.d);
for(const o of OBJ){const y=row(o.d);
 if(o.sign){wg.fillStyle='#3a3440';wg.fillRect(o.x,y-12,2,12);wg.fillStyle='#140e1c';wg.fillRect(o.x-6,y-22,14,11);wg.fillStyle='#f0c040';wg.fillRect(o.x-5,y-21,12,9);wg.fillStyle='#140e1c';const dir=o.sign==='L'?1:-1;for(let t=0;t<4;t++){wg.fillRect(o.x+1+dir*(t-2)-1,y-20+t,2,1);wg.fillRect(o.x+1+dir*(t-2)-1,y-14-t,2,1)}continue}
 if(o.shadow){wg.fillStyle='rgba(20,18,32,0.2)';wg.beginPath();wg.ellipse(o.x+o.im.width/2+4,y-1,o.im.width*0.46,Math.max(3,o.im.width*0.08),0,0,7);wg.fill()}
 wg.drawImage(o.im,o.x,y-o.im.height+1)}
LANT.forEach(l=>{wg.drawImage(IMG['env/lantern'],l.x,l.y);glow(wg,l.x+4,l.y+5,9,'#ff9a50',0.35)});
if(GATE){const y=row(GATE.d),xl=Math.round(edgeX(GATE.d,'L',2)-41),xr=Math.round(edgeX(GATE.d,'R',2)+44);
 const wall=(x0,x1)=>{wg.fillStyle='#8a7e6a';wg.fillRect(x0,y-30,x1-x0,32);wg.fillStyle='#b4a68c';wg.fillRect(x0,y-33,x1-x0,4);wg.fillStyle='#6a604f';wg.fillRect(x0,y-2,x1-x0,3);
  wg.fillStyle='rgba(60,48,36,0.35)';for(let yy=y-26;yy<y-3;yy+=7)wg.fillRect(x0,yy,x1-x0,1);for(let xx=x0+((yy0=>yy0)(0));xx<x1;xx+=14){wg.fillRect(xx,y-26,1,7);wg.fillRect(xx+7,y-19,1,7);wg.fillRect(xx,y-12,1,7)}};
 wall(0,xl);wall(xr,W)}
// power lines between poles on the same side
{const bySide={L:[],R:[]};POLES.forEach(p=>bySide[p.side].push(p));wg.strokeStyle='rgba(28,20,36,0.55)';wg.lineWidth=1;
 for(const sd of['L','R']){const P=bySide[sd].sort((a,b)=>a.d-b.d);for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];for(const off of[0,3]){wg.beginPath();for(let t=0;t<=20;t++){const f=t/20;const x=lerp(a.x,b.x,f)+off,y=lerp(row(a.d)-96,row(b.d)-96,f)+off+8*4*f*(1-f);t?wg.lineTo(x,y):wg.moveTo(x,y)}wg.stroke()}}}}
// (no baked colour grade any more: the flat overworld palette stays as painted and the screen-space dusk grade below matches the overworld)
// windows glow a little: brighten warm pixels
LIGHTS.forEach(l=>glow(wg,l.x,row(l.d),l.r,l.col,l.a));
CROSS.forEach(c=>{});
const worldBlur=mk(W,N);{const g=worldBlur.getContext('2d');g.filter='blur(2px)';g.drawImage(world,0,0)}
// proto7: the full route bakes to ~14,700 rows - taller than many GPUs' max texture (8192 here, some phones too), which made every zoomed frame fall off the fast path.
// Draw from 2048-row chunks instead; the tall canvases are kept only for the capture/debug hooks.
const WCH_H=2048;const chunkify=src=>{const o=[];for(let y=0;y<N;y+=WCH_H){const h=Math.min(WCH_H,N-y),c=mk(W,h);c.getContext('2d').drawImage(src,0,y,W,h,0,0,W,h);o.push(c)}return o};
const WCH=chunkify(world),WBC=chunkify(worldBlur);
function blitW(g,arr,sx,sy,sw,sh,dx,dy,dw,dh){const ky=dh/sh;let y=Math.round(sy);const y1=y+Math.round(sh);
 while(y<y1){if(y<0){y=Math.min(y1,0);continue}const i=Math.floor(y/WCH_H);if(i>=arr.length)break;const e=Math.min(y1,(i+1)*WCH_H),h=e-y;g.drawImage(arr[i],sx,y-i*WCH_H,sw,h,dx,dy+(y-Math.round(sy))*ky,dw,h*ky);y=e}}
// screen-space dusk grade = the overworld's #sotadusk overlay at sotaDusk(2) (same two gradients, same opacities), so the chase starts in exactly the light of the Gate Plaza take-out scene.
// It eases to ~45% by the station plaza (the station scene that follows is lighter). A faint vignette sits on top.
const VIG=mk(W,H);{const g=VIG.getContext('2d');let gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(255,128,52,0.46)');gr.addColorStop(0.55,'rgba(255,104,70,0.34)');gr.addColorStop(1,'rgba(150,58,104,0.36)');g.globalAlpha=0.85;g.fillStyle=gr;g.fillRect(0,0,W,H);
 gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(30,22,92,0.62)');gr.addColorStop(1,'rgba(58,26,82,0.5)');g.globalAlpha=0.4;g.fillStyle=gr;g.fillRect(0,0,W,H);g.globalAlpha=1;
 gr=g.createRadialGradient(W/2,H*0.55,H*0.3,W/2,H*0.55,H*0.78);gr.addColorStop(0,'rgba(20,8,30,0)');gr.addColorStop(1,'rgba(20,8,30,0.14)');g.fillStyle=gr;g.fillRect(0,0,W,H)}
const GRADE_END=0.45;function gradeK(){return 1-(1-GRADE_END)*ss(clamp(S.d/(TOT-900),0,1))}
window.__geom={TOT,SEGS:SEGS.map(s=>[s.id,s.d0,s.d1])};

// ---------------- game state ----------------
let S,rng;let BAR=[],HZS=[];
const DECL={rail:420,shove:440};
// DODGE RULE: a hazard only opens its pop-up (QTE) if it is still on the rider's line at the last-second commit point; steer clear in time and nothing happens.
const TELL={glow:0.45,p0:0.36,pg:0.27,np:3,fly:0.87,land:1.17};   // Ban's glow (t=0), 3 soft red pulses, barrels lobbed in and landing right after the 3rd pulse (~1.17 s)
const BAR_TELE={rel:260,ahead:700,line:20,commit:125};      // 3 barrels 22 px apart around your line: there is always room to dodge to one side      // barrels are called out ~2 s before the commit point
const CAR_TELE={show:480,warn:28,line:22,commit:125};         // warn only when you are squarely in its path         // oncoming car: bubble when it is bearing down on your line, QTE only if still in line at commit            // these two are called out early: the bells start / Band drops back
let OBS=[];                                // knock-able roadwork cones, sawhorse, market stall, crates, A-board
let CARD=null;
const ob=(k,lat,d,key)=>{const im=IMG['env/'+k];return {k,key,lat,d,w:Math.ceil(im.width/2),h:0,vh:0,vx:0,vd:0,rot:0,spin:0,fly:false,tl:null}};
const XC=CROSS[0];
function reset(){try{if(EMB&&HOST&&HOST.reset&&typeof S!=='undefined'&&S&&S.phase)HOST.reset(S.phase)}catch(e){}rng=mulberry(SEED);S={t:0,phase:'intro',ts:1,tsT:1,d:0,v:0,act:'aoi',sp:{ryo:45,aoi:72},rx:{},ld:{ryo:0,aoi:0},
 bd:170,bv:0,imp:[],wob:0,jump:-1,jumpPending:null,ghost:0,ghostCh:null,boost:0,boostCh:null,shake:0,flash:0,swFlash:0,
 ev:null,fired:{},boostUsed:{},banner:null,parts:[],cars:[],spawned:{},truck:null,stats:{ok:0,n:0},alarm:0,train:null,stopT:0,complete:0,
 sprint:false,gapFreeze:null,taps:[],gapShown:42,hop:{ryo:-1,aoi:-1},log:[],trail:[],demo:{step:0,t0:0}};
 S.lf={ryo:1,aoi:1};S.off={ryo:15,aoi:-15};S.hd={ryo:0,aoi:0};S.rpx={};S.rpd=0;S.blf=1;S.bh=0;S.bx=undefined;S.gateOpen=0;
 S.rx.ryo=cxAt(0)+15;S.rx.aoi=cxAt(0)-15;initCmd();}
reset();
const gap=()=>(S.bd-S.d)/PXM;
const WS=SEGS.find(s=>s.cones);
const coneLane=d=>WS&&d>WS.d0+WS.cones.at-90&&d<WS.coneEnd+24;
const optsOf=ev=>ev.def.opts;
const nameOf=(o,a)=>typeof o.name==='object'?o.name[a]:o.name;
const winOf=(o,a)=>typeof o.win==='object'?o.win[a]:o.win;
function banner(big,small,col='#ffd65a'){S.banner={big,small,col,t:0}}
function imp(m,dur=1.0){S.imp.push({rate:m*PXM/dur,t:dur})}
function switchTo(ch){if(S.act===ch)return;S.act=ch;if(S.cm)S.cm.spi=0;S.swFlash=0.35;S.log.push(['switch',ch,+S.t.toFixed(2)]);
 for(let k=0;k<10;k++)S.parts.push({x:ch==='aoi'?23:367,y:23,vx:(Math.random()-0.5)*80,vy:(Math.random()-0.5)*80,life:0.4,col:ch==='aoi'?'#8ce6ff':'#ff9a6e',scr:true})}
function openEvent(type,seg){S.ev={type,def:EVENTS[type],t:4,seg,open:S.t,warn:0};S.phase='event';S.tsT=0.15;S.fired[seg.id+type]=1;if(type==='boost')S.boostUsed[seg.id]=1;S.log.push(['event',type,+S.t.toFixed(2)])}
function choose(i,auto=false){const ev=S.ev;const o=optsOf(ev)[i],a=S.act;
 if(o.who&&o.who!==a){switchTo(o.who);return}
 if(S.sp[a]<o.sp){ev.warn=0.6;return}
 S.sp[a]-=o.sp;const odds=o.odds[a];const roll=rng()*100;const ok=roll<odds;const win=winOf(o,a);
 S.log.push(['choose',ev.type,o.id,a,odds,ok,auto,+S.t.toFixed(2)]);
 S.phase='ride';S.tsT=1;S.ev=null;S.pick={i,t:0.25,type:ev.type};
 if(o.id==='cruise'){S.boostUsed[ev.seg.id]=0;return}
 S.stats.n++;if(ok)S.stats.ok++;
 const nm=nameOf(o,a);
 const apply=()=>{if(ok){if(win)imp(win,o.normal?0.8:1.0);if(o.normal){S.sp[a]=Math.min(100,S.sp[a]+8);banner(o.id==='hold'?'CLEAN LINE!':o.id==='climb'?'SMOOTH CLIMB!':'NICE WEAVE!','+'+win+'m  +8 SP','#ffd65a')}
   else{banner(nm+'!','+'+win+'m',a==='aoi'?'#8ce6ff':'#ffa070');S.flash=0.22;S.shake=0.35;
    if(o.fx==='razor'||o.fx==='needle'){S.ghost=1.1;S.ghostCh=a}if(o.fx==='boost'){S.boost=1.5;S.boostCh=a}if(o.fx!=='crest')burst(S.rx[a],S.d+S.ld[a],a==='aoi'?'#8ce6ff':'#ffb040')}}
  else{imp(o.lose,1.1);S.wob=1.2;banner(o.normal?'WOBBLE!':nm+' FAILED','-'+Math.abs(o.lose)+'m  '+(auto?'(auto)':''),'#ff6b5a');S.shake=0.25}};
 if(o.fx==='crest'||(ev.type==='hill')){S.jumpPending={ok,apply,fx:o.fx,ch:a,crestD:ev.seg.d0+ev.seg.len*(ev.seg.crest||0.7)};banner(o.fx?'GO FOR IT!':'STEADY...',(o.fx?'jump at the crest':'hold the throttle'),'#ffd65a');S.banner.hold=true}
 else apply()}
function tap(x,y){
 if(S.end){if(!EMB&&S.end.t>2.2)reset();return}
 if(S.phase==='park')return;
 if(S.phase==='complete'||S.phase==='lost'){if(x>110&&x<280&&y>(S.phase==='lost'?126:184)&&y<(S.phase==='lost'?156:214)){reset()}return}
 if(y<46){S.fing={x,y,t:0,mode:'ring'};if(x<120)switchTo('aoi');else if(x>270)switchTo('ryo');else if(x>=160&&x<=230&&y>=22&&window.SFX){SFX.toggle()}return}
 if(S.cm){S.fing={x,y,t:0,mode:'ring'};cmTap(x,y);return}
 if(S.phase!=='ride')return;
 for(const h of HZS){if(h.state==='far'&&!h.def.noGlint){const rel=h.gd-(S.d+S.ld[S.act]),gx=cxAt(h.gd)+(h.glat||0),gy=sy(h.gd)-10;if(rel>0&&rel<570&&Math.hypot(x-gx,y-gy)<46){h.tapRing=true;S.fing={x:gx,y:gy,t:0,mode:'dot',w:{x:gx,d:h.gd,oy:-10}};openCmd('intercept',h);return}}}
 if(y>100&&y<RY-24){if(S.cool>0||!boostOK()){if(!(S.tag&&S.tag.pri))S.tag={t:S.cool>0||S.t-(S.lastOpen||-99)<POP_GAP?'BOOST COOLING':'HAZARD AHEAD',tt:1.0};return}S.fing={x,y,t:0,mode:'dot'};openCmd('boost');S.boostUsed[segAt(S.d).id]=1}}
// ---- touch / mouse input: tap = intercept / boost / pop-up buttons; drag left-right = steer, drag up/down = small position drift only (no speed change)
var HINTS=[[25,'DRAG TO STEER'],[150,'TAP ROAD: BOOST']];
// STEERING (heavier scooters): the drag sets a TARGET offset (finger px * gain); the scooter chases it through a damped spring with a capped
// acceleration and speed, so a lane change takes real input and ~0.5 s instead of snapping in ~0.2 s. No dead time: it starts moving the frame the finger moves.
// uy: a small purely-visual up/down drift of the player's scooter that follows the vertical drag (never touches S.d, the gap, hit boxes or keep-up).
const BAN_PACE=0;   // Ban cruises at the riders' own speed once locked (was +4 px/s, balanced against the old drag-up speed-up, which is gone: the road-tap BOOST is now the only way to close the gap)
const STEER={gain:0.72,wn:6.5,zeta:1.1,amax:1100,vmax:190,uyGain:0.2,uyMax:12,uyRate:7};
function busy(){return !!S.cm&&S.phase==='cmd'}
var PT={on:false,id:null,x0:0,y0:0,x:0,y:0,moved:false,ux0:0,t0:0};
const toXY=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
function pdown(x,y,id){if(window.SFX)SFX.unlock();
 if(S.phase==='complete'||S.phase==='lost'||y<46||busy()||S.phase!=='ride'){tap(x,y);return}   // (park: tap() ignores it)
 PT.on=true;PT.id=id;PT.x0=PT.x=x;PT.y0=PT.y=y;PT.moved=false;PT.ux0=S.ux||0;PT.t0=S.t}
function pmove(x,y,id){if(!PT.on||id!==PT.id)return;PT.x=x;PT.y=y;if(!PT.moved&&Math.hypot(x-PT.x0,y-PT.y0)>12){PT.moved=true;PT.ux0=S.ux||0;PT.x0=PT.x0;}}
function pup(id){if(!PT.on||id!==PT.id)return;const wasTap=!PT.moved;PT.on=false;if(wasTap)tap(PT.x0,PT.y0)}
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}const q=toXY(e);pdown(q[0],q[1],e.pointerId)});
cv.addEventListener('pointermove',e=>{e.preventDefault();const q=toXY(e);pmove(q[0],q[1],e.pointerId)});
cv.addEventListener('pointerup',e=>{e.preventDefault();if(window.SFX)SFX.unlock();pup(e.pointerId)});
cv.addEventListener('pointercancel',e=>{PT.on=false});
cv.addEventListener('touchstart',e=>{e.preventDefault();if(window.SFX)SFX.unlock()},{passive:false});
cv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
cv.addEventListener('touchend',e=>{if(window.SFX)SFX.unlock()});
cv.addEventListener('contextmenu',e=>e.preventDefault());

// ---- ONCOMING CARS: the old plain collision is now an ability event. A car in the left lane only calls a QTE if it is still on your line at the commit point.
// Steer out of its path in time and nothing happens (no pop-up, no penalty). Pass the QTE: you swerve clear. Fail: knocked sideways, speed and gap lost.
function carEvents(dt){const lead=S.act;let best=null,bestRel=1e9;
 for(const c of S.cars){if(c.sxv){c.sx=(c.sx||0)+c.sxv*dt;c.sxv*=Math.pow(0.1,dt)}
  if(c.done||c.scr)continue;
  if(c.aim)c.sx=(c.sx||0)+(c.aimSx-(c.sx||0))*Math.min(1,2.2*dt);
  const cX=laneX(c.d,'L')+(c.sx||0),rel=c.d-(S.d+S.ld[lead]);
  if(!c.ev)c.ev={key:'car',def:CMD.car,gd:c.d,glat:0,state:'far',decT:0,car:c};
  const ev=c.ev;ev.gd=c.d;ev.glat=cX-cxAt(c.d);
  let dxm=1e9;for(const ch of['ryo','aoi']){const dc=c.d-(S.d+S.ld[ch]);if(dc>-40&&dc<CAR_TELE.show)dxm=Math.min(dxm,Math.abs(S.rx[ch]-cX))}
  if(rel<-70){c.done=true;ev.state='done';continue}
  if(rel>0&&rel<CAR_TELE.show&&dxm<CAR_TELE.warn&&rel<bestRel){best=c;bestRel=rel}
  c._dxm=dxm;c._rel=rel}
 // ONE call-out at most: only the nearest car that is actually bearing down on your line
 for(const c of S.cars){const ev=c.ev;if(!ev||c.done||c.scr||!(ev.state==='far'||ev.state==='declared'))continue;
  if(c===best){ev.state='declared';ev.decT=Math.min(1,ev.decT+dt)}else{ev.state='far';ev.decT=0}}
 for(const c of S.cars){if(c.done||c.scr||c._dxm===undefined)continue;const dxm=c._dxm,rel=c._rel;
  if(dxm<CAR_TELE.line&&rel<=CAR_TELE.commit&&rel>-30&&(!S.cm||S.cm.phase!=='open')){openCmd('counter',c.ev);return}
  if(dxm>=CAR_TELE.line&&dxm<44&&rel<30&&rel>-30&&!c.honked){c.honked=true;snd('horn');S.stats.near=(S.stats.near||0)+1;S.log.push(['near',lead,+S.t.toFixed(2)]);
   if(!S.cm&&S.t>=(S.ccNext||0)&&!(S.tag&&S.tag.pri)){S.tag={t:'CLOSE CALL!',tt:0.9};S.ccNext=S.t+3}}}}
function carSide(cm){const c=cm.hz.car,lead=S.act;return (S.rx[lead]-(laneX(c.d,'L')+(c.sx||0)))>0?1:-1}
function carWin(cm){const c=cm.hz.car,lead=S.act;let dir=1;if(S.ux>40)dir=-1;c.scr=null;c.done=true;c.sxv=-dir*80;
 S.ux=clamp(S.ux,-72,72);S.uxT=clamp(S.ux+dir*38,-72,72);S.uv=dir*STEER.vmax;S.tag={t:'SWERVED CLEAR!',tt:1.2};S.stats.carok=(S.stats.carok||0)+1;S.log.push(['carClear',lead,+S.t.toFixed(2)])}
function carLose(cm){const c=cm.hz.car,lead=S.act,dir=carSide(cm);c.scr=null;c.done=true;c.hit=true;c.sxv=-dir*80;
 imp(-3,1.2);S.v=Math.max(30,S.v*0.5);S.ux=clamp(S.ux+dir*26,-72,72);S.uxT=S.ux;S.uv=dir*STEER.vmax;S.tag={t:'KNOCKED BACK! -6m',tt:1.4};snd('hit');S.stats.crash=(S.stats.crash||0)+1;S.log.push(['crash',lead,+S.t.toFixed(2)])}
function update(dt){S.t+=dt;S.ts+=(S.tsT-S.ts)*Math.min(1,dt*10);const w=dt*S.ts;
 const sg=segAt(S.d),V=V0*(sg.speed||1);S.gateOpen=clamp(ss((S.t-0.5)/0.7),0,1);
 // intro cinematic
 if(S.phase==='intro'){const t=S.t;
  if(t<1.3)S.dlg=['BAN','Later, kids. Try and keep up!','#c49aff'];else if(t<3.2)S.dlg=['RYO',EMB?'Keep up? Watch us.':'Aoi - scooters, NOW!','#ff9a6e'];else S.dlg=null;
  const _vk=S.dlg?(S.dlg[0]+'|'+S.dlg[1]):'';if(_vk!==S._lastVoice){S._lastVoice=_vk;try{const _cv=(window.parent&&window.parent.CH1_VOICE)||window.CH1_VOICE;if(_cv){if(S.dlg)_cv.playLine(S.dlg[0].toLowerCase(),S.dlg[1],{source:'chase/game.js:342'});else _cv.stop('chase:intro:end');}}catch(_e){}}
  if(t>0.7&&t<=1.3&&Math.random()<0.5)S.parts.push({x:cxAt(S.bd)-5+Math.random()*3,d:S.bd,vx:(Math.random()-0.5)*14,vd:-14,life:0.5,col:'#a89eae'});
  if(t>1.3){S.bv=S.bd<340?Math.min(280,S.bv+520*dt):Math.max(V*0.12,S.bv-600*dt);S.bd+=S.bv*dt;if(Math.random()<0.6)S.parts.push({x:cxAt(S.bd)-6+Math.random()*4,d:S.bd,vx:(Math.random()-0.5)*20,vd:-20,life:0.6,col:'#9a90a0'})}
  if(t>1.9&&S.hop.ryo<0){S.hop.ryo=t;dust(S.rx.ryo,0)}if(t>2.25&&S.hop.aoi<0){S.hop.aoi=t;dust(S.rx.aoi,0)}
  if(t>3.2&&!S.go){S.go=1;banner('GO!','after him!','#ffd65a')}
  if(t>3.5){S.phase='ride';S.bv=V}}
 // riders
 if(S.phase!=='intro'){let extra=0;S.imp=S.imp.filter(m=>{extra+=m.rate;m.t-=w;return m.t>0});
  {if(busy())PT.on=false;let vmT=1;if(PT.on&&PT.moved&&S.phase==='ride'&&!busy()){/* up/down drag is position-only (S.uy): it never changes speed or the gap (Ernest t3979u); tapping the road (BOOST) is the only speed-up */S.uxT=clamp(PT.ux0+(PT.x-PT.x0)*STEER.gain,-72,72);S.uyT=clamp((PT.y-PT.y0)*STEER.uyGain,-STEER.uyMax,STEER.uyMax)}else if(!PT.on||busy()||S.phase!=='ride')S.uyT=0
  S.vm+=(vmT-S.vm)*Math.min(1,5*dt);{const n=Math.max(1,Math.ceil(dt/(1/90))),h=dt/n;for(let i=0;i<n;i++){let a=STEER.wn*STEER.wn*(S.uxT-S.ux)-2*STEER.zeta*STEER.wn*(S.uv||0);a=clamp(a,-STEER.amax,STEER.amax);S.uv=clamp((S.uv||0)+a*h,-STEER.vmax,STEER.vmax);S.ux+=S.uv*h}S.uy=(S.uy||0)+((S.uyT||0)-(S.uy||0))*Math.min(1,STEER.uyRate*dt)}if(busy()||S.phase!=='ride'){S.uxT*=Math.pow(0.05,dt)}}
  let vT=(V+extra)*S.vm;if(S.phase==='lost')vT=V*0.5;let vb=1e9;
  if(S.park){vb=Math.sqrt(2*70*Math.max(0,LOT.row-S.d));vT=Math.min(V*0.9,vb)}
  S.v+=(vT-S.v)*Math.min(1,(S.v<vT&&S.t<5?2.2:4)*w);if(S.park){S.v=Math.min(S.v,vb);if(LOT.row-S.d<0.5)S.v=0}
  if(S.xhold){const ds=S.xhold.ds;S.v=Math.min(S.v,Math.sqrt(2*240*Math.max(0,ds-S.d)));if(ds-S.d<1)S.v=0;if(S.v<2)S.v=0}S.d+=S.v*w;
  // Bando
  if(gap()<=38)S.bLock=true;let bT=V+BAN_PACE+(S.sprint?170:0)+(S.bsp>0?CMD.conf.BAND_SPRINT:0);if(!S.bLock)bT=V*0.12;else if(gap()<24)bT+=(24-gap())*7;   // Band pulls away when you close in too much
  if(S.xhold)bT=V*0.15;else if(S.t<(S.xgrace||0))bT=Math.min(bT,V*0.85);if(S.brk)bT=V+300;   // the gate cost you time, but the chase isn't over: Band eases while you catch back upif(S.bpark)bT=0;
  if(SIM&&S.bLock&&Math.floor(S.t/2)!==S.lg){S.lg=Math.floor(S.t/2);S.log.push(['g',+S.t.toFixed(0),Math.round(gap()),+S.vm.toFixed(2)])}
  if(!S.bpark){S.bv+=(bT-S.bv)*Math.min(1,2*w);S.bd+=S.bv*w}
  if(S.shv&&!S.shv.done){S.shv.t+=w;const tg=S.d+S.ld[S.act]+34;S.bd+=(tg-S.bd)*Math.min(1,2.6*w);S.bv=S.v}
  else if(!S.bpark&&S.bd<S.d+18*PXM){S.bd+=(S.d+18*PXM-S.bd)*Math.min(1,6*w);if(S.bd<S.d+10*PXM)S.bd=S.d+10*PXM}{const bl=(coneLane(S.bd)||coneLane(S.bd+260))?-1:1;S.blf+=(bl-S.blf)*Math.min(1,1.3*w);const hb=hwAt(S.bd);const nx=cxAt(S.bd)+bandLatUpdate(w,hb);
   if(S.bx!==undefined&&S.bd-S.bpd>0.05)S.bh+=((nx-S.bx)/(S.bd-S.bpd)-S.bh)*Math.min(1,10*w);S.bx=nx;S.bpd=S.bd}
  if(!S.bpark&&Math.random()<0.35*S.ts)S.parts.push({x:(S.bx||0)-6,d:S.bd+2,vx:-10,vd:-30,life:0.5,col:'#8a8094'});
  if(S.phase==='ride'&&S.wob<=0){S.sp.ryo=Math.min(CMD.conf.SP_MAX,S.sp.ryo+CMD.conf.SP_REGEN*w);S.sp.aoi=Math.min(CMD.conf.SP_MAX,S.sp.aoi+CMD.conf.SP_REGEN*w)}}
 if(S.bsp>0)S.bsp-=w;if(S.phase==='ride'&&!busy())for(const sg of SEGS)if(sg.sprint&&!S.fired[sg.id+'bs']&&S.d>=sg.d0+sg.sprint.at){S.fired[sg.id+'bs']=1;S.bsp=1.6;S.tag={t:('BAN SPRINTS!'),tt:1.6};snd('boost');S.log.push(['sprint',+S.t.toFixed(2),Math.round(gap())])}
 if(S.phase==='ride'&&!busy()&&!S.tag&&S.hint<HINTS.length&&S.d>=HINTS[S.hint][0]){S.tag={t:HINTS[S.hint][1],tt:3.2};S.hint++}
 // events
 if(S.phase==='ride'){for(const s of SEGS){if(s.event&&!S.fired[s.id+s.event.type]&&S.d>=s.d0+s.event.at&&S.d<s.d1){openEvent(s.event.type,s);break}}}
 if(S.phase==='event'){S.ev.t-=dt;if(S.ev.warn>0)S.ev.warn-=dt;if(S.ev.t<=0){const i=optsOf(S.ev).findIndex(o=>o.normal);choose(i,true)}}
 // crest / hill resolution happens at the crest
 if(S.jumpPending&&S.d>=S.jumpPending.crestD-26){const J=S.jumpPending;S.jumpPending=null;J.apply();if(J.fx==='crest'&&J.ok){S.jump=0;S.jumpCh=J.ch;burst(S.rx[J.ch],S.d+S.ld[J.ch],'#ffb040')}}
 if(S.jump>=0){S.jump+=w;if(S.jump>0.85){S.jump=-1;dust(S.rx[S.jumpCh],S.d+S.ld[S.jumpCh]);S.shake=0.2}}
 // truck & cones lane logic
 for(const s of SEGS){if(s.truck&&!S.truck&&S.d>s.d0-300)S.truck={d:s.d0+s.truck.at,v:s.truck.speed,seg:s}}
 if(S.truck){S.truck.d+=S.truck.v*w;if(S.truck.d>S.truck.seg.coneEnd-50)S.truck.d=S.truck.seg.coneEnd-50}
 const lane=(WS&&S.fired[WS.id+'obstacle']&&S.phase!=='event'&&(coneLane(S.d)||coneLane(S.d+260)))?'L':'R';
 // rider positions: exact road-following (centreline + lane + small smoothed offset), clamped to the carriageway
 const narrow=hwAt(S.d)<52;
 const parkK=S.park?ss((S.d-(LOT.row-300))/250):0;if(S.park)S.uxT=0;
 for(const ch of['ryo','aoi']){const act=ch===S.act;const ldT=(act&&!S.park)?24:0;S.ld[ch]+=(ldT-S.ld[ch])*Math.min(1,4*dt);
  const dd=S.d+S.ld[ch];let zl=null;for(const z of S.zones)if(dd>z.d0&&dd<z.d1)zl=z.lf;
  if(zl!==null)S.lf[ch]+=(zl-S.lf[ch])*Math.min(1,2.6*w);else S.lf[ch]+=((lane==='L'?-1:1)-S.lf[ch])*Math.min(1,1.3*dt);
  S.off[ch]+=((ch==='aoi'?-1:1)*15-S.off[ch])*Math.min(1,6*dt);
  const hd=hwAt(dd);let x=cxAt(dd)+S.lf[ch]*hd*0.5*laneFrac(hd)+S.off[ch]+S.ux;
  if(S.wob>0&&act)x+=Math.sin(S.t*28)*2;if(S.ghost>0&&S.ghostCh===ch&&lane==='L')x+=Math.sin(S.t*14)*3;
  const lim=hwhAt(dd)-13;x=clamp(x,cxAt(dd)-lim,cxAt(dd)+lim);if(S.park){x=lerp(x,LOT.ride[ch],parkK);if(parkK>0.95)S.hd[ch]*=Math.pow(0.02,dt)}
  if(S.rpx[ch]!==undefined&&S.d-S.rpd>0.05)S.hd[ch]+=((x-S.rpx[ch])/(S.d-S.rpd)-S.hd[ch])*Math.min(1,10*w+0.02);
  S.rpx[ch]=x;S.rx[ch]=x}
 S.rpd=S.d;
 if(S.phase==='ride'&&!busy())carEvents(dt);
 // traffic: collision-aware, obeys gates
 for(const s of SEGS)(s.traffic||[]).forEach((c,i)=>{const key=s.id+i;if(!S.spawned[key]&&S.d+760>s.d0+c.at){S.spawned[key]=1;S.cars.push({k:'veh/car_'+c.car,d:s.d0+c.at,v:c.speed,v0:c.speed})}});
 const ents=[];if(S.bx!==undefined)ents.push({x:S.bx,d:S.bd});if(S.truck)ents.push({x:laneX(S.truck.d,'R')+4,d:S.truck.d,big:1});
 const gateBlock=XC&&S.xg&&!(S.xg.up!==undefined&&S.xT-S.xg.up>0.6);
 const stopFor=(room)=>Math.sqrt(2*200*Math.max(0,room));
 S.cars.forEach(c=>{if(c.aim){if(!c.scr)c.d-=c.v*w;c.x=laneX(c.d,'L');return}let vt=c.v0;const cx=laneX(c.d,'L');
  if(gateBlock&&c.d>=XC.dX+34)vt=Math.min(vt,stopFor(c.d-(XC.dX+40)));
  for(const o of S.cars)if(o!==c&&o.d<c.d&&c.d-o.d<130)vt=Math.min(vt,stopFor(c.d-o.d-66));
  for(const e of ents)if(e.d<=c.d+14&&c.d-e.d<130&&Math.abs(e.x-cx)<(e.big?46:40))vt=Math.min(vt,stopFor(c.d-e.d-46));
  c.v+=(vt-c.v)*Math.min(1,8*w);if(vt<=0.5&&c.v<2)c.v=0;if(!c.scr)c.d-=c.v*w;c.x=cx});
 S.cars=S.cars.filter(c=>c.d>S.d-300);
 for(const s of SEGS)if(s.oncoming&&!S.fired[s.id+'onc']&&S.phase==='ride'&&!S.cm&&S.d>=s.d0+s.oncoming.at){S.fired[s.id+'onc']=1;const d=S.d+S.ld[S.act]+1000,lim=hwhAt(d)-14,ax=clamp(S.rx.aoi-cxAt(d),-lim,lim);S.cars.push({k:'veh/car_sedan_red',d,v:120,v0:120,aim:true,aimSx:cxAt(d)+ax-laneX(d,'L'),sx:0});S.log.push(['oncoming',s.id,+S.t.toFixed(2)])}   // ONE scripted overtaking car that drifts onto Aoi's line: a normal run meets it
 updP7(dt,w);
 if(S.phase==='ride'&&S.bLock&&!S.sprint&&!S.xhold&&!(S.t<(S.xgrace||0))&&!S.brk&&!S.shv&&gap()>LOST){S.phase='lost';S.tsT=0.4;S.lostT=S.t}
updateCmd(dt,w);
 // timers / fx
 S.gapShown+=((S.gapFreeze!==null&&S.gapFreeze!==undefined?S.gapFreeze:gap())-S.gapShown)*Math.min(1,6*dt);
 for(const k of['wob','ghost','boost','shake','flash','swFlash'])if(S[k]>0)S[k]-=dt;
 if(S.banner){if(!(S.banner.hold&&S.jumpPending))S.banner.t=S.banner.hold?Math.min(S.banner.t+dt,1.0):S.banner.t+dt;if(S.banner.hold&&!S.jumpPending)S.banner.hold=false;if(S.banner.t>1.5)S.banner=null}
 if(S.pick){S.pick.t-=dt;if(S.pick.t<=0)S.pick=null}
 S.taps.forEach(p=>p.t+=dt);S.taps=S.taps.filter(p=>p.t<0.45);
 if(S.boost>0&&Math.random()<0.8){const ch=S.boostCh;S.parts.push({x:S.rx[ch]+(Math.random()-0.5)*6,d:S.d+S.ld[ch]-4,vx:(Math.random()-0.5)*30,vd:-60,life:0.35,col:ch==='ryo'?'#ffb040':'#9ad8ff'})}
 if(S.ghost>0&&Math.floor(S.t*30)%2===0){const ch=S.ghostCh;S.trail.push({ch,x:S.rx[ch],d:S.d+S.ld[ch],k:riderKey(ch,true),life:0.3})}
 S.trail.forEach(g=>g.life-=dt);S.trail=S.trail.filter(g=>g.life>0);
 S.parts.forEach(p=>{p.life-=dt;p.x+=p.vx*dt;if(p.scr)p.y+=p.vy*dt;else p.d+=p.vd*dt});S.parts=S.parts.filter(p=>p.life>0);
}
function burst(x,d,col){for(let k=0;k<22;k++){const a=k/22*Math.PI*2;S.parts.push({x,d:d+14,vx:Math.cos(a)*90,vd:Math.sin(a)*90,life:0.45,col})}}
function dust(x,d){for(let k=0;k<10;k++)S.parts.push({x:x+(Math.random()-0.5)*12,d:d+Math.random()*4,vx:(Math.random()-0.5)*40,vd:(Math.random()-0.2)*20,life:0.5,col:'#c8b8a0'})}
function riderView(ch){const h=S.hd[ch],a=Math.abs(h);let v='up',mir=false;const vs=S.vs||(S.vs={});
 vs[ch]=vs[ch]?a>=0.26:a>=0.36; // hysteresis: no flicker between the sheared 'up' frame and the diagonal frame
 if(vs[ch]){v='diag';mir=h<0}
 if(S.wob>0&&ch===S.act)v=(Math.floor(S.t*12)%2)?'up_leanL':'up_leanR';
 return [v,mir]}
function riderKey(ch,base=false){const [v,mir]=riderView(ch);const fi=((Math.floor(S.d/14)%3)+3)%3;   /* fix: S.d is negative before the start line; a negative frame index crashed drawRider */
 if(v.startsWith('up_lean'))return 'spr/'+ch+'_'+v+'_0';return 'spr/'+ch+'_'+v+'_'+fi}

// ---------------- render ----------------
const sy=d=>Math.round(RY-(d-S.d));
function drawSpr(key,X,footY,mir=false,baseKey=null,img=null){const im=img||IMG[key];if(!im)return;const m=meta(key);let left,top;
 if(baseKey){const b=meta(baseKey);const hx=X-b.cx+b.hx,hy=footY-b.foot+b.top;left=hx-m.hx;top=hy-m.top}else{left=X-m.cx;top=footY-m.foot}
 left=Math.round(left);top=Math.round(top);
 if(mir){ctx.save();ctx.scale(-1,1);ctx.drawImage(im,Math.round(left-2*X),top);ctx.restore()}else ctx.drawImage(im,left,top)}
function drawShear(key,X,foot,slope,k=0.85){const im=IMG[key],m=meta(key);if(Math.abs(slope)<0.04){drawSpr(key,X,foot);return}
 const left=Math.round(X-m.cx),top=foot-m.foot;for(let r=0;r<im.height;r++){const sh=Math.round(slope*(m.foot-r)*k);ctx.drawImage(im,0,r,im.width,1,left+sh,top+r,im.width,1)}}
function drawLeaf(x0,x1,y){if(x1-x0<1)return;x0=Math.round(x0);x1=Math.round(x1);ctx.fillStyle='#16121c';ctx.fillRect(x0,y-30,x1-x0,26);ctx.fillStyle='#4a4654';ctx.fillRect(x0,y-29,x1-x0,2);ctx.fillRect(x0,y-7,x1-x0,2);
 ctx.fillStyle='#2e2a36';for(let x=x0+2;x<x1-1;x+=4)ctx.fillRect(x,y-27,2,20);ctx.fillStyle='#7a7688';for(let x=x0+2;x<x1-1;x+=4)ctx.fillRect(x,y-27,1,3)}
function shadowAt(x,y,w,a=0.38){ctx.fillStyle=`rgba(20,18,32,${(a*0.72).toFixed(3)})`;ctx.beginPath();ctx.ellipse(Math.round(x)+1,y,w,Math.max(2,w*0.28),0,0,7);ctx.fill()}
const swayOf=ph=>Math.sin(S.t*1.7+ph)>0.6?1:0; // Band only: at most a 1px slow sway. Riders keep the proto2 3-frame bob (rhythm unchanged) at 1/3 height - see tools/soften_bob.py
function drawRider(ch){const dd=S.d+S.ld[ch];const fo=fxRider(ch);const X=S.rx[ch]+fo.x;let foot=sy(dd)+Math.round((S.uy||0)*(ch===S.act?1:0.5));let [v,mir]=riderView(ch);const fi=((Math.floor(S.d/14)%3)+3)%3;   /* fix: S.d is negative before the start line; a negative frame index crashed drawRider */
 let jh=fo.h;if(S.jump>=0&&S.jumpCh===ch)jh=Math.round(Math.sin(Math.PI*Math.min(1,S.jump/0.85))*30);
 let hop=0;if(S.phase==='intro'&&!EMB){const h=S.hop[ch];if(h<0)return;const k=S.t-h;if(k<0.3)hop=Math.round((1-k/0.3)*14);else if(k<0.4)hop=-1}
 shadowAt(X,foot,jh?Math.max(3,8-jh/5):8,jh?0.25:0.38);
 const boosting=S.boost>0&&S.boostCh===ch;let key,base=null;
 if(v.startsWith('up_lean')&&!boosting)key='spr/'+ch+'_'+v+'_0';
 else{const vb=v.startsWith('up')?'up':v;key='spr/'+ch+'_'+vb+(boosting?'_boost':'')+'_'+fi;if(boosting)base='spr/'+ch+'_'+vb+'_0'}
 if(ch===S.act&&S.phase!=='intro'){ctx.fillStyle=ch==='aoi'?'rgba(140,230,255,0.55)':'rgba(255,150,110,0.55)';const yy=foot+3;ctx.fillRect(Math.round(X)-5,yy,11,1);ctx.fillRect(Math.round(X)-7,yy-1,2,1);ctx.fillRect(Math.round(X)+6,yy-1,2,1)}
 const hh=S.hd[ch];if(v==='up'&&!boosting&&!(S.wob>0&&ch===S.act)&&Math.abs(hh)>=0.05)drawShear(key,X,foot-jh-hop,clamp(hh,-0.36,0.36),0.7);else drawSpr(key,X,foot-jh-hop,mir,base)}
function drawBando(X,y){const h=S.bh;const a=Math.abs(h);if(IMG['veh/bando_up']&&a<0.36){drawShear('veh/bando_up',X,y,clamp(h,-0.36,0.36),0.7)}else drawSpr('veh/bando_diagup',X,y,h<0)}
function drawObs(o){const im=IMG['env/'+o.k];if(!im)return;const X=Math.round(cxAt(o.d)+o.lat),y=sy(o.d);if(y<-40||y>H+40)return;shadowAt(X,y,Math.max(4,o.w-1),o.h>2?0.2:0.32);const yy=y-Math.round(o.h);
 if(Math.abs(o.rot)>0.05){ctx.save();ctx.translate(X,yy-im.height/2);ctx.rotate(o.rot);ctx.drawImage(im,-Math.round(im.width/2),-Math.round(im.height/2));ctx.restore()}else ctx.drawImage(im,X-Math.round(im.width/2),yy-im.height+1)}
function drawShutters(){for(const q of SHOPS){if(q.t0<0||S.t<q.t0)continue;const k=ss((S.t-q.t0)/0.9),top=sy(q.d)-q.h+1+64,hh=Math.round(21*k);if(top>H||top<-40||hh<1)continue;const x0=Math.round(q.x)+6,ww=q.w-12;
 ctx.fillStyle='#a2a8b0';ctx.fillRect(x0,top,ww,hh);ctx.fillStyle='#7e848d';for(let y=top+2;y<top+hh;y+=3)ctx.fillRect(x0,y,ww,1);ctx.fillStyle='#6d737c';ctx.fillRect(x0,top+hh-3,ww,2);ctx.fillStyle='#25212b';ctx.fillRect(x0,top+hh-1,ww,1)}}
function drawArm(px,py,len,ang,dir){for(let t=0;t<len;t++){const x=Math.round(px+dir*Math.cos(ang)*t),y=Math.round(py-Math.sin(ang)*t);ctx.fillStyle='#140e1c';ctx.fillRect(x-1,y-1,3,3)}
 for(let t=0;t<len;t++){const x=Math.round(px+dir*Math.cos(ang)*t),y=Math.round(py-Math.sin(ang)*t);ctx.fillStyle=(Math.floor(t/5)%2)?'#f0c838':'#2a2230';ctx.fillRect(x,y,1,1);ctx.fillRect(x,y-1,1,1)}
 ctx.fillStyle='#4a4450';ctx.fillRect(Math.round(px)-3,Math.round(py)-3,6,6)}
function drawTrain(x,yb){const L=140,G=4;for(let c=0;c<4;c++){const x0=Math.round(x+c*(L+G));if(x0>W||x0+L<0)continue;
 ctx.fillStyle='#140e1c';ctx.fillRect(x0-1,yb-47,L+2,49);ctx.fillStyle='#8c909a';ctx.fillRect(x0,yb-46,L,14);ctx.fillStyle='#a6aab4';ctx.fillRect(x0,yb-46,L,2);ctx.fillStyle='#767a84';ctx.fillRect(x0,yb-34,L,2);
 ctx.fillStyle='#5c606a';ctx.fillRect(x0+22,yb-44,18,8);ctx.fillRect(x0+L-40,yb-44,18,8);ctx.fillStyle='#484c56';ctx.fillRect(x0+60,yb-42,20,4);
 ctx.fillStyle='#c8ccd6';ctx.fillRect(x0,yb-32,L,32);ctx.fillStyle='#e0e4ec';ctx.fillRect(x0,yb-32,L,2);ctx.fillStyle='#3c9a60';ctx.fillRect(x0,yb-11,L,4);ctx.fillStyle='#e07a30';ctx.fillRect(x0,yb-7,L,1);
 for(let k=0;k<8;k++){const wx=x0+7+k*17;ctx.fillStyle='#2a3450';ctx.fillRect(wx,yb-27,11,10);ctx.fillStyle=(k+c)%3?'#e8c88a':'#c0a070';ctx.fillRect(wx+1,yb-26,9,3)}
 ctx.fillStyle='#9a9ea8';ctx.fillRect(x0+34,yb-30,1,26);ctx.fillRect(x0+L-34,yb-30,1,26);ctx.fillStyle='#24202a';ctx.fillRect(x0+8,yb,10,3);ctx.fillRect(x0+L-18,yb,10,3);
 if(c===0){ctx.fillStyle='#1c2236';ctx.fillRect(x0,yb-28,7,16);glow(ctx,x0+1,yb-4,18,'#fff2c0',0.8)}}}
function render(){if(S.end){renderEnd();return}const shx=S.shake>0?Math.round(Math.sin(S.t*90)*1.5):0,shy=S.shake>0?Math.round(Math.cos(S.t*77)):0;
 const top=row(S.d+RY);ctx.imageSmoothingEnabled=false;const cam=camParams();ctx.fillStyle='#14102a';ctx.fillRect(0,0,W,H);ctx.save();applyCam(cam);
 blitW(ctx,WCH,0,top-shy,W,H,shx,0,W,H);
 const bands=[[0,46,1],[46,92,0.7],[92,140,0.35],[730,790,0.35],[790,H,0.75]];
 for(const[a,b,al]of bands){ctx.globalAlpha=al;blitW(ctx,WBC,0,top+a-shy,W,b-a,shx,a,W,b-a)}ctx.globalAlpha=1;
 if(S.dim>0.003){ctx.fillStyle='rgba(12,26,58,'+S.dim+')';ctx.fillRect(-W,-H,3*W,3*H)}
 ctx.restore();if(S.zk>0.02)drawRadial(195,432,S.zk,S.cm&&S.cm.kind==='intercept'?'#fff0d8':'#d6e6fa');ctx.save();applyCam(cam);
 ctx.save();ctx.translate(shx,0);
 // dynamic entities sorted far->near
 const L=[];
 S.cars.forEach(c=>L.push([c.d,()=>{const X=Math.round(laneX(c.d,'L')+(c.sx||0));const y=sy(c.d);const f0=c.f===undefined?(y<250?0:y<470?1:2):c.f;let f=f0;if(f0===0&&y>266)f=1;else if(f0===1&&y<234)f=0;else if(f0===1&&y>486)f=2;else if(f0===2&&y<454)f=1;c.f=f;
  const key=c.k+'_'+f,im=IMG[key];if(!im)return;shadowAt(X,y,(im.width-4)/2+3,0.35);drawSpr(key,X,y);
  const hw=Math.round((im.width-4)*0.34),ly=y-[9,5,2][f];glow(ctx,X-hw,ly,10,'#fff0c0',0.45);glow(ctx,X+hw,ly,10,'#fff0c0',0.45)}]));
 if(S.truck){const T=S.truck;L.push([T.d,()=>{const X=Math.round(laneX(T.d,'R')+4),y=sy(T.d);shadowAt(X,y,18);drawShear('env/truck_back',X,y,slopeAt(T.d));if(Math.floor(S.t*3)%2){glow(ctx,X-15,y-12,10,'#ffb040',0.9);glow(ctx,X+15,y-12,10,'#ffb040',0.9)}}])}
 if(S.bpark){const P=S.bpark;L.push([P.d,()=>{const y=sy(P.d);if(y<-60||y>H+60)return;shadowAt(P.x+2,y,13,0.3);drawSpr('env/band_bike',P.x,y)}])}
 OBS.forEach(o=>L.push([o.d,()=>drawObs(o)]));
 if(!S.bpark)L.push([S.bd,()=>{const rk=S.bandRock>0?Math.round(Math.sin(S.t*50)*5*Math.min(1,S.bandRock*2)):0;const X=Math.round(S.bx!==undefined?S.bx:cxAt(S.bd))+rk,y=sy(S.bd);if(y<-40)return;shadowAt(X,y,13);if(UI)uiBanTell(X,y);drawBando(X,y+swayOf(4.2));glow(ctx,X-12,y-8,7,'#ff3030',0.55);if(UI&&S.bsp>0)uiSprintFx(X,y)}]);

 if(S.zk>0.02){const ch=S.act;L.push([S.d+S.ld[ch]+0.6,()=>drawAura(S.rx[ch],sy(S.d+S.ld[ch]),ch==='aoi'?'#7fe8ff':'#ffb0a8',S.zk)])}
 for(const ch of['ryo','aoi'])L.push([S.d+S.ld[ch]+(ch===S.act?0.1:0),()=>drawRider(ch)]);
 BAR.forEach(b=>L.push([b.d,()=>drawBarrel(b)]));
 if(UI)for(const h of HZS)if(h.key==='barrel'&&(h.state==='declared'||h.state==='cmd')){const R=uiRing(h);if(R)L.push([R.d+1,()=>uiDrawRing(h,R)])}
 if(GATE)L.push([GATE.d,()=>{const y=sy(GATE.d),cx=cxAt(GATE.d),hwh=hwhAt(GATE.d),sw=swOf(hwAt(GATE.d));const xl=cx-hwh-sw-2,xr=cx+hwh+sw+2,half=(xr-xl)/2,len=half*(1-S.gateOpen);drawLeaf(xl,xl+len,y);drawLeaf(xr-len,xr,y)}]);
 if(XC){const g=gateG();const ang=g*Math.PI/2*0.98;
  L.push([XC.dX+26,()=>{drawArm(Math.round(edgeX(XC.dX+26,'L',0))-2,sy(XC.dX+26)-16,Math.round(hwAt(XC.dX)*1.0)+4,ang,1)}]);
  L.push([XC.dX-26,()=>{drawArm(Math.round(edgeX(XC.dX-26,'R',0))+2,sy(XC.dX-26)-16,Math.round(hwAt(XC.dX)*1.0)+4,ang,-1)}]);
  if(S.train&&!S.train.done)L.push([XC.dX-6,()=>drawTrain(S.train.x,sy(XC.dX-12))]);}
 drawShutters();
 L.sort((a,b)=>b[0]-a[0]);
 // afterimages
 S.trail.forEach(g=>{const m=meta(g.k);ctx.globalAlpha=g.life/0.3*0.55;drawSpr(g.k,g.x,sy(g.d),false,null,tint(g.k,g.ch==='aoi'?'#7fd8ff':'#ff8a40'));ctx.globalAlpha=1});
 fxUnder();
 L.forEach(e=>e[1]());
 fxOver();
 S.parts.forEach(p=>{if(p.scr)return;ctx.globalAlpha=Math.min(1,p.life*2.5);ctx.fillStyle=p.col;const y=p.scr?p.y:sy(p.d);ctx.fillRect(Math.round(p.x),Math.round(y),p.scr?2:2,2)});ctx.globalAlpha=1;
 // crossing lamps
 if(XC&&xOn()){const on=Math.floor(S.t*3)%2;const a=edgeX(XC.dX-26,'R',2),b=edgeX(XC.dX+26,'L',2)-32;
  for(const[x0,dd]of[[a,XC.dX-26],[b,XC.dX+26]]){const y0=sy(dd)-62+23;const lx=Math.round(x0)+(on?5:20);pcircle(ctx,lx,y0,2,'#ff4030');glow(ctx,lx,y0,16,'#ff3020',0.9)}}
 if(S.boost>0){const ch=S.boostCh;glow(ctx,S.rx[ch],sy(S.d+S.ld[ch])+16,34,ch==='ryo'?'#ff8a30':'#5ab0ff',0.6);
  ctx.fillStyle='rgba(255,240,220,0.5)';for(let k=0;k<10;k++){const x=(hash(k,Math.floor(S.t*20))*W)|0,y=((S.t*900+k*97)%H)|0;ctx.fillRect(x,y,1,18)}}
 ctx.restore();ctx.restore();
 ctx.globalAlpha=gradeK();ctx.drawImage(VIG,0,0);ctx.globalAlpha=1;
 if(!UI&&S.flash>0){ctx.fillStyle=`rgba(255,250,235,${Math.min(0.5,S.flash*2)})`;ctx.fillRect(0,0,W,H)}
 overlayUI(cam);S.parts.forEach(p=>{if(!p.scr)return;ctx.globalAlpha=Math.min(1,p.life*2.5);ctx.fillStyle=p.col;ctx.fillRect(Math.round(p.x),Math.round(p.y),2,2)});ctx.globalAlpha=1;
 hud();uiSync(cam);}
function face(ch,x,y,act){const fl=act?(S.swFlash>0?'#ffffff':'#ffd65a'):'#5a5470';ctx.fillStyle='#140e1c';ctx.fillRect(x-3,y-3,34,34);ctx.fillStyle=fl;ctx.fillRect(x-2,y-2,32,32);ctx.drawImage(IMG['face_'+ch],x,y);if(!act){ctx.fillStyle='rgba(20,14,28,0.45)';ctx.fillRect(x,y,28,28)}}
function ring(cx,cy,r,frac,num){pcircle(ctx,cx,cy,r+2,'#140e1c');pcircle(ctx,cx,cy,r,'#c83232');
 ctx.fillStyle='#46202a';for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){if(x*x+y*y>r*r)continue;let a=Math.atan2(x,-y)/(2*Math.PI);if(a<0)a+=1;if(a>frac)ctx.fillRect(cx+x,cy+y,1,1)}
 pcircle(ctx,cx,cy,r-5,'#181428');text(num,cx+1,cy-7,16,'#ffffff','c',false)}
function drawSpPops(){const P=S.pops;if(!P)return;const left=P.ch==='aoi',x0=left?128:384;const n=P.lines.length;
 const out=clamp((0.78-P.t)/0.14,0,1);ctx.globalAlpha=out;let y=52;
 P.lines.forEach((ln,i)=>{const st=0.07*i;if(P.t<st)return;const k=clamp((P.t-st)/0.1,0,1),txt=ln[1]===null?ln[0]:ln[0]+' +'+ln[1],w=txt.length*8+10;const x=left?x0:x0-w;
  ctx.fillStyle=CP.ink;ctx.fillRect(x-1,y-1,w+2,16);ctx.fillStyle=ln[1]===null?CP.beigeL:(left?CP.tealL:CP.roseL);ctx.fillRect(x,y,w,14);text(txt,x+5,y+3,8,CP.navy,null,false);y+=Math.round(16*k)});
 const st=0.07*n+0.03;if(P.t>st){const k=clamp((P.t-st)/0.1,0,1),txt='SPIRIT +'+P.total,sc=1+0.4*(1-k),w=txt.length*16+14;const x=left?x0:x0-w;ctx.fillStyle=CP.ink;ctx.fillRect(x-2,y-2,w+4,24);ctx.fillStyle=CP.white;ctx.fillRect(x,y,w,20);itext(txt,x+7,y+2,16,CP.navy,'l',false)}
 ctx.globalAlpha=1}
function flowStar(x,y,on,col){const R=[[3,1],[2,3],[0,7],[1,5],[1,5],[1,2,4,2]];ctx.fillStyle=on?CP.ink:'#2c2640';ctx.fillRect(x-1,y-1,9,8);
 const rows=[[3,1],[2,3],[0,7],[1,5],[1,2],[4,2]],ry=[0,1,2,3,4,4];ctx.fillStyle=on?col:'#4a4462';for(let k=0;k<rows.length;k++)ctx.fillRect(x+rows[k][0],y+ry[k],rows[k][1],1);
 if(on){ctx.fillStyle=CP.white;ctx.fillRect(x+3,y+1,1,1)}}
function hud(){if(!UI){box(4,4,386,44,'rgba(24,20,44,0.92)','#ecc478');
 face('aoi',10,10,S.act==='aoi');face('ryo',352,10,S.act==='ryo');
 text('AOI',44,10,8,'#8ce6ff');text('TECH',76,10,8,'#6aa8c0',null,false);
 ctx.fillStyle='#140e1c';ctx.fillRect(44,21,66,7);ctx.fillStyle='#5ac8ff';ctx.fillRect(45,22,Math.round(64*S.spShow.aoi/CMD.conf.SP_MAX),5);text('SP '+Math.floor(S.sp.aoi)+'/'+CMD.conf.SP_MAX,44,31,8,'#c8c8dc');
 for(let i=0;i<CC().FLOW_MAX;i++){flowStar(113+i*9,10,i<flowOf('aoi'),CP.tealL);flowStar(264-i*9,10,i<flowOf('ryo'),CP.roseL)}
 text('RYO',346,10,8,'#ff9a6e','r');text('SPEED',314,10,8,'#c08060','r',false);
 ctx.fillStyle='#140e1c';ctx.fillRect(280,21,66,7);ctx.fillStyle='#ff6e46';ctx.fillRect(281,22,Math.round(64*S.spShow.ryo/CMD.conf.SP_MAX),5);text('SP '+Math.floor(S.sp.ryo)+'/'+CMD.conf.SP_MAX,346,31,8,'#c8c8dc','r');
 const g=Math.max(0,S.gapShown),dan=g>75?'#ff5a4a':g>50?'#ffb040':'#9cf07a';
 text(S.bLock?'GAP '+Math.round(g)+'m':'GAP --',195,10,8,S.bLock?dan:'#c8c8dc','c');
 ctx.fillStyle='#140e1c';ctx.fillRect(122,22,146,9);ctx.fillStyle='#2c2640';ctx.fillRect(123,23,144,7);
 ctx.fillStyle='rgba(255,90,74,0.35)';ctx.fillRect(123+Math.round(144*0.75),23,Math.round(144*0.25),7);
 {const mu=window.SFX&&SFX.muted,X=186,Y=33;ctx.fillStyle=mu?'#8a86a0':'#8ce6ff';ctx.fillRect(X,Y+3,3,4);ctx.fillRect(X+3,Y+2,1,6);ctx.fillRect(X+4,Y+1,1,8);ctx.fillRect(X+5,Y,1,10);
  if(!mu){ctx.fillRect(X+8,Y+3,1,4);ctx.fillRect(X+10,Y+1,1,8)}else{ctx.fillStyle='#ff9ea0';for(let k=0;k<5;k++){ctx.fillRect(X+8+k,Y+2+k,1,1);ctx.fillRect(X+8+k,Y+7-k,1,1)}}}
 const bx=123+Math.round(144*Math.min(1,(S.bLock?g:40)/LOST));ctx.fillStyle=dan;ctx.fillRect(123,25,bx-123,3);
 pcircle(ctx,125,26,3,S.act==='aoi'?'#8ce6ff':'#ff8a5a');pcircle(ctx,bx,26,3,'#b088ff');ctx.fillStyle='#140e1c';ctx.fillRect(bx,25,1,3);
 text('LOST',268,34,8,'#80788f','r',false);text('YOU',122,34,8,'#80788f',null,false);
 drawSpPops();}
 // dialogue
 if(S.dlg){const oy=UI?10:0;box(10,50+oy,380,88,'rgba(24,20,44,0.94)','#9c90c0');text(S.dlg[0],22,58+oy,8,S.dlg[2]);text(S.dlg[1],22,72+oy,8,'#e8e4f4')}
 // event panel
 if(S.phase==='event'){const ev=S.ev,def=ev.def;box(10,50,380,154,'rgba(24,20,44,0.95)','#ecc478');
  text(def.title,22,60,16,'#ffd65a');text(def.sub,22,82,8,'#d2cde6');ring(352,70,15,Math.max(0,ev.t/4),String(Math.max(1,Math.ceil(ev.t))));
  optsOf(ev).forEach((o,i)=>{const x0=i?198:20,x1=i?370:192,a=S.act,avail=!o.who||o.who===a,can=avail&&S.sp[a]>=o.sp;
   const sel=!o.normal&&can;box(x0,94,x1,148,sel?'rgba(70,52,110,0.98)':'rgba(46,40,78,0.98)',avail?(sel?'#fff0aa':'#8a80a8'):'#4a4460');
   const nc=!avail?'#6a6480':o.normal?'#f0f0fa':(a==='aoi'?'#8ce6ff':'#ffa070');
   text(nameOf(o,avail?a:o.who),x0+8,102,8,nc);
   const od=avail?o.odds[a]:null;const pc=od==null?'#6a6480':od>=85?'#9cf07a':od>=70?'#ffd65a':'#ff8a5a';
   text(od==null?'--':o.id==='cruise'?'SAFE':od+'%',x0+8,116,16,o.id==='cruise'?'#c8c8dc':pc);
   const w=winOf(o,avail?a:o.who);if(o.id!=='cruise')text((w>0?'+':'')+w+'m',x1-8,120,8,avail?'#c8f0b0':'#6a6480','r');
   const sub=!avail?(o.who.toUpperCase()+' ONLY: SWITCH'):o.sp?('SPECIAL  '+o.sp+' SP'):(o.id==='cruise'?'SAVE SP':'NORMAL');
   text(sub,x0+8,136,8,!avail?'#9c90c0':(o.sp&&!can)?'#ff6b5a':'#bcb6d6');
   if(S.pick&&S.pick.i===i){ctx.fillStyle='rgba(255,255,255,0.35)';ctx.fillRect(x0,94,x1-x0,54)}});
  if(ev.warn>0)text('NOT ENOUGH SP',195,160,8,'#ff6b5a','c')}
 // banner
 if(S.banner&&S.phase!=='event'){const b=S.banner,k=b.t;const off=k<0.12?Math.round((1-k/0.12)*-60):0;const al=k>1.2?1-(k-1.2)/0.3:1;ctx.globalAlpha=al;
  const w=Math.max(b.big.length*16,b.small.length*8)+28;const x0=Math.round(195-w/2)+off;box(x0,52,x0+w,96,'rgba(24,20,44,0.92)',b.col);text(b.big,195+off,60,16,b.col,'c');text(b.small,195+off,80,8,'#e8e4f4','c');ctx.globalAlpha=1}
 else if(S.phase==='ride'&&!S.banner){const sg=segAt(S.d);if(sg.boostZone&&!S.boostUsed[sg.id]&&Math.floor(S.t*2.5)%3){box(84,52,306,72,'rgba(24,20,44,0.85)','#ff9a6e');text('TAP THE ROAD: BOOST',195,59,8,'#ffd65a','c')}}
 if(false){box(14,52,376,222,'rgba(24,20,44,0.96)','#ecc478');text('FIRST HALF CLEAR',195,64,16,'#ffd65a','c');
  text(('Ban is still ahead...'),195,92,8,'#e8e4f4','c');text(('Gap to BAN: ')+Math.round(S.gapFreeze)+'m',195,110,8,'#9cf07a','c');
  text('Moves landed: '+S.stats.ok+' / '+S.stats.n,195,126,8,'#e8e4f4','c');text('Specials used: '+(S.stats.sp||0),195,142,8,'#ffa070','c');text('Crashes: '+(S.stats.crash||0)+'  Close calls: '+(S.stats.near||0),195,158,8,'#8ce6ff','c');
  box(110,184,280,214,'rgba(70,52,110,1)','#fff0aa');text('RETRY',195,195,8,'#ffffff','c')}
 if(S.phase==='lost'&&S.t-S.lostT>0.4){box(14,52,376,170,'rgba(24,20,44,0.96)','#ff6b5a');text('LOST HIM...',195,64,16,'#ff6b5a','c');text(('BAN vanished into the dusk.'),195,92,8,'#e8e4f4','c');text('Gap over '+LOST+'m',195,108,8,'#ffb040','c');
  box(110,126,280,156,'rgba(70,52,110,1)','#fff0aa');text('RETRY',195,137,8,'#ffffff','c')}
 S.taps.forEach(p=>{const r=Math.round(4+p.t*30);ctx.globalAlpha=1-p.t/0.45;ctx.fillStyle='#ffffff';for(let a=0;a<24;a++){const an=a/24*Math.PI*2;ctx.fillRect(Math.round(p.x+Math.cos(an)*r),Math.round(p.y+Math.sin(an)*r),2,2)}ctx.globalAlpha=1});
 if(!S.go&&S.phase==='intro'&&S.t<0.9){/* title card */box(60,96,330,146,'rgba(24,20,44,0.9)','#ecc478');text('PART 1',195,106,8,'#ffd65a','c');text('OUT OF THE SCHOOL',195,124,8,'#e8e4f4','c')}}

// =====================================================================================================
// IN-WORLD COMMAND POP-UP (Victory-Road-inspired, not copied).  Everything below is drawn in screen space around the zoomed lead rider.
// =====================================================================================================
const CP={navy:'#1a2a4e',navyD:'#0f1a36',blue:'#3b66b8',blueD:'#2c4f96',blueL:'#c8dcf6',blueS:'#8cb4e6',teal:'#1f9a94',tealD:'#157a78',tealL:'#9cf0dc',
 beige:'#f2e4c4',beigeL:'#fbf4e2',beigeD:'#c8b48c',rose:'#f09a9a',roseL:'#f8c4c0',ink:'#14102a',white:'#f6f2ea',mute:'#4a5a84'};
const ITX=new Map();
function itxt(s,size,col,sl=0.3){const k=s+'|'+size+'|'+col+'|'+sl;let c=ITX.get(k);if(c)return c;
 const h=size+2,w=s.length*size,sh=Math.ceil(h*sl)+1;const t=mk(w+sh,h),tg=t.getContext('2d');
 for(let i=0;i<s.length;i++){if(s[i]===' ')continue;tg.drawImage(textImg(s[i],size,col),i*size,0)}
 c=mk(w+sh,h);const g=c.getContext('2d');for(let r=0;r<h;r++){const off=Math.round((h-1-r)*sl);g.drawImage(t,0,r,w+sh,1,off,r,w+sh,1)}
 ITX.set(k,c);return c}
function itext(s,x,y,size,col,align,sh=true,sl=0.3){s=String(s);const w=s.length*size;let xx=align==='c'?x-Math.round(w/2):align==='r'?x-w:x;xx=Math.round(xx);y=Math.round(y);
 if(sh)ctx.drawImage(itxt(s,size,CP.ink,sl),xx+1,y+1);ctx.drawImage(itxt(s,size,col,sl),xx,y)}
function bigNum(s,x,y,col,sc=2,align='c'){s=String(s);const n=s.length,adv=16*sc,w=n*adv,xx0=Math.round(align==='c'?x-w/2:x),yy=Math.round(y);
 for(let i=0;i<n;i++){const ch=s[i],im=textImg(ch,16,col),sh=textImg(ch,16,CP.ink),xx=xx0+i*adv,w2=im.width*sc,h2=im.height*sc;ctx.drawImage(sh,xx+2,yy+3,w2,h2);ctx.drawImage(sh,xx-1,yy,w2,h2)}
 for(let i=0;i<n;i++){const im=textImg(s[i],16,col);ctx.drawImage(im,xx0+i*adv,yy,im.width*sc,im.height*sc)}}
// ribbon: slanted parallelogram, optionally arrow-tipped on one end; pixel-exact row fills
function ribSpans(x,y,w,h,tip,sl){const sp=[],mid=(h-1)/2,td=Math.round(h*0.5);for(let r=0;r<h;r++){const skew=Math.round((h-1-r)*sl);let x0=x+skew,x1=x+w+skew;
  const t=Math.round(Math.abs(r-mid)/mid*td);if(tip==='L'){x0=x+t;x1=x+w+skew}else if(tip==='R'){x0=x+skew;x1=x+w-t+Math.round(h*sl*0.5)}sp.push([x0,x1])}return sp}
function ribbon(x,y,w,h,tip,fill,edge,sl=0.22,flash=0){const sp=ribSpans(x,y,w,h,tip,sl);
 const pass=(g,col)=>{ctx.fillStyle=col;for(let r=-g;r<h+g;r++){const q=sp[clamp(r,0,h-1)];ctx.fillRect(q[0]-g,y+r,q[1]-q[0]+2*g,1)}};
 pass(2,CP.ink);pass(1,edge);pass(0,fill);
 ctx.fillStyle='rgba(255,255,255,0.22)';for(let r=0;r<2;r++){const q=sp[r];ctx.fillRect(q[0],y+r,q[1]-q[0],1)}
 ctx.fillStyle='rgba(10,20,50,0.18)';for(let r=h-3;r<h;r++){const q=sp[r];ctx.fillRect(q[0],y+r,q[1]-q[0],1)}
 if(flash>0){ctx.fillStyle='rgba(255,255,255,'+Math.min(0.85,flash)+')';for(let r=0;r<h;r++){const q=sp[r];ctx.fillRect(q[0],y+r,q[1]-q[0],1)}}
 const bx=Math.min(...sp.map(q=>q[0])),bx1=Math.max(...sp.map(q=>q[1]));return {x:bx-3,y:y-3,w:bx1-bx+6,h:h+6}}
function badge(x,y,ch,hot){ctx.fillStyle=CP.ink;ctx.fillRect(x-1,y-1,16,16);ctx.fillStyle=hot?CP.white:CP.beige;ctx.fillRect(x,y,14,14);ctx.fillStyle=CP.beigeD;ctx.fillRect(x,y+11,14,3);text(ch,x+3,y+3,8,CP.navy,null,false)}
function pill(x,y,w,h,fill,edge){ctx.fillStyle=CP.ink;ctx.fillRect(x-2,y-1,w+4,h+2);ctx.fillRect(x-1,y-2,w+2,h+4);ctx.fillStyle=edge;ctx.fillRect(x-1,y-1,w+2,h+2);ctx.fillRect(x,y-2,w,h+4);ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);ctx.fillStyle='rgba(255,255,255,0.25)';ctx.fillRect(x,y,w,2)}
const IC={flame:['....1....','...121...','..12221..','..12321..','.1233321.','.1233321.','.1223221.','..12221..','...111...'],
 blade:['........1','.......12','......123','.....123.','....123..','.1.123...','.121223..','..1213...','...11....'],
 pip:['..1..','.121.','12321','.121.','..1..'],
 barrel:['.1111111.','122222221','133333331','122222221','133333331','122222221','.1111111.'],
 car:['..11111..','.1233321.','122222221','122222221','1.11111.1','.11...11.'],
 cone:['....1....','...121...','...131...','..12221..','..13331..','.1222221.','.1333331.','111111111'],
 gate:['11.......','12.......','1.3232323','1.2323232','11.......','1........','1........','111......'],
 drop:['....1....','...121...','..12221..','.1222221.','.1223221.','.1223321.','..12221..','...111...'],
 stall:['121212121','121212121','.1111111.','.1.....1.','.1.333.1.','.1.333.1.','.1111111.','.1.....1.'],
 fist:['..1111...','.122221..','.1222221.','.1222221.','.1222221.','..12221..','..1331...','..111....']};
const HICON={car:['car','#e8a0a0','#b0e0f0'],barrel:['barrel','#b88a5c','#8a6040'],cones:['cone','#ff8a30','#f6f2ea'],rail:['gate','#f0c838','#2a2230'],puddle:['drop','#7ab8e8','#e8f4ff'],shop:['stall','#d86450','#f2e4c4'],shove:['fist','#c49aff','#f6f2ea']};
function icon(k,x,y,sc,c1,c2,c3){const a=IC[k];ctx.save();for(let j=0;j<a.length;j++)for(let i=0;i<a[j].length;i++){const v=a[j][i];if(v==='.')continue;ctx.fillStyle=v==='1'?c1:v==='2'?c2:c3;ctx.fillRect(x+i*sc,y+j*sc,sc,sc)}ctx.restore()}
// points system: every move has ONE power number; the hazard has its own; higher wins (tie = wobble)
const CC=()=>CMD.conf;
const hzPow=cm=>cm.hz.def.hz;
const isSpec=o=>!!o.el;
const flowOf=ch=>(S.flow&&S.flow[ch])||0;
const suits=(cm,ch)=>{const L=CC().SUIT[ch]||[];return L.includes(cm.hz.key)};
const movePow=(cm,o)=>{const c=CC(),ch=S.act;if(isSpec(o))return o.pow+(c.FLOW_POW[flowOf(ch)]||0);return o.pow+(suits(cm,ch)?c.SUIT_BONUS:0)};
const baseCost=o=>isSpec(o)?Math.max(0,o.pow-CC().SPECIAL_COST_OFFSET):0;
const cost=o=>isSpec(o)?Math.max(0,baseCost(o)-(CC().FLOW_DISCOUNT[flowOf(S.act)]||0)):0;
function freeTag(x,y,light){pill(x-2,y-1,38,11,light?CP.navy:CP.beigeL,light?CP.white:CP.navy);text('FREE',x+2,y+1,8,light?CP.beigeL:CP.navy,null,false)}
function pair(x,y,you,hz,light,dim,align){// "12 VS 20" - your number, small VS, hazard number
 const a=String(you),b=String(hz),w=a.length*16+4+16+4+b.length*16;let xx=align==='r'?x-w:x;xx=Math.round(xx);
 const yc=dim?'#aeb6c6':(light?CP.navy:CP.white),hc=dim?'#aeb6c6':(light?CP.ink:'#ffc4c4'),vc=dim?'#8a93a6':(light?CP.navy:CP.blueL);
 itext(a,xx,y,16,yc,'l',!light&&!dim);itext('VS',xx+a.length*16+4,y+8,8,vc,'l',false);
 const bx=xx+a.length*16+4+16+4;
 if(light&&!dim){ctx.fillStyle=CP.ink;ctx.fillRect(bx-3,y-2,b.length*16+8,21);ctx.fillStyle=CP.roseL;ctx.fillRect(bx-2,y-1,b.length*16+6,19)}
 itext(b,bx,y,16,hc,'l',!light&&!dim);return w}
// options for the current lead rider
function cmOpts(cm){const def=CMD[cm.hz.key],lead=S.act,tbl=def[cm.kind][lead];return {n:tbl.n,s:tbl.s}}
const CM={pal:{counter:{nf:CP.blue,ne:CP.blueL,nt:CP.white,sf:CP.teal,se:CP.tealL,st:CP.white,light:false},
 boost:{nf:CP.blue,ne:CP.blueL,nt:CP.white,sf:CP.teal,se:CP.tealL,st:CP.white,light:false},
 intercept:{nf:CP.beige,ne:CP.rose,nt:CP.navy,sf:CP.roseL,se:CP.white,st:CP.navy,light:true}}};
// layout (screen space, anchored to the lead rider centre px,py)
function cmLayout(px,py,p,cm){const ease=1-Math.pow(1-p,3)*(1+0.6*(1-p));const slide=(1-clamp(ease,0,1.08));
 const L={left:{x:px-186-slide*220,y:py-40,w:152,h:40},right:{x:px+34+slide*220,y:py-40,w:152,h:40},
  car:{x:px-158,y:py+84+slide*30,w:316,h:54},peek:{x:px-120,y:py+142+slide*30,w:240,h:20},
  clock:{x:px,y:py-92-slide*60},sel:{x:px+36,y:py-102-slide*60}};
 L.left.x=Math.max(4,L.left.x);L.right.x=Math.min(W-4-L.right.w-12,L.right.x);return L}
function hitRects(cm,px,py){const L=cmLayout(px,py,1,cm);return {left:{x:L.left.x-4,y:L.left.y-4,w:L.left.w+14,h:L.left.h+8},right:{x:L.right.x-4,y:L.right.y-4,w:L.right.w+14,h:L.right.h+8},
 car:{x:L.car.x-2,y:L.car.y-4,w:L.car.w+6,h:L.car.h+8},prev:{x:L.car.x-28,y:L.car.y-4,w:26,h:L.car.h+8},next:{x:L.car.x+L.car.w+8,y:L.car.y-4,w:30,h:L.car.h+8}}}
function drawStopwatch(cx,cy,frac,light){pcircle(ctx,cx,cy,13,CP.ink);pcircle(ctx,cx,cy,11,light?CP.rose:CP.blueS);pcircle(ctx,cx,cy,8,CP.beigeL);
 ctx.fillStyle=CP.ink;ctx.fillRect(cx-2,cy-17,5,4);ctx.fillRect(cx-1,cy-14,3,2);
 const a=(1-frac)*Math.PI*2-Math.PI/2;for(let t=0;t<7;t++)ctx.fillRect(Math.round(cx+Math.cos(a)*t)-1,Math.round(cy+Math.sin(a)*t)-1,2,2);ctx.fillStyle=light?CP.rose:CP.blue;ctx.fillRect(cx-1,cy-1,3,3)}
function drawDots(x,y,frac,light){for(let i=0;i<3;i++){const on=frac>(i)/3+0.001;const part=clamp(frac*3-i,0,1);ctx.fillStyle=CP.ink;ctx.fillRect(x+i*13-1,y-1,10,10);
 ctx.fillStyle=on?(part<0.5&&Math.floor(S.t*14)%2?CP.white:(light?CP.rose:CP.tealL)):'#4a5a7a';ctx.fillRect(x+i*13,y,8,8);if(on){ctx.fillStyle='rgba(255,255,255,0.5)';ctx.fillRect(x+i*13,y,8,2)}}}
function drawBubble(h,cam,declare){// hazard callout over its head; power numbers only appear in the clash
 if(UI)return uiBubble(h,cam);
 let ax,ay;if(h.key==='barrel'){const bs=BAR.filter(b=>b.hz===h&&!b.gone);if(!bs.length)return;let top=bs[0];for(const b of bs)if(b.d>top.d)top=b;ax=cxAt(top.d)+top.lat;ay=sy(top.d)-20;
  const [sx,sy2]=w2s(cam,ax,ay);ax=sx;ay=sy2}
 else if(h.key==='shove'&&S.bx!==undefined){const [sx,sy2]=w2s(cam,S.bx,sy(S.bd)-30);ax=sx;ay=sy2}
 else{const apex=h.gd;const [sx,sy2]=w2s(cam,cxAt(apex)+(h.glat||0),sy(apex)-14);ax=sx;ay=sy2}
 let cl=false;if(ay<116){ay=116;cl=true}ax=clamp(ax,150,W-40);let ba=1;if(S.cm&&S.cm.kind==='counter'){const k=S.zk;ba=k<0.5?1-k*2:(k>0.8?(k-0.8)*5:0)}if(ba<=0.02)return;const sp=h.def.special,txt=h.def.declare;const w=txt.length*16+(sp?38:22),x=Math.round(clamp(ax-w/2,S.cm?124:6,W-6-w)),y=Math.round(ay-44);
 const pop=clamp(h.decT/0.18,0,1);if(pop<=0)return;
 ctx.save();ctx.globalAlpha=ba;const cx=ax,cy=y+13;ctx.translate(cx,cy);ctx.scale(0.6+0.4*pop,0.6+0.4*pop);ctx.translate(-cx,-cy);
 pill(x,y,w,26,sp?CP.roseL:CP.beige,sp?CP.white:CP.blueS);
 if(!cl){ctx.fillStyle=CP.ink;for(let t=0;t<6;t++)ctx.fillRect(Math.round(ax)-6+t,y+27+t,13-2*t,1);ctx.fillStyle=sp?CP.roseL:CP.beige;for(let t=0;t<5;t++)ctx.fillRect(Math.round(ax)-5+t,y+26+t,11-2*t,1)}else{ctx.fillStyle=CP.ink;for(let t=0;t<6;t++)ctx.fillRect(Math.round(ax)-6+t,y-6+t,1+2*t,1);ctx.fillStyle=sp?CP.roseL:CP.beige;for(let t=0;t<5;t++)ctx.fillRect(Math.round(ax)-5+t+1,y-5+t,1+2*t-1,1)}

 if(sp){const ic=HICON[h.key]||HICON.barrel;icon(ic[0],x+8,y+6,2,CP.ink,ic[1],ic[2])}
 itext(txt,x+(sp?32:11),y+5,16,CP.navy,'l',false);ctx.restore()}
function drawGlint(h,cam){let [X,Y]=w2s(cam,cxAt(h.gd)+(h.glat||0),sy(h.gd)-10);if(Y>700)return;let off=false;if(Y<74){Y=74;off=true;X=clamp(X,150,370)}const p=0.6+0.4*Math.sin(S.t*8);const Z=cam?cam.Z:1;
 glow(ctx,X,Y,26*Z,'#c8dcf6',0.5*p);glow(ctx,X,Y,12*Z,'#ffffff',0.7*p);const r=Math.round((6+4*p)*Z);ctx.fillStyle='#ffffff';ctx.fillRect(X-1,Y-r,3,2*r+1);ctx.fillRect(X-r,Y-1,2*r+1,3);ctx.fillStyle='#8cb4e6';ctx.fillRect(X-1,Y-r-3,3,2);ctx.fillRect(X-1,Y+r+2,3,2);ctx.fillRect(X-r-3,Y-1,2,3);ctx.fillRect(X+r+2,Y-1,2,3);
 if(off){ctx.fillStyle='#ffffff';for(let t=0;t<6;t++)ctx.fillRect(X-5+t,Y-22+t,11-2*t,1+0)}
 if(h.tapRing){ctx.fillStyle='rgba(248,240,220,0.95)';const R=Math.round(30*Z*0.8);for(let a=0;a<28;a+=2){const an=a/28*Math.PI*2;ctx.fillRect(Math.round(X+Math.cos(an)*R)-1,Math.round(Y+Math.sin(an)*R)-1,3,3)}}}
function drawVS(cm){const lead=S.act,def=cm.hz.def;const x0=6,y0=48;ctx.fillStyle=CP.ink;ctx.fillRect(x0,y0,112,50);ctx.fillStyle=cm.kind==='intercept'?CP.rose:CP.blueS;ctx.fillRect(x0+1,y0+1,110,48);ctx.fillStyle=cm.kind==='intercept'?CP.beige:CP.navy;ctx.fillRect(x0+3,y0+3,106,44);
 const tc=cm.kind==='intercept'?CP.navy:CP.beigeL;
 ctx.fillStyle=CP.ink;ctx.fillRect(x0+5,y0+5,30,30);ctx.fillStyle=lead==='aoi'?CP.tealL:'#ffd65a';ctx.fillRect(x0+6,y0+6,28,28);ctx.drawImage(IMG['face_'+lead],x0+6,y0+6,28,28);
 itext('VS',x0+56,y0+14,16,cm.kind==='intercept'?CP.rose:CP.tealL,'c',cm.kind!=='intercept');
 if(cm.kind==='boost'){ctx.fillStyle=CP.ink;ctx.fillRect(x0+75,y0+5,30,30);ctx.fillStyle=CP.blueS;ctx.fillRect(x0+76,y0+6,28,28);const b=IMG['veh/bando_up'];ctx.drawImage(b,x0+90-b.width*0.75,y0+7,Math.round(b.width*1.4),Math.round(b.height*0.72))}
 else{ctx.fillStyle=CP.ink;ctx.fillRect(x0+75,y0+5,30,30);ctx.fillStyle=cm.hz.def.special?CP.roseL:CP.beige;ctx.fillRect(x0+76,y0+6,28,28);
  if(HICON[cm.hz.key]){const ic=HICON[cm.hz.key];icon(ic[0],x0+81,y0+12,2,CP.ink,ic[1],ic[2])}else{ctx.fillStyle=CP.navy;ctx.fillRect(x0+82,y0+11,5,18);ctx.fillRect(x0+82,y0+11,14,5);ctx.fillRect(x0+92,y0+11,5,10);ctx.fillRect(x0+92,y0+22,6,3)}}
 text(lead==='aoi'?'AOI':'RYO',x0+6,y0+38,8,tc,null,cm.kind!=='intercept');text(def.short,x0+104,y0+38,8,tc,'r',cm.kind!=='intercept')}
function drawRadial(cx,cy,k,col){if(k<0.05)return;ctx.fillStyle=col;ctx.globalAlpha=0.42*k;
 for(let i=0;i<46;i++){const an=hash(i,1)*Math.PI*2;const r0=104+hash(i,2)*110+((S.t*300+i*41)%70);const len=34+hash(i,3)*60;
  for(let t=0;t<len;t+=2){const r=r0+t;const x=Math.round(cx+Math.cos(an)*r),y=Math.round(cy+Math.sin(an)*r*1.15);if(x<-4||x>W||y<100||y>690)continue;const wd=1+Math.floor(t/len*2.4);ctx.fillRect(x,y,wd,wd)}}ctx.globalAlpha=1}
function drawAura(X,foot,col,k){if(k<0.02)return;const t=S.t;const cy=foot-22;glow(ctx,X,cy,34+4*Math.sin(t*9),col,0.55*k);
 ctx.fillStyle=col;ctx.globalAlpha=0.9*k;for(let a=0;a<30;a++){const an=a/30*Math.PI*2+t*1.5;if((a+Math.floor(t*10))%3===0)continue;ctx.fillRect(Math.round(X+Math.cos(an)*22)-1,Math.round(cy+Math.sin(an)*31)-1,2,2)}ctx.globalAlpha=1}
// main pop-up
function drawCmdUI(cam){const cm=S.cm;if(!cm)return;const lead=S.act,K=cm.kind,pal=CM.pal[K];
 const P=w2s(cam,S.rx[lead],sy(S.d+S.ld[lead])-18);const px=Math.round(P[0]),py=Math.round(P[1]),pyC=Math.min(py,K==='intercept'?466:440);
 const opts=cmOpts(cm);const light=pal.light;const SPN=S.sp[lead]+(cm.phase==='clash'&&cm.sp?(cm.paid||0):0);
 if(cm.phase==='open'||(cm.phase==='clash'&&cm.ct<0.2)){const py=pyC;
  const p=cm.phase==='open'?clamp(cm.ra/0.26,0,1):1;ctx.globalAlpha=cm.phase==='open'?1:clamp(1-cm.ct/0.2,0,1);const L=cmLayout(px,py,p,cm);const flash=cm.phase==='clash'?(1-cm.ct/0.2):0;
  const sel=cm.pick;
  const ono=opts.n,sp=opts.s,si=((cm.spi%sp.length)+sp.length)%sp.length,sOpt=sp[si];
  // normals: left / right (right = AUTO pick when the timer runs out). No button badges: ribbons are tapped directly.
  const HZ=hzPow(cm);
  const nrib=(side,o,i)=>{const r=L[side],w=r.w,h=r.h;ribbon(r.x,r.y,w,h,side==='left'?'L':'R',pal.nf,pal.ne,0.2,sel===i?flash+0.15:0);
   const tx=side==='left'?r.x+28:r.x+Math.round(h*0.2)+14;
   itext(o.name,tx,r.y+5,8,pal.nt,'l',!light);freeTag(r.x+(side==='left'?34:18),r.y-14,light);pair(tx,r.y+17,movePow(cm,o),HZ,light,false,'l');
   if(i===1){pill(r.x+(side==='left'?w-40:w-48),r.y-17,38,11,CP.beigeL,CP.blueS);text('AUTO',r.x+(side==='left'?w-38:w-46),r.y-14,8,CP.navy,null,false)}};
  nrib('left',ono[0],0);nrib('right',ono[1],1);
  // special carousel
  const c=L.car;{const can=SPN>=cost(sOpt);const dim=!can;const sh=cm.warn>0?Math.round(Math.sin(S.t*60)*3):0;const cx0=c.x+sh;
   ribbon(cx0,c.y,c.w,c.h,null,dim?'#6a7488':pal.sf,dim?'#9aa4b8':pal.se,0.2,sel==='s'?flash+0.2:0);
   if(!dim){const pulse=0.5+0.5*Math.sin(S.t*6);ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.28+0.18*pulse;ctx.fillStyle=light?'#ffd8d4':'#6ff0d8';ctx.fillRect(cx0+8,c.y-3,c.w-6,3);ctx.fillRect(cx0+8,c.y+c.h,c.w-6,3);ctx.restore()}
   ctx.fillStyle=CP.ink;ctx.fillRect(cx0+14,c.y+12,28,28);ctx.fillStyle=dim?'#8a93a6':(light?CP.beigeL:CP.tealD);ctx.fillRect(cx0+15,c.y+13,26,26);
   if(sOpt.el==='flame')icon('flame',cx0+20,c.y+18,2,CP.ink,dim?'#c8ceda':(light?'#f08a8a':'#f2e4c4'),dim?'#e4e8f0':(light?'#ffe4e0':'#9cf0dc'));else icon('blade',cx0+20,c.y+18,2,CP.ink,dim?'#c8ceda':(light?'#8cb4e6':'#f2e4c4'),dim?'#e4e8f0':(light?'#c8dcf6':'#9cf0dc'));
   itext(sOpt.name,cx0+52,c.y+6,16,dim?'#d4d9e4':pal.st,'l',!light);
   icon('pip',cx0+54,c.y+36,2,CP.ink,can?(light?'#f09a9a':'#9cf0dc'):'#e8a0a0',can?CP.white:'#f4c8c8');   // small spirit-cost tag
   {const cs=cost(sOpt),bc=baseCost(sOpt),t1='USES '+cs;itext(t1,cx0+68,c.y+35,8,can?pal.st:'#ffc4c4','l',!light&&can);let tx2=cx0+68+t1.length*8+8;
    if(cs<bc&&can){const ft='FLOW -'+(bc-cs)+(CC().FLOW_POW[flowOf(lead)]?' +'+CC().FLOW_POW[flowOf(lead)]+'PWR':'');pill(tx2-3,c.y+33,ft.length*8+6,11,light?CP.navy:CP.beigeL,light?CP.white:CP.navy);text(ft,tx2,c.y+35,8,light?CP.beigeL:CP.navy,null,false)}
    if(!can){const nt='NEED '+Math.ceil(cs-SPN)+' MORE',nw=nt.length*8+8,nx0=cx0+c.w-nw-6;pill(nx0,c.y-14,nw,12,CP.roseL,CP.white);text(nt,nx0+4,c.y-12,8,CP.navy,null,false)}}
   pair(cx0+c.w-14,c.y+28,movePow(cm,sOpt),HZ,light,dim,'r');
   if(sp.length>1){itext('<',c.x-14,c.y+18,16,CP.white,'l');itext('>',c.x+c.w+12,c.y+18,16,CP.white,'l')}}
  if(sp.length>1){const nx=sp[(si+1)%sp.length];const q=L.peek;const nd=SPN<cost(nx);ribbon(q.x,q.y,q.w,q.h,null,nd?'#59627a':(light?'#e8c8b8':'#157a78'),nd?'#8a93a6':(light?CP.rose:'#6fd8c8'),0.2);itext(nx.name,q.x+16,q.y+6,8,nd?'#c0c8d6':(light?CP.navy:CP.tealL),'l',!light&&!nd);itext(movePow(cm,nx)+' VS '+HZ,q.x+q.w-6,q.y+6,8,nd?'#c0c8d6':(light?CP.navy:CP.tealL),'r',!light&&!nd)}
  // stopwatch + SELECT!
  if(cm.phase==='open'){const fr=clamp(cm.t/4,0,1);const q=L.clock;drawStopwatch(Math.round(q.x-104),Math.round(q.y+18),fr,light);drawDots(Math.round(q.x-84),Math.round(q.y+14),fr,light);
   const pu=0.5+0.5*Math.sin(S.t*10);const sx=Math.round(L.sel.x-34),sy0=Math.round(L.sel.y);ribbon(sx-30,sy0,134,26,null,light?CP.rose:CP.blue,light?CP.white:CP.blueL,0.25,pu*0.18);
   itext('SELECT!',sx+37,sy0+5,16,light?CP.navy:CP.white,'c',!light)}
  // mode tag
  if(K==='intercept'){ribbon(px-96,py-152-(1-p)*60,192,28,null,CP.rose,CP.white,0.25);itext('INTERCEPT!',px,py-147-(1-p)*60,16,CP.navy,'c',false);pill(px+40,py-166-(1-p)*60,56,11,CP.navy,CP.white);text('+BONUS',px+43,py-163-(1-p)*60,8,CP.beigeL,null,false)}
  if(K==='boost'){ribbon(px-70,py-152-(1-p)*60,140,28,null,CP.blue,CP.blueL,0.25);itext('BOOST!',px,py-147-(1-p)*60,16,CP.white,'c')}
 ctx.globalAlpha=1}
 // clash + result
 if(cm.phase==='clash'||cm.phase==='result'){const ct=cm.ct;
  if(cm.showClash&&ct>0.08&&ct<2.0){const qx=clamp(px,152,234);const a=clamp((ct-0.08)/0.14,0,1),out=clamp((2.0-ct)/0.2,0,1);ctx.globalAlpha=Math.min(a,out);
   const cnt=clamp((ct-0.1)/0.45,0,1);const yv=Math.round(cm.you*cnt),hv=Math.round(cm.hzp*cnt);const yl=lead==='aoi'?'AOI':'RYO',hl=cm.hz.def.short;
   const y0=py-150+Math.round(Math.sin(ct*30)*(ct<0.7?2:0)),win=cm.ok;
   const yc=cm.kind==='intercept'?CP.roseL:CP.blueS,hc=cm.kind==='intercept'?CP.blueS:CP.roseL;
   itext(yl,qx-100,y0-24,16,yc,'c');bigNum(yv,qx-100,y0,yc,3);itext(hl,qx+100,y0-24,16,hc,'c');bigNum(hv,qx+100,y0,hc,3);
   if(ct>0.35&&ct<1.2){const f=Math.sin((ct-0.35)/0.85*Math.PI);glow(ctx,qx,y0+26,50*f+10,'#ffffff',0.8*f)}
   if(ct>0.1)itext('VS',qx,y0+14,16,CP.white,'c');
   if(ct>0.6){ctx.globalAlpha=Math.min(a,out)*(0.4+0.6*(Math.floor(ct*12)%2));ctx.fillStyle=CP.white;const wx=win?qx-100:qx+100,ww=Math.max(1,String(win?cm.you:cm.hzp).length)*48;ctx.fillRect(Math.round(wx-ww/2),y0+54,ww,3)}
   ctx.globalAlpha=1}
  if(cm.sp&&ct>0.02&&ct<0.46){const f=Math.sin(clamp((ct-0.02)/0.44,0,1)*Math.PI),sl=(1-clamp(ct/0.12,0,1))*30;ctx.globalAlpha=Math.min(1,f*2.2);const bx=195;ribbon(bx-130,104-sl*0,260,26,null,light?CP.roseL:CP.teal,light?CP.white:CP.tealL,0.25);itext(cm.sp.name+'!',bx,108,16,light?CP.navy:CP.white,'c',!light);ctx.globalAlpha=1}
  if(cm.resT>0&&cm.resT<1.6){const f=cm.resT,a=clamp(f/0.12,0,1)*clamp((1.6-f)/0.25,0,1);ctx.globalAlpha=a;const ok=cm.ok;const yy=py-86+Math.round(f*6);
   ribbon(px-110,yy,220,34,null,ok?(light?CP.beigeL:CP.teal):CP.roseL,ok?(light?CP.rose:CP.tealL):CP.white,0.25,f<0.18?(0.18-f)*4:0);itext(ok?'SUCCESS!':(cm.kind==='boost'?'FIZZLE...':'WOBBLE...'),px,yy+9,16,ok?(light?CP.navy:CP.white):CP.navy,'c',ok&&!light);ctx.globalAlpha=1}}}

// ---------------- command logic: camera, hazards, pop-up state machine ----------------
function camTarget(){const ch=S.act;const dd=S.d+S.ld[ch];return {x:clamp(Math.round(S.rx[ch]),100,290),y:Math.round(sy(dd)-18)}}
function camParams(){const k=S.zk||0;if(k<0.002)return null;const T=camTarget();if(!S.cfs||k<0.05)S.cfs={x:T.x,y:T.y};const fx=Math.round(S.cfs.x),fy=Math.round(S.cfs.y);
 const Z=1+k*((S.zmax||2)-1);return {Z,fx,fy,k,tx:Math.round(lerp(fx,195,k)),ty:Math.round(lerp(fy,S.cm&&S.cm.kind==='intercept'?464:432,k))}}
function applyCam(c){if(!c)return;ctx.translate(c.tx,c.ty);ctx.scale(c.Z,c.Z);ctx.translate(-c.fx,-c.fy)}
function w2s(c,x,y){if(!c)return [x,y];return [(x-c.fx)*c.Z+c.tx,(y-c.fy)*c.Z+c.ty]}
const leadLat=()=>{const ch=S.act,dd=S.d+S.ld[ch];return S.rx[ch]-cxAt(dd)};
function initCmd(){fxReset();if(PT)PT.on=false;S.ux=0;S.uxT=0;S.uv=0;S.uy=0;S.uyT=0;S.vm=1;S.bsp=0;S.hint=0;S.phase='ride';S.go=1;S.v=V0;S.bd=170;S.bv=V0+6;S.bLock=true;S.act='aoi';{const SS=(DEMO&&CMD.conf.SP_START_DEMO)||CMD.conf.SP_START;S.sp={ryo:SS.ryo,aoi:SS.aoi}};S.spShow={ryo:S.sp.ryo,aoi:S.sp.aoi};S.pops=null;S.flow={aoi:0,ryo:0};S.ld={ryo:0,aoi:24};S.zk=0;S.zmax=2;S.zoomT=0;S.cm=null;S.cool=0;S.dim=0;S.blat=undefined;S.tag=null;S.fing=null;
 BAR=[];HZS=[];
 for(const sg of SEGS)if(sg.hz)HZS.push({key:sg.hz.key,def:CMD[sg.hz.key],gd:sg.d0+sg.hz.at,glat:sg.hz.glat!==undefined?sg.hz.glat:64,state:'far',decT:0,spawnRel:BAR_TELE.rel,decl:DECL[sg.hz.key]||190,seg:sg.id});
 S.fin=Infinity;initP7()}
// ===================== proto7: second half state =====================
function initP7(){OBS=[];S.xg=null;S.xT=0;S.train=null;S.xhold=null;S.xbN=-1;S.shv=null;S.xgrace=0;S.brk=false;S.bpark=null;S.park=null;S.end=null;S.half=false;S.zones=[];
 SHOPS.forEach(q=>{q.t0=-1});if(typeof endCard==='function')endCard(null);
 for(const sg of SEGS){if(!sg.hz)continue;const gd=sg.d0+sg.hz.at,k=sg.hz.key;
  if(k==='cones'){for(let i=0;i<6;i++)OBS.push(ob('cone1',lerp(74,16,i/5),gd-50+i*12,k));for(let i=0;i<5;i++)OBS.push(ob('cone1',14,gd+22+i*24,k));OBS.push(ob('sawhorse',46,gd+8,k));S.zones.push({d0:gd-130,d1:gd+150,lf:-0.5})}
  if(k==='shop'){OBS.push(ob('stall',26,gd,k));OBS.push(ob('crates',-36,gd+60,k));OBS.push(ob('crates',40,gd+80,k));OBS.push(ob('signstand',-42,gd+30,k));S.zones.push({d0:gd-220,d1:gd+180,lf:0})}
  if(k==='shove')S.zones.push({d0:gd-470,d1:gd+120,lf:0})}}
function obsNear(key,d0,d1){return OBS.filter(o=>o.key===key&&!o.fly&&o.tl===null&&o.d>d0&&o.d<d1)}
function knock(o,dir,str=1){o.fly=true;o.tl=null;o.vx=dir*(90+70*Math.random())*str;o.vd=-20+80*Math.random();o.vh=(90+80*Math.random())*str;o.spin=dir*(6+6*Math.random())}
function slideOut(o){o.tl=(o.lat>=0?1:-1)*(hwAt(o.d)-o.w+6)}
function shutters(dl){SHOPS.filter(q=>q.d>dl-40&&q.d<dl+260&&q.t0<0).sort((a,b)=>a.d-b.d).slice(0,3).forEach((q,i)=>{q.t0=S.t+0.2*i})}
function splash(ch,n){const x=S.rx[ch],d=S.d+S.ld[ch];for(let i=0;i<14*n;i++){const sd=i%2?1:-1;emit('drop',x+sd*5,d+fr(-2,6),2,sd*fr(50,150),fr(-40,30),fr(50,140),fr(.35,.6),2,i%3?'#cfe6ff':'#ffffff',420)}}
function inPuddle(d){for(const sg of SEGS)if(sg.puddle){const c=sg.d0+sg.puddle.at,h=sg.puddle.len/2;if(d>c-h&&d<c+h)return true}return false}
function shvEnd(){if(S.shv&&!S.shv.done){S.shv.done=true;S.bsp=1.6;S.log.push(['shoveEnd',+S.t.toFixed(2)])}}
function hazWin(cm,how){const k=cm.hz.key,lead=S.act,dl=S.d+S.ld[lead];
 if(k==='cones'){obsNear('cones',dl-20,dl+(how==='blast'?150:80)).forEach(o=>knock(o,o.lat>=30?1:(lead==='ryo'?1:-1),how==='blast'?1.5:0.8))}
 else if(k==='shop'){obsNear('shop',dl-20,dl+220).forEach(o=>{if(how==='blast')knock(o,o.lat>=0?1:-1,1.2);else slideOut(o)});shutters(dl)}
 else if(k==='puddle'){splash(lead,how?2:1)}
 else if(k==='rail'){S.boost=Math.max(S.boost,1.2);S.boostCh=lead}
 else if(k==='shove'){S.bandRock=Math.max(S.bandRock||0,0.75);shvEnd()}}
function hazLose(cm){const k=cm.hz.key,lead=S.act,dl=S.d+S.ld[lead];
 if(k==='cones')obsNear('cones',dl-10,dl+110).forEach((o,i)=>knock(o,i%2?1:-1,0.7));
 else if(k==='shop')obsNear('shop',dl-10,dl+160).forEach(o=>knock(o,o.lat>=0?1:-1,0.6));
 else if(k==='puddle')splash(lead,1);
 else if(k==='rail'){S.xhold={ds:Math.min(Math.max(XC.dX-100,S.d+16),XC.dX-74)};S.tag={t:'STOPPED AT THE GATE',tt:2.2};S.log.push(['gateHold',+S.t.toFixed(2)])}
 else if(k==='car')carLose(cm);
 else if(k==='shove'){const dir=(S.blat!==undefined&&S.blat<leadLat())?1:-1;S.ux=clamp((S.ux||0)+dir*26,-72,72);S.uxT=S.ux;shvEnd()}}
function updP7(dt,w){const lead=S.act,dl=S.d+S.ld[lead];
 // obstacles: flying / sliding / kicked when a scooter or Band brushes one
 for(const o of OBS){if(o.fly){o.lat+=o.vx*w;o.d+=o.vd*w;o.h+=o.vh*w;o.vh-=480*w;o.rot+=o.spin*w;if(o.h<0){o.h=0;if(Math.abs(o.vh)>40){o.vh=-o.vh*0.3;o.vx*=0.6;o.vd*=0.6;o.spin*=0.5}else{o.vh=0;o.vx*=Math.pow(0.02,w);o.vd*=Math.pow(0.02,w);o.spin*=Math.pow(0.05,w)}}}
  else if(o.tl!==null){o.lat+=(o.tl-o.lat)*Math.min(1,7*w)}
  if(!o.fly&&!S.cm){const X=cxAt(o.d)+o.lat;for(const ch of['ryo','aoi']){const dd=S.d+S.ld[ch];if(Math.abs(S.rx[ch]-X)<o.w+7&&o.d>dd-6&&o.d<dd+10){knock(o,S.rx[ch]<X?1:-1,0.45);break}}
   if(!o.fly&&S.bx!==undefined&&!S.bpark&&Math.abs(S.bx-X)<o.w+7&&o.d>S.bd-6&&o.d<S.bd+10)knock(o,S.bx<X?1:-1,0.5)}}
 OBS=OBS.filter(o=>o.d>S.d-340);
 // water: every scooter throws spray through the flooded dip
 if(S.v>40)for(const ch of['ryo','aoi']){const dd=S.d+S.ld[ch];if(inPuddle(dd)&&Math.random()<0.8){const sd=Math.random()<0.5?1:-1;emit('drop',S.rx[ch]+sd*5,dd,2,sd*fr(40,110),fr(-50,0),fr(30,90),fr(.3,.5),2,'#cfe6ff',420)}}
 if(S.bx!==undefined&&!S.bpark&&inPuddle(S.bd)&&Math.random()<0.7){const sd=Math.random()<0.5?1:-1;emit('drop',S.bx+sd*6,S.bd,2,sd*fr(40,110),fr(-50,0),fr(30,90),fr(.3,.5),2,'#cfe6ff',420)}
 // level crossing: bells, arms, the train
 const X=S.xg;if(X){S.xT+=w;
  if(xOn()){const n=Math.floor(S.t/0.48);if(n!==S.xbN){S.xbN=n;snd('xbell')}}
  if(!S.train&&!S.xhold&&dl>XC.dX+40){S.train={x:W+20};snd('train')}
  if(!S.train&&S.xhold&&S.v<2){S.xhold.st=(S.xhold.st||0)+dt;if(S.xhold.st>0.3){S.train={x:W+20};snd('train')}}
  if(S.train&&!S.train.done){S.train.x-=330*w;if(S.train.x<-4*144-10){S.train.done=1;X.up=S.xT}}
  if(S.xhold&&X.up!==undefined&&S.xT-X.up>0.7){S.xhold=null;S.xgrace=S.t+5;S.tag={t:'GATE UP: CATCH HIM!',tt:1.8};S.log.push(['gateGo',+S.t.toFixed(2),Math.round(gap())])}}
 {const sid=segAt(S.d).id;if(sid!==S.segId){S.segId=sid;S.log.push(['seg',sid,+S.t.toFixed(1)])}}
 // halfway marker
 if(!S.half){const hs=SEGS.find(q=>q.half);if(hs&&S.d>=hs.d1-140){S.half=true;if(!S.cm)S.tag={t:'HALFWAY: ON TO THE STATION',tt:2.6}}}
 // Band breaks for the station; he ditches his bike at the entrance (off screen)
 const AP=SEGS.find(q=>q.bandBreak);
 if(!S.brk&&AP&&S.d>=AP.d0+AP.bandBreak.at&&S.phase==='ride'&&!S.cm&&!FXS){S.brk=true;S.gapFreeze=gap();S.tag={t:('BAN MAKES A BREAK FOR IT!'),tt:2.2};snd('boost');S.log.push(['break',+S.t.toFixed(2),Math.round(gap())])}
 if(S.brk&&!S.bpark&&S.bd>=LOT.station.d-40&&sy(S.bd)<-60){S.bpark={x:LOT.C-46,d:LOT.station.d-30,t:S.t};S.bd=S.bpark.d;S.bv=0}
 if(S.bpark&&Math.random()<0.25&&S.t-S.bpark.t<6)S.parts.push({x:S.bpark.x+fr(-6,6),d:S.bpark.d+fr(4,14),vx:fr(-6,6),vd:fr(4,14),life:0.9,col:'#7a7288'});
 // pull into the station motorbike lot
 const PZ=SEGS.find(q=>q.lot);
 if(!S.park&&PZ&&S.d>=PZ.d0-40&&S.phase==='ride'&&!S.cm&&!FXS){S.park={t:0,st:0};S.phase='park';PT.on=false;S.uxT=0;S.tag=null;S.log.push(['park',+S.t.toFixed(2)])}
 if(S.park){S.park.t+=dt;if(LOT.row-S.d<1&&S.v<1){S.park.st+=dt;if(S.park.st>0.7&&!S.end)startEnd()}}
 if(S.end){S.end.t+=dt;if(EMB&&!S.end.told&&S.end.t>=END_T.HAND){S.end.told=1;try{const HK=window.CHASE_END||{};if(typeof HK.onHand==='function')HK.onHand({gap:S.gapFreeze,stats:S.stats,t:S.complete})}catch(e){}}}}
const xOn=()=>!!S.xg&&!(S.xg.up!==undefined&&S.xT-S.xg.up>1);
// ---------- ending: Chapter-2 style area change - the old area dissolves straight into the new one through a soft bright bloom (never black), then the area name card ----------
window.CHASE_END=window.CHASE_END||{title:'Kitsunegaoka Station',sub:'\u72d0\u30f6\u4e18\u99c5',target:null,onEnd:null};   // merge hook: set target (canvas or fn returning a canvas) to land the dissolve on the ticket-booth scene
const END_T={DISSOLVE:0.55,BLOOM:0.62,CARD_AT:1.05,CARD_IN:0.7,HINT_AT:3.2,HAND:2.9};
function mkCard(){if(CARD)return CARD;const st=document.createElement('style');const ser="'Cormorant Garamond','Hiragino Mincho ProN','Yu Mincho','Noto Serif JP','Noto Serif CJK JP','Noto Serif',Georgia,'Times New Roman',serif";
 st.textContent='#areaCard{position:fixed;pointer-events:none;text-align:center;opacity:0;z-index:5;transform:translateY(-50%)}'+
 '#areaCard .t{font-family:'+ser+';font-weight:300;font-size:calc(var(--cw)*0.088);line-height:1.05;letter-spacing:.035em;color:#fffaf0;text-shadow:0 0 calc(var(--cw)*0.05) rgba(255,226,190,.55),0 2px 10px rgba(20,10,30,.55)}'+
 '#areaCard .s{display:inline-block;margin-top:calc(var(--cw)*0.028);padding:.28em 1em .32em 1.32em;border:1px solid rgba(255,248,236,.78);background:rgba(20,14,30,.26);font-family:'+ser+';font-weight:400;font-variant:small-caps;font-size:calc(var(--cw)*0.037);letter-spacing:.32em;color:#fff6e6;text-shadow:0 1px 6px rgba(20,10,30,.6)}'+
 '#areaCard .h{margin-top:calc(var(--cw)*0.07);font:500 calc(var(--cw)*0.026) system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:rgba(255,246,230,.72);opacity:0}';
 document.head.appendChild(st);CARD=document.createElement('div');CARD.id='areaCard';CARD.innerHTML='<div class="t"></div><div class="s"></div><div class="h">tap to ride again</div>';document.body.appendChild(CARD);return CARD}
function endCard(E){const c=mkCard();if(!E){c.style.opacity='0';return}
 const r=cv.getBoundingClientRect();c.style.setProperty('--cw',r.width+'px');c.style.left=r.left+'px';c.style.width=r.width+'px';c.style.top=(r.top+r.height*0.4)+'px';
 const k=ss((E.t-END_T.CARD_AT)/END_T.CARD_IN);c.style.opacity=String(k);c.querySelector('.t').style.transform='translateY('+((1-k)*6).toFixed(1)+'px)';c.querySelector('.h').style.opacity=EMB?'0':String(0.85*ss((E.t-END_T.HINT_AT)/0.6))}
function stationFrame(){// default landing frame: a closer look at the station front (2x), Band's dumped bike by the entrance
 const c=mk(W,H),g=c.getContext('2d');g.imageSmoothingEnabled=false;const Z=2,sw=W/Z,sh=H/Z;
 const sx=clamp(Math.round(LOT.C-sw/2),0,W-sw),sy0=Math.round(row(LOT.station.d+120)-250);   // station sign low (y~500), card sits above it over the viaduct
 blitW(g,WCH,sx,sy0,sw,sh,0,0,W,H);
 if(S.bpark){const im=IMG['env/band_bike'];g.drawImage(im,Math.round((S.bpark.x-im.width/2-sx)*Z),Math.round((row(S.bpark.d)-im.height+1-sy0)*Z),im.width*Z,im.height*Z)}
 g.globalAlpha=GRADE_END;g.drawImage(VIG,0,0);g.globalAlpha=1;return c}
function startEnd(){const HK=window.CHASE_END||{};S.phase='complete';S.complete=S.t;if(S.gapFreeze===null)S.gapFreeze=gap();
 render();const A=mk(W,H);A.getContext('2d').drawImage(cv,0,0);
 let B=null;try{B=typeof HK.target==='function'?HK.target({W,H,world,LOT,S}):HK.target}catch(e){B=null}if(!B||!B.getContext)B=stationFrame();
 const Bb=mk(W,H);{const g=Bb.getContext('2d');g.filter='blur(6px)';g.drawImage(B,0,0)}
 S.end={t:0,A,B,Bb};mkCard();CARD.querySelector('.t').textContent=HK.title||'Kitsunegaoka Station';CARD.querySelector('.s').textContent=HK.sub||'';
 S.log.push(['end',+S.t.toFixed(2),Math.round(S.gapFreeze)]);
 try{if(typeof HK.onEnd==='function')HK.onEnd({gap:S.gapFreeze,stats:S.stats,t:S.t});window.dispatchEvent(new CustomEvent('chase-end',{detail:{gap:S.gapFreeze,stats:S.stats}}))}catch(e){}}
function renderEnd(){const E=S.end,u=clamp(E.t/END_T.DISSOLVE,0,1),e=u*u*(3-2*u);ctx.globalAlpha=1;ctx.drawImage(E.A,0,0);ctx.globalAlpha=e;ctx.drawImage(E.B,0,0);ctx.globalAlpha=1;
 const bl=Math.sin(Math.PI*clamp(E.t/END_T.BLOOM,0,1));
 if(bl>0.01){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.2*bl;ctx.drawImage(E.Bb,0,0);
  const g=ctx.createRadialGradient(W/2,H*0.45,10,W/2,H*0.45,H*0.72);g.addColorStop(0,'rgba(255,238,214,0.75)');g.addColorStop(1,'rgba(255,226,196,0)');ctx.globalAlpha=0.3*bl;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore()}
 // a soft settle of light behind the card
 const k=ss((E.t-END_T.CARD_AT)/END_T.CARD_IN);if(k>0){const g=ctx.createRadialGradient(W/2,H*0.4,10,W/2,H*0.4,W*0.75);g.addColorStop(0,'rgba(14,8,24,'+(0.42*k)+')');g.addColorStop(1,'rgba(14,8,24,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}
 endCard(E)}
function barInLine(h,dl){const lead=S.act;for(const b of BAR){if(b.hz!==h||b.gone||b.d-dl>BAR_TELE.commit+70||b.d-dl<-30)continue;const rl=S.rx[lead]-cxAt(b.d);if(Math.abs(b.lat-rl)<BAR_TELE.line)return true}return false}
function spawnBarrels(h,base,tell){const hb0=hwAt(base),il=hb0*0.5*laneFrac(hb0)+S.off[S.act]+(S.ux||0);const lim=hwhAt(base)-10;const spec=[[il,0,true],[il-22,14],[il+22,28]].filter(s=>Math.abs(s[0])<=lim);spec.forEach(([lat,o,t],i)=>BAR.push({lat,d:base+o,v:150,ph:i*1.3,hz:h,target:!!t,base:base+o,lat0:lat}));if(tell){h.base=base;h.tl=0;h.np=0;sfx('banTell')}}
function bandLatUpdate(w,hb){const pref=hb*0.5*laneFrac(hb);if(S.blat===undefined)S.blat=pref;
 if(S.shv&&!S.shv.done){const ll=leadLat(),side=S.act==='aoi'?-1:1;const lim=hwhAt(S.bd)-14;S.blat+=(clamp(ll+side*34,-lim,lim)-S.blat)*Math.min(1,3*w);return S.blat}
 let best=pref,bs=1e9;const lim=hwhAt(S.bd)-14;
 for(let c=-48;c<=72;c+=4){if(Math.abs(c)>lim)continue;let ok=true;for(const b of BAR){if(b.gone)continue;const rel=b.d-S.bd;if(rel>-30&&rel<210&&Math.abs(b.lat-c)<32){ok=false;break}}
  if(ok)for(const o of OBS){if(o.fly)continue;const rel=o.d-S.bd;if(rel>-20&&rel<170&&Math.abs((o.tl!==null?o.tl:o.lat)-c)<12+o.w){ok=false;break}}
  if(ok){const sc=Math.abs(c-pref)+(c<8?6:0);if(sc<bs){bs=sc;best=c}}}
 S.blat+=(best-S.blat)*Math.min(1,3.2*w);return S.blat}
// ===================== SPECIAL FX (proto5) =====================
// In-world effects on the rider's own sprite: particles, ghosts (tinted copies of the same sprite), arcs, streaks, glows, shake, flash.
// Timings live in CMD.fx.  Free/normal moves do not use any of this.
var FP=[],GH=[],DC=[],FXS=null;
const FIRE=['#fffbe0','#ffe680','#ffb038','#ff6a28','#c8341e','#5a2a34'];
const MINT=['#ffffff','#c8fff0','#9cf0dc','#3cc8b0','#1f8f8a'];
var _fs=12345;const fr=(a=0,b=1)=>{_fs=(_fs*1664525+1013904223)>>>0;return a+(_fs/4294967296)*(b-a)};
function fxReset(){FP=[];GH=[];DC=[];FXS=null;_fs=12345}
const fxPush=p=>{if(FP.length<420)FP.push(p)};
function emit(k,x,d,h,vx,vd,vh,life,sz,c,g=0){fxPush({k,x,d,h,vx,vd,vh,g,life,max:life,sz,c})}
const ease=(a,b,u)=>a+(b-a)*(0.5-0.5*Math.cos(Math.PI*clamp(u,0,1)));
function wp(pts,t){if(t<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++)if(t<=pts[i][0])return ease(pts[i-1][1],pts[i][1],(t-pts[i-1][0])/(pts[i][0]-pts[i-1][0]));return pts[pts.length-1][1]}
// rider offsets (x px, height px) and heading per special, as functions of time since the pick
const FXD={
 'RAZOR WEAVE':{ox:t=>wp([[0,0],[.14,-22],[.32,22],[.5,-18],[.64,14],[.78,0]],t),oh:t=>0,turns:[.14,.32,.5,.64],ghost:.04,col:'#9cf0dc'},
 'RAZOR TURN':{ox:t=>24*Math.sin(Math.PI*clamp(t/.85,0,1)),oh:t=>0,lean:.5,leanT:[.08,.7],skid:true,col:'#9cf0dc'},
 'BLADE SLICE':{ox:t=>0,oh:t=>0,col:'#9cf0dc'},
 'BLADE LEAP':{ox:t=>0,oh:t=>t<.15||t>.68?0:38*Math.sin(Math.PI*(t-.15)/.53),ghost:.07,col:'#9cf0dc'},
 'BLADE DASH':{ox:t=>0,oh:t=>0,ghost:.035,col:'#9cf0dc'},
 'FLAME LEAP':{ox:t=>0,oh:t=>t<.12||t>.72?0:42*Math.sin(Math.PI*(t-.12)/.6),col:'#ffa860'},
 'FLAME BOOST':{ox:t=>0,oh:t=>0,col:'#ffa860'},
 'FLAME RUSH':{ox:t=>0,oh:t=>0,ghost:.05,col:'#ffa860'},
 'FLAME DRIFT':{ox:t=>-24*Math.sin(Math.PI*clamp(t/.9,0,1)),oh:t=>0,lean:-.5,leanT:[.08,.75],skid:true,col:'#ffa860'},
 'FLAME WALL':{ox:t=>0,oh:t=>0,col:'#ffa860'},
 // proto7 second-half specials
 'BLADE SLALOM':{ox:t=>wp([[0,0],[.15,-16],[.32,16],[.49,-14],[.64,0]],t),oh:t=>0,turns:[.15,.32,.49],ghost:.04,col:'#9cf0dc'},
 'NEEDLE THREAD':{ox:t=>wp([[0,0],[.2,-9],[.38,9],[.56,-6],[.72,0]],t),oh:t=>0,turns:[.38,.56],ghost:.03,col:'#9cf0dc'},
 'LIGHTNING SLIP':{ox:t=>0,oh:t=>0,ghost:.03,col:'#9cf0dc'},
 'STORM SKIM':{ox:t=>0,oh:t=>t<.1||t>.95?0:5*Math.sin(Math.PI*(t-.1)/.85),ghost:.05,col:'#9cf0dc'},
 'THUNDER GUARD':{ox:t=>0,oh:t=>0,col:'#9cf0dc'},
 'FLAME PLOW':{ox:t=>0,oh:t=>0,ghost:.06,col:'#ffa860'},
 'FLAME DASH':{ox:t=>0,oh:t=>0,ghost:.045,col:'#ffa860'},
 'STEAM BURST':{ox:t=>0,oh:t=>0,col:'#ffa860'},
 'FLAME VAULT':{ox:t=>0,oh:t=>t<.14||t>.7?0:36*Math.sin(Math.PI*(t-.14)/.56),col:'#ffa860'},
 'FLAME SHOULDER':{ox:t=>bandSide()*wp([[0,0],[.36,-4],[.5,9],[.78,0]],t),oh:t=>0,col:'#ffa860'}};
const bandSide=()=>(S.bx!==undefined&&S.bx<S.rx[S.act])?-1:1;
function bolt(x0,y0,x1,y1,seed,a,w=2){let q=(seed*7919+13)%233280;const r=()=>{q=(q*9301+49297)%233280;return q/233280};const n=8;let px=x0,py=y0;
 for(let i=1;i<=n;i++){const u=i/n,nx=lerp(x0,x1,u)+(i<n?(r()-0.5)*16:0),ny=lerp(y0,y1,u)+(i<n?(r()-0.5)*6:0),L=Math.hypot(nx-px,ny-py),m=Math.max(1,Math.round(L/1.5));
  for(let k=0;k<=m;k++){const f=k/m,x=Math.round(lerp(px,nx,f)),y=Math.round(lerp(py,ny,f));ctx.globalAlpha=a*0.55;ctx.fillStyle='#3cc8b0';ctx.fillRect(x-w,y-w,2*w+1,2*w+1);ctx.globalAlpha=a;ctx.fillStyle=k%3?'#ffffff':'#c8fff0';ctx.fillRect(x-1,y-1,2,2)}px=nx;py=ny}ctx.globalAlpha=1}
function fxStart(cm){const name=cm.sp.name,cfg=CMD.fx[name],D=FXD[name];if(!cfg||!D){FXS=null;return}
 const ch=S.act;FXS={name,ch,t:0,imp:cfg.imp,dur:cfg.dur,hzk:cfg.hz,D,hit:false,gt:0,turns:(D.turns||[]).slice(),cm,ts:CMD.fx.TS||0.5};
 cm.arrive=cfg.imp;cm.resume=Math.max(1.0,cfg.dur*0.92);S.tsT=FXS.ts;S.zoomT=1;   // stay at the crisp 2x pop-up zoom while the effect plays
 if(name==='FLAME RUSH'){S.shake=0.35;S.flash=0.14}}
function fxRider(ch){const F=FXS;if(!F||F.ch!==ch||F.t>F.dur)return {x:0,h:0};return {x:Math.round(F.D.ox(F.t)),h:Math.round(F.D.oh(F.t))}}
function fxPos(){const F=FXS,ch=F.ch,o=fxRider(ch),dd=S.d+S.ld[ch];return {x:S.rx[ch]+o.x,y:sy(dd)-o.h,gy:sy(dd),dd,h:o.h}}
// ---- primitives -------------------------------------------------
function pxr(x,y,w,h,c,a=1){ctx.globalAlpha=a;ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
// crescent arc: angles in degrees (canvas y down, 270 = up).  head 0..1 sweeps, tail = visible fraction behind the head
function arcPix(cx,cy,r,a0,a1,thick,head,tail,pal,alpha,sq=0.85){const u0=Math.max(0,head-tail),n=Math.max(8,Math.round(Math.abs(a1-a0)*Math.PI/180*r/1.4));
 for(let i=0;i<=n;i++){const u=u0+(head-u0)*i/n,loc=(u-u0)/Math.max(0.001,head-u0),ang=(a0+(a1-a0)*u)*Math.PI/180;
  const w=thick*Math.pow(Math.sin(Math.PI*clamp(u,0.02,0.98)),0.7)*(0.25+0.75*loc);if(w<0.8)continue;
  const ca=Math.cos(ang),sa=Math.sin(ang)*sq;
  for(let rr=-w/2;rr<=w/2;rr+=1.5){const q=Math.abs(rr)/(w/2),c=q<0.25?pal[0]:q<0.55?pal[1]:q<0.85?pal[2]:pal[3];ctx.globalAlpha=alpha*(0.35+0.65*loc);ctx.fillStyle=c;ctx.fillRect(Math.round(cx+ca*(r+rr)),Math.round(cy+sa*(r+rr)),2,2)}}
 ctx.globalAlpha=1}
function streak(x0,y0,x1,y1,w,pal,alpha,head=1,tail=1){const L=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(L/1.5));const e=Math.max(0,head-tail);
 for(let i=0;i<=n;i++){const u=i/n;if(u>head||u<e)continue;const loc=(u-e)/Math.max(0.001,head-e),ww=w*Math.pow(Math.sin(Math.PI*clamp(u,0.03,0.97)),0.6)*(0.3+0.7*loc);if(ww<0.8)continue;const x=x0+(x1-x0)*u,y=y0+(y1-y0)*u;
  ctx.globalAlpha=alpha*(0.4+0.6*loc);ctx.fillStyle=pal[3];ctx.fillRect(Math.round(x-ww/2-1),Math.round(y-ww/2-1),Math.round(ww)+2,Math.round(ww)+2);
  ctx.fillStyle=pal[2];ctx.fillRect(Math.round(x-ww/2),Math.round(y-ww/2),Math.round(ww),Math.round(ww));
  if(ww>2.5){ctx.fillStyle=pal[1];ctx.fillRect(Math.round(x-ww/4),Math.round(y-ww/4),Math.max(1,Math.round(ww/2)),Math.max(1,Math.round(ww/2)))}
  if(ww>3.5){ctx.fillStyle=pal[0];ctx.fillRect(Math.round(x-1),Math.round(y-1),2,2)}}
 ctx.globalAlpha=1}
function ringPix(x,y,r,col,a,sq=0.55,th=2){ctx.globalAlpha=a;ctx.fillStyle=col;const n=Math.max(12,Math.round(r*0.9));for(let i=0;i<n;i++){const an=i/n*Math.PI*2;ctx.fillRect(Math.round(x+Math.cos(an)*r),Math.round(y+Math.sin(an)*r*sq),th,th)}ctx.globalAlpha=1}
const SPARK=['#ffffff','#c8fff0','#9cf0dc'];
function sparks(x,d,h,n,pal,sp=120,up=90,life=0.35,k='spark'){for(let i=0;i<n;i++){const a=fr(0,Math.PI*2),s=fr(0.3,1)*sp;emit(k,x,d,h,Math.cos(a)*s,Math.sin(a)*s*0.8,fr(0.3,1)*up,fr(life*0.6,life),2,pal[Math.floor(fr(0,pal.length))],420)}}
function embers(x,d,h,n,sp=100,up=150,life=0.7){for(let i=0;i<n;i++){const a=fr(0,Math.PI*2),s=fr(0.2,1)*sp;emit('ember',x,d,h,Math.cos(a)*s,Math.sin(a)*s*0.7,fr(0.4,1)*up,fr(life*0.5,life),2,FIRE[1+Math.floor(fr(0,3))],320)}}
function flameAt(x,d,h,n,spread=3,up=70,life=0.4,sz=4,back=0){for(let i=0;i<n;i++)emit('fire',x+fr(-spread,spread),d,h,fr(-14,14),-back*fr(0.7,1.2),fr(0.5,1)*up,fr(life*0.6,life),sz,0,-40)}
function smokeAt(x,d,h,n,life=0.7){for(let i=0;i<n;i++)emit('smoke',x+fr(-4,4),d,h,fr(-10,10),fr(-20,20),fr(20,50),fr(life*0.6,life),3,0,-20)}
function halfBarrel(b,side){const X=cxAt(b.d)+b.lat;emit('half',X,b.d,0,side*fr(70,120),fr(-20,30),fr(120,190),0.75,side,0,520)}
// ---- hazard reaction at the impact moment --------------------------
function fxImpact(){const F=FXS;if(!F||F.hit)return;F.hit=true;const cm=F.cm,P=fxPos(),k=F.hzk,ch=F.ch,mint=ch==='aoi';
 const bars=BAR.filter(b=>b.hz===cm.hz&&!b.gone);
 if(cm.ok){
  if(k==='split'){for(const b of bars){halfBarrel(b,-1);halfBarrel(b,1);b.gone=true;const X=cxAt(b.d)+b.lat,d=b.d;DC.push({k:'arc',x:X,d,h:12,a0:195,a1:345,r:24,th:5,t:0,life:0.32,pal:MINT,rot:fr(-0.2,0.2)});sparks(X,d,10,8,SPARK,90,80)}S.shake=0.28;S.flash=0.12}
  else if(k==='scatter'){bars.forEach((b,i)=>{b.scripted=false;b.fly=true;b.vx=(i%2?1:-1)*fr(110,190);b.v=fr(-40,60);b.h=0;b.vh=fr(150,210);if(mint){const X=cxAt(b.d)+b.lat;sparks(X,b.d,6,8,SPARK,80,60)}else embers(cxAt(b.d)+b.lat,b.d,6,10,100,120)});S.shake=0.32;if(!mint)S.flash=0.1}
  else if(k==='bounce'){bars.forEach((b,i)=>{b.scripted=false;b.fly=true;b.v=-fr(220,280);b.vx=fr(-50,50);b.h=0;b.vh=fr(80,130);embers(cxAt(b.d)+b.lat,b.d,8,8,90,100)});S.shake=0.3}
  else if(k==='ring'){F.ringT=0;S.shake=0.24;S.flash=0.08}
  else if(k==='slice'||k==='blast'){hazWin(cm,k);const X=P.x,d=P.dd+40;if(k==='slice'){DC.push({k:'arc',x:X,d,h:10,a0:200,a1:340,r:30,th:5,t:0,life:0.32,pal:MINT,rot:fr(-0.2,0.2)});sparks(X,d,8,14,SPARK,110,80);S.shake=0.25;S.flash=0.1}
    else{embers(X,d,6,22,130,140);flameAt(X,d,2,12,14,80,.4,5);smokeAt(X,d,4,4,.8);S.shake=0.32;S.flash=0.12}}
  else if(k==='dash'){hazWin(cm,k);S.boost=1.3;S.boostCh=ch;S.flash=0.12;S.shake=0.25;if(mint)sparks(P.x,P.dd,6,16,SPARK,120,70);else embers(P.x,P.dd,6,18,110,120)}
  else if(k==='spray'||k==='steam'){hazWin(cm,k);splash(ch,3);S.shake=0.2;if(k==='steam'){for(let i=0;i<26;i++)emit('steam',P.x+fr(-18,18),P.dd+fr(-8,16),fr(2,10),fr(-50,50),fr(-30,40),fr(30,80),fr(.7,1.2),4,0,-12);S.flash=0.08}else{DC.push({k:'ring',x:P.x,d:P.dd,h:0,r0:6,r1:46,t:0,life:.4,col:'#9cf0dc'});sparks(P.x,P.dd,4,10,SPARK,90,50)}}
  else if(k==='rock'){hazWin(cm,k);S.bandRock=0.75;S.shake=0.25;if(mint)sparks(S.bx!==undefined?S.bx:cxAt(S.bd),S.bd,12,14,SPARK,100,70);else embers(S.bx!==undefined?S.bx:cxAt(S.bd),S.bd,12,16,110,100)}
  // cars close in front are rocked aside
  for(const c of S.cars){const dx=laneX(c.d,'L')-P.x;if(c.d>P.dd&&c.d-P.dd<130&&Math.abs(dx)<90)c.sx=(dx>=0?1:-1)*10}}
 if(F.name==='BLADE LEAP'||F.name==='FLAME LEAP'){ringHit(P.x,P.dd,mint)}}
function ringHit(x,d,mint){DC.push({k:'ring',x,d,h:0,r0:6,r1:44,t:0,life:0.35,col:mint?'#9cf0dc':'#ffb038'});if(mint)sparks(x,d,4,16,SPARK,110,80);else{embers(x,d,4,22,120,160);flameAt(x,d,2,10,10,70,.4,4)}}
// ---- per-frame update --------------------------------------------
function fxUpdate(dt){
 for(const p of FP){p.life-=dt;if(p.k==='half'){p.x+=p.vx*dt;p.d+=p.vd*dt;p.h+=p.vh*dt;p.vh-=p.g*dt;if(p.h<0)p.h=0}else{p.x+=p.vx*dt;p.d+=p.vd*dt;p.h+=p.vh*dt;p.vh-=p.g*dt;if(p.h<0&&p.k==='drop')p.life=0;else if(p.h<0&&p.k!=='smoke'&&p.k!=='steam'){p.h=0;p.vh*=-0.3}}}
 FP=FP.filter(p=>p.life>0);
 for(const g of GH)g.life-=dt;GH=GH.filter(g=>g.life>0);for(const c of DC)c.t+=dt;DC=DC.filter(c=>c.t<c.life);
 for(const c of S.cars)if(c.sx&&!c.aim){c.sx*=Math.pow(0.02,dt);if(Math.abs(c.sx)<0.3)c.sx=0}
 if(S.bandRock>0)S.bandRock-=dt;
 for(const b of BAR)if(b.h!==undefined){b.h+=b.vh*dt;b.vh-=480*dt;if(b.h<0){b.h=0;b.vh=Math.abs(b.vh)>40?-b.vh*0.35:0}}
 const F=FXS;if(!F)return;F.t+=dt;if(F.t>F.dur*0.8)S.zoomT=0;if(F.t>F.dur+0.05){FXS=null;return}
 const t=F.t,D=F.D,ch=F.ch;
 if(D.lean){S.hd[ch]=(t>D.leanT[0]&&t<D.leanT[1])?D.lean:S.hd[ch]*0.5}
 else if(D.turns){const dx=(D.ox(t+0.03)-D.ox(t-0.03))/0.06;S.hd[ch]=clamp(dx/260,-0.45,0.45)}
 const P=fxPos(),mint=ch==='aoi',n=F.name;
 // afterimages of the same sprite
 if(D.ghost&&t<F.imp+0.12){F.gt-=dt;while(F.gt<=0){F.gt+=D.ghost;GH.push({k:riderKey(ch),mir:riderView(ch)[1],x:P.x,d:P.dd,h:P.h,life:0.3,max:0.3,col:D.col})}}
 if(F.turns.length&&t>=F.turns[0]){F.turns.shift();const dir=D.ox(t+0.05)>D.ox(t-0.05)?1:-1;DC.push({k:'slash',x:P.x,d:P.dd,h:12,dir,len:64,t:0,life:0.34,pal:MINT});sparks(P.x,P.dd,10,6,SPARK,70,50)}
 if(D.skid){DC.push({k:'skid',x:P.x-2,d:P.dd-6,t:0,life:0.9});DC.push({k:'skid',x:P.x+2,d:P.dd-6,t:0,life:0.9});
  for(let i=0;i<3;i++)emit('spark',P.x+fr(-3,3),P.dd-7,2,fr(-50,50),-fr(30,90),fr(30,90),fr(0.18,0.38),2,mint?SPARK[Math.floor(fr(0,3))]:FIRE[Math.floor(fr(0,3))],380);
  if(!mint){flameAt(P.x,P.dd-6,2,2,3,40,.3,3,40);if(F.t<.8)smokeAt(P.x,P.dd-8,2,1,.6)}}
 if(F.t>=F.imp&&!F.hit)fxImpact();
 if(n==='FLAME LEAP'){if(t<.22)flameAt(P.x,P.dd,0,6,5,110,.38,4);if(t>.12&&t<.72){flameAt(P.x,P.dd-2,P.h-2,3,2,30,.34,3,60);if((F.gt-=dt)<0){F.gt=.05;smokeAt(P.x,P.dd,P.h,1,.6)}}if(t<.2)embers(P.x,P.dd,3,2,50,100,.5)}
 if(n==='FLAME BOOST'&&t>.05&&t<1.0){flameAt(P.x,P.dd-8,5,6,2.5,12,.38,4,200);if(Math.random()<0)0;if(t<.9)smokeAt(P.x,P.dd-12,5,1,.5)}
 if(n==='FLAME RUSH'&&t>.03&&t<1.05){flameAt(P.x,P.dd-6,6,7,9,25,.5,5,260);flameAt(P.x,P.dd+4,10,5,8,95,.32,4,0);if(t<.9)smokeAt(P.x,P.dd-10,6,1,.7)}
 if(n==='FLAME WALL'&&t>.08&&t<F.imp+.3){for(let i=0;i<5;i++){const x=P.x+fr(-38,38);emit('fire',x,P.dd+38,0,fr(-10,10),0,fr(100,190),fr(.3,.55),5,0,-70)}for(let i=0;i<3;i++)emit('fire',P.x+fr(-38,38),P.dd+38,8,fr(-10,10),0,fr(60,110),fr(.25,.45),4,0,-50);if(Math.random()<0.3)embers(P.x+fr(-30,30),P.dd+38,10,1,30,80,.5)}
 if(n==='FLAME DRIFT'&&t>.1&&t<.9){flameAt(P.x+(P.x>S.rx[ch]?-4:4),P.dd+2,1,3,2,45,.34,4,50)}
 if(n==='BLADE DASH'&&t>.05&&t<.9){for(let i=0;i<2;i++)emit('px',P.x+fr(-10,10),P.dd-fr(4,20),fr(2,16),0,-fr(260,360),0,.25,2,MINT[1+Math.floor(fr(0,2))],0)}
 if(n==='BLADE LEAP'&&t>.38&&t<.5&&Math.floor(t*60)%2===0)sparks(P.x,P.dd+10,P.h-20,3,SPARK,60,20,.3)
 if(n==='BLADE SLALOM'&&t<.7)emit('px',P.x+fr(-4,4),P.dd-fr(2,10),fr(2,10),0,-fr(160,240),0,.22,2,MINT[1+Math.floor(fr(0,2))],0);
 if(n==='NEEDLE THREAD'&&t>.05&&t<.7&&Math.floor(t*60)%3===0)sparks(P.x+fr(-3,3),P.dd+fr(30,150),6,1,SPARK,30,30,.3);
 if(n==='LIGHTNING SLIP'&&t>.05&&t<.95){for(let i=0;i<2;i++)emit('px',P.x+fr(-10,10),P.dd-fr(4,20),fr(2,16),0,-fr(280,380),0,.25,2,MINT[1+Math.floor(fr(0,2))],0);if(Math.floor(t*60)%4===0)sparks(P.x,P.dd,10,2,SPARK,90,60,.25)}
 if(n==='STORM SKIM'&&t>.1&&t<.9){for(let i=0;i<2;i++){const sd=i?1:-1;emit('drop',P.x+sd*6,P.dd+2,2,sd*fr(70,150),fr(-30,10),fr(40,110),fr(.35,.55),2,i?'#cfe6ff':'#ffffff',380)}if(Math.floor(t*60)%5===0)sparks(P.x,P.dd,4,2,SPARK,60,40,.25)}
 if(n==='THUNDER GUARD'&&t>.1&&t<.62&&Math.floor(t*60)%3===0)sparks(P.x+bandSide()*16,P.dd+fr(-4,8),12,2,SPARK,60,50,.25);
 if(n==='FLAME PLOW'&&t>.08&&t<.9){flameAt(P.x+fr(-12,12),P.dd+24,2,3,6,55,.35,4,-60);if(Math.floor(t*60)%6===0)smokeAt(P.x,P.dd+30,6,1,.6)}
 if(n==='FLAME DASH'&&t>.03&&t<1.05){flameAt(P.x,P.dd-6,6,6,8,25,.5,5,260);if(t<.9&&Math.floor(t*60)%2===0)smokeAt(P.x,P.dd-10,6,1,.7)}
 if(n==='STEAM BURST'&&t>.05&&t<1.0){flameAt(P.x,P.dd-2,2,2,5,30,.3,3,40);for(let i=0;i<2;i++)emit('steam',P.x+fr(-14,14),P.dd+fr(-6,10),4,fr(-30,30),fr(-20,30),fr(30,70),fr(.6,1),4,0,-10)}
 if(n==='FLAME VAULT'){if(t<.2)flameAt(P.x,P.dd,0,6,5,110,.38,4);if(t>.14&&t<.7){flameAt(P.x,P.dd-2,P.h-2,3,2,30,.34,3,60);if((F.gt-=dt)<0){F.gt=.05;smokeAt(P.x,P.dd,P.h,1,.6)}}if(t>.68&&t<.74)embers(P.x,P.dd,3,4,90,110,.5)}
 if(n==='FLAME SHOULDER'&&t>.1&&t<.62)flameAt(P.x+bandSide()*8,P.dd+2,14,3,2,40,.3,3);
 if(F.ringT!==undefined){F.ringT+=dt;if(F.ringT<0.3&&Math.floor(F.ringT*60)%3===0){const col=mint?'#9cf0dc':'#ffb038';DC.push({k:'ring',x:P.x+(F.name==='FLAME DRIFT'?-30:30),d:P.dd+54,h:0,r0:4,r1:36,t:0,life:.3,col})}}}
// ---- drawing -----------------------------------------------------
function fxUnder(){// ghosts + ground decals (below the riders)
 for(const c of DC){const u=c.t/c.life;if(c.k==='skid'){ctx.globalAlpha=0.5*(1-u);ctx.fillStyle='#1a1424';ctx.fillRect(Math.round(c.x),sy(c.d),2,3)}}ctx.globalAlpha=1;
 for(const g of GH){ctx.globalAlpha=(g.life/g.max)*0.55;drawSpr(g.k,Math.round(g.x),sy(g.d)-g.h,g.mir,null,tint(g.k,g.col))}ctx.globalAlpha=1}
function fxOver(){const F=FXS;
 for(const c of DC){const u=c.t/c.life,y=sy(c.d)-(c.h||0);
  if(c.k==='ring'){ringPix(c.x,sy(c.d),lerp(c.r0,c.r1,u),c.col,0.9*(1-u),0.5,2)}
  else if(c.k==='slash'){const L=c.len*(0.6+0.4*u);streak(c.x-c.dir*L/2,y+L*0.45,c.x+c.dir*L/2,y-L*0.45,6,c.pal,1-u*u,Math.min(1,u*5+0.2),0.8)}
  else if(c.k==='arc'){arcPix(c.x,y,c.r,c.a0+(c.rot||0)*57,c.a1+(c.rot||0)*57,c.th,Math.min(1,u*4),0.8,c.pal,1-u*u,0.7)}}
 ctx.globalAlpha=1;
 if(F){const t=F.t,P=fxPos(),n=F.name;
  if(n==='RAZOR TURN'){const hd=clamp((t-.1)/.2,0,1);if(t>.1&&t<.75)arcPix(P.x-4,P.y-8,34,180,360,10,hd,.65,MINT,clamp((.75-t)/.2,0,1))}
  else if(n==='FLAME DRIFT'){const hd=clamp((t-.1)/.22,0,1);if(t>.1&&t<.8)arcPix(P.x+4,P.y-8,36,360,180,12,hd,.7,[FIRE[0],FIRE[1],FIRE[2],FIRE[3]],clamp((.8-t)/.2,0,1))}
  else if(n==='BLADE SLICE'){if(t>.2&&t<.75){const hd=clamp((t-.2)/.18,0,1);arcPix(P.x,P.y-30,54,205,335,16,hd,.75,MINT,clamp((.75-t)/.25,0,1),0.62);if(t>.36&&t<.5)glow(ctx,P.x,P.y-62,34,'#9cf0dc',0.5*(1-(t-.36)/.14))}}
  else if(n==='BLADE LEAP'){if(t>.3&&t<.7){const hd=clamp((t-.3)/.12,0,1);streak(P.x-18,P.y-84,P.x+8,P.y-10,9,MINT,clamp((.7-t)/.25,0,1),hd,.8);arcPix(P.x,P.y-40,30,230,320,6,hd,.6,MINT,clamp((.7-t)/.25,0,1))}}
  else if(n==='BLADE DASH'){if(t>.04&&t<.95){const g=clamp((t-.04)/.18,0,1),a=clamp((.95-t)/.3,0,1);streak(P.x,P.y+6,P.x,P.y+6+170*g,7,MINT,a,1,1);streak(P.x-11,P.y+14,P.x-11,P.y+14+90*g,3,MINT,a*.8,1,1);streak(P.x+11,P.y+14,P.x+11,P.y+14+90*g,3,MINT,a*.8,1,1);
    for(let i=0;i<6;i++){const sx=(i%2?1:-1)*(26+i*13),y0=P.y-20+((t*700+i*131)%160);ctx.globalAlpha=a*.7;ctx.fillStyle=MINT[1];ctx.fillRect(Math.round(P.x+sx),Math.round(y0),1,22)}ctx.globalAlpha=1}}
  else if(n==='FLAME BOOST'){if(t>.05&&t<1.1){const a=clamp((1.1-t)/.3,0,1)*clamp((t-.05)/.12,0,1);glow(ctx,P.x,P.y+6,22,'#ff8a30',.6*a);
    for(let i=0;i<10;i++){const yy=P.y+14+i*13,xx=P.x+Math.sin(t*20+i*.9)*(2+i*.5);ctx.globalAlpha=a*(0.2-i*.014);ctx.fillStyle='#ffe8c0';ctx.fillRect(Math.round(xx-3),Math.round(yy),6,5)}ctx.globalAlpha=1}}
  else if(n==='FLAME RUSH'){if(t>.03&&t<1.1){const a=clamp((1.1-t)/.3,0,1);glow(ctx,P.x,P.y-12,38,'#ffb038',.8*a);glow(ctx,P.x,P.y-12,18,'#fff4c0',.9*a);glow(ctx,P.x,P.y+28,30,'#ff5a28',.5*a)}}
  else if(n==='FLAME LEAP'){if(t<.3){glow(ctx,P.x,P.gy,30*(1-t/.3)+8,'#ffb038',.8*(1-t/.3));}if(t>.12&&t<.75)glow(ctx,P.x,P.gy-P.h+4,16,'#ff8a30',.5)}
  else if(n==='NEEDLE THREAD'){if(t>.08&&t<.75){const hd=clamp((t-.08)/.2,0,1),a=clamp((.75-t)/.25,0,1);streak(P.x,P.y-4,P.x,P.y-180,3,MINT,a,hd,1);glow(ctx,P.x,P.y-6,12,'#9cf0dc',.4*a)}}
  else if(n==='LIGHTNING SLIP'){if(t>.05&&t<.85){const a=clamp((.85-t)/.25,0,1),sd=Math.floor(t*20);bolt(P.x-6,P.y-6,P.x-10,P.y-150,sd,a);bolt(P.x+6,P.y-6,P.x+12,P.y-130,sd+7,a*.8,1);glow(ctx,P.x,P.y-10,30,'#9cf0dc',.55*a);glow(ctx,P.x,P.y-10,12,'#ffffff',.6*a)}}
  else if(n==='STORM SKIM'){if(t>.1&&t<.95){const a=clamp((.95-t)/.25,0,1);ringPix(P.x,P.gy+2,14+6*Math.sin(t*30),'#9cf0dc',.7*a,.45,2);glow(ctx,P.x,P.gy,18,'#9cf0dc',.35*a)}}
  else if(n==='THUNDER GUARD'){if(t>.1&&t<.85){const a=clamp((.85-t)/.25,0,1),sd=bandSide(),hd=clamp((t-.1)/.2,0,1);arcPix(P.x+sd*4,P.y-14,22,sd>0?300:240,sd>0?420:120,7,hd,.9,MINT,a,0.9);
    if(t>.5&&t<.72&&S.bx!==undefined)bolt(P.x+sd*14,P.y-16,S.bx,sy(S.bd)-16,Math.floor(t*30),1-(t-.5)/.22,1)}}
  else if(n==='FLAME PLOW'){if(t>.08&&t<.95){const a=clamp((.95-t)/.25,0,1);glow(ctx,P.x,P.y-24,30,'#ff8a30',.6*a);glow(ctx,P.x,P.y-24,12,'#fff4c0',.6*a)}}
  else if(n==='FLAME DASH'){if(t>.03&&t<1.1){const a=clamp((1.1-t)/.3,0,1);glow(ctx,P.x,P.y-12,34,'#ffb038',.75*a);glow(ctx,P.x,P.y+26,28,'#ff5a28',.5*a)}}
  else if(n==='STEAM BURST'){if(t>.05&&t<1.1){const a=clamp((1.1-t)/.3,0,1);glow(ctx,P.x,P.gy,26,'#ff7a30',.45*a)}}
  else if(n==='FLAME VAULT'){if(t<.3)glow(ctx,P.x,P.gy,30*(1-t/.3)+8,'#ffb038',.8*(1-t/.3));if(t>.14&&t<.72)glow(ctx,P.x,P.gy-P.h+4,16,'#ff8a30',.5)}
  else if(n==='FLAME SHOULDER'){if(t>.1&&t<.7){const a=clamp((.7-t)/.2,0,1);glow(ctx,P.x+bandSide()*8,P.y-14,20,'#ff8a30',.6*a)}}
  else if(n==='FLAME WALL'){if(t>.08&&t<F.imp+.4){const a=clamp((F.imp+.4-t)/.25,0,1)*clamp((t-.08)/.1,0,1);const y=sy(P.dd+38);glow(ctx,P.x,y-6,40,'#ff7a30',.55*a);ctx.globalAlpha=a*.7;ctx.fillStyle='#ff9a3c';ctx.fillRect(Math.round(P.x-36),y-1,72,2);ctx.globalAlpha=1}}
 }
 // particles
 for(const p of FP){const u=1-p.life/p.max,y=sy(p.d)-p.h,X=Math.round(p.x);
  if(p.k==='fire'){const c=FIRE[Math.min(5,Math.floor(u*5.99))],s=Math.max(2,Math.round(p.sz*(1-u*0.6)));ctx.globalAlpha=u>0.8?(1-u)*5:1;ctx.fillStyle=c;ctx.fillRect(X-(s>>1),Math.round(y)-(s>>1),s,s)}
  else if(p.k==='smoke'){const s=Math.round(3+u*7);ctx.globalAlpha=0.5*(1-u);ctx.fillStyle='#4e4660';ctx.fillRect(X-(s>>1),Math.round(y)-(s>>1),s,s)}
  else if(p.k==='ember'){ctx.globalAlpha=u>0.7?(1-u)*3.3:1;ctx.fillStyle=p.c;ctx.fillRect(X,Math.round(y),2,2)}
  else if(p.k==='spark'){ctx.globalAlpha=1-u*u;ctx.fillStyle=p.c;ctx.fillRect(X,Math.round(y),2,2);ctx.fillStyle=p.c;ctx.globalAlpha*=0.5;ctx.fillRect(X-Math.sign(p.vx),Math.round(y)+(p.vd<0?1:-1),1,1)}
  else if(p.k==='drop'){ctx.globalAlpha=0.9*(1-u*u);ctx.fillStyle=p.c;ctx.fillRect(X,Math.round(y),1,2);ctx.globalAlpha*=0.5;ctx.fillRect(X+(p.vx>0?-1:1),Math.round(y)+1,1,1)}
  else if(p.k==='steam'){const s2=Math.round(4+u*10);ctx.globalAlpha=0.55*(1-u);ctx.fillStyle=u<0.3?'#f4f2f6':'#c8c4d0';ctx.fillRect(X-(s2>>1),Math.round(y)-(s2>>1),s2,s2)}
  else if(p.k==='px'){ctx.globalAlpha=1-u;ctx.fillStyle=p.c;ctx.fillRect(X,Math.round(y),2,5)}
  else if(p.k==='half'){const im=IMG['env/barrel_0'],m=meta('env/barrel_0'),hw=Math.floor(im.width/2);ctx.globalAlpha=Math.min(1,p.life*3);const yy=sy(p.d)-p.h-m.foot;
   if(p.sz<0)ctx.drawImage(im,0,0,hw,im.height,X-m.cx-2,yy,hw,im.height);else ctx.drawImage(im,hw,0,im.width-hw,im.height,X-m.cx+hw+2,yy,im.width-hw,im.height)}}
 ctx.globalAlpha=1}
// pop-ups are spaced >= POP_GAP s apart: the road-tap boost waits for the gap and is held while a barrel/car pop-up is due within ~POP_GAP s
const POP_GAP=4,BOOST_GAP=4;   // BOOST_GAP: quiet seconds a road-tap boost keeps from the pop-ups either side of it
function boostOK(){if(S.t-(S.lastOpen||-99)<BOOST_GAP||S.t-(S.lastDodge||-99)<2.5)return false;   // also let a CLEAN DODGE breathe before a boost pop-up
const dl=S.d+S.ld[S.act],V=V0*(segAt(S.d).speed||1);
 for(const h of HZS){if(h.state==='done')continue;if(h.state==='declared'||h.state==='cmd')return false;const rel=h.gd-dl;if(rel>0&&rel<BAR_TELE.rel+V*(BOOST_GAP-2.1))return false;break}
 for(const c of S.cars)if((c.ev&&c.ev.state==='declared')||(c.aim&&!c.done))return false;
 for(const s of SEGS)if(s.oncoming&&!S.fired[s.id+'onc']){const r=s.d0+s.oncoming.at-S.d;if(r>-1&&r<V*Math.max(0,BOOST_GAP-3.4))return false}return true}
function openCmd(kind,h){S.lastOpen=S.t;const hz=h||{key:'boost',def:CMD.boost,state:'x'};const cm={kind,hz,t:4,ra:0,phase:'open',spi:0,pick:null,ct:0,resT:0,warn:0};S.cm=cm;S.phase='cmd';S.tsT=0.08;S.zoomT=1;snd('whum');
 let rel=170;if(h&&(kind==='intercept'||h.key==='corner'))rel=h.gd-(S.d+S.ld[S.act]);S.zmax=2;
 if(h)h.state='cmd';S.log.push(['open',kind,hz.key,S.act,+S.t.toFixed(2),Math.round(gap())])}
function closeCmd(){S.cm=null;S.phase='ride';S.tsT=1;S.zoomT=0;S.cool=1.5}
function cmP(){const c=camParams(),ch=S.act;const P=w2s(c,S.rx[ch],sy(S.d+S.ld[ch])-18);return [Math.round(P[0]),Math.min(Math.round(P[1]),S.cm&&S.cm.kind==='intercept'?466:440)]}
function cmTap(x,y){const cm=S.cm;if(cm.phase!=='open')return;const [px,py]=cmP();const R=hitRects(cm,px,py);const inr=r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h;const opts=cmOpts(cm);
 if(opts.s.length>1&&inr(R.prev)){cm.spi--;return}if(opts.s.length>1&&inr(R.next)){cm.spi++;return}
 if(inr(R.left))cmPick(0);else if(inr(R.right))cmPick(1);else if(inr(R.car))cmPick('s');else if(cm.kind==='boost'){snd('back');closeCmd()}}   // tapping off a boost pop-up backs out of it
function cmPick(sel){const cm=S.cm,lead=S.act,opts=cmOpts(cm);let o;
 if(sel==='s'){const si=((cm.spi%opts.s.length)+opts.s.length)%opts.s.length;o=opts.s[si];const cs=cost(o);if(S.sp[lead]<cs){cm.warn=0.8;snd('deny');return}cm.paid=cs;cm.flowUsed=flowOf(lead);cm.spPow=movePow(cm,o);S.sp[lead]-=cs;cm.sp=o}else o=opts.n[sel];
 if(cm.sp){snd('select');snd('charge',0.04,lead==='aoi'?1:2)}else{snd('select');snd('whoosh',0.05)}
 cm.pick=sel;cm.o=o;cm.phase='clash';cm.ct=0;cm.resT=0;S.zoomT=0;S.tsT=0.35;
 {const conf=CC();let yp=cm.sp?cm.spPow:movePow(cm,o),hp=hzPow(cm);if(cm.sp)S.flow[lead]=0;if(conf.LUCK>0){yp=Math.round(yp*(1+conf.LUCK*(rng()*2-1)));hp=Math.round(hp*(1+conf.LUCK*(rng()*2-1)))}
  cm.you=yp;cm.hzp=hp;cm.ok=yp>hp;cm.tie=yp===hp;cm.showClash=true}   // pure higher-number-wins; a tie is a wobble
 S.stats.n++;if(cm.ok)S.stats.ok++;if(cm.sp)S.stats.sp=(S.stats.sp||0)+1;S.log.push(['pick',cm.kind,o.name,lead,cm.you,cm.hzp,cm.ok,+S.t.toFixed(2),Math.round(S.sp[lead]),cm.sp?cm.paid:0,cm.sp?cm.flowUsed:flowOf(lead)]);
 cm.arrive=cm.hz.key==='barrel'?0.95:0.8;
 if(cm.hz.key==='car'){const c=cm.hz.car;c.scr={t0:0,T:cm.arrive,rel0:c.d-(S.d+S.ld[lead]),sx0:c.sx||0}}
 if(cm.hz.key==='barrel'&&cm.kind==='intercept'&&!BAR.some(b=>b.hz===cm.hz&&!b.gone))spawnBarrels(cm.hz,S.d+S.ld[lead]+175);
 if(cm.sp)fxStart(cm);
 if(cm.hz.key==='barrel'){const b=BAR.find(b=>b.hz===cm.hz&&b.target&&!b.gone);if(b){b.scripted=true;b.t0=0;b.T=cm.arrive;b.rel0=b.d-(S.d+S.ld[lead]);b.lat0=b.lat}}
 // intercepting a barrel hazard before it rolls: nothing spawns, the hit/miss is shown on the rider only
}
function clashReward(cm){const c=CC(),lines=[];let r=0;   // stacked spirit pops; every value lives in CMD.conf
 if(cm.ok){const v=cm.sp?c.SP_WIN_SPECIAL:c.SP_WIN_NORMAL;r+=v;lines.push([cm.sp?'SPECIAL WIN':'NORMAL WIN',v]);
  if(cm.kind==='intercept'){r+=c.SP_INTERCEPT;lines.push(['INTERCEPT',c.SP_INTERCEPT])}
  if(cm.hz.def.special&&cm.kind!=='boost'){r+=c.SP_BEAT_NAMED;lines.push(['BEAT '+cm.hz.def.short,c.SP_BEAT_NAMED])}}
 else if(cm.tie){r+=c.SP_TIE;lines.push(['TIE',c.SP_TIE])}
 else{r+=c.SP_LOSE;lines.push(['HIT',c.SP_LOSE])}
 return {total:r,lines}}
/* obstacle win sounds: hazard key -> sound in audio.js. A new key plays 'win'+Key automatically (e.g. 'cones' -> winCones); aliases cover other likely key names */
const WIN_ALIAS={shopping:'shop',street:'shop',stalls:'shop',rider:'shove',oil:'puddle',slick:'puddle',sawhorse:'cones',cone:'cones'};
const SP_NEW=['BLADE SLALOM','FLAME PLOW','LIGHTNING SLIP','FLAME DASH','STORM SKIM','STEAM BURST','NEEDLE THREAD','FLAME VAULT','THUNDER GUARD','FLAME SHOULDER'];
const spSnd=n=>SP_NEW.includes(n)?'sp'+n.toLowerCase().split(' ').map(w=>w[0].toUpperCase()+w.slice(1)).join(''):null;   // e.g. 'FLAME DASH' -> spFlameDash (audio.js)
function winSnd(k){if(!k)return null;k=WIN_ALIAS[k]||k;return 'win'+k[0].toUpperCase()+k.slice(1)}
function cmArrive(){const cm=S.cm,o=cm.o,ok=cm.ok,lead=S.act,col=lead==='aoi'?'#8ce6ff':'#ffb0a8',c=CC();cm.arrived=true;cm.resT=0.001;
 const b=BAR.find(b=>b.scripted),m=cm.you-cm.hzp;
 if(ok){if(cm.kind==='boost')snd('boost');else{if(cm.sp)snd(spSnd(cm.sp.name)||(lead==='aoi'?'blade':'flame'));{const w=cm.hz.key==='rail'?'boost':winSnd(cm.hz.key);if(w)snd(w,cm.sp&&w!=='winCorner'?0.05:0)}   /* obstacle win sound by hazard key (Ernest's picks); replaces the barrel crunch */};snd('success',0.2)}else snd(cm.tie?'wobble':'thud');
 if(ok){if(cm.hz.key==='car')carWin(cm);else imp((c.WIN_GAP+m*c.WIN_GAP_PER_POINT+(cm.kind==='intercept'?3:0))*(cm.kind==='boost'?(c.BOOST_GAIN||1):1),1.0);if(cm.kind==='boost'){S.boost=1.5;S.boostCh=lead}
  if(o.risk&&rng()<c.LONG_BOOST_WOBBLE){cm.riskHit=true;S.wob=0.8;imp(-1.5,0.8);S.log.push(['risk-wobble',lead,+S.t.toFixed(2)])}
  if(b){if(cm.sp){if(!FXS){b.gone=true;burst(cxAt(b.d)+b.lat,b.d,col)}}
   else{b.scripted=false;b.fly=true;b.vx=(b.lat>=0?1:-1)*130}}
  if(cm.sp){if(FXS)fxImpact();else{S.flash=0.2;S.shake=0.3;burst(S.rx[lead],S.d+S.ld[lead],col)}}
  if(cm.kind!=='boost'&&!(cm.sp&&FXS))hazWin(cm,null)}
 else if(cm.kind==='boost'){imp(1.5,1.0)}                                    // boost that is slower than BAND just fizzles
 else{imp(-(c.LOSE_GAP-m*c.LOSE_GAP_PER_POINT),1.1);S.wob=1.2;S.shake=0.3;hazLose(cm);if(b){b.scripted=false;b.fly=true;b.vx=(Math.random()<0.5?-1:1)*150;burst(S.rx[lead],S.d+S.ld[lead],'#c8b8a0')}}
 {const R=clashReward(cm),before=S.sp[lead];S.sp[lead]=Math.min(c.SP_MAX,S.sp[lead]+R.total);   // overflow past SP_MAX is wasted
  if(ok&&!cm.sp){if(S.flow[lead]<c.FLOW_MAX){S.flow[lead]++;R.lines.push(['FLOW '+S.flow[lead],null])}}else if(!ok)S.flow[lead]=0;
  /* spirit-points chime removed (Ernest) */S.pops={ch:lead,t:0,lines:R.lines,total:R.total};cm.reward=R.total;S.log.push(['reward',lead,R.total,Math.round(S.sp[lead]),+S.t.toFixed(2),S.flow[lead],R.lines.map(l=>l[0]+(l[1]===null?'':' +'+l[1])).join(', ')])}
 if(cm.hz.state!=='x')cm.hz.state='done';else S.cool=CC().BOOST_COOL}
function hzDeclare(h){S.log.push(['declare',h.key,+S.t.toFixed(2)]);
 if(h.key==='rail'){const V=V0*(segAt(S.d).speed||1);S.xg={drop:S.xT+Math.max(0.4,(h.gd-(S.d+S.ld[S.act])-60)/V-1.3)}}
 if(h.key==='shove'){S.shv={h,t:0}}}
function updateCmd(dt,w){fxUpdate(dt);if(S.phase==='complete'||S.phase==='lost')return;
 const zt=S.zoomT||0;S.zk+=(zt-S.zk)*Math.min(1,dt*(zt>S.zk?9:14));if(Math.abs(zt-S.zk)<0.004)S.zk=zt;S.dim=(FXS?0.1:0.3)*S.zk;
 if(S.zk>=0.05&&S.cfs){const T=camTarget(),a=Math.min(1,dt*16);S.cfs.x+=(T.x-S.cfs.x)*a;S.cfs.y+=(T.y-S.cfs.y)*a}else S.cfs=null;
 for(const k of['ryo','aoi'])S.spShow[k]+=(S.sp[k]-S.spShow[k])*Math.min(1,dt*7);if(S.pops){S.pops.t+=dt;if(S.pops.t>0.78)S.pops=null}
 if(S.cool>0)S.cool-=dt;if(S.tag){S.tag.tt-=dt;if(S.tag.tt<=0)S.tag=null}if(S.fing){S.fing.t+=dt;if(S.fing.t>0.45)S.fing=null}
 const lead=S.act,dl=S.d+S.ld[lead];
 for(const b of BAR){if(b.gone)continue;
  if(b.scripted){b.t0+=dt;const f=ss(b.t0/(b.T||0.95));const rl=S.d+S.ld[lead];b.d=rl+b.rel0*(1-f)+4*f;b.lat=lerp(b.lat0,S.rx[lead]-cxAt(b.d),f)}
  else{b.d-=b.v*w;if(b.fly){b.lat+=b.vx*w;b.vx*=0.985}}}
 BAR=BAR.filter(b=>!b.gone&&b.d>S.d-320);
 for(const c of S.cars){if(!c.scr)continue;const s=c.scr;s.t0+=dt;const f=ss(clamp(s.t0/s.T,0,1)),rl=S.d+S.ld[lead];c.d=rl+s.rel0*(1-f)+4*f;c.sx=lerp(s.sx0,S.rx[lead]-laneX(c.d,'L'),f)}
 if(S.cm&&S.cm.hz.key==='car')S.cm.hz.decT=Math.min(1,S.cm.hz.decT+dt);
 if(S.phase==='ride'&&(!S.cm||S.cm.phase!=='open')){   // a finished pop-up's result card never blocks the next hazard's commit check
  for(const h of HZS){if(h.state==='done')continue;const rel=h.gd-dl;
   if(h.state==='far'){if(h.key==='barrel'&&rel<=2400&&window.SFX&&SFX.lazy){SFX.lazy('pulse','snd/pulse.mp3?v=mb10');SFX.lazy('ban_tell','snd/ban_tell.mp3?v=mb10')}if(h.key==='barrel'&&rel<=h.spawnRel){spawnBarrels(h,S.d+BAR_TELE.ahead,true);h.state='declared';h.decT=0}else if(h.key!=='barrel'&&rel<=(h.decl||190)){h.state='declared';h.decT=0;hzDeclare(h)}}
   else if(h.state==='declared'){h.decT+=dt;if(h.tl!==undefined){h.tl+=dt;while(h.np<TELL.np&&h.tl>=TELL.p0+h.np*TELL.pg){h.np++;sfx('barrelPulse')}}
    if(h.key==='barrel'){let m=1e9;for(const b of BAR)if(b.hz===h&&!b.gone)m=Math.min(m,b.d-dl);if(m<=BAR_TELE.commit||m===1e9){if(m!==1e9&&barInLine(h,dl))openCmd('counter',h);else{h.state='done';S.stats.dodge=(S.stats.dodge||0)+1;S.tag={t:'CLEAN DODGE',tt:1.3,pri:1};S.lastDodge=S.t;S.ccNext=Math.max(S.ccNext||0,S.t+1.3);S.log.push(['dodge','barrel',+S.t.toFixed(2)])}}}
    else if(rel<=125)openCmd('counter',h)}
   break}
  }
 const cm=S.cm;if(cm){
  if(cm.phase==='open'){cm.ra+=dt;{cm.t-=dt}   /* countdown tick removed (sound v2, Ernest) */if(cm.warn>0)cm.warn-=dt;if(cm.t<=0){if(cm.kind==='boost')closeCmd();else cmPick(1)}}
  else{const c0=cm.ct;cm.ct+=dt;/* clash count-up sound removed (Ernest) *//* number-land wind removed (Ernest): the numbers land silently */if(!cm.arrived&&cm.ct>=cm.arrive)cmArrive();if(cm.arrived)cm.resT+=dt;if(cm.ct>=(cm.resume||1.0)&&S.phase==='cmd'){S.phase='ride';S.tsT=1}if(cm.ct>2.8)S.cm=null}}
 for(const h of HZS)if(h.state==='declared'||h.state==='cmd')h.decT=Math.min(1,h.decT+dt)}
function drawBarrel(b){if(UI&&b.hz&&b.hz.tl!==undefined&&b.hz.state==='declared'&&b.hz.tl<TELL.land&&!b.scripted){if(b.hz.tl>=TELL.fly)uiFlight(b);return}const X=Math.round(cxAt(b.d)+b.lat),y=sy(b.d)-Math.round(b.h||0);if(y<-40||y>H+40)return;shadowAt(X,y+1,10,0.35);
 drawSpr('env/barrel_'+(Math.floor(b.ph+S.t*14)%4),X,y)}
function drawFinger(cam,top){const f=S.fing;if(!f||(f.mode==='ring')!==top)return;let X=f.x,Y=f.y;if(f.w){const q=w2s(cam,f.w.x,sy(f.w.d)+f.w.oy);X=q[0];Y=q[1]}X=Math.round(X);Y=Math.round(Y);
 const k=clamp(f.t/0.45,0,1),a=1-k*k;ctx.globalAlpha=a;
 if(f.mode==='dot'){const r=Math.round(11-3*clamp(f.t/0.12,0,1));pcircle(ctx,X,Y,r+2,'rgba(20,16,40,0.9)');pcircle(ctx,X,Y,r,'#fbf4e2');pcircle(ctx,X,Y,Math.max(2,r-5),'#c8dcf6')}
 const R=Math.round(f.mode==='dot'?16+16*k:9+8*k);for(let a2=0;a2<28;a2++){const an=a2/28*Math.PI*2;const cx=Math.round(X+Math.cos(an)*R),cy=Math.round(Y+Math.sin(an)*R);ctx.fillStyle='rgba(20,16,40,0.85)';ctx.fillRect(cx-2,cy-2,4,4);ctx.fillStyle='#ffffff';ctx.fillRect(cx-1,cy-1,2,2)}
 ctx.globalAlpha=1}
// ---------------- glass UI glue (chase/ui.js): world-anchored canvas bits + one uiSync() per frame ----------------
let UIW=[],UID=0;
function sfx(n){S.log.push(['sfx',n,+S.t.toFixed(2)]);try{window.chaseSfx(n)}catch(e){}}
const ACCR='#ff4d5e';
// Ban's tell: a quick soft white glow + two thin rings pulse under his scooter (local, low alpha; no arm, no screen flash)
function uiBanTell(X,y){let h=null;for(const q of HZS)if(q.key==='barrel'&&q.state==='declared'&&q.tl!==undefined&&q.tl<TELL.glow){h=q;break}if(!h)return;
 const t=h.tl,k=t/TELL.glow,env=Math.sin(Math.PI*Math.min(1,k)),gy=y-2;
 glow(ctx,X,gy,32+12*k,"#ffffff",0.5*env);glow(ctx,X,gy,17,"#ffffff",0.42*env);
 ctx.save();ctx.strokeStyle='#ffffff';ctx.lineWidth=2;
 for(const o of[0,0.16]){const q=(t-o)/0.3;if(q<=0||q>=1)continue;const r=10+30*q;ctx.globalAlpha=0.8*(1-q);ctx.beginPath();ctx.ellipse(X,gy,r,r*0.42,0,0,7);ctx.stroke()}
 ctx.restore()}
// purple speed lines in a narrow column around Ban + exhaust burst at the tail while he pulls away (S.bsp 1.6 -> 0)
function uiSprintFx(X,y){const k=clamp(1-S.bsp/1.6,0,1);ctx.save();
 for(let i=0;i<20;i++){const lx=X+Math.round((hash(i,1)-.5)*84),ly0=y-90+Math.round(hash(i,2)*100),len=34+Math.round(hash(i,3)*58),sh=Math.round(k*64*(0.5+hash(i,4)));
  ctx.globalAlpha=Math.max(0,.9-k*.5)*(0.6+hash(i,5)*.4);ctx.fillStyle=i%3?'#e0d2ff':'#a47dff';ctx.fillRect(lx,ly0+sh,i%3?2:1,len)}
 const fl=22+30*(1-k*.6),gr=ctx.createLinearGradient(0,y+6,0,y+6+fl);gr.addColorStop(0,'rgba(255,214,120,.95)');gr.addColorStop(.45,'rgba(255,106,52,.8)');gr.addColorStop(1,'rgba(255,80,40,0)');
 ctx.globalAlpha=Math.max(0,1-k*.85);ctx.fillStyle=gr;ctx.beginPath();ctx.moveTo(X-5,y+6);ctx.lineTo(X+5,y+6);ctx.lineTo(X+1,y+6+fl);ctx.lineTo(X-1,y+6+fl);ctx.closePath();ctx.fill();
 ctx.globalAlpha=Math.max(0,.65-k*.45);ctx.fillStyle='#8c82ad';for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(X+(i-2)*6*(0.5+k),y+14+k*24+Math.abs(i-2)*4,(4+k*12)*(0.6+hash(i,9)*.4),0,7);ctx.fill()}
 ctx.globalAlpha=Math.max(0,1-k*.8);for(let i=0;i<18;i++){const a=Math.PI/2+(hash(i,6)-.5)*1.7,r=8+k*(30+hash(i,7)*40);ctx.fillStyle=i%3?'#ffc15a':'#ff7a3a';ctx.fillRect(Math.round(X+Math.cos(a)*r),Math.round(y+6+Math.sin(a)*r),2,2+(i%2)*3)}
 ctx.restore()}
// landing ring: fixed ground spot until the barrels land, then it follows the cluster. returns null when there is nothing to mark
function uiRing(h){const bs=BAR.filter(b=>b.hz===h&&!b.gone);if(!bs.length)return null;const tl=h.tl===undefined?99:h.tl;let d=0,lat=0;
 if(tl<TELL.land&&!bs[0].scripted&&h.tl!==undefined){for(const b of bs){d+=b.base-150*TELL.land;lat+=b.lat0}}else{for(const b of bs){d+=b.d;lat+=b.lat}}
 d/=bs.length;lat/=bs.length;return {d,x:cxAt(d)+lat,y:sy(d)+4,tl}}
function uiDrawRing(h,R){const tl=R.tl;if(h.tl!==undefined&&tl<TELL.p0)return;const X=Math.round(R.x),Y=Math.round(R.y),rx=44,ry=21;
 let pk=0;if(h.tl!==undefined&&tl<TELL.p0+TELL.np*TELL.pg){const q=((tl-TELL.p0)%TELL.pg)/TELL.pg;pk=1-q}else if(h.tl!==undefined&&tl<TELL.land+0.25)pk=0.3*(1-clamp((tl-(TELL.p0+TELL.np*TELL.pg))/0.4,0,1));
 const lock=h.tl===undefined||tl>=TELL.land;ctx.save();
 ctx.fillStyle='rgba(255,77,94,'+(0.06+0.1*pk+(lock?0.05:0)).toFixed(3)+')';ctx.beginPath();ctx.ellipse(X,Y,rx,ry,0,0,7);ctx.fill();
 if(pk>0.02){ctx.strokeStyle='rgba(255,77,94,'+(0.45*pk).toFixed(3)+')';ctx.lineWidth=2;const e=1+0.45*(1-pk);ctx.beginPath();ctx.ellipse(X,Y,rx*e,ry*e,0,0,7);ctx.stroke()}
 ctx.strokeStyle='rgba(255,77,94,'+(0.62+0.38*pk).toFixed(3)+')';ctx.lineWidth=lock?3:2;ctx.beginPath();ctx.ellipse(X,Y,rx,ry,0,0,7);ctx.stroke();
 ctx.lineWidth=1;ctx.strokeStyle='rgba(255,130,140,.85)';ctx.beginPath();ctx.ellipse(X,Y,rx*.62,ry*.62,0,0,7);ctx.stroke();
 ctx.lineWidth=2;ctx.strokeStyle=ACCR;for(const a of[0,Math.PI/2,Math.PI,Math.PI*1.5]){const ox=Math.cos(a),oy=Math.sin(a);ctx.beginPath();ctx.moveTo(X+ox*(rx-4),Y+oy*(ry-3));ctx.lineTo(X+ox*(rx+7),Y+oy*(ry+4));ctx.stroke()}
 ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(X-6,Y);ctx.lineTo(X+6,Y);ctx.moveTo(X,Y-4);ctx.lineTo(X,Y+4);ctx.stroke();ctx.restore()}
// barrel lobbed from Ban's scooter to its landing spot (short arc), drawn with the real barrel sprite
function uiFlight(b){const h=b.hz,f=ss((h.tl-TELL.fly)/(TELL.land-TELL.fly));const dL=b.base-150*TELL.land,tx=cxAt(dL)+b.lat0,ty=sy(dL);
 const bx=(S.bx!==undefined?S.bx:cxAt(S.bd)),by=sy(S.bd)-26;const X=Math.round(bx+(tx-bx)*f),y=Math.round(by+(ty-by)*f-Math.sin(Math.PI*f)*60);
 shadowAt(bx+(tx-bx)*f,Math.round(by+(ty-by)*f)+2,Math.max(4,10*f),0.3*f);drawSpr('env/barrel_'+(Math.floor(b.ph+S.t*14)%4),X,y)}
// world tags (BARREL! / CAR AHEAD! ...) follow their anchor as crisp DOM text
function uiBubble(h,cam){let ax,ay,kind='warn',txt=h.def.declare,key='h'+h.key+h.seg;
 if(h.key==='barrel'){const R=uiRing(h);if(!R)return;if(h.tl!==undefined&&h.tl<TELL.p0)return;const q=w2s(cam,R.x,R.y-0);const Z=cam?cam.Z:1;ax=q[0];ay=q[1]-21*Z-30;txt='BARREL!';kind='bad'}
 else if(h.key==='shove'&&S.bx!==undefined){const [sx,sy2]=w2s(cam,S.bx,sy(S.bd)-30);ax=sx;ay=sy2-40;kind='ban'}
 else{const apex=h.gd;const [sx,sy2]=w2s(cam,cxAt(apex)+(h.glat||0),sy(apex)-14);ax=sx;ay=sy2-44;if(h.def.special)kind='ban'}
 if(S.cm&&S.cm.kind==='counter'){const k=S.zk;if(k>=0.5&&k<=0.8)return}
 UIW.push({k:key,text:txt,x:ax,y:Math.max(92,ay),kind})}
const UI_TAGMAP=t=>t==='BAN SPRINTS!'?['BAN PULLS AWAY','ban']:/^BAN /.test(t)?[t,'ban']:/^(CLEAN DODGE|SWERVED CLEAR)/.test(t)?[t,'good']:/^KNOCKED/.test(t)?[t,'bad']:/^(CLOSE CALL|BOOST COOLING|HAZARD AHEAD|STOPPED)/.test(t)?[t,'warn']:[t,'info'];
function uiSync(cam){if(!UI||!window.CUI)return;CUI.init();CUI.banIcon(uiBanUrl());
 CUI.hud({act:S.act,gap:Math.max(0,S.gapShown),lock:S.bLock,lost:LOST,spA:S.spShow.aoi,spR:S.spShow.ryo,max:CMD.conf.SP_MAX,fa:flowOf('aoi'),fr:flowOf('ryo'),bsp:S.bsp>0});
 const cm=S.cm;let tg=null,hint=null;
 if(cm&&cm.resT>0&&cm.resT<1.6){cm._id=cm._id||++UID;tg={k:'r'+cm._id,t:cm.ok?'SUCCESS!':(cm.kind==='boost'?'FIZZLE...':'WOBBLE...'),kind:cm.ok?'good':'bad',d:1.6}}
 else if(S.tag){if(!S.tag.k){S.tag.k=++UID;S.tag.d0=Math.max(0.6,S.tag.tt)}
  if(HINTS.some(x=>x[1]===S.tag.t)){if(!cm)hint=S.tag.t}else{const m=UI_TAGMAP(S.tag.t);tg={k:'g'+S.tag.k,t:m[0],kind:m[1],d:S.tag.d0}}}
 if(tg)CUI.tag(tg.k,tg.t,tg.kind,tg.d);else CUI.tag(null,null);
 CUI.hint(tg?null:hint);
 CUI.pops(S.pops);
 if(cm&&cm.phase==='open'){cm._id=cm._id||++UID;const [px,py]=cmP(),R0=hitRects(cm,px,py),opts=cmOpts(cm),sp=opts.s,si=((cm.spi%sp.length)+sp.length)%sp.length,sO=sp[si],lead=S.act,SPN=S.sp[lead],cs=cost(sO),bc=baseCost(sO);
  const pr=r=>({x:r.x,y:r.y,w:r.w,h:r.h});
  const fp=CC().FLOW_POW[flowOf(lead)],fl=cs<bc?'FLOW -'+(bc-cs)+(fp?' +'+fp+' PWR':''):'';
  CUI.cards({id:cm._id,kind:cm.kind,lead,H:hzPow(cm),auto:cm.kind!=='boost',n:opts.n.map(o=>({name:o.name,pw:movePow(cm,o)})),s:{name:sO.name,pw:movePow(cm,sO),cost:cs,el:sO.el,can:SPN>=cs,need:Math.ceil(cs-SPN),fl},nx:sp.length>1?{name:sp[(si+1)%sp.length].name}:null,multi:sp.length>1,
   rects:{left:pr(R0.left),right:pr(R0.right),car:pr(R0.car),prev:pr(R0.prev),next:pr(R0.next)},tf:clamp(cm.t/4,0,1),warn:cm.warn})}
 else CUI.cards(null);
 if(cm&&(cm.phase==='clash'||cm.phase==='result')&&cm.showClash&&cm.ct>0.08&&cm.ct<2.0){cm._id=cm._id||++UID;const cnt=clamp((cm.ct-0.1)/0.45,0,1);
  CUI.clash({id:cm._id,title:((cm.o&&cm.o.name)||'').toUpperCase()+(cm.sp?'!':''),yl:S.act==='aoi'?'AOI':'RYO',hl:cm.hz.def.short,you:Math.round(cm.you*cnt),hz:Math.round(cm.hzp*cnt),done:cm.ct>0.6,win:cm.ok,col:S.act==='aoi'?'#5ff2c8':'#ff4d5e'})}
 else CUI.clash(null)}
let _banUrl=null;function uiBanUrl(){if(_banUrl!==null)return _banUrl||null;const b=IMG['veh/bando_up'];if(!b){return null}try{const c=document.createElement('canvas');c.width=b.width;c.height=b.height;c.getContext('2d').drawImage(b,0,0);_banUrl=c.toDataURL('image/png')}catch(e){_banUrl=''}return _banUrl||null}
function overlayUI(cam){// screen-space world-anchored UI: glints, hazard bubbles, pop-up, finger
 UIW=[];
 for(const h of HZS){if((h.state==='far'&&!S.cm&&!FXS&&!h.def.noGlint)||(h.state==='cmd'&&S.cm&&S.cm.kind==='intercept'&&S.cm.phase==='open'))drawGlint(h,cam);
  if((h.state==='declared'||(h.state==='cmd'&&S.cm&&S.cm.kind==='counter'&&S.cm.phase==='open'))&&h.def.declare)drawBubble(h,cam)}
 {const nb=HZS.filter(h=>(h.state==='declared'||(h.state==='cmd'&&S.cm&&S.cm.kind==='counter'&&S.cm.phase==='open'))&&h.def.declare).length;let shown=nb;
  for(const c of S.cars){const h=c.ev;if(h&&((h.state==='declared'&&!S.cm)||(h.state==='cmd'&&S.cm&&S.cm.hz===h&&S.cm.kind==='counter'&&S.cm.phase==='open'))&&(shown<2||(S.cm&&S.cm.hz===h))){drawBubble(h,cam);shown++}}
  S.calloutN=shown;S.callouts=[...Array(nb).fill('barrel'),...Array(shown-nb).fill('car')]}   // at most 2 call-outs on screen: barrel first, then car, then the tag
 drawFinger(cam,false);if(S.cm&&!UI){drawVS(S.cm);drawCmdUI(cam)}
 if(S.tag&&(S.calloutN||0)<2)S.callouts.push('tag');
 if(!UI&&S.tag&&(S.calloutN||0)<2){const tw=Math.max(150,S.tag.t.length*8+20);pill(Math.round(195-tw/2),52,tw,14,CP.beige,CP.blueS);text(S.tag.t,195,56,8,CP.navy,'c',false)}
 drawFinger(cam,true);if(UI&&window.CUI)CUI.wtags(UIW)}

// ---------------- demo autopilot (same tap() a player uses) ----------------
function demo(){const st=S.demo,cm=S.cm;   // proto6 player-bot: drives the real pointer handlers (drag / tap) like a finger would
 const lay=()=>{const [px,py]=cmP();return cmLayout(px,py,1,cm)};
 const pSpecial=()=>{const L=lay();return [L.car.x+28,L.car.y+L.car.h/2]};
 const pRight=()=>{const L=lay();return [L.right.x+L.right.w-12,L.right.y+L.right.h/2]};
 const lead=S.act,dd=S.d+S.ld[lead],sg=segAt(S.d);
 if(st.i===undefined){st.i=0;st.bz={};st.B=null;st.wv=null;st.sw=1}
 // finger in motion
 if(st.B){const u=S.t-st.B.t0,k=Math.min(1,u/st.B.dur),e=k*k*(3-2*k);pmove(195+st.B.dx*e,540+st.B.dy*e,1);if(u>=st.B.dur+st.B.hold){pup(1);st.B=null}}
 const drag=(dx,dy,dur,hold)=>{if(st.B||busy()||S.phase!=='ride')return false;pdown(195,540,1);st.B={t0:S.t,dx,dy,dur,hold:hold||0};return true};
 // pop-up: choose
 if(cm&&cm.phase==='open'&&cm.ra>(cm.kind==='boost'?0.8:1.5)){const op=cmOpts(cm),can=S.sp[lead]>=cost(op.s[0]);
  if(window.P7_LOSE&&S.d>SEGS.find(x=>x.half).d1&&cm.kind!=='boost'){const b=pRight();tap(b[0],b[1]);return}   // test hook: take the free move with the wrong rider (loss paths)
  if(cm.hz.key==='car'){const L=lay();const b=window.P7_CARFAIL?pRight():[L.left.x+L.left.w/2,L.left.y+L.left.h/2];tap(b[0],b[1]);return}   // SWERVE (left ribbon) clears it; the timeout default (right ribbon) is a hit
 const needSp=cm.kind!=='boost'&&hzPow(cm)>=movePow(cm,op.n[0]);
  if(needSp||cm.hz.key==='barrel'){let bi=-1,bc=1e9;op.s.forEach((o,i)=>{const cs=cost(o);if(movePow(cm,o)>hzPow(cm)&&S.sp[lead]>=cs&&cs<bc){bc=cs;bi=i}});if(bi>=0){cm.spi=bi}}
  const can2=S.sp[lead]>=cost(op.s[((cm.spi%op.s.length)+op.s.length)%op.s.length]);
  if(cm.hz.key==='barrel'&&can2||(cm.kind==='boost'&&can&&st.sw>=1&&!st.save)||(needSp&&can2)){const b=pSpecial();tap(b[0],b[1])}else{const b=pRight();tap(b[0],b[1])}return}
 if(S.phase!=='ride'||S.cm||S.zk>0.03||FXS)return;
 {   // second half: before each hazard, hand the lead to whoever wins it (suited free move, else an affordable special that beats it)
  st.save=false;const nx=HZS.find(h=>(h.state==='far'||h.state==='declared')&&h.gd-S.d>60&&h.gd-S.d<780);
  if(nx){const def=CMD[nx.key],c=CC();if(def.hz>12)st.save=true;st.pk=st.pk||{};const want=st.pk[nx.gd]||(st.pk[nx.gd]=(()=>{const fit=['aoi','ryo'].find(ch=>(c.SUIT[ch]||[]).includes(nx.key));if(window.P7_LOSE&&S.d>SEGS.find(x=>x.half).d1)return fit==='aoi'?'ryo':'aoi';if(fit&&10+c.SUIT_BONUS>def.hz)return fit;
     let best=null,bs=-1e9;for(const ch of['aoi','ryo'])for(const o of def.counter[ch].s){const pw=o.pow+(c.FLOW_POW[flowOf(ch)]||0),cs=Math.max(0,o.pow-c.SPECIAL_COST_OFFSET-(c.FLOW_DISCOUNT[flowOf(ch)]||0));if(pw>def.hz&&S.sp[ch]>=cs&&S.sp[ch]-cs>bs){bs=S.sp[ch]-cs;best=ch}}return best||fit||S.act})());
   if(want!==S.act){tap(want==='aoi'?60:367,24);return}}}
 // P7_SHOW (showcase/video hook only): dodge the 2nd barrel stop cleanly (no pop-up), then meet one oncoming car on its line (car QTE), then steer back
 if(window.P7_SHOW&&!st.B&&!S.cm&&S.phase==='ride'){const hb=HZS[1];
  if(hb&&hb.state==='declared'&&!st.dg){const bs=BAR.filter(b=>b.hz===hb&&!b.gone);if(bs.length){const m=Math.min(...bs.map(b=>b.d-dd));if(m<=520){const rl=S.rx[lead]-cxAt(dd),lim=hwhAt(dd)-13,cx0=rl-S.ux,R=Math.max(...bs.map(b=>b.lat))+22,L=Math.min(...bs.map(b=>b.lat))-22;const tgt=(R<=Math.min(lim,cx0+72))?R:L;if(drag((tgt-rl)/STEER.gain,0,0.45,0.1)){st.dg=1;return}}}}
  if(st.dg===1&&hb&&hb.state==='done'&&!BAR.some(b=>b.hz===hb&&!b.gone&&b.d>dd-40)){if(drag(-S.ux/STEER.gain,0,0.5,0.05)){st.dg=2;return}}
  if(false&&st.dg===2&&!st.car&&!HZS.some(h=>h.state==='declared')){const c=S.cars.find(c=>!c.done&&c.d-dd>520&&c.d-dd<700);if(c){const need=laneX(c.d,'L')-S.rx.aoi;if(drag(need/STEER.gain,0,0.6,0.1)){st.car=c;return}}}
  if(st.car&&st.car.done&&!st.carBack){if(drag(-S.ux/STEER.gain,0,0.5,0.05)){st.carBack=1;return}}}
 // traffic weave: slide left next to an oncoming car (close call), then back
 if(sg.id==='town'||sg.id==='straight'){
  if(!st.wv&&!st.B){const c=S.cars.find(c=>!c.bw&&c.d-dd>110&&c.d-dd<175);if(c&&Math.abs(S.ux)<5){c.bw=1;const cX=laneX(c.d,'L'),mn=Math.min(S.rx.ryo,S.rx.aoi),tgt=cX+34-mn;if(drag(tgt/STEER.gain,0,0.45,0.1))st.wv=c}}
  else if(st.wv&&!st.B&&st.wv.d<dd-70){if(drag(-S.ux/STEER.gain,0,0.45,0.05))st.wv=null}}
 if(!st.B&&S.bLock&&!S.brk&&gap()>60&&(S.t-(S.lastOpen||-99)>7||gap()>74)&&S.cool<=0&&S.wob<=0&&!S.cm&&boostOK()){tap(150,330);return}   // keep up with Ban: tap the road ahead (BOOST), the only speed-up
 if(st.B)return;
 // glints
 for(const h of HZS){const rel=h.gd-(S.d+S.ld[S.act]);if(rel<=205&&h.state==='far'&&!h.def.noGlint&&S.cool<=0&&S.ts>0.95&&S.wob<=0){tap(cxAt(h.gd)+h.glat,sy(h.gd)-10);return}}
 // (no fixed boost-zone taps: the bot boosts only when Ban gets away, so a normal run sees few pop-ups)
}

// ---------------- loop / capture hooks ----------------
const PERF=[];window.PERF=PERF;
// warm caches so no getImageData/canvas creation happens mid-run
Object.keys(IMG).forEach(k=>{if(k.startsWith('spr/')||k.startsWith('veh/')||k.startsWith('env/'))meta(k)});
Object.keys(IMG).filter(k=>k.startsWith('spr/')).forEach(k=>{tint(k,'#7fd8ff');tint(k,'#ff8a40');tint(k,'#9cf0dc');tint(k,'#ffa860')});
['#ff3030','#ffb040','#fff0c0','#fff2c0','#ff3020','#ff8a30','#5ab0ff','#ffbf70','#9cf0dc','#ffb038','#ff7a30','#fff4c0','#ff5a28'].forEach(glowImg);
{const cols=['#140e1c','#ffd65a','#d2cde6','#8ce6ff','#ff9a6e','#c8c8dc','#6aa8c0','#c08060','#9cf07a','#ffb040','#ff5a4a','#80788f','#e8e4f4','#c49aff','#f0f0fa','#ffa070','#6a6480','#ff8a5a','#c8f0b0','#9c90c0','#bcb6d6','#ff6b5a','#ffffff'];
 const chars=' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!?.,:-+%/()\'';for(const c of cols)for(const ch of chars){textImg(ch,8,c)}
 for(const c of cols)for(const ch of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!%-.'){textImg(ch,16,c)}}
const gateG=()=>{const X=S&&S.xg;if(!X)return 1;if(X.up!==undefined)return ss((S.xT-X.up)/1.0);return 1-ss((S.xT-X.drop)/1.3)};
function verify(seed){DEMO_ON=true;SEED=seed;reset();const V={seed,frames:0,carRider:0,carBando:0,carGate:0,riderRider:0,offroad:0,bandoBehind:0,carCar:0,sprOverlap:0,minBandoLead:1e9,maxHd:0,log:[]};
 const box=(x,d,hw,h)=>({x0:x-hw,x1:x+hw,d0:d,d1:d+h});const ov=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.d0<b.d1&&a.d1>b.d0;
 let n=0;while(S.phase!=='complete'&&S.phase!=='lost'&&n<60*200){step(1/60);n++;V.frames++;
  const R=['ryo','aoi'].map(ch=>box(S.rx[ch],S.d+S.ld[ch],8,26));
  if(S.phase!=='intro'){const B=box(S.bx,S.bd,9,26);
   for(const c of S.cars){const cb=box(laneX(c.d,'L'),c.d,(c.k.includes('kei')?22:30),34);
    if(R.some(r=>ov(r,cb))){V.carRider++;if(V.log.length<6)V.log.push(['carRider',+S.t.toFixed(2)])}
    if(ov(B,cb)){V.carBando++;if(V.log.length<6)V.log.push(['carBando',+S.t.toFixed(2)])}
    if(XC&&gateG()<0.75&&c.d<XC.dX+22&&c.d>XC.dX-30&&!c.passed){V.carGate++;if(V.log.length<6)V.log.push(['carGate',+S.t.toFixed(2)])}
    for(const o of S.cars)if(o!==c&&ov(cb,box(laneX(o.d,'L'),o.d,28,34)))V.carCar++}
   {for(const ch of['ryo','aoi']){const rk=riderKey(ch),rm=meta(rk),ri=IMG[rk];if(!ri)continue;const rb={x0:S.rx[ch]-rm.cx+2,x1:S.rx[ch]-rm.cx+ri.width-2,d0:S.d+S.ld[ch],d1:S.d+S.ld[ch]+rm.foot-rm.top};
     for(const c of S.cars){const ck=c.k+'_'+(c.f===undefined?1:c.f),ci=IMG[ck],cm=meta(ck),X=Math.round(laneX(c.d,'L'));const cb={x0:X-cm.cx+3,x1:X-cm.cx+ci.width-3,d0:c.d,d1:c.d+cm.foot-cm.top};if(ov(rb,cb)){V.sprOverlap++;if(V.log.length<8)V.log.push(['sprOverlap',ch,+S.t.toFixed(2)])}}}}
   if(ov(R[0],R[1])){V.riderRider++;if(V.log.length<8)V.log.push(['rr',+S.t.toFixed(2),Math.round(S.rx.ryo),Math.round(S.rx.aoi),Math.round(S.ld.ryo),Math.round(S.ld.aoi),segAt(S.d).id])}
   for(const ch of['ryo','aoi']){const dd=S.d+S.ld[ch];if(Math.abs(S.rx[ch]-cxAt(dd))>hwhAt(dd)-5)V.offroad++;if(Math.abs(S.hd[ch])>V.maxHd){V.maxHd=Math.abs(S.hd[ch]);V.maxHdAt=[+S.t.toFixed(2),ch,segAt(S.d).id]}}
   if(S.bd<S.d+10)V.bandoBehind++;V.minBandoLead=Math.min(V.minBandoLead,S.bd-S.d)}}
 V.phase=S.phase;V.t=S.t;SEED=+(Q.get('seed')||1);DEMO_ON=DEMO;reset();return V}

function placeRiders(){for(const ch of['ryo','aoi']){const dd=S.d+S.ld[ch];const hd=hwAt(dd);S.rx[ch]=cxAt(dd)+hd*0.5*laneFrac(hd)+S.off[ch];S.rpx[ch]=S.rx[ch];S.hd[ch]=slopeAt(dd)*0}S.rpd=S.d;
 const hb=hwAt(S.bd);S.blat=hb*0.5*laneFrac(hb);S.bx=cxAt(S.bd)+S.blat;S.bpd=S.bd;S.bh=0}
function setupStill(kind,hzKey,lead,spo,nth=0){SEED=7;reset();const str=SEGS.find(s=>s.id==='straight');const hz=HZS.filter(h=>h.key===hzKey)[nth]||HZS[0];
 S.act=lead;S.ld={ryo:lead==='ryo'?24:0,aoi:lead==='aoi'?24:0};S.sp={ryo:36,aoi:40};S.flow={aoi:0,ryo:0};if(spo){const q=Object.assign({},spo);if(q.flow!==undefined){S.flow[lead]=q.flow;delete q.flow}Object.assign(S.sp,q)}S.spShow={ryo:S.sp.ryo,aoi:S.sp.aoi};S.t=6.4;
 if(kind==='boost'){S.d=str.d0+120}else S.d=hz.gd-(kind==='intercept'?196:125)-S.ld[lead];
 S.bd=S.d+(kind==='boost'?150:190);placeRiders();
 if(kind==='counter'){hz.state='declared';hz.decT=1;if(hzKey==='barrel')spawnBarrels(hz,S.d+S.ld[lead]+125);if(hzKey==='rail'){S.xg={drop:S.xT-0.6}}if(hzKey==='shove'){S.shv={h:hz,t:1};S.bd=S.d+S.ld[lead]+34;const zl=0;S.lf={ryo:zl,aoi:zl};placeRiders();S.blat=leadLat()+(lead==='aoi'?-34:34);S.bx=cxAt(S.bd)+S.blat}openCmd('counter',hz)}
 else if(kind==='intercept'){hz.glat=64;hz.state='far';hz.tapRing=true;openCmd('intercept',hz)}
 else openCmd('boost');
 S.zk=1;S.zoomT=1;S.cm.ra=1;S.cm.t=2.7;S.ts=0.08;S.dim=0.3;S.fing=null;render()}
let DEMO_ON=DEMO;
function step(dt){if(DEMO_ON)demo();update(dt)}
const FXTEST={'RAZOR WEAVE':['counter','barrel','aoi'],'RAZOR TURN':['counter','corner','aoi'],'BLADE SLICE':['counter','barrel','aoi'],'BLADE LEAP':['intercept','barrel','aoi'],'BLADE DASH':['boost','boost','aoi'],
 'FLAME LEAP':['intercept','barrel','ryo'],'FLAME BOOST':['boost','boost','ryo'],'FLAME RUSH':['boost','boost','ryo'],'FLAME DRIFT':['counter','corner','ryo'],'FLAME WALL':['counter','barrel','ryo'],
 'BLADE SLALOM':['counter','cones','aoi'],'FLAME PLOW':['counter','cones','ryo'],'LIGHTNING SLIP':['counter','rail','aoi'],'FLAME DASH':['counter','rail','ryo'],'STORM SKIM':['counter','puddle','aoi'],
 'STEAM BURST':['counter','puddle','ryo'],'NEEDLE THREAD':['counter','shop','aoi'],'FLAME VAULT':['counter','shop','ryo'],'THUNDER GUARD':['counter','shove','aoi'],'FLAME SHOULDER':['counter','shove','ryo']};
window.G={STEER,ptr(k,x,y){if(k==='d')pdown(x,y,1);else if(k==='m')pmove(x,y,1);else pup(1)},steer:()=>({ux:S.ux,uxT:S.uxT,uy:S.uy||0,uv:S.uv||0,phase:S.phase,vm:S.vm,d:S.d,gap:gap()}),fxShots(name,times){const [k,h,l]=FXTEST[name];setupStill(k,h,l,{aoi:40,ryo:40});const cm=S.cm,sp=cmOpts(cm).s;const i=sp.findIndex(o=>o.name===name);cm.spi=i;cm.ra=1;S.zk=1;cmPick('s');const out=[];let f=0;const run=[];
  for(const t of times){while(f<Math.round(t*60)){step(1/60);render();f++}out.push(document.querySelector('canvas').toDataURL('image/png'))}return out},
 cmdStill(k,h,l,sp,nth){setupStill(k,h,l,sp,nth)},dev(f){return f(S,{cmP,cmLayout,HZS,cxAt,sy,BAR,laneX,SEGS})},dbg2(){return [+S.t.toFixed(1),S.phase,!!S.cm,S.cm&&S.cm.phase,+S.zk.toFixed(2),+S.ts.toFixed(2),S.demo.step,HZS.map(h=>h.state).join('/'),Math.round(S.d)]},frame(){step(1/60);render();window.VF=(window.VF||0)+1;if(window.SNDLOG&&window.VF%6===0)SNDLOG.push([window.VF,'_eng',S.v*S.ts+(S.boost>0?60:0),(S.phase!=='complete'&&S.phase!=='lost')?1:0])},state:()=>({phase:S.phase,t:S.t,complete:S.complete,d:S.d,gap:gap()}),log:()=>S.log,
 sim(seed,nodemo){DEMO_ON=!nodemo;SEED=seed;reset();let n=0;while(S.phase!=='complete'&&S.phase!=='lost'&&n<60*240){step(1/60);n++}const r={seed,phase:S.phase,t:S.t,log:S.log,gap:S.gapFreeze};SEED=+(Q.get('seed')||1);DEMO_ON=DEMO;reset();return r},
 worldSlice(d0,d1){const c=mk(W,d1-d0);c.getContext('2d').drawImage(world,0,row(d1),W,d1-d0,0,0,W,d1-d0);return c.toDataURL()},segs(){return SEGS.map(s=>[s.id,s.d0,s.d1])}, reset(seed){if(seed!==undefined)SEED=seed;reset()},dbg(){return{t:S.t,cars:S.cars.map(c=>[Math.round(c.d),+c.x.toFixed(1),+c.v.toFixed(1)]),act:S.act,hd:S.hd,rx:S.rx}},verify,geom(){let mj=0,mh=0;for(let i=1;i<N;i++){mj=Math.max(mj,Math.abs(CX[i]-CX[i-1]));mh=Math.max(mh,Math.abs(HWa[i]-HWa[i-1]))}return{maxDx:mj,maxDhw:mh}},
 seam(){const id=world.getContext('2d').getImageData(0,0,W,N).data;const out=[];let prev=null,voids=0;for(let r=0;r<N;r++){let sr=0,sg=0,sb=0;for(let x=0;x<W;x+=3){const o=(r*W+x)*4;sr+=id[o];sg+=id[o+1];sb+=id[o+2];if(id[o+3]<255)voids++}const m=[sr,sg,sb].map(v=>v/(W/3));if(prev){const df=Math.abs(m[0]-prev[0])+Math.abs(m[1]-prev[1])+Math.abs(m[2]-prev[2]);if(df>22)out.push([N-1-r-BACK,Math.round(df)])}prev=m}return{voids,jumps:out}},debugLose(){S.bd=S.d+(LOST+5)*PXM}};
function warmText(){// pre-build every glyph/colour the pop-up, clash and spirit pops can use so nothing is built mid-play
 const CH="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789+-/!%.:'";
 const C8=['#140e1c','#ffffff','#1a2a4e','#ffc4c4','#8a93a6','#c0c8d6','#c8c8dc','#f6f2ea','#fbf4e2','#c8dcf6','#9cf0dc','#ffd65a','#14102a','#d4d9e4','#aeb6c6'];
 const C16=['#140e1c','#ffffff','#1a2a4e','#ffc4c4','#8a93a6','#d4d9e4','#aeb6c6','#f6f2ea','#f8c4c0','#f09a9a','#8cb4e6','#9cf0dc','#14102a','#ffd65a','#c8c8dc'];
 for(const c of CH){for(const col of C8)textImg(c,8,col);for(const col of C16)textImg(c,16,col)}}
function warmCmd(){warmText();for(const [k,h,l] of [['counter','barrel','aoi'],['counter','corner','aoi'],['intercept','barrel','ryo'],['boost','boost','ryo'],['counter','barrel','ryo'],['intercept','barrel','aoi'],['boost','boost','aoi'],['intercept','corner','ryo'],['intercept','corner','aoi'],['counter','corner','ryo'],
  ['counter','cones','aoi'],['counter','cones','ryo'],['counter','rail','aoi'],['counter','rail','ryo'],['counter','puddle','aoi'],['counter','puddle','ryo'],['counter','shop','aoi'],['counter','shop','ryo'],['counter','shove','aoi'],['counter','shove','ryo'],['counter','car','aoi'],['counter','car','ryo'],['intercept','cones','aoi'],['intercept','shop','ryo']]){setupStill(k,h,l);const cm=S.cm;cm.spi=1;render();
  cm.spi=0;const op=cmOpts(cm);cm.phase='clash';cm.ct=0.9;cm.o=op.n[0];cm.sp=op.s[0];cm.pick=0;cm.you=1234567890;cm.hzp=9087654321;cm.showClash=true;cm.ok=true;cm.resT=0.3;cm.arrived=true;render();cm.ok=false;cm.sp=null;cm.ct=0.3;render();
  const b=BAR.find(b=>true);S.parts.push({x:200,d:S.d+40,vx:0,vd:0,life:1,col:'#fff'});render()}
 SEED=+(Q.get('seed')||1);reset()}
if(EMB&&HOST&&HOST.warm)await HOST.warm();warmCmd();window.READY=true;if(EMB&&HOST&&HOST.test)window.__P7={get S(){return S},PXM:PXM};if(EMB&&HOST&&HOST.wait)await HOST.wait();
if(!CAPTURE&&!SIM){let last=performance.now();function loop(now){const dt=Math.min(0.05,(now-last)/1000);PERF.push([now-last,S.t]);last=now;step(dt);render();if(window.SFX)SFX.engine(S.v*S.ts+(S.boost>0?60:0),S.phase!=='complete'&&S.phase!=='lost');if(S.phase==='complete'&&S.t-S.complete>4.5&&DEMO&&Q.has('once')){window.DONE=true;return}requestAnimationFrame(loop)}requestAnimationFrame(loop)}
else render();
})();
