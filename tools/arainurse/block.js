/* @@FFF_OTAR_BEGIN (tools/arainurse: Ota, the Ch1 intro student, drawn on the new rig by ota.js and baked to world/ota_*.webp; he stays in the lower cot and is Gouki's victim in the nurse's-office raid)
 * Registers his sheets (walk/run/idle/sit/map/fig + the three sickbed overlays), points the intro's Ota sprite (OGM.ota) at them and gives him his own painted portrait
 * (portraits/ota_neutral|sad). No loops: the bed overlay is one div that lives with the room (W.ints) and is dropped when it is left. */
(function () {
  try {
    var V = 'ota1';
    ['ota_walk', 'ota_run', 'ota_idle', 'ota_sit', 'ota_map', 'ota_fig', 'ota_bed_rest', 'ota_bed_drain', 'ota_bed_dead'].forEach(function (k) { IMG[k] = 'world/' + k + '.webp?v=' + V; });
    SHC.ota_idle = 4; SHC.ota_walk = 8; SHC.ota_run = 8; SHC.ota_sit = 4; BW_IDS.ota = 1;
    OGM.ota = 'ota'; PT.ota = 'ota_fig'; PT.ota_fig = 'ota_fig'; NM.ota = 'Ota';
    if (typeof PT_PAINT === 'object') { PT_PAINT.ota = 'ota'; PT_PAINT.ota_fig = 'ota'; }
    if (typeof PT_HAS === 'object') { PT_HAS.ota_neutral = 1; PT_HAS.ota_sad = 1; }
    root.FFF_OTAR = { v: 1 };
    ev('world:otar:ready');
  } catch (eO) { try { ev('world:otar:err:' + (eO && eO.message)); } catch (e2) {} }
})();
/* the lower cot shows Ota as ONE overlay (pillow, bust, blanket) from the moment he is put to bed until the raid; no separate sprite + blanket */
function otaBedLook(o) { try { if (o && o.el) o.el.style.visibility = 'hidden'; if (W.otaB) { W.otaB.remove(); W.otaB = null; } if (!W.raidVic && raidOk()) rdPose(rdVicMake(), 'rest'); } catch (eB) {} }
/* @@FFF_OTAR_END */
