#!/usr/bin/env python3
"""keepold.py <newdir> : Erik t1743u - only cells the game uses are repainted; every other cell gets the old art back. USED lists (sheet -> cells (col,row)) from greps of index.html."""
import sys
from PIL import Image
O='/workspace/ch1-redraw/'
USED={ # name: (orig png, cell w, h, set of used (c,r) or rows)
 'gouki_kn':(O+'gouki/orig/gouki_kn.png',208,272,{(c,0) for c in range(4)}),
 'gouki_hurt':(O+'gouki/orig/gouki_hurt.png',208,272,{(c,0) for c in range(4)}),
 'bando_kn':(O+'cast/orig/bando_kn.png',208,272,{(c,0) for c in range(4)}),
 'mizuno_kn':(O+'cast/orig/mizuno_kn.png',208,272,{(c,0) for c in range(4)}),
 'mizuno_cw':(O+'cast/orig/mizuno_cw.png',208,272,{(2,0)}),
 'mai_kn':(O+'cast/origF/mai_kn.png',208,272,{(c,0) for c in range(4)}),
 'mai_hurt':(O+'cast/origF/mai_hurt.png',208,272,{(c,0) for c in range(4)}),
 'paint_kn':(O+'cast/origF/paint_kn.png',208,272,{(c,0) for c in range(4)}),
 'paint_hurt':(O+'cast/origF/paint_hurt.png',208,272,{(c,0) for c in range(4)}),
 'bully1_kn':(O+'cast/origM/bully1_kn.png',208,272,{(c,0) for c in range(4)}),
 'bully1_hurt':(O+'cast/origM/bully1_hurt.png',208,272,{(c,0) for c in range(4)}),
 'bully2_kn':(O+'cast/origM/bully2_kn.png',208,272,{(c,0) for c in range(4)}),
 'bully2_hurt':(O+'cast/origM/bully2_hurt.png',208,272,{(c,0) for c in range(4)}),
 'bully3_kn':(O+'cast/origM/bully3_kn.png',208,272,{(c,0) for c in range(4)}),
 'bully3_hurt':(O+'cast/origM/bully3_hurt.png',208,272,{(c,0) for c in range(4)}),
 'bully4_kn':(O+'cast/origM/bully4_kn.png',208,272,{(c,0) for c in range(4)}),
 'bully4_hurt':(O+'cast/origM/bully4_hurt.png',208,272,{(c,0) for c in range(4)}),
 'hall_mon_kn':(O+'cast/origM/hall_mon_kn.png',208,272,{(c,0) for c in range(4)}),
 'hall_mon_hurt':(O+'cast/origM/hall_mon_hurt.png',208,272,{(c,0) for c in range(4)}),
 'kurata_kn':(O+'cast/origM/kurata_kn.png',208,272,{(c,0) for c in range(4)}),
 'kurata_hurt':(O+'cast/origM/kurata_hurt.png',208,272,{(c,0) for c in range(4)}),
 'mizuno_walk':(O+'cast/orig/mizuno_walk.png',192,256,{(c,2) for c in range(4)}),
}
d=sys.argv[1]
for n,(op,cw,ch,used) in USED.items():
    import os
    p=os.path.join(d,n+'.webp')
    if not os.path.exists(p): continue
    new=Image.open(p).convert('RGBA'); old=Image.open(op).convert('RGBA')
    for r in range(new.height//ch):
        for c in range(new.width//cw):
            if (c,r) in used: continue
            box=(c*cw,r*ch,c*cw+cw,r*ch+ch); new.paste(old.crop(box),box)
    new.save(p,'WEBP',quality=92); print('kept old cells in',n)
