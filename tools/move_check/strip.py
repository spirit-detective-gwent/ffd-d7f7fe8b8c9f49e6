"""strip.py KEY MOVE WHO OUT.png f1,f2,...  contact strip of one Cheap Shot move (the game's own painter)."""
import sys, json, subprocess, pathlib, base64, io
from PIL import Image
HERE = pathlib.Path(__file__).resolve().parent; CS = HERE.parent / 'cheapshot'
key, mv, who, out, fr = sys.argv[1:6]
js = 'window.__STRIP=%s;' % json.dumps({'key': key, 'mv': mv, 'who': who, 'frames': [float(x) for x in fr.split(',')], 'zoom': float(sys.argv[6]) if len(sys.argv) > 6 else 0.75}) + (HERE / 'strip.js').read_text()
pathlib.Path('/tmp/strip_run.js').write_text(js)
o = subprocess.run(['/workspace/pwenv/bin/python3', 'cslab.py', 'x', 'EVAL', '/tmp/strip_run.js'], cwd=CS, capture_output=True, text=True, timeout=900).stdout
res = json.loads([l for l in o.splitlines() if l.startswith('EVAL ')][-1][5:])
ims = [Image.open(io.BytesIO(base64.b64decode(u.split(',', 1)[1]))) for u in res]
cols = min(int(sys.argv[7]) if len(sys.argv) > 7 else 6, len(ims)); rows = (len(ims) + cols - 1) // cols; w, h = ims[0].size
sh = Image.new('RGB', (w * cols, h * rows), (20, 20, 24))
for i, im in enumerate(ims): sh.paste(im, ((i % cols) * w, (i // cols) * h))
sh.save(out); print('strip', out, len(ims))
