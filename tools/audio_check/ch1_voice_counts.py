"""Chapter 1 voice inventory after the Dec 29, 2026 FFX-style voicing cleanup.

Under Ernest's voicing rule, 52 optional clue/object-look, repeat-NPC and optional-NPC voice clips were deleted.
Their on-screen text remains. v6.7.49 (0223aa1a) -> this change:
  voice_pack/ch1 MP3 files: 1182 -> 1130
  character manifest line entries: 1084 -> 1032
Kept: shared story clips sota_line_06, aoi_line_259 and aoi_line_334, the six Fight B coaching clips,
and all 26 category-B lines. Battle audio counts are unchanged.
Future approved voice additions are allowed; the removed clips must stay removed.
"""
import json
from pathlib import Path

CH1_MP3_AFTER_FFX_CLEANUP = 1096  # 1182 - 52 - 16 unused Mizuno clips (Dec 31 2026) - 15 old + 7 new Mizuno post-fight clips (Jan 1 2027) - 10 unused legacy defeat clips
CH1_LINES_AFTER_FFX_CLEANUP = 997  # 1084 - 52 - 16 unused Mizuno clips (Dec 31 2026) - 16 old + 7 new Mizuno entries (Jan 1 2027) - 10 unused legacy defeat entries

def check_ch1_voice_counts(root):
    root = Path(root)
    base = root / 'voice_pack' / 'ch1'
    fx = json.loads((Path(__file__).resolve().parents[1] / 'voice_check' / 'ffx_silence_lines.json').read_text(encoding='utf-8'))
    ids, lines, missing = set(), 0, []
    mapped = set()
    master = json.loads((base / 'master_manifest.json').read_text(encoding='utf-8'))
    for key, block in master.items():
        if not isinstance(block, dict) or not (key.lower().startswith('phase') or key == 'characters'):
            continue
        for b in block.values():
            if isinstance(b, dict) and b.get('manifest'):
                p = base / b['manifest']
                for l in json.loads(p.read_text(encoding='utf-8')).get('lines', []):
                    lines += 1
                    if l.get('id'):
                        ids.add(l['id'])
                    if l.get('mp3') and not (p.parent / l['mp3']).is_file():
                        missing.append(l.get('id'))
                    elif l.get('id') and l.get('mp3'):
                        # Approved replacement takes can use a new cache-busting filename.
                        mapped.add(l['id'])
    mp3 = list(base.rglob('*.mp3'))
    deleted = {x['id'] for x in fx['deleted']}
    returned = sorted((deleted & ids) | {p.stem for p in base.rglob('*') if p.is_file() and p.stem in deleted}
                      | {x['id'] for x in fx['deleted'] if (root / x['file']).exists()})
    kept = [x for x in fx['shared'] + fx['keep']]
    kept_ids = {x['id'] for x in kept}
    present = {p.stem for p in mp3}
    lost = sorted(i for i in kept_ids if i not in ids or (i not in present and i not in mapped))
    ok = (not returned and not lost and not missing and
          len(mp3) >= CH1_MP3_AFTER_FFX_CLEANUP and lines >= CH1_LINES_AFTER_FFX_CLEANUP)
    detail = {'ch1_mp3': len(mp3), 'manifest_lines': lines,
              'after_ffx_cleanup': {'ch1_mp3': CH1_MP3_AFTER_FFX_CLEANUP, 'manifest_lines': CH1_LINES_AFTER_FFX_CLEANUP},
              'removed_clips_returned': returned, 'retained_clips_lost': lost, 'manifest_files_missing': missing[:10]}
    return ok, detail
