  /* ================= THE STREETS (geometry from PLAN.md; all coordinates in street px) ================= */
  function R16(id, x, y, ex) { return { id: id, at: [x, y], r: [x - 16, y - 16, x + 16, y + 16] }; }
  function ropesSweep(col) { return function (x, t) { var i; x.save(); x.globalCompositeOperation = 'lighter';
    for (i = 0; i < 12; i++) { var ph = (t * 0.6 + i * 0.37) % 1, gx = (i * 151 + Math.floor(t * 0.6 + i * 0.37) * 97) % 720, gy = 196 + (i * 37) % 66; x.globalAlpha = Math.sin(ph * Math.PI) * 0.6; x.fillStyle = 'rgba(' + col + ',1)'; x.fillRect(gx, gy, 14 + (i % 3) * 8, 2); }
    var cyc = t % 8; if (cyc < 1.6) { var u = cyc / 1.6, by = 300 + u * 1100; x.globalAlpha = Math.sin(u * Math.PI) * 0.45; var g = x.createRadialGradient(470, by, 10, 470, by, 360); g.addColorStop(0, 'rgba(255,248,215,.6)'); g.addColorStop(1, 'rgba(255,248,215,0)'); x.fillStyle = g; x.beginPath(); x.ellipse(470, by, 240, 360, 0, 0, 6.2832); x.fill(); }
    x.restore(); }; }
  var BRIDGE = { id: 'bridge', tk: 'br', pre: 'msb_', legacy: ['tk_br_0', 'tk_br_1'],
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
