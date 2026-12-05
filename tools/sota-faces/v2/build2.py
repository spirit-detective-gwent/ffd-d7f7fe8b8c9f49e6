import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from engine import *
import specs, importlib
import paintlib as PL, faces as F
from PIL import ImageDraw
NM=None
def render(name):
    global NM
    sp=specs.S[name]
    if NM is None: NM=neutral_nomouth()
    base=NM if 'tmouth' in sp else NEU
    arr=warp_base(sp['warp'],base)
    if 'aregion' in sp:
        r=sp['aregion']; col,m=region_transplant(None,None,r['rect'],r['feather']); arr=arr*(1-m)+col*m
    if 'tmouth' in sp:
        col,m=mouth_transplant(arr,sp['tmouth']); arr=arr*(1-m)+col*m
    im=downs(arr)
    pt=sp.get('paint',{})
    if pt:
        PL.X0,PL.Y0,PL.X1,PL.Y1=96,124,276,276
        L=PL.Layer()
        if 'blush' in pt: F.blush(L,pt["blush"],(13,8))
        if 'cheek_lines' in pt: F.cheek_lines(L,pt['cheek_lines'],1.0)
        if 'chin' in pt:
            m=Image.new('L',(PL.CW,PL.CH),0); x0,y0=PL.P(171,258); x1,y1=PL.P(201,268); ImageDraw.Draw(m).ellipse([x0,y0,x1,y1],fill=255); L.soft(m,(176,118,90),pt['chin'],2.2)
        if 'tear' in pt: F.tear_run(L,-1,*pt['tear'][:1],pt['tear'][1],pt['tear'][2],2.0)
        if 'sweat' in pt: F.sweat(L,*pt['sweat'])
        if 'sweat2' in pt: F.sweat(L,*pt['sweat2'])
        ov=L.down(); full=Image.new('RGBA',im.size,(0,0,0,0)); full.paste(ov,(96,124))
        im=Image.alpha_composite(im.convert('RGBA'),full).convert('RGB')
    return im
NAMES=['smile','happy','sheepish','fired','sad','surprised','scared','worried']
def sheet(names=NAMES,path=None,crop=(100,125,272,290),sc=2):
    ims=[render(n).crop(crop).resize(((crop[2]-crop[0])*sc,(crop[3]-crop[1])*sc),Image.LANCZOS) for n in names]
    w,h=ims[0].size; cols=4; rows=(len(ims)+cols-1)//cols
    s=Image.new('RGB',(w*cols,h*rows),(20,20,20))
    for i,im in enumerate(ims): s.paste(im,((i%cols)*w,(i//cols)*h))
    s.save(path); return s
if __name__=='__main__':
    import time; sheet(path=f'/workspace/sota-faces/work/faces2/sheet_{int(time.time())}.png')
