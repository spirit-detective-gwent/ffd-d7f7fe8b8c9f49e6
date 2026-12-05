# Loss 1 at Lucky 7, colder (draft D4): Ban doesn't know the name. Ryo shouts it at his back. Silent handheld drop (Ch1 sotaFall look + sounds).
rep(r"""[['enforcer', '{slow}\u2026Who?{/slow}', { cam: 'hold' }], D('A long beat. Ryo stares. Aoi stares.'), ['enforcer', 'The boy at the school.'], ['enforcer', 'He turned round. I had one hand free.'], ['enforcer', 'That\u2019s all.'],""",
    r"""[['enforcer', '\u2026', { cam: 'hold' }], D('Nothing. Not a blink.'), ['ryo', '{shout}The boy at the school! You hit him from behind!{/shout}', { mood: 'rage' }], ['enforcer', 'I hit a lot of people.'],""", 1, 'l1:who')
rep(r"""['ryo', '{shout}That\u2019s ALL?{/shout}', { mood: 'rage' }], ['enforcer', 'It was fast.'],""", r"""['enforcer', 'It was fast.'],""", 1, 'l1:all')
rep(r"""var L = eg ? [['enforcer', 'Don\u2019t make me do that again.'], ['enforcer', 'That\u2019s the first.'], ['enforcer', 'Count it.']]""",
    r"""var L = eg ? [D('Ban stands over him. He isn\u2019t breathing hard.'), ['enforcer', 'That\u2019s the first.', { cam: 'bars+push', z: 1.5, ms: 2400 }], ['enforcer', 'Count it, Kazan.']]""", 1, 'l1:eg')
rep(r"""sc(L, function () { W.cut = true; W.dlg = true; banWalkOff(b, function () {
        var T = [['aoi', 'Ryo.'], ['aoi', 'Ryo, say something.'], D('Ryo\u2019s mouth moves. No sound. His hand opens on the wet street.')];""",
    r"""sc(L, function () { W.cut = true; W.dlg = true; l1Walk(b, function () {
        var T = [['aoi', 'Ryo.'], D('Ryo doesn\u2019t answer. His hand opens on the wet street.')];""", 1, 'l1:walk')
rep(r"""  /* the neck roll (beating Ban early): +30 Essence each time, 90 total, then the scripted second round */""",
    r"""  /* ch2-ban v6.5.77: loss 1 ends with Ban walking off while Ryo shouts Sota's name, then Sota's broken Kitsune BOY (Ryo's key item since the Ch1 chase) falls out of his pocket and cracks, in the scene, exactly like Ch1's sotaFall (same 'sotagb map' look, 1100ms fall, crack + broken tune, shake, 800ms glitch). No close-up, no zoom. */
  function l1Walk(b, cb) { sc([D('Ban turns and walks away into the rain.'), ['ryo', '{shout}SOTA ARAI!{/shout}', { mood: 'rage' }], D('Ban doesn\u2019t stop. He doesn\u2019t look back.')], function () {
      W.cut = true; W.dlg = true; banWalkOff(b, function () { W.cut = true; W.dlg = true; hhDrop(cb); }); }); }
  /* Ch2's town background is the c2bake canvas (outside #wmap), so Ch1's map-layer camera alone zooms the sprites but NOT the buildings (Ryo read as a giant against the shopfront, Erik t1223u).
     Give the bake canvas the very same easing + view, so the whole scene zooms uniformly. Two Web Animations, no loop; cancelled with sotaCamEnd. */
  function bakeAn(v0, v1, ms) { var B = W.c2bake, cv = B && B.cv, S0 = B && B.S; if (!cv || !cv.animate || !S0) return; if (R._bakeAn) { try { R._bakeAn.cancel(); } catch (e) {} }
    function T(v) { return 'translate(' + ((B.x - v.x) * v.S).toFixed(1) + 'px,' + ((B.y - v.y) * v.S).toFixed(1) + 'px) scale(' + (v.S / S0).toFixed(4) + ')'; }
    cv.style.transformOrigin = '0 0'; R._bakeAn = cv.animate([{ transform: T(v0) }, { transform: T(v1) }], { duration: Math.max(1, ms), easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' }); }
  function bakeEnd() { if (R._bakeAn) { try { R._bakeAn.cancel(); } catch (e) {} R._bakeAn = null; } var B = W.c2bake; if (B && B.cv) B.cv.style.transformOrigin = ''; }
  function hhDrop(done) { var h = SAVE.hh = SAVE.hh || {}, r = W.ryo; if (!(SAVE.sota && SAVE.sota.kbKey) || !r || typeof sotaGB !== 'function') { evx('hh:skip'); done(); return; } /* the KEY ITEM: Sota's broken Kitsune BOY from Ch1, never Ryo's playable one */
    var k = typeof cinK === 'function' ? cinK() : 1, sx = r.dir === 1 ? 12 : -12, gb, f, d = Math.round(1100 * k), kf = [], i, p, q;
    h.cracked = 1; save(); evx('hh:crack');
    /* Ch1's camera: ease in on Ryo (sotaCamTo at W.S x 2.0, 900ms; the map layer scales uniformly, so sprites and buildings keep their normal ratio; 2.75 read as a giant against the shopfront, Erik t1223u), drop, then ease back after the glitch (sotaCamBase 900ms) */
    var cam = typeof sotaCamTo === 'function' && typeof sotaCamBase === 'function' && W.S;
    if (cam && !R._hhCamIn) { R._hhCamIn = 1; R._hhView = sotaView(W.S * 2.0, [r.x, r.y - 14]); bakeAn({ S: W.S, x: W.cam.x, y: W.cam.y }, R._hhView, Math.round(900 * k)); sotaCamTo(W.S * 2.0, [r.x, r.y - 14], Math.round(900 * k), function () { hhDrop(done); }); return; } R._hhCamIn = 0;
    try { gb = sotaGB(r.x + sx, r.y + 8, false); gb.className = 'sotagb map off crack'; gb.style.visibility = 'hidden';
      if (typeof layer !== 'undefined' && layer && gb.parentNode !== layer) layer.appendChild(gb); /* Ch1's warden host (#wsp) is hidden in Ch2: put it on the town layer */
      f = document.createElement('i'); f.className = 'sotagb map'; f.style.cssText = 'left:' + gb.style.left + ';top:' + gb.style.top + ';z-index:' + (parseInt(gb.style.zIndex, 10) + 5); gb.parentNode.appendChild(f);
      for (i = 0; i <= 10; i++) { p = i / 10; q = p * p; kf.push({ transform: 'translate(' + (-sx * 0.5 * (1 - p)).toFixed(1) + 'px,' + (-26 * (1 - q)).toFixed(1) + 'px) rotate(' + (-8 + 220 * p).toFixed(0) + 'deg)' }); }
      if (f.animate) f.animate(kf, { duration: d, easing: 'linear', fill: 'forwards' }); } catch (e0) { evx('hh:err:' + (e0 && e0.message)); done(); return; }
    setTimeout(function () { try { f.remove(); gb.style.visibility = ''; gb.className = 'sotagb map off crack glitch'; } catch (e1) {}
      try { sotaSndCrack(); sotaSndTune('broken'); } catch (e2) {} try { wShake(); } catch (e3) {} evx('hh:cracked');
      setTimeout(function () { try { gb.classList.remove('glitch'); } catch (e4) {} if (cam) { bakeAn(R._hhView || { S: W.S, x: W.cam.x, y: W.cam.y }, { S: W.S, x: W.cam.x, y: W.cam.y }, Math.round(900 * k)); sotaCamBase(Math.round(900 * k), function () { try { sotaCamEnd(); bakeEnd(); } catch (e6) {} done(); }); } else done(); }, Math.round(800 * k)); setTimeout(function () { try { gb.remove(); } catch (e5) {} }, Math.round(6000 * k)); }, d); }
  R.hhDrop = hhDrop; R.l1Walk = l1Walk;
  /* Bag > Key items > Sota's Kitsune BOY (broken): once it has cracked in loss 1 (SAVE.hh.cracked), tapping it shows a small static view of the screen. One delegated listener, no loop. */
  function kbView() { if (document.getElementById('chbKB')) return; var o = document.createElement('div'); o.id = 'chbKB'; evx('kb:view');
    o.style.cssText = 'position:fixed;inset:0;z-index:99995;display:flex;flex-direction:column;align-items:center;justify-content:center;background:rgba(4,6,10,.72)';
    o.innerHTML = '<svg viewBox="0 0 200 300" width="150" height="225"><rect x="14" y="10" width="172" height="280" rx="14" fill="#c9c3b6" stroke="#6f6a60" stroke-width="3"/>'
      + '<g stroke="#9a9488" stroke-width="5" opacity=".7"><line x1="14" y1="30" x2="40" y2="10"/><line x1="160" y1="290" x2="186" y2="266"/></g>'
      + '<rect x="30" y="28" width="140" height="118" rx="6" fill="#3a3f4a"/><text x="38" y="40" font-family="monospace" font-size="7" fill="#9aa0ad">KITSUNE BOY</text><rect x="42" y="46" width="116" height="86" fill="#8fa86a"/>'
      + '<g font-family="monospace" font-weight="700" fill="#22301a"><text x="100" y="80" text-anchor="middle" font-size="14">ARAI SOTA</text><text x="100" y="104" text-anchor="middle" font-size="12">\u2013 REMATCH?</text></g>'
      + '<g stroke="#f4f7ee" stroke-width="1.6" fill="none"><polyline points="118,46 108,70 122,84 96,110 104,132"/><polyline points="108,70 84,66 66,80"/><polyline points="122,84 150,92 158,104"/><polyline points="96,110 70,118 42,114"/></g>'
      + '<g fill="#2b2f38"><rect x="40" y="186" width="16" height="48" rx="3"/><rect x="24" y="202" width="48" height="16" rx="3"/></g><circle cx="146" cy="200" r="11" fill="#b8384e"/><circle cx="122" cy="220" r="11" fill="#b8384e"/></svg>'
      + '<p style="margin:14px 24px 0;max-width:300px;color:#dfe4ee;font:500 14px/1.4 system-ui,sans-serif;text-align:center">Sota\u2019s Kitsune BOY. The crack runs right across his old save.</p><p style="margin-top:10px;color:#9aa3b5;font:12px system-ui,sans-serif">Tap to close</p>';
    o.addEventListener('click', function (e) { e.stopPropagation(); o.remove(); }); document.body.appendChild(o); }
  R.kbView = kbView;
  document.addEventListener('click', function (e) { try { var t = e.target && e.target.closest && e.target.closest('.keyitem[data-k="kb_broken"]'); if (t && SAVE.hh && SAVE.hh.cracked) { e.stopPropagation(); kbView(); } } catch (x) {} }, true);
  /* the neck roll (beating Ban early): +30 Essence each time, 90 total, then the scripted second round */""", 1, 'l1:helpers')
# the key item line in the Bag notes the crack once it has happened
rep(r"""<small>Taped corners. The screen won\u2019t come on.</small></span></div>';""",
    r"""<small>' + (SAVE.hh && SAVE.hh.cracked ? 'Cracked across the screen now. Tap to look.' : 'Taped corners. The screen won\u2019t come on.') + '</small></span></div>';""", 1, 'l1:kbbag')
