/* scene_check recorder: injected into the game page (evaluated in the world scope via window.__ev). Idempotent. Debug-only; the game itself is not edited. */
(function () {
  if (window.__SC && window.__SC.v === 2) return 1;
  var SC = window.__SC = { v: 2, t0: performance.now(), snd: [], ev: [], nat: {}, ids: 0, skipCalls: 0 };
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
  SC.sample = function () {
    var out = { t: now(), sp: [], big: [], cam: null, dlg: false, inb: false, skip: false, cut: !!(window.W && W.cut), scr: 0 };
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
      }
      if (r.height >= 211 || r.width * r.height >= 0.2 * 390 * 844) {
        var rs = res(e, r, cs); if (rs != null && isFinite(rs)) out.big.push([e.tagName.toLowerCase() + (e.id ? '#' + e.id : e.className ? '.' + String(e.className).split(' ')[0] : ''), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), +rs.toFixed(2)]);
      }
    }
    return JSON.stringify(out);
  };
  return 1;
})()