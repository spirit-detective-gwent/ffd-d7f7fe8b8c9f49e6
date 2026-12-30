#!/usr/bin/env python3
"""Static audio-hygiene check (GG-415, Ernest Dec 30 2026). See docs/AUDIO_STANDARD.md.

Every sound goes through window.AUDIO. This fails when a game file creates an AudioContext or an
HTMLAudioElement outside the allowlist below. Allowlist entries are (file, exact source snippet, max count).
Usage: audio_hygiene.py [--site DIR]
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
site = sys.argv[sys.argv.index('--site') + 1] if '--site' in sys.argv else ROOT

FILES = ['index.html', 'ch1_voice.js', 'kitsune_boy_color.js', 'ryo_aura.js', os.path.join('silintro', 'intro.js')]
PAT = re.compile(r'new\s+(?:\(\s*)?(?:(?:window|root|self|globalThis)\s*\.\s*)?(AudioContext|webkitAudioContext)\b\s*\)?\s*\(|new\s+Audio\s*\(|new\s+C\s*\(')
ALLOW = {
    'index.html': [
        ("c = new C({ latencyHint: 'interactive' })", 1),   # AUDIO.newCtx
        ("c = new C()", 1),                                  # AUDIO.newCtx fallback
        ("var el = new Audio()", 1),                         # AUDIO BGM stream pool (stVoice)
        ("pc = C ? new C() : null", 1),                      # title unlock probe, closed immediately
    ],
    'kitsune_boy_color.js': [
        ("ac = new C()", 1),                                 # Kitsune BOY base synth (registered client)
        ("AC = new C()", 1),                                 # Kitsune BOY v14 synth (registered client)
    ],
    os.path.join('silintro', 'intro.js'): [
        ("A.ctx = new C({ latencyHint: 'interactive' })", 1),  # silhouette intro's own context (tracked by the skip prompt)
        ("A.ctx = new C()", 1),
    ],
}

fails = []
for f in FILES:
    p = os.path.join(site, f)
    if not os.path.exists(p):
        continue
    lines = open(p, encoding='utf-8').read().split('\n')
    hits = []
    for i, line in enumerate(lines, 1):
        st = line.strip()
        if st.startswith(('/*', '*', '//')):
            continue
        for m in PAT.finditer(line):
            hits.append((i, m.group(0), line))
    allowed = ALLOW.get(f, [])
    used = [0] * len(allowed)
    for i, txt, line in hits:
        ok = False
        for j, (snip, mx) in enumerate(allowed):
            if snip in line and used[j] < mx:
                used[j] += 1
                ok = True
                break
        if not ok:
            fails.append('%s:%d: %s' % (f, i, line.strip()[:160]))

for x in fails:
    print('FAIL audio_hygiene :: ' + x)
print('audio_hygiene: %s (%d violation%s)' % ('FAIL' if fails else 'PASS', len(fails), '' if len(fails) == 1 else 's'))
sys.exit(1 if fails else 0)
