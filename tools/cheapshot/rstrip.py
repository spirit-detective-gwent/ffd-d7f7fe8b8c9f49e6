import sys, json
from PIL import Image, ImageDraw
# rstrip.py recdir out width cols frames... : review strip, each frame cropped to the takedown canvas (zoom-following), labelled with frame/time + the enemy beat
d,out,tw,cols=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); fr=[int(v) for v in sys.argv[5:]]
L=json.load(open(d+'/log.json')); bb=L['bbs']; fps=L.get('fps',30)
import os
BEAT=dict((int(a),b) for a,b in (x.split('=',1) for x in os.environ.get('BEATS','').split(';') if x))
NAME={'startle':'startled half-turn','flinch':'startled flinch','surp':'surprise face (legs swept, tipping)','surp':'surprise face','pain':'pain face','':''}
mir=any(':left' in x[1] for x in L['log'] if 'td3:start' in x[1]); ref=next(b for b in bb if b); last=ref; th=int(tw*0.62)
W=Image.new('RGB',(tw*cols,th*((len(fr)+cols-1)//cols)),(16,16,16))
for k,i in enumerate(fr):
    b=bb[i] if i<len(bb) and bb[i] else last; last=b
    im=Image.open('%s/f%04d.png'%(d,i)).convert('RGB'); Q=im.width/390.0
    cx=b[0]+b[2]*(0.38 if mir else 0.62); cw=b[2]*0.5; ch=cw*0.62; y1=b[1]+b[3]*0.97
    im=im.crop(tuple(int(v*Q) for v in (cx-cw/2,y1-ch,cx+cw/2,y1))).resize((tw,th),Image.LANCZOS)
    t='%d  %.2fs  %s'%(i,i/fps,BEAT.get(i) or (NAME.get(b[4] if len(b)>4 else '','') if i<len(bb) and bb[i] else '')); dr=ImageDraw.Draw(im); dr.rectangle((0,0,7*len(t)+8,15),fill=(0,0,0)); dr.text((4,2),t,fill=(255,255,140))
    W.paste(im,((k%cols)*tw,(k//cols)*th))
W.save(out); print(W.size)
