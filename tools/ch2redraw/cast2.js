/* tools/ch2redraw/cast2.js (forked from tools/punksredraw/punks.js): Ch2 batch-1 cast (Boso Rider K1, Dock Hand K2, Hustler, Foreman Masa, Goda, Sabu) on the same rig.
 * Original header: Nails' crew (the Leopard Punks: Murasaki Y1, Leopard Y2, Hachimaki Y3), painted from scratch by code.
 * No source bitmaps, nothing generated. Same 2.5D cel rig as tools/flipredraw/flip.js (3D joints turned to the facing and projected,
 * depth-sorted capsules and coat panels, ink outlines, flat 3-tone cel fills: base / +28% light / x0.62 shade, the FFF_YK rule).
 * One wardrobe + build per look (PUNK.use('Y1'|'Y2'|'Y3')). Baked once to world/c2_punkY*_*.webp and world/c2x_act_punkY*.webp by
 * bake.py (in place of the old boxy sheets, same layouts); the game never runs this file. */
(function (root) {
  'use strict';
  var INK = '#1a1220', PI = Math.PI;
  function hx(s) { return [parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]; }
  function rgb(c) { return 'rgb(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ')'; }
  var TRI = {};
  function tri(c) { if (TRI[c]) return TRI[c]; var b = hx(c); return (TRI[c] = { b: c, h: rgb(b.map(function (v) { return v + (255 - v) * 0.28; })), s: rgb(b.map(function (v) { return v * 0.62; })) }); }
  /* the three looks. Y1 Murasaki: long ankle-length purple tokkofuku, leopard lining, white sarashi, white bontan, black regent pompadour,
   * lean and tall. Y2 Leopard (Nails' own colours): short black leather jacket over a leopard shirt + gold chain, wide purple bontan,
   * brown punch perm, round tinted shades, stocky. Y3 Hachimaki: calf-length purple coat, leopard lining, black bontan, bleached
   * pompadour under a white hachimaki with the red sun, middleweight. */
  var VARS = {
    Y1: { S: { hipY: 91, hipX: 9.5, thigh: 47, shin: 44, foot: 18, torso: 60, shX: 21.5, uarm: 28, farm: 26, neck: 5, headR: 20.5 },
      COL: { coat: '#6b3c9e', coatIn: '#d9a43a', trim: '#e2b53e', shirt: '#f1eee4', spot: '#4a2a12', pants: '#ecebe4', shoe: '#232029', sole: '#5a5660',
        skin: '#e6b08a', hair: '#2a2632', hairD: '#56506a', cuff: '#4a2472', belt: '#2a2030', mouth: '#7a3a34', brow: '#1e1a24' },
      coat: { len: 82, rT: 21.5, rM: 24, rB: 34, fl: 0.8, zT: 11, zM: 13, zB: 17, lining: 'leopard', kanji: 1 }, chest: 'sarashi', hair: 'pomp', regent: 1, pk: 1.15, shades: 0, band: 0, legR: [10.6, 9.4, 7.6], armR: [7, 6.3] },
    Y2: { S: { hipY: 85, hipX: 12.5, thigh: 43, shin: 41, foot: 18, torso: 58, shX: 32, uarm: 27, farm: 25, neck: 4, headR: 21.5 },
      COL: { coat: '#2b2832', coatIn: '#4a4454', trim: '#9a98a6', shirt: '#d9a43a', spot: '#4a2a12', pants: '#5e3c90', shoe: '#cbb998', sole: '#7a6a52',
        skin: '#e2a982', hair: '#6e4426', hairD: '#3e2412', cuff: '#1c1a22', belt: '#1c1a22', mouth: '#7a3a34', brow: '#3e2412' },
      coat: { len: 2, rT: 31, rM: 30, rB: 29, fl: 0, zT: 14, zM: 15, zB: 16, lining: 0, kanji: 0, zip: 1 }, chest: 'leopard', chain: 1, hair: 'perm', pk: 1, shades: 'round', band: 0, legR: [16, 14, 9], armR: [11.5, 10.5] },
    Y3: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 18, torso: 59, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 21 },
      COL: { coat: '#7a40ae', coatIn: '#d9a43a', trim: '#e2b53e', shirt: '#f1eee4', spot: '#4a2a12', pants: '#25232c', shoe: '#e8e8ec', sole: '#77757c',
        skin: '#e8b48c', hair: '#f2d878', hairD: '#c9a23a', cuff: '#4a2472', belt: '#3a2a20', mouth: '#7a3a34', brow: '#8a6a2a' },
      coat: { len: 60, rT: 22.5, rM: 25.5, rB: 38, fl: 1, zT: 11.5, zM: 13.5, zB: 18.5, lining: 'leopard', kanji: 1 }, chest: 'sarashi', hair: 'pomp', pk: 0.72, shades: 0, band: 1, legR: [11.2, 10, 7.8], armR: [7.4, 6.6] },
    /* ---- ch2-redraws batch 1 (same rig, own builds + wardrobes; identities kept from the old sheets + portraits) ---- */
    K1: { S: { hipY: 90, hipX: 9.5, thigh: 46, shin: 44, foot: 18, torso: 60, shX: 23, uarm: 28, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#4f2b90', coatIn: '#36205e', trim: '#e2b53e', shirt: '#f1eee4', spot: '#4a2a12', pants: '#2f2852', shoe: '#1e1c24', sole: '#55515c',
        skin: '#e4ae88', hair: '#1c1a22', hairD: '#45404f', cuff: '#2f1d55', belt: '#1c1a22', mouth: '#7a3a34', brow: '#1a161e', hat: '#1c1a22' },
      coat: { len: 66, rT: 22.5, rM: 24.5, rB: 31, fl: 0.7, zT: 11.5, zM: 13, zB: 16, lining: 0, kanji: 1, stars: 1 }, chest: 'stripe', hair: 'pomp', pk: 0.35, shades: 0, band: 0, mask: 1, hat: 'beanie', legR: [11, 10, 8], armR: [7.6, 6.8] },
    K2: { S: { hipY: 88, hipX: 10.5, thigh: 45, shin: 43, foot: 18, torso: 59, shX: 25, uarm: 27, farm: 26, neck: 4.5, headR: 21 },
      COL: { coat: '#e8641e', coatIn: '#a8460f', trim: '#e6e6ea', shirt: '#2a2830', spot: '#4a2a12', pants: '#e8641e', shoe: '#2a2620', sole: '#5a5246',
        skin: '#e2a982', hair: '#1c1a22', hairD: '#45404f', cuff: '#c75414', belt: '#2a2830', mouth: '#7a3a34', brow: '#1a161e', hat: '#1c1a22' },
      coat: { len: 2, rT: 25, rM: 24, rB: 23, fl: 0, zT: 13, zM: 14, zB: 14.5, lining: 0, kanji: 0, zip: 1 }, chest: 'tee', stripes: 1, hair: 'pomp', pk: 0.35, shades: 0, band: 0, hat: 'beanie', legR: [12.5, 11.2, 8.8], armR: [8.6, 7.6] },
    HU: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 18, torso: 59, shX: 24, uarm: 27, farm: 26, neck: 4.5, headR: 21 },
      COL: { coat: '#2f4f9e', coatIn: '#1f3266', trim: '#f1eee4', shirt: '#f1eee4', spot: '#c8302a', pants: '#25232c', shoe: '#b88a5e', sole: '#6a5038',
        skin: '#e6b08a', hair: '#18161c', hairD: '#3e3a48', cuff: '#f1eee4', belt: '#18161c', mouth: '#7a3a34', brow: '#18161c' },
      coat: { len: 4, rT: 24, rM: 23.5, rB: 24, fl: 0, zT: 12.5, zM: 13.5, zB: 14, lining: 0, kanji: 0 }, chest: 'leopard', hair: 'pomp', pk: 0.55, shades: 0, band: 0, legR: [10.6, 9.6, 7.6], armR: [8, 7] },
    MA: { S: { hipY: 86, hipX: 15, thigh: 44, shin: 42, foot: 19, torso: 62, shX: 40, uarm: 28, farm: 27, neck: 3, headR: 22.5 },
      COL: { coat: '#ea6a1c', coatIn: '#aa4a10', trim: '#e6e6ea', shirt: '#c85616', spot: '#4a2a12', pants: '#ea6a1c', shoe: '#2a2420', sole: '#5a4e40',
        skin: '#dca07a', hair: '#3a3438', hairD: '#5a545a', cuff: '#c85616', belt: '#2a2420', mouth: '#7a3a34', brow: '#2a2228', hat: '#f2c21c' },
      coat: { len: 2, rT: 40, rM: 39, rB: 35, fl: 0, zT: 19, zM: 21, zB: 20, lining: 0, kanji: 0, zip: 1 }, chest: 'tee', stripes: 1, hair: 'pomp', pk: 0.3, shades: 0, band: 0, hat: 'hard', stubble: 1, legR: [18.5, 16, 11], armR: [13.5, 12] },
    GO: { S: { hipY: 84, hipX: 19, thigh: 42, shin: 40, foot: 20, torso: 64, shX: 50, uarm: 30, farm: 28, neck: 2.5, headR: 23 },
      COL: { coat: '#6e3c20', coatIn: '#4a2814', trim: '#3a2010', shirt: '#f1eee4', spot: '#4a2a12', pants: '#2e2a26', shoe: '#ece6da', sole: '#8a8478',
        skin: '#e0a882', hair: '#16141a', hairD: '#3a3640', cuff: '#5a3018', belt: '#1e1a18', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 34, rT: 52, rM: 54, rB: 56, fl: 0.5, zT: 24, zM: 29, zB: 30, lining: 0, kanji: 0, steam: 1 }, chest: 'sarashi', hair: 'pomp', pk: 0.25, topknot: 1, shades: 0, band: 0, legR: [26, 22, 12], armR: [16, 14] },
    /* ---- batch 2 ---- */
    /* Kaneda (c2_doorman): the Club Kitsune door boss - black bomber with crimson lining over a red/white patterned shirt, white headband, baggy charcoal slacks, tan loafers, heavy build */
    KA: { S: { hipY: 86, hipX: 14, thigh: 44, shin: 42, foot: 19, torso: 62, shX: 36, uarm: 28, farm: 27, neck: 3, headR: 22 },
      COL: { coat: '#1e1c24', coatIn: '#a8242c', trim: '#a8242c', shirt: '#f1eee4', spot: '#c8302a', pants: '#3a3632', shoe: '#b88a5e', sole: '#6a5038',
        skin: '#e0a882', hair: '#18161c', hairD: '#3e3a48', cuff: '#a8242c', belt: '#18161c', mouth: '#7a3a34', brow: '#18161c' },
      coat: { len: 4, rT: 36, rM: 35, rB: 33, fl: 0, zT: 17, zM: 18.5, zB: 18, lining: 0, kanji: 0 }, chest: 'leopard', hair: 'pomp', pk: 0.3, band: 1, bandPlain: 1, stubble: 1, legR: [17, 15.5, 11], armR: [12.5, 11] },
    /* Kagero (c2_boss): the gray-coat chief - slate double-breasted suit coat to mid-thigh, charcoal fedora, dark shirt, slate slacks, thin build, violet pin */
    KG: { S: { hipY: 92, hipX: 10, thigh: 47, shin: 45, foot: 18, torso: 62, shX: 25, uarm: 29, farm: 27, neck: 5, headR: 20.5 },
      COL: { coat: '#6c6e7a', coatIn: '#4a4c58', trim: '#9a68c8', shirt: '#2a2832', spot: '#4a2a12', pants: '#585a66', shoe: '#1c1a20', sole: '#4a4850',
        skin: '#e2b08c', hair: '#2a2830', hairD: '#4a4852', cuff: '#4a4c58', belt: '#1c1a20', mouth: '#6a3430', brow: '#2a2830', hat: '#4a4b55' },
      coat: { len: 34, rT: 26, rM: 27, rB: 29, fl: 0.3, zT: 13, zM: 14.5, zB: 15, lining: 0, kanji: 0, zip: 1, pin: 1 }, chest: 'tee', hair: 'pomp', pk: 0.3, hat: 'fedora', legR: [10.6, 9.6, 7.8], armR: [8, 7.2] },
    /* the gray coats (c2_gray): long ash-gray duster, white tee, black shades, tied-back black hair, black boots */
    GR: { S: { hipY: 91, hipX: 10, thigh: 47, shin: 44, foot: 18, torso: 61, shX: 24, uarm: 28, farm: 27, neck: 5, headR: 20.5 },
      COL: { coat: '#7a7c86', coatIn: '#4c4e58', trim: '#5a5c66', shirt: '#ecebe6', spot: '#4a2a12', pants: '#3a3a44', shoe: '#18161c', sole: '#46444c',
        skin: '#e4b08a', hair: '#16141a', hairD: '#3a3842', cuff: '#5a5c66', belt: '#16141a', mouth: '#6a3430', brow: '#16141a' },
      coat: { len: 72, rT: 23.5, rM: 25, rB: 30, fl: 0.6, zT: 12, zM: 13.5, zB: 16, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.7, topknot: 1, knotCord: '#16141a', shades: 'bar', legR: [10.8, 9.8, 8], armR: [7.6, 6.8] },
    /* the Cage Cashier (ck_cashier): black bob with a gold hairpin, white shirt, black waistcoat, dark red tie, fox pin, black slacks; slim */
    CA: { S: { hipY: 88, hipX: 8.5, thigh: 45, shin: 43, foot: 16, torso: 55, shX: 19, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#1c1a22', coatIn: '#2a2830', trim: '#e2b53e', shirt: '#f1eee6', spot: '#4a2a12', pants: '#1c1b24', shoe: '#121116', sole: '#3a3840',
        skin: '#eebd9a', hair: '#141218', hairD: '#3a3644', cuff: '#f1eee6', belt: '#141218', mouth: '#a04a4a', brow: '#141218' },
      coat: { len: 2, rT: 19, rM: 17.5, rB: 18.5, fl: 0, zT: 10.5, zM: 10.5, zB: 11, lining: 0, kanji: 0, vest: 1 }, chest: 'tie', hair: 'bob', pk: 0.3, lash: 1, sleeve: '#f1eee6', legR: [8.6, 7.8, 6.4], armR: [6, 5.4] },
    /* ---- batch 3: Goda's bath-house regulars (gs_*), the sukajan shopkeepers (nq_*Y), the fences and Rei's stall (npc_*) ---- */
    HI: { S: { hipY: 74, hipX: 9, thigh: 38, shin: 36, foot: 16, torso: 52, shX: 20, uarm: 23, farm: 22, neck: 3.5, headR: 20 },
      COL: { coat: '#5a6a3a', coatIn: '#3a4626', trim: '#3a4626', shirt: '#e8e0cc', spot: '#4a2a12', pants: '#3a3632', shoe: '#2a2420', sole: '#5a5246', skin: '#dca07a', hair: '#e8e4da', hairD: '#6a6470', cuff: '#3a4626', belt: '#2a2420', mouth: '#7a3a34', brow: '#e8e4da', hat: '#ecebe4', apronC: '#7a4a26' },
      coat: { len: 4, rT: 21, rM: 20.5, rB: 21, fl: 0, zT: 11.1, zM: 11.8, zB: 12.2, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.2, hat: 'beanie', apron: 1, stubble: 1, legR: [8.6, 7.8, 6.6], armR: [6.6, 6] },
    NA: { S: { hipY: 74, hipX: 9, thigh: 38, shin: 36, foot: 16, torso: 52, shX: 20, uarm: 23, farm: 22, neck: 3.5, headR: 20 },
      COL: { coat: '#7a5232', coatIn: '#4e3420', trim: '#4e3420', shirt: '#e8e0cc', spot: '#4a2a12', pants: '#7a7a80', shoe: '#4a3424', sole: '#5a5246', skin: '#dca07a', hair: '#d8d4cc', hairD: '#6a6470', cuff: '#4e3420', belt: '#2a2420', mouth: '#7a3a34', brow: '#d8d4cc' },
      coat: { len: 4, rT: 21, rM: 20.5, rB: 21, fl: 0, zT: 11.1, zM: 11.8, zB: 12.2, lining: 0, kanji: 0 }, chest: 'tee', hair: 'bald', glasses: 1, legR: [8.6, 7.8, 6.6], armR: [6.6, 6] },
    SA: { S: { hipY: 74, hipX: 9, thigh: 38, shin: 36, foot: 16, torso: 52, shX: 20, uarm: 23, farm: 22, neck: 3.5, headR: 20 },
      COL: { coat: '#2c3a62', coatIn: '#1c2644', trim: '#1c2644', shirt: '#e8e0cc', spot: '#4a2a12', pants: '#2a2830', shoe: '#ecebe4', sole: '#5a5246', skin: '#dca07a', hair: '#3a3438', hairD: '#6a6470', cuff: '#1c2644', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a3438', apronC: '#d8ccaa' },
      coat: { len: 4, rT: 21, rM: 20.5, rB: 21, fl: 0, zT: 11.1, zM: 11.8, zB: 12.2, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, band: 1, bandPlain: 1, apron: 1, legR: [8.6, 7.8, 6.6], armR: [6.6, 6] },
    UE: { S: { hipY: 74, hipX: 9, thigh: 38, shin: 36, foot: 16, torso: 52, shX: 20, uarm: 23, farm: 22, neck: 3.5, headR: 20 },
      COL: { coat: '#ece4cc', coatIn: '#c8bea2', trim: '#c8bea2', shirt: '#ece4cc', spot: '#4a2a12', pants: '#5a4a3a', shoe: '#6a4a2a', sole: '#5a5246', skin: '#dca07a', hair: '#a8a49c', hairD: '#6a6470', cuff: '#c8bea2', belt: '#2a2420', mouth: '#7a3a34', brow: '#a8a49c', apronC: '#3a7a4a' },
      coat: { len: 4, rT: 20, rM: 19.5, rB: 20, fl: 0, zT: 10.6, zM: 11.2, zB: 11.6, lining: 0, kanji: 0 }, chest: 'tee', hair: 'perm', apron: 1, legR: [8.6, 7.8, 6.6], armR: [6.4, 5.8] },
    OD: { S: { hipY: 88, hipX: 12, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 30, uarm: 27, farm: 26, neck: 4, headR: 21 },
      COL: { coat: '#f1eee6', coatIn: '#c8c4b8', trim: '#c8c4b8', shirt: '#f1eee6', spot: '#4a2a12', pants: '#3a3a40', shoe: '#2a2420', sole: '#5a5246', skin: '#e0a882', hair: '#1e1c22', hairD: '#6a6470', cuff: '#c8c4b8', belt: '#2a2420', mouth: '#7a3a34', brow: '#1e1c22', apronC: '#2a3c78' },
      coat: { len: 4, rT: 28, rM: 27.5, rB: 28, fl: 0, zT: 14.8, zM: 15.7, zB: 16.2, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, band: 1, bandPlain: 1, apron: 1, apronLong: 1, legR: [11.5, 10.5, 8.2], armR: [9, 8] },
    KN: { S: { hipY: 88, hipX: 12, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 30, uarm: 27, farm: 26, neck: 4, headR: 21 },
      COL: { coat: '#2a3c78', coatIn: '#1c2850', trim: '#1c2850', shirt: '#f1eee6', spot: '#4a2a12', pants: '#3a3a40', shoe: '#2a2420', sole: '#5a5246', skin: '#dca07a', hair: '#c8c8cc', hairD: '#6a6470', cuff: '#1c2850', belt: '#2a2420', mouth: '#7a3a34', brow: '#c8c8cc', apronC: '#2a3c78' },
      coat: { len: 4, rT: 28, rM: 27.5, rB: 28, fl: 0, zT: 14.8, zM: 15.7, zB: 16.2, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, band: 1, bandPlain: 1, apron: 1, apronLong: 1, glasses: 1, legR: [11.5, 10.5, 8.2], armR: [9, 8] },
    TO: { S: { hipY: 72, hipX: 8.5, thigh: 37, shin: 35, foot: 15, torso: 50, shX: 18, uarm: 22, farm: 21, neck: 3.5, headR: 19.5 },
      COL: { coat: '#a890c8', coatIn: '#7a6498', trim: '#7a6498', shirt: '#ece4f0', spot: '#4a2a12', pants: '#6a4a86', shoe: '#e8dcc0', sole: '#5a5246', skin: '#eec4a6', hair: '#f2f0ec', hairD: '#6a6470', cuff: '#7a6498', belt: '#2a2420', mouth: '#7a3a34', brow: '#f2f0ec' },
      coat: { len: 4, rT: 19, rM: 18.5, rB: 19, fl: 0, zT: 10.1, zM: 10.6, zB: 11.0, lining: 0, kanji: 0 }, chest: 'tee', hair: 'perm', skirt: 1, skirtC: '#6a4a86', skirtLen: 58, legR: [6.6, 6, 5.4], armR: [6, 5.4] },
    DG: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#f2e8c8', coatIn: '#cabe9a', trim: '#cabe9a', shirt: '#f2e8c8', spot: '#4a2a12', pants: '#4a5a2a', shoe: '#ecebe4', sole: '#5a5246', skin: '#eec4a6', hair: '#3a7a3a', hairD: '#6a6470', cuff: '#cabe9a', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a7a3a', apronC: '#3a8a46' },
      coat: { len: 4, rT: 19.5, rM: 19.0, rB: 19.5, fl: 0, zT: 10.3, zM: 10.9, zB: 11.3, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.4, topknot: 1, knotCord: '#3a7a3a', apron: 1, skirt: 1, skirtC: '#5a6a30', skirtLen: 70, legR: [6.8, 6.2, 5.4], armR: [6, 5.4] },
    GK: { S: { hipY: 74, hipX: 8.5, thigh: 38, shin: 36, foot: 15, torso: 48, shX: 18, uarm: 22, farm: 21, neck: 4, headR: 21 },
      COL: { coat: '#f08a24', coatIn: '#c26814', trim: '#c26814', shirt: '#f08a24', spot: '#4a2a12', pants: '#2c4a86', shoe: '#ecebe4', sole: '#5a5246', skin: '#e6b08a', hair: '#16141a', hairD: '#6a6470', cuff: '#c26814', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 4, rT: 19, rM: 18.5, rB: 19, fl: 0, zT: 10.1, zM: 10.6, zB: 11.0, lining: 0, kanji: 0 }, chest: 'tee', hair: 'perm', legR: [8, 7.2, 6.2], armR: [6, 5.4] },
    BK: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#6e4a2c', coatIn: '#4a301c', trim: '#4a301c', shirt: '#e8e0cc', spot: '#4a2a12', pants: '#2e2a26', shoe: '#2a2420', sole: '#5a5246', skin: '#dca07a', hair: '#b8b8bc', hairD: '#6a6470', cuff: '#4a301c', belt: '#2a2420', mouth: '#7a3a34', brow: '#b8b8bc' },
      coat: { len: 8, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.3, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.35, glasses: 1, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    CL: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#2e7a62', coatIn: '#1e5444', trim: '#1e5444', shirt: '#f1eee6', spot: '#4a2a12', pants: '#2e7a62', shoe: '#2a2420', sole: '#5a5246', skin: '#eebd9a', hair: '#141218', hairD: '#6a6470', cuff: '#1e5444', belt: '#2a2420', mouth: '#7a3a34', brow: '#141218' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 10.7, lining: 0, kanji: 0 }, chest: 'tee', hair: 'bob', lash: 1, skirt: 1, skirtC: '#2e7a62', skirtLen: 66, legR: [6.6, 6, 5.2], armR: [5.8, 5.2] },
    DR: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#f4f2ee', coatIn: '#cfccc4', trim: '#cfccc4', shirt: '#3a3a46', spot: '#4a2a12', pants: '#24222a', shoe: '#18161c', sole: '#5a5246', skin: '#e4b08a', hair: '#16141a', hairD: '#6a6470', cuff: '#cfccc4', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 34, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.3, lining: 0, kanji: 0 }, chest: 'tee', hair: 'perm', glasses: 1, legR: [9.4, 8.6, 7], armR: [7.2, 6.4] },
    F1: { S: { hipY: 88, hipX: 12, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 30, uarm: 27, farm: 26, neck: 4, headR: 21 },
      COL: { coat: '#5a6a3a', coatIn: '#24222a', trim: '#24222a', shirt: '#2a2830', spot: '#4a2a12', pants: '#33313a', shoe: '#ecebe4', sole: '#5a5246', skin: '#dca07a', hair: '#3a2a20', hairD: '#6a6470', cuff: '#24222a', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a2a20', hat: '#b8902a' },
      coat: { len: 4, rT: 29, rM: 28.5, rB: 29, fl: 0, zT: 15.4, zM: 16.2, zB: 16.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, hat: 'beanie', beard: 1, bag: 1, legR: [11, 10, 8], armR: [9, 8] },
    F2: { S: { hipY: 88, hipX: 12, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 30, uarm: 27, farm: 26, neck: 4, headR: 21 },
      COL: { coat: '#7a2a34', coatIn: '#24222a', trim: '#24222a', shirt: '#2a2830', spot: '#4a2a12', pants: '#33313a', shoe: '#ecebe4', sole: '#5a5246', skin: '#dca07a', hair: '#3a2a20', hairD: '#6a6470', cuff: '#24222a', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a2a20', hat: '#b8902a' },
      coat: { len: 4, rT: 29, rM: 28.5, rB: 29, fl: 0, zT: 15.4, zM: 16.2, zB: 16.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, hat: 'beanie', beard: 1, bag: 1, legR: [11, 10, 8], armR: [9, 8] },
    F3: { S: { hipY: 88, hipX: 12, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 30, uarm: 27, farm: 26, neck: 4, headR: 21 },
      COL: { coat: '#2c3e6a', coatIn: '#24222a', trim: '#24222a', shirt: '#2a2830', spot: '#4a2a12', pants: '#33313a', shoe: '#ecebe4', sole: '#5a5246', skin: '#dca07a', hair: '#3a2a20', hairD: '#6a6470', cuff: '#24222a', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a2a20', hat: '#b8902a' },
      coat: { len: 4, rT: 29, rM: 28.5, rB: 29, fl: 0, zT: 15.4, zM: 16.2, zB: 16.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, hat: 'beanie', beard: 1, bag: 1, legR: [11, 10, 8], armR: [9, 8] },
    RE: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#f1eee6', coatIn: '#cfccc4', trim: '#cfccc4', shirt: '#f1eee6', spot: '#4a2a12', pants: '#2a3a6a', shoe: '#ecebe4', sole: '#5a5246', skin: '#eec4a6', hair: '#3a2418', hairD: '#6a6470', cuff: '#cfccc4', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a2418', hat: '#2aa89a' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 10.7, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.5, hat: 'bucket', print: 1, skirt: 1, skirtC: '#2a3a6a', skirtLen: 76, pleats: 1, legR: [6.6, 6, 5.2], armR: [5.8, 5.2] },
    /* ---- batch 4: seal2 quest NPCs (nq_*), Kame, the handheld tournament cast (tn_*Y), the Ch2 handheld challengers (hc2_*Y), Mr. Gekko ---- */
    QSD: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#3a4a32', coatIn: '#26301e', trim: '#26301e', shirt: '#d8d0b8', spot: '#4a2a12', pants: '#4a4a36', shoe: '#2a2420', sole: '#5a5246', skin: '#dca07a', hair: '#3a3430', hairD: '#6a6470', cuff: '#26301e', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a3430', hat: '#5a5a3a' },
      coat: { len: 12, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.25, hat: 'beanie', beard: 1, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    QKJ: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#2a3456', coatIn: '#1c233c', trim: '#1c233c', shirt: '#d8d4cc', spot: '#4a2a12', pants: '#262c44', shoe: '#1e1c22', sole: '#5a5246', skin: '#b07a52', hair: '#16141a', hairD: '#6a6470', cuff: '#1c233c', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 4, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.4, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    QCY: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#e8a8b0', coatIn: '#c07a86', trim: '#c07a86', shirt: '#f4ece4', spot: '#4a2a12', pants: '#5a3a2a', shoe: '#5a3a2a', sole: '#5a5246', skin: '#eec4a6', hair: '#5a3a24', hairD: '#6a6470', cuff: '#c07a86', belt: '#2a2420', mouth: '#7a3a34', brow: '#5a3a24', apronC: '#f4e4e4', skirtC: '#e09aa6' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.4, topknot: 1, knotCord: '#5a3a24', apron: 1, skirt: 1, skirtLen: 66, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    QHS: { S: { hipY: 88, hipX: 12.5, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 31, uarm: 27, farm: 26, neck: 3.5, headR: 21 },
      COL: { coat: '#2a3c6a', coatIn: '#1c2848', trim: '#1c2848', shirt: '#d8d4cc', spot: '#4a2a12', pants: '#24304e', shoe: '#1e1c22', sole: '#5a5246', skin: '#8a5a3a', hair: '#16141a', hairD: '#6a6470', cuff: '#1c2848', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 4, rT: 30, rM: 29.5, rB: 30, fl: 0, zT: 15.9, zM: 16.8, zB: 18.0, lining: 0, kanji: 0 }, chest: 'tie', hair: 'perm', legR: [11.5, 10.5, 8.2], armR: [9, 8] },
    QHR: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#d8a830', coatIn: '#a87e1c', trim: '#a87e1c', shirt: '#f1eee6', spot: '#4a2a12', pants: '#d8a830', shoe: '#5a3a2a', sole: '#5a5246', skin: '#eec4a6', hair: '#16141a', hairD: '#6a6470', cuff: '#a87e1c', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a', skirtC: '#d0a02c' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'bob', skirt: 1, skirtLen: 64, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    QMO: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#6a3a5a', coatIn: '#4a263e', trim: '#4a263e', shirt: '#e8dce4', spot: '#4a2a12', pants: '#4a2a40', shoe: '#2a2420', sole: '#5a5246', skin: '#ecc0a0', hair: '#b8b4b0', hairD: '#6a6470', cuff: '#4a263e', belt: '#2a2420', mouth: '#7a3a34', brow: '#b8b4b0', skirtC: '#5a3050' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, topknot: 1, knotCord: '#8a8480', skirt: 1, skirtLen: 76, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    QNA: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#2a3a6a', coatIn: '#1c2848', trim: '#1c2848', shirt: '#f1eee6', spot: '#4a2a12', pants: '#2a3a6a', shoe: '#2a2420', sole: '#5a5246', skin: '#eec4a6', hair: '#16141a', hairD: '#6a6470', cuff: '#1c2848', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a', skirtC: '#24345e' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, topknot: 1, knotCord: '#16141a', skirt: 1, skirtLen: 78, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    QDC: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#e8641e', coatIn: '#a8460f', trim: '#a8460f', shirt: '#2a2830', spot: '#4a2a12', pants: '#e8641e', shoe: '#2a2620', sole: '#5a5246', skin: '#e2a982', hair: '#16141a', hairD: '#6a6470', cuff: '#a8460f', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 2, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0, zip: 1 }, chest: 'tee', stripes: 1, hair: 'perm', legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    QKM: { S: { hipY: 78, hipX: 8.5, thigh: 39, shin: 37, foot: 15, torso: 51, shX: 18.5, uarm: 23, farm: 22, neck: 3.5, headR: 19.5 },
      COL: { coat: '#2c3a62', coatIn: '#1c2644', trim: '#1c2644', shirt: '#ecebe6', spot: '#4a2a12', pants: '#c8b896', shoe: '#5a3a2a', sole: '#5a5246', skin: '#ecc0a0', hair: '#c8c4be', hairD: '#6a6470', cuff: '#1c2644', belt: '#2a2420', mouth: '#7a3a34', brow: '#c8c4be', skirtC: '#c8b490' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'perm', glasses: 1, skirt: 1, skirtLen: 54, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    TEM: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#e86a9a', coatIn: '#b84a74', trim: '#b84a74', shirt: '#f8d8e4', spot: '#4a2a12', pants: '#f4f2ee', shoe: '#f4f2ee', sole: '#5a5246', skin: '#f0c8a8', hair: '#7a4a2a', hairD: '#6a6470', cuff: '#b84a74', belt: '#2a2420', mouth: '#7a3a34', brow: '#7a4a2a', skirtC: '#f4f2ee' },
      coat: { len: 4, rT: 18, rM: 17.5, rB: 18, fl: 0, zT: 9.5, zM: 10.1, zB: 10.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'bob', skirt: 1, skirtLen: 40, pleats: 1, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    TGA: { S: { hipY: 88, hipX: 12.5, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 31, uarm: 27, farm: 26, neck: 3.5, headR: 21 },
      COL: { coat: '#7a1e2a', coatIn: '#561420', trim: '#561420', shirt: '#7a1e2a', spot: '#4a2a12', pants: '#6a1a24', shoe: '#ecebe4', sole: '#5a5246', skin: '#dca07a', hair: '#16141a', hairD: '#6a6470', cuff: '#561420', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 4, rT: 33, rM: 32.5, rB: 33, fl: 0, zT: 17.5, zM: 18.5, zB: 19.8, lining: 0, kanji: 0, zip: 1 }, chest: 'tee', hair: 'pomp', pk: 0.35, legR: [13, 12, 9], armR: [10, 9] },
    TJU: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#6a3cb0', coatIn: '#4a2878', trim: '#4a2878', shirt: '#1e1c24', spot: '#4a2a12', pants: '#1e1c24', shoe: '#1e1c24', sole: '#5a5246', skin: '#e6b08a', hair: '#f2d060', hairD: '#6a6470', cuff: '#4a2878', belt: '#2a2420', mouth: '#7a3a34', brow: '#f2d060' },
      coat: { len: 4, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 1.0, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    TKY: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#f1eee6', coatIn: '#cfccc4', trim: '#cfccc4', shirt: '#f1eee6', spot: '#4a2a12', pants: '#1e1c24', shoe: '#1e1c24', sole: '#5a5246', skin: '#f0c8a8', hair: '#6a3a22', hairD: '#6a6470', cuff: '#cfccc4', belt: '#2a2420', mouth: '#7a3a34', brow: '#6a3a22', skirtC: '#1e1c24' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'bob', skirt: 1, skirtLen: 56, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    TMX: { S: { hipY: 88, hipX: 12.5, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 31, uarm: 27, farm: 26, neck: 3.5, headR: 21 },
      COL: { coat: '#e8c22a', coatIn: '#b8941a', trim: '#b8941a', shirt: '#2a2830', spot: '#4a2a12', pants: '#1e1c24', shoe: '#ecebe4', sole: '#5a5246', skin: '#dca07a', hair: '#16141a', hairD: '#6a6470', cuff: '#b8941a', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a', hat: '#3aa84a' },
      coat: { len: 4, rT: 31, rM: 30.5, rB: 31, fl: 0, zT: 16.4, zM: 17.4, zB: 18.6, lining: 0, kanji: 0, zip: 1 }, chest: 'tee', hair: 'pomp', pk: 0.3, hat: 'beanie', legR: [11.5, 10.5, 8.2], armR: [9, 8] },
    TNE: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#f4f2ee', coatIn: '#cfccc4', trim: '#cfccc4', shirt: '#f4f2ee', spot: '#4a2a12', pants: '#e07a9a', shoe: '#2a2420', sole: '#5a5246', skin: '#f0c8a8', hair: '#16141a', hairD: '#6a6470', cuff: '#cfccc4', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a', skirtC: '#d86a8e' },
      coat: { len: 4, rT: 18, rM: 17.5, rB: 18, fl: 0, zT: 9.5, zM: 10.1, zB: 10.8, lining: 0, kanji: 0 }, chest: 'tie', hair: 'bob', skirt: 1, skirtLen: 46, pleats: 1, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    TRN: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#1e1c24', coatIn: '#121016', trim: '#121016', shirt: '#6a3a9a', spot: '#4a2a12', pants: '#1e1c24', shoe: '#121116', sole: '#5a5246', skin: '#ecc8a8', hair: '#ecebe8', hairD: '#6a6470', cuff: '#121016', belt: '#2a2420', mouth: '#7a3a34', brow: '#ecebe8' },
      coat: { len: 30, rT: 23, rM: 22.5, rB: 24.5, fl: 0.4, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.6, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    TSH: { S: { hipY: 74, hipX: 8.5, thigh: 38, shin: 36, foot: 15, torso: 48, shX: 18, uarm: 22, farm: 21, neck: 4, headR: 21 },
      COL: { coat: '#3a8a3a', coatIn: '#266026', trim: '#266026', shirt: '#3a8a3a', spot: '#4a2a12', pants: '#8a7a4a', shoe: '#ecebe4', sole: '#5a5246', skin: '#e6b08a', hair: '#16141a', hairD: '#6a6470', cuff: '#266026', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a', hat: '#d8302a' },
      coat: { len: 4, rT: 19, rM: 18.5, rB: 19, fl: 0, zT: 10.1, zM: 10.6, zB: 11.4, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, hat: 'beanie', legR: [8, 7.2, 6.2], armR: [6, 5.4] },
    TTK: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#3a3a44', coatIn: '#24242c', trim: '#24242c', shirt: '#1e1c24', spot: '#4a2a12', pants: '#1e1c24', shoe: '#1e1c24', sole: '#5a5246', skin: '#e4b08a', hair: '#16141a', hairD: '#6a6470', cuff: '#24242c', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 8, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'perm', legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    CDS: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#e8641e', coatIn: '#b84a12', trim: '#b84a12', shirt: '#e8641e', spot: '#4a2a12', pants: '#1e1c24', shoe: '#ecebe4', sole: '#5a5246', skin: '#e4b08a', hair: '#c8402a', hairD: '#6a6470', cuff: '#b84a12', belt: '#2a2420', mouth: '#7a3a34', brow: '#c8402a' },
      coat: { len: 6, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.6, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    CGN: { S: { hipY: 88, hipX: 12.5, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 31, uarm: 27, farm: 26, neck: 3.5, headR: 21 },
      COL: { coat: '#7a7a80', coatIn: '#56565c', trim: '#56565c', shirt: '#e8641e', spot: '#4a2a12', pants: '#3a3a40', shoe: '#2a2420', sole: '#5a5246', skin: '#dca07a', hair: '#3a3430', hairD: '#6a6470', cuff: '#56565c', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a3430', hat: '#e8741e' },
      coat: { len: 4, rT: 30, rM: 29.5, rB: 30, fl: 0, zT: 15.9, zM: 16.8, zB: 18.0, lining: 0, kanji: 0, zip: 1 }, chest: 'tee', hair: 'pomp', pk: 0.3, hat: 'hard', stubble: 1, legR: [11.5, 10.5, 8.2], armR: [9, 8] },
    CHY: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#2a8a7a', coatIn: '#1c6056', trim: '#1c6056', shirt: '#2a8a7a', spot: '#4a2a12', pants: '#5a4232', shoe: '#2a2420', sole: '#5a5246', skin: '#dca07a', hair: '#3a3430', hairD: '#6a6470', cuff: '#1c6056', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a3430', hat: '#8a8a90' },
      coat: { len: 4, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, hat: 'beanie', legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    CKO: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#6a6a72', coatIn: '#4a4a52', trim: '#4a4a52', shirt: '#d8d8dc', spot: '#4a2a12', pants: '#2a2a32', shoe: '#1e1c22', sole: '#5a5246', skin: '#e4b08a', hair: '#16141a', hairD: '#6a6470', cuff: '#4a4a52', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 4, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'perm', glasses: 1, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    CMY: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#d8a830', coatIn: '#a87e1c', trim: '#a87e1c', shirt: '#f1eee6', spot: '#4a2a12', pants: '#6a4a2a', shoe: '#5a3a2a', sole: '#5a5246', skin: '#eec4a6', hair: '#a8542a', hairD: '#6a6470', cuff: '#a87e1c', belt: '#2a2420', mouth: '#7a3a34', brow: '#a8542a', skirtC: '#6a4a2a' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'bob', skirt: 1, skirtLen: 74, pleats: 1, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    NGK: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#e8e4d8', coatIn: '#c0bcb0', trim: '#c0bcb0', shirt: '#e8e4d8', spot: '#4a2a12', pants: '#2a2a32', shoe: '#1e1c22', sole: '#5a5246', skin: '#dca07a', hair: '#4a4448', hairD: '#6a6470', cuff: '#c0bcb0', belt: '#2a2420', mouth: '#7a3a34', brow: '#4a4448', apronC: '#2a7a4a' },
      coat: { len: 4, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, band: 1, bandPlain: 1, apron: 1, apronLong: 1, stubble: 1, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    /* batch 4b: the tournament crowd (tn_a_*Y: standing map + battle figure only) and Kame's arrival look (fc_kamePY) */
    AG1: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#3a5a9a', coatIn: '#26406e', trim: '#26406e', shirt: '#2a2830', spot: '#4a2a12', pants: '#2a2a32', shoe: '#1e1c22', sole: '#5a5246', skin: '#e4b08a', hair: '#6a3422', hairD: '#6a6470', cuff: '#26406e', belt: '#2a2420', mouth: '#7a3a34', brow: '#6a3422' },
      coat: { len: 4, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.5, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    AG2: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#a890c8', coatIn: '#7a6498', trim: '#7a6498', shirt: '#ece4f0', spot: '#4a2a12', pants: '#4a3a50', shoe: '#2a2420', sole: '#5a5246', skin: '#ecc0a0', hair: '#c8c4c0', hairD: '#6a6470', cuff: '#7a6498', belt: '#2a2420', mouth: '#7a3a34', brow: '#c8c4c0', skirtC: '#8a74ae' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'perm', skirt: 1, skirtLen: 74, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    AG3: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#e8c22a', coatIn: '#b8941a', trim: '#b8941a', shirt: '#e8c22a', spot: '#4a2a12', pants: '#2a2830', shoe: '#2a2420', sole: '#5a5246', skin: '#eec4a6', hair: '#8a3a22', hairD: '#6a6470', cuff: '#b8941a', belt: '#2a2420', mouth: '#7a3a34', brow: '#8a3a22' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'bob', band: 1, bandPlain: 1, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    AI1: { S: { hipY: 88, hipX: 12.5, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 31, uarm: 27, farm: 26, neck: 3.5, headR: 21 },
      COL: { coat: '#a88a5a', coatIn: '#7a603a', trim: '#7a603a', shirt: '#e8dcc0', spot: '#4a2a12', pants: '#5a4a32', shoe: '#2a2420', sole: '#5a5246', skin: '#dca07a', hair: '#3a2a20', hairD: '#6a6470', cuff: '#7a603a', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a2a20', hat: '#c09a3a' },
      coat: { len: 4, rT: 30, rM: 29.5, rB: 30, fl: 0, zT: 15.9, zM: 16.8, zB: 18.0, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, hat: 'beanie', beard: 1, legR: [11.5, 10.5, 8.2], armR: [9, 8] },
    AI2: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#2c3c62', coatIn: '#1c2844', trim: '#1c2844', shirt: '#d8d4cc', spot: '#4a2a12', pants: '#24242c', shoe: '#1e1c22', sole: '#5a5246', skin: '#e4b08a', hair: '#16141a', hairD: '#6a6470', cuff: '#1c2844', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 4, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'perm', glasses: 1, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    AK1: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#f4f2ee', coatIn: '#cfccc4', trim: '#cfccc4', shirt: '#f4f2ee', spot: '#4a2a12', pants: '#2a3456', shoe: '#2a2420', sole: '#5a5246', skin: '#f0c8a8', hair: '#16302e', hairD: '#6a6470', cuff: '#cfccc4', belt: '#2a2420', mouth: '#7a3a34', brow: '#16302e', skirtC: '#2a3456' },
      coat: { len: 4, rT: 18, rM: 17.5, rB: 18, fl: 0, zT: 9.5, zM: 10.1, zB: 10.8, lining: 0, kanji: 0 }, chest: 'tie', hair: 'bob', skirt: 1, skirtLen: 50, pleats: 1, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    AK2: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#c8343a', coatIn: '#8a2024', trim: '#8a2024', shirt: '#c8343a', spot: '#4a2a12', pants: '#2a2a32', shoe: '#1e1c22', sole: '#5a5246', skin: '#c88a62', hair: '#16141a', hairD: '#6a6470', cuff: '#8a2024', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 4, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tee', hair: 'perm', legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    AR1: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#8ab8e8', coatIn: '#5a88b8', trim: '#5a88b8', shirt: '#8ab8e8', spot: '#4a2a12', pants: '#2a3a6a', shoe: '#2a2420', sole: '#5a5246', skin: '#eec4a6', hair: '#a83a2a', hairD: '#6a6470', cuff: '#5a88b8', belt: '#2a2420', mouth: '#7a3a34', brow: '#a83a2a', apronC: '#3a6ab8', skirtC: '#2a3a6a' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'bob', apron: 1, skirt: 1, skirtLen: 70, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    AR2: { S: { hipY: 80, hipX: 9.5, thigh: 41, shin: 39, foot: 16, torso: 54, shX: 21, uarm: 24, farm: 23, neck: 3.5, headR: 20 },
      COL: { coat: '#7a7a80', coatIn: '#56565c', trim: '#56565c', shirt: '#d8d8dc', spot: '#4a2a12', pants: '#4a4a52', shoe: '#1e1c22', sole: '#5a5246', skin: '#dca07a', hair: '#b8b8bc', hairD: '#6a6470', cuff: '#56565c', belt: '#2a2420', mouth: '#7a3a34', brow: '#b8b8bc' },
      coat: { len: 4, rT: 21, rM: 20.5, rB: 21, fl: 0, zT: 11.1, zM: 11.8, zB: 12.6, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, glasses: 1, stubble: 1, legR: [8.8, 8, 6.8], armR: [6.8, 6.2] },
    AU1: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#3a6ab8', coatIn: '#26488a', trim: '#26488a', shirt: '#3a6ab8', spot: '#4a2a12', pants: '#2a3a6a', shoe: '#ecebe4', sole: '#5a5246', skin: '#eec4a6', hair: '#3a2418', hairD: '#6a6470', cuff: '#26488a', belt: '#2a2420', mouth: '#7a3a34', brow: '#3a2418', hat: '#2aa89a', skirtC: '#24345e' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.5, hat: 'bucket', skirt: 1, skirtLen: 76, pleats: 1, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    AU2: { S: { hipY: 88, hipX: 10, thigh: 45, shin: 43, foot: 17, torso: 58, shX: 23, uarm: 27, farm: 26, neck: 4.5, headR: 20.5 },
      COL: { coat: '#6a6a72', coatIn: '#4a4a52', trim: '#4a4a52', shirt: '#ecebe6', spot: '#4a2a12', pants: '#4a4a52', shoe: '#1e1c22', sole: '#5a5246', skin: '#e4b08a', hair: '#16141a', hairD: '#6a6470', cuff: '#4a4a52', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a' },
      coat: { len: 10, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12.2, zM: 12.9, zB: 13.8, lining: 0, kanji: 0 }, chest: 'tie', hair: 'pomp', pk: 0.4, legR: [9.6, 8.8, 7.2], armR: [7.4, 6.6] },
    AW1: { S: { hipY: 88, hipX: 12.5, thigh: 45, shin: 43, foot: 18, torso: 60, shX: 31, uarm: 27, farm: 26, neck: 3.5, headR: 21 },
      COL: { coat: '#6a4a2c', coatIn: '#4a301c', trim: '#4a301c', shirt: '#d8ccb0', spot: '#4a2a12', pants: '#2e2a26', shoe: '#2a2420', sole: '#5a5246', skin: '#c88a62', hair: '#2a1e16', hairD: '#6a6470', cuff: '#4a301c', belt: '#2a2420', mouth: '#7a3a34', brow: '#2a1e16', hat: '#4a3424' },
      coat: { len: 4, rT: 30, rM: 29.5, rB: 30, fl: 0, zT: 15.9, zM: 16.8, zB: 18.0, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, hat: 'beanie', beard: 1, legR: [11.5, 10.5, 8.2], armR: [9, 8] },
    AW2: { S: { hipY: 86, hipX: 8.5, thigh: 44, shin: 42, foot: 15, torso: 54, shX: 18.5, uarm: 25, farm: 24, neck: 5, headR: 19.5 },
      COL: { coat: '#a8dcc8', coatIn: '#78ac98', trim: '#78ac98', shirt: '#a8dcc8', spot: '#4a2a12', pants: '#e0d4b4', shoe: '#2a2420', sole: '#5a5246', skin: '#eec4a6', hair: '#16141a', hairD: '#6a6470', cuff: '#78ac98', belt: '#2a2420', mouth: '#7a3a34', brow: '#16141a', skirtC: '#e0d4b4' },
      coat: { len: 4, rT: 18.5, rM: 18.0, rB: 18.5, fl: 0, zT: 9.8, zM: 10.4, zB: 11.1, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.3, topknot: 1, knotCord: '#c8302a', skirt: 1, skirtLen: 76, legR: [6.8, 6.2, 5.4], armR: [5.8, 5.2] },
    KMP: { S: { hipY: 80, hipX: 9.5, thigh: 41, shin: 39, foot: 16, torso: 54, shX: 21, uarm: 24, farm: 23, neck: 3.5, headR: 20 },
      COL: { coat: '#2a3a62', coatIn: '#1c2844', trim: '#1c2844', shirt: '#2a3a62', spot: '#4a2a12', pants: '#3a3a42', shoe: '#2a2420', sole: '#5a5246', skin: '#dca07a', hair: '#ecebe8', hairD: '#6a6470', cuff: '#1c2844', belt: '#2a2420', mouth: '#7a3a34', brow: '#ecebe8' },
      coat: { len: 4, rT: 21, rM: 20.5, rB: 21, fl: 0, zT: 11.1, zM: 11.8, zB: 12.6, lining: 0, kanji: 0 }, chest: 'tee', hair: 'bald', beard: 1, print: 1, legR: [8.8, 8, 6.8], armR: [6.8, 6.2] },
    /* carry helpers (only in Goda's mb2_sentoY_carry sheet): Sato (old bath-house hand: navy cap with a gold band, rust work jacket, navy slacks)
     * and Tome-baa (pink-dyed bun, red top, wide indigo hakama-style trousers) */
    ST: { S: { hipY: 84, hipX: 10, thigh: 44, shin: 42, foot: 17, torso: 56, shX: 23, uarm: 26, farm: 25, neck: 4, headR: 20.5 },
      COL: { coat: '#b8542a', coatIn: '#7a3418', trim: '#e6d6b8', shirt: '#ece4d2', spot: '#4a2a12', pants: '#2c3456', shoe: '#2a2420', sole: '#5a4e40',
        skin: '#dca07a', hair: '#9a9aa0', hairD: '#6a6a72', cuff: '#8a3a1c', belt: '#2a2420', mouth: '#7a3a34', brow: '#7a7a80', hat: '#2e3a6a' },
      coat: { len: 6, rT: 23, rM: 22.5, rB: 23, fl: 0, zT: 12, zM: 12.5, zB: 13, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 0.25, hat: 'beanie', stubble: 1, legR: [10.5, 9.5, 7.6], armR: [7.6, 6.8] },
    TB: { S: { hipY: 80, hipX: 9, thigh: 41, shin: 39, foot: 15, torso: 52, shX: 19, uarm: 24, farm: 23, neck: 4, headR: 19.5 },
      COL: { coat: '#c8343a', coatIn: '#8a2024', trim: '#f1eee4', shirt: '#f1eee4', spot: '#4a2a12', pants: '#2c3c78', shoe: '#ece8de', sole: '#8a8478',
        skin: '#ecc0a0', hair: '#d87a9a', hairD: '#a85272', cuff: '#f1eee4', belt: '#1e2850', mouth: '#8a4a44', brow: '#a85272' },
      coat: { len: 4, rT: 20, rM: 19.5, rB: 20.5, fl: 0, zT: 11, zM: 11.5, zB: 12, lining: 0, kanji: 0 }, chest: 'tee', hair: 'pomp', pk: 1.0, legR: [13, 13.5, 12.5], armR: [6.8, 6] },
    SB: { S: { hipY: 86, hipX: 9.5, thigh: 44, shin: 42, foot: 17, torso: 57, shX: 22.5, uarm: 26, farm: 25, neck: 4.5, headR: 21 },
      COL: { coat: '#7a3cb0', coatIn: '#4a2472', trim: '#e2b53e', shirt: '#f1eee4', spot: '#4a2a12', pants: '#4a2c7a', shoe: '#e8dcc0', sole: '#8a7e66',
        skin: '#e8b48c', hair: '#7a4a26', hairD: '#4a2c14', cuff: '#4a2472', belt: '#2a1a30', mouth: '#7a3a34', brow: '#4a2c14' },
      coat: { len: 4, rT: 22.5, rM: 22, rB: 22.5, fl: 0, zT: 12, zM: 12.5, zB: 13, lining: 0, kanji: 0, squig: 1 }, chest: 'tee', hair: 'pomp', pk: 0.62, shades: 0, band: 0, legR: [10, 9, 7.2], armR: [7.4, 6.6] }
  };
  var V = VARS.Y1, COL = {}, S = {};
  function use(id) { V = VARS[id]; Object.keys(COL).forEach(function (k) { delete COL[k]; }); Object.assign(COL, V.COL); Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, V.S); return V; }
  use('Y1');
  function v3(x, y, z) { return [x, y, z]; }
  function addv(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sc(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  /* swing vector: angle a forward (toward +z) from straight down, lateral spread s (radians, +x) */
  function dn(a, s) { return [Math.sin(s || 0), -Math.cos(a) * Math.cos(s || 0), Math.sin(a) * Math.cos(s || 0)]; }
  function rotX(p, a, o) { var y = p[1] - o[1], z = p[2] - o[2], c = Math.cos(a), s = Math.sin(a); return [p[0], o[1] + y * c - z * s, o[2] + y * s + z * c]; }
  /* pose -> joints (y up from the ground, z forward = the way he faces) */
  function joints(P) {
    var J = {}, pel = v3(P.px || 0, S.hipY + (P.py || 0), P.pz || 0);
    J.pel = pel;
    ['L', 'R'].forEach(function (sd) { var sg = sd === 'L' ? -1 : 1, L = P.leg[sd];
      var hip = addv(pel, v3(sg * S.hipX, 0, 0)), knee = addv(hip, sc(dn(L.t, sg * (L.s || 0.04)), S.thigh)), ank = addv(knee, sc(dn(L.t - L.k, sg * (L.s || 0.04) * 0.5), S.shin));
      var fa = (L.f != null ? L.f : 0) + (L.t - L.k) * 0.25, toe = addv(ank, v3(0, -Math.sin(fa) * S.foot * 0.3, Math.cos(fa) * S.foot));
      J['hip' + sd] = hip; J['knee' + sd] = knee; J['ank' + sd] = ank; J['toe' + sd] = toe; });
    var lean = P.lean || 0, neckB = addv(pel, v3(0, S.torso, 0));
    var sh0 = addv(pel, v3(0, S.torso - 4, 0));
    J.chest = rotX(addv(pel, v3(0, S.torso * 0.62 + (P.breath || 0), 0)), lean, pel);
    J.neck = rotX(addv(neckB, v3(0, (P.breath || 0), 0)), lean, pel);
    J.head = rotX(addv(neckB, v3(0, S.neck + S.headR + (P.breath || 0), 1)), lean + (P.nod || 0), pel);
    J.headTilt = P.tilt || 0; J.headTurn = P.turn || 0;
    ['L', 'R'].forEach(function (sd) { var sg = sd === 'L' ? -1 : 1, A = P.arm[sd];
      var sh = rotX(addv(sh0, v3(sg * S.shX, (P.breath || 0) + (A.sy || 0), 0)), lean, pel);
      var el = addv(sh, sc(dn(A.a, sg * (A.s != null ? A.s : 0.12)), S.uarm)), wr = addv(el, sc(dn(A.a + A.b, sg * (A.s2 != null ? A.s2 : 0.02)), S.farm));
      J['sh' + sd] = sh; J['el' + sd] = el; J['wr' + sd] = wr; J['hand' + sd] = addv(wr, sc(dn(A.a + A.b + (A.w || 0.1), 0), 6)); });
    J.coat = P.coat || { dz: 0, dx: 0, fl: 0, ph: 0 };
    return J;
  }
  /* ---------- projection ---------- */
  function proj(ctx, p) { var A = ctx.A, c = Math.cos(A), s = Math.sin(A), x = p[0] * c + p[2] * s, z = -p[0] * s + p[2] * c; return [ctx.cx + x * ctx.k, ctx.gy - p[1] * ctx.k, z]; }
  /* ---------- drawing helpers ---------- */
  function capsule(g, a, b, ra, rb) { /* tapered capsule between screen points a,b with radii */
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 0.001, nx = -dy / L, ny = dx / L, an = Math.atan2(dy, dx);
    g.beginPath(); g.moveTo(a[0] + nx * ra, a[1] + ny * ra); g.lineTo(b[0] + nx * rb, b[1] + ny * rb);
    g.arc(b[0], b[1], rb, an + PI / 2, an - PI / 2, true); g.lineTo(a[0] - nx * ra, a[1] - ny * ra); g.arc(a[0], a[1], ra, an - PI / 2, an + PI / 2, true); g.closePath(); }
  function fillInk(g, fill, lw) { g.fillStyle = fill; g.fill(); g.lineWidth = lw || 2; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
  function shadeSide(g, pathFn, col, dx) { g.save(); pathFn(); g.clip(); g.translate(dx, 0); pathFn(); g.fillStyle = col; g.globalCompositeOperation = 'source-atop'; g.restore();
    g.save(); pathFn(); g.clip(); g.beginPath(); g.rect(-9999, -9999, 19998, 19998); pathFn(); g.restore(); }
  /* cel limb: base fill, shade on the far-from-light side (light from upper left), ink */
  function limb(g, a, b, ra, rb, base) { var T = tri(base);
    capsule(g, a, b, ra, rb); g.fillStyle = T.b; g.fill();
    g.save(); capsule(g, a, b, ra, rb); g.clip(); capsule(g, [a[0] + ra * 0.95, a[1] + 1], [b[0] + rb * 0.95, b[1] + 1], ra, rb); g.fillStyle = T.s; g.fill();
    capsule(g, [a[0] - ra * 0.75, a[1]], [b[0] - rb * 0.75, b[1]], ra * 0.45, rb * 0.45); g.fillStyle = T.h; g.fill(); g.restore();
    capsule(g, a, b, ra, rb); g.lineWidth = 2; g.strokeStyle = INK; g.stroke(); }
  function limbChain(g, pts, rads, base, cuff) { /* pts: screen joints, rads: radius per joint; one continuous inked silhouette */
    var T = tri(base), n = pts.length - 1, i;
    for (i = 0; i < n; i++) { capsule(g, pts[i], pts[i + 1], rads[i], rads[i + 1]); g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); }
    for (i = 0; i < n; i++) { capsule(g, pts[i], pts[i + 1], rads[i], rads[i + 1]); g.fillStyle = T.b; g.fill(); }
    for (i = 0; i < n; i++) { var a = pts[i], b = pts[i + 1], ra = rads[i], rb = rads[i + 1];
      g.save(); capsule(g, a, b, ra, rb); g.clip(); capsule(g, [a[0] + ra * 0.95, a[1] + 1], [b[0] + rb * 0.95, b[1] + 1], ra, rb); g.fillStyle = T.s; g.fill();
      capsule(g, [a[0] - ra * 0.75, a[1]], [b[0] - rb * 0.75, b[1]], ra * 0.42, rb * 0.42); g.fillStyle = T.h; g.fill(); g.restore(); }
    if (n >= 2) { var j = pts[1], dx = pts[2][0] - pts[0][0], dy = pts[2][1] - pts[0][1], L = Math.hypot(dx, dy) || 1; /* a soft fold at the bend */
      g.beginPath(); g.arc(j[0], j[1], rads[1] * 0.75, Math.atan2(dy, dx) + 0.6, Math.atan2(dy, dx) + 1.6); g.lineWidth = 1.1; g.strokeStyle = 'rgba(20,10,30,.45)'; g.stroke(); } }
  function poly(g, pts) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
  function hull(P) { P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = []; P.forEach(function (p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (var i = P.length - 1; i >= 0; i--) { var p = P[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    up.pop(); lo.pop(); return lo.concat(up); }
  function rnd(seed) { var v = seed >>> 0 || 1; return function () { v = (v * 16807) % 2147483647; return (v - 1) / 2147483646; }; }
  function leopard(g, x0, y0, w, h, k, seed, n, al) { var r = rnd(seed || 7), N = n || 26; g.save(); g.globalAlpha = al || 1; for (var i = 0; i < N; i++) { var x = x0 + r() * w, y = y0 + r() * h, s = (1.6 + r() * 1.4) * k;
      g.beginPath(); g.ellipse(x, y, s * 1.25, s, r() * 3, 0, 7); g.fillStyle = COL.spot; g.fill(); g.beginPath(); g.ellipse(x, y, s * 0.55, s * 0.4, 0, 0, 7); g.fillStyle = '#b07a22'; g.fill(); } g.restore(); }
  function glyphTen(g, x, y, s, sq, col) { /* the gold embroidered character on the coat (a bold, simplified 天) */
    g.save(); g.translate(x, y); g.scale(Math.max(0.2, sq), 1); g.lineCap = 'round';
    function st(w, c) { g.beginPath(); g.moveTo(-0.62 * s, -0.55 * s); g.lineTo(0.62 * s, -0.55 * s); g.moveTo(-0.8 * s, -0.12 * s); g.lineTo(0.8 * s, -0.12 * s);
      g.moveTo(0, -0.55 * s); g.lineTo(0, -0.1 * s); g.quadraticCurveTo(-0.2 * s, 0.5 * s, -0.8 * s, 0.85 * s); g.moveTo(0.05 * s, -0.05 * s); g.quadraticCurveTo(0.3 * s, 0.5 * s, 0.85 * s, 0.85 * s);
      g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
    st(s * 0.36, '#3a2008'); st(s * 0.2, col || COL.trim); g.restore(); }
  function paint(g, P, o) { /* o: {A: facing angle, cx, gy, k} */
    var J = joints(P), ctx = { A: o.A, cx: o.cx, gy: o.gy, k: o.k || 1 }, pr = function (p) { return proj(ctx, p); }, k = ctx.k;
    var parts = [], CV = V.coat, LR = V.legR, AR = V.armR;
    function add(z, fn) { parts.push({ z: z, fn: fn }); }
    var fz = Math.cos(o.A);
    /* legs: wide bontan (baggy thigh, pegged ankle), shoes */
    ['L', 'R'].forEach(function (sd) {
      var hip = pr(J['hip' + sd]), kn = pr(J['knee' + sd]), an = pr(J['ank' + sd]), to = pr(J['toe' + sd]);
      add(-5 + ((hip[2] + kn[2] + an[2]) / 3) * 0.1, function () {
        limbChain(g, [hip, kn, an], [LR[0] * k, LR[1] * k, LR[2] * k], COL.pants);
        g.beginPath(); g.moveTo((hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2 + 3); g.lineTo((kn[0] + an[0]) / 2, (kn[1] + an[1]) / 2); g.lineWidth = 1; g.strokeStyle = 'rgba(10,8,20,.5)'; g.stroke();
        if (V.stripes) band3(g, kn, an, 0.55, LR[1] * k * 1.05, k);
        var ht = [an[0], an[1] + 3 * k];
        capsule(g, ht, [to[0], to[1] + 3 * k], 6.2 * k, 5.6 * k); fillInk(g, COL.shoe, 1.8);
        g.beginPath(); g.moveTo(ht[0] - 4 * k, ht[1] + 4 * k); g.lineTo(to[0] + 4 * k * Math.sign(to[0] - ht[0] || 1), to[1] + 4 * k); g.lineWidth = 2; g.strokeStyle = COL.sole; g.stroke();
      });
    });
    /* the seat of the bontan: one rounded waist-to-hip block that joins both thighs (no two-tube look at the hips) */
    (function () { var pts = [], pel = J.pel, hw = S.hipX + LR[0] * 0.95;
      for (var a = 0; a < 12; a++) { var t = a / 12 * PI * 2, cx = Math.cos(t), sz = Math.sin(t); pts.push(pr([pel[0] + cx * (hw - 2), pel[1] + 13, pel[2] + sz * 10])); pts.push(pr([pel[0] + cx * hw, pel[1] - 7, pel[2] + sz * 12])); }
      var H = hull(pts.map(function (p) { return [p[0], p[1]]; })), zz = pts.reduce(function (m, p) { return m + p[2]; }, 0) / pts.length;
      add(-5.2 + zz * 0.1, function () { poly(g, H); g.lineWidth = 4; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = COL.pants; g.fill();
        g.save(); poly(g, H); g.clip(); g.fillStyle = tri(COL.pants).s; g.fillRect(pr(pel)[0] + 6 * k, pr(pel)[1] - 30 * k, 40 * k, 60 * k); g.restore(); });
      /* after both legs: the top of the seat again over the thigh tops, so the hip joints never show as rings */
      add(-4.4 + zz * 0.1 + 3, function () { g.save(); poly(g, H); g.clip(); g.beginPath(); var t0 = pr([pel[0], pel[1] - 2, pel[2]]); g.rect(t0[0] - 80 * k, t0[1] - 80 * k, 160 * k, 80 * k); g.fillStyle = COL.pants; g.fill();
        g.fillStyle = tri(COL.pants).s; g.fillRect(pr(pel)[0] + 6 * k, t0[1] - 80 * k, 40 * k, 80 * k); g.restore();
        g.beginPath(); g.moveTo(t0[0], t0[1] - 10 * k); g.lineTo(t0[0], t0[1] + 2 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(10,8,20,.5)'; g.stroke(); poly(g, H); g.save(); g.clip(); g.restore(); });
    })();
    /* skirt / long apron skirt (batch 3): one rounded cone from the waist to the hem, over the legs, under the torso */
    if (V.skirt) (function () { var pts = [], pel = J.pel, hw = S.hipX + LR[0] * 0.95, hy = pel[1] - (V.skirtLen || 60);
      for (var a = 0; a < 16; a++) { var t = a / 16 * PI * 2, cx = Math.cos(t), sz = Math.sin(t); pts.push(pr([pel[0] + cx * (hw + 1), pel[1] + 10, pel[2] + sz * 9])); pts.push(pr([pel[0] + cx * hw * 1.55, hy, pel[2] + sz * 14])); }
      var H = hull(pts.map(function (p) { return [p[0], p[1]]; })), SC = tri(COL.skirtC || COL.pants);
      add(0.5, function () { poly(g, H); g.lineWidth = 3.4 * k; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = SC.b; g.fill();
        g.save(); poly(g, H); g.clip(); var p0 = pr(pel); g.fillStyle = SC.s; g.fillRect(p0[0] + 5 * k, p0[1] - 20 * k, 60 * k, 140 * k); g.fillStyle = SC.h; g.fillRect(p0[0] - 60 * k, p0[1] - 20 * k, 52 * k, 140 * k);
          var hb = pr([pel[0], hy, pel[2]]); for (var f = -3; f <= 3; f++) { g.beginPath(); g.moveTo(p0[0] + f * 3 * k, p0[1] + 2 * k); g.lineTo(hb[0] + f * (V.pleats ? 6 : 7) * k, hb[1]); g.lineWidth = V.pleats ? 1.2 : 0.8; g.strokeStyle = 'rgba(10,8,20,.35)'; g.stroke(); } g.restore(); }); })();
    /* coat / jacket: a draped cone of panels from a shoulder ring to a hem ring, open at the front */
    var C = J.coat, shY = (J.shL[1] + J.shR[1]) / 2, hemY = Math.max(5, J.pel[1] - CV.len + (C.hy || 0) * (CV.len > 20 ? 1 : 0.2)), PX = J.pel[0], N = 16, top = [], bot = [], mid = [];
    var shZ = (J.shL[2] + J.shR[2]) / 2, flK = CV.fl, gap = CV.zip ? 0.07 : 0.13;
    for (var i = 0; i <= N; i++) { var th = PI * gap + (PI * 2 - PI * gap * 2) * i / N;
      var sx = Math.sin(th), cz = Math.cos(th);
      var rT = CV.rT + 3 * Math.abs(sx), rM = CV.rM, rB = CV.rB + (C.fl || 0) * flK * (0.6 + 0.4 * Math.abs(sx)) + 2.5 * flK * Math.sin(th * 4 + (C.ph || 0) * 1.5);
      var tp = [PX + sx * rT, shY + 2 - 3 * Math.abs(sx), shZ + cz * CV.zT - 1], md = [PX + sx * rM + (C.dx || 0) * 0.3 * flK, (shY + hemY) * 0.5 + (CV.len > 20 ? 8 : 0), cz * CV.zM + (C.dz || 0) * 0.35 * flK],
        bt = [PX + sx * rB + (C.dx || 0) * flK, hemY + 3 * Math.sin(th * 2 + (C.ph || 0)) * (C.fl ? 1 : 0.4) * flK, cz * CV.zB + (C.dz || 0) * (0.7 + 0.3 * (1 - cz)) * flK];
      top.push(tp); mid.push(md); bot.push(bt); }
    (function () { var pts = top.concat(mid, bot).map(pr).map(function (p) { return [p[0], p[1]]; }); var H = hull(pts);
      add(-200, function () { poly(g, H); g.lineWidth = 3.6 * k; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); g.fillStyle = tri(COL.coatIn).s; g.fill();
        if (CV.lining === 'leopard') { g.save(); poly(g, H); g.clip(); var b = H.reduce(function (a, p) { return [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.max(a[2], p[0]), Math.max(a[3], p[1])]; }, [1e9, 1e9, -1e9, -1e9]);
          leopard(g, b[0], b[1], b[2] - b[0], b[3] - b[1], k * 0.9, 23, 60, 0.75); g.restore(); } }); })();
    for (var q = 0; q < N; q++) (function (q) {
      var a = pr(top[q]), b = pr(top[q + 1]), m1 = pr(mid[q]), m2 = pr(mid[q + 1]), c = pr(bot[q + 1]), d = pr(bot[q]);
      var nz = (a[2] + b[2] + c[2] + d[2]) / 4, th = PI * gap + (PI * 2 - PI * gap * 2) * (q + 0.5) / N;
      var front = Math.cos(th) * Math.cos(o.A) - Math.sin(th) * Math.sin(o.A);
      var inside = front < -0.05;
      add(nz + (inside ? -30 : 0), function () {
        function path() { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.quadraticCurveTo(m2[0], m2[1], c[0], c[1]); g.lineTo(d[0], d[1]); g.quadraticCurveTo(m1[0], m1[1], a[0], a[1]); g.closePath(); }
        path();
        var T = tri(inside ? COL.coatIn : COL.coat), lx = Math.sin(th - o.A);
        var fc = inside ? T.s : (lx < -0.45 ? T.h : lx > 0.8 ? T.s : T.b); g.fillStyle = fc; g.fill(); g.lineWidth = 1.2; g.strokeStyle = fc; g.stroke();
        if (inside && CV.lining === 'leopard') { g.save(); path(); g.clip(); leopard(g, Math.min(a[0], d[0]) - 4, Math.min(a[1], b[1]), Math.abs(b[0] - a[0]) + Math.abs(c[0] - d[0]) + 12, Math.max(c[1], d[1]) - Math.min(a[1], b[1]) + 4, k * 0.9, 31 + q, 7, 0.7); g.restore(); }
        var edge = CV.zip ? '#d6d6de' : COL.trim;
        if (q === 0 || q === N - 1) { var e0 = q === 0 ? a : b, e1 = q === 0 ? m1 : m2, e2 = q === 0 ? d : c; g.beginPath(); g.moveTo(e0[0], e0[1]); g.quadraticCurveTo(e1[0], e1[1], e2[0], e2[1]); g.lineWidth = 3.2 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.5 * k; g.strokeStyle = edge; g.stroke(); }
        if (!inside) { g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); g.lineWidth = 2 * k; g.strokeStyle = INK; g.stroke();
          if (CV.len > 20) { g.beginPath(); g.moveTo(c[0], c[1] - 2.5 * k); g.lineTo(d[0], d[1] - 2.5 * k); g.lineWidth = 1.4 * k; g.strokeStyle = COL.trim; g.stroke(); }
          else { g.beginPath(); g.moveTo(c[0], c[1] - 3 * k); g.lineTo(d[0], d[1] - 3 * k); g.lineWidth = 3.2 * k; g.strokeStyle = tri(COL.coat).s; g.stroke(); } }
        if (!inside && V.stripes && !(CV.zip && (q === 0 || q === N - 1))) { g.beginPath(); g.moveTo(a[0] + (d[0] - a[0]) * 0.42, a[1] + (d[1] - a[1]) * 0.42); g.lineTo(b[0] + (c[0] - b[0]) * 0.42, b[1] + (c[1] - b[1]) * 0.42); g.lineWidth = 3.6 * k; g.strokeStyle = '#e8e8ee'; g.stroke(); g.lineWidth = 1; g.strokeStyle = 'rgba(150,150,160,.9)'; g.stroke(); }
        if (!inside && CV.stars && front > 0.15 && q % 3 === 1) [0.3, 0.6, 0.85].forEach(function (t) { star(g, m1[0] + (d[0] - m1[0]) * t * 0.6 + (a[0] - m1[0]) * (1 - t) * 0.4, a[1] + (d[1] - a[1]) * t, 2.2 * k); });
        if (!inside && CV.squig && (q === 2 || q === N - 3) && front > 0.3) { var sx0 = (a[0] + b[0]) / 2, sy0 = (a[1] + b[1]) / 2 + 6 * k; g.beginPath(); g.moveTo(sx0, sy0); g.bezierCurveTo(sx0 + 4 * k, sy0 + 5 * k, sx0 - 4 * k, sy0 + 10 * k, sx0, sy0 + 16 * k); g.lineWidth = 1.6 * k; g.strokeStyle = COL.trim; g.stroke(); }
        if (!inside && CV.kanji && (q === 1 || q === N - 2) && front > 0.2) glyphTen(g, (m1[0] + m2[0] + c[0] + d[0]) / 4, (m1[1] + c[1]) / 2 + 4 * k, 4.6 * k, front);
        if (!inside && CV.zip && (q === 1 || q === N - 2) && front > 0.3) { /* leather jacket: chest pocket zip + a seam */ g.beginPath(); g.moveTo(a[0] * 0.5 + d[0] * 0.5, a[1] * 0.6 + d[1] * 0.4); g.lineTo(m1[0] * 0.4 + m2[0] * 0.6, m1[1] - 2 * k); g.lineWidth = 1.4 * k; g.strokeStyle = '#c8c8d2'; g.stroke(); }
        if (!inside && front > 0.1) { g.beginPath(); g.moveTo((m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2 - 6 * k); g.lineTo((c[0] + d[0]) / 2 + 1, (c[1] + d[1]) / 2 - 4 * k); g.lineWidth = 1.2 * k; g.strokeStyle = (q % 2) ? 'rgba(20,10,30,.4)' : 'rgba(255,255,255,.28)'; g.stroke(); }
        if (CV.zip && !inside) { g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((m1[0] + m2[0]) / 2, (m1[1] + m2[1]) / 2 - 3 * k, b[0], b[1]); g.lineWidth = 0.8; g.strokeStyle = 'rgba(255,255,255,.18)'; g.stroke(); }
      });
    })(q);
    /* back embroidery: the big gold character down the back of the long coats; the jacket gets a stitched leopard-head patch */
    (function () { var bf = -Math.cos(o.A); if (bf <= 0.25) return;
      if (CV.kanji) { var bp = pr([PX, shY - 28, -CV.zM + (C.dz || 0) * 0.2]); add(bp[2] + 1, function () { glyphTen(g, bp[0], bp[1], 9.5 * k, bf); var bp2 = pr([PX, shY - 54, -CV.zM - 2]); if (CV.len > 70) glyphTen(g, bp2[0], bp2[1], 7.5 * k, bf); }); }
      else if (V === VARS.Y2) { var bq = pr([PX, shY - 22, -CV.zT - 1]); add(bq[2] + 1, function () { g.save(); g.translate(bq[0], bq[1]); g.scale(Math.max(0.2, bf), 1); g.beginPath(); g.ellipse(0, 0, 9 * k, 8 * k, 0, 0, 7); g.fillStyle = COL.shirt; g.fill(); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke();
        g.save(); g.clip(); leopard(g, -9 * k, -8 * k, 18 * k, 16 * k, k * 0.8, 5, 10, 1); g.restore(); g.restore(); }); } })();
    /* torso under the coat (reads through the open front) */
    var nk = pr(J.neck), pl = pr(J.pel), shL = pr(J.shL), shR = pr(J.shR);
    add(Math.min(shL[2], shR[2]) * 0.2 + (fz > 0 ? 3 : -40), function () {
      var w = 16 * k * Math.max(0.55, Math.abs(fz)), cx = (shL[0] + shR[0]) / 2;
      var shp = [[cx - w, nk[1] + 4 * k], [cx + w, nk[1] + 4 * k], [pl[0] + w * 0.85, pl[1] + 2 * k], [pl[0] - w * 0.85, pl[1] + 2 * k]];
      poly(g, shp); g.fillStyle = V.chest === 'sarashi' ? tri(COL.skin).b : COL.shirt; g.fill();
      if (V.chest === 'sarashi') { /* bare chest at the top, the white belly wrap below */
        var y0 = nk[1] + (pl[1] - nk[1]) * 0.42; g.save(); poly(g, shp); g.clip(); g.fillStyle = COL.shirt; g.fillRect(cx - w * 1.4, y0, w * 2.8, pl[1] - y0 + 4 * k);
        for (var b = 1; b < 4; b++) { var yy = y0 + (pl[1] - y0) * b / 4; g.beginPath(); g.moveTo(cx - w * 1.3, yy); g.lineTo(cx + w * 1.3, yy - 1.2 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(120,110,100,.7)'; g.stroke(); }
        g.beginPath(); g.moveTo(cx - w * 1.3, y0); g.lineTo(cx + w * 1.3, y0); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(cx, nk[1] + 9 * k); g.lineTo(cx, y0 - 2 * k); g.lineWidth = 1; g.strokeStyle = tri(COL.skin).s; g.stroke(); g.restore(); }
      else if (V.chest === 'stripe') { g.save(); poly(g, shp); g.clip(); for (var sy = nk[1] + 6 * k; sy < pl[1]; sy += 5 * k) { g.beginPath(); g.moveTo(cx - w * 1.2, sy); g.lineTo(cx + w * 1.2, sy); g.lineWidth = 1.6 * k; g.strokeStyle = '#2a2632'; g.stroke(); } g.restore(); }
      else if (V.chest === 'tie') { g.beginPath(); g.moveTo(cx, nk[1] + 6 * k); g.lineTo(cx - 2.6 * k, nk[1] + 10 * k); g.lineTo(cx, pl[1] - 12 * k); g.lineTo(cx + 2.6 * k, nk[1] + 10 * k); g.closePath(); g.fillStyle = '#7a1a26'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); }
      else if (V.chest === 'tee') { g.save(); poly(g, shp); g.clip(); g.fillStyle = tri(COL.shirt).s; g.fillRect(cx + w * 0.35, nk[1], w, pl[1] - nk[1] + 4 * k); g.restore(); }
      else { g.save(); poly(g, shp); g.clip(); leopard(g, cx - w, nk[1], w * 2, pl[1] - nk[1] + 4, k, 11); g.restore(); }
      poly(g, shp); g.lineWidth = 1.5; g.strokeStyle = INK; g.stroke();
      if (V.chest !== 'sarashi') { g.beginPath(); g.moveTo(cx - 5 * k, nk[1] + 4 * k); g.lineTo(cx, nk[1] + 12 * k); g.lineTo(cx + 5 * k, nk[1] + 4 * k); g.fillStyle = COL.skin; g.fill(); g.stroke(); }
      if (V.chain) { g.beginPath(); g.moveTo(cx - 7 * k, nk[1] + 5 * k); g.quadraticCurveTo(cx, nk[1] + 18 * k, cx + 7 * k, nk[1] + 5 * k); g.lineWidth = 1.7 * k; g.strokeStyle = '#f2c94a'; g.stroke(); }
      g.fillStyle = COL.belt; g.fillRect(pl[0] - w * 0.85, pl[1] - 1 * k, w * 1.7, 4 * k); g.fillStyle = V.chest === 'sarashi' ? '#c9a23a' : '#c8c8d2'; g.fillRect(pl[0] - 2 * k, pl[1] - 1 * k, 4 * k, 4 * k);
      if (V.print && fz > 0.3) { g.beginPath(); g.ellipse(cx, nk[1] + (pl[1] - nk[1]) * 0.42, 5 * k * fz, 4 * k, 0, 0, 7); g.fillStyle = '#c86a2a'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); }
      if (V.apron && fz > 0.15) { var ay0 = nk[1] + (pl[1] - nk[1]) * (V.apronLong ? 0.18 : 0.38), ay1 = pl[1] + (V.apronLong ? 52 : 34) * k, aw = w * 0.95, AC = tri(COL.apronC);
        g.beginPath(); g.moveTo(cx - aw * 0.75, ay0); g.lineTo(cx + aw * 0.75, ay0); g.lineTo(cx + aw * 1.05, ay1); g.quadraticCurveTo(cx, ay1 + 3 * k, cx - aw * 1.05, ay1); g.closePath(); g.fillStyle = AC.b; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
        g.save(); g.clip(); g.fillStyle = AC.s; g.fillRect(cx + aw * 0.4, ay0, aw, ay1 - ay0 + 4 * k); g.restore();
        g.beginPath(); g.moveTo(cx - aw * 0.75, ay0); g.lineTo(cx - w * 0.5, nk[1] + 3 * k); g.moveTo(cx + aw * 0.75, ay0); g.lineTo(cx + w * 0.5, nk[1] + 3 * k); g.lineWidth = 1.6 * k; g.strokeStyle = AC.s; g.stroke();
        g.beginPath(); g.rect(cx - aw * 0.35, ay0 + (ay1 - ay0) * 0.45, aw * 0.7, (ay1 - ay0) * 0.18); g.lineWidth = 1; g.strokeStyle = AC.s; g.stroke(); }
      if (V.bag) { g.beginPath(); g.moveTo(cx - w * 0.9, nk[1] + 4 * k); g.lineTo(cx + w * 0.95, pl[1] - 6 * k); g.lineWidth = 2.2 * k; g.strokeStyle = '#4a3220'; g.stroke(); }
    });
    /* arms: coat sleeves, cuff, real hands */
    ['L', 'R'].forEach(function (sd) {
      var sh = pr(J['sh' + sd]), el = pr(J['el' + sd]), wr = pr(J['wr' + sd]), hd = pr(J['hand' + sd]);
      var z = (sh[2] + el[2] + wr[2]) / 3 + 22;
      add(z, function () {
        limbChain(g, [sh, el, wr], [AR[0] * k, AR[1] * k, AR[1] * 0.95 * k], V.sleeve || COL.coat);
        capsule(g, [wr[0] + (el[0] - wr[0]) * 0.16, wr[1] + (el[1] - wr[1]) * 0.16], wr, AR[1] * 0.95 * k, AR[1] * 0.92 * k); fillInk(g, COL.cuff, 1.6);
        if (V.stripes) band3(g, el, wr, 0.45, AR[1] * k * 1.05, k);
        if (P.pocket && P.pocket[sd]) return; /* hand in the pocket: the sleeve ends at the hip */
        var T = tri(COL.skin), ang = Math.atan2(hd[1] - wr[1], hd[0] - wr[0]);
        g.save(); g.translate(hd[0], hd[1]); g.rotate(ang - PI / 2);
        g.scale(1.25, 1.25); g.beginPath(); g.ellipse(0, 0, 4.4 * k, 5.2 * k, 0, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.6; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.ellipse(1.4 * k, 1 * k, 2.3 * k, 3.2 * k, 0, 0, 7); g.fillStyle = T.s; g.fill();
        g.beginPath(); g.moveTo(-3.4 * k, 2.3 * k); g.lineTo(3.2 * k, 2.3 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(60,20,20,.7)'; g.stroke();
        g.beginPath(); g.ellipse(-3.4 * k, -1 * k, 1.6 * k, 2.7 * k, 0.4, 0, 7); g.fillStyle = T.b; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke();
        g.restore();
      });
    });
    /* collar: tall stand collar on the coats, a leather lapel collar on the jacket */
    add(-8 + (fz < 0 ? 50 : 0), function () { var cx = (shL[0] + shR[0]) / 2, cw = 11 * k * Math.abs(fz) + 4 * k, ch = CV.zip ? 3.4 : 4.4;
      capsule(g, [cx - cw, nk[1] + 3 * k], [cx + cw, nk[1] + 3 * k], ch * k, ch * k); fillInk(g, fz < 0 ? tri(COL.coat).b : tri(COL.coat).s, 1.6); });
    var hd = pr(J.head);
    add(hd[2] + 20, function () { head(g, hd, nk, o.A + (J.headTurn || 0), k, J.headTilt, P); });
    parts.sort(function (a, b) { return a.z - b.z; }).forEach(function (p) { p.fn(); });
    return J;
  }
  function band3(g, a, b, t, hw, k) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * hw, ny = dx / L * hw, px = a[0] + dx * t, py = a[1] + dy * t;
    g.beginPath(); g.moveTo(px - nx * 0.92, py - ny * 0.92); g.lineTo(px + nx * 0.92, py + ny * 0.92); g.lineWidth = 3.4 * k; g.strokeStyle = '#e8e8ee'; g.stroke(); g.lineWidth = 0.9; g.strokeStyle = 'rgba(140,140,150,.9)'; g.stroke(); }
  function star(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r * 1.6); g.lineTo(x, y + r * 1.6); g.moveTo(x - r, y - r * 0.4); g.lineTo(x + r, y - r * 0.4); g.lineWidth = r * 0.7; g.strokeStyle = '#e2b53e'; g.stroke(); }
  function head(g, hd, nk, A, k, tilt, P) {
    var fz = Math.cos(A), sx = Math.sin(A), R = S.headR * k, x = hd[0], y = hd[1];
    var T = tri(COL.skin), H = tri(COL.hair), HW = R * (0.88 + 0.1 * Math.abs(sx));
    capsule(g, [nk[0], nk[1] + 2 * k], [x, y + R * 0.6], 5 * k, 5 * k); fillInk(g, T.s, 1.6);
    g.save(); g.translate(x, y); g.rotate(tilt || 0);
    if (fz < 0.2 && V.hair === 'pomp') { g.beginPath(); g.ellipse(-sx * 2 * k, -2 * k, R * 1.02, R * 1.05, 0, 0, 7); fillInk(g, H.s, 1.8); }
    g.beginPath(); g.ellipse(0, 0, R * (0.86 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); fillInk(g, T.b, 2);
    g.save(); g.beginPath(); g.ellipse(0, 0, R * (0.86 + 0.1 * Math.abs(sx)), R * 1.04, 0, 0, 7); g.clip();
    g.beginPath(); g.ellipse(R * 0.75 + sx * 3 * k, R * 0.2, R * 0.55, R * 1.2, 0, 0, 7); g.fillStyle = T.s; g.fill(); g.restore();
    var fx = sx * R * 0.55, sq = Math.max(0.3, Math.abs(fz)), ex = 5.4 * k * sq;
    if (fz > -0.25) {
      [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return;
        var cx = fx + e * ex, cy = -1 * k;
        g.beginPath(); g.moveTo(cx - 3.6 * k * sq * e * -1, cy - 4.4 * k + (P && P.mouth === 'pain' ? -1 * k : 0)); g.lineTo(cx + 3.4 * k * sq * e, cy - 3.0 * k - (e > 0 ? 0.6 : 0) * k); g.lineWidth = 2.2 * k; g.strokeStyle = COL.brow; g.stroke();
        g.beginPath(); g.ellipse(cx, cy, 2.8 * k * sq, (P && P.mouth === 'pain' ? 0.9 : 1.8) * k, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.arc(cx + sx * 0.9 * k, cy + 0.2 * k, 1.4 * k, 0, 7); g.fillStyle = '#2a1a10'; g.fill();
        g.beginPath(); g.moveTo(cx - 2.8 * k * sq, cy - 1.6 * k); g.lineTo(cx + 2.8 * k * sq, cy - 1.9 * k); g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); });
      if (V.shades === 'round') [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return; var cx = fx + e * ex;
        g.beginPath(); g.ellipse(cx, -0.6 * k, 4.3 * k * sq, 3.7 * k, 0, 0, 7); g.fillStyle = 'rgba(70,20,40,.9)'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = '#d8c070'; g.stroke();
        g.beginPath(); g.moveTo(cx - 2.2 * k * sq, -2.2 * k); g.lineTo(cx - 0.6 * k * sq, -2.6 * k); g.lineWidth = 1; g.strokeStyle = 'rgba(255,220,220,.8)'; g.stroke(); });
      if (V.shades === 'bar' && fz > -0.2) { g.beginPath(); g.moveTo(fx - ex - 4.5 * k * sq, -3.4 * k); g.lineTo(fx + ex + 4.5 * k * sq, -3.4 * k); g.lineTo(fx + ex + 3.8 * k * sq, 1.6 * k); g.lineTo(fx - ex - 3.8 * k * sq, 1.6 * k); g.closePath(); g.fillStyle = '#121016'; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(fx - ex - 2 * k * sq, -2.2 * k); g.lineTo(fx - ex + 1 * k * sq, -2.6 * k); g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke(); }
      else       if (V.shades && fz > 0.35) { g.beginPath(); g.moveTo(fx - ex + 3.9 * k * sq, -1.4 * k); g.lineTo(fx + ex - 3.9 * k * sq, -1.4 * k); g.lineWidth = 1.2; g.strokeStyle = '#d8c070'; g.stroke(); }
      g.beginPath(); g.moveTo(fx + sx * 2 * k, 1 * k); g.lineTo(fx + sx * 3.4 * k + 0.6 * k, 4.6 * k); g.lineTo(fx + sx * 1 * k, 5 * k); g.lineWidth = 1.2; g.strokeStyle = 'rgba(90,40,30,.8)'; g.stroke();
      var mo = P && P.mouth || 'sneer';
      g.beginPath(); if (mo === 'pain') { g.ellipse(fx, 8.6 * k, 2.6 * k * sq, 1.8 * k, 0, 0, 7); g.fillStyle = COL.mouth; g.fill(); }
      else if (mo === 'shout') { g.ellipse(fx, 8.6 * k, 3 * k * sq, 2.4 * k, 0, 0, 7); g.fillStyle = COL.mouth; g.fill(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); }
      else { g.moveTo(fx - 3.2 * k * sq, 7.6 * k); g.quadraticCurveTo(fx - 0.5 * k, 9 * k, fx + 3 * k * sq, 8.6 * k); g.lineWidth = 1.5; g.strokeStyle = COL.mouth; g.stroke(); g.beginPath(); g.moveTo(fx + 3 * k * sq, 8.6 * k); g.lineTo(fx + 3.8 * k * sq, 7.4 * k); g.stroke(); }
      if (P && P.cig) { /* a cigarette at the lips */ g.beginPath(); g.moveTo(fx + 1.5 * k * sq, 8.4 * k); g.lineTo(fx + 1.5 * k * sq + 7 * k * (sx >= 0 ? 1 : -1) * Math.max(0.5, Math.abs(sx)), 9.6 * k); g.lineWidth = 1.8 * k; g.strokeStyle = '#f4f2ea'; g.stroke(); }
      if (V.stubble) { g.save(); g.beginPath(); g.ellipse(fx, 9 * k, 9 * k * sq, 6.5 * k, 0, 0, 7); g.clip(); for (var si = 0; si < 26; si++) { var a1 = si * 2.39, rr = 6 * k * Math.sqrt((si + 0.5) / 26); g.fillStyle = 'rgba(60,40,40,.45)'; g.fillRect(fx + Math.cos(a1) * rr * 1.3 * sq, 9 * k + Math.sin(a1) * rr * 0.9, 1.1, 1.1); } g.restore(); }
      if (V.glasses) [-1, 1].forEach(function (e) { var vis = fz > 0.35 || (e === Math.sign(sx)); if (!vis) return; var cx = fx + e * ex; g.beginPath(); g.ellipse(cx, -0.8 * k, 3.9 * k * sq, 3.4 * k, 0, 0, 7); g.fillStyle = 'rgba(220,235,245,.25)'; g.fill(); g.lineWidth = 1.3; g.strokeStyle = '#2a2430'; g.stroke(); });
      if (V.beard) { g.beginPath(); g.moveTo(fx - 8.5 * k * sq - (sx < -0.3 ? 4 * k : 0), 0); g.quadraticCurveTo(fx - 8 * k * sq, 14 * k, fx, 15.5 * k); g.quadraticCurveTo(fx + 8 * k * sq, 14 * k, fx + 8.5 * k * sq + (sx > 0.3 ? 4 * k : 0), 0); g.lineTo(fx + 6 * k * sq, 6 * k); g.quadraticCurveTo(fx, 4.5 * k, fx - 6 * k * sq, 6 * k); g.closePath(); fillInk(g, H.b, 1.2);
        g.beginPath(); g.ellipse(fx, 8.8 * k, 2.6 * k * sq, 1.2 * k, 0, 0, 7); g.fillStyle = COL.mouth; g.fill(); }
      if (V.mask) { var mw = 8.2 * k * sq; g.beginPath(); g.moveTo(fx - mw, 3 * k); g.quadraticCurveTo(fx, 1 * k, fx + mw, 3 * k); g.lineTo(fx + mw * 0.85, 11 * k); g.quadraticCurveTo(fx, 14.5 * k, fx - mw * 0.85, 11 * k); g.closePath(); fillInk(g, '#f4f4f0', 1.5);
        g.beginPath(); g.moveTo(fx - mw * 0.7, 6.5 * k); g.lineTo(fx + mw * 0.7, 6.5 * k); g.moveTo(fx - mw * 0.7, 9.5 * k); g.lineTo(fx + mw * 0.7, 9.5 * k); g.lineWidth = 0.8; g.strokeStyle = 'rgba(120,120,130,.8)'; g.stroke();
        [-1, 1].forEach(function (e) { if (fz < 0.35 && e !== -Math.sign(sx) * -1 && e !== Math.sign(sx)) return; g.beginPath(); g.moveTo(fx + e * mw, 4 * k); g.lineTo(fx + e * mw + e * 4 * k * sq + (-sx) * 6 * k, 1 * k); g.lineWidth = 1; g.strokeStyle = '#d8d8d4'; g.stroke(); }); }
      if (Math.abs(sx) > 0.3) { g.beginPath(); g.ellipse(-sx * R * 0.55, 1 * k, 2.3 * k, 3.4 * k, 0, 0, 7); fillInk(g, T.b, 1.3); }
    } else if (V.hair === 'pomp') { g.beginPath(); g.ellipse(0, -1 * k, R * 0.9, R * 0.95, 0, 0, 7); fillInk(g, H.b, 1.8); }
    var fwd = sx, back = -fwd;
    if (V.hair === 'bald') { /* bald crown, a grey horseshoe fringe round the back and over the ears */
      g.beginPath(); g.ellipse(-fwd * R * 0.25, -R * 0.45, HW * 0.55, R * 0.3, 0, 0, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
      [-1, 1].forEach(function (e) { if (fz > -0.25 && Math.abs(sx) > 0.3 && e === Math.sign(sx)) return; g.beginPath(); g.ellipse(e * HW * 0.86, R * 0.0, HW * 0.2, R * 0.38, 0, 0, 7); fillInk(g, H.b, 1.2); });
      if (fz <= -0.25) { g.beginPath(); g.ellipse(0, R * 0.15, HW * 0.85, R * 0.32, 0, 0, 7); fillInk(g, H.b, 1.2); } }
    else if (V.hair === 'perm') { /* punch perm: a tight cap of curls over the skull, cut square at the brow and above the ears */
      var cs = [], n = 15, lo = fz > -0.25 ? -0.08 : 0.55;
      for (var ci = 0; ci <= n; ci++) { var an = PI + lo - (PI + 2 * lo) * ci / n; cs.push([Math.cos(an) * HW * 0.98 - fwd * R * 0.06, -Math.sin(an) * R * 0.98 - R * 0.12]); }
      if (fz <= -0.25) for (var cj = 0; cj < 8; cj++) cs.push([(cj % 4 - 1.5) * R * 0.42, (cj < 4 ? -R * 0.45 : R * 0.15)]);
      else for (var ck = 0; ck < 4; ck++) cs.push([(ck - 1.5) * R * 0.4 - fwd * R * 0.15, -R * 0.62]);
      var cr = R * 0.27;
      g.beginPath(); cs.forEach(function (c) { g.moveTo(c[0] + cr, c[1]); g.arc(c[0], c[1], cr, 0, 7); }); g.lineWidth = 3.4; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.ellipse(-fwd * R * 0.06, -R * 0.35, HW * 0.98, R * 0.75, 0, PI, 0); g.fillStyle = H.b; g.fill();
      if (fz <= -0.25) { g.beginPath(); g.ellipse(0, 0, HW * 0.97, R * 1.0, 0, 0, 7); g.fill(); }
      cs.forEach(function (c) { g.beginPath(); g.arc(c[0], c[1], cr, 0, 7); g.fillStyle = H.b; g.fill(); });
      cs.forEach(function (c, i2) { g.beginPath(); g.arc(c[0] + cr * 0.25, c[1] + cr * 0.2, cr * 0.55, -0.5, 2.2); g.lineWidth = 1; g.strokeStyle = H.s; g.stroke(); if (i2 % 2) { g.beginPath(); g.arc(c[0] - cr * 0.3, c[1] - cr * 0.3, cr * 0.25, 0, 7); g.fillStyle = H.h; g.fill(); } });
      if (fz > -0.25) { var by = -R * 0.36; g.beginPath(); g.moveTo(-HW * 0.9 + (fwd > 0.3 ? HW * 0.6 : 0), by); g.lineTo(HW * 0.9 - (fwd < -0.3 ? HW * 0.6 : 0), by); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke(); }
    } else {
      g.save(); g.beginPath(); g.ellipse(0, 0, HW, R * 1.04, 0, 0, 7); g.clip();
      g.beginPath();
      if (fz > -0.25) { g.moveTo(-R * 1.2, R * 0.05 + (fwd > 0.3 ? -R * 0.5 : 0)); g.lineTo(-R * 1.2, -R * 1.3); g.lineTo(R * 1.2, -R * 1.3); g.lineTo(R * 1.2, R * 0.05 + (fwd < -0.3 ? -R * 0.5 : 0));
        g.quadraticCurveTo(fwd * R * 0.4, -R * 0.62, -R * 1.2, R * 0.05 + (fwd > 0.3 ? -R * 0.5 : 0)); }
      else { g.rect(-R * 1.2, -R * 1.3, R * 2.4, R * 1.9); }
      g.fillStyle = H.b; g.fill();
      if (Math.abs(sx) > 0.3 && fz > -0.25) { g.beginPath(); g.moveTo(back * R * 0.05, -R * 1.2); g.quadraticCurveTo(back * R * 0.2, R * 0.1, back * R * 0.35, R * 0.55); g.lineTo(back * R * 1.3, R * 0.55); g.lineTo(back * R * 1.3, -R * 1.2); g.closePath(); g.fill(); }
      g.lineWidth = 1; g.strokeStyle = COL.hairD;
      for (var hl = -2; hl <= 2; hl++) { g.beginPath(); g.moveTo(hl * R * 0.3 + fwd * R * 0.3, -R * 0.7); g.quadraticCurveTo(hl * R * 0.32 + back * R * 0.4, -R * 0.35, hl * R * 0.36 + back * R * 0.7, R * 0.1); g.stroke(); }
      g.restore();
      g.beginPath(); g.ellipse(0, 0, HW, R * 1.04, 0, 0, 7); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      /* the regent roll: long and forward-thrust (Y1), short and bleached (Y3) */
      var RG = V.regent, pk = V.pk, rx = R * (0.92 + 0.22 * Math.abs(fwd)) * (0.75 + 0.25 * pk) * (RG ? 1.0 + 0.12 * Math.abs(sx) : 1), ry = R * 0.62 * pk * (RG ? 0.62 + 0.18 * Math.abs(fz) : 1), pcx = fwd * R * (0.3 + 0.35 * pk) * (RG ? 1.25 : 1), pcy = -R * (0.95 + 0.25 * pk) * (RG ? 0.9 : 1);
      g.beginPath(); g.moveTo(-R * 0.62, -R * 0.62); g.quadraticCurveTo(pcx - rx * 0.9, pcy + ry * 0.2, pcx - rx * 0.5, pcy + ry * 0.75); g.lineTo(pcx + rx * 0.5, pcy + ry * 0.75); g.quadraticCurveTo(pcx + rx * 0.9, pcy + ry * 0.2, R * 0.62, -R * 0.62); g.closePath(); g.fillStyle = H.b; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.ellipse(pcx, pcy, rx, ry, fwd * 0.22 + (RG ? fwd * 0.2 : 0), 0, 7); g.fillStyle = H.b; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      g.save(); g.beginPath(); g.ellipse(pcx, pcy, rx, ry, fwd * 0.22 + (RG ? fwd * 0.2 : 0), 0, 7); g.clip();
      g.beginPath(); g.ellipse(pcx + R * 0.25, pcy + ry * 0.55, rx * 0.95, ry * 0.5, 0, 0, 7); g.fillStyle = H.s; g.fill();
      if (RG) { /* regent: swept comb strands + one thin sheen, not a glossy dome */
        g.lineCap = 'round'; for (var cl = -3; cl <= 3; cl++) { g.beginPath(); g.moveTo(pcx + cl * rx * 0.27 - fwd * rx * 0.35, pcy + ry * 0.75); g.quadraticCurveTo(pcx + cl * rx * 0.3 + fwd * rx * 0.2, pcy - ry * 0.2, pcx + cl * rx * 0.2 + fwd * rx * 0.75, pcy - ry * 0.55); g.lineWidth = 1.5; g.strokeStyle = COL.hairD; g.stroke(); }
        g.beginPath(); g.moveTo(pcx - rx * 0.6, pcy - ry * 0.25); g.quadraticCurveTo(pcx - rx * 0.1, pcy - ry * 0.7, pcx + rx * 0.35, pcy - ry * 0.55); g.lineWidth = 1.6; g.strokeStyle = 'rgba(190,180,230,.55)'; g.stroke(); }
      else { g.beginPath(); g.ellipse(pcx - rx * 0.3, pcy - ry * 0.45, rx * 0.45, ry * 0.25, -0.2, 0, 7); g.fillStyle = H.h; g.fill(); } g.restore();
      g.beginPath(); g.moveTo(-R * 0.55, -R * 0.66); g.quadraticCurveTo(pcx - rx * 0.6, pcy + ry * 0.5, pcx - rx * 0.3, pcy + ry * 0.85); g.lineTo(pcx + rx * 0.3, pcy + ry * 0.85); g.quadraticCurveTo(pcx + rx * 0.6, pcy + ry * 0.5, R * 0.55, -R * 0.66); g.closePath(); g.fillStyle = H.b; g.fill();
      if (RG && fz > 0.3) { /* the swept quiff: a pointed lock rising off the roll and falling to one side, so it reads as hair, not a hat */
        var qd = (fwd >= 0 ? 1 : -1) * 0.5 || 0.5; g.beginPath(); g.moveTo(pcx - rx * 0.62, pcy - ry * 0.2); g.quadraticCurveTo(pcx - rx * 0.3, pcy - ry * 1.9, pcx + qd * rx * 0.9, pcy - ry * 1.55); g.quadraticCurveTo(pcx + rx * 0.55, pcy - ry * 0.9, pcx + rx * 0.62, pcy - ry * 0.1); g.closePath(); g.fillStyle = H.b; g.fill(); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
        g.beginPath(); g.moveTo(pcx - rx * 0.2, pcy - ry * 0.3); g.quadraticCurveTo(pcx, pcy - ry * 1.2, pcx + qd * rx * 0.7, pcy - ry * 1.4); g.lineWidth = 1.3; g.strokeStyle = 'rgba(190,180,230,.55)'; g.stroke(); }
      if (fz > -0.25) { g.beginPath(); g.moveTo(pcx - rx * 0.6, pcy + ry * 0.1); g.quadraticCurveTo(pcx + fwd * R * 0.2, pcy - ry * 0.7, pcx + rx * 0.6, pcy + ry * 0.05); g.lineWidth = 1.1; g.strokeStyle = COL.hairD; g.stroke(); }
      if (pk > 0.9) { var cfx = pcx + fwd * rx * 0.85 + (Math.abs(fwd) < 0.3 ? rx * 0.2 : 0); g.beginPath(); g.moveTo(cfx - 3 * k, pcy + ry * 0.4); g.quadraticCurveTo(cfx + 6 * k * (fwd >= 0 ? 1 : -1), pcy + ry * 0.7, cfx + 2 * k * (fwd >= 0 ? 1 : -1), pcy + ry * 1.2); g.lineWidth = 2.4 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.4 * k; g.strokeStyle = H.b; g.stroke(); }
    }
    if (V.band) { /* hachimaki: white band round the brow, the red sun at the front, knot tails at the back */
      var bw = HW * 1.04, b0 = -R * 0.66, b1 = -R * 0.36;
      g.beginPath(); g.moveTo(-bw, b0 + 2 * k); g.quadraticCurveTo(0, b0 - (fz > 0 ? -2 : 2) * k, bw, b0 + 2 * k); g.lineTo(bw, b1 + 2 * k); g.quadraticCurveTo(0, b1 - (fz > 0 ? -2 : 2) * k, -bw, b1 + 2 * k); g.closePath(); fillInk(g, '#f4f2ec', 1.6);
      if (fz > 0.1 && !V.bandPlain) { g.beginPath(); g.ellipse(fx, (b0 + b1) / 2 + 2 * k, 2.8 * k * sq, 2.8 * k, 0, 0, 7); g.fillStyle = '#d0242c'; g.fill(); }
      if (fz < 0.6) { var kx = fz < -0.25 ? 0 : back * HW * 0.95, ky = (b0 + b1) / 2 + 2 * k, dir = fz < -0.25 ? 1 : back || 1;
        [[0.5, 1], [-0.3, 1.25]].forEach(function (t) { g.beginPath(); g.moveTo(kx, ky - 2 * k); g.quadraticCurveTo(kx + dir * 7 * k, ky + 3 * k + t[0] * 4 * k, kx + dir * (5 + t[0] * 6) * k, ky + 13 * k * t[1]); g.lineTo(kx + dir * (1 + t[0] * 6) * k, ky + 12 * k * t[1]); g.quadraticCurveTo(kx + dir * 2 * k, ky + 4 * k, kx - dir * 1 * k, ky + 1 * k); g.closePath(); fillInk(g, '#ecebe4', 1.3); });
        g.beginPath(); g.arc(kx, ky, 2.6 * k, 0, 7); fillInk(g, '#f4f2ec', 1.3); }
    }
    if (V.topknot) { /* chonmage-style knot: a tied bun on the crown with a white cord */ var tx = -fwd * R * 0.15, ty = -R * 1.12; capsule(g, [tx, ty + 4 * k], [tx, ty - 3 * k], 4.2 * k, 3.6 * k); fillInk(g, H.b, 1.6);
      g.beginPath(); g.ellipse(tx, ty - 6 * k, 5.4 * k, 4.6 * k, 0, 0, 7); fillInk(g, H.b, 1.6); g.beginPath(); g.ellipse(tx - 1.5 * k, ty - 7.5 * k, 2 * k, 1.3 * k, -0.3, 0, 7); g.fillStyle = H.h; g.fill();
      g.beginPath(); g.moveTo(tx - 4 * k, ty + 1 * k); g.lineTo(tx + 4 * k, ty + 1 * k); g.lineWidth = 2 * k; g.strokeStyle = V.knotCord || '#f2f0ea'; g.stroke(); }
    if (V.hair === 'bob') { /* bob: side curtains to the jaw, straight fringe, gold pin */ g.beginPath(); g.moveTo(-HW * 1.08, -R * 0.2); g.quadraticCurveTo(-HW * 1.2, R * 0.75, -HW * 0.75, R * 0.85); g.lineTo(-HW * 0.6, -R * 0.1); g.closePath(); g.moveTo(HW * 1.08, -R * 0.2); g.quadraticCurveTo(HW * 1.2, R * 0.75, HW * 0.75, R * 0.85); g.lineTo(HW * 0.6, -R * 0.1); g.closePath(); fillInk(g, H.b, 1.6);
      if (fz > -0.25) { g.beginPath(); g.moveTo(-HW * 0.95, -R * 0.25); g.lineTo(HW * 0.95, -R * 0.25); g.lineTo(HW * 0.9, -R * 0.75); g.lineTo(-HW * 0.9, -R * 0.75); g.closePath(); g.fillStyle = H.b; g.fill(); g.beginPath(); g.moveTo(-HW * 0.95, -R * 0.25); g.lineTo(HW * 0.95, -R * 0.25); g.lineWidth = 1.3; g.strokeStyle = INK; g.stroke(); }
      else { g.beginPath(); g.ellipse(0, 0, HW * 1.06, R * 0.95, 0, 0, 7); fillInk(g, H.b, 1.6); }
      g.beginPath(); g.moveTo(HW * 0.35, -R * 0.62); g.lineTo(HW * 0.8, -R * 0.5); g.lineWidth = 2 * k; g.strokeStyle = '#e2b53e'; g.stroke(); }
    if (V.hat) { var HC = tri(COL.hat), hw2 = HW * 1.1, hy = -R * 0.38;
      if (V.hat === 'hard' || V.hat === 'fedora' || V.hat === 'bucket') { g.beginPath(); g.ellipse(fwd * R * 0.12, hy + 1 * k, HW * (V.hat === 'fedora' ? 1.45 : 1.34), R * 0.2, 0, 0, 7); fillInk(g, HC.s, 1.6); }
      g.beginPath(); g.ellipse(0, hy, hw2, R * (V.hat === 'hard' ? 0.88 : 0.8), 0, PI, 0); g.closePath(); fillInk(g, HC.b, 2);
      g.save(); g.beginPath(); g.ellipse(0, hy, hw2, R * 0.88, 0, PI, 0); g.clip(); g.beginPath(); g.ellipse(hw2 * 0.55, hy, hw2 * 0.55, R, 0, 0, 7); g.fillStyle = HC.s; g.fill(); g.beginPath(); g.ellipse(-hw2 * 0.35, hy - R * 0.55, hw2 * 0.28, R * 0.14, -0.3, 0, 7); g.fillStyle = HC.h; g.fill(); g.restore();
      if (V.hat === 'bucket') { g.beginPath(); g.moveTo(-hw2, hy - 1 * k); g.quadraticCurveTo(0, hy + 2 * k, hw2, hy - 1 * k); g.lineWidth = 1.2; g.strokeStyle = HC.s; g.stroke(); }
      else if (V.hat === 'fedora') { g.beginPath(); g.moveTo(-hw2 * 0.98, hy - 3 * k); g.quadraticCurveTo(0, hy - 1 * k, hw2 * 0.98, hy - 3 * k); g.lineWidth = 3.4 * k; g.strokeStyle = '#1c1a20'; g.stroke(); g.beginPath(); g.moveTo(-hw2 * 0.3, hy - R * 0.8); g.quadraticCurveTo(0, hy - R * 0.55, hw2 * 0.3, hy - R * 0.8); g.lineWidth = 1.2; g.strokeStyle = HC.s; g.stroke(); }
      else       if (V.hat === 'hard') { g.beginPath(); g.moveTo(0, hy - R * 0.86); g.lineTo(0, hy); g.lineWidth = 3 * k; g.strokeStyle = HC.h; g.stroke(); g.lineWidth = 1; g.strokeStyle = INK; g.stroke(); }
      else { g.beginPath(); g.moveTo(-hw2, hy - 1 * k); g.quadraticCurveTo(0, hy + (fz > 0 ? 3 : -3) * k, hw2, hy - 1 * k); g.lineWidth = 3.2 * k; g.strokeStyle = HC.s; g.stroke(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); } }
    g.restore();
  }
  /* ---------- poses ---------- */
  function base() { return { leg: { L: { t: 0, k: 0.08 }, R: { t: 0, k: 0.08 } }, arm: { L: { a: 0.05, b: 0.25 }, R: { a: 0.05, b: 0.25 } }, lean: 0.02, coat: { dz: 0, dx: 0, fl: 0, ph: 0 } }; }
  function walkPose(i, n, run) {
    var p = i / n * PI * 2, P = base(), A = run ? 0.72 : 0.44, K = run ? 1.25 : 0.78;
    function lg(ph) { var t = A * Math.sin(ph), kk = 0.12 + K * Math.pow(Math.max(0, Math.cos(ph)), 1.5) + (run ? 0.25 : 0); return { t: t + (run ? 0.1 : 0), k: kk, f: Math.max(0, -Math.sin(ph)) * 0.0 }; }
    P.leg.L = lg(p); P.leg.R = lg(p + PI);
    var sw = run ? 0.95 : 0.5;
    P.arm.L = { a: -sw * Math.sin(p) * 0.9 + (run ? 0.2 : 0), b: (run ? 1.35 : 0.32) + 0.2 * Math.max(0, -Math.sin(p)), s: 0.14 };
    P.arm.R = { a: sw * Math.sin(p) * 0.9 + (run ? 0.2 : 0), b: (run ? 1.35 : 0.32) + 0.2 * Math.max(0, Math.sin(p)), s: 0.14 };
    P.lean = run ? 0.16 : 0.04; P.turn = 0;
    P.coat = { dz: run ? -18 : -7, dx: (run ? 8 : 6) * Math.sin(p), fl: (run ? 9 : 4) + (run ? 4 : 3) * Math.cos(2 * p), ph: p, hy: run ? 6 : 0 };
    P.px = (run ? 1.6 : 1) * Math.sin(p) * 0.8; /* weight shift over the planted foot */
    return P;
  }
  function pocket(P, sd) { P.arm[sd] = { a: -0.08, b: 0.42, s: 0.42, s2: -0.55 }; P.pocket = P.pocket || {}; P.pocket[sd] = 1; }
  function idlePose(i) { var P = base(), b = [0, 1, 2, 1][i];
    /* the street-corner stand: hands in his pockets, weight on one hip, chin up (Y2 squares up, Y3 shifts foot to foot) */
    P.leg.L = { t: -0.05, k: 0.1, s: 0.14 }; P.leg.R = { t: 0.1, k: 0.16, s: 0.16 };
    pocket(P, 'L'); pocket(P, 'R'); P.breath = b * 0.7; P.tilt = V === VARS.Y2 ? 0.02 : -0.07; P.nod = -0.05; P.px = V === VARS.Y3 ? -2 + b : -1.5; P.lean = -0.02;
    P.coat = { dz: 0, dx: 0, fl: 1 + b * 0.3, ph: b * 0.4 }; return P; }
  function hurtPose(i) { var P = base(), u = [0.6, 1, 0.75, 0.35][i];
    P.lean = -0.3 * u; P.nod = -0.25 * u; P.tilt = 0.2 * u; P.mouth = 'pain';
    P.leg.L = { t: -0.35 * u, k: 0.3 * u + 0.1, s: 0.08 }; P.leg.R = { t: 0.25 * u, k: 0.2, s: 0.06 };
    P.arm.L = { a: -0.6 * u, b: 0.9 * u, s: 0.5 * u + 0.1 }; P.arm.R = { a: 0.8 * u, b: 1.2 * u, s: 0.3 }; P.pz = -6 * u;
    P.coat = { dz: 9 * u, dx: 0, fl: 5 * u, ph: i }; return P; }
  function kneelPose(i) { var P = base(), b = [0, 1, 2, 1][i];
    P.leg.R = { t: 1.25, k: 1.55, s: 0.12 }; P.leg.L = { t: -0.25, k: 1.75, s: 0.1, f: -1.2 };
    P.lean = 0.42 + b * 0.02; P.nod = 0.3; P.mouth = 'pain'; P.breath = b * 0.5;
    P.arm.R = { a: 0.65, b: 0.55, s: 0.15 }; P.arm.L = { a: 0.15, b: 0.25, s: 0.25 };
    P.coat = { dz: 4, dx: 0, fl: 6, ph: 1, hy: 0 }; P.pz = -4; return P; }
  function readyPose(i) { var P = base(), b = [0, 1, 2, 1][i || 0]; /* street stance: fists up, lead hand low and loose, chin tucked */
    P.leg.L = { t: 0.38, k: 0.3, s: 0.3 }; P.leg.R = { t: -0.32, k: 0.2, s: 0.28 };
    P.arm.L = { a: 0.95, b: 1.5, s: 0.2, s2: -0.25 }; P.arm.R = { a: 0.5, b: 1.95, s: 0.22, s2: -0.35 };
    P.lean = 0.1; P.nod = 0.06; P.breath = b * 0.6; P.coat = { dz: -2, dx: 0, fl: 3, ph: 0.5 }; return P; }
  function bladePose(f) { /* Switchblade Rush: 0 chamber at the hip, 1 thrust, 2 recoil, 3 low second thrust */ var P = readyPose(0); P.prop = 'knife';
    if (f === 0) { P.arm.R = { a: 0.15, b: 1.6, s: 0.3, s2: -0.2 }; P.lean = 0.0; P.turn = -0.25; }
    if (f === 1) { P.arm.R = { a: 1.5, b: 0.06, s: -0.06, s2: -0.1 }; P.lean = 0.24; P.leg.L = { t: 0.6, k: 0.45, s: 0.16 }; P.turn = 0.25; P.mouth = 'shout'; P.coat = { dz: -10, dx: 0, fl: 6, ph: 1.2 }; }
    if (f === 2) { P.arm.R = { a: 0.9, b: 0.9, s: 0.1, s2: -0.2 }; P.lean = 0.12; }
    if (f === 3) { P.arm.R = { a: 1.15, b: 0.1, s: -0.04, s2: -0.1 }; P.lean = 0.3; P.leg.L = { t: 0.7, k: 0.6, s: 0.16 }; P.leg.R = { t: -0.5, k: 0.15, s: 0.16 }; P.mouth = 'shout'; P.coat = { dz: -12, dx: 0, fl: 7, ph: 2 }; }
    return P; }
  function snapPose(f) { /* Chain Snap: 0 wind-up behind, 1 over the head, 2 the lash, 3 follow-through */ var P = readyPose(0); P.prop = 'chain'; P.chainF = f;
    if (f === 0) { P.arm.R = { a: -0.7, b: 1.2, s: 0.3, s2: 0 }; P.lean = -0.06; P.turn = -0.3; }
    if (f === 1) { P.arm.R = { a: 2.7, b: 0.3, s: 0.15, s2: 0 }; P.lean = -0.04; P.turn = -0.1; P.mouth = 'shout'; }
    if (f === 2) { P.arm.R = { a: 1.45, b: 0.05, s: -0.05, s2: -0.05 }; P.lean = 0.26; P.leg.L = { t: 0.6, k: 0.45, s: 0.16 }; P.turn = 0.3; P.mouth = 'shout'; P.coat = { dz: -12, dx: 0, fl: 8, ph: 1.6 }; }
    if (f === 3) { P.arm.R = { a: 0.55, b: 0.15, s: -0.1, s2: -0.1 }; P.lean = 0.18; P.leg.L = { t: 0.55, k: 0.4, s: 0.18 }; P.turn = 0.2; P.coat = { dz: -6, dx: 0, fl: 5, ph: 2.2 }; }
    return P; }
  function slouchPose(f) { /* Sukajan Slouch: shoulders up, both forearms across the face, rocking on the back foot */ var P = readyPose(0), b = [0, 1, 2, 1][f || 0];
    P.arm.L = { a: 1.05, b: 1.9, s: 0.1, s2: -0.75 }; P.arm.R = { a: 0.95, b: 2.05, s: 0.12, s2: -0.85 };
    P.lean = -0.05 + b * 0.03; P.nod = 0.18; P.leg.L = { t: 0.3, k: 0.25, s: 0.3 }; P.leg.R = { t: -0.36, k: 0.32, s: 0.28 }; P.breath = b * 0.5; P.pz = -2 * b; return P; }
  /* street acts (the c2x_act sheet: row 0 smoke, 1 shove facing left, 2 shove facing right, 3 lean, 4 spray (back view)) */
  function smokePose(f) { var P = idlePose(0); pocket(P, 'L'); P.pocket.R = 0;
    var R = [{ a: 0.15, b: 0.55, s: 0.2, s2: -0.2 }, { a: 0.7, b: 1.6, s: -0.2, s2: -0.3 }, { a: 1.0, b: 1.95, s: -0.5, s2: -0.38 }, { a: 0.85, b: 1.9, s: -0.4, s2: -0.3 }][f];
    P.arm.R = R; P.prop = 'cig'; P.cig = f === 3; P.nod = f >= 2 ? -0.12 : -0.04; P.tilt = f >= 2 ? 0.08 : -0.05; return P; }
  function shovePose(f) { var P = base(); /* side view */
    if (f === 0) { P.arm.L = { a: 0.7, b: 1.3, s: 0.2 }; P.arm.R = { a: 0.6, b: 1.4, s: 0.2 }; P.leg.L = { t: 0.25, k: 0.25 }; P.leg.R = { t: -0.2, k: 0.15 }; P.lean = 0.05; }
    if (f === 1) { P.arm.L = { a: 1.4, b: 0.15, s: 0.1 }; P.arm.R = { a: 1.35, b: 0.2, s: 0.1 }; P.leg.L = { t: 0.5, k: 0.4 }; P.leg.R = { t: -0.35, k: 0.12 }; P.lean = 0.22; P.mouth = 'shout'; P.coat = { dz: -10, dx: 0, fl: 5, ph: 1 }; }
    if (f === 2) { P.arm.L = { a: 1.55, b: 0.02, s: 0.06 }; P.arm.R = { a: 1.5, b: 0.05, s: 0.06 }; P.leg.L = { t: 0.62, k: 0.5 }; P.leg.R = { t: -0.45, k: 0.1 }; P.lean = 0.32; P.mouth = 'shout'; P.coat = { dz: -14, dx: 0, fl: 7, ph: 1.6 }; }
    return P; }
  function leanPose(f) { var P = idlePose(0), b = [0, 1, 2][f]; P.px = -3 + b * 1.6; P.tilt = -0.12 + b * 0.06; P.leg.L = { t: -0.1, k: 0.08 + b * 0.06, s: 0.16 }; P.leg.R = { t: 0.18, k: 0.3 - b * 0.06, s: 0.2 }; P.lean = -0.04; P.breath = b * 0.5; return P; }
  function sprayPose(f) { var P = idlePose(0); pocket(P, 'L'); P.pocket.R = 0; P.prop = 'can';
    P.arm.R = { a: 2.0 + [0, 0.1, 0.2, 0.1][f], b: 0.15, s: [-0.25, -0.05, 0.15, -0.05][f] + 0.12, s2: [-0.25, -0.05, 0.15, -0.05][f] }; P.nod = -0.12; P.lean = 0.05; return P; }
  /* ground the pose: put the lowest sole on the floor */
  function sitPose(i) { var P = base(), b = [0, 1, 2, 1][i || 0]; /* sat on a bench: thighs level, shins down, hands on the knees, slow breath */
    P.leg.L = { t: 1.5, k: 1.5, s: 0.14 }; P.leg.R = { t: 1.5, k: 1.5, s: 0.1 }; P.arm.L = { a: 0.75, b: 0.55, s: 0.18 }; P.arm.R = { a: 0.75, b: 0.55, s: 0.18 }; P.lean = 0.06; P.breath = b * 0.5; P.mouth = 'sneer'; return P; }
  function grounded(P) { var J = joints(P), lo = Math.min(J.ankL[1], J.ankR[1], J.toeL[1], J.toeR[1]), kn = Math.min(J.kneeL[1], J.kneeR[1]) - 3; P.py = (P.py || 0) - (Math.min(lo - 5, kn)); return P; }
  var FACE = { front: 0, right: PI / 2, back: PI, left: -PI / 2 };
  function cellCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function props(g, J, o, P) { if (!P.prop) return; var pr = function (p) { return proj({ A: o.A, cx: o.cx, gy: o.gy, k: o.k }, p); }, k = o.k, h = pr(J.handR), w = pr(J.wrR), e = pr(J.elR);
    var ux = h[0] - w[0], uy = h[1] - w[1], L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
    g.lineCap = 'round';
    if (P.prop === 'cig' && !P.cig) { g.beginPath(); g.moveTo(h[0] - 2 * k, h[1] - 3 * k); g.lineTo(h[0] + 6 * k, h[1] - 6 * k); g.lineWidth = 2 * k; g.strokeStyle = INK; g.stroke(); g.lineWidth = 1.3 * k; g.strokeStyle = '#f4f2ea'; g.stroke();
      g.beginPath(); g.arc(h[0] + 6.5 * k, h[1] - 6.2 * k, 1.3 * k, 0, 7); g.fillStyle = '#ff7a2a'; g.fill(); }
    if (P.prop === 'can') { g.save(); g.translate(h[0], h[1]); g.rotate(Math.atan2(uy, ux) - PI / 2); g.beginPath(); g.rect(-3.6 * k, -4 * k, 7.2 * k, 14 * k); fillInk(g, '#d0242c', 1.4);
      g.beginPath(); g.rect(-2 * k, 10 * k, 4 * k, 3 * k); fillInk(g, '#e8e8ec', 1.2); g.restore(); }
    if (P.prop === 'knife') { var bx = h[0] + ux * 3 * k, by = h[1] + uy * 3 * k, ex = bx + ux * 15 * k, ey = by + uy * 15 * k, nx = -uy, ny = ux;
      g.beginPath(); g.moveTo(bx + nx * 2 * k, by + ny * 2 * k); g.lineTo(ex, ey); g.lineTo(bx - nx * 1.2 * k, by - ny * 1.2 * k); g.closePath(); fillInk(g, '#e4e8f0', 1.2);
      g.beginPath(); g.moveTo(bx + ux * 4 * k, by + uy * 4 * k); g.lineTo(ex - ux * 2 * k, ey - uy * 2 * k); g.lineWidth = 0.8; g.strokeStyle = '#fff'; g.stroke(); }
    if (P.prop === 'chain') { /* a bike chain from the fist: hangs back on the wind-up, whips forward on the lash */
      var f = P.chainF || 0, dir = [[-0.9, 0.6], [-0.75, -0.45], [1, 0.1], [0.5, 0.9]][f], len = [40, 36, 58, 44][f] * k, sag = [8, -6, 4, 10][f] * k, n = 13;
      var pts = []; for (var i = 0; i <= n; i++) { var t = i / n; pts.push([h[0] + dir[0] * len * t, h[1] + dir[1] * len * t + sag * Math.sin(t * PI) + (f === 2 ? 3 * k * Math.sin(t * 9) : 0)]); }
      g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.lineWidth = 5.2 * k; g.strokeStyle = INK; g.stroke();
      pts.forEach(function (p, i) { if (!i) return; g.beginPath(); g.ellipse(p[0], p[1], 3.0 * k, 1.9 * k, Math.atan2(p[1] - pts[i - 1][1], p[0] - pts[i - 1][0]), 0, 7); g.fillStyle = i % 2 ? '#c8ccd6' : '#8a8e9a'; g.fill(); });
      if (f === 2) { g.beginPath(); for (var s2 = 0; s2 < 3; s2++) { g.moveTo(h[0] + dir[0] * len * 0.3, h[1] - (6 + s2 * 5) * k); g.lineTo(h[0] + dir[0] * len * 0.9, h[1] - (4 + s2 * 5) * k); } g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); } }
  }
  function figure(g, P, o) { grounded(P); var J = paint(g, P, o); props(g, J, o, P); return J; }
  root.PUNK = { sitPose: sitPose, use: use, VARS: VARS, paint: paint, figure: figure, joints: joints, walkPose: walkPose, idlePose: idlePose, hurtPose: hurtPose, kneelPose: kneelPose, readyPose: readyPose,
    bladePose: bladePose, snapPose: snapPose, slouchPose: slouchPose, smokePose: smokePose, shovePose: shovePose, leanPose: leanPose, sprayPose: sprayPose, FACE: FACE, cellCanvas: cellCanvas, COL: COL, S: S };
})(this);
