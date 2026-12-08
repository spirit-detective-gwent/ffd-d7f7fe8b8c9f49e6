import re
p='/workspace/ryo-walk/wt/tools/ryoaoi/ra.js'; s=open(p).read()
new=open('/workspace/ryo-walk/cmp/rfit2.js').read()
s=re.sub(r'var RFIT2 = \[\[.*?\]\];',lambda m:new,s,count=1,flags=re.S)
open(p,'w').write(s)
