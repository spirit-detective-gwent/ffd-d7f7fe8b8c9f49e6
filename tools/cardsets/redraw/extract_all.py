import re,base64,io,json
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
import numpy as np
from PIL import Image
CS=(_FFD + '/')
s=open(CS+'index.html').read()
ci=s.find('window.CLIPS=')
CL=['aoi_slash','aoi_rising','aoi_kata','aoi_counter','aoi_flurry','aoi_heal','aoi_back','aoi_aura','aoi_read','ryo_jab','ryo_haymaker','ryo_flamekick','ryo_headbutt','ryo_heal','ryo_barrage','ryo_summon','ryo_taunt','ryo_back']
meta={}
for k in CL:
    i=s.find('"%s":{'%k,ci); seg=s[i:i+8000000]
    hdr=seg[:seg.find('"cues"')] if '"cues"' in seg[:20000] else seg[:20000]
    w=int(re.search(r'"w":(\d+)',seg).group(1)); h=int(re.search(r'"h":(\d+)',seg).group(1))
    nf=re.search(r'"frames":\[(.*?)\]',seg,re.S).group(1).count('{"ms"')
    m=re.search(r'"sheet":"([^"]+)"',seg); sh=m.group(1)
    if sh.startswith('data:'):
        im=Image.open(io.BytesIO(base64.b64decode(sh.split(',',1)[1])))
    else:
        im=Image.open(CS+sh.split('?')[0])
    im=im.convert('RGBA'); cols=im.width//w
    mob=re.search(r'"mob":\{[^}]*?"sheet":"([^"]+)"',seg[:seg.find('"cues"')+2000] if '"cues"' in seg else seg[:3000])
    meta[k]={'w':w,'h':h,'n':nf,'cols':cols,'sheet':sh[:60] if not sh.startswith('data:') else 'DATA','size':im.size,'mob':bool(mob)}
    for f in range(nf):
        x=(f%cols)*w; y=(f//cols)*h
        im.crop((x,y,x+w,y+h)).save(f'frames/{k}_{f}.png')
    print(k,meta[k])
json.dump(meta,open('frames/meta.json','w'),indent=1)
