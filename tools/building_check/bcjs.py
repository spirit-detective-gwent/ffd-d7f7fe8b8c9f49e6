"""In-page JS snippets for building_check (evaluated in the world scope via window.__ev)."""
# hooks: fades, door sounds, music, fights, events. Idempotent.
HOOKS = r"""(function(){if(window.__bch)return 1;window.__bch=1;window.__B={fade:0,fadeEv:0,snd:[],mus:[],ft:[],ev:[],shop:[],lines:[]};var B=window.__B;
try{var f0=intFade;intFade=function(){B.fade++;return f0.apply(this,arguments)}}catch(e){}
try{var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{k=String(k);if(/fade/.test(k))B.fadeEv++;if(/^world:(music|int|c2:enter|tag|mdep|gb|hpc|nq|dg)/.test(k)){B.ev.push(k);if(B.ev.length>300)B.ev.shift()}}catch(x){}return e0.apply(this,arguments)}}catch(e){}
try{var p0=AUDIO.play;AUDIO.play=function(n){try{B.snd.push([Date.now(),String(n)]);if(B.snd.length>400)B.snd.shift()}catch(x){}return p0.apply(this,arguments)}}catch(e){}
try{var m0=AU.music;AU.music=function(n){try{B.mus.push(String(n))}catch(x){}return m0.apply(this,arguments)}}catch(e){}
try{var fi0=fight;fight=function(a,b,c){try{B.ft.push({at:Date.now(),k:(c&&(c.dgk||c.s2k||c.tkk||c.ckk))||'',grp:(a||[]).map(function(x){return x&&(x.id||x)}),boss:b?1:0})}catch(x){}return fi0.apply(this,arguments)}}catch(e){}
try{var sc0=scene;scene=function(id,pre,done,i){try{var Lx=(typeof pathLines==='function'?pathLines(pre):pre)||[];Lx.forEach(function(l){if(l&&l[1])B.lines.push(((l[0]||'')+': '+String(l[1]).replace(/<[^>]+>|\{[^}]*\}/g,'')).slice(0,120))});if(B.lines.length>200)B.lines.splice(0,100)}catch(x){}return sc0.apply(this,arguments)}}catch(e){}
try{var cm0=comment;comment=function(t){try{B.lines.push('comment: '+String(t&&t.join?t.join(' '):t).replace(/<[^>]+>/g,'').slice(0,120))}catch(x){}return cm0.apply(this,arguments)}}catch(e){}
try{var s0=c2Shop;c2Shop=function(id){B.shop.push(String(id));return s0.apply(this,arguments)}}catch(e){}
try{var mo=new MutationObserver(function(){var f=document.getElementById('wifade');if(f&&f.classList.contains('on'))B.fadeOn=(B.fadeOn|0)+1});mo.observe(document.getElementById('world'),{subtree:true,attributes:true,attributeFilter:['class']})}catch(e){}
return 1})()"""
ROOM = r"""JSON.stringify((function(){var k=c2Room(),id=C2R[k],D=INT[id]||{};return {k:k,id:id,n:D.n||'',w:D.w,h:D.h,safe:!!D.safe,mus:D.mus||'',in:D['in']||null,back:D.back||null,
open:D.open||null,block:D.block||[],spots:(D.spots||[]).map(function(s){return {id:s.id,lab:s.lab||'',at:s.at||null,r:s.r||null,tr:(typeof TRANS!=='undefined'&&TRANS[s.id])?1:0}}),
tags:(W.tagL||[]).map(function(t){return {key:t.key,lab:t.lab==null?'':String(t.lab),obj:t.obj?1:0,ax:t.ax!=null?Math.round(t.ax):(t.x!=null?Math.round(t.x):null),ay:t.ay!=null?Math.round(t.ay):(t.y!=null?Math.round(t.y):null)}}),
track:(function(){try{return wTrack()}catch(e){return null}})()}})())"""
POS = r"""JSON.stringify({k:c2Room(),ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y)],aoi:W.aoi&&W.aoi.x!=null?[Math.round(W.aoi.x),Math.round(W.aoi.y)]:null})"""
# landing clearance at the current room for Ryo + Aoi
LAND = r"""(function(){var k=c2Room(),D=INT[C2R[k]]||{};function inR(r,x,y,m){return x>r[0]-m&&x<r[2]+m&&y>r[1]-m&&y<r[3]+m}var bad=[],DR=window.__doorIds||[];
var P=[['ryo',W.ryo]];if(W.aoi&&W.aoi.x!=null)P.push(['aoi',W.aoi]);
P.forEach(function(q){var p=q[1];(D.block||[]).forEach(function(b){if(inR(b,p.x,p.y,0))bad.push(q[0]+':in_prop_block')});(D.spots||[]).forEach(function(s){if(s.r&&DR.indexOf(s.id)>=0&&inR(s.r,p.x,p.y,30))bad.push(q[0]+':on_doorway:'+s.id)});try{if(!okAt(p.x,p.y))bad.push(q[0]+':not_walkable')}catch(e){}});
var d=W.aoi&&W.aoi.x!=null?Math.hypot(W.ryo.x-W.aoi.x,W.ryo.y-W.aoi.y):-1;if(d<0)bad.push('aoi_missing');else{if(d<14)bad.push('aoi_on_top_of_ryo:'+Math.round(d));if(d>130)bad.push('aoi_not_beside_ryo:'+Math.round(d))}
return JSON.stringify({k:k,ryo:[Math.round(W.ryo.x),Math.round(W.ryo.y)],aoi:W.aoi?[Math.round(W.aoi.x),Math.round(W.aoi.y)]:null,dist:Math.round(d),bad:bad})})()"""
# activate a spot / tag the way the player does: stand at its interaction point, then the game's own tap path
ACT = r"""(function(id){var k=c2Room(),D=INT[C2R[k]]||{};var s=(D.spots||[]).filter(function(q){return q.id===id})[0];var t=(W.tagL||[]).filter(function(q){return q.key===id||q.key.split(':').pop()===id})[0];
var at=s&&s.at?s.at:(t&&t.ax!=null?[t.ax,t.ay]:null);if(at){W.path=[];W.ryo.x=at[0];W.ryo.y=at[1];place(W.ryo,0);if(W.aoi){W.aoi.x=at[0];W.aoi.y=at[1]+26;place(W.aoi,0)}try{camera(true)}catch(e){}}
window.__tapOK=1;try{if(typeof tagsBuild==='function')tagsBuild()}catch(e){}t=(W.tagL||[]).filter(function(q){return q.key===id||q.key.split(':').pop()===id})[0];
var how='none';try{if(t&&typeof tagTap==='function'){tagTap(t);how='tagTap'}else if(s&&typeof c2Act==='function'){c2Act(id);how='c2Act'}}catch(e){how='err:'+e.message}return how})"""
# collision / reachability sampling of the current room
COLL = r"""(function(step){var k=c2Room(),D=INT[C2R[k]]||{},w=D.w||1600,h=D.h||1125,B=D.block||[],O=D.open||null;function inR(r,x,y,m){return x>r[0]-m&&x<r[2]+m&&y>r[1]-m&&y<r[3]+m}
var g=[],nx=Math.ceil(w/step),ny=Math.ceil(h/step),thru=[],off=[],inv=[];for(var j=0;j<ny;j++){var row=[];for(var i=0;i<nx;i++){var x=i*step+step/2,y=j*step+step/2,ok=false;try{ok=!!okAt(x,y)}catch(e){}row.push(ok?1:0);
 var inB=B.some(function(b){return inR(b,x,y,-10)});if(ok&&inB)thru.push([x,y]);var inO=!O||O.some(function(r){return inR(r,x,y,16)});if(ok&&O&&!inO)off.push([x,y]);
 if(!ok&&O&&O.some(function(r){return inR(r,x,y,-40)})&&!B.some(function(b){return inR(b,x,y,34)}))inv.push([x,y])}g.push(row)}
return JSON.stringify({step:step,nx:nx,ny:ny,grid:g.map(function(r){return r.join('')}),thru:thru,off:off,inv:inv,n_open:O?O.length:0})})"""
FOES = r"""JSON.stringify((function(){var L=[],seen=[];function add(s,id,key,src,lv){if(!s||!s.el||!s.el.isConnected||seen.indexOf(s)>=0)return;var c=getComputedStyle(s.el);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05)return;seen.push(s);L.push({id:id||'',look:s.gv||s.ykv||'',key:key||'',src:src,x:Math.round(s.x),y:Math.round(s.y),lv:lv==null?null:lv})}
(W.dgF||[]).forEach(function(q){if(q.down||q.ko||q.gone)return;add(q.s,q.id,q.key,'dgF',q.lv!=null?q.lv:(q.s&&q.s.lv))});
try{if(window.FFF_MDEP&&FFF_MDEP.crew)FFF_MDEP.crew().forEach(function(s){if(s.mdFight)add(s,'c2_boso',s.mdKey||'','mdep_crew',s.lv)})}catch(e){}
try{(FFF_HPC.posts||[]).forEach(function(f){add(f.s,f.id,f.key,'hpc_post',f.lv)})}catch(e){}
[].slice.call(document.querySelectorAll('#world .wsp.foe,#world .wsp.c2foe')).forEach(function(e){var s=e._s;if(!s||e.classList.contains('cut'))return;var id=e.dataset.who||s.gv||'';if(!id)return;add(s,id,s.key||'','dom',s.lv)});
return L})())"""
NPCS = r"""JSON.stringify((function(){var o=[];[].slice.call(document.querySelectorAll('#world .wsp')).forEach(function(e){var cl=e.classList;if(cl.contains('ryo')||cl.contains('aoi')||cl.contains('foe')||cl.contains('c2foe')||cl.contains('cut')||cl.contains('mbmodel')||cl.contains('walker'))return;var who=e.dataset.who||e.dataset.npc||'';if(!who||who==='ryo'||who==='aoi'||who==='gouki')return;var c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05)return;var s=e._s;
o.push({who:who,x:s?Math.round(s.x):null,y:s?Math.round(s.y):null,turned:(cl.contains('ntw')||e.dataset.nt==='1'||/hue-rotate|purple/.test(c.filter||''))?1:0,seat:(/inset\(/.test(e.style.clipPath||'')||e.dataset.behind==='1')?1:0})});return o})())"""
# sparkle / label audit for the current room (FFF_GLINT entries + Look-type tags)
SPARK = r"""JSON.stringify((function(DR){var k=c2Room(),id=C2R[k],D=INT[id]||{};var gl=[];try{GL.syncT=-9999}catch(e){}try{for(var i=0;i<GL.n;i++)gl.push({key:GL.key[i],x:Math.round(GL.x[i]),y:Math.round(GL.y[i])})}catch(e){}
var items=[];(W.tagL||[]).forEach(function(t){var sid=String(t.key).split(':').pop();if(DR.indexOf(sid)>=0||DR.indexOf(t.key)>=0)return;var lab=String(t.lab==null?'':t.lab);if(/^(Talk)$/i.test(lab)&&!t.obj)return;if(!t.obj&&!/look|read|check|search|examine|play|crane|medal|scores|prize/i.test(lab))return;
 var s=(D.spots||[]).filter(function(q){return q.id===sid})[0];var c=s&&s.r?[(s.r[0]+s.r[2])/2,(s.r[1]+s.r[3])/2]:[t.ax,t.ay];var near=gl.filter(function(g){return g.key.indexOf(sid)>=0||Math.hypot(g.x-c[0],g.y-c[1])<110}).length;
 var st={},e=t.el;if(e){var cs=getComputedStyle(e);var bc=cs.borderTopColor||'',bw=parseFloat(cs.borderTopWidth)||0;var span=e.querySelector('span');var spv=span&&span.getClientRects().length&&getComputedStyle(span).visibility!=='hidden'&&+getComputedStyle(span).opacity>0&&(span.textContent||'').trim();
 st={op:+cs.opacity,border:bw>0&&!/rgba\(0, 0, 0, 0\)|transparent/.test(bc),shadow:cs.boxShadow&&cs.boxShadow!=='none',label:spv?String(spv).slice(0,24):''}}
 items.push({key:t.key,sid:sid,lab:lab,x:Math.round(c[0]),y:Math.round(c[1]),glint:near,style:st})});
return {room:k,gl:gl,items:items}})(window.__doorIds||[]))"""
# what's on screen right after an activation: a line and/or a visible reaction
AFTER = r"""JSON.stringify((function(){var d=document.getElementById('wdlg');var line=(W.dlg&&d&&d.innerText||'').replace(/\s+/g,' ').slice(0,140);var cm=document.querySelector('#wcomment.on,#wcmt.on,.wcomment.on,#wtoast.on,.toast.on');
return {dlg:!!W.dlg,line:line,comment:cm?(cm.innerText||'').slice(0,120):'',anims:(document.getAnimations?document.getAnimations().length:0),nodes:document.querySelectorAll('#world *').length,shop:!!(document.getElementById('wshop')&&document.getElementById('wshop').innerHTML&&getComputedStyle(document.getElementById('wshop')).display!=='none'),eatg:!!document.getElementById('eatg')}})())"""
MAP = r"""JSON.stringify((function(){var o=document.getElementById('wpause');if(!o)return {err:'no #wpause'};var sv=o.querySelector('svg[aria-label]');var lab=sv?sv.getAttribute('aria-label'):'';
var rects=sv?sv.querySelectorAll('rect').length:0;var q=function(s){return sv?sv.querySelectorAll(s).length:0};var note=(o.querySelector('.pnote')||{}).innerText||'';
return {label:lab,plan:/floor plan/i.test(lab),rects:rects,cur:q('.cur'),you:q('.you,.mk.you'),safe:q('.safe'),boss:q('.boss'),doors:q('circle.dr'),note:note.slice(0,200),townMap:!!o.querySelector('.pmap img')||/Kitsune-Ch/.test(lab)}})())"""
FPS = r"""(function(ms){return new Promise(function(res){var n=0,t0=performance.now(),worst=0,last=t0;function f(t){n++;var dt=t-last;if(dt>worst)worst=dt;last=t;if(t-t0<ms)requestAnimationFrame(f);else res(JSON.stringify({fps:Math.round(n*10000/(t-t0))/10,worst:Math.round(worst)}))}requestAnimationFrame(f)})})"""
BATTLE = r"""JSON.stringify((function(){var S=FFF_UI.ST||{};var C={};try{C=(ENGINE.chars()||{})[S.foe]||{}}catch(e){}return {inGame:!!S.inGame,foe:S.foe||'',name:C.name||'',board:String((typeof IMG!=='undefined'&&IMG[S.foe+'_fig'])||'').replace(/.*\//,'').replace(/\?.*/,'').slice(0,60)}})())"""

# NPC painted size vs Sota + talk-bubble position (painted head top), after suite checks #10 / #19
SIZE = r"""(async function(){function ld(u){return new Promise(function(r){var i=new Image(),t=setTimeout(function(){r(null)},4000);i.onload=function(){clearTimeout(t);r(i)};i.onerror=function(){clearTimeout(t);r(null)};i.src=u})}
function rows(cv,x0,y0,w,h){var g=cv.getContext('2d');x0=Math.max(0,x0);y0=Math.max(0,y0);w=Math.max(1,Math.min(w,cv.width-x0));h=Math.max(1,Math.min(h,cv.height-y0));var d=g.getImageData(x0,y0,w,h),W_=d.width,H=d.height,top=-1,bot=-1;for(var y=0;y<H;y++){var n=0;for(var x=0;x<W_;x++)if(d.data[(y*W_+x)*4+3]>40)n++;if(n>=2){if(top<0)top=y;bot=y}}return top<0?null:[top,bot]}
async function paint(url,bs,bp,ew,eh){var im=await ld(url);if(!im)return null;var nw=im.naturalWidth,nh=im.naturalHeight,bw,bh,t=String(bs).split(' ');function dim(v,ref){return /px$/.test(v)?parseFloat(v):/%$/.test(v)?parseFloat(v)/100*ref:null}
var a=t[0]==='auto'?null:dim(t[0],ew),b=(t[1]||'auto')==='auto'?null:dim(t[1],eh);if(a==null&&b==null){bw=nw;bh=nh}else if(a==null){bh=b;bw=nw*b/nh}else if(b==null){bw=a;bh=nh*a/nw}else{bw=a;bh=b}
var p=String(bp).split(' '),ox=/px$/.test(p[0])?parseFloat(p[0]):parseFloat(p[0])/100*(ew-bw),oy=/px$/.test(p[1])?parseFloat(p[1]):parseFloat(p[1])/100*(eh-bh);var f=2,cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(bw*f));cv.height=Math.max(1,Math.round(bh*f));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);
var r=rows(cv,Math.round(-ox*f),Math.round(-oy*f),Math.round(ew*f),Math.round(eh*f));if(!r)return null;return {vis:(r[1]-r[0]+1)/f,top:r[0]/f}}
function urlOf(c){var m=/url\(["']?([^"')]+)/.exec(c.backgroundImage||'');return m?m[1]:null}
var out={sota:null,ryo:null,els:[],bub:[]};var su=(typeof IMG!=='undefined'&&IMG.s_boy_map)||null;try{if(su){var sp=await paint(new URL(su,location.href).href,'auto 100%','50% 100%',SPW,SPH);out.sota=sp&&sp.vis}}catch(e){}
var els=[].slice.call(document.querySelectorAll('#world .wsp'));var tops=[];
for(var i=0;i<els.length;i++){var e=els[i],cl=e.classList,who=e.dataset.who||e.dataset.npc||'';if(cl.contains('cut')||cl.contains('mbmodel')||cl.contains('mini')||cl.contains('walker')||cl.contains('c2lie')||cl.contains('lie'))continue;
 var b=e.getBoundingClientRect();if(!b.width||!b.height)continue;if(b.right<0||b.left>innerWidth||b.bottom<0||b.top>innerHeight)continue;var c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05)continue;var u=urlOf(c);if(!u)continue;
 var m=await paint(u,c.backgroundSize,c.backgroundPosition,e.offsetWidth,e.offsetHeight);if(!m)continue;var k=b.height/e.offsetHeight;var o={who:who,ryo:(cl.contains('ryo')||who==='ryo')?1:0,aoi:(cl.contains('aoi')||who==='aoi')?1:0,foe:(cl.contains('foe')||cl.contains('c2foe'))?1:0,vis:Math.round(m.vis*10)/10,head:Math.round(b.top+m.top*k),cx:Math.round(b.left+b.width/2),box:[Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)],seat:(/inset\(/.test(e.style.clipPath||'')||e.dataset.behind==='1')?1:0};
 if(o.ryo)out.ryo=o.vis;out.els.push(o)}
[].slice.call(document.querySelectorAll('#wtags .wtag.talk span')).forEach(function(s){if(!s.getClientRects().length)return;var b=s.getBoundingClientRect();if(!b.width)return;var cx=b.left+b.width/2,best=null,bd=60;out.els.forEach(function(o){if(o.ryo||o.aoi)return;var d=Math.abs(o.cx-cx);if(d<bd&&o.box[3]>b.top){bd=d;best=o}});
 if(!best){out.bub.push({who:'?',bad:'bubble_without_sprite',at:[Math.round(b.left),Math.round(b.top)]});return}var gap=best.head-b.bottom,dx=cx-best.cx;out.bub.push({who:best.who,gap:Math.round(gap*10)/10,dx:Math.round(dx*10)/10,bad:(gap<1||gap>16||Math.abs(dx)>16)?'outside_band(gap 1..16, |dx|<=16)':''})});
return JSON.stringify(out)})()"""

# GGD-385 (Erik, Dec 14, 2026): doors never get a sparkle, marker or talk bubble. For the door ids passed in: any FFF_GLINT entry on a door (key names it, or it sits inside its rect +24 px),
# and any NON-silent tag that is the door's own tag or whose anchor / spot rect sits on the door rect (a chip, a "..." talk bubble, a quest mark or a visible tag element).
DOORMARK = r"""(function(ids){var k=c2Room(),D=INT[C2R[k]]||(k?{}:INT.c2_town)||{},out={room:k||'town',glints:[],tags:[],doors:[]};try{GL.syncT=-9999;if(typeof glintSync==='function')glintSync(performance.now())}catch(e){}
function inR(r,x,y,m){return r&&x>=r[0]-m&&x<=r[2]+m&&y>=r[1]-m&&y<=r[3]+m}
ids.forEach(function(raw){var sid=String(raw).split(':').pop(),sp=(D.spots||[]).filter(function(q){return q.id===sid})[0],tg=(W.tagL||[]).filter(function(t){return t.key===raw||String(t.key).split(':').pop()===sid})[0];
 var r=sp&&sp.r?sp.r:(tg&&tg.obj&&tg.obj.length===4?tg.obj:null);out.doors.push(sid);
 try{for(var i=0;i<GL.n;i++){var key=String(GL.key[i]);if(key.indexOf(':'+sid)>=0&&key.split(':').pop()===sid||inR(r,GL.x[i],GL.y[i],24))out.glints.push({door:sid,key:key,x:Math.round(GL.x[i]),y:Math.round(GL.y[i])})}}catch(e){}
 (W.tagL||[]).forEach(function(t){var tsid=String(t.key).split(':').pop();var onDoor=tsid===sid||(r&&((t.ax!=null&&inR(r,t.ax,t.ay,0))||(t.x!=null&&inR(r,t.x,t.y,0))));if(!onDoor)return;if(t.silent)return;if(tsid!==sid&&(t.lab==='Talk'||t.lab==='Help'||t.npc||t.who||/(^|\s)(talk|npc)(\s|$)/.test(t.cls||'')))return;/* GGD-386: a person standing by a door (their Talk tag) is not a door marker */var el=t.el,vis=!!el&&!/quiet/.test(el.className||'')&&getComputedStyle(el).display!=='none';
  out.tags.push({door:sid,key:t.key,lab:String(t.lab==null?'':t.lab),qm:!!t.qm,visible:vis})})});
return JSON.stringify(out)})"""

# GGD-386 (Erik, Dec 14, 2026): doors are regular doors in the facade and nothing stands in front of one. For each town door rect [x0,y0,x1,y1]
# (y1 = the wall base), its APPROACH is the door width +12 px each side from the door top down to 120 px in front of the wall. A tree (its
# painted canopy+trunk ~[x-70,y-210,x+70,y+8]), a lamp ([x-10,y-200,x+10,y+4]) or any prop block (C2W.pblocks) that overlaps the approach blocks the door.
DOORPROPS = r"""(function(doors){var out=[];var P=(C2W&&C2W.props&&C2W.props.place)||[],B=(C2W&&C2W.pblocks)||[];
function ov(a,b){return a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]}
Object.keys(doors).forEach(function(id){var r=doors[id],ap=[r[0]-12,r[1],r[2]+12,r[3]+120],hit=[];
 P.forEach(function(q){var x=q[1],y=q[2],rc=null;if(q[0]==='tree')rc=[x-70,y-210,x+70,y+8];else if(q[0]==='lamp')rc=[x-10,y-200,x+10,y+4];if(rc&&ov(rc,ap))hit.push(q[0]+'@'+x+','+y)});
 B.forEach(function(b){if(ov(b,[ap[0],r[3],ap[2],ap[3]]))hit.push('pblock['+b.join(',')+']')});
 out.push({door:id,rect:r,approach:ap,blocked_by:hit})});return JSON.stringify(out)})"""
