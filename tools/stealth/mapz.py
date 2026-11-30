#!/workspace/pwenv/bin/python3
"""zone walkability overlay shots: red = not walkable, labels every 100 px"""
import asyncio, sys, json, os
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); import sk
from sk import h
OV = """(function(cx,cy){ var m=document.getElementById('wimap')||document.querySelector('#wimap'); if(!m) return 'nomap';
 m.querySelectorAll('.skdbg').forEach(function(n){n.remove()});
 var x0=cx-260,x1=cx+260,y0=cy-480,y1=cy+480;
 for(var x=Math.floor(x0/20)*20;x<x1;x+=20) for(var y=Math.floor(y0/20)*20;y<y1;y+=20){ if(!walkableAt(x+10,y+10)){ var d=document.createElement('div'); d.className='skdbg'; d.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;width:20px;height:20px;background:rgba(255,0,60,.28);z-index:4000;pointer-events:none'; m.appendChild(d);} }
 for(var x=Math.floor(x0/100)*100;x<x1;x+=100) for(var y=Math.floor(y0/100)*100;y<y1;y+=100){ var d=document.createElement('div'); d.className='skdbg'; d.textContent=x+','+y; d.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;font:9px monospace;color:#ff0;background:rgba(0,0,0,.5);z-index:4001;pointer-events:none;border-left:1px solid #ff0;border-top:1px solid #ff0'; m.appendChild(d);} 
 return [W.S, m.id]; })(%d,%d)"""
async def main(items):
    async with h.Game(out='/workspace/fff-testenv/out/v6568/stealth_shots') as g:
        await sk.boot(g, 'taken')
        for it in items:
            nm, cx, cy = it.split(':'); cx = int(cx); cy = int(cy)
            await g.go('town', cx, cy, 0); await g.ev("W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);camera(true);1" % (cx, cy)); await g.wait(600)
            print(nm, await g.ev(OV % (cx, cy))); await g.wait(300); await g.shot('map_' + nm)
asyncio.run(main(sys.argv[1:]))
