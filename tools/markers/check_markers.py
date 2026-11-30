#!/usr/bin/env python3
"""run_full j25 (rewritten 2026-11-30, sun2): injector marker sanity for index.html.
Every @@FFF_<X>_BEGIN appears exactly once, has exactly one matching @@FFF_<X>_END after it, blocks do not overlap, and the
single-line hook markers (@@FFF_<X> with no BEGIN/END) appear exactly once. Also checks the three version anchors agree."""
import re, sys
p = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
h = open(p, encoding='utf-8').read(); bad = 0
def out(ok, m):
    global bad
    print(('PASS ' if ok else 'FAIL ') + m); bad += 0 if ok else 1
names = re.findall(r'@@FFF_([A-Z0-9_]+)', h)
begins = sorted({n[:-6] for n in names if n.endswith('_BEGIN')})
spans = []
for b in begins:
    nb, ne = h.count('@@FFF_%s_BEGIN' % b), h.count('@@FFF_%s_END' % b)
    i = h.find('@@FFF_%s_BEGIN' % b); j = h.find('@@FFF_%s_END' % b)
    out(nb == 1 and ne == 1 and j > i, '%s: BEGIN x%d END x%d in order' % (b, nb, ne)); spans.append((i, j, b))
spans.sort()
for (i1, j1, b1), (i2, j2, b2) in zip(spans, spans[1:]):
    out(j1 < i2, 'no overlap %s / %s' % (b1, b2))
hooks = sorted({n for n in names if not n.endswith('_BEGIN') and not n.endswith('_END') and not any(n.startswith(b + '_') and (n[len(b) + 1:] in ('BEGIN', 'END')) for b in begins)})
for k in hooks:
    out(h.count('@@FFF_' + k) == 1, 'hook %s x%d' % (k, h.count('@@FFF_' + k)))
m1 = re.search(r'<span class="vtag"[^>]*>v(\d+)\.(\d+)\.(\d+)</span>', h); m2 = re.search(r'window\.FFF_BUILD="v(\d+)"', h)
out(bool(m1 and m2 and ''.join(m1.groups()) == m2.group(1)), 'version anchors agree: vtag %s FFF_BUILD %s' % (m1 and '.'.join(m1.groups()), m2 and m2.group(1)))
print('SUMMARY markers=%d hooks=%d fail=%d' % (len(begins), len(hooks), bad)); sys.exit(1 if bad else 0)
