from PIL import Image, ImageDraw, ImageFont
import os
R='/workspace/fff-testenv/out/v6568/review_students'; os.makedirs(R,exist_ok=True)
A='/workspace/fff-testenv/out/v6568/art'; E='/workspace/fff-testenv/out/v6568/ext'; RUN='/workspace/fff-testenv/out/v6568/run3'
FB=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20)
FS=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
BG=(226,226,232)
def up(im,k): return im.resize((int(im.width*k),int(im.height*k)),Image.LANCZOS)
def walkcell(n,r,c=0): return Image.open(f'{A}/{n}_walk.webp').crop((c*208,r*272,c*208+208,r*272+272))
S=[('stu_tanaka','Tanaka Kenji','slim build · swept black hair','bully1'),('stu_mori','Mori Kenta','average build · bowl cut, round glasses','bully4'),('stu_kimura','Kimura Goro','big build · buzz cut','bully2')]
# ---- lineup ----
colw=[200,200,200,200,40,300]; W=300+sum(colw)+40; rowh=640
sheet=Image.new('RGBA',(W,90+rowh*3+330),BG+(255,)); d=ImageDraw.Draw(sheet)
d.text((24,20),'Opening-fight students: overworld (walk, 4 facings) + battle model',font=FB,fill=(30,30,40))
for j,(k,name,desc,old) in enumerate(S):
  y0=90+j*rowh
  d.rounded_rectangle([12,y0,W-12,y0+rowh-16],18,fill=(244,244,248))
  d.text((26,y0+20),name,font=FB,fill=(40,30,70))
  for q,t in enumerate(desc.split(' · ')): d.text((26,y0+62+q*26),t,font=F,fill=(70,70,80))
  d.text((26,y0+66+26*len(desc.split(' · '))),'plain black gakuran',font=FS,fill=(70,70,80)); d.text((26,y0+90+26*len(desc.split(' · '))),'possessed: purple eyes + wisps',font=FS,fill=(120,80,170))
  x=300
  for i,f in enumerate(['front','left','right','back']):
    im=up(walkcell(k,i),2.2); sheet.alpha_composite(im.crop((im.width//2-100,0,im.width//2+100,min(im.height,600))),(x,y0+12)); d.text((x+70,y0+rowh-46),f,font=FS,fill=(90,90,100)); x+=200
  x+=40
  fig=Image.open(f'{A}/{k}_fig.webp'); im=up(fig,3.0); sheet.alpha_composite(im,(x+150-im.width//2,y0+20)); d.text((x+100,y0+rowh-46),'battle model',font=FS,fill=(90,90,100))
# before + style reference
y0=90+3*rowh; d.text((26,y0+6),'Before (borrowed delinquent art)                      Style reference: existing students',font=F,fill=(40,40,50))
x=30
for n in ['bully1_fig','bully4_fig','bully2_fig']:
  im=up(Image.open(f'{E}/{n}.webp'),1.4); sheet.alpha_composite(im,(x,y0+40)); x+=im.width+20
x+=60
for n,lab in [('sota_fig','Arai Sota'),('kenta_fig','library student'),('stu_tanaka_fig','Tanaka (new)'),('stu_mori_fig','Mori (new)'),('stu_kimura_fig','Kimura (new)')]:
  im=up(Image.open((A if n.startswith('stu') else E)+f'/{n}.webp'),1.4); sheet.alpha_composite(im,(x,y0+40)); d.text((x,y0+40+im.height+2),lab,font=FS,fill=(80,80,90)); x+=im.width+30
sheet.convert('RGB').save(f'{R}/01_lineup.png'); print('lineup',sheet.size)
# ---- battles ----
for i,(k,name,desc,old) in enumerate(S):
  sc=Image.open(f'{RUN}/battle_tut{i+1}.png').convert('RGB')
  crop=sc.crop((300,90,560,370)); z=up(crop,2.4)
  out=Image.new('RGB',(sc.width+z.width+40,max(sc.height,z.height+80)),BG); out.paste(sc,(0,0)); out.paste(z,(sc.width+20,70))
  dd=ImageDraw.Draw(out); dd.text((sc.width+20,20),f'Fight {i+1}: {name} (zoom)',font=FB,fill=(30,30,40))
  out.save(f'{R}/0{i+2}_battle_{k[4:]}.png')
# ---- overworld ----
sc=Image.open(f'{RUN}/court_1_clean.png').convert('RGB'); crop=sc.crop((190,1080,570,1400)); z=up(crop,2.2)
out=Image.new('RGB',(sc.width+z.width+40,max(sc.height,z.height+80)),BG); out.paste(sc,(0,0)); out.paste(z,(sc.width+20,70))
dd=ImageDraw.Draw(out); dd.text((sc.width+20,20),'Front gate opening (zoom): Mori centre, Tanaka left, Kimura right',font=F,fill=(30,30,40))
out.save(f'{R}/05_courtyard_overworld.png'); print('done')
