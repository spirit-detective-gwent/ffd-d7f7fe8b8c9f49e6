#!/workspace/pwenv/bin/python3
"""v6568-hpcurve tests: every Ch2 fight resolves from the one table (no 6 / 35 fall-through), Difficulty multipliers,
bathhouse + base post counts, solo placement, spacing, poses, facing, and the spot / ambush behaviour.
Run from anywhere:  /workspace/pwenv/bin/python3 tools/hpcurve/test_hpcurve.py"""
import asyncio, sys, json, math
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h
RES = []
def chk(name, ok, info=''):
    RES.append((name, bool(ok))); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(info)[:600]), flush=True)
T = {5: [24, 16, 12, 40, 50], 6: [26, 18, 14, 44, 54], 7: [28, 20, 16, 48, 58], 8: [30, 22, 18, 52, 62], 9: [32, 24, 20, 56, 66], 10: [34, 26, 22, 60, 70]}
COL = {'solo': 0, 'pair': 1, 'trio': 2, 'lt': 3, 'boss': 4}
TD = {'normal': dict(T, sp=[74, 72]),
      'weak': {5: [16, 10, 8, 26, 34], 6: [18, 12, 10, 30, 36], 7: [18, 14, 10, 32, 38], 8: [20, 14, 12, 34, 42], 9: [22, 16, 14, 38, 44], 10: [22, 18, 14, 40, 46], 'sp': [50, 48]},
      'strong': {5: [28, 20, 14, 48, 60], 6: [32, 22, 16, 52, 64], 7: [34, 24, 20, 58, 70], 8: [36, 26, 22, 62, 74], 9: [38, 28, 24, 68, 80], 10: [40, 32, 26, 72, 84], 'sp': [88, 86]},
      'max': {5: [34, 22, 16, 56, 70], 6: [36, 26, 20, 62, 76], 7: [40, 28, 22, 68, 82], 8: [42, 30, 26, 72, 86], 9: [44, 34, 28, 78, 92], 10: [48, 36, 30, 84, 98], 'sp': [104, 100]}}
def exp(role, lv, fs):
    D = TD[fs]; return D['sp'][0] if role == 'kagero' else D['sp'][1] if role == 'banre' else D[lv][COL[role]]
START = """(function(ids, ctx){ W.dgFight=null; W.busy=false; W.dlg=false; W.cut=false; W.cool=0; FFF_HPC.last=null; FFF_UI.ST.set.foeStr=%s; fight(ids,false,ctx); return 1 })(%s, %s, %s)"""
READ = "(function(){var U=FFF_UI,b=U.ST&&U.ST.b; if(!U.ST.inGame||!b||!b.grp||b.over) return null; return {grp:b.grp.map(function(s){return [s.ch,s.hp,s.max]}), last:FFF_HPC.last, join:b.joinIn||null}})()"
ESC = "(function(){var U=FFF_UI,ST=U.ST,b=ST.b; if(!b||!ST.inGame) return 'nob'; b.over=true; b.winner=-1; b.escaped=true; if(ST.story) ST.story.escaped=true; U.endMatch(); return 1})()"
SEALS = "(function(n){var st=c2S(), K=['sento','depot','game','arcade']; K.forEach(function(k,i){ if(i<n) st.e['seal_'+k]=1; else delete st.e['seal_'+k]; }); save(); return c2Seals()})(%d)"
async def in_match(g):
    for i in range(48):
        await g.wait(250); r = await g.ev(READ)
        if r: return r
    return None
async def leave(g):
    await g.ev(ESC); await g.wait(1300); await g.hush()
    for i in range(10):
        if not await g.ev("FFF_UI.ST.inGame"): break
        await g.wait(300)
    await g.ev("(function(){W.dgFight=null;W.busy=false;W.on=true;return 1})()")
# After a long room scan, a leftover entry card / SCAM hold / cool can leave busyW()
# or W.cool set, and HPC will not spot or ambush. Fresh sentoU with no scan is fine;
# wait until the world is actually calm before the staff-side front/behind checks.
CLEAR = "(function(){ try { FFF_SCAM.clear(); } catch (e) {} W.ambOn=null;W.ambT=null;W.opnOn=0;W.dgFight=null;W.c2v2Go=0;W.fading=0;W.busy=false;W.cut=false;W.dlg=false;W.paused=false;W.cool=0;W.runUp=0;W.pan=0;W.forced=null;W.lying=null;return 1 })()"
CALM = "!(W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.paused||W.ambOn||W.ambT||W.opnOn||W.c2v2Go||W.cool>0)"
async def staff_ready(g):
    await g.adv(6); await g.hush(); await g.ev(CLEAR)
    for i in range(15):
        if await g.ev(CALM): return
        await g.hush(); await g.ev(CLEAR); await g.wait(200)
async def run(g, ids, ctx, fs='normal'):
    await g.ev(START % (json.dumps(fs), json.dumps(ids), json.dumps(ctx), 'null'))
    r = await in_match(g); await leave(g); return r
CASES = [  # name, ids, ctx, roles (by position)
  ('lesson alley pair + round-3 join', ['c2_hustler', 'c2_hustler'], {'dg': 'c2', 'dgk': 'alley0', 'joinIn': {'id': 'c2_punk', 'round': 3, 'line': 'x'}, 'laneAmb': 1, 'flv': 5}, ['pair', 'pair']),
  ('lesson suit+hustler pair', ['c2_suit', 'c2_hustler'], {'dg': 'c2', 'flv': 5}, ['pair', 'pair']),
  ('Hustler twin pair (was 35)', ['c2_hustler', 'c2_hustler'], {'dg': 'c2', 'dgk': 'hpct_pair'}, ['pair', 'pair']),
  ('3-man group, no toughHp (was GROUP3_HP 6)', ['c2_suit', 'c2_suit', 'c2_suit'], {'dg': 'c2', 'dgk': 'hpct_g3'}, ['trio'] * 3),
  ('dg interior / clash 3-pack C2HP3 18', ['c2_boso', 'c2_boso', 'c2_boso'], {'dg': 'c2', 'dgk': 'hpct_c3', 'toughHp': 18}, ['trio'] * 3),
  ('C2V2 crew toughHp (old table)', ['c2_suit', 'c2_suit'], {'dg': 'c2', 'dgk': 'hpct_v2', 'toughHp': 27, 'c2v2': 'w2'}, ['pair', 'pair']),
  ('Wagashi s2_x 3 Riders', ['c2_boso', 'c2_boso', 'c2_boso'], {'dg': 'c2', 'dgk': 's2_x_0', 's2k': 's2_x', 's2waga': 1, 's2': 1, 'toughHp': 18}, ['trio'] * 3),
  ('Flip nq_x solo Hustler', ['c2_hustler'], {'dg': 'c2', 'dgk': 'hpct_x0'}, ['solo']),
  ('n13 cafe 3 Hustlers', ['c2_hustler'] * 3, {'dg': 'c2', 'dgk': 'n13cafe', 'n13': 1, 'freeOpen': 0}, ['trio'] * 3),
  ('Kaneda door trio (HA hpFoes 44/10/10 overridden)', ['c2_doorman', 'c2_hustler', 'c2_hustler'], {'dg': 'c2', 'dgk': 'hpct_d0', 'hpFoes': [44, 10, 10]}, ['lt', 'trio', 'trio']),
  ('Black-Suit Bouncer', ['bouncer'], {'dg': 'c2', 'dgk': 'hpct_b1'}, ['lt']),
  ('Tetsu ck6 + Club Dealer join', ['chinpira1'], {'dg': 'c2', 'dgk': 'hpct_ck6', 'flv': 7, 'joinIn': {'id': 'ck_dealer', 'round': 3, 'nm': 'Club Dealer', 'line': 'x'}}, ['lt']),
  ('Hotel Kanzaki (toughHp 44)', ['c2_suit'], {'dg': 'c2', 'dgk': 'j6_karaV', 's2': 1, 'j6k': 'karaV', 'toughHp': 44, 'flv': 7, 'j6nm': 'Kanzaki'}, ['lt']),
  ('Hotel hall suit pair', ['c2_suit', 'c2_suit'], {'dg': 'c2', 'dgk': 'j6_hhall1', 's2': 1, 'j6k': 'hhall1', 'flv': 7}, ['pair', 'pair']),
  ('Masa + 2 Riders', ['mb2_depot', 'c2_boso', 'c2_boso'], {'dg': 'c2', 'dgk': 'hpct_masa', 's2': 1}, ['boss', 'trio', 'trio']),
  ('base boss Goda (mini)', ['mb2_sento'], {'dg': 'c2', 'dgk': 'hpct_lmb', 'mini': 'mb2_sento', 'c2lm': 'sento'}, ['boss']),
  ('High-Score Jin (gcback mini)', ['mb2_game'], {'dg': 'c2', 'dgk': 'j6_gcback', 's2': 1, 'j6k': 'gcback', 'flv': 8, 'mini': 'mb2_game', 'j6nm': 'Jin'}, ['boss']),
]
async def main():
    async with h.Game(out='/tmp/hpc/test_shots') as g:
        await g.boot()
        # ---------- A. table + old sources ----------
        o2 = await g.ev("FFF_HPC.TD")
        chk('explicit tables per Difficulty (Weaker/Normal/Stronger/Strongest) match the report', all(o2[d][str(l)] == TD[d][l] for d in TD for l in T) and all(o2[d]['sp'] == TD[d]['sp'] for d in TD), o2)
        chk('Weaker ~0.65-0.7x, Stronger ~1.2x, Strongest ~1.4x of Normal, all even', all(0.6 <= TD['weak'][l][i] / T[l][i] <= 0.75 and 1.1 <= TD['strong'][l][i] / T[l][i] <= 1.3 and 1.3 <= TD['max'][l][i] / T[l][i] <= 1.5 for l in T for i in range(5)) and all(v % 2 == 0 for d in TD for l in T for v in TD[d][l]))
        o = await g.ev("({T:FFF_HPC.T, k:FFF_HPC.KAGERO, b:FFF_HPC.BAN_RE, st:C2STAGE, v2:c2v2Num([{id:'c2_hustler',lv:6}],'pair'), one3:c2v2One3Hp()})")
        chk('table L5-L10 = Erik t807u', all(o['T'][str(l)] == T[l] for l in T), o['T'])
        chk('Kagero 74 / Ban rematch 72 (70-74)', o['k'] == 74 and o['b'] == 72, o)
        chk('C2V2 table no longer gives HP (c2v2Num toughHp undefined)', o['v2'].get('toughHp') is None, o['v2'])
        chk('C2STAGE streets start at 5', o['st']['street'][0] == 5, o['st'])
        # ---------- B. fights ----------
        # a real street engagement at L5: walk into a hostile street man (random street event / crew), the game's own touch path
        await g.ev(SEALS % 0); await g.go('town', 1500, 2000, 3)
        await g.ev("(function(){ if(!window.__gp0) window.__gp0=gangPeace; gangPeace=function(f){ return f&&f.hcPost ? window.__gp0(f) : false }; return 1})()")  # our own allies stand down; for the test every street man is hostile
        o = await g.ev("(function(){var f=(W.dgF||[]).filter(function(q){return q.s&&q.s.el&&!q.g39ally})[0]; if(!f) return null; return [f.key, Math.round(f.s.x), Math.round(f.s.y)]})()")
        if o:
            await g.ev("(function(){var f=W.dgF.filter(function(q){return q.key==='%s'})[0]; W.cool=0; W.dgFight=null; W.ryo.x=f.s.x+20; W.ryo.y=f.s.y; place(W.ryo,0); camera(true); return 1})()" % o[0])
            r = await in_match(g); await leave(g)
            n = len(r['grp']) if r else 0; role = 'solo' if n == 1 else 'pair' if n == 2 else 'trio'
            chk(f'real street engagement {o[0]} ({n} men) resolves from the table', r and r['last'] and all(x[2] == exp(role, 5, 'normal') for x in r['grp']), r)
        else: chk('real street engagement found', False, await g.ev("({room:c2Room(), dgF:(W.dgF||[]).length, scr:document.querySelector('.screen.on')&&document.querySelector('.screen.on').id, on:W.on})"))
        await g.ev("(function(){ if(window.__gp0) gangPeace=window.__gp0; return 1})()")
        # v6.5.67: FFF_HA.n() cuts a generic Ch2 gang fight in the town to 1 man on Normal (2 on
        # Stronger, 3 on Strongest). Named lieutenants / bosses, interiors, spars and lessons are
        # not covered. The table cases below are pair/trio HP checks, so run them from an interior
        # (c2Room() !== 'town') where the count rule does not apply, same as hotel hall / cafe / Wagashi.
        await g.ev(SEALS % 0)
        r = await run(g, ['c2_hustler'] * 3, {'dg': 'c2', 'dgk': 'hpct_town3'})
        got = r and [x[2] for x in r['grp']]
        chk('L5 town generic trio is cut to 1 on Normal (HA.n), solo table HP: %s' % got, got == [exp('solo', 5, 'normal')] and r and r['last'] and r['last']['roles'] == ['solo'], r)
        await g.go('sento', 700, 1150, 3)
        for seals, lv in [(0, 5), (2, 7)]:
            await g.ev(SEALS % seals)
            for name, ids, ctx, roles in CASES:
                if not await g.ev("(function(L){var C=root.ENGINE.chars();return L.every(function(i){return !!C[i]})})(%s)" % json.dumps(ids)): chk(f'L{lv} {name}: fighter registered', False, ids); continue
                r = await run(g, ids, dict(ctx))
                if not r: chk(f'L{lv} {name}', False, 'no match'); continue
                want = [exp(rl, lv, 'normal') for rl in roles]; got = [x[2] for x in r['grp']]
                ok = got == want and [x[1] for x in r['grp']] == want and r['last'] and r['last']['lv'] == lv and r['last']['roles'] == roles
                if ctx.get('joinIn'): jn = len(ids) + 1; jr = 'lt' if False else ('trio' if jn >= 3 else 'pair'); ok = ok and r['join'] and r['join'].get('hp') == exp(jr, lv, 'normal')
                chk(f'L{lv} {name}: {got}', ok and 6 not in got and (35 not in got), r)
        # Difficulty: Weaker x0.8, Stronger x1, Strongest x1.2 (L9 = 4 seals)
        await g.ev(SEALS % 4)
        for fs in ['weak', 'normal', 'strong', 'max']:
            r = await run(g, ['c2_doorman', 'c2_hustler', 'c2_hustler'], {'dg': 'c2', 'dgk': 'hpct_dd'}, fs)
            want = [exp('lt', 9, fs), exp('trio', 9, fs), exp('trio', 9, fs)]; got = r and [x[2] for x in r['grp']]
            chk(f'L9 door trio on {fs}: {got} == {want}', got == want, r)
            r = await run(g, ['c2_hustler'], {'dg': 'c2', 'dgk': 'hpct_s'}, fs); got = r and r['grp'][0][2]
            chk(f'L9 solo on {fs}: {got} == {exp("solo", 9, fs)}', got == exp('solo', 9, fs), r)
        await g.ev("FFF_UI.ST.set.foeStr='normal'")
        r = await run(g, ['c2_boss'], {'dg': 'c2', 'dgk': 'hpct_roof', 'mini': 'c2_boss', 'c2lm': 'roof', 'c2boss': 1}); got = r and r['grp'][0][2]
        chk(f'Kagero roof = 74: {got}', got == 74, r)
        await g.ev("v640EnforcerFoe(2)")
        if await g.ev("!!root.ENGINE.chars().enforcer"):
            r = await run(g, ['enforcer'], {'dg': 'c2', 'dgk': 'hpct_banre', 'flv': 8, 'c2ban': 1}); got = r and r['grp'][0][2]
            chk(f'Ban tower rematch = 72: {got}', got == 72, r)
            await g.ev(SEALS % 0)
            r = await run(g, ['enforcer'], {'dg': 'c2', 'dgk': 'hpct_ban', 'flv': 5}); got = r and r['grp'][0][2]
            chk(f'Ban lane (L5 Lt) = 40: {got}', got == 40, r)
        # Ch1 is untouched
        o = await g.ev("(function(){var c=SAVE.chapter; SAVE.chapter=1; var r=FFF_HPC.covered({foes:['bully1','bully2','bully3'],ctx:{dg:'lib'}}); var r2=FFF_HPC.covered({foes:['c2_hustler'],ctx:{dg:'c2'}}); SAVE.chapter=c; return {r:r,r2:r2, g3:GROUP3_HP}})()")
        chk('Ch1 fights not covered (GROUP3_HP 6 stays Ch1)', o['r'] is False and o['r2'] is False and o['g3'] == 6, o)
        o = await g.ev("({spar:FFF_HPC.covered({foes:['aoi'],ctx:{dg:'c2',c2spar:1}})})")
        chk('Ch2 spars not covered', o['spar'] is False, o)
        # ---------- C. posts ----------
        o = await g.ev("FFF_HPC.count()")
        bath = o['sento'] + o['sentoU'] + o['sentoK']
        chk(f'bathhouse posts {o["sento"]}+{o["sentoU"]}+{o["sentoK"]} = {bath} (was 7 men; 8-12 added)', 15 <= bath <= 19 and bath - 7 >= 8, o)
        chk('bases get 4-6 solo posts each (arcade/game/depot)', all(4 <= o[k] <= 6 for k in ['arcade', 'game', 'depot']), o)
        P = await g.ev("(function(){var o={}; Object.keys(FFF_HPC.P).forEach(function(k){o[k]=FFF_HPC.P[k].filter(Boolean)}); return o})()")
        poses = set(); quiet = {'sento': [(90, 300, 780, 820)], 'sentoK': [(2000, 300, 2310, 820), (90, 300, 1180, 820)]}
        for k, L in P.items():
            for p in L: poses.add(p['pose'])
            dmin = min(math.hypot(a['x'] - b['x'], a['y'] - b['y']) for i, a in enumerate(L) for b in L[i + 1:])
            chk(f'{k}: posts spread apart (min {dmin:.0f}px >= 250)', dmin >= 250, dmin)
            adj = all(L[i]['pose'] != L[i + 1]['pose'] for i in range(len(L) - 1))
            chk(f'{k}: neighbours do different things ({[p["pose"] for p in L]})', adj and len({p['pose'] for p in L}) >= min(4, len(L)) - (1 if len(L) > 4 else 0))
            for (x0, y0, x1, y1) in quiet.get(k, []):
                bad = [p for p in L if x0 <= p['x'] <= x1 and y0 <= p['y'] <= y1]
                chk(f'{k}: quiet zone {x0},{y0} (boiler / altar / deck) empty', not bad, bad)
        chk('all four poses used (smoke, phone, snack, music)', poses == {'smoke', 'phone', 'snack', 'music'}, poses)
        await g.ev(SEALS % 0)
        for k, at in [('sento', (440, 1290)), ('sentoU', (440, 1290)), ('sentoK', (440, 1290)), ('game', (640, 820)), ('depot', (640, 820))]:
            await g.go(k, at[0], at[1], 3)
            o = await g.ev("""(function(){var F=(W.dgF||[]).filter(function(f){return f.hcPost}), G={}; var rows=F.map(function(f){G[f.grp]=(G[f.grp]||0)+1; var bx=f.s.x-Math.cos(f.hcPost.fa)*60, by=f.s.y-Math.sin(f.hcPost.fa)*60;
              return {k:f.key, ok:okAt(f.s.x,f.s.y), behind:okAt(bx,by), peace:gangPeace(f), pose:f.s.el.dataset.skp, cone:!!(f.skCone&&f.skCone.isConnected), lv:f.lv}});
              var pat=(W.dgF||[]).filter(function(f){return !f.hcPost}).map(function(f){return f.grp}); return {rows:rows, solo:Object.keys(G).every(function(g){return G[g]===1}), pat:pat}})()""")
            rows = o['rows']; want = len(P[k])
            chk(f'{k}: {len(rows)}/{want} posts placed on walkable floor', len(rows) == want and all(r['ok'] for r in rows), rows)
            chk(f'{k}: every post is its own group (solo, no pairs)', o['solo'] and len(set(o['pat'])) == len(o['pat']), o)
            chk(f'{k}: room to get behind every man (no wall leaning)', all(r['behind'] for r in rows), [r for r in rows if not r['behind']])
            chk(f'{k}: pose + cone drawn, L5, wakes by sight only', all(r['pose'] and r['cone'] and r['lv'] == 5 and r['peace'] for r in rows), rows)
            await g.shot('posts_' + k)
        # ---------- E. no stuck men (t814u): every Ch2 base enemy stands on walkable ground and can reach the player ----------
        SCAN = """(function(){var I=W.inside, D=INT[I.id], C=15, key=function(x,y){return Math.round(x/C)+','+Math.round(y/C)}, seen={}, st=[D['in'][0],D['in'][1]], q=[st]; seen[key(st[0],st[1])]=1;
          while(q.length){var p=q.shift(); [[C,0],[-C,0],[0,C],[0,-C]].forEach(function(d){var x=p[0]+d[0],y=p[1]+d[1],k=key(x,y); if(seen[k]||!okAt(x,y)) return; seen[k]=1; q.push([x,y]);});}
          function reach(x,y){for(var dx=-2;dx<=2;dx++)for(var dy=-2;dy<=2;dy++) if(seen[key(x+dx*C,y+dy*C)]) return true; return false}
          var foes=(W.dgF||[]).map(function(f){return {k:f.key,x:Math.round(f.s.x),y:Math.round(f.s.y),ok:okAt(f.s.x,f.s.y),reach:reach(f.s.x,f.s.y)}});
          var orph=[].slice.call(document.querySelectorAll('.wsp.dgfoe')).filter(function(e){return !(W.dgF||[]).some(function(f){return f.s.el===e})}).length;
          var amb=[].slice.call(document.querySelectorAll('.wsp[data-npc]')).filter(function(e){return /^c2_(hustler|punk|boso|suit|doorman)$/.test(e.dataset.npc)}).map(function(e){return e.dataset.npc});
          return {foes:foes, orph:orph, amb:amb}})()"""
        await g.ev(SEALS % 0)
        rooms = await g.ev("Object.keys(INT).filter(function(k){var D=INT[k]; return D.dg==='c2'&&D.c2&&D.c2!=='town'}).map(function(k){return [INT[k].c2, INT[k]['in']]})")
        tot = 0; bad = []; orph = []; amb = []
        for k, at in rooms:
            await g.go(k, at[0], at[1], 3)   # go() = c2Go + a second c2Pop: also covers the re-pop orphan case
            o = await g.ev(SCAN); tot += len(o['foes'])
            bad += [(k, f) for f in o['foes'] if not (f['ok'] and f['reach'])]
            if o['orph']: orph.append((k, o['orph']))
            if o['amb']: amb.append((k, o['amb']))
        chk(f'every Ch2 interior enemy ({tot} in {len(rooms)} rooms) is on walkable ground and can reach the player', tot >= 20 and not bad, bad)
        chk('no orphaned enemy sprites after a re-pop (drawn but never move / fight)', not orph, orph)
        chk('no posed gang men that cannot be fought (the old sentoU laundry / storeroom pair)', not amb, amb)
        # ---------- D. behaviour (staff side) ----------
        # the 51-room scan can leave a dialog / fade / busy / cool / SCAM hold from a room entry scene;
        # HPC tick will not spot or ambush while busyW() or W.cool. A fresh sentoU boot (no scan)
        # starts the head-on fight and the behind ambush; wait until calm, same idea as the depot glance / turning tests.
        await g.go('sentoU', 440, 1290, 3)
        await staff_ready(g)
        o = await g.ev("(function(){var f=W.dgF.filter(function(q){return q.key==='hcp_u_3'})[0]; if(!f)return {inCone:false, missing:1}; W.cool=0; if(f.skRot){f.skRot.left=30; f.skTurnT=0;} W.ryo.x=f.s.x+Math.cos(f.skLook)*90; W.ryo.y=f.s.y+Math.sin(f.skLook)*90; place(W.ryo,0); FFF_HPC.last=null; return {inCone:FFF_HPC.inCone(f)}})()")
        r = await in_match(g)
        chk('seen from the front: that one man fights head-on (solo 24 at L5)', o['inCone'] and r and len(r['grp']) == 1 and r['grp'][0][2] == 24, (o, r))
        await leave(g)
        await g.go('sentoU', 440, 1290, 3)
        await staff_ready(g)
        o = await g.ev("(function(){var f=W.dgF.filter(function(q){return q.key==='nq_u_0'})[0]; if(!f)return {inCone:true, side:null, missing:1}; W.cool=0; W.busy=false; W.dlg=false; if(f.skRot){f.skRot.left=30; f.skTurnT=0;} W.ryo.x=f.s.x-Math.cos(f.skLook)*30; W.ryo.y=f.s.y-Math.sin(f.skLook)*30+1; place(W.ryo,0); return {inCone:FFF_HPC.inCone(f), side:ambSide(f)}})()")
        amb = False
        for i in range(30):
            await g.wait(200)
            if await g.ev("!!(W.ambOn || FFF_UI.ST.inGame || FFF_HPC.backs)"): amb = True; break
        chk('from behind: the ambush (ambSide back, ambStrike)', (not o['inCone']) and o['side'] == 'back' and amb, o)
        r = await in_match(g)
        if r: chk(f'ambush fight is solo with the ambush HP cut ({r["grp"]})', len(r['grp']) == 1 and r['grp'][0][2] == 24 and r['grp'][0][1] <= 24, r); await leave(g)
        else: chk('ambush ended in a knockout or a solo fight', await g.ev("!!(c2S().f.nq_u_0 || FFF_HPC.backs)"))
        await g.ev("W.ambOn=null; W.busy=false;"); await g.hush()
        await g.ev("(function(){W.ambOn=null;W.ambT=null;W.opnOn=0;W.dgFight=null;W.c2v2Go=0;W.fading=0;return 1})()"); await g.hush()
        await g.go('depot', 640, 520, 3); await leave(g); await g.ev("(function(){W.ryo.x=640;W.ryo.y=520;place(W.ryo,0);W.cool=60;return 1})()"); await g.adv(10); await g.hush(); await g.ev("(function(){ try { FFF_SCAM.clear(); } catch (e) {} return 1 })()")  # hush cuts Goda's entrance card short, which would leave the boss-arrival world hold on
        g0 = await g.ev("FFF_HPC.glances|0"); await g.wait(4500); await g.hush(); await g.ev("(function(){ try { FFF_SCAM.clear(); } catch (e) {} return 1 })()"); await g.wait(4500); o = (await g.ev("FFF_HPC.glances|0")) - g0
        dbg = await g.ev("({on:W.on, inGame:FFF_UI.ST.inGame, room:c2Room(), posts:FFF_HPC.posts.length, fl:[W.dgFight,W.dlg,W.busy,W.cut,W.fading,W.paused,W.ambOn,W.ambT,W.opnOn,W.c2v2Go,W.lying].map(function(x){return !!x}), scr:document.querySelector('.screen.on')&&document.querySelector('.screen.on').id, dgF:(W.dgF||[]).length})")
        chk(f'one-room base posts (not the bathhouse) still glance round ({o} glances)', o > 0, dbg)

        # ---------- F. t854u Kaneda's base: planted men turn on a staggered cycle ----------
        await g.ev("(function(){W.ambOn=null;W.ambT=null;W.opnOn=0;W.dgFight=null;W.c2v2Go=0;W.fading=0;return 1})()"); await g.hush()
        await g.ev(SEALS % 0)
        ROT = """(function(){ var P=FFF_HPC.posts; return P.map(function(f){ var R=f.skRot, c=f.skCone; FFF_HPC.coneDraw(f); var d=c&&c._d, want=Math.round(f.skLook*180/Math.PI+90);
            return { k:f.key, rot:!!R, row:+f.s.el.dataset.skd, lrow:f.s.loop?f.s.loop.row:null, look:Math.round(f.skLook*180/Math.PI), cone:d==null?null:(((Math.round(d)-want)%360)+360)%360,
              holds:R?R.holds:null, dirs:R?R.dirs.map(function(a){return Math.round(a*180/Math.PI)}):null, cyc:R?((R.dirs.length? (function(){ var s=0; for(var j=0;j<R.i;j++) s+=R.holds[j]; return (s + R.holds[R.i] - R.left)/R.T; })() : 0)):null } }) })()"""
        FRONT = """(function(key, mode){ var f=W.dgF.filter(function(q){return q.key===key})[0], R=f.skRot, D=90, pick=-1;
            for (var j=0;j<4;j++){ var a=R.dirs[j], x=f.s.x+Math.cos(a)*D, y=f.s.y+Math.sin(a)*D; if (okAt(x,y) && (typeof losClear!=='function' || losClear(f.s.x,f.s.y,x,y,okAt))) { pick=j; break; } }
            if (pick<0) return {err:'no open side'}; var a=R.dirs[pick];
            R.i=mode==='turn'?(pick+2)%4:(pick+3)%4; R.left=0; FFF_HPC.rotTick(f, 0.01, performance.now()-1000); f.skTurnT=0;   /* turn: face the side before; hold: face him */
            W.cool=0; W.safe=0; W.dgFight=null; W.busy=false; W.dlg=false; FFF_HPC.last=null; W.ryo.x=f.s.x+Math.cos(a)*D; W.ryo.y=f.s.y+Math.sin(a)*D; place(W.ryo,0); var before=FFF_HPC.inCone(f);
            if (mode==='hold') R.left=30; else R.left=0.05;
            return {before:before, turnTo:Math.round(a*180/Math.PI), dir:pick} })('@K', '@M')"""
        HOLD = "(function(){ W.cool=60; W.safe=60; W.dlg=false; W.busy=false; W.cut=false; try{FFF_SCAM.clear()}catch(e){} return 1 })()"
        allok = True; rooms_seen = {}
        for room in ['sento', 'sentoU', 'sentoK']:
            await g.go(room, 640, 700, 3); await g.adv(6); await g.hush(); await g.ev(HOLD)
            seen = {}; conebad = []; rowbad = []; same = 0; samples = 0; cyc0 = None
            for i in range(30):   # 15 s of play: a full cycle is 10-14 s
                o = await g.ev(ROT); samples += 1
                if cyc0 is None: cyc0 = o
                for f in o:
                    seen.setdefault(f['k'], set()).add(f['row'])
                    if f['cone'] not in (0, 360): conebad.append((f['k'], f['look'], f['cone']))
                    if f['lrow'] is not None and f['lrow'] != f['row']: rowbad.append((f['k'], f['row'], f['lrow']))
                if len({f['row'] for f in o}) < 2: same += 1
                await g.ev(HOLD); await g.wait(500)
            rooms_seen[room] = (cyc0, seen)
            chk(f'{room}: every man is on the turning cycle ({len(cyc0)} men)', len(cyc0) >= 4 and all(f['rot'] for f in cyc0), cyc0)
            chk(f'{room}: every man reaches all 4 facings (up / side / down / side)', all(len(v) == 4 for v in seen.values()), {k: sorted(v) for k, v in seen.items()})
            chk(f'{room}: cycle is up, a side, down, the other side; holds 2.5-3.5 s', all(f['dirs'][0] == -90 and f['dirs'][2] == 90 and {abs(f['dirs'][1]), abs(f['dirs'][3])} == {0, 180} and f['dirs'][1] != f['dirs'][3] and all(2.5 <= h <= 3.5 for h in f['holds']) for f in cyc0), [(f['k'], f['dirs'], f['holds']) for f in cyc0])
            chk(f'{room}: the cone follows the facing every sample, in all 4 directions', not conebad, conebad[:6])
            chk(f'{room}: the drawn sprite row matches the facing (up / down art)', not rowbad, rowbad[:6])
            cy = sorted(f['cyc'] for f in cyc0); gaps = [round((cy[(j + 1) % len(cy)] - cy[j]) % 1, 2) for j in range(len(cy))]
            chk(f'{room}: staggered (cycle positions spread round the clock, never all facing one way)', min(gaps) >= 0.05 and same == 0, {'pos': [round(c, 2) for c in cy], 'allSame': same})
        o = rooms_seen['sento'][0]
        chk('the men vary: both turning orders (clockwise and anticlockwise) and different holds', len({tuple(f['dirs']) for f in o + rooms_seen['sentoU'][0] + rooms_seen['sentoK'][0]}) == 2 and len({tuple(f['holds']) for f in o}) == len(o), [f['dirs'] for f in o])
        # behind = ambush / front = spotted, for each of the 4 facings (one man, turned by the cycle itself)
        await g.go('sentoU', 440, 1290, 3); await g.ev(HOLD)
        o = await g.ev("""(function(){ var f=W.dgF.filter(function(q){return q.key==='hcp_u_3'})[0], R=f.skRot, out=[];
            for (var j=0;j<4;j++){ R.i=(j+3)%4; R.left=0; FFF_HPC.rotTick(f, 0.01, performance.now()-1000); f.skTurnT=0; var a=f.skLook;
              W.ryo.x=f.s.x-Math.cos(a)*60; W.ryo.y=f.s.y-Math.sin(a)*60; var back=ambSide(f), bc=FFF_HPC.inCone(f);
              W.ryo.x=f.s.x+Math.cos(a)*60; W.ryo.y=f.s.y+Math.sin(a)*60; var front=ambSide(f), fc=FFF_HPC.inCone(f);
              out.push([Math.round(a*180/Math.PI), back, bc, front, fc]); }
            W.ryo.x=440; W.ryo.y=1290; place(W.ryo,0); return out })()""")
        chk('each facing: behind him = ambush side, in front = in his cone', len(o) == 4 and len({x[0] for x in o}) == 4 and all(x[1] == 'back' and not x[2] and x[3] == 'front' and x[4] for x in o), o)
        # front spot after a turn: walk into the cone the moment he turns to face you
        o = await g.ev(FRONT.replace('@K', 'hcp_u_5').replace('@M', 'turn'))
        r = await in_match(g)
        chk('turning to face you spots you (front = head-on solo fight)', (not o['before']) and r and len(r['grp']) == 1, (o, r))
        if r: await leave(g)
        # only the bathhouse turns
        await g.go('depot', 640, 520, 3); await g.ev(HOLD); t0 = await g.ev("FFF_HPC.turns|0"); await g.wait(4000)
        o = await g.ev("({rot:FFF_HPC.posts.filter(function(f){return f.skRot}).length, n:FFF_HPC.posts.length, turns:FFF_HPC.turns|0})")
        chk('only the bathhouse rooms turn (depot posts keep their post + glance)', o['n'] >= 4 and o['rot'] == 0 and o['turns'] == t0, o)
        for room in ['game', 'arcade']:
            await g.go(room, 640, 520, 3); o = await g.ev("({rot:FFF_HPC.posts.filter(function(f){return f.skRot}).length, n:FFF_HPC.posts.length})")
            chk(f'{room}: no turning cycle', o['rot'] == 0, o)
        # Erik's Weaker setting still applies to a bathhouse post fight
        await g.go('sentoU', 440, 1290, 3)
        await g.ev("(function(){ FFF_UI.ST.set.foeStr='weak'; return 1 })()"); await g.ev(HOLD); await g.wait(3000); wk = await g.ev(FRONT.replace('@K', 'hcp_u_2').replace('@M', 'hold'))
        r = await in_match(g)
        chk('Weaker still works: a bathhouse post fight is solo 16 at L5 (Normal 24)', r and len(r['grp']) == 1 and r['grp'][0][2] == 16, (wk, r))
        if r: await leave(g)
        await g.ev("(function(){ FFF_UI.ST.set.foeStr='normal'; return 1 })()")
        chk('no page errors', not g.errs, g.errs[:5])
    n = sum(1 for _, ok in RES if ok); print(f'\n{n}/{len(RES)} passed'); return n == len(RES)
if __name__ == '__main__':
    sys.exit(0 if asyncio.run(main()) else 1)
