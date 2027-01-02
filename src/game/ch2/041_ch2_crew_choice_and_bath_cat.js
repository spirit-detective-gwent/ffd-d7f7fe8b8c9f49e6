/* ===== v6.7.21 (Update 14): Chapter 2 crew-choice card, approved by Ernest Dec 21 2026
   (docs/design/crew_choice_card on bot1/approved-skip-and-crew-card @ 92197830; Gwent Game Issue #9 comment 8047334729).
   Restyles ONLY the first border crew-choice prompt (13s ask(): "<b>{A} vs {Z}</b>" with "Back the {crew}" buttons) into the
   approved card: D3 band with neutral gold bars, Aoi's portrait on the right in a gold ring, STORY CHOICE badge,
   "Which crew do you side with?", Aoi's approved line, "You'll confirm before locking in.", Walk away + one crew-coloured
   "Side with {Boss}\u2019s {crew}" button per offered crew (no "(fight the ...)" suffix).
   Runs after the dialog is rendered, so every button keeps its own callback (Walk away keeps the 13t jab, crew buttons still
   open the unchanged GGD-313 confirmation card fc313Card). ask(C, only) is untouched: a one-crew offer stays one crew.
   New Game+: no. Codex: no. ===== */
(function (root) {
  try {
    if (typeof dialog !== 'function') return;
    var CREW = {
      Hustlers:  { f: 'bat', lab: 'Side with G\u014dda\u2019s Hustlers', col: '#e8a828', ink: '#1a1206' },
      Punks:     { f: 'arc', lab: 'Side with Nails\u2019 Punks',        col: '#c42830', ink: '#fff4f2' },
      Syndicate: { f: 'neo', lab: 'Side with Jin\u2019s Syndicate',     col: '#4070dc', ink: '#f2f6ff' },
      Riders:    { f: 'dep', lab: 'Side with Masa\u2019s Riders',       col: '#1f7a72', ink: '#f4fffc' }
    };
    var AOI = 'portraits/aoi_neutral.webp';
    function css() {
      if (document.getElementById('cc721css')) return;
      var st = document.createElement('style'); st.id = 'cc721css';
      st.textContent =
        '#wdlg.d3.cc721 .d3-vs{position:relative;margin:0 0 14px;padding:16px 18px 16px 20px;background:linear-gradient(90deg,rgba(28,22,58,.96) 0%,rgba(12,10,28,.92) 70%,rgba(12,10,28,.75) 100%);clip-path:polygon(0 22px,100% 0,100% calc(100% - 22px),0 100%);box-shadow:inset 0 3px 0 #e8a828,inset 4px 0 0 #e8a828;display:flex;gap:14px;align-items:flex-start;min-height:150px}' +
        '#wdlg.d3.cc721 .d3-vs .d3-face{flex:0 0 104px;width:104px;height:138px;order:2;margin-left:auto;background-color:#181b33;clip-path:polygon(0 10px,10px 0,100% 0,100% 100%,0 100%);box-shadow:inset 0 0 0 2px #e8a828}' +
        '#wdlg.d3.cc721 .d3-vs .d3-copy{flex:1;min-width:0;order:1}' +
        '#wdlg.d3.cc721 .d3-vs .d3-nm{display:block;margin:0 0 8px;font:900 italic calc(23px * var(--ts,1))/1.08 "Arial Black",system-ui,sans-serif;color:#fff;letter-spacing:.01em;text-shadow:0 2px 0 rgba(0,0,0,.7)}' +
        '#wdlg.d3.cc721 .cc721-tag{display:inline-block;margin:0 0 8px;padding:3px 8px;font:900 11px/1 system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;background:#e8a828;color:#1a1206}' +
        '#wdlg.d3.cc721 .d3-vs .d3-q{margin:0;border:0;padding:0;font:italic 500 calc(20px * var(--ts,1))/1.35 -apple-system,system-ui,"Segoe UI",Roboto,sans-serif;color:#eeefff;text-shadow:0 1px 2px rgba(0,0,0,.75)}' +
        '#wdlg.d3.cc721 .d2-rest{margin:0 20px 12px;color:#b9b0e0;font:600 calc(15px * var(--ts,1))/1.35 -apple-system,system-ui,"Segoe UI",Roboto,sans-serif;text-shadow:0 1px 2px rgba(0,0,0,.75)}' +
        '#wdlg.d3.cc721 .d2-rest p{margin:6px 0 2px}' +
        '#wdlg.d3.cc721 .d2-list{display:flex;flex-direction:column;gap:8px;padding:0 18px}' +
        '#wdlg.d3.cc721 .d2-opt.cc721-crew .rib{background:var(--cc721c) !important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.35),0 0 14px var(--cc721c) !important}' +
        '#wdlg.d3.cc721 .d2-opt.cc721-crew .rib i,#wdlg.d3.cc721 .d2-opt.cc721-crew .rib span{color:var(--cc721i) !important}' +
        '#wdlg.d3.cc721 .d2-opt.cc721-crew .rib span{font-weight:700}' +
        '@media (max-height:700px){#wdlg.d3.cc721 .d3-vs{min-height:132px;padding:14px 16px 14px 18px;margin-bottom:10px}#wdlg.d3.cc721 .d3-vs .d3-face{flex-basis:92px;width:92px;height:122px}#wdlg.d3.cc721 .d2-rest{margin-bottom:8px}}';
      document.head.appendChild(st);
    }
    function crewOf(btn) {
      var t = (btn.textContent || '').replace(/\s+/g, ' ').trim();
      var m = /^(?:\u25b8\s*)?Back the (Hustlers|Punks|Syndicate|Riders)\b/.exec(t);
      return m ? CREW[m[1]] : null;
    }
    function paint() {
      var d = document.getElementById('wdlg');
      if (!d || !d.classList.contains('on') || d.classList.contains('cc721') || d.classList.contains('fc313')) return false;
      var list = d.querySelector('.d2-list'); if (!list) return false;
      var btns = [].slice.call(list.querySelectorAll('button.d2-opt'));
      if (btns.length < 2) return false;
      var crews = btns.map(crewOf);
      if (!crews.some(Boolean)) return false;
      if (!btns.some(function (b) { return /^\s*Walk away\s*$/.test(b.textContent || ''); })) return false;
      var who = d.querySelector('.d2-who') || d.querySelector('.d3-vs'); if (!who) return false;
      css();
      d.classList.remove('d2'); d.classList.add('d3', 'cc721');
      var vs = document.createElement('div'); vs.className = 'd3-vs';
      vs.innerHTML = '<div class="d3-face" style="background-image:url(' + AOI + ');background-repeat:no-repeat;background-size:120% auto;background-position:center 8%"></div>' +
        '<div class="d3-copy"><b class="d3-nm">Which crew do you side with?</b>' +
        '<p class="d3-q"><span class="cc721-tag">Story choice</span><br>Two crews are going at it right here. Pick who we jump in for \u2014 whoever we help becomes our crew.</p></div>';
      who.parentNode.replaceChild(vs, who);
      var body = d.querySelector('.d2-body');
      var rest = d.querySelector('.d2-rest');
      if (!rest) { rest = document.createElement('div'); rest.className = 'd2-rest'; body.insertBefore(rest, list); }
      rest.innerHTML = "<p>You\'ll confirm before locking in.</p>";
      btns.forEach(function (b, i) {
        var K = crews[i]; if (!K) return;
        b.classList.add('cc721-crew'); b.dataset.cc721 = K.f;
        b.style.setProperty('--cc721c', K.col); b.style.setProperty('--cc721i', K.ink);
        var sp = b.querySelector('.rib > span'); if (sp) sp.textContent = K.lab;
        var ic = b.querySelector('.rib > i'); if (ic) ic.textContent = '\u25b8';
      });
      try { ev('world:cc721:card:' + crews.filter(Boolean).map(function (K) { return K.f; }).join('')); } catch (eE) {}
      return true;
    }
    var dlg721 = dialog;
    dialog = function () {
      var r = dlg721.apply(this, arguments);
      try { paint(); } catch (eP) { try { ev('world:cc721:err:' + (eP && eP.message)); } catch (e2) {} }
      return r;
    };
    root.FFF_CC721 = { paint: paint, crews: CREW };
  } catch (eAll) { try { ev('world:cc721:err:init:' + (eAll && eAll.message)); } catch (e3) {} }
})(window);

/* BATH_CAT_BEGIN */
/* GGD-471 (Erik t2729u / t2730u): Kitsune-no-Yu Bath Hall ginger tabby on the hot-bath corner ledge.
 * Chained Echoes-style ambient animal: no chat bubble, no dialogue, ever.
 *  - tap him / interact near him  -> he stays curled and purrs (gentle body rumble + soft WebAudio purr)
 *  - walk into him from any angle -> tiny startle hop, then he runs right (real run cycle) off the Bath Hall and stays gone
 *  - leave the Bath Hall and come back -> he is curled up on his ledge again
 * Same spot as the old painted cat: anchor (2200, 598).
 * GGD-473 (Ernest PR #68 review, Issue #9 7918082998):
 *  - Real-world house-cat scale: every pose (curled rest, purr, startle, all 4 run frames) is drawn at K = 0.5 around the
 *    anchor -> curled ~32 x 21 world px (was ~62 x 42), knee/shin height beside Ryo's boots. Tap hitbox scaled too.
 *  - Y-depth: the sprite lives on #wisp (the walkers' layer, z-index 2) with zIndex = 100 + round(catFootY), the same
 *    formula place() uses for Ryo / NPCs. It used to hang on #wimap, whose children stack ABOVE the whole #wisp layer,
 *    so the cat always painted over Ryo and Ryo vanished under it.
 *  - Solid footprint: while he rests / purrs, SOLID blocks Ryo's feet (okAt + a per-frame guard for tap-to-walk paths and
 *    teleports), so Ryo stops at its edge; touching that edge startles him into the run right. Inactive once he fled. */
(function () {
  var root = window;
  var HX = 2200, HY = 598;            /* old H.cat(g, 2200, 598) anchor */
  var HALL = [1560, 290, 2320, 1345];  /* Bath Hall (east wing of c2_sento) */
  var HALL_RIGHT = 2312;              /* inside face of the east wall */
  var DPR = 3;
  var K = 0.5;                  /* GGD-473: real house-cat scale (~50% of the PR #68 sprite) */
  /* solid footprint of the resting cat (world px): body + curled tail, south edge = its ground line */
  var SOLID = [HX - 16, HY - 13, HX + 17, HY + 6];
  var FOOT_Y = SOLID[3];
  var TOUCH = 46;               /* Ryo's feet this close to the solid edge (incl. the established west/east lane at y 640) = bump -> startled scurry */
  var BOX = { l: -60, t: -52, w: 114, h: 70 }; /* canvas around the anchor, leaves room for run poses */
  var INK = '#2a1d14';
  var C = {
    base: '#e39a45', base2: '#d98a36', light: '#f2b869', shade: '#b8651f', deep: '#8e4716',
    stripe: '#a8531a', stripe2: '#8c4214', cream: '#f6e3bf', cream2: '#ecd2a6',
    pink: '#ee9a96', pink2: '#d9787a', nose: '#d9716c', eye: '#8aa33a', eyeRim: '#3a2a16'
  };
  var S = { mode: 'off', x: HX, y: HY, el: null, cv: null, g: null, frame: 0, t0: 0, purrT: 0, hop: 0, runT: 0, fled: 0,
            inHall: false, inRoom: false, framesSeen: {}, lastRunX: null, runFrames: {}, purrs: 0, flees: 0, resets: 0, snd: 0 };
  function now() { return performance.now(); }
  function inSento() { try { return !!(typeof W !== 'undefined' && W && W.inside && W.inside.id === 'c2_sento' && W.ryo); } catch (e) { return false; } }
  function inHallNow() { if (!inSento()) return false; var x = W.ryo.x, y = W.ryo.y; return x >= HALL[0] && x <= HALL[2] && y >= HALL[1] && y <= HALL[3]; }
  function busyScene() { try { return !!(W.cut || W.fading || W.dgFight || document.querySelector('#game.on')); } catch (e) { return false; } }

  /* ---------------- painting ---------------- */
  function ell(g, x, y, rx, ry, rot, fill, stroke, lw) {
    g.beginPath(); g.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1.6; g.stroke(); }
  }
  function furNoise(g, path, x0, y0, x1, y1, n, seed) {
    g.save(); g.beginPath(); path(); g.clip();
    var s = seed || 7;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (var i = 0; i < n; i++) {
      var x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), a = 0.05 + rnd() * 0.09;
      g.strokeStyle = rnd() < 0.5 ? 'rgba(255,226,170,' + a + ')' : 'rgba(120,60,20,' + a + ')';
      g.lineWidth = 0.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 1.2 + rnd() * 1.6, y + 0.6 + rnd() * 0.8); g.stroke();
    }
    g.restore();
  }
  function bodyPath(g) {
    g.beginPath();
    g.moveTo(-25, -6);
    g.bezierCurveTo(-29, -18, -18, -25, -6, -24.5);
    g.bezierCurveTo(4, -24, 10, -22, 14, -19);
    g.bezierCurveTo(20, -14, 20, -4, 16, 1);
    g.bezierCurveTo(10, 6.5, -6, 7, -16, 5.5);
    g.bezierCurveTo(-24, 4, -27, 0, -25, -6);
    g.closePath();
  }
  function drawRest(g, o) {
    o = o || {};
    var breathe = o.breathe || 0; /* 0..1 */
    /* contact shadow */
    g.save(); var sh = g.createRadialGradient(-2, 6, 2, -2, 6, 30); sh.addColorStop(0, 'rgba(20,14,10,.34)'); sh.addColorStop(1, 'rgba(20,14,10,0)');
    g.fillStyle = sh; g.beginPath(); g.ellipse(-2, 6.5, 31, 5.5, 0, 0, Math.PI * 2); g.fill(); g.restore();
    g.save(); g.scale(1, 1 + breathe * 0.025); g.translate(0, -breathe * 0.4);
    /* tail curled around the front, from the left haunch along the bottom to the right */
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(-23, -2); g.bezierCurveTo(-31, 2, -29, 9, -18, 8.6); g.bezierCurveTo(-8, 8.4, 2, 8.8, 9, 6.6);
    g.strokeStyle = INK; g.lineWidth = 8.2; g.stroke();
    g.strokeStyle = C.base2; g.lineWidth = 6; g.stroke();
    g.save(); g.beginPath(); g.moveTo(-23, -2); g.bezierCurveTo(-31, 2, -29, 9, -18, 8.6); g.bezierCurveTo(-8, 8.4, 2, 8.8, 9, 6.6);
    g.lineWidth = 6; g.strokeStyle = 'rgba(0,0,0,0)'; g.stroke(); g.restore();
    /* tail rings */
    g.strokeStyle = C.stripe; g.lineWidth = 1.8;
    [[-27.5, 4.2, -25.5, 7.4], [-20, 5.6, -19.6, 8.8], [-12, 5.6, -12, 8.8], [-4, 5.8, -4.2, 8.9], [3.5, 5.2, 3, 8.2]].forEach(function (p) { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[2], p[3]); g.stroke(); });
    g.fillStyle = C.cream; g.beginPath(); g.arc(9.2, 6.5, 2.4, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke();
    /* body */
    bodyPath(g);
    var bg = g.createLinearGradient(0, -25, 0, 7);
    bg.addColorStop(0, C.light); bg.addColorStop(0.45, C.base); bg.addColorStop(1, C.base2);
    g.fillStyle = bg; g.fill();
    g.save(); bodyPath(g); g.clip();
    /* belly / lower shade */
    var sg = g.createLinearGradient(0, -4, 0, 8); sg.addColorStop(0, 'rgba(142,71,22,0)'); sg.addColorStop(1, 'rgba(142,71,22,.45)');
    g.fillStyle = sg; g.fillRect(-30, -6, 52, 14);
    /* haunch */
    g.strokeStyle = 'rgba(120,60,20,.45)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(-15, -7, 8.5, 11, -0.25, Math.PI * 0.75, Math.PI * 1.75); g.stroke();
    /* tabby stripes over the back */
    g.fillStyle = C.stripe;
    [[-19, -0.35], [-12.5, -0.2], [-6, -0.08], [0.5, 0.02], [6.5, 0.12]].forEach(function (s, i) {
      var x = s[0]; g.save(); g.translate(x, -22); g.rotate(s[1]);
      g.beginPath(); g.moveTo(-1.4, -2); g.quadraticCurveTo(-2.6, 5, -1.2, 10 + (i % 2)); g.lineTo(1.3, 9.5 + (i % 2)); g.quadraticCurveTo(0.6, 4, 1.5, -2); g.closePath(); g.fill(); g.restore();
    });
    /* spine line hint */
    g.strokeStyle = 'rgba(140,66,20,.55)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-22, -20); g.quadraticCurveTo(-8, -24.6, 8, -20.5); g.stroke();
    /* mackerel flecks on the flank */
    g.fillStyle = 'rgba(168,83,26,.55)';
    [[-17, -3], [-11, -1], [-5, -2], [1, -1], [-14, 2], [-8, 3]].forEach(function (p) { g.beginPath(); g.ellipse(p[0], p[1], 1.3, 0.8, 0.3, 0, 7); g.fill(); });
    furNoise(g, function () { bodyPath(g); }, -28, -26, 20, 8, 150, 11);
    g.restore();
    bodyPath(g); g.strokeStyle = INK; g.lineWidth = 1.7; g.stroke();
    /* tucked cream front paws */
    ell(g, 8.5, 4.2, 4.2, 2.2, 0, C.cream, INK, 1.1); ell(g, 13.2, 4.0, 3.6, 2.1, 0, C.cream2, INK, 1.1);
    g.strokeStyle = 'rgba(120,80,50,.6)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(8, 3); g.lineTo(8, 5.4); g.moveTo(10, 3.2); g.lineTo(10, 5.4); g.stroke();
    /* head */
    var hx = 20.5, hy = -16.5;
    /* ears */
    function ear(ax, bx, tipx, tipy, inner) {
      g.beginPath(); g.moveTo(ax, hy - 6); g.lineTo(tipx, tipy); g.lineTo(bx, hy - 7.5); g.closePath();
      g.fillStyle = C.base; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.lineJoin = 'round'; g.stroke();
      if (inner) { g.beginPath(); g.moveTo(ax + 1.3, hy - 7); g.lineTo(tipx + inner, tipy + 3.2); g.lineTo(bx - 1.2, hy - 7.8); g.closePath(); g.fillStyle = C.pink; g.fill(); }
    }
    var perk = o.perk ? -1.6 : 0;
    ear(hx - 9.5, hx - 3.2, hx - 7.6, hy - 17 + perk, -0.3);
    ear(hx + 2.2, hx + 8.6, hx + 7.2, hy - 17.5 + perk, 0.2);
    /* skull + cheeks */
    g.beginPath();
    g.moveTo(hx - 10.5, hy - 3);
    g.bezierCurveTo(hx - 11, hy - 9, hx - 5, hy - 11.5, hx, hy - 11.3);
    g.bezierCurveTo(hx + 6, hy - 11.4, hx + 10.6, hy - 8.5, hx + 10.8, hy - 2.5);
    g.bezierCurveTo(hx + 11.2, hy + 2.5, hx + 8.5, hy + 7.2, hx + 3, hy + 8.4);
    g.bezierCurveTo(hx - 2, hy + 9.4, hx - 8.5, hy + 7.6, hx - 10.4, hy + 3);
    g.closePath();
    var hg = g.createRadialGradient(hx - 2, hy - 5, 2, hx, hy, 13); hg.addColorStop(0, C.light); hg.addColorStop(0.6, C.base); hg.addColorStop(1, C.base2);
    g.fillStyle = hg; g.fill();
    g.save(); g.clip();
    /* forehead M / tabby lines */
    g.strokeStyle = C.stripe; g.lineWidth = 1.2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(hx - 3.5, hy - 10.5); g.lineTo(hx - 2.6, hy - 6.5); g.moveTo(hx, hy - 11); g.lineTo(hx, hy - 7); g.moveTo(hx + 3.5, hy - 10.5); g.lineTo(hx + 2.6, hy - 6.5); g.stroke();
    /* cheek stripes */
    g.lineWidth = 1; g.beginPath(); g.moveTo(hx - 10, hy + 1); g.lineTo(hx - 6.5, hy + 1.6); g.moveTo(hx - 9.8, hy + 3.6); g.lineTo(hx - 6.8, hy + 3.6); g.stroke();
    g.beginPath(); g.moveTo(hx + 10.4, hy + 0.5); g.lineTo(hx + 7.2, hy + 1.2); g.stroke();
    furNoise(g, function () { g.rect(hx - 12, hy - 12, 24, 22); }, hx - 11, hy - 11, hx + 11, hy + 8, 50, 5);
    g.restore();
    g.beginPath();
    g.moveTo(hx - 10.5, hy - 3);
    g.bezierCurveTo(hx - 11, hy - 9, hx - 5, hy - 11.5, hx, hy - 11.3);
    g.bezierCurveTo(hx + 6, hy - 11.4, hx + 10.6, hy - 8.5, hx + 10.8, hy - 2.5);
    g.bezierCurveTo(hx + 11.2, hy + 2.5, hx + 8.5, hy + 7.2, hx + 3, hy + 8.4);
    g.bezierCurveTo(hx - 2, hy + 9.4, hx - 8.5, hy + 7.6, hx - 10.4, hy + 3);
    g.closePath(); g.strokeStyle = INK; g.lineWidth = 1.6; g.stroke();
    /* cream muzzle */
    ell(g, hx - 2.2, hy + 4.6, 3.6, 2.6, 0, C.cream, null); ell(g, hx + 2.6, hy + 4.6, 3.6, 2.6, 0, C.cream, null);
    /* eyes: relaxed / happy squint while purring */
    g.strokeStyle = '#2a1a10'; g.lineWidth = 1.3; g.lineCap = 'round';
    if (o.purr) {
      g.beginPath(); g.moveTo(hx - 6.6, hy - 1.2); g.quadraticCurveTo(hx - 4, hy - 3.6, hx - 1.4, hy - 1.2); g.stroke();
      g.beginPath(); g.moveTo(hx + 2.2, hy - 1.2); g.quadraticCurveTo(hx + 4.8, hy - 3.6, hx + 7.4, hy - 1.2); g.stroke();
    } else {
      g.beginPath(); g.moveTo(hx - 6.6, hy - 2); g.quadraticCurveTo(hx - 4, hy - 0.6, hx - 1.4, hy - 2); g.stroke();
      g.beginPath(); g.moveTo(hx + 2.2, hy - 2); g.quadraticCurveTo(hx + 4.8, hy - 0.6, hx + 7.4, hy - 2); g.stroke();
      g.strokeStyle = 'rgba(60,40,20,.5)'; g.lineWidth = 0.7;
      g.beginPath(); g.moveTo(hx - 6.2, hy - 3.6); g.quadraticCurveTo(hx - 4, hy - 4.6, hx - 1.8, hy - 3.6); g.stroke();
    }
    /* nose + mouth */
    g.fillStyle = C.nose; g.beginPath(); g.moveTo(hx - 1.3, hy + 2.6); g.lineTo(hx + 1.5, hy + 2.6); g.lineTo(hx + 0.1, hy + 4.1); g.closePath(); g.fill();
    g.strokeStyle = '#5a2a1a'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(hx + 0.1, hy + 4.1); g.lineTo(hx + 0.1, hy + 5); g.moveTo(hx + 0.1, hy + 5); g.quadraticCurveTo(hx - 1.4, hy + 6.2, hx - 2.6, hy + 5.2); g.moveTo(hx + 0.1, hy + 5); g.quadraticCurveTo(hx + 1.6, hy + 6.2, hx + 2.8, hy + 5.2); g.stroke();
    /* whiskers */
    g.strokeStyle = 'rgba(255,248,230,.8)'; g.lineWidth = 0.55;
    g.beginPath(); g.moveTo(hx - 3, hy + 4.2); g.lineTo(hx - 14, hy + 2.6); g.moveTo(hx - 3, hy + 5.2); g.lineTo(hx - 13.5, hy + 6.4);
    g.moveTo(hx + 3.4, hy + 4.2); g.lineTo(hx + 13.5, hy + 2.8); g.moveTo(hx + 3.4, hy + 5.2); g.lineTo(hx + 13, hy + 6.6); g.stroke();
    g.restore();
  }
  /* running poses facing right. f = 0..3 : 0 stretched stride, 1 tucked gather, 2 mid-bound (airborne), 3 landing reach */
  function leg(g, x0, y0, x1, y1, x2, y2, col, w) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.lineTo(x2, y2);
    g.strokeStyle = INK; g.lineWidth = w + 2.2; g.stroke();
    g.strokeStyle = col; g.lineWidth = w; g.stroke();
    ell(g, x2, y2 + 0.4, 2.1, 1.5, 0, C.cream, INK, 0.9);
  }
  function drawRun(g, f) {
    var air = (f === 2) ? -5 : (f === 1 ? -1.5 : 0);
    /* ground shadow (smaller when airborne) */
    g.save(); var sw = f === 2 ? 22 : 28; g.fillStyle = 'rgba(20,14,10,' + (f === 2 ? .18 : .3) + ')'; g.beginPath(); g.ellipse(-2, 9, sw, 3.6, 0, 0, 7); g.fill(); g.restore();
    g.save(); g.translate(0, air);
    var stretch = f === 0 ? 1.12 : f === 1 ? 0.86 : f === 2 ? 1.06 : 1.0;
    /* far legs */
    if (f === 0) { leg(g, -14, -4, -22, 1, -29, 5, C.shade, 2.6); leg(g, 12, -4, 20, 0, 27, 3, C.shade, 2.4); }
    else if (f === 1) { leg(g, -13, -4, -10, 3, -6, 6, C.shade, 2.6); leg(g, 11, -4, 9, 2, 12, 6, C.shade, 2.4); }
    else if (f === 2) { leg(g, -14, -4, -20, -2, -27, -4, C.shade, 2.6); leg(g, 12, -4, 17, -1, 23, -3, C.shade, 2.4); }
    else { leg(g, -14, -4, -19, 2, -22, 7, C.shade, 2.6); leg(g, 12, -4, 18, 2, 22, 7, C.shade, 2.4); }
    /* tail streaming behind (left) */
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(-20 * stretch, -12);
    if (f === 1) { g.bezierCurveTo(-30, -16, -34, -26, -30, -31); } else if (f === 2) { g.bezierCurveTo(-32, -13, -40, -15, -44, -20); } else { g.bezierCurveTo(-32, -12, -40, -14, -45, -17); }
    g.strokeStyle = INK; g.lineWidth = 6.4; g.stroke(); g.strokeStyle = C.base2; g.lineWidth = 4.4; g.stroke();
    g.strokeStyle = C.stripe; g.lineWidth = 1.4;
    [[-28, -13.2], [-34, -14.2], [-40, -15.6]].forEach(function (p) { if (f === 1) return; g.beginPath(); g.moveTo(p[0], p[1] - 2.4); g.lineTo(p[0] + 0.6, p[1] + 2.4); g.stroke(); });
    /* body */
    g.save(); g.scale(stretch, 1);
    g.beginPath();
    g.moveTo(-21, -10);
    g.bezierCurveTo(-22, -19, -12, -22, -2, -21.5);
    g.bezierCurveTo(8, -21.5, 16, -19, 19, -13);
    g.bezierCurveTo(21, -8, 18, -3, 12, -2.5);
    g.bezierCurveTo(2, -1.5, -12, -1.5, -18, -3.5);
    g.bezierCurveTo(-22, -5, -22, -7, -21, -10);
    g.closePath();
    var bg = g.createLinearGradient(0, -22, 0, -2); bg.addColorStop(0, C.light); bg.addColorStop(0.5, C.base); bg.addColorStop(1, C.base2);
    g.fillStyle = bg; g.fill();
    g.save(); g.clip();
    g.fillStyle = C.stripe;
    [-15, -9.5, -4, 1.5, 7].forEach(function (x, i) { g.save(); g.translate(x, -21); g.rotate(-0.1 + i * 0.05); g.beginPath(); g.moveTo(-1.3, -1); g.quadraticCurveTo(-2.2, 5, -1, 9); g.lineTo(1.2, 8.6); g.quadraticCurveTo(0.6, 4, 1.4, -1); g.closePath(); g.fill(); g.restore(); });
    g.fillStyle = 'rgba(246,227,191,.75)'; g.beginPath(); g.ellipse(-2, -3.2, 14, 2.2, 0, 0, 7); g.fill();
    furNoise(g, function () { g.rect(-24, -24, 46, 24); }, -22, -22, 20, -2, 90, 3);
    g.restore();
    g.strokeStyle = INK; g.lineWidth = 1.7; g.stroke();
    g.restore();
    /* near legs */
    if (f === 0) { leg(g, -12, -3, -19, 3, -26, 8, C.base2, 3); leg(g, 13, -3, 21, 2, 29, 6, C.base, 2.8); }
    else if (f === 1) { leg(g, -11, -3, -4, 2, -9, 7, C.base2, 3); leg(g, 12, -3, 6, 2, 11, 7, C.base, 2.8); }
    else if (f === 2) { leg(g, -12, -3, -22, 0, -30, -1, C.base2, 3); leg(g, 13, -3, 20, 1, 28, 0, C.base, 2.8); }
    else { leg(g, -12, -3, -17, 3, -20, 8.5, C.base2, 3); leg(g, 13, -3, 19, 3, 24, 8.5, C.base, 2.8); }
    /* neck + head */
    var hx = 22 * (f === 1 ? 0.95 : 1) + 1, hy = -19;
    g.beginPath(); g.moveTo(hx - 9, hy - 6.5); g.lineTo(hx - 8.5, hy - 16); g.lineTo(hx - 3, hy - 8.5); g.closePath(); g.fillStyle = C.base; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
    g.beginPath(); g.moveTo(hx - 8, hy - 7.5); g.lineTo(hx - 8.2, hy - 13.5); g.lineTo(hx - 4.6, hy - 8.8); g.closePath(); g.fillStyle = C.pink; g.fill();
    g.beginPath(); g.moveTo(hx + 1.5, hy - 8); g.lineTo(hx + 5.5, hy - 16.5); g.lineTo(hx + 7.5, hy - 6.5); g.closePath(); g.fillStyle = C.base; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
    g.beginPath(); g.moveTo(hx + 2.8, hy - 8.4); g.lineTo(hx + 5.3, hy - 13.8); g.lineTo(hx + 6.3, hy - 7.4); g.closePath(); g.fillStyle = C.pink; g.fill();
    g.beginPath(); g.moveTo(hx - 10, hy - 2); g.bezierCurveTo(hx - 10, hy - 8, hx - 4, hy - 10.5, hx + 1, hy - 10);
    g.bezierCurveTo(hx + 6, hy - 9.6, hx + 9, hy - 6.5, hx + 11.5, hy - 2.5); g.quadraticCurveTo(hx + 13, hy - 0.5, hx + 11, hy + 1);
    g.bezierCurveTo(hx + 8, hy + 5.5, hx + 1, hy + 7, hx - 5, hy + 5.5); g.bezierCurveTo(hx - 9, hy + 4.5, hx - 10.2, hy + 1.5, hx - 10, hy - 2); g.closePath();
    var hg = g.createRadialGradient(hx - 2, hy - 4, 2, hx, hy, 12); hg.addColorStop(0, C.light); hg.addColorStop(1, C.base2); g.fillStyle = hg; g.fill();
    g.save(); g.clip(); g.strokeStyle = C.stripe; g.lineWidth = 1.1; g.beginPath(); g.moveTo(hx - 3, hy - 9.5); g.lineTo(hx - 2.4, hy - 6); g.moveTo(hx, hy - 10); g.lineTo(hx + 0.4, hy - 6.5); g.stroke(); g.restore();
    g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke();
    /* cream muzzle */
    ell(g, hx + 8.6, hy + 1.2, 3.4, 2.4, 0.2, C.cream, null);
    g.fillStyle = C.nose; g.beginPath(); g.arc(hx + 11.4, hy - 0.4, 1.2, 0, 7); g.fill();
    /* alert eye */
    ell(g, hx + 2.6, hy - 2.6, 2.3, 2.5, 0, '#c9d46a', INK, 0.9); ell(g, hx + 3, hy - 2.6, 0.9, 2, 0, '#1a120a', null);
    g.restore();
  }
  function render() {
    var g = S.g; if (!g) return;
    g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, BOX.w, BOX.h);
    g.save(); g.translate(-BOX.l, -BOX.t); g.scale(K, K);
    var t = now();
    if (S.mode === 'run' || S.mode === 'startle') {
      if (S.mode === 'startle') drawRest(g, { perk: 1 });
      else drawRun(g, S.frame % 4);
    } else {
      var purring = S.mode === 'purr';
      drawRest(g, { breathe: purring ? 0 : (Math.sin(t / 650) * 0.5 + 0.5), purr: purring });
    }
    g.restore();
  }

  /* ---------------- DOM ---------------- */
  function mapEl() { return document.getElementById('wimap'); }
  /* GGD-473 Y-depth: share the walkers' layer (#wisp) so zIndex = 100 + footY sorts against Ryo / NPCs / props */
  function spriteLayer() { var m = mapEl(); if (!m || m.dataset.int !== 'c2_sento') return null; return m.querySelector('#wisp') || m; }
  function ensureEl() {
    var m = spriteLayer(); if (!m) return null;
    if (S.el && S.el.isConnected && S.el.parentNode === m) return S.el;
    var old = document.getElementById('gg471BathCat'); if (old) old.remove();
    var c = document.createElement('canvas'); c.id = 'gg471BathCat'; c.className = 'gg471-bath-cat';
    c.width = BOX.w * DPR; c.height = BOX.h * DPR;
    c.style.cssText = 'position:absolute;width:' + BOX.w + 'px;height:' + BOX.h + 'px;pointer-events:none;image-rendering:auto;';
    m.appendChild(c); S.el = c; S.cv = c; S.g = c.getContext('2d');
    return c;
  }
  function placeEl(dx, dy) {
    if (!S.el) return;
    var gy = (S.mode === 'run') ? S.y + 8 * K + 4 : FOOT_Y; /* resting ground line; running paws */
    S.el.style.left = (S.x + BOX.l + (dx || 0)) + 'px';
    S.el.style.top = (S.y + BOX.t + (dy || 0) - (S.hop || 0)) + 'px';
    /* resting: 100 + round(footY) - 1, so Ryo stopped just south of the solid edge (feet ~604.2, z 704) still draws strictly in front */
    S.el.style.zIndex = String(100 + Math.round(gy) - ((S.mode === 'run') ? 0 : 1));
    S.footY = gy;
  }
  function show(v) { if (S.el) S.el.style.visibility = v ? 'visible' : 'hidden'; }
  function removeEl() { var o = document.getElementById('gg471BathCat'); if (o) o.remove(); S.el = null; S.cv = null; S.g = null; }

  function spawnRest() {
    S.x = HX; S.y = HY; S.mode = 'rest'; S.fled = 0; S.frame = 0; S.hop = 0;
    if (!ensureEl()) return;
    S.el.dataset.state = 'rest'; show(true); placeEl(0, 0); render();
  }

  /* ---------------- sound ---------------- */
  function purrSound() {
    try {
      var A = root.AUDIO && root.AUDIO.st; if (!A || !A.ctx || A.sfxOn === false) return false;
      var c = A.ctx; if (c.state && c.state !== 'running') { try { c.resume && c.resume(); } catch (eR) {} }
      var t = c.currentTime, dur = 1.45, v = 0.16 * (A.sfxVol == null ? 1 : A.sfxVol);
      var o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(27, t);
      var o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.setValueAtTime(54, t);
      var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(220, t); lp.Q.value = 1.2;
      var g = c.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.18);
      g.gain.setValueAtTime(v, t + dur - 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      /* 25 Hz purr pulse */
      var lfo = c.createOscillator(); lfo.type = 'sine'; lfo.frequency.setValueAtTime(25, t);
      var lg = c.createGain(); lg.gain.setValueAtTime(v * 0.55, t);
      lfo.connect(lg); lg.connect(g.gain);
      var g2 = c.createGain(); g2.gain.value = 0.5;
      o.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(g); g.connect(A.fx || c.destination);
      o.start(t); o2.start(t); lfo.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
      S.snd++; return true;
    } catch (e) { return false; }
  }

  /* ---------------- behaviour ---------------- */
  function purr() {
    if (S.mode !== 'rest' && S.mode !== 'purr') return false;
    S.mode = 'purr'; S.purrT = now(); S.purrs++; if (S.el) S.el.dataset.state = 'purr';
    purrSound(); return true;
  }
  function flee() {
    if (S.mode !== 'rest' && S.mode !== 'purr') return false;
    S.mode = 'startle'; S.t0 = now(); S.flees++; S.runFrames = {}; if (S.el) S.el.dataset.state = 'startle';
    render(); return true;
  }
  var RUN_V = 330; /* world px / s */
  function step(dt) {
    var t = now();
    if (S.mode === 'purr') {
      var e = t - S.purrT;
      if (e >= 1400) { S.mode = 'rest'; if (S.el) S.el.dataset.state = 'rest'; placeEl(0, 0); render(); return; }
      var env = Math.min(1, e / 120) * Math.min(1, (1400 - e) / 200);
      var dx = Math.sin(e / 1000 * Math.PI * 2 * 17) * 1.25 * env;
      var dy = Math.sin(e / 1000 * Math.PI * 2 * 23) * 0.45 * env;
      placeEl(dx, dy);
      if (!S._lastPurrDraw || t - S._lastPurrDraw > 90) { S._lastPurrDraw = t; render(); }
      return;
    }
    if (S.mode === 'startle') {
      var es = t - S.t0;
      S.hop = Math.sin(Math.min(1, es / 170) * Math.PI) * 5;
      placeEl(0, 0);
      if (es >= 170) { S.hop = 0; S.mode = 'run'; S.runT = t; S.frame = 0; S.lastRunX = S.x; if (S.el) S.el.dataset.state = 'run'; render(); }
      return;
    }
    if (S.mode === 'run') {
      var er = t - S.runT;
      S.x += RUN_V * dt;
      var nf = Math.floor(er / 75) % 4;
      if (nf !== S.frame) { S.frame = nf; render(); }
      S.runFrames[S.frame] = 1;
      placeEl(0, 0);
      if (S.x + BOX.l > HALL_RIGHT + 2) { S.mode = 'gone'; S.fled = 1; show(false); if (S.el) S.el.dataset.state = 'gone'; }
      return;
    }
    if (S.mode === 'rest') {
      if (!S._lastBreath || t - S._lastBreath > 80) { S._lastBreath = t; render(); }
    }
  }
  /* ---------------- GGD-473 solid footprint ---------------- */
  /* solid until he is gone: during the startle hop and while he runs off, Ryo still cannot step onto the spot he is leaving */
  function solidOn() { return inHallNow() && (S.mode === 'rest' || S.mode === 'purr' || S.mode === 'startle' || S.mode === 'run'); }
  /* distance from a point to the rect grown by m (0 when inside) */
  function edgeDist(x, y, R, m) {
    var dx = Math.max(R[0] - m - x, 0, x - (R[2] + m)), dy = Math.max(R[1] - m - y, 0, y - (R[3] + m));
    return Math.hypot(dx, dy);
  }
  function inSolid(x, y) { return x > SOLID[0] && x < SOLID[2] && y > SOLID[1] && y < SOLID[3]; }
  var touched = 0;
  /* stick / keys / controller: the shared walkability test refuses steps into the resting cat */
  try {
    if (typeof okAt === 'function') {
      var okAt0 = okAt;
      okAt = function (x, y) {
        if (!okAt0(x, y)) return false;
        try { if (solidOn() && inSolid(x, y)) { touched = now(); return false; } } catch (eS) {}
        return true;
      };
    }
  } catch (eO) {}
  /* tap-to-walk paths and scripted placements ignore okAt: push Ryo's feet back out to the nearest solid edge */
  function guardSolid() {
    if (!solidOn() || !W.ryo) return;
    var r = W.ryo;
    if (!inSolid(r.x, r.y)) return;
    var dl = r.x - SOLID[0], dr = SOLID[2] - r.x, dt = r.y - SOLID[1], db = SOLID[3] - r.y;
    var m = Math.min(dl, dr, dt, db), nx = r.x, ny = r.y;
    if (m === db) ny = SOLID[3] + 0.5; else if (m === dl) nx = SOLID[0] - 0.5; else if (m === dr) nx = SOLID[2] + 0.5; else ny = SOLID[1] - 0.5;
    r.x = nx; r.y = ny; touched = now();
    try { place(r, 0); } catch (eP) {}
  }

  function bumpCheck() {
    if ((S.mode !== 'rest' && S.mode !== 'purr') || !W.ryo || busyScene()) return;
    var rx = W.ryo.x, ry = W.ryo.y;
    /* GGD-473: contact with the solid footprint edge (from any reachable side) startles him */
    var d = edgeDist(rx, ry, SOLID, 0);
    if (d <= TOUCH) flee();
  }
  function tick(ts) {
    try {
      var dt = Math.min(0.05, (ts - (S._last || ts)) / 1000); S._last = ts;
      var room = inSento(), hall = inHallNow();
      if (!room) { if (S.inRoom) { removeEl(); } S.inRoom = false; S.inHall = false; S.mode = 'off'; S.fled = 0; }
      else {
        S.inRoom = true;
        if (!hall) { if (S.inHall && S.fled) { S.fled = 0; S.leftHall = 1; } S.inHall = false; if (S.el) show(false); }
        else {
          if (!S.inHall) {
            /* entered the Bath Hall: always curled up on his ledge */
            var wasGone = S.mode === 'gone' || S.leftHall;
            spawnRest(); if (wasGone) S.resets++; S.leftHall = 0;
          } else if (!S.el || !S.el.isConnected) {
            if (S.mode !== 'gone') { var m0 = S.mode; spawnRest(); } else { ensureEl(); show(false); }
          }
          S.inHall = true;
          if (S.el && S.mode !== 'gone' && S.el.style.visibility === 'hidden' && !busyScene()) show(true);
          if (S.mode === 'gone' && S.el) show(false);
          guardSolid();
          bumpCheck();
          /* pushing into the solid edge counts as contact even if the feet stay a hair outside */
          if ((S.mode === 'rest' || S.mode === 'purr') && touched && now() - touched < 120 && !busyScene()) flee();
          step(dt);
        }
      }
    } catch (eT) {}
    requestAnimationFrame(tick);
  }

  /* ---------------- input: tap him = purr (never walks Ryo onto him) ---------------- */
  function catScreenHit(e) {
    if (!S.el || (S.mode !== 'rest' && S.mode !== 'purr')) return false;
    if (!inHallNow()) return false;
    try { if (typeof toWorld !== 'function') return false; var p = toWorld(e);
      /* GGD-473: tap hitbox scaled with the sprite (~50%), kept a little forgiving for fingers */
      return p.x >= HX - 19 && p.x <= HX + 20 && p.y >= HY - 21 && p.y <= HY + 9; } catch (x) { return false; }
  }
  function freeWorld() { try { return !(W.dlg || W.cut || W.busy || W.fading || W.paused || W.dgFight); } catch (e) { return false; } }
  var pend = null;
  document.addEventListener('pointerdown', function (e) {
    pend = null;
    if (!catScreenHit(e) || !freeWorld()) return;
    pend = { id: e.pointerId, x: e.clientX, y: e.clientY };
    e.stopPropagation(); e.preventDefault();
  }, true);
  document.addEventListener('pointerup', function (e) {
    if (!pend || pend.id !== e.pointerId) return;
    var p = pend; pend = null; e.stopPropagation();
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 14 && freeWorld()) purr();
  }, true);
  document.addEventListener('pointercancel', function () { pend = null; }, true);
  /* E / Enter / controller Use near him: purr, with no tag and no dialogue */
  try {
    if (typeof interact === 'function') {
      var i0 = interact;
      interact = function () {
        try {
          if (inHallNow() && (S.mode === 'rest' || S.mode === 'purr') && W.ryo && freeWorld()) {
            var d = Math.hypot(W.ryo.x - HX, (W.ryo.y - HY) * 0.9);
            if (d < 96) { purr(); return true; }
          }
        } catch (eI) {}
        return i0.apply(this, arguments);
      };
    }
  } catch (eW) {}

  requestAnimationFrame(tick);

  function visible() {
    if (!S.el || !S.el.isConnected || S.mode === 'gone' || S.mode === 'off') return false;
    var cs = getComputedStyle(S.el); if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0) return false;
    return true;
  }
  root.FFF_BATH_CAT = {
    home: [HX, HY],
    state: function () {
      var r = S.el ? S.el.getBoundingClientRect() : null;
      var bubbles = [].slice.call(document.querySelectorAll('#wtags .wtag, .wtag.talk')).filter(function (b) {
        var q = b.getBoundingClientRect(); if (!(q.width > 0 && q.height > 0)) return false; if (!r) return false;
        return !(q.right < r.left - 30 || q.left > r.right + 30 || q.bottom < r.top - 60 || q.top > r.bottom + 10);
      }).length;
      return { mode: S.mode, visible: visible(), x: S.x, y: S.y, frame: S.frame, runFrames: Object.keys(S.runFrames).length,
        fled: !!S.fled, inHall: S.inHall, purrs: S.purrs, flees: S.flees, resets: S.resets, sounds: S.snd, bubblesNear: bubbles,
        rect: r ? [r.left, r.top, r.width, r.height] : null, hop: S.hop, scale: K,
        solid: solidOn() ? SOLID.slice() : null, solidRect: SOLID.slice(), footY: S.footY,
        z: S.el ? +S.el.style.zIndex : null, parent: S.el && S.el.parentNode ? S.el.parentNode.id : null,
        ryoZ: (typeof W !== 'undefined' && W.ryo && W.ryo.el) ? +W.ryo.el.style.zIndex : null,
        ryo: (typeof W !== 'undefined' && W.ryo) ? [W.ryo.x, W.ryo.y] : null,
        styleLeft: S.el ? parseFloat(S.el.style.left) : null, styleTop: S.el ? parseFloat(S.el.style.top) : null };
    },
    visibleCount: function () { return [].slice.call(document.querySelectorAll('#gg471BathCat')).filter(function (c) { var cs = getComputedStyle(c); return cs.visibility !== 'hidden' && cs.display !== 'none'; }).length && visible() ? 1 : 0; },
    purr: purr, flee: flee,
    pose: function (kind, f) { /* review helper: draw a pose without changing behaviour */
      var g = S.g; if (!g) return false; g.setTransform(DPR, 0, 0, DPR, 0, 0); g.clearRect(0, 0, BOX.w, BOX.h); g.save(); g.translate(-BOX.l, -BOX.t); g.scale(K, K);
      if (kind === 'run') drawRun(g, f | 0); else drawRest(g, { purr: kind === 'purr' }); g.restore(); return true; }
  };
})();
/* BATH_CAT_END */


})(this);

;
/* Ember Breaker v4.16 INPUT: controller (Gamepad API, "standard" mapping: Xbox / PlayStation / MFi), keyboard and mouse for
 * the whole game, next to touch (touch is untouched: nothing here runs until a key, a mouse or a controller is used).
 *  - the last input decides the mode: body.in-touch / in-mouse / in-kb / in-pad (+ body.pad-ps for PlayStation glyphs);
 *  - a focus highlight (.kfocus) moves between whatever can be tapped on the topmost layer (spatial navigation: arrows /
 *    WASD / d-pad / left stick; mouse hover moves it too), Confirm clicks it, Cancel backs out (close / Back / Not now /
 *    deselect), Q/E or LB/RB switch tabs, a full-screen "tap anywhere" layer (cut-in, finisher, victory, chapter title)
 *    takes Confirm as its tap;
 *  - on the map: the stick / d-pad / arrows walk (world.js stickVec reads INPUT.padVec), A / E / Enter interacts,
 *    Start / Esc opens the menu. On a controller, Attack (Y, or A if you move it) ambushes on the map and plays the
 *    selected card in a fight; A selects and stacks and never plays (Y selects if Attack is A). Quick Heal defaults to X,
 *    Soda to LT. B never sprints. View discards only after a second press. LT toggles the combat log.
 *  - #khint: the buttons for what you can do right now, in the glyphs of the last input (hidden for touch);
 *  - INPUT.CONTROLS is the Controls list shown in Settings.
 * Tests mock navigator.getGamepads (tools/test_v416_input.cjs). */
(function (root) {
'use strict';
var doc = document, UI = root.FFF_UI || {}, $ = function (s) { return doc.querySelector(s); };
function ev(s) { if (UI.ev) UI.ev(s); }
var IN = root.INPUT = { mode: (root.matchMedia && root.matchMedia('(pointer: fine)').matches) ? 'mouse' : 'touch', /* v5.3.1: PCs start in mouse mode */ ps: false, focus: null, hint: '' };
var MODES = ['touch', 'mouse', 'kb', 'pad'];
function setMode(m) { if (IN.mode === m) return; IN.mode = m; var b = doc.body; MODES.forEach(function (k) { b.classList.toggle('in-' + k, k === m); }); b.dataset.input = m; ev('input:mode:' + m); try { if (root.FFF_UI && root.FFF_UI.pcArenaSync) root.FFF_UI.pcArenaSync(); } catch (x) {}
  if (m === 'touch') { afterTap(function () { hints(true); }); setFocus(null); return; } else if (m !== 'mouse') ensureFocus(); hints(true); }
/* v4.18: the first tap after keys / a controller used to drop: hiding the key-hint bar re-laid the screen out under the finger, so
 * the click landed on the parent (KEEP HAND did nothing). Now the layout change waits until that tap's click has happened. */
function afterTap(f) { var done = false; IN.tapHold = true; var go = function () { if (done) return; done = true; IN.tapHold = false; doc.removeEventListener('click', on, true); doc.removeEventListener('pointercancel', on, true); setTimeout(f, 0); }, on = function () { go(); };
  doc.addEventListener('click', on, true); doc.addEventListener('pointercancel', on, true); setTimeout(go, 700); }
/* ---------- the controls list (Settings) ---------- */
IN.CONTROLS = [ // [what, controller (Xbox / PlayStation), keyboard, mouse / touch]
  ['Move / Run', 'Left stick (tilt to walk, push full to run). B does not sprint', 'WASD or Arrows (hold Shift to run)', 'Drag (floating stick) or tap where to go'],
  ['Interact / talk / open a door', 'A / \u2715', 'E or Enter', 'Tap the glowing tag or the prop'],
  ['Confirm, next line, pick an answer', 'A / \u2715 (stays A even if Attack is A)', 'Enter or Space', 'Click / tap'],
  ['Back, close, deselect', 'B / \u25cb', 'Esc or Backspace', 'Back / \u2715 buttons'],
  ['Move the highlight', 'Left stick climbs rows. D-pad snaps along the hand', 'Arrows or WASD', 'Hover'],
  ['Menu / pause', 'Menu / Start opens the pause menu. The opening hand needs no keep button', 'Esc (or M)', '\u2630 button'],
  ['Tabs and enemy targets', 'LB / RB', 'Q / E', 'Tap the tab or the portrait'],
  ['Combat log', 'LT toggles it. Right stick scrolls. LT or B closes it', 'The LOG tab', 'The LOG tab'],
  ['Swap fighter', 'RT', 'R', 'Tap your portrait (map) or the swap button (fight)'],
  ['Attack', 'X (change to Y or A in Settings). Map: ambush. Fight: play the selected card or combo', 'Enter plays after you pick', 'Tap the big card'],
  ['Select / stack a card', 'A (Y if Attack is A). A second press never plays', 'Enter to pick', 'Tap the card'],
  ['Special move', 'Y in a fight (X if Attack is Y or A). Attack plays it. Y toggles Auto while a conversation is open. The button stays on screen and is not a stick target', 'F', 'Tap the special button'],
  ['Quick heal (map)', 'Y (change in Settings). The same button is Special during a fight', 'G', 'Tap the item in the bag'],
  ['Drink a soda (map)', 'LT (change in Settings). The same button opens the log during a fight', 'F', 'Tap the soda'],
  ['Discard (fight)', 'View, then View again to confirm', 'G', 'Tap Discard'],
  ['Skip a cut-in, finisher or victory', 'A / \u2715', 'Enter or Space', 'Tap anywhere']];
/* ---------- glyphs for the hints ---------- */
var GL = { sw: { ok: 'B', back: 'A', x: 'Y', y: 'X', lb: 'L', rb: 'R', menu: '+', move: '\u271a' } /* v5.3.1: Nintendo Switch Pro: the letters printed on the pad (Chromium: buttons[0] = bottom B, [1] = right A) */, pad: { ok: 'A', back: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', menu: '\u2630', move: '\u271a' }, ps: { ok: '\u2715', back: '\u25cb', x: '\u25a1', y: '\u25b3', lb: 'L1', rb: 'R1', menu: 'Options', move: '\u271a' },
  kb: { ok: 'Enter', back: 'Esc', x: 'G', y: 'F', lb: 'Q', rb: 'E', menu: 'Esc', move: 'Arrows', use: 'E', run: 'Shift' } };
function glyph(a) { if (a === 'ambush') return IN.mode === 'kb' ? IN.bindLabel(a) || '?' : IN.padLabel(a) || '?';
  var g = IN.mode === 'kb' ? kbGlyphs() : padGlyphs(IN.ps ? GL.ps : IN.sw ? GL.sw : GL.pad); if (IN.mode !== 'kb' && a === 'use') a = 'ok'; if (IN.mode !== 'kb' && a === 'run') a = 'back'; return g[a] || GL.pad[a] || a; }
function kh(a, t) { return '<span class="khi"><b class="kh k-' + (IN.mode === 'kb' ? 'kb' : IN.ps ? 'ps' : IN.sw ? 'sw k-xb' : 'xb') + ' a-' + a + '">' + glyph(a) + '</b>' + t + '</span>'; }
/* ---------- what can be pressed: visible, actionable, hit-testable elements on the topmost layer ---------- */
var ACT = 'button, a[href], input, select, textarea, [role="button"], [role="tab"], .card, .wtag, .mk[data-id]';
var MODALS = ['#wspot.on', '#wdlg.on', '#wcards.on', '#wpause.on', '#wcrawl.on', '#wchap.on', '#clog.on'];
function on(id) { var e = doc.getElementById(id); return !!(e && e.classList.contains('on')); }
function shown(e) { var o = e; for (var i = 0; o && o !== doc.body && i < 12; i++, o = o.parentElement) { var cs = getComputedStyle(o); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; } return true; }
function scroller(e) { for (var o = e.parentElement; o && o !== doc.body; o = o.parentElement) { if (o.scrollHeight > o.clientHeight + 2) { var y = getComputedStyle(o).overflowY; if (y === 'auto' || y === 'scroll') return o; } } return null; }
function hits(e, x, y) { var t = doc.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); }
function hitOK(e, r) { var W = innerWidth, H = innerHeight, sp = scroller(e), l = Math.max(0, r.left), t = Math.max(0, r.top), rr = Math.min(W, r.right), b = Math.min(H, r.bottom);
  if (sp) { var q = sp.getBoundingClientRect(); l = Math.max(l, q.left); rr = Math.min(rr, q.right); var t2 = Math.max(t, q.top), b2 = Math.min(b, q.bottom);
    if (b2 - t2 < 4) { // scrolled out of its list: fine when the list itself is on top (focusing it scrolls it into view)
      var cx = (Math.max(0, q.left) + Math.min(W, q.right)) / 2, cy = (Math.max(0, q.top) + Math.min(H, q.bottom)) / 2; return rr - l > 4 && (hits(sp, cx, cy) || hits(sp, cx, Math.max(0, q.top) + 6)); }
    t = t2; b = b2; }
  if (rr - l < 4 || b - t < 4) return false;
  var P = [[0.5, 0.5], [0.25, 0.3], [0.75, 0.3], [0.25, 0.75], [0.75, 0.75]];
  for (var i = 0; i < P.length; i++) if (hits(e, l + (rr - l) * P[i][0], t + (b - t) * P[i][1])) return true; return false; }
function actionable(e) { if (e.id === 'fP' || e.id === 'fE' || (e.closest && e.closest('#fP, #fE') && !(e.matches && e.matches('#foeRow [data-i]')))) return false; /* v6.0: the fighter plates / names are never highlight targets (only the multi-enemy target chips) */
  if (e.id === 'btnFree') return false; /* Free swap is the View button, never a focus target */
  if (battle() && (e.id === 'gMenu' || e.id === 'btnSw' || e.id === 'sbPass' || e.id === 'btnRun' || e.id === 'clogTab' || e.id === 'btnDisc' || e.id === 'btnAct' || e.id === 'btnDbl' || (e.closest && e.closest('#clog')))) return false; /* stick, d-pad and arrows stay on the hand; Y, LT, View, Menu and the bumpers stay dedicated buttons */
  if (IN.mode === 'pad' && on('game') && (e.id === 'gMenu' || e.id === 'btnSw' || e.id === 'sbPass' || e.id === 'btnRun' || e.id === 'clogTab' || e.id === 'btnDisc' || e.id === 'btnAct' || (e.closest && e.closest('#clog')))) return false; /* v6.1: those controls are buttons on the pad, never stick targets */
  if (e.disabled || e.getAttribute('aria-hidden') === 'true' || e.classList.contains('noact')) return false; if (e.matches(ACT)) return true; return typeof e.onclick === 'function' || typeof e.onpointerdown === 'function'; }
function topModal() { var best = null, bz = -1e9; MODALS.forEach(function (s, i) { var m = $(s); if (!m || (s === '#clog.on' && (m.classList.contains('pin') || IN.mode === 'pad')) /* v6.1: on a pad the log is a panel, never a focus trap */ || !shown(m) || !hitOK(m, m.getBoundingClientRect())) return; /* open but under another screen (a map dialog behind the result screen) */ var z = parseInt(getComputedStyle(m).zIndex, 10) || 0; z = z * 100 + i; if (z > bz) { bz = z; best = m; } }); return best; }
function cands() { var tm = topModal(), scope = tm || doc.body, all = scope.getElementsByTagName('*'), out = [], hud = !tm && scene() ? $('#whud') : null;
  for (var i = 0; i < all.length; i++) { var e = all[i]; if (!actionable(e)) continue; if (hud && hud.contains(e)) continue; /* a map cutscene (someone walking up, a line coming): the top-bar Menu is not a target, A waits */ var r = e.getBoundingClientRect(); if (r.width < 6 || r.height < 6) continue; if (!shown(e) || !hitOK(e, r)) continue; out.push(e); }
  return out.filter(function (e) { return !out.some(function (o) { return o !== e && e.contains(o); }); }); } // a container with its own handler (delegation) gives way to what is inside it
IN.cands = cands;
IN.setFocus = function (e, why) { setFocus(e, why); }; /* v5.3.1 */
IN.refocus = function (e) { if (IN.mode !== 'touch' && e) setTimeout(function () { if (doc.body.contains(e)) setFocus(e, 'move'); }, 0); }; // v4.18: a screen re-drawn under the highlight (Gear tab) keeps it on the same control
/* ---------- focus ---------- */
function keyOf(e) { if (!e) return ''; var d = []; for (var k in e.dataset) d.push(k + '=' + e.dataset[k]); return e.tagName + '#' + e.id + '.' + (e.className && e.className.baseVal == null ? String(e.className).replace(/\b(kfocus|on|sel|in|cur)\b/g, '').replace(/\s+/g, ' ').trim() : '') + '[' + d.join(',') + ']' + (e.textContent || '').trim().slice(0, 24); }
var LAST = { key: '', r: null };
function setFocus(e, why) { var f = IN.focus; IN.auto = why === 'auto'; if (f === e) return; if (f) f.classList.remove('kfocus'); IN.focus = e || null;
  if (e) { if (IN.mode !== 'touch') e.classList.add('kfocus'); LAST.key = keyOf(e); LAST.r = e.getBoundingClientRect(); if (why !== 'hover') { var sp = scroller(e); if (sp) { var q = sp.getBoundingClientRect(), r = e.getBoundingClientRect(); if (r.top < q.top + 4) sp.scrollTop -= q.top - r.top + 12; else if (r.bottom > q.bottom - 4) sp.scrollTop += r.bottom - q.bottom + 12; } }
    ev('input:focus:' + (e.id || (e.dataset && (e.dataset.t || e.dataset.a || e.dataset.k || e.dataset.id || e.dataset.u)) || e.className.split(' ')[0] || e.tagName).toString().slice(0, 30)); }
  hints(); }
var PRIMARY = ['#titleAsk.on:not(.out) #taNo', '#ngGate', '#wcrawl.on .crnext', '#wspot.on .wnext', '#wdlg.on .d2-opt.hot', '#wdlg.on .d2-opt', '#wdlg.on .bt button.hot', '#wdlg.on .bt button', '.hswap button', '#smRes.on:not(.out) .smr-go' /* @@FFF_SM_KEY: keyboard / pad Continue on the result overlay */, '#wcards.on .tabs button.on', '#wpause.on .ptabs button.on', '#result.on #rMap', '#result.on #rAgain', '#game.on #hand .card.sel', '#game.on #btnAct.sel', '#game.on #hand .card.tutpick', '#game.on #btnAct.tutpick', '#game.on #hand .card', '#game.on #btnAct', '#title.on .pick.story', '#title.on .pick', '#settings.on #setBox button', '.screen.on .back'];
function valid(e, C) { return !!e && doc.body.contains(e) && C.indexOf(e) >= 0; }
var OFFER = typeof WeakSet === 'function' ? new WeakSet() : null; // prompts that take the highlight once when they appear (the item swap under the result rows)
function offer(C) { if (!OFFER) return false; var hs = $('.hswap'); if (!hs || OFFER.has(hs)) return false; var b = C.find(function (e) { return hs.contains(e); }); if (!b) return false; OFFER.add(hs); if (!(IN.focus && hs.contains(IN.focus))) setFocus(b, 'offer'); return true; }
/* a highlight the game placed itself (nobody moved it yet) moves up to a better default when one appears: the dealt
   hand during the mulligan comes in after KEEP HAND, so A would otherwise keep the hand by accident */
function rank(e) { for (var i = 0; i < PRIMARY.length; i++) if (e.matches(PRIMARY[i])) return i; return 1e9; }
function upgrade(C) { var r0 = rank(IN.focus); for (var i = 0; i < Math.min(r0, PRIMARY.length); i++) { var p = [].slice.call(doc.querySelectorAll(PRIMARY[i])).find(function (e) { return C.indexOf(e) >= 0; }); if (p) { setFocus(p, 'auto'); ev('input:focus:upgrade'); return; } } }
function ensureFocus() { if (IN.mode === 'touch') return; var dlg = $('#wdlg.on'); if (field() && !dlg) { if (IN.focus) setFocus(null); return; } /* walking: no highlight on the HUD */ if (dlg && IN.focus && dlg.contains(IN.focus)) return; /* v6.1: a line keeps Next until the player moves it. A failed hit-test must not drop the highlight while an arrow is still held. */ var C = cands(); if (offer(C)) return; if (valid(IN.focus, C)) { if (!IN.focus.classList.contains('kfocus') && IN.mode !== 'touch') IN.focus.classList.add('kfocus'); if (IN.auto) upgrade(C); return; }
  if (!C.length) { setFocus(null); return; }
  var same = LAST.key && C.find(function (e) { return !e.classList.contains('wauto') && keyOf(e) === LAST.key; }); if (same) { setFocus(same, 'keep'); return; } /* v6.0.1 (Ernest): the dialogue Auto toggle is never re-picked by memory */
  for (var i = 0; i < PRIMARY.length; i++) { var p = [].slice.call(doc.querySelectorAll(PRIMARY[i])).find(function (e) { return C.indexOf(e) >= 0; }); if (p) { setFocus(p, 'auto'); return; } }
  if (LAST.r) { var c0 = [LAST.r.left + LAST.r.width / 2, LAST.r.top + LAST.r.height / 2]; C.sort(function (a, b) { return dist(a, c0) - dist(b, c0); }); } var C2 = C.filter(function (e) { return !e.classList.contains('wauto'); }), pool = C2.length ? C2 : C; setFocus(pool[0], 'auto'); }
function mid(e) { var r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r]; }
function dist(e, c) { var m = mid(e); return Math.hypot(m[0] - c[0], m[1] - c[1]); }
var DIRV = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
/* ---------- v5.3.1 console-style card battle: a strict hand rail, direct action buttons, dialogue choices in order ---------- */
function handCards() { return [].slice.call(doc.querySelectorAll('#game.on #hand .card')).filter(function (e) { return shown(e); }); }
function inHand(e) { return !!(e && e.matches && e.matches('#hand .card')); }
function dlgStep(dir) { var d = $('#wdlg.on'); if (!d || !IN.focus || !d.contains(IN.focus)) return false; var B = [].slice.call(d.querySelectorAll('.bt button')).filter(function (b) { return !b.disabled && shown(b); }); var i = B.indexOf(IN.focus);
  var au = d.querySelector('.wauto'); if (au && IN.focus === au && B.length) { setFocus(B[0], 'nav'); AU('tap', 0.25); ev('input:nav:' + dir + ':next'); return true; } /* directions never land on Auto */
  if (i < 0) return false; if (B.length < 2) { ev('input:nav:' + dir + ':edge'); return true; }
  var j = Math.max(0, Math.min(B.length - 1, i + (dir === 'u' || dir === 'l' ? -1 : 1))); if (j !== i) { setFocus(B[j], 'nav'); AU('tap', 0.25); ev('input:nav:' + dir + ':choice'); } else ev('input:nav:' + dir + ':edge'); return true; }
/* v6.0 battle navigation: the left stick (and keys) climb clean rows bottom-to-top - Hand > Discard / Double / Special > Menu / tag-in /
   Escape (+ target chips) > Combat Log - while the d-pad always snaps back to the cards and slides along them (never onto a name plate) */
var LAST_HAND = null;
function vis(e) { return !!e && !e.hidden && !e.disabled && shown(e) && e.getBoundingClientRect().width > 4; }
function tierRows(C) { var ok = function (e) { return vis(e) && (!C || C.indexOf(e) >= 0); }, q = function (sel) { return [].slice.call(doc.querySelectorAll(sel)).filter(ok).sort(function (a, b) { return mid(a)[0] - mid(b)[0]; }); };
  if (battle()) return [handCards()]; /* the hand only: the count is whatever is actually in the hand */
  if (IN.mode === 'pad') return [handCards(), q('#game.on #btnDbl'), q('#game.on #foeRow [data-i]')];
  return [handCards(), q('#game.on #btnDisc, #game.on #btnDbl, #game.on #btnAct'), q('#game.on #gMenu, #game.on #btnSw, #game.on #btnRun, #game.on #foeRow [data-i]'), q('#game.on #clogTab')]; }
function tierOf(T, f) { for (var i = 0; i < T.length; i++) if (T[i].indexOf(f) >= 0) return i; return -1; }
function handHome(H) { var sl = H.find(function (e) { return e.classList.contains('sel'); }); return sl || (LAST_HAND && H.indexOf(LAST_HAND) >= 0 ? LAST_HAND : null) || (LAST_HAND && LAST_HAND.dataset && H.find(function (e) { return e.dataset.u === LAST_HAND.dataset.u; })) || H[0]; }
function handStep(H, f, dir) { if (!H.length) return null; if (H.length === 1) return H[0]; var i = H.indexOf(f); if (i < 0) return dir === 'l' ? H[H.length - 1] : H[0]; var j = i + (dir === 'l' ? -1 : 1); if (j < 0) j = H.length - 1; if (j >= H.length) j = 0; return H[j]; }
function clogClose(f) { var c = $('#clog.on'); if (!c) return false; var pin = UI.ST && UI.ST.set && UI.ST.set.logPin;
  if (!pin) { if (UI.clogOpen) UI.clogOpen(false); else { var x = c.querySelector('.cl-x'); if (x) x.click(); } ev('input:log:close'); return true; }
  if (f && c.contains(f)) { var x2 = c.querySelector('.cl-x'); if (x2) x2.click(); ev('input:log:close'); return true; } return false; }
function battleNav(dir, via) { if (!battle()) return false; var tm = topModal(); if (tm && !tm.matches('#clog.on')) return false; if (on('settings') || on('how')) return false;
  var H = handCards(); if (!H.length) return false; var f = IN.focus; if (f && !doc.body.contains(f)) f = null; if (inHand(f)) LAST_HAND = f;
  var toHand = function (why) { var h = handHome(H); setFocus(h, 'nav'); LAST_HAND = h; AU('tap', 0.25); ev(why); return true; };
  if (via === 'dpad') {
    if (!inHand(f) || tm) { clogClose(f); return toHand('input:dpad:hand'); }
    if (dir === 'l' || dir === 'r') { var nxt = handStep(H, f, dir); if (nxt && nxt !== f) { setFocus(nxt, 'nav'); LAST_HAND = nxt; AU('tap', 0.25); ev('input:nav:' + dir + ':hand'); } else ev('input:nav:' + dir + ':edge'); return true; }
    ev('input:dpad:stay'); return true; }
  /* stick / keys */
  if (tm && tm.matches('#clog.on') && IN.mode === 'pad') tm = null; /* the log is never a stick row */
  if (tm) { if (dir === 'd' && (!f || tm.contains(f))) { clogClose(f); toHand('input:stick:d:hand'); return true; } return false; }
  var T = tierRows(cands()), ti = tierOf(T, f); if (ti < 0) return toHand('input:stick:hand');
  var row = T[ti];
  if (dir === 'l' || dir === 'r') { var k2el = (battle() && ti === 0) ? handStep(row, f, dir) : row[Math.max(0, Math.min(row.length - 1, row.indexOf(f) + (dir === 'l' ? -1 : 1)))]; if (k2el && k2el !== f) { setFocus(k2el, 'nav'); if (ti === 0) LAST_HAND = k2el; AU('tap', 0.25); ev('input:nav:' + dir + ':t' + ti); } else ev('input:nav:' + dir + ':edge'); return true; }
  var st = dir === 'u' ? 1 : -1, n = ti + st; while (n >= 0 && n < T.length && !T[n].length) n += st;
  if (n < 0 || n >= T.length) { ev('input:nav:' + dir + ':edge'); return true; }
  if (n === 0) return toHand('input:stick:d:hand');
  var x0 = f ? mid(f)[0] : innerWidth / 2, R = T[n], best = R[0], bd = 1e9, pref = n === 1 ? ['btnAct', 'btnDisc'] : n === 2 ? ['btnSw', 'btnRun'] : [];
  R.forEach(function (e) { var d = Math.abs(mid(e)[0] - x0) - (pref.indexOf(e.id) >= 0 ? 30 : 0); if (d < bd) { bd = d; best = e; } });
  setFocus(best, 'nav'); AU('tap', 0.25); ev('input:stick:' + dir + ':t' + n); return true; }
function foeCycle(s) { var b = UI.ST && UI.ST.b; if (!b || !b.grp || b.grp.length < 2) return false; var ch = [].slice.call(doc.querySelectorAll('#foeRow [data-i]')).filter(function (c) { var g = b.grp[+c.dataset.i]; return g && g.hp > 0 && shown(c); }); if (ch.length < 2) return false;
  var cur = ch.findIndex(function (c) { return +c.dataset.i === (UI.ST.tgt | 0); }), n = ch[(cur + s + ch.length) % ch.length]; press(n); ev('input:target:' + n.dataset.i); return true; }
function move(dir, via) { if (IN.mode === 'touch') return; if (dlgStep(dir) || battleNav(dir, via || 'kb')) return;
  /* The main tab row activates on the move. Journal, Player and Codex rows keep ordinary focus and do not switch Map / Journal / Player. */
  if ((dir === 'l' || dir === 'r') && IN.focus && IN.focus.closest && IN.focus.closest('.ptabs > button, .ptabs button')) { if (tabs(dir === 'l' ? -1 : 1)) return; }
  var C = cands(); if (!valid(IN.focus, C)) { ensureFocus(); if (IN.focus) { ev('input:nav:' + dir + ':init'); return; } }
  var f = IN.focus; if (!f) { if (dir === 'u' || dir === 'd') scrollBy(dir === 'u' ? -1 : 1); return; }
  var a = mid(f), v = DIRV[dir], best = null, bs = 1e9, ar = a[2];
  C.forEach(function (e) { if (e === f) return; var b = mid(e), br = b[2], dx = b[0] - a[0], dy = b[1] - a[1], along = dx * v[0] + dy * v[1];
    // edges: anything past our own edge in that direction counts (rows of cards overlap a little)
    var gap = v[0] > 0 ? br.left - ar.right : v[0] < 0 ? ar.left - br.right : v[1] > 0 ? br.top - ar.bottom : ar.top - br.bottom;
    if (along <= 2 || gap < -Math.min(ar.width, ar.height) * 0.6) return;
    var side = Math.abs(dx * v[1]) + Math.abs(dy * v[0]), overlap = v[0] ? Math.min(ar.bottom, br.bottom) - Math.max(ar.top, br.top) : Math.min(ar.right, br.right) - Math.max(ar.left, br.left);
    var s = Math.max(0, gap) + along * 0.25 + side * (overlap > 0 ? 0.5 : 2.2); if (s < bs) { bs = s; best = e; } });
  if (best) { setFocus(best, 'nav'); ev('input:nav:' + dir); AU('tap', 0.25); return; }
  if ((dir === 'u' || dir === 'd') && scrollBy(dir === 'u' ? -1 : 1)) return; ev('input:nav:' + dir + ':edge'); }
function scrollBy(s, k) { var log = $('#clog.on .cl-list'); if (log && IN.mode === 'pad') { var yL = log.scrollTop; log.scrollTop += s * Math.max(28, log.clientHeight * (k || 0.35)); if (log.scrollTop !== yL) { ev('input:scroll:log'); return true; } }
  var sp = IN.focus ? scroller(IN.focus) : null; if (!sp) { var m = topModal() || $('.screen.on'); if (m) { var all = [m].concat([].slice.call(m.querySelectorAll('*'))); sp = all.find(function (o) { return o.scrollHeight > o.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(o).overflowY) && shown(o); }) || null; } }
  if (!sp) return false; var y0 = sp.scrollTop; sp.scrollTop += s * sp.clientHeight * (k || 0.45); if (sp.scrollTop !== y0) { ev('input:scroll:' + (s > 0 ? 'down' : 'up')); return true; } return false; }
function linear(s) { var C = cands(); if (!C.length) return; C.sort(function (a, b) { var p = a.compareDocumentPosition(b); return p & 4 ? -1 : p & 2 ? 1 : 0; }); var i = C.indexOf(IN.focus); setFocus(C[(i + s + C.length) % C.length] || C[0], 'nav'); ev('input:tab:' + s); }
function AU(n, g) { if (root.AUDIO && root.AUDIO.play) try { root.AUDIO.play(n, { gain: g || 0.4 }); } catch (x) {} }
/* ---------- activation ---------- */
function ptr(t, e) { var r = e && e.getBoundingClientRect ? e.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 }, o = { bubbles: true, cancelable: true, composed: true, pointerId: 91, pointerType: 'mouse', isPrimary: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0, buttons: t === 'pointerdown' ? 1 : 0 };
  try { return new PointerEvent(t, o); } catch (x) { var q = doc.createEvent('Event'); q.initEvent(t, true, true); return q; } }
function press(e) { if (!e) return; ev('input:press:' + (e.id || (e.dataset && (e.dataset.t || e.dataset.a || e.dataset.k || e.dataset.id)) || e.className.split(' ')[0] || e.tagName).toString().slice(0, 30));
  if (typeof e.onclick !== 'function' && typeof e.onpointerdown === 'function' && !e.matches('button')) { e.dispatchEvent(ptr('pointerdown', e)); e.dispatchEvent(ptr('pointerup', e)); return; }
  if (e.matches('.wtag')) e.dispatchEvent(ptr('pointerdown', e)); e.click(); }
/* a full-screen "tap anywhere" layer that is up right now: what a tap on it is */
function tapLayer() {
  if (on('cut')) return function () { var c = $('#cut'); if (c.onpointerdown) c.onpointerdown(ptr('pointerdown', c)); else c.dispatchEvent(ptr('pointerdown', c)); };
  if ($('#vPose.on') && !$('#vPose.out')) return function () { $('#vPose').click(); };
  var R = $('#result'); if (R && R.classList.contains('on') && R.classList.contains('cine') && !R.classList.contains('vend') && typeof R.onclick === 'function') return function () { R.click(); };
  if ($('#game.on.vfinal') || on('wchT')) return function () { doc.body.dispatchEvent(ptr('pointerdown', doc.body)); doc.body.dispatchEvent(ptr('pointerup', doc.body)); };
  return null; }
function WA() { return root.WORLD_API; }
/* the map is up but you can't walk and nothing is open: a cutscene between lines (v4.16) */
function scene() { var A = WA(); return !!(A && A.W && A.W.on && on('world') && A.stickFree && !A.stickFree()); }
function field() { var A = WA(); return !!(A && A.W && A.W.on && on('world') && A.stickFree && A.stickFree() && !topModal()); }
function battle() { var S = UI.ST; return on('game') && S && S.b && !S.b.over && !$('#game.vfinal'); }
function choiceGuard() { /* v5.3.1: a 2+ button choice that just opened ignores keyboard / pad confirms for 320 ms (Space mashing never picks option 1) */
  var d = $('#wdlg.on'); if (!d || (d.querySelectorAll('.bt button, .d2-opt').length < 2)) return false; var W0 = root.WORLD_API && root.WORLD_API.W, u = (W0 && W0.choiceGuardUntil) || 0; return performance.now() < u; }
function confirm() {
  if (choiceGuard()) { ev('input:ok:guard'); return; }
  var t = tapLayer(); if (t) { ev('input:ok:tap'); t(); return; }
  if (field()) { var A = WA(); ev('input:ok:field'); if (A.interact) A.interact(); return; }
  if (battle()) { var S = UI.ST; if (S.anim || S.busy) { if (S.anim) { $('#game').dispatchEvent(ptr('pointerdown', $('#game'))); ev('input:ok:ff'); } return; }
    var f = IN.focus;
    if (IN.mode === 'pad' && UI.padPick) { if (inHand(f)) { LAST_HAND = f; UI.padPick(+f.dataset.u); ev('input:ok:select'); setTimeout(function () { var nf = $('#hand .card[data-u="' + f.dataset.u + '"]'); if (nf) setFocus(nf, 'keep'); }, 40); } else ev('input:ok:noselect'); return; } /* v6.1: A selects or stacks. It never plays. */
    if (S.phase === 'mull' && inHand(f) && UI.mullPick) { LAST_HAND = f; UI.mullPick(+f.dataset.u); ev('input:ok:mull'); return; }
    var pv = $('#preview.live'); if (f && pv && (f.classList.contains('sel') || f.classList.contains('cmb') || f === pv || pv.contains(f))) { ev('input:ok:play'); press(pv); return; } }
  var C = cands(); if (!valid(IN.focus, C)) ensureFocus();
  if (IN.focus) { press(IN.focus); setTimeout(ensureFocus, 60); return; }
  ev('input:ok:none'); }
var BACK_SEL = ['#wpause.on .pback', '.x', '.back', 'button.close', '[aria-label="close"]', '[aria-label="Close"]'], BACK_TXT = /^\s*(\u2715|\u00d7|back|close|not now|cancel|leave|resume|no\b|done|maybe later)/i;
function mullBack() { var S = UI.ST, f = IN.focus, H = handCards(); if (!H.length) return false;
  if ($('#clog.on')) { clogClose(f) || (UI.clogOpen && UI.clogOpen(false)); ev('input:back:mull:log'); setTimeout(function () { setFocus(handHome(handCards()), 'nav'); }, 40); return true; }
  if (!inHand(f)) { setFocus(handHome(H), 'nav'); AU('tap', 0.25); ev('input:back:mull:hand'); return true; }
  var u = +f.dataset.u; if (S.mark.indexOf(u) >= 0 && UI.mullUnmark) { UI.mullUnmark(u); ev('input:back:mull:unmark'); setTimeout(function () { var nf = $('#hand .card[data-u="' + u + '"]'); if (nf) { setFocus(nf, 'keep'); LAST_HAND = nf; } }, 40); return true; }
  if (UI.mullUndo) { var r = UI.mullUndo(); if (r != null) { ev('input:back:mull:undo'); if (r >= 0) setTimeout(function () { var nf = $('#hand .card[data-u="' + r + '"]'); if (nf) { setFocus(nf, 'keep'); LAST_HAND = nf; } }, 40); return true; } }
  ev('input:back:mull:none'); return true; }
function cancel() {
  if (UI.discClear) UI.discClear();
  if (battle() && $('#clog.on')) { if (UI.clogOpen) UI.clogOpen(false); ev('input:log:close'); setTimeout(function () { var h = handHome(handCards()); if (h) setFocus(h, 'nav'); }, 40); return; } /* v6.1: B closes the log before it deselects */
  if (battle() && UI.ST.swapOpen && UI.ST.mark && UI.ST.mark.length && UI.mullUnmark) { var su = UI.ST.mark[UI.ST.mark.length - 1]; UI.mullUnmark(su); if (UI.ST.sel === su) { UI.ST.sel = null; UI.ST.combo = []; if (UI.render) UI.render(false); } ev('input:back:swap'); return; }
  if (battle() && UI.ST.phase === 'mull' && !UI.ST.busy && (!topModal() || topModal().matches('#clog.on')) && mullBack()) return; /* v6.0: B steps back through the opening swap */
  if (battle()) { var S = UI.ST; if (S.combo && S.combo.length && !S.busy) { var lc = $('#hand .card[data-u="' + S.combo[S.combo.length - 1] + '"]'); if (lc) { var keepF = IN.focus; ev('input:back:combo'); press(lc); setTimeout(function () { if (keepF && doc.body.contains(keepF)) setFocus(keepF, 'keep'); else ensureFocus(); }, 60); return; } }
    if (S.sel != null && !S.busy) { var sc = $('#hand .card.sel:not(.cmb)') || $('#btnAct.sel'); if (sc) { ev('input:back:deselect'); press(sc); setTimeout(ensureFocus, 60); return; } } }
  if (field()) { var hp = $('#whelp.on'); if (hp) { hp.dispatchEvent(ptr('pointerdown', hp)); ev('input:back:tip'); } return; }
  var C = cands(), b = null;
  for (var i = 0; i < BACK_SEL.length && !b; i++) b = C.find(function (e) { return e.matches(BACK_SEL[i]); });
  if (!b) b = C.find(function (e) { return BACK_TXT.test(e.textContent || '') || BACK_TXT.test(e.getAttribute('aria-label') || ''); });
  if (b) { ev('input:back'); press(b); setTimeout(ensureFocus, 60); return; }
  ev('input:back:none'); }
function menu() {
  if (field()) { var m = $('#wMenu'); if (m) { ev('input:menu'); press(m); if (IN.latchDirs) IN.latchDirs(); setTimeout(ensureFocus, 80); } return; }
  if (on('wpause') || on('settings') || on('how') || on('credits') || on('wcards')) { cancel(); return; }
  if (battle()) { /* Start opens the pause menu. Keeping the hand needs no button. */
    ev('input:menu'); press($('#gMenu')); if (IN.latchDirs) IN.latchDirs(); setTimeout(ensureFocus, 80); return; }
  cancel(); }
function tabs(s) { if (battle() && !topModal() && foeCycle(s)) return true; var m = topModal() || $('.screen.on'); if (!m) return false; var bar = m.querySelector('.ptabs, .tabs, [role="tablist"]'); if (!bar || !shown(bar)) return false;
  var bs = [].slice.call(bar.querySelectorAll('button')).filter(function (b) { return !b.disabled && shown(b); }); if (!bs.length) return false; var i = bs.findIndex(function (b) { return b.classList.contains('on') || b.getAttribute('aria-selected') === 'true'; });
  var n = bs[(i + s + bs.length) % bs.length]; ev('input:tabs:' + (n.dataset.t || n.textContent.trim().slice(0, 12))); press(n); setTimeout(function () { LAST.key = ''; var nb = (topModal() || doc).querySelector('.ptabs button.on, .tabs button.on'); if (nb && IN.mode !== 'touch') setFocus(nb, 'tab'); else ensureFocus(); }, 60); return true; }
function special() { if (field()) { var d = $('#wdrink'); if (d && shown(d) && d.getBoundingClientRect().width) { ev('input:soda'); press(d); } else ev('input:soda:none'); return true; }
  if (battle() && UI.ST.phase === 'mull') { menu(); return true; }
  if (battle() && (UI.ST.sel === 'sig' || UI.ST.sel === 'sig2') && $('#preview.live')) { ev('input:sig:play'); press($('#preview.live')); return true; } /* v5.3.1: Y, Y = the signature move */
  if (battle()) { var a = $('#btnAct'); if (a && !a.hidden && shown(a) && /\bsig\b/.test(a.className)) { ev('input:sig'); press(a); setTimeout(function () { var pv = $('#preview.live'); if (pv) setFocus(a, 'sig'); }, 60); } return true; } return false; }
function alt() { if (field()) { var b = $('#wbag button[data-i]'); if (b) { ev('input:heal'); press(b); } else ev('input:heal:none'); return true; }
  if (battle() && UI.ST.swapOpen) { if (UI.playCommit) UI.playCommit(); return true; } /* opening offer: X plays the selected card and does not discard */
  if (battle() && UI.ST.sel == null && inHand(IN.focus) && !UI.ST.busy) { var hf = IN.focus; ev('input:disc:1press'); press(hf); var tries = 0; (function tryDisc() { var d1 = $('#btnDisc'); if (d1 && !d1.hidden && shown(d1) && !d1.disabled && UI.ST.sel != null) { ev('input:disc'); press(d1); } else if (++tries < 12) setTimeout(tryDisc, 60); else ev('input:disc:off'); })(); return true; } /* v5.3.1: X on a highlighted card discards it in one press */
  if (battle()) { var d = $('#btnDisc'); if (d && !d.hidden && shown(d)) { if (d.disabled) { ev('input:disc:off'); AU('tap', 0.3); } else { ev('input:disc'); press(d); } } return true; } return false; }
IN.act = function (a, via) { ({ ok: confirm, back: cancel, menu: menu, u: function () { move('u', via); }, d: function () { move('d', via); }, l: function () { move('l', via); }, r: function () { move('r', via); }, lb: function () { tabs(-1); }, rb: function () { tabs(1); }, y: special, x: alt, next: function () { linear(1); }, prev: function () { linear(-1); } })[a](); hints(); };
/* ---------- v5.3.1 programmable keyboard + mouse bindings (saved per save slot in SAVE.binds; ST.set.binds = last used) ----------
 * tokens: KeyboardEvent.code ('KeyW', 'ArrowUp', 'Space', 'Enter', 'Escape', 'Digit1' ...; both Shifts = 'Shift'),
 * mouse 'Mouse2' (right), 'Mouse3' (middle), 'Mouse4' (side back), 'Mouse5' (side forward), 'WheelUp' / 'WheelDown'. Left click (Mouse1) is never bindable. */
var BIND_ACTS = [['up', 'Move / navigate up'], ['down', 'Move / navigate down'], ['left', 'Move / navigate left'], ['right', 'Move / navigate right'], ['run', 'Run / sprint (hold)'], ['ambush', 'Ambush strike (map)'], /* v6.0: no walk / sneak action (there is no stealth-by-speed) */
  ['ok', 'Interact / confirm'], ['back', 'Back / cancel'], ['menu', 'Menu / pause'], ['special', 'Soda (map) / special move (fight)'], ['alt', 'Quick heal (map) / discard (fight)'],
  ['swap', 'Swap fighter (Ryo \u21c4 Aoi)'], ['tabPrev', 'Previous menu tab'], ['tabNext', 'Next menu tab']];
var BIND_DEF = { up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], run: ['Shift'], ambush: ['KeyV', 'Mouse5'], ok: ['KeyE', 'Enter', 'Space'], back: ['Escape', 'Backspace', 'Mouse4'],
  menu: ['KeyM'], special: ['KeyF'], alt: ['KeyG'], swap: ['KeyR'], tabPrev: ['KeyQ'], tabNext: ['Tab'] };
/* v6.0 context-safe pairing (t1249u-t1251u): a map-only action may share one button with a menu / fight action that never fires on the
   map at the same moment; every other pair conflicts and auto-swaps */
var PAIR = { ambush: { ok: 1, back: 1, tabPrev: 1, tabNext: 1 }, run: { back: 1, tabPrev: 1, tabNext: 1 } };
function canPair(a, b) { return a !== b && !!((PAIR[a] && PAIR[a][b]) || (PAIR[b] && PAIR[b][a])); }
IN.canPair = canPair;
function holders(B, acts, t) { var r = []; acts.forEach(function (q) { if ((B[q[0]] || []).indexOf(t) >= 0) r.push(q[0]); }); return r; }
function fitsWith(B, acts, a, t, skip) { return holders(B, acts, t).every(function (z) { return z === a || z === skip || canPair(a, z); }); }
function cloneB(b) { var o = {}, used = {}; BIND_ACTS.forEach(function (r) { var a = r[0], v = b && Array.isArray(b[a]) ? b[a] : BIND_DEF[a]; o[a] = v.filter(function (t) { return typeof t === 'string' && t && t !== 'Mouse1'; }).slice(0, 3); });
  /* v6.0: strictly one action per key (older saves could share one): an earlier row keeps it, a later row falls back to its own free defaults */
  var ok = function (a, t) { return (used[t] || []).every(function (z) { return canPair(a, z); }); };
  BIND_ACTS.forEach(function (r) { var a = r[0], L = o[a].filter(function (t) { return ok(a, t); }); if (!L.length && o[a].length) L = BIND_DEF[a].filter(function (t) { return ok(a, t); }).slice(0, 1); L.forEach(function (t) { (used[t] = used[t] || []).push(a); }); o[a] = L; }); return o; }
var BINDS = cloneB(null); IN.bindsCustom = false; IN.BIND_ACTS = BIND_ACTS;
IN.setBinds = function (b) { BINDS = cloneB(b); IN.bindsCustom = JSON.stringify(BINDS) !== JSON.stringify(cloneB(null)); ev('input:binds:' + (IN.bindsCustom ? 'custom' : 'default')); try { hints(true); } catch (x) {} };
IN.getBinds = function () { return cloneB(BINDS); };
function tokKey(e) { var c = e.code || '', k = e.key || ''; if (/^Shift/.test(c) || k === 'Shift') return 'Shift'; if (/^Control/.test(c)) return 'Control'; if (/^Alt/.test(c)) return 'Alt'; if (/^Meta|^OS/.test(c)) return 'Meta'; if (c) return c;
  if (k === ' ') return 'Space'; if (k.length === 1) return /[a-z]/i.test(k) ? 'Key' + k.toUpperCase() : /[0-9]/.test(k) ? 'Digit' + k : k; return k; }
var MTOK = { 1: 'Mouse3', 2: 'Mouse2', 3: 'Mouse4', 4: 'Mouse5' };
function actsOf(t) { var r = []; BIND_ACTS.forEach(function (q) { if (BINDS[q[0]].indexOf(t) >= 0) r.push(q[0]); }); return r; }
IN.match = function (a, e) { var t = typeof e === 'string' ? e : tokKey(e); return (BINDS[a] || []).indexOf(t) >= 0; };
var HELD = {}; IN.heldBind = function (a) { var l = BINDS[a] || []; for (var i = 0; i < l.length; i++) if (HELD[l[i]]) return true; return false; };
var DIRK = { up: 'u', down: 'd', left: 'l', right: 'r', run: 'j' };
IN.dirOf = function (e) { var A = actsOf(typeof e === 'string' ? e : tokKey(e)); for (var i = 0; i < A.length; i++) if (DIRK[A[i]]) return DIRK[A[i]]; return null; };
var TLAB = { Mouse2: 'RMB', Mouse3: 'MMB', Mouse4: 'M4', Mouse5: 'M5', WheelUp: 'Wheel\u2191', WheelDown: 'Wheel\u2193', ArrowUp: '\u2191', ArrowDown: '\u2193', ArrowLeft: '\u2190', ArrowRight: '\u2192', Escape: 'Esc', Backspace: 'Bksp', Delete: 'Del', Space: 'Space', Enter: 'Enter', NumpadEnter: 'Enter', Shift: 'Shift', Tab: 'Tab', Control: 'Ctrl', Minus: '-', Equal: '=', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: '\'', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Backquote: '`', CapsLock: 'Caps' };
function blab(t) { if (!t) return ''; if (TLAB[t]) return TLAB[t]; var m = /^Key([A-Z])$/.exec(t) || /^Digit(\d)$/.exec(t); if (m) return m[1]; m = /^Numpad(\w+)$/.exec(t); if (m) return 'Num' + m[1]; return t; }
IN.label = blab; IN.bindLabel = function (a) { return blab((BINDS[a] || [])[0]); };
function kbGlyphs() { if (!IN.bindsCustom) return GL.kb; var L = IN.bindLabel, mv = ['up', 'left', 'down', 'right'].map(L), one = mv.every(function (x) { return x.length === 1; });
  return { ok: L('ok'), back: L('back'), x: L('alt'), y: L('special'), lb: L('tabPrev'), rb: L('tabNext'), menu: L('menu') || L('back'), move: one ? mv.join('') : mv.join('/'), use: L('ok'), run: L('run') }; }
/* rebinding: IN.capture(action, slot, done) listens for the next key / mouse button / wheel step (Esc cancels, Del clears) */
var CAP = null; IN.capturing = function () { return CAP ? CAP.a : null; };
IN.capture = function (a, i, cb) { CAP = { a: a, i: i | 0, cb: cb, t: performance.now() }; ev('input:bind:listen:' + a + ':' + (i | 0)); };
/* v6.0: strict 1-to-1 rebinding - the row takes the new key alone; any other row holding it gives it up, and a row left with
   nothing gets the key this row just let go of (auto-swap), so no key ever does two things */
function swapIn(B, a, tok, prev) { var done = false; BIND_ACTS.forEach(function (q) { var k = q[0]; if (k === a || !B[k]) return; var L0 = B[k], j = L0.indexOf(tok); if (j < 0 || canPair(a, k)) return; /* a safe pair keeps the key on both */ L0.splice(j, 1);
    if (!L0.length) { if (prev && prev !== tok && !done && fitsWith(B, BIND_ACTS, k, prev, a)) { L0.push(prev); done = k; } else { var fb = (BIND_DEF[k] || []).find(function (t) { return t !== tok && fitsWith(B, BIND_ACTS, k, t); }); if (fb) L0.push(fb); } } B[k] = L0; }); return done; }
function capDone(tok) { var c = CAP; CAP = null; if (!c) return; if (tok === '__clear') { BINDS[c.a] = []; ev('input:bind:clear:' + c.a); }
  else if (tok) { var prevTok = (BINDS[c.a] && BINDS[c.a][0]) || null; BINDS[c.a] = [tok]; var sw = swapIn(BINDS, c.a, tok, prevTok); ev('input:bind:set:' + c.a + ':' + tok + (sw ? ':swap:' + sw + ':' + prevTok : '')); }
  else ev('input:bind:cancel:' + c.a);
  IN.bindsCustom = JSON.stringify(BINDS) !== JSON.stringify(cloneB(null)); try { hints(true); } catch (x) {} if (c.cb) c.cb(IN.getBinds(), tok); }
IN.bindHtml = function () { var h = '<div class="bindp" id="bindPanel"><p class="bnote">Saved with this save file \u2014 loading another save slot loads that slot\u2019s button layout. One key per action: picking a key that another action uses swaps the two.</p>' + (CAP ? '<p class="blisten" role="status">Press any key or mouse button\u2026 <small>(Esc to cancel, Del to clear)</small></p>' : '') + '<table><tbody>';
  BIND_ACTS.forEach(function (q) { var a = q[0], L = BINDS[a] || [], cur = L[0] || '', sh = cur && holders(BINDS, BIND_ACTS, cur).length > 1; h += '<tr><th>' + q[1] + (a === 'ambush' ? '<small class="bpair">Pairs with Interact, Back or the tab keys \u00b7 swaps with the rest</small>' : a === 'run' ? '<small class="bpair">Pairs with Back or the tab keys</small>' : '') + '</th><td>';
    h += (sh ? '<em class="bsh">shared</em>' : '') + '<button class="bk' + (cur ? '' : ' unb') + (CAP && CAP.a === a ? ' on' : '') + '" data-a="bind" data-act="' + a + '" data-i="0" aria-label="Rebind ' + q[1] + ' (' + (cur ? blab(cur) : 'Unbound') + ')">' + (cur ? blab(cur) : 'Unbound') + '</button>';
    h += '</td></tr>'; });
  return h + '</tbody></table><button class="breset" data-a="bindreset">Reset to Defaults</button></div>'; };
IN.resetBinds = function () { CAP = null; BINDS = cloneB(null); IN.bindsCustom = false; ev('input:bind:reset'); try { hints(true); } catch (x) {} return IN.getBinds(); };
/* one dispatcher for keys and bound mouse buttons */
function press2(sel) { var b = $(sel); if (b && !b.hidden && shown(b) && !b.disabled) { press(b); return true; } return false; }
function doActs(A, tok, e, stop, fld, viaMouse) { var has = function (a) { return A.indexOf(a) >= 0; };
  if (fld) {
    if (has('ambush')) { if (has('ok')) { var WAo = root.WORLD_API; if (WAo && WAo.ambReach && WAo.ambReach() && ambTry()) { stop(); return true; } var tn0 = WAo && WAo.tagNear && WAo.tagNear(); if (!tn0 && ambTry()) { stop(); return true; } /* else E / Enter / Space falls through to Interact below */ }
      else if (ambTry()) { stop(); return true; } } /* v6.0: a shared Ambush key only consumes the press when it strikes */
    if (has('menu')) { stop(); menu(); return true; }
    if (has('back')) { stop(); var hp = $('#whelp.on'); if (hp && tok !== 'Escape') { hp.dispatchEvent(ptr('pointerdown', hp)); ev('input:back:tip'); } else menu(); return true; }
    if (has('special')) { stop(); special(); return true; }
    if (has('alt')) { stop(); alt(); return true; }
    if (has('swap')) { stop(); if (press2('#wSwap')) ev('input:swap'); return true; }
    if (has('tabPrev') || has('tabNext')) { stop(); return true; }
    if (has('ok')) { if (tok === 'Space' || viaMouse) { stop(); var wo = $('#world'); if (wo) wo.classList.add('kb'); confirm(); return true; } return false; } /* E / Enter: world.js walks to / uses the nearest glowing tag */
    return false; } /* movement / run: world.js reads INPUT.dirOf + heldBind */
  var dirs = { up: 'u', down: 'd', left: 'l', right: 'r' };
  for (var a in dirs) if (has(a)) { stop(); move(dirs[a], 'kb'); return true; }
  if (has('ok')) { stop(); if (tok === 'KeyE' && !viaMouse) { if (!tabs(1)) confirm(); } else confirm(); return true; }
  if (has('back')) { stop(); if (tok !== 'Backspace' && battle() && UI.ST.sel == null && !(UI.ST.combo && UI.ST.combo.length)) { if (UI.ST.phase === 'mull') { ev('input:menu'); press($('#gMenu')); setTimeout(ensureFocus, 80); } else menu(); } else cancel(); return true; }
  if (has('menu')) { stop(); menu(); return true; }
  if (has('tabPrev')) { stop(); tabs(-1); return true; }
  if (has('tabNext')) { stop(); if (tok === 'Tab') linear(e && e.shiftKey ? -1 : 1); else tabs(1); return true; }
  if (has('special')) { if (battle()) { stop(); special(); return true; } return false; }
  if (has('alt')) { if (battle()) { stop(); alt(); return true; } return false; }
  if (has('swap')) { if (battle()) { stop(); if (press2('#btnSw')) ev('input:swap'); return true; } return false; }
  return false; }
IN.doAct = function (a, tok) { return doActs([a], tok || '', null, function () {}, field(), true); };
/* ---------- keyboard ---------- */
root.addEventListener('keydown', function (e) {
  var tok = tokKey(e);
  if (PCAP && (tok === 'Escape' || tok === 'Delete')) { e.preventDefault(); e.stopImmediatePropagation(); pcapDone(tok === 'Escape' ? null : '__clear'); return; }
  if (CAP) { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; capDone(tok === 'Escape' ? null : tok === 'Delete' ? '__clear' : tok); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key, tg = e.target; if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) return;
  HELD[tok] = true;
  setMode('kb'); var fld = field(), stop = function () { e.preventDefault(); e.stopImmediatePropagation(); };
  if (IN.keyHook && IN.keyHook(e)) { stop(); return; } // v4.18: the opening beats take Enter / Space / \u2192 / \u2193 / Esc first
  var A = actsOf(tok);
  var nav = A.some(function (a) { return a === 'up' || a === 'down' || a === 'left' || a === 'right'; });
  if (fld) { if (nav) FLDK[tok] = 1; doActs(A, tok, e, stop, true); return; }
  if (nav && FLDK[tok]) { stop(); return; } /* v6.0.1 / v6.1: an arrow still held from walking does nothing until keyup. A fresh press after release is the one that steps Next onto Auto. */
  if (e.repeat && !nav && tok !== 'Tab' && k !== 'PageDown' && k !== 'PageUp') { stop(); return; }
  if (A.length && doActs(A, tok, e, stop, false)) { hints(); return; }
  if (k === 'PageDown' || k === 'PageUp') { stop(); scrollBy(k === 'PageDown' ? 1 : -1, 0.8); }
  else if (/^[1-9]$/.test(k) && battle()) { var c = doc.querySelectorAll('#hand .card')[+k - 1]; if (c) { stop(); setFocus(c, 'num'); press(c); } }
  hints(); }, true);
var FLDK = {};
root.addEventListener('keyup', function (e) { HELD[tokKey(e)] = false; delete FLDK[tokKey(e)]; if (e.key === 'Shift') HELD.Shift = false; }, true);
root.addEventListener('blur', function () { HELD = {}; FLDK = {}; });
/* ---------- v5.3.1 mouse buttons 2-5 + wheel (bound ones act; side buttons never navigate the browser back / forward) ---------- */
function mBound(t) { return !!t && actsOf(t).length > 0; }
doc.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || !e.button) return; var t = MTOK[e.button]; if (CAP || e.button >= 3 || mBound(t)) e.stopPropagation(); }, true);
doc.addEventListener('mousedown', function (e) { if (!e.button) { if (CAP && performance.now() - CAP.t > 120) capDone(null); return; } var t = MTOK[e.button]; if (!t) return;
  if (CAP) { e.preventDefault(); e.stopPropagation(); capDone(t); return; }
  var b = mBound(t); if (e.button >= 3 || b) { e.preventDefault(); e.stopPropagation(); } if (!b) return;
  HELD[t] = true; ev('input:mouse:' + t); var fld = field(); doActs(actsOf(t), t, e, function () {}, fld, true); hints(); }, true);
doc.addEventListener('mouseup', function (e) { var t = MTOK[e.button]; if (!t) return; HELD[t] = false; if (e.button >= 3 || mBound(t)) { e.preventDefault(); e.stopPropagation(); } }, true);
doc.addEventListener('auxclick', function (e) { var t = MTOK[e.button]; if (t && (e.button >= 3 || mBound(t))) { e.preventDefault(); e.stopPropagation(); } }, true);
doc.addEventListener('contextmenu', function (e) { if (CAP || mBound('Mouse2')) { e.preventDefault(); e.stopPropagation(); } }, true);
var WHT = 0; doc.addEventListener('wheel', function (e) { var t = e.deltaY < 0 ? 'WheelUp' : e.deltaY > 0 ? 'WheelDown' : null; if (!t) return;
  if (CAP) { e.preventDefault(); capDone(t); return; } if (!mBound(t)) return; e.preventDefault(); var n = performance.now(); if (n - WHT < 140) return; WHT = n; ev('input:mouse:' + t); doActs(actsOf(t), t, e, function () {}, field(), true); hints(); }, { capture: true, passive: false });
/* ---------- mouse ---------- */
var lastTouch = 0;
doc.addEventListener('pointerdown', function (e) { if (!e.isTrusted) return; if (e.pointerType === 'touch' || e.pointerType === 'pen') { lastTouch = Date.now(); setMode('touch'); } else if (e.pointerType === 'mouse') setMode('mouse'); }, true);
var MP = null; doc.addEventListener('pointermove', function (e) { if (!e.isTrusted || e.pointerType !== 'mouse' || Date.now() - lastTouch < 900) return; var p0 = MP; MP = [e.clientX, e.clientY]; if (IN.mode !== 'mouse' && p0 && Math.abs(e.clientX - p0[0]) + Math.abs(e.clientY - p0[1]) > 3) setMode('mouse'); }, true);
var HOV = null; function hover(e) { if (IN.mode !== 'mouse' || !e.isTrusted) return; var t = e.target; if (t === HOV && IN.focus) return; HOV = t; for (var i = 0; t && t !== doc.body && i < 8; i++, t = t.parentElement) { if (t.nodeType === 1 && actionable(t)) { if (t !== IN.focus) { var C = cands(); if (C.indexOf(t) >= 0) setFocus(t, 'hover'); } return; } } }
doc.addEventListener('mouseover', hover, true); doc.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') hover(e); }, true);
/* ---------- v6.1.1 Zelda face buttons. Only Attack, Quick Heal and Soda are configurable.
 * Pad0 A, Pad1 B, Pad2 X, Pad3 Y, Pad4 LB, Pad5 RB, Pad6 LT, Pad7 RT, Pad8 View, Pad9 Menu.
 * Default: A selects / confirms, X is Attack (map ambush, fight plays), Y is Quick Heal on the map and Special in a fight,
 * LT is Soda on the map and the combat log in a fight. B, bumpers, RT, View, Menu, sticks and d-pad stay fixed.
 * Optional: Attack on Y moves Special to X. Attack on A moves battle Select to Y and Special to X; menus still confirm with A.
 * padRev 611 is written once. Older saves, including a v6.1.0 Attack-on-Y or a migrated Attack-on-A, reset to this default
 * a single time. A later remap is stored with padRev 611 and is not reset on the next load. */
var PAD_ACTS = [['attack', 'Attack (map ambush / fight plays the card)'], ['heal', 'Quick heal (map)'], ['soda', 'Soda (map)']];
var PAD_DEF = { attack: ['Pad2'], heal: ['Pad3'], soda: ['Pad6'] };
var PAD_REV = 611;
var PAD_ALLOW = { attack: { Pad2: 1, Pad3: 1, Pad0: 1 }, heal: { Pad0: 1, Pad2: 1, Pad3: 1, Pad6: 1 }, soda: { Pad0: 1, Pad2: 1, Pad3: 1, Pad6: 1 } };
IN.PAD_ACTS = PAD_ACTS; var PAD_FB = ['Pad2', 'Pad6', 'Pad0', 'Pad3'];
var LEG = { attack: 'attack', heal: 'heal', soda: 'soda', ok: 'ok', back: 'back', menu: 'menu', swap: 'swap', up: 'u', down: 'd', left: 'l', right: 'r' };
function padTokOk(a, t) { return !!(t && PAD_ALLOW[a] && PAD_ALLOW[a][t]); }
function cloneP(b) { var o = { attack: PAD_DEF.attack.slice(), heal: PAD_DEF.heal.slice(), soda: PAD_DEF.soda.slice() };
  var legacy = b && !b.attack && !b.heal && !b.soda && (b.ambush || b.alt || b.special || b.ok);
  var src = legacy ? { attack: (b.ambush && (b.ambush[0] === 'Pad0' || b.ambush[0] === 'Pad3')) ? b.ambush : ['Pad3'], heal: b.alt, soda: b.special } : (b || {});
  PAD_ACTS.forEach(function (r) { var a = r[0], t = src[a] && src[a][0]; if (padTokOk(a, t)) o[a] = [t]; });
  var used = {};
  PAD_ACTS.forEach(function (r) { var a = r[0], t = o[a][0]; if (t && !used[t]) { used[t] = a; return; }
    var fb = [PAD_DEF[a][0]].concat(PAD_FB).find(function (x) { return padTokOk(a, x) && !used[x]; }); o[a] = fb ? [fb] : []; if (fb) used[fb] = a; });
  return o; }
var PADB = cloneP(null); IN.padCustom = false;
IN.padRev = 0; IN.padMigrated = false;
IN.setPadBinds = function (b, rev) { var keep = !!(b && (rev | 0) >= PAD_REV && b.attack); PADB = cloneP(keep ? b : null); IN.padRev = PAD_REV; IN.padMigrated = !keep; IN.padCustom = JSON.stringify(PADB) !== JSON.stringify(cloneP(null)); ev('input:padbinds:' + (keep ? (IN.padCustom ? 'custom' : 'default') : 'migrate:611')); try { hints(true); } catch (x) {} return IN.padMigrated; };
IN.getPadBinds = function () { return cloneP(PADB); };
IN.resetPadBinds = function () { PCAP = null; PADB = cloneP(null); IN.padCustom = false; ev('input:padbind:reset'); try { hints(true); } catch (x) {} return IN.getPadBinds(); };
var PLAB = { xb: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', '\u29c9', '\u2630', 'L3', 'R3', 'D\u2191', 'D\u2193', 'D\u2190', 'D\u2192'], ps: ['\u2715', '\u25cb', '\u25a1', '\u25b3', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3', 'D\u2191', 'D\u2193', 'D\u2190', 'D\u2192'], sw: ['B', 'A', 'Y', 'X', 'L', 'R', 'ZL', 'ZR', '\u2212', '+', 'L3', 'R3', 'D\u2191', 'D\u2193', 'D\u2190', 'D\u2192'] };
function plab(t) { var m = /^Pad(\d+)$/.exec(t || ''); if (!m) return ''; return (IN.ps ? PLAB.ps : IN.sw ? PLAB.sw : PLAB.xb)[+m[1]] || t; }
IN.padLabel = function (a) { return plab((PADB[a] || [])[0]); };
function padGlyphs(g) { if (!IN.padCustom) return g; var o = {}; for (var k in g) o[k] = g[k]; var R = { ok: 'ok', back: 'back', x: 'alt', y: 'special', lb: 'tabPrev', rb: 'tabNext', menu: 'menu' }; for (var q in R) { var l = IN.padLabel(R[q]); if (l) o[q] = l; } return o; }
var PCAP = null, PMUTE = false; IN.capturePad = function (a, i, cb) { PCAP = { a: a, i: i | 0, cb: cb, t: performance.now(), base: null }; ev('input:padbind:listen:' + a + ':' + (i | 0)); };
IN.padCapturing = function () { return PCAP ? PCAP.a : null; };
function faceOf() { var atk = (PADB.attack || PAD_DEF.attack)[0], sel, spec;
  if (atk === 'Pad0') { sel = 'Pad3'; spec = 'Pad2'; } else if (atk === 'Pad3') { sel = 'Pad0'; spec = 'Pad2'; } else { sel = 'Pad0'; spec = 'Pad3'; }
  return { atk: atk, sel: sel, spec: spec, heal: (PADB.heal || PAD_DEF.heal)[0], soda: (PADB.soda || PAD_DEF.soda)[0] }; }
IN.faceOf = faceOf;
IN.faceGlyph = function (role) { return plab(faceOf()[role] || ''); };
function atkTok() { return faceOf().atk; }
IN.attackIsA = function () { return atkTok() === 'Pad0'; };
function pcapDone(tok) { var c = PCAP; PCAP = null; if (!c) return; if (tok === '__clear') { PADB[c.a] = []; ev('input:padbind:clear:' + c.a); }
  else if (tok) { if (!padTokOk(c.a, tok)) { ev('input:padbind:reject:' + c.a + ':' + tok); try { hints(true); } catch (x) {} if (c.cb) c.cb(IN.getPadBinds(), null); return; }
    var prevTok = (PADB[c.a] && PADB[c.a][0]) || null, sw = null; PADB[c.a] = [tok];
    PAD_ACTS.forEach(function (q) { var k = q[0]; if (k === c.a || (PADB[k] || [])[0] !== tok) return;
      var free = function (t) { return t && t !== tok && padTokOk(k, t) && PAD_ACTS.every(function (z) { return z[0] === k || (PADB[z[0]] || [])[0] !== t; }); };
      var fb = (prevTok && prevTok !== tok && free(prevTok)) ? prevTok : [PAD_DEF[k][0]].concat(PAD_FB).find(free);
      PADB[k] = fb ? [fb] : []; if (fb && !sw) sw = k; });
    PADB = cloneP(PADB);
    ev('input:padbind:set:' + c.a + ':' + tok + (sw ? ':swap:' + sw + ':' + prevTok : '')); IN.rumble('bind'); try { if (root.AUDIO) root.AUDIO.play('tap'); } catch (x) {} }
  else ev('input:padbind:cancel:' + c.a);
  IN.padCustom = JSON.stringify(PADB) !== JSON.stringify(cloneP(null)); try { hints(true); } catch (x) {} if (c.cb) c.cb(IN.getPadBinds(), tok); }
IN.padBindHtml = function () { var h = '<div class="bindp padp" id="padBindPanel"><p class="bnote">Three buttons only. Attack is X by default (Y or A are the other choices). Quick Heal is Y on the map and that same button is Special during a fight. Soda is LT on the map and that same button opens the log during a fight. If Attack moves to Y, Special moves to X. If Attack moves to A, battle Select moves to Y and Special stays on X; menus still confirm with A. They never share a button. B, the bumpers, RT, View, Menu, the sticks and the d-pad stay fixed.</p>' + (PCAP ? '<p class="blisten" role="status">Press A, X, Y or LT\u2026 <small>(Esc to cancel)</small></p>' : '') + '<table><tbody>';
  PAD_ACTS.forEach(function (q) { var a = q[0], cur = (PADB[a] || [])[0] || ''; h += '<tr><th>' + q[1] + (a === 'attack' ? '<small class="bpair">X by default. Y or A are the other choices. Special and Select move so they never share Attack\u2019s button.</small>' : '<small class="bpair">A, X, Y or LT. A clash swaps the other action off that button.</small>') + '</th><td>';
    h += '<button class="bk pk' + (cur ? '' : ' unb') + (PCAP && PCAP.a === a ? ' on' : '') + '" data-a="padbind" data-act="' + a + '" data-i="0" aria-label="Rebind ' + q[1] + ' (' + (cur ? plab(cur) : 'Unbound') + ')">' + (cur ? plab(cur) : 'Unbound') + '</button></td></tr>'; });
  return h + '</tbody></table><button class="breset" data-a="padbindreset">Reset Controller to Defaults</button></div>'; };
/* rumble: steps [dur, strong, weak] or [delay, dur, strong, weak]; strong = the heavy left motor, weak = the crisp right motor */
var RUM = { cardPick: [[28, 0, 0.22]], comboAdd: [[28, 0, 0.34]], cardPlay: [[72, 0.94, 0.62]], cardLeave: [[42, 0.02, 0.16]], hitL: [[56, 0.62, 0.48]], hitM: [[64, 0.78, 0.58]], hitH: [[78, 1, 0.72]], guardBlock: [[70, 0.08, 0.50]],
  sigCharge: [[220, 0.22, 0.42], [220, 180, 0.38, 0.58]], sigSlam: [[260, 0.92, 0.88]], dblCharge: [[220, 0.22, 0.42], [220, 180, 0.38, 0.58]], dblSlash: [[52, 0.58, 0.92]], dblFist: [[58, 0.96, 0.62]],
  hfbPunch: [[34, 0.78, 0.42]], hfbFinal: [[96, 1, 0.82]], aoiCut: [[28, 0.46, 0.78]], aoiFinal: [[84, 0.7, 0.95]],
  ambBack: [[60, 0.55, 0.85], [65, 165, 0.88, 0.65]], ambSide: [[115, 0.55, 0.58]], ambFoe: [[130, 0.68, 0.40]], ambContact: [[32, 0.03, 0.12]],
  ambRyoFront: [[84, 1, 0.72]], ambRyoBack: [[118, 1, 0.86]], ambAoiFront: [[56, 0.94, 1]], ambAoiBack: [[92, 1, 0.8]],
  koBoss: [[280, 0.95, 0.85], [300, 180, 0.05, 0.22]], koFoe: [[170, 0.72, 0.60], [200, 180, 0.05, 0.22]],
  wisp: [[180, 0.05, 0.22]], soda: [[55, 0.06, 0.32]], bond: [[80, 0.20, 0.35], [110, 120, 0.45, 0.45]], bind: [[60, 0.10, 0.40]], test: [[90, 0.30, 0.45], [140, 140, 0.55, 0.55]] };
var RSC = { normal: 1, high: 1.35, light: 0.55, off: 0 }, RT = [];
IN.rumbleMode = 'normal'; IN.setRumble = function (m) { IN.rumbleMode = RSC[m] != null ? m : 'normal'; };
IN.rumbleLog = []; IN.lastRumble = null;
function motorsOff() { pads().forEach(function (p) { try { var v = p.vibrationActuator; if (v && v.reset) { var r = v.reset(); if (r && r.catch) r.catch(function () {}); } else if (v && v.playEffect) { var z = v.playEffect('dual-rumble', { startDelay: 0, duration: 1, weakMagnitude: 0, strongMagnitude: 0 }); if (z && z.catch) z.catch(function () {}); } } catch (x) {} }); }
function rumbleNow(dur, st, wk) { var sc = RSC[IN.rumbleMode] != null ? RSC[IN.rumbleMode] : 1; if (!sc) return 0; var n = 0, P = pads();
  P.forEach(function (p) { try { var v = p.vibrationActuator; if (v && v.playEffect) { var r = v.playEffect('dual-rumble', { startDelay: 0, duration: dur, weakMagnitude: Math.min(1, wk * sc), strongMagnitude: Math.min(1, st * sc) }); if (r && r.catch) r.catch(function () {}); n++; }
    else if (p.hapticActuators && p.hapticActuators[0] && p.hapticActuators[0].pulse) { var r2 = p.hapticActuators[0].pulse(Math.min(1, Math.max(st, wk) * sc), dur); if (r2 && r2.catch) r2.catch(function () {}); n++; } } catch (x) {} }); return n; }
IN.motorsOff = motorsOff;
IN.rumble = function (kind, n) { var steps = RUM[kind];
  if ((kind === 'cardPlay' || kind === 'cardLeave' || kind === 'ambContact') && IN._hapK === kind && performance.now() - (IN._hap || 0) < 100) return; /* one pulse per commit, never a stack */
  function foeHit(v) { var gb = v === 'gb', d = gb ? 8 : Math.max(1, v | 0); return [Math.round(88 + Math.min(72, (d - 1) * 10)), 1, Math.min(1, 0.78 + d * 0.025)]; }
  if (kind === 'hitEnemy' || kind === 'takeHit') steps = [foeHit(n)];
  else if (kind === 'cardPlay') steps = [foeHit(3)]; /* Street Jab's contact envelope, at the successful play, not a second design */
  else if (kind === 'hfbPunch' || kind === 'aoiCut') { if (IN._hapK === kind && performance.now() - (IN._hap || 0) < 24) return; }
  if (!steps) return; if (kind === 'cardPlay' || kind === 'cardLeave' || kind === 'ambContact' || kind === 'hfbPunch' || kind === 'aoiCut') { IN._hap = performance.now(); IN._hapK = kind; } /* cardPlay is one short envelope. Releasing the button does not cut it, and holding the button does not repeat it. */
  if (kind === 'sigSlam' || kind === 'dblSlash' || kind === 'dblFist' || kind === 'koBoss' || kind === 'koFoe') { RT.forEach(clearTimeout); RT = []; } /* the charge hum never runs over the slam */
  var first = steps[0], rec = { kind: kind, n: n == null ? null : n, dur: first[0], strong: first[1], weak: first[2], steps: steps.length, mode: IN.rumbleMode, t: Math.round(performance.now()) };
  IN.lastRumble = rec; IN.rumbleLog.push(rec); if (IN.rumbleLog.length > 60) IN.rumbleLog.shift(); ev('rumble:' + kind);
  steps.forEach(function (q) { if (q.length === 3) rumbleNow(q[0], q[1], q[2]); else RT.push(setTimeout(function () { rumbleNow(q[1], q[2], q[3]); }, q[0])); }); return rec; };
/* ---------- controller ---------- */
var PB = { 0: 'ok', 1: 'back', 2: 'x', 3: 'y', 4: 'lb', 5: 'rb', 8: 'select', 9: 'menu', 12: 'u', 13: 'd', 14: 'l', 15: 'r' }, prev = {}, rep = {}, LS = { u: 0, d: 0, l: 0, r: 0 };
function pads() { var g = []; try { g = navigator.getGamepads ? [].slice.call(navigator.getGamepads() || []) : []; } catch (x) {} return g.filter(function (p) { return p && p.connected !== false && p.buttons; }); }
/* v5.3.1: raw DirectInput pads (Windows "If_Hid" Switch Pro over USB, generic HID: mapping !== 'standard'): no 12-15 d-pad buttons, the
 * 8-way POV hat sits on axes[9] (-1 = up ... +1 = up-left, ~3.29 = centered), +/- on 9/8 (or 7/6 on 10-button pads), and axes[3] is not a right stick */
var PBN = { 0: 'ok', 1: 'back', 2: 'x', 3: 'y', 4: 'lb', 5: 'rb', 8: 'select', 9: 'menu' }, PBN10 = { 0: 'ok', 1: 'back', 2: 'x', 3: 'y', 4: 'lb', 5: 'rb', 6: 'select', 7: 'menu', 8: 'select', 9: 'menu' };
function std(p) { return p.mapping === 'standard' || (!p.mapping && !(p.axes && p.axes.length >= 10)); } /* '' with a hat axis = raw DirectInput */
function pbOf(p) { return std(p) ? PB : p.buttons.length <= 10 ? PBN10 : PBN; }
var HAT8 = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
function hat(p) { if (std(p) || !p.axes || p.axes.length < 10) return null; var hv = +p.axes[9]; if (!(hv >= -1.05 && hv <= 1.05)) return null; return HAT8[((Math.round((hv + 1) * 3.5) % 8) + 8) % 8]; }
IN.hat = hat; IN.std = std;
function btnT(p, i) { var b = p.buttons[i]; if (!b) return false; if (i === 6 || i === 7) return (typeof b === 'object' ? b.value : b) > 0.45 || (typeof b === 'object' && b.pressed && b.value == null); return btn(p, i); }
function padTokOn(p, t) { var m = /^Pad(\d+)$/.exec(t); return !!m && btnT(p, +m[1]); }
function padAct2(p, a) { var L = PADB[a] || []; for (var i = 0; i < L.length; i++) if (padTokOn(p, L[i])) return true; return false; }
function btn(p, i) { var b = p.buttons[i]; return !!b && (typeof b === 'object' ? b.pressed || b.value > 0.5 : b > 0.5); }
IN.held = function (a) { var P = pads(); for (var i = 0; i < P.length; i++) { var p = P[i]; if (std(p)) { for (var q in LEG) if (LEG[q] === a && padAct2(p, q)) return true; var dI = { u: 12, d: 13, l: 14, r: 15 }[a]; if (dI && btn(p, dI)) return true; if (a === 'select' && btn(p, 8) && !actsPad('Pad8').length) return true; continue; } var M = pbOf(p); for (var j in M) if (M[j] === a && btn(p, +j)) return true; } return false; };
function actsPad(t) { var r = []; PAD_ACTS.forEach(function (q) { if ((PADB[q[0]] || []).indexOf(t) >= 0) r.push(q[0]); }); return r; }
/* the walking vector for world.js: left stick (analog) or the d-pad; B held = run (full speed) */
IN.autoRun = function () { try { var A = root.WORLD_API, S = A && A.W && A.W.on && A.SAVE ? A.SAVE() : null; if (S) return !!S.autoRun; return !!(root.FFF_UI && root.FFF_UI.ST.set.autoRun); } catch (x) { return false; } };
IN.walkHeld = function () { return false; }; /* v6.0: no walk / sneak button */
IN.runHeld = function () { return IN.heldBind('run'); }; /* keyboard Shift; on a controller the stick tilt sets the speed */
/* v6.0: light tilt walks (~0.25), a full push runs (1.0); with Auto-run on, a light tilt (< 0.65) still walks and anything more runs; the d-pad runs with Auto-run on */
function deadK() { try { var z = root.FFF_UI.ST.set.deadz; return z === 'wide' ? 0.30 : z === 'tight' ? 0.12 : 0.18; } catch (e) { return 0.18; } }
IN.deadK = deadK;
IN.padVec = function () { var P = pads(), dz = deadK(); for (var i = 0; i < P.length; i++) { var p = P[i], sd = std(p), ax = p.axes || [], x = +ax[0] || 0, y = +ax[1] || 0, m = Math.hypot(x, y), H = hat(p), AR = IN.autoRun();
    if (m > dz) { var q = Math.min(1, (m - dz) / Math.max(0.2, 0.92 - dz)), g = AR && m >= Math.max(0.62, dz + 0.35) ? 1 : Math.max(0.25, q); return [x / m * g, y / m * g]; }
    var dx = H ? H[0] : sd ? (btn(p, 15) ? 1 : 0) - (btn(p, 14) ? 1 : 0) : 0, dy = H ? H[1] : sd ? (btn(p, 13) ? 1 : 0) - (btn(p, 12) ? 1 : 0) : 0; if (dx || dy) { var n = Math.hypot(dx, dy), g2 = AR ? 1 : 0.7; return [dx / n * g2, dy / n * g2]; } }
  return null; };
function poll() {
  var P = pads(), now = performance.now(), cur = {}, any = false;
  if (PCAP || PMUTE) { var down = []; P.forEach(function (p) { for (var j = 0; j < 16; j++) if (btnT(p, j)) down.push(j); });
    down = down.filter(function (j) { return j < 12; }); /* v6.0: the d-pad is never a bindable button */
    if (PCAP) { if (!PCAP.base) PCAP.base = down.slice(); else { var nw = down.filter(function (j) { return PCAP.base.indexOf(j) < 0; }); PCAP.base = PCAP.base.filter(function (j) { return down.indexOf(j) >= 0; }); if (nw.length) { pcapDone('Pad' + nw[0]); PMUTE = true; } } }
    else if (!down.length) PMUTE = false;
    prev = { attack: 1, ok: 1, sel: 1, spec: 1, back: 1, x: 1, heal: 1, soda: 1, log: 1, lb: 1, rb: 1, menu: 1, view: 1, swap: 1 }; return; }
  var FIXED = { 1: 'back', 4: 'lb', 5: 'rb', 7: 'swap', 8: 'view', 9: 'menu' };
  var batNow = battle(), fldNow = field();
  P.forEach(function (p) { var M = pbOf(p), sd = std(p), H = hat(p); if (sd) { for (var j0 = 0; j0 < 16; j0++) if (btnT(p, j0)) { any = true;
      if (j0 >= 12) { cur[['u', 'd', 'l', 'r'][j0 - 12]] = 1; continue; }
      if (j0 === 3) cur.yFace = 1;
      if (FIXED[j0]) cur[FIXED[j0]] = 1; var tok = 'Pad' + j0, intent = buttonIntent(tok, j0, fldNow, batNow); if (intent) cur[intent] = 1; } }
    else for (var j in M) if (btn(p, +j)) { cur[M[j]] = 1; any = true; } var ax = p.axes || [];
    if (H) { any = true; if (H[1] < 0) cur.u = 1; if (H[1] > 0) cur.d = 1; if (H[0] < 0) cur.l = 1; if (H[0] > 0) cur.r = 1; } /* v5.3.1: DirectInput POV hat = the d-pad */
    if ((ax[1] || 0) < -0.55) cur.su = 1; if ((ax[1] || 0) > 0.55) cur.sd = 1; if ((ax[0] || 0) < -0.55) cur.sl = 1; if ((ax[0] || 0) > 0.55) cur.sr = 1; if (Math.abs(ax[0] || 0) > 0.3 || Math.abs(ax[1] || 0) > 0.3) any = true;
    var ry = sd ? ax[3] || 0 : 0; if (Math.abs(ry) > 0.35) { any = true; if (!field()) scrollBy(ry > 0 ? 1 : -1, Math.min(0.08, Math.abs(ry) * 0.08)); } /* v5.3.1: only a standard pad's right stick scrolls (raw HID axes[3] rests at -1) */
    var id = p.id || ''; if (/playstation|dualsense|dualshock|054c/i.test(id)) { IN.ps = true; IN.sw = false; } else if (/057e|2009|pro controller|nintendo|switch|if_hid/i.test(id)) { IN.sw = true; IN.ps = false; } else if (id) { IN.ps = false; IN.sw = false; }
    if (id && IN.padName !== id) { IN.padName = id; IN.padStd = sd; padSeen(p); } });
  if (any) { if (IN.mode !== 'pad') { setMode('pad'); doc.body.classList.toggle('pad-ps', IN.ps); doc.body.classList.toggle('pad-sw', !!IN.sw); } }
  var fld = field(), was = prev; prev = cur; // a quick release must not reset the card-play envelope
  var eg = ['attack', 'sel', 'spec', 'ok', 'back', 'heal', 'soda', 'log', 'lb', 'rb', 'menu', 'view', 'swap'].filter(function (a) { return cur[a] && !was[a]; });
  if (cur.yFace && !was.yFace && dlgAutoToggle()) eg = eg.filter(function (a) { return a !== 'spec' && a !== 'heal'; });
  if (eg.indexOf('attack') >= 0 && eg.indexOf('ok') >= 0) { eg = eg.filter(function (a) { return a !== 'attack' && a !== 'ok'; }); padAttackA(fld); }
  eg.forEach(function (a) { padAct(a, fld); });
  ['u', 'd', 'l', 'r'].forEach(function (d) { var h = cur[d] || cur['s' + d]; if (fld) { rep[d] = h ? -1 : 0; return; } // on the map the d-pad / stick walk (padVec)
    if (rep[d] === -1) { if (!h) rep[d] = 0; else if (wasFld) ev('input:nav:' + d + ':carry'); return; } /* v6.0.1 (Ernest): a direction still held from walking never steps a dialogue / menu that just opened; release it first */
    var via = cur[d] ? 'dpad' : 'stick'; if (h && !rep[d]) { rep[d] = now + 380; IN.act(d, via); } else if (h && now >= rep[d]) { rep[d] = now + 130; IN.act(d, via); } else if (!h) rep[d] = 0; }); wasFld = fld; }
var wasFld = false;
/* v6.0.1: a dialogue / modal that just opened latches every direction still held (stick, d-pad, arrow keys) until it is released */
IN.latchDirs = function () { var n = 0; ['u', 'd', 'l', 'r'].forEach(function (d) { if (prev[d] || prev['s' + d]) { rep[d] = -1; n++; } }); for (var t in HELD) if (HELD[t] && actsOf(t).some(function (a) { return a === 'up' || a === 'down' || a === 'left' || a === 'right'; })) { FLDK[t] = 1; n++; } if (n) ev('input:latch:' + n); };
function ambTry() { var WAm = root.WORLD_API; var did = !!(WAm && WAm.ambushAct && WAm.ambushAct()); ev('input:amb:' + (did ? 'strike' : 'none')); return did; }
/* Ambush shares A / E with Interact: strike an enemy in reach, else use the tag right in front of you, else charge a nearby enemy, else interact */
function ambOk() { var WAm = root.WORLD_API, W0 = WAm && WAm.W; if (WAm && WAm.ambReach && WAm.ambReach() && ambTry()) return 'amb';
  var tn = WAm && WAm.tagNear && WAm.tagNear(); if (tn && W0 && W0.ryo && Math.hypot(W0.ryo.x - (tn.ax != null ? tn.ax : tn.x), W0.ryo.y - (tn.ay != null ? tn.ay : tn.y)) < 110) { ev('input:amb:ok:tag'); confirm(); return 'tag'; }
  if (ambTry()) return 'amb'; ev('input:amb:ok:interact'); confirm(); return 'ok'; }
function padSeen(p) { ev('input:pad:seen:' + (p.id || '').slice(0, 40) + ':' + (p.mapping || 'raw')); try { if (root.FFF_UI && root.FFF_UI.padSeen) root.FFF_UI.padSeen(p); } catch (x) {} }
IN.padInfo = function () { var P = pads(); return P.length ? { id: P[0].id || 'Controller', mapping: P[0].mapping || '', sw: /057e|2009|pro controller|nintendo|switch|if_hid/i.test(P[0].id || '') } : null; };
function toggleLog() { if (!battle() || !UI.clogOpen) return; var on = !!$('#clog.on'); UI.clogOpen(!on); ev('input:log:' + (on ? 'close' : 'open')); setTimeout(function () { var h = handHome(handCards()); if (h) setFocus(h, 'nav'); }, 40); }
function buttonIntent(tok, j0, fld, bat) { var F = faceOf();
  if (bat) { if (tok === F.atk) return 'attack'; if (tok === F.spec) return 'spec'; if (tok === F.sel) return 'sel'; if (j0 === 6) return 'log'; return null; }
  if (fld) { if (tok === F.atk) return 'attack'; if (tok === F.heal && tok !== F.atk) return 'heal'; if (tok === F.soda && tok !== F.atk && tok !== F.heal) return 'soda'; if (j0 === 6 && tok !== F.atk && tok !== F.heal) return 'soda'; if (tok === 'Pad0' && tok !== F.atk && tok !== F.heal && tok !== F.soda) return 'ok'; return null; }
  if (tok === 'Pad0') return F.atk === 'Pad0' ? 'attack' : 'ok'; return null; }
function padAttackA(fld) { ev('input:pad:attack'); try { if (root.FFF_UI && root.FFF_UI.unlock) root.FFF_UI.unlock(); } catch (x) {}
  if (battle()) { if (UI.playCommit) UI.playCommit(); return; }
  if (!fld) { confirm(); return; } /* menus and dialogue still confirm with A */
  var WAm = WA(), dr = WAm && WAm.doorNear && WAm.doorNear(); if (dr) { confirm(); return; }
  if (WAm && WAm.ambReach && WAm.ambReach()) { ambTry(); return; }
  if (WAm && WAm.tagNear && WAm.tagNear()) { confirm(); return; }
  if (!ambTry()) confirm(); }
function dlgAutoToggle() { var d = $('#wdlg.on'); if (!d || !shown(d)) return false; var au = d.querySelector('.wauto'); if (!au || !shown(au)) return false; au.click(); ev('input:auto:y'); return true; }
function padAct(a, fld) { ev('input:pad:' + a); try { if (root.FFF_UI && root.FFF_UI.unlock) root.FFF_UI.unlock(); } catch (x) {}
  if ((a === 'spec' || a === 'heal') && dlgAutoToggle()) return;
  if (a === 'attack') { if (battle() && UI.playCommit) { UI.playCommit(); return; } if (!fld) { confirm(); return; }
    if (atkTok() === 'Pad0') { var WAm = WA(), dr = WAm && WAm.doorNear && WAm.doorNear(); if (dr || (WAm && WAm.tagNear && WAm.tagNear())) { confirm(); return; } } /* Attack on A still opens a door or talks; it does not steal confirm */
    ambTry(); return; } /* X or Y on the map is ambush only */
  if (a === 'spec') { if (battle() && UI.sigPick) UI.sigPick(); return; }
  if (a === 'sel') { if (battle()) confirm(); return; }
  if (a === 'heal') { if (fld) alt(); return; }
  if (a === 'soda') { if (fld) special(); return; }
  if (a === 'log') { if (battle()) toggleLog(); return; }
  if (a === 'view') { if (battle() && UI.ST.swapOpen && UI.freeSwap) { UI.freeSwap(); return; } if (battle() && UI.discAsk) UI.discAsk(); return; }
  if (a === 'x') { if (battle() && UI.sigPick) UI.sigPick(); else if (battle()) { var db = $('#btnDbl'); if (db && !db.hidden && shown(db)) { setFocus(db, 'nav'); ev('input:dbl:focus'); } } return; }
  if (a === 'swap') { if (fld) { if (press2('#wSwap')) ev('input:swap'); } else if (battle()) { if (press2('#btnSw')) ev('input:swap'); } hints(); return; }
  if (a === 'lb') { tabs(-1); hints(); return; } if (a === 'rb') { tabs(1); hints(); return; }
  if (fld) { if (a === 'ok') confirm(); else if (a === 'menu') menu(); else if (a === 'back') { var hp = $('#whelp.on'); if (hp) hp.dispatchEvent(ptr('pointerdown', hp)); } hints(); return; }
  IN.act(a); }
/* ---------- hints ---------- */
function khG(g, t) { return '<span class="khi"><b class="kh k-' + (IN.ps ? 'ps' : IN.sw ? 'sw k-xb' : 'xb') + '">' + g + '</b>' + t + '</span>'; }
function hintHtml() {
  if (IN.mode === 'touch' || IN.mode === 'mouse') return '';
  if (tapLayer()) return kh('ok', 'Continue');
  if (!topModal() && scene() && !cands().length) return '';
  if (IN.mode === 'pad') {
    var AP = WA(), tg = AP && AP.tagNear ? AP.tagNear() : null, atk = IN.faceGlyph('atk') || 'X', sel = IN.faceGlyph('sel') || 'A', spG = IN.faceGlyph('spec') || 'Y';
    if (field()) { var hf = (AP && AP.ambushNear && AP.ambushNear() ? khG(atk, 'Ambush') : '') + khG(IN.sw ? 'B' : 'A', tg ? 'Use' : 'Interact') + khG('\u2630', 'Menu');
      if ($('#wdrink') && $('#wdrink').getBoundingClientRect().width) hf += khG(IN.padLabel('soda') || 'LT', 'Soda'); if ($('#wbag button[data-i]')) hf += khG(IN.padLabel('heal') || 'X', 'Heal'); return hf; }
    if (battle()) { var S = UI.ST, ready = $('#preview.live');
      if (S.swapOpen) return khG(sel, 'Mark') + khG('\u29c9', 'Free swap') + khG(atk, ready ? 'Play' : 'Attack') + (S.sel != null ? kh('back', 'Cancel') : '') + kh('menu', 'Menu') + khG('D-pad', 'Cards');
      if (S.phase === 'mull') return khG(sel, 'Mark') + (S.mark && S.mark.length ? kh('back', 'Undo') : '') + kh('menu', S.mark && S.mark.length ? 'Confirm swap' : 'Keep hand') + khG('D-pad', 'Cards');
      var hb = khG(sel, 'Select') + khG(atk, ready ? 'Play' : 'Attack') + (S.sel != null ? kh('back', 'Cancel') : '') + khG(spG, 'Special') + ($('#btnDisc') && !$('#btnDisc').hidden ? khG(plab('Pad8'), S.discAsk ? 'Confirm discard' : 'Discard') : '') + (S.b && S.b.grp && S.b.grp.filter(function (g) { return g.hp > 0; }).length > 1 ? kh('lb', '') + kh('rb', 'Target') : '') + khG(plab('Pad6'), $('#clog.on') ? 'Close log' : 'Log') + kh('menu', 'Menu');
      var sigR = $('#btnAct') && $('#btnAct').classList.contains('ready'); if (sigR) hb += khG('X', 'Special ready'); return hb; }
    return kh('ok', 'Select') + kh('back', 'Back') + kh('move', 'Move'); }
  if (field()) { var Ak = WA(), t = Ak && Ak.tagNear ? Ak.tagNear() : null, h = (Ak && Ak.ambushNear && Ak.ambushNear() ? kh('ambush', 'Ambush') : '') + kh('use', t ? 'Use' : 'Interact') + kh('move', 'Walk') + kh('run', IN.autoRun() ? 'Walk' : 'Run') + kh('menu', 'Menu');
    if ($('#wdrink') && $('#wdrink').getBoundingClientRect().width) h += kh('y', 'Soda'); if ($('#wbag button[data-i]')) h += kh('x', 'Heal'); return h; }
  if (battle()) { var Sk = UI.ST, fk = IN.focus;
    if (Sk.swapOpen) return kh('ok', 'Mark') + kh('view', 'Free swap') + kh('x', 'Play') + (Sk.sel != null ? kh('back', 'Cancel') : '') + kh('menu', 'Menu') + kh('move', 'Cards');
    if (Sk.phase === 'mull') return kh('ok', 'Swap card') + (Sk.mark && Sk.mark.length ? kh('back', 'Undo') : '') + kh('menu', Sk.mark && Sk.mark.length ? 'Confirm swap' : 'Keep hand') + kh('move', 'Cards');
    return kh('ok', fk && fk.classList.contains('sel') && $('#preview.live') ? 'Play' : 'Pick') + (Sk.sel != null ? kh('back', 'Cancel') : '') + kh('y', 'Special') + ($('#btnDisc') && !$('#btnDisc').hidden ? kh('x', 'Discard') : '') + (Sk.b && Sk.b.grp && Sk.b.grp.filter(function (g) { return g.hp > 0; }).length > 1 ? kh('lb', '') + kh('rb', 'Target') : '') + kh('menu', 'Menu'); }
  var m = topModal() || $('.screen.on'), tb = m && m.querySelector('.ptabs, .tabs, [role="tablist"]');
  return kh('ok', 'Select') + kh('back', 'Back') + (tb && shown(tb) ? kh('lb', '') + kh('rb', 'Tabs') : '') + kh('move', 'Move'); }
function hints(force) { var e = $('#khint'); if (!e) { e = doc.createElement('div'); e.id = 'khint'; e.setAttribute('aria-hidden', 'true'); doc.body.appendChild(e); }
  /* the hint bar gets its own strip under the game (it never covers cards or buttons); the game re-lays out once.
     Sticky: keyboard -> mouse keeps the strip (no layout jump under the pointer); touch removes it. */
  var B = doc.body, on = IN.mode === 'kb' || IN.mode === 'pad' || ((IN.mode === 'mouse' || IN.tapHold) && B.classList.contains('khon'));
  if (B.classList.contains('khon') !== on) { B.classList.toggle('khon', on); try { root.dispatchEvent(new Event('resize')); } catch (x) {} }
  try { badges(); } catch (x) {}
  var h = hintHtml(); if (h === IN.hint && !force) return; IN.hint = h; e.innerHTML = h; e.classList.toggle('on', !!h); }
IN.hints = hints;
/* v5.3.1 inline button badges on the fight controls (pad / keyboard only; CSS hides them for touch and mouse) */
function badge(sel, txt) { var e = $(sel); if (!e) return; var k = e.querySelector(':scope > kbd.ubadge'); if (!txt || e.hidden) { if (k) k.remove(); return; } if (!k) { k = doc.createElement('kbd'); k.className = 'ubadge'; k.setAttribute('aria-hidden', 'true'); e.insertBefore(k, e.firstChild); } if (k.textContent !== txt) k.textContent = txt; }
function badges() { var m = IN.mode, on = m === 'kb' && battle();
  badge('#btnAct', on && $('#btnAct') && $('#btnAct').classList.contains('mull') ? IN.bindLabel('menu') : on && $('#btnAct') && /\bsig\b/.test($('#btnAct').className) ? IN.bindLabel('special') : ''); badge('#btnDisc', on ? IN.bindLabel('alt') : ''); badge('#btnSw', on ? IN.bindLabel('swap') : ''); badge('#btnDbl', ''); }
/* the touch wording on a few "tap" cues follows the last input */
var CUES = '.vtap, .tapcue, .vtake, #wchap .tap, #cut .skip, #vPose .vtap';
function cues() { var m = IN.mode, word = m === 'kb' ? 'Enter' : m === 'pad' ? glyph('ok') : m === 'mouse' ? 'Click' : null;
  [].forEach.call(doc.querySelectorAll(CUES), function (c) { if (c.dataset.t0 == null) c.dataset.t0 = c.textContent; if (c.classList.contains('tapcue') && m === 'pad' && IN.faceGlyph) { var play = (/COMBO/.test(c.dataset.t0) ? 'PRESS ' + IN.faceGlyph('atk') + ' TO PLAY COMBO' : 'PRESS ' + IN.faceGlyph('atk') + ' TO PLAY'); if (c.textContent !== play) c.textContent = play; return; } var t0 = c.dataset.t0, t = word ? t0.replace(/\bTAP\b/g, word.toUpperCase()).replace(/\bTap\b/g, m === 'mouse' ? 'Click' : 'Press ' + word).replace(/\btap\b/g, m === 'mouse' ? 'click' : 'press ' + word) : t0; if (c.textContent !== t) c.textContent = t; }); }
/* ---------- the loop ---------- */
var tk = 0, inHid = 0; function loop(now) { if (root.document && root.document.hidden) { inHid = 1; return; } try { poll(); if (IN.mode !== 'touch' && performance.now() - tk > 220) { tk = performance.now(); if (IN.mode !== 'mouse') ensureFocus(); else if (IN.focus && !doc.body.contains(IN.focus)) setFocus(null); hints(); cues(); } } catch (x) { if (!IN.err) { IN.err = 1; console.warn('INPUT ' + (x && x.stack || x)); } } requestAnimationFrame(loop); }
if (root.document) root.document.addEventListener('visibilitychange', function () { if (!root.document.hidden && inHid) { inHid = 0; requestAnimationFrame(loop); } });
function start() { var b = doc.body; if (!b) { setTimeout(start, 20); return; } try { var s0 = root.FFF_UI && root.FFF_UI.ST && root.FFF_UI.ST.set && root.FFF_UI.ST.set.binds; if (s0) IN.setBinds(s0); var st0 = root.FFF_UI.ST.set; if (st0.padBinds || st0.padRev) IN.setPadBinds(st0.padBinds, st0.padRev); else IN.setPadBinds(null, 0); if (IN.padMigrated) { st0.padRev = PAD_REV; st0.padBinds = IN.getPadBinds(); try { localStorage.setItem('fff_set', JSON.stringify(st0)); } catch (e) {} ev('input:padbinds:persist:611'); } if (st0.rumble) IN.setRumble(st0.rumble); } catch (x) {} var m0 = root.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches ? 'mouse' : 'touch'; IN.mode = ''; setMode(m0); requestAnimationFrame(loop); }
root.addEventListener('gamepadconnected', function (e) { ev('input:pad:connected:' + ((e.gamepad && e.gamepad.id) || '').slice(0, 30)); if (e.gamepad) { IN.padName = e.gamepad.id; IN.sw = /057e|2009|pro controller|nintendo|switch|if_hid/i.test(e.gamepad.id || ''); padSeen(e.gamepad); } });
root.addEventListener('gamepaddisconnected', function () { IN.padName = ''; try { if (root.FFF_UI && root.FFF_UI.padSeen) root.FFF_UI.padSeen(null); } catch (x) {} });
start();

})(this);

;
/* v4.25 step 1: the three DOUBLE moves, PREVIEW ONLY (Ernest: "put together some animations for the doubles for me, and then let
 * me take a look"). Shipped only in web/preview/doubles.html (build.js --preview); the game itself never loads this file.
 * Ryo and Aoi are both on the field (their board models from behind, ryo_back / aoi_back sheets), the foe is the live board
 * figure. Each double is the two singles' own motion code (src/fin.js drawFieldHFB / drawFieldDS / drawField / drawFieldAoi)
 * re-timed onto ONE clock so the handoffs overlap: the partner starts moving before the first character's final hit, and the
 * partner's first hit lands 40 ms after it. Every blow that does damage fires its sounds, the foe's hurt sound, the damage
 * number and the HP bar on the frame it shows (ui.js FFF_UI.pv.hit = the singles' boardHit), like the singles since v4.21.
 *   Balanced "Spring Tide":   Hundred Fist Barrage (100) -> his final punch -> Aoi in the air, 100 cuts -> knock-down.
 *   Strategic "Final Bell":   Five-Step Cut (behind, the foe turns, 5 cuts) -> Ryo slips in behind it, Detention Slip, bang.
 *   Fierce "Burn the Line":   Wildfire Rush. Ryo charges at his own spot while she
 *   cuts. She hops clear, and his teleport fires as she leaves that spot. */
(function (root) {
'use strict';
var X_ = null; function K() { return X_ || (X_ = root.FIN && root.FIN._); }
var GAP = 0.04, DMG = 15; // partner's first hit 40 ms after the first character's final hit; each half does its single's 15
/* v4.30.2: one random pick from Ryo's attack grunt pool (never the same twice in a row) */
function ryoGrunt() { var AU = root.AUDIO, n = AU && AU.pick ? AU.pick('grunt_m') : 'grunt_m'; return n === 'grunt_m' ? 'grunt_m_a' : n; }
function dblMotor(who) { try { if (root.INPUT && root.INPUT.rumble) root.INPUT.rumble(who === 'aoi' ? 'dblSlash' : 'dblFist'); } catch (e) {} }
function ev(s) { if (root.FFF_UI && root.FFF_UI.ev) root.FFF_UI.ev(s); }
function seg(t, a, b) { return t < a || t >= b ? -1 : (t - a) / (b - a); }
/* ---- the two performers' layout: Ryo left of his board spot, Aoi right of it (portrait); landscape: Aoi a step in front ---- */
function lays(Fr, Fa) {
  var k = K(), Lr = k.bkLay(Fr), La = k.bkLay(Fa), w = Lr.R.width, rh = Lr.R.height;
  if (!Lr.side) { Lr.hx -= w * 0.55; La.hx += w * 0.55; Lr.mir = false; La.mir = true; }
  else { La.hx += w * 0.2; La.hy += rh * 0.6; Lr.mir = La.mir = Lr.fx < Lr.hx; }
  return { r: Lr, a: La, h: Lr.fh, u: rh / 200, side: Lr.side, fx: Lr.fx, fy: Lr.fy };
}
function unit(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by, l = Math.max(1, Math.hypot(dx, dy)); return [dx / l, dy / l]; }
/* ---- the shared painter: foe (turned / lifted / tinted), both performers depth-sorted, cuts, sparks ---- */
function paint(x, st, S, dt) {
  st.act = S.actors;
  var k = K(), F = S.F, T = F.r.rect('foe'), u = S.u, A = S.A;
  x.save(); x.translate(k.rnd(-S.sh, S.sh), k.rnd(-S.sh, S.sh));
  (S.pre || []).forEach(function (f) { f(x); });
  var items = S.actors.slice(); items.push({ foe: 1, d: S.fy }); items.sort(function (a, b) { return a.d - b.d; });
  items.forEach(function (it) {
    if (it.foe) { var f = S.foe, cv = F.r.cv('foe'); (S.under || []).forEach(function (g) { g(x); });
      if (f.fmir > 0 && f.fmir < 1) { var sq = Math.abs(Math.cos(f.fmir * Math.PI)); x.save(); x.translate(T.left + T.width / 2, 0); x.scale(Math.max(0.06, sq), 1); x.translate(-(T.left + T.width / 2), 0); k.softFig(x, cv, T, f.ox, f.oy, 'rgba(20,24,40,' + (0.35 * Math.min(1, f.fmir * 2)) + ')', false); x.restore(); }
      else if (f.fmir >= 1) { x.save(); x.translate(T.left + T.width / 2 + f.ox, 0); x.scale(-1, 1); x.translate(-(T.left + T.width / 2), 0); k.copyFig(x, cv, T, 0, f.oy, f.rot, f.tint || 'rgba(20,24,40,.35)', 1); x.restore(); }
      else if (f.rot) k.copyFig(x, cv, T, f.ox, f.oy, f.rot, f.tint, 1);
      else k.softFig(x, cv, T, f.ox, f.oy, f.tint, f.oy < -2 * u);
      (S.over || []).forEach(function (g) { g(x); }); return; }
    var L = it.L, Fx = it.F; (it.ghosts || []).forEach(function (g, gi, gs) { k.bkDraw(x, Fx, L, g[2], g[0], g[1] - (it.lift || 0), (0.15 * (gs.length - gi) / gs.length + 0.08) * A, it.gt); });
    var Lm = /^f/.test(it.nm) ? Object.assign({}, L, { mir: L.fx > it.X }) : L; if (it.before) it.before(x); k.bkDraw(x, Fx, Lm, it.nm, it.X, it.Y - (it.lift || 0), (it.fa == null ? 1 : it.fa));
    if (it.fire != null && k.dsFireHand) k.dsFireHand(x, Fx, Lm, it.nm, it.X, it.Y - (it.lift || 0), it.fire, it.fa == null ? 1 : it.fa);
    if (it.after) it.after(x);
  });
  (st.cuts || []).forEach(function (c) { c.l -= dt; var al = Math.max(0, c.l / (c.big ? 0.5 : 0.3)) * A, fc = S.fc;
    if (c.ln) { var dx = Math.cos(c.a) * c.r, dy = Math.sin(c.a) * c.r * 0.6; k.cutLine(x, fc.x - dx, fc.y - dy - c.r * 0.3, fc.x + dx, fc.y + dy + c.r * 0.3, (c.big ? 4 : 2.6) * u, c.col, al); }
    else k.cutStroke(x, fc.x, fc.y, c.r, c.a, c.a + (c.big ? 2.6 : 1.5), (c.big ? 4 : 2) * u, c.col, al); });
  if (st.cuts) st.cuts = st.cuts.filter(function (c) { return c.l > 0; });
  (S.post || []).forEach(function (f) { f(x); });
  x.restore(); k.drawParts(x, st.parts, dt, u);
  if (S.hits) { x.save(); if (st.scrTxt) x.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); x.globalAlpha = A; var fs = Math.round(Math.min(44, st.W * 0.1) * (st.lastPop !== S.hits ? 1.15 : 1)); st.lastPop = S.hits;
    x.font = 'italic 900 ' + fs + 'px system-ui,sans-serif'; x.textAlign = 'right'; x.lineWidth = 4; x.strokeStyle = S.hcs || '#2a0c00'; var tx = st.W - 18, ty = Math.max(90, st.H * 0.2);
    x.strokeText(S.hits + ' HITS', tx, ty); x.fillStyle = S.hc || '#ffb347'; x.fillText(S.hits + ' HITS', tx, ty); x.restore(); }
  if (S.flash > 0) { x.fillStyle = 'rgba(' + (S.fcol || '255,245,225') + ',' + S.flash * (root.FIN_HURT ? 0.35 : 1) + ')'; x.fillRect(0, 0, st.W, st.H); }
  if (st.pose !== S.key) { st.pose = S.key; ev('dbl:bk:' + S.key); }
}
function runTo(q, x0, y0, x1, y1, t, rate) { var e = K().ease(q), gh = []; for (var g = 1; g <= 2; g++) { var e2 = K().ease(q - g * 0.14); gh.push([x0 + (x1 - x0) * e2, y0 + (y1 - y0) * e2, Math.floor(t * (rate || 14)) % 2 ? 'run1' : 'run2']); }
  return { X: x0 + (x1 - x0) * e, Y: y0 + (y1 - y0) * e, nm: Math.floor(t * (rate || 14)) % 2 ? 'run1' : 'run2', ghosts: gh }; }
var SL4 = ['slashUR', 'slashH', 'slashUL', 'slashD'];

/* =============== Balanced: SPRING TIDE =============== */
var ST_ = (function () { var RS = 2.25, RL = 7.0, N = 100, PER = (RL - 0.3) / N, RB = RS + RL; // Ryo: his Barrage clock, unchanged; RB = his final punch
  var STG = 0.5, AP = RB + STG, APL = 5.0, AN = 150, APER = (APL - 0.2) / AN, AB = AP + APL; // Aoi: petal stage. v6.5.59: the rush stops and the foe staggers for STG s, then she cuts in with 150 cuts (was 100); AB = her knock-down cut
  var AR = AP - 0.44, AH = AP - 0.14, D = AB + 0.6 + 0.6 + 0.25;
  return { kind: 'st', name: 'Spring Tide', D: D, RS: RS, RB: RB, AP: AP, AB: AB, N: N, AN: AN, PER: PER, APER: APER,
    beats: [['ryo dodge', 0, 0.6], ['ryo knee', 0.6, 1.15], ['ryo kick (launch)', 1.15, 1.75], ['ryo jump', 1.75, RS], ['ryo rush (100 punches)', RS, RB], ['ryo FINAL PUNCH (blow 1)', RB, RB + 0.35], ['ryo springs home', RB + 0.35, RB + 1.05],
      ['aoi runs in', AR, AH], ['aoi jumps', AH, AP], ['aoi air cuts (100)', AP, AB], ['aoi KNOCK-DOWN cut (blow 2)', AB, AB + 0.6], ['aoi hops home', AB + 0.6, AB + 1.2], ['hold', AB + 1.2, D]],
    first: { a: RB, b: AP + 0.05, what: 'Ryo final punch -> (stagger beat) -> Aoi first air cut' }, move: { who: 'aoi', t: AR },
    sound: function (snd) { var k = K();
      snd.at(0, ['whoosh', 'whoosh_b'], { gain: 0.8 }); snd.at(0.6 + 0.18, ['fin_knee', 'hit_b'], { gain: 1 }); snd.at(1.15 + 0.2, ['fin_kick', 'fist', 'hit'], { gain: 1 }); snd.at(1.75, ['fin_jump', 'grunt_m_a'], { gain: 0.9 });
      snd.at(RS, ['fin_scream_hfb', 'fin_scream'], { gain: 0.45, dur: RL - k.HFB_VGAP, voice: 1 }); snd.at(RS, 'fin_barrage', { gain: 0.8, dur: RL, loop: true });
      for (var i = 0; i < N; i++) snd.at(RS + 0.1 + i * PER, [k.PUNCHES[(i * 3) % k.PUNCHES.length], 'hit'], { gain: 0.32 + 0.12 * ((i * 7) % 5) / 4 });
      [0, 1, 2].forEach(function (i) { snd.at(AR + i * 0.1, 'step_concrete' + (1 + i % 4), { gain: 0.7 }); }); snd.at(AH, ['whoosh_c', 'whoosh'], { gain: 0.6 });
      snd.at(AP, ['pl_atk_aoi', 'grunt_f_a'], { gain: 0.8 });
      for (var j = 0; j < AN; j++) snd.at(AP + 0.05 + j * APER, [k.SLASHES[(j * 2) % 3], 'whoosh'], { gain: 0.26 + 0.1 * ((j * 7) % 5) / 4 });
      snd.at(RB + 0.4, ['whoosh_b', 'whoosh'], { gain: 0.5 }); snd.at(AB + 0.65, ['whoosh_b', 'whoosh'], { gain: 0.6 }); },
    hits: [{ t: RB, k: 'ryo:final', who: 'ryo', dmg: DMG, kind: 'punch', snd: function (s, t) { s.now(t, ['fire_impact', 'boom'], { gain: 1 }); s.now(t, [ryoGrunt(), 'grunt_m_a'], { gain: 1 }); } }, /* v4.30.2: was grunt_m_big */
      { t: AB, k: 'aoi:final', who: 'aoi', dmg: DMG, kind: 'slash', snd: function (s, t) { s.now(t, ['slash_c', 'slash'], { gain: 1 }); s.now(t, ['grunt_f_a', 'pl_atk_aoi'], { gain: 1 }); s.now(t, ['hit_c', 'hit'], { gain: 0.9 }); } }],
    draw: function (x, st, t, dt, F, G) { var k = K(), L = G.r, La = G.a, h = G.h, u = G.u, air = h * 0.5, side = G.side, A = t < 0.25 ? t / 0.25 : t > D - 0.25 ? (D - t) / 0.25 : 1;
      var nx = side ? G.fx - h * 0.5 : G.fx - h * 0.3, ny = side ? G.fy + h * 0.02 : G.fy + h * 0.18, ax = side ? G.fx - h * 0.4 : G.fx + h * 0.3, ay = side ? G.fy + h * 0.3 : G.fy + h * 0.18;
      var to = unit(L.hx, L.hy, G.fx, G.fy), tox = to[0], toy = to[1], ta = unit(ax, ay, G.fx, G.fy), dir = 1;
      var R = { F: F.r, L: L, X: L.hx, Y: L.hy, nm: 'stance', lift: 0, ghosts: [], gt: 'rgba(255,150,60,.55)', d: L.hy }, Q = { F: F.a, L: La, X: La.hx, Y: La.hy, nm: 'stance', lift: 0, ghosts: [], gt: 'rgba(200,255,235,.55)', d: La.hy };
      var f = { ox: 0, oy: 0, rot: 0, tint: null, fmir: 0 }, ffl = 0, sh = 0, flash = 0, hits = 0, p;
      // ---- Ryo (drawFieldHFB, unchanged up to his final punch) ----
      if ((p = seg(t, 0, 0.6)) >= 0) { var sw = Math.sin(Math.min(1, p * 1.25) * Math.PI); R.nm = 'dodge'; R.X = L.hx - dir * h * 0.22 * sw; f.ox = tox * h * 0.3 * sw; f.oy = toy * h * 0.3 * sw; R.ghosts = [[L.hx - h * 0.11 * sw, L.hy, 'dodge']]; }
      else if ((p = seg(t, 0.6, 1.15)) >= 0) { if (p < 0.15) { var r0 = runTo(p / 0.15, L.hx, L.hy, nx, ny, t, 16); Object.assign(R, r0); }
        else { R.X = nx; R.Y = ny; R.nm = p < 0.33 ? 'knee1' : p < 0.85 ? 'knee2' : 'land'; if (R.nm === 'knee2') { R.lift = h * 0.05 * Math.sin(Math.min(1, (p - 0.33) / 0.2) * Math.PI / 2); ffl = 0.6 * (1 - p); f.ox = -tox * 6 * u; f.oy = -toy * 6 * u;
          if (!st.kn) { st.kn = 1; k.sparkBurst(st.parts, G.fx + tox * h * 0.1, G.fy - h * 0.45, 22, u, '255,230,160'); } } } }
      else if ((p = seg(t, 1.15, 1.75)) >= 0) { R.X = nx; R.Y = ny; R.nm = 'kick'; R.lift = h * 0.12 * Math.sin(Math.min(1, p * 1.6) * Math.PI / 2); f.oy = -air * Math.min(1, p * 1.6); f.ox = -tox * 10 * u * p; f.rot = -0.35 * p; ffl = 0.5 * (1 - p); sh = p > 0.33 && p < 0.5 ? 3 * u : 0;
        if (p >= 0.33 && !st.kk) { st.kk = 1; var kf = k.bkHand(F.r, L, 'kick', R.X, R.Y - R.lift); k.sparkBurst(st.parts, kf.x, kf.y, 26, u); } }
      else if ((p = seg(t, 1.75, RS)) >= 0) { R.X = nx; R.Y = ny; R.nm = 'jump'; R.lift = h * 0.12 + (air * 0.75 - h * 0.12) * Math.sin(Math.min(1, p) * Math.PI / 2); f.oy = -air - 8 * u * Math.sin(t * 20); f.rot = -0.35; R.ghosts = [[R.X, R.Y + h * 0.1, 'jump']]; }
      else if ((p = seg(t, RS, RB)) >= 0) { var lt = t - RS, hi = Math.min(N, Math.floor((lt - 0.1) / PER) + 1), ph = ((lt - 0.1) / PER) % 1; hits = Math.max(0, hi);
        R.X = nx + k.rnd(-2, 2) * u; R.Y = ny + k.rnd(-2, 2) * u; R.lift = air * 0.75 + 5 * u * Math.sin(t * 25); f.oy = -air - 6 * u * Math.sin(t * 25); f.rot = -0.3 + 0.06 * Math.sin(t * 30); ffl = hits > 0 ? 0.45 * (1 - Math.min(1, ph * 2)) : 0;
        R.nm = hits % 2 ? 'punchR' : 'punchL'; var snap = hits > 0 && ph < 0.4 ? 1 - ph / 0.4 : 0; R.X -= tox * 10 * u * snap; R.Y -= toy * 10 * u * snap; R.ghosts = [[R.X + tox * 8 * u, R.Y + toy * 8 * u, hits % 2 ? 'punchL' : 'punchR'], [R.X - 7 * u, R.Y + 3 * u, R.nm]];
        if (st.scrTxt) { var kk = st.kick || 0; ffl = Math.max(ffl, 0.7 * kk); f.ox += -tox * 10 * u * kk; f.oy += -toy * 10 * u * kk; f.rot += (hits % 2 ? 1 : -1) * 0.07 * kk; sh = 2.4 * u * kk; R.ghosts.push([R.X + tox * 18 * u + 5 * u, R.Y + toy * 18 * u, hits % 2 ? 'punchL' : 'punchR'], [R.X - 15 * u, R.Y + 5 * u, hits % 2 ? 'punchL' : 'punchR']); /* the Stand-style echo */ }
        if (st.rh !== hits && hits > 0) { st.rh = hits; var hp = k.bkHand(F.r, L, R.nm, R.X, R.Y - R.lift); k.sparkBurst(st.parts, hp.x + k.rnd(-6, 6) * u, hp.y + k.rnd(-6, 6) * u, st.scrTxt ? 11 : 7, u, '255,230,160'); if (st.scrTxt) k.sparkBurst(st.parts, G.fx + k.rnd(-8, 8) * u, G.fy - h * k.rnd(0.35, 0.7) - air, 5, u, '255,246,220'); ev('dbl:hit:ryo:' + hits); dblMotor('ryo'); }
        R.after = function (xx) { xx.save(); xx.globalCompositeOperation = 'lighter'; xx.strokeStyle = 'rgba(255,220,170,.45)'; xx.lineWidth = 1.2; var h2 = k.bkHand(F.r, L, R.nm, R.X, R.Y - R.lift);
          for (var q = 0; q < 6; q++) { var qx = h2.x + k.rnd(-14, 14) * u, qy = h2.y + k.rnd(-14, 14) * u; xx.beginPath(); xx.moveTo(qx + tox * k.rnd(20, 50) * u, qy + toy * k.rnd(20, 50) * u); xx.lineTo(qx, qy); xx.stroke(); } xx.restore(); }; }
      else if ((p = seg(t, RB, RB + 0.35)) >= 0) { hits = N; R.X = nx; R.Y = ny; R.nm = 'final'; R.lift = air * 0.75 * (1 - 0.5 * k.ease(p)); sh = p < 0.4 ? 6 * u : 0; flash = p < 0.3 ? 0.5 * (1 - p / 0.3) : 0;
        if (!st.big) { st.big = 1; var fp = k.bkHand(F.r, L, 'final', R.X, R.Y - R.lift); k.sparkBurst(st.parts, fp.x, fp.y, 46, u); k.sparkBurst(st.parts, G.fx, G.fy - h * 0.5 - air, 20, u, '255,230,160'); } }
      else if ((p = seg(t, RB + 0.35, RB + 1.05)) >= 0) { var e3 = k.ease(Math.min(1, p * 1.6)); R.X = nx + (L.hx - nx) * e3; R.Y = ny + (L.hy - ny) * e3; R.nm = 'finish'; R.lift = air * 0.375 * (1 - e3) + h * 0.1 * Math.sin(e3 * Math.PI); if (e3 < 1) R.ghosts = [[nx + (L.hx - nx) * e3 * 0.7, ny + (L.hy - ny) * e3 * 0.7, 'finish']]; }
      else if (t >= RB + 1.05) R.nm = 'finish';
      // ---- the foe after his final punch: thrown a little higher and back, held up by her cuts, then slammed down ----
      var kb = t >= RB ? Math.min(1, (t - RB) * 6) : 0, up = t >= RB && t < AB ? air + h * 0.08 * kb : 0;
      if (t >= RB && t < AB) { f.oy = -up - 4 * u * Math.sin(t * 22); f.ox = -tox * 14 * u * kb + ta[0] * 8 * u * Math.min(1, Math.max(0, t - AP) * 2); f.rot = -0.3 * (1 - Math.min(1, (t - RB) * 2)) + 0.05 * Math.sin(t * 28); if (t < RB + 0.3) ffl = 0.9 * (1 - (t - RB) / 0.3); if (t < AP + 0.05) { f.rot += 0.1 * Math.sin((t - RB) * 18) * (1 - (t - RB) / STG); f.ox += 6 * u * Math.sin((t - RB) * 14); } /* the stagger beat */ }
      // ---- Aoi (drawFieldAoi hpc, re-timed: she runs in under him, jumps, cuts in the air, the knock-down cut) ----
      var ac = st.ah || 0;
      if ((p = seg(t, AR, AH)) >= 0) Object.assign(Q, runTo(p, La.hx, La.hy, ax, ay, t));
      else if ((p = seg(t, AH, AP)) >= 0) { Q.X = ax; Q.Y = ay; Q.nm = 'hop'; Q.lift = air * 0.75 * Math.sin(p * Math.PI / 2); Q.ghosts = [[ax, ay + h * 0.08, 'hop']]; }
      else if ((p = seg(t, AP, AB)) >= 0) { var l2 = t - AP, hj = Math.min(AN, Math.floor((l2 - 0.05) / APER) + 1), pj = ((l2 - 0.05) / APER) % 1; ac = Math.max(0, hj);
        Q.X = ax + k.rnd(-2, 2) * u; Q.Y = ay + k.rnd(-1.5, 1.5) * u; Q.lift = air * 0.75 + h * 0.08 * kb + 4 * u * Math.sin(t * 22); Q.nm = SL4[ac % 4]; if (ac > 0) ffl = Math.max(ffl, 0.35 * (1 - Math.min(1, pj * 2)));
        Q.ghosts = [[Q.X + 9 * u, Q.Y, SL4[(ac + 1) % 4]], [Q.X - 9 * u, Q.Y + 2 * u, SL4[(ac + 3) % 4]]];
        if (st.scrTxt) { var kq = st.kick || 0; ffl = Math.max(ffl, 0.65 * kq); f.ox += -ta[0] * 9 * u * kq + (ac % 2 ? 1 : -1) * 4 * u * kq; f.oy += -ta[1] * 9 * u * kq; f.rot += (ac % 2 ? 1 : -1) * 0.06 * kq; sh += 2 * u * kq; Q.ghosts.push([Q.X + 20 * u, Q.Y - 3 * u, SL4[(ac + 2) % 4]], [Q.X - 22 * u, Q.Y + 4 * u, SL4[ac % 4]]); }
        if (st.ah !== ac && ac > 0) { st.ah = ac; st.cuts = (st.cuts || []).concat([{ a: k.rnd(0, 6.28), r: k.rnd(0.2, 0.38) * h, l: st.scrTxt ? 0.3 : 0.22, ln: st.scrTxt ? ac % 2 : 0, col: k.ACOL.hpc }]).slice(-9); k.sparkBurst(st.parts, G.fx + k.rnd(-14, 14) * u, G.fy - h * 0.5 - up + k.rnd(-20, 20) * u, st.scrTxt ? 9 : 5, u, '235,255,245'); ev('dbl:hit:aoi:' + ac); dblMotor('aoi'); } }
      else if ((p = seg(t, AB, AB + 0.6)) >= 0) { ac = AN; Q.X = ax; Q.Y = ay; Q.nm = 'slashD'; Q.lift = (air * 0.75 + h * 0.08) * (1 - k.ease(Math.min(1, p * 2.2))); var dn = Math.min(1, p * 3.2);
        f.oy = -(air + h * 0.08) * (1 - dn) + h * 0.04 * dn; f.ox = -ta[0] * 18 * u * Math.min(1, p * 2); f.rot = 0.42 * k.ease(dn) * (ta[0] > 0 ? -1 : 1); f.tint = p < 0.3 ? 'rgba(230,255,240,.85)' : null; sh = p < 0.4 ? 6 * u : 0; flash = p < 0.25 ? 0.55 * (1 - p * 4) : 0;
        if (!st.big2) { st.big2 = 1; k.sparkBurst(st.parts, G.fx, G.fy - h * 0.5 - air * 0.8, 44, u, '230,255,240'); st.cuts = [{ a: -0.6, r: 0.42 * h, l: 0.5, big: 1, col: k.ACOL.hpc }]; } }
      else if ((p = seg(t, AB + 0.6, AB + 1.2)) >= 0) { ac = AN; var e5 = k.ease(Math.min(1, p * 1.5)); Q.X = ax + (La.hx - ax) * e5; Q.Y = ay + (La.hy - ay) * e5; Q.nm = 'hop'; Q.lift = h * 0.12 * Math.sin(e5 * Math.PI); f.oy = h * 0.04; f.ox = -ta[0] * 18 * u; f.rot = 0.42 * (ta[0] > 0 ? -1 : 1); }
      else if (t >= AB + 1.2) { ac = AN; var e6 = k.ease((t - AB - 1.2) / 0.25); f.oy = h * 0.04 * (1 - e6); f.ox = -ta[0] * 18 * u * (1 - e6); f.rot = 0.42 * (1 - e6) * (ta[0] > 0 ? -1 : 1); }
      if (ffl > 0 && !f.tint) f.tint = 'rgba(255,230,190,' + ffl + ')';
      R.d = R.Y; Q.d = Q.Y; hits = t >= AP + 0.05 ? N + ac : hits;
      paint(x, st, { F: F, u: u, A: A, sh: sh, fy: G.fy, foe: f, actors: [R, Q], fc: { x: G.fx + f.ox, y: G.fy - h * 0.5 + f.oy }, hits: hits, hc: hits >= 2 * N ? '#eafff6' : hits > N ? 'rgb(200,255,235)' : hits >= N ? '#ffe9a0' : '#ffb347', hcs: hits > N ? '#06261e' : '#2a0c00', flash: flash, key: R.nm + '/' + Q.nm }, dt);
      st.hits = hits; } };
})();

/* =============== Strategic: FINAL BELL =============== */
var FB_ = (function () { var C = 1.25, AB = C + 0.1 + 4 * 0.4, BU = 3.25; // Aoi: Five-Step Cut clock unchanged, AB = her 5th cut
  var SK = AB + GAP, TH = SK - 0.3, DR = TH - 0.55, GL = SK + 0.4, BI = GL + 0.6, RB = BI + 1.3, FI = RB + 0.55, D = FI + 0.8 + 0.15; // Ryo: the Detention Slip clock, started so the slip sticks 40 ms after her 5th cut
  return { kind: 'fb', name: 'Final Bell', D: D,
    beats: [['aoi stance', 0, 0.3], ['aoi blinks behind the foe', 0.3, 0.75], ['foe turns to face her', 0.75, C], ['aoi 5 cuts from the front', C, BU], ['aoi backs up (fades)', BU, BU + 0.55], ['aoi home', BU + 0.55, BU + 1.05],
      ['ryo sneaks in behind it', DR, TH], ['ryo slaps the slip', TH, SK], ['slip sticks', SK, GL], ['ryo glides back', GL, BI], ['bind (BOUND)', BI, RB], ['BANG: burst (blow 2)', RB, FI], ['ryo finish, foe turns back', FI, FI + 0.8], ['hold', FI + 0.8, D]],
    first: { a: AB, b: SK, what: 'Aoi 5th cut -> Ryo slip sticks' }, move: { who: 'ryo', t: DR },
    sound: function (snd) { var k = K();
      snd.at(0, ['pl_chg_aoi'], { gain: 0.6 }); snd.at(0.35, ['whoosh_c', 'whoosh'], { gain: 0.8 }); snd.at(0.85, ['step_concrete2'], { gain: 0.8 });
      for (var i = 0; i < 4; i++) { snd.at(C + 0.1 + i * 0.4, [k.SLASHES[i % 3]], { gain: 0.95 }); snd.at(C + 0.13 + i * 0.4, ['hit', 'hit_b'][i % 2], { gain: 0.7 }); if (i === 0) snd.at(C + 0.08, ['grunt_f_a'], { gain: 0.8 }); }
      snd.at(BU + 0.05, ['step_concrete3'], { gain: 0.6 });
      snd.at(DR + 0.1, ['whoosh_b', 'whoosh'], { gain: 0.5 }); snd.at(TH + 0.05, ['whoosh', 'whoosh_b'], { gain: 0.9 });
      snd.at(BI, ['fire', 'whoosh'], { gain: 0.55, dur: 0.7, fadeOut: 0.12 }); snd.at(BI, ['fin_scream_hfb', 'fin_scream'], { gain: 1.23, offset: 0, dur: 1.317, fadeOut: 0.02 }); },
    hits: [{ t: AB, k: 'aoi:cut5', who: 'aoi', dmg: DMG, kind: 'slash', snd: function (s, t) { s.now(t, ['slash_c', 'slash'], { gain: 1 }); s.now(t, ['grunt_f_b', 'pl_atk_aoi'], { gain: 1 }); s.now(t, ['hit_c', 'hit'], { gain: 1 }); } },
      { t: SK, k: 'ryo:stick', who: 'ryo', dmg: 0, snd: function (s, t) { s.now(t, ['hit_b', 'hit', 'fist'], { gain: 1 }); } },
      { t: RB, k: 'ryo:burst', who: 'ryo', dmg: DMG, kind: 'punch', snd: function (s, t) { s.now(t, ['fire_impact', 'boom'], { gain: 1 }); } }],
    draw: function (x, st, t, dt, F, G) { var k = K(), L = G.r, La = G.a, h = G.h, u = G.u, side = G.side, A = t < 0.25 ? t / 0.25 : t > D - 0.15 ? (D - t) / 0.15 : 1;
      var T = F.r.rect('foe'), tc = { x: T.left + T.width / 2, y: T.top + T.height * 0.5 }, sh2 = h * 0.2;
      var to = unit(L.hx, L.hy, G.fx, G.fy), tox = to[0], toy = to[1], dir = L.mir ? -1 : 1;
      var nx = side ? G.fx - dir * h * 0.42 : G.fx - h * 0.25, ny = side ? G.fy + h * 0.02 : G.fy + h * 0.16; // where Ryo slaps it on (DS)
      var bx = side ? G.fx + h * 0.3 : G.fx + h * 0.3, by = G.fy - h * 0.1; // behind the foe, off to her side (FSC)
      var R = { F: F.r, L: L, X: L.hx, Y: L.hy, nm: side ? 'stanceS' : 'stance', ghosts: [], gt: 'rgba(20,30,60,.7)' }, Q = { F: F.a, L: La, X: La.hx, Y: La.hy, nm: 'stance', ghosts: [], fa: 1 };
      var f = { ox: 0, oy: 0, rot: 0, tint: null, fmir: 0 }, sh = 0, flash = 0, fcol = null, p, slipAt = 0, inHand = 0, bound = 0, nm = function (a) { return side && (a === 'stance' || a === 'punch' || a === 'extend') ? a + 'S' : a; };
      // ---- Aoi: Five-Step Cut ----
      if ((p = seg(t, 0.3, 0.75)) >= 0) { Q.fa = 1 - k.ease(p * 1.6); if (p > 0.45) { Q.nm = 'fstance'; Q.X = bx; Q.Y = by; Q.fa = k.ease((p - 0.45) / 0.55); } }
      else if ((p = seg(t, 0.75, C)) >= 0) { Q.X = bx; Q.Y = by; Q.nm = 'fstance'; f.fmir = k.ease(p); }
      else if ((p = seg(t, C, BU)) >= 0) { f.fmir = 1; Q.X = bx; Q.Y = by; var lt = t - C, ci = Math.min(5, Math.floor((lt - 0.1) / 0.4) + 1), cp = ((lt - 0.1) / 0.4) % 1, hits = lt < 0.1 ? 0 : ci;
        Q.nm = cp < 0.3 ? 'fwind' : ['fcut1', 'fcut2', 'fcut3', 'fcut1', 'fcut3'][(hits - 1 + 5) % 5]; if (hits >= 5) Q.nm = 'fcut3';
        var kick = hits > 0 && cp < 0.35 ? 1 - cp / 0.35 : 0; f.ox = 7 * u * kick * Math.min(hits, 4) / 4; f.tint = kick > 0 ? 'rgba(220,235,255,' + 0.55 * kick + ')' : null; sh = kick * 3.2 * u;
        if (st.ah !== hits && hits > 0) { st.ah = hits; var a = [-0.5, 0.5, -1.1, 0.9, 0][(hits - 1) % 5]; st.cuts = [{ a: a, r: 0.38 * h, l: 0.32, ln: 1, big: hits >= 5, col: k.ACOL.fsc }]; k.sparkBurst(st.parts, G.fx, G.fy - h * 0.5, hits >= 5 ? 40 : 16, u, '210,235,255'); ev('dbl:hit:aoi:' + hits); dblMotor('aoi'); } }
      else if ((p = seg(t, BU, BU + 0.55)) >= 0) { f.fmir = 1; Q.nm = 'fback'; Q.X = bx + h * 0.22 * k.ease(p); Q.Y = by - h * 0.05 * k.ease(p); Q.fa = 1 - k.ease(Math.max(0, p - 0.5) * 2); }
      else if ((p = seg(t, BU + 0.55, BU + 1.05)) >= 0) { f.fmir = 1; Q.fa = k.ease(p); }
      else if (t >= BU + 1.05) f.fmir = 1;
      if (t >= 0.75 && t < 1.25) Q.d = Q.Y; Q.d = Q.Y; if (Q.nm === 'stance' && Q.fa === 0) Q.fa = 0;
      // ---- Ryo: Detention Slip, on the foe's back (it is facing Aoi) ----
      var tq;
      if ((p = seg(t, DR, TH)) >= 0) { var e = k.ease(Math.min(1, p / 0.8)); R.X = L.hx + (nx - L.hx) * e; R.Y = L.hy + (ny - L.hy) * e; R.nm = p < 0.8 ? (Math.floor(t * 14) % 2 ? 'run1' : 'run2') : 'charge';
        for (var g0 = 1; g0 <= 3; g0++) { var e2 = k.ease(Math.min(1, p / 0.8) - g0 * 0.1); if (p < 0.85) R.ghosts.push([L.hx + (nx - L.hx) * e2, L.hy + (ny - L.hy) * e2, R.nm]); } inHand = Math.min(1, p * 2); }
      else if ((p = seg(t, TH, SK)) >= 0) { R.X = nx; R.Y = ny; R.nm = nm('punch'); R.X -= tox * 8 * u * Math.sin(p * Math.PI); R.Y -= toy * 8 * u * Math.sin(p * Math.PI); inHand = 1; }
      else if ((p = seg(t, SK, GL)) >= 0) { R.X = nx; R.Y = ny; R.nm = nm('punch'); slipAt = 1; sh = Math.max(sh, 3 * u * (1 - p)); f.ox += -tox * 7 * u * (1 - p); f.oy += -toy * 7 * u * (1 - p); f.tint = 'rgba(220,240,255,' + 0.5 * (1 - p) + ')'; if (p < 0.3) { flash = 0.35 * (1 - p / 0.3); fcol = '220,240,255'; }
 }
      else if ((p = seg(t, GL, BI)) >= 0) { var e3 = k.ease(p); R.X = nx + (L.hx - nx) * e3; R.Y = ny + (L.hy - ny) * e3; R.nm = 'dodge'; slipAt = 1; bound = 0.3 * p;
        for (var g1 = 1; g1 <= 4; g1++) { var e4 = k.ease(p - g1 * 0.08); if (p < 0.95) R.ghosts.push([nx + (L.hx - nx) * e4, ny + (L.hy - ny) * e4, 'dodge']); } }
      else if ((p = seg(t, BI, RB)) >= 0) { var bang = (p - 0.72) / 0.28; R.nm = bang > 0 && bang < 0.55 ? nm('punch') : nm('extend'); slipAt = 1; bound = Math.min(1, p * 1.5); f.tint = 'rgba(150,200,255,' + (0.14 + 0.08 * Math.sin(t * 30)) + ')'; }
      else if ((p = seg(t, RB, FI)) >= 0) { R.nm = nm('extend'); slipAt = p < 0.25 ? 1 - p * 4 : 0; bound = p < 0.3 ? 1 : 0; sh = p < 0.5 ? 7 * u : 0; var kb = Math.min(1, p * 2); f.ox = -tox * 16 * u * kb; f.oy = -toy * 16 * u * kb; f.tint = 'rgba(235,245,255,' + 0.6 * (1 - p) + ')'; if (p < 0.25) { flash = 0.55 * (1 - p * 4); fcol = '235,245,255'; }
        if (!st.burst) { st.burst = 1; k.sparkBurst(st.parts, tc.x, tc.y, 46, u, '170,215,255'); k.sparkBurst(st.parts, tc.x, tc.y, 24, u); }
        R.after = function (xx) { if (p < 0.3) { var hb = k.bkHand(F.r, L, R.nm, R.X, R.Y); xx.save(); xx.globalCompositeOperation = 'lighter'; k.glow(xx, hb.x, hb.y, 14 * u, 0.8 * (1 - p / 0.3), '160,210,255'); xx.restore(); } }; }
      else if ((p = seg(t, FI, D)) >= 0) { R.nm = t - FI < 0.25 ? nm('extend') : 'finish'; var kb2 = t < FI + 0.8 ? 1 - k.ease((t - FI) / 0.8) : 0; f.ox = -tox * 16 * u * kb2; f.oy = -toy * 16 * u * kb2; tq = k.ease(Math.min(1, (t - FI) / 0.5)); f.fmir = 1 - tq; if (f.fmir <= 0) f.fmir = 0; f.tint = null; }
      if (t >= BI && t < FI + 0.25 && /extend/.test(R.nm)) R.fire = Math.min(53, Math.floor((t - BI) * 24));
      R.d = R.Y; Q.d = Q.Y;
      var hdR0 = k.bkHand(F.r, L, L.f.hand[L.f.names[R.nm]] ? R.nm : 'charge', R.X, R.Y);
      if (slipAt && T && !st.dsPin) st.dsPin = { dx: hdR0.x - (T.left + T.width / 2), dy: hdR0.y - T.top };
      var pinX = (st.dsPin && T) ? T.left + T.width / 2 + st.dsPin.dx + f.ox : tc.x + f.ox;
      var pinY = (st.dsPin && T) ? T.top + st.dsPin.dy + f.oy : tc.y + f.oy;
      if (slipAt && t >= SK && t < GL) R.before = function (xx) { k.slip(xx, pinX, pinY, sh2 * 0.8 * (1 + 0.25 * (1 - (t - SK) / 0.4)), 0.12 * dir, slipAt, 1); };
      if (t >= SK && t < GL && !st.stuck) { st.stuck = 1; k.sparkBurst(st.parts, pinX, pinY, 18, u, '200,230,255'); ev('dbl:hit:ryo:stick'); dblMotor('ryo'); }
      if (inHand > 0) { var hdR = R; R.after = function (xx) { var hd = k.bkHand(F.r, L, L.f.hand[L.f.names[hdR.nm]] ? hdR.nm : 'charge', hdR.X, hdR.Y); k.slip(xx, hd.x, hd.y - sh2 * 0.15, sh2 * Math.min(1, inHand * 1.3), (-0.25 + 0.08 * Math.sin(t * 6)) * dir, Math.min(1, inHand * 2), inHand); }; }
      var fx0 = f.ox, fy0 = f.oy, ring = function (front) { return function (xx) { if (bound <= 0) return; xx.save(); xx.globalCompositeOperation = 'lighter'; var fh = T.height * 0.9, gy = T.top + T.height + fy0;
        for (var r = 0; r < 3; r++) { var rad = fh * (0.75 - 0.35 * bound) * (1 + r * 0.22) + (front ? 0 : 4 * u * Math.sin(t * 20 + r)); xx.strokeStyle = 'rgba(' + (front ? '170,215,255,' + (0.75 - r * 0.2) : '140,200,255,' + (0.7 - r * 0.18)) + ')'; xx.globalAlpha = bound * A; xx.lineWidth = Math.max(1, ((front ? 2 : 2.4) - r * (front ? 0.4 : 0.5)) * u);
          xx.beginPath(); if (front) xx.ellipse(tc.x + fx0, gy - fh * (0.25 + 0.25 * r), rad * 0.42, rad * 0.12, 0.2 * Math.sin(t * 3 + r), t * 2 + r, t * 2 + r + 3.4); else xx.ellipse(tc.x + fx0, gy - fh * 0.5, rad * 0.55, rad * 0.16, 0, 0, 6.2832); xx.stroke(); } xx.restore();
        if (!front && Math.random() < 0.5 * bound) st.parts.push({ x: tc.x + k.rnd(-0.3, 0.3) * h * 0.5, y: tc.y + k.rnd(-0.4, 0.5) * h, vx: k.rnd(-20, 20) * u, vy: k.rnd(-90, -30) * u, l: k.rnd(0.3, 0.7), a: 0, f: 2, c: '160,210,255' }); }; };
      var slipD = function (xx) { if (slipAt && !(t >= SK && t < GL)) k.slip(xx, pinX, pinY, sh2 * 0.8, 0.12 * dir, slipAt, t >= BI && t < RB ? 0.6 + 0.4 * Math.sin(t * 25) : 1); };
      var post = [function (xx) { if (t >= BI && t < FI && A > 0) { var pb = t < RB ? (t - BI) / 1.3 : (t - RB) / 0.55; xx.save(); xx.globalAlpha = A * (t >= RB ? 1 - pb : Math.min(1, pb * 3)); xx.font = 'italic 900 ' + Math.round(Math.min(40, st.W * 0.09)) + 'px system-ui,sans-serif'; xx.textAlign = 'right'; xx.lineWidth = 4; xx.strokeStyle = '#081a33'; var tx = st.W - 18, ty = Math.max(90, st.H * 0.2); xx.strokeText('BOUND', tx, ty); xx.fillStyle = '#bfe2ff'; xx.fillText('BOUND', tx, ty); xx.restore(); } }];
      var hits = st.ah && t < BI ? st.ah : 0;
      paint(x, st, { F: F, u: u, A: A, sh: sh, fy: G.fy, foe: f, actors: [R, Q], fc: { x: G.fx, y: G.fy - h * 0.5 }, under: [ring(false)], over: [ring(true), slipD], post: post, hits: hits, hc: hits >= 5 ? '#eef6ff' : 'rgb(190,225,255)', hcs: '#081a33', flash: flash, fcol: fcol, key: R.nm + '/' + Q.nm }, dt); } };
})();

/* =============== Fierce: BURN THE LINE ===============
 * Ryo's charge and burst stay on his home spot while Aoi cuts. Her last hit starts
 * the hop. The sideways lerp finishes at 9% of that 0.65 s hop (59 ms). The teleport
 * is the v2 flash at 3.60, placed just after she is parked clear, so the clock does
 * not grow. Wind-up, contact and the slide then follow on the same v2 clock. */
var BL_ = (function () {
  var FS = root.FIN.stages.fff, N = 10, CLEAR = 1.45, TELE = 3.60, HOP_CLEAR = 0.09 * 0.65;
  function at(n) { var a = 0; for (var i = 0; i < FS.length; i++) { if (FS[i][0] === n) return a; a += FS[i][1]; } return a; }
  function sum() { var a = 0; for (var i = 0; i < FS.length; i++) a += FS[i][1]; return a; }
  var HIT = at('skid'), END = sum(), AF0 = 0.9, AB0 = AF0 + 1.7;
  var AB = TELE - (HOP_CLEAR + 0.025), SHIFT = AB - AB0, AF = AF0 + SHIFT, D = END;
  return { kind: 'bl', name: 'Burn the Line', D: D, clear: CLEAR, shift: SHIFT,
    beats: [['ryo charge and burst', 0.30, TELE], ['aoi stance', SHIFT, SHIFT + 0.3], ['aoi running in', SHIFT + 0.3, AF], ['aoi running cut + 9 cuts', AF, AB], ['aoi last hit then hop clear', AB, AB + HOP_CLEAR], ['ryo teleport', TELE, TELE + 0.18], ['ryo contact', HIT, HIT], ['ryo slide', 4.62, END]],
    first: { a: AB, b: TELE, what: 'Aoi last hit, she clears, teleport as she arrives' }, move: { who: 'ryo', t: 0 },
    sound: function (snd) {
      var k = K();
      snd.at(SHIFT, ['grunt_f_b'], { gain: 0.7 });
      for (var i = 0; i < 4; i++) snd.at(SHIFT + 0.3 + i * 0.13, 'step_concrete' + (1 + (i % 4)), { gain: 0.8 });
      snd.at(AF, ['slash_b', 'slash'], { gain: 1 }); snd.at(AF + 0.02, ['pl_atk_aoi'], { gain: 0.9 });
      for (var j = 1; j < N; j++) { snd.at(AF + j * 1.5 / N, [k.SLASHES[j % 3]], { gain: 0.6 }); snd.at(AF + j * 1.5 / N + 0.02, ['hit', 'hit_b', 'hit_c'][j % 3], { gain: 0.45 }); }
      snd.at(AB + 0.03, ['whoosh_b', 'whoosh'], { gain: 0.7 });
      if (root.FIN && root.FIN.fffCues) root.FIN.fffCues(snd, 0);
    },
    hits: [{ t: AB, k: 'aoi:bounce', who: 'aoi', dmg: DMG, kind: 'slash', snd: function (s, t) { s.now(t, ['slash_c', 'slash'], { gain: 1 }); s.now(t, ['grunt_f_a', 'pl_atk_aoi'], { gain: 1 }); s.now(t, ['hit_c', 'hit'], { gain: 1 }); } },
      { t: HIT, k: 'ryo:contact', who: 'ryo', dmg: DMG, kind: 'punch', snd: function () {} }],
    draw: function (x, st, t, dt, F, G) { var k = K(), L = G.r, La = G.a, h = G.h, u = G.u, side = G.side, A = t < 0.25 ? t / 0.25 : t > D - 0.2 ? (D - t) / 0.2 : 1, p;
      var T = F.r.rect('foe'), ax = side ? G.fx - h * 0.42 : G.fx + h * 0.25, ay = side ? G.fy + h * 0.3 : G.fy + h * 0.16, ta = unit(ax, ay, G.fx, G.fy);
      var clearX = Math.min(st.W - h * 0.55, Math.max(ax + h * 0.95, La.hx + h * CLEAR));
      var clearY = ay + h * 0.42;
      var Q = { F: F.a, L: La, X: La.hx, Y: La.hy, nm: 'stance', ghosts: [], gt: 'rgba(255,190,150,.55)' }, f = { ox: 0, oy: 0, rot: 0, tint: null, fmir: 0 }, sh = 0, flash = 0, hits = 0, ffl = 0;
      if ((p = seg(t, SHIFT + 0.3, AF)) >= 0) Object.assign(Q, runTo(p, La.hx, La.hy, ax, ay, t));
      else if ((p = seg(t, AF, AB)) >= 0) { var lt = t - AF, per = 1.5 / N, hj = Math.min(N, Math.floor(lt / per) + 1), pj = (lt / per) % 1; hits = hj; Q.X = ax + k.rnd(-1.5, 1.5) * u; Q.Y = ay;
        Q.nm = hits === 1 ? 'slashH' : SL4[hits % 4]; var k2 = pj < 0.4 ? 1 - pj / 0.4 : 0; Q.X -= ta[0] * 9 * u * k2; Q.Y -= ta[1] * 9 * u * k2; f.ox = -ta[0] * 6 * u * k2; f.oy = -ta[1] * 6 * u * k2; ffl = 0.45 * k2; sh = 2 * u * k2; Q.ghosts = [[Q.X + ta[0] * 14 * u, Q.Y + ta[1] * 14 * u, 'run2']];
        if (st.ah !== hits) { st.ah = hits; st.cuts = (st.cuts || []).concat([{ a: k.rnd(-1.2, 1.2) + (hits % 2 ? Math.PI : 0), r: k.rnd(0.26, 0.36) * h, l: 0.3, ln: hits === 1, col: k.ACOL.rfg }]).slice(-4); k.sparkBurst(st.parts, G.fx + k.rnd(-10, 10) * u, G.fy - h * 0.5 + k.rnd(-14, 14) * u, 10, u, '255,210,170'); ev('dbl:hit:aoi:' + hits); dblMotor('aoi'); } }
      else if ((p = seg(t, AB, AB + 0.65)) >= 0) { hits = N; var eX = Math.min(1, p / 0.09), eY = k.ease(p); Q.X = ax + (clearX - ax) * eX; Q.Y = ay + (clearY - ay) * eY; Q.nm = 'hop'; Q.lift = h * 0.18 * Math.sin(Math.min(1, eX) * Math.PI); var kq = Math.min(1, p * 3); f.ox = -ta[0] * 16 * u * kq; f.oy = -ta[1] * 16 * u * kq; f.rot = -0.1; ffl = p < 0.25 ? 0.8 : 0; sh = p < 0.3 ? 4 * u : 0;
        if (!st.big) { st.big = 1; k.sparkBurst(st.parts, G.fx, G.fy - h * 0.5, 40, u, '255,220,180'); st.cuts = [{ a: 2.5, r: 0.44 * h, l: 0.45, big: 1, col: k.ACOL.rfg }]; } }
      else if (t >= AB + 0.65) { hits = 0; Q.X = clearX; Q.Y = clearY; Q.nm = 'stance'; }
      var aoiKb = t >= AB ? Math.max(0, 1 - Math.max(0, t - AB - 0.2) / 0.6) : 1; if (t >= AB) { f.ox *= aoiKb; f.oy *= aoiKb; }
      var R = { F: F.r, L: L, X: L.hx, Y: L.hy, nm: 'stance', fa: 0, ghosts: [], d: 1e9 };
      R.after = function (xx) { if (root.FIN && root.FIN.fffDraw) root.FIN.fffDraw(xx, st, t, dt, F.r, L); };
      Q.d = Q.Y;
      paint(x, st, { F: F, u: u, A: A, sh: sh, fy: G.fy, foe: f, actors: [R, Q], fc: { x: G.fx, y: G.fy - h * 0.5 }, hits: hits, hc: hits >= N ? '#fff1e6' : 'rgb(255,190,150)', hcs: '#2a0c00', flash: flash, key: 'fff/' + Q.nm }, dt); } };
})();


var MOVES = { st: ST_, fb: FB_, bl: BL_ };
/* ---- the runner: one clock for both performers, every hit fires on the frame it shows (sound + board hit together) ---- */
var CUR = null;
function release() { if (!CUR || !CUR.cv) return; var cv = CUR.cv, PV = CUR.pv; try { var x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); } catch (e) {} if (PV && PV.end) PV.end(); ev('dbl:release:' + (CUR.kind || '')); CUR = null; }
/* v6.5.59 partner-double showpiece. CAMS: TF = the last blow; seg = [who, from, to, zoom] windows where the camera pushes in on that performer (the next window whips across: the weights cross-fade over 0.2 s). */
var CAMS = { st: { TF: ST_.AB, nosplit: 1, cap: 1, seg: [['r', ST_.RS - 0.2, ST_.RB + 0.1, 1.9, 0.38], ['f', ST_.RB + 0.1, ST_.AP - 0.2, 1.45], ['a', ST_.AP - 0.4, ST_.AB - 0.3, 1.9, 0.38]] }, fb: { TF: 5.29, seg: [['a', 1.3, 2.4, 1.6], ['r', 2.3, 3.2, 1.7]] }, bl: { fly: [3.6, 4.47], TF: 4.47, seg: [['a', 1.3, 3.55, 1.6], ['r', 3.45, 4.0, 1.7]] } };
function sm01(u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }
function who2(st, F, who) { var a = st.act || []; for (var i = 0; i < a.length; i++) if (a[i].F === (who === 'r' ? F.r : F.a)) return a[i]; return null; }
function showDraw(x, st, M, t, dt, F, G, ts, CM, TF, FZ) {
  var W = st.W, H = st.H, h = G.h, foe = { x: G.fx, y: G.fy - h * 0.5 };
  function pos(who) { var p = who2(st, F, who), q = p ? { x: p.X, y: p.Y - h * 0.45 } : foe; if (who === 'r' && CM.fly && t >= CM.fly[0]) { var u = sm01((t - CM.fly[0]) / (CM.fly[1] - CM.fly[0])); q = { x: q.x + (foe.x - q.x) * u, y: q.y + (foe.y - q.y) * u }; } return q; } /* Burn the Line: Ryo's teleport and slide are drawn by the fire-fist routine, not at his stance spot, so the camera follows the slide */
  function tr(c, z, k, sx, sy) { x.translate(c.x + (sx - c.x) * 0.7 * k, c.y + (sy - c.y) * 0.7 * k); x.scale(z, z); x.translate(-c.x, -c.y); }
  var split = !CM.nosplit && !st.tfw && t >= TF - 0.45 && t < TF - 0.30;
  if (split) { /* the screen splits for a beat: Ryo left, Aoi right, both mid-move */
    var wp = Math.min(1, (t - (TF - 0.45)) / 0.05) * W / 2;
    [['r', 0], ['a', 1]].forEach(function (q) { var i = q[1]; x.save(); x.beginPath(); if (i) x.rect(W - wp, 0, wp, H); else x.rect(0, 0, wp, H); x.clip(); x.translate(i ? W * 0.75 - W / 2 : W * 0.25 - W / 2, 0); x.translate(W / 2, H * 0.45); x.scale(1.7, 1.7); x.translate(-pos(q[0]).x, -pos(q[0]).y); x.translate(0, 0);
      M.draw(x, st, t, i ? 0 : dt, F, G); x.restore(); });
    x.save(); x.fillStyle = 'rgba(255,150,40,.10)'; x.fillRect(0, 0, W / 2, H); x.fillStyle = 'rgba(60,220,240,.10)'; x.fillRect(W / 2, 0, W / 2, H); x.fillStyle = 'rgba(255,250,240,.95)'; x.fillRect(W / 2 - 1.5, 0, 3, H); x.restore(); return; }
  var fx = 0, fy = 0, wsum = 0, zs = 0; CM.seg.forEach(function (s) { var e = sm01((t - (s[1] - 0.2)) / 0.2) * sm01((s[2] + 0.2 - t) / 0.2); if (e > 0) { var p = pos(s[0]); if (s[4] != null) p = { x: p.x * (1 - s[4]) + foe.x * s[4], y: p.y * (1 - s[4]) + foe.y * s[4] }; fx += p.x * e; fy += p.y * e; wsum += e; zs += (s[3] - 1) * e; } });
  var c = wsum > 0 ? { x: fx / wsum, y: fy / wsum } : foe, z = 1 + Math.min(CM.cap ? 0.95 : 0.75, zs) + 0.05 * (st.kick || 0) * (wsum > 0 ? 1 : 0), k = wsum > 0 ? Math.min(1, wsum) : 0, kf = 0, since = st.tfw ? ts - st.tfw : -1;
  if (!st.tfw) kf = sm01((t - (TF - 0.30)) / 0.30); else kf = since < FZ * 1000 + 120 ? 1 : 1 - sm01((since - FZ * 1000 - 120) / 260);
  if (kf > 0) { c = { x: c.x + (foe.x - c.x) * kf, y: c.y + (foe.y - c.y) * kf }; z = z + (2.4 - z) * kf; k = k + (1 - k) * kf; }
  x.save(); if (z > 1.001) tr(c, z, Math.max(k, 0.6), W / 2, H * 0.42);
  M.draw(x, st, t, dt, F, G);
  if (st.tfw) { var e = since / 1000, u = G.u || 1; if (!st.burst) { st.burst = 1; var kk = K(); kk.sparkBurst(st.parts, foe.x, foe.y, 40, u, '255,150,40'); kk.sparkBurst(st.parts, foe.x, foe.y, 40, u, '120,240,255'); }
    x.save(); x.globalCompositeOperation = 'lighter'; [['255,150,40', 1], ['110,240,255', 0.72]].forEach(function (q) { var r2 = h * (0.12 + 0.75 * Math.min(1, e * 3) * q[1]) * (1 + 0.4 * (q[1] < 1)); x.strokeStyle = 'rgba(' + q[0] + ',' + Math.max(0, 0.9 - e * 1.4) + ')'; x.lineWidth = Math.max(2, 10 * u * Math.max(0.1, 1 - e * 2.2)); x.beginPath(); x.arc(foe.x, foe.y, r2, 0, 6.283); x.stroke(); });
    var g = x.createRadialGradient(foe.x, foe.y, 0, foe.x, foe.y, h * 0.5); g.addColorStop(0, 'rgba(255,245,230,' + Math.max(0, 0.9 - e * 2) * (root.FIN_HURT ? 0.45 : 1) + ')'); g.addColorStop(0.45, 'rgba(255,150,40,' + Math.max(0, 0.4 - e) + ')'); g.addColorStop(1, 'rgba(60,220,240,0)'); x.fillStyle = g; x.beginPath(); x.arc(foe.x, foe.y, h * 0.5, 0, 6.283); x.fill(); x.restore(); }
  x.restore();
  if (st.tfw && since < 120) { x.fillStyle = root.FIN_HURT ? 'rgba(255,190,170,' + 0.3 * (1 - since / 120) + ')' : 'rgba(255,248,230,' + 0.8 * (1 - since / 120) + ')'; x.fillRect(0, 0, W, H); }
}
/* v6.5.59 Spring Tide: the rush director. Ryo's 100 punches ramp up in speed, Aoi's 150 cuts ramp up after the stagger; every hit has a short hitstop and a kick; warp() keeps the pre-scheduled sounds on the hits. */
function mkStDir(M, TF, FZ) {
  var hits = [], hs = [], i, WN = [[M.RS, M.RB, 0.55, 1.9], [M.AP, TF - 0.3, 0.55, 2.0], [TF - 0.3, TF, 0.5, 0.5]];
  for (i = 0; i < M.N; i++) { hits.push(M.RS + 0.1 + i * M.PER); hs.push(i < 15 ? 0.04 : i < 40 ? 0.02 : 0); }
  for (i = 0; i < M.AN; i++) { hits.push(M.AP + 0.05 + i * M.APER); hs.push(i < 20 ? 0.035 : i < 50 ? 0.02 : 0); }
  function rate(t) { if (t >= TF) return 1; for (var j = 0; j < WN.length; j++) { var w = WN[j]; if (t >= w[0] && t < w[1]) return w[2] + (w[3] - w[2]) * (t - w[0]) / (w[1] - w[0]); } return 1; }
  var STEP = 0.004, E = [0], n = Math.ceil(M.D / STEP) + 2; for (i = 0; i < n; i++) E.push(E[i] + (1 / rate(i * STEP + STEP / 2) - 1) * STEP);
  function warp(t) { var q = Math.max(0, t) / STEP, k = Math.min(n - 1, Math.floor(q)), ex = E[k] + (E[k + 1] - E[k]) * (q - k), h = 0; for (var j = 0; j < hits.length && hits[j] < t; j++) h += hs[j]; return t + ex + h + (t > TF ? FZ : 0); }
  return { hits: hits, hs: hs, rate: rate, warp: warp };
}
function play(kind, opt) {
  opt = opt || {}; var M = MOVES[kind], UI = root.FFF_UI, PV = UI && UI.pv, k = K(); if (!M || !PV || !k) return null; stop();
  var cv = document.querySelector('#cutCv'), Fr = PV.field(0), Fa = PV.field(0, 'aoi_back'), sp = opt.speed || 1, done = false, start = 0, last = 0, fn = 0, lastTs = 0, pr, res;
  pr = new Promise(function (r) { res = r; }); PV.begin(); if (opt.hp) PV.hp(opt.hp);
  var dpr = Math.min(2, root.devicePixelRatio || 1), W = cv.clientWidth || 360, H = cv.clientHeight || 640; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); var x = cv.getContext('2d');
  var st = { W: W, H: H, dpr: dpr, parts: [], cuts: [] }, snd = new k.Snd(sp);
  /* v6.5.59 showpiece: tag-in camera, split-screen beat, slow-motion final blow, long freeze, fire + cyan burst. The windows stretch the clock, so every cue after them is moved out by the same amount. */
  var CM = CAMS[kind], SHOW = !!(CM && root.cuDblOK && root.cuDblOK() && opt.hold == null), TF = CM ? Math.max.apply(null, M.hits.map(function (h) { return h.t; })) : 0, FZ = 0.28, WIN = [[TF - 0.45, TF - 0.30, 0.5], [TF - 0.30, TF, 0.5]];
  var RUSH = kind === 'st' && SHOW ? mkStDir(M, TF, FZ) : null; if (RUSH) { st.scrTxt = 1; WIN = []; }
  function wall(t) { if (RUSH) return RUSH.warp(t); if (!SHOW) return t; var e = 0; WIN.forEach(function (w) { e += Math.max(0, Math.min(t, w[1]) - w[0]) * (1 / w[2] - 1); }); return t + e + (t >= TF ? FZ * sp : 0); }
  if (SHOW) { var oat = snd.at; snd.at = function (t, n, o) { if (RUSH && o && o.dur) { o = Object.assign({}, o, { dur: wall(t + o.dur) - wall(t) }); } return oat.call(snd, wall(t), n, o); }; }
  M.sound(snd);
  var log = DBL.log = { kind: kind, name: M.name, total: +M.D.toFixed(3), speed: sp, gap: GAP, first: M.first, move: M.move, beats: M.beats.map(function (b) { return [b[0], +b[1].toFixed(3), +b[2].toFixed(3)]; }), hits: [], sched: snd.sched, frames: 0 };
  var hits = M.hits.map(function (h) { return Object.assign({ done: false }, h); });
  PV.name(M.name); ev('dbl:start:' + kind);
  function HIT(h) { return opt.hit ? opt.hit(h.who, h.kind, h.k) : PV.hit(h.dmg, h.kind); } // v4.25: in a card battle the board's own hit (engine damage) lands here
  function fire(h, t) { h.done = true; if (CM && h.t === TF && root.cuHurtHold && h.dmg) root.cuHurtHold(1, 560); if (SHOW && h.t === TF && !st.tfw) { st.tfw = lastTs; ev('dbl:cam:final'); } var e = { k: h.k, who: h.who, at: +h.t.toFixed(3), t: +t.toFixed(3), frame: fn, dmg: h.dmg }; e.sndFrame = fn; h.snd(snd, t); if (h.dmg) { HIT(h); e.dmgFrame = fn; } e.ms = +(root.performance.now()).toFixed(1); log.hits.push(e); ev('dbl:blow:' + h.k); }
  function end(sk) { if (done) return; done = true; if (st.mus === 1) { st.mus = 2; root.cuMusic(false); } if (sk) { snd.stop(); hits.forEach(function (h) { if (!h.done && h.dmg) { h.done = true; HIT(h); } }); }
    if (opt.keep && !sk) { ev('dbl:keep:' + kind); CUR = { cv: cv, pv: PV, kind: kind }; res({ skipped: false, kept: 1 }); return; }
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); PV.end(); ev('dbl:end:' + kind + (sk ? ':skipped' : '')); CUR = null; res({ skipped: !!sk }); }
  function frame(ts) { if (done) return; if (!start) start = last = ts; fn++; log.frames = fn; lastTs = ts;
    if (SHOW && st.tfw && ts < st.tfw + FZ * 1000) { start += ts - last; last = ts; root.requestAnimationFrame(frame); return; } /* the long freeze at the peak: the last frame stays up */
    if (RUSH && ts < (st.fz || 0)) { start += ts - last; last = ts; root.requestAnimationFrame(frame); return; } /* the per-hit hitstop */
    var rr = 1; if (RUSH && st.t != null && !st.tfw) { rr = RUSH.rate(st.t); start += (ts - last) * (1 - rr); } else if (SHOW && st.t != null && !st.tfw && st.t >= TF - 0.45) { rr = 0.5; start += (ts - last) * 0.5; }
    var t = (ts - start) / 1000 * sp, dt = Math.min(0.05, (ts - last) / 1000) * sp * rr; last = ts; st.t = t;
    if (opt.hold != null) t = st.t = opt.hold; // stills: freeze the clock
    if (RUSH) { if (st.di == null) st.di = 0; while (st.di < RUSH.hits.length && RUSH.hits[st.di] <= t) { if (t - RUSH.hits[st.di] < 0.2) { st.kickT = ts; if (RUSH.hs[st.di] > 0) st.fz = ts + RUSH.hs[st.di] * 1000; } st.di++; } st.kick = Math.max(0, 1 - (ts - (st.kickT || -1e9)) / 120); }
    if (SHOW && !st.mus && t >= TF - (RUSH ? 0.3 : 0.45)) { st.mus = 1; root.cuMusic(true); ev('dbl:cam:split'); }
    if (SHOW && st.mus === 1 && st.tfw && ts > st.tfw + FZ * 1000 + 380) { st.mus = 2; root.cuMusic(false); }
    if (t >= M.D) { end(false); return; }
    hits.forEach(function (h) { if (!h.done && t >= h.t) fire(h, t); });
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H);
    var G = lays(Fr, Fa); if (t > 0.35 && t - dt <= 0.35) PV.name(M.name);
    try { if (SHOW) showDraw(x, st, M, t, dt, { r: Fr, a: Fa }, G, ts, CM, TF, FZ); else M.draw(x, st, t, dt, { r: Fr, a: Fa }, G); } catch (e) { ev('dbl:err:' + (e && e.message)); if (root.console) console.error(e); }
    root.requestAnimationFrame(frame); }
  var bk = [Fr.back && Fr.back.ready ? Fr.back.ready() : null, Fa.back && Fa.back.ready ? Fa.back.ready() : null];
  Promise.all(bk).then(function () { root.requestAnimationFrame(frame); });
  CUR = { kind: kind, stop: function () { end(true); } };
  return { promise: pr, dur: M.D };
}
function stop() { if (CUR) CUR.stop(); }
var DBL = root.DBL = { play: play, stop: stop, release: release, moves: MOVES, GAP: GAP, DMG: DMG, log: null };

