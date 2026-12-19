/* scene_check recorder: injected into the game page (evaluated in the world scope via window.__ev). Idempotent. Debug-only; the game itself is not edited. */
(function () {
  if (window.__SC && window.__SC.v === 3) return 1;
  var SC = window.__SC = { v: 3, t0: performance.now(), snd: [], ev: [], nat: {}, ids: 0, skipCalls: 0 };
  function now() { return Math.round(performance.now() - SC.t0); }
  SC.now = now; SC.reset = function () { SC.t0 = performance.now(); SC.snd.length = 0; SC.ev.length = 0; };
  /* sound cues: every AU.play(name) and every Web Audio / media element start is logged with its time */
  try { var a0 = AU.play; AU.play = function (n) { try { SC.snd.push([now(), String(n)]); } catch (x) {} return a0.apply(this, arguments); }; } catch (e) {}
  try { if (window.AudioBufferSourceNode) { var s0 = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function () { try { SC.snd.push([now(), '~webaudio']); } catch (x) {} return s0.apply(this, arguments); }; } } catch (e) {}
  try { var m0 = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { try { SC.snd.push([now(), '~media']); } catch (x) {} return m0.apply(this, arguments); }; } catch (e) {}
  try { var e0 = FFF_UI.ev; FFF_UI.ev = function (k) { try { SC.ev.push([now(), String(k)]); } catch (x) {} return e0.apply(this, arguments); }; } catch (e) {}
  function numTr(s) { var m = /translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(s || ''); return m ? [parseFloat(m[1]), parseFloat(m[2])] : null; }
  function elId(e) { if (!e.__scid) e.__scid = ++SC.ids; return e.__scid; }
  function nat(url) { var n = SC.nat[url]; if (n === undefined) { SC.nat[url] = null; var im = new Image(); im.onload = function () { SC.nat[url] = [im.naturalWidth, im.naturalHeight]; }; im.src = url; return null; } return n; }
  function urlOf(bi) { var m = /url\(["']?(.*?)["']?\)/.exec(bi || ''); return m ? m[1] : ''; }
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  /* source pixels per CSS pixel actually shown: 3 on an iPhone 15 is perfect, below 1.5 the art is upscaled more than 2x */
  function res(el, r, cs) {
    var t = el.tagName;
    if (t === 'CANVAS') return el.width / Math.max(1, r.width);
    if (t === 'IMG') return el.naturalWidth / Math.max(1, r.width);
    if (t === 'VIDEO') return el.videoWidth / Math.max(1, r.width);
    var u = urlOf(cs.backgroundImage); if (!u) return null; var n = nat(u); if (!n) return null;
    var k = el.offsetWidth ? r.width / el.offsetWidth : 1, bs = (el.style.backgroundSize || cs.backgroundSize || '').trim(), bw = 0, m = /^([\d.]+)px/.exec(bs);
    if (m) bw = parseFloat(m[1]) * k; else if (bs === 'cover') { var s = Math.max(r.width / n[0], r.height / n[1]); bw = n[0] * s; } else if (bs === 'contain') { var s2 = Math.min(r.width / n[0], r.height / n[1]); bw = n[0] * s2; } else bw = n[0] * k;
    return n[0] / Math.max(1, bw);
  }
  /* GG-276 S4 aspect guard: source aspect of the art a DOM actor shows vs the aspect it is drawn at.
     Source: <img>/<video> natural size; a background spritesheet whose background-size fixes both axes = sheet aspect corrected by the
     non-uniform sheet scaling (frame aspect = sheet aspect x sheet-height-scale / sheet-width-scale). background-size auto / cover / contain
     scales uniformly. Drawn: the source aspect times the element's own non-uniform scale. Rotation (a lying body turned 90deg) and
     mirroring (scaleX(-1)) do not change the drawn aspect. */
  function scales(cs) {
    var sx = 1, sy = 1, m = cs.transform || 'none', q;
    if ((q = /^matrix\(([^)]+)\)/.exec(m))) { var v = q[1].split(',').map(parseFloat); sx *= Math.hypot(v[0], v[1]); sy *= Math.hypot(v[2], v[3]); }
    else if ((q = /^matrix3d\(([^)]+)\)/.exec(m))) { var w = q[1].split(',').map(parseFloat); sx *= Math.hypot(w[0], w[1], w[2]); sy *= Math.hypot(w[4], w[5], w[6]); }
    var sc = (cs.scale || 'none').trim(); if (sc && sc !== 'none') { var p = sc.split(/\s+/).map(parseFloat); if (p.length && isFinite(p[0])) { sx *= Math.abs(p[0]); if (p.length > 1 && isFinite(p[1])) sy *= Math.abs(p[1]); } }
    return [sx, sy];
  }
  function lenPx(tok, base) { if (!tok || tok === 'auto') return null; var m = /^(-?[\d.]+)px$/.exec(tok); if (m) return parseFloat(m[1]); m = /^(-?[\d.]+)%$/.exec(tok); if (m) return base * parseFloat(m[1]) / 100; return null; }
  function aspect(e, cs) {
    var t = e.tagName, src = null, how = '', stretch = 1;
    var bx = e.offsetWidth || 0, by = e.offsetHeight || 0; if (bx < 2 || by < 2) return null;
    var k = scales(cs); if (!(k[0] > 0.01) || !(k[1] > 0.01)) return null;
    if (t === 'IMG' || t === 'VIDEO') {
      var nw = t === 'IMG' ? e.naturalWidth : e.videoWidth, nh = t === 'IMG' ? e.naturalHeight : e.videoHeight; if (!nw || !nh) return null;
      src = nw / nh; how = t.toLowerCase();
      var fit = cs.objectFit || 'fill';
      stretch = (fit === 'fill') ? (bx / by) / src : 1;   // contain / cover / none / scale-down never stretch
    } else {
      var u = urlOf(cs.backgroundImage) || urlOf(e.style.backgroundImage); if (!u) return null; var n = nat(u); if (!n || !n[0] || !n[1]) return null;
      src = n[0] / n[1]; how = 'bg-uniform';
      var bs = (e.style.backgroundSize || cs.backgroundSize || '').trim();
      if (bs && bs !== 'auto' && bs !== 'cover' && bs !== 'contain') {
        var ps = bs.split(/\s+/), bw = lenPx(ps[0], bx), bh = ps.length > 1 ? lenPx(ps[1], by) : null;
        if (bw && bh) { stretch = (bw / n[0]) / (bh / n[1]); how = 'bg-frame'; }
      }
    }
    stretch *= k[0] / k[1];
    return [+src.toFixed(4), +(src * stretch).toFixed(4), how];
  }
  /* GG-276 S15: phone-call / radio banners and toast popups on screen (#nsRadio is the game's radio / phone-call strip) */
  var BAN_SEL = '#nsRadio,#radio,.radio,.phone,.phonecall,.phone-call,[data-phone],[data-radio],#toast,.toast,#wtoast,.wtoast';
  function banners() {
    var out = [];
    [].forEach.call(document.querySelectorAll(BAN_SEL), function (b) {
      var cs = getComputedStyle(b), r = b.getBoundingClientRect();
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.2 || r.width < 2 || r.height < 2) return;
      if (b.id === 'nsRadio' && !b.classList.contains('on')) return;
      out.push([(b.id ? '#' + b.id : '.' + String(b.className).split(' ')[0]), (b.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 90)]);
    });
    return out;
  }
  SC.banners = banners;
  SC.sample = function () {
    var out = { t: now(), sp: [], big: [], asp: [], ban: [], cam: null, dlg: false, inb: false, skip: false, cut: !!(window.W && W.cut), scr: 0 };
    try { out.ban = banners(); } catch (x) {}
    try { out.cam = [Math.round(W.cam.x), Math.round(W.cam.y), +(W.S || 1).toFixed(3)]; } catch (e) {}
    try { var d = document.getElementById('wdlg'); out.dlg = !!(d && d.classList.contains('on') && d.offsetHeight > 0); } catch (e) {}
    try { out.inb = !!(FFF_UI && FFF_UI.ST && FFF_UI.ST.inGame && FFF_UI.ST.b); } catch (e) {}
    try { out.skip = [].some.call(document.querySelectorAll('button,.sk,.skip,#dHint,#gkr2T.on,#gkr2T,#g352.k'), function (b) { var q = b.getBoundingClientRect(), c = getComputedStyle(b); if (b.offsetParent === null && b.id !== 'dHint' && c.position !== 'fixed') return false; if (c.visibility === 'hidden' || c.display === 'none' || parseFloat(c.opacity) < 0.25 || q.width < 4 || q.bottom < 0 || q.top > 844 || q.right < 0 || q.left > 390) return false; return /^\W*(Skip|TAP TO SKIP|Tap to skip)/i.test((b.textContent || '').trim()) || b.id === 'gkr2T' || (b.id === 'g352' && b.classList.contains('k')); }); } catch (e) {}
    var els = document.querySelectorAll('.wsp,.gkr2b,[data-stg],.ch2s,canvas,img,video,[style*="background-image"]'), i, e, r, cs;
    for (i = 0; i < els.length; i++) {
      e = els[i]; r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6 || r.right < 0 || r.left > 390 || r.bottom < 0 || r.top > 844) continue;
      cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) < 0.25) continue;
      var isSp = e.classList.contains('wsp') || e.classList.contains('gkr2b') || e.classList.contains('ch2s') || e.dataset.stg;
      if (isSp) {
        var tr = numTr(e.style.transform), sig = hash((e.style.backgroundImage ? urlOf(e.style.backgroundImage).slice(-40) : '') + '|' + e.style.backgroundPosition + '|' + (e.dataset.fr || '') + (e.dataset.gfr || '') + (e.dataset.stg || '') + (e.dataset.row || '') + '|' + e.className.replace(/\bwsp\b/g, '') + '|' + (e.firstElementChild ? e.firstElementChild.className + e.firstElementChild.style.backgroundPosition : ''));
        out.sp.push([elId(e), tr ? Math.round(tr[0]) : Math.round(e.offsetLeft), tr ? Math.round(tr[1]) : Math.round(e.offsetTop), sig, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), (e.dataset.npc || e.dataset.who || e.dataset.stg || '').slice(0, 24)]);
        try { var asp = aspect(e, cs); if (asp) out.asp.push([elId(e), (e.dataset.npc || e.dataset.who || e.dataset.stg || '').slice(0, 24), asp[0], asp[1], asp[2]]); } catch (x) {}
      }
      if (r.height >= 211 || r.width * r.height >= 0.2 * 390 * 844) {
        var rs = res(e, r, cs); if (rs != null && isFinite(rs)) out.big.push([e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.className ? '.' + String(e.className).split(' ')[0] : ''), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), +rs.toFixed(2)]);
      }
    }
    return JSON.stringify(out);
  };
  return 1;
})()