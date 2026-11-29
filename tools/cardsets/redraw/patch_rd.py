import re,base64,io
from PIL import Image
R='/workspace/v6568/redraw/'; O=R+'out/'
s=open('/workspace/v6568/cardsets/index.html').read()
def enc(im):
    b=io.BytesIO(); im.save(b,'WEBP',quality=95,method=6); return base64.b64encode(b.getvalue()).decode()
for k in ['ryo_plain_fig','ryo_concept_fig','ryo_concept','fff_charge','fff_wind','fff_swing1','fff_hay','aoi_blade_fig','aoi_blade']:
    pat=re.compile(r'("%s":"data:image/)(\w+)(;base64,)([A-Za-z0-9+/=]+)(")'%k)
    n=len(pat.findall(s)); new=enc(Image.open(O+k+'.png'))
    s=pat.sub(lambda m:m.group(1)+'webp'+m.group(3)+new+m.group(5),s); print(k,n)
i=s.find('"ryo_back":{'); j=s.find('"sheet":"data:image/',i)
m=re.compile(r'"sheet":"data:image/(\w+);base64,([A-Za-z0-9+/=]+)"').match(s,j)
s=s[:m.start()]+'"sheet":"data:image/webp;base64,'+enc(Image.open(O+'ryo_back_sheet.png'))+'"'+s[m.end():]
open(R+'game_new/index.html','w').write(s)
G=R+'game_new/'
Image.open(O+'aoi_slash.png').save(G+'board/aoi_slash.webp','WEBP',quality=92,method=4)
Image.open(O+'aoi_lightblade.png').save(G+'board/aoi_lightblade.webp','WEBP',quality=92,method=4)
Image.open(O+'aoi_blade_fig_hurt.png').save(G+'roster/aoi_blade_fig_hurt.webp','WEBP',quality=95)
print('ok')
