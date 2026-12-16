#!/usr/bin/env python3
"""lab.py TREE OUT.png WHO FRAMES [VIC] : paint the Alley Cat pair (FFF_TD3 rig, no sprites) at big scale for pose work; red dot = fxPt, blue = floorX/slamX."""
import asyncio, sys, os, json, functools, http.server, threading, socket, base64, io
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../ch2stage/harness')); import h as H
from playwright.async_api import async_playwright
import subprocess
tree, out, who, frames = sys.argv[1], sys.argv[2], sys.argv[3], [float(x) for x in sys.argv[4].split(',')]; vic = sys.argv[5] if len(sys.argv) > 5 else 'BULLY2'
s = socket.socket(); s.bind(('127.0.0.1', 0)); port = s.getsockname()[1]; s.close()
hd = functools.partial(http.server.SimpleHTTPRequestHandler, directory=tree); hd.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), hd); threading.Thread(target=srv.serve_forever, daemon=True).start()
JS = r"""(function(who,vic,fr){ var F=FFF_TD3.rig(), P=F.TD2[who], paint=who==='RYO'?F.TD2.paint:F.TD2.paintAoi, K=+(window.__LK||1), out=[];
 P._c=null; P._xs=null; fr.forEach(function(f){ var c=document.createElement('canvas'); c.width=700; c.height=600; var g=c.getContext('2d'); g.fillStyle='#c8cdbe'; g.fillRect(0,0,700,600); g.strokeStyle='#888'; g.beginPath(); g.moveTo(0,560); g.lineTo(700,560); g.stroke();
  var S=P.state(f, vic, {vx:430+(K-1)*120, gy:560}, K); paint(g,S,K);
  if(S.fxPt){ g.fillStyle='red'; g.beginPath(); g.arc(S.fxPt[0],S.fxPt[1],3,0,7); g.fill(); }
  if(S.floorX!=null){ g.fillStyle='blue'; g.fillRect(S.floorX-2,556,4,8); }
  g.fillStyle='#000'; g.font='14px sans-serif'; g.fillText('f'+f,6,16); out.push(c.toDataURL()); }); return out; })"""
async def main():
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await H.newpage(p, port, tree, errs)
        for _ in range(40):
            if await H.ev(pg, "!!(root.FFF_TD3&&FFF_TD3.rig)"): break
            await pg.wait_for_timeout(500)
        await H.ev(pg, "window.__LK=%s;1" % os.environ.get("LK","1")); urls = await H.ev(pg, "(%s)('%s','%s',%s)" % (JS, who, vic, json.dumps(frames)))
        fs = []
        for i, u in enumerate(urls):
            fn = out + '.%02d.png' % i; open(fn, 'wb').write(base64.b64decode(u.split(',')[1])); fs.append(fn)
        subprocess.run(['python3', '/workspace/alleycat2/sheet.py', out, '0,0,700,600', '4'] + fs); [os.remove(f) for f in fs]
        print('saved', out, 'errs', errs[:5]); await b.close()
asyncio.run(main())
