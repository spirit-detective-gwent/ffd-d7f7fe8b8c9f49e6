(async function(){
  var h=document.getElementById('wimap');
  if(!h) return {src:'none', doors:[]};
  var W=h.offsetWidth, H=h.offsetHeight;
  var c=document.createElement('canvas'); c.width=W; c.height=H;
  var ctx=c.getContext('2d', {willReadFrequently:true});
  var src='none';
  var bg=getComputedStyle(h).backgroundImage || '';
  var m=/url\(["']?([^"')]+)["']?\)/.exec(bg);
  if (m) {
    var img=new Image(); img.src=m[1];
    try { await img.decode(); } catch(e) {}
    ctx.drawImage(img, 0, 0, W, H); src='bg';
  } else {
    var best=null;
    Array.prototype.forEach.call(h.querySelectorAll('canvas'), function(cv){
      if (Math.abs(cv.width - W) <= 2 && Math.abs(cv.height - H) <= 2) {
        try {
          var q=cv.getContext('2d').getImageData(Math.min(8, cv.width-1), Math.min(8, cv.height-1), 1, 1).data;
          if (q[3] > 200) best=cv;
        } catch(e) {}
      }
    });
    if (best) { ctx.drawImage(best, 0, 0, W, H); src='canvas#'+(best.id||''); }
    else {
      var tiles=h.querySelectorAll('img');
      for (var i=0;i<tiles.length;i++) {
        var t=tiles[i];
        try { await t.decode(); } catch(e) {}
        var tw=parseFloat(getComputedStyle(t).width) || t.naturalWidth, th=parseFloat(getComputedStyle(t).height) || t.naturalHeight;
        if (tw>0 && th>0) ctx.drawImage(t, parseFloat(t.style.left)||0, parseFloat(t.style.top)||0, tw, th);
      }
      if (tiles.length) src='tiles';
    }
  }
  /* Backdrop patches drawn over the room picture (On-Call door patch, nurse sign) are part of the painted wall. */
  var patches=h.querySelectorAll('.hhsdoor, .wnsign');
  for (var pi=0; pi<patches.length; pi++) {
    var pe=patches[pi];
    var pcs=getComputedStyle(pe);
    if (pcs.display==='none' || pcs.visibility==='hidden') continue;
    var pm=/url\(["']?([^"')]+)["']?\)/.exec(pcs.backgroundImage || '');
    if (!pm) continue;
    var pimg=new Image(); pimg.src=pm[1];
    try { await pimg.decode(); } catch(e) {}
    var pl=parseFloat(pe.style.left)||0, pt=parseFloat(pe.style.top)||0;
    var pw=parseFloat(pe.style.width)||pe.offsetWidth, ph=parseFloat(pe.style.height)||pe.offsetHeight;
    if (pw>0 && ph>0) ctx.drawImage(pimg, pl, pt, pw, ph);
  }
  var data=ctx.getImageData(0,0,W,H).data;
  function px(x,y){
    x=Math.round(x); y=Math.round(y);
    if(x<0||y<0||x>=W||y>=H) return null;
    var i=(y*W+x)*4;
    return [data[i],data[i+1],data[i+2],data[i+3]];
  }
  function isGlass(p){
    if(!p || p[3]<200) return false;
    var r=p[0], g=p[1], b=p[2];
    return b>r+15 && g>r+8 && b>=140 && g>=130 && r<210;
  }
  var doors=[];
  Array.prototype.forEach.call(document.querySelectorAll('#wimap .wprop.bdoor'), function(e){
    var side=e.classList.contains('sE')?'E':e.classList.contains('sW')?'W':'N';
    if(side!=='N') return;
    var x=parseFloat(e.style.left)||0, y=parseFloat(e.style.top)||0;
    var w=parseFloat(e.style.width)||0, hh=parseFloat(e.style.height)||0;
    var glass=0, tot=0;
    for (var i=1;i<12;i++) {
      var wx=x + w*i/12;
      for (var k=2;k<=22;k+=2) {
        if (y-k < 0) continue;
        var p=px(wx, y-k);
        if(!p) continue;
        tot++;
        if (isGlass(p)) glass++;
      }
    }
    doors.push({id:e.dataset.bdoor||'', box:[Math.round(x*10)/10, Math.round(y*10)/10, Math.round(w*10)/10, Math.round(hh*10)/10], glass:glass, tot:tot});
  });
  return {src:src, room:W, doors:doors};
})
