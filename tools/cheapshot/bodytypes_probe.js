/* run in the game page (cslab.py x EVAL bodytypes_probe.js): measures every enemy look's stand frame (walk sheet, facing down) */
(function(){ window.__res=null; var ks=Object.keys(IMG).filter(function(k){return /_hurt$/.test(k)&&!/_fig_hurt$|^cb_|^ryo_|^aoi_/.test(k)}).map(function(k){return k.slice(0,-5)});
 function geo(sh,e){var c=shCols(sh); if(SHC[sh]) return {c:c,cw:192,ch:256,sx:function(fr){return fr*208+SHG},sy:SHG}; var cw=e.naturalWidth/c,ch=e.naturalHeight/(SHR[sh]||4); return {c:c,cw:cw,ch:ch,sx:function(fr){return fr*cw},sy:0};}
 function meas(b,e,sh){var G=geo(sh,e),fr=G.c===8?2:0,cv=document.createElement('canvas');cv.width=Math.ceil(G.cw);cv.height=Math.ceil(G.ch);var g=cv.getContext('2d');g.drawImage(e,G.sx(fr),G.sy,G.cw,G.ch,0,0,G.cw,G.ch);
  var d=g.getImageData(0,0,cv.width,cv.height).data,W=cv.width,H=cv.height,top=-1,bot=-1,rows=[];for(var y=0;y<H;y++){var l=-1,r=-1;for(var x=0;x<W;x++){if(d[(y*W+x)*4+3]>100){if(l<0)l=x;r=x;}}rows.push(l<0?0:r-l+1);if(l>=0){if(top<0)top=y;bot=y;}}
  if(top<0)return null;var fh=bot-top+1,wAt=function(u){var y=Math.round(top+u*fh),m=0;for(var i=-2;i<=2;i++)m=Math.max(m,rows[Math.max(0,Math.min(H-1,y+i))]);return m;};
  var hw=wAt(0.07),sy=0.12;for(var u=0.08;u<0.35;u+=0.01){if(wAt(u)>hw*1.55){sy=u;break;}}
  return {ff:+(fh/H).toFixed(3),top:+(top/H).toFixed(3),head:+(hw/fh).toFixed(3),shY:+sy.toFixed(2),shW:+(wAt(sy+0.04)/fh).toFixed(3),hipW:+(wAt(0.5)/fh).toFixed(3),cellH:Math.round(H)};}
 var out=[],n=0;ks.forEach(function(b){var sh=IMG[b+'_walk']?b+'_walk':b+'_hurt',e=new Image();e.onload=e.onerror=function(){var m=null;try{if(e.naturalWidth)m=meas(b,e,sh);}catch(x){m={err:String(x)}}
   out.push({key:b,sheet:sh,k:(typeof C2K!=='undefined'&&C2K[b])||1,ch:/^(c3_|mb3_)/.test(b)?3:((typeof C2K!=='undefined'&&C2K[b])?2:1),walk:!!IMG[b+'_walk'],hurt:true,lie:!!IMG[b+'_lie'],kn:!!IMG[b+'_kn'],vic:FFF_TD3.vicOf(b),m:m});if(++n===ks.length)window.__res=JSON.stringify(out);};e.src=IMG[sh];});
 return 'WAIT';})()
