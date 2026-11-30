#!/workspace/pwenv/bin/python3
"""sun1-int review gallery: copy the new-item shots into numbered feature folders, INDEX.md (one line per image), contact sheets.
usage: gallery.py OUT"""
import sys, os, shutil, glob, re
from pathlib import Path
from PIL import Image, ImageDraw
OUT = Path(sys.argv[1]); S = Path('/workspace/sun1/shots')
def desc(name):
    n = re.sub(r'\.png$', '', name); n = re.sub(r'^\d+_', '', n); return n.replace('_', ' ')
# kbsnd / hitko are not merged yet: their slots stay empty (placeholder line) until GALLERY_ADD=kbsnd,hitko names the merged ones; _tmp scratch is never copied.
def PEND(k, ext='png'): return sorted(f for f in glob.glob(str(S / k / ('**/*.' + ext)), recursive=True) if '/_tmp' not in f) if k in os.environ.get('GALLERY_ADD', '').split(',') else []
FEAT = [
  ('01_faculty_building', 'Faculty building: four-room Staff Room annex, enemy moments, walkthrough fixes', [
      ('build', sorted(glob.glob(str(S / 'faculty/build/*.png')))),
      ('walk2', sorted(glob.glob(str(S / 'faculty/walk2/*.png')))),
      ('look_fix', [str(S / 'faculty/01_html_look_before_after.png'), str(S / 'faculty/faculty_map_now_vs_proposed.png')])]),
  ('02_faculty_additions', 'Faculty building: the 7 approved additions (added_*)', [
      ('added', sorted(glob.glob(str(S / 'faculty/walk2/added_*.png'))))]),
  ('03_kitsune_boy', 'Kitsune BOY: the 9 changes, before / after', [
      ('build', sorted(glob.glob(str(S / 'kboy/build/*.png')))),
      ('banner_fix', sorted(glob.glob(str(S / 'int/banner/*live_vs_fix.png'))))]),
  ('04_challenger_lines', 'Ch1 challenger post-match lines (6 challengers x won / lost x first / rematch)', [
      ('lines', sorted(glob.glob(str(S / 'chal_lines/*.png'))))]),
  ('05_challenger_fighters_lotus', 'Challengers fight as the real selectable fighter (no bald Blue Lotus), mirror trim, Codex names', [
      ('main', sorted(glob.glob(str(S / 'lotus/*.png')))),
      ('codex_spawn', sorted(glob.glob(str(S / 'lotus/regress/*.png')))),
      ('fighters', sorted(glob.glob(str(S / 'lotus/regress/smoke/*.png'))))]),
  ('06_overkill', 'Overkill rating bonus on the scorecard; one win gong; longer slow-mo', [
      ('rating', sorted(glob.glob(str(S / 'overkill/*.png')))),
      ('slowmo', sorted(glob.glob('/workspace/sun1/okrun/smshots/*.png')))]),
  ('07_bugfix_restores', 'Sunday bugfix batch: Ch2 restores, herb garden hints, Coin Laundry door, Kaneda line', [
      ('f1b9', sorted(glob.glob(str(S / 'f1b9/**/*.png'), recursive=True))),
      ('herbgrow', sorted(glob.glob(str(S / 'herbgrow/**/*.png'), recursive=True))),
      ('laundry', sorted(glob.glob(str(S / 'laundry/**/*.png'), recursive=True))),
      ('kanata', sorted(glob.glob(str(S / 'kanata/**/*.png'), recursive=True)))]),
  ('08_playthrough_v6569', 'Merged test build v6.5.69: driven playthrough, Ch1 start -> Neon Game Center (Jin) end', [
      ('run', sorted(glob.glob(str(S / 'int/playthrough/*.png'))))]),
  # sun1-kbsnd / sun1-hitko (branched off sun1-int, merged later): drop their review shots in shots/kbsnd and shots/hitko, then rerun this script.
  ('09_kbsnd', 'Kitsune BOY punchier sounds + Done / Leave / Forfeit button sounds (sun1-kbsnd)', [
      ('shots', PEND('kbsnd')), ('clips', PEND('kbsnd', 'mp4'))]),
  ('10_hitko', 'Single-red knockout flow, time-based hit fade, group-KO pop-back fix (sun1-hitko)', [
      ('shots', PEND('hitko')), ('clips', PEND('hitko', 'mp4'))]),
]
def sheet(files, out, cols=5, w=230):
    ims = []
    for f in files:
        try: ims.append((f, Image.open(f).convert('RGB')))
        except Exception: pass
    if not ims: return None
    hs = [int(im.size[1] * w / im.size[0]) for _, im in ims]; H = min(max(hs), int(w * 2.3)); lab = 16
    rows = (len(ims) + cols - 1) // cols; S2 = Image.new('RGB', (w * cols, (H + lab) * rows), (245, 245, 245)); d = ImageDraw.Draw(S2)
    for k, (f, im) in enumerate(ims):
        r = min(w / im.size[0], H / im.size[1]); t = im.resize((max(1, int(im.size[0] * r)), max(1, int(im.size[1] * r))))
        x, y = (k % cols) * w, (k // cols) * (H + lab); S2.paste(t, (x + (w - t.size[0]) // 2, y + lab)); d.text((x + 3, y + 2), Path(f).name[:36], fill=(0, 0, 0))
    S2.save(out); return out
if OUT.exists(): shutil.rmtree(OUT)
OUT.mkdir(parents=True); idx = ['# Review gallery: sun1-int (v6.5.69 test build), new items not yet reviewed', '', 'Contact sheets are in each folder\'s `_sheets/`. One line per image below.', '']
sheets = []
for folder, title, groups in FEAT:
    F = OUT / folder; F.mkdir(); (F / '_sheets').mkdir(); idx += ['## %s: %s' % (folder, title), '']
    seen = set()
    for gname, files in groups:
        files = [f for f in files if os.path.isfile(f) and os.path.getsize(f) > 0]
        if not files: continue
        G = F / gname; G.mkdir(exist_ok=True); copied = []
        for f in files:
            src = Path(f); rel = src.relative_to(S) if str(src).startswith(str(S)) else Path(src.name)
            nm = str(rel).replace('/', '__') if gname in ('f1b9', 'herbgrow', 'laundry', 'kanata') else src.name
            if (gname, nm) in seen: continue
            seen.add((gname, nm)); dst = G / nm; shutil.copy2(src, dst)
            if nm.endswith('.mp4'):  # sun1-int: clips get a frame-strip contact sheet of their own (8 frames, evenly spaced)
                import subprocess, tempfile
                dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(src)], capture_output=True, text=True).stdout.strip() or 0)
                td = Path(tempfile.mkdtemp()); fr = []
                for j in range(8):
                    o = td / ('%s_t%04.1fs.png' % (Path(nm).stem, dur * (j + 0.5) / 8)); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '%.2f' % (dur * (j + 0.5) / 8), '-i', str(src), '-frames:v', '1', str(o)]); fr.append(str(o))
                o = sheet(fr, F / '_sheets' / ('clip_%s.png' % Path(nm).stem), cols=4, w=300)
                if o: sheets.append(str(o))
                shutil.rmtree(td, ignore_errors=True)
                idx.append('- `%s/%s/%s`: video clip, %.1f s, %s (frame sheet: _sheets/clip_%s.png)' % (folder, gname, nm, dur, desc(src.name.replace('.mp4', '')), Path(nm).stem))
                continue
            copied.append(dst)
            idx.append('- `%s/%s/%s`: %s (from %s)' % (folder, gname, nm, desc(src.name), src.parent))
        for i in range(0, len(copied), 20):
            o = sheet([str(c) for c in copied[i:i + 20]], F / '_sheets' / ('%s_%02d.png' % (gname, i // 20 + 1)))
            if o: sheets.append(str(o))
        idx.append('')
    if not any(l.startswith('- `%s/' % folder) for l in idx): idx += ['- (no images yet: pending merge; rerun tools/sun1int/gallery.py after it lands)', '']
(OUT / 'INDEX.md').write_text('\n'.join(idx) + '\n', encoding='utf8')
(OUT / 'SHEETS.txt').write_text('\n'.join(sheets) + '\n')
print('images', sum(1 for l in idx if l.startswith('- `')), 'sheets', len(sheets))
