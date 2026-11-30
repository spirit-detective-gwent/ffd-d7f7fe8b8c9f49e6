"""sun1-challines (Erik t998u): every Ch1 Kitsune BOY challenger says one line of their own right after the match, before the Ryo / Aoi talk.
All six x (Ryo won, Ryo lost) x (first match, rematch). Screenshots of each line's bubble.
Usage: /workspace/pwenv/bin/python3 test_challines.py [ROOT] [SHOTS]"""
import asyncio, json, re, sys
from pathlib import Path
sys.path.insert(0, '/workspace/fff-testenv/ext/handheld/hhtools')
from h import *
from srv import serve
from playwright.async_api import async_playwright

ROOT = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parents[2])
SHOTS = Path(sys.argv[2] if len(sys.argv) > 2 else '/workspace/sun1/shots/chal_lines'); SHOTS.mkdir(parents=True, exist_ok=True)
SAVE0 = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
IDS = ['sota', 'rin', 'kaito', 'haru', 'yuto', 'glitch']
HOME = {'sota': 'hstaff', 'rin': 'c1a', 'haru': 'c1b', 'kaito': 'cmus', 'yuto': 'train', 'glitch': 'sf_showers'}
R = []
def ok(name, cond, info=''):
    R.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  ' + str(info)[:400]), flush=True)
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception: return r
WJ = '\u2060\u200b\u200c\u200d\ufeff'
def clean(t): return ''.join(ch for ch in (t or '') if ch not in WJ).lstrip('\u25b8').strip()
def norm(t): return re.sub(r'\s+', ' ', clean(t))
DLG = """JSON.stringify((function(){var d=document.getElementById('wdlg');return {on:!!(d&&/\\bon\\b/.test(d.className)),t:d?d.textContent:'',
  pt:!!(d&&[...d.querySelectorAll('img,[style*="background-image"]')].some(function(e){return e.offsetParent!==null}))};})())"""
async def dlg(pg):
    d = await J(pg, DLG); d['t'] = norm(d.get('t')); return d
async def tap(pg):
    await J(pg, """(function(){var d=document.getElementById('wdlg');if(!d)return 0;var b=[...d.querySelectorAll('button')].filter(function(e){return e.offsetParent!==null&&/^(Next|Continue|OK|Close|\\u203a|\\u25b6)/i.test(e.textContent.replace(/[\\u2060\\u200b-\\u200d\\ufeff]/g,'').trim())})[0];if(b){b.click();return 1}d.click();return 1})()""")
STATE = """(function(){ SAVE.ch1=0; SAVE.gouki=0; SAVE.ngp=0; var wc=document.getElementById('wchap'); if(wc) wc.remove(); SAVE.chapter=1; SAVE.int=null; SAVE.dgRf=null; SAVE.mb=SAVE.mb||{};
  ['mb_lib','mb_art','mb_cafe','mb_field'].forEach(function(k){SAVE.mb[k]=1;});
  SAVE.hh={own:1,tip:1,key:1,taught:1,ann:1,sel:'ryo',unl:{ryo:1,aoi:1}}; save(); return 1; })()"""
async def run_after(pg, cid, won, first, nbeat=0, tag=None):
    beat = [k for k in ['sota', 'rin', 'kaito', 'haru', 'yuto'] if k != cid][:nbeat]
    await J(pg, HUSH)
    await J(pg, """(function(){var h=FFF_HH.S();h.beat={};h.bn=[];%s if(!%s||%s)h.beat['%s']=1;h.hint=null;h.gl=h.gl||{};h.gl.conf=0;h.gl.loss=0;save();
      W.dlg=true;FFF_HH.afterWin('%s',%s,%s);return 1})()""" % (''.join("h.beat['%s']=1;" % k for k in beat), 'true' if first else 'false', 'true' if (won and first) else 'false', cid, cid, 'true' if won else 'false', 'true' if first else 'false'))
    seen = []; first_pt = None
    for i in range(30):
        await pg.wait_for_timeout(420)
        d = await dlg(pg)
        for _ in range(40):  # let the typewriter finish: the closing quote is on screen
            if not d['on'] or re.search(r'\u201d(Next|Auto|$)', d['t']): break
            await pg.wait_for_timeout(200); d = await dlg(pg)
        if not d['on']: break
        if not seen or seen[-1] != d['t']:
            seen.append(d['t'])
            if len(seen) == 1:
                first_pt = d['pt']
                if tag: await pg.wait_for_timeout(300); await pg.screenshot(path=str(SHOTS / tag))
        await tap(pg)
    await J(pg, HUSH); await J(pg, "try{var g=document.getElementById('gfind');if(g)g.remove()}catch(e){};1")
    return seen, first_pt

async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await J(pg, STATE); await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await ev(pg, "clearRoam();W.spawnT=1e12;var wc=document.getElementById('wchap'); if(wc) wc.remove();1"); await pg.wait_for_timeout(300); await ev(pg, HUSH)
        L = await J(pg, "JSON.stringify(FFF_HH.C1L)")
        CHN = await J(pg, "JSON.stringify((function(){var o={};['sota','rin','kaito','haru','yuto','glitch'].forEach(function(k){o[k]=[FFF_HH.CH[k].npc,FFF_HH.CH[k].n]});return o})())")
        ok('static: all six have exactly one loss + one win line', sorted(L) == sorted(IDS) and all(set(L[k]) == {'loss', 'win'} and all(isinstance(L[k][x], str) and L[k][x] for x in L[k]) for k in IDS), L)
        wc = {k: [len(L[k][x].split()) for x in ('loss', 'win')] for k in IDS}
        ok('static: every line is one short bubble (<= 20 words, <= 110 chars)', all(max(v) <= 20 for v in wc.values()) and all(len(L[k][x]) <= 110 for k in IDS for x in L[k]), wc)
        ok('static: no markup in the lines', not any(re.search(r'[<>{}]', L[k][x]) for k in IDS for x in L[k]))
        c2 = await J(pg, "JSON.stringify([FFF_HH.c1Line('mayu',true),FFF_HH.c1Line('emi',false),FFF_HH.c1Line('nobody',true)])")
        ok('Ch2 town customers / unknown ids get no Ch1 line (their own first/rem/loss stay)', c2 == [None, None, None], c2)
        for cid in IDS:
            await J(pg, "if(W.inside)intExit(true);1"); await pg.wait_for_timeout(400)
            rid = HOME[cid]
            fn = {'sf_': "fldGo('%s')"}.get(rid[:3])
            await J(pg, ((fn % rid[3:]) if fn else "intGo('%s')" % rid) + ";1"); await pg.wait_for_timeout(1300); await ev(pg, HUSH)
            for won, first in ((True, True), (False, True), (True, False), (False, False)):
                kind = ('loss' if won else 'win')
                tag = '%s_%s_%s.png' % (cid, 'ryo_won' if won else 'ryo_lost', 'first' if first else 'rematch')
                seen, pt = await run_after(pg, cid, won, first, tag=tag)
                want = norm(L[cid][kind])
                lab = '%s %s (%s)' % (cid, 'Ryo won -> their loss line' if won else 'Ryo lost -> their win line', 'first' if first else 'rematch')
                ok(lab + ': their line is the FIRST bubble', seen and want in seen[0], seen[:2])
                ok(lab + ': spoken by them (name plate) with a portrait', seen and CHN[cid][1].split()[-1].strip('\u201c\u201d') in seen[0] or (seen and 'Glitch' in seen[0] and cid == 'glitch'), [seen[:1], CHN[cid]])
                ok(lab + ': first bubble shows a portrait', pt)
                ok(lab + ': the line plays once', sum(want in s for s in seen) == 1, seen)
                other = norm(L[cid]['win' if won else 'loss'])
                ok(lab + ': the other line does not play', not any(other in s for s in seen), seen)
                if not (cid == 'glitch' and won is False and first is False) and not (cid == 'glitch' and won and not first):
                    ok(lab + ': Ryo / Aoi talk still follows after it', len(seen) >= 2, seen)
                if cid == 'glitch' and won and first:
                    ok('glitch first win: line comes before the cheat confrontation + the code line', len(seen) >= 3 and any('code\u2019s yours' in s for s in seen[1:]), seen)
        # fifth student beaten: their line, then the Ryo/Aoi talk, then the hint about Kono
        seen, _ = await run_after(pg, 'yuto', True, True, nbeat=4, tag='yuto_fifth_win_hint.png')
        ok('fifth first win (Yuto): his line first, the Kono hint after it', seen and norm(L['yuto']['loss']) in seen[0] and any('K\u014dno' in s for s in seen[1:]), seen)
        ok('no page errors', not errs, errs[:5])
        await b.close()
    print('%d/%d' % (sum(R), len(R)))
    sys.exit(0 if all(R) else 1)
asyncio.run(main())
