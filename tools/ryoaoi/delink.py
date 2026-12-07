#!/usr/bin/env python3
"""delink.py [tree]: the old Ryo / Aoi / worn-gear sheets embedded in index.html (base64 data URLs) are dead weight since @@FFF_RYOAOI points every one of
them at its new code-painted world/*.webp. Each embedded entry is swapped for a link to that same new file (the key stays, so anything that reads
ASSETS.img / IMG before the block still finds a value). Only keys whose new world file exists are touched. Idempotent."""
import sys, os, re
T = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'))
p = os.path.join(T, 'index.html'); s = open(p, encoding='utf-8').read(); n0 = len(s)
SH = ['walk', 'jog', 'rdy', 'kn', 'sparkn', 'carry', 'hcarry', 'walk_cap', 'jog_cap', 'rdy_cap', 'amb', 'ambv', 'gym', 'cact', 'pat', 'gpick', 'gplant', 'ppick', 'cin',
      'sit', 'sit_cap', 'midsit', 'midsit_cap', 'lie', 'sit_annex', 'sit_annex_cap', 'sitwrap']
keys = {f'{w}_{x}' for w in ('ryo', 'aoi') for x in SH}
keys |= {f'gov_{i}_{w}_{x}' for i in ('phones', 'lampglass', 'spork', 'ofuda') for w in ('ryo', 'aoi') for x in ('walk', 'jog', 'rdy', 'sit', 'sit_cap', 'midsit', 'midsit_cap', 'sit_annex', 'sit_annex_cap')}
keys = {k for k in keys if os.path.exists(os.path.join(T, 'world', k + '.webp'))}
cnt = {}
def sub(m):
    k = m.group('k')
    if k not in keys: return m.group(0)
    cnt[k] = cnt.get(k, 0) + 1; q = m.group('q2'); return m.group('pre') + q + 'world/' + k + '.webp?v=ra2' + q
D = r'data:image/[a-z]+;base64,[A-Za-z0-9+/=]+'
s = re.sub(r'(?P<pre>(?P<q>["\'])(?P<k>(?:ryo|aoi|gov)_[a-z_]+)(?P=q)\s*:\s*)(?P<q2>["\'])' + D + r'(?P=q2)', sub, s)       # "key":"data:..." (ASSETS JSON / object literals)
s = re.sub(r'(?P<pre>IMG\[(?P<q>["\'])(?P<k>(?:ryo|aoi|gov)_[a-z_]+)(?P=q)\]\s*=\s*)(?P<q2>["\'])' + D + r'(?P=q2)', sub, s)   # IMG['key'] = 'data:...'
s = re.sub(r'(?P<pre>IMG\.(?P<k>(?:ryo|aoi)_[a-z_]+)\s*=\s*)(?P<q2>["\'])' + D + r'(?P=q2)', sub, s)                          # IMG.key = 'data:...'
open(p, 'w', encoding='utf-8').write(s)
print('delinked', len(cnt), 'keys,', sum(cnt.values()), 'entries;', round((n0 - len(s)) / 1e6, 2), 'MB smaller; untouched keys with world files:', sorted(keys - set(cnt)))
