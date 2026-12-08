/* tools/goukiredraw/gouki.js (cast pass, item 8): Gouki Daimon on the shared code-painted rig (tools/ryoaoi/ra.js, the Flip-type 2.5D rig).
 * THICK build (Erik t1742u): broad shoulders and chest, big heavy arms matching the old sprite's mass, a touch taller than Ryo. Closed black gakuran with gold buttons and a
 * high collar, red armband on his left upper arm, short spiky black crew cut, stern brows, tan skin, dark shoes, the purple aura wisps of his
 * overworld look. Never generated; baked once by bake.py. */
(function () {
  var F = RA, R = F.VARS.RYO, G = JSON.parse(JSON.stringify(R));
  G.S = { hipY: 94, hipX: 12.8, thigh: 49, shin: 46, foot: 21, torso: 63, shX: 27, uarm: 31, farm: 29, neck: 5, headR: 19.5 };
  G.COL = Object.assign({}, R.COL, { coat: '#1e1d25', coatIn: '#2a2832', trim: '#3a3846', shirt: '#1e1d25', cuff: '#1e1d25', pants: '#1c1b23', shoe: '#2c2a33', sole: '#121117',
    skin: '#d9a27a', hair: '#121116', hairD: '#2a2a36', brow: '#121116', belt: '#141218' });
  G.triOv = { '#1e1d25': { h: 'rgb(56,54,68)', s: 'rgb(14,13,19)' }, '#1c1b23': { h: 'rgb(52,50,64)', s: 'rgb(13,12,18)' } };
  G.coat = Object.assign({}, R.coat, { gap: 0.0, len: 30, rT: 26, rM: 26.5, rB: 27 });
  G.chest = 'plain'; G.hair = 'crew'; G.armband = 'R'; G.chestW = 16; G.legR = [13.8, 12.2, 9.6]; G.armR = [10.2, 9.0]; G.collar = 4.2; G.fringeUp = 0; G.shoeDark = 1; G.loafer = 1; G.knRyo = 1;
  F.VARS.GOUKI = G;
})();
