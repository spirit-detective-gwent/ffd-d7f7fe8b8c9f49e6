/* tools/castredraw/cast.js (cast pass, item 8): the rest of the Chapter 1 cast on the shared code-painted rig (tools/ryoaoi/ra.js, the
 * Flip-type 2.5D cel rig). One VARS entry per character, cloned from RYO and re-proportioned / re-coloured; slim unless the character is
 * clearly big. Never generated; baked once by bake.py. H = target standing height in px in a 208x272 cell (the old sprite's height). */
(function () {
  var F = RA, R = F.VARS.RYO;
  function mk(o) { var G = JSON.parse(JSON.stringify(R)); for (var k in o) G[k] = (k === 'COL' || k === 'coat') ? Object.assign({}, R[k], o[k]) : o[k]; return G; }
  /* Bando Shinji, the track captain (mb_field): red headband over spiky dark-brown hair, open black track jacket over a grey tee,
   * black track pants with a white stripe down the seam, white trainers, the purple aura. Lean runner's build. */
  F.VARS.BANDO = mk({ H: 248, aura: 1, knRyo: 1,
    S: { hipY: 93, hipX: 9.4, thigh: 49, shin: 46, foot: 19, torso: 59, shX: 19.5, uarm: 29, farm: 27, neck: 5.5, headR: 19.5 },
    COL: { coat: '#202028', coatIn: '#2c2c36', trim: '#34343f', shirt: '#8d8f99', cuff: '#202028', pants: '#1d1d25', skin: '#dfa880', hair: '#3a2418', hairD: '#5a3a28', brow: '#2a1810', belt: '#18171e' },
    triOv: { '#202028': { h: 'rgb(60,60,74)', s: 'rgb(16,16,22)' }, '#1d1d25': { h: 'rgb(56,56,70)', s: 'rgb(14,14,20)' } },
    coat: { gap: 0.2, len: 22, zip: 1, buttons: 0 }, chest: 'tee', hair: 'crew', band: 1, bandC: '#c8262e', bandSun: 0, track: 1, chestW: 11, legR: [9.8, 8.6, 7.0], armR: [6.4, 5.8], collar: 3.2, fringeUp: 0 });
  /* Mizuno Kei, the library monitor (mb_lib): neat short black hair, thin black glasses, a closed black gakuran with a yellow armband,
   * dark shoes. Slight, upright, the most composed of the four. */
  F.VARS.MIZUNO = mk({ H: 241, aura: 0, knRyo: 1,
    S: { hipY: 92, hipX: 8.8, thigh: 48, shin: 45, foot: 18, torso: 58, shX: 17.5, uarm: 28, farm: 26, neck: 6, headR: 19 },
    COL: { coat: '#1d1c24', coatIn: '#292832', trim: '#383644', shirt: '#1d1c24', cuff: '#1d1c24', pants: '#1b1a22', shoe: '#2a2832', sole: '#121117', skin: '#efcaa8', hair: '#121118', hairD: '#2a2a38', brow: '#121118', belt: '#141218' },
    triOv: { '#1d1c24': { h: 'rgb(56,54,68)', s: 'rgb(14,13,19)' }, '#1b1a22': { h: 'rgb(52,50,64)', s: 'rgb(13,12,18)' } },
    coat: { gap: 0.0, len: 30, rT: 17, rM: 16.2, rB: 18 }, chest: 'plain', hair: 'neat', scowl: 0, specs: 1, prop: 'book', armband: 'R', armbandC: '#d8b030', shoeDark: 1, loafer: 1, chestW: 10, legR: [9.4, 8.4, 6.8], armR: [6.0, 5.4], collar: 4.2, fringeUp: 0 });
})();
