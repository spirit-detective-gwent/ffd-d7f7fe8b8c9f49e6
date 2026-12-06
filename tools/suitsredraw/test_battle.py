#!/workspace/pwenv/bin/python3
"""test_battle.py <tree> [outdir] : the redrawn Suits in a real Ch2 fight (fight([c2_suit]) in the Ginko arcade, dg c2), both looks. Checks: the Suit's cards (Iron Shell, Bodyguard Brace, Body Hook, Kidney Shot, Cheap Shot) carry the suit_hook / suit_shell clips of the look on the board, other decks' copies of those cards do not, clip sheets load, figure is the new N art, stills (idle, hook, shell, KO), 0 console errors. PT_SPEED=4 for 4x."""
import asyncio, sys, os, json
TREE = os.path.abspath(sys.argv[1]); OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/suits-redraw/shots'
os.environ['FFD_INDEX'] = os.path.join(TREE, 'index.html')
sys.path.insert(0, '/workspace/ch1build/run'); import speed; speed.install()
sys.path.insert(0, os.path.join(TREE, 'tools/rcfix')); import h
sys.path.insert(0, '/workspace/ch1build/run/pt'); import lib as GK
RES = []
def chk(n, ok, info=''): RES.append([n, bool(ok), info]); print(('PASS ' if ok else 'FAIL ') + n + ('' if ok else '  ' + json.dumps(info)[:300]), flush=True)
async def wait_for(g, js, ms=20000):
    t = 0
    while t < ms:
        if await g.ev(js): return True
        await g.wait(150); t += 150
    return False
FREEZE = """(function(id,at){ var f=FFF_UI.ST.figE; if(!f) return 'nofig'; var c=CUTIN.boardClip(id), im=CUTIN.sheet(id); if(!c) return 'noclip';
  var sp=0.0005; f.anim={clip:c, im:im, t0:performance.now()-at/sp*1000, sp:sp, id:id}; return CUTIN.ok(im)?'ok':'loading'; })"""
async def look(g, n, tag):
    v = 'c2_suitR' if n == 2 else 'c2_suit'
    await g.ev("(function(){ root.FFF_LOOK=%s; return 1 })()" % ("{c2_suit:'c2_suitR'}" if n == 2 else "null"))
    await g.ev("(function(){ var s=c2Npc('c2_suit', W.ryo.x+60, W.ryo.y, 0); root.FFF_LOOK=null; W.ryo.x=s.x-60; place(W.ryo,0); return 1 })()")
    await g.ev("(function(){ fight(['c2_suit'], false, {dg:'c2', place:'suit test'}); return 1 })()")
    chk(tag + ' battle opens', await wait_for(g, GK.INB, 25000)); await g.wait(2500); await g.skipall()
    await wait_for(g, "FFF_UI.ST.b.turn===0&&!FFF_UI.ST.busy", 20000); await g.wait(800)
    st = json.loads(await g.ev("""JSON.stringify((function(){ var b=FFF_UI.ST.b, f=b.s[1], fe=FFF_UI.ST.figE, im=fe&&fe.im; var cs=f.hand.concat(f.deck||[]);
      return {ch:f.ch, fig:fe&&fe.key, src:im&&im.src.slice(-34), figOk:!!(im&&im.complete&&im.naturalWidth), cards:cs.map(function(c){return c.id+':'+(c.clip||'')}) }; })())"""))
    print(tag, st)
    N = '%d' % n
    chk(tag + ' new N%s figure' % N, ('suitN' + N) in (st['src'] or '') and st['figOk'], st)
    hk = [c for c in st['cards'] if c.split(':')[0] in ('c_bhook', 'c_kidney', 'b_punch')]; sh = [c for c in st['cards'] if c.split(':')[0] in ('c_shell', 'c_bguard')]
    chk(tag + ' hook cards carry suit_hook' + N, hk and all(c.endswith(':suit_hook' + N) for c in hk), hk)
    chk(tag + ' guard cards carry suit_shell' + N, sh and all(c.endswith(':suit_shell' + N) for c in sh), sh)
    ok = await g.ev("['suit_hook%s','suit_shell%s'].every(function(k){CUTIN.sheet(k);return true})" % (N, N)); await g.wait(900)
    chk(tag + ' clip sheets load', await g.ev("['suit_hook%s','suit_shell%s'].every(function(k){return CUTIN.ok(CUTIN.sheet(k))})" % (N, N)))
    await g.shot('battle_idle_N' + N, hush=False)
    for cid, at, nm in (('suit_hook' + N, 0.3, 'hook'), ('suit_shell' + N, 0.5, 'shell')):
        print('freeze', await g.pg.evaluate("(a)=>window.__ev('(' + a[0] + ')(\"%s\", %s)')" % (cid, at), [FREEZE])); await g.wait(500); await g.shot('%s_N%s' % (nm, N), hush=False)
    await g.ev("(function(){FFF_UI.ST.figE.anim=null;return 1})()")
    print('ko', await g.ev("(function(){ try { FFF_UI.finishSlow(1); return 'ok'; } catch (e) { return 'ERR ' + e.message; } })()"))
    t = 0
    for ms in (1300, 2000):
        await g.wait(ms - t); t = ms; await g.shot('ko_N%s_%d' % (N, ms), hush=False)
    await g.skipall(); await g.wait(2500); await g.skipall()
async def other_fight(g, cid, key, tag):
    await g.ev("(function(){ fight(['%s'], false, {dg:'c2', place:'%s test'}); return 1 })()" % (cid, tag))
    chk(tag + ' battle opens', await wait_for(g, GK.INB, 25000)); await g.wait(2500); await g.skipall()
    await wait_for(g, "FFF_UI.ST.b.turn===0&&!FFF_UI.ST.busy", 20000); await g.wait(800)
    st = json.loads(await g.ev("""JSON.stringify((function(){ var fe=FFF_UI.ST.figE, im=fe&&fe.im; return {ch:FFF_UI.ST.b.s[1].ch, src:im&&im.src.slice(-40), ok:!!(im&&im.complete&&im.naturalWidth)}; })())"""))
    chk(tag + ' new ' + key + ' figure', key in (st['src'] or '') and st['ok'], st)
    await g.shot('battle_idle_' + tag, hush=False)
    await g.ev("(function(){ try { FFF_UI.finishSlow(1); } catch (e) {} return 1 })()"); await g.wait(1500); await g.skipall(); await g.wait(2500); await g.skipall()
async def main():
    async with h.Game(out=OUT) as g:
        await g.boot(); await g.go('arcade', 640, 720, 0); await g.wait(1500); await g.skipall(); await g.hush()
        pre = json.loads(await g.ev("JSON.stringify({clips:['suit_hook1','suit_shell1','suit_hook2','suit_shell2'].every(function(k){return !!CLIPS[k]}), blk:!!root.FFF_SUITR})"))
        chk('block registered (clips)', all(pre.values()), pre)
        await look(g, 1, 'A')
        chk('0 console errors after look A', not g.errs, g.errs[:5])
        await g.boot(); await g.go('arcade', 640, 720, 0); await g.wait(1500); await g.skipall(); await g.hush()
        await look(g, 2, 'B')
        for cid, key, tag in (('bouncer', 'bouncerN', 'bouncer'),):
            await g.boot(); await g.go('arcade', 640, 720, 0); await g.wait(1500); await g.skipall(); await g.hush()
            await other_fight(g, cid, key, tag)
        await g.boot(); await g.go('arcade', 640, 720, 0); await g.wait(1500); await g.skipall(); await g.hush()
        other = json.loads(await g.ev("JSON.stringify(['c_bhook','c_shell','b_punch'].map(function(k){return ENGINE.cards()[k].clip||''}))"))
        chk('shared card definitions untouched (no clip on the base cards)', not any(other), other)
        dl = json.loads(await g.ev("JSON.stringify(['ck_dealer','ck_bartender','bouncer'].map(function(i){return String(IMG[i+'_fig']||'')+'|'+String(IMG[i+'_walk']||'')+'|'+String(IMG[i+'_map']||'')}))"))
        chk('Dealer / Bartender / Bouncer overworld+battle sheets are the N files', all('ck_dealerN' in x for x in dl[0].split('|')) and all('ck_dealerN' in x for x in dl[1].split('|')) and all('bouncerN' in x for x in dl[2].split('|')), dl)
        chk('0 console errors', not g.errs, g.errs[:5])
    bad = [r for r in RES if not r[1]]; print('RESULT', 'PASS' if not bad else 'FAIL', len(RES) - len(bad), '/', len(RES))
    json.dump(RES, open(os.path.join(OUT, 'test_battle.json'), 'w'), indent=1); sys.exit(1 if bad else 0)
asyncio.run(main())
