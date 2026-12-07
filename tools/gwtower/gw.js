/* FFF_GW (gwtower): the Gray Wardens' Central Tower base and the Chapter 2 finale. Plan: /workspace/goda-plan/TOWER_CH2_FINALE_DRAFT.md (Option A, "the crack house").
 * After the Fifth Line the tower door opens into a 13-room base (2 safe rooms), Ban waits at the express-lift gate (room 13), Kagero on the roof.
 * Ban only watches from a high window as you go in. Built in phases (NOTES: /workspace/gw-tower/NOTES.md). Wraps only; every hook falls through
 * outside the Tower. No always-on loops: room work rides c2Pop / c2Go / c2ActC; the only tick rides c2Frame and returns at once outside the Tower. */
(function () {
  try {
  if (typeof INT === 'undefined' || typeof c2S !== 'function' || typeof c2Frame !== 'function' || typeof C2W === 'undefined' || !C2W || typeof C2R === 'undefined') { try { ev('world:gw:skip'); } catch (e0) {} return; }
  var PI = Math.PI, U_ = -PI / 2, D_ = PI / 2;
  var GW = root.FFF_GW = { v: 1 };
  var ART = root.GW_ART || {};
  var ARRIVE = GW.ARRIVE = {};
  function evg(k) { try { ev('world:gw:' + k); } catch (e) {} }
  function later(ms, fn) { return setTimeout(function () { try { fn(); } catch (e) { evg('err:later:' + (e && e.message)); } }, ms); }
  function S() { return c2S(); }
  function E() { return c2S().e; }
  function sv() { try { if (typeof c2QSync === 'function') c2QSync(); } catch (e) {} try { save(); } catch (e2) {} }
  function room() { try { return c2Room(); } catch (e) { return null; } }
  function on() { return (typeof c2On !== 'function' || c2On()) && (typeof chN !== 'function' || chN() === 2); }
  function busy() { return !!(W.dgFight || W.dlg || W.busy || W.cut || W.fading || W.paused || W.c2busy || W.gwBusy || document.getElementById('nqsting')); }
  function talk(L, done) { W.dlg = true; scene(null, L, function () { W.dlg = false; if (done) done(); }); }
  function whenFree(fn, n) { n = n || 0; if (!busy()) { try { fn(); } catch (e) { evg('err:free:' + (e && e.message)); } return; } later(n < 160 ? 250 : 1000, function () { whenFree(fn, n + 1); }); }
  function D(t) { return ['', '<p class="dim">' + t + '</p>']; }
  function lockIn(v) { if (v) { W.cut = true; W.path = []; if (W.ryo) W.ryo.v = 0; try { stickEnd(); } catch (e) {} } else W.cut = false; }
  function path() { var p = 'balanced'; try { p = c2Path(); } catch (e) {} return p === 'fierce' || p === 'strategic' ? p : 'balanced'; }
  function pp(o) { return (o[path()] || o.balanced || []).slice(); }
  function G() { var e = E(); if (!e.gw || typeof e.gw !== 'object') e.gw = { seen: {}, keys: {}, look: {} }; var g = e.gw; g.seen = g.seen || {}; g.keys = g.keys || {}; g.look = g.look || {}; return g; }
  GW.G = G;
  /* the Tower is live from the Fifth Line until Kagero falls (old saves that already beat Ban at the door still climb; his gate is empty) */
  function live() { try { var e = E(); return on() && !!e.roofTold && !e.bossWon && !e.ch2done; } catch (x) { return false; } }
  GW.live = live;
  function owed() { var e = E(); return !!(e.hbDone && (!e.banL2 || !e.banL3)); } /* CH2BAN's street lesson still due: the door Ban plays it first */
  /*@PAINT@*/
  GW.PAINT = PAINT;

  /* ---------------- 1. the rooms ---------------- */
  /* side W/E: p = door centre y; N/S: p = door centre x. to = 'room' (key) or 'town'. lock(): null = open, else the line to say. */
  var R = GW.ROOMS = {
    lob: { n: 'Central Tower \u00b7 Lobby', fl: 'G', w: 1280, h: 900, T: 250, surf: 'stone', block: [[420, 500, 720, 590], [140, 640, 320, 680], [960, 640, 1140, 680], [184, 290, 216, 360], [1064, 290, 1096, 360]],
      doors: [{ id: 'out', side: 'S', p: 640, to: 'town', lab: '' }, { id: 'sec', side: 'W', p: 470, to: 'sec', lab: 'SECURITY' }, { id: 'mail', side: 'E', p: 470, to: 'mail', lab: 'MAIL' },
        { id: 'stair', side: 'N', p: 380, to: 'ledg', kind: 'stair', key: 'cardA', lock: 'The stair door takes a keycard. The reader blinks red.' },
        { id: 'lift', side: 'N', p: 600, kind: 'lift', dead: 1, deadL: [D('The public lift. A sign taped across the doors: OUT OF ORDER. The call button is dead.'), ['aoi', 'They want you on the stairs. Where they can count you.']] }],
      looks: [{ id: 'board', r: [980, 40, 1130, 160], at: [1055, 290], face: 3, lab: 'Read', L: [D('The tenant board. Thirteen floors. One name on every line.'), ['', '<p class="dim"><b>KK TRADING</b></p>'], ['ryo', 'One company. The whole Tower.'], ['aoi', 'Kitsune. Kager\u014d. Same letters on a brass plate.']] },
        { id: 'crack', r: [730, 30, 800, 240], at: [770, 300], face: 3, lab: 'Look', L: [D('A hairline crack runs up the back wall to the ceiling. Faint light breathes in it, purple-gray. A brass gauge is bolted beside it.'), ['aoi', 'Like the one under the main court.'], ['ryo', 'Smaller.'], ['aoi', 'Down here. Look up.']] }] },
    sec: { n: 'Central Tower \u00b7 Security Office', fl: 'G', w: 1000, h: 900, T: 250, surf: 'wood', block: [[200, 330, 580, 400], [700, 300, 870, 530], [140, 600, 250, 760]],
      doors: [{ id: 'lob', side: 'E', p: 470, to: 'lob', lab: 'LOBBY' }],
      looks: [{ id: 'locker', r: [140, 600, 250, 760], at: [290, 680], face: 1, lab: 'Open', key: 'cardA', L: [D('The key locker hangs open. One hook still has a keycard on it, stamped A.'), ['aoi', 'The stair door.']] },
        { id: 'tapes', r: [700, 300, 870, 530], at: [660, 420], face: 2, lab: 'Read', L: [D('A shelf of tape reels, four on the middle row, labelled by hand: NAILS. MASA. G\u014cDA. JIN.'), D('Each one is a month of their best nights. Wins, mostly.'), ['ryo', 'They filmed them winning.'], ['aoi', 'Every win dug a little deeper. They were measuring it.']] },
        { id: 'screens', r: [150, 40, 520, 180], at: [340, 290], face: 3, lab: 'Look', L: [D('Eight screens. The arcade, the Game Center, the bathhouse, the depot. Chuo-dori. This lobby.'), ['ryo', 'They watched the whole town.'], ['aoi', 'And us, coming in.']] }] },
    mail: { n: 'Central Tower \u00b7 Mail & Sorting', fl: 'G', w: 1000, h: 900, T: 250, surf: 'concrete', block: [[300, 470, 700, 580], [160, 650, 280, 730], [780, 660, 900, 740]],
      doors: [{ id: 'lob', side: 'W', p: 470, to: 'lob', lab: 'LOBBY' }, { id: 'dock', side: 'E', p: 470, to: 'dock', lab: 'DOCK' }],
      looks: [{ id: 'receipts', r: [600, 470, 680, 520], at: [640, 620], face: 3, lab: 'Read', L: [D('Tetsu\u2019s receipt book. Every page stamped in red across the margin: THE HOUSE ALWAYS COLLECTS.'), D('The last line, in pencil: \u201cNails: no word. Box?\u201d'), ['aoi', 'Tetsu never knew Nails kept them.'], ['ryo', 'Nobody tells the bookkeeper anything.']] },
        { id: 'holes', r: [140, 36, 860, 200], at: [500, 290], face: 3, lab: 'Look', L: [D('Pigeonholes in four blocks, one per boss. Receipts in every slot. Dates. Serials. No names.')] }] },
    dock: { n: 'Central Tower \u00b7 Loading Dock', fl: 'G', w: 1280, h: 900, T: 250, surf: 'concrete', block: [[200, 380, 380, 540], [940, 400, 1150, 560], [560, 560, 730, 670], [420, 640, 520, 720]],
      doors: [{ id: 'mail', side: 'W', p: 470, to: 'mail', lab: 'MAIL' }, { id: 'freight', side: 'N', p: 760, to: 'ledg', kind: 'freight', floor: '2', key: 'freight', lock: 'The freight lift is powered down. A key switch on the panel. Someone upstairs holds it.' }],
      looks: [{ id: 'manifest', r: [740, 380, 790, 420], at: [760, 470], face: 3, lab: 'Read', key: 'freight', L: [D('A depot manifest on a clipboard: \u201cBlanks, 30 per crate. Freight lift. Roof.\u201d'), ['ryo', 'The depot crates. They came here.'], ['aoi', 'Blanks. Empty medallions, waiting for a crack.'], D('A lift key hangs off the clipboard on a string. Ryo takes it.')] },
        { id: 'blanks', r: [560, 560, 730, 670], at: [645, 720], face: 3, lab: 'Look', L: [D('An open crate of black discs in straw. Two rings. Ten marks. One cut backwards. No glow at all.'), ['aoi', 'Nothing in them yet.'], ['ryo', 'Yet.']] }] }
  };

  var VS = function (id, x, y, food) { return { id: 'v_' + id, r: [x, y, x + 70, y + 110], at: [x + 35, y + 150], face: 3, vm: food ? 'food' : 'soda' }; };
  var MORE = {
    ledg: { n: 'Central Tower \u00b7 Ledger Hall', fl: '2', w: 1280, h: 900, T: 250, surf: 'wood', block: [[220, 380, 520, 450], [220, 560, 520, 630], [760, 380, 1060, 450], [760, 560, 1060, 630]],
      doors: [{ id: 'stdn', side: 'S', p: 380, to: 'lob', lab: '' }, { id: 'frdn', side: 'S', p: 900, to: 'dock', lab: '' }, { id: 'assay', side: 'W', p: 500, to: 'assay', lab: 'ASSAY' }, { id: 'brk', side: 'E', p: 500, to: 'brk', lab: 'BREAK' },
        { id: 'stup', side: 'N', p: 600, to: 'teth', kind: 'stair', key: 'cardB', lock: 'The stair up takes a second keycard. A small B on the reader.' }],
      looks: [{ id: 'book', r: [240, 390, 320, 440], at: [370, 500], face: 3, lab: 'Read', L: [D('The master book. This batch, line by line: \u201cissued R / placed T\u201d. And beside each one a date to come back. Trade-up: CT, when full.'), ['ryo', 'R gave them out. Tetsu placed them.'], ['aoi', 'And every one of them was coming back here.']] },
        { id: 'deals', r: [820, 30, 1120, 190], at: [970, 300], face: 3, lab: 'Read', L: [D('A wall board of every deal in town. Red lines through the ones that came back full. Four rows near the bottom with no line through them yet.'), ['aoi', 'Ours.']] }] },
    assay: { n: 'Central Tower \u00b7 Assay Room', fl: '2', w: 1000, h: 900, T: 250, surf: 'stone', block: [[200, 380, 460, 460], [560, 380, 820, 460], [150, 620, 290, 720]],
      doors: [{ id: 'ledg', side: 'E', p: 500, to: 'ledg', lab: 'HALL' }],
      looks: [{ id: 'chart', r: [300, 30, 700, 190], at: [500, 300], face: 3, lab: 'Read', L: [D('A colour chart. Tint depth along the top, crack width down the side. The pale rows are filled in. The deepest rows say the same thing in neat print:'), ['', '<p class="dim"><b>none on file. Wider crack needed.</b></p>'], ['ryo', 'Deeper colour, wider crack.'], ['aoi', 'They\u2019re not making them stronger. They\u2019re digging deeper.']] },
        { id: 'drawer', r: [150, 620, 290, 720], at: [220, 770], face: 3, lab: 'Open', key: 'cardB', L: [D('The card drawer. Index cards for every medallion that came back. Under them, a keycard stamped B.'), ['ryo', 'Upstairs.']] },
        { id: 'cases', r: [560, 380, 820, 460], at: [690, 510], face: 3, lab: 'Look', L: [D('Four glass cases, empty, each with a tint card: amber, blue, pink, gold.'), ['aoi', 'Our four. Their places were ready.']] }] },
    brk: { n: 'Central Tower \u00b7 Break Room', fl: '2', w: 1000, h: 900, T: 250, surf: 'wood', safe: 1, mus: 'c2night', block: [[230, 290, 380, 400], [400, 330, 600, 390], [360, 520, 640, 640], [830, 300, 890, 342]],
      doors: [{ id: 'ledg', side: 'W', p: 500, to: 'ledg', lab: 'HALL' }], vend: [VS('gwa1', 230, 290, 0), VS('gwa2', 310, 290, 1)] /* walk-through: in the entry camera's view, clear of the wall edge */, kit: { id: 'kitA', r: [830, 300, 890, 342], at: [860, 400], face: 3 },
      looks: [{ id: 'rota', r: [640, 40, 760, 190], at: [700, 300], face: 3, lab: 'Read', L: [D('The calendar. Tonight is circled twice in red. Under it, the night rota, pinned with a tack:'), ['', '<p class="dim">Eleven-forty. Four, full. <b>Elders\u2019 table: 40.</b></p>'], ['aoi', 'Forty what?'], ['ryo', 'Something he\u2019s counting.']] },
        { id: 'coats', r: [130, 80, 230, 240], at: [180, 300], face: 3, lab: 'Look', L: [D('A coat rack. Four long gray coats on the hooks, damp from the rain. A plain black disc sewn at every collar.'), ['aoi', 'Blanks. The staff don\u2019t want anything. They just carry.']] }] },
    teth: { n: 'Central Tower \u00b7 Tether Hall', fl: '3', w: 1280, h: 900, T: 250, surf: 'concrete', block: [[240, 340, 560, 430], [240, 570, 560, 660], [740, 570, 1060, 660], [820, 330, 1120, 410]],
      doors: [{ id: 'stdn', side: 'S', p: 640, to: 'ledg', lab: '' }, { id: 'gal', side: 'E', p: 480, to: 'gal', lab: 'GALLERY' }, { id: 'stup', side: 'N', p: 600, to: 'chamb', kind: 'stair', key: 'gauge', lock: 'The stair up is chained. A brass padlock shaped like a gauge face.' }],
      looks: [{ id: 'stands', r: [240, 340, 560, 440], at: [400, 490], face: 3, lab: 'Look', L: [D('Black iron stands. A dark thread runs from each one down into its own crack in the floor. Four carry the bosses\u2019 names. Those threads hang slack now, thin as hair.'), ['aoi', 'Our four. The threads went slack when we took them.'], ['ryo', 'And the rest?'], D('Older stands behind them. The names scratched off. Their threads still tight.')] },
        { id: 'log', r: [820, 330, 1120, 410], at: [970, 460], face: 3, lab: 'Read', L: [D('The tether log. Beside each boss, column after column: + every use. The last mark on each line is a night they lost.'), ['ryo', 'The nights we took them.'], ['aoi', 'Every win dug. Every loss stopped it.']] }] },
    gal: { n: 'Central Tower \u00b7 Crack Gallery', fl: '3', w: 1400, h: 900, T: 250, surf: 'wood', block: [[1120, 600, 1260, 710]],
      doors: [{ id: 'teth', side: 'W', p: 480, to: 'teth', lab: 'TETHERS' }, { id: 'trade', side: 'E', p: 480, to: 'trade', lab: 'COUNTER' }],
      looks: [{ id: 'marks', r: [380, 30, 920, 240], at: [650, 300], face: 3, lab: 'Read', L: [D('Two cracks climb the wall side by side, chalk names beside them: G\u014cDA. MASA. Chalk width marks every week, each dated. One mark per win.'), ['aoi', 'They measured them like children on a door frame.'], ['ryo', 'Growing.']] },
        { id: 'gauges', r: [180, 400, 1060, 470], at: [700, 520], face: 3, lab: 'Look', key: 'gauge', L: [D('A row of brass gauges. One hangs crooked, its face loose. Behind it, on a nail, a brass key shaped like a gauge face.'), ['ryo', 'The chain on the stair.']] },
        { id: 'shaft', r: [1120, 600, 1260, 710], at: [1190, 760], face: 3, lab: 'Look' }] },
    trade: { n: 'Central Tower \u00b7 Trade Counter', fl: '3', w: 1000, h: 900, T: 250, surf: 'wood', block: [[200, 380, 800, 480], [470, 500, 530, 530]],
      doors: [{ id: 'gal', side: 'W', p: 480, to: 'gal', lab: 'GALLERY' }],
      looks: [{ id: 'card', r: [380, 60, 620, 180], at: [500, 300], face: 3, lab: 'Read', L: [D('The price card: BRING IT FULL. WALK OUT STRONGER.'), D('On the back, in small print: Each step up = a wider crack.'), ['aoi', 'A stronger one is tied to a wider hole.'], ['ryo', 'So trading up digs faster.']] },
        { id: 'trays', r: [210, 386, 790, 426], at: [500, 530], face: 3, lab: 'Look', L: [D('Velvet trays of medallions in deep tints. Each one is tied by a thread that runs up the wall and out toward the gallery\u2019s widest crack.'), ['ryo', 'Bait.'], ['aoi', 'Don\u2019t touch them.']] }] },
    chamb: { n: 'Central Tower \u00b7 Crack Chamber', fl: '4', w: 1280, h: 900, T: 250, surf: 'concrete', block: [[180, 300, 250, 350], [150, 455, 1130, 475], [150, 625, 1130, 645]],
      open: [[90, 250, 1190, 455], [90, 475, 160, 625], [1120, 475, 1190, 625], [90, 645, 1190, 850]],
      doors: [{ id: 'stdn', side: 'S', p: 640, to: 'teth', lab: '' }, { id: 'meet', side: 'E', p: 360, to: 'meet', lab: 'MEETING' }, { id: 'elev', side: 'N', p: 600, to: 'elev', lab: 'LIFT HALL', key: 'express', lock: 'The lift hall door has a brass lock. The key isn\u2019t on its hook.' }],
      looks: [{ id: 'board', r: [860, 40, 1130, 180], at: [995, 300], face: 3, lab: 'Read', L: [D('The standing board. One line at the top, in gold: R \u00b7 36 / 40. Other cells listed below it. None above 39.'), ['ryo', 'Thirty-six.'], ['aoi', 'And forty is the Elders\u2019 table. Four short.'], ['ryo', 'Four medallions short.']] },
        { id: 'crack', r: [180, 480, 1100, 620], at: [640, 420], face: 0, lab: 'Look', L: [D('The widest crack in the building splits the floor between the railings. Light breathes up through it, cold and slow.'), ['aoi', 'This one\u2019s old. It goes under the roof.'], ['ryo', 'Don\u2019t lean on the rail.']] },
        { id: 'hook', r: [180, 300, 250, 350], at: [215, 400], face: 3, lab: 'Look', L: function () { return G().keys.express ? [D('A key hook marked EXPRESS. Empty. The key is in Ryo\u2019s pocket now.')] : [D('A key hook marked EXPRESS. Empty.'), ['aoi', 'Someone carries it.'], ['ryo', 'The Keeper.']]; } }] },
    meet: { n: 'Central Tower \u00b7 Meeting Room', fl: '4', w: 1000, h: 900, T: 250, surf: 'wood', safe: 1, mus: 'c2night', block: [[230, 290, 380, 400], [300, 400, 700, 560], [830, 300, 890, 342]],
      doors: [{ id: 'chamb', side: 'W', p: 500, to: 'chamb', lab: 'CHAMBER' }], vend: [VS('gwb1', 230, 290, 0), VS('gwb2', 310, 290, 1)] /* walk-through: in the entry camera's view, clear of the wall edge */, kit: { id: 'kitB', r: [830, 300, 890, 342], at: [860, 400], face: 3 },
      looks: [{ id: 'sched', r: [400, 450, 460, 500], at: [430, 610], face: 3, lab: 'Read', L: [D('The schedule, set at the head of the table: \u201cTrade-up: four, full. T to attend.\u201d'), ['aoi', 'Five chairs. Four bosses and Tetsu.'], ['ryo', 'Nobody\u2019s coming.']] },
        { id: 'letter', r: [570, 450, 630, 500], at: [600, 610], face: 3, lab: 'Read', L: [D('A carbon copy of a letter. To \u201cH, Tide-Gate\u201d. One line underlined:'), ['', '<p class="dim">\u201cThe old blood has woken.\u201d</p>'], ['aoi', 'Old blood. He means the Wardens.'], ['ryo', 'He means you.']] },
        { id: 'clock', r: [450, 70, 550, 170], at: [500, 300], face: 3, lab: 'Look', L: [D('The clock on the wall reads 11:40. It isn\u2019t running. Someone stopped it there.')] }] },
    elev: { n: 'Central Tower \u00b7 Elevator Hall', fl: '4', w: 1000, h: 900, T: 250, surf: 'stone', block: [],
      doors: [{ id: 'chamb', side: 'S', p: 500, to: 'chamb', lab: '' }, { id: 'lift', side: 'N', p: 500, to: 'roof', kind: 'express', floor: 'R' }],
      looks: [{ id: 'ban', r: [440, 260, 560, 400], at: [500, 450], face: 3, lab: 'Ban' }, { id: 'chalk', r: [130, 40, 360, 140], at: [250, 300], face: 3, lab: 'Look', L: [D('Chalk on the wall. Strokes in threes. Three groups of three. A fourth group, begun: one stroke.'), ['ryo', '{quiet}He counts.{/quiet}']] }] }
  };
  Object.keys(MORE).forEach(function (k) { R[k] = MORE[k]; });
  var ORDER = GW.ORDER = ['lob', 'sec', 'mail', 'dock', 'ledg', 'assay', 'brk', 'teth', 'gal', 'trade', 'chamb', 'meet', 'elev'];
  function rid(k) { return 'c2_gw_' + k; }
  function kOf(rk) { var m = /^gw([a-z]+)$/.exec(String(rk || '')); return m && R[m[1]] ? m[1] : null; }
  GW.kOf = kOf;
  function here() { return kOf(room()); }
  GW.here = here;
  function doorSpot(r, d) { var w = r.w, h = r.h, T = r.T, p = d.p;
    if (d.side === 'W') return { r: [0, p - 70, 90, p + 70], at: [120, p], face: 1, land: [140, p, 2] };
    if (d.side === 'E') return { r: [w - 90, p - 70, w, p + 70], at: [w - 120, p], face: 2, land: [w - 140, p, 1] };
    if (d.side === 'N') return { r: [p - 60, T - 160, p + 60, T], at: [p, T + 40], face: 3, land: [p, T + 60, 0] };
    return { r: [p - 65, h - 50, p + 65, h], at: [p, h - 30], face: 0, land: [p, h - 90, 3] }; }
  function defs() { Object.keys(R).forEach(function (k) { var r = R[k], id = rid(k); if (INT[id]) return; C2R['gw' + k] = id;
      var spots = []; r.doors.forEach(function (d) { var q = doorSpot(r, d); d.q = q; if (d.to === 'town') { spots.push({ id: 'exit', r: q.r, at: q.at, face: 0 }); return; }
        spots.push({ id: 'gw_d_' + k + '_' + d.id, r: q.r, at: q.at, face: q.face, lab: d.dead ? 'Look' : 'Go' }); });
      (r.vend || []).forEach(function (v) { spots.push(v); }); if (r.kit) spots.push({ id: 'gw_k_' + k, r: r.kit.r, at: r.kit.at, face: r.kit.face, lab: 'First aid' });
      (r.looks || []).forEach(function (l) { spots.push({ id: 'gw_l_' + k + '_' + l.id, r: l.r, at: l.at, face: l.face, lab: l.lab || 'Look' }); });
      var ent = r.doors[0].q.land;
      INT[id] = { id: id, n: r.n, w: r.w, h: r.h, src: 'world/gw_' + k + '.paint', tiles: 1, cell: 15, dg: 'c2', c2: 'gw' + k, deep: 1, safe: r.safe ? 1 : 0, c2lm: r.safe ? 0 : 1, mus: r.mus || 'c2complex', gw: k,
        open: r.open || [[90, r.T, r.w - 90, r.h - 50]], block: r.block.slice(), base: r.block.slice(), 'in': ent, back: ent, spots: spots };
      if (typeof TAGS_IN !== 'undefined') TAGS_IN[id] = {}; });
    var AMB = root.FFF_AMB_X = root.FFF_AMB_X || {};
    Object.keys(R).forEach(function (k) { AMB['gw' + k] = R[k].amb || { top: 'rgba(170,160,210,.16)', bot: 'rgba(20,14,34,.32)', rain: 0, motes: 6, lamps: [] }; });
    evg('rooms:' + Object.keys(R).length); }
  defs();

  /* ---------------- 2. paint: one canvas, the current room only (freed on the way out) ---------------- */
  var CV = null;
  /* the battle wipe snapshots INT[..].src through SWC: point it at the live room canvas, and at a 1px stub when it's freed (no 404) */
  function swc(k, cv) { try { if (typeof SWC !== 'object' || typeof BUILD === 'undefined') return; var src = 'world/gw_' + k + '.paint?v=' + BUILD;
      if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 1; cv.naturalWidth = R[k].w; cv.naturalHeight = R[k].h; } cv.complete = true; if (!cv.naturalWidth) { cv.naturalWidth = R[k].w; cv.naturalHeight = R[k].h; } SWC[src] = cv; } catch (e) {} }
  function freeCanvas() { if (CV) { try { CV.remove(); CV.width = CV.height = 1; } catch (e) {} var k0 = String(CV._gw || '').split(':')[0]; CV = null; if (R[k0]) swc(k0, null); evg('free:canvas'); } }
  function paint() { var k = here(); if (!k) { freeCanvas(); return; } var m = document.getElementById('wimap') || document.getElementById('world'); if (!m) return; var r = R[k], key = k + ':' + (GW.PKEY ? GW.PKEY(k) : '');
    if (!CV || CV._gw !== key) { freeCanvas(); CV = document.createElement('canvas'); CV.width = r.w; CV.height = r.h; CV._gw = key; var g = CV.getContext('2d');
      try { g.save(); (PAINT[k] || function () {})(g, r); g.restore(); sideWalls(g, r.w, r.h, r.T, r.doors.map(function (d) { return { side: d.side, p: d.p, lab: d.lab, kind: d.kind, dead: d.dead, floor: d.floor, reader: d.key ? (G().keys[d.key] ? '#40e070' : '#ff4040') : null }; })); } catch (e) { evg('err:paint:' + k + ':' + (e && e.message)); } }
    CV.id = 'gwRoom'; CV.style.cssText = 'position:absolute;left:0;top:0;width:' + r.w + 'px;height:' + r.h + 'px;pointer-events:none;z-index:1';
    document.querySelectorAll('#gwRoom').forEach(function (o) { if (o !== CV) o.remove(); }); if (CV.parentNode !== m) m.insertBefore(CV, m.firstChild); m.style.backgroundImage = 'none'; swc(k, CV); }
  GW.paint = paint; GW.freeCanvas = freeCanvas; later(0, function () { Object.keys(R).forEach(function (k) { if (!CV || String(CV._gw).split(':')[0] !== k) swc(k, null); }); });
  GW.PKEY = function (k) { return Object.keys(G().keys).sort().join(',') + (G().kit && G().kit[k] ? ':kit' : ''); };
  /* the room's machines + the SAFE ROOM plaque are DOM (the same .wvend tiles as town) */
  function popProps(k) { var r = R[k]; (r.vend || []).forEach(function (v) { var id = v.id.slice(2), e = document.createElement('i'), left = c2VmLeft(id) && c2S().vm[id] !== 0;
      e.className = 'wvend in' + (v.vm === 'food' ? ' food' : '') + (left ? '' : ' empty'); e.dataset.lv = id; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = (v.r[0] + 35) + 'px'; e.style.top = (v.r[3] - 6) + 'px'; e.style.zIndex = 100 + Math.round(v.r[3]); layer.appendChild(e); W.ints.push({ el: e }); }); }
  GW.popProps = popProps;


  /* ---------------- 2b. the staff: Gray Coat Hand / Channeler / Porter, Keeper Tsuge (code-painted rig sheets, tools/gwtower/rig) ---------------- */
  var CAST = GW.CAST = { hand: 'gw_hand', chan: 'gw_chan', port: 'gw_port', tsuge: 'gw_tsuge' };
  var CASTN = { gw_hand: 'Gray Coat Hand', gw_chan: 'Gray Coat Channeler', gw_port: 'Gray Coat Porter', gw_tsuge: 'Keeper Tsuge' };
  function alias(id, base, nm, port) { try {
      ['walk', 'idle', 'map', 'fig', 'kn', 'hurt', 'run', 'sit', 'lie', 'smile', 'fig_hurt'].forEach(function (s) { var own = ART[id + '_' + s]; if (own) IMG[id + '_' + s] = own; else if (IMG[base + '_' + s] && !IMG[id + '_' + s]) IMG[id + '_' + s] = IMG[base + '_' + s];
        if (typeof SHR !== 'undefined' && SHR[base + '_' + s] != null && SHR[id + '_' + s] == null) SHR[id + '_' + s] = SHR[base + '_' + s]; });
      if (typeof SHC !== 'undefined') { var CO = { walk: 8, run: 8, idle: 4, kn: 4, hurt: 4 }; Object.keys(CO).forEach(function (q) { if (ART[id + '_' + q]) SHC[id + '_' + q] = CO[q]; }); }
      if (typeof BW_IDS !== 'undefined') BW_IDS[id] = BW_IDS[base] || 1; if (typeof C2K !== 'undefined') C2K[id] = C2K.mb2_game || 1.15; if (typeof NM !== 'undefined') NM[id] = nm;
      if (typeof PT !== 'undefined') PT[id] = IMG[id + '_fig'] ? id + '_fig' : (PT[base] || base + '_fig');
      if (typeof PT_PAINT !== 'undefined') { if (port) { PT_PAINT[id] = port; PT_PAINT[id + '_fig'] = port; if (typeof PT_HAS !== 'undefined') PT_HAS[port + '_neutral'] = 1; } else if (PT_PAINT[base]) PT_PAINT[id] = PT_PAINT[base]; }
      if (typeof NOTICE !== 'undefined' && NOTICE[base] && !NOTICE[id]) NOTICE[id] = NOTICE[base];
      if (typeof SB_TYPE !== 'undefined') SB_TYPE[id] = id === 'gw_hand' || id === 'gw_chan' ? 'A' : 'G';
    } catch (e) { evg('err:alias:' + id); } }
  /* their cards (ch 'gw': never in Ryo's or Aoi's drop pool) and battle records; HP is the FFF_HPC table by group size, the record value is the solo fallback */
  var CARDS = [
    { id: 'gw_cuff', n: 'Coat Cuff', mv: 'punch', fl: 'Two short hits off the sleeve. No wasted motion.', t: 'atk', v: 4, hits: 2, art: 'gw_hand' },
    { id: 'gw_qstep', n: 'Quiet Step', mv: 'parry', fl: 'Half a step aside, and the hand comes back.', t: 'guard', v: 3, ctr: 2, art: 'gw_hand' },
    { id: 'gw_plain', n: 'Plain Punch', mv: 'punch', fl: 'Straight. Tidy. Nothing to read.', t: 'atk', v: 3, art: 'gw_hand' },
    { id: 'gw_thread', n: 'Draw Thread', mv: 'punch', fl: 'A dark thread pulled through your guard.', t: 'atk', v: 5, pierce: 1, art: 'gw_chan' },
    { id: 'gw_chant', n: 'Gray Chant', mv: 'aura', fl: 'A low murmur. The collar disc warms.', t: 'charge', buff: 2, art: 'gw_chan' },
    { id: 'gw_mend', n: 'Mend Thread', mv: 'heal', fl: 'The thread knits the cut shut.', t: 'heal', v: 4, art: 'gw_chan' },
    { id: 'gw_shell', n: 'Iron Shell', mv: 'aura', fl: 'Forearms up like a shutter.', t: 'guard', v: 5, art: 'gw_port' },
    { id: 'gw_crate', n: 'Crate Swing', mv: 'punch', fl: 'The whole weight of a freight crate, swung.', t: 'atk', v: 8, art: 'gw_port' },
    { id: 'gw_door', n: 'Hold the Door', mv: 'aura', fl: 'He fills the doorway. Nothing gets past.', t: 'guard', v: 6, art: 'gw_port' }];
  var CHR = {
    gw_hand: { title: 'Counter-fighter \u00b7 Central Tower', color: '#8a8d96', color2: '#18181e', hp: 32, tag: 'Counter-fighter: Quiet Step guards that hit back, then Coat Cuff doubles. Cold and tidy. Bait the counter, then hit hard.', quote: 'Floor\u2019s closed.', deck: { gw_cuff: 3, gw_qstep: 2, gw_plain: 2 } },
    gw_chan: { title: 'Caster \u00b7 Central Tower', color: '#9a9ca4', color2: '#1a1a20', hp: 32, gcap: 3, tag: 'Caster: Draw Thread pierces Guard, Gray Chant charges, Mend Thread heals. Low Guard. Take him first.', quote: '\u2026', deck: { gw_thread: 3, gw_chant: 2, gw_mend: 2, b_punch: 1 } },
    gw_port: { title: 'Heavy-Guard Bruiser \u00b7 Central Tower', color: '#7c7f88', color2: '#16161a', hp: 32, gcap: 6, tag: 'Heavy-Guard Bruiser: Iron Shell 5 and Hold the Door 6, then an 8-damage Crate Swing. Pierce breaks the shell.', quote: 'Nobody goes up.', deck: { gw_shell: 2, gw_door: 2, gw_crate: 2, b_punch: 1 } },
    gw_tsuge: { title: 'Lieutenant \u00b7 Crack Chamber', color: '#4e5058', color2: '#121216', hp: 56, gcap: 6, combo: true, tag: 'The Keeper. A Porter\u2019s frame with a Channeler\u2019s chant: Hold the Door 6, Crate Swing 8, one Gray Chant. He keeps the express-lift key.', quote: 'The key stays with me.', deck: { gw_door: 2, gw_crate: 2, gw_shell: 1, gw_chant: 1 } } };
  function castInit() { try {
      var CA = root.ENGINE && ENGINE.cards && ENGINE.cards(), CH = root.ENGINE && ENGINE.chars && ENGINE.chars();
      if (CA) CARDS.forEach(function (c) { if (CA[c.id]) return; var o = Object.assign({ ch: 'gw', rarity: 'common' }, c); o.art = [c.art + '_fig', 50, 26, 1.5]; CA[c.id] = o; });
      if (CH) Object.keys(CHR).forEach(function (id) { if (CH[id]) return; var f = id + '_fig'; CH[id] = Object.assign({ story: 1, voice: 'm', school: 'Central Tower', name: CASTN[id], fig: f, art: f, alt: f }, CHR[id]); });
      alias('gw_hand', 'c2_suit', CASTN.gw_hand, 'gwhand'); alias('gw_chan', 'c2_suit', CASTN.gw_chan, 'gwchan'); alias('gw_port', 'c2_suit', CASTN.gw_port, 'gwport'); /* their own painted portraits (portraits/gw*_neutral.webp), never the c2_suit one */ alias('gw_tsuge', 'c2_suit', CASTN.gw_tsuge, 'gwtsuge');
      if (root.FFF_HPC && FFF_HPC.LT) FFF_HPC.LT.gw_tsuge = 1;
      if (typeof CXD !== 'undefined') { CXD.gw_hand = { n: CASTN.gw_hand, k: 'Central Tower', img: 'gw_hand_fig', a: 'Long gray coat, a plain black disc at the collar. A Tower Hand: counters, then doubles.', b: 'Bait Quiet Step, then hit.' };
        CXD.gw_chan = { n: CASTN.gw_chan, k: 'Central Tower', img: 'gw_chan_fig', a: 'Shaved head, palms together. Draw Thread pierces Guard; Mend Thread heals.', b: 'Take him first.' };
        CXD.gw_port = { n: CASTN.gw_port, k: 'Central Tower', img: 'gw_port_fig', a: 'Huge, shaved, arms folded. Iron Shell and Hold the Door.', b: 'Pierce breaks the shell.' };
        CXD.gw_tsuge = { n: CASTN.gw_tsuge, k: 'Central Tower', img: 'gw_tsuge_fig', a: 'The Keeper of the Crack Chamber. Round specs, a scar through the brow, the express-lift key.', b: 'Break the door, then the chant.' }; }
      GW.castOk = 1; evg('cast:ok'); } catch (e) { evg('err:cast:' + (e && e.message)); } }
  GW.castInit = castInit;

  /* ---------------- 2c. the patrols: 24 men in 14 groups (the plan's room table: 7 solos, 4 pairs, 3 trios), never more than 3 a group.
   * Each group has its own team id, so a touch fight takes exactly that group (the engine's f.team rule) and no one else joins.
   * Floors are level 9 (FFF_HPC: 5 + four medallions). Beaten men stay beaten (G().down). ---------------- */
  var H_ = 'gw_hand', C_ = 'gw_chan', P_ = 'gw_port', T_ = 'gw_tsuge';
  var MEN = GW.MEN = {
    lob: [{ ids: [H_], at: [560, 400], tr: 90 }, { ids: [H_], at: [800, 740], tr: 90 }], /* in the entry camera's view (x ~405-875 from the street door), not off at the wings */
    sec: [{ ids: [P_, H_], at: [500, 650], tr: 140 }],
    mail: [{ ids: [H_], at: [250, 700], tr: 120 }, { ids: [H_, C_], at: [750, 380], tr: 120 }],
    dock: [{ ids: [P_, H_, C_], at: [800, 620], tr: 160 }],
    ledg: [{ ids: [H_], at: [900, 505], tr: 120 }, { ids: [C_, P_], at: [400, 505], tr: 120 }],
    assay: [{ ids: [C_, P_], at: [500, 700], tr: 140 }],
    teth: [{ ids: [C_, C_, H_], at: [650, 500], tr: 180 }],
    gal: [{ ids: [C_], at: [450, 560], tr: 150 }, { ids: [H_], at: [900, 700], tr: 150 }],
    trade: [{ ids: [P_], at: [500, 650], tr: 160 }],
    chamb: [{ ids: [T_, P_, C_], at: [900, 350], tr: 160, keeper: 1 }] };
  function down() { var g = G(); g.down = g.down || {}; return g.down; }
  function free(x, y) { if (okAt(x, y)) return [x, y]; for (var r = 20; r < 200; r += 20) for (var a = 0; a < 6.28; a += 0.5) { var X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; if (okAt(X, Y)) return [X, Y]; } return [x, y]; }
  function popMen(k) { var L = MEN[k]; if (!L || !live()) return; var Dn = down(), lv = 9; try { lv = FFF_HPC.lv(); } catch (e) {}
    L.forEach(function (gp, gi) { var team = 'gw_' + k + '_' + gi;
      gp.ids.forEach(function (id, i) { var key = team + '_' + i; if (Dn[key]) return; var p = free(gp.at[0] + (i - (gp.ids.length - 1) / 2) * 46, gp.at[1] + (i % 2) * 18);
        var s = intSprite(id + '_map', SPH * (C2K[id] || 1.15), 'dgfoe'); s.el.classList.add('foe', 'c2foe', 'gwfoe'); s.el.dataset.cel = 1; s.x = p[0]; s.y = p[1]; place(s, 0);
        W.dgF.push({ key: key, id: id, s: s, hx: s.x, hy: s.y, tx0: gp.at[0], ty0: gp.at[1], tr: gp.tr, c2: 1, grp: team, crew: team, team: team, gwK: gp.keeper ? 1 : 0, tx: null, ty: null, wait: 0.8 + Math.random() * 1.5, st: 'walk', stun: 0, lv: lv }); }); });
    evg('men:' + k + ':' + W.dgF.length); }
  GW.popMen = popMen;
  function menLeft(k) { var Dn = down(), n = 0; (MEN[k] || []).forEach(function (gp, gi) { gp.ids.forEach(function (id, i) { if (!Dn['gw_' + k + '_' + gi + '_' + i]) n++; }); }); return n; }
  GW.menLeft = menLeft;
  GW.menTotal = function () { var n = 0, g = 0; Object.keys(MEN).forEach(function (k) { MEN[k].forEach(function (gp) { g++; n += gp.ids.length; }); }); return { men: n, groups: g }; };
  function afterWin(ks) { var Dn = down(), keeper = false; ks.forEach(function (k) { if (/^gw_[a-z]+_\d+_\d+$/.test(k)) { Dn[k] = 1; if (/^gw_chamb_0_/.test(k)) keeper = true; } }); sv();
    var rk = here(); if (rk && MEN[rk] && !menLeft(rk)) evg('clear:' + rk);
    if (keeper && !menLeft('chamb') && !G().keys.express) whenFree(function () { lockIn(1);
      talk([D('Tsuge sits down hard against the railing. His specs hang off one ear.'), ['gw_tsuge', 'The key\u2026 was never going to stop you. It was only meant to slow you.'], ['ryo', 'For who?'], ['gw_tsuge', 'He\u2019s counting. Go on. He\u2019s nearly done.'], D('A brass key on a ring slides out of his coat. EXPRESS.')],
        function () { lockIn(0); giveKey('express'); }); }); }
  ARRIVE.chamb = function (first) { if (!first || !live() || G().keys.express) return; lockIn(1);
    talk([D('Light breathes up through the crack in the floor. Across the railings, a heavy man in a long gray coat closes a ledger and takes off his specs to clean them.'), ['gw_tsuge', 'Tsuge. I keep this room.'], ['gw_tsuge', 'Four of them were meant to walk in here tonight with their medallions full. Two children walked in instead.'],
      ['aoi', 'The key to the lift.'], ['gw_tsuge', 'On my person. Where it stays.']].concat(pp({ fierce: [['ryo', 'Then we take it off your person.']], strategic: [['aoi', 'He\u2019s a Porter with a Channeler\u2019s chant. Break the guard, then him.']], balanced: [['ryo', 'We\u2019ll see.']] })), function () { lockIn(0); }); };

  /* ---------------- 2d. Ban at the express-lift gate (room 13). CH2BAN's fight (fightBan 4, counters read, Cold Rain) with the plan's HP:
   * 40 / 60 / 72 / 84 (Weaker / Normal / Stronger / Strongest, the level-10 lieutenant row). No adds. Win -> the canon reveal + the Tower
   * additions (the lift takes his dark, Sota, no redemption); loss -> CH2BAN's towerLoss (he hasn't moved from the gate), then try again. ---------------- */
  var BAN_HP = GW.BAN_HP = { weak: 40, normal: 60, strong: 72, max: 84 };
  function banHp() { var d = 'normal'; try { d = FFF_HPC.diff(); } catch (e) {} return BAN_HP[d] || 60; }
  GW.banHp = banHp;
  function banUp() { var e = E(); return live() && !e.banRe; }
  function popBan(k) { if (k !== 'elev' || !banUp()) return; try { var b = c2Npc('enforcer', 500, 352, D_); b.el.classList.add('foe', 'gwban'); W.c2n.ban = b; W.c2n.gwBan = b; } catch (e) { evg('err:ban:pop'); } }
  function banTalk() { var e = E(); if (!banUp() || busy()) return true; if (GW.banGo && (Date.now() - GW.banGo < 6000 || (root.FFF_UI && FFF_UI.ST && FFF_UI.ST.b))) return true; GW.banGo = Date.now(); /* one talk -> one fight (the arrival and a re-pop could both ask) */ var b = W.c2n && W.c2n.gwBan; if (b) try { c2Face(W.ryo, b.x, b.y); } catch (eF) {}
    var L = e.gwBanMet ? [['enforcer', 'Again.'], ['ryo', '{quiet}Together.{/quiet}']]
      : [D('The Elevator Hall. A brass express lift behind a folding gate. Chalk strokes on the wall in threes. Ban stands in front of the gate, hands low. The dark on him is the thickest yet.'), ['enforcer', 'You came.', { cam: 'bars+push', z: 1.5, ms: 2400 }], ['ryo', 'You told me to.'], ['enforcer', 'Count\u2019s at three.'], ['ryo', 'Then I finish it.'],
        ['enforcer', 'Guard. Strike. Reset. You always reset.']].concat(pp({ fierce: [['ryo', '{quiet}Not tonight.{/quiet}']], strategic: [['aoi', 'Strings, then the double. Brace when he starts counting.']], balanced: [['aoi', 'Together.']] }));
    lockIn(1); talk(L, function () { e.gwBanMet = 1; e.banMet = 1; sv(); lockIn(0); evg('ban:fight:' + banHp());
      GW.banGo = Date.now(); try { CH2BAN.fightBan(4, { c2ban: 1, banHp: banHp(), dgm: 'c2_gw_elev', gwBan: 1 }); } catch (eB) { evg('err:ban:fight:' + (eB && eB.message)); } }); return true; }
  GW.banTalk = banTalk;
  ARRIVE.elev = function (first) { if (banUp()) whenFree(banTalk); };
  function gwBanWin() { var e = E(), b = W.c2n && W.c2n.gwBan; lockIn(1); evg('ban:won');
    var L = [D('Ban goes to one knee. The dark on him thins and gutters out. It is the first time Ryo has seen him without it.'), D('Ryo stands over him, breathing. He does not hit him again.'), ['enforcer', '{slow}\u2026Four.{/slow}', { cam: 'bars+push', z: 1.5, ms: 2600 }], ['enforcer', 'No. That one\u2019s yours.'],
      D('Behind the gate the express lift chimes. The last of the dark on Ban lifts off him like smoke and is drawn up through the ceiling.'), ['ryo', 'He\u2019s taking it back.'], ['enforcer', 'He always does. So do I.'], ['ryo', 'Like you took Gouki\u2019s off Sota.'], ['enforcer', 'Who?']]
      .concat(pp({ fierce: [['ryo', '{shout}Say his name. Sota.{/shout}', { mood: 'rage' }], ['enforcer', 'I don\u2019t keep names. I keep counts.']], strategic: [['ryo', '{brisk}You stopped hearing me coming.{/brisk}'], ['enforcer', 'That\u2019s how I knew.']], balanced: [D('Ryo turns away from him.'), ['aoi', 'Nobody\u2019s coming back for you, Ban.']] }),
      [['enforcer', 'It was never mine.'], ['enforcer', 'I carried it. He gave it.'], ['ryo', 'Who?'], ['enforcer', 'Look up.'], D('The ceiling. The roof above it.'), ['enforcer', '{slow}Kager\u014d.{/slow}', { cam: 'bars+push', z: 1.6, ms: 2800 }], ['aoi', '\u2026The roof shrine.'], ['enforcer', 'He\u2019s been waiting for you since the school.'],
        ['ryo', 'Sota. The school. Every kid you handed one to. Would you do it again?'], D('Ban looks up at him from one knee. Then he starts counting, out loud, in time with Ryo\u2019s breathing.'), ['enforcer', '{slow}One. Two. Three.{/slow}'], ['enforcer', '{quiet}\u2026I\u2019m doing it right now.{/quiet}'], D('Cold to the end. The gate stands open.')]);
    talk(L, function () { e.kgRevealed = 1; e.banRe = 1; sv(); try { CH2BAN.kgSync(); } catch (eK) {} evg('kagero:reveal');
      if (b && b.el) { b.el.classList.add('out'); later(500, function () { try { b.el.remove(); } catch (eR) {} }); } W.c2n.ban = null; W.c2n.gwBan = null;
      try { CXD.enforcer.b = 'Beaten at the Central Tower lift gate. He named the man on the roof, and counted to the end.'; } catch (eC) {} try { c2sLocksSync(); } catch (eL) {}
      lockIn(0); paint(); try { toast('The express lift is open. Roof.'); } catch (eT) {} }); }
  GW.banWin = gwBanWin;
  /* Erik (P4 call 1): the lift ride restores Ryo and Aoi to full before Kagero (Aoi's battle HP is per fight; SAVE.hp is the carried one) */
  function liftHeal() { try { var h0 = SAVE.hp; SAVE.hp = MAXHP; save(); hud(); if (typeof vitFlo === 'function' && MAXHP > h0) vitFlo('hp', MAXHP - h0); try { AU.play('pl_heal', { gain: 0.5 }); } catch (eA) {} evg('lift:heal:' + h0 + '>' + MAXHP); } catch (e) { evg('err:heal:' + (e && e.message)); } }
  GW.liftHeal = liftHeal;
  function liftUp() { var e = E(); if (busy()) return true; if (!e.banRe) { if (banUp()) return banTalk(); return true; }
    if (e.bossWon) { lockIn(1); talk([D('The express lift hums. The roof is quiet now.')], function () { lockIn(0); }); return true; }
    lockIn(1); talk([D('The gate folds back. The express lift rises, slow, past the last floor.'), D('Thirteen floors of quiet. Aoi re-tapes Ryo\u2019s knuckles, then her own. Breath comes back. Hands stop shaking.'), ['aoi', 'Full tank. Roof.']], function () { lockIn(0); evg('lift:roof'); liftHeal();
      try { intFade(function () { W.dlg = false; c2Go('roof'); try { AU.play('door', { gain: 0.55 }); } catch (eA) {} }, function () { try { c2Arrive('roof'); } catch (e2) {} }); } catch (eE) { c2Go('roof'); } }); return true; }
  GW.liftUp = liftUp;

  /* ---------------- 2e. battle stages: the Tower's own painted backdrops (FFF_C2BT engine: painted ONCE into its cached still, lights on
   * the battle rAF only, nothing ticks outside a fight). gw_tower = an office floor (every floor patrol, Tsuge), gw_gate = the express-lift
   * gate (Ban), gw_roof = the roof, the chained hokora and the oldest crack (Kagero). 720 x 1280 image space, wall seam H0 = 330. ---------------- */
  var BI = '#1a1220', BH0 = 330, BVP = [360, -260];
  function bR(x, X, Y, w, h, f, lw) { x.fillStyle = f; x.fillRect(X, Y, w, h); if (lw !== 0) { x.strokeStyle = BI; x.lineWidth = lw || 3; x.strokeRect(X, Y, w, h); } }
  function bP(x, P, f, lw) { x.beginPath(); x.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) x.lineTo(P[i][0], P[i][1]); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } if (lw !== 0) { x.strokeStyle = BI; x.lineWidth = lw || 3; x.stroke(); } }
  function bG(x, y0, y1, a, b) { var g = x.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
  function bPool(x, X, Y, rx, ry, col, a) { x.save(); x.globalCompositeOperation = 'lighter'; x.translate(X, Y); x.scale(1, ry / rx); var g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(' + col + ',' + a + ')'); g.addColorStop(1, 'rgba(' + col + ',0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 6.2832); x.fill(); x.restore(); }
  function bFx(u, y) { return BVP[0] + (u - BVP[0]) * (y - BVP[1]) / (1280 - BVP[1]); }
  function bFloor(x, far, near, line, cols, rows) { x.fillStyle = bG(x, BH0, 1280, far, near); x.fillRect(0, BH0, 720, 950); x.strokeStyle = line; x.lineWidth = 2;
    for (var i = -cols; i <= cols * 2; i++) { var u = -360 + i * (1440 / cols); x.beginPath(); x.moveTo(bFx(u, BH0), BH0); x.lineTo(bFx(u, 1280), 1280); x.stroke(); }
    for (var j = 1; j < rows; j++) { var y = BH0 + 950 * Math.pow(j / rows, 1.55); x.beginPath(); x.moveTo(0, y); x.lineTo(720, y); x.stroke(); }
    x.fillStyle = bG(x, BH0, BH0 + 70, 'rgba(10,6,16,.45)', 'rgba(10,6,16,0)'); x.fillRect(0, BH0, 720, 70); }
  function bVign(x, a) { var g = x.createRadialGradient(360, 760, 300, 360, 760, 900); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,4,14,' + a + ')'); x.fillStyle = g; x.fillRect(0, 0, 720, 1280); }
  function bCrack(x, P, col, w) { x.save(); x.lineJoin = 'round'; x.strokeStyle = 'rgba(' + col + ',.35)'; x.lineWidth = w * 4; x.beginPath(); P.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke();
    x.strokeStyle = 'rgba(' + col + ',1)'; x.lineWidth = w; x.stroke(); x.restore(); }
  function bText(x, s, X, Y, px, col) { x.font = '900 ' + px + 'px "Noto Sans CJK JP",system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, X, Y); }
  function paintBtTower(x) { var i;
    bR(x, 0, 0, 720, BH0, '#3b3f4b', 0); for (i = 0; i < 720; i += 90) bR(x, i, 60, 2, BH0 - 60, 'rgba(10,8,18,.35)', 0);
    bR(x, 0, 0, 720, 58, '#2a2d37', 0); for (i = 0; i < 4; i++) { bR(x, 40 + i * 175, 18, 120, 16, '#e8f0f4', 2); } /* ceiling tubes */
    bR(x, 0, 56, 720, 4, '#1c1e26', 0);
    /* the frosted partition: three glass bays with half-down blinds, a dark office behind */
    for (i = 0; i < 3; i++) { var gx = 150 + i * 145; bR(x, gx, 104, 130, 176, '#5c6b7c', 4); bR(x, gx + 6, 110, 118, 164, '#2b3442', 0); for (var b = 0; b < 9; b++) bR(x, gx + 6, 110 + b * 9, 118, 5, '#9aa8b6', 0); bR(x, gx + 6, 196, 118, 78, 'rgba(160,190,215,.18)', 0); }
    /* the Wardens' notice board (left) + clock, filing cabinets and a water cooler at the wall foot */
    bR(x, 26, 120, 100, 80, '#6a5a44', 3); bR(x, 34, 128, 84, 64, '#c8b892', 0); [[40, 134, '#f4f0e4'], [74, 140, '#e8e0f0'], [48, 164, '#f0e6c8'], [86, 168, '#f4f0e4']].forEach(function (n) { bR(x, n[0], n[1], 26, 20, n[2], 1.5); });
    x.beginPath(); x.arc(636, 120, 24, 0, 6.2832); x.fillStyle = '#e8e4da'; x.fill(); x.strokeStyle = BI; x.lineWidth = 3; x.stroke(); x.beginPath(); x.moveTo(636, 120); x.lineTo(636, 104); x.moveTo(636, 120); x.lineTo(648, 126); x.stroke();
    for (i = 0; i < 2; i++) { bR(x, 20 + i * 62, 226, 58, 110, '#5a6070', 3); for (var d = 0; d < 3; d++) { bR(x, 26 + i * 62, 234 + d * 33, 46, 27, '#6a7080', 2); bR(x, 42 + i * 62, 244 + d * 33, 14, 4, '#c8ccd4', 0); } }
    bR(x, 618, 236, 56, 100, '#d8dce4', 3); bP(x, [[628, 236], [664, 236], [658, 196], [634, 196]], 'rgba(150,200,240,.7)', 3); bR(x, 630, 262, 32, 10, '#3a7ac0', 1.5);
    /* the crack runs up the wall here too: a thin purple seam through the plaster */
    bCrack(x, [[560, BH0], [552, 290], [566, 250], [548, 196], [560, 140], [552, 70]], '190,140,255', 2.5);
    bR(x, 0, BH0 - 8, 720, 8, '#24262e', 0);
    bFloor(x, '#4a4e5a', '#2c2f38', 'rgba(20,18,30,.35)', 8, 12); /* carpet tile */
    for (i = 0; i < 4; i++) bPool(x, 100 + i * 175, BH0 + 40, 210, 60, '232,240,244', 0.1);
    bPool(x, 556, BH0 + 10, 70, 22, '190,140,255', 0.25); bVign(x, 0.55); }
  function paintBtGate(x) { var i;
    bR(x, 0, 0, 720, BH0, '#2b2630', 0); for (i = 0; i < 720; i += 120) { bR(x, i, 0, 118, BH0, i % 240 ? '#332d38' : '#2e2934', 0); bR(x, i + 2, 0, 2, BH0, 'rgba(255,255,255,.05)', 0); } /* dark marble */
    bR(x, 210, 34, 300, 50, '#7a6238', 3); x.beginPath(); x.arc(360, 84, 44, Math.PI, 0); x.fillStyle = '#c8a050'; x.fill(); x.strokeStyle = BI; x.lineWidth = 3; x.stroke(); /* the brass floor dial */
    for (i = 0; i <= 8; i++) { var a = Math.PI + i * Math.PI / 8; x.beginPath(); x.moveTo(360 + Math.cos(a) * 34, 84 + Math.sin(a) * 34); x.lineTo(360 + Math.cos(a) * 42, 84 + Math.sin(a) * 42); x.strokeStyle = '#3a2a14'; x.lineWidth = 2; x.stroke(); }
    x.beginPath(); x.moveTo(360, 84); x.lineTo(360 + Math.cos(-0.35) * 38, 84 + Math.sin(-0.35) * 38); x.strokeStyle = '#8a1a1a'; x.lineWidth = 4; x.stroke(); bText(x, 'EXPRESS', 360, 60, 16, '#f4e4b0');
    bR(x, 230, 96, 260, 234, '#5a5e68', 4); bR(x, 240, 106, 118, 224, '#8a909c', 2); bR(x, 362, 106, 118, 224, '#8a909c', 2); bR(x, 357, 106, 6, 224, '#2a2c34', 0);
    for (i = 0; i < 6; i++) bR(x, 248 + (i % 2) * 122, 120 + Math.floor(i / 2) * 70, 102, 1.5, 'rgba(255,255,255,.18)', 0);
    /* the scissor gate, drawn across the doors (brass lattice) */
    x.save(); x.beginPath(); x.rect(232, 98, 256, 232); x.clip(); x.strokeStyle = '#b8903c'; x.lineWidth = 4; for (i = -6; i < 14; i++) { x.beginPath(); x.moveTo(232 + i * 30, 98); x.lineTo(232 + i * 30 + 116, 330); x.moveTo(232 + i * 30 + 116, 98); x.lineTo(232 + i * 30, 330); x.stroke(); } x.restore();
    for (i = 0; i < 9; i++) bR(x, 232 + i * 31, 96, 6, 236, '#a07a30', 1.5);
    bR(x, 520, 196, 34, 64, '#c8a050', 3); x.beginPath(); x.arc(537, 216, 8, 0, 6.2832); x.fillStyle = '#f0e0b0'; x.fill(); x.stroke(); x.beginPath(); x.arc(537, 242, 8, 0, 6.2832); x.fillStyle = '#5a4020'; x.fill(); x.stroke();
    [[90, 1], [630, -1]].forEach(function (L) { bR(x, L[0] - 16, 90, 32, 48, '#3a3036', 3); bP(x, [[L[0] - 22, 138], [L[0] + 22, 138], [L[0] + 14, 158], [L[0] - 14, 158]], '#e8c88a', 3); });
    bR(x, 0, BH0 - 8, 720, 8, '#1a161e', 0);
    bFloor(x, '#3a3440', '#1c1822', 'rgba(220,200,160,.12)', 6, 10); /* polished stone */
    [[90, '255,200,130'], [630, '255,200,130'], [360, '255,220,160']].forEach(function (s) { x.save(); x.globalCompositeOperation = 'lighter'; var g = x.createLinearGradient(0, BH0, 0, 1000); g.addColorStop(0, 'rgba(' + s[1] + ',.12)'); g.addColorStop(1, 'rgba(' + s[1] + ',0)'); x.fillStyle = g; x.beginPath(); x.ellipse(s[0], 660, 40, 330, 0, 0, 6.2832); x.fill(); x.restore(); });
    bPool(x, 360, 120, 220, 110, '255,210,140', 0.28); bVign(x, 0.65); }
  var ROOF_CRACK = [[205, BH0 + 4], [184, 420], [200, 520], [152, 640], [170, 760], [112, 900], [128, 1040], [70, 1200], [82, 1280]]; /* out from under the shrine, down the left side, clear of the fighters' lane (x 250-470) */
  function paintBtRoof(x) { var i, Rn = 7; function rnd() { Rn = (Rn * 16807) % 2147483647; return (Rn - 1) / 2147483646; }
    x.fillStyle = bG(x, 0, BH0, '#0a0b1a', '#26203a'); x.fillRect(0, 0, 720, BH0);
    for (i = 0; i < 70; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.2 + rnd() * 0.6) + ')'; x.fillRect(rnd() * 720, rnd() * 200, 2, 2); }
    /* the town's lamps far below, over the parapet */
    for (i = 0; i < 14; i++) { var bx = i * 54 - 8, bh = 30 + rnd() * 70; bR(x, bx, 268 - bh, 50, bh + 20, ['#16142a', '#1c1a30', '#141224'][i % 3], 0); for (var w = 0; w < 4; w++) if (rnd() < 0.55) bR(x, bx + 8 + (w % 2) * 20, 278 - bh + Math.floor(w / 2) * 16, 9, 7, rnd() < 0.6 ? '#ffd88a' : '#ff9a6a', 0); }
    for (i = 0; i < 26; i++) bPool(x, rnd() * 720, 262 + rnd() * 20, 18, 8, '255,200,120', 0.35);
    /* parapet + the water tank (right) */
    bR(x, 0, 276, 720, 28, '#4a4654', 3); bR(x, 0, 300, 720, 30, '#3a3644', 0);
    bR(x, 572, 150, 120, 120, '#585462', 3); for (i = 0; i < 4; i++) bR(x, 572, 166 + i * 26, 120, 4, '#403c4a', 0); bR(x, 584, 270, 10, 34, '#2a2632', 2); bR(x, 670, 270, 10, 34, '#2a2632', 2);
    /* the hokora: a small roof shrine, its doors chained and padlocked; the oldest crack runs out from under it */
    bP(x, [[118, 168], [292, 168], [262, 132], [148, 132]], '#5a2a26', 3); bP(x, [[106, 172], [304, 172], [292, 160], [118, 160]], '#3a1a18', 3);
    bR(x, 134, 172, 142, 128, '#7a5236', 3); bR(x, 150, 186, 52, 104, '#4a2c1c', 2); bR(x, 208, 186, 52, 104, '#4a2c1c', 2);
    x.save(); x.strokeStyle = '#8c8c96'; x.lineWidth = 5; x.setLineDash([9, 5]); x.beginPath(); x.moveTo(146, 196); x.lineTo(264, 280); x.moveTo(264, 196); x.lineTo(146, 280); x.stroke(); x.restore();
    bR(x, 196, 228, 18, 20, '#a8a8b0', 2); bR(x, 112, 300, 186, 12, '#2a2026', 2); bR(x, 132, 92, 6, 76, '#c8323a', 2); bR(x, 272, 92, 6, 76, '#c8323a', 2); bR(x, 118, 92, 174, 10, '#c8323a', 2); /* a little torii frame */
    bR(x, 0, BH0 - 6, 720, 6, '#1a1620', 0);
    bFloor(x, '#3e3a46', '#24212a', 'rgba(10,8,16,.4)', 6, 9); /* roof concrete slabs */
    bCrack(x, ROOF_CRACK, '255,210,150', 4); bPool(x, 205, BH0 + 20, 120, 40, '255,200,140', 0.4);
    [[60, 420], [660, 420]].forEach(function (p) { bR(x, p[0] - 5, 330, 10, 90, '#3a3640', 2); bPool(x, p[0], 330, 60, 30, '255,190,120', 0.3); }); /* two roof lamps */
    bVign(x, 0.6); }
  function ropesRoof(x, t) { /* the crack breathes (one stroke a frame, battle rAF only) */ x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.25 + 0.2 * Math.sin(t * 1.7); bCrack(x, ROOF_CRACK, '255,200,140', 6); x.restore(); }
  function btInit() { var BT = root.FFF_C2BT; if (!BT || !BT.ROOMS || BT._gw) return; BT._gw = 1;
    BT.ROOMS.gw_tower = { name: 'Central Tower \u00b7 office floor', paint: paintBtTower, rain: 0, mood: 'room', feet: 52, motes: 8,
      lights: [[100, 26, '232,240,244', 110, 0.22, 'flick'], [275, 26, '232,240,244', 110, 0.22, 'flick'], [450, 26, '232,240,244', 110, 0.22, 'flick'], [625, 26, '232,240,244', 110, 0.22, 'flick'], [556, 200, '190,140,255', 60, 0.18, 'lamp']] };
    BT.ROOMS.gw_gate = { name: 'Central Tower \u00b7 express-lift gate (Ban)', paint: paintBtGate, rain: 0, mood: 'room', feet: 52, motes: 10,
      lights: [[90, 148, '255,200,130', 80, 0.32, 'lantern'], [630, 148, '255,200,130', 80, 0.32, 'lantern'], [360, 84, '255,210,140', 90, 0.2, 'lamp']] };
    BT.ROOMS.gw_roof = { name: 'Central Tower \u00b7 roof (Kager\u014d)', paint: paintBtRoof, rain: 0, mood: 'room', feet: 52, motes: 14, ropes: ropesRoof,
      lights: [[60, 330, '255,190,120', 70, 0.3, 'lamp'], [660, 330, '255,190,120', 70, 0.3, 'lamp'], [205, 340, '255,210,150', 90, 0.3, 'lantern']] };
    BT.KEY.c2_gw_tower = 'gw_tower'; BT.KEY.c2_gw_gate = 'gw_gate'; BT.KEY.c2_gw_roof = 'gw_roof';
    var rm0 = BT.room; BT.room = function (story) { try { if (on()) { var c = (story && story.ctx) || {}, dm = String(c.dgm || ''), hk = here();
          if (c.gwBan || dm === 'c2_gw_elev' || hk === 'elev') return 'c2_gw_gate';
          if (/^c2_gw_/.test(dm) || hk) return 'c2_gw_tower';
          if (c.c2boss || c.c2lm === 'roof' || /lm_roof/.test(String(c.dgk || '')) || c2Room() === 'roof') return 'c2_gw_roof'; } } catch (e) {} return rm0.apply(this, arguments); };
    GW.BT = { tower: paintBtTower, gate: paintBtGate, roof: paintBtRoof }; }
  /* ---------------- 2f. the roof (P4b): Kagero's added lines (plan, Lines); no remorse, no plea ---------------- */
  function roofLines(L) { var out = [], a = { mood: 'calm' };
    L.forEach(function (l) { out.push(l); if (!l || l[0] !== 'c2_boss') return; var t = String(l[1] || '');
      if (/Four of my medallions/.test(t)) out.push(['c2_boss', '{slow}Thirty-six.{/slow}{p} You cost me four.', a]);
      else if (/I only gave this city what it wanted/.test(t)) out.push(['c2_boss', 'Desire isn\u2019t a sin.{p} {slow}It\u2019s a shovel.{/slow}', a]);
      else if (/one door is never enough/.test(t)) out.push(D('Behind him, light leaks between the chained doors of the roof shrine. A thin line, breathing.'), ['c2_boss', 'Look at that light.{p} That is a small crack.{p} {slow}Think what a wide one passes.{/slow}', a]); });
    return out; }
  GW.roofLines = roofLines;
  /* ---------------- 2g. the finale (P4c): stop the flow, close nothing. Kagero's fate stays open (no ash); the rank slip; Genji's strongbox
   * (a seed, e.gwBox); a placeholder wrap card with no Chapter Three link of its own. ---------------- */
  var SLIP = 'R 36. Table of 40: lowest seat, H (41). Tide-Gate.';
  function towerOut() { var c = { mood: 'calm' }, n = { mood: 'neutral' };
    return [D('The gray medallion splits in two. The chains fall off the hokora doors.'),
      D('Behind them the line of light thins, and thins, down to a hairline. It doesn\u2019t close.'),
      ['c2_boss', 'Hah\u2026 blade\u2026 and flame\u2026 still\u2026', c], ['c2_boss', 'This was one door.{p} {slow}My people hold deeper ones.{/slow}', c],
      ['c2_boss', 'You\u2019ve stopped a flow, child.{p} You haven\u2019t shut a thing.{p} {slow}You can\u2019t. Only the table can.{/slow}', c],
      D('Smoke rolls off the roof edge in one long breath. When it clears, the gray coat is gone. Something small and pale lies where he stood.'),
      ['ryo', '\u2026Where did he go?', n], ['aoi', 'Not down the stairs.', n],
      D('Aoi picks it up. A gray card, one line in brush ink: <b>' + SLIP + '</b>'),
      ['aoi', 'Thirty-six. That\u2019s a seat, not a score.', n], ['ryo', 'So he wasn\u2019t the top either.', n], ['aoi', 'Forty seats. And an \u201cH\u201d at the Tide-Gate.', n],
      D('Ryo looks back at the shrine. The hairline is still there, faint, breathing.'),
      ['aoi', 'It\u2019s still there.', n], ['ryo', 'Like the one under the main court.', n],
      ['aoi', '{quiet}Kazan\u2026{/quiet}{p} the city\u2019s lights. They\u2019re warmer.', n], ['ryo', 'Quieter.', n], ['aoi', 'Not finished.{p} Just\u2026 next.', n]]; }
  GW.towerOut = towerOut; GW.SLIP = SLIP;
  /* Erik (P4 call 2): the two "Men in the Dark" (c2_gray) flank Kagero on the roof (a live night-quest pop that only skips them on the NEXT visit,
   * once ch2done). With him gone they no longer fit: they go with his smoke (the smoke line, or ch2done at the latest). */
  function grayOut() { try { if (c2Room() !== 'roof') return; var d = document.getElementById('wdlg'), smoke = d && /Smoke rolls off the roof edge/.test(d.textContent || '');
      if (!smoke && !c2S().e.ch2done) return; var L = document.querySelectorAll('[data-npc="c2_gray"]'); if (!L.length) return;
      Array.prototype.forEach.call(L, function (e) { e.style.transition = 'opacity .6s'; e.style.opacity = '0'; setTimeout(function () { e.remove(); }, 650); }); evg('grays:out:' + L.length); } catch (e) {} }
  GW.grayOut = grayOut;
  function epilogue() { var e = E(), g = G(); if (g.epi) return; g.epi = 1; e.gwSlip = 1; sv(); lockIn(1); evg('epi:start');
    var L = [D('Kurogane Gym. Before dawn. The mat is still cold.'),
      D('Genji sets an iron strongbox on the bench. Four medallions go in, one by one. Then the two halves of the gray one.'),
      ['kurogane', '{slow}Nobody uses these again.{/slow}', { mood: 'neutral' }], ['kurogane', 'Nothing digs.', { mood: 'neutral' }],
      D('He turns the key, threads it on a cord and hangs it round his own neck.'),
      ['aoi', 'And the slip?', { mood: 'neutral' }], ['kurogane', 'Keep it. You read better than I do.', { mood: 'neutral' }],
      D('Down in the town every crack in the Tower is a hairline now. Quiet. Not closed.')];
    var fin = function () { lockIn(0); evg('epi:done'); try { qBanner('THE BLADE AND THE FLAME', 'To be continued', 'Chapter Two: the Gray Wardens\u2019 Tower'); } catch (eQ) {} };
    var play = function () { talk(L, fin); };
    try { intFade(function () { W.dlg = false; try { c2Go('gym'); } catch (eG) { evg('err:epi:go:' + (eG && eG.message)); } later(0, boxProp); }, function () { later(300, play); }); } catch (eF) { play(); } }
  GW.epilogue = epilogue;
  /* the strongbox on Genji's bench (a seed for later chapters): one small code-painted canvas, only in the gym, only after the epilogue */
  function boxProp() { try { if (c2Room() !== 'gym' || !G().epi || document.getElementById('gwBox')) return; var g = W.c2n && W.c2n.genji, bx = g ? g.x + 46 : 760, by = g ? g.y + 2 : 720;
      var c = document.createElement('canvas'); c.width = 48; c.height = 40; c.id = 'gwBox'; var x = c.getContext('2d');
      x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(24, 36, 22, 4, 0, 0, 6.2832); x.fill();
      x.fillStyle = '#3c3f48'; x.fillRect(3, 14, 42, 22); x.fillStyle = '#4c505a'; x.fillRect(1, 8, 46, 9); x.strokeStyle = '#15121a'; x.lineWidth = 2; x.strokeRect(3, 14, 42, 22); x.strokeRect(1, 8, 46, 9);
      x.fillStyle = '#2a2c33'; x.fillRect(9, 8, 4, 28); x.fillRect(35, 8, 4, 28); x.fillStyle = '#9a9ca6'; [[6, 20], [42, 20], [6, 31], [42, 31], [24, 11]].forEach(function (q) { x.fillRect(q[0] - 1, q[1] - 1, 2, 2); });
      x.fillStyle = '#b8903c'; x.fillRect(20, 18, 8, 9); x.strokeStyle = '#b8903c'; x.beginPath(); x.arc(24, 18, 3, Math.PI, 0); x.stroke(); x.fillStyle = '#15121a'; x.fillRect(23, 21, 2, 3);
      c.style.cssText = 'position:absolute;left:' + (bx - 24) + 'px;top:' + (by - 38) + 'px;width:48px;height:40px;pointer-events:none;z-index:' + (100 + Math.round(by));
      layer.appendChild(c); W.ints.push({ el: c }); evg('box:up'); } catch (e) { evg('err:box:' + (e && e.message)); } }
  GW.boxProp = boxProp;
  /* ---------------- 2h. the Fifth Line (P4d, plan 1b): the decoding beats replace the middle of c2sFifth (from "Genji lays the four tokens"
   * up to Genji's photo); the photo (canon) stays, then the closing beats, then the canon "Go. Both of you. Come back." No markers -> untouched. ---------------- */
  function K(t) { return ['kurogane', t, { mood: 'neutral' }]; }
  function fifthMid() { var n = { mood: 'neutral' };
    return [D('Ryo sets the four medallions on the mat. Genji doesn\u2019t touch them.'), K('Four. Nails\u2019 own too.'), K('A crew that only takes is just another coat.'),
      D('He lays them on Tetsu\u2019s slip. Serials meet lines, one at a time; each tint glows against its row.'), K('Nails. Masa. G\u014dda. Jin.'),
      ['aoi', 'Every row has the same columns. Date lent. Terms. \u201cTrade-up: CT, when full.\u201d', n], K('This isn\u2019t a payoff book. It\u2019s a sales book.'),
      ['aoi', '{slow}\u201cStarter.\u201d{/slow}', n], ['ryo', '\u201cMedallions out, spirit in.\u201d Tetsu said that.', n],
      K('Each of them was told: fill it, bring it to the Tower, trade it in for a stronger one.'), K('Nobody had to drag them up there. They\u2019d have run.'), ['ryo', 'Greed does the walking.', n],
      ['aoi', 'Full of what?', n], K('{slow}Spirit. A little, every win.{/slow}'), K('I\u2019ve seen this before. Every time they used it for what they wanted, something came through from the other side to pay for it.'),
      K('Something has to come through a hole.'), ['aoi', 'Like the crack under the school\u2019s main court.', n], K('They weren\u2019t being armed. {slow}Their wanting was the shovel.{/slow}'), K('The more they want, the wider it gets.'),
      K('All four rows fall due the same night. Tonight. Eleven-forty. CT-R.'), ['aoi', '\u201cFour, full, trade-up. T to attend.\u201d', n], ['ryo', 'CT. Central Tower?', n],
      K('{slow}R is the roof.{/slow} There\u2019s an old shrine up there. The Wardens chained it shut long before your grandfather.'),
      K('You took them off the men before they were full. And Nails never traded his in. He kept them in a box for himself.'), ['ryo', 'He was going to trade all of them at once.', n],
      K('For something big. Two thieves wrecked the same deal for opposite reasons. One of them was you.'),
      ['aoi', 'There\u2019s a fifth line. No serial.', n], K('And its \u201clent by\u201d is R. Same as the other four.'), ['ryo', 'Ban handed them out.', n],
      K('Ban collected the book. Tetsu handed them out. {slow}And R gave Tetsu the batch.{/slow}'), ['aoi', 'Then Ban isn\u2019t the top.', n], K('Ban works for him. R. The roof.')]
      .concat(pp({ fierce: [['ryo', 'Then I go through Ban to get to him.', n]], strategic: [['aoi', 'Ban reads crews. This time we read him.', n]], balanced: [['ryo', 'Then we end it up there.', n]] })); }
  function fifthEnd() { var n = { mood: 'neutral' };
    return [K('Whatever R gave Ban, it isn\u2019t in this book. R gave it to him by hand. A year ago.'), ['ryo', 'That\u2019s why the dark on him was always thicker.', n],
      K('Ban doesn\u2019t serve R for money. R made \u201cnever go down again\u201d true. And Ban\u2019s paid for it in other people.'), ['ryo', 'He took Gouki\u2019s back. Off Sota.', n],
      K('Then he\u2019s done it before. He\u2019ll come for these.'), D('Next to the fifth line, where a name should be, there\u2019s a number: 36.'), K('A score. I don\u2019t know for what.'),
      K('They know you\u2019re coming. They\u2019ve known since the first crew fell. R is four short tonight. He\u2019ll lock his house.')]; }
  function fifthSwap(L) { if (!Array.isArray(L)) return L; var a = -1, p = -1, z = -1;
    L.forEach(function (l, i) { var t = l && String(l[1] || ''); if (a < 0 && /Genji lays the four tokens/.test(t)) a = i; if (p < 0 && /Genji takes a photo down/.test(t)) p = i; if (/Go\. Both of you\. Come back\./.test(t)) z = i; });
    if (a < 0 || p < a || z < p) { evg('fifth:miss'); return L; } evg('fifth:on');
    return L.slice(0, a).concat(fifthMid(), L.slice(p, z), fifthEnd(), L.slice(z)); }
  GW.fifthSwap = fifthSwap;
  /* ---------------- 3. moving: the tower door, room to room, back out ---------------- */
  function go(k, land) { if (W.fading) return; W.path = []; W.dlg = true; evg('go:' + k);
    try { intFade(function () { W.dlg = false; c2Go('gw' + k, land); try { AU.play('door', { gain: 0.5 }); } catch (eA) {} }, function () { arrive(k); }); }
    catch (eE) { W.dlg = false; c2Go('gw' + k, land); arrive(k); } }
  GW.go = go;
  function landFrom(k, from) { var r = R[k], d = r.doors.filter(function (q) { return q.to === from; })[0] || r.doors[0]; return d.q.land.slice(); }
  function toTown() { var d = null; try { d = c2DoorOf('roof'); } catch (e) {} var o = (d && (d.out || [d.at[0], d.at[1] + 30])) || [3000, 3800]; W.dlg = true; evg('out');
    intFade(function () { W.dlg = false; c2Go('town', [o[0], o[1] + 20, 0]); try { AU.play('exit', { gain: 0.5 }); } catch (e) {} }); }
  function useDoor(k, id) { var r = R[k], d = r.doors.filter(function (q) { return q.id === id; })[0]; if (!d || busy()) return true;
    if (k === 'elev' && id === 'lift') return liftUp();
    if (k === 'lob' && id === 'lift' && E().banRe) { lockIn(1); talk([D('The OUT OF ORDER sign has been torn off. The call button glows. The lift runs straight up to the Elevator Hall.')], function () { lockIn(0); go('elev', R.elev.doors[0].q.land); }); return true; }
    if (d.dead) { lockIn(1); talk(d.deadL || [D('Dead.')], function () { lockIn(0); }); return true; }
    if (d.key && !G().keys[d.key]) { try { AU.play('tick'); } catch (e) {} lockIn(1); talk([D(d.lock || 'Locked.')], function () { lockIn(0); }); evg('locked:' + k + ':' + id); return true; }
    if (d.to === 'town') { toTown(); return true; }
    if (!R[d.to]) { lockIn(1); talk([D('The way up is sealed for now.')], function () { lockIn(0); }); return true; }
    go(d.to, landFrom(d.to, k)); return true; }
  function look(k, id) { var l = (R[k].looks || []).filter(function (q) { return q.id === id; })[0]; if (!l || busy()) return true; G().look[k + ':' + id] = 1; sv(); evg('look:' + k + ':' + id);
    if (k === 'gal' && id === 'shaft') { shaft(); return true; }
    if (k === 'elev' && id === 'ban') { if (banUp()) return banTalk(); lockIn(1); talk([D(E().banRe ? 'Where Ban knelt there is only a scuff in the chalk dust.' : 'The gate.')], function () { lockIn(0); }); return true; }
    var Ls = typeof l.L === 'function' ? l.L() : l.L; if (l.key && G().keys[l.key]) Ls = Ls.slice(0, 1).concat([D('Nothing else here.')]);
    lockIn(1); talk(Ls, function () { lockIn(0); if (l.key && !G().keys[l.key]) giveKey(l.key); if (l.after) l.after(); }); return true; }
  var KEYN = GW.KEYN = { cardA: 'Keycard A', freight: 'Freight lift key', cardB: 'Keycard B', gauge: 'Gauge key', express: 'Express lift key' };
  function giveKey(id) { G().keys[id] = 1; sv(); evg('key:' + id); try { AU.play('place'); } catch (e) {} try { toast('Got: \ud83d\udd11 ' + KEYN[id]); } catch (e) {} paint(); }
  GW.giveKey = giveKey;
  /* the gallery shaft: a one-way drop back to the loading dock (the shortcut down) */
  function shaft() { lockIn(1); talk([D('A hatch over a shaft. A rope ladder goes straight down into the dark. Stencilled on the lid: DOCK.'), ['aoi', 'A way back down. Not up.']], function () { lockIn(0);
      dialog('<b>The shaft</b><p>Climb down to the Loading Dock? It\u2019s one way: the freight lift brings you back up.</p>', [['Stay', null], ['Climb down', function () { evg('shaft'); go('dock', [900, 700, 3]); }, 'hot']]); }); }
  function kit(k) { var r = R[k], g = G(); if (g.kit && g.kit[k]) { try { toast('The first-aid kit is empty.'); } catch (e) {} return true; }
    g.kit = g.kit || {}; g.kit[k] = 1; var h0 = SAVE.hp | 0; SAVE.hp = Math.max(h0, MAXHP); sv(); try { hud(); } catch (e) {} try { AU.play('pl_heal', { gain: 0.5 }); } catch (e) {} evg('kit:' + k + ':' + h0);
    try { toast('First-aid kit: patched up. Full HP.'); } catch (e) {} return true; }
  function arrive(k) { var g = G(); var first = !g.seen[k]; g.seen[k] = 1; sv(); evg('arrive:' + k + (first ? ':1' : ''));
    try { if (!first) { var qb = document.getElementById('wquest'); if (qb && /^(GROUND FLOOR|FLOOR )/.test(qb.dataset.k || '') && qb.dataset.k.indexOf(R[k].n.split(' \u00b7 ')[1]) < 0) { qb.className = ''; qb.hidden = true; qb.dataset.done = '1'; } } } catch (eQ) {} /* walk-through: a quick hop into a seen room drops the last room's floor banner */
    try { if (typeof qBanner === 'function' && first) qBanner(R[k].fl === 'G' ? 'GROUND FLOOR' : 'FLOOR ' + R[k].fl, R[k].n.split(' \u00b7 ')[1], ''); } catch (e) {}
    if (ARRIVE[k]) whenFree(function () { ARRIVE[k](first); }); }
  ARRIVE.lob = function (first) { if (!first) return; lockIn(1); talk([D('Gray marble. Rain running down the glass behind them. The lobby lights are on, and nobody is at the desk.'), ['aoi', 'Locked from the inside, and every light on.'], ['ryo', 'They know we\u2019re here.'], ['aoi', 'Genji said so. They\u2019ve known since the first crew fell.']].concat(pp({ fierce: [['ryo', 'Good. Saves knocking.']], strategic: [['ryo', 'Security, west. Mail, east. The stair needs a card.']], balanced: [['ryo', 'Stay close. Floor by floor.']] })), function () { lockIn(0); }); };

  /* ---------------- 4. the town: the tower door opens; Ban watches from a high window ---------------- */
  /* the window: the Tower's face is off the south edge of the town map, so the shot is an inset card (code-painted once, removed after the scene) */
  function winOff() { var el = document.getElementById('gwInset'); if (el) { el.style.opacity = '0'; later(400, function () { try { el.remove(); } catch (e) {} }); } }
  function winShow() { if (document.getElementById('gwInset')) return; var c = document.createElement('canvas'); c.width = 240; c.height = 180; var g = c.getContext('2d');
    g.fillStyle = '#2a2c36'; g.fillRect(0, 0, 240, 180); g.fillStyle = '#23252e'; for (var y = 0; y < 180; y += 18) for (var x = (y / 18) % 2 ? -20 : 0; x < 240; x += 40) g.fillRect(x + 1, y + 1, 38, 16);
    [[20, 20], [170, 20], [20, 110], [170, 110]].forEach(function (p) { g.fillStyle = '#14161c'; g.fillRect(p[0], p[1], 50, 56); });
    g.fillStyle = '#1a1220'; g.fillRect(86, 28, 68, 124); var lg = g.createLinearGradient(0, 34, 0, 146); lg.addColorStop(0, '#ffe6a8'); lg.addColorStop(1, '#e0a850'); g.fillStyle = lg; g.fillRect(92, 34, 56, 112);
    g.fillStyle = '#1a1626'; g.beginPath(); g.ellipse(120, 64, 9, 10, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(104, 146); g.lineTo(108, 84); g.quadraticCurveTo(120, 74, 132, 84); g.lineTo(137, 146); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(120,130,170,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(120, 86); g.lineTo(120, 146); g.stroke(); g.fillStyle = '#1a1220'; g.fillRect(118, 34, 4, 112); g.fillRect(92, 88, 56, 3);
    var rg = g.createRadialGradient(120, 90, 10, 120, 90, 150); rg.addColorStop(0, 'rgba(255,210,140,.25)'); rg.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = rg; g.fillRect(0, 0, 240, 180);
    g.strokeStyle = 'rgba(200,215,240,.35)'; g.lineWidth = 1; for (var i = 0; i < 26; i++) { var rx = (i * 37) % 240, ry = (i * 53) % 180; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx - 4, ry + 14); g.stroke(); }
    c.id = 'gwInset'; c.style.cssText = 'position:fixed;left:50%;top:16%;width:240px;height:180px;margin-left:-120px;border:3px solid #1a1220;border-radius:6px;box-shadow:0 6px 30px rgba(0,0,0,.6);z-index:4400;opacity:0;transition:opacity .4s;pointer-events:none';
    document.body.appendChild(c); requestAnimationFrame(function () { c.style.opacity = '1'; }); evg('win:show'); }
  GW.winShow = winShow;
  function enterTower() { var g = G(), e = E(); if (busy()) return;
    if (!g.in) { g.in = 1; sv(); lockIn(1); try { if (W.c2n && W.c2n.ban && W.c2n.ban.el) { W.c2n.ban.el.remove(); W.c2n.ban = null; } } catch (eB) {}
      var L = e.banRe ? [D('Central Tower. The door Ban kept is unlocked now.'), ['aoi', 'Up. All the way.']]
        : [D('Central Tower. Night. The door is unlocked. Nobody on it.'), ['aoi', 'Ryo. Up there.'], D('High on the Tower\u2019s face, one lit window. A tall man in a long gray coat stands in it, looking down at them. He doesn\u2019t move.'), ['ryo', 'Ban.'], ['aoi', 'He\u2019s not keeping the door tonight.'], ['ryo', '{quiet}No. He\u2019s keeping the top of it.{/quiet}'], D('The figure turns away from the glass. The window goes dark.')];
      var fin = function () { winOff(); lockIn(0); go('lob', R.lob.doors[0].q.land); };
      if (e.banRe) talk(L, fin); else talk(L.slice(0, 2), function () { winShow(); talk(L.slice(2), fin); }); return; }
    go('lob', R.lob.doors[0].q.land); }
  GW.enterTower = enterTower;
  /* the door Ban only pops while CH2BAN still owes the street lesson there */
  if (typeof c2sPopBan === 'function') { var pb0 = c2sPopBan; c2sPopBan = function () { try { if (live() && !owed()) return; } catch (e) {} return pb0.apply(this, arguments); }; }

  /* ---------------- 5. hooks ---------------- */
  function install() { if (GW.installed) return; GW.installed = 1; castInit(); try { btInit(); } catch (eB) { evg('err:bt:' + (eB && eB.message)); }
    if (typeof c2ActC === 'function') { var ac0 = c2ActC; c2ActC = function (k, a) { try {
          if (on() && k === 'town' && a === 'lk_tower' && live() && !owed()) { enterTower(); return true; }
          var rk = kOf(k); if (rk && on()) { if (a === 'exit') { if (!busy()) toTown(); return true; }
            var m = /^gw_d_([a-z]+)_([a-z0-9]+)$/.exec(a); if (m) return useDoor(m[1], m[2]);
            m = /^gw_l_([a-z]+)_([a-z0-9]+)$/.exec(a); if (m) return look(m[1], m[2]);
            if (a === 'gw_k_' + rk) return kit(rk);
            if (GW.ACT && GW.ACT[a]) return GW.ACT[a](rk) !== false; } } catch (e) { evg('err:act:' + (e && e.message)); } return ac0.apply(this, arguments); }; }
    if (typeof c2Pop === 'function') { var pop0 = c2Pop; c2Pop = function () { var r = pop0.apply(this, arguments); try { if (on()) { paint(); if (here()) { popProps(here()); popMen(here()); popBan(here()); if (GW.pop) GW.pop(here()); } else if (G().epi) later(0, boxProp); winOff(); } } catch (e) { evg('err:pop:' + (e && e.message)); } return r; }; }
    if (typeof c2Go === 'function') { var go0 = c2Go; c2Go = function () { var r = go0.apply(this, arguments); try { if (on()) later(0, paint); } catch (e) {} return r; }; }
    if (typeof c2DoorOf === 'function') { var dr0 = c2DoorOf; c2DoorOf = function (k) { if (kOf(k)) return dr0('roof'); return dr0.apply(this, arguments); }; }
    if (typeof c2Vend === 'function') { var vd0 = c2Vend; c2Vend = function () { var L = vd0.apply(this, arguments); try { var k = here(); if (k && R[k].vend) { L = L.slice(); R[k].vend.forEach(function (v) { var id = v.id.slice(2); if (c2S().vm[id] == null) c2S().vm[id] = 3; L.push([id, v.vm, v.r[0], v.r[1]]); }); } } catch (e) {} return L; }; }
    if (root.CH2BAN && CH2BAN.towerWin) { var tw0 = CH2BAN.towerWin; CH2BAN.towerWin = function () { try { if (here() === 'elev') return gwBanWin(); } catch (e) {} return tw0.apply(this, arguments); }; }
    if (typeof c2RoofLines === 'function') { var rf0 = c2RoofLines; c2RoofLines = function () { var L = rf0.apply(this, arguments); try { if (on()) return roofLines(L); } catch (e) { evg('err:roof:' + (e && e.message)); } return L; }; }
    if (typeof c2Final === 'function') { var fn0 = c2Final; c2Final = function () { var tw = false; try { tw = on() && !c2S().e.ch2done; if (tw) C2SC.roofOut = towerOut(); } catch (e) {}
        var r = fn0.apply(this, arguments); if (tw) { var wd = function (k) { grayOut(); if (c2S().e.ch2done && !busy()) later(3200, function () { whenFree(epilogue); }); else if (k < 600) later(500, function () { wd(k + 1); }); }; later(0, function () { wd(0); }); } return r; }; }
    if (typeof c2sFifth === 'function') { var ff0 = c2sFifth; c2sFifth = function () { if (!on()) return ff0.apply(this, arguments); var sc0 = scene;
        scene = function (a, L, cb) { scene = sc0; var L2 = L; try { L2 = fifthSwap(L); } catch (e) { evg('err:fifth:' + (e && e.message)); } return sc0.call(this, a, L2, cb); };
        try { return ff0.apply(this, arguments); } finally { if (scene !== sc0) scene = sc0; } }; ['__ca', 'fc'].forEach(function (q) { if (ff0[q]) c2sFifth[q] = ff0[q]; }); }
    if (typeof dgAfter === 'function') { var da0 = dgAfter; dgAfter = function (win, st) { var c = st && st.ctx, ks = c ? (c.dgks || [c.dgk]) : [], r = da0.apply(this, arguments);
        try { if (win && st && !st.escaped && c && /^c2_gw_/.test(String(c.dgm))) afterWin(ks); } catch (e) { evg('err:after:' + (e && e.message)); } return r; }; }
    if (typeof c2Surf === 'function') { var sf0 = c2Surf; c2Surf = function () { var k = here(); if (k) return R[k].surf || 'stone'; return sf0.apply(this, arguments); }; }
    try { (INT.c2_town.spots || []).forEach(function (s) { if (s.id === 'lk_tower') { var l0 = s.lab; s.lab = function () { try { if (live() && !owed()) return 'Enter'; } catch (e) {} return typeof l0 === 'function' ? l0() : (l0 || 'Look'); }; } }); } catch (eL) {}
    if (typeof c2Sig === 'function') { var sg0 = c2Sig; c2Sig = function () { var r = sg0.apply(this, arguments); try { if (here()) r += ':gw' + JSON.stringify(G().keys).length; } catch (e) {} return r; }; }
    evg('ready'); }
  GW.install = install;
  setTimeout(install, 80);
  } catch (eAll) { try { root.__GW_ERR = (eAll && eAll.stack) || String(eAll); ev('world:gw:err:init:' + (eAll && eAll.message)); } catch (e2) {} }
})();
