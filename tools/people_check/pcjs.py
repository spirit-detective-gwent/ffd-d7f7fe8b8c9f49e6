"""In-page JS for people_check (evaluated in the game's world scope through window.__ev). Read-only probes plus the
corruption-scenario override (restored after use). Size measurement = verify_4streets.py check #19's painted-alpha method."""

# ---- everything the game itself knows about its people (the discovery step; nothing here is hardcoded per person) ----
META = r"""JSON.stringify((function(){var O={};function T(f,d){try{return f()}catch(e){return d===undefined?('ERR '+e.message):d}}
var RS=window.FFF_ROSTER||null,TR=window.FFF_TERR||null;
O.roster=T(function(){return {OUT:RS.OUT,IN:RS.IN,CREW:RS.CREW,GROUND:RS.GROUND,NAME:RS.NAME}},null);
O.terrSpots=T(function(){return window.C2TERR_SPOTS||null},null);
O.terrState=T(function(){return TR.state()},null);
O.sq=T(function(){return C2SQ_IDS.map(function(k){var d=C2SQ[k];return {q:k,who:d.who,at:d.at}})});
O.hh=T(function(){return Object.keys(FFF_HH.CH).filter(function(k){return FFF_HH.CH[k].ch===2}).map(function(k){var c=FFF_HH.CH[k];return {k:k,npc:c.npc,n:c.n,id:c.id,room:(INT[c.id]||{}).c2||null,talk:c.talk||c.at||null,where:c.where,money:T(function(){return FFF_HH.purse.money(k)},null),max:T(function(){return FFF_HH.purse.max(k)},null)}})},[]);
O.rooms=Object.keys(INT).filter(function(k){var d=INT[k];return d&&d.dg==='c2'&&d.c2&&/^c2_/.test(k)}).map(function(k){var d=INT[k];var bb=T(function(){var b=c2BossBaseOf(d);return b?(b.who||b.boss||b.k||JSON.stringify(b).slice(0,60)):null},null);return {id:k,k:d.c2,n:d.n||'',w:d.w,h:d.h,at:d['in']||null,base:bb,lm:d.c2lm?1:0,dep:d.s2dep?1:0}});
O.c2base=T(function(){var o={};Object.keys(C2_BASE).forEach(function(k){var b=C2_BASE[k];o[k]=typeof b==='object'?JSON.stringify(b).slice(0,160):String(b)});return o},null);
O.turfCol=T(function(){return C2L_GCOL},null);
O.bentBeat=T(function(){return BENT_BEAT},{});O.bentVs=T(function(){return BENT_VS},{});O.bentRev=T(function(){return BENT_REVEAL},{});
O.ptHi=T(function(){return PT_HI},{});O.ptPoss=T(function(){return PT_POSS},{});
O.foeBoss=T(function(){return C2_FOE_BOSS},[]);O.lt=T(function(){return XP3.LT},{});
var C=CARD_DATA.chars,cards=CARD_DATA.cards||[];O.chars={};Object.keys(C).forEach(function(k){var c=C[k];O.chars[k]={name:c.name,title:c.title||'',school:c.school||'',fig:c.fig||'',figPath:(ASSETS.img||{})[c.fig]||'',sig:c.sig||'',color:c.color||'',story:c.story||0,ncard:cards.filter(function(q){return q.ch===k}).length,deck:c.deck?Object.keys(c.deck):[]}});
O.c2crew=T(function(){return C2CREW},[]);O.c2foes=T(function(){return C2FOES},[]);
O.turf=T(function(){var o={};Object.keys(FFF_TURFMAP.streets).forEach(function(k){var s=FFF_TURFMAP.streets[k];o[k]={name:s.name,r:s.r,blk:s.blk,nt:s.nt}});return o},{});
O.town=T(function(){var D=INT.c2_town;return {w:D.w,h:D.h}},null);
O.bld=T(function(){return (C2W.bld||[]).map(function(b){return {id:b.id,r:b.r,n:b.n,door:b.door}})},[]);
O.exemptRe=T(function(){return String(RS.exempt)},null);
O.terrL=T(function(){return Object.keys(TR.L)},[]);
O.sotaImg=T(function(){return String(IMG.s_boy_map).slice(0,120)},null);
return O})())"""

# portrait / art lookups for a list of ids (who strings found on sprites, or char ids)
ART = r"""(function(ids){var o={};function T(f,d){try{return f()}catch(e){return d}}ids.forEach(function(w){var pid=T(function(){return ptPaintId(w)},null);
o[w]={pid:pid,nm:T(function(){return NM[w]||''},''),neutral:T(function(){return ptPaintUrl(w,'neutral')},''),angry:T(function(){return ptPaintUrl(w,'angry')},''),poss:(pid&&PT_POSS[pid])||'',
exempt:T(function(){return FFF_ROSTER.exempt(w)},null),cel:T(function(){var c=P2_CELFOE(w);return c?{id:c.id,src:c.src}:null},null),map:T(function(){return String(IMG[w+'_map']||'').slice(0,160)},''),
vsfig:T(function(){var c=CARD_DATA.chars[w];return c?((ASSETS.img||{})[c.fig]||''):''},''),
zhi:T(function(){var Z=root.ZHI||{},c=CARD_DATA.chars[w],ks=[w+'_fig'];if(c&&c.fig)ks.push(c.fig);for(var i=0;i<ks.length;i++)if(Z[ks[i]])return {key:ks[i],hi:Z[ks[i]],hurt:Z[ks[i]+'_hurt']||'',s1:Z[ks[i]+'_s1']||''};return null},null),
eye:T(function(){var b=BENT_BEAT[w];return b&&SPL[b]&&SPL[b].eye?'world/cu/'+SPL[b].eye+'.webp':''},'')}});return JSON.stringify(o)})"""

# one room census: every sprite in #world with its painted height (check #19 method), state and screen box
CENSUS = r"""(async function(){
var S=W.S||1;function ld(u){return new Promise(function(r){var i=new Image(),t=setTimeout(function(){r(null)},4000);i.onload=function(){clearTimeout(t);r(i)};i.onerror=function(){clearTimeout(t);r(null)};i.src=u})}
function rows(cv,x0,y0,w,h){var g=cv.getContext('2d'),d=g.getImageData(Math.max(0,x0),Math.max(0,y0),Math.max(1,Math.min(w,cv.width-Math.max(0,x0))),Math.max(1,Math.min(h,cv.height-Math.max(0,y0)))),W_=d.width,H=d.height,top=-1,bot=-1;
 for(var y=0;y<H;y++){var n=0;for(var x=0;x<W_;x++)if(d.data[(y*W_+x)*4+3]>40)n++;if(n>=2){if(top<0)top=y;bot=y}}return top<0?null:[top,bot]}
var CACHE=window.__pcPaint=window.__pcPaint||{};
async function paint(url,bs,bp,ew,eh){var ck=url+'|'+bs+'|'+bp+'|'+ew+'|'+eh;if(CACHE[ck]!==undefined)return CACHE[ck];var im=await ld(url);if(!im)return null;var nw=im.naturalWidth,nh=im.naturalHeight,bw,bh,t=String(bs).split(' ');
 function dim(v,ref){return /px$/.test(v)?parseFloat(v):/%$/.test(v)?parseFloat(v)/100*ref:null}
 var a=t[0]==='auto'?null:dim(t[0],ew),b=(t[1]||'auto')==='auto'?null:dim(t[1],eh);
 if(a==null&&b==null){bw=nw;bh=nh}else if(a==null){bh=b;bw=nw*b/nh}else if(b==null){bw=a;bh=nh*a/nw}else{bw=a;bh=b}
 var p=String(bp).split(' '),ox=/px$/.test(p[0])?parseFloat(p[0]):parseFloat(p[0])/100*(ew-bw),oy=/px$/.test(p[1])?parseFloat(p[1]):parseFloat(p[1])/100*(eh-bh);
 var f=2,cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(bw*f));cv.height=Math.max(1,Math.round(bh*f));var g=cv.getContext('2d');g.drawImage(im,0,0,cv.width,cv.height);
 var r=rows(cv,Math.round(-ox*f),Math.round(-oy*f),Math.round(ew*f),Math.round(eh*f));var v=r?{vis:(r[1]-r[0]+1)/f,top:r[0]/f+oy}:null;CACHE[ck]=v;return v}
function urlOf(c){var m=/url\(["']?([^"')]+)/.exec(c.backgroundImage||'');return m?m[1]:null}
var out={room:c2Room(),S:S,sph:SPH,ryoBox:(W.ryo&&W.ryo.el&&W.ryo.el.offsetHeight)||null,sota:null,els:[],ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y)]};
var su=(typeof IMG!=='undefined'&&IMG.s_boy_map)||null;if(su){var sp=await paint(new URL(su,location.href).href,'auto 100%','50% 100%',SPW,SPH);out.sota=sp&&sp.vis}
var dg={};(W.dgF||[]).forEach(function(f){if(f&&f.s)dg[f.key]=f});
var els=[].slice.call(document.querySelectorAll('#world .wsp'));
for(var i=0;i<els.length;i++){var e=els[i],cl=e.classList,who=e.dataset.who||e.dataset.npc||e.dataset.hh||'';
 if(cl.contains('walker')&&(who==='ryo'||who==='aoi'||!who)){who=who||'walker'}
 if(cl.contains('mbmodel')||cl.contains('mini')||cl.contains('spirit')||cl.contains('c2lie')||cl.contains('lie')||cl.contains('sotadead'))continue;
 var b=e.getBoundingClientRect(),c=getComputedStyle(e),op=1,a=e;while(a&&a!==document.body){op*=+getComputedStyle(a).opacity;a=a.parentElement}
 var hidden=(!b.width||!b.height||c.display==='none'||c.visibility==='hidden'||op<=0.05)?1:0;
 var u=urlOf(c),eh=e.offsetHeight,ew=e.offsetWidth,m=null;if(u&&eh&&ew&&!hidden)m=await paint(u,c.backgroundSize,c.backgroundPosition,ew,eh);
 var s=e._s||null,f=null;Object.keys(dg).forEach(function(k){if(dg[k].s===s)f=dg[k]});
 var foe=cl.contains('foe')||cl.contains('c2foe')||cl.contains('dgfoe')||!!f;
 out.els.push({who:who,nm:(typeof NM!=='undefined'&&NM[who])||'',cls:String(cl).replace(/\bwsp\b/,'').trim().slice(0,60),x:s?Math.round(s.x):null,y:s?Math.round(s.y):null,
  b:[Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)],box:Math.round(eh*10)/10,vis:m?Math.round(m.vis*10)/10:null,ptop:m?m.top:null,hidden:hidden,
  seat:(/inset\(/.test(e.style.clipPath||'')||e.dataset.behind==='1')?1:0,foe:foe?1:0,glow:(cl.contains('c2tw')||cl.contains('ntw'))?1:0,terr:e.dataset.terr||'',
  img:u?u.replace(/^.*\/(world|assets|roster)\//,'$1/').slice(0,70):'',dg:f?{key:f.key,id:f.id,crew:f.crew||f.grp||'',tx:f.tx0!=null?Math.round(f.tx0):null,ty:f.ty0!=null?Math.round(f.ty0):null}:null})}
return JSON.stringify(out)})()"""

# door / lantern / exit-return points (verify_4streets.py check #16's point set) for the outdoor placement rules
POINTS = r"""JSON.stringify((function(){var P=[];function pt(n,x,y,r){if(typeof x==='number'&&typeof y==='number')P.push([n,Math.round(x),Math.round(y),r])}
(INT.c2_town.spots||[]).forEach(function(sp){if(!sp.at)return;if(/^(s2_e_|lm_|c2_e_|e_|door|gym|clinic|gekko|udon|laundry|ln_e)/.test(sp.id)||/_e_|door/.test(sp.id)||/^(ms_gate_|gs_gate_|js_gate_|ws_gate|jr_)/.test(sp.id))pt('door:'+sp.id,sp.at[0],sp.at[1],44)});
document.querySelectorAll('.fftm').forEach(function(e){var x=parseFloat(e.style.left),y=parseFloat(e.style.top);if(!isNaN(x))pt('lantern',x,y+15,40)});
['FFF_MS','FFF_WS','FFF_GS','FFF_JS','FFF_NS'].forEach(function(n){try{var m=window[n];if(m&&m.streets)Object.keys(m.streets).forEach(function(k){var g=m.streets[k].STREET&&m.streets[k].STREET.gate;if(g){if(g.out)pt('exit_return:'+n+':'+k,g.out[0],g.out[1],56);if(g.at)pt('gate:'+n+':'+k,g.at[0],g.at[1],40)}})}catch(e){}});
(C2W.bld||[]).forEach(function(b){if(b.door)pt('bld_door:'+b.id,b.door[0],b.door[1],44)});
return P})())"""

# talk bubble vs painted head for one person (who), Ryo already parked next to them
BUBBLE = r"""(async function(who){var e=[].slice.call(document.querySelectorAll('#world .wsp')).filter(function(x){return (x.dataset.npc||x.dataset.who||x.dataset.hh)===who&&x.getBoundingClientRect().width})[0];if(!e)return JSON.stringify({err:'no sprite'});
var w=document.getElementById('wtags');if(w)w.classList.remove('off');
var c=getComputedStyle(e),b=e.getBoundingClientRect(),m=/url\(["']?([^"')]+)/.exec(c.backgroundImage||'');var head=b.top;
if(m){var im=await new Promise(function(r){var i=new Image(),t=setTimeout(function(){r(null)},4000);i.onload=function(){clearTimeout(t);r(i)};i.onerror=function(){clearTimeout(t);r(null)};i.src=m[1]});
 if(im){var eh=e.offsetHeight,ew=e.offsetWidth,cv=document.createElement('canvas');cv.width=ew;cv.height=eh;var g=cv.getContext('2d');var bs=c.backgroundSize.split(' '),bp=c.backgroundPosition.split(' ');function px(v){return parseFloat(v)||0}
  var bh=/%/.test(bs[1]||'')?eh*px(bs[1])/100:(/px/.test(bs[1]||'')?px(bs[1]):eh),bw=/px/.test(bs[0])?px(bs[0]):im.naturalWidth*bh/im.naturalHeight;var bx=/%/.test(bp[0])?(ew-bw)*px(bp[0])/100:px(bp[0]),by=/%/.test(bp[1]||'')?(eh-bh)*px(bp[1])/100:px(bp[1]||0);
  try{g.drawImage(im,bx,by,bw,bh);var d=g.getImageData(0,0,ew,eh).data;outer:for(var y=0;y<eh;y++)for(var x=Math.floor(ew*.2);x<Math.ceil(ew*.8);x++)if(d[(y*ew+x)*4+3]>60){head=b.top+y/eh*b.height;break outer}}catch(x){}}}
var cx=(b.left+b.right)/2,best=null,bd=1e9;(W.tagL||[]).forEach(function(t){if(!t||!t.el)return;var lab=String(t.lab||'');var isTalk=/talk/i.test(lab)||/\btalk\b/.test(t.el.className)||/:hh:/.test(String(t.key));if(!isTalk)return;var s=t.el.querySelector('span')||t.el,r=s.getBoundingClientRect();if(!r.width)return;var dx=Math.abs((r.left+r.right)/2-cx),dy=head-r.bottom;if(dx>70||dy<-60||dy>140)return;var d=dx+Math.abs(dy);if(d<bd){bd=d;best=[t,r]}});
if(!best)return JSON.stringify({err:'no talk bubble',head:Math.round(head)});var r=best[1];return JSON.stringify({key:best[0].key,cls:best[0].el.className,head:Math.round(head),bub:[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)],gap:Math.round(head-r.bottom),dx:Math.round((r.left+r.right)/2-cx)})})"""

# corruption scenario: every slot's controller forced to X (null = freed); restore with UNFORCE
FORCE = r"""(function(X){if(!window.__pcTO){window.__pcTO=c2TerrOwner}c2TerrOwner=function(){return X};try{root.c2TerrOwner=c2TerrOwner}catch(e){}
try{FFF_ROSTER.redress(null,true)}catch(e){}try{['nails','masa','goda','jin'].forEach(function(sl){var s=FFF_TERR.spriteOf(sl);if(s)s.terrSet=0});FFF_TERR.sync()}catch(e){}return 1})"""
UNFORCE = r"""(function(){if(window.__pcTO){c2TerrOwner=window.__pcTO;try{root.c2TerrOwner=c2TerrOwner}catch(e){}window.__pcTO=null}try{FFF_ROSTER.redress(null,true)}catch(e){}try{['nails','masa','goda','jin'].forEach(function(sl){var s=FFF_TERR.spriteOf(sl);if(s)s.terrSet=0});FFF_TERR.sync()}catch(e){}return 1})()"""
# what each controllable person shows right now: owner of their street, the look on the sprite, the line + portrait mood they would get
CORR = r"""JSON.stringify((function(){var RS=FFF_ROSTER,TR=FFF_TERR,o=[];function T(f,d){try{return f()}catch(e){return d}}
Object.keys(RS.OUT).forEach(function(st){RS.OUT[st].forEach(function(p){var s=p.terr?TR.spriteOf(p.terr):(p.own?null:RS.sp[p.who]);var own=RS.owner(st);
 var ln=p.terr?T(function(){var c=TR.lines(p.terr,own);return c[c.length-1]},null):T(function(){var c=RS.lines(p.who,own);return c[c.length-1]},null);
 o.push({who:p.who,st:st,slot:p.terr||'',own:p.own?1:0,owner:own,slotOwner:p.terr?own:null,alive:!!(s&&s.el&&s.el.parentNode),glow:s&&s.el?(s.el.classList.contains('c2tw')?1:0):null,terr:s&&s.el?(s.el.dataset.terr||''):null,held:s&&s.el?[].map.call(s.el.querySelectorAll('.c2tbk,.c2tyen'),function(k){return k.classList.contains('c2tbk')?'c2tbk':'c2tyen'}).filter(function(c,i,a){return a.indexOf(c)===i}):[],
  line:ln?String(ln[1]).slice(0,200):'',mood:ln&&ln[2]?ln[2].mood||'':'',exempt:RS.exempt(p.who)})})});return o})())"""
INROOM = r"""JSON.stringify((function(){var RS=FFF_ROSTER,I=window.FFF_NT&&FFF_NT.IN,k=c2Room(),o={k:k,ownerIn:null,ppl:[]};try{o.ownerIn=RS.ownerIn(k)}catch(e){}
if(I&&I.k===k){[I.keeper].concat(I.cust||[]).forEach(function(s,i){if(s&&s.el)o.ppl.push({who:s.el.dataset.npc||s.el.dataset.who||'',keeper:i===0?1:0,glow:s.el.classList.contains('c2tw')?1:0,terr:s.el.dataset.terr||'',exempt:RS.exempt(s.el.dataset.npc||s.el.dataset.who||'')})})}return o})())"""
HOOK_FIGHT = r"""(function(){if(window.__pcF)return 1;window.__pcF=[];try{var f0=fight;fight=function(a,b,c){try{window.__pcF.push({grp:(a||[]).map(function(x){return x&&(x.id||x.ch||x)}),boss:b?1:0,k:(c&&(c.dgk||c.s2k||c.tkk||c.ckk||c.key))||''})}catch(x){}return f0.apply(this,arguments)}}catch(e){return 'nohook'}return 1})()"""
