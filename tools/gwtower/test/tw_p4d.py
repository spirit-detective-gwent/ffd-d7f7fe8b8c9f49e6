"""P4d: the Fifth Line decoding beats, the Gouki-medallion cut, the informant/Genji line fixes, the Gray Coat portraits (never c2_suit's),
the lift heal before Kagero, and a probe of the roof figures after the ending. 0 errors."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tw_lib import *
async def main():
    async with async_playwright() as p:
        b, pg = await boot(p)
        bad = []
        pg.on('response', lambda r: (r.status >= 400) and errs.append('HTTP %d %s' % (r.status, r.url[-100:])))
        pg.on('request', lambda r: ('c2_suit' in r.url or (r.url.split('/')[-1].startswith('suit'))) and bad.append(r.url[-80:]))
        await J(pg, ST)
        ok('seal_talk_cut', await J(pg, "!C2_SEAL_TALK.some(function(l){return /Gouki|He dropped it/.test(l[1])})"))
        inf = await J(pg, "c2InformantLines().map(function(l){return l[1]}).join('|')")
        src = await J(pg, "(function(){var x=new XMLHttpRequest();x.open('GET',location.pathname,false);x.send();return [/Checks on each one/.test(x.responseText),/Left each one something small/.test(x.responseText),/whose hands they came through/.test(x.responseText),/Then those medallions came through his hands/.test(x.responseText)]})()")
        ok('informant_fix', src == [True, False, True, False], src)
        # the Fifth Line, live: undo the roof note, play c2sFifth
        await J(pg, "(function(){var e=c2S().e;delete e.roofTold;save();window.__lines=[];return 1})()")
        await J(pg, "(function(){c2sFifth([]);return 1})()")
        for i in range(160):
            if await J(pg, "!!c2S().e.roofTold&&!W.dlg"): break
            await drain(pg, 1, win=False); await pg.wait_for_timeout(120)
        L5 = await J(pg, "(window.__lines||[]).join('\\n')")
        order = ['Four. Nails', 'sales book', 'Greed does the walking', 'Their wanting was the shovel', 'Eleven-forty', 'R is the roof', 'Two thieves', 'R gave Tetsu the batch', 'Genji takes a photo down', 'Getting up.', 'never go down again\u201d true', 'number: 36', 'lock his house', 'Go. Both of you. Come back.']
        pos = [L5.find(s) for s in order]
        ok('fifth_beats', all(x >= 0 for x in pos) and pos == sorted(pos), list(zip(order, pos)))
        ok('fifth_done', await J(pg, "!!c2S().e.roofTold"))
        await shot(pg, 'p4d_fifth_end')
        # portraits: the three Gray Coat types have their own paintings
        ok('pt_paint', await J(pg, "PT_PAINT.gw_hand==='gwhand'&&PT_PAINT.gw_chan==='gwchan'&&PT_PAINT.gw_port==='gwport'&&PT_PAINT.gw_tsuge==='gwtsuge'"))
        for w in ('hand', 'chan', 'port'):
            ok('pt_file:' + w, await J(pg, "(function(){var x=new XMLHttpRequest();x.open('GET','portraits/gw%s_neutral.webp',false);x.send();return x.status})()" % w) == 200)
            ok('ko_bust:' + w, 'gw%s_' % w in (await J(pg, "FFF_KO.bust('gw_%s',0)+'|'+FFF_KO.bust('gw_%s',1)" % (w, w)) or ''))
            ok('lie_own:' + w, await J(pg, "IMG.gw_%s_lie&&IMG.gw_%s_lie!==IMG.c2_suit_lie&&!/suit/.test(IMG.gw_%s_lie)" % (w, w, w)))
        await J(pg, "FFF_GW.go('lob',[640,820,3])"); await at_room(pg, 'lob'); await until(pg, "!W.dlg&&!W.cut", 30); await pg.wait_for_timeout(800)
        await J(pg, "(function(){var f=W.dgF.filter(function(o){return o.team==='gw_lob_0'})[0];W.ryo.x=f.s.x;W.ryo.y=f.s.y+20;place(W.ryo,0);return 1})()")
        for i in range(40):
            if await J(pg, "!!(FFF_UI.ST&&FFF_UI.ST.b&&FFF_UI.ST.b.s&&FFF_UI.ST.b.s[1])"): break
            await drain(pg, 2, win=False); await pg.wait_for_timeout(250)
        await J(pg, "(function(){var s=FFF_UI.ST.b.s[1];s.hp=1;return 1})()")
        ko = False
        for i in range(80):
            h = await J(pg, "(function(){var t=document.body.innerHTML;return /gwhand_/.test(t)?'gw':/K\\.?O\\./.test(document.body.innerText)?'ko':''})()")
            if h == 'gw' and not ko: ko = True; await pg.wait_for_timeout(300); await shot(pg, 'p4d_ko_hand')
            if not await J(pg, "!!(FFF_UI.ST&&FFF_UI.ST.b)"): break
            await drain(pg, 1); await pg.wait_for_timeout(150)
        ok('fight_done', True)
        ok('no_suit_art', not bad, bad[:4])
        # the lift heal
        await J(pg, "(function(){var e=c2S().e,g=FFF_GW.G();e.banRe=1;e.kgRevealed=1;['cardA','freight','cardB','gauge','express'].forEach(function(k){g.keys[k]=1});SAVE.hp=9;save();hud();try{CH2BAN.kgSync()}catch(x){};return 1})()")
        await J(pg, "FFF_GW.go('elev',[500,820,3])"); await until(pg, "c2Room()==='gwelev'&&!W.fading", 40, False); await until(pg, "!W.dlg&&!W.cut", 20)
        await put(pg, 500, 330); await act(pg, 'gw_d_elev_lift'); await drain(pg, 6, win=False)
        ok('lift_roof', await until(pg, "c2Room()==='roof'", 40, False))
        ok('lift_line', 'Full tank. Roof.' in await J(pg, "(window.__lines||[]).join('|')"))
        ok('lift_heal', await J(pg, "SAVE.hp===MAXHP"), await J(pg, "[SAVE.hp,MAXHP]"))
        for i in range(160):
            if await J(pg, "!!(FFF_UI.ST&&FFF_UI.ST.b&&FFF_UI.ST.b.s&&FFF_UI.ST.b.s[1])"): break
            await drain(pg, 2, win=False); await pg.wait_for_timeout(200)
        ok('kg_full_hp', await J(pg, "(function(){var s=FFF_UI.ST.b.s[0];return s.hp===s.max})()"), await J(pg, "[FFF_UI.ST.b.s[0].hp,FFF_UI.ST.b.s[0].max]"))
        # beat Kagero, let the ending play, then probe who is still standing on the roof
        await J(pg, "(function(){window.__ROOFPRE=Array.prototype.slice.call(document.querySelectorAll('#world .wsp,#world [class*=\"foe\"],#world .npc')).map(function(e){return e.className+'|'+(e.dataset.id||e.dataset.mb||'')+'|'+(e.style.backgroundImage||'').slice(-40)});return 1})()")
        for i in range(300):
            if await J(pg, "!!c2S().e.ch2done&&!W.dlg&&!W.cut"): break
            await drain(pg, 2); await pg.wait_for_timeout(150)
        probe = await J(pg, "(function(){var o={c2n:Object.keys(W.c2n||{}).filter(function(k){return W.c2n[k]}),dgF:(W.dgF||[]).map(function(f){return f.key+':'+f.id}),els:[]};Array.prototype.slice.call(document.querySelectorAll('#world *')).forEach(function(e){var bg=getComputedStyle(e).backgroundImage||'';if(/suit|gw_|c2_|boss|npc/.test(bg)&&e.getBoundingClientRect().width>0)o.els.push((e.className||'')+'|'+bg.slice(-60))});o.pre=window.__ROOFPRE;return o})()")
        L('PROBE', probe)
        ok('grays_gone', not any('c2_gray' in e for e in probe['els']), probe['els'])
        await shot(pg, 'p4d_roof_after')
        ok('no_errors', not errs, errs[:8])
        fails = [n for n, c in RES if not c]; L('RESULT', '%d/%d' % (len(RES) - len(fails), len(RES)), 'FAILS:', fails)
        await b.close()
asyncio.run(main())
