#!/usr/bin/env python3
"""Post-split scope guard for The Blade and the Flame.

Maps git diffs to src/game/{core,ch1,ch2,ch3,ch4} parts, checks rewrapped functions
(src/game/rewrap_list.json) and shared closure local writes, verifies rewrap_list.json
freshness, and compares touched scopes against --declared (or PR Declared-Scope).

Called by tools/pagesite/chapter2_policy.py via classify(root, base=None).
"""
import argparse
import json
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True

VALID_SCOPES = ('core', 'ch1', 'ch2', 'ch3', 'ch4')

# Shared closure locals whose mutation in a chapter part can affect other chapters
SHARED_LOCAL_WRITE = re.compile(
    r'(?:'
    r'\b(?:SAVE|W|INT|WD|C2W|IMG|TRANS|C2R|GRID|CELL|MW|MH|GW|GH)'
    r'(?:\.[\w$]+|\[[^\]]+\])*\s*(?:=(?!=)|\+=|-=|\+\+|--)'
    r'|\blocalStorage\s*\.'
    r'|\bW\.ints\s*\.\s*(?:push|splice)'
    r'|\bdelete\s+(?:SAVE|W|INT|WD|C2W|IMG|TRANS|C2R)\b'
    r')'
)

DEV_PREFIXES = ('docs/', 'tools/', 'review/', 'preview/', 'shots/', '.github/', 'handoff/')


def git(root, *args, check=True):
    env = os.environ.copy()
    env.pop('GIT_INDEX_FILE', None)
    env.update({'LC_ALL': 'C.UTF-8', 'GIT_PAGER': 'cat'})
    p = subprocess.run(
        ['git', '--no-pager', '-c', 'core.quotepath=false'] + list(args),
        cwd=root, stdout=subprocess.PIPE, stderr=subprocess.PIPE, env=env, timeout=180
    )
    if check and p.returncode:
        raise RuntimeError('git %s failed: %s' % (' '.join(args[:4]), p.stderr.decode('utf-8', 'replace').strip()[:300]))
    return p.stdout.decode('utf-8', 'replace') if p.returncode == 0 else ''


def parse_hunks(diff_text):
    files = []
    cur = None
    hunk = None
    old = new = 0
    for line in diff_text.split('\n'):
        if line.startswith('diff --git '):
            cur = {'path': None, 'hunks': []}
            files.append(cur)
            hunk = None
            m = re.match(r'diff --git a/(.*) b/(.*)$', line)
            if m:
                cur['path'] = m.group(2)
            continue
        if cur is None:
            continue
        if hunk is None and line.startswith('+++ '):
            p = line[4:]
            if p.startswith('b/'):
                cur['path'] = p[2:]
            continue
        m = re.match(r'^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@', line)
        if m:
            old, new = int(m.group(1)), int(m.group(3))
            hunk = {'removed': [], 'added': []}
            cur['hunks'].append(hunk)
            continue
        if hunk is None:
            continue
        if line.startswith('-'):
            hunk['removed'].append((old, line[1:]))
            old += 1
        elif line.startswith('+'):
            hunk['added'].append((new, line[1:]))
            new += 1
        elif line.startswith(' '):
            old += 1
            new += 1
    return files


def load_manifest(root):
    mp = os.path.join(root, 'src', 'game', 'manifest.json')
    if not os.path.isfile(mp):
        return None
    return json.load(open(mp, 'r', encoding='utf-8'))


def load_rewrap_targets(root, check_stale=True):
    rp = os.path.join(root, 'src', 'game', 'rewrap_list.json')
    if not os.path.isfile(rp):
        return set(), ['src/game/rewrap_list.json is missing']
    data = json.load(open(rp, 'r', encoding='utf-8'))
    targets = set(data.get('targets', []))
    stale_reasons = []
    if check_stale:
        cs_dir = os.path.join(root, 'tools', 'chapter_split')
        if cs_dir not in sys.path:
            sys.path.insert(0, cs_dir)
        try:
            import rewrap_list
            computed = rewrap_list.compute_rewrap_list(root)
            if data.get('targets') != computed['targets'] or data.get('site_count') != computed['site_count']:
                stale_reasons.append(
                    f"src/game/rewrap_list.json is stale (committed {len(targets)} targets/{data.get('site_count')} sites "
                    f"vs live {computed['target_count']} targets/{computed['site_count']} sites)"
                )
        except Exception as exc:
            stale_reasons.append(f"could not verify rewrap_list.json freshness: {exc}")
    return targets, stale_reasons


def load_fn_ranges(root):
    helper = os.path.join(root, 'tools', 'chapter_split', 'ast_helper.js')
    html_path = os.path.join(root, 'index.html')
    if not (os.path.isfile(helper) and os.path.isfile(html_path)):
        return []
    p = subprocess.run(['node', helper, 'fn-ranges', html_path],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=False)
    if p.returncode != 0:
        return []
    return json.loads(p.stdout.decode('utf-8')).get('defs', [])


def owner_of_part_path(path):
    m = re.match(r'^src/game/(core|ch1|ch2|ch3|ch4)/', path)
    return m.group(1) if m else None


def find_enclosing_rewrap(part_text_lines, local_line, rewrap_targets):
    """Heuristic scan backwards in a part to detect if local_line is inside a rewrapped function
    or wrapper assignment, even when index.html has not been reassembled yet."""
    # Check the changed line itself for direct assignment or function declaration of a target
    if 1 <= local_line <= len(part_text_lines):
        cur = part_text_lines[local_line - 1]
        for t in rewrap_targets:
            esc = re.escape(t)
            if re.search(rf'(?:\bfunction\s+{esc}\s*\(|(?:^|[^\w$.]){esc}\s*=(?!=))', cur):
                return t
    # Scan backwards up to 120 lines for an enclosing function/wrapper header.
    # Going backwards, a line encloses local_line only when brace_depth drops below 0
    # (more '{' than '}' seen between line i and local_line).
    brace_depth = 0
    for i in range(min(local_line, len(part_text_lines)) - 2, max(-1, local_line - 120), -1):
        ln = part_text_lines[i]
        brace_depth += ln.count('}') - ln.count('{')
        if brace_depth < 0:
            m = re.match(r'^\s*(?:async\s+)?function\s+([\w$]+)\s*\(', ln)
            if m and m.group(1) in rewrap_targets:
                return m.group(1)
            m2 = re.search(r'(?:^|[;{\s])([\w$]+(?:\.[\w$]+)?)\s*=\s*(?:async\s*)?function\b', ln)
            if m2 and m2.group(1) in rewrap_targets:
                return m2.group(1)
    return None


def classify(root, base=None, declared=None, check_stale=True):
    root = os.path.abspath(root)
    manifest = load_manifest(root)
    if manifest is None:
        return {
            'scopes': ['core'],
            'flagged': True,
            'summary': 'src/game/manifest.json missing',
            'reasons': ['src/game/manifest.json missing'],
            'rewrap_hits': [],
            'shared_local_hits': [],
        }

    parts_by_file = {p['file']: p for p in manifest.get('parts', [])}

    # Build diff against base (if given) or HEAD (working tree + index)
    if base:
        diff_text = git(root, 'diff', '--no-ext-diff', '--no-renames', '-U0', base, check=False)
        status_out = git(root, 'diff', '--name-only', base, check=False)
    else:
        diff_text = git(root, 'diff', '--no-ext-diff', '--no-renames', '-U0', 'HEAD', check=False)
        status_out = git(root, 'diff', '--name-only', 'HEAD', check=False)

    changed_files = [l.strip() for l in status_out.splitlines() if l.strip()]
    hunk_files = parse_hunks(diff_text)
    hunks_by_path = {f['path']: f['hunks'] for f in hunk_files if f['path']}

    scopes = set()
    reasons = []
    rewrap_hits = []
    shared_local_hits = []

    rewrap_targets, stale_reasons = load_rewrap_targets(root, check_stale=check_stale)
    if stale_reasons:
        reasons.extend(stale_reasons)

    # Check if any non-core chapter part was modified, so we know whether to load AST fn-ranges
    touched_chapter_parts = [p for p in changed_files if owner_of_part_path(p) in ('ch1', 'ch2', 'ch3', 'ch4')]
    fn_ranges = load_fn_ranges(root) if (touched_chapter_parts or 'index.html' in changed_files) else []
    rewrap_fn_ranges = [d for d in fn_ranges if d['name'] in rewrap_targets]

    def html_line_rewraps(abs_line):
        hits = []
        for d in rewrap_fn_ranges:
            if d['startLine'] <= abs_line <= d['endLine']:
                hits.append(d['name'])
        return hits

    for path in changed_files:
        own = owner_of_part_path(path)
        if own:
            scopes.add(own)
            reasons.append(f"modified {own} part: {path}")
            if own != 'core':
                part_meta = parts_by_file.get(path)
                part_abs = os.path.join(root, path)
                part_lines = open(part_abs, 'r', encoding='utf-8', errors='replace').read().splitlines() if os.path.isfile(part_abs) else []
                for h in hunks_by_path.get(path, []):
                    for ln_no, txt in h['added'] + h['removed']:
                        # 1. Shared closure local write check
                        if SHARED_LOCAL_WRITE.search(txt):
                            hit = f"{path}:L{ln_no} writes shared closure local: {txt.strip()[:90]}"
                            shared_local_hits.append(hit)
                            reasons.append(hit)
                        # 2. Rewrapped function check (AST range via manifest offset + local scan)
                        found_rw = set()
                        if part_meta and not part_meta.get('empty_slot'):
                            abs_ln = part_meta['start_line'] + ln_no - 1
                            for nm in html_line_rewraps(abs_ln):
                                found_rw.add(nm)
                        local_rw = find_enclosing_rewrap(part_lines, ln_no, rewrap_targets)
                        if local_rw:
                            found_rw.add(local_rw)
                        for nm in sorted(found_rw):
                            hit = f"{path}:L{ln_no} touches rewrapped function '{nm}'"
                            if hit not in rewrap_hits:
                                rewrap_hits.append(hit)
                                reasons.append(hit)
            continue

        if path == 'index.html':
            # Map changed line ranges of index.html to parts through manifest offsets
            if not any(owner_of_part_path(p) for p in changed_files):
                reasons.append("direct edit to index.html without matching src/game part edit (drift)")
            for h in hunks_by_path.get(path, []):
                for ln_no, _ in h['added'] + h['removed']:
                    matched = False
                    for pt in manifest.get('parts', []):
                        if not pt.get('empty_slot') and pt['start_line'] <= ln_no <= pt['end_line']:
                            scopes.add(pt['owner'])
                            matched = True
                            break
                    if not matched:
                        scopes.add('core')
            continue

        if path in ('src/game/manifest.json', 'src/game/owners.json', 'src/game/rewrap_list.json'):
            continue

        if any(path.startswith(pref) for pref in DEV_PREFIXES) or path.endswith('.md'):
            continue

        # Any other runtime file outside src/game/ is treated as core
        scopes.add('core')
        reasons.append(f"modified runtime file outside src/game: {path}")

    # Evaluate declared scope if provided
    flagged = False
    declared_set = None
    if declared:
        declared_set = {s.strip() for s in re.split(r'[,\s]+', declared) if s.strip()}
        unknown = declared_set - set(VALID_SCOPES)
        if unknown:
            flagged = True
            reasons.append(f"invalid declared scope(s): {sorted(unknown)}")
        extra = scopes - declared_set
        if extra:
            flagged = True
            reasons.append(f"touched scope(s) {sorted(extra)} exceed declared scope {sorted(declared_set)}")
        # If declared does not include core, rewrap edits and shared local writes are flagged
        if 'core' not in declared_set:
            if rewrap_hits:
                flagged = True
            if shared_local_hits:
                flagged = True

    if stale_reasons:
        flagged = True

    # Deduplicate reasons preserving order
    seen_r = set()
    uniq_reasons = []
    for r in reasons:
        if r not in seen_r:
            seen_r.add(r)
            uniq_reasons.append(r)

    sorted_scopes = sorted(scopes)
    if flagged:
        summary = f"FLAG: touched={sorted_scopes or ['none']}" + (f" declared={sorted(declared_set)}" if declared_set else '')
    else:
        summary = f"OK: touched={sorted_scopes or ['none']}" + (f" declared={sorted(declared_set)}" if declared_set else '')

    return {
        'scopes': sorted_scopes,
        'flagged': flagged,
        'summary': summary,
        'reasons': uniq_reasons,
        'rewrap_hits': rewrap_hits,
        'shared_local_hits': shared_local_hits,
        'stale_reasons': stale_reasons,
    }


def parse_declared_from_pr_body(text):
    m = re.search(r'(?im)^\s*Declared-Scope\s*:\s*([a-z0-9_,\s+]+)$', text)
    if not m:
        return None
    return re.sub(r'[+]', ',', m.group(1)).strip()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root', default='.')
    ap.add_argument('--base', default=None, help='Git ref to diff against (default: HEAD)')
    ap.add_argument('--declared', default=None, help='Declared scope(s), e.g. ch1, ch2, ch3, ch4, core')
    ap.add_argument('--pr-body-file', default=None, help='Read Declared-Scope: from a PR body file')
    ap.add_argument('--no-stale-check', action='store_true')
    ap.add_argument('--json', action='store_true')
    args = ap.parse_args()

    declared = args.declared
    if not declared and args.pr_body_file and os.path.isfile(args.pr_body_file):
        declared = parse_declared_from_pr_body(open(args.pr_body_file, 'r', encoding='utf-8').read())

    res = classify(args.root, base=args.base, declared=declared, check_stale=not args.no_stale_check)
    if args.json:
        print(json.dumps(res, indent=2, ensure_ascii=False))
    else:
        print(res['summary'])
        for r in res['reasons'][:30]:
            print('  -', r)
    return 1 if res['flagged'] else 0


if __name__ == '__main__':
    sys.exit(main())
