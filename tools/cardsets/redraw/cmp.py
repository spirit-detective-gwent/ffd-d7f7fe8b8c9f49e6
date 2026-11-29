import json,sys
from PIL import Image, ImageDraw, ImageFont
meta=json.load(open('frames/meta.json'))
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',16)
def row(clip,src,H):
    m=meta[clip]; ims=[Image.open(f'{src}/{clip}_{i}.png').convert('RGBA') for i in range(m['n'])]
    ims=[im.resize((max(1,round(im.width*H/im.height)),H),Image.LANCZOS) for im in ims]
    W=sum(i.width for i in ims)+4*len(ims); r=Image.new('RGBA',(W,H),(58,62,72,255)); x=0
    for im in ims: r.alpha_composite(im,(x,0)); x+=im.width+4
    return r
def sheet(clips,out,H=150):
    rows=[]
    for c in clips:
        a=row(c,'frames',H); b=row(c,'out/cframes',H); rows.append((c,a,b))
    W=max(max(a.width,b.width) for _,a,b in rows)+20; Ht=sum(2*H+40 for _ in rows)
    S=Image.new('RGB',(W,Ht),(30,32,38)); d=ImageDraw.Draw(S); y=0
    for c,a,b in rows:
        d.text((10,y+2),f'{c}  (top: current, bottom: redraw)',fill=(255,220,120),font=F); y+=22
        S.paste(a,(10,y),a); y+=H+2; S.paste(b,(10,y),b); y+=H+16
    S.save(out); print(out,S.size)
if __name__=='__main__':
    sheet(sys.argv[2:],sys.argv[1])
