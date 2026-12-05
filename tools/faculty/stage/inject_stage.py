#!/usr/bin/env python3
"""faculty-stage: splice tools/faculty/stage/faculty_stage.js into index.html (FFF_C2BT module, just before the ground-lines comment) and hook btRoomOf
for the Staff Room annex (dg:'staff'). Idempotent: re-running replaces the block between FACSTAGE_BEGIN/END and leaves the hook alone.
Usage (repo root): python3 tools/faculty/stage/inject_stage.py"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parents[3]; ix = root / 'index.html'
t = ix.read_text(encoding='utf-8'); js = (root / 'tools/faculty/stage/faculty_stage.js').read_text(encoding='utf-8').rstrip('\n') + '\n'
if 'FACSTAGE_BEGIN' in t:
    t = re.sub(r'/\* FACSTAGE_BEGIN.*?/\* FACSTAGE_END \*/\n', lambda m: js, t, count=1, flags=re.S)
else:
    anchor = '/* v6.5.64 ground lines: how far (CSS px)'
    assert t.count(anchor) == 1; t = t.replace(anchor, js + anchor, 1)
hook_old = "      if (dg === 'c2') return (root.FFF_C2BT && FFF_C2BT.room(story)) || '0';\n"
hook_new = hook_old + "      if (dg === 'staff' && root.FFF_C2BT && FFF_C2BT.has('fac_staff')) return 'fac_staff'; /* faculty-stage: every fight in the Staff Room annex (staff, principal, entrance, print room) */\n"
if 'fac_staff' not in t.split('function btRoomOf')[1][:1500]:
    assert t.count(hook_old) == 1; t = t.replace(hook_old, hook_new, 1)
ix.write_text(t, encoding='utf-8'); print('injected', len(js), 'bytes')
