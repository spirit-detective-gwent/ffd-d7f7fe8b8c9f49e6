// tools/mbchase/pack.py: proto7 audio.js + embed patches (host AudioContext, sample files, dispose)
// Sound v2: two layers.  UI/preparation = glassy, airy, premium console-style (synthesised, soft sub-bass, light reverb).
// Action = realistic scooter/bike sounds: CC0 recorded hits/horn (samples.js) layered with synthesis, a continuous engine + wind that follow speed.
// Aoi's specials carry an electric crackle/zap layer, Ryo's are fire.  WebAudio only; unlocks on the first touch (iOS); mute via SFX.toggle().
(function(){
 const AC=window.AudioContext||window.webkitAudioContext;
 let ctx=null,muted=false,unlocked=false,eng=null,BUF={},bufCtx=null,loading=null;
 let masterIn,comp,clip,uiBus,actBus,roadBus,duckG,roadLP,verbIn,verbOut,noiseBuf,OUT=null,pwave=null,lpDown=-9;
 try{muted=localStorage.getItem('bf_mute')==='1'}catch(e){}
 const clamp01=x=>x<0?0:x>1?1:x;
 let _s=12345;function rnd(){_s=(_s*16807)%2147483647;return (_s-1)/2147483646}
 // ---- graph ----
 function build(c,dest){ctx=c;_s=12345;
  masterIn=c.createGain();masterIn.gain.value=muted?0:0.9;
  comp=c.createDynamicsCompressor();comp.threshold.value=-12;comp.knee.value=10;comp.ratio.value=5;comp.attack.value=0.003;comp.release.value=0.18;
  clip=c.createWaveShaper();{const n=2048,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=(i/(n-1))*2-1;cv[i]=0.885*Math.tanh(x/0.885)}clip.curve=cv}   // soft ceiling just under -1 dBFS
  masterIn.connect(comp);comp.connect(clip);clip.connect(dest||c.destination);
  uiBus=c.createGain();actBus=c.createGain();uiBus.connect(masterIn);actBus.connect(masterIn);
  roadBus=c.createGain();duckG=c.createGain();roadLP=c.createBiquadFilter();roadLP.type='lowpass';roadLP.frequency.value=16000;roadLP.Q.value=0.6;roadBus.connect(duckG);duckG.connect(roadLP);roadLP.connect(masterIn);
  // shared airy reverb: bright decaying stereo noise tail
  const sr=c.sampleRate,L=Math.floor(sr*1.25),ir=c.createBuffer(2,L,sr);
  for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<L;i++){const t=i/sr,a=Math.exp(-t*3.6)*(t<0.012?t/0.012:1);const k=0.55+0.4*Math.min(1,t/0.8);lp+=(rnd()*2-1-lp)*(1-k*0.8);d[i]=lp*a*0.9}}
  const cv=c.createConvolver();cv.buffer=ir;verbIn=c.createGain();verbOut=c.createGain();verbOut.gain.value=0.7;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=250;verbIn.connect(cv);cv.connect(hp);hp.connect(verbOut);verbOut.connect(masterIn);
  const n=sr*2;noiseBuf=c.createBuffer(1,n,sr);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=rnd()*2-1;
  const real=new Float32Array(64),imag=new Float32Array(64);for(let k=1;k<64;k++)real[k]=1/Math.pow(k,0.75);pwave=c.createPeriodicWave(real,imag,{disableNormalization:false});
  lpDown=-9;eng=null}
 function b64buf(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}
 function loadBuffers(c){if(bufCtx===c&&loading)return loading;bufCtx=c;BUF={};const U=window.SAMPLE_URLS;if(U){loading=Promise.all(Object.keys(U).map(k=>fetch(U[k]).then(r=>r.arrayBuffer()).then(ab=>new Promise(res=>{try{const p=c.decodeAudioData(ab,b=>{BUF[k]=b;res()},()=>res());if(p&&p.then)p.then(b=>{BUF[k]=b;res()},()=>res())}catch(e){res()}})).catch(()=>{})));return loading}const S=window.SAMPLES||{};
  loading=Promise.all(Object.keys(S).map(k=>new Promise(res=>{const ab=b64buf(S[k]);try{const p=c.decodeAudioData(ab,b=>{BUF[k]=b;res()},()=>res());if(p&&p.then)p.then(b=>{BUF[k]=b;res()},()=>res())}catch(e){res()}})));return loading}
 function ensure(){if(ctx||!AC)return;let H=null;try{H=window.FFF_HOST&&window.FFF_HOST.audio&&window.FFF_HOST.audio()}catch(e){H=null}if(H&&H.c)build(H.c,H.o);else build(new AC());loadBuffers(ctx)}
 function unlock(){ensure();if(!ctx)return;if(ctx.state!=='running')ctx.resume();if(!unlocked){unlocked=true;const s=ctx.createBufferSource();s.buffer=ctx.createBuffer(1,1,22050);s.connect(ctx.destination);s.start(0)}}
 const now=()=>ctx.currentTime;
 // ---- helpers ----
 function env(g,t,a,d,peak,end=0.0001){g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(end,t+a+d)}
 function osc(type,f0,f1,t,dur,peak,att=0.005,dest){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,att,dur,peak);o.connect(g);g.connect(dest||OUT);o.start(t);o.stop(t+dur+att+0.05);return o}
 function noise(t,dur,peak,ftype,f0,f1,q=1,att=0.005,dest){const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=ctx.createBiquadFilter(),g=ctx.createGain();f.type=ftype;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);env(g,t,att,dur,peak);s.connect(f);f.connect(g);g.connect(dest||OUT);s.start(t,rnd()*1.2);s.stop(t+dur+att+0.05)}
 function fm(fc,ratio,index,t,dur,peak,att=0.002,dest){const c=ctx.createOscillator(),m=ctx.createOscillator(),mg=ctx.createGain(),g=ctx.createGain();c.frequency.value=fc;m.frequency.value=fc*ratio;const top=fc*ratio*index;mg.gain.setValueAtTime(top,t);mg.gain.exponentialRampToValueAtTime(top*0.04+0.01,t+dur);m.connect(mg);mg.connect(c.frequency);env(g,t,att,dur,peak);c.connect(g);g.connect(dest||OUT);c.start(t);m.start(t);c.stop(t+dur+att+0.05);m.stop(t+dur+att+0.05)}
 function drive(amt,dest){const w=ctx.createWaveShaper(),n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(x*amt)/Math.tanh(amt)}w.curve=c;w.connect(dest||OUT);return w}
 function tone(type,path,t,dur,peak,att=0.005,dest,lp){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.setValueAtTime(path[0][1],t);for(let i=1;i<path.length;i++)o.frequency.linearRampToValueAtTime(path[i][1],t+path[i][0]);let out=o;if(lp){const f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=lp[2]||1;f.frequency.setValueAtTime(lp[0],t);f.frequency.exponentialRampToValueAtTime(lp[1],t+dur);o.connect(f);out=f}env(g,t,att,dur,peak);out.connect(g);g.connect(dest||OUT);o.start(t);o.stop(t+dur+att+0.05)}
 function samp(name,t,r0,r1,gain,lp,dest){const b=BUF[name];if(!b)return;const s=ctx.createBufferSource();s.buffer=b;s.playbackRate.setValueAtTime(r0,t);if(r1&&r1!==r0)s.playbackRate.linearRampToValueAtTime(r1,t+b.duration/((r0+r1)/2));const g=ctx.createGain();g.gain.value=gain;let o=s;if(lp){const f=ctx.createBiquadFilter();f.type=lp[0];f.frequency.value=lp[1];f.Q.value=0.7;s.connect(f);o=f}o.connect(g);g.connect(dest||OUT);s.start(t)}
 // dense random electric crackle (skew>1 packs the pops toward the start)
 function crackle(t,dur,n,peak,fLo,fHi,skew=1){for(let i=0;i<n;i++){const tt=t+dur*Math.pow(rnd(),skew),f=fLo+rnd()*(fHi-fLo);noise(tt,0.004+rnd()*0.01,peak*(0.4+rnd()*0.6),'highpass',f,null,0.9,0.0006)}}
 // ---- engine: firing-pulse train through body resonances, intake breath, faint electric whine ----
 function buildEngine(dest){const o1=ctx.createOscillator(),o2=ctx.createOscillator(),lfo=ctx.createOscillator(),lfo2=ctx.createOscillator(),lg=ctx.createGain(),lg2=ctx.createGain();
  o1.setPeriodicWave(pwave);o2.setPeriodicWave(pwave);lfo.frequency.value=8.3;lg.gain.value=14;lfo2.frequency.value=13.1;lg2.gain.value=9;lfo.connect(lg);lg.connect(o1.detune);lfo2.connect(lg2);lg2.connect(o2.detune);
  const g2=ctx.createGain();g2.gain.value=0.55;const pre=ctx.createGain();o1.connect(pre);o2.connect(g2);g2.connect(pre);
  const sh=ctx.createWaveShaper(),cv=new Float32Array(512);for(let i=0;i<512;i++){const x=i/511*2-1;cv[i]=Math.tanh(x*2.2)}sh.curve=cv;pre.connect(sh);
  const out=ctx.createGain();out.gain.value=0;const base=[170,480,1150],qs=[2.6,3.2,2.4],gs=[1,0.85,0.5],fl=[];
  for(let i=0;i<3;i++){const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=base[i];f.Q.value=qs[i];const g=ctx.createGain();g.gain.value=gs[i];sh.connect(f);f.connect(g);g.connect(out);fl.push(f)}
  const ns=ctx.createBufferSource();ns.buffer=noiseBuf;ns.loop=true;const nf=ctx.createBiquadFilter();nf.type='bandpass';nf.Q.value=0.8;nf.frequency.value=1200;const ng=ctx.createGain();ng.gain.value=0.07;ns.connect(nf);nf.connect(ng);ng.connect(out);
  const wh=ctx.createOscillator(),wg=ctx.createGain();wh.type='sine';wh.frequency.value=700;wg.gain.value=0;wh.connect(wg);wg.connect(out);
  out.connect(dest);return{o1,o2,lfo,lfo2,ns,wh,wg,fl,base,nf,ng,out,start(t){o1.start(t);o2.start(t);lfo.start(t);lfo2.start(t);ns.start(t,rnd());wh.start(t)},stop(t){[o1,o2,lfo,lfo2,ns,wh].forEach(n=>{try{n.stop(t)}catch(e){}})}}}
 // set engine state; how='tgt' (live/offline continuous) or 'lin' (one-shot ramp)
 function eset(E,k,gain,t,how,tau=0.08){const A=(p,v)=>how==='lin'?p.linearRampToValueAtTime(v,t):p.setTargetAtTime(v,t,tau);
  const f=34+k*150;A(E.o1.frequency,f);A(E.o2.frequency,f*0.5);for(let i=0;i<3;i++)A(E.fl[i].frequency,E.base[i]*(1+k*0.95));A(E.nf.frequency,900+k*2600);A(E.ng.gain,0.04+k*0.14);A(E.wh.frequency,500+k*2800);A(E.wg.gain,0.002+k*0.022);A(E.out.gain,gain)}
 function engineVoice(t,dur,k0,k1,peak,drv){const E=buildEngine(OUT);E.out.gain.setValueAtTime(0.0001,t);E.o1.frequency.setValueAtTime(34+k0*150,t);E.o2.frequency.setValueAtTime(17+k0*75,t);eset(E,k0,peak*0.5,t+0.005,'lin');E.start(t);const a=t+Math.min(0.08,dur*0.3);eset(E,(k0+k1)/2,peak,t+dur*0.5,'lin');eset(E,k1,peak,t+dur*0.85,'lin');E.out.gain.linearRampToValueAtTime(0.0001,t+dur);E.stop(t+dur+0.05)}
 function startRoad(){if(eng)return;const E=buildEngine(roadBus);const ws=ctx.createBufferSource();ws.buffer=noiseBuf;ws.loop=true;const wf=ctx.createBiquadFilter();wf.type='bandpass';wf.Q.value=0.6;wf.frequency.value=400;const wgn=ctx.createGain();wgn.gain.value=0;ws.connect(wf);wf.connect(wgn);wgn.connect(roadBus);
  const hs=ctx.createBufferSource();hs.buffer=noiseBuf;hs.loop=true;const hf=ctx.createBiquadFilter();hf.type='highpass';hf.frequency.value=3200;const hg=ctx.createGain();hg.gain.value=0;hs.connect(hf);hf.connect(hg);hg.connect(roadBus);
  const t=ctx.currentTime+0.001;E.start(t);ws.start(t,0.3);hs.start(t,0.9);eng={E,wf,wgn,hg,ws,hs}}
 function setRoad(v,on,t){if(!eng)return;const k=clamp01((v-40)/260),tau=0.1;
  eset(eng.E,k,on&&!muted?0.22+k*0.1:0,t,'tgt',0.12);
  eng.wf.frequency.setTargetAtTime(380+k*2300,t,tau);eng.wgn.gain.setTargetAtTime(on&&!muted?Math.pow(k,1.1)*0.2:0,t,0.15);eng.hg.gain.setTargetAtTime(on&&!muted?Math.pow(k,1.6)*0.07:0,t,0.15)}
 function duckAt(t,depth,dur){duckG.gain.cancelScheduledValues(t);duckG.gain.setTargetAtTime(depth,t,0.015);duckG.gain.setTargetAtTime(1,t+dur,0.14)}
 function slowOn(t){roadLP.frequency.cancelScheduledValues(t);roadLP.frequency.setTargetAtTime(650,t,0.1);roadLP.frequency.setTargetAtTime(16000,t+4.3,0.25);lpDown=t}
 function slowOff(t){if(t<lpDown||t>lpDown+4.4)return;roadLP.frequency.cancelScheduledValues(t);roadLP.frequency.setTargetAtTime(16000,t,0.16);lpDown=-9}
 function slowTo(t,f,tau){roadLP.frequency.cancelScheduledValues(t);roadLP.frequency.setTargetAtTime(f,t,tau);roadLP.frequency.setTargetAtTime(16000,t+4.3,0.25);lpDown=t}
 function engineRev(t,path,peak,dur,dst){const E=buildEngine(dst||OUT);const k0=path[0][1];E.out.gain.setValueAtTime(0.0001,t);E.o1.frequency.setValueAtTime(34+k0*150,t);E.o2.frequency.setValueAtTime(17+k0*75,t);eset(E,k0,peak*0.6,t+0.01,'lin');E.start(t);
  for(const [dt,k,g] of path.slice(1))eset(E,k,peak*(g==null?1:g),t+dt,'lin');E.out.gain.linearRampToValueAtTime(0.0001,t+dur);E.stop(t+dur+0.05)}
 // ---- the sounds (v3 picks: pop-up = heartbeat + air sweep, select = clutch pop + rev, back = two-stroke braap) ----
 // final picks (picker 5): sustained-wind and storm helpers
 function lfoTo(param,rate,depth,t,dur,type){const l=ctx.createOscillator(),g=ctx.createGain();l.type=type||'sine';l.frequency.value=rate;g.gain.value=depth;l.connect(g);g.connect(param);l.start(t);l.stop(t+dur+0.1)}
 function panner(x,dest){const p=ctx.createStereoPanner();p.pan.value=x;p.connect(dest||OUT);return p}
 function ahr(g,t,a,h,r,peak){g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setValueAtTime(peak,t+a+h);g.gain.linearRampToValueAtTime(0.0001,t+a+h+r)}
 function wnd(t,a,h,r,peak,ftype,f0,f1,q,o={}){const T=a+h+r,s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;const f=ctx.createBiquadFilter(),am=ctx.createGain(),g=ctx.createGain(),p=panner(o.pan||0,o.dest);f.type=ftype;f.Q.value=q;f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+T);
  if(o.fl)lfoTo(f.detune,o.fl[0],o.fl[1],t,T);if(o.am){am.gain.value=1-o.am[1];lfoTo(am.gain,o.am[0],o.am[1],t,T)}if(o.pr)lfoTo(p.pan,o.pr[0],o.pr[1],t,T);
  ahr(g,t,a,h,r,peak);s.connect(f);f.connect(am);am.connect(g);g.connect(p);s.start(t,rnd()*1.2);s.stop(t+T+0.1)}
 function roll(t,dur,g=1){for(let i=0;i<7;i++){const tt=t+dur*0.7*Math.pow(i/7,1.3)+rnd()*0.08;wnd(tt,0.04+rnd()*0.06,0.05,0.35+rnd()*0.5,g*(0.9-i*0.08),'lowpass',380+rnd()*250,120,0.8,{pan:(rnd()-0.5)*0.8})}
  wnd(t,0.12,dur*0.4,dur*0.6,0.7*g,'lowpass',260,90,0.7);osc('sine',48,30,t,dur*0.7,0.5*g,0.05)}
 function storm(t,a,h,r,g=1){wnd(t,a,h,r,0.9*g,'bandpass',500,800,0.8,{am:[0.9,0.4],fl:[0.4,700],pr:[0.5,0.6]});wnd(t,a,h,r,0.35*g,'bandpass',900,1300,9,{fl:[0.3,400],am:[0.7,0.5],pan:-0.3});wnd(t,a,h,r,0.5*g,'lowpass',300,200,0.7)}
 const S={
  // ===== layer 1: UI and preparation =====
  whum(t){osc('sine',70,42,t,0.18,0.85,0.003);noise(t,0.12,0.3,'lowpass',300,80,0.7,0.002);osc('sine',62,38,t+0.24,0.24,0.65,0.003);noise(t+0.24,0.14,0.22,'lowpass',260,70,0.7,0.002);
   noise(t,0.9,0.38,'bandpass',7000,350,1.6,0.06);osc('sine',1568,1568,t+0.1,0.7,0.03,0.3)},
  // tick removed: the 4-second timer is silent now
  select(t){noise(t,0.025,0.45,'bandpass',1700,null,2,0.0008);osc('sine',160,70,t,0.07,0.55,0.001);engineRev(t+0.03,[[0,0.2],[0.3,0.95],[0.42,0.85,0.8]],0.9,0.5);noise(t+0.04,0.12,0.15,'bandpass',2600,null,8,0.01)},
  back(t){const d=drive(5);engineRev(t,[[0,0.25],[0.12,1.0],[0.3,0.75,0.85],[0.42,0.5,0.5]],0.6,0.48,d);noise(t,0.4,0.12,'bandpass',1800,null,1,0.02);osc('sine',90,50,t,0.12,0.35,0.002)},
  deny(t){fm(311,1,0.8,t,0.16,0.3,0.002);fm(233,1,0.8,t+0.1,0.22,0.3,0.002);osc('sine',78,60,t,0.2,0.4,0.003);noise(t,0.005,0.1,'highpass',3000,null,0.7,0.0006)},
  // count removed: the clash numbers count up silently
  // chime (spirit points) removed (Ernest)
  success(t){const d=drive(2.4);engineRev(t,[[0,0.4],[0.3,0.95],[0.34,0.7,0.75],[0.65,1.0],[0.69,0.78,0.75],[1.1,1.0],[1.3,0.85,0.4]],0.72,1.3,d);[0.32,0.67].forEach(u=>{noise(t+u,0.02,0.3,'bandpass',1500,null,1.5,0.0008);osc('sine',150,70,t+u,0.06,0.35,0.001)});storm(t,0.3,1.0,0.9,1.9);roll(t+0.7,1.4,1.2)},   // Ernest's final pick: Thunder pull-away revs + howling storm wind + thunder (picker 5 success 3)
  // land (number-land wind) removed (Ernest)
  // ===== layer 2: action =====
  whoosh(t){noise(t,0.42,0.55,'bandpass',420,1900,1.0,0.12);noise(t+0.05,0.3,0.18,'highpass',2800,5500,0.7,0.1);engineVoice(t,0.4,0.15,0.55,0.55);noise(t,0.07,0.12,'bandpass',2600,null,5,0.004)},
  charge(t,a){engineVoice(t,0.46,0.1,0.95,0.7);osc('sine',50,115,t,0.42,0.4,0.3);noise(t,0.42,0.3,'bandpass',380,4600,1.1,0.3);
   if(a===2){noise(t,0.4,0.4,'lowpass',2600,500,0.8,0.25);crackle(t+0.1,0.34,9,0.16,2200,6000);osc('sine',60,40,t+0.36,0.22,0.5,0.01)}
   else{tone('sawtooth',[[0,320],[0.42,3300]],t,0.44,0.07,0.1,null,[2500,6000,3]);osc('sine',2400,5200,t,0.4,0.04,0.12);crackle(t+0.02,0.42,34,0.34,2800,9500,0.7)}},
  blade(t){samp('clinkB',t,1.0,0,0.9);samp('clinkA',t+0.012,1.45,0,0.5);samp('tink',t+0.02,1.25,0,0.35,['highpass',1500]);
   [3100,4200,5600,7400].forEach((f,i)=>osc('sine',f,f*0.99,t+0.01,0.55-i*0.09,0.05,0.001));noise(t,0.12,0.4,'highpass',3000,9000,0.8,0.02);
   noise(t,0.008,0.7,'highpass',1800,null,0.8,0.0005);tone('sawtooth',[[0,6200],[0.12,260]],t,0.14,0.15,0.001,null,[7000,700,3]);
   crackle(t+0.01,0.5,36,0.42,2500,10500,1.7);osc('sine',130,48,t,0.16,0.55,0.002)},
  flame(t){samp('boom',t,0.8,0.6,0.7,['lowpass',1800]);noise(t,0.85,0.7,'lowpass',2400,280,0.8,0.04);noise(t+0.02,0.7,0.4,'bandpass',650,240,0.8,0.03);
   const d=drive(3);tone('sawtooth',[[0,85],[0.7,52]],t,0.75,0.22,0.03,d,[600,160,1]);osc('sine',70,30,t,0.55,0.8,0.005);noise(t,0.5,0.2,'highpass',3000,1600,0.6,0.03);crackle(t+0.1,0.7,24,0.26,3200,7500,1.0)},
  boost(t){osc('sine',95,48,t,0.22,0.5,0.003);const d=drive(2);engineVoice(t,1.0,0.25,1.0,0.8);noise(t,0.95,0.42,'bandpass',300,3800,1.0,0.25);osc('sine',1500,4300,t,0.75,0.04,0.25);noise(t+0.62,0.4,0.28,'highpass',3200,1600,0.7,0.01)},
  // crunch (wood+metal smash) replaced by winBarrel (Ernest)
  thud(t){osc('sine',70,35,t,0.3,0.6,0.003);noise(t,0.2,0.2,'lowpass',500,100,0.7,0.002);[[0.05,0.3,0.12],[0.22,0.22,0.1],[0.38,0.12,0.12],[0.56,0.05,0.16]].forEach(([dt,k,len],i)=>engineRev(t+dt,[[0,k],[len*0.5,k*0.8],[len,k*0.5,0.5]],0.75-i*0.12,len));noise(t+0.62,0.05,0.12,'bandpass',900,null,2,0.002)},   // loss: Ernest's pick, engine stall (picker 3, loss option 3)
  wobble(t){engineRev(t,[[0,0.4],[0.08,0.7],[0.16,0.35,0.8],[0.24,0.66],[0.32,0.38,0.8],[0.4,0.6],[0.52,0.4,0.5]],0.75,0.6);for(let i=0;i<8;i++)samp('tink',t+0.03+i*0.06,0.9+rnd()*0.5,0,0.12,['highpass',2000]);fm(1661,1,0.5,t+0.05,0.5,0.05,0.04);fm(1760,1,0.5,t+0.05,0.5,0.05,0.04)},   // tie: Ernest's pick, unstable rev (picker 3, wobble option 3)
  barrelPulse(t){samp('pulse',t,1,1,0.85,null)},   // B1: clean high A6 beep (Ernest's pick)
  banTell(t){samp('ban_tell',t,1,1,0.8,null)},   // F6 double rev + gear click, then E2 'Yo!' from 0.7 s (F6 -4 dB under the voice), one pre-mixed 1.6 s file   // B1: clean high A6 beep (Ernest's pick) on each red barrel pulse
  horn(t){samp('horn',t,1.04,0.98,0.95,null);samp('horn',t+0.24,0.99,0.93,0.85,null)},
  hit(t){noise(t,0.32,0.28,'bandpass',2800,2200,9,0.012);tone('sawtooth',[[0,1500],[0.3,1180]],t,0.3,0.03,0.012,null,[3000,1800,4]);
   samp('metalA',t,0.92,0,0.9);samp('hit',t,0.82,0,0.8);samp('slam',t,0.72,0,0.7,['lowpass',700]);samp('debris',t+0.07,0.95,0,0.5);samp('tink',t+0.2,1.1,0,0.3);osc('sine',92,34,t,0.4,0.8,0.002)}
 };
 // ===== obstacle WIN sounds (Ernest's picks: picker 6 opt 7, 7 opt 5, 8 opt 5, 9 opt 7, 10 opt 5, 11 opt 2). game.js plays WIN_SND[hazard key] at the win =====
 // tire squeal: narrow noise bands at f, 2f, 3f with pitch jitter and fast amplitude chatter, plus rubber scrub
 function sq(t,a,h,r,f0,f1,peak,o={}){peak*=1.7;const pan=o.pan||0,ch=o.chat||[31,0.35],jit=o.jit||[9,35],q=o.q||22;
  wnd(t,a,h,r,peak,'bandpass',f0,f1,q,{fl:jit,am:ch,pan});wnd(t,a,h,r,peak*0.55,'bandpass',f0*2.02,f1*2.02,q*1.2,{fl:[jit[0]*1.3,jit[1]],am:[ch[0]*1.2,ch[1]],pan});
  wnd(t,a,h,r,peak*0.25,'bandpass',f0*3.05,f1*3.05,q*1.4,{fl:[jit[0]*1.7,jit[1]],am:ch,pan});wnd(t,a*0.7,h,r*0.8,peak*(o.scrub??0.5),'bandpass',900,700,1.1,{am:[17,0.4],pan})}
 function chirp(t,f,g=1,pan=0,len=0.09){sq(t,0.008,len*0.4,len*0.6,f,f*0.9,0.9*g,{pan,q:16,scrub:0.7})}
 function sub(t,f0=62,f1=36,dur=0.35,g=0.7){osc('sine',f0,f1,t,dur,g,0.003)}
 function spray(t,a,h,r,g,f0=2500,f1=4500,o={}){wnd(t,a,h,r,g,'bandpass',f0,f1,0.7,o);wnd(t,a,h,r,g*0.6,'highpass',5000,7000,0.7,o)}
 // metal roller shutter coming down: slat clatter that slows as it unrolls, a rattle band, then the bottom slam
 function shutter(t,dur,g=1,pan=0){const d=panner(pan);let tt=t,i=0;
  while(tt<t+dur){const k=(tt-t)/dur;samp(i%3===0?'msheet3':(i%3===1?'msheet6':'mbfall1'),tt,1.25-0.35*k+rnd()*0.1,0,g*0.22*(0.6+rnd()*0.4),['highpass',900],d);tt+=0.028+0.03*k+rnd()*0.012;i++}
  wnd(t,0.05,dur-0.1,0.1,0.35*g,'bandpass',1500,900,1.5,{am:[24,0.6],dest:d});wnd(t,0.05,dur-0.1,0.1,0.25*g,'lowpass',350,250,0.8,{am:[12,0.4],dest:d});
  samp('mslam',t+dur,0.85,0,0.8*g,null,d);samp('mclose',t+dur+0.01,0.9,0,0.4*g,null,d);osc('sine',90,45,t+dur,0.25,0.45*g,0.002,d)}
 // indistinct crowd walla (CC0 crowd recording, layered and band-limited so no words come through)
 function walla(t,name,dur,g){const b=BUF[name];if(!b)return;t=Math.max(t,ctx.currentTime);const s=ctx.createBufferSource();s.buffer=b;const gg=ctx.createGain();ahr(gg,t,0.25,Math.max(0.1,dur-0.85),0.6,g);s.connect(gg);gg.connect(panner(0));s.start(t);s.stop(t+dur+0.05)}   // via a centre panner, as in the picker (keeps the same level)
 Object.assign(S,{
  winCorner(t){sq(t,0.08,0.75,0.25,1250,1050,0.85,{jit:[5,70],chat:[33,0.45]});chirp(t+1.05,1650,1.1,0.2,0.1);engineRev(t,[[0,0.7],[0.9,0.8],[1.05,0.6,0.7],[1.35,1.0],[1.6,0.85,0.5]],0.65,1.6,drive(2))},   // long drift + exit chirp and rev
  winBarrel(t){samp('wqimp',t,0.9,0,0.9);samp('wimp25',t+0.07,1,0,0.8);sub(t,64,34,0.3,0.6);[[0.22,-0.6],[0.34,0.5],[0.47,-0.3],[0.62,0.6]].forEach(([d,p],i)=>samp('wbreak3',t+d,1.1+i*0.05,0,0.5-i*0.08,null,panner(p)))},   // smash + staves bouncing L/R
  winCones(t){samp('rmeat1',t,1,0,0.9,null,panner(-0.5));samp('rmeat2',t+0.09,0.95,0,0.9,null,panner(0.5));samp('rhit7',t+0.02,1,0,0.5);sub(t,85,48,0.18,0.45)},   // double cone hit L/R
  winPuddle(t){samp('wsp1',t,1,0,0.9,null,panner(-0.5));samp('spl7',t+0.08,1.05,0,0.8,null,panner(0.5));spray(t,0.06,0.4,0.4,0.5,2500,4500,{pr:[1.2,0.8]})},   // pass-by spray L to R
  winShop(t){walla(t-0.1,'wallaB',3.2,0.6);shutter(t,0.9,0.8,-0.7);shutter(t+0.2,1.0,0.8,0);shutter(t+0.4,1.0,0.8,0.7)},   // row of three shutters + crowd
  winShove(t){samp('chood',t,0.85,0,1.0);samp('cmh2',t+0.005,0.9,0,0.5);sub(t,60,32,0.35,0.8)}   // heavy body-panel thud

 });
 // ===== proto7: second-half specials (modern, recorded-feel; Aoi's carry the electric crackle, Ryo's are fire) + the level crossing =====
 function airWhip(t,pan,g=1,f0=700,f1=3200){wnd(t,0.03,0.04,0.16,0.55*g,'bandpass',f0,f1,1.6,{pan});wnd(t+0.01,0.02,0.03,0.1,0.25*g,'highpass',4200,7800,0.8,{pan})}
 function roar(t,a,h,r,g=1,f0=900,f1=400){wnd(t,a,h,r,0.75*g,'lowpass',f0,f1,0.7,{am:[11,0.25]});wnd(t,a,h,r,0.3*g,'bandpass',f0*0.6,f1*0.6,1.2,{fl:[7,300]})}
 function hiss(t,a,h,r,g=1,f0=6000,f1=3500){wnd(t,a,h,r,0.6*g,'highpass',f0,f1,0.7,{am:[23,0.3]});wnd(t,a,h,r,0.35*g,'bandpass',f0*0.6,f1*0.7,0.9)}
 function zap(t,dur,g=1,pan=0){const d=panner(pan);fm(110,3.01,9,t,dur,0.12*g,0.002,d);crackle(t,dur,Math.round(30*dur/0.4),0.32*g,2600,9800,1.4);noise(t,0.006,0.6*g,'highpass',2200,null,0.8,0.0004,d)}
 Object.assign(S,{
  spBladeSlalom(t){[[0,-0.6],[0.17,0.6],[0.34,-0.5]].forEach(([d,p],i)=>{airWhip(t+d,p,1-i*0.1);samp(i%2?'clinkA':'clinkB',t+d+0.02,1.2+i*0.1,0,0.4,['highpass',1800],panner(p));crackle(t+d,0.12,10,0.26,3000,9500,1.5)});zap(t+0.5,0.28,0.8);sub(t+0.55,90,50,0.18,0.4)},
  spNeedleThread(t){wnd(t,0.05,0.35,0.25,0.5,'bandpass',4200,9200,9,{pr:[1.6,0.7]});airWhip(t+0.05,-0.3,0.7,1200,5200);samp('tink',t+0.5,1.6,0,0.45,['highpass',2500]);samp('clinkA',t+0.62,1.7,0,0.35,['highpass',2500]);crackle(t,0.65,26,0.28,3500,10500,1.1);osc('sine',5200,5150,t+0.6,0.4,0.03,0.002)},
  spLightningSlip(t){noise(t+0.02,0.03,0.9,'highpass',900,null,0.7,0.0005);noise(t+0.02,0.25,0.5,'bandpass',2600,700,0.8,0.002);zap(t,0.5,1.1);roll(t+0.12,1.0,0.6);engineRev(t,[[0,0.4],[0.25,1.0],[0.7,0.9,0.8]],0.6,0.85,drive(2));wnd(t+0.1,0.05,0.4,0.4,0.4,'bandpass',600,3000,1,{pr:[1,0.7]})},
  spStormSkim(t){storm(t,0.12,0.5,0.6,0.9);spray(t+0.25,0.05,0.5,0.45,0.55,2200,5200,{pr:[1.3,0.8]});samp('wsp1',t+0.5,1.15,0,0.55);crackle(t,0.7,22,0.24,2800,9000,1.2)},
  spThunderGuard(t){zap(t,0.35,1.0);samp('chood',t+0.48,0.95,0,0.9);samp('cmh2',t+0.485,1.05,0,0.45);sub(t+0.48,58,30,0.4,0.8);noise(t+0.48,0.03,0.7,'highpass',1500,null,0.8,0.0005);crackle(t+0.48,0.4,30,0.36,2500,9800,1.8);roll(t+0.55,0.8,0.45)},
  spFlamePlow(t){samp('boom',t,1.0,0.7,0.6,['lowpass',1500]);roar(t,0.05,0.7,0.4,1.0,1400,500);crackle(t+0.1,0.8,26,0.22,2600,7000,1.0);engineRev(t,[[0,0.5],[0.3,0.95],[0.8,0.8,0.7]],0.6,0.95,drive(3))},
  spFlameDash(t){osc('sine',85,40,t,0.3,0.6,0.003);engineRev(t,[[0,0.35],[0.2,1.0],[0.9,1.0,0.9]],0.75,1.05,drive(2.5));roar(t+0.05,0.12,0.6,0.45,1.1,700,2200);samp('boom',t+0.06,0.75,0.6,0.55,['lowpass',1200]);crackle(t+0.1,0.9,30,0.24,2500,7200,1.0);noise(t+0.7,0.4,0.25,'highpass',3200,1500,0.7,0.01)},
  spSteamBurst(t){samp('boom',t,1.1,0.9,0.4,['lowpass',900]);hiss(t+0.05,0.04,0.55,0.9,1.1);samp('wsp1',t+0.45,0.85,0,0.7);samp('spl7',t+0.52,0.9,0,0.6);hiss(t+0.5,0.02,0.2,0.7,0.8,8000,4000);crackle(t,0.4,14,0.18,2400,6000,1.0)},
  spFlameVault(t){engineRev(t,[[0,0.4],[0.12,1.0],[0.6,0.6,0.5]],0.7,0.7,drive(2.5));samp('boom',t+0.1,0.9,0.7,0.5,['lowpass',1300]);roar(t+0.1,0.05,0.35,0.3,0.8,1200,600);wnd(t+0.15,0.1,0.35,0.15,0.4,'bandpass',800,1800,1,{pan:0});samp('chood',t+0.68,0.7,0,0.7);sub(t+0.68,70,36,0.3,0.7);crackle(t+0.15,0.8,20,0.22,2600,7000,1.0)},
  spFlameShoulder(t){roar(t,0.04,0.35,0.3,0.9,1600,700);samp('chood',t+0.47,0.8,0,1.0);samp('cmh2',t+0.475,0.85,0,0.5);sub(t+0.47,55,30,0.4,0.85);samp('boom',t+0.47,1.2,1.0,0.35,['lowpass',1600]);crackle(t+0.45,0.6,24,0.26,2500,7000,1.3)},
  // Japanese level-crossing bell: one electronic strike (inharmonic partials, short ring), called every ~0.48 s by the game
  xbell(t){const d=panner(0.35);[[750,0.22],[1890,0.1],[2980,0.06],[4210,0.03]].forEach(([f,g])=>osc('sine',f,f*0.995,t,0.34,g,0.002,d));noise(t,0.01,0.12,'bandpass',3000,null,2,0.0005,d)},
  // a 4-car local passing right to left: rumble swell, paired wheel clacks over the joints, flange squeal, pass-by pan
  train(t){const T=3.2,p=ctx.createStereoPanner();p.pan.setValueAtTime(0.85,t);p.pan.linearRampToValueAtTime(-0.85,t+T);p.connect(OUT);
   wnd(t,0.8,1.4,1.0,0.9,'lowpass',260,180,0.7,{dest:p,am:[6,0.2]});wnd(t,0.9,1.2,1.1,0.35,'bandpass',900,600,1.2,{dest:p,am:[3,0.4]});
   for(let i=0;i<16;i++){const tt=t+0.35+i*0.18+(i%2?0.06:0);samp('metalA',tt,0.42,0,0.22,['lowpass',900],p);osc('sine',70,45,tt,0.08,0.25,0.002,p)}
   wnd(t+1.0,0.3,0.6,0.6,0.12,'bandpass',3400,3100,30,{dest:p,fl:[4,40]})}
 });
 const UI=['whum','back','select','deny'];   // success is now an engine + storm sound, so it rides the action bus
 // per-sound level trim and reverb send (set by measuring each sound in isolation: tools/measure.mjs)
 const TR={back:0.45,whum:1.0,select:1.0,deny:1.1,success:1.0,whoosh:1.6,charge:0.85,blade:1.15,flame:0.85,boost:0.9,winCorner:1,winBarrel:1,winCones:1,winPuddle:1,winShop:1,winShove:1,spBladeSlalom:1,spNeedleThread:1,spLightningSlip:1,spStormSkim:1,spThunderGuard:1,spFlamePlow:1,spFlameDash:1,spSteamBurst:1,spFlameVault:1,spFlameShoulder:1,xbell:0.7,train:0.9,thud:1.05,wobble:1.0,horn:0.75,hit:0.85};
 const SEND={back:0.05,whum:0.4,select:0.06,deny:0.14,success:0.25,whoosh:0.05,charge:0.12,blade:0.28,flame:0.14,boost:0.06,winCorner:0.08,winBarrel:0.08,winCones:0.08,winPuddle:0.08,winShop:0.15,winShove:0.08,spBladeSlalom:0.2,spNeedleThread:0.2,spLightningSlip:0.2,spStormSkim:0.2,spThunderGuard:0.2,spFlamePlow:0.1,spFlameDash:0.1,spSteamBurst:0.1,spFlameVault:0.1,spFlameShoulder:0.1,xbell:0.18,train:0.05,thud:0.08,wobble:0.15,horn:0.12,hit:0.08};
 const DUCK={whum:[0.45,1.0],select:[0.62,0.45],back:[0.62,0.45],deny:[0.65,0.3],success:[0.55,0.9]};
 const RELEASE={whoosh:1,charge:1,back:1};
 // one instance at a time: a new success fades the previous one out (clashes close together)
 const MONO={success:0.15},LAST={};
 function voice(name,t,a){const f=S[name];if(!f)return;const g=ctx.createGain();g.gain.value=TR[name]||1;g.connect(UI.indexOf(name)>=0?uiBus:actBus);
  const s=ctx.createGain();s.gain.value=SEND[name]||0;g.connect(s);s.connect(verbIn);OUT=g;
  if(MONO[name]){const p=LAST[name];if(p&&p.ctx===ctx){p.g.gain.cancelScheduledValues(t);p.g.gain.setValueAtTime(p.v,t);p.g.gain.linearRampToValueAtTime(0.0001,t+MONO[name])}LAST[name]={g,ctx,v:g.gain.value}}
  if(name==='whum')slowTo(t,600,0.15);if(RELEASE[name])slowOff(t);if(DUCK[name])duckAt(t,DUCK[name][0],DUCK[name][1]);
  f(t,a||0)}
 const LZ={};function lazy(name,url){if(!ctx||(BUF[name]&&bufCtx===ctx)||LZ[name]===ctx)return;const c=ctx;LZ[name]=c;try{fetch(url).then(r=>r.arrayBuffer()).then(ab=>{const ok=b=>{if(b&&ctx===c)BUF[name]=b},no=()=>{if(LZ[name]===c)LZ[name]=null};const p=c.decodeAudioData(ab,ok,no);if(p&&p.then)p.then(ok,no)}).catch(()=>{if(LZ[name]===c)LZ[name]=null})}catch(e){LZ[name]=null}}   // lazy sounds: fetched + decoded the first time a barrel is coming, not at page load
 function play(name,delay=0,arg=0){if(!AC)return;ensure();if(!ctx||muted)return;if(ctx.state!=='running')return;voice(name,now()+0.005+delay,arg)}
 function engine(v,on){if(!AC)return;if(!ctx||ctx.state!=='running')return;startRoad();setRoad(v,on,now())}
 function setMuted(m){muted=m;try{localStorage.setItem('bf_mute',m?'1':'0')}catch(e){}if(masterIn)masterIn.gain.setTargetAtTime(m?0:0.9,ctx.currentTime,0.02)}
 // offline renderer (tools/capture.mjs): same graph, events logged by the game
 async function offlineAsync(c,events,dur){muted=false;build(c);await loadBuffers(c);
  const ev=events.filter(e=>e[1]!=='_eng').map(([t,n,d,a])=>[Math.max(0.001,t+d),n,a]).sort((x,y)=>x[0]-y[0]);
  eng=null;const E=buildEngine(roadBus);const ws=c.createBufferSource();ws.buffer=noiseBuf;ws.loop=true;const wf=c.createBiquadFilter();wf.type='bandpass';wf.Q.value=0.6;const wgn=c.createGain();wgn.gain.value=0;ws.connect(wf);wf.connect(wgn);wgn.connect(roadBus);
  const hs=c.createBufferSource();hs.buffer=noiseBuf;hs.loop=true;const hf=c.createBiquadFilter();hf.type='highpass';hf.frequency.value=3200;const hg=c.createGain();hg.gain.value=0;hs.connect(hf);hf.connect(hg);hg.connect(roadBus);E.start(0);ws.start(0);hs.start(0,0.9);eng={E,wf,wgn,hg};
  for(const e of events){if(e[1]==='_eng')setRoad(e[2],!!e[3],e[0])}
  for(const [t,n,a] of ev)voice(n,t,a)}
 function offline(c,events,dur){return offlineAsync(c,events,dur)}
 function trim(o){Object.assign(TR,o)}
 // one-shot test hook (tools/measure.mjs)
 function renderOne(c,name,arg){return offlineAsync(c,[[0.05,name,0,arg||0]],1)}
 function dispose(){try{if(eng){const t=ctx.currentTime;eng.E.stop(t+0.06);try{eng.ws.stop(t+0.06)}catch(e){}try{eng.hs.stop(t+0.06)}catch(e){}eng=null}if(masterIn){masterIn.gain.setTargetAtTime(0,ctx.currentTime,0.015);const m=masterIn,k=clip;setTimeout(()=>{try{k.disconnect();m.disconnect()}catch(e){}},120)}}catch(e){}}
 window.SFX={lazy,dispose,offline,offlineAsync,renderOne,unlock,play,engine,trim,TR,toggle(){setMuted(!muted);if(!muted)play('select');return muted},get muted(){return muted},get ready(){return !!ctx&&ctx.state==='running'},names:Object.keys(S)}
})();
