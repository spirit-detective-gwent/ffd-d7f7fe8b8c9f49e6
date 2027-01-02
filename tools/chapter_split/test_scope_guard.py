#!/usr/bin/env python3
"""Self-test for tools/pagesite/scope_guard.py in an isolated temporary git repo copy."""
import json
import os
import shutil
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'pagesite'))
import scope_guard


def run_git(cwd, *args):
    p = subprocess.run(['git'] + list(args), cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=False)
    if p.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {p.stderr.decode('utf-8', 'replace')}")
    return p.stdout.decode('utf-8', 'replace')


def setup_temp_repo(tmp):
    # Copy only what scope_guard needs (index.html, src/, tools/chapter_split/, tools/pagesite/)
    for rel in ('index.html', 'src', 'tools/chapter_split', 'tools/pagesite'):
        src = os.path.join(ROOT, rel)
        dst = os.path.join(tmp, rel)
        if os.path.isdir(src):
            shutil.copytree(src, dst)
        else:
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            shutil.copy2(src, dst)
    run_git(tmp, 'init', '-q')
    run_git(tmp, 'config', 'user.email', 'test@example.com')
    run_git(tmp, 'config', 'user.name', 'Test')
    run_git(tmp, 'add', '.')
    run_git(tmp, 'commit', '-q', '-m', 'baseline')


def reset_repo(tmp):
    run_git(tmp, 'checkout', '--', '.')


def main():
    manifest = json.load(open(os.path.join(ROOT, 'src', 'game', 'manifest.json'), 'r', encoding='utf-8'))
    parts = manifest['parts']
    core_part = next(p['file'] for p in parts if p['owner'] == 'core' and p['file'].endswith('.js'))
    ch1_part = next(p['file'] for p in parts if p['owner'] == 'ch1' and p['file'].endswith('.js'))
    ch2_part = next(p['file'] for p in parts if p['owner'] == 'ch2' and p['file'].endswith('.js'))
    ch3_part = next(p['file'] for p in parts if p['owner'] == 'ch3' and p['file'].endswith('.js'))
    ch4_part = next(p['file'] for p in parts if p['owner'] == 'ch4')

    results = []
    with tempfile.TemporaryDirectory(prefix='fff_guard_test_') as tmp:
        setup_temp_repo(tmp)

        def case(name, edit_fn, declared, expect_flag):
            reset_repo(tmp)
            if edit_fn:
                edit_fn(tmp)
            # check_stale=False inside mutation tests except the clean baseline where we test freshness too
            res = scope_guard.classify(tmp, declared=declared, check_stale=(edit_fn is None))
            ok = (res['flagged'] == expect_flag)
            status = 'PASS' if ok else 'FAIL'
            results.append((name, ok, res['summary'], res['reasons'][:3]))
            print(f"[{status}] {name}: {res['summary']}")
            for r in res['reasons'][:2]:
                print(f"       {r}")

        # 1. Clean tree passes (including rewrap_list freshness check!)
        case('clean_tree_ch1', None, 'ch1', False)

        # 2. Planted edit in core part declared as ch1 -> FLAGGED
        def edit_core(t):
            p = os.path.join(t, core_part)
            with open(p, 'a', encoding='utf-8') as f:
                f.write('\n/* planted core edit */\n')
        case('planted_core_declared_ch1', edit_core, 'ch1', True)

        # 3. Planted edit in ch2 part declared as ch1 -> FLAGGED
        def edit_ch2(t):
            p = os.path.join(t, ch2_part)
            with open(p, 'a', encoding='utf-8') as f:
                f.write('\n/* planted ch2 edit */\n')
        case('planted_ch2_declared_ch1', edit_ch2, 'ch1', True)

        # 4. Planted edit in ch3 part declared as ch1 -> FLAGGED
        def edit_ch3(t):
            p = os.path.join(t, ch3_part)
            with open(p, 'a', encoding='utf-8') as f:
                f.write('\n/* planted ch3 edit */\n')
        case('planted_ch3_declared_ch1', edit_ch3, 'ch1', True)

        # 5. Planted edit in ch3 part declared as ch3 -> PASS
        case('planted_ch3_declared_ch3', edit_ch3, 'ch3', False)

        # 6. Planted edit in ch4 slot declared as ch1 -> FLAGGED
        def edit_ch4(t):
            p = os.path.join(t, ch4_part)
            with open(p, 'w', encoding='utf-8') as f:
                f.write('/* planted ch4 edit */\n')
        case('planted_ch4_declared_ch1', edit_ch4, 'ch1', True)

        # 7. Planted edit inside intGo (rewrapped function) in a ch1 part declared as ch1 -> FLAGGED
        def edit_intgo_in_ch1(t):
            p = os.path.join(t, ch1_part)
            with open(p, 'a', encoding='utf-8') as f:
                f.write('\nvar _intGoOld = intGo; intGo = function (id, o) { return _intGoOld(id, o); };\n')
        case('planted_intGo_in_ch1_declared_ch1', edit_intgo_in_ch1, 'ch1', True)

        # 8. Planted edit writing shared closure local SAVE in a ch1 part declared as ch1 -> FLAGGED
        def edit_shared_local_in_ch1(t):
            p = os.path.join(t, ch1_part)
            with open(p, 'a', encoding='utf-8') as f:
                f.write('\nSAVE.test_flag = 1;\n')
        case('planted_SAVE_write_in_ch1_declared_ch1', edit_shared_local_in_ch1, 'ch1', True)

        # 9. Benign comment edit in ch1 part declared as ch1 -> PASS
        def edit_benign_ch1(t):
            p = os.path.join(t, ch1_part)
            with open(p, 'a', encoding='utf-8') as f:
                f.write('\n/* benign ch1 note */\n')
        case('benign_ch1_declared_ch1', edit_benign_ch1, 'ch1', False)

    failed = [r for r in results if not r[1]]
    print(f"\nScope guard self-test: {len(results) - len(failed)}/{len(results)} passed")
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
