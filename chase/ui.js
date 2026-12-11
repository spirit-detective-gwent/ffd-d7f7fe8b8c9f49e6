/* Chase UI (v6.5.85 chase-build): sleek glass HUD. DOM + CSS only for everything screen-anchored (top bar, tags, hint chip, SP pops,
   choice cards, clash banner). No rAF loop of its own: the game calls CUI.* from its frame and every call is a no-op unless a value changed.
   Motion = one-shot CSS transform animations / transitions (slide-and-snap), no fades, no flashes. Font: Barlow Condensed (SIL OFL 1.1, ui/OFL.txt). */
(function(){
const ACC={aoi:'#5ff2c8',ryo:'#ff4d5e',ban:'#a77bff',good:'#5ff2c8',bad:'#ff4d5e',warn:'#ffb347',info:'#9fb0d0'};
const V='?v=mb10';
const IS=(n,a,b,c)=>`image-set(url(ui/${n}_${a}.webp${V}) 1x,url(ui/${n}_${b}.webp${V}) 2x,url(ui/${n}_${c}.webp${V}) 3x)`;
const css=`
@font-face{font-family:'BarlowC';font-style:italic;font-weight:800;src:url(ui/barlow-cond-ExtraBoldItalic.woff2${V}) format('woff2');font-display:block}
@font-face{font-family:'BarlowC';font-style:normal;font-weight:700;src:url(ui/barlow-cond-Bold.woff2${V}) format('woff2');font-display:block}
@font-face{font-family:'BarlowC';font-style:normal;font-weight:600;src:url(ui/barlow-cond-SemiBold.woff2${V}) format('woff2');font-display:block}
#cui,#cui *{box-sizing:border-box;margin:0;padding:0}
#cui{position:fixed;left:0;top:0;width:390px;height:844px;transform-origin:0 0;pointer-events:none;font-family:'BarlowC','Arial Narrow',sans-serif;font-weight:700;color:#eef2fa;overflow:hidden;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;contain:layout paint size}
#cui .w{position:absolute}
#cui .blur{position:absolute;left:0;top:0;background:linear-gradient(180deg,rgba(24,31,50,.82),rgba(8,11,20,.82))}
#cui .sv{position:absolute;left:0;top:0;overflow:visible}
#cui .sv polygon{fill:none;stroke:var(--acc);stroke-width:1.5}
#cui .sv line{stroke:rgba(255,255,255,.14);stroke-width:1}
#cui .c{position:absolute;inset:0}
#cui .glow{filter:drop-shadow(0 0 4px var(--glow))}
#cui .plate{top:6px;width:120px;height:46px;transition:transform .22s cubic-bezier(.2,1.5,.4,1)}
#cui .plate.aoi{left:6px;--acc:${ACC.aoi};--glow:rgba(95,242,200,.45);--bar:${ACC.aoi}}
#cui .plate.ryo{left:264px;--acc:${ACC.ryo};--glow:rgba(255,77,94,.45);--bar:${ACC.ryo}}
#cui .plate.on{transform:translateY(-1px)}
#cui .plate.off{transform:translateY(2px);--acc:#56607a;--glow:rgba(0,0,0,0)}
#cui .plate.off .c{opacity:.78}
#cui .plate.off .nm{color:#9aa5bf !important}
#cui .hd{position:absolute;top:5px;width:38px;height:36px;background:var(--acc);clip-path:polygon(5px 0,100% 0,calc(100% - 5px) 100%,0 100%)}
#cui .hd>b{position:absolute;inset:1px;clip-path:polygon(5px 0,100% 0,calc(100% - 5px) 100%,0 100%);background:#18202f center/cover no-repeat}
#cui .aoi .hd{left:7px}#cui .ryo .hd{right:7px}
#cui .aoi .hd>b{background-image:url(ui/face_aoi_120.webp${V});background-image:-webkit-image-set(url(ui/face_aoi_40.webp${V}) 1x,url(ui/face_aoi_80.webp${V}) 2x,url(ui/face_aoi_120.webp${V}) 3x);background-image:${IS('face_aoi',40,80,120)}}
#cui .ryo .hd>b{background-image:url(ui/face_ryo_120.webp${V});background-image:-webkit-image-set(url(ui/face_ryo_40.webp${V}) 1x,url(ui/face_ryo_80.webp${V}) 2x,url(ui/face_ryo_120.webp${V}) 3x);background-image:${IS('face_ryo',40,80,120)}}
#cui .nm{position:absolute;top:3px;font-weight:800;font-style:italic;font-size:19px;letter-spacing:.5px;line-height:20px}
#cui .aoi .nm{left:51px;color:${ACC.aoi}}#cui .ryo .nm{right:51px;color:#ff7684;text-align:right}
#cui .sp{position:absolute;top:26px;height:4px;width:52px;background:#0b0f1a;clip-path:polygon(3px 0,100% 0,calc(100% - 3px) 100%,0 100%)}
#cui .sp>b{position:absolute;left:0;top:0;bottom:0;width:52px;background:var(--bar);transform-origin:left center}
#cui .ryo .sp>b{transform-origin:right center}
#cui .aoi .sp{left:51px}#cui .ryo .sp{right:51px}
#cui .spn{position:absolute;top:31px;font-weight:600;font-size:10px;line-height:11px;color:#b7c0d6;letter-spacing:.6px}
#cui .aoi .spn{left:51px}#cui .ryo .spn{right:51px}
#cui .pips{position:absolute;display:flex;gap:2px;top:8px}
#cui .aoi .pips{left:90px}#cui .ryo .pips{right:90px}
#cui .pips s{display:block;width:6px;height:6px;transform:rotate(45deg) scale(.85);background:#46516c}
#cui .pips s.f{background:var(--bar)}
#cui .gap{left:116px;top:6px;width:158px;height:46px;--acc:#5ff2c8;--glow:rgba(95,242,200,.35)}
#cui .gl{position:absolute;left:0;right:0;top:3px;text-align:center;font-weight:800;font-style:italic;line-height:20px;font-size:21px;letter-spacing:.5px}
#cui .gl small{font-size:11px;font-weight:700;margin-left:1px;color:#b7c0d6;font-style:normal}
#cui .gl em{font-style:normal;font-size:9.5px;font-weight:600;letter-spacing:1.4px;color:#8f9ab3;margin-right:5px;vertical-align:3px}
#cui .road{position:absolute;left:28px;width:104px;top:31px;height:3px;background:repeating-linear-gradient(90deg,#46506a 0 6px,transparent 6px 10px)}
#cui .road .fl{position:absolute;left:0;top:-1px;height:5px;width:104px;background:var(--acc);box-shadow:0 0 6px var(--acc);transform-origin:left center;transition:transform .25s cubic-bezier(.2,1.2,.4,1)}
#cui .road .dz{position:absolute;right:0;top:-1px;height:5px;width:26px;background:repeating-linear-gradient(135deg,rgba(255,61,77,.8) 0 3px,transparent 3px 6px)}
#cui .ic{position:absolute;left:0;top:-8px;width:18px;height:18px;margin-left:-9px;transition:transform .28s cubic-bezier(.25,1.7,.4,1)}
#cui .ic .ib{position:absolute;inset:0;transition:transform .2s cubic-bezier(.25,1.7,.4,1),filter .2s}
#cui .ic .ib>b{position:absolute;inset:0;border-radius:50%;background:var(--ic)}
#cui .ic .ib>b>u{position:absolute;inset:2px;border-radius:50%;background:#18202f center/cover no-repeat}
#cui .ic.aoi{--ic:${ACC.aoi}}#cui .ic.ryo{--ic:${ACC.ryo}}#cui .ic.ban{--ic:${ACC.ban};width:20px;height:20px;margin-left:-10px;top:-9px;z-index:3}
#cui .ic.aoi u{background-image:${IS('ic_aoi',18,36,54)}}#cui .ic.ryo u{background-image:${IS('ic_ryo',18,36,54)}}
#cui .ic.ban u{background-color:#241a3c;background-size:auto 30px;background-position:center -4px;background-repeat:no-repeat}
#cui .ic.front{z-index:2}#cui .ic.back{z-index:1}
#cui .ic.ban.jump .ib{transform:scale(1.3);filter:drop-shadow(0 0 5px ${ACC.ban})}
#cui .trail{position:absolute;top:-1px;height:3px;width:24px;left:0;background:linear-gradient(90deg,transparent,${ACC.ban});transform-origin:right center;display:none}
#cui .tag{top:58px;height:24px;--acc:var(--tc);--glow:var(--tg);animation:slideAlong var(--d,1.8s) linear both}
#cui .tag .c{display:flex;align-items:center;padding:0 16px 0 18px;font-weight:800;font-style:italic;font-size:16px;letter-spacing:.8px;line-height:24px;white-space:nowrap}
#cui .tag .c:before{content:'';width:5px;height:14px;background:var(--tc);transform:skewX(-20deg);margin-right:8px}
#cui .tag .c b{color:var(--tc);margin-left:6px;letter-spacing:-1px;font-style:italic}
#cui .tag.ban{--tc:${ACC.ban};--tg:rgba(167,123,255,.5)}
#cui .tag.good{--tc:${ACC.good};--tg:rgba(95,242,200,.4)}
#cui .tag.bad{--tc:${ACC.bad};--tg:rgba(255,77,94,.45)}
#cui .tag.warn{--tc:${ACC.warn};--tg:rgba(255,179,71,.4)}
#cui .tag.info{--tc:${ACC.info};--tg:rgba(0,0,0,0)}
@keyframes slideAlong{0%{transform:translateX(300px)}13%{transform:translateX(-8px)}18%{transform:translateX(0)}78%{transform:translateX(0)}100%{transform:translateX(-380px)}}
#cui .wt{left:0;top:0;height:24px}
#cui .wt .tag{position:absolute;left:0;top:0;height:24px;animation:wtIn .22s cubic-bezier(.16,1,.3,1) both}
@keyframes wtIn{from{transform:translateX(70px)}to{transform:none}}
#cui .hint{top:60px;height:20px;right:6px;--acc:#56607a;--glow:rgba(0,0,0,0);animation:hintIn .3s cubic-bezier(.16,1,.3,1) both}
#cui .hint .c{padding:0 14px 0 14px;font-weight:600;font-size:13px;letter-spacing:1.2px;line-height:20px;color:#b7c0d6;white-space:nowrap}
@keyframes hintIn{from{transform:translateX(220px)}to{transform:none}}
#cui .pops{top:58px;display:flex;flex-direction:column;gap:3px}
#cui .pops.l{left:6px;align-items:flex-start}#cui .pops.r{right:6px;align-items:flex-end}
#cui .pops .pp{position:relative;height:18px;--acc:var(--pc);--glow:rgba(0,0,0,0);animation:popL .24s cubic-bezier(.16,1,.3,1) both;animation-delay:var(--dl,0s)}
#cui .pops.r .pp{animation-name:popR}
#cui .pops .pp .c{position:relative;inset:auto;padding:0 12px;font-weight:700;font-size:13px;letter-spacing:1px;line-height:18px;white-space:nowrap;color:#e8eefc}
#cui .pops .pp.big{height:22px}#cui .pops .pp.big .c{font-weight:800;font-style:italic;font-size:17px;line-height:22px;color:var(--pc)}
@keyframes popL{from{transform:translateX(-160px)}to{transform:none}}@keyframes popR{from{transform:translateX(160px)}to{transform:none}}
/* choice cards */
#cui .cards{inset:0}
#cui .pos{position:absolute;left:0;top:0}
#cui .tmr{height:16px}
#cui .tmr .lb{position:absolute;left:0;top:-3px;font-weight:800;font-style:italic;font-size:15px;letter-spacing:1px;color:#eef2fa}
#cui .tmr .tb{position:absolute;left:74px;right:0;top:6px;height:4px;background:#0b0f1a;clip-path:polygon(4px 0,100% 0,calc(100% - 4px) 100%,0 100%)}
#cui .tmr .tb>b{position:absolute;inset:0;background:var(--tcol);transform-origin:left center}
#cui .card{--acc:#7f8cae;--glow:rgba(0,0,0,0)}
#cui .card.l{animation:inL .34s cubic-bezier(.16,1,.3,1) both}
#cui .card.r{animation:inR .34s cubic-bezier(.16,1,.3,1) .06s both}
#cui .card.sp{--acc:var(--ca);--glow:var(--cg);animation:inL .38s cubic-bezier(.16,1,.3,1) .12s both}
#cui .card.ns{animation:none}
#cui .card.dim{--acc:#56607a;--glow:rgba(0,0,0,0)}
#cui .card.dim .nme,#cui .card.dim .pw{opacity:.62}
#cui .card.shake{animation:shk .28s steps(2) 1}
@keyframes inL{from{transform:translateX(-340px)}to{transform:none}}
@keyframes inR{from{transform:translateX(340px)}to{transform:none}}
@keyframes shk{0%{transform:translateX(0)}25%{transform:translateX(-5px)}50%{transform:translateX(5px)}75%{transform:translateX(-3px)}100%{transform:none}}
#cui .card .nme{position:absolute;left:16px;top:4px;font-weight:800;font-style:italic;font-size:19px;letter-spacing:.6px;line-height:21px;white-space:nowrap}
#cui .card.r .nme{left:26px}
#cui .chip{position:absolute;top:28px;font-weight:700;font-size:10px;letter-spacing:1.2px;padding:0 6px;line-height:13px;height:13px;color:#0b0f1a;background:#9fb0d0;clip-path:polygon(3px 0,100% 0,calc(100% - 3px) 100%,0 100%)}
#cui .pw{position:absolute;right:22px;top:24px;font-weight:800;font-style:italic;font-size:19px;line-height:22px;letter-spacing:.5px;text-align:right;white-space:nowrap}
#cui .card.r .pw{right:12px}
#cui .pw small{font-size:11px;font-weight:700;color:#8f9ab3;margin:0 3px;letter-spacing:1px;font-style:normal}
#cui .pw .lo{color:#ff6a77}#cui .pw .hi{color:#7dffd6}
#cui .card.sp .ico{position:absolute;left:12px;top:13px;width:36px;height:36px;background:var(--ca);clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)}
#cui .card.sp .ico>b{position:absolute;inset:1px;background:#0e1424;clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)}
#cui .card.sp .ico svg{position:absolute;left:6px;top:5px}
#cui .card.sp .nme{left:58px;top:5px;font-size:25px;line-height:27px}
#cui .card.sp .use{position:absolute;left:58px;top:37px;font-weight:700;font-size:13px;letter-spacing:1.2px;color:#b7c0d6;white-space:nowrap}
#cui .card.sp .use b{color:var(--ca);font-weight:800}
#cui .card.sp .use em{font-style:normal;color:#ffd36a;margin-left:8px}
#cui .card.sp .need{position:absolute;right:30px;top:-17px;height:14px;padding:0 10px;font-weight:700;font-size:11px;letter-spacing:1.2px;line-height:14px;color:#0b0f1a;background:#ff6a77;clip-path:polygon(4px 0,100% 0,calc(100% - 4px) 100%,0 100%);white-space:nowrap}
#cui .card.sp .use i{font-style:normal;color:#ff6a77;margin-left:8px}
#cui .card.sp .pw{right:30px;top:8px;font-size:33px;line-height:34px}
#cui .card.sp .pw small{font-size:13px}
#cui .card.sp .nx{position:absolute;right:30px;bottom:4px;font-weight:600;font-size:11px;letter-spacing:1px;color:#8f9ab3;white-space:nowrap}
#cui .card.sp .nx b{color:#cbd4ea;font-weight:700}
#cui .arrow{--acc:#7f8cae;--glow:rgba(0,0,0,0);animation:inL .38s cubic-bezier(.16,1,.3,1) .16s both}
#cui .arrow .c{display:flex;align-items:center;justify-content:center;font-weight:800;font-style:italic;font-size:26px;color:#cbd4ea}
/* clash banner */
#cui .clash{left:30px;top:130px;width:330px;height:70px;--acc:var(--cc);--glow:var(--cg);animation:inL .26s cubic-bezier(.16,1,.3,1) both}
#cui .clash .ttl{position:absolute;left:0;right:0;top:3px;text-align:center;font-weight:800;font-style:italic;font-size:15px;letter-spacing:1px;color:#b7c0d6}
#cui .clash .nu{position:absolute;top:18px;font-weight:800;font-style:italic;font-size:42px;line-height:46px;letter-spacing:1px}
#cui .clash .a{left:38px;color:#7dffd6}#cui .clash .b{right:38px;color:#ff8f9a;text-align:right}
#cui .clash .a.lose,#cui .clash .b.lose{opacity:.55}
#cui .clash .vs{position:absolute;left:0;right:0;top:30px;text-align:center;font-weight:800;font-style:italic;font-size:17px;color:#8f9ab3;letter-spacing:1px}
#cui .clash .lab{position:absolute;bottom:4px;font-weight:700;font-size:11px;letter-spacing:1.4px;color:#8f9ab3}
#cui .clash .la{left:40px}#cui .clash .lb2{right:40px}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const POLY={L:(w,h)=>[[0,0],[w,0],[w-14,h],[0,h]],R:(w,h)=>[[14,0],[w,0],[w,h],[0,h]],P:(w,h)=>[[14,0],[w,0],[w-14,h],[0,h]],T:(w,h)=>[[10,0],[w,0],[w-10,h],[0,h]],S:(w,h)=>[[0,0],[w,0],[w-20,h],[0,h]],A:(w,h)=>[[8,0],[w,0],[w-8,h],[0,h]]};
const shp=(k,w,h)=>{const pts=POLY[k](w,h),pp=pts.map(p=>p.join(',')).join(' '),cp='polygon('+pts.map(p=>p[0]+'px '+p[1]+'px').join(',')+')';return `<div class="blur" style="width:${w}px;height:${h}px;clip-path:${cp}"></div><svg class="sv" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polygon points="${pp}"/><line x1="${pts[0][0]+3}" y1="1.5" x2="${pts[1][0]-3}" y2="1.5"/></svg>`};
const mc=document.createElement('canvas').getContext('2d');
const SVG={blade:'<svg width="24" height="26" viewBox="0 0 24 26"><path d="M20 2 L22 4 L9 19 L6 20 L5 17 Z" fill="#5ff2c8"/><path d="M4 18 L8 22 L5 25 L1 21 Z" fill="#cbd4ea"/></svg>',flame:'<svg width="24" height="26" viewBox="0 0 24 26"><path d="M12 1 C15 7 21 10 19 18 C18 23 14 25 12 25 C8 25 4 22 5 16 C6 12 9 11 9 6 C11 7 11 4 12 1Z" fill="#ff7a54"/></svg>',car:'<svg width="24" height="26" viewBox="0 0 24 26"><path d="M5 20 V9 Q5 6 8 6 H16 Q19 6 19 9 V20 Z" fill="#ffb347"/><rect x="7" y="9" width="10" height="4" fill="#0e1424"/></svg>',boost:'<svg width="24" height="26" viewBox="0 0 24 26"><path d="M13 1 L5 15 H11 L9 25 L19 10 H13 Z" fill="#ffd36a"/></svg>'};
let root=null,E={},C={};
const $=s=>root.querySelector(s);
const plate=w=>`<div class="w plate ${w} glow" data-w="${w}">${shp(w==='aoi'?'L':'R',120,46)}<div class="c"><div class="hd"><b></b></div><div class="nm">${w==='aoi'?'AOI':'RYO'}</div><div class="sp"><b data-sp="${w}"></b></div><div class="spn" data-spn="${w}"></div><div class="pips" data-pips="${w}"><s></s><s></s><s></s></div></div></div>`;
const CUI=window.CUI={};
CUI.init=function(){if(root)return;root=document.createElement('div');root.id='cui';
 root.innerHTML=plate('aoi')+plate('ryo')+`<div class="w gap glow" id="cgap">${shp('P',158,46)}<div class="c"><div class="gl"><em>GAP</em><span id="cgn">--</span><small>m</small></div>
 <div class="road"><div class="fl" id="cfl"></div><div class="dz"></div><div class="ic aoi back" id="cia"><div class="ib"><b><u></u></b></div></div><div class="ic ryo back" id="cir"><div class="ib"><b><u></u></b></div></div><div class="trail" id="ctr"></div><div class="ic ban" id="cib"><div class="ib"><b><u id="cbu"></u></b></div></div></div></div></div>
 <div id="cwt"></div><div id="ctag"></div><div id="chint"></div><div id="cpops"></div><div class="w cards" id="ccards"></div><div id="cclash"></div>`;
 document.body.appendChild(root);E.tag=$('#ctag');E.wt=$('#cwt');E.hint=$('#chint');E.pops=$('#cpops');E.cards=$('#ccards');E.clash=$('#cclash');E.gn=$('#cgn');E.fl=$('#cfl');E.ia=$('#cia');E.ir=$('#cir');E.ib=$('#cib');E.tr=$('#ctr');E.gap=$('#cgap')};
CUI.fit=function(rect,k){if(!root)return;root.style.left=rect.left+'px';root.style.top=rect.top+'px';root.style.transform='scale('+k+')'};
CUI.banIcon=function(url){if(root&&url&&!C.banImg){C.banImg=1;$('#cbu').style.backgroundImage='url('+url+')'}};
CUI.show=function(on){if(root&&C.on!==on){C.on=on;root.style.display=on?'':'none'}};
const setT=(el,k,v)=>{if(C[k]!==v){C[k]=v;el.style.transform=v}};
/* top bar: d={act,gap,lock,lost,spA,spR,max,fa,fr,bsp} */
CUI.hud=function(d){if(!root)return;
 const key=[d.act,Math.round(d.gap),d.lock?1:0,Math.round(d.spA*10),Math.round(d.spR*10),d.fa,d.fr,d.bsp?1:0,Math.round(Math.min(1,(d.lock?d.gap:40)/d.lost)*104)].join('|');
 if(C.hk===key)return;C.hk=key;
 for(const w of['aoi','ryo']){if(C.act!==d.act){const p=$('.plate.'+w);p.classList.toggle('on',d.act===w);p.classList.toggle('off',d.act!==w)}
  const sp=w==='aoi'?d.spA:d.spR,f=w==='aoi'?d.fa:d.fr;
  setT($(`[data-sp=${w}]`),'sp'+w,'scaleX('+Math.max(0,Math.min(1,sp/d.max)).toFixed(3)+')');
  const t='SP '+Math.floor(sp)+'/'+d.max;if(C['t'+w]!==t){C['t'+w]=t;$(`[data-spn=${w}]`).textContent=t}
  if(C['f'+w]!==f){C['f'+w]=f;[...$(`[data-pips=${w}]`).children].forEach((s,i)=>s.classList.toggle('f',i<f))}}
 C.act=d.act;
 const g=d.gap,fr=Math.min(1,(d.lock?g:40)/d.lost),col=g>75?'#ff4d5e':g>50?'#ffb347':'#5ff2c8',px=Math.round(104*fr);
 if(C.col!==col){C.col=col;E.gap.style.setProperty('--acc',col);E.gap.style.setProperty('--glow',g>75?'rgba(255,77,94,.5)':g>50?'rgba(255,179,71,.45)':'rgba(95,242,200,.35)');E.gn.style.color=col}
 const gt=d.lock?String(Math.round(g)):'--';if(C.gt!==gt){C.gt=gt;E.gn.textContent=gt}
 setT(E.fl,'fl','scaleX('+fr.toFixed(3)+')');setT(E.ib,'ib','translateX('+px+'px)');
 if(C.jmp!==!!d.bsp){C.jmp=!!d.bsp;E.ib.classList.toggle('jump',!!d.bsp);E.tr.style.display=d.bsp?'block':'none'}
 if(d.bsp)setT(E.tr,'tr','translateX('+(px-30)+'px)');
 const lead=d.act;if(C.lead!==lead){C.lead=lead;setT(E.ia,'ia','translateX('+(lead==='aoi'?15:3)+'px)');setT(E.ir,'ir','translateX('+(lead==='ryo'?15:3)+'px)');E.ia.className='ic aoi '+(lead==='aoi'?'front':'back');E.ir.className='ic ryo '+(lead==='ryo'?'front':'back')}};
/* one slide-along tag at a time. key identifies the tag (restarts the slide when it changes); text null clears */
CUI.tag=function(key,text,kind,dur){if(!root)return;if(C.tk===key)return;C.tk=key;
 if(!text){E.tag.innerHTML='';return}
 mc.font="italic 800 16px BarlowC,'Arial Narrow'";const w=Math.ceil(mc.measureText(text.toUpperCase()).width)+62;
 E.tag.innerHTML=`<div class="w tag ${kind} glow" style="width:${w}px;left:${Math.round(195-w/2)}px;--d:${dur}s">${shp('T',w,24)}<div class="c">${text}<b>&raquo;&raquo;</b></div></div>`};
CUI.hint=function(text){if(!root)return;if(C.hn===text)return;C.hn=text;
 if(!text){E.hint.innerHTML='';return}
 mc.font="600 13px BarlowC,'Arial Narrow'";const w=Math.ceil(mc.measureText(text).width)+28+text.length*1.2;
 E.hint.innerHTML=`<div class="w hint" style="width:${w}px">${shp('T',w,20)}<div class="c">${text}</div></div>`};
CUI.pops=function(P){if(!root)return;const id=P||null;if(C.pp===id)return;C.pp=id;
 if(!P){E.pops.innerHTML='';return}
 const left=P.ch==='aoi',pc=left?ACC.aoi:ACC.ryo;let h='';
 P.lines.forEach((ln,i)=>{const t=ln[1]===null?ln[0]:ln[0]+' +'+ln[1];mc.font="700 13px BarlowC";const w=Math.ceil(mc.measureText(t).width)+28+t.length;h+=`<div class="pp" style="--pc:${pc};--dl:${(0.07*i).toFixed(2)}s;width:${w}px">${shp('T',w,18)}<div class="c">${t}</div></div>`});
 const t='SPIRIT +'+P.total;mc.font="italic 800 17px BarlowC";const w=Math.ceil(mc.measureText(t).width)+30+t.length;h+=`<div class="pp big" style="--pc:${pc};--dl:${(0.07*P.lines.length+0.03).toFixed(2)}s;width:${w}px">${shp('T',w,22)}<div class="c">${t}</div></div>`;
 E.pops.innerHTML=`<div class="w pops ${left?'l':'r'}">${h}</div>`};
const pwH=(v,H)=>`<span class="${v>=H?'hi':'lo'}">${v}</span><small>VS</small>${H}`;
const POSW=(r,inner)=>`<div class="pos" data-r="${r}" style="transform:translate(${r.x}px,${r.y}px)">${inner}</div>`;
/* world-anchored tags (BARREL! / CAR AHEAD!): list of {k,text,x,y,kind}; x = centre, y = top (design px). Moved with one transform write per change */
const WT={};
CUI.wtags=function(list){if(!root)return;const seen={};
 for(const t of list){seen[t.k]=1;let o=WT[t.k];
  if(!o||o.text!==t.text||o.kind!==t.kind){if(o)o.el.remove();mc.font="italic 800 16px BarlowC,'Arial Narrow'";const w=Math.ceil(mc.measureText(t.text.toUpperCase()).width)+62;
   const el=document.createElement('div');el.className='w wt';el.style.width=w+'px';el.innerHTML=`<div class="tag ${t.kind} glow" style="width:${w}px">${shp('T',w,24)}<div class="c">${t.text}<b>&raquo;&raquo;</b></div></div>`;E.wt.appendChild(el);o=WT[t.k]={el,w,text:t.text,kind:t.kind,tx:''}}
  const x=Math.round(Math.max(o.w/2+4,Math.min(386-o.w/2,t.x))-o.w/2),y=Math.round(t.y),tr='translate('+x+'px,'+y+'px)';if(o.tx!==tr){o.tx=tr;o.el.style.transform=tr}}
 for(const k in WT)if(!seen[k]){WT[k].el.remove();delete WT[k]}};
/* choice cards. d=null hides. d={id,kind,lead,H,n:[{name,pw}],s:{name,pw,cost,el,can,need},nx,multi,rects,tf,warn}; rects = the real hit rects (cards sit exactly on the tap areas) */
CUI.cards=function(d){if(!root)return;
 if(!d){if(C.cid!==null){C.cid=null;E.cards.innerHTML='';C.ck=null}return}
 const R=d.rects,col=d.lead==='aoi'?{c:ACC.aoi,g:'rgba(95,242,200,.4)'}:{c:ACC.ryo,g:'rgba(255,77,94,.4)'};
 const boost=d.kind==='boost',tcol=boost?'#ffd36a':col.c;
 const pos=(el,r)=>{const s='translate('+Math.round(r.x)+'px,'+Math.round(r.y)+'px)';if(el.style.transform!==s)el.style.transform=s};
 const rk=[R.left.x,R.left.y,R.right.x,R.car.x,R.car.y].map(Math.round).join(',');
 const spk=[d.s.name,d.s.pw,d.s.cost,d.s.can?1:0,d.nx?d.nx.name:'',d.H,d.s.fl].join('|');
 if(C.cid!==d.id){C.cid=d.id;C.ck=rk;C.spk=spk;const fin=d.s.el==='flame'?'flame':d.s.el==='blade'?'blade':d.kind==='boost'?'boost':'blade';
  const card=(cls,r,w,h,inner,extra='')=>`<div class="pos" data-p="${cls}" style="transform:translate(${Math.round(r.x)}px,${Math.round(r.y)}px)"><div class="w card ${cls} glow" style="width:${w}px;height:${h}px;${extra}">${shp(cls==='l'?'L':cls==='r'?'R':'S',w,h)}<div class="c">${inner}</div></div></div>`;
  let h=`<div class="pos" data-p="t" style="transform:translate(${Math.round(R.left.x)}px,${Math.round(R.left.y-30)}px)"><div class="w tmr" style="width:${Math.round(R.right.x+R.right.w-R.left.x)}px;--tcol:${tcol}"><div class="lb">${boost?'BOOST':'CHOOSE'}</div><div class="tb"><b id="ctb"></b></div></div></div>`;
  h+=card('l',R.left,R.left.w,R.left.h,`<div class="nme">${d.n[0].name}</div><div class="chip" style="left:16px">FREE</div><div class="pw">${pwH(d.n[0].pw,d.H)}</div>`);
  h+=card('r',R.right,R.right.w,R.right.h,`<div class="nme">${d.n[1].name}</div><div class="chip" style="left:26px">FREE</div>${d.auto?'<div class="chip" style="left:61px;background:#ffd36a">AUTO</div>':''}<div class="pw">${pwH(d.n[1].pw,d.H)}</div>`);
  h+=`<div class="pos" data-p="sp" style="transform:translate(${Math.round(R.car.x)}px,${Math.round(R.car.y)}px)"><div class="w card sp glow" id="csp" style="width:${R.car.w}px;height:${R.car.h}px;--ca:${col.c};--cg:${col.g}">${shp('S',R.car.w,R.car.h)}<div class="c" id="cspc"></div></div></div>`;
  if(d.multi){h+=`<div class="pos" data-p="pv" style="transform:translate(${Math.round(R.prev.x)}px,${Math.round(R.prev.y)}px)"><div class="w arrow" style="width:${R.prev.w}px;height:${R.prev.h}px">${shp('A',R.prev.w,R.prev.h)}<div class="c">&lsaquo;</div></div></div><div class="pos" data-p="nx" style="transform:translate(${Math.round(R.next.x)}px,${Math.round(R.next.y)}px)"><div class="w arrow" style="width:${R.next.w}px;height:${R.next.h}px">${shp('A',R.next.w,R.next.h)}<div class="c">&rsaquo;</div></div></div>`}
  E.cards.innerHTML=h;C.svg=SVG[fin];C.fin=fin;C.spk=null;C.sh=0}
 if(C.ck!==rk){C.ck=rk;const q=s=>E.cards.querySelector('[data-p='+s+']');pos(q('t'),{x:R.left.x,y:R.left.y-30});pos(q('l'),R.left);pos(q('r'),R.right);pos(q('sp'),R.car);if(d.multi){pos(q('pv'),R.prev);pos(q('nx'),R.next)}}
 if(C.spk!==spk){const first=C.spk===null;C.spk=spk;const c=$('#cspc'),sp=$('#csp');const fin=d.s.el==='flame'?'flame':d.s.el==='blade'?'blade':C.fin;
  c.innerHTML=`<div class="ico"><b></b>${SVG[fin]}</div><div class="nme">${d.s.name}</div><div class="use">USES <b>${d.s.cost}</b> SP${d.s.fl?'<em>'+d.s.fl+'</em>':''}</div>${d.s.can?'':'<div class="need">NEED '+d.s.need+' MORE SP</div>'}<div class="pw">${pwH(d.s.pw,d.H)}</div>${d.nx?`<div class="nx">NEXT <b>${d.nx.name}</b></div>`:''}`;
  sp.classList.toggle('dim',!d.s.can);if(!first)sp.classList.add('ns')}
 {const tb=$('#ctb');if(tb)setT(tb,'tb','scaleX('+Math.max(0,Math.min(1,d.tf)).toFixed(3)+')')}
 if(d.warn>0&&!C.sh){C.sh=1;const sp=$('#csp');sp.classList.remove('ns');sp.classList.remove('shake');void sp.offsetWidth;sp.classList.add('shake')}else if(d.warn<=0)C.sh=0};
/* clash banner: d=null hides; d={id,title,yl,hl,you,hz,win,done,col} */
CUI.clash=function(d){if(!root)return;
 if(!d){if(C.cl!==null){C.cl=null;E.clash.innerHTML=''}return}
 if(C.cl!==d.id){C.cl=d.id;const c=d.col||ACC.info;E.clash.innerHTML=`<div class="w clash glow" style="--cc:${c};--cg:rgba(0,0,0,.0)">${shp('P',330,70)}<div class="c"><div class="ttl">${d.title}</div><div class="nu a" id="cna">0</div><div class="vs">VS</div><div class="nu b" id="cnb">0</div><div class="lab la">${d.yl}</div><div class="lab lb2">${d.hl}</div></div></div>`;C.na=-1;C.nb=-1;C.wn=null}
 if(C.na!==d.you){C.na=d.you;$('#cna').textContent=d.you}if(C.nb!==d.hz){C.nb=d.hz;$('#cnb').textContent=d.hz}
 const wn=d.done?(d.win?'a':'b'):null;if(C.wn!==wn){C.wn=wn;$('#cna').classList.toggle('lose',wn==='b');$('#cnb').classList.toggle('lose',wn==='a')}};
})();
