"""zoom2.py <framesdir> contact <out.png> <key> [step]   |   zoom2.py <framesdir> mp4 <out.mp4>  (follow-cam 2x crop around Ryo, true timing)"""
import sys, json, subprocess
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path
D = Path(sys.argv[1]); S = json.load(open(D / 'meta.json'))['shots']; W, H = 90, 110
def box(s): cx = (s[1] + s[3] / 2) * 2; cy = (s[2] + s[4] * 0.62) * 2; return (int(cx - W), int(cy - H), int(cx + W), int(cy + H))
if sys.argv[2] == 'contact':
    key = sys.argv[4]; st = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    idx = [i for i, s in enumerate(S) if (s[-1] or 'idle') == key][::st][:40]
    o = Image.new('RGB', (W * 2 * 10, H * 2 * ((len(idx) + 9) // 10)), (0, 0, 0)); g = ImageDraw.Draw(o)
    for k, i in enumerate(idx):
        o.paste(Image.open(D / ('%05d.jpg' % i)).crop(box(S[i])), ((k % 10) * W * 2, (k // 10) * H * 2)); g.text(((k % 10) * W * 2 + 3, (k // 10) * H * 2 + 3), 'f%d d%d' % (S[i][6], S[i][5]), fill=(255, 255, 0))
    o.save(sys.argv[3]); print(len(idx))
else:
    Z = D / 'zoom'; Z.mkdir(exist_ok=True); lines = []; ts = [s[0] / 1000 for s in S]
    for i, s in enumerate(S):
        im = Image.open(D / ('%05d.jpg' % i)).crop(box(s)).resize((W * 4, H * 4), Image.LANCZOS); g = ImageDraw.Draw(im); k = s[-1] or 'standing'
        lab = {'ArrowDown': 'WALK DOWN', 'ArrowUp': 'WALK UP', 'ArrowLeft': 'WALK LEFT', 'ArrowRight': 'WALK RIGHT', 'Shift+ArrowLeft': 'RUN LEFT', 'Shift+ArrowRight': 'RUN RIGHT'}.get(k, 'standing')
        g.rectangle([0, 0, W * 4, 34], fill=(20, 20, 28)); g.text((8, 8), lab + '   sheet frame %d' % s[6], fill=(255, 230, 120)); im.save(Z / ('%05d.png' % i))
        lines.append("file '%05d.png'" % i); lines.append('duration %.4f' % max(0.004, (ts[i + 1] - ts[i]) if i + 1 < len(ts) else 0.04))
    lines.append("file '%05d.png'" % (len(ts) - 1)); (Z / 'list.txt').write_text('\n'.join(lines) + '\n')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'list.txt', '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '16', str(Path(sys.argv[3]).resolve())], check=True, cwd=str(Z))
