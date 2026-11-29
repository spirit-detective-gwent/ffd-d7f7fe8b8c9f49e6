#!/workspace/pwenv/bin/python3
"""v6568-hhch2 tests: star cap 10 (Chapter One boost unchanged), Glitch drops a rumor (no journal lead) + old-save migration, the five town customers
(spawn only under their condition, talk menu, own portrait + own sprite, own AI style, first win 1/4 star), the rumor chain gating the Regular's
quest offer, and the per-chapter rivals count / star display. Usage: tools/hhch2/test_hhch2.py [SHOTS_DIR]  (FFD_INDEX overrides index.html)"""
import asyncio, sys, os, json, re, hashlib, glob
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools/rcfix')); import h
SHOTS = sys.argv[1] if len(sys.argv) > 1 else '/tmp/hhch2_shots'
R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:300] if info != '' else ''), flush=True)
IDS = ['mayu', 'gen', 'koji', 'dash', 'hayami']
ROOM = {'mayu': 'gekko', 'gen': 'waga', 'koji': 'udon', 'dash': 'ramen', 'hayami': 'izak'}
OLD_BOOST = "function(st){var k=Math.max(0,st-1);return {k:1+0.06*k,h:1+0.06*k,s:1+0.04*k}}"  # the v6567 formula, verbatim
def static():
    s = (ROOT / 'index.html').read_text(encoding='utf8'); m = re.search(r"var PT_PAINT = \{([^;]*?)\}, PT_HAS = \{([^;]*?)\};", s)
    paint = dict(re.findall(r"(\w+):'(\w+)'", m.group(1))); has = set(re.findall(r"(\w+):1", m.group(2)))
    others = {hashlib.md5(open(f, 'rb').read()).hexdigest(): f for f in glob.glob(str(ROOT / 'portraits/*.webp')) if '/hc2_' not in f}
    for k in IDS:
        n = 'hc2_' + k; f = ROOT / f'portraits/{n}_neutral.webp'
        ok(f'{k}: own portrait key (PT_PAINT {n} -> {paint.get(n)})', paint.get(n) == n and n + '_neutral' in has and f.exists())
        ok(f'{k}: portrait file is not a copy of another portrait', f.exists() and hashlib.md5(f.read_bytes()).hexdigest() not in others)
        from PIL import Image
        im = Image.open(f); ok(f'{k}: portrait 360x480', im.size == (360, 480), im.size)
        for sh in ('walk', 'idle', 'map', 'fig'):
            ok(f'{k}: own sprite world/{n}Y_{sh}.webp', (ROOT / f'world/{n}Y_{sh}.webp').exists())
    i = s.index('/* HH_BEGIN'); blk = s[i:s.index('/* HH_END */')]
    ok('handheld block: no "Chapter 2/Two" strings (hh_test rule)', not re.search(r'Chapter (2|Two)|Ch\.? ?2\b', blk))
    ok('no borrowed portrait keys for the customers (PT_PAINT values are their own)', all(paint.get('hc2_' + k) == 'hc2_' + k for k in IDS))
async def main():
    static()
    async with h.Game(out=SHOTS) as g:
        await g.boot(); J = g.ev
        # ---------- stars ----------
        r = await J(f"""(function(){{var old={OLD_BOOST}, B=FFF_HH.boost, bad=[];
          for (var st=1; st<=5.0001; st+=0.25) {{ var a=old(st), b=B(st); if (a.k!==b.k||a.h!==b.h||a.s!==b.s) bad.push(st); }}
          var c=[]; for (var s2=6; s2<=10; s2++) {{ var p=B(s2-1), q=B(s2); c.push([+(q.k-p.k).toFixed(4), +(q.h-p.h).toFixed(4), +(q.s-p.s).toFixed(4)]); }}
          return JSON.stringify({{bad:bad, inc:c, b10:B(10), max:FFF_HH.STAR_MAX}}); }})()""")
        r = json.loads(r)
        ok('boost identical to v6567 for stars 1..5 (every quarter)', not r['bad'], r['bad'])
        ok('stars 6..10 add half the increment (+3% dmg, +3% hp, +2% speed each)', all(x == [0.03, 0.03, 0.02] for x in r['inc']), r['inc'])
        ok('cap is 10', r['max'] == 10 and abs(r['b10']['k'] - 1.39) < 1e-9, r['b10'])
        r = json.loads(await J("""(function(){var h=FFF_HH.S(), o=[]; [0,3,4,15,16,19,20,36,40,99].forEach(function(q){ h.qs.ryo=q; o.push([q, FFF_HH.stars('ryo'), FFF_HH.starV('ryo')]); }); h.qs.ryo=0; return JSON.stringify(o)})()"""))
        ok('hhStars/quarters: +1/4 per first win, caps at 10', r == [[0, 1, 1], [3, 1, 1.75], [4, 2, 2], [15, 4, 4.75], [16, 5, 5], [19, 5, 5.75], [20, 6, 6], [36, 10, 10], [40, 10, 10], [99, 10, 10]], r)
        # Chapter One: every star value Ch1 can reach (6 first wins = qs 0..6) and every Ch1 CPU rating gives the old numbers
        r = json.loads(await J(f"""(function(){{var old={OLD_BOOST}, h=FFF_HH.S(), bad=[];
          for (var q=0;q<=6;q++){{ h.qs.aoi=q; var st=FFF_HH.stars('aoi'), a=old(Math.min(5,1+Math.floor(q/4))), b=FFF_HH.boost(st); if (a.k!==b.k||a.s!==b.s) bad.push('me'+q); }}
          FFF_HH.ORDER.forEach(function(k){{ var C=FFF_HH.CH[k], a=old(C.st), b=FFF_HH.boost(C.st); if (a.k!==b.k||a.h!==b.h||a.s!==b.s||C.st>5) bad.push(k); if (C.ai) bad.push(k+':ai'); }}); h.qs.aoi=0; return JSON.stringify(bad); }})()"""))
        ok('Chapter One unchanged: player boost for qs 0..6, all six challengers\' CPU boost, no AI style', r == [], r)
        # ---------- Glitch + migration ----------
        r = json.loads(await J("""(function(){SAVE.hh={own:1,tip:1,beat:{sota:1,rin:1,kaito:1,haru:1,yuto:1},hint:'yuto'}; var h=FFF_HH.S(); var out=FFF_HH.reward('glitch', true, true, 'ryo', 0);
          var rows=sideRows('active').map(function(r){return r.id}); return JSON.stringify({lead:h.lead||0, rumor:h.rumor||0, tq:h.tq||0, out:out, rows:rows, dbl:h.cheats.dbl})})()"""))
        ok('Glitch first win: DOUBLE SHOT kept', r['dbl'] == 1, r)  # card flow announces it; reward() only flags the case
        ok('Glitch first win: no journal lead, only a rumor flag', not r['lead'] and r['rumor'] == 1 and not r['tq'] and 'hh_lead' not in r['rows'] and 'hh_tour' not in r['rows'], r)
        await J("FFF_HH.afterScene('glitch', true, true); 1")
        for _ in range(30):  # confront banter first, then the rumor line (adv past "The screen glitched first")
            await g.wait(400)
            t = await J("(document.querySelector('#wdlg .tx')||document.querySelector('#wdlg')||{}).textContent||''")
            if 'Real players only' in t: break
            nx = await g.pg.evaluate(h.NX)
            if nx: await g.tap(*nx)
        ok('Glitch post-win line is the passing rumor', 'tournament at an arcade across town' in t and 'Real players only' in t, t[:160])
        await g.adv(10); await g.hush()
        r = json.loads(await J("""(function(){SAVE.hh={own:1,tip:1,lead:1,qs:{ryo:5,aoi:2},beat:{glitch:1},cheats:{dbl:1}}; var h=FFF_HH.S(); var rows=sideRows('active').map(function(r){return r.id});
          return JSON.stringify({lead:('lead' in h), rumor:h.rumor, tq:h.tq||0, qs:h.qs, rows:rows})})()"""))
        ok('old save with h.lead=1 migrates to the rumor flag, quest not started', not r['lead'] and r['rumor'] == 1 and not r['tq'] and 'hh_tour' not in r['rows'] and 'hh_lead' not in r['rows'], r)
        ok('old save keeps its qs', r['qs'] == {'ryo': 5, 'aoi': 2}, r['qs'])
        # ---------- spawn conditions ----------
        OFF = {'mayu': "c2S().e.n13='tin'; delete c2S().q.cq2_n_tin;", 'gen': "c2S().q.cq2_s2_waga=1;", 'koji': "SAVE.hh.own=0;", 'dash': "FFF_S2P6.J().st='open';", 'hayami': "SAVE.hh.own=0;"}
        ON = {'mayu': "c2S().e.n13='done';", 'gen': "c2S().q.cq2_s2_waga=9;", 'koji': "", 'dash': "FFF_S2P6.J().st='ramen';", 'hayami': ""}
        for k in IDS:
            for on in (False, True):
                await J("SAVE.hh={own:1,tip:1,beat:{sota:1,rin:1,kaito:1,haru:1,yuto:1,glitch:1},unl:{ryo:1,aoi:1,masa:1,nails:1,goda:1,jin:1}}; FFF_HH.S(); " + (ON if on else OFF)[k] + " save(); 1")
                tk = json.loads(await J(f"JSON.stringify(FFF_HH.CH.{k}.talk)"))
                await g.go('town', 640, 720); await g.go(ROOM[k], tk[0] + 160, tk[1] + 40); await g.wait(400)
                await J("W.tagSig=''; tagsBuild(); 1"); await g.wait(300)
                st = json.loads(await J(f"""JSON.stringify({{hs:(W.hhS||[]).filter(function(q){{return q.s.el&&q.s.el.parentNode}}).map(function(q){{return q.id}}), tag:(W.tagL||[]).some(function(t){{return /:hh:{k}$/.test(t.key)}}), room:W.inside.id, walk:walkableAt({tk[0]},{tk[1]})}})"""))
                ok(f'{k}: {"spawns + gold Talk tag" if on else "absent"} when condition {"met" if on else "not met"} ({st["room"]})', (k in st['hs'] and st['tag']) if on else (k not in st['hs'] and not st['tag']), st)
                if on:
                    ok(f'{k}: talk point is walkable floor', st['walk'], st)
                    geo = json.loads(await J(f"""(function(){{var q=W.hhS.filter(function(r){{return r.id==='{k}'}})[0], C=FFF_HH.CH.{k}, D=INT[W.inside.id], b=q.s.el.getBoundingClientRect();
                      var over=(D.block||[]).filter(function(r){{return C.sit?false:(C.at[0]>r[0]&&C.at[0]<r[2]&&C.at[1]>r[1]&&C.at[1]<r[3])}});
                      var near=W.ints.filter(function(s){{return s!==q.s&&s.el&&s.el.dataset&&s.el.dataset.who&&Math.hypot(s.x-q.s.x,s.y-q.s.y)<60}}).map(function(s){{return s.el.dataset.who}});
                      return JSON.stringify({{over:over, near:near, w:Math.round(b.width), hgt:Math.round(b.height), img:q.s.el.style.backgroundImage.slice(0,80)}})}})()"""))
                    ok(f'{k}: standing spot not inside a prop block, no NPC on top of them', not geo['over'] and not geo['near'], geo)
                    ok(f'{k}: own overworld sheet in use', ('hc2_' + k + 'Y_map') in geo['img'], geo['img'])
                    await J("W.ryo.x=%d; W.ryo.y=%d; place(W.ryo,0); camera(true); 1" % (tk[0], tk[1])); await g.wait(300)
                    await g.shot(f'room_{k}', hush=False)
        # ---------- talk menu, own portrait, play ----------
        await J("SAVE.hh={own:1,tip:1,beat:{sota:1,rin:1,kaito:1,haru:1,yuto:1,glitch:1},unl:{ryo:1,aoi:1,masa:1,nails:1,goda:1,jin:1},sel:'ryo'}; FFF_HH.S(); c2S().e.n13='done'; c2S().q.cq2_s2_waga=9; FFF_S2P6.J().st='ramen'; save(); 1")
        for i, k in enumerate(IDS):
            tk = json.loads(await J(f"JSON.stringify(FFF_HH.CH.{k}.talk)")); await g.go('town', 640, 720); await g.go(ROOM[k], tk[0], tk[1]); await g.wait(300)
            await J("W.tagSig=''; tagsBuild(); 1"); await g.wait(200)
            await J(f"FFF_HH.talk('{k}'); 1"); await g.wait(700)
            if k == 'hayami':
                await g.wait(2600)
                pre = await J("(document.querySelector('#wdlg')||{}).textContent||''")
                ok('hayami: Ponta reacts first ("my regulars are dead")', 'regulars are dead' in pre, pre[:120])
                await g.adv(8); await g.wait(500)
            d = json.loads(await J("""JSON.stringify({t:(document.querySelector('#wdlg')||{}).textContent||'', btn:[...document.querySelectorAll('#wdlg button')].filter(function(b){return b.offsetParent!==null}).map(function(b){return b.textContent.replace(/[\\u25b8\\s]+/g,' ').trim()}),
              img:[...document.querySelectorAll('#wdlg *')].map(function(e){return getComputedStyle(e).backgroundImage+(e.src||'')}).filter(function(u){return /portraits\\//.test(u)}).join(' ')})"""))
            n = json.loads(await J(f"JSON.stringify(FFF_HH.CH.{k}.n)"))
            ok(f'{k}: talk menu shows name plate, Not now / Talk / Play', n in d['t'] and any('Not now' in b for b in d['btn']) and any(b.strip() == 'Talk' for b in d['btn']) and any('Play' in b for b in d['btn']), d['btn'])
            ok(f'{k}: own portrait in the talk box (hc2_{k}_neutral)', f'hc2_{k}_neutral' in d['img'], d['img'][:160])
            await g.shot(f'talk_{k}', hush=False)
            # Talk -> banter with the same portrait, then back to the question
            c = await g.pg.evaluate("()=>{var b=[...document.querySelectorAll('#wdlg button')].find(e=>e.textContent.trim()==='Talk'&&e.offsetParent!==null);if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
            if c: await g.tap(*c)
            await g.wait(600); bt = await J("(document.querySelector('#wdlg')||{}).textContent||''"); bimg = await J("[...document.querySelectorAll('#wdlg *')].map(function(e){return getComputedStyle(e).backgroundImage}).filter(function(u){return /portraits\\//.test(u)}).join(' ')")
            ok(f'{k}: Talk plays a banter line in their voice', bool(c) and len(bt) > 10 and (f'hc2_{k}' in bimg or 'ryo' in bimg or 'aoi' in bimg), bt[:100])
            # First OK/Next only skips the typewriter (45ms/char); later presses call hhAsk.
            # Probe (Mayu, 390x844, dock-top): OK is 56x44, elementFromPoint at center is
            # the button, dlgArm is clear, and a real touchscreen.tap at that center returns
            # to Play. No game hit-target bug. Keep that phone path as an assert on Mayu;
            # other customers use in-page click so a suite flake cannot skip their wins.
            PLAY_BACK = "[...document.querySelectorAll('#wdlg button')].some(function(b){return /Play/.test(b.textContent)&&b.offsetParent!==null})&&[...document.querySelectorAll('#wdlg button')].some(function(b){return /Not now/.test(b.textContent)&&b.offsetParent!==null})"
            HIT_OK = r"""(function(){var b=[...document.querySelectorAll('#wdlg .bt button')].find(function(e){var t=(e.textContent||'').replace(/[\u2060\u200b\u200c\u200d\ufeff\s]+/g,'');return /^(Next|OK)/.test(t)&&e.offsetParent!==null});if(!b)return {ok:false};var r=b.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2,top=document.elementFromPoint(cx,cy);return {ok:true,w:Math.round(r.width),h:Math.round(r.height),cx:cx,cy:cy,topIsBtn:top===b,arm:!!(W.dlgArm&&performance.now()<W.dlgArm)}})()"""
            CLICK_NX = r"""(function(){var d=document.getElementById('wdlg');if(!d)return 0;var b=[...d.querySelectorAll('#wdlg .bt button, #wdlg button')].find(function(e){var t=(e.textContent||'').replace(/[\u2060\u200b\u200c\u200d\ufeff\s]+/g,'');return /^(Next|OK)/.test(t)&&e.offsetParent!==null});if(b){b.click();return 1}return 0})()"""
            back = False
            if k == 'mayu':
                raw = await J(HIT_OK)
                hit = raw if isinstance(raw, dict) else (json.loads(raw) if raw else {})
                ok('mayu Talk OK is at least 44px, clear at its center, no dlgArm',
                   bool(hit.get('ok')) and hit.get('w', 0) >= 44 and hit.get('h', 0) >= 44 and hit.get('topIsBtn') and not hit.get('arm'), hit)
                for _ in range(8):
                    back = bool(await J(PLAY_BACK))
                    if back: break
                    raw = await J(HIT_OK)
                    hit = raw if isinstance(raw, dict) else (json.loads(raw) if raw else {})
                    if hit.get('ok'):
                        await g.pg.touchscreen.tap(hit['cx'], hit['cy'])
                    await g.wait(400)
                ok('mayu: a real touch at OK\'s center returns to the Play question', back)
            else:
                for _ in range(16):
                    back = bool(await J(PLAY_BACK))
                    if back: break
                    await J(CLICK_NX); await g.wait(400)
                ok(f'{k}: back to the Play question after banter', back)
            # Play -> walk-up -> handheld with the customer's own style
            c = await g.pg.evaluate("()=>{var b=[...document.querySelectorAll('#wdlg button')].find(e=>/^\\W*Play/.test(e.textContent)&&e.offsetParent!==null);if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
            if c: await g.tap(*c)
            await g.wait(600); walk = await J("(document.querySelector('#wdlg')||{}).textContent||''")
            await g.adv(8); await g.wait(1500)
            cur = json.loads(await J("JSON.stringify(FFF_HH.cur()?FFF_HH.cur().cfg:null)") or 'null')
            C = json.loads(await J(f"JSON.stringify({{ai:FFF_HH.CH.{k}.ai, st:FFF_HH.CH.{k}.st, f:FFF_HH.CH.{k}.f}})"))
            ok(f'{k}: walk-up line then the handheld opens', cur is not None and len(walk) > 5, walk[:80])
            if cur:
                eb = json.loads(await J(f"JSON.stringify(FFF_HH.boost({C['st']}))"))
                ok(f'{k}: plays {C["f"]} with own style {C["ai"]}, CPU level (st-1)*1.6, boost by rating', cur['foe'] == C['f'] and cur['ai'] == C['ai'] and abs(cur['lv'] - (C['st'] - 1) * 1.6) < 1e-9 and abs(cur['ek'] - eb['k']) < 1e-9, cur)
                if k == 'mayu': await g.wait(1800); await g.pg.screenshot(path=f'{SHOTS}/match_mayu.png')
                q0 = json.loads(await J("JSON.stringify(FFF_HH.S().qs)"))
                await J("FFF_HH.cur().end(true); 1"); await g.wait(700); res = json.loads(await J("JSON.stringify(FFF_HH.cur().res())"))
                c = await g.pg.evaluate("()=>{var b=[...document.querySelectorAll('#j6hh .hhres button')].find(e=>/Done/.test(e.textContent));if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
                if c: await g.tap(*c)
                await g.wait(700); after = []
                for _ in range(8):
                    tx = await J("(document.querySelector('#wdlg .tx')||{}).textContent||''")
                    if tx and (not after or after[-1] != tx): after.append(tx)
                    nx = await g.pg.evaluate(h.NX)
                    if not nx: break
                    await g.tap(*nx); await g.wait(350)
                q1 = json.loads(await J("JSON.stringify(FFF_HH.S().qs)")); hs = json.loads(await J(f"JSON.stringify({{beat:FFF_HH.S().beat.{k}||0, rum:FFF_HH.S().rum.{k}||0, n:FFF_HH.rum()}})"))
                ok(f'{k}: first win = +1/4 star for the fighter used', (q1.get('ryo', 0) - q0.get('ryo', 0)) == 1 and any('\u00bc' in l for l in res.get('lines', [])), [q0, q1, res.get('lines')])
                ok(f'{k}: first-win line drops rumor piece {i + 1}', hs['beat'] == 1 and hs['rum'] == i + 1 and any(('tournament' in a.lower() or 'neon game center' in a.lower() or 'entry rule' in a.lower() or 'prize' in a.lower()) for a in after), [hs, after[:3]])
                await g.hush()
            if i == 1:
                # two beaten: the Regular still has only his old line
                await g.go('town', 640, 720); await g.go('gc', 650, 400); await g.wait(400)
                await J("FFF_HH.regHook(); FFF_S2P6.TALK.j6_gamer(); 1"); await g.wait(600)
                t2 = json.loads(await J("JSON.stringify({t:(document.querySelector('#wdlg')||{}).textContent||'', b:[...document.querySelectorAll('#wdlg button')].map(function(b){return b.textContent.trim()})})"))
                ok('rumor 2/5: the Regular has no tournament option yet', 'tournament' not in ' '.join(t2['b']).lower() and not FFF_tq(await J("FFF_HH.S().tq||0")), t2)
                await g.adv(6); await g.hush()
            if i == 2:
                await g.go('town', 640, 720); await g.go('gc', 650, 400); await g.wait(400)
                await J("FFF_HH.regHook(); FFF_S2P6.TALK.j6_gamer(); 1"); await g.wait(600)
                t3 = json.loads(await J("""JSON.stringify({t:(document.querySelector('#wdlg')||{}).textContent||'', b:[...document.querySelectorAll('#wdlg button')].map(function(b){return b.textContent.replace(/[\\u25b8\\s]+/g,' ').trim()})})"""))
                ok('rumor 3/5: the Regular offers "The tournament"', any(b == 'The tournament' for b in t3['b']), t3)
                await g.shot('regular_offer', hush=False)
                c = await g.pg.evaluate("()=>{var b=[...document.querySelectorAll('#wdlg button')].find(e=>/The tournament/.test(e.textContent));if(!b)return null;var r=b.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
                if c: await g.tap(*c)
                await g.wait(600); await g.adv(10); await g.wait(400)
                r = json.loads(await J("JSON.stringify({tq:FFF_HH.S().tq||0, rows:sideRows('active').map(function(r){return r.id}), qd:questDetail('hh_tour')})"))
                ok('the Regular starts the journal quest "The Arcade Tournament" (coming soon)', r['tq'] == 1 and 'hh_tour' in r['rows'] and 'coming soon' in json.dumps(r['qd']).lower(), r)
                await g.hush()
        # ---------- menu: per-chapter rivals, star text + bar ----------
        await J("FFF_HH.S().qs.ryo=17; save(); W.hhTab='play'; pause('hh'); 1"); await g.wait(800)
        p = json.loads(await J("""JSON.stringify({lcd:(document.querySelector('#wpause .hh-lcd')||{}).textContent||'', tab:[...document.querySelectorAll('#wpause .ph-tabs button')].map(function(b){return b.textContent}), sx:(document.querySelector('#wpause .hh-f.sel .sx')||{}).textContent||'', bar:!!document.querySelector('#wpause .hh-f.sel .sb u'), sr5:document.querySelectorAll('#wpause .hh-f .sr s').length})"""))
        ok('LCD shows RIVALS 5/6 for the town (per chapter, Emi is the sixth)', 'RIVALS 5/6' in p['lcd'], p['lcd'])
        ok('star display: "\u2605N\u00bc / 10" text + thin bar, no five-icon row', '\u26055\u00bc / 10' in p['sx'] and p['bar'] and p['sr5'] == 0, p)
        await g.shot('stars_menu', hush=False)
        await J("W.hhTab='riv'; pause('hh'); 1"); await g.wait(700)
        rv = await J("(document.querySelector('#wpause .ph-body, #wpause')||{}).textContent||''")
        ok('Rivals lists the town six (5/6 with Emi) and the school six (6/6)', 'Kitsune-Ch\u016b\u014d' in rv and '5/6' in rv and '6/6' in rv and 'Hoshino Mayu' in rv and 'Sakuraba Emi' in rv, rv[:240])
        await g.shot('rivals_menu', hush=False)
        await J("SAVE.chapter=1; W.hhTab='play'; pause('hh'); 1"); await g.wait(600)
        p1 = await J("(document.querySelector('#wpause .hh-lcd')||{}).textContent||''"); await J("SAVE.chapter=2; 1")
        ok('Chapter One save shows RIVALS n/6', 'RIVALS 6/6' in p1, p1)
        await g.hush()
        # rematch: bet uses the customer's money
        await g.go('town', 640, 720); await g.go('gekko', 350, 752); await g.wait(300); await J("W.tagSig=''; tagsBuild(); FFF_HH.talk('mayu'); 1"); await g.wait(600)
        strip = await J("(document.querySelector('#wdlg .hhm')||{}).textContent||''")
        ok('rematch: the talk box shows Mayu\'s money (\u00a525)', "Mayu" in strip and '25' in strip, strip)
        await g.hush()
        ok('no page errors', not g.errs, g.errs[:5])
    n = sum(1 for _, c in R if c); print(f'\n{n}/{len(R)} passed'); return 0 if n == len(R) else 1
def FFF_tq(v): return bool(v)
sys.exit(asyncio.run(main()))
