# bktest_apply.py <tree> [--remove]: puts the TEST-ONLY "Bike chase (test)" Menu block (bktest_block.js) into index.html, or takes it out (--remove) before the real launch
import sys
p=sys.argv[1]+'/index.html'; s=open(p,encoding='utf-8').read(); b=open(''+__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/bktest_block.js',encoding='utf-8').read()
if '/*BKTEST_BEGIN*/' in s:
    i=s.index('/*BKTEST_BEGIN*/'); j=s.index('/*BKTEST_END*/')+len('/*BKTEST_END*/\n'); s=s[:i]+s[j:]
if '--remove' in sys.argv:
    import os; open(p+'.tmp','w',encoding='utf-8').write(s); os.replace(p+'.tmp',p); print('removed'); sys.exit(0)
k='/* ---------- Game Over (Erik t1758u)'
assert s.count(k)==1
s=s.replace(k,b+k,1); import os; open(p+'.tmp','w',encoding='utf-8').write(s); os.replace(p+'.tmp',p); print('applied')
