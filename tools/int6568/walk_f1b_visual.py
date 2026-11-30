#!/workspace/pwenv/bin/python3
"""sun1 GGD-173 part 1 (visual restores) test + walk-it-like-Erik, Ch2 Punk route:
 wagashi front (carved kanban 和菓子/CHIYO + one plum noren), Kaji at the quay (tap 'Flank' -> his fight opens, no freeze),
 Sada on the approach (tap 'Approach' -> fight), Izakaya Tanuki (7 regulars at the bar, tap one -> he talks).
usage: walk_f1b_visual.py <tree> <shots_dir>"""
import sys, asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kolib as S
S.ROOT = Path(sys.argv[1]).resolve(); OUT = Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
R = []
def ok(n, c, d=''):
    R.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n + ('' if c else '  ' + json.dumps(d, default=str)[:500]), flush=True)
PUNK = """(function(p){var E=c2S().e; E.run_fac='arc'; E.seal_sento=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path=p; SAVE.bond.lock=1; SAVE.sc=SAVE.sc||{}; SAVE.sc.why=1;
  var s=c2S(); ['cq2_s2_runs'].forEach(function(q){s.q[q]=9}); try{c2QSync();save()}catch(e){} return {path:(typeof c2Path==='function')?c2Path():null}})"""
HUSH = "(function(){W.dlg=false;W.busy=false;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"
async def talk_through(pg, n=30):
    for _ in range(n):
        st = await S.ev(pg, "(function(){var d=document.getElementById('wdlg');return {dlg:!!(d&&d.classList.contains('on')), ph:FFF_UI.ST.phase, ig:!!FFF_UI.ST.inGame}})()")
        if st and (st.get('ig') or st.get('ph') == 'play'): return st
        if st and st.get('dlg'): await pg.touchscreen.tap(195, 700)
        await pg.wait_for_timeout(300)
    return await S.ev(pg, "(function(){return {ph:FFF_UI.ST.phase, ig:!!FFF_UI.ST.inGame, won:!!W.on}})()")
async def lieutenant(p, tag, quest_mod, spot, at, lt):
    b, pg, errs = await S.boot(p, True)
    await S.ev(pg, PUNK + "('strategic')")
    if quest_mod == 'FFF_S2P4': await S.ev(pg, "(function(){c2S().q.cq2_s2_boat=9;return 1})()")
    await S.ev(pg, f"(function(){{ {quest_mod}.qOpen(); return 1 }})()")
    await S.ev(pg, "c2Enter('town'); 1"); await pg.wait_for_timeout(1200); await S.ev(pg, HUSH)
    await S.ev(pg, f"(function(){{ W.ryo.x={at[0]}; W.ryo.y={at[1]}; place(W.ryo,0); return 1 }})()"); await pg.wait_for_timeout(600)
    await pg.screenshot(path=str(OUT / f'{tag}_0_at_spot.png'))
    i0 = await S.mark(pg)
    await S.ev(pg, f"(function(){{ c2ActC('town','{spot}'); return 1 }})()")   # the same call a tap on the '{spot}' spot makes
    await pg.wait_for_timeout(800); await pg.screenshot(path=str(OUT / f'{tag}_0b_line.png'))
    await S.skipall(pg, 12); played = await S.to_play(pg, 20000)
    await pg.wait_for_timeout(800)
    info = await S.ev(pg, "(function(){var b=FFF_UI.ST.b; return {ph:FFF_UI.ST.phase, ig:!!FFF_UI.ST.inGame, foes:b&&b.s?b.s.slice(1).map(function(x){return [x.id||x.ch||x.key, x.name||x.n||((ENGINE.chars()[x.id||x.ch]||{}).name)]}):null, keys:b&&b.s&&b.s[1]?Object.keys(b.s[1]).slice(0,30):null}})()")
    info['played'] = played
    info['stuck'] = await S.ev(pg, "(function(){return {busy:!!W.busy, dlg:!!W.dlg, cut:!!W.cut, lock:!!(W.lock||W.lk||W.inLock), ph:FFF_UI.ST.phase}})()")
    x0 = await S.ev(pg, "[W.ryo.x,W.ryo.y]"); await S.ev(pg, "root.FFF_STICK_V=[-1,0];1"); await pg.wait_for_timeout(1200); await S.ev(pg, "root.FFF_STICK_V=null;1")
    x1 = await S.ev(pg, "[W.ryo.x,W.ryo.y]"); info['moved'] = [x0, x1]
    print('  ', tag, json.dumps(info)[:600], flush=True)
    evs = [x for x in S.names(await S.since(pg, i0)) if 'err' in x or 'ltfoe' in x]
    await pg.screenshot(path=str(OUT / f'{tag}_1_fight.png'))
    ok(f'{lt}: tapping the spot opens the fight (battle board up, no frozen world)', info and info.get('played') and info.get('foes'), [info, evs, errs[:2]])
    ok(f'{lt}: he is in the fight under his own name', info and info.get('foes') and any(lt in json.dumps(f) for f in info['foes']), info)
    ok(f'{lt}: no page errors', not errs, errs[:3])
    await b.close()
async def main():
    s = S.serve(); S.PORT = s.server_address[1]
    async with async_playwright() as p:
        # 1. wagashi front
        b, pg, errs = await S.boot(p, True)
        await S.ev(pg, "c2Enter('town'); 1"); await pg.wait_for_timeout(1200); await S.ev(pg, HUSH)
        at = await S.ev(pg, "(function(){var d=(root.FFF_S2&&FFF_S2.WAGA_DOOR)||null; return d?d.at:null})()") or [3080, 2640]
        await S.ev(pg, f"(function(){{ W.ryo.x={at[0]}; W.ryo.y={at[1] + 40}; place(W.ryo,0); return 1 }})()"); await pg.wait_for_timeout(900)
        await pg.screenshot(path=str(OUT / 'waga_front.png'))
        art = await S.ev(pg, """(function(){var c=document.createElement('canvas');c.width=400;c.height=140;var g=c.getContext('2d');var s=FFF_S2P&&FFF_S2P.paintWagaFront?1:0;return s})()""")
        src = (S.ROOT / 'index.html').read_text(encoding='utf-8')
        ok('wagashi front: small carved kanban (和菓子 + CHIYO), not the wide cream CHIYO WAGASHI board', "a small carved wooden kanban" in src and "txt(g, 'CHIYO', 240, 39" in src, '')
        ok('wagashi front: one deep plum noren with a white hem', "one deep plum noren" in src and 'white hem line' in src, '')
        await b.close()
        # 2/3. Kaji, Sada
        await lieutenant(p, 'kaji', 'FFF_S2P3', 's2_qy', (4800, 3880), 'Kaji')
        await lieutenant(p, 'sada', 'FFF_S2P4', 's2_ap', (4250, 3880), 'Sada')
        # 4. Izakaya Tanuki
        b, pg, errs = await S.boot(p, True)
        await S.ev(pg, PUNK + "('balanced')")
        await S.ev(pg, "(function(){var s=c2S(); ['cq2_s2_boat','cq2_s2_gar','cq2_s2_depot'].forEach(function(q){s.q[q]=9}); try{c2QSync();save()}catch(e){} return root.FFF_S2P6&&FFF_S2P6.p6Enter()})()")
        await S.ev(pg, "c2Enter('izak'); 1"); await pg.wait_for_timeout(1800); await S.skipall(pg, 4)
        for _ in range(10):
            if not await pg.evaluate("()=>{var d=document.getElementById('wdlg');return !!(d&&d.classList.contains('on'))}"): break
            await pg.touchscreen.tap(195, 700); await pg.wait_for_timeout(400)
        await S.ev(pg, HUSH)
        await S.ev(pg, "(function(){ W.ryo.x=640; W.ryo.y=620; place(W.ryo,0); return 1 })()"); await pg.wait_for_timeout(1200)
        cast = await S.ev(pg, "(function(){var c=(root.FFF_S2P6&&FFF_S2P6.I_CAST)||{}; return {room:c2Room(), ponta:!!c.p, pat:Object.keys(c.pat||{}), dom:document.querySelectorAll('.wsp[data-who^=izp_]').length}})()")
        await pg.screenshot(path=str(OUT / 'izak_0_room.png'))
        ok('Izakaya Tanuki: Ponta plus 7 regulars at the bar and corners', cast and cast.get('room') == 'izak' and len(cast.get('pat') or []) == 7, cast)
        # tap the old regular on his stool
        await S.ev(pg, "(function(){var d=FFF_S2P6.IZ_PAT.find(function(q){return q.id==='izp_old'}); W.ryo.x=d.at[0]; W.ryo.y=d.at[1]; place(W.ryo,0); return 1})()"); await pg.wait_for_timeout(1200)
        await pg.screenshot(path=str(OUT / 'izak_0c_by_old.png'))
        bb = await S.ev(pg, "(function(){var sp=FFF_S2P6.I_CAST.pat.izp_old; if(!sp||!sp.el)return null; var r=sp.el.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height*0.45]})()")
        said = ''
        if isinstance(bb, list):
            await pg.touchscreen.tap(*bb)
            for _ in range(30):
                await pg.wait_for_timeout(250)
                said = await pg.evaluate("()=>document.body.innerText")
                if 'Thirty years' in said: break
            await pg.wait_for_timeout(600); await pg.screenshot(path=str(OUT / 'izak_1_tap_regular.png'))
        ok('Izakaya Tanuki: tapping a regular, he talks ("Thirty years on this stool…")', 'Thirty years' in said, {'bb': bb, 'said': said[:120]})
        ok('Izakaya: no page errors', not errs, errs[:3])
        await b.close()
    s.shutdown()
    f = [x for x in R if not x[1]]; print('---'); print('%d/%d passed' % (len(R) - len(f), len(R))); sys.exit(1 if f else 0)
asyncio.run(main())
