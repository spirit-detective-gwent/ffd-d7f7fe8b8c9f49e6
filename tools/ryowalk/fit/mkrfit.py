import json,sys
A=sorted(json.load(open(sys.argv[1])),key=lambda x:x['f'])   # lean/nod/legs/air
B=sorted(json.load(open(sys.argv[2])),key=lambda x:x['f'])   # arms
tail=float(sys.argv[3]) if len(sys.argv)>3 else -42.9
H=[]
for a,b in zip(A,B):
    p=a['p'];q=b['p']
    H.append([p['lean'],p['nodN'],q['aL'],q['bL'],q['aR'],q['bR'],p['tL'],p['kL'],p['fL'],p['tR'],p['kR'],p['fR'],p['air'],tail,0.0])
M=[[h[0],h[1],h[4],h[5],h[2],h[3],h[9],h[10],h[11],h[6],h[7],h[8],h[12],h[13],h[14]] for h in H]
tab=[[round(v,3) for v in r] for r in H+M]
open('cmp/rfit2.js','w').write("var RFIT2 = "+json.dumps(tab)+";")
