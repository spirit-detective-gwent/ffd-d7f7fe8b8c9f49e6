#!/workspace/pwenv/bin/python3
"""r2-redraw harness: a real two-wave fight in Ch1 (3+2 school bullies, the v6.5.30 chain) and Ch2 (a 5-man town crew via c2v2Go,
SPLIT 3+2). Round 1: free-swap 1 card. Round 2: the opening offer is there (swapOpen, #btnFree 0/2, labels), real taps mark 2 cards,
real tap on Free swap -> 2 new cards, Spirit / mid-fight discards / Orange freeDisc untouched, round-1's mulled flag not carried.
usage: t_r2.py <tree> ch1|ch2 [outdir]   (PT_SPEED=4 for 4x)"""
import asyncio, sys, os, json
sys.path.insert(0, '/workspace/ch1build/run'); import speed
TREE = os.path.abspath(sys.argv[1]); MODE = sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else '/workspace/r2redraw/shots'
os.environ['FFD_INDEX'] = os.path.join(TREE, 'index.html')
sys.path.insert(0, os.path.join(TREE, 'tools/rcfix')); import h
sys.path.insert(0, '/workspace/ch1build/run/pt'); import lib as GK
RES = {'mode': MODE, 'speed': speed.F, 'checks': []}
def chk(name, ok, info=''):
    RES['checks'].append([name, bool(ok), info]); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + json.dumps(info)[:400]), flush=True)
EVHOOK = """(function(){ if (FFF_UI.__r2) return 1; FFF_UI.__r2 = 1; var f = FFF_UI.ev; window.__evs = [];
  FFF_UI.ev = function (k) { try { window.__evs.push(String(k)); } catch (e) {} return f.apply(this, arguments); }; return 1 })()"""
STATE = """JSON.stringify((function(){ var U=FFF_UI, ST=U.ST, b=ST.b, me=b&&b.s[0], st=ST.story, w=st&&st.ctx&&st.ctx.wave;
  var bf=document.getElementById('btnFree');
  return { inGame:!!ST.inGame, wave:w?w.n:0, swapOpen:!!ST.swapOpen, busy:!!ST.busy, turn:b?b.turn:-1, mulled:me?!!me.mulled:null,
    hand:me?me.hand.map(function(c){return c.u}):[], spirit:me?me.spirit:null, disc:me?me.disc:null, freeDisc:me?(me.freeDisc|0):null, mullPlus:me?(me.mullPlus|0):null,
    free:bf&&!bf.hidden?bf.textContent:null, round:(document.getElementById('roundLab')||{}).textContent, turnLab:(document.getElementById('turnLab')||{}).textContent,
    banner:FFF_WAVE.active(), grp:b&&b.grp?b.grp.map(function(s){return s.ch+':'+s.hp+'/'+s.max}):[], hp:me?me.hp:null };
})())"""
async def st(g): return json.loads(await g.ev(STATE))
async def tapcard(g, i):
    c = await g.pg.evaluate("(i)=>{var e=[...document.querySelectorAll('#hand .card')].filter(x=>x.offsetParent!==null)[i];if(!e)return null;var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*0.35]}", i)
    if c: await g.tap(*c)
    return c
async def tapfree(g):
    c = await g.pg.evaluate("()=>{var e=document.getElementById('btnFree');if(!e||e.hidden)return null;var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    if c: await g.tap(*c)
    return c
async def wait_for(g, js, ms=15000, step=150):
    t = 0
    while t < ms:
        if await g.ev(js): return True
        await g.wait(step); t += step
    return False
async def boot_ch1(g):
    pg = g.pg; await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(false)"); await g.wait(2500); await g.skipall(); await g.ev("root.FFF_NO_TUT=1")
    await g.ev(GK.KILLOPEN); await g.wait(800); await g.skipall(); await g.ev(GK.KILLOPEN); await g.ev(GK.CH1); await g.hush(); await g.wait(800)
async def start_ch1(g):
    r = await g.ev("""(function(){ var ids=['bully1','bully2','bully3','bully4','bully1']; var c0=(W.roam||[]).map(function(q){return q.id}); var pool=[];
      if (pool.length) ids=[0,1,2,3,4].map(function(i){return pool[i%pool.length]});
      var x=W.ryo.x, y=W.ryo.y, T=root.FFF_T30, L=[];
      ids.forEach(function(id,i){ var k=T.roamAt(id, x+60+i*36, y+(i%2?30:-30), Math.PI); L.push(W.roam[k]); });
      var g1=L.slice(0,3), g2=L.slice(3);
      W.wavePend={t:performance.now(), grp:g1.slice(), list:W.roam, cap:3, next:g2, inside:false, dgm:null};
      var fr=fight(g1.map(function(q){return q.id}), false, {place:'r2 harness'}); return JSON.stringify({ids:ids, fr:String(fr), busy:W.busy, on:W.on, evs:(window.__evs||[]).slice(-8)}); })()""")
    return r
async def start_ch2(g):
    """Ch2 town: a 6-man Riders gang pulled together (g38PackFight -> gangSplit 3+3, the Ch2 roaming-gang chain, FFF_WAVE_WORD banner)"""
    await g.go('town', 3626, 3800, 0); await g.wait(1500)
    r = await g.ev("""(function(){ var T=root.FFF_T30, x=W.ryo.x, y=W.ryo.y, L=[];
      for (var i=0;i<6;i++){ var k=T.roamAt('c2_boso', x+70+(i%3)*40, y+(i<3?-30:30), Math.PI); L.push(W.roam[k]); }
      var G={mem:L}; L.forEach(function(q){ q.grpO=G; q.lv=5; });
      var ok=g38PackFight(L[0]); return JSON.stringify({ok:ok, n:L.length, wq:W.waveQ?W.waveQ.next.length:0, evs:(window.__evs||[]).slice(-5)}); })()""")
    return r
async def main():
    async with h.Game(out=OUT) as g:
        if MODE == 'ch1': await boot_ch1(g)
        else: print('boot', await g.boot())
        await g.ev(EVHOOK)
        if os.environ.get('R2_SODA'): print('soda', await g.ev("(function(){SAVE.sodaOn=1;SAVE.sodaK='%s';save();return SAVE.sodaOn})()" % os.environ['R2_SODA']))
        print('start', await (start_ch1(g) if MODE == 'ch1' else start_ch2(g)))
        ok = await wait_for(g, GK.INB, 20000); chk('round 1 battle opens', ok)
        await wait_for(g, "!FFF_WAVE.active()", 8000); await g.wait(500)
        s1 = await st(g); RES['r1'] = s1; print('R1', s1)
        chk('round 1 is wave 1 of 2', s1['wave'] == 1, s1)
        chk('round 1 opening free swap offered (0/2)', s1['swapOpen'] and s1['free'] and '0/2' in s1['free'], s1)
        await g.pg.screenshot(path=os.path.join(OUT, MODE + '_round1_redraw.png'))
        # round 1: free-swap 1 card (when it is our turn)
        await wait_for(g, "FFF_UI.ST.b.turn===0&&!FFF_UI.ST.busy", 15000)
        h0 = (await st(g))['hand']; await tapcard(g, 0); await g.wait(250); await tapfree(g); await g.wait(600)
        s1b = await st(g); chk('round 1 swap of 1 card goes through', len(set(h0) - set(s1b['hand'])) == 1 and not s1b['swapOpen'], s1b)
        RES['r1after'] = s1b
        # win round 1 -> ROUND 2 (the result screen auto-chains)
        print('end r1', await g.pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true'))
        ok = await wait_for(g, "!!(FFF_UI.ST.story&&FFF_UI.ST.story.ctx&&FFF_UI.ST.story.ctx.wave&&FFF_UI.ST.story.ctx.wave.n===2&&FFF_UI.ST.inGame)", 20000)
        if not ok:  # press ROUND 2 like a player if the auto-chain did not fire
            c = await g.pg.evaluate("()=>{var e=document.getElementById('rMap');if(!e||e.offsetParent===null)return null;var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
            if c: await g.tap(*c)
            ok = await wait_for(g, "!!(FFF_UI.ST.story&&FFF_UI.ST.story.ctx&&FFF_UI.ST.story.ctx.wave&&FFF_UI.ST.story.ctx.wave.n===2&&FFF_UI.ST.inGame)", 15000)
        chk('ROUND 2 starts', ok)
        await g.wait(300); sb = await st(g); RES['r2banner'] = sb; chk('ROUND 2 banner shows', sb['banner'] == 2 or 'wave:banner:2' in await g.ev("JSON.stringify(window.__evs)"), sb)
        await wait_for(g, "!FFF_WAVE.active()", 10000); await wait_for(g, "FFF_UI.ST.b.turn===0&&!FFF_UI.ST.busy", 15000); await g.wait(400)
        s2 = await st(g); RES['r2'] = s2; print('R2', s2)
        chk('round 2 opening free swap offered (0/2, same button as round 1)', s2['swapOpen'] and s2['free'] and '0/2' in s2['free'], s2)
        chk('round 2 labels match round 1 (Ready / Play, or free-swap 0/2)', s2['round'] == 'Ready' and 'free-swap 0/2' in (s2['turnLab'] or ''), s2)
        chk('round 2 has its own fresh allowance (not mulled from round 1)', s2['mulled'] is False, s2)
        chk('round 2 enemies at full HP', all(x.split(':')[1].split('/')[0] == x.split('/')[1] for x in s2['grp']), s2['grp'])
        await g.pg.screenshot(path=os.path.join(OUT, MODE + '_round2_redraw.png'))
        h2 = s2['hand']; await tapcard(g, 1); await g.wait(200); await tapcard(g, 3); await g.wait(300)
        sm = await st(g); chk('two cards marked (2/2)', sm['free'] and '2/2' in sm['free'], sm)
        await tapcard(g, 4); await g.wait(300); s4 = await st(g); chk('a 3rd mark is refused (still 2/2, cap = 2 like round 1)', s4['free'] and '2/2' in s4['free'], s4)
        await g.pg.screenshot(path=os.path.join(OUT, MODE + '_round2_redraw_marked.png'))
        await tapfree(g); await g.wait(700)
        s3 = await st(g); RES['r2after'] = s3
        chk('round 2 free swap replaces exactly 2 cards', len(set(h2) - set(s3['hand'])) == 2 and len(s3['hand']) == len(h2), [h2, s3['hand']])
        chk('swap closes after use', not s3['swapOpen'] and s3['free'] is None, s3)
        chk('swap cost nothing (Spirit, discards, freeDisc unchanged)', s3['spirit'] == s2['spirit'] and s3['disc'] == s2['disc'] and s3['freeDisc'] == s2['freeDisc'], [s2, s3])
        evs = json.loads(await g.ev("JSON.stringify(window.__evs)")); RES['evs'] = [e for e in evs if e.startswith(('swap', 'wave', 'mull'))]
        lg = json.loads(await g.ev("JSON.stringify(FFF_UI.ST.log.slice(-6))")); RES['log'] = lg
        chk('wave:swap2:open fired + battle log "Free swap: 2 cards"', 'wave:swap2:open' in evs and any('Free swap: 2 cards' in x for x in lg), [RES['evs'], lg])
        await g.pg.screenshot(path=os.path.join(OUT, MODE + '_round2_after_swap.png'))
        print('end r2', await g.pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true'))
        await g.wait(2500); await g.adv(20); await g.wait(800)
        hh = await g.ev("JSON.stringify({inGame:!!FFF_UI.ST.inGame, res:!!document.querySelector('#result.on'), wave:!!W.waveQ})"); print('after', hh)
        RES['errs'] = g.errs; chk('0 page / console errors', not g.errs, g.errs[:5])
    RES['pass'] = all(c[1] for c in RES['checks'])
    open(os.path.join(OUT, 'res_%s_%sx%s.json' % (MODE, int(speed.F), os.environ.get('R2_TAG',''))), 'w').write(json.dumps(RES, indent=1))
    print('RESULT', MODE, speed.F, 'PASS' if RES['pass'] else 'FAIL', sum(c[1] for c in RES['checks']), '/', len(RES['checks']))
asyncio.run(main())
