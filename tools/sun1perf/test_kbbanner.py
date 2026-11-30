#!/workspace/pwenv/bin/python3
"""sun1-perf banner fix: a Kitsune BOY match ended while the FIGHT! call-out is up shows 'YOU WIN!' without FIGHT! under it.
usage: test_kbbanner.py ROOT [SHOTDIR] -> PASS/FAIL (on a build without G.banner, e.g. live, it only takes the screenshot)"""
import asyncio, sys, os, types
ROOT = sys.argv[1]; SH = sys.argv[2] if len(sys.argv) > 2 else '/tmp/kbbanner'; os.makedirs(SH, exist_ok=True); HERE = os.path.dirname(os.path.abspath(__file__))
TAG = os.path.basename(ROOT.rstrip('/'))
sys.argv = [sys.argv[0], ROOT, '/workspace/fff-testenv/live', '/tmp/_kbb.json']
K = types.ModuleType('K'); exec(compile(open(os.path.join(HERE, '..', 'sun1int', 'perf_kb_arc.py')).read().replace('asyncio.run(main())', ''), 'perf_kb_arc.py', 'exec'), K.__dict__)
from playwright.async_api import async_playwright
RES = []
def ok(n, c, x=''): RES.append(bool(c)); print(('PASS ' if c else 'FAIL ') + n + ((' :: ' + str(x)[:300]) if x else ''), flush=True)
async def main():
    async with async_playwright() as p:
        b, ctx, pg = await K.open_game(p, ROOT, mobile=True, dsf=2)
        await pg.wait_for_timeout(1500); await K.J(pg, "FFF_HH.practice();1")
        for _ in range(120):
            if await K.J(pg, "FFF_HH.cur()&&FFF_HH.cur().st()") == 'play': break
            await pg.wait_for_timeout(100)
        has = await K.J(pg, "!!(FFF_HH.cur().G&&FFF_HH.cur().G.banner)")
        if has:
            for _ in range(100):
                if await K.J(pg, "FFF_HH.cur().G.banner()") == 'FIGHT!': break
                await pg.wait_for_timeout(30)
            up = await K.J(pg, "FFF_HH.cur().G.banner()")
        else:
            await pg.wait_for_timeout(1150); up = '(no banner API)'
        await K.J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(700)
        await pg.screenshot(path=os.path.join(SH, 'kb_early_end_%s.png' % TAG))
        if has:
            after = await K.J(pg, "FFF_HH.cur().G.banner()"); st = await K.J(pg, "FFF_HH.cur().st()")
            ok('FIGHT! was up when the match was ended', up == 'FIGHT!', up)
            ok('result screen shows no FIGHT! call-out under YOU WIN!', st == 'result' and after == '', (st, after))
        else: print('screenshot only', TAG, up)
        await b.close()
    print('%d/%d passed' % (sum(RES), len(RES))); sys.exit(0 if all(RES) else 1)
asyncio.run(main())
