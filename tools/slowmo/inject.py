#!/usr/bin/env python3
"""inject FFF_SM (v6.5.68 overkill slow-mo + last-kill ending + result overlay) into index.html.
Re-runnable: the JS / CSS live between @@FFF_SM markers; the three one-line hooks carry their own marker and are skipped once in."""
import sys
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
js = open('tools/slowmo/sm.js', encoding='utf-8').read().rstrip('\n')
css = open('tools/slowmo/sm.css', encoding='utf-8').read().rstrip('\n')
h = open(p, encoding='utf-8').read()
def put(h, A, B, body, anchor, before=True):
    if A in h:
        i = h.index(A); j = h.index(B, i) + len(B); return h[:i] + A + body + B + h[j:]
    assert h.count(anchor) == 1, ('anchor', anchor[:60], h.count(anchor))
    k = h.index(anchor) if before else h.index(anchor) + len(anchor)
    return h[:k] + A + body + B + h[k:]
h = put(h, '/* @@FFF_SM_BEGIN */\n', '\n/* @@FFF_SM_END */\n', js, 'root.FFF_UI = { holdShow: holdShow,')
h = put(h, '/* @@FFF_SM_CSS_BEGIN */\n', '\n/* @@FFF_SM_CSS_END */\n', css, '</style>\n</head>')
HOOK = "  try { if (root.FFF_SM && root.FFF_SM.vc) root.FFF_SM.vc({ steps: steps, P: P, R: R, k: k, W8: W8, gr: gr, vmus: vmus, reveal: reveal, spot: spot, me: me, duoShow: duoShow }); } catch (eSM) { ev('sm:vc:err'); } /* @@FFF_SM_VC */\n"
ANC = "  var i = -1, cur = null, fin = null, running = false, lt = null;\n  var V = VC = {"
if '/* @@FFF_SM_VC */' not in h:
    assert h.count(ANC) == 1, 'vc anchor'; h = h.replace(ANC, HOOK + ANC)
OLD = "if (VC === V && !V.music && !V.left && R.classList.contains('on') && !(ST.story && ST.story.tut))"
NEW = "if (VC === V && !V.music && !V.left && (R.classList.contains('on') || P.classList.contains('on')) /* @@FFF_SM_VMUS: the grade's music call was a no-op (the result screen is not on yet) */ && !(ST.story && ST.story.tut))"
if '@@FFF_SM_VMUS' not in h:
    assert h.count(OLD) == 1, 'vmus'; h = h.replace(OLD, NEW)
KOLD = "'.hswap button', "
KNEW = "'.hswap button', '#smRes.on:not(.out) .smr-go' /* @@FFF_SM_KEY: keyboard / pad Continue on the result overlay */, "
if '@@FFF_SM_KEY' not in h:
    assert h.count(KOLD) == 1, 'key'; h = h.replace(KOLD, KNEW)
for bad in ('FFF_SM_FORCE', 'FFF_SM_NOCAM', 'fff_sm_res', 'FFF_SM_RES'):
    assert bad not in h, ('mockup hook left in', bad)
open(p, 'w', encoding='utf-8').write(h); print('ok', len(js), len(css))
