#!/usr/bin/env python3
"""Splice tools/laundry/ln_module.js into index.html after C2BG_END (idempotent) and apply the small source edits."""
import re, sys
from pathlib import Path
wt = Path(__file__).resolve().parents[2]
p = wt / 'index.html'
src = p.read_text(encoding='utf-8')
mod = (wt / 'tools/laundry/ln_module.js').read_text(encoding='utf-8').rstrip('\n') + '\n'
if '/* LAUNDRY_BEGIN' in src:
    src = re.sub(r'/\* LAUNDRY_BEGIN.*?/\* LAUNDRY_END \*/\n', lambda m: mod, src, count=1, flags=re.S)
else:
    k = src.index('/* C2BG_END */\n') + len('/* C2BG_END */\n')
    src = src[:k] + mod + src[k:]
edits = [
  ("  /* West Street: Rei (npc_stall) at [1680, 2540] after Hold the West Street (vend_x2st). She keeps her coat line as talk, no shop and no yankii stock. Those looks are sold only at the Neon Game Center prize counter, for tokens, and only once that floor is open. */",
   "  /* Rei (npc_stall) works the Coin Laundry counter now (FFF_LN, room c2_nq_laundry); she is not on West Street (at: null, so c2PopC never spawns her outside). yk_west stays as an empty talk-only record: no shop and no yankii stock. Those looks are sold only at the Neon Game Center prize counter, for tokens, and only once that floor is open. */"),
  ("SHOPS.yk_west = { n: 'West Street Stall', who: 'npc_stall', at: [1680, 2540],", "SHOPS.yk_west = { n: 'West Street Stall', who: 'npc_stall', at: null, was: [1680, 2540],"),
  ("toast('West Street: Rei is at her stall.');", "toast('West Street is quiet again.');"),
  ("scene(null, L, function () { c2lMapTalk(function () { scene(null, c2lStreetTalk(), function () { c2lOpenSplit(); W.dlg = false; }); }); });",
   "scene(null, L, function () { c2lMapTalk(function () { var lnP = (window.FFF_LN && FFF_LN.parting) ? FFF_LN.parting() : []; /* v6568-laundry: Genji's parting line as they leave */ scene(null, c2lStreetTalk().concat(lnP), function () { try { if (lnP.length && window.FFF_LN) FFF_LN.afterParting(); } catch (eLn) {} c2lOpenSplit(); W.dlg = false; }); }); });"),
]
for a, b in edits:
    if b in src: continue
    n = src.count(a)
    if n != 1: sys.exit(f'edit anchor count {n}: {a[:80]}')
    src = src.replace(a, b)
p.write_text(src, encoding='utf-8')
print('spliced', len(mod), 'bytes')
