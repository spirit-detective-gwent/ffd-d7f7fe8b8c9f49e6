#!/usr/bin/env python3
"""Split index.html into ordered core/ch1/ch2/ch3/ch4 parts using src/game/owners.json.

Deterministic and re-runnable: finds every anchor by exact unique match (never line numbers),
verifies every cut line is a safe statement/CSS/tag boundary via acorn, checks BEGIN/END marker
pairs, writes raw byte slices, and emits src/game/manifest.json.
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True

VALID_OWNERS = ('core', 'ch1', 'ch2', 'ch3', 'ch4')
BEGIN_RE = re.compile(r'([A-Za-z0-9_@-]+)_BEGIN\b')
END_RE = re.compile(r'([A-Za-z0-9_@-]+)_END\b')


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def load_safe_boundaries(html_path: str) -> set:
    helper = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ast_helper.js')
    p = subprocess.run(['node', helper, 'safe-boundaries', html_path],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=False)
    if p.returncode != 0:
        raise RuntimeError('ast_helper safe-boundaries failed: ' + p.stderr.decode('utf-8', 'replace'))
    data = json.loads(p.stdout.decode('utf-8'))
    return set(data['safeLines'])


def check_markers(lines_str, cut_lines):
    """Find uniquely paired *_BEGIN/*_END blocks and ensure no cut splits one.
    Returns list of pre-existing unbalanced marker names (reported, not guessed).
    """
    begins = {}
    ends = {}
    for idx, line in enumerate(lines_str, 1):
        for m in BEGIN_RE.finditer(line):
            begins.setdefault(m.group(1), []).append(idx)
        for m in END_RE.finditer(line):
            ends.setdefault(m.group(1), []).append(idx)

    unbalanced = []
    split_violations = []
    all_names = sorted(set(begins) | set(ends))
    for name in all_names:
        bs = begins.get(name, [])
        es = ends.get(name, [])
        if len(bs) == 1 and len(es) == 1 and bs[0] <= es[0]:
            b, e = bs[0], es[0]
            for cl in cut_lines:
                if b < cl <= e:
                    split_violations.append((name, b, e, cl))
        else:
            unbalanced.append({'name': name, 'begins': bs, 'ends': es})
    return split_violations, unbalanced


def resolve_anchor(lines_str, block):
    anchor = block['anchor']
    hits = [i for i, l in enumerate(lines_str, 1) if anchor in l]
    if not hits:
        raise RuntimeError(f"Anchor not found for block '{block['name']}': {anchor!r}")
    if block.get('match_last'):
        base_line = hits[-1]
    elif len(hits) > 1:
        raise RuntimeError(
            f"Anchor matched {len(hits)} times (lines {hits[:6]}) for block '{block['name']}': {anchor!r}"
        )
    else:
        base_line = hits[0]
    cut_line = base_line + int(block.get('line_offset', 0))
    if cut_line < 1 or cut_line > len(lines_str):
        raise RuntimeError(f"Computed cut line {cut_line} out of range for block '{block['name']}'")
    return cut_line


def split_file(root: str, source_rel: str, owners_rel: str, out_dir_rel: str, check_only: bool = False):
    source_path = os.path.join(root, source_rel)
    owners_path = os.path.join(root, owners_rel)
    out_dir = os.path.join(root, out_dir_rel)

    raw = open(source_path, 'rb').read()
    lines_bytes = raw.splitlines(keepends=True)
    lines_str = [lb.decode('utf-8', 'replace') for lb in lines_bytes]

    owners_cfg = json.load(open(owners_path, 'r', encoding='utf-8'))
    blocks = owners_cfg['blocks']
    empty_slots = owners_cfg.get('empty_slots', [])

    safe_lines = load_safe_boundaries(source_path)

    resolved = []
    for blk in blocks:
        owner = blk['owner']
        if owner not in VALID_OWNERS:
            raise RuntimeError(f"Invalid owner {owner!r} in block '{blk['name']}'")
        cut_line = resolve_anchor(lines_str, blk)
        if cut_line not in safe_lines:
            raise RuntimeError(
                f"Cut line {cut_line} for block '{blk['name']}' is NOT a safe AST/CSS/tag boundary: "
                f"{lines_str[cut_line - 1].strip()[:100]!r}"
            )
        resolved.append((cut_line, blk))

    if resolved[0][0] != 1:
        raise RuntimeError(f"First block must start at line 1, got line {resolved[0][0]}")

    for i in range(1, len(resolved)):
        if resolved[i][0] <= resolved[i - 1][0]:
            raise RuntimeError(
                f"Blocks out of order: '{resolved[i - 1][1]['name']}' (L{resolved[i - 1][0]}) "
                f">= '{resolved[i][1]['name']}' (L{resolved[i][0]})"
            )

    cut_lines = [r[0] for r in resolved]
    violations, unbalanced = check_markers(lines_str, cut_lines)
    if violations:
        msg = '; '.join(f"{n} ({b}-{e}) split at L{cl}" for n, b, e, cl in violations)
        raise RuntimeError("Cut splits uniquely paired BEGIN/END block(s): " + msg)

    # Precompute byte offsets of each line
    line_byte_offsets = [0]
    for lb in lines_bytes:
        line_byte_offsets.append(line_byte_offsets[-1] + len(lb))

    parts = []
    part_payloads = []
    total_lines = len(lines_bytes)

    for idx, (start_line, blk) in enumerate(resolved, 1):
        end_line = (resolved[idx][0] - 1) if idx < len(resolved) else total_lines
        byte_start = line_byte_offsets[start_line - 1]
        byte_end = line_byte_offsets[end_line]
        payload = raw[byte_start:byte_end]
        fname = f"{idx:03d}_{blk['name']}.{blk['ext']}"
        rel_path = f"{out_dir_rel}/{blk['owner']}/{fname}"
        parts.append({
            'file': rel_path,
            'owner': blk['owner'],
            'name': blk['name'],
            'anchor': blk['anchor'],
            'start_line': start_line,
            'end_line': end_line,
            'lines': end_line - start_line + 1,
            'byte_start': byte_start,
            'byte_end': byte_end,
            'bytes': len(payload),
            'sha256': sha256_bytes(payload),
            'empty_slot': False,
        })
        part_payloads.append((os.path.join(root, rel_path), payload))

    # Append empty slots (0 bytes, add ZERO bytes to assembled output)
    next_idx = len(resolved) + 1
    for slot in empty_slots:
        owner = slot['owner']
        if owner not in VALID_OWNERS:
            raise RuntimeError(f"Invalid owner {owner!r} in empty_slot '{slot['name']}'")
        fname = f"{next_idx:03d}_{slot['name']}.{slot['ext']}"
        next_idx += 1
        rel_path = f"{out_dir_rel}/{owner}/{fname}"
        payload = b''
        parts.append({
            'file': rel_path,
            'owner': owner,
            'name': slot['name'],
            'anchor': None,
            'start_line': total_lines + 1,
            'end_line': total_lines,
            'lines': 0,
            'byte_start': len(raw),
            'byte_end': len(raw),
            'bytes': 0,
            'sha256': sha256_bytes(payload),
            'empty_slot': True,
        })
        part_payloads.append((os.path.join(root, rel_path), payload))

    # Verify in-memory concatenation equals source byte-for-byte
    rebuilt = b''.join(p for _, p in part_payloads)
    if rebuilt != raw:
        raise RuntimeError("Internal error: rebuilt bytes != source bytes")

    manifest = {
        'schema_version': 1,
        'source': source_rel,
        'source_sha256': sha256_bytes(raw),
        'source_bytes': len(raw),
        'source_lines': total_lines,
        'owners_file': owners_rel,
        'valid_owners': list(VALID_OWNERS),
        'parts': parts,
        'unbalanced_markers': unbalanced,
    }

    if not check_only:
        # Clean existing part files in owner subdirs
        for own in VALID_OWNERS:
            d = os.path.join(out_dir, own)
            os.makedirs(d, exist_ok=True)
            for fn in os.listdir(d):
                fp = os.path.join(d, fn)
                if os.path.isfile(fp):
                    os.remove(fp)
        for full_path, payload in part_payloads:
            os.makedirs(os.path.dirname(full_path), exist_ok=True)
            with open(full_path, 'wb') as f:
                f.write(payload)
        manifest_path = os.path.join(out_dir, 'manifest.json')
        with open(manifest_path, 'w', encoding='utf-8') as f:
            json.dump(manifest, f, indent=2, ensure_ascii=False)
            f.write('\n')

    # Summary by owner
    by_owner = {o: {'parts': 0, 'bytes': 0, 'lines': 0} for o in VALID_OWNERS}
    for p in parts:
        o = p['owner']
        by_owner[o]['parts'] += 1
        by_owner[o]['bytes'] += p['bytes']
        by_owner[o]['lines'] += p['lines']

    print(f"Split OK: {len(parts)} parts, source sha256={manifest['source_sha256']} ({len(raw):,} bytes, {total_lines:,} lines)")
    for o in VALID_OWNERS:
        st = by_owner[o]
        print(f"  {o:4s}: {st['parts']:2d} parts, {st['bytes']:10,d} bytes ({st['bytes']/1024:7.1f} KB), {st['lines']:6,d} lines")
    if unbalanced:
        print(f"  pre-existing unbalanced markers noted: {len(unbalanced)} ({', '.join(u['name'] for u in unbalanced[:10])})")
    return manifest


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--root', default='.')
    ap.add_argument('--source', default='index.html')
    ap.add_argument('--owners', default='src/game/owners.json')
    ap.add_argument('--out', default='src/game')
    ap.add_argument('--check-only', action='store_true')
    args = ap.parse_args()
    split_file(os.path.abspath(args.root), args.source, args.owners, args.out, check_only=args.check_only)
    return 0


if __name__ == '__main__':
    sys.exit(main())
