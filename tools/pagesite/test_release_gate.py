#!/usr/bin/env python3
"""Self-tests for the pre-publish release gate.

  python3 tools/pagesite/test_release_gate.py

The passing run and publish_site.sh --dry execute the real HEAD checks
(inline script syntax and codex_check --static). The unmerged-manifest and
dirty-worktree cases must fail before those checks, and they do not modify
the checkout this file lives in.
"""
from __future__ import print_function

import importlib.util
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest

sys.dont_write_bytecode = True
os.environ['PYTHONDONTWRITEBYTECODE'] = '1'

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = subprocess.check_output(
    ['git', '-C', HERE, 'rev-parse', '--show-toplevel'],
    text=True,
).strip()
GATE = os.path.join(ROOT, 'tools', 'pagesite', 'release_gate.py')
PUBLISH = os.path.join(ROOT, 'tools', 'pagesite', 'publish_site.sh')


def load_gate():
    spec = importlib.util.spec_from_file_location('release_gate', GATE)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


GATE_MOD = load_gate()


def run_cmd(cmd, cwd, timeout):
    print('\n$ ' + ' '.join(cmd), flush=True)
    env = os.environ.copy()
    env['PYTHONDONTWRITEBYTECODE'] = '1'
    env.pop('GIT_INDEX_FILE', None)
    proc = subprocess.run(
        cmd,
        cwd=cwd,
        text=True,
        capture_output=True,
        timeout=timeout,
        env=env,
    )
    sys.stdout.write(proc.stdout)
    if proc.stderr:
        sys.stderr.write(proc.stderr)
    sys.stdout.flush()
    return proc


def git(cwd, args, check=True):
    proc = subprocess.run(['git', '-C', cwd] + args, text=True, capture_output=True)
    if check and proc.returncode != 0:
        raise AssertionError('git %s failed: %s' % (' '.join(args), proc.stderr))
    return proc


def write_manifest(items):
    handle = tempfile.NamedTemporaryFile('w', suffix='.json', prefix='ffd-manifest-', delete=False, encoding='utf-8')
    json.dump(items, handle)
    handle.close()
    return handle.name


class ReleaseGateTests(unittest.TestCase):
    def test_js_syntax_skips_non_js_blocks(self):
        good = (
            '<script>var ok = 1;</script>'
            '<script type="text/javascript">var also = 2;</script>'
            '<script type="module">const mod = 3;</script>'
            '<script type="text/plain">this is not javascript !!!</script>'
            '<script type="application/json">{"not": "js"</script>'
            '<script src="game.js">ignored()</script>'
            '<script>x</script>'
        )
        kinds = [kind for kind, _attrs, _body in GATE_MOD.script_blocks(good)]
        self.assertEqual(kinds, ['check', 'check', 'check', 'skip', 'skip'])
        row = GATE_MOD.check_javascript_html(good)
        self.assertEqual(row.status, 'PASS', row.detail)
        self.assertEqual(row.fail, 0)
        self.assertIn('skipped 2', row.detail)

        bad_plain = '<script>var ok = 1;</script><script type="text/plain">function ( {</script>'
        plain_row = GATE_MOD.check_javascript_html(bad_plain)
        self.assertEqual(plain_row.status, 'PASS', plain_row.detail)
        self.assertEqual(plain_row.fail, 0)

        bad_js = '<script>function ( {</script><script type="text/javascript">function ( {</script>'
        bad_row = GATE_MOD.check_javascript_html(bad_js)
        self.assertEqual(bad_row.status, 'FAIL')
        self.assertEqual(bad_row.fail, 2)

    def test_fail_non_ancestor(self):
        tmp = tempfile.mkdtemp(prefix='ffd-gate-repo-')
        manifest = None
        try:
            git(tmp, ['init', '-b', 'main'])
            git(tmp, ['config', 'user.email', 'gate-test@example.com'])
            git(tmp, ['config', 'user.name', 'Gate Test'])
            tracked = os.path.join(tmp, 'tracked.txt')
            with open(tracked, 'w', encoding='utf-8') as handle:
                handle.write('base\n')
            git(tmp, ['add', 'tracked.txt'])
            git(tmp, ['commit', '-m', 'base'])
            base = git(tmp, ['rev-parse', 'HEAD']).stdout.strip()
            git(tmp, ['checkout', '-b', 'side'])
            with open(tracked, 'w', encoding='utf-8') as handle:
                handle.write('side\n')
            git(tmp, ['commit', '-am', 'side'])
            side = git(tmp, ['rev-parse', 'HEAD']).stdout.strip()
            git(tmp, ['checkout', 'main'])
            self.assertNotEqual(base, side)
            manifest = write_manifest([
                {'name': 'base-commit', 'sha': base},
                {'name': 'unmerged-side-batch', 'ref': side},
            ])
            proc = run_cmd([sys.executable, GATE, '--manifest', manifest], tmp, 60)
            out = proc.stdout + proc.stderr
            self.assertNotEqual(proc.returncode, 0, out)
            self.assertIn('GATE FAIL', out)
            self.assertIn('unmerged-side-batch', out)
            self.assertIn('left unmerged', out)
            self.assertIn('base-commit', out)
            self.assertIn('PASS', out)
            self.assertNotIn('codex_check --static  pass', out)
            self.assertIn('not run', out)
        finally:
            if manifest:
                os.unlink(manifest)
            shutil.rmtree(tmp, ignore_errors=True)

    def test_fail_dirty_worktree(self):
        parent = tempfile.mkdtemp(prefix='ffd-gate-wt-')
        wt = os.path.join(parent, 'wt')
        manifest = None
        try:
            git(ROOT, ['worktree', 'add', '--detach', wt, 'HEAD'])
            tracked = os.path.join(wt, 'tools', 'pagesite', 'publish_site.sh')
            with open(tracked, 'a', encoding='utf-8') as handle:
                handle.write('\n# gate dirty-worktree probe\n')
            untracked = os.path.join(wt, 'gate-untracked-not-a-blocker.txt')
            with open(untracked, 'w', encoding='utf-8') as handle:
                handle.write('untracked files are not publish blockers\n')
            head = git(wt, ['rev-parse', 'HEAD']).stdout.strip()
            manifest = write_manifest([{'name': 'this-HEAD', 'sha': head}])
            proc = run_cmd([sys.executable, GATE, '--manifest', manifest], wt, 60)
            out = proc.stdout + proc.stderr
            self.assertNotEqual(proc.returncode, 0, out)
            self.assertIn('GATE FAIL', out)
            self.assertIn('tools/pagesite/publish_site.sh', out)
            self.assertIn('uncommitted edits to tracked files', out)
            self.assertNotIn('gate-untracked-not-a-blocker.txt', out)
            self.assertIn('not run', out)
            main_status = git(ROOT, ['status', '--porcelain']).stdout
            self.assertNotIn('publish_site.sh', main_status)
            self.assertNotIn('gate-untracked-not-a-blocker.txt', main_status)
        finally:
            if manifest and os.path.exists(manifest):
                os.unlink(manifest)
            subprocess.run(['git', '-C', ROOT, 'worktree', 'remove', '--force', wt], capture_output=True)
            subprocess.run(['git', '-C', ROOT, 'worktree', 'prune'], capture_output=True)
            shutil.rmtree(parent, ignore_errors=True)

    def test_pass_ancestor_on_head(self):
        head = git(ROOT, ['rev-parse', 'HEAD']).stdout.strip()
        parent = git(ROOT, ['rev-parse', '--verify', 'HEAD~1'], check=False)
        items = [{'name': 'this-HEAD', 'sha': head}]
        if parent.returncode == 0:
            items.append({'name': 'parent-already-merged', 'ref': parent.stdout.strip()})
        manifest = write_manifest(items)
        try:
            proc = run_cmd([sys.executable, GATE, '--manifest', manifest], ROOT, 600)
            out = proc.stdout + proc.stderr
            self.assertEqual(proc.returncode, 0, out[-4000:])
            self.assertIn('HEAD %s' % head, out)
            self.assertIn('this-HEAD', out)
            self.assertIn('ancestor of HEAD', out)
            self.assertIn('GATE PASS', out)
            self.assertIn('PASS  js-syntax', out)
            self.assertIn('fail 0', out)
            self.assertIn('codex_check --static', out)
            self.assertNotIn('GATE FAIL', out)
            if parent.returncode == 0:
                self.assertIn('parent-already-merged', out)
        finally:
            os.unlink(manifest)

    def test_publish_aborts_when_gate_fails(self):
        before = git(ROOT, ['rev-parse', '-q', '--verify', 'refs/heads/gh-pages'], check=False).stdout.strip()
        manifest = write_manifest([{
            'name': 'unmerged-publish-probe',
            'sha': 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
        }])
        try:
            proc = run_cmd(['bash', PUBLISH, '--dry', '--manifest', manifest], ROOT, 120)
            out = proc.stdout + proc.stderr
            self.assertNotEqual(proc.returncode, 0, out)
            self.assertIn('GATE FAIL', out)
            self.assertIn('unmerged-publish-probe', out)
            self.assertIn('left unmerged', out)
            self.assertNotRegex(out, r'(?m)^site: \d+ files')
            self.assertNotIn('gh-pages ->', out)
            after = git(ROOT, ['rev-parse', '-q', '--verify', 'refs/heads/gh-pages'], check=False).stdout.strip()
            self.assertEqual(before, after)
        finally:
            os.unlink(manifest)

    def test_publish_site_dry(self):
        before = git(ROOT, ['rev-parse', '-q', '--verify', 'refs/heads/gh-pages'], check=False).stdout.strip()
        proc = run_cmd(['bash', PUBLISH, '--dry'], ROOT, 600)
        out = proc.stdout + proc.stderr
        self.assertEqual(proc.returncode, 0, out[-4000:])
        head = git(ROOT, ['rev-parse', 'HEAD']).stdout.strip()
        self.assertIn('HEAD %s' % head, out)
        self.assertIn('GATE PASS', out)
        self.assertRegex(out, r'(?m)^site: \d+ files, \d+\.\d MB')
        self.assertNotIn('gh-pages ->', out)
        after = git(ROOT, ['rev-parse', '-q', '--verify', 'refs/heads/gh-pages'], check=False).stdout.strip()
        self.assertEqual(before, after)
        status = git(ROOT, ['status', '--porcelain']).stdout
        self.assertEqual(status.strip(), '')


if __name__ == '__main__':
    unittest.main(verbosity=2)
