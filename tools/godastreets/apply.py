#!/usr/bin/env python3
"""goda-arc: inject tools/godastreets (gs.js + streets.js + twists.js + code-painted art + one copy of the Wagashi street engine as a factory, with the
masa-streets MS_HOOK edits applied IN MEMORY by hook_mem.py; ws.js is never edited here) into index.html right after /* MS_END */ if Masa's streets are
present, else after /* WST_END */. Also patches the Nails questline (FFF_NQ) so Gōda's town-map crews / beats stand down on the Nails run. Idempotent.
Run tools/wagastealth/apply.py first."""
import pathlib, json, base64, sys
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'; here = root / 'tools/godastreets'; wsd = root / 'tools/wagastealth'
sys.path.insert(0, str(here)); import hook_mem
eng = (wsd / 'ws.js').read_text()
eng, nh, miss = hook_mem.hook(eng)
GS_HOOKS = [  # goda-arc's own in-memory engine edits (marker GS_HOOK)
  ("if (!e.wsAlert || typeof e.wsAlert !== 'object') e.wsAlert = { n: 0, st: {}, shown: 0 }; return e.wsAlert; }",
   "var AK = (DEF && DEF.alertKey) || 'wsAlert'; /* GS_HOOK: Gōda's streets keep their own Alert */ if (!e[AK] || typeof e[AK] !== 'object') e[AK] = { n: 0, st: {}, shown: 0 }; return e[AK]; }"),
  # Erik/parent (Dec 6): a spotted fight is the spotter + his nearest zone-mates up to 3, at normal strength (no overpower, no second wave)
  ("    else { scoutGo('alarm'); grp = pull(f); }",
   "    else { scoutGo('alarm'); grp = (DEF && DEF.caughtN) ? [f].concat(mates(f, DEF.caughtN - 1)) : pull(f); } /* GS_HOOK: caught = spotter + zone-mates */"),
  ("    overpower(ctx, ids); var nx = reinf(grp); W.wsOP = 1;",
   "    var nx = []; if (DEF && DEF.caughtN) { ctx.wsNorm = 1; } else { overpower(ctx, ids); nx = reinf(grp); W.wsOP = 1; } /* GS_HOOK: normal strength */"),
  # the 3-enemy cap: Gōda's streets never add Alert extras to the posted crew
  ("      var ex = alertExtra();", "      var ex = (DEF && DEF.noExtra) ? 0 : alertExtra(); /* GS_HOOK: 3-man cap */"),
  # a street can play a short dialog scene (with portraits) after the last man is down, before the takeover finale
  ("  function finale() { var s = ST(), rt = route(), A = rt.attacker; if (s.st === 'done' || s.fin) return; s.fin = 1;",
   "  function finale() { var s = ST(), rt = route(), A = rt.attacker; if (s.st === 'done' || s.fin) return; if (DEF && DEF.preFinale && !s.pre) { s.pre = 1; sv(); if (DEF.preFinale(function () { finale(); })) return; } /* GS_HOOK: pre-finale scene */ s.fin = 1;"),
]
for a, b in GS_HOOKS:
    if b in eng: continue
    assert eng.count(a) == 1, ('GS_HOOK', a[:60], eng.count(a)); eng = eng.replace(a, b)
eng = eng.replace('  /*@ART@*/\n', (wsd / 'art.js').read_text()).replace('  /*@BT@*/\n', (wsd / 'bt.js').read_text())
factory = 'function (__MSDEF) {\n' + eng + '\n}'
ART = {}
g = here / 'gen'
for st in ('udon', 'west', 'hotel', 'wall', 'bath'):
    if not (g / (st + '_night.webp')).exists(): continue
    d = {}
    for k in ('night', 'red', 'bt'):
        f = g / ('%s_%s.webp' % (st, k))
        if f.exists(): d[k] = 'data:image/webp;base64,' + base64.b64encode(f.read_bytes()).decode()
    m = g / (st + '_meta.json')
    if m.exists(): d['wave'] = json.loads(m.read_text()).get('wave', [])
    ART[st] = d
js = (here / 'gs.js').read_text()
js = js.replace('/*@GSART@*/null', json.dumps(ART, separators=(',', ':'))).replace('/*@ENGINE@*/null', factory)
js = js.replace('  /*@TWISTS@*/\n', (here / 'twists.js').read_text()).replace('  /*@STREETS@*/\n', (here / 'streets.js').read_text())
B, E = '/* GS_BEGIN */\n', '/* GS_END */\n'
s = idx.read_text()
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
G = "(root.FFF_GS && FFF_GS.live && nailsRun())"
PATCHES = [
  # no town-map crews for Gōda's streets on the Nails run (they are stealth street maps now)
  ("  function CRW() { var L = [];\n", "  function CRW() { var L = []; if " + G + " return L; /* GS */\n", 1),
  # the proximity beats (Udon lookout, the west-street clash, the door man) belong to the street maps on the Nails run
  ("    if (UDB && udonStandTick()) return;\n", "    if (UDB && udonStandTick()) return;\n    if " + G + " return; /* GS: Gōda's streets own these beats */\n", 1),
  # the hotel-door guests only stand there for the old Cold Water crews
  ("if (qOn('cold')) HOTEL.forEach(function (p, i) { if (NPC.guests", "if (qOn('cold') && !" + G + ") HOTEL.forEach(function (p, i) { if (NPC.guests", 1),
  # Wet Paint opens only once BOTH West Side Street and Hotel Row are taken (the chain repair used to open it after Cold Water alone)
  ("if (qDone('cold')) { w.hotel = 1; ginko('Q3', 'drugstore'); if (!qOn('paint') && !qDone('paint'))", "if (qDone('cold')) { w.hotel = 1; ginko('Q3', 'drugstore'); if (!qOn('paint') && !qDone('paint') && (qDone('west') || !" + G + "))", 1),
  # the old chain repair re-opens West Street after the udon beat; on the GS run the street maps open it
  ("if (n.udon && (n.udonFin || (n.udonTry | 0) >= 3) && !qOn('west') && !qDone('west')) {", "if (n.udon && (n.udonFin || (n.udonTry | 0) >= 3) && !qOn('west') && !qDone('west') && !(" + G + " && !(FFF_GS.took && FFF_GS.took('ud')))) {", 1),
  # turned townsfolk near an open Gōda street gate stay quiet (the street map is the fight there)
  ("    if (busy() || performance.now() < NT.cool) return;\n    var ids = Object.keys(NT.L);", "    if (busy() || performance.now() < NT.cool) return;\n    if (root.FFF_GS && FFF_GS.nearGate && FFF_GS.nearGate(r.x, r.y)) return; /* GS */\n    var ids = Object.keys(NT.L);", 1),
]
for a, b, n in PATCHES:
    if b in s: continue
    c = s.count(a)
    assert c == n, (a[:60], c)
    s = s.replace(a, b)
m = '/* MS_END */\n' if '/* MS_END */\n' in s else '/* WST_END */\n'
i = s.index(m) + len(m)
s = s[:i] + B + js + ('\n' if not js.endswith('\n') else '') + E + s[i:]
idx.write_text(s)
print('gs injected', len(js), 'after', m.strip(), 'streets', list(ART), 'hooks', nh, 'skipped', len(miss))
