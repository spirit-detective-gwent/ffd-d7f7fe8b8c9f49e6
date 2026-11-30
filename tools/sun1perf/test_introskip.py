#!/workspace/pwenv/bin/python3
"""sun1-perf: the Kitsune BOY VS intro without the hidden arena frame underneath draws the same pixels as before, and costs less.
usage: test_introskip.py ROOT -> PASS/FAIL. Old = G.draw + G.introDraw, new = G.introDraw only, on a noise-filled alpha:false LCD-size canvas (also proves the intro covers every pixel)."""
import asyncio, sys, os, types, json
ROOT = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__))
sys.argv = [sys.argv[0], ROOT, ROOT, '/tmp/_ic.json']
K = types.ModuleType('K'); exec(compile(open(os.path.join(HERE, '..', 'sun1int', 'perf_kb_arc.py')).read().replace('asyncio.run(main())', ''), 'perf_kb_arc.py', 'exec'), K.__dict__)
from playwright.async_api import async_playwright
RES = []
def ok(n, c, x=''): RES.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' :: ' + str(x)[:300]) if x else ''), flush=True)
CMP = """(function(){ var H=FFF_HH.cur(), G=H&&H.G; if(!G||!G.introDraw) return 'noG'; var cv=document.querySelector('#j6hh canvas:last-of-type'); var W=%d, Hh=%d;
  function shot(full, t){ var c=document.createElement('canvas'); c.width=W; c.height=Hh; var q=c.getContext('2d',{alpha:false}); q.imageSmoothingEnabled=false; var n=q.createImageData(W,Hh); for(var i=0;i<n.data.length;i++) n.data[i]=(i*2654435761>>>13)&255; q.putImageData(n,0,0); if(full) G.draw(q,t); G.introDraw(q,t); return q.getImageData(0,0,W,Hh).data; }
  var out=[]; [0.05,0.3,0.7,1.6].forEach(function(t){ var a=shot(1,t), b=shot(0,t), d=0, mx=0; for(var i=0;i<a.length;i++){ var e=Math.abs(a[i]-b[i]); if(e){d++; if(e>mx)mx=e;} } out.push([t,d,mx]); });
  function tm(full){ var c=document.createElement('canvas'); c.width=W; c.height=Hh; var q=c.getContext('2d',{alpha:false}); var t0=performance.now(); for(var i=0;i<120;i++){ if(full) G.draw(q, 0.5+i*0.01); G.introDraw(q, 0.5+i*0.01); } q.getImageData(0,0,1,1); return performance.now()-t0; }
  var to=tm(1), tn=tm(0), to2=tm(1), tn2=tm(0);
  return JSON.stringify({diff:out, msOld:Math.round(to+to2), msNew:Math.round(tn+tn2)}); })()"""
async def main():
    async with async_playwright() as p:
        b, ctx, pg = await K.open_game(p, ROOT, mobile=True, dsf=3)
        cdp = await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
        await pg.wait_for_timeout(1500); await K.J(pg, "FFF_HH.practice();1")
        for _ in range(80):
            if await K.J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()") == 'intro': break
            await pg.wait_for_timeout(100)
        sz = await K.J(pg, "(function(){var c=[...document.querySelectorAll('#j6hh canvas')].pop(); return [c.width,c.height]})()")
        r = await K.J(pg, CMP % tuple(sz)); r = json.loads(r) if isinstance(r, str) else r
        ok('intro pixels identical, without vs with the hidden arena frame, at t=0.05/0.3/0.7/1.6 (%dx%d)' % tuple(sz), all(d == 0 for _, d, _ in r['diff']), r['diff'])
        ok('intro frame is cheaper without the hidden arena frame (120 frames x2, 4x CPU)', r['msNew'] < r['msOld'], (r['msOld'], r['msNew']))
        print('ms old', r['msOld'], 'new', r['msNew'], flush=True)
        await b.close()
    print('%d/%d passed' % (sum(RES), len(RES))); sys.exit(0 if all(RES) else 1)
asyncio.run(main())
