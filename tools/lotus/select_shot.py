"""The fighter cabinet select screen with Blue Lotus picked. usage: select_shot.py <port> <tag> <outdir>"""
import sys, time, base64
sys.path.insert(0, "/workspace/pwenv/lib/python3.13/site-packages")
from playwright.sync_api import sync_playwright
port, tag, out = sys.argv[1], sys.argv[2], sys.argv[3]
with sync_playwright() as p:
    b = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome', args=['--disable-lcd-text'])
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.goto('http://127.0.0.1:%s/index.html' % port, wait_until='load', timeout=180000)
    pg.wait_for_function("()=>window.FFF_S2ARC&&window.FFF_S2ARC.GAMES&&window.FFF_S2ARC.GAMES.fighter", timeout=120000)
    d = pg.evaluate("""()=>{var A=window.FFF_S2ARC,K=A.K,C=Object.create(A.CABS.fighter),G=A.GAMES.fighter(K,C);G.in=G.in||{};G.start();
      G.dir('r');for(var i=0;i<40;i++)G.step(1/60);var c=document.createElement('canvas');c.width=K.SW;c.height=K.SH;G.draw(c.getContext('2d'),2);
      var u=c.toDataURL();if(G.dispose)G.dispose();return u;}""")
    open('%s/select_bluelotus_%s.png' % (out, tag), 'wb').write(base64.b64decode(d.split(',', 1)[1]))
    b.close()
