# build_forgesampler.py (Forge Jet family, t4493u): turns the six rec_op2.py FXS=7..12 captures (/tmp/fxf1..6) into hanabi-review/opener-v3-forge/ryo_forge_sampler_sheet.png and the labelled frames for ryo_fire_sampler.mp4 (ffmpeg -framerate 30 -i /tmp/fxfb/v/%04d.png). Review tool only.
import sys, os, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
NAMES=['Forge Jet + Back Eruption','Rectangular Forge Blast','Pressure-Ring Forge Jet','Flaring Furnace Plume','Overpressure Backfire','Twin-Core Forge Lance']
NOTE=['the tight jet punches through, a jagged fire eruption bursts up behind him','a wide blocky column of flame, fire and embers exploding off its edges and end','compression rings pulse down the jet as it blasts through','tight at the fist, roaring out into a wide cone of flame and sparks behind him','the jet punches through and detonates in a backfire burst of embers and soot','a razor-bright core, two tight flame jets beside it and a trail of hot sparks']
A,B=92,138; BOX=(20,190,370,560); SC=2; PW,PH=(BOX[2]-BOX[0])*SC,(BOX[3]-BOX[1])*SC; TOP,BOT=96,64; W,H=PW,PH+TOP+BOT
F1=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',38); F2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17); F3=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
def panel(i,n,tag,spd):
    im=Image.open('/tmp/fxf%d/f%04d.png'%(i+1,n)).convert('RGB').crop(BOX).resize((PW,PH),Image.LANCZOS)
    c=Image.new('RGB',(W,H),(14,8,8)); c.paste(im,(0,TOP)); d=ImageDraw.Draw(c)
    d.text((18,10),'%d. %s'%(i+1,NAMES[i]),font=F1,fill=(255,214,120)); d.text((18,58),NOTE[i],font=F2,fill=(230,200,170))
    d.text((18,TOP+PH+14),tag,font=F3,fill=(255,255,255) if spd==1 else (255,170,60)); d.text((W-215,TOP+PH+22),'hit %d of 4 plays on frames %d-%d'%(4,A,B) if False else 'Ryo chain, 4 hits, 30 fps',font=F2,fill=(200,170,150))
    return c
frames=[]; 
for i in range(6):
    for n in range(A,B+1): frames.append(panel(i,n,'REAL SPEED',1))
    for n in range(A,B+1):
        p=panel(i,n,'HALF SPEED',2); frames.append(p); frames.append(p)
    for k in range(6): frames.append(frames[-1])
os.makedirs('/tmp/fxfb/v',exist_ok=True)
for k,f in enumerate(frames): f.save('/tmp/fxfb/v/%04d.png'%k)
print(len(frames),'frames',len(frames)/30,'s')
# contact sheet: peak frame (bright warm pixel count, hit 0 window)
CB=(25,255,375,545); peaks=[]
for i in range(6):
    best=None
    for n in range(102,112):
        a=np.asarray(Image.open('/tmp/fxf%d/f%04d.png'%(i+1,n)).convert('RGB').crop(CB)).astype(int)
        sc=((a[:,:,0]>215)&(a[:,:,1]>120)).sum()
        if best is None or sc>best[0]: best=(sc,n)
    peaks.append(best[1])
print('peaks',peaks)
cw=int((CB[2]-CB[0])*2.3); ch=int((CB[3]-CB[1])*2.3); S=Image.new('RGB',(cw*3+40,(ch+70)*2+20),(14,8,8)); d=ImageDraw.Draw(S)
for i in range(6):
    im=Image.open('/tmp/fxf%d/f%04d.png'%(i+1,peaks[i])).convert('RGB').crop(CB).resize((cw,ch),Image.LANCZOS); x=10+(i%3)*(cw+10); y=10+(i//3)*(ch+70)
    d.text((x,y),'%d. %s'%(i+1,NAMES[i]),font=F3,fill=(255,214,120)); S.paste(im,(x,y+36)); d.text((x,y+ch+40),NOTE[i],font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15),fill=(220,190,160))
S.save('/workspace/hanabi-review/opener-v3-forge/ryo_forge_sampler_sheet.png'); print(S.size)
