  /* ================= JIN'S STREETS (NAILS_ROUTE_FULL_DRAFT.md section 3; coordinates in street px; 3-man cap per street, Suits = c2_suit) ================= */
  function R16(id, x, y) { return { id: id, at: [x, y], r: [x - 16, y - 16, x + 16, y + 16] }; }
  var PI = Math.PI;
  /* CHUO-DŌRI (Rush Hour): 600 x 1600, the boulevard runs north-south. Ryo walks the west sidewalk; two Suits on the east sidewalk watch it across
     four lanes; buses and vans pass as moving walls (a long bus blocks a sight line for about 2 s). Crosswalks at y 1250-1310 and 560-620. */
  var CHUO = { scale: 0.8, id: 'ch', art: 'chuo', pre: 'jsc_', tk: 'ch',
    turf: { nt: 'tk_ch', name: 'Chuo-d\u014dri', blk: 'chuo', r: [1640, 1580, 2760, 1980], from: 'w', glyph: '\u7d05', color: '214,36,58' },
    street: { key: 'jschuo', rid: 'c2_js_chuo', name: 'Chuo-d\u014dri', w: 600, h: 1600,
      gate: { r: [1860, 1730, 1940, 1800], at: [1900, 1770], out: [1900, 1800] }, townNpcAt: [1860, 1770], entry: [180, 1560], alley: [140, 1550], roofX: 110,
      lamps: [{ x: 228, y: 1500, r: 85 }, { x: 228, y: 1140, r: 85 }, { x: 228, y: 800, r: 85 }, { x: 228, y: 420, r: 85 }, { x: 472, y: 1340, r: 85 }, { x: 472, y: 980, r: 85 }, { x: 472, y: 620, r: 85 }, { x: 472, y: 260, r: 85 }],
      stations: {
        e1: { x: 520, y: 1180, fa: PI, rng: 380, ang: 22, pose: 'idle' },
        w1: { x: 205, y: 700, fa: 0, rng: 260, ang: 26, pose: 'smoke' }, e2: { x: 520, y: 770, fa: PI, rng: 380, ang: 22, pose: 'idle' },
        x1: { x: 180, y: 1300, fa: -PI / 2, rng: 190, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 520, y: 900, fa: PI / 2, rng: 200, ang: 30, pose: 'idle', extra: 1 }, x3: { x: 180, y: 520, fa: PI / 2, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('shelter', 172, 1440), R16('kiosk', 170, 968), R16('vendE', 530, 1000), R16('planterE', 524, 420)],
      peeks: [], keeper: null, /* Erik t1449u/t1467u: no vendors / talk prompts / interactables on the stealth streets */
      block: [[0, 0, 120, 1600], [560, 0, 600, 1600], [0, 0, 600, 140], [240, 140, 460, 560], [240, 620, 460, 1250], [240, 1310, 460, 1600], [120, 1388, 142, 1478], [120, 940, 146, 996], [544, 976, 560, 1024], [544, 400, 560, 440], [218, 606, 238, 626], [218, 1286, 238, 1306], [462, 426, 482, 446], [462, 1146, 482, 1166]],
      opaque: [[0, 0, 110, 1600], [570, 0, 600, 1600], [0, 0, 600, 120], [120, 1388, 142, 1478], [120, 940, 146, 996], [544, 976, 560, 1024]],
      open: [[120, 140, 560, 1600]], exit: { id: 'exit', r: [130, 1580, 230, 1600], at: [180, 1590], face: 0 } },
    groups: [
      { z: 1, name: 'the crossing', stations: ['e1', 'x1'], n: 1, throwable: { at: [200, 1520], kind: 'can' } },
      { z: 2, name: 'the taxi rank', stations: ['w1', 'e2', 'x2', 'x3'], n: 2 } ],
    twist: { type: 'rush', speed: 150, cycle: 18, tell: 1.2,
      lanes: [{ x0: 252, x1: 344, dir: 1 }, { x0: 356, x1: 448, dir: -1 }],
      sched: [{ t: 0.5, lane: 1, kind: 'bus' }, { t: 6, lane: 0, kind: 'van' }, { t: 10.5, lane: 1, kind: 'van' }, { t: 13.5, lane: 0, kind: 'bus' }],
      kinds: { bus: { len: 300, w: 84, col: '#2f7a5a', roof: '#e9eef0' }, van: { len: 160, w: 76, col: '#e8e2d2', roof: '#c9c2b0' } },
      walks: [[240, 1250, 460, 1310], [240, 560, 460, 620]], lights: [[236, 1240], [464, 1320], [236, 550], [464, 630]] },
    intro: function (I) { return [['n13flip', 'Chuo-d\u014dri. ' + I.total + ' of Jin\u2019s Suits. ' + I.groups + '.'], ['n13flip', 'The two on the far side watch your sidewalk across four lanes. Rush hour, though.'], ['n13flip', 'Buses and vans every few seconds. While one\u2019s between you and them, they see a bus. Walk with it.']]; },
    fin: [['n13flip', 'Chuo-d\u014dri\u2019s Nails\u2019. Every light on the boulevard is ours.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[180, 220, '255,200,130', 140, 0.3, 'lantern'], [560, 200, '120,220,255', 120, 0.22, 'flick']] } };
  JS.STREETS.push(CHUO);
  /* EAST SIDE STREET (Neon Flicker): 600 x 1300, 2 Suits (canon). A neon alley under a pachinko sign. The signs cut out for 1 s on a pattern
     (a buzz and a stutter first): the alley goes dark and every cone shrinks to 60%. */
  var ESIDE = { scale: 0.8, id: 'es', art: 'eside', pre: 'jse_', tk: 'es',
    turf: { nt: 'tk_es', name: 'East Side Street', blk: 'eside', r: [3460, 1980, 3760, 2600], from: 'n', glyph: '\u7d05', color: '214,36,58' },
    street: { key: 'jseside', rid: 'c2_js_eside', name: 'East Side Street', w: 600, h: 1300,
      gate: { r: [3570, 2260, 3650, 2330], at: [3610, 2300], out: [3610, 2330] }, townNpcAt: [3570, 2300], entry: [300, 1260], alley: [200, 1250], roofX: 140,
      lamps: [{ x: 300, y: 1220, r: 80 }, { x: 180, y: 900, r: 70 }, { x: 420, y: 640, r: 70 }, { x: 300, y: 260, r: 110 }],
      stations: {
        s1: { x: 300, y: 880, fa: 0, rng: 240, ang: 28, pose: 'pace', pace: [200, 400] },
        s2: { x: 300, y: 380, fa: PI / 2, rng: 320, ang: 24, pose: 'idle' },
        x1: { x: 300, y: 1080, fa: -PI / 2, rng: 190, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 200, y: 560, fa: 1.2, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('vend1', 182, 1080), R16('crates', 418, 980), R16('vend2', 182, 640), R16('doorway', 420, 520)],
      peeks: [], keeper: null,
      block: [[0, 0, 150, 1300], [450, 0, 600, 1300], [0, 0, 600, 160], [150, 1046, 166, 1114], [434, 950, 450, 1010], [150, 606, 166, 674]],
      opaque: [[0, 0, 140, 1300], [460, 0, 600, 1300], [0, 0, 600, 150], [150, 1046, 166, 1114], [434, 950, 450, 1010], [150, 606, 166, 674]],
      open: [[150, 160, 450, 1300]], exit: { id: 'exit', r: [230, 1280, 370, 1300], at: [300, 1290], face: 0 } },
    groups: [
      { z: 1, name: 'the vending row', stations: ['s1', 'x1'], n: 1, throwable: { at: [250, 1200], kind: 'can' } },
      { z: 2, name: 'the pachinko door', stations: ['s2', 'x2'], n: 1 } ],
    twist: { type: 'flicker', cycle: 9, tell: 0.5, k: 0.6, veil: 0.62, dark: [[2.4, 3.4], [5.1, 6.1], [7.6, 8.6]],
      signs: [[150, 300, 'PACHINKO', '255,80,200', 'v'], [450, 760, '\u81ea\u8ca9\u6a5f', '120,220,255', 'v'], [150, 900, 'BAR', '255,180,80', 'v'], [300, 120, 'PACHINKO \u30d1\u30c1\u30f3\u30b3', '255,90,210', 'h']] },
    intro: function (I) { return [['n13flip', 'East side street. Two Suits under the pachinko sign. ' + I.groups + '.'], ['n13flip', 'The neon\u2019s on its last legs. It buzzes, then the whole alley cuts out for a second.'], ['n13flip', 'Dark, they can\u2019t see past their noses. Move in the dark, stop when it buzzes back.']]; },
    fin: [['n13flip', 'East side\u2019s Nails\u2019. Somebody fix that sign. In red.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[200, 200, '255,80,200', 150, 0.3, 'flick'], [560, 180, '120,220,255', 120, 0.26, 'flick']] } };
  JS.STREETS.push(ESIDE);
  /* NORTH-EAST BLOCKS (Camera Rounds): 600 x 1400, 3 Suits; Izakaya Tanuki on the west, Hotel Chuo's brass front on the east. Rooftop cameras pan
     on a clock (Jin watches the street too); a camera that holds Ryo for T.see s calls the nearest Suit (a normal front fight). The blind spots are the way. */
  var NEBLK = { scale: 0.8, id: 'ne', art: 'neblk', pre: 'jsn_', tk: 'ne',
    turf: { nt: 'tk_ne', name: 'North-East Blocks', blk: 'ne', r: [3800, 900, 4900, 1980], from: 'w', glyph: '\u7d05', color: '214,36,58' },
    street: { key: 'jsneblk', rid: 'c2_js_neblk', name: 'North-East Blocks', w: 600, h: 1400,
      gate: { r: [4360, 1740, 4440, 1810], at: [4400, 1780], out: [4400, 1810] }, townNpcAt: [4360, 1780], entry: [300, 1360], alley: [200, 1350], roofX: 160,
      lamps: [{ x: 300, y: 1320, r: 85 }, { x: 170, y: 1000, r: 80 }, { x: 440, y: 840, r: 80 }, { x: 170, y: 600, r: 90 }, { x: 300, y: 260, r: 100 }],
      stations: {
        n1: { x: 420, y: 1040, fa: PI, rng: 240, ang: 28, pose: 'smoke' },
        n2: { x: 210, y: 520, fa: 0.35, rng: 230, ang: 28, pose: 'idle' }, n3: { x: 390, y: 470, fa: PI - 0.35, rng: 230, ang: 28, pose: 'idle' },
        x1: { x: 300, y: 1180, fa: -PI / 2, rng: 190, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 300, y: 700, fa: PI / 2, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('planter', 184, 1250), R16('bench', 182, 880), R16('vend', 444, 760), R16('noren', 160, 650)],
      peeks: [], keeper: null,
      block: [[0, 0, 140, 1400], [470, 0, 600, 1400], [0, 0, 600, 150], [146, 1226, 170, 1274], [146, 860, 166, 900], [460, 730, 470, 790]],
      opaque: [[0, 0, 130, 1400], [480, 0, 600, 1400], [0, 0, 600, 140], [146, 1226, 170, 1274], [460, 730, 470, 790]],
      open: [[140, 150, 470, 1400]], exit: { id: 'exit', r: [230, 1380, 370, 1400], at: [300, 1390], face: 0 } },
    groups: [
      { z: 1, name: 'the hotel door', stations: ['n1', 'x1'], n: 1, throwable: { at: [420, 1330], kind: 'can' } },
      { z: 2, name: 'the izakaya pair', stations: ['n2', 'n3', 'x2'], n: 2 } ],
    twist: { type: 'cams', see: 0.55,
      cams: [{ at: [474, 1190], a0: PI * 0.80, a1: PI * 1.18, rng: 270, ang: 18, per: 5.0, off: 0 }, { at: [136, 850], a0: -0.42, a1: 0.42, rng: 290, ang: 18, per: 6.0, off: 1.5 },
             { at: [474, 640], a0: PI * 0.78, a1: PI * 1.16, rng: 270, ang: 18, per: 5.5, off: 3.0 }, { at: [300, 146], a0: PI * 0.30, a1: PI * 0.70, rng: 300, ang: 18, per: 7.0, off: 0.8 }] },
    intro: function (I) { return [['n13flip', 'North-east blocks. ' + I.total + ' Suits between the izakaya and Hotel Chuo. ' + I.groups + '.'], ['n13flip', 'Jin\u2019s got cameras on the rooftops. They pan on a clock. One holds you, a Suit comes running.'], ['n13flip', 'Watch where they point. The gaps between the sweeps are the way through.']]; },
    fin: [['n13flip', 'North-east\u2019s Nails\u2019. Somebody unplug the cameras.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[180, 220, '255,170,90', 150, 0.3, 'lantern'], [560, 200, '232,200,120', 140, 0.28, 'lantern']] } };
  JS.STREETS.push(NEBLK);
  /* THE NEON STRIP (The Queue): 600 x 1400 in front of Club Kitsune (west) and the Neon Game Center (east), 3 Suits on the club walkway.
     A line of gamers waits outside the club and shuffles forward one place every T.step s: bodies in the line block a Suit's view. */
  var STRIP = { scale: 0.8, id: 'st', art: 'strip', pre: 'jsq_', tk: 'st',
    turf: { nt: 'js_strip', name: 'The Neon Strip', blk: 'strip', r: [2100, 1400, 3800, 1800], from: 'w', glyph: '\u7d05', color: '214,36,58' },
    street: { key: 'jsstrip', rid: 'c2_js_strip', name: 'The Neon Strip', w: 600, h: 1400,
      gate: { r: [3410, 1620, 3490, 1700], at: [3450, 1660], out: [3450, 1700] }, townNpcAt: [3410, 1660], entry: [380, 1360], alley: [440, 1350], roofX: 500,
      lamps: [{ x: 380, y: 1320, r: 85 }, { x: 440, y: 1000, r: 80 }, { x: 440, y: 640, r: 80 }, { x: 300, y: 250, r: 110 }],
      stations: {
        q1: { x: 184, y: 1040, fa: 0, rng: 300, ang: 26, pose: 'idle' },
        q2: { x: 184, y: 700, fa: 1.2, rng: 300, ang: 26, pose: 'idle' }, q3: { x: 250, y: 330, fa: PI / 2, rng: 280, ang: 26, pose: 'smoke' },
        x1: { x: 380, y: 1180, fa: -PI / 2, rng: 190, ang: 30, pose: 'idle', extra: 1 }, x2: { x: 400, y: 560, fa: PI / 2, rng: 200, ang: 30, pose: 'idle', extra: 1 } },
      hides: [R16('bin', 442, 1250), R16('standee', 440, 840), R16('pillar', 440, 480)],
      peeks: [], keeper: null,
      block: [[0, 0, 150, 1400], [470, 0, 600, 1400], [0, 0, 600, 150], [456, 1230, 470, 1270], [456, 820, 470, 860], [456, 456, 470, 504]],
      opaque: [[0, 0, 140, 1400], [480, 0, 600, 1400], [0, 0, 600, 140], [456, 456, 470, 504]],
      open: [[150, 150, 470, 1400]], exit: { id: 'exit', r: [310, 1380, 450, 1400], at: [380, 1390], face: 0 } },
    groups: [
      { z: 1, name: 'the tail of the line', stations: ['q1', 'x1'], n: 1, throwable: { at: [420, 1320], kind: 'can' } },
      { z: 2, name: 'the club door', stations: ['q2', 'q3', 'x2'], n: 2 } ],
    twist: { type: 'queue', x: 236, y0: 420, gap: 50, slots: 15, n: 12, step: 5, walk: 0.6, r: 17,
      folk: ['j6_gamer', 'npc_courier', 'npc3_kid', 'npc_clerk', 'npc_fence2', 'npc_attendant', 'npc_stall', 'npc_fence3', 'npc_ramen', 'npc_fence'], door: [200, 400] },
    intro: function (I) { return [['n13flip', 'The Neon Strip. ' + I.total + ' Suits on the club walkway. ' + I.groups + '.'], ['n13flip', 'See the line outside the club? Gamers waiting on a table. Every few seconds it shuffles up one.'], ['n13flip', 'Keep a body between you and a Suit. When the line moves, you move.']]; },
    fin: [['n13flip', 'The strip\u2019s Nails\u2019. The club can keep its line. The street\u2019s ours.'], ['c2_punk', 'Red\u2019s up!']],
    bt: { mood: 'night', rain: 0, lights: [[160, 200, '200,80,255', 160, 0.3, 'flick'], [560, 200, '255,90,210', 150, 0.3, 'flick']] } };
  JS.STREETS.push(STRIP);
