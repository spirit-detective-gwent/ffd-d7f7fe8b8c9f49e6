#!/usr/bin/env python3
"""fetch_refs.py: pose reference photos for the opener-v2 Ryo sheet (op2), from Wikimedia Commons (free licences); writes <pose>_<n>.jpg + SOURCES.tsv."""
import json, urllib.request, urllib.parse, os, time, sys
os.chdir(os.path.dirname(os.path.abspath(__file__)))
Q={'charge':['karate kiai','kiai'],'hook':[],'gut':[],'upper':['uppercut','Ramses Thimoumi'],'cross':['boxing punch','boxer punching'],'palm':['palm strike','shotei','tai chi push hands'],'walk':['man walking','pedestrian walking'],'cocky':['boxing stance','boxer pose'],'dash':['fencing lunge','lunge exercise']}
H={'User-Agent':'GwentGameRefs/1.0 (pose reference research; contact ownageville777@gmail.com)'}
src=[l.split('\t') for l in open('SOURCES.tsv').read().splitlines() if l] if os.path.exists('SOURCES.tsv') else []
def api(q):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'search','gsrnamespace':6,'gsrlimit':10,'gsrsearch':q,'prop':'imageinfo','iiprop':'url|extmetadata|mime','iiurlwidth':640})
    for t in range(10):
        try: d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=25))
        except Exception as e: d={'error':str(e)}
        if 'error' not in d: return d
        time.sleep(6+t*3)
    return {}
for k,qs in Q.items():
    n=len([s for s in src if s[0].startswith(k+'_')])
    for q in qs:
        if n>=3: break
        d=api(q)
        for p in (d.get('query',{}).get('pages',{}) or {}).values():
            ii=p['imageinfo'][0]
            if ii.get('mime') not in ('image/jpeg','image/png') or not ii.get('thumburl'): continue
            fn='%s_%d.jpg'%(k,n)
            try: open(fn,'wb').write(urllib.request.urlopen(urllib.request.Request(ii['thumburl'],headers=H),timeout=25).read())
            except Exception as e: time.sleep(2); continue
            md=ii.get('extmetadata',{}); src.append([fn,p['title'],ii.get('descriptionurl',''),md.get('LicenseShortName',{}).get('value',''),md.get('Artist',{}).get('value','')[:80].replace('\t',' ').replace('\n',' ')])
            n+=1; time.sleep(0.5)
            if n>=3: break
        time.sleep(2)
    print(k,n,flush=True)
open('SOURCES.tsv','w').write('\n'.join('\t'.join(x) for x in src)+'\n')
print('done')
