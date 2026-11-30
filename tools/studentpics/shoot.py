#!/workspace/pwenv/bin/python3
"""v6568-studentpics: shoot every opening-student dialogue line (tut1/2/3) through the real scene() path,
plus the fight-start versus face, and record which bust each one used.
Usage: shoot.py <root> <outdir> [tag]   (free port; headless; kills nothing but its own browser)"""
import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *
from srv import serve
from pathlib import Path
ROOT = sys.argv[1]; OUT = Path(sys.argv[2]); TAG = sys.argv[3] if len(sys.argv) > 3 else 'after'
OUT.mkdir(parents=True, exist_ok=True)
LINES = """(function(){var o=[];function walk(sc,L){(L||[]).forEach(function(r,i){if(r&&/^tut[123]$/.test(r[0]))o.push([sc,i,r]);});}
 walk('after',SCENES.after);['fierce','strategic','balanced'].forEach(function(k){walk('bond_first_'+k,BOND_TXT.first[k]);});return o;})()"""
async def main():
    port = serve(ROOT); print('port', port, flush=True)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, ROOT, errs)
        await boot(pg, cont=False)
        await pg.wait_for_timeout(9000); await ev(pg, HUSH)
        L = await ev(pg, LINES); res = []
        for n, (sc, i, ln) in enumerate(L):
            await ev(pg, HUSH)
            await ev(pg, "(function(){var o=document.getElementById('wintro');if(o)o.remove();try{cinBars(0)}catch(e){}return 1})()")
            await pg.evaluate("(ln)=>{window.__ev('scene(null,['+JSON.stringify(ln)+'],function(){})')}", ln)
            await pg.wait_for_timeout(2600)
            info = await ev(pg, "(function(){var e=document.querySelector('#wdlg .pt2');var d=document.querySelector('#wdlg');return {bg:e?e.style.backgroundImage:'',nm:(document.querySelector('#wdlg .snm')||{}).textContent||'',cls:d?d.className:''};})()")
            f = OUT / f'{TAG}_{n:02d}_{ln[0]}_{sc}.png'
            await pg.screenshot(path=str(f))
            res.append({'file': f.name, 'scene': sc, 'who': ln[0], 'mood': (ln[2] or {}).get('mood'), 'bust': info.get('bg'), 'name': info.get('nm')})
            print(json.dumps(res[-1]), flush=True)
        await ev(pg, HUSH)
        vs = await ev(pg, "(function(){return ['tut1','tut2','tut3'].map(function(k){return [k,dlgMoodFace(k+'_fig','vs'),ptPaintUrl(k,'neutral'),ptPaintUrl(k,typeof ptSceneMood==='function'?ptSceneMood(k,'neutral'):'neutral')]})})()") 
        json.dump({'lines': res, 'vs': vs, 'errors': errs[:20]}, open(OUT / f'{TAG}_probe.json', 'w'), indent=1)
        print('vs', vs, 'errors', errs[:5], flush=True)
        await b.close()
asyncio.run(main())
