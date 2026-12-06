#!/workspace/pwenv/bin/python3
"""test_battle.py <tree> [outdir] : Nails' crew (c2_punk) in real Ch2 fights (fight(['c2_punk']) in the Ginko arcade, dg c2), one per look.
Checks per look Y1/Y2/Y3: the battle opens with c2_punk, the stand art is that look's repainted c2_punkYn_fig (loaded), FFF_PUNKR picks the
look's clips for Switchblade Rush / Chain Snap / other attacks / guard and the real figAnim + clashAnim go through it (the board figure
plays pk_Yn_*), every clip sheet loads, the shared cards stay clip-less for Nails / Jin / Hustlers, KO via the real finisher, 0 console errors.
Stills: <look>_idle.png (board vs Ryo), <look>_blade.png, <look>_snap.png, <look>_ko.png.   PT_SPEED=4 for 4x."""
import asyncio, sys, os, json
TREE = os.path.abspath(sys.argv[1]); OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/punks-redraw/shots/battle'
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
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with h.Game(out=OUT) as g:
        await g.boot(); await g.go('arcade', 640, 720, 0); await g.wait(1500); await g.skipall(); await g.hush()
        pre = json.loads(await g.ev("JSON.stringify({ready:!!root.FFF_PUNKR, hooked:root.FFF_PUNKR&&FFF_PUNKR.hooked, clips:Object.keys(CLIPS).filter(function(k){return /^pk_Y/.test(k)}).length})"))
        chk('FFF_PUNKR registered, figAnim + clashAnim hooked, 12 clips', pre['ready'] and pre['hooked'] == [True, True] and pre['clips'] == 12, pre)
        shared = json.loads(await g.ev("JSON.stringify([FFF_PUNKR.pick('mb2_arcade',{id:'c_snap',t:'atk'}),FFF_PUNKR.pick('mb2_game',{id:'c_snap',t:'atk'}),FFF_PUNKR.pick('c2_hustler',{id:'c_slouch',t:'guard'}),ENGINE.cards().c_snap.clip||null,ENGINE.cards().c_blade.clip||null])"))
        chk('shared cards untouched for Nails / Jin / Hustlers', shared == [None] * 5, shared)
        seen = {}
        for n in range(8):
            if len(seen) == 3: break
            await g.ev("(function(){ fight(['c2_punk'], false, {dg:'c2', place:'punkr test'}); return 1 })()")
            if not await wait_for(g, GK.INB, 25000): chk('battle opens (%d)' % n, False); break
            await g.wait(2200); await g.skipall()
            await wait_for(g, "FFF_UI.ST.b.turn===0&&!FFF_UI.ST.busy", 20000); await g.wait(700)
            st = json.loads(await g.ev("""JSON.stringify((function(){ var b=FFF_UI.ST.b, f=b.s[1], fe=FFF_UI.ST.figE, im=fe&&fe.im, L=FFF_PUNKR.look();
              return {ch:f.ch, look:L, fig:fe&&fe.key, figOk:!!(im&&im.complete&&im.naturalWidth), src:im&&im.src.split('/').pop(), want:IMG['c2_punk'+L+'_fig'].split('/').pop(), name:f.name||(ENGINE.chars().c2_punk||{}).name}; })())"""))
            L = st['look']; print('fight', n, st)
            if L in seen:
                await g.ev("(function(){ try { FFF_UI.finishSlow(1); } catch(e){} return 1 })()"); await g.wait(2500); await g.skipall(); await wait_for(g, "!(" + GK.INB + ")", 15000); await g.wait(800); continue
            seen[L] = 1
            chk(L + ': foe is a Punk on the repainted stand art', st['ch'] == 'c2_punk' and st['figOk'] and st['src'] == st['want'], st)
            picks = json.loads(await g.ev("JSON.stringify(['c_blade','c_snap','b_punch'].map(function(k){return FFF_PUNKR.pick('c2_punk',ENGINE.cards()[k])}).concat([FFF_PUNKR.pick('c2_punkg',ENGINE.cards().c_slouch), FFF_PUNKR.pick('c2_punk',ENGINE.cards().b_snack)]))"))
            chk(L + ': clips picked by move', picks == ['pk_%s_blade' % L, 'pk_%s_snap' % L, 'pk_%s_punch' % L, 'pk_%s_slouch' % L, None], picks)
            for m in ['blade', 'snap', 'punch', 'slouch']: await g.ev("CUTIN.sheet('pk_%s_%s'); 1" % (L, m))
            await g.wait(700)
            chk(L + ': clip sheets load', await g.ev("['blade','snap','punch','slouch'].every(function(m){return CUTIN.ok(CUTIN.sheet('pk_%s_'+m))})" % L))
            live = json.loads(await g.ev("""JSON.stringify((function(){ var fe=FFF_UI.ST.figE, c=Object.assign({},ENGINE.cards().c_snap); fe.anim=null; figAnim(fe, c, null, 0.05, true);
              var id=fe.anim&&fe.anim.id, a1=!!fe.anim; var c2=Object.assign({},ENGINE.cards().c_blade); var r=clashAnim(1, c2, null, {}); var id2=fe.anim&&fe.anim.id;
              return {figAnim:id, clash:id2, restored:!('clip' in c)&&!('clip' in c2)}; })())"""))
            await g.wait(400)
            chk(L + ': the real figAnim / clashAnim play the look\'s clips', live['figAnim'] == 'pk_%s_snap' % L and live['clash'] == 'pk_%s_blade' % L and live['restored'], live)
            await g.wait(1500); await g.ev("(function(){FFF_UI.ST.figE.anim=null;return 1})()"); await g.wait(400)
            await g.shot(L + '_idle', hush=False)
            await g.pg.evaluate("(a)=>window.__ev('(' + a[0] + ')(\"pk_%s_blade\", 0.33)')" % L, [FREEZE]); await g.wait(400); await g.shot(L + '_blade', hush=False)
            await g.pg.evaluate("(a)=>window.__ev('(' + a[0] + ')(\"pk_%s_snap\", 0.36)')" % L, [FREEZE]); await g.wait(400); await g.shot(L + '_snap', hush=False)
            await g.ev("(function(){FFF_UI.ST.figE.anim=null;return 1})()")
            print('ko', await g.ev("(function(){ try { FFF_UI.finishSlow(1); return 'ok'; } catch (e) { return 'ERR ' + e.message; } })()"))
            await g.wait(1500); await g.shot(L + '_ko', hush=False)
            await g.wait(2500); await g.skipall(); await wait_for(g, "!(" + GK.INB + ")", 15000); await g.wait(800)
        chk('all three looks fought', len(seen) == 3, list(seen))
        chk('0 console errors', not g.errs, g.errs[:5])
    bad = [r for r in RES if not r[1]]; print('RESULT', 'PASS' if not bad else 'FAIL', len(RES) - len(bad), '/', len(RES))
    json.dump(RES, open(os.path.join(OUT, 'test_battle.json'), 'w'), indent=1); sys.exit(1 if bad else 0)
asyncio.run(main())
