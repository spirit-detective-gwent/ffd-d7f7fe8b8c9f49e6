import os as _os
SIMDIR=_os.path.dirname(_os.path.abspath(__file__))
GAME_INDEX=_os.environ.get('GAME_INDEX', _os.path.join(SIMDIR,'..','..','..','index.html'))

import asyncio, sys, json, statistics as stt
sys.path.insert(0,SIMDIR)
from h import Game
J1=open(SIMDIR+'/ch1_sim2.js').read(); J2=open(SIMDIR+'/ch2_sim2.js').read()
PATCH = """(function(cfg){
 if(!window.__orig){window.__orig=JSON.stringify({XP2:XP2,XP3:XP3,PAY:STORY.BOND.PAY,PICK:STORY.BOND.XP.PICK,QUEST:STORY.BOND.XP.QUEST});}
 var O=JSON.parse(window.__orig); Object.assign(XP2,O.XP2); Object.assign(XP3,O.XP3);
 Object.keys(O.PAY).forEach(function(k){STORY.BOND.PAY[k]=O.PAY[k];}); STORY.BOND.XP.PICK=O.PICK; STORY.BOND.XP.QUEST=O.QUEST;
 function P(b){return typeof b==='number'?{best:b,mid:Math.round(b/2),clash:Math.round(b/5)}:b;}
 Object.keys(cfg.xp2||{}).forEach(function(k){XP2[k]=cfg.xp2[k];}); Object.keys(cfg.xp3||{}).forEach(function(k){XP3[k]=cfg.xp3[k];});
 Object.keys(cfg.pay||{}).forEach(function(k){STORY.BOND.PAY[k]=P(cfg.pay[k]);});
 if(cfg.pick!=null)STORY.BOND.XP.PICK=cfg.pick; if(cfg.quest!=null)STORY.BOND.XP.QUEST=cfg.quest; return 1;})"""
PROF = {
 'normal':   dict(out=3),
 'complete': dict(sq=1, scenes=1, linger=4, out=3),
 'light':    dict(out=0, frac=0.5),
 'mid_ans':  dict(half=1, out=3),
 'heavy':    dict(sq=1, scenes=1, linger=4, out=10, farm=4),
}
async def runall(g, cfg, grinders=(0,1), seeds=6, grade='A'):
    await g.ev('('+PATCH+')('+json.dumps(cfg)+')')
    res={}
    for gr in grinders:
        for name,o in PROF.items():
            r1=[];r2=[]
            for sd in range(1,seeds+1):
                oo=dict(o,grade=grade,seed=sd,grinder=gr)
                a=json.loads(await g.ev('('+J1+')('+json.dumps(oo)+')'))
                px0=next(x['px'] for x in a['log'] if x['at']=='ch1_end')
                oo2=dict(o,grade=grade,seed=sd,grinder=gr,px0=px0)
                if 'out' in oo2: oo2.pop('out')
                oo2.pop('linger',None)
                b=json.loads(await g.ev('('+J2+')('+json.dumps(oo2)+')'))
                r1.append(a); r2.append(b)
            f=lambda tag,k='lv':stt.mean(next(x[k] for x in r['log'] if x['at']==tag) for r in r1)
            res[f"{'grinder' if gr else 'normal'}|{name}"]=dict(
              g_arr=round(f('gouki_arrival'),2),g_arr_px=round(f('gouki_arrival','px')),c1_end=round(f('ch1_end'),2),c1_end_px=round(f('ch1_end','px')),
              src1={k:round(stt.mean(r['src'][k] for r in r1)) for k in r1[0]['src']},
              roof=round(stt.mean(r['roof'] for r in r2),2),roof_px=round(stt.mean(r['roof_px'] for r in r2)),
              end=round(stt.mean(r['end'] for r in r2),2),end_px=round(stt.mean(r['end_px'] for r in r2)),
              src2={k:round(stt.mean(r['src'][k] for r in r2)) for k in r2[0]['src']})
    return res
async def main():
    cfgs=json.load(open(sys.argv[1]))
    out={}
    async with Game(GAME_INDEX, out=SIMDIR+'/shots') as g:
        await g.boot()
        for name,cfg in cfgs.items():
            out[name]=await runall(g,cfg,grinders=tuple(cfg.get('_gr',(0,1))),seeds=cfg.get('_seeds',6),grade=cfg.get('_grade','A'))
            print('done',name,flush=True)
    json.dump(out,open(sys.argv[2],'w'),indent=1)
asyncio.run(main())
