#!/workspace/pwenv/bin/python3
"""v6568-hpcurve winnability sim (t815u): Kitsune-no-Yu (the top-left base) at Ch2 start, real engine + real decks.
Captures the exact battle setup the game builds (player deck / sig / gear pst, bench, foe ids) from a real fight() call, then plays
it out N times with the engine's own aiMove for both sides (player skill 0.85, foe skill = the game's ST.skill), HP carried fight to fight.
Damage scaling by Difficulty = the engine's foeStrength card scaling (Weaker x0.8, Strongest x1.2); HP = HPC.TD."""
import asyncio, sys, json
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h
CAP = """(function(){ if (window.__capOn) return 1; window.__capOn=1; var U=FFF_UI, s0=U.startMatch; U.startMatch=function(me, story){ try { window.__cap={me:me, foes:story.foes.slice(), pst:JSON.parse(JSON.stringify(story.pst||null)), bench:story.bench?JSON.parse(JSON.stringify(story.bench)):null, skill:U.ST.skill}; } catch(e){ window.__cap={err:e.message} } return s0.apply(this, arguments); }; return 1})()"""
SIM = r"""(function(cap, plan, N, o){
  var E=root.ENGINE, TD=o.td || FFF_HPC.TD[o.diff], mul=o.dmg;
  function scale(s){ if(mul===1) return; function sc(c){ if(!c) return; if(c.t==='atk'||c.t==='sig') c.v=Math.max(1,Math.round(c.v*mul)); if(c.dmg) c.dmg=Math.max(1,Math.round(c.dmg*mul)); if(c.ctr) c.ctr=Math.max(1,Math.round(c.ctr*mul)); } (s.deck||[]).forEach(sc); (s.hand||[]).forEach(sc); sc(s.sig); sc(s.sig2); }
  function one(f, hp){ var pst=JSON.parse(JSON.stringify(cap.pst)); pst.hp=hp; pst.max=o.max; var b=E.newGroup(cap.me, f.ids, f.hp.slice(), pst); b.s[0].hp=hp; b.s[0].max=o.max;
    b.grp.forEach(function(s,i){ scale(s); if (f.amb) s.hp=Math.max(1,Math.round(s.max*o.ambK)); });
    var n=0, gq=null;
    while(!b.over && n++<500){
      if (b.turn===0){ var al=E.aliveFoes(b); if(!al.length) break; var t=al.slice().sort(function(a,c){return b.grp[a].hp-b.grp[c].hp})[0]; E.setFoe(b,t);
        if (E.dblReady && E.dblReady(b)) E.dblMove(b); else { var mv=E.aiMove(b,0,o.sk); if(!mv) break; E.applyMove(b,0,mv); }
        if (b.sbAsk) E.sbStay(b,false);
        if (!b.over && b.grp.length>1 && b.turn===1) gq=E.aliveFoes(b); }
      else { if (b.grp.length>1){ if(!gq) gq=E.aliveFoes(b); while(gq.length && b.grp[gq[0]].hp<=0) gq.shift(); if(!gq.length){ gq=null; b.turn=0; continue; } E.setFoe(b, gq.shift()); b.turn=1; }
        var m2=E.aiMove(b,1,cap.skill==null?0.55:cap.skill); if(!m2){ b.turn=0; continue; } E.applyMove(b,1,m2); if (!b.over && gq && gq.length) b.turn=1; }
    }
    return { win: E.aliveFoes(b).length===0 && b.s[0].hp>0, hp: Math.max(0,b.s[0].hp|0) }; }
  var res={clear:0, endHp:[], won:0, healsUsed:0};
  for (var r=0;r<N;r++){ var hp=o.hp0, ok=true, heals=o.heals|0;
    for (var i=0;i<plan.length;i++){ var f=plan[i]; while (heals>0 && hp < o.max*0.45) { heals--; res.healsUsed++; hp=Math.min(o.max, hp+Math.ceil(o.max*o.healPct)); }
      var x=one({ids:f.ids, hp:f.roles.map(function(rl){return TD[f.lv][FFF_HPC.COL[rl]]}), amb:f.amb}, hp); if(!x.win){ ok=false; break; } hp=Math.min(o.max, x.hp + (o.winHeal ? Math.ceil(o.max*o.winHeal) : 0)); res.won++; }
    if(ok){res.clear++; res.endHp.push(hp);} }
  res.endHp.sort(function(a,b){return a-b}); res.medEnd=res.endHp[Math.floor(res.endHp.length/2)]||0; res.clear=Math.round(res.clear/N*100); res.won=+(res.won/N).toFixed(1); res.healsUsed=+(res.healsUsed/N).toFixed(1); delete res.endHp; return res; })(%s,%s,%d,%s)"""
POSTS = [('c2_hustler', 'solo')] * 0
async def explore(sim, plan):
    def tdk(k):
        T = {5: [24, 16, 12, 40, 50]}
        return {5: [max(2, round(v * k / 2) * 2) for v in T[5]]}
    for k in [0.68, 0.5, 0.4]:
        for wh in [0, 0.15, 0.25]:
            for route in ['required', 'full']:
                for style in ['frontal', 'sneak']:
                    r = await sim(plan(style, route), diff='weak', dmg=0.8, td=tdk(k), hp0=50, max=50, winHeal=wh)
                    print(f'HP x{k} of Normal {tdk(k)[5]}  win-recovery {int(wh*100)}%  {route:8s} {style:7s}: clear {r["clear"]:3d}%  won {r["won"]}/{len(plan(style, route))}  end HP {r["medEnd"]}', flush=True)

def plan(style, route='full'):
    H, S, K = 'c2_hustler', 'c2_suit', 'c2_doorman'
    men = [H, H, S, H, H, S, H,   H, S, H, H, H, S,   K, H, H, S]   # bath 7, staff 6 (kitchen = idx 9, 10), upstairs 4 (Kaneda idx 13, his Hustler idx 14)
    need = {9, 10, 13, 14}
    P = []
    for i, m in enumerate(men):
        if route == 'required' and i not in need: continue
        role = 'lt' if m == K else 'solo'
        amb = style == 'sneak' or (style == 'mixed' and i % 2 == 0)
        if m == K: amb = False if style != 'sneak' else True
        P.append({'ids': [m], 'roles': [role], 'lv': 5, 'amb': amb})
    P.append({'ids': ['mb2_sento'], 'roles': ['boss'], 'lv': 5, 'amb': False})
    return P
async def main():
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 200
    async with h.Game(out='/tmp/hpc/sim') as g:
        await g.boot(); await g.ev("(function(){var st=c2S(); delete st.e.seal_sento; delete st.e.seal_depot; save(); return 1})()")
        await g.ev(CAP); await g.go('town', 1500, 2000, 3)
        await g.ev("(function(){W.dgFight=null; fight(['c2_hustler'],false,{dg:'c2',dgk:'simcap'}); return 1})()"); await g.wait(4000)
        cap = await g.ev("window.__cap"); await g.ev("(function(){var U=FFF_UI,ST=U.ST,b=ST.b; if(b&&ST.inGame){b.over=true;b.winner=-1;b.escaped=true;ST.story.escaped=true;U.endMatch();} return 1})()")
        info = await g.ev("({lv:STORY.bondLv(SAVE), max:MAXHP, heals:(SAVE.heal||[]).length, deck:(window.__cap.pst&&window.__cap.pst.deck||[]).length, sig:window.__cap.pst&&window.__cap.pst.sig&&window.__cap.pst.sig.id, bench:!!window.__cap.bench, skill:window.__cap.skill})")
        print('player', json.dumps(info), flush=True)
        def O(**k):
            o = dict(diff='normal', dmg=1, hp0=55, max=55, heals=0, healPct=0.4, winHeal=0, td=None, ambK=0.62, sk=0.85); o.update(k); return json.dumps(o)
        async def sim(pl, **k): return await g.ev(SIM % (json.dumps(cap), json.dumps(pl), N, O(**k)))
        if len(sys.argv) > 3 and sys.argv[3] == 'explore':
            await explore(sim, plan); return
        DM = {'weak': float(sys.argv[2]) if len(sys.argv) > 2 else 0.8, 'normal': 1, 'strong': 1, 'max': 1.2}
        print('enemy damage factor by Difficulty:', DM, flush=True)
        for name, f in [('solo Hustler, head-on', {'ids': ['c2_hustler'], 'roles': ['solo'], 'lv': 5, 'amb': False}), ('solo Hustler, from behind', {'ids': ['c2_hustler'], 'roles': ['solo'], 'lv': 5, 'amb': True}),
                        ('Kaneda (Lt), head-on', {'ids': ['c2_doorman'], 'roles': ['lt'], 'lv': 5, 'amb': False}), ('Goda (base boss)', {'ids': ['mb2_sento'], 'roles': ['boss'], 'lv': 5, 'amb': False})]:
            for d in ['weak', 'normal', 'strong', 'max']:
                r = await sim([f], diff=d, dmg=DM[d]); print(f'cost {d:6s} {name:28s} win {r["clear"]:3d}%  HP left of 55: {r["medEnd"]}', flush=True)
        for d in ['weak', 'normal']:
            for route in ['required', 'full']:
                for style in ['frontal', 'mixed', 'sneak']:
                    for hp0, heals in ([(46, 0), (55, 0)] if d == 'weak' else [(55, 0), (55, 2), (55, 4)]):
                        r = await sim(plan(style, route), diff=d, dmg=DM[d], hp0=hp0, max=max(hp0, 46), heals=heals)
                        print(f'{d:6s} {route:8s} {style:7s} HP{hp0} heals{heals}: clear {r["clear"]:3d}%  fights won {r["won"]}/{len(plan(style, route))}  HP at end {r["medEnd"]}  heals used {r["healsUsed"]}', flush=True)
if __name__ == '__main__':
    asyncio.run(main())
