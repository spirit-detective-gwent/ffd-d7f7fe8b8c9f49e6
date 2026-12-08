import sys
from PIL import Image, ImageDraw
# usage: mkside.py old new row ncols out [first] [count]
o,n,row,nc,out=sys.argv[1:6]; nc=int(nc); a=int(sys.argv[6]) if len(sys.argv)>6 else 0; cnt=int(sys.argv[7]) if len(sys.argv)>7 else nc
O=Image.open(o).convert('RGBA'); N=Image.open(n).convert('RGBA'); row=int(row)
sc=1.0; W=int(208*sc); 
im=Image.new('RGBA',(cnt*W,2*272),(110,140,110,255)); d=ImageDraw.Draw(im)
for k in range(cnt):
    f=a+k
    for r,S in enumerate((O,N)):
        c=S.crop((f*208+0,row*272,f*208+208,row*272+272)); im.paste(c,(k*W,r*272),c)
    d.text((k*W+3,3),str(f),fill='white'); d.line([(k*W+104,0),(k*W+104,544)],fill=(255,255,255,50))
d.line([(0,259),(cnt*W,259)],fill=(255,0,0,255)); d.line([(0,272+259),(cnt*W,272+259)],fill=(255,0,0,255))
im.save(out)
