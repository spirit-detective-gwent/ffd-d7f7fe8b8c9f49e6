#!/usr/bin/env python3
"""Verify that src/game parts assemble byte-for-byte into index.html with no drift, missing,
duplicate, out-of-order, or unowned parts, and that src/game/rewrap_list.json is fresh.
"""
import argparse
import hashlib
import json
import os
import sys

sys.dont_write_bytecode = True

VALID_OWNERS = ('core', 'ch1', 'ch2', 'ch3', 'ch4')


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def check_all(root: str, manifest_rel: str = 'src/game/manifest.json', check_rewrap: bool = True) -> int:
    errors = []
    manifest_path = os.path.join(root, manifest_rel)
    if not os.path.isfile(manifest_path):
        print(f"FAIL: missing {manifest_rel}", file=sys.stderr)
        return 1

    manifest = json.load(open(manifest_path, 'r', encoding='utf-8'))
    source_rel = manifest.get('source', 'index.html')
    source_path = os.path.join(root, source_rel)
    if not os.path.isfile(source_path):
        print(f"FAIL: missing source {source_rel}", file=sys.stderr)
        return 1

    parts = manifest.get('parts', [])
    if not parts:
        errors.append('manifest has no parts')

    seen_files = set()
    prev_end_byte = 0
    chunks = []

    for idx, part in enumerate(parts):
        rel = part.get('file')
        owner = part.get('owner')
        if owner not in VALID_OWNERS:
            errors.append(f"part #{idx+1} has invalid owner: {owner!r}")
        if not rel or rel in seen_files:
            errors.append(f"duplicate or missing part file entry: {rel!r}")
            continue
        seen_files.add(rel)

        # Check path matches declared owner folder
        expected_prefix = f"src/game/{owner}/"
        if not rel.startswith(expected_prefix):
            errors.append(f"part {rel} is not under {expected_prefix}")

        # Check ordering
        b_start = part.get('byte_start', 0)
        b_end = part.get('byte_end', 0)
        if b_start != prev_end_byte:
            errors.append(f"part {rel} out of order: byte_start={b_start} != prev_end={prev_end_byte}")
        prev_end_byte = b_end

        fp = os.path.join(root, rel)
        if not os.path.isfile(fp):
            errors.append(f"missing part file on disk: {rel}")
            continue
        data = open(fp, 'rb').read()
        if part.get('empty_slot') and len(data) != 0:
            errors.append(f"empty_slot part {rel} must be 0 bytes, got {len(data)} bytes")
        if len(data) != part.get('bytes'):
            errors.append(f"part {rel} size drift: disk={len(data)} != manifest={part.get('bytes')}")
        actual_sha = sha256_bytes(data)
        if actual_sha != part.get('sha256'):
            errors.append(f"part {rel} sha256 drift: disk={actual_sha[:12]} != manifest={str(part.get('sha256'))[:12]}")
        chunks.append(data)

    # Check for unowned / stray files under src/game/<owner>/
    for own in VALID_OWNERS:
        d = os.path.join(root, 'src', 'game', own)
        if os.path.isdir(d):
            for fn in sorted(os.listdir(d)):
                rel = f"src/game/{own}/{fn}"
                if os.path.isfile(os.path.join(d, fn)) and rel not in seen_files:
                    errors.append(f"unowned file not in manifest: {rel}")

    rebuilt = b''.join(chunks)
    source_bytes = open(source_path, 'rb').read()
    rebuilt_sha = sha256_bytes(rebuilt)
    source_sha = sha256_bytes(source_bytes)
    if rebuilt != source_bytes:
        errors.append(
            f"assembled bytes != {source_rel}: rebuilt={len(rebuilt)} ({rebuilt_sha[:12]}) vs disk={len(source_bytes)} ({source_sha[:12]})"
        )

    if check_rewrap:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import rewrap_list
        rewrap_path = os.path.join(root, 'src', 'game', 'rewrap_list.json')
        if not os.path.isfile(rewrap_path):
            errors.append('missing src/game/rewrap_list.json')
        else:
            existing = json.load(open(rewrap_path, 'r', encoding='utf-8'))
            computed = rewrap_list.compute_rewrap_list(root, source_rel, manifest_rel)
            if existing.get('targets') != computed['targets'] or existing.get('site_count') != computed['site_count']:
                errors.append(
                    f"src/game/rewrap_list.json is stale ({len(existing.get('targets', []))} vs {computed['target_count']} targets)"
                )

    if errors:
        for e in errors:
            print('FAIL:', e, file=sys.stderr)
        return 1

    print(f"OK: {len(parts)} parts assemble byte-for-byte into {source_rel} ({len(rebuilt):,} bytes, sha256={rebuilt_sha})")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root', default='.')
    ap.add_argument('--manifest', default='src/game/manifest.json')
    ap.add_argument('--no-rewrap-check', action='store_true')
    args = ap.parse_args()
    return check_all(os.path.abspath(args.root), args.manifest, check_rewrap=not args.no_rewrap_check)


if __name__ == '__main__':
    sys.exit(main())
