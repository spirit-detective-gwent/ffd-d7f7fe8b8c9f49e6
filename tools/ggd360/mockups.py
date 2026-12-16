#!/workspace/pwenv/bin/python3
"""GGD-360 mockup stills (staged: the final CSS from ggd360.css injected over the real game / title screen). usage: mockups.py <worktree> [port] --shots DIR"""
import sys
exec(open('/workspace/ch2-combined/wt/tools/ggd360/common.py').read())
from PIL import Image, ImageDraw
D = '/workspace/ch2-combined/wt/tools/ggd360/'
CSS = open(D + 'ggd360.css').read(); SVG = open(D + 'flame.svg.txt').read()
INJ = "(function(css){ var s=document.createElement('style'); s.id='mk360'; s.textContent=css; document.head.appendChild(s); return 1; })"
async def main():
    h = serve(root, PORT)
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p); await past(pg); await ev(pg, CH2); await calm(pg); await pg.wait_for_timeout(600)
        await pg.evaluate(INJ + "(%s)" % json.dumps(CSS))
        await pg.evaluate("(svg)=>{ var n=document.createElement('div'); n.id='svFlame'; n.className='on'; n.innerHTML=svg; n.style.animationDelay='-.36s'; n.style.animationPlayState='paused'; n.querySelectorAll('.fm,.fc').forEach(e=>{e.style.animationPlayState='paused';e.style.animationDelay='-.2s'}); document.body.appendChild(n); }", SVG)
        await pg.wait_for_timeout(200)
        await pg.screenshot(path=SH + '/ggd360_mockup_icon.png')
        im = Image.open(SH + '/ggd360_mockup_icon.png').convert('RGB'); ImageDraw.Draw(im).text((8, 830), 'MOCKUP (staged): autosave flame, bottom-right, mid-flicker', fill=(255, 255, 255))
        im.save(SH + '/ggd360_mockup_icon.png')
        z = im.crop((310, 764, 390, 844)).resize((320, 320), Image.LANCZOS); z.save(SH + '/ggd360_mockup_icon_zoom.png')
        await b.close()
        seed = ("var n=Date.now();function B(x,m,w,t,k){return JSON.stringify({x:x,y:600,chapter:2,ch1:1,intro:1,wins:w,svV:413,svT:n-t*60000,svK:k||'',mb:{a:1,b:1,c:1,d:1}});}"
                "localStorage.setItem('fff_world',B(1470,0,34,2,''));localStorage.setItem('fff_auto2',B(1300,0,33,9,'ck:base'));localStorage.setItem('fff_auto3',B(900,0,31,21,'ck:boss'));")
        b, ctx, pg, errs = await newpage(p, PORT, seed, wait=7500)
        bb = await pg.locator('#btnLoad').bounding_box(); await pg.touchscreen.tap(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2); await pg.wait_for_timeout(2200)
        await pg.evaluate(INJ + "(%s)" % json.dumps(CSS))
        await pg.evaluate("()=>{ var m=document.querySelector('#title .tmenu.slots'); var a=m.querySelector('button'); a.classList.add('hasold'); var t=document.createElement('button'); t.className='tolder'; t.innerHTML='<b>OLDER</b><i>2</i><u>\u25b8</u>'; m.appendChild(t); }")
        await pg.wait_for_timeout(900); await pg.screenshot(path=SH + '/_l1.png')
        await pg.evaluate("""()=>{ var t=document.getElementById('title'); t.classList.add('older'); var m=t.querySelector('.tmenu.slots'); var rows=[].slice.call(m.querySelectorAll('button:not(.tolder)')); var tpl=rows[0]; m.innerHTML='';
          [['Autosave 2','Ch2 - the grounds \u00b7 Dec 16, 10:46 AM','Before a base entrance'],['Autosave 3','Ch2 - the grounds \u00b7 Dec 16, 10:34 AM','Before a boss door']].forEach(function(r){ var b=tpl.cloneNode(false); b.className=''; b.disabled=false; b.innerHTML='<b>'+r[0]+'<em>'+r[2]+'</em></b><small>'+r[1]+'</small>'; m.appendChild(b); });
          var bk=t.querySelector('.tback'); if(bk) bk.textContent='Back'; }""")
        await pg.wait_for_timeout(900); await pg.screenshot(path=SH + '/_l2.png')
        W = Image.new('RGB', (390 * 2 + 12, 844), (8, 12, 20)); W.paste(Image.open(SH + '/_l1.png').convert('RGB'), (0, 0)); W.paste(Image.open(SH + '/_l2.png').convert('RGB'), (402, 0))
        ImageDraw.Draw(W).text((8, 830), 'MOCKUP (staged): Load Game with the OLDER tab (left); tapping it opens the older autosaves (right)', fill=(255, 255, 255)); W.save(SH + '/ggd360_mockup_load.png')
        await b.close()
    print(errs)
asyncio.run(main())
