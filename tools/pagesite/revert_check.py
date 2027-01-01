#!/usr/bin/env python3
"""Fail a branch or PR that is behind main or undoes recently merged work.

  python3 tools/pagesite/revert_check.py
  python3 tools/pagesite/revert_check.py --head some-branch
  python3 tools/pagesite/revert_check.py --pr 123
  python3 tools/pagesite/revert_check.py --pr-description /tmp/pr.md

Intended removals can be declared in the PR description, a branch commit message,
or a newly added comment:
  Revert-Check: intended <commit-sha|file-path|all> - <reason>
This never waives the requirement to rebase.
"""
import argparse
import collections
import json
import os
import re
import subprocess
import sys
import time

sys.dont_write_bytecode = True
REPO_SLUG = 'spirit-detective-gwent/ffd-d7f7fe8b8c9f49e6'
BASELINE_PREFIX = 'tools/scene_check/room_baselines/'

MARKER = re.compile(
    r'^\s*(?:[-*]\s+)?(?:<!--\s*|//\s*|/\*\s*|\#+\s*)?'
    r'(?:Revert-Check\s*:\s*intended|Intended\s+(?:removal|revert)\s*:)\s*'
    r'(?P<body>.*?)\s*(?:-->|\*/)?\s*$', re.I)
NATURAL = re.compile(
    r'^\s*(?:[-*]\s+)?(?:the\s+|this\s+|these\s+)?'
    r'(?:removals?|reverts?|deletions?)\s+(?:is|are)\s+intended\b(?P<body>.*)$', re.I)


class CheckError(Exception):
    pass


def env():
    e = os.environ.copy()
    e.pop('GIT_INDEX_FILE', None)
    e['GIT_PAGER'] = 'cat'
    e['LC_ALL'] = 'C.UTF-8'
    return e


def run(root, args, check=True, timeout=180):
    p = subprocess.run(args, cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                       env=env(), timeout=timeout)
    if check and p.returncode:
        raise CheckError('%s failed: %s' % (' '.join(args[:5]), p.stderr.decode('utf-8', 'replace').strip()[:500]))
    return p


def git(root, *args, **kw):
    p = run(root, ['git', '--no-pager', '-c', 'core.quotepath=false'] + list(args), **kw)
    return p.stdout.decode('utf-8', 'replace')


def resolve(root, ref):
    p = run(root, ['git', 'rev-parse', '--verify', '--quiet', ref + '^{commit}'], check=False)
    return p.stdout.decode().strip() if p.returncode == 0 else None


def clean_path(s):
    s = s.rstrip('\t')
    if s.startswith('"') and s.endswith('"'):
        try:
            s = json.loads(s)
        except ValueError:
            s = s[1:-1]
    if s == '/dev/null':
        return None
    if s.startswith(('a/', 'b/')):
        return s[2:]
    return s


DIFF_OPTS = ['--no-ext-diff', '--no-textconv', '--no-color', '-U0', '-M',
             '--src-prefix=a/', '--dst-prefix=b/']


def parse_diff(text, commit=None):
    files = []
    f = None
    hunk = None
    old_left = new_left = 0
    old_no = new_no = 0
    for line in text.split('\n'):
        if old_left > 0 or new_left > 0:
            if line.startswith('\\'):
                continue
            if line.startswith('-') and old_left > 0:
                hunk['removed'].append((old_no, line[1:]))
                old_no += 1
                old_left -= 1
                continue
            if line.startswith('+') and new_left > 0:
                hunk['added'].append((new_no, line[1:]))
                new_no += 1
                new_left -= 1
                continue
            if line.startswith(' ') and old_left > 0 and new_left > 0:
                old_no += 1
                new_no += 1
                old_left -= 1
                new_left -= 1
                continue
            old_left = new_left = 0
        if line.startswith('@@REVERT_COMMIT@@ '):
            commit = line.split(' ', 1)[1].strip()
            f = None
            continue
        if line.startswith('diff --git '):
            f = {'old': None, 'new': None, 'hunks': [], 'binary': False,
                 'commit': commit, 'old_blob': None, 'new_blob': None,
                 'new_file': False, 'deleted_file': False}
            pair = line[len('diff --git '):]
            mid = len(pair) // 2
            if (len(pair) % 2 == 1 and pair[mid] == ' ' and pair.startswith('a/')
                    and pair[mid + 1:].startswith('b/') and pair[2:mid] == pair[mid + 3:]):
                f['old'] = f['new'] = pair[2:mid]
            else:
                m = re.match(r'a/(.*) b/(.*)$', pair)
                if m:
                    f['old'], f['new'] = m.group(1), m.group(2)
            files.append(f)
            hunk = None
            continue
        if f is None:
            continue
        if line.startswith('@@ '):
            m = re.match(r'@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@', line)
            if m:
                old_no = int(m.group(1))
                old_left = int(m.group(2) if m.group(2) is not None else 1)
                new_no = int(m.group(3))
                new_left = int(m.group(4) if m.group(4) is not None else 1)
                hunk = {'removed': [], 'added': []}
                f['hunks'].append(hunk)
            continue
        if f['hunks']:
            continue
        if line.startswith('--- '):
            f['old'] = clean_path(line[4:])
        elif line.startswith('+++ '):
            f['new'] = clean_path(line[4:])
        elif line.startswith('rename from '):
            f['old'] = line[12:]
        elif line.startswith('rename to '):
            f['new'] = line[10:]
        elif line.startswith('index '):
            m = re.match(r'index ([0-9a-f]+)\.\.([0-9a-f]+)', line)
            if m:
                f['old_blob'], f['new_blob'] = m.group(1), m.group(2)
        elif line.startswith(('Binary files ', 'GIT binary patch')):
            f['binary'] = True
        elif line.startswith('new file mode '):
            f['new_file'] = True
        elif line.startswith('deleted file mode '):
            f['deleted_file'] = True
    for item in files:
        if item['new_file']:
            item['old'] = None
        if item['deleted_file']:
            item['new'] = None
    return files


def meaningful(s):
    s = s.strip()
    return len(s) >= 8 and sum(ch.isalnum() for ch in s) >= 5


VERSION = re.compile(r'(?<![A-Za-z0-9])v?\d+\.\d+\.\d+(?![A-Za-z0-9])|\bv\d{4,6}\b')


def normalize_version(s):
    return VERSION.sub('<version>', s)


def units(line):
    s = line.strip()
    if len(s) <= 400:
        return [s] if meaningful(s) else []
    result = []
    for part in re.split(r'(?<=[;}])\s+', s):
        part = part.strip()
        if meaningful(part) and len(part) >= 20:
            result.append(part)
    return result


def fragments(old, new):
    """Differing middle fragments and the offset where they begin."""
    n = min(len(old), len(new))
    a = 0
    while a + 256 <= n and old[a:a + 256] == new[a:a + 256]:
        a += 256
    while a < n and old[a] == new[a]:
        a += 1
    b = 0
    limit = n - a
    while b + 256 <= limit and old[len(old)-b-256:len(old)-b] == new[len(new)-b-256:len(new)-b]:
        b += 256
    while b < limit and old[len(old)-1-b] == new[len(new)-1-b]:
        b += 1
    return (old[a:len(old)-b if b else len(old)],
            new[a:len(new)-b if b else len(new)], a)


def additive(old, new):
    if old.strip() == new.strip():
        return True
    removed, _, _ = fragments(old.strip(), new.strip())
    return removed.strip() == ''


def excerpt(s, limit=180):
    s = s.strip()
    return s if len(s) <= limit else s[:limit-3] + '...'


def recent_commits(root, base, count, days):
    # Walk only the needed first-parent history.
    ordered = []
    cutoff = int(time.time()) - days * 86400
    args = ['log', '--first-parent', '--format=%H %ct']
    if days == 0:
        args += ['-n', str(count)]
    else:
        # Read a bounded recent prefix first; extend only if all are recent.
        args += ['-n', str(max(count, 300))]
    rows = git(root, *(args + [base])).splitlines()
    if days > 0 and rows and int(rows[-1].split()[1]) >= cutoff and len(rows) >= max(count, 300):
        rows = git(root, 'log', '--first-parent', '--format=%H %ct', base).splitlines()
    for i, row in enumerate(rows):
        sha, stamp = row.split()
        if i < count or (days > 0 and int(stamp) >= cutoff):
            ordered.append(sha)
    return ordered


def recent_ancestry(root, commits):
    """All commits landed in the recent window, including merged side branches."""
    if not commits:
        return set()
    oldest = commits[-1]
    parents = git(root, 'rev-list', '--parents', '-n', '1', oldest).split()[1:]
    args = ['rev-list', commits[0]]
    if parents:
        args.append('^' + parents[0])
        return set(git(root, *args).split())
    return set(commits)


def blame_lines(root, base, path, numbers):
    if not numbers:
        return {}
    ranges = []
    for n in sorted(set(numbers)):
        if ranges and n == ranges[-1][1] + 1:
            ranges[-1][1] = n
        else:
            ranges.append([n, n])
    owners = {}
    # Limit command length for files with many separate changes.
    for i in range(0, len(ranges), 200):
        args = ['--literal-pathspecs', 'blame', '--line-porcelain']
        chunk = ranges[i:i+200]
        if len(ranges) <= 1200:
            for start, end in chunk:
                args += ['-L', '%d,%d' % (start, end)]
        else:
            # Very large diffs: blame the whole file once.
            args = ['--literal-pathspecs', 'blame', '--line-porcelain']
        out = git(root, *args, base, '--', path, timeout=300)
        current = None
        wanted = set(numbers)
        for line in out.split('\n'):
            if line.startswith('\t'):
                continue
            m = re.match(r'^([0-9a-f]{40,64}) (\d+) (\d+)(?: (\d+))?$', line)
            if m:
                current = (m.group(1), int(m.group(3)))
                if current[1] in wanted:
                    owners[current[1]] = current[0]
        if len(ranges) > 1200:
            break
    return owners


def last_file_commit(root, base, path):
    out = git(root, '--literal-pathspecs', 'log', '-1', '--format=%H', base, '--', path).strip()
    return out or None


def analyze(root, branch_files, commits, base):
    findings = []
    seen = set()
    recent = recent_ancestry(root, commits)

    def add(commit, path, kind, line_no, text):
        key = (path, line_no, kind)
        if key in seen:
            return
        seen.add(key)
        findings.append({'commit': commit, 'file': path, 'kind': kind,
                         'line': line_no, 'text': text})

    for f in branch_files:
        path = f['old'] or f['new']
        if path and path.startswith(BASELINE_PREFIX) and f['binary']:
            # Updating room screenshots is an explicit baseline re-approval.
            continue
        if f['binary']:
            owner = last_file_commit(root, base, path)
            if owner and owner in recent:
                add(owner, path, 'deleted or replaced recently changed file', 0, path)
            continue
        if f['old'] is None:
            # Restoring a recently deleted file.
            owner = last_file_commit(root, base, path)
            if owner and owner in recent:
                add(owner, path, 'restored recently deleted file', 0, path)
            continue

        removed = [n for h in f['hunks'] for n, _ in h['removed']]
        if not removed:
            continue
        owners = blame_lines(root, base, path, removed)
        branch_removed = collections.Counter(line.strip() for h in f['hunks'] for _, line in h['removed'])
        branch_added = collections.Counter(line.strip() for h in f['hunks'] for _, line in h['added'])
        moved = collections.Counter({line: min(count, branch_added[line]) for line, count in branch_removed.items()})

        for hh in f['hunks']:
            replacements = [line for _, line in hh['added']]
            for j, (line_no, line) in enumerate(hh['removed']):
                stripped = line.strip()
                if moved[stripped] > 0:
                    moved[stripped] -= 1
                    continue
                owner = owners.get(line_no)
                if not owner or owner not in recent:
                    continue
                if not meaningful(stripped):
                    continue
                local = replacements
                if len(hh['removed']) == len(replacements):
                    local = [replacements[j]] + [r for k, r in enumerate(replacements[:10]) if k != j]
                else:
                    local = replacements[:30]
                if any(line != r and normalize_version(line) == normalize_version(r) for r in local):
                    continue
                if any(additive(line, r) for r in local):
                    continue

                if len(stripped) > 400 and local:
                    # Keep short excerpts focused on the part that disappeared.
                    before, after, idx = fragments(line, local[0])
                    left = line[max(0, idx-60):idx]
                    right = line[idx+len(before):idx+len(before)+60]
                    text = left + before[:100] + right
                else:
                    text = stripped
                kind = 'changed or reverted recently added line' if replacements else 'removed recently added line'
                add(owner, path, kind, line_no, text)
    # Attribute side-branch commits to the mainline merge that landed them would
    # hide the original author; keep the commit that actually wrote the line.
    return findings


def parse_approvals(text, source):
    approvals = []
    for raw in (text or '').splitlines():
        m = MARKER.match(raw)
        n = None if m else NATURAL.match(raw)
        if not m and not n:
            continue
        body = (m or n).group('body').strip()
        if not body or re.search(r'<(?:commit|scope|reason|file)[^>]*>', body, re.I):
            continue
        scopes = ['all']
        reason = body.strip(' :.-')
        split = re.split(r'\s+-\s+|\s+--\s+|\s+—\s+', body, maxsplit=1)
        if len(split) == 2:
            scope_text, reason = split
            scopes = [s.strip(chr(96) + ' ,') for s in re.split(r'[,\s]+', scope_text) if s.strip(chr(96) + ' ,')]
        if len(reason.strip()) < 3 or reason.strip().lower() in ('none', 'n/a', 'todo', 'tbd'):
            continue
        approvals.append({'scopes': scopes or ['all'], 'reason': reason.strip(), 'source': source})
    return approvals


def approved(finding, approvals):
    for a in approvals:
        for s in a['scopes']:
            if s == '*' or s.lower() == 'all' or s == finding['file']:
                return a
            if s.endswith('/') and finding['file'].startswith(s):
                return a
            if re.fullmatch(r'[0-9a-fA-F]{7,40}', s) and finding['commit'].startswith(s.lower()):
                return a
    return None


def github_pr(root, args):
    fields = 'number,body,headRefName,headRefOid,baseRefName'
    try:
        if args.pr:
            p = run(root, ['gh', 'pr', 'view', str(args.pr), '--repo', args.github_repo,
                           '--json', fields], check=False, timeout=30)
            if p.returncode:
                raise CheckError('cannot read PR %s: %s' % (args.pr, p.stderr.decode('utf-8', 'replace').strip()))
            return json.loads(p.stdout.decode())
        branch = args.branch_name
        if not branch and args.head in (None, 'HEAD'):
            branch = git(root, 'branch', '--show-current').strip()
        elif not branch and args.head:
            branch = args.head[7:] if args.head.startswith('origin/') else args.head
        if not branch or branch == 'main':
            return None
        p = run(root, ['gh', 'pr', 'list', '--repo', args.github_repo, '--head', branch,
                       '--state', 'open', '--json', fields], check=False, timeout=20)
        if p.returncode:
            return None
        rows = json.loads(p.stdout.decode() or '[]')
        return rows[0] if rows else None
    except (OSError, subprocess.TimeoutExpired, ValueError) as exc:
        if args.pr:
            raise CheckError('cannot read PR %s: %s' % (args.pr, exc))
        return None


def merged_pr_approvals(root, args, base, head):
    """Publishing happens after merge; retain approvals from those merged PRs."""
    approvals = []
    seen = set()
    log = git(root, 'log', '--first-parent', '--format=%s', base + '..' + head)
    for subject in log.splitlines():
        m = re.match(r'Merge pull request #(\d+)\b', subject) or re.search(r'\(#(\d+)\)\s*$', subject)
        if not m or m.group(1) in seen:
            continue
        number = m.group(1)
        seen.add(number)
        try:
            p = run(root, ['gh', 'pr', 'view', number, '--repo', args.github_repo,
                           '--json', 'body,state'], check=False, timeout=20)
            if p.returncode:
                continue
            data = json.loads(p.stdout.decode())
            if data.get('state') == 'MERGED':
                approvals.extend(parse_approvals(data.get('body') or '', 'merged PR #%s description' % number))
        except (OSError, subprocess.TimeoutExpired, ValueError, CheckError):
            continue
    return approvals


def default_base(root):
    for ref in ('origin/main', 'main'):
        if resolve(root, ref):
            return ref
    raise CheckError('neither origin/main nor main exists')


def check(args):
    started = time.time()
    root = git(os.path.abspath(args.root), 'rev-parse', '--show-toplevel').strip()
    base_ref = args.base or default_base(root)
    if args.fetch:
        git(root, 'fetch', 'origin', 'main')
    pr = github_pr(root, args) if args.pr else None
    main = resolve(root, base_ref)
    if not main:
        raise CheckError('cannot resolve base ' + base_ref)
    head_ref = args.head or (pr['headRefOid'] if pr else 'HEAD')
    head = resolve(root, head_ref)
    if not head and pr:
        git(root, 'fetch', 'origin', 'pull/%s/head' % pr['number'])
        head = resolve(root, pr['headRefOid'])
    if not head:
        raise CheckError('cannot resolve head ' + head_ref)
    p = run(root, ['git', 'merge-base', main, head], check=False)
    if p.returncode:
        raise CheckError('no merge-base between %s and %s; fetch more history' % (base_ref, head_ref))
    base = p.stdout.decode().strip()
    stale = base != main
    if stale:
        behind = git(root, 'rev-list', '--count', base + '..' + main).strip()
        print('FAIL branch is built on an outdated copy: merge-base %s is %s commit(s) behind %s (%s). '
              'Rebase: git fetch origin && git rebase origin/main' %
              (base[:12], behind, base_ref, main[:12]))

    if args.working_tree and head_ref != 'HEAD':
        raise CheckError('--working-tree requires --head HEAD')
    diff_args = [base, '--'] if args.working_tree else [base, head, '--']
    files = parse_diff(git(root, 'diff', *DIFF_OPTS, *diff_args))

    findings = []
    commits = []
    if files:
        commits = recent_commits(root, base, args.commits, args.days)
        findings = analyze(root, files, commits, base)

    approvals = []
    approvals.extend(parse_approvals(git(root, 'log', '--format=%B', base + '..' + head), 'commit message'))
    for f in files:
        for h in f['hunks']:
            for _, line in h['added']:
                stripped = line.lstrip()
                if stripped.startswith(('#', '//', '/*', '<!--')):
                    approvals.extend(parse_approvals(line, 'added marker in ' + str(f['new'])))
    if args.pr_description:
        if args.pr_description == '-':
            description = sys.stdin.read()
        else:
            with open(args.pr_description, encoding='utf-8') as fh:
                description = fh.read()
        approvals.extend(parse_approvals(description, 'PR description'))
    if os.environ.get('PR_DESCRIPTION'):
        approvals.extend(parse_approvals(os.environ['PR_DESCRIPTION'], 'PR description'))
    event_path = os.environ.get('GITHUB_EVENT_PATH')
    if event_path and os.path.isfile(event_path):
        try:
            with open(event_path, encoding='utf-8') as fh:
                event = json.load(fh)
            approvals.extend(parse_approvals((event.get('pull_request') or {}).get('body') or '', 'PR description'))
        except (OSError, ValueError):
            pass

    if findings and pr is None and not args.no_github:
        pr = github_pr(root, args)
    if pr:
        # Do not apply an unrelated PR's approval.
        approvals.extend(parse_approvals(pr.get('body') or '', 'PR #%s description' % pr['number']))

    if not args.no_github and any(not approved(f, approvals) for f in findings):
        approvals.extend(merged_pr_approvals(root, args, base, head))

    blocked, allowed = [], []
    for f in findings:
        a = approved(f, approvals)
        f['approval'] = a
        (allowed if a else blocked).append(f)

    subjects = {}
    for f in findings:
        c = f['commit']
        if c not in subjects:
            subjects[c] = git(root, 'show', '-s', '--format=%s', c).strip()

    def show(items, label):
        groups = collections.OrderedDict()
        for f in items:
            groups.setdefault(f['commit'], []).append(f)
        for c, group in groups.items():
            extra = ''
            if label == 'ALLOWED':
                a = group[0]['approval']
                extra = ' [%s: %s]' % (a['source'], a['reason'])
            print('%s commit %s %s (%d)%s' % (label, c[:12], excerpt(subjects[c], 140), len(group), extra))
            limit = len(group) if args.verbose else args.max_lines
            for f in group[:limit]:
                loc = f['file'] + (':%d' % f['line'] if f['line'] else '')
                print('  %s%s %s: %s: %s' % ('FAIL ' if label == 'FAIL' else '', c[:8], loc, f['kind'], excerpt(f['text'])))
            if len(group) > limit:
                print('  ... %d more; use --verbose to list all' % (len(group)-limit))

    show(blocked, 'FAIL')
    show(allowed, 'ALLOWED')
    if blocked:
        print('If these removals are approved and intended, add a line to the PR description:')
        print('  Revert-Check: intended <commit-sha|file-path|all> - <reason>')
        print('Otherwise restore the recent work and reapply only your own change.')
    status = 'FAIL' if stale or blocked else 'PASS'
    print('RESULT revert_check %s: %d files, %d recent commits, %d blocked removals, %d intended, %s; %.1fs' %
          (status, len(files), len(commits), len(blocked), len(allowed),
           'needs rebase' if stale else 'base is current', time.time()-started))
    if args.json:
        with open(args.json, 'w', encoding='utf-8') as fh:
            json.dump({'status': status, 'base': base, 'main': main, 'head': head,
                       'stale': stale, 'findings': findings}, fh, ensure_ascii=False, indent=1)
    return 1 if status == 'FAIL' else 0


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--root', default='.')
    ap.add_argument('--base', help='Main reference (default: origin/main, else main)')
    ap.add_argument('--head', help='Branch or commit to check (default: HEAD, or the PR head)')
    ap.add_argument('--pr', type=int, help='Read the PR description and head from GitHub')
    ap.add_argument('--pr-description', help='File containing the PR description, or - for stdin')
    ap.add_argument('--branch-name', help='Branch name used to find its open PR')
    ap.add_argument('--github-repo', default=REPO_SLUG)
    ap.add_argument('--no-github', action='store_true')
    ap.add_argument('--fetch', action='store_true', help='Fetch origin main first')
    ap.add_argument('--working-tree', action='store_true', help='Include uncommitted tracked changes')
    ap.add_argument('--commits', type=int, default=30, help='Recent mainline commits (default: 30)')
    ap.add_argument('--days', type=int, default=14, help='Also include this many days (default: 14; 0 disables)')
    ap.add_argument('--max-lines', type=int, default=12)
    ap.add_argument('--verbose', action='store_true')
    ap.add_argument('--json', help='Write a JSON report')
    args = ap.parse_args(argv)
    if args.commits < 1 or args.days < 0:
        ap.error('--commits must be >= 1 and --days >= 0')
    try:
        return check(args)
    except (CheckError, OSError, subprocess.TimeoutExpired) as exc:
        print('FAIL revert_check: %s' % exc)
        return 2


if __name__ == '__main__':
    sys.exit(main())
