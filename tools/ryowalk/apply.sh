#!/bin/bash
# ryo-walk (Erik t3898u, Dec 7 2026): rebake Ryo's walk / jog / carry / hcarry / rdy (+ _cap) sheets for the school uniform and all 13 outfits with
# the longer legs and the new front / back walk (tools/ryoaoi/ra.js ryoWalkFront2, bake.html LEGX), stage them into world/, move the worn-gear
# overlays + LAMP_EAR with the new head / hips (govshift.py) and bump the uniform sheets' cache key (?v=ra2 -> ?v=rw1). Idempotent from origin/main art.
# usage: tools/ryowalk/apply.sh [tree]     (needs /workspace/pwenv; one headless Chromium)
set -e
T=$(cd "${1:-$(dirname "$0")/../..}" && pwd); H=$(cd "$(dirname "$0")" && pwd); TMP=$(mktemp -d)
mkdir -p "$TMP/old" "$TMP/bake"
for f in ryo_walk ryo_jog ryo_rdy gov_{phones,lampglass,ofuda,spork}_ryo_{walk,jog,rdy}; do git -C "$T" show "${BASE:-origin/main}:world/$f.webp" > "$TMP/old/$f.webp" 2>/dev/null || rm -f "$TMP/old/$f.webp"; done
(cd "$T/tools" && /workspace/pwenv/bin/python3 ryoaoi/bake.py "$TMP/bake" who=ryo of=all jobs=walk,walk_cap,jog,jog_cap,carry,hcarry,rdy,rdy_cap foottrim=${FOOT_TRIM:-0.2} sway=${SWAY:-1} sidewalk=${SIDEWALK:-1} serious=${SERIOUS:-1} | tail -1)
cp "$TMP"/bake/*.webp "$T/world/"
git -C "$T" show "${BASE:-origin/main}:index.html" | python3 -c "import sys,re; s=sys.stdin.read(); m=re.search(r'var LAMP_EAR = \{.*?\};', s); open('$TMP/lamp.txt','w').write(m.group(0))"
python3 - "$T" "$TMP/lamp.txt" <<'PY'
import sys, re
T, L = sys.argv[1:3]; p = T + '/index.html'; s = open(p).read(); old = open(L).read()
s = re.sub(r'var LAMP_EAR = \{.*?\};', lambda m: old, s, count=1)  # start LAMP_EAR from main so a rerun does not move it twice
for k in ['ryo_walk', 'ryo_walk_cap', 'ryo_jog', 'ryo_jog_cap', 'ryo_rdy', 'ryo_rdy_cap'] + ['gov_%s_ryo_%s' % (i, j) for i in ('phones', 'lampglass', 'ofuda', 'spork') for j in ('walk', 'jog', 'rdy')]:
    s = s.replace('"%s":"world/%s.webp?v=ra2"' % (k, k), '"%s":"world/%s.webp?v=rw1"' % (k, k))
open(p, 'w').write(s)
PY
python3 "$H/govshift.py" "$TMP/old" "$T"
rm -rf "$TMP"; echo "ryo-walk applied to $T"
