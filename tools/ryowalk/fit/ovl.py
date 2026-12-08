import sys
from PIL import Image
import numpy as np
old=Image.open(sys.argv[1]).convert('RGBA'); d=sys.argv[2]; out=sys.argv[3]; n=int(sys.argv[4])
im=Image.new('RGBA',(208*n,272),(110,140,110,255))
for f in range(n):
    o=old.crop((f*208,272,f*208+208,544)); r=Image.open(f'{d}/f{f:02d}.png').convert('RGBA')
    a=np.array(o)[...,3]>40; b=np.array(r)[...,3]>40
    ov=np.zeros((272,208,4),np.uint8); ov[a&~b]=(255,60,0,230); ov[b&~a]=(0,120,255,230); ov[a&b]=(230,230,230,255)
    O=Image.fromarray(ov); im.paste(O,(f*208,0),O)
im.save(out)
