import json,subprocess,os
O='/workspace/fff-testenv/out/v6568/review_cardsets/redraw_preview/'
def win(d,mode):
    m=json.load(open(d+'/meta.json'))
    if mode=='fff':
        st=[e[1]/1000 for e in m['ev'] if e[0]=='fin:start:fff'][0]; return m,st-1.5,st+7.5
    c=m['marks']['card']; return m,c-0.8,c+6.2
def build(d,mode,out):
    m,a,b=win(d,mode); fr=m['frames']; sel=[f for f in fr if a<=f[0]<=b]
    lst=f'{d}/list.txt'
    with open(lst,'w') as fh:
        for i,f in enumerate(sel):
            fh.write(f"file '{os.path.abspath(f[1])}'\nduration {(sel[i+1][0]-f[0]) if i+1<len(sel) else 0.033:.5f}\n")
        fh.write(f"file '{os.path.abspath(sel[-1][1])}'\n")
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',lst,'-vf','fps=30,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','slow','-crf','20','-r','30',out],check=True)
    print(out,len(sel))
for d,mode in [('rec_fff_old','fff'),('rec_fff_new','fff'),('rec_aoi_old','aoi'),('rec_aoi_new','aoi')]:
    build(d,mode,f'/tmp/{d}.mp4')
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def lab(t,x): return f"drawtext=fontfile={FONT}:text='{t}':fontsize=40:fontcolor=white:borderw=3:bordercolor=black:x=({x}-text_w/2):y=24"
for name,a,b,title in [('ryo_fff','/tmp/rec_fff_old.mp4','/tmp/rec_fff_new.mp4','Ryo - Fox Fire Fist'),('aoi_slash_hurt','/tmp/rec_aoi_old.mp4','/tmp/rec_aoi_new.mp4','Aoi - idle, Slash, hurt')]:
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',a,'-i',b,'-filter_complex',f"[0:v][1:v]hstack=inputs=2,{lab('Old art',390)},{lab('New art',1170)},drawtext=fontfile={FONT}:text='{title}':fontsize=30:fontcolor=yellow:borderw=3:bordercolor=black:x=(w-text_w)/2:y=80,format=yuv420p",'-c:v','libx264','-preset','slow','-crf','22','-r','30','-movflags','+faststart',O+f'{name}_side_by_side.mp4'],check=True)
with open('/tmp/cat.txt','w') as f:
    f.write(f"file '{O}ryo_fff_side_by_side.mp4'\nfile '{O}aoi_slash_hurt_side_by_side.mp4'\n")
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i','/tmp/cat.txt','-c','copy','-movflags','+faststart',O+'redraw_preview_side_by_side.mp4'],check=True)
