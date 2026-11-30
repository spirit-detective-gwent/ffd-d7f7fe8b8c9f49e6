"""Before/after shots for the Sota Blue Lotus fix. usage: shots.py <port> <tag> <outdir>"""
import sys, time
sys.path.insert(0, "/workspace/pwenv/lib/python3.13/site-packages")
from playwright.sync_api import sync_playwright
port, tag, out = sys.argv[1], sys.argv[2], sys.argv[3]
with sync_playwright() as p:
    b = p.chromium.launch(headless=True, executable_path='/usr/bin/google-chrome', args=['--disable-lcd-text', '--autoplay-policy=no-user-gesture-required'])
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.goto('http://127.0.0.1:%s/index.html' % port, wait_until='load', timeout=180000)
    pg.wait_for_function("()=>window.FFF_S2ARC&&window.FFF_S2ARC.GAMES&&window.FFF_S2ARC.GAMES.fighter&&window.FFF_CHAL&&window.FFF_HH", timeout=120000)
    time.sleep(2)
    # 1) the Sota match through the real handheld (Ryo's pick = Kaze Tenma)
    ok = pg.evaluate("()=>{try{return window.FFF_HH.play({foe:'aoi',ch:'sota',me:'ryo',foeSt:1,onEnd:function(){}})}catch(e){return 'ERR '+e.message}}")
    print('play', ok)
    for i in range(60):
        ph = pg.evaluate("()=>{var c=window.FFF_HH.cur();return c&&c.G&&c.G.phase?c.G.phase():(document.getElementById('j6hh')?'on':'none')}")
        if i in (0,): print('phase0', ph)
        time.sleep(0.1)
        if ph in ('vs',): break
    time.sleep(1.2)
    pg.screenshot(path='%s/sota_intro_%s.png' % (out, tag))
    for k, w in enumerate((3.0, 2.0, 2.0)):
        time.sleep(w)
        pg.screenshot(path='%s/sota_midfight%s_%s.png' % (out, '' if k == 1 else str(k), tag))
    # close-up of both fighters, rendered straight from the fighter cabinet (Sota's look vs the selectable Blue Lotus)
    b64 = pg.evaluate("""()=>{var A=window.FFF_S2ARC,K=A.K,R={};
      function shot(look,me){var C=Object.create(A.CABS.fighter);
        C.hh={me:me,foe:'aoi',lv:0,pk:1,ph:1,ps:1,ek:1,eh:1,es:1,dbl:'',title:'VS',look:look,foeName:'Arai Sota'};
        var G=A.GAMES.fighter(K,C);G.in=G.in||{};G.start();var s=0;while(G.phase()!=='fight'&&s<600){G.step(1/60);s++;}
        for(var i=0;i<20;i++)G.step(1/60);var c=document.createElement('canvas');c.width=K.SW;c.height=K.SH;G.draw(c.getContext('2d'),1.8);
        if(G.dispose)G.dispose();return c.toDataURL();}
      R.sota=shot(window.FFF_CHAL.look('sota'),'aoi');R.close=shot(window.FFF_CHAL.look('sota'),'ryo');
      var C=Object.create(A.CABS.fighter);var G=A.GAMES.fighter(K,C);G.in=G.in||{};G.start();
      for(var i=0;i<30;i++)G.step(1/60);
      return R;}""")
    import base64
    open('%s/sota_mirror_%s.png' % (out, tag), 'wb').write(base64.b64decode(b64['sota'].split(',', 1)[1]))
    open('%s/sota_closeup_%s.png' % (out, tag), 'wb').write(base64.b64decode(b64['close'].split(',', 1)[1]))
    b.close()
