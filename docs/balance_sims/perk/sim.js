(function(cap, vd, N){
  var E=root.ENGINE, KEYS=['brk','burn','mark','keepSp','benchSp','bulw','bulwG','bulwCap'];
  function strip(pst){ if(!pst) return; var s=pst.sig; if(s) KEYS.forEach(function(k){ delete s[k]; }); pst.ctrPlus=0; pst.rebCap=0; }
  function mod(pst){ if(!pst||!vd||vd==='strip') return; var s=pst.sig; if (vd.sig) for (var k in vd.sig) s[k]=vd.sig[k]; if (vd.spPlus!=null) pst.spPlus=vd.spPlus; if (vd.ctrPlus!=null) pst.ctrPlus=vd.ctrPlus; if (vd.rebCap!=null) pst.rebCap=vd.rebCap; }
  var FOES={ ch1_bully:{ids:['bully2'],hp:[18],max:46}, ch1_mini:{ids:['mb_lib'],hp:[31],max:46}, ch2_solo:{ids:['c2_hustler'],hp:[24],max:55}, ch2_pair:{ids:['c2_hustler','c2_punk'],hp:[16,16],max:55}, ch2_boss:{ids:['mb2_sento'],hp:[50],max:55} };
  var CARRY={p:0,b:0}; function one(f){ var pst=JSON.parse(JSON.stringify(cap.pst)); pst.hp=f.max; pst.max=f.max; pst.spirit=CARRY.p; var bench=cap.bench?JSON.parse(JSON.stringify(cap.bench)):null; if(bench&&bench.pst) bench.pst.spirit=CARRY.b;
    if (vd==='strip'){ strip(pst); if(bench) strip(bench.pst); } else { mod(pst); if(bench) mod(bench.pst); }
    var b=E.newGroup(cap.me, f.ids, f.hp.slice(), pst, bench); b.s[0].hp=f.max; b.s[0].max=f.max;
    var n=0, gq=null, pt=0, dbl=0;
    while(!b.over && n++<600){
      if (b.turn===0){ var al=E.aliveFoes(b); if(!al.length) break; var t=al.slice().sort(function(a,c){return b.grp[a].hp-b.grp[c].hp})[0]; E.setFoe(b,t); pt++;
        if (E.dblReady && E.dblReady(b)) { E.dblMove(b); dbl++; } else { var mv=E.aiMove(b,0,0.85); if(!mv) break; E.applyMove(b,0,mv); }
        if (b.sbAsk) E.sbStay(b,false);
        if (!b.over && b.grp.length>1 && b.turn===1) gq=E.aliveFoes(b); }
      else { if (b.grp.length>1){ if(!gq) gq=E.aliveFoes(b); while(gq.length && b.grp[gq[0]].hp<=0) gq.shift(); if(!gq.length){ gq=null; b.turn=0; continue; } E.setFoe(b, gq.shift()); b.turn=1; }
        var m2=E.aiMove(b,1,cap.skill==null?0.8:cap.skill); if(!m2){ b.turn=0; continue; } E.applyMove(b,1,m2); if (!b.over && gq && gq.length) b.turn=1; }
    }
    var sigs=(b.s[0].sigs|0)+(b.bench?(b.bench.sigs|0):0);
    var win=E.aliveFoes(b).length===0 && b.s[0].hp>0;
    var A=b.s[0].ch===cap.me?b.s[0]:b.bench, Bn=A===b.s[0]?b.bench:b.s[0]; CARRY.p=A?(A.spirit|0):0; CARRY.b=Bn?(Bn.spirit|0):0; var hpNow=b.s[0].hp; return { win:win, lost: f.max-Math.max(0,hpNow), pt:pt, sigs:sigs, dbl:dbl }; }
  var res={sigLv:cap.pst.sig&&JSON.stringify(cap.pst.sig).slice(0,400), bsig: cap.bench&&cap.bench.pst&&cap.bench.pst.sig?JSON.stringify(cap.bench.pst.sig).slice(0,300):null, ctrPlus:cap.pst.ctrPlus, rebCap:cap.pst.rebCap};
  Object.keys(FOES).forEach(function(k){ var f=FOES[k], a={win:0,lost:0,pt:0,sigs:0,dbl:0}; CARRY={p:0,b:0}; for(var i=0;i<N;i++){ var x=one(f); a.win+=x.win?1:0; a.lost+=x.lost; a.pt+=x.pt; a.sigs+=x.sigs; a.dbl+=x.dbl; }
    res[k]={win:Math.round(a.win/N*100), lost:+(a.lost/N).toFixed(2), turns:+(a.pt/N).toFixed(2), sigs:+(a.sigs/N).toFixed(2), dbl:+(a.dbl/N).toFixed(2)}; });
  return res; })(%s,%s,%d)