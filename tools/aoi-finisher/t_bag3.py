#!/workspace/pwenv/bin/python3
"""backpack probe: visit rooms with the kboy harness save, screenshot, list DOM near the bottom-centre. usage: t_bag3.py <tree> <outdir> <tag> <rooms>"""
import sys, asyncio, json, os
sys.path.insert(0, '/workspace/ch1build/run'); import speed  # noqa
sys.path.insert(0, '/workspace/ch1build/wt/tools/kboy')
from kb_h import *
TREE, OUT, TAG, ROOMS = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4].split(',')
os.makedirs(OUT, exist_ok=True)
FIND = """(()=>{var out=[];document.querySelectorAll('body *').forEach(function(e){var q=e.getBoundingClientRect();if(q.width<3||q.height<3||q.width>200||q.height>200)return;if(q.top>innerHeight+120||q.bottom<innerHeight-70)return;if(q.right<100||q.left>290)return;if(e.closest('#game'))return;var s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden')return;var o=1;for(var p=e;p&&p.nodeType===1;p=p.parentElement){var c=getComputedStyle(p);if(c.display==='none')return;o*=parseFloat(c.opacity)}if(o<0.05)return;
 out.push([e.tagName,e.id,String(e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className).slice(0,60),Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height),(s.backgroundImage||'').slice(0,80),s.backgroundPosition,(e.parentElement&&(e.parentElement.id||String(e.parentElement.className))||'').slice(0,40),JSON.stringify(e.dataset||{}).slice(0,100),(e.textContent||'').trim().slice(0,20)])});return out})()"""
async def main():
    errs = []
    async with async_playwright() as p:
        b, ctx, pg = await open_game(p, TREE, mobile=True, dsf=1, errs=errs)
        pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
        for r in ROOMS:
            await J(pg, "(function(){W.dlg=false;W.cut=false;%s;return 1})()" % ("intExit()" if r == 'out' else "SAVE.sc=SAVE.sc||{};SAVE.sc.mhSeen=1;mhEnter()" if r == 'mh' else "libEnter()" if r == 'lib' else "libGo(Object.keys(INT).filter(function(k){return /^dl_/.test(k)}).slice(-1)[0].slice(3))" if r == 'libdeep' else "intGo(%s)" % json.dumps(r)))
            await pg.wait_for_timeout(2500); await J(pg, HUSH); await pg.wait_for_timeout(600)
            await pg.screenshot(path=f'{OUT}/{TAG}_{r}.png')
            print('  mh', r, await J(pg, "JSON.stringify(['mhbag','mhheld','mhneat'].map(function(i){var e=document.getElementById(i);if(!e)return null;var q=e.getBoundingClientRect();return [i,e.parentNode&&e.parentNode.id,Math.round(q.left),Math.round(q.top),Math.round(q.width)]}))"), flush=True)
            els = await pg.evaluate(FIND); print('==', r, flush=True)
            for e in els: print('   ', e, flush=True)
        print('mhprops', await J(pg, "JSON.stringify(['mhbag','mhheld','mhneat'].map(function(i){var e=document.getElementById(i);return e?[i,e.parentNode&&e.parentNode.id,e.style.left,e.style.top]:null}))")); print('errs', errs[:10]); await b.close()
asyncio.run(main())
