import subprocess, os, shutil, sys
from PIL import Image, ImageDraw, ImageFont
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F=ImageFont.truetype(FB,24); F2=ImageFont.truetype(FB,18)
def bgc(p):
    im=Image.open(p).convert('RGBA'); b=Image.new('RGBA',im.size,(110,140,112,255)); b.alpha_composite(im); return b.convert('RGB')
W,H=208,272
NEWD=sys.argv[1] if len(sys.argv)>1 else 'wt/world'
SH={'walk':(bgc('old/ryo_walk.webp'),bgc(NEWD+'/ryo_walk.webp'),8,92.5,(34,174)),'jog':(bgc('old/ryo_jog.webp'),bgc(NEWD+'/ryo_jog.webp'),12,36.8,(8,208))}
S=2.6
CWMAX=max(int((v[4][1]-v[4][0])*S) for v in SH.values())
def frame(kind,i,label):
    old,new,n,ms,(x0,x1)=SH[kind]; cw=int((x1-x0)*S); ch=int(H*S)
    o=Image.new('RGB',(CWMAX*2,ch*2+110),(30,30,38)); d=ImageDraw.Draw(o); xo=(CWMAX-cw)//2
    d.text((10,6),('SIDE WALK' if kind=='walk' else 'SIDE RUN (jog)')+'   ['+label+']   frame %d/%d'%(i,n),font=F,fill=(255,255,255))
    for vi,(vn,r) in enumerate((('FACING LEFT',1),('FACING RIGHT',2))):
        d.text((vi*CWMAX+10,44),vn,font=F2,fill=(200,220,255))
        for ri,(sh,lab) in enumerate(((old,'OLD MODEL 8a761a3a'),(new,'NEW (v3d)'))):
            y=70+ri*(ch+20)//1 if False else 70+ri*(ch+0)
            c=sh.crop((i*W+x0,r*H,i*W+x1,(r+1)*H)).resize((cw,ch),Image.NEAREST); o.paste(c,(vi*CWMAX+xo,y))
            gy=y+int(260*S); d.line([(vi*CWMAX,gy),(vi*CWMAX+CWMAX,gy)],fill=(255,80,80),width=1)
            d.text((vi*CWMAX+8,y+4),lab,font=F2,fill=(255,230,120))
    return o
tmp='/tmp/mkside_frames'; shutil.rmtree(tmp,ignore_errors=True); os.makedirs(tmp); n=[0]
def emit(kind,cycles,mult,label):
    old,new,nf,ms,_=SH[kind]; hold=ms*mult; t=0.0
    for c in range(cycles):
        for i in range(nf):
            im=frame(kind,i,label); k=max(1,int(round((t+hold/1000)*60))-int(round(t*60))); t+=hold/1000
            for _ in range(k): im.save('%s/%05d.png'%(tmp,n[0])); n[0]+=1
emit('walk',5,1,'1x game speed'); emit('walk',2,2,'0.5x slow'); emit('jog',6,1,'1x game speed'); emit('jog',3,2,'0.5x slow')
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','60','-i',tmp+'/%05d.png','-vf','format=yuv420p','-c:v','libx264','-crf','17','-movflags','+faststart',sys.argv[2] if len(sys.argv)>2 else 'review/side_v1.mp4'],check=True)
print('frames',n[0])
