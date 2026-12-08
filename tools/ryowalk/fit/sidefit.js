window.FITRUN=async function(job,oldUrl,only){
  window.RA_OLDLEGS=1; window.RA_PLAIN_BACK=0; window.RA_RYOHAIR=0; window.RA_FOOTTRIM=0; window.RA_STANCE=null; window.RA_SWAY=null; window.RA_SIDE=null;
  WHO='RYO'; calib('RYO'); F.use('RYO');
  if(window.FIT_NEW){window.RA_OLDLEGS=0;var VS0=F.VARS.RYO.S;F.VARS.RYO.S=Object.assign({},VS0,{thigh:VS0.thigh+6,shin:VS0.shin+4,hipY:VS0.hipY+10});window.RA_FOOTTRIM=0.2;window.RA_RYOHAIR=1;window.RA_PLAIN_BACK=1;F.use('RYO');}
  console.log('start');var img=new Image(); await new Promise(function(res){img.onload=res; img.src=oldUrl;});
  var n=job==='walk'?8:12, gyo=job==='walk'?-4:-5, dxs=job==='walk'?0:-14, row=1, A=F.FACE[ROWS[row]];
  var oc=document.createElement('canvas'); oc.width=img.width; oc.height=img.height; var og=oc.getContext('2d'); og.drawImage(img,0,0);
  var rc=F.cellCanvas(CW,CH), rg=rc.getContext('2d');
  function target(f){var d=og.getImageData(f*CW,row*CH,CW,CH).data,m=new Uint8Array(CW*CH),s=0;for(var i=0;i<CW*CH;i++){m[i]=d[i*4+3]>40?1:0;s+=m[i];}return m;}
  var lastJ=null,lastO=null;function render(P,sx){rg.clearRect(0,0,CW,CH);lastO={A:A,cx:CW/2+dxs+(sx||0),gy:GY+gyo,k:K,pitch:0};lastJ=F.figure(rg,JSON.parse(JSON.stringify(P)),lastO);return rg.getImageData(0,0,CW,CH).data;}
  var LAM=window.FIT_LAMBDA||0.5, TG=window.FIT_TARGETS||{}, INIT=null;
  function footLoss(){var pts=TG[CURF];if(!pts||!lastJ)return 0;var fs=['L','R'].map(function(sd){var a=RA2.prj(lastJ['ank'+sd],lastO),t=RA2.prj(lastJ['toe'+sd],lastO);return [(a[0]+t[0])/2,(a[1]+t[1])/2];});var tot=0;pts.forEach(function(p){var b=1e9;fs.forEach(function(q){b=Math.min(b,Math.hypot(p[0]-q[0],p[1]-q[1]));});tot+=b*b;});return tot/pts.length/900;}
  var CURF=0, HY0=null, HW=window.HEAD_W||1.0; function headLoss(){ if(HY0==null||!lastJ) return 0; var y=RA2.prj(lastJ.head,lastO)[1]; return HW*Math.pow((y-HY0)/8,2); }
  var SPLIT=165;function iou(P,T,sx,reg){var d=render(P,sx),fl=(reg==='lo')?LAM*footLoss()+headLoss():0,a=0,u=0,y0=reg==='up'?0:reg==='lo'?SPLIT:0,y1=reg==='up'?SPLIT:CH;for(var i=y0*CW;i<y1*CW;i++){var m=d[i*4+3]>40?1:0,t=T[i];if(m&&t)a++;if(m||t)u++;}return a/Math.max(1,u)-fl;}
  console.log('img ok');var out=[];
  for(var f=0;f<n;f++){ if(only&&only.indexOf(f)<0) continue;
    var T=target(f), P, bestRes=null; CURF=f;
    var starts=job==='jog'?[0,0.2,-0.1]:[0];
    for(var sti=0;sti<starts.length;sti++){
    if(job==='walk'){P=F.ryoWalk((f+2)%8,8,1);} else {P=F.ryoRun(f,12,1);}
    P=JSON.parse(JSON.stringify(P)); P.lean=(P.lean||0)+starts[sti]; if(job==='jog'){P.coat.dz=Math.max(-100,Math.min(0,P.coat.dz));}
    P.px=0; P.pocket=P.pocket||{};
    var specs=[];
    function add(name,get,set,lo,hi){var up=/^(lean|nod|nodN|tilt|a[LR]|b[LR]|tail)$/.test(name);specs.push({name:name,get:get,set:set,lo:lo,hi:hi,reg:up?'up':'lo'});}
    add('lean',function(){return P.lean||0},function(v){P.lean=v},job==='walk'?-0.2:(window.LEAN_LO||0.0),job==='walk'?0.4:(window.LEAN_HI||0.9));
    if(job==='walk'){ add('nod',function(){return P.nod||0},function(v){P.nod=v},-0.5,0.6); } else { add('nodN',function(){return P.nodN||0},function(v){P.nodN=v},-0.35,0.35); }
    ['L','R'].forEach(function(sd){ add('t'+sd,function(){return P.leg[sd].t},function(v){P.leg[sd].t=v},-1.4,1.8); add('k'+sd,function(){return P.leg[sd].k},function(v){P.leg[sd].k=v},0,2.6); add('f'+sd,function(){return P.leg[sd].f||0},function(v){P.leg[sd].f=v},-0.5,0.5); });
    if(job==='jog'){ ['L','R'].forEach(function(sd){ add('a'+sd,function(){return P.arm[sd].a},function(v){P.arm[sd].a=v},-2.2,2.6); add('b'+sd,function(){return P.arm[sd].b},function(v){P.arm[sd].b=v},-0.6,3.0); });
      add('air',function(){return P.air||0},function(v){P.air=v},0,30); add('tail',function(){return P.coat.dz},function(v){P.coat.dz=v},-100,0); add('sx',function(){return P.px||0},function(v){P.px=v},-30,30); }
    else { add('sx',function(){return P.px||0},function(v){P.px=v},-20,20); add('tilt',function(){return P.tilt||0},function(v){P.tilt=v},-0.1,0.1); }
    var steps=[0.3,0.15,0.07,0.035,0.015], best={up:0,lo:0};
    for(var round=0;round<3;round++){ ['up','lo'].forEach(function(reg){ var sp=specs.filter(function(s){return s.reg===reg;}); var bst=iou(P,T,0,reg);
      for(var si=0;si<steps.length;si++){ for(var pass=0;pass<4;pass++){ var improved=false;
        sp.forEach(function(s){ var sc=(s.name==='air'||s.name==='tail'||s.name==='sx')?steps[si]*40:steps[si];
          [1,-1].forEach(function(dir){ var v0=s.get(), v=Math.min(s.hi,Math.max(s.lo,v0+dir*sc)); if(v===v0)return; s.set(v); var q=iou(P,T,0,reg); if(q>bst+1e-4){bst=q;improved=true;} else s.set(v0); }); });
        if(!improved)break; } } best[reg]=bst; }); }
    best=iou(P,T,0,'all');
    var pr={}; specs.forEach(function(s){pr[s.name]=+s.get().toFixed(3);});
    render(P,0); var fe=Math.sqrt(footLoss()*900); var res={f:f,iou:best,fe:+fe.toFixed(1),_P:JSON.parse(JSON.stringify(P)),p:pr,png:rc.toDataURL('image/png')}; if(!bestRes||res.iou>bestRes.iou)bestRes=res; }
    out.push(bestRes); if(HY0==null&&job==='jog'){ render(JSON.parse(JSON.stringify(bestRes._P||P)),0); HY0=RA2.prj(lastJ.head,lastO)[1]; console.log('HY0',HY0); } var best=bestRes.iou, pr=bestRes.p; console.log('f'+f+' iou '+best.toFixed(3)+' fe '+bestRes.fe+' '+JSON.stringify(pr));
  }
  return out;
};
;0
