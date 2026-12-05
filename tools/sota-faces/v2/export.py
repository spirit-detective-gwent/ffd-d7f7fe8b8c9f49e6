import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from build2 import *
from PIL import ImageDraw
import os
OUT='/tmp/sota_v2_out/'; os.makedirs(OUT,exist_ok=True)
SH='/workspace/sota-faces/shots/'
ims={}
for n in NAMES:
    ims[n]=render(n); ims[n].save(OUT+f'sota_{n}.png')
neu=Image.open(WT+'sota_neutral.webp').convert('RGB'); ang=Image.open(WT+'sota_angry.webp').convert('RGB')
order=[('neutral',neu),('angry',ang)]+[(n,ims[n]) for n in NAMES]
# ten-face sheet (full busts, 5x2)
s=0.62; w,h=int(360*s),int(480*s)
sheet=Image.new('RGB',(w*5+8*6,h*2+8*3+0),(24,24,24))
for i,(n,im) in enumerate(order):
    t=im.resize((w,h),Image.LANCZOS); x=8+(i%5)*(w+8); y=8+(i//5)*(h+8)
    sheet.paste(t,(x,y)); ImageDraw.Draw(sheet).text((x+6,y+6),n,fill=(255,255,255))
sheet.save(SH+'sota_expression_sheet_v2.png'); print(sheet.size)
# eye-region comparison against the ORIGINAL neutral
box=(112,128,262,200); sc=3; ew,eh=(box[2]-box[0])*sc,(box[3]-box[1])*sc
cmp_=Image.new('RGB',(ew*3+16,eh*3+16),(24,24,24))
for i,(n,im) in enumerate([('neutral (original)',neu)]+[(n,ims[n]) for n in NAMES]):
    c=im.crop(box).resize((ew,eh),Image.LANCZOS); x=4+(i%3)*(ew+4); y=4+(i//3)*(eh+4)
    cmp_.paste(c,(x,y)); ImageDraw.Draw(cmp_).text((x+6,y+6),n,fill=(255,255,255))
cmp_.save(SH+'eye_compare.png'); print(cmp_.size)
