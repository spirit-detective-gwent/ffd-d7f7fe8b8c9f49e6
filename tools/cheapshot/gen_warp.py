#!/usr/bin/env python3
"""gen_warp.py: csc_warp.js from the drop-in (/workspace/cheapshot-cue/warp_steady/dropin_steady.js) with only steady05 kept in WARPS."""
import json, re
from pathlib import Path
src = Path('/workspace/cheapshot-cue/warp_steady/dropin_steady.js').read_text(encoding='utf-8'); out = []
for ln in src.split('\n'):
    if ln.startswith('var WARPS = '):
        arr = json.loads(ln[len('var WARPS = '):].rstrip().rstrip(';')); arr = [s for s in arr if s['id'] == 'steady05']; assert len(arr) == 1
        ln = 'var WARPS = ' + json.dumps(arr[0] and arr, separators=(',', ':')) + ';'
    out.append(ln)
s = '\n'.join(out); s = s.replace("CSC.warpId || 'steady01'", "CSC.warpId || 'steady05'")
Path(__file__).resolve().parent.joinpath('csc_warp.js').write_text('/* @@CSCW (Ernest, Dec 15 2026): the Cheap Shot window\'s steady phaser, steady05 "Dark Twin Phasers" (cue work: /workspace/cheapshot-cue/warp_steady, drop-in + CUE_PARAMS.md "Steady phaser"). */\n' + s.rstrip() + '\n', encoding='utf-8'); print('csc_warp.js', len(s))
