import sys
P='/workspace/ch2-combined/wt/index.html'
s=open(P,encoding='utf8').read()
B0,B1='/* @@FFF_RIDERS_BEGIN','/* @@FFF_RIDERS_END */'
if B0 in s:
    i=s.index(B0); j=s.index(B1,i)+len(B1)+1; s=s[:i]+s[j:]
k=s.index('/* @@FFF_SUITR_END */'); e=s.index('\n',k)+1
s=s[:e]+open('/workspace/ch2-combined/wt/tools/riders388/riders_block.js',encoding='utf8').read()+s[e:]
open(P,'w',encoding='utf8').write(s); print('applied')
