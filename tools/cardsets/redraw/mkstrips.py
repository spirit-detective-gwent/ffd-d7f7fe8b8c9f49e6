import json, math
from PIL import Image
meta=json.load(open('frames/meta.json'))
W,H=1600,900
plan={}
for k,m in meta.items():
    if k=='aoi_slash': continue
    n=m['n']; frames=[Image.open(f'frames/{k}_{i}.png').convert('RGBA') for i in range(n)]
    if k=='ryo_back': idx=[i for i in range(n) if i!=4]
    else: idx=list(range(n))
    # union bbox
    bbs=[f.getbbox() for f in frames]; ub=(min(b[0] for b in bbs),min(b[1] for b in bbs),max(b[2] for b in bbs),max(b[3] for b in bbs))
    ng=math.ceil(len(idx)/6); per=math.ceil(len(idx)/ng)
    groups=[idx[g*per:(g+1)*per] for g in range(ng)]
    for gi,grp in enumerate(groups):
        cw=W//len(grp); uw,uh=ub[2]-ub[0],ub[3]-ub[1]
        sc=min((cw-16)/uw,(H-60)/uh)
        sheet=Image.new('RGBA',(W,H),(200,202,208,255))
        for ci,i in enumerate(grp):
            f=frames[i].crop(ub); f=f.resize((max(1,int(uw*sc)),max(1,int(uh*sc))),Image.LANCZOS)
            sheet.alpha_composite(f,(ci*cw+(cw-f.width)//2,H-30-f.height))
        name=f'{k}_g{gi}'; sheet.convert('RGB').save(f'strips/{name}.png'); plan[name]={'clip':k,'frames':grp,'cw':cw}
        print(name,grp,round(sc,3))
json.dump(plan,open('strips/plan.json','w'),indent=1)
