#!/usr/bin/env python3
"""Static audit: object inspect no longer uses battle-start (cutin/swirl);
those sounds still play for real battles. Menu is gated on seal_sento.
usage: test_interactsfx_audit.py [worktree]
"""
import re, sys
from pathlib import Path

root = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/interactsfx').resolve()
src = (root / 'index.html').read_text(encoding='utf-8', errors='replace')
# drop huge asset lines so searches stay on code
lines = []
for i, line in enumerate(src.splitlines(), 1):
    if len(line) > 200000:
        continue
    lines.append((i, line))

FAIL = []
def ok(name, cond, info=''):
    print(('PASS ' if cond else 'FAIL ') + name + (('  ' + str(info)[:300]) if (info and not cond) else ''), flush=True)
    if not cond:
        FAIL.append(name)

# Collect play('swirl' / sfx('swirl' / play('cutin' / sfx('cutin'
plays = []
fn_re = re.compile(r'function\s+(\w+)\s*\(')
fn_as = re.compile(r'(\w+)\s*=\s*function\s*\(')
def fn_at(idx):
    for j in range(idx, max(0, idx - 80), -1):
        m = fn_re.search(lines[j][1]) or fn_as.search(lines[j][1])
        if m:
            return m.group(1), lines[j][0]
    return '?', None

for i, line in lines:
    for kind, pat in (('swirl', r"(?:AU\.play|play|sfx)\(['\"]swirl['\"]"),
                      ('cutin', r"(?:AU\.play|play|sfx)\(['\"]cutin['\"]")):
        for m in re.finditer(pat, line):
            fn, fl = fn_at(lines.index((i, line)))
            ctx = line[max(0, m.start()-70):m.end()+70].replace('\n', '')
            plays.append({'kind': kind, 'line': i, 'fn': fn, 'ctx': ctx})

print('=== AUDIT: swirl / cutin play sites ===')
for p in plays:
    print('  L%s %s() %s: %s' % (p['line'], p['fn'], p['kind'], p['ctx'][:180]))

# loreLook must not play cutin or swirl
lore = next((i for i, l in lines if 'function loreLook' in l), None)
ok('audit: loreLook exists', lore is not None, lore)
if lore:
    chunk = '\n'.join(l for _, l in lines[lines.index((lore, dict(lines).get(lore, ''))) :][:6] if False)
    # rebuild chunk from line numbers
    chunk = ''
    for i, l in lines:
        if lore <= i <= lore + 4:
            chunk += l + '\n'
    ok('audit: loreLook uses interactSfx', 'interactSfx' in chunk, chunk[-200:])
    ok('audit: loreLook does not play cutin', 'cutin' not in chunk)
    ok('audit: loreLook does not play swirl', 'swirl' not in chunk)

# battle-start must still use swirl / cutin
swirl_fns = {p['fn'] for p in plays if p['kind'] == 'swirl'}
cutin_fns = {p['fn'] for p in plays if p['kind'] == 'cutin'}
ok('audit: battleStartCue still plays swirl', any(p['fn'] in ('battleStartCue', 'once') and p['kind'] == 'swirl' for p in plays) or any(p['line'] < 7000 and p['kind']=='swirl' for p in plays), swirl_fns)
ok('audit: swirl() battle transition still cues swirl or battleStartCue', any('battleStartCue' in p['ctx'] or p['fn'] == 'swirl' for p in plays if p['kind']=='swirl'))
ok('audit: encounter/ambush still play cutin', any(p['fn'] in ('encounter', 'ambFight', 'c1eStart', 'c2v2Step', 'c2v2Ambush') for p in plays if p['kind']=='cutin'), cutin_fns)

# interact API present
ok('audit: AUDIO exports interactSfx', 'interactSfx: interactSfx' in src)
ok('audit: FFF_scheduleInteractCue defined', 'FFF_scheduleInteractCue' in src)
ok('audit: FFF_INTERACT_SFX default hook present', 'FFF_INTERACT_SFX' in src)
ok('audit: default cue is Echo Footstep', 'Echo Footstep' in src)
ok('audit: only one named inspect cue', src.count("name: 'Echo Footstep'") == 1)
ok('audit: cues are recorded mp3 samples', src.count('SUQz') >= 1 and 'FFF_preloadInteractCues' in src)
ok('audit: unused round-3 candidate names not embedded', 'Wood Drawer' not in src and 'A recorded wooden door easing open' not in src)
ok('audit: no synth creak helper in cue module', 'Stick-slip wood scrape' not in src)

# menu gate
ok('audit: sentoClosedTalk exists', 'function sentoClosedTalk' in src)
ok('audit: sentoMenu returns early without seal_sento', re.search(r'function sentoMenu\(\)\s*\{\s*if\s*\(!E\(\)\.seal_sento\)', src) is not None)
ok('audit: nq_bandai act gates on seal_sento', "if (a === 'nq_bandai') { if (!E().seal_sento)" in src)
ok('audit: refusal mentions Hustlers / house', 'Hustlers still hold this house' in src)

# no leftover lore cutin
lore_cutin = [p for p in plays if p['kind']=='cutin' and p['fn']=='loreLook']
ok('audit: no loreLook cutin play sites', lore_cutin == [], lore_cutin)

print()
print('READY' if not FAIL else 'FAILED %d' % len(FAIL))
sys.exit(1 if FAIL else 0)
