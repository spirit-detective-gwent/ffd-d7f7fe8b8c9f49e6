/* tools/takedown/enemy.js: generic enemy builds on the shared rig (tools/ryoaoi/ra.js) for the paired stealth takedowns.
 * THUG_S slim delinquent (open navy gakuran, white tee, pompadour), THUG_T thick bruiser (wide frame, heavy limbs, punch perm, dark jacket).
 * Code-painted, never generated. */
(function () {
  var F = RA, R = F.VARS.RYO;
  function mk(o) { var G = JSON.parse(JSON.stringify(R)); for (var k in o) G[k] = (k === 'COL' || k === 'coat') ? Object.assign({}, R[k], o[k]) : o[k]; return G; }
  F.VARS.THUG_S = mk({ S: { hipY: 91, hipX: 9.6, thigh: 47, shin: 44, foot: 19, torso: 58, shX: 19.5, uarm: 28, farm: 26, neck: 5.5, headR: 19.5 },
    COL: { coat: '#2a3150', coatIn: '#363e60', trim: '#454e74', shirt: '#e8e6e0', cuff: '#2a3150', pants: '#232842', skin: '#d8a27c', hair: '#2a1c14', hairD: '#4a3426', brow: '#2a1c14' },
    coat: { gap: 0.2, buttons: 1 }, chest: 'tee', hair: 'pomp', scowl: 1, knRyo: 1, chestW: 11, legR: [10.4, 9.2, 7.4], armR: [6.6, 6.0] });
  F.VARS.THUG_T = mk({ S: { hipY: 92, hipX: 12.5, thigh: 47, shin: 44, foot: 21, torso: 62, shX: 26, uarm: 30, farm: 28, neck: 5, headR: 20.5 },
    COL: { coat: '#2b2a30', coatIn: '#38363e', trim: '#46444e', shirt: '#7a2a2a', cuff: '#2b2a30', pants: '#26252b', skin: '#c99068', hair: '#18161a', hairD: '#302c34', brow: '#18161a' },
    coat: { gap: 0.18, rT: 25, rM: 26.5, rB: 26, buttons: 0 }, chest: 'tee', hair: 'perm', scowl: 1, knRyo: 1, chestW: 15.5, legR: [13.6, 12, 9.4], armR: [9.0, 8.0], collar: 3.2 });
})();
