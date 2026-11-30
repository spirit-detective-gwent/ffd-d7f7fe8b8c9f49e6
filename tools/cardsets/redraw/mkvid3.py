import json,subprocess,os
O='/workspace/fff-testenv/out/v6568/review_cardsets/full/'
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def build(d,out):
    m=json.load(open(d+'/meta.json')); c=m['marks']['cards']; a=c[0][1]-0.5; b=c[-1][1]+5.0
    sel=[f for f in m['frames'] if a<=f[0]<=b]; lst=f'{d}/list.txt'
    with open(lst,'w') as fh:
        for i,f in enumerate(sel):
            fh.write(f"file '{os.path.abspath(f[1])}'\nduration {(sel[i+1][0]-f[0]) if i+1<len(sel) else 0.033:.5f}\n")
        fh.write(f"file '{os.path.abspath(sel[-1][1])}'\n")
    subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i',lst,'-vf','fps=30,scale=out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','slow','-crf','20','-r','30',out],check=True); print(out,len(sel))
def lab(t,x): return f"drawtext=fontfile={FONT}:text='{t}':fontsize=40:fontcolor=white:borderw=3:bordercolor=black:x=({x}-text_w/2):y=24"
parts=[]
for who,title in [('ryo','Ryo - Kazan Rush, Point-Blank Haymaker, Flame Dash Kick'),('aoi','Aoi - Rising Strike, Blueprint Flurry, Kata Drill')]:
    build(f'rec_full_{who}_old',f'/tmp/f_{who}_old.mp4'); build(f'rec_full_{who}_new',f'/tmp/f_{who}_new.mp4')
    out=O+f'{who}_full_side_by_side.mp4'; parts.append(out)
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'/tmp/f_{who}_old.mp4','-i',f'/tmp/f_{who}_new.mp4','-filter_complex',f"[0:v][1:v]hstack=inputs=2:shortest=1,{lab('Live art',390)},{lab('Redraw',1170)},drawtext=fontfile={FONT}:text='{title}':fontsize=26:fontcolor=yellow:borderw=3:bordercolor=black:x=(w-text_w)/2:y=80,format=yuv420p",'-c:v','libx264','-preset','slow','-crf','23','-r','30','-movflags','+faststart',out],check=True)
with open('/tmp/cat3.txt','w') as f:
    for p in parts: f.write(f"file '{p}'\n")
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','concat','-safe','0','-i','/tmp/cat3.txt','-c','copy','-movflags','+faststart',O+'full_ingame_side_by_side.mp4'],check=True)
