"""v6568-hhsp: one handheld screenshot per fighter's SUPER, mid-animation. shot_specials.py ROOT OUT
Opens a real Kitsune BOY match (FFF_HH.play), freezes the clock (G.step stubbed), fills the bar, fires SUPER, steps to the key frame."""
import asyncio, sys, json
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *; from srv import serve
from playwright.async_api import async_playwright
ROOT, OUT = sys.argv[1], sys.argv[2]
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
# fighter -> (foe, frames to step after SUPER, foe action) ; frames are 60 fps after the 0.5 s freeze
ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
PLAN = {'ryo': ('goda', 30 + 18, None), 'aoi': ('masa', 30 + 18, None), 'goda': ('nails', 30 + 26, None),
        'nails': ('aoi', 30 + 14, 'p'), 'masa': ('jin', 30 + 25, None), 'jin': ('ryo', 30 + 16, 'jump')}
async def main():
    errs = []; port = serve(ROOT)
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True); await ev(pg, HUSH)
        info = {}
        for me, (foe, nfr, act) in PLAN.items():
            if ONLY and me not in ONLY: continue
            await ev(pg, "FFF_HH.cur()&&FFF_HH.cur().kill(true);FFF_HH.play({foe:'%s',foeSt:1,me:'%s',title:'VS CPU',onEnd:function(){}});1" % (foe, me))
            for i in range(60):
                await pg.wait_for_timeout(250)
                s = await ev(pg, "var H=FFF_HH.cur();H?H.st()+'/'+H.G.phase():'none'")
                if s == 'play/fight': break
            r = await ev(pg, """(function(){var H=FFF_HH.cur(),G=H.G,raw=G.step;G.step=function(){return null};G._raw=raw;var pe=G._pe(),P=pe[0],E=pe[1];
              G.resetCtrl&&0; P.x=150;E.x=%d;P.face=1;E.face=-1;P.st=E.st='idle';P.meter=100;E.aiT=99;E.want={};P.hp=P.max;E.hp=E.max;
              for(var i=0;i<4;i++)raw(1/60);
              %s
              G.press('sp');for(var i=0;i<%d;i++){E.aiT=99;raw(1/60);if('%s'==='p'&&i===31){E.want={act:'p'};E.aiT=99;} if('%s'==='jump'&&i===2){E.st='jump';E.air=true;E.vy=-420;E.vx=0;E.y=%d;}}
              return JSON.stringify({st:P.st,mv:P.mv&&P.mv.n,kind:P.mv&&P.mv.kind,stT:P.stT,ehp:E.hp,emax:E.max,est:E.st,sx:P.sx?Object.keys(P.sx):null,su:G.suStats});})()""" % (210 if me in ('goda','nails','ryo','jin') else 300, '', nfr, act, act, 370))
            await pg.wait_for_timeout(300)
            await pg.screenshot(path='%s/super_%s.png' % (OUT, me))
            info[me] = r; print(me, r, flush=True)
        await ev(pg, "FFF_HH.cur()&&FFF_HH.cur().kill(true);1")
        print('errs', errs[:5]); await b.close()
asyncio.run(main())
