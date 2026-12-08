/* tools/ryoaoi/wardrobe.js: every Ryo / Aoi outfit as a VARS delta on the approved v7 / v4 rig (load after ra.js).
 * Colours follow the painted outfits they replace (world/of_<who>_<key>_*.webp) and their shop text; the body, face, hair, walk and run stay the rig's. */
(function (root) {
  var F = root.RA, VARS = F.VARS;
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function mk(who, key, d) { var v = clone(VARS[who]); ['COL', 'coat', 'S'].forEach(function (s) { if (d[s]) Object.assign(v[s], d[s]); });
    Object.keys(d).forEach(function (s) { if (s !== 'COL' && s !== 'coat' && s !== 'S') v[s] = d[s]; }); VARS[who + '_' + key] = v; return v; }
  var BLK = '#1c1b22', CHAR = '#3a3a42', ORA = '#e07a26', GOLD = '#e8b440', WHT = '#ecebe6';
  var RYO = {
    hoodie: { COL: { coat: '#9a9ca6', coatIn: '#6e7078', trim: '#868892', cuff: '#868892' }, coat: { closed: 1, len: 6, rib: 1, buttons: 0, gap: 0, zip: 0, rB: 19.5, strings: 1, back: 'hood' }, chest: 'none' },
    rider: { COL: { coat: BLK, coatIn: '#2a1416', trim: '#c4262e', shirt: '#2a2830' }, coat: { len: 5, zip: 1, buttons: 0, gap: 0.08, emb: { t: 'FOX RUN', lat: 1, c: '#ece6d4', sz: 5.6 } } },
    suit: { COL: { coat: '#3d3c46', coatIn: '#24232b', trim: '#3d3c46', shirt: '#24232c', pants: '#36353e' }, coat: { len: 12, buttons: 0, gap: 0.1, back: 'vent' }, lapel: 1, chest: 'plain' },
    sukajan: { COL: { coat: '#cc2f96', coatIn: '#4a1030', trim: BLK, cuff: BLK, shirt: '#2a2830' }, coat: { len: 5, rib: 1, zip: 1, buttons: 0, gap: 0.08, emb: { fox: GOLD, fs: 1.1 } } },
    peacoat: { COL: { coat: '#23263c', coatIn: '#14162a', trim: '#23263c', shirt: '#1a1c2a' }, coat: { len: 18, buttons: 0, gap: 0.1, back: 'vent' }, lapel: 1, chest: 'plain' },
    oilskin: { COL: { coat: '#e0a82a', coatIn: '#8a5a12', trim: '#c8901a', cuff: '#c8901a' }, coat: { closed: 1, len: 16, buttons: 0, gap: 0, back: 'hood' }, chest: 'none' },
    mariner: { COL: { coat: '#24308a', coatIn: '#141a50', trim: '#d8dcea', shirt: '#f0eee6' }, coat: { len: 6, zip: 1, buttons: 0, gap: 0.17 }, chest: 'stripe', stripeC: '#1e2a5a' },
    yankii: { COL: { coat: '#16151c', coatIn: '#d8d4c8', trim: GOLD }, coat: { len: 68, buttons: 0, gap: 0.16, fl: 0.5, emb: { t: '\u5929\u4e0a\u5929\u4e0b', v: 1, c: GOLD, o: '#3a2a08', sz: 10.5, y: 30 } }, chest: 'sarashi', band: 1 },
    yankiil: { COL: { coat: '#121117', coatIn: ORA, trim: ORA }, coat: { len: 68, buttons: 0, gap: 0.16, fl: 0.5, emb: { t: '\u5929\u4e0a\u5929\u4e0b', v: 1, c: ORA, o: '#3a1a08', sz: 10.5, y: 30 } }, chest: 'sarashi', band: 1, bandC: ORA, bandSun: 0 },
    yankiis: { COL: { coat: '#141319', coatIn: '#ecebe6', trim: '#ecebe6' }, coat: { len: 64, buttons: 0, gap: 0.16, fl: 0.5, emb: { t: '\u5929\u4e0a\u5929\u4e0b', v: 1, c: WHT, o: '#20202a', sz: 10.5, y: 30 } }, chest: 'sarashi', shades: 1, chain: 1 },
    kitsune: { COL: { coat: '#b0222e', coatIn: '#3a0a10', trim: BLK, cuff: BLK, shirt: BLK }, coat: { len: 5, rib: 1, zip: 1, buttons: 0, gap: 0.08, emb: { fox: GOLD, fs: 1.25 } } },
    yuhappi: { COL: { coat: '#26408a', coatIn: '#18285a', trim: '#f0eee6', shirt: '#f0eee6' }, coat: { len: 10, buttons: 0, gap: 0.15, emb: { disc: '#f0eee6', t: '\u6e6f', c: '#26408a', sz: 12, r: 11 } } },
    nightrun: { COL: { coat: CHAR, coatIn: ORA, trim: ORA, shirt: '#2a2a30' }, coat: { len: 68, buttons: 0, gap: 0.16, fl: 0.5, emb: { t: '\u591c\u8d70', v: 1, c: ORA, o: '#2a1206', sz: 12, y: 30 } }, band: 1, bandC: ORA, bandSun: 0 }
  };
  function aoi(c, d) { var o = { COL: Object.assign({ coat: c, shirt: c, pants: c, cuff: d && d.cuff || c, collar: d && d.collar || c }, (d && d.COL) || {}), coat: Object.assign({}, (d && d.coat) || {}) };
    Object.keys(d || {}).forEach(function (s) { if (['COL', 'coat', 'cuff', 'collar'].indexOf(s) < 0) o[s] = d[s]; }); return o; }
  var AOI = {
    hoodie: aoi('#d88aa8', { COL: { coatIn: '#8a4a64', trim: '#f2e8ee', scarf: '#f2e8ee', tie: '#f2e8ee' }, collar: '#c27894', coat: { back: 'hood', strings: 1, pin: 0 } }),
    rider: aoi(BLK, { COL: { coatIn: '#2a1416', trim: '#c4262e', scarf: '#c4262e', tie: '#c4262e' }, collar: '#2a2830', coat: { pin: 0, emb: { t: 'FOX RUN', lat: 1, c: '#ece6d4', sz: 5 } } }),
    suit: aoi('#4a4954', { COL: { coatIn: '#2a2930', trim: '#8a8994', scarf: '#d8d8de', tie: '#24232c' }, collar: '#3a3942', coat: { pin: 1 } }),
    sukajan: aoi('#7a4ad8', { COL: { coatIn: '#3a1a6a', trim: BLK, scarf: GOLD, tie: BLK }, collar: '#5e34b0', coat: { pin: 0, emb: { fox: GOLD, fs: 1 } } }),
    peacoat: aoi('#1e2030', { COL: { coatIn: '#101220', trim: '#3a3e58', scarf: '#c8ccd8', tie: '#c8ccd8' }, collar: '#2a2e44', coat: { pin: 0 } }),
    oilskin: aoi('#e0a82a', { COL: { coatIn: '#8a5a12', trim: '#f4d27a', scarf: '#f4d27a', tie: '#8a5a12' }, collar: '#c8901a', coat: { pin: 0, back: 'hood' } }),
    mariner: aoi('#22306e', { COL: { coatIn: '#141a44', trim: '#f0eee6', scarf: '#f0eee6', tie: '#c4262e' }, collar: '#2c3c86', coat: { pin: 0 } }),
    yankii: aoi(WHT, { COL: { coatIn: '#b8b6ae', trim: '#2a8a8a', scarf: '#2a8a8a', tie: '#2a8a8a' }, collar: '#d0cec6', coat: { pin: 0, len: 58, lowC: '#24305a', lowY: -26, rB: 22, emb: { t: '\u5929\u4e0a\u5929\u4e0b', v: 1, c: '#2a8a8a', o: '#123a3a', sz: 9, y: 26 } } }),
    yankiil: aoi(WHT, { COL: { coatIn: '#b8b6ae', trim: '#2a8a8a', scarf: '#2a8a8a', tie: '#2a8a8a' }, collar: '#d0cec6', coat: { pin: 0, len: 58, lowC: '#24305a', lowY: -26, rB: 22, emb: { t: '\u5929\u4e0a\u5929\u4e0b', v: 1, c: '#2a8a8a', o: '#123a3a', sz: 9, y: 26 } }, band: 1, bandC: GOLD, bandSun: 0 }),
    yankiis: aoi(WHT, { COL: { coatIn: '#b8b6ae', trim: '#2a8a8a', scarf: '#2a8a8a', tie: '#2a8a8a' }, collar: '#d0cec6', coat: { pin: 0, len: 58, lowC: '#24305a', lowY: -26, rB: 22, emb: { t: '\u5929\u4e0a\u5929\u4e0b', v: 1, c: '#2a8a8a', o: '#123a3a', sz: 9, y: 26 } }, shades: 1 }),
    kitsune: aoi('#b0222e', { COL: { coatIn: '#3a0a10', trim: BLK, scarf: GOLD, tie: BLK }, collar: '#8a1a24', coat: { pin: 0, len: 56, lowC: BLK, lowY: 2, rB: 22, emb: { fox: GOLD, fs: 1.1 } } }),
    yuhappi: aoi('#26408a', { COL: { coatIn: '#18285a', trim: '#f0eee6', scarf: '#f0eee6', tie: '#f0eee6' }, collar: '#f0eee6', coat: { pin: 0, len: 56, lowC: '#22305e', lowY: 2, rB: 22, emb: { disc: '#f0eee6', t: '\u6e6f', c: '#26408a', sz: 10, r: 9.5 } } }),
    nightrun: aoi(CHAR, { COL: { coatIn: ORA, trim: ORA, scarf: ORA, tie: ORA }, collar: '#2c2c34', coat: { pin: 0, len: 52, lowC: '#2c2c34', lowY: 2, rB: 21, emb: { t: '\u591c\u8d70', v: 1, c: ORA, o: '#2a1206', sz: 10, y: 24 } }, band: 1, bandC: ORA, bandSun: 0 })
  };
  Object.keys(RYO).forEach(function (k) { mk('RYO', k, RYO[k]); mk('AOI', k, AOI[k]); });
  root.WARDROBE = Object.keys(RYO);
})(this);
