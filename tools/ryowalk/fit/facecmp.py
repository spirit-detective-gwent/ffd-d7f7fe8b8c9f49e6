import sys, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
W,H=208,272
def face(p,row,f):
    im=Image.open(p).convert('RGBA'); c=np.array(im.crop((f*W,row*H,(f+1)*W,(row+1)*H))).astype(int)
    a=c[...,3]>100
    sk=(c[...,0]>200)&(c[...,1]>150)&(c[...,1]<215)&(c[...,2]>105)&(c[...,2]<185)&(c[...,0]-c[...,2]>45)&a
    lab,k=ndimage.label(sk); best=0;bi=0
    for i in range(1,k+1):
        n=(lab==i).sum()
        if n>best and np.where(lab==i)[0].mean()<150: best=n;bi=i
    yy,xx=np.where(lab==bi); cx,cy=int(xx.mean()),int(yy.mean())
    return im.crop((f*W+cx-34,row*H+cy-34,f*W+cx+34,row*H+cy+34))
if __name__=='__main__':
    # usage: out sc  label:path:row:frame ...
    out=sys.argv[1]; sc=int(sys.argv[2]); items=[a.split(':') for a in sys.argv[3:]]
    im=Image.new('RGBA',(len(items)*68*sc,68*sc+14),(110,140,110,255)); d=ImageDraw.Draw(im)
    for i,(lab,p,r,f) in enumerate(items):
        c=face(p,int(r),int(f)).resize((68*sc,68*sc),Image.NEAREST); im.paste(c,(i*68*sc,14),c); d.text((i*68*sc+3,2),lab,fill='white')
    im.save(out)
