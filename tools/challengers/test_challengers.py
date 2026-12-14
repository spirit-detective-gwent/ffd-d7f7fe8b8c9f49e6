"""v6568-challengers tests: portrait/sprite identity (each challenger resolves to their OWN sprite + bust), the Codex Challengers tab, the handheld fighter looks,
the Ch1 spawns (own sprite on the map). Usage: test_challengers.py [ROOT] [SHOTS]. Uses the box harness in /workspace/fff-testenv/ext/handheld/hhtools (playwright)."""
import asyncio, sys, json, re, os
_HHT = __import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))), 'testenv') + '/hhtools'  # tools/testenv/hhtools (was /workspace/fff-testenv/ext/handheld/hhtools)
sys.path.insert(0, _HHT)
from h import *; from srv import serve
from pathlib import Path
ROOT = sys.argv[1] if len(sys.argv) > 1 else str(Path(__file__).resolve().parents[2])
SHOTS = sys.argv[2] if len(sys.argv) > 2 else '/workspace/fff-testenv/out/v6568/review_challengers'
Path(SHOTS).mkdir(parents=True, exist_ok=True)
SAVE0 = json.load(open(_HHT + '/save_c1.json'))
R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:300] if info != '' else ''), flush=True)
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception: return r
CH1 = ['sota', 'rin', 'kaito', 'haru', 'yuto', 'glitch']
async def main():
    port = serve(ROOT)
    async with async_playwright() as p:
        errs = []; b, ctx, pg = await newpage(p, port, ROOT, errs, save=SAVE0)
        await pg.reload(); await pg.wait_for_timeout(2500); await boot(pg, cont=True)
        await J(pg, "clearRoam();W.spawnT=1e12;1"); await pg.wait_for_timeout(400); await J(pg, HUSH)
        ok('FFF_CHAL loaded, 14 entries (6 Ch1 + 8 Ch2)', await J(pg, "!!root.FFF_CHAL && FFF_CHAL.LIST.length===14 && FFF_CHAL.LIST.filter(function(c){return c.ch===1}).length===6"))
        # ---------- identity ----------
        res = await J(pg, "JSON.stringify(FFF_CHAL.LIST.filter(function(c){return c.ch===1}).map(function(c){return FFF_CHAL.resolve(c.id)}))")
        by = {r['id']: r for r in res}
        ok('Ch1: every challenger has an own stand sprite key (hc_* or Yuto\'s own yuto)', all(by[k]['sprite'] for k in CH1), [by[k]['sprite'] for k in CH1])
        ok('Ch1: stand sprites are all different', len(set(by[k]['sprite'] for k in CH1)) == 6)
        ok('Ch1: nobody uses cafe_stu / art_stu / the shared boy_sit seat for a stand sprite', not any(by[k]['sprite'] in ('cafe_stu', 'art_stu', 'boy_sit') for k in CH1))
        ok('Ch1: seated sheets (Sota, Rin) are different and Glitch has no seat', by['sota']['seat'] != by['rin']['seat'] and by['sota']['seat'] and not by['glitch']['seat'], [by[k]['seat'] for k in CH1])
        ok('Ch1: painted bust ids are all different', len(set(by[k]['paint'] for k in CH1)) == 6, [by[k]['paint'] for k in CH1])
        ok('Ch1: each bust file resolves (portraits/<paint>_neutral.webp exists on disk)', all(by[k]['bust'] and Path(ROOT, by[k]['bust']).exists() for k in CH1), [by[k]['bust'] for k in CH1])
        ok('Haru: own bust (taniguchi), not the generic cafestu', by['haru']['paint'] == 'taniguchi' and await J(pg, "PT_PAINT.cafe_stu==='taniguchi'"), by['haru'])
        ok('HH_CH npc: kaito=hc_kaito haru=hc_haru glitch=hc_glitch', await J(pg, "FFF_HH.CH.kaito.npc==='hc_kaito'&&FFF_HH.CH.haru.npc==='hc_haru'&&FFF_HH.CH.glitch.npc==='hc_glitch'&&!FFF_HH.CH.glitch.seat"))
        files = [f'world/hc_{k}_{s}.webp' for k in ('sota', 'rin', 'kaito', 'haru', 'glitch') for s in ('walk', 'idle', 'map', 'fig')]
        ok('20 own sheet files exist', all(Path(ROOT, f).exists() for f in files), [f for f in files if not Path(ROOT, f).exists()])
        ok('IMG registered for hc_* (walk, idle, map, fig) + BW_IDS + NM', await J(pg, "['sota','rin','kaito','haru','glitch'].every(function(k){var i='hc_'+k;return IMG[i+'_walk']&&IMG[i+'_idle']&&IMG[i+'_map']&&IMG[i+'_fig']&&BW_IDS[i]&&NM[i]})"))
        # Ch2 Jun: stable keys
        jun = await J(pg, "JSON.stringify(FFF_CHAL.resolve('jun'))")
        ok('Jun: stable keys tn_jun / tn_junY, own bust file', jun['sprite'] == 'tn_junY' and Path(ROOT, 'portraits/tn_jun_neutral.webp').exists() and Path(ROOT, 'world/tn_junY_map.webp').exists(), jun)
        # ---------- spawn on the map with own sprite ----------
        sp = await J(pg, "JSON.stringify(function(){SAVE.hh=SAVE.hh||{};SAVE.hh.own=1;return 1}())")
        for cid, gofn in [('kaito', "if(W.inside)intExit(true);intGo('cmus')"), ('haru', "if(W.inside)intExit(true);intGo('c1b')"), ('glitch', "if(W.inside)intExit(true);fldGo('showers')")]:  # v6568-staffroom: Kaito Music Room, Haru Class 1-B
            await J(pg, "SAVE.hh.beat=SAVE.hh.beat||{};['sota','rin','kaito','haru','yuto'].forEach(function(k){SAVE.hh.beat[k]=1});SAVE.hh.hint='yuto';" + gofn + ";1")
            await pg.wait_for_timeout(1800); await J(pg, HUSH)
            s = await J(pg, "JSON.stringify((W.hhS||[]).map(function(q){return {id:q.id,npc:q.s.el.dataset.npc,sheet:q.s.sheet||q.s.im||''}}))")
            row = [q for q in s if q['id'] == cid]
            ok(f'{cid}: spawns in the map with their own sprite ({cid})', row and (row[0]['npc'] or '').startswith('hc_'), s)
            await pg.screenshot(path=f'{SHOTS}/spawn_{cid}.png')
            await J(pg, "intGo('hall',{at:[1645,400,3]});1"); await pg.wait_for_timeout(1200); await J(pg, HUSH)
        # ---------- fighter looks ----------
        looks = await J(pg, "JSON.stringify(FFF_CHAL.LIST.filter(function(c){return c.ch===1}).map(function(c){return FFF_CHAL.look(c.id)}))")
        ok('every Ch1 challenger fights as the selectable fighter (no own look; sun1-lotus, Erik t992u)', len(looks) == 6 and not any(looks), looks)
        # ---------- codex tab ----------
        await J(pg, "SAVE.hh.beat={};SAVE.hh.met={};SAVE.hh.tip=0;SAVE.hh.hint=0;1")
        await J(pg, "pause('codex');1"); await pg.wait_for_timeout(700)
        home = await J(pg, "document.querySelector('#wpause')?document.querySelector('#wpause').innerHTML:''")
        ok('nobody met: no Challengers tile', 'data-s="chal"' not in home)
        await J(pg, "SAVE.hh.tip=1;SAVE.hh.met.rin=1;SAVE.hh.beat.kaito=1;SAVE.hh.rec={kaito:{w:2,l:1}};save();W.cxDrill=0;W.cxCat='';pause('codex');1"); await pg.wait_for_timeout(700)
        await pg.screenshot(path=f'{SHOTS}/codex_home.png')
        ok('met someone: Challengers tile shows', await J(pg, "!!document.querySelector('#wpause [data-s=chal]')"))
        c = await pg.evaluate("()=>{var b=document.querySelector('#wpause [data-s=chal]');var q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2,q.width,q.height]}")
        ok('tile hit area >= 44px', c[2] >= 44 and c[3] >= 44, c)
        await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(700)
        await pg.screenshot(path=f'{SHOTS}/codex_challengers_list.png')
        info = await J(pg, "JSON.stringify({cat:W.cxCat,rows:[...document.querySelectorAll('#wpause .cxlist button')].map(function(b){var q=b.getBoundingClientRect();return {t:b.textContent.trim().replace(/\\s+/g,' '),h:Math.round(q.height),w:Math.round(q.width)}}),tabs:[...document.querySelectorAll('#wpause .cxtabs button')].map(function(b){var q=b.getBoundingClientRect();return {t:b.textContent.trim(),h:Math.round(q.height)}})})")
        ok('Challengers section opens with 6 Ch1 rows (Ch2 hidden in Ch1)', info['cat'] == 'chal' and len(info['rows']) == 6, info['rows'])
        ok('row + tab hit areas >= 44px', all(r['h'] >= 44 for r in info['rows']) and all(t['h'] >= 44 for t in info['tabs']), info['tabs'])
        names = [r['t'] for r in info['rows']]
        ok('met ones named, unmet ???', 'Arai Sota' in names[0] and 'Ueda Rin' in names[1] and 'Fujii Kaito' in names[2] and names[3].startswith('???') and names[5].startswith('???'), names)
        ok('Challengers is a tab in the strip', any(t['t'] == 'Challengers' for t in info['tabs']), info['tabs'])
        art = await J(pg, "document.querySelector('#wpause .cxart').innerText")
        ok('first article = Sota with backstory, deck, record', 'Arai Sota' in art and 'Handheld deck' in art and 'Record' in art, art[:200])
        # tap Kaito (beaten)
        r2 = await pg.evaluate("()=>{var b=[...document.querySelectorAll('#wpause .cxlist button')][2];b.scrollIntoView({block:'center'});var q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]}")
        await pg.touchscreen.tap(*r2); await pg.wait_for_timeout(600)
        art = await J(pg, "document.querySelector('#wpause .cxart').innerText")
        ok('Kaito article: Print Studio, Masque deck, Beaten 2-1', 'Print Studio' in art and 'Masque' in art and '2\u20131' in art, art[-260:])
        await pg.screenshot(path=f'{SHOTS}/codex_kaito.png')
        await pg.locator('#wpause .cxart').screenshot(path=f'{SHOTS}/codex_kaito_article.png')
        # locked one: silhouette
        r3 = await pg.evaluate("()=>{var b=[...document.querySelectorAll('#wpause .cxlist button')][3];b.scrollIntoView({block:'center'});var q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]}")
        await pg.touchscreen.tap(*r3); await pg.wait_for_timeout(600)
        sil = await J(pg, "JSON.stringify({sil:!!document.querySelector('#wpause .chpt.sil'),txt:document.querySelector('#wpause .cxart').innerText})")
        ok('locked entry: silhouette portrait, no name or bio', sil['sil'] and 'Taniguchi' not in sil['txt'] and 'bandana' not in sil['txt'], sil)
        await pg.screenshot(path=f'{SHOTS}/codex_locked.png')
        # Glitch: cheat shown once met; Ch2 rows appear in chapter 2
        await J(pg, "SAVE.hh.met.glitch=1;SAVE.hh.beat.glitch=1;SAVE.hh.rec.glitch={w:1,l:0};save();W.cxKeep=1;W.cxCat='chal';W.cxDrill=1;pause('codex');1"); await pg.wait_for_timeout(500)
        r4 = await pg.evaluate("()=>{var b=[...document.querySelectorAll('#wpause .cxlist button')][5];b.scrollIntoView({block:'center'});var q=b.getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]}")
        await pg.touchscreen.tap(*r4); await pg.wait_for_timeout(600)
        art = await J(pg, "document.querySelector('#wpause .cxart').innerText")
        ok('Glitch article: Double Shot cheat + Showers', 'Double Shot' in art and 'Showers' in art and 'Long Fang' in art, art[-300:])
        await pg.screenshot(path=f'{SHOTS}/codex_glitch.png')
        await pg.locator('#wpause .cxart').screenshot(path=f'{SHOTS}/codex_glitch_article.png')
        # Ch2
        await J(pg, "SAVE.chapter=2;SAVE.arcTok={tok:0,spent:0,paidCab:{},tn:{step:6,beaten:{shin:1,takeru:1,nene:1,gan:1,ren:1,kyoko:0},started:1,done:0}};save();W.cxKeep=1;W.cxCat='chal';W.cxDrill=1;W.cxSel='chal_jun';pause('codex');1"); await pg.wait_for_timeout(700)
        info2 = await J(pg, "JSON.stringify([...document.querySelectorAll('#wpause .cxlist button')].map(function(b){return b.textContent.trim().replace(/\\s+/g,' ')}))")
        ok('Chapter 2: the 8 bracket rows appear, Jun met (step 6), MAX still ???', len(info2) == 14 and any('Kurosawa' in t for t in info2) and info2[-1].startswith('???'), info2)
        art = await J(pg, "document.querySelector('#wpause .cxart').innerText")
        ok('Jun article: Rewind cheat + arcade', 'Rewind' in art and 'arcade' in art.lower() and 'Not beaten yet' in art, art[-300:])
        await pg.screenshot(path=f'{SHOTS}/codex_jun.png')
        await pg.locator('#wpause .cxart').screenshot(path=f'{SHOTS}/codex_jun_article.png')
        ok('no page errors', not errs, errs[:3])
        await b.close()
    fails = [n for n, c in R if not c]; print(f'\n{len(R) - len(fails)}/{len(R)} passed'); sys.exit(1 if fails else 0)
asyncio.run(main())
