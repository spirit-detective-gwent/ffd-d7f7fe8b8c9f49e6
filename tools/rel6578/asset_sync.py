#!/usr/bin/env python3
"""asset_sync.py BRANCH [index]: bring ASSETS entries the branch changed vs 1d68163 into index (byte-exact string replace). Reports 3-way conflicts."""
import sys, subprocess, json, re
b=sys.argv[1]; idx=sys.argv[2] if len(sys.argv)>2 else 'index.html'
G=['git','-C','/workspace/rel-6578/wt']
def assets(text):
    for l in text.split('\n'):
        if l.startswith('window.ASSETS='): return l, json.loads(l[len('window.ASSETS='):].rstrip().rstrip(';'))
base=assets(subprocess.run(G+['show','1d68163:index.html'],capture_output=True,text=True).stdout)[1]
br=assets(subprocess.run(G+['show',b+':index.html'],capture_output=True,text=True).stdout)[1]
s=open(idx,encoding='utf-8').read(); line,tr=assets(s); new=line; ch=0; conf=0
for sec in br:
    if not isinstance(br[sec],dict): continue
    for k,v in br[sec].items():
        bv=base.get(sec,{}).get(k); tv=tr.get(sec,{}).get(k)
        if v==bv or v==tv: continue
        if tv!=bv: conf+=1; print('CONFLICT',sec,k); continue
        if tv is None: print('NEW KEY (not handled)',sec,k); conf+=1; continue
        old='"%s":%s'%(k,json.dumps(tv)); 
        assert new.count(old)==1, (k,new.count(old))
        new=new.replace(old,'"%s":%s'%(k,json.dumps(v))); ch+=1
s=s.replace(line,new); open(idx,'w',encoding='utf-8').write(s)
print('asset_sync',b,'changed',ch,'conflicts',conf)
