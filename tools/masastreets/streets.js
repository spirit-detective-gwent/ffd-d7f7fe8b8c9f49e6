  /* ================= THE STREETS (geometry from PLAN.md; all coordinates in street px) ================= */
  function R16(id, x, y, ex) { return { id: id, at: [x, y], r: [x - 16, y - 16, x + 16, y + 16] }; }
  function ropesSweep(col) { return function (x, t) { var i; x.save(); x.globalCompositeOperation = 'lighter';
    for (i = 0; i < 12; i++) { var ph = (t * 0.6 + i * 0.37) % 1, gx = (i * 151 + Math.floor(t * 0.6 + i * 0.37) * 97) % 720, gy = 196 + (i * 37) % 66; x.globalAlpha = Math.sin(ph * Math.PI) * 0.6; x.fillStyle = 'rgba(' + col + ',1)'; x.fillRect(gx, gy, 14 + (i % 3) * 8, 2); }
    var cyc = t % 8; if (cyc < 1.6) { var u = cyc / 1.6, by = 300 + u * 1100; x.globalAlpha = Math.sin(u * Math.PI) * 0.45; var g = x.createRadialGradient(470, by, 10, 470, by, 360); g.addColorStop(0, 'rgba(255,248,215,.6)'); g.addColorStop(1, 'rgba(255,248,215,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(470, by, 240, 360, 0, 0, 6.2832); x.fill(); }
    x.restore(); }; }
  var BRIDGE = { scale: 0.7, id: 'bridge', tk: 'br', pre: 'msb_', legacy: ['tk_br_0', 'tk_br_1'],
    street: { key: 'msbridge', rid: 'c2_ms_bridge', name: 'East Canal Bridge', w: 600, h: 1500,
      gate: { r: [3570, 3490, 3670, 3590], at: [3620, 3540], out: [3620, 3580] }, townNpcAt: [3580, 3540], entry: [300, 1460], alley: [440, 1468], roofX: 116,
      lamps: [{ x: 150, y: 1356, r: 80 }, { x: 450, y: 1086, r: 80 }, { x: 150, y: 786, r: 80 }, { x: 450, y: 506, r: 80 }, { x: 150, y: 246, r: 80 }],
      stations: {
        r1: { x: 150, y: 1190, fa: -1.36, rng: 240, ang: 28, pose: 'smoke' }, r2: { x: 410, y: 920, fa: 3.32, rng: 230, ang: 30, pose: 'pace', pace: [860, 985], paceY: 1 },
        r3: { x: 262, y: 332, fa: 1.61, rng: 280, ang: 32, pose: 'look' }, r4: { x: 420, y: 300, fa: -1.57, rng: 110, ang: 26, pose: 'kneel' },
        x1: { x: 300, y: 640, fa: 1.57, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 136, y: 880, fa: 0, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x3: { x: 380, y: 1330, fa: -1.57, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('vend', 138, 1322), R16('barS', 324, 1230), R16('truck', 250, 1022), R16('railE', 484, 1002), R16('van', 340, 712), R16('railW', 116, 640), R16('barN', 324, 455), R16('pickup', 240, 380)],
      peeks: [{ id: 'npc_ramen', alt: 'npc_clerk', x: 486, y: 1420, d: -1 }],
      keeper: null, /* Erik t1449u: no vendors / talk prompts / interactables in the stealth streets: scenery only */
      block: [[0, 0, 106, 1500], [494, 0, 600, 1500], [0, 0, 600, 166], [134, 960, 236, 1082], [352, 650, 446, 772], [140, 322, 228, 424], [398, 1372, 476, 1446], [124, 1345, 152, 1397], [404, 240, 448, 284], [286, 1170, 314, 1290], [286, 740, 314, 860], [286, 410, 314, 500]],
      opaque: [[134, 960, 236, 1082], [352, 650, 446, 772], [140, 322, 228, 424], [398, 1372, 476, 1446], [124, 1345, 152, 1397], [404, 240, 448, 284], [286, 1170, 314, 1290], [286, 740, 314, 860], [286, 410, 314, 500]],
      open: [[106, 166, 494, 1500]], exit: { id: 'exit', r: [230, 1480, 370, 1500], at: [300, 1490], face: 0 } },
    groups: [
      { z: 1, name: 'the truckers', stations: ['r1', 'r2', 'x3'], n: 2, throwable: { at: [468, 1300], kind: 'bottle' } },
      { z: 2, name: 'the checkpoint', stations: ['r3', 'r4', 'x1', 'x2'], n: 2, throwable: { at: [312, 522], kind: 'can' } } ],
    twist: { type: 'sweeps', period: 8, tell: 1.6, pass: 1.4, pattern: ['W', 'E', 'W', 'W', 'E'],
      lanes: { W: { x: [130, 290], from: 150, to: 1500 }, E: { x: [310, 470], from: 1500, to: 150 } }, len: 190, tail: 90, glare: 1.2,
      lamps: [[150, 1356], [150, 786], [150, 246], [450, 1086], [450, 506]] },
    intro: function (I) { return [['n13flip', I.total + ' of Masa\u2019s on the bridge. ' + I.groups + '.'], ['n13flip', 'Scooters run the lanes. Get caught in a headlight and they all know.'], ['n13flip', 'Duck behind something or hang off the rail till it passes. I whistle once if you need it.']]; },
    fin: [['n13flip', 'That\u2019s the bridge.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'rain', rain: 60, ropes: ropesSweep('255,200,130'), lights: [[144, 92, '255,180,90', 130, 0.36, 'flick'], [576, 92, '255,180,90', 130, 0.36, 'flick'], [70, 300, '255,220,170', 80, 0.2, 'lantern']] } };
  MS.STREETS = [BRIDGE];
  var MINATO = { scale: 0.8, id: 'minato', tk: 'mi', pre: 'msm_', legacy: ['tk_mi_0', 'tk_mi_1', 'tk_mi_2'],
    street: { key: 'msminato', rid: 'c2_ms_minato', name: 'Minato-s\u014d Alley', w: 600, h: 1800,
      gate: { r: [4450, 3312, 4550, 3412], at: [4500, 3362], out: [4500, 3402] }, townNpcAt: [4460, 3362], entry: [300, 1770], alley: [214, 1700], roofX: 92,
      lamps: [{ x: 300, y: 1690, r: 90 }, { x: 300, y: 1180, r: 70 }, { x: 300, y: 890, r: 80 }, { x: 300, y: 560, r: 70 }],
      stations: {
        r1: { x: 222, y: 1590, fa: -0.26, rng: 190, ang: 28, pose: 'idle' }, r2: { x: 386, y: 1606, fa: 3.49, rng: 170, ang: 28, pose: 'idle' },
        r3: { x: 228, y: 1410, fa: -0.61, rng: 220, ang: 27, pose: 'smoke' },
        r4: { x: 315, y: 1118, fa: 1.57, rng: 230, ang: 30, pose: 'pace', pace: [250, 380] }, r5: { x: 380, y: 950, fa: 3.32, rng: 150, ang: 30, pose: 'idle' },
        r6: { x: 420, y: 288, fa: 2.27, rng: 320, ang: 24, pose: 'bike', scout: 1, bike: [442, 318] },
        x1: { x: 300, y: 1330, fa: -1.57, rng: 180, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 250, y: 620, fa: 0, rng: 200, ang: 30, pose: 'idle', extra: 1 },
        x3: { x: 428, y: 760, fa: 3.14, rng: 220, ang: 28, pose: 'idle', extra: 1, layer: 'up' } },
      hides: [R16('vend', 356, 1480), R16('door', 212, 1700), R16('bikes', 340, 1268), R16('bins', 230, 862), R16('shrine', 300, 676), R16('bikes2', 356, 562), R16('dump', 224, 422)],
      peeks: [], keeper: null, /* Erik t1449u: scenery only */
      scoutPath: [[444, 190], [444, -90]],
      block: [[0, 0, 600, 200], [0, 200, 194, 1800], [406, 360, 600, 1800], [470, 200, 600, 360], [372, 1500, 404, 1546], [352, 1208, 404, 1250], [198, 812, 262, 842], [280, 606, 320, 656], [330, 496, 386, 542], [198, 366, 250, 402], [418, 300, 466, 338]],
      opaque: [[0, 0, 150, 1800], [450, 360, 600, 1800], [470, 200, 600, 360], [372, 1500, 404, 1546], [352, 1208, 404, 1250], [198, 812, 262, 842], [280, 606, 320, 656], [330, 496, 386, 542], [198, 366, 250, 402]],
      open: [[194, 200, 470, 1800]], exit: { id: 'exit', r: [230, 1780, 370, 1800], at: [300, 1790], face: 0 } },
    groups: [
      { z: 1, name: 'the shutter crew', stations: ['r1', 'r2', 'r3', 'x1'], n: 3, throwable: { at: [372, 1712], kind: 'bottle' } },
      { z: 2, name: 'the courtyard', stations: ['r4', 'r5', 'x2', 'x3'], n: 2, throwable: { at: [226, 1004], kind: 'can' } },
      { z: 3, name: 'the bike scout', stations: ['r6'], n: 1, scout: 'r6' } ],
    twist: { type: 'levels', dropR: 92,
      stairs: [{ id: 's1', door: [150, 1446, 194, 1494], ground: [208, 1470], node: 'u1' }, { id: 's2', door: [406, 1040, 450, 1088], ground: [392, 1064], node: 'm1' }, { id: 's3', door: [450, 212, 476, 262], ground: [446, 236], node: 'm4' }],
      nodes: [{ id: 'u1', at: [172, 1470], links: ['u2'] }, { id: 'u2', at: [172, 1150], links: ['u1', 'u3'] }, { id: 'u3', at: [172, 880], links: ['u2', 'u4', 'm2'] }, { id: 'u4', at: [172, 560], links: ['u3', 'u5'] }, { id: 'u5', at: [172, 300], links: ['u4'] },
        { id: 'm1', at: [428, 1010], links: ['m2'] }, { id: 'm2', at: [428, 880], links: ['m1', 'm3', 'u3'] }, { id: 'm3', at: [428, 640], links: ['m2', 'm4'] }, { id: 'm4', at: [428, 400], links: ['m3'] }] },
    intro: function (I) { return [['n13flip', I.total + ' of Masa\u2019s in Minato-s\u014d. ' + I.groups + '.'], ['n13flip', 'The green stairwells take you up to the balconies. Nobody down there looks up.'], ['n13flip', 'Drop on one from above. The scout at the top rides for the quay if he sees a thing.']]; },
    fin: [['n13flip', 'Minato-s\u014d\u2019s red. Two of four.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 30, lights: [[110, 140, '255,200,130', 110, 0.3, 'lantern'], [610, 160, '140,255,190', 100, 0.28, 'flick'], [360, 70, '255,110,200', 120, 0.3, 'lantern']] } };
  MS.STREETS.push(MINATO);
  var QUAY = { scale: 0.7, id: 'quay', tk: 'qy', pre: 'msq_', legacy: ['tk_qy_0', 'tk_qy_1', 'tk_qy_2'],
    street: { key: 'msquay', rid: 'c2_ms_quay', name: 'South Quay', w: 600, h: 1800, dry: 1,
      gate: { r: [3900, 3655, 4000, 3755], at: [3950, 3705], out: [3950, 3745] }, townNpcAt: [3910, 3705], entry: [300, 1770], alley: [140, 1700], roofX: 150,
      lamps: [{ x: 250, y: 1760, r: 60 }, { x: 170, y: 1380, r: 60 }, { x: 360, y: 1480, r: 60 }, { x: 220, y: 1180, r: 60 }, { x: 470, y: 1250, r: 60 }, { x: 150, y: 860, r: 60 }, { x: 360, y: 760, r: 60 }, { x: 230, y: 520, r: 60 }, { x: 330, y: 260, r: 60 }],
      stations: {
        r1: { x: 262, y: 1650, fa: -2.62, rng: 210, ang: 28, pose: 'idle' }, r2: { x: 150, y: 1566, fa: -0.35, rng: 190, ang: 28, pose: 'idle' }, r3: { x: 262, y: 1500, fa: 0.52, rng: 230, ang: 28, pose: 'smoke' },
        r4: { x: 436, y: 1000, fa: 1.57, rng: 240, ang: 28, pose: 'pace', pace: [960, 1060], paceY: 1 }, r5: { x: 190, y: 1060, fa: 0, rng: 210, ang: 28, pose: 'look' },
        r6: { x: 170, y: 440, fa: 1.40, rng: 230, ang: 28, pose: 'chat' }, r7: { x: 240, y: 446, fa: 1.92, rng: 230, ang: 28, pose: 'chat2' },
        x1: { x: 330, y: 1610, fa: 3.14, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 486, y: 880, fa: 1.57, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x3: { x: 330, y: 300, fa: 1.57, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('crate', 326, 1704), R16('crates', 274, 1736), R16('ice', 296, 1572), R16('steps', 140, 1520), R16('stall', 356, 1450), R16('gap', 440, 1246), R16('cont', 300, 1196), R16('cont2', 484, 1090), R16('cont3', 238, 940), R16('leg', 162, 1040), R16('north', 440, 760), R16('booth', 192, 630), R16('garage', 234, 700), R16('garage2', 230, 560)],
      peeks: [], keeper: null, /* Erik t1449u: scenery only (the courier booth is dark and empty) */
      block: [[0, 0, 118, 1800], [0, 0, 600, 150], [590, 0, 600, 1800], [128, 1286, 248, 1476], [318, 1545, 362, 1575], [378, 1545, 422, 1575], [318, 1645, 362, 1675], [282, 1588, 312, 1612], [198, 1704, 258, 1764],
        [410, 1120, 470, 1230], [500, 1060, 566, 1230], [276, 1080, 336, 1180], [410, 780, 470, 940], [500, 780, 566, 980], [276, 800, 336, 900], [120, 990, 144, 1032], [566, 990, 590, 1032], [250, 470, 560, 720], [126, 600, 172, 650]],
      opaque: [[128, 1286, 248, 1476], [318, 1545, 362, 1575], [378, 1545, 422, 1575], [318, 1645, 362, 1675], [198, 1704, 258, 1764],
        [410, 1120, 470, 1230], [500, 1060, 566, 1230], [276, 1080, 336, 1180], [410, 780, 470, 940], [500, 780, 566, 980], [276, 800, 336, 900], [120, 990, 144, 1032], [566, 990, 590, 1032], [250, 470, 560, 720], [126, 600, 172, 650]],
      open: [[118, 150, 590, 1800]], exit: { id: 'exit', r: [230, 1780, 370, 1800], at: [300, 1790], face: 0 } },
    groups: [
      { z: 1, name: 'the dockside crew', stations: ['r1', 'r2', 'r3', 'x1'], n: 3, throwable: { at: [372, 1606], kind: 'bottle' } },
      { z: 2, name: 'the container yard', stations: ['r4', 'r5', 'x2'], n: 2, throwable: { at: [390, 1210], kind: 'can' } },
      { z: 3, name: 'the garage street', stations: ['r6', 'r7', 'x3'], n: 2, fewer: 1, throwable: { at: [150, 690], kind: 'tile' } } ],
    twist: { type: 'fog', cycle: 24, start: 2, thick: 8, easeIn: 3, thin: 20, easeOut: 4,
      levels: { clear: { sight: 1.25, hear: 0.8, veil: 0 }, fog: { sight: 0.55, hear: 1.5, veil: 0.45 } }, horn: { lead: 1.5, light: [330, 1010] } },
    intro: function (I) { return [['n13flip', I.total + ' of Masa\u2019s on the quay. ' + I.groups + '.'], ['n13flip', 'Fog rolls in off the water. Clear, they see far. Fog, they hear everything.'], ['n13flip', 'The horn tells you it\u2019s coming. Walk in the fog, run when it\u2019s clear.']]; },
    fin: [['n13flip', 'Garage street\u2019s ours. Three of four.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[120, 120, '255,170,90', 120, 0.3, 'flick'], [600, 140, '255,120,200', 100, 0.3, 'lantern']] } };
  MS.STREETS.push(QUAY);
  var APCR = [[100, 1360, 160, 1420], [420, 1580, 480, 1650], [260, 1660, 320, 1720], [96, 1600, 150, 1660], [470, 1700, 540, 1760], [100, 1140, 170, 1200], [470, 1080, 540, 1150], [100, 810, 170, 880], [410, 830, 480, 890], [200, 1130, 250, 1180], [100, 500, 160, 560], [300, 470, 350, 520], [200, 650, 260, 700], [410, 600, 470, 660], [356, 1330, 416, 1400]];
  var APFL = [[500, 160, 600, 290], [500, 470, 600, 600], [500, 618, 600, 740]];
  var APWIRE = [{ y: 1230, gaps: [[180, 262]] }, { y: 760, gaps: [[400, 470]] }, { y: 400, gaps: [[260, 330]] }];
  function wireRects() { var out = []; APWIRE.forEach(function (w) { var x = 70; w.gaps.forEach(function (g) { out.push([x, w.y - 9, g[0], w.y + 9]); x = g[1]; }); out.push([x, w.y - 9, 500, w.y + 9]); }); return out; }
  var APPROACH = { scale: 0.75, id: 'approach', tk: 'ap', pre: 'msa_', legacy: ['tk_ap_0', 'tk_ap_1', 'tk_ap_2'],
    street: { key: 'msapproach', rid: 'c2_ms_approach', name: 'Depot Approach', w: 600, h: 1800, dry: 1,
      gate: { r: [4510, 3655, 4610, 3755], at: [4560, 3705], out: [4560, 3745] }, townNpcAt: [4520, 3705], entry: [300, 1770], alley: [110, 1700], roofX: 92,
      lamps: [{ x: 300, y: 1010, r: 70 }, { x: 300, y: 330, r: 90 }, { x: 300, y: 1640, r: 100 }, { x: 120, y: 1170, r: 110 }],
      stations: {
        r1: { x: 190, y: 1496, fa: -1.40, rng: 250, ang: 28, pose: 'idle' }, r2: { x: 300, y: 1478, fa: -1.92, rng: 230, ang: 28, pose: 'idle' }, r3: { x: 372, y: 1416, fa: 3.14, rng: 190, ang: 30, pose: 'look' },
        r4: { x: 450, y: 1090, fa: 3.32, rng: 250, ang: 28, pose: 'pace', pace: [330, 460] }, r5: { x: 486, y: 980, fa: 3.14, rng: 210, ang: 28, pose: 'smoke' }, r6: { x: 220, y: 900, fa: -1.40, rng: 250, ang: 26, pose: 'look' },
        r7: { x: 360, y: 585, fa: 1.75, rng: 250, ang: 28, pose: 'pace', pace: [280, 400] }, r8: { x: 300, y: 250, fa: 1.57, rng: 270, ang: 28, pose: 'look' },
        x1: { x: 176, y: 1590, fa: -1.57, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 350, y: 860, fa: 3.14, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x3: { x: 430, y: 520, fa: 1.57, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('pal1', 440, 1668), R16('pal0', 276, 1736), R16('pal2', 126, 1448), R16('pal3', 190, 1436), R16('pal4', 130, 1212), R16('pal5', 232, 1210), R16('pal6', 186, 846), R16('pal7', 436, 904), R16('pal8', 176, 530), R16('pal9', 324, 546), R16('pal10', 230, 722), R16('pal11', 440, 680), R16('door', 300, 300), R16('doorW', 160, 350), R16('doorE', 420, 300)],
      peeks: [], keeper: null, /* Erik t1449u: scenery only (the attendant's booth is empty) */
      block: [[0, 0, 70, 1800], [0, 0, 600, 150], [500, 0, 600, 1800]].concat(APCR, wireRects()),
      opaque: [[0, 0, 70, 1800], [0, 0, 600, 150]].concat(APCR, APFL),
      open: [[70, 150, 500, 1800]], exit: { id: 'exit', r: [230, 1780, 370, 1800], at: [300, 1790], face: 0 } },
    groups: [
      { z: 1, name: 'the roadblock', stations: ['r1', 'r2', 'r3', 'x1'], n: 3, throwable: { at: [390, 1630], kind: 'can' } },
      { z: 2, name: 'the loading pen', stations: ['r4', 'r5', 'r6', 'x2'], n: 3, throwable: { at: [186, 1206], kind: 'tile' } },
      { z: 3, name: 'the yard door', stations: ['r8', 'r7', 'x3'], n: 2, fewer: 1, throwable: { at: [140, 580], kind: 'bottle' } } ],
    twist: { type: 'wire', wires: APWIRE,
      shuttle: { y: 1010, x: [150, 450], size: [50, 50], legs: [['E', 4], ['pause', 1.5], ['W', 4], ['pause', 0.5]], beep: { r: 150, hearMul: 0.5 } },
      towers: [{ at: [120, 1170], on: 0 }, { at: [560, 830], on: 1 }, { at: [300, 560], on: 2 }], siren: [300, 138] },
    intro: function (I) { return [['n13flip', I.total + ' of Masa\u2019s on the approach. ' + I.groups + '.'], ['n13flip', 'The wire stops your feet, not their eyes. Only crates and the forklift\u2019s load are cover.'], ['n13flip', 'Throw something over a fence and he walks the long way round through the gate.']]; },
    fin: [['n13flip', 'That\u2019s the whole of Riders\u2019 Ground. Four streets, all Nails\u2019 red.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[120, 110, '255,200,120', 140, 0.36, 'flick'], [620, 110, '255,170,60', 90, 0.3, 'lantern']] } };
  MS.STREETS.push(APPROACH);
