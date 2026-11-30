#!/workspace/pwenv/bin/python3
"""GGD-167 walk-it-like-Erik (Ch2): buy-free seeds in hand -> tap pots to plant -> tap a planted pot (hint)
-> finish a Nails job (real FFF_NQ.qClose) -> back at the clinic the pots have bloomed -> tap one to pick
-> walk over waterfront ginger to pick it -> two street takeovers (sting events) -> ginger half back
-> reload the page -> state persisted.  usage: walk_herbgrow.py <tree> <outdir>
"""
import asyncio, sys, json, functools, http.server, socketserver, threading
from pathlib import Path
from playwright.async_api import async_playwright
root = Path(sys.argv[1]).resolve(); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(Path(__file__).resolve().parent))
_av = sys.argv[:]; sys.argv = [_av[0], str(root)]
import os; os.environ.setdefault('OUT', str(OUT))
import test_herbgrow as T
sys.argv = _av
T.root = root
RES = {}
def note(k, v): RES[k] = v; print(k, json.dumps(v, default=str)[:300], flush=True)

SETUP = """(function(){
  SAVE.chapter=2; SAVE.ch1=1; SAVE.craft=SAVE.craft||{};
  SAVE.herbs=SAVE.herbs||{}; SAVE.herbs.seed=3; SAVE.herbs.gseed=0;
  var S=c2S(); S.e=S.e||{}; S.q=S.q||{};
  S.e.genji=1; S.e.sumire=1; S.e.herbBrief=1; S.e.gardenIntro=1; S.e.informant=1; S.e.c2sRep=1; S.e.roam=1; S.e.called=1; S.e.c2lMap=1;
  S.e.run_fac='arc'; S.e.n13corner=1; S.e.n13w1=1;
  S.q.cq2_arrive=9; S.q.cq2_hq=9; S.q.cq2_scout=9; S.q.cq2_n_meet=9; S.q.cq2_n_tin=9; S.q.cq2_n_look=9; S.q.cq2_nq_west=9;
  S.q.cq2_nq_cold=1; S.qa='cq2_nq_cold'; SAVE.qa='cq2_nq_cold';
  var C=c2Cyc(); C.pots={}; C.hb={}; C.hbTake=0; C.hbHalf=0; C.hbTook={};
  try{ FFF_S2GARDEN.introDone && 0; }catch(e){}
  try{ if(typeof c2QSync==='function') c2QSync(); }catch(e){}
  save(); return {seed:SAVE.herbs.seed};
})()"""
POTS = """(function(){var C=c2Cyc();return (FFF_S2GARDEN.G.POTS||[]).slice(0,9).map(function(p){return (C.pots[p.id]||{}).st||'empty'})})()"""

async def tap_el(pg, sel):
    for _ in range(40):  # like a player: wait for the current plant/pick animation to finish
        if await T.ev(pg, "!(W.busy||W.dlg||W.cut||(W.ryo&&W.ryo.act))"): break
        await pg.wait_for_timeout(150)
    bb = await pg.evaluate("(s)=>{var e=document.querySelector(s);if(!e)return null;var r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width,r.height]}", sel)
    if bb: await pg.touchscreen.tap(bb[0], bb[1])
    return bb

async def main():
    s = T.serve(); port = s.server_address[1]
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
        await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3500)
        await T.boot_ch2(pg)
        note('setup', await T.ev(pg, SETUP))
        await T.go_room(pg, 'clinic')
        await T.ev(pg, "FFF_S2GARDEN.pop(); W.ryo.x=298; W.ryo.y=430; place(W.ryo,0); W.dlg=false; W.busy=false; 1")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path=str(OUT / '01_clinic_seeds_in_hand.png'))
        for gp in ('gp1', 'gp2', 'gp3'):
            for _ in range(2):
                bb = await tap_el(pg, f'i.g50pot[data-gp="{gp}"]')
                await pg.wait_for_timeout(2200)
                await T.skipall(pg, 3)
                st = await T.ev(pg, f"(c2Cyc().pots['{gp}']||{{}}).st")
                if st == 'planted': break
        note('after_plant', {'pots': await T.ev(pg, POTS), 'seed': await T.ev(pg, 'SAVE.herbs.seed')})
        await pg.screenshot(path=str(OUT / '02_planted.png'))
        await pg.evaluate("()=>{window.__tt=[];var f=document.getElementById('wtoast');new MutationObserver(function(){window.__tt.push(f.textContent)}).observe(f,{childList:true,characterData:true,subtree:true})}")
        pre = await T.ev(pg, "(function(){window.__evs=[];if(!FFF_UI.__w){var u=FFF_UI.ev;FFF_UI.ev=function(k){window.__evs.push(k);return u.apply(this,arguments)};FFF_UI.__w=1}return {busy:W.busy,dlg:W.dlg,cut:W.cut,skipT:FFF_S2GARDEN.G.skipT,now:performance.now(),act:!!(W.ryo.act)}})()")
        await tap_el(pg, 'i.g50pot[data-gp="gp1"]')
        await pg.wait_for_timeout(200)
        note('tend_dbg', {'pre': pre, 'evs': await T.ev(pg, "window.__evs.slice(-8)")})
        for _ in range(12):
            await pg.wait_for_timeout(250)
            if 'tending' in (await pg.evaluate("((document.getElementById('wtoast')||{}).textContent||'')+((document.getElementById('wcomment')||{}).textContent||'')")): break
        note('tend_hint', {'toast': await pg.evaluate("(document.getElementById('wtoast')||{}).textContent||''"), 'bubble': await pg.evaluate("(document.getElementById('wcomment')||{}).textContent||''")})
        await pg.screenshot(path=str(OUT / '03_tap_planted_hint.png'))
        # finish the active Nails job through its real close path
        await T.go_room(pg, 'town')
        note('job', await T.ev(pg, "(function(){var c0=c2Cyc().cyc|0; FFF_NQ.qClose('cold'); return {dCyc:(c2Cyc().cyc|0)-c0, q:c2S().q.cq2_nq_cold}})()"))
        await pg.wait_for_timeout(1500); await T.skipall(pg, 6); await T.ev(pg, T.HUSH)
        await T.go_room(pg, 'clinic')
        await T.ev(pg, "W.ryo.x=298; W.ryo.y=430; place(W.ryo,0); 1"); await pg.wait_for_timeout(600)
        note('after_job_pots', await T.ev(pg, POTS))
        await pg.screenshot(path=str(OUT / '04_after_nails_job_bloomed.png'))
        leaf0 = await T.ev(pg, 'SAVE.herbs.leaf|0')
        for _ in range(2):
            await tap_el(pg, 'i.g50pot[data-gp="gp1"]'); await pg.wait_for_timeout(2200); await T.skipall(pg, 3)
            if (await T.ev(pg, "(c2Cyc().pots.gp1||{}).st")) != 'bloomed': break
        note('pick', {'gp1': await T.ev(pg, "(c2Cyc().pots.gp1||{}).st"), 'leaf': [leaf0, await T.ev(pg, 'SAVE.herbs.leaf|0')]})
        await pg.screenshot(path=str(OUT / '05_picked_leaf.png'))
        # waterfront ginger: walk over all the sprigs
        await T.go_room(pg, 'town')
        n0 = await T.ev(pg, "(W.g5h||[]).length")
        for _ in range(12):
            o = await T.ev(pg, "(function(){var o=(W.g5h||[])[0]; if(!o) return null; W.ryo.x=o.x; W.ryo.y=o.y+60; place(W.ryo,0); return [o.x,o.y]})()")
            if not o: break
            await pg.wait_for_timeout(300)
            el = await pg.evaluate("()=>{var o=(W.g5h||[])[0]; if(!o||!o.el) return null; var r=o.el.getBoundingClientRect(); return [r.x+r.width/2,r.y+r.height/2]}") if False else None
            await T.ev(pg, "(function(){var o=(W.g5h||[])[0]; if(o){ walkTo(o.x,o.y,true,false); } return 1})()")
            await pg.wait_for_timeout(1600)
        note('ginger_pick', {'before': n0, 'after': await T.ev(pg, "(W.g5h||[]).length"), 'ginger': await T.ev(pg, 'SAVE.herbs.ginger|0')})
        await T.ev(pg, T.HUSH)
        await T.ev(pg, "W.ryo.x=560; W.ryo.y=3620; place(W.ryo,0); 1"); await pg.wait_for_timeout(500)
        await pg.screenshot(path=str(OUT / '06_ginger_all_picked.png'))
        # two street takeovers (the game's own sting events)
        await T.ev(pg, "ev('world:nq:sting:west'); 1"); await pg.wait_for_timeout(300)
        n1 = await T.ev(pg, "(W.g5h||[]).length")
        await T.ev(pg, "ev('world:nq:sting:hotel'); 1"); await pg.wait_for_timeout(500); await T.ev(pg, T.HUSH)
        note('streets', {'after1': n1, 'after2': await T.ev(pg, "(W.g5h||[]).length"), 'take': await T.ev(pg, 'c2Cyc().hbTake|0')})
        await T.ev(pg, "(function(){var o=(W.g5h||[])[0]; if(o){W.ryo.x=o.x; W.ryo.y=o.y+70; place(W.ryo,0);} return 1})()")
        await pg.wait_for_timeout(600)
        await pg.screenshot(path=str(OUT / '07_ginger_back_after_two_streets.png'))
        # reload
        await pg.reload(); await pg.wait_for_timeout(3500)
        saved = await pg.evaluate("""()=>{var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);var v=localStorage.getItem(k)||'';if(v.indexOf('pots')>=0)o[k]=v.length}return o}""")
        await pg.touchscreen.tap(195, 420); await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(2500); await T.skipall(pg)
        await T.ev(pg, T.HUSH)
        rl = await T.ev(pg, "(function(){var C=c2Cyc();return {ch:SAVE.chapter, room:c2Room&&c2Room(), pots:(FFF_S2GARDEN.G.POTS||[]).slice(0,9).map(function(p){return (C.pots[p.id]||{}).st||'empty'}), hb:Object.keys(C.hb||{}).length, take:C.hbTake|0, leaf:SAVE.herbs.leaf|0, ginger:SAVE.herbs.ginger|0, nq:c2S().q.cq2_nq_cold}})()")
        note('reload', {'keys': saved, 'state': rl})
        await T.go_room(pg, 'clinic'); await T.ev(pg, "FFF_S2GARDEN.pop(); W.ryo.x=298; W.ryo.y=430; place(W.ryo,0); 1"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=str(OUT / '08_after_reload_clinic.png'))
        note('errors', errs[:5])
        await b.close()
    s.shutdown()
    (OUT / 'walk.json').write_text(json.dumps(RES, indent=1, default=str))
asyncio.run(main())
