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
  /* WEST SIDE STREET (Hold the West Street): 600 x 1500, 3 men. z1 the crosswalk pacer; z2 two watchers in the shutter shops (Shutter Sale). Owners on stools. */
  var PI = Math.PI;
  var WEST = { scale: 0.8, id: 'wc', art: 'west', pre: 'gsw_',
    turf: { nt: 'west', name: 'West Side Street', blk: 'west', r: [1640, 1980, 1940, 2600], from: 's', glyph: '\u7d05', color: '214,36,58' },
    street: { key: 'gswest', rid: 'c2_gs_west', name: 'West Side Street', w: 600, h: 1500,
      gate: { r: [1710, 2290, 1790, 2370], at: [1750, 2330], out: [1750, 2360] }, townNpcAt: [1710, 2330], entry: [300, 1460], alley: [190, 1450], roofX: 160,
      lamps: [{ x: 300, y: 1420, r: 85 }, { x: 200, y: 1080, r: 85 }, { x: 400, y: 800, r: 85 }, { x: 200, y: 520, r: 85 }, { x: 400, y: 250, r: 90 }],
      stations: {
        p1: { x: 300, y: 1240, fa: 0, rng: 200, ang: 30, pose: 'pace', pace: [230, 370] },
        s1: { x: 420, y: 985, fa: PI, rng: 300, ang: 14, pose: 'idle' }, s2: { x: 180, y: 730, fa: 0, rng: 300, ang: 14, pose: 'idle' },
        x1: { x: 300, y: 1300, fa: -PI / 2, rng: 190, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 300, y: 860, fa: PI / 2, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x3: { x: 300, y: 560, fa: PI / 2, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('cart', 392, 1300), R16('crates', 197, 900), R16('recess', 412, 765), R16('vend', 404, 500)],
      peeks: [], keeper: null,
      block: [[0, 0, 170, 1500], [430, 0, 600, 1500], [0, 0, 600, 110], [372, 1316, 412, 1344], [180, 850, 214, 884], [410, 440, 430, 486]],
      opaque: [[0, 0, 152, 1500], [448, 0, 600, 1500], [0, 0, 600, 100], [372, 1316, 412, 1344], [180, 850, 214, 884], [410, 440, 430, 486]],
      open: [[170, 110, 430, 1500]], exit: { id: 'exit', r: [230, 1480, 370, 1500], at: [300, 1490], face: 0 } },
    groups: [
      { z: 1, name: 'the crosswalk', stations: ['p1', 'x1'], n: 1, throwable: { at: [246, 1435], kind: 'can' } },
      { z: 2, name: 'the shutter shops', stations: ['s1', 's2', 'x2', 'x3'], n: 2 } ],
    owners: [{ id: 'gs_ueda', x: 190, y: 1005, fa: 0, sit: 1 }, { id: 'gs_saito', x: 410, y: 1190, fa: PI, sit: 1 }, { id: 'gs_saito', x: 410, y: 1250, fa: PI, sit: 1 }, { id: 'gs_naka', x: 190, y: 470, fa: 0, sit: 1 }],
    twist: { type: 'shutter', period: 4.5, tell: 1.0, open: 2.6, order: [1, 2, 0, 1, 3, 2],
      banks: [{ id: 'W1', r: [152, 1132, 168, 1318], lamp: [180, 1144], man: null }, { id: 'E1', r: [432, 872, 448, 1098], lamp: [420, 884], man: [420, 985] },
              { id: 'W2', r: [152, 612, 168, 848], lamp: [180, 624], man: [180, 730] }, { id: 'E2', r: [432, 342, 448, 578], lamp: [420, 354], man: null }] },
    intro: function (I) { return [['n13flip', 'West Side Street. ' + I.total + ' of G\u014dda\u2019s Hustlers. ' + I.groups + '.'], ['n13flip', 'Hear a bell, see a yellow lamp: a shutter\u2019s going up. Two of them watch the lane from inside the shops.'], ['n13flip', 'Shutter down, they\u2019re blind. Cross then. The owners outside won\u2019t say a word.']]; },
    fin: [['n13flip', 'West street\u2019s Nails\u2019. Anyone leaving a shutter shut answers to us.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[360, 240, '255,200,130', 150, 0.3, 'lantern'], [120, 120, '255,80,200', 90, 0.22, 'flick']] } };
  GS.STREETS.push(WEST);
  /* HOTEL ROW (Cold Water): 600 x 1300, 3 men. z1 the taxi-rank pacer; z2 the door pair (Mirror Glass + the revolving door). */
  var HOTEL = { scale: 0.8, id: 'hr', art: 'hotel', pre: 'gsh_',
    turf: { nt: 'hotel', name: 'Hotel Row', blk: 'hotel', r: [1600, 740, 2160, 1010], from: 's', glyph: '\u7d05', color: '214,36,58' },
    street: { key: 'gshotel', rid: 'c2_gs_hotel', name: 'Kitsune Hotel', w: 600, h: 1300,
      gate: { r: [1850, 930, 1930, 1000], at: [1890, 966], out: [1890, 1000] }, townNpcAt: [1850, 966], entry: [300, 1260], alley: [200, 1250], roofX: 120,
      lamps: [{ x: 150, y: 560, r: 90 }, { x: 450, y: 560, r: 90 }, { x: 150, y: 1180, r: 85 }, { x: 450, y: 1180, r: 85 }, { x: 300, y: 1000, r: 80 }, { x: 300, y: 240, r: 120 }],
      stations: {
        t1: { x: 320, y: 900, fa: 0, rng: 210, ang: 30, pose: 'pace', pace: [250, 400] },
        d1: { x: 290, y: 300, fa: -PI / 2, rng: 220, ang: 26, pose: 'look' }, d2: { x: 390, y: 330, fa: 2.0, rng: 240, ang: 26, pose: 'smoke' },
        x1: { x: 300, y: 1080, fa: -PI / 2, rng: 190, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 200, y: 500, fa: 1.2, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x3: { x: 400, y: 520, fa: 1.9, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('planter', 300, 690), R16('hedge', 478, 760), R16('taxi', 200, 1000), R16('trolley', 166, 372)],
      peeks: [], keeper: null,
      block: [[0, 0, 600, 250], [0, 250, 110, 1300], [490, 250, 600, 1300], [170, 440, 190, 460], [410, 440, 430, 460], [272, 630, 328, 670], [130, 880, 180, 980], [130, 1020, 180, 1120], [150, 320, 182, 352], [468, 520, 490, 740], [468, 780, 490, 1000]],
      opaque: [[0, 0, 600, 226], [0, 250, 100, 1300], [500, 250, 600, 1300], [170, 440, 190, 460], [410, 440, 430, 460], [272, 630, 328, 670], [130, 880, 180, 980], [130, 1020, 180, 1120], [468, 520, 490, 740], [468, 780, 490, 1000]],
      open: [[110, 250, 490, 1300]], exit: { id: 'exit', r: [230, 1280, 370, 1300], at: [300, 1290], face: 0 } },
    groups: [
      { z: 1, name: 'the taxi rank', stations: ['t1', 'x1'], n: 1, throwable: { at: [419, 1175], kind: 'can' } },
      { z: 2, name: 'the door pair', stations: ['d1', 'd2', 'x2', 'x3'], n: 2 } ],
    twist: { type: 'mirror', period: 5, turn: 1.5, see: 0.7, glass: [{ y: 250, x0: 110, x1: 490 }], door: { r: [268, 224, 332, 288] } },
    intro: function (I) { return [['n13flip', 'Hotel Row. ' + I.total + ' Hustlers leaning on the Kitsune\u2019s door. ' + I.groups + '.'], ['n13flip', 'All that glass throws their eyes back at you. The one staring at the door can see behind himself.'], ['n13flip', 'The revolving door turns every few seconds. While it\u2019s turning, nobody sees through it.']]; },
    fin: [['n13flip', 'Hotel\u2019s Nails\u2019. Guests walk in, nobody walks them out.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[360, 260, '255,236,200', 200, 0.32, 'lantern']] } };
  GS.STREETS.push(HOTEL);
  /* THE WEST WALL (Wet Paint): 600 x 1500, 3 men. Three taggers face the wall (west edge): z1 the first crew, z2 the two up the wall. Spray Beats + the train. */
  var WALLST = { scale: 0.8, id: 'ww', art: 'wall', pre: 'gsl_',
    turf: { nt: 'wall', name: 'The West Wall', blk: 'wall', r: [140, 850, 700, 1500], from: 's', glyph: '\u7d05', color: '214,36,58' },
    street: { key: 'gswall', rid: 'c2_gs_wall', name: 'The West Wall', w: 600, h: 1500,
      gate: { r: [220, 1380, 300, 1450], at: [260, 1420], out: [260, 1450] }, townNpcAt: [220, 1420], entry: [320, 1460], alley: [470, 1450], roofX: 520,
      lamps: [{ x: 300, y: 1380, r: 90 }, { x: 420, y: 1100, r: 85 }, { x: 300, y: 820, r: 90 }, { x: 420, y: 540, r: 85 }, { x: 300, y: 300, r: 80 }],
      stations: {
        m1: { x: 162, y: 1200, fa: PI, rng: 260, ang: 30, pose: 'idle' },
        m2: { x: 162, y: 960, fa: PI, rng: 260, ang: 30, pose: 'idle' }, m3: { x: 162, y: 720, fa: PI, rng: 260, ang: 30, pose: 'idle' },
        x1: { x: 330, y: 1280, fa: -PI / 2, rng: 190, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 330, y: 860, fa: PI / 2, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x3: { x: 330, y: 560, fa: PI / 2, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('bench', 330, 1110), R16('tarp', 440, 880), R16('pillarL', 236, 352), R16('pillarR', 436, 352)],
      peeks: [], keeper: null,
      block: [[0, 0, 130, 1500], [500, 0, 600, 1500], [0, 0, 600, 220], [290, 1080, 370, 1096], [410, 840, 470, 868], [220, 300, 252, 336], [420, 300, 452, 336], [450, 1180, 500, 1320]],
      opaque: [[0, 0, 140, 1500], [510, 0, 600, 1500], [0, 0, 600, 200], [410, 840, 470, 868], [220, 300, 252, 336], [420, 300, 452, 336]],
      open: [[130, 220, 500, 1500]], exit: { id: 'exit', r: [250, 1480, 390, 1500], at: [320, 1490], face: 0 } },
    groups: [
      { z: 1, name: 'the first crew', stations: ['m1', 'x1'], n: 1, throwable: { at: [470, 1420], kind: 'can' } },
      { z: 2, name: 'the crews up the wall', stations: ['m2', 'm3', 'x2', 'x3'], n: 2 } ],
    twist: { type: 'spray', beat: 0.9, look: 1.5, off: { 1200: 0, 960: 1.4, 720: 2.5 }, train: 25, quiet: 4, k: 0.15, rail: 120 },
    intro: function (I) { return [['n13flip', 'The west wall. ' + I.total + ' taggers on G\u014dda\u2019s paint. ' + I.groups + '.'], ['n13flip', 'Spray, spray, rattle, look round. Move on the spray. Freeze when the can rattles. Hide when he turns.'], ['n13flip', 'When the train goes over, nobody hears a thing. Run then.']]; },
    fin: [['n13flip', 'Wall\u2019s Nails\u2019 now. Paint something nice.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[200, 200, '255,120,200', 140, 0.28, 'flick'], [560, 160, '255,170,80', 120, 0.3, 'lantern']] } };
  GS.STREETS.push(WALLST);
  /* BATH ROW (The Door Man): 600 x 1400 in front of Kitsune-no-Yu, 3 men: the two door guards (Alley Cat-able) and Kaneda alone in his own zone
     (lieutenant: a normal front fight, lantern cone that steam can't blind). The patrol pair is dropped (3-enemy cap). Steam Grates. */
  var BATH = { scale: 0.8, id: 'bt', art: 'bath', pre: 'gsb_',
    turf: { nt: 'door', name: 'Bath Row', blk: 'nw', r: [140, 700, 1640, 1980], from: 's', glyph: '\u7d05', color: '214,36,58' },
    street: { key: 'gsbath', rid: 'c2_gs_bath', name: 'Kitsune-no-Yu', w: 600, h: 1400,
      gate: { r: [290, 920, 370, 990], at: [330, 960], out: [330, 995] }, townNpcAt: [290, 960], entry: [300, 1360], alley: [190, 1350], roofX: 120,
      lamps: [{ x: 300, y: 1320, r: 90 }, { x: 180, y: 1000, r: 85 }, { x: 420, y: 760, r: 85 }, { x: 300, y: 250, r: 130 }],
      stations: {
        h1: { x: 220, y: 380, fa: 1.95, rng: 230, ang: 28, pose: 'idle' }, h2: { x: 380, y: 380, fa: 1.2, rng: 230, ang: 28, pose: 'idle' },
        k1: { x: 300, y: 300, fa: PI / 2, rng: 280, ang: 30, pose: 'idle', sprite: 'c2_doorman' },
        x1: { x: 300, y: 1100, fa: -PI / 2, rng: 190, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 300, y: 560, fa: PI / 2, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x3: { x: 300, y: 340, fa: PI / 2, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('buckets', 172, 470), R16('benchW', 172, 1140), R16('benchE', 428, 980), R16('noren', 452, 290)],
      peeks: [], keeper: null,
      block: [[0, 0, 130, 1400], [470, 0, 600, 1400], [0, 0, 600, 250], [140, 430, 176, 460], [184, 530, 216, 560], [384, 530, 416, 560], [140, 1100, 200, 1116], [400, 940, 460, 956], [404, 1220, 450, 1256]],
      opaque: [[0, 0, 120, 1400], [480, 0, 600, 1400], [0, 0, 600, 230], [140, 430, 176, 460], [184, 530, 216, 560], [384, 530, 416, 560]],
      open: [[130, 250, 470, 1400]], exit: { id: 'exit', r: [230, 1380, 370, 1400], at: [300, 1390], face: 0 } },
    groups: [
      { z: 2, name: 'the door guards', stations: ['h1', 'h2', 'x2'], n: 2, throwable: { at: [440, 1300], kind: 'bucket' } },
      { z: 4, name: 'Kaneda', stations: ['k1'], n: 1, sprite: 'c2_doorman' } ],
    twist: { type: 'steam', period: 6, step: 1, puff: 3, r: 62, grates: [[240, 920], [360, 720], [240, 540]] },
    intro: function (I) { return [['n13flip', 'Kitsune-no-Yu. G\u014dda\u2019s two door guards. And Kaneda.'], ['n13flip', 'The grates puff one, two, three. Steam\u2019s cover for three seconds. Walk it up to the door.'], ['n13flip', 'Kaneda\u2019s got a lantern. Steam doesn\u2019t hide you from him. And you don\u2019t jump a lieutenant: you face him.']]; },
    /* Kaneda's exit: a short dialog scene with painted portraits, before the takeover finale */
    exitScene: [['c2_doorman', 'Enough.{p} You hit like Nails means it.'], ['ryo', 'Then stand aside.'], ['c2_doorman', 'Bath\u2019s yours.{p} I\u2019ve got a door to watch.'], ['n13flip', 'Let him walk. He\u2019s not the one we came for.']],
    fin: [['n13flip', 'Bath\u2019s closed to Hustlers. Walk in.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[360, 220, '255,190,110', 200, 0.34, 'lantern']] } };
  GS.STREETS.push(BATH);
