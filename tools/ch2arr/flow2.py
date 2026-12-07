from lib2 import *
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot_hunt(p, port, 3)
        await J(pg, "CH2BAN.popHunt()")
        await tp(pg, 3880, 2700, 3820, 2706)
        await pg.wait_for_timeout(800)
        await J(pg, "CH2BAN.luckyScene()")
        ok_, seen = await play(pg, "!!(FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b)", 300, {'I.ll count': 'f0_pre_fight'}, quiet=True)
        await pg.wait_for_timeout(1200); await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(false)')")
        L('in fight', ok_); 
        await pg.wait_for_timeout(1500)
        await J(pg, "(function(){var b=__ST().b;b.winner=1;b.s[0].hp=0;b.over=true;endMatch();return 1})()") if False else None
        ok_, seen = await play(pg, "!!(c2S().e.hbDone)", 700, {"double. Left": 'f1_double', 'Aoi runs in': 'f2_aoi_stopped', 'Ban walks to Ryo': 'f3', 'walks away into the rain': 'f4_ban_walks', "Ban doesn": 'f5', 'Ryo doesn': 'f6_after', 'Canvas and liniment': 'g1_wake', 'Lesson one': 'g2_lesson', 'There. That': 'g3_lesswin', 'You went down': 'g4_sendoff'}, fights='win', quiet=True)
        L('hbDone', ok_, json.dumps(await st(pg)))
        await pg.wait_for_timeout(3000)
        L('final', json.dumps(await J(pg, "(function(){var S=c2S();return {qa:S.qa,q:S.q,hbDone:S.e.hbDone,les:SAVE.c2les,lesPend:S.e.lesPend,sent:S.e.les_assist_sent}})()")))
        L('events', json.dumps([e for e in (await J(pg, "window.__fev")) if not any(x in e for x in ('cel:loop','c2:tile','tag:near','music','dg:pop','guard:place'))][-60:]))
        L('errs', errs[:5]); await b.close()
asyncio.run(main())
