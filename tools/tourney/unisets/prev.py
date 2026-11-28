import sys
from PIL import Image
# prev.py out.png sheet1 [sheet2 ...] : stack sheets scaled to width 1400 on grey
ims=[]
for p in sys.argv[2:]:
    im=Image.open(p).convert('RGBA'); r=min(1.0,1400/im.width); im=im.resize((int(im.width*r),int(im.height*r)),Image.LANCZOS); ims.append(im)
W=max(i.width for i in ims); H=sum(i.height for i in ims)
o=Image.new('RGBA',(W,H),(90,90,110,255)); y=0
for i in ims: o.alpha_composite(i,(0,y)); y+=i.height
o.convert('RGB').save(sys.argv[1])
