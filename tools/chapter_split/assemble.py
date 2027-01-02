#!/usr/bin/env python3
"""Assemble index.html by concatenating src/game/manifest.json parts in exact byte order."""
import argparse
import hashlib
import json
import os
import sys

sys.dont_write_bytecode = True


def assemble_bytes(root: str, manifest_rel: str = 'src/game/manifest.json') -> bytes:
    manifest_path = os.path.join(root, manifest_rel)
    manifest = json.load(open(manifest_path, 'r', encoding='utf-8'))
    chunks = []
    for part in manifest['parts']:
        fp = os.path.join(root, part['file'])
        if not os.path.isfile(fp):
            raise RuntimeError(f"Missing part file: {part['file']}")
        data = open(fp, 'rb').read()
        if part.get('empty_slot') and len(data) != 0:
            raise RuntimeError(f"Empty slot part {part['file']} is non-empty ({len(data)} bytes); promote it to a regular block in owners.json")
        chunks.append(data)
    return b''.join(chunks)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root', default='.')
    ap.add_argument('--manifest', default='src/game/manifest.json')
    ap.add_argument('--output', default='index.html')
    args = ap.parse_args()
    root = os.path.abspath(args.root)
    data = assemble_bytes(root, args.manifest)
    out_path = os.path.join(root, args.output)
    with open(out_path, 'wb') as f:
        f.write(data)
    h = hashlib.sha256(data).hexdigest()
    print(f"Assembled {args.output}: {len(data):,} bytes, sha256={h}")
    return 0


if __name__ == '__main__':
    sys.exit(main())
