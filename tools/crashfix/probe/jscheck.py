import re,sys,subprocess,tempfile,os
t=open(sys.argv[1],encoding='utf-8').read(); bad=0
for i,m in enumerate(re.finditer(r'<script(\s[^>]*)?>(.*?)</script>',t,re.S)):
    a=m.group(1) or ''
    if 'src=' in a or ('type=' in a and 'javascript' not in a and 'module' not in a): continue
    f=tempfile.NamedTemporaryFile('w',suffix='.js',delete=False,encoding='utf-8'); f.write(m.group(2)); f.close()
    r=subprocess.run(['node','--check',f.name],capture_output=True,text=True); os.unlink(f.name)
    if r.returncode: bad+=1; print('script',i,r.stderr[:400])
print('jscheck bad',bad)
