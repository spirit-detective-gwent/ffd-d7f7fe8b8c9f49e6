#!/usr/bin/env python3
"""Enforces docs/REGRESSION_LEDGER.md (Erik, Dec 28, 2026).

Fails if:
1. docs/REGRESSION_LEDGER.md is missing or has no ledger rows.
2. Any ledger row has 'MISSING' or an empty enforcing check script.
3. Any listed script does not exist on disk.
4. Any listed script is not wired into tools/pagesite/release_gate.py.
"""
import argparse
import os
import re
import sys

sys.dont_write_bytecode = True

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, '..', '..'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=DEFAULT_SITE)
    args = ap.parse_args()
    site = args.site

    ledger_path = os.path.join(site, 'docs', 'REGRESSION_LEDGER.md')
    gate_path = os.path.join(site, 'tools', 'pagesite', 'release_gate.py')

    if not os.path.exists(ledger_path):
        print('FAIL: docs/REGRESSION_LEDGER.md missing')
        sys.exit(1)
    if not os.path.exists(gate_path):
        print('FAIL: tools/pagesite/release_gate.py missing')
        sys.exit(1)

    with open(ledger_path, 'r', encoding='utf-8') as f:
        ledger = f.read()
    with open(gate_path, 'r', encoding='utf-8') as f:
        gate_src = f.read()

    rows = []
    for line in ledger.splitlines():
        if re.match(r'^\|\s*RL-\d+\s*\|', line):
            cols = [c.strip() for c in line.strip().strip('|').split('|')]
            if len(cols) >= 6:
                rows.append((cols[0], cols[1], cols[5].strip('` ')))

    if not rows:
        print('FAIL: no RL-* rows found in docs/REGRESSION_LEDGER.md')
        sys.exit(1)

    passes, fails = 0, []
    for rid, title, script in rows:
        if not script or script.upper() == 'MISSING':
            fails.append(f'{rid} ({title}): enforcing script is MISSING')
            continue
        full = os.path.join(site, script)
        if not os.path.exists(full):
            fails.append(f'{rid} ({title}): script not found on disk: {script}')
            continue
        # Check script filename is referenced in release_gate.py
        base = os.path.basename(script)
        if base not in gate_src:
            fails.append(f'{rid} ({title}): script {script} is NOT wired into release_gate.py')
            continue
        passes += 1
        print(f'PASS: {rid} -> {script} (exists & wired in release_gate.py)')

    for msg in fails:
        print('FAIL:', msg)
    print(f'SUMMARY: {passes} PASS / {len(fails)} FAIL')
    sys.exit(0 if not fails else 1)


if __name__ == '__main__':
    main()
