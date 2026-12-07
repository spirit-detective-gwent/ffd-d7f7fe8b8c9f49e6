/* tools/castredraw/males.js (cast pass t1747u/t1748u): the shared male-student base = the approved Bando / Mizuno slim build (cast.js), and the
 * thick variant = Gouki's build (goukiredraw/gouki.js numbers) for genuinely big guys only. Each student = base + overlay (outfit colours, hair,
 * glasses, chest). Sota keeps his own smaller build (not here). Code-painted, never generated. */
(function () {
  var F = RA, R = F.VARS.RYO;
  function deep(o) { return JSON.parse(JSON.stringify(o)); }
  var SLIM = { H: 240, S: { hipY: 93, hipX: 9.4, thigh: 49, shin: 46, foot: 19, torso: 59, shX: 19.5, uarm: 29, farm: 27, neck: 5.5, headR: 19.5 }, chestW: 11, legR: [9.8, 8.6, 7.0], armR: [6.4, 5.8], knRyo: 1, fringeUp: 0, scowl: 0 };
  var THICK = { H: 250, S: { hipY: 94, hipX: 12.8, thigh: 49, shin: 46, foot: 21, torso: 63, shX: 27, uarm: 31, farm: 29, neck: 5, headR: 19.5 }, chestW: 16, legR: [13.8, 12.2, 9.6], armR: [10.2, 9.0], knRyo: 1, fringeUp: 0, scowl: 1,
    coat: { rT: 26, rM: 26.5, rB: 27 } };
  function boy(base, o) { var G = deep(R), B = deep(base); o = deep(o);
    [B, o].forEach(function (L) { for (var k in L) G[k] = (k === 'COL' || k === 'coat' || k === 'S') ? Object.assign({}, G[k] || {}, L[k]) : L[k]; }); return G; }
  F.MSLIM = function (o) { return boy(SLIM, o || {}); }; F.MTHICK = function (o) { return boy(THICK, o || {}); };
  var GAK = { coat: '#1e1d25', coatIn: '#2a2832', trim: '#3a3846', cuff: '#1e1d25', pants: '#1c1b23', belt: '#141218' };
  /* Gouki's crew */
  F.VARS.BULLY1 = F.MSLIM({ aura: 1, mapW: 63, COL: Object.assign({}, GAK, { hair: '#e0c050', hairD: '#f0dc80', brow: '#a08030', skin: '#e0a880', shirt: '#e0a880' }), coat: { gap: 0.32, buttons: 1 }, chest: 'tee', hair: 'pomp', scowl: 1 });
  F.VARS.BULLY2 = F.MTHICK({ aura: 1, mapW: 65, COL: Object.assign({}, GAK, { shirt: '#ecebe6', hair: '#151418', skin: '#d39a74' }), coat: { gap: 0.25 }, chest: 'tee', hair: 'crew' });
  F.VARS.BULLY4 = F.MSLIM({ aura: 1, mapW: 61, COL: Object.assign({}, GAK, { shirt: '#8d8f99', hair: '#c8342a', hairD: '#e05a40', brow: '#8a2018', skin: '#e8b48c' }), coat: { gap: 0.25 }, chest: 'tee', hair: 'crew', scowl: 1 });
  /* named / walker students */
  F.VARS.KENTA = F.MSLIM({ mapW: 84, COL: { coat: '#24305a', coatIn: '#303c68', trim: '#3c4878', cuff: '#24305a', pants: '#26252e', shirt: '#ecebe6', hair: '#5a3a22', hairD: '#7a5636', brow: '#4a2a14' }, coat: { gap: 0.05, buttons: 1 }, chest: 'tee', hair: 'neat', specs: 1, loafer: 1, shoeDark: 1 });
  F.VARS.YUTO = F.MSLIM({ mapW: 82, COL: { coat: '#8a8c96', coatIn: '#9a9ca6', trim: '#a0a2ac', cuff: '#ecebe6', pants: '#26252e', shirt: '#ecebe6', hair: '#6a4426', hairD: '#8a6040', brow: '#4a2a14' }, coat: { gap: 0.0, len: 18 }, chest: 'tee', hair: 'neat', loafer: 1, shoeDark: 1 });
  F.VARS.ART_STU = F.MSLIM({ mapW: 83, COL: Object.assign({}, GAK, { shirt: '#ecebe6', hair: '#4a2c18', hairD: '#6a4428', brow: '#3a2010' }), coat: { gap: 0.3 }, chest: 'tee', hair: 'curly' });
  F.VARS.CAFE_STU = F.MSLIM({ mapW: 84, COL: { coat: '#d8c89a', coatIn: '#c4b486', trim: '#cab98c', cuff: '#d8c89a', pants: '#26252e', shirt: '#ecebe6', hair: '#151418' }, coat: { gap: 0.15, buttons: 1 }, chest: 'tee', hair: 'crew', loafer: 1, shoeDark: 1 });
  F.VARS.HALL_MON = F.MSLIM({ mapW: 102, COL: Object.assign({}, GAK, { shirt: '#1e1d25', hair: '#151418', skin: '#ecc4a0' }), coat: { gap: 0.0, len: 30 }, chest: 'plain', hair: 'neat', armband: 'R', armbandC: '#c8262e', collar: 4.2, loafer: 1, shoeDark: 1 });
  /* thick: Kurata Tetsu, the cafeteria boss (cream work shirt under an open dark coat, buzz cut) */
  F.VARS.KURATA = F.MTHICK({ mapW: 80, COL: Object.assign({}, GAK, { shirt: '#ece2c8', hair: '#151418', skin: '#d39a74' }), coat: { gap: 0.3 }, chest: 'tee', hair: 'crew', aura: 1 });
})();
