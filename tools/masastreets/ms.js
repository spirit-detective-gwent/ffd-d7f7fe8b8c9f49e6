/* FFF_MS (masastreets): Masa's other four streets as stealth street maps (Erik t1446u/t1447u; design in /workspace/masa-streets/PLAN.md).
 * The Wagashi engine (tools/wagastealth/ws.js) is instanced once per street through its MS_HOOK registry (__MSDEF): same rules, same
 * transitions (title card, Flip intro, whistle, red takeover wave, stamp, auto-return), each street with its own code-painted art,
 * battle stage, crew data and twist. The takeover quest (cq2_tk_dep) is rewired: no town-map crews; each street's win feeds the
 * old chain (bridge + Minato-so -> quay -> approach -> the yard door). No always-on loops: twists ride the street's own frame. */
(function () {
  try {
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || !root.FFF_WST) { try { ev('world:ms:skip'); } catch (e0) {} return; }
  var MS = root.FFF_MS = { v: 1, live: true, streets: {}, list: [], CFG: { minatoCancelsApproach: false /* Erik: only Wagashi's scout counts for the clean discount */ } };
  var ART = /*@MSART@*/null;
  var MK = /*@ENGINE@*/null;
  function evm(k) { try { ev('world:ms:' + k); } catch (e) {} }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evm('err:later:' + (e && e.message)); } }, ms); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function gbusy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.ambOn || W.opnOn); }
  function anySeq() { return MS.list.some(function (D) { var a = MS.streets[D.id].api; return a && a.seq(); }); }
  /* the depot reads its starting Heat from the Alert, capped at 3 (PLAN 2) */
  try { var WST = root.FFF_WST; if (WST && WST.alert) WST.depotHeat0 = function () { return Math.min(3, WST.alert() | 0); }; } catch (eH) {}
  /* ---------------- art: code-painted webp (tools/masastreets/paint/*.py), decoded on first use ---------------- */
  var IMC = {};
  function img(id, k) { var key = id + ':' + k; if (IMC[key]) return IMC[key]; var a = ART && ART[id] && ART[id][k], im = new Image(); if (a) im.src = a; IMC[key] = im; return im; }
  function paintFrom(D, red) { var c = document.createElement('canvas'); c.width = Math.round(D.street.w * 1.5); c.height = Math.round(D.street.h * 1.5); var im = img(D.id, red ? 'red' : 'night');
    var draw = function () { try { c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); } catch (e) {} }; if (im.complete && im.naturalWidth) draw(); else im.addEventListener('load', draw, { once: true }); return c; }
  function preload(D) { img(D.id, 'night'); img(D.id, 'red'); img(D.id, 'bt'); }
  /* ---------------- styles (small UI sits top-right under the map + menu buttons, styled like them: Erik's rule) ---------------- */
  function css() { if (document.getElementById('mscss')) return; var st = document.createElement('style'); st.id = 'mscss'; st.textContent = [
    '#msChip{position:absolute;right:8px;top:calc(env(safe-area-inset-top,0px) + 134px);z-index:420;pointer-events:none;font:800 12px/1 system-ui,sans-serif;color:#f4ead2;background:linear-gradient(#2a2f55,#181b33);border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(160,170,230,.45);padding:6px 9px;display:none;gap:7px;align-items:center}',
    '#msChip.on{display:flex}#msChip i{font-style:normal;opacity:.4;transition:opacity .15s,color .15s}#msChip i.hot{opacity:1;color:#ffb347;text-shadow:0 0 6px rgba(255,170,60,.8)}#msChip b{font-size:7.5px;letter-spacing:.12em;color:#aeb6e6}',
    '.msbeam{position:absolute;left:0;top:0;pointer-events:none;z-index:58;opacity:0;transition:opacity .12s;border-radius:46% 46% 12% 12%;mix-blend-mode:screen}.msbeam.on{opacity:1}',
    '.msscoot{position:absolute;left:0;top:0;width:26px;height:60px;pointer-events:none;display:none}.msscoot.on{display:block}',
    '.msglow{position:absolute;width:220px;height:220px;margin:-110px 0 0 -110px;border-radius:50%;pointer-events:none;z-index:57;opacity:0;transition:opacity .5s;background:radial-gradient(closest-side,rgba(255,236,170,.55),rgba(255,210,120,.18) 55%,rgba(255,200,110,0))}.msglow.on{opacity:1}',
    '.mslamp{position:absolute;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;pointer-events:none;z-index:57;opacity:0;background:radial-gradient(closest-side,rgba(255,220,140,.6),rgba(255,200,110,0))}.mslamp.fl{animation:msFl .3s steps(2) 5}@keyframes msFl{0%{opacity:.85}50%{opacity:.05}100%{opacity:.85}}'
    ,'.msveil{position:absolute;left:0;top:0;pointer-events:none;z-index:7000;opacity:0;background:radial-gradient(60% 18% at 30% 20%,rgba(190,214,214,.85),rgba(190,214,214,0)),radial-gradient(70% 16% at 70% 45%,rgba(190,214,214,.8),rgba(190,214,214,0)),radial-gradient(60% 18% at 35% 72%,rgba(190,214,214,.85),rgba(190,214,214,0)),radial-gradient(80% 20% at 60% 92%,rgba(190,214,214,.8),rgba(190,214,214,0)),linear-gradient(rgba(170,196,198,.35),rgba(170,196,198,.35))}'
    ,'.mshorn{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;pointer-events:none;z-index:7001;background:radial-gradient(closest-side,rgba(255,80,60,.8),rgba(255,80,60,0));animation:msHorn 1.2s ease-out forwards}@keyframes msHorn{0%{opacity:0;transform:scale(.5)}30%{opacity:1}100%{opacity:0;transform:scale(1.3)}}'
    ,'.msfork{position:absolute;left:0;top:0;width:64px;height:96px;pointer-events:none;transform-origin:0 0}.msfork .msbcn{opacity:.25}.msfork.back .msbcn{opacity:1;filter:drop-shadow(0 0 4px #ff9a2a)}'
    ,'.mstower{position:absolute;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;pointer-events:none;z-index:56;opacity:0;background:radial-gradient(closest-side,rgba(255,236,190,.45),rgba(255,220,160,.12) 60%,rgba(255,220,160,0));transition:opacity .6s}.mstower.on{opacity:1}'
    ,'.mssiren{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;pointer-events:none;z-index:2400;opacity:0;background:radial-gradient(closest-side,rgba(255,170,40,1),rgba(255,140,20,.35) 55%,rgba(255,140,20,0))}.mssiren.blink{animation:msSir .5s steps(2,jump-none) var(--n,1)}@keyframes msSir{0%{opacity:1}100%{opacity:0}}'
    ,'#wsHud.ms{left:auto;right:8px;top:calc(env(safe-area-inset-top,0px) + 62px);transform:none;background:linear-gradient(#2a2f55,#181b33);border:0;border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(160,170,230,.45);padding:6px 9px;gap:6px;letter-spacing:.02em}'
    ,'#wsHud.ms .nm{color:#f4ead2}#wsHud.ms .ct{color:#aeb6e6;font-variant-numeric:tabular-nums}#wsHud.ms svg.eye{display:block}'
    ,'#wsWh.ms{left:auto;bottom:auto;right:8px;top:calc(env(safe-area-inset-top,0px) + 98px);color:#f4ead2;background:linear-gradient(#2a2f55,#181b33);border:0;border-radius:13px;box-shadow:0 2px 6px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(160,170,230,.45);padding:6px 10px;font-size:11.5px}'
  ].join('\n'); document.head.appendChild(st); }
  /* the street chip, top-right under the map + menu buttons: eye (open = unseen, slashed = spotted), street name, n/N down */
  function eye(seen) { return '<svg class="eye" width="18" height="12" viewBox="0 0 18 12"><path d="M1 6 Q9 -2 17 6 Q9 14 1 6 Z" fill="none" stroke="' + (seen ? '#ff6a5a' : '#7ee08a') + '" stroke-width="1.6"/><circle cx="9" cy="6" r="2.4" fill="' + (seen ? '#ff6a5a' : '#7ee08a') + '"/>' + (seen ? '<path d="M2 11 L16 1" stroke="#ff6a5a" stroke-width="1.8"/>' : '') + '</svg>'; }
  function hudHtml(D) { return function (s, n, N, cy) { return eye(!!s.seen) + '<span class="nm">' + D.street.name + '</span><span class="ct">' + n + '/' + N + '</span>' + (cy ? '<span class="cy">' + cy + '</span>' : ''); }; }
  var CHIP = null;
  function chip(html) { var w = document.getElementById('world'); if (!w) return; if (!html) { if (CHIP) CHIP.classList.remove('on'); return; } css();
    if (!CHIP || !CHIP.isConnected) { CHIP = document.createElement('div'); CHIP.id = 'msChip'; w.appendChild(CHIP); } if (CHIP._h !== html) { CHIP._h = html; CHIP.innerHTML = html; } CHIP.classList.add('on'); }
  MS.chip = function () { return CHIP && CHIP.isConnected && CHIP.classList.contains('on') ? CHIP.textContent : ''; };
  function el(cls, html) { var e = document.createElement('div'); e.className = cls; if (html) e.innerHTML = html; layer.appendChild(e); W.ints.push({ el: e }); return e; }
  /* ---------------- the takeover stamp (Erik t1451u): one shared, code-painted hanko treatment for every street ----------------
     FFF_STAMP.show({ name, ground, color: 'r,g,b', glyph }) -> element (caller fades it: style.opacity = 0, then removes it).
     A red square seal (worn edge, carved glyph, inner frame) punched in over an ink splash, the street name in clean bold type,
     a thin gold rule and the ground line. Painted once on a canvas per show; the only motion is two finite CSS transitions. */
  function stampCss() { if (document.getElementById('msstampcss')) return; var st = document.createElement('style'); st.id = 'msstampcss'; st.textContent = [
    '#wsStamp.mss{position:absolute;left:50%;top:41%;z-index:3200;pointer-events:none;transform:translate(-50%,-50%);text-align:center;opacity:0;transition:opacity .3s;width:300px;padding:18px 0 16px;background:radial-gradient(closest-side,rgba(10,8,14,.62),rgba(10,8,14,.35) 70%,rgba(10,8,14,0))}',
    '#wsStamp.mss,#wsStamp.mss.on{border:0;border-radius:0;box-shadow:none;color:#f7f0e4;transform:translate(-50%,-50%)}#wsStamp.mss.on{opacity:1}',
    '#wsStamp.mss canvas{display:block;margin:0 auto;width:150px;height:150px;transform:scale(2.1) rotate(-9deg);opacity:0;transition:transform .26s cubic-bezier(.2,1.5,.35,1),opacity .12s}',
    '#wsStamp.mss.on canvas{transform:scale(1) rotate(-4deg);opacity:1}',
    '#wsStamp.mss b{display:block;margin-top:2px;font:800 23px/1.1 system-ui,-apple-system,"Helvetica Neue",sans-serif;letter-spacing:.02em;color:#f7f0e4;text-shadow:0 2px 6px rgba(0,0,0,.6);opacity:0;transform:translateY(6px);transition:opacity .3s .16s,transform .35s .16s}',
    '#wsStamp.mss u{display:block;width:0;height:1px;margin:9px auto 8px;background:linear-gradient(90deg,rgba(217,178,90,0),#e2bd68 20%,#f3d48c 50%,#e2bd68 80%,rgba(217,178,90,0));transition:width .45s .22s ease-out}',
    '#wsStamp.mss i{display:block;font:700 10.5px/1 system-ui,sans-serif;font-style:normal;letter-spacing:.36em;text-transform:uppercase;color:#e2bd68;opacity:0;transition:opacity .3s .3s}',
    '#wsStamp.mss.on b,#wsStamp.mss.on i{opacity:1;transform:none}#wsStamp.mss.on u{width:190px}'
  ].join('\n'); document.head.appendChild(st); }
  function sealPaint(cv, col, glyph, seed) { var D = 2, S = 150, x = cv.getContext('2d'); cv.width = cv.height = S * D; x.scale(D, D);
    var rs = seed || 7; function rnd() { rs = (rs * 16807) % 2147483647; return rs / 2147483647; }
    var cx = S / 2, cy = S / 2, ink = 'rgba(' + col + ',', c = col.split(',').map(Number), dk = 'rgb(' + Math.round(c[0] * .62) + ',' + Math.round(c[1] * .5) + ',' + Math.round(c[2] * .5) + ')';
    /* ink splash: spatter dots + a few streaks thrown out from the impact */
    for (var i = 0; i < 46; i++) { var a = rnd() * 6.283, r = 50 + rnd() * 24, s = 0.8 + rnd() * rnd() * 5; x.fillStyle = ink + (0.55 + rnd() * 0.4) + ')'; x.beginPath(); x.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, s, 0, 6.283); x.fill(); }
    for (i = 0; i < 9; i++) { var a2 = rnd() * 6.283, r0 = 48, r1 = 58 + rnd() * 16, w = 1.5 + rnd() * 2.5; x.strokeStyle = ink + '.8)'; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx + Math.cos(a2) * r0, cy + Math.sin(a2) * r0); x.lineTo(cx + Math.cos(a2) * r1, cy + Math.sin(a2) * r1); x.stroke(); }
    /* the seal: a square with a worn, slightly uneven edge */
    var h = 47; x.beginPath(); var P = []; for (var k = 0; k < 4; k++) for (var j = 0; j < 12; j++) { var t = j / 12, e = (rnd() - 0.5) * 2.2, p;
      if (k === 0) p = [cx - h + 2 * h * t, cy - h + e]; else if (k === 1) p = [cx + h + e, cy - h + 2 * h * t]; else if (k === 2) p = [cx + h - 2 * h * t, cy + h + e]; else p = [cx - h + e, cy + h - 2 * h * t]; P.push(p); }
    P.forEach(function (p, n) { if (n) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.closePath();
    var g = x.createLinearGradient(cx - h, cy - h, cx + h, cy + h); g.addColorStop(0, 'rgb(' + col + ')'); g.addColorStop(1, dk); x.fillStyle = g; x.fill();
    /* carved glyph + inner frame (paper shows through) */
    x.globalCompositeOperation = 'destination-out'; x.lineWidth = 3; x.strokeStyle = '#000'; x.strokeRect(cx - h + 7, cy - h + 7, 2 * h - 14, 2 * h - 14);
    x.font = '900 60px "Noto Serif CJK JP","Hiragino Mincho ProN","Yu Mincho",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#000'; x.fillText(glyph || '\u7d05', cx, cy + 3);
    /* wear: small bites and a dry-brush streak where the ink didn't take */
    for (i = 0; i < 160; i++) { x.globalAlpha = 0.25 + rnd() * 0.6; x.beginPath(); x.arc(cx - h + rnd() * 2 * h, cy - h + rnd() * 2 * h, 0.4 + rnd() * 1.3, 0, 6.283); x.fill(); }
    x.globalAlpha = 0.35; x.lineWidth = 5; x.beginPath(); x.moveTo(cx - h, cy + h * 0.55); x.bezierCurveTo(cx - 10, cy + h * 0.3, cx + 10, cy + h * 0.75, cx + h, cy + h * 0.4); x.stroke();
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
  root.FFF_STAMP = { v: 1, show: function (o) { stampCss(); var w = document.getElementById('world'); if (!w) return null;
    var st = document.createElement('div'); st.id = 'wsStamp'; st.className = 'mss'; var cv = document.createElement('canvas'); sealPaint(cv, o.color || '214,36,58', o.glyph, (o.name || '').length * 131 + 7);
    var b = document.createElement('b'), u = document.createElement('u'), i = document.createElement('i'); b.textContent = o.name || ''; i.textContent = o.ground || '';
    st.appendChild(cv); st.appendChild(b); st.appendChild(u); st.appendChild(i); w.appendChild(st); void st.offsetWidth; st.classList.add('on'); return st; } };
  /* ---------------- the takeover quest (tk.js cq2_tk_dep) ---------------- */
  function tkOn() { var s = S(); return s.e.run_fac === 'arc' && s.q.cq2_tk_dep != null && s.q.cq2_tk_dep !== 9; }
  function tkT() { var e = E(); if (!e.tk || typeof e.tk !== 'object') e.tk = {}; return e.tk; }
  function tkActive(id) { if (!tkOn()) return false; var t = tkT(); if (t['w_' + id]) return false; return (id === 'br' || id === 'mi') ? t.dep === 'br' : t.dep === id; }
  MS.active = tkActive;
  var FL = 0;
  function flush() { /* back on the town map: a street taken in its own room moves the old chain on (vendor beat, journal, next stage) */
    if (FL || room() !== 'town' || gbusy() || anySeq() || !tkOn()) return; var TK = root.FFF_TKQ; if (!TK || !TK.quietTake) return;
    for (var i = 0; i < MS.list.length; i++) { var D = MS.list[i], st = E()['ms_' + D.id]; if (!(st && st.st === 'done') || tkT()['w_' + D.tk]) continue;
      FL = 1; var s = S(); (D.legacy || []).forEach(function (k) { s.f[k] = 1; }); if (D.tk === 'mi' && !st.rode) tkT().sc = 1; /* his scout never rode: no town ride-off */
      TK.quietTake(D.tk); sv(); evm('take:' + D.id);
      (function (D) { later(500, function () { try { if (TK.popStreets) TK.popStreets(); } catch (e) {} later(350, function () { FL = 0; try { TK.advance(D.tk); } catch (e2) { evm('err:adv:' + (e2 && e2.message)); } evm('adv:' + D.tk); }); }); })(D);
      return; } }
  MS.flush = flush;
  /* ---------------- the twists ---------------- */
  var TW = MS.TW = {};
  function scootSvg() { return '<svg width="26" height="60" viewBox="0 0 26 60" style="overflow:visible"><rect x="9" y="0" width="8" height="12" rx="3" fill="#26262e" stroke="#17141a" stroke-width="1.5"/><rect x="9" y="47" width="8" height="12" rx="3" fill="#26262e" stroke="#17141a" stroke-width="1.5"/>' +
    '<rect x="4" y="9" width="18" height="40" rx="8" fill="#b8323a" stroke="#17141a" stroke-width="2"/><path d="M1 12 L25 12" stroke="#c9c9d2" stroke-width="3" stroke-linecap="round"/><rect x="7" y="27" width="12" height="16" rx="4" fill="#1a1422"/>' +
    '<circle cx="13" cy="24" r="6.5" fill="#e07a2c" stroke="#17141a" stroke-width="1.6"/><circle cx="13" cy="22.5" r="4" fill="#1a1422"/><ellipse cx="13" cy="2" rx="4" ry="2.4" fill="#fff6c0"/></svg>'; }
  /* BRIDGE: Headlight Run. One analytic clock (paused whenever something owns the screen, restarts at "quiet" after a fight).
     quiet -> tell (engine whine, far-end glow, lamps flicker, chip lights) -> pass (one beam band down a lane). In the band and not hidden = seen.
     Men in the band are dazzled: cones off for T.glare s. */
  TW.sweeps = function (D, ns) {
    var T = D.twist, tc = 0, wb = false, B = null, SC = null, GL = null, LP = [], ph0 = '', dir0 = 0;
    function A() { return ns.api; }
    function q() { return T.period - T.tell - T.pass; }
    ns.clock = function (t) { if (t != null) { tc = t; ph0 = ''; } return tc; };
    ns.phase = function () { return ph0; };
    function mk() { B = el('msbeam'); SC = el('msscoot', scootSvg()); GL = el('msglow'); LP = (T.lamps || []).map(function (p) { var e = el('mslamp'); e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; e.dataset.k = p[0] < 300 ? 'W' : 'E'; return e; }); }
    function off() { if (B) B.classList.remove('on'); if (SC) SC.classList.remove('on'); if (GL) GL.classList.remove('on'); LP.forEach(function (e) { e.classList.remove('fl'); }); }
    function chipL(k) { chip('<b>LANES</b><i class="' + (k === 'W' ? 'hot' : '') + '">\u2193</i><i class="' + (k === 'E' ? 'hot' : '') + '">\u2191</i>'); }
    function clearGlare() { var a = A(); if (!a) return; a.MEN.forEach(function (f) { if (f.msGl) { f.msGl = 0; f.off = 0; try { a.coneDraw(f); } catch (e) {} } }); }
    function phase(st, k, L) { var a = A(); evm('bridge:' + st + ':' + k);
      if (st === 'quiet') { off(); chipL(''); return; }
      if (st === 'tell') { chipL(k); try { a.sfx('scooter'); } catch (e) {} var cx = (L.x[0] + L.x[1]) / 2; GL.style.left = cx + 'px'; GL.style.top = (L.from < L.to ? 150 : D.street.h - 10) + 'px'; GL.classList.add('on');
        LP.forEach(function (e) { if (e.dataset.k === k) { e.classList.remove('fl'); void e.offsetWidth; e.classList.add('fl'); } }); return; }
      if (st === 'pass') { GL.classList.remove('on'); var dir = L.to > L.from ? 1 : -1; dir0 = dir; var w = L.x[1] - L.x[0];
        B.style.width = w + 'px'; B.style.height = (T.len + T.tail) + 'px';
        B.style.background = 'linear-gradient(' + (dir > 0 ? 'to bottom' : 'to top') + ',rgba(255,250,215,0) 0%,rgba(255,250,215,.55) ' + Math.round(T.tail / (T.len + T.tail) * 100) + '%,rgba(255,244,190,.32) 70%,rgba(255,240,180,0) 100%)';
        B.classList.add('on'); SC.classList.add('on'); } }
    function pass(u, k, L) { var a = A(), dir = dir0, head = L.from + (L.to - L.from) * u, y0 = Math.min(head - dir * T.tail, head + dir * T.len), y1 = Math.max(head - dir * T.tail, head + dir * T.len), cx = (L.x[0] + L.x[1]) / 2;
      B.style.transform = 'translate3d(' + L.x[0] + 'px,' + y0.toFixed(0) + 'px,0)'; SC.style.transform = 'translate3d(' + (cx - 13) + 'px,' + (head - 30).toFixed(0) + 'px,0) rotate(' + (dir > 0 ? 180 : 0) + 'deg) scale(' + (D.scale || 1) + ')'; SC.style.zIndex = 100 + Math.round(head);
      a.live().forEach(function (f) { if (f.s.x >= L.x[0] - 6 && f.s.x <= L.x[1] + 6 && f.s.y >= y0 && f.s.y <= y1) { if (!f.msGl) evm('glare:' + f.key); f.msGl = T.glare; f.off = 1; } });
      var r = W.ryo; if (r && r.x >= L.x[0] - 4 && r.x <= L.x[1] + 4 && r.y >= y0 && r.y <= y1 && !a.hidden()) {
        var best = null, bd = 1e9; a.live().forEach(function (f) { if (f.p.scout) return; var d = Math.hypot(f.s.x - r.x, f.s.y - r.y); if (d < bd) { bd = d; best = f; } });
        if (best) { evm('bridge:beam:ryo'); best.msGl = 0; best.off = 0; a.spotted(best, 'beam'); } } }
    return {
      pop: function () { tc = 0; ph0 = ''; wb = false; mk(); chipL(''); },
      leave: function () { chip(''); B = SC = GL = null; LP = []; },
      tick: function (dt) { var a = A(); if (!a) return; if (!B || !B.isConnected) mk(); var s = a.ST();
        if (s.st === 'done' || s.fin) { if (ph0 !== 'end') { ph0 = 'end'; off(); clearGlare(); chip(''); } return; }
        a.MEN.forEach(function (f) { if (f.msGl > 0) { f.msGl -= dt; if (f.msGl <= 0) { f.msGl = 0; f.off = 0; } } });
        if (a.busy() || W.wsSeen || a.grace() > 0) { if (!wb) { wb = true; off(); } return; }
        if (wb) { wb = false; tc = Math.floor(tc / T.period) * T.period; ph0 = ''; clearGlare(); }
        tc += dt; var P = T.period, ph = tc % P, i = Math.floor(tc / P), k = T.pattern[i % T.pattern.length], L = T.lanes[k], qq = q();
        var st = ph < qq ? 'quiet' : ph < qq + T.tell ? 'tell' : 'pass'; if (st !== ph0) { ph0 = st; phase(st, k, L); }
        if (st === 'pass') pass((ph - qq - T.tell) / T.pass, k, L); }
    };
  };
  /*@TWISTS@*/
  /* ---------------- one street = one engine instance ---------------- */
  var BAN = { cloth: '#d6243a', glyph: '\u7d05', slip: '#8a5ad8', lan: '255,60,60', lanFill: '#e0303e' };
  function cnt(base, fewer) { var o = {}; [1, 2, 3].forEach(function (k) { Object.defineProperty(o, k, { enumerable: true, get: function () { return Math.max(0, base - (fewer ? fewer() : 0)); } }); }); return o; }
  function fewerOf(id) { return function () { var w = root.FFF_WST, n = 0; try { n = w && w.quayFewer ? w.quayFewer() : 0; } catch (e) {}
    if (id === 'approach' && MS.CFG.minatoCancelsApproach) { var m = E().ms_minato; if (m && m.rode) n = 0; } return n; }; }
  function routeOf(D) { return { id: 'nails', live: true, save: 'ms_' + D.id, pre: D.pre, turf: D.tk, /* FFF_TURFMAP street id (br|mi|qy|ap): the Map-screen paint + medallion at the exit */
    quest: { active: function () { return tkActive(D.tk); }, campaign: function () { return true; }, take: function () { evm('took:' + D.id); } },
    defenders: { crew: 'masa', name: 'Masa\u2019s Riders', sprite: 'c2_boso', ground: 'Masa\u2019s ground', alertLabel: 'Masa\u2019s alert',
      groups: D.groups.map(function (g) { var o = Object.assign({}, g); o.count = cnt(g.n, g.fewer ? fewerOf(D.id) : null); return o; }) },
    attacker: { side: 'nails', introChar: 'n13flip', whistleChar: 'n13flip', endCrew: ['c2_punk', 'c2_punk'], ground: 'Nails\u2019 ground', color: '214,36,58', banner: BAN, shopkeeperRecolor: 'nails_purple',
      intro: D.intro, fin: D.fin, finClean: [['n13flip', 'Nobody saw a thing.']], finSeen: [['n13flip', 'Loud. But it\u2019s ours.']], debrief: {} } }; }
  function btHookFor(D) { return function () { var BT = root.FFF_C2BT; if (!BT || !BT.ROOMS || !BT.KEY) return false; if (BT.ROOMS[D.street.key]) return true; var im = img(D.id, 'bt'), B = D.bt || {};
    BT.ROOMS[D.street.key] = { name: D.street.name + ' (street)', paint: function (x) { try { x.drawImage(im, 0, 0, 720, 1280); } catch (e) {} }, mood: B.mood || 'night', rain: B.rain || 0, ropes: B.ropes, lights: B.lights || [] };
    BT.KEY[D.street.rid] = D.street.key; var rm0 = BT.room; BT.room = function (story) { var c = (story && story.ctx) || {}; if (c.dgm === D.street.rid) return D.street.rid; return rm0.apply(this, arguments); }; return true; }; }
  /* per-street character scale (Erik t1450u): characters, bikes, the cone ranges, hide footprints and the catch radii all follow D.scale; the map stays */
  function scaled(D) { var k = D.scale || 1; if (D._k) return D.cfg; D._k = k; var st = D.street.stations;
    Object.keys(st).forEach(function (id) { st[id].rng = Math.round(st[id].rng * k); });
    D.street.hides.forEach(function (h) { var q = Math.round(16 * k); h.r = [h.at[0] - q, h.at[1] - q, h.at[0] + q, h.at[1] + q]; });
    return Object.assign({ chK: k, hearR: 140 * k, closeR: 100 * k, walkR: 110 * k, acR: 165 * k, acAuto: 58 * k, hideSeeR: 40 * k }, D.cfg || {}); }
  function build(D) {
    var ns = MS.streets[D.id] = { id: D.id, D: D }, tw = TW[D.twist.type] ? TW[D.twist.type](D, ns) : {};
    var DEF = { ns: ns, gid: 'ms_gate_' + D.id, street: D.street, cfg: scaled(D), routes: { nails: routeOf(D) },
      paint: function (T) { return paintFrom(D, !!T); }, waveItems: function () { return ((ART && ART[D.id] && ART[D.id].wave) || []).slice(); }, btHook: btHookFor(D),
      bind: function (a) { ns.api = a; },
      pop: function () { css(); preload(D); if (tw.pop) tw.pop(); },
      tick: function (dt) { if (tw.tick) tw.tick(dt); },
      leave: function () { if (tw.leave) tw.leave(); },
      town: function () { if (D === MS.list[0]) flush(); if (tkActive(D.tk) && !ns._pre) { ns._pre = 1; preload(D); } },
      blind: tw.blind, deaf: tw.deaf, strike: tw.strike, tags: tw.tags, tap: tw.tap, glints: tw.glints, hudHtml: hudHtml(D) };
    MS.list.push(D); MK(DEF); evm('built:' + D.id); return ns; }
  /*@STREETS@*/
  MS.STREETS.forEach(build);
  evm('ready:' + MS.list.length);
  } catch (eAll) { try { root.__MS_ERR = (eAll && eAll.stack) || String(eAll); ev('world:ms:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
