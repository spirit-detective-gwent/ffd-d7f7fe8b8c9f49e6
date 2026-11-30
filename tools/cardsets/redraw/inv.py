import re,base64,io,json
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from PIL import Image
s=open((_FFD + '/index.html')).read()
img={}
for m in re.finditer(r'"((?:ryo|aoi|fff|fin)_[A-Za-z0-9_]+)":"data:image/(\w+);base64,([A-Za-z0-9+/=]+)"',s):
    k=m.group(1)
    if k in img: continue
    try: im=Image.open(io.BytesIO(base64.b64decode(m.group(3))))
    except Exception: continue
    img[k]=im.size; im.save(f'off/{k}.png')
ci=s.find('window.CLIPS=')
clips={}
for m in re.finditer(r'"((?:ryo|aoi)_[a-z0-9_]+)":\{"w":(\d+),"h":(\d+)',s[ci:ci+40000000]):
    k=m.group(1)
    if k in clips: continue
    seg=s[ci+m.start():ci+m.start()+3000]
    nf=len(re.findall(r'\{"ms":',seg.split('"sheet"')[0])) if '"sheet"' in seg else None
    clips[k]=(int(m.group(2)),int(m.group(3)),nf)
json.dump({'img':img,'clips':clips},open('inventory_raw.json','w'),indent=1)
print(len(img),'imgs'); print(sorted(img.items()))
print(clips)
