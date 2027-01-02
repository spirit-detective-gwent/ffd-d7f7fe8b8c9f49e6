#!/usr/bin/env python3
"""Generate or check src/game/rewrap_list.json from index.html and src/game/manifest.json."""
import argparse
import json
import os
import subprocess
import sys

sys.dont_write_bytecode = True


def compute_rewrap_list(root: str, source_rel: str = 'index.html', manifest_rel: str = 'src/game/manifest.json'):
    helper = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ast_helper.js')
    source_path = os.path.join(root, source_rel)
    p = subprocess.run(['node', helper, 'rewrap-list', source_path],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=False)
    if p.returncode != 0:
        raise RuntimeError('ast_helper rewrap-list failed: ' + p.stderr.decode('utf-8', 'replace'))
    raw = json.loads(p.stdout.decode('utf-8'))

    manifest_path = os.path.join(root, manifest_rel)
    parts = []
    if os.path.isfile(manifest_path):
        parts = json.load(open(manifest_path, 'r', encoding='utf-8')).get('parts', [])

    def owner_of_line(ln: int):
        for pt in parts:
            if pt.get('empty_slot'):
                continue
            if pt['start_line'] <= ln <= pt['end_line']:
                return pt['file'], pt['owner']
        return None, None

    sites = []
    for s in raw['sites']:
        pfile, powner = owner_of_line(s['line'])
        sites.append({
            'target': s['target'],
            'line': s['line'],
            'aliases': s['aliases'],
            'define': s['define'],
            'part': pfile,
            'owner': powner,
        })

    return {
        'schema_version': 1,
        'target_count': len(raw['targets']),
        'site_count': len(sites),
        'targets': raw['targets'],
        'sites': sites,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root', default='.')
    ap.add_argument('--source', default='index.html')
    ap.add_argument('--manifest', default='src/game/manifest.json')
    ap.add_argument('--out', default='src/game/rewrap_list.json')
    ap.add_argument('--check', action='store_true', help='Fail if committed rewrap_list.json is stale')
    args = ap.parse_args()
    root = os.path.abspath(args.root)
    computed = compute_rewrap_list(root, args.source, args.manifest)
    out_path = os.path.join(root, args.out)
    if args.check:
        if not os.path.isfile(out_path):
            print(f"FAIL: {args.out} is missing", file=sys.stderr)
            return 1
        existing = json.load(open(out_path, 'r', encoding='utf-8'))
        if existing.get('targets') != computed['targets'] or existing.get('site_count') != computed['site_count']:
            added = sorted(set(computed['targets']) - set(existing.get('targets', [])))
            removed = sorted(set(existing.get('targets', [])) - set(computed['targets']))
            print(f"FAIL: {args.out} is stale (existing {len(existing.get('targets', []))} targets / {existing.get('site_count')} sites vs computed {computed['target_count']} targets / {computed['site_count']} sites; added={added[:10]} removed={removed[:10]})", file=sys.stderr)
            return 1
        print(f"OK: {args.out} is fresh ({computed['target_count']} targets, {computed['site_count']} sites)")
        return 0

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(computed, f, indent=2, ensure_ascii=False)
        f.write('\n')
    print(f"Wrote {args.out}: {computed['target_count']} distinct targets, {computed['site_count']} wrapper sites")
    return 0


if __name__ == '__main__':
    sys.exit(main())
