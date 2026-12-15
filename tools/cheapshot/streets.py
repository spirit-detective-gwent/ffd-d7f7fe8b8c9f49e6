#!/workspace/pwenv/bin/python3
"""streets.py OUTDIR [tags] : the Alley Cat (Ryo + Aoi) on a real man inside each Ch2 stealth street (the backgrounds where it can happen).
Per street + hero: enter the street the real way (town gate -> transition), put the hero behind the first unaware man, run opnTD, and take
phone-size stills at the slow motion, the hit, and after it ends (the man lying on that street's floor). Env STREETS=gs:ud,... ; WHO=ryo,aoi."""
import asyncio, os, sys, json
from pathlib import Path
HERE = Path(__file__).resolve().parent; TREE = str(HERE.parent.parent); os.environ['TREE'] = TREE
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
sys.argv = [sys.argv[0]]
sys.path.insert(0, str(HERE / 'alleyfix'))
import importlib.util
spec = importlib.util.spec_from_file_location('ts', str(HERE / 'alleyfix' / 't_streets.py')); src = open(spec.origin).read().split('async def main():')[0]
G = {'__file__': spec.origin, '__name__': 'ts'}; exec(compile(src, spec.origin, 'exec'), G)
m = G['m']; m.PORT = int(os.environ.get('PORT', '8961')); ev, boot_ch2, skipall, HUSH, area, until, PUT, NEXT = G['ev'], G['boot_ch2'], G['skipall'], G['HUSH'], G['area'], G['until'], G['PUT'], G['NEXT']
TAGS = (os.environ.get('STREETS') or ','.join(G['ALL'])).split(','); WHO = os.environ.get('WHO', 'ryo,aoi').split(',')
PICK = r"""(function(who){ var N=%s, M=(N.MEN||[]).filter(function(f){return f&&f.s&&f.s.el&&f.s.el.isConnected&&!f.gone&&!f.down&&!f.boss&&!f.lt}); if(!M.length) return 'nomen';
  if(SAVE.act!==who) switchChar(who); SAVE.gsk=SAVE.gsk||{}; SAVE.gsk.alley=1;
  var q=M[0], s=q.s, fa=q.fa||0; q.sus=0; q.qm=0; q.st=q.st==='chase'?'walk':q.st; var r=W.ryo; r.x=s.x-34*Math.cos(fa); r.y=s.y-34*Math.sin(fa)+1; place(r,0); try{camera(true)}catch(e){}
  window.__Q=q; window.__all=[]; return JSON.stringify({id:q.id, key:q.key, x:Math.round(s.x), y:Math.round(s.y), fa:+fa.toFixed(2), look:root.FFF_SPV?FFF_SPV.base(q):null}); })('%s')"""
async def one(p, tag, who, errs, res):
    kind, sid = tag.split(':'); A = area(kind, sid); ns = 'FFF_WST' if kind == 'waga' else A['NS']
    b, pg = await boot_ch2(p, errs, 'balanced')
    try:
        await ev(pg, "(function(){var _e=ev;window.__all=[];ev=function(s){try{if(/td3|ac2|spv:begin/.test(s))window.__all.push(String(s))}catch(e){};return _e.apply(this,arguments)};return 1})()")
        await ev(pg, "c2Go('town',[2560,3300,0]);1"); await pg.wait_for_timeout(1500); await ev(pg, HUSH)
        await ev(pg, A['st']); await pg.wait_for_timeout(2500); await skipall(pg, 5); await ev(pg, HUSH)
        gate = await ev(pg, "(function(){var N=%s;var g=N.STREET?N.STREET.gate:(window.FFF_WST&&FFF_WST.STREET.gate);return g?g.at:null})()" % ns)
        spot = await ev(pg, "(function(){var N=%s;var g=(N.STREET||{}).gate;var s=(INT.c2_town.spots||[]).filter(function(s){return /gate/.test(s.id)&&g&&s.at&&s.at[0]===g.at[0]&&s.at[1]===g.at[1]})[0];return s?s.id:null})()" % ns)
        await ev(pg, PUT + "(%d,%d)" % (gate[0], gate[1] + 30)); await pg.wait_for_timeout(600); await ev(pg, HUSH)
        await ev(pg, "String(c2ActC('town','%s'))" % spot)
        rd = await until(pg, "(%s).ready()" % ns, 45000)
        for i in range(8): await ev(pg, NEXT); await skipall(pg, 1); await pg.wait_for_timeout(250)
        await ev(pg, HUSH); await pg.wait_for_timeout(600)
        pk = await ev(pg, PICK % (ns, who)); print(tag, who, 'ready', rd, pk, flush=True)
        if not rd or pk == 'nomen': res.append({'tag': tag, 'who': who, 'ok': False, 'why': 'not ready / no men'}); return
        await pg.wait_for_timeout(700); fn = '%s/%s_%s' % (OUT, tag.replace(':', '_'), who)
        await ev(pg, "W.busy=false;W.cool=0;opnTD(window.__Q);1")
        shots = [('a_slow', 'slo'), ('b_hit', 'hit')]
        for nm, key in shots:
            for i in range(80):
                if await ev(pg, "window.__all.some(function(s){return s.indexOf('td3:%s')>=0})" % key): break
                await pg.wait_for_timeout(25)
            await pg.screenshot(path=fn + '_' + nm + '.png'); print(nm, await ev(pg, "JSON.stringify({sc:getComputedStyle(document.getElementById('wv')).scale, sg:!!W.ambSg, ok:ambStingOK(), cam:ST.set.cam, an:document.getElementById('wv').getAnimations().length})"), flush=True)
        for i in range(160):
            if await ev(pg, "window.__all.some(function(s){return s.indexOf('td3:end')>=0})"): break
            await pg.wait_for_timeout(50)
        await pg.wait_for_timeout(300); await pg.screenshot(path=fn + '_c_down.png')
        lg = await ev(pg, "JSON.stringify(window.__all)"); res.append({'tag': tag, 'who': who, 'ok': 'td3:end' in lg, 'pick': pk, 'log': json.loads(lg)})
    finally:
        try: await b.close()
        except Exception: pass
async def main():
    async with G['async_playwright']() as p:
        srv = m.serve(m.PORT, TREE); errs = []; res = []
        for tag in TAGS:
            for who in WHO:
                try: await one(p, tag, who, errs, res)
                except Exception as e: res.append({'tag': tag, 'who': who, 'ok': False, 'why': str(e)[:200]}); print('EXC', tag, who, e, flush=True)
        json.dump({'runs': res, 'errors': errs}, open(OUT + '/streets.json', 'w'), indent=1)
        print('OK', sum(1 for r in res if r['ok']), '/', len(res), 'pageerrors', len(errs), errs[:5])
asyncio.run(main())
