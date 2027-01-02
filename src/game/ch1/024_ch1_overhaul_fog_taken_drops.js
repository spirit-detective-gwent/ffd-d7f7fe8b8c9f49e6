/*OWFOG_BEGIN*/
/* sun3-overworld-dread perf: the fog banks were redrawn into the big ground canvas (#wfxg, ~1 Mpx) every frame; at 4x CPU that canvas was ~5 fps of the East Campus walk.
 * The banks are now plain DOM layers (#wfxf > i): the same soft bank bitmap, moved with transform + opacity only (compositor, no raster, no upload). Same sizes, speeds, alphas and
 * recycling as the canvas loop it replaces; the canvas now only holds the puddle ripples (and is hidden when there are none). */
function owFogTick(X, v, sim, fa) {
  var M = 80, i, host = X.ff;
  if (!host) { var sp = document.getElementById('wsp'); if (!sp) return; host = X.ff = document.createElement('div'); host.id = 'wfxf'; host.setAttribute('aria-hidden', 'true'); sp.parentNode.insertBefore(host, sp); X.fu = X.fog.toDataURL('image/png'); X.fe = []; }
  var n = X.fogs.length, wr; X.fdt = (X.fdt || 0) + sim; wr = X.fdt >= 0.05 || X.fn !== n || X.fkey !== X.key; /* the DOM is written at 20 Hz (the banks drift 6-12 px/s: 0.6 px a step, soft); the motion itself is stepped every frame */
  for (i = 0; i < n; i++) {
    var f = X.fogs[i]; f.x += f.vx * sim;
    if (f.x + f.w < v.x - M || f.x > v.x + v.w + 400 || f.y > v.y + v.h + M || f.y + f.h < v.y - M) { wfxFog(f, v, false); X.fdt = 1; wr = true; }
    if (!wr) continue;
    var e = X.fe[i];
    if (!e) { e = X.fe[i] = document.createElement('i'); e.style.backgroundImage = 'url(' + X.fu + ')'; host.appendChild(e); }
    if (e._w !== f.w || e._h !== f.h) { e._w = f.w; e._h = f.h; e.style.width = f.w.toFixed(1) + 'px'; e.style.height = f.h.toFixed(1) + 'px'; }
    e.style.transform = 'translate(' + f.x.toFixed(1) + 'px,' + f.y.toFixed(1) + 'px)';
    e.style.opacity = (f.a * fa * (0.8 + 0.2 * Math.sin(X.t * 0.3 + i))).toFixed(3);
    if (e._d) { e._d = 0; e.style.display = ''; }
  }
  if (wr) { X.fdt = 0; X.fn = n; X.fkey = X.key; }
  for (i = n; i < X.fe.length; i++) if (!X.fe[i]._d) { X.fe[i]._d = 1; X.fe[i].style.display = 'none'; }
}
/*OWFOG_END*/

/* ===== CH1 OVERHAUL ITEM 2 (4-Beat Painted Taken Cutscene) & ITEM 3 (Rolling Smog Walls, 2-Part Gym Smog Combo, 12 Outdoor Drag-Off Events) ===== */
var HINA_TAKEN_BEATS = [
  { kind: 'drag', img: 'assets/ch1-scenes/taken_hina_v2_b1_drag.webp', who: 'LIBRARY HALLWAY', txt: 'Nishino Hina fights every step—her ribbon and notebook scatter across the floor as two hollow students haul her into the haze.', ms: 4800 },
  { kind: 'mizuno', boss: 'mizuno', img: 'assets/ch1-scenes/taken_hina_v2_b2_mizuno.webp', who: 'MIZUNO SHO', txt: '“Nishino, Hina. Checked off.”', ms: 4800 },
  { kind: 'drain', img: 'assets/ch1-scenes/taken_hina_v2_b3_drain.webp', who: 'GYM MAIN COURT', txt: 'Inside the gym, Gōki’s grip pulls the light straight out of her—until nothing is left to fight back.', ms: 4800 },
  { kind: 'collapsed', img: 'assets/ch1-scenes/taken_hina_v2_b4_collapsed.webp', who: 'GYM FLOOR', txt: 'She collapses onto the varnished boards and does not move again.', ms: 4200 },
  { pa: 1, who: '◉ SCHOOL PA · GŌKI DAIMON', txt: '“Another one brought home.”', ms: 2600 }
];
var _takenCur = null;

/* CH1_24_TAKEN_AND_DROPS_BEGIN */
var CH1_DROP_TABLE = [{"key":"hina","rollId":"hina","wing":"lib","room":"peri","at":[560,520],"loc":"LIBRARY HALLWAY","boss":"mizuno","name":"Nishino Hina","label":"red hair ribbon","asset":"assets/ch1-items/drop_hina.webp","w":11.73,"h":11.73},{"key":"rin","rollId":"s_pony","wing":"lib","room":"ante","at":[608,318],"loc":"LIBRARY ANTEROOM","boss":"mizuno","name":"Ueda Rin","label":"open book","asset":"assets/ch1-items/drop_rin.webp","w":11.73,"h":11.73},{"key":"sota","rollId":"s_boy","wing":"lib","room":"ante","at":[696,628],"loc":"LIBRARY ANTEROOM","boss":"mizuno","name":"Arai Sota","label":"handheld game console","asset":"assets/ch1-items/drop_sota.webp","w":11.73,"h":11.73},{"key":"mio","rollId":"s_mio","wing":"lib","room":"ante","at":[443,480],"loc":"LIBRARY ANTEROOM","boss":"mizuno","name":"Takeda Mio","label":"stack of books","asset":"assets/ch1-items/drop_mio.webp","w":11.73,"h":11.73},{"key":"iori","rollId":"iori","wing":"art","room":"lobby","at":[600,240],"loc":"ART WING GALLERY","boss":"mai","name":"Watanabe Iori","label":"purple sketchbook","asset":"assets/ch1-items/drop_iori.webp","w":11.73,"h":11.73},{"key":"daichi","rollId":"daichi","wing":"art","room":"clay","at":[470,460],"loc":"CERAMICS STUDIO","boss":"mai","name":"Hayashi Daichi","label":"paintbrush","asset":"assets/ch1-items/drop_daichi.webp","w":11.73,"h":11.73},{"key":"art_stu","rollId":"art_stu","wing":"art","room":"print","at":[540,420],"loc":"PRINT STUDIO","boss":"mai","name":"Fujii Kaito","label":"stack of papers","asset":"assets/ch1-items/drop_art_stu.webp","w":11.73,"h":11.73},{"key":"riku","rollId":"riku","wing":"art","room":"print","at":[720,360],"loc":"PRINT STUDIO","boss":"mai","name":"Ono Riku","label":"orange scarf","asset":"assets/ch1-items/drop_riku.webp","w":11.73,"h":11.73},{"key":"kaede","rollId":"kaede","wing":"art","room":"clay","at":[345,455],"loc":"CERAMICS STUDIO","boss":"mai","name":"Hoshino Kaede","label":"clay bowl","asset":"assets/ch1-items/drop_kaede.webp","w":11.73,"h":11.73},{"key":"aya","rollId":"aya","wing":"art","room":"band","at":[665,345],"loc":"BAND ROOM","boss":"mai","name":"Kimura Aya","label":"paintbrushes and palette","asset":"assets/ch1-items/drop_aya.webp","w":11.73,"h":11.73},{"key":"haru","rollId":"haru","wing":"cafe","room":"line","at":[740,390],"loc":"LUNCH LINE","boss":"kurata","name":"Taniguchi Haru","label":"melon pan on tray","asset":"assets/ch1-items/drop_haru.webp","w":11.73,"h":11.73},{"key":"nao","rollId":"nao","wing":"cafe","room":"dock","at":[420,430],"loc":"LOADING DOCK","boss":"kurata","name":"Ishii Nao","label":"pair of loafers","asset":"assets/ch1-items/drop_nao.webp","w":11.73,"h":11.73},{"key":"yuma","rollId":"yuma","wing":"cafe","room":"dock","at":[520,450],"loc":"LOADING DOCK","boss":"kurata","name":"Kondo Yuma","label":"milk carton","asset":"assets/ch1-items/drop_yuma.webp","w":11.73,"h":11.73},{"key":"rui","rollId":"rui","wing":"cafe","room":"dock","at":[620,430],"loc":"LOADING DOCK","boss":"kurata","name":"Ogawa Rui","label":"bowl and chopsticks","asset":"assets/ch1-items/drop_rui.webp","w":11.73,"h":11.73},{"key":"itsuki","rollId":"itsuki","wing":"cafe","room":"bakery","at":[215,722],"loc":"BAKERY","boss":"kurata","name":"Kubo Itsuki","label":"bowl","asset":"assets/ch1-items/drop_itsuki.webp","w":11.73,"h":11.73},{"key":"ren","rollId":"ren","wing":"gym","room":"foyer","at":[190,450],"loc":"GYM FOYER","boss":"bando","name":"Shimizu Ren","label":"striped gym bag","asset":"assets/ch1-items/drop_ren.webp","w":17.68,"h":17.68},{"key":"endo","rollId":"endo","wing":"gym","room":"lockers","at":[460,420],"loc":"LOCKER ROOM","boss":"bando","name":"Endo Taku","label":"basketball","asset":"assets/ch1-items/drop_endo.webp","w":11.73,"h":11.73},{"key":"saki","rollId":"saki","wing":"gym","room":"lockers","at":[820,460],"loc":"LOCKER ROOM","boss":"bando","name":"Murata Saki","label":"water bottle","asset":"assets/ch1-items/drop_saki.webp","w":11.73,"h":11.73},{"key":"okada","rollId":"okada","wing":"gym","room":"side","at":[420,440],"loc":"SIDE COURT","boss":"bando","name":"Okada Jun","label":"volleyball","asset":"assets/ch1-items/drop_okada.webp","w":11.73,"h":11.73},{"key":"kei","rollId":"kei","wing":"gym","room":"side","at":[560,440],"loc":"SIDE COURT","boss":"bando","name":"Sugiyama Kei","label":"badminton racket and shuttlecock","asset":"assets/ch1-items/drop_kei.webp","w":22.45,"h":22.45},{"key":"mao","rollId":"mao","wing":"gym","room":"side","at":[700,440],"loc":"SIDE COURT","boss":"bando","name":"Hirano Mao","label":"gym bag and jump rope","asset":"assets/ch1-items/drop_mao.webp","w":15.64,"h":15.64},{"key":"shun","rollId":"shun","wing":"gym","room":"trophy","at":[330,345],"loc":"TROPHY HALL","boss":"bando","name":"Morita Shun","label":"trophy","asset":"assets/ch1-items/drop_shun.webp","w":11.73,"h":11.73},{"key":"nana","rollId":"nana","wing":"gym","room":"trophy","at":[575,345],"loc":"TROPHY HALL","boss":"bando","name":"Ishikawa Nana","label":"table tennis paddle","asset":"assets/ch1-items/drop_nana.webp","w":11.73,"h":11.73},{"key":"riko","rollId":"riko","wing":"gym","room":"trophy","at":[820,345],"loc":"TROPHY HALL","boss":"bando","name":"Kaneko Riko","label":"boxing gloves","asset":"assets/ch1-items/drop_riko.webp","w":11.73,"h":11.73}];
var CH1_DROP_BY_KEY = {}, CH1_DROP_BY_ROLL = {};
CH1_DROP_TABLE.forEach(function (d) { CH1_DROP_BY_KEY[d.key] = d; CH1_DROP_BY_ROLL[d.rollId] = d; });
var CH1_TAKEN_ALIAS = { s_pony: 'rin', s_boy: 'sota', s_mio: 'mio', cafe_stu: 'haru' };
var CH1_TAKEN_BOSS = {
  mizuno: { img: 'assets/ch1-scenes/taken_hina_v2_b2_mizuno.webp', who: 'MIZUNO SHO', line: function (nm) { return '“' + nm + '. Checked off.”'; } },
  mai:    { img: 'assets/ch1-scenes/taken_boss_b2_mai.webp', who: 'KUROSAWA MAI', line: function (nm) { return '“' + nm + '. Another study for the canvas.”'; } },
  kurata: { img: 'assets/ch1-scenes/taken_boss_b2_kurata.webp', who: 'KURATA TETSU', line: function (nm) { return '“' + nm + '. Send them straight to the gym.”'; } },
  bando:  { img: 'assets/ch1-scenes/taken_boss_b2_bando.webp', who: 'BANDŌ KENJI', line: function (nm) { return '“' + nm + '. Court’s waiting.”'; } }
};
var CH1_TAKEN_DRAIN_IMG = {
  female_long:  'assets/ch1-scenes/taken_hina_v2_b3_drain.webp',
  female_short: 'assets/ch1-scenes/taken_female_short_b3_drain.webp',
  male:         'assets/ch1-scenes/taken_male_b3_drain.webp'
};
var CH1_TAKEN_DRAIN = {
  hina: 'female_long', rin: 'female_long', mio: 'female_long', aya: 'female_long',
  mao: 'female_long', nana: 'female_long',
  kaede: 'female_long', riko: 'female_short',
  sota: 'male', iori: 'male', daichi: 'male', art_stu: 'male', riku: 'male',
  haru: 'male', nao: 'male', saki: 'male', yuma: 'male', rui: 'male', itsuki: 'male', ren: 'male',
  endo: 'male', okada: 'male', kei: 'male', shun: 'male'
};
function ch1TakenBeatsFor(rawKey) {
  var k = CH1_TAKEN_ALIAS[rawKey] || rawKey || 'hina';
  if (k === 'hina') return HINA_TAKEN_BEATS;
  var D = CH1_DROP_BY_KEY[k];
  if (!D) return HINA_TAKEN_BEATS;
  var B2 = CH1_TAKEN_BOSS[D.boss] || CH1_TAKEN_BOSS.mizuno;
  var drainImg = CH1_TAKEN_DRAIN_IMG[CH1_TAKEN_DRAIN[k] || 'female_long'] || CH1_TAKEN_DRAIN_IMG.female_long;
  return [
    { kind: 'drag', img: 'assets/ch1-scenes/taken_' + k + '_b1_drag.webp', who: D.loc, txt: 'Two shadows haul ' + D.name + ' out of the room—leaving only their ' + D.label + ' behind on the floor.', ms: 4600 },
    { kind: 'mizuno', boss: D.boss, img: B2.img, who: B2.who, txt: B2.line(D.name), ms: 4600 },
    { kind: 'drain', img: drainImg, who: 'GYM MAIN COURT', txt: 'Inside the gym, Gōki’s grip pulls the light straight out—until nothing is left to fight back.', ms: 4600 },
    { kind: 'collapsed', img: 'assets/ch1-scenes/taken_' + k + '_b4_collapsed.webp', who: 'GYM FLOOR', txt: D.name + ' collapses onto the varnished boards and does not move again.', ms: 4200 },
    { pa: 1, who: '◉ SCHOOL PA · GŌKI DAIMON', txt: '“Another one brought home.”', ms: 2600 }
  ];
}
function playStudentTakenCutscene(rawKey, done, opt) {
  var k = CH1_TAKEN_ALIAS[rawKey] || rawKey || 'hina';
  var beats = ch1TakenBeatsFor(k);
  var o = Object.assign({}, opt || {}, { _beats: beats, _key: k });
  return playHinaTakenCutscene(done, o);
}
function ch1DropRollState(D) {
  try {
    if (D.wing === 'lib' && typeof libH === 'function') return (libH().roll || {})[D.rollId] || 'held';
    if (D.wing === 'art' && typeof artH === 'function') return (artH().roll || {})[D.rollId] || 'held';
    if (D.wing === 'cafe' && typeof cafH === 'function') return (cafH().roll || {})[D.rollId] || 'held';
    if (D.wing === 'gym' && typeof gkH === 'function') return (gkH().roll || {})[D.rollId] || 'held';
  } catch (e) {}
  return 'held';
}
function ch1DropPop(forceKeys) {
  if (!W.inside || !layer) return;
  var I = W.inside, D0 = INT[I.id]; if (!D0) return;
  var wing = D0.lib ? 'lib' : D0.art ? 'art' : D0.cafe ? 'cafe' : D0.gym ? 'gym' : null;
  var room = D0.lib || D0.art || D0.cafe || D0.gym || null;
  if (!wing || !room) return;
  var R = wing === 'lib' ? LIBG[room] : wing === 'art' ? ARTG[room] : wing === 'cafe' ? CAFG[room] : GYMG[room];
  if (!R) return;
  layer.querySelectorAll('.ch1-drop-item').forEach(function (n) { n.remove(); });
  var forced = {};
  if (Array.isArray(forceKeys)) forceKeys.forEach(function (k) { forced[k] = 1; });
  CH1_DROP_TABLE.forEach(function (it) {
    if (it.wing !== wing || it.room !== room) return;
    var st = ch1DropRollState(it);
    var show = forced[it.key] || st === 'lost';
    if (!show) return;
    var pos = lw(R, it.at);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ch1-drop-item';
    btn.dataset.dropKey = it.key;
    btn.setAttribute('aria-label', it.name + '’s ' + it.label);
    btn.style.left = pos[0].toFixed(1) + 'px';
    btn.style.top = pos[1].toFixed(1) + 'px';
    btn.style.width = it.w.toFixed(2) + 'px';
    btn.style.height = it.h.toFixed(2) + 'px';
    btn.innerHTML = '<span class="ch1-drop-sh"></span><img class="ch1-drop-img" src="' + it.asset + '" alt="">';
    var pdX = 0, pdY = 0;
    btn.addEventListener('pointerdown', function (ev0) { pdX = ev0.clientX; pdY = ev0.clientY; }, { passive: true });
    btn.addEventListener('click', function (ev1) {
      if (Math.hypot(ev1.clientX - pdX, ev1.clientY - pdY) >= 8) return;
      if (W.fading || W.scr || W.paused || W.pan || W.runUp || W.cut || W.dlg) return;
      ev('world:drop:tap:' + it.key);
      if (typeof comment === 'function') {
        comment([['ryo', it.name + '’s ' + it.label + '… left behind on the floor.']]);
      } else if (typeof dialog === 'function') {
        dialog(it.name + '’s ' + it.label, '<p>Left behind on the floor when they were dragged away.</p>', null, { ok: 'Close' });
      }
    });
    layer.appendChild(btn);
    W.ints.push({ el: btn, dropKey: it.key });
  });
}
/* CH1_24_TAKEN_AND_DROPS_END */
function playHinaTakenCutscene(done, opt) {
  opt = opt || {};
  var _BEATS = opt._beats || HINA_TAKEN_BEATS;
  var _TKEY = opt._key || 'hina';
  var host = document.getElementById('takenCut');
  if (!host) {
    host = document.createElement('div');
    host.id = 'takenCut';
    host.innerHTML = '<canvas class="tc-cv"></canvas><div class="tc-vig"></div><div class="tc-cap"><b></b><span></span></div><div class="tc-pa"><span class="pa-tag"></span><div class="pa-line"></div></div>';
    document.body.appendChild(host);
  }
  if (!host.querySelector('.tc-cv')) {
    var oldImg = host.querySelector('.tc-img');
    var ncv = document.createElement('canvas');
    ncv.className = 'tc-cv';
    if (oldImg && oldImg.parentNode) oldImg.parentNode.replaceChild(ncv, oldImg);
    else host.insertBefore(ncv, host.firstChild);
  }
  if (_takenCur) {
    if (_takenCur.tm) clearTimeout(_takenCur.tm);
    if (_takenCur.raf) cancelAnimationFrame(_takenCur.raf);
  }
  var cv = host.querySelector('.tc-cv'), ctx = cv.getContext('2d'),
      capEl = host.querySelector('.tc-cap'),
      capB = capEl.querySelector('b'), capS = capEl.querySelector('span'),
      paEl = host.querySelector('.tc-pa'), paTag = paEl.querySelector('.pa-tag'), paLine = paEl.querySelector('.pa-line');
  var idx = 0, closed = false, rafId = 0, beatStart = performance.now(), beatDur = 4800;
  var imgs = {};
  _BEATS.forEach(function (B) {
    if (B.img) {
      var im = new Image();
      im.src = B.img;
      imgs[B.img] = im;
    }
  });

  /* Deterministic seeded particle pools for smooth 60fps animation */
  var rainDrops = [];
  for (var ri = 0; ri < 44; ri++) {
    rainDrops.push({ x: 455 + ((ri * 67) % 260), y: (ri * 59) % 640, sp: 240 + (ri % 5) * 55, len: 18 + (ri % 4) * 9, a: 0.22 + (ri % 4) * 0.09 });
  }
  var mistPuffs = [];
  for (var mi = 0; mi < 18; mi++) {
    mistPuffs.push({ x: 80 + ((mi * 97) % 560), y: 260 + ((mi * 73) % 620), r: 75 + (mi % 5) * 28, ph: mi * 0.9, sp: 0.55 + (mi % 4) * 0.22 });
  }
  var soulOrbs = [];
  for (var si = 0; si < 64; si++) {
    soulOrbs.push({
      sx: 278 + ((si * 43) % 164),
      sy: 748 + ((si * 71) % 240),
      cx: 170 + ((si * 89) % 380),
      cy: 510 + ((si * 53) % 210),
      ph: (si / 64),
      sp: 0.42 + (si % 6) * 0.11,
      sz: 2.2 + (si % 5) * 1.4,
      cyan: (si % 3) !== 0
    });
  }
  var dustMotes = [];
  for (var di = 0; di < 28; di++) {
    dustMotes.push({ x: 60 + ((di * 83) % 600), y: 70 + ((di * 67) % 680), r: 1.2 + (di % 3) * 0.85, ph: di * 1.3, sp: 0.25 + (di % 4) * 0.12 });
  }
  /* Beat 2 signature calligraphy path on Mizuno's clipboard (720x1280 image space) */
  var sigPts = [
    [392, 862], [402, 853], [410, 868], [418, 856], [426, 875], [435, 860],
    [445, 877], [456, 864], [467, 882], [479, 868], [492, 888], [505, 878], [520, 899]
  ];
  var sigSegs = [], sigTotal = 0;
  for (var sp = 1; sp < sigPts.length; sp++) {
    var ddx = sigPts[sp][0] - sigPts[sp - 1][0], ddy = sigPts[sp][1] - sigPts[sp - 1][1];
    var dl = Math.hypot(ddx, ddy);
    sigSegs.push(dl);
    sigTotal += dl;
  }

  function resizeCv() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.max(1, Math.round(host.clientWidth || window.innerWidth || 390));
    var h = Math.max(1, Math.round(host.clientHeight || window.innerHeight || 844));
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    return { w: w, h: h, dpr: dpr };
  }

  /* Cover-fit transform mapping 720x1280 image coordinates into viewport */
  function beginImgSpace(g, vw, vh, iw, ih, sc, tx, ty, rot) {
    var base = Math.max(vw / iw, vh / ih);
    var s = base * sc;
    g.save();
    g.translate(vw * 0.5 + tx, vh * 0.48 + ty);
    if (rot) g.rotate(rot);
    g.scale(s, s);
    g.translate(-iw * 0.5, -ih * 0.48);
  }

  function drawBeat1Drag(g, im, vw, vh, elap, u) {
    var iw = im.naturalWidth || 720, ih = im.naturalHeight || 1280;
    /* 4 rhythmic haul cycles: sharp yank -> floor heel-scrape -> kick/resist */
    var cyc = (elap / 1120);
    var f = cyc - Math.floor(cyc);
    var haulSnap = f < 0.24 ? Math.sin((f / 0.24) * Math.PI) : 0;
    var scrapeOn = f >= 0.16 && f < 0.62 ? Math.sin(((f - 0.16) / 0.46) * Math.PI) : 0;
    var resist = f >= 0.62 ? Math.sin(((f - 0.62) / 0.38) * Math.PI * 3) * (1 - (f - 0.62) / 0.38) : 0;

    /* Tight handheld camera: starts close on Hina, yanked steadily backward down the hallway */
    var sc = 1.18 - u * 0.13 + haulSnap * 0.032;
    var shakeX = haulSnap * Math.sin(elap * 0.055) * 7.5 + scrapeOn * Math.sin(elap * 0.095) * 2.8 + resist * 5.2;
    var shakeY = -haulSnap * 9.5 + scrapeOn * Math.cos(elap * 0.085) * 2.4 + Math.abs(resist) * 2.5;
    var tx = (0.5 - u) * 14 + shakeX;
    var ty = 22 - u * 34 + shakeY;
    var rot = (haulSnap * -0.022) + (resist * 0.015) + Math.sin(elap * 0.004) * 0.006;

    beginImgSpace(g, vw, vh, iw, ih, sc, tx, ty, rot);
    g.drawImage(im, 0, 0, iw, ih);

    /* Overhead fluorescent ceiling lamp cold flicker */
    var flk = (Math.sin(elap * 0.027) > 0.78 || Math.sin(elap * 0.071) > 0.91) ? 0.34 : 0.07;
    var lg = g.createRadialGradient(270, 62, 8, 270, 110, 320);
    lg.addColorStop(0, 'rgba(210,230,255,' + flk.toFixed(3) + ')');
    lg.addColorStop(1, 'rgba(120,145,210,0)');
    g.save();
    g.globalCompositeOperation = 'screen';
    g.fillStyle = lg;
    g.fillRect(0, 0, iw, 460);
    g.restore();

    /* Streaming rain down the tall right-hand windows */
    g.save();
    g.strokeStyle = 'rgba(190,215,255,0.42)';
    g.lineWidth = 1.6;
    for (var i = 0; i < rainDrops.length; i++) {
      var rd = rainDrops[i];
      var ry = (rd.y + (elap * 0.001) * rd.sp) % 640;
      g.globalAlpha = rd.a;
      g.beginPath();
      g.moveTo(rd.x, ry);
      g.lineTo(rd.x - 4, ry + rd.len);
      g.stroke();
    }
    g.restore();

    /* Churning hallway mist & dark-violet haze pulling backward with the enforcers */
    g.save();
    g.globalCompositeOperation = 'screen';
    for (var m = 0; m < mistPuffs.length; m++) {
      var mp = mistPuffs[m];
      var drift = ((elap * 0.045 * mp.sp) + m * 41) % 240;
      var mx = mp.x + Math.sin(elap * 0.0018 + mp.ph) * 24 + haulSnap * 14;
      var my = mp.y - drift * 0.45;
      var mg = g.createRadialGradient(mx, my, 4, mx, my, mp.r);
      mg.addColorStop(0, 'rgba(148,118,188,' + (0.08 + haulSnap * 0.06).toFixed(3) + ')');
      mg.addColorStop(1, 'rgba(70,40,120,0)');
      g.fillStyle = mg;
      g.beginPath();
      g.arc(mx, my, mp.r, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    /* Enforcers' glowing purple eyes flaring on each yank */
    var eyePts = [[276, 333], [311, 331], [495, 353], [530, 359]];
    var eyeA = 0.52 + 0.36 * haulSnap + 0.12 * Math.sin(elap * 0.012);
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (var ei = 0; ei < eyePts.length; ei++) {
      var ex = eyePts[ei][0], ey = eyePts[ei][1];
      var eg = g.createRadialGradient(ex, ey, 0.5, ex, ey, 11 + haulSnap * 5);
      eg.addColorStop(0, 'rgba(245,215,255,' + (eyeA * 0.85).toFixed(3) + ')');
      eg.addColorStop(0.4, 'rgba(175,78,255,' + (eyeA * 0.55).toFixed(3) + ')');
      eg.addColorStop(1, 'rgba(120,30,220,0)');
      g.fillStyle = eg;
      g.beginPath();
      g.arc(ex, ey, 12 + haulSnap * 5, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    /* Animated heel-scrape scuff lines, wet water-spray & floor splashes from Hina's scraping shoes */
    var shoes = [[58, 986], [136, 1004]];
    g.save();
    g.globalCompositeOperation = 'screen';
    for (var sh = 0; sh < shoes.length; sh++) {
      var sx = shoes[sh][0], sy = shoes[sh][1];
      /* Dynamic wet scuff streak trailing behind her heels as she is dragged back */
      g.strokeStyle = 'rgba(225,238,255,' + (0.28 + scrapeOn * 0.45 + haulSnap * 0.2).toFixed(3) + ')';
      g.lineWidth = 2.6 + scrapeOn * 1.8;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx - 34 - scrapeOn * 42 - u * 25, sy + 24 + scrapeOn * 28);
      g.stroke();
      /* Water splash droplets spraying outward on scrape & yank */
      for (var dp = 0; dp < 9; dp++) {
        var age = ((elap * 0.0024 + dp * 0.13 + sh * 0.37) % 1);
        var ang = 2.1 + (dp % 5) * 0.26;
        var dist = age * (48 + haulSnap * 34 + scrapeOn * 26);
        var px = sx + Math.cos(ang) * dist;
        var py = sy + Math.sin(ang) * dist * 0.55 - Math.sin(age * Math.PI) * 26;
        g.fillStyle = 'rgba(215,232,255,' + ((1 - age) * (0.45 + scrapeOn * 0.4)).toFixed(3) + ')';
        g.beginPath();
        g.arc(px, py, 2.2 + (1 - age) * 2.4, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();

    /* Radial anime drag motion lines snapping on every haul tug */
    if (haulSnap > 0.08 || Math.abs(resist) > 0.25) {
      var mlA = Math.max(haulSnap * 0.55, Math.abs(resist) * 0.3);
      g.save();
      g.strokeStyle = 'rgba(230,220,255,' + mlA.toFixed(3) + ')';
      g.lineWidth = 2;
      for (var ln = 0; ln < 18; ln++) {
        var a = (ln / 18) * Math.PI * 2 + Math.floor(elap / 80) * 0.17;
        var r0 = 270 + (ln % 3) * 45;
        var r1 = 680;
        g.beginPath();
        g.moveTo(360 + Math.cos(a) * r0, 560 + Math.sin(a) * r0);
        g.lineTo(360 + Math.cos(a) * r1, 560 + Math.sin(a) * r1);
        g.stroke();
      }
      g.restore();
    }
    g.restore();
  }

  /* Beat 2 masks (720x1280 image space). Foreground = Mizuno Sho + pen + clipboard, kept steady.
     Doorway = the left doorway struggle region, minus the foreground. */
  var b2FgPoly = [
    [372, 0], [372, 690], [362, 730], [344, 762], [330, 800], [324, 840],
    [312, 872], [292, 902], [276, 922], [272, 934], [280, 948], [312, 962],
    [360, 974], [420, 984], [480, 984], [530, 972], [575, 962], [612, 958],
    [612, 1280]
  ];
  function b2ForegroundPath(g, iw, ih) {
    g.moveTo(b2FgPoly[0][0], b2FgPoly[0][1]);
    for (var i = 1; i < b2FgPoly.length; i++) g.lineTo(b2FgPoly[i][0], b2FgPoly[i][1]);
    g.lineTo(iw, ih);
    g.lineTo(iw, 0);
    g.closePath();
  }
  function b2DoorwayPath(g) {
    /* Old doorway rect (78,128)-(382,1088), with its right side pulled back along the
       foreground contour (8px gap) so the shaking layer never lands on Mizuno/clipboard. */
    g.moveTo(78, 128);
    g.lineTo(364, 128);
    g.lineTo(364, 690);
    g.lineTo(354, 730);
    g.lineTo(336, 762);
    g.lineTo(322, 800);
    g.lineTo(316, 840);
    g.lineTo(304, 872);
    g.lineTo(284, 902);
    g.lineTo(268, 922);
    g.lineTo(264, 936);
    g.lineTo(274, 954);
    g.lineTo(308, 970);
    g.lineTo(358, 982);
    g.lineTo(382, 988);
    g.lineTo(382, 1088);
    g.lineTo(78, 1088);
    g.closePath();
  }
  var b2DoorSrc = null, b2DoorSrcImg = null;
  function beat2DoorwaySource(im, iw, ih) {
    if (b2DoorSrc && b2DoorSrcImg === im) return b2DoorSrc;
    var c = document.createElement('canvas');
    c.width = iw; c.height = ih;
    var q = c.getContext('2d');
    q.drawImage(im, 0, 0, iw, ih);
    q.globalCompositeOperation = 'destination-out';
    q.beginPath();
    b2ForegroundPath(q, iw, ih);
    q.fill();
    b2DoorSrc = c; b2DoorSrcImg = im;
    return c;
  }

  function drawBeat2Mizuno(g, im, vw, vh, elap, u, isMizuno) {
    var iw = im.naturalWidth || 720, ih = im.naturalHeight || 1280;
    /* Foreground stays chillingly rock-steady (tiny slow push-in only, zero shake) */
    var sc = 1.03 + u * 0.045;
    beginImgSpace(g, vw, vh, iw, ih, sc, 0, -u * 6, 0);
    g.drawImage(im, 0, 0, iw, ih);
    /* v6.7.42 (Ernest t6143u/t6144u/t6150u): Lock Mizuno doorway jolt, paper patch, red pen stroke, stylus nib, and glasses glint strictly to Mizuno only */
    if (!isMizuno) { g.restore(); return; }

    /* 1. LEFT DOORWAY: Sharp physical struggle jolts & churning purple smog as Hina fights the two enforcers */
    var stCyc = (elap / 680);
    var sf = stCyc - Math.floor(stCyc);
    var jolt = sf < 0.34 ? Math.sin((sf / 0.34) * Math.PI) : 0;
    var jx = jolt * Math.sin(elap * 0.08) * 15 + Math.sin(elap * 0.022) * 4.5;
    var jy = jolt * Math.cos(elap * 0.065) * 11 - u * 18;
    var jrot = jolt * Math.sin(elap * 0.05) * 0.032;

    g.save();
    /* Doorway struggle clip: left doorway only. Its right edge stays clear of Mizuno's coat,
       hands, pen and the whole clipboard (clipboard left tip is at ~284,928). */
    g.beginPath();
    b2DoorwayPath(g);
    g.clip();

    /* Draw thrashing doorway figure group with struggle jolts.
       Source has Mizuno + clipboard punched out, so a jolt can never drag a piece of
       the clipboard or his coat into the shaking doorway. */
    g.save();
    g.translate(230 + jx, 580 + jy);
    g.rotate(jrot);
    g.scale(1.04 + jolt * 0.025, 1.04 + jolt * 0.025);
    g.translate(-230, -580);
    g.drawImage(beat2DoorwaySource(im, iw, ih), 0, 0, iw, ih);
    g.restore();

    /* Roaring purple smog swirling inside the doorway behind Hina */
    g.save();
    g.globalCompositeOperation = 'screen';
    for (var sm = 0; sm < 10; sm++) {
      var sx = 115 + ((sm * 47) % 235) + Math.sin(elap * 0.003 + sm) * 26;
      var sy = 160 + (((sm * 93) - elap * 0.075) % 860 + 860) % 860;
      var sr = 58 + (sm % 4) * 22;
      var sg = g.createRadialGradient(sx, sy, 4, sx, sy, sr);
      sg.addColorStop(0, 'rgba(182,76,255,' + (0.24 + jolt * 0.14).toFixed(3) + ')');
      sg.addColorStop(1, 'rgba(90,20,160,0)');
      g.fillStyle = sg;
      g.beginPath();
      g.arc(sx, sy, sr, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    /* Enforcers' glowing eyes flaring inside the doorway */
    var dEyes = [[170 + jx, 390 + jy], [200 + jx, 388 + jy], [306 + jx, 405 + jy], [334 + jx, 406 + jy]];
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (var de = 0; de < dEyes.length; de++) {
      var deg = g.createRadialGradient(dEyes[de][0], dEyes[de][1], 0.5, dEyes[de][0], dEyes[de][1], 9 + jolt * 4);
      deg.addColorStop(0, 'rgba(250,220,255,0.75)');
      deg.addColorStop(0.45, 'rgba(180,68,255,0.48)');
      deg.addColorStop(1, 'rgba(120,20,220,0)');
      g.fillStyle = deg;
      g.beginPath();
      g.arc(dEyes[de][0], dEyes[de][1], 10 + jolt * 4, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    /* Sharp impact/struggle motion streaks around Hina when she thrashes */
    if (jolt > 0.18) {
      g.save();
      g.strokeStyle = 'rgba(240,210,255,' + (jolt * 0.52).toFixed(3) + ')';
      g.lineWidth = 2.2;
      for (var sl = 0; sl < 9; sl++) {
        var sa = (sl / 9) * Math.PI * 2 + Math.floor(elap / 70) * 0.3;
        g.beginPath();
        g.moveTo(225 + Math.cos(sa) * 85, 580 + Math.sin(sa) * 105);
        g.lineTo(225 + Math.cos(sa) * 170, 580 + Math.sin(sa) * 195);
        g.stroke();
      }
      g.restore();
    }
    g.restore(); /* end doorway clip */

    /* 1b. Re-stamp the steady foreground: Mizuno's whole body, hands, pen and the entire
       clipboard come straight from the un-jolted base draw, so they stay rock-steady
       (only the shared slow push-in moves them, exactly like the rest of Mizuno). */
    g.save();
    g.beginPath();
    b2ForegroundPath(g, iw, ih);
    g.clip();
    g.drawImage(im, 0, 0, iw, ih);
    g.restore();

    /* 2. FOREGROUND CLIPBOARD: Clean paper patch + progressive real-time ink signature + moving painted pen hand */
    /* Cover the pre-painted red zig-zag line cleanly with shaded paper so signature draws live from blank */
    g.save();
    var pGrad = g.createLinearGradient(390, 845, 535, 912);
    pGrad.addColorStop(0, '#5a5b5f');
    pGrad.addColorStop(0.55, '#4b4c52');
    pGrad.addColorStop(1, '#3e4047');
    g.fillStyle = pGrad;
    g.beginPath();
    g.moveTo(395, 846);
    g.lineTo(532, 873);
    g.lineTo(520, 916);
    g.lineTo(384, 885);
    g.closePath();
    g.fill();
    /* Subtle ruled clipboard form lines on the fresh paper */
    g.strokeStyle = 'rgba(24,24,30,0.42)';
    g.lineWidth = 1.2;
    for (var rl = 0; rl < 3; rl++) {
      g.beginPath();
      g.moveTo(392 - rl * 3, 858 + rl * 13);
      g.lineTo(526 - rl * 3, 885 + rl * 13);
      g.stroke();
    }
    g.restore();

    /* Compute progressive signature tip position along sigPts (u = 0.08 .. 0.84) */
    var sigP = Math.max(0, Math.min(1, (u - 0.08) / 0.76));
    var targetLen = sigP * sigTotal;
    var tipX = sigPts[0][0], tipY = sigPts[0][1];

    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (sigP > 0.001) {
      /* Rich dark crimson-ink signature stroke + subtle ink bleed */
      g.strokeStyle = 'rgba(138,16,32,0.95)';
      g.lineWidth = 4.2;
      g.beginPath();
      g.moveTo(sigPts[0][0], sigPts[0][1]);
      var acc = 0;
      for (var k = 0; k < sigSegs.length; k++) {
        var slen = sigSegs[k];
        if (acc + slen <= targetLen) {
          g.lineTo(sigPts[k + 1][0], sigPts[k + 1][1]);
          tipX = sigPts[k + 1][0];
          tipY = sigPts[k + 1][1];
          acc += slen;
        } else {
          var rem = (targetLen - acc) / Math.max(0.001, slen);
          tipX = sigPts[k][0] + (sigPts[k + 1][0] - sigPts[k][0]) * rem;
          tipY = sigPts[k][1] + (sigPts[k + 1][1] - sigPts[k][1]) * rem;
          g.lineTo(tipX, tipY);
          break;
        }
      }
      g.stroke();
      /* Sharp dark ink core */
      g.strokeStyle = '#2d040a';
      g.lineWidth = 2.1;
      g.stroke();
    }
    g.restore();

    /* Crisp subtle pen-writing wrist motion with zero double-hand ghosting + live stylus nib tracking the ink tip */
    if (sigP > 0.01 && sigP < 0.995) {
      g.save();
      /* Subtle sleek dark-lacquer pen tip angled from Mizuno's grip straight to the live ink point */
      g.strokeStyle = 'rgba(42,16,14,0.92)';
      g.lineWidth = 4.2;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(432, 838);
      g.lineTo(tipX, tipY);
      g.stroke();
      g.strokeStyle = 'rgba(198,170,152,0.75)';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(432 + (tipX - 432) * 0.72, 838 + (tipY - 838) * 0.72);
      g.lineTo(tipX, tipY);
      g.stroke();
      g.restore();
    }

    /* Subtle metallic pen-nib glint while actively writing */
    if (sigP > 0.02 && sigP < 0.99) {
      var nibA = 0.55 + 0.4 * Math.sin(elap * 0.025);
      g.save();
      g.globalCompositeOperation = 'lighter';
      var ng = g.createRadialGradient(tipX, tipY, 0.5, tipX, tipY, 14);
      ng.addColorStop(0, 'rgba(255,244,220,' + nibA.toFixed(3) + ')');
      ng.addColorStop(0.45, 'rgba(255,140,160,' + (nibA * 0.55).toFixed(3) + ')');
      ng.addColorStop(1, 'rgba(255,80,100,0)');
      g.fillStyle = ng;
      g.beginPath();
      g.arc(tipX, tipY, 14, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    /* Cold razor-sharp anime glasses glint as he finishes checking Hina off (u = 0.78 .. 0.96) */
    if (u > 0.78 && u < 0.97) {
      var gp = (u - 0.78) / 0.19;
      var gx = 456 + gp * 140;
      var ga = Math.sin(gp * Math.PI) * 0.85;
      g.save();
      g.globalCompositeOperation = 'lighter';
      g.strokeStyle = 'rgba(245,248,255,' + ga.toFixed(3) + ')';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(gx - 18, 374);
      g.lineTo(gx + 10, 408);
      g.stroke();
      var gg = g.createRadialGradient(gx, 388, 1, gx, 388, 28);
      gg.addColorStop(0, 'rgba(255,255,255,' + ga.toFixed(3) + ')');
      gg.addColorStop(1, 'rgba(200,220,255,0)');
      g.fillStyle = gg;
      g.beginPath();
      g.arc(gx, 388, 28, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    g.restore();
  }

  function drawBeat3Drain(g, im, vw, vh, elap, u) {
    var iw = im.naturalWidth || 720, ih = im.naturalHeight || 1280;
    /* Rising suction/pull camera tremble & slow lean toward Goki's siphon palm */
    var ramp = Math.pow(u, 1.35);
    var trem = 0.7 + ramp * 4.8;
    var tx = Math.sin(elap * 0.048) * trem + Math.cos(elap * 0.083) * trem * 0.5;
    var ty = Math.cos(elap * 0.057) * trem - u * 18;
    var sc = 1.03 + u * 0.095 + Math.sin(elap * 0.015) * (0.008 * ramp);
    var rot = Math.sin(elap * 0.029) * (0.003 + ramp * 0.011);

    beginImgSpace(g, vw, vh, iw, ih, sc, tx, ty, rot);
    g.drawImage(im, 0, 0, iw, ih);

    /* Hina's kneeling body trembles and slumps subtly as her spirit drains (soft radial wash, zero rectangular edge) */
    var hSlumpY = u * 10 + Math.cos(elap * 0.075) * (1.0 + ramp * 1.8);
    g.save();
    var coldG = g.createRadialGradient(355, 910, 30, 355, 920, 260);
    coldG.addColorStop(0, 'rgba(110,145,188,' + (u * 0.22).toFixed(3) + ')');
    coldG.addColorStop(0.65, 'rgba(90,110,160,' + (u * 0.1).toFixed(3) + ')');
    coldG.addColorStop(1, 'rgba(70,80,140,0)');
    g.fillStyle = coldG;
    g.beginPath();
    g.arc(355, 920, 260, 0, Math.PI * 2);
    g.fill();
    g.restore();

    /* Pulsing purple god-rays from high gym windows */
    var rayPulse = 0.14 + 0.16 * Math.sin(elap * 0.008) + ramp * 0.18;
    g.save();
    g.globalCompositeOperation = 'screen';
    var rg = g.createLinearGradient(360, 40, 360, 920);
    rg.addColorStop(0, 'rgba(218,165,255,' + rayPulse.toFixed(3) + ')');
    rg.addColorStop(0.55, 'rgba(155,72,255,' + (rayPulse * 0.55).toFixed(3) + ')');
    rg.addColorStop(1, 'rgba(90,20,180,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, iw, 940);
    g.restore();

    /* Organic wispy ethereal pale-cyan & violet SPIRIT STREAMS tearing out of Hina into Goki's outstretched palm (252, 365) */
    var palmX = 252, palmY = 365;
    var origins = [
      [348, 765 + hSlumpY], [306, 828 + hSlumpY], [394, 838 + hSlumpY],
      [352, 888 + hSlumpY], [286, 908 + hSlumpY], [412, 896 + hSlumpY]
    ];
    g.save();
    g.globalCompositeOperation = 'screen';
    for (var rb = 0; rb < origins.length; rb++) {
      var ox = origins[rb][0], oy = origins[rb][1];
      var wave1 = Math.sin(elap * 0.0055 + rb * 1.35) * (88 + rb * 10);
      var wave2 = Math.cos(elap * 0.0048 + rb * 1.9) * (66 + rb * 8);
      var c1x = ox + wave1, c1y = oy - 180;
      var c2x = palmX + wave2, c2y = palmY + 145;
      var rAlpha = 0.22 + ramp * 0.34 + 0.1 * Math.sin(elap * 0.009 + rb);

      /* Soft wide translucent violet-cyan spirit smoke aura */
      var rGrad = g.createLinearGradient(ox, oy, palmX, palmY);
      rGrad.addColorStop(0, 'rgba(130,238,255,0)');
      rGrad.addColorStop(0.18, 'rgba(135,235,255,' + (rAlpha * 0.65).toFixed(3) + ')');
      rGrad.addColorStop(0.6, 'rgba(182,110,255,' + (rAlpha * 0.72).toFixed(3) + ')');
      rGrad.addColorStop(1, 'rgba(245,235,255,' + (rAlpha * 0.85).toFixed(3) + ')');
      g.strokeStyle = rGrad;
      g.lineWidth = 11 + (rb % 3) * 3 + ramp * 4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(ox, oy);
      g.bezierCurveTo(c1x, c1y, c2x, c2y, palmX, palmY);
      g.stroke();

      /* Delicate ethereal pale-cyan soul filament inside the wisp */
      g.strokeStyle = 'rgba(215,250,255,' + (rAlpha * 0.78).toFixed(3) + ')';
      g.lineWidth = 1.6 + ramp * 1.1;
      g.stroke();
    }

    /* 64 luminous soul-orbs & spirit embers streaming from Hina straight into Goki's hand */
    for (var s = 0; s < soulOrbs.length; s++) {
      var so = soulOrbs[s];
      var t = (so.ph + (elap * 0.00058 * so.sp) * (0.85 + ramp * 0.85)) % 1;
      var inv = 1 - t;
      /* Quadratic Bezier accelerating into palm */
      var eT = t * t * (3 - 2 * t);
      var iT = 1 - eT;
      var px = iT * iT * so.sx + 2 * iT * eT * (so.cx + Math.sin(elap * 0.005 + s) * 32) + eT * eT * palmX;
      var py = iT * iT * (so.sy + hSlumpY) + 2 * iT * eT * so.cy + eT * eT * palmY;
      var a = Math.sin(t * Math.PI) * (0.55 + ramp * 0.45);
      var rad = so.sz * (1.25 - t * 0.55) * (1 + ramp * 0.4);
      g.fillStyle = so.cyan
        ? ('rgba(175,248,255,' + a.toFixed(3) + ')')
        : ('rgba(215,155,255,' + a.toFixed(3) + ')');
      g.beginPath();
      g.arc(px, py, rad, 0, Math.PI * 2);
      g.fill();
    }

    /* Pulsing violet-white siphon vortex spinning around Goki's outstretched palm */
    var vRad = 46 + ramp * 48 + Math.sin(elap * 0.022) * 10;
    var vg = g.createRadialGradient(palmX, palmY, 4, palmX, palmY, vRad);
    vg.addColorStop(0, 'rgba(255,255,255,' + (0.65 + ramp * 0.35).toFixed(3) + ')');
    vg.addColorStop(0.3, 'rgba(185,235,255,' + (0.48 + ramp * 0.32).toFixed(3) + ')');
    vg.addColorStop(0.65, 'rgba(165,70,255,' + (0.34 + ramp * 0.25).toFixed(3) + ')');
    vg.addColorStop(1, 'rgba(100,20,200,0)');
    g.fillStyle = vg;
    g.beginPath();
    g.arc(palmX, palmY, vRad, 0, Math.PI * 2);
    g.fill();

    /* Spinning vortex arcs around palm */
    g.strokeStyle = 'rgba(235,245,255,' + (0.4 + ramp * 0.45).toFixed(3) + ')';
    g.lineWidth = 2.4;
    for (var va = 0; va < 4; va++) {
      var a0 = elap * 0.008 + va * (Math.PI * 0.5);
      g.beginPath();
      g.arc(palmX, palmY, 24 + va * 12 + ramp * 10, a0, a0 + 1.25);
      g.stroke();
    }

    /* Goki's eyes flaring sharp white-violet */
    var gEyes = [[342, 245], [384, 245]];
    for (var ge = 0; ge < gEyes.length; ge++) {
      var geg = g.createRadialGradient(gEyes[ge][0], gEyes[ge][1], 0.5, gEyes[ge][0], gEyes[ge][1], 8 + ramp * 6);
      geg.addColorStop(0, 'rgba(255,255,255,' + (0.6 + ramp * 0.35).toFixed(3) + ')');
      geg.addColorStop(0.45, 'rgba(188,100,255,' + (0.42 + ramp * 0.25).toFixed(3) + ')');
      geg.addColorStop(1, 'rgba(120,30,220,0)');
      g.fillStyle = geg;
      g.beginPath();
      g.arc(gEyes[ge][0], gEyes[ge][1], 8 + ramp * 6, 0, Math.PI * 2);
      g.fill();
    }

    /* Climax white-violet surge right before abrupt hard cut to Beat 4 */
    if (u > 0.88) {
      var flash = Math.pow((u - 0.88) / 0.12, 1.5);
      g.fillStyle = 'rgba(235,220,255,' + (flash * 0.88).toFixed(3) + ')';
      g.fillRect(0, 0, iw, ih);
    }
    g.restore();
    g.restore();
  }

  function drawBeat4Collapsed(g, im, vw, vh, elap) {
    var iw = im.naturalWidth || 720, ih = im.naturalHeight || 1280;
    /* 100% LOCKED DEAD-STILL CAMERA — zero shake, zero pan, zero breathing, zero motion on Hina */
    beginImgSpace(g, vw, vh, iw, ih, 1.0, 0, 0, 0);
    g.drawImage(im, 0, 0, iw, ih);

    /* ONLY cold ambient environment moves around her (strictly above y=855 so her lifeless eyes stay 100% clear) */
    g.save();
    g.globalCompositeOperation = 'screen';
    /* Faint slow dark-violet smog wisps rising off Goki's distant silhouette */
    for (var w = 0; w < 8; w++) {
      var wx = 265 + ((w * 37) % 190) + Math.sin(elap * 0.0009 + w * 1.4) * 18;
      var wy = 815 - (((elap * 0.022 + w * 88) % 520));
      var wr = 52 + (w % 3) * 20;
      var wg = g.createRadialGradient(wx, wy, 4, wx, wy, wr);
      wg.addColorStop(0, 'rgba(138,74,205,0.11)');
      wg.addColorStop(1, 'rgba(70,25,130,0)');
      g.fillStyle = wg;
      g.beginPath();
      g.arc(wx, wy, wr, 0, Math.PI * 2);
      g.fill();
    }
    /* Slow cold dust motes drifting in the high purple god-rays */
    for (var d = 0; d < dustMotes.length; d++) {
      var dm = dustMotes[d];
      var dx = dm.x + Math.sin(elap * 0.0007 * dm.sp + dm.ph) * 18;
      var dy = dm.y + ((elap * 0.009 * dm.sp) % 90) - 45;
      var da = 0.22 + 0.16 * Math.sin(elap * 0.0018 + dm.ph);
      g.fillStyle = 'rgba(218,200,255,' + da.toFixed(3) + ')';
      g.beginPath();
      g.arc(dx, dy, dm.r, 0, Math.PI * 2);
      g.fill();
    }
    /* Subtle distant overhead window flicker */
    var fTop = Math.sin(elap * 0.0045) > 0.86 ? 0.09 : 0.02;
    var fg = g.createLinearGradient(0, 0, 0, 220);
    fg.addColorStop(0, 'rgba(195,165,245,' + fTop.toFixed(3) + ')');
    fg.addColorStop(1, 'rgba(120,80,180,0)');
    g.fillStyle = fg;
    g.fillRect(0, 0, iw, 220);
    g.restore();
    g.restore();
  }

  function renderFrame(now) {
    if (closed) return;
    var B = _BEATS[idx];
    if (B && !B.pa) {
      var sz = resizeCv();
      ctx.save();
      ctx.setTransform(sz.dpr, 0, 0, sz.dpr, 0, 0);
      ctx.fillStyle = '#05030a';
      ctx.fillRect(0, 0, sz.w, sz.h);
      var im = imgs[B.img];
      var elap = Math.max(0, now - beatStart);
      var u = Math.max(0, Math.min(1, elap / Math.max(1, beatDur)));
      if (im && im.complete && im.naturalWidth > 0) {
        if (B.kind === 'drag') drawBeat1Drag(ctx, im, sz.w, sz.h, elap, u);
        else if (B.kind === 'mizuno') drawBeat2Mizuno(ctx, im, sz.w, sz.h, elap, u, (B.boss || 'mizuno') === 'mizuno');
        else if (B.kind === 'drain') drawBeat3Drain(ctx, im, sz.w, sz.h, elap, u);
        else drawBeat4Collapsed(ctx, im, sz.w, sz.h, elap);
      }
      ctx.restore();
    }
    rafId = requestAnimationFrame(renderFrame);
    if (_takenCur) _takenCur.raf = rafId;
  }

  /* v6.7.42: #takenCut 24-student layered audio (locked mixing spec: voice/narrator 0.74, gentle BGM duck 0.70, audio-synced hold, unskippable) */
  var _tcAudioNodes = [], _tcAudioTok = 0, _tcManP = null, _tcBufs = {};
  function tcAudioCtx() {
    try {
      if (AU && AU.wake) AU.wake();
      if (AU && AU.st && AU.st.ctx) return AU.st.ctx; /* GG-415: the game context (AU.ctx never existed, so this always fell back to a private __tcAc) */
    } catch (e) {}
    return null;
  }
  function tcStopAudio() {
    _tcAudioTok++;
    for (var k = 0; k < _tcAudioNodes.length; k++) {
      try { _tcAudioNodes[k].s.stop(0); } catch (e0) {}
      try { _tcAudioNodes[k].s.disconnect(); _tcAudioNodes[k].g.disconnect(); } catch (e1) {}
    }
    _tcAudioNodes.length = 0;
  }
  function tcDuck(on) {
    try { if (AU && typeof AU.duckK === 'function') AU.duckK(on ? 0.70 : 1.0, 0.14); } catch (e) {}
  }
  function tcLoadMan() {
    if (root.__tcMan) return Promise.resolve(root.__tcMan);
    if (_tcManP) return _tcManP;
    var u = 'voice_pack/ch1/taken/manifest.json' + (root.FFF_BUILD ? '?v=' + encodeURIComponent(root.FFF_BUILD) : '');
    _tcManP = fetch(u, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j) root.__tcMan = j;
      return j;
    }).catch(function () { return null; });
    return _tcManP;
  }
  function tcLoadBuf(base, fname) {
    if (!fname) return Promise.resolve(null);
    var url = base + fname;
    if (_tcBufs[url]) return Promise.resolve(_tcBufs[url]);
    var ac = tcAudioCtx();
    if (!ac) return Promise.resolve(null);
    var q = url + (root.FFF_BUILD ? '?v=' + encodeURIComponent(root.FFF_BUILD) : '');
    return fetch(q, { credentials: 'same-origin' }).then(function (r) { return r.ok ? r.arrayBuffer() : null; }).then(function (ab) {
      if (!ab) return null;
      return ac.decodeAudioData(ab.slice(0));
    }).then(function (buf) {
      if (buf) _tcBufs[url] = buf;
      return buf;
    }).catch(function () { return null; });
  }
  function tcPlayBuf(buf, delaySec, gainVal, stopAtSec) {
    if (!buf) return 0;
    var ac = tcAudioCtx();
    if (!ac) return buf.duration || 0;
    try { if (ac.state === 'suspended') ac.resume().catch(function () {}); } catch (eR) {}
    var s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = buf;
    var master = (AU && typeof AU.sfxVol === 'function') ? AU.sfxVol() : 1;
    var peak = gainVal * Math.max(0, Math.min(1, master));
    g.gain.value = peak;
    var dest = (AU && typeof AU.getBus === 'function' && AU.getBus('vox')) || (AU && AU.st && (AU.st.vox || AU.st.master)) || ac.destination; /* GG-415: route through the voice bus so it obeys mute / hold */
    s.connect(g); g.connect(dest);
    var t0 = ac.currentTime + Math.max(0, delaySec || 0);
    s.start(t0);
    if (stopAtSec > 0) { /* v6.7.43 (Ernest t6161u): Kurata Card 2 eating tail — ~180 ms fade-out, then stop */
      var fadeEnd = ac.currentTime + stopAtSec;
      var fadeStart = Math.max(t0, fadeEnd - 0.18);
      if (fadeEnd > t0 + 0.02 && fadeEnd < t0 + (buf.duration || 0)) {
        try { g.gain.setValueAtTime(peak, fadeStart); g.gain.linearRampToValueAtTime(0.0001, fadeEnd); s.stop(fadeEnd + 0.01); } catch (eF) {}
      }
    }
    var rec = { s: s, g: g };
    _tcAudioNodes.push(rec);
    s.onended = function () {
      var ii = _tcAudioNodes.indexOf(rec);
      if (ii >= 0) _tcAudioNodes.splice(ii, 1);
      try { s.disconnect(); g.disconnect(); } catch (e2) {}
    };
    return (delaySec || 0) + (buf.duration || 0);
  }
  function tcPlayCardAudio(cardIdx, baseMs, scale, onDurReady) {
    tcStopAudio();
    var myTok = _tcAudioTok;
    if (AU && AU.muted && AU.muted()) { onDurReady(Math.round(baseMs / scale)); return; }
    tcLoadMan().then(function (man) {
      if (closed || myTok !== _tcAudioTok || !man || !man.students) { onDurReady(Math.round(baseMs / scale)); return; }
      var st = man.students[_TKEY] || man.students.hina;
      if (!st) { onDurReady(Math.round(baseMs / scale)); return; }
      var base = man.base || 'voice_pack/ch1/taken/';
      var files = [];
      if (cardIdx === 0) files = [st.c1.drag, st.c1.react, st.c1.drop, st.c1.nar];
      else if (cardIdx === 1) files = [st.c2.foley, st.c2.boss];
      else if (cardIdx === 2) files = [st.c3.drain, st.c3.gasp, st.c3.nar];
      else if (cardIdx === 3) files = [st.c4.drop, st.c4.nar];
      else if (cardIdx === 4) files = [st.c5.pa];
      Promise.all(files.map(function (fn) { return tcLoadBuf(base, fn); })).then(function (bufs) {
        if (closed || myTok !== _tcAudioTok) return;
        var endSec = 0;
        if (cardIdx === 0) {
          var dDrag = tcPlayBuf(bufs[0], 0.04, 0.56);
          var dReact = tcPlayBuf(bufs[1], 0.08, 0.74);
          var dDrop = tcPlayBuf(bufs[2], 1.25, 0.48);
          var narStart = Math.max(1.6, dReact + 0.22);
          var dNar1 = tcPlayBuf(bufs[3], narStart, 0.74);
          endSec = Math.max(dDrag, dReact, dDrop, dNar1);
        } else if (cardIdx === 1) {
          /* v6.7.43 (Ernest t6161u): Kurata's ~8 s eating foley stops ~0.6 s after his line ends (short fade), so Card 2 no longer holds open */
          var folStop = 0;
          var isEat = !!(files[0] && /sfx_eat_kurata/.test(files[0]));
          var bossEndEst = bufs[1] ? 0.35 + (bufs[1].duration || 0) : 0;
          var folEndEst = bufs[0] ? 0.05 + (bufs[0].duration || 0) : 0;
          if (isEat && bossEndEst > 0 && folEndEst > bossEndEst + 0.6) folStop = bossEndEst + 0.6;
          var dFol = tcPlayBuf(bufs[0], 0.05, 0.58, folStop);
          var dBoss = tcPlayBuf(bufs[1], 0.35, 0.74);
          endSec = folStop ? Math.max(dBoss, folStop) : Math.max(dFol, dBoss);
        } else if (cardIdx === 2) {
          var dDrain = tcPlayBuf(bufs[0], 0.04, 0.62);
          var dGasp = tcPlayBuf(bufs[1], 0.55, 0.70);
          var dNar3 = tcPlayBuf(bufs[2], 1.45, 0.74);
          endSec = Math.max(dDrain, dGasp, dNar3);
        } else if (cardIdx === 3) {
          var dThud = tcPlayBuf(bufs[0], 0.05, 0.82);
          var dNar4 = tcPlayBuf(bufs[1], 0.85, 0.74);
          endSec = Math.max(dThud, dNar4);
        } else if (cardIdx === 4) {
          endSec = tcPlayBuf(bufs[0], 0.08, 0.74);
        }
        var syncedMs = endSec > 0 ? Math.max(baseMs, Math.round((endSec + 0.50) * 1000)) : baseMs;
        onDurReady(Math.round(syncedMs / scale));
      });
    });
  }
  try { if (root.CH1_VOICE && typeof root.CH1_VOICE.stop === 'function') root.CH1_VOICE.stop('takenCut'); } catch (eV) {}
  tcDuck(true);
  tcLoadMan();
  W.cut = true; W.dlg = true;
  host.classList.add('on');
  ev('world:taken:' + _TKEY + ':start');
  function finish() {
    if (closed) return; closed = true;
    tcStopAudio();
    tcDuck(false);
    if (_takenCur && _takenCur.tm) clearTimeout(_takenCur.tm);
    if (rafId) cancelAnimationFrame(rafId);
    _takenCur = null;
    host.classList.remove('on');
    cv.classList.remove('on', 'hard');
    try { if (root.FFF_NGSKIP) root.FFF_NGSKIP.disarm('ch1:takenCut'); } catch (eD) {}
    W.cut = false; W.dlg = false;
    ev('world:taken:' + _TKEY + ':end');
    if (typeof done === 'function') done();
  }
  function showBeat(i) {
    if (closed) return;
    if (i >= _BEATS.length) { finish(); return; }
    if (_takenCur && _takenCur.tm) { clearTimeout(_takenCur.tm); _takenCur.tm = null; }
    idx = i;
    var B = _BEATS[i];
    var scale = opt.speed || 1;
    beatStart = performance.now();
    beatDur = Math.round(B.ms / scale);
    ev('world:taken:' + _TKEY + ':beat:' + (i + 1));
    if (B.pa) {
      cv.classList.remove('on', 'hard'); capEl.classList.remove('on');
      paTag.textContent = B.who; paLine.textContent = B.txt;
      paEl.classList.add('on');
      try { if (AU && AU.play) AU.play('rumble', { gain: 0.18 }); } catch (e) {}
    } else {
      paEl.classList.remove('on');
      if (B.kind === 'collapsed') {
        /* Abrupt hard cut to dead-still Beat 4 */
        cv.classList.add('hard', 'on');
      } else {
        cv.classList.remove('hard');
        cv.classList.add('on');
      }
      capB.textContent = B.who; capS.textContent = B.txt;
      capEl.classList.add('on');
    }
    tcPlayCardAudio(i, B.ms, scale, function (actualMs) {
      if (closed || idx !== i) return;
      beatDur = actualMs;
      if (!opt.manual) {
        if (_takenCur.tm) clearTimeout(_takenCur.tm);
        var elapsed = performance.now() - beatStart;
        var rem = Math.max(80, actualMs - elapsed);
        _takenCur.tm = setTimeout(function () { showBeat(i + 1); }, rem);
      }
    });
  }
  _takenCur = { showBeat: showBeat, finish: finish, tm: null, raf: 0, getBeat: function () { return idx; } };
  host.onclick = null;
  try {
    if (root.FFF_NGSKIP) root.FFF_NGSKIP.arm('ch1:takenCut', {
      name: 'ch1:takenCut', chapter: 'any', swallow: 1,
      active: function () { return !closed && host.classList.contains('on'); },
      skip: function () { finish(); }
    });
  } catch (eA) {}
  showBeat(opt.startBeat || 0);
  rafId = requestAnimationFrame(renderFrame);
  _takenCur.raf = rafId;
  return _takenCur;
}

/* ---- ITEM 3a: World-Space Rolling Dark-Violet Smog Walls (1x DPR viewport canvas) ---- */
var SMOG_COURT = { x0: 735, x1: 2180, y0: 1260, y1: 1700 };
var _smogStageOverride = null;
/* v6.7.35 (Ernest): the purple smog only covers the campus once Ryo & Aoi have left the Nurse's Office after the first nurse visit.
 * Before that (opening crawl, courtyard intro scene, tutorial fights, aftermath, the walk to the office, inside the office) the map stays smog-free. */
function ch1SmogReleased() {
  try {
    var sc = (SAVE && SAVE.sc) || {};
    if (sc.ch1SmogCombo || sc.ch1SmogOut) return true;
    /* Saves from before this flag existed: the Library quest is only handed out inside the office, just before the first exit */
    if (SAVE.qa === 'q_mb_lib' || (SAVE.qs && SAVE.qs.q_mb_lib != null)) return true;
    if (SAVE.qa && /^q_(mb_|gouki)/.test(String(SAVE.qa))) return true;
    if (SAVE.ch1 || SAVE.gouki) return true;
    var mb = SAVE.mb;
    if (mb && typeof mb === 'object' && Object.keys(mb).some(function (k) { return !!mb[k]; })) return true;
    return false;
  } catch (e) { return false; }
}
function ch1SmogStage() {
  if (_smogStageOverride != null) return _smogStageOverride;
  if ((SAVE.chapter | 0) > 1) return 5;
  if (beaten('mb_field') || (typeof minisLeft === 'function' && minisLeft() === 0)) return 5;
  if (beaten('mb_lib') && beaten('mb_art') && beaten('mb_cafe')) return 4;
  if (beaten('mb_lib') && beaten('mb_art')) return 3;
  if (beaten('mb_lib')) return 2;
  return 1;
}
function ch1SmogRegion(x, y) {
  if (x >= SMOG_COURT.x0 && x < SMOG_COURT.x1 && y >= SMOG_COURT.y0 && y < SMOG_COURT.y1) return 4;
  var west = x < 2960;
  if (west && y < 1260) return 4;
  if (x < 735 && y >= 1260 && y < 1860) return 4;
  if (!west && y < 2280) return 1;
  if (x >= 2180 && x < 2960 && y >= 1260 && y < 2070) return 1;
  if (x >= 2520 && x < 2960 && y >= 2070 && y < 2400) return 1;
  if (x < 1890 && y >= 2560) return 2;
  if (x >= 1890 && x < 2430 && y >= 2850) return 2;
  if (!west && y >= 2280) return 3;
  return 0;
}
function ch1SmogLocked(stage, rid) {
  if (rid === 0 || stage >= 5) return false;
  if (rid === 4) return true;
  return rid >= stage;
}
function ch1InSmog(x, y) {
  var st = ch1SmogStage();
  if (st >= 5) return false;
  return ch1SmogLocked(st, ch1SmogRegion(x, y));
}
function ch1NearSmog(x, y, pad) {
  var st = ch1SmogStage();
  if (st >= 5) return false;
  pad = pad || 64;
  return ch1SmogLocked(st, ch1SmogRegion(x, y)) || ch1SmogLocked(st, ch1SmogRegion(x - pad, y)) || ch1SmogLocked(st, ch1SmogRegion(x + pad, y)) || ch1SmogLocked(st, ch1SmogRegion(x, y - pad)) || ch1SmogLocked(st, ch1SmogRegion(x, y + pad));
}
var _smogCv = null, _smogCtx = null, _smogT0 = 0, _smogDarkSp = null, _smogEdgeSp = null;
function smogSprites() { if (_smogDarkSp && _smogEdgeSp) return; var mk = function (stops) { var c = document.createElement('canvas'); c.width = c.height = 128; var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 6, 64, 64, 64); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; }; _smogDarkSp = mk([[0, 'rgba(34, 10, 58, 0.92)'], [0.55, 'rgba(66, 22, 112, 0.68)'], [1, 'rgba(88, 30, 148, 0)']]); _smogEdgeSp = mk([[0, 'rgba(156, 72, 232, 0.42)'], [1, 'rgba(110, 38, 178, 0)']]); }
var _smogSweep = null, _smogComboCur = null, _smogPuffs = null;
function smogClamp(x) { return Math.max(0, Math.min(1, x)); }
function smogEase(x) { x = smogClamp(x); return x * x * (3 - 2 * x); }
function smogTrack(keys, u) {
  if (u <= keys[0][0]) return keys[0].slice(1);
  for (var i = 1; i < keys.length; i++) {
    if (u <= keys[i][0]) {
      var a = keys[i - 1], b = keys[i], f = smogEase((u - a[0]) / (b[0] - a[0]));
      return a.slice(1).map(function (v, j) { return v + (b[j + 1] - v) * f; });
    }
  }
  return keys[keys.length - 1].slice(1);
}
function smogPuff(bright) {
  if (!_smogPuffs) {
    _smogPuffs = [false, true].map(function (b) {
      var c = document.createElement('canvas'); c.width = c.height = 128;
      var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 64);
      g.addColorStop(0, b ? 'rgba(174, 91, 245, 0.78)' : 'rgba(65, 18, 112, 0.88)');
      g.addColorStop(0.4, b ? 'rgba(137, 57, 218, 0.52)' : 'rgba(83, 27, 139, 0.62)');
      g.addColorStop(1, 'rgba(100, 35, 165, 0)');
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      return c;
    });
  }
  return _smogPuffs[bright ? 1 : 0];
}
function smogReveal(x, y) {
  if (!_smogSweep) return 1;
  if (!_smogSweep.started) return 0;
  if (_smogSweep.u >= 0.88) return 1;
  var d = Math.hypot(x - _smogSweep.gx, y - _smogSweep.gy);
  return smogEase((_smogSweep.front - d) / 240);
}
var SMOG_STREAMS = [
  [[0, 0], [0, 180], [-30, 480], [0, 850], [80, 1250], [-250, 1650], [-600, 2050]],
  [[0, 0], [-100, 130], [-380, 300], [-750, 500], [-1000, 850], [-1050, 1400], [-850, 1950]],
  [[0, 0], [110, 120], [390, 260], [800, 480], [1150, 850], [1550, 1250], [1900, 1800]],
  [[0, 0], [60, 220], [300, 600], [620, 1050], [650, 1550], [700, 2100], [1300, 2600]],
  [[0, 0], [-50, 250], [-250, 700], [-600, 1150], [-700, 1650], [-400, 2200]],
  [[0, 0], [180, 30], [550, -40], [1100, -100], [1700, -150], [2500, 0]],
  [[0, 0], [-180, 20], [-550, -80], [-1000, -150], [-1400, -250]]
];
function smogStreamAt(route, dist) {
  for (var i = 1; i < route.length; i++) {
    var a = route[i - 1], b = route[i], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (dist <= len || i === route.length - 1) {
      var f = smogClamp(dist / len);
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    }
    dist -= len;
  }
  return route[0];
}
function smogDrawStreams(ctx, v, sx, sy, t) {
  var S = _smogSweep;
  if (!S || !S.started) return;
  var fade = 1 - smogEase((S.u - 0.80) / 0.20);
  if (fade <= 0) return;
  var sec = S.elapsed / 1000;
  SMOG_STREAMS.forEach(function (route, ri) {
    for (var j = 0; j < 30; j++) {
      var cycle = 3.2;
      var age = (j / 30) * cycle + sec;
      var phase = (age % cycle) / cycle;
      /* The leading edge travels outward from the gym; later puffs follow the same streams. */
      var reach = Math.max(0, S.front);
      var dist = phase * Math.max(1, reach);
      var pt = smogStreamAt(route, dist);
      var spread = Math.min(1, dist / 180);
      var wave = Math.sin(j * 2.4 + ri * 1.7 + sec * 1.8) * (12 + 75 * spread);
      var wx = S.gx + pt[0] + wave;
      var wy = S.gy + pt[1] + Math.cos(j * 1.9 + ri + sec * 1.4) * (8 + 45 * spread);
      var cx = (wx - v.x) * sx, cy = (wy - v.y) * sy;
      var rad = (30 + 80 * Math.min(1, dist / 500) + (j % 4) * 10) * Math.max(sx, sy);
      if (cx < -rad || cy < -rad || cx > ctx.canvas.width + rad || cy > ctx.canvas.height + rad) continue;
      var alpha = Math.min(1, phase * 12) * (1 - smogEase((phase - 0.72) / 0.28));
      alpha *= fade * smogEase(sec / 0.35) * (ri >= 5 ? 0.35 : 0.55);
      ctx.globalAlpha = alpha;
      ctx.drawImage(smogPuff(j % 3 === 0), cx - rad, cy - rad * 0.8, rad * 2, rad * 1.6);
    }
  });
  /* Dense haze billowing directly out of the gym doorway. */
  for (var k = 0; k < 22; k++) {
    var q = (k / 22 + sec * 0.65) % 1;
    var emitted = sec - q / 0.65;
    if (emitted < 0 && sec < 1.6 && q > sec * 0.65) continue;
    var dx = Math.sin(k * 2.7) * (35 + q * 150);
    var dy = -15 + q * 330;
    var px = (S.gx + dx - v.x) * sx, py = (S.gy + dy - v.y) * sy;
    var pr = (45 + q * 115) * Math.max(sx, sy);
    ctx.globalAlpha = fade * smogEase(sec / 0.3) * Math.sin(Math.PI * q) * 0.65;
    ctx.drawImage(smogPuff(k % 2 === 0), px - pr, py - pr * 0.8, pr * 2, pr * 1.6);
  }
  ctx.globalAlpha = 1;
}
function smogEnsureCv() {
  var wd = document.getElementById('world');
  if (!wd) return null;
  if (!_smogCv) {
    _smogCv = document.createElement('canvas');
    _smogCv.id = 'smogCv';
    wd.appendChild(_smogCv);
    _smogCtx = _smogCv.getContext('2d');
  }
  /* Strictly 1x DPR viewport canvas per Item 3 performance spec */
  var w = Math.max(1, wd.clientWidth | 0), h = Math.max(1, wd.clientHeight | 0);
  if (_smogCv.width !== w || _smogCv.height !== h) { _smogCv.width = w; _smogCv.height = h; }
  return _smogCv;
}
var _smogLast = 0;
function smogHide() {
  if (!_smogCv) return;
  if (_smogCv.style.display !== 'none') {
    if (_smogCtx) _smogCtx.clearRect(0, 0, _smogCv.width, _smogCv.height);
    _smogCv.style.display = 'none';
  }
  if (_smogCv.style.opacity) _smogCv.style.opacity = '';
  if (_smogCv.style.zIndex) _smogCv.style.zIndex = '';
}
function smogRender(now) {
  if (W.inside || !W.on) { smogHide(); return; }
  if (now && _smogLast && (now - _smogLast) < 32) return;
  _smogLast = now || performance.now();
  var cv = smogEnsureCv();
  if (!cv || !_smogCtx) return;
  var ctx = _smogCtx, w = cv.width, h = cv.height;
  var st = ch1SmogStage();
  var on = !W.inside && (SAVE.chapter | 0) <= 1 && st < 5 && W.on && (_smogSweep || ch1SmogReleased()); /* v6.7.40: allow indoor-triggered cutaway sweep */
  if (!on) {
    smogHide();
    return;
  }
  if (cv.style.display === 'none') cv.style.display = 'block';
  var v = typeof wfxView === 'function' ? wfxView() : { x: 0, y: 0, w: w, h: h };
  var sx = w / Math.max(1, v.w), sy = h / Math.max(1, v.h);
  var t = (now || performance.now()) * 0.001;
  ctx.clearRect(0, 0, w, h);
  if (_smogSweep && !_smogSweep.started) return;
  /* Coarse world-space grid cells (48px world step) -> billowing dark-violet overlapping clouds */
  var step = 52;
  var x0 = Math.floor((v.x - step * 2) / step) * step;
  var y0 = Math.floor((v.y - step * 2) / step) * step;
  var x1 = v.x + v.w + step * 2, y1 = v.y + v.h + step * 2;
  smogSprites();
  ctx.save();
  var sMax = Math.max(sx, sy);
  for (var wy = y0; wy <= y1; wy += step) {
    for (var wx = x0; wx <= x1; wx += step) {
      var rid = ch1SmogRegion(wx, wy);
      if (!ch1SmogLocked(st, rid)) continue;
      var reveal = smogReveal(wx, wy);
      if (reveal <= 0) continue;
      ctx.globalAlpha = reveal;
      var hsh = Math.sin(wx * 0.017 + wy * 0.023) * 43758.5453;
      hsh = hsh - Math.floor(hsh);
      var driftX = Math.sin(t * (0.45 + hsh * 0.35) + wy * 0.012) * 18;
      var driftY = Math.cos(t * (0.38 + hsh * 0.25) + wx * 0.011) * 14;
      var cx = (wx + driftX - v.x) * sx, cy = (wy + driftY - v.y) * sy;
      var rad = (step * (1.28 + hsh * 0.42)) * sMax;
      ctx.drawImage(_smogDarkSp, cx - rad, cy - rad, rad * 2, rad * 2);
    }
  }
  /* Subtle swirling violet edge mist */
  for (var wy2 = y0; wy2 <= y1; wy2 += step * 2) {
    for (var wx2 = x0; wx2 <= x1; wx2 += step * 2) {
      var rid2 = ch1SmogRegion(wx2, wy2);
      if (!ch1SmogLocked(st, rid2)) continue;
      var edge = !ch1SmogLocked(st, ch1SmogRegion(wx2 + step, wy2)) || !ch1SmogLocked(st, ch1SmogRegion(wx2 - step, wy2)) || !ch1SmogLocked(st, ch1SmogRegion(wx2, wy2 + step)) || !ch1SmogLocked(st, ch1SmogRegion(wx2, wy2 - step));
      if (!edge) continue;
      var reveal2 = smogReveal(wx2, wy2);
      if (reveal2 <= 0) continue;
      ctx.globalAlpha = reveal2;
      var cx2 = (wx2 + Math.sin(t * 0.9 + wy2 * 0.02) * 14 - v.x) * sx;
      var cy2 = (wy2 + Math.cos(t * 0.7 + wx2 * 0.02) * 12 - v.y) * sy;
      var rad2 = step * 1.15 * sMax;
      ctx.drawImage(_smogEdgeSp, cx2 - rad2, cy2 - rad2, rad2 * 2, rad2 * 2);
    }
  }
  ctx.globalAlpha = 1;
  if (_smogSweep) {
    smogDrawStreams(ctx, v, sx, sy, t);
    /* Keep the campus recognizable while the cinematic follows the spreading haze. */
    cv.style.opacity = String(0.58 + 0.42 * smogEase((_smogSweep.u - 0.82) / 0.18));
    cv.style.zIndex = '10';
  } else if (cv.style.opacity || cv.style.zIndex === '10') {
    cv.style.opacity = '';
    cv.style.zIndex = '';
  }
  ctx.restore();
}

/* ---- ITEM 3b: 2-Part Gym Smog-Release Combo (Painted Twilight Cinematic -> Smoke Wipe -> Overworld Takeover) ---- */
function playGymSmogCombo(done, opt) {
  opt = opt || {};
  if (_smogComboCur) return _smogComboCur;
  var host = document.getElementById('smogCombo');
  if (!host) {
    host = document.createElement('div');
    host.id = 'smogCombo';
    host.innerHTML = '<img class="sc-img" src="assets/ch1-scenes/goki_gym_surge_backdrop.webp" alt=""><div class="sc-vig"></div><canvas class="sc-wipe"></canvas><div class="sc-cap"><b></b><span></span></div>';
    document.body.appendChild(host);
  }
  var imgEl = host.querySelector('.sc-img'), capEl = host.querySelector('.sc-cap'),
      capB = capEl.querySelector('b'), capS = capEl.querySelector('span'),
      wipeCv = host.querySelector('.sc-wipe');
  var closed = false, raf = 0, gen = W.scGen | 0;
  var fromInside = !!(W.inside && W.out && W.on && W.ryo && (SAVE.chapter | 0) <= 1);
  var outdoor = (!W.inside || fromInside) && !!W.on && !!W.ryo && (SAVE.chapter | 0) <= 1;
  var p1Ms = opt.part1Ms || 4000, wipeMs = 800, p2Ms = opt.part2Ms || 10000;
  var phase = 1, elapsed = 0, last = performance.now(), panCtl = null, returnFrom = null;
  var cutSnap = null, cutActive = false;
  var entrance = typeof entOf === 'function' ? entOf('gym_s') : null;
  var gx = entrance ? entrance.x : GYM.x, gy = entrance ? entrance.y : GYM.y;
  var sweep = { started: false, gx: gx, gy: gy, front: 0, u: 0, elapsed: 0 };
  var cw = 390, ch = 844, ctx = wipeCv.getContext('2d');

  W.cut = true; W.dlg = true; W.path = [];
  if (W.ryo) W.ryo.v = 0;
  host.style.background = '';
  host.classList.remove('part2');
  host.classList.add('on');
  imgEl.classList.remove('on'); void imgEl.offsetWidth; imgEl.classList.add('on');
  capB.textContent = 'GYM COURTYARD · TWILIGHT';
  capS.textContent = 'Dark-violet smog pours through the gym doors—sealing the campus wings one by one.';
  capEl.classList.add('on');
  cw = host.clientWidth || 390; ch = host.clientHeight || 844;
  wipeCv.width = cw; wipeCv.height = ch; wipeCv.style.opacity = '1';
  if (outdoor && !fromInside) {
    _smogSweep = sweep;
    try { if (typeof helpBannerOff === 'function') helpBannerOff(); } catch (e) {}
    panCtl = { run: function () { updateCamera(); } };
    W.pan = panCtl;
    smogRender(performance.now());
  }
  ev('world:smogcombo:part1');
  try { if (AU && AU.play) AU.play('rumble', { gain: 0.45 }); } catch (e) {}

  var shots = [
    [0, gx, gy + 50],
    [0.27, gx, gy + 100],
    [0.48, 1470, 1740],
    [0.67, 2070, 2110],
    [0.82, 2040, 2520],
    [0.87, 2040, 2520]
  ];
  function enterCutaway() {
    if (!fromInside || cutActive || !W.inside || !W.out) return;
    var wd = document.getElementById('world'), dlgEl = document.getElementById('wdlg'), lc0 = document.getElementById('wloc');
    cutSnap = {
      inside: W.inside, map: map, layer: layer, mw: MW, mh: MH, cell: CELL, gw: GW, gh: GH, grid: GRID,
      camX: W.cam.x, camY: W.cam.y, prevPan: W.pan,
      hadInside: !!(wd && wd.classList.contains('inside')),
      hadInroom: !!(wd && wd.classList.contains('inroom')),
      dlgVis: dlgEl ? dlgEl.style.visibility : '',
      locText: lc0 ? lc0.textContent : null, locClass: lc0 ? lc0.className : null
    };
    cutActive = true;
    /* Temporarily switch live viewport/camera to outdoor campus map; interior entities stay untouched in #wisp */
    W.inside = null;
    map = W.out.map; layer = W.out.layer; MW = W.out.mw; MH = W.out.mh;
    CELL = W.out.cell; GW = W.out.gw; GH = W.out.gh; GRID = W.out.grid;
    if (wd) wd.classList.remove('inside', 'inroom');
    if (dlgEl) dlgEl.style.visibility = 'hidden';
    if (lc0) { lc0.textContent = 'Campus Grounds'; lc0.classList.remove('long', 'xlong'); }
    _smogSweep = sweep;
    try { if (typeof helpBannerOff === 'function') helpBannerOff(); } catch (e) {}
    panCtl = { run: function () { updateCamera(); } };
    W.pan = panCtl;
    layout();
    ev('world:smogcombo:cutaway:enter');
  }
  function exitCutaway() {
    if (!cutActive || !cutSnap) return;
    var s = cutSnap, wd = document.getElementById('world'), dlgEl = document.getElementById('wdlg'), lc0 = document.getElementById('wloc');
    cutActive = false; cutSnap = null;
    W.inside = s.inside;
    map = s.map; layer = s.layer; MW = s.mw; MH = s.mh;
    CELL = s.cell; GW = s.gw; GH = s.gh; GRID = s.grid;
    if (wd) { wd.classList.toggle('inside', s.hadInside); wd.classList.toggle('inroom', s.hadInroom); wd.classList.remove('wfx1'); }
    if (WFX) { WFX.g.style.display = 'none'; WFX.s.style.display = 'none'; WFX.wm.style.display = 'none'; WFX.dr.style.display = 'none'; }
    if (_smogCv && _smogCtx) { _smogCtx.clearRect(0, 0, _smogCv.width, _smogCv.height); _smogCv.style.display = 'none'; _smogCv.style.opacity = ''; _smogCv.style.zIndex = ''; }
    if (dlgEl) dlgEl.style.visibility = s.dlgVis;
    if (lc0 && s.locText != null) { lc0.textContent = s.locText; lc0.className = s.locClass; }
    W.pan = (W.pan === panCtl) ? s.prevPan : W.pan;
    W.cam.x = s.camX; W.cam.y = s.camY; W.camRest = 0;
    layout();
    camera(true);
    ev('world:smogcombo:cutaway:exit');
  }
  function updateCamera() {
    if (!outdoor || closed || phase === 1) return;
    var c;
    if (sweep.u < 0.87) {
      var pt = smogTrack(shots, sweep.u);
      c = camAt(pt[0], pt[1]);
    } else {
      if (!returnFrom) returnFrom = [W.cam.x, W.cam.y];
      var outTgt = fromInside ? (W.inRet || (typeof nurseAt === 'function' ? nurseAt() : [2040, 2520])) : [W.ryo.x, W.ryo.y];
      var target = camAt(outTgt[0], outTgt[1]), f = smogEase((sweep.u - 0.87) / 0.13);
      c = [returnFrom[0] + (target[0] - returnFrom[0]) * f, returnFrom[1] + (target[1] - returnFrom[1]) * f];
    }
    W.cam.x = c[0]; W.cam.y = c[1];
  }
  function finish() {
    if (closed) return; closed = true;
    try { if (root.FFF_NGSKIP) root.FFF_NGSKIP.disarm('ch1:smogCombo'); } catch (eD) {}
    cancelAnimationFrame(raf);
    clearTimeout(watchdog);
    ctx.clearRect(0, 0, cw, ch);
    wipeCv.style.opacity = '0';
    host.classList.remove('on', 'part2');
    host.style.background = '';
    if (_smogSweep === sweep) _smogSweep = null;
    if (_smogCv) { _smogCv.style.opacity = ''; _smogCv.style.zIndex = ''; }
    if (cutActive) {
      exitCutaway();
    } else if (panCtl && W.pan === panCtl) {
      W.pan = null;
      if (W.on && W.ryo) camera(true);
    }
    _smogComboCur = null;
    if ((W.scGen | 0) === gen) { W.cut = false; W.dlg = false; }
    smogRender(performance.now());
    ev('world:smogcombo:end');
    if (typeof done === 'function') done();
  }
  try {
    if (root.FFF_NGSKIP) root.FFF_NGSKIP.arm('ch1:smogCombo', {
      name: 'ch1:smogCombo', chapter: 'any', swallow: 1,
      active: function () { return !closed && host.classList.contains('on'); },
      skip: function () { finish(); }
    });
  } catch (eA) {}

  function beginWipe() {
    phase = 2; elapsed = 0;
    ev('world:smogcombo:wipe');
    if (fromInside) enterCutaway();
    sweep.started = true;
    updateCamera();
    if (outdoor) { camera(true); smogRender(performance.now()); }
    /* The opaque painting covers the camera change; reveal the live gym underneath it. */
    host.style.background = 'transparent';
  }
  function tick(now) {
    if (closed) return;
    if ((W.scGen | 0) !== gen || !W.on) { finish(); return; }
    var dt = Math.max(0, now - last); last = now;
    var pauseEl = document.getElementById('wpause');
    if (W.paused || (pauseEl && pauseEl.classList.contains('on'))) { raf = requestAnimationFrame(tick); return; }
    elapsed += dt;
    ctx.clearRect(0, 0, cw, ch);

    if (phase === 1) {
      /* Animated haze emerging from the painted gym doors. */
      var sec = elapsed / 1000;
      for (var i = 0; i < 30; i++) {
        var q = (i / 30 + sec * 0.28) % 1;
        var side = Math.sin(i * 2.399);
        var x = cw * (0.50 + side * (0.025 + 0.48 * q * q));
        var y = ch * (0.36 + ((i * 7) % 30) / 30 * 0.28 + q * 0.25);
        var r = cw * (0.06 + q * 0.34);
        ctx.globalAlpha = Math.sin(Math.PI * q) * 0.48 * smogEase(sec / 0.6);
        ctx.drawImage(smogPuff(i % 2 === 0), x - r, y - r * 0.75, r * 2, r * 1.5);
      }
      ctx.globalAlpha = 1;
      if (elapsed >= p1Ms) beginWipe();
    } else if (phase === 2) {
      var u = Math.min(1, elapsed / wipeMs);
      sweep.elapsed = elapsed;
      sweep.u = Math.min(0.08, elapsed / p2Ms);
      sweep.front = smogTrack([[0, 0], [0.08, 250]], sweep.u)[0];
      var front = ch * (1.15 - 1.35 * u);
      var g = ctx.createLinearGradient(0, front - 140, 0, front + 140);
      g.addColorStop(0, 'rgba(54, 18, 96, 0)');
      g.addColorStop(0.5, 'rgba(112, 40, 180, ' + (0.88 * Math.sin(Math.PI * u)).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(30, 10, 56, 0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
      if (u >= 0.2) { imgEl.classList.remove('on'); host.classList.add('part2'); }
      if (u >= 0.55 && !sweep.caption) {
        sweep.caption = true;
        capB.textContent = 'CAMPUS GROUNDS';
        capS.textContent = 'Purple haze pours out of Gōki’s Gym and spreads across the school, sealing the wings.';
      }
      updateCamera();
      if (cutActive) { camera(true); smogRender(now); }
      if (u >= 1) {
        phase = 3;
        ev('world:smogcombo:part2');
        try { if (AU && AU.play) AU.play('rumble', { gain: 0.4 }); } catch (e) {}
      }
    } else {
      sweep.elapsed = elapsed;
      sweep.u = Math.min(1, elapsed / p2Ms);
      sweep.front = smogTrack([
        [0, 0], [0.08, 250], [0.24, 650], [0.47, 1250],
        [0.67, 1900], [0.80, 3200], [0.88, 6500], [1, 6500]
      ], sweep.u)[0];
      if (sweep.u >= 0.65 && !sweep.sealedCaption) {
        sweep.sealedCaption = true;
        capS.textContent = 'The closed wings are sealed behind rolling dark-violet smog. Only the Library path stands open.';
      }
      updateCamera();
      if (cutActive) { camera(true); smogRender(now); }
      if (sweep.u >= 1) { finish(); return; }
    }
    raf = requestAnimationFrame(tick);
  }
  /* If the world is unloaded mid-scene, do not leave the player locked. */
  var watchdog = setTimeout(function checkWatchdog() {
    if (closed) return;
    var pauseEl = document.getElementById('wpause');
    if (W.paused || (pauseEl && pauseEl.classList.contains('on')) || document.hidden) {
      watchdog = setTimeout(checkWatchdog, 2000); return;
    }
    finish();
  }, p1Ms + wipeMs + p2Ms + 5000);
  _smogComboCur = { finish: finish };
  raf = requestAnimationFrame(tick);
  return _smogComboCur;
}

/* ---- v6.7.41: Wing-by-Wing Handcrafted Off-Path Rescue Events + Gouki PA + Training Room Reward ---- */
/* Register owv_girl / owv_boy sprite sheets up front so pre-decode & sprite() always find valid images. */
['owv_girl', 'owv_boy'].forEach(function (k) {
  ['walk', 'idle', 'cower', 'map'].forEach(function (p) {
    if (!IMG[k + '_' + p]) IMG[k + '_' + p] = 'world/' + k + '_' + p + '.webp';
  });
  SHC[k + '_walk'] = 8; SHC[k + '_idle'] = 4; SHC[k + '_cower'] = 4;
  BW_IDS[k] = 1;
});
/* v6.7.52: #2 moved off the sealed Main Building doors, #9 off the Cafeteria wall, #4/#6/#13 out from under tree canopies / planter (Ernest). */
var CH1_DRAG_EVENTS = [
  /* Stage 1 — Library route (3 crafted off-path rescue events, Lv 1 — spaced cleanly >= 580 px apart) */
  { id: 1,  stage: 1, lv: 1, arch: 'Street Drag',      x: 2140, y: 2480, tx: 2140, ty: 2160, foes: ['bully1', 'bully2'], vic: 'owv_girl' },
  { id: 2,  stage: 1, lv: 1, arch: 'Cornered Hider',   x: 1520, y: 2490, tx: 1840, ty: 2060, foes: ['bully2', 'bully3'], vic: 'owv_boy' },
  { id: 3,  stage: 1, lv: 1, arch: 'Grip-Break',       x: 910,  y: 2240, tx: 1020, ty: 1920, foes: ['bully1', 'bully3'], vic: 'hina' },
  /* Stage 2 — Art & Music route (3 crafted off-path rescue events, Lv 2) */
  { id: 4,  stage: 2, lv: 2, arch: 'Mid-Sprint Chase', x: 3100, y: 1720, tx: 3240, ty: 1340, foes: ['bully3', 'bully4'], vic: 'kenta' },
  { id: 5,  stage: 2, lv: 2, arch: 'Smog-Edge Shove',  x: 3560, y: 1240, tx: 3560, ty: 940,  foes: ['bully1', 'bully4'], vic: 'art_stu' },
  { id: 6,  stage: 2, lv: 2, arch: 'Ambush Escort',    x: 2780, y: 1820, tx: 2680, ty: 1460, foes: ['bully2', 'bully4'], vic: 'owv_girl' },
  /* Stage 3 — Cafeteria route (3 crafted off-path rescue events, Lv 3) */
  { id: 7,  stage: 3, lv: 3, arch: 'Tug-of-War',       x: 1560, y: 2760, tx: 1560, ty: 2600, foes: ['bully2', 'bully4'], vic: 'cafe_stu' },
  { id: 8,  stage: 3, lv: 3, arch: 'Trance March',     x: 1040, y: 2840, tx: 1040, ty: 2680, foes: ['bully1', 'bully2'], vic: 'mio' },
  { id: 9,  stage: 3, lv: 3, arch: 'Street Drag',      x: 674,  y: 2780, tx: 720,  ty: 2620, foes: ['bully3', 'bully2'], vic: 'owv_boy' },
  /* Stage 4 — Storehouse route (2 crafted off-path rescue events, Lv 4) */
  { id: 10, stage: 4, lv: 4, arch: 'Ambush Escort',    x: 3340, y: 2680, tx: 3340, ty: 2320, foes: ['bully1', 'bully4'], vic: 'yuto' },
  { id: 11, stage: 4, lv: 4, arch: 'Cornered Hider',   x: 3740, y: 3040, tx: 3660, ty: 2880, foes: ['bully2', 'bully3'], vic: 'owv_girl' },
  /* Stage 5 — Courtyard -> Gym (2 crafted off-path rescue events, Lv 5) */
  { id: 12, stage: 5, lv: 5, arch: 'Ambush Escort',    x: 1120, y: 1520, tx: 1120, ty: 1120, foes: ['bully1', 'bully3'], vic: 'owv_boy' },
  { id: 13, stage: 5, lv: 5, arch: 'Tug-of-War',       x: 1800, y: 1340, tx: 1680, ty: 1020, foes: ['bully2', 'bully4'], vic: 'hina' }
];

var CH1_PA_DRAG_LINES = [
  { at: 2, id: 'ch1_pa_drag_1', mood: 'smirk', text: '{slow}Come on, then.{/slow} I saved you seats.' },
  { at: 5, id: 'ch1_pa_drag_2', mood: 'smirk', text: '{slow}Come hungry, Kazan.{/slow} {shout}I always am.{/shout}' },
  { at: 8, id: 'ch1_pa_drag_3', mood: 'angry', text: '{shout}Front row.{/shout} {slow}Don’t keep me waiting.{/slow}' }
];

var CH1_TR_REWARD_OUT = [
  ['aoi', 'Hold on, Ryo. Step inside the training room with me for a second.', { mood: 'neutral', voiceId: 'ch1_tr_reward_1' }]
];
var CH1_TR_REWARD_IN = [
  ['aoi', 'You didn\u2019t leave a single one of those students behind out there. Even when we were running out of time.', { mood: 'smile', voiceId: 'ch1_tr_reward_2' }],
  ['ryo', 'Wasn\u2019t gonna watch them get dragged to the Gym. That\u2019s all.', { mood: 'neutral', voiceId: 'ch1_tr_reward_3' }],
  ['aoi', 'I figured you\u2019d say that. Here \u2014 twenty Spirit Essence. Take it.', { mood: 'smile', voiceId: 'ch1_tr_reward_4' }],
  ['aoi', 'For the battle coming ahead, this\u2019ll give us an edge. Put it into your cards before we face Gouki.', { mood: 'neutral', voiceId: 'ch1_tr_reward_5' }]
];

var _ch1DragLive = {};
var _ch1DragDecoded = false;
function ch1DragPreload() {
  if (_ch1DragDecoded) return;
  _ch1DragDecoded = true;
  var keys = ['bully1_walk', 'bully2_walk', 'bully3_walk', 'bully4_walk', 'owv_girl_cower', 'owv_girl_walk', 'owv_boy_cower', 'owv_boy_walk', 'hina_idle', 'hina_walk', 'kenta_idle', 'kenta_walk', 'mio_idle', 'mio_walk', 'yuto_idle', 'yuto_walk', 'art_stu_cower', 'art_stu_walk', 'cafe_stu_cower', 'cafe_stu_walk'];
  keys.forEach(function (k) {
    if (!IMG[k]) return;
    try { var im = new Image(); im.src = IMG[k]; if (im.decode) im.decode().catch(function () {}); } catch (e) {}
  });
}

function ch1DragRescuedCount() {
  var done = (SAVE && SAVE.ch1DragEv) || {};
  var n = 0;
  for (var i = 0; i < CH1_DRAG_EVENTS.length; i++) {
    if (done[CH1_DRAG_EVENTS[i].id] === 'rescued') n++;
  }
  return n;
}
function ch1DragAllRescued() {
  return ch1DragRescuedCount() >= CH1_DRAG_EVENTS.length;
}

/* ---- v6.7.52 (Ernest): silent speech bubbles for the Ch1 drag groups. Bully line ~3 s, then victim reply ~3 s, alternating while
 * Ryo is within about one phone screen and the group is on camera. Only the nearest such group shows one. One reused element per group. ---- */
var CH1_DRAG_BUB = {
  1: ['Gym. Now. Stop dragging your feet.', 'Let go, please!'],
  2: ['Nowhere left to hide, huh?', 'Leave me alone\u2026'],
  3: ['Loosen that grip.', "I'm not going up there!"],
  4: ['Run all you want. G\u014dki finds everyone.', 'Somebody help!'],
  5: ["Walk into the haze. It doesn't hurt.", "Please\u2026 I can't breathe in there."],
  6: ['Keep walking. Eyes forward.', 'Where are you taking me?'],
  7: ['Let go of the table!', "No! I'm not going!"],
  8: ["That's it. Just keep walking.", '\u2026the gym\u2026 I have to\u2026'],
  9: ["Quit kicking or I'll carry you.", 'Somebody, please!'],
  10: ['G\u014dki asked for you. Move.', "I didn't do anything!"],
  11: ['Found you.', "Don't\u2026 please don't."],
  12: ["Almost there. G\u014dki's waiting.", "I don't want to go\u2026"],
  13: ["You again? You don't get away twice.", 'Not again\u2026 let me go!']
};
var CH1_DRAG_BUB_MS = 3000;
function ch1DragBubHide(o) { if (o && o.bub && o.bubOn) { o.bub.style.display = 'none'; o.bubOn = 0; } }
function ch1DragBubDrop(o) { if (o && o.bub) { if (o.bub.parentNode) o.bub.parentNode.removeChild(o.bub); o.bub = null; o.bubOn = 0; } }
function ch1DragBubTick(now) {
  var r = W.ryo, keys = Object.keys(_ch1DragLive);
  if (!keys.length) return;
  var blocked = !W.on || !r || W.inside || (SAVE.chapter | 0) > 1 || W.fading || W.scr || W.paused || W.pan || W.runUp || W.ambOn || W.busy || W.dlg || W.cut || W.dgFight;
  var best = null, bd = 1e9;
  if (!blocked) {
    var scr = Math.max(W.vw || 390, W.vh || 844) / (W.S || 1); /* one phone screen = its longer side, in world px */
    for (var i = 0; i < keys.length; i++) {
      var o = _ch1DragLive[keys[i]];
      if (!o || !o.active || o.inFight || o.culled) continue;
      var cx = o.vic ? o.vic.x : o.x, cy = o.vic ? o.vic.y : o.y;
      var d = Math.hypot(r.x - cx, r.y - cy);
      if (d > scr || !(typeof visible === 'function' ? visible(cx, cy, 0) : true)) continue;
      if (d < bd) { bd = d; best = o; }
    }
  }
  for (var j = 0; j < keys.length; j++) { var q = _ch1DragLive[keys[j]]; if (q !== best) ch1DragBubHide(q); }
  if (!best) return;
  var L = CH1_DRAG_BUB[best.def.id]; if (!L) return;
  now = now || performance.now();
  if (best.bub && !best.bub.isConnected) { best.bub = null; best.bubOn = 0; } /* back() clears every .wbub2 after a fight */
  if (!best.bub) {
    var b = document.createElement('div');
    b.className = 'wbub2 owwide ch1dbub';
    b.style.cssText += ';animation:none;opacity:1;white-space:normal;max-width:190px;display:none';
    var host = (best.b1 && best.b1.el && best.b1.el.parentNode) || document.getElementById('wsp');
    if (!host) return;
    host.appendChild(b);
    best.bub = b; best.bubT = now; best.bubWho = 0; best.bubTxt = '';
  }
  if (now - best.bubT >= CH1_DRAG_BUB_MS) { var steps = Math.floor((now - best.bubT) / CH1_DRAG_BUB_MS); best.bubT += steps * CH1_DRAG_BUB_MS; if (steps % 2) best.bubWho = best.bubWho ? 0 : 1; }
  var txt = L[best.bubWho ? 1 : 0];
  if (best.bubTxt !== txt) { best.bub.textContent = txt; best.bubTxt = txt; best.bubH = 0; }
  var sp = best.bubWho ? best.vic : best.b1;
  if (!sp) return;
  if (!best.bubH) best.bubH = best.bub.offsetHeight || 26;
  var lx = Math.round(sp.x), ly = Math.round(sp.y - SPH * (sp.k || 1) - 6 + 36 - best.bubH); /* .owwide margin-top -36 */
  if (best.bubX !== lx) { best.bub.style.left = lx + 'px'; best.bubX = lx; }
  if (best.bubY !== ly) { best.bub.style.top = ly + 'px'; best.bubY = ly; }
  if (!best.bubOn) { best.bub.style.display = ''; best.bubOn = 1; best.bub.dataset.who = best.bubWho ? 'vic' : 'bully'; }
  else if (best.bub.dataset.who !== (best.bubWho ? 'vic' : 'bully')) best.bub.dataset.who = best.bubWho ? 'vic' : 'bully';
}

function ch1DragDispose(o) {
  if (!o) return;
  ch1DragBubDrop(o);
  [o.b1, o.b2, o.vic].forEach(function (s) {
    if (!s) return;
    try { if (s.loop && typeof celLoopOff === 'function') celLoopOff(s); } catch (e) {}
    if (s.el && s.el.parentNode) s.el.remove();
  });
}
function ch1DragClear() {
  Object.keys(_ch1DragLive).forEach(function (k) {
    ch1DragDispose(_ch1DragLive[k]);
  });
  _ch1DragLive = {};
}

function ch1DragNearNurse(evDef) {
  var doors = [[2730, 3540], [2760, 3150]];
  if (typeof ENTS !== 'undefined') {
    var live = ENTS.filter(function (e) { return e.b === 'infirmary'; });
    if (live.length) doors = live.map(function (e) { return e.at || [e.x, e.y]; });
  }
  return doors.some(function (d) {
    return Math.hypot(evDef.x - d[0], evDef.y - d[1]) < 450;
  });
}

function ch1DragMakeWalker(id, x, y, fa, isVic) {
  var sh = IMG[id + '_map'] ? (id + '_map') : (IMG[id + '_walk'] ? (id + '_walk') : 'bully1_map');
  var s = sprite(sh, false, isVic ? 0.96 : 1.0); /* v6.7.49: event bullies match Library bullies 1:1 (k=1.0, SPH=86) */
  s.x = x; s.y = y; s.id = id;
  s.bw = IMG[id + '_walk'] ? (id + '_walk') : '';
  s.sheet = s.bw || sh;
  s.el.classList.add('ch1-drag-sp'); s.el.style.filter = 'none';
  s.el.dataset.dragRole = isVic ? 'vic' : 'bully';
  if (isVic) s.el.classList.add('hstu'); else s.el.classList.add('foe');
  s.el.style.pointerEvents = 'none';
  if (s.bw && IMG[s.bw]) {
    s.el.style.backgroundImage = 'url(' + IMG[s.bw] + ')';
    s.el.dataset.bw = s.bw;
    delete s.el.dataset.noimg;
  }
  waddle(s, 0, fa);
  if (isVic) {
    var cowerKey = IMG[id + '_cower'] ? (id + '_cower') : (IMG[id + '_idle'] ? (id + '_idle') : '');
    if (cowerKey && typeof celLoop === 'function') celLoop(s, cowerKey, 0, { ms: 260 });
    s.el.style.zIndex = 101 + Math.round(y);
  }
  return s;
}

function ch1DragSpawn(evDef) {
  if (!evDef || _ch1DragLive[evDef.id] || W.inside || !layer || ch1DragNearNurse(evDef)) return null;
  if (SAVE && SAVE.ch1DragEv && SAVE.ch1DragEv[evDef.id]) return null;
  if (typeof ch1NearSmog === 'function' && ch1NearSmog(evDef.x, evDef.y, 48)) return null;
  ch1DragPreload();
  var b1Id = evDef.foes[0] || 'bully1', b2Id = evDef.foes[1] || 'bully2';
  var vicId = (evDef.vic && (IMG[evDef.vic + '_walk'] || IMG[evDef.vic + '_map'])) ? evDef.vic : 'owv_girl';
  var faHold = -Math.PI / 2;
  var sB1 = ch1DragMakeWalker(b1Id, evDef.x - 30, evDef.y + 4, faHold, false);
  var sB2 = ch1DragMakeWalker(b2Id, evDef.x + 30, evDef.y + 4, faHold, false);
  var sVic = ch1DragMakeWalker(vicId, evDef.x, evDef.y - 6, Math.PI / 2, true);
  sB1.el.dataset.dragId = evDef.id;
  sB2.el.dataset.dragId = evDef.id;
  sVic.el.dataset.dragId = evDef.id;
  var ambQ1 = {
    id: b1Id, s: sB1, hx: sB1.x, hy: sB1.y, fa: faHold, st: 'hold',
    lv: evDef.lv || evDef.stage || 1, dragEv: evDef.id, dragArch: evDef.arch, dragFoes: evDef.foes.slice()
  };
  var ambQ2 = {
    id: b2Id, s: sB2, hx: sB2.x, hy: sB2.y, fa: faHold, st: 'hold',
    lv: evDef.lv || evDef.stage || 1, dragEv: evDef.id, dragArch: evDef.arch, dragFoes: evDef.foes.slice()
  };
  var st = {
    def: evDef, b1: sB1, b2: sB2, vic: sVic, ambQ: ambQ1, ambQ1: ambQ1, ambQ2: ambQ2,
    x: evDef.x, y: evDef.y, state: 'hold', seen: false, active: true, inFight: false, culled: false
  };
  _ch1DragLive[evDef.id] = st;
  ev('world:ch1drag:spawn:' + evDef.id + ':' + evDef.arch);
  return st;
}

function ch1DragAmbTargets() {
  if (W.inside || (SAVE.chapter | 0) > 1) return [];
  var out = [];
  Object.keys(_ch1DragLive).forEach(function (k) {
    var o = _ch1DragLive[k];
    if (!o || !o.active || o.inFight) return;
    if (o.ambQ1 && o.b1 && o.b1.el && o.b1.el.isConnected) out.push(o.ambQ1);
    if (o.ambQ2 && o.b2 && o.b2.el && o.b2.el.isConnected) out.push(o.ambQ2);
  });
  return out;
}

function ch1DragLaunchAmbush(evId, amb) {
  var o = _ch1DragLive[evId];
  if (!o) return;
  o.inFight = true;
  o.active = false;
  [o.b1, o.b2, o.vic].forEach(function (s) { if (s && s.el) s.el.style.visibility = 'hidden'; });
  ev('world:ch1drag:ambush:' + evId + ':' + (amb && amb.side || 'front'));
  W.path = [];
  W.fLv = o.def.lv || o.def.stage || 1;
  fight(o.def.foes.slice(), false, { amb: amb, dragEv: o.def.id, arch: o.def.arch, place: areaName(o.x, o.y) });
}

function ch1DragPlayNextPA(doneCb) {
  var n = ch1DragRescuedCount();
  SAVE.sc = SAVE.sc || {};
  var pick = null;
  for (var i = 0; i < CH1_PA_DRAG_LINES.length; i++) {
    var L = CH1_PA_DRAG_LINES[i];
    if (n >= L.at && !SAVE.sc[L.id]) { pick = L; break; }
  }
  if (!pick) { if (doneCb) doneCb(); return; }
  SAVE.sc[pick.id] = 1;
  save();
  try { if (root.FFF_BATTLE_VOICE && root.FFF_BATTLE_VOICE.stop) root.FFF_BATTLE_VOICE.stop('pa'); } catch (eV) {}
  ev('world:ch1drag:pa:' + pick.id + ':n' + n);
  scene(null, [['gouki', pick.text, { pa: 1, mood: pick.mood, voiceId: pick.id }]], doneCb);
}

function ch1DragAfterFight(win, st, nextCb) {
  var evId = st && st.ctx && st.ctx.dragEv;
  var o = _ch1DragLive[evId];
  var done = SAVE.ch1DragEv || (SAVE.ch1DragEv = {});
  if (win) {
    done[evId] = 'rescued';
    save();
    ev('world:ch1drag:rescued:' + evId + ':total' + ch1DragRescuedCount());
    if (o) ch1DragBubDrop(o);
    if (o && o.vic && o.vic.el && o.vic.el.isConnected && !W.inside) {
      if (o.b1 && o.b1.el) o.b1.el.remove();
      if (o.b2 && o.b2.el) o.b2.el.remove();
      var vs = o.vic;
      vs.el.style.visibility = '';
      try { if (vs.loop && typeof celLoopOff === 'function') celLoopOff(vs); } catch (e) {}
      toast('Student rescued! "Thank you!"');
      var t0 = performance.now(), startX = vs.x, startY = vs.y;
      (function bolt() {
        var dtB = (performance.now() - t0) / 1000;
        if (!vs.el || !vs.el.isConnected || dtB >= 0.9 || W.inside) {
          if (vs.el && vs.el.parentNode) vs.el.remove();
          return;
        }
        vs.x = startX; vs.y = startY + dtB * 130;
        waddle(vs, 4, Math.PI / 2);
        requestAnimationFrame(bolt);
      })();
      delete _ch1DragLive[evId];
    } else {
      ch1DragDispose(o);
      delete _ch1DragLive[evId];
    }
    ch1DragPlayNextPA(nextCb);
  } else {
    ch1DragDispose(o);
    delete _ch1DragLive[evId];
    if (nextCb) nextCb();
  }
}

function ch1DragTick(dt) {
  if (W.u1WinHold) return;
  ch1DragTickBody(dt);
  try { ch1DragBubTick(); } catch (eBub) {}
}
function ch1DragTickBody(dt) {
  if (W.inside || (SAVE.chapter | 0) > 1 || !W.on) { ch1DragClear(); return; }
  if (W.fading || W.scr || W.paused || W.pan || W.runUp || W.ambOn || W.busy || W.dlg || W.cut) return;
  if (W.fading || W.scr || W.paused || W.pan || W.runUp || W.dlg || W.cut || W.busy || W.ambOn) return;
  var st = ch1SmogStage();
  var done = SAVE.ch1DragEv || (SAVE.ch1DragEv = {});
  var r = W.ryo; if (!r) return;

  CH1_DRAG_EVENTS.forEach(function (E) {
    if (E.stage !== st || done[E.id] || _ch1DragLive[E.id]) return;
    if (Math.hypot(r.x - E.x, r.y - E.y) < 520) ch1DragSpawn(E);
  });

  Object.keys(_ch1DragLive).forEach(function (k) {
    var o = _ch1DragLive[k];
    if (!o || !o.active || o.inFight) return;
    if (o.def.stage !== st) { ch1DragDispose(o); delete _ch1DragLive[k]; return; }

    var distR = Math.hypot(r.x - o.x, r.y - o.y);
    var onCam = typeof visible === 'function' ? visible(o.x, o.y, 180) : true;
    if (o.culled !== !onCam) {
      o.culled = !onCam;
      var disp = onCam ? '' : 'none';
      [o.b1, o.b2, o.vic].forEach(function (s) { if (s && s.el) s.el.style.display = disp; });
    }

    if (o.state === 'hold') {
      if (distR < 380) o.seen = true;
      if (o.seen && distR > 560) {
        o.state = 'haul';
        var hp = null;
        try {
          if (typeof findPath === 'function') {
            var fp = findPath(o.x, o.y, o.def.tx, o.def.ty);
            if (fp && fp.length) {
              var cleanFp = fp.filter(function (q) {
                return !(typeof ch1NearSmog === 'function' && ch1NearSmog(q[0], q[1], 16));
              });
              if (cleanFp.length) hp = cleanFp;
            }
          }
        } catch (eFp) {}
        o.haulPath = (hp && hp.length) ? hp : [[o.def.tx, o.def.ty]];
        o.haulIdx = 0;
        try { if (o.vic && o.vic.loop && typeof celLoopOff === 'function') celLoopOff(o.vic); } catch (e) {}
        ev('world:ch1drag:haul:' + o.def.id);
      }
      /* v6.7.49: Never steal an active tap-ambush (W.ambT); support both b1 & b2 and front/back ambushes matching Library bullies */
      if (W.ambT && W.ambT.dragEv === o.def.id) return;
      var dB1 = o.b1 ? Math.hypot(r.x - o.b1.x, r.y - o.b1.y) : 1e9;
      var dB2 = o.b2 ? Math.hypot(r.x - o.b2.x, r.y - o.b2.y) : 1e9;
      var nearQ = dB1 <= dB2 ? o.ambQ1 : o.ambQ2;
      var dNear = Math.min(dB1, dB2);
      if (dNear < 52 && nearQ) {
        var sdH = typeof ambSide === 'function' ? ambSide(nearQ) : 'front';
        if (typeof ambCtxOk === 'function' && ambCtxOk()) {
          if (sdH === 'back') { ambStrike(nearQ, W.run ? 'run' : 'sneak', 'back'); return; }
          if (W.run) { ambStrike(nearQ, 'run', 'front'); return; }
        }
      }
      if (dNear < 36) {
        o.inFight = true;
        o.active = false;
        [o.b1, o.b2, o.vic].forEach(function (s) { if (s && s.el) s.el.style.visibility = 'hidden'; });
        ev('world:ch1drag:engage:' + o.def.id);
        W.path = [];
        W.fLv = o.def.lv || o.def.stage || 1;
        fight(o.def.foes.slice(), false, { dragEv: o.def.id, arch: o.def.arch, place: areaName(o.x, o.y), _owEnemyHit: 1 });
        return;
      }
      return;
    }

    if (o.state === 'haul') {
      if (!o.haulPath || !o.haulPath.length) {
        var fp2 = null;
        try {
          if (typeof findPath === 'function') {
            var rawFp = findPath(o.x, o.y, o.def.tx, o.def.ty);
            if (rawFp && rawFp.length) {
              var cleanFp2 = rawFp.filter(function (q) {
                return !(typeof ch1NearSmog === 'function' && ch1NearSmog(q[0], q[1], 16));
              });
              if (cleanFp2.length) fp2 = cleanFp2;
            }
          }
        } catch (eFp2) {}
        o.haulPath = (fp2 && fp2.length) ? fp2 : [[o.def.tx, o.def.ty]];
        o.haulIdx = 0;
      }
      var idx = o.haulIdx | 0;
      while (idx < o.haulPath.length - 1 && Math.hypot(o.haulPath[idx][0] - o.x, o.haulPath[idx][1] - o.y) <= 12) {
        idx++;
      }
      o.haulIdx = idx;
      var wp = o.haulPath[idx] || [o.def.tx, o.def.ty];
      var dx = wp[0] - o.x, dy = wp[1] - o.y, dist = Math.hypot(dx, dy);
      var isLast = idx >= o.haulPath.length - 1;
      if (!isLast || dist > 16) {
        var spd = 46;
        var step = dist > 0.01 ? Math.min(dist, spd * dt) : 0;
        var nx = dist > 0.01 ? o.x + (dx / dist) * step : o.x;
        var ny = dist > 0.01 ? o.y + (dy / dist) * step : o.y;
        var okW = function (px, py) {
          if (typeof walkableAt === 'function' && !walkableAt(px, py)) return false;
          if (typeof ch1InSmog === 'function' && ch1InSmog(px, py)) return false;
          return true;
        };
        var moved = 0;
        if (okW(nx, ny)) { o.x = nx; o.y = ny; moved = step; }
        else if (okW(o.x, ny)) { o.y = ny; moved = Math.abs(ny - o.y); }
        else if (okW(nx, o.y)) { o.x = nx; moved = Math.abs(nx - o.x); }
        else if (step > 0) { o.x = nx; o.y = ny; moved = step; }
        var fa = Math.atan2(dy, dx);
        o.b1.x = o.x - 28; o.b1.y = o.y + 4;
        o.b2.x = o.x + 28; o.b2.y = o.y + 4;
        o.vic.x = o.x; o.vic.y = o.y - 6;
        if (o.ambQ1) { o.ambQ1.hx = o.b1.x; o.ambQ1.hy = o.b1.y; o.ambQ1.fa = fa; }
        if (o.ambQ2) { o.ambQ2.hx = o.b2.x; o.ambQ2.hy = o.b2.y; o.ambQ2.fa = fa; }
        if (onCam) {
          waddle(o.b1, moved || step, fa);
          waddle(o.b2, moved || step, fa);
          waddle(o.vic, moved || step, fa);
          o.vic.el.style.zIndex = 101 + Math.round(o.vic.y);
        }
        if (W.ambT && W.ambT.dragEv === o.def.id) return;
        var dH1 = Math.hypot(r.x - o.b1.x, r.y - o.b1.y), dH2 = Math.hypot(r.x - o.b2.x, r.y - o.b2.y);
        var nearHQ = dH1 <= dH2 ? o.ambQ1 : o.ambQ2, dHNear = Math.min(dH1, dH2);
        if (dHNear < 52 && nearHQ) {
          var sdHaul = typeof ambSide === 'function' ? ambSide(nearHQ) : 'front';
          if (typeof ambCtxOk === 'function' && ambCtxOk()) {
            if (sdHaul === 'back') { ambStrike(nearHQ, W.run ? 'run' : 'sneak', 'back'); return; }
            if (W.run) { ambStrike(nearHQ, 'run', 'front'); return; }
          }
        }
        if (dHNear < 36) {
          o.inFight = true; o.active = false;
          [o.b1, o.b2, o.vic].forEach(function (s) { if (s && s.el) s.el.style.visibility = 'hidden'; });
          ev('world:ch1drag:engage:' + o.def.id);
          W.path = []; W.fLv = o.def.lv || o.def.stage || 1;
          fight(o.def.foes.slice(), false, { dragEv: o.def.id, arch: o.def.arch, place: areaName(o.x, o.y), _owEnemyHit: 1 });
        }
      } else {
        o.active = false;
        done[o.def.id] = 'taken';
        SAVE.gndTaken = (SAVE.gndTaken | 0) + 1;
        save();
        ch1DragDispose(o);
        delete _ch1DragLive[k];
        ev('world:ch1drag:taken:' + o.def.id);
      }
    }
  });
}

/* ---- v6.7.41: Forced Scripted Training Room Reward Scene (After Final Nurse Shiraishi Turn-In) ---- */
var _ch1TrRewardBusy = false;
function ch1TrainRewardEligible() {
  if ((SAVE.chapter | 0) > 1) return false;
  if (SAVE.sc && SAVE.sc.ch1TrReward) return false;
  var finalNurseDone = !!((SAVE.qd && SAVE.qd.q_mb_field) || (typeof minisLeft === 'function' && minisLeft() === 0 && SAVE.qa === 'q_gouki'));
  if (!finalNurseDone) return false;
  return ch1DragAllRescued();
}
function ch1TrainRewardRun() {
  if (_ch1TrRewardBusy) return;
  _ch1TrRewardBusy = true;
  SAVE.sc = SAVE.sc || {};
  SAVE.sc.ch1TrReward = 1;
  save();
  W.scr = (W.scr | 0) + 1;
  W.cut = 1; W.cutRun = null;
  W.path = [];
  if (W.ryo) {
    W.ryo.v = 0; W.ryo.moving = false;
    W.ryo.dir = 2;
    try { animWalk(W.ryo, 0); } catch (eA) {}
    place(W.ryo, 0);
  }
  if (W.aoi && W.ryo) {
    var ax = W.ryo.x + 56, ay = W.ryo.y;
    if (typeof okAt === 'function' && !okAt(ax, ay)) {
      if (okAt(W.ryo.x + 42, ay)) ax = W.ryo.x + 42;
      else if (okAt(W.ryo.x + 48, ay - 28)) { ax = W.ryo.x + 48; ay = W.ryo.y - 28; }
      else if (okAt(W.ryo.x, ay - 44)) { ax = W.ryo.x; ay = W.ryo.y - 44; }
    }
    W.aoi.x = ax; W.aoi.y = ay; W.aoi.dir = 1;
    W.aoi.v = 0; W.aoi.moving = false; W.aoi.actMove = 1;
    if (W.aoi.el) { W.aoi.el.style.display = ''; W.aoi.el.style.visibility = ''; }
    try { animWalk(W.aoi, 0); } catch (eA2) {}
    place(W.aoi, 0);
  }
  camera(true);
  try { if (root.FFF_BATTLE_VOICE && root.FFF_BATTLE_VOICE.stop) root.FFF_BATTLE_VOICE.stop('tr_reward'); } catch (eV) {}
  ev('world:ch1:train_reward:start');
  scene(null, CH1_TR_REWARD_OUT, function () {
    intFade(function () {
      intGo('train');
      W.cut = 1; W.cutRun = null;
      if (W.ryo) {
        W.ryo.x = 240; W.ryo.y = 395; W.ryo.dir = 2;
        W.ryo.v = 0; W.ryo.moving = false;
        try { animWalk(W.ryo, 0); } catch (eA3) {}
        place(W.ryo, 0);
      }
      if (W.aoi) {
        W.aoi.x = 304; W.aoi.y = 395; W.aoi.dir = 1;
        W.aoi.v = 0; W.aoi.moving = false; W.aoi.actMove = 1;
        if (W.aoi.el) { W.aoi.el.style.display = ''; W.aoi.el.style.visibility = ''; }
        try { animWalk(W.aoi, 0); } catch (eA4) {}
        place(W.aoi, 0);
      }
      if (W.ryo && W.aoi) {
        W.trail = [];
        for (var ti = 0; ti <= 20; ti++) W.trail.push([W.aoi.x + (W.ryo.x - W.aoi.x) * ti / 20, W.aoi.y + (W.ryo.y - W.aoi.y) * ti / 20]);
      }
      camera(true);
    }, function () {
      scene(null, CH1_TR_REWARD_IN, function () {
        SAVE.ess = (SAVE.ess | 0) + 20;
        save();
        try { hud(); } catch (eH) {}
        toast('+20 Spirit Essence');
        ev('world:ch1:train_reward:20:' + SAVE.ess);
        if (W.aoi) W.aoi.actMove = 0;
        W.cut = 0; W.cutRun = null;
        W.scr = Math.max(0, (W.scr | 0) - 1);
        W.dlg = false; W.busy = false;
        if (W.ryo && W.aoi) {
          W.trail = [];
          for (var ti2 = 0; ti2 <= 20; ti2++) W.trail.push([W.aoi.x + (W.ryo.x - W.aoi.x) * ti2 / 20, W.aoi.y + (W.ryo.y - W.aoi.y) * ti2 / 20]);
        }
        _ch1TrRewardBusy = false;
      });
    });
  });
}
function ch1TrainRewardCheck() {
  if (_ch1TrRewardBusy || !W.inside || W.inside.id !== 'hall') return;
  if (W.fading || W.scr || W.paused || W.pan || W.runUp || W.dlg || W.cut || W.busy) return;
  if (!ch1TrainRewardEligible()) return;
  var r = W.ryo; if (!r) return;
  if (r.x <= 1620 && r.x >= 1320) ch1TrainRewardRun();
}

var wfxWd = null, wfxGm = null, wfxPs = null;
function wfxTick() {
  var on = wfxOn(), wd = wfxWd || (wfxWd = $('#world'));
  var live = !!(on && wd && !wd.classList.contains('behind') && !(wfxGm || (wfxGm = document.getElementById('game')) ? wfxGm.classList.contains('on') : false));
  if (wd.classList.contains('wfx1') !== live) wd.classList.toggle('wfx1', live);
  if (WFX) { WFX.g.style.display = live && !WFX.gOff ? '' : 'none'; WFX.s.style.display = live ? '' : 'none'; WFX.wm.style.display = live && WFX.wmA > 0 ? 'block' : 'none'; WFX.dr.style.display = live && WFX.drA > 0 ? 'block' : 'none'; }
  if (!live) { if (typeof smogHide === 'function') smogHide(); return; }
  var X = WFX || wfxInit(), v = wfxView(), now = performance.now(), rm = wfxRM();
  /* v6.5.18: map weather at the display rate; still holds under menus */
  var dt = X.last ? Math.min(0.05, (now - X.last) / 1000) : 0; X.last = now; try { smogRender(now); ch1DragTick(dt); } catch (eSm) {}
  var hold = !!((wfxPs || (wfxPs = $('#wpause'))).classList.contains('on'));
  /* v6.5.64 post-fog: cl 0..1 is how far the Ch1 weather has cleared (all four relay bosses beaten). It eases over ~5 s of live map time
   * after Bando falls, snaps on a load / new game (SAVE.mb is a new object) and when going back (new game). pd is the puddle life: it
   * thins while the rain stops, then ripples keep slowing and fade out over ~45 s more. Everything off = nothing drawn but petals. */
  var ml = minisLeft(), tgt = ml === 0 ? 1 : 0;
  if (X.tg !== tgt) { var tg0 = X.tg; X.tg = tgt; if (tg0 != null) { try { wMus(); } catch (eM) {} } } /* the grounds track changes once, with the usual slow fade (Hitman -> map_post) */
  if (X.cl == null || X.mbr !== SAVE.mb || tgt < X.cl) { X.cl = tgt; X.snap = 1; X.pdt = tgt ? 45 : 0; X.mbr = SAVE.mb; }
  else if (X.cl < tgt) { X.snap = 0; X.cl = Math.min(tgt, X.cl + dt / 5); }
  if (hold) return; /* v6.5.19: pause weather under the menu only; keep rain moving during cutscenes and dialogue */
  var sim = hold || rm ? 0 : dt;
  /* sizes: the ground canvas covers the view plus a margin, in map units, inside the scaled map */
  var M = 80, dpr = Math.min(1.5, root.devicePixelRatio || 1), gw = Math.ceil(v.w + M * 2), gh = Math.ceil(v.h + M * 2), key = gw + 'x' + gh + '@' + v.S.toFixed(3); /* v6.5.17: weather canvas DPR <= 1.5 */
  if (X.key !== key) { X.key = key; X.g.style.width = gw + 'px'; X.g.style.height = gh + 'px'; X.g.width = Math.ceil(gw * v.S * dpr); X.g.height = Math.ceil(gh * v.S * dpr);
    X.s.width = Math.ceil(W.vw * dpr); X.s.height = Math.ceil(W.vh * dpr); }
  var ox = Math.floor(v.x - M), oy = Math.floor(v.y - M); X.g.style.left = ox + 'px'; X.g.style.top = oy + 'px';
  var cs = X.cl * X.cl * (3 - 2 * X.cl), clr = X.cl >= 1; /* smoothstep */
  if (clr) X.pdt = Math.min(45, X.pdt + dt); X.pd = clr ? 0.6 * (1 - X.pdt / 45) : 1 - 0.4 * cs; if (X.pd < 0.02) X.pd = 0;
  var wa = Math.round(cs * 1000) / 1000; if (wa !== X.wmA) { X.wmA = wa; X.wm.style.opacity = wa; X.wm.style.display = wa ? 'block' : 'none'; }
  var da = Math.round((1 - cs) * (ml === 1 ? 0.74 : 1) * 1000) / 1000; if (da !== X.drA) { X.drA = da; X.dr.style.opacity = da; X.dr.style.display = da ? 'block' : 'none'; } /* sun3-overworld-dread: dark until Bando; lighter at three down; gone with the lift (same ease as #wwarm) */
  var nF = clr ? 0 : (ml === 1 ? 4 : 6), nR = rm || clr ? 0 : Math.ceil(55 * (1 - cs)), nP = rm || cs < 0.5 ? 0 : 18, i; /* sun3-overworld-dread: thinner rain, no petals until the lift */
  /* a door, a fade or a long camera jump: everything restarts inside the new view */
  if (X.vx == null || Math.abs(v.x - X.vx) > v.w * 1.5 || Math.abs(v.y - X.vy) > v.h * 1.5) { X.fogs = []; X.pets = []; X.rip = []; }
  X.vx = v.x; X.vy = v.y;
  while (X.fogs.length < nF) X.fogs.push(wfxFog({}, v, true)); if (X.fogs.length > nF) X.fogs.length = nF;
  while (X.pets.length < nP) X.pets.push(wfxPet({}, v, !!X.snap)); if (X.pets.length > nP) X.pets.length = nP;
  while (X.rain.length < nR) X.rain.push(wfxDrop({}, true)); if (X.rain.length > nR) X.rain.length = nR;
  X.t += sim;
  /* ---- ground layer (map units) ---- */
  var gOff = !X.pd && !X.rip.length; owFogTick(X, v, sim, 1 - cs); /* sun3-overworld-dread: the fog banks are DOM layers now (owFogTick), the canvas only holds the ripples */ /* nothing left on the ground: hide and skip the whole layer */
  if (gOff !== X.gOff) { X.gOff = gOff; X.g.style.display = gOff ? 'none' : ''; }
  var c = X.gx, k = v.S * dpr, fa = 1 - cs;
  if (!gOff) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, X.g.width, X.g.height); c.setTransform(k, 0, 0, k, -ox * k, -oy * k);
  /* sun3-overworld-dread: fog banks moved to owFogTick (DOM layers) */
  if (!rm) { X.ripT -= sim; if (X.ripT <= 0 && sim > 0 && X.pd) { X.ripT = wfxR(0.12, 0.28) / (0.15 + 0.85 * X.pd);
      for (var tr = 0; tr < 6; tr++) { var rx = v.x + Math.random() * v.w, ry = v.y + Math.random() * v.h; if (walkableAt(rx, ry) && X.rip.length < 22) { X.rip.push({ x: rx, y: ry, t: 0, m: wfxR(14, 22), k: 0.4 + 0.6 * X.pd }); break; } } }
    c.lineWidth = 2.0 / v.S;
    for (i = X.rip.length - 1; i >= 0; i--) { var p = X.rip[i]; p.t += sim * (p.k || 1); if (p.t > 1.4) { X.rip.splice(i, 1); continue; }
      for (var ring = 0; ring < 2; ring++) { var u = (p.t - ring * 0.28) / 1.1; if (u <= 0 || u >= 1) continue;
        c.globalAlpha = 0.70 * (1 - u) * X.pd; c.strokeStyle = '#6e849c'; c.beginPath(); c.ellipse(p.x, p.y, 2 + p.m * u, (2 + p.m * u) * 0.45, 0, 0, 6.2832); c.stroke(); } } }
  c.globalAlpha = 1; }
  else if (X.rip.length) X.rip.length = 0;
  /* ---- sky layer (screen px): light rain + world-anchored petals ---- */
  var sx = X.sx; sx.setTransform(dpr, 0, 0, dpr, 0, 0); sx.clearRect(0, 0, W.vw, W.vh);
  if (X.rain.length) { sx.strokeStyle = '#8a9bb0'; sx.lineWidth = 1.65; var tx = -0.21; // the old tiles leaned 12deg; same slant
    sx.beginPath(); var ra = 0, rn = 0;
    for (i = 0; i < X.rain.length; i++) { var d = X.rain[i]; d.y += d.v * sim; d.x += d.v * tx * sim; if (d.y > W.vh + 20 || d.x < -40) wfxDrop(d, false);
      ra += d.a; rn++; sx.moveTo(d.x, d.y); sx.lineTo(d.x + d.l * 0.21, d.y - d.l); } sx.globalAlpha = (rn ? ra / rn : 0.24) * (1 - 0.6 * cs); sx.stroke(); }
  for (i = 0; i < X.pets.length; i++) { var pe = X.pets[i];
    pe.x += (pe.vx + 9 * Math.sin(X.t * 1.1 + pe.ph)) * sim; pe.y += pe.vy * sim; pe.rot += pe.vr * sim; pe.fl += pe.vf * sim;
    if (pe.y > v.y + v.h + 30 || pe.x < v.x - 40 || pe.x > v.x + v.w * 1.3) wfxPet(pe, v, false);
    var qx = (pe.x - v.x) * v.S, qy = (pe.y - v.y) * v.S, z = pe.s * Math.max(0.7, v.S);
    sx.globalAlpha = 0.88; sx.save(); sx.translate(qx, qy); sx.rotate(pe.rot); sx.scale(1, 0.3 + 0.7 * Math.abs(Math.cos(pe.fl))); sx.drawImage(X.pet, -z / 2, -z / 2, z, z); sx.restore(); }
  sx.globalAlpha = 1;
}
(function () { var cam0 = camera; camera = function (force) { var r = cam0.apply(this, arguments); try { wfxTick(); } catch (e) { if (!W.wfxErr) { W.wfxErr = 1; if (root.console) console.warn('WFX ' + (e && e.stack || e)); } } return r; }; })();
