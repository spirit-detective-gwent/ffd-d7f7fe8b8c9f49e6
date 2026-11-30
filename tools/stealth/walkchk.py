#!/workspace/pwenv/bin/python3
import asyncio, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent)); import sk
JS = """(function(){ var out=[]; Object.keys(FFF_SK.P).forEach(function(k){ FFF_SK.P[k].forEach(function(p,i){ if(p.walk) return; var a=p.fa, r=[];
 [30,45,60,80].forEach(function(d){ r.push(walkableAt(p.x-Math.cos(a)*d, p.y-Math.sin(a)*d)?1:0) }); out.push([k+'_'+i, p.x, p.y, p.pose, walkableAt(p.x,p.y)?1:0, r.join('')]) }) }); return out })()"""
async def main():
    async with sk.G(out='/workspace/fff-testenv/out/v6568/stealth_shots') as g:
        await sk.boot(g, 'look')
        for r in await g.ev(JS): print(r)
asyncio.run(main())
