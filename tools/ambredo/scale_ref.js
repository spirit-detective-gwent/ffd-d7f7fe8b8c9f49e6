/* ambredo/scale_ref.js (peval.py; scale_check.py): the in-game reference for the hero-size rule. For Ryo and Aoi: the standing sprite (idle column of the
 * walk sheet, both side facings) opaque height and head height (hair top to the lowest face-skin row) in game px at k 1, and the rig's side idle height in
 * rig units (so a frame's draw scale converts to a standing height). Result JSON {ryo: {H, head, hSide, hFront}, aoi: {...}}. */
(function(){ window.__res=null; var F=FFF_TD3.rig(), Z=4;
 function skin(d,i){var r=d[i],g=d[i+1],b=d[i+2];return d[i+3]>200&&r>205&&g>145&&b>105&&r-b>50&&r-g>20;}
 function meas(g,w,h){var d=g.getImageData(0,0,w,h).data,t=-1,bo=-1;for(var y=0;y<h;y++)for(var x=0;x<w;x++)if(d[(y*w+x)*4+3]>100){if(t<0)t=y;bo=y;break;}
  var ch=-1,inb=false,gap=0;for(var y=t;y<t+0.4*(bo-t);y++){var n=0;for(var x=0;x<w;x++)if(skin(d,(y*w+x)*4))n++;if(n>=2){ch=y;inb=true;gap=0;}else if(inb&&++gap>Z)break;} /* chin = end of the first (face) light-skin block */ return {H:(bo+1-t)/Z,head:ch<0?null:(ch+1-t)/Z};}
 function cell(el){var cs=getComputedStyle(el);return {url:cs.backgroundImage.slice(5,-2),bs:cs.backgroundSize.split(' ').map(parseFloat),bp:cs.backgroundPosition.split(' ').map(parseFloat),w:parseFloat(cs.width),h:parseFloat(cs.height)};}
 function load(u){return new Promise(function(r){var im=new Image();im.onload=function(){r(im)};im.src=u;});}
 (async function(){ var out={};
  for (var who of ['ryo','aoi']) { if(SAVE.act!==who) switchChar(who); await new Promise(r=>setTimeout(r,600)); var r=W.ryo, A=[];
   for (var dir of [1,2]) { r.dir=dir; r.moving=false; place(r,0); await new Promise(q=>setTimeout(q,300)); var C=cell(r.el), im=await load(C.url), c=document.createElement('canvas'); c.width=Math.ceil(C.w*Z); c.height=Math.ceil(C.h*Z);
    var g=c.getContext('2d',{willReadFrequently:true}); g.drawImage(im,C.bp[0]*Z,C.bp[1]*Z,C.bs[0]*Z,C.bs[1]*Z); A.push(meas(g,c.width,c.height)); }
   var ME=who==='aoi'?'AOI':'RYO'; F.HSC={}; F.use(ME); var c2=document.createElement('canvas'); c2.width=400; c2.height=520; var g2=c2.getContext('2d',{willReadFrequently:true}); F.figure(g2,F.raIdle(0),{A:Math.PI/2,cx:200,gy:500,k:1,pitch:0}); var m2=meas(g2,400,520);
   out[who]={H:(A[0].H+A[1].H)/2, head:(A[0].head+A[1].head)/2, dirs:A, hSide:m2.H*Z, hFront:FFF_TD3.hOf(ME), k:r.k||1}; }
  window.__res=JSON.stringify(out); })(); return 'WAIT'; })()