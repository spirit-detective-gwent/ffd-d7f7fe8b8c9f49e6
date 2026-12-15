/* @@FFF_RIDERS_BEGIN (GGD-388 D1, Erik Dec 14, 2026): two new Masa Rider sub-types for the depot, art from prep/ggd388_enemies (rig-baked).
 * c2_rider_loader (Crate Hauler: Crate Shove = attack 7 + Guard 1) and c2_rider_mechanic (Wrench Rider: Torque = attack 6 that breaks 1 Guard).
 * Riders faction (Masa, #20b). Registry: CARD_DATA.chars (+ the 'g' group twins) and ENGINE cards; sprites, battle figures, ZHI combo faces
 * (scared / hurt), board clips and painted portraits (neutral / angry / possessed). HP comes from FFF_HPC like every Ch2 grunt. */
(function () {
  try {
    var IDS = { c2_rider_loader: { nm: 'Rider Loader', title: 'Crate Hauler \u00b7 Freight Depot', pid: 'c2riderloader', card: 'rl_shove', clip: 'rider_shove',
        deck: { c_tokko: 3, c_revup: 1, rl_shove: 2, c_handle: 2, b_punch: 1 }, gdeck: { c_tokko: 2, c_revup: 1, rl_shove: 1, c_handle: 1, b_punch: 1 },
        tag: 'Heavy-Guard Bruiser with a crate: Crate Shove hits for 7 and leaves him Guard 1 behind the box. Pierce the guard.', quote: 'This load goes to the Tower. You\u2019re standing in the lane.' },
      c2_rider_mechanic: { nm: 'Rider Mechanic', title: 'Wrench Rider \u00b7 Freight Depot', pid: 'c2ridermechanic', card: 'rm_torque', clip: 'rider_torque',
        deck: { c_tokko: 1, c_revup: 2, rm_torque: 2, c_ram: 1, c_handle: 2, b_punch: 1 }, gdeck: { c_tokko: 1, c_revup: 1, rm_torque: 1, c_handle: 2, b_punch: 1 },
        tag: 'Pressure bruiser with a torque wrench: Torque hits for 6 and breaks 1 of your Guard. Keep your guard up.', quote: 'Engine\u2019s warm. So am I.' } };
    var CARDS_NEW = [
      { id: 'rl_shove', ch: 'c2_rider_loader', n: 'Crate Shove', mv: 'punch', fl: 'The crate goes in first. He stays behind it.', t: 'atk', v: 7, g: 1, self: 1, rarity: 'uncommon', clip: 'rider_shove', art: ['c2_rider_loader_fig', 50, 30, 1.5] },
      { id: 'rm_torque', ch: 'c2_rider_mechanic', n: 'Torque', mv: 'punch', fl: 'A long wrench, twisted in hard.', t: 'atk', v: 6, brk: 1, rarity: 'uncommon', clip: 'rider_torque', art: ['c2_rider_mechanic_fig', 50, 30, 1.5] } ];
    var KS = ['walk', 'run', 'hurt', 'kn', 'lie', 'map', 'fig', 'fig_hurt', 'fig_down', 'idle'];
    var CL = root.CLIPS || (root.CLIPS = {});
    var CD = root.CARD_DATA, CH = (root.ENGINE && root.ENGINE.chars && root.ENGINE.chars()) || (CD && CD.chars) || {}, CC = root.ENGINE && root.ENGINE.cards ? root.ENGINE.cards() : null;
    CARDS_NEW.forEach(function (c) { if (CC && !CC[c.id]) CC[c.id] = Object.assign({ v: 0, hits: 1 }, c); if (CD && CD.cards && !CD.cards.some(function (q) { return q.id === c.id; })) CD.cards.push(c); });
    var Z = root.ZHI || (root.ZHI = {});
    Object.keys(IDS).forEach(function (id) { var d = IDS[id];
      KS.forEach(function (s) { IMG[id + '_' + s] = wUrl(id + '_' + s); if (SHC['c2_boso_' + s] != null) SHC[id + '_' + s] = SHC['c2_boso_' + s]; if (typeof SHR !== 'undefined' && SHR['c2_boso_' + s] != null) SHR[id + '_' + s] = SHR['c2_boso_' + s]; });
      SHC[id + '_walk'] = SHC[id + '_run'] = 8; SHC[id + '_idle'] = SHC[id + '_hurt'] = SHC[id + '_kn'] = 4; if (typeof SHR !== 'undefined') SHR[id + '_idle'] = 4;
      BW_IDS[id] = 1; C2K[id] = C2K.c2_boso || 1.15; NM[id] = d.nm; PT[id] = id + '_fig';
      var u = function (n) { return 'world/zhi/f351_' + id + '_' + n + '.webp?v=' + BUILD; }; Z[id + '_fig'] = u('hi'); Z[id + '_fig_hurt'] = u('hurt_hi'); Z[id + '_fig_s1'] = u('s1');
      try { if (typeof PT_PAINT === 'object') PT_PAINT[id] = d.pid; if (typeof PT_HAS === 'object') { PT_HAS[d.pid + '_neutral'] = 1; PT_HAS[d.pid + '_angry'] = 1; } if (typeof PT_POSS === 'object') PT_POSS[d.pid] = 'portraits/' + d.pid + '_possessed.webp'; } catch (eP) {}
      var base = { story: 1, voice: 'm', school: 'Kitsune-Ch\u016b\u014d Streets', name: d.nm, title: d.title, color: '#1f7a72', color2: '#0a201e', tag: d.tag, quote: d.quote, hp: 38, gcap: 6, fac: 'c2_boso', deck: d.deck, fig: id + '_fig', art: id + '_fig', alt: id + '_fig' };
      if (!CH[id]) CH[id] = base; if (!CH[id + 'g']) CH[id + 'g'] = Object.assign({}, base, { hp: 27, deck: d.gdeck });
      CL[d.clip] = { w: 170, h: 192, sheet: wUrl(id + '_clip_move'), blend: 0, frames: [150, 140, 120, 160, 180].map(function (m) { return { ms: m }; }), impact: 0.34, char: id, feet: 192, cx: 62, sh: 192, cues: [{ t: 0.16, snd: 'whoosh', gain: 0.6 }, { t: 0.34, snd: 'hit' }] }; });
    root.FFF_RIDERS = { v: 1, ids: Object.keys(IDS), cards: CARDS_NEW.map(function (c) { return c.id; }), clips: ['rider_shove', 'rider_torque'] };
    ev('world:riders:ready');
  } catch (eRd) { try { ev('world:riders:err:' + (eRd && eRd.message)); } catch (e2) {} }
})();
/* @@FFF_RIDERS_END */
