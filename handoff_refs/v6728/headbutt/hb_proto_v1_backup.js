(function(){
  if (window.HB) return;
  var CH = root.OTS_CH, Lb = root.OTS_LIB;
  var MODE = 1; /* 1 single, 2 double, 3 triple */
  var G = { rx: 0, rz: 0, cr: 0.07, yh: 0.38, yc: 0.45, ln: 0.08, rl: 0, hy: -0.15, hp: 0.06,
    fl: [-0.08, 1.45, 0.36], fr: [0.1, 1.42, 0.12], pl: [-0.5, -0.8, -0.1], pr: [0.6, -0.8, -0.2], ftl: [-0.15, 0, 0.26], ftr: [0.17, 0, -0.22], kl: [-0.2, 0, 1], kr: [0.25, 0, 1] };
  function P(o){ var p = JSON.parse(JSON.stringify(G)); for (var k in o) p[k]=o[k]; return p; }
  /* hands locked on Hothead's shoulders; rz brings Ryo closer */
  var HANDS = { rz: 0.75, fl: [-0.55, 1.48, 1.85], fr: [0.62, 1.48, 1.90], pl: [-0.7, -0.2, 0.5], pr: [0.7, -0.2, 0.5] };
  var GRAB = P(Object.assign({hp: 0.05, ln: 0.12, cr: 0.08}, HANDS));
  var PULL = P(Object.assign({hp: 0.85, ln: -0.08, cr: 0.08}, HANDS));
  var DOWN = P(Object.assign({hp: -1.25, ln: 0.38, cr: 0.10}, HANDS));
  var UP   = P(Object.assign({hp: 1.05, ln: -0.12, cr: 0.06}, HANDS));
  var DOWN3= P(Object.assign({hp: -1.45, ln: 0.46, cr: 0.12}, HANDS));
  var SETTLE = P(Object.assign({hp: 0.05, ln: 0.08, cr: 0.08}, HANDS));
  function lerp(a,b,u){ return a+(b-a)*u; }
  function mix(A,B,u){ var o={}; for (var k in A){ var a=A[k], b=B[k];
      if (typeof a==='number' && typeof b==='number') o[k]=lerp(a,b,u);
      else if (Array.isArray(a) && Array.isArray(b)) o[k]=a.map(function(v,i){return lerp(v,b[i],u);});
      else o[k]= u<0.5 ? a : b; }
    for (var k2 in B) if (!(k2 in o)) o[k2]=B[k2];
    return o; }
  function ease(u){ u=Math.max(0,Math.min(1,u)); return u*u*(3-2*u); }
  function seg(t,t0,t1,A,B){ var u=(t-t0)/(t1-t0); u=Math.max(0,Math.min(1,u)); u=ease(u); return mix(A,B,u); }

  function track(mode){
    if (mode===1) return [[0,GRAB,'in'],[160,GRAB],[300,PULL],[430,PULL],[520,DOWN],[700,DOWN],[860,SETTLE],[1040,SETTLE]];
    if (mode===2) return [[0,GRAB,'in'],[120,GRAB],[200,DOWN],[340,DOWN],[430,UP],[560,UP],[700,SETTLE],[1000,SETTLE]];
    return [[0,GRAB,'in'],[110,GRAB],[195,DOWN],[320,DOWN],[400,UP],[520,UP],[640,PULL],[830,DOWN3],[1020,DOWN3],[1160,SETTLE]];
  }
  function sampleTrack(tr, t, base){
    if (t <= tr[0][0]) return mix(base, tr[0][1], tr[0][2]==='in' ? ease(Math.min(1, Math.max(0,(t+80)/(tr[0][0]+80)))) : 1);
    for (var i=0;i<tr.length-1;i++){
      if (t >= tr[i][0] && t <= tr[i+1][0]) return seg(t, tr[i][0], tr[i+1][0], tr[i][1], tr[i+1][1]);
    }
    return tr[tr.length-1][1];
  }
  function evs(){ try { return (ST.events||[]); } catch(e){ return []; } }
  function active(){
    if (window.HB && window.HB.force) return true;
    var A=evs();
    for (var i=A.length-1;i>=0;i--){ var e=String(A[i]);
      if (e.indexOf('anim:start:')===0) return e.indexOf('r_head')>=0;
      if (e.indexOf('match:start')===0) return false;
    }
    return false;
  }
  var ots0 = null, lastOts = 0;
  function now(){ return performance.now(); }

  var d0 = CH.drawRyo;
  CH.drawRyo = function(g, B, J, glow){
    var t = now();
    if (ots0 == null || t - lastOts > 400) { ots0 = t; }
    lastOts = t;
    if (!active() || !J.p) return d0.apply(this, arguments);
    var tt = t - ots0;
    var base = JSON.parse(JSON.stringify(J.p));
    var p = sampleTrack(track(MODE), tt, base);
    p.rx = J.p.rx || 0;
    p.rz = (p.rz || 0); /* keep authored closeness; do not add slam depth shift */
    root.P2.smearK = 0; /* no leftover punch trail */
    var J2 = Lb.solve(p, { yaw: 0.24 });
    window.HB.last = {tt: Math.round(tt), mode: MODE};
    (window.HB.hist=window.HB.hist||[]).push([Math.round(performance.now()), Math.round(tt), +(p.hp||0).toFixed(2), +(p.ln||0).toFixed(2)]);
    var rv = d0.call(this, g, B, J2, glow);
    root.P2.smearK = 0;
    return rv;
  };

  var e0 = CH.drawEnemy;
  CH.drawEnemy = function(g, B, E, imgs){
    if (!active() || ots0 == null) return e0.apply(this, arguments);
    var tt = now() - ots0;
    var E2 = Object.assign({}, E);
    var slamTimes = MODE===1 ? [520] : MODE===2 ? [200, 430] : [195, 400, 830];
    var tilt = 0, pull = 0;
    if (tt > 40 && tt < slamTimes[0]) pull = -0.03;
    slamTimes.forEach(function(ts, i){
      var dt = tt - ts;
      if (dt >= 0 && dt < 380) {
        var a = dt < 55 ? dt/55 : Math.exp(-(dt-55)/160);
        var up = (MODE===2 && i===1) || (MODE===3 && i===1);
        tilt += a * (up ? -0.22 : (i===slamTimes.length-1 && MODE===3 ? 0.46 : 0.32));
      }
    });
    E2.back = (E2.back||0) + pull;
    E2.rot = (E2.rot||0) + tilt * (window.HB.sign||1);
    E2.snap = Math.max(E2.snap||0, Math.min(1, Math.abs(tilt)*2.2));
    if (Math.abs(tilt) > 0.05) E2.hurt = 1;
    window.HB.en = {tt: Math.round(tt), tilt: +tilt.toFixed(2), rot: E2.rot};
    return e0.call(this, g, B, E2, imgs);
  };

  window.HB = { hist: [], evlog: [], setMode: function(m){ MODE=m; ots0=null; }, last:null, en:null };
  var seen=0; setInterval(function(){ var A=evs(); if (A.length!==seen){ seen=A.length; window.HB.evlog.push([Math.round(performance.now()), String(A[A.length-1])]); } }, 8);
})();
