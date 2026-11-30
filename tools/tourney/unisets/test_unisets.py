#!/workspace/pwenv/bin/python3
"""v6568-tourney test_unisets: every Ch2 gang uniform set (Ryo + Aoi) covers every walker animation (review_tourney/ANIM_LIST.txt).
Static: every sheet file exists at the base sheet's size. Runtime (Ch2 save): wearing each set swaps EVERY sheet (OF_SH strips + cact, pat, sparkn,
gpick, gplant, ppick, cin, walk/jog/rdy _cap), every url loads, the clips actually draw from the set's sheet, taking it off / changing to a
taking a set off restores the school uniform everywhere, a HAS extra (sukajan) swaps the full sheets, the prize counter stocks exactly 2 sets per gang. Usage: test_unisets.py [SHOTS]"""
import asyncio, sys, os, json, re
from pathlib import Path
from PIL import Image
HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT / 'tools/rcfix')); import h
sys.path.insert(0, str(HERE)); from jobs_uni import SETS, all_sets, sheets, grid
SHOTS = sys.argv[1] if len(sys.argv) > 1 else '/tmp/unisets_shots'
R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:300] if info != '' else ''), flush=True)
CAP = ['walk_cap', 'jog_cap', 'rdy_cap']
def static():
    al = Path('/workspace/fff-testenv/out/v6568/review_tourney/ANIM_LIST.txt'); t = al.read_text() if al.exists() else ''
    ok('ANIM_LIST.txt reports Ryo 28 / Aoi 27 states', 'Ryo 28 states on 17 sheets' in t and 'Aoi 27 states on 16 sheets' in t)
    bad = []; n = 0
    for k, sr, sa, old in all_sets():
        for w in ('ryo', 'aoi'):
            for s in sheets(w) + CAP:
                f = ROOT / f'world/of_{w}_{k}_{s}.webp'; n += 1
                if not f.exists(): bad.append(str(f.name)); continue
                g = grid(w, s.replace('_cap', '')); want = (g['cols'] * g['cw'], g['rows'] * g['ch'])
                if Image.open(f).size != want: bad.append(f'{f.name} {Image.open(f).size} != {want}')
    ok(f'every set sheet on disk at the base size ({n} files: 9 looks x (Ryo 17+3 cap... ) )', not bad, bad[:8])
    ok('Ryo has 17 sheets + 3 cap variants per set, Aoi 16 + 3', len(sheets('ryo')) == 14 and len(sheets('aoi')) == 13)
    s = (ROOT / 'index.html').read_text(encoding='utf8')
    ok('FFF_UNISETS wired once', s.count('/* FFF_UNISETS begin */') == 1)
    ok('tools/s2/s2p6.js UNI matches index.html', re.search(r"var UNI_COST = \d+; var UNI = [^\n]+", (ROOT / 'tools/s2/s2p6.js').read_text()).group(0) == re.search(r"var UNI_COST = \d+; var UNI = [^\n]+", s).group(0))
async def main():
    static()
    async with h.Game(out=SHOTS) as g:
        await g.boot(); J = g.ev; await g.go('town', 640, 720)
        r = json.loads(await J("JSON.stringify({u:!!window.FFF_UNISETS, sets:FFF_UNISETS.SETS, uni:Object.keys(FFF_S2P6.UNI).map(function(f){return [f, FFF_S2P6.UNI[f].map(function(u){return u[1]})]})})"))
        ok('FFF_UNISETS loaded', r['u'])
        want = {g0: [k for k, *_ in L] for g0, L in SETS.items()}
        ok('prize counter: exactly 2 sets per gang, the same pairs', {f: L for f, L in r['uni']} == want and r['sets'] == want, r['uni'])
        base = json.loads(await J("JSON.stringify((function(){var o={}; ['ryo','aoi'].forEach(function(w){ FFF_UNISETS.sheets(w).concat(['walk_cap','jog_cap','rdy_cap']).forEach(function(s){ o[w+'_'+s]=IMG[w+'_'+s]||FFF_UNISETS.base[w+'_'+s]||null; }); }); return o})())"))
        urls = set()
        for k, *_ in all_sets():
            r = json.loads(await J("""(function(k){var g=gearS(); g.of=g.of||{}; g.of[k]=1; ofWear('ryo',k); ofWear('aoi',k); var bad=[], n=0;
              ['ryo','aoi'].forEach(function(w){ FFF_UNISETS.sheets(w).concat(['walk_cap','jog_cap','rdy_cap']).forEach(function(s){ n++; var want=IMG['of_'+w+'_'+k+'_'+s]; if (!want || IMG[w+'_'+s]!==want) bad.push(w+'_'+s+' -> '+String(IMG[w+'_'+s]).slice(0,60)); }); });
              return JSON.stringify({bad:bad, n:n, list:Object.keys(IMG).filter(function(q){return q.indexOf('of_ryo_'+k+'_')===0||q.indexOf('of_aoi_'+k+'_')===0}).map(function(q){return IMG[q]})}); })('%s')""" % k))
            ok(f'{k}: wearing it swaps all {r["n"]} sheets on both (no school-uniform fallback)', not r['bad'], r['bad'][:6])
            urls.update(r['list'])
        st = await g.pg.evaluate("""async (L)=>{var bad=[]; await Promise.all(L.map(function(u){return fetch(u).then(function(x){if(!x.ok)bad.push(u+' '+x.status)}).catch(function(e){bad.push(u+' '+e)})})); return bad}""", sorted(urls))
        ok(f'every set url loads ({len(urls)})', not st, st[:6])
        # the clips draw from the set's sheet
        await J("ofWear('ryo','kitsune'); ofWear('aoi','yuhappi'); 1"); await g.wait(300)
        r = await J("(function(){var s=W.ryo; actPlay('eat', s, function(){}); return s.el.style.backgroundImage})()"); await g.wait(200)
        ok('eat clip (cact) draws from the Syndicate Runner sheet', 'of_ryo_kitsune_cact' in str(r), r)
        await g.wait(2600); await J("actStop(W.ryo,true);1")
        r = await J("(function(){var s=patOn(W.ryo); return W.ryo.el.style.backgroundImage})()")
        ok('clinic patient (pat) draws from the set sheet', 'of_ryo_kitsune_pat' in str(r), r); await J("patOff();1"); await g.wait(200)
        r = await J("(function(){W.ryo.el._cap=1; W.ryo.sheet=null; W.ryo._shk=null; place(W.ryo,0); var b=W.ryo.el.style.backgroundImage; W.ryo.el._cap=0; W.ryo.sheet=null; W.ryo._shk=null; place(W.ryo,0); return b})()")
        ok('cap gear: the walker uses the set\'s walk_cap', 'of_ryo_kitsune_walk_cap' in str(r), r)
        r = json.loads(await J("JSON.stringify({sp:IMG.aoi_sparkn, gp:IMG.aoi_gpick, gl:IMG.aoi_gplant, pp:IMG.aoi_ppick, cin:IMG.ryo_cin})"))
        ok('spar kneel / ginger / plant / pick sheets on Aoi are the Yu Happi ones, fox-fire is Ryo\'s set', all('of_aoi_yuhappi_' in r[x] for x in ('sp', 'gp', 'gl', 'pp')) and 'of_ryo_kitsune_cin' in r['cin'], r)
        await g.shot('unisets_town_kitsune_yuhappi')
        # off -> school uniform everywhere. sukajan is a HAS extra with full sheets (leftover/nongang bake), not a school fallback.
        r = json.loads(await J("(function(B){ofWear('ryo',null); ofWear('aoi',null); var bad=[]; Object.keys(B).forEach(function(k){ var s=k.replace(/^(ryo|aoi)_/,''); if (FFF_UNISETS.FULL.indexOf(s)<0) return; if (B[k] && IMG[k]!==B[k]) bad.push(k); }); return JSON.stringify(bad)})(%s)" % json.dumps(base)))
        ok('taken off: every extra clip back on the school uniform', not r, r)
        r = json.loads(await J("""(function(){ var g=gearS(); g.of.sukajan=1; ofWear('ryo','kitsune'); ofWear('ryo','sukajan'); ofWear('aoi','yuhappi'); ofWear('aoi','sukajan');
          var bad=[]; ['ryo','aoi'].forEach(function(w){ FFF_UNISETS.FULL.forEach(function(s){ var k=w+'_'+s; if (!IMG[k]) return;
            var want='of_'+w+'_sukajan_'+s; if (String(IMG[k]).indexOf(want)<0) bad.push(k+':'+IMG[k]); }); });
          return JSON.stringify(bad); })()"""))
        ok('changed to the sukajan (HAS extra): every full clip uses the sukajan sheet', not r, r[:8])
        await J("ofWear('ryo',null); ofWear('aoi',null); 1")
        ok('no page errors', not [e for e in g.errs if 'favicon' not in e], g.errs[:5])
    print(f"{sum(1 for _, c in R if c)}/{len(R)} passed"); sys.exit(0 if all(c for _, c in R) else 1)
asyncio.run(main())
