"""MASA-REBUILD: applies the depot rebuild to index.html (idempotent guard: refuses to run twice). Run from the repo root:
   python3 tools/masadepot2/apply.py index.html"""
import re, sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
H = 'tools/masadepot2/'
s = open(P, encoding='utf-8').read()
if '@@MASA2_BEGIN' in s: sys.exit('already applied')
REG = None
def esc(x): return ''.join(ch if ord(ch) < 128 else '\\u%04x' % ord(ch) for ch in x)
def region(a=None, b=None):
    global REG
    REG = (a, b) if a else None
def bounds():
    if not REG: return 0, len(s)
    i = s.index(REG[0]); j = s.index(REG[1], i); return i, j
def rep(old, new, n=1):
    global s
    i, j = bounds(); seg = s[i:j]
    old = esc(old); new = esc(new)
    c = seg.count(old)
    if c != n: sys.exit('count %d != %d for: %s' % (c, n, old[:120]))
    s = s[:i] + seg.replace(old, new) + s[j:]
def between(a, b):
    i0, j0 = bounds(); i = s.index(a, i0); j = s.index(b, i); return i, j
# ---------- S2P5: rooms, doors, landing ----------
region('/* S2P5_BEGIN', '/* S2P5_END */')
i, j = between("  var RW = 1600, RH = 1125; /* masa-depot: x1.25 */", "  function inDepot() { return KEYS.indexOf(room()) >= 0; }")
s = s[:i] + open(H + 's2p5_rooms.js', encoding='utf-8').read() + "  var ORIGIN = P5.ORIGIN = {}; P5.p5Enter = p5Enter;\n" + s[j:]
rep("    stripP5Art(KEYS.indexOf(k) >= 0 ? k : null);\n    if (KEYS.indexOf(k) < 0) return;\n    var m = document.getElementById('wimap') || document.getElementById('world');\n    if (!m) return;",
    "    stripP5Art(KEYS.indexOf(k) >= 0 ? k : null);\n    var pd = document.getElementById('s2P5Pad');\n    if (KEYS.indexOf(k) < 0) { if (pd && pd.parentNode) pd.parentNode.removeChild(pd); return; }\n    var m = document.getElementById('wimap') || document.getElementById('world');\n    if (!m) return;\n    /* MASA-REBUILD: rooms smaller than the screen sit on a dark pad, never on the street map underneath */\n    if (!pd) { pd = document.createElement('div'); pd.id = 's2P5Pad'; }\n    pd.style.cssText = 'position:absolute;left:-1400px;top:-1400px;width:' + (rw(k) + 2800) + 'px;height:' + (rh(k) + 2800) + 'px;z-index:0;pointer-events:none;background:#0b0a0e';\n    if (pd.parentNode !== m) m.insertBefore(pd, m.firstChild);")
rep("RCV[key] = document.createElement('canvas'); RCV[key].width = RW; RCV[key].height = RH;", "RCV[key] = document.createElement('canvas'); RCV[key].width = rw(k); RCV[key].height = rh(k); /* MASA-REBUILD: per-room canvas */")
rep("c.style.cssText = 'position:absolute;left:0;top:0;width:' + RW + 'px;height:' + RH + 'px;z-index:1;pointer-events:none';", "c.style.cssText = 'position:absolute;left:0;top:0;width:' + rw(k) + 'px;height:' + rh(k) + 'px;z-index:1;pointer-events:none';")
# ---------- MDEP_ART: new rooms ----------
region('/* MDEP_BEGIN', '/* MDEP_END */')
i = s.index("  var L = {};", s.index('FFF_MDEP_ART') - 200000 if False else 0)
i = s.index("  var L = {};", s.index("function shell(g, o)"))
j = s.index("  L.dshut = {", i)
old = s[i:j]
# keep any helper functions defined inside the old room section
helpers = []
for m in re.finditer(r"\n  function (\w+)\(", old):
    st = m.start() + 1; depth = 0; k = old.index('{', st)
    for q in range(k, len(old)):
        if old[q] == '{': depth += 1
        elif old[q] == '}':
            depth -= 1
            if depth == 0: helpers.append(old[st:q + 1]); break
def ins_of(room, iid):
    a = old.index('L.%s = ' % room); b = old.find('\n  L.', a + 5); b = len(old) if b < 0 else b
    seg = old[a:b]; k = seg.index("ins: { id: '%s'" % iid); depth = 0; st = k + 5
    for q in range(st, len(seg)):
        if seg[q] == '{': depth += 1
        elif seg[q] == '}':
            depth -= 1
            if depth == 0: return 'ins: ' + seg[st:q + 1]
    raise SystemExit('ins not found ' + room + ' ' + iid)
art = open(H + 'art_rooms.js', encoding='utf-8').read()
art = re.sub(r"@@INS:(\w+):(\w+)@@", lambda m: ins_of(m.group(1), m.group(2)), art)
s = s[:i] + "  var L = {};\n" + ('\n'.join('  ' + h for h in helpers) + '\n' if helpers else '') + art + s[j:]
print('helpers kept:', [h.split('(')[0] for h in helpers])
rep("var R = L[k]; if (!R) return false; o = o || {}; var r = shell(g, R.sh);", "var R = L[k]; if (!R) return false; o = o || {}; dims(k); var r = k === 'dshut' ? shell(g, R.sh) : shell2(g, R.sh, k); /* MASA-REBUILD */")
rep("if (R.wall) R.wall(g, rng(R.sh.seed * 13), o);", "if (R.wall) R.wall(g, rng(R.sh.seed * 13), o); paintDoors(g, k);")
rep("function blocks(k) { var R = L[k]; if (!R) return null; var out = [];", "function blocks(k) { var R = L[k]; if (!R) return null; var out = []; dims(k);")
rep("var RW = 1600, RH = 1125, WALL = 340, SOUTH = 1062, INK = '#1d1a1c';", "var RW = 1600, RH = 1125, WALL = 340, SOUTH = 1062, INK = '#1d1a1c'; /* MASA-REBUILD: set per room by dims(k) */")
# ---------- MDEP wiring ----------
OLD13 = "['dyard', 'dclock', 'dbay', 'dcrate', 'dcold', 'dcage', 'dbike', 'dloft', 'dbreak', 'dtun', 'dman', 'dant', 'dshut']"
NEW8 = "['dyard', 'dclock', 'dbay', 'dcold', 'dbike', 'dloft', 'dant', 'dshut']"
rep("var FN = { dyard: 'depYard', dclock: 'depClock', dbay: 'depBay', dcrate: 'depCrates', dcold: 'depCold', dcage: 'depCage', dbike: 'depBikes',\n    dloft: 'depLoft', dbreak: 'depBreak', dtun: 'depTunnel', dman: 'depManifest', dant: 'depAntero', dshut: 'depShutter' };",
    "var FN = { dyard: 'depYard', dclock: 'depClock', dbay: 'depBay', dcold: 'depCold', dbike: 'depBikes', dloft: 'depLoft', dant: 'depAntero', dshut: 'depShutter' }; /* MASA-REBUILD: 8 rooms */")
rep("function walk(k, x, y) { var D = INT[C2R[k]]; if (!OPEN.some(", "function walk(k, x, y) { var D = INT[C2R[k]]; if (!(D.open || OPEN).some(")
rep("return [Math.min(1440, Math.max(160, cx)), Math.min(1020, f[1] + f[3] + 44), 3]; }", "var D0 = INT[C2R[k]] || {}; return [Math.min((D0.w || 1600) - 160, Math.max(160, cx)), Math.min((D0.h || 1125) - 105, f[1] + f[3] + 44), 3]; }")
rep("sid = 'md_i_' + k + '_' + it.ins.id,", "sid = it.a.sid || ('md_i_' + k + '_' + it.ins.id), /* MASA-REBUILD: a moved story object keeps its old id */")
# crew posts (after the seal) and off-duty men: re-homed into the 8 rooms
rep("    dbay: [[900, 860, 'can'], [520, 700, 'carry']],", "    dbay: [[880, 880, 'can'], [640, 640, 'carry']],")
rep("    dcrate: [[700, 640, 'cards'], [820, 640, 'cards']], /* one card-game sprite, two men (both are in the fight) */\n    dtun: [[620, 720, 'lean'], [930, 700, 'bento']],\n    dant: [[720, 690, 'carry'], [880, 690, 'can']]",
    "    dloft: [[400, 720, 'cards'], [520, 720, 'cards']] /* MASA-REBUILD: the crate-stack card game moved up to the dispatch loft; the anteroom pair went (the anteroom is the quiet room before Masa) */")
rep("    dcrate: [['c2_boso', 'Two of us, two of you. Fair\u2019s fair, schoolboy.'], ['aoi', 'Nothing about tonight is fair.']],\n    dtun: [['c2_boso', 'Nobody walks the spur at night. Nobody comes back up it either.'], ['ryo', 'Then we\u2019ll be the first.']],",
    "    dloft: [['c2_boso', 'Two of us, two of you. Fair\u2019s fair, schoolboy.'], ['aoi', 'Nothing about tonight is fair.']],")
rep("    dcrate: [['c2_boso', 'Your deal. ...Wait, whose turn was it?'], ['c2_boso', 'Two of hearts. Again. I\u2019ve been losing this hand for a year.']],\n    dtun: ['The spur\u2019s quiet now. I keep listening for it anyway.', 'Egg\u2019s still good. I forgot how good an egg is.'],",
    "    dloft: [['c2_boso', 'Your deal. ...Wait, whose turn was it?'], ['c2_boso', 'Two of hearts. Again. I\u2019ve been losing this hand for a year.']],")
i, j = between("  var OFF = {\n", "  var CREW = [], WF = 0;")
off = s[i:j]
def offline(room):
    m = re.search(r"\n    %s: (\[\[.*?\]\])(,\n|\n  \};)" % room, off, re.S); return m.group(1)
def move(lst, xy):
    out = lst
    for (a, b) in xy: out = out.replace(a, b, 1)
    return out
new_off = "  var OFF = { /* MASA-REBUILD: re-homed into the 8 rooms (the Parts cage, Break room and Manifest men went with their rooms) */\n"
new_off += "    dyard: " + move(offline('dyard'), [('[520, 718,', '[460, 560,'), ('[900, 800,', '[300, 860,')]) + ",\n"
new_off += "    dclock: " + move(offline('dclock'), [('[600, 900,', '[330, 480,'), ('[1100, 880,', '[880, 320,')]) + ",\n"
new_off += "    dcold: " + move(offline('dcold'), [('[700, 740,', '[720, 420,')]) + ",\n"
new_off += "    dbike: " + move(offline('dbike'), [('[560, 760,', '[700, 760,'), ('[900, 840,', '[1010, 790,')]) + ",\n"
new_off += "    dloft: " + move(offline('dloft'), [('[560, 870,', '[300, 760,')]) + "\n  };\n"
s = s[:i] + new_off + s[j:]
rep("var KEYS = P5.KEYS || " + OLD13 + ";", "var KEYS = P5.KEYS || " + NEW8 + ";")
# ---------- NSHIFT ----------
region('/* NSHIFT_BEGIN', '/* NSHIFT_END */')
rep("    dbay: [{ key: 'ns_bay_0', id: 'c2_boso', x: 940, y: 820, fa: L_, pose: 'phone' }, { key: 'ns_bay_1', id: 'c2_boso', x: 640, y: 600, fa: D_, pose: 'smoke' }],\n    dcrate: [{ key: 'ns_crate_0', id: 'c2_boso', x: 800, y: 470, fa: D_, pose: 'snack' }, { key: 'ns_crate_1', id: 'c2_boso', x: 820, y: 900, fa: U_, pose: 'music' }],\n    dbike: [{ key: 'ns_bike_0', id: 'c2_boso', x: 820, y: 700, fa: R_, pose: 'phone' }, { key: 'ns_bike_1', id: 'c2_boso', x: 1000, y: 470, fa: D_, pose: 'smoke' }]",
    "    dbay: [{ key: 'ns_bay_0', id: 'c2_boso', x: 900, y: 840, fa: L_, pose: 'phone' }, { key: 'ns_bay_1', id: 'c2_boso', x: 640, y: 600, fa: D_, pose: 'smoke' }, { key: 'ns_crate_0', id: 'c2_boso', x: 480, y: 640, fa: D_, pose: 'snack' }, { key: 'ns_crate_1', id: 'c2_boso', x: 760, y: 860, fa: U_, pose: 'music' }], /* MASA-REBUILD: the crate stacks are part of the Loading bay */\n    dbike: [{ key: 'ns_bike_0', id: 'c2_boso', x: 820, y: 700, fa: R_, pose: 'phone' }, { key: 'ns_bike_1', id: 'c2_boso', x: 640, y: 450, fa: D_, pose: 'smoke' }]")
rep("var KEYS_ = P5.KEYS || " + OLD13 + ";", "var KEYS_ = P5.KEYS || " + NEW8 + ";")
rep("  var DOORS = { s2_d_cold: { room: 'dcrate', key: 'cold',", "  var DOORS = { s2_d_cold: { room: 'dbay', key: 'cold',")
rep("    s2_d_ant: { room: 'dman', key: 'lift', line: T3(", "    s2_d_ant: { room: 'dloft', key: 'lift', line: T3(")
rep("  function doorBlock(a) { var d = DOORS[a];", "  NS.doorShut = function (a, k) { var d = DOORS[a]; if (!d || (k || room()) !== d.room || !live()) return false; if (d.key && haveKey(d.key)) return false; if (d.need && clStep() >= d.need) return false; return true; }; /* MASA-REBUILD: the door kit's lock look */\n  function doorBlock(a) { var d = DOORS[a];")
rep("ENDO = mkNpc('nq_depclk', 688, 636, D_, 'nsendo');", "ENDO = mkNpc('nq_depclk', 480, 376, D_, 'nsendo');")
rep("  function kenAt() { return [800, 575]; }", "  function kenAt() { return [330, 520]; }")
rep("  var UP = { dclock: 'dyard', dbay: 'dyard', dcrate: 'dbay', dcold: 'dcrate', dcage: 'dcold', dbike: 'dbay', dloft: 'dbike', dbreak: 'dloft', dtun: 'dbreak', dman: 'dtun', dant: 'dman', dshut: 'dant' };",
    "  var UP = { dclock: 'dyard', dbay: 'dyard', dcold: 'dbay', dbike: 'dbay', dloft: 'dbike', dant: 'dloft', dshut: 'dant' }; /* MASA-REBUILD */")
i, j = between("  var DOORAT = {", "\n")
s = s[:i] + "  var DOORAT = { 'dyard>dclock': [360, 294], 'dyard>dbay': [900, 294], 'dbay>dcold': [300, 294], 'dbay>dbike': [1236, 600], 'dbike>dloft': [700, 284], 'dloft>dant': [1108, 540], 'dant>dshut': [420, 274] };" + s[j:]
rep("  var SPOTID = { dclock: ['s2_depot_shop', 'Endo', [688, 815]], dcold: ['ns_kenta', 'Kenta', [800, 645]], dyard: [null, 'Yard', [800, 940]], dloft: ['md_i_dloft_radio', 'Dispatch radio', [260, 830]], dant: ['md_i_dant_hooks', 'Lifting chain', [1180, 990]] };",
    "  var SPOTID = { dclock: ['s2_depot_shop', 'Endo', [480, 512]], dcold: ['ns_kenta', 'Kenta', [330, 590]], dyard: [null, 'Yard', [672, 820]], dloft: ['md_i_dloft_radio', 'Dispatch radio', [270, 554]], dant: ['md_i_dant_hooks', 'Lifting chain', [360, 580]] };")
rep("var RUNROOMS = { dcrate: 0, dbike: 1, dloft: 2 };", "var RUNROOMS = { dbay: 0, dbike: 1, dloft: 2 };")
rep("  var NAMES_ = { dbay: 'the loading bay', dcrate: 'the crate stacks', dbike: 'the bike bay', dclock: 'the time clock', dcold: 'the cold store', dcage: 'the parts cage', dloft: 'the loft', dbreak: 'the break room', dtun: 'the spur', dman: 'the manifest office', dant: 'the lift' };",
    "  var NAMES_ = { dbay: 'the loading bay', dbike: 'the bike bay', dclock: 'the time clock', dcold: 'the cold store', dloft: 'the loft', dant: 'the lift' };")
rep("{ k: 'spur', room: 'dtun', yen: 15,", "{ k: 'spur', room: 'dloft', yen: 15,")
rep("dclock: [{ id: 'ns_board', r: [1110, 300, 1390, 470], at: [1250, 800], face: 3, lab: 'Board' }],", "dclock: [{ id: 'ns_board', r: [780, 236, 1020, 330], at: [900, 380], face: 3, lab: 'Board' }, { id: 'ns_break_heal', r: [900, 590, 1020, 700], at: [960, 736], face: 3, lab: 'Rest' }],")
rep("    dbreak: [{ id: 'ns_break_heal', r: [930, 470, 1070, 630], at: [1000, 690], face: 3, lab: 'Rest' }], dtun: [{ id: 'ns_tunnel', r: [720, 330, 880, 480], at: [800, 560], face: 3, lab: 'Hatch' }] };",
    "    dloft: [{ id: 'ns_tunnel', r: [930, 710, 1070, 820], at: [1000, 690], face: 0, lab: 'Hatch' }] }; /* MASA-REBUILD: the kettle and rest moved into the Time clock room, the spur hatch into the dispatch loft */")
rep("  NS.SEATS = [[210, 730], [330, 730], [470, 730]];", "  NS.SEATS = [[200, 720], [300, 720], [400, 720]]; /* MASA-REBUILD: Time clock room */")
rep("if (k === 'dclock') BP.board = prop('nsBoard', 1250, 470, 300, 150, pBoard);", "if (k === 'dclock') BP.board = prop('nsBoard', 900, 330, 240, 120, pBoard);")
rep("if (k === 'dbreak') { BP.kettle = prop('nsKettle', 1000, 640, 120, 120, pKettle);", "if (k === 'dclock') { BP.kettle = prop('nsKettle', 960, 700, 120, 120, pKettle);")
rep("if (k === 'dtun') BP.hatch = prop('nsHatch', 800, 480, 140, 130, pHatch);", "if (k === 'dloft') BP.hatch = prop('nsHatch', 1000, 820, 140, 110, pHatch);")
rep("backGo2('dtun', [800, 600, 0]);", "backGo2('dloft', [1000, 650, 0]);")
# ---------- DEP356 ----------
region('/* @@FFF_DEP356_BEGIN */', '/* @@FFF_DEP356_END */')
rep("  var KEYS = " + OLD13 + ";\n  function dv(k) { try { ev('world:dep356:' + k);", "  var KEYS = " + NEW8 + "; /* MASA-REBUILD */\n  function dv(k) { try { ev('world:dep356:' + k);")
rep("  var PL = { dshut: [2, 0], dtun: [0, 1], dman: [1, 1], dant: [2, 1], dbreak: [0, 2], dloft: [1, 2], dcold: [3, 2], dcage: [4, 2], dbike: [1, 3], dbay: [2, 3], dcrate: [3, 3], dyard: [2, 4], dclock: [3, 4] };",
    "  var PL = { dshut: [3, 0], dcold: [1, 1], dloft: [2, 1], dant: [3, 1], dclock: [0, 2], dbay: [1, 2], dbike: [2, 2], dyard: [1, 3] }; /* MASA-REBUILD */")
i, j = between("  var SHORT = { dyard: 'Yard gate'", "\n")
s = s[:i] + "  var SHORT = { dyard: 'Yard gate', dclock: 'Time clock', dbay: 'Loading bay', dcold: 'Cold store', dbike: 'Bike bay', dloft: 'Dispatch loft', dant: 'Lift ante', dshut: 'Lift shutter' };" + s[j:]
i, j = between("  var LINKS = [['dyard', 'dclock']", "\n")
s = s[:i] + "  var LINKS = [['dyard', 'dclock'], ['dyard', 'dbay'], ['dclock', 'dbay'], ['dbay', 'dcold'], ['dbay', 'dbike'], ['dbike', 'dloft'], ['dloft', 'dant'], ['dant', 'dshut']];" + s[j:]
rep("  var SAFE = { dbreak: 1 };", "  var SAFE = { dclock: 1 }; /* MASA-REBUILD: the Time clock room is the safe room */")
rep('viewBox="-0.12 -0.12 5.16 4.1"', 'viewBox="-0.12 -0.12 4.16 3.3"')
rep("var dx = c[0] + s.at[0] / 1600 * w, dy = c[1] + Math.min(1, s.at[1] / 1125) * hh;", "var dx = c[0] + s.at[0] / (D.w || 1600) * w, dy = c[1] + Math.min(1, s.at[1] / (D.h || 1125)) * hh;")
rep("yx = c[0] + Math.max(0, Math.min(1, W.ryo.x / 1600)) * (c[2] - c[0]), yy = c[1] + Math.max(0, Math.min(1, W.ryo.y / 1125)) * (c[3] - c[1]);", "DC = INT['c2_nq_' + cur] || {}, yx = c[0] + Math.max(0, Math.min(1, W.ryo.x / (DC.w || 1600))) * (c[2] - c[0]), yy = c[1] + Math.max(0, Math.min(1, W.ryo.y / (DC.h || 1125))) * (c[3] - c[1]);")
i, j = between("  var LAYOUT = DP.LAYOUT = {", "\n")
s = s[:i] + "  var LAYOUT = DP.LAYOUT = { dyard: [['R', 560, 600], ['L', 1020, 520]], dbay: [['L', 620, 380], ['M', 880, 560]], dbike: [['M', 600, 540], ['R', 440, 800]], dloft: [['R', 900, 480], ['L', 300, 720]] }; /* MASA-REBUILD (Erik t4445u): 8 men in 4 pairs, every one ambushable; nobody near a landing door */" + s[j:]
rep("  var AVOID = { dbay: [[890, 400]], dant: [[565, 430]], dtun: [[435, 470]] };", "  var AVOID = { dbay: [[940, 300]], dant: [[760, 280]], dloft: [[130, 300]] };")
rep("  var KEYROOM = { dcrate: 'cold', dbay: 'loft' }; DP.KEYROOM = KEYROOM;", "  var KEYROOM = { dbay: 'cold' }; DP.KEYROOM = KEYROOM; /* MASA-REBUILD: the first Loading-bay man down carries the cold-store key, the second the loft key */")
rep("    s2_d_cold: { room: 'dcrate', key: 'cold', line: [['ryo', 'Padlocked.'],", "    s2_d_cold: { room: 'dbay', key: 'cold', line: [['ryo', 'Padlocked.'],")
rep("    s2_d_ant: { room: 'dman', key: 'lift', line: [['ryo', 'Lift gate. Locked.'],", "    s2_d_ant: { room: 'dloft', key: 'lift', line: [['ryo', 'Lift gate. Locked.'],")
rep("  var HIRO = [900, 760];", "  var HIRO = [950, 690];")
rep("    if (k === 'dbreak') o.push({ id: 'dp_rest', r: [150, 760, 420, 950], at: [470, 880], face: 2, lab: 'Rest' });", "    if (k === 'dclock') o.push({ id: 'dp_rest', r: [690, 560, 940, 700], at: [815, 738], face: 3, lab: 'Rest' });")
rep("o.push({ id: 'dp_yrest', r: [300, 900, 450, 1000], at: [375, 1036], face: 0, lab: 'Rest' });", "o.push({ id: 'dp_yrest', r: [890, 800, 1090, 890], at: [990, 912], face: 3, lab: 'Rest' });")
rep("    if (k === 'dcage' && on() && !s.rescued) o.push({ id: 'dp_hiro',", "    if (k === 'dbike' && on() && !s.rescued) o.push({ id: 'dp_hiro',")
rep("    if (k === 'dtun') o.push({ id: 'dp_power', r: [370, 250, 500, 440], at: [435, 470], face: 3,", "    if (k === 'dloft') o.push({ id: 'dp_power', r: [70, 110, 190, 262], at: [130, 300], face: 3,")
rep("    if (k === 'dbay' && s.power) o.push({ id: 'dp_lift', r: [760, 88, 1020, 375], at: [890, 400], face: 3,", "    if (k === 'dbay' && s.power) o.push({ id: 'dp_lift', r: [870, 90, 1010, 282], at: [940, 300], face: 3,")
rep("    if (k === 'dant' && s.power) o.push({ id: 'dp_lift', r: [500, 88, 630, 400], at: [565, 430], face: 3,", "    if (k === 'dant' && s.power) o.push({ id: 'dp_lift', r: [690, 70, 830, 262], at: [760, 280], face: 3,")
rep("    if (k === 'dant') D.spots.forEach(function (q) { if (q.id === 's2_d_shut') q.r = ST().power ? [640, 88, 1100, 400] : [500, 88, 1100, 400]; });\n", "")
rep("    if (k === 'dcage' && on() && !ST().rescued) hiroNpc();", "    if (k === 'dbike' && on() && !ST().rescued) hiroNpc();")
rep("if (k === 'dbreak' && !ST().safeTip)", "if (k === 'dclock' && !ST().safeTip)")
rep("<p>The Break room is a <b>safe room</b>", "<p>The Time clock room is a <b>safe room</b>")
rep("var r = sp0(k, n + (k === 'dcage' ? 2 : 0)); if (k === 'dcage') r = r.filter(", "var r = sp0(k, n + (k === 'dbike' ? 2 : 0)); if (k === 'dbike') r = r.filter(")
rep("Object.keys(DP.KEYROOM).forEach(function (k) { var key = DP.KEYROOM[k]; if (!haveKey(key) && DP.downIn(k) > 0) giveKey(key, k === 'dcrate' ? 'off a Crate-stack Rider' : 'off a Loading-bay Rider'); }); }",
    "var dn = DP.downIn('dbay'); if (dn > 0 && !haveKey('cold')) giveKey('cold', 'off a Loading-bay Rider'); if (dn > 1 && !haveKey('loft')) giveKey('loft', 'off a Loading-bay Rider'); }")
rep("f.key.indexOf('dp356_dcage_') === 0", "f.key.indexOf('dp356_dbike_') === 0")
rep("moveRoom('dant', [565, 520, 0], 'up');", "moveRoom('dant', [760, 340, 0], 'up');")
rep("moveRoom('dbay', [890, 520, 0], 'down');", "moveRoom('dbay', [940, 360, 0], 'down');")
# DHELD, LIFT, lists
rep("  var DEP = { dyard: 1, dclock: 1, dbay: 1, dcrate: 1, dcold: 1, dcage: 1, dbike: 1, dloft: 1, dbreak: 1, dtun: 1, dman: 1, dant: 1, dshut: 1 }, OPEN = { dyard: 1, dclock: 1 };",
    "  var DEP = { dyard: 1, dclock: 1, dbay: 1, dcold: 1, dbike: 1, dloft: 1, dant: 1, dshut: 1 }, OPEN = { dyard: 1, dclock: 1 }; /* MASA-REBUILD */")
rep("  var DOCK = { dyard: 'the yard', dbay: 'the loading bay', dcrate: 'the crate stacks', dbike: 'the bike bay' };", "  var DOCK = { dyard: 'the yard', dbay: 'the loading bay', dbike: 'the bike bay' };")
i, j = between("  var BRK = { room: 'dbike', r: [1080, 196, 1180, 345]", ";")
s = s[:i] + "  var BRK = { room: 'dbike', r: [980, 110, 1070, 262], at: [1025, 290], face: 3, box: [990, 110, 72, 104] }" + s[j:]
region()
rep("depot: ['depot', 'dyard', 'dclock', 'dbay', 'dcrate', 'dcold', 'dcage', 'dbike', 'dloft', 'dbreak', 'dtun', 'dman', 'dant', 'dshut']", "depot: ['depot', 'dyard', 'dclock', 'dbay', 'dcold', 'dbike', 'dloft', 'dant', 'dshut']")
rep("depot: 1, dyard: 1, dclock: 1, dbay: 1, dcrate: 1, dcold: 1, dcage: 1, dbike: 1, dloft: 1, dbreak: 1, dtun: 1, dman: 1, dant: 1, dshut: 1,", "depot: 1, dyard: 1, dclock: 1, dbay: 1, dcold: 1, dbike: 1, dloft: 1, dant: 1, dshut: 1,")
# S2P5 clerk (after the seal) behind the new counter
region('/* S2P5_BEGIN', '/* S2P5_END */')
rep("  var CLK_AT = [688, 636];", "  var CLK_AT = [480, 376]; /* MASA-REBUILD: behind the Time clock window counter (its painted top starts at y 396) */")
# CODEX2 place row: the 8 rebuilt rooms (raw text: this row keeps its literal typographic quotes)
_o = "rooms: ['c2_depot', 'c2_nq_dyard', 'c2_nq_dclock', 'c2_nq_dbay', 'c2_nq_dcrate', 'c2_nq_dcold', 'c2_nq_dcage', 'c2_nq_dbike', 'c2_nq_dloft', 'c2_nq_dbreak', 'c2_nq_dtun', 'c2_nq_dman', 'c2_nq_dant', 'c2_nq_dshut'], role: 'Masa’s base', blurb: 'Night freight under the canal: a yard, loading bays, a cold store, a break room that is safe to rest in, and a lift down.'"
_n = "rooms: ['c2_depot', 'c2_nq_dyard', 'c2_nq_dclock', 'c2_nq_dbay', 'c2_nq_dcold', 'c2_nq_dbike', 'c2_nq_dloft', 'c2_nq_dant', 'c2_nq_dshut'], role: 'Masa’s base', blurb: 'Night freight under the canal: a yard, a loading bay, a cold store, a time-clock room that is safe to rest in, and the freight lift.'"
assert s.count(_o) == 1, 'codex row'
s = s.replace(_o, _n)
region()
# the Time clock vending machine (moved from the old break room) at a believable height: 120 instead of 180 (added_props cap 1.6x Ryo)
rep("function vending(g, x, y, lit) { box3(", "function vending(g, x, y, lit, H) { if (H && H !== 180) { g.save(); g.translate(0, y + 60); g.scale(1, H / 180); g.translate(0, -(y + 60)); vending(g, x, y, lit); g.restore(); return; } box3(")
rep("vending: function (g, a) { vending(g, a.x, a.y, true); }", "vending: function (g, a) { vending(g, a.x, a.y, true, a.H); }")
# DHELD fight-damage decals and the holder's CREW ONLY sign, re-homed inside the smaller rooms (they sat over the yard exit, Masa's desk and off the Time clock floor)
rep("decal('dhSkid', 820, 760, 360, 100, 40, pSkid); decal('dhCrate', 600, 925, 190, 90, 41, pCrate); if (o) decal('dhSign', 1270, 196, 130, 54, 120, pSign(o));",
    "decal('dhSkid', 860, 500, 360, 100, 40, pSkid); decal('dhCrate', 360, 860, 190, 90, 41, pCrate); if (o) decal('dhSign', 1120, 150, 130, 54, 120, pSign(o));")
rep("decal('dhCards', 960, 760, 240, 120, 40, pCards); decal('dhCards2', 380, 820, 180, 90, 40, pCards);",
    "decal('dhCards', 470, 500, 200, 90, 40, pCards); decal('dhCards2', 190, 690, 180, 60, 40, pCards);")
region()
# POLISH (Ernest via review): lines whose place no longer exists point at the rebuilt rooms; only the place words change
for _o, _n, _c in [
    ("Whoever deals in the crate stacks carries the key.", "Whoever deals by the bay crates carries the key.", 1),
    ("The men in the crate stacks must have the key.", "The men by the bay crates must have the key.", 1),
    ("giveKey('cold', 'off the crate-stack man')", "giveKey('cold', 'off the man by the bay crates')", 1),
    ("The crate-stack men have the padlock key.", "The men by the bay crates have the padlock key.", 2),
    ("Padlock key: the crate-stack men.", "Padlock key: the men by the bay crates.", 1),
    ("The window in the first corridor off the yard.", "The window in the first room off the yard.", 1),
    ("Cold-store key off a crate-stack man.", "Cold-store key off a man by the bay crates.", 1),
    ("Lift key under the logbook in the manifest office.", "Lift key under the logbook in the Dispatch office.", 1),
    ("Kettle\\u2019s in the break room.", "Kettle\\u2019s in the time clock room.", 1),
    ("['ryo', 'And the break room?']", "['ryo', 'And the time clock room?']", 1),
    ("One of the Riders in the crate stacks has the key.", "One of the Riders by the bay crates has the key.", 1),
    ("And the breaker in the Tunnel spur, throw it", "And the breaker in the Dispatch office, throw it", 1),
    ("so do the depot break room and the izakaya.", "so do the depot time clock room and the izakaya.", 1),
    ("name: 'Depot break room', role: 'Tip', blurb: 'The depot break room is a safe room.", "name: 'Depot time clock room', role: 'Tip', blurb: 'The depot Time clock room is a safe room.", 1),
    ("hint: 'Find the depot break room.'", "hint: 'Find the depot Time clock room.'", 1)]:
    rep(_o, _n, _c)
# loader build: Adult (builds.json), not Heavy
region()
rep('c2_rider_loader:["Heavy",0.863]', 'c2_rider_loader:0.863')
# the new block after DEP356
rep("/* @@FFF_DEP356_END */", "/* @@FFF_DEP356_END */\n" + open(H + 'masa2_block.js', encoding='utf-8').read().rstrip('\n'))
open(P, 'w', encoding='utf-8').write(s)
print('applied')
