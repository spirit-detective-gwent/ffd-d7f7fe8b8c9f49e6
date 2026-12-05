"""clean plate: neutral portrait with brows, eyes and mouth diffused away (skin only)"""
from PIL import Image, ImageDraw
import numpy as np
from scipy import ndimage as ndi
SRC='/workspace/sota-faces/wt/portraits/sota_neutral.webp'
def build():
    im=Image.open(SRC).convert('RGB'); a=np.asarray(im).astype(np.float32)
    H,W=a.shape[:2]; lum=a@np.array([.3,.59,.11],np.float32)
    mm=np.zeros((H,W),bool)
    def box(x0,x1,y0,y1,thr):
        b=np.zeros((H,W),bool); b[y0:y1,x0:x1]=True; return b&(lum<thr)
    for sx in (1,-1):
        mx=lambda x0,x1:(x0,x1) if sx==1 else (372-x1,372-x0)
        mm|=box(*mx(119,182),140,166,188)          # brow
        mm|=box(*mx(119,176),156,194,184)           # lashes, iris, lower lid
        m=Image.new('L',(W,H),0); d=ImageDraw.Draw(m)
        x0,x1=mx(123,166); d.ellipse([x0,164,x1,183],fill=255); mm|=np.asarray(m)>0   # sclera
    mm|=box(150,224,234,262,176)  # mouth
    mm=ndi.binary_dilation(mm,iterations=2)
    mm=ndi.binary_closing(mm,iterations=2)
    known=((~mm)&(lum>150)&(a[...,0]>a[...,2]*1.12)).astype(np.float32)
    hole=mm|(lum<=150)|(a[...,0]<=a[...,2]*1.12)
    cur=a.copy(); kn=known.copy(); filled=np.zeros_like(known)
    for s in (1.5,3,6,12,24):
        num=np.stack([ndi.gaussian_filter(cur[...,c]*kn,s) for c in range(3)],-1)
        den=ndi.gaussian_filter(kn,s)[...,None]
        est=num/np.maximum(den,1e-4)
        new=(kn==0)&(den[...,0]>0.12)&mm
        cur[new]=est[new]; kn[new]=1
    sm=np.stack([ndi.gaussian_filter(cur[...,c],1.5) for c in range(3)],-1)
    h=np.clip(ndi.gaussian_filter(mm.astype(np.float32),1.2)*1.6,0,1)[...,None]
    res=cur*(1-h)+sm*h
    res=np.where(h>0.003,res,a)
    return Image.fromarray(np.clip(res,0,255).astype(np.uint8)), mm
if __name__=='__main__':
    p,mm=build(); p.save('plate.png'); Image.fromarray((mm*255).astype(np.uint8)).save('plate_mask.png')
    p.crop((100,130,280,280)).resize((900,750),Image.LANCZOS).save('plate_zoom.png')
