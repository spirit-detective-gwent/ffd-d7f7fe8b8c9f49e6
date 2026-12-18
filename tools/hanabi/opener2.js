/* @@OPENER2_BEGIN v6.8 opener v2 (Ernest t4461u-t4476u): the overworld Special opener. One button (the Double Move frame, RYO / AOI halves lit apart, warm gold),
 * live only when that hero's Special is full and an unaware, reachable man is on screen; a faint hero-coloured ring sits under every man it will pull in.
 * Tap: the music drops to a low muffled tone for the whole move, the camera pushes in and trembles while the hero charges, every man on screen rushes in
 * (far men faster, slow-motion rings near the hero), then Ryo: a hard cut to a crimson void, a fast teleporting punch chain with loose, organic fire
 * (curved smears, curling flame licks, deforming shock rings, embers with momentum), a casual walk to the man in the middle, the calm palm and a
 * radial blast that floors every man, a hard cut back to the street. v3 (t4482u-t4486u): upright Chained-Echoes-style charge, only the fist burns.
 * Aoi: the same trigger, then her silhouette ink world with a camera beat per man and an ink-smoke battle start (senko2.js SK.BEAT). No name cards, no move names, no tap skip, ~6 s.
 * The Special is spent; the fight starts with START_SP and every man (both waves) starts down the Special's damage. */
(function () { try {
  var HB = root.FFF_HB2, SK = root.FFF_SK2; if (!HB || !HB.lib || typeof opnFire !== 'function') return; var L = HB.lib;
  var TOK2 = 'op3g', OFK = ['hoodie', 'rider', 'suit', 'sukajan', 'yankii', 'yankiil', 'yankiis', 'kitsune', 'yuhappi', 'nightrun'], CH3 = ['peacoat', 'oilskin', 'mariner']; /* no Ch3 outfit art: those wear the uniform sheet */
  function u(k) { return 'world/' + k + '.webp?v=' + TOK2; }
  IMG.ryo_op2 = u('ryo_op2'); OFK.forEach(function (k) { IMG['of_ryo_' + k + '_op2'] = u('of_ryo_' + k + '_op2'); }); CH3.forEach(function (k) { IMG['of_ryo_' + k + '_op2'] = IMG.ryo_op2; });
  try { if (typeof OF_SH !== 'undefined' && OF_SH.indexOf('op2') < 0) OF_SH.push('op2'); } catch (e0) {}
  var AN = /*@@OP2_AN*/[[[126.4,200.2],[116,165.9],[168.4,202.5],[169.6,168.9],[138.2,102.4],[143.7,155.5]],[[180.7,146.4],[150,169.5],[142.8,209],[139.4,170.7],[163,105.6],[144.9,160]],[[177.4,146.4],[146.8,169.5],[139.5,209],[136.1,170.7],[134.2,104.3],[142.7,160]],[[179.9,212.4],[154.6,183.5],[234.1,158.5],[204,181.3],[188.4,127.1],[166.6,179.4]],[[235.8,177.8],[198.2,170.1],[205.6,157.8],[184.1,187.9],[174.5,127.8],[158.4,181.7]],[[221.6,131.7],[184.8,142.6],[191.4,142.6],[172.9,174.6],[151.1,115],[149.2,171.3]],[[153.1,77.1],[165.4,113.4],[184.2,140.2],[159.7,168],[125.4,106.7],[144,161.2]],[[201.8,157.3],[177.3,185.1],[234.6,149.9],[196.6,154.4],[172.6,122.9],[156.8,176.9]],[[126.4,201.7],[116,166],[168.4,201.7],[169.6,166],[140,98.8],[143.7,154.5]],[[126.4,199.4],[116,165.1],[168.4,201.7],[169.6,168.1],[143.7,98.5],[143.7,154.7]],[[110.4,194],[104.6,162],[168.4,202.2],[169.6,168.5],[143.7,98.9],[143.7,155.1]],[[146.8,201.5],[136.7,164.5],[216.5,162.3],[180.4,173.3],[168.8,111.3],[156.8,166.4]],[[206.7,189.2],[168.8,194.8],[236.7,170.5],[201.2,183.3],[183.8,128.8],[164.8,182]],[[253.8,161.9],[215.6,165.6],[145.5,224.1],[156,187.9],[192.8,133.5],[169.2,185.1]],[[198.6,152.6],[161.4,162],[158.1,203.1],[145.3,166.9],[153.1,99.6],[144,155.5]],[[173.6,199.8],[153.3,167.3],[181.1,195.5],[155.8,166.6],[152.1,100.6],[145.3,156.5]],[[142.5,202.6],[136.1,164.7],[171.6,198.2],[151,165.8],[152.1,98.7],[145.3,154.6]],[[214.5,130],[179.1,144.8],[162.1,203.5],[148.6,167.5],[154.1,100.3],[146.2,156.1]],[[218.4,117.1],[182.6,130.9],[164,205.2],[150.5,169.2],[159,102.5],[147.5,157.7]],[[226.9,289.3],[212.8,253.6],[131.5,230.2],[168.7,221.5],[236.5,215.7],[182.2,232.2]],[[206.4,219.8],[181.1,190.9],[129.4,216.7],[147.2,182.7],[171.7,123],[161.7,179.1]],[[137.1,67.5],[143.9,105.3],[203.3,112.3],[170.7,132.2],[115.7,107.7],[139.7,160]],[[226.6,248.8],[203.1,218.4],[157.7,242.3],[153.3,204.5],[226.8,187.5],[170.2,208.4]],[[147.6,178.8],[111.5,165.6],[198.2,115],[165.5,134.9],[117.6,109.1],[136.2,162.4]],[[227.6,147.2],[189.4,150.9],[217.9,133],[188.6,157.6],[155.1,115.4],[151.8,171.7]]]; /* per frame: [handR, elbowR, handL, elbowL, head, chest] in cell px (384x320) */
  var O2 = root.FFF_OP2 = { on: 0, f: 0, START_SP: 10, R1: 84, R2: 160, SL: [0.15, 0.7, 0.9], VZ: 1.4, TRIG: 1100, RUSHIN: 1050, SHIFT: 150, RUSH: 1050, FIN: 1860, TAIL: 760, HOLD: 950,
    VOID: 'radial-gradient(ellipse at 50% 60%, rgb(74,10,14) 0%, rgb(38,4,8) 55%, rgb(16,2,4) 100%)', HUE: { ryo: '255,150,50', aoi: '120,180,255' }, GOLD: '#ffcf5a' };
  var SPK = ['255,206,110', '255,170,70', '255,120,36', '216,66,18'];
  function now() { return L.now(); }
  function spOf(ch) { try { return phSp(ch); } catch (e) { return ch === SAVE.act ? SAVE.sp | 0 : 0; } }
  function ready(ch) { return opnHas('hanabi') && spOf(ch) >= SPMAX; }
  function onScr(s) { var S = W.S || 1, x = (s.x - W.cam.x) * S, y = (s.y - W.cam.y) * S; return x > 6 && x < (W.vw || 390) - 6 && y > 40 && y < (W.vh || 844) - 10; }
  function reach(r, s) { var ok = W.inside ? okAt : okSee; try { if (losClear(r.x, r.y, s.x, s.y, ok)) return [[s.x, s.y]]; } catch (e) {} try { var p = findPath(s.x, s.y, r.x, r.y); if (p && p.length) return p; } catch (e2) {} return null; }
  function men() { var r = W.ryo; if (!r) return []; var Lst = (W.inside ? (W.dgF || []) : (W.roam || [])); return Lst.filter(function (o) { if (!o || !o.s || o.off || o.stun > 0) return false; try { if (!opnFoeOk(o) || opnAware(o)) return false; } catch (e) { return false; } return onScr(o.s) && !!reach(r, o.s); }); }
  /* ---------- the button + rings (DMC-A single diamond for active fighter, no x2/x3 badge) ---------- */
  function css() { if (document.getElementById('op2css')) return; var st = document.createElement('style'); st.id = 'op2css';
    st.textContent = '#op2b.dmcA-btn{position:fixed;left:50%;bottom:168px;transform:translateX(-50%);display:none;align-items:center;justify-content:center;width:54px;height:54px;z-index:40;cursor:pointer;user-select:none;-webkit-user-select:none;background:none;border:0;padding:0;overflow:visible}' +
      '#op2b.dmcA-btn .dshp{position:absolute;inset:0;pointer-events:none;display:block}#op2b.dmcA-btn .dshp svg{width:100%;height:100%;display:block}' +
      '#op2b.dmcA-btn .dcr{position:absolute;left:50%;top:46%;width:54%;height:54%;transform:translate(-50%,-50%);pointer-events:none;display:block}#op2b.dmcA-btn .dcr svg{width:100%;height:100%;display:block}' +
      '#op2b.dmcA-btn .dlb{position:absolute;left:50%;bottom:-5px;transform:translateX(-50%);font:900 8px/1 "Cinzel",Georgia,serif;letter-spacing:.9px;color:#fff3d0;text-shadow:0 1px 2px #000,0 0 4px #000;pointer-events:none;white-space:nowrap}' +
      '#op2b.dmcA-btn.ch-aoi .dlb{color:#dff7ff}' +
      '#op2b.dmcA-btn.on.ch-ryo{animation:dmcPulse 1.1s ease-in-out infinite alternate}' +
      '#op2b.dmcA-btn.on.ch-aoi{animation:dmcPulseB 1.1s ease-in-out infinite alternate}' +
      '@media (prefers-reduced-motion:reduce){#op2b.dmcA-btn.on{animation:none!important}}' +
      '.op2ring{position:absolute;left:0;top:0;width:46px;height:16px;border-radius:50%;pointer-events:none;animation:op2r 1.1s ease-in-out infinite}@keyframes op2r{0%,100%{opacity:.55}50%{opacity:1}}';
    document.head.appendChild(st); }
  function paintBtn(b, who) { var kind = who === 'aoi' ? 'blade' : 'flame';
    if (b.dataset.who === who && b.querySelector('.dshp')) return;
    b.dataset.who = who; b.classList.toggle('ch-aoi', who === 'aoi'); b.classList.toggle('ch-ryo', who !== 'aoi');
    var D = root.DMC_A;
    var shp = D && D.shape ? D.shape(kind, 'OW') : '';
    var cr = D && D.crest ? D.crest(kind) : '';
    b.innerHTML = '<i class="dshp" aria-hidden="true">' + shp + '</i><i class="dcr" aria-hidden="true">' + cr + '</i><i class="dlb" aria-hidden="true">SPECIAL</i>';
    b.setAttribute('aria-label', (who === 'aoi' ? 'Aoi' : 'Ryo') + ' Special Opener'); }
  function btn() { var b = document.getElementById('op2b'); if (b) return b; css(); b = document.createElement('button'); b.type = 'button'; b.id = 'op2b'; b.className = 'dmcA-btn';
    paintBtn(b, opnWho()); document.body.appendChild(b);
    b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); if (b.classList.contains('on')) fire(b.dataset.who || opnWho(), 'tap'); }, true); return b; }
  var RINGS = [];
  function rings(list, hue) { while (RINGS.length > list.length) { var o = RINGS.pop(); try { o.remove(); } catch (e) {} }
    list.forEach(function (m, i) { var d = RINGS[i]; if (!d || !d.parentNode) { d = RINGS[i] = document.createElement('i'); d.className = 'op2ring'; (m.s.el.parentNode || document.body).appendChild(d); }
      var k = m.s.k || 1, w = 46 * k; d.style.width = w.toFixed(1) + 'px'; d.style.height = (w * 0.34).toFixed(1) + 'px'; d.style.background = 'radial-gradient(ellipse at 50% 50%, rgba(' + hue + ',0) 40%, rgba(' + hue + ',.55) 62%, rgba(' + hue + ',0) 76%)';
      d.style.transform = 'translate3d(' + (m.s.x - w / 2).toFixed(1) + 'px,' + (m.s.y - w * 0.17 + 2).toFixed(1) + 'px,0)'; d.style.zIndex = String(Math.max(1, (parseInt(m.s.el.style.zIndex, 10) || 100) - 2)); }); }
  function hideUI() { var b = document.getElementById('op2b'); if (b) b.style.display = 'none'; rings([], ''); }
  O2.state = { lit: { ryo: 0, aoi: 0 }, n: 0, who: 'ryo' };
  function frame() { if (O2.on) { hideUI(); return; } var b = btn(), ok = false; try { ok = opnCtxOk() && W.on && !W.chase && !W.menu && !document.querySelector('.dlg.on,#menu.on'); } catch (e) { ok = false; }
    if (!ok || !opnHas('hanabi')) { hideUI(); return; } var who = opnWho(), M = men(), lit = ready(who) && M.length > 0;
    paintBtn(b, who); b.style.display = 'inline-block'; b.classList.toggle('on', !!lit); b.classList.toggle('dim', !lit);
    O2.state = { lit: { ryo: (who === 'ryo' && lit) ? 1 : 0, aoi: (who === 'aoi' && lit) ? 1 : 0 }, n: M.length, who: who };
    rings(lit ? M : [], O2.HUE[who]); }
  var pk0 = opnPick; opnPick = function () { var g = SAVE && SAVE.gsk, h = g && g.hanabi; if (h) delete g.hanabi; try { return pk0.apply(this, arguments); } finally { if (h) g.hanabi = h; } }; /* the old Hanabi tag is replaced by the button */
  var of0 = opnFrame; opnFrame = function () { var r = of0.apply(this, arguments); try { frame(); } catch (e) { if (!O2.err) { O2.err = 1; ev('world:op2:err:frame:' + (e && e.message)); } } return r; };
  /* ---------- audio: duck + a low-pass "muffled" tone for the whole move ---------- */
  function lowOn() { try { AU.duckK && AU.duckK(0.45, 8, 120); } catch (e) {} try { var A = AU.st; if (!A || !A.ctx || !A.mus || O2.lp) return; var dst = A.hi && A.hf ? A.hf.mus[0] : A.master, f = A.ctx.createBiquadFilter(), g = A.ctx.createGain(); f.type = 'lowpass'; f.frequency.value = 520; f.Q.value = 0.8; g.gain.value = 0.85;
      A.mus.disconnect(); A.mus.connect(f); f.connect(g); g.connect(dst); O2.lp = { f: f, g: g, dst: dst }; } catch (e2) { ev('world:op2:err:lp:' + (e2 && e2.message)); } }
  function lowOff() { var P = O2.lp; O2.lp = null; try { AU.duckK && AU.duckK(1, 0.2, 200); } catch (e) {} if (!P) return; try { var A = AU.st; A.mus.disconnect(); P.f.disconnect(); P.g.disconnect(); A.mus.connect(P.dst); if (AU.setProfile) AU.setProfile(); } catch (e2) {} }
  /* ---------- FX canvas (#wv, screen px; rides the camera) ---------- */
  function fxStart() { var wv = document.getElementById('wv'); if (!wv) return null; var lo = L.lo(), dpr = lo ? 1 : Math.min(2, root.devicePixelRatio || 1), vw = W.vw || 390, vh = W.vh || 844, c = document.createElement('canvas');
    c.className = 'op2fx'; c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr); c.style.cssText = 'position:absolute;left:0;top:0;width:' + vw + 'px;height:' + vh + 'px;pointer-events:none;z-index:6'; wv.appendChild(c);
    var X = O2.X = { c: c, g: c.getContext('2d'), dpr: dpr, lo: lo, on: 1, ts: 1, frz: 0, p: [], fl: [], jets: [], cols: [], pools: [], licks: [], smears: [], wr: [], fg: [], fist: null, rings: [], bugs: [], smoke: [], arm: null, mag: null, heat: null, holdEm: null, comet: null, imp: null, sil: null, trail: [], t: now() };
    (function loop() { if (!X.on) return; var t = now(), dt = Math.min(0.05, (t - X.t) / 1000); X.t = t; if (X.frz > 0) { X.frz -= dt; dt = 0; } dt *= X.ts; draw(X, dt); root.requestAnimationFrame(loop); })(); return X; }
  function fxStop(X) { if (O2.impC) O2.impC.style.display = 'none'; if (!X) return; X.on = 0; try { X.c.remove(); } catch (e) {} X.c.width = X.c.height = 0; if (O2.X === X) O2.X = null; }
  function flameT(g, x, y, h, w, ang, k, hot) { /* one flame tongue from (x,y) pointing ang (0 = up), size h x w (screen px), k 0..1 life */ var a = Math.sin(Math.PI * Math.min(1, k)) * (hot ? 1 : 0.9);
    g.save(); g.translate(x, y); g.rotate(ang); var wob = Math.sin((now() / 60) + x * 0.1) * w * 0.18;
    var gr = g.createLinearGradient(0, 0, 0, -h); gr.addColorStop(0, 'rgba(255,196,96,' + (0.8 * a).toFixed(3) + ')'); gr.addColorStop(0.3, 'rgba(255,122,28,' + (0.78 * a).toFixed(3) + ')'); gr.addColorStop(0.75, 'rgba(206,46,14,' + (0.55 * a).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(120,20,10,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(-w * 0.62 + wob, -h * 0.45, wob * 1.6, -h); g.quadraticCurveTo(w * 0.62 + wob, -h * 0.45, w / 2, 0); g.quadraticCurveTo(0, w * 0.3, -w / 2, 0); g.fill(); g.restore(); }
  function imgOf(url) { if (!url) return null; var C = O2.imC || (O2.imC = {}); if (C[url]) return C[url]; var im = new Image(); im.decoding = 'async'; im.src = url; if (im.decode) im.decode().catch(function () {}); C[url] = im; return im; }
  function silBlit(g, img, sx0, sy0, sw, sh, dx, dy, dw, dh, flip, alpha) {
    if (!img || !img.complete || !img.naturalWidth || dw < 2 || dh < 2 || alpha <= 0.01) return;
    var cw = Math.max(2, Math.round(dw)), ch = Math.max(2, Math.round(dh));
    var sc = O2.silCv || (O2.silCv = document.createElement('canvas'));
    if (sc.width !== cw || sc.height !== ch) { sc.width = cw; sc.height = ch; }
    var sg = sc.getContext('2d');
    sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, cw, ch);
    sg.save(); if (flip) { sg.translate(cw, 0); sg.scale(-1, 1); } sg.drawImage(img, sx0, sy0, sw, sh, 0, 0, cw, ch); sg.restore();
    sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#080203'; sg.fillRect(0, 0, cw, ch);
    sg.globalCompositeOperation = 'source-over';
    if (alpha != null && alpha < 0.999) { g.save(); g.globalAlpha = alpha; g.drawImage(sc, dx, dy, dw, dh); g.restore(); } else g.drawImage(sc, dx, dy, dw, dh);
  }
  function silDom(g, el, dpr, alpha) {
    if (!el) return; var st = el.style, cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') return;
    var mu = /url\("?([^")]+)"?\)/.exec(st.backgroundImage || cs.backgroundImage || ''); if (!mu) return;
    var im = imgOf(mu[1]); if (!im || !im.complete || !im.naturalWidth) return;
    var pr = el.getBoundingClientRect(); if (pr.width < 2 || pr.height < 2) return;
    var w0 = parseFloat(st.width) || parseFloat(cs.width) || pr.width, h0 = parseFloat(st.height) || parseFloat(cs.height) || pr.height;
    var bs = (st.backgroundSize || cs.backgroundSize || '').split(/\s+/), bp = (st.backgroundPosition || cs.backgroundPosition || '0px 0px').split(/\s+/);
    var bsw = /%/.test(bs[0]) ? w0 * parseFloat(bs[0]) / 100 : (parseFloat(bs[0]) || w0), bsh = /%/.test(bs[1] || bs[0]) ? h0 * parseFloat(bs[1] || bs[0]) / 100 : (parseFloat(bs[1] || bs[0]) || h0);
    var bpx = /%/.test(bp[0]) ? (w0 - bsw) * parseFloat(bp[0]) / 100 : (parseFloat(bp[0]) || 0), bpy = /%/.test(bp[1] || '0') ? (h0 - bsh) * parseFloat(bp[1] || '0') / 100 : (parseFloat(bp[1] || '0') || 0);
    var sx0 = Math.max(0, (-bpx / Math.max(1, bsw)) * im.naturalWidth), sy0 = Math.max(0, (-bpy / Math.max(1, bsh)) * im.naturalHeight);
    var sw = Math.min(im.naturalWidth - sx0, (w0 / Math.max(1, bsw)) * im.naturalWidth), sh = Math.min(im.naturalHeight - sy0, (h0 / Math.max(1, bsh)) * im.naturalHeight);
    var flip = /scaleX\(-1\)|matrix\(-/.test(st.transform || cs.transform || '');
    silBlit(g, im, sx0, sy0, sw, sh, pr.left * dpr, pr.top * dpr, pr.width * dpr, pr.height * dpr, flip, alpha);
  }
  function impCv(X, on) {
    var ic = O2.impC;
    if (!on) { if (ic && ic.style.display !== 'none') ic.style.display = 'none'; return null; }
    var dpr = X.dpr, vw = root.innerWidth || W.vw || 390, vh = root.innerHeight || W.vh || 844;
    if (!ic) { ic = O2.impC = document.createElement('canvas'); ic.id = 'op2imp'; ic.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999;display:none'; document.body.appendChild(ic); }
    var tw = Math.round(vw * dpr), th = Math.round(vh * dpr);
    if (ic.width !== tw || ic.height !== th) { ic.width = tw; ic.height = th; }
    if (ic.style.display !== 'block') ic.style.display = 'block';
    return ic;
  }
  function drawSilScene(X) {
    var ic = impCv(X, 1); if (!ic) return;
    var g = ic.getContext('2d'), S0 = X.imp ? X.imp : X.sil, isImp = !!X.imp, r = S0.r, dpr = X.dpr, W0 = ic.width, H0 = ic.height;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W0, H0);
    var rEl = r && r.amb && r.amb.el, rR = rEl ? rEl.getBoundingClientRect() : null;
    var rf = isImp ? 22 : (O2.f | 0), fJ = rf === 7 ? 2 : 0, aF = AN[rf] && AN[rf][fJ] ? AN[rf][fJ] : AN[22][0];
    var fx = W0 * 0.5, fy = H0 * 0.5;
    if (rR && rR.width > 2) {
      var uFx = r.amb.flip ? (1 - aF[0] / 384) : (aF[0] / 384), uFy = aF[1] / 320;
      fx = (rR.left + rR.width * uFx) * dpr; fy = (rR.top + rR.height * uFy) * dpr;
    }
    if (isImp && S0.lead && S0.lead.p) {
      var lR = S0.lead.p.getBoundingClientRect();
      if (lR && lR.width > 2) {
        var lx0 = (lR.left + lR.width * 0.5) * dpr, ly0 = (lR.top + lR.height * 0.72) * dpr;
        fx = fx * 0.65 + lx0 * 0.35; fy = fy * 0.55 + ly0 * 0.45;
      }
    }
    var Rmax = Math.hypot(Math.max(fx, W0 - fx), Math.max(fy, H0 - fy));
    var isBloom = !isImp && S0.mode === 'bloom', bk = isBloom ? Math.min(1, (now() - S0.t0) / (S0.bloomDur || 320)) : 1, be = 1 - (1 - bk) * (1 - bk);
    var silA = isBloom ? Math.min(1, Math.max(0, (bk - 0.12) / 0.72)) : 1;
    /* 1. Molten-orange / deep-crimson furnace backdrop (bloom expands organically from Ryo's igniting fist; never pure white) */
    if (isBloom) {
      var bR = Math.max(12 * dpr, Rmax * (0.08 + 1.12 * be));
      var bg0 = g.createRadialGradient(fx, fy, 0, fx, fy, bR);
      /* t4526u-t4528u #1 Deep Burnt-Ember Vignette: moody burnt-tangerine center -> deep ember rust -> dark smoky crimson-charcoal edges */
      bg0.addColorStop(0.0, 'rgba(224,100,24,' + (0.94 * Math.min(1, bk * 1.6)).toFixed(3) + ')');
      bg0.addColorStop(0.26, 'rgba(195,66,14,' + (0.94 * be).toFixed(3) + ')');
      bg0.addColorStop(0.58, 'rgba(82,16,8,' + (0.95 * be).toFixed(3) + ')');
      bg0.addColorStop(0.84, 'rgba(40,8,8,' + (0.92 * be * be).toFixed(3) + ')');
      bg0.addColorStop(1.0, 'rgba(18,4,6,' + (0.85 * Math.max(0, (bk - 0.35) / 0.65)).toFixed(3) + ')');
      g.fillStyle = bg0; g.fillRect(0, 0, W0, H0);
    } else if (isImp) {
      var bgI = g.createRadialGradient(fx, fy, 0, fx, fy, Rmax * 0.92);
      bgI.addColorStop(0.0, '#ffd45a'); bgI.addColorStop(0.22, '#f58216'); bgI.addColorStop(0.52, '#a81c09'); bgI.addColorStop(0.82, '#420706'); bgI.addColorStop(1.0, '#180203');
      g.fillStyle = bgI; g.fillRect(0, 0, W0, H0);
      var nL = X.lo ? 14 : 24, i;
      for (i = 0; i < nL; i++) {
        var ang = (i / nL) * 6.283 + ((i % 3) - 1) * 0.035, vBias = Math.abs(Math.sin(ang)), rIn = (66 + (i % 3) * 24 - vBias * 14) * dpr, hw = (i % 2 ? 0.014 : 0.024) * (1 + vBias * 0.35);
        g.fillStyle = i % 2 ? 'rgba(28,3,4,.62)' : 'rgba(255,214,98,.42)';
        g.beginPath(); g.moveTo(fx + Math.cos(ang) * rIn, fy + Math.sin(ang) * rIn);
        g.lineTo(fx + Math.cos(ang - hw) * Rmax * 1.15, fy + Math.sin(ang - hw) * Rmax * 1.15);
        g.lineTo(fx + Math.cos(ang + hw) * Rmax * 1.15, fy + Math.sin(ang + hw) * Rmax * 1.15);
        g.closePath(); g.fill();
      }
    } else {
      var bgF = g.createRadialGradient(fx, fy, 0, fx, fy, Rmax * 0.98);
      /* t4526u-t4528u #1 Deep Burnt-Ember Vignette (4-hit combo, collar hold, heave, jump, hang, drop) */
      bgF.addColorStop(0.0, '#e06418'); bgF.addColorStop(0.26, '#c3420e'); bgF.addColorStop(0.56, '#521008'); bgF.addColorStop(0.84, '#2a0808'); bgF.addColorStop(1.0, '#120406');
      g.fillStyle = bgF; g.fillRect(0, 0, W0, H0);
    }
    /* 2. Crisp full-resolution flat-black silhouettes of enemies + Ryo */
    if (silA > 0.01) {
      if (S0.U && S0.U.length) {
        var list = S0.U.slice().sort(function (a, b) { if (a === S0.lead) return 1; if (b === S0.lead) return -1; return (a.fy || 0) - (b.fy || 0); });
        list.forEach(function (Ux) {
          if (!Ux || !Ux.p) return;
          if (Ux.hbrOn && Ux.hbr && HB.hbrIm && HB.hbrIm[Ux.hbr]) {
            var fi = isImp && Ux === S0.lead ? 16 : (Ux.hf >= 100 ? Ux.hf - 100 : 10), pr = Ux.p.getBoundingClientRect();
            silBlit(g, HB.hbrIm[Ux.hbr], (fi % 5) * 320, ((fi / 5) | 0) * 272, 320, 272, pr.left * dpr, pr.top * dpr, pr.width * dpr, pr.height * dpr, Ux.away < 0, silA);
          } else silDom(g, Ux.p, dpr, silA);
        });
      } else if (S0.M && S0.M.length) {
        S0.M.forEach(function (m) { if (m && m.s && m.s.el) silDom(g, m.s.el, dpr, silA); });
      }
      if (rR && O2.ryoIm) silBlit(g, O2.ryoIm, (rf % 5) * 384, ((rf / 5) | 0) * 320, 384, 320, rR.left * dpr, rR.top * dpr, rR.width * dpr, rR.height * dpr, !!r.amb.flip, silA);
    }
    /* 3. Molten fist highlight + active VFX cleanly ON TOP of the silhouettes */
    if (isImp) {
      g.globalCompositeOperation = 'lighter';
      var g1 = g.createRadialGradient(fx, fy, 0, fx, fy, 74 * dpr);
      g1.addColorStop(0, 'rgba(255,168,36,.78)'); g1.addColorStop(0.5, 'rgba(244,90,14,.35)'); g1.addColorStop(1, 'rgba(200,30,6,0)');
      g.fillStyle = g1; g.beginPath(); g.arc(fx, fy, 74 * dpr, 0, 6.283); g.fill();
      var g2 = g.createRadialGradient(fx, fy, 0, fx, fy, 30 * dpr);
      g2.addColorStop(0, 'rgba(255,248,208,1)'); g2.addColorStop(0.4, 'rgba(255,214,88,.94)'); g2.addColorStop(1, 'rgba(255,120,16,0)');
      g.fillStyle = g2; g.beginPath(); g.arc(fx, fy, 30 * dpr, 0, 6.283); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.save(); g.translate(fx, fy); g.rotate(0.28); g.fillStyle = '#fff5c8'; g.beginPath();
      for (i = 0; i < 8; i++) { var a2 = i * Math.PI / 4, rr2 = (i % 2 === 0 ? 36 : 7.5) * dpr; if (i === 0) g.moveTo(Math.cos(a2) * rr2, Math.sin(a2) * rr2); else g.lineTo(Math.cos(a2) * rr2, Math.sin(a2) * rr2); }
      g.closePath(); g.fill(); g.restore();
    } else {
      /* molten-gold glow locked on Ryo's burning fist + all active X.c VFX (pressure rings, forge jets, rising embers, sparks) on top */
      g.globalCompositeOperation = 'lighter';
      var gf = g.createRadialGradient(fx, fy, 0, fx, fy, 30 * dpr);
      gf.addColorStop(0, 'rgba(255,238,164,.9)'); gf.addColorStop(0.42, 'rgba(255,152,32,.55)'); gf.addColorStop(1, 'rgba(220,50,10,0)');
      g.fillStyle = gf; g.beginPath(); g.arc(fx, fy, 30 * dpr, 0, 6.283); g.fill();
      g.globalCompositeOperation = 'source-over';
      var xR = X.c.getBoundingClientRect();
      if (xR.width > 2 && xR.height > 2) g.drawImage(X.c, xR.left * dpr, xR.top * dpr, xR.width * dpr, xR.height * dpr);
    }
  }
  function draw(X, dt) { var g = X.g, S = (W.S || 1) * X.dpr, d = X.dpr, cx = W.cam.x, cy = W.cam.y; function sx(x) { return (x - cx) * S; } function sy(y) { return (y - cy) * S; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, X.c.width, X.c.height);
    if (X.imp) { drawSilScene(X); return; }
    /* warm pools (flash light), always <= 0.28 */
    X.pools = X.pools.filter(function (q) { q.t += dt; var k = q.t / q.dur; if (k >= 1) return false; var a = Math.min(0.28, q.a) * (k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85), rr = q.r * S, gr = g.createRadialGradient(sx(q.x), sy(q.y), 0, sx(q.x), sy(q.y), rr);
      gr.addColorStop(0, 'rgba(255,150,60,' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = gr; g.fillRect(sx(q.x) - rr, sy(q.y) - rr, rr * 2, rr * 2); return true; });
    g.globalCompositeOperation = 'lighter';
    /* the heat glow under the palm */
    if (X.heat) { var H = X.heat; H.t += dt; var hk = Math.min(1, H.t / H.dur), hr = (10 + 16 * hk) * S, hg = g.createRadialGradient(sx(H.x), sy(H.y), 0, sx(H.x), sy(H.y), hr); hg.addColorStop(0, 'rgba(255,170,70,' + (0.28 * hk).toFixed(3) + ')'); hg.addColorStop(0.5, 'rgba(255,100,30,' + (0.2 * hk).toFixed(3) + ')'); hg.addColorStop(1, 'rgba(200,40,10,0)'); g.fillStyle = hg; g.fillRect(sx(H.x) - hr, sy(H.y) - hr, hr * 2, hr * 2);
      if (Math.random() < 0.5 && dt > 0) { var ia = Math.random() * 6.283, id = 22 + Math.random() * 10; X.p.push({ x: H.x + Math.cos(ia) * id, y: H.y + Math.sin(ia) * id, vx: -Math.cos(ia) * 60, vy: -Math.sin(ia) * 60, l: 0.3, l0: 0.3, c: SPK[1], s: 1.3, gr: 0 }); } }
    /* v3 charge (Ernest t4486u): ONLY his fist burns: a glow and curling flame licks round the knuckles that build with the charge, sparks lifting off it; no body aura, no ground flames */
    if (X.fist) { var Fh = X.fist, fk = Math.min(1, (now() - Fh.t0) / Fh.dur), fp = Fh.pt(), fx0 = sx(fp[0]), fy0 = sy(fp[1]), fr0 = (6 + 16 * fk) * S, fg = g.createRadialGradient(fx0, fy0, 0, fx0, fy0, fr0 * 2.2);
      fg.addColorStop(0, 'rgba(255,160,64,' + (0.3 + 0.3 * fk).toFixed(3) + ')'); fg.addColorStop(0.45, 'rgba(240,90,26,' + (0.08 + 0.2 * fk).toFixed(3) + ')'); fg.addColorStop(1, 'rgba(200,40,10,0)'); g.fillStyle = fg; g.beginPath(); g.arc(fx0, fy0, fr0 * 2.2, 0, 6.283); g.fill();
      var nl = Math.round((X.lo ? 3 : 6) * (0.35 + 0.65 * fk)); for (var li = 0; li < nl; li++) { var fph = now() / 150 + li * 2.39, fla = Math.sin(fph) * 0.45 + (li / Math.max(1, nl - 1) - 0.5) * 1.1; flameT(g, fx0 + Math.sin(fph * 1.3) * 2.5 * S, fy0 + 3 * S, (9 + 26 * fk) * S * (0.72 + 0.28 * Math.sin(fph * 2.1)), (5 + 8 * fk) * S, fla, 0.42 + 0.08 * Math.sin(fph), 1); }
      if (dt > 0 && Math.random() < (X.lo ? 0.3 : 0.75) * (0.3 + fk)) X.p.push({ x: fp[0] + (Math.random() - 0.5) * 8, y: fp[1] - 4, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 50 * (0.5 + fk), l: 0.45, l0: 0.45, c: SPK[(Math.random() * 3) | 0], s: 1.3, gr: -30 }); }
    /* charge flames crawling up the arms */
    if (X.arm && X.arm.pts) { var A = X.arm, ak = Math.min(1, (now() - A.t0) / A.dur); A.pts().forEach(function (seg) { var n = X.lo ? 3 : 6; for (var i = 0; i < n; i++) { var u = i / (n - 1); if (u > ak + 0.15) continue; var x = seg[0][0] + (seg[1][0] - seg[0][0]) * u, y = seg[0][1] + (seg[1][1] - seg[0][1]) * u; flameT(g, sx(x), sy(y), (9 + 7 * Math.random()) * S, 5 * S, (Math.random() - 0.5) * 0.4, 0.5, 0); } }); }
    /* rising heat-embers off Ryo's cocked burning fist during the ~1 s collar-lift hold */
    if (X.holdEm && dt > 0) { var He = X.holdEm, hk = Math.min(1, (now() - He.t0) / He.dur), hp0 = He.pt(), cnt = X.lo ? (Math.random() < 0.75 ? 1 : 0) : (Math.random() < 0.65 + 0.35 * hk ? 2 : 1);
      for (var hi = 0; hi < cnt; hi++) { var lt = 0.55 + Math.random() * 0.38; X.p.push({ x: hp0[0] + (Math.random() - 0.5) * 10, y: hp0[1] - 3 - Math.random() * 5, vx: (Math.random() - 0.5) * 28, vy: -(58 + Math.random() * 68 * (0.75 + 0.5 * hk)), l: lt, l0: lt, c: SPK[(Math.random() * 2) | 0], s: 1.8 + Math.random() * 1.1, gr: -42, dr: 0.5 }); }
      flameT(g, sx(hp0[0]), sy(hp0[1]) + 2 * S, (13 + 11 * hk) * S, (5.5 + 3 * hk) * S, (Math.random() - 0.5) * 0.25, 0.48, 1); }
    /* blazing vertical flame-comet streak during United States of Smash downward drop */
    if (X.comet) { var Cm = X.comet, cp = Cm.pt(), cxC = sx(cp[0]), cyC = sy(cp[1]), tailH = (95 + 65 * Math.min(1, (now() - Cm.t0) / 110)) * S;
      g.save(); g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#c4220a'; g.strokeStyle = '#1a0404'; g.lineWidth = 2.4 * S;
      g.beginPath(); g.moveTo(cxC, cyC + 10 * S); g.quadraticCurveTo(cxC - 20 * S, cyC - tailH * 0.28, cxC - 4 * S, cyC - tailH);
      g.lineTo(cxC + 4 * S, cyC - tailH); g.quadraticCurveTo(cxC + 20 * S, cyC - tailH * 0.28, cxC, cyC + 10 * S); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#ff861c'; g.beginPath(); g.moveTo(cxC, cyC + 6 * S); g.quadraticCurveTo(cxC - 13 * S, cyC - tailH * 0.25, cxC, cyC - tailH * 0.85);
      g.quadraticCurveTo(cxC + 13 * S, cyC - tailH * 0.25, cxC, cyC + 6 * S); g.closePath(); g.fill();
      g.fillStyle = '#ffe68a'; g.beginPath(); g.moveTo(cxC, cyC + 3 * S); g.quadraticCurveTo(cxC - 6.5 * S, cyC - tailH * 0.2, cxC, cyC - tailH * 0.56);
      g.quadraticCurveTo(cxC + 6.5 * S, cyC - tailH * 0.2, cxC, cyC + 3 * S); g.closePath(); g.fill();
      g.restore(); g.globalCompositeOperation = 'lighter';
      if (dt > 0) for (var ci = 0; ci < (X.lo ? 2 : 4); ci++) X.p.push({ x: cp[0] + (Math.random() - 0.5) * 14, y: cp[1] - Math.random() * 24, vx: (Math.random() - 0.5) * 32, vy: -(90 + Math.random() * 110), l: 0.24, l0: 0.24, c: SPK[ci % 3], s: 2.0, gr: 0 }); }
    /* magma fists: dark-red core, orange rim, a heat haze glow and dripping sparks */
    if (X.mag && X.mag.pts) X.mag.pts().forEach(function (h) { var x = sx(h[0]), y = sy(h[1]), rr = 11 * S, mg = g.createRadialGradient(x, y, 0, x, y, rr); mg.addColorStop(0, 'rgba(255,170,60,.8)'); mg.addColorStop(0.35, 'rgba(236,84,14,.7)'); mg.addColorStop(0.7, 'rgba(170,30,8,.35)'); mg.addColorStop(1, 'rgba(120,10,0,0)'); g.fillStyle = mg; g.beginPath(); g.arc(x, y, rr, 0, 6.283); g.fill();
      flameT(g, x, y, (8 + 6 * Math.random()) * S, 5 * S, (Math.random() - 0.5) * 0.6, 0.5, 1); if (dt > 0 && Math.random() < (X.lo ? 0.3 : 0.7)) { X.p.push({ x: h[0], y: h[1], vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 30, l: 0.35, l0: 0.35, c: SPK[2 + (Math.random() < 0.5 ? 0 : 1)], s: 1.4, gr: 120 }); X.trail.push({ x: h[0], y: h[1], t: 0, dur: 0.22 }); } });
    X.trail = X.trail.filter(function (q) { q.t += dt; var k = q.t / q.dur; if (k >= 1) return false; flameT(g, sx(q.x), sy(q.y), (10 * (1 - k)) * S, 6 * (1 - k) * S, -0.2, 0.5 + k * 0.5, 0); return true; });
    g.globalCompositeOperation = 'source-over';
    /* v3 hit fx (Ernest t4482u): loose, organic: curved impact smears at the fist, flame licks that curl and flow off the man's back, shock rings that wobble and deform */
    X.smears = X.smears.filter(function (q) { q.t += dt; var k = q.t / q.dur; if (k >= 1) return false; if (k <= 0) return true; var e = L.eout(k), r1 = q.r * (0.55 + 0.65 * e), sw = q.sw * (1 - k * 0.8), a0 = q.a - q.span / 2 + q.span * 0.35 * e, a1 = q.a + q.span / 2 * (0.35 + 0.65 * e);
      g.save(); g.translate(sx(q.x), sy(q.y)); g.scale(1, q.sq || 0.8); g.fillStyle = 'rgba(255,' + (176 - 50 * k | 0) + ',72,' + (0.78 * (1 - k)).toFixed(3) + ')'; g.beginPath(); g.arc(0, 0, r1 * S, a0, a1); g.arc(Math.cos(q.a) * sw * S * 0.55, Math.sin(q.a) * sw * S * 0.55, Math.max(1, r1 - sw) * S, a1, a0, true); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(150,30,10,' + (0.5 * (1 - k)).toFixed(3) + ')'; g.lineWidth = 1 * S; g.stroke(); g.restore(); return true; });
    X.licks = X.licks.filter(function (q) { q.t += dt; var k = q.t / q.dur; if (k >= 1) return false; if (k <= 0) return true; if (q.vx) { q.x += q.vx * dt; q.y += (q.vy || 0) * dt; var dk = Math.exp(-5 * dt); q.vx *= dk; q.vy = (q.vy || 0) * dk; }
      var grow = L.eout(Math.min(1, k * 2.4)), fade = k < 0.5 ? 1 : 1 - (k - 0.5) / 0.5, len = q.len * grow, n = X.lo ? 6 : 10, A1 = [], A2 = [], x = q.x, y = q.y, st = len / n, i;
      for (i = 0; i <= n; i++) { var u = i / n, aa = q.a + q.curl * u * u * (0.6 + 0.6 * k) + Math.sin(now() / 65 + q.ph + u * 5) * 0.22 * u, w = q.w * (1 - u) * Math.min(1, 0.35 + u * 3) * (0.55 + 0.45 * fade), nx = -Math.sin(aa) * w, ny = Math.cos(aa) * w * (q.sq || 1);
        A1.push([sx(x + nx), sy(y + ny)]); A2.push([sx(x - nx), sy(y - ny)]); x += Math.cos(aa) * st; y += Math.sin(aa) * st * (q.sq || 1); }
      var lg = g.createLinearGradient(A1[0][0], A1[0][1], A1[n][0], A1[n][1]); lg.addColorStop(0, 'rgba(255,200,104,' + (0.75 * fade).toFixed(3) + ')'); lg.addColorStop(0.35, 'rgba(255,128,36,' + (0.8 * fade).toFixed(3) + ')'); lg.addColorStop(0.8, 'rgba(196,44,14,' + (0.5 * fade).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(120,20,10,0)');
      g.fillStyle = lg; g.beginPath(); g.moveTo(A1[0][0], A1[0][1]); for (i = 1; i <= n; i++) g.quadraticCurveTo(A1[i - 1][0], A1[i - 1][1], (A1[i - 1][0] + A1[i][0]) / 2, (A1[i - 1][1] + A1[i][1]) / 2); g.lineTo(A1[n][0], A1[n][1]);
      for (i = n; i >= 0; i--) g.lineTo(A2[i][0], A2[i][1]); g.closePath(); g.fill(); return true; });
    if (X.fg.length) FG.draw(X.fg, g, sx, sy, S, dt); /* v3.3 forge fire: pressure-ring jets on the hits, the furnace plume on the palm blast */
    X.wr = X.wr.filter(function (q) { q.t += dt; var k = q.t / q.dur; if (k >= 1) return false; if (k <= 0) return true; var e = L.eout(k), R = (q.r0 + (q.r1 - q.r0) * e) * S, n = X.lo ? 18 : 32, cx = sx(q.x), cy = sy(q.y), i;
      g.strokeStyle = 'rgba(255,' + (196 - 70 * k | 0) + ',92,' + (0.62 * (1 - k)).toFixed(3) + ')'; g.lineWidth = Math.max(0.6, q.lw * (1 - 0.8 * k)) * S; g.beginPath();
      for (i = 0; i <= n; i++) { var th = i / n * 6.283, d = 1 + q.amp * (0.4 + k) * (Math.sin(th * 3 + q.ph + k * 7) * 0.6 + Math.sin(th * 5 - q.ph * 2 - k * 11) * 0.4), px = cx + Math.cos(th) * R * d, py = cy + Math.sin(th) * R * d * (q.sq || 0.42); if (i) g.lineTo(px, py); else g.moveTo(px, py); }
      g.stroke(); return true; });
    /* flame tongues */
    X.fl = X.fl.filter(function (f) { f.t += dt; var k = f.t / f.dur; if (k >= 1) return false; if (k > 0) flameT(g, sx(f.x + (f.vx || 0) * f.t), sy(f.y + (f.vy || 0) * f.t), f.h * S * (0.6 + 0.6 * k), f.w * S, f.ang, k, f.hot); return true; });
    /* back-blasts: a cone of fire out of the man's back (Jogo touch), horizontal */
    X.jets = X.jets.filter(function (j) { j.t += dt; var k = j.t / j.dur; if (k >= 1) return false; if (k <= 0) return true; if (!j.tg) { j.tg = []; for (var i = 0; i < (X.lo ? 5 : 10); i++) j.tg.push({ sp: (Math.random() - 0.5) * 1.1, l: 0.45 + Math.random() * 0.75, w: 5 + Math.random() * 6, dy: (Math.random() - 0.5) * 18, d: Math.random() * 0.25 }); }
      var ang = j.dir > 0 ? Math.PI / 2 : -Math.PI / 2, grow = Math.min(1, k * 3); j.tg.forEach(function (q) { var kk = Math.max(0, Math.min(1, (k - q.d * 0.3) / (1 - q.d * 0.3))); if (kk <= 0) return; var len = (30 + 60 * grow) * j.big * q.l; flameT(g, sx(j.x), sy(j.y + q.dy * j.big * 0.6), len * S, q.w * j.big * 0.8 * S, ang + q.sp * (0.5 + 0.5 * grow), kk, 1); });
      if (dt > 0 && k < 0.5) for (var q2 = 0; q2 < (X.lo ? 2 : 5); q2++) X.p.push({ x: j.x, y: j.y + (Math.random() - 0.5) * 16 * j.big, vx: j.dir * (200 + Math.random() * 220) * j.big, vy: (Math.random() - 0.5) * 160, l: 0.32, l0: 0.32, c: SPK[q2 % 4], s: 1.6 + Math.random(), gr: 60 }); return true; });
    /* ground flame jets under staggering men */
    X.cols = X.cols.filter(function (j) { j.t += dt; var k = j.t / j.dur; if (k >= 1) return false; if (k <= 0) return true; var n = X.lo ? 2 : 4; for (var i = 0; i < n; i++) flameT(g, sx(j.x + (i - (n - 1) / 2) * 7), sy(j.y), (26 + 22 * Math.sin(Math.PI * k)) * j.big * S * (0.75 + 0.25 * Math.random()), 9 * S, (i - (n - 1) / 2) * 0.12, k, 1); return true; });
    /* the shockwave: an ellipse along the ground */
    X.rings = X.rings.filter(function (q) { q.t += dt; var k = q.t / q.dur; if (k >= 1) return false; if (k <= 0) return true; var rr = (q.r0 + (q.r1 - q.r0) * L.eout(k)) * S; g.strokeStyle = 'rgba(255,150,60,' + (0.6 * (1 - k)).toFixed(3) + ')'; g.lineWidth = (6 * (1 - k) + 1) * S; g.beginPath(); g.ellipse(sx(q.x), sy(q.y), rr, rr * 0.32, 0, 0, 6.283); g.stroke();
      g.strokeStyle = 'rgba(255,210,120,' + (0.4 * (1 - k)).toFixed(3) + ')'; g.lineWidth = 2 * S; g.beginPath(); g.ellipse(sx(q.x), sy(q.y), rr * 0.9, rr * 0.29, 0, 0, 6.283); g.stroke(); return true; });
    /* the ember swarm: small fire-bug sparks that wander, home on a man and pop */
    X.bugs = X.bugs.filter(function (b) { b.t += dt; if (b.t < 0) return true; var tx = b.tx(), ddx = tx[0] - b.x, ddy = tx[1] - b.y, dd = Math.hypot(ddx, ddy), k = Math.min(1, b.t / b.dur);
      var sp = 60 + 420 * k * k; b.vx += (ddx / (dd || 1) * sp - b.vx) * Math.min(1, dt * (3 + 9 * k)) + Math.sin(b.t * 17 + b.ph) * 26 * dt * 60 * (1 - k); b.vy += (ddy / (dd || 1) * sp - b.vy) * Math.min(1, dt * (3 + 9 * k)) + Math.cos(b.t * 13 + b.ph) * 26 * dt * 60 * (1 - k);
      var ox = b.x, oy = b.y; b.x += b.vx * dt; b.y += b.vy * dt; if (dd < 7 || b.t > b.dur * 1.6) { if (b.pop) b.pop(b.x, b.y); return false; }
      g.strokeStyle = 'rgba(255,150,50,.55)'; g.lineWidth = 2.2 * S; g.beginPath(); g.moveTo(sx(ox - b.vx * 0.05), sy(oy - b.vy * 0.05)); g.lineTo(sx(b.x), sy(b.y)); g.stroke(); g.fillStyle = 'rgba(255,226,150,.95)'; g.beginPath(); g.arc(sx(b.x), sy(b.y), 1.9 * S, 0, 6.283); g.fill();
      var bg = g.createRadialGradient(sx(b.x), sy(b.y), 0, sx(b.x), sy(b.y), 7 * S); bg.addColorStop(0, 'rgba(255,140,40,.5)'); bg.addColorStop(1, 'rgba(255,80,20,0)'); g.fillStyle = bg; g.fillRect(sx(b.x) - 7 * S, sy(b.y) - 7 * S, 14 * S, 14 * S); return true; });
    g.globalCompositeOperation = 'lighter';
    /* sparks */
    X.p = X.p.filter(function (p) { p.l -= dt; if (p.l <= 0) return false; if (p.dr) { var dk = Math.exp(-p.dr * dt); p.vx *= dk; p.vy *= dk; } p.vy += (p.gr || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; var k = p.l / p.l0; g.strokeStyle = 'rgba(' + p.c + ',' + (0.9 * k).toFixed(3) + ')'; g.lineWidth = p.s * S * (0.5 + 0.5 * k); g.beginPath(); g.moveTo(sx(p.x), sy(p.y)); g.lineTo(sx(p.x - p.vx * 0.03), sy(p.y - p.vy * 0.03)); g.stroke(); return true; });
    g.globalCompositeOperation = 'source-over';
    X.smoke = X.smoke.filter(function (m) { m.t += dt; var k = m.t / m.dur; if (k >= 1) return false; if (k <= 0) return true; var rr = (2 + 8 * k) * S, a = 0.34 * (1 - k) * Math.min(1, k * 6); g.fillStyle = 'rgba(150,140,134,' + a.toFixed(3) + ')'; g.beginPath(); g.arc(sx(m.x + m.vx * m.t + Math.sin(m.t * 7 + m.ph) * 3), sy(m.y - 30 * m.t), rr, 0, 6.283); g.fill(); return true; });
    if (X.sil) drawSilScene(X); else impCv(X, 0); }
  function burst(X, x, y, big) { var n = Math.round((X.lo ? 14 : 30) * big); for (var i = 0; i < n; i++) { var a = i / n * 6.283 + (Math.random() - 0.5) * 0.3, v = (140 + Math.random() * 110) * big, l = 0.26 + Math.random() * 0.16; X.p.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 30, l: l, l0: l, c: SPK[i % 4], s: 2 + Math.random(), gr: 200 }); }
    for (var j = 0; j < (X.lo ? 3 : 6) * big; j++) { var b = Math.random() * 6.283; X.fl.push({ x: x + Math.cos(b) * 6, y: y + Math.sin(b) * 6, vx: Math.cos(b) * 40, vy: Math.sin(b) * 30 - 20, h: 18 * big, w: 9, ang: b + Math.PI / 2, t: 0, dur: 0.3, hot: 1 }); } }
  /* ---------- Ryo on the opener sheet (5 x 3) ---------- */
  function pose(r, flip) { var c = document.createElement('i'); c.className = 'wamb opnp op2p'; c.style.backgroundImage = 'url(' + IMG.ryo_op2 + ')'; c.style.backgroundSize = '500% 500%';
    var a = r.amb = { row: 0, fr: 0, flip: flip, n: 5, sh: 'op2', el: c, vert: false, hit: 9, opn: 1, map: null, bi: r.el.style.backgroundImage }; r.el.appendChild(c); r.el.style.backgroundImage = 'none'; r.el.classList.add('ambing'); r.el.dataset.amb = 'ryo:op2'; return a; }
  function paint(s) { var a = s.amb; a.el.style.backgroundPosition = (a.fr * 25) + '% ' + (a.row * (a.sh === 'op2' ? 25 : 50)) + '%'; /* op2 is 5 x 5 since v3.5 */ a.el.style.transform = a.flip ? 'scaleX(-1)' : ''; }
  var ap0 = ambPaint; ambPaint = function (s) { var a = s && s.amb; if (a && a.sh === 'op2' && a.el) { paint(s); return ''; } return ap0.apply(this, arguments); };
  function lift(r) { if (!O2.on) return; if (O2.void) { r.el.style.zIndex = '69990'; if (r.amb && r.amb.el) r.amb.el.style.zIndex = '69990'; } }
  function fr(r, i) { var a = r.amb; if (!a || a.sh !== 'op2') return; a.row = (i / 5) | 0; a.fr = i % 5; O2.f = i; place(r, 0); paint(r); lift(r); r.el.dataset.afr = 'op2:' + i; }
  function moveTo(r, x, y) { var h = O2.home, a = r.amb; if (!h || !a || !a.el) return; O2.px = x; O2.py = y; a.el.style.translate = (x - h.x).toFixed(1) + 'px ' + (y - h.y).toFixed(1) + 'px'; }
  function pt(r, j, f) { var a = r.amb, h = O2.home, F = AN[f == null ? O2.f : f]; if (!F || !a) return [r.x, r.y - 40]; var p = opnFramePt(r, F[j][0], F[j][1], a.flip); return [p[0] + (O2.px - h.x), p[1] + (O2.py - h.y)]; }
  function at2(T, t, fn) { T.push([t, fn]); }
  function run(T, onEnd) { T.sort(function (p, q) { return p[0] - q[0]; }); var t0 = now(), i = 0; (function f() { var e = now() - t0; while (i < T.length && T[i][0] <= e) { try { T[i][1](); } catch (er) { ev('world:op2:err:' + (er && er.message)); } i++; } if (i < T.length) root.requestAnimationFrame(f); else if (onEnd) onEnd(); })(); }
  /* ---------- the trigger + rush-in (both heroes) ---------- */
  function spots(r, M, dir) { var R = [[66, 4], [92, -72], [88, 78], [150, -30], [154, 40], [140, -118], [136, 124], [208, 6], [200, -80], [196, 86]], ok = W.inside ? okAt : okSee;
    return R.map(function (p) { return [r.x + dir * p[0], r.y + p[1]]; }).filter(function (p) { try { return ok(p[0], p[1]); } catch (e) { return true; } }); }
  function ringK(r, x, y) { var d = Math.hypot(x - r.x, (y - r.y) * 1.3); return d < O2.R1 ? O2.SL[0] : d < O2.R2 ? O2.SL[1] : O2.SL[2]; }
  function plan(r, M, dir, Tms) { var SP = spots(r, M, dir), used = {}; var order = M.slice().sort(function (a, b) { return Math.hypot(a.s.x - r.x, a.s.y - r.y) - Math.hypot(b.s.x - r.x, b.s.y - r.y); });
    return order.map(function (m, i) { var bi = -1, bd = 1e9; SP.forEach(function (p, k) { if (used[k]) return; var d = Math.hypot(p[0] - r.x, p[1] - r.y) * 1.0 + Math.abs(p[1] - m.s.y) * 0.25; if (d < bd) { bd = d; bi = k; } });
      var sp = bi >= 0 ? (used[bi] = 1, SP[bi]) : [r.x + dir * (90 + i * 18), r.y + (i % 2 ? 20 : -20)], path = reach({ x: sp[0], y: sp[1] }, m.s) ? [[sp[0], sp[1]]] : null;
      if (!path) { try { var fp = findPath(m.s.x, m.s.y, sp[0], sp[1]); path = fp && fp.length ? fp.concat([[sp[0], sp[1]]]) : [[sp[0], sp[1]]]; } catch (e) { path = [[sp[0], sp[1]]]; } }
      var pts = [[m.s.x, m.s.y]].concat(path), lo = 0.1, hi = 2000; for (var it = 0; it < 14; it++) { var b = (lo + hi) / 2, tt = 0, ok2 = simul(r, pts, b); if (ok2 <= Tms) hi = b; else lo = b; } /* base speed so he arrives on time through the slow rings */
      return { m: m, pts: pts, seg: 1, base: hi, x: m.s.x, y: m.s.y, done: false }; }); }
  function simul(r, pts, base) { var x = pts[0][0], y = pts[0][1], seg = 1, t = 0, dt = 1 / 60; while (seg < pts.length && t < 6) { var tx = pts[seg][0], ty = pts[seg][1], d = Math.hypot(tx - x, ty - y), st = base * ringK(r, x, y) * dt; if (d <= st) { x = tx; y = ty; seg++; } else { x += (tx - x) / d * st; y += (ty - y) / d * st; } t += dt; } return t * 1000; }
  function rushIn(r, P, ms) { var t0 = now(), last = t0; P.forEach(function (o) { o.m.s.runK = 1; o.m.wait = 999; });
    (function f() { if (!O2.on || O2.void) return; var t = now(), dt = Math.min(0.05, (t - last) / 1000); last = t; var all = true;
      P.forEach(function (o) { if (o.done) return; all = false; var s = o.m.s, tx = o.pts[o.seg][0], ty = o.pts[o.seg][1], d = Math.hypot(tx - s.x, ty - s.y), st = o.base * ringK(r, s.x, s.y) * dt, mv;
        if (d <= st) { s.x = tx; s.y = ty; mv = d; o.seg++; if (o.seg >= o.pts.length) o.done = true; } else { s.x += (tx - s.x) / d * st; s.y += (ty - s.y) / d * st; mv = st; }
        try { waddle(s, o.done ? 0 : mv, Math.atan2(r.y - s.y, r.x - s.x)); } catch (e) { place(s, 0); } });
      if (!all && t - t0 < ms + 1500) root.requestAnimationFrame(f); })(); }
  function tremble(X, ms, a0, a1) { var t0 = now(); (function f() { if (!O2.on) return; var k = (now() - t0) / ms; if (k >= 1) return; L.camShake(a0 + (a1 - a0) * k, 90); setTimeout(f, 70); })(); }
  /* ---------- Ryo: the full move ---------- */
  function ryo(r, q, M, flip, done) { var X = fxStart(), dir = flip ? -1 : 1, T = [], tS = O2.TRIG + O2.RUSHIN, tR = tS + O2.SHIFT, tF = tR + O2.RUSH, LAND_HOLD = 1000, RISE_MS = 160, STAND_MS = 140, END = tF + O2.FIN + LAND_HOLD + RISE_MS + STAND_MS, U = [], bd = null, P = null, HIT = [];
    O2.home = { x: r.x, y: r.y, r: r, shd: r.el.querySelector('.wshadow') }; O2.px = r.x; O2.py = r.y; pose(r, flip); fr(r, 0); L.hbrPre(M);
    if (O2.home.shd) O2.home.shd.style.visibility = 'hidden'; try { if (typeof ofApply === 'function') ofApply('ryo'); } catch (e) {} try { var mu0 = r.amb && r.amb.el && /url\("?([^")]+)"?\)/.exec(r.amb.el.style.backgroundImage || ''), rSrc = mu0 ? mu0[1] : IMG.ryo_op2; if (!O2.ryoIm || O2.ryoIm._s !== rSrc) { var ri = new Image(); ri.decoding = 'async'; ri.src = rSrc; ri._s = rSrc; if (ri.decode) ri.decode().catch(function () {}); O2.ryoIm = ri; } (M || []).forEach(function (m) { var bi = m && m.s && m.s.el && /url\("?([^")]+)"?\)/.exec(m.s.el.style.backgroundImage || ''); if (bi) imgOf(bi[1]); }); } catch (eIm) {}
    /* v3.4 opening (Ernest t4496u): he stands with his BACK to the camera, both hands in his pockets, and calls the men in (wordless; the grunt and the shoulders); his head turns over the shoulder toward the men (3 frames: 0, 8, 9; the sprite is
     * flipped, so it always turns toward the side they come from), the punching hand comes out of the pocket (10) and the fist charges at his hip (2) while the shake ramps up; only the fist burns. */
    var cx0 = r.x, cy0 = r.y - 40; L.camInit(cx0, cy0); L.camZ(1.6, 950); lowOn(); tremble(X, tS - 60, 1.2, 7.5); ev('world:op2:ryo:' + M.length);
    try { AU.play('grunt_m', { gain: 0.8, rate: 0.82 }); } catch (e) {} ev('world:op2:shout');
    at2(T, 330, function () { fr(r, 8); });
    at2(T, 620, function () { fr(r, 9); ev('world:op2:look'); });
    at2(T, 920, function () { fr(r, 10); if (X) X.fist = { t0: now(), dur: tS - 920, pt: function () { return pt(r, 0); } }; try { AU.play('charge', { gain: 0.5, rate: 0.85 }); AU.play('fire_whoosh', { gain: 0.3, rate: 0.8 }); } catch (e) {} });
    /* rush-in: they start running right after the call-out; the camera eases back out to frame the crowd */
    at2(T, 450, function () { P = plan(r, M, dir, O2.RUSHIN + 650); rushIn(r, P, O2.RUSHIN + 650); });
    at2(T, O2.TRIG, function () { L.camZ(1.0, 900); ev('world:op2:rushin'); });
    /* t4519u: natural molten-orange bloom expanding smoothly from Ryo's igniting fist as he starts to move into the combo */
    at2(T, Math.max(960, tS - 320), function () { if (X) X.sil = { r: r, M: M, U: null, lead: null, t0: now(), bloomDur: 320, mode: 'bloom' }; });
    /* the dimension shift: lock into full molten-orange furnace + crisp black silhouettes for the whole attack */
    at2(T, tS, function () { O2.void = 1; var sp = r.el.parentNode; bd = O2.bd = voidStart(sp); (P || []).forEach(function (o) { o.done = true; var e = o.pts[o.pts.length - 1], s2 = o.m.s; s2.x = e[0]; s2.y = e[1]; s2.runK = 0; try { waddle(s2, 0, Math.atan2(r.y - s2.y, r.x - s2.x)); } catch (er) { place(s2, 0); } }); /* the hard cut: everyone stands on his spot of the bunch */
      U = HB.pups = M.map(function (m) { return L.puppet(m, r); }).filter(Boolean); U.forEach(function (Ux) { Ux.p.style.zIndex = String(60001 + Math.round(Ux.m.s.y)); Ux.shd.style.zIndex = '60001'; L.pupFrame(Ux, -1 - (Ux.d === 2 ? 2 : 1)); L.pupSet(Ux, 0, 0, 0, 1, 1); Ux.st = null; });
      lift(r); (function lz() { if (!O2.void || !O2.on) return; lift(r); root.requestAnimationFrame(lz); })(); fr(r, 10); if (X) { X.fist = null; X.mag = { pts: function () { return [pt(r, O2.f === 7 ? 2 : 0)]; } }; X.sil = { r: r, M: M, U: U, lead: null, t0: now(), mode: 'full' }; } /* v3.5 (t4497u): he stays facing away, head over the shoulder, into the void; only the punching fist burns */ layers(0); var gc = grpC(U); L.camOff(); L.camInit(gc[0], gc[1] - 30, O2.VZ); try { AU.play('whoosh', { gain: 0.4, rate: 0.6 }); AU.play('boom', { gain: 0.25, rate: 0.7 }); } catch (e) {} ev('world:op2:void'); });
    /* the punch chain */
    var B = [{ t: 0, kind: 'buckle', f: 4 }, { t: 240, kind: 'stagger', f: 5 }, { t: 470, kind: 'spin', f: 6 }, { t: 700, kind: 'stag2', f: 7 }], dashMs = 190; /* v3.5 (t4497u): the brisk pace of the early fast clips */
    at2(T, tR, function () { var srt = U.slice().sort(function (a, b) { return Math.abs(a.fx - O2.px) - Math.abs(b.fx - O2.px); }); O2.tg = srt.slice(0, 4); if (X) X.ts = 0.35; fr(r, 3); ev('world:op2:dash'); try { AU.play('whoosh_c', { gain: 0.5, rate: 0.8 }); } catch (e) {} });
    B.forEach(function (b, i) {
      if (i === 0) { var x0, y0; at2(T, tR + 10, function () { x0 = O2.px; y0 = O2.py; var Ux = O2.tg[0]; if (!Ux) return; flipTo(r, Ux); var ad = adj(r, Ux, b.f); tw(dashMs - 20, function (k) { moveTo(r, x0 + (ad[0] - x0) * k * k, y0 + (ad[1] - y0) * k); }); }); }
      else at2(T, tR + dashMs + b.t - 70, function () { var Ux = O2.tg[i]; if (!Ux) return; var x1 = O2.px, y1 = O2.py, ad = adj(r, Ux, b.f); fr(r, 3); flipTo(r, Ux); tw(60, function (k) { moveTo(r, x1 + (ad[0] - x1) * k, y1 + (ad[1] - y1) * k); }); });
      at2(T, tR + dashMs + b.t, function () { var Ux = O2.tg[i]; if (!Ux) return; if (X) X.ts = 1; fr(r, b.f); var ad = adj(r, Ux, b.f); moveTo(r, ad[0], ad[1]); hit(X, r, Ux, b.kind, i); HIT.push(Ux); }); });
    /* v3.4 finisher (Ernest t4496u): no walk and no palm. A coil, then a kinetic Yusuke Urameshi lunge: he launches off his back foot at the man nearest the middle of the bunch and lays his whole body into one punch (frame 13: the front foot down, the back foot kicked off the ground, the body
     * stretched into the fist); the Flaring Furnace Plume roars out of the fist through and past the target and floors every man in one continuous motion */
    /* v3.6 finisher (Ernest t4502u, locked: #4 Collar-Yank + Point-Blank Punch): after the combo he TELEPORTS (the combo's snap) right behind the man nearest the middle of the bunch, fists his collar and lifts him
     * upright, and holds it for O2.HOLD ms with the camera pushed in (~2.4x on screen) and the punching fist burning; then a snap point-blank punch and the Flaring Furnace Plume floors every man. */
    var lead = null, wx0, wy0, wad, slamPos = null, vaultPos = null, chestPt = null, sgn = 1, GRAB = 70, HEAVE = GRAB + 400, JUMP = HEAVE + 30, APEX = HEAVE + 290, DROP = HEAVE + 410, BT = HEAVE + 600; /* t4526u-t4528u: collar-lift hold trimmed to 400 ms; then a readable ~600 ms collar heave -> overhead jump (~260 ms) -> brief apex hang (~120 ms) -> downward fist drop (~190 ms) -> 125 ms bright-orange separated V-fold hit-stop -> full-color Flaring Furnace Plume (518bf00d) -> street f18 hold */
    function boom() { if (!lead) return; fr(r, 22); if (slamPos) moveTo(r, slamPos[0], slamPos[1]); else moveTo(r, wad[0], wad[1]); var hp = pt(r, 0), ox = chestPt ? chestPt[0] : hp[0], oy = O2.py; /* t4528u: bright molten-gold/orange impact hit-stop snaps on over the Deep Burnt-Ember Vignette */ ev('world:op2:boom');
      /* t4506u/t4507u: during the 120 ms hit-stop, keep the fist-on-chest V-fold reaction crystal clear (compact fist spark only, no ground crater (t4510u), NO opaque flame beams covering the folded enemy); unleash the full Flaring Furnace Plume right as hit-stop releases into the shockwave rebound! */
      if (X) { X.comet = null; X.frz = 0.125; X.imp = { r: r, U: U, lead: lead, t0: now() }; X.pools.push({ x: ox, y: lead.fy - 6, r: 110, a: 0.24, t: 0, dur: 0.24 });
        for (var e3 = 0, nE3 = X.lo ? 8 : 16; e3 < nE3; e3++) { var ea3 = Math.random() * 6.283, sp3 = 180 + Math.random() * 260; X.p.push({ x: ox, y: hp[1], vx: Math.cos(ea3) * sp3, vy: Math.sin(ea3) * sp3 * 0.45 - 60, l: 0.42 + Math.random() * 0.35, l0: 0.77, c: SPK[e3 % 4], s: 1.2 + Math.random() * 1.1, gr: 260, dr: 2.5 }); } }
      L.camInit(chestPt ? chestPt[0] : ox, lead.fy - 66, O2.VZ * 1.34, { eff: L.camEff ? L.camEff() : null, ms: 40 }); L.camShake(20, 580); /* t4526u: frame the bright hit-stop so Ryo's full downward-fist silhouette stays in frame, cleanly above the V-folded enemy */
      try { AU.play('opn_blunt', { gain: 0.95, rate: 0.78 }); AU.play('fire_impact', { gain: 0.85 }); } catch (e) {} try { opnRumble('ambSide'); } catch (e2) {}
      setTimeout(function () { if (X) { X.imp = null; X.sil = null; impCv(X, 0); } if (!O2.on || !O2.void) return;
        if (X) { burst(X, hp[0], hp[1], 0.95); X.pools.push({ x: ox, y: lead.fy - 8, r: 205, a: 0.28, t: 0, dur: 0.42 });
          FG.blast(X.fg, hp[0], hp[1], U.map(function (Uq) { return [Uq.fx + (Uq.cur || 0) * Uq.away, Uq.fy - Uq.h * 0.5]; }), X.lo, sgn < 0 ? Math.PI : 0); }
        L.camZ(O2.VZ * 1.0, 260); try { AU.play('boom', { gain: 0.95, rate: 0.85 }); AU.play('fire_impact', { gain: 0.95 }); } catch (e) {}
        U.forEach(function (Ux) { if (Ux === lead) return; var dd2 = Math.hypot(Ux.fx + (Ux.cur || 0) * Ux.away - ox, (Ux.fy - oy) / 0.4), u2 = Math.min(0.99, Math.max(0, (dd2 - 12) / 318)), dly = 0.14 * (1 - Math.sqrt(1 - u2)); setTimeout(function () { fall(X, Ux, lead, ox); }, dly * 1000); }); }, 125); }
    at2(T, tF, function () { if (X) X.ts = 1; var cx = 0, cy = 0; U.forEach(function (u2) { cx += u2.fx + (u2.cur || 0) * u2.away; cy += u2.fy; }); cx /= Math.max(1, U.length); cy /= Math.max(1, U.length);
      lead = U.slice().sort(function (a, b) { return Math.hypot(a.fx + (a.cur || 0) * a.away - cx, (a.fy - cy) * 0.6) - Math.hypot(b.fx + (b.cur || 0) * b.away - cx, (b.fy - cy) * 0.6); })[0]; if (!lead) return; O2.lead = lead; if (X && X.sil) X.sil.lead = lead; O2.gc = [cx, cy];
      wx0 = O2.px; wy0 = O2.py; wad = adj(r, lead, 24, lead.away); var lx = lead.fx + (lead.cur || 0) * lead.away; sgn = lx >= wad[0] ? 1 : -1;
      if (r.amb) { r.amb.flip = sgn < 0; paint(r); } ev('world:op2:calm');
      var ge = L.camEff ? L.camEff() : null; L.camOff(); L.camInit(wad[0] * 0.55 + lx * 0.45, wad[1] - 38, O2.VZ * 1.2, { eff: ge, ms: 160 }); L.camZ(O2.VZ * 1.75, 260);
      fr(r, 3); try { AU.play('whoosh_c', { gain: 0.5, rate: 1.1 }); } catch (e) {} tw(60, function (k) { moveTo(r, wx0 + (wad[0] - wx0) * k, wy0 + (wad[1] - wy0) * k); }); });
    at2(T, tF + GRAB, function () { if (!lead) return; fr(r, 23); moveTo(r, wad[0], wad[1]); yank(lead, 180, -sgn); if (X) X.holdEm = { pt: function () { return pt(r, 0); }, t0: now(), dur: HEAVE - GRAB }; ev('world:op2:grab'); try { AU.play('opn_blunt', { gain: 0.3, rate: 1.2 }); AU.play('charge', { gain: 0.35, rate: 0.9 }); } catch (e) {} });
    at2(T, tF + HEAVE, function () { if (!lead) return; if (X) { X.holdEm = null; var op = pt(r, 0, 23); X.p = X.p.filter(function (q) { return !(Math.abs(q.x - op[0]) < 14 && q.y > op[1] - 60 && q.y < op[1] + 10); }); }
      var endDx = (lead.cur || 0) + 2, sc = lead.w / 192, HBRt = L.HBR && lead.hbr ? L.HBR[lead.hbr] : null, me14 = HBRt ? HBRt[14] : null;
      var chestOff = me14 ? (me14[1] + (me14[2] - me14[1]) * 0.56 - me14[0]) * sc : 24;
      var chestX = (lead.tx + lead.w / 2 + endDx * lead.away) + chestOff * lead.away;
      chestPt = [chestX, lead.fy - 6];
      var f22h = opnFramePt(r, AN[22][0][0], AN[22][0][1], sgn < 0);
      /* Ryo lands cleanly ABOVE the V-folded enemy (lead.fy - 36) so BOTH flat-black silhouettes read 100% separately with zero blob overlap! */
      slamPos = [O2.home.x + (chestX - f22h[0]), lead.fy - 36];
      vaultPos = [O2.home.x + (chestX - f22h[0]) - sgn * 6, lead.fy - 134];
      ev('world:op2:raise');
      var ge2 = L.camEff ? L.camEff() : null; L.camZ(O2.VZ * 1.12, 200); /* t4526u: ease the collar framing out in place (same centre) so the heave, overhead jump and apex hang read in frame with no camera snap */
      slam(lead, endDx, BT - HEAVE, 125); try { AU.play('whoosh_c', { gain: 0.7, rate: 1.1 }); } catch (e) {} });
    /* overhead jump: Ryo springs up at a natural, slightly brisk pace, fist cocked high */
    at2(T, tF + JUMP, function () { if (!lead || !vaultPos) return; var vx0 = O2.px, vy0 = O2.py; fr(r, 21);
      tw(APEX - JUMP, function (k) { var e = 1 - (1 - k) * (1 - k); moveTo(r, vx0 + (vaultPos[0] - vx0) * e, vy0 + (vaultPos[1] - vy0) * e); }); });
    /* brief apex hang clearly above the suspended enemy */
    at2(T, tF + APEX, function () { if (!lead || !vaultPos) return; fr(r, 21); moveTo(r, vaultPos[0], vaultPos[1]);
      tw(DROP - APEX, function (k) { moveTo(r, vaultPos[0], vaultPos[1] + 3 * Math.sin(k * Math.PI)); }); });
    /* downward fist drop: visibly drives the fist down onto the enemy */
    at2(T, tF + DROP, function () { if (!lead || !slamPos) return; var dx0 = O2.px, dy0 = O2.py; fr(r, 22);
      if (X) X.comet = { pt: function () { return pt(r, 0); }, t0: now() };
      /* t4526u: keep the steady framing through the downward drop (no camera re-init snap) */
      try { AU.play('fire_whoosh', { gain: 0.75, rate: 1.0 }); } catch (e) {}
      tw(BT - DROP, function (k) { var e = k * k; moveTo(r, dx0 + (slamPos[0] - dx0) * e, dy0 + (slamPos[1] - dy0) * e); }); });
    at2(T, tF + BT, boom);
    /* t4531u: settle into the 3-point superhero landing (f19) under the clearing Flaring Furnace Plume so Ryo is already crouched on the pavement when full color returns */
    at2(T, tF + BT + 420, function () { if (lead) fr(r, 19); });
    /* the hard cut back to the street: Ryo holds the 3-point superhero landing (f19) beside the crumpled f18 enemy for LAND_HOLD ms, then rises smoothly (f20 -> f14) before battle */
    at2(T, tF + O2.FIN, function () { if (X) { X.imp = null; X.sil = null; X.holdEm = null; X.comet = null; impCv(X, 0); X.licks.length = 0; X.smears.length = 0; X.wr.length = 0; X.bugs.length = 0; X.jets.length = 0; X.rings.length = 0; X.fl.length = 0; X.cols.length = 0; X.pools.length = 0; X.fg.length = 0; X.p.length = 0; X.g.setTransform(1, 0, 0, 1, 0, 0); X.g.clearRect(0, 0, X.c.width, X.c.height); } voidEnd(); O2.void = 0; L.camOff(); fr(r, 19); r.el.style.zIndex = ''; if (r.amb && r.amb.el) r.amb.el.style.zIndex = ''; ev('world:op2:back');
      if (X) { X.mag = null; var hp = pt(r, 0); for (var i = 0; i < (X.lo ? 4 : 9); i++) X.smoke.push({ x: hp[0] + (Math.random() - 0.5) * 6, y: hp[1], vx: (Math.random() - 0.3) * 8, t: -i * 0.06, dur: 1.1, ph: Math.random() * 6 });
        var S = W.S || 1; for (var e2 = 0; e2 < (X.lo ? 12 : 28); e2++) X.p.push({ x: W.cam.x + Math.random() * (W.vw || 390) / S, y: W.cam.y + Math.random() * (W.vh || 844) / S * 0.6, vx: (Math.random() - 0.5) * 10, vy: 14 + Math.random() * 18, l: 1.2, l0: 1.2, c: SPK[e2 % 3], s: 1.6, gr: 0 }); } });
    at2(T, tF + O2.FIN + LAND_HOLD, function () { fr(r, 20); ev('world:op2:rise'); });
    at2(T, tF + O2.FIN + LAND_HOLD + RISE_MS, function () { fr(r, 14); ev('world:op2:stand'); });
    at2(T, END, function () { ev('world:op2:end'); O2.endT = now(); lowOff(); cleanWhenBattle(X, r); done(); });
    run(T); }
  function flipTo(r, Ux) { var fl = Ux.fx < O2.px; if (r.amb && r.amb.flip !== fl) { r.amb.flip = fl; paint(r); } }
  function tw(ms, fn) { var t0 = now(); (function f() { var k = Math.min(1, (now() - t0) / ms); fn(k); if (k < 1 && O2.on) root.requestAnimationFrame(f); })(); }
  /* where Ryo stands so frame f's striking hand lands on the man's near side at chest height */
  function adj(r, Ux, f, fside) { var side = fside || (Ux.fx + (Ux.cur || 0) * Ux.away >= O2.px ? 1 : -1), fl = side < 0, F = AN[f], hand = opnFramePt(r, F[0][0], F[0][1], fl); /* frame f's striking hand on his near side, chest height; Ryo's feet on his depth line */
    var tx = Ux.fx + (Ux.cur || 0) * Ux.away - side * Ux.w * 0.14; return [O2.home.x + (tx - hand[0]), Ux.fy - 2]; }
  /* reactions: each man held on a drawn reeling frame, pushed back, then finished flat by the shockwave */
  var HOLD = { buckle: [[5, 0], [6, 0.13]], stagger: [[0, 0], [1, 0.12]], spin: [[10, 0], [11, 0.07], [12, 0.15]], stag2: [[0, 0]], flinch: [[10, 0]] };
  var PUSH = { buckle: 14, stagger: 34, spin: 22, stag2: 42, flinch: 8 }; /* v3: knocked back harder */
  var RK = { buckle: [-9, 0, 0.16], stagger: [13, -5, 0.3], spin: [18, -3, 0.2], stag2: [16, -9, 0.34], flinch: [-4, 0, 0.1] }; /* each kind's own body kick: [turn deg (+ = away from Ryo), hop px, hop s] */
  var FALL = { buckle: [[6, 0], [7, 0.1], [8, 0.2], [9, 0.3]], stagger: [[1, 0], [2, 0.1], [3, 0.2], [4, 0.3]], stag2: [[0, 0], [1, 0.06], [2, 0.14], [3, 0.22], [4, 0.3]], spin: [[12, 0], [13, 0.12], [14, 0.26]], flinch: [[10, 0], [11, 0.07], [12, 0.14], [13, 0.22], [14, 0.32]], none: [[0, 0], [1, 0.08], [2, 0.16], [3, 0.24], [4, 0.32]] };
  var LIFT = { buckle: [-12, 0], stagger: [10, 6], stag2: [-6, -8], spin: [-18, 12], flinch: [14, -10], none: [4, 8] };
  /* collar yank (t4498u): the man is hauled back upright toward Ryo (dirX = the side Ryo stands on) */
  function yank(Ux, ms, dirX) { Ux.yank = 1; Ux.kind = 'flinch'; /* hauled upright by the collar (hurt frame 10) and lifted a little off his heels; he hangs there shuddering until the punch, and the blast's fall carries on from there */ var c0 = Ux.cur || 0, t0 = now(), dc = 12 * dirX * Ux.away;
    (function f() { if (!O2.on || Ux.falling || Ux.slam) return; var t = now() - t0, k = Math.min(1, t / ms), e = 1 - (1 - k) * (1 - k), sh = k >= 1 ? Math.sin(t / 22) * 0.7 : 0; Ux.cur = c0 + dc * e + sh; if (Ux.hbr) hbrSet(Ux, 10, -6 * dirX * Ux.away * e, Ux.cur, -11 * e, 0); else L.pupSet(Ux, dc * e + sh, -11 * e, 0, 1, 1); root.requestAnimationFrame(f); })(); }
  /* one-motion collar slam into chest smash + bespoke V-fold ground-punch reaction (t4505u/t4506u/t4507u):
   * whips the man down (f0->f1->f2->f3), folds him sharply upward into a V/jackknife around Ryo's fist (f15->f16 held cleanly through frzMs hit-stop),
   * pops him into shockwave recoil bounce (f17, dy lift), then collapses and flattens cleanly to rest (f18->f19->f14, zero lifted legs). */
  function slam(Ux, endDx, impMs, frzMs) { Ux.slam = 1; Ux.falling = 1; var t0 = now(), c0 = Ux.cur || 0, imp = impMs / 1000, frz = frzMs / 1000, recDur = 0.24;
    var HBRt = L.HBR && Ux.hbr ? L.HBR[Ux.hbr] : null, sc = Ux.w / 192;
    function off(fi) { var m = HBRt && HBRt[fi]; return m ? ((m[1] + m[2]) * 0.5 - m[0]) * sc : 0; }
    var off14 = off(14);
    function dxFor(fi) { var d = HBRt && HBRt[fi] ? endDx + (off14 - off(fi)) : endDx; return (fi === 15 || fi === 16) ? d + 10 : d; }
    var SQ = [[0, 0], [1, imp * 0.24], [2, imp * 0.52], [3, imp * 0.76], [15, imp * 0.94]];
    (function f() { var t = (now() - t0) / 1000; if (!O2.on && !O2.keep) return;
      var frIdx, dx, dy, rot = 0;
      if (t < imp) {
        var k = t / imp; frIdx = seqAt(SQ, t);
        if (k < 0.38) { var u = k / 0.38, eu = 1 - (1 - u) * (1 - u); dy = -11 - 45 * eu; rot = -14 * eu; dx = c0 + (endDx - c0) * (0.4 * eu); }
        else if (k < 0.66) { var u1 = (k - 0.38) / 0.28; dy = -56 - 4 * Math.sin(u1 * Math.PI); rot = -14 + 6 * u1; dx = c0 + (endDx - c0) * (0.4 + 0.3 * u1); }
        else { var u2 = (k - 0.66) / 0.34, e = u2 * u2 * u2; dy = -56 * (1 - e); rot = frIdx === 15 ? 0 : -8 * (1 - u2); dx = frIdx === 15 ? dxFor(15) : c0 + (endDx - c0) * (0.7 + 0.3 * u2); }
      } else if (t < imp + frz) {
        /* crisp hit-stop freeze: body jackknifed sharply upward into a V around Ryo's burning fist! */
        frIdx = t < imp + 0.025 ? 15 : 16; dx = dxFor(frIdx); dy = 0; rot = 0;
      } else {
        var b = t - (imp + frz), bk = Math.min(1, b / recDur);
        /* t4515u: he lands in the crumpled-in-pain pose (f18) and STAYS in it through the plume, the cut back to the street and the
         * street beat until the battle swirl takes over (no snap to the plain flat pose f14); a small pain shudder keeps him alive on the ground */
        var shd = 0;
        if (b < 0.095) { frIdx = 17; dy = -8 * Math.sin((b / 0.095) * Math.PI); }
        else if (b < 0.165) { frIdx = 18; dy = -2.5 * Math.sin(((b - 0.095) / 0.07) * Math.PI); }
        else { frIdx = 18; dy = 0; var pb = b - 0.165, pp = (pb % 0.9) / 0.9; shd = pp < 0.22 ? Math.sin(pp / 0.22 * Math.PI * 3) * 0.9 : 0; dy = pp < 0.22 ? -0.4 * Math.sin(pp / 0.22 * Math.PI) : 0; }
        dx = dxFor(frIdx) + shd; rot = 0;
        if (!Ux.landed) { Ux.landed = 1; var X = O2.X; if (X) for (var i = 0, ns = X.lo ? 3 : 6; i < ns; i++) X.smoke.push({ x: Ux.fx + endDx * Ux.away + (i - (ns - 1) / 2) * 10, y: Ux.fy - 2, vx: (i - (ns - 1) / 2) * 20, t: 0, dur: 0.65, ph: i }); }
      }
      if (Ux.hbr) hbrSet(Ux, frIdx, rot, dx, dy, 0); else { L.pupFrame(Ux, 0); L.pupSet(Ux, dx, dy, -90 * Math.min(1, t / imp), 1, 1); }
      Ux.cur = dxFor(frIdx); if (t < imp + frz + 6) root.requestAnimationFrame(f); })(); } /* t4515u: keeps drawing the held pain pose until the battle cleans the opener up (O2.on/keep off) */
  function seqAt(S, t) { var i = 0; while (i < S.length - 1 && t >= S[i + 1][1]) i++; return S[i][0]; }
  function react(Ux, kind) { if (!Ux.hbr) { L.pupFrame(Ux, 0); L.pupSet(Ux, PUSH[kind] || 8, 0, -8, 1, 1); Ux.kind = kind; return; } Ux.kind = kind; Ux.c0 = Ux.cur || 0; var t0 = now();
    (function f() { if (!O2.on || Ux.falling || Ux.yank) return; var t = (now() - t0) / 1000, X = O2.X, ts = X ? X.ts : 1; if (ts === 0) { root.requestAnimationFrame(f); return; } var k = Math.min(1, t / 0.26), rk = RK[kind] || [0, 0, 0.1], push = Ux.c0 + (PUSH[kind] || 8) * (L.eout(k) + 0.12 * Math.sin(Math.PI * k)), shud = t < 0.16 ? Math.sin(t * 95) * 2.2 * (1 - t / 0.16) : 0; Ux.cur = push;
      var rot = rk[0] * (t < 0.1 ? t / 0.1 : 1 - 0.4 * Math.min(1, (t - 0.1) / 0.4)), hop = t < rk[2] ? rk[1] * Math.sin(Math.PI * t / rk[2]) : 0; hbrSet(Ux, seqAt(HOLD[kind], t), rot, push + shud, hop, 0); if (t < 0.6) root.requestAnimationFrame(f); })(); }
  function fall(X, Ux, lead, ox) { var kind = Ux.kind || 'none'; Ux.falling = 1; if (ox != null) { var px0 = Ux.fx + (Ux.cur || 0) * Ux.away, nA = px0 >= ox ? 1 : -1; if (nA !== Ux.away && Ux.hbr) { Ux.cur = -(Ux.cur || 0); Ux.away = nA; } } /* the blast shoves every man away from Ryo, whichever side of him he is on */
    var S = FALL[kind] || FALL.none, t0 = now(), c0 = Ux.cur || 0, prox = Math.max(0.5, 1 - Math.abs(Ux.fx - (ox != null ? ox : lead.fx)) / 300), TH = (Ux === lead ? 62 : 50) * prox + 22, LF = LIFT[kind] || [0, 0], endT = S[S.length - 1][1];
    if (X && !X.lo) burst(X, Ux.fx, Ux.fy - Ux.h * 0.5, 0.35); try { AU.play('hit_b', { gain: 0.35, rate: 0.9 + Math.random() * 0.2 }); } catch (e) {}
    (function f() { if (!O2.on && !O2.keep) return; var t = (now() - t0) / 1000, k = Math.min(1, t / (endT + 0.06)), dx = c0 + TH * L.eout(k) + LF[0] * L.eout(k), air = t < endT ? -14 * prox * Math.sin(Math.PI * Math.min(1, t / endT)) : 0, b = t - endT, bnc = b > 0 && b < 0.1 ? -3 * Math.sin(b / 0.1 * Math.PI) : 0;
      if (!Ux.hbr) { L.pupFrame(Ux, 0); L.pupSet(Ux, dx, air + bnc, -90 * Math.min(1, t / endT), 1, 1); } else hbrSet(Ux, seqAt(S, t), 0, dx, air + bnc + LF[1] * L.eout(k), LF[1] * L.eout(k));
      if (b > 0 && !Ux.landed) { Ux.landed = 1; if (X && !X.lo) for (var i = 0; i < 3; i++) X.smoke.push({ x: Ux.fx + dx * Ux.away + (i - 1) * 10, y: Ux.fy - 2, vx: (i - 1) * 10, t: 0, dur: 0.6, ph: i }); }
      if (t < endT + 0.2) root.requestAnimationFrame(f); })(); }
  var hbrSet = L.hbrSet;
  /* v3.3 FORGE FIRE (Ernest t4495u): his two picks from the Forge Jet sampler (tools/hanabi/fxsampler.js styles 9 and 10, archival now). Every shape is straight, radial or ballistic (no curled licks, no tails),
   * warm tones only, every glow <= 0.28, hottest tone 255,218,132 (never white). FG.ring = the Pressure-Ring Forge Jet on each teleport hit; FG.plume = the Flaring Furnace Plume on the palm blast.
   * Low tier (iPhone 6s): rings 7 -> 4, sparks halved, plumes drop the dark-red outer layer and the fill plumes go 6 -> 3. Effects are {t, dur, draw(g, k, P, dt)}; X.fg is drawn by draw() on the opener's own canvas, same camera, hit-stop and time scale. */
  var FG = (function () { var GOLD = [255, 214, 120], HOT = [255, 218, 132], ORG = [255, 138, 36], RED = [190, 50, 14];
    function R(a, b) { return a + Math.random() * (b - a); } function C(v, a, b) { return Math.max(a, Math.min(b, v)); } function eo(u) { return 1 - (1 - u) * (1 - u); }
    function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + C(a, 0, 1).toFixed(3) + ')'; } function mix(a, b, u) { return [a[0] + (b[0] - a[0]) * u | 0, a[1] + (b[1] - a[1]) * u | 0, a[2] + (b[2] - a[2]) * u | 0]; }
    function glow(g, x, y, r, c, a) { var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(c, Math.min(0.28, a))); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 6.283); g.fill(); }
    function streaks(F, o) { for (var i = 0; i < o.n; i++) (function () { var an = o.ang + R(-o.spr, o.spr), sp = R(o.sp0, o.sp1), x = o.x + R(-(o.jx || 0), o.jx || 0), y = o.y + R(-(o.jy || 0), o.jy || 0), t0 = o.t0 - R(0, 0.08), vx = Math.cos(an) * sp, vy = Math.sin(an) * sp, ln = R(o.ln0, o.ln1);
      F.push({ t: t0, dur: 0.32, draw: function (g, k, P, dt) { x += vx * dt; y += vy * dt; var m = Math.hypot(vx, vy) || 1; g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(mix(HOT, ORG, k), 1 - k); g.lineWidth = 1.6 * P.S; g.beginPath(); g.moveTo(P.sx(x), P.sy(y)); g.lineTo(P.sx(x - vx / m * ln), P.sy(y - vy / m * ln)); g.stroke(); g.globalCompositeOperation = 'source-over'; } }); })(); }
    function embers(F, o) { for (var i = 0; i < o.n; i++) (function () { var an = o.ang + R(-o.spr, o.spr), sp = R(o.sp0, o.sp1), x = o.x, y = o.y + R(-(o.jy || 0), o.jy || 0), vx = Math.cos(an) * sp, vy = Math.sin(an) * sp, r0 = R(1.1, 2.4), du = R(0.4, 0.7), ph = Math.random() * 9;
      F.push({ t: o.t0 - R(0, 0.1), dur: du, draw: function (g, k, P, dt) { x += vx * dt; y += vy * dt; vy += o.grav * dt; vx *= Math.exp(-1.2 * dt); var a = (1 - k) * (0.7 + 0.3 * Math.sin(k * 40 + ph)); g.globalCompositeOperation = 'lighter'; g.fillStyle = rgba(mix(GOLD, RED, k), a); g.beginPath(); g.arc(P.sx(x), P.sy(y), r0 * (1 - k * 0.4) * P.S, 0, 6.283); g.fill(); g.globalCompositeOperation = 'source-over'; } }); })(); }
    /* the Pressure-Ring Forge Jet: c = { x, y: the fist, bx: his back, dir, lo } */
    function ring(F, c) { var d = c.dir, ex = c.bx + d * 8, nR = c.lo ? 4 : 7, Lr = 150, j;
      F.push({ t: 0, dur: 0.3, draw: function (g, k, P) { var grow = C(k / 0.14, 0, 1), fl = 0.8 + 0.2 * Math.sin(k * 90), a = (1 - Math.max(0, (k - 0.55) / 0.45)) * fl, len = Lr * eo(grow), w = (12 + 4 * (1 - k)) * P.S, X0 = P.sx(c.x), Y0 = P.sy(c.y), X1 = X0 + d * len * P.S, Y1 = Y0 - 3 * P.S; g.globalCompositeOperation = 'lighter';
        var q = g.createLinearGradient(X0, 0, X1, 0); q.addColorStop(0, rgba(HOT, 0.8 * a)); q.addColorStop(0.5, rgba(ORG, 0.8 * a)); q.addColorStop(1, rgba(RED, 0)); g.fillStyle = q; g.beginPath(); g.moveTo(X0, Y0 - w * 0.5); g.lineTo(X1, Y1 - w * 0.12); g.lineTo(X1, Y1 + w * 0.12); g.lineTo(X0, Y0 + w * 0.5); g.closePath(); g.fill();
        g.fillStyle = rgba(RED, 0.3 * a); g.beginPath(); g.moveTo(X0, Y0 - w * 0.9); g.lineTo(X0 + d * len * 0.7 * P.S, Y1 - w * 0.2); g.lineTo(X0 + d * len * 0.7 * P.S, Y1 + w * 0.2); g.lineTo(X0, Y0 + w * 0.9); g.closePath(); g.fill();
        g.fillStyle = rgba(HOT, 0.72 * a); g.beginPath(); g.moveTo(X0, Y0 - w * 0.2); g.lineTo(X0 + d * len * 0.8 * P.S, Y0 - w * 0.03); g.lineTo(X0 + d * len * 0.8 * P.S, Y0 + w * 0.03); g.lineTo(X0, Y0 + w * 0.2); g.closePath(); g.fill(); glow(g, X0, Y0, 30 * P.S, ORG, 0.26 * a); g.globalCompositeOperation = 'source-over'; } });
      F.push({ t: -0.03, dur: 0.3, draw: function (g, k, P) { var a = 1 - k, X = P.sx(ex), Y = P.sy(c.y), len = (22 + 30 * eo(k)) * P.S; g.globalCompositeOperation = 'lighter'; for (var s = -2; s <= 2; s++) { var an = (d > 0 ? 0 : Math.PI) + s * 0.17, ln = len * (1 - Math.abs(s) * 0.22); g.strokeStyle = rgba(s ? ORG : HOT, 0.85 * a); g.lineWidth = (s ? 2.2 : 3.6) * P.S * (1 - k * 0.5); g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(an) * ln, Y + Math.sin(an) * ln); g.stroke(); } glow(g, X, Y, 26 * P.S, GOLD, 0.26 * a); g.globalCompositeOperation = 'source-over'; } }); /* the exit star out of his back */
      for (j = 0; j < nR; j++) (function () { F.push({ t: -j * 0.034, dur: 0.3, draw: function (g, k, P) { var xx = c.x + d * Lr * (0.02 + 0.98 * eo(k)), a = (1 - k) * (j % 2 ? 0.7 : 0.95), X = P.sx(xx), Y = P.sy(c.y - 1), ry = (13 + 30 * k + j * 1.2) * P.S, rx = (3 + 5 * k) * P.S; g.globalCompositeOperation = 'lighter';
        g.strokeStyle = rgba(mix(HOT, ORG, k), a); g.lineWidth = (4.2 - 2.4 * k) * P.S; g.beginPath(); g.ellipse(X, Y, rx, ry, 0, 0, 6.283); g.stroke(); g.strokeStyle = rgba(ORG, 0.6 * a); g.lineWidth = 2.4 * P.S; g.beginPath(); g.ellipse(X, Y, rx * 1.7, ry * 1.18, 0, 0, 6.283); g.stroke(); g.globalCompositeOperation = 'source-over'; } }); })(); /* flat compression rings riding down the jet */
      F.push({ t: -0.03, dur: 0.34, draw: function (g, k, P) { var a = 1 - k, X = P.sx(ex), Y = P.sy(c.y), r = (14 + 58 * eo(k)) * P.S; g.globalCompositeOperation = 'lighter'; g.strokeStyle = rgba(GOLD, 0.8 * a); g.lineWidth = 3 * (1 - k) * P.S; g.beginPath(); g.ellipse(X, Y, r * 0.34, r, 0, 0, 6.283); g.stroke(); g.strokeStyle = rgba(ORG, 0.6 * a); g.lineWidth = 2 * (1 - k) * P.S; g.beginPath(); g.ellipse(X, Y, r * 0.22, r * 0.66, 0, 0, 6.283); g.stroke(); g.globalCompositeOperation = 'source-over'; } }); /* the biggest ring pops out of his back */
      streaks(F, { n: c.lo ? 6 : 14, x: ex, y: c.y, ang: d > 0 ? 0 : Math.PI, spr: 0.18, sp0: 300, sp1: 620, t0: -0.03, ln0: 10, ln1: 22 }); }
    /* the Flaring Furnace Plume: one plume from (x, y) along ang (screen direction, y squashed by the caller): tight for sE world px at the palm, then flaring open into a jagged-edged cone, reach L */
    function plume(F, o) { var x0 = o.x, y0 = o.y, vx = Math.cos(o.ang), vy = Math.sin(o.ang) * 0.55, m = Math.hypot(vx, vy); vx /= m; vy /= m; var nx = -vy, ny = vx, L = o.L, sE = o.sE, nV = o.lo ? 9 : 14, spread = o.spread, lay = o.lo ? [[0.62, ORG, 0.7], [0.34, GOLD, 0.62], [0.1, HOT, 0.45]] : [[1, RED, 0.5], [0.66, ORG, 0.72], [0.36, GOLD, 0.62], [0.11, HOT, 0.45]];
      F.push({ t: o.t0 || 0, dur: o.dur || 0.46, draw: function (g, k, P) { var gr = eo(C(k / 0.3, 0, 1)), a = 1 - Math.max(0, (k - 0.5) / 0.5), len = L * gr, fl = 0.85 + 0.15 * Math.sin(k * 80), li, i; g.globalCompositeOperation = 'source-over';
        for (li = 0; li < lay.length; li++) { var Ly = lay[li], top = [], bot = []; for (i = 0; i <= nV; i++) { var u = i / nV, s = len * u, fw = s > sE ? s - sE : 0, hw = (3.5 + fw * spread * (0.5 + 0.5 * gr)) * Ly[0], jj = (i % 2 ? 1 : -0.4) * (1.4 + hw * 0.15) * Math.random(), px = x0 + vx * s, py = y0 + vy * s; top.push([P.sx(px + nx * (hw + jj)), P.sy(py + ny * (hw + jj))]); bot.push([P.sx(px - nx * (hw + jj)), P.sy(py - ny * (hw + jj))]); }
          var q = g.createLinearGradient(P.sx(x0), P.sy(y0), P.sx(x0 + vx * len), P.sy(y0 + vy * len)); q.addColorStop(0, rgba(Ly[1], Ly[2] * a * fl)); q.addColorStop(0.7, rgba(Ly[1], Ly[2] * a * fl * 0.8)); q.addColorStop(1, rgba(Ly[1], 0)); g.fillStyle = q; g.beginPath(); g.moveTo(top[0][0], top[0][1]); for (i = 1; i <= nV; i++) g.lineTo(top[i][0], top[i][1]); for (i = nV; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]); g.closePath(); g.fill(); } } });
      streaks(F, { n: o.lo ? 3 : 7, x: x0 + vx * sE, y: y0 + vy * sE, ang: Math.atan2(vy, vx), spr: 0.4, sp0: 260, sp1: 640, t0: (o.t0 || 0) - 0.04, ln0: 9, ln1: 22 }); }
    /* the palm blast: a plume to every man (reach = to him + 80) and evenly spread fill plumes between them; palm at (px, py) */
    function blast(F, px, py, men, lo, fwd) { var offs = lo ? [-1.1, 1.1] : [-1.25, -0.6, 0.6, 1.25, -1.57], i; men.forEach(function (m) { var dx = m[0] - px, dy = m[1] - py, dist = Math.hypot(dx, dy); plume(F, { x: px, y: py, ang: Math.atan2(dy / 0.55, dx), L: Math.min(340, Math.max(230, dist + 80)), sE: 22, spread: 0.26, lo: lo, t0: R(0, 0.03) }); });
      for (i = 0; i < offs.length; i++) plume(F, { x: px, y: py, ang: fwd + offs[i] + R(-0.1, 0.1), L: R(150, 210) * (offs[i] === -1.57 ? 0.7 : 1), sE: 20, spread: 0.26, lo: lo, t0: R(0, 0.05) }); /* fill plumes only on the side he is punching toward, so his own body stays clear */
      F.push({ t: 0, dur: 0.4, draw: function (g, k, P) { g.globalCompositeOperation = 'lighter'; glow(g, P.sx(px), P.sy(py), 64 * P.S, ORG, 0.26 * (1 - k)); g.globalCompositeOperation = 'source-over'; } });
      embers(F, { n: lo ? 8 : 20, x: px, y: py, jy: 10, ang: 0, spr: 3.14, sp0: 120, sp1: 380, t0: -0.04, grav: 140 }); }
    function drawAll(F, g, sx, sy, S, dt) { var P = { sx: sx, sy: sy, S: S }, i, e, k; for (i = F.length - 1; i >= 0; i--) { e = F[i]; e.t += dt; if (e.t < 0) continue; k = e.t / e.dur; if (k >= 1) { F.splice(i, 1); continue; } g.save(); try { e.draw(g, k, P, dt); } catch (er) {} g.restore(); } }
        return { ring: ring, blast: blast, draw: drawAll }; })();
  function hit(X, r, Ux, kind, i) { var big = i === 0 ? 1.4 : 1.1; ev('world:op2:hit:' + i + ':' + kind); if (X) { X.frz = i === 0 ? 0.1 : 0.07; var hp = pt(r, kind === 'stag2' ? 2 : 0), dA = Ux.away, a0 = dA > 0 ? 0 : Math.PI, bx = Ux.fx + (Ux.cur || 0) * dA, by = Ux.fy - Ux.h * (kind === 'buckle' ? 0.45 : kind === 'spin' ? 0.68 : 0.58);
      FG.ring(X.fg, { x: hp[0], y: hp[1], bx: bx + dA * Ux.w * 0.22, dir: dA, lo: X.lo }); /* Pressure-Ring Forge Jet (Ernest t4495u): straight jet through his back, flat rings riding down it, no curled licks, smears or wobbling rings */
      X.pools.push({ x: hp[0], y: hp[1], r: 90 * big, a: 0.22, t: 0, dur: 0.22 }); }
    L.camShake(i === 0 ? 6 : 4, i === 0 ? 300 : 200); L.camZ(O2.VZ * (i === 0 ? 1.12 : 1.06), 60); setTimeout(function () { L.camZ(O2.VZ, 240); }, 140);
    try { AU.play(i === 0 ? 'fire_impact' : 'opn_punch', { gain: 0.85 }); AU.play('hit_c', { gain: 0.5, rate: 0.9 + i * 0.07 }); } catch (e) {} react(Ux, kind); }
  function popF(X, r, Ux) { return function (x, y) { burst(X, x, y, 0.55); X.pools.push({ x: x, y: y, r: 50, a: 0.2, t: 0, dur: 0.2 }); try { AU.play('fire_whoosh', { gain: 0.25, rate: 1.3 }); } catch (e) {}
    if (Ux.kind && Ux.kind !== 'flinch') X.cols.push({ x: Ux.fx + (Ux.cur || 0) * Ux.away, y: Ux.fy - 2, t: 0, dur: 0.45, big: 1 }); else if (!Ux.kind) react(Ux, 'flinch'); }; }
  function voidStart(sp) { if (!sp) return null; var S = W.S || 1, vw = (W.vw || 390) / S, vh = (W.vh || 844) / S, m = 400, d = document.createElement('div'); d.className = 'op2void';
    d.style.cssText = 'position:absolute;left:0;top:0;transform:translate3d(' + (W.cam.x - m) + 'px,' + (W.cam.y - m) + 'px,0);background:' + O2.VOID + ';pointer-events:none;z-index:60000;overflow:hidden';
    d.style.setProperty('width', (vw + 2 * m) + 'px', 'important'); d.style.setProperty('height', (vh + 2 * m) + 'px', 'important');
    var c = document.createElement('canvas'), lo = L.lo(), k = lo ? 0.5 : 1; c.width = Math.round((vw + 2 * m) * k); c.height = Math.round((vh + 2 * m) * k); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%'; d.appendChild(c); sp.appendChild(d);
    var g = c.getContext('2d'), E = []; for (var i = 0; i < (lo ? 40 : 90); i++) E.push({ x: Math.random() * c.width, y: Math.random() * c.height, v: (14 + Math.random() * 30) * k, s: (1 + Math.random() * 2.2) * k, ph: Math.random() * 6, a: 0.4 + Math.random() * 0.5 });
    var last = now(); (function f() { if (!d.parentNode) return; var t = now(), dt = Math.min(0.05, (t - last) / 1000); last = t; g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'lighter';
      E.forEach(function (e) { e.y -= e.v * dt; e.x += Math.sin(t / 700 + e.ph) * 6 * dt * k; if (e.y < -4) { e.y = c.height + 4; e.x = Math.random() * c.width; } var tw2 = 0.6 + 0.4 * Math.sin(t / 180 + e.ph); g.fillStyle = 'rgba(255,' + (110 + (e.ph * 20 | 0)) + ',40,' + (e.a * tw2).toFixed(3) + ')'; g.beginPath(); g.arc(e.x, e.y, e.s, 0, 6.283); g.fill(); });
      root.requestAnimationFrame(f); })(); return d; }
  function layers(on) { ['c2amb', 'wtags'].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.visibility = on ? '' : 'hidden'; }); }
  function grpC(U) { var x = O2.px, y = O2.py, n = 1; U.forEach(function (u2) { x += u2.fx; y += u2.fy; n++; }); return [x / n, y / n]; }
  function voidEnd() { layers(1); HB.pups && HB.pups.forEach(function () {}); if (O2.bd) { try { O2.bd.remove(); } catch (e) {} O2.bd = null; } document.querySelectorAll('.op2void').forEach(function (d) { d.remove(); });
    /* the puppets keep lying on the street where they landed: drop them below Ryo's layer */ (HB.pups || []).forEach(function (Ux) { var z = String(Math.round(Ux.fy)); Ux.p.style.zIndex = String(100 + Math.round(Ux.fy)); Ux.shd.style.zIndex = String(99 + Math.round(Ux.fy)); }); }
  /* ---------- Aoi: the same trigger, then her silhouette world ---------- */
  function aoi(r, q, M, flip, done, lv2) { var X = fxStart(), dir = flip ? -1 : 1, T = [], P = null; O2.home = { x: r.x, y: r.y, r: r }; L.hbrPre(M);
    var c = document.createElement('i'); c.className = 'wamb opnp skp op2a'; c.style.backgroundImage = 'url(' + IMG.aoi_sks + ')'; c.style.backgroundSize = '500% 200%';
    var a = r.amb = { row: 0, fr: 0, flip: flip, n: 5, sh: 'sks', el: c, vert: false, hit: 9, opn: 1, map: null, bi: r.el.style.backgroundImage }; r.el.appendChild(c); r.el.style.backgroundImage = 'none'; r.el.classList.add('ambing'); place(r, 0);
    L.camInit(r.x, r.y - 40); L.camZ(1.6, 950); lowOn(); tremble(X, 1050, 1.5, 6); ev('world:op2:aoi:' + M.length); try { AU.play('charge', { gain: 0.45, rate: 1.1 }); } catch (e) {}
    /* charging: violet ink motes drawn in to her hilt */
    if (X) { X.t0a = now(); (function mt() { if (!X.on || !O2.on || now() - X.t0a > 1000) return; var hp = opnFramePt(r, 206, 236, flip); for (var i = 0; i < (X.lo ? 1 : 3); i++) { var an = Math.random() * 6.283, dd = 40 + Math.random() * 30; X.p.push({ x: hp[0] + Math.cos(an) * dd, y: hp[1] + Math.sin(an) * dd * 0.7, vx: -Math.cos(an) * dd * 2.2, vy: -Math.sin(an) * dd * 1.5, l: 0.42, l0: 0.42, c: ['150,90,230', '200,160,255', '110,60,190'][i % 3], s: 1.6, gr: 0 }); } root.requestAnimationFrame(mt); })(); }
    at2(T, 720, function () { try { AU.play('whoosh', { gain: 0.3, rate: 1.2 }); } catch (e) {} });
    at2(T, 800, function () { P = plan(r, M, dir, O2.RUSHIN + 300); rushIn(r, P, O2.RUSHIN + 300); });
    at2(T, O2.TRIG, function () { L.camZ(1.0, 900); ev('world:op2:rushin'); });
    at2(T, O2.TRIG + O2.RUSHIN, function () { (P || []).forEach(function (o) { o.done = true; o.m.s.runK = 0; try { waddle(o.m.s, 0, Math.atan2(r.y - o.m.s.y, r.x - o.m.s.x)); } catch (e) {} }); fxStop(X); L.camOff();
      c.remove(); r.amb = null; r.el.classList.remove('ambing'); r.el.style.backgroundImage = a.bi; place(r, 0); O2.void = 0; SK.INK = 1; layers(0); SK.onColour = function () { layers(1); }; var skKeep = { IN: SK.IN, OUT: SK.OUT, CAM: SK.CAM, BEAT: SK.BEAT }; SK.IN = [0, 1]; SK.OUT = 1; SK.BEAT = 150; /* v3.1 (t4492u): a camera beat per man, at v2's fast slash pace (v2 was 100 ms a man; 4 frames each at 30 fps) */ SK.CAM = [[200, 1.35, 320], [0, 1.5, 80], [520, 1.25, 400]]; /* hard cuts in and out of her world (no fades), framed as close as Ryo's void so her face reads */ /* the street's rain and lamp light stay out of her world */
      SK.play(r, q, M, 'aoi', lv2, flip, function () { SK.IN = skKeep.IN; SK.OUT = skKeep.OUT; SK.CAM = skKeep.CAM; SK.BEAT = skKeep.BEAT; SK.INK = 0; SK.onColour = null; /* the regular Senko Arc stays as approved */ ev('world:op2:end'); O2.endT = now(); lowOff(); O2.on = 0; layers(1); done(); }); });
    run(T); }
  function cleanWhenBattle(X, r) { var t0 = now(); (function w() { var g = document.getElementById('game'), on = g && g.classList.contains('on'); if (on || now() - t0 > 6000 || (!W.opnOn && !W.busy && !document.getElementById('wswirl') && now() - t0 > 2500 && !O2.keep)) { clean(X, r); ev('world:op2:clean:' + (on ? 'battle' : 'time')); return; } setTimeout(w, 40); })(); }
  function clean(X, r) { O2.on = 0; O2.void = 0; voidEnd(); fxStop(X); L.camOff(); L.pupClean(); var h = O2.home; if (h && h.shd) h.shd.style.visibility = ''; if (r && r.amb && r.amb.sh === 'op2') { try { r.amb.el.style.translate = ''; opnPoseEnd(r); } catch (e) {} } (O2.men || []).forEach(function (m) { if (m.s) m.s.runK = 0; }); O2.home = null; }
  /* ---------- fire ---------- */
  function fire(who, via) { if (O2.on) return false; var r0 = W.ryo; if (!ready(who) || !opnCtxOk()) return false; var M = men(); if (!M.length) return false;
    if (who !== SAVE.act) { if (!switchChar(who)) return false; try { ofApply && ofApply(who); } catch (e) {} }
    var r = W.ryo; M = men(); if (!M.length) return false; var q = M.slice().sort(function (a, b) { return Math.hypot(a.s.x - r.x, a.s.y - r.y) - Math.hypot(b.s.x - r.x, b.s.y - r.y); })[0], flip = (M.reduce(function (s, m) { return s + m.s.x; }, 0) / M.length) < r.x;
    O2.on = 1; O2.men = M; hideUI(); W.opnOn = { mode: 'sp2', q: q, who: who, men: M }; W.busy = true; W.path = []; W.arrive = null; W.ambT = null; r.v = 0; W.run = false; try { stickEnd(); } catch (e) {} if (W.opnTag) W.opnTag.style.display = 'none';
    SAVE.sp = O2.START_SP; try { hud(); } catch (e) {} save(); r.dir = flip ? 1 : 2; ev('world:opn:fire:sp2:' + who + ':' + q.id + ':' + M.length + ':' + (via || 'tap'));
    var fin = function () { O2.on = 0; go(q, who, M); };
    if (who === 'ryo') ryo(r, q, M, flip, fin); else aoi(r, q, M, flip, fin, false); return true; }
  function go(q, who, M) { var ok = false; W.busy = false; W.opnPend = { k: 'sp2', up: 0, who: who, n: M.length }; W.op2Wave = { who: who, n: M.length, t: now() };
    try { if (W.inside && q.c2 && q.crew) { var fac = typeof g38tFacOf === 'function' ? g38tFacOf(q) : null; if (fac && typeof g38tRoam === 'function' && g38tRoam()) c2GangProvoke(fac, 'fight'); var Ma = M.filter(function (o) { return o.s && !o.off && o.crew === q.crew; }), cm0 = c2v2Men; c2v2Men = function (k) { return k === q.crew ? Ma.slice() : cm0.apply(this, arguments); };
        try { ok = c2v2Go(q, 'opener'); } finally { c2v2Men = cm0; } if (ok && !W.wavePend && Ma.length > 3) { var o2 = c2v2Order(Ma).slice(0, 6), w1 = o2.slice(0, 3); if (w1.indexOf(q) < 0) { var bmp = w1[2]; w1[2] = q; o2 = w1.concat([bmp]).concat(o2.slice(3).filter(function (x) { return x !== q; })); } var w2 = o2.filter(function (x) { return w1.indexOf(x) < 0; }).slice(0, WAVE.max); /* a street crew fights in one wave: the opener pulls them all, so the rest come as wave 2 (the battle holds 3 + 3) */
          W.c2v2Wv = { crew: q.crew, bk: false }; W.wavePend = { t: c2v2Now(), grp: w1.slice(), list: W.dgF, cap: Math.min(WAVE.max, 3), next: w2, inside: !!W.inside, dgm: W.inside && W.inside.id }; } ev('world:op2:go:' + Ma.length + ':' + (W.wavePend ? 'w2+' + W.wavePend.next.length : 'w1')); }
      else if (!W.inside) { var grp = M.filter(function (o) { return W.roam.indexOf(o) >= 0; }); W.roam = W.roam.filter(function (o) { return grp.indexOf(o) < 0; }); W.forced = null; grp.forEach(crowdGone); grp.forEach(function (o) { o.s.el.classList.remove('roam', 'emerge'); W.foes.push({ s: o.s, tx: null, ty: null }); }); W.fLv = grpLv(grp); fight(grp.map(function (o) { return o.id; }), false, { place: areaName(q.s.x, q.s.y) }); ok = true; } } catch (e) { ev('world:op2:err:go:' + (e && e.message)); }
    if (!ok) { W.opnPend = null; W.op2Wave = null; ev('world:op2:abort'); } W.opnOn = null; }
  /* ---------- battle side: every man (both waves) starts down the Special's damage; never lethal ---------- */
  var om0 = root.FFF_OPN_MATCH; root.FFF_OPN_MATCH = function (ST, story) { var b = ST && ST.b, c = story && story.ctx || {}, P = c.opn, w2 = W.op2Wave;
    var isW2 = c.wave && c.wave.n !== 1 && w2 && now() - w2.t < 600000; if (!(P && P.k === 'sp2') && !isW2) return om0.apply(this, arguments); if (!b || !b.grp) return null;
    if (story.boss || story.mini || c.c2boss || c.c2lm || c.mini) return null; var hero = b.s && b.s[0], dmg = Math.round((hero && hero.sig && hero.sig.v) || (STORY && STORY.bondDmg) || 24);
    b.grp.filter(Boolean).forEach(function (s) { s.hp = Math.max(1, (s.hp | 0) - dmg); });
    /* t4515u: the man Ryo floored opens the card battle the regular downed way (the same standard acDownOpen as a Cheap Shot that does not KO: he gets up normally); battle rules unchanged; no Ch3 */
    if (!isW2 && story.ctx && !b.grp.some(function (s) { return s && /^(c3_|mb3_)/.test(s.ch || ''); })) { story.ctx.acDown = 1; ev('world:op2:down:open'); }
    if (!c.wave || c.wave.n === (c.wave.of || c.wave.max || 2)) W.op2Wave = null;
    ev('world:op2:match:' + (isW2 ? 'w' + c.wave.n : 'w1') + ':' + dmg + ':' + b.grp.length); return { reel: 1, fl: 'REELING', log: 'Every one of them starts the fight hurt (\u2212' + dmg + ').' }; };
  /* the head count (FFF_HA: 1 / 2 / 3 men a fight by difficulty) would cut the pulled crew back down; for this opener's own fights every pulled man stays (3 a wave) */
  var fg0 = fight; fight = function (grp, boss, ctx) { var H = root.FFF_HA, w = W.op2Wave; if (!H || !w || boss || !ctx || now() - w.t > 600000 || O2.ALL === 0) return fg0.apply(this, arguments); var n0 = H.n; H.n = function () { return 3; };
    try { ev('world:op2:fight:' + (grp || []).length + ':w' + (ctx.wave ? ctx.wave.n : 1)); return fg0.apply(this, arguments); } finally { H.n = n0; } };
  O2.fire = fire; O2.men = null; O2.list = men; O2.ready = ready; O2.frame = frame; O2.clean = function () { clean(O2.X, W.ryo); };
  try { if (typeof ofApply === 'function' && W && W.ryo) ofApply('ryo'); } catch (e2) {}
  ev('world:op2:ready');
} catch (eO2) { try { ev('world:op2:err:' + (eO2 && eO2.message)); } catch (e3) {} } })();
/* @@OPENER2_END */
