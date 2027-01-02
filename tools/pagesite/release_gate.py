#!/usr/bin/env python3
"""Pre-publish release gate for The Blade and the Flame: Draw Your Fate.

Inspects HEAD (the commit about to be published) and exits non-zero if any
gate fails. tools/pagesite/publish_site.sh runs this before it builds or
pushes gh-pages.

Checks, in order:

  1. Manifest ancestry. A JSON list of {"name", "ref" or "sha"}. Every item
     must be an ancestor of HEAD (git merge-base --is-ancestor). Default
     file, used only when it exists:
     tools/pagesite/release_manifest.json
  2. Tracked worktree. Unstaged or staged edits to tracked files fail the
     gate, so a publish cannot test local edits while shipping an older HEAD.
     Untracked files are ignored.
  3. Combined build on that clean HEAD:
     - node --check on every inline JavaScript <script> in index.html
       (same skip rules as tools/cheapshot/check_scripts.js: external src,
       and non-JS types such as text/plain or other data blocks)
     - tools/codex_check/codex_check.py --static, requiring 0 FAIL
     - tools/ngplus_check/ngplus_coverage.py (GG-297: every saved key has a recorded New Game+ decision), requiring 0 FAIL
     - tools/sprite_check/down_fit_check.py (DOWN_FIT bottom-row guardrail), requiring 0 FAIL
     - tools/takeover_check/takeover_check.py (Ch2 street-takeover faction match + negative self-test), requiring 0 FAIL
     - tools/scene_check/gg258_shop_rule_check.py --static (GG-258: no shop sells battle cards, card capsules or Spirit Essence), requiring 0 FAIL
     - tools/scene_check/gg259_shonen_showdown_check.py --static (GG-259: Shonen Showdown SF2 Turbo assets, Six Realms roster/movesets, 30 SS_MODS, 60 SS_CARDS, Endo depot stock, dh_cards2), requiring 0 FAIL
     - when asked: building_check, people_check, balance_check, music_check

  4. Open PRs and unmerged branches (open-prs). Runs on every invocation.
     Lists open GitHub pull requests (gh pr list) and origin/* remote
     branches whose tip is not an ancestor of HEAD, ignoring origin/HEAD,
     origin/main, origin/gh-pages, and branches that already belong to an
     open PR. Any finding is a FAIL unless --allow-open-prs is passed, which
     records it as WARN. If gh is missing or offline, the PR query is a WARN
     and the local branch check still runs.

Optional flag: --allow-open-prs  (open PRs / unmerged branches become WARN)

Optional flags: --buildings name,name  --people  --balance  --music  --full

Checker Python is /workspace/pwenv/bin/python3 when that file is executable,
otherwise the Python running this script. Exit 0 is GATE PASS, 1 is GATE FAIL,
2 is a bad command line.
"""
from __future__ import print_function

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

sys.dont_write_bytecode = True

PWENV_PYTHON = '/workspace/pwenv/bin/python3'
DEFAULT_MANIFEST = os.path.join('tools', 'pagesite', 'release_manifest.json')

# Same extraction rules as tools/cheapshot/check_scripts.js.
SCRIPT_RE = re.compile(r'<script(\s[^>]*)?>([\s\S]*?)</script>')
NON_JS_TYPE_RE = re.compile(r'''type=["'](?!text/javascript|module)''')

CODEX_TIMEOUT = 600
BUILDING_TIMEOUT = 2700
PEOPLE_TIMEOUT = 2700
BALANCE_TIMEOUT = 900
MUSIC_TIMEOUT = 900
MUSIC_RUNTIME_TIMEOUT = 1200

# Chapter 2 scope (Ernest, Jan 1 2027, 10:51 AM): these checks run and block
# when the change touches shared room/world code. Otherwise Chapter 1-only
# changes skip them, and Chapter 2-only changes keep them report-only.
# See tools/pagesite/chapter2_policy.py; the scope guard replaces it after the
# chapter split. Empty this set and set CHAPTER2_PEOPLE_REPORT_ONLY = False
# to make all Chapter 2 checks always block.
CHAPTER2_REPORT_ONLY_BUILDINGS = frozenset([
    'goda_bathhouse', 'masa_depot', 'casino_back', 'gc_back', 'kissa_gekko',
    'nails_arcade', 'izakaya_tanuki', 'coin_laundry', 'minato_hase', 'kitsune_udon',
    'ramen_kitsuneya', 'quay_garage', 'club_kitsune', 'chiyo_wagashi',
])
CHAPTER2_PEOPLE_REPORT_ONLY = True  # same temporary Chapter 2 scope, for people_check

# people_check findings that involve a Chapter 1 character or room still fail the
# gate. A finding is Chapter 1 when its person id or room is listed here (or the
# room starts with a Chapter 1 building prefix); anything else is Chapter 2.
CHAPTER1_PEOPLE_IDS = frozenset([
    'ryo', 'aoi', 'sota', 'hc_sota', 'ota', 'shun', 'mizuno', 'mai', 'kurata',
    'bando', 'gouki', 'goki', 'hina', 'kenta', 'mio', 'yuto', 'rin', 's_pony',
    'nurse', 'shiraishi', 'saeki',
])
CHAPTER1_PEOPLE_ROOMS = frozenset([
    'hall', 'room', 'train', 'mainhall', 'c1a', 'c1b', 'cmus', 'ota',
])
CHAPTER1_ROOM_PREFIXES = ('dl_', 'am_', 'gy_', 'cf_', 'sf_', 'lib_', 'art_')
CHAPTER2_REPORT_ONLY_NOTE = 'Chapter 2 conditional policy'


CURRENT_CHAPTER2_POLICY = None


def load_chapter2_policy():
    import importlib.util
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'chapter2_policy.py')
    spec = importlib.util.spec_from_file_location('fff_chapter2_policy', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def decide_chapter2(root, args):
    global CURRENT_CHAPTER2_POLICY
    if getattr(args, '_chapter2_policy', None) is None:
        try:
            decision = load_chapter2_policy().classify(root, base=getattr(args, 'base', None))
        except Exception as exc:
            decision = {'mode': 'BLOCK', 'blocking': True, 'skip': False,
                        'summary': 'classifier unavailable (%s); treating as shared' % exc,
                        'reasons': [], 'comparisons': []}
        if not CHAPTER2_REPORT_ONLY_BUILDINGS and not CHAPTER2_PEOPLE_REPORT_ONLY:
            decision = dict(decision, mode='BLOCK', blocking=True, skip=False,
                            summary='conditional Chapter 2 policy is disabled; all Chapter 2 checks block')
        args._chapter2_policy = decision
    CURRENT_CHAPTER2_POLICY = args._chapter2_policy
    return CURRENT_CHAPTER2_POLICY


def safety_revert_rows(root, args, decision):
    script = os.path.join(root, 'tools', 'pagesite', 'revert_check.py')
    if not os.path.isfile(script):
        return [Row('FAIL', 'revert_check', 'tools/pagesite/revert_check.py missing', 0, 0, 1)]

    def parser(out, rc):
        found = [ln for ln in out.splitlines() if ln.startswith('RESULT revert_check ')]
        if not found:
            return None
        status = 'PASS' if rc == 0 else 'FAIL'
        return status, int(rc == 0), 0, int(rc != 0), found[-1]

    cmd = [checker_python(), script, '--root', str(root)]
    if getattr(args, 'pr', None):
        cmd += ['--pr', str(args.pr)]
    if getattr(args, 'pr_description', None):
        cmd += ['--pr-description', os.path.abspath(args.pr_description)]
    rows = [run_checker('revert_check', cmd, root, 180, parser)]

    # Publishing runs after merge. Compare with the last live release too.
    try:
        policy = load_chapter2_policy()
        main_ref = None
        for ref in ('origin/main', 'main'):
            main_ref = policy.resolve(root, ref)
            if main_ref:
                break
        head = head_sha(root)
        if main_ref and head and policy.git(root, 'merge-base', main_ref, head).strip() == head:
            for sha, label in policy.bases(root):
                if label == 'last live release' and sha != head:
                    rows.append(run_checker('revert_check since live', list(cmd) + ['--base', sha],
                                            root, 180, parser))
    except Exception as exc:
        rows.append(Row('FAIL', 'revert_check since live', str(exc), 0, 0, 1))
    return rows


def safety_snapshot_rows(root, args, decision):
    script = os.path.join(root, 'tools', 'scene_check', 'room_snapshot_check.py')
    if not os.path.isfile(script):
        return [Row('FAIL', 'room_snapshot_check', 'tools/scene_check/room_snapshot_check.py missing', 0, 0, 1)]
    tmp = tempfile.mkdtemp(prefix='ffd-room-snapshot-')
    report = os.path.join(tmp, 'report.json')
    skip2 = bool(decision['skip'] and CHAPTER2_REPORT_ONLY_BUILDINGS)
    try:
        cmd = [checker_python(), script, '--site', str(root), '--json', report,
               '--chapter2-mode', 'block' if decision['blocking'] else 'report']
        if skip2:
            cmd.append('--skip-chapter2')

        def parser(out, rc):
            try:
                with open(report, encoding='utf-8') as f:
                    data = json.load(f)
                groups = data['groups']
                total_fail = sum(g['fail'] for g in groups.values())
            except (OSError, ValueError, KeyError, TypeError):
                return None
            if not data.get('complete') or (rc != 0 and not total_fail):
                return None
            return ('FAIL' if total_fail else 'PASS', 0, 0, total_fail, 'completed')

        row = run_checker('room_snapshot_check', cmd, root, 900, parser)
        if row.detail != 'completed' and not row.detail.startswith('completed '):
            return [row]
        with open(report, encoding='utf-8') as f:
            data = json.load(f)
        out = []
        for key, name in (('chapter1', 'room_snapshot_check'), ('chapter2', 'room_snapshot_check chapter2')):
            g = data['groups'][key]
            if key == 'chapter2' and skip2:
                out.append(Row('SKIP', name, 'skipped by Chapter 2 policy: ' + decision['summary']))
                continue
            passed = data.get('group_passes', {}).get(key, 0)
            failed = g['fail'] + g['warn']
            detail = 'includes Chapter 2 building door traversal' if key == 'chapter2' else (
                'Chapter 1 and shared rooms; %.1fs total' % data.get('seconds', 0))
            item = Row('FAIL' if failed else 'PASS', name, detail, passed, 0, failed, lines=g['lines'])
            if key == 'chapter2' and failed and not decision['blocking'] and CHAPTER2_REPORT_ONLY_BUILDINGS:
                item.report_only = True
            out.append(item)
        return out
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


class Row(object):
    def __init__(self, status, name, detail='', pas=None, warn=None, fail=None, lines=None):
        self.status = status
        self.name = name
        self.detail = detail or ''
        self.pas = pas
        self.warn = warn
        self.fail = fail
        self.lines = list(lines or [])
        self.report_only = False

    def as_dict(self):
        return {
            'status': self.status,
            'name': self.name,
            'detail': self.detail,
            'pass': self.pas,
            'warn': self.warn,
            'fail': self.fail,
            'lines': self.lines,
        }


def git_env():
    env = os.environ.copy()
    # publish_site.sh points GIT_INDEX_FILE at a temporary index later.
    # The gate must judge the real index, not that file.
    env.pop('GIT_INDEX_FILE', None)
    env['GIT_PAGER'] = 'cat'
    env['LC_ALL'] = 'C.UTF-8'
    env['PYTHONDONTWRITEBYTECODE'] = '1'
    env['PYTHONIOENCODING'] = 'utf-8'
    return env


def git(root, args, timeout=120):
    return subprocess.run(
        ['git', '--no-pager'] + list(args),
        cwd=str(root),
        capture_output=True,
        env=git_env(),
        timeout=timeout,
    )


def decode(data):
    if data is None:
        return ''
    if isinstance(data, str):
        return data
    return data.decode('utf-8', 'replace')


def find_root():
    try:
        p = subprocess.run(
            ['git', '--no-pager', 'rev-parse', '--show-toplevel'],
            capture_output=True,
            env=git_env(),
            timeout=30,
        )
    except (OSError, subprocess.TimeoutExpired):
        return None
    if p.returncode != 0:
        return None
    root = decode(p.stdout).strip()
    return root or None


def head_sha(root):
    p = git(root, ['rev-parse', 'HEAD'])
    if p.returncode != 0:
        return None
    sha = decode(p.stdout).strip()
    return sha or None


def checker_python():
    if os.path.isfile(PWENV_PYTHON) and os.access(PWENV_PYTHON, os.X_OK):
        return PWENV_PYTHON
    return sys.executable


def one_line(value):
    if not isinstance(value, str):
        return None
    text = value.strip()
    if not text or '\n' in text or '\r' in text:
        return None
    return text


def load_manifest(path):
    """Return (items, error). items is a list, or None when error is set."""
    try:
        raw = open(path, encoding='utf-8-sig').read()
    except OSError as exc:
        return None, 'could not read manifest: %s' % exc
    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        return None, 'manifest is not valid JSON: %s' % exc
    if not isinstance(data, list):
        return None, 'manifest must be a JSON list of {"name", "ref" or "sha"}'
    return data, None


def ancestry(root, rev):
    """Return (sha, error). error is None when rev is an ancestor of HEAD."""
    shown = git(root, ['rev-parse', '--verify', '--end-of-options', rev + '^{commit}'])
    if shown.returncode != 0:
        return None, 'left unmerged (not a commit in this repo)'
    sha = decode(shown.stdout).strip()
    check = git(root, ['merge-base', '--is-ancestor', sha, 'HEAD'])
    if check.returncode == 0:
        return sha, None
    if check.returncode == 1:
        return sha, 'left unmerged (not an ancestor of HEAD)'
    err = decode(check.stderr).strip() or 'merge-base failed'
    return sha, 'left unmerged (%s)' % err


def check_manifest(root, items):
    rows = []
    failed = False
    if not items:
        return [Row('PASS', 'ancestry', 'manifest lists 0 required items')], False
    for index, item in enumerate(items, 1):
        label = 'item %d' % index
        if not isinstance(item, dict):
            rows.append(Row('FAIL', label, 'must be an object with name and ref or sha'))
            failed = True
            continue
        name = one_line(item.get('name'))
        if not name:
            name = label
            rows.append(Row('FAIL', name, 'missing name (left unmerged)'))
            failed = True
            continue
        revs = []
        bad_field = None
        for field in ('ref', 'sha'):
            if field not in item or item[field] in (None, ''):
                continue
            rev = one_line(item[field])
            if rev is None:
                bad_field = '%s must be a single-line string' % field
                break
            revs.append((field, rev))
        if bad_field:
            rows.append(Row('FAIL', name, bad_field + ' (left unmerged)'))
            failed = True
            continue
        if not revs:
            rows.append(Row('FAIL', name, 'missing ref or sha (left unmerged)'))
            failed = True
            continue
        errors = []
        resolved = []
        for field, rev in revs:
            sha, err = ancestry(root, rev)
            if err:
                errors.append('%s %s: %s' % (field, rev, err))
            else:
                resolved.append(sha)
        if errors:
            rows.append(Row('FAIL', name, '; '.join(errors), lines=[rev for _f, rev in revs]))
            failed = True
        else:
            shown = resolved[0] if len(set(resolved)) == 1 else ' '.join(resolved)
            rows.append(Row('PASS', name, 'ancestor of HEAD', lines=[shown]))
    return rows, failed


def check_worktree(root):
    files = []
    problems = []
    for args in (['diff', '--name-only'], ['diff', '--cached', '--name-only']):
        try:
            listed = git(root, args)
        except subprocess.TimeoutExpired:
            return Row('FAIL', 'tracked files', 'timed out listing git diff'), True
        if listed.returncode not in (0, 1):
            problems.append(decode(listed.stderr).strip() or 'git diff --name-only failed')
            continue
        for line in decode(listed.stdout).splitlines():
            if line and line not in files:
                files.append(line)
    dirty = False
    for args in (['diff', '--quiet'], ['diff', '--cached', '--quiet']):
        try:
            probed = git(root, args)
        except subprocess.TimeoutExpired:
            return Row('FAIL', 'tracked files', 'timed out on git diff --quiet'), True
        if probed.returncode == 1:
            dirty = True
        elif probed.returncode != 0:
            dirty = True
            problems.append(decode(probed.stderr).strip() or 'git diff --quiet failed')
    if problems and not files:
        return Row('FAIL', 'tracked files', '; '.join(problems)), True
    if dirty or files:
        detail = 'uncommitted edits to tracked files'
        if problems:
            detail += ' (' + '; '.join(problems) + ')'
        return Row('FAIL', 'tracked files', detail, lines=files), True
    return Row('PASS', 'tracked files', 'tracked files match HEAD'), False


def script_blocks(html):
    """Yield ('check'|'skip', attrs, body) for inline scripts.

    External src scripts and bodies under 5 non-space characters are omitted,
    matching tools/cheapshot/check_scripts.js. Non-JS types are 'skip'.
    """
    for match in SCRIPT_RE.finditer(html):
        attrs = match.group(1) or ''
        if 'src=' in attrs:
            continue
        body = match.group(2)
        if NON_JS_TYPE_RE.search(attrs):
            yield ('skip', attrs, body)
            continue
        if len(body.strip()) < 5:
            continue
        yield ('check', attrs, body)


def check_javascript_html(html):
    """node --check every inline JavaScript block. Returns a Row."""
    node = shutil.which('node')
    if not node:
        return Row('FAIL', 'js-syntax', 'node is not on PATH', 0, 0, 1)
    blocks = 0
    bad = 0
    skipped = 0
    errors = []
    tmp = None
    try:
        tmp = tempfile.mkdtemp(prefix='ffd-js-')
        for kind, _attrs, body in script_blocks(html):
            if kind == 'skip':
                skipped += 1
                continue
            blocks += 1
            path = os.path.join(tmp, 'block_%d.js' % blocks)
            with open(path, 'w', encoding='utf-8') as handle:
                handle.write(body)
            try:
                result = subprocess.run(
                    [node, '--check', path],
                    capture_output=True,
                    timeout=120,
                )
            except subprocess.TimeoutExpired:
                bad += 1
                errors.append('block %d: node --check timed out' % blocks)
                continue
            if result.returncode != 0:
                bad += 1
                err = decode(result.stderr or result.stdout).strip().splitlines()
                errors.append('block %d: %s' % (blocks, (err[0] if err else 'node --check failed')[:300]))
    finally:
        if tmp:
            shutil.rmtree(tmp, ignore_errors=True)
    if blocks == 0:
        return Row('FAIL', 'js-syntax', 'no inline JavaScript blocks found (skipped %d)' % skipped, 0, 0, 1)
    detail = 'blocks %d bad %d skipped %d' % (blocks, bad, skipped)
    status = 'FAIL' if bad else 'PASS'
    return Row(status, 'js-syntax', detail, blocks - bad, 0, bad, errors)


def head_index_html(root):
    try:
        shown = git(root, ['show', 'HEAD:index.html'], timeout=120)
    except subprocess.TimeoutExpired:
        return None, 'timed out reading HEAD:index.html'
    if shown.returncode != 0:
        return None, decode(shown.stderr).strip() or 'HEAD has no index.html'
    return decode(shown.stdout), None


def _last_match(pattern, text):
    found = list(re.finditer(pattern, text))
    return found[-1] if found else None



def parse_codex_folio(text, rc):
    m = re.search(r'codex_folio_check:\s*(\d+)\s*PASS,\s*(\d+)\s*FAIL', text)
    if m:
        p, f = int(m.group(1)), int(m.group(2))
        status = 'PASS' if (f == 0 and rc == 0) else 'FAIL'
        bad = [ln for ln in text.splitlines() if ln.startswith('[FAIL]')][:8]
        detail = f'{p} PASS, {f} FAIL' + ('\n' + '\n'.join(bad) if bad else '')
        return status, p, 0, f, detail
    return ('PASS' if rc == 0 else 'FAIL'), 0, 0, (0 if rc == 0 else 1), f'exit {rc}; no summary line'

def parse_codex(text, rc):
    match = _last_match(r'(\d+) FAIL, (\d+) WARN, (\d+) PASS', text)
    if not match:
        return None
    fail, warn, pas = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    if rc != 0 and fail == 0:
        fail = 1
        status = 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_ngplus_coverage(text, rc):
    match = _last_match(r'NGPLUS_COVERAGE: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    if rc != 0 and fail == 0:
        fail = 1
    return status, pas, warn, fail, match.group(0)


def parse_aoi_idle(text, rc):
    # Each Aoi check prints its own summary label (settle-restart and follower share this parser).
    for label in ('AOI_IDLE_STABILITY_CHECK:', 'AOI_SETTLE_RESTART_CHECK:', 'AOI_FOLLOWER_REGRESSION_CHECK:'):
        text = text.replace(label, 'CONTROL_LOCK_CHECK:')
    return parse_control_lock(text, rc)


def parse_idle_pose(text, rc):
    return parse_control_lock(text.replace('IDLE_POSE_CHECK:', 'CONTROL_LOCK_CHECK:'), rc)


def parse_control_lock(text, rc):
    match = _last_match(r'CONTROL_LOCK_CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    if rc != 0 and fail == 0:
        fail = 1
        status = 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_slot_check(text, rc):
    match = _last_match(r'SLOT_CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    if rc != 0 and fail == 0:
        fail = 1
        status = 'FAIL'
    return status, pas, warn, fail, match.group(0)



def parse_audio_hygiene(text, rc):
    match = _last_match(r'audio_hygiene: (PASS|FAIL) \((\d+) violation',
                        text)
    if not match:
        return None
    fail = int(match.group(2))
    status = 'PASS' if match.group(1) == 'PASS' and rc == 0 else 'FAIL'
    return status, 1 if status == 'PASS' else 0, 0, fail, match.group(0)


def parse_audio_regression(text, rc):
    match = _last_match(r'audio_regression: (\d+) PASS, (\d+) FAIL', text)
    if not match:
        return None
    pas, fail = int(match.group(1)), int(match.group(2))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    return status, pas, 0, fail, match.group(0)


def parse_mix_spec(text, rc):
    match = _last_match(r'MIX SPEC CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_door_seam_pixel(text, rc):
    match = _last_match(r'DOOR_SEAM_PIXEL_CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    if rc != 0 and fail == 0:
        fail = 1
        status = 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_door_integrity(text, rc):
    match = _last_match(r'DOOR INTEGRITY CHECK: issues=(\d+)', text)
    if not match:
        return None
    fail = int(match.group(1))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    return status, 0 if fail else 1, 0, fail, match.group(0)

def parse_takeover(text, rc):
    match = _last_match(r'TAKEOVER_CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    if rc != 0 and fail == 0:
        fail = 1
        status = 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_gg258_shop(text, rc):
    match = _last_match(r'GG-258 SHOP RULE CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_gg259_showdown(text, rc):
    match = _last_match(r'GG-259 SHONEN SHOWDOWN CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_gg259_binder(text, rc):
    match = _last_match(r'GG-259 PHONE BINDER CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_gg289_3c(text, code):
    """Parse tools/scene_check/gg289_release_3c_check.py output."""
    m = re.search(r'SUMMARY:\s*(\d+)\s*PASS,\s*(\d+)\s*FAIL', text or '')
    if m:
        ok, fail = int(m.group(1)), int(m.group(2))
        lines = [ln for ln in (text or '').splitlines() if ln.startswith('[FAIL]')][:8]
        status = 'PASS' if fail == 0 and code == 0 else 'FAIL'
        if code != 0 and fail == 0:
            fail = 1
        detail = f'{ok} pass, {fail} fail'
        if lines:
            detail += '; ' + '; '.join(lines)
        return status, ok, 0, fail, detail
    return 'FAIL', 0, 0, 1, f'unexpected output (exit {code}): ' + ' | '.join((text or '').splitlines()[-8:])


def parse_gg279_bath_cat(text, rc):
    match = _last_match(r'GG-279 BATH CAT CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_gg279_goda(text, rc):
    match = _last_match(r'GG-279 GODA PR A CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_gg279_3b(text, rc):
    match = _last_match(r'GG-279 RELEASE 3B CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_down_fit(text, rc):
    match = _last_match(r'DOWN_FIT CHECK: (\d+) PASS / (\d+) WARN / (\d+) FAIL', text)
    if not match:
        return None
    pas, warn, fail = int(match.group(1)), int(match.group(2)), int(match.group(3))
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    return status, pas, warn, fail, match.group(0)


def parse_people(text, rc, outdir):
    fail = warn = pas = None
    match = _last_match(r'fail=(\d+)\s+warn=(\d+)', text)
    if match:
        fail, warn = int(match.group(1)), int(match.group(2))
    report = os.path.join(outdir, 'people_report.json')
    if os.path.isfile(report):
        try:
            data = json.loads(open(report, encoding='utf-8').read())
        except (OSError, json.JSONDecodeError):
            data = None
        if isinstance(data, dict):
            passes = data.get('passes') or {}
            if isinstance(passes, dict):
                pas = sum(int(v) for v in passes.values())
            if fail is None:
                findings = data.get('findings') or []
                fail = sum(1 for row in findings if isinstance(row, dict) and row.get('sev') == 'fail')
                warn = sum(1 for row in findings if isinstance(row, dict) and row.get('sev') == 'warn')
    if fail is None:
        return None
    status = 'PASS' if fail == 0 and rc == 0 else 'FAIL'
    if rc != 0 and fail == 0:
        fail = 1
        status = 'FAIL'
    detail = match.group(0) if match else 'fail=%d warn=%d' % (fail, warn)
    return status, pas, warn, fail, detail


def parse_building(text, rc):
    match = _last_match(
        r'VERDICT\s+(PASS(?: \(with warnings\))?|FAIL)\s+(\{.*?\})',
        text,
    )
    if not match:
        return None

    def grab(key):
        found = re.search(r'''['"]%s['"]\s*:\s*(\d+)''' % key, match.group(2))
        return int(found.group(1)) if found else 0

    fail, warn, pas = grab('FAIL'), grab('WARN'), grab('PASS')
    status = 'FAIL' if fail or rc != 0 or match.group(1).startswith('FAIL') else 'PASS'
    if status == 'FAIL' and fail == 0:
        fail = 1
    detail = 'VERDICT %s %s' % (match.group(1), match.group(2))
    return status, pas, warn, fail, detail


def parse_balance(text, rc):
    match = _last_match(r'(?m)^VERDICT\s+(PASS|FAIL)\s+rows\s+(\d+)\s+fails\s+(\d+)\s*$', text)
    if not match:
        return None
    rows, fail = int(match.group(2)), int(match.group(3))
    pas = rows - fail
    if pas < 0:
        pas = 0
    status = 'FAIL' if fail or rc != 0 or match.group(1) == 'FAIL' else 'PASS'
    if status == 'FAIL' and fail == 0:
        fail = 1
    return status, pas, 0, fail, match.group(0).strip()


def parse_music(text, rc):
    match = _last_match(r'(?m)^VERDICT\s+(PASS|FAIL)\b(.*)$', text)
    if not match:
        return None
    rest = match.group(2)
    fails_on_line = re.search(r'\bfails\s+(\d+)', rest)
    warns_on_line = re.search(r'\bwarns\s+(\d+)', rest)
    if fails_on_line:
        fail = int(fails_on_line.group(1))
        warn = int(warns_on_line.group(1)) if warns_on_line else len(re.findall(r'(?m)^WARN\s+', text))
    else:
        fail = len(re.findall(r'(?m)^FAIL\s+', text))
        warn = len(re.findall(r'(?m)^WARN\s+', text))
        if match.group(1) == 'FAIL' and fail == 0:
            fail = 1
    status = 'FAIL' if fail or rc != 0 or match.group(1) == 'FAIL' else 'PASS'
    if status == 'FAIL' and fail == 0:
        fail = 1
    # Track totals are not a pass/warn/fail partition (one track can warn and fail).
    return status, None, warn, fail, match.group(0).strip()[:500]


def run_checker(name, cmd, root, timeout, parser):
    print('RUN %s' % name, flush=True)
    try:
        result = subprocess.run(
            cmd,
            cwd=str(root),
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            timeout=timeout,
            env=git_env(),
        )
    except subprocess.TimeoutExpired:
        return Row('FAIL', name, 'timed out after %ds' % timeout, 0, 0, 1)
    except OSError as exc:
        return Row('FAIL', name, 'could not run checker: %s' % exc, 0, 0, 1)
    text = decode(result.stdout).replace('\r\n', '\n').replace('\r', '\n')
    parsed = parser(text, result.returncode)
    if parsed is None:
        tail = '\n'.join(text.strip().splitlines()[-12:])[:800]
        return Row('FAIL', name, 'exit %d; no FAIL count\n%s' % (result.returncode, tail), 0, 0, 1)
    status, pas, warn, fail, detail = parsed
    if result.returncode != 0 and not fail:
        status = 'FAIL'
        fail = 1
        detail += ' (exit %d)' % result.returncode
    row = Row(status, name, detail, pas, warn, fail)
    if status == 'FAIL':
        evidence = []
        for line in text.splitlines():
            stripped = line.strip()
            if not stripped or 'FAIL' not in stripped or stripped in evidence:
                continue
            evidence.append(stripped[:300])
            if len(evidence) >= 8:
                break
        row.lines = evidence
    return row


def _people_tokens(value):
    return [part for part in re.split(r'[,/\s]+', str(value or '')) if part]


def people_finding_is_chapter1(finding):
    """True when a people_check finding involves a Chapter 1 character or room."""
    for token in _people_tokens(finding.get('who')):
        if token.lower() in CHAPTER1_PEOPLE_IDS:
            return True
    for token in _people_tokens(finding.get('where')):
        low = token.lower()
        if low in CHAPTER1_PEOPLE_ROOMS or low.startswith(CHAPTER1_ROOM_PREFIXES):
            return True
    return False


def classify_people_row(row, outdir):
    """Split a failed people_check row into Chapter 1 (blocking) and Chapter 2 findings.

    Returns (chapter1_findings, chapter2_findings). When the findings cannot be
    read, or the failure is a crash/timeout rather than reported findings, the
    row stays blocking (treated as Chapter 1 / shared).
    """
    report = os.path.join(outdir, 'people_report.json')
    try:
        data = json.loads(open(report, encoding='utf-8').read())
        findings = [f for f in (data.get('findings') or []) if isinstance(f, dict) and f.get('sev') == 'fail']
    except (OSError, ValueError, AttributeError):
        return None, None
    if not findings or not row.fail or len(findings) < row.fail:
        return None, None
    ch1 = [f for f in findings if people_finding_is_chapter1(f)]
    ch2 = [f for f in findings if not people_finding_is_chapter1(f)]
    return ch1, ch2


def _finding_text(f):
    return '%s | %s | %s' % (f.get('rule', ''), f.get('who', ''), f.get('where', ''))


def building_ids(root, explicit, full):
    if explicit is not None:
        return [part.strip() for part in explicit.split(',') if part.strip()]
    if not full:
        return []
    path = os.path.join(root, 'tools', 'building_check', 'buildings.json')
    try:
        data = json.loads(open(path, encoding='utf-8').read())
    except (OSError, json.JSONDecodeError) as exc:
        return exc
    if not isinstance(data, dict):
        return RuntimeError('buildings.json must be an object')
    return [key for key, value in data.items() if not str(key).startswith('_') and isinstance(value, dict)]


def optional_plan(args):
    people = bool(args.people or args.full)
    balance = bool(args.balance or args.full)
    music = bool(args.music or args.full)
    return people, balance, music


def run_build_checks(root, args):
    rows = []
    py = checker_python()
    decision = decide_chapter2(root, args)
    try:
        load_chapter2_policy().emit(decision)
    except Exception:
        print('CHAPTER 2 POLICY: ' + decision['summary'], flush=True)
    rows.extend(safety_revert_rows(root, args, decision))
    rows.extend(safety_snapshot_rows(root, args, decision))
    print('RUN js-syntax', flush=True)
    html, err = head_index_html(root)
    if err:
        rows.append(Row('FAIL', 'js-syntax', err, 0, 0, 1))
    else:
        rows.append(check_javascript_html(html))

    assembled = os.path.join(root, 'tools', 'chapter_split', 'check_assembled.py')
    if os.path.isfile(assembled):
        print('RUN check_assembled', flush=True)
        proc = subprocess.run([py, assembled, '--root', root], cwd=root, capture_output=True, text=True)
        detail = (proc.stdout or proc.stderr or '').strip().splitlines()
        detail = detail[-1] if detail else ('exit %s' % proc.returncode)
        if proc.returncode == 0:
            rows.append(Row('PASS', 'check_assembled', detail, 1, 0, 0))
        else:
            rows.append(Row('FAIL', 'check_assembled', detail, 0, 0, 1))

    out = tempfile.mkdtemp(prefix='ffd-codex-')
    codex = run_checker(
        'codex_check --static',
        [py, os.path.join(root, 'tools', 'codex_check', 'codex_check.py'), '--static', '--out', out],
        root,
        CODEX_TIMEOUT,
        parse_codex,
    )
    if codex.status != 'PASS':
        codex.detail = (codex.detail + '\nout ' + out).strip()
    else:
        shutil.rmtree(out, ignore_errors=True)
    codex.detail = (codex.detail + '\nvia ' + py).strip()
    rows.append(codex)
    cfc = os.path.join(root, 'tools', 'codex_check', 'codex_folio_check.py')
    if os.path.exists(cfc):
        rows.append(run_checker('codex_folio_check', [py, cfc], root, 180, parse_codex_folio))
    # GG-297 permanent New Game+ coverage guardrail (Ernest, Dec 21 2026): every saved progress key
    # (fresh(), runtime SAVE keys, separate localStorage keys) needs a recorded NG+ decision in
    # tools/ngplus_check/ngplus_decisions.json that matches what ngBuild really does. A new key with no
    # decision, a stale registry key or a contradiction fails; keys still waiting on Ernest's decision warn.
    ngc = os.path.join(root, 'tools', 'ngplus_check', 'ngplus_coverage.py')
    if os.path.exists(ngc):
        rows.append(run_checker('ngplus_coverage', [py, ngc, '--root', root], root, 180, parse_ngplus_coverage))
    else:
        rows.append(Row('FAIL', 'ngplus_coverage', 'tools/ngplus_check/ngplus_coverage.py missing', 0, 0, 1))
    # DOWN_FIT bottom-row guardrail (Dec 18 2026): a redrawn battle-down whose DOWN_FIT yb was not re-measured sinks under the floor.
    dfc = os.path.join(root, 'tools', 'sprite_check', 'down_fit_check.py')
    if os.path.exists(dfc):
        rows.append(run_checker('down_fit_check', [sys.executable, dfc, '--root', root], root, 300, parse_down_fit))
    # Character-slot guardrail (Issue #17, Dec 18 2026): W.ryo is the lead slot and W.aoi the follower slot.
    # Static scan of index.html plus a live Playwright Aoi-lead / Ryo-lead run of the Hunt Ban alley scenes.
    # GGD-529 permanent control-lock & lantern-stick guardrail: Music Room exit (v630TrainGate / sotaScared)
    # and Ch2 boss-alley .fftm lantern poles must never silently lock controls or swallow analog-stick drags.
    clc = os.path.join(root, 'tools', 'scene_check', 'control_lock_check.py')
    if os.path.exists(clc):
        rows.append(run_checker('control_lock_check', [py, clc, '--site', root], root, 900, parse_control_lock))
    else:
        rows.append(Row('FAIL', 'control_lock_check', 'tools/scene_check/control_lock_check.py missing', 0, 0, 1))
    kgc = os.path.join(root, 'tools', 'scene_check', 'ko_grounded_check.py')
    if os.path.exists(kgc):
        rows.append(run_checker('ko_grounded_check', [py, kgc, '--site', root], root, 1500, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            sum(1 for ln in out.splitlines() if ln.startswith('PASS ')), 0,
            max(sum(1 for ln in out.splitlines() if ln.startswith('FAIL ')), 0 if rc == 0 else 1),
            (out.strip().splitlines()[-1] if out.strip() else 'no output'),
        )))
    else:
        rows.append(Row('FAIL', 'ko_grounded_check', 'tools/scene_check/ko_grounded_check.py missing', 0, 0, 1))
    mzc = os.path.join(root, 'tools', 'scene_check', 'mizuno_progress_check.py')
    if os.path.exists(mzc):
        rows.append(run_checker('mizuno_progress_check', [py, mzc, '--site', root], root, 600, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            sum(1 for ln in out.splitlines() if ln.startswith('PASS ')), 0,
            max(sum(1 for ln in out.splitlines() if ln.startswith('FAIL ')), 0 if rc == 0 else 1),
            (out.strip().splitlines()[-1] if out.strip() else 'no output'),
        )))
    else:
        rows.append(Row('FAIL', 'mizuno_progress_check', 'tools/scene_check/mizuno_progress_check.py missing', 0, 0, 1))
    # GG-431: Mizuno final rules (Silence timer, Detention Ledger, Guard mitigation, combo on Crack, floor, Phase 2 red attacks)
    mzr = os.path.join(root, 'tools', 'scene_check', 'mizuno_phase2_rules_check.py')
    if os.path.exists(mzr):
        rows.append(run_checker('mizuno_phase2_rules_check', [py, mzr, '--site', root], root, 1200, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            sum(1 for ln in out.splitlines() if ln.startswith('PASS ')), 0,
            max(sum(1 for ln in out.splitlines() if ln.startswith('FAIL ')), 0 if rc == 0 else 1),
            (out.strip().splitlines()[-1] if out.strip() else 'no output'),
        )))
    else:
        rows.append(Row('FAIL', 'mizuno_phase2_rules_check', 'tools/scene_check/mizuno_phase2_rules_check.py missing', 0, 0, 1))
    # GG-444: Mizuno and Spirit Crack target indicators follow the target and Mizuno's form
    mtc = os.path.join(root, 'tools', 'scene_check', 'mizuno_target_chip_check.py')
    if os.path.exists(mtc):
        rows.append(run_checker('mizuno_target_chip_check', [py, mtc, '--site', root], root, 600, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            sum(1 for ln in out.splitlines() if ln.startswith('PASS ')), 0,
            max(sum(1 for ln in out.splitlines() if ln.startswith('FAIL ')), 0 if rc == 0 else 1),
            (out.strip().splitlines()[-1] if out.strip() else 'no output'),
        )))
    else:
        rows.append(Row('FAIL', 'mizuno_target_chip_check', 'tools/scene_check/mizuno_target_chip_check.py missing', 0, 0, 1))
    # GGD-566 permanent Aoi idle-stability guardrail (Erik, Dec 28-29, 2026): once Ryo stands still, Aoi must settle
    # outside his sprite box and never change facing, overlap him, move again, or stand on a blocked tile.
    aic = os.path.join(root, 'tools', 'scene_check', 'aoi_idle_stability_check.py')
    if os.path.exists(aic):
        rows.append(run_checker('aoi_idle_stability_check', [py, aic, '--site', root], root, 900, parse_aoi_idle))
    else:
        rows.append(Row('FAIL', 'aoi_idle_stability_check', 'tools/scene_check/aoi_idle_stability_check.py missing', 0, 0, 1))
    # GGD-566 permanent game-wide idle-pose guardrail (Erik, Dec 29, 2026): 2 s after Ryo stops (after a walk and after a sprint),
    # every visible stopped character (Ryo, Aoi, companions, nearby NPCs and bullies) must be painted on its standing / idle sheet
    # at a standing frame, never mid-stride or mid-run and never on a _jog / _run sheet.
    # Aoi core: while Ryo stands still, Aoi must not stop and then start moving again (settle creep), including the
    # placement repro and random real-input stops in c1a, c1b and dl_stacks.
    arc = os.path.join(root, 'tools', 'scene_check', 'aoi_settle_restart_check.py')
    if os.path.exists(arc):
        rows.append(run_checker('aoi_settle_restart_check', [py, arc, '--site', root], root, 900, parse_aoi_idle))
    else:
        rows.append(Row('FAIL', 'aoi_settle_restart_check', 'tools/scene_check/aoi_settle_restart_check.py missing', 0, 0, 1))
    # RL-20 permanent follower guardrail (Aoi core): real touch, Aoi following Ryo and Ryo following Aoi via #wSwap.
    # Fails on reroute reversals, unnatural facing flip-flops, a stopped follower not on its standing frame,
    # settle creep, and standing-frame slide.
    afr = os.path.join(root, 'tools', 'scene_check', 'aoi_follower_regression_check.py')
    if os.path.exists(afr):
        rows.append(run_checker('aoi_follower_regression_check', [py, afr, '--site', root], root, 1200, parse_aoi_idle))
    else:
        rows.append(Row('FAIL', 'aoi_follower_regression_check', 'tools/scene_check/aoi_follower_regression_check.py missing', 0, 0, 1))
    ipc = os.path.join(root, 'tools', 'scene_check', 'idle_pose_check.py')
    if os.path.exists(ipc):
        rows.append(run_checker('idle_pose_check', [py, ipc, '--site', root], root, 900, parse_idle_pose))
    else:
        rows.append(Row('FAIL', 'idle_pose_check', 'tools/scene_check/idle_pose_check.py missing', 0, 0, 1))
    fvc = os.path.join(root, 'tools', 'scene_check', 'ch1_subboss_fighter_visible_check.py')
    if os.path.exists(fvc):
        rows.append(run_checker('ch1_subboss_fighter_visible_check', [py, fvc, '--site', root], root, 1200, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            sum(1 for ln in out.splitlines() if ln.startswith('PASS ch1_subboss_fighter_visible_check ')), 0,
            max(sum(1 for ln in out.splitlines() if ln.startswith('FAIL ch1_subboss_fighter_visible_check ')), 0 if rc == 0 else 1),
            (out.strip().splitlines()[-1] if out.strip() else 'no output'),
        )))
    else:
        rows.append(Row('FAIL', 'ch1_subboss_fighter_visible_check', 'tools/scene_check/ch1_subboss_fighter_visible_check.py missing', 0, 0, 1))
    ppc = os.path.join(root, 'tools', 'scene_check', 'pickup_prop_check.py')
    if os.path.exists(ppc):
        rows.append(run_checker('pickup_prop_check', [py, ppc, '--site', root], root, 300, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'pickup_prop_check', 'tools/scene_check/pickup_prop_check.py missing', 0, 0, 1))
    ebac = os.path.join(root, 'tools', 'scene_check', 'event_bully_ambush_check.py')
    if os.path.exists(ebac):
        rows.append(run_checker('event_bully_ambush_check', [py, ebac, '--site', root], root, 1500, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'event_bully_ambush_check', 'tools/scene_check/event_bully_ambush_check.py missing', 0, 0, 1))
    cbo = os.path.join(root, 'tools', 'scene_check', 'ch1_bully_oneshot_check.py')
    if os.path.exists(cbo):
        rows.append(run_checker('ch1_bully_oneshot_check', [py, cbo, '--site', root], root, 600, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'ch1_bully_oneshot_check', 'tools/scene_check/ch1_bully_oneshot_check.py missing', 0, 0, 1))
    ngns = os.path.join(root, 'tools', 'scene_check', 'new_game_no_skip_check.py')
    if os.path.exists(ngns):
        rows.append(run_checker('new_game_no_skip_check', [py, ngns, '--site', root], root, 300, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'new_game_no_skip_check', 'tools/scene_check/new_game_no_skip_check.py missing', 0, 0, 1))
    lchk = os.path.join(root, 'tools', 'regression_check', 'ledger_check.py')
    for cname, relpath, tout in [
        ('overworld_sheet_size_check', os.path.join('tools', 'sprite_check', 'overworld_sheet_size_check.py'), 120),
        ('ambush_silhouette_check', os.path.join('tools', 'scene_check', 'ambush_silhouette_check.py'), 300),
        ('collector_card_check', os.path.join('tools', 'scene_check', 'collector_card_check.py'), 300),
        ('mizuno_gouki_pa_check', os.path.join('tools', 'scene_check', 'mizuno_gouki_pa_check.py'), 600),
        ('no_rect_glow_check', os.path.join('tools', 'scene_check', 'no_rect_glow_check.py'), 300),
        ('zhi_closeup_check', os.path.join('tools', 'zhi_check', 'zhi_closeup_check.py'), 300),
        ('kbc_chord_raven_check', os.path.join('tools', 'kbc_check', 'kbc_chord_raven_check.py'), 240),
    ]:
        cpath = os.path.join(root, relpath)
        if os.path.exists(cpath):
            rows.append(run_checker(cname, [py, cpath], root, tout, lambda out, rc: (
                'PASS' if rc == 0 else 'FAIL',
                1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
                (out.strip().splitlines()[-1] if out.strip() else 'no output')
            )))
        else:
            rows.append(Row('FAIL', cname, relpath + ' missing', 0, 0, 1))
    if os.path.exists(lchk):
        rows.append(run_checker('ledger_check', [py, lchk, '--site', root], root, 120, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'ledger_check', 'tools/regression_check/ledger_check.py missing', 0, 0, 1))
    slc = os.path.join(root, 'tools', 'slot_check', 'slot_check.py')
    if os.path.exists(slc):
        rows.append(run_checker('slot_check', [py, slc, '--site', root], root, 900, parse_slot_check))
    # GG-258 permanent Shop & Move-Learning Rule (Dec 19 2026): no shop, vendor or gacha in Ch1 / Ch2 may sell
    # battle cards, card capsules or Spirit Essence. Fast static scan of every shop stock table in index.html.
    gsc = os.path.join(root, 'tools', 'scene_check', 'gg258_shop_rule_check.py')
    if os.path.exists(gsc):
        rows.append(run_checker('gg258_shop_rule --static', [py, gsc, '--site', root, '--static'], root, 300, parse_gg258_shop))
    else:
        rows.append(Row('FAIL', 'gg258_shop_rule --static', 'tools/scene_check/gg258_shop_rule_check.py missing', 0, 0, 1))
    # GG-259 permanent Shonen Showdown guardrail (Release 2, Dec 20 2026): 19 SF2 Turbo assets, locked Six Realms
    # roster / move names, Lucien 0 block chip, Magnus walk floor 60, 30 character-locked SS_MODS with the 6 Ch2
    # starters, 60 non-battle SS_CARDS, Endo post-clear depot stock and the dclock dh_cards2 Collector Card pickup.
    g9c = os.path.join(root, 'tools', 'scene_check', 'gg259_shonen_showdown_check.py')
    if os.path.exists(g9c):
        rows.append(run_checker('gg259_shonen_showdown --static', [py, g9c, '--site', root, '--static'], root, 300, parse_gg259_showdown))
    else:
        rows.append(Row('FAIL', 'gg259_shonen_showdown --static', 'tools/scene_check/gg259_shonen_showdown_check.py missing', 0, 0, 1))
    # GG-259 permanent Phone Binder Viewer guardrail (Release 2 wrap, Dec 21 2026): Menu > More > Card Binder on the
    # 390x844 phone in Ch1 and Ch2, 60 Vol. I sleeves, realm filters summing to 60, fresh/partial/full counters,
    # locked sleeves without lore spoilers, detail modal art/lore/Prev/Next/Close, no overflow, battle deck untouched.
    gpb = os.path.join(root, 'tools', 'scene_check', 'gg259_phone_binder_check.py')
    if os.path.exists(gpb):
        rows.append(run_checker('gg259_phone_binder --static', [py, gpb, '--site', root, '--static'], root, 300, parse_gg259_binder))
    else:
        rows.append(Row('FAIL', 'gg259_phone_binder --static', 'tools/scene_check/gg259_phone_binder_check.py missing', 0, 0, 1))

    # GG-279 permanent guardrail (Release 3 PR A): Goda's 3-street flow, Kitsune-no-Yu bathhouse,
    # Alley Cat freeOpen on HQ guards, post-Goda cinematic, 2-room post-clear revisit, varied post-takeover dialogue.
    gg279 = os.path.join(root, 'tools', 'scene_check', 'gg279_goda_pr_a_check.py')
    if os.path.exists(gg279):
        rows.append(run_checker('gg279_goda_pr_a --static', [py, gg279, '--site', root, '--static'], root, 300, parse_gg279_goda))
    else:
        rows.append(Row('FAIL', 'gg279_goda_pr_a --static', 'tools/scene_check/gg279_goda_pr_a_check.py missing', 0, 0, 1))

    # GG-279 permanent guardrail (Release 3B): Ban #2/#3 fixes, Gym & Hotel polish,
    # Equipment .dslot absolute CSS rule + 390x844 menu viewport bounds, and Codex unlocks.
    gg279_3b = os.path.join(root, 'tools', 'scene_check', 'gg279_release_3b_check.py')
    if os.path.exists(gg279_3b):
        rows.append(run_checker('gg279_release_3b --static', [py, gg279_3b, '--site', root, '--static'], root, 300, parse_gg279_3b))
    else:
        rows.append(Row('FAIL', 'gg279_release_3b --static', 'tools/scene_check/gg279_release_3b_check.py missing', 0, 0, 1))

    # GGD-471 permanent guardrail (Erik t2729u / t2730u): Kitsune-no-Yu Bath Hall ginger tabby ledge cat.
    # Old baked cat removed, live sprite at the same anchor (2200, 598), module inside the world IIFE, no talk bubble or
    # dialogue for the cat, multi-frame run cycle (no_sprite_sliding), FFF_BUILD / #ver unchanged.
    gbc = os.path.join(root, 'tools', 'scene_check', 'gg279_bath_cat_check.py')
    if os.path.exists(gbc):
        rows.append(run_checker('gg279_bath_cat --static', [py, gbc, '--site', root, '--static'], root, 300, parse_gg279_bath_cat))
    else:
        rows.append(Row('FAIL', 'gg279_bath_cat --static', 'tools/scene_check/gg279_bath_cat_check.py missing', 0, 0, 1))

    # GG-287 + GG-289 permanent guardrail (Release 3C): 60 Collector's Folio Vol. I card WebPs + lore_60.json,
    # global #E6D3AD/#181512 active-tab color rule, zero non-absolute .dslot, BG3 checkpoint autosave,
    # Tap to look › Key Items, NG+ Title-Screen-only, dynamic Version matching window.FFF_BUILD.
    gg289 = os.path.join(root, 'tools', 'scene_check', 'gg289_release_3c_check.py')
    if os.path.exists(gg289):
        rows.append(run_checker('gg289_release_3c --static', [py, gg289, '--static'], root, 300, parse_gg289_3c))
    else:
        rows.append(Row('FAIL', 'gg289_release_3c --static', 'tools/scene_check/gg289_release_3c_check.py missing', 0, 0, 1))

    # Street-takeover faction-match guardrail (GG-245 PR T1, Issue #31): every controlling faction's
    # CH2_TAKEOVER_FACTIONS spec maps its corrupted citizens, callouts, props / markers and street beats
    # to that faction only; includes a negative self-test that injects Nails content under Masa.
    tkc = os.path.join(root, 'tools', 'takeover_check', 'takeover_check.py')
    if os.path.exists(tkc):
        rows.append(run_checker('takeover_check', [sys.executable, tkc, '--root', root], root, 720, parse_takeover))

    # v6.7.31 (GGD-523): Standing Audio Mixing Spec + Final battle-voice spec, permanent Audio Regression Gate,
    # and the single building/door integrity check extended with interior furniture overlap, doorway edge
    # clipping and world/ vs assets/img lie-sprite sync (Erik, Dec 26 2026).
    arc = os.path.join(root, 'tools', 'audio_check', 'audio_regression.py')
    if os.path.exists(arc):
        rows.append(run_checker('audio_regression', [py, arc], root, 900, parse_audio_regression))
    else:
        rows.append(Row('FAIL', 'audio_regression', 'tools/audio_check/audio_regression.py missing', 0, 0, 1))
    # GG-415 (Ernest, Dec 30 2026): static audio hygiene, every sound goes through window.AUDIO (docs/AUDIO_STANDARD.md).
    ahc = os.path.join(root, 'tools', 'audio_check', 'audio_hygiene.py')
    if os.path.exists(ahc):
        rows.append(run_checker('audio_hygiene', [py, ahc, '--site', root], root, 120, parse_audio_hygiene))
    else:
        rows.append(Row('FAIL', 'audio_hygiene', 'tools/audio_check/audio_hygiene.py missing', 0, 0, 1))
    msc = os.path.join(root, 'tools', 'audio_check', 'mix_spec_check.py')
    if os.path.exists(msc):
        rows.append(run_checker('mix_spec_check', [py, msc, '--site', root], root, 900, parse_mix_spec))
    else:
        rows.append(Row('FAIL', 'mix_spec_check', 'tools/audio_check/mix_spec_check.py missing', 0, 0, 1))
    # Permanent pixel-level door repaint seam check (Erik, Dec 28 2026): 5 named detectors
    # (discoloring, leftover_door_parts, extra_wall_piece, broken_wall_border, floor_strip_in_wall)
    # + wkitbg mirror sync across all 73 interior rooms & historical door footprints.
    dsp = os.path.join(root, 'tools', 'scene_check', 'door_seam_pixel_check.py')
    if os.path.exists(dsp):
        rows.append(run_checker('door_seam_pixel_check', [py, dsp, '--root', root], root, 300, parse_door_seam_pixel))
    else:
        rows.append(Row('FAIL', 'door_seam_pixel_check', 'tools/scene_check/door_seam_pixel_check.py missing', 0, 0, 1))
    dic = os.path.join(root, 'tools', 'door_check', 'door_integrity_check.py')
    if os.path.exists(dic):
        rows.append(run_checker('door_integrity_check', [py, dic], root, 900, parse_door_integrity))
    else:
        rows.append(Row('FAIL', 'door_integrity_check', 'tools/door_check/door_integrity_check.py missing', 0, 0, 1))
    # v6.7.48 permanent indoor-smog guardrail (Ernest, Dec 28 2026): outdoor Ch1 purple smog (#smogCv / smogRender)
    # must never render or run per-frame inside any building/interior room (Ch1 or Ch2), while staying active outdoors.
    isc = os.path.join(root, 'tools', 'smog_check', 'indoor_smog_check.py')
    if os.path.exists(isc):
        rows.append(run_checker('indoor_smog_check', [py, isc, '--site', root], root, 300, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'indoor_smog_check', 'tools/smog_check/indoor_smog_check.py missing', 0, 0, 1))
    # v6.7.49 permanent battle-ambient guardrail (Erik, Dec 29 2026): every redrawn Ch1 battle backdrop in
    # window.BFX.AMBIENT must animate every declared layer in real-input battle while staying behind fighters and on budget.
    bac = os.path.join(root, 'tools', 'scene_check', 'battle_ambient_check.py')
    if os.path.exists(bac):
        rows.append(run_checker('battle_ambient_check', [py, bac, '--site', root], root, 300, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'battle_ambient_check', 'tools/scene_check/battle_ambient_check.py missing', 0, 0, 1))
    bkc = os.path.join(root, 'tools', 'scene_check', 'bully_kn_design_check.py')
    if os.path.exists(bkc):
        rows.append(run_checker('bully_kn_design_check', [py, bkc], root, 300, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'bully_kn_design_check', 'tools/scene_check/bully_kn_design_check.py missing', 0, 0, 1))
    cfc = os.path.join(root, 'tools', 'scene_check', 'ch1_face_check.py')
    if os.path.exists(cfc):
        rows.append(run_checker('ch1_face_check', [py, cfc], root, 300, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'ch1_face_check', 'tools/scene_check/ch1_face_check.py missing', 0, 0, 1))
    # GG-439 (Ernest, Dec 31 2026): overworld bully*_lie uses plain face; battle-KO bf_bully*_fig_down uses painted beaten face.
    bls = os.path.join(root, 'tools', 'scene_check', 'bully_lie_split_check.py')
    if os.path.exists(bls):
        rows.append(run_checker('bully_lie_split_check', [py, bls, '--site', root], root, 300, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'bully_lie_split_check', 'tools/scene_check/bully_lie_split_check.py missing', 0, 0, 1))

    # GG-419 (Ernest, Dec 30 2026): life-state rule. A character taken or killed in the story (Ota, drained in Gouki's
    # Nurse's Office raid) must never spawn alive afterwards (the Class 1-A OTA_NPC ghost). Static, no browser.
    lsc = os.path.join(root, 'tools', 'people_check', 'life_state_check.py')
    if os.path.exists(lsc):
        rows.append(run_checker('life_state_check', [py, lsc, '--site', root], root, 120, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'life_state_check', 'tools/people_check/life_state_check.py missing', 0, 0, 1))
    # Ernest, Dec 30 2026: Chapter 1 first-aid boxes must stay in the game. Static, no browser.
    fac = os.path.join(root, 'tools', 'firstaid_check', 'firstaid_boxes_check.py')
    if os.path.exists(fac):
        rows.append(run_checker('firstaid_boxes_check', [py, fac, '--site', root], root, 120, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            sum(1 for ln in out.splitlines() if ln.startswith('PASS firstaid_boxes ')), 0,
            max(sum(1 for ln in out.splitlines() if ln.startswith('FAIL firstaid_boxes ')), 0 if rc == 0 else 1),
            (out.strip().splitlines()[-1] if out.strip() else 'no output'),
        )))
    else:
        rows.append(Row('FAIL', 'firstaid_boxes_check', 'tools/firstaid_check/firstaid_boxes_check.py missing', 0, 0, 1))
    # GG-422 (Ernest, Dec 30 2026): Chapter 1 v6.7.52 FPS / smoothness baseline (docs/PERF_STANDARD.md).
    # Re-measures outdoor Ch1 overworld, Library Reading Hall, and Nurse's Office at 390x844 DPR 3.
    pbc = os.path.join(root, 'tools', 'perf_check', 'perf_baseline_check.py')
    if os.path.exists(pbc):
        rows.append(run_checker('perf_baseline_check', [py, pbc, '--site', root], root, 420, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            sum(1 for ln in out.splitlines() if ln.startswith('PASS perf_baseline ')), 0,
            max(sum(1 for ln in out.splitlines() if ln.startswith('FAIL perf_baseline ')), 0 if rc == 0 else 1),
            (out.strip().splitlines()[-1] if out.strip() else 'no output'),
        )))
    else:
        rows.append(Row('FAIL', 'perf_baseline_check', 'tools/perf_check/perf_baseline_check.py missing', 0, 0, 1))
    # GG-419 (Ernest, Dec 30 2026): scene-door rule. During a scripted scene the door-hold never re-places actors. Static.
    sdc = os.path.join(root, 'tools', 'scene_check', 'scene_door_rule_check.py')
    if os.path.exists(sdc):
        rows.append(run_checker('scene_door_rule_check', [py, sdc, '--site', root], root, 120, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'scene_door_rule_check', 'tools/scene_check/scene_door_rule_check.py missing', 0, 0, 1))

    # Dec 30 2026: Boss Phase 1 overworld effects (Spirit Crack, aura, sigil, props) must stay in their allowlisted boss room and never leak into #wisp across rooms.
    bpl = os.path.join(root, 'tools', 'scene_check', 'boss_p1_scene_leak_check.py')
    if os.path.exists(bpl):
        rows.append(run_checker('boss_p1_scene_leak_check', [py, bpl, '--site', root], root, 180, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            sum(1 for ln in out.splitlines() if ln.startswith('PASS ')), 0,
            max(sum(1 for ln in out.splitlines() if ln.startswith('FAIL ')), 0 if rc == 0 else 1),
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'boss_p1_scene_leak_check', 'tools/scene_check/boss_p1_scene_leak_check.py missing', 0, 0, 1))

    # Dec 31 2026 (GG-448): Sota is absent from the Chapter 1 Hallway until after the Music Room piano scene.
    shp = os.path.join(root, 'tools', 'scene_check', 'sota_hall_presence_check.py')
    if os.path.exists(shp):
        rows.append(run_checker('sota_hall_presence_check', [py, shp, '--site', root], root, 300, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            sum(1 for ln in out.splitlines() if ln.startswith('PASS:')), 0,
            max(sum(1 for ln in out.splitlines() if ln.startswith('FAIL:')), 0 if rc == 0 else 1),
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'sota_hall_presence_check', 'tools/scene_check/sota_hall_presence_check.py missing', 0, 0, 1))

    # Dec 31 2026 (GG-446): one win-voice system, the paired KO exchange.
    vvs = os.path.join(root, 'tools', 'scene_check', 'victory_voice_single_check.py')
    if os.path.exists(vvs):
        rows.append(run_checker('victory_voice_single_check', [py, vvs, '--site', root], root, 1200, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            sum(1 for ln in out.splitlines() if ln.startswith('PASS ')), 0,
            max(sum(1 for ln in out.splitlines() if ln.startswith('FAIL ')), 0 if rc == 0 else 1),
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'victory_voice_single_check', 'tools/scene_check/victory_voice_single_check.py missing', 0, 0, 1))

    # Ernest, Dec 29 2026: FFX-style voicing. Removed optional-interaction clips stay deleted;
    # shared story uses, Fight B coaching and retained story lines remain voiced.
    ffx = os.path.join(root, 'tools', 'voice_check', 'ffx_silence_check.py')
    if os.path.exists(ffx):
        rows.append(run_checker('ffx_silence_check', [py, ffx, '--site', root], root, 600, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'ffx_silence_check', 'tools/voice_check/ffx_silence_check.py missing', 0, 0, 1))

    dull = os.path.join(root, 'tools', 'voice_check', 'aoi_dull_scene_check.py')
    if os.path.exists(dull):
        rows.append(run_checker('aoi_dull_scene_check', [py, dull, '--site', root], root, 300, lambda out, rc: (
            'PASS' if rc == 0 else 'FAIL',
            1 if rc == 0 else 0, 0, 0 if rc == 0 else 1,
            (out.strip().splitlines()[-1] if out.strip() else 'no output')
        )))
    else:
        rows.append(Row('FAIL', 'aoi_dull_scene_check', 'tools/voice_check/aoi_dull_scene_check.py missing', 0, 0, 1))

    try:
        buildings = building_ids(root, args.buildings, args.full)
    except SystemExit:
        raise
    # Shared changes must run the Chapter 2 building checks even on a default gate run.
    if (decision['blocking'] and not isinstance(buildings, Exception)
            and args.buildings is None and CHAPTER2_REPORT_ONLY_BUILDINGS):
        registered = building_ids(root, None, True)
        if isinstance(registered, Exception):
            buildings = registered
        else:
            buildings.extend(bid for bid in registered
                             if bid in CHAPTER2_REPORT_ONLY_BUILDINGS and bid not in buildings)
    people, balance, music = optional_plan(args)
    if isinstance(buildings, Exception):
        rows.append(Row('FAIL', 'buildings', str(buildings), 0, 0, 1))
        buildings = []
    if buildings:
        script = os.path.join(root, 'tools', 'building_check', 'building_check.py')
        for bid in buildings:
            if bid in CHAPTER2_REPORT_ONLY_BUILDINGS and decision['skip'] and args.buildings is None:
                rows.append(Row('SKIP', 'building_check %s' % bid,
                                'skipped by Chapter 2 policy: ' + decision['summary']))
                continue
            bout = tempfile.mkdtemp(prefix='ffd-bldg-')
            row = run_checker(
                'building_check %s' % bid,
                [py, script, '--building', bid, '--site', root, '--out', bout],
                root,
                BUILDING_TIMEOUT,
                parse_building,
            )
            if row.status == 'PASS':
                shutil.rmtree(bout, ignore_errors=True)
            else:
                row.detail = (row.detail + '\nout ' + bout).strip()
            if bid in CHAPTER2_REPORT_ONLY_BUILDINGS and row.status == 'FAIL' and not decision['blocking']:
                row.report_only = True
            rows.append(row)
    elif not args.full and args.buildings is None:
        rows.append(Row('SKIP', 'buildings', 'not requested'))

    if people:
        pout = tempfile.mkdtemp(prefix='ffd-people-')
        script = os.path.join(root, 'tools', 'people_check', 'people_check.py')

        def parse(text, rc, _out=pout):
            return parse_people(text, rc, _out)

        row = run_checker(
            'people_check',
            [py, script, '--site', root, '--out', pout],
            root,
            PEOPLE_TIMEOUT,
            parse,
        )
        if row.status == 'PASS':
            shutil.rmtree(pout, ignore_errors=True)
        else:
            row.detail = (row.detail + '\nout ' + pout).strip()
        if CHAPTER2_PEOPLE_REPORT_ONLY and row.status == 'FAIL':
            ch1, ch2 = classify_people_row(row, pout)
            if ch1 is None:
                row.lines.append('people_check findings could not be split by chapter; failure still blocks')
            else:
                row.people_split = (ch1, ch2)
                if not ch1 and not decision['blocking']:
                    row.report_only = True
        rows.append(row)
    else:
        rows.append(Row('SKIP', 'people_check', 'not requested'))

    if balance:
        script = os.path.join(root, 'tools', 'balance_check', 'balance_check.py')
        rows.append(run_checker(
            'balance_check',
            [py, script, '--site', root],
            root,
            BALANCE_TIMEOUT,
            parse_balance,
        ))
    else:
        rows.append(Row('SKIP', 'balance_check', 'not requested'))

    if music:
        static_script = os.path.join(root, 'tools', 'music_check', 'music_check.py')
        runtime_script = os.path.join(root, 'tools', 'music_check', 'music_runtime_check.py')
        rows.append(run_checker(
            'music_check',
            [py, static_script, '--site', root],
            root,
            MUSIC_TIMEOUT,
            parse_music,
        ))
        mout = tempfile.mkdtemp(prefix='ffd-music-')
        row = run_checker(
            'music_runtime_check',
            [py, runtime_script, '--site', root, '--out', mout],
            root,
            MUSIC_RUNTIME_TIMEOUT,
            parse_music,
        )
        if row.status == 'PASS':
            shutil.rmtree(mout, ignore_errors=True)
        else:
            row.detail = (row.detail + '\nout ' + mout).strip()
        rows.append(row)
    else:
        rows.append(Row('SKIP', 'music_check', 'not requested'))
    print('RUN aoi facing (rendered data-dir)', flush=True)
    rows.append(check_aoi_facing(root))
    return rows


OPEN_PRS_REPO = 'spirit-detective-gwent/ffd-d7f7fe8b8c9f49e6'
OPEN_PRS_IGNORE = ('origin/HEAD', 'origin/main', 'origin/gh-pages')
GH_TIMEOUT = 60
FETCH_TIMEOUT = 120


def detect_github_repo(root):
    """owner/name from the origin remote URL, else the known repo."""
    try:
        p = git(root, ['remote', 'get-url', 'origin'])
    except (OSError, subprocess.TimeoutExpired):
        return OPEN_PRS_REPO
    url = decode(p.stdout).strip()
    m = re.search(r'github\.com[:/]+([^/]+)/([^/]+?)(?:\.git)?/?$', url)
    if p.returncode == 0 and m:
        return '%s/%s' % (m.group(1), m.group(2))
    return OPEN_PRS_REPO


def query_open_prs(root):
    """Return (prs, error). prs is a list of dicts; error is set when gh failed."""
    if not shutil.which('gh'):
        return None, 'gh is not installed'
    repo = detect_github_repo(root)
    cmd = [
        'gh', 'pr', 'list', '-R', repo, '--state', 'open', '--limit', '100',
        '--json', 'number,title,headRefName,url',
    ]
    env = os.environ.copy()
    env['GH_PAGER'] = 'cat'
    env['NO_COLOR'] = '1'
    try:
        p = subprocess.run(cmd, cwd=str(root), capture_output=True, timeout=GH_TIMEOUT, env=env)
    except subprocess.TimeoutExpired:
        return None, 'gh pr list timed out after %d s' % GH_TIMEOUT
    except OSError as exc:
        return None, 'could not run gh: %s' % exc
    if p.returncode != 0:
        err = decode(p.stderr).strip().splitlines()
        return None, 'gh pr list failed: %s' % (err[0][:200] if err else 'exit %d' % p.returncode)
    try:
        data = json.loads(decode(p.stdout) or '[]')
    except ValueError as exc:
        return None, 'gh pr list returned invalid JSON: %s' % exc
    if not isinstance(data, list):
        return None, 'gh pr list returned unexpected JSON'
    return [item for item in data if isinstance(item, dict)], None


def unmerged_origin_branches(root):
    """Return (branches, fetch_note, error). branches are origin/* names."""
    fetch_note = ''
    try:
        fetched = git(root, ['fetch', '--quiet', '--prune', 'origin'], timeout=FETCH_TIMEOUT)
        if fetched.returncode != 0:
            fetch_note = 'git fetch origin --prune failed; using last fetched origin refs'
    except (OSError, subprocess.TimeoutExpired):
        fetch_note = 'git fetch origin --prune failed or timed out; using last fetched origin refs'
    try:
        listed = git(root, ['branch', '-r', '--no-merged', 'HEAD'])
    except (OSError, subprocess.TimeoutExpired):
        return [], fetch_note, 'could not list remote branches'
    if listed.returncode != 0:
        return [], fetch_note, decode(listed.stderr).strip() or 'git branch -r --no-merged failed'
    names = []
    for line in decode(listed.stdout).splitlines():
        name = line.strip()
        if '->' in name:
            continue
        if name.startswith('origin/') and name not in names:
            names.append(name)
    return names, fetch_note, None


def check_open_prs(root, allow):
    """open-prs row: open GitHub PRs plus loose unmerged origin/* branches."""
    prs, pr_error = query_open_prs(root)
    branches, fetch_note, branch_error = unmerged_origin_branches(root)
    lines = []
    pr_heads = set()
    for pr in prs or []:
        head = str(pr.get('headRefName') or '')
        pr_heads.add(head)
        lines.append('#%s %s (%s)' % (pr.get('number', '?'), str(pr.get('title') or '').strip(), head))
    loose = []
    for name in branches:
        if name in OPEN_PRS_IGNORE:
            continue
        if name[len('origin/'):] in pr_heads:
            continue
        loose.append(name)
    for name in loose:
        lines.append('unmerged branch: %s' % name)
    n_prs = len(prs or [])
    notes = []
    if fetch_note:
        notes.append(fetch_note)
    if branch_error:
        notes.append(branch_error)
    found = n_prs + len(loose)
    if found:
        status = 'WARN' if allow else 'FAIL'
        detail = '%d open PR(s), %d loose unmerged origin branch(es)' % (n_prs, len(loose))
        if allow:
            detail += '; allowed by --allow-open-prs'
        else:
            detail += '; merge or close them, or pass --allow-open-prs'
    elif pr_error or branch_error:
        status = 'WARN'
        detail = 'no loose unmerged origin branches'
    else:
        status = 'PASS'
        detail = '0 open PRs, 0 loose unmerged origin branches'
    if pr_error:
        notes.append('open PR query unavailable (%s); checked local origin refs only' % pr_error)
        if status == 'PASS':
            status = 'WARN'
    if notes:
        detail += '; ' + '; '.join(notes)
    return Row(
        status,
        'open-prs',
        detail,
        1 if status == 'PASS' else 0,
        1 if status == 'WARN' else 0,
        1 if status == 'FAIL' else 0,
        lines=lines,
    )


AOI_FACE_SCRIPT = r'''
# v6.7.14 rendered Aoi facing check (embedded copy lives in tools/pagesite/release_gate.py)
import functools, http.server, socketserver, threading, sys, os, json
sys.dont_write_bytecode = True
ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else '.')
sys.path.insert(0, os.path.join(ROOT, 'tools', 'ngplus_check'))
from ngplus_check import make_legacy_save, make_populated_save
from playwright.sync_api import sync_playwright
VW, VH = 390, 844
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
HOOK_FROM = 'root.FFF_13U = { CONTEST'
def hook(pg):
    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read().replace(HOOK_FROM, 'root.__ev=function(s){return eval(s)};' + HOOK_FROM, 1)
    pg.route('**/index.html', lambda route: route.fulfill(body=html, content_type='text/html'))
def ev(pg, code):
    return pg.evaluate("(c)=>{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.parse(JSON.stringify(r===undefined?null:r))}catch(e){return String(r)}}", code)
def tap_text(pg, pattern):
    c = pg.evaluate("""(pat)=>{var re=new RegExp(pat);var b=[...document.querySelectorAll('button,[role=button],.dnext')].filter(e=>re.test((e.textContent||'').trim()));
      for (var e of b){var r=e.getBoundingClientRect(); if(r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden') return [r.x+r.width/2,r.y+r.height/2];} return null}""", pattern)
    if c: pg.touchscreen.tap(c[0], c[1]); return True
    return False
def settle(pg, max_taps=40):
    st = {}
    for i in range(max_taps):
        st = ev(pg, "(function(){return {dlg:!!W.dlg, cut:!!W.cut, dlgon:document.getElementById('wdlg').classList.contains('on')}})()")
        if not st['dlg'] and not st['cut'] and not st['dlgon']: return st
        if not (tap_text(pg, '^Next') or tap_text(pg, '^Skip') or tap_text(pg, '^(Continue|OK|Close)')): pg.touchscreen.tap(VW/2, VH*0.8)
        pg.wait_for_timeout(450)
    return st
JUMP_PX = 24.0  # v6.7.14 fix2: any single-frame Aoi jump above this fails (a followSnapBeside teleport is 87-290 px)
def max_jump(rec):
    mx = 0.0; at = None; big = []
    for i in range(1, len(rec)):
        pr, cu = rec[i-1], rec[i]
        if len(cu) > 9 and len(pr) > 9 and cu[9] != pr[9]: continue  # room change
        step = ((cu[3]-pr[3])**2 + (cu[4]-pr[4])**2) ** 0.5
        if step > mx: mx = step; at = i
        if step > JUMP_PX: big.append((i, round(step, 1)))
    return mx, at, big
REC = "(function(){window.FFF_NO_SPAWN=true;window.FFF_AMB=false;window.FFF_AMBUSH=false;window.__rec=[];window.__recOn=true;function s(){if(!window.__recOn)return;var a=W.aoi,r=W.ryo;window.__rec.push([+r.x.toFixed(1),+r.y.toFixed(1),r.dir,+a.x.toFixed(2),+a.y.toFixed(2),a.dir,a.el.getAttribute('data-dir'),!!a.moving,!!r.moving,W.inside&&W.inside.id,okAt(a.x,a.y)?1:0]);requestAnimationFrame(s)}requestAnimationFrame(s)})()"
plan = [('walk','ArrowRight'),('walk','ArrowLeft'),('walk','ArrowDown'),('walk','ArrowUp'),('run','ArrowRight'),('run','ArrowLeft'),('run','ArrowDown'),('run','ArrowUp')]
WANT = {'ArrowRight':'2','ArrowLeft':'1','ArrowDown':'0','ArrowUp':'3'}
NAME = {'0':'down','1':'left','2':'right','3':'up'}
results = []; bad = 0; errs = []
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width':VW,'height':VH}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = c.new_page(); pg.on('pageerror', lambda e: errs.append(str(e))); hook(pg)
    pg.goto(url, wait_until='domcontentloaded')
    pg.evaluate("(sv)=>{localStorage.clear(); localStorage.setItem('fff_world', JSON.stringify(sv));}", make_legacy_save())
    pg.reload(wait_until='load'); pg.wait_for_timeout(2500); pg.touchscreen.tap(VW/2, VH/2); pg.wait_for_timeout(2200)
    pg.locator('#btnStory').tap(); pg.wait_for_timeout(4000); settle(pg)
    for mode, key in plan:
        ev(pg, REC)
        if mode == 'run': pg.keyboard.down('Shift')
        pg.keyboard.down(key); pg.wait_for_timeout(2000); pg.keyboard.up(key)
        if mode == 'run': pg.keyboard.up('Shift')
        pg.wait_for_timeout(150)
        rec = ev(pg, '(window.__recOn=false, window.__rec)') or []
        want = WANT[key]; started = False; n = 0; wrong = []; seen = set(); jumps = []
        for i in range(1, len(rec)):
            pr, cu = rec[i-1], rec[i]
            if not cu[8]: continue
            amoved = abs(cu[3]-pr[3]) + abs(cu[4]-pr[4]) > 0.3
            if amoved: started = True
            if not started: continue
            n += 1; seen.add(cu[6])
            if cu[6] != want: wrong.append(i)
            step = ((cu[3]-pr[3])**2 + (cu[4]-pr[4])**2) ** 0.5
            rstep = ((cu[0]-pr[0])**2 + (cu[1]-pr[1])**2) ** 0.5
            if step > 8 and rstep < 6: jumps.append((i, round(step, 1)))  # a big Aoi step while Ryo moved one normal frame
        mx, at, big = max_jump(rec)
        ok = n >= 20 and not wrong and not jumps and not big
        if not ok: bad += 1
        results.append('%s %s: %d frames, %d wrong-facing%s, %d snaps%s, max Aoi step %.1f px%s %s' % (mode, NAME[want], n, len(wrong), (' at ' + str(wrong[:10])) if wrong else '', len(jumps), (' ' + str(jumps[:5])) if jumps else '', mx, (' JUMPS>24 ' + str(big[:5])) if big else '', 'OK' if ok else 'FAIL'))
    b.close()

# v6.7.14 fix2: Chapter Two Kitsune-Chuo, walk / run Ryo right into the east map edge (3 runs each), plus the 8 walk/run legs,
# and fail on any single-frame Aoi jump > 24 px (the east/west map-edge followSnapBeside teleport) 
def settle2(pg, max_taps=60):
    for i in range(max_taps):
        st = ev(pg, "(function(){return {dlg:!!W.dlg, cut:!!W.cut, dlgon:document.getElementById('wdlg').classList.contains('on')}})()")
        if not st['dlg'] and not st['cut'] and not st['dlgon']: return st
        if not (tap_text(pg, '^Next') or tap_text(pg, '^Skip') or tap_text(pg, '^(Continue|OK|Close)')): pg.touchscreen.tap(VW/2, VH*0.8)
        pg.wait_for_timeout(450)
    return st
errs2 = []
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width':VW,'height':VH}, device_scale_factor=1, has_touch=True, is_mobile=True)
    pg = c.new_page(); pg.on('pageerror', lambda e: errs2.append(str(e))); hook(pg)
    pg.goto(url, wait_until='domcontentloaded')
    pg.evaluate("(sv)=>{localStorage.clear(); localStorage.setItem('fff_world', JSON.stringify(sv));}", make_populated_save())
    pg.reload(wait_until='load'); pg.wait_for_timeout(2500); pg.touchscreen.tap(VW/2, VH/2); pg.wait_for_timeout(2200)
    pg.locator('#btnStory').tap(); pg.wait_for_timeout(4000); settle2(pg); pg.wait_for_timeout(800); settle2(pg)
    where = ev(pg, 'W.inside && W.inside.id')
    if where != 'c2_town':
        bad += 1; results.append('ch2 start: expected c2_town, got %s FAIL' % where)
    def leg(label, key, ms, run=False, pause=1200, edge=False):
        global bad
        settle2(pg, 20)
        ev(pg, REC)
        if run: pg.keyboard.down('Shift')
        pg.keyboard.down(key); pg.wait_for_timeout(ms); pg.keyboard.up(key)
        if run: pg.keyboard.up('Shift')
        pg.wait_for_timeout(pause)
        rec = ev(pg, '(window.__recOn=false, window.__rec)') or []
        mx, at, big = max_jump(rec)
        want = WANT[key]; wrong = 0; notok = 0; moved = 0.0
        for i in range(1, len(rec)):
            pr, cu = rec[i-1], rec[i]
            if cu[9] != pr[9]: continue
            if not cu[10]: notok += 1
            if cu[8] and abs(cu[0]-pr[0]) + abs(cu[1]-pr[1]) > 0.3:
                moved += abs(cu[0]-pr[0]) + abs(cu[1]-pr[1])
                if cu[6] != want: wrong += 1
        end = ev(pg, '[Math.round(W.ryo.x), Math.round(W.ryo.y)]')
        ok = len(rec) > 10 and not big and notok == 0 and (moved > 20 or not edge)
        if edge and moved <= 20: ok = False
        if not ok: bad += 1
        results.append('%s: %d frames, Ryo moved %.0f px, end %s, max Aoi step %.1f px, %d jumps>24%s, %d Aoi-on-blocked frames, %d wrong-facing %s' % (label, len(rec), moved, end, mx, len(big), (' ' + str(big[:5])) if big else '', notok, wrong, 'OK' if ok else 'FAIL'))
    for mode, key in plan:
        leg('ch2 %s %s' % (mode, NAME[WANT[key]]), key, 2000, mode == 'run')
    for run_i in range(3):
        if run_i > 0:
            leg('ch2 back left %d' % run_i, 'ArrowLeft', 9000)
        leg('ch2 EAST EDGE walk right %d' % (run_i + 1), 'ArrowRight', 12000, edge=True)
    for run_i in range(2):
        leg('ch2 back left (run) %d' % run_i, 'ArrowLeft', 6000, run=True)
        leg('ch2 EAST EDGE run right %d' % (run_i + 1), 'ArrowRight', 8000, run=True, edge=True)
    b.close()
if errs2: bad += 1; results.append('ch2 page errors: ' + '; '.join(errs2[:3]))
if errs: bad += 1; results.append('page errors: ' + '; '.join(errs[:3]))
for line in results: print('  ' + line)
print('AOI_FACE %s' % ('PASS' if bad == 0 else 'FAIL'))
sys.exit(0 if bad == 0 else 1)
'''


def check_aoi_facing(root):
    """v6.7.14: Aoi's rendered data-dir must match Ryo's walk/run direction (right, left, down, up), 0 wrong-facing frames."""
    name = 'aoi facing (rendered data-dir)'
    py = checker_python()
    tmp = tempfile.mkdtemp(prefix='ffd-aoi-face-')
    script = os.path.join(tmp, 'aoi_face_gate.py')
    try:
        with open(script, 'w', encoding='utf-8') as fh:
            fh.write(AOI_FACE_SCRIPT)
        try:
            proc = subprocess.run([py, script, root], cwd=root, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=900)
        except subprocess.TimeoutExpired:
            return Row('FAIL', name, 'timed out', 0, 0, 1)
        text = decode(proc.stdout)
        lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
        ok = proc.returncode == 0 and 'AOI_FACE PASS' in text
        detail = '; '.join(ln for ln in lines if ': ' in ln and 'frames' in ln) or (lines[-1] if lines else 'no output')
        if not ok and 'AOI_FACE' not in text:
            detail = 'check did not run: ' + (lines[-1] if lines else 'no output')
        return Row('PASS' if ok else 'FAIL', name, detail, 1 if ok else 0, 0, 0 if ok else 1, lines=lines)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def skipped_build_rows():
    reason = 'not run (manifest or worktree failed)'
    return [
        Row('SKIP', 'revert_check', reason),
        Row('SKIP', 'room_snapshot_check', reason),
        Row('SKIP', 'js-syntax', reason),
        Row('SKIP', 'codex_check --static', reason),
        Row('SKIP', 'ngplus_coverage', reason),
        Row('SKIP', 'down_fit_check', reason),
        Row('SKIP', 'control_lock_check', reason),
        Row('SKIP', 'slot_check', reason),
        Row('SKIP', 'buildings', reason),
        Row('SKIP', 'people_check', reason),
        Row('SKIP', 'balance_check', reason),
        Row('SKIP', 'music_check', reason),
        Row('SKIP', 'aoi facing (rendered data-dir)', reason),
    ]


def count_text(row):
    if row.pas is None and row.warn is None and row.fail is None:
        return ''

    def num(value):
        return 'n/a' if value is None else str(value)

    return 'pass %s  warn %s  fail %s' % (num(row.pas), num(row.warn), num(row.fail))


def emit_row(row):
    counts = count_text(row)
    detail = row.detail.replace('\n', ' | ')
    line = '  %-4s  %s' % (row.status, row.name)
    if counts:
        line += '  ' + counts
    if detail and len(line) + len(detail) <= 200:
        line += '  ' + detail
        print(line)
    else:
        print(line)
        for part in row.detail.splitlines():
            print('      %s' % part[:400])
    for extra in row.lines:
        print('      %s' % extra)


def emit_chapter2_report_only(checks):
    """List the Chapter 2 checks and whether each failure blocks the gate."""
    listed = []
    for row in checks:
        if row.name.startswith('building_check ') and row.name.split(' ', 1)[1] in CHAPTER2_REPORT_ONLY_BUILDINGS:
            listed.append(row)
        elif row.name == 'people_check' and CHAPTER2_PEOPLE_REPORT_ONLY and row.status != 'SKIP':
            listed.append(row)
        elif row.name == 'room_snapshot_check chapter2':
            listed.append(row)
    decision = CURRENT_CHAPTER2_POLICY
    if decision is not None:
        print('CHAPTER 2 CHECKS (%s)' % decision['mode'])
        print('  Decision: %s — %s' % (decision['mode'], decision['summary']))
        for reason in decision.get('reasons', []):
            print('    - %s' % reason[:350])
        if not listed:
            return
    elif not listed:
        return
    else:
        print('CHAPTER 2 CHECKS (%s)' % CHAPTER2_REPORT_ONLY_NOTE)
    for row in listed:
        if row.status != 'FAIL':
            tag = row.status
        elif row.report_only:
            tag = 'FAIL (report-only, does not block)'
        else:
            tag = 'FAIL (blocks)'
        counts = count_text(row)
        print('  %s  %s%s' % (tag, row.name, ('  ' + counts) if counts else ''))
        if row.name == 'room_snapshot_check chapter2' and row.status == 'FAIL':
            for line in row.lines:
                print('      ' + line)
        split = getattr(row, 'people_split', None)
        if split is not None:
            ch1, ch2 = split
            for f in ch1:
                print('      Chapter 1 (blocks): %s' % _finding_text(f))
            for f in ch2:
                label = 'blocks' if decision is not None and decision['blocking'] else 'report-only'
                print('      Chapter 2 (%s): %s' % (label, _finding_text(f)))


def emit_report(head, manifest_path, manifest_rows, work_row, checks, pr_row=None):
    print('MANIFEST %s' % (manifest_path or 'none'))
    for row in manifest_rows:
        emit_row(row)
    print('WORKTREE')
    emit_row(work_row)
    if pr_row is not None:
        print('OPEN PRS')
        emit_row(pr_row)
    print('CHECKS')
    for row in checks:
        emit_row(row)
    unmerged = [row for row in manifest_rows if row.status == 'FAIL']
    if unmerged:
        print('UNMERGED')
        for row in unmerged:
            print('  - %s: %s' % (row.name, row.detail.replace('\n', ' ')))
    if work_row.status == 'FAIL':
        print('DIRTY')
        print('  - %s' % work_row.detail.replace('\n', ' '))
        for path in work_row.lines:
            print('    %s' % path)
    if pr_row is not None and pr_row.status == 'FAIL':
        print('OPEN PRS / UNMERGED BRANCHES')
        for extra in pr_row.lines:
            print('  - %s' % extra)
    emit_chapter2_report_only(checks)
    failed = (
        any(row.status == 'FAIL' for row in manifest_rows)
        or work_row.status == 'FAIL'
        or any(row.status == 'FAIL' and not row.report_only for row in checks)
        or (pr_row is not None and pr_row.status == 'FAIL')
    )
    verdict = 'FAIL' if failed else 'PASS'
    print('')
    print('GATE %s' % verdict)
    payload = {
        'head': head,
        'verdict': verdict,
        'manifest_path': manifest_path,
        'manifest': [row.as_dict() for row in manifest_rows],
        'worktree': work_row.as_dict(),
        'checks': [row.as_dict() for row in checks],
    }
    if pr_row is not None:
        payload['open_prs'] = pr_row.as_dict()
    if CURRENT_CHAPTER2_POLICY is not None:
        payload['chapter2_policy'] = CURRENT_CHAPTER2_POLICY

    print('GATE_JSON ' + json.dumps(payload, ensure_ascii=False, sort_keys=True))
    return 1 if failed else 0


def resolve_manifest_path(root, requested):
    """Return (path or None, hard_error or None).

    A requested path that is missing is a hard error. The default file is
    used only when it exists; otherwise the ancestry gate is skipped.
    """
    if requested:
        path = requested if os.path.isabs(requested) else os.path.abspath(requested)
        if not os.path.isfile(path):
            return path, 'manifest not found: %s' % path
        return path, None
    default = os.path.join(root, DEFAULT_MANIFEST)
    if os.path.isfile(default):
        return default, None
    return None, None


def build_parser():
    parser = argparse.ArgumentParser(
        description='Pre-publish release gate. Exits non-zero when HEAD must not be published.',
    )
    parser.add_argument(
        '--manifest',
        help='JSON list of {name, ref|sha}. Default: %s when that file exists.' % DEFAULT_MANIFEST,
    )
    parser.add_argument(
        '--buildings',
        help='Comma-separated building ids for tools/building_check/building_check.py',
    )
    parser.add_argument('--base', help='Comparison base for the conditional Chapter 2 policy')
    parser.add_argument('--pr', type=int, help='PR number whose description may approve intended removals')
    parser.add_argument('--pr-description', help='File containing the PR description for the revert check')
    parser.add_argument('--people', action='store_true', help='Run tools/people_check/people_check.py')
    parser.add_argument('--balance', action='store_true', help='Run tools/balance_check/balance_check.py')
    parser.add_argument('--music', action='store_true', help='Run tools/music_check (file levels and runtime)')
    parser.add_argument(
        '--allow-open-prs',
        action='store_true',
        help='Record open PRs / unmerged origin branches as WARN instead of FAIL',
    )
    parser.add_argument(
        '--full',
        action='store_true',
        help='Also run every registered building, plus people, balance, and music checks',
    )
    return parser


def main(argv=None):
    global CURRENT_CHAPTER2_POLICY
    CURRENT_CHAPTER2_POLICY = None
    parser = build_parser()
    args = parser.parse_args(argv)
    if args.pr_description:
        args.pr_description = os.path.abspath(args.pr_description)
    if args.buildings is not None and not [part for part in args.buildings.split(',') if part.strip()]:
        parser.error('--buildings needs at least one building id')
    root = find_root()
    if root is None:
        print('RELEASE GATE')
        print('GATE FAIL')
        print('not inside a git repository')
        return 1
    os.chdir(root)
    head = head_sha(root)
    print('RELEASE GATE', flush=True)
    print('HEAD %s' % (head or '(unknown)'), flush=True)
    if not head:
        print('GATE FAIL')
        print('could not resolve HEAD')
        return 1

    path, path_error = resolve_manifest_path(root, args.manifest)
    if path_error:
        manifest_rows = [Row('FAIL', 'manifest', path_error + ' (left unmerged)')]
        manifest_fail = True
    elif path is None:
        manifest_rows = [Row(
            'SKIP',
            'ancestry',
            '%s is not present; ancestry gate skipped' % DEFAULT_MANIFEST,
        )]
        manifest_fail = False
    else:
        items, load_error = load_manifest(path)
        if load_error:
            manifest_rows = [Row('FAIL', os.path.basename(path), load_error)]
            manifest_fail = True
        else:
            manifest_rows, manifest_fail = check_manifest(root, items)

    work_row, work_fail = check_worktree(root)
    try:
        pr_row = check_open_prs(root, bool(args.allow_open_prs))
    except Exception as exc:
        pr_row = Row('WARN', 'open-prs', 'open PR audit crashed: %s' % exc, 0, 1, 0)
    if manifest_fail or work_fail:
        code = emit_report(head, path, manifest_rows, work_row, skipped_build_rows(), pr_row)
        return code

    try:
        checks = run_build_checks(root, args)
    except SystemExit:
        raise
    except Exception as exc:
        checks = [Row('FAIL', 'build checks', 'gate crashed: %s' % exc, 0, 0, 1)]
    return emit_report(head, path, manifest_rows, work_row, checks, pr_row)


if __name__ == '__main__':
    sys.exit(main())
