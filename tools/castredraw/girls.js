/* tools/castredraw/girls.js (cast pass t1746u/t1747u): ONE shared female-student base, derived from Mai (mb_art), on the shared rig (Aoi's female
 * body from tools/ryoaoi/ra.js). Every female student is this base plus overlays only: outfit colours, hair (girlBack: length / bun / braid / twin
 * tails + Aoi's cap and bangs), glasses, socks or tights, headband / clip. Nurse Shiraishi is NOT on this base (adult, own body).
 * FSTU() returns a fresh copy of the base; girl(o) = base + overlay. Re-derive by editing FBASE only. Code-painted, never generated. */
(function () {
  var F = RA, A = F.VARS.AOI;
  var FBASE = { H: 224, aura: 0, knRyo: 0,
    S: { hipY: 86, hipX: 8.0, thigh: 44, shin: 42, foot: 15.5, torso: 53, shX: 15, uarm: 25, farm: 23, neck: 6, headR: 18.5 },
    COL: { coat: '#eceae6', coatIn: '#1e2648', trim: '#e8ecf0', shirt: '#eceae6', cuff: '#eceae6', collar: '#26305a', scarf: '#c8263a', tie: '#c8263a', boot: '#f2f0ec', shoe: '#1c1a1e',
      skin: '#f2caa8', hair: '#17151f', hairD: '#38364c', brow: '#17151f', belt: '#26305a' },
    coat: { len: 54, rT: 15, rM: 14.5, rB: 30, fl: 0.15, noEdge: 1, zT: 9.5, zM: 11, zB: 26, lining: 0, kanji: 0, gap: 0.0, closed: 1, pin: 0, back: 0, lowC: '#26305a', lowY: 6 },
    hair: 'girl', gh: { len: 2.6 }, sword: 0, sock: 1, sockH: 0.5, fem: 1, bare: 1, nf: 1, knAoi: 1 };
  function deep(o) { return JSON.parse(JSON.stringify(o)); }
  function FSTU() { var G = deep(A); var B = deep(FBASE); for (var k in B) G[k] = (k === 'COL' || k === 'coat' || k === 'S') ? Object.assign({}, G[k] || {}, B[k]) : B[k]; return G; }
  function girl(o) { var G = FSTU(); o = deep(o); for (var k in o) G[k] = (k === 'COL' || k === 'coat' || k === 'gh') ? Object.assign({}, G[k] || {}, o[k]) : o[k]; return G; }
  F.FSTU = FSTU; F.girl = girl;
  /* Mai (drum-line captain): the base itself + long black hair, pink headband, aura */
  F.VARS.MAI = girl({ aura: 1, coat: { len: 72, rB: 34 }, gh: { len: 3.0 }, band: 1, bandC: '#e0508a', bandSun: 0 });
  /* Art Club Girl (paint): orange bob under a red bandana, beige smock over a yellow tee, ankle socks */
  F.VARS.PAINT = girl({ mapW: 98, aura: 1, gh: { len: 0.9 }, band: 1, bandC: '#c8302e', bandSun: 0, sockH: 0.72,
    COL: { coat: '#e2d6b8', coatIn: '#1e2648', cuff: '#e2d6b8', hair: '#c8642a', hairD: '#e08a4a', brow: '#a04a1e', collar: '#e2d6b8', scarf: '#e8c040', tie: '#e8c040' } });
  /* Hina: long straight black hair with a red clip, white sailor top, navy skirt, black tights */
  F.VARS.HINA = girl({ mapW: 72, gh: { len: 2.8, clip: '#d0242c' }, sock: 1, sockH: 0.97, legC: '#2a2834', COL: { boot: '#2a2834' } });
  /* Mio: brown side braid, glasses, beige cardigan */
  F.VARS.MIO = girl({ mapW: 73, gh: { len: 0.7, braid: 1, tie: '#4a6ab0' }, specs: 1,
    COL: { coat: '#cdb48a', coatIn: '#1e2648', cuff: '#cdb48a', hair: '#7a4a2a', hairD: '#9a6a44', brow: '#5a321a', collar: '#26305a', scarf: '#26305a' } });
  /* Kaede: auburn bun, glasses, brown work apron over the white blouse (apron = lower colour) */
  F.VARS.KAEDEF = girl({ mapW: 72, gh: { len: 0.3, bun: 1 }, specs: 1,
    COL: { hair: '#9a4a2a', hairD: '#b8683e', brow: '#6a2e18' }, coat: { lowC: '#8a5a34', lowY: 22 } });
  /* Aya: black twin tails with pink ties, lavender cardigan, dark tights */
  F.VARS.AYAF = girl({ mapW: 76, gh: { len: 0.6, twin: 2.0, tie: '#e0508a' }, sock: 1, sockH: 0.97, legC: '#2c2a36',
    COL: { boot: '#2c2a36', coat: '#c4b0dc', coatIn: '#1e2648', cuff: '#c4b0dc', collar: '#26305a' } });
  /* Gouki's crew: the sukeban (bully3), long brown hair, ankle-length skirt, aura */
  F.VARS.BULLY3 = girl({ mapW: 58, aura: 1, coat: { len: 76, rB: 34 }, gh: { len: 2.8 }, COL: { hair: '#5a3420', hairD: '#7a5034', brow: '#3a2010' } });
  /* distinct faces (t1747u: named girls get their own face, not just hair): eye shape / tilt / spacing, iris colour, face width and chin, mouth, freckles or a beauty mark */
  var FACES = {
    MAI:    { eyeH: 0.8, eyeTilt: 1.0, faceW: 0.96, chinL: 1.03, mole: -1, mouthW: 0.9, mouthC: 0.35, COL: { iris: '#3a1820', irisL: '#8a3a4a' } },
    PAINT:  { eyeH: 1.15, eyeW: 1.02, freck: 1, mouthW: 1.2, mouthC: 1.3, faceW: 1.01, COL: { iris: '#1f3a24', irisL: '#4f8a5a' } },
    HINA:   { eyeH: 1.22, eyeW: 1.06, faceW: 1.03, chinL: 0.95, mouthW: 0.95, mouthC: 0.9, COL: { iris: '#3a2416', irisL: '#8a5a32' } },
    MIO:    { eyeH: 1.0, eyeTilt: -0.8, eyeSp: 0.94, mouthW: 0.78, mouthC: 0.5, COL: { iris: '#26303e', irisL: '#5a7090' } },
    KAEDEF: { eyeH: 0.86, faceW: 0.94, chinL: 1.06, mole: 1, mouthW: 0.9, mouthC: 0.4, COL: { iris: '#3a3016', irisL: '#8a7a3a' } },
    AYAF:   { eyeH: 0.95, eyeTilt: 1.4, eyeSp: 1.04, mouthC: 1.0, COL: { iris: '#30244a', irisL: '#7a5aa8' } },
    BULLY3: { eyeH: 0.7, eyeTilt: 0.6, mouthW: 1.05, mouthC: 0.1, chinW: 0.9, COL: { iris: '#20140e', irisL: '#5a3a26' } } };
  Object.keys(FACES).forEach(function (id) { var f = FACES[id], G = F.VARS[id]; for (var k in f) { if (k === 'COL') G.COL = Object.assign({}, G.COL, f.COL); else G[k] = f[k]; } });
  /* background girls (cast tail) */
  F.VARS.HC_RIN = girl({ mapW: 72, gh: { len: 2.9 }, COL: { hair: '#8a4a2a', hairD: '#a8663e', brow: '#5a2a14', iris: '#3a2416', irisL: '#8a5a32' }, eyeH: 1.08, mouthC: 0.9 });
  F.VARS.OWV_GIRL = girl({ mapW: 72, gh: { len: 2.6 }, COL: { hair: '#2a1c18', hairD: '#4a3428', iris: '#2a2a3a', irisL: '#5a5a7a' }, eyeH: 0.92, eyeTilt: 0.5, mole: 1, sock: 1, sockH: 0.62 });
})();
