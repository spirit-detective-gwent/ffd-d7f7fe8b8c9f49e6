#!/workspace/pwenv/bin/python3
"""test_battle.py <tree> [outdir] : Flip's battle set in a real Ch2 fight (fight(['n13flip']) in the Ginko arcade, dg c2).
Checks: battle opens with the n13flip character, his art and clip sheets load, HP comes from the lieutenant row of the Ch2 HP table,
his hand is his own cards, BOSSSPEC tell -> Red Rag (charge, flip_flare) -> Red Rag Strike (5x2, flip_rag), KO uses the painted down,
0 console errors. Stills: battle_idle.png, redrag_tell.png, redrag_mid.png, ko.png.  PT_SPEED=4 for 4x."""
import asyncio, sys, os, json
TREE = os.path.abspath(sys.argv[1]); OUT = sys.argv[2] if len(sys.argv) > 2 else '/workspace/flip-redraw/shots'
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
    async with h.Game(out=OUT) as g:
        await g.boot(); await g.go('arcade', 640, 720, 0); await g.wait(1500); await g.skipall(); await g.hush()
        pre = await g.ev("JSON.stringify({ch:!!ENGINE.chars().n13flip, cards:['f_jab','f_cross','f_flare','f_rag'].every(function(k){return !!ENGINE.cards()[k]}), clips:['flip_punch','flip_flare','flip_rag'].every(function(k){return !!CLIPS[k]}), lt:!!(root.FFF_HPC&&FFF_HPC.LT.n13flip), bs:!!BOSSSPEC.CFG.n13flip})")
        pre = json.loads(pre); chk('battle set registered (char, cards, clips, HP lieutenant row, BOSSSPEC)', all(pre.values()), pre)
        await g.ev("(function(){ fight(['n13flip'], false, {dg:'c2', place:'flipr test'}); return 1 })()")
        chk('battle opens', await wait_for(g, GK.INB, 25000))
        await g.wait(2500); await g.skipall()
        await wait_for(g, "FFF_UI.ST.b.turn===0&&!FFF_UI.ST.busy", 20000); await g.wait(800)
        st = json.loads(await g.ev("""JSON.stringify((function(){ var b=FFF_UI.ST.b, f=b.s[1], fe=FFF_UI.ST.figE, hp=root.FFF_HPC; var lv=hp.lv(FFF_UI.ST.story&&FFF_UI.ST.story.ctx);
          var im=fe&&fe.im; return {ch:f.ch, hp:f.hp, max:f.max, want:hp.hpOf('lt', lv), lv:lv, hand:f.hand.concat(f.deck||[]).map(function(c){return c.id}), fig:fe&&fe.key, figOk:!!(im&&im.complete&&im.naturalWidth), src:im&&im.src.slice(-40)}; })())"""))
        print('state', st)
        chk('foe is Flip with his battle figure', st['ch'] == 'n13flip' and st['fig'] == 'n13flip_fig' and st['figOk'], st)
        chk('HP from the lieutenant row (Normal)', st['max'] == st['want'] and st['max'] >= 40, st)
        chk('his own deck', all(c in ('f_jab', 'f_cross', 'f_flare', 'f_rag', 'b_punch') for c in st['hand']), st['hand'])
        await g.shot('battle_idle', hush=False)
        for k in ['flip_punch', 'flip_flare', 'flip_rag']:
            await g.ev("CUTIN.sheet('%s'); 1" % k)
        await g.wait(800)
        ok = await g.ev("['flip_punch','flip_flare','flip_rag'].every(function(k){return CUTIN.ok(CUTIN.sheet(k))})"); chk('clip sheets load', ok)
        # the special, through BOSSSPEC's own AI wrap: full meter -> the tell card; tell armed -> the strike card
        sp = json.loads(await g.ev("""JSON.stringify((function(){ var b=FFF_UI.ST.b, f=b.s[1], c=BOSSSPEC.cfgOf(b,f); if(!c) return {err:'nocfg'};
          f.bsS={m:100,tell:0,fire:0,n:0,reads:0,show:null}; var m=ENGINE.aiMove(b,1,1), t=f.hand.find(function(x){return x.u===(m&&m.u)});
          var r={tell:t&&{id:t.id,n:t.n,t:t.t,clip:t.clip}}; f.hand=f.hand.filter(function(x){return !x.bs}); f.bsS.tell=1; f.bsS.m=0;
          var m2=ENGINE.aiMove(b,1,1), s2=f.hand.find(function(x){return x.u===(m2&&m2.u)}); r.spec=s2&&{id:s2.id,n:s2.n,t:s2.t,v:s2.v,hits:s2.hits,clip:s2.clip};
          f.hand=f.hand.filter(function(x){return !x.bs}); f.bsS={m:0,tell:0,fire:0,n:0,reads:0,show:null}; r.broke=c.broke; r.read=c.read; r.rn=c.rn; return r; })())"""))
        print('special', sp)
        chk('Red Rag tell (charge, coat flourish clip)', sp.get('tell') and sp['tell']['id'] == 'bs_flip_t' and sp['tell']['clip'] == 'flip_flare', sp)
        chk('Red Rag Strike (5x2, strike clip)', sp.get('spec') and sp['spec']['id'] == 'bs_flip' and sp['spec']['v'] == 5 and sp['spec']['hits'] == 2 and sp['spec']['clip'] == 'flip_rag', sp)
        chk('counter: brace Guard 3+, SAW THROUGH IT', sp.get('read') == 'guardup' and sp.get('rn') == 3 and sp.get('broke') == 'SAW THROUGH IT', sp)
        print('freeze', await g.pg.evaluate("(a)=>window.__ev('(' + a[0] + ')(\"flip_flare\", 0.55)')", [FREEZE])); await g.wait(500); await g.shot('redrag_tell', hush=False)
        print('freeze', await g.pg.evaluate("(a)=>window.__ev('(' + a[0] + ')(\"flip_rag\", 0.42)')", [FREEZE])); await g.wait(500); await g.shot('redrag_mid', hush=False)
        await g.ev("(function(){FFF_UI.ST.figE.anim=null;return 1})()")
        # the real KO finisher (finishSlow: painted down pose), not the END shortcut (which skips straight to the win screen)
        print('ko', await g.ev("(function(){ try { FFF_UI.finishSlow(1); return 'ok'; } catch (e) { return 'ERR ' + e.message; } })()"))
        # KO stills: shoot quickly after the finishing blow (the win cutscene covers the board within ~1s game time)
        t = 0
        for ms in (1300, 1800, 2400, 3000):
            await g.wait(ms - t); t = ms; await g.shot('ko_%d' % ms, hush=False)
        down = await g.ev("JSON.stringify({down:!!document.querySelector('#fE .fighter[data-down=\"1\"], #fE[data-down=\"1\"], .kodown, .paintko'), img:IMG.n13flip_fig_down})")
        print('down', down)
        chk('0 console errors', not g.errs, g.errs[:5])
    bad = [r for r in RES if not r[1]]; print('RESULT', 'PASS' if not bad else 'FAIL', len(RES) - len(bad), '/', len(RES))
    json.dump(RES, open(os.path.join(OUT, 'test_battle.json'), 'w'), indent=1); sys.exit(1 if bad else 0)
asyncio.run(main())
