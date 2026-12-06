  /* ================= GŌDA'S STREETS (geometry from GODA_STREETS_DRAFT.md; coordinates in street px) ================= */
  function R16(id, x, y) { return { id: id, at: [x, y], r: [x - 16, y - 16, x + 16, y + 16] }; }
  var UDON = { scale: 0.8, id: 'ud', art: 'udon', pre: 'gsu_',
    turf: { nt: 'udon', name: 'Kitsune Udon Corner', blk: 'udon', r: [700, 3250, 1220, 3420], from: 'w', glyph: '\u7d05', color: '214,36,58' },
    street: { key: 'gsudon', rid: 'c2_gs_udon', name: 'Udon Corner', w: 600, h: 1200,
      gate: { r: [740, 3330, 820, 3400], at: [780, 3366], out: [780, 3400] }, townNpcAt: [740, 3366], entry: [300, 1160], alley: [180, 1150], roofX: 150,
      lamps: [{ x: 300, y: 1120, r: 90 }, { x: 176, y: 820, r: 80 }, { x: 424, y: 520, r: 90 }, { x: 300, y: 230, r: 100 }],
      stations: {
        r1: { x: 404, y: 912, fa: 2.0, rng: 230, ang: 30, pose: 'smoke' }, r2: { x: 262, y: 860, fa: 1.25, rng: 210, ang: 30, pose: 'idle' },
        r3: { x: 300, y: 300, fa: 1.5708, rng: 300, ang: 32, pose: 'look' },
        x1: { x: 330, y: 1060, fa: -1.5708, rng: 190, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 210, y: 640, fa: 0.6, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x3: { x: 400, y: 380, fa: 2.4, rng: 200, ang: 28, pose: 'idle', extra: 1 } },
      hides: [R16('bikes', 186, 1018), R16('vend', 420, 996), R16('crates', 192, 574), R16('noren', 424, 650)],
      peeks: [], keeper: null, /* Erik t1449u/t1467u: no vendors / talk prompts / interactables on the stealth streets */
      block: [[0, 0, 160, 1200], [440, 0, 600, 1200], [0, 0, 600, 120], [168, 960, 204, 1004], [412, 930, 440, 975], [168, 520, 214, 556], [232, 872, 292, 886]],
      opaque: [[0, 0, 150, 1200], [450, 0, 600, 1200], [412, 930, 440, 975], [168, 520, 214, 556]],
      open: [[160, 120, 440, 1200]], exit: { id: 'exit', r: [230, 1180, 370, 1200], at: [300, 1190], face: 0 } },
    groups: [
      { z: 1, name: 'the shutter pair', stations: ['r1', 'r2', 'x1'], n: 2, throwable: { at: [370, 1117], kind: 'bottle' } },
      { z: 2, name: 'the corner lookout', stations: ['r3', 'x2', 'x3'], n: 1 } ],
    twist: { type: 'fryer', roar: 6, quiet: 6, tell: 0.8, k: 0.4, vent: [466, 606] },
    intro: function (I) { return [['n13flip', I.total + ' of G\u014dda\u2019s lookouts on the udon corner. ' + I.groups + '.'], ['n13flip', 'Oda-san\u2019s fryer vent roars on and off. While it roars they can\u2019t hear a thing. Walk then.'], ['n13flip', 'When it goes quiet, they hear every step. I whistle once if you need it.']]; },
    fin: [['n13flip', 'Corner\u2019s Nails\u2019 now.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[600, 250, '255,200,130', 140, 0.32, 'lantern'], [140, 120, '255,180,110', 90, 0.22, 'flick']] } };
  GS.STREETS.push(UDON);
