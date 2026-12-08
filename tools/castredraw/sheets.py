#!/usr/bin/env python3
"""sheets.py: used-cells-only contact sheets (old on top, new below) + in-game zoom pairs, into /workspace/ch1-redraw/shots."""
from PIL import Image
O='/workspace/ch1-redraw/'; S=O+'shots/'; C=O+'cast/shots/'
def cell(p,c,r,cw=208,ch=272): return Image.open(p).convert('RGBA').crop((c*cw,r*ch,c*cw+cw,r*ch+ch))
def sheet(out,srcs,cells,extra=None):
    W=sum(x[3] if len(x)>3 else 208 for x in cells); c=Image.new('RGB',(W,544),(150,152,162))
    for j,src in enumerate(srcs):
        x=0
        for it in cells:
            n,cc,r=it[:3]; cw=it[3] if len(it)>3 else 208; ch=it[4] if len(it)>4 else 272
            f=cell(src%n,cc,r,cw,ch); c.paste(f,(x,j*272+272-ch),f); x+=cw
    c.save(out); print(out)
sheet(S+'cast_sheet_gouki.png',[O+'gouki/orig/gouki_%s.png',O+'gouki/b1/gouki_%s.webp'],[('cw',2,0),('cw',1,1),('cw',1,2),('cw',1,3),('kn',0,0),('hurt',1,0)])
sheet(S+'cast_sheet_bando.png',[O+'cast/orig/bando_%s.png',O+'cast/b1/bando_%s.webp'],[('cw',2,0),('cw',1,1),('cw',1,2),('cw',1,3),('kn',0,0)])
sheet(S+'cast_sheet_mizuno.png',[O+'cast/orig/mizuno_%s.png',O+'cast/b1/mizuno_%s.webp'],[('cw',2,0),('kn',0,0),('walk',0,2,192,256),('walk',1,2,192,256)])
spec={'gouki_stand':(216,480,80,90),'gouki_kneel':(216,480,80,90),'gouki_lying':(230,478,110,60),'bando_track':(285,405,150,80),'mizuno_lib':(243,480,80,80)}
for n,(cx,cy,hw,hh) in spec.items():
    box=(cx-hw,cy-hh,cx+hw,cy+hh); a=Image.open(C+'before_%s.png'%n).convert('RGB').crop(box); b=Image.open(C+'after_%s.png'%n).convert('RGB').crop(box)
    s=3; c=Image.new('RGB',(a.width*s*2+12,a.height*s)); c.paste(a.resize((a.width*s,a.height*s),Image.LANCZOS),(0,0)); c.paste(b.resize((b.width*s,b.height*s),Image.LANCZOS),(a.width*s+12,0)); c.save(S+'cast_zoom_%s.png'%n)
print('zooms done')
