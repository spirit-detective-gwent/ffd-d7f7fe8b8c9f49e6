from PIL import Image, ImageDraw, ImageFont
import os as _os, pathlib as _pl; _FFD = _os.environ.get('FFD') or str(_pl.Path(__file__).resolve().parents[3])  # game tree (sun2-cleanup: was /workspace/fff-testenv/work/cardsets)
from pathlib import Path
R=Path('/workspace/fff-testenv/work/redraw'); O=R/'out'; FO=Path('/workspace/fff-testenv/work/fffvid/off'); CS=Path(_FFD)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',18)
def crop_fig(im):
    bb=im.getbbox(); return im.crop(bb) if bb else im
items=[('ryo_plain_fig','board idle',FO/'ryo_plain_fig.png',O/'ryo_plain_fig.png'),
('ryo_concept','card art',FO/'ryo_concept.png',O/'ryo_concept.png'),
('fff_charge','FFF charge',FO/'fff_charge.png',O/'fff_charge.png'),
('fff_wind','FFF wind-up',FO/'fff_wind.png',O/'fff_wind.png'),
('fff_swing1','FFF swing',FO/'fff_swing1.png',O/'fff_swing1.png'),
('fff_hay','FFF punch (back)',FO/'fff_hay.png',O/'fff_hay.png'),
('ryo_back[4]','FFF recover (back)',None,O/'back_finish.png'),
('aoi_blade_fig','Aoi board idle',R/'off/aoi_blade_fig.png',O/'aoi_blade_fig.png'),
('aoi_blade','Aoi card art',R/'off/aoi_blade.png',O/'aoi_blade.png'),
('aoi_blade_fig_hurt','Aoi hurt',CS/'roster/aoi_blade_fig_hurt.webp',O/'aoi_blade_fig_hurt.png')]
for i in range(8): items.append((f'aoi_slash[{i}]',f'Aoi slash {i+1}/8',('slash',i),('nslash',i)))
def load(p):
    if p is None: return Image.open(FO/'ryo_back_sheet.png').convert('RGBA').crop((720,0,900,250))
    if isinstance(p,tuple):
        src=CS/'board/aoi_slash.webp' if p[0]=='slash' else O/'aoi_slash.png'
        return Image.open(src).convert('RGBA').crop((p[1]*1536,0,(p[1]+1)*1536,2048))
    return Image.open(p).convert('RGBA')
H=300; cells=[]
for key,lab,a,b in items:
    A=load(a); B=load(b)
    # same scale for both (from official canvas height)
    sc=H/A.height; A=A.resize((max(1,int(A.width*sc)),H),Image.LANCZOS); B=B.resize((max(1,int(B.width*sc)),H),Image.LANCZOS)
    if A.width>260:  # wide clip tiles: crop to union bbox
        bb=[min(A.getbbox()[0],B.getbbox()[0])-6,0,max(A.getbbox()[2],B.getbbox()[2])+6,H]; A=A.crop(bb); B=B.crop(bb)
    w=A.width+B.width+12; c=Image.new('RGBA',(w,H+50),(205,205,212,255))
    c.alpha_composite(A,(0,46)); c.alpha_composite(B,(A.width+12,46))
    d=ImageDraw.Draw(c); d.text((4,2),lab,fill=(20,20,30),font=F); d.text((4,22),'old | new',fill=(90,90,110),font=F)
    cells.append(c)
rows=[];row=[];W=0
for c in cells:
    if W+c.width>2400 and row: rows.append(row); row=[]; W=0
    row.append(c); W+=c.width+10
rows.append(row)
sh=Image.new('RGB',(2400,sum(r[0].height+10 for r in rows)+60),(40,40,48)); y=50
ImageDraw.Draw(sh).text((10,12),'Card-battle redraw preview: current clothes, old art (left of each pair) vs new style (right)',fill=(255,255,255),font=F)
for r in rows:
    x=10
    for c in r: sh.paste(c.convert('RGB'),(x,y)); x+=c.width+10
    y+=r[0].height+10
sh.save('/workspace/fff-testenv/out/v6568/review_cardsets/redraw_preview/contact_sheet.png'); print(sh.size)
