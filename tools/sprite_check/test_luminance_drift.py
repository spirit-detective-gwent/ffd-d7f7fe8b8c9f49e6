#!/usr/bin/env python3
"""Self-test for sprite_check C16 (garment luminance / palette drift), Issue #20.
Usage: python3 tools/sprite_check/test_luminance_drift.py [-v]
Proves:
  1. the OLD Batch 2 Gouki and Kurata downed sprites from origin/main a46d3167 (faded charcoal coats) FAIL C16 against their standing refs;
  2. the NEW fixed Gouki, Kurata and Mizuno downed sprites PASS;
  3. every listed Batch 1 + Batch 2 downed sprite PASSES C16 against its standing ref.
The checker runs with --only C16 so the test judges the drift check alone (e.g. world/enforcer_fig_down.webp has a pre-existing C5 FAIL on main).
Old sprites are read with `git show a46d3167:world/<file>` (falls back to tools/sprite_check/testdata/ if git is unavailable).
Exit 1 if any expectation is not met."""
import os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); WT = os.path.abspath(os.path.join(HERE, '..', '..'))
CHECK = os.path.join(HERE, 'sprite_check.py'); OLD_COMMIT = 'a46d3167'

def old_copy(name, tmp):
    dst = os.path.join(tmp, 'old_' + name)
    try:
        data = subprocess.run(['git', '-C', WT, 'show', '%s:world/%s' % (OLD_COMMIT, name)], capture_output=True, check=True).stdout
        open(dst, 'wb').write(data); return dst
    except Exception:
        alt = os.path.join(HERE, 'testdata', 'old_' + name)
        return alt if os.path.exists(alt) else None

def run(path, refs):
    cmd = [sys.executable, CHECK, path, '--only', 'C16'] + sum([['--ref', os.path.join(WT, r)] for r in refs], [])
    p = subprocess.run(cmd, capture_output=True, text=True, cwd=WT)
    fails = [l for l in p.stdout.splitlines() if l.startswith('FAIL   ')]
    return fails

def main():
    v = '-v' in sys.argv; ok = 0; bad = 0
    tmp = tempfile.mkdtemp(prefix='c16_')
    cases = []
    for n in ['gouki', 'kurata']:
        cases.append(('OLD a46d3167 bf_%s_fig_down' % n, old_copy('bf_%s_fig_down.webp' % n, tmp), ['world/bf_%s_fig.webp' % n, 'world/bf_%s_fig_hurt.webp' % n], True))
    for n in ['gouki', 'kurata', 'mizuno']:
        cases.append(('NEW bf_%s_fig_down' % n, 'world/bf_%s_fig_down.webp' % n, ['world/bf_%s_fig.webp' % n, 'world/bf_%s_fig_hurt.webp' % n], False))
    batch = [
        ('world/bf_c2_boss_fig_down.webp', ['world/c2_boss_fig.webp', 'world/bf_c2_boss_fig_hurt.webp']),
        ('world/mb2_arcadeB_fig_down.webp', ['world/mb2_arcadeB_fig.webp', 'world/mb2_arcadeB_fig_hurt.webp']),
        ('world/mb2_gameKB_fig_down.webp', ['world/mb2_gameKB_fig.webp', 'world/mb2_gameKB_fig_hurt.webp']),
        ('world/mb2_sentoY_fig_down.webp', ['world/mb2_sentoY_fig.webp', 'world/mb2_sentoY_fig_hurt.webp']),
        ('world/mb2_depotK_fig_down.webp', ['world/mb2_depotK_fig.webp', 'world/mb2_depotK_fig_hurt.webp']),
        ('world/enforcer_fig_down.webp', ['world/enforcer_fig.webp', 'world/enforcer_hurt.webp']),
        ('roster/vs/ryo_down.webp', ['roster/vs/ryo_fig.webp', 'roster/vs/ryo_hurt.webp']),
        ('roster/vs/aoi_down.webp', ['roster/vs/aoi_fig.webp', 'roster/vs/aoi_hurt.webp']),
        ('world/bf_mai_fig_down.webp', ['world/bf_mai_fig.webp', 'world/bf_mai_fig_hurt.webp']),
        ('world/bf_mb_field_fig_down.webp', ['world/bf_mb_field_fig.webp', 'world/bf_mb_field_fig_hurt.webp']),
        ('world/bf_gw_tsuge_fig_down.webp', ['world/gw_tsuge_fig.webp', 'world/gw_tsuge_fig_hurt.webp']),
    ]
    for p, refs in batch:
        refs = [r for r in refs if os.path.exists(os.path.join(WT, r))]
        cases.append(('BATCH ' + p, p, refs, False))
    for label, path, refs, want_fail in cases:
        if path is None or not os.path.exists(path if os.path.isabs(path) else os.path.join(WT, path)):
            print('ERROR  %-44s missing file' % label); bad += 1; continue
        fails = run(path, refs); c16 = [l for l in fails if ' C16 ' in l]; other = [l for l in fails if ' C16 ' not in l]
        good = (bool(c16) == want_fail) and not other
        ok += good; bad += (not good)
        print('%-5s  %-44s expect C16 %-4s -> C16 %s, other FAILs %d  (refs: %s)' % ('OK' if good else 'BAD', label, 'FAIL' if want_fail else 'pass', 'FAIL' if c16 else 'pass', len(other), ', '.join(os.path.basename(r) for r in refs)))
        if v or not good:
            for l in fails: print('        ' + l.strip())
    print('\nC16 self-test: %d OK, %d BAD (%d cases)' % (ok, bad, len(cases)))
    return 1 if bad else 0

if __name__ == '__main__': sys.exit(main())
