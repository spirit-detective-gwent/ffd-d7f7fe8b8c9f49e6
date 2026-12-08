from lib2 import *
async def main():
    port = serve(SITE)
    async with async_playwright() as p:
        b, pg = await boot_hunt(p, port, 3)
        await J(pg, "CH2BAN.popHunt()")
        await tp(pg, 3900, 2700, 3860, 2706)
        await pg.wait_for_timeout(800); await sh(pg, 'loss0_before')
        L('state', json.dumps(await st(pg)))
        await J(pg, "CH2BAN.after('ban1', false)")
        ok_, seen = await play(pg, "c2Room()==='gym'&&!W.dlg&&!W.cut", 500, {"double. Left": 'loss1_double', 'Aoi runs in': 'loss2_aoi_stopped', 'Ban walks to Ryo': 'loss3', 'walks away into the rain': 'loss4_ban_walks', "Ban doesn": 'loss5', 'Ryo doesn': 'loss6_after', 'Black. The gym radio': 'gym1_wake', 'Canvas and liniment': 'gym1_wake'}, wait=300)
        L('stop', ok_, json.dumps(await st(pg)))
        await sh(pg, 'gym_after')
        L('events', json.dumps([e for e in (await J(pg, "window.__fev")) if not any(x in e for x in ('cel:loop','c2:tile','tag:near','music','dg:pop','guard:place'))][-70:]))
        L('final', json.dumps(await J(pg, "(function(){var S=c2S();return {qa:S.qa,q:S.q,hbDone:S.e.hbDone,les:SAVE.c2les,lesPend:S.e.lesPend,sent:S.e.les_assist_sent}})()")))
        L('errs', errs[:5]); await b.close()
asyncio.run(main())
