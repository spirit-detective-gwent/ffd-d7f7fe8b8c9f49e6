import sys, numpy as np
from PIL import Image
W,H=208,272
def meas(p,row,n):
    im=np.array(Image.open(p).convert('RGBA'))[...,3]>100
    out=[]
    for f in range(n):
        a=im[row*H:(row+1)*H, f*W:(f+1)*W]
        ys,xs=np.where(a); bot=ys.max()
        fl=a[bot-22:bot+1]; fx=np.where(fl.any(0))[0]
        # leg lowest rows: per-foot extents (two clusters)
        hd=ys.min()
        # torso extent at row hd+110 (chest-ish)
        r=a[hd+90]; tx=np.where(r)[0]
        out.append((f,hd,bot,fx.min(),fx.max(),fx.max()-fx.min(),tx.min() if len(tx) else -1,tx.max() if len(tx) else -1))
    return out
for p in sys.argv[3:]:
    r=int(sys.argv[1]); n=int(sys.argv[2]); print(p)
    print(' f headTop bottom footL footR footSpan chest(hd+90)L R')
    for t in meas(p,r,n): print(*t)
