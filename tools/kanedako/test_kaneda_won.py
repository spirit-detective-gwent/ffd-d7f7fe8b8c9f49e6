#!/workspace/pwenv/bin/python3
"""GGD-155: Kaneda's defeat line ("…Boss carried this whole alley…") must follow Kaneda's own defeat in the bathhouse
trophy corridor (sentoK), never his Hustler's. Real fights through FFF_HPC posts (front approach and a back ambush),
KO via a played card, Continue on the result, then read the world dialogue that follows.
usage: test_kaneda_won.py <tree> [shots_dir]"""
import sys, asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright
sys.path.insert(0, str(Path(__file__).resolve().parent))
import kolib as S
S.ROOT = Path(sys.argv[1]).resolve()
SHOTS = Path(sys.argv[2]) if len(sys.argv) > 2 else None
if SHOTS: SHOTS.mkdir(parents=True, exist_ok=True)
R = []
def ok(n, c, d=''):
    R.append((n, bool(c))); print(('PASS ' if c else 'FAIL ') + n + ('' if c else '  ' + json.dumps(d, default=str)[:600]), flush=True)
DLG = """()=>{var d=document.getElementById('wdlg');return d&&d.classList.contains('on')?(d.innerText||'').replace(/[\\u2060]/g,'').replace(/\\s+/g,' ').slice(0,200):''}"""
KLINE = 'Boss carried this whole alley'
async def one(p, order, how, tag):
    b, pg, errs = await S.boot(p, True)
    # a player in Goda's upstairs corridor has long since seen the one-time first-win banter (SAVE.sc.why)
    await S.ev(pg, "(function(){SAVE.sc=SAVE.sc||{};SAVE.sc.why=1;try{save()}catch(e){};try{c2Enter('sentoK')}catch(e){} return 1})()"); await pg.wait_for_timeout(2000); await S.skipall(pg, 4)
    out = {}
    for key in order:
        await S.ev(pg, "W.dlg=false;W.busy=false;W.cut=false;W.dgFight=null;W.ambOn=0;W.ambT=0;1")
        if how == 'back' and key == 'nq_k_1':
            r = await S.ev(pg, "(function(){var f=(FFF_HPC.posts||[]).find(function(f){return f.key==='%s'}); if(!f) return 'nopost'; var a=f.face||0; W.ryo.x=f.s.x-Math.cos(a)*50; W.ryo.y=f.s.y-Math.sin(a)*50; place(W.ryo,0); FFF_HPC.backHit(f); return f.id})()" % key)
        else:
            r = await S.ev(pg, "(function(){var f=(FFF_HPC.posts||[]).find(function(f){return f.key==='%s'}); if(!f) return 'nopost'; W.ryo.x=f.s.x; W.ryo.y=f.s.y+120; place(W.ryo,0); FFF_HPC.goFront(f); return f.id})()" % key)
        i0 = await S.mark(pg)
        if not await S.to_play(pg, 25000): out[key] = {'err': 'no fight', 'r': r}; continue
        await S.ev(pg, "(function(){var b=FFF_UI.ST.b;(b.grp||[]).forEach(function(s){if(s!==b.s[1])s.hp=0});return 1})()")
        await S.ev(pg, S.PLAY + "(%s)" % json.dumps({'hp': 2, 'v': 8}))
        for _ in range(180):
            await pg.wait_for_timeout(150)
            c = await pg.evaluate("()=>{var b=document.querySelector('#smRes.on .smr-go');if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
            if c: await pg.wait_for_timeout(300); await pg.touchscreen.tap(*c); break
        lines = []; shot = False
        for _ in range(70):
            await pg.wait_for_timeout(200)
            t = await pg.evaluate(DLG)
            if t:
                if SHOTS and not shot and ('Kaneda' in t or 'Aoi' in t or 'Ryo' in t) and t.count('.') >= 1:
                    await pg.wait_for_timeout(500); await pg.screenshot(path=str(SHOTS / f'{tag}_after_{key}.png')); shot = True; t = await pg.evaluate(DLG)
                if not lines or lines[-1] != t: lines.append(t)
                await pg.touchscreen.tap(195, 700)
            elif lines and _ > 40: break
        if SHOTS and not shot: await pg.screenshot(path=str(SHOTS / f'{tag}_after_{key}.png'))  # back on the map, nobody talking
        evs = [x for x in S.names(await S.since(pg, i0)) if 'kwon' in x or 'won:nq' in x or 'hpc:fight' in x or 'vc:leave' in x]
        out[key] = {'id': r, 'lines': lines, 'kaneda_line': any(KLINE in x for x in lines), 'evs': evs}
    out['flags'] = await S.ev(pg, "(function(){var s=c2S();return [s.f.nq_k_0,s.f.nq_k_1,(s.e.nqW||{}).kWon||0]})()")
    out['errs'] = errs
    await b.close()
    return out
async def main():
    s = S.serve(); S.PORT = s.server_address[1]
    async with async_playwright() as p:
        a = await one(p, ['nq_k_1', 'nq_k_0'], 'front', 'A_kaneda_first')
        ok('A Kaneda first: his defeat line plays right after HIS fight', a.get('nq_k_1', {}).get('kaneda_line'), a.get('nq_k_1'))
        ok('A Kaneda first: the Hustler\u2019s defeat does NOT replay Kaneda\u2019s line', a.get('nq_k_0', {}).get('lines') is not None and not a['nq_k_0']['kaneda_line'], a.get('nq_k_0'))
        bb = await one(p, ['nq_k_0', 'nq_k_1'], 'front', 'B_hustler_first')
        ok('B Hustler first: no Kaneda defeat line after the Hustler', bb.get('nq_k_0', {}).get('lines') is not None and not bb['nq_k_0']['kaneda_line'], bb.get('nq_k_0'))
        ok('B Hustler first: Kaneda\u2019s line plays after Kaneda, exactly once', bb.get('nq_k_1', {}).get('kaneda_line') and sum(KLINE in x for x in bb['nq_k_1']['lines']) == 1, bb.get('nq_k_1'))
        c = await one(p, ['nq_k_1', 'nq_k_0'], 'back', 'C_kaneda_ambushed')
        ok('C back-ambush on Kaneda: his line still follows his own defeat', c.get('nq_k_1', {}).get('kaneda_line'), c.get('nq_k_1'))
        ok('C then the Hustler: no Kaneda line', c.get('nq_k_0', {}).get('lines') is not None and not c['nq_k_0']['kaneda_line'], c.get('nq_k_0'))
        ok('both corridor keys end down in every order', all(x.get('flags', [0, 0])[:2] == [1, 1] for x in (a, bb, c)), [x.get('flags') for x in (a, bb, c)])
        ok('no page errors', not (a['errs'] or bb['errs'] or c['errs']), [a['errs'], bb['errs'], c['errs']])
    s.shutdown()
    f = [x for x in R if not x[1]]; print('---'); print('%d/%d passed' % (len(R) - len(f), len(R))); sys.exit(1 if f else 0)
asyncio.run(main())
