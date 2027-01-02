/* ================= v4.17 THE LIBRARY DUNGEON (Mizuno's building) =================
 * Spliced into world.js by build.js at the LIBDG marker (same closure). The library is no longer one corridor + one deep
 * room: it is 13 hand-painted rooms (assets/world/dl_*.webp, tools/make_libdg.py) joined by real doors, Persona-style:
 * loops, a jammed door opened from the far side, a locked office (Kenta's key), a rolling-stack wall moved by a crank in the
 * copy room, a study-room door that takes the archive key, a chained gate that opens after the boss, and two staff rooms
 * that are true SAFE ROOMS (no patrols; two vending machines each, 3 purchases per machine; a first-aid kit). Every room
 * is its own interior map (camera, grid, patrols and the battle snapshot all work as before); the Map tab draws the whole
 * floor plan. Geometry below is in PICTURE px; each room's world size = picture x s. */
/*LIBG*/
var LIBG = {
  foyer: { n: 'Library \u00b7 Foyer', pic: [1152, 864], s: 0.9, plan: [1.4, 3.45, 2.6, 4.3],
    open: [[100, 150, 1050, 785]], block: [[120, 110, 222, 530], [255, 130, 352, 278], [790, 115, 932, 208], [943, 95, 1012, 208]],
    doors: { exit: { r: [447, 738, 696, 850], at: [571, 765], face: 0 }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'hall:gS' },
      gW: { r: [28, 323, 91, 562], at: [110, 548], land: [185, 590, 2], to: 'carrels:gE', lock: 'jam' }, gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'safeA:gW' } },
    spots: [{ id: 'notice', r: [218, 20, 415, 95], at: [430, 180], face: 3 }], foes: [[760, 520]] },
  hall: { n: 'Library \u00b7 Reading Hall', pic: [1152, 864], s: 1.1, plan: [1.3, 2.3, 2.7, 3.4],
    open: [[77, 134, 1083, 809]], block: [[68, 77, 155, 324], [0, 464, 87, 731], [992, 77, 1080, 324], [1052, 464, 1146, 731],
      [190, 217, 302, 369], [373, 217, 475, 369], [640, 217, 746, 369], [830, 217, 942, 369], [141, 505, 270, 696], [345, 505, 467, 696], [647, 505, 767, 696], [851, 505, 980, 696]],
    doors: { gN: { r: [513, 28, 608, 141], at: [560, 165], to: 'gallery:gS' }, gS: { r: [510, 792, 590, 850], at: [550, 812], to: 'foyer:gN', tight: 1 }, /* the south gap only: the lower desks sit well above this lip */
      gW: { r: [14, 316, 70, 471], at: [95, 395], to: 'stacks:gE' }, gE: { r: [1069, 316, 1125, 464], at: [1052, 395], to: 'peri:gW' } },
    spots: [{ id: 'sign', r: [373, 217, 475, 369], at: [424, 400], face: 0 }], foes: [[560, 440], [300, 760], [760, 440]] },
  peri: { n: 'Library \u00b7 Periodicals', pic: [1024, 1024], s: 1.0, plan: [2.7, 2.3, 3.7, 3.3],
    open: [[95, 190, 945, 965]], block: [[85, 0, 940, 188], [112, 200, 228, 320], [236, 205, 340, 324], [735, 670, 830, 810], [862, 640, 980, 850], [668, 830, 862, 930], [900, 855, 990, 950]],
    doors: { gW: { r: [15, 315, 90, 555], at: [102, 440], to: 'hall:gE' }, gE: { r: [935, 310, 1000, 545], at: [922, 430], to: 'av:gW' } },
    spots: [{ id: 'papers', r: [430, 40, 700, 185], at: [560, 215], face: 3 }], foes: [[620, 380]], foesRf: [[300, 760]] },
  av: { n: 'Library \u00b7 AV Room', pic: [864, 1152], s: 0.9, plan: [3.7, 2.1, 4.5, 3.3],
    open: [[70, 300, 738, 1075]], block: [[91, 250, 281, 400], [602, 35, 788, 338], [738, 197, 864, 1076], [549, 380, 711, 577], [127, 660, 317, 872], [563, 760, 743, 957], [204, 405, 288, 492], [110, 470, 197, 556], [56, 930, 158, 1041], [218, 900, 312, 1006]],
    doors: { gW: { r: [0, 253, 66, 422], at: [92, 432], land: [165, 440, 2], to: 'peri:gE' }, exit2: { r: [330, 1075, 540, 1152], at: [435, 1050], land: [435, 985, 3] } }, /* v4.29: the fire door out to the lawn south of the library (code-drawn, tools/v429/doors.cjs) */
    spots: [{ id: 'tapes', r: [91, 225, 281, 400], at: [170, 432], face: 3 }, { id: 'screen', r: [285, 100, 580, 270], at: [430, 320], face: 3 }], foes: [[420, 640], [600, 1030]] }, /* v4.29: the second patrol stands clear of the new fire door */
  stacks: { n: 'Library \u00b7 West Stacks', pic: [864, 1152], s: 1.0, plan: [0, 2.2, 1.0, 3.5],
    open: [[120, 155, 253, 210], [120, 190, 800, 1072], [63, 450, 800, 1072]],
    block: [[28, 91, 120, 450], [0, 549, 63, 999], [256, 17, 757, 188], [739, 91, 823, 422], [802, 556, 864, 999],
      [158, 212, 236, 530], [330, 212, 384, 530], [490, 212, 544, 530], [638, 212, 713, 530], [312, 572, 378, 972], [494, 572, 562, 972], [662, 572, 754, 972], [49, 570, 215, 900], [215, 1000, 268, 1040]], /* shelf stays solid; the south end no longer covers Kenta's talk tile */
    doors: { gN: { r: [136, 35, 228, 155], at: [182, 175], land: [287, 250, 0], to: 'office:gS', lock: 'okey' }, gE: { r: [790, 448, 858, 528], at: [800, 488], land: [728, 488, 1], to: 'hall:gW', tight: 1 }, /* the door itself, overlapping the walkable lip, not the lower right aisle */
      gS: { r: [418, 1056, 472, 1072], at: [445, 1064], land: [400, 990, 3], to: 'carrels:gN', tight: 1 } }, /* t1495: the south doorway is only the walkable threshold, not a room-sized proximity */
    spots: [{ id: 'books', r: [72, 640, 176, 820], at: [124, 800], face: 1 }], foes: [[285, 470], [600, 760], [440, 380]], foesRf: [[620, 1030]] }, /* t1495: look-target is the fallen pile, not the whole aisle down to Kenta */
  carrels: { n: 'Library \u00b7 Study Carrels', pic: [1280, 720], s: 1.05, plan: [0, 3.5, 1.4, 4.3],
    open: [[88, 125, 1170, 660]], block: [[81, 50, 175, 281], [0, 381, 88, 638], [150, 12, 306, 131], [950, 12, 1106, 131], [1100, 50, 1187, 290], [1181, 381, 1280, 644], [1105, 345, 1165, 432],
      [222, 165, 328, 269], [410, 165, 515, 269], [580, 165, 675, 269], [757, 165, 858, 269], [950, 165, 1056, 269],
      [194, 307, 312, 419], [385, 307, 497, 419], [575, 307, 677, 419], [764, 307, 871, 419], [965, 307, 1078, 419],
      [160, 456, 294, 581], [366, 456, 496, 581], [569, 456, 681, 581], [769, 456, 882, 581], [987, 456, 1115, 581]],
    doors: { gN: { r: [335, 19, 419, 119], at: [377, 140], land: [370, 290, 0], to: 'stacks:gS' }, gE: { r: [1175, 250, 1237, 400], at: [1150, 312], land: [1095, 314, 1], to: 'foyer:gW', lock: 'jam' } },
    spots: [{ id: 'staff', r: [31, 250, 88, 412], at: [115, 335], face: 1 }, { id: 'easel', r: [1100, 300, 1169, 432], at: [1130, 450], face: 3 }], foes: [[560, 290], [930, 440]], foesRf: [[330, 620]] },
  office: { n: 'Library \u00b7 Librarian\u2019s Office', pic: [1024, 1024], s: 0.9, plan: [0, 1.2, 1.0, 2.2],
    open: [[95, 175, 950, 920]], block: [[80, 35, 242, 250], [242, 28, 338, 142], [690, 10, 950, 250], [392, 290, 630, 465], [468, 420, 545, 512], [68, 318, 162, 450], [58, 452, 180, 578]],
    doors: { gE: { r: [920, 262, 1000, 570], at: [905, 420], to: 'copy:gW', lock: 'okey' }, gS: { r: [412, 845, 612, 995], at: [512, 890], to: 'stacks:gN', lock: 'okey' } },
    spots: [{ id: 'journal', r: [470, 300, 620, 400], at: [600, 520], face: 3 }, { id: 'keybox', r: [242, 28, 338, 142], at: [290, 270], face: 3 }, { id: 'armbands', r: [58, 452, 180, 578], at: [215, 520], face: 1 }, { id: 'shelf', r: [690, 10, 950, 250], at: [820, 280], face: 3 }],
    foes: [[300, 760]] },
  copy: { n: 'Library \u00b7 Copy Room', pic: [1024, 1024], s: 0.9, plan: [1.0, 0.8, 2.0, 1.6],
    open: [[105, 160, 975, 932]], block: [[170, 50, 452, 288], [452, 130, 492, 260], [693, 85, 917, 248], [136, 339, 334, 725], [330, 578, 400, 680], [830, 290, 972, 548]], /* the brown cabinet is the painted desk, shrunk off the left door; the trash can is its own solid */
    doors: { gW: { r: [15, 290, 95, 630], at: [148, 470], land: [156, 312, 2], to: 'office:gE', lock: 'okey' }, gS: { r: [388, 888, 634, 1000], at: [511, 860], to: 'gallery:gW' } },
    spots: [{ id: 'crank', r: [830, 290, 972, 548], at: [760, 430], face: 2 }, { id: 'copier', r: [170, 50, 452, 288], at: [360, 330], face: 3 }], foes: [[600, 450], [780, 700]] },
  gallery: { n: 'Library \u00b7 Compact Stacks Gallery', pic: [1280, 720], s: 1.2, plan: [1.2, 1.6, 3.0, 2.3],
    open: [[75, 150, 1206, 662], [470, 120, 760, 220]], block: [[115, 0, 430, 188], [800, 0, 1160, 188], [40, 544, 175, 640], [206, 544, 340, 640], [375, 544, 510, 640], [769, 544, 898, 640], [921, 544, 1060, 640], [1072, 544, 1219, 640]],
    rollBlock: [735, 200, 805, 662],
    doors: { gN: { r: [556, 31, 719, 162], at: [637, 192], to: 'archive:gS', lock: 'gate' }, gW: { r: [25, 256, 69, 412], at: [98, 340], to: 'copy:gS' },
      gE: { r: [1206, 256, 1250, 419], at: [1180, 340], to: 'ante:gS', lock: 'akey' }, gS: { r: [581, 625, 694, 715], at: [637, 650], land: [637, 585, 3], to: 'hall:gN' } },
    spots: [{ id: 'cases', r: [40, 544, 510, 640], at: [280, 520], face: 0 }], foes: [[300, 400], [450, 300], [960, 465]], foesRf: [[480, 480]] },
  ante: { n: 'Library \u00b7 Silent Study Room', pic: [1152, 864], s: 1.0, plan: [3.0, 0.6, 4.0, 1.5],
    open: [[141, 134, 1006, 781]], block: [[204, 14, 429, 162], [711, 14, 929, 162], [105, 28, 211, 380], [907, 28, 1041, 380], [239, 155, 331, 262], [0, 485, 134, 802], [999, 485, 1146, 802],
      [352, 240, 790, 345], [330, 385, 805, 500], [308, 540, 825, 655]],
    doors: { gW: { r: [120, 388, 158, 478], at: [152, 433], land: [188, 433, 2], to: 'archive:gE', lock: 'boss', tight: 1 }, gE: { r: [999, 281, 1090, 464], at: [985, 420], to: 'safeB:gW' }, gS: { r: [464, 760, 682, 864], at: [573, 772], to: 'gallery:gE' } },
    spots: [{ id: 'ledger', r: [239, 155, 331, 262], at: [285, 300], face: 3 }], foes: [], foesRf: [[250, 640], [900, 700]] }, /* sun3-dread-lib: the two roamers become Gouki's Collection (scripted); they come back after the clear */
  archive: { n: 'Library \u00b7 Archive', pic: [1152, 864], s: 1.15, plan: [2.0, 0.6, 3.0, 1.6],
    open: [[200, 246, 1010, 753]], block: [[162, 70, 985, 246], [40, 80, 200, 735], [957, 84, 1069, 394], [1013, 457, 1146, 746], [957, 577, 1013, 703], [520, 420, 620, 500]],
    doors: { gE: { r: [1020, 302, 1111, 485], at: [985, 425], to: 'ante:gW' }, gS: { r: [457, 696, 687, 795], at: [572, 718], to: 'gallery:gN', lock: 'gate' } },
    spots: [{ id: 'search', r: [950, 570, 1015, 705], at: [925, 640], face: 2 }, { id: 'crack', r: [500, 400, 640, 510], at: [570, 540], face: 3 }], foes: [] },
  safeA: { n: 'Library \u00b7 Staff Lounge (safe room)', pic: [1024, 1024], s: 0.85, plan: [2.6, 3.4, 3.4, 4.2], safe: 1,
    open: [[130, 235, 905, 960], [80, 520, 960, 960]], block: [[137, 162, 298, 315], [746, 131, 852, 303], [106, 537, 162, 637], [446, 630, 557, 786], [582, 612, 825, 740], [598, 793, 760, 935], [835, 487, 927, 600], [875, 612, 1000, 893]],
    doors: { gW: { r: [44, 293, 112, 600], at: [140, 455], to: 'foyer:gE' } },
    vend: [['a1', 'soda', 400, 300], ['a2', 'food', 485, 300]], kit: { id: 'kitA', r: [746, 131, 852, 303], at: [800, 335], give: ['gauze'] }, foes: [] },
  safeB: { n: 'Library \u00b7 Committee Room (safe room)', pic: [1024, 1024], s: 0.85, plan: [4.0, 0.7, 4.8, 1.5], safe: 1,
    open: [[90, 300, 975, 900]], block: [[385, 240, 470, 305], [675, 225, 765, 315], [775, 112, 925, 318], [420, 418, 608, 575], [600, 440, 772, 572], [787, 449, 937, 595], [725, 590, 935, 780], [386, 625, 464, 831], [0, 745, 112, 912], [888, 680, 1015, 842]],
    doors: { gW: { r: [15, 285, 85, 630], at: [118, 455], to: 'ante:gE' } }, spots: [{ id: 'roster', r: [775, 112, 925, 318], at: [850, 345], face: 3 }], /* v4.37 (Ernest): one way out besides the front door: the AV Room fire door. The Committee Room fire exit (v4.34 exit3) is gone. */
    vend: [['b1', 'soda', 160, 300], ['b2', 'food', 245, 300]], kit: { id: 'kitB', r: [680, 185, 760, 262], at: [715, 345], give: ['tape'] }, foes: [] }
};
/*LIBG_END*/
/* people and props, PICTURE px: at = feet, block = solid while shown, talk = where you stand to talk to them */
/*LIBP*/
var LIBP = {
  peri: [{ id: 'hina', at: [560, 520], block: [535, 502, 585, 530], talk: [560, 600] }, { id: 'pb1', at: [465, 505], block: [440, 488, 490, 515] }, { id: 'pb2', at: [655, 505], block: [630, 488, 680, 515] }],
  stacks: [{ id: 'kenta', at: [250, 1052], talk: [305, 1030] }],
  carrels: [{ id: 'yuto', at: [560, 640], block: [538, 624, 582, 652], talk: [470, 625] }, { id: 'pf', at: [640, 640], block: [618, 624, 662, 652] }],
  ante: [{ id: 's_pony', at: [608, 318], talk: [608, 366] }, { id: 's_mio', at: [443, 480], talk: [443, 522] }, { id: 's_boy', at: [696, 628], talk: [696, 700] }, { id: 'pb3', at: [520, 716] }, { id: 'pb4', at: [630, 716] }],
  safeB: [{ id: 'mio', at: [330, 640], block: [308, 624, 352, 652], talk: [330, 700] }],
  archive: [{ id: 'mizuno', at: [672, 458], block: [646, 440, 698, 470], talk: [672, 545] }, { id: 'lamp', at: [470, 448], block: [446, 428, 494, 456] }]
};
/*LIBP_END*/
var LIB_NM = { hina: 'Nishino Hina', kenta: 'Ishida Kenta', yuto: 'Sakai Yuto', mio: 'Takeda Mio', s_boy: 'Arai Sota', s_pony: 'Ueda Rin', s_mio: 'Takeda Mio' };
Object.keys(LIB_NM).forEach(function (k) { NM[k] = LIB_NM[k]; });
PT.s_mio = 'mio_fig'; PT.hina = 'hina_fig'; PT.kenta = 'kenta_fig'; PT.yuto = 'yuto_fig'; PT.mio = 'mio_fig'; PT.s_boy = 'sota_fig'; PT.s_pony = 'rin_fig'; /* v4.72 #20: every library student's own cel portrait */
var LIB_STU = { hina: 1, kenta: 1, yuto: 1, mio: 1, s_mio: 1, s_boy: 1, s_pony: 1 };
/* v4.72 #20: the library students are live cel loops (tools/v426/v472.js): the standing four breathe (<id>_idle), the seated three and
 * Kenta at his desk sit on drawn oak chairs (<id>_sit: row 0 = facing you, else their side view); LIB_ART stays the still fallback */
var LIB_LOOP = { hina: ['hina_idle', 0], kenta: ['kenta_idle', 0], yuto: ['yuto_idle', 0], mio: ['mio_idle', 0], s_mio: ['mio_sit', 2], s_boy: ['boy_sit', 1], s_pony: ['pony_sit', 2], kenta_sit: ['kenta_sit', 1] };
function libLoop(id, s) { var L = LIB_LOOP[id === 'kenta' && !libS().kenta ? 'kenta_sit' : id]; if (!L || !s || !IMG[L[0]]) return; celLoop(s, L[0], L[1], { ms: /_sit$/.test(L[0]) ? 420 : 260 }); s.sitSide = L[1]; }
var LIB_ART = { hina: 'dl_hina', kenta: 'dl_kenta', yuto: 'dl_yuto', mio: 'dl_mio', s_mio: 'dl_mio_sit', s_boy: 'dl_boy_sit', s_pony: 'dl_pony_sit', pb3: 'bully2_map', pb4: 'bully3_map', pb1: 'bully2_map', pb2: 'bully3_map', pf: 'bully4_map' };
/* ===== v6.5.42 pack 13c (Ernest t2898u + steering 15:21): the three Unplug students in the Silent Study sit INSIDE their carrels,
 * backs to the camera, wearing that desk's headphones (band over the crown, cups on the ears, cord to the monitor).
 * Art: the game's own seated cel sheets (mio_sit / boy_sit / pony_sit, row 3 = the back view on the oak chair) with a handmade
 * cutout headphone overlay drawn in code (libstudents13c/tools/make_sheets.py); row 2 of each new sheet = the same back view with
 * the headphones off (the unplug moment). Desk patches (tools/make_patches.py) paint out the resting headphones icon on the 3
 * occupied desks only and carry the cord; they come off when that student is unplugged (the headphones are back on the desk).
 * No floating Unplug pills: the student tags are silent (walk up + the normal Use / E / A, or tap the student) and each plugged-in
 * student wears the same white side-quest '!' (.qmark.sqw), gone once unplugged. No per-frame bob (they sit on a chair). */
IMG.lshp_mio_sit = 'world/lshp_mio_sit.webp?v=c12a'; IMG.lshp_boy_sit = 'world/lshp_boy_sit.webp?v=c12b'; IMG.lshp_pony_sit = 'world/lshp_pony_sit.webp?v=c12a';
IMG.lshp_desk_s_mio = 'assets/img/d1dba614202fb736.webp'; IMG.lshp_desk_s_boy = 'assets/img/70abb17dd971c9d4.webp'; IMG.lshp_desk_s_pony = 'assets/img/32404ac5bc88d26d.webp';
var LSHP = { /* dl_ante pic px (s = 1): chair just in front of the desk's front edge; desk patch box (centre x, bottom y, w, h) */
  s_pony: { at: [607, 352], talk: [652, 370], d: [607, 318, 60, 59], sh: 'lshp_pony_sit' },
  s_mio: { at: [443, 508], talk: [488, 524], d: [443, 473, 60, 70], sh: 'lshp_mio_sit' },
  s_boy: { at: [696, 663], talk: [696, 712], d: [696, 628, 60, 70], sh: 'lshp_boy_sit' } };
(LIBP.ante || []).forEach(function (n) { var q = LSHP[n.id]; if (!q) return; n.at = q.at.slice(); n.talk = q.talk.slice(); n.block = [q.at[0] - 13, q.at[1] - 10, q.at[0] + 13, q.at[1] + 2]; });
Object.keys(LSHP).forEach(function (id) { LIB_LOOP[id] = [LSHP[id].sh, 3]; });
(function () { var st = document.createElement('style'); st.textContent = '#wimap .wsp.ldaze.lshp,#wimap .wsp.ldaze.lshp.zoned{filter:drop-shadow(0 0 2px rgba(160,90,230,.45))}'
  + '#wimap .lshpd{position:absolute;pointer-events:none;background-size:100% 100%;filter:none}'
  + '#wimap .lshpm{position:absolute;left:0;top:0;pointer-events:none;background:none}#wimap .lshpm .qmark{top:-12px}'; document.head.appendChild(st); })();
function lshpOn(k, id) { return k === 'ante' && !!LSHP[id]; }
var libPopLs = libPop;
libPop = function () { var r = libPopLs.apply(this, arguments); try { lshpDress(); } catch (e) { ev('world:lib:lshp:err'); } return r; };
function lshpRefreshMarks() { if (!W.lsHp) return; var k = libRoom(); Object.keys(W.lsHp).forEach(function (id) { var H = W.lsHp[id]; if (!H) return; if (k !== 'ante' || !libShow('ante', id)) { if (H.mark) { try { H.mark.remove(); } catch (e) {} H.mark = null; } } }); }
function lshpDress() { var k = libRoom(); W.lsHp = {}; if (k !== 'ante') return; var R = LIBG.ante;
  Object.keys(LSHP).forEach(function (id) { var s = W.libN && W.libN[id], q = LSHP[id]; if (!s || !s.el || !libShow('ante', id)) return;
    s.el.classList.add('lshp'); s.el.style.marginTop = '0px';
    var d = document.createElement('i'); d.className = 'wprop lshpd'; d.style.backgroundImage = 'url(' + IMG['lshp_desk_' + id] + ')';
    d.style.left = (q.d[0] * R.s - q.d[2] * R.s / 2) + 'px'; d.style.top = (q.d[1] * R.s - q.d[3] * R.s) + 'px'; d.style.width = q.d[2] * R.s + 'px'; d.style.height = q.d[3] * R.s + 'px'; d.style.zIndex = 2;
    layer.appendChild(d); W.ints.push({ el: d });
    var h = document.createElement('i'); h.className = 'lshpm'; h.style.width = SPW + 'px'; h.style.height = SPH + 'px';
    h.style.transform = 'translate3d(' + (s.x - SPW / 2).toFixed(1) + 'px,' + (s.y - SPH + 4).toFixed(1) + 'px,0)'; h.style.zIndex = 101 + Math.round(s.y);
    var m = document.createElement('i'); m.className = 'qmark sqw'; m.textContent = '!'; m.style.color = '#fff'; h.appendChild(m); layer.appendChild(h); W.ints.push({ el: h });
    W.lsHp[id] = { desk: d, mark: h }; ev('world:lib:lshp:' + id); }); }
/* the seated students don't bob: the chair stays on the floor (the cel loop's own breathing is the idle) */
var libSitFaceLs = libSitFace;
libSitFace = function () { libSitFaceLs.apply(this, arguments); if (!W.lsHp || !W.libN) return; Object.keys(LSHP).forEach(function (id) { var s = W.libN[id]; if (s && s.el && s.el.style.marginTop !== '0px' && s.el.classList.contains('lshp')) s.el.style.marginTop = '0px'; }); };
/* no floating Unplug pill: the tag stays (Use / E / A and the tests still find it) but is silent */
var libTagsLs = libTags;
libTags = function (id, D) { var out = libTagsLs.apply(this, arguments); if (D && D.lib === 'ante') out.forEach(function (t) { if (/:n:s_/.test(t.key)) { t.silent = 1; t.cls = (t.cls || '').replace(' tealpill', ''); t.walkUp = 1; } }); return out; };
/* touch: tapping a student walks up and unplugs on arrival (or right away when already beside them) */
if (typeof walkTo === 'function') { var walkToLs = walkTo;
  walkTo = function (x, y, fromTap) { var t = null; try { if (fromTap && W.inside && libRoom() === 'ante' && typeof npcTapAt === 'function') { t = npcTapAt(x, y); if (t && !(t.silent && /:n:s_/.test(t.key))) t = null; } } catch (e) { t = null; }
    if (t && tagsLive() && tagIn(t)) { ev('world:lib:lshp:tap:' + t.key); return tagUse(t); }
    var r = walkToLs.apply(this, arguments); if (t && r !== false) { W.arrive = { tagFn: t.fn, id: 'tag:' + t.key }; ev('world:lib:lshp:tap:' + t.key); } return r; }; }
/* unplugging: the headphones come off (row 2, same sheet), go back on the desk (patch off), the '!' goes; then the old scene + fade */
var libUnplugLs = libUnplug;
libUnplug = function (id) { var H = W.lsHp && W.lsHp[id], s = W.libN && W.libN[id];
  if (H) { if (s && s.loop && LSHP[id]) celLoop(s, LSHP[id].sh, 2, { ms: 420, restart: true }); if (H.desk) H.desk.remove(); if (H.mark) H.mark.remove(); delete W.lsHp[id]; ev('world:lib:lshp:off:' + id); }
  return libUnplugLs.apply(this, arguments); };

var LIB_FACE = { gN: 3, gS: 0, gW: 1, gE: 2, exit: 0, exit2: 0, exit3: 0 }, LIB_LAND = { gN: [0, 60, 0], gS: [0, -60, 3], gW: [60, 0, 2], gE: [-60, 0, 1], exit: [0, -60, 3], exit2: [0, -60, 3], exit3: [0, -60, 3] };
var LIB_FOES = 0; Object.keys(LIBG).forEach(function (k) { LIB_FOES += (LIBG[k].foes || []).length; }); LIB_FOES += 5; /* sun3-dread-lib: 18 patrols + 5 scripted (Hina 2, Yuto 1, the Collection 2) */
function lw(R, p) { return [p[0] * R.s, p[1] * R.s]; }
function lr(R, r) { return [r[0] * R.s, r[1] * R.s, r[2] * R.s, r[3] * R.s]; }
function libLand(R, k) { var d = R.doors[k]; if (d.land) return [d.land[0] * R.s, d.land[1] * R.s, d.land[2]]; var o = LIB_LAND[k]; return [d.at[0] * R.s + o[0], d.at[1] * R.s + o[1], o[2]]; }
/* one interior per room: dl_<room> (dg 'lib' so patrols, fights and saves follow the dungeon rules; deep so patrols roam it all) */
Object.keys(LIBG).forEach(function (k) { var R = LIBG[k], spots = [];
  Object.keys(R.doors).forEach(function (d) { var D = R.doors[d], sp = { id: d, r: lr(R, D.r), at: lw(R, D.at), face: LIB_FACE[d] }; if (D.tight) sp.tight = 1; spots.push(sp); });
  (R.spots || []).forEach(function (s) { spots.push({ id: s.id, r: lr(R, s.r), at: lw(R, s.at), face: s.face, fl: s.fl ? 1 : 0 }); });
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s; spots.push({ id: 'v_' + v[0], r: [X - 26, Y - 100, X + 26, Y + 6], at: [X, Y + 26], face: 3, vm: v[1] }); });
  if (R.kit) spots.push({ id: R.kit.id, r: lr(R, R.kit.r), at: lw(R, R.kit.at), face: 3 });
  var first = R.doors.exit ? 'exit' : Object.keys(R.doors)[0];
  INT['dl_' + k] = { id: 'dl_' + k, n: R.n, w: Math.round(R.pic[0] * R.s), h: Math.round(R.pic[1] * R.s), src: 'world/dl_' + k + '.webp', cell: 15, dg: 'lib', lib: k, deep: 1, safe: R.safe ? 1 : 0,
    open: R.open.map(function (r) { return lr(R, r); }), base: R.block.map(function (r) { return lr(R, r); }), block: [], 'in': libLand(R, first), back: libLand(R, first), spots: spots };
  TAGS_IN['dl_' + k] = {}; });
['gN', 'gS', 'gE', 'gW'].forEach(function (d) { TRANS[d] = 1; });
function libS() { var o = dgS('lib'); ['e', 'v', 'vm', 'kit', 'unp'].forEach(function (q) { o[q] = o[q] && typeof o[q] === 'object' ? o[q] : {}; }); return o; }
function libRoom() { var I = W.inside; return I && INT[I.id] && INT[I.id].lib || null; }
function libUnp() { var u = libS().unp, h = libS().hush, g = function (id) { return u[id] || (h && h.roll && h.roll[id] === 'lost') ? 1 : 0; }; return g('s_mio') + g('s_boy') + g('s_pony'); } /* sun3-dread-lib stakes: a seat taken east is cleared too (the Archive door never softlocks) */
/* who / what stands in a room right now */
function libShow(room, id) { var S = libS(), f = S.f, b = beaten('mb_lib');
  if (b && typeof dgRefilled === 'function' && dgRefilled('lib') && LIB_STU[id]) return false; /* v4.69 (Ernest #2): once Mizuno is beaten AND you have left, the Library holds no students (they rest in the Nurse's building) */
  switch (id) {
    case 'hina': return !libHushGone('hina'); case 'pb1': case 'pb2': return !f.peri_ev && !libHushDef('hina') && !libHushGone('hina'); case 'pb3': case 'pb4': return !!S.e.cin_collect && !f.collect && !libHushDef('coll'); /* sun3-dread-lib: Gouki's Collection stands in the Silent Study until beaten */
    case 'kenta': return !b || !!S.kenta; /* v4.66 missable: gone if Mizuno beaten without rescue */ case 'yuto': return !libHushGone('yuto'); case 'pf': return !f.car_ev && !libHushDef('yuto') && !libHushGone('yuto');
    case 's_mio': case 's_boy': case 's_pony': return !S.unp[id] && !b && !libHushGone(id);
    case 'mio': return (!!S.unp.s_mio || b) && !libHushGone('s_mio');
    case 'mizuno': return !(b && (typeof dgRefilled === 'function' && dgRefilled('lib'))); /* v6.7.43: Mizuno stays out cold on the Archive floor until the wing refills */ case 'lamp': return true; }
  return false; }
function libBlocks(k) { var R = LIBG[k], D = INT['dl_' + k], S = libS(), out = D.base.slice();
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s; out.push([X - 30, Y - 34, X + 30, Y]); });
  if (R.rollBlock && !S.roll) out.push(lr(R, R.rollBlock));
  (LIBP[k] || []).forEach(function (n) { if (n.block && libShow(k, n.id)) out.push(lr(R, n.block)); });
  return out; }
function libRegrid(k) { var D = INT['dl_' + k], bl = libBlocks(k), sig = JSON.stringify(bl); if (D.bsig !== sig) { D.block = bl; D.bsig = sig; D.G = null; }
  if (W.inside && W.inside.id === D.id && !D.G) { D.G = intGrid(D); GRID = D.G.g; GW = D.G.gw; GH = D.G.gh; } }
/* go to a room (fades are the caller's job) */
function libGo(k, at) { libRegrid(k); var out = !W.inside; intGo('dl_' + k, { at: at || INT['dl_' + k]['in'] }); if (out) W.inRet = libRet();
  var S = libS(); S.v[k] = 1; S.room = k; W.cool = Math.max(W.cool, 1.4); W.libArm = {}; libPop(); save(); ev('world:lib:room:' + k); libArrive(k); libHushArrive(k); }
function libRet() { var m = MINIS.find(function (q) { return q.id === 'mb_lib'; }); return m ? dgDoor(m) : nurseAt(); }
function libEnter() { if (W.fading) return; W.path = []; W.dlg = true; ev('world:dg:enter:lib'); if (beaten('mb_lib')) dgMarkRefill('lib'); /* v5.3 #11 */ if (typeof qStep === 'function') qStep('q_mb_lib', 1); var er = W.entRet;
  intFade(function () { W.dlg = false; libGo('foyer'); if (er) W.inRet = er; AU.play('door', { gain: 0.6 }); }); }
/* v4.29: in through the AV Room's fire door (it only opens from inside: first push it open from the AV Room) */
function libEnterAV() { if (W.fading) return; W.path = []; W.dlg = true; ev('world:dg:enter:lib'); if (beaten('mb_lib')) dgMarkRefill('lib'); /* v5.3 #11 */ if (typeof qStep === 'function') qStep('q_mb_lib', 1); ev('world:lib:enter:av'); var er = W.entRet;
  intFade(function () { W.dlg = false; libGo('av', libLand(LIBG.av, 'exit2')); if (er) W.inRet = er; AU.play('door', { gain: 0.6 }); }); }
/* GG-417 (Ernest t6368u): Library entry scenes. The foyer patrol (foyer0) stands still at the top middle, in front of the
 * north double doors, back to the room (facing the doors). He stands just right of the centre line so the doorway and the
 * landing for players coming back from the Reading Hall stay clear. The Reading Hall Bruiser (hall1) stands still facing the
 * left wall. The Reading Hall blond patrol (hall0) walks left-right only and never faces down toward the south entrance.
 * Posted bullies stay fightable: sight, chase, touch and ambush work as usual once the player has control. */
var LIB_ENTRY_POST = { foyer0: { at: [632, 275], fa: -Math.PI / 2 }, hall1: { fa: Math.PI } };
function libEntryPost(k, f) { var P = LIB_ENTRY_POST[f.key], face;
  if (P) { if (P.at) { var a = lw(LIBG[k], P.at); f.s.x = a[0]; f.s.y = a[1]; f.hx = a[0]; f.hy = a[1]; }
    f.post = P.fa; face = P.fa; f.route = [[f.hx, f.hy]]; f.ri = 0; f.st = 'look'; f.wait = 1e9; }
  else if (k === 'hall' && f.key === 'hall0') { f.lrOnly = 1; face = 0; }
  else if (k === 'hall' && f.key === 'hall2') { f.udOnly = 1; var ax = lw(LIBG.hall, [760, 0])[0]; f.s.x = ax; f.hx = ax; face = Math.PI / 2; f.udFace = face; f.s.el.classList.add('actor'); }
  if (face != null) { f.fa = face; f.lk0 = face; f.s.flip = Math.cos(face) < 0; f.s.el.classList.add('actor'); /* actor: a stopped bully keeps his directional frame instead of the front stand */ waddle(f.s, 0, face); } }
/* the blond's horizontal beat: from his own spot, out to the right and to the left along the aisle, then back and forth */
function libEntryRoute(q, ok) { var x = q.s.x, y = q.hy;
  var ends = [-1, 1].map(function (dir) { var reach = 0; for (var d = 10; d <= 180; d += 10) { if (!ok(x + dir * d, y)) break; reach = d; } return reach; });
  var R = [[x, y]];
  var order = q.lrFace === Math.PI ? [0, 1] : [1, 0];
  order.forEach(function (i) { if (ends[i] >= 20) R.push([x + (i ? 1 : -1) * ends[i], y]); });
  q.route = R; q.ri = 0; q.dirR = 1; q.st = 'look'; q.wait = AW.pause[0] + Math.random() * (AW.pause[1] - AW.pause[0]); q.path = [];
  q.fa = q.lrFace != null ? q.lrFace : 0; q.lk0 = q.fa; q.goal = null; ev('world:aware:route:' + q.id + ':' + R.length); }
/* the girl's vertical beat: up and down the aisle on the right side of the desk column beside the middle aisle */
function libEntryVertRoute(q, ok) { var x = q.hx, y = q.s.y;
  var ends = [-1, 1].map(function (dir) { var reach = 0; for (var d = 10; d <= 380; d += 10) { var ny = y + dir * d; if (!ok(x, ny) || (dir > 0 && ny > 640)) break; reach = d; } return reach; }); /* south end stays in the upper right aisle, clear of the entrance */
  var R = [[x, y]];
  var order = q.udFace === -Math.PI / 2 ? [1, 0] : [0, 1];
  order.forEach(function (i) { if (ends[i] >= 20) R.push([x, y + (i ? 1 : -1) * ends[i]]); });
  q.route = R; q.ri = 0; q.dirR = 1; q.st = 'look'; q.wait = AW.pause[0] + Math.random() * (AW.pause[1] - AW.pause[0]); q.path = [];
  q.fa = q.udFace != null ? q.udFace : Math.PI / 2; q.lk0 = q.fa; q.goal = null; ev('world:aware:route:' + q.id + ':' + R.length); }
/* before the sprite is drawn each frame: posted bullies hold their post and facing; the blond faces left or right only.
 * Alert and chase are untouched, so the player can still fight or ambush them. */
function libEntryFace(f, dt, on) { var s = f.s;
  if (f.post != null) {
    if (f.st === 'alert' || f.st === 'chase') return false;
    s.runK = 0; var dx = f.hx - s.x, dy = f.hy - s.y, dist = Math.hypot(dx, dy);
    f.st = 'look'; f.wait = 1e9;
    if (dist > 3) { var mv = Math.min(dist, 90 * dt); s.x += dx / dist * mv; s.y += dy / dist * mv; f.fa = Math.atan2(dy, dx); if (Math.abs(dx) > 2) s.flip = dx < 0;
      if (on) waddle(s, mv, f.fa); return true; }
    s.x = f.hx; s.y = f.hy; f.fa = f.post; f.lk0 = f.post; s.flip = Math.cos(f.post) < 0;
    if (!f.route || f.route.length !== 1) { f.route = [[f.hx, f.hy]]; f.ri = 0; }
    if (on) waddle(s, 0, f.fa); return true;
  }
  if (f.udOnly && f.st !== 'alert' && f.st !== 'chase') {
    var dxu = f.hx - s.x;
    if (Math.abs(dxu) > 3) { var mvu = Math.min(Math.abs(dxu), 90 * dt); s.x += dxu > 0 ? mvu : -mvu; f.fa = dxu > 0 ? 0 : Math.PI; if (on) waddle(s, mvu, f.fa); return true; }
    s.x = f.hx;
    var vert;
    if (f.st === 'patrol' && f.goal && Math.abs(f.goal[1] - s.y) > 2.9) vert = f.goal[1] < s.y ? -Math.PI / 2 : Math.PI / 2;
    else vert = f.udFace != null ? f.udFace : Math.PI / 2;
    f.fa = vert; f.udFace = vert; f.lk0 = vert;
    if (f.st === 'search') { f.st = 'scan'; f.wait = 0.4; }
    return false;
  }
  if (f.lrOnly && f.st !== 'alert' && f.st !== 'chase') {
    var side;
    if (f.st === 'patrol' && f.goal && Math.abs(f.goal[0] - s.x) > 2.9) side = f.goal[0] < s.x ? Math.PI : 0;
    else side = f.lrFace != null ? f.lrFace : 0;
    s.y = f.hy; f.fa = side; f.lrFace = side; s.flip = side !== 0;
    if (f.st === 'search') { f.st = 'scan'; f.wait = 0.4; f.lk0 = side; }
    else if (f.st === 'look' || f.st === 'scan') f.lk0 = side;
  }
  return false;
}
/* sprites: patrols (the same dungeon patrol code as the other buildings), people, props, the vending machines */
function libPop() { var I = W.inside, D = INT[I.id], k = D.lib, R = LIBG[k], S = libS(); W.dgF = []; W.dgRelay = null; W.libN = {};
  dgFoeSpots('lib', R).forEach(function (p, i) { var key = k + i; if (!dgShouldSpawn('lib', 'mb_lib') || libHushCalm(k)) return; /* stakes: obeying Daigo stands this room's patrol down */ /* v4.66: peaceful until exit, then refill */ var down = dgRefilled('lib') ? !!(S.rf && S.rf[key]) : !!S.f[key]; if (down) return; var id = BULLIES[(i + k.length) % BULLIES.length], s = intSprite(IMG[id + '_map'] ? id + '_map' : id, SPH, 'dgfoe'); s.el.classList.add('foe');
    var a = lw(R, p); s.x = a[0]; s.y = a[1]; place(s, 0); waddle(s, 0, Math.PI / 2); /* v4.28: on the cel stand frame from the first paint */ var fo = { key: key, id: id, s: s, hx: a[0], hy: a[1], tx: null, ty: null, wait: 0.6 + Math.random() * 1.5, st: 'walk', stun: 0 }; libEntryPost(k, fo); W.dgF.push(fo); });
  (LIBP[k] || []).forEach(function (n) { if (!libShow(k, n.id)) return; var a = lw(R, n.at), s;
    if (n.id === 'lamp') { s = libProp(beaten('mb_lib') ? 'dl_lamp_broken' : 'dl_lamp', a[0], a[1], 40 * R.s, 72 * R.s, 'llamp' + (beaten('mb_lib') ? '' : ' on')); }
    else if (n.id === 'mizuno') { if (W.mizPreKneel) { s = celKneel('mizuno', 0, 'lkneel') || intSprite('mizuno_kneel', 64, 'lkneel'); s.x = a[0]; s.y = a[1]; place(s, 0); }
      else if (beaten('mb_lib')) { s = libMzLie(R, n, 1); if (!s) { s = celKneel('mizuno', 0, 'lkneel') || intSprite('mizuno_kneel', 64, 'lkneel'); s.x = a[0]; s.y = a[1]; place(s, 0); } }
      else { s = mbSprite('mb_lib', SPH); s.el.classList.add('dgrelay'); s.el.dataset.mb = 'mb_lib'; W.dgRelay = s; s.x = a[0]; s.y = a[1]; place(s, 0); } }
    else { var img = n.id === 'kenta' && !S.kenta ? (k === 'stacks' ? 'dl_kenta_kn' : 'dl_kenta_sit') : LIB_ART[n.id]; s = intSprite(img, SPH, /^p[bf]/.test(n.id) ? 'dgfoe' : /^s_/.test(n.id) ? 'ldaze' : 'lnpc'); if (img === 'dl_kenta_kn') { s.el.style.backgroundSize = '100% 100%'; s.el.style.backgroundPosition = '50% 100%'; s.el.style.backgroundRepeat = 'no-repeat'; }
      s.x = a[0]; s.y = a[1]; place(s, 0); if (!/^p[bf]/.test(n.id) && img !== 'dl_kenta_kn') libLoop(n.id, s);
      if (/^p[bf]/.test(n.id)) { var vic = (LIBP[k] || []).filter(function (o) { return o.id === (n.id === 'pf' ? 'yuto' : 'hina'); })[0], va = vic ? lw(R, vic.at) : [a[0], a[1] + 40]; s.fa = Math.atan2(va[1] - a[1], va[0] - a[0]); /* v4.28: the tormentors stand in their cel walk model's stand frame, facing the student they pick on */
        waddle(s, 0, s.fa); if (!s.el.dataset.bw && n.id === 'pb2') s.el.classList.add('lflip'); else if (s.el.dataset.bw) s.el.dataset.cel = 1; } }
    W.libN[n.id] = s; });
  if (k === 'gallery' && (!S.roll || !S.e.rollSeen)) { var rb = lr(R, R.rollBlock); W.libRoll = libProp('dl_stacks', (rb[0] + rb[2]) / 2, rb[3] - 6, rb[2] - rb[0] + 10, rb[3] - rb[1] + 26, 'lroll');
    if (S.roll) { S.e.rollSeen = 1; var re = W.libRoll.el; setTimeout(function () { AU.play('rumble', { gain: 0.5 }); re.classList.add('go'); }, 500); ev('world:lib:rolled'); } }
  libChains(k); libHushFoes(); libHushHud();
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s, e = document.createElement('i'), left = libVmLeft(v[0]);
    e.className = 'wvend in' + (v[1] === 'food' ? ' food' : '') + (left ? '' : ' empty'); e.dataset.lv = v[0]; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = X + 'px'; e.style.top = (Y - 6) + 'px'; e.style.zIndex = 100 + Math.round(Y); layer.appendChild(e); W.ints.push({ el: e }); });
  if (R.kit && !libKitDone(R.kit.id)) { var kr = lr(R, R.kit.r); W.libKit = libProp('dl_kit', (kr[0] + kr[2]) / 2, kr[1] + (kr[3] - kr[1]) * 0.62, 46, 40, 'lkit'); }
  if (k === 'av' && IMG.v429_adoor) { var am = libProp('v429_amat', 435 * R.s, 1078 * R.s, 100 * R.s, 68 * R.s, 'amat'); am.el.style.zIndex = 1; am.el.style.filter = 'none'; libProp('v429_adoor', 435 * R.s, 1152 * R.s, 250 * R.s, 112 * R.s, 'adoor'); } /* v4.29 */
  libPlaques(k); libDoorTints(k); libKeyHud(); libSolids(); if (typeof ch1DropPop === 'function') ch1DropPop(); ev('world:dg:pop:' + I.id + ':' + W.dgF.length); }
function libSolids() { if (!root.CK_SHOW_BLOCK) return; var m = document.getElementById('wimap'); if (!m || !W.inside) return; m.querySelectorAll('.cksolid').forEach(function (n) { n.remove(); }); var D = INT[W.inside.id]; if (!D || !D.block) return; D.block.forEach(function (r) { var d = document.createElement('div'); d.className = 'cksolid'; d.style.cssText = 'position:absolute;left:' + r[0] + 'px;top:' + r[1] + 'px;width:' + (r[2] - r[0]) + 'px;height:' + (r[3] - r[1]) + 'px;background:rgba(255,51,85,.32);box-shadow:inset 0 0 0 2px #ff3355;z-index:4000;pointer-events:none'; m.appendChild(d); }); }
function libProp(img, x, y, w, h, cls) { var e = document.createElement('i'); e.className = 'wprop ' + (cls || ''); e.style.backgroundImage = 'url(' + IMG[img] + ')'; e.style.left = (x - w / 2) + 'px'; e.style.top = (y - h) + 'px';
  e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.zIndex = 100 + Math.round(y); layer.appendChild(e); var o = { el: e, x: x, y: y }; W.ints.push(o); return o; }
function libChains(k) { if (beaten('mb_lib')) return; var R = LIBG[k]; Object.keys(R.doors).forEach(function (d) { var D = R.doors[d]; if (D.lock !== 'gate') return; var r = lr(R, D.r), w = Math.min(130, (r[2] - r[0]) * 0.8);
    libProp('dl_chain', (r[0] + r[2]) / 2, d === 'gS' ? r[3] - 8 : r[3] + 4, w, w * 150 / 144, 'lchain'); }); }
function libPlaques(k) { var R = LIBG[k]; Object.keys(R.doors).forEach(function (d) { var to = R.doors[d].to; if (!to || !LIBG[to.split(':')[0]].safe) return; var r = lr(R, R.doors[d].r), e = document.createElement('i');
    e.className = 'lplaq'; e.textContent = 'SAFE ROOM'; e.style.left = ((r[0] + r[2]) / 2) + 'px'; e.style.top = (r[1] - 4) + 'px'; layer.appendChild(e); W.ints.push({ el: e }); }); }
/* v4.34 (Ernest): keys. Two key slots at the top of the screen while you are in the library (empty outline until you hold it),
 * a pickup animation (the key pops up big, then flies into its slot), and the doors they open are colour-coded to match:
 * brass = Kenta's office key, blue = the archive key. Keys do not shine (no glow / sparkle). */
var LKEYS = { okey: { n: 'Office key', col: '#d9a441', dk: '#7a5418' }, akey: { n: 'Back-room key', col: '#4f8fe0', dk: '#1f3f7a' } };
function keySvg(c, d) { return '<svg viewBox="0 0 40 20" aria-hidden="true"><circle cx="9" cy="10" r="7" fill="' + c + '" stroke="' + d + '" stroke-width="2"/><circle cx="9" cy="10" r="2.6" fill="' + d + '"/><path d="M16 8h21v4h-3v4h-3v-4h-3v3h-3v-3h-9z" fill="' + c + '" stroke="' + d + '" stroke-width="1.6" stroke-linejoin="round"/></svg>'; }
function libKeyHud() { var h = document.getElementById('lkeys'), S = libS(); if (!h) { h = document.createElement('div'); h.id = 'lkeys'; (document.getElementById('world') || document.body).appendChild(h); }
  /* v4.36 (Ernest): no empty key boxes; only a small key icon for each key held and not used yet */
  h.innerHTML = Object.keys(LKEYS).filter(function (k) { return !!S[k] && !(S.e && S.e['open_' + k]); }).map(function (k) { var K = LKEYS[k]; return '<span class="lks got" data-k="' + k + '" style="--kc:' + K.col + '" title="' + K.n + '">' + keySvg(K.col, K.dk) + '</span>'; }).join('');
  h.classList.toggle('on', !!libRoom()); }
function keyUse(k) { var h = document.getElementById('lkeys'), e = h && h.querySelector('[data-k="' + k + '"]'); ev('world:lib:key:used:' + k); if (!e) return; e.classList.add('used'); setTimeout(function () { libKeyHud(); }, 450); }
function keyPick(k) { var K = LKEYS[k]; if (!K) return; libKeyHud(); var h = document.getElementById('lkeys'), slot = h && h.querySelector('[data-k="' + k + '"]'), e = document.createElement('div');
  e.className = 'lkpick'; e.innerHTML = keySvg(K.col, K.dk) + '<b>' + K.n + '</b>'; (document.getElementById('world') || document.body).appendChild(e); if (slot) slot.classList.add('wait'); ev('world:lib:key:pick:' + k);
  setTimeout(function () { var r = slot ? slot.getBoundingClientRect() : null; if (r) { e.style.left = (r.left + r.width / 2) + 'px'; e.style.top = (r.top + r.height / 2) + 'px'; } e.classList.add('fly'); }, 900);
  setTimeout(function () { e.remove(); if (slot) { slot.classList.remove('wait'); slot.classList.add('land'); } ev('world:lib:key:slot:' + k); }, 1500); }
function libDoorTints(k) { var R = LIBG[k], S = libS(); Object.keys(R.doors).forEach(function (d) { var L = R.doors[d].lock, K = LKEYS[L]; if (!K) return; var r = lr(R, R.doors[d].r), e = document.createElement('i'), op = !!(S.e && S.e['open_' + L]);
    e.className = 'lkdoor' + (op ? ' open' : ''); e.dataset.k = L; e.style.setProperty('--kc', K.col); e.style.left = r[0] + 'px'; e.style.top = r[1] + 'px'; e.style.width = (r[2] - r[0]) + 'px'; e.style.height = (r[3] - r[1]) + 'px';
    e.innerHTML = '<span>' + keySvg(K.col, K.dk) + '</span>'; layer.appendChild(e); W.ints.push({ el: e }); }); }
/* doors and locks */
var LOCK_TXT = { jam: 'It won\u2019t budge. Something is wedged against it on the other side.', okey: 'Locked. A brass plate: LIBRARIAN\u2019S OFFICE. STAFF ONLY.',
  akey: 'Locked. A card on the door, in neat handwriting: SILENT STUDY. DO NOT DISTURB.', gate: 'A chained gate. The padlock is cold, and it hums.' };
function libLocked(k, d) { var D = LIBG[k].doors[d], L = D.lock, S = libS(); if (!L) return null;
  if (L === 'jam') return S.jam ? null : k === 'carrels' ? 'unjam' : 'jam';
  if (L === 'okey') return S.okey ? null : 'okey'; if (L === 'akey') return S.akey ? null : 'akey';
  if (L === 'gate') return beaten('mb_lib') ? null : 'gate'; if (L === 'boss') return beaten('mb_lib') ? null : 'boss'; return null; }
function libDoor(d) { var k = libRoom(), R = LIBG[k], D = R.doors[d], S = libS(); if (!D) return;
  if (d === 'exit' || d === 'exit2' || d === 'exit3') { W.dlg = true; ev('world:lib:out:' + d); intFade(function () { W.dlg = false; var fe = entOf(d === 'exit2' ? 'library_s' : 'library_e'); if (fe) W.inRet = fe.out.slice(); intExit(); }); return; } /* v4.29: out of the doorway you walked through */
  var lk = libLocked(k, d);
  if (lk === 'unjam') { S.jam = 1; save(); AU.play('rumble', { gain: 0.5 }); ev('world:lib:unjam'); scene(null, [['', '<p class="dim">A library cart is jammed under the handle, wheels kicked sideways. Ryo drags it clear.</p>'], ['ryo', 'There. Shortcut to the front door.', { mood: 'neutral' }]], function () { libThrough(k, d); }); return; }
  if (lk === 'boss') { libBossDoor(k, d); return; }
  if (lk) { doorDeny(d, lk === 'okey' && S.kenta ? 'Locked. Kenta\u2019s key would open it.' : LOCK_TXT[lk], 'world:lib:locked:' + k + ':' + d + ':' + lk); return; }
  if (D.lock && !S.e['open_' + D.lock] && (D.lock === 'okey' || D.lock === 'akey')) { S.e['open_' + D.lock] = 1; save(); keyUse(D.lock); if (typeof sayKey === 'function') sayKey('lib', D.lock === 'okey' ? 'office_open' : 'archive_open'); else toast(D.lock === 'okey' ? 'Kenta\u2019s key turns. The office is open.' : 'The key fits. The back room is open.'); document.querySelectorAll('.lkdoor[data-k=' + D.lock + ']').forEach(function (q) { q.classList.add('open'); }); }
  libThrough(k, d); }
function libThrough(k, d, asked) { if (W.fading) return; var S0 = libS(); if (k === 'archive' && beaten('mb_lib') && !S0.e.tele && !asked) { libTeleAsk(k, d); return; }
  var to = LIBG[k].doors[d].to.split(':'), R2 = LIBG[to[0]]; W.dlg = true; ev('world:lib:door:' + k + ':' + d + '>' + to[0]);
  intFade(function () { W.dlg = false; libGo(to[0], libLand(R2, to[1])); AU.play('door', { gain: 0.45 }); }); }
/* v4.19: after the boss, the first time you walk out of his room you are taken straight to the nurse's office, at her
 * chalkboard (the next lead). The library stays open and empty of patrols, to come back for anything you missed.
 * v4.21: the narrator asks first. Yes = a short walk-over (the screen goes dark, a line of the walk there, footsteps) and the
 * office at her board; No = you simply go on through the door and keep walking. Asked once (the answer is saved). */
var TELE_Q = 'The library has gone quiet. Go directly to the nurse\u2019s office?', TELE_WALK = 'Down the stairs, past the trophy cases, along the empty corridor. The nurse\u2019s door is open.';
function libTeleAsk(k, d) { W.path = []; ev('world:lib:tele:ask');
  dialog('<p class="dim">' + TELE_Q + '</p>', [['Yes, go to the nurse', function () { ev('world:lib:tele:yes'); libTele(); }], ['No, keep walking', function () { var S = libS(); S.e.tele = 1; save(); ev('world:lib:tele:no'); libThrough(k, d, true); }]]); }
function libTele() { var S = libS(); S.e.tele = 1; save(); dgMarkRefill('lib'); /* v5.3 #11 */ W.path = []; W.dlg = true; ev('world:lib:tele');
  walkOver(function () { var D = INT.room, b = D.spots.find(function (q) { return q.id === 'board'; }); roomIn({ restore: 1, at: [b.at[0] + 40, b.at[1], 2] }); W.inRet = nurseAt(); W.dlg = false; save(); ev('world:lib:tele:room');
    AU.play('door', { gain: 0.45 }); if (typeof sayKey === 'function') sayKey('lib', 'nurse_return'); else toast('Back at the nurse\u2019s office. Her chalkboard has the next lead. (The library is clear now, if you missed anything there.)'); }); }
function walkOver(mid) { var f = $('#wifade'); if (!f) { f = document.createElement('div'); f.id = 'wifade'; $('#world').appendChild(f); }
  var q = root.FFF_HALL_MS != null, ms = q ? Math.min(260, root.FFF_HALL_MS) : 450, hold = q ? 120 : 2100; f.style.transitionDuration = ms + 'ms'; W.fading = true;
  f.innerHTML = '<p class="wwalk">' + TELE_WALK + '</p>'; ev('world:lib:walkover');
  requestAnimationFrame(function () { f.classList.add('on', 'cap'); }); if (!q) [0, 1, 2, 3].forEach(function (i) { setTimeout(function () { AU.play('step_concrete', { gain: 0.35, rate: 0.94 + Math.random() * 0.12 }); }, ms + 250 + i * 420); });
  setTimeout(function () { if (mid) mid(); doorHold(function () { f.classList.remove('on'); setTimeout(function () { f.classList.remove('cap'); f.innerHTML = ''; W.fading = false; ev('world:lib:walkover:end'); }, ms + 30); }); /* CH2-PLAYTEST-FIX #3 */ }, ms + hold); }
function libBossDoor(k, d) { var n = libUnp();
  if (n < 3) { if (typeof comment === 'function') comment(sayFill(SAY.hint.unplug_need, { n: n })); else toast('Headphone cables run under this door. Unplug the students first (' + n + '/3).'); ev('world:lib:boss:wait:' + n); return; }
  ev('world:lib:boss:go'); libThrough(k, d); } /* v4.19: no "Go in" prompt: walking into the Archive starts the encounter */
/* arriving in a room: first-visit scenes */
/* v4.19: the boss room: the encounter starts by itself each time you walk in (the scene the first time), no Fight tag or button
 * on him; "Walk away" takes you back out through the door you came in. */
function bossCamSpr() { if (W.bossCamSpr && W.bossCamSpr.el && W.bossCamSpr.el.parentNode) return W.bossCamSpr;
  var N = W.libN || {}, i, k, s, ids = ['mizuno', 'mai', 'kurata', 'bando'];
  for (i = 0; i < ids.length; i++) { s = N[ids[i]]; if (s && s.el && s.el.parentNode) return s; }
  if (W.bentS && W.bentS.s && W.bentS.s.el) return W.bentS.s;
  if (typeof bentSpr === 'function' && root.FFF_SCAM && FFF_SCAM.st && FFF_SCAM.st.bentId) { try { return bentSpr(FFF_SCAM.st.bentId); } catch (eS) {} }
  return null; }
function bossCamTarget() {
  var mz = bossCamSpr(), r = W.ryo, a = W.aoi, aim = W.bossCamAim, mode = W.bossCamMode || (W.runUp ? 'wide' : 'talk'), pts = [], s, cx, cy, needW, needH, Sfit, Sbase, S;
  if (mode === 'wide' || mode === 'clash') pts = [mz, r, a].filter(Boolean);
  else if (aim && aim.x != null) { pts = [aim]; if (mz && aim !== mz && Math.hypot(aim.x - mz.x, aim.y - mz.y) < 220) pts.push(mz); }
  else { if (mz) pts.push(mz); [r, a].forEach(function (q) { if (q && mz && Math.hypot(q.x - mz.x, q.y - mz.y) < 180) pts.push(q); }); }
  if (!pts.length) pts = [r, mz, a].filter(Boolean);
  if (!pts.length) return null;
  var xs = pts.map(function (q) { return q.x; }), ys = pts.map(function (q) { return q.y; });
  var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs), minY = Math.min.apply(null, ys) - SPH, maxY = Math.max.apply(null, ys);
  if (mode === 'wide' || mode === 'clash') {
    cx = (minX + maxX) / 2; cy = (minY + maxY) / 2 + 16;
    if (mz) { var half = (W.vw / (W.S || 1)) / 2, margin = 90; if (mz.x < cx - half + margin) cx = mz.x + half - margin; if (mz.x > cx + half - margin) cx = mz.x - half + margin; }
  } else if (aim && mz && aim !== mz && Math.hypot(aim.x - mz.x, aim.y - mz.y) < 200) { cx = mz.x * 0.62 + aim.x * 0.38; cy = mz.y * 0.72 + aim.y * 0.28; }
  else if (mz) { cx = mz.x; cy = mz.y - 6; }
  else { cx = (minX + maxX) / 2; cy = (minY + maxY) / 2 + 16; }
  needW = (maxX - minX) + (mode === 'wide' || mode === 'clash' ? 220 : 170);
  needH = (maxY - minY) + (mode === 'wide' || mode === 'clash' ? 210 : 210);
  Sfit = Math.min((W.vw || 800) / Math.max(80, needW), (W.vh || 600) / Math.max(80, needH));
  Sbase = (W._libCamS != null) ? W._libCamS : (W.S || 1);
  if (mode === 'clash') S = Math.max(Sbase, Math.min(1.38, Sfit * 1.08));
  else if (mode === 'wide') S = Math.max(0.7, Math.min(Sbase, Sfit * 0.9));
  else S = Math.max(Sbase, Math.min(1.2, Sbase * 1.06));
  return { cx: cx, cy: cy, S: S };
}
function libBoss() { if (beaten('mb_lib') || W._libBossPend) { ev('world:lib:boss:dup'); return; } W._libBossPend = 1; var S = libS(), first = !S.e.archive, m = MINIS.find(function (q) { return q.id === 'mb_lib'; }); W.path = []; W.ryo.v = 0; ev('world:lib:boss:auto:' + (first ? 1 : 0));
  if (first) { S.e.archive = 1; save(); }
  /* v6.5.64: walk Ryo and Aoi in toward Mizuno, then glide + zoom the camera onto him (centred, above the box). */
  libPend(function () { W._libBossPend = 0; if (beaten('mb_lib') || libRoom() !== 'archive') return; libBossApproach(function () { if (beaten('mb_lib') || libRoom() !== 'archive') return; var go = function () { if (beaten('mb_lib') || libRoom() !== 'archive') return; W.libCamHold = 1; W.bossCamHold = 1; miniDialog(m, { base: 1, away: function () { W.libCamHold = 0; W.bossCamHold = 0; libBossCamOff(); if (libRoom() === 'archive' && !beaten('mb_lib')) libThrough('archive', 'gE'); } }); }; if (first) bossEnt('mb_lib', libMotive().concat(libBond('boss')), go); else go(); }); }); }
function libBossApproach(done) {
  var mz = W.libN && W.libN.mizuno, r = W.ryo, a = W.aoi, R = LIBG.archive, talk = lw(R, (LIBP.archive[0] && LIBP.archive[0].talk) || [672, 545]), n = 0, fired = 0;
  function next() { if (fired++) return; if (done) done(); }
  function land(s, x, y) { if (!s) { if (++n >= 2) next(); return; } if (Math.hypot(s.x - x, s.y - y) < 18) { s.dir = mz ? dirTo(s, mz.x, mz.y) : 3; place(s, 0); if (++n >= 2) next(); return; }
    if (typeof actTo === 'function') actTo(s, x, y, 160, function () { s.dir = mz ? dirTo(s, mz.x, mz.y) : 3; place(s, 0); if (++n >= 2) next(); });
    else { s.x = x; s.y = y; s.dir = mz ? dirTo(s, mz.x, mz.y) : 3; place(s, 0); if (++n >= 2) next(); } }
  ev('world:lib:boss:approach');
  land(r, talk[0], talk[1]);
  land(a, talk[0] + 52, talk[1] + 8);
  W.bossCamSpr = mz; W.bossCamMode = 'talk'; libBossCam();
  setTimeout(next, 2400); }
function libBossCam() { var a0 = [W.cam.x, W.cam.y], S0 = W.S, t = 0, k = root.FFF_PAN_K || 1, first = bossCamTarget(); if (!first) return;
  if (W._libCamS == null) W._libCamS = W.S;
  W.bossCamHold = 1; W.scrCam = [first.cx, first.cy];
  W.pan = { scr: 1, boss: 1, run: function (dt) { t += dt; var tgt = bossCamTarget(); if (!tgt) return; var go = 0.8 * k;
    if (t <= go) { var e = ease(Math.min(1, t / go)); W.S = S0 + (tgt.S - S0) * e; var tc = camAt(tgt.cx, tgt.cy); W.cam.x = a0[0] + (tc[0] - a0[0]) * e; W.cam.y = a0[1] + (tc[1] - a0[1]) * e; W.scrCam = [tgt.cx, tgt.cy]; }
    else { var fol = 1 - Math.pow(0.08, Math.max(0.008, dt) * 60); W.S += (tgt.S - W.S) * fol; var t2 = camAt(tgt.cx, tgt.cy); W.cam.x += (t2[0] - W.cam.x) * fol; W.cam.y += (t2[1] - W.cam.y) * fol; W.scrCam = [tgt.cx, tgt.cy]; }
  } }; ev('world:lib:boss:cam'); }
function libBossCamOff(hard) { if (W._bossCamOff) return; var fin = function () { if (W._libCamS != null) { W.S = W._libCamS; W._libCamS = null; } W.pan = null; W.scrCam = null; W.bossCamHold = 0; W.libCamHold = 0; W.bossCamMode = null; W.bossCamAim = null; try { if (root.FFF_SCAM) { FFF_SCAM.st.bridge = false; FFF_SCAM.st.ease = false; } } catch (eC) {} camera(true); ev('world:lib:boss:camoff'); };
  if (hard || root.FFF_SCAM && FFF_SCAM.st && !FFF_SCAM.st.ease) { fin(); return; }
  var a0 = [W.cam.x, W.cam.y], S0 = W.S, S1 = W._libCamS != null ? W._libCamS : W.S, t = 0, end = camAt(W.ryo ? W.ryo.x : a0[0], W.ryo ? W.ryo.y : a0[1]);
  W._bossCamOff = 1; W.pan = { scr: 1, run: function (dt) { t += dt; var e = ease(Math.min(1, t / 0.7)); W.S = S0 + (S1 - S0) * e; W.cam.x = a0[0] + (end[0] - a0[0]) * e; W.cam.y = a0[1] + (end[1] - a0[1]) * e; if (e >= 1) { W._bossCamOff = 0; fin(); } } }; }
function libArrive(k) { var S = libS(), b = beaten('mb_lib'); if (k === 'archive' && !b) { libBoss(); return; } if (S.e[k]) return; var L = null, after = null;
  if (k === 'foyer') { L = LIB_SC.foyer; after = function () { helpTip('libdg', { t: 'The Library', h: mzUi('<p>Mizuno\u2019s library is a maze of rooms. <b>Walk into a doorway</b> to go through. Some doors are locked: look for keys and switches.</p><p>Rooms with a green <b>SAFE ROOM</b> plaque are safe: no patrols, two vending machines (3 buys each) and a first-aid kit. The <b>Map</b> tab draws every room you have seen.</p>', '<p>The library is a maze of rooms. <b>Walk into a doorway</b> to go through. Some doors are locked: look for keys and switches.</p><p>Rooms with a green <b>SAFE ROOM</b> plaque are safe: no patrols, two vending machines (3 buys each) and a first-aid kit. The <b>Map</b> tab draws every room you have seen.</p>') }); }; }
  else if (k === 'hall') L = LIB_SC.hall.concat(libBond('hall')); else if (k === 'ante' && !b) L = LIB_SC.ante.slice(0, -1).concat(libBond('ante'), LIB_SC.ante.slice(-1)); else if (k === 'archive' && !b) { libBoss(); return; }
  else if (k === 'av') L = LIB_SC.av; else if (k === 'safeA' || k === 'safeB') L = [['', '<p class="dim">' + (k === 'safeA' ? 'The staff lounge. Warm light, a kettle, two vending machines humming. Whatever walks the stacks never comes in here.' : 'The library committee\u2019s room. Fairy lights, beanbags, a first-aid box. The purple hum stops at the door.') + '</p>'], ['@tip', 'libsafe', { t: 'Safe room', h: '<p>Nobody follows you in here. Each machine sells <b>3</b> items in all, paid in yen (\u00a5). The first-aid kit fills your health items once.</p>' }]];
  else if (k === 'gallery' && !S.roll) L = [['', '<p class="dim">Compact shelving on rails. One whole run has been rolled out across the room and locked in place: the east door is on the far side of it.</p>'], ['aoi', 'There\u2019ll be a crank somewhere. Libraries keep the controls where the staff work.', { mood: 'neutral' }]];
  if (!L) { S.e[k] = 1; save(); return; } S.e[k] = 1; save(); libPend(function () { scene(null, L, after); }); }
/* v4.30 (Ernest): bond banter for the library boss only (Art & Music / cafeteria wait for their bases). Ryo and Aoi talk on
 * the LOCKED path, the same way as the v4.24 decision banter: Aoi is strategic by nature, agrees with a Strategic Ryo, argues
 * with a Fierce one ({ obj: 1 } lines, dropped once she has folded in, then the "late" line), and meets a Balanced one halfway.
 * hall = the Reading Hall's first visit; ante = arriving in the Silent Study room (before the unplug tip); boss = after Mizuno's first scene, before the fight. */
var LIB_BOND = {
  hall: { fierce: [
    ['ryo', '\u201cRespect.\u201d That\u2019s not respect.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'No. And you\u2019re too loud. Stay off the loop.', { obj: 1, mood: 'neutral' }],
    ['ryo', 'Fine. For now.', { obj: 1, mood: 'neutral' }]],
    late: [
    ['aoi', 'The sign can wait. They can hear you.', { mood: 'neutral' }]],
    strategic: [
    ['aoi', 'Those chairs leave one clear loop for the patrols.', { mood: 'neutral' }],
    ['ryo', 'Scuffs at the turn. They slow down there. So we don\u2019t.', { mood: 'neutral' }],
    ['aoi', '{brisk}Already counting. Next turn\u2019s in four.{/brisk}', { mood: 'neutral' }]],
    balanced: [
    ['ryo', '\u201cSilence is respect.\u201d{p} {slow}He used to stand up for people.{/slow}', { mood: 'neutral' }],
    ['aoi', 'Then help me get past the patrols without giving them someone else to hurt.', { mood: 'neutral' }],
    ['ryo', 'If anyone in here needs us, I\u2019m not walking past.', { mood: 'neutral' }],
    ['aoi', 'Neither am I. Just look before you move.', { mood: 'neutral' }]] },
  ante: { fierce: [
    ['ryo', 'He\u2019s using them like batteries. I\u2019m pulling his plug.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'His door won\u2019t open until all three are free. Look at {shout}THEM{/shout}.', { obj: 1, mood: 'angry' }],
    ['ryo', '{fast}I see them. Don\u2019t talk to me like I don\u2019t.{/fast}', { obj: 1, mood: 'neutral' }]],
    late: [
    ['aoi', 'Three students before that door. I\u2019m not letting your temper put them last.', { mood: 'neutral' }]],
    strategic: [
    ['aoi', 'All three cables run under the west door.', { mood: 'neutral' }],
    ['ryo', 'Free the students and his battery dies. He wired his own off switch.', { mood: 'neutral' }],
    ['aoi', '{brisk}Far cable\u2019s mine. You take the near two.{/brisk}', { mood: 'neutral' }]],
    balanced: [
    ['ryo', 'They can\u2019t even lift their heads. We get them out now.', { mood: 'neutral' }],
    ['aoi', 'Carefully. Pull the wrong thing and we don\u2019t know what happens.', { mood: 'neutral' }],
    ['ryo', 'I\u2019m being careful.{p} {slow}Hang on, you three. We\u2019ve got you.{/slow}', { mood: 'neutral' }],
    ['aoi', 'Then give me a second to check each cable.', { mood: 'neutral' }]] },
  boss: { fierce: [
    ['ryo', 'Close the book, Mizuno. Quiet time\u2019s over.', { hype: 1, mood: 'neutral' }],
    ['aoi', 'Watch the crack, Kazan. It\u2019s Gouki\u2019s, and it feeds the book. Read it before you swing.', { obj: 1, mood: 'neutral' }],
    ['ryo', '{fast}Then read fast. I\u2019m not waiting for another page.{/fast}', { obj: 1, mood: 'neutral' }]],
    late: [
    ['aoi', 'I\u2019m watching the crack because you aren\u2019t. Don\u2019t call that a plan.', { mood: 'neutral' }]],
    strategic: [
    ['aoi', 'He reads a line. Gouki\u2019s crack answers.', { mood: 'neutral' }],
    ['ryo', '{brisk}Then we make him lose his place.{/brisk}', { mood: 'neutral' }],
    ['aoi', '{brisk}I\u2019ll take the pulse. You take the page.{/brisk}', { mood: 'neutral' }]],
    balanced: [
    ['ryo', 'He stood up for first-years. I\u2019m not forgetting that.', { mood: 'neutral' }],
    ['aoi', 'Remember it. Don\u2019t let it make you miss what that lamp is doing.', { mood: 'neutral' }],
    ['ryo', 'I\u2019ll stop him. Hard.{p} {slow}Then I carry him out myself.{/slow}', { mood: 'neutral' }],
    ['aoi', '\u2026Then I\u2019ll tell you when he\u2019s done. Listen for it.', { mood: 'neutral' }]] } };
/* sun3-dread-lib: after "Twelve students." the Compassionate and Strategic paths answer in their own voice (Ryo said "You're safe now" / "You did good" a moment ago). Fierce adds nothing. */
LIB_BOND.post = { fierce: [], late: [], strategic: [['ryo', '{slow}I said nobody\u2019s pushing you.{/slow} That ends here.', { mood: 'neutral' }]],
  balanced: [['ryo', '{slow}I was gentle with you.{/slow} They were never given the choice.', { mood: 'neutral' }]] };
/* the Collection (E4): Gouki's men walk in from the gallery door (walk cycle only) when the second student is unplugged, then the scripted fight (2 enemies, same as the old roamers) */
function libCollectVic() { var N = W.libN || {}, S = libS(); return ['s_pony', 's_mio', 's_boy'].map(function (id) { return !S.unp[id] ? N[id] : null; }).filter(function (q) { return q && q.el && q.el.parentNode; })[0] || null; }
function libCollectStart() { if (libRoom() !== 'ante') return; W.dlg = true; W.path = []; evDisarm('pb3'); ev('world:lib:collect:start');
  /* sotaexit (Ernest t4143u): Sota used to scramble out of the gallery door Daigo walks in through. Now footsteps sound first, Ryo frees him, he startles toward the
   * gallery door and slips out the back way between the right-hand stacks (gE). Only once he (and any freed walker) is out of the room do the collectors walk in. */
  var N = W.libN || {}, sota = libHushLive() && !libS().unp.s_boy && N.s_boy && N.s_boy.el && N.s_boy.el.parentNode;
  if (!sota) { libCollectWalkIn(); return; }
  AU.play('rumble', { gain: 0.3 }); ev('world:lib:collect:sota');
  var sotaLines = [['', '<p class="dim">Footsteps in the gallery, heavy and in step. Ryo yanks Sota\u2019s cable first. The boy slumps forward, gasping.</p>']];
  if (!(SAVE && SAVE.sc && SAVE.sc.sotaLibIntro)) {
    if (SAVE && SAVE.sc) SAVE.sc.sotaLibIntro = 1;
    sotaLines.push(
      ['s_boy', 'H-hey\u2014thanks! Arai S\u014dta, Class 1-B. Wait\u2014', { mood: 'surprised' }],
      ['', '<p class="dim">S\u014dta slaps his empty jacket pocket, eyes going wide.</p>'],
      ['s_boy', 'My handheld\u2014my Kitsune BOY! They must\u2019ve grabbed it when they dragged me in here\u2014I\u2019ll slip out the back stacks, find me at the Gate Plaza scooter rack after!', { mood: 'worried' }]
    );
  }
  scene(null, sotaLines, function () { W.dlg = true; libFreeOne('s_boy', null, { react: 1 }); libCollectWalkIn(); }); }
function libCollectWalkIn() { var room = W.inside, t0 = performance.now(), gap = (W.libWalk || []).some(function (w) { return w.el && w.el.parentNode; }) ? 1 : 0;
  (function wt() { if (W.inside !== room || libRoom() !== 'ante') { W.dlg = false; return; }
    if ((W.libWalk || []).some(function (w) { return w.el && w.el.parentNode; }) && performance.now() - t0 < 9000) { setTimeout(wt, 100); return; } /* their paths never cross */
    if (gap) { gap = 0; setTimeout(wt, 650); return; } /* someone just slipped out: a held breath in the empty room, then the door bangs */
    var R = LIBG.ante, N = W.libN || (W.libN = {}), door = lw(R, R.doors.gS.at), spots = (LIBP.ante || []).filter(function (q) { return q.id === 'pb3' || q.id === 'pb4'; }), n = 0;
    W.dlg = true; AU.play('rumble', { gain: 0.5 }); ev('world:lib:collect:walkin');
    spots.forEach(function (q, i) { var s = intSprite(LIB_ART[q.id], SPH, 'dgfoe'), a = lw(R, q.at); s.x = door[0] + (i ? 34 : -34); s.y = door[1]; place(s, 0); waddle(s, 0, -Math.PI / 2); N[q.id] = s;
      actTo(s, a[0], a[1], 125, function () { if (++n < spots.length) return; W.dlg = false; libStakeColl(); }); }); })(); }
/*LIBHUSH_BEGIN*/
/* sun3-dread-lib STAKES (Ernest t3409u: "If I don't do what Big Daigo says there should be a bad outcome"; plan /workspace/sun3/dread/LIBRARY_STAKES_PLAN.md, approved t3409s13227).
 * Source: tools/dread/stakes.js, spliced here by tools/ch1final/dread_lib_stakes_edits.py (edit THAT, never index.html).
 * CARDS: noise Ryo makes. strike-rules (t1282u): seen and NOT winning round one (lost / escaped; wave 2 never counts), or seen and running out of the room, or defying Daigo, puts a Card on him. A clean win from behind wipes one (floor 0). Leaving resets nothing. Three Cards = a HAUL: the speaker reads a name
 * from the Roll and that student is taken east, for good (unless Ryo is in the room and gets between them). Cards >= 1: patrols notice faster; >= 2: they call each other in and
 * the reinforcement spots fill. BELLS: lying low in a safe room wipes a Card but rings a Bell; three Bells and the Collection comes early.
 * Daigo's three orders (Hina, Yuto, the Collection at the FIRST unplug): obey = someone is lost (or Mizuno gets the pages) and that room's patrol stands down; defy = a Card and a fight.
 * ONLY Arai Sota (Kitsune BOY quest giver) can NEVER be Lost; Ryo frees him first when the Collection trips (t3446u). Hina, Mio, Ueda Rin and Sakai Yuto are a real, permanent risk: if Lost they are gone for good, their later NPC spots stay empty, and a Lost Rin / Yuto is one match fewer in Kitsune BOY.
 * RULE (t3448u): a quest giver or challenger can only be Lost by an in-the-moment choice Ryo can always answer (D2, the Collection with Ryo there, a Haul in Ryo's room). Rin and Yuto are never taken off-screen: not by a Haul in another room, not by the early Bell Collection. No bond path, pick or lock touches this system.
 * REST (t3413u): in a safe room, the couch (SITR sit) or a vending buy counts as a rest once per visit: -1 Card, +1 Bell.
 * Every Lost student: Mizuno +2 HP (cap +8). Every Saved one: Ryo +2 Spirit (cap +10), a free redraw at 3+. Names are read only inside the library; the nurse hears counts.
 * Event-driven only (no per-frame cost besides one distance check while a haul walks). libNoise(kind, w) is the one entry point (sun3-hearing can call it). */
var LIB_HUSH = { cap: 3, resetTo: 1, bellWipe: 1, bellsMax: 3, heavyHp: 3, mzPerLost: 5, mzCap: 0, ryoPerSaved: 2, ryoCap: 10, redrawAt: 3, noticeK: 0.8, grpK: 1.4, stopR: 95 };
var HUSH_BOSS = { hpPerLost: 5, freeAt: 2 }; /* t3492u/t3493u: +5 HP per lost student (about a pair of threes). At 2+ lost, that boss opens with one free extra move. mzCap 0 = no cap.
 * Gouki (GG-92): call hushBossFeed() with no key to add up every building (lib + art + cafe + gym). Wire gym losses in hushBuildingLost('gym'). Do not hook Gouki here. */
function hushBuildingLost(key) {
  if (key === 'lib') {
    var T = (typeof SAVE !== 'undefined' && SAVE.libTally) || null, h = typeof libH === 'function' ? libH() : null, n = 0;
    if (T && T.lost) n = T.lost.length + (T.pages | 0);
    else if (h && h.roll) { n = typeof libRollN === 'function' ? libRollN('lost') : 0; if (h.pages && h.roll.yuto !== 'lost') n += 1; }
    return n;
  }
  if (key === 'art') {
    var T = (typeof SAVE !== 'undefined' && SAVE.artTally) || null, h = typeof artH === 'function' ? artH() : null, n = 0;
    if (T && T.lost) n = T.lost.length + (T.inv | 0);
    else if (h && h.roll) { n = typeof artRollN === 'function' ? artRollN('lost') : 0; if (h.inv) n += 1; }
    return n;
  }
  if (key === 'cafe') { /* sun3-dread-cafe: students sent out on the van + Haru fed seconds in the Lunch Line */
    var T = (typeof SAVE !== 'undefined' && SAVE.cafTally) || null, h = typeof cafH === 'function' && typeof cafS === 'function' && cafS().hush ? cafH() : null, n = 0;
    if (T && T.lost) n = T.lost.length + (T.fed | 0);
    else if (h && h.roll) { n = typeof cafRollN === 'function' ? cafRollN('lost') : 0; if (h.fed) n += 1; }
    return n;
  }
  if (key === 'gym') { var T = (typeof SAVE !== 'undefined' && SAVE.gymTally) || null; return T && T.lost ? T.lost.length : 0; } /* GG-92 */
  return 0;
}
function hushLostAll() { return hushBuildingLost('lib') + hushBuildingLost('art') + hushBuildingLost('cafe') + hushBuildingLost('gym'); } /* sun3-dread-cafe: + the Cafeteria */
/*OWHUSH_BEGIN*/
/* sun3-overworld-dread: students the grounds' possessed walked into the gym (SAVE.gndTaken, set in the c1x block by tools/dread/overworld.js) count in Gouki's sum.
 * Capped at 2 (+10 HP, and the free opening at 2 lost): the Bond finale still finishes him. hushBuildingLost('grounds') is the grounds alone; hushBossFeed() with no key adds it. */
function owTakenN() { var n = (typeof SAVE !== 'undefined' && SAVE && SAVE.gndTaken) | 0; return Math.max(0, Math.min(2, n)); }
(function () { if (typeof hushBuildingLost !== 'function' || typeof hushLostAll !== 'function') return; var b0 = hushBuildingLost, a0 = hushLostAll;
  hushBuildingLost = function (key) { return key === 'grounds' ? owTakenN() : b0(key); };
  hushLostAll = function () { return a0() + owTakenN(); }; })();
/*OWHUSH_END*/
function hushBossFeed(key) { var n = key ? hushBuildingLost(key) : hushLostAll(); return { lost: n, hp: n * (HUSH_BOSS.hpPerLost || 5), freeMove: n >= (HUSH_BOSS.freeAt || 2) }; }
/* C2CW_BEGIN (GGD-384, Erik t2447u): ONE shared "clean win" for every stakes system (Masa's Lift, Goda's Tab, the next bases): a win with no knockdown
 * (Ryo's side never at 25% HP or lower) OR inside 4 rounds, OR opened with a back strike. Path-neutral: reads no bond path and no stealth. */
var C2CW = { rounds: 4, kd: 0.25, min: 1, t: 0, last: null };
function c2CwTick() { try { var U = window.FFF_UI, b = U && U.ST && U.ST.b; if (!b || !b.s) return; [b.s[0], b.bench].forEach(function (f) { if (f && f.max > 0) C2CW.min = Math.min(C2CW.min, Math.max(0, f.hp) / f.max); }); } catch (e) {} }
function c2CwStart() { C2CW.min = 1; if (C2CW.t) clearInterval(C2CW.t); C2CW.t = setInterval(c2CwTick, 120); }
function c2CwStop() { if (C2CW.t) { clearInterval(C2CW.t); C2CW.t = 0; } c2CwTick(); }
function c2CleanWin(win, st0, c) { c2CwStop(); if (!win) return false; c = c || {}; var back = !!(c.amb && c.amb.side === 'back'), rounds = (st0 && st0.rounds) | 0, noKd = C2CW.min > C2CW.kd && !(st0 && st0.endHp != null && (st0.endHp | 0) <= 0), fast = rounds > 0 && rounds <= C2CW.rounds;
  C2CW.last = { back: back, rounds: rounds, min: Math.round(C2CW.min * 100) / 100, noKd: noKd, fast: fast }; return back || noKd || fast; }
window.C2CW = C2CW; window.c2CwStart = c2CwStart; window.c2CwStop = c2CwStop; window.c2CleanWin = c2CleanWin;
/* C2CW_END */
function hushBossOpen(ST, story) {
  var b = ST && ST.b, c = story && story.ctx;
  if (!b || !c || !c.foeOpen) return;
  b.foeOpen = 1; b.turn = 1;
  try { addLog('<b>They take the opening</b>: one free move, from the ones who didn\'t make it.'); } catch (eL) {}
  ev('match:foeOpen');
  try {
    var fb = typeof $ === 'function' ? $('#banner') : document.getElementById('banner');
    if (fb) { fb.innerHTML = '<em>They take the opening.</em>'; fb.className = 'on'; setTimeout(function () { if (fb) fb.className = ''; }, 1400); }
    if (typeof floatAt === 'function' && typeof sideEl === 'function') floatAt(sideEl(1).querySelector('.fbody'), 'OPENING', 'sbecho', -50);
  } catch (eF) {}
  setTimeout(function () {
    if (ST.b !== b || b.over || b.foeOpenSpent || b.turn !== 1) return;
    b.foeOpenSpent = 1;
    if (typeof afterTurn === 'function') afterTurn();
  }, 450);
}

var LIB_ROLL = ['hina', 's_pony', 's_boy', 's_mio'], LIB_SEATS = ['s_pony', 's_boy', 's_mio'], LIB_ROLL_AT = { hina: 'peri', s_pony: 'ante', s_boy: 'ante', s_mio: 'ante' }; /* kbspread (Ernest t4221u): the library holds Sota + Rin as Kitsune BOY players; Yuto's at-risk slot moved to the Storehouse (RACE_ROLL 'yuto', E4). An old save's recorded Lost Yuto still counts (libHushGone / libTally) */
var LIB_KEEP = { s_boy: 1 }; /* t3446u: only Sota is never Lost */
var LIB_MOMENT = { s_pony: 1, hina: 1 }; /* t3448u: quest giver / challenger: lost only where Ryo can step in. ch1events (Ernest t4301u): Hina too - her Periodicals scene is a main-quest beat, so an off-screen Haul never takes her before it plays */
function libKeep(id) { return !!LIB_KEEP[id]; }
function libRiskHeld() { var h = libH(); return LIB_ROLL.filter(function (q) { return h.roll[q] === 'held' && !LIB_KEEP[q]; }); }
function libAwayHeld() { return libRiskHeld().filter(function (q) { return !LIB_MOMENT[q]; }); } /* who an off-screen Haul or the Bell Collection may take */
var LIB_NUMW = ['None', 'One', 'Two', 'Three', 'Four', 'Five'];
function libH() { var S = libS(), h = S.hush; if (!h || typeof h !== 'object') h = S.hush = {}; h.noise = Math.max(0, +h.noise || 0); h.bells = h.bells | 0; h.pages = h.pages | 0;
  ['roll', 'def', 'pend', 'calm', 'found'].forEach(function (q) { if (!h[q] || typeof h[q] !== 'object') h[q] = {}; });
  LIB_ROLL.forEach(function (id) { if (!h.roll[id]) h.roll[id] = 'held'; }); h.roll.s_boy = 'saved'; /* Sota is never at risk (his Kitsune BOY quest) */
  Object.keys(LIB_KEEP).forEach(function (id) { if (h.roll[id] === 'lost') h.roll[id] = 'saved'; }); /* t3446u: Sota can never stay Lost */
  /* older saves: what was already won / unplugged counts as saved */
  if (h.roll.hina === 'held' && S.f.peri_ev) h.roll.hina = 'saved'; if (h.roll.yuto === 'held' && S.f.car_ev) h.roll.yuto = 'saved';
  LIB_SEATS.forEach(function (id) { if (h.roll[id] === 'held' && S.unp[id]) h.roll[id] = 'saved'; }); if (S.f.collect && !h.def.coll) h.def.coll = 'fight';
  return h; }
function libHushLive() { return !beaten('mb_lib'); }
function libFirst(id) { var n = LIB_NM[id] || ''; return n.split(' ').slice(-1)[0]; }
function libCards() { return libHushLive() ? Math.max(0, Math.min(LIB_HUSH.cap, Math.floor(libH().noise + 1e-6))) : 0; }
function libRollN(st) { var h = libH(); return LIB_ROLL.filter(function (id) { return h.roll[id] === st; }).length; }
function libHushGone(id) { var h = libS().hush; return !!(h && h.roll && h.roll[id] === 'lost'); }
function libHushDef(k) { var h = libS().hush; return h && h.def ? h.def[k] || '' : ''; }
function libLostId(id) { var T = SAVE.libTally, k = id === 'mio' ? 's_mio' : id; if (typeof artLostId === 'function' && artLostId(id)) return true;
  if (id === 'yuto' && typeof raceLostId === 'function' && raceLostId('yuto')) return true; /* kbspread: lost in the Storehouse (E4) */
  if ((id === 'cafe_stu' || id === 'haru' || id === 'hc_haru') && typeof cafLostId === 'function' && cafLostId('haru')) return true; /* kbspread: Haru taken in the Cafeteria (E1) */ /* sun3-dread-art: the Wing's Lost too (Kaito, Riku, Kaede, Aya, Iori, Daichi) */ if (T && T.lost) return T.lost.indexOf(k) >= 0; return libHushGone(k); }
function libHushCalm(k) { return libHushLive() && !!libH().calm[k]; }
function libHushRf(R) { return libHushLive() && libCards() >= 2 && R !== LIBG.ante; }
function libSay(who, t) { libPend(function () { if (typeof comment === 'function') comment([[who, t]]); else toast(t); }); }
/* the one noise entry point (kind: fight | card | defy | hear ...) */
function libNoise(kind, w) { if (!libHushLive()) return 0; var h = libH(), c0 = libCards(); w = w == null ? 1 : +w || 0;
  h.noise = Math.max(0, Math.min(LIB_HUSH.cap, h.noise + w)); var c1 = libCards(); save(); ev('world:lib:noise:' + kind + ':' + c1); libHushFoes(); libHushHud();
  if (c1 > c0 && c1 === 1) libSay('aoi', sprWhy(kind) + 'That\u2019s a card on you. Patrols notice you faster now.');
  else if (c1 > c0 && c1 === 2) libSay('aoi', sprWhy(kind) + 'Two cards. More patrols, and they call each other in.');
  if (c1 >= LIB_HUSH.cap && c1 > c0 && !h.haulDue) { h.haulDue = 1; save(); libPend(libHaul); }
  return c1; }
function libQuiet(kind) { if (!libHushLive()) return; var h = libH(); if (h.noise <= 0) { ev('world:lib:quiet:' + kind + ':0'); return; } h.noise = Math.max(0, h.noise - 1); save(); ev('world:lib:quiet:' + kind + ':' + libCards()); libHushFoes(); libHushHud();
  libSay('aoi', 'From behind. Nobody saw. One card off.'); }
/* patrol mood follows the Cards: notice x0.8 (Card 1+), call-in radius x1.4 (Card 2+) */
function libHushFoes() { if (!libRoom()) return; var c = libCards(); (W.dgF || []).forEach(function (f) { if (!f || !f.id) return; if (c >= 1) { var N0 = ntc(f.id); f.N = Object.assign({}, N0, { t: N0.t * LIB_HUSH.noticeK }); } else delete f.N; f.grpK = c >= 2 ? LIB_HUSH.grpK : 1; }); }
/* fight() hook (before the item roll): roamer noise, Mizuno HP from the Lost, +3 HP per man after a haul (heavy) or for Daigo after a grudge */
function libHushFight(ctx, foes, n, boss) { if (typeof artHushFight === 'function') artHushFight(ctx, foes, n, boss); /* sun3-dread-art: Marks, Mai HP */ if (boss || !ctx || !libHushLive()) return;
  if (ctx.mini === 'mb_lib') { if (ctx.toughHp) return; var F = hushBossFeed('lib'), m = libMzHp(); if (m) { ctx.toughHp = m; ev('world:lib:mz:hp:' + m); } if (F.freeMove) { ctx.foeOpen = 1; ev('world:lib:mz:open'); } return; }
  if (ctx.dg !== 'lib' || ctx.mini || ctx.sqItem) return; var h = libH();
  if (!ctx.libev) { if (ctx.amb && ctx.amb.side === 'back') { ctx.libq = 1; ev('world:lib:fight:quiet'); } else sprFront(ctx); }
  var hv = h.heavy ? LIB_HUSH.heavyHp : 0, gd = ctx.libev === 'collect' && h.grudge ? LIB_HUSH.heavyHp : 0; if ((!hv && !gd) || ctx.toughHp) return;
  var CH = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {};
  ctx.toughHp = foes.map(function (id, i) { var b = n === 3 ? GROUP3_HP : (((CH[id] || CH[String(id).replace(/g$/, '')] || {}).hp) | 0) || 18; return b + hv + (i === 0 ? gd : 0); }); ev('world:lib:heavy:' + ctx.toughHp.join(',')); }
function libMzBonus() { return hushBossFeed('lib').hp; }
function libMzHp() { var b = libMzBonus(); if (!b) return 0; var CH = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {}; return (((CH.mb_lib || {}).hp) | 0 || 31) + b; }
function libMzPst(pst) { if (!pst || !libHushLive()) return pst; var n = libRollN('saved'); if (n) pst.spPlus = (pst.spPlus | 0) + Math.min(LIB_HUSH.ryoCap, n * LIB_HUSH.ryoPerSaved); if (n >= LIB_HUSH.redrawAt) pst.freeDisc = Math.max(pst.freeDisc | 0, 1);
  ev('world:lib:mz:pst:' + n + ':' + libMzBonus()); return pst; }
/* fade a sprite out and drop it (no sliding: students have no walk sheets) */
function libFade(s, ms) { if (!s || !s.el) return; s.el.classList.add('out'); var e = s.el; setTimeout(function () { if (e.parentNode) e.remove(); }, ms || 700); }
function libLose(id, how) { if (libKeep(id)) { ev('world:lib:lose:keep:' + id + ':' + how); return; } var h = libH(); if (h.roll[id] === 'lost') return; h.roll[id] = 'lost'; save(); ev('world:lib:lost:' + id + ':' + how); if (typeof playStudentTakenCutscene === 'function' && !_takenCur && !W.cut) { setTimeout(function () { playStudentTakenCutscene(id); }, 180); } if (typeof ch1DropPop === 'function') setTimeout(function () { ch1DropPop(); }, 760); var s = W.libN && W.libN[id]; if (s && libRoom() === LIB_ROLL_AT[id]) { libFade(s); delete W.libN[id]; h.found[id] = 1; save(); }
  if (libRoom()) { libRegrid(libRoom()); if (typeof tagsBuild === 'function') tagsBuild(); } libHushHud(); }
function libSave(id, how) { var h = libH(); if (h.roll[id] === 'lost') return; h.roll[id] = 'saved'; save(); ev('world:lib:saved:' + id + ':' + how); libHushHud(); }
function libCalmRoom(k) { var h = libH(); h.calm[k] = 1; save(); ev('world:lib:calm:' + k); if (libRoom() === k) { (W.dgF || []).forEach(function (f) { libFade(f.s, 650); }); W.dgF = []; } }
/* ---- the HAUL ---- */
function libHaul() { var h = libH(); h.haulDue = 0; save(); if (!libHushLive()) return; var k = libRoom();
  var held = libRiskHeld(), id = held.filter(function (q) { return LIB_ROLL_AT[q] === k && W.libN && W.libN[q]; })[0] || libAwayHeld()[0]; /* t3448u: off-screen only generic students */
  h.noise = LIB_HUSH.resetTo; h.heavy = 1; save(); libHushHud(); libHushFoes();
  if (!id) { ev('world:lib:haul:none'); W.dlg = true; scene(null, LIB_HS.haul_none, function () { W.dlg = false; }); return; }
  var here = !!(k && LIB_ROLL_AT[id] === k && W.libN && W.libN[id] && W.libN[id].el && W.libN[id].el.parentNode);
  ev('world:lib:haul:' + id + ':' + (here ? 'here' : 'away')); W.dlg = true; AU.play('rumble', { gain: 0.4 });
  scene(null, libHaulLines(id, here), function () { W.dlg = false; if (here) libHaulWalk(id); else libLose(id, 'away'); }); }
function libHaulLines(id, here) { return [['', '<p class="dim">A speaker clicks. A voice, flat and tired: <b>\u201c' + LIB_NM[id] + '. Card three. East.\u201d</b></p>'],
  here ? ['aoi', 'They\u2019re coming for ' + libFirst(id) + '. Get between them, or let them pass.', { mood: 'neutral' }] : ['aoi', 'That\u2019s our noise. Somebody else pays for it.', { mood: 'sad' }],
  here ? ['ryo', 'Not while I\u2019m here.', { mood: 'neutral' }] : ['ryo', '{slow}\u2026I heard.{/slow}', { mood: 'neutral' }]]; }
function libHaulWalk(id) { var k = libRoom(), R = LIBG[k], v = W.libN[id], dk = Object.keys(R.doors || {}).filter(function (d) { return !R.doors[d].lock; }), pref = dk.filter(function (d) { return /gallery|av:|safe/.test(String(R.doors[d].to)); })[0] || dk[0];
  var door = lw(R, R.doors[pref].at), n = 0, E = [];
  ['bully3', 'bully1'].forEach(function (b, i) { var s = intSprite(IMG[b + '_map'] ? b + '_map' : b, SPH, 'dgfoe'); s.x = door[0] + (i ? 28 : -28); s.y = door[1]; place(s, 0); waddle(s, 0, -Math.PI / 2); E.push(s);
    actTo(s, v.x + (i ? 40 : -40), v.y + 12, 105, function () { if (++n < 2) return; var H = W.libHaul; if (H && H.id === id) H.tm = setTimeout(libHaulEnd, 1900); }); });
  W.libHaul = { id: id, esc: E, t0: performance.now() }; clearTimeout(W.libHaulBk); W.libHaulBk = setTimeout(libHaulEnd, 9000); /* never hangs: if the walk is cut short the student is still taken */
  libSay('aoi', 'Walk into them to stop it. Or let them pass.'); }
function libHaulNear() { var H = W.libHaul, r = W.ryo; if (!H || H.fight) return false; return H.esc.some(function (s) { return s && s.el && s.el.parentNode && Math.hypot(s.x - r.x, s.y - r.y) < LIB_HUSH.stopR; }); }
function libHaulEnd() { var H = W.libHaul; if (!H || H.fight) return; W.libHaul = null; clearTimeout(W.libHaulBk); clearTimeout(H.tm); var v = W.libN && W.libN[H.id];
  if (v && libRoom() === LIB_ROLL_AT[H.id]) libFade(v); H.esc.forEach(function (s) { libFade(s); }); libLose(H.id, 'here'); }
function libHaulStop() { var H = W.libHaul; H.fight = 1; clearTimeout(W.libHaulBk); clearTimeout(H.tm); libNoise('defy', 1); var r = W.ryo;
  var foe = H.esc.slice().sort(function (a, b) { return Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y); })[0];
  scriptedFight({ key: 'haul', lines: LIB_HS.haul_stop, grp: ['bully3', 'bully1'], foe: foe, focus: H.esc.concat([W.libN && W.libN[H.id]]).filter(Boolean), ctx: { dg: 'lib', dgk: 'haul', dgm: W.inside.id, libev: 'haul', libHaul: H.id } }); }
/* ---- Daigo's orders ---- */
function libAsk(key, who, q, opts, cb) { var pt = who === 'pf' ? (IMG.bully4_fig ? 'bully4_fig' : null) : (IMG.bully2_fig ? 'bully2_fig' : null); ev('world:lib:ask:' + key); W.dlg = true;
  dialog('<b>' + (who === 'pf' ? 'Prefect' : 'Big Daigo') + '</b><p class="q">\u201c' + q + '\u201d</p><p class="dim">' + LIB_HS.ask_dim[key] + '</p>', opts.map(function (o) { return [o[0], function () { W.dlg = false; ev('world:lib:pick:' + key + ':' + o[1]); cb(o[1]); }, o[2] || '']; }), pt, {}); }
function libStakeHina() { var h = libH(); if (!libHushLive()) { libFightScene('peri_ev', ['bully2', 'bully3'], LIB_SC.peri); return; } if (h.roll.hina !== 'held' || h.def.hina) return;
  if (h.pend.hina) { libFightScene('peri_ev', ['bully2', 'bully3'], libPeriF()); return; }
  W.dlg = true; ev('world:lib:daigo:hina'); W.path = []; scene(null, LIB_SC.peri.slice(0, -1), function () { W.dlg = false; libAsk('hina', 'pb1', 'Third card\u2019s hers, Kazan. Walk on, and you wear nothing.', [['Walk on', 'obey'], ['Take her card', 'card'], ['Stop him', 'fight', 'hot']], libHinaPick); }); }
function libHinaPick(p) { var h = libH(), S = libS(), N = W.libN || {};
  if (p === 'obey') { h.def.hina = 'obey'; save(); W.dlg = true; scene(null, LIB_HS.peri_obey, function () { W.dlg = false; [N.pb1, N.pb2].forEach(function (s) { libFade(s); }); delete N.pb1; delete N.pb2; libLose('hina', 'obey'); libCalmRoom('peri'); }); return; }
  if (p === 'card') { h.def.hina = 'card'; S.f.peri_ev = 1; libSave('hina', 'card'); save(); libNoise('card', 1); /* the counter goes up as the card is pinned */ W.dlg = true; scene(null, LIB_HS.peri_card, function () { W.dlg = false; [N.pb1, N.pb2].forEach(function (s) { libFade(s); }); delete N.pb1; delete N.pb2; libRegrid('peri'); if (typeof tagsBuild === 'function') tagsBuild();
    libPend(function () { W.dlg = true; scene(null, LIB_SC.peri2, function () { W.dlg = false; }); }); }); return; }
  h.pend.hina = 1; save(); libNoise('defy', 1); libFightScene('peri_ev', ['bully2', 'bully3'], libPeriF()); }
function libStakeYuto() { libFightScene('car_ev', ['bully4'], LIB_SC.carrels); return; /* kbspread: Yuto is no longer at risk in the library: the prefect is a plain fight now. The old Daigo order below is kept only for reference */ var h = libH(); if (h.roll.yuto !== 'held' || h.def.yuto) return;
  if (h.pend.yuto) { libFightScene('car_ev', ['bully4'], libCarF()); return; }
  W.dlg = true; ev('world:lib:daigo:yuto'); W.path = []; scene(null, LIB_SC.carrels.slice(0, -1), function () { W.dlg = false; libAsk('yuto', 'pf', 'Daigo\u2019s rule. Every page goes in the box. Walk on.', [['Let it be', 'obey'], ['Stop the prefect', 'fight', 'hot']], libYutoPick); }); }
/* t3446u / t3493u: D2 'Let it be' takes Yuto (Lost for good, Mizuno +5 from the Roll). One edge: if his side quest is already running (Bando first), he stays so its hand-in still works, and the pages give the same +5 */
function libYutoCanLose() { try { var q = typeof sqState === 'function' ? sqState('sq_yuto') : null, st = q ? q.st | 0 : 0; return st !== 2 && st !== 3; } catch (e) { return true; } }
function libQGone(id) { return id === 'sq_yuto' && libLostId('yuto') && ((typeof sqState === 'function' ? sqState('sq_yuto').st | 0 : 0) < 2); } /* his quest was never taken: journal says missed */
function libFiveLost() { return ['s_pony', 'yuto', 'art_stu', 'cafe_stu'].some(function (id) { return libLostId(id); }); } /* a Kitsune BOY challenger is gone for good: Glitch's five can no longer be met */
function libYutoPick(p) { var h = libH(), N = W.libN || {};
  if (p === 'obey') { var gone = libYutoCanLose(); h.def.yuto = 'obey'; if (!gone) { h.pages = 1; ev('world:lib:pages'); } save(); W.dlg = true; scene(null, gone ? LIB_HS.car_obey_lost : LIB_HS.car_obey, function () { W.dlg = false; libFade(N.pf); delete N.pf; if (gone) libLose('yuto', 'obey'); libRegrid('carrels'); libCalmRoom('carrels'); libHushHud(); }); return; }
  h.pend.yuto = 1; save(); libNoise('defy', 1); libFightScene('car_ev', ['bully4'], libCarF()); }
/* the Collection: at the FIRST unplug, while wired seats remain */
function libWired() { var h = libH(), S = libS(); return LIB_SEATS.filter(function (id) { return !S.unp[id] && h.roll[id] === 'held'; }); }
function libWiredRisk() { return libWired().filter(function (id) { return !libKeep(id); }); }
function libWiredAway() { return libWiredRisk().filter(function (id) { return !LIB_MOMENT[id]; }); } /* the Bell Collection happens off-screen */
function libCollectDue() { var S = libS(), h = libH(); if (!libHushLive() || libRoom() !== 'ante' || S.f.collect || S.e.cin_collect || h.def.coll) return false; return LIB_SEATS.filter(function (id) { return S.unp[id]; }).length >= 1 && libWiredRisk().length > 0; }
function libCollGrp() { return libCards() >= 2 ? ['bully2', 'bully3', 'bully1'] : ['bully2', 'bully3']; }
function libStakeColl() { var h = libH(); if (!libHushLive()) { libFightScene('collect', ['bully2', 'bully3'], LIB_SC.collect); return; } if (h.def.coll) return;
  if (h.pend.coll) { libFightScene('collect', libCollGrp(), LIB_HS.coll_f); return; }
  W.dlg = true; W.path = []; ev('world:lib:daigo:coll'); scene(null, libFreeKeep().concat(libCollIntro()), function () { W.dlg = false; libAsk('coll', 'pb3', 'Stand aside, Kazan. Gouki wants three. We take what\u2019s still wired.', [['Stand aside', 'obey'], ['Stop them', 'fight', 'hot']], libCollPick); }); }
function libCollPick(p) { var h = libH(), N = W.libN || {};
  if (p === 'obey') { h.def.coll = 'obey'; save(); var Wd = libWiredRisk(); W.dlg = true; scene(null, libCollObeyLines(Wd), function () { W.dlg = false; [N.pb3, N.pb4].forEach(function (s) { libFade(s); }); delete N.pb3; delete N.pb4; Wd.forEach(function (id) { libLose(id, 'coll'); }); libCalmRoom('gallery'); libRegrid('ante'); if (typeof tagsBuild === 'function') tagsBuild(); libUnpDone(); }); return; }
  h.pend.coll = 1; save(); libNoise('defy', 1); libFightScene('collect', libCollGrp(), LIB_HS.coll_f); }
function libCollObeyLines(Wd) { return [['', '<p class="dim">Ryo steps aside. Daigo unplugs ' + Wd.map(function (id) { return libFirst(id); }).join(' and ') + ', slow and neat, and walks them out the gallery door.</p>'],
  ['bully2', 'Good. Quiet. {slow}The gallery patrol stands down for you.{/slow}', { mood: 'neutral', nm: 'Big Daigo' }], ['aoi', 'They only left us the ones we\u2019d already freed.', { mood: 'sad' }], ['ryo', '{slow}I let them.{/slow}', { mood: 'neutral' }]]; }
function libUnpDone() { if (libUnp() >= 3) scene(null, LIB_SC.unp_all, function () { if (typeof sayKey === 'function') sayKey('hint', 'unplug_done'); else toast('The west door\u2019s clear. Mizuno\u2019s back there.'); }); }
/* back() -> libBack(): true = handled here (stop) */
function libStakeBack(win, st) { var c = st.ctx || {}, ok = win && !st.escaped, h;
  if (ok && c.libq) libQuiet('fight'); sprFrontEnd(c, ok, libNoise, st); /* strike-rules */
  if (!libHushLive() && c.libev !== 'haul') return false; h = libH();
  if (c.libev === 'haul') { var id = c.libHaul, H = W.libHaul; W.libHaul = null; if (H) H.esc.forEach(function (s) { libFade(s, 300); }); if (ok) { libSave(id, 'haul'); libPend(function () { W.dlg = true; scene(null, LIB_HS.haul_won.map(function (l) { return [l[0], l[1].replace(/\{name\}/g, libFirst(id)), l[2]]; }), function () { W.dlg = false; }); }); } else libLose(id, 'haulfight'); return true; }
  if (c.libev === 'peri_ev') { delete h.pend.hina; if (ok) { h.def.hina = 'fight'; h.grudge = 1; save(); libSave('hina', 'fight'); return false; } h.def.hina = 'fled'; save(); libFadeN(['pb1', 'pb2']); libLose('hina', 'fled'); return true; }
  if (c.libev === 'car_ev') { delete h.pend.yuto; return false; /* kbspread: plain fight, nobody is taken */ }
  if (c.libev === 'car_ev_old') { delete h.pend.yuto; if (ok) { h.def.yuto = 'fight'; save(); libSave('yuto', 'fight'); return false; } h.def.yuto = 'fled'; if (libYutoCanLose()) { save(); libFadeN(['pf']); libLose('yuto', 'fled'); } else { h.pages = 1; save(); ev('world:lib:pages'); libFadeN(['pf']); } return true; }
  if (c.libev === 'collect') { delete h.pend.coll; if (ok) { h.def.coll = 'fight'; save(); return false; } h.def.coll = 'fled'; save(); libFadeN(['pb3', 'pb4']); libWiredRisk().forEach(function (id) { libLose(id, 'collfled'); }); return true; }
  return false; }
function libStakeAfter(k, L) { if (k === 'car_ev') return L; if (!libHushLive() || !libS().hush) return L; var pre = k === 'peri_ev' ? LIB_HS.peri_win : k === 'car_ev' ? LIB_HS.car_win : [];
  if (k === 'collect') L = L.map(function (l) { return l[0] === 'ryo' && /Free the last one/.test(l[1] || '') ? ['ryo', libWiredRisk().length > 1 ? 'Then tonight he\u2019s short. Free the rest.' : 'Then tonight he\u2019s short. Free the last one.', l[2]] : l; });
  return (pre || []).concat(L); }
/* ---- arrivals: the notice board, empty places, lying low ---- */
function libHushArrive(k) { if (!libHushLive()) return; var h = libH();
  if (!h.seen) { h.seen = 1; save(); if (k === 'foyer') libPend(function () { W.dlg = true; scene(null, LIB_HS.hush_board, function () { W.dlg = false; libHushHud(); }); }); }
  LIB_ROLL.forEach(function (id) { if (h.roll[id] === 'lost' && LIB_ROLL_AT[id] === k && !h.found[id]) { h.found[id] = 1; save(); ev('world:lib:empty:' + id); libPend(function () { W.dlg = true; scene(null, libEmptyLines(id), function () { W.dlg = false; }); }); } });
  W.libRestArm = (k === 'safeA' || k === 'safeB') ? k : null; /* one rest per visit: walking out and back in re-arms it */
  libHushHud(); }
function libEmptyLines(id) { var seat = /^s_/.test(id); return [['', '<p class="dim">' + (seat ? 'One chair is pushed back. The headphones are still swinging on their cable.' : libFirst(id) + '\u2019s place is empty. A purple card lies where ' + (id === 'yuto' ? 'he' : 'she') + ' was.') + '</p>'],
  ['aoi', 'We were too slow for ' + libFirst(id) + '.', { mood: 'sad' }], ['ryo', '{slow}Then we stop being slow.{/slow}', { mood: 'neutral' }]]; }
/* a rest = sitting on the couch (sitFinishAnim) or a vending buy (libBuySoda / eatFood) in a safe room, once per visit, only with a Card to wipe */
function libRestUse(kind) { var k = libRoom(); if (!libHushLive() || !k || W.libRestArm !== k || (kind !== 'sit' && libCards() <= 0)) { ev('world:lib:rest:skip:' + kind); return false; }
  W.libRestArm = null; var h = libH(); var noise0 = h.noise; var took = 1; h.noise = Math.max(0, h.noise - LIB_HUSH.bellWipe); took = h.noise < noise0; h.bells = Math.min(LIB_HUSH.bellsMax, h.bells + 1); save(); ev('world:lib:rest:' + kind + ':' + h.bells); libHushHud(); libHushFoes();
  var t = h.bells >= LIB_HUSH.bellsMax ? 'Third bell. That\u2019s their signal.' : 'A bell, far off. They\u2019re counting how long we rest.';
  if (typeof comment === 'function') comment([['', '<span class="dim">' + (took ? 'One Card off. ' : '') + 'Far off, a bell rings once.</span>'], ['aoi', t]]); else toast((took ? 'One Card off. ' : '') + 'A bell rings (' + h.bells + '/3).');
  if (h.bells === 1 && typeof helpTip === 'function') helpTip('librest', { t: 'Bells', h: '<p>Resting rings a <b>Bell</b>, and removes a Card if you have one. At <b>3 Bells</b>, the Collection comes early: the patrol comes to take students.</p>' }); /* ch1-script #10 tip 2 */
  if (h.bells >= LIB_HUSH.bellsMax) libPend(libBellsColl); return true; }
function libFreeOne(id, line, o) { var S = libS(); if (S.unp[id] || !libHushLive()) return []; S.unp[id] = 1; if (libH().roll[id] !== 'lost') libSave(id, 'freed'); save(); ev('world:lib:keep:freed:' + id); var s = W.libN && W.libN[id]; if (s && libRoom() === 'ante') { libStandUp(id, s, o); delete W.libN[id]; libRegrid('ante'); }
  return line ? [line] : []; }
function libFreeSota() { return libFreeOne('s_boy', ['', '<p class="dim">Ryo yanks Sota\u2019s cable first. The boy slumps forward, free, and slips off between the stacks to the back door.</p>']); }
function libFreeKeep() { return libFreeSota(); }
function libBellsColl() { var h = libH(), S = libS(); if (h.def.coll || S.f.collect) return; h.def.coll = 'bells'; var Fs = libFreeKeep(), Wd = libWiredAway(); save(); ev('world:lib:bells:coll:' + Wd.length);
  W.dlg = true; scene(null, Fs.concat(Wd.length ? [['', '<p class="dim">The bell rings a third time. The speaker reads: <b>\u201c' + Wd.map(function (id) { return LIB_NM[id]; }).join('. ') + '. East.\u201d</b></p>'], ['aoi', 'They didn\u2019t wait for us. The Silent Study\u2019s emptier now.', { mood: 'sad' }], ['ryo', '{slow}No more hiding.{/slow}', { mood: 'neutral' }]]
    : [['', '<p class="dim">The bell rings a third time. No name is read tonight.</p>']]), function () { W.dlg = false; Wd.forEach(function (id) { libLose(id, 'bells'); }); libUnpDone(); }); }
var LIB_HALL_AT = { hina: 'Hina\u2019s place by the wall', mio: 'Mio\u2019s corner', yuto: 'Yuto\u2019s pacing spot', s_pony: 'Rin\u2019s desk in Class 1-A' };
function libHallGoneIds() { return ['hina', 'mio', 's_pony'].filter(function (id) { return libLostId(id); }); }
function libHallGoneLines() { var gone = libHallGoneIds();
  if (!gone.length) return [];
  var t = gone.length === 1 ? LIB_HALL_AT[gone[0]] + ' is empty. ' + (gone[0] === 'hina' ? 'Only a purple card is left.' : gone[0] === 'mio' ? 'She was counting the hums.' : gone[0] === 'yuto' ? 'The floor still has his pacing scuffs.' : 'Her pencil is still on it.')
    : gone.map(function (id) { return LIB_HALL_AT[id]; }).join(', ').replace(/, ([^,]*)$/, ' and $1') + ' are empty. Only scuff marks and purple cards left.';
  return [['', '<p class="dim">' + t + '</p>']]; }
function libHallGone() { if (!beaten('mb_lib') || !W.inside || W.inside.id !== 'hall') return;
  if (!libHallGoneIds().length) return;
  var h = libH(); if (h.hallBeat) return;
  var L = libHallGoneLines(); if (!L.length) return;
  h.hallBeat = 1; save(); ev('world:lib:hall:gone');
  W.dlg = true; scene(null, L, function () { W.dlg = false; }); }
/* ---- HUD pill (event-driven) and the Roll card ---- */
function libHushHud() { var e = document.getElementById('libhush'), h = libS().hush, on = libHushLive() && !!libRoom() && !!(h && h.seen);
  if (!on) { if (e) e.classList.remove('on'); return; }
  if (!e) { e = document.createElement('button'); e.id = 'libhush'; e.type = 'button'; e.setAttribute('aria-label', 'Hush cards and bells: show the list'); e.addEventListener('click', function (ev0) { ev0.stopPropagation(); if (!W.dlg && !W.cut) libRollCard(); }); (document.getElementById('world') || document.body).appendChild(e); }
  var c = libCards(), b = libH().bells, pip = function (n, t) { var s = ''; for (var i = 0; i < 3; i++) s += '<' + t + (i < n ? ' class="on"' : '') + '></' + t + '>'; return s; }, sig = c + ':' + b;
  if (e.dataset.sig !== sig) { e.dataset.sig = sig; e.innerHTML = '<b>CARDS</b><span>' + pip(c, 'i') + '</span><b>BELLS</b><span>' + pip(b, 'u') + '</span>'; }
  e.className = 'on' + (c >= 2 ? ' hot' : ''); }
function libRollHtml() { var h = libH(), lab = { held: 'held', saved: 'safe', lost: 'sent east' };
  return '<p>' + LIB_ROLL.map(function (id) { return '<span class="lr ' + h.roll[id] + '">' + LIB_NM[id] + ' \u00b7 ' + lab[h.roll[id]] + '</span>'; }).join('<br>') + '</p><p class="dim">Cards ' + libCards() + '/3 \u00b7 Bells ' + h.bells + '/3. At three Cards, a name is read. Seen and not winning round one, or seen and running out: +1. Clean hit from behind: -1 (never below 0). Leaving resets nothing.</p>'; }
function libRollCard() { ev('world:lib:roll:card'); W.dlg = true; scene(null, [['', lnote('THE LIST \u00b7 tonight', libRollHtml())]], function () { W.dlg = false; }); }
/* ---- Mizuno: the count, the tally card, the nurse's count ---- */
function libMotive() { var L = LIB_SC.motive.slice(); if (!libS().hush || !libS().hush.seen) return L; var n = libRollN('lost'), sv = libRollN('saved'), T;
  T = n === 0 ? [['mb_lib', 'Nobody was taken to Gouki tonight. {slow}\u2026How?{/slow}', { mood: 'calm' }], ['ryo', 'Because nobody\u2019s walking into Gouki\u2019s gym on my watch.', { mood: 'angry' }]]
    : [['mb_lib', LIB_NUMW[n] + ' more tonight. {slow}I heard every name.{/slow}', { mood: 'calm' }], ['ryo', 'Then you\u2019re answering for every single one of them right now.', { mood: 'angry' }]];
  if (sv >= LIB_HUSH.redrawAt) T.push(['aoi', 'The ones we kept are with us, Kazan.', { mood: 'neutral' }]);
  ev('world:lib:motive:' + n + ':' + sv); return L.slice(0, 2).concat(T, L.slice(2)); }
function libPostTally(L) { var h = libS().hush; if (!h || !h.seen) return L;
  return L.concat([['', lnote('THE LIST \u00b7 the library', libTallyHtml())]]); }
function libTallyHtml() { var h = libH(), by = function (st) { return LIB_ROLL.filter(function (id) { return h.roll[id] === st; }).map(function (id) { return LIB_NM[id]; }); }, sv = by('saved'), fr = by('held'), lo = by('lost');
  return (sv.length ? '<p><b>Safe:</b> ' + sv.join(', ') + '</p>' : '') + (fr.length ? '<p><b>Freed when the lamp broke:</b> ' + fr.join(', ') + '</p>' : '') + (lo.length ? '<p class="lost"><b>Taken to Gouki:</b> ' + lo.join(', ') + '</p>' : '<p><b>Taken to Gouki:</b> nobody</p>') +
    '<p class="dim">Before tonight: 12. Gone to the gym: ' + (12 + lo.length) + '.</p>'; }
function libTallyFreeze() { if (SAVE.libTally || !libS().hush || !libS().hush.seen) return; var h = libH(), by = function (st) { return LIB_ROLL.filter(function (id) { return h.roll[id] === st; }); };
  SAVE.libTally = { saved: by('saved'), lost: by('lost'), freed: by('held') }; save(); ev('world:lib:tally:' + SAVE.libTally.saved.length + ':' + SAVE.libTally.lost.length); libHushHud(); }
function libTallyNurse() { var T = SAVE.libTally; if (!T || !T.lost) return null; var n = T.lost.length; ev('world:lib:tally:nurse:' + n);
  return n ? ['aoi', 'Twelve before tonight. ' + LIB_NUMW[n] + ' more from the library. We couldn\u2019t stop them.', { mood: 'sad' }] : ['aoi', 'Twelve before tonight. None more from the library. We kept them all.', { mood: 'neutral' }]; }
/* stakes lines (all spoken lines <= 16 words; Ryo serious) */
var LIB_HS = {
  ask_dim: { hina: 'Walk away: Hina is taken to Gouki. The patrol here leaves. Take her Card: it goes on you. Stop Daigo: you get a Card, and a fight.',
    get yuto() { return mzUi('Walk away: Yuto is taken to Gouki, and Mizuno gets his pages (+2 HP). The patrol here leaves. Stop the prefect: you get a Card, and a fight.', 'Walk away: Yuto is taken to Gouki, and the Librarian gets his pages (+2 HP). The patrol here leaves. Stop the prefect: you get a Card, and a fight.'); },
    coll: 'Stand aside: every student still held is taken to Gouki. The gallery patrol leaves. Stop them: you get a Card, and a fight.' },
  hush_board: [['', lnote('LIBRARY RULES', '<p>Quiet.</p><p>Be seen by my patrols and don\u2019t put them down in the first round, you get a <b>Card</b>. Run out after they see you, still a Card. Three Cards and I read a name. <b>That student goes to Gouki.</b></p><p class="sig">\u2014 Big Daigo, Floor Prefect</p>')],
    ['ryo', 'So if we\u2019re loud, somebody else pays for it.', { mood: 'neutral' }], ['aoi', 'Then we hit them from behind. Quietly.', { mood: 'neutral' }],
    ['@tip', 'libhush', { t: 'Cards', h: '<p>A patrol that sees you costs a <b>Card</b> if you don\u2019t win the fight in <b>Round 1</b>, or if you run out of the room after being seen. Leaving never wipes a Card. Win a fight you start from behind to remove one (never below 0). At <b>3 Cards</b>, a student on the list is taken to Gouki for good, unless you step in. Tap CARDS to see the list.</p>' }]],
  haul_none: [['', '<p class="dim">A speaker clicks. <b>\u201cNo names left on the sheet.\u201d</b> Then, quieter: <b>\u201cFind the noise.\u201d</b></p>'], ['aoi', 'Nobody left for them to take. Now they hunt us.', { mood: 'neutral' }]],
  haul_stop: [['ryo', 'Let go of them.', { hype: 1, mood: 'angry' }], ['bully3', 'That\u2019s three Cards. Step aside, Kazan.', { mood: 'neutral' }]],
  haul_won: [['', '<p class="dim">The prefects scatter. {name} is shaking, but still here.</p>'], ['aoi', '{name}, stay put. Nobody\u2019s taking you tonight.', { mood: 'neutral' }]],
  peri_obey: [['', '<p class="dim">Ryo keeps walking. Behind him the stamp comes down. Two prefects walk Hina toward the far door. Her lips move. No sound.</p>'],
    ['bully2', 'Good. {slow}Periodicals is quiet for you tonight, Kazan.{/slow}', { mood: 'neutral', nm: 'Big Daigo' }], ['aoi', 'That was a choice, Ryo.', { mood: 'sad' }], ['ryo', '{slow}I know.{/slow}', { mood: 'neutral' }]],
  peri_card: [['ryo', 'Give it here. It\u2019s mine now.', { mood: 'neutral' }], ['', '<p class="dim">Daigo pins the purple card to Ryo\u2019s sleeve, slow and neat. Then he walks out with the prefect.</p>'],
    ['bully2', 'Noted, Kazan. {slow}Mizuno will see it.{/slow}', { mood: 'neutral', nm: 'Big Daigo' }], ['aoi', 'One card on you. Every time they see us and we don\u2019t win round one, another.', { mood: 'neutral' }]],
  peri_win: [['', '<p class="dim">Daigo staggers to the west door, holding his ribs.</p>'], ['bully2', 'Mizuno will hear. {slow}So will Gouki.{/slow}', { mood: 'angry', nm: 'Big Daigo' }]],
  car_obey: [['', '<p class="dim">The prefect feeds the last page into the box. It hums. He walks out with it, and the far patrol follows him.</p>'],
    ['aoi', 'Those pages go to Mizuno. He\u2019ll be stronger for it.', { mood: 'sad' }], ['ryo', 'And Yuto keeps writing.', { mood: 'neutral' }]],
  car_obey_lost: [['', '<p class="dim">The prefect feeds the last page into the box. It hums. Then he takes Yuto by the sleeve and walks him east. The far patrol follows.</p>'],
    ['aoi', 'Mizuno gets the pages. And Yuto.', { mood: 'sad' }], ['ryo', '{slow}Yuto.{/slow}', { mood: 'neutral' }]],
  car_win: [['', '<p class="dim">The box splits on the floor. The pages smoke and go dark.</p>']],
  coll_f: [['ryo', 'Not one more. Not tonight.', { hype: 1, mood: 'angry' }], ['bully2', 'Then you wear the card.', { mood: 'neutral', nm: 'Big Daigo' }]],
  yutoH: [['yuto', '{quiet}\u2026I will be quiet. I will be quiet.{/quiet}', { mood: 'sad' }], ['aoi', 'He can\u2019t hear us. Not until the lamp breaks.', { mood: 'sad' }]] };
function libPeriF() { return LIB_SC.peri.slice(-1).concat([['bully2', 'That\u2019s a card, Kazan. {slow}You wear it now.{/slow}', { mood: 'neutral', nm: 'Big Daigo' }]]); }
function libCarF() { return LIB_SC.carrels.slice(-1).concat([['bully4', 'Card for you, then.', { mood: 'neutral' }]]); }
function libCollIntro() { return LIB_SC.collect.map(function (l) { var t = (l[1] || '').replace('Pack the last one.', 'Pack the rest.').replace('A council man and a council girl walk in', 'Big Daigo walks in with a council girl'); return l[0] === 'bully1' ? ['bully2', t, Object.assign({}, l[2], { nm: 'Big Daigo' })] : [l[0], t, l[2]]; }); }
function libFadeN(ids) { var N = W.libN || {}; ids.forEach(function (id) { libFade(N[id]); delete N[id]; }); }
/*LIBHUSH_END*/
function libBond(k) { if (!STORY || !STORY.bond) return []; var B = STORY.bond(SAVE), p = B.path, S0 = LIB_BOND[k], T = S0 && S0[p]; if (!T) return [];
  if (p === 'fierce' && bondStage(B) >= 2) T = T.filter(function (l) { return !(l[2] && l[2].obj); }).concat(S0.late);
  ev('world:lib:bond:' + k + ':' + p); return T.slice(); }
function libPend(fn) { if (typeof aoiDullInterrupt === 'function') aoiDullInterrupt(); var p = W.libPend; W.libPend = p ? function () { p(); libPend(fn); } : fn; } /* stakes: a queue (each runs when the last has closed) */
/* every frame inside the library (from dgFrame): pending scenes, story triggers near people */
/* v4.37a (Ernest t897u): the seated students (earbuds in) turn to a FRONT seated frame (*_sitf, cel, same box) when you are in front of
 * them (below on screen, within SITF.dx), and back to the side frame otherwise */
var SITF = { dx: 170, dy: 10 };
function libSitFace() { var r = W.ryo; Object.keys(W.libN || {}).forEach(function (id) { var s = W.libN[id]; if (!s || !s.el) return; if (/^s_/.test(id)) { s.el.classList.add('zoned'); var bob = Math.round(Math.sin(performance.now() / 420 + (s.x || 0)) * 2); if (s._bob !== bob) { s._bob = bob; s.el.style.marginTop = bob + 'px'; } return; } if (s.loop && /_sit$/.test(s.loop.sh)) { var fl = r.y > s.y + SITF.dy && Math.abs(r.x - s.x) < SITF.dx, rw = fl ? 0 : s.sitSide; if (s.loop.row !== rw) { s.loop.row = rw; if (fl) ev('world:lib:sitf:' + id); } return; } /* standing students may still turn; headphone readers stay on their desks */ if (id === 'kenta' && s.src === 'dl_kenta_kn') return; /* West Stacks: trapped Kenta is a single kneeling frame */ var b = s.sit0 || (s.sit0 = (s.el.dataset.img || '')); var im = id === 'kenta' && !libS().kenta ? 'dl_kenta_sit' : LIB_ART[id]; if (!im || !/_sit$/.test(im) || !IMG[im + 'f']) return;
  var f = r.y > s.y + SITF.dy && Math.abs(r.x - s.x) < SITF.dx, want = f ? im + 'f' : im; if (s.el.getAttribute('data-sitv') !== want) { s.el.dataset.sitv = want; s.el.style.backgroundImage = 'url(' + IMG[want] + ')'; if (f) ev('world:lib:sitf:' + id); } }); }
/* ch1events (Ernest t4301u): a story trigger that was used but did not finish (escaped fight, dropped fight) re-arms when Ryo steps out of its radius
 * or walks ~160 px on his own (it used to need R0 + 90 px, e.g. 390 px from Aya: walking through the middle never re-fired it) */
var EVARM = { out: 24, walk: 160, far: 90 };
function evDisarm(id) { W.libArm = W.libArm || {}; W.libArm[id] = 0; if (W.libArmMv) delete W.libArmMv[id]; }
function evArm(id, d, R0) { var A = W.libArm = W.libArm || {}, M = W.libArmMv = W.libArmMv || {}, r = W.ryo;
  if (A[id] === 0) { var p = M[id] || (M[id] = { x: r.x, y: r.y, n: 0 }), j = Math.hypot(r.x - p.x, r.y - p.y); if (j < 40) p.n += j; p.x = r.x; p.y = r.y; if (d > R0 + EVARM.out || p.n > EVARM.walk) { A[id] = 1; delete M[id]; ev('world:evarm:' + id); } }
  else if (d > R0 + EVARM.far) A[id] = 1;
  return A[id] !== 0; }
function libFrame() { libSitFace(); if (!libRoom() || !tagsLive() || W.cool > 0.6 && !W.libPend) return; var k = libRoom(), S = libS(), r = W.ryo;
  if (W.libPend) { var p = W.libPend; W.libPend = null; p(); return; }
  W.libArm = W.libArm || {}; if (W.libHaul && libHaulNear()) { libHaulStop(); return; }
  var near = function (id, R0) { var n = (LIBP[k] || []).find(function (q) { return q.id === id; }); if (!n) return false; var a = lw(LIBG[k], n.at), d = Math.hypot(r.x - a[0], r.y - a[1]); return evArm(id, d, R0) && d < R0; };
  if (k === 'peri' && !S.f.peri_ev && !(SAVE.sc && SAVE.sc.won_peri_ev) && !libHushDef('hina') && !libHushGone('hina') && near('hina', 230)) { evDisarm('hina'); libStakeHina(); return; } /* ch1events: once Hina's fate is decided (Walk on / fled / taken) the scene never replays after Mizuno */
  if (k === 'carrels' && !S.f.car_ev && !(SAVE.sc && SAVE.sc.won_car_ev) && near('yuto', 220)) { evDisarm('yuto'); libStakeYuto(); return; }
  if (k === 'ante' && S.e.cin_collect && !S.f.collect && !(SAVE.sc && SAVE.sc.won_collect) && W.libN && W.libN.pb3 && near('pb3', 230)) { evDisarm('pb3'); libStakeColl(); return; } } /* sun3-dread-lib: walked away from the Collection and back */
function libFightScene(key, grp, L) { var S = libS(), seen = !!S.e['cin_' + key]; if (!seen) { S.e['cin_' + key] = 1; save(); } ev('world:lib:ev:' + key + (seen ? ':again' : '')); var N = W.libN || {}, vic = key === 'peri_ev' ? N.hina : key === 'collect' ? libCollectVic() : N.yuto, tor = key === 'peri_ev' ? [N.pb1, N.pb2] : key === 'collect' ? [N.pb3, N.pb4] : [N.pf], r = W.ryo; /* v4.36: the standard scripted fight. The dialogue plays once; walking away and back, or leaving the room, starts the fight without repeating it. Winning still plays the later scene. */
  var foe = tor.filter(Boolean).sort(function (a, b) { return Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y); })[0];
  scriptedFight({ key: key, lines: seen ? [] : L, grp: grp, foe: foe, focus: [vic].concat(tor).filter(Boolean), ctx: { dg: 'lib', dgk: key, dgm: W.inside.id, libev: key } }); }
/* after a fight inside the library (from back()) */
function libBack(win, st) { var c = st && st.ctx; if (!c) return; if (libStakeBack(win, st)) return; if (win && !st.escaped && c.libev) { var k = c.libev, S = libS(); S.f[k] = 1; SAVE.sc = SAVE.sc || {}; SAVE.sc['won_' + k] = 1; save(); ev('world:lib:won:' + k); libPend(function () { libRegrid(libRoom()); var gone = k === 'peri_ev' ? ['pb1', 'pb2'] : k === 'collect' ? ['pb3', 'pb4'] : ['pf'];
      gone.forEach(function (id) { var s = W.libN && W.libN[id]; if (s) { s.el.classList.add('out'); setTimeout(function () { s.el.remove(); }, 600); } }); scene(null, libStakeAfter(k, LIB_SC[k === 'peri_ev' ? 'peri2' : k === 'collect' ? 'collect2' : 'carrels2'])); }); } }
/* tags: things glow (tap them or press Use near them), people get a word tag */
var LIB_OBJ_R = 84;
function libTags(id, D) { var k = D.lib, R = LIBG[k], S = libS(), out = [], b = beaten('mb_lib');
  D.spots.forEach(function (s) { if (TRANS[s.id] || s.id === 'exit' || s.id === 'exit2' || s.id === 'exit3') return;
    if (s.id === 'search') { if (gearGate('lampglass') || !gearOpen('lampglass') || Math.hypot(W.ryo.x - s.at[0], W.ryo.y - s.at[1]) > 110) return; out.push({ key: id + ':search', lab: 'Search', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: 70, cls: ' srch', obj: s.r, act: { int: 'search', face: s.face, id: 'int:search' } }); return; }
    if (/^kit/.test(s.id) && libKitDone(s.id)) return;
    out.push({ key: id + ':' + s.id, lab: s.vm ? (s.vm === 'soda' ? 'Get drink' : 'Get food') : 'Look', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: s.vm ? TAG_R.vm : LIB_OBJ_R, vm: !!s.vm, obj: s.r, act: { int: s.id, face: s.face, id: 'int:' + s.id } }); });
  (LIBP[k] || []).forEach(function (n) { if (!n.talk || !libShow(k, n.id)) return; var a = lw(R, n.at), t = lw(R, n.talk), lab = libNpcLab(k, n.id); if (!lab) return;
    out.push({ key: id + ':n:' + n.id, lab: lab, x: a[0], y: a[1] - SPH * (n.id.indexOf('s_') === 0 ? 0.8 : 1.05) - 4, below: false, ax: t[0], ay: t[1], R: n.id === 'mizuno' ? 120 : 100, cls: (n.id === 'mizuno' && !b ? ' mb' : '') + (lab === 'Unplug' ? ' tealpill' : ''), fn: function () { libNpc(k, n.id); } }); });
  if (typeof sqLibBoutTag === 'function') sqLibBoutTag(out, k); return out; }
function libNpcLab(k, id) { var S = libS(), b = beaten('mb_lib');
  if (id === 'mizuno') return b ? 'Talk' : null; /* v4.19: no Fight / Challenge tag: the fight starts when you walk in */ if (id === 'lamp') return null; if (id === 'kenta') return S.kenta ? 'Talk' : 'Help';
  if (id === 'hina') return S.f.peri_ev ? 'Talk' : null; if (id === 'yuto') return S.f.car_ev ? 'Talk' : null; if (/^s_/.test(id)) return 'Unplug'; return 'Talk'; }
function libSig() { var k = libRoom(); if (!k) return ''; var S = libS(), se = INT[W.inside.id].spots.find(function (q) { return q.id === 'search'; });
  return ':lib' + (S.f.peri_ev ? 1 : 0) + (S.f.car_ev ? 1 : 0) + (S.f.collect ? 1 : 0) + (S.kenta ? 1 : 0) + libUnp() + (beaten('mb_lib') ? 1 : 0) + (S.stood ? 1 : 0) + Object.keys(S.kit).join('') + (se && gearOpen('lampglass') && Math.hypot(W.ryo.x - se.at[0], W.ryo.y - se.at[1]) < 110 ? 's' : ''); }
/* using things */
function libAct(a) { var k = libRoom(); if (!k) return; if (LIBG[k].doors[a]) { libDoor(a); return; }
  if (a === 'search') { if (!gearOpen('lampglass') || gearGate('lampglass')) { if (typeof comment === 'function') comment([['ryo', 'It\u2019s empty.', { mood: 'neutral' }]]); else toast('It\u2019s empty.'); return; } gearTry('lampglass', DGS.lib.spot); return; }
  if (/^v_/.test(a)) { libVend(a.slice(2)); return; } if (/^kit/.test(a)) { libKit(a); return; }
  libLook(k, a); }
function libLook(k, a) { if (typeof loreHintExamine === 'function' && W.inside) loreHintExamine(W.inside.id, a); var S = libS(), b = beaten('mb_lib'); ev('world:lib:look:' + k + ':' + a);
  if (a === 'notice') { scene(null, LIB_SC.notice); return; }
  if (a === 'ledger') { S.e.ledger = 1; save(); scene(null, b ? LIB_SC.ledger2 : LIB_SC.ledger); return; } if (a === 'roster') { scene(null, LIB_SC.roster); return; } /* sun3-dread-lib */
  if (a === 'journal') { S.e.journal = 1; save(); cxAdd('quietlamp', 1); scene(null, LIB_SC.journal); return; }
  /* v4.37 (Ernest): the archive key moved from the office key box to the AV Room tape shelf, so the exit room has a reason to visit */
  if (a === 'keybox') { S.e.keybox = 1; save(); if (S.akey) { if (typeof sayKey === 'function') sayKey('lib', 'hooks'); else toast('Empty hooks. You already have the back-room key.'); return; } scene(null, LIB_SC.keybox); return; }
  if (a === 'tapes') { S.e.tapes = 1; var nk = !S.akey; if (nk) { S.akey = 1; AU.play('place'); ev('world:lib:akey'); keyPick('akey'); save(); scene(null, LIB_SC.tapekey); } else { save(); scene(null, [['', '<p class="dim">Empty tape cases. You already have the back-room key.</p>']]); } return; }
  if (a === 'crank') { if (S.roll) { if (typeof sayKey === 'function') sayKey('lib', 'crank_done'); else toast('The crank turns freely. The stacks are already rolled back.'); return; } S.roll = 1; save(); AU.play('rumble', { gain: 0.8 }); wSparks(); ev('world:lib:roll'); scene(null, LIB_SC.crank); return; }
  if (a === 'easel') { S.e.easel = 1; save(); scene(null, LIB_SC.easel); return; }
  if (a === 'copier') { scene(null, LIB_SC.copier); return; }
  if (a === 'cables') { if (typeof sayKey === 'function') sayKey('lib', b ? 'cables_off' : 'cables_on'); else toast(b ? 'Loose headphone cables, unplugged. Nothing hums any more.' : 'Headphone cables, dozens of them, taped down and running under the west door.'); return; }
  if (a === 'crack') { if (typeof sayKey === 'function') sayKey('lib', b ? 'crack_off' : 'crack_on'); else toast(b ? 'The crack in the floor is dull and cold now. Just a crack.' : 'A crack in the floor, leaking purple light. It whispers in a voice that sounds like yours.'); return; }
  if (typeof sayKey === 'function' && SAY.lib[a]) sayKey('lib', a); else if (typeof comment === 'function') comment(SAY.lib.nothing); else toast(LIB_LOOK[a] || 'Nothing useful.'); }
var LIB_LOOK = { sign: 'A row of readers\u2019 tables. Every open book on them is turned to the same blank page.', papers: 'Today\u2019s papers. Every headline scratched out and rewritten in pencil: QUIET. The club photos are cut into strips, each with a name and a purple tick.',
  screen: 'A pull-down screen. Someone has projected one word on it and left it running: LISTEN. Underneath, in small type, a counter: SENT 12.', books: 'The fallen shelf. Hundreds of books, spines cracked, and a library cart crushed under it.',
  staff: 'A door marked STAFF. Painted shut years ago.', armbands: 'A box of student-council armbands. On the lid: \u201cFor library volunteers. From G. Daimon, Enforcement.\u201d Inside the lid, in Mizuno\u2019s pencil: a roll of prefects, and beside each one word: CARD.',
  shelf: 'The committee\u2019s binders: duty rotas and overdue lists. Every first-year on the overdue lists is struck through in purple, and beside each, one word: GYM. On top, pinned: a thank-you card from a first-year. Mizuno has written across it, neat as ever: OVERDUE.', cases: 'Glass cases of rare books. One is empty: a label reads \u201cBook with No Words (on loan to: S. Mizuno).\u201d' };
/* safe-room vending: each machine sells 3 in all (v4.17); the training room machines never run out */
var LIB_VM = 3;
function libVm(id) { var R = null; Object.keys(LIBG).forEach(function (k) { (LIBG[k].vend || []).forEach(function (v) { if (v[0] === id) R = v; }); }); return R; }
function libVmLeft(id) { var n = libS().vm[id], v = libVm(id); return n == null ? (v && v[1] === 'soda' ? 2 : LIB_VM) : n; }
function libVmPaint() { document.querySelectorAll('#wisp .wvend[data-lv]').forEach(function (e) { e.classList.toggle('empty', !libVmLeft(e.dataset.lv)); }); }
function libVend(id) { var v = libVm(id), S = libS(), n = libVmLeft(id); if (!v) return; ev('world:lib:vend:' + id + ':' + n);
  if (v[1] === 'soda') { var c = SODA.cost;
    dialog('<b>Soda machine</b><p><strong>Soda</strong> \u00b7 \u00a5' + c + '. Restores 5 Spirit when you drink it.</p><p class="vst"><span>In this machine: <b>' + (n ? n + ' left' : 'SOLD OUT') + '</b></span><span>Your yen: <b>\u00a5' + SAVE.items + '</b></span><span>Your sodas: <b>\ud83e\udd64' + sodaN() + '</b></span></p>',
      [['Not now', null], [n ? (SAVE.items < c ? 'Buy \u00b7 need \u00a5' + c : 'Buy \u00a5' + c) : 'Sold out', function () { libBuySoda(id); }, 'hot buy', !n || SAVE.items < c]]); return; }
  var c2 = FOOD.cost, h = Math.ceil(MAXHP * FOOD.pct);
  dialog('<b>Food machine</b><p>\u00a5' + c2 + ' each, eaten on the spot: <b>+' + h + ' HP</b> (30%). ' + (n ? n + ' left in this machine.' : '<b>SOLD OUT</b>') + ' Your yen: <b>\u00a5' + SAVE.items + '</b>.</p>' + (SAVE.hp >= MAXHP ? '<p class="dim">You\u2019re at full HP.</p>' : ''),
    [['Not now', null]].concat(Object.keys(FOODS).map(function (f) { return [FOODS[f].ic + ' ' + FOODS[f].n, function () { if (eatFood('lib:' + id, f) !== false) libRestUse('vend'); }, 'hot food', !n || SAVE.items < c2 || SAVE.hp >= MAXHP]; }))); }
function libBuySoda(id) { var S = libS(), n = libVmLeft(id), c = SODA.cost; if (!n || SAVE.items < c) return false; S.vm[id] = n - 1; SAVE.items -= c; SAVE.soda.ramune = (SAVE.soda.ramune | 0) + 1; save(); hud(); bumpItems(); AU.play('place'); vendFx(); libVmPaint();
  toast('A soda in your bag (' + sodaN() + ').' + (S.vm[id] ? '' : ' That machine is empty now.')); ev('world:lib:soda:' + id + ':' + S.vm[id]); libRestUse('vend'); return true; }
/* first-aid kits: fill free bag slots once */
function libKitDone(id) { var g = libS().kit[id]; return g != null && !g.length; }
function libKit(id) { var R = LIBG[libRoom()], S = libS(), left = S.kit[id] || R.kit.give.slice(), got = [];
  while (left.length && SAVE.heal.length < hSlots()) { var it = left.shift(); SAVE.heal.push(it); got.push(it); }
  S.kit[id] = left; save(); hud(); ev('world:lib:kit:' + id + ':' + got.join(',') + ':' + left.length);
  if (!got.length) { toast('Your bag is full (' + hSlots() + ' health items). The kit will keep.'); return; }
  AU.play('place'); toast('First-aid kit: ' + got.map(function (q) { return HITEM[q].ic + ' ' + HITEM[q].n; }).join(', ') + (left.length ? ' (more inside: free a bag slot)' : '') + '.');
  if (!left.length && W.libKit) { var e = W.libKit.el; e.classList.add('out'); setTimeout(function () { e.remove(); }, 500); } }
/* people */
function libNpc(k, id) { var S = libS(), b = beaten('mb_lib'); ev('world:lib:npc:' + id);
  if (id === 'mizuno') { if (!b) { miniDialog(MINIS.find(function (q) { return q.id === 'mb_lib'; })); return; } W.dlg = true; scene(null, libLampLines('mizuno2'), function () { W.dlg = false; }); return; } /* v6.7.43: Mizuno remains out cold on the Archive floor */
  if (id === 'kenta') { if (!S.kenta) { libKenta(); return; } scene(null, b ? LIB_SC.kentaB : S.e.journal ? LIB_SC.kenta3 : LIB_SC.kenta2); return; }
  if (id === 'hina') { scene(null, b ? LIB_SC.hinaB : LIB_SC.hina2); return; }
  if (id === 'yuto') { scene(null, b ? LIB_SC.yutoB : /^(obey|fled)$/.test(libHushDef('yuto')) ? LIB_HS.yutoH : LIB_SC.yuto2); return; }
  if (id === 'mio') { scene(null, b ? LIB_SC.mioB : LIB_SC.mio2); return; }
  if (/^s_/.test(id)) { libUnplug(id); } }
function libKenta() { var S = libS(); W.dlg = true; scene(null, LIB_SC.kenta, function () { S.kenta = 1; S.okey = 1; save(); keyPick('okey'); var s = W.libN.kenta; if (s) { celLoopOff(s); s.el.style.backgroundImage = 'url(' + IMG.dl_kenta + ')'; libLoop('kenta', s); }
    AU.play('rumble', { gain: 0.6 }); wSparks(); ev('world:lib:kenta'); scene(null, LIB_SC.kentaKey, function () { W.dlg = false; }); }); }
/*STUWALK_BEGIN*/
/* sun3-dread-lib student walkers (Ernest t3418u; art /workspace/sun3/dread/students_art, INTEGRATE.md). Source: tools/dread/students.js.
 * Silent Study seats stay seated (LIB_LOOP / LSHP) until the student is freed; then libStandUp swaps the chair art for the walker
 * (stuSprite0(id, 1): s_boy_* / s_pony_* sheets, s_mio aliased to mio_*) and walks them out the south door on the walk cycle.
 * stuPace: a standing student (Sota in the Staff Room) paces a short beat and stands still (idle breathing) while a dialog is up. */
var LIB_STAND_SPD = 120;
/* sotaexit (t4143u): Sota never takes the gallery door (Daigo's door). dl_ante pic px: below his desk, round the right end of the back row, up the open
 * aisle, then out the Committee Room door in the gap between the right-hand stacks (gE). Clear of every block box. */
var LIB_SOTA_OUT = [[696, 700], [866, 694], [952, 486], [1012, 432], [1046, 426]], LIB_SOTA_SPD = 140;
function libStandUp(id, s, o) { if (!s || !s.el) return null; var R = LIBG[libRoom()]; if (!R || !BW_IDS[id] || !IMG[id + '_walk']) { libFade(s); return null; } o = o || {};
  var w = stuSprite0(id, 1); if (!w) { libFade(s); return null; } celLoopOff(s); if (s.el.parentNode) s.el.remove();
  w.el.classList.add('lstand'); w.x = s.x; w.y = s.y; place(w, 0); waddle(w, 0, Math.PI / 2); ev('world:lib:stand:' + id);
  /* exits: Sota and Mio ("Wait in the committee room next door") take the back door between the right-hand stacks; Rin ("the long way round through the gallery")
   * keeps the gallery door, and while the Collection is due she hurries down the LEFT aisle so she never crosses Sota; the collectors wait for both (libCollectWalkIn) */
  var ante = libRoom() === 'ante', back = ante && (id === 's_boy' || id === 's_mio'), due = ante && !back && libCollectDue(), spd = ante && id === 's_boy' ? LIB_SOTA_SPD : (due || (back && libCollectDue())) ? 150 : LIB_STAND_SPD; /* hurrying while the Collection is on its way */
  var q = (LIBP[libRoom()] || []).filter(function (o) { return o.id === id; })[0], tk = q && q.talk ? lw(R, q.talk) : [w.x, w.y + 50], door = R.doors && R.doors.gS ? lw(R, R.doors.gS.at) : [w.x, w.y + 160];
  var pts = back ? (id === 's_boy' ? LIB_SOTA_OUT : [[tk[0] / R.s, tk[1] / R.s], [870, tk[1] / R.s], tk[1] / R.s < 430 ? [960, 440] : [952, 486]].concat(LIB_SOTA_OUT.slice(-2))).map(function (p) { return lw(R, p); })
    : tk[1] / R.s > 655 ? [tk, door] : [tk, [(due ? 272 : 860) * R.s, tk[1]], [(due ? 272 : 860) * R.s, 720 * R.s], door], room = W.inside, t0 = null;
  var hold = o.react ? 0.9 : 0, held = 0; /* the startle: he jolts toward the footsteps at the gallery door, then bolts the other way */
  W.libWalk = (W.libWalk || []).filter(function (x) { return x.el && x.el.parentNode; }); W.libWalk.push(w); w._back = back; var ahead = function () { return W.libWalk.some(function (x) { return x !== w && x._back && x.el && x.el.parentNode && x.x < 905 * R.s; }); };
  (function st(t) { if (!w.el.parentNode || W.inside !== room) return; if (t0 === null) t0 = t; var dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
    if (hold > 0) { hold -= dt; held += dt; var e = held, hop = e < 0.28 ? Math.round(-Math.sin(e / 0.28 * Math.PI) * 7) : 0; if (w._hop !== hop) { w._hop = hop; w.el.style.marginTop = hop + 'px'; }
      if (hold <= 0 && ahead() && e < 3.5) hold = 0.05; /* Mio is still heading for the same back door: he lets her clear the aisle first */
      if (hold <= 0) { w.el.style.marginTop = ''; ev('world:lib:react:' + id); } requestAnimationFrame(st); return; }
    if (!pts.length) { if (back) { w.el.remove(); ev('world:lib:out:' + id); } else libFade(w); return; } var p = pts[0], dx = p[0] - w.x, dy = p[1] - w.y, L = Math.hypot(dx, dy), m = spd * R.s * dt;
    if (L <= m) { w.x = p[0]; w.y = p[1]; pts.shift(); place(w, 0); } else { w.x += dx / L * m; w.y += dy / L * m; waddle(w, m, Math.atan2(dy, dx)); }
    requestAnimationFrame(st); })(performance.now());
  return w; }
function stuPace(s, dx) { if (!s || !s.el || !BW_IDS[s.el.dataset.npc]) return; var x0 = s.x, room = W.inside, dir = 1, wait = 1.2, t0 = null;
  (function st(t) { if (!s.el.parentNode || W.inside !== room) return; if (t0 === null) t0 = t; var dt = Math.min(0.05, (t - t0) / 1000); t0 = t;
    if (W.dlg || W.cut) { if (!s.paceHold) { s.paceHold = 1; waddle(s, 0, Math.PI / 2); } requestAnimationFrame(st); return; } s.paceHold = 0;
    if (wait > 0) { wait -= dt; if (wait <= 0) dir = -dir; requestAnimationFrame(st); return; }
    var tx = dir > 0 ? x0 + dx : x0, d = tx - s.x, m = 55 * dt;
    if (Math.abs(d) <= m) { s.x = tx; waddle(s, 0, Math.PI / 2); wait = 1.6 + Math.random() * 1.4; } else { s.x += Math.sign(d) * m; waddle(s, m, d > 0 ? 0 : Math.PI); }
    requestAnimationFrame(st); })(performance.now()); }
/*STUWALK_END*/
function libUnplug(id) { var S = libS(), s = W.libN[id]; W.dlg = true; AU.play('tap');
  scene(null, LIB_SC['unp_' + id], function () { S.unp[id] = 1; save(); libSave(id, 'unplug'); ev('world:lib:unplug:' + id + ':' + libUnp()); if (s) libStandUp(id, s); /* t3418u: the freed student stands and walks out */
    var n = libUnp(); W.dlg = false; if (libCollectDue()) { libCollectStart(); return; } /* stakes: the Collection comes at the FIRST unplug */ /* sun3-dread-lib E4 */ if (n < 3) { if (typeof comment === 'function') comment(sayFill(SAY.hint.unplug_n, { n: n })); else toast('Unplugged ' + n + '/3.'); return; }
    scene(null, LIB_SC.unp_all, /* v4.37: the library's one decision is the Mizuno one, after the fight */ function () { if (typeof sayKey === 'function') sayKey('hint', 'unplug_done'); else toast('The west door\u2019s clear. Mizuno\u2019s back there.'); }); }); }
/* after the Mizuno fight (from back(), before the relay scene): the lamp shatters, the gates unchain, he kneels */
/* Post-Mizuno: Hina, Mio and Rin get out before the fight or when the lamp breaks, unless Lost.
   Kenta must have been rescued; Yuto is in the Storehouse unless he was rescued. Sota does not count here. */
function libPostNurseStudents() {
  var S = libS(), h = S.hush && S.hush.roll || {}, T = SAVE.libTally;
  return ['hina', 'mio', 'kenta', 'yuto', 's_pony'].filter(function (id) {
    var k = id === 'mio' ? 's_mio' : id;
    if (libLostId(id) || h[k] === 'lost' || (T && T.lost && T.lost.indexOf(k) >= 0)) return false;
    if (id === 'kenta') return !!S.kenta;
    if (id === 'yuto') {
      var field = SAVE.dg && SAVE.dg.field && SAVE.dg.field.hush;
      return !!(h.yuto === 'saved' || (T && T.saved && T.saved.indexOf('yuto') >= 0) ||
                (field && field.roll && field.roll.yuto === 'saved'));
    }
    return true;
  });
}
function libLampLines(kind) {
  if (kind === 'post') {
    var L = LIB_SC.post.map(function (q) { return q.slice(); }).filter(function (q) {
      return !(q[0] === '' && /An earring, old glass\./.test(q[1] || '') && !gearLampHint());
    });
    if (!libPostNurseStudents().length) {
      L = L.map(function (q) {
        if (q[0] === 'aoi' && q[1] === 'Not yet. The students we freed have nowhere safe but the Nurse\u2019s Office. We make sure they get there first.') q[1] = 'Not yet. Arai-kun\u2019s the only one who made it out. We get him to the Nurse\u2019s Office first.';
        return q;
      });
    }
    if (SAVE.act === 'aoi' || (!SAVE.act && typeof ST !== 'undefined' && ST && ST.me === 'aoi')) L = L.map(function (q) { return q[0] === 'ryo' && q[1] === 'Those names had voices. You traded them for this.' ? ['aoi', 'Twelve students, Mizuno. You kept the count. You own it.', q[2]] : q; });
    return libPostTally(L);
  }
  return [['', '<p class="dim">' + (gearLampHint() ? 'Mizuno is out cold on the Archive floor. Something glints by the east wall.' : 'Mizuno is out cold on the Archive floor.') + '</p>']];
}
function libMzLie(R, n, fr) { if (!IMG.mizuno_lie || typeof lieEl !== 'function' || !layer) return null; var a = lw(R, n.at), lx = a[0] + 18, ly = a[1], el = lieEl('mizuno', lx, ly, 1, 0, fr != null ? fr : 1); if (!el) return null; el.classList.add('lko'); layer.appendChild(el); var o = { el: el, x: lx, y: ly, lie: 1 }; W.ints.push(o); return o; }
function libMzSlump(cb) { if (libRoom() === 'archive') { var o = W.libN && W.libN.mizuno; if (o && o.el && o.el.parentNode) o.el.remove(); var s = libMzLie(LIBG.archive, LIBP.archive[0], 0); if (s) { W.libN.mizuno = s; setTimeout(function () { if (s.el && s.el.lieFr) s.el.lieFr(1); }, 280); ev('world:lib:mz:ko'); } } if (cb) cb(); }
/* The six new Mizuno lines must finish on a new game. NG+ keeps the existing tap-to-skip. */
(function () {
  var swallowUntil = 0;
  function locked() {
    if (typeof SAVE === 'undefined' || !SAVE || SAVE.ngp) return false;
    var st = root.CH1_VOICE && root.CH1_VOICE.storyVoiceStatus && root.CH1_VOICE.storyVoiceStatus();
    return !!(st && (st.playing || st.pending) && /^mz_post_/.test(String(st.clip || '')));
  }
  function block(e) {
    if (!e.isTrusted) return;
    var t = e.target, inDlg = t && t.closest && t.closest('#wdlg') && !t.closest('#wdlg .wauto');
    var key = e.type === 'keydown' || e.type === 'keyup' || e.type === 'keypress';
    if (key && !/^(Enter| |Spacebar|Escape)$/.test(e.key || '')) return;
    var now = performance.now();
    if ((inDlg || (key && document.querySelector('#wdlg.on'))) && locked()) {
      swallowUntil = now + 700;
    } else if (!(now < swallowUntil && inDlg && (e.type === 'click' || e.type === 'touchend' || e.type === 'pointerup' || e.type === 'mousedown' || e.type === 'mouseup'))) {
      return;
    }
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if (e.type === 'click') swallowUntil = 0;
  }
  ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','keydown','keyup','keypress'].forEach(function (n) {
    root.addEventListener(n, block, { capture: true, passive: false });
  });
})();
/* The map must already show Mizuno kneeling when the battle cuts back to it. */
function libMzKneel() {
  if (libRoom() !== 'archive' || !W.libN) return;
  var o = W.libN.mizuno;
  if (o && o.el && o.el.parentNode && o.el.classList.contains('lkneel')) return;
  if (o && o.lie) return;
  if (o && o.el && o.el.parentNode) o.el.remove();
  var R = LIBG.archive, n = LIBP.archive[0], a = lw(R, n.at), s = celKneel('mizuno', 0, 'lkneel') || intSprite('mizuno_kneel', 64, 'lkneel');
  s.x = a[0]; s.y = a[1]; place(s, 0); W.libN.mizuno = s;
}
root.FFF_MIZ_WORLD_KNEEL = function () {
  if (libRoom() !== 'archive' || !W.libN || !W.libN.mizuno) return;
  W.mizPreKneel = true;
  libMzKneel();
  document.querySelectorAll('#wisp .lchain').forEach(function (e) { e.classList.add('out'); });
};
root.FFF_MIZ_WORLD_KNEEL_END = function () { W.mizPreKneel = false; };
function libPost(done) { W.dlg = true; var k = libRoom(); AU.play('shatter', { gain: 0.9 }); wSparks(); ev('world:lib:post');
  var lamp = W.libN && W.libN.lamp; if (lamp) { lamp.el.style.backgroundImage = 'url(' + IMG.dl_lamp_broken + ')'; lamp.el.classList.remove('on'); }
  if (k === 'archive') { W.mizPreKneel = false; if (W.libN) libMzKneel(); document.querySelectorAll('#wisp .lchain').forEach(function (e) { e.classList.add('out'); }); }
  scene(null, libLampLines('post'), function () { var S = libS(); S.stood = 1; save(); if (libRoom() === 'archive' && !(W.libN && W.libN.mizuno && W.libN.mizuno.lie)) libMzSlump(); W.dlg = false; cxAdd('quietlamp', 2); libTallyFreeze(); if (done) done(); }); }
/* v4.70 Hold #3: after the one ending conversation Mizuno walks out to the Nurse's Office (no lingering Talk loop) */
function libMzLeave() { var s = W.libN && W.libN.mizuno; ev('world:lib:mz:leave'); if (!s || !s.el) return; s.el.classList.add('out'); setTimeout(function () { if (s.el && s.el.parentNode) s.el.remove(); }, 650); delete W.libN.mizuno; if (typeof tagsBuild === 'function') tagsBuild(); }
/* the Map tab inside the library: the floor plan of the rooms you have seen */
function libMap() { var S = libS(), cur = libRoom(), h = '<div class="pmap lmap"><svg viewBox="-0.15 0.45 5.1 4.08" preserveAspectRatio="xMidYMid meet" aria-label="Library floor plan">';
  Object.keys(LIBG).forEach(function (k) { var R = LIBG[k], p = R.plan, seen = S.v[k], x = p[0], y = p[1], w = p[2] - p[0], hh = p[3] - p[1];
    h += '<rect class="' + (seen ? 'seen' : 'unk') + (R.safe ? ' safe' : '') + (k === cur ? ' cur' : '') + (k === 'archive' ? ' boss' : '') + '" x="' + (x + 0.03) + '" y="' + (y + 0.03) + '" width="' + (w - 0.06) + '" height="' + (hh - 0.06) + '" rx="0.06"/>';
    if (seen) { h += '<text x="' + (x + w / 2) + '" y="' + (y + hh / 2 + 0.06) + '">' + R.n.replace(/^Library \u00b7 /, '').replace(/ \(safe room\)/, '').replace('Compact Stacks ', '').replace('Librarian\u2019s ', '') + '</text>';
      Object.keys(R.doors).forEach(function (d) { var D = R.doors[d], dx = x + D.at[0] / R.pic[0] * w, dy = y + D.at[1] / R.pic[1] * hh, lk = libLocked(k, d); h += '<circle class="dr' + (lk && lk !== 'unjam' ? ' lk' : '') + (d === 'exit' || d === 'exit2' ? ' ex' : '') + '" cx="' + dx.toFixed(3) + '" cy="' + dy.toFixed(3) + '" r="0.07"/>'; }); } });
  if (cur) { var R = LIBG[cur], p = R.plan, yx = p[0] + W.ryo.x / (R.pic[0] * R.s) * (p[2] - p[0]), yy = p[1] + W.ryo.y / (R.pic[1] * R.s) * (p[3] - p[1]); h += '<circle class="you" cx="' + yx.toFixed(3) + '" cy="' + yy.toFixed(3) + '" r="0.09"/>'; }
  var seenN = Object.keys(LIBG).filter(function (k) { return S.v[k]; }).length;
  return h + '</svg></div><p class="pnote">Library floor plan \u00b7 ' + seenN + '/' + Object.keys(LIBG).length + ' rooms seen \u00b7 <b class="lk">\u25cf</b> locked \u00b7 <b class="sf">\u25a0</b> safe room. Leave by the Foyer\u2019s front doors.</p>'; }
/* the library's story (v4.17): who Mizuno was, what the crack and the Quiet Lamp did to him; consistent with the nurse
 * (she ran into him at lunch in the infirmary corridor, purple-eyed, walking back toward the library) */
function lnote(t, b) { return '<div class="lnote"><b>' + t + '</b>' + b + '</div>'; }
var LIB_SC = {
  foyer: [['', '<p class="dim">The library foyer. Somewhere deeper in, a voice is reading names aloud, too softly to make out. After each one, a pause.</p>'],
    ['aoi', 'Mizuno\u2019s got students in here somewhere.', { mood: 'neutral' }], ['ryo', 'Someone\u2019s reading names\u2026{p} We find them before he gets to the end.', { hype: 1, mood: 'neutral' }]],
  notice: [['', lnote('NOTICE \u00b7 LIBRARY CLOSED', '<p>By order of the Student Council, the library is closed for quiet hours until further notice.</p><p class="sig">G. Daimon, Enforcement</p><p class="hand">Underneath, in small, neat pencil: <i>We asked. Nobody listened.</i></p><p class="hand">Under it, in the same hand, newer, pressed hard enough to dent the card: <i>Now they will.</i></p>')],
    ['ryo', 'Daimon. Gouki signs library notices now?', { mood: 'neutral' }], ['aoi', 'And that pencil is the same hand as every return slip in this building. Mizuno\u2019s. The last line is pressed harder.', { mood: 'neutral' }]],
  hall: [['', '<p class="dim">The reading hall. Every chair pushed in exactly. A sheet is taped over the north door: SILENCE IS RESPECT. Under it, a column of names, each with a purple X.</p>'],
    ['ryo', '{quiet}I know some of these names.{/quiet}', { mood: 'neutral' }], ['aoi', 'Look at the floor. Same scuffs, same loop between the tables. Patrols.', { mood: 'neutral' }], ['ryo', 'Then we stay off their loop.', { mood: 'neutral' }]],
  peri: [['', '<p class="dim">Two students in council armbands have a first-year backed against the newspaper rack. Their eyes have the same purple sheen as the lamp. One holds a stamp. A purple card is already pinned to her sleeve.</p>'],
    ['bully2', '{quiet}Shhh.{/quiet} That\u2019s two cards. {slow}Three, and you go to the Silent Study.{/slow}', { mood: 'neutral', nm: 'Big Daigo' }], ['hina', 'I only came back for my bag\u2026', { mood: 'neutral' }], ['bully3', 'Mizuno\u2019s rules. Gouki\u2019s orders. {slow}Say it: I will be quiet.{/slow}', { mood: 'neutral' }], ['hina', 'I will be\u2026 qu\u2026', { mood: 'sad' }], ['bully3', 'Quieter.', { mood: 'neutral' }],
    ['ryo', 'Hey. Let her go. {slow}Now.{/slow}', { hype: 1, mood: 'neutral' }]],
  peri2: [['hina', 'Thank you\u2026 I\u2019m Nishino Hina, first year. They\u2019ve been walking the stacks for days.', { mood: 'happy' }], ['hina', 'They pin a Card on you if you talk. Three Cards, and they take you to Gouki. {slow}Nobody comes back.{/slow}', { mood: 'sad' }], ['aoi', 'Have you seen Mizuno?', { mood: 'neutral' }],
    ['hina', 'He used to find books for me. When I said I liked cats he brought out a whole shelf of them from the stacks nobody uses. He smiled. He never smiles.', { mood: 'neutral' }],
    ['hina', 'My friend Mio went to find him. She went into the Silent Study room, past the gallery, and she never came out.', { mood: 'neutral' }], ['aoi', 'Silent Study, past the gallery. We\u2019ll find her.', { mood: 'neutral' }]],
  hina2: [['hina', 'The Silent Study is behind the gallery, on the east side. The gallery stacks get rolled shut sometimes. There\u2019s a crank in the copy room.', { mood: 'neutral' }]],
  hinaB: [['hina', 'Mio\u2019s all right? Thank you. I\u2019m going to sit right here and read about cats until my hands stop shaking.', { mood: 'happy' }]],
  kenta: [['', '<p class="dim">A whole shelf has come down across the aisle. Under the books lies a boy in a library-committee armband, one leg pinned.</p>'],
    ['kenta', '{quiet}Don\u2019t\u2026 they\u2019ll hear. They knock things over on anyone who talks.{/quiet}', { mood: 'neutral' }], ['ryo', 'Then we\u2019ll be quick. Aoi, grab his arm.', { hype: 1, mood: 'neutral' }],
    ['', '<p class="dim">Ryo braces under the frame and lifts. Steel groans, sparks skitter off the uprights, and Kenta slides free.</p>']],
  kentaKey: [['kenta', 'Ishida Kenta, library committee. Thanks. Mizuno pulled me out of a locker last year, did you know? Third-years. He just walked in and said \u201cLibrary hours,\u201d and they let me go.', { mood: 'happy' }],
    ['kenta', 'But lately he\u2019s been meeting council people. Daimon\u2019s enforcers. They brought him something in a box.', { mood: 'neutral' }],
    ['kenta', 'Here, the office key. If anything explains it, it\u2019s in his desk. The office is the door in the top corner of these stacks.', { mood: 'neutral' }], ['aoi', 'Thank you, Kenta. Stay off the main aisles.', { mood: 'happy' }]],
  kenta2: [['kenta', 'The office is the door in the north-west corner of these stacks. His journal is in the desk. He writes in it every lunch.', { mood: 'neutral' }]],
  kenta3: [['kenta', 'A lamp that drains people\u2026 that\u2019s why everyone in here is so tired. Go on. I\u2019ll keep the first-years out.', { mood: 'neutral' }]],
  kentaB: [['kenta', 'He pulled me out of a locker once. I keep trying to make that the same person. It won\u2019t fit. I\u2019ll tell everyone he was sick.', { mood: 'neutral' }]],
  carrels: [['', '<p class="dim">In the study carrels, a prefect in a council armband looms over a first-year. His eyes are purple. The boy is writing the same line over and over. Beside him stands a locked box stamped ARCHIVE; a faint purple light leaks from its slot.</p>'],
    ['bully4', 'Again. Five hundred times. \u201cI will be quiet.\u201d Every page goes in the box. {slow}Mizuno says the floor likes handwriting.{/slow}', { mood: 'neutral' }], ['yuto', '{quiet}My hand hurts\u2026 I can\u2019t say it out loud any more. Only write it.{/quiet}', { mood: 'neutral' }], ['bully4', 'Then you\u2019ll be quiet sooner.', { mood: 'neutral' }], ['ryo', 'Try that on somebody who talks back.', { hype: 1, mood: 'neutral' }]],
  carrels2: [['yuto', 'Sakai Yuto. Thanks. He made everyone who signed the sheet write lines.', { mood: 'happy' }], ['aoi', 'What sheet?', { mood: 'neutral' }],
    ['yuto', 'The committee\u2019s petition. Mizuno got half the school to sign it, to stop the shoving in the halls. The copies are on the easel by the east door.', { mood: 'neutral' }],
    ['yuto', 'The list the prefects used was in Mizuno\u2019s handwriting. I checked.', { mood: 'neutral' }], ['aoi', 'He wrote it down himself.', { mood: 'neutral' }],
    ['yuto', 'That door goes back to the front, but somebody wedged it from this side.', { mood: 'neutral' }]],
  yuto2: [['yuto', 'I\u2019m going to finish my homework in here. Quietly. By choice.', { mood: 'neutral' }]],
  yutoB: [['yuto', 'The prefect woke up and asked me what day it was. I said Tuesday. It\u2019s Thursday. He believed me.', { mood: 'neutral' }]],
  easel: [['', lnote('PETITION: SAFE HALLWAYS', '<p>We, the undersigned, ask the Student Council to stop the shoving, the locker stuffing and the \u201cfines\u201d in the east corridor.</p><p>214 signatures. Clipped to the front, in red ink: <i>copies to D.</i></p>')],
    ['aoi', 'Copies to D. Daimon. Every name on this went straight to the council.', { mood: 'neutral' }], ['ryo', 'And now the kids who signed it are the ones getting \u201cfined.\u201d Gouki made them pay for asking.', { mood: 'neutral' }]],
  journal: [['', lnote('S. Mizuno \u00b7 committee journal', '<p><b>Sept 3.</b> Petition done: 214 signatures. Even third-years signed. Taking it to the council tomorrow.</p><p><b>Sept 20.</b> Returned. Unopened. Nobody listened.</p>')],
    ['', lnote('S. Mizuno \u00b7 committee journal', '<p><b>Oct 2.</b> A crack opened in the archive floor overnight. Daimon\u2019s people say it\u2019s old wiring and the room stays closed.</p><p><b>Oct 9.</b> The crack talks now. It says: <i>make them listen.</i> Daimon\u2019s people brought a lamp. A gift from G. The Quiet Lamp. When it\u2019s lit nobody shouts and nobody shoves. It is so quiet.</p>')],
    ['', lnote('S. Mizuno \u00b7 committee journal', '<p><b>Oct 10\u201312.</b> I tried it on the loud boys from the east corridor. They sat down. They stayed sat down. Daimon\u2019s men collect at the gallery door each evening now. Nine so far.</p><p><b>Oct 14.</b> Sent Daimon the petition signers, a page a day. Today the sign-up sheets, at lunch, 12:40, in the infirmary corridor. The nurse saw me. I didn\u2019t look at her. I didn\u2019t need to.</p><p class="dim">The last pages are one word, over and over: quiet, quiet, quiet.</p>')],
    ['aoi', 'Oct 14 is today. That\u2019s when the nurse ran into him.', { mood: 'neutral' }], ['ryo', 'He gave Gouki the names. {slow}Then he gave him students.{/slow}', { mood: 'neutral' }],
    ['aoi', 'Gouki cut that crack. It runs from here to his gym.', { mood: 'neutral' }],
    ['aoi', 'The crack whispered to him. Gouki\u2019s crack. He\u2019d keep the back-room key in the key cabinet.', { mood: 'neutral' }]],
  keybox: [['', '<p class="dim">A key cabinet. The ARCHIVE hook is empty. A card: <i>Back-room key \u2192 Big Daigo. Hide it with the AV tapes. \u2014M</i></p>'], /* v4.37b (Ernest): Aoi is new here and doesn't know Daigo */
    ['aoi', 'Someone called Big Daigo has the back-room key. Who\u2019s that?', { mood: 'neutral' }], ['ryo', 'I remember him. Big guy, bigger mouth. He hangs around the Periodicals.', { mood: 'neutral' }],
    ['ryo', 'The AV Room\u2019s right next door. Let\u2019s go find him, and those tapes.', { mood: 'happy' }]],
  tapekey: [['', '<p class="dim">Taped inside the tape 7 case: a key on an ARCHIVE tag.</p><p><b>Got the back-room key \ud83d\udd11</b></p>'],
    ['aoi', 'So your Big Daigo hid it with the tapes.', { mood: 'neutral' }], ['aoi', 'The Silent Study is in front of the Archive, east of the gallery.', { mood: 'neutral' }]],
  tapes: [],
  copier: [['', '<p class="dim">The copier is still warm. A stack of printouts of the committee\u2019s old poster, NOT WHILE I\u2019M HERE: a hand held out between a bully and a first-year. On every copy the hand has been redrawn over the first-year\u2019s mouth, and the caption now reads WHILE I\u2019M HERE.</p>'],
    ['ryo', '{slow}\u201cNot while I\u2019m here.\u201d{/slow}{p} He put that up to protect them. It used to hang by the shoe lockers.', { mood: 'neutral' }]],
  crank: [['', '<p class="dim">Ryo leans on the big wheel. Somewhere south, steel groans and a whole run of shelving rumbles back along its rails.</p>'], ['aoi', 'That was the gallery. Its east door should be clear now.', { mood: 'neutral' }]],
  ante: [
    ['', '<p class="dim">The Silent Study room. Three students sit perfectly still at the desks, headphones on, eyes open and glazed purple. The cables run across the floor and under the west door.</p>'],
    ['aoi', 'The girl in the middle row with the headphones: that\u2019s Mio. They\u2019re all hooked up to whatever is in the Archive.', { mood: 'neutral' }],
    ['ryo', 'Then we unplug them. Stop looking at me like I\u2019m about to break them.', { mood: 'neutral' }],
    ['@tip', 'libunp', { t: 'Unplug them', h: '<p>Walk up to each student and use <b>Unplug</b>. The Archive door (west) won\u2019t open until all three are free.</p>' }]],
    unp_s_pony: [['', '<p class="dim">Aoi slips the headphones off. The girl\u2019s mouth moves. Nothing comes out.</p>'], ['s_pony', '{quiet}\u2026Is it\u2026 lunch? I can\u2019t hear myself.{/quiet}', { mood: 'neutral' }], ['aoi', 'Slowly. I think it comes back. Go home, Ueda-san, the long way round through the gallery.', { mood: 'neutral' }]],
  unp_s_mio: [['', '<p class="dim">Ryo eases the headphones off. The purple drains out of her eyes.</p>'], ['s_mio', 'Mizuno-senpai said it would help me study\u2026 {slow}He put them on me himself. He didn\u2019t look up.{/slow}', { mood: 'neutral' }], ['ryo', 'Hina\u2019s looking for you. Wait in the committee room next door. It\u2019s safe in there.', { mood: 'neutral' }]],
  unp_s_boy: [['', '<p class="dim">The boy flinches when the headphones come off. His laugh comes out cracked.</p>'], ['s_boy', 'I signed the petition. They said I talked too loud in the halls. I don\u2019t remember sitting down. \u2026How long was I here?', { mood: 'neutral' }], ['aoi', 'Long enough. Talk as loud as you like, Arai-kun. Outside.', { mood: 'neutral' }]],
  unp_all: [['', '<p class="dim">The last cable goes slack. Behind the west door, someone stops reading.</p>'], ['aoi', 'He felt that.', { mood: 'neutral' }]],
  ledger: [['', lnote('SILENT STUDY \u00b7 intake sheet', '<p>Seat, name, time in. Three columns: QUIET \u00b7 SENT \u00b7 RETURNED.</p><p>Every row is ticked QUIET and SENT. The RETURNED column is empty all the way up the page. Twelve rows.</p><p>Bottom line, in tidy pencil: <i>Tonight: 3. Collection at the gallery door.</i></p>')],
    ['ryo', 'Tonight.', { mood: 'neutral' }], ['aoi', 'Then we\u2019re not too late. Not yet.', { mood: 'neutral' }]],
  ledger2: [['', lnote('SILENT STUDY \u00b7 intake sheet', '<p>Seat, name, time in. Three columns: QUIET \u00b7 SENT \u00b7 RETURNED.</p><p>Every row is ticked QUIET and SENT. The RETURNED column is empty all the way up the page. Twelve rows.</p><p>Bottom line, in tidy pencil: <i>Tonight: 3. Collection at the gallery door.</i></p>')],
    ['ryo', 'Twelve.', { mood: 'neutral' }], ['aoi', 'And no one tonight.', { mood: 'neutral' }]],
  collect: [['', '<p class="dim">The gallery door bangs open. A council man and a council girl walk in, armbands pinned dark, eyes the same purple as the cables.</p>'],
    ['bully1', '{quiet}Three on the sheet. Why is it two?{/quiet}', { mood: 'neutral', nm: 'Collector' }],
    ['bully3', 'Gouki wants three. Mizuno said three. {slow}Pack the last one.{/slow}', { mood: 'neutral', nm: 'Collector' }],
    ['ryo', 'Leave them. Walk out. Now.', { mood: 'neutral' }],
    ['bully1', 'Gouki said you\u2019d come, Kazan. {slow}He\u2019s kept you a seat.{/slow}', { mood: 'neutral', nm: 'Collector' }],
    ['aoi', 'Kazan.', { mood: 'neutral' }]],
  collect2: [['', '<p class="dim">The collectors are down. On the desk, the sheet still reads: Tonight: 3.</p>'],
    ['aoi', 'Gouki counts them like stock.', { mood: 'neutral' }], ['ryo', 'Then tonight he\u2019s short. Free the last one.', { mood: 'neutral' }]],
  av: [['', '<p class="dim">The AV Room. Fresh cracks run across the floor, straight as ruled lines, and every one ends at the back of a monitor. The screens show static, with a faint purple pulse underneath.</p>'],
    ['aoi', 'These cracks didn\u2019t come from the building settling. Somebody cut them to end here.', { mood: 'neutral' }], ['ryo', 'Then we find what\u2019s on the other end.', { mood: 'neutral' }]],
  roster: [['', lnote('LIBRARY COMMITTEE \u00b7 roster', '<p>Fourteen members. Eleven names are struck through in purple. Beside each: GYM.</p><p>Pinned under the list, in a first-year\u2019s hand: <i>Please don\u2019t read this one aloud.</i></p>')],
    ['aoi', 'The only room he can\u2019t hear.', { mood: 'neutral' }], ['ryo', 'Not for long.', { mood: 'neutral' }]],
  motive: [['', '<p class="dim">The Archive. A crack cut straight across the floor leaks purple light, a line too clean to be natural, running toward the gym. A brass lamp glows beside it.</p>'], /* v6.7.42 locked Mizuno rewrite */
    ['mb_lib', '{quiet}You came through my library. You freed my readers.{/quiet}{p} Gouki will hear about that.', { mood: 'calm' }],
    ['ryo', 'They\u2019re our classmates, Mizuno. You fed them to Gouki for a quiet room.', { mood: 'angry' }],
    ['mb_lib', 'You have no idea how loud this school is, Kazan. Gouki turned the noise off.', { mood: 'calm' }],
    ['mb_lib', 'They cried when I checked their names off. Not a sound once they crossed the gym doors. You should hear how peaceful it is.', { mood: 'smirk' }]],
  post: [['', 'The purple haze drains out of the crack. For the first time all night, the library is truly silent.'], /* Jan 1 2027 approved Mizuno post-fight scene */
    ['mb_lib', '\u2026Listen. This is what he promised me.', { mood: 'calm' }],
    ['mb_lib', 'Twelve names. Every time one left for his gym, it got a little quieter.', { mood: 'calm' }],
    ['ryo', 'Those names had voices. You traded them for this.', { mood: 'angry' }],
    ['mb_lib', '\u2026I can\'t remember a single one of them speaking.', { mood: 'calm' }],
    ['@fn', libMzSlump],
    ['', 'The list slips from his fingers. Mizuno slumps to the floor, out cold.'],
    ['@fn', function (next) { if (root.FFF_U1_WIN && root.FFF_U1_WIN.mizResults) root.FFF_U1_WIN.mizResults(next); else next(); }], /* Jan 1 2027: new results screen after Mizuno's six-line scene, before the bond moment */
    ['@bond', 'mini_mb_lib'],
    ['', '<p class="dim">Something glints by the east wall. An earring, old glass.</p>'],
    ['', '<p class="dim">Out in the gallery, a chain clatters\u2014the gate is open. Overhead, the ceiling speaker clicks on.</p>', { pa: 'on' }],
    ['gouki', 'One shelf down, Kazan. Look at you two, playing savior in the dark.', { pa: 1, mood: 'calm' }],
    ['ryo', 'Gouki. Come down here and say that.', { mood: 'angry' }],
    ['gouki', 'And ruin the show? Hear that drumbeat across the courtyard? Kurosawa\u2019s running the Art and Music Wing\u2014and she hates when anyone misses a step.', { pa: 1, mood: 'smirk' }],
    ['gouki', 'Hurry on over, Kazan. I get hungry when I wait.', { pa: 1, mood: 'glare' }],
    ['aoi', 'He\u2019s leading us straight into her hall.', { mood: 'neutral' }],
    ['ryo', 'Good. Then we shut her drum off next.', { mood: 'angry' }],
    ['aoi', 'Not yet. The students we freed have nowhere safe but the Nurse\u2019s Office. We make sure they get there first.', { mood: 'neutral' }],
    ['', '<p class="dim">The speaker clicks off. The stacks go quiet.</p>', { pa: 'off' }]],
  mizuno2: [['', '<p class="dim">Mizuno is out cold on the Archive floor.</p>']],
  mizuno3: [['mb_lib', 'The gallery gate is open now. It\u2019s the quick way out. {slow}\u2026Quiet, at last.{/slow}', { mood: 'calm' }]],
  mio2: [['mio', 'I\u2019ll wait here. The machines work, and there\u2019s a first-aid box on the cabinet. Take what you need.', { mood: 'neutral' }], ['mio', 'He sat me down himself. He said ten minutes. Please don\u2019t let him do it to anyone else.', { mood: 'sad' }]],
  mioB: [['mio', 'He walked past the committee room door and didn\u2019t look in. I keep thinking I should feel glad.', { mood: 'neutral' }]]
};

/* ================= v4.37b THE ART & MUSIC WING (Kurosawa Mai's base) =================
 * Spliced into world.js by build.js at the ARTDG marker (same closure, after the library). Seven code-drawn cel rooms
 * (assets/cel_int/world/am_*.webp, tools/v437/arts.js) joined in a ring: Lobby > Ceramics > Kiln Lounge (safe) > Practice
 * Hall > Band Room > Print Studio > Lobby, plus Lobby <> Hall. No keys and no straight path: a "Wall of Sound" holds the
 * Music Hall door until the three possessed studio students are freed, and each one is freed by playing their TEMPO MURAL
 * (watch a beat pattern, tap it back on the beat; three rounds). One way in and out: the Lobby's front doors.
 * Geometry is in PICTURE px; each room's world size = picture x s (same rules as the library). */
var ARTG = {
  lobby: { n: 'Art & Music \u00b7 Entrance Gallery', pic: [1152, 864], s: 1.0, plan: [1, 1.8, 2.4, 2.8],
    open: [[100, 155, 1050, 785]], block: [[200, 280, 290, 380], [860, 280, 950, 380], [420, 425, 730, 482], [128, 730, 172, 768], [988, 730, 1032, 768]],
    doors: { exit: { r: [447, 738, 696, 850], at: [571, 765], face: 0 }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'hall:gS' },
      gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'clay:gE' }, gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'print:gW' } },
    spots: [{ id: 'tboard', r: [218, 22, 415, 95], at: [316, 180], face: 3 }, { id: 'case', r: [760, 22, 940, 95], at: [850, 180], face: 3 }, { id: 'acrack', r: [420, 480, 730, 560], at: [575, 600], face: 3 }], foes: [[300, 620], [860, 640]] },
  clay: { n: 'Art & Music \u00b7 Ceramics Studio', pic: [1024, 1024], s: 0.95, plan: [0, 1.8, 1, 2.8],
    open: [[100, 180, 945, 925]], block: [[195, 290, 305, 395], [195, 510, 305, 615], [455, 415, 765, 565], [815, 815, 935, 915]],
    doors: { gE: { r: [935, 330, 1000, 560], at: [922, 445], to: 'lobby:gW' }, gN: { r: [430, 30, 594, 175], at: [512, 200], to: 'kiln:gS' }, gW: { r: [28, 330, 118, 560], at: [110, 445], west: 1 } }, /* sun3-dread-art: the west fire door (opens from inside) */ /* v6.5.79 art-door (Erik t1457u): the trigger now reaches the painted door (x 76-112 at this scale); it ended at 86, but Ryo stops at x 90, so walking in never fired */
    spots: [{ id: 'm_clay', r: [455, 415, 765, 565], at: [610, 600], face: 3 }], foes: [[300, 800], [780, 740]] },
  kiln: { n: 'Art & Music \u00b7 Kiln Lounge (safe room)', pic: [1024, 1024], s: 0.85, plan: [0, 0.8, 1, 1.8], safe: 1,
    open: [[95, 245, 955, 955]], block: [[740, 140, 858, 305], [145, 595, 335, 725], [435, 615, 605, 745], [695, 595, 885, 765]],
    doors: { gS: { r: [430, 960, 594, 1010], at: [512, 930], land: [512, 880, 3], to: 'clay:gN' }, gE: { r: [935, 330, 1000, 560], at: [922, 445], to: 'hall:gW' } },
    spots: [{ id: 'sketch', r: [150, 100, 330, 230], at: [240, 300], face: 3 }],
    vend: [['k1', 'soda', 400, 300], ['k2', 'food', 485, 300]], kit: { id: 'kitK', r: [746, 150, 852, 300], at: [800, 335], give: ['gauze'] }, foes: [] },
  hall: { n: 'Art & Music \u00b7 Practice Hall', pic: [1280, 720], s: 1.2, plan: [1, 0.8, 2.4, 1.8],
    open: [[80, 155, 1200, 658]], block: [[245, 515, 425, 585], [855, 515, 1035, 585], [176, 214, 224, 304], [1056, 214, 1104, 304]],
    doors: { gW: { r: [25, 256, 69, 412], at: [98, 340], to: 'kiln:gE' }, gE: { r: [1206, 256, 1250, 419], at: [1180, 340], to: 'band:gW' },
      gS: { r: [581, 625, 694, 715], at: [637, 650], land: [637, 585, 3], to: 'lobby:gN' }, gN: { r: [556, 31, 719, 162], at: [637, 192], to: 'stage:gS', lock: 'wall' } },
    spots: [{ id: 'acrack', r: [470, 400, 810, 470], at: [640, 500], face: 3 }], foes: [[300, 400], [640, 430], [960, 400]] },
  band: { n: 'Art & Music \u00b7 Band Room', pic: [1152, 864], s: 1.05, plan: [2.4, 0.8, 3.4, 1.8],
    open: [[100, 155, 1050, 785]], block: [[145, 195, 335, 325], [695, 245, 955, 425], [200, 452, 600, 515], [622, 440, 658, 522]],
    doors: { gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'hall:gE' }, gS: { r: [447, 738, 696, 850], at: [571, 765], land: [571, 705, 3], to: 'print:gN' } },
    spots: [{ id: 'm_band', r: [695, 245, 955, 425], at: [820, 470], face: 3 }], foes: [[300, 660], [880, 660]] },
  print: { n: 'Art & Music \u00b7 Print Studio', pic: [1152, 864], s: 1.0, plan: [2.4, 1.8, 3.4, 2.8],
    open: [[100, 155, 1050, 785]], block: [[185, 235, 575, 345], [775, 235, 995, 405], [295, 515, 625, 645], [875, 555, 1005, 705]],
    doors: { gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'lobby:gE' }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'band:gS' } },
    spots: [{ id: 'gdpost', r: [710, 40, 930, 130], at: [820, 190], face: 3 }, { id: 'm_print', r: [775, 235, 995, 405], at: [885, 445], face: 3 }, { id: 'search', r: [875, 555, 1005, 705], at: [940, 742], face: 3 }], foes: [[250, 700], [700, 720]] }, /* v4.37c: the Headphones hide in the flat-file drawer (was the stage drum case, the same spot as the library's) */
  stage: { n: 'Art & Music \u00b7 Music Hall Stage', pic: [1280, 720], s: 1.15, plan: [1.2, 0, 2.2, 0.8],
    open: [[80, 155, 1200, 658]], block: [[295, 165, 985, 305], [165, 185, 235, 295], [1045, 185, 1115, 295], [1045, 515, 1155, 645], [406, 340, 434, 361]], /* maiq (Ernest t4193u): the reserved chair is knee-high and tucked in front of the stage's left corner, off Aya's walk-in lane */
    doors: { gS: { r: [581, 625, 694, 715], at: [637, 650], land: [637, 585, 3], to: 'hall:gN' } },
    spots: [{ id: 'clue', r: [700, 300, 790, 352], at: [745, 430], face: 3 }, { id: 'seat', r: [388, 300, 452, 365], at: [420, 398], face: 3 }], foes: [] } }; /* v4.37c: Mai's setlist (the clue to the cafeteria) */
/* people, PICTURE px (the three studio students loop at their work until their mural is played; Mai on the stage) */
var ARTP = {
  clay: [{ id: 'kaede', at: [345, 455], talk: [400, 470], m: 'm_clay' }],
  print: [{ id: 'riku', at: [720, 360], talk: [700, 430], m: 'm_print' }],
  band: [{ id: 'aya', at: [665, 345], talk: [640, 420], m: 'm_band' }, { id: 'ad1', at: [560, 380] }, { id: 'ad2', at: [760, 470] }],
  stage: [{ id: 'mai', at: [640, 360], block: [612, 340, 668, 370], talk: [640, 440] }] };
var ART_NM = { kaede: 'Hoshino Kaede', riku: 'Ono Riku', aya: 'Kimura Aya', mai: 'Kurosawa Mai' }; Object.keys(ART_NM).forEach(function (k) { NM[k] = ART_NM[k]; }); PT.mai = 'mai_fig'; PT.drum = 'drum_fig';
['kaede', 'riku', 'aya'].forEach(function (k) { PT[k] = k + 'f_fig'; PT[k + 'f'] = k + 'f_fig'; NM[k + 'f'] = NM[k]; BW_IDS[k + 'f'] = 1; }); BW_IDS.drum = 1; BW_IDS.paint = 1; ARTK.mb_art = 'mai'; PT.paint = 'paint_fig';
/* v4.72 #20: the cornered first-year and the Hall Monitor are their own cel models now (they borrowed Yuto and Sukeban) */
NM.art_stu = 'Fujii Kaito'; PT.art_stu = 'art_stu_fig'; NM.hall_mon = 'Hall Monitor Saeki'; PT.hall_mon = 'hall_mon_fig';
var ART_MUR = { m_clay: { who: 'kaede', room: 'clay', n: 'Glaze Mural', pads: [['Red', '#e24a5a'], ['Blue', '#3f86d6'], ['Gold', '#f0c23a'], ['Green', '#3fae6a']] },
  m_print: { who: 'riku', room: 'print', n: 'Stencil Mural', pads: [['\u2605', '#ff6fb0'], ['\u25cf', '#3f86d6'], ['\u25b2', '#f0c23a'], ['\u25a0', '#3fae6a']] },
  m_band: { who: 'aya', room: 'band', n: 'Drum Mural', pads: [['Snare', '#f4f4f6'], ['Tom', '#d8323a'], ['Hat', '#e8c34a'], ['Kick', '#3a3240']] } };
var ART_FOES = ['drum', 'paint'];
Object.keys(ARTG).forEach(function (k) { var R = ARTG[k], spots = [];
  Object.keys(R.doors).forEach(function (d) { var D = R.doors[d]; spots.push({ id: d, r: lr(R, D.r), at: lw(R, D.at), face: LIB_FACE[d] }); });
  (R.spots || []).forEach(function (s) { spots.push({ id: s.id, r: lr(R, s.r), at: lw(R, s.at), face: s.face, fl: s.fl ? 1 : 0 }); });
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s; spots.push({ id: 'v_' + v[0], r: [X - 26, Y - 100, X + 26, Y + 6], at: [X, Y + 26], face: 3, vm: v[1] }); });
  if (R.kit) spots.push({ id: R.kit.id, r: lr(R, R.kit.r), at: lw(R, R.kit.at), face: 3 });
  var first = R.doors.exit ? 'exit' : Object.keys(R.doors)[0];
  INT['am_' + k] = { id: 'am_' + k, n: R.n, w: Math.round(R.pic[0] * R.s), h: Math.round(R.pic[1] * R.s), src: 'world/am_' + k + '.webp', cell: 15, dg: 'art', art: k, deep: 1, safe: R.safe ? 1 : 0,
    open: R.open.map(function (r) { return lr(R, r); }), base: R.block.map(function (r) { return lr(R, r); }), block: [], 'in': libLand(R, first), back: libLand(R, first), spots: spots };
  TAGS_IN['am_' + k] = {}; });
function artS() { var o = dgS('art'); ['e', 'v', 'vm', 'kit', 'mur', 'rp'].forEach(function (q) { o[q] = o[q] && typeof o[q] === 'object' ? o[q] : {}; }); return o; }
function artRoom() { var I = W.inside; return I && INT[I.id] && INT[I.id].art || null; }
function artMurN() { var d = typeof artMurDone === 'function' ? artMurDone : function (q) { return !!artS().mur[q]; }; return (d('m_clay') ? 1 : 0) + (d('m_print') ? 1 : 0) + (d('m_band') ? 1 : 0); } /* sun3-dread-art: a mural whose student was marched off counts (the Wall never softlocks) */
function artShow(k, id) { var S = artS(), f = S.f; if ((id === 'kaede' || id === 'riku' || id === 'aya') && typeof artLostId === 'function' && artLostId(id)) return false; /* sun3-dread-art: marched to the gym */ if (id === 'ad1' || id === 'ad2') return !f.band_ev; if ((id === 'kaede' || id === 'riku' || id === 'aya' || id === 'mai') && beaten('mb_art') && typeof dgRefilled === 'function' && dgRefilled('art')) return false; /* v4.69 (Ernest #2): freed studio students leave the cleared Wing once you exit. v6.3.2: Mai leaves with them, so her talk bubble does not stay over the kit */ return true; }
function artBlocks(k) { var R = ARTG[k], D = INT['am_' + k], out = D.base.slice();
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s; out.push([X - 30, Y - 34, X + 30, Y]); });
  if (k === 'hall' && artMurN() < 3) out.push(lr(R, [556, 150, 719, 215])); /* the Wall of Sound */
  (ARTP[k] || []).forEach(function (n) { if (n.block && artShow(k, n.id)) out.push(lr(R, n.block)); }); return out; }
function artRegrid(k) { var D = INT['am_' + k], bl = artBlocks(k), sig = JSON.stringify(bl); if (D.bsig !== sig) { D.block = bl; D.bsig = sig; D.G = null; }
  if (W.inside && W.inside.id === D.id && !D.G) { D.G = intGrid(D); GRID = D.G.g; GW = D.G.gw; GH = D.G.gh; } }
function artRet() { var m = MINIS.find(function (q) { return q.id === 'mb_art'; }); return m ? dgDoor(m) : nurseAt(); }
function artGo(k, at) { artRegrid(k); var out = !W.inside; intGo('am_' + k, { at: at || INT['am_' + k]['in'] }); if (out) W.inRet = artRet();
  var S = artS(); S.v[k] = 1; S.room = k; W.cool = Math.max(W.cool, 1.4); W.libArm = {}; artPop(); save(); ev('world:art:room:' + k); artArrive(k); if (typeof artHushArrive === 'function') artHushArrive(k); }
function artEnter() { if (W.fading) return; W.path = []; W.dlg = true; ev('world:dg:enter:art'); if (beaten('mb_art')) dgMarkRefill('art'); /* v5.3 #11 */ if (typeof qStep === 'function') qStep('q_mb_art', 1); var er = W.entRet;
  intFade(function () { W.dlg = false; artGo('lobby'); if (er) W.inRet = er; AU.play('door', { gain: 0.6 }); }); }
function artPop() { var I = W.inside, D = INT[I.id], k = D.art, R = ARTG[k], S = artS(), b = beaten('mb_art'); W.dgF = []; W.dgRelay = null; W.libN = {}; W.artW = [];
  dgFoeSpots('art', R).forEach(function (p, i) { var key = 'a' + k + i; if (!dgShouldSpawn('art', 'mb_art') || (typeof artHushCalm === 'function' && artHushCalm(k))) return; /* sun3-dread-art: an obeyed order stands this room's patrol down */ var down = dgRefilled('art') ? !!(S.rf && S.rf[key]) : !!S.f[key]; if (down) return; var id = ART_FOES[(i + k.length) % 2], s = intSprite(id + '_map', SPH, 'dgfoe'); s.el.classList.add('foe');
    var a = lw(R, p); s.x = a[0]; s.y = a[1]; place(s, 0); waddle(s, 0, Math.PI / 2); W.dgF.push({ key: key, id: id, s: s, hx: a[0], hy: a[1], tx: null, ty: null, wait: 0.6 + Math.random() * 1.5, st: 'walk', stun: 0 }); });
  (ARTP[k] || []).forEach(function (n) { if (!artShow(k, n.id)) return; var a = lw(R, n.at), s;
    if (n.id === 'mai') { if (b && dgRefilled('art')) return; /* v5.3 #11: gone once the cleared studio refills */ if (b) s = S.stood ? mbSprite('mb_art', SPH) : celKneel('mai', 0, 'lkneel') || mbSprite('mb_art', SPH); else { s = mbSprite('mb_art', SPH); s.el.classList.add('dgrelay'); s.el.dataset.mb = 'mb_art'; W.dgRelay = s; } s.x = a[0]; s.y = a[1]; place(s, 0); }
    else if (/^ad/.test(n.id)) { s = intSprite('drum_map', SPH, 'dgfoe'); s.x = a[0]; s.y = a[1]; place(s, 0); var va = lw(R, ARTP.band[0].at); s.fa = Math.atan2(va[1] - a[1], va[0] - a[0]); waddle(s, 0, s.fa); s.el.dataset.cel = 1; }
    else if (S.mur[n.m]) { s = intSprite(n.id + 'f_map', SPH, 'lnpc'); s.x = a[0] + 40; s.y = a[1] + 60; place(s, 0); waddle(s, 0, Math.PI / 2); W.artW.push({ id: n.id, s: s, hx: s.x, hy: s.y, wait: 1 + Math.random() * 2, to: null }); } /* freed: roams the studio */
    else { s = intSprite(n.id + '_map', SPH, 'ldaze'); s.x = a[0]; s.y = a[1]; place(s, 0); celLoop(s, n.id + '_trance', 0, { ms: 300 }); } /* v4.72: the possessed student sways in a 4-frame cel trance (was a CSS bob on a still) */
    W.libN[n.id] = s; });
  if (k === 'hall' && artMurN() < 3) { var wr = lr(R, [556, 120, 719, 210]); var we = document.createElement('i'); we.className = 'wprop awall'; we.style.left = wr[0] + 'px'; we.style.top = wr[1] + 'px'; we.style.width = (wr[2] - wr[0]) + 'px'; we.style.height = (wr[3] - wr[1]) + 'px'; we.style.zIndex = 100 + Math.round(wr[3]); layer.appendChild(we); W.ints.push({ el: we }); W.artWall = we; }
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s, e = document.createElement('i'), left = artVmLeft(v[0]);
    e.className = 'wvend in' + (v[1] === 'food' ? ' food' : '') + (left ? '' : ' empty'); e.dataset.lv = v[0]; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = X + 'px'; e.style.top = (Y - 6) + 'px'; e.style.zIndex = 100 + Math.round(Y); layer.appendChild(e); W.ints.push({ el: e }); });
  if (R.kit && !artKitDone(R.kit.id)) { var kr = lr(R, R.kit.r); W.libKit = libProp('dl_kit', (kr[0] + kr[2]) / 2, kr[1] + (kr[3] - kr[1]) * 0.62, 46, 40, 'lkit'); }
  if (typeof artHushPop === 'function') artHushPop(k); artPlaques(k); artHud(); if (typeof ch1DropPop === 'function') ch1DropPop(); ev('world:dg:pop:' + I.id + ':' + W.dgF.length); }
function artPlaques(k) { var R = ARTG[k]; Object.keys(R.doors).forEach(function (d) { var to = R.doors[d].to; if (!to || !ARTG[to.split(':')[0]].safe) return; var r = lr(R, R.doors[d].r), e = document.createElement('i'); e.className = 'lplaq'; e.textContent = 'SAFE ROOM';
  var cx = (r[0] + r[2]) / 2, cy = d === 'gN' ? r[3] + 6 : d === 'gS' ? r[1] - 22 : (r[1] + r[3]) / 2 - 60; e.style.left = cx + 'px'; e.style.top = cy + 'px'; e.style.zIndex = 99; layer.appendChild(e); W.ints.push({ el: e }); }); }
/* mini key icons: one music-note token per freed student (no empty boxes), on the library's key strip */
function noteSvg(c) { return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3v10.2A3.2 3.2 0 1 0 9 16V7l7-2v6.2A3.2 3.2 0 1 0 18 14V1z" fill="' + c + '" stroke="#1c1622" stroke-width="1.3" stroke-linejoin="round"/></svg>'; }
function artHud() { var h = document.getElementById('lkeys'), S = artS(); if (!h) { h = document.createElement('div'); h.id = 'lkeys'; (document.getElementById('world') || document.body).appendChild(h); }
  h.innerHTML = artMurN() < 3 ? Object.keys(ART_MUR).filter(function (m) { return S.mur[m]; }).map(function (m) { var c = ART_MUR[m].pads[0][1]; return '<span class="lks got anote" data-k="' + m + '" style="--kc:' + c + '" title="' + ART_MUR[m].n + '">' + noteSvg(c) + '</span>'; }).join('') : '';
  h.classList.toggle('on', !!artRoom()); }
function artDoor(d) { if (W.fading) return; var k = artRoom(), R = ARTG[k], D = R.doors[d]; if (!D) return;
  if (d === 'exit') { if (beaten('mb_art') && typeof qReady === 'function' && qReady() && !artS().e.port) { artExitPort(); return; } W.dlg = true; ev('world:art:out'); intFade(function () { W.dlg = false; intExit(); }); return; }
  if (D.lock === 'wall' && artMurN() < 3) { doorDeny(d, (typeof sayFill === 'function' ? sayFill(SAY.hint.wall_need, { n: artMurN() }) : 'A Wall of Sound hums across the door. Free the studio students first (' + artMurN() + '/3).'), 'world:art:wall:' + artMurN()); return; }
  if (D.west && typeof artWestDoor === 'function') { artWestDoor(); return; } /* sun3-dread-art: out the west fire door */
  var to = D.to.split(':'), R2 = ARTG[to[0]]; W.dlg = true; ev('world:art:door:' + k + ':' + d + '>' + to[0]);
  intFade(function () { W.dlg = false; artGo(to[0], libLand(R2, to[1])); AU.play('door', { gain: 0.45 }); }); }
/* v4.38 (Ernest t978u): the side-room bond decision is an ACTED scene in the Practice Hall (next to the stage): a purple-eyed hall
 * monitor chases a first-year round the hall and corners him; Aoi: "What do you do?"; the pick is acted out; then the XP popup.
 * Once only (the bond pick); old saves that already made the pick are skipped (no double pay). Was: a text-only scene in Ceramics/Kiln. */
function artHide(k) { var B = STORY && STORY.bond ? STORY.bond(SAVE) : null; return k === 'hall' && !beaten('mb_art') && artMurN() >= 1 && B && B.path && (!B.picks.mini_mb_art || artS().e.hallbRun) && !artS().e.hallb; } /* v5.3 #9: an interrupted scene re-stages (the bond pick is never paid twice) */
function actTo(s, x, y, spd, cb) /* v4.65: cinematic callers use <=155 brisk-walk so runK stays 0 (sharp _walk sheets) */ /* v6.5.63: step on rAF (was setTimeout 30ms, ~33 fps) so walk cycles stay smooth */ { var last = performance.now(), tok = s.actT = (s.actT | 0) + 1; s.runK = spd > 200 ? 1 : 0; (function st() { if (s.gone || s.actT !== tok) return; var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    var dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy), mv = Math.min(d, spd * dt * (root.FFF_ACT_K || 1)); if (d < 2) { s.runK = 0; if (s.walker) { s.actMove = 0; animWalk(s, 0); place(s, 0); } else waddle(s, 0, Math.atan2(dy, dx)); if (cb) cb(); return; }
    s.x += dx / d * mv; s.y += dy / d * mv; if (s.walker) { s.actMove = 1; s.dir = faceDir(s.dir, dx, dy); animWalk(s, mv); if (s === W.ryo) trail(s.x, s.y); } /* v5.3 #10: Ryo / Aoi walk their drawn cycles (never the bully waddle) */ else waddle(s, mv, Math.atan2(dy, dx)); requestAnimationFrame(st); })(); }
/* v4.42 #11 (Ernest): no black floating text. A scene line is a white "..." bubble over the speaker and the line itself in the normal
 * dialogue box (name, portrait for Ryo / Aoi). It does not wait for a tap: the scene's own timer moves on; a newer line replaces it. */
/* v6.5.42 (Ernest 16:55): actTo at the fast-walk pace on requestAnimationFrame, walk sheet only (runK 0): the "enemies walk fast" rule */
function actFW(s, x, y, cb) { var last = performance.now(), tok = s.actT = (s.actT | 0) + 1; s.runK = 0; s.fastWalk = 1; (function st() { if (s.gone || s.actT !== tok) return; var now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    var dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy), mv = Math.min(d, FAST_WALK * dt * (root.FFF_ACT_K || 1)); s.runK = 0; if (d < 2) { s.fastWalk = 0; if (s.walker) { s.actMove = 0; animWalk(s, 0); place(s, 0); } else waddle(s, 0, Math.atan2(dy, dx)); ev('world:actfw:end'); if (cb) cb(); return; }
    s.x += dx / d * mv; s.y += dy / d * mv; if (s.walker) { s.actMove = 1; s.dir = faceDir(s.dir, dx, dy); animWalk(s, mv); } else waddle(s, mv, Math.atan2(dy, dx)); requestAnimationFrame(st); })(); }
function actSay(s, t, ms) { var who = s.who || (s === W.ryo ? 'ryo' : s === W.aoi ? 'aoi' : (s.el && s.el.dataset.npc) || ''), nm = s.nm || NM[who] || (typeof KN_NM !== 'undefined' && KN_NM[who]) || '';
  var b = document.createElement('i'); b.className = 'asay'; b.innerHTML = '<b></b><b></b><b></b>'; s.el.appendChild(b);
  var d = $('#wdlg'), tok = W.sayTok = (W.sayTok | 0) + 1; if (!d.classList.contains('on') || d.classList.contains('sayb')) { var pt = who === 'ryo' ? ryoPt() : PT[who];
    var _ps = ptPaintUrl(who, ptMoodOf(who, null, t)); d.innerHTML = '<div class="tx"><div class="sh' + (_ps ? ' pt-hang' : '') + '">' + ((_ps || (pt && IMG[pt])) ? '<i class="pt2" style="background-image:url(' + (_ps || IMG[pt]) + ')"></i>' : '') + (nm ? '<b class="snm">' + nm + '</b>' : '') + '</div><div class="tw"><p class="q">\u201c' + t + '\u201d</p></div></div><div class="bt"></div>';
    d.className = 'on scene sayb'; d.dataset.say = t; }
  try { if (root.CH1_VOICE && d.classList.contains('sayb') && d.dataset.say === t) root.CH1_VOICE.playLine(who, t, { source: 'bubble' }); } catch (eV) {} /* v6.7.32 */
  ev('world:say:' + (who || 'x') + ':' + t); setTimeout(function () { b.remove(); if (W.sayTok === tok && d.classList.contains('sayb')) d.className = ''; }, ms || 1400); }
/* v4.42 #6 (Ernest, shot 01M6NV01): the Music Hall bond scene, redone. Camera locked on the low bench (lower left). The first-year runs
 * down from the top of the room to the bench, chased on camera by the hall monitor and the room's own possessed patrols (the same ones
 * you see before and after: never hidden). They close round him in a half circle, backs to the stage door. Fierce: Ryo charges in with
 * his fire fist, the kid bolts (not to the nurse) and the pack fights. Strategic (Aoi's idea): slip past to the unguarded stage door;
 * the kid's tip (her rhythm) stays. Balanced: Ryo draws the pack onto himself, then talks the kid out to the nurse. Same 92 / 46 / 18. */
/* v4.70 Hold #4: a short impact shake for the raw fist punch */
function wShake() { var w = document.getElementById('world'); if (!w) return; w.classList.remove('wshake'); void w.offsetWidth; w.classList.add('wshake'); setTimeout(function () { w.classList.remove('wshake'); }, 340); ev('world:shake'); }
function hallbEarlyExit() {
  try {
    var S = artS();
    if (!S || !S.e || !S.e.hallbRun || S.e.hallb) return;
    (W.dgF || []).forEach(function (f) {
      f.stun = 1.5; f.path = []; f.st = 'scan'; f.sus = 0; f.wait = 1;
      if (f._hbHide && f.s && f.s.el) { f.s.el.style.visibility = ''; f._hbHide = 0; }
      if (f.s && f.s.el) { f.s.el.classList.remove('actor'); f.s.runK = 0; }
    });
    (W.hbA || []).forEach(function (s) { try { if (s && s.el && s.el.parentNode) s.el.remove(); } catch (e0) {} });
    W.hbA = null; W.pan = null; W.scrCam = null; W.busy = false; W.dlg = false; W.hbPunch = 0;
    S.e.hallbRun = 0; S.e.hallbArm = 1; save(); ev('world:art:hallb:abort');
  } catch (e) {}
}
function cafBondEarlyExit() {
  try {
    var S = cafS();
    if (!S || !S.e || !S.e.bondRun || S.e.bond) return;
    (W.cbA || []).forEach(function (s) { try { if (s && s.el && s.el.parentNode) s.el.remove(); else if (s && s.parentNode) s.remove(); } catch (e0) {} });
    W.cbA = null; W.pan = null; W.scrCam = null; W.dlg = false;
    S.e.bondRun = 0; save(); ev('world:cafe:bond:abort');
  } catch (e) {}
}
function fldBondEarlyExit() {
  try {
    var S = fldS();
    if (!S || !S.e) return;
    if (!(S.e.bondRun || W.fldBondOn) || S.e.bond) return;
    W.fldBondOn = 0; W.fldCine = 0; W.cut = 0; W.pan = null; W.scrCam = null; W.dlg = false; W.busy = false;
    if (W.ryo && W.ryo.el) W.ryo.el.classList.remove('acting');
    S.e.bondRun = 0; save(); ev('world:field:bond:abort');
  } catch (e) {}
}
function artBondScene() { var S = artS(), R = ARTG.hall, P = function (x, y) { return lw(R, [x, y]); }; S.e.hallbRun = 1; S.e.hallbArm = 0; save(); /* v5.3 #9: hallb is stamped on completion */ W.dlg = true; W.busy = true; W.path = []; W.ryo.v = 0; ev('world:art:hallb:start');
  /* v4.45 (Ernest t1042u): trigger only once Ryo is at the bench side. Exactly 3 enemies total (hall monitor + 2 patrols). Camera frames Ryo, Aoi, the student and the pack. Fierce: visible run + punch in frame. Dialogue/choices unchanged. */
  var face = function (s, q) { waddle(s, 0, Math.atan2(q.y - s.y, q.x - s.x)); };
  var allF = (W.dgF || []).slice(); allF.forEach(function (f) { f.stun = 1e9; f.path = []; f.st = 'scan'; });
  var pack = allF.slice(0, 2); pack.forEach(function (f) { f.s.el.classList.add('actor'); });
  allF.slice(2).forEach(function (f) { if (f.s && f.s.el) { f.s.el.style.visibility = 'hidden'; f._hbHide = 1; } }); /* spare patrols stay out of the shot (not duplicated into the circle) */
  var stu = intSprite('art_gen_map', SPH, 'lnpc'), mon = intSprite('hall_mon_map', SPH, 'ldaze'); stu.el.dataset.cel = 1; stu.el.dataset.npc = 'art_gen'; /* sun3-dread-art t3448u: a nameless first-year (was Kaito) */ mon.el.dataset.cel = 1; mon.el.dataset.npc = 'hall_mon'; mon.nm = 'Hall Monitor'; mon.id = 'hall_mon'; stu.el.classList.add('actor'); mon.el.classList.add('actor', 'dgfoe'); W.hbA = [stu, mon];
  var a = P(470, 185), b = P(600, 175); stu.x = a[0]; stu.y = a[1]; mon.x = b[0]; mon.y = b[1]; place(stu, 0); place(mon, 0); waddle(stu, 0, Math.PI / 2); waddle(mon, 0, Math.PI / 2); ev('world:art:hallb:actors:' + (2 + pack.length));
  var bench = P(335, 498), arc = function (i) { var A = [-90, -150, -30][i] * Math.PI / 180, q = lw(R, [335 + Math.cos(A) * 150, 498 + Math.sin(A) * 112]); return q; };
  /* frame Ryo + Aoi + the chase: centroid of everyone who will be on screen */
  var focus = function () { var pts = [W.ryo, W.aoi, stu, mon].concat(pack.map(function (f) { return f.s; })).filter(Boolean); var cx = pts.reduce(function (n, q) { return n + q.x; }, 0) / pts.length, cy = pts.reduce(function (n, q) { return n + q.y; }, 0) / pts.length; return [cx, cy - 30]; };
  var fc = focus(), tc = camAt(fc[0], fc[1]), a0 = [W.cam.x, W.cam.y], t = 0; W.scrCam = fc; W.pan = { scr: 1, run: function (dt) { t += dt; var e = ease(Math.min(1, t / 0.7)); W.cam.x = a0[0] + (tc[0] - a0[0]) * e; W.cam.y = a0[1] + (tc[1] - a0[1]) * e; } };
  var run = function () { ev('world:art:hallb:fastwalk'); actSay(stu, 'Help!', 1400); actFW(stu, bench[0], bench[1], function () { waddle(stu, 0, -Math.PI / 2); ev('world:art:hallb:bench'); });
    setTimeout(function () { actSay(mon, 'Quiet, first-year.', 1500); var m = arc(0); actFW(mon, m[0], m[1], function () { face(mon, stu); }); }, 500);
    pack.forEach(function (f, i) { var q = arc(i + 1); setTimeout(function () { actFW(f.s, q[0], q[1], function () { face(f.s, stu); }); }, 300 + i * 220); });
    setTimeout(cornered, 3600); };
  var cornered = function () { [mon].concat(pack.map(function (f) { return f.s; })).forEach(function (s) { s.actT = (s.actT | 0) + 1; s.runK = 0; }); var all = [mon].concat(pack.map(function (f) { return f.s; }));
    all.forEach(function (s, i) { var q = arc(i); s.x = q[0]; s.y = q[1]; place(s, 0); face(s, stu); }); stu.actT = (stu.actT | 0) + 1; stu.x = bench[0]; stu.y = bench[1]; place(stu, 0); waddle(stu, 0, -Math.PI / 2); celLoop(stu, 'art_gen_cower', 0, { ms: 200 }); ev('world:art:hallb:cower');
    /* re-frame the circle with Ryo / Aoi still in shot */
    var f2 = focus(), t2 = camAt(f2[0], f2[1]), b0 = [W.cam.x, W.cam.y], u = 0; W.scrCam = f2; W.pan = { scr: 1, run: function (dt) { u += dt; var e = ease(Math.min(1, u / 0.45)); W.cam.x = b0[0] + (t2[0] - b0[0]) * e; W.cam.y = b0[1] + (t2[1] - b0[1]) * e; } };
    ev('world:art:hallb:cornered:' + all.length); W.busy = false;
    W.bentS = mon ? { id: 'hall_mon', s: mon } : null; bossEnt('hall_mon', ART_SC.hallb, function () { bondAsk('mini_mb_art', function (L2) { var pk = ((STORY.bond(SAVE) || {}).picks || {}).mini_mb_art || 'balanced'; ev('world:art:hallb:act:' + pk); W.busy = true; act(pk, function () { if (L2 && L2.length) scene(null, L2, function () { end(pk); }); else end(pk); }); }); }); };
  var out = function (q, spd, cb) { var k = P(637, 652); actFW(q, k[0], k[1], function () { /* v6.5.42: the student walks out fast (was the run sheet at 240-320) */ q.gone = 1; if (q.el && q.el.parentNode) q.el.remove(); if (cb) cb(); }); };
  var act = function (pk, cb) { var r = W.ryo;
    if (pk === 'fierce') { ev('world:art:hallb:fist'); /* v4.70 Hold #4: a clean, raw regular-fist punch (no fire ball) */
      /* visible run-up inside the locked frame (Ryo is already on the bench side), then the fire-fist strike + sparks */
      var tx = mon.x + (r.x < mon.x ? -50 : 50), ty = mon.y + 4; r.runK = 1; ev('world:art:hallb:run');
      actTo(r, tx, ty, 155, function () { r.runK = 0; place(r, 0); face(r, mon); var flip = mon.x < r.x;
        ambAnim(r, 'ryo', 'front', flip, function () { AU.play('hit', { gain: 0.9 }); wSparks(); wShake(); W.hbPunch = 1; mon.el.classList.add('ambko'); hurtPlay(mon, 'hall_mon', flip ? 2 : 1, 1); ev('world:art:hallb:spark'); },
          function () { setTimeout(function () { mon.el.classList.remove('ambko'); actSay(stu, 'Th-thanks!', 1100); setTimeout(function () { out(stu, 320); setTimeout(cb, 900); }, 500); }, 280); }); });
      return; }
    if (pk === 'strategic') { var g = P(637, 215); actSay(W.aoi, 'They\u2019re all watching him. The stage door\u2019s open.', 1700); setTimeout(function () { walkTo(g[0], g[1], true, false); }, 600);
      setTimeout(function () { AU.play('door', { gain: 0.5 }); ev('world:art:hallb:door'); [mon].concat(pack.map(function (f) { return f.s; })).forEach(function (s) { face(s, { x: g[0], y: g[1] }); }); actSay(mon, 'Tch. Who\u2019s there?', 1300);
        setTimeout(function () { out(stu, 300); /* v4.49 t1067u: student alone \u2014 monitor+pack stay fixed on the door, no chase */ setTimeout(cb, 1300); }, 1100); }, 3000); return; }
    var bt = P(560, 470); setTimeout(function () { actSay(r, 'Hey. Over here.', 1300); ev('world:art:hallb:draw'); var all = [mon].concat(pack.map(function (f) { return f.s; }));
      all.forEach(function (s, i) { var q = [s.x + (r.x - s.x) * 0.35, s.y + (r.y - s.y) * 0.35]; actFW(s, q[0], q[1], function () { face(s, r); }); });
      setTimeout(function () { actSay(mon, 'You want trouble?', 1300); setTimeout(function () { actSay(r, 'Not from you.', 1000); setTimeout(cb, 1100); }, 1300); }, 1400); }, 2200); walkTo(bt[0], bt[1], true, false); };
  var fin = function () { if (stu && !stu.gone && stu.el && stu.el.parentNode) stu.el.remove(); if (mon && !mon.gone && mon.el && mon.el.parentNode && !mon._inFight) mon.el.remove();
    W.pan = null; W.scrCam = null; pack.forEach(function (f) { f.s.el.classList.remove('actor'); f.s.runK = 0; f.stun = 1.5; f.st = 'scan'; f.wait = 1; f.lk0 = f.fa || 0; f.sus = 0; f.route = null; });
    allF.forEach(function (f) { if (f._hbHide && f.s && f.s.el) { f.s.el.style.visibility = ''; f._hbHide = 0; f.stun = 1.5; } }); S.e.hallb = 1; save(); W.busy = false; W.dlg = false; W.scr = 0; W.cut = 0; W.pan = null; ev('world:art:hallb:end'); };
  var fight3 = function (pk) { /* monitor + 2 pack locked on Ryo/Aoi; student already gone */
    mon._inFight = 1; mon.el.classList.remove('actor'); pack.forEach(function (f) { f.s.el.classList.remove('actor'); f.path = []; f.route = null; f.st = 'alert'; f.stun = 0; f.sus = 0; });
    [mon].concat(pack.map(function (f) { return f.s; })).forEach(function (s) { if (!s) return; s.actT = (s.actT | 0) + 1; s.runK = 0; face(s, W.ryo); });
    var monF = { key: 'hallb_mon', id: 'hall_mon', s: mon, stun: 0, st: 'alert', hx: mon.x, hy: mon.y, wait: 0 }; W.dgF = [monF].concat(pack);
    allF.slice(2).forEach(function (f) { if (f._hbHide && f.s && f.s.el) { f.s.el.style.visibility = ''; f._hbHide = 0; } f.stun = 6; f.path = []; f.st = 'scan'; }); /* v5.3 #9: nearby patrols stay stunned through the hand-off */
    W.pan = null; W.scrCam = null; W.scr = 0; W.cut = 0; S.e.hallb = 1; save(); ev('world:art:hallb:end');
    setTimeout(function () { if (mon._fought) return; mon._fought = 1; W.busy = false; W.dlg = false; /* v5.3 #9: the map stays locked until the fight starts (the balanced race) */ W.dgFight = monF; W.path = []; W.ryo.v = 0; ev('world:art:hallb:fight:3'); AU.play('select', { gain: 0.5 }); W.fLv = grpLv(W.dgF);
      /* v6.5.42 (Ernest 16:55): every path, the monitor + patrols fast-walk AT Ryo to start it (the charge); their AI is held for that beat */
      var hbF = [monF].concat(pack), hbS = hbF.map(function (f) { return f.s; }).filter(function (s) { return s && s.el && s.el.parentNode && !s.gone; }); hbF.forEach(function (f) { f.stun = 1e9; f._hbCh = 1; f.path = []; }); W.fwRafNext = 1; ev('world:art:hallb:charge:' + hbS.length);
      var rel = function () { if (W.runUp) { requestAnimationFrame(rel); return; } W.fwRafNext = 0; hbF.forEach(function (f) { if (f._hbCh) { f._hbCh = 0; f.stun = 0; } }); }; requestAnimationFrame(rel); /* runs after fight() below has started the charge */
      fight(['hall_mon'].concat(pack.map(function (o) { return o.id; })), false, { charge: hbS, fastWalk: 1, ruT: { x: mon.x, y: mon.y }, dg: INT[W.inside.id].dg, dgk: 'hallb_mon', dgks: ['hallb_mon'].concat(pack.map(function (o) { return o.key; })), dgm: W.inside.id, artev: 'hallb', mini: 'hall_mon', keepLead: 1, amb: pk === 'fierce' && W.hbPunch ? { k: SNK.front.even, side: 'front', hallb: 1 } : null }); W.hbPunch = 0; }, 350); }; /* v4.70 Hold #4: the opening front-strike HP chip ONLY on Fierce (the punch landed) */
  var end = function (pk) { ev('world:art:hallb:exit:' + (pk === 'balanced' ? 'nurse' : pk === 'strategic' ? 'door' : 'run'));
    /* v4.49 t1067u: Balanced \u2014 student alone to nurse; ALL THREE stay locked for the fight (never chase the student). */
    if (pk === 'balanced') { [mon].concat(pack.map(function (f) { return f.s; })).forEach(function (s) { if (!s) return; s.actT = (s.actT | 0) + 1; s.runK = 0; face(s, W.ryo); });
      out(stu, 240); fight3(pk); return; }
    if (pk === 'strategic') { [mon].concat(pack.map(function (f) { return f.s; })).forEach(function (s) { if (!s) return; s.actT = (s.actT | 0) + 1; s.runK = 0; }); fight3(pk); return; } /* v6.5.35: drum-leader catch starts the same hallb 3-foe fight; Level Up waits until after */
    /* fierce: student fled; monitor + the 2 pack join ONE fight (3 total) */
    fight3(pk); };
  setTimeout(run, 500); }
/* v4.38 (Ernest t997u): after the setlist, the boss-exit shortcut: fade, out of the Wing, straight into the nurse's office (the hand-in plays there) */
/* v4.50 t1070u: Yes must roomIn the office (chalkboard), not entUse(infirmary_s) hall entrance \u2014 same landing as libTele */
/* v4.42 #8 (Ernest): after Ryo's line at the clue, the same Yes / No quick-travel prompt as the librarian's. No = walk back yourself (the quest stays open; the clue asks again) */
/*ARTHUSH_BEGIN*/
/* sun3-dread-art: the Art & Music Wing stakes (Ernest t3393u/t3394u/t3442u/t3444u, picks t3445u, drumbeat approved t3478u; plan /workspace/sun3/dread/ART_PLAN.md).
 * Source: tools/dread/art_stakes.js, spliced here by tools/ch1final/dread_art_edits.py (edit THAT, never index.html).
 * Mai's rule: KEEP TEMPO, OR BE SENT TO THE GYM. The library systems, reused with the same numbers (LIB_HUSH): MARKS (= the library's Cards, strike-rules t1282u: seen and not winning round one / seen and running out = +1, a clean win from behind = -1 floor 0; was: a fight in the open,
 * defying an order or stepping in = +1; a quiet win from behind = -1; 1 Mark notice x0.8, 2 Marks call-in x1.4 and the spare spots fill), a WALK-OUT at 3 Marks
 * (= the Haul: a name is called, two drumline boys walk in and march the student out toward the gym; walk into them to stop it), REST in the Kiln Lounge
 * (couch or a machine, once per visit: -1 Mark, +1 Bell; 3 Bells = the Count-off comes early, off screen), the TEMPO BOARD (= the Roll), the tally, the crack.
 * WHO CAN BE LOST (t3446u/t3448u): only Sota (library) is never Lost. Iori and Daichi are generic: lost for good, even off screen. Kaito (Kitsune BOY
 * challenger), Riku and Aya (quest givers) and Kaede (mural student) are ART_MOMENT: lost only in a moment Ryo is there to answer (E2, a Walk-Out in his room),
 * never off screen. No bond pick, path or lock touches this Roll (the Saeki bond scene's first-year is a nameless student, art_gen).
 * Events: E1 Gallery Walk-Out (Iori, live, interruptible), E2 Print press (Kaito carries Gouki's invitations), E3 Ceramics purple X (Daichi), E4 the reserved seat.
 * THE DRUMBEAT (new, t3478u): every 4.8 s (8 beats at the mural tempo) Mai's downbeat lands: a thump, a slight shake, the wall speakers flash, the cracks pulse,
 * and every patrol that is not chasing freezes for ~1 s (still ambushable: it is not a stun). Not in the Kiln. One timer in artFrame, WAAPI opacity only.
 * Event-driven otherwise: no standing per-frame systems beyond that timer, one distance check while a Walk-Out walks, and E1's walk. */
var ART_ROLL = ['iori', 'daichi', 'art_stu', 'riku', 'kaede', 'aya'];
var ART_ROLL_AT = { iori: 'lobby', daichi: 'clay', art_stu: 'print', riku: 'print', kaede: 'clay', aya: 'band' };
var ART_KEEP = {}; /* t3446u: nobody in the Wing is never-Lost (only Sota, in the library) */
var ART_MOMENT = { art_stu: 1, riku: 1, kaede: 1, aya: 1 }; /* t3448u: quest giver / challenger / mural student: lost only where Ryo can step in */
var ART_MURW = { kaede: 'm_clay', riku: 'm_print', aya: 'm_band' };
var ART_HNM = { iori: 'Watanabe Iori', daichi: 'Hayashi Daichi', art_stu: 'Fujii Kaito', riku: 'Ono Riku', kaede: 'Hoshino Kaede', aya: 'Kimura Aya' };
var ART_BEAT = { per: 4.8, freeze: 1.0, gain: 0.5 };
var ART_HV = { lobby: [[575, 300]], clay: [[640, 300]], hall: [[640, 560]], band: [[560, 640]], print: [[470, 430]] }; /* spare spots that fill at 2 Marks */
NM.iori = 'Watanabe Iori'; NM.daichi = 'Hayashi Daichi'; NM.art_gen = 'First-year'; NM.ovs = 'Print Overseer'; PT.ovs = 'paint_fig';
['iori', 'daichi', 'art_gen'].forEach(function (k) { ['map', 'walk', 'idle', 'cower'].forEach(function (sh) { IMG[k + '_' + sh] = wUrl(k + '_' + sh); }); IMG[k + '_run'] = IMG[k + '_walk']; SHC[k + '_walk'] = 8; SHC[k + '_run'] = 8; SHC[k + '_idle'] = 4; SHC[k + '_cower'] = 4; BW_IDS[k] = 1; });
['ad_crack', 'ad_crackg', 'ad_spk', 'ad_spkg', 'ad_post', 'ad_chair', 'ad_wdoor'].forEach(function (k) { IMG[k] = wUrl(k); });
function artId(id) { id = String(id || ''); if (id === 'kaito' || id === 'hc_kaito') return 'art_stu'; if (/^(kaede|riku|aya)f$/.test(id)) return id.slice(0, -1); return id; }
function artH() { var S = artS(), h = S.hush; if (!h || typeof h !== 'object') h = S.hush = {}; h.noise = Math.max(0, +h.noise || 0); h.bells = h.bells | 0; h.inv = h.inv | 0;
  ['roll', 'def', 'pend', 'calm', 'found'].forEach(function (q) { if (!h[q] || typeof h[q] !== 'object') h[q] = {}; });
  ART_ROLL.forEach(function (id) { if (!h.roll[id]) h.roll[id] = 'held'; });
  if (!h.mig) { h.mig = 1; if (beaten('mb_art')) ART_ROLL.forEach(function (id) { if (h.roll[id] === 'held') h.roll[id] = 'saved'; }); } /* older saves: Mai already down = nobody was at risk */
  Object.keys(ART_MURW).forEach(function (id) { if (h.roll[id] === 'held' && S.mur[ART_MURW[id]]) h.roll[id] = 'saved'; });
  return h; }
function artHushLive() { return !beaten('mb_art'); }
function artCards() { return artHushLive() ? Math.max(0, Math.min(LIB_HUSH.cap, Math.floor(artH().noise + 1e-6))) : 0; }
function artRollN(st) { var h = artH(); return ART_ROLL.filter(function (id) { return h.roll[id] === st; }).length; }
function artLostId(id) { id = artId(id); if (!ART_HNM[id]) return false; if (SAVE.sc && SAVE.sc.rdDead === id) return true; /* goike-nurse: drained and dead in the nurse's office (Gouki raid): gone from the Wing, the hall, the roster */ var T = SAVE.artTally; if (T && T.lost) return T.lost.indexOf(id) >= 0; var h = typeof artS === 'function' ? artS().hush : null; return !!(h && h.roll && h.roll[id] === 'lost'); }
function artFirst(id) { return (ART_HNM[id] || '').split(' ').slice(-1)[0]; }
function artRiskHeld() { var h = artH(); return ART_ROLL.filter(function (q) { return h.roll[q] === 'held' && !ART_KEEP[q]; }); }
function artAwayHeld() { var h = artH(), L = artRiskHeld().filter(function (q) { return !ART_MOMENT[q]; }); if (h.mark && L.indexOf(h.mark) > 0) { L.splice(L.indexOf(h.mark), 1); L.unshift(h.mark); } return L; }
function artHushCalm(k) { return artHushLive() && !!artH().calm[k]; }
function artSay(who, t) { libPend(function () { if (typeof comment === 'function') comment([[who, t]]); else toast(t); }); }
/* the one noise entry point (Marks) */
function artNoise(kind, w) { if (!artHushLive()) return 0; var h = artH(), c0 = artCards(); w = w == null ? 1 : +w || 0;
  h.noise = Math.max(0, Math.min(LIB_HUSH.cap, h.noise + w)); var c1 = artCards(); save(); ev('world:art:noise:' + kind + ':' + c1); artHushFoes(); artHushHud();
  if (c1 > c0 && c1 === 1) artSay('aoi', sprWhy(kind) + 'That\u2019s a mark on you. Patrols notice you faster now.');
  else if (c1 > c0 && c1 === 2) artSay('aoi', sprWhy(kind) + 'Two marks. More drummers, and they call each other in.');
  if (c1 >= LIB_HUSH.cap && c1 > c0 && !h.haulDue) { h.haulDue = 1; save(); libPend(artHaul); }
  return c1; }
function artQuiet(kind) { if (!artHushLive()) return; var h = artH(); if (h.noise <= 0) { ev('world:art:quiet:' + kind + ':0'); return; } h.noise = Math.max(0, h.noise - 1); save(); ev('world:art:quiet:' + kind + ':' + artCards()); artHushFoes(); artHushHud();
  artSay('aoi', 'From behind, between beats. Nobody saw. One mark off.'); }
function artHushFoes() { if (!artRoom()) return; var c = artCards(); (W.dgF || []).forEach(function (f) { if (!f || !f.id) return; if (c >= 1) { var N0 = ntc(f.id); f.N = Object.assign({}, N0, { t: N0.t * LIB_HUSH.noticeK }); } else delete f.N; f.grpK = c >= 2 ? LIB_HUSH.grpK : 1; }); }
/* fight() hook (called first in libHushFight): roamer noise, Mai's HP from the Lost, +3 HP per man after a Walk-Out */
function artHushFight(ctx, foes, n, boss) { if (boss || !ctx || !artHushLive()) return;
  if (ctx.mini === 'mb_art') { if (ctx.toughHp) return; var F = hushBossFeed('art'), m = artMaiHp(); if (m) { ctx.toughHp = m; ev('world:art:mai:hp:' + m); } if (F.freeMove) { ctx.foeOpen = 1; ev('world:art:mai:open'); } return; }
  if (ctx.dg !== 'art' || ctx.mini || ctx.sqItem) return; var h = artH();
  if (!ctx.artev) { if (ctx.amb && ctx.amb.side === 'back') { ctx.artq = 1; ev('world:art:fight:quiet'); } else sprFront(ctx); }
  if (!h.heavy || ctx.toughHp) return; var CH = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {};
  ctx.toughHp = foes.map(function (id) { var b = n === 3 ? GROUP3_HP : (((CH[id] || CH[String(id).replace(/g$/, '')] || {}).hp) | 0) || 18; return b + LIB_HUSH.heavyHp; }); ev('world:art:heavy:' + ctx.toughHp.join(',')); }
function artMaiBonus() { return hushBossFeed('art').hp; }
function artMaiHp() { var b = artMaiBonus(); if (!b) return 0; var CH = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {}; return (((CH.mb_art || {}).hp) | 0 || 30) + b; }
function artMaiPst(pst) { if (!pst || !artHushLive()) return pst; var n = artRollN('saved'); if (n) pst.spPlus = (pst.spPlus | 0) + Math.min(LIB_HUSH.ryoCap, n * LIB_HUSH.ryoPerSaved); if (n >= LIB_HUSH.redrawAt) pst.freeDisc = Math.max(pst.freeDisc | 0, 1);
  ev('world:art:mai:pst:' + n + ':' + artMaiBonus()); return pst; }
function artMurDone(m) { var M = ART_MUR[m]; return !!(artS().mur[m] || (M && artLostId(M.who))); } /* a Lost mural student counts as done: the Wall never softlocks */
function artLose(id, how) { if (ART_KEEP[id]) { ev('world:art:lose:keep:' + id); return; } var h = artH(); if (h.roll[id] === 'lost') return; var n0 = artMurN(); h.roll[id] = 'lost'; if (h.mark === id) h.mark = ''; save(); ev('world:art:lost:' + id + ':' + how); if (typeof playStudentTakenCutscene === 'function' && !_takenCur && !W.cut) { setTimeout(function () { playStudentTakenCutscene(id); }, 180); } if (typeof ch1DropPop === 'function') setTimeout(function () { ch1DropPop(); }, 760);
  var s = W.libN && W.libN[id]; if (s && artRoom() === ART_ROLL_AT[id]) { libFade(s); delete W.libN[id]; h.found[id] = 1; save(); }
  if (artRoom()) { artRegrid(artRoom()); if (typeof tagsBuild === 'function') tagsBuild(); } artHushHud();
  if (ART_MURW[id] && n0 < 3 && artMurN() >= 3 && artHushLive()) { if (typeof qStep === 'function') qStep('q_mb_art', 2); libPend(function () { W.dlg = true; scene(null, ART_HS.wall_lost, function () { W.dlg = false; }); }); }
  if (id === 'kaede') artMarkBreak(); }
function artSave(id, how) { var h = artH(); if (h.roll[id] === 'lost') return; h.roll[id] = 'saved'; save(); ev('world:art:saved:' + id + ':' + how); artHushHud(); }
function artCalmRoom(k) { var h = artH(); h.calm[k] = 1; save(); ev('world:art:calm:' + k); if (artRoom() === k) { (W.dgF || []).forEach(function (f) { libFade(f.s, 650); }); W.dgF = []; } }
function artFreed(who) { artSave(who, 'mural'); if (who === 'kaede') artMarkBreak(); }
/* E3's mark: Kaede's mural (or Kaede taken) breaks it before the next Walk-Out, and Daichi stands up */
function artMarkBreak() { var h = artH(); if (h.mark !== 'daichi' || h.roll.daichi !== 'held') return; h.mark = ''; artSave('daichi', 'mark'); ev('world:art:mark:break');
  libPend(function () { W.dlg = true; var s = W.libN && W.libN.daichi; scene(null, ART_HS.mark_break, function () { W.dlg = false; if (s && artRoom() === 'clay') { artWalkOut(s, 'daichi', 'gE'); delete W.libN.daichi; } }); }); }
/* ---- the WALK-OUT (the Haul, drumline skin) ---- */
function artHaul() { var h = artH(); h.haulDue = 0; save(); if (!artHushLive()) return; var k = artRoom();
  var id = artRiskHeld().filter(function (q) { return ART_ROLL_AT[q] === k && W.libN && W.libN[q] && W.libN[q].el && W.libN[q].el.parentNode; })[0] || artAwayHeld()[0];
  h.noise = LIB_HUSH.resetTo; h.heavy = 1; save(); artHushHud(); artHushFoes();
  if (!id) { ev('world:art:haul:none'); W.dlg = true; scene(null, ART_HS.haul_none, function () { W.dlg = false; }); return; }
  var here = !!(k && ART_ROLL_AT[id] === k && W.libN && W.libN[id] && W.libN[id].el && W.libN[id].el.parentNode);
  ev('world:art:haul:' + id + ':' + (here ? 'here' : 'away')); W.dlg = true; AU.play('taiko', { gain: 0.6, rate: 0.6 });
  scene(null, artHaulLines(id, here), function () { W.dlg = false; if (here) artHaulWalk(id); else artLose(id, 'away'); }); }
function artHaulLines(id, here) { return [['', '<p class="dim">The wall speakers crackle. A drumline count, flat: <b>\u201c' + ART_HNM[id] + '. Off tempo. The gym.\u201d</b></p>'],
  here ? ['aoi', 'They\u2019re coming for ' + artFirst(id) + '. Get between them, or let them pass.', { mood: 'neutral' }] : ['aoi', 'That was our noise. Somebody else marches for it.', { mood: 'sad' }],
  here ? ['ryo', 'Not while I\u2019m here.', { mood: 'neutral' }] : ['ryo', '{slow}\u2026I heard.{/slow}', { mood: 'neutral' }]]; }
function artDoorTo(R, pref) { var dk = Object.keys(R.doors || {}).filter(function (d) { return !R.doors[d].lock && !R.doors[d].west; }); return (pref && R.doors[pref] ? pref : null) || dk.filter(function (d) { return d === 'exit' || /lobby/.test(String(R.doors[d].to)); })[0] || dk[0]; }
function artHaulWalk(id) { var k = artRoom(), R = ARTG[k], v = W.libN[id], dn = artDoorTo(R), door = lw(R, R.doors[dn].at), n = 0, E = [];
  ['drum', 'drum'].forEach(function (b, i) { var s = intSprite('drum_map', SPH, 'dgfoe'); s.el.dataset.cel = 1; s.x = door[0] + (i ? 28 : -28); s.y = door[1]; place(s, 0); waddle(s, 0, -Math.PI / 2); E.push(s);
    actTo(s, v.x + (i ? 40 : -40), v.y + 12, 105, function () { if (++n < 2) return; var H = W.artHaul; if (H && H.id === id) H.tm = setTimeout(function () { artHaulMarch(id); }, 1900); }); });
  W.artHaul = { id: id, esc: E, door: door, t0: performance.now() }; clearTimeout(W.artHaulBk); W.artHaulBk = setTimeout(artHaulEnd, 9000); /* never hangs */
  artSay('aoi', 'Walk into them to stop it. Or let them pass.'); }
/* after the wait they march the student out the door, in step (walk pace, no run) */
function artHaulMarch(id) { var H = W.artHaul; if (!H || H.id !== id || H.fight) return; var v = W.libN && W.libN[id]; ev('world:art:haul:march:' + id);
  var w = v ? artWalker(v, id) : null; if (w) { W.libN[id] = w; actTo(w, H.door[0], H.door[1], 90, function () { artHaulEnd(); }); }
  H.esc.forEach(function (s, i) { actTo(s, H.door[0] + (i ? 30 : -30), H.door[1] + 10, 90, null); }); if (!w) H.tm = setTimeout(artHaulEnd, 1600); }
function artHaulNear() { var H = W.artHaul, r = W.ryo; if (!H || H.fight) return false; return H.esc.concat([W.libN && W.libN[H.id]]).some(function (s) { return s && s.el && s.el.parentNode && Math.hypot(s.x - r.x, s.y - r.y) < LIB_HUSH.stopR; }); }
function artHaulEnd() { var H = W.artHaul; if (!H || H.fight) return; W.artHaul = null; clearTimeout(W.artHaulBk); clearTimeout(H.tm); var v = W.libN && W.libN[H.id];
  if (v && artRoom() === ART_ROLL_AT[H.id]) libFade(v); H.esc.forEach(function (s) { libFade(s); }); artLose(H.id, 'here'); }
function artHaulStop() { var H = W.artHaul; H.fight = 1; clearTimeout(W.artHaulBk); clearTimeout(H.tm); H.esc.concat([W.libN && W.libN[H.id]]).forEach(function (s) { if (s) s.actT = (s.actT | 0) + 1; }); artNoise('defy', 1); var r = W.ryo;
  var foe = H.esc.slice().sort(function (a, b) { return Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y); })[0];
  scriptedFight({ key: 'ahaul', lines: ART_HS.haul_stop, grp: ['drum', 'drum'], foe: foe, focus: H.esc.concat([W.libN && W.libN[H.id]]).filter(Boolean), ctx: { dg: 'art', dgk: 'ahaul', dgm: W.inside.id, artev: 'haul', artHaul: H.id } }); }
/* a standing walker for a student sprite (trance / cower / idle), the stock walk cycle */
function artWalkId(id) { return ART_MURW[id] ? id + 'f' : id; }
function artWalker(s, id) { var wid = artWalkId(id); if (!s || !s.el || !BW_IDS[wid] || !IMG[wid + '_walk']) return null; var w = stuSprite0(wid, 1); if (!w) return null; try { celLoopOff(s); } catch (e) {} if (s.el.parentNode) s.el.remove(); w.x = s.x; w.y = s.y; place(w, 0); waddle(w, 0, Math.PI / 2); return w; }
function artWalkOut(s, id, door) { var R = ARTG[artRoom()]; if (!R) return; var dn = artDoorTo(R, door), d = lw(R, R.doors[dn].at), w = artWalker(s, id) || s; actTo(w, d[0], d[1], 110, function () { libFade(w); }); setTimeout(function () { libFade(w); }, 7000); ev('world:art:walkout:' + id); }
/* ---- the order dialog (libAsk, drumline voice) ---- */
function artAsk(key, who, q, opts, cb) { var pt = PT[who] && IMG[PT[who]] ? PT[who] : (IMG[who + '_fig'] ? who + '_fig' : null); ev('world:art:ask:' + key); W.dlg = true;
  dialog('<b>' + (NM[who] || 'Drumline Boy') + '</b><p class="q">\u201c' + q + '\u201d</p><p class="dim">' + ART_HS.ask_dim[key] + '</p>', opts.map(function (o) { return [o[0], function () { W.dlg = false; ev('world:art:pick:' + key + ':' + o[1]); cb(o[1]); }, o[2] || '']; }), pt, {}); }
function artActor(img, x, y, fa, cls) { var s = intSprite(img, SPH, cls || 'lnpc'); s.el.dataset.cel = 1; s.x = x; s.y = y; place(s, 0); waddle(s, 0, fa == null ? Math.PI / 2 : fa); (W.artHA = W.artHA || []).push(s); return s; }
function artStash() { W.artStash = (W.dgF || []).slice(); W.dgF = []; W.artStash.forEach(function (f) { f.path = []; }); } /* the room's roamers hold still during a staged event (they never join it) */
function artUnstash() { var L = W.artStash || []; W.artStash = null; if (!artRoom()) return; L.forEach(function (f) { if (f.s && f.s.el && f.s.el.parentNode) { f.stun = 1.5; f.st = 'scan'; f.wait = 1; f.sus = 0; (W.dgF = W.dgF || []).push(f); } }); }
/* ---- E1 "Walk-Out": the Entrance Gallery, live and interruptible ---- */
function artE1Due() { var h = artH(); return artHushLive() && artRoom() === 'lobby' && !h.def.e1 && h.roll.iori === 'held' && !W.artE1; }
function artE1() { if (!artE1Due()) return; var R = ARTG.lobby, P = function (x, y) { return lw(R, [x, y]); }, a = P(560, 236), b = P(600, 240); artStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:art:e1:start');
  var d = artActor('drum_map', a[0], a[1], Math.PI / 2, 'dgfoe'), s = artActor('iori_map', b[0], b[1], Math.PI / 2); s.el.dataset.npc = 'iori'; d.el.dataset.npc = 'drum'; W.libN.iori = s;
  scene(null, ART_HS.e1, function () { W.dlg = false; var path = [P(820, 540), P(690, 730)]; W.artE1 = { d: d, s: s, t0: performance.now(), path: path };
    var go = function (q, off, i, cb) { if (!W.artE1 || W.artE1.stop) return; if (i >= path.length) { if (cb) cb(); return; } actTo(q, path[i][0] + off, path[i][1], 64, function () { go(q, off, i + 1, cb); }); };
    go(d, -26, 0, null); go(s, 26, 0, function () { artE1End('obey'); }); clearTimeout(W.artE1Bk); W.artE1Bk = setTimeout(function () { artE1End('obey'); }, 16000); ev('world:art:e1:walk'); }); }
function artE1Near() { var E = W.artE1, r = W.ryo; if (!E || E.stop) return false; return [E.d, E.s].some(function (q) { return q && q.el && q.el.parentNode && Math.hypot(q.x - r.x, q.y - r.y) < LIB_HUSH.stopR; }); }
function artE1Stop() { var E = W.artE1; E.stop = 1; clearTimeout(W.artE1Bk); [E.d, E.s].forEach(function (q) { q.actT = (q.actT | 0) + 1; waddle(q, 0, Math.atan2(W.ryo.y - q.y, W.ryo.x - q.x)); }); var h = artH(); h.pend.e1 = 1; save(); artNoise('defy', 1); ev('world:art:e1:stop');
  scriptedFight({ key: 'e1', lines: ART_HS.e1_stop, grp: ['drum'], foe: E.d, focus: [E.d, E.s], ctx: { dg: 'art', dgk: 'e1', dgm: W.inside.id, artev: 'e1' } }); }
function artE1End(how) { var E = W.artE1; if (!E || E.stop) return; E.stop = 1; W.artE1 = null; clearTimeout(W.artE1Bk); var h = artH(); h.def.e1 = 'obey'; save(); ev('world:art:e1:' + how);
  libFade(E.d); libFade(E.s); delete W.libN.iori; artLose('iori', how); artCalmRoom('lobby'); W.artStash = null;
  if (artRoom() === 'lobby') { W.dlg = true; scene(null, ART_HS.e1_obey, function () { W.dlg = false; artBoardIntro(); }); } }
/* ---- E2 "Perfect Copies": the Print Studio (Kaito carries Gouki's invitations) ---- */
function artE2Due() { var h = artH(), N = W.libN || {}; return artHushLive() && artRoom() === 'print' && !h.def.e2 && N.ovs && N.art_stu; }
function artE2() { var N = W.libN; artStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:art:e2:start'); var h = artH();
  if (h.pend.e2) { scriptedFight({ key: 'e2', lines: ART_HS.e2_f, grp: ['paint'], foe: N.ovs, focus: [N.ovs, N.art_stu], ctx: { dg: 'art', dgk: 'e2', dgm: W.inside.id, artev: 'e2' } }); return; }
  scene(null, ART_HS.e2, function () { artAsk('e2', 'ovs', 'Press runs till the stack\u2019s done, Kazan. Walk on.', [['Let it run', 'obey'], ['Stop the press', 'fight', 'hot']], artE2Pick); }); }
function artE2Pick(p) { var h = artH(), N = W.libN || {};
  if (p === 'obey') { h.def.e2 = 'obey'; h.inv = 1; save(); W.dlg = true; scene(null, ART_HS.e2_obey, function () { W.dlg = false; var o = N.ovs, k = N.art_stu; delete N.ovs; delete N.art_stu;
    if (o) artWalkOut(o, 'ovs', 'gW'); if (k) { artWalkOut(k, 'art_stu', 'gW'); } artLose('art_stu', 'obey'); artCalmRoom('print'); W.artStash = null; artHushHud(); }); return; }
  h.pend.e2 = 1; save(); artNoise('defy', 1); scriptedFight({ key: 'e2', lines: ART_HS.e2_f, grp: ['paint'], foe: N.ovs, focus: [N.ovs, N.art_stu].filter(Boolean), ctx: { dg: 'art', dgk: 'e2', dgm: W.inside.id, artev: 'e2' } }); }
/* ---- E3 "Purple X": the Ceramics Studio ---- */
function artE3Due() { var h = artH(); return artHushLive() && artRoom() === 'clay' && !h.def.e3 && h.roll.daichi === 'held' && W.libN && W.libN.daichi; }
function artE3() { if (!artE3Due()) return; var R = ARTG.clay, a = lw(R, [655, 640]), N = W.libN; artStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:art:e3:start');
  var d = artActor('drum_map', a[0], a[1], Math.PI, 'dgfoe'); d.el.dataset.npc = 'drum'; N.e3d = d; artXMark(N.daichi, 1);
  scene(null, ART_HS.e3, function () { artAsk('e3', 'drum', 'Next walk-out is yours, Hayashi. Keep tempo till then.', [['Stay hidden', 'obey'], ['Step in', 'fight', 'hot']], artE3Pick); }); }
function artE3Pick(p) { var h = artH(), N = W.libN || {};
  if (p === 'obey') { h.def.e3 = 'obey'; h.mark = 'daichi'; save(); ev('world:art:mark:daichi'); W.dlg = true; scene(null, ART_HS.e3_obey, function () { W.dlg = false; var d = N.e3d; delete N.e3d; if (d) artWalkOut(d, 'drum', 'gE'); artUnstash(); artHushHud(); }); return; }
  h.pend.e3 = 1; save(); artNoise('defy', 1); scriptedFight({ key: 'e3', lines: ART_HS.e3_f, grp: ['drum'], foe: N.e3d, focus: [N.e3d, N.daichi].filter(Boolean), ctx: { dg: 'art', dgk: 'e3', dgm: W.inside.id, artev: 'e3' } }); }
function artXMark(s, on) { if (!s || !s.el) return; var x = s.el.querySelector('.apx'); if (on && !x) { x = document.createElement('i'); x.className = 'apx'; s.el.appendChild(x); } else if (!on && x) x.remove(); }
/* ---- back() -> artBack(): true = handled here ---- */
function artStakeBack(win, st) { var c = st.ctx || {}, ok = win && !st.escaped, h, N = W.libN || {};
  if (ok && c.artq) artQuiet('fight'); sprFrontEnd(c, ok, artNoise, st); /* strike-rules */
  if (!artHushLive() && c.artev !== 'haul') return false; h = artH();
  if (c.artev === 'haul') { var id = c.artHaul, H = W.artHaul; W.artHaul = null; if (H) H.esc.forEach(function (s) { libFade(s, 300); });
    if (ok) { artSave(id, 'haul'); libPend(function () { W.dlg = true; scene(null, ART_HS.haul_won.map(function (l) { return [l[0], l[1].replace(/\{name\}/g, artFirst(id)), l[2]]; }), function () { W.dlg = false; var v = W.libN && W.libN[id]; if (v && artRoom() === ART_ROLL_AT[id] && !ART_MURW[id]) { artXMark(v, 0); artWalkOut(v, id); delete W.libN[id]; } }); }); } else artLose(id, 'haulfight'); return true; }
  if (c.artev === 'e1') { delete h.pend.e1; var E1a = W.artE1; W.artE1 = null; var E1d = W.artStash; if (ok) { h.def.e1 = 'fight'; save(); artSave('iori', 'fight'); libPend(function () { artUnstash(); W.dlg = true; if (E1a && E1a.d) { libFade(E1a.d, 600); ev('world:beaten:gone:art:e1'); } /* W2H-BEATGONE */ scene(null, ART_HS.e1_win, function () { W.dlg = false; var s = W.libN && W.libN.iori; if (s) { artWalkOut(s, 'iori', 'exit'); delete W.libN.iori; } artBoardIntro(); }); }); }
    else { h.def.e1 = 'fled'; save(); W.artStash = null; libFadeN(['iori']); artLose('iori', 'fled'); } return true; }
  if (c.artev === 'e2') { delete h.pend.e2; if (ok) { h.def.e2 = 'fight'; save(); artSave('art_stu', 'fight'); libPend(function () { artUnstash(); W.dlg = true; if (N.ovs) { libFade(N.ovs, 600); ev('world:beaten:gone:art:e2'); } /* W2H-BEATGONE */ delete N.ovs; scene(null, ART_HS.e2_win, function () { W.dlg = false; var k = W.libN && W.libN.art_stu; if (k) { artWalkOut(k, 'art_stu', 'gW'); delete W.libN.art_stu; } }); }); }
    else { h.def.e2 = 'fled'; h.inv = 1; save(); W.artStash = null; libFadeN(['ovs', 'art_stu']); artLose('art_stu', 'fled'); } return true; }
  if (c.artev === 'e3') { delete h.pend.e3; if (ok) { h.def.e3 = 'fight'; save(); artSave('daichi', 'fight'); libPend(function () { artUnstash(); W.dlg = true; if (N.e3d) { libFade(N.e3d, 600); ev('world:beaten:gone:art:e3'); } /* W2H-BEATGONE */ delete N.e3d; scene(null, ART_HS.e3_win, function () { W.dlg = false; var s = W.libN && W.libN.daichi; if (s) { artXMark(s, 0); artWalkOut(s, 'daichi', 'gE'); delete W.libN.daichi; } }); }); }
    else { h.def.e3 = 'fled'; save(); W.artStash = null; libFadeN(['e3d', 'daichi']); artLose('daichi', 'fled'); } return true; }
  return false; }
/* ---- arrivals, triggers, the frame ---- */
function artHushArrive(k) { if (W.artE1 && k !== 'lobby') { var E = W.artE1; W.artE1 = null; E.stop = 0; W.artE1 = E; artE1End('left'); } /* walking out mid Walk-Out: he is taken */
  W.artRestArm = k === 'kiln' ? 'kiln' : null; W.artBt = 0; if (!artHushLive()) { artHushHud(); return; } var h = artH();
  ART_ROLL.forEach(function (id) { if (h.roll[id] === 'lost' && ART_ROLL_AT[id] === k && !h.found[id]) { h.found[id] = 1; save(); ev('world:art:empty:' + id); libPend(function () { W.dlg = true; scene(null, artEmptyLines(id), function () { W.dlg = false; }); }); } });
  if (k === 'lobby' && !h.def.e1 && h.roll.iori === 'held') libPend(artE1);
  if (k === 'clay' && !h.def.e3 && h.roll.daichi === 'held') libPend(artE3);
  artHushHud(); }
function artHushTrig(k) { if (!artHushLive()) return false; if (k === 'print' && artE2Due()) { var o = W.libN.ovs, r = W.ryo; if (Math.hypot(o.x - r.x, o.y - r.y) < 300 && artOnCam(o.x, o.y)) { W.artFT = 1; setTimeout(function () { W.artFT = 0; }, 6000); artE2(); return true; } } return false; }
function artHushFrame(dt) { var k = artRoom(); if (!k) return false; if (W.artHaul && artHaulNear() && !W.dlg && !W.dgFight) { artHaulStop(); return true; } if (W.artE1 && !W.dlg && !W.dgFight && artE1Near()) { artE1Stop(); return true; } artBeatTick(dt || 0.016, k); return false; }
function artEmptyLines(id) { var t = { iori: 'The front doors are still swinging. A purple card lies on the mat.', daichi: 'A purple glaze brush lies by the table. Nobody is there now.', art_stu: 'A stack of torn zines by the flat files. Kaito\u2019s ink is still wet.', riku: 'The press stands still, half down. Riku\u2019s apron hangs on the handle.', kaede: 'The wheel is still spinning. Nobody is throwing the bowl.', aya: 'The drum throne is empty. Her sticks are snapped on the floor.' }[id];
  return [['', '<p class="dim">' + t + '</p>'], ['aoi', 'We were too slow for ' + artFirst(id) + '.', { mood: 'sad' }], ['ryo', '{slow}Then we stop being slow.{/slow}', { mood: 'neutral' }]]; }
/* ---- REST in the Kiln Lounge (couch or a machine, once per visit) ---- */
function artRestUse(kind) { var k = artRoom(); if (!artHushLive() || k !== 'kiln' || W.artRestArm !== 'kiln' || (kind !== 'sit' && artCards() <= 0)) { ev('world:art:rest:skip:' + kind); return false; }
  W.artRestArm = null; var h = artH(); var noise0 = h.noise; var took = 1; h.noise = Math.max(0, h.noise - LIB_HUSH.bellWipe); took = h.noise < noise0; h.bells = Math.min(LIB_HUSH.bellsMax, h.bells + 1); save(); ev('world:art:rest:' + kind + ':' + h.bells); artHushHud();
  var t = h.bells >= LIB_HUSH.bellsMax ? 'Third bell. That\u2019s her count-off.' : 'A bell, out in the hall. She\u2019s counting how long we rest.';
  if (typeof comment === 'function') comment([['', '<span class="dim">' + (took ? 'One Mark off. ' : '') + 'Out in the hall, a bell rings once.</span>'], ['aoi', t]]); else toast((took ? 'One Mark off. ' : '') + 'A bell rings (' + h.bells + '/3).');
  if (h.bells === 1 && typeof helpTip === 'function') helpTip('artrest', { t: 'Bells', h: '<p>Resting rings a <b>Bell</b>, and removes a Mark if you have one. At <b>3 Bells</b>, the Count-off comes early and a name is called.</p>' }); /* ch1-script E-1 tip 2 */
  if (h.bells >= LIB_HUSH.bellsMax) libPend(artBellsColl); return true; }
/* the Count-off on the third Bell: off screen, so it only takes the generic students still held (never Kaito, Riku, Kaede or Aya) */
function artBellsColl() { var h = artH(); if (h.def.coll) return; h.def.coll = 'bells'; var Wd = artAwayHeld(); save(); ev('world:art:bells:coll:' + Wd.length);
  W.dlg = true; scene(null, Wd.length ? [['', '<p class="dim">The bell rings a third time. The speakers count off: <b>\u201c' + Wd.map(function (id) { return ART_HNM[id]; }).join('. ') + '. The gym.\u201d</b></p>'], ['aoi', 'She didn\u2019t wait for us. We rested too long.', { mood: 'sad' }], ['ryo', '{slow}No more resting.{/slow}', { mood: 'neutral' }]]
    : [['', '<p class="dim">The bell rings a third time. The speakers count off, but no name is called.</p>']], function () { W.dlg = false; Wd.forEach(function (id) { artLose(id, 'bells'); }); }); }
/* ---- floor-cracks (Erik t1237u): real fractures in place of the straight "seam" bars. ONE generator + painter shared by the Gym seams, the Art & Music
 * cracks, the Cafeteria conduit and the Track crack. Reference art: Gouki's Main Court crack (gy_arena) and Mizuno's Archive crack (dl_archive): ink #1c1622
 * edge, violet #6a32b0 / #a868d8, lavender core #b890ff, soft violet halo and pool. Each crack is painted ONCE when its room is entered (seeded by name, so it is
 * the same every visit) onto static canvases: no per-frame work, no new loops. The halo is its own canvas so the opacity-only flare / pulse stays as before.
 * fcrEl(cls, a, ang, L, o): the crack's first end sits at world point a, it runs L px along angle ang. o: seed, w (max half-width), amp (meander), br (branches),
 * bl [min,max] branch length, h (box height), pad, mode 'both' | 'body' | 'glow', peak (0..1, where the fracture is widest), run (hairline run-out past the ends), via (local points). */
function fcrRng(s) { var h = 2166136261 >>> 0, i; for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return function () { h = (h + 0x6D2B79F5) >>> 0; var t = Math.imul(h ^ (h >>> 15), 1 | h); t = ((t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t) >>> 0; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function fcrZig(rnd, a, b, o) { var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, st = o.step || [9, 22], ph = rnd() * 6.283, wv = o.waves || (1.4 + rnd() * 2), pts = [[a[0], a[1]]], d = 0, t, env, off;
  for (;;) { d += st[0] + rnd() * (st[1] - st[0]); if (d > L - st[0] * 0.7) break; t = d / L; env = o.tip ? 1 - t * 0.6 : 0.3 + 0.7 * Math.sin(Math.PI * t);
    off = o.amp * env * (0.6 * Math.sin(t * wv * 6.283 + ph) + 0.55 * (rnd() * 2 - 1)); if (rnd() < 0.16) off += o.amp * env * (rnd() * 2 - 1) * 0.9;
    pts.push([a[0] + ux * d + nx * off, a[1] + uy * d + ny * off]); }
  pts.push([b[0], b[1]]); return pts; }
function fcrBuild(rnd, pts, wmax, tip, pk) { var n = pts.length, hw = [], Lp = [], Rp = [], i, t, a, b, dx, dy, d, nx, ny, h, tw, pe = pk && pk > 0.05 && pk < 0.95 ? Math.log(0.5) / Math.log(pk) : 1;
  for (i = 0; i < n; i++) { t = i / (n - 1); a = pts[Math.max(0, i - 1)]; b = pts[Math.min(n - 1, i + 1)]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = Math.hypot(dx, dy) || 1; nx = -dy / d; ny = dx / d;
    tw = tip ? Math.pow(1 - t, 0.8) : Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, pe))), 0.65); h = Math.max(i === 0 || i === n - 1 ? 0.04 : 0.45, wmax * tw * (0.55 + 0.9 * rnd())); hw.push(h);
    Lp.push([pts[i][0] + nx * h * (0.7 + 0.6 * rnd()), pts[i][1] + ny * h * (0.7 + 0.6 * rnd())]); Rp.push([pts[i][0] - nx * h * (0.7 + 0.6 * rnd()), pts[i][1] - ny * h * (0.7 + 0.6 * rnd())]); }
  return { p: pts, h: hw, L: Lp, R: Rp, w: wmax }; }
function fcrGen(o) { var rnd = fcrRng(o.seed), a = o.a, b = o.b, segs = [], pts = [], k, t, i, idx, base, tang, ang, side, len, per, sn, ex, ey, bp, br, sub, mid, ang2, len2, m, lim = o.lim, dir = o.dir || 0, cd = Math.cos(dir), sd = Math.sin(dir), nb = o.br | 0, bl = o.bl || [30, 80];
  if (o.via) { for (i = 0; i < o.via.length - 1; i++) { var z = fcrZig(rnd, o.via[i], o.via[i + 1], { amp: o.amp, step: o.step, waves: 1 }); pts = pts.concat(i ? z.slice(1) : z); } } else pts = fcrZig(rnd, a, b, { amp: o.amp, step: o.step, waves: o.waves });
  segs.push(fcrBuild(rnd, pts, o.w, 0, o.peak));
  function room(x, y, an, ln) { /* shorten a branch so it stays inside the box */ var px = x + Math.cos(an) * ln, py = y + Math.sin(an) * ln, c = o.W - 3, d = 3, f = 1;
    if (px < d) f = Math.min(f, (x - d) / Math.max(1, x - px)); if (px > c) f = Math.min(f, (c - x) / Math.max(1, px - x)); if (py < d) f = Math.min(f, (y - d) / Math.max(1, y - py)); if (py > o.H - d) f = Math.min(f, (o.H - d - y) / Math.max(1, py - y)); return ln * Math.max(0, f); }
  for (k = 0; k < nb; k++) { t = 0.1 + 0.8 * ((k + 0.25 + rnd() * 0.5) / nb); idx = Math.max(1, Math.min(pts.length - 2, Math.round(t * (pts.length - 1)))); base = pts[idx];
    tang = Math.atan2(pts[idx + 1][1] - pts[idx - 1][1], pts[idx + 1][0] - pts[idx - 1][0]); side = (k % 2 ? 1 : -1) * (rnd() < 0.2 ? -1 : 1); ang = tang + (rnd() < 0.3 ? Math.PI : 0) + side * (0.45 + rnd() * 0.75);
    len = room(base[0], base[1], ang, bl[0] + rnd() * (bl[1] - bl[0])); if (len < 16) continue;
    ex = base[0] + Math.cos(ang) * len; ey = base[1] + Math.sin(ang) * len; bp = fcrZig(rnd, base, [ex, ey], { amp: Math.max(1.5, o.amp * 0.4 * Math.min(1, len / 80)), step: [7, 15], tip: 1 }); br = fcrBuild(rnd, bp, o.w * (0.34 + 0.14 * rnd()), 1); br.br = 1; segs.push(br);
    if (rnd() < 0.5 && bp.length > 4) { m = Math.floor(bp.length * (0.4 + rnd() * 0.25)); mid = bp[m]; ang2 = ang + (rnd() < 0.5 ? 1 : -1) * (0.5 + rnd() * 0.5); len2 = room(mid[0], mid[1], ang2, len * (0.35 + rnd() * 0.2));
      if (len2 > 12) { sub = fcrZig(rnd, mid, [mid[0] + Math.cos(ang2) * len2, mid[1] + Math.sin(ang2) * len2], { amp: 1.6, step: [6, 11], tip: 1 }); sub = fcrBuild(rnd, sub, o.w * 0.17, 1); sub.br = 2; segs.push(sub); } } }
  if (o.run) [[pts[0], pts[1], -1], [pts[pts.length - 1], pts[pts.length - 2], 1]].forEach(function (q) { var j, an = Math.atan2(q[0][1] - q[1][1], q[0][0] - q[1][0]) + (rnd() * 0.5 - 0.25), ln = room(q[0][0], q[0][1], an, o.run * (0.6 + rnd() * 0.6)); if (ln < 14) return;
    var rp = fcrZig(rnd, q[0], [q[0][0] + Math.cos(an) * ln, q[0][1] + Math.sin(an) * ln], { amp: 2.2, step: [6, 12], tip: 1 }); rp = fcrBuild(rnd, rp, Math.max(1, o.w * 0.2), 1); rp.br = 2; segs.push(rp); });
  return { segs: segs, rnd: rnd }; }
function fcrPath(g, P, rev) { var n = P.length, i; g.moveTo(P[0][0], P[0][1]); for (i = 1; i < n; i++) g.lineTo(P[i][0], P[i][1]); }
function fcrInner(s, f, dy) { var n = s.p.length, A = [], B = [], i; for (i = 0; i < n; i++) { A.push([s.p[i][0] + (s.L[i][0] - s.p[i][0]) * f, s.p[i][1] + (s.L[i][1] - s.p[i][1]) * f + dy]); B.push([s.p[i][0] + (s.R[i][0] - s.p[i][0]) * f, s.p[i][1] + (s.R[i][1] - s.p[i][1]) * f + dy]); } return [A, B]; }
function fcrPoly(g, A, B) { var i; g.beginPath(); fcrPath(g, A); for (i = B.length - 1; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); }
function fcrDrawBody(g, geo, o) { var rnd = geo.rnd;
  geo.segs.forEach(function (s) { var n = s.p.length, i, big = !s.br, vein = s.br === 2 || s.w < 2.6, A, B, ab;
    if (vein) { /* hairline veins like Mizuno's: thin violet with a faint ink edge, tapering */
      for (i = 0; i < n - 1; i++) { var wi = Math.max(0.6, s.h[i] * 1.5), t = i / (n - 1); g.lineCap = 'round'; g.beginPath(); g.moveTo(s.p[i][0], s.p[i][1]); g.lineTo(s.p[i + 1][0], s.p[i + 1][1]); g.strokeStyle = 'rgba(28,22,34,' + (0.55 * (1 - t * 0.5)).toFixed(2) + ')'; g.lineWidth = wi + 1.5; g.stroke();
        g.beginPath(); g.moveTo(s.p[i][0], s.p[i][1]); g.lineTo(s.p[i + 1][0], s.p[i + 1][1]); g.strokeStyle = t > 0.7 ? '#8a62c8' : '#a374e0'; g.lineWidth = Math.max(0.6, wi * 0.7); g.stroke(); } return; }
    /* 1. ink edge */ fcrPoly(g, s.L, s.R); g.fillStyle = '#1c1622'; g.fill(); g.lineJoin = 'miter'; g.miterLimit = 2.2; g.lineWidth = s.br ? 1.6 : 2.4; g.strokeStyle = '#1c1622'; g.stroke();
    /* 2. violet wall of the fracture */ ab = fcrInner(s, 0.72, 0); fcrPoly(g, ab[0], ab[1]); g.fillStyle = '#3a1c68'; g.fill();
    /* 3. the dark depth, dropped a hair toward the camera so one wall reads as shaded */ ab = fcrInner(s, 0.46, 0.7); fcrPoly(g, ab[0], ab[1]); g.fillStyle = '#0f0818'; g.fill();
    /* 4. the lit core: broken into pieces, widest where the fracture is deepest */
    g.lineCap = 'butt'; for (i = 0; i < n - 1; i++) { if (rnd() < 0.12 && i > 0 && i < n - 2) continue; g.beginPath(); g.moveTo(s.p[i][0], s.p[i][1]); g.lineTo(s.p[i + 1][0], s.p[i + 1][1]); g.strokeStyle = '#a868d8'; g.lineWidth = Math.max(0.8, s.h[i] * 0.62); g.stroke(); }
    g.lineCap = 'round'; for (i = 0; i < n - 1; i++) { if (s.h[i] < 1.7 || rnd() < 0.2) continue; g.beginPath(); g.moveTo(s.p[i][0], s.p[i][1]); g.lineTo(s.p[i + 1][0], s.p[i + 1][1]); g.strokeStyle = '#d9c2ff'; g.lineWidth = Math.max(0.7, s.h[i] * 0.24); g.stroke(); }
    /* 5. the lip of the upper edge catches the light; the lower edge is left in shadow */
    g.lineCap = 'round'; ['L', 'R'].forEach(function (sd) { var E = s[sd]; for (i = 0; i < n - 1; i++) { if (E[i][1] - s.p[i][1] > -0.3) continue; g.beginPath(); g.moveTo(E[i][0], E[i][1] - 0.9); g.lineTo(E[i + 1][0], E[i + 1][1] - 0.9); g.strokeStyle = 'rgba(255,236,255,.34)'; g.lineWidth = 0.9; g.stroke(); } });
    /* 6. broken edge: a few chips and dust specks beside the wider stretches */
    if (big) for (i = 1; i < n - 1; i++) { if (s.h[i] < 2 || rnd() > 0.42) continue; var sd2 = rnd() < 0.5 ? s.L[i] : s.R[i], dxx = sd2[0] - s.p[i][0], dyy = sd2[1] - s.p[i][1], dl = Math.hypot(dxx, dyy) || 1, off = 2 + rnd() * 5, cx = sd2[0] + dxx / dl * off, cy = sd2[1] + dyy / dl * off, sz = 1.1 + rnd() * 2.2, r0 = rnd() * 6.283;
      g.beginPath(); g.moveTo(cx + Math.cos(r0) * sz, cy + Math.sin(r0) * sz); g.lineTo(cx + Math.cos(r0 + 2.3) * sz * 0.8, cy + Math.sin(r0 + 2.3) * sz * 0.8); g.lineTo(cx + Math.cos(r0 + 4.1) * sz, cy + Math.sin(r0 + 4.1) * sz); g.closePath(); g.fillStyle = 'rgba(28,22,34,.78)'; g.fill();
      g.beginPath(); g.moveTo(cx + Math.cos(r0) * sz, cy + Math.sin(r0) * sz - 0.6); g.lineTo(cx + Math.cos(r0 + 2.3) * sz * 0.8, cy + Math.sin(r0 + 2.3) * sz * 0.8 - 0.6); g.strokeStyle = 'rgba(255,236,255,.28)'; g.lineWidth = 0.7; g.stroke(); } }); }
function fcrDrawGlow(g, geo, o) { var best = null; g.lineCap = 'round'; g.lineJoin = 'round'; var k = o.dpr || 1;
  geo.segs.forEach(function (s) { var n = s.p.length, i; if (s.br === 2) return; g.save(); g.shadowColor = 'rgba(168,104,216,.95)'; g.shadowBlur = (s.br ? 8 : 16) * k; g.beginPath(); fcrPath(g, s.p); g.strokeStyle = 'rgba(168,104,216,.5)'; g.lineWidth = s.br ? Math.max(1.2, s.w * 1.2) : s.w * 1.1 + 2; g.stroke(); g.restore();
    if (!s.br) for (i = 0; i < n; i++) if (!best || s.h[i] > best.h) best = { h: s.h[i], x: s.p[i][0], y: s.p[i][1] }; });
  if (best && o.pool !== 0) { var rx = o.pool || 30, ry = rx * 0.42, gr; g.save(); g.translate(best.x, best.y); g.scale(1, ry / rx); gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(196,128,200,.42)'); gr.addColorStop(0.65, 'rgba(176,112,208,.26)'); gr.addColorStop(1, 'rgba(168,104,216,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, 6.283); g.fill(); g.restore(); } }
function fcrCv(W, H, dpr) { var c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;display:block;pointer-events:none'; var g = c.getContext('2d'); g.scale(dpr, dpr); return [c, g]; }
function fcrEl(cls, a, ang, L, o) { var pad = Math.round(o.pad == null ? 34 : o.pad), H = Math.round(o.h || 96), W = Math.ceil(L + pad * 2), e = document.createElement('i'), mode = o.mode || 'both', dpr = Math.min(2, window.devicePixelRatio || 1), geo, c;
  if (W * H * dpr * dpr > 3e6) dpr = Math.max(1, Math.sqrt(3e6 / (W * H)));
  e.className = cls; e.style.left = (a[0] - pad) + 'px'; e.style.top = (a[1] - H / 2) + 'px'; e.style.width = W + 'px'; e.style.height = H + 'px'; e.style.transformOrigin = pad + 'px ' + (H / 2) + 'px'; e.style.transform = 'rotate(' + ang.toFixed(4) + 'rad)';
  geo = fcrGen({ seed: o.seed, a: [pad, H / 2], b: [pad + L, H / 2], via: o.via ? o.via(pad, H / 2) : null, dir: 0, W: W, H: H, lim: H / 2 - 4, w: o.w || 4, amp: o.amp || 8, step: o.step || [9, 22], waves: o.waves, br: o.br == null ? 4 : o.br, bl: o.bl || [30, 80], peak: o.peak || 0.5, run: o.run == null ? 40 : o.run });
  if (mode !== 'glow') { c = fcrCv(W, H, dpr); fcrDrawBody(c[1], geo, o); c[0].className = 'fcb'; e.appendChild(c[0]); }
  if (mode !== 'body') { c = fcrCv(W, H, dpr); fcrDrawGlow(c[1], geo, { dpr: dpr, pool: o.pool }); c[0].className = mode === 'both' ? 'fcg' + (o.pulse ? ' pulse' : '') : 'fcgo'; e.appendChild(c[0]); }
  return e; }
/* ---- dressing: G.D. posters, wall speakers, the cracks, the reserved seat, the west door; the students on this Roll ---- */
var ART_DRESS = {
  lobby: { spk: [[160, 128, 0.85], [995, 128, 0.85]], post: [[460, 126, 0.66], [700, 126, 0.66]], crack: [[575, 520, 0.95, 0]] },
  clay: { spk: [[250, 158, 0.8]], post: [[340, 160, 0.66]], wdoor: [80, 320, 118, 564] },
  hall: { spk: [[100, 150, 0.72], [640, 150, 0.72]], post: [[300, 150, 0.66], [980, 150, 0.66]], crack: [[640, 430, 1.1, 0]] },
  band: { spk: [[140, 138, 0.8], [1010, 138, 0.8]] },
  print: { spk: [[1000, 128, 0.8]], post: [[760, 128, 0.66], [880, 128, 0.66]] },
  stage: { spkg: [[200, 292, 62, 104], [1080, 292, 62, 104]], crack: [[527, 332, 0.383, -12.7]], chair: [420, 358, 0.36] } };
function artDressEl(img, x, y, w, h, z, cls) { var e = document.createElement('i'); e.className = 'wprop ' + (cls || ''); e.style.backgroundImage = 'url(' + IMG[img] + ')'; e.style.left = (x - w / 2) + 'px'; e.style.top = (y - h) + 'px'; e.style.width = w + 'px'; e.style.height = h + 'px'; e.style.zIndex = z; layer.appendChild(e); W.ints.push({ el: e }); W.artDress.push(e); return e; }
function artDress(k) { (W.artDress || []).forEach(function (e) { if (e.parentNode) e.remove(); }); W.artDress = []; W.artBeatEls = []; var D = ART_DRESS[k], R = ARTG[k], s = R.s; if (!D) return; var live = artHushLive();
  (D.post || []).forEach(function (p) { artDressEl('ad_post', p[0] * s, p[1] * s, 96 * p[2] * s, 132 * p[2] * s, 60, 'apost'); });
  (D.spk || []).forEach(function (p) { var w = 64 * p[2] * s, h = 84 * p[2] * s; artDressEl('ad_spk', p[0] * s, p[1] * s, w, h, 61, 'aspk'); if (live) W.artBeatEls.push(artDressEl('ad_spkg', p[0] * s, p[1] * s + 20 * p[2] * s, w * 1.62, h * 1.48, 62, 'abg')); });
  (D.spkg || []).forEach(function (p) { if (live) W.artBeatEls.push(artDressEl('ad_spkg', p[0] * s, p[1] * s, p[2] * s * 1.5, p[3] * s * 1.3, 62, 'abg')); });
  (D.crack || []).forEach(function (p) { var ang = (p[3] || 0) * Math.PI / 180, cx = p[0] * s, cy = p[1] * s, L = Math.round(360 * p[2] * s * 1.45), a0 = [cx - Math.cos(ang) * L / 2, cy - Math.sin(ang) * L / 2], sp = { seed: 'art_' + k + p[0], w: 3.6 + 1.6 * Math.min(1, p[2]), amp: 8 + 6 * p[2], br: p[2] > 0.7 ? 5 : 3, bl: [30 * Math.max(0.8, p[2]), 78 * Math.max(0.8, p[2])], h: Math.round(150 * Math.max(0.75, p[2])), peak: 0.5, run: 46, pool: 26 * Math.max(0.8, p[2]) },
      a = fcrEl('wprop acrk fcrk', a0, ang, L, Object.assign({ mode: 'body' }, sp)), g = live ? fcrEl('wprop abg acg fcrk-g', a0, ang, L, Object.assign({ mode: 'glow' }, sp)) : null;
    a.style.zIndex = 40; layer.appendChild(a); W.ints.push({ el: a }); W.artDress.push(a); if (g) { g.style.zIndex = 41; layer.appendChild(g); W.ints.push({ el: g }); W.artDress.push(g); }
    if (!live) a.classList.add('dull'); if (g) W.artBeatEls.push(g); });
  if (D.chair) artDressEl('ad_chair', D.chair[0] * s, D.chair[1] * s, 92 * D.chair[2] * s, 120 * D.chair[2] * s, 100 + Math.round(D.chair[1] * s), 'achair');
  if (D.wdoor) { var r = lr(R, D.wdoor); artDressEl('ad_wdoor', (r[0] + r[2]) / 2, r[3], r[2] - r[0], r[3] - r[1], 58, 'awdoor'); } }
function artHushPop(k) { var R = ARTG[k], N = W.libN = W.libN || {}, h = artH(), S = artS(); artDress(k); W.artE1 = null; (W.artHA || []).forEach(function (q) { if (q.el && q.el.parentNode) q.el.remove(); }); W.artHA = [];
  if (!artHushLive()) return;
  if (k === 'clay' && h.roll.daichi === 'held') { var a = lw(R, [560, 650]), d = artActor('daichi_map', a[0], a[1], 0); d.el.dataset.npc = 'daichi'; celLoop(d, 'daichi_cower', 0, { ms: 220 }); N.daichi = d; if (h.mark === 'daichi') artXMark(d, 1); }
  if (k === 'print' && h.roll.art_stu === 'held') { var b = lw(R, [930, 480]), ks = artActor('art_stu_map', b[0], b[1], Math.PI); ks.el.dataset.npc = 'art_stu'; celLoop(ks, 'art_stu_idle', 0, { ms: 260 }); N.art_stu = ks; if (!h.def.e2) { var o = lw(R, [640, 470]), ov = artActor('paint_map', o[0], o[1], -Math.PI / 4, 'dgfoe'); ov.el.dataset.npc = 'ovs'; N.ovs = ov; } }
  if (artCards() >= 2 && !artHushCalm(k) && ART_HV[k] && dgShouldSpawn('art', 'mb_art')) ART_HV[k].forEach(function (p, i) { var key = 'ah' + k + i; if (S.f[key]) return; var id = ART_FOES[i % 2], s = intSprite(id + '_map', SPH, 'dgfoe'); s.el.classList.add('foe'); var q = lw(R, p); s.x = q[0]; s.y = q[1]; place(s, 0); waddle(s, 0, Math.PI / 2);
    W.dgF.push({ key: key, id: id, s: s, hx: q[0], hy: q[1], tx: null, ty: null, wait: 0.6 + Math.random() * 1.5, st: 'walk', stun: 0 }); ev('world:art:fill:' + key); });
  artHushFoes(); }
/* ---- THE DRUMBEAT (t3478u) ---- */
function artBeatOn(k) { return artHushLive() && k && k !== 'kiln' && !ARTG[k].safe; }
function artBeatTick(dt, k) { if (!artBeatOn(k)) { W.artBt = 0; return; } if (W.dlg || W.busy || W.dgFight || W.runUp || W.cut || W.pan || !W.on || W.artE1 || W.artHaul) return; W.artBt = (W.artBt || 0) + dt; if (W.artBt < ART_BEAT.per) return; W.artBt -= ART_BEAT.per; if (W.artBt > ART_BEAT.per) W.artBt = 0; artBeat(k); }
function artBeat(k) { W.artBeatN = (W.artBeatN | 0) + 1; AU.play('taiko', { gain: ART_BEAT.gain, rate: 0.62 });
  var wl = document.getElementById('world'); if (wl && wl.animate && !(ST.set && ST.set.shake === false)) wl.animate([{ translate: '0 0' }, { translate: '0 3px' }, { translate: '0 -2px' }, { translate: '0 0' }], { duration: 220, easing: 'ease-out' });
  (W.artBeatEls || []).forEach(function (e) { if (e.animate && e.parentNode) e.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 0 }], { duration: 520, easing: 'ease-out' }); });
  var nF = 0; (W.dgF || []).forEach(function (f) { if (!f || !f.s || f.stun > 0 || f.ambd || f.st === 'alert' || f.st === 'chase' || f.st === 'search' || W.dgFight === f) return; f.bzT = ART_BEAT.freeze; nF++; });
  ev('world:art:beat:' + k + ':' + nF); }
/* ---- the pill (MARKS / BELLS) and the Tempo Board ---- */
function artHushHud() { var e = document.getElementById('arthush'), h = artS().hush, on = artHushLive() && !!artRoom() && !!(h && h.seen);
  if (!on) { if (e) e.classList.remove('on'); return; }
  if (!e) { e = document.createElement('button'); e.id = 'arthush'; e.type = 'button'; e.setAttribute('aria-label', 'Marks and bells: show the Tempo Board'); e.addEventListener('click', function (ev0) { ev0.stopPropagation(); if (!W.dlg && !W.cut) artBoardCard(); }); (document.getElementById('world') || document.body).appendChild(e); }
  var c = artCards(), b = artH().bells, pip = function (n, t) { var s = ''; for (var i = 0; i < 3; i++) s += '<' + t + (i < n ? ' class="on"' : '') + '></' + t + '>'; return s; }, sig = c + ':' + b;
  if (e.dataset.sig !== sig) { e.dataset.sig = sig; e.innerHTML = '<b>MARKS</b><span>' + pip(c, 'i') + '</span><b>BELLS</b><span>' + pip(b, 'u') + '</span>'; }
  e.className = 'on' + (c >= 2 ? ' hot' : ''); }
function artBoardHtml() { var h = artH(), on = ART_ROLL.filter(function (id) { return h.roll[id] !== 'lost'; }), gym = ART_ROLL.filter(function (id) { return h.roll[id] === 'lost'; });
  var col = function (L, cls) { return L.length ? L.map(function (id) { return '<span class="lr ' + cls + '">' + ART_HNM[id] + '</span>'; }).join('<br>') : '<span class="dim">\u2014</span>'; };
  return '<div class="atb"><div><b>ON TEMPO</b>' + col(on, 'saved') + '</div><div><b>TO THE GYM</b>' + col(gym, 'lost') + '</div></div><p class="dim">Marks ' + artCards() + '/3 \u00b7 Bells ' + h.bells + '/3. At three Marks, a name is called. Seen and not winning round one, or seen and running out: +1. Clean hit from behind: -1 (never below 0). Leaving resets nothing.</p>'; }
function artBoardCard() { ev('world:art:board:card'); W.dlg = true; scene(null, [['', lnote('THE TEMPO BOARD \u00b7 tonight', artBoardHtml())]], function () { W.dlg = false; }); }
function artBoardIntro() { var h = artH(); if (h.seen || !artHushLive()) { artHushHud(); return; } h.seen = 1; save(); ev('world:art:board:intro'); W.dlg = true; scene(null, ART_HS.board, function () { W.dlg = false; artHushHud(); }); }
/* new Looks (glints; the verbs stay "Look" so the glint pass turns them into cues) */
function artHushAct(a) { var b = beaten('mb_art');
  if (a === 'tboard') { if (!artS().hush || !artH().seen) { scene(null, ART_SC.tboard); return true; } W.dlg = true; scene(null, [['', lnote('THE TEMPO BOARD \u00b7 tonight', artBoardHtml())], ['aoi', b ? 'Nobody keeps her count now.' : 'Off the beat, off to the gym. That\u2019s her whole rule.', { mood: 'neutral' }]], function () { W.dlg = false; }); return true; }
  if (a === 'case') { scene(null, [['', '<p class="dim">Trophy case. Every ribbon says KUROSAWA. The newest are pinned over student ID photos, each with a purple X.</p>']]); return true; }
  if (a === 'acrack') { scene(null, b ? [['', '<p class="dim">A crack in the floor. Dull now. It still runs toward the gym.</p>'], ['aoi', 'He can wake it again. We keep moving.', { mood: 'neutral' }]] : [['', '<p class="dim">A crack in the floor, purple light pulsing on every downbeat.</p>'], ['aoi', 'Like the one in the library. Gouki is cutting these all over the school.', { mood: 'neutral' }]]); return true; }
  if (a === 'seat') { scene(null, b ? [['', '<p class="dim">Reserved. The armband is still on the seat. Nobody ever sat here.</p>']] : [['', '<p class="dim">A lone chair, front row. A council armband on the seat. The crack runs from the kit to its legs.</p>'], ['aoi', 'The crack feeds her, Kazan. Break it, even if it costs a turn.', { mood: 'neutral' }]]); return true; }
  if (a === 'gdpost') { scene(null, [['', '<p class="dim">Mai\u2019s face, two hundred times. Under it, small: GYM. MANDATORY. G.D.</p>'], ['aoi', 'She isn\u2019t only playing for him. She\u2019s printing his invitations.', { mood: 'neutral' }]]); return true; }
  return false; }
/* ---- the west door: sealed outside until opened from Ceramics, then it lands in Ceramics ---- */
function artWestUse() { return artS().e.westOpen ? '' : 'A fire door. No handle on this side: it opens from inside.'; }
function artEnterW() { if (W.fading) return; W.path = []; W.dlg = true; ev('world:dg:enter:art:w'); if (beaten('mb_art')) dgMarkRefill('art'); if (typeof qStep === 'function') qStep('q_mb_art', 1); var er = W.entRet;
  intFade(function () { W.dlg = false; artGo('clay', libLand(ARTG.clay, 'gW')); if (er) W.inRet = er; AU.play('door', { gain: 0.6 }); }); }
function artWestDoor() { var S = artS(), first = !S.e.westOpen; S.e.westOpen = 1; save(); ev('world:art:west:' + (first ? 'open' : 'out')); W.dlg = true;
  var out = function () { intFade(function () { W.dlg = false; var fe = entOf('artwing_w'); if (fe) W.inRet = fe.out.slice(); intExit(); }); };
  if (first) { AU.play('door', { gain: 0.7 }); scene(null, [['', '<p class="dim">Ryo leans on the bar. The fire door bangs open onto the west yard.</p>'], ['aoi', 'Now we can come back in this way.', { mood: 'neutral' }]], out); } else out(); }
/* ---- Mai: E4, the count, the tally card, the nurse's count ---- */
function artMotive() { var L = ART_SC.boss.slice(); if (!artS().hush || !artH().seen) return ART_HS.e4.concat(L); var n = artRollN('lost'), sv = artRollN('saved'), T;
  T = n === 0 ? [['mai', 'Nobody left my beat tonight. {slow}\u2026How?{/slow}', { mood: 'calm' }], ['ryo', 'We stayed off your count.', { mood: 'neutral' }]]
    : [['mai', LIB_NUMW[n] + ' more to the gym tonight. {slow}I counted them in.{/slow}', { mood: 'calm' }], ['ryo', 'You\u2019ll count every one of them back.', { mood: 'angry' }]];
  if (sv >= LIB_HUSH.redrawAt) T.push(['aoi', 'The ones we kept are with us, Kazan.', { mood: 'neutral' }]);
  ev('world:art:motive:' + n + ':' + sv); return ART_HS.e4.concat(L.slice(0, 2), T, L.slice(2)); }
function artPostTally(L) { var h = artS().hush; if (!h || !h.seen) return L; return L.concat([['', lnote('THE TEMPO BOARD \u00b7 the Wing', artTallyHtml())]]); }
function artTallyBase() { return 12 + (SAVE.libTally && SAVE.libTally.lost ? SAVE.libTally.lost.length : 0); }
function artTallyHtml() { var h = artH(), by = function (st) { return ART_ROLL.filter(function (id) { return h.roll[id] === st; }).map(function (id) { return ART_HNM[id]; }); }, sv = by('saved').filter(function (n) { return !(SAVE.sc && SAVE.sc.rdDead && n === ART_HNM[SAVE.sc.rdDead]); }), fr = by('held'), lo = by('lost'), b0 = artTallyBase();
  return (sv.length ? '<p><b>On tempo:</b> ' + sv.join(', ') + '</p>' : '') + (fr.length ? '<p><b>Freed when the drums stopped:</b> ' + fr.join(', ') + '</p>' : '') + (lo.length ? '<p class="lost"><b>Sent to the gym:</b> ' + lo.join(', ') + '</p>' : '<p><b>Sent to the gym:</b> nobody</p>') + (SAVE.sc && SAVE.sc.rdDead === 'ota' ? '<p class="lost"><b>Drained in the nurse\u2019s office:</b> Ota</p>' : '') +
    (h.inv ? '<p class="dim">Gouki\u2019s invitations went out.</p>' : '') + '<p class="dim">Before the Wing: ' + b0 + '. Gone to the gym: ' + (b0 + lo.length) + '.</p>'; }
function artTallyFreeze() { if (SAVE.artTally || !artS().hush || !artS().hush.seen) return; var h = artH(), by = function (st) { return ART_ROLL.filter(function (id) { return h.roll[id] === st; }); };
  SAVE.artTally = { saved: by('saved'), lost: by('lost'), freed: by('held'), inv: h.inv | 0 }; save(); ev('world:art:tally:' + SAVE.artTally.saved.length + ':' + SAVE.artTally.lost.length); artHushHud(); }
function artTallyNurse() { var T = SAVE.artTally; if (!T || !T.lost) return null; var n = T.lost.length; ev('world:art:tally:nurse:' + n);
  return n ? ['aoi', LIB_NUMW[n] + ' more from the Wing. Marched to the gym. We couldn\u2019t stop it.', { mood: 'sad' }] : ['aoi', 'None more from the Wing. Everyone kept off her count.', { mood: 'neutral' }]; }
function artPostLines() { var L = ART_SC.post.slice(); if (!artLostId('aya')) return L; return L.slice(0, -1).concat([['', '<p class="dim">Nobody comes out of the wings. The drum throne behind the kit is empty.</p>']]); }
function artDrawerLine() { return artLostId('riku') ? 'A drawer key on her stick bag. The Print Studio\u2019s flat files.' : 'That\u2019s the drawer key Riku mentioned.'; }
function artPostAya() { var L = ART_SC.postAya.slice(); if (!artLostId('kaede') && !artLostId('riku')) return L; return L.map(function (l) { return l[0] === 'aya' && /^Kaede and Riku ran/.test(l[1] || '') ? ['aya', 'The others ran. I didn\u2019t know where to go.', l[2]] : l; }); }
/* ---- later: empty spots, quests, the Kitsune BOY row ---- */
var ART_HALL = { c1a: ['riku', 'Riku\u2019s desk in Class 1-A is empty. Ink on the chair.'], c1b: ['kaede', 'Kaede\u2019s seat in Class 1-B is empty. Clay dust on the desk.'], cmus: ['aya', 'The Music Room is quiet. Aya\u2019s practice pad is face down.'] };
function artHallGone(rid) { if (!beaten('mb_art') || !SAVE.artTally) return; var T = SAVE.artTally, L = [], h = artH(); h.hall = h.hall || {}; if (h.hall[rid]) return;
  if (ART_HALL[rid] && artLostId(ART_HALL[rid][0])) L.push(ART_HALL[rid][1]); if (rid === 'cmus' && artLostId('art_stu')) L.push('Kaito\u2019s spot by the piano is empty. His sketchbook is still on the bench.');
  if (!L.length) return; h.hall[rid] = 1; save(); ev('world:art:hall:gone:' + rid); setTimeout(function () { if (W.dlg || W.cut || !W.inside || W.inside.id !== rid) { h.hall[rid] = 0; save(); return; } W.dlg = true; scene(null, [['', '<p class="dim">' + L.join(' ') + '</p>']], function () { W.dlg = false; }); }, 700); }
function artQGone(id) { if (!((id === 'sq_aya' && artLostId('aya')) || (id === 'sq_riku' && artLostId('riku')))) return false; var st = 0; try { st = typeof sqState === 'function' ? sqState(id).st | 0 : 0; } catch (e) { st = 0; } return st < 2; } /* never taken: the journal says missed */
function artNurseLine(tok) { if (tok === '@arttally') return artTallyNurse(); var n = ['kaede', 'riku', 'aya'].filter(function (id) { return !artLostId(id); }).length;
  return ['nurse', n === 3 ? 'Three more of them, safe. Is anyone hurt?' : n === 2 ? 'Two more of them, safe. Is anyone hurt?' : n === 1 ? 'One more of them, safe. Is anyone hurt?' : 'You came back alone? Is anyone hurt?', { mood: 'neutral' }]; }
function artQWho(id) { return id === 'sq_aya' ? 'Aya' : 'Riku'; }
function artKaitoMet() { var h = artS().hush; return !!(h && h.roll && (h.roll.art_stu === 'saved' || (h.def && h.def.e2))) || beaten('mb_art'); }
/* stakes lines (all spoken lines <= 16 words; Ryo serious) */
var ART_HS = {
  ask_dim: { e2: 'Let it run: the press keeps printing Gouki\u2019s invitations, Mai gets +2 HP, and Fujii Kaito carries them to the gym. He is gone for good. The patrol here leaves. Stop the press: you get a Mark, and a fight. Win and Kaito is safe.',
    e3: 'Stay hidden: Daichi has a purple X on his hand. Free Kaede\u2019s mural before the next Walk-Out and he is safe. If the Walk-Out comes first, he is gone. Step in: you get a Mark, and a fight. Win and he is safe now.' },
  board: [['', lnote('THE TEMPO BOARD \u00b7 Wing rules', '<p>Keep tempo.</p><p>Fall off the beat and you get a mark. <b>Three marks: a name is called, and marches to the gym.</b></p><p class="sig">K. Mai, Drumline Captain. By order of the Council.</p>')],
    ['aoi', 'Every fight we start in the open is a mark on you.', { mood: 'neutral' }], ['ryo', 'And at three?', { mood: 'neutral' }], ['aoi', 'Somebody on that board walks to the gym. Not us. Them.', { mood: 'sad' }],
    ['@tip', 'arthush', { t: 'Keep tempo', h: '<p>A drummer who sees you costs a <b>Mark</b> if you don\u2019t win the fight in <b>Round 1</b>, or if you run out of the room after being seen. Leaving never wipes a Mark. Win a fight you start from behind to remove one (never below 0). At <b>3 Marks</b>, a student on the Tempo Board is marched to Gouki for good, unless you step in.</p><p>Mai\u2019s <b>downbeat</b> freezes the patrols: cross on the beat. Tap MARKS to see the board.</p>' }]],
  e1: [['', '<p class="dim">A drumline boy raps time on the bench rail. A first-year stands beside him, eyes down.</p>'], ['drum', 'Watanabe. Off tempo. Captain sends you to the gym.', { mood: 'angry' }],
    ['aoi', 'A crack under that bench. Like the one in the library. Gouki is cutting them everywhere.', { mood: 'neutral' }], ['aoi', 'They\u2019re walking him out the front doors. Get between them, or let them pass.', { mood: 'sad' }],
    ['@tip', 'artwalk', { t: 'Walk-Out', h: '<p>Walk into them to step in: you get a <b>Mark</b>, and a fight. Win and Iori is safe. Lose or run and he is <b>gone for good</b>. The patrol in this room leaves.</p>' }]],
  e1_stop: [['ryo', 'He\u2019s not going anywhere with you.', { hype: 1, mood: 'angry' }], ['drum', 'Off the beat, Kazan. That\u2019s a mark.', { mood: 'neutral' }]],
  e1_obey: [['', '<p class="dim">The front doors swing shut behind them. The drumbeat in the walls never misses.</p>'], ['aoi', 'He\u2019s gone, Ryo. That\u2019s what her board is for.', { mood: 'sad' }], ['ryo', '{slow}I watched it happen.{/slow}', { mood: 'neutral' }]],
  e1_win: [['', '<p class="dim">The drumline boy stumbles out the front doors alone.</p>'], ['iori', 'I\u2026 I missed one beat. That\u2019s all I did.', { mood: 'sad' }], ['ryo', 'Go to the nurse. South end. Don\u2019t stop.', { mood: 'neutral' }]],
  e2: [['', '<p class="dim">Every sheet off the press is Mai\u2019s face. The overseer holds one up and tears it.</p>'], ['ovs', 'Crooked. Again. Captain wants them perfect for Daimon.', { mood: 'angry' }],
    ['ovs', 'Fujii. You carry the stack to the gym when it\u2019s done.', { mood: 'neutral' }], ['art_stu', '{quiet}\u2026Okay.{/quiet}', { mood: 'sad' }], ['aoi', 'Gouki\u2019s invitations. And Kaito walks them in himself.', { mood: 'sad' }]],
  e2_f: [['ryo', 'Shut it off. He\u2019s not carrying anything.', { hype: 1, mood: 'angry' }], ['ovs', 'Then you\u2019re off tempo too, Kazan.', { mood: 'neutral' }]],
  e2_obey: [['', '<p class="dim">The press thumps on. Kaito lifts the stack and follows the overseer out.</p>'], ['aoi', 'That stack goes to the gym. So does Kaito.', { mood: 'sad' }], ['ryo', '{slow}I let him.{/slow}', { mood: 'neutral' }]],
  e2_win: [['', '<p class="dim">The press jams. The last sheets smear into purple mud.</p>'], ['art_stu', 'You stopped it. I\u2019m\u2026 I\u2019m going. Thank you.', { mood: 'neutral' }], ['aoi', 'She isn\u2019t only playing for him. She\u2019s printing his invitations.', { mood: 'neutral' }]],
  e3: [['', '<p class="dim">A boy crouches by the glaze table. A drumline boy dips a brush in purple glaze.</p>'], ['', '<p class="dim">He paints an X on the back of the boy\u2019s hand. Slow. Neat.</p>'],
    ['drum', 'Hayashi. You go on the next walk-out.', { mood: 'neutral' }], ['aoi', '{quiet}Kaede\u2019s mural breaks that mark. If we free her first, he\u2019s safe.{/quiet}', { mood: 'neutral' }]],
  e3_f: [['ryo', 'Put the brush down.', { hype: 1, mood: 'angry' }], ['drum', 'You want the X instead, Kazan?', { mood: 'neutral' }]],
  e3_obey: [['', '<p class="dim">The drumline boy leaves by the east door, humming the count.</p>'], ['aoi', 'Quietly now. Kaede\u2019s mural, before anything calls three.', { mood: 'neutral' }]],
  e3_win: [['', '<p class="dim">The brush clatters away. The purple X smears off Daichi\u2019s hand.</p>'], ['daichi', 'I can go? I can actually go?', { mood: 'neutral' }], ['ryo', 'Nurse\u2019s office. Now.', { mood: 'neutral' }]],
  mark_break: [['', '<p class="dim">The purple X on Daichi\u2019s hand fades to nothing. He stands up, shaking.</p>'], ['aoi', 'The mark broke with her mural. Daichi\u2019s off the list.', { mood: 'neutral' }]],
  e4: [['aoi', 'There\u2019s an armband on the front-row seat. Council issue.', { mood: 'neutral' }], ['ryo', 'Daimon\u2019s seat. She\u2019s playing for him.', { mood: 'neutral' }], ['mai', 'Shh. He said he\u2019d come and listen.', { mood: 'calm' }]],
  wall_lost: [['', '<p class="dim">Down the hall, the Wall of Sound stutters and falls silent.</p>'], ['aoi', 'The Wall\u2019s down. Not the way we wanted.', { mood: 'sad' }]],
  haul_none: [['', '<p class="dim">The speakers crackle. <b>\u201cNo names left on the board.\u201d</b> Then, quieter: <b>\u201cFind the noise.\u201d</b></p>'], ['aoi', 'Nobody left for them to march. Now they hunt us.', { mood: 'neutral' }]],
  haul_stop: [['ryo', 'Let go of them.', { hype: 1, mood: 'angry' }], ['drum', 'Name was called, Kazan. Off the beat, off to the gym.', { mood: 'neutral' }]],
  haul_won: [['', '<p class="dim">The drumline boys scatter. {name} is shaking, but still here.</p>'], ['aoi', '{name}, stay put. Nobody\u2019s marching you anywhere.', { mood: 'neutral' }]] };
/*ARTHUSH_END*/
function artPortMark() { var S = artS(); S.e.port = 1; save(); }
function artPortAsk(onNo) { W.path = []; ev('world:art:port:ask'); dialog('<p class="dim">The Wing has gone quiet. Go directly to the nurse\u2019s office?</p>', [['Yes, go to the nurse', function () { artPortMark(); ev('world:art:port:yes'); artPortNurse(); }, 'hot'], ['No, keep walking', function () { artPortMark(); W.dlg = false; ev('world:art:port:no'); if (onNo) onNo(); }]]); }
function artPortNurse() { ev('world:art:port'); dgMarkRefill('art'); /* v5.3 #11 */ W.dlg = true; fadeBlack(function () { if (typeof artLeave === 'function') artLeave(); else intExit(true); var D = INT.room, b = D.spots.find(function (q) { return q.id === 'board'; }); roomIn({ restore: 1, at: [b.at[0] + 40, b.at[1], 2] }); W.inRet = nurseAt(); W.dlg = false; save(); }, function () { ev('world:art:port:in'); }); }
function artExitPort() { var goOut = function () { W.dlg = true; ev('world:art:out'); intFade(function () { W.dlg = false; intExit(); }); }, S = artS();
  if (!S.e.clue) { S.e.clue = 1; save(); ev('world:art:clue'); scene(null, ART_SC.clue, function () {
    if (typeof qOn === 'function' && qOn() && SAVE.qa === 'q_mb_art' && typeof qBeat === 'function') qBeat('mb_art');
    scene(null, ART_SC.port, function () { artPortAsk(goOut); }); }); }
  else artPortAsk(goOut); }
function artArrive(k) { var S = artS(), b = beaten('mb_art'); if (artHide(k)) { S.e.hallbArm = 1; save(); ev('world:art:hallb:arm'); return; } /* v4.45 t1042u: wait until Ryo reaches the bench side */ if (k === 'band' && !S.f.band_ev && !S.e.band) { S.e.band = 1; save(); libPend(function () { scene(null, [['', '<p class="dim">Drums somewhere ahead. Two drummers stand over a girl at the kit.</p>']]); }); return; } if ((k === 'stage' && !b) || k === 'band') return; /* v4.37c (Ernest): no fight on room entry: walk up first (artFrame) */ if (S.e[k]) return; S.e[k] = 1; save(); var L = ART_SC['in_' + k], after = null; if (!L) return;
  if (k === 'lobby') after = function () { helpTip('artdg', { t: 'The Art & Music Wing', h: '<p>No keys here. A <b>Wall of Sound</b> seals the Music Hall.</p><p>Free the three studio students: tap their <b>mural</b> and play the beat back. The Kiln Lounge is a <b>safe room</b>.</p>' }); };
  libPend(function () { scene(null, L, after); }); }
function artFightScene() { var N = W.libN || {}, r = W.ryo, tor = [N.ad1, N.ad2].filter(Boolean); ev('world:art:ev:band_ev');
  var foe = tor.sort(function (a, b) { return Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y); })[0];
  scriptedFight({ key: 'band_ev', lines: ART_SC.band, grp: ['drum', 'drum'], foe: foe, focus: [N.aya].concat(tor).filter(Boolean), ctx: { dg: 'art', dgk: 'band_ev', dgm: W.inside.id, artev: 'band_ev' } }); }
function artBack(win, st) { if (typeof artStakeBack === 'function' && artStakeBack(win, st)) return; /* sun3-dread-art */ var c = st && st.ctx; if (!c || !c.artev || !win || st.escaped) return; var S = artS(); /* v4.70 Hold #5: each scripted win plays ONLY its own beat */
  if (c.artev === 'band_ev') { S.f.band_ev = 1; save(); ev('world:art:back:band_ev'); libPend(function () { artRegrid(artRoom());
    ['ad1', 'ad2'].forEach(function (id) { var s = W.libN && W.libN[id]; if (s) { s.el.classList.add('out'); setTimeout(function () { s.el.remove(); }, 600); } }); scene(null, ART_SC.band2); }); return; }
  if (c.artev === 'hallb') { ev('world:art:back:hallb'); libPend(function () { scene(null, ART_SC.hallb2); }); } }
function artBoss() { if (beaten('mb_art') || W._artBossPend) { ev('world:art:boss:dup'); return; } W._artBossPend = 1; var S = artS(), first = !S.e.stage, m = MINIS.find(function (q) { return q.id === 'mb_art'; }); W.path = []; W.ryo.v = 0; ev('world:art:boss:auto:' + (first ? 1 : 0)); if (first) { S.e.stage = 1; save(); }
  libPend(function () { W._artBossPend = 0; if (beaten('mb_art') || artRoom() !== 'stage') return; var go = function () { if (beaten('mb_art') || artRoom() !== 'stage') return; W.bossCamHold = 1; if (typeof libBossCam === 'function') libBossCam(); miniDialog(m, { base: 1, away: function () { W.bossCamHold = 0; if (typeof libBossCamOff === 'function') libBossCamOff(); if (artRoom() === 'stage' && !beaten('mb_art')) artDoor('gS'); } }); }; if (first) bossEnt('mb_art', typeof artMotive === 'function' ? artMotive() : ART_SC.boss, go); else go(); }); }
/* after the Mai fight (from back(), before her relay scene + the 3-way decision): the drums stop, she drops to her knees */
function artPost(done) { W.dlg = true; AU.play('shatter', { gain: 0.8 }); wSparks(); ev('world:art:post');
  if (artRoom() === 'stage') { var o = W.libN && W.libN.mai, a = lw(ARTG.stage, ARTP.stage[0].at); if (o && o.el) o.el.remove(); var s = celKneel('mai', 0, 'lkneel'); if (s) { s.x = a[0]; s.y = a[1]; place(s, 0); W.libN.mai = s; ev('world:art:kneel'); } }
  var fin = function () { var S = artS(); S.f.ref = 1; save(); if (typeof artTallyFreeze === 'function') artTallyFreeze(); W.dlg = false; if (done) done(); };
  var afterAya = function () { W.busy = false; var key = function (next) { var S = artS(); if (!S.e.drawerKey && beaten('mb_art') && artPhonesStill()) { S.e.drawerKey = 1; save(); ev('world:art:drawerkey'); scene(null, [['aoi', typeof artDrawerLine === 'function' ? artDrawerLine() : 'That\u2019s the drawer key Riku mentioned.', { mood: 'neutral' }]], next); } else next(); }; key(function () { scene(null, typeof artPostTally === 'function' ? artPostTally(ART_SC.postEnd) : ART_SC.postEnd, fin); }); };
  scene(null, typeof artPostLines === 'function' ? artPostLines() : ART_SC.post, function () { W.dlg = true; W.busy = true; if (typeof artLostId === 'function' && artLostId('aya')) { afterAya(); return; } /* sun3-dread-art: Aya was marched off */ artAyaIn(function () { W.busy = false; scene(null, typeof artPostAya === 'function' ? artPostAya() : ART_SC.postAya, function () { W.dlg = true; W.busy = true; artAyaOut(afterAya); }); }); }); }
/* v4.41: Aya (freed, her cel walk + run sheets) walks in from the stage's left edge to stand beside Ryo + Aoi, then runs back out left */
function artAyaIn(cb) { var r = W.ryo, R = ARTG.stage, e = lw(R, [0, 0])[0] - 40, s = intSprite('ayaf_map', SPH, 'lnpc'); s.el.classList.add('aya-cin'); s.x = e; s.y = r.y + 8; place(s, 0); W.artAya = s; ev('world:art:aya:in');
  var tx = Math.max(e + 60, r.x - 72); actTo(s, tx, r.y + 8, 120, function () { waddle(s, 0, 0); ev('world:art:aya:there'); setTimeout(cb, 250); }); }
function artAyaOut(cb0) { var s = W.artAya, cbd = 0, cb = function () { if (!cbd) { cbd = 1; cb0(); } }; if (!s) { cb(); return; } ev('world:art:aya:run'); var e = lw(ARTG.stage, [0, 0])[0] - 60;
  actTo(s, e, s.y, 155, function () { s.gone = 1; if (s.el) s.el.remove(); W.artAya = null; ev('world:art:aya:gone'); cb(); }); setTimeout(function () { if (W.artAya === s) { s.actT++; if (s.el) s.el.remove(); W.artAya = null; cb(); } }, 6000); }
/* every frame inside the wing (from dgFrame): pending scenes, the freed students wandering their studio */
function artNear(k, id, R0) { var n = (ARTP[k] || []).find(function (q) { return q.id === id; }), r = W.ryo; if (!n) return false; var a = lw(ARTG[k], n.at), d = Math.hypot(r.x - a[0], r.y - a[1]); return evArm(id, d, R0) && d < R0 && artOnCam(a[0], a[1]); }
function artOnCam(x, y) { var S = W.S || 1, cw = W.vw / S, ch = W.vh / S; return x > W.cam.x + 20 && x < W.cam.x + cw - 20 && y > W.cam.y + 40 && y < W.cam.y + ch - 20; }
function artTrig() { var k = artRoom(); if (!k || W.dlg || W.dgFight || W.runUp || W.pan || W.artFT || !W.on || !tagsLive() || W.cool > 0.6) return; var S = artS();
  if (typeof artHushTrig === 'function' && artHushTrig(k)) return;
  if (k === 'hall' && S.e.hallbArm && !S.e.hallb && artHide('hall')) { var bench = lw(ARTG.hall, [335, 498]); /* lower-left bench pocket only \u2014 west/east doorways do not count */ if (W.ryo.x < bench[0] + 220 && W.ryo.y > bench[1] - 140 && Math.hypot(W.ryo.x - bench[0], W.ryo.y - bench[1]) < 260) { S.e.hallbArm = 0; save(); W.artFT = 1; setTimeout(function () { W.artFT = 0; }, 8000); artBondScene(); return; } }
  if (k === 'band' && !S.f.band_ev && artNear('band', 'aya', 300)) { evDisarm('aya'); W.artFT = 1; setTimeout(function () { W.artFT = 0; }, 4000); artFightScene(); return; }
  if (k === 'stage' && !beaten('mb_art') && artNear('stage', 'mai', 250)) { evDisarm('mai'); artBoss(); } }
function artFrame(dt) { if (!artRoom()) return; if (typeof artHushFrame === 'function' && artHushFrame(dt)) return; if (!W.libPend) artTrig(); (W.artW || []).forEach(function (w) { var s = w.s; if (!s.el || !s.el.parentNode) return; var mv = 0;
    if (!w.to) { w.wait -= dt || 0.016; if (w.wait <= 0) { var a = Math.random() * 6.283, d = 40 + Math.random() * 120, tx = w.hx + Math.cos(a) * d, ty = w.hy + Math.sin(a) * d * 0.6; if (okAt(tx, ty)) w.to = [tx, ty]; else if (!okAt(s.x, s.y) && okAt(w.hx, w.hy)) w.to = [w.hx, w.hy]; else w.wait = 0.5; } }
    else { var dx = w.to[0] - s.x, dy = w.to[1] - s.y, dd = Math.hypot(dx, dy), st = 34 * (dt || 0.016); if (dd < 2) { w.to = null; w.wait = 1.5 + Math.random() * 2.5; } else { var nx = s.x + dx / dd * Math.min(st, dd), ny = s.y + dy / dd * Math.min(st, dd); if (okAt(nx, ny) || !okAt(s.x, s.y)) { s.x = nx; s.y = ny; mv = Math.min(st, dd); s.flip = dx < 0; w.fa = Math.atan2(dy, dx); } else w.to = null; } } /* v4.38 (stuck at the paint-jar counter after a fight): a student left inside a blocked spot may walk out of it */
    waddle(s, mv, w.fa != null ? w.fa : Math.PI / 2); if (!w.seen && mv) { w.seen = 1; ev('world:art:roam:' + w.id); } });
  if (!tagsLive() || W.cool > 0.6 && !W.libPend) return; if (W.libPend) { var p = W.libPend; W.libPend = null; p(); } }
function artTags(id, D) { var k = D.art, R = ARTG[k], S = artS(), out = [], b = beaten('mb_art');
  D.spots.forEach(function (s) { if (TRANS[s.id] || s.id === 'exit') return;
    if (s.id === 'search') { if (!b || gearGate('phones') || !gearOpen('phones') || Math.hypot(W.ryo.x - s.at[0], W.ryo.y - s.at[1]) > 110) return; out.push({ key: id + ':search', lab: 'Search', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: 70, cls: ' srch', obj: s.r, act: { int: 'search', face: s.face, id: 'int:search' } }); return; }
    if (s.id === 'clue' && (!b || (artS().e && artS().e.clue))) return; if (/^kit/.test(s.id) && artKitDone(s.id)) return; if (ART_MUR[s.id] && S.mur[s.id]) return; if (ART_MUR[s.id] && typeof artLostId === 'function' && artLostId(ART_MUR[s.id].who)) return; if (s.id === 'sketch' && S.e.sketch) return;
    out.push({ key: id + ':' + s.id, lab: s.vm ? (s.vm === 'soda' ? 'Get drink' : 'Get food') : ART_MUR[s.id] ? 'Play' : s.id === 'sketch' ? 'Draw' : 'Look', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: s.vm ? TAG_R.vm : LIB_OBJ_R, vm: !!s.vm, obj: s.r, act: { int: s.id, face: s.face, id: 'int:' + s.id } }); });
  (ARTP[k] || []).forEach(function (n) { if (!n.talk || !artShow(k, n.id)) return; if (n.id === 'mai' && !b) return; var w = (W.artW || []).find(function (q) { return q.id === n.id; }), a = w ? [w.s.x, w.s.y] : lw(R, n.at), t = w ? [w.s.x, w.s.y + 40] : lw(R, n.talk);
    out.push({ key: id + ':n:' + n.id, lab: 'Talk', x: a[0], y: a[1] - SPH * 1.05 - 4, below: false, ax: t[0], ay: t[1], R: 110, cls: '', fn: function () { artNpc(k, n.id); } }); });
  if (typeof sqArtDrumTag === 'function') sqArtDrumTag(out, k); return out; }
function artSig() { var k = artRoom(); if (!k) return ''; var S = artS(), se = INT[W.inside.id].spots.find(function (q) { return q.id === 'search'; }), w = (W.artW || []).map(function (q) { return Math.round(q.s.x / 60) + '.' + Math.round(q.s.y / 60); }).join(',');
  return ':art' + artMurN() + (S.f.band_ev ? 1 : 0) + (beaten('mb_art') ? 1 : 0) + (S.stood ? 1 : 0) + (S.e.sketch ? 1 : 0) + Object.keys(S.kit).join('') + w + (se && beaten('mb_art') && gearOpen('phones') && Math.hypot(W.ryo.x - se.at[0], W.ryo.y - se.at[1]) < 110 ? 's' : ''); }
function artAct(a) { var k = artRoom(); if (!k) return; if (ARTG[k].doors[a]) { artDoor(a); return; } if (typeof artHushAct === 'function' && artHushAct(a)) return;
  if (a === 'search') { if (!gearOpen('phones') || gearGate('phones')) { if (typeof comment === 'function') comment([['ryo', 'It\u2019s empty.', { mood: 'neutral' }]]); else toast('It\u2019s empty.'); return; } gearTry('phones', 'flat-file drawer in the Print Studio'); return; }
  if (/^v_/.test(a)) { artVend(a.slice(2)); return; } if (/^kit/.test(a)) { artKit(a); return; }
  if (ART_MUR[a]) { artMural(a); return; } if (a === 'sketch') { artSketch(); return; }
  if (a === 'tboard') { scene(null, ART_SC.tboard); return; } if (a === 'clue') { var S = artS(); if (S.e.clue) return; S.e.clue = 1; save(); ev('world:art:clue'); scene(null, ART_SC.clue, function () {
    /* v4.45 t1043u / v4.46 t1051u: always offer nurse travel after Mai (also offered on Wing exit). */
    if (!beaten('mb_art')) return; if (typeof qOn === 'function' && qOn() && SAVE.qa === 'q_mb_art' && typeof qBeat === 'function') qBeat('mb_art');
    else if (SAVE.qs && SAVE.qa === 'q_mb_art') { SAVE.qs.q_mb_art = Math.max(SAVE.qs.q_mb_art | 0, 3); save(); }
    if (!artS().e.port) scene(null, ART_SC.port, function () { artPortAsk(); }); }); return; } if (typeof sayKey === 'function' && SAY.art[a]) sayKey('art', a); else if (typeof comment === 'function') comment(SAY.art.nothing); else toast(ART_LOOK[a] || 'Nothing useful.'); }
var ART_LOOK = { 'case': 'Trophy case. Every ribbon says KUROSAWA. The newest ones are smudged purple.' };
/* the safe room's art twist: Ryo and Aoi draw each other on the sketch wall (once; bond XP) */
var ART_SKETCH_XP = 3;
function artSketch() { var S = artS(); if (S.e.sketch || W.artSketchMem) return; W.dlg = true; W.artSketchMem = 1; ev('world:art:sketch');
  scene(null, ART_SC.sketch, function () { W.dlg = false; var g = STORY && STORY.bondGain ? STORY.bondGain(SAVE, ART_SKETCH_XP, 'banter') : null; ev('world:art:banter:' + (g ? ART_SKETCH_XP : 0)); if (g) { S.e.sketch = 1; save(); bxpPop(ART_SKETCH_XP, g.up); } else { W.artSketchMem = 0; } hud(); }); }
/* ---------- the Tempo Mural: watch the beat, tap it back on the beat (3 rounds: 3, 4, 5 beats) ---------- */
var TEMPO = { bpm: 100, rounds: [3, 4, 5], win: 0.22, early: 1.0 }; /* v6.5.42 pt2905u: on beat = from the previous beat (early 1.0 beat) up to +0.22 beat late (was |off| < 0.22) */
function tempoMs() { return root.FFF_TEMPO_MS || Math.round(60000 / TEMPO.bpm); }
function artMural(id) { var M = ART_MUR[id], S = artS(); if (S.mur[id]) return; W.dlg = true; W.path = []; ev('world:art:mural:open:' + id);
  scene(null, ART_SC['pre_' + id], function () { artTempo(id, function (ok) { if (!ok) { W.dlg = false; ev('world:art:mural:quit:' + id); return; } artFree(id); }); }); }
function artTempo(id, done) { var tpBad = 0, tpRb = 0; /* v6.5.24: a 'Good!' in a round that clears spoils the perfect run; retried rounds don't count */ var M = ART_MUR[id], o = document.createElement('div'), ri = 0, seq = [], pos = 0, t0 = 0, busy = true, ms = tempoMs(), timers = [];
  o.id = 'tempo'; o.className = 'on t-' + id; o.innerHTML = '<div class="tpb"><b>' + M.n + '</b><span class="tpr"></span></div><div class="tpm">Watch the beat\u2026</div><div class="tpp">' + M.pads.map(function (p, i) { return '<button type="button" class="tpad" data-i="' + i + '" style="--pc:' + p[1] + '"><span>' + p[0] + '</span></button>'; }).join('') + '</div><div class="tpbeat"></div><button type="button" class="tpq">Stop</button>';
  ($('#world') || document.body).appendChild(o); var msg = o.querySelector('.tpm'), pads = o.querySelectorAll('.tpad'), beatE = o.querySelector('.tpbeat');
  function T(f, d) { timers.push(setTimeout(f, d)); } function clear() { timers.forEach(clearTimeout); timers = []; }
  function snd(i) { if (id === 'm_band' && i === 3) AU.play('taiko', { gain: 0.5 }); else AU.play('tap', { gain: 0.7, rate: [0.8, 1.0, 1.2, 1.45][i] }); }
  function flash(i, cls) { var p = pads[i]; p.classList.add(cls || 'lit'); setTimeout(function () { p.classList.remove(cls || 'lit'); }, Math.min(260, ms * 0.45)); }
  function pulse() { beatE.classList.remove('go'); void beatE.offsetWidth; beatE.classList.add('go'); }
  function round() { busy = true; pos = 0; tpRb = 0; var n = TEMPO.rounds[ri]; if (!seq.length || seq.length !== n) { seq = []; for (var i = 0; i < n; i++) seq.push(Math.floor(Math.random() * 4)); } W.tempoSeq = seq.slice();
    o.querySelector('.tpr').textContent = 'Round ' + (ri + 1) + '/' + TEMPO.rounds.length; msg.textContent = 'Watch the beat\u2026'; o.classList.remove('your'); ev('world:art:tempo:round:' + id + ':' + (ri + 1) + ':' + seq.join(''));
    seq.forEach(function (p, k) { T(function () { pulse(); flash(p); snd(p); }, ms * (k + 1)); });
    T(function () { busy = false; o.classList.add('your'); msg.textContent = 'Your turn: tap it back on the beat.'; t0 = performance.now(); pulse(); ev('world:art:tempo:your:' + id); }, ms * (n + 1)); }
  function tap(i) { if (busy) return; snd(i); var want = seq[pos], now = performance.now(), beatAt = t0 + ms * (pos + 1), off = (now - beatAt) / ms, onB = off > -TEMPO.early && off < TEMPO.win; W.tempoLast = { off: Math.round(now - beatAt), on: onB ? 1 : 0, pos: pos };
    if (i !== want) { flash(i, 'bad'); busy = true; msg.textContent = 'Off the beat. Again!'; ev('world:art:tempo:miss:' + id); T(round, ms * 2); return; }
    if (!onB) tpRb = 1; flash(i); msg.textContent = onB ? 'On beat!' : 'Good!'; ev('world:art:tempo:hit:' + id + ':' + (onB ? 'beat' : 'ok')); pos++;
    if (pos >= seq.length) { if (tpRb) tpBad = 1; busy = true; ri++; seq = []; if (ri >= TEMPO.rounds.length) { msg.textContent = 'The mural is finished!'; AU.play('buff', { gain: 0.6 }); var Stp = artS(); Stp.tp = Stp.tp || {}; Stp.tp[id] = tpBad ? 0 : 1; save(); ev('world:art:tempo:perfect:' + id + ':' + Stp.tp[id]); ev('world:art:tempo:done:' + id); T(function () { o.remove(); done(true); }, ms * 2); } else { msg.textContent = 'Round clear!'; T(round, ms * 2); } } }
  pads.forEach(function (p) { p.addEventListener('pointerdown', function (e) { e.preventDefault(); tap(+p.dataset.i); }); });
  o.querySelector('.tpq').addEventListener('click', function () { clear(); o.remove(); done(false); });
  W.tempoTap = tap; T(round, 400); }
function artPhonesStill() { return !gearGate('phones') && gearOpen('phones'); } /* drawer actually glows after Mai */
function artFreeLines(who) { var L = (ART_SC['free_' + who] || []).slice(); if (who === 'riku' && !artPhonesHint()) L = L.filter(function (q) { return q[0] !== 'riku' || (q[1] || '').indexOf('drawer') < 0; }); return L; }
function artTalkLines(id) { var L = (ART_SC['talk_' + id] || []).slice(); if (id === 'riku' && !artPhonesHint()) L = L.filter(function (q) { return (q[1] || '').indexOf('drawer') < 0; }); return L; }
function artFree(id) { var M = ART_MUR[id], S = artS(); S.mur[id] = 1; save(); var n = artMurN(); ev('world:art:free:' + M.who + ':' + n); if (typeof artFreed === 'function') artFreed(M.who); AU.play('shatter', { gain: 0.5 }); wSparks();
  var s = W.libN && W.libN[M.who]; if (s && s.el) { s.el.classList.add('out'); setTimeout(function () { s.el.remove(); }, 500); }
  scene(null, artFreeLines(M.who), function () { W.dlg = false; artPop(); if (n >= 3) { if (typeof qStep === 'function') qStep('q_mb_art', 2); scene(null, ART_SC.wall); } else if (typeof comment === 'function') comment(sayFill(SAY.hint.wall_n, { n: n })); else toast('Freed ' + n + '/3. The Wall of Sound weakens.'); }); }
function artNpc(k, id) { ev('world:art:npc:' + id); if (id === 'mai') { var S = artS(); scene(null, ART_SC.mai2); return; } /* v4.37c: knocked out, she does not answer */
  var M = Object.keys(ART_MUR).find(function (m) { return ART_MUR[m].who === id; }); if (M && !artS().mur[M]) { scene(null, ART_SC['loop_' + id]); return; } scene(null, artTalkLines(id)); }
/* safe-room vending (3 per machine) and the first-aid kit, the same rules as the library's */
function artVmLeft(id) { var n = artS().vm[id]; return n == null ? LIB_VM : n; }
function artVend(id) { var R = ARTG.kiln, v = (R.vend || []).find(function (q) { return q[0] === id; }), n = artVmLeft(id); if (!v) return; ev('world:art:vend:' + id + ':' + n);
  if (v[1] === 'soda') { var c = SODA.cost; dialog('<b>Soda machine</b><p><strong>Soda</strong> (surprise flavour) \u00b7 \u00a5' + c + '.</p><p class="vst"><span>In this machine: <b>' + (n ? n + ' left' : 'SOLD OUT') + '</b></span><span>Your yen: <b>\u00a5' + SAVE.items + '</b></span></p>',
    [['Not now', null], [n ? (SAVE.items < c ? 'Buy \u00b7 need \u00a5' + c : 'Buy \u00a5' + c) : 'Sold out', function () { var S = artS(), m = artVmLeft(id); if (!m || SAVE.items < c) return; S.vm[id] = m - 1; SAVE.items -= c; SAVE.soda.ramune = (SAVE.soda.ramune | 0) + 1; save(); hud(); bumpItems(); AU.play('place'); vendFx(); artVmPaint(); toast('A soda in your bag (' + sodaN() + ').'); ev('world:art:soda:' + id + ':' + S.vm[id]); if (typeof artRestUse === 'function') artRestUse('vend'); }, 'hot buy', !n || SAVE.items < c]]); return; }
  var c2 = FOOD.cost, h = Math.ceil(MAXHP * FOOD.pct);
  dialog('<b>Food machine</b><p>\u00a5' + c2 + ' each, eaten on the spot: <b>+' + h + ' HP</b>. ' + (n ? n + ' left.' : '<b>SOLD OUT</b>') + ' Your yen: <b>\u00a5' + SAVE.items + '</b>.</p>',
    [['Not now', null]].concat(Object.keys(FOODS).map(function (f) { return [FOODS[f].ic + ' ' + FOODS[f].n, function () { var S = artS(), m = artVmLeft(id), h0 = SAVE.hp; if (!m || SAVE.items < c2 || SAVE.hp >= MAXHP) return; S.vm[id] = m - 1; SAVE.items -= c2; SAVE.hp = Math.min(MAXHP, SAVE.hp + h); save(); hud(); bumpItems(); artVmPaint(); eatFx(FOODS[f].ic, FOODS[f].n, h0); ev('world:food:eat:' + f + ':' + S.vm[id]); if (typeof artRestUse === 'function') artRestUse('vend'); }, 'hot food', !n || SAVE.items < c2 || SAVE.hp >= MAXHP]; }))); }
function artVmPaint() { document.querySelectorAll('#wisp .wvend[data-lv]').forEach(function (e) { e.classList.toggle('empty', !artVmLeft(e.dataset.lv)); }); }
function artKitDone(id) { var g = artS().kit[id]; return g != null && !g.length; }
function artKit(id) { var R = ARTG.kiln, S = artS(), left = S.kit[id] || R.kit.give.slice(), got = [];
  while (left.length && SAVE.heal.length < hSlots()) { var it = left.shift(); SAVE.heal.push(it); got.push(it); } S.kit[id] = left; save(); hud(); ev('world:art:kit:' + got.join(',') + ':' + left.length);
  if (!got.length) { toast('Your bag is full (' + hSlots() + ' health items). The kit will keep.'); return; }
  AU.play('place'); toast('First-aid kit: ' + got.map(function (q) { return HITEM[q].ic + ' ' + HITEM[q].n; }).join(', ') + '.'); if (!left.length && W.libKit) { var e = W.libKit.el; e.classList.add('out'); setTimeout(function () { e.remove(); }, 500); } }
/* the Map tab inside the wing */
function artMap() { var S = artS(), cur = artRoom(), h = '<div class="pmap lmap"><svg viewBox="-0.15 -0.1 3.7 3.0" preserveAspectRatio="xMidYMid meet" aria-label="Art and Music Wing floor plan">';
  Object.keys(ARTG).forEach(function (k) { var R = ARTG[k], p = R.plan, seen = S.v[k], x = p[0], y = p[1], w = p[2] - p[0], hh = p[3] - p[1];
    h += '<rect class="' + (seen ? 'seen' : 'unk') + (R.safe ? ' safe' : '') + (k === cur ? ' cur' : '') + (k === 'stage' ? ' boss' : '') + '" x="' + (x + 0.03) + '" y="' + (y + 0.03) + '" width="' + (w - 0.06) + '" height="' + (hh - 0.06) + '" rx="0.06"/>';
    if (seen) { h += '<text x="' + (x + w / 2) + '" y="' + (y + hh / 2 + 0.06) + '">' + R.n.replace(/^Art & Music \u00b7 /, '').replace(/ \(safe room\)/, '').replace('Music Hall ', '').replace('Entrance ', '') + '</text>';
      Object.keys(R.doors).forEach(function (d) { var D = R.doors[d], dx = x + D.at[0] / R.pic[0] * w, dy = y + D.at[1] / R.pic[1] * hh, lk = D.lock === 'wall' && artMurN() < 3; h += '<circle class="dr' + (lk ? ' lk' : '') + (d === 'exit' ? ' ex' : '') + '" cx="' + dx.toFixed(3) + '" cy="' + dy.toFixed(3) + '" r="0.07"/>'; }); } });
  if (cur) { var R = ARTG[cur], p = R.plan; h += '<circle class="you" cx="' + (p[0] + W.ryo.x / (R.pic[0] * R.s) * (p[2] - p[0])).toFixed(3) + '" cy="' + (p[1] + W.ryo.y / (R.pic[1] * R.s) * (p[3] - p[1])).toFixed(3) + '" r="0.09"/>'; }
  return h + '</svg></div><p class="pnote">Art & Music Wing \u00b7 ' + Object.keys(ARTG).filter(function (k) { return S.v[k]; }).length + '/' + Object.keys(ARTG).length + ' rooms seen \u00b7 murals ' + artMurN() + '/3 \u00b7 <b class="sf">\u25a0</b> safe room. Leave by the Gallery\u2019s front doors.</p>'; }
/* the wing's story: short lines (16 words max), under a minute of reading in a row */
var ART_SC = {
  in_lobby: [['', '<p class="dim">The Art & Music Wing. A drumbeat rolls through the walls, steady as a heart.</p>'], ['aoi', 'Every door hums on the same beat. It all leads to the Music Hall.', { mood: 'neutral' }], ['ryo', 'Then we find out who\u2019s keeping time.', { mood: 'neutral' }]],
  tboard: [['', '<p class="dim">The Tempo Board. Three studio names, each crossed out in purple: CERAMICS. PRINT. BAND.</p>'], ['aoi', 'Three students, three studios. She\u2019s using their work to hold the beat.', { mood: 'neutral' }]],
  in_clay: [['', '<p class="dim">Clay dust. One girl at a wheel, throwing the same bowl over and over.</p>'], ['aoi', 'The glaze table. If the colours keep her rhythm, we break it there.', { mood: 'neutral' }]],
  in_print: [['', '<p class="dim">Wet ink everywhere. A boy pulls the press, lifts it, pulls it again.</p>']],
  in_kiln: [['', '<p class="dim">The Kiln Lounge. Warm, quiet, two vending machines. The drumbeat stops at the door.</p>'], ['@tip', 'artsafe', { t: 'Safe room', h: '<p>Nobody follows you in here. Each machine sells <b>3</b> items. The first-aid kit fills your health items once.</p>' }]],
  in_hall: [['', '<p class="dim">Lockers, music stands, and a wall of noise shimmering across the Music Hall door.</p>'], ['ryo', 'Can\u2019t punch a wall of sound.', { mood: 'neutral' }], ['aoi', 'No. But we can take her drummers away.', { mood: 'neutral' }]],
  band: [['', '<p class="dim">Two drumline boys stand over a girl at the kit, beating time on her shoulders.</p>'], ['drum', '{fast}{shout}Faster, Kimura!{/shout} Captain wants it faster!{/fast}', { mood: 'angry' }], ['ryo', 'Hey. Keep your sticks to yourselves.', { mood: 'neutral' }]],
  band2: [['', '<p class="dim">The drumline boys stagger out. Aya keeps playing, eyes glazed, the same eight bars.</p>'], /* v4.70 Hold #5: the dull-blade talk moved to a one-time global banter (AOI_DULL) */
    ['aoi', 'She\u2019s still caught in the beat. The drum mural, Kazan.', { mood: 'neutral' }]],
  hallb2: [['', '<p class="dim">The monitor and his pack scatter down the corridor. The Music Hall goes quiet.</p>'], ['aoi', 'Hall\u2019s clear. The first-year got away. Good.', { mood: 'neutral' }]],
  pre_m_clay: [['aoi', 'Watch the glaze order, then paint it back on the beat.', { mood: 'neutral' }]],
  pre_m_print: [['aoi', 'Stencils this time. Watch, then press them in order.', { mood: 'neutral' }]],
  pre_m_band: [['ryo', 'Pads. On the beat. Got it.', { mood: 'neutral' }], ['aoi', 'On the beat, Kazan. Not just hard.', { mood: 'neutral' }]],
  free_kaede: [['', '<p class="dim">The bowl collapses on the wheel. Kaede blinks at her grey hands.</p>'], ['kaede', 'Huh? Why am I covered in clay?', { mood: 'neutral' }]],
  free_riku: [['', '<p class="dim">The press stops halfway down. Riku lets go of the handle.</p>'], ['riku', 'My arms are killing me. How long was I doing that?', { mood: 'neutral' }], ['riku', 'Mai stashed something in that flat-file drawer, but she\u2019s got the key on her.', { mood: 'neutral' }]],
  free_aya: [['', '<p class="dim">Aya\u2019s sticks clatter to the floor. The drumbeat in the walls stumbles.</p>'], ['aya', '{slow}Mai\u2026 she counted us in.{/slow}{p} Then I couldn\u2019t stop.', { mood: 'neutral' }]],
  loop_kaede: [['kaede', '{slow}\u2026centre, open, pull up\u2026 centre, open, pull up\u2026{/slow}', { mood: 'neutral' }]], loop_riku: [['riku', '{slow}\u2026ink, press, lift\u2026 ink, press, lift\u2026{/slow}', { mood: 'neutral' }]], loop_aya: [['aya', '{slow}\u2026one, two, three, four\u2026{/slow}', { mood: 'neutral' }]],
  talk_kaede: [['kaede', 'I\u2019m staying in here. The beat can\u2019t reach the wheel now.', { mood: 'neutral' }]], talk_riku: [['riku', 'I printed two hundred posters. All of them say MAI.', { mood: 'neutral' }], ['riku', 'Mai stashed something in that flat-file drawer, but she\u2019s got the key on her.', { mood: 'neutral' }]], talk_aya: [['aya', 'She\u2019s on the stage. The Music Hall. Please don\u2019t hurt her.', { mood: 'sad' }]],
  wall: [['', '<p class="dim">Somewhere down the hall, the Wall of Sound cracks and falls silent.</p>'], ['aoi', 'The Music Hall is open. She\u2019ll be waiting on the stage.', { mood: 'neutral' }]],
  sketch: [
    ['', '<p class="dim">A chalk sketch wall. Someone has left a box of stubs.</p>'],
    ['aoi', 'Hold still, Kazan. You want me to do this or not?', { mood: 'neutral' }],
    ['ryo', 'I\u2019m right here, aren\u2019t I? Make me look less angry.', { mood: 'neutral' }],
    ['aoi', 'I\u2019m drawing what\u2019s in front of me.', { mood: 'neutral' }],
    ['ryo', '{slow}\u2026That\u2019s a raccoon.{/slow}{p} You doing that on purpose?', { mood: 'neutral' }],
    ['aoi', 'No. I\u2019m trying. You could try holding still.', { mood: 'neutral' }],
    ['ryo', 'My turn. There. You, with a sword. I did try.', { mood: 'neutral' }],
    ['aoi', '{slow}\u2026I can see that.{/slow} Doesn\u2019t mean I\u2019m done being angry with you.', { mood: 'neutral' }]],
    boss: [['', '<p class="dim">The Music Hall. Kurosawa Mai stands at the kit, sticks raised, eyes burning purple.</p>'], ['mai', 'You broke my section.{p} {slow}Three players, gone off tempo.{/slow}', { mood: 'calm' }], ['aoi', 'They were never yours, Kurosawa.', { mood: 'neutral' }], ['mai', 'No. They\u2019re his. Everyone is.{p} {slow}I just keep time.{/slow}', { mood: 'calm' }],
    ['mai', 'Half of them begged for their mothers when they missed a beat. They marched straighter once the purple took their eyes.', { mood: 'smirk' }]],
  /* v4.37c (Ernest): Mai is out cold and silent; a freed student comes in; we send her to the nurse; the clue is by the kit */
  post: [['', '<p class="dim">The last cymbal rings out. Mai drops.</p>'],
    ['', '<p class="dim">She\u2019s out cold. Her drumsticks are still in her hands.</p>'], ['ryo', 'Look at the board. She crossed off every name herself.', { mood: 'angry' }], ['aoi', 'Leave her. The drum\u2019s stopped. Listen.', { mood: 'neutral' }],
    ['', '<p class="dim">The hall speakers crackle on. Breathing, close to the mic.</p>', { pa: 'on' }], /* gouki-pa (Erik t1302u): was one PA line; ch1-script I-2/I-5 line kept verbatim */
    ['gouki', '{slow}Mai always did lose the beat.{/slow} Eleven.', { pa: 1, mood: 'smirk' }],
    ['ryo', 'She kept time for you. That\u2019s all you\u2019ve got for her?', { mood: 'angry' }],
    ['gouki', 'She kept time. {slow}Now she\u2019s out of it.{/slow}', { pa: 1, mood: 'calm' }],
    ['aoi', '{quiet}He\u2019s counting them like points.{/quiet}', { mood: 'neutral' }],
    ['gouki', '{slow}Points win games, Hayase.{/slow} {shout}And I don\u2019t lose.{/shout}', { pa: 1, mood: 'glare' }],
    ['', '<p class="dim">The speakers cut out mid-hiss.</p>', { pa: 'off' }],
    ['', '<p class="dim">Footsteps in the wings.{p} Someone is coming.</p>']],
  /* v4.41 (Ernest): Aya walks in from the left into frame; the talk starts once she is beside them; she runs off after Ryo's line */
  postAya: [['aya', 'Is it over? The walls stopped drumming.', { mood: 'neutral' }],
    ['aya', 'Kaede and Riku ran. I didn\u2019t know where to go.', { mood: 'neutral' }], ['ryo', 'The nurse\u2019s office. South end of the school. You\u2019re safe there.', { mood: 'neutral' }],
    ['aya', 'Okay. I\u2019ll take the others too.', { mood: 'neutral' }]],
  postEnd: [['aoi', 'Kazan. Something\u2019s taped to her drum.', { mood: 'neutral' }]],
  clue: [['', '<p class="dim">The snare drum splits down the head. Outside, the southern smog wall shudders and pulls back from the Cafeteria steps.</p>'],
    ['ryo', 'One wing down. Check on the clinic, then we hit the Cafeteria.', { mood: 'neutral' }]],
  port: [['ryo', 'Back to Shiraishi-sensei first. Then south.', { mood: 'neutral' }]],
  mai2: [['', '<p class="dim">Mai is out cold, breathing slow and even. She doesn\u2019t answer.</p>']],
  /* v4.37c (Ernest, approved): the Wing's bond decision, a quiet moment in a side room (no boss) */
  hallb: [['', '<p class="dim">The monitor and his pack have the first-year backed against the bench.</p>'], ['aoi', 'Kazan. He\u2019s cornered. What do you do?', { mood: 'neutral' }]] };
NM.drum = 'Drumline Boy';

/* ================= v4.40 THE CAFETERIA (Kurata Tetsu's base) =================
 * Spliced into world.js by build.js at the CAFEDG marker (same closure, after the Wing). Four code-drawn cel rooms
 * (assets/cel_int/world/cf_*.webp, tools/v440/cafe.js): Lunch Line (the only way in and out) > Kitchen / Break Room (safe) /
 * Dining Hall. No keys, no murals: the LUNCH SHUTTER stays down while three crates of possessed melon bread sit in the base.
 * Lift a crate, carry it (no running with a crate, a patrol that catches you knocks it back where it was) and dump it down the
 * Kitchen's disposal chute. Three dumped: the shutter rolls up and Kurata waits in the Dining Hall (the fight starts on entry).
 * After he falls, the Lunch Line counter reopens (a hot lunch heals), the reason to come back. Geometry in PICTURE px. */
var CAFG = {
  line: { n: 'Cafeteria \u00b7 Lunch Line', pic: [1152, 864], s: 1.0, plan: [1, 1, 2, 2],
    open: [[100, 155, 1050, 785]], block: [[180, 260, 470, 330], [680, 260, 970, 330], [140, 560, 210, 700], [950, 600, 1030, 700], [128, 730, 172, 768]],
    doors: { exit: { r: [447, 738, 696, 850], at: [571, 765], face: 0 }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'dining:gS', lock: 'shutter' },
      gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'kitchen:gE' }, gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'staff:gW' } },
    spots: [{ id: 'menu', r: [218, 22, 415, 105], at: [316, 180], face: 3 }, { id: 'counter', r: [680, 260, 970, 330], at: [825, 372], face: 3 }], foes: [[330, 470], [820, 560], [540, 500]] }, /* v6568-rooms */
  kitchen: { n: 'Cafeteria \u00b7 Kitchen', pic: [1152, 864], s: 1.0, plan: [0, 1, 1, 2],
    open: [[100, 155, 1050, 785]], block: [[150, 190, 500, 300], [560, 150, 680, 300], [420, 480, 720, 570], [860, 160, 1000, 320]],
    doors: { gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'line:gW' }, gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'cooler:gE' }, gN: { r: [700, 7, 830, 150], at: [763, 178], to: 'dish:gS' } },
    spots: [{ id: 'chute', r: [860, 160, 1000, 320], at: [930, 364], face: 3 }], foes: [[300, 420], [800, 650], [200, 650]] }, /* v6568-rooms */
  staff: { n: 'Cafeteria \u00b7 Break Room (safe room)', pic: [1152, 864], s: 1.0, plan: [2, 1, 3, 2], safe: 1,
    open: [[100, 155, 1050, 785]], block: [[746, 150, 852, 300], [450, 480, 720, 580], [800, 600, 1000, 720]],
    doors: { gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'line:gE' }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'bakery:gS' } },
    spots: [{ id: 'notes', r: [160, 40, 330, 130], at: [245, 200], face: 3 }],
    vend: [['c1', 'soda', 420, 300], ['c2', 'food', 505, 300]], kit: { id: 'kitC', r: [746, 150, 852, 300], at: [800, 335], give: ['tape'] }, foes: [] },
  dining: { n: 'Cafeteria \u00b7 Dining Hall', pic: [1280, 720], s: 1.2, plan: [1, 0, 2, 1],
    open: [[80, 155, 1200, 658]], block: [[200, 300, 520, 360], [760, 300, 1080, 360], [200, 470, 520, 530], [760, 470, 1080, 530], [520, 150, 760, 220], [1080, 180, 1170, 260]],
    doors: { gS: { r: [581, 625, 694, 715], at: [637, 650], land: [637, 585, 3], to: 'line:gN' } },
    spots: [{ id: 'clue', r: [600, 160, 680, 220], at: [640, 410], face: 3 }, { id: 'search', r: [690, 155, 760, 230], at: [725, 410], face: 3 }], foes: [], foesRf: [[360, 410], [960, 590]] }, /* v6568-rooms: after the clear */
  /* GGD-89 (v6.5.66): four more rooms. Cooler / Dock / Bakery each hold a crate and ONE room guard (CAF_GRD) who walks a loop round the room; the handmade props are cover.
   * t583u: crate rooms hold only the quest guard, never roamers (foes: []). The Dish Room is a quiet link (and the rations side-quest prop). */
  cooler: { n: 'Cafeteria \u00b7 Walk-in Cooler', pic: [1152, 864], s: 1.0, plan: [-1, 1, 0, 2],
    open: [[100, 155, 1050, 785]], block: [[200, 318, 880, 372], [200, 560, 880, 614], [930, 186, 1020, 262], [110, 660, 200, 740]],
    doors: { gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'kitchen:gW' }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'dock:gS' } },
    spots: [{ id: 'look', r: [700,  40,  860,  96], at: [780,  200], face: 3 }], crate: [150, 486], foes: [], foesRf: [[480, 520], [780, 520]] }, /* v6568-rooms: after the clear, off the guard loop */
  dock: { n: 'Cafeteria \u00b7 Loading Dock', pic: [1152, 864], s: 1.0, plan: [-1, 0, 0, 1],
    open: [[100, 155, 1050, 785]], block: [[560, 196, 880, 330], [250, 566, 350, 636], [720, 566, 830, 636], [124, 450, 234, 500], [620, 400, 710, 456]],
    doors: { gS: { r: [453, 800, 690, 850], at: [571, 828], land: [571, 700, 3], to: 'cooler:gN' }, gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'dish:gW' } },
    spots: [{ id: 'look', r: [300,  40,  480,  98], at: [390,  200], face: 3 }], crate: [190, 310], foes: [], foesRf: [[480, 620], [900, 450]] }, /* v6568-rooms: after the clear, off the guard loop */
  dish: { n: 'Cafeteria \u00b7 Dish Room', pic: [1152, 864], s: 1.0, plan: [0, 0, 1, 1],
    open: [[100, 155, 1050, 785]], block: [[170, 186, 560, 250], [620, 186, 860, 256], [900, 296, 970, 380], [360, 470, 780, 540], [140, 620, 210, 700]],
    doors: { gS: { r: [453, 800, 690, 850], at: [571, 828], land: [571, 700, 3], to: 'kitchen:gN' }, gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'dock:gE' } },
    spots: [{ id: 'look', r: [200,  34,  430,  92], at: [315,  290], face: 3 }], foes: [], foesRf: [[250, 400], [880, 650]] }, /* v6568-rooms: after the clear; rations stay free */
  bakery: { n: 'Cafeteria \u00b7 Bakery', pic: [1152, 864], s: 1.0, plan: [2, 0, 3, 1],
    open: [[100, 155, 1050, 785]], block: [[150, 176, 560, 276], [640, 176, 860, 276], [300, 420, 760, 486], [170, 540, 240, 680], [880, 520, 950, 660], [640, 610, 800, 664], [984, 470, 1040, 560]],
    doors: { gS: { r: [453, 800, 690, 850], at: [571, 828], land: [571, 700, 3], to: 'staff:gN' } },
    spots: [{ id: 'look', r: [180,  34,  420,  92], at: [600,  300], face: 3 }], crate: [960, 360], foes: [], foesRf: [[400, 700], [1000, 680]] }, /* v6568-rooms: after the clear, off the guard loop */ };
var CAFP = { line: [{ id: 'eat1', at: [560, 470] }, { id: 'eat2', at: [740, 640] }], dining: [{ id: 'kurata', at: [640, 255], block: [612, 236, 668, 266] }] };
var CAF_FOES = ['bully4', 'bully3'] /* v4.41 (Ernest): the red-haired boy + the girl with the bat, drawn from their cel walk/run sheets */, CAF_CRATES = ['cooler', 'dock', 'bakery'], CAF_LUNCH = 12; /* the reopened counter: a hot lunch, \u00a512 (v6.5.66 prices, Erik t572u: was \u00a52), once per playthrough (cafS().e.lunch), heals 50% HP, full HP on an eating-game win (Erik t575u) */ var CAF_LUNCH_PCT = 0.5;
NM.cafe_stu = 'Taniguchi Haru'; PT.cafe_stu = 'cafe_stu_fig'; /* v4.72 #20: the Break Room first-year (was a Yuto clone) */ NM.kurata = 'Kurata Tetsu'; PT.kurata = 'kurata_fig'; ARTK.mb_cafe = 'kurata';
Object.keys(CAFG).forEach(function (k) { var R = CAFG[k], spots = [];
  Object.keys(R.doors).forEach(function (d) { var D = R.doors[d]; spots.push({ id: d, r: lr(R, D.r), at: lw(R, D.at), face: LIB_FACE[d] }); });
  (R.spots || []).forEach(function (s) { spots.push({ id: s.id, r: lr(R, s.r), at: lw(R, s.at), face: s.face, fl: s.fl ? 1 : 0 }); });
  if (R.crate) { var c = R.crate; spots.push({ id: 'crate', r: lr(R, [c[0] - 36, c[1] - 60, c[0] + 36, c[1]]), at: lw(R, [c[0], c[1] + 40]), face: 3 }); }
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s; spots.push({ id: 'v_' + v[0], r: [X - 26, Y - 100, X + 26, Y + 6], at: [X, Y + 26], face: 3, vm: v[1] }); });
  if (R.kit) spots.push({ id: R.kit.id, r: lr(R, R.kit.r), at: lw(R, R.kit.at), face: 3 });
  var first = R.doors.exit ? 'exit' : Object.keys(R.doors)[0];
  INT['cf_' + k] = { id: 'cf_' + k, n: R.n, w: Math.round(R.pic[0] * R.s), h: Math.round(R.pic[1] * R.s), src: 'world/cf_' + k + '.webp', cell: 15, dg: 'cafe', cafe: k, deep: 1, safe: R.safe ? 1 : 0,
    open: R.open.map(function (r) { return lr(R, r); }), base: R.block.map(function (r) { return lr(R, r); }), block: [], 'in': libLand(R, first), back: libLand(R, first), spots: spots };
  TAGS_IN['cf_' + k] = {}; });
/* ---- GGD-89 room guards (v6.5.66; t583u patrol; t722u look-back). One per crate room, part of the main quest only. He walks a
 * loop (CAF_GRD[k].pts) at GRD_T.sp (1.4x the old 58). At each corner he telegraphs (~0.3 s "?" / head-turn), then turns around
 * and looks back (the cone sweeps behind) for GRD_T.look, then turns to the next leg. Sight is the normal seeK/susStep; the cone
 * follows his spot and facing. Props are cover (losClear). Doorway landings are safe to peek from (grdPeek). FIRST SPOT ("!"):
 * he barks for backup and 4 more (CAF_FOES) burst in (unchanged). SECOND SPOT (S.sp[key] after a flee / re-entry): the same
 * call, persisted in the save. Reached from behind unseen: a solo fight. A win resolves him (S.f['g'+room]) and grdConeOff
 * removes the cone (and it stays gone on leave / re-enter / reload). A flee or a lost chase sends the backups away and him
 * back to his loop. No roamers ever in his room. Everything here runs inside dgFrame: no new always-on loop. */
var CAF_GRD = { cooler: { pts: [[170, 440], [170, 270], [900, 270], [900, 440]], r: 330, a: 46, id: 'bully3' },
  dock: { pts: [[260, 380], [800, 380], [800, 520], [260, 520]], r: 380, a: 46, id: 'bully4' },
  bakery: { pts: [[260, 340], [840, 340], [840, 560], [260, 560]], r: 360, a: 46, id: 'bully3' } };
var GRD_T = { sp: 81, tell: 0.3, look: 1.0, turn: 0.55, t: 0.55, carryR: 1.25, carryT: 0.5, peek: 80, team: 4, bark: 1.6 }; /* t722u: 1.4x walk, look-back 1.0 s telegraphed 0.3 s */
(function () { var st = document.createElement('style'); st.id = 'ggd89css';
  st.textContent = '.wgcone{position:absolute;left:0;top:0;pointer-events:none;background:center/100% 100% no-repeat;transition:opacity .25s;will-change:transform;z-index:60}.wgcone.off{opacity:0}'
    + '.wgbark{position:absolute;transform:translate(-50%,-100%);padding:3px 9px 4px;background:#fff3c4;color:#1c1622;border:2px solid #1c1622;border-radius:9px;font:900 15px/1.1 system-ui,sans-serif;letter-spacing:.04em;white-space:nowrap;pointer-events:none;z-index:120;box-shadow:0 3px 0 #1c1622;animation:wgbark 1.6s ease-out forwards}'
    + '.wgbark::after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-6px;border:6px solid transparent;border-top-color:#1c1622;border-bottom:0}'
    + '@keyframes wgbark{0%{scale:.3;opacity:0}12%{scale:1.18;opacity:1}22%{scale:1}80%{opacity:1}100%{opacity:0;translate:0 -14px}}'
    + '.wsp[data-dir="3"] .wcarry.fh{width:136%;left:-18%;top:27%;height:42%;-webkit-mask:linear-gradient(90deg,#000 0 37%,rgba(0,0,0,0) 37% 63%,#000 63%);mask:linear-gradient(90deg,#000 0 37%,rgba(0,0,0,0) 37% 63%,#000 63%)}'
    + '.fslotring{position:absolute;width:76px;height:34px;margin:-17px 0 0 -38px;border-radius:50%;border:3px dashed rgba(255,255,255,.0);pointer-events:none;z-index:99;opacity:0;transition:opacity .2s}'
    + '.fslotring.on{opacity:1}.fslotring.ok{border-color:#7be07b;box-shadow:0 0 10px rgba(123,224,123,.6)}.fslotring.no{border-color:#e85a5a;box-shadow:0 0 10px rgba(232,90,90,.5)}'
    + '.fkick{animation:fkick .75s cubic-bezier(.2,.6,.4,1) forwards;pointer-events:none}@keyframes fkick{0%{translate:0 0;rotate:0deg;opacity:1}60%{translate:var(--kx,-120px) -70px;rotate:-260deg;opacity:1}100%{translate:calc(var(--kx,-120px)*1.6) -20px;rotate:-400deg;opacity:0}}'
    + '.fldlap.fslow{filter:saturate(.55) brightness(.92)}.fldlap.fslow::after{content:"SLOWED";position:absolute;left:50%;top:-20px;transform:translateX(-50%);white-space:nowrap;font:900 11px/1 system-ui,sans-serif;letter-spacing:.06em;color:#fff;background:#2f7fc0;padding:3px 6px 2px;border-radius:8px;border:2px solid #1c1622;box-shadow:0 2px 0 rgba(0,0,0,.35)}.flever{position:absolute;pointer-events:none;z-index:120}.flever .fl-back{position:absolute;left:0;right:0;top:0;height:80%;background:#e9dfc7}.flever .fl-house{position:absolute;left:4px;top:14px;width:36px;height:49px;background:linear-gradient(#9aa3ad,#6d7680);border:2px solid #2a3036;border-radius:3px;box-shadow:inset 0 1px 0 #c5ccd3}.flever .fl-stem{position:absolute;left:18px;top:4px;width:5px;height:44px;background:#2a3036;border-radius:2px;transform-origin:50% 100%;transform:rotate(20deg);transition:transform .18s linear}.flever .fl-knob{position:absolute;left:50%;top:-6px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#e23b3b;border:2px solid #2a3036;box-shadow:0 0 6px #e23b3b;transition:background .18s linear,box-shadow .18s linear}.flever.fl-pulled .fl-stem,.flever.fl-cool .fl-stem{transform:rotate(-70deg)}.flever.fl-pulled .fl-knob{background:#ffd44a;box-shadow:0 0 10px #ffd44a}.flever.fl-cool .fl-knob{background:#7a7a7a;box-shadow:none;filter:grayscale(1)}.flever.fl-done{opacity:.45;filter:grayscale(.8)}';
  document.head.appendChild(st); })();
/* the cone is a bitmap drawn once (half resolution, cached per reach + colour): moving / turning it is a compositor-only transform */
var GRD_IMG = {};
function grdConeImg(R, a, sus) { var k = R + ':' + a + ':' + (sus ? 1 : 0); if (GRD_IMG[k]) return GRD_IMG[k]; var h = Math.ceil(R / 2), c = document.createElement('canvas'); c.width = c.height = 2 * h;
  var x = c.getContext('2d'), g = x.createRadialGradient(h, h, 0, h, h, h), col = sus ? '255,100,70' : '255,222,96', al = sus ? 0.5 : 0.46;
  g.addColorStop(0, 'rgba(' + col + ',' + al + ')'); g.addColorStop(0.62, 'rgba(' + col + ',' + al + ')'); g.addColorStop(1, 'rgba(' + col + ',0)');
  x.fillStyle = g; x.beginPath(); x.moveTo(h, h); x.arc(h, h, h, -Math.PI / 2 - a * Math.PI / 180, -Math.PI / 2 + a * Math.PI / 180); x.closePath(); x.fill();
  return (GRD_IMG[k] = 'url(' + c.toDataURL() + ')'); }
function grdConeOff(f) { if (!f) return; var e = f.cone; f.cone = null; f.N = null; f._ck = ''; if (e) { try { e.remove(); } catch (eC) {} } ev('world:cafe:guard:coneoff:' + (f.key || '')); }
function grdCone(f) { var e = document.createElement('i'), R = f.N0.r; e.className = 'wgcone'; e.style.width = e.style.height = (2 * R) + 'px'; e.style.margin = (-R - 18) + 'px 0 0 ' + (-R) + 'px';
  e.style.backgroundImage = grdConeImg(R, f.grd.a, 0); f.cone = e; f._ck = ''; grdConeSet(f); layer.appendChild(e); W.ints.push({ el: e }); }
/* the cone sits on him and points where he faces; one transform write, only when it changed */
function grdConeSet(f) { var e = f.cone; if (!e) return; var k = Math.round(f.s.x) + ',' + Math.round(f.s.y) + ',' + Math.round(f.fa * 180 / Math.PI + 90) + ',' + (W.carry ? 1 : 0);
  if (k === f._ck) return; f._ck = k; e.style.transform = 'translate(' + Math.round(f.s.x) + 'px,' + Math.round(f.s.y) + 'px) rotate(' + Math.round(f.fa * 180 / Math.PI + 90) + 'deg) scale(' + (W.carry ? GRD_T.carryR : 1) + ')'; }
function grdVis(f) { var on = f.st === 'grd', sus = !!f.qm, c = f.cone; if (!f.team && !f.nobk && (f.st === 'alert' || f.st === 'chase')) grdCall(f); if (!c) return;
  if (c._on !== on) { c._on = on; c.classList.toggle('off', !on); } if (c._sus !== sus) { c._sus = sus; c.style.backgroundImage = grdConeImg(f.N0.r, f.grd.a, sus); }
  var cr = !!W.carry; if (f._cr !== cr) { f._cr = cr; f.N = cr ? f.Nc : f.N0; ev('world:cafe:guard:carry:' + f.key + ':' + (cr ? 1 : 0)); }
  var vis = on && visible(f.s.x, f.s.y, f.N.r * 1.1 + 40); if (c._vis !== vis) { c._vis = vis; c.style.display = vis ? '' : 'none'; f._ck = ''; } if (vis) grdConeSet(f); } /* off camera: no cone writes, no layer */
/* doorway landings: you can always peek in */
function grdPeek(f) { var r = W.ryo; return (f.peek || []).some(function (a) { return Math.hypot(r.x - a[0], r.y - a[1]) < GRD_T.peek; }); }
/* spotted: the bark, then 4 backups through the doors, all on you. One team = one fight. */
function grdCall(f) { var R = CAFG[cafRoom()], doors = (f.peek || []).slice(); f.team = f.key; f.spot = 1;
  var S = cafS(); S.sp = S.sp || {}; S.sp[f.key] = (S.sp[f.key] | 0) + 1; save(); ev('world:cafe:guard:spot:' + f.key + ':' + S.sp[f.key]);
  var b = document.createElement('i'); b.className = 'wgbark'; b.textContent = 'BACKUP!'; b.style.left = Math.round(f.s.x) + 'px'; b.style.top = Math.round(f.s.y - 104) + 'px'; layer.appendChild(b); W.ints.push({ el: b });
  setTimeout(function () { b.remove(); }, GRD_T.bark * 1000); AU.play('door', { gain: 0.6 }); toast('Spotted! He shouted for backup.');
  if (!doors.length) doors = [[f.s.x, f.s.y]];
  for (var i = 0; i < GRD_T.team; i++) { var id = CAF_FOES[i % CAF_FOES.length], s = intSprite(id + '_map', SPH, 'dgfoe'), a = doors[i % doors.length], j = Math.floor(i / doors.length) - (doors.length > 1 ? 0.5 : 1.5);
    s.el.classList.add('foe'); s.x = a[0] + j * 30; s.y = a[1] + (i % 2 ? 18 : -18); if (!okAt(s.x, s.y)) { s.x = a[0]; s.y = a[1]; } place(s, 0); waddle(s, 0, f.fa);
    var o = { key: f.key + 'b' + i, id: id, s: s, hx: s.x, hy: s.y, tx: null, ty: null, st: 'walk', route: 1, stun: 0, wait: 0, team: f.key, bk: 1, fa: 0 }; W.dgF.push(o); alertOn(o, W.dgF, 'pull', okAt, AW.alertT + 0.3 + 0.2 * i); }
  ev('world:cafe:guard:team:' + f.key + ':' + (GRD_T.team + 1)); }
/* backups leave (a flee, a lost chase); the guard forgets you */
function grdDismiss(g) { (W.dgF || []).slice().forEach(function (o) { if (!o.bk) return; o.s.el.classList.add('out'); (function (el) { setTimeout(function () { el.remove(); }, 600); })(o.s.el); W.dgF.splice(W.dgF.indexOf(o), 1); });
  (W.dgF || []).forEach(function (o) { if (o.grd) { o.team = null; o.spot = 0; } }); if (g) ev('world:cafe:guard:dismiss:' + g.key); }
function grdTell(f) { if (f._told) return; f._told = 1; if (typeof bubbleOn === 'function') bubbleOn(f.s, '?'); ev('world:cafe:guard:tell:' + f.key); }
function grdHome(f) { f.st = 'grd'; f.ph = 'tell'; f.gT = GRD_T.tell; f.lk0 = f.fa; f._told = 0; f.turn = null; f.rp = null; f.sus = 0; f.qm = 0; f.s.runK = 0; if (f.team) grdDismiss(f); f._ck = ''; grdConeSet(f); grdTell(f); ev('world:cafe:guard:home:' + f.key); }
/* the loop: walk to the next corner, telegraph, look back (cone sweeps behind), turn to the next leg */
function grdStep(f, dt) { if (f.hold) return 0; var P = f.pts, s = f.s;
  if (f.ph === 'walk') { var t = P[f.pi], dx = t[0] - s.x, dy = t[1] - s.y, dd = Math.hypot(dx, dy), st = GRD_T.sp * dt;
    if (dd <= st) { s.x = t[0]; s.y = t[1]; f.ph = 'tell'; f.gT = GRD_T.tell; f.lk0 = f.fa; f._told = 0; grdTell(f); ev('world:cafe:guard:corner:' + f.key + ':' + f.pi); return dd; }
    s.x += dx / dd * st; s.y += dy / dd * st; f.fa = Math.atan2(dy, dx); if (Math.abs(dx) > 2) s.flip = dx < 0; return st; }
  if (f.ph === 'tell') { f.gT -= dt; f.fa = f.lk0 + angD(f.lk0 + Math.PI, f.lk0) * (0.2 * (1 - Math.max(0, f.gT) / GRD_T.tell)); if (f.gT > 0) return 0;
    f.ph = 'look'; f.gT = GRD_T.look; f.lkBack = f.lk0 + angD(f.lk0 + Math.PI, f.lk0); return 0; }
  if (f.ph === 'look') { f.gT -= dt; var tot = GRD_T.look, u = 1 - Math.max(0, f.gT) / tot, sw = 0.35 / tot;
    if (u < sw) f.fa = f.lk0 + (f.lkBack - f.lk0) * (u / sw);
    else f.fa = f.lkBack + Math.sin((u - sw) / Math.max(1e-3, 1 - sw) * Math.PI) * 0.18;
    if (f.gT > 0) return 0;
    var n = (f.pi + 1) % P.length; f.turn = { a0: f.fa, d: angD(Math.atan2(P[n][1] - s.y, P[n][0] - s.x), f.fa), t: 0 }; f.pi = n; f.ph = 'turn'; return 0; }
  if (f.turn) { f.turn.t += dt; var u = Math.min(1, f.turn.t / GRD_T.turn); f.fa = f.turn.a0 + f.turn.d * u; if (u >= 1) { f.turn = null; f.ph = 'walk'; } } else f.ph = 'walk'; return 0; }
/* back to the nearest corner of his loop, then on with the loop */
function grdRetTo(f) { var s = f.s; if (!f.rp) { var bi = 0, bd = 1e9; f.pts.forEach(function (q, i) { var d = Math.hypot(q[0] - s.x, q[1] - s.y); if (d < bd) { bd = d; bi = i; } }); f.pi = bi;
    f.rp = (typeof findPath === 'function' && findPath(s.x, s.y, f.pts[bi][0], f.pts[bi][1])) || [f.pts[bi]]; }
  while (f.rp.length && Math.hypot(f.rp[0][0] - s.x, f.rp[0][1] - s.y) < 4) f.rp.shift(); if (!f.rp.length) { grdHome(f); return null; } return f.rp[0]; }
function cafGuard(k, R, S, b) { var G = CAF_GRD[k]; if (!G) return null; var _resp = !!(S.crGrd && S.crGrd[k]); var _down = (typeof dgRefilled === 'function' && dgRefilled('cafe')) ? !!(S.rf && S.rf['g' + k]) : !!S.f['g' + k]; if (_resp) { if (_down) return null; } else if (b || S.cr[k] === 2 || S.f['g' + k]) return null;
  var gs = intSprite(G.id + '_map', SPH, 'dgfoe'); gs.el.classList.add('foe', 'wguard'); var pts = G.pts.map(function (q) { return lw(R, q); }); gs.x = pts[0][0]; gs.y = pts[0][1]; place(gs, 0);
  var peek = Object.keys(R.doors || {}).map(function (d) { var D = R.doors[d]; return lw(R, D.land || D.at); });
  var f = { key: 'g' + k, id: G.id, s: gs, hx: pts[0][0], hy: pts[0][1], tx: null, ty: null, st: 'grd', route: 1, stun: 0, wait: 0, grd: G, pts: pts, pi: 1, ph: 'walk', gT: 0, peek: peek,
    fa: Math.atan2(pts[1][1] - pts[0][1], pts[1][0] - pts[0][0]),
    N0: { r: G.r * R.s, a: G.a, t: GRD_T.t }, Nc: { r: G.r * R.s * GRD_T.carryR, a: G.a, t: GRD_T.t * GRD_T.carryT } }; f.N = W.carry ? f.Nc : f.N0; f._cr = !!W.carry;
  waddle(gs, 0, f.fa); W.dgF.push(f); grdCone(f); ev('world:cafe:guard:spawn:' + k); return f; }
function cafS() { var o = dgS('cafe'); ['e', 'v', 'vm', 'kit', 'cr', 'f', 'sp'].forEach(function (q) { o[q] = o[q] && typeof o[q] === 'object' ? o[q] : {}; }); return o; }
function cafRoom() { var I = W.inside; return I && INT[I.id] && INT[I.id].cafe || null; }
function cafDone() { var S = cafS(); return CAF_CRATES.filter(function (k) { return S.cr[k] === 2; }).length; }
function cafOpen() { return cafDone() >= 3 || beaten('mb_cafe'); }
function cafBlocks(k) { var R = CAFG[k], D = INT['cf_' + k], out = D.base.slice(), S = cafS();
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s; out.push([X - 30, Y - 34, X + 30, Y]); });
  if (R.crate && !S.cr[k] && !beaten('mb_cafe')) { var c = R.crate; out.push(lr(R, [c[0] - 30, c[1] - 24, c[0] + 30, c[1]])); }
  (CAFP[k] || []).forEach(function (n) { if (n.block) out.push(lr(R, n.block)); }); return out; }
function cafRegrid(k) { var D = INT['cf_' + k], bl = cafBlocks(k), sig = JSON.stringify(bl); if (D.bsig !== sig) { D.block = bl; D.bsig = sig; D.G = null; }
  if (W.inside && W.inside.id === D.id && !D.G) { D.G = intGrid(D); GRID = D.G.g; GW = D.G.gw; GH = D.G.gh; } }
function cafRet() { var m = MINIS.find(function (q) { return q.id === 'mb_cafe'; }); return m ? dgDoor(m) : nurseAt(); }
function cafGo(k, at) { cafRegrid(k); var out = !W.inside; intGo('cf_' + k, { at: at || INT['cf_' + k]['in'] }); if (out) W.inRet = cafRet();
  var S = cafS(); S.v[k] = 1; S.room = k; W.cool = Math.max(W.cool, 1.4); W.libArm = {}; cafPop(); save(); ev('world:cafe:room:' + k); cafArrive(k); if (typeof cafHushArrive === 'function') cafHushArrive(k); }
function cafEnter() { if (W.fading) return; W.path = []; W.dlg = true; ev('world:dg:enter:cafe'); if (beaten('mb_cafe')) dgMarkRefill('cafe'); /* the defeat step stays open until Kurata is actually beaten */ var er = W.entRet;
  intFade(function () { W.dlg = false; cafGo('line'); if (er) W.inRet = er; AU.play('door', { gain: 0.6 }); }); }
function cafPop() { var I = W.inside, D = INT[I.id], k = D.cafe, R = CAFG[k], S = cafS(), b = beaten('mb_cafe'); W.dgF = []; W.dgRelay = null; W.libN = {}; W.artW = []; W.cafCr = null;
  try { if (layer) layer.querySelectorAll('.wgcone').forEach(function (e) { e.remove(); }); } catch (eCone) {}
  (typeof cafFoeSpots === 'function' ? cafFoeSpots(k, cafEarly(k, dgFoeSpots('cafe', R))) : dgFoeSpots('cafe', R)).forEach(function (p, i) { var key = 'c' + k + i; /* sun3-dread-cafe: 2 early, a third after crate 2 */ if (!dgShouldSpawn('cafe', 'mb_cafe')) return; var down = dgRefilled('cafe') ? !!(S.rf && S.rf[key]) : !!S.f[key]; if (down) return; var id = CAF_FOES[(i + k.length) % 2], s = intSprite(id + '_map', SPH, 'dgfoe'); s.el.classList.add('foe');
    var a = lw(R, p); s.x = a[0]; s.y = a[1]; place(s, 0); waddle(s, 0, Math.PI / 2); W.dgF.push({ key: key, id: id, s: s, hx: a[0], hy: a[1], tx: null, ty: null, wait: 0.6 + Math.random() * 1.5, st: 'walk', stun: 0 }); });
  cafGuard(k, R, S, b);
  (CAFP[k] || []).forEach(function (n) { var a = lw(R, n.at), s;
    if (n.id === 'kurata') { if (b && dgRefilled('cafe')) return; /* v5.3 #11 */ if (b) s = celKneel('kurata', 0, 'lkneel') || mbSprite('mb_cafe', SPH); else { s = mbSprite('mb_cafe', SPH); s.el.classList.add('dgrelay'); s.el.dataset.mb = 'mb_cafe'; W.dgRelay = s; } s.x = a[0]; s.y = a[1]; place(s, 0); }
    else if (b && !(typeof dgRefilled === 'function' && dgRefilled('cafe'))) { if (typeof libLostId === 'function' && libLostId(n.id === 'eat1' ? 'hina' : 'kenta')) return; /* sun3-dread-cafe: a student taken in the library never walks the Line */ s = stuSprite0(n.id === 'eat1' ? 'hina' : 'kenta', 1) || intSprite('kaedef_map', SPH, 'lnpc'); /* v4.72: walkers (cel walk + idle), not the library stills */ s.el.classList.add('lnpc'); s.x = a[0]; s.y = a[1]; place(s, 0); waddle(s, 0, Math.PI / 2); W.artW.push({ id: n.id, s: s, hx: s.x, hy: s.y, wait: 1 + Math.random() * 2, to: null }); } /* freed: they roam the line */
    else return; /* v4.41 (Ernest): no stationary leftover eaters before the win; every enemy here is a cel patrol you can meet. v4.69 (#2): none after you leave the cleared Cafeteria either */
    W.libN[n.id] = s; });
  if (R.crate && !S.cr[k] && !b) { var c = lw(R, R.crate); W.cafCr = libProp('cf_crate', c[0], c[1], 64, 57, 'ccrate'); }
  if (k === 'line' && !cafOpen()) { var wr = lr(R, [506, 60, 640, 175]), we = document.createElement('i'); we.className = 'wprop cshut'; we.style.left = wr[0] + 'px'; we.style.top = wr[1] + 'px'; we.style.width = (wr[2] - wr[0]) + 'px'; we.style.height = (wr[3] - wr[1]) + 'px'; we.style.zIndex = 100 + Math.round(wr[3]); layer.appendChild(we); W.ints.push({ el: we }); }
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s, e = document.createElement('i'), left = cafVmLeft(v[0]);
    e.className = 'wvend in' + (v[1] === 'food' ? ' food' : '') + (left ? '' : ' empty'); e.dataset.lv = v[0]; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = X + 'px'; e.style.top = (Y - 6) + 'px'; e.style.zIndex = 100 + Math.round(Y); layer.appendChild(e); W.ints.push({ el: e }); });
  if (R.kit && !cafKitDone(R.kit.id)) { var kr = lr(R, R.kit.r); W.libKit = libProp('dl_kit', (kr[0] + kr[2]) / 2, kr[1] + (kr[3] - kr[1]) * 0.62, 46, 40, 'lkit'); }
  if (typeof cafHushPop === 'function') cafHushPop(k); /* sun3-dread-cafe */ if (typeof ch1DropPop === 'function') ch1DropPop();
  cafPlaques(k); cafCarryEl(); cafHud(); ev('world:dg:pop:' + I.id + ':' + W.dgF.length); }
function cafPlaques(k) { var R = CAFG[k]; Object.keys(R.doors).forEach(function (d) { var to = R.doors[d].to; if (!to || !CAFG[to.split(':')[0]].safe) return; var r = lr(R, R.doors[d].r), e = document.createElement('i'); e.className = 'lplaq'; e.textContent = 'SAFE ROOM';
  var cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2 - 60; e.style.left = cx + 'px'; e.style.top = cy + 'px'; e.style.zIndex = 99; layer.appendChild(e); W.ints.push({ el: e }); }); }
/* key icons: one crate token per crate dumped (no empty boxes), on the library's key strip */
function crateSvg() { return '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="7" width="16" height="11" rx="1.5" fill="#c98a4a" stroke="#1c1622" stroke-width="1.3"/><circle cx="6" cy="6" r="2.6" fill="#e8c35a" stroke="#1c1622" stroke-width="1"/><circle cx="10" cy="5.4" r="2.6" fill="#e8c35a" stroke="#1c1622" stroke-width="1"/><circle cx="14" cy="6" r="2.6" fill="#e8c35a" stroke="#1c1622" stroke-width="1"/><path d="M3 12h14" stroke="#8a5a2a" stroke-width="1.2"/></svg>'; }
function cafHud() { var h = document.getElementById('lkeys'), S = cafS(); if (!h) { h = document.createElement('div'); h.id = 'lkeys'; (document.getElementById('world') || document.body).appendChild(h); }
  if (!cafRoom()) return; h.innerHTML = !beaten('mb_cafe') ? CAF_CRATES.filter(function (k) { return S.cr[k] === 2; }).map(function (k) { return '<span class="lks got acrate" data-k="' + k + '" style="--kc:#c98a4a" title="Crate dumped (' + CAFG[k].n.replace(/^Cafeteria \u00b7 /, '') + ')">' + crateSvg() + '</span>'; }).join('') : '';
  h.classList.add('on'); }
/* carrying: the crate over Ryo's head (no running); a patrol fight knocks it back to where it was found */
function cafCarryEl() { var r = W.ryo, e = r.el && r.el.querySelector('.wcarry'), who = r && r.el && (r.el.getAttribute('data-who') || 'ryo'), sheet = who + '_carry';
  var useSheet = W.carry && String(W.carry).indexOf('h:') !== 0 && IMG[sheet];
  if (useSheet) { if (e) e.remove(); if (r) { r.sheet = null; place(r, 0); } return; }
  if (W.carry && !e && r.el) { e = document.createElement('b'); e.className = 'wcarry'; e.style.backgroundImage = 'url(' + IMG.cf_crate + ')'; r.el.appendChild(e); } else if (!W.carry && e) e.remove();
  if (r && !W.carry) { r.sheet = null; place(r, 0); } }
function cafLift(k) { var S = cafS(); if (W.carry) { if (typeof sayKey === 'function') sayKey('hint', 'crate_arms'); else toast('Your arms are full. One crate at a time.'); return; } if (S.cr[k]) return; S.cr[k] = 1; W.carry = k; W.run = false; save(); cafRegrid(k);
  if (W.cafCr) { W.cafCr.el.remove(); W.cafCr = null; } cafCarryEl(); AU.play('place'); ev('world:cafe:lift:' + k); if (typeof cafHushLift === 'function') cafHushLift(k); /* sun3-dread-cafe: the Bakery crate wakes the baker */
  if (!S.e.lift) { S.e.lift = 1; save(); scene(null, CAF_SC.lift); } else if (typeof sayKey === 'function') sayKey('hint', 'crate_up'); else toast('Crate up. To the Kitchen\u2019s disposal chute. No running.'); }
function cafDrop(why) { var k = W.carry; if (!k) return; var S = cafS(); S.cr[k] = 0; W.carry = null; save(); cafCarryEl(); ev('world:cafe:drop:' + k + ':' + (why || ''));
  if (cafRoom() === k) { cafRegrid(k); var R = CAFG[k], c = lw(R, R.crate); if (!W.cafCr) W.cafCr = libProp('cf_crate', c[0], c[1], 64, 57, 'ccrate'); }
  if (why === 'fight') if (typeof comment === 'function') comment([['aoi', 'It went flying. Back where we found it (' + CAFG[k].n.replace(/^Cafeteria \u00b7 /, '') + ').']]); else toast('The crate went flying. It\u2019s back where you found it (' + CAFG[k].n.replace(/^Cafeteria \u00b7 /, '') + ').'); }
function cafDump() { var k = W.carry, S = cafS(); if (!k) { if (typeof sayKey === 'function') sayKey('caf', 'chute'); else toast('The disposal chute. It smells like sweet rot.'); return; } S.cr[k] = 2; W.carry = null; save(); cafCarryEl(); AU.play('shatter', { gain: 0.5 }); ev('world:cafe:dump:' + k + ':' + cafDone()); cafHud();
  var n = cafDone(); if (n >= 3) { scene(null, CAF_SC.open, function () { ev('world:cafe:shutter:open'); }); } else scene(null, [['', '<p class="dim">The crate slides down the chute. The purple steam follows it into the dark. (' + n + '/3)</p>']].concat(n === 1 ? [['aoi', 'Two more. The shutter won\u2019t lift while the bread\u2019s still here.', { mood: 'neutral' }]] : [])); }
function cafDoor(d) { var k = cafRoom(), R = CAFG[k], D = R.doors[d]; if (!D) return;
  if (d === 'exit') { if (W.carry) { if (typeof sayKey === 'function') sayKey('hint', 'carry_crate'); else toast('Not with the crate. Dump it in the Kitchen\u2019s chute first.'); return; }
    /* v4.46 t1051u: leaving after Kurata always offers Yes nurse / No walk (clue first if not seen) */
    if (beaten('mb_cafe') && typeof qReady === 'function' && qReady() && !cafS().e.port) { cafExitPort(); return; }
    W.dlg = true; ev('world:cafe:out'); intFade(function () { W.dlg = false; intExit(); }); return; }
  if (D.lock === 'shutter' && !cafOpen()) { doorDeny(d, (typeof sayFill === 'function' ? sayFill(SAY.hint.crate_need, { n: cafDone() }) : 'The lunch shutter is down. Get rid of the possessed bread first (' + cafDone() + '/3 crates).'), 'world:cafe:shutter:' + cafDone()); return; }
  if (W.fading) return; var to = D.to.split(':'), R2 = CAFG[to[0]]; W.dlg = true; ev('world:cafe:door:' + k + ':' + d + '>' + to[0]);
  intFade(function () { W.dlg = false; cafGo(to[0], libLand(R2, to[1])); AU.play('door', { gain: 0.45 }); }); }
function cafLeave() { cafDrop('leave'); var h = document.getElementById('lkeys'); if (h) h.classList.remove('on'); }
/* the bond decision (Ernest, v4.40 concept): an ACTED scene in the Break Room after the first crate. A freed first-year sits at the
 * table, about to eat a possessed melon bread. Fierce knocks the tray away; Strategic swaps the plate; Balanced talks him down. */
function cafHide(k) { var B = STORY && STORY.bond ? STORY.bond(SAVE) : null; return k === 'staff' && !beaten('mb_cafe') && cafDone() >= 1 && B && B.path && (!B.picks.mini_mb_cafe || cafS().e.bondRun) && !cafS().e.bond; } /* v5.3 #9 */
function cafBondScene() { var S = cafS(), R = CAFG.staff, P = function (x, y) { return lw(R, [x, y]); }, r = W.ryo; S.e.bondRun = 1; save(); /* v5.3 #9: bond stamped on completion */ W.dlg = true; W.path = []; ev('world:cafe:bond:start');
  var stu = intSprite('cafe_stu_map', SPH, 'lnpc'); stu.el.dataset.cel = 1; stu.el.dataset.npc = 'cafe_stu'; stu.el.classList.add('actor'); var a = P(585, 470); stu.x = a[0]; stu.y = a[1]; place(stu, 0); waddle(stu, 0, Math.PI / 2);
  var br = document.createElement('i'); br.className = 'wprop cbread'; var bp = P(600, 500); br.style.left = (bp[0] - 12) + 'px'; br.style.top = (bp[1] - 22) + 'px'; br.style.zIndex = 100 + Math.round(bp[1]) + 60; layer.appendChild(br); W.ints.push({ el: br }); W.cbA = [stu, br];
  var cx = P(585, 470), tc = camAt(cx[0], cx[1] - 40), a0 = [W.cam.x, W.cam.y], t = 0; W.scrCam = cx; W.pan = { scr: 1, run: function (dt) { t += dt; var e = ease(Math.min(1, t / 0.7)); W.cam.x = a0[0] + (tc[0] - a0[0]) * e; W.cam.y = a0[1] + (tc[1] - a0[1]) * e; } };
  ev('world:cafe:bond:actors'); setTimeout(function () { actSay(stu, 'Just one bite\u2026', 1600); setTimeout(function () { br.classList.add('lift'); br.style.opacity = 0; celLoop(stu, 'cafe_stu_bread', 0, { once: 1, frames: [0, 1, 2], ms: 280 }); /* v4.72: he lifts the glowing bread in his own hands */ ev('world:cafe:bond:lift');
    scene(null, CAF_SC.bond, function () { var px0 = (STORY.bond(SAVE) || {}).px || 0; bondAsk('mini_mb_cafe', function (L2) { var pk = ((STORY.bond(SAVE) || {}).picks || {}).mini_mb_cafe || 'balanced'; var gained = ((STORY.bond(SAVE) || {}).px || 0) - px0; ev('world:cafe:bond:act:' + pk); act(pk, function () { if (gained) bxpPop(gained, false); /* v4.46 t1049u: show Bond XP after the acted beat so it is visible */ if (L2 && L2.length) scene(null, L2, end); else end(); }); }); }); }, 1300); }, 700);
  var act = function (pk, cb) { var near = P(660, 470);
    if (pk === 'fierce') { var hit = function () { AU.play('hit', { gain: 0.8 }); br.style.transition = 'none'; br.style.left = (stu.x - 14) + 'px'; br.style.top = (stu.y - SPH * 0.62) + 'px'; br.style.zIndex = 100 + Math.round(stu.y) + 5; br.classList.remove('lift'); br.style.opacity = 1; void br.offsetWidth; br.style.transition = ''; br.classList.add('fly'); celLoop(stu, 'cafe_stu_cower', 0, { ms: 190 }); actSay(stu, 'Hey!', 1000); ev('world:cafe:bond:knock'); setTimeout(cb, 1100); };
      if (!runUp([], false, hit, { x: near[0], y: near[1] })) { r.x = near[0]; r.y = near[1]; place(r, 0); hit(); } return; }
    if (pk === 'strategic') { var vm = P(505, 360); walkTo(vm[0], vm[1], true, false); setTimeout(function () { AU.play('place'); ev('world:cafe:bond:vend'); walkTo(near[0], near[1], true, false); setTimeout(function () { br.classList.add('swap'); celLoop(stu, 'cafe_stu_eat', 0, { ms: 320 }); AU.play('tap'); actSay(stu, '\u2026Huh. Tastes normal.', 1500); ev('world:cafe:bond:swap'); setTimeout(cb, 1600); }, 1300); }, 1300); return; }
    walkTo(near[0], near[1], true, false); setTimeout(function () { actSay(r, 'Put it down. It\u2019s what\u2019s making you sick.', 1800); setTimeout(function () { celLoop(stu, 'cafe_stu_bread', 0, { once: 1, frames: [2, 1, 0], ms: 260, restart: 1, done: function () { br.classList.remove('lift'); br.style.opacity = ''; celLoopOff(stu); waddle(stu, 0, Math.PI / 2); } }); actSay(stu, '\u2026Okay.', 1200); ev('world:cafe:bond:talk'); setTimeout(cb, 1300); }, 1900); }, 1200); };
  var end = function () { var pk = ((STORY.bond(SAVE) || {}).picks || {}).mini_mb_cafe, d = P(110, 450); ev('world:cafe:bond:exit:' + (pk || ''));
    if (pk !== 'strategic') br.classList.add('out'); actTo(stu, d[0], d[1], pk === 'fierce' ? 155 : 180, function () { fin(); }); setTimeout(function () { if (!stu.gone) fin(); }, 4500); };
  var fin = function () { if (stu.gone) return; stu.gone = 1; S.e.bond = 1; save(); stu.el.remove(); br.remove(); W.pan = null; W.scrCam = null; W.scr = 0; W.cut = 0; W.dlg = false; ev('world:cafe:bond:end'); }; }
function cafArrive(k) { var S = cafS(), b = beaten('mb_cafe'); if (cafHide(k)) { libPend(function () { cafBondScene(); }); return; }
  if (k === 'dining' && !b) { cafBoss(); return; } /* the fight starts on room entry (Ernest) */
  if (S.e[k]) return; S.e[k] = 1; save(); var L = CAF_SC['in_' + k], after = null; if (!L) return;
  if (k === 'line') after = function () { helpTip('cafedg', { t: 'The Cafeteria', h: '<p>The <b>lunch shutter</b> to the Dining Hall is down.</p><p>Find the three crates of possessed bread: the <b>Walk-in Cooler</b>, the <b>Loading Dock</b> and the <b>Bakery</b>. <b>Lift</b> one, carry it to the Kitchen\u2019s <b>disposal chute</b>. No running with a crate, and a fight knocks it back.</p><p>Each crate has a <b>guard</b> who walks the room, stopping to look round at each corner. Stay out of his cone and behind the furniture. If he <b>spots</b> you he shouts for backup: <b>five on one</b>. Catch him from behind and it\u2019s just him.</p><p>The Break Room is a <b>safe room</b>.</p>' }); };
  libPend(function () { scene(null, L, typeof cafHushAfter === 'function' ? cafHushAfter(k, after) : after); }); } /* sun3-dread-cafe: E1 / E2 play right after the room line */
function cafBoss() { if (beaten('mb_cafe') || W._cafBossPend) { ev('world:cafe:boss:dup'); return; } W._cafBossPend = 1; var S = cafS(), first = !S.e.dining, m = MINIS.find(function (q) { return q.id === 'mb_cafe'; }), R = CAFG.dining; W.path = []; W.ryo.v = 0; ev('world:cafe:boss:auto:' + (first ? 1 : 0)); if (first) { S.e.dining = 1; save(); }
  libPend(function () { W._cafBossPend = 0; if (beaten('mb_cafe') || cafRoom() !== 'dining') return; var k0 = lw(R, CAFP.dining[0].at), tc = camAt(k0[0], k0[1] + 60), a0 = [W.cam.x, W.cam.y], t = 0; W.dlg = true; W.pan = { scr: 1, run: function (dt) { t += dt; var e = ease(Math.min(1, t / 0.8)); W.cam.x = a0[0] + (tc[0] - a0[0]) * e; W.cam.y = a0[1] + (tc[1] - a0[1]) * e; } }; ev('world:cafe:boss:pan');
    var go = function () { if (beaten('mb_cafe') || cafRoom() !== 'dining') { W.dlg = false; return; } W.bossCamHold = 1; if (typeof libBossCam === 'function') libBossCam(); W.dlg = false; var up = lw(R, [640, 360]); walkTo(up[0], up[1], true, false); /* a short controlled walk-up, then the challenge */ setTimeout(function () { if (beaten('mb_cafe') || cafRoom() !== 'dining') return; miniDialog(m, { base: 1, away: function () { W.bossCamHold = 0; if (typeof libBossCamOff === 'function') libBossCamOff(); if (cafRoom() === 'dining' && !beaten('mb_cafe')) cafDoor('gS'); } }); }, 700); };
    setTimeout(function () { if (first) bossEnt('mb_cafe', typeof cafMotive === 'function' ? cafMotive(cafBossLines()) : cafBossLines(), go); else go(); }, 850); }); }
function cafBack(win, st) { if (W.carry) cafDrop('fight'); if (!win && typeof grdDismiss === 'function') grdDismiss(); if (typeof cafStakeBack === 'function' && st) cafStakeBack(win, st); /* sun3-dread-cafe */ }
function cafPost(done) { W.dlg = true; AU.play('shatter', { gain: 0.8 }); wSparks(); ev('world:cafe:post');
  if (cafRoom() === 'dining') { var o = W.libN && W.libN.kurata, a = lw(CAFG.dining, CAFP.dining[0].at); if (o && o.el) o.el.remove(); var s = celKneel('kurata', 0, 'lkneel'); if (s) { s.x = a[0]; s.y = a[1]; place(s, 0); W.libN.kurata = s; ev('world:cafe:kneel'); } }
  if (typeof cafDinersWake === 'function') cafDinersWake(); var _ct = typeof cafTallyHtml === 'function' && cafS().hush && cafS().hush.seen ? [['', lnote('THE MANIFEST \u00b7 the Cafeteria', cafTallyHtml())]] : [];
  scene(null, (typeof cafPostLines === 'function' ? cafPostLines() : CAF_SC.post).concat(_ct), function () { var S = cafS(); S.f.ref = 1; save(); if (typeof cafTallyFreeze === 'function') cafTallyFreeze(); W.dlg = false; if (done) done(); }); }
/*CAFHUSH_BEGIN*/
/* sun3-dread-cafe: the Cafeteria stakes, "Seconds" (Ernest t3402u build approval, t3517u overnight build, t3520u Bando's influence; plan /workspace/sun3/dread/CAFE_PLAN.md).
 * Source: tools/dread/cafe_stakes.js, spliced here by tools/ch1final/dread_cafe_edits.py (edit THAT, never index.html).
 * Kurata's rule: NOBODY LEAVES WITHOUT SECONDS. The library systems with the same numbers (LIB_HUSH): TICKETS (= the library's Cards, strike-rules t1282u: seen and not winning round one / seen and running out = +1, a clean win from behind = -1 floor 0; was: a fight in the open,
 * stepping in or stamping a conduit = +1; a quiet win from behind = -1; 1 ticket notice x0.8, 2 tickets call-in x1.4), a SECONDS CALL at 3 tickets (= the Haul:
 * the tannoy reads a name, two servers walk in to take that student to the van; walk into them to stop it), REST in the Break Room (sofa or a machine,
 * once per visit: -1 ticket, +1 bell; 3 bells = the van leaves early, off screen), THE MANIFEST (= the Roll), the tally, the conduit.
 * WHO CAN BE LOST: Haru (Kitsune BOY challenger) is CAF_MOMENT and never Lost: if E1 goes his way he is FED (one more for Kurata, like the Wing's invitations).
 * Nao, Yuma and Rui (E2, the van line) and Itsuki (E3, the baker) are generic: lost for good, even off screen. Sota is never here.
 * NEW (t3520u): SECONDS, Kurata's lunch bell. Every student fed or sent out on the van tonight rings his bell one turn sooner (9 -> 5 at most)
 * and the gray diner who gets up for seconds is 2 HP tougher. The BAKERY LINE (E3): stamp it out (loud, +1 ticket) and the baker wakes and
 * Kurata fights without his conduit; leave it and it feeds him (every 3rd turn heal 3, +1 harder).
 * Event-driven: no standing per-frame systems beyond one distance check while an event walks (cafHushFrame). */
var CAF_ROLL = ['haru', 'nao', 'yuma', 'rui', 'itsuki'];
var CAF_ROLL_AT = { haru: 'line', nao: 'dock', yuma: 'dock', rui: 'dock', itsuki: 'bakery' };
var CAF_MOMENT = { haru: 1 };
var CAF_HNM = { haru: 'Taniguchi Haru', nao: 'Ishii Nao', yuma: 'Kondo Yuma', rui: 'Ogawa Rui', itsuki: 'Kubo Itsuki' };
var CAF_BODY = { haru: 'cafe_stu', nao: 'art_gen', yuma: 'cafe_stu', rui: 'art_gen', itsuki: 'cafe_stu' };
var CAF_SEC = { bell: 9, min: 5, perFed: 1, jhp: 5, jhpPer: 2 };
var CAF_HV = { line: [[700, 450]], kitchen: [[600, 700]] }; /* spare spots that fill at 2 tickets */
NM.nao = 'Ishii Nao'; NM.yuma = 'Kondo Yuma'; NM.rui = 'Ogawa Rui'; NM.itsuki = 'Kubo Itsuki'; NM.cafsrv = 'Server'; PT.cafsrv = 'bully4_fig';
if (typeof BOND_FIGHT !== 'undefined') BOND_FIGHT.mini_mb_cafe = 1; /* the Break Room pick pays out at Kurata (BOND_PAY: fierce +2 first attack, strategic one free redraw, compassionate +5 Spirit) */
function cafId(id) { id = String(id || ''); return id === 'cafe_stu' ? 'haru' : id; }
function cafH() { var S = cafS(), h = S.hush; if (!h || typeof h !== 'object') h = S.hush = {}; h.noise = Math.max(0, +h.noise || 0); h.bells = h.bells | 0; h.fed = h.fed | 0;
  ['roll', 'def', 'pend', 'found'].forEach(function (q) { if (!h[q] || typeof h[q] !== 'object') h[q] = {}; });
  CAF_ROLL.forEach(function (id) { if (!h.roll[id]) h.roll[id] = 'held'; });
  if (!h.mig) { h.mig = 1; if (beaten('mb_cafe')) CAF_ROLL.forEach(function (id) { if (h.roll[id] === 'held') h.roll[id] = 'saved'; }); } /* older saves: Kurata already down */
  return h; }
function cafHushLive() { return !beaten('mb_cafe'); }
function cafCards() { return cafHushLive() ? Math.max(0, Math.min(LIB_HUSH.cap, Math.floor(cafH().noise + 1e-6))) : 0; }
function cafRollN(st) { var h = cafH(); return CAF_ROLL.filter(function (id) { return h.roll[id] === st; }).length; }
function cafLostId(id) { id = cafId(id); if (!CAF_HNM[id]) return false; var T = SAVE.cafTally; if (T && T.lost) return T.lost.indexOf(id) >= 0; var h = typeof cafS === 'function' ? cafS().hush : null; return !!(h && h.roll && h.roll[id] === 'lost'); }
function cafFirst(id) { return (CAF_HNM[id] || '').split(' ').slice(-1)[0]; }
function cafRiskHeld() { var h = cafH(); return CAF_ROLL.filter(function (q) { return h.roll[q] === 'held'; }); }
function cafAwayHeld() { return cafRiskHeld().filter(function (q) { return !CAF_MOMENT[q]; }); }
function cafSay(who, t) { libPend(function () { if (typeof comment === 'function') comment([[who, t]]); else toast(t); }); }
function cafFeedN() { return hushBossFeed('cafe').lost; }
/* the one noise entry point (tickets) */
function cafNoise(kind, w) { if (!cafHushLive()) return 0; var h = cafH(), c0 = cafCards(); w = w == null ? 1 : +w || 0;
  h.noise = Math.max(0, Math.min(LIB_HUSH.cap, h.noise + w)); var c1 = cafCards(); save(); ev('world:cafe:noise:' + kind + ':' + c1); cafHushFoes(); cafHushHud();
  if (c1 > c0 && c1 === 1) cafSay('aoi', sprWhy(kind) + 'That punched a ticket. The servers notice us faster now.');
  else if (c1 > c0 && c1 === 2) cafSay('aoi', sprWhy(kind) + 'Two tickets. More of them, and they call each other in.');
  if (c1 >= LIB_HUSH.cap && c1 > c0 && !h.haulDue) { h.haulDue = 1; save(); libPend(cafHaul); }
  return c1; }
function cafQuiet(kind) { if (!cafHushLive()) return; var h = cafH(); if (h.noise <= 0) { ev('world:cafe:quiet:' + kind + ':0'); return; } h.noise = Math.max(0, h.noise - 1); save(); ev('world:cafe:quiet:' + kind + ':' + cafCards()); cafHushFoes(); cafHushHud();
  cafSay('aoi', 'From behind, nobody saw. One ticket off.'); }
function cafHushFoes() { if (!cafRoom()) return; var c = cafCards(); (W.dgF || []).forEach(function (f) { if (!f || !f.id || f.grd) return; if (c >= 1) { var N0 = ntc(f.id); f.N = Object.assign({}, N0, { t: N0.t * LIB_HUSH.noticeK }); } else delete f.N; f.grpK = c >= 2 ? LIB_HUSH.grpK : 1; }); }
/* fight() hook: noise in the open, Kurata's HP / free move / bell / conduit from tonight's count */
function cafHushFight(ctx, foes, n, boss) { if (boss || !ctx || !cafHushLive()) return;
  if (ctx.mini === 'mb_cafe') { if (ctx.toughHp) return; var F = hushBossFeed('cafe'), CH = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {}; if (F.hp) { ctx.toughHp = (((CH.mb_cafe || {}).hp) | 0 || 28) + F.hp; ev('world:cafe:kurata:hp:' + ctx.toughHp); }
    if (F.freeMove) { ctx.foeOpen = 1; ev('world:cafe:kurata:open'); }
    ctx.serveO = cafSeconds(F.lost); ev('world:cafe:kurata:bell:' + ctx.serveO.bell + ':' + ctx.serveO.jhp);
    if (cafH().cond) { ctx.crackOff = 1; ev('world:cafe:kurata:nocond'); } return; }
  if (ctx.dg !== 'cafe' || ctx.mini || ctx.sqItem) return; var h = cafH();
  if (!ctx.cafev) { if (ctx.amb && ctx.amb.side === 'back') { ctx.cafq = 1; ev('world:cafe:fight:quiet'); } else sprFront(ctx); }
  if (!h.heavy || ctx.toughHp) return; var CH2 = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {};
  ctx.toughHp = foes.map(function (id) { var b = n === 3 ? GROUP3_HP : (((CH2[id] || CH2[String(id).replace(/g$/, '')] || {}).hp) | 0) || 18; return b + LIB_HUSH.heavyHp; }); ev('world:cafe:heavy:' + ctx.toughHp.join(',')); }
function cafSeconds(n) { n = n | 0; return { bell: Math.max(CAF_SEC.min, CAF_SEC.bell - n * CAF_SEC.perFed), jhp: CAF_SEC.jhp + n * CAF_SEC.jhpPer }; }
function cafKurPst(pst) { if (!pst) return pst; if (typeof bondPst === 'function') pst = bondPst(pst, 'mini_mb_cafe'); if (!cafHushLive()) return pst; var n = cafRollN('saved');
  if (n) pst.spPlus = (pst.spPlus | 0) + Math.min(LIB_HUSH.ryoCap, n * LIB_HUSH.ryoPerSaved); if (n >= LIB_HUSH.redrawAt) pst.freeDisc = Math.max(pst.freeDisc | 0, 1); ev('world:cafe:kurata:pst:' + n + ':' + cafFeedN()); return pst; }
function cafLose(id, how) { var h = cafH(); /* kbspread: Haru (E1) is taken like everyone else on the Manifest: Lost for good (old saves that were only FED keep that outcome) */ if (h.roll[id] === 'lost') return; h.roll[id] = 'lost'; save(); ev('world:cafe:lost:' + id + ':' + how); if (typeof playStudentTakenCutscene === 'function' && !_takenCur && !W.cut) { setTimeout(function () { playStudentTakenCutscene(id); }, 180); } if (typeof ch1DropPop === 'function') setTimeout(function () { ch1DropPop(); }, 760);
  var s = W.cafN && W.cafN[id]; if (s && cafRoom() === CAF_ROLL_AT[id]) { libFade(s); delete W.cafN[id]; h.found[id] = 1; save(); } cafHushHud(); }
function cafFeed(id, how) { var h = cafH(); if (h.fed) return; h.fed = 1; save(); ev('world:cafe:fed:' + id + ':' + how); cafHushHud(); }
function cafSave(id, how) { var h = cafH(); if (h.roll[id] === 'lost') return; h.roll[id] = 'saved'; save(); ev('world:cafe:saved:' + id + ':' + how); cafHushHud(); }
/* ---- actors ---- */
function cafActor(img, x, y, fa, cls) { var s = intSprite(img, SPH, cls || 'lnpc'); s.el.dataset.cel = 1; s.x = x; s.y = y; place(s, 0); waddle(s, 0, fa == null ? Math.PI / 2 : fa); (W.cafA = W.cafA || []).push(s); return s; }
function cafKid(id, x, y, fa, hollow) { var b = CAF_BODY[id] || 'cafe_stu', s = cafActor(b + '_map', x, y, fa); s.el.dataset.npc = id === 'haru' ? 'cafe_stu' : id; s.nm = CAF_HNM[id]; if (hollow) s.el.classList.add('hollow'); return s; }
function cafWalker(s, id) { var b = CAF_BODY[cafId(id)] || 'cafe_stu'; if (!s || !s.el || !IMG[b + '_walk']) return s; if (s.cel || s.el.dataset.loop) { try { celLoopOff(s); } catch (e) {} } return s; }
function cafStash() { W.cafStash = (W.dgF || []).slice(); W.dgF = []; W.cafStash.forEach(function (f) { f.path = []; }); }
function cafUnstash() { var L = W.cafStash || []; W.cafStash = null; if (!cafRoom()) return; L.forEach(function (f) { if (f.s && f.s.el && f.s.el.parentNode) { f.stun = 1.5; if (!f.grd) { f.st = 'scan'; f.wait = 1; } f.sus = 0; (W.dgF = W.dgF || []).push(f); } }); }
function cafDoorAt(k, d) { var R = CAFG[k], D = R.doors[d]; return lw(R, D.land || D.at); }
function cafWalkOut(s, k, d, spd) { if (!s) return; var p = cafDoorAt(k, d); cafWalker(s); actTo(s, p[0], p[1], spd || 110, function () { libFade(s); }); setTimeout(function () { libFade(s); }, 9000); }
function cafNear(L) { var r = W.ryo; return L.some(function (q) { return q && q.el && q.el.parentNode && !q.gone && Math.hypot(q.x - r.x, q.y - r.y) < LIB_HUSH.stopR; }); }
/* ---- E1 "Seconds": the Lunch Line (Haru is fed, live and interruptible) ---- */
function cafE1Due() { var h = cafH(); return cafHushLive() && cafRoom() === 'line' && !h.def.e1 && cafDone() === 0 && !W.cafE1; }
function cafCam(L) { if (L) { if (!W.cafCamOn) W.cafCf0 = W.camFocus; W.cafCamOn = 1; W.camFocus = [W.ryo].concat(L); } else if (W.cafCamOn) { W.cafCamOn = 0; W.camFocus = W.cafCf0 || null; W.cafCf0 = null; } } /* the event frames itself: Ryo and the people it is about */
function cafE1(after) { if (!cafE1Due()) { if (after) after(); return; } var R = CAFG.line, P = function (x, y) { return lw(R, [x, y]); }; cafStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:cafe:e1:start');
  var d0 = P(150, 410), k0 = P(150, 470), d = cafActor('bully4_map', d0[0], d0[1], 0, 'dgfoe'), s = cafKid('haru', k0[0], k0[1], 0); d.el.dataset.npc = 'cafsrv'; d.nm = 'Server'; W.cafN.haru = s; W.cafE1 = { d: d, s: s, pre: 1, after: after }; cafCam([d, s]);
  var c1 = P(800, 372), c2 = P(860, 360), n = 0, at = function () { if (++n < 2) return; waddle(s, 0, -Math.PI / 2); waddle(d, 0, Math.PI);
    actSay(s, 'I had mine. I\u2019m full. Please.', 1700); setTimeout(function () { actSay(d, 'Seconds.', 1200); AU.play('place', { gain: 0.5 }); setTimeout(function () { celLoop(s, 'cafe_stu_cower', 0, { ms: 200 }); setTimeout(function () { W.dlg = true;
      scene(null, CAF_HS.e1, function () { W.dlg = false; cafE1Walk(); }); }, 900); }, 1300); }, 1800); };
  scene(null, CAF_HS.e1_in, function () { W.dlg = true; actTo(d, c2[0], c2[1], 130, at); actTo(s, c1[0], c1[1], 130, at); }); }
function cafE1Walk() { var E = W.cafE1; if (!E || E.stop) return; E.pre = 0; var s = E.s, d = E.d, R = CAFG.line, door = lw(R, [150, 440]); try { celLoopOff(s); } catch (e) {} s.el.classList.add('hollow'); ev('world:cafe:e1:walk'); E.t0 = performance.now();
  actTo(s, door[0], door[1] + 24, 64, function () { cafE1End('obey'); }); actTo(d, door[0] + 6, door[1] - 26, 64, null); clearTimeout(W.cafE1Bk); W.cafE1Bk = setTimeout(function () { cafE1End('obey'); }, 16000); }
function cafE1Stop() { var E = W.cafE1; E.stop = 1; clearTimeout(W.cafE1Bk); [E.d, E.s].forEach(function (q) { q.actT = (q.actT | 0) + 1; waddle(q, 0, Math.atan2(W.ryo.y - q.y, W.ryo.x - q.x)); }); var h = cafH(); h.pend.e1 = 1; save(); cafCam(null); cafNoise('defy', 1); ev('world:cafe:e1:stop');
  scriptedFight({ key: 'cafe1', lines: CAF_HS.e1_stop, grp: ['bully4'], foe: E.d, focus: [E.d, E.s], ctx: { dg: 'cafe', dgk: 'cafe1', dgm: W.inside.id, cafev: 'e1' } }); }
function cafE1End(how) { var E = W.cafE1; if (!E || E.stop) return; E.stop = 1; W.cafE1 = null; clearTimeout(W.cafE1Bk); cafCam(null); var h = cafH(); h.def.e1 = 'obey'; save(); ev('world:cafe:e1:' + how);
  libFade(E.d); libFade(E.s); delete W.cafN.haru; cafLose('haru', how); if (cafRoom() !== 'line') { W.cafStash = null; return; }
  W.dlg = true; scene(null, CAF_HS.e1_obey, function () { W.dlg = false; cafUnstash(); cafBoardIntro(E.after); }); }
/* ---- E2 "The Count": the Loading Dock (three gray first-years walk to the van; each one who boards is gone) ---- */
var CAF_E2 = { start: [[930, 760], [990, 770], [1040, 760]], van: [900, 352], srv: [1040, 440], gap: 1100 };
function cafE2Due() { var h = cafH(); return cafHushLive() && cafRoom() === 'dock' && !h.def.e2 && ['nao', 'yuma', 'rui'].some(function (q) { return h.roll[q] === 'held'; }) && !W.cafE2; }
function cafE2(after) { if (!cafE2Due()) { if (after) after(); return; } var R = CAFG.dock, h = cafH(), P = function (q) { return lw(R, q); }; cafStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:cafe:e2:start');
  var sv = P(CAF_E2.srv), d = cafActor('bully3_map', sv[0], sv[1], Math.PI / 2, 'dgfoe'); d.el.dataset.npc = 'cafsrv'; d.nm = 'Server';
  var ids = ['nao', 'yuma', 'rui'].filter(function (q) { return h.roll[q] === 'held'; }), K = ids.map(function (id, i) { var p = P(CAF_E2.start[i]); var s = cafKid(id, p[0], p[1], -Math.PI / 2, 1); W.cafN[id] = s; return s; });
  W.cafE2 = { d: d, ids: ids, K: K, n: 11 + (3 - ids.length) - 1, after: after, boarded: [] }; cafCam([d].concat(K));
  scene(null, CAF_HS.e2, function () { W.dlg = false; cafE2Walk(); }); }
function cafE2Walk() { var E = W.cafE2, R = CAFG.dock, v = lw(R, CAF_E2.van); ev('world:cafe:e2:walk'); cafSay('aoi', 'Walk into them to stop it. Or let them board.');
  E.K.forEach(function (s, i) { E['t' + i] = setTimeout(function () { if (!W.cafE2 || E.stop) return; actTo(s, v[0], v[1] + 18, 64, function () { cafE2Board(i); }); }, i * CAF_E2.gap); });
  clearTimeout(W.cafE2Bk); W.cafE2Bk = setTimeout(function () { E.K.forEach(function (s, i) { if (E.boarded.indexOf(i) < 0) cafE2Board(i); }); }, 15000); }
function cafE2Board(i) { var E = W.cafE2; if (!E || E.stop || E.boarded.indexOf(i) >= 0) return; E.boarded.push(i); var id = E.ids[i], s = E.K[i]; E.n++; actSay(E.d, ['Eleven.', 'Twelve.', 'Thirteen.'][Math.max(0, Math.min(2, E.n - 11))], 1100); AU.play('place', { gain: 0.4 });
  libFade(s, 500); delete W.cafN[id]; cafLose(id, 'van'); ev('world:cafe:e2:board:' + id);
  if (E.boarded.length >= E.K.length) cafE2End(); }
function cafE2End() { var E = W.cafE2; if (!E || E.stop) return; E.stop = 1; W.cafE2 = null; clearTimeout(W.cafE2Bk); cafCam(null); var h = cafH(); h.def.e2 = 'obey'; h.found.dock = 1; save(); ev('world:cafe:e2:obey');
  setTimeout(function () { if (cafRoom() !== 'dock') { W.cafStash = null; return; } W.dlg = true; AU.play('door', { gain: 0.7 }); scene(null, CAF_HS.e2_obey, function () { W.dlg = false; cafWalkOut(E.d, 'dock', 'gE', 110); cafUnstash(); if (E.after) E.after(); }); }, 1200); }
function cafE2Near() { var E = W.cafE2; if (!E || E.stop) return false; return cafNear([E.d].concat(E.K.filter(function (s, i) { return E.boarded.indexOf(i) < 0; }))); }
function cafE2Stop() { var E = W.cafE2; E.stop = 1; clearTimeout(W.cafE2Bk); E.K.forEach(function (s, i) { clearTimeout(E['t' + i]); s.actT = (s.actT | 0) + 1; }); E.d.actT = (E.d.actT | 0) + 1; waddle(E.d, 0, Math.atan2(W.ryo.y - E.d.y, W.ryo.x - E.d.x)); var h = cafH(); h.pend.e2 = 1; save(); cafCam(null); cafNoise('defy', 1); ev('world:cafe:e2:stop:' + E.boarded.length);
  scriptedFight({ key: 'cafe2', lines: CAF_HS.e2_stop, grp: ['bully3'], foe: E.d, focus: [E.d].concat(E.K.filter(function (s, i) { return E.boarded.indexOf(i) < 0; })), ctx: { dg: 'cafe', dgk: 'cafe2', dgm: W.inside.id, cafev: 'e2' } }); W.cafE2Ref = E; }
/* ---- E3 "A Line from the Other Side": the Bakery (the conduit and the baker) ---- */
var CAF_COND = { bakery: [[128, 280, 150, 724]], dining: [[632, 226, 648, 600]] }; /* [x0,y0,x1,y1] in pic units: the strips */
function cafE3Due() { var h = cafH(); return cafHushLive() && cafRoom() === 'bakery' && !h.def.e3 && h.roll.itsuki === 'held' && W.cafN && W.cafN.itsuki && !W.dlg; }
function cafE3() { var h = cafH(), s = W.cafN.itsuki; h.def.e3 = 'seen'; save(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:cafe:e3:start'); var C = W.cafCond || []; var q = CAF_COND.bakery[0], m = lw(CAFG.bakery, [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]); cafCam([s, { el: s.el, x: m[0], y: m[1] }]);
  scene(null, CAF_HS.e3a, function () { W.dlg = true; C.forEach(function (e) { e.classList.add('dim'); }); s.el.classList.remove('hollow'); try { celLoopOff(s); } catch (e) {} waddle(s, 0, 0); AU.play('tick', { gain: 0.4 });
    setTimeout(function () { actSay(s, '\u2026What time is it?', 1500); setTimeout(function () { actSay(s, '\u2026I only meant to taste one.', 1700); setTimeout(function () { C.forEach(function (e) { e.classList.remove('dim'); }); s.el.classList.add('hollow'); celLoop(s, 'cafe_stu_idle', 0, { ms: 300 }); waddle(s, 0, Math.PI); AU.play('swish', { gain: 0.5 });
      scene(null, CAF_HS.e3b, function () { W.dlg = false; cafCam(null); cafHushTagsKick(); }); }, 1900); }, 1700); }, 600); }); }
function cafCondAsk() { var h = cafH(); if (h.cond || !cafHushLive()) { scene(null, [['', '<p class="dim">The line under the tiles is dull now. It still points at the Dining Hall.</p>']]); return; } ev('world:cafe:ask:cond'); W.dlg = true;
  dialog('<b>The line under the tiles</b><p>It hums under the ovens and runs off toward the Dining Hall. The baker kneads at the end of it.</p><p class="dim">Stamping it out is loud (a ticket). The baker wakes, and Kurata loses what it feeds him.</p>',
    [['Leave it', function () { W.dlg = false; ev('world:cafe:pick:cond:leave'); }], ['Stamp it out', function () { W.dlg = false; ev('world:cafe:pick:cond:stamp'); cafCondBreak(); }, 'hot']], 'ryo', {}); } /* 'ryo' = his painted serious bust (dlgPtUrl -> ptPaintUrl); PT.ryo is the grinning board figure */
function cafCondBreak() { var h = cafH(); h.cond = 1; save(); AU.play('hit', { gain: 0.8 }); var wl = document.getElementById('world'); if (wl && wl.animate && !(ST.set && ST.set.shake === false)) wl.animate([{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 -2px' }, { translate: '0 0' }], { duration: 240 });
  (W.cafCond || []).forEach(function (e) { e.classList.add('dull'); }); ev('world:cafe:cond:break'); cafNoise('defy', 1); var s = W.cafN && W.cafN.itsuki;
  W.dlg = true; scene(null, CAF_HS.cond_break, function () { W.dlg = false; if (s && cafH().roll.itsuki === 'held') { s.el.classList.remove('hollow'); try { celLoopOff(s); } catch (e) {} cafSave('itsuki', 'cond'); cafWalkOut(s, 'bakery', 'gS', 120); delete W.cafN.itsuki; } cafHushTagsKick(); }); }
/* the crate out of the Bakery loosens him too */
function cafHushLift(k) { var h = cafH(); if (!cafHushLive() || k !== 'bakery' || h.roll.itsuki !== 'held') return; var s = W.cafN && W.cafN.itsuki; cafSave('itsuki', 'crate'); ev('world:cafe:itsuki:crate');
  libPend(function () { W.dlg = true; scene(null, CAF_HS.itsuki_wake, function () { W.dlg = false; if (s) { s.el.classList.remove('hollow'); try { celLoopOff(s); } catch (e) {} cafWalkOut(s, 'bakery', 'gS', 120); delete W.cafN.itsuki; } }); }); }
function cafHushTagsKick() { if (typeof tagsBuild === 'function') try { tagsBuild(); } catch (e) {} }
/* ---- the SECONDS CALL (the Haul, server skin) ---- */
function cafHaul() { var h = cafH(); h.haulDue = 0; save(); if (!cafHushLive()) return; var k = cafRoom();
  var id = cafRiskHeld().filter(function (q) { return !CAF_MOMENT[q] && CAF_ROLL_AT[q] === k && W.cafN && W.cafN[q] && W.cafN[q].el && W.cafN[q].el.parentNode; })[0] || cafAwayHeld()[0];
  h.noise = LIB_HUSH.resetTo; h.heavy = 1; save(); cafHushHud(); cafHushFoes();
  if (!id) { ev('world:cafe:haul:none'); W.dlg = true; scene(null, CAF_HS.haul_none, function () { W.dlg = false; }); return; }
  var here = !!(k && CAF_ROLL_AT[id] === k && W.cafN && W.cafN[id] && W.cafN[id].el && W.cafN[id].el.parentNode);
  ev('world:cafe:haul:' + id + ':' + (here ? 'here' : 'away')); W.dlg = true; AU.play('tick', { gain: 0.7, rate: 0.7 });
  scene(null, cafHaulLines(id, here), function () { W.dlg = false; if (here) cafHaulWalk(id); else cafLose(id, 'away'); }); }
function cafHaulLines(id, here) { return [['', '<p class="dim">The kitchen tannoy clicks on. A flat voice: <b>\u201c' + CAF_HNM[id] + '. Seconds. The van.\u201d</b></p>'],
  here ? ['aoi', 'They\u2019re coming for ' + cafFirst(id) + '. Get between them, or let them pass.', { mood: 'neutral' }] : ['aoi', 'That was our noise. Somebody else goes out on the van.', { mood: 'sad' }],
  here ? ['ryo', 'Not while I\u2019m here.', { mood: 'neutral' }] : ['ryo', '{slow}\u2026I heard.{/slow}', { mood: 'neutral' }]]; }
function cafHaulDoor(k) { var R = CAFG[k]; return Object.keys(R.doors).filter(function (d) { return d !== 'exit' && !R.doors[d].lock; })[0] || 'exit'; }
function cafHaulWalk(id) { var k = cafRoom(), dn = cafHaulDoor(k), door = cafDoorAt(k, dn), v = W.cafN[id], n = 0, E = [];
  ['bully4', 'bully3'].forEach(function (b, i) { var s = cafActor(b + '_map', door[0] + (i ? 28 : -28), door[1], -Math.PI / 2, 'dgfoe'); s.el.dataset.npc = 'cafsrv'; E.push(s);
    actTo(s, v.x + (i ? 40 : -40), v.y + 12, 105, function () { if (++n < 2) return; var H = W.cafHaul; if (H && H.id === id) H.tm = setTimeout(function () { cafHaulMarch(id); }, 1900); }); });
  W.cafHaul = { id: id, esc: E, door: door, t0: performance.now() }; /* t0: a short grace so servers walking in past Ryo at the door are not a step-in */ clearTimeout(W.cafHaulBk); W.cafHaulBk = setTimeout(cafHaulEnd, 9000);
  cafSay('aoi', 'Walk into them to stop it. Or let them pass.'); }
function cafHaulMarch(id) { var H = W.cafHaul; if (!H || H.id !== id || H.fight) return; var v = W.cafN && W.cafN[id]; ev('world:cafe:haul:march:' + id);
  if (v) { try { celLoopOff(v); } catch (e) {} v.el.classList.add('hollow'); actTo(v, H.door[0], H.door[1], 90, function () { cafHaulEnd(); }); } else H.tm = setTimeout(cafHaulEnd, 1600);
  H.esc.forEach(function (s, i) { actTo(s, H.door[0] + (i ? 30 : -30), H.door[1] + 10, 90, null); }); }
function cafHaulNear() { var H = W.cafHaul; if (!H || H.fight || performance.now() - (H.t0 || 0) < 1500) return false; return cafNear(H.esc.concat([W.cafN && W.cafN[H.id]])); }
function cafHaulEnd() { var H = W.cafHaul; if (!H || H.fight) return; W.cafHaul = null; clearTimeout(W.cafHaulBk); clearTimeout(H.tm); var v = W.cafN && W.cafN[H.id];
  if (v) libFade(v); H.esc.forEach(function (s) { libFade(s); }); cafLose(H.id, 'here'); }
function cafHaulStop() { var H = W.cafHaul; H.fight = 1; clearTimeout(W.cafHaulBk); clearTimeout(H.tm); H.esc.concat([W.cafN && W.cafN[H.id]]).forEach(function (s) { if (s) s.actT = (s.actT | 0) + 1; }); cafNoise('defy', 1); var r = W.ryo;
  var foe = H.esc.slice().sort(function (a, b) { return Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y); })[0];
  scriptedFight({ key: 'chaul', lines: CAF_HS.haul_stop, grp: ['bully4', 'bully3'], foe: foe, focus: H.esc.concat([W.cafN && W.cafN[H.id]]).filter(Boolean), ctx: { dg: 'cafe', dgk: 'chaul', dgm: W.inside.id, cafev: 'haul', cafHaul: H.id } }); }
/* ---- back() -> cafStakeBack (called from cafBack) ---- */
function cafStakeBack(win, st) { var c = st.ctx || {}, ok = win && !st.escaped, h;
  if (ok && c.cafq) cafQuiet('fight'); sprFrontEnd(c, ok, cafNoise, st); /* strike-rules */
  if (!cafHushLive() && c.cafev !== 'haul') return false; h = cafH();
  if (c.cafev === 'haul') { var id = c.cafHaul, H = W.cafHaul; W.cafHaul = null; if (H) H.esc.forEach(function (s) { libFade(s, 300); });
    if (ok) { cafSave(id, 'haul'); libPend(function () { W.dlg = true; scene(null, CAF_HS.haul_won.map(function (l) { return [l[0], l[1].replace(/\{name\}/g, cafFirst(id)), l[2]]; }), function () { W.dlg = false; var v = W.cafN && W.cafN[id]; if (v && cafRoom() === CAF_ROLL_AT[id]) { v.el.classList.remove('hollow'); cafWalkOut(v, cafRoom(), cafRoom() === 'bakery' ? 'gS' : cafHaulDoor(cafRoom()), 120); delete W.cafN[id]; } }); }); }
    else cafLose(id, 'haulfight'); return true; }
  if (c.cafev === 'e1') { delete h.pend.e1; var E1 = W.cafE1; W.cafE1 = null; if (ok) { h.def.e1 = 'fight'; save(); cafSave('haru', 'fight'); libPend(function () { cafUnstash(); W.dlg = true; if (E1 && E1.d) { libFade(E1.d, 600); ev('world:beaten:gone:cafe:e1'); } /* W2H-BEATGONE */ scene(null, CAF_HS.e1_win, function () { W.dlg = false; var s = W.cafN && W.cafN.haru; if (s) { s.el.classList.remove('hollow'); cafWalkOut(s, 'line', 'gE', 120); delete W.cafN.haru; } cafBoardIntro(E1 && E1.after); }); }); }
    else { h.def.e1 = 'fled'; save(); W.cafStash = null; if (E1) { libFade(E1.d); libFade(E1.s); } delete W.cafN.haru; cafLose('haru', 'fled'); libPend(function () { cafBoardIntro(E1 && E1.after); }); } return true; }
  if (c.cafev === 'e2') { delete h.pend.e2; var E2 = W.cafE2Ref; W.cafE2Ref = null; W.cafE2 = null; var left = E2 ? E2.ids.filter(function (q, i) { return E2.boarded.indexOf(i) < 0; }) : [];
    if (ok) { h.def.e2 = 'fight'; save(); left.forEach(function (q) { cafSave(q, 'fight'); }); libPend(function () { cafUnstash(); W.dlg = true; if (E2 && E2.d) { libFade(E2.d, 600); ev('world:beaten:gone:cafe:e2'); } /* W2H-BEATGONE */ scene(null, E2 && E2.boarded.length ? CAF_HS.e2_win_late : CAF_HS.e2_win, function () { W.dlg = false; left.forEach(function (q) { var s = W.cafN && W.cafN[q]; if (s) { s.el.classList.remove('hollow'); cafWalkOut(s, 'dock', 'gS', 120); delete W.cafN[q]; } }); if (E2 && E2.after) E2.after(); }); }); }
    else { h.def.e2 = 'fled'; h.found.dock = 1; save(); W.cafStash = null; left.forEach(function (q) { var s = W.cafN && W.cafN[q]; if (s) libFade(s); delete W.cafN[q]; cafLose(q, 'fled'); }); if (E2) libFade(E2.d); } return true; }
  /* any other fight in the Bakery while the baker is still gray: won = the noise shakes him loose; lost or fled = they feed him again */
  if (cafRoom() === 'bakery' && h.roll.itsuki === 'held' && W.cafN && W.cafN.itsuki) { var s3 = W.cafN.itsuki;
    if (ok) { cafSave('itsuki', 'fight'); libPend(function () { W.dlg = true; scene(null, CAF_HS.itsuki_wake, function () { W.dlg = false; s3.el.classList.remove('hollow'); try { celLoopOff(s3); } catch (e) {} cafWalkOut(s3, 'bakery', 'gS', 120); delete W.cafN.itsuki; }); }); }
    else { cafLose('itsuki', 'bakeryfight'); libPend(function () { W.dlg = true; scene(null, CAF_HS.itsuki_lost, function () { W.dlg = false; }); }); } return false; }
  return false; }
/* ---- arrivals, triggers, the frame ---- */
function cafHushAfter(k, after) { if (k === 'line' && cafE1Due()) return function () { cafE1(after); }; if (k === 'dock' && cafE2Due()) return function () { cafE2(after || function () { scene(null, CAF_HS.dock_tip); }); }; return after; }
function cafHushArrive(k) {
  W.cafRestArm = k === 'staff' ? 'staff' : null; if (!cafHushLive()) { cafHushHud(); return; } var h = cafH();
  CAF_ROLL.forEach(function (id) { if (h.roll[id] === 'lost' && CAF_ROLL_AT[id] === k && !h.found[id] && id !== 'nao' && id !== 'yuma' && id !== 'rui') { h.found[id] = 1; save(); ev('world:cafe:empty:' + id); libPend(function () { W.dlg = true; scene(null, cafEmptyLines(id), function () { W.dlg = false; }); }); } });
  if (k === 'dock' && h.def.e2 && !h.found.dock && ['nao', 'yuma', 'rui'].some(function (q) { return h.roll[q] === 'lost'; }) && S0dock()) { h.found.dock = 1; save(); libPend(function () { W.dlg = true; scene(null, cafEmptyLines('dock'), function () { W.dlg = false; }); }); }
  if (k === 'line' && cafDone() >= 2 && !h.def.hum) { h.def.hum = 1; save(); libPend(function () { scene(null, CAF_HS.hum); }); }
  cafHushHud(); }
function S0dock() { return !!W.inside && cafRoom() === 'dock' && !W.cafE2; }
function cafHushFrame(dt) { var k = cafRoom(); if (!k) return false; if (W.dlg || W.dgFight) return false;
  if (W.cafHaul && cafHaulNear()) { cafHaulStop(); return true; }
  if (W.cafE1 && !W.cafE1.pre && !W.cafE1.stop && cafNear([W.cafE1.d, W.cafE1.s])) { cafE1Stop(); return true; }
  if (W.cafE2 && cafE2Near()) { cafE2Stop(); return true; }
  if (k === 'bakery' && cafE3Due()) { var s = W.cafN.itsuki; if (Math.hypot(s.x - W.ryo.x, s.y - W.ryo.y) < 220) { cafE3(); return true; } }
  return false; }
function cafEmptyLines(id) { var t = { haru: 'A tray sits on the counter, one bite gone.', itsuki: 'The baker\u2019s cap lies by the rack. The dough is still rising.', dock: 'Three pairs of indoor shoes by the van\u2019s back step. Nobody came back for them.' }[id];
  return [['', '<p class="dim">' + t + '</p>'], ['aoi', id === 'dock' ? 'They\u2019re on their way to the gym. We were too slow.' : 'We were too slow for ' + cafFirst(id) + '.', { mood: 'sad' }], ['ryo', '{slow}Then we stop being slow.{/slow}', { mood: 'neutral' }]]; }
/* ---- REST in the Break Room (sofa or a machine, once per visit) ---- */
function cafRestUse(kind) { var k = cafRoom(); if (!cafHushLive() || k !== 'staff' || W.cafRestArm !== 'staff' || (kind !== 'sit' && cafCards() <= 0)) { ev('world:cafe:rest:skip:' + kind); return false; }
  W.cafRestArm = null; var h = cafH(); var noise0 = h.noise; var took = 1; h.noise = Math.max(0, h.noise - LIB_HUSH.bellWipe); took = h.noise < noise0; h.bells = Math.min(LIB_HUSH.bellsMax, h.bells + 1); save(); ev('world:cafe:rest:' + kind + ':' + h.bells); cafHushHud();
  var t = h.bells >= LIB_HUSH.bellsMax ? 'Third bell. That\u2019s the van leaving.' : 'A bell, out in the kitchen. Someone is timing our break.';
  if (typeof comment === 'function') comment([['', '<span class="dim">' + (took ? 'One ticket off. ' : '') + 'Out in the kitchen, a bell rings once.</span>'], ['aoi', t]]); else toast((took ? 'One ticket off. ' : '') + 'A bell rings (' + h.bells + '/3).');
  if (h.bells >= LIB_HUSH.bellsMax) libPend(cafBellsColl); return true; }
function cafBellsColl() { var h = cafH(); if (h.def.coll) return; h.def.coll = 'bells'; var Wd = cafAwayHeld().filter(function (q) { return !(cafRoom() === CAF_ROLL_AT[q] && W.cafN && W.cafN[q]); }); save(); ev('world:cafe:bells:coll:' + Wd.length);
  W.dlg = true; scene(null, Wd.length ? [['', '<p class="dim">The bell rings a third time. Out back, an engine turns over. The tannoy reads: <b>\u201c' + Wd.map(function (id) { return CAF_HNM[id]; }).join('. ') + '. The van.\u201d</b></p>'], ['aoi', 'He didn\u2019t wait for us. We rested too long.', { mood: 'sad' }], ['ryo', '{slow}No more breaks.{/slow}', { mood: 'neutral' }]]
    : [['', '<p class="dim">The bell rings a third time. Out back, an engine idles. No name is read.</p>']], function () { W.dlg = false; Wd.forEach(function (id) { cafLose(id, 'bells'); }); }); }
/* ---- dressing: the conduit strips, the hollow figures (E3 baker, E4 diners) ---- */
var CAF_DIN = [[250, 300, 'cafe_stu'], [400, 300, 'art_gen'], [820, 300, 'art_gen'], [960, 300, 'cafe_stu'], [330, 470, 'art_gen'], [900, 470, 'cafe_stu']];
function cafCondEl(R, q, cls) { var cx = (q[0] + q[2]) / 2, a = lw(R, [cx, q[1]]), b = lw(R, [cx, q[3]]), L = Math.max(24, Math.hypot(b[0] - a[0], b[1] - a[1])), e = fcrEl('wprop ccond fcrk ' + (cls || ''), a, Math.atan2(b[1] - a[1], b[0] - a[0]), L, { seed: 'caf_' + q[0] + '_' + q[1], w: 3.8, amp: 7, br: 5, bl: [30, 70], h: 120, peak: 0.5, run: 40, pool: 22, pulse: 1 }); e.style.zIndex = 40; layer.appendChild(e); W.ints.push({ el: e }); (W.cafCond = W.cafCond || []).push(e); return e; }
function cafHushLeft(k) { if (W.cafE1) cafE1End('left'); var E2 = W.cafE2; if (E2) E2.K.forEach(function (s, i) { if (E2.boarded.indexOf(i) < 0) cafE2Board(i); }); } /* walking out mid-event: they are taken */
function cafHushSig() { var h = cafS().hush; return h && h.def ? (h.def.e3 ? 'e' : '') + (h.cond ? 'c' : '') : ''; }
function cafHushPop(k) { cafHushLeft(k); cafCam(null); var R = CAFG[k], h = cafH(); W.cafN = {}; W.cafCond = []; W.cafE1 = null; W.cafE2 = null; W.cafDin = []; (W.cafA || []).forEach(function (q) { if (q.el && q.el.parentNode) q.el.remove(); }); W.cafA = [];
  var live = cafHushLive(), b = beaten('mb_cafe');
  (CAF_COND[k] || []).forEach(function (q) { var e = cafCondEl(R, q, (k === 'bakery' && h.cond) || b ? 'dull' : ''); });
  if (k === 'line' && cafDone() >= 2 && live) { var sh = layer.querySelector('.cshut'); if (sh) sh.classList.add('hum'); }
  if (!live) return;
  if (k === 'bakery' && h.roll.itsuki === 'held') { var a = lw(R, [215, 722]), s = cafKid('itsuki', a[0], a[1], Math.PI, 1); celLoop(s, 'cafe_stu_idle', 0, { ms: 300 }); W.cafN.itsuki = s; }
  if (k === 'dining') CAF_DIN.forEach(function (p, i) { var q = lw(R, [p[0], p[1]]), s = cafActor(p[2] + '_map', q[0], q[1], Math.PI / 2); s.el.classList.add('hollow', 'cdiner'); s.el.dataset.npc = 'diner'; W.cafDin.push(s); });
  if (cafCards() >= 2 && CAF_HV[k] && dgShouldSpawn('cafe', 'mb_cafe')) CAF_HV[k].forEach(function (p, i) { var key = 'ch' + k + i, S = cafS(); if (S.f[key]) return; var id = CAF_FOES[i % 2], s = intSprite(id + '_map', SPH, 'dgfoe'); s.el.classList.add('foe'); var q = lw(R, p); s.x = q[0]; s.y = q[1]; place(s, 0); waddle(s, 0, Math.PI / 2);
    W.dgF.push({ key: key, id: id, s: s, hx: q[0], hy: q[1], tx: null, ty: null, wait: 0.6 + Math.random() * 1.5, st: 'walk', stun: 0 }); ev('world:cafe:fill:' + key); });
  cafHushFoes(); }
/* foesLate: the third patrol in the Line and the Kitchen once two crates are gone (plan section 4) */
var CAF_LATE = { line: [[110, 450]], kitchen: [[200, 650]] };
function cafFoeSpots(k, L) { if (!cafHushLive() || cafDone() < 2 || !CAF_LATE[k] || dgRefilled('cafe')) return L; return L.concat(CAF_LATE[k]); }
function cafEarly(k, L) { if (!cafHushLive() || dgRefilled('cafe') || (k !== 'line' && k !== 'kitchen')) return L; return L.slice(0, 2); }
/* after the win: the diners wake and leave by the Line door, the aisle line goes dull */
function cafDinersWake() { (W.cafCond || []).forEach(function (e) { e.classList.add('dull'); }); var R = CAFG.dining, d = cafDoorAt('dining', 'gS');
  (W.cafDin || []).forEach(function (s, i) { setTimeout(function () { s.el.classList.remove('hollow'); setTimeout(function () { actTo(s, d[0] + (i % 3 - 1) * 24, d[1] + 20, 110, function () { libFade(s); }); setTimeout(function () { libFade(s); }, 8000); }, 500); }, 250 * i); }); W.cafDin = []; ev('world:cafe:diners:wake'); }
/* ---- the pill (TICKETS / BELLS) and THE MANIFEST ---- */
function cafHushHud() { var e = document.getElementById('cafhush'), h = cafS().hush, on = cafHushLive() && !!cafRoom() && !!(h && h.seen);
  if (!on) { if (e) e.classList.remove('on'); return; }
  if (!e) { e = document.createElement('button'); e.id = 'cafhush'; e.type = 'button'; e.setAttribute('aria-label', 'Tickets and bells: show the manifest'); e.addEventListener('click', function (ev0) { ev0.stopPropagation(); if (!W.dlg && !W.cut) cafBoardCard(); }); (document.getElementById('world') || document.body).appendChild(e); }
  var c = cafCards(), b = cafH().bells, pip = function (n, t) { var s = ''; for (var i = 0; i < 3; i++) s += '<' + t + (i < n ? ' class="on"' : '') + '></' + t + '>'; return s; }, sig = c + ':' + b;
  if (e.dataset.sig !== sig) { e.dataset.sig = sig; e.innerHTML = '<b>TICKETS</b><span>' + pip(c, 'i') + '</span><b>BELLS</b><span>' + pip(b, 'u') + '</span>'; }
  e.className = 'on' + (c >= 2 ? ' hot' : ''); }
function cafBoardHtml() { var h = cafH(), here = CAF_ROLL.filter(function (id) { return h.roll[id] !== 'lost'; }), van = CAF_ROLL.filter(function (id) { return h.roll[id] === 'lost'; });
  var col = function (L, cls) { return L.length ? L.map(function (id) { return '<span class="lr ' + cls + '">' + CAF_HNM[id] + (id === 'haru' && (h.fed || h.roll.haru === 'lost') ? ' <i>(seconds)</i>' : '') + '</span>'; }).join('<br>') : '<span class="dim">\u2014</span>'; };
  return '<div class="atb"><div><b>STILL HERE</b>' + col(here, 'saved') + '</div><div><b>ON THE VAN</b>' + col(van, 'lost') + '</div></div><p class="dim">Tickets ' + cafCards() + '/3 \u00b7 Bells ' + h.bells + '/3. At three tickets, a name is read. Seen and not winning round one, or seen and running out: +1. Clean hit from behind: -1 (never below 0). Leaving resets nothing.</p>'; }
function cafBoardCard() { ev('world:cafe:board:card'); W.dlg = true; scene(null, [['', lnote('THE MANIFEST \u00b7 tonight', cafBoardHtml())]], function () { W.dlg = false; }); }
function cafBoardIntro(after) { var h = cafH(); if (h.seen || !cafHushLive()) { cafHushHud(); if (after) after(); return; } h.seen = 1; save(); ev('world:cafe:board:intro'); W.dlg = true; scene(null, [['', lnote('THE MANIFEST \u00b7 tonight', cafBoardHtml())]].concat(CAF_HS.board), function () { W.dlg = false; cafHushHud(); if (after) after(); }); }
/* new Looks / the dock board */
function cafHushAct(a) { var b = beaten('mb_cafe');
  if (a === 'look' && cafRoom() === 'dock') { var L = CAF_HS.l_dock.slice(); if (cafS().hush && cafH().seen) L.push(['', lnote('THE MANIFEST \u00b7 tonight', cafBoardHtml())]); scene(null, L); return true; }
  if (a === 'ccond') { cafCondAsk(); return true; }
  return false; }
function cafHushTags(out, k, id) { var h = cafS().hush; if (k === 'bakery' && cafHushLive() && h && h.def && h.def.e3) { var R = CAFG.bakery, r = lr(R, [110, 280, 170, 724]), at = lw(R, [150, 748]); out.push({ key: id + ':ccond', lab: h.cond ? 'Look' : 'Stamp', x: (r[0] + r[2]) / 2, y: r[1] + 120, below: false, ax: at[0], ay: at[1], R: 90, obj: r, act: { int: 'ccond', face: 3, id: 'int:ccond' } }); } }
/* ---- Kurata: the count, the post, the tally ---- */
function cafMotive(L) { if (!cafS().hush || !cafH().seen) return L; var n = cafFeedN(), sv = cafRollN('saved'), T, O = cafSeconds(n), pk = (((typeof STORY !== 'undefined' && STORY.bond) ? STORY.bond(SAVE) : {}) || {}).picks || {};
  T = n === 0 ? [['kurata', 'The van went out short tonight. {slow}\u2026How?{/slow}', { mood: 'calm' }], ['ryo', 'We kept them off your count.', { mood: 'neutral' }]]
    : [['kurata', LIB_NUMW[Math.min(5, n)] + ' more had seconds tonight. {slow}Every one of them full.{/slow}', { mood: 'calm' }], ['aoi', 'Every kid he feeds makes the lunch bell ring sooner.', { mood: 'neutral' }]];
  if (sv >= LIB_HUSH.redrawAt) T.push(['aoi', 'The ones we kept are with us, Kazan.', { mood: 'neutral' }]);
  var C = { fierce: 'You\u2019re still angry about that kid. Use it.', strategic: 'You\u2019ve got the room mapped. Good.', balanced: 'He\u2019s safe because you stayed. Hold onto that.' }[pk.mini_mb_cafe];
  if (C) T.push(['aoi', C, { mood: 'neutral' }]);
  ev('world:cafe:motive:' + n + ':' + sv + ':' + O.bell); var i = L.length >= 6 ? 6 : L.length; return L.slice(0, i).concat(T, L.slice(i)); }
function cafPostLines() { return CAF_SC.post.slice(); }
function cafTallyBase() { return 12 + (SAVE.libTally && SAVE.libTally.lost ? SAVE.libTally.lost.length : 0) + (SAVE.artTally && SAVE.artTally.lost ? SAVE.artTally.lost.length : 0); }
function cafTallyHtml() { var h = cafH(), by = function (st) { return CAF_ROLL.filter(function (id) { return h.roll[id] === st; }).map(function (id) { return CAF_HNM[id]; }); }, sv = by('saved'), fr = by('held'), lo = by('lost'), b0 = cafTallyBase();
  return (sv.length ? '<p><b>Kept off the van:</b> ' + sv.join(', ') + '</p>' : '') + (fr.length ? '<p><b>Woke when Kurata fell:</b> ' + fr.join(', ') + '</p>' : '') + (lo.length ? '<p class="lost"><b>Sent out on the van:</b> ' + lo.join(', ') + '</p>' : '<p><b>Sent out on the van:</b> nobody</p>') +
    (h.fed ? '<p class="dim">Haru ate his seconds.</p>' : '') + '<p class="dim">Before the Cafeteria: ' + b0 + '. Gone to the gym: ' + (b0 + lo.length) + '.</p>'; }
function cafTallyFreeze() { if (SAVE.cafTally || !cafS().hush || !cafS().hush.seen) return; var h = cafH(), by = function (st) { return CAF_ROLL.filter(function (id) { return h.roll[id] === st; }); };
  SAVE.cafTally = { saved: by('saved'), lost: by('lost'), freed: by('held'), fed: h.fed | 0, cond: h.cond | 0 }; save(); ev('world:cafe:tally:' + SAVE.cafTally.saved.length + ':' + SAVE.cafTally.lost.length + ':' + SAVE.cafTally.fed); cafHushHud(); }
function cafTallyNurse() { var T = SAVE.cafTally; if (!T || !T.lost) return null; var n = T.lost.length; ev('world:cafe:tally:nurse:' + n);
  return n ? ['aoi', LIB_NUMW[Math.min(5, n)] + ' more from the Cafeteria. Sent out on the van.', { mood: 'sad' }] : ['aoi', 'Nobody from the Cafeteria went out on the van.', { mood: 'neutral' }]; }
/* the event and boss text (16 words max per spoken line) */
var CAF_HS = {
  e1_in: [['', '<p class="dim">From the kitchen door, a server walks a first-year to the counter, one hand on his shoulder.</p>']],
  e1: [['', '<p class="dim">A fresh loaf on the tray. He shakes his head. The hand on his shoulder tightens.</p>'], ['aoi', '{slow}He said he was full.{/slow}', { mood: 'neutral' }], ['', '<p class="dim">The server turns him round, back toward the kitchen door. The color is already going out of his face.</p>']],
  e1_stop: [['ryo', 'He said he was full.', { hype: 1, mood: 'angry' }], ['cafsrv', 'Nobody leaves without seconds, Kazan.', { mood: 'neutral' }]],
  e1_obey: [['', '<p class="dim">The kitchen door swings shut behind them. A tray clatters somewhere inside.</p>'], ['ryo', '{slow}Then we cut the supply.{/slow} Crates first.', { mood: 'neutral' }]],
  e1_win: [['', '<p class="dim">The server goes down hard. The loaf rolls under the counter. The first-year blinks, pink in the face again.</p>'], ['cafe_stu', 'I\u2026 I said I was full.', { mood: 'neutral' }], ['ryo', 'Break Room. Stay there.{p} {slow}Then we cut the supply.{/slow} Crates first.', { mood: 'neutral' }]],
  e2: [['', '<p class="dim">Three first-years stand in single file by the dock door, gray to the eyes. A server waits at the van with a clipboard.</p>']],
  e2_obey: [['', '<p class="dim">The server checks his clipboard.</p>'], ['cafsrv', '{slow}One short.{/slow}', { mood: 'neutral' }], ['', '<p class="dim">The van doors shut. The engine turns over once and idles.</p>'], ['aoi', '{slow}That isn\u2019t bread going out.{/slow}', { mood: 'sad' }], ['ryo', '{quiet}Thirteen. Not one more.{/quiet}', { mood: 'neutral' }], ['aoi', 'Another one on rounds. Use the pallets.', { mood: 'neutral' }]],
  e2_stop: [['ryo', 'Get away from them.', { hype: 1, mood: 'angry' }], ['cafsrv', 'You\u2019re throwing my count off, Kazan.', { mood: 'neutral' }]],
  e2_win: [['', '<p class="dim">The clipboard skids under the van. The three first-years blink at each other, color creeping back.</p>'], ['aoi', 'Break Room, all of you. Don\u2019t eat anything.', { mood: 'neutral' }], ['ryo', '{quiet}Not one more.{/quiet}', { mood: 'neutral' }], ['aoi', 'Another one on rounds. Use the pallets.', { mood: 'neutral' }]],
  e2_win_late: [['', '<p class="dim">The clipboard skids under the van. The ones still on the dock blink, color creeping back.</p>'], ['aoi', 'We were too slow for the first. Break Room, the rest of you.', { mood: 'sad' }], ['ryo', '{quiet}Not one more.{/quiet}', { mood: 'neutral' }], ['aoi', 'Another one on rounds. Use the pallets.', { mood: 'neutral' }]],
  dock_tip: [['aoi', 'Another one on rounds. Use the pallets.', { mood: 'neutral' }]],
  e3a: [['', '<p class="dim">A straight purple line runs from under the ovens, down to a first-year in a baker\u2019s apron. He kneads nothing, gray to the eyes.</p>'], ['', '<p class="dim">The ovens click off. For a breath, the line dims.</p>']],
  e3b: [['', '<p class="dim">The ovens roar. The line flares. He\u2019s gray again, kneading, and the dough leans toward the light.</p>'], ['aoi', '{slow}Too straight to be a crack.{/slow} Someone cut that.', { mood: 'neutral' }], ['ryo', '{quiet}Gouki.{/quiet}', { mood: 'neutral' }], ['aoi', 'That line feeds Kurata. Stamp it out and he\u2019s weaker when we reach him.', { mood: 'neutral' }]],
  cond_break: [['', '<p class="dim">Ryo stamps down on the line. The tiles crack. The purple dies, and the ovens sputter out.</p>'], ['itsuki', '\u2026Why am I in the bakery?', { mood: 'neutral' }], ['aoi', 'Break Room. Go. That was loud, Kazan, but Kurata just lost his line.', { mood: 'neutral' }]],
  itsuki_wake: [['', '<p class="dim">The baker drops the dough. He looks at his hands like they belong to someone else.</p>'], ['aoi', 'Break Room. Go, while they\u2019re busy.', { mood: 'neutral' }]],
  itsuki_lost: [['', '<p class="dim">While Ryo was down, a server walked the baker out the back. The rack is empty.</p>'], ['aoi', 'They took him while we were down.', { mood: 'sad' }]],
  hum: [['', '<p class="dim">The shutter is humming now.</p>']],
  board: [['aoi', 'If they see you and you don\u2019t win round one, or you run out after they see you, that\u2019s a Ticket. Leaving never wipes one; a clean hit from behind takes one off. Three Tickets and a name is read. That student goes out on the van to Gouki.', { mood: 'neutral' }], ['aoi', 'Resting in the Break Room takes a Ticket off, but rings a Bell. Three Bells and the van leaves early.', { mood: 'neutral' }]],
  l_dock: [['', '<p class="dim">DELIVERY 6:00. IN: 500 melon bread. OUT, in heavy block capitals: TONIGHT 14. TO: GYM. NOTHING SHORT. \u2014 G.D.</p>'], ['aoi', '{slow}Gouki\u2019s hand.{/slow} He\u2019s sending them to himself.', { mood: 'neutral' }], ['ryo', '{quiet}Nothing short.{/quiet} He counts them like crates.', { mood: 'neutral' }]],
  haul_none: [['', '<p class="dim">The tannoy clicks. <b>\u201cNo names left on the list.\u201d</b> Then, quieter: <b>\u201cFind the noise.\u201d</b></p>'], ['aoi', 'Nobody left for the van. Now they hunt us.', { mood: 'neutral' }]],
  haul_stop: [['ryo', 'Let go of them.', { hype: 1, mood: 'angry' }], ['cafsrv', 'Name was read, Kazan. Seconds, then the van.', { mood: 'neutral' }]],
  haul_won: [['', '<p class="dim">The servers scatter. {name} is shaking, but still here.</p>'], ['aoi', '{name}, Break Room. Nobody\u2019s putting you on that van.', { mood: 'neutral' }]] };
NM.diner = 'Student';
/*CAFHUSH_END*/
function cafPortMark() { var S = cafS(); S.e.port = 1; save(); }
function cafPortAsk(onNo) { W.path = []; ev('world:cafe:port:ask'); dialog('<p class="dim">No leads. Go straight to the nurse\u2019s office?</p>', [['Yes, go to the nurse', function () { cafPortMark(); ev('world:cafe:port:yes'); cafPortNurse(); }], ['No, I\u2019ll walk', function () { cafPortMark(); W.dlg = false; ev('world:cafe:port:no'); if (onNo) onNo(); }]]); }
function cafPortNurse() { ev('world:cafe:port'); W.dlg = true; fadeBlack(function () { cafLeave(); intExit(true); var D = INT.room, b = D.spots.find(function (q) { return q.id === 'board'; }); roomIn({ restore: 1, at: [b.at[0] + 40, b.at[1], 2] }); W.inRet = nurseAt(); W.dlg = false; save(); }, function () { ev('world:cafe:port:in'); }); }
function cafExitPort() { var goOut = function () { W.dlg = true; ev('world:cafe:out'); intFade(function () { W.dlg = false; intExit(); }); }, S = cafS();
  /* clue-required NO LEADS beat still plays once; then the same Yes/No as the clue path */
  if (!S.e.clue) { S.e.clue = 1; save(); ev('world:cafe:clue'); scene(null, CAF_SC.clue, function () { scene(null, CAF_SC.port, function () { cafPortAsk(goOut); }); }); }
  else cafPortAsk(goOut); }
function cafFrame(dt) { if (!cafRoom()) return; if (typeof cafHushFrame === 'function' && cafHushFrame(dt)) return; /* sun3-dread-cafe */ (W.artW || []).forEach(function (w) { var s = w.s; if (!s.el || !s.el.parentNode) return; var mv = 0;
    if (!w.to) { w.wait -= dt || 0.016; if (w.wait <= 0) { var a = Math.random() * 6.283, d = 40 + Math.random() * 120, tx = w.hx + Math.cos(a) * d, ty = w.hy + Math.sin(a) * d * 0.6; if (okAt(tx, ty)) w.to = [tx, ty]; else w.wait = 0.5; } }
    else { var dx = w.to[0] - s.x, dy = w.to[1] - s.y, dd = Math.hypot(dx, dy), st = 34 * (dt || 0.016); if (dd < 2) { w.to = null; w.wait = 1.5 + Math.random() * 2.5; } else { var nx = s.x + dx / dd * Math.min(st, dd), ny = s.y + dy / dd * Math.min(st, dd); if (okAt(nx, ny) || !okAt(s.x, s.y)) { s.x = nx; s.y = ny; mv = Math.min(st, dd); w.fa = Math.atan2(dy, dx); } else w.to = null; } }
    waddle(s, mv, w.fa != null ? w.fa : Math.PI / 2); if (!w.seen && mv) { w.seen = 1; ev('world:cafe:roam:' + w.id); } });
  if (W.carry) { W.run = false; cafCarryEl(); }
  if (cafRoom() === 'dining' && beaten('mb_cafe') && !W.dlg && !W.busy && !cafS().e.sporkShiny && !gearGate('spork') && gearOpen('spork')) {
    var shinAt = lw(CAFG.dining, [725, 410]); if (Math.hypot(W.ryo.x - shinAt[0], W.ryo.y - shinAt[1]) < 140) cafMaybeShiny();
  }
  if (!tagsLive() || W.cool > 0.6 && !W.libPend) return; if (W.libPend) { var p = W.libPend; W.libPend = null; p(); } }
function cafTags(id, D) { var k = D.cafe, S = cafS(), out = [], b = beaten('mb_cafe');
  D.spots.forEach(function (s) { if (TRANS[s.id] || s.id === 'exit') return;
    if (s.id === 'search') { if (!b || gearGate('spork') || !gearOpen('spork') || Math.hypot(W.ryo.x - s.at[0], W.ryo.y - s.at[1]) > 110) return; out.push({ key: id + ':search', lab: 'Search', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: 70, cls: ' srch', obj: s.r, act: { int: 'search', face: s.face, id: 'int:search' } }); return; }
    if (s.id === 'clue' && !b) return; if (s.id === 'counter' && !b) return; if (/^kit/.test(s.id) && cafKitDone(s.id)) return;
    if (s.id === 'crate' && (S.cr[k] || b || W.carry)) return; if (s.id === 'chute' && !W.carry) return;
    out.push({ key: id + ':' + s.id, lab: s.vm ? (s.vm === 'soda' ? 'Get drink' : 'Get food') : s.id === 'crate' ? 'Lift' : s.id === 'chute' ? 'Dump' : s.id === 'counter' ? 'Buy lunch' : 'Look', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: s.vm ? TAG_R.vm : LIB_OBJ_R, vm: !!s.vm, obj: s.r, act: { int: s.id, face: s.face, id: 'int:' + s.id } }); });
  if (k === 'dining' && b && !(typeof dgRefilled === 'function' && dgRefilled('cafe'))) { var a = lw(CAFG.dining, CAFP.dining[0].at); out.push({ key: id + ':n:kurata', lab: 'Talk', x: a[0], y: a[1] - SPH * 1.05 - 4, below: false, ax: a[0], ay: a[1] + 80, R: 110, cls: '', fn: function () { scene(null, CAF_SC.kurata2); } }); }
  (W.artW || []).forEach(function (w) { out.push({ key: id + ':n:' + w.id, lab: 'Talk', x: w.s.x, y: w.s.y - SPH * 1.05 - 4, below: false, ax: w.s.x, ay: w.s.y + 40, R: 110, cls: '', fn: function () { scene(null, CAF_SC['talk_' + w.id]); } }); });
  if (typeof sqCafeRationsTag === 'function') sqCafeRationsTag(out, k); if (typeof cafHushTags === 'function') cafHushTags(out, k, id); return out; }
function cafSig() { var k = cafRoom(); if (!k) return ''; var S = cafS(), w = (W.artW || []).map(function (q) { return Math.round(q.s.x / 60) + '.' + Math.round(q.s.y / 60); }).join(',');
  return ':cafe' + (typeof cafHushSig === 'function' ? cafHushSig() : '') + cafDone() + (W.carry || '-') + JSON.stringify(S.cr) + (beaten('mb_cafe') ? 1 : 0) + Object.keys(S.kit).join('') + w + (beaten('mb_cafe') && gearOpen('spork') ? 's' : ''); }
function cafMaybeShiny(then) {
  var S = cafS();
  if (S.e.sporkShiny || !beaten('mb_cafe') || gearGate('spork') || !gearOpen('spork')) { if (then) then(); return false; }
  S.e.sporkShiny = 1; save(); ev('world:cafe:shiny'); W.dlg = true;
  scene(null, [['ryo', 'Huh, something shiny on the tray rail.', { mood: 'neutral' }]], function () { if (then) then(); else W.dlg = false; });
  return true;
}
function cafAct(a) { var k = cafRoom(); if (!k) return; if (CAFG[k].doors[a]) { cafDoor(a); return; } if (typeof cafHushAct === 'function' && cafHushAct(a)) return; /* sun3-dread-cafe */
  if (a === 'search') { if (!gearOpen('spork') || gearGate('spork')) { if (typeof comment === 'function') comment([['ryo', 'It\u2019s empty.', { mood: 'neutral' }]]); else toast('It\u2019s empty.'); return; } cafMaybeShiny(function () { gearTry('spork', 'tray rail by the serving window'); }); return; }
  if (/^v_/.test(a)) { cafVend(a.slice(2)); return; } if (/^kit/.test(a)) { cafKit(a); return; }
  if (a === 'crate') { cafLift(k); return; } if (a === 'chute') { cafDump(); return; } if (a === 'counter') { cafLunch(); return; }
  if (a === 'look' && CAF_SC['l_' + k]) { scene(null, CAF_SC['l_' + k]); return; }
  if (a === 'menu') { scene(null, CAF_SC.menu); return; } if (a === 'notes') { scene(null, CAF_SC.notes); return; }
  if (a === 'clue') { var S = cafS(); S.e.clue = 1; save(); ev('world:cafe:clue'); cafMaybeShiny(function () { scene(null, CAF_SC.clue, function () { if (beaten('mb_cafe') && qReady() && !S.e.port) { scene(null, CAF_SC.port, function () { cafPortAsk(); }); } else { W.dlg = false; } }); }); return; } if (typeof comment === 'function') comment(SAY.hint.nothing); else toast('Nothing useful.'); }
/* the reopened counter (after Kurata): one hot lunch per playthrough (v6.5.66, Erik t575u): \u00a512, heals half your HP; win its eating game for full HP */
function cafLunch() { var h = MAXHP - SAVE.hp, had = !!cafS().e.lunch; ev('world:cafe:lunch:' + h + (had ? ':had' : ''));
  dialog('<b>Lunch counter</b><p>The line is moving again. ' + (had ? 'You already had your hot lunch. One per student.' : '<strong>Hot lunch</strong> \u00b7 \u00a5' + CAF_LUNCH + ': heals half your HP. Clean the plate for full HP. One per student.') + '</p><p class="vst"><span>HP: <b>' + SAVE.hp + '/' + MAXHP + '</b></span><span>Your yen: <b>\u00a5' + SAVE.items + '</b></span></p>',
    [['Not now', null], [had ? 'Already eaten' : h <= 0 ? 'You\u2019re full' : SAVE.items < CAF_LUNCH ? 'Buy \u00b7 need \u00a5' + CAF_LUNCH : 'Buy \u00a5' + CAF_LUNCH, function () { var S = cafS(); if (S.e.lunch || h <= 0 || SAVE.items < CAF_LUNCH) return; var h0 = SAVE.hp, add = Math.ceil(MAXHP * CAF_LUNCH_PCT); S.e.lunch = 1; SAVE.items -= CAF_LUNCH; SAVE.hp = Math.min(MAXHP, h0 + add); save(); hud(); bumpItems(); eatFx('\ud83c\udf71', 'Hot lunch', h0, 'Hot lunch. +' + (SAVE.hp - h0) + ' HP.'); ev('world:cafe:lunch:buy'); }, 'hot buy', had || h <= 0 || SAVE.items < CAF_LUNCH]]); }
function cafVmLeft(id) { var n = cafS().vm[id]; return n == null ? LIB_VM : n; }
function cafVend(id) { var v = (CAFG.staff.vend || []).find(function (q) { return q[0] === id; }), n = cafVmLeft(id); if (!v) return; ev('world:cafe:vend:' + id + ':' + n);
  if (v[1] === 'soda') { var c = SODA.cost; dialog('<b>Soda machine</b><p><strong>Soda</strong> (surprise flavour) \u00b7 \u00a5' + c + '.</p><p class="vst"><span>In this machine: <b>' + (n ? n + ' left' : 'SOLD OUT') + '</b></span><span>Your yen: <b>\u00a5' + SAVE.items + '</b></span></p>',
    [['Not now', null], [n ? (SAVE.items < c ? 'Buy \u00b7 need \u00a5' + c : 'Buy \u00a5' + c) : 'Sold out', function () { var S = cafS(), m = cafVmLeft(id); if (!m || SAVE.items < c) return; S.vm[id] = m - 1; SAVE.items -= c; SAVE.soda.ramune = (SAVE.soda.ramune | 0) + 1; save(); hud(); bumpItems(); AU.play('place'); vendFx(); cafVmPaint(); toast('Soda in the bag (' + sodaN() + ').'); ev('world:cafe:soda:' + id + ':' + S.vm[id]); if (typeof cafRestUse === 'function') cafRestUse('vend'); }, 'hot buy', !n || SAVE.items < c]]); return; } /* v6.5.66: greyed when short, like the other machines */
  var c2 = FOOD.cost, h = Math.ceil(MAXHP * FOOD.pct);
  dialog('<b>Food machine</b><p>\u00a5' + c2 + ' each, eaten on the spot: <b>+' + h + ' HP</b>. ' + (n ? n + ' left.' : '<b>SOLD OUT</b>') + ' Your yen: <b>\u00a5' + SAVE.items + '</b>.</p>',
    [['Not now', null]].concat(Object.keys(FOODS).map(function (f) { return [FOODS[f].ic + ' ' + FOODS[f].n, function () { var S = cafS(), m = cafVmLeft(id), h0 = SAVE.hp; if (!m || SAVE.items < c2 || SAVE.hp >= MAXHP) return; S.vm[id] = m - 1; SAVE.items -= c2; SAVE.hp = Math.min(MAXHP, SAVE.hp + h); save(); hud(); bumpItems(); cafVmPaint(); eatFx(FOODS[f].ic, FOODS[f].n, h0); ev('world:food:eat:' + f + ':' + S.vm[id]); if (typeof cafRestUse === 'function') cafRestUse('vend'); }, 'hot food', !n || SAVE.items < c2 || SAVE.hp >= MAXHP]; }))); }
function cafVmPaint() { document.querySelectorAll('#wisp .wvend[data-lv]').forEach(function (e) { e.classList.toggle('empty', !cafVmLeft(e.dataset.lv)); }); }
function cafKitDone(id) { var g = cafS().kit[id]; return g != null && !g.length; }
function cafKit(id) { var R = CAFG.staff, S = cafS(), left = S.kit[id] || R.kit.give.slice(), got = [];
  while (left.length && SAVE.heal.length < hSlots()) { var it = left.shift(); SAVE.heal.push(it); got.push(it); } S.kit[id] = left; save(); hud(); ev('world:cafe:kit:' + got.join(',') + ':' + left.length);
  if (!got.length) { toast('Your bag is full (' + hSlots() + ' health items). The kit will keep.'); return; }
  AU.play('place'); toast('First-aid kit: ' + got.map(function (q) { return HITEM[q].ic + ' ' + HITEM[q].n; }).join(', ') + '.'); if (!left.length && W.libKit) { var e = W.libKit.el; e.classList.add('out'); setTimeout(function () { e.remove(); }, 500); } }
function cafMap() { var S = cafS(), cur = cafRoom(), h = '<div class="pmap lmap"><svg viewBox="-1.15 -0.1 4.3 2.2" preserveAspectRatio="xMidYMid meet" aria-label="Cafeteria floor plan">';
  Object.keys(CAFG).forEach(function (k) { var R = CAFG[k], p = R.plan, seen = S.v[k], x = p[0], y = p[1], w = p[2] - p[0], hh = p[3] - p[1];
    h += '<rect class="' + (seen ? 'seen' : 'unk') + (R.safe ? ' safe' : '') + (k === cur ? ' cur' : '') + (k === 'dining' ? ' boss' : '') + '" x="' + (x + 0.03) + '" y="' + (y + 0.03) + '" width="' + (w - 0.06) + '" height="' + (hh - 0.06) + '" rx="0.06"/>';
    if (seen) { h += '<text x="' + (x + w / 2) + '" y="' + (y + hh / 2 + 0.06) + '">' + R.n.replace(/^Cafeteria \u00b7 /, '').replace(/ \(safe room\)/, '') + '</text>';
      Object.keys(R.doors).forEach(function (d) { var D = R.doors[d], dx = x + D.at[0] / R.pic[0] * w, dy = y + D.at[1] / R.pic[1] * hh, lk = D.lock === 'shutter' && !cafOpen(); h += '<circle class="dr' + (lk ? ' lk' : '') + (d === 'exit' ? ' ex' : '') + '" cx="' + dx.toFixed(3) + '" cy="' + dy.toFixed(3) + '" r="0.07"/>'; }); } });
  if (cur) { var R = CAFG[cur], p = R.plan; h += '<circle class="you" cx="' + (p[0] + W.ryo.x / (R.pic[0] * R.s) * (p[2] - p[0])).toFixed(3) + '" cy="' + (p[1] + W.ryo.y / (R.pic[1] * R.s) * (p[3] - p[1])).toFixed(3) + '" r="0.09"/>'; }
  return h + '</svg></div><p class="pnote">Cafeteria \u00b7 ' + Object.keys(CAFG).filter(function (k) { return S.v[k]; }).length + '/' + Object.keys(CAFG).length + ' rooms seen \u00b7 crates ' + cafDone() + '/3 \u00b7 <b class="sf">\u25a0</b> safe room. Leave by the Lunch Line\u2019s front doors.</p>'; }
/* the cafeteria's story: short lines (16 words max), under a minute of reading in a row */
var CAF_SC = {
  /* GGD-89 rooms */
  in_cooler: [['', '<p class="dim">The Walk-in Cooler. Breath turns white. A crate sits by the shelves, glowing through the slats.</p>'], ['aoi', 'There\u2019s a guard on rounds. {slow}Stay behind him.{/slow} If he sees us, he\u2019ll call the others.', { mood: 'neutral' }], ['@tip', 'cafguard', { t: 'Room guards', h: '<p>A guard walks a loop round each crate room and stops at the corners to look around. His view is the pale cone, and it turns with him.</p><p>Shelves, crates and counters block his view. Doorways are safe to peek from. Follow him from behind, or wait behind cover until he passes.</p><p>If he spots you (<b>!</b>) he shouts for backup and it\u2019s a fight against <b>five</b>. Reach him from behind unseen and it\u2019s just him. With a crate in your arms he sees farther and notices faster, and a fight sends the crate back.</p>' }]],
  in_dock: [['', '<p class="dim">The Loading Dock. A delivery van, back doors open. Pallets of melon bread, still warm.</p>']], /* sun3-dread-cafe: Aoi's tip plays after E2 */
  in_dish: [['', '<p class="dim">The Dish Room. The conveyor runs with nothing on it. Nobody\u2019s washed a tray in days.</p>']],
  in_bakery: [['', '<p class="dim">The Bakery. Both ovens roaring. Trays of melon bread cool on the racks, every one of them purple.</p>'], ['aoi', 'This is where it comes from. The crate\u2019s behind him.', { mood: 'neutral' }]],
  l_cooler: [['', '<p class="dim">KEEP CLOSED. CLOSED is scratched out, FULL written over it. Inside, every shelf is lunchboxes, each with a name in masking tape. None has been opened.</p>'], ['aoi', 'Every one of these has an owner.', { mood: 'neutral' }], ['ryo', 'Half those names are already up in his bleachers.', { mood: 'sad' }]],
  l_dock: [['', '<p class="dim">DELIVERY 6:00. Every morning. Same van, same order: 500 melon bread.</p>']],
  l_dish: [['', '<p class="dim">ORDER UP. The bell is taped over so it can\u2019t ring. On the rack, trays with names in masking tape. Most are crossed through in purple.</p>']],
  l_bakery: [['', '<p class="dim">MELON BREAD \u00d7500. The 5 has been gone over so many times the pen has torn the paper. Below it, in chalk: EVERY SEAT.</p>'], ['aoi', '{slow}Not the whole school\u2019s bread.{/slow} The whole school\u2019s seats.', { mood: 'neutral' }]],
  guard_lost: [['aoi', 'He\u2019s back on his rounds. Get behind him.', { mood: 'neutral' }]],
  in_line: [['', '<p class="dim">The cafeteria. Every tray is full of melon bread. Every chair is pushed in. The air is warm, like someone just stood up.</p>'], ['aoi', 'The bread is steaming purple.{p} {slow}That\u2019s not steam.{/slow}', { mood: 'neutral' }], ['ryo', 'And the shutter\u2019s down. Lunch is behind it.', { mood: 'neutral' }]],
  menu: [['', '<p class="dim">The menu board. TODAY: MELON BREAD. Underneath, in purple chalk: EAT.{p=500} {slow}Then, smaller: SECONDS.{/slow}</p>'], ['aoi', 'This is what he dropped off. He wants the whole school eating it.', { mood: 'neutral' }]],
  lift: [['', '<p class="dim">The crate is warm. Something inside it whispers about seconds.</p>'], ['aoi', 'The Kitchen has a disposal chute. Walk, Kazan. Don\u2019t drop it.', { mood: 'neutral' }]],
  in_kitchen: [['', '<p class="dim">Stoves on high. Pots bubbling purple. In the corner, a disposal chute gapes, and cold air climbs out of it.</p>']],
  in_staff: [['', '<p class="dim">The Break Room. Quiet. The bread smell stops at the door.</p>'], ['@tip', 'cafesafe', { t: 'Safe room', h: '<p>Nobody follows you in here. Each machine sells <b>3</b> items. The first-aid kit fills your health items once.</p>' }]],
  notes: [['', '<p class="dim">A staff rota. KURATA \u00b7 HEAD SERVER, every shift, all week. Every other name is crossed out in purple. Under them, first-years\u2019 names, one per shift, and beside each: NO BREAKS.</p>']],
  open: [['', '<p class="dim">The last crate drops. Out in the Lunch Line, a shutter rattles up.</p>'], ['aoi', 'The Dining Hall. He\u2019ll be serving.', { mood: 'neutral' }]],
  bond: [['', '<p class="dim">The first-year from the Lunch Line sits alone at a table, a glowing loaf halfway to his mouth.</p>'], ['aoi', 'Kazan. {fast}If he eats that, he\u2019s theirs again.{/fast}', { mood: 'neutral' }]],
  boss: [['', '<p class="dim">The Dining Hall. Students stand at the long tables, trays untouched, gray to the eyes. A big boy in a white apron stands at the serving window. A purple line runs down the aisle toward him.</p>'], ['kurata', 'You threw out Gouki\u2019s bread.{p} {slow}Three whole crates.{/slow}', { mood: 'calm' }], ['kurata', '{slow}That bread kept them sitting.{/slow} Now I\u2019ll keep them myself.', { mood: 'calm' }], ['aoi', 'Kurata. Head server. Gouki\u2019s man now.', { mood: 'neutral' }], ['ryo', 'Let them go.', { mood: 'neutral' }], ['kurata', '{slow}Sit down. There\u2019s seconds.{/slow}', { mood: 'calm' }],
    ['kurata', 'First-years go down easiest when they\u2019re still scared. G\u014dki likes them fresh\u2014and I don\u2019t serve cold plates.', { mood: 'smirk' }]],
  /* v6.5.35: Compassionate-only tail (CK1-CK3), appended by cafBossLines() before the fight */
  bossBalanced: [['ryo', '{slow}Kurata used to eat lunch with Gouki every day.{/slow} Gouki dropped him. He holds the line anyway.', { mood: 'neutral' }],
    ['aoi', 'Then hit hard enough to stop him.{p} I\u2019ll tell you when to let up.', { mood: 'neutral' }],
    ['ryo', 'Deal.', { mood: 'neutral' }]],
  post: [['', '<p class="dim">The tray hits the floor. Kurata sinks to his knees. The purple steam thins, and down the long tables the gray lifts from the students\u2019 faces.</p>'], ['ryo', 'Kurata. Where\u2019s Gouki now?', { mood: 'neutral' }], ['kurata', '{slow}He brought the crates himself. Twelve-thirty. Said I\u2019d never be hungry again.{/slow}', { mood: 'sad' }], ['kurata', '{slow}He\u2019s hungry too.{/slow} {quiet}Somebody feeds him, and it\u2019s never enough.{/quiet}', { mood: 'sad' }], ['', '<p class="dim">Kurata is out cold, still holding an empty tray.</p>'], ['ryo', 'He fed them till they stopped fighting it.', { mood: 'angry' }], ['aoi', 'Leave him. The window.', { mood: 'neutral' }],
    ['', '<p class="dim">The kitchen tannoy clicks on. Breathing, close to the mic.</p>', { pa: 'on' }], /* gouki-pa (Erik t1302u): was one PA line; ch1-script I-2/I-5 line kept verbatim */
    ['gouki', '{slow}Kurata. I\u2019ll eat without you.{/slow} Thirteen.', { pa: 1, mood: 'calm' }],
    ['aoi', 'He was your friend. He fed this whole school for you.', { mood: 'angry' }],
    ['gouki', '{slow}And now he\u2019s empty.{/slow} Empty things get thrown out.', { pa: 1, mood: 'angry' }],
    ['ryo', 'Save your breath, Gouki. You\u2019ll want it when I get there.', { mood: 'angry' }],
    ['gouki', '{slow}Come hungry, Kazan.{/slow} {shout}I always am.{/shout}', { pa: 1, mood: 'glare' }],
    ['', '<p class="dim">The tannoy clicks off. Down the long tables, nobody moves.</p>', { pa: 'off' }]],
  kurata2: [['', '<p class="dim">Kurata is out cold, still holding an empty tray.</p>']],
  /* v4.44 #14 (Ernest): after Kurata there is NO lead. They think back to the crowd at Gouki, then may quick-travel to the nurse. Reaffirmed by Ernest, Dec 2 2026 (t3395u), over the briefly approved order-pad lead: still NO lead after Kurata. His one line credits Gouki for the crates and names no place. */
  clue: [['', '<p class="dim">Behind the counter, the serving shutter slams cold. Across the yard, the south-east smog wall tears open toward the Sports Storehouse.</p>'],
    ['aoi', 'One wing left. Back to the clinic, then the Storehouse.', { mood: 'neutral' }]],
  port: [['aoi', 'Clinic first. Then we finish the last wing.', { mood: 'neutral' }]],
  talk_eat1: [['hina', 'I can taste food again. Real food. The counter\u2019s open, Kazan.', { mood: 'neutral' }]], talk_eat2: [['kenta', 'Hot plates at the counter. Twelve yen. Eat something, Kazan.', { mood: 'neutral' }]] };
function cafBossLines() {
  var L = (CAF_SC.boss || []).slice();
  if (typeof bondPathKey === 'function' && bondPathKey() === 'balanced') L = L.concat(CAF_SC.bossBalanced || []);
  return L;
}

NM.eat1 = 'Student'; NM.eat2 = 'Student';

/* ================= v4.47 THE SPORTS STOREHOUSE (Bando Rikiya's base) =================
 * Spliced into world.js by build.js at the FIELDDG marker. Four code-drawn cel rooms
 * (assets/cel_int/world/sf_*.webp, tools/v447/field.js): Equipment Bay (only in/out) >
 * Locker Corridor / Coach's Office (safe) / Outdoor Track. No keys: three HURDLES must be
 * lifted (no running) and placed on the track's lane marks. Bando never stops lapping a
 * crack. The same lap keeps going after the third hurdle, until Ryo and Aoi leave the room.
 * First track visit is a surprise sprint past you. The scene after the third hurdle is the exit,
 * the off-screen crash, and the still kneel. The fight then uses the bond path already chosen.
 * After he falls: starting-block Search = Red Hachimaki; warm-up = reason to return.
 * Geometry in PICTURE px. */
var FLDG = {
  bay: { n: 'Storehouse \u00b7 Equipment Bay', pic: [1152, 864], s: 1.0, plan: [1, 1, 2, 2],
    open: [[100, 155, 1050, 785]], block: [[180, 260, 340, 360], [780, 250, 980, 340], [160, 520, 450, 700], [128, 730, 172, 768]],
    doors: { exit: { r: [453, 790, 690, 850], at: [571, 828], face: 0, land: [571, 720, 3] }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'lockers:gS' },
      gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'coach:gW' }, gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'cage:gE' } },
    spots: [{ id: 'board', r: [700, 30, 980, 110], at: [840, 180], face: 3 }], foes: [[330, 470], [820, 560]], foesRf: [[600, 500]] }, /* v6568-rooms: +1 after refill; arrival stays a pair */
  lockers: { n: 'Storehouse \u00b7 Locker Corridor', pic: [1152, 864], s: 1.0, plan: [1, 0, 2, 1],
    open: [[100, 155, 1050, 785]], block: [[140, 200, 500, 420], [650, 200, 1010, 420]], /* v6.5.66 floorwalk: LANE 1 is chalk on the floor, walkable (spot fl:1) */
    doors: { gS: { r: [453, 800, 690, 850], at: [571, 828], land: [571, 700, 3], to: 'bay:gN' }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'track:gS' }, gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'showers:gE' }, gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'trainer:gW' } },
    spots: [{ id: 'lane', r: [520, 480, 630, 560], at: [575, 600], face: 3, fl: 1 }], foes: [[300, 650], [900, 650], [575, 500]] }, /* v6568-rooms */
  coach: { n: 'Storehouse \u00b7 Coach\u2019s Office (safe room)', pic: [1152, 864], s: 1.0, plan: [2, 1, 3, 2], safe: 1,
    open: [[100, 155, 1050, 785]], block: [[746, 150, 852, 300], [420, 480, 720, 580], [800, 600, 1000, 720]],
    doors: { gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'bay:gE' }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'trainer:gS' } },
    spots: [{ id: 'notes', r: [160, 40, 360, 140], at: [260, 200], face: 3 }],
    vend: [['f1', 'soda', 420, 300], ['f2', 'food', 505, 300]], kit: { id: 'kitF', r: [746, 150, 852, 300], at: [800, 335], give: ['gauze'] }, foes: [] },
  track: { n: 'Storehouse \u00b7 Outdoor Track', pic: [1280, 720], s: 1.2, plan: [1, -1.1, 2, -0.1],
    open: [[80, 140, 1200, 670]], block: [], /* v6568-bando: old accessory crate at SE grass removed (t732u); cap still drops from beating Bando */
    doors: { gS: { r: [581, 625, 694, 715], at: [637, 650], land: [637, 585, 3], to: 'lockers:gN' }, gE: { r: [1205, 380, 1265, 510], at: [1180, 445], to: 'booth:gW' } },
    spots: [{ id: 'warm', r: [200, 500, 280, 560], at: [240, 580], face: 3 },
      { id: 'slot0', r: [250, 350, 310, 410], at: [280, 430], face: 3 }, { id: 'slot1', r: [610, 170, 670, 230], at: [640, 250], face: 3 }, { id: 'slot2', r: [970, 350, 1030, 410], at: [1000, 430], face: 3 }], foes: [], foesRf: [[400, 350], [850, 500]] }, /* v6568-rooms: after the clear; never on the oval with Bando */
  /* GGD-89 (v6.5.66): four more rooms. The hurdles now live in the Cage / Showers / Trainer, each guarded by 2-3 roamers
   * (t587u/t588u: library rule, beaten = gone for the main quest via S.f; a kicked hurdle back in the Cage never respawns them). The Timing Booth lever slows Bando for a few seconds (reusable, with a cooldown). */
  cage: { n: 'Storehouse \u00b7 Equipment Cage', pic: [1152, 864], s: 1.0, plan: [0, 1, 1, 2],
    open: [[100, 155, 1050, 785]], block: [[150, 196, 420, 262], [480, 200, 640, 252], [740, 206, 880, 270], [150, 690, 360, 750]],
    doors: { gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'bay:gW' } },
    spots: [{ id: 'look', r: [120,  40,  290,  96], at: [300,  180], face: 3 }], hurdle: [300, 560], kick: { showers: [520, 600], trainer: [740, 600] }, foes: [[470, 520], [250, 440], [700, 470]] },
  showers: { n: 'Storehouse \u00b7 Showers', pic: [1152, 864], s: 1.0, plan: [0, 0, 1, 1],
    open: [[100, 155, 1050, 785]], block: [[300, 560, 700, 602], [770, 160, 790, 300]],
    doors: { gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'lockers:gW' } },
    spots: [{ id: 'look', r: [140,  20,  760,  150], at: [450,  200], face: 3 }], hurdle: [870, 650], foes: [[740, 650], [910, 470], [540, 700]] },
  trainer: { n: 'Storehouse \u00b7 Trainer\u2019s Room', pic: [1152, 864], s: 1.0, plan: [2, 0, 3, 1],
    open: [[100, 155, 1050, 785]], block: [[160, 196, 330, 320], [370, 196, 540, 320], [640, 420, 880, 494], [180, 560, 420, 620], [870, 186, 1010, 252]],
    doors: { gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'lockers:gE' }, gS: { r: [453, 800, 690, 850], at: [571, 828], land: [571, 700, 3], to: 'coach:gN' } },
    spots: [{ id: 'look', r: [180,  36,  400,  92], at: [350,  180], face: 3 }], hurdle: [800, 680], foes: [[630, 650], [960, 580], [300, 450]] }, /* v6568-rooms */
  booth: { n: 'Storehouse \u00b7 Timing Booth', pic: [1152, 864], s: 1.0, plan: [2, -1.1, 3, -0.1],
    open: [[100, 155, 1050, 785]], block: [[300, 186, 850, 280], [700, 600, 960, 660], [160, 600, 420, 640]],
    doors: { gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'track:gE' } },
    spots: [{ id: 'look', r: [300,  18,  850,  140], at: [575,  310], face: 3 }, { id: 'lever', r: [920, 70, 1000, 150], at: [960, 210], face: 3 }], foes: [], foesRf: [[250, 500], [850, 500]] }, /* v6568-rooms: after the clear; spikes and the lever stay free */ };
var FLDP = { track: [{ id: 'bando', at: [640, 300], block: [612, 280, 668, 320] }] };
var FLD_FOES = ['bully1', 'bully2'], FLD_HURDLES = ['cage', 'showers', 'trainer'], FLD_SLOTS = ['slot0', 'slot1', 'slot2'];
NM.bando = 'Bando Rikiya'; PT.bando = 'mb_field_fig'; /* dialogue portrait stays the painted fig; overworld is cel */ ARTK.mb_field = 'bando'; BW_IDS.bando = 1;
Object.keys(FLDG).forEach(function (k) { var R = FLDG[k], spots = [];
  Object.keys(R.doors).forEach(function (d) { var D = R.doors[d]; spots.push({ id: d, r: lr(R, D.r), at: lw(R, D.at), face: LIB_FACE[d] }); });
  (R.spots || []).forEach(function (s) { spots.push({ id: s.id, r: lr(R, s.r), at: lw(R, s.at), face: s.face, fl: s.fl ? 1 : 0 }); });
  if (R.hurdle) { var c = R.hurdle; spots.push({ id: 'hurdle', r: lr(R, [c[0] - 36, c[1] - 48, c[0] + 36, c[1] + 8]), at: lw(R, [c[0], c[1] + 40]), face: 3 }); }
  Object.keys(R.kick || {}).forEach(function (h) { var c = R.kick[h]; spots.push({ id: 'hk_' + h, r: lr(R, [c[0] - 36, c[1] - 48, c[0] + 36, c[1] + 8]), at: lw(R, [c[0], c[1] + 40]), face: 3 }); });
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s; spots.push({ id: 'v_' + v[0], r: [X - 26, Y - 100, X + 26, Y + 6], at: [X, Y + 26], face: 3, vm: v[1] }); });
  if (R.kit) spots.push({ id: R.kit.id, r: lr(R, R.kit.r), at: lw(R, R.kit.at), face: 3 });
  var first = R.doors.exit ? 'exit' : Object.keys(R.doors)[0];
  INT['sf_' + k] = { id: 'sf_' + k, n: R.n, w: Math.round(R.pic[0] * R.s), h: Math.round(R.pic[1] * R.s), src: 'world/sf_' + k + '.webp', cell: 15, dg: 'field', field: k, deep: 1, safe: R.safe ? 1 : 0,
    open: R.open.map(function (r) { return lr(R, r); }), base: R.block.map(function (r) { return lr(R, r); }), block: [], 'in': libLand(R, first), back: libLand(R, first), spots: spots };
  TAGS_IN['sf_' + k] = {}; });
function fldS() { var o = dgS('field'); ['e', 'v', 'vm', 'kit', 'hr', 'sl', 'f', 'kick'].forEach(function (q) { o[q] = o[q] && typeof o[q] === 'object' ? o[q] : {}; }); return o; }
function fldRoom() { var I = W.inside; return I && INT[I.id] && INT[I.id].field || null; }
function fldDone() { var S = fldS(); return FLD_SLOTS.filter(function (k) { return S.sl[k]; }).length; }
function fldOpen() { return fldDone() >= 3 || beaten('mb_field'); }
function fldBlocks(k) { var R = FLDG[k], D = INT['sf_' + k], out = D.base.slice(), S = fldS();
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s; out.push([X - 30, Y - 34, X + 30, Y]); });
  if (R.hurdle && !S.hr[k] && !S.kick[k] && !beaten('mb_field')) { var c = R.hurdle; out.push(lr(R, [c[0] - 28, c[1] - 20, c[0] + 28, c[1] + 6])); }
  Object.keys(R.kick || {}).forEach(function (h) { if (S.kick[h] && !S.hr[h] && !beaten('mb_field')) { var c = R.kick[h]; out.push(lr(R, [c[0] - 28, c[1] - 20, c[0] + 28, c[1] + 6])); } });
  if (k === 'track') { FLD_SLOTS.forEach(function (id) { if (S.sl[id]) { var sp = (R.spots || []).find(function (q) { return q.id === id; }); if (sp) out.push(lr(R, [sp.r[0] + 4, sp.r[1] + 4, sp.r[2] - 4, sp.r[3] - 4])); } });
    (FLDP.track || []).forEach(function (n) { if (n.block && !beaten('mb_field') && fldOpen()) out.push(lr(R, n.block)); }); }
  return out; }
function fldRegrid(k) { var D = INT['sf_' + k], bl = fldBlocks(k), sig = JSON.stringify(bl); if (D.bsig !== sig) { D.block = bl; D.bsig = sig; D.G = null; }
  if (W.inside && W.inside.id === D.id && !D.G) { D.G = intGrid(D); GRID = D.G.g; GW = D.G.gw; GH = D.G.gh; } }
function fldRet() { var m = MINIS.find(function (q) { return q.id === 'mb_field'; }); return m ? dgDoor(m) : nurseAt(); }
function fldGo(k, at) { fldRegrid(k); var out = !W.inside; intGo('sf_' + k, { at: at || INT['sf_' + k]['in'] }); if (out) W.inRet = fldRet();
  var S = fldS(); S.v[k] = 1; S.room = k; W.cool = Math.max(W.cool, 1.4); W.libArm = {}; fldPop(); save(); ev('world:field:room:' + k); fldArrive(k); if (typeof raceHushArrive === 'function') raceHushArrive(k); }
function fldEnter() { if (W.fading) return; W.path = []; W.dlg = true; ev('world:dg:enter:field'); if (beaten('mb_field')) dgMarkRefill('field'); /* the defeat step stays open until Bando is actually beaten */
  var first = !(SAVE.sc || {}).fldArr; if (first) { SAVE.sc = SAVE.sc || {}; SAVE.sc.fldArr = 1; save(); }
  var er = W.entRet; intFade(function () { W.dlg = false; fldGo('bay'); if (er) W.inRet = er; AU.play('door', { gain: 0.6 });
  }); }
/* v6.5.66 (Erik t536/t537/t538): no locker burst. Until the arrival fight is won, the bay's two bullies are not roamers:
 * they stand mid-room watching the door, react when Ryo comes in, walk up and both start one fight. After the win the bay
 * stays clear; once Bando is beaten the normal refill brings the two roamers back (sq_yuto). Flee / loss: they go back to
 * their marks and the scene plays again (next bay entry, or walking up to them). No teleport, no new loop. */
var FLD_ENT = { at: [[505, 430], [645, 430]], near: 150 };
function fldEntryPend() { var S = fldS(); return !S.e.entry && !beaten('mb_field') && !dgRefilled('field'); }
function fldEntFoes() { return (W.dgF || []).filter(function (f) { return f && f.fldEnt && f.s && f.s.el && f.s.el.parentNode; }); }
function fldEntStage() { /* fldPop (bay, pending): the pair on their marks, facing the door; stun keeps dgFrame's roam / touch off */
  var R = FLDG.bay; (W.dgF || []).forEach(function (f, i) { if (!f || !f.s) return; var a = lw(R, FLD_ENT.at[i % 2]);
    f.fldEnt = 1; f.stun = 1e9; f.path = []; f.route = 1; f.st = 'fldent'; f.wait = 9e9; f.sus = 0; f.hx = a[0]; f.hy = a[1];
    f.s.actT = (f.s.actT | 0) + 1; f.s.x = a[0]; f.s.y = a[1]; f.s.v = 0; f.s.runK = 0; f.s.el.style.visibility = '';
    var m = f.s.el.querySelector('.wemo'); if (m) m.remove(); try { waddle(f.s, 0, Math.PI / 2); place(f.s, 0); } catch (eF) {} });
  W.fldEntArm = fldEntFoes().length ? 1 : 0; ev('world:field:entry:stage:' + fldEntFoes().length); }
function fldEntDone() { var S = fldS(); if (!S.e.entry) { S.e.entry = 1; save(); } W.fldEntArm = 0; W.fldEntOn = 0; ev('world:field:entry:clear'); }
function fldEntryScene(o) { o = o || {}; if (W.fldEntOn) return; if (!fldEntryPend() || fldRoom() !== 'bay') { W.fldEntArm = 0; return; }
  var L = fldEntFoes(); if (!L.length) { fldEntDone(); W.dlg = false; W.busy = false; return; }
  if (W.fading || W.dgFight || W.cut) { setTimeout(function () { fldEntryScene(o); }, 200); return; }
  W.fldEntOn = 1; W.fldEntArm = 0; W.dlg = true; W.busy = true; W.path = []; if (W.ryo) W.ryo.v = 0; ev('world:field:arrive');
  var confront = function () { var r = W.ryo, F = fldEntFoes(); if (!F.length || fldRoom() !== 'bay') { W.fldEntOn = 0; W.dlg = false; W.busy = false; return; }
    ev('world:field:entry:notice'); try { AU.play('alert', { gain: 0.5 }); } catch (eA) {}
    F.forEach(function (f) { var bang = document.createElement('i'); bang.className = 'wemo'; bang.textContent = '!'; f.s.el.appendChild(bang); waddle(f.s, 0, Math.atan2(r.y - f.s.y, r.x - f.s.x)); });
    var left = F.length, go = function () { if (--left > 0) return; F.forEach(function (f) { var m = f.s.el.querySelector('.wemo'); if (m) m.remove(); waddle(f.s, 0, Math.atan2(r.y - f.s.y, r.x - f.s.x)); });
      var F2 = fldEntFoes(); if (!F2.length || fldRoom() !== 'bay') { W.fldEntOn = 0; W.dlg = false; W.busy = false; return; }
      var fgo = function () { F2 = fldEntFoes(); if (!F2.length || fldRoom() !== 'bay') { W.fldEntOn = 0; W.dlg = false; W.busy = false; return; }
      W.busy = false; W.dlg = false; W.fldEntOn = 0; W.dgFight = F2[0]; W.path = []; W.fLv = grpLv(F2); ev('world:field:entry:fight:' + F2.length); AU.play('hit', { gain: 0.5 });
      fight(F2.map(function (f) { return f.id; }), false, { dg: 'field', dgk: F2[0].key, dgks: F2.map(function (f) { return f.key; }), dgm: W.inside && W.inside.id, fldEnt: 1 }); }; if (typeof raceRollCall === 'function') raceRollCall(F2, r, !!o.short, fgo); else fgo(); }; /* sun3-dread-race E1: Roll Call */
    setTimeout(function () { var n = F.length; F.forEach(function (f, i) { var side = n > 1 ? (i ? 1 : -1) : 0, tx = r.x + side * 34, ty = Math.max(40, r.y - 70 + Math.abs(side) * 6);
      if (f.s.x > r.x + 40 && n === 1) tx = r.x + 30; ev('world:field:entry:walk:' + f.key); actTo(f.s, tx, ty, 150 + i * 12, go); }); }, 520); };
  if (o.short) confront(); else scene(null, FLD_ARR, function () { ev('world:field:arrive:end');
    try { helpTip('fielddg', { t: 'Sports Storehouse', h: '<p><b>Bando</b> is lapping the crack Gouki cut into the Outdoor Track. Do not chase him.</p><p>Find three <b>hurdles</b>: the <b>Equipment Cage</b>, the <b>Showers</b> and the <b>Trainer\u2019s Room</b>. Lift one, carry it to a <b>lane mark</b> on the track. No running; a fight knocks it back.</p><p>Set a hurdle only while Bando is on the <b>far side</b> of the oval, or he kicks it back to the Cage. The <b>Timing Booth</b> lever slows him for a few seconds and comes back after a short wait.</p><p>The Coach\u2019s Office is a <b>safe room</b>.</p>' }); } catch (eT) {}
    confront(); }); }
function fldEntBack(win, st) { var c = st && st.ctx; if (!c) return;
  if (win && !st.escaped) { if (c.fldEnt || (fldEntryPend() && !fldEntFoes().length)) fldEntDone(); return; }
  if (!c.fldEnt || !fldEntryPend()) return; ev('world:field:entry:retry');
  if (fldRoom() === 'bay' && W.inside) setTimeout(function () { if (fldRoom() === 'bay' && fldEntryPend() && !W.dgFight) { fldEntStage(); W.fldEntArm = fldEntFoes().length ? 2 : 0; } }, 50); }
function fldKneelMid() { /* existing bando_kn sheet, one frame, middle of the track. No timer, so the pose never changes. */
  var R = FLDG.track, a = lw(R, [640, 360]), s = IMG.bando_kn ? intSprite('bando_kn', SPH, 'lkneel') : fldMkBando('lkneel');
  s.el.classList.add('celkn', 'lkneel'); s.el.dataset.dir = '0'; s.el.dataset.mb = 'mb_field'; s.nm = 'Bando Rikiya';
  if (IMG.bando_kn) frameBg(s.el, 'bando_kn', 0, 0, SPW, SPH);
  var g = document.createElement('i'); g.className = 'bshoe'; s.el.appendChild(g);
  s.x = a[0]; s.y = a[1]; place(s, 0); W.libN.bando = s; W.fldA = [s]; ev('world:field:kneel:mid:' + Math.round(s.x) + ':' + Math.round(s.y)); return s; }
function fldPop() { var I = W.inside, D = INT[I.id], k = D.field, R = FLDG[k], S = fldS(), b = beaten('mb_field'); W.dgF = []; W.dgRelay = null; W.libN = {}; W.artW = []; W.fldHr = null; W.fldLap = null; W.fldBondOn = 0; W.fldBossT = 0; /* v5.3 */
  dgFoeSpots('field', R).forEach(function (p, i) { var key = 'f' + k + i; if (!dgShouldSpawn('field', 'mb_field') || (typeof raceCalm === 'function' && raceCalm(k))) return; /* sun3-dread-race: an obeyed order stands this room's patrol down */ var down = dgRefilled('field') ? !!(S.rf && S.rf[key]) : !!S.f[key]; if (down) return; var id = FLD_FOES[(i + k.length) % 2], s = intSprite(id + '_map', SPH, 'dgfoe'); s.el.classList.add('foe');
    var a = lw(R, p); s.x = a[0]; s.y = a[1]; place(s, 0); waddle(s, 0, Math.PI / 2); W.dgF.push({ key: key, id: id, s: s, hx: a[0], hy: a[1], tx: null, ty: null, wait: 0.6 + Math.random() * 1.5, st: 'walk', stun: 0 }); });
  if (k === 'bay' && fldEntryPend()) fldEntStage(); else if (k === 'bay') W.fldEntArm = 0;
  if (k === 'track') {
    if (!b && !S.e.crash && !S.e.bond) { var s = fldMkBando('fldlap'); s.runK = 1; /* the same oval, before and after the third hurdle */
      var a0 = lw(R, [920, 380]); s.x = a0[0]; s.y = a0[1]; place(s, 0); W.fldLap = { s: s, t: 0, cx: lw(R, [640, 380])[0], cy: lw(R, [640, 380])[1], rx: 360 * R.s, ry: 160 * R.s, keep: fldOpen() ? 1 : 0 }; W.libN.bando = s;
      fldSlowTick(); fldRings(); }
    else if (!b && S.e.crash && !S.e.bond) fldKneelMid();
    else if (!b && fldOpen()) { var a = lw(R, FLDP.track[0].at), s2 = fldMkBando('dgrelay'); s2.x = a[0]; s2.y = a[1]; place(s2, 0); waddle(s2, 0, Math.PI); W.dgRelay = s2; W.libN.bando = s2; }
    else if (dgRefilled('field')) { /* v5.3 #11: Bando has left the refilled field */ }
    else { var a3 = lw(R, FLDP.track[0].at), s3 = celKneel('bando', 0, 'lkneel'); if (!s3) { s3 = fldMkBando('lkneel'); } s3.x = a3[0]; s3.y = a3[1]; place(s3, 0); W.libN.bando = s3; }
    FLD_SLOTS.forEach(function (id) { if (S.sl[id]) fldSlotProp(id); }); }
  if (R.hurdle && !S.hr[k] && !S.kick[k] && !b) { var c = lw(R, R.hurdle); W.fldHr = libProp('sf_hurdle', c[0], c[1], 56, 42, 'fhurdle'); }
  W.fldHk = {}; Object.keys(R.kick || {}).forEach(function (h) { if (S.kick[h] && !S.hr[h] && !b) { var c = lw(R, R.kick[h]); W.fldHk[h] = libProp('sf_hurdle', c[0], c[1], 56, 42, 'fhurdle'); } });
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s, e = document.createElement('i'), left = fldVmLeft(v[0]);
    e.className = 'wvend in' + (v[1] === 'food' ? ' food' : '') + (left ? '' : ' empty'); e.dataset.lv = v[0]; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = X + 'px'; e.style.top = (Y - 6) + 'px'; e.style.zIndex = 100 + Math.round(Y); layer.appendChild(e); W.ints.push({ el: e }); });
  if (R.kit && !fldKitDone(R.kit.id)) { var kr = lr(R, R.kit.r); W.libKit = libProp('dl_kit', (kr[0] + kr[2]) / 2, kr[1] + (kr[3] - kr[1]) * 0.62, 46, 40, 'lkit'); }
  if (typeof raceHushPop === 'function') raceHushPop(k); fldPlaques(k); fldCarryEl(); fldHud(); if (k === 'booth') { fldLeverEl(); fldLeverPaint(); } ev('world:dg:pop:' + I.id + ':' + W.dgF.length); }
function fldPlaques(k) { var R = FLDG[k]; Object.keys(R.doors).forEach(function (d) { var to = R.doors[d].to; if (!to || !FLDG[to.split(':')[0]].safe) return; var r = lr(R, R.doors[d].r), e = document.createElement('i'); e.className = 'lplaq'; e.textContent = 'SAFE ROOM';
  var cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2 - 60; e.style.left = cx + 'px'; e.style.top = cy + 'px'; e.style.zIndex = 99; layer.appendChild(e); W.ints.push({ el: e }); }); }
function hurdleSvg() { return '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2" y="14" width="16" height="3" rx="1" fill="#c98a4a" stroke="#1c1622" stroke-width="1.2"/><rect x="3" y="4" width="3" height="11" fill="#e8c35a" stroke="#1c1622" stroke-width="1"/><rect x="14" y="4" width="3" height="11" fill="#e8c35a" stroke="#1c1622" stroke-width="1"/><rect x="3" y="3" width="14" height="3" rx="1" fill="#d8323a" stroke="#1c1622" stroke-width="1"/></svg>'; }
function fldHud() { var h = document.getElementById('lkeys'), S = fldS(); if (!h) { h = document.createElement('div'); h.id = 'lkeys'; (document.getElementById('world') || document.body).appendChild(h); }
  if (!fldRoom()) return; h.innerHTML = !beaten('mb_field') ? FLD_SLOTS.filter(function (k) { return S.sl[k]; }).map(function (k) { return '<span class="lks got ahurdle" data-k="' + k + '" style="--kc:#d8323a" title="Hurdle set (' + k + ')">' + hurdleSvg() + '</span>'; }).join('') : '';
  h.classList.add('on'); }
function fldCarryEl() { var r = W.ryo, e = r.el && r.el.querySelector('.wcarry'), who = r && r.el && (r.el.getAttribute('data-who') || 'ryo'), sheet = who + '_hcarry';
  var useSheet = W.carry && String(W.carry).indexOf('h:') === 0 && IMG[sheet];
  if (useSheet) { if (e) e.remove(); if (r) { r.sheet = null; place(r, 0); } return; }
  if (W.carry && !e && r.el) { e = document.createElement('b'); e.className = 'wcarry fh'; e.style.backgroundImage = 'url(' + (IMG.sf_hurdle || IMG.cf_crate) + ')'; r.el.appendChild(e); } else if (!W.carry && e) e.remove();
  if (r && !W.carry) { r.sheet = null; place(r, 0); } }
function fldLift(k, from) { var S = fldS(); if (W.carry) { if (typeof sayKey === 'function') sayKey('hint', 'hurdle_arms'); else toast('Your arms are full. One hurdle at a time.'); return; } if (S.hr[k]) return; S.hr[k] = 1; W.carry = 'h:' + k; W.run = false; save(); fldRegrid(fldRoom() || k);
  if (from === 'cage') { if (W.fldHk && W.fldHk[k]) { W.fldHk[k].el.remove(); W.fldHk[k] = null; } } else if (W.fldHr) { W.fldHr.el.remove(); W.fldHr = null; } fldCarryEl(); AU.play('place'); ev('world:field:lift:' + k);
  if (!S.e.lift) { S.e.lift = 1; save(); scene(null, FLD_SC.lift); } else if (typeof sayKey === 'function') sayKey('hint', 'hurdle_up'); else toast('Hurdle up. Set it on a lane mark on the Outdoor Track. No running.'); }
function fldDrop(why) { var k = W.carry; if (!k || k.indexOf('h:') !== 0) return; var id = k.slice(2), S = fldS(); S.hr[id] = 0; W.carry = null; save(); fldCarryEl(); ev('world:field:drop:' + id + ':' + (why || ''));
  var hm = fldHome(id); if (fldRoom() === hm) { fldRegrid(hm); if (hm === id) { var R = FLDG[id], c = lw(R, R.hurdle); if (!W.fldHr) W.fldHr = libProp('sf_hurdle', c[0], c[1], 56, 42, 'fhurdle'); } else { var c2 = lw(FLDG.cage, FLDG.cage.kick[id]); W.fldHk = W.fldHk || {}; if (!W.fldHk[id]) W.fldHk[id] = libProp('sf_hurdle', c2[0], c2[1], 56, 42, 'fhurdle'); } }
  if (why === 'fight') if (typeof comment === 'function') comment([['aoi', 'It skidded away. Back where we found it (' + FLDG[hm].n.replace(/^Storehouse \u00b7 /, '') + ').']]); else toast('The hurdle skidded away. Back where you found it (' + FLDG[hm].n.replace(/^Storehouse \u00b7 /, '') + ').'); }
/* GGD-89: a hurdle Bando kicked lives in the Equipment Cage from then on */
function fldHome(id) { return fldS().kick[id] ? 'cage' : id; }
function fldPlace(slot) { var k = W.carry, S = fldS(); if (!k || k.indexOf('h:') !== 0) { if (typeof sayKey === 'function') sayKey('hint', 'hurdle_mark'); else toast('A lane mark. Set a hurdle here to break his lap.'); return; } if (S.sl[slot]) { if (typeof sayKey === 'function') sayKey('hint', 'hurdle_set'); else toast('Already set.'); return; }
  if (!fldFeeOk(slot)) { fldKick(slot, k.slice(2)); return; } /* GGD-89 lane fee: only while he is on the far side */
  S.sl[slot] = 1; W.carry = null; save(); fldCarryEl(); fldSlotProp(slot); AU.play('place', { gain: 0.7 }); fldTripArm(slot); ev('world:field:place:' + slot + ':' + fldDone()); fldHud(); fldRegrid('track'); if (typeof tagsBuild === 'function') tagsBuild();
  var n = fldDone(); if (n >= 3) { if (W.fldLap) W.fldLap.keep = 1; ev('world:field:lap:keep:' + (W.fldLap ? W.fldLap.rx + ':' + W.fldLap.ry : '0')); fldCueOut(); }
  else if (n === 1) scene(null, FLD_SC.leap, function () { if (typeof raceFee === 'function') raceFee(1); }); /* surprise: he leaps the first hurdle; sun3-dread-race: then the lane fee */
  else scene(null, [['', '<p class="dim">Hurdle set. When he comes round, he clips it, stumbles, and runs on at full speed. (' + n + '/3)</p>'], ['aoi', 'One more mark. Then he has nowhere to run.', { mood: 'neutral' }]], function () { if (typeof raceFee === 'function') raceFee(2); }); }
/* ---- GGD-89 Lane fee (v6.5.66). A hurdle may only be set while Bando is on the far side of the oval. Set it while he is near and he
 * kicks it back to the Equipment Cage (one-shot CSS flight, no loop). The Timing Booth lever (reusable, with a cooldown) slows him for a few seconds: the lap rate
 * in fldFrame is scaled by FLD_FEE (lap rate, slow mul, duration, cooldown). Slot rings show ok / not now only while a hurdle is carried, updated inside the lap block.
 * v6568-bando (t730u/t733u): faster lap so the lever is needed; reusable lever, timestamps in fldFrame, no new loop. */
var FLD_FEE = { near: 100, lap: 0.85, slow: 0.45, slowDur: 3.5, cool: 5, untilTrip: 1, tripT: 0.7 }; /* bando-run (Erik t1248s6791): untilTrip = the lever's slow holds until a set hurdle trips him (slowDur unused then); tripT = stumble, s */
function fldSlotAng(id) { var R = FLDG.track, sp = (R.spots || []).find(function (q) { return q.id === id; }), lap = W.fldLap; if (!sp || !lap) return 0;
  var c = lw(R, [(sp.r[0] + sp.r[2]) / 2, (sp.r[1] + sp.r[3]) / 2]); return Math.atan2((c[1] - lap.cy) / (lap.ry * 0.85), (c[0] - lap.cx) / lap.rx); }
function fldFeeOk(id) { var lap = W.fldLap; if (!lap || !lap.s || lap.postBond || W.fldCine || fldOpen() || beaten('mb_field')) return true;
  return Math.abs(angD(lap.t * Math.PI * 2, fldSlotAng(id))) * 180 / Math.PI >= FLD_FEE.near; }
function fldRings() { W.fldRing = []; if (fldRoom() !== 'track' || !W.fldLap) return; var R = FLDG.track, S = fldS();
  FLD_SLOTS.forEach(function (id) { if (S.sl[id]) return; var sp = (R.spots || []).find(function (q) { return q.id === id; }); if (!sp) return; var c = lw(R, [(sp.r[0] + sp.r[2]) / 2, (sp.r[1] + sp.r[3]) / 2 + 20]);
    var e = document.createElement('i'); e.className = 'fslotring'; e.style.left = c[0] + 'px'; e.style.top = c[1] + 'px'; layer.appendChild(e); W.ints.push({ el: e }); W.fldRing.push({ id: id, el: e, st: '' }); }); }
function fldRingTick() { var R = W.fldRing; if (!R || !R.length) return; var S = fldS(), hc = W.carry && String(W.carry).indexOf('h:') === 0;
  for (var i = 0; i < R.length; i++) { var q = R[i], st = !hc || S.sl[q.id] ? '' : fldFeeOk(q.id) ? 'ok' : 'no'; if (q.st !== st) { q.st = st; q.el.className = 'fslotring' + (st ? ' on ' + st : ''); } } }
function fldKick(slot, id) { var S = fldS(), lap = W.fldLap, first = !S.e.kick; S.hr[id] = 0; if (id !== 'cage') S.kick[id] = 1; W.carry = null; if (first) S.e.kick = 1; save(); fldCarryEl(); fldRegrid('track');
  AU.play('hit', { gain: 0.55 }); ev('world:field:kick:' + slot + ':' + id); if (typeof raceNoise === 'function') raceNoise('kick', 1); /* sun3-dread-race: he calls it a foul */
  var R = FLDG.track, sp = (R.spots || []).find(function (q) { return q.id === slot; }), c = lw(R, [(sp.r[0] + sp.r[2]) / 2, (sp.r[1] + sp.r[3]) / 2 + 20]);
  var p = libProp('sf_hurdle', c[0], c[1], 56, 42, 'fhurdle fkick'); if (p && p.el) { p.el.style.setProperty('--kx', (c[0] > lap.cx ? 1 : -1) * 140 + 'px'); setTimeout(function () { if (p.el) p.el.remove(); }, 800); }
  if (lap && lap.s && typeof bubbleOn === 'function') bubbleOn(lap.s, '!');
  if (typeof tagsBuild === 'function') tagsBuild();
  if (first) scene(null, FLD_SC.kick); else comment(FLD_SC.kick2); }
function fldNow() { return Date.now(); }
/* bando-run (Erik t1248s6791): a set hurdle trips him. The lever's slow ends here, the cooldown starts here; the stumble is counted down in fldFrame. */
function fldTrip(slot) { var S = fldS(), lap = W.fldLap, was = !!S.e.slowTrip; if (was) { S.e.slowTrip = 0; S.e.leverReady = fldNow() + FLD_FEE.cool * 1000; save(); }
  if (lap && lap.s && !lap.postBond) { lap.trip = FLD_FEE.tripT; if (typeof bubbleOn === 'function') bubbleOn(lap.s, 'Tripped!'); }
  AU.play('hit', { gain: 0.5 }); ev('world:field:trip:' + slot + ':' + (was ? 'slow' : 'full')); fldSlowTick(); }
/* he trips when he reaches the hurdle (checked in fldFrame); the third hurdle, or no live lap, trips at once (the exit scene takes over) */
function fldTripArm(slot) { var lap = W.fldLap; if (!lap || !lap.s || lap.postBond || fldDone() >= 3) { fldTrip(slot); return; } if (lap.tripSlot) fldTrip(lap.tripSlot); lap.tripSlot = slot; ev('world:field:trip:arm:' + slot); }
function fldLeverReady() { var S = fldS(); if (beaten('mb_field') || fldOpen()) return 0;
  if (S.e.slowArm || S.e.slowTrip) return 0; if (S.e.slowUntil && fldNow() < S.e.slowUntil) return 0; if (S.e.leverReady && fldNow() < S.e.leverReady) return 0; return 1; }
function fldSlowOn() { var S = fldS(); return !!(S.e.slowTrip || (S.e.slowUntil && fldNow() < S.e.slowUntil)); }
function fldLeverSt() { var S = fldS(); if (beaten('mb_field') || fldOpen()) return 'done';
  if (S.e.slowArm || fldSlowOn()) return 'pulled'; if (S.e.leverReady && fldNow() < S.e.leverReady) return 'cool'; return 'ready'; }
function fldLeverEl() { if (fldRoom() !== 'booth') return null; var e = W.fldLevEl;
  if (!e || !e.parentNode) { var R = FLDG.booth, r = lr(R, [940, 84, 988, 154]); e = document.createElement('i'); e.className = 'flever fl-ready';
    e.innerHTML = '<i class="fl-back"></i><i class="fl-house"></i><i class="fl-stem"><i class="fl-knob"></i></i>';
    e.style.left = r[0] + 'px'; e.style.top = r[1] + 'px'; e.style.width = (r[2] - r[0]) + 'px'; e.style.height = (r[3] - r[1]) + 'px';
    (typeof layer !== 'undefined' && layer ? layer : (document.getElementById('world') || document.body)).appendChild(e); W.ints.push({ el: e }); W.fldLevEl = e; }
  return e; }
function fldLeverPaint() { var e = (fldRoom() === 'booth') ? fldLeverEl() : (W.fldLevEl && W.fldLevEl.parentNode ? W.fldLevEl : null); if (!e) return;
  var st = fldLeverSt(); if (e.dataset.st !== st) { e.dataset.st = st; e.className = 'flever fl-' + st; } }
function fldSlowTick() { var S = fldS(), now = fldNow(), lap = W.fldLap, ch = 0;
  if (S.e.slowArm && lap && lap.s && !fldOpen() && !beaten('mb_field')) { S.e.slowArm = 0; if (FLD_FEE.untilTrip) { S.e.slowTrip = 1; S.e.slowUntil = 0; S.e.leverReady = 0; } else { S.e.slowUntil = now + FLD_FEE.slowDur * 1000; S.e.leverReady = S.e.slowUntil + FLD_FEE.cool * 1000; } save(); ev('world:field:slow:start'); ch = 1; }
  var on = fldSlowOn();
  if (lap && lap.s && lap.s.el) { var has = lap.s.el.classList.contains('fslow');
    if (on && !has) { lap.s.el.classList.add('fslow'); ch = 1; }
    if (!on && has) { lap.s.el.classList.remove('fslow'); ev('world:field:slow:end'); ch = 1; } }
  var st = fldLeverSt(); if (W.fldLevSt !== st) { W.fldLevSt = st; ch = 1; ev('world:field:lever:st:' + st); }
  if (ch) { fldLeverPaint(); if (typeof tagsBuild === 'function') tagsBuild(); }
  return on; }
function fldLever() { var S = fldS(); if (beaten('mb_field') || fldOpen()) { scene(null, FLD_SC.lever_done); return; }
  if (!fldLeverReady()) { if (S.e.slowArm || fldSlowOn()) comment(FLD_SC.lever_used); else comment(FLD_SC.lever_cool); return; }
  var n = S.e.leverN | 0; S.e.leverN = n + 1; S.e.lever = 1; S.e.slowArm = 1; save(); AU.play('place', { gain: 0.8 }); ev('world:field:lever');
  fldLeverPaint(); if (typeof tagsBuild === 'function') tagsBuild(); fldSlowTick();
  if (!n) scene(null, FLD_SC.lever); else comment(FLD_SC.lever2); }
/* v4.70 Hold #10: a set hurdle stands on its lane mark at once (one prop per slot, never duplicated) */
function fldSlotProp(id) { var R = FLDG.track, sp = (R.spots || []).find(function (q) { return q.id === id; }); if (!sp || fldRoom() !== 'track') return null;
  var L = typeof layer !== 'undefined' && layer ? layer : document; if (L.querySelector('.fhurdle[data-sl="' + id + '"]')) return null;
  var p = lw(R, [(sp.r[0] + sp.r[2]) / 2, (sp.r[1] + sp.r[3]) / 2]), o = libProp('sf_hurdle', p[0], p[1] + 10, 56, 42, 'fhurdle fslot'); o.el.dataset.sl = id; ev('world:field:slotprop:' + id); return o; }
function fldDoor(d) { if (W.fading) return; var k = fldRoom(), R = FLDG[k], D = R.doors[d]; if (!D) return;
  if (d === 'exit') { if (W.carry) { if (typeof sayKey === 'function') sayKey('hint', 'carry_hurdle'); else toast('Not with the hurdle. Set it on the Outdoor Track first.'); return; }
    if (beaten('mb_field') && typeof qReady === 'function' && qReady() && !fldS().e.port) { fldExitPort(); return; }
    W.dlg = true; ev('world:field:out'); intFade(function () { W.dlg = false; intExit(); }); return; }
  var to = D.to.split(':'), R2 = FLDG[to[0]]; W.dlg = true; ev('world:field:door:' + k + ':' + d + '>' + to[0]);
  intFade(function () { W.dlg = false; fldGo(to[0], libLand(R2, to[1])); AU.play('door', { gain: 0.45 }); }); }
function fldLeave() { if (W.fldLap && W.fldLap.tripSlot) { var tsl = W.fldLap.tripSlot; W.fldLap.tripSlot = null; fldTrip(tsl); } if (W.carry && String(W.carry).indexOf('h:') === 0) fldDrop('leave'); var h = document.getElementById('lkeys'); if (h) h.classList.remove('on'); W.fldLap = null; }
/* v4.52 t1078u/t1079u: ONE cel Bando on the track \u2014 kill illustration stand-ins and leftover lap/relay/actor copies. */
function fldClearBando() {
  var kill = function (s) { if (s && s.el) { try { s.el.remove(); } catch (e) {} } };
  if (W.fldLap) { kill(W.fldLap.s); W.fldLap = null; }
  if (W.dgRelay && W.dgRelay.el && W.dgRelay.el.dataset && W.dgRelay.el.dataset.mb === 'mb_field') { kill(W.dgRelay); W.dgRelay = null; }
  if (W.libN && W.libN.bando) { kill(W.libN.bando); delete W.libN.bando; }
  (W.fldA || []).forEach(kill); W.fldA = [];
  var root = typeof layer !== 'undefined' && layer ? layer : document.getElementById('wisp') || document.getElementById('world');
  if (root) root.querySelectorAll('.fldlap, .dgrelay[data-mb="mb_field"], .actor[data-mb="mb_field"], .mbmodel[data-mb="mb_field"]').forEach(function (e) { try { e.remove(); } catch (err) {} });
}
function fldMkBando(cls) {
  var s = mbSprite('mb_field', SPH); s.el.classList.add('mbmodel'); if (cls) s.el.classList.add(cls);
  s.el.dataset.mb = 'mb_field'; s.nm = 'Bando Rikiya'; s.bw = undefined; /* let bwSheet pick bando_walk from _cw */
  return s;
}
/* v4.70 Hold #11: deterministic scripted moves on the track (no A* through hurdles / Bando's block). Legs are picture px; a leg that
 * would cross the centre lane (hurdle slot1 + Bando's mark) swings out to a clear side lane first. */
function fldLegs(s, to, spd, cb) { var R = FLDG.track, inv = function (q) { return [q[0] / R.s, q[1] / R.s]; }, a = inv([s.x, s.y]), b = to, pts = [];
  var mid = function (x) { return x > 560 && x < 720; };
  if (a[1] < 445 && (mid(a[0]) || mid(b[0]) || (a[0] - 640) * (b[0] - 640) < 0)) { var sx = a[0] < 640 ? Math.min(a[0], 520) : Math.max(a[0], 760); if (Math.abs(sx - a[0]) > 2) pts.push([sx, a[1]]); pts.push([sx, 470]); if (b[1] < 445) pts.push([b[0] < 640 ? 520 : 760, b[1] < 470 ? 470 : b[1]]); }
  pts.push(b); var i = 0; s.v = 0; W.path = [];
  (function next() { if (i >= pts.length) { s.runK = 0; if (cb) cb(); return; } var q = lw(R, pts[i++]); actTo(s, q[0], q[1], spd, next); })(); }
function fldFlash() { try { if (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
  var e = document.getElementById('wflick'); if (!e) { e = document.createElement('div'); e.id = 'wflick'; document.body.appendChild(e); }
  e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); setTimeout(function () { e.classList.remove('on'); }, 140); }
function fldTakeBando() { W.fldCine = 1; var ban = W.fldLap && W.fldLap.s; W.fldLap = null;
  if (!ban || !ban.el || !ban.el.parentNode) { fldClearBando(); ban = fldMkBando('actor'); var a = lw(FLDG.track, [700, 380]); ban.x = a[0]; ban.y = a[1]; place(ban, 0); }
  ban.runK = 0; W.libN.bando = ban; W.fldA = [ban]; return ban; }
function fldLie(s, done) { var el = lieEl('bando', s.x, s.y, s.k || 1, !!s.flip, 0); if (!el) { hurtPlay(s, 'bando', 1, 1.6); if (done) setTimeout(done, 700); return; }
  s.el.style.visibility = 'hidden'; var placed = el.style.transform; el.style.transition = 'none'; el.style.transform = placed + ' translateY(-18px)'; layer.appendChild(el); s._lie = el;
  requestAnimationFrame(function () { el.style.transition = 'transform .8s ease-out'; el.style.transform = placed; });
  setTimeout(function () { if (s._lie === el && el.lieFr) el.lieFr(1); }, 420);
  if (done) setTimeout(done, 880); }
function fldUnlie(s) { if (s.el) { s.el.style.visibility = ''; s.el.style.opacity = '0'; s.el.style.transition = 'opacity .4s ease'; s.runK = 0; delete s.el.dataset.kn; waddle(s, 0, Math.PI); place(s, 0); requestAnimationFrame(function () { if (s.el) s.el.style.opacity = '1'; }); }
  if (s._lie) { var el = s._lie; s._lie = null; el.style.transition = 'opacity .4s ease'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 420); } }
function fldKneel(s, on) { if (!s || !s.el) return; if (!on) { delete s.el.dataset.kn; animWalk(s, 0); place(s, 0); return; }
  if (!IMG.ryo_kn) return; s.el.dataset.kn = 'ryo_kn'; s.el.style.backgroundImage = 'url(' + IMG.ryo_kn + ')'; frameBg(s.el, 'ryo_kn', 0, 3, SPW, SPH); }
/* v6.5.3: after the third hurdle, Bando keeps the same lap. They leave, the crash is off-screen, then he is still. */
function fldBoth(n, fn) { var left = n; return function () { if (--left <= 0) fn(); }; }
function fldCueOut() { var S = fldS(); if (W.fldCue || S.e.crash || S.e.bond || beaten('mb_field')) return; W.fldCue = 1; W.dlg = true; W.cut = 1; W.busy = true; W.path = []; if (W.ryo) W.ryo.v = 0; ev('world:field:cue');
  scene(null, [['aoi', '{quiet}That\u2019s our cue.{/quiet}', { mood: 'neutral' }]], function () { var R = FLDG.track, door = lw(R, [637, 640]), side = lw(R, [560, 630]), done = fldBoth(W.aoi ? 2 : 1, fldCueLeave); ev('world:field:cue:walk');
    actTo(W.ryo, door[0], door[1], 120, done); if (W.aoi) actTo(W.aoi, side[0], side[1], 120, done); }); }
function fldHold() { W.fldCue = 1; W.dlg = true; W.cut = 1; W.busy = true; W.path = []; if (W.ryo) W.ryo.v = 0; }
function fldCueLeave() { ev('world:field:cue:out'); intFade(function () { fldGo('lockers', libLand(FLDG.lockers, 'gN')); fldHold(); }, function () {
  ev('world:field:crash:' + (fldRoom() || '')); if (typeof wShake === 'function') wShake();
  if (AU && AU.whenSnd) AU.whenSnd('bando_crash', function () { AU.play('bando_crash', { gain: 1 }); }); else if (AU) AU.play('bando_crash', { gain: 1 });
  var S = fldS(); S.e.crash = 1; save();
  setTimeout(function () { intFade(function () { fldGo('track', libLand(FLDG.track, 'gS')); fldHold(); }, function () { W.fldCue = 0; fldBondScene(); }); }, 700); }); }
function fldBondScene() { var S = fldS(), R = FLDG.track, r = W.ryo; if (beaten('mb_field')) return; if (S.e.bond || S.e.bondRun) { fldBoss(); return; } if (!S.e.crash) { fldCueOut(); return; } if (W.fldBondOn) return;
  W.fldBondOn = 1; S.e.bondRun = 1; save(); W.dlg = true; W.cut = 1; W.busy = true; W.path = []; if (r) r.v = 0; ev('world:field:bond:reenter');
  var land = libLand(R, 'gS'); if (r) { r.x = land[0]; r.y = land[1]; r.dir = land[2]; place(r, 0); } if (W.aoi) { W.aoi.x = land[0] - 46; W.aoi.y = land[1]; W.aoi.dir = land[2]; place(W.aoi, 0); }
  var ban = (W.libN && W.libN.bando && W.libN.bando.el && W.libN.bando.el.parentNode) ? W.libN.bando : fldKneelMid();
  var bx = ban.x, by = ban.y, fr = ban.el ? ban.el.style.backgroundPosition : '';
  function still() { var moved = !ban.el || Math.abs(ban.x - bx) > 0.5 || Math.abs(ban.y - by) > 0.5 || ban.el.style.backgroundPosition !== fr; if (moved) ev('world:field:kneel:moved'); return !moved; }
  var stand = lw(R, [600, 470]), side = lw(R, [730, 480]), done = fldBoth(W.aoi ? 2 : 1, function () {
    ev('world:field:bond:stood'); still(); if (r) { r.dir = dirTo(r, ban.x, ban.y); place(r, 0); } if (W.aoi) { W.aoi.dir = dirTo(W.aoi, ban.x, ban.y); place(W.aoi, 0); }
    var pts = [r, W.aoi, ban].filter(Boolean), cx = pts.reduce(function (n, q) { return n + q.x; }, 0) / pts.length, cy = pts.reduce(function (n, q) { return n + q.y; }, 0) / pts.length;
    var tc = camAt(cx, cy - 24), a0 = [W.cam.x, W.cam.y], t0 = 0; W.scrCam = [cx, cy]; W.pan = { scr: 1, run: function (dt) { t0 += dt; var e = ease(Math.min(1, t0 / 0.6)); W.cam.x = a0[0] + (tc[0] - a0[0]) * e; W.cam.y = a0[1] + (tc[1] - a0[1]) * e; } };
    setTimeout(function () { W.pan = null; ev('world:field:bond:cam'); talk(); }, 700); });
  actTo(r, stand[0], stand[1], 120, done); if (W.aoi) actTo(W.aoi, side[0], side[1], 120, done);
  function talk() { still(); scene(null, typeof raceKneelLines === 'function' ? raceKneelLines() : [['', '<p class="dim">(Bando on one knee, purple still at his shoes.)</p>'], ['bando', '{slow}Who put a third hurdle on Gouki\u2019s track?{/slow}', { mood: 'calm' }]], function () { /* sun3-dread-race: fear of Gouki + the count, the question stays last */
    if (W.v640ForcePk) { var pk0 = W.v640ForcePk; W.v640ForcePk = ''; var L0 = (BOND_TXT.mini_mb_field || {})[pk0] || []; if (L0.length) scene(null, L0, startFight); else startFight(); return; }
    bondAsk('mini_mb_field', function (L2) { var pk = ((STORY.bond(SAVE) || {}).picks || {}).mini_mb_field || 'balanced'; ev('world:field:bond:act:' + pk); var lines = (L2 && L2.length) ? L2 : ((BOND_TXT.mini_mb_field || {})[pk] || []); if (lines.length) scene(null, lines, startFight); else startFight(); }); }); }
  function startFight() { still(); S.e.bond = 1; W.fldCine = 0; W.fldBondOn = 0; W.cut = 0; W.scr = 0; W.pan = null; W.scrCam = null; W.dlg = false; W.busy = false; if (r && r.el) r.el.classList.remove('acting'); save(); ev('world:field:bond:end'); fight(['mb_field'], false, { mini: 'mb_field' }); } }
/* v4.52/v4.53 t1079u: brief scripted lap + staged approach (not a free chase). Camera tracks the runner; both stay in frame with real run/walk sheets. */
function fldApproach(done) {
  var S = fldS(), R = FLDG.track, P = function (x, y) { return lw(R, [x, y]); }; if (beaten('mb_field')) { if (done) done(); return; } if (W.fldLap && W.fldLap.postBond) { ev('world:field:approach:dup'); return; } /* v5.3 #10: one lap, one challenge */
  W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:field:approach:start');
  fldClearBando(); var ban = fldMkBando('fldlap'); ban.runK = 1; ban.el.classList.add('actor');
  var a0 = P(920, 380); ban.x = a0[0]; ban.y = a0[1]; place(ban, 0); W.libN.bando = ban; W.fldA = [ban];
  var stop = P(FLDP.track[0].at[0], FLDP.track[0].at[1]);
  /* ~1 visible lap at burst speed before stop window opens */
  W.fldLap = { s: ban, t: 0.05, cx: P(640, 380)[0], cy: P(640, 380)[1], rx: 360 * R.s, ry: 160 * R.s, burst: 1, postBond: 1, stopAt: stop, minT: 0.95 };
  W.scrCam = [ban.x, ban.y];
  W.pan = { scr: 1, run: function (dt) {
    if (W.fldLap && W.fldLap.s) { W.scrCam = [W.fldLap.s.x, W.fldLap.s.y - 20]; var tc = camAt(W.scrCam[0], W.scrCam[1]); W.cam.x += (tc[0] - W.cam.x) * Math.min(1, dt * 4); W.cam.y += (tc[1] - W.cam.y) * Math.min(1, dt * 4); }
  } };
  W.fldLap.onStop = function () {
    ban.runK = 0; ban.el.classList.remove('fldlap'); ban.el.classList.add('dgrelay'); W.dgRelay = ban; W.fldLap = null;
    waddle(ban, 0, Math.PI); place(ban, 0); W.pan = null; W.scrCam = null; ev('world:field:approach:stop');
    fldLegs(W.ryo, [640, 420], 150, function () { /* v4.70 Hold #11: scripted, never blocked */
      if (W.ryo) { W.ryo.dir = dirTo(W.ryo, ban.x, ban.y); place(W.ryo, 0); }
      waddle(ban, 0, Math.atan2(W.ryo.y - ban.y, W.ryo.x - ban.x));
      W.dlg = false; /* v4.70: hand off cleanly (fldBoss used to wait on libPend -> tagsLive() forever) */
      ev('world:field:approach:met'); if (done) done();
    });
  };
}
function fldArrive(k) { var S = fldS(), b = beaten('mb_field');
  if (W.fldCue) { ev('world:field:cue:hold:' + k); return; }
  if (k === 'track' && !S.e.surprise && !b && !fldOpen()) { S.e.surprise = 1; save(); libPend(function () { fldSurprise(); }); return; }
  if (k === 'track' && fldOpen() && !b && (S.e.bond || S.e.bondRun)) { fldBoss(); return; }
  if (k === 'track' && fldOpen() && !b && S.e.crash) { libPend(function () { fldBondScene(); }); return; }
  if (k === 'track' && fldOpen() && !b) { libPend(function () { fldCueOut(); }); return; }
  if (k === 'bay' && fldEntryPend() && fldEntFoes().length) { if (!S.e.bay) { S.e.bay = 1; save(); } W.dlg = true; W.busy = true; W.path = []; var sh = W.fldEntArm === 2 || !!S.e.entryTry; S.e.entryTry = 1;
    setTimeout(function () { fldEntryScene({ short: sh }); }, 500); return; } /* v6.5.66: the arrival pair (replaces the v6.5.63 locker burst) */
  if (S.e[k]) return; S.e[k] = 1; save();
  if (k === 'bay' && !S.e.entry && !b) return;
  var L = FLD_SC['in_' + k], after = null; if (!L) return;
  if (k === 'bay') after = function () { helpTip('fielddg', { t: 'Sports Storehouse', h: '<p><b>Bando</b> is lapping the crack Gouki cut into the Outdoor Track. Do not chase him.</p><p>Find three <b>hurdles</b>: the <b>Equipment Cage</b>, the <b>Showers</b> and the <b>Trainer\u2019s Room</b>. Lift one, carry it to a <b>lane mark</b> on the track. No running; a fight knocks it back.</p><p>Set a hurdle only while Bando is on the <b>far side</b> of the oval, or he kicks it back to the Cage. The <b>Timing Booth</b> lever slows him for a few seconds and comes back after a short wait.</p><p>The Coach\u2019s Office is a <b>safe room</b>.</p>' }); };
  libPend(function () { scene(null, L, after); }); }
/* surprise: first track visit \u2014 Bando blurs past; camera pans with him; Aoi: don't chase */
function fldSurprise() { var R = FLDG.track, S = fldS(); W.dlg = true; W.path = []; ev('world:field:surprise');
  if (!W.fldLap) fldPop(); var lap = W.fldLap; if (lap && lap.s) lap.s.runK = 1;
  var cx = lw(R, [640, 300]), tc = camAt(cx[0], cx[1]), a0 = [W.cam.x, W.cam.y], t = 0; W.scrCam = cx; W.pan = { scr: 1, run: function (dt) { t += dt; var e = ease(Math.min(1, t / 0.55)); W.cam.x = a0[0] + (tc[0] - a0[0]) * e; W.cam.y = a0[1] + (tc[1] - a0[1]) * e; } };
  setTimeout(function () { scene(null, FLD_SC.surprise, function () { W.pan = null; W.scrCam = null; W.dlg = false; ev('world:field:surprise:end'); }); }, 700); }
function fldBoss(o) { var S = fldS(), first = !S.e.boss, m = MINIS.find(function (q) { return q.id === 'mb_field'; }), R = FLDG.track; if (beaten('mb_field')) return; if (W.fldBossT && performance.now() - W.fldBossT < 6000) { ev('world:field:boss:dup'); return; } W.fldBossT = performance.now(); /* v5.3 #10 */ W.path = []; W.ryo.v = 0; ev('world:field:boss:auto:' + (first ? 1 : 0)); if (first) { S.e.boss = 1; save(); }
  /* ensure exactly one standing cel Bando at the challenge mark */
  (function () { var a = lw(R, FLDP.track[0].at), ban = W.libN && W.libN.bando; if (!ban || !ban.el || !ban.el.parentNode) { fldClearBando(); ban = fldMkBando('dgrelay'); ban.x = a[0]; ban.y = a[1]; ban.runK = 0; place(ban, 0); waddle(ban, 0, Math.PI / 2); W.libN.bando = ban; W.dgRelay = ban; W.fldA = [ban]; }
    else { ban.x = a[0]; ban.y = a[1]; ban.runK = 0; place(ban, 0); waddle(ban, 0, Math.PI / 2); } })();
  var run = function () { if (beaten('mb_field') || fldRoom() !== 'track') return; var k0 = lw(R, FLDP.track[0].at), tc = camAt(k0[0], k0[1] + 40), a0 = [W.cam.x, W.cam.y], t = 0; W.dlg = true; W.pan = { scr: 1, run: function (dt) { t += dt; var e = ease(Math.min(1, t / 0.75)); W.cam.x = a0[0] + (tc[0] - a0[0]) * e; W.cam.y = a0[1] + (tc[1] - a0[1]) * e; } }; ev('world:field:boss:pan');
    var go = function () { if (beaten('mb_field') || fldRoom() !== 'track') { W.dlg = false; return; } W.bossCamHold = 1; if (typeof libBossCam === 'function') libBossCam(); W.dlg = true; fldLegs(W.ryo, [640, 420], 150, function () { W.dlg = false; if (beaten('mb_field') || fldRoom() !== 'track') return; ev('world:field:boss:ready'); miniDialog(m, { base: 1, away: function () { W.fldBossT = 0; W.bossCamHold = 0; if (typeof libBossCamOff === 'function') libBossCamOff(); if (fldRoom() === 'track' && !beaten('mb_field')) fldDoor('gS'); } }); }); };
    setTimeout(function () { if (first) bossEnt('mb_field', typeof raceMotive === 'function' ? raceMotive() : FLD_SC.boss, go); else go(); }, 800); };
  if (o && o.direct) { ev('world:field:boss:direct'); run(); } else libPend(run); }
function fldBack(win, st) { fldEntBack(win, st); if (typeof raceStakeBack === 'function') raceStakeBack(win, st); /* sun3-dread-race */ if (W.carry && String(W.carry).indexOf('h:') === 0) fldDrop('fight'); }
function fldPost(done) { W.dlg = true; AU.play('shatter', { gain: 0.8 }); wSparks(); ev('world:field:post');
  if (fldRoom() === 'track') { fldClearBando(); var a = lw(FLDG.track, FLDP.track[0].at), s = celKneel('bando', 0, 'lkneel'); if (!s) s = fldMkBando('lkneel'); s.x = a[0]; s.y = a[1]; place(s, 0); W.libN.bando = s; ev('world:field:kneel'); }
  scene(null, typeof racePostLines === 'function' ? racePostLines() : FLD_SC.post, function () { var S = fldS(); S.f.ref = 1; save(); if (typeof raceTallyFreeze === 'function') raceTallyFreeze(); gearCapOnWin(function () { W.dlg = false; if (done) done(); }); }); }
/*RACEHUSH_BEGIN*/
/* sun3-dread-race: the Sports Storehouse stakes (Bando Rikiya). Ernest t3393u/t3394u/t3395u (plan), t3517u-t3520u (build: HARDEST and darkest building,
 * Ernest t3524u: CORRECTION, Bando is a SUB-BOSS under Gouki's influence, acting out of FEAR, like Kurata; Gouki is the free-will villain and final boss).
 * Plan: /workspace/sun3/dread/RACE_PLAN.md. Source: tools/dread/race_stakes.js, spliced by tools/ch1final/dread_race_edits.py (edit THAT, never index.html).
 * Bando's rule: NOBODY STOPS. Gouki's conduit charges a toll for every lap (the LANE FEE); Bando pays it with first-years so it is never him.
 * Shared systems (LIB_HUSH numbers): FOULS (= Cards / Marks, strike-rules t1282u: seen and not winning round one / seen and running out = +1, a clean win from behind = -1 floor 0; was: a fight in the open, defying an order, stepping in, or a hurdle Bando kicks = +1; a quiet win from behind = -1;
 * 1 Foul notice x0.8, 2 Fouls call-in x1.4 and spare spots fill), a SCRATCH at 3 Fouls (= the Haul: a name on the PA, two pacers walk the student out; walk into them to stop it),
 * WHISTLES (rest in the Coach's Office, couch or machine, once per visit: -1 Foul, +1 Whistle; the 3rd Whistle calls the Final Heat early, off screen),
 * the HEAT SHEET (= the Roll), the tally, Bando's HP from the Lost (+5 each, free opening move at 2+).
 * NEW (race only): THE LANE FEE. Hurdles 1 and 2 pinch his lap; the conduit Gouki planted takes its fee: a buzzer, a pacer walks the next first-year off the Rail and stands
 * them on lane 1, and the crack takes their breath (Gouki's toll, paid by Bando out of fear). Walk into the pacer first (one Foul, a fight; win and they are safe). E2 Locker Knock: obeying puts Kota first in line.
 * THE STARTER'S BUZZER: every 45 s (not in the safe room, not on the Track) a buzzer sounds and every patrol not chasing stops for 1.4 s to listen (still ambushable).
 * BANDO'S FIGHT: a normal sub-boss fight (beatable; a loss = the normal nurse retry). Win and the post runs (t3524u: no comeback, no scripted loss).
 * WHO CAN BE LOST: everyone on this Roll is a generic first-year (no quest giver, no Kitsune BOY challenger, no bond pick touches it). Sota is never here. Hoshi (sq_yuto) is untouched.
 * Event-driven: one distance check while a Scratch / fee walks, Yuma's ring walk and the Rail's head-turn (8 Hz) only in their rooms, one buzzer timer. */
var RACE_ROLL = ['rc_kota', 'rc_yuma', 'rc_rei', 'rc_shin', 'rc_taichi', 'yuto'];
var RACE_AT = { rc_kota: 'lockers', rc_yuma: 'showers', rc_rei: 'track', rc_shin: 'track', rc_taichi: 'track', yuto: 'coach' };
var RACE_HNM = { rc_kota: 'Maeda Kota', rc_yuma: 'Ishii Shun', rc_rei: 'Nakano Rei', rc_shin: 'Fukuda Shin', rc_taichi: 'Ogawa Taichi', yuto: 'Sakai Yuto' };
var RACE_MOMENT = { yuto: 1 }; /* kbspread (Ernest t4221u): Sakai Yuto (Kitsune BOY player + Bando quest giver) is on the Heat Sheet. Like Rin and Kaito he can only be taken in a moment Ryo is there to answer (E4, Coach's Office): never off screen by a Scratch or the Final Heat */
var RACE_RAILP = { rc_rei: [140, 250], rc_shin: [140, 400], rc_taichi: [140, 550], rc_kota: [1140, 575], rc_gen: [1140, 235] }; /* Track picture px, on the grass outside the oval */
var RACE_LANE = [228, 318]; /* where a fee is taken: lane 1, west curve, clear of slot0 */
var RACE_RING = { cx: 575, cy: 438, rx: 210, ry: 106, spd: 40 }; /* the Showers footprint ring (picture px), Yuma's walk */
var RACE_HV = { bay: [[600, 620]], lockers: [[575, 700]], cage: [[560, 700]], showers: [[300, 700]], trainer: [[500, 720]] }; /* spare spots that fill at 2 Fouls */
var RACE_BUZZ = { per: 45, freeze: 1.4 };
NM.pacer = 'Track Team Pacer'; PT.pacer = 'bully1_fig'; BOND_FIGHT.mini_mb_field = 1; /* the Bond pick pays out in the first Bando fight (BOND_PAY) */
Object.keys(RACE_HNM).forEach(function (k) { NM[k] = RACE_HNM[k]; }); NM.rc_gen = 'First-year';
['rc_kota', 'rc_yuma', 'rc_rei', 'rc_shin', 'rc_taichi', 'rc_gen'].forEach(function (k) { ['map', 'walk', 'idle', 'cower'].forEach(function (sh) { IMG[k + '_' + sh] = wUrl(k + '_' + sh); }); IMG[k + '_run'] = IMG[k + '_walk']; SHC[k + '_walk'] = 8; SHC[k + '_run'] = 8; SHC[k + '_idle'] = 4; SHC[k + '_cower'] = 4; BW_IDS[k] = 1; });
IMG.ad_crackg = IMG.ad_crackg || wUrl('ad_crackg');
/* Gouki's sum (hushBossFeed() with no key) and hushBuildingLost('race'): wrapped here so stakes.js stays untouched. If another build already adds 'race' to hushLostAll, it is not added twice. */
(function () { if (typeof hushBuildingLost !== 'function' || typeof hushLostAll !== 'function') return; var b0 = hushBuildingLost, a0 = hushLostAll, has = /race/.test(String(a0));
  hushBuildingLost = function (key) { return (key === 'race' || key === 'field') ? raceLostN() : b0(key); }; if (!has) hushLostAll = function () { return a0() + raceLostN(); }; })();
function raceH() { var S = fldS(), h = S.hush; if (!h || typeof h !== 'object') h = S.hush = {}; h.noise = Math.max(0, +h.noise || 0); h.bells = h.bells | 0;
  ['roll', 'def', 'pend', 'calm', 'found', 'at'].forEach(function (q) { if (!h[q] || typeof h[q] !== 'object') h[q] = {}; }); if (!Array.isArray(h.q)) h.q = ['rc_rei', 'rc_shin', 'rc_taichi'];
  RACE_ROLL.forEach(function (id) { if (!h.roll[id]) h.roll[id] = 'held'; });
  if (!h.ysync) { h.ysync = 1; /* kbspread: an old save that already decided Yuto in the Library (taken / saved) keeps that outcome; only an undecided Yuto is new at risk here */
    try { var lh = libS().hush, lr = lh && lh.roll && lh.roll.yuto, LT = SAVE.libTally;
      if (lr === 'lost' || (LT && LT.lost && LT.lost.indexOf('yuto') >= 0)) { h.roll.yuto = 'lost'; h.yOld = 1; }
      else if (lr === 'saved' || (LT && LT.saved && LT.saved.indexOf('yuto') >= 0) || (libS().f && libS().f.car_ev)) h.roll.yuto = 'saved'; } catch (eY) {} }
  if (!h.mig) { h.mig = 1; if (beaten('mb_field')) RACE_ROLL.forEach(function (id) { if (h.roll[id] === 'held') h.roll[id] = 'saved'; }); } /* older saves: Bando already down = nobody was at risk */
  return h; }
function raceLive() { return !beaten('mb_field'); }
function racePostPhase() { return beaten('mb_field') && !fldS().f.ref; } /* between the first win and the end of the post: the Rail still stands */
function raceAt(id) { var h = raceH(); return h.at[id] || RACE_AT[id]; }
function raceFirst(id) { return id === 'rc_gen' ? 'the last one' : (RACE_HNM[id] || '').split(' ').slice(-1)[0]; }
function raceCards() { return raceLive() ? Math.max(0, Math.min(LIB_HUSH.cap, Math.floor(raceH().noise + 1e-6))) : 0; }
function raceRollN(st) { var h = raceH(); return RACE_ROLL.filter(function (id) { return h.roll[id] === st; }).length; }
function raceLostN() { var T = (typeof SAVE !== 'undefined' && SAVE.raceTally) || null, S0 = dgS('field'), h0 = S0 && S0.hush, old = h0 && h0.yOld ? 1 : 0; /* yOld: Yuto was already counted by the Library's tally */ if (T && T.lost) return T.lost.length - (old && T.lost.indexOf('yuto') >= 0 ? 1 : 0); var S = dgS('field'), h = S && S.hush; return h && h.roll ? RACE_ROLL.filter(function (id) { return h.roll[id] === 'lost'; }).length - (old && h.roll.yuto === 'lost' ? 1 : 0) : 0; }
function raceLostId(id) { if (!RACE_HNM[id]) return false; var T = SAVE.raceTally; if (T && T.lost) return T.lost.indexOf(id) >= 0; var h = dgS('field').hush; return !!(h && h.roll && h.roll[id] === 'lost'); }
function raceHere(id) { var s = W.libN && W.libN[id]; return !!(s && s.el && s.el.parentNode && fldRoom() === raceAt(id)); }
function raceHeld() { var h = raceH(); return RACE_ROLL.filter(function (q) { return h.roll[q] === 'held'; }); }
function raceSay(who, t) { libPend(function () { if (typeof comment === 'function') comment([[who, t]]); else toast(t); }); }
function raceSeen() { var h = dgS('field').hush; return !!(h && h.seen); }
/* ---- FOULS: the one noise entry point ---- */
function raceNoise(kind, w) { if (!raceLive()) return 0; var h = raceH(), c0 = raceCards(); w = w == null ? 1 : +w || 0;
  h.noise = Math.max(0, Math.min(LIB_HUSH.cap, h.noise + w)); var c1 = raceCards(); save(); ev('world:race:noise:' + kind + ':' + c1); raceFoes(); raceHud();
  if (c1 > c0 && c1 === 1) raceSay('aoi', kind === 'kick' ? 'He called that a foul. One on you.' : sprWhy(kind) + 'That\u2019s a foul on you. They spot you faster now.');
  else if (c1 > c0 && c1 === 2) raceSay('aoi', sprWhy(kind) + 'Two fouls. More of them on the floor, and they call each other.');
  if (c1 >= LIB_HUSH.cap && c1 > c0 && !h.haulDue) { h.haulDue = 1; save(); libPend(raceScratch); }
  return c1; }
function raceQuiet(kind) { if (!raceLive()) return; var h = raceH(); if (h.noise <= 0) { ev('world:race:quiet:' + kind + ':0'); return; } h.noise = Math.max(0, h.noise - 1); save(); ev('world:race:quiet:' + kind + ':' + raceCards()); raceFoes(); raceHud();
  raceSay('aoi', 'From behind. Nobody saw. One foul off.'); }
function raceFoes() { if (!fldRoom()) return; var c = raceCards(); (W.dgF || []).forEach(function (f) { if (!f || !f.id || f.fldEnt) return; if (c >= 1) { var N0 = ntc(f.id); f.N = Object.assign({}, N0, { t: N0.t * LIB_HUSH.noticeK }); } else delete f.N; f.grpK = c >= 2 ? LIB_HUSH.grpK : 1; }); }
function raceCalm(k) { return raceLive() && !!raceH().calm[k]; }
function raceCalmRoom(k) { var h = raceH(); h.calm[k] = 1; save(); ev('world:race:calm:' + k); if (fldRoom() === k) { (W.dgF || []).forEach(function (f) { libFade(f.s, 650); }); W.dgF = []; } }
/* fight() hook: roamer Fouls, Bando's HP from the Lost (+5 each) and his free opening move at 2+, heavy patrols after a Scratch */
function raceHushFight(ctx, foes, n, boss) { if (boss || !ctx || !raceLive()) return;
  if (ctx.mini === 'mb_field') { if (ctx.toughHp) return; var F = hushBossFeed('race'); if (F.hp) { var CH = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {}; ctx.toughHp = (((CH.mb_field || {}).hp) | 0 || 30) + F.hp; ev('world:race:bando:hp:' + ctx.toughHp); } if (F.freeMove) { ctx.foeOpen = 1; ev('world:race:bando:open'); } return; }
  if (ctx.dg !== 'field' || ctx.mini || ctx.sqItem || ctx.fldEnt || ctx.raceev) return; var h = raceH();
  if (ctx.amb && ctx.amb.side === 'back') { ctx.raceq = 1; ev('world:race:fight:quiet'); } else sprFront(ctx);
  if (!h.heavy || ctx.toughHp) return; var CH2 = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {};
  ctx.toughHp = foes.map(function (id) { var b = n === 3 ? GROUP3_HP : (((CH2[id] || CH2[String(id).replace(/g$/, '')] || {}).hp) | 0) || 18; return b + LIB_HUSH.heavyHp; }); ev('world:race:heavy:' + ctx.toughHp.join(',')); }
/* the first Bando fight: Spirit / redraw from the Saved, plus the Bond pick payoff */
function raceBandoPst(pst) { if (!pst) return pst; if (typeof bondPst === 'function') pst = bondPst(pst, 'mini_mb_field'); if (!raceLive()) return pst; var n = raceRollN('saved');
  if (n) pst.spPlus = (pst.spPlus | 0) + Math.min(LIB_HUSH.ryoCap, n * LIB_HUSH.ryoPerSaved); if (n >= LIB_HUSH.redrawAt) pst.freeDisc = Math.max(pst.freeDisc | 0, 1); ev('world:race:bando:pst:' + n + ':' + hushBossFeed('race').hp); return pst; }
function raceLose(id, how) { var h = raceH(); if (h.roll[id] === 'lost' || !RACE_HNM[id]) return; h.roll[id] = 'lost'; h.q = h.q.filter(function (q) { return q !== id; }); save(); ev('world:race:lost:' + id + ':' + how);
  var s = W.libN && W.libN[id]; if (s && fldRoom() === raceAt(id)) { libFade(s); delete W.libN[id]; h.found[id] = 1; save(); } if (typeof tagsBuild === 'function') tagsBuild(); raceHud(); }
function raceSave(id, how) { var h = raceH(); if (h.roll[id] === 'lost') return; h.roll[id] = 'saved'; h.q = h.q.filter(function (q) { return q !== id; }); save(); ev('world:race:saved:' + id + ':' + how); raceHud(); if (typeof tagsBuild === 'function') tagsBuild(); }
/* ---- small staging helpers ---- */
function raceP(k, p) { return lw(FLDG[k], p); }
function raceDoor(k, pref) { var R = FLDG[k], d = (pref && R.doors[pref]) ? pref : (R.doors.exit ? 'exit' : R.doors.gS ? 'gS' : Object.keys(R.doors)[0]); return lw(R, R.doors[d].at); }
function raceActor(img, x, y, fa, cls) { var s = intSprite(img, SPH, cls || 'lnpc'); s.el.dataset.cel = 1; s.x = x; s.y = y; place(s, 0); waddle(s, 0, fa == null ? Math.PI / 2 : fa); (W.raceA = W.raceA || []).push(s); return s; }
function raceStu(id, x, y, fa, hollow) { var s = stuSprite0(id, 1) || intSprite(id + '_map', SPH, 'lnpc'); s.el.dataset.cel = 1; s.el.dataset.npc = id; if (hollow) s.el.classList.add('hollow'); s.x = x; s.y = y; place(s, 0); waddle(s, 0, fa == null ? Math.PI / 2 : fa); (W.raceA = W.raceA || []).push(s); return s; }
function racePacer(x, y) { var s = raceActor('bully1_map', x, y, -Math.PI / 2, 'dgfoe'); s.el.dataset.npc = 'pacer'; return s; }
function raceStill(s) { if (!s) return; try { celLoopOff(s); } catch (e) {} }
function raceWalkOut(s, k, door) { if (!s) return; raceStill(s); s.el.classList.remove('hdown'); var d = raceDoor(k, door); actTo(s, d[0], d[1], 105, function () { libFade(s); }); setTimeout(function () { libFade(s); }, 8000); }
function raceStash() { W.raceStash = (W.dgF || []).slice(); W.dgF = []; W.raceStash.forEach(function (f) { f.path = []; }); }
function raceUnstash() { var L = W.raceStash || []; W.raceStash = null; if (!fldRoom()) return; L.forEach(function (f) { if (f.s && f.s.el && f.s.el.parentNode) { f.stun = 1.5; f.st = 'scan'; f.wait = 1; f.sus = 0; (W.dgF = W.dgF || []).push(f); } }); }
function raceAsk(key, who, q, opts, cb) { var pt = PT[who] && IMG[PT[who]] ? PT[who] : null; ev('world:race:ask:' + key); W.dlg = true;
  dialog('<b>' + (NM[who] || 'Track Team Pacer') + '</b><p class="q">\u201c' + q + '\u201d</p><p class="dim">' + RACE_HS.ask_dim[key] + '</p>', opts.map(function (o) { return [o[0], function () { W.dlg = false; ev('world:race:pick:' + key + ':' + o[1]); cb(o[1]); }, o[2] || '']; }), pt, {}); }
function raceNear(L) { var r = W.ryo; return L.some(function (s) { return s && s.el && s.el.parentNode && Math.hypot(s.x - r.x, s.y - r.y) < LIB_HUSH.stopR; }); }
function raceFmt(L, id) { return L.map(function (l) { return [l[0], String(l[1]).replace(/\{name\}/g, raceFirst(id)), l[2]]; }); }
/* ---- the SCRATCH (the Haul, track-team skin) ---- */
function raceScratch() { var h = raceH(); h.haulDue = 0; save(); if (!raceLive()) return; var k = fldRoom();
  var id = raceHeld().filter(function (q) { return raceHere(q) && !(W.raceFee && W.raceFee.id === q); })[0] || raceHeld().filter(function (q) { return raceAt(q) !== k && !RACE_MOMENT[q]; })[0];
  h.noise = LIB_HUSH.resetTo; h.heavy = 1; save(); raceHud(); raceFoes();
  if (!id) { ev('world:race:scratch:none'); W.dlg = true; scene(null, RACE_HS.scratch_none, function () { W.dlg = false; }); return; }
  var here = raceHere(id); ev('world:race:scratch:' + id + ':' + (here ? 'here' : 'away')); W.dlg = true; AU.play('gong', { gain: 0.45, rate: 0.5 });
  scene(null, [['', '<p class="dim">The PA crackles. A flat voice: <b>\u201c' + RACE_HNM[id] + '. Scratched. Lane one.\u201d</b></p>'],
    here ? ['aoi', 'They\u2019re coming for ' + raceFirst(id) + '. Get between them, or let them pass.', { mood: 'neutral' }] : ['aoi', 'That was our noise. Somebody else runs for it.', { mood: 'sad' }],
    here ? ['ryo', 'Not while I\u2019m here.', { mood: 'neutral' }] : ['ryo', '{slow}\u2026I heard.{/slow}', { mood: 'neutral' }]], function () { W.dlg = false; if (here) raceHaulWalk(id); else raceLose(id, 'away'); }); }
function raceHaulWalk(id) { var k = fldRoom(), v = W.libN[id], door = raceDoor(k, k === 'track' ? 'gE' : null), n = 0, E = [];
  if (W.raceYuma && id === 'rc_yuma') W.raceYuma.stop = 1;
  [0, 1].forEach(function (i) { var s = racePacer(door[0] + (i ? 28 : -28), door[1]); E.push(s);
    actTo(s, v.x + (i ? 40 : -40), v.y + 12, 105, function () { if (++n < 2) return; var H = W.raceHaul; if (H && H.id === id) H.tm = setTimeout(function () { raceHaulMarch(id); }, 1900); }); });
  W.raceHaul = { id: id, esc: E, door: door, t0: performance.now() }; clearTimeout(W.raceHaulBk); W.raceHaulBk = setTimeout(raceHaulEnd, 9000); raceSay('aoi', 'Walk into them to stop it. Or let them pass.'); }
function raceHaulMarch(id) { var H = W.raceHaul; if (!H || H.id !== id || H.fight) return; var v = W.libN && W.libN[id]; ev('world:race:scratch:march:' + id);
  if (v) { raceStill(v); actTo(v, H.door[0], H.door[1], 90, function () { raceHaulEnd(); }); } H.esc.forEach(function (s, i) { actTo(s, H.door[0] + (i ? 30 : -30), H.door[1] + 10, 90, null); }); if (!v) H.tm = setTimeout(raceHaulEnd, 1600); }
function raceHaulEnd() { var H = W.raceHaul; if (!H || H.fight) return; W.raceHaul = null; clearTimeout(W.raceHaulBk); clearTimeout(H.tm); H.esc.forEach(function (s) { libFade(s); }); raceLose(H.id, 'here'); }
function raceHaulStop() { var H = W.raceHaul; H.fight = 1; clearTimeout(W.raceHaulBk); clearTimeout(H.tm); H.esc.concat([W.libN && W.libN[H.id]]).forEach(function (s) { if (s) s.actT = (s.actT | 0) + 1; }); raceNoise('defy', 1); var r = W.ryo;
  var foe = H.esc.slice().sort(function (a, b) { return Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y); })[0];
  scriptedFight({ key: 'rhaul', lines: RACE_HS.haul_stop, grp: ['bully1', 'bully2'], foe: foe, focus: H.esc.concat([W.libN && W.libN[H.id]]).filter(Boolean), ctx: { dg: 'field', dgk: 'rhaul', dgm: W.inside.id, raceev: 'haul', raceId: H.id } }); }
/* ---- THE LANE FEE (hurdles 1 and 2): the conduit takes a first-year off the Rail ---- */
function raceFeeNext() { var h = raceH(); return h.q.filter(function (id) { return h.roll[id] === 'held' && raceAt(id) === 'track' && raceHere(id); })[0] || null; }
function raceFee(n) { if (!raceLive() || fldRoom() !== 'track' || W.raceFee) return; var h = raceH(); if (h.def['fee' + n]) return; h.def['fee' + n] = 1; save();
  var id = raceFeeNext(); ev('world:race:fee:' + n + ':' + (id || 'none'));
  if (!id) { W.dlg = true; scene(null, RACE_HS.fee_none, function () { W.dlg = false; }); return; }
  W.dlg = true; AU.play('gong', { gain: 0.5, rate: 0.5 }); raceCrackPulse(1);
  scene(null, raceFmt(n === 1 ? RACE_HS.fee1 : RACE_HS.fee2, id), function () { W.dlg = false; raceFeeWalk(id); }); }
function raceFeeWalk(id) { var v = W.libN[id], door = raceDoor('track', 'gE'), p = racePacer(door[0] - 20, door[1]), lane = raceP('track', RACE_LANE); /* from the booth door: never on top of Ryo at the south door */
  W.raceFee = { id: id, p: p, v: v, t0: performance.now() }; clearTimeout(W.raceFeeBk); W.raceFeeBk = setTimeout(function () { raceFeeTake('backstop'); }, 20000);
  actTo(p, v.x + 34, v.y + 10, 135, function () { var F = W.raceFee; if (!F || F.id !== id || F.stop) return; waddle(v, 0, Math.atan2(p.y - v.y, p.x - v.x)); F.tm = setTimeout(function () { var F2 = W.raceFee; if (!F2 || F2.id !== id || F2.stop) return; ev('world:race:fee:march:' + id);
      raceStill(v); actTo(v, lane[0], lane[1], 70, function () { raceFeeTake('lane'); }); actTo(p, lane[0] + 36, lane[1] + 14, 70, null); }, 1300); });
  raceSay('aoi', 'Walk into him before {name} reaches the lane.'.replace('{name}', raceFirst(id))); }
function raceFeeTake(how) { var F = W.raceFee; if (!F || F.stop) return; F.stop = 1; W.raceFee = null; clearTimeout(W.raceFeeBk); clearTimeout(F.tm); var v = F.v, id = F.id; ev('world:race:fee:take:' + id + ':' + how);
  raceCrackPulse(2); if (typeof fldFlash === 'function') fldFlash(); AU.play('rumble', { gain: 0.5 });
  if (v && v.el) { v.el.classList.add('hdown'); waddle(v, 0, Math.PI / 2); celLoop(v, id + '_cower', 0, { ms: 240 }); }
  setTimeout(function () { if (v) libFade(v, 900); if (W.libN) delete W.libN[id]; raceLose(id, 'fee'); var d = raceDoor('track', 'gS'); actTo(F.p, d[0], d[1], 100, function () { libFade(F.p); }); setTimeout(function () { libFade(F.p); }, 7000);
    libPend(function () { W.dlg = true; scene(null, raceFmt(RACE_HS.fee_taken, id), function () { W.dlg = false; }); }); }, 1400); }
function raceFeeStop() { var F = W.raceFee; F.stop = 1; clearTimeout(W.raceFeeBk); clearTimeout(F.tm); [F.p, F.v].forEach(function (s) { if (s) { s.actT = (s.actT | 0) + 1; } }); waddle(F.p, 0, Math.atan2(W.ryo.y - F.p.y, W.ryo.x - F.p.x)); raceNoise('defy', 1); ev('world:race:fee:stop:' + F.id);
  scriptedFight({ key: 'rfee', lines: RACE_HS.fee_stop, grp: ['bully1'], foe: F.p, focus: [F.p, F.v], ctx: { dg: 'field', dgk: 'rfee', dgm: W.inside.id, raceev: 'fee', raceId: F.id } }); }
/* ---- E2 "Locker Knock" (Locker Corridor, first visit) ---- */
function raceE2Due() { var h = raceH(); return raceLive() && fldRoom() === 'lockers' && !h.def.e2 && h.roll.rc_kota === 'held' && raceAt('rc_kota') === 'lockers'; }
function raceE2() { if (!raceE2Due()) return; var N = W.libN = W.libN || {}, g = raceDoor('lockers', 'gN'); raceStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:race:e2:start');
  AU.play('door', { gain: 0.3 }); setTimeout(function () { AU.play('door', { gain: 0.3 }); }, 380);
  scene(null, RACE_HS.e2a, function () { var p = racePacer(g[0], g[1] + 10); N.e2p = p; var a = raceP('lockers', [360, 470]);
    actTo(p, a[0], a[1], 105, function () { AU.play('hit', { gain: 0.5 }); var k = raceP('lockers', [300, 448]), s = raceStu('rc_kota', k[0], k[1], 0); celLoop(s, 'rc_kota_cower', 0, { ms: 200 }); N.rc_kota = s; waddle(p, 0, Math.PI);
      scene(null, RACE_HS.e2b, function () { raceAsk('e2', 'pacer', 'He\u2019s on the sheet, Kazan. Walk on.', [['Walk on', 'obey'], ['Step in', 'fight', 'hot']], raceE2Pick); }); }); }); }
function raceE2Pick(p) { var h = raceH(), N = W.libN || {};
  if (p === 'obey') { h.def.e2 = 'obey'; h.at.rc_kota = 'track'; h.q = ['rc_kota'].concat(h.q.filter(function (q) { return q !== 'rc_kota'; })); save(); ev('world:race:e2:obey');
    W.dlg = true; scene(null, RACE_HS.e2_obey, function () { W.dlg = false; var q = N.e2p, k = N.rc_kota; delete N.e2p; delete N.rc_kota; if (q) raceWalkOut(q, 'lockers', 'gN'); if (k) raceWalkOut(k, 'lockers', 'gN'); raceCalmRoom('lockers'); W.raceStash = null; raceHud(); }); return; }
  h.pend.e2 = 1; save(); raceNoise('defy', 1); scriptedFight({ key: 'e2', lines: RACE_HS.e2_f, grp: ['bully1'], foe: N.e2p, focus: [N.e2p, N.rc_kota].filter(Boolean), ctx: { dg: 'field', dgk: 'e2', dgm: W.inside.id, raceev: 'e2' } }); }
/* ---- E3 "The Drain Walker" (Showers): Yuma walks the footprint ring, gray, counting ---- */
function raceYumaOn() { var h = raceH(); return raceLive() && h.roll.rc_yuma === 'held' && raceAt('rc_yuma') === 'showers'; }
function raceE3() { var Y = W.raceYuma, h = raceH(); if (!Y || !raceYumaOn() || h.def.e3 === 'pull') return; Y.stop = 1; W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:race:e3:talk'); waddle(Y.s, 0, Math.atan2(W.ryo.y - Y.s.y, W.ryo.x - Y.s.x));
  scene(null, RACE_HS.e3, function () { raceAsk('e3', 'aoi', 'If we shake him out of it, he\u2019ll scream. Everyone in here hears.', [['Leave him', 'obey'], ['Pull him out', 'fight', 'hot']], raceE3Pick); }); }
function raceE3Pick(p) { var h = raceH(), Y = W.raceYuma;
  if (p === 'obey') { h.def.e3 = 'obey'; save(); if (Y) Y.stop = 0; W.dlg = true; scene(null, RACE_HS.e3_obey, function () { W.dlg = false; }); return; }
  h.def.e3 = 'pull'; save(); raceNoise('defy', 1); var r = W.ryo, F = (W.dgF || []).filter(function (f) { return f && f.s && f.s.el && f.s.el.parentNode && !f.fldEnt; }).sort(function (a, b) { return Math.hypot(a.s.x - r.x, a.s.y - r.y) - Math.hypot(b.s.x - r.x, b.s.y - r.y); })[0];
  if (!F) { raceSave('rc_yuma', 'pull'); W.dlg = true; scene(null, RACE_HS.e3_free, function () { W.dlg = false; var s = Y && Y.s; W.raceYuma = null; if (s) { s.el.classList.remove('hollow'); raceWalkOut(s, 'showers', 'gE'); } if (W.libN) delete W.libN.rc_yuma; }); return; }
  h.pend.e3 = 1; save(); F.join = 1; F.path = []; W.dgFight = F;
  scriptedFight({ key: 'e3', lines: RACE_HS.e3_f, grp: [F.id], foe: F.s, focus: [F.s, Y && Y.s].filter(Boolean), ctx: { dg: 'field', dgk: F.key, dgm: W.inside.id, raceev: 'e3' } }); }
/* ---- E4 "The Heat Sheet" (Coach's Office, first visit before Bando falls): a pacer scratches Sakai Yuto. kbspread (Ernest t4221u): same shape and same outcomes as E2 (Locker Knock) ---- */
function raceYutoHH() { return (W.hhS || []).filter(function (q) { return q && q.id === 'yuto' && q.s && q.s.el && q.s.el.parentNode; })[0] || null; }
function raceE4Due() { var h = raceH(); return raceLive() && fldRoom() === 'coach' && !h.def.e4 && h.roll.yuto === 'held' && !W.raceE4 && !!raceYutoHH(); }
function raceE4() { if (!raceE4Due()) return; var q = raceYutoHH(), v = q.s, N = W.libN = W.libN || {}, g = raceDoor('coach', 'gW'); W.raceE4 = 1; W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:race:e4:start');
  AU.play('door', { gain: 0.3 }); scene(null, RACE_HS.e4a, function () { var p = racePacer(g[0], g[1] + 10); N.e4p = p; var a = raceP('coach', [236, 440]); raceCam([v, p]);
    actTo(p, a[0], a[1], 105, function () { AU.play('hit', { gain: 0.4 }); waddle(v, 0, Math.atan2(p.y - v.y, p.x - v.x)); waddle(p, 0, Math.atan2(v.y - p.y, v.x - p.x));
      scene(null, RACE_HS.e4b, function () { raceAsk('e4', 'pacer', 'He\u2019s on the sheet, Kazan. Walk on.', [['Walk on', 'obey'], ['Step in', 'fight', 'hot']], raceE4Pick); }); }); }); }
function raceCam(L) { if (L) { if (!W.raceCamOn) W.raceCf0 = W.camFocus; W.raceCamOn = 1; W.camFocus = [W.ryo].concat(L); } else if (W.raceCamOn) { W.raceCamOn = 0; W.camFocus = W.raceCf0 || null; W.raceCf0 = null; } } /* kbspread: E4 frames Ryo, Yuto and the pacer */
function raceE4Gone() { var q = raceYutoHH(); W.hhS = (W.hhS || []).filter(function (r) { return r.id !== 'yuto'; }); if (q && q.s) { try { q.s.gone = 1; } catch (e) {} raceWalkOut(q.s, 'coach', 'gN'); } if (typeof tagsBuild === 'function') tagsBuild(); }
function raceE4Pick(p) { var h = raceH(), N = W.libN || {};
  if (p === 'obey') { h.def.e4 = 'obey'; save(); ev('world:race:e4:obey');
    W.dlg = true; scene(null, RACE_HS.e4_obey, function () { W.dlg = false; var pc = N.e4p; delete N.e4p; W.raceE4 = 0; if (pc) raceWalkOut(pc, 'coach', 'gN'); raceCam(null); raceLose('yuto', 'e4'); raceE4Gone(); raceHud(); }); return; }
  var qy = raceYutoHH(); h.pend.e4 = 1; save(); raceNoise('defy', 1); raceCam(null); scriptedFight({ key: 'e4', lines: RACE_HS.e4_f, grp: ['bully1'], foe: N.e4p, focus: [N.e4p, qy && qy.s].filter(Boolean), ctx: { dg: 'field', dgk: 'e4', dgm: W.inside.id, raceev: 'e4' } }); }
function raceYumaTick(dt) { var Y = W.raceYuma; if (!Y || Y.stop || W.dlg || W.dgFight || !Y.s.el || !Y.s.el.parentNode) return; var R = FLDG.showers, c = RACE_RING, ox = Y.s.x, oy = Y.s.y;
  Y.a += dt * c.spd / ((c.rx + c.ry) / 2); Y.s.x = (c.cx + Math.cos(Y.a) * c.rx) * R.s; Y.s.y = (c.cy + Math.sin(Y.a) * c.ry) * R.s; Y.s.runK = 0; place(Y.s, 0); waddle(Y.s, Math.hypot(Y.s.x - ox, Y.s.y - oy), Y.a + Math.PI / 2); raceYumaTagFollow(); }
/* shwr (Ernest t4218u): Yuma's Talk bubble used to sit at the ring centre (575, 438) with a 240 px reach, so it floated in the middle of the room while he walked
 * the ring. It now sits over his head like every other standing NPC (hh challengers: th 96) and follows him each tick (same pattern as g38tTagFollow). */
var RACE_YUMA_TH = SPH * 1.05 + 4, RACE_YUMA_R = 130; /* the same head height as the other storehouse Talk bubbles (Bando, Kurata) */
function raceYumaTagAt(t, s) { t.x = s.x; t.y = s.y - RACE_YUMA_TH; t.ax = s.x; t.ay = s.y + 30; t.R = RACE_YUMA_R; return t; }
function raceYumaTagFollow() { var Y = W.raceYuma; if (!Y || !Y.s) return; var L = W.tagL || []; for (var i = 0; i < L.length; i++) { var t = L[i]; if (t && t.key === 'sf_showers:n:yuma') { raceYumaTagAt(t, Y.s); return; } } }
/* ---- back() -> fldBack -> here ---- */
function raceStakeBack(win, st) { var c = st.ctx || {}, ok = win && !st.escaped, h, N = W.libN || {};
  if (ok && c.fldEnt && raceLive()) libPend(function () { if (fldRoom() === 'bay') raceSheetIntro(); });
  if (ok && c.raceq) raceQuiet('fight'); if (win && c.amb && c.amb.ko && c.dg === 'field') raceQuiet('ko'); sprFrontEnd(c, ok, raceNoise, st); /* strike-rules */
  if (!c.raceev) return false; h = raceH();
  if (c.raceev === 'haul') { var id = c.raceId, H = W.raceHaul; W.raceHaul = null; if (H) H.esc.forEach(function (s) { libFade(s, 300); });
    if (ok) { raceSave(id, 'haul'); libPend(function () { W.dlg = true; scene(null, raceFmt(RACE_HS.haul_won, id), function () { W.dlg = false; var v = W.libN && W.libN[id]; if (v && raceHere(id)) { if (id === 'rc_yuma') W.raceYuma = null; v.el.classList.remove('hollow'); raceWalkOut(v, fldRoom()); delete W.libN[id]; } }); }); } else raceLose(id, 'haulfight'); return true; }
  if (c.raceev === 'fee') { var fid = c.raceId, FF = W.raceFee; W.raceFee = null; if (FF && FF.p) libFade(FF.p, 300); if (ok) { raceSave(fid, 'fee'); libPend(function () { W.dlg = true; scene(null, raceFmt(RACE_HS.fee_won, fid), function () { W.dlg = false; var v = W.libN && W.libN[fid]; if (v && fldRoom() === 'track') { v.el.classList.remove('hollow'); raceWalkOut(v, 'track', 'gS'); delete W.libN[fid]; } }); }); }
    else raceLose(fid, 'feefight'); return true; }
  if (c.raceev === 'e2') { delete h.pend.e2; if (ok) { h.def.e2 = 'fight'; save(); raceSave('rc_kota', 'fight'); libPend(function () { raceUnstash(); W.dlg = true; if (N.e2p) { libFade(N.e2p, 600); ev('world:beaten:gone:race:e2'); } /* W2H-BEATGONE */ delete N.e2p; scene(null, RACE_HS.e2_win, function () { W.dlg = false; var k = W.libN && W.libN.rc_kota; if (k) { raceWalkOut(k, 'lockers', 'gS'); delete W.libN.rc_kota; } }); }); }
    else { h.def.e2 = 'fled'; save(); W.raceStash = null; libFadeN(['e2p', 'rc_kota']); raceLose('rc_kota', 'fled'); } return true; }
  if (c.raceev === 'e4') { delete h.pend.e4; W.raceE4 = 0; raceCam(null); if (ok) { h.def.e4 = 'fight'; save(); raceSave('yuto', 'fight'); libPend(function () { W.dlg = true; if (N.e4p) { libFade(N.e4p, 600); ev('world:beaten:gone:race:e4'); } delete N.e4p; scene(null, RACE_HS.e4_win, function () { W.dlg = false; raceCam(null); if (typeof tagsBuild === 'function') tagsBuild(); }); }); }
    else { h.def.e4 = 'fled'; save(); libFadeN(['e4p']); raceLose('yuto', 'fled'); raceE4Gone(); } return true; }
  if (c.raceev === 'e3') { delete h.pend.e3; if (ok) { raceSave('rc_yuma', 'pull'); libPend(function () { W.dlg = true; scene(null, RACE_HS.e3_win, function () { W.dlg = false; var Y = W.raceYuma, s = Y && Y.s; W.raceYuma = null; if (s && fldRoom() === 'showers') { s.el.classList.remove('hollow'); raceWalkOut(s, 'showers', 'gE'); } if (W.libN) delete W.libN.rc_yuma; }); }); }
    else { h.def.e3 = 'fled'; save(); if (W.raceYuma) W.raceYuma.stop = 0; } return true; }
  return false; }
/* ---- arrivals, the frame, the buzzer ---- */
function raceHushArrive(k) { if (W.raceFee && k !== 'track') { var F = W.raceFee; W.raceFee = null; F.stop = 0; W.raceFee = F; raceFeeTake('left'); } /* walking off mid-fee: it is taken */
  W.raceRestArm = k === 'coach' ? 'coach' : null; W.raceBz = 0; if (!raceLive()) { raceHud(); return; } var h = raceH();
  RACE_ROLL.forEach(function (id) { if (h.roll[id] === 'lost' && raceAt(id) === k && !h.found[id]) { h.found[id] = 1; save(); ev('world:race:empty:' + id); libPend(function () { W.dlg = true; scene(null, raceEmptyLines(id), function () { W.dlg = false; }); }); } });
  if (k === 'lockers' && raceE2Due()) libPend(raceE2);
  if (k === 'coach' && raceE4Due()) libPend(raceE4); /* kbspread */
  if (k === 'showers' && raceYumaOn() && !h.def.e3seen) { h.def.e3seen = 1; save(); libPend(function () { W.dlg = true; scene(null, RACE_HS.e3_in, function () { W.dlg = false; }); }); }
  raceHud(); }
function raceHushFrame(dt) { var k = fldRoom(); if (!k) return false; dt = dt || 0.016;
  if (W.raceHaul && !W.raceHaul.fight && performance.now() - (W.raceHaul.t0 || 0) > 800 && !W.dlg && !W.dgFight && raceNear(W.raceHaul.esc.concat([W.libN && W.libN[W.raceHaul.id]]))) { raceHaulStop(); return true; }
  if (W.raceFee && !W.raceFee.stop && performance.now() - W.raceFee.t0 > 800 && !W.dlg && !W.dgFight && raceNear([W.raceFee.p].concat(W.raceFee.v && Math.hypot(W.raceFee.p.x - W.raceFee.v.x, W.raceFee.p.y - W.raceFee.v.y) < 120 ? [W.raceFee.v] : []))) { raceFeeStop(); return true; } /* the kid counts once the pacer has a hand on them */
  if (k === 'showers') raceYumaTick(dt);
  if (k === 'track') raceRailTick(dt);
  raceBuzzTick(dt, k); return false; }
function raceRailTick(dt) { W.raceRT = (W.raceRT || 0) + dt; if (W.raceRT < 0.12) return; W.raceRT = 0; var lap = W.fldLap, b = lap && lap.s;
  if (b && lap && !lap.postBond) { var n = Math.floor(lap.t); if (W.raceLapN != null && n > W.raceLapN) raceCrackPulse(0); W.raceLapN = n; }
  if (!b || !b.el) return; (W.raceRail || []).forEach(function (s) { if (!s.el || !s.el.parentNode || s.loop || (W.raceFee && W.raceFee.v === s)) return; waddle(s, 0, Math.atan2(b.y - s.y, b.x - s.x)); }); }
function raceBuzzOn(k) { return raceLive() && k && k !== 'track' && !FLDG[k].safe; }
function raceBuzzTick(dt, k) { if (!raceBuzzOn(k)) { W.raceBz = 0; return; } if (W.dlg || W.busy || W.dgFight || W.runUp || W.cut || W.pan || !W.on || W.raceHaul) return; W.raceBz = (W.raceBz || 0) + dt; if (W.raceBz < RACE_BUZZ.per) return; W.raceBz = 0; raceBuzz(k); }
function raceBuzz(k) { var h = raceH(); AU.play('gong', { gain: 0.4, rate: 0.5 }); var nF = 0;
  (W.dgF || []).forEach(function (f) { if (!f || !f.s || f.stun > 0 || f.ambd || f.st === 'alert' || f.st === 'chase' || f.st === 'search' || W.dgFight === f) return; f.bzT = RACE_BUZZ.freeze; waddle(f.s, 0, -Math.PI / 2); nF++; });
  ev('world:race:buzz:' + k + ':' + nF); if (!h.def.buzz) { h.def.buzz = 1; save(); if (typeof comment === 'function') comment(RACE_HS.buzz1); } }
function raceEmptyLines(id) { var t = { rc_kota: 'One locker hangs open. A track shoe inside, laces still tied.', rc_yuma: 'The taps still run. Wet footprints go round the drain. Nobody is walking them.', rc_rei: 'A gap on the rail. A stopwatch in the grass, still running.', rc_shin: 'A gap on the rail. A bib in the grass, number down.', rc_taichi: 'A gap on the rail. One sock in the grass. Nothing else.', yuto: 'The Coach\u2019s chair is pushed back. A stopwatch hangs off the desk by its lanyard, still ticking.' }[id];
  return [['', '<p class="dim">' + t + '</p>'], ['aoi', 'We were too slow for ' + raceFirst(id) + '.', { mood: 'sad' }], ['ryo', '{slow}Then we stop being slow.{/slow}', { mood: 'neutral' }]]; }
/* ---- REST in the Coach's Office (couch or a machine, once per visit) ---- */
function raceRestUse(kind) { var k = fldRoom(); if (!raceLive() || k !== 'coach' || W.raceRestArm !== 'coach' || (kind !== 'sit' && raceCards() <= 0)) { ev('world:race:rest:skip:' + kind); return false; }
  W.raceRestArm = null; var h = raceH(); var noise0 = h.noise; var took = 1; h.noise = Math.max(0, h.noise - LIB_HUSH.bellWipe); took = h.noise < noise0; h.bells = Math.min(LIB_HUSH.bellsMax, h.bells + 1); save(); ev('world:race:rest:' + kind + ':' + h.bells); raceHud();
  var t = h.bells >= LIB_HUSH.bellsMax ? 'Third whistle. He\u2019s calling the final heat.' : 'A whistle, out on the track. He\u2019s timing our rest.';
  if (typeof comment === 'function') comment([['', '<span class="dim">' + (took ? 'One Foul off. ' : '') + 'Out on the track, a whistle blows once.</span>'], ['aoi', t]]); else toast((took ? 'One Foul off. ' : '') + 'A whistle (' + h.bells + '/3).');
  if (h.bells === 1 && typeof helpTip === 'function') helpTip('racerest', { t: 'Whistles', h: '<p>Resting blows a <b>Whistle</b>, and removes a Foul if you have one. At <b>3 Whistles</b>, the final heat comes early and a name is scratched.</p>' }); /* ch1-script G-3 tip 2 */
  if (h.bells >= LIB_HUSH.bellsMax) libPend(raceFinalHeat); return true; }
/* the Final Heat on the third Whistle: off screen, so it takes the held first-years Ryo is not standing with */
function raceFinalHeat() { var h = raceH(); if (h.def.coll) return; h.def.coll = 'bells'; var k = fldRoom(), Wd = raceHeld().filter(function (q) { return raceAt(q) !== k && !RACE_MOMENT[q]; }); save(); ev('world:race:bells:coll:' + Wd.length);
  W.dlg = true; scene(null, Wd.length ? [['', '<p class="dim">The whistle blows a third time. The PA, flat: <b>\u201cFinal heat. ' + Wd.map(function (id) { return RACE_HNM[id]; }).join('. ') + '. Lane one.\u201d</b></p>'], ['aoi', 'He didn\u2019t wait for us. We rested too long.', { mood: 'sad' }], ['ryo', '{slow}No more resting.{/slow}', { mood: 'neutral' }]]
    : [['', '<p class="dim">The whistle blows a third time. The PA clicks on, then off. No name.</p>']], function () { W.dlg = false; Wd.forEach(function (id) { raceLose(id, 'bells'); }); }); }
/* ---- pop: the Rail, Yuma, the crack glow, the spare spots ---- */
function raceHushPop(k) { var R = FLDG[k], N = W.libN = W.libN || {}, h = raceH(), S = fldS(); (W.raceA || []).forEach(function (q) { if (q.el && q.el.parentNode) q.el.remove(); }); W.raceA = []; W.raceRail = []; W.raceYuma = null; W.raceFee = null; W.raceHaul = null; W.raceGlow = null; W.raceLapN = null;
  if (!raceLive() && !racePostPhase()) return;
  if (k === 'track') { var cg = raceP('track', [640, 380]), sp = { seed: 'race_track', w: 3.2, amp: 2.2, br: 3, bl: [34, 76], h: 150, peak: 0.5, run: 70, pool: 24, via: function (px, py) { return [[0, 0], [43, -15], [100, 22], [143, -9]].map(function (q) { return [px + q[0] * R.s, py + q[1] * R.s]; }); } },
      Lr = Math.round(143 * R.s), a0 = [cg[0] - 71 * R.s, cg[1] - 3 * R.s], e = fcrEl('wprop rcg fcrk-g', a0, 0, Lr, Object.assign({ mode: 'glow' }, sp)), e2 = fcrEl('wprop fcrk', a0, 0, Lr, Object.assign({ mode: 'body' }, sp)); e2.style.zIndex = 41; layer.appendChild(e2); W.ints.push({ el: e2 }); e.style.zIndex = 41; layer.appendChild(e); W.ints.push({ el: e }); W.raceGlow = e;
    Object.keys(RACE_RAILP).forEach(function (id) { if (id !== 'rc_gen' && (h.roll[id] !== 'held' || raceAt(id) !== 'track')) return; var p = raceP('track', RACE_RAILP[id]), s = raceStu(id, p[0], p[1], 0, 1); N[id] = s; W.raceRail.push(s); }); }
  if (!raceLive()) return;
  if (k === 'showers' && raceYumaOn()) { var a0 = 0.3, c = RACE_RING, s2 = raceStu('rc_yuma', (c.cx + Math.cos(a0) * c.rx) * R.s, (c.cy + Math.sin(a0) * c.ry) * R.s, 0, 1); N.rc_yuma = s2; W.raceYuma = { s: s2, a: a0, stop: 0 }; }
  if (raceCards() >= 2 && !raceCalm(k) && RACE_HV[k] && dgShouldSpawn('field', 'mb_field')) RACE_HV[k].forEach(function (p, i) { var key = 'rh' + k + i; if (S.f[key]) return; var id = FLD_FOES[i % 2], s = intSprite(id + '_map', SPH, 'dgfoe'); s.el.classList.add('foe'); var q = lw(R, p); s.x = q[0]; s.y = q[1]; place(s, 0); waddle(s, 0, Math.PI / 2);
    W.dgF.push({ key: key, id: id, s: s, hx: q[0], hy: q[1], tx: null, ty: null, wait: 0.6 + Math.random() * 1.5, st: 'walk', stun: 0 }); ev('world:race:fill:' + key); });
  raceFoes(); }
function raceCrackPulse(lvl) { var e = W.raceGlow; if (!e || !e.animate || !e.parentNode) return; e.animate([{ opacity: 0.35 }, { opacity: lvl ? 1 : 0.75, offset: 0.25 }, { opacity: 0.35 }], { duration: lvl ? 900 : 520, easing: 'ease-out' }); }
/* tags: Yuma (Talk), the Rail (Look) */
function raceTags(out, k) { if (!raceLive()) return; var id = 'sf_' + k, R = FLDG[k];
  if (k === 'showers' && W.raceYuma && raceYumaOn() && raceH().def.e3 !== 'pull') { var ys = W.raceYuma.s; out.push(raceYumaTagAt({ key: id + ':n:yuma', lab: 'Talk', below: false, cls: '', walkUp: 1, wk: function () { var q = W.raceYuma && W.raceYuma.s; return q ? [q.x, q.y + 30] : [ys.x, ys.y + 30]; }, fn: raceE3 }, ys)); } /* shwr (Ernest t4218u): the bubble rides on Yuma's head, not the middle of the ring */
  if (k === 'track' && (W.raceRail || []).length) { var p = lw(R, [140, 400]); out.push({ key: id + ':n:rail', lab: 'Look', x: p[0] + 70, y: p[1] - SPH * 1.05, below: false, ax: p[0] + 90, ay: p[1] + 30, R: 120, cls: '', tapBox: function () { return lkBodyBoxes(W.raceRail || []); }, fn: function () { scene(null, RACE_HS.rail); } }); } }
function raceSig() { var h = dgS('field').hush; return h ? ':r' + raceCards() + (h.def.e3 || '') + RACE_ROLL.map(function (id) { return (h.roll[id] || 'h').charAt(0); }).join('') : ''; }
/* ---- the pill (FOULS / WHISTLES) and the Heat Sheet ---- */
function raceHud() { var e = document.getElementById('racehush'), on = raceLive() && !!fldRoom() && raceSeen();
  if (!on) { if (e) e.classList.remove('on'); return; }
  if (!e) { e = document.createElement('button'); e.id = 'racehush'; e.type = 'button'; e.setAttribute('aria-label', 'Fouls and whistles: show the Heat Sheet'); e.addEventListener('click', function (ev0) { ev0.stopPropagation(); if (!W.dlg && !W.cut) raceSheetCard(); }); (document.getElementById('world') || document.body).appendChild(e); }
  var c = raceCards(), b = raceH().bells, pip = function (n, t) { var s = ''; for (var i = 0; i < 3; i++) s += '<' + t + (i < n ? ' class="on"' : '') + '></' + t + '>'; return s; }, sig = c + ':' + b;
  if (e.dataset.sig !== sig) { e.dataset.sig = sig; e.innerHTML = '<b>FOULS</b><span>' + pip(c, 'i') + '</span><b>WHISTLES</b><span>' + pip(b, 'u') + '</span>'; }
  e.className = 'on' + (c >= 2 ? ' hot' : ''); }
function raceSheetHtml() { var h = raceH(), on = RACE_ROLL.filter(function (id) { return h.roll[id] !== 'lost'; }), gone = RACE_ROLL.filter(function (id) { return h.roll[id] === 'lost'; });
  var col = function (L, cls) { return L.length ? L.map(function (id) { return '<span class="lr ' + cls + '">' + RACE_HNM[id] + '</span>'; }).join('<br>') : '<span class="dim">\u2014</span>'; };
  return '<div class="atb"><div><b>STILL ON THE SHEET</b>' + col(on, 'saved') + '</div><div><b>SENT UP</b>' + col(gone, 'lost') + '</div></div><p class="dim">Fouls ' + raceCards() + '/3 \u00b7 Whistles ' + h.bells + '/3. At three Fouls, a name is scratched. Seen and not winning round one, or seen and running out: +1. Clean hit from behind: -1 (never below 0). Leaving resets nothing.</p>'; }
function raceSheetCard() { ev('world:race:sheet:card'); W.dlg = true; scene(null, [['', lnote('THE HEAT SHEET \u00b7 tonight', raceSheetHtml())]], function () { W.dlg = false; }); }
function raceSheetIntro() { var h = raceH(); if (h.seen || !raceLive()) { raceHud(); return; } h.seen = 1; save(); ev('world:race:sheet:intro'); W.dlg = true; scene(null, RACE_HS.board.concat([['', lnote('THE HEAT SHEET \u00b7 tonight', raceSheetHtml())]], RACE_HS.sheet), function () { W.dlg = false; raceHud(); }); }
function raceBoardAct() { if (!raceLive()) { scene(null, RACE_HS.board_done); return true; } W.dlg = true; var L = root.CH1_VOICE && root.CH1_VOICE.ffxSilence ? root.CH1_VOICE.ffxSilence(RACE_HS.board) : RACE_HS.board.slice(); if (raceSeen()) L = L.concat([['', lnote('THE HEAT SHEET \u00b7 tonight', raceSheetHtml())]]);
  scene(null, L, function () { W.dlg = false; if (!raceSeen()) raceSheetIntro(); }); return true; }
/* ---- Event 1 "Roll Call": the Bay pair gets a sentence before the fight ---- */
function raceRollCall(F, r, short, go) { if (!F || !F.length) { go(); return; } ev('world:race:rollcall:' + (short ? 's' : 'l')); W.dlg = true; scene(null, short ? RACE_HS.roll_short : RACE_HS.roll, function () { W.dlg = false; go(); }); }
/* ---- Bando: the kneel, the count, the post ---- */
function raceCountLine() { if (!raceSeen()) return []; var n = raceRollN('lost');
  return n ? [['bando', LIB_NUMW[n] + ' off the rail tonight. {slow}Better them than me.{/slow}', { mood: 'calm' }]] : [['bando', 'Nobody off the rail tonight. {slow}He\u2019ll take it out of me.{/slow}', { mood: 'calm' }]]; }
function raceKneelLines() { return RACE_HS.kneel.concat(raceCountLine(), [['bando', '{slow}Who put a third hurdle on Gouki\u2019s track?{/slow}', { mood: 'calm' }]]); }
function raceMotive() { ev('world:race:motive:' + raceRollN('lost')); return FLD_SC.boss.slice(0, 2).concat(raceCountLine(), FLD_SC.boss.slice(2)); }
function raceRail() { return (W.raceRail || []).filter(function (s) { return s.el && s.el.parentNode; }); }
function raceSag(on) { raceRail().forEach(function (s) { var id = s.el.dataset.npc; if (on) { s.el.classList.add('hdown'); celLoop(s, id + '_cower', 0, { ms: 260 }); } else { raceStill(s); s.el.classList.remove('hdown'); waddle(s, 0, 0); } }); }
/* race_18: after the win Aoi stood on Ryo's heels (one sprite on top of the other under the post / Heat Sheet box). Set her a step to his side, facing the kneeling Bando. */
function raceSpread() { try { var r = W.ryo, a = W.aoi; if (!r || !a) return; var b = W.libN && W.libN.bando, side = (r.x > (b ? b.x : r.x)) ? 1 : -1, ax = r.x + side * 70, ay = r.y + 4; a.x = ax; a.y = ay; a.el.style.visibility = ''; if (b) { a.dir = dirTo(a, b.x, b.y); r.dir = dirTo(r, b.x, b.y); } place(a, 0); W.trail = []; for (var ti = 0; ti < 20; ti++) W.trail.push([ax + (r.x - ax) * ti / 20, ay + (r.y - ay) * ti / 20]); W.trail.push([r.x, r.y]); /* Aoi follows the trail: her spot is its far end */ } catch (e) {} }
function racePostLines() { var L = FLD_SC.post.slice(); raceSag(0); raceSpread();
  var i = -1; L.forEach(function (l, j) { if (i < 0 && !l[0] && /out cold/.test(l[1])) i = j; }); var stir = ['', '<p class="dim">Along the rail, the gray figures stir. One by one they lift their heads.</p>'];
  if (raceRail().length) { if (i >= 0) L.splice(i + 1, 0, stir); else L.push(stir); }
  var h = dgS('field').hush; if (h && h.seen) L = L.concat([['', lnote('THE HEAT SHEET \u00b7 the Storehouse', raceTallyHtml())]]); return L; }
function raceTallyBase() { return 12 + hushBuildingLost('lib') + hushBuildingLost('art') + hushBuildingLost('cafe') + hushBuildingLost('grounds'); }
function raceTallyHtml() { var h = raceH(), by = function (st) { return RACE_ROLL.filter(function (id) { return h.roll[id] === st; }).map(function (id) { return RACE_HNM[id]; }); }, sv = by('saved'), fr = by('held'), lo = by('lost'), b0 = raceTallyBase();
  return (sv.length ? '<p><b>Pulled off the track:</b> ' + sv.join(', ') + '</p>' : '') + (fr.length ? '<p><b>Still breathing when he dropped:</b> ' + fr.join(', ') + '</p>' : '') + (lo.length ? '<p class="lost"><b>Sent up:</b> ' + lo.join(', ') + '</p>' : '<p><b>Sent up:</b> nobody</p>') +
    '<p class="dim">Before the Storehouse: ' + b0 + '. Gone to the gym: ' + (b0 + lo.length) + '.</p>'; }
function raceTallyFreeze() { if (SAVE.raceTally || !raceSeen()) return; var h = raceH(), by = function (st) { return RACE_ROLL.filter(function (id) { return h.roll[id] === st; }); };
  SAVE.raceTally = { saved: by('saved'), lost: by('lost'), freed: by('held') }; save(); ev('world:race:tally:' + SAVE.raceTally.saved.length + ':' + SAVE.raceTally.lost.length); raceHud(); var e = document.getElementById('racehush'); if (e) e.classList.remove('on'); }
/* stakes lines (all spoken lines <= 16 words; Ryo serious) */
var RACE_HS = {
  ask_dim: { e4: 'Walk on: Yuto goes to Lane one, taken for good. This room stays quiet. Step in: one Foul, and a fight. Win and Yuto is safe.', e2: 'Walk on: Kota goes to the Rail, first in line for Gouki\u2019s toll. This room\u2019s patrol stands down. Step in: one Foul, and a fight. Win and Kota is safe.',
    e3: 'Leave him: he keeps walking the ring. If a name is scratched, he can be taken. Pull him out: one Foul, and the nearest pacer comes at you. Win and Shun is safe.' },
  roll: [['pacer', 'Name?', { mood: 'angry' }], ['ryo', 'Kazan. Try scratching me.', { mood: 'angry' }], ['pacer', 'Not on the sheet.', { mood: 'neutral' }], ['pacer', '{slow}Then scratch him.{/slow}', { mood: 'angry' }]],
  roll_short: [['pacer', '{slow}Scratch him.{/slow}', { mood: 'angry' }]],
  board: [['', lnote('HEAT SHEET', '<p>Lane 1: BANDO, CAPTAIN. Every heat.</p><p>Every other name is scratched out, each with a small stamp: <b>DNF</b>.</p><p class="sig">APPROVED \u2014 G.D.</p>')], ['aoi', 'Scratched means pulled from the race. {slow}Nobody here left on their own.{/slow}', { mood: 'neutral' }]],
  board_done: [['', '<p class="dim">The Heat Sheet. Every name scratched out but one. Nobody is calling heats now.</p>']],
  sheet: [['aoi', 'Look at the bottom. Tonight\u2019s heat. Those names aren\u2019t scratched yet.', { mood: 'neutral' }], ['ryo', 'Yet.', { mood: 'neutral' }],
    ['aoi', 'They see us and we don\u2019t win round one, or we run out after they see us, they call a foul on you.', { mood: 'neutral' }], ['aoi', 'Three fouls and one of these kids runs instead of us.', { mood: 'sad' }],
    ['@tip', 'racehush', { t: 'Nobody stops', h: '<p>A runner who sees you costs a <b>Foul</b> if you don\u2019t win the fight in <b>Round 1</b>, or if you run out of the room after being seen. Leaving never wipes a Foul. Stepping in on a pacer, or a hurdle Bando kicks, adds one at once. Win a fight you start from behind to remove one (never below 0). At <b>3 Fouls</b>, a student on the Heat Sheet is scratched and walked to lane one for good, unless you step in.</p><p><b>The lane fee:</b> every hurdle you set pinches his lap, and Bando pays Gouki\u2019s toll with a first-year off the Rail. Walk into the pacer before they reach the lane. Tap FOULS to see the sheet.</p>' }]],
  e4a: [['', '<p class="dim">The Bay door opens. A pacer walks in, reading a clipboard.</p>'], ['aoi', '{quiet}He\u2019s counting heads.{/quiet}', { mood: 'neutral' }]],
  e4b: [['pacer', 'Sakai. Your heat\u2019s called.', { mood: 'neutral' }], ['yuto', 'I\u2019m done running. I only came in for water.', { mood: 'sad' }], ['pacer', 'The sheet doesn\u2019t care. {slow}Captain says lane one.{/slow}', { mood: 'neutral' }]],
  e4_f: [['ryo', 'He\u2019s not going anywhere.', { hype: 1, mood: 'angry' }], ['pacer', 'Then you\u2019re on the sheet too, Kazan.', { mood: 'angry' }]],
  e4_obey: [['', '<p class="dim">Yuto walks out ahead of the pacer, toward the track. He doesn\u2019t look back.</p>'], ['aoi', 'He\u2019s on the sheet now. One more name for Bando.', { mood: 'sad' }]],
  e4_win: [['', '<p class="dim">The clipboard skids under the desk. The pacer backs out through the Bay door.</p>'], ['yuto', 'He reads the names from the track. When the buzzer goes, they come for the rest.', { mood: 'sad' }], ['ryo', 'Then we finish him.', { mood: 'neutral' }]],
  e2a: [['', '<p class="dim">One locker is shut. It rattles twice, then goes still.</p>'], ['aoi', '{quiet}Someone\u2019s in there.{/quiet}', { mood: 'neutral' }], ['', '<p class="dim">The track door opens. A pacer walks in, reading a clipboard.</p>']],
  e2b: [['pacer', 'Maeda. Your heat\u2019s called.', { mood: 'neutral' }], ['rc_kota', 'I ran it! I ran it twice!', { mood: 'sad' }], ['pacer', 'Two laps short. {slow}Captain says the rail.{/slow}', { mood: 'neutral' }]],
  e2_f: [['ryo', 'He\u2019s not running anything.', { hype: 1, mood: 'angry' }], ['pacer', 'Then you\u2019re on the sheet too, Kazan.', { mood: 'angry' }]],
  e2_obey: [['', '<p class="dim">Kota walks out ahead of him, toward the track. He doesn\u2019t look back.</p>'], ['aoi', 'He\u2019s on the rail now. First in line for the fee.', { mood: 'sad' }]],
  e2_win: [['', '<p class="dim">The clipboard skids under the lockers. Kota stares at it.</p>'], ['rc_kota', 'He calls them from the track. When the buzzer goes, they come for us.', { mood: 'sad' }], ['ryo', 'Out the front. Don\u2019t stop.', { mood: 'neutral' }]],
  e3_in: [['', '<p class="dim">A boy in a gym bib walks the footprints around the drain. Round and round, lips moving.</p>'], ['aoi', '{quiet}He\u2019s gray, Kazan. Like the kids in the gym stands.{/quiet}', { mood: 'neutral' }]],
  e3: [['rc_yuma', '\u2026fourteen. \u2026fifteen. Coach says sixty seconds. Then back out.', { mood: 'sad' }], ['aoi', '{quiet}He can\u2019t hear us. He\u2019s still running it.{/quiet}', { mood: 'neutral' }]],
  e3_obey: [['', '<p class="dim">He takes up the count again. Sixteen. Seventeen.</p>'], ['ryo', '{slow}Then it ends at the source.{/slow}', { mood: 'neutral' }]],
  e3_f: [['', '<p class="dim">Ryo grabs his shoulders. The boy screams the count: <b>SIXTY!</b></p>'], ['pacer', 'Cool-down\u2019s over. Back on the track.', { mood: 'angry' }]],
  e3_free: [['', '<p class="dim">The boy screams the count, then blinks. Color comes back into his face.</p>'], ['rc_yuma', 'Where\u2026 how long was I in here?', { mood: 'sad' }], ['ryo', 'Too long. Out the door. Don\u2019t stop.', { mood: 'neutral' }]],
  e3_win: [['', '<p class="dim">The boy sits down hard on the wet tile. Color comes back into his face.</p>'], ['rc_yuma', 'Where\u2026 how long was I in here?', { mood: 'sad' }], ['ryo', 'Too long. Out the door. Don\u2019t stop.', { mood: 'neutral' }]],
  buzz1: [['', '<span class="dim">A buzzer, from the track. Every pacer stops and listens.</span>'], ['aoi', 'The buzzer. They all froze. Move while they listen.']],
  rail: [['', '<p class="dim">First-years in bibs, gray as ash. Their heads turn together, every lap.</p>'], ['aoi', '{quiet}Every lap, Gouki takes a toll. Bando pays it with them.{/quiet}', { mood: 'sad' }]],
  fee1: [['', '<p class="dim">The crack flares purple. Across the field, a buzzer: one long blast.</p>'], ['bando', '{fast}Lane fee. Gouki\u2019s toll. It\u2019s not coming out of me.{/fast}', { mood: 'angry' }], ['aoi', 'They\u2019re putting {name} on the lane. Get there first, Kazan.', { mood: 'neutral' }]],
  fee2: [['', '<p class="dim">The crack flares again, brighter. The buzzer. A pacer is already walking.</p>'], ['bando', '{fast}You pinched my lap. He wants his toll. Somebody pays!{/fast}', { mood: 'angry' }], ['aoi', '{name}\u2019s next. Get between them.', { mood: 'neutral' }]],
  fee_none: [['', '<p class="dim">The crack flares purple. The buzzer sounds. Nobody is left on the rail to send.</p>'], ['aoi', 'Nobody left for the fee. Keep going.', { mood: 'neutral' }]],
  fee_stop: [['ryo', 'Let go of them.', { hype: 1, mood: 'angry' }], ['pacer', 'Lane fee\u2019s due, Kazan. Somebody runs.', { mood: 'angry' }]],
  fee_taken: [['', '<p class="dim">On lane one, {name} folds onto the track. Gray, then gone. The crack dims, fed.</p>'], ['aoi', 'That was {name}\u2019s breath. He\u2019s running on it now.', { mood: 'sad' }], ['ryo', '{slow}\u2026I saw.{/slow}', { mood: 'neutral' }]],
  fee_won: [['', '<p class="dim">The pacer goes down on the grass. {name} blinks, breathing hard.</p>'], ['aoi', '{name}, the south door. Don\u2019t look at the track.', { mood: 'neutral' }]],
  haul_stop: [['ryo', 'Let go of them.', { hype: 1, mood: 'angry' }], ['pacer', 'Name was called, Kazan. Scratched is scratched.', { mood: 'neutral' }]],
  haul_won: [['', '<p class="dim">The pacers scatter. {name} is shaking, but still here.</p>'], ['aoi', '{name}, go. Nobody\u2019s putting you on that lane.', { mood: 'neutral' }]],
  scratch_none: [['', '<p class="dim">The PA crackles. <b>\u201cNo names left on the sheet.\u201d</b> Then, quieter: <b>\u201cFind the one making noise.\u201d</b></p>'], ['aoi', 'Nobody left for them to scratch. Now they hunt us.', { mood: 'neutral' }]],
  kneel: [['', '<p class="dim">(Bando on one knee. Purple light climbs from the crack to his shoes like a rope.)</p>'], ['bando', '{slow}Every lap I run, he keeps one of them.{/slow}', { mood: 'calm' }],
    ['aoi', 'Gouki did this to you.', { mood: 'neutral' }], ['bando', '{slow}He said if I stop, he takes me instead.{/slow}', { mood: 'sad' }]] };
/*RACEHUSH_END*/
function fldPortMark() { var S = fldS(); S.e.port = 1; save(); }
function fldPortAsk(onNo) { W.path = []; ev('world:field:port:ask'); dialog('<p class="dim">Bando\u2019s quiet. Go straight to the nurse\u2019s office?</p>', [['Yes, go to the nurse', function () { fldPortMark(); ev('world:field:port:yes'); fldPortNurse(); }], ['No, I\u2019ll walk', function () { fldPortMark(); W.dlg = false; ev('world:field:port:no'); if (onNo) onNo(); }]]); }
function fldPortNurse() { ev('world:field:port'); W.dlg = true; fadeBlack(function () { fldLeave(); intExit(true); var D = INT.room, b = D.spots.find(function (q) { return q.id === 'board'; }); roomIn({ restore: 1, at: [b.at[0] + 40, b.at[1], 2] }); W.inRet = nurseAt(); W.dlg = false; save(); }, function () { ev('world:field:port:in'); }); }
function fldExitPort() { var goOut = function () { W.dlg = true; ev('world:field:out'); intFade(function () { W.dlg = false; intExit(); }); };
  fldPortAsk(goOut); }
function fldFrame(dt) { if (!fldRoom()) return; if (typeof raceHushFrame === 'function' && raceHushFrame(dt)) return; if (W.fldEntArm === 2 && !W.fldEntOn && !W.dlg && !W.busy && !W.dgFight && W.ryo && fldRoom() === 'bay') { var nr = fldEntFoes().some(function (f) { return Math.hypot(f.s.x - W.ryo.x, f.s.y - W.ryo.y) < FLD_ENT.near; }); if (nr) fldEntryScene({ short: 1 }); } var lap = W.fldLap; var lapOk = lap && lap.s && lap.s.el && lap.s.el.parentNode && !beaten('mb_field') && (!fldOpen() || lap.keep || lap.postBond);
  if (lapOk && !W.fldCine) {
    var slow = fldSlowTick(); var ox = lap.s.x, oy = lap.s.y; if (lap.trip > 0) lap.trip -= (dt || 0.016); else lap.t += (dt || 0.016) * FLD_FEE.lap * (slow ? FLD_FEE.slow : 1); var ang = lap.t * Math.PI * 2; if (lap.tripSlot && Math.abs(angD(ang, fldSlotAng(lap.tripSlot))) < 0.14) { var tsl = lap.tripSlot; lap.tripSlot = null; fldTrip(tsl); } fldRingTick(); lap.s.runK = 1; lap.s.x = lap.cx + Math.cos(ang) * lap.rx; lap.s.y = lap.cy + Math.sin(ang) * lap.ry * 0.85;
    var moved = Math.hypot(lap.s.x - ox, lap.s.y - oy); place(lap.s, 0); waddle(lap.s, moved, ang + Math.PI / 2);
    if (lap.postBond && lap.stopAt && lap.t >= (lap.minT || 0.5)) {
      var dd = Math.hypot(lap.s.x - lap.stopAt[0], lap.s.y - lap.stopAt[1]);
      if (dd < 36 || lap.t > 1.35) { lap.s.x = lap.stopAt[0]; lap.s.y = lap.stopAt[1]; place(lap.s, 0); var cb = lap.onStop; lap.onStop = null; W.fldLap = null; if (cb) cb(); return; }
    }
    if (!lap.postBond && !W.dlg && !W.cool && Math.hypot(W.ryo.x - lap.s.x, W.ryo.y - lap.s.y) < 38) { W.cool = 1.2; AU.play('hit', { gain: 0.35 }); if (typeof sayKey === 'function') sayKey('hint', 'too_fast'); else toast('Too fast. Do not chase him.'); ev('world:field:bump');
      var dx = W.ryo.x - lap.s.x, dy = W.ryo.y - lap.s.y, d2 = Math.hypot(dx, dy) || 1; W.ryo.x += dx / d2 * 40; W.ryo.y += dy / d2 * 40; place(W.ryo, 0); } }
  if (W.carry) { W.run = false; fldCarryEl(); }
  if (!tagsLive() || W.cool > 0.6 && !W.libPend) return; if (W.libPend) { var p = W.libPend; W.libPend = null; p(); } }
function fldTags(id, D) { var k = D.field, S = fldS(), out = [], b = beaten('mb_field');
  D.spots.forEach(function (s) { if (TRANS[s.id] || s.id === 'exit') return;
    if (s.id === 'warm' && !b) return; if (/^kit/.test(s.id) && fldKitDone(s.id)) return;
    if (s.id === 'hurdle' && (S.hr[k] || S.kick[k] || b || W.carry)) return;
    if (/^hk_/.test(s.id)) { var hid = s.id.slice(3); if (!S.kick[hid] || S.hr[hid] || b || W.carry) return; out.push({ key: id + ':' + s.id, lab: 'Lift', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: LIB_OBJ_R, obj: s.r, act: { int: s.id, face: s.face, id: 'int:' + s.id } }); return; }
    if (s.id === 'lever' && (b || fldOpen())) return;
    if (/^slot/.test(s.id)) { if (b || S.sl[s.id] || !W.carry) return; out.push({ key: id + ':' + s.id, lab: 'Set', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: 70, cls: ' srch', obj: s.r, act: { int: s.id, face: s.face, id: 'int:' + s.id } }); return; }
    out.push({ key: id + ':' + s.id, lab: s.vm ? (s.vm === 'soda' ? 'Get drink' : 'Get food') : s.id === 'hurdle' ? 'Lift' : s.id === 'warm' ? 'Warm-up' : s.id === 'lever' ? 'Pull' : 'Look', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: s.vm ? TAG_R.vm : LIB_OBJ_R, vm: !!s.vm, obj: s.r, floor: s.fl ? 1 : 0, flr: s.fl ? 1 : 0, cls: s.fl ? ' flr' : '', act: { int: s.id, face: s.face, id: 'int:' + s.id } }); });
  if (k === 'track' && b && !(typeof dgRefilled === 'function' && dgRefilled('field'))) { var a = lw(FLDG.track, FLDP.track[0].at); out.push({ key: id + ':n:bando', lab: 'Talk', x: a[0], y: a[1] - SPH * 1.05 - 4, below: false, ax: a[0], ay: a[1] + 80, R: 110, cls: '', fn: function () { scene(null, FLD_SC.bando2); } }); }
  if (typeof raceTags === 'function') raceTags(out, k); if (typeof sqFieldSpikesTag === 'function') sqFieldSpikesTag(out, k); return out; }
function fldSig() { var k = fldRoom(); if (!k) return ''; var S = fldS();
  return (typeof raceSig === 'function' ? raceSig() : '') + ':field' + fldDone() + (W.carry || '-') + JSON.stringify(S.sl) + JSON.stringify(S.kick) + (fldLeverSt()) + (beaten('mb_field') ? 1 : 0) + Object.keys(S.kit).join(''); }
function fldAct(a) { var k = fldRoom(); if (!k) return; if (FLDG[k].doors[a]) { fldDoor(a); return; }
  if (/^v_/.test(a)) { fldVend(a.slice(2)); return; } if (/^kit/.test(a)) { fldKit(a); return; }
  if (a === 'hurdle') { fldLift(k); return; } if (/^hk_/.test(a)) { fldLift(a.slice(3), 'cage'); return; } if (a === 'lever') { fldLever(); return; } if (a === 'look' && FLD_SC['l_' + k]) { scene(null, FLD_SC['l_' + k]); return; } if (/^slot/.test(a)) { fldPlace(a); return; }
  if (a === 'warm') { fldWarm(); return; } if (a === 'board') { if (typeof raceBoardAct === 'function' && raceBoardAct()) return; scene(null, FLD_SC.board); return; } if (a === 'notes') { scene(null, FLD_SC.notes); return; }
  if (a === 'lane') { scene(null, FLD_SC.lane); return; } if (typeof comment === 'function') comment(SAY.hint.nothing); else toast('Nothing useful.'); }
/* reason to come back: free warm-up on the starting lane after Bando falls (+spirit, once per visit session flag) */
function fldWarm() { var S = fldS(); if (S.e.warm) { if (typeof sayKey === 'function') sayKey('hint', 'warmed'); else toast('You already warmed up.'); return; } S.e.warm = 1; SAVE.sp = Math.min(40, (SAVE.sp | 0) + 8); save(); hud(); AU.play('pl_heal', { gain: 0.5 }); if (typeof vitFlo === 'function') vitFlo('sp', 8); ev('world:field:warm'); }
function fldVmLeft(id) { var n = fldS().vm[id]; return n == null ? LIB_VM : n; }
function fldVend(id) { var v = (FLDG.coach.vend || []).find(function (q) { return q[0] === id; }); if (!v) return; if (v[1] === 'soda' && fldS().vm[id] == null) fldS().vm[id] = 2; var n = fldVmLeft(id); ev('world:field:vend:' + id + ':' + n);
  if (v[1] === 'soda') { var c = SODA.cost; dialog('<b>Soda machine</b><p><strong>Soda</strong> (surprise flavour) \u00b7 \u00a5' + c + '.</p><p class="vst"><span>In this machine: <b>' + (n ? n + ' left' : 'SOLD OUT') + '</b></span><span>Your yen: <b>\u00a5' + SAVE.items + '</b></span></p>',
    [['Not now', null], [n ? (SAVE.items < c ? 'Buy \u00b7 need \u00a5' + c : 'Buy \u00a5' + c) : 'Sold out', function () { var S = fldS(), m = fldVmLeft(id); if (!m || SAVE.items < c) return; S.vm[id] = m - 1; SAVE.items -= c; SAVE.soda.ramune = (SAVE.soda.ramune | 0) + 1; save(); hud(); bumpItems(); AU.play('place'); vendFx(); fldVmPaint(); toast('Soda in the bag (' + sodaN() + ').'); ev('world:fld:soda:' + id); if (typeof raceRestUse === 'function') raceRestUse('vend'); }, 'hot buy', !n || SAVE.items < c]]); return; } /* v6.5.66: greyed when short, like the other machines */
  var c2 = FOOD.cost, h = Math.ceil(MAXHP * FOOD.pct);
  dialog('<b>Food machine</b><p>\u00a5' + c2 + ' each, eaten on the spot: <b>+' + h + ' HP</b>. ' + (n ? n + ' left.' : '<b>SOLD OUT</b>') + ' Your yen: <b>\u00a5' + SAVE.items + '</b>.</p>',
    [['Not now', null]].concat(Object.keys(FOODS).map(function (f) { return [FOODS[f].ic + ' ' + FOODS[f].n, function () { var S = fldS(), m = fldVmLeft(id), h0 = SAVE.hp; if (!m || SAVE.items < c2 || SAVE.hp >= MAXHP) return; S.vm[id] = m - 1; SAVE.items -= c2; SAVE.hp = Math.min(MAXHP, SAVE.hp + h); save(); hud(); bumpItems(); fldVmPaint(); eatFx(FOODS[f].ic, FOODS[f].n, h0); ev('world:food:eat:' + f + ':' + S.vm[id]); if (typeof raceRestUse === 'function') raceRestUse('vend'); }, 'hot food', !n || SAVE.items < c2 || SAVE.hp >= MAXHP]; }))); }
function fldVmPaint() { document.querySelectorAll('#wisp .wvend[data-lv]').forEach(function (e) { e.classList.toggle('empty', !fldVmLeft(e.dataset.lv)); }); }
function fldKitDone(id) { var g = fldS().kit[id]; return g != null && !g.length; }
function fldKit(id) { var R = FLDG.coach, S = fldS(), left = S.kit[id] || R.kit.give.slice(), got = [];
  while (left.length && SAVE.heal.length < hSlots()) { var it = left.shift(); SAVE.heal.push(it); got.push(it); } S.kit[id] = left; save(); hud(); ev('world:field:kit:' + got.join(',') + ':' + left.length);
  if (!got.length) { toast('Your bag is full (' + hSlots() + ' health items). The kit will keep.'); return; }
  AU.play('place'); toast('First-aid kit: ' + got.map(function (q) { return HITEM[q].ic + ' ' + HITEM[q].n; }).join(', ') + '.'); if (!left.length && W.libKit) { var e = W.libKit.el; e.classList.add('out'); setTimeout(function () { e.remove(); }, 500); } }
function fldMap() { var S = fldS(), cur = fldRoom(), h = '<div class="pmap lmap"><svg viewBox="-0.15 -1.25 3.3 3.4" preserveAspectRatio="xMidYMid meet" aria-label="Sports Storehouse floor plan">';
  Object.keys(FLDG).forEach(function (k) { var R = FLDG[k], p = R.plan, seen = S.v[k], x = p[0], y = p[1], w = p[2] - p[0], hh = p[3] - p[1];
    h += '<rect class="' + (seen ? 'seen' : 'unk') + (R.safe ? ' safe' : '') + (k === cur ? ' cur' : '') + (k === 'track' ? ' boss' : '') + '" x="' + (x + 0.03) + '" y="' + (y + 0.03) + '" width="' + (w - 0.06) + '" height="' + (hh - 0.06) + '" rx="0.06"/>';
    if (seen) { h += '<text x="' + (x + w / 2) + '" y="' + (y + hh / 2 + 0.06) + '">' + R.n.replace(/^Storehouse \u00b7 /, '').replace(/ \(safe room\)/, '') + '</text>';
      Object.keys(R.doors).forEach(function (d) { var D = R.doors[d], dx = x + D.at[0] / R.pic[0] * w, dy = y + D.at[1] / R.pic[1] * hh; h += '<circle class="dr' + (d === 'exit' ? ' ex' : '') + '" cx="' + dx.toFixed(3) + '" cy="' + dy.toFixed(3) + '" r="0.07"/>'; }); } });
  if (cur) { var R = FLDG[cur], p = R.plan; h += '<circle class="you" cx="' + (p[0] + W.ryo.x / (R.pic[0] * R.s) * (p[2] - p[0])).toFixed(3) + '" cy="' + (p[1] + W.ryo.y / (R.pic[1] * R.s) * (p[3] - p[1])).toFixed(3) + '" r="0.09"/>'; }
  return h + '</svg></div><p class="pnote">Storehouse \u00b7 ' + Object.keys(FLDG).filter(function (k) { return S.v[k]; }).length + '/' + Object.keys(FLDG).length + ' rooms seen \u00b7 hurdles ' + fldDone() + '/3 \u00b7 <b class="sf">\u25a0</b> safe room. Leave by the Equipment Bay.</p>'; }
var FLD_SC = {
  /* GGD-89 rooms */
  in_cage: [['', '<p class="dim">The Equipment Cage. Balls everywhere. One hurdle stands apart, humming.</p>']],
  in_showers: [['', '<p class="dim">The Showers. Every tap running cold. Wet footprints go round and round the drain.</p>']],
  in_trainer: [['', '<p class="dim">The Trainer\u2019s Room. Ice baths, long melted. Tape torn off in a hurry.</p>']],
  in_booth: [['', '<p class="dim">The Timing Booth. The lap clock is a blur. Below the window, a lever: TRACK SPEED.</p>'], ['aoi', 'Pull this and he slows down for a few seconds. It works again after a while.', { mood: 'neutral' }]],
  l_cage: [['', '<p class="dim">SIGN OUT GEAR. Spikes, a bib, a water bottle: one line per first-year, each in a shaky hand. Last column, in thick capitals: BANDO \u2014 PACE. Not one line has a time under RETURNED.</p>']],
  l_showers: [['', '<p class="dim">Four stalls. Every tap open and running cold. Over the door someone chalked COOL DOWN: 60 SEC. Under it, in other hands, rows and rows of tally marks.</p>']],
  l_trainer: [['', '<p class="dim">ICE 10 MIN. Someone crossed out the 10 and wrote 2. Under it, in pencil, a column of names, each beside the same time: 2:00.</p>'], ['ryo', '{slow}Two minutes.{/slow} Then he sent them back out.', { mood: 'neutral' }]],
  l_booth: [['', '<p class="dim">Through the glass, the oval. A red blur, round and round, and along the rail a few gray figures, each head turning to follow him. Taped to the glass: LAPS TONIGHT, and a number too long for the box.</p>']],
  lever: [['', '<p class="dim">The lever clunks down. Out on the track, a buzzer. His stride drags.</p>'], ['aoi', 'He stays slow until a hurdle trips him. Set one, Kazan.', { mood: 'neutral' }]],
  lever2: [['', '<p class="dim">The lever clunks down. He slows again.</p>']],
  lever_used: [['ryo', 'It\u2019s already down. He\u2019s slow until he hits a hurdle.', { mood: 'neutral' }]],
  lever_cool: [['ryo', 'It\u2019s still coming back. Wait for it.', { mood: 'neutral' }]],
  lever_done: [['', '<p class="dim">The lever is down. The track is quiet anyway.</p>']],
  kick: [['', '<p class="dim">He is on you in a breath. One kick, and the hurdle cartwheels off the lane.</p>'], ['bando', '{fast}Off Gouki\u2019s track.{/fast}', { mood: 'angry' }], ['', '<p class="dim">It clatters away toward the Equipment Cage.</p>'], ['aoi', 'Wait till he\u2019s on the far side. {slow}Then set it.{/slow}', { mood: 'neutral' }]],
  kick2: [['aoi', 'Too close. It\u2019s back in the Cage.', { mood: 'neutral' }]],
  in_bay: [['', '<p class="dim">Mats. Hurdle racks, empty. A ball cart still rolling by itself.</p>'], ['aoi', 'Do not chase him. Whatever you do.', { mood: 'neutral' }]],
  board: [['', '<p class="dim">BANDO \u00b7 CAPTAIN, every heat. Every other name scratched out.</p>']],
  lift: [['', '<p class="dim">The hurdle vibrates. Something wants the lane clear.</p>'], ['aoi', 'Outdoor Track. Lane marks. Walk it there, Kazan.', { mood: 'neutral' }]],
  in_lockers: [['', '<p class="dim">Lockers hang open. Every uniform still swinging, as if someone just left.</p>']],
  lane: [['', '<p class="dim">Chalk: LANE 1. Arrows point outside, toward the field. Beside every arrow, a set of shoe prints. None of them turn back.</p>']],
  in_coach: [['', '<p class="dim">Coach\u2019s Office. Quiet. A stopwatch on the desk is still running.</p>'], ['@tip', 'fldsafe', { t: 'Safe room', h: '<p>Nobody follows you in here. Each machine sells <b>3</b> items. The first-aid kit fills your health items once.</p>' }]],
  notes: [['', '<p class="dim">A stopwatch, still ticking. Under it, in purple: KEEP RUNNING. \u2014 GOUKI.</p>'], ['aoi', '{slow}Days.{/slow}{p} He has been running for Gouki for days.', { mood: 'neutral' }], ['', '<p class="dim">Under the stopwatch, a second sheet. Names down one side, tally marks in rows of five. Some rows end in a red stamp: SENT UP.</p>'], ['', '<p class="dim">At the bottom, in purple: ONE LAP, ONE BREATH. PAY THE TOLL OR PAY IT YOURSELF. \u2014 G.D. Under it, in a shaking hand: YES SIR. ON TIME. \u2014 R.B.</p>'], ['ryo', 'Every row is a kid.', { mood: 'neutral' }], ['aoi', '{quiet}Gouki writes the orders. Bando signs them.{/quiet}', { mood: 'sad' }]],
  surprise: [['', '<p class="dim">A red blur tears past. He is already on the far curve. Along the rail, gray figures turn their heads together to follow him. At the middle of the oval, a crack in the turf flares as he passes.</p>'], ['aoi', 'Bando. Do not chase him.', { mood: 'neutral' }], ['ryo', 'I wasn\u2019t going to.', { mood: 'neutral' }], ['aoi', '{quiet}Look at the crack. It brightens every time he passes.{/quiet}', { mood: 'neutral' }], ['aoi', 'These aren\u2019t leaks, Kazan. {slow}Gouki cut a crack into this track.{/slow}', { mood: 'neutral' }], ['ryo', 'Then I break it.', { mood: 'neutral' }]],
  leap: [['', '<p class="dim">His foot catches the hurdle. He stumbles, then finds his stride again.</p>'], ['aoi', 'One is not enough. Keep setting them.', { mood: 'neutral' }]], /* sun3-dread-race: the lane fee follows (raceFee) */
  open: [['', '<p class="dim">The third hurdle is set. Ryo walks back to the middle of the track.</p>']],
  bond: [['', '<p class="dim">He is a breath from the crack. Purple light at his shoes.</p>'], ['aoi', 'He\u2019s about to go in. What do you do?', { mood: 'neutral' }]],
  boss: [['', '<p class="dim">He stops. Chest heaving. The crack flickers under him.</p>'], ['bando', '{fast}Gouki says nobody passes.{/fast} So you {shout}don\u2019t{/shout}.', { mood: 'angry' }], ['aoi', 'He finally stopped. Now make it count.', { mood: 'neutral' }],
    ['bando', 'I scratched their names myself and shoved them through the fence. Slow kids don\u2019t belong on my track\u2014they belong in G\u014dki\u2019s bleachers.', { mood: 'smirk' }]],
  post: [['', '<p class="dim">He drops to one knee. The crack goes dull. The track is quiet.</p>'], ['aoi', 'Every lap, another kid. And you kept running.', { mood: 'angry' }], ['ryo', 'Lap\u2019s over, Bando.', { mood: 'neutral' }], ['bando', '{slow}He said\u2026 I\u2019d never get tired.{/slow}', { mood: 'sad' }],
    ['ryo', 'So you gave him first-years instead.', { mood: 'angry' }], ['bando', '{quiet}Better them than me.{/quiet}', { mood: 'sad' }], ['ryo', 'Say that to the kids on the rail.', { mood: 'angry' }],
    ['', '<p class=\"dim\">Then nothing. He is out cold.</p>'], ['', '<p class=\"dim\">Across the grounds, every light in the gym snaps on at once.</p>'],
    ['', '<p class="dim">Every PA horn on the grounds squeals at once. Then breathing.</p>', { pa: 'on' }], /* gouki-pa (Erik t1302u): was one PA line; ch1-script I-2 line kept verbatim */
    ['gouki', '{slow}Come on, then.{/slow} I saved you seats.', { pa: 1, mood: 'smirk' }],
    ['ryo', 'All four of your corners are down, Gouki.', { mood: 'angry' }],
    ['gouki', 'Corners were for counting. {slow}Every seat\u2019s full now, except two.{/slow}', { pa: 1, mood: 'calm' }],
    ['aoi', '{quiet}He means us.{/quiet}', { mood: 'neutral' }],
    ['gouki', '{shout}Front row.{/shout} {slow}Don\u2019t keep me waiting.{/slow}', { pa: 1, mood: 'glare' }],
    ['', '<p class="dim">The horns cut out together. Up the hill, the gym stays lit.</p>', { pa: 'off' }],
    ['aoi', '{quiet}That was his last corner. He knows.{/quiet}', { mood: 'neutral' }], ['ryo', '{brisk}Nurse first. Then the gym.{/brisk}', { hype: 1, mood: 'neutral' }]], /* v6.5.26: cap drops from Bando when earned */
  bando2: [['', '<p class="dim">Bando is out cold, one shoe still pointed at the next curve.</p>']] };

/* ================= v4.55 THE GYM (Gouki Daimon final-boss base) =================
 * Spliced into world.js by build.js at the GYMDG marker. Eight code-drawn cel rooms
 * (assets/cel_int/world/gy_*.webp, tools/v455/gym.js): Foyer (only in/out) > Concourse /
 * Lockers / Weight / Council Annex (safe) / Side Court / Trophy Hall / Main Court.
 * No keys: three COUNCIL SEALS posted around the gym must be collected and pressed onto
 * the Annex board. Three seals open the Trophy\u2192Arena gate. v4.64: Gouki is fought HERE on
 * the Main Court (never outdoors). Call-him-out at the doors sends 3 tough enforcers only.
 * Lore: he willingly made the deal \u2014 never possessed. Geometry in PICTURE px. */
var GYMG = {
  foyer: { n: 'Gym \u00b7 Foyer', pic: [1152, 864], s: 1.0, plan: [1, 2, 2, 3],
    open: [[100, 155, 1050, 785]], block: [[700, 40, 1000, 140], [160, 240, 220, 320], [920, 240, 980, 320], [128, 730, 172, 768]], /* v6.5.66 floorwalk: ORDERS mat is floor (spot fl:1) */
    doors: { exit: { r: [447, 738, 696, 850], at: [571, 765], face: 0 }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'concourse:gS' },
      gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'lockers:gE' }, gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'annex:gW' } },
    spots: [{ id: 'board', r: [700, 40, 1000, 140], at: [850, 200], face: 3 }, { id: 'orders', r: [200, 520, 380, 620], at: [290, 660], face: 3, fl: 1 }], foes: [[330, 470], [820, 560]] },
  concourse: { n: 'Gym \u00b7 Bleacher Concourse', pic: [1280, 720], s: 1.15, plan: [1, 1, 2, 2],
    open: [[80, 140, 1200, 670]], block: [[100, 160, 420, 520], [860, 160, 1180, 520]], /* v6.5.66 floorwalk: HOME COURT mat is floor (spot fl:1) */
    doors: { gS: { r: [581, 625, 694, 715], at: [637, 650], land: [637, 585, 3], to: 'foyer:gN' }, gN: { r: [560, 20, 720, 130], at: [640, 180], to: 'trophy:gS' },
      gW: { r: [20, 250, 70, 470], at: [110, 360], to: 'weight:gE' }, gE: { r: [1210, 250, 1260, 470], at: [1170, 360], to: 'side:gW' } },
    spots: [{ id: 'banner', r: [520, 200, 760, 280], at: [640, 320], face: 3, fl: 1 }], foes: [[500, 450], [780, 480], [640, 560]] },
  lockers: { n: 'Gym \u00b7 Athlete Lockers', pic: [1152, 864], s: 1.0, plan: [0, 2, 1, 3],
    open: [[100, 155, 1050, 785]], block: [[140, 200, 500, 420], [650, 200, 1010, 420], [300, 560, 520, 640], [640, 560, 860, 640]],
    doors: { gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'foyer:gW' }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'weight:gS' } },
    spots: [{ id: 'seal', r: [780, 460, 860, 540], at: [820, 560], face: 3 }], foes: [[300, 650], [900, 650]] },
  weight: { n: 'Gym \u00b7 Weight Room', pic: [1152, 864], s: 1.0, plan: [0, 1, 1, 2],
    open: [[100, 155, 1050, 785]], block: [[160, 220, 360, 340], [400, 220, 600, 340], [700, 200, 980, 360], [200, 500, 480, 580]],
    doors: { gS: { r: [447, 738, 696, 850], at: [571, 765], land: [571, 705, 3], to: 'lockers:gN' }, gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'concourse:gW' } },
    spots: [{ id: 'seal', r: [860, 520, 940, 600], at: [900, 620], face: 3 }], foes: [[300, 700], [750, 650]] },
  annex: { n: 'Gym \u00b7 Council Annex (safe room)', pic: [1152, 864], s: 1.0, plan: [2, 2, 3, 3], safe: 1,
    open: [[100, 155, 1050, 785]], block: [[746, 150, 852, 300], [420, 480, 720, 580], [800, 600, 1000, 720], [160, 40, 420, 150]],
    doors: { gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'foyer:gE' } },
    spots: [{ id: 'board', r: [160, 40, 420, 150], at: [290, 200], face: 3 }, { id: 'slots', r: [190, 170, 400, 230], at: [290, 260], face: 3 }, { id: 'letter', r: [420, 480, 720, 580], at: [570, 620], face: 3 }],
    vend: [['g1', 'soda', 420, 300], ['g2', 'food', 505, 300]], kit: { id: 'kitG', r: [746, 150, 852, 300], at: [800, 335], give: ['tape'] }, foes: [] },
  side: { n: 'Gym \u00b7 Side Court', pic: [1152, 864], s: 1.0, plan: [2, 1, 3, 2],
    open: [[100, 155, 1050, 785]], block: [[160, 200, 320, 276]], /* v4.70 Hold #15: no invisible walls on the painted court lines; the mat block = the drawn mats */
    doors: { gW: { r: [28, 323, 91, 562], at: [110, 450], to: 'concourse:gE' }, gN: { r: [506, 7, 640, 150], at: [573, 178], to: 'arena:gS', lock: 'seals' }, gE: { r: [1055, 330, 1125, 562], at: [1032, 450], yard: 1 } }, /* sun3-dread-gouki: the gym's side door (no 'to': out to the yard) */
    spots: [{ id: 'seal', r: [940, 380, 1020, 460], at: [980, 500], face: 3 }], foes: [[400, 500], [750, 520]] },
  trophy: { n: 'Gym \u00b7 Trophy Hall', pic: [1152, 864], s: 1.0, plan: [1, 0, 2, 1],
    open: [[100, 155, 1050, 785]], block: [[160, 200, 240, 320], [320, 200, 400, 320], [480, 200, 560, 320], [640, 200, 720, 320], [800, 200, 880, 320], [300, 40, 850, 130]], /* v6.5.66 floorwalk: the G.D. file mat is floor (spot fl:1) */
    doors: { gS: { r: [447, 738, 696, 850], at: [571, 765], land: [571, 705, 3], to: 'concourse:gN' }, gE: { r: [1055, 330, 1125, 562], at: [1032, 450], to: 'arena:gW', lock: 'seals' } },
    spots: [{ id: 'file', r: [180, 480, 420, 620], at: [300, 660], face: 3, fl: 1 }, { id: 'honors', r: [300, 40, 850, 130], at: [575, 200], face: 3 }], foes: [[600, 700]] },
  arena: { n: 'Gym \u00b7 Main Court', pic: [1280, 720], s: 1.2, plan: [2, 0, 3, 1],
    open: [[80, 140, 1200, 670]], block: [[80, 140, 160, 520], [1120, 140, 1200, 520], [480, 40, 800, 100], [1045, 515, 1155, 645]],
    doors: { gS: { r: [200, 625, 360, 715], at: [280, 650], land: [280, 585, 3], to: 'side:gN' }, gW: { r: [20, 250, 70, 470], at: [110, 360], to: 'trophy:gE' } },
    spots: [{ id: 'crack', r: [560, 320, 720, 440], at: [640, 480], face: 3 }], foes: [] /* v6.5.29: Ofuda drops from Gouki; no courtside search */ } };
var GYMP = {};
var GYM_FOES = ['bully1', 'bully2', 'bully3', 'bully4'], GYM_SEALS = ['lockers', 'weight', 'side'];
Object.keys(GYMG).forEach(function (k) { var R = GYMG[k], spots = [];
  Object.keys(R.doors).forEach(function (d) { var D = R.doors[d]; spots.push({ id: d, r: lr(R, D.r), at: lw(R, D.at), face: LIB_FACE[d] }); });
  (R.spots || []).forEach(function (s) { spots.push({ id: s.id, r: lr(R, s.r), at: lw(R, s.at), face: s.face, fl: s.fl ? 1 : 0 }); });
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s; spots.push({ id: 'v_' + v[0], r: [X - 26, Y - 100, X + 26, Y + 6], at: [X, Y + 26], face: 3, vm: v[1] }); });
  if (R.kit) spots.push({ id: R.kit.id, r: lr(R, R.kit.r), at: lw(R, R.kit.at), face: 3 });
  var first = R.doors.exit ? 'exit' : Object.keys(R.doors)[0];
  INT['gy_' + k] = { id: 'gy_' + k, n: R.n, w: Math.round(R.pic[0] * R.s), h: Math.round(R.pic[1] * R.s), src: 'world/gy_' + k + '.webp', cell: 15, dg: 'gym', gym: k, deep: 1, safe: R.safe ? 1 : 0,
    open: R.open.map(function (r) { return lr(R, r); }), base: R.block.map(function (r) { return lr(R, r); }), block: [], 'in': libLand(R, first), back: libLand(R, first), spots: spots };
  TAGS_IN['gy_' + k] = {}; });
function gymS() { var o = dgS('gym'); ['e', 'v', 'vm', 'kit', 'sl', 'f'].forEach(function (q) { o[q] = o[q] && typeof o[q] === 'object' ? o[q] : {}; }); return o; }
function gymRoom() { var I = W.inside; return I && INT[I.id] && INT[I.id].gym || null; }
function gymDone() { var S = gymS(); return GYM_SEALS.filter(function (k) { return S.sl[k]; }).length; }
function gymOpen() { return (!!gymS().e.press && gymDone() >= 3) || !!SAVE.gouki; }
function gymBlocks(k) { var R = GYMG[k], D = INT['gy_' + k], out = D.base.slice(), S = gymS();
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s; out.push([X - 30, Y - 34, X + 30, Y]); });
  return out; }
function gymRegrid(k) { var D = INT['gy_' + k], bl = gymBlocks(k), sig = JSON.stringify(bl); if (D.bsig !== sig) { D.block = bl; D.bsig = sig; D.G = null; }
  if (W.inside && W.inside.id === D.id && !D.G) { D.G = intGrid(D); GRID = D.G.g; GW = D.G.gw; GH = D.G.gh; } }
function gymRet() { return entOf('gym_e') ? entOf('gym_e').out.slice() : gymSide(); }
function gymGo(k, at) { gymRegrid(k); var out = !W.inside; intGo('gy_' + k, { at: at || INT['gy_' + k]['in'] }); if (out) W.inRet = gymRet();
  var S = gymS(); S.v[k] = 1; S.room = k; W.cool = Math.max(W.cool, 1.4); W.libArm = {}; gymPop(); save(); ev('world:gym:room:' + k); if (W.gkCine && W.gkCineFin) { W.gymBossBusy = 0; W.gkCineFin(); } W.gkCineArm = k === 'arena' && gymOpen() && !SAVE.gouki && !!W.gymGouki ? 1 : 0; gymArrive(k); }
function gkDoorBeaten() { return !!(SAVE.sc && SAVE.sc.gkDoor); }
function gkDoorNeed() { return !!(W.gymFront && !SAVE.gouki && !SAVE.ch1 && typeof gymWalkIn === 'function' && gymWalkIn() && !gkDoorBeaten()); }
function gkDoorGuards() { /* v6.5.42 b13j: same trio as Call him out, coming out the front door */
  W.gymFront = 0; W.dlg = false; W.path = []; W.arrive = null; W.goal = null;
  if (W.ryo) { W.ryo.v = 0; W.ryo.moving = false; }
  if (typeof stickEnd === 'function') stickEnd();
  ev('world:gym:front:guards');
  (W.gkCallF || []).forEach(function (s) { if (s && s.el) s.el.remove(); }); W.gkCallF = [];
  var e = (typeof entOf === 'function' && entOf('gym_s')) || (typeof ENTS !== 'undefined' && ENTS && ENTS.find(function (q) { return q && q.to === 'gouki'; })) || null;
  var g = (typeof GYM !== 'undefined' && GYM) || { x: 1470, y: 930 }, r = W.ryo;
  var dx = e ? e.x : g.x, dy = e ? e.y : (g.y - 30), ox = e && e.out ? e.out[0] : g.x, oy = e && e.out ? e.out[1] : (g.y + 90);
  if (r && Math.hypot(r.x - dx, r.y - dy) < 80) {
    r.x = ox; r.y = oy; r.dir = 3; place(r, 0);
    if (W.aoi) { W.aoi.x = r.x + 40; W.aoi.y = r.y + 20; place(W.aoi, 0); }
    if (typeof resetTrail === 'function') resetTrail(r.x, r.y, 3);
    if (typeof camera === 'function') camera(true);
  }
  var ids = ['bully2', 'bully3', 'bully4'], spots = [[dx - 70, dy + 8], [dx, dy + 16], [dx + 70, dy + 8]], charge = [];
  ids.forEach(function (id, i) {
    var s = sprite(id + '_map', false); s.el.classList.add('foe', 'spawn', 'cel', 'emerge'); s.el.dataset.cel = 1; s.el.dataset.who = id;
    if (IMG[id + '_walk']) { s.bw = id + '_walk'; s.sheet = id + '_walk'; }
    s.x = spots[i][0]; s.y = spots[i][1]; s.runK = 0; s.fastWalk = 1; place(s, 0);
    waddle(s, 0, Math.atan2((r ? r.y : s.y + 80) - s.y, (r ? r.x : s.x) - s.x));
    charge.push(s); W.foes.push({ s: s, tx: s.x, ty: s.y, fa: 0 }); W.gkCallF.push(s);
  });
  if (typeof bubble === 'function') bubble('!');
  AU.play('select'); ev('world:gouki:door:spawn:' + ids.join(','));
  var foe = { x: dx, y: (r ? (dy + r.y) / 2 : oy) }; W.fLv = typeof xpCh1 === 'function' && xpCh1() ? LV.zone.gouki : 4; W.fLvA = null;
  W.fastWalkCharge = 1;
  setTimeout(function () {
    charge.forEach(function (s) { if (s && s.el) s.el.classList.remove('emerge'); s.runK = 0; s.fastWalk = 1; });
    scriptedFight({ key: 'gkCall', lines: null, grp: ids, foe: foe, charge: charge, ctx: { gkCall: 1, gkDoor: 1, flv: 5, toughHp: 14, fastWalk: 1 } });
  }, 500);
}
function gymEnter() { if (typeof gymEnergyOpen === 'function' && !gymEnergyOpen()) { if (typeof denyGymEntry === 'function') return denyGymEntry(); return; } if (gkDoorNeed()) { gkDoorGuards(); return; } W.gymFront = 0; if (W.fading) return; W.path = []; W.dlg = true; ev('world:dg:enter:gym');
  var first = !(SAVE.sc || {}).gymArr; if (first) { SAVE.sc = SAVE.sc || {}; SAVE.sc.gymArr = 1; save(); }
  var er = W.entRet; intFade(function () { W.dlg = false; gymGo('foyer'); if (er) W.inRet = er; AU.play('door', { gain: 0.6 });
    if (first) setTimeout(function () { scene(null, GYM_SC.arrive, function () { ev('world:gym:arrive:end'); helpTip('gymdg', { t: 'Gouki\u2019s Gym', h: '<p>Eight rooms. Find Gouki\u2019s three <b>trophies</b> and place them on the Annex board.</p><p>The Annex is a <b>safe room</b>. Gouki waits on the <b>Main Court</b> \u2014 not outside.</p>' }); }); ev('world:gym:arrive'); }, 500); }); }
function gymPop() { var I = W.inside, D = INT[I.id], k = D.gym, R = GYMG[k], S = gymS(), b = !!SAVE.gouki; W.dgF = []; W.dgRelay = null; W.libN = {}; W.artW = []; W.gymSeal = null;
  var _postOn = b && !!S.postRf; (R.foes || []).forEach(function (p, i) { var key = 'g' + k + i; if (b && !_postOn) return; var _gdown = _postOn ? !!(S.rf && S.rf[key]) : !!S.f[key]; if (_gdown) return; /* after Gouki outdoor win, gym empties unless post-boss respawn enabled */ if (k === 'arena' && !b && !gymOpen()) return;
    var id = GYM_FOES[(i + k.length + i * 2) % GYM_FOES.length], s = intSprite(id + '_map', SPH, 'dgfoe'); s.el.classList.add('foe'); s.el.dataset.cel = 1; /* v4.61: full cel bully sheets */
    var a = lw(R, p); s.x = a[0]; s.y = a[1]; place(s, 0); waddle(s, 0, Math.PI / 2); W.dgF.push({ key: key, id: id, s: s, hx: a[0], hy: a[1], tx: null, ty: null, wait: 0.6 + Math.random() * 1.5, st: 'walk', stun: 0 }); });
  if (R.spots && R.spots.some(function (q) { return q.id === 'seal'; }) && !S.sl[k] && !b) { var sp = R.spots.find(function (q) { return q.id === 'seal'; }), c = lw(R, [(sp.r[0] + sp.r[2]) / 2, (sp.r[1] + sp.r[3]) / 2]);
    W.gymSeal = libProp('gy_seal', c[0], c[1], 40, 40, 'gseal'); }
  if (k === 'arena' && gymOpen() && !b) { /* v4.64: Gouki stands on the Main Court for the finale */
    var cr = lw(R, [640, 400]), gs = intSprite('gouki_cw', SPH, 'dgfoe');
    gs.gW = Math.round(SPW * GK_C); gs.gH = Math.round(SPH * GK_C); gs.k = gs.gH / SPH; gs.el.style.width = gs.gW + 'px'; gs.el.style.height = gs.gH + 'px'; frameBg(gs.el, 'gouki_cw', 2, 0, gs.gW, gs.gH); /* v5.3 #6: sized to its frames (no squish, no bleed) */ gs.el.dataset.cel = 1; gs.gkPose = 0; gs.el.dataset.gkpose = 'cw';
    gs.el.classList.add('foe', 'boss', 'mbmodel', 'dgrelay'); gs.el.dataset.who = 'gouki'; gs.el.dataset.mb = 'gouki';
    gs.x = cr[0]; gs.y = cr[1]; place(gs, 0); waddle(gs, 0, Math.PI / 2); W.dgRelay = gs; W.gymGouki = gs;
    try { gkFeedCrowd(R); } catch (eFC) { ev('world:gym:feed:err:' + (eFC && eFC.message)); } /* sun3-ch1 */
  }
  (R.vend || []).forEach(function (v) { var X = v[2] * R.s, Y = v[3] * R.s, e = document.createElement('i'), left = gymVmLeft(v[0]);
    e.className = 'wvend in' + (v[1] === 'food' ? ' food' : '') + (left ? '' : ' empty'); e.dataset.lv = v[0]; e.style.backgroundImage = 'url(' + IMG.vend + ')'; e.style.left = X + 'px'; e.style.top = (Y - 6) + 'px'; e.style.zIndex = 100 + Math.round(Y); layer.appendChild(e); W.ints.push({ el: e }); });
  if (R.kit && !gymKitDone(R.kit.id)) { var kr = lr(R, R.kit.r); W.libKit = libProp('dl_kit', (kr[0] + kr[2]) / 2, kr[1] + (kr[3] - kr[1]) * 0.62, 46, 40, 'lkit'); }
  gymPlaques(k); gymHud(); if (typeof gymHushPop === 'function') gymHushPop(k); /* sun3-dread-gouki */ if (typeof ch1DropPop === 'function') ch1DropPop(); ev('world:dg:pop:' + I.id + ':' + W.dgF.length); }
/* sun3-ch1 (Ernest t3233u): Gouki's crowd on the Main Court bleachers, fed on through the finale; Tanaka, Mori and Kimura (dragged
 * back into the gym in the opening) sit on the east bleacher, gray-eyed. Static sprites + one CSS wisp each (cheap on a phone). */
function gkFeedCrowd(R) { var n = 0; W.gkCrowd = []; var add = function (sh, p) { if (!IMG[sh]) return; if (gkR2Dead()) { gkR2Rest(R, sh, p); n++; return; } /* GKR2SHOW: drained in round two = bodies */ var s = intSprite(sh, SPH, 'hollow'), a = lw(R, p), w = document.createElement('b'); s.el.classList.add('gkfeed'); w.className = 'gkw'; s.el.appendChild(w);
    s.x = a[0]; s.y = a[1]; place(s, 0); waddle(s, 0, p[0] < 640 ? 0 : Math.PI); n++; W.gkCrowd.push({ s: s, sh: sh, p: p }); return s; };
  [[118, 205], [118, 285], [118, 365], [118, 445], [1162, 205], [1162, 465]].forEach(function (p) { add('cafe_stu_map', p); });
  [['stu_tanaka', [1162, 270]], ['stu_mori', [1162, 335]], ['stu_kimura', [1162, 400]]].forEach(function (t) { var s = add(t[0] + '_map', t[1]); if (s) { s.el.classList.add('gkthree'); s.el.dataset.kn = t[0]; } });
  ev('world:gym:feed:' + n); }
/*GKR2SHOW_BEGIN*/
/* gouki-r2show (Erik t1319u / t1320u / t1323u): round two of Gouki's finale opens with the drain. The camera pans over both stands, purple
 * spirits are pulled out of every spectator, the spectators drop (they DIE: no gore, bodies stay on the court, nobody wakes; Gouki's later
 * fall frees only the students he merely controlled), the spirits stream across and pour into Gouki in a light show. ~8 s, tap to skip.
 * No per-frame loop: WAAPI + a handful of timeouts that all stop at the end; elements are removed. SAVE.gkR2 = 1 keeps the bodies in the
 * stands for the rest of the fight (gkFeedCrowd redraws them) and is cleared when Gouki finally falls. Source: tools/gouki-r2show/gkr2show.js. */
['cafe_stu_fall', 'stu_tanaka_drop', 'stu_mori_drop', 'stu_kimura_drop'].forEach(function (k) { if (!IMG[k]) IMG[k] = wUrl(k); });
var GKR2 = { cw: 340, ch: 280, gy: 270, n: 4 };
function gkR2Dead() { return !!(SAVE.gkR2 && !SAVE.gouki && !SAVE.ch1); }
function gkR2Key(sh) { return sh === 'cafe_stu_map' ? 'cafe_stu_fall' : String(sh).replace(/_map$/, '') + '_drop'; }
function gkR2El(key, x, y, flip, fr) { var sc = SPH / 256, e = document.createElement('div'); e.className = 'wsp gkr2b'; e.dataset.npc = 'gkspec_down';
  e.style.width = (GKR2.cw * sc).toFixed(1) + 'px'; e.style.height = (GKR2.ch * sc).toFixed(1) + 'px'; e.style.backgroundImage = 'url(' + IMG[key] + ')';
  e.style.backgroundSize = (GKR2.n * GKR2.cw * sc).toFixed(1) + 'px ' + (GKR2.ch * sc).toFixed(1) + 'px';
  e.fr = function (f) { e.style.backgroundPosition = (-f * GKR2.cw * sc).toFixed(1) + 'px 0px'; e.dataset.gfr = f; }; e.fr(fr || 0);
  e.style.transform = 'translate3d(' + (x - GKR2.cw * sc / 2).toFixed(1) + 'px,' + (y - GKR2.gy * sc).toFixed(1) + 'px,0)' + (flip ? ' scaleX(-1)' : ''); e.style.zIndex = 100 + Math.round(y) - 30;
  layer.appendChild(e); return e; }
function gkR2Rest(R, sh, p) { var a = lw(R, p), e = gkR2El(gkR2Key(sh), a[0], a[1], p[0] > 640, 3); e.classList.add('dead'); W.ints.push({ el: e }); ev('world:gkr2:body'); }
function gkR2Show(done) {
  var K = cinK(), C = (W.gkCrowd || []).filter(function (c) { return c.s && c.s.el && c.s.el.parentNode; }), g = gkSpr(), R = typeof GYMG !== 'undefined' ? GYMG.arena : null;
  if (!C.length || !g || !R || !W.inside || W.inside.id !== 'gy_arena' || gkR2Dead()) { SAVE.gkR2 = 1; save(); done(); return; }
  SAVE.gkR2 = 1; save(); ev('world:gkr2:start:' + C.length);
  var cut0 = W.cut, busy0 = W.gymBossBusy; W.cut = 1; W.gymBossBusy = 1; W.gkCineArm = 0; /* nothing (Gouki's boss intro, taps) may start while the show runs */
  var Z = { T: [], A: [], E: [], over: 0 }, S0 = W.S, bars0 = !!($('#wcinb') && $('#wcinb').classList.contains('on')), SP = [];
  C.forEach(function (c, i) { var a = lw(R, c.p); c.x = a[0]; c.y = a[1]; c.west = c.p[0] < 640; c.i = i; });
  var WS = C.filter(function (c) { return c.west; }), ES = C.filter(function (c) { return !c.west; });
  function at(ms, fn) { var t = setTimeout(function () { if (!Z.over) fn(); }, Math.round(ms * K)); Z.T.push(t); return t; }
  function T(x, y, s, r) { return 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + (r || 0).toFixed(1) + 'deg) scale(' + (s == null ? 1 : s) + ')'; }
  function anim(el, kf, o) { if (!el || !el.animate) return null; o = o || {}; o.duration = Math.max(1, Math.round((o.duration || 600) * K)); if (o.delay) o.delay = Math.round(o.delay * K); var a = el.animate(kf, o); Z.A.push(a); return a; }
  function mk(cls, x, y, z, tag) { var e = document.createElement(tag || 'i'); e.className = cls; e.style.zIndex = z || 5000; e.style.transform = T(x, y, 1, 0); layer.appendChild(e); Z.E.push(e); return e; }
  function fx(id, cls) { var e = document.createElement('div'); e.id = id; if (cls) e.className = cls; document.body.appendChild(e); Z.E.push(e); return e; }
  function view(P, z, fy) { var S = S0 * z, cw = W.vw / S, ch = W.vh / S, x = Math.max(0, Math.min(MW - cw, P[0] - cw / 2)), y = P[1] - ch * (fy || 0.55); if (cw >= MW) x = (MW - cw) / 2; y = ch >= MH ? (MH - ch) / 2 : Math.max(0, Math.min(MH - ch, y)); return { S: S, x: x, y: y }; }
  function pan(P, z, ms, fy) { sotaCamGo([view(P, z, fy)], Math.round(ms * K), 'cubic-bezier(.45,0,.25,1)', null); }
  function mid(L) { var x = 0, y = 0; L.forEach(function (c) { x += c.x; y += c.y; }); return [x / L.length, y / L.length]; }
  function gp() { return [g.x, g.y - SPH * (g.k || 1) * 0.6]; }
  var _gkrNgp = !!(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp);
  var vig = fx('gkr2V'), flash = fx('gkr2F'), tap = fx('gkr2T'); tap.innerHTML = _gkrNgp ? '<i>Tap to skip</i>' : ''; vig.offsetWidth; vig.classList.add('on'); cinBars(1);
  tap.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation();
    if (!(typeof SAVE !== 'undefined' && SAVE && SAVE.ngp)) return; /* v6.7.49: unskippable on new game; NG+ only */
    if (root.FFF_NGSKIP && root.FFF_NGSKIP.tap) { root.FFF_NGSKIP.tap('gkr2', function () { end(1); }, function () { return !Z.over; }); return; } end(1); });
  function bodyOf(c) { if (!c.b) { c.b = gkR2El(gkR2Key(c.sh), c.x, c.y, !c.west, 0); Z.E.push(c.b); } return c.b; }
  function leave(c, j) { /* the spirit tears out of the chest and hovers; the body drops */
    var x = c.x, y = c.y - SPH * 0.5, hx = x + ((c.i % 3) - 1) * 16, hy = y - 56 - (c.i % 3) * 12, e = mk('gkr2sp', x, y);
    e.style.opacity = 0; anim(e, [{ transform: T(x, y, 0.3, 0), opacity: 0 }, { transform: T(x + 6, y - 30, 0.9, 8), opacity: 1, offset: 0.45 }, { transform: T(hx, hy, 1, -4), opacity: 1 }], { duration: 1050, easing: 'ease-out', fill: 'forwards' });
    SP.push({ e: e, x: hx, y: hy, w: c.west });
    c.s.el.classList.add('gkr2tug'); if (j === 0) AU.play('swirl', { gain: 0.5 });
    at(420, function () { var b = bodyOf(c); c.s.el.style.visibility = 'hidden'; c.s.el.classList.remove('gkr2tug'); AU.play('tap', { gain: 0.3 });
      at(140, function () { b.fr(1); }); at(300, function () { b.fr(2); AU.play('place', { gain: 0.35 }); }); at(460, function () { b.fr(3); b.classList.add('dead'); }); }); }
  function pour(sp, j) { var G = gp(), x0 = sp.x, y0 = sp.y, mx = (x0 + G[0]) / 2 + (sp.w ? -30 : 30), my = Math.min(y0, G[1]) - 90 - (j % 3) * 18, a1 = Math.atan2(my - y0, mx - x0) * 180 / Math.PI - 90, a2 = Math.atan2(G[1] - my, G[0] - mx) * 180 / Math.PI - 90;
    var kf = function (o) { return [{ transform: T(x0, y0, 1.4, a1), opacity: o }, { transform: T(mx, my, 1.7, a1), opacity: o, offset: 0.5 }, { transform: T(G[0], G[1], 0.9, a2), opacity: o, offset: 0.92 }, { transform: T(G[0], G[1], 0.2, a2), opacity: 0 }]; };
    anim(sp.e, kf(1), { duration: 1500, easing: 'cubic-bezier(.45,0,.75,.65)', fill: 'forwards' });
    for (var q = 1; q <= 4; q++) { var t = mk('gkr2sp tr', x0, y0); t.style.opacity = 0; anim(t, kf(0.6 - q * 0.11), { duration: 1500, delay: q * 80, easing: 'cubic-bezier(.45,0,.75,.65)', fill: 'both' }); }
    at(1450, function () { var gl = mk('gkr2spark', G[0], G[1], 5001); anim(gl, [{ transform: T(G[0], G[1], 0.3, 0), opacity: 0.95 }, { transform: T(G[0], G[1], 1.5, 0), opacity: 0 }], { duration: 360, fill: 'forwards' }); if (j % 3 === 0) AU.play('tick', { gain: 0.35 }); }); }
  function ring(x, y, d) { var e = mk('gkr2ring', x, y, 4990); e.style.opacity = 0; anim(e, [{ transform: T(x, y, 0.2, 0), opacity: 0.95 }, { transform: T(x, y, 4.6, 0), opacity: 0 }], { duration: 1000, delay: d || 0, easing: 'ease-out', fill: 'both' }); }
  function beam(x, y, r, d) { var e = mk('gkr2beam', x, y - 560, 4980); e.style.opacity = 0; anim(e, [{ transform: T(x, y - 560, 1, r) + ' scaleY(0)', opacity: 0 }, { transform: T(x, y - 560, 1, r) + ' scaleY(1)', opacity: 1, offset: 0.25 }, { transform: T(x, y - 560, 1.4, r) + ' scaleY(1)', opacity: 0.85, offset: 0.7 }, { transform: T(x, y - 560, 0.3, r) + ' scaleY(1)', opacity: 0 }], { duration: 1500, delay: d || 0, fill: 'both' }); }
  function end(skip) { if (Z.over) return; Z.over = 1; Z.T.forEach(clearTimeout); Z.A.forEach(function (a) { try { a.cancel(); } catch (e) {} });
    C.forEach(function (c) { var b = bodyOf(c); b.fr(3); b.classList.add('dead'); W.ints.push({ el: b }); c.s.el.style.visibility = 'hidden'; c.s.el.classList.remove('gkr2tug'); });
    Z.E.forEach(function (e) { if (e.parentNode && !(e.classList && e.classList.contains('gkr2b'))) e.remove(); });
    sotaCamEnd(); camera(true); if (!bars0) cinBars(0); if (g.gkPose !== 0) gkStage(0); if (g.el) { g.el.classList.add('gkaura'); setTimeout(function () { if (g.el) g.el.classList.remove('gkaura'); }, 1400); }
    W.cut = cut0; W.gymBossBusy = busy0 || 0; W.gkCineArm = 0;
    ev('world:gkr2:' + (skip ? 'skip' : 'end')); setTimeout(done, 30); }
  /* the show (1x ms) */
  g.el.classList.add('gkaura'); AU.play('rumble', { gain: 0.5 }); pan(mid(WS.length ? WS : C), 1.5, 1250, 0.6);
  at(700, function () { tap.classList.add('on'); });
  WS.forEach(function (c, j) { at(1050 + j * 210, function () { leave(c, j); }); });
  at(2950, function () { pan(mid(ES.length ? ES : C), 1.5, 1050, 0.6); });
  ES.forEach(function (c, j) { at(3550 + j * 210, function () { leave(c, j); }); });
  at(4800, function () { pan(gp(), 0.85, 1000, 0.55); AU.play('charge', { gain: 0.7 }); });
  at(5500, function () { AU.play('swirl', { gain: 0.6 });
    var A = SP.filter(function (s) { return s.w; }), B = SP.filter(function (s) { return !s.w; }), L = []; for (var u = 0; u < Math.max(A.length, B.length); u++) { if (A[u]) L.push(A[u]); if (B[u]) L.push(B[u]); }
    L.forEach(function (sp, j) { at(j * 120, function () { pour(sp, j); }); }); });
  at(6700, function () { pan(gp(), 1.35, 1000, 0.56); var G = gp(), fy = g.y; var gl = mk('gkr2glow', G[0], G[1], 99); anim(gl, [{ transform: T(G[0], G[1], 0.4, 0), opacity: 0 }, { transform: T(G[0], G[1], 1.1, 0), opacity: 0.9, offset: 0.3 }, { transform: T(G[0], G[1], 0.8, 0), opacity: 0.5, offset: 0.55 }, { transform: T(G[0], G[1], 1.6, 0), opacity: 0.95, offset: 0.8 }, { transform: T(G[0], G[1], 2.4, 0), opacity: 0 }], { duration: 1700, fill: 'both' });
    beam(g.x, fy, -16, 0); beam(g.x, fy, 0, 120); beam(g.x, fy, 16, 240); ring(g.x, fy, 0); ring(g.x, fy, 260); AU.play('rumble', { gain: 0.6 }); });
  at(7700, function () { var G = gp(); flash.classList.add('on'); anim(flash, [{ opacity: 0 }, { opacity: 0.95, offset: 0.2 }, { opacity: 0 }], { duration: 560, fill: 'none' }); wShake(); AU.play('boom', { gain: 0.85 }); AU.play('shatter', { gain: 0.4 }); setTimeout(function () { AU.play('gong', { gain: 0.45 }); }, 120);
    ring(g.x, g.y, 0); ring(g.x, g.y, 200); gkStage(0); at(380, function () { wShake(); }); });
  at(8450, function () { vig.classList.remove('on'); });
  at(8900, function () { end(0); });
  at(11500, function () { end(0); }); /* safety */
}
/*GKR2SHOW_END*/
/*GKBOND_BEGIN*/
/* gouki-bondchoice (Erik t1338u / t1343u / t1344u / t1346u / t1347u): the round-two bond question. Right after the drain show (gouki-r2show)
 * Gouki keeps Tanaka, Mori and Kimura (the three Ryo freed in the opening) for last and hangs them in the air above him, draining them. Aoi's card
 * 'gk_stands' is the Ch1 Gouki bond question (it replaces the gym-doors question 'dg_gouki' and pays its XP, graded best/mid/clash
 * against the locked path; B.path never changes). The outcome is ONE dice roll per path (GKBC_ODDS), played out in the scene: streams
 * snap or the kid's spirit is torn out (he dies; no blood). Stored in SAVE.gkBC / SAVE.gkSaved so a reload never re-rolls.
 * Payoff: each survivor gives a one-time assist in the final round (all three: a fourth, special one), Gouki names only the dead in
 * the Bond moment, survivors stand at the shrine (none: a darker beat for Ryo), Ch2 stubs in GKBC_CH2. No per-frame loop: WAAPI and
 * a few timeouts that stop. Test hooks: root.FFF_BOND = path (existing), root.FFF_GKBC = { n: 0-3 } or { saved: ['tut1', ...] }.
 * Source: tools/goukibond/gkbond.js */
var GKBC_ODDS = { /* chance of 0 / 1 / 2 / 3 saved, by the answer picked (tune here) */
  balanced: [0, 0.65, 0.35, 0],      /* Compassionate: Ryo always gets one out; about 35% two; never three */
  strategic: [0.05, 0.40, 0.40, 0.15], /* Strategic: mostly one or two; about 15% all three; a small chance of none */
  fierce: [0.25, 0.25, 0.25, 0.25] }; /* Fierce: a coin flip */
var GKBC_PAY = { best: 30, mid: 15, clash: 6 }; /* GGD-362 */ /* the removed gym-doors question's pay (dg_gouki), moved here */
var GKBC_KIDS = ['tut1', 'tut2', 'tut3'], GKBC_SH = { tut1: 'stu_tanaka', tut2: 'stu_mori', tut3: 'stu_kimura' }, GKBC_FN = { tut1: 'Tanaka', tut2: 'Mori', tut3: 'Kimura' };
var GKBC_AS = { /* the one-time assists in the final round, matched to the opening: Kimura hits hardest, Tanaka is Ryo's loud classmate, Mori felt the pull */
  tut3: { fx: 'chair', t: 'CHAIR', h: 'Kimura hurls a folding chair. Gouki staggers and loses his next turn.' },
  tut1: { fx: 'shout', t: 'WARNING', h: 'Tanaka yells a warning. Gouki\u2019s next hit misses.' },
  tut2: { fx: 'chain', t: 'CHAIN', h: 'Mori grabs the medallion chain and yanks. Gouki\u2019s next hit is 4 weaker.' },
  all: { fx: 'three', t: 'ALL THREE', h: 'All three at once: \u201cGet him, Ryo!\u201d His Guard breaks and your next hit is 3 stronger.' } };
var GKBC_CH2 = { /* Ch2 stubs: a flag and one line each; nothing calls these yet except gkBcCh2() */
  rumor: { kid: 'tut1', line: 'Tanaka hears everything in Class 1-A. If the coat comes back, he\u2019ll hear it first.' },
  tip: { kid: 'tut2', line: 'Mori\u2019s family runs the corner shop. He won\u2019t take your yen. Not this week.' },
  crew: { kid: 'tut3', line: 'Kimura cracks his knuckles. \u201cYou go somewhere ugly, I\u2019m going too.\u201d' },
  memorial: { line: 'A row of paper cranes by the gym doors. Names on every wing.' } };
if (typeof BOND_Q !== 'undefined') BOND_Q.gk_stands = { q: '<b>Aoi\u2019s call</b><p>He\u2019s got Tanaka, Mori and Kimura up in the air. He\u2019s drinking them. What do we do?</p>',
  o: { fierce: ['Hit him while he feeds', 'Fierce'], strategic: ['Go for the medallion', 'Strategic'], balanced: ['Try to reach them', 'Compassionate'] } };
if (typeof BOND_TXT !== 'undefined') BOND_TXT.gk_stands = { _noReact: 1,
  balanced: [['ryo', 'I pulled them out once already. I\u2019m not watching it again. {fast}Go!{/fast}', { mood: 'angry' }], ['aoi', 'Ryo, wait\u2014', { mood: 'neutral' }], ['gouki', '{slow}Go on. Run.{/slow}', { mood: 'calm' }]],
  fierce: [['ryo', 'I pulled them out once already. {shout}You don\u2019t get them back.{/shout}', { mood: 'angry', hype: 1 }], ['aoi', 'He\u2019s open. {fast}Now!{/fast}', { mood: 'neutral' }], ['gouki', 'Bold. {slow}Hit me. They still go.{/slow}', { mood: 'calm' }]],
  strategic: [['aoi', 'It\u2019s the medallion. It\u2019s pulling them through it. I\u2019ve got the pattern\u2014', { mood: 'neutral' }], ['ryo', 'I saved them once. Tell me where to break it.', { mood: 'neutral' }], ['gouki', '{slow}Read it all you like.{/slow}', { mood: 'calm' }]] };
if (typeof BOND_MID !== 'undefined') BOND_MID.gk_stands = 'strategic';
if (typeof BCALL_NAME !== 'undefined') BCALL_NAME.gk_stands = 'Gouki\u2019s three';
function gkBcSt() { var o = SAVE.gkBC; return o && o.ng === (SAVE.ngp | 0) && o.saved ? o : null; } /* null = not played on this run (old saves: nothing changes) */
function gkBcSaved() { var o = gkBcSt(); return o ? o.saved.slice() : []; }
function gkBcDead() { var o = gkBcSt(); return o ? o.dead.slice() : []; }
function gkBcNames(L) { L = L.map(function (k) { return GKBC_FN[k]; }); return L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1]; }
function gkBcRoll(p) { /* once per run; a reload reads SAVE.gkBC */
  var o = gkBcSt(); if (o) return o; var F = root.FFF_GKBC, n, ids = GKBC_KIDS.slice(), saved;
  if (F && F.saved) saved = F.saved.filter(function (k) { return GKBC_KIDS.indexOf(k) >= 0; });
  else { if (F && F.n != null) n = Math.max(0, Math.min(3, F.n | 0)); else { var O = GKBC_ODDS[p] || GKBC_ODDS.fierce, r = Math.random(), acc = 0; n = 3; for (var i = 0; i < 4; i++) { acc += O[i]; if (r < acc) { n = i; break; } } }
    for (var j = ids.length - 1; j > 0; j--) { var q = Math.floor(Math.random() * (j + 1)), t = ids[j]; ids[j] = ids[q]; ids[q] = t; } saved = ids.slice(0, n); }
  saved = GKBC_KIDS.filter(function (k) { return saved.indexOf(k) >= 0; });
  o = SAVE.gkBC = { p: p, saved: saved, dead: GKBC_KIDS.filter(function (k) { return saved.indexOf(k) < 0; }), ng: SAVE.ngp | 0, forced: F ? 1 : 0 }; SAVE.gkSaved = saved.slice();
  SAVE.sc = SAVE.sc || {}; if (saved.length === 3) SAVE.sc.gkbc3 = 1; save(); ev('world:gkbc:roll:' + p + ':' + saved.length + ':' + (saved.join(',') || 'none')); return o; }
/* --- the three over Gouki (Erik t1370u): spread wide, lifted above his head, limp in their own drop sheet's first frame, drained along thick glowing streams --- */
var GKBC_AIR = [[-1.5, 0.25], [0, 0.62], [1.5, 0.25]]; /* per kid: x offset from Gouki and feet height above Gouki's head, in SPH (tune) */
var GKBC_MOTES = 4, GKBC_GULP = 1150; /* motes per stream (3 streams, so 12 max) and ms between gulps */
function gkBcSpot(i) { var g = gkSpr(); if (!g) return [0, 0]; return [g.x + (i === 1 ? SPH * 0.75 : (i - 1) * SPH * 1.25), g.y + (i === 1 ? 58 : 22)]; } /* where they come down on the boards */
function gkBcAir(i) { var g = gkSpr(), A = GKBC_AIR[i] || GKBC_AIR[1]; if (!g) return [0, 0]; return [g.x + A[0] * SPH, g.y - ((g.k || 1) + A[1]) * SPH]; }
function gkBcGk() { var g = gkSpr(); return g ? [g.x, g.y - SPH * (g.k || 1) * 0.58] : [0, 0]; } /* Gouki's chest, where the streams pour in */
function gkBcCam(on) { /* frame Gouki low and the three above him, clear of the dialog box and the choice card; released by gkBcCam(0) */
  if (typeof sotaCamGo !== 'function') return; if (!on) { if (W.gkBcCam) { W.gkBcCam = 0; sotaCamEnd(); camera(true); } return; }
  var g = gkSpr(); if (!g) return; var S = W.S * 1.4, cw = W.vw / S, ch = W.vh / S, x = Math.max(0, Math.min(MW - cw, g.x - cw / 2)), y = Math.max(0, Math.min(MH - ch, g.y - ch * 0.44));
  W.gkBcCam = 1; sotaCamGo([{ S: S, x: x, y: y }], Math.round(900 * cinK()), 'cubic-bezier(.45,0,.25,1)', null); }
function gkBcKid(k) { return (W.gkBcKids || []).filter(function (c) { return c.k === k; })[0]; }
function gkBcNm(x, y, txt, cls) { var e = document.createElement('div'); e.className = 'gkbcNm ' + (cls || ''); e.innerHTML = txt; e.style.left = x + 'px'; e.style.top = y + 'px'; e.style.zIndex = 6000; layer.appendChild(e); setTimeout(function () { if (e.parentNode) e.remove(); }, Math.round(2600 * cinK())); return e; }
function gkBcSheet(c) { var key = typeof gkR2Key === 'function' && typeof gkR2El === 'function' && typeof GKR2 !== 'undefined' ? gkR2Key(c.sh) : null; return key && IMG[key] ? key : null; }
function gkBcMove(c, x, y, fr) { /* the kid's body: the limp pose (drop sheet) when gouki-r2show is in, else the walk sprite */
  var g = gkSpr(), flip = g ? x > g.x + 1 : false, key = gkBcSheet(c); c.ax = x; c.ay = y;
  if (key) { var sc = SPH / 256; if (!c.lp) { c.lp = gkR2El(key, x, y, flip, fr || 0); c.lp.classList.add('gkbcLev'); c.lp.dataset.npc = 'gkbc_air'; if (c.s && c.s.el) c.s.el.style.visibility = 'hidden'; }
    if (fr != null) c.lp.fr(fr); c.lp.style.transform = 'translate3d(' + (x - GKR2.cw * sc / 2).toFixed(1) + 'px,' + (y - GKR2.gy * sc).toFixed(1) + 'px,0)' + (flip ? ' scaleX(-1)' : ''); c.lp.style.zIndex = 5002; return c.lp; }
  if (!c.s || !c.s.el) return null; c.s.x = x; c.s.y = y; place(c.s, 0); c.s.el.classList.add('gkbcLev'); c.s.el.style.visibility = ''; c.s.el.style.zIndex = 5002; return c.s.el; }
function gkBcEl(c) { return c.lp || (c.s && c.s.el); }
function gkBcTw(c, X, Y, d, ez, arc, done, xarc) { /* rAF tween, only while it runs; xarc bows the path sideways (the middle kid comes down around Gouki, not through him) */ var x0 = c.ax, y0 = c.ay, t0 = performance.now();
  (function st() { var el = gkBcEl(c); if (!el || !el.parentNode) { if (done) done(); return; } var u = Math.max(0, Math.min(1, (performance.now() - t0) / d)), e = ez(u);
    gkBcMove(c, x0 + (X - x0) * e + Math.sin(u * Math.PI) * (xarc || 0), y0 + (Y - y0) * e - Math.sin(u * Math.PI) * (arc || 0)); if (u < 1) requestAnimationFrame(st); else if (done) done(); })(); }
var GKBC_EZ = { io: function (u) { return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }, out: function (u) { return 1 - Math.pow(1 - u, 3); }, fall: function (u) { return u * u; }, soft: function (u) { return 1 - Math.pow(1 - u, 2); } };
/* the drain FX: one small SVG around the four of them (three streams + motes), a flare at Gouki's chest, a screen tint; built on the pull, gone after the outcome */
function gkBcFxOn() { gkBcFxOff(); var K = W.gkBcKids || [], g = gkSpr(); if (!K.length || !g) return null;
  var NS = 'http://www.w3.org/2000/svg', G = gkBcGk(), P = K.map(function (c) { return [c.ax, c.ay - SPH * 0.6]; }), xs = P.map(function (p) { return p[0]; }).concat(G[0]), ys = P.map(function (p) { return p[1]; }).concat(G[1]);
  var bx = Math.min.apply(0, xs) - SPH, by = Math.min.apply(0, ys) - SPH * 0.6, bw = Math.max.apply(0, xs) + SPH - bx, bh = Math.max.apply(0, ys) + SPH * 0.6 - by;
  var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'gkbcS'); svg.setAttribute('width', bw.toFixed(0)); svg.setAttribute('height', bh.toFixed(0)); svg.setAttribute('viewBox', '0 0 ' + bw.toFixed(0) + ' ' + bh.toFixed(0));
  svg.style.transform = 'translate3d(' + bx.toFixed(1) + 'px,' + by.toFixed(1) + 'px,0)'; svg.style.zIndex = 4995;
  var h = '<defs><linearGradient id="gkbcGr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3c6ff"/><stop offset=".55" stop-color="#a14dff"/><stop offset="1" stop-color="#ffffff"/></linearGradient><radialGradient id="gkbcRg"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#d9b0ff" stop-opacity=".85"/><stop offset="1" stop-color="#8a3dff" stop-opacity="0"/></radialGradient></defs>';
  K.forEach(function (c, i) { var a = P[i], x0 = a[0] - bx, y0 = a[1] - by, x3 = G[0] - bx + (a[0] < G[0] - 1 ? -6 : a[0] > G[0] + 1 ? 6 : 0), y3 = G[1] - by, s = a[0] < G[0] - 1 ? -1 : a[0] > G[0] + 1 ? 1 : 0;
    var d = 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' C' + (x0 + s * SPH * 0.12 + (s ? 0 : SPH * 0.3)).toFixed(1) + ' ' + (y0 + SPH * 0.75).toFixed(1) + ' ' + (x3 + s * SPH * 0.9 - (s ? 0 : SPH * 0.3)).toFixed(1) + ' ' + (y3 - SPH * 0.5).toFixed(1) + ' ' + x3.toFixed(1) + ' ' + y3.toFixed(1);
    h += '<g class="gkbcSt" data-k="' + c.k + '"><path id="gkbcP' + i + '" class="o" d="' + d + '"/><path class="m" d="' + d + '"/><path class="c" d="' + d + '"/>';
    for (var j = 0; j < GKBC_MOTES; j++) h += '<g class="mt"><circle r="5.5" fill="url(#gkbcRg)"/><circle r="1.8" fill="#fff"/><animateMotion dur="1.25s" begin="-' + (j * 1.25 / GKBC_MOTES + i * 0.17).toFixed(2) + 's" repeatCount="indefinite" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".55 0 .9 .6"><mpath href="#gkbcP' + i + '"/></animateMotion></g>';
    h += '<circle class="src" cx="' + x0.toFixed(1) + '" cy="' + y0.toFixed(1) + '" r="11" fill="url(#gkbcRg)"/></g>'; });
  svg.innerHTML = h; layer.appendChild(svg);
  var fl = document.createElement('i'); fl.className = 'gkbcFl'; fl.style.transform = 'translate3d(' + G[0].toFixed(1) + 'px,' + G[1].toFixed(1) + 'px,0)'; fl.style.zIndex = 4996; layer.appendChild(fl);
  var tint = document.createElement('i'); tint.className = 'gkbcTint'; (view || layer).appendChild(tint);
  var F = W.gkBcFx = { svg: svg, fl: fl, tint: tint, bx: bx, by: by, n: 0, tm: 0 }; if (g.el) g.el.classList.add('gkbcFeed');
  K.forEach(function (c) { var el = gkBcEl(c); if (el) el.dataset.wk = c.wk = 1; });
  F.tm = setTimeout(gkBcGulp, Math.round(500 * cinK())); ev('world:gkbc:streams:' + K.length); return F; }
function gkBcFlare(big) { var F = W.gkBcFx, g = gkSpr(); if (!F || !F.fl.animate) return; var s = big ? 1.9 : 1.25;
  F.fl.animate([{ opacity: 0, scale: '.35' }, { opacity: 1, scale: String(s), offset: 0.28 }, { opacity: 0, scale: String(s * 1.25) }], { duration: big ? 620 : 460, easing: 'ease-out' });
  if (F.tint) F.tint.animate([{ opacity: 0 }, { opacity: big ? 1 : 0.62, offset: 0.3 }, { opacity: 0 }], { duration: big ? 760 : 560, easing: 'ease-out' });
  if (g && g.el && g.el.animate) g.el.animate([{ filter: 'brightness(' + (big ? 1.9 : 1.45) + ') drop-shadow(0 0 ' + (big ? 16 : 10) + 'px rgba(186,104,255,.95))', offset: 0.22 }], { duration: big ? 560 : 420, easing: 'ease-out' });
  F.svg.animate([{ opacity: 1 }, { opacity: 0.7, offset: 0.12 }, { opacity: 1, offset: 0.3 }, { opacity: 1 }], { duration: 420 }); }
function gkBcGulp() { /* Gouki gulps: flare + tint + the kids dim a step; a timer chain that only runs while the streams are up, capped */
  var F = W.gkBcFx; if (!F) return; F.tm = 0; if (!F.svg.parentNode || ++F.n > 80) { gkBcFxOff(); return; } gkBcFlare(0);
  (W.gkBcKids || []).forEach(function (c) { var el = gkBcEl(c); if (el && !c.done) el.dataset.wk = c.wk = Math.min(4, (c.wk | 0) + (F.n % 2 ? 1 : 0)); });
  F.tm = setTimeout(gkBcGulp, Math.round(GKBC_GULP * cinK())); }
function gkBcFxOff() { var F = W.gkBcFx; if (!F) return; W.gkBcFx = null; if (F.tm) clearTimeout(F.tm); [F.svg, F.fl, F.tint].forEach(function (e) { if (e && e.parentNode) e.remove(); }); var g = gkSpr(); if (g && g.el) g.el.classList.remove('gkbcFeed'); }
function gkBcStream(c) { var F = W.gkBcFx; return F ? F.svg.querySelector('.gkbcSt[data-k="' + c.k + '"]') : null; }
function gkBcAt(c, f) { /* a point along the kid's stream (world px), f = 0 at the kid, 1 at Gouki */ var F = W.gkBcFx, st = gkBcStream(c), p = st && st.querySelector('path'); if (!p || !p.getTotalLength) return null; var q = p.getPointAtLength(p.getTotalLength() * f); return [q.x + F.bx, q.y + F.by]; }
function gkBcBurst(x, y, gold) { /* the stream breaks: a flash and ten shards (capped), CSS/WAAPI only */
  var sp = document.createElement('i'); sp.className = 'gkbcSpark' + (gold ? '' : ' vio'); sp.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; sp.style.zIndex = 5003; layer.appendChild(sp); setTimeout(function () { sp.remove(); }, 800);
  for (var i = 0; i < 10; i++) { var e = document.createElement('i'), a = i / 10 * Math.PI * 2 + 0.3, r = 34 + (i % 3) * 14; e.className = 'gkbcSh' + (gold ? '' : ' vio'); e.style.zIndex = 5003; layer.appendChild(e);
    var T = function (X, Y, s) { return 'translate3d(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px,0) rotate(' + (a * 57.3).toFixed(0) + 'deg) scale(' + s + ')'; };
    if (e.animate) e.animate([{ transform: T(x, y, 1), opacity: 1 }, { transform: T(x + Math.cos(a) * r, y + Math.sin(a) * r + 10, 0.4), opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    setTimeout(function (n) { return function () { n.remove(); }; }(e), 700); } }
function gkBcPull(nx) { /* Gouki lifts the three out of the stands and hangs them in the air above him, spread wide, then starts to drink */
  var K = W.gkBcKids || [], k = cinK(), left = 0; if (!K.length) { nx(); return; } ev('world:gkbc:pull:' + K.length); AU.play('swirl', { gain: 0.55 }); var g = gkSpr(); if (g && g.el) g.el.classList.add('gkaura');
  gkBcCam(1);
  K.forEach(function (c, i) { var s = c.s; if (!s || !s.el) return; left++; c.ax = s.x; c.ay = s.y; c.done = 0; s.el.classList.add('gkr2tug'); s.el.style.visibility = '';
    setTimeout(function () { s.el.classList.remove('gkr2tug'); gkBcMove(c, s.x, s.y, 0); var A = gkBcAir(i); gkBcTw(c, A[0], A[1], Math.round(1500 * k), GKBC_EZ.io, 46, function () { if (!--left) fin(); }); }, Math.round((260 + i * 180) * k)); });
  function fin() { gkBcFxOn(); AU.play('rumble', { gain: 0.45 }); setTimeout(nx, Math.round(420 * k)); } }
function gkBcSnap(c, nx) { /* the stream breaks with a burst; he comes down slowly to the boards, alive */
  var k = cinK(), i = GKBC_KIDS.indexOf(c.k), el = gkBcEl(c), st = gkBcStream(c); if (!el) { nx(); return; } AU.play('shatter', { gain: 0.6 }); AU.play('clash', { gain: 0.5 }); if (typeof wShake === 'function') wShake();
  var B = gkBcAt(c, 0.3) || [c.ax, c.ay - SPH * 0.9]; gkBcBurst(B[0], B[1], 1); gkBcFlare(0);
  if (st) { st.classList.add('snap'); setTimeout(function () { if (st.parentNode) st.remove(); }, 650); }
  c.done = 1; delete el.dataset.wk; el.classList.add('gkbcRel'); ev('world:gkbc:snap:' + c.k);
  var P = gkBcSpot(i); gkBcTw(c, P[0], P[1], Math.round(1150 * k), GKBC_EZ.soft, -18, function () { /* lands: back on his own feet (walk sprite), the limp pose goes */
    var s = c.s; if (c.lp && c.lp.parentNode) c.lp.remove(); c.lp = null; if (s && s.el) { s.x = P[0]; s.y = P[1]; s.el.classList.remove('gkr2tug', 'gkfeed', 'hollow', 'gkbcLev'); s.el.style.visibility = ''; var w = s.el.querySelector('.gkw'); if (w) w.remove(); s.el.classList.add('gkbcFree'); s.el.dataset.gkbc = 'saved'; place(s, 0); s.el.style.zIndex = 100 + Math.round(s.y); waddle(s, 0, -Math.PI / 2); }
    AU.play('place', { gain: 0.3 }); }, i === 1 ? SPH * 0.6 : 0);
  setTimeout(function () { gkBcNm(P[0], P[1] - SPH * 1.05, GKBC_FN[c.k].toUpperCase() + '<small>FREE</small>', 'ok'); }, Math.round(700 * k));
  setTimeout(nx, Math.round(1450 * k)); }
function gkBcDie(c, nx) { /* the stream goes white-hot, the spirit rides it into Gouki, the body falls (gouki-r2show's drop sheets; no gore). He dies. */
  var k = cinK(), i = GKBC_KIDS.indexOf(c.k), el = gkBcEl(c), st = gkBcStream(c), g = gkSpr(); if (!el) { nx(); return; } if (st) st.classList.add('pull'); AU.play('swirl', { gain: 0.5 }); ev('world:gkbc:tear:' + c.k);
  c.done = 1; el.dataset.wk = 5; if (c.lp) c.lp.fr(1); el.classList.add('gkbcTorn');
  var F = W.gkBcFx, p = st && st.querySelector('path'), e = document.createElement('i'); e.className = typeof gkR2Show === 'function' ? 'gkr2sp' : 'gkbcSp'; e.style.zIndex = 5004; layer.appendChild(e);
  var KF = [], G = gkBcGk(); if (p && p.getTotalLength && F) { var L = p.getTotalLength(); for (var j = 0; j <= 8; j++) { var q = p.getPointAtLength(L * j / 8), u = j / 8; KF.push({ transform: 'translate3d(' + (q.x + F.bx).toFixed(1) + 'px,' + (q.y + F.by).toFixed(1) + 'px,0) scale(' + (u < 0.15 ? 0.5 + u * 4 : 1.2 - u * 0.8).toFixed(2) + ')', opacity: j === 0 ? 0 : j === 8 ? 0.2 : 1, offset: 0.15 + 0.85 * Math.pow(u, 1.6) }); } KF.unshift({ transform: KF[0].transform, opacity: 0, offset: 0 }); }
  else KF = [{ transform: 'translate3d(' + c.ax + 'px,' + (c.ay - SPH * 0.6) + 'px,0) scale(.3)', opacity: 0 }, { transform: 'translate3d(' + G[0] + 'px,' + G[1] + 'px,0) scale(.3)', opacity: 0 }];
  var D = Math.round(1250 * k); if (e.animate) e.animate(KF, { duration: D, easing: 'linear', fill: 'forwards' }); setTimeout(function () { e.remove(); }, D + 80);
  setTimeout(function () { gkBcFlare(1); AU.play('rumble', { gain: 0.4 }); if (st) { st.classList.add('gone'); setTimeout(function () { if (st.parentNode) st.remove(); }, 500); }
    var P = gkBcSpot(i); el.classList.remove('gkbcTorn'); gkBcTw(c, P[0], P[1], Math.round(520 * k), GKBC_EZ.fall, 0, function () { var s = c.s, b = c.lp;
      if (b) { b.classList.remove('gkbcLev'); delete b.dataset.wk; b.style.zIndex = 100 + Math.round(P[1]) - 30; b.dataset.gkbc = 'dead'; b.dataset.npc = 'gkspec_down'; b.fr(2); W.ints.push({ el: b }); AU.play('place', { gain: 0.35 }); if (typeof wShake === 'function') wShake();
        setTimeout(function () { b.fr(3); b.classList.add('dead'); }, Math.round(170 * k)); c.b = b; c.lp = null; }
      else if (s && s.el) { s.el.classList.remove('gkbcLev'); delete s.el.dataset.wk; s.el.style.transition = 'opacity .5s'; s.el.style.opacity = '0.25'; }
      gkBcNm(P[0], P[1] - SPH * 1.05, GKBC_FN[c.k].toUpperCase() + '<small>GONE</small>', 'gone'); AU.play('tap', { gain: 0.3 }); ev('world:gkbc:die:' + c.k); setTimeout(nx, Math.round(900 * k)); }, i === 1 ? SPH * 0.45 : 0); }, D - Math.round(60 * k)); }
/* --- the scene: lines per outcome --- */
var GKBC_SNAP = { balanced: 'Ryo gets both hands on {N}\u2019s stream and tears it apart. {N} drifts down to the boards, gasping. Alive.',
  fierce: 'Ryo\u2019s strike rocks Gouki back a step. {N}\u2019s stream breaks. {N} drifts down to the boards, gasping. Alive.',
  strategic: 'Aoi\u2019s blade finds the line where it meets the medallion. {N}\u2019s stream breaks. {N} drifts down to the boards, gasping. Alive.' };
var GKBC_GONE = 'The stream goes white-hot. {N}\u2019s spirit tears loose and rides it down into Gouki. {N} falls and doesn\u2019t move.';
function gkBcOutcome(o) { var p = o.p, L = [], K = W.gkBcKids || [];
  GKBC_KIDS.forEach(function (k) { var c = gkBcKid(k), ok = o.saved.indexOf(k) >= 0, N = GKBC_FN[k];
    L.push(['@fn', function (nx) { if (!c) { nx(); return; } if (ok) gkBcSnap(c, nx); else gkBcDie(c, nx); }]);
    L.push(['', '<p class="dim">' + (ok ? GKBC_SNAP[p] || GKBC_SNAP.fierce : GKBC_GONE).replace(/\{N\}/g, N) + '</p>']); });
  var n = o.saved.length, D = gkBcNames(o.dead), S = gkBcNames(o.saved);
  if (n === 0) L.push(['gouki', 'You pulled them out once, Ryo. {slow}I only needed the once.{/slow}', { mood: 'calm' }], ['ryo', '{slow}' + D + '.{/slow}', { mood: 'sad' }], ['aoi', 'They\u2019re gone, Ryo. Don\u2019t let him have you too.', { mood: 'neutral' }]);
  else if (n === 3) L.push(['gouki', 'You\u2019d rather lose to me than lose them. {slow}Fine. Then lose.{/slow}', { mood: 'rage' }], ['ryo', 'All three. {shout}Again.{/shout}', { mood: 'angry', hype: 1 }], ['aoi', 'Tanaka, Mori, Kimura. Behind us. Now.', { mood: 'neutral' }]);
  else L.push(['gouki', 'Keep the scraps. {slow}I\u2019ve had my fill.{/slow}', { mood: 'calm' }], ['ryo', '{slow}' + D + (o.dead.length > 1 ? '. Both of them.' : '.') + '{/slow} That\u2019s on him.', { mood: 'sad' }], ['aoi', S + ', stay behind us. Don\u2019t look at the stands.', { mood: 'neutral' }]);
  L.push(['@fn', function (nx) { gkBcFxOff(); gkBcCam(0); if (n) gkBcBack(); nx(); }]);
  return L; }
function gkBcBack() { /* the survivors back off behind Ryo and Aoi; the dead stay where they fell */ var k = cinK(), g = gkSpr();
  (W.gkBcKids || []).forEach(function (c, i) { if (gkBcSaved().indexOf(c.k) < 0 || !c.s || !c.s.el) return; var P = gkBcSafe(i), s = c.s, done = function () { waddle(s, 0, -Math.PI / 2); };
    if (typeof actTo !== 'function') return; /* goukistand: two legs, never through the party or Gouki: near the middle step aside first, out wide walk down first */
    var M = g && Math.abs(s.x - g.x) < 90 ? [P[0], s.y] : [s.x, P[1]]; actTo(s, M[0], M[1], 120, function () { actTo(s, P[0], P[1], 120, done); }); }); }
/* goukistand (Ernest t4255u): the saved stand BEHIND Ryo and Aoi (below them on screen), off to the sides so nobody is between the party and Gouki or
 * covering the party, on the right (the speaker bust covers the bottom-left); anchored to the finale staging (gkStageParty: party at Gouki + 150), above the dialogue box. Was [g.x-196 | g.x | g.x+196, g.y+120] (Mori dead centre in front of Ryo). */
var GKBC_SAFE = [[148, 224], [96, 204], [198, 200]]; /* per kid (Tanaka, Mori, Kimura): x off Gouki, y below Gouki. All on the right: the dialogue bust sits bottom-left. The party stands at y +150/+165, x +-34 */
function gkBcSafe(i) { var g = gkSpr(), o = GKBC_SAFE[i] || GKBC_SAFE[1]; return g ? [g.x + o[0], g.y + o[1]] : [0, 0]; }
/* the mid-fight script (GK_FIN.mid) with the question spliced in after the drain show */
function gkBcMidLines() { var L = pathLines(GK_FIN.mid).slice(), o = gkBcSt(); if (o || !STORY || !STORY.bond || !STORY.bond(SAVE).path) return L;
  var si = -1; L.forEach(function (ln, i) { if (si < 0 && (ln[0] === '@fn' || (ln[0] === '' && /whole row slumps|stands go still/.test(ln[1] || '')))) si = i; });
  if (si < 0) return L; var A = L.slice(0, si + 1), rest = L.slice(si + 1), keep = rest.filter(function (ln) { return ln[0] === 'gouki' && /He gave me this|Alone, you break/.test(ln[1] || ''); });
  if (A[si][0] === '@fn' && rest[0] && rest[0][0] === '') A.push(['', '<p class="dim">The stands go still. Nobody up there is breathing. Gouki keeps three for last.</p>', { kneel: 0 }]);
  else if (A[si][0] === '') A[si] = ['', '<p class="dim">Up in the bleachers, a whole row slumps at once. Gouki keeps three for last.</p>', { kneel: 0 }];
  var Q = A.concat([['@fn', function (nx) { gkBcPull(nx); }],
    ['gouki', 'The rest were rows. {slow}These three I kept for last.{/slow}', { kneel: 0, mood: 'calm' }],
    ['gouki', 'You pulled them out of my hands once, Ryo. {slow}Watch me take them back.{/slow}', { kneel: 0, mood: 'calm' }],
    ['@fn', function (nx) { var B = STORY.bond(SAVE); STORY.BOND.PAY.gk_stands = B.picks && B.picks.dg_gouki ? { best: 0, mid: 0, clash: 0 } : GKBC_PAY; /* an old save that answered the gym doors keeps that XP; this pays nothing more */ nx(); }],
    ['@bond', 'gk_stands'],
    ['@fn', function (nx) { var B = STORY.bond(SAVE), p = (B.picks && B.picks.gk_stands) || root.FFF_BOND || 'fierce', o2 = gkBcRoll(p); scene(null, gkBcOutcome(o2), nx); /* played as its own scene (scene wrappers copy the row list, so no splicing) */ }]]);
  return Q.concat(keep.length ? keep : rest.slice(-1)); }
/* gouki-r2show: the drain show takes the six; the three stay up for the question */
if (typeof gkR2Show === 'function') { var _gkBcR2 = gkR2Show; gkR2Show = function (done) {
  if (gkBcSt() || SAVE.gouki || SAVE.ch1 || !(W.gkCrowd || []).length) return _gkBcR2(done);
  W.gkBcKids = []; W.gkCrowd = W.gkCrowd.filter(function (c) { var k = c.s && c.s.el && c.s.el.dataset.kn, id = k ? GKBC_KIDS.filter(function (q) { return GKBC_SH[q] === k; })[0] : null; if (id) { W.gkBcKids.push({ k: id, s: c.s, sh: c.sh, p: c.p }); return false; } return true; });
  W.gkBcKids.sort(function (a, b) { return GKBC_KIDS.indexOf(a.k) - GKBC_KIDS.indexOf(b.k); }); ev('world:gkbc:keep:' + W.gkBcKids.length);
  return _gkBcR2(done); }; }
if (typeof gkR2Rest === 'function') { var _gkBcRest = gkR2Rest; gkR2Rest = function (R, sh, p) { /* re-entry while the bodies stay: the dead three lie on the court, the saved stand at the side */
  var o = gkBcSt(), id = GKBC_KIDS.filter(function (q) { return GKBC_SH[q] + '_map' === sh; })[0]; if (!o || !id) return _gkBcRest(R, sh, p);
  var i = GKBC_KIDS.indexOf(id), g = gkSpr();
  if (o.saved.indexOf(id) >= 0) { var P = gkBcSafe(i), s = intSprite(sh, SPH, 'gkbcFree'); s.x = P[0]; s.y = P[1]; s.el.dataset.gkbc = 'saved'; place(s, 0); waddle(s, 0, -Math.PI / 2); ev('world:gkbc:stand:' + id); return; }
  var Q = gkBcSpot(i), e = gkR2El(gkR2Key(sh), Q[0], Q[1], g ? Q[0] > g.x : false, 3); e.classList.add('dead'); e.dataset.gkbc = 'dead'; W.ints.push({ el: e }); ev('world:gkr2:body'); }; }
/* the Bond moment: Gouki names only the dead */
function gkBcBondLines() { var L = pathLines(GK_FIN.bond).slice(), o = gkBcSt(); if (!o) return L; var D = o.dead.map(function (k) { return GKBC_FN[k]; });
  var ln = D.length ? ['gouki', D.join('. ') + '. {slow}They didn\u2019t fight it either.{/slow}', { mood: 'calm' }] : ['gouki', 'You kept all three. {slow}Who keeps you?{/slow}', { mood: 'calm' }];
  L.splice(1, 0, ln); return L; }
function gkBcAssist() { var o = gkBcSt(); if (!o || !o.saved.length) return null; var A = o.saved.map(function (k) { var a = GKBC_AS[k]; return { k: k, nm: GKBC_FN[k], fx: a.fx, t: a.t, h: a.h, url: ptPaintUrl(k, 'clean') || '' }; });
  if (o.saved.length === 3) A.push({ k: 'all', nm: 'Tanaka, Mori, Kimura', fx: 'three', t: GKBC_AS.all.t, h: GKBC_AS.all.h, url: '' }); return A; }
/* the shrine: survivors stand with the others; none saved = a darker beat */
var GKBC_SHRINE_AT = [[600, 1360], [626, 1300], [330, 1330]];
if (typeof sotaShrineSet === 'function') { var _gkBcShSet = sotaShrineSet; sotaShrineSet = function () { var r = _gkBcShSet.apply(this, arguments), at = sotaShrineAt();
  gkBcSaved().forEach(function (k, i) { var p = GKBC_SHRINE_AT[i], sh = GKBC_SH[k]; if (!IMG[sh + '_map']) return; var x = p[0] - 380 + at[0], y = p[1] - 1300 + at[1], s = sotaSpr(sh, x, y, Math.atan2(at[1] + 40 - y, at[0] - x)); s.el.dataset.gkbc = k; });
  ev('world:gkbc:shrine:' + gkBcSaved().length); return r; }; }
function gkBcShrineX() { var o = gkBcSt(), S = o ? o.saved : []; if (!o) return null;
  if (!S.length) return [['ryo', 'Tanaka. Mori. Kimura. {slow}I got them out once.{/slow}', { mood: 'sad' }], ['aoi', 'Ryo\u2014', { mood: 'neutral' }], ['ryo', '{slow}Once wasn\u2019t enough.{/slow}', { mood: 'sad' }]];
  var X = [[S[0], S.length === 3 ? 'All three of us. Twice now. {slow}We owe you twice.{/slow}' : 'You came back for us. {slow}Again.{/slow}', { mood: 'neutral' }]];
  if (o.dead.length) X.push(['ryo', '{slow}' + gkBcNames(o.dead) + '.{/slow} I won\u2019t forget ' + (o.dead.length > 1 ? 'them' : 'him') + '.', { mood: 'sad' }]); return X; }
/* the shrine rows: through gouki-ending's single hook gkEndShrineRows() when it exists (Aoi's turn toward the gym and back stay), else by wrapping sotaShrineLines */
function gkBcShrineSplice(L) { var X = gkBcShrineX(); if (!X) return L; var at = -1; L.forEach(function (ln, i) { if (at < 0 && ln[0] === 'ryo' && /too slow for them/.test(ln[1] || '')) at = i + 1; }); if (at < 0) return L;
  var R = L.slice(); [].splice.apply(R, [at, 0].concat(X)); ev('world:gkbc:shrine:lines:' + gkBcSaved().length); return R; }
if (typeof gkEndShrineRows === 'function') { var _gkBcEnd = gkEndShrineRows; gkEndShrineRows = function () { return gkBcShrineSplice(_gkBcEnd.apply(this, arguments)); }; }
else if (typeof sotaShrineLines === 'function') { var _gkBcShL = sotaShrineLines; sotaShrineLines = function () { return gkBcShrineSplice(_gkBcShL.apply(this, arguments)); }; }
/* survivors' busts: the freed (_beaten) bust with the purple wisps painted out (portraits/stu_*_clean.webp, tools/goukibond/clean_wisps.py) */
if (typeof PT_HAS === 'object') ['stu_tanaka', 'stu_mori', 'stu_kimura'].forEach(function (id) { PT_HAS[id + '_clean'] = 1; });
if (typeof ptSceneMood === 'function') { var _gkBcPM = ptSceneMood; ptSceneMood = function (who, mood) { var id = typeof ptPaintId === 'function' ? ptPaintId(who) : null; if (id && PT_FREED[id] && gkBcSt() && PT_HAS[id + '_clean']) return 'clean'; return _gkBcPM(who, mood); }; }
function gkBcCh2(kind) { var o = gkBcSt(), H = GKBC_CH2[kind]; if (!o || !H) return null; if (kind === 'memorial') return o.dead.length ? H.line : null; return o.saved.indexOf(H.kid) >= 0 ? H.line : null; } /* Ch2 stub: a line when the hook applies, else null */
/*GKBOND_END*/
function gymPlaques(k) { var R = GYMG[k]; Object.keys(R.doors).forEach(function (d) { var to = R.doors[d].to; if (!to || !GYMG[to.split(':')[0]].safe) return; var r = lr(R, R.doors[d].r), e = document.createElement('i'); e.className = 'lplaq'; e.textContent = 'SAFE ROOM';
  var cx = (r[0] + r[2]) / 2, cy = (r[1] + r[3]) / 2 - 60; e.style.left = cx + 'px'; e.style.top = cy + 'px'; e.style.zIndex = 99; layer.appendChild(e); W.ints.push({ el: e }); }); }
function sealSvg() { return '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3" y="2" width="14" height="16" rx="2" fill="#f4f1e8" stroke="#1c1622" stroke-width="1.3"/><circle cx="10" cy="9" r="4" fill="#d8323a" stroke="#1c1622" stroke-width="1"/><path d="M7 9h6" stroke="#fff" stroke-width="1.5"/></svg>'; }
function gymHud() { var h = document.getElementById('lkeys'), S = gymS(); if (!h) { h = document.createElement('div'); h.id = 'lkeys'; (document.getElementById('world') || document.body).appendChild(h); }
  if (!gymRoom()) return; h.innerHTML = !SAVE.gouki ? GYM_SEALS.filter(function (k) { return S.sl[k]; }).map(function (k) { return '<span class="lks got aseal" data-k="' + k + '" style="--kc:#d8323a" title="Council trophy (' + GYMG[k].n.replace(/^Gym \u00b7 /, '') + ')">' + sealSvg() + '</span>'; }).join('') : '';
  h.classList.add('on'); }
function gymPickSeal(k) { var S = gymS(); if (S.sl[k]) { if (typeof sayKey === 'function') sayKey('hint', 'seal_have'); else toast('Already collected.'); return; } S.sl[k] = 1; save(); if (W.gymSeal) { W.gymSeal.el.remove(); W.gymSeal = null; } AU.play('place'); ev('world:gym:seal:' + k + ':' + gymDone()); gymHud();
  var n = gymDone(); if (n >= 3) scene(null, GYM_SC.seals3); else if (n === 1) scene(null, GYM_SC.seal1); else scene(null, [['', '<p class="dim">Trophy taken. (' + n + '/3)</p>'], ['aoi', 'Two more. Place them on the Annex board.', { mood: 'neutral' }]]); }
function gymDoor(d) { if (W.fading) return; var k = gymRoom(), R = GYMG[k], D = R.doors[d]; if (!D) return; if (D.yard && typeof gkSideUse === 'function') { if (k === 'side' && gkLive() && !gymS().e.sidebolt && typeof gkBolt === 'function') { ev('world:gym:side:bar:tap'); gkBolt(); return; } gkSideUse(); return; } /* sun3-dread-gouki: the side door. gym-sidebar t1286u: no label pill, so a tap on the barred door / bar (or walking into it) slides the bar off in place first, like the old pill */
  if (d === 'exit') { W.dlg = true; ev('world:gym:out'); intFade(function () { W.dlg = false; intExit(); }); return; }
  if (D.lock === 'seals' && !gymOpen()) { doorDeny(d, (typeof sayFill === 'function' ? sayFill(SAY.hint.seal_need, { n: gymDone() }) : 'Locked by council order. Find his three trophies and place them in the Annex (' + gymDone() + '/3).'), 'world:gym:lock:' + gymDone()); return; }
  var to = D.to.split(':'), R2 = GYMG[to[0]]; W.dlg = true; ev('world:gym:door:' + k + ':' + d + '>' + to[0]);
  intFade(function () { W.dlg = false; gymGo(to[0], libLand(R2, to[1])); AU.play('door', { gain: 0.45 }); }); }
function gymLeave() { var _gp = document.getElementById('gkhush'); if (_gp) _gp.classList.remove('on'); /* sun3-dread-gouki */ var h = document.getElementById('lkeys'); if (h) h.classList.remove('on'); }
function gymArrive(k) { var S = gymS(); if (S.e[k]) return; S.e[k] = 1; save(); if (typeof gymHushArrive === 'function' && gymHushArrive(k)) return; /* sun3-dread-gouki: E2 / E3 / E5 replace the room line */ var L = GYM_SC['in_' + k]; if (!L) return;
  libPend(function () { scene(null, L); }); }
function gymFrame(dt) { if (!gymRoom()) return; if (!tagsLive() || W.cool > 0.6 && !W.libPend && !W.gkCineArm) return; if (W.libPend) { var p = W.libPend; W.libPend = null; p(); return; }
  if (typeof gymHushFrame === 'function' && gymHushFrame(dt)) return; /* sun3-dread-gouki */
  if (gymRoom() === 'arena' && gymOpen() && !SAVE.gouki && W.gymGouki && !W.gymBossBusy) {
    var g = W.gymGouki, d = Math.hypot(W.ryo.x - g.x, W.ryo.y - g.y); if (W.gkCineArm) { W.gkCineArm = 0; gymBoss(); } else if (d < 160 && W.ryo.moving) gymBoss(); } else W.gkCineArm = 0; }
function gymTags(id, D) { var k = D.gym, S = gymS(), out = [], b = !!SAVE.gouki;
  /* v4.71 Hold #16: no overhead Challenge flag over Gouki: walk up (or tap him) and gymFrame starts gymBoss */
  D.spots.forEach(function (s) { if (TRANS[s.id] || s.id === 'exit') return;
    if (s.id === 'search') { return; /* v6.5.29: Ofuda is a drop, not a floor search */ if (!gymOpen() || gearGate('ofuda') || !gearOpen('ofuda') || Math.hypot(W.ryo.x - s.at[0], W.ryo.y - s.at[1]) > 110) return; out.push({ key: id + ':search', lab: 'Search', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: 70, cls: ' srch', obj: s.r, act: { int: 'search', face: s.face, id: 'int:search' } }); return; }
    if (s.id === 'seal' && (S.sl[k] || b)) return; if (/^kit/.test(s.id) && gymKitDone(s.id)) return;
    if (s.id === 'letter' && gymDone() < 3) return; if (s.id === 'slots' && gymDone() < 1) return;
    out.push({ key: id + ':' + s.id, lab: s.vm ? (s.vm === 'soda' ? 'Get drink' : 'Get food') : s.id === 'seal' ? 'Take trophy' : s.id === 'slots' ? 'Place trophies' : s.id === 'letter' ? 'Read letter' : 'Look', x: (s.r[0] + s.r[2]) / 2, y: s.r[1] - 4, below: false, ax: s.at[0], ay: s.at[1], R: s.vm ? TAG_R.vm : LIB_OBJ_R, vm: !!s.vm, obj: s.r, floor: s.fl ? 1 : 0, flr: s.fl ? 1 : 0, cls: s.fl ? ' flr' : '', act: { int: s.id, face: s.face, id: 'int:' + s.id } }); });
  if (typeof gymHushTags === 'function') gymHushTags(out, k, id); /* sun3-dread-gouki */ return out; }
function gymSig() { var k = gymRoom(); if (!k) return ''; var S = gymS();
  return ':gym' + (typeof gymHushSig === 'function' ? gymHushSig() : '') + gymDone() + JSON.stringify(S.sl) + (SAVE.gouki ? 1 : 0) + Object.keys(S.kit).join('') + (gymOpen() && gearOpen('ofuda') ? 'o' : ''); }
function gymAct(a) { var k = gymRoom(); if (!k) return; if (GYMG[k].doors[a]) { gymDoor(a); return; }
  if (a === 'search') { return; /* v6.5.29: Ofuda drops from Gouki */ }
  if (/^v_/.test(a)) { gymVend(a.slice(2)); return; } if (/^kit/.test(a)) { gymKit(a); return; }
  if (a === 'seal') { gymPickSeal(k); return; }
  if (a === 'board' && k === 'foyer') { scene(null, GYM_SC.board); return; }
  if (a === 'orders') { scene(null, GYM_SC.orders); return; }
  if (a === 'banner') { scene(null, GYM_SC.banner); return; }
  if (a === 'honors') { scene(null, GYM_SC.honors); return; }
  if (a === 'file') { scene(null, GYM_SC.file); return; }
  if (a === 'crack') { scene(null, GYM_SC.crack); return; }
  if (a === 'slots') { gymPress(); return; }
  if (a === 'letter') { scene(null, GYM_SC.letter); return; }
  if (a === 'board' && k === 'annex') { scene(null, gymDone() >= 3 ? GYM_SC.annexDone : GYM_SC.annex); return; }
  if (typeof comment === 'function') comment(SAY.hint.nothing); else toast('Nothing useful.'); }
/*GKHUSH_BEGIN*/
/* sun3-dread-gouki: Gouki's Gym stakes, "The Roll" (Ernest t3517u overnight build; t3524u/t3525u: GOUKI is Ch1's final boss and most evil villain, of his own free will, no spirit in him, he planted the conduits; Bando is a sub-boss who obeys out of fear; no lighting change, the evil is in story and systems; plan /workspace/sun3/dread/GOUKI_PLAN.md).
 * Source: tools/dread/gouki_stakes.js, spliced by tools/ch1final/dread_gouki_edits.py (edit THAT, never index.html).
 * Gouki's rule: EVERYBODY IS ON THE LIST. The library systems with the same numbers (LIB_HUSH): STRIKES (= Cards, strike-rules t1282u: seen and not winning round one / seen and running out = +1, a clean win from behind = -1 floor 0; was: a fight in the open or stepping in = +1,
 * a quiet win from behind = -1; 1 strike notice x0.8, 2 strikes call-in x1.4), a CALL-UP at 3 strikes (= the Haul: the PA reads a name, two enforcers walk in
 * to take that student to the court; walk into them to stop it), BUZZERS (Annex machines, once per visit: -1 strike, +1 buzzer; the 3rd buzzer = an early call-up,
 * off screen), the roll, the tally (SAVE.gymTally, kept live so Gouki's sum sees it), the seams (static decals converging on the Main Court).
 * WHO CAN BE LOST: all nine are generic first-years (Shimizu, Endo, Murata, the circle three, the honors three): lost for good when taken.
 * Tanaka, Mori and Kimura are never on the roll (story); Sota is never here.
 * GOUKI'S FEED: hushBossFeed() with no key = every building tonight. Phase 1 and every revive round: +5 HP per lost; 2+ lost = he opens with a free move.
 * The Bond finale (gkFin) gets at most +10, so the Double still finishes him: the fight stays a losing fight until the Bond.
 * THE SIDE DOOR: bolted from inside until Ryo slides the bar from the Side Court; then the yard door lands in the Side Court (no front-door trio),
 * but while Gouki is up the bar bangs: +1 strike every time it's used.
 * Event-driven: one distance check while an event walks (gymHushFrame); no new always-running loop. */
var GK_ROLL = ['ren', 'endo', 'saki', 'okada', 'kei', 'mao', 'shun', 'nana', 'riko'];
var GK_ROLL_AT = { ren: 'foyer', endo: 'lockers', saki: 'lockers', okada: 'side', kei: 'side', mao: 'side', shun: 'trophy', nana: 'trophy', riko: 'trophy' };
var GK_HNM = { ren: 'Shimizu Ren', endo: 'Endo Taku', saki: 'Murata Saki', okada: 'Okada Jun', kei: 'Sugiyama Kei', mao: 'Hirano Mao', shun: 'Morita Shun', nana: 'Ishikawa Nana', riko: 'Kaneko Riko' };
var GK_BODY = { ren: 'cafe_stu', endo: 'art_gen', saki: 'art_gen', okada: 'cafe_stu', kei: 'art_gen', mao: 'cafe_stu', shun: 'cafe_stu', nana: 'art_gen', riko: 'cafe_stu' };
var GK_FIN_CAP = 10;
Object.keys(GK_HNM).forEach(function (q) { NM['gk_' + q] = GK_HNM[q]; }); NM.gkenf = 'Enforcer'; PT.gkenf = 'bully2_fig';
function gkH() { var S = gymS(), h = S.hush; if (!h || typeof h !== 'object') h = S.hush = {}; h.noise = Math.max(0, +h.noise || 0); h.bells = h.bells | 0;
  ['roll', 'def', 'pend', 'found'].forEach(function (q) { if (!h[q] || typeof h[q] !== 'object') h[q] = {}; });
  GK_ROLL.forEach(function (id) { if (!h.roll[id]) h.roll[id] = 'held'; });
  if (SAVE.gouki && !h.done) { h.done = 1; GK_ROLL.forEach(function (id) { if (h.roll[id] === 'held') h.roll[id] = (id === 'saki' && h.def.e2) ? 'lost' : 'saved'; }); gkTally(h); save(); } /* Gouki down: whoever was still on the list, never drained, walks out. Saki was drained at her locker: she is dead (spirit drain is always fatal) */
  return h; }
function gkLive() { return !SAVE.gouki && !SAVE.ch1; }
function gkCards() { return gkLive() ? Math.max(0, Math.min(LIB_HUSH.cap, Math.floor(gkH().noise + 1e-6))) : 0; }
function gkRollN(st) { var h = gkH(); return GK_ROLL.filter(function (id) { return h.roll[id] === st; }).length; }
function gkTally(h) { h = h || gkH(); SAVE.gymTally = { lost: GK_ROLL.filter(function (q) { return h.roll[q] === 'lost'; }), saved: GK_ROLL.filter(function (q) { return h.roll[q] === 'saved'; }) }; }
function gkFirst(id) { return (GK_HNM[id] || '').split(' ')[0]; }
function gkHeld() { var h = gkH(); return GK_ROLL.filter(function (q) { return h.roll[q] === 'held'; }); }
function gkSay(who, t) { libPend(function () { if (typeof comment === 'function') comment([[who, t]]); else toast(t); }); }
function gkNoise(kind, w) { if (!gkLive()) return 0; var h = gkH(), c0 = gkCards(); w = w == null ? 1 : +w || 0;
  h.noise = Math.max(0, Math.min(LIB_HUSH.cap, h.noise + w)); var c1 = gkCards(); save(); ev('world:gym:noise:' + kind + ':' + c1); gkFoes(); gkHud();
  if (c1 > c0 && c1 === 1) gkSay('aoi', sprWhy(kind) + 'That was a strike. His enforcers spot us faster now.');
  else if (c1 > c0 && c1 === 2) gkSay('aoi', sprWhy(kind) + 'Two strikes. Now they call each other in.');
  if (c1 >= LIB_HUSH.cap && c1 > c0 && !h.haulDue) { h.haulDue = 1; save(); libPend(gkHaul); }
  return c1; }
function gkQuiet(kind) { if (!gkLive()) return; var h = gkH(); if (h.noise <= 0) { ev('world:gym:quiet:' + kind + ':0'); return; } h.noise = Math.max(0, h.noise - 1); save(); ev('world:gym:quiet:' + kind + ':' + gkCards()); gkFoes(); gkHud(); gkSay('aoi', 'From behind, nobody saw. One strike off.'); }
function gkFoes() { if (!gymRoom()) return; var c = gkCards(); (W.dgF || []).forEach(function (f) { if (!f || !f.id || f.grd) return; if (c >= 1) { var N0 = ntc(f.id); f.N = Object.assign({}, N0, { t: N0.t * LIB_HUSH.noticeK }); } else delete f.N; f.grpK = c >= 2 ? LIB_HUSH.grpK : 1; }); }
function gkLose(id, how) { var h = gkH(); if (h.roll[id] !== 'held') return; h.roll[id] = 'lost'; gkTally(h); save(); ev('world:gym:lost:' + id + ':' + how); if (typeof playStudentTakenCutscene === 'function' && !_takenCur && !W.cut) { setTimeout(function () { playStudentTakenCutscene(id); }, 180); } if (typeof ch1DropPop === 'function') setTimeout(function () { ch1DropPop(); }, 760);
  var s = W.gkN && W.gkN[id]; if (s && gymRoom() === GK_ROLL_AT[id]) { libFade(s); delete W.gkN[id]; } gkHud(); }
function gkSave(id, how) { var h = gkH(); if (h.roll[id] !== 'held') return; h.roll[id] = 'saved'; gkTally(h); save(); ev('world:gym:saved:' + id + ':' + how); gkHud(); }
/* ---- fight() hook: strikes in the open; Gouki's HP / opening from every building tonight ---- */
function gymHushFight(ctx, foes, n, boss) { if (!ctx) return;
  if (boss && foes && foes[0] === 'gouki' && ctx.gkPhase && !SAVE.gouki && !SAVE.ch1) { if (ctx.toughHp) return; var F = hushBossFeed(), CH = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {}, base = ((CH.gouki || {}).hp | 0) || 46;
    var add = ctx.gkFin ? Math.min(GK_FIN_CAP, F.hp) : F.hp; if (add) { ctx.toughHp = base + add; ev('world:gym:gouki:hp:' + ctx.toughHp + ':' + F.lost + (ctx.gkFin ? ':fin' : '')); }
    if (F.freeMove && ctx.gkPhase === 1) { ctx.foeOpen = 1; ev('world:gym:gouki:open'); } return; }
  if (boss || ctx.dg !== 'gym' || !gkLive() || ctx.mini || ctx.sqItem) return; var h = gkH();
  if (!ctx.gkev) { if (ctx.amb && ctx.amb.side === 'back') { ctx.gkq = 1; ev('world:gym:fight:quiet'); } else sprFront(ctx); }
  if (!h.heavy || ctx.toughHp) return; var CH2 = root.ENGINE && ENGINE.chars ? ENGINE.chars() : {};
  ctx.toughHp = foes.map(function (id) { var b = n === 3 ? GROUP3_HP : (((CH2[id] || CH2[String(id).replace(/g$/, '')] || {}).hp) | 0) || 18; return b + LIB_HUSH.heavyHp; }); ev('world:gym:heavy:' + ctx.toughHp.join(',')); }
/* Gouki's opener: what tonight cost, in his words (t3524u: ends on his own free will) */
function gkMotive(L) { /* EMBERGOUKI_RM */ var RM = typeof gkRematch === 'function' ? gkRematch() : null; if (RM) return RM; /* /EMBERGOUKI_RM */ var F = hushBossFeed(), out = (L || []).slice(), n = F.lost;
  if (!gkLive()) return out;
  if (n) out.push(['gouki', n === 1 ? 'One of yours walked onto my court tonight. I felt it.' : n + ' of yours walked onto my court tonight. {slow}I felt every one.{/slow}', { mood: 'calm' }]);
  else out.push(['gouki', 'Nobody new on my court tonight. {slow}You were careful.{/slow} It won\u2019t help.', { mood: 'calm' }]);
  if (n >= 2) out.push(['aoi', '{quiet}He\u2019s stronger for every one we lost.{/quiet}', { mood: 'sad' }]);
  /* GKR2SHOW (Erik t1319u): "Nobody put this in me. I picked every one of them." removed - straight to Ryo's question */
  out.push(['ryo', 'How\u2019d a student break a Warden seal?', { mood: 'neutral' }]);
  out.push(['gouki', 'Get through me and find out.', { mood: 'calm' }]); /* sun3-kimura: burning questions before the fight (t3751u) */
  return out; }
/* EMBERGOUKI_RM_BEGIN (Erik t1333u): back on the Main Court after a failed attempt, Gouki knows they came back.
 * One short exchange instead of the first-attempt entry (the halls line, the motive lines, Ryo's seal question); a different variant each attempt. */
var GK_RM = [
  [['', '<p class="dim">Gouki hasn\u2019t moved from center court. He watches them walk back in.</p>'],
    ['gouki', 'Back already?{p} {slow}The bleachers have room for one more.{/slow}', { mood: 'calm' }],
    ['ryo', 'Save the seat. You\u2019ll need it.', { mood: 'neutral' }]],
  [['', '<p class="dim">The crack under center court pulses as they step back onto the floor.</p>'],
    ['gouki', 'You crawled back. Good.{p} {slow}I hate leaving a meal half-finished.{/slow}', { mood: 'calm' }],
    ['ryo', 'Then finish it. If you can.', { mood: 'neutral' }]],
  [['', '<p class="dim">Gouki is waiting exactly where they left him.</p>'],
    ['gouki', 'Again?{p} {slow}Every time you fall, my court gets a little hungrier.{/slow}', { mood: 'calm' }],
    ['ryo', 'Then it can watch you go down.', { mood: 'neutral' }]]];
function gkTryS() { var ng = SAVE.ngp | 0, t = SAVE.gkTry; if (!t || t.ng !== ng) t = SAVE.gkTry = { ng: ng, n: 0, r: 0 }; return t; }
function gkRematch() { try { if (SAVE.gouki || SAVE.ch1 || root.GK_RM_OFF) return null; var t = gkTryS(); if (!(t.n | 0)) return null; /* no Gouki fight yet this run: the first-attempt entry */
    var i = (t.r | 0) % GK_RM.length; t.r = (t.r | 0) + 1; save(); ev('world:gouki:rematch:' + t.n + ':' + i);
    return GK_RM[i].map(function (l) { return l.slice(); }); } catch (e) { return null; } }
/* an attempt = a Gouki finale fight that starts (phase 1, the loop, or the Bond round); counted per run (NG+ keyed) */
if (typeof fight === 'function' && !fight._gkRm) { (function (f0) { fight = function (a, b, c) { try { if (a && a[0] === 'gouki' && c && c.gkPhase && !SAVE.gouki && !SAVE.ch1) { var t = gkTryS(); t.n = (t.n | 0) + 1; } } catch (eT) {} return f0.apply(this, arguments); }; fight._gkRm = 1; })(fight); }
/* EMBERGOUKI_RM_END */
/* ---- actors ---- */
function gkActor(img, x, y, fa, cls) { var s = intSprite(img, SPH, cls || 'lnpc'); s.el.dataset.cel = 1; s.x = x; s.y = y; place(s, 0); waddle(s, 0, fa == null ? Math.PI / 2 : fa); (W.gkA = W.gkA || []).push(s); return s; }
function gkKid(id, p, fa, hollow) { var R = GYMG[gymRoom()], a = lw(R, p), s = gkActor((GK_BODY[id] || 'cafe_stu') + '_map', a[0], a[1], fa); s.el.dataset.npc = 'gk_' + id; s.nm = GK_HNM[id]; if (hollow) s.el.classList.add('hollow'); (W.gkN = W.gkN || {})[id] = s; return s; }
function gkEnf(b, p, fa) { var R = GYMG[gymRoom()], a = lw(R, p), s = gkActor(b + '_map', a[0], a[1], fa, 'dgfoe'); s.el.dataset.npc = 'gkenf'; s.nm = 'Enforcer'; return s; }
function gkP(p) { return lw(GYMG[gymRoom()], p); }
function gkStash() { W.gkStash = (W.dgF || []).slice(); W.dgF = []; W.gkStash.forEach(function (f) { f.path = []; }); }
function gkUnstash() { var L = W.gkStash || []; W.gkStash = null; if (!gymRoom()) return; L.forEach(function (f) { if (f.s && f.s.el && f.s.el.parentNode) { f.stun = 1.5; f.st = 'scan'; f.wait = 1; f.sus = 0; (W.dgF = W.dgF || []).push(f); } }); }
function gkNear(L) { var r = W.ryo; return L.some(function (q) { return q && q.el && q.el.parentNode && !q.gone && Math.hypot(q.x - r.x, q.y - r.y) < LIB_HUSH.stopR; }); }
function gkCam(L, solo) { if (L) { if (!W.gkCamOn) W.gkCf0 = W.camFocus; W.gkCamOn = 1; W.camFocus = solo ? L.slice() : [W.ryo].concat(L); } else if (W.gkCamOn) { W.gkCamOn = 0; W.camFocus = W.gkCf0 || null; W.gkCf0 = null; } }
function gkWalkOff(s, p, spd, done) { if (!s) return; var a = gkP(p); actTo(s, a[0], a[1], spd || 64, function () { libFade(s); if (done) done(); }); }
function gkWake(s, door) { if (!s || !s.el) return; s.el.classList.remove('hollow', 'hdown'); var d = gkP(door); actTo(s, d[0], d[1], 110, function () { libFade(s); }); setTimeout(function () { libFade(s); }, 9000); }
/* ---- E1 "Intake": the Foyer (two enforcers walk Shimizu Ren to the court; live) ---- */
function gkE1Due() { var h = gkH(); return gkLive() && gymRoom() === 'foyer' && !h.def.e1 && h.roll.ren === 'held' && !W.gkE1 && !!(SAVE.sc && SAVE.sc.gymArr); }
function gkE1() { var h = gkH(); h.def.e1 = 'seen'; save(); gkStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:gym:e1:start');
  var a = gkEnf('bully2', [150, 420], 0), b = gkEnf('bully3', [150, 480], 0), s = gkKid('ren', [190, 450], 0, 1); W.gkE1 = { E: [a, b], s: s }; gkCam([a, s]);
  scene(null, GKH.e1, function () { W.dlg = false; var E = W.gkE1; if (!E) return; E.t0 = performance.now(); ev('world:gym:e1:walk');
    gkWalkOff(a, [540, 200], 64); gkWalkOff(b, [606, 200], 64); actTo(s, gkP([573, 215])[0], gkP([573, 215])[1], 64, function () { gkE1End('obey'); });
    actSay(b, 'Wait your turn, Kazan.', 1600); setTimeout(function () { if (W.gkE1) actSay(a, 'Intake. One more for the court.', 1800); }, 2600);
    clearTimeout(W.gkE1Bk); W.gkE1Bk = setTimeout(function () { gkE1End('obey'); }, 14000); }); }
function gkE1End(how) { var E = W.gkE1; if (!E || E.stop) return; E.stop = 1; W.gkE1 = null; clearTimeout(W.gkE1Bk); gkCam(null); h = gkH(); h.def.e1 = 'obey'; save(); ev('world:gym:e1:' + how);
  E.E.concat([E.s]).forEach(function (q) { libFade(q); }); gkLose('ren', how); if (gymRoom() !== 'foyer') { W.gkStash = null; return; }
  W.dlg = true; AU.play('door', { gain: 0.6 }); scene(null, GKH.e1_obey, function () { W.dlg = false; gkUnstash(); gkRollCard(); }); var h; }
function gkE1Stop() { var E = W.gkE1; E.stop = 1; clearTimeout(W.gkE1Bk); gkCam(null); E.E.concat([E.s]).forEach(function (q) { q.actT = (q.actT | 0) + 1; }); E.E.forEach(function (q) { waddle(q, 0, Math.atan2(W.ryo.y - q.y, W.ryo.x - q.x)); });
  var h = gkH(); h.pend.e1 = 1; save(); gkNoise('defy', 1); ev('world:gym:e1:stop'); W.gkE1Ref = E;
  scriptedFight({ key: 'gym1', lines: GKH.e1_stop, grp: ['bully2', 'bully3'], foe: E.E[0], focus: E.E.concat([E.s]), ctx: { dg: 'gym', dgk: 'gym1', dgm: W.inside.id, gkev: 'e1' } }); }
/* ---- E2 "Roll Call": the Athlete Lockers (Endo is sent to the court, live; then "Kazan" is on the list too: the 2-fight) ---- */
function gkE2(L) { var h = gkH(); h.def.e2 = 'seen'; save(); gkStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:gym:e2:start');
  var e = gkEnf('bully4', [575, 520], -Math.PI / 2), g = gkEnf('bully1', [600, 230], Math.PI / 2), s1 = h.roll.endo === 'held' ? gkKid('endo', [470, 460], 0, 1) : null, s2 = gkKid('saki', [820, 460], -Math.PI / 2, 1);
  W.gkE2 = { e: e, g: g, s1: s1, s2: s2 }; gkCam([e, s2]);
  var pre = [['', '<p class="dim">Every locker hangs open. Bags, phones, shoes, still inside. Nobody came back for them.</p>']];
  scene(null, pre, function () { W.dlg = true; waddle(e, 0, Math.PI); actSay(e, 'Endo.', 1000);
    setTimeout(function () { if (s1) actSay(s1, '\u2026Here.', 1200); setTimeout(function () { actSay(e, 'Court.', 900); setTimeout(function () { var E = W.gkE2; if (!E) return; W.dlg = false; E.walk = 1; E.t0 = performance.now(); ev('world:gym:e2:walk');
      if (s1) { actTo(s1, gkP([575, 470])[0], gkP([575, 470])[1], 64, function () { if (!W.gkE2 || W.gkE2.stop) return; actTo(s1, gkP([573, 200])[0], gkP([573, 200])[1], 64, function () { gkE2Gone(); }); }); }
      gkSay('aoi', 'He\u2019s walking Endo to the court. Stop it, or let it go.'); clearTimeout(W.gkE2Bk); W.gkE2Bk = setTimeout(gkE2Gone, 12000); }, 1000); }, 1400); }, 1100); }); }
function gkE2Gone() { var E = W.gkE2; if (!E || E.stop || E.gone) return; E.gone = 1; E.walk = 0; clearTimeout(W.gkE2Bk); if (E.s1) { libFade(E.s1); gkLose('endo', 'roll'); } ev('world:gym:e2:gone');
  W.dlg = true; actSay(E.e, 'Murata.', 1000); setTimeout(function () { actSay(E.s2, '\u2026Here.', 1200); setTimeout(function () { gkE2Call(); }, 1400); }, 1100); }
function gkE2Call() { var E = W.gkE2; if (!E || E.stop) return; E.stop = 1; clearTimeout(W.gkE2Bk); gkCam(null); [E.e, E.g, E.s1].forEach(function (q) { if (q) q.actT = (q.actT | 0) + 1; }); waddle(E.e, 0, Math.atan2(W.ryo.y - E.e.y, W.ryo.x - E.e.x)); waddle(E.g, 0, Math.atan2(W.ryo.y - E.g.y, W.ryo.x - E.g.x));
  var h = gkH(); h.pend.e2 = 1; save(); ev('world:gym:e2:fight:' + (E.gone ? 'late' : 'early')); if (!E.gone) gkNoise('defy', 1); W.gkE2Ref = E;
  scriptedFight({ key: 'gym2', lines: E.gone ? GKH.e2_call : GKH.e2_stop, grp: ['bully4', 'bully1'], foe: E.e, focus: [E.e, E.g], ctx: { dg: 'gym', dgk: 'gym2', dgm: W.inside.id, gkev: 'e2' } }); }
/* ---- E3 "The Circle": the Side Court (three drained at the crack, walked through the sealed gate; live) ---- */
function gkE3() { var h = gkH(); h.def.e3 = 'seen'; save(); gkStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:gym:e3:start');
  var ids = ['okada', 'kei', 'mao'].filter(function (q) { return h.roll[q] === 'held'; }), K = ids.map(function (id, i) { var s = gkKid(id, [[520, 520], [600, 545], [680, 520]][i], -Math.PI / 2, 1); s.el.classList.add('hdown'); return s; });
  var a = gkEnf('bully1', [470, 420], 0), b = gkEnf('bully2', [730, 420], Math.PI); W.gkE3 = { ids: ids, K: K, E: [a, b], through: [] }; gkCam([a, b].concat(K));
  scene(null, GKH.e3a, function () { W.dlg = true; var sm = document.querySelector('.gkseam.side'); if (sm) { sm.classList.add('flare'); setTimeout(function () { sm.classList.remove('flare'); }, 1400); } AU.play('swish', { gain: 0.6 });
    setTimeout(function () { scene(null, GKH.e3b, function () { var E = W.gkE3; if (!E) return; W.dlg = false; E.t0 = performance.now(); ev('world:gym:e3:walk'); AU.play('door', { gain: 0.5 });
      E.K.forEach(function (s, i) { E['t' + i] = setTimeout(function () { if (!W.gkE3 || E.stop) return; s.el.classList.remove('hdown'); actTo(s, gkP([573, 200])[0] + (i - 1) * 20, gkP([573, 200])[1], 64, function () { gkE3Through(i); }); }, i * 1100); });
      actTo(a, gkP([520, 230])[0], gkP([520, 230])[1], 64, null); actTo(b, gkP([630, 230])[0], gkP([630, 230])[1], 64, null);
      gkSay('aoi', 'Walk into them to stop it. Or let the gate take them.'); clearTimeout(W.gkE3Bk); W.gkE3Bk = setTimeout(function () { E.K.forEach(function (s, i) { gkE3Through(i); }); }, 15000); }); }, 1300); }); }
function gkE3Through(i) { var E = W.gkE3; if (!E || E.stop || E.through.indexOf(i) >= 0) return; E.through.push(i); libFade(E.K[i], 500); gkLose(E.ids[i], 'gate'); ev('world:gym:e3:through:' + E.ids[i]);
  if (E.through.length >= E.K.length) gkE3End(); }
function gkE3End() { var E = W.gkE3; if (!E || E.stop) return; E.stop = 1; W.gkE3 = null; clearTimeout(W.gkE3Bk); gkCam(null); h = gkH(); h.def.e3 = 'obey'; save(); ev('world:gym:e3:obey'); var h;
  E.E.forEach(function (q) { libFade(q); }); if (gymRoom() !== 'side') { W.gkStash = null; return; }
  setTimeout(function () { W.dlg = true; AU.play('door', { gain: 0.7 }); scene(null, GKH.e3_obey, function () { W.dlg = false; gkUnstash(); }); }, 900); }
function gkE3Stop() { var E = W.gkE3; E.stop = 1; clearTimeout(W.gkE3Bk); gkCam(null); E.K.forEach(function (s, i) { clearTimeout(E['t' + i]); s.actT = (s.actT | 0) + 1; }); E.E.forEach(function (q) { q.actT = (q.actT | 0) + 1; waddle(q, 0, Math.atan2(W.ryo.y - q.y, W.ryo.x - q.x)); });
  var h = gkH(); h.pend.e3 = 1; save(); gkNoise('defy', 1); ev('world:gym:e3:stop:' + E.through.length); W.gkE3Ref = E;
  scriptedFight({ key: 'gym3', lines: GKH.e3_stop, grp: ['bully1', 'bully2'], foe: E.E[0], focus: E.E.concat(E.K.filter(function (s, i) { return E.through.indexOf(i) < 0; })), ctx: { dg: 'gym', dgk: 'gym3', dgm: W.inside.id, gkev: 'e3' } }); }
/* ---- E4 "He Walks Past": the Concourse, 2+ marks (scripted: Gouki himself; the boy is not on the roll; Gouki drains him on the spot and he never moves again) ---- */
function gkBig(x, y, kk) { var gs = intSprite('gouki_cw', SPH, 'dgfoe'); gs.gW = Math.round(SPW * GK_C * (kk || 1)); gs.gH = Math.round(SPH * GK_C * (kk || 1)); gs.k = gs.gH / SPH; gs.el.style.width = gs.gW + 'px'; gs.el.style.height = gs.gH + 'px'; frameBg(gs.el, 'gouki_cw', 2, 0, gs.gW, gs.gH);
  gs.el.dataset.cel = 1; gs.el.dataset.who = 'gouki'; gs.x = x; gs.y = y; place(gs, 0); waddle(gs, 0, Math.PI); (W.gkA = W.gkA || []).push(gs); return gs; }
function gkE4Due() { var h = gkH(); return gkLive() && gymRoom() === 'concourse' && gymDone() >= 2 && !h.def.e4 && !W.gkE4; }
/* GOUKIFALL: the collapse cel (4 frames, 340x280 cells, ground y 270, drawn at the walk sheet's scale) */
IMG.cafe_stu_fall = wUrl('cafe_stu_fall');
IMG.cafe_stu_hurt = wUrl('cafe_stu_hurt'); SHC.cafe_stu_hurt = 4; /* GGD-343: the Hollow Student's 4x4 board hurt sheet (fig key cafe_stu_fig) */
/* GGD-309: seated card-table sheets for the holding crews (4x4, rows front/left/right/back; _sit = 4 idle frames, _sit_react = bet / win / bust / peek), used by the casino-kit tables */
['c2_punkY1', 'c2_punkY2', 'c2_punkY3', 'c2_bosoK1', 'c2_bosoK2', 'c2_rider_loader', 'c2_rider_mechanic', 'c2_hustlerY', 'c2_bath_attendant', 'c2_hustlerY2', 'c2_suitN1', 'c2_suitN2', 'c2_card_sharp'].forEach(function (k) { ['_sit', '_sit_react'].forEach(function (x) { IMG[k + x] = wUrl(k + x); SHC[k + x] = 4; SHR[k + x] = 4; }); });
var GKF = { cw: 340, ch: 280, gy: 270, n: 4, at: [770, 400] };
function gkFallEl(x, y, flip, fr) { var sc = SPH / 256, e = document.createElement('div'); e.className = 'wsp gkfall'; e.dataset.npc = 'gkboy_down';
  e.style.width = (GKF.cw * sc).toFixed(1) + 'px'; e.style.height = (GKF.ch * sc).toFixed(1) + 'px'; e.style.backgroundImage = 'url(' + IMG.cafe_stu_fall + ')';
  e.style.backgroundSize = (GKF.n * GKF.cw * sc).toFixed(1) + 'px ' + (GKF.ch * sc).toFixed(1) + 'px';
  e.fr = function (f) { e.style.backgroundPosition = (-f * GKF.cw * sc).toFixed(1) + 'px 0px'; e.dataset.gfr = f; }; e.fr(fr || 0);
  e.style.transform = 'translate3d(' + (x - GKF.cw * sc / 2).toFixed(1) + 'px,' + (y - GKF.gy * sc).toFixed(1) + 'px,0)' + (flip ? ' scaleX(-1)' : ''); e.style.zIndex = 100 + Math.round(y) - 30;
  layer.appendChild(e); (W.gkA = W.gkA || []).push({ el: e }); return e; }
function gkBodyRest(k) { if (k !== 'concourse' || gkH().def.e4 !== 2) return; var a = gkP(GKF.at), e = gkFallEl(a[0], a[1], 1, 3); e.classList.add('dead'); ev('world:gym:e4:body'); }
function gkDrainOff() { var v = document.getElementById('gkDrainV'); if (v) { v.classList.remove('on'); setTimeout(function () { if (v.parentNode) v.remove(); }, 500); } }
function gkWisp(a, b, delay, ms, k) { var w = document.createElement('i'); w.className = 'gkwisp'; w.style.zIndex = 900; layer.appendChild(w);
  var mx = (a[0] + b[0]) / 2 + (k % 3 - 1) * 16, my = Math.min(a[1], b[1]) - 26 - (k % 4) * 9, tr = function (x, y, s) { return 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) scale(' + s + ')'; };
  if (!w.animate) { setTimeout(function () { w.remove(); }, delay + ms); return; }
  var an = w.animate([{ transform: tr(a[0], a[1], 0.5), opacity: 0 }, { transform: tr(mx, my, 1.1), opacity: 1, offset: 0.5 }, { transform: tr(b[0], b[1], 0.6), opacity: 0 }], { duration: ms, delay: delay, easing: 'ease-in', fill: 'both' });
  an.onfinish = function () { w.remove(); }; }
function gkE4Fall(g, s, done) { var fl = s.x > g.x, gc = function () { return [g.x, g.y - SPH * (g.k || 1) * 0.62]; }, bc = [s.x, s.y - SPH * 0.55], e = null, i;
  ev('world:gym:e4:drain'); waddle(g, 0, Math.atan2(s.y - g.y, s.x - g.x)); waddle(s, 0, Math.atan2(g.y - s.y, g.x - s.x));
  var v = document.getElementById('gkDrainV'); if (!v) { v = document.createElement('div'); v.id = 'gkDrainV'; document.body.appendChild(v); } requestAnimationFrame(function () { v.classList.add('on'); });
  var sm = document.querySelector('.gkseam'); if (sm) sm.classList.add('flare');
  g.el.style.transition = 'filter .35s'; g.el.style.filter = 'drop-shadow(0 0 5px rgba(220,160,255,1)) drop-shadow(0 0 18px rgba(160,70,255,1)) brightness(1.16)';
  s.el.classList.add('gkshk'); try { AU.play('swirl', { gain: 0.42 }); } catch (x) {}
  for (i = 0; i < 18; i++) gkWisp(bc, gc(), Math.floor(i / 3) * 170 + (i % 3) * 55, 640, i);
  setTimeout(function () { s.el.classList.remove('gkshk'); s.el.style.visibility = 'hidden'; e = gkFallEl(s.x, s.y, fl, 0); W.gkE4.body = e; ev('world:gym:e4:fall'); }, 1150);
  setTimeout(function () { if (e) e.fr(1); }, 1400);
  setTimeout(function () { if (e) e.fr(2); }, 1630);
  setTimeout(function () { if (!e) return; e.fr(3); ev('world:gym:e4:down'); try { AU.play('hit', { gain: 0.7, rate: 0.5 }); } catch (x) {} try { wShake(); } catch (x) {}
    var d = document.createElement('i'), dw = SPH * 1.3; d.className = 'gkdust'; d.style.width = dw + 'px'; d.style.height = (dw * 0.32) + 'px'; d.style.zIndex = 100 + Math.round(s.y);
    d.style.transform = 'translate3d(' + (s.x - dw / 2 + (fl ? 14 : -14)) + 'px,' + (s.y - dw * 0.2) + 'px,0)'; layer.appendChild(d);
    if (d.animate) d.animate([{ opacity: 0.9, transform: d.style.transform + ' scale(.6)' }, { opacity: 0, transform: d.style.transform + ' scale(1.25)' }], { duration: 700, fill: 'forwards' }).onfinish = function () { d.remove(); }; else setTimeout(function () { d.remove(); }, 700);
    gkWisp([s.x + (fl ? 22 : -22), s.y - 8], gc(), 260, 900, 7); }, 1860);
  setTimeout(function () { if (e) e.classList.add('dead'); gkDrainOff(); if (sm) sm.classList.remove('flare'); g.el.style.filter = ''; }, 2300);
  setTimeout(function () { if (s.el && s.el.parentNode) s.el.remove(); done(); }, 3000); }
function gkE4() { var h = gkH(), n3 = gymDone() >= 3; if (h.def.e4 || W.gkE4) return;
  if (W.gkInC) { var L0 = W.gkInC; W.gkInC = null; W.dlg = true; W.path = []; W.ryo.v = 0; scene(null, L0, function () { W.dlg = true; setTimeout(function () { if (gymRoom() === 'concourse') gkE4(); else W.dlg = false; }, 450); }); return; } /* the room-entry banter first */
  h.def.e4 = 1; save(); gkStash(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:gym:e4:start:' + gymDone()); try { new Image().src = IMG.cafe_stu_fall; } catch (x) {}
  var g = gkBig(gkP([1170, 360])[0], gkP([1170, 360])[1]), s = gkActor('cafe_stu_map', gkP([1230, 380])[0], gkP([1230, 380])[1], Math.PI); s.el.classList.add('hollow'); s.el.dataset.npc = 'gkboy'; W.gkE4 = { g: g, s: s }; gkCam([g, s], 1);
  scene(null, GKH.e4a, function () { W.dlg = true; var m = gkP([700, 380]), m2 = gkP(GKF.at); actTo(g, m[0], m[1], 110, null); actTo(s, m2[0], m2[1], 110, function () {
    waddle(g, 0, Math.atan2(W.ryo.y - g.y, W.ryo.x - g.x)); waddle(s, 0, Math.atan2(W.ryo.y - s.y, W.ryo.x - s.x));
    scene(null, GKH.e4b(n3), function () { W.dlg = true; scene(null, GKH.e4t, function () { W.dlg = true;
      gkE4Fall(g, s, function () { var h2 = gkH(); h2.def.e4 = 2; save(); waddle(g, 0, Math.atan2(W.ryo.y - g.y, W.ryo.x - g.x));
        scene(null, GKH.e4c, function () { W.dlg = true; var d = gkP([640, 180]); ev('world:gym:e4:leave'); actTo(g, d[0], d[1], 110, function () { libFade(g); });
          setTimeout(function () { libFade(g); scene(null, GKH.e4d(n3), function () { W.dlg = false; gkCam(null); W.gkE4 = null; gkUnstash(); ev('world:gym:e4:end'); }); }, 2600); }); }); }); }); }); }); }
/* ---- E5 "The Honors": the Trophy Hall (three on display; the PA's first pick) ---- */
function gkE5() { var h = gkH(); h.def.e5 = 1; save(); W.dlg = true; W.path = []; W.ryo.v = 0; ev('world:gym:e5:start'); var s = W.gkN && (W.gkN.nana || W.gkN.shun || W.gkN.riko);
  scene(null, GKH.e5a, function () { W.dlg = true; if (s) { waddle(s, 0, Math.atan2(W.ryo.y - s.y, W.ryo.x - s.x)); actSay(s, '\u2026Is it my turn yet?', 1800); }
    setTimeout(function () { if (gymRoom() !== 'trophy') { W.dlg = false; return; } if (s) waddle(s, 0, -Math.PI / 2); scene(null, GKH.e5b, function () { W.dlg = false; }); }, 2100); }); }
/* ---- the CALL-UP (the Haul, enforcer skin) ---- */
function gkHaul() { var h = gkH(); h.haulDue = 0; save(); if (!gkLive()) return; var k = gymRoom();
  var id = gkHeld().filter(function (q) { return GK_ROLL_AT[q] === k && W.gkN && W.gkN[q] && W.gkN[q].el && W.gkN[q].el.parentNode && !(W.gkE2 || W.gkE3); })[0] || gkPick();
  h.noise = LIB_HUSH.resetTo; h.heavy = 1; save(); gkHud(); gkFoes();
  if (!id) { ev('world:gym:haul:none'); W.dlg = true; scene(null, GKH.haul_none, function () { W.dlg = false; }); return; }
  var here = !!(k && GK_ROLL_AT[id] === k && W.gkN && W.gkN[id] && W.gkN[id].el && W.gkN[id].el.parentNode);
  ev('world:gym:haul:' + id + ':' + (here ? 'here' : 'away')); W.dlg = true; AU.play('tick', { gain: 0.7, rate: 0.7 });
  scene(null, gkHaulLines(id, here), function () { W.dlg = false; if (here) gkHaulWalk(id); else gkLose(id, 'away'); }); }
function gkPick() { var H = gkHeld(), pri = ['shun', 'nana', 'riko', 'saki', 'okada', 'kei', 'mao', 'endo', 'ren']; return pri.filter(function (q) { return H.indexOf(q) >= 0; })[0] || null; }
function gkHaulLines(id, here) { return [['', '<p class="dim">The gym PA crackles. A flat voice: <b>\u201c' + GK_HNM[id] + '. Court.\u201d</b></p>'],
  here ? ['aoi', 'They\u2019re coming for ' + gkFirst(id) + '. Get between them, or let them pass.', { mood: 'neutral' }] : ['aoi', 'That was our noise. Somebody else walks onto his court.', { mood: 'sad' }],
  here ? ['ryo', 'Not while I\u2019m here.', { mood: 'neutral' }] : ['ryo', '{slow}\u2026I heard.{/slow}', { mood: 'neutral' }]]; }
function gkHaulDoor(k) { var R = GYMG[k]; return Object.keys(R.doors).filter(function (d) { return d !== 'exit' && !R.doors[d].lock && !R.doors[d].yard; })[0] || 'exit'; }
function gkHaulWalk(id) { var k = gymRoom(), R = GYMG[k], dn = gkHaulDoor(k), D = R.doors[dn], door = lw(R, D.land || D.at), v = W.gkN[id], n = 0, E = [];
  ['bully1', 'bully2'].forEach(function (b, i) { var s = gkActor(b + '_map', door[0] + (i ? 28 : -28), door[1], -Math.PI / 2, 'dgfoe'); s.el.dataset.npc = 'gkenf'; E.push(s);
    actTo(s, v.x + (i ? 40 : -40), v.y + 12, 105, function () { if (++n < 2) return; var H = W.gkHaul; if (H && H.id === id) H.tm = setTimeout(function () { gkHaulMarch(id); }, 1900); }); });
  W.gkHaul = { id: id, esc: E, door: door, t0: performance.now() }; clearTimeout(W.gkHaulBk); W.gkHaulBk = setTimeout(gkHaulEnd, 9000); gkSay('aoi', 'Walk into them to stop it. Or let them pass.'); }
function gkHaulMarch(id) { var H = W.gkHaul; if (!H || H.id !== id || H.fight) return; var v = W.gkN && W.gkN[id]; ev('world:gym:haul:march:' + id);
  if (v) { v.el.classList.add('hollow'); v.el.classList.remove('hdown'); actTo(v, H.door[0], H.door[1], 90, function () { gkHaulEnd(); }); } else H.tm = setTimeout(gkHaulEnd, 1600);
  H.esc.forEach(function (s, i) { actTo(s, H.door[0] + (i ? 30 : -30), H.door[1] + 10, 90, null); }); }
function gkHaulNear() { var H = W.gkHaul; if (!H || H.fight || performance.now() - (H.t0 || 0) < 1500) return false; return gkNear(H.esc.concat([W.gkN && W.gkN[H.id]])); }
function gkHaulEnd() { var H = W.gkHaul; if (!H || H.fight) return; W.gkHaul = null; clearTimeout(W.gkHaulBk); clearTimeout(H.tm); var v = W.gkN && W.gkN[H.id]; if (v) libFade(v); H.esc.forEach(function (s) { libFade(s); }); gkLose(H.id, 'here'); }
function gkHaulStop() { var H = W.gkHaul; H.fight = 1; clearTimeout(W.gkHaulBk); clearTimeout(H.tm); H.esc.concat([W.gkN && W.gkN[H.id]]).forEach(function (s) { if (s) s.actT = (s.actT | 0) + 1; }); gkNoise('defy', 1); var r = W.ryo;
  var foe = H.esc.slice().sort(function (a, b) { return Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y); })[0];
  scriptedFight({ key: 'ghaul', lines: GKH.haul_stop, grp: ['bully1', 'bully2'], foe: foe, focus: H.esc.concat([W.gkN && W.gkN[H.id]]).filter(Boolean), ctx: { dg: 'gym', dgk: 'ghaul', dgm: W.inside.id, gkev: 'haul', gkHaul: H.id } }); }
/* ---- back() for gym fights ---- */
function gymStakeBack(win, st) { var c = (st && st.ctx) || {}, ok = win && !st.escaped, h;
  if (ok && c.gkq) gkQuiet('fight'); sprFrontEnd(c, ok, gkNoise, st); /* strike-rules */ if (!gkLive()) return false; h = gkH();
  if (c.gkev === 'haul') { var id = c.gkHaul, H = W.gkHaul; W.gkHaul = null; if (H) H.esc.forEach(function (s) { libFade(s, 300); });
    if (ok) { gkSave(id, 'haul'); libPend(function () { W.dlg = true; scene(null, GKH.haul_won.map(function (l) { return [l[0], l[1].replace(/\{name\}/g, gkFirst(id)), l[2]]; }), function () { W.dlg = false; var v = W.gkN && W.gkN[id]; if (v && gymRoom() === GK_ROLL_AT[id]) { gkWake(v, gkDoorP(gymRoom())); delete W.gkN[id]; } }); }); }
    else gkLose(id, 'haulfight'); return true; }
  if (c.gkev === 'e1') { delete h.pend.e1; var E1 = W.gkE1Ref; W.gkE1Ref = null; W.gkE1 = null;
    if (ok) { h.def.e1 = 'fight'; save(); gkSave('ren', 'fight'); libPend(function () { gkUnstash(); W.dlg = true; if (E1 && E1.E) { E1.E.forEach(function (q) { libFade(q, 600); }); ev('world:beaten:gone:gym:e1'); } /* W2H-BEATGONE */ scene(null, GKH.e1_win, function () { W.dlg = false; if (E1) { gkWake(E1.s, [571, 765]); } delete (W.gkN || {}).ren; gkRollCard(); }); }); }
    else { h.def.e1 = 'fled'; save(); W.gkStash = null; if (E1) E1.E.concat([E1.s]).forEach(function (q) { libFade(q); }); gkLose('ren', 'fled'); } return true; }
  if (c.gkev === 'e2') { delete h.pend.e2; var E2 = W.gkE2Ref; W.gkE2Ref = null; W.gkE2 = null;
    if (ok) { h.def.e2 = 'fight'; var S = gymS(); S.f.glockers0 = 1; S.f.glockers1 = 1; save(); if (E2 && !E2.gone) gkSave('endo', 'fight');
      libPend(function () { gkUnstash(); W.dlg = true; scene(null, E2 && !E2.gone ? GKH.e2_win : GKH.e2_win_late, function () { W.dlg = false; if (E2 && E2.s1 && !E2.gone) { gkWake(E2.s1, [1032, 450]); delete W.gkN.endo; } if (E2) { libFade(E2.e); libFade(E2.g); } }); }); }
    else { h.def.e2 = 'fled'; save(); W.gkStash = null; if (E2) { [E2.e, E2.g, E2.s1].forEach(function (q) { if (q) libFade(q); }); if (!E2.gone) gkLose('endo', 'fled'); } } return true; }
  if (c.gkev === 'e3') { delete h.pend.e3; var E3 = W.gkE3Ref; W.gkE3Ref = null; W.gkE3 = null; var left = E3 ? E3.ids.filter(function (q, i) { return E3.through.indexOf(i) < 0; }) : [];
    if (ok) { h.def.e3 = 'fight'; save(); left.forEach(function (q) { gkSave(q, 'fight'); });
      libPend(function () { gkUnstash(); W.dlg = true; scene(null, E3 && E3.through.length ? GKH.e3_win_late : GKH.e3_win, function () { W.dlg = false; left.forEach(function (q) { var s = W.gkN && W.gkN[q]; if (s) { gkWake(s, [110, 450]); delete W.gkN[q]; } }); if (E3) E3.E.forEach(function (q) { libFade(q); }); }); }); }
    else { h.def.e3 = 'fled'; save(); W.gkStash = null; left.forEach(function (q) { var s = W.gkN && W.gkN[q]; if (s) libFade(s); gkLose(q, 'fled'); }); if (E3) E3.E.forEach(function (q) { libFade(q); }); } return true; }
  return false; }
function gkDoorP(k) { var R = GYMG[k], d = gkHaulDoor(k), D = R.doors[d]; return D.land ? [D.land[0], D.land[1]] : D.at; }
/* ---- arrivals, pop, frame, tags ---- */
function gymHushArrive(k) { if (!gkLive()) return false; var h = gkH();
  if (k === 'concourse' && gkE4Due() && typeof GYM_SC !== 'undefined' && GYM_SC.in_concourse) { W.gkInC = GYM_SC.in_concourse; return true; } /* GOUKIFALL: E4 plays the room line first */
  if (k === 'lockers' && !h.def.e2) { libPend(function () { gkE2(); }); return true; }
  if (k === 'side' && !h.def.e3 && ['okada', 'kei', 'mao'].some(function (q) { return h.roll[q] === 'held'; })) { libPend(function () { gkE3(); }); return true; }
  if (k === 'trophy' && !h.def.e5) { libPend(function () { gkE5(); }); return true; }
  return false; }
var GK_SEAM = { foyer: [[290, 700], [573, 215]], lockers: [[860, 700], [573, 215]], weight: [[300, 700], [1010, 450]], concourse: [[300, 600], [1150, 360]], side: [[600, 540], [573, 215]], trophy: [[300, 700], [1010, 450]], arena: [[640, 600], [640, 420]] };
function gkSeam(k) { var q = GK_SEAM[k]; if (!q) return; var R = GYMG[k], a = lw(R, q[0]), b = lw(R, q[1]), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), e;
  e = fcrEl('wprop gkseam fcrk ' + k + (SAVE.gouki ? ' dull' : ''), a, Math.atan2(dy, dx), L, { seed: 'gk_' + k, w: 4.4, amp: Math.min(13, 6 + L / 90), br: Math.max(3, Math.min(8, Math.round(L / 105))), bl: [34, 88], h: 118, peak: 0.7, run: 52, pool: 30 }); e.style.zIndex = 40;
  layer.appendChild(e); W.ints.push({ el: e }); }
/* t3540u: drag marks painted on the floor along the routes the kids are hauled (Foyer intake -> Locker roll call -> Concourse -> the Side Court circle).
   One static pre-rendered layer per room (gouki_drag.css, tools/dread/gk_drag_paint.py), under every sprite and prop; no per-frame cost, no lighting change. */
var GK_DRAG = { foyer: 1, lockers: 1, concourse: 1, side: 1 };
function gkDrag(k) { if (!GK_DRAG[k]) return; var R = GYMG[k], e = document.createElement('i'); e.className = 'gkdrag ' + k + (SAVE.gouki ? ' dull' : ''); e.style.width = Math.round(R.pic[0] * R.s) + 'px'; e.style.height = Math.round(R.pic[1] * R.s) + 'px'; e.style.zIndex = 2; layer.appendChild(e); W.ints.push({ el: e }); }
function gymHushPop(k) { gkLeft(k); gkCam(null); W.gkN = {}; (W.gkA || []).forEach(function (q) { if (q.el && q.el.parentNode) q.el.remove(); }); W.gkA = []; W.gkRestArm = k === 'annex' ? 'annex' : null;
  gkDrag(k); gkSeam(k); gkSideProp(k); if (!gkLive()) { gkHud(); return; } var h = gkH(); gkHonorsProp(k);
  if (k === 'trophy') [['shun', [330, 345]], ['nana', [575, 345]], ['riko', [820, 345]]].forEach(function (t) { if (h.roll[t[0]] === 'held') gkKid(t[0], t[1], -Math.PI / 2, 1); });
  if (k === 'lockers' && h.def.e2 && h.roll.saki === 'held') gkKid('saki', [820, 460], -Math.PI / 2, 1);
  if (k === 'concourse' && gkE4Due()) libPend(gkE4);
  gkBodyRest(k); /* GOUKIFALL: the boy still lies where he fell */
  if (gkCards() >= 2 && GK_HV[k]) GK_HV[k].forEach(function (p, i) { var key = 'gh' + k + i, S = gymS(); if (S.f[key]) return; var id = GYM_FOES[(i + 1) % GYM_FOES.length], s = intSprite(id + '_map', SPH, 'dgfoe'); s.el.classList.add('foe'); s.el.dataset.cel = 1; var a = lw(GYMG[k], p); s.x = a[0]; s.y = a[1]; place(s, 0); waddle(s, 0, Math.PI / 2); W.dgF.push({ key: key, id: id, s: s, hx: a[0], hy: a[1], tx: null, ty: null, wait: 1, st: 'walk', stun: 0 }); });
  gkFoes(); gkHud(); }
var GK_HV = { foyer: [[575, 400]], concourse: [[640, 420]] }; /* spare enforcers once there are 2 strikes */
function gkLeft(k) { if (W.gkE1) gkE1End('left'); var E3 = W.gkE3; if (E3 && !E3.stop) E3.K.forEach(function (s, i) { gkE3Through(i); }); var E2 = W.gkE2; if (E2 && !E2.stop) { E2.stop = 1; W.gkE2 = null; if (!E2.gone && E2.s1) gkLose('endo', 'left'); gkH().def.e2 = 'left'; save(); }
  if (W.gkHaul) gkHaulEnd(); if (W.gkE4) { W.gkE4 = null; try { raidDim(false); } catch (e) {} } W.gkInC = null; gkDrainOff(); }
function gymHushFrame(dt) { var k = gymRoom(); if (!k || W.dlg || W.dgFight) return false;
  if (W.gkHaul && gkHaulNear()) { gkHaulStop(); return true; }
  if (W.gkE1 && W.gkE1.t0 && !W.gkE1.stop && performance.now() - W.gkE1.t0 > 600 && gkNear(W.gkE1.E.concat([W.gkE1.s]))) { gkE1Stop(); return true; }
  if (W.gkE2 && W.gkE2.walk && !W.gkE2.stop && gkNear([W.gkE2.e, W.gkE2.s1])) { gkE2Call(); return true; }
  if (W.gkE3 && W.gkE3.t0 && !W.gkE3.stop && gkNear(W.gkE3.E.concat(W.gkE3.K.filter(function (s, i) { return W.gkE3.through.indexOf(i) < 0; })))) { gkE3Stop(); return true; }
  if (k === 'foyer' && gkE1Due() && !W.libPend && W.cool <= 0.6 && !document.querySelector('.helpov.on,#help.on')) { gkE1(); return true; }
  if (k === 'side' && gkLive() && !W.libPend && !W.gkE3 && !W.gkHaul && W.cool <= 0.6) { var Sb = gymS(); if (!Sb.e.sidebolt && !Sb.e.sidesaw && gkBarNear()) { gkBarSaw(); return true; } } /* gym-sidebar */
  return false; }
function gymHushTags(out, k, id) { if (!gkLive()) return; var h = gkH(); gkBackTags(out, k, id);
  if (k === 'lockers' && h.def.e2 && h.roll.saki === 'held' && W.gkN && W.gkN.saki && !W.gkE2) { var s = W.gkN.saki; out.push({ key: id + ':n:saki', lab: 'Look', x: s.x, y: s.y - SPH * 1.05 - 4, below: false, ax: s.x, ay: s.y + 40, R: 110, cls: '', tapBox: function () { return lkBodyBoxes([W.gkN && W.gkN.saki]); }, fn: function () { scene(null, GKH.saki_look); } }); }
  if (k === 'side' && !gymS().e.sidebolt) { var a = lw(GYMG.side, [1032, 450]); out.push({ key: id + ':gkbolt', lab: 'Slide the bar', x: a[0] + 20, y: a[1] - 120, below: false, ax: a[0], ay: a[1], R: 120, cls: '', fn: gkBolt, _glint: 'hide', obj: lw(GYMG.side, [1022, 318]).concat(lw(GYMG.side, [1144, 574])) }); } /* gym-sidebar (Erik t1286u): no label pill; the sparkle is the cue. The whole door + bar (plus a margin) is the tap target */ }
function gymHushSig() { var h = gymS().hush; return h && h.def ? Object.keys(h.def).join('') + (gymS().e.sidebolt ? 'b' : '') + (h.roll && h.roll.saki) : ''; }
/* ---- the side door (east wall of the Side Court) ---- */
function gkSideProp(k) { if (k !== 'side') return; var R = GYMG.side, a = lw(R, [1060, 330]), b = lw(R, [1122, 560]), e = document.createElement('i'); e.className = 'wprop gkside' + (gymS().e.sidebolt ? ' open' : ''); e.style.left = a[0] + 'px'; e.style.top = a[1] + 'px'; e.style.width = (b[0] - a[0]) + 'px'; e.style.height = (b[1] - a[1]) + 'px'; e.style.zIndex = 41; e.innerHTML = '<s></s><u></u><em class="l"></em><em class="r"></em><b><i></i></b>'; /* gym-sidebar */ layer.appendChild(e); W.ints.push({ el: e }); W.gkSideEl = e; }
function gkBolt() { var S = gymS(); if (S.e.sidebolt) return; S.e.sidebolt = 1; save(); ev('world:gym:side:unbolt'); if (typeof tagsBuild === 'function') try { tagsBuild(); } catch (e) {}
  W.dlg = true; gkBarSlide(function () { scene(null, GKH.bolt, function () { W.dlg = false; }); }); }
/* gym-sidebar (Erik t1284u): the bar slides out of its brackets, clanks onto the floor, then the leaf swings open (one-shot CSS; three timers) */
function gkBarSlide(done) { var e = W.gkSideEl, r = W.ryo; ev('world:gym:side:bar:slide');
  if (r && e) { try { var bx = parseFloat(e.style.left) + 31, by = parseFloat(e.style.top) + 108; r.flip = bx < r.x; waddle(r, 0, Math.atan2(by - r.y, bx - r.x)); } catch (eF) {} }
  if (!e || e.classList.contains('open')) { if (e) e.classList.add('open'); AU.play('door', { gain: 0.8 }); done(); return; }
  e.classList.add('slide'); AU.play('gear_off', { gain: 0.7, rate: 0.8 });
  setTimeout(function () { AU.play('clash', { gain: 0.55, rate: 1.25 }); ev('world:gym:side:bar:clank'); }, 780);
  setTimeout(function () { e.classList.add('open'); AU.play('door', { gain: 0.8 }); ev('world:gym:side:bar:open'); }, 1050);
  setTimeout(done, 1650); }
/* gym-sidebar: Ryo sees the bar once (first time he is near it): he stops, looks at it, one line */
function gkBarSaw() { var S = gymS(), r = W.ryo, e = W.gkSideEl; S.e.sidesaw = 1; save(); ev('world:gym:side:bar:saw');
  if (r && e) { var bx = parseFloat(e.style.left) + 31, by = parseFloat(e.style.top) + 108; W.path = []; W.arrive = null; r.v = 0; r.flip = bx < r.x; waddle(r, 0, Math.atan2(by - r.y, bx - r.x)); }
  gkSay('ryo', 'A steel bar across the side door. That slides off from in here.'); }
function gkBarNear() { var e = W.gkSideEl, r = W.ryo; if (!e || !r || !e.parentNode) return false; var bx = parseFloat(e.style.left) + 31, by = parseFloat(e.style.top) + 120; return Math.hypot(r.x - bx, r.y - by) < 250; }
function gkSideIn() { /* from the yard: lands in the Side Court; the bar bangs while he is up */ var S = gymS(); ev('world:gym:side:in'); W.gymFront = 0; W.path = []; W.dlg = true;
  var er = W.entRet; intFade(function () { W.dlg = false; gymGo('side', lw(GYMG.side, [990, 450])); W.inRet = gkSideOut(); AU.play('door', { gain: 0.7 }); if (gkLive()) { gkNoise('door', 1); gkSay('aoi', 'The bar bangs every time. They heard that.'); } }); }
function gkSideOut() { var e = (typeof ENTS !== 'undefined' && ENTS) ? ENTS.find(function (q) { return q && q.to === 'gymside'; }) : null; return e && e.out ? e.out.slice() : gymRet(); }
function gkSideUse() { /* the door from inside: always opens (Ryo slides the bar), out to the yard */ var S = gymS(), slid = !S.e.sidebolt; if (slid) { S.e.sidebolt = 1; save(); ev('world:gym:side:unbolt:out'); }
  W.dlg = true; var go = function () { ev('world:gym:side:out'); W.inRet = gkSideOut(); intFade(function () { W.dlg = false; intExit(); }); }; if (slid && W.gkSideEl && gymRoom() === 'side') gkBarSlide(go); else go(); }
/* ---- pill + the roll card ---- */
function gkHud() { var p = document.getElementById('gkhush'); if (!gymRoom() || !gkLive()) { if (p) p.classList.remove('on'); return; }
  if (!p) { p = document.createElement('div'); p.id = 'gkhush'; p.addEventListener('click', function () { if (!W.dlg) gkRollCard(); }); (document.getElementById('world') || document.body).appendChild(p); }
  var h = gkH(), c = gkCards(), i, s = '<b>STRIKES</b><span>'; for (i = 0; i < LIB_HUSH.cap; i++) s += '<i class="' + (i < c ? 'on' : '') + '"></i>'; s += '</span><b>BUZZERS</b><span>'; for (i = 0; i < LIB_HUSH.bellsMax; i++) s += '<u class="' + (i < h.bells ? 'on' : '') + '"></u>'; s += '</span>';
  p.innerHTML = s; p.classList.add('on'); p.classList.toggle('hot', c >= 2); }
function gkRollHtml() { var h = gkH(), st = function (q) { return h.roll[q]; }, here = GK_ROLL.filter(function (q) { return st(q) !== 'lost'; }), gone = GK_ROLL.filter(function (q) { return st(q) === 'lost'; });
  return '<div class="atb"><div><b>STILL HERE</b>' + here.map(function (q) { return '<p class="lr">' + GK_HNM[q] + (st(q) === 'saved' ? ' <i>(out)</i>' : '') + '</p>'; }).join('') + '</div><div><b>ON THE COURT</b>' + gone.map(function (q) { return '<p class="lr" style="text-decoration:line-through">' + GK_HNM[q] + '</p>'; }).join('') + '</div></div>' +
    '<p>Strikes ' + gkCards() + '/3 \u00b7 Buzzers ' + h.bells + '/3. At three strikes, the PA reads a name. Seen and not winning round one, or seen and running out: +1. Clean hit from behind: -1 (never below 0). Leaving resets nothing.</p>'; }
function gkRollCard() { if (!gkLive()) return; var h = gkH(); h.seen = 1; save(); gkHud(); W.dlg = true; scene(null, [['', lnote('THE LIST \u00b7 tonight', gkRollHtml())]], function () { W.dlg = false; }); }
/* ---- BUZZERS: the Annex machines, once per visit ---- */
function gymRestUse(kind) { if (!gkLive() || gymRoom() !== 'annex' || W.gkRestArm !== 'annex' || (kind !== 'sit' && gkCards() <= 0)) return false; W.gkRestArm = null; var h = gkH(); var noise0 = h.noise; h.noise = Math.max(0, h.noise - 1); var took = h.noise < noise0; h.bells = Math.min(LIB_HUSH.bellsMax, h.bells + 1); save(); gkHud(); gkFoes(); ev('world:gym:rest:' + kind + ':' + h.bells);
  if (h.bells >= LIB_HUSH.bellsMax && !h.bellsColl) { h.bellsColl = 1; save(); var id = gkPick(); libPend(function () { W.dlg = true; scene(null, GKH.buzz3(id), function () { W.dlg = false; if (id) gkLose(id, 'buzzer'); }); }); }
  else gkSay('aoi', 'A breather. ' + (took ? 'One strike off. ' : '') + 'The buzzer counts it.'); return true; }
/* ---- Gouki down: the tally on the court ---- */
function gkPostTally() { var T = SAVE.gymTally || { lost: [], saved: [] }, n = (T.lost || []).length; return n ? ['', '<p class="dim">The bleachers empty slowly. ' + n + (n === 1 ? ' name' : ' names') + ' from tonight\u2019s roll never leave their seats. Gray. Still. Nobody wakes them.</p>'] : ['', '<p class="dim">The bleachers empty slowly. Nobody from tonight\u2019s roll is up there.</p>']; }
/* all event text (spoken lines <= 16 words; Ryo serious; Bando named the way the plan names Gouki's lieutenants) */
/* GOUKIFALL script (Erik t1281u): the Bando beat. 'A' wired; 'B' (Ryo asks) and 'C' (the toll) are the alternatives Erik saw. */
var GK_E4_OPT = 'A';
var GK_E4_BANDO = {
  A: [['gouki', 'Bando never asked for anything. I took more anyway. {slow}He was too scared to say no.{/slow}', { mood: 'calm' }],
    ['ryo', 'And the boy?', { mood: 'angry' }], ['gouki', 'Him? He was never anyone. {slow}A pawn.{/slow}', { mood: 'calm' }],
    ['gouki', 'His life was just fuel, {slow}and I was hungry.{/slow}', { mood: 'calm' }]],
  B: [['ryo', 'And Bando?', { mood: 'angry' }], ['gouki', 'Bando wanted to be safe. I wanted more. {slow}He was too scared to say no.{/slow}', { mood: 'calm' }],
    ['gouki', 'This one? He wanted to be strong.', { mood: 'calm' }]],
  C: [['gouki', 'Bando wanted it never to be him. So I raised the toll.', { mood: 'calm' }], ['gouki', '{slow}He was too scared to say no.{/slow}', { mood: 'calm' }],
    ['ryo', 'And the boy?', { mood: 'angry' }], ['gouki', 'He wanted to be strong.', { mood: 'calm' }]] };
var GKH = {
  e1: [['', '<p class="dim">Two enforcers walk a boy across the foyer. He doesn\u2019t fight them. He doesn\u2019t look up.</p>'], ['aoi', '{quiet}They\u2019re still bringing people in.{/quiet}', { mood: 'neutral' }]],
  e1_obey: [['', '<p class="dim">The boy walks through on his own. The door swings shut.</p>'], ['aoi', 'He closed this place himself. Not the dark. Him.', { mood: 'neutral' }], ['ryo', 'Then we walk his halls. Before he takes another.', { mood: 'angry' }]],
  e1_stop: [['ryo', 'He\u2019s not going anywhere.', { mood: 'angry' }], ['gkenf', 'Then you\u2019re first, Kazan.', { mood: 'calm' }]],
  e1_win: [['', '<p class="dim">The boy blinks at the scoreboard like he\u2019s never seen it.</p>'], ['ryo', 'Front door. Don\u2019t stop.', { mood: 'neutral' }], ['aoi', 'He closed this place himself. Not the dark. Him.', { mood: 'neutral' }]],
  e2_stop: [['ryo', 'Endo stays.', { mood: 'angry' }], ['gkenf', 'Kazan. {slow}You\u2019re on the list too.{/slow}', { mood: 'calm' }]],
  e2_call: [['gkenf', 'Kazan.{p} {slow}You\u2019re on the list too.{/slow}', { mood: 'calm' }]],
  e2_win: [['', '<p class="dim">Endo stops in the doorway. He looks at his own hands.</p>'], ['ryo', 'Go. The foyer\u2019s clear.', { mood: 'neutral' }], ['aoi', 'The girl at the locker never turned. She\u2019s already gone.', { mood: 'sad' }]],
  e2_win_late: [['', '<p class="dim">The list hits the floor. One name crossed off, the ink still wet.</p>'], ['aoi', 'Endo\u2019s already on the court.', { mood: 'sad' }], ['ryo', '{slow}Then the court is where we\u2019re going.{/slow}', { mood: 'angry' }]],
  saki_look: [['', '<p class="dim">Murata stands at her locker. Eyes open. Nothing behind them. She doesn\u2019t breathe.</p>'], ['aoi', 'She\u2019s not asleep, Kazan. There\u2019s nothing left to wake.', { mood: 'sad' }], ['ryo', 'Then nobody else ends up like this.', { mood: 'angry' }]],
  e3a: [['', '<p class="dim">Practice court. A tape circle on the floor. Inside it, a thin purple crack.</p>'], ['', '<p class="dim">Three first-years kneel in the circle. Two enforcers stand over them.</p>']],
  e3b: [['', '<p class="dim">The crack pulses once. Purple threads rise out of the floor toward all three. Whatever the gate takes, it keeps.</p>'], ['aoi', '{quiet}It runs under the floor. Straight to his court.{/quiet}', { mood: 'neutral' }], ['gkenf', 'Up. Next round\u2019s on the court.', { mood: 'calm' }]],
  e3_obey: [['', '<p class="dim">The sealed gate opens for them. It shuts behind them. Nobody comes back through it.</p>'], ['aoi', '{quiet}They\u2019re gone, Ryo. All three.{/quiet}', { mood: 'sad' }], ['ryo', '{slow}No more. Not one more.{/slow}', { mood: 'angry' }], ['aoi', 'Then we take his trophies and make it open.', { mood: 'neutral' }]],
  e3_stop: [['ryo', 'Round\u2019s over.', { mood: 'angry' }], ['gkenf', 'Gouki said you\u2019d come crawling in here.', { mood: 'calm' }]],
  e3_win: [['', '<p class="dim">The threads snap back into the crack. The three stay on their feet, shaking. Not drained. Not yet.</p>'], ['ryo', 'Out the way we came. Go.', { mood: 'neutral' }], ['aoi', 'The gate still won\u2019t open for us. Trophies first.', { mood: 'neutral' }]],
  e3_win_late: [['', '<p class="dim">The gate already took some. What it takes doesn\u2019t come back.</p>'], ['ryo', 'The rest of you, out. Now.', { mood: 'neutral' }], ['aoi', 'The gate still won\u2019t open for us. Trophies first.', { mood: 'neutral' }]],
  e4a: [['', '<p class="dim">The side doors swing open. Gouki Daimon walks out. A first-year follows two steps behind.</p>']],
  e4b: function (n3) { return [['gouki', n3 ? 'Three trophies. Good. Almost there.' : 'Two trophies. You\u2019re slow, Kazan.', { mood: 'calm' }],
    ['gouki', 'Mizuno wanted quiet. Mai wanted to be seen. Kurata, never hungry.', { mood: 'calm' }],
  ].concat(GK_E4_BANDO[GK_E4_OPT] || GK_E4_BANDO.A); },
  e4t: [['', '<p class="dim">Gouki rests a hand on the boy\u2019s shoulder.</p>']],
  e4c: [['ryo', '{shout}Gouki!{/shout}', { mood: 'angry', cam: 'shake' }], ['gouki', '{slow}On my court.{/slow} Not before.', { mood: 'calm' }]],
  e4d: function (n3) { return [['', '<p class="dim">He walks on through the north doors. The boy lies where he fell. Nothing in him moves.</p>'], ['aoi', '{quiet}He wanted you to watch that.{/quiet}', { mood: 'sad' }], ['ryo', n3 ? 'I watched. Now the court.' : 'I watched. One more trophy.', { mood: 'angry' }]]; },
  e5a: [['', '<p class="dim">Trophy Hall. The cases are empty. The trophies lie on the floor.</p>'], ['', '<p class="dim">Three students stand where the trophies were. Faces to the glass. Perfectly still.</p>']],
  e5b: [['ryo', 'No. It isn\u2019t.', { mood: 'neutral' }], ['aoi', '{quiet}He\u2019s keeping them. Like prizes.{/quiet}', { mood: 'sad' }], ['ryo', 'He threw out the trophies. Kept the people.', { mood: 'angry' }]],
  haul_stop: [['ryo', 'Back off.', { mood: 'angry' }], ['gkenf', 'Your name\u2019s on the list too.', { mood: 'calm' }]],
  haul_won: [['', '<p class="dim">The enforcers go down. {name} stumbles back, shaking. The threads never reached them.</p>'], ['ryo', 'Out. Now.', { mood: 'neutral' }]],
  haul_none: [['', '<p class="dim">The gym PA crackles. A pause. Nobody is left to call.</p>'], ['aoi', 'So now they come for us.', { mood: 'neutral' }]],
  bolt: [['', '<p class="dim">Ryo works the steel bar out of its brackets. It hits the floor with a clang. Cold air from the yard. The side door is open now, from both sides.</p>'], ['aoi', 'A way in that skips the front. Loud, though.', { mood: 'neutral' }]],
  buzz3: function (id) { return id ? [['', '<p class="dim">The buzzer sounds a third time. Far off, a door opens and shuts.</p>'], ['', '<p class="dim">The PA, flat: <b>\u201c' + GK_HNM[id] + '. Court.\u201d</b></p>'], ['ryo', '{slow}We rested. Somebody paid.{/slow}', { mood: 'sad' }]] : [['', '<p class="dim">The buzzer sounds a third time. Nobody is left to call.</p>']]; }
};
/* ===== BACKSTORY (t3524u / t3525u: Gouki is the free-will villain; in engine, map sprites only, no lighting change) =====
 * Trophy Hall: a sheet pinned over the honors board, FIRST-YEARS \u00b7 THE COURT, three years of names struck through in Gouki's own purple hand.
 * Side Court: a 'Look' on the old tape circle plays a short flashback (about 15 s, 22 s backstop): a younger Gouki walks a first-year into the circle and feeds the crack.
 * Once per save (gymS().e.gkfb). The crack and seams keep their normal look; a light veil marks the past. */
var GK_FB = { door: [573, 215], ring: [600, 520], yg: [520, 500] };
function gkHonorsProp(k) { if (k !== 'trophy') return; var a = lw(GYMG.trophy, [575, 150]), e = document.createElement('i'); e.className = 'wprop gkhon'; e.style.left = (a[0] - 90) + 'px'; e.style.top = (a[1] - 36) + 'px'; e.style.width = '180px'; e.style.height = '84px'; e.style.zIndex = 41; layer.appendChild(e); W.ints.push({ el: e }); }
function gkBackTags(out, k, id) {
  if (k === 'trophy') { var a = lw(GYMG.trophy, [575, 250]); out.push({ key: id + ':gkhon', lab: 'Look', x: a[0], y: a[1] - SPH * 1.05, below: false, ax: a[0], ay: a[1] + 60, R: 150, cls: '', tapBox: function () { var q = lw(GYMG.trophy, [575, 150]); return [[q[0] - 90, q[1] - 36, q[0] + 90, q[1] + 48]]; }, fn: function () { ev('world:gym:honors'); W.dlg = true; scene(null, GKH.honors, function () { W.dlg = false; }); } }); }
  if (k === 'side' && !gymS().e.gkfb && !W.gkE3 && !W.gkFb) { var c = lw(GYMG.side, GK_FB.ring); out.push({ key: id + ':gkfb', lab: 'Look', x: c[0], y: c[1] - SPH * 1.2, below: false, ax: c[0], ay: c[1], R: 140, cls: '', tapBox: function () { var q = lw(GYMG.side, GK_FB.ring); return [[q[0] - 75, q[1] - 45, q[0] + 75, q[1] + 40]]; }, fn: gkFlash }); } }
function gkFlashVeil(on) { var v = document.getElementById('gkfb'); if (!v) { var vw = document.getElementById('wv'); if (!vw) return; v = document.createElement('i'); v.id = 'gkfb'; vw.appendChild(v); } v.classList.toggle('on', !!on); }
function gkFlash() { var S = gymS(); if (S.e.gkfb || !gkLive() || gymRoom() !== 'side' || W.gkFb || W.gkE3) return; S.e.gkfb = 1; save(); W.gkFb = 1; ev('world:gym:flash:start'); gkStash(); W.dlg = true; W.busy = true; W.path = []; W.ryo.v = 0; var done = 0, A = [];
  var fin = function () { if (done) return; done = 1; clearTimeout(W.gkFbBk); A.forEach(function (q) { try { libFade(q, 300); } catch (e) {} }); gkFlashVeil(0); gkCam(null); W.gkFb = 0; ev('world:gym:flash:end'); W.dlg = true; scene(null, GKH.fb_c, function () { W.dlg = false; W.busy = false; gkUnstash(); if (typeof tagsBuild === 'function') try { tagsBuild(); } catch (e) {} }); };
  W.gkFbBk = setTimeout(fin, 22000); gkFlashVeil(1);
  scene(null, GKH.fb_a, function () { var d = gkP(GK_FB.door), r = gkP(GK_FB.ring), y = gkP(GK_FB.yg); AU.play('door', { gain: 0.3 });
    var kid = gkActor('cafe_stu_map', d[0] + 26, d[1] + 10, Math.PI / 2), yg = gkBig(d[0] - 26, d[1], 0.86); kid.el.classList.add('gkfbs'); yg.el.classList.add('gkfbs'); A = [kid, yg]; gkCam([kid, yg]); var n = 0;
    var nx = function () { if (++n < 2) return; waddle(yg, 0, Math.atan2(kid.y - yg.y, kid.x - yg.x));
      scene(null, GKH.fb_b, function () { kid.el.classList.add('hdown'); var sm = document.querySelector('.gkseam.side'); if (sm) { sm.classList.add('flare'); setTimeout(function () { sm.classList.remove('flare'); }, 1400); } AU.play('swish', { gain: 0.6 });
        setTimeout(function () { scene(null, GKH.fb_b2, function () { libFade(kid, 600); setTimeout(fin, 700); }); }, 900); setTimeout(fin, 9000); }); };
    actTo(kid, r[0], r[1], 100, nx); actTo(yg, y[0], y[1], 100, nx); }); }
GKH.honors = [['', '<p class="dim">The honors board. Pinned over COUNCIL HONORS, a second sheet: FIRST-YEARS \u00b7 THE COURT.</p>'],
  ['', lnote('FIRST-YEARS \u00b7 THE COURT', '<p><b>Three springs ago</b><br><s>Hara Daiki</s> \u00b7 <s>Tsuda Kou</s> \u00b7 <s>Kamiya Shu</s></p><p><b>Two springs ago</b><br><s>Noda Haruto</s> \u00b7 <s>Baba Kenji</s> \u00b7 <s>Sugita Iku</s> \u00b7 <s>Hosoda Sou</s></p><p><b>Last spring</b><br><s>Ueda Mitsu</s> \u00b7 <s>Okabe Asa</s> \u00b7 <s>Ishida Teru</s> \u00b7 <s>Ando Yuki</s> \u00b7 <s>Kaji Toma</s></p>')],
  ['', '<p class="dim">Every name struck through in the same heavy purple hand. At the foot: G.D. Below the last name, a fresh row, already ruled.</p>'],
  ['aoi', 'Three years of names. Same hand. Nobody was making him do this.', { mood: 'sad' }], ['ryo', '{slow}Every name. His hand.{/slow}', { mood: 'angry' }],
  ['aoi', '{quiet}That tape circle on the practice court. It\u2019s older than tonight.{/quiet}', { mood: 'neutral' }]];
GKH.fb_a = [['', '<p class="dim">The tape on the floor is old, peeling at the edges. For a moment, it is another year.</p>']];
GKH.fb_b = [['', '<p class="dim">A younger Gouki walks a first-year into the circle. Nobody sent him. Nobody is watching.</p>'], ['gouki', '{slow}Kneel.{/slow}', { mood: 'calm' }]];
GKH.fb_b2 = [['', '<p class="dim">The boy sags. Purple threads slide out of him, into the crack. Gouki watches, and smiles.</p>'], ['gouki', 'Nobody asked me to. {slow}I wanted to see it eat.{/slow}', { mood: 'calm' }]];
GKH.fb_c = [['aoi', 'Years ago. No orders, no spirit in him. He chose it.', { mood: 'sad' }], ['ryo', '{slow}Then every name on that board is his.{/slow}', { mood: 'angry' }]];
/*GKHUSH_END*/
/*STRIKERULES_BEGIN*/
/* strike-rules (Erik t1282u): ONE rule set for the five Ch1 spotted-penalty counters (Library CARDS, Art & Music MARKS, Cafeteria TICKETS, Storehouse FOULS, Gym STRIKES).
 * 1. HEAD-ON: a patrol that sees you and the fight starts head-on gives the strike only if you do not WIN round 1. Round 1 = the first round of the engagement:
 *    a plain fight is one round (the whole fight); a chain fight (ctx.wave) is judged after wave 1 (the ROUND 1 banner), wave 2 never adds a strike.
 *    Not won = lost or escaped. The strike lands at the fight's end (sprFront marks it at the start, sprFrontEnd pays it from each base's StakeBack).
 * 2. BACK AMBUSH: a fight that starts from behind and is won takes one off (ctx.libq etc. -> xQuiet, unchanged); the counters floor at 0 (no banking).
 * 3. SEEN THEN RAN: a patrol going '!' (alertOn) latches 'seen' for the room; leaving that room by any door or the exit before a fight starts = +1.
 *    A fight starting settles the latch (the fight's own rules apply). Nothing resets on leaving: the counters live in the save.
 * Scripted events (xev: the Haul stops, Daigo's orders, E1/E2 staged fights, pacer / hurdle, the Gym side-door bar) keep their own penalties.
 * Event-driven only: no loop, one cheap check inside alertOn / intGo / intExit. */
var SPR_B = { lib: { live: function () { return libHushLive(); }, noise: function (k, w) { return libNoise(k, w); } }, art: { live: function () { return artHushLive(); }, noise: function (k, w) { return artNoise(k, w); } },
  cafe: { live: function () { return cafHushLive(); }, noise: function (k, w) { return cafNoise(k, w); } }, field: { live: function () { return raceLive(); }, noise: function (k, w) { return raceNoise(k, w); } },
  gym: { live: function () { return gkLive(); }, noise: function (k, w) { return gkNoise(k, w); } } };
function sprBase() { var I = W.inside, D = I && INT[I.id]; return D && D.dg && SPR_B[D.dg] ? SPR_B[D.dg] : null; }
function sprWhy(kind) { return kind === 'fight' ? 'Round one didn\u2019t go our way. ' : kind === 'flee' ? 'They saw us, and we ran. ' : ''; }
function sprFront(ctx) { if (ctx.wave && ctx.wave.n === 2) { ev('world:spr:front:r2'); return; } ctx.sprF = 1; ev('world:spr:front:pend'); }
function sprFrontEnd(c, ok, noise, st) { if (!c || !c.sprF) return; c.sprF = 0; /* v6.5.79 strike-rounds (Erik t1457u): a plain fight was judged as ONE round (the whole fight), so any win, however long, was free. Round 1 now means Ryo's first turn: a win in turn 1 is free, a win that needs turn 2 or more still costs the strike. root.FFF_SPR_TURNS = false restores the old rule. */ var rd = st && st.rounds | 0; if (ok && rd > 1 && root.FFF_SPR_TURNS !== false) { ev('world:spr:front:slow:' + rd); ok = false; } if (ok) { ev('world:spr:front:won'); return; } ev('world:spr:front:strike'); noise('fight', 1); }
function sprFightStart(ctx, boss) { if (W.sprSeen) { ev('world:spr:seen:fight'); W.sprSeen = null; } }
function sprSeen(q, why) { if (!W.inside || why === 'wave' || !q || !q.s) return; var B = sprBase(); if (!B || !B.live() || q.fldEnt || q.ring === 'gouki' || (W.dgF || []).indexOf(q) < 0) return;
  if (W.sprSeen && W.sprSeen.id === W.inside.id) return; W.sprSeen = { id: W.inside.id, key: q.key || q.id, why: why }; ev('world:spr:seen:' + W.inside.id + ':' + (q.key || q.id)); }
function sprLeave(toId) { var s = W.sprSeen; if (!s) return; if (W.inside && W.inside.id === toId) return; W.sprSeen = null; var B = sprBase(); if (!W.inside || W.inside.id !== s.id || !B || !B.live()) return; ev('world:spr:flee:' + s.id); B.noise('flee', 1); }
var sprAlert0 = alertOn; alertOn = function (q, L, why) { var r = sprAlert0.apply(this, arguments); try { sprSeen(q, why); } catch (eSp) { ev('world:spr:err'); } return r; };
var sprGo0 = intGo; intGo = function (id, o) { try { sprLeave(id); } catch (eSp) { ev('world:spr:err'); } return sprGo0.apply(this, arguments); };
var sprExit0 = intExit; intExit = function (quiet) { try { if (!quiet) sprLeave(null); } catch (eSp) { ev('world:spr:err'); } return sprExit0.apply(this, arguments); };
/*STRIKERULES_END*/
function gymBoss() { /* v4.64: finale only on Main Court after marks */
  if (SAVE.gouki || !gymOpen() || gymRoom() !== 'arena' || W.gymBossBusy) return;
  W.gymBossBusy = 1; W.path = []; W.ryo.v = 0; W.ryo.moving = false; ev('world:gym:boss');
  gkCine(function (fin) { var go = function () { fin(); W.gymBossBusy = 0; if (SAVE.gouki || gymRoom() !== 'arena') return; gkFight(); };
    bossEnt('gouki', typeof gkMotive === 'function' ? gkMotive(GYM_SC.boss) : GYM_SC.boss, go); }); }
/* v6.5.66 (Erik t535): the Main Court entry is one cinematic, from the moment they step onto Gouki's court until the board opens.
 * Input locks; Ryo and Aoi WALK in (c2Walk, one bounded rAF each, ends on arrival) and stop at a set distance in front of him, facing him;
 * both settle on a standing frame (never a frozen stride: the boss-arrival hold stops frame() mid-step otherwise), the camera frames all three,
 * the arrival / dialogue plays on the stopped poses (Aoi held in place: no trail-follow during the lines), then the run-up into the fight.
 * No new always-running loop: c2Walk ends on arrival. */
var GK_CINE = { d: 150, sp: 137, run: 230, far: 300, ease: 120, r: [-34, 150], a: [40, 162] };
function gkCineSettle(s) { if (!s || !s.el) return; s.v = 0; s.moving = false; s.run = false; s.actMove = 0; try { if (s.walker) { animWalk(s, 0); animWalk(s, 0); } } catch (eS) {} place(s, 0); }
function gkCineSpots(g) { var r = W.ryo, a = W.aoi; /* the court's own blocking: they face him from the south, the speaker framing (OTS) sits under the boss */
  var rs = [g.x + GK_CINE.r[0], g.y + GK_CINE.r[1]], as = a ? [g.x + GK_CINE.a[0], g.y + GK_CINE.a[1]] : null;
  if (!okAt(rs[0], rs[1]) || (as && !okAt(as[0], as[1]))) { var dx = r.x - g.x, dy = r.y - g.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, D = Math.min(d, GK_CINE.d);
    rs = [g.x + ux * D, g.y + uy * D]; if (!okAt(rs[0], rs[1])) rs = [r.x, r.y]; if (a) { as = [rs[0] - uy * 58 + ux * 20, rs[1] + ux * 58 + uy * 20]; if (!okAt(as[0], as[1])) as = [a.x, a.y]; } }
  return { r: rs, a: as }; }
function gkCineWalk(s, to, k, done) { var d = Math.hypot(to[0] - s.x, to[1] - s.y), f = (d - GK_CINE.ease) / d, mid = [s.x + (to[0] - s.x) * f, s.y + (to[1] - s.y) * f];
  function walk() { c2Walk(s, to[0], to[1], GK_CINE.sp / k, done); }
  if (d <= GK_CINE.far) { walk(); return; } /* a long way in: run most of it (Ryo on the normal path mover, so the sprint sheet plays), then ease to a walk and stop */
  if (s !== W.ryo) { c2Walk(s, mid[0], mid[1], GK_CINE.run / k, walk); return; }
  W.run = true; if (walkTo(mid[0], mid[1], true, true) === false) { W.run = false; walk(); return; }
  var t0 = performance.now(), lim = d / GK_CINE.run * 1000 / k + 1500;
  (function wait() { if (!W.gkCine) return; if ((!W.path || !W.path.length) || performance.now() - t0 > lim) { W.path = []; W.run = false; walk(); return; } setTimeout(wait, 50); })(); }
function gkCine(next) { var r = W.ryo, a = W.aoi && W.aoi.el && W.aoi.el.style.visibility !== 'hidden' ? W.aoi : null, g = W.gymGouki, cf0 = W.camFocus, done = 0;
  sLock(1, 'gkcine'); W.gkCine = 1; if (typeof stickEnd === 'function') stickEnd(); KEYS = {}; ev('world:gkcine:start'); var wd = document.getElementById('world'); if (wd) wd.classList.add('gkcine');
  function free() { if (W.gkLock) { W.gkLock = 0; sLock(0, 'gkcine'); } } /* the arrival / dialogue holds input itself from here (bossEnt + scene) */
  function fin() { if (done++) return; free(); if (a) a.actMove = 0; W.camFocus = cf0; W.gkCine = 0; if (wd) wd.classList.remove('gkcine'); ev('world:gkcine:end'); }
  W.gkLock = 1; W.gkCineFin = fin; if (!g || !r) { free(); next(fin); return; }
  if (a) a.actMove = 1; W.camFocus = [r, a, g].filter(Boolean);
  var P = gkCineSpots(g), k = Math.max(0.25, cinK()), n = a && P.a ? 2 : 1;
  function arrived() { if (--n) return; c2Face(r, g.x, g.y); if (a) c2Face(a, g.x, g.y); gkCineSettle(r); if (a) gkCineSettle(a); c2Face(r, g.x, g.y); if (a) { c2Face(a, g.x, g.y); a.actMove = 1; }
    if (typeof resetTrail === 'function') resetTrail(r.x, r.y, r.dir); W.gkCineAt = [Math.round(r.x), Math.round(r.y)]; ev('world:gkcine:stop');
    setTimeout(function () { if (!W.gkCine) return; free(); next(fin); }, Math.round(260 * k)); }
  gkCineWalk(r, P.r, k, function () { c2Face(r, g.x, g.y); gkCineSettle(r); arrived(); }); if (n > 1) gkCineWalk(a, P.a, k, function () { c2Face(a, g.x, g.y); gkCineSettle(a); a.actMove = 1; arrived(); }); }
function gymPress() { var S = gymS(), n = gymDone(); if (n < 1) { if (typeof sayKey === 'function') sayKey('hint', 'seal_none'); else toast('No trophies yet.'); return; }
  if (S.e.press && n >= 3) { if (typeof sayKey === 'function') sayKey('hint', 'seal_done'); else toast('All three trophies are placed. The arena gate is open.'); return; }
  AU.play('place', { gain: 0.7 }); ev('world:gym:press:' + n);
  if (n >= 3) { S.e.press = 1; save(); scene(null, GYM_SC.press3); }
  else { S.e.pressed = n; save(); scene(null, [['', '<p class="dim">You place a trophy on the board. It locks into its slot. (' + n + '/3)</p>'], ['aoi', 'He signed every order himself. Not the dark\u2019s hand.', { mood: 'neutral' }]]); } }
function gymVmLeft(id) { var n = gymS().vm[id]; return n == null ? LIB_VM : n; }
function gymVend(id) { var v = (GYMG.annex.vend || []).find(function (q) { return q[0] === id; }), n = gymVmLeft(id); if (!v) return; ev('world:gym:vend:' + id + ':' + n);
  if (v[1] === 'soda') { var c = SODA.cost; dialog('<b>Soda machine</b><p><strong>Soda</strong> (surprise flavour) \u00b7 \u00a5' + c + '.</p><p class="vst"><span>In this machine: <b>' + (n ? n + ' left' : 'SOLD OUT') + '</b></span><span>Your yen: <b>\u00a5' + SAVE.items + '</b></span></p>',
    [['Not now', null], [n ? (SAVE.items < c ? 'Buy \u00b7 need \u00a5' + c : 'Buy \u00a5' + c) : 'Sold out', function () { var S = gymS(), m = gymVmLeft(id); if (!m || SAVE.items < c) return; S.vm[id] = m - 1; SAVE.items -= c; SAVE.soda.ramune = (SAVE.soda.ramune | 0) + 1; save(); hud(); bumpItems(); AU.play('place'); vendFx(); gymVmPaint(); toast('Soda in the bag (' + sodaN() + ').'); ev('world:gym:soda:' + id); if (typeof gymRestUse === 'function') gymRestUse('soda'); }, 'hot buy', !n || SAVE.items < c]]); return; } /* v6.5.66: greyed when short, like the other machines */
  var c2 = FOOD.cost, h = Math.ceil(MAXHP * FOOD.pct);
  dialog('<b>Food machine</b><p>\u00a5' + c2 + ' each, eaten on the spot: <b>+' + h + ' HP</b>. ' + (n ? n + ' left.' : '<b>SOLD OUT</b>') + ' Your yen: <b>\u00a5' + SAVE.items + '</b>.</p>',
    [['Not now', null]].concat(Object.keys(FOODS).map(function (f) { return [FOODS[f].ic + ' ' + FOODS[f].n, function () { var S = gymS(), m = gymVmLeft(id), h0 = SAVE.hp; if (!m || SAVE.items < c2 || SAVE.hp >= MAXHP) return; S.vm[id] = m - 1; SAVE.items -= c2; SAVE.hp = Math.min(MAXHP, SAVE.hp + h); save(); hud(); bumpItems(); gymVmPaint(); eatFx(FOODS[f].ic, FOODS[f].n, h0); ev('world:food:eat:' + f + ':' + S.vm[id]); if (typeof gymRestUse === 'function') gymRestUse('food'); }, 'hot food', !n || SAVE.items < c2 || SAVE.hp >= MAXHP]; }))); }
function gymVmPaint() { document.querySelectorAll('#wisp .wvend[data-lv]').forEach(function (e) { e.classList.toggle('empty', !gymVmLeft(e.dataset.lv)); }); }
function gymKitDone(id) { var g = gymS().kit[id]; return g != null && !g.length; }
function gymKit(id) { var R = GYMG.annex, S = gymS(), left = S.kit[id] || R.kit.give.slice(), got = [];
  while (left.length && SAVE.heal.length < hSlots()) { var it = left.shift(); SAVE.heal.push(it); got.push(it); } S.kit[id] = left; save(); hud(); ev('world:gym:kit:' + got.join(',') + ':' + left.length);
  if (!got.length) { toast('Your bag is full (' + hSlots() + ' health items). The kit will keep.'); return; }
  AU.play('place'); toast('First-aid kit: ' + got.map(function (q) { return HITEM[q].ic + ' ' + HITEM[q].n; }).join(', ') + '.'); if (!left.length && W.libKit) { var e = W.libKit.el; e.classList.add('out'); setTimeout(function () { e.remove(); }, 500); } }
function gymMap() { var S = gymS(), cur = gymRoom(), h = '<div class="pmap lmap"><svg viewBox="-0.2 -0.15 3.5 3.4" preserveAspectRatio="xMidYMid meet" aria-label="Gym floor plan">';
  Object.keys(GYMG).forEach(function (k) { var R = GYMG[k], p = R.plan, seen = S.v[k], x = p[0], y = p[1], w = p[2] - p[0], hh = p[3] - p[1];
    h += '<rect class="' + (seen ? 'seen' : 'unk') + (R.safe ? ' safe' : '') + (k === cur ? ' cur' : '') + (k === 'arena' ? ' boss' : '') + '" x="' + (x + 0.03) + '" y="' + (y + 0.03) + '" width="' + (w - 0.06) + '" height="' + (hh - 0.06) + '" rx="0.06"/>';
    if (seen) { h += '<text x="' + (x + w / 2) + '" y="' + (y + hh / 2 + 0.06) + '">' + R.n.replace(/^Gym \u00b7 /, '').replace(/ \(safe room\)/, '') + '</text>';
      Object.keys(R.doors).forEach(function (d) { var D = R.doors[d], dx = x + D.at[0] / R.pic[0] * w, dy = y + D.at[1] / R.pic[1] * hh, lk = D.lock === 'seals' && !gymOpen(); h += '<circle class="dr' + (lk ? ' lk' : '') + (d === 'exit' ? ' ex' : '') + '" cx="' + dx.toFixed(3) + '" cy="' + dy.toFixed(3) + '" r="0.07"/>'; }); } });
  if (cur) { var R = GYMG[cur], p = R.plan; h += '<circle class="you" cx="' + (p[0] + W.ryo.x / (R.pic[0] * R.s) * (p[2] - p[0])).toFixed(3) + '" cy="' + (p[1] + W.ryo.y / (R.pic[1] * R.s) * (p[3] - p[1])).toFixed(3) + '" r="0.09"/>'; }
  return h + '</svg></div><p class="pnote">Gym \u00b7 ' + Object.keys(GYMG).filter(function (k) { return S.v[k]; }).length + '/8 rooms seen \u00b7 trophies ' + gymDone() + '/3 \u00b7 <b class="sf">\u25a0</b> safe room. Leave by the Foyer\u2019s front doors. Gouki waits on the Main Court.</p>'; }
/* short lines (<=16 words), voluntary-alliance lore (never possession) */
var GYM_SC = {
  arrive: [['', '<p class="dim">The gym foyer. A scoreboard screams GYM CLOSED. Nobody argues with Gouki.</p>'], ['aoi', 'He closed this place himself.{p} Not the dark.{p} {slow}Him.{/slow}', { mood: 'neutral' }], ['ryo', 'Then we walk his halls.', { mood: 'neutral' }]],
  board: [['', '<p class="dim">GYM CLOSED BY ORDER \u2014 G. DAIMON. The red token carries his own ring mark.</p>'], ['aoi', 'Student council enforcer. He likes signing things.', { mood: 'neutral' }]],
  orders: [['', '<p class="dim">A stack of orders. Every club cancelled. Every name in Gouki\u2019s hand.</p>'], ['ryo', 'Every club cancelled. He wanted the bleachers for something else.', { mood: 'neutral' }]],
  in_concourse: [['', '<p class="dim">Through the court doors, the bleachers are packed. Nobody talks. Every face is gray, every pair of eyes empty.</p>'], ['ryo', '{slow}Tanaka. Mori. Kimura.{/slow} They\u2019re up there.', { mood: 'angry' }], ['aoi', '{slow}That\u2019s where it comes from.{/slow} Every time he gets up.', { mood: 'neutral' }], ['ryo', 'Then he stays down.', { mood: 'angry' }]], /* sun3-ch1 */
  banner: [['', '<p class="dim">HOME COURT. Under it, scratched: HE SAID WE\u2019D BE STRONG.</p>']],
  in_lockers: [['', '<p class="dim">Lockers open like mouths. A council trophy sits on a bench, Gouki\u2019s ring engraved on the base.</p>']],
  in_weight: [['', '<p class="dim">Iron and sweat. Another of his trophies, left like a dare.</p>']],
  in_annex: [['', '<p class="dim">The Council Annex. Quiet. Even the hum stops at the door.</p>'], ['@tip', 'gymsafe', { t: 'Safe room', h: '<p>Nobody follows you in here. Place his trophies on the board. Machines sell <b>3</b> each. First-aid kit fills health items once.</p>' }]],
  annex: [['', '<p class="dim">COUNCIL board. Three empty slots wait for his trophies.</p>'], ['aoi', 'Bring his trophies here. He left a trail on purpose.', { mood: 'neutral' }]],
  annexDone: [['', '<p class="dim">Three trophies stand on the board. A drawer under it clicks open.</p>']],
  in_side: [['', '<p class="dim">Practice court. Tape marks form a circle around nothing.</p>'], ['aoi', 'He practiced alone. He liked it that way.', { mood: 'neutral' }]],
  in_trophy: [['', '<p class="dim">Trophy Hall. Gold for clubs that no longer meet.</p>'], ['ryo', 'He kept the prizes. Threw out the people.', { mood: 'neutral' }]],
  honors: [['', '<p class="dim">CHAMPIONS \u00b7 COUNCIL HONORS. G\u014dki\u2019s name is first. Twice underlined. Every other trophy slot beneath it has been pried bare.</p>']],
  file: [['', '<p class="dim">PRIVATE \u00b7 G.D. A thin folder. One page: terms of a deal, signed G.D.</p>'], ['aoi', '{slow}He was never taken.{/slow}{p} He asked for this.', { mood: 'neutral' }], ['ryo', 'Unbeatable. That was the price.', { mood: 'neutral' }]],
  in_arena: [['', '<p class="dim">Main Court. A purple crack breathes under center tip-off. Every smaller crack in the school runs to this one.</p>'], ['aoi', 'He fed it.{p} On purpose.{p} From the first day.', { mood: 'neutral' }], ['ryo', 'Here. We finish him on his own court.', { mood: 'neutral' }]],
  crack: [['', '<p class="dim">The crack pulses. No voice. Every crack in the school runs to this one. Gouki never needed a voice to tell him what to do.</p>']],
  seal1: [['', '<p class="dim">A red council trophy, engraved with Gouki\u2019s ring.</p>'], ['aoi', 'Place them in the Annex. He left three.', { mood: 'neutral' }]],
  seals3: [['', '<p class="dim">Third trophy. The Annex board will take them all.</p>'], ['aoi', 'Then the arena gate. Then we see what he hid.', { mood: 'neutral' }]],
  press3: [['', '<p class="dim">Three trophies lock into the slots. Somewhere a bolt slides.</p>'], ['aoi', 'Trophy Hall to the Main Court. He wanted someone to find this.', { mood: 'neutral' }], ['ryo', 'Then we take him on his court.', { mood: 'neutral' }]],
  letter: [['', '<p class="dim">The letter in the drawer. Plain paper. No name.</p>'], ['', '<p class="dim">{slow}\u201cOpen your eyes. Break the stone. I will make you unbeatable.\u201d{/slow}</p>'],
    ['gouki', 'I said yes.{p} {slow}I meant yes.{/slow}', { kneel: 0, mood: 'calm' }], ['aoi', 'He\u2019s proud of it. On the Main Court.', { mood: 'neutral' }]],
  boss: [['', '<p class="dim">Gouki Daimon waits at center court. The crack breathes under his feet.</p>'],
    ['gouki', 'You walked my halls. Good.{p} {slow}Now earn the rest.{/slow}', { mood: 'calm' }],
    ['ryo', '{slow}No more doors between us.{/slow}', { mood: 'neutral' }]] };

