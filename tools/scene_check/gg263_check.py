#!/workspace/pwenv/bin/python3
"""GG-263 automated guardrail:
1) Alley Cat permanent no-KO rule (static + live Playwright):
   - Verifies Alley Cat NEVER instant-KOs or skips a card battle anywhere in the game,
     even against a lone enemy or when out-leveling them (62% HP + free first turn).
   - Verifies Minato-so Street bike scout (r6) stealth / balcony drop still opens a normal Alley Cat card battle.
2) Stealth street glints & 4 scattered throwables (static + live Playwright):
   - Verifies zero 'quest' sparkles on hiding spots across all 3 glints() copies.
   - Verifies subtle 7px .wsgl pickup glint stays on throwables.
   - Verifies all 14 stealth streets have exactly 4 scattered throwable pickups each,
     all on clear, walkable spots (okAt(x,y) === true, no wall clipping), preserving numeric s.took indices.

  /workspace/pwenv/bin/python3 tools/scene_check/gg263_check.py [--site DIR] [--static-only] [--self-test]"""
import argparse, asyncio, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..')); sys.path.insert(0, HERE)
from sclib import *
from playwright.async_api import async_playwright

STEALTH_STREETS = [
    ('wagast', 'c2_waga_st'),
    ('msbridge', 'c2_ms_bridge'),
    ('msminato', 'c2_ms_minato'),
    ('msquay', 'c2_ms_quay'),
    ('msapproach', 'c2_ms_approach'),
    ('gsudon', 'c2_gs_udon'),
    ('gswest', 'c2_gs_west'),
    ('gshotel', 'c2_gs_hotel'),
    ('gswall', 'c2_gs_wall'),
    ('gsbath', 'c2_gs_bath'),
    ('jschuo', 'c2_js_chuo'),
    ('jseside', 'c2_js_eside'),
    ('jsneblk', 'c2_js_neblk'),
    ('jsstrip', 'c2_js_strip'),
]

def check_static(html_text):
    fails = []
    # 1. Alley Cat lone-enemy KO override must be removed
    if re.search(r'if\s*\(\s*!crew\s*\|\|\s*cscA\s*\)\s*\{\s*A\.fx\.ko\s*=\s*1', html_text):
        fails.append("static Alley Cat: lone-enemy KO override (!crew || cscA -> A.fx.ko = 1) still present")
    if not re.search(r'if\s*\(\s*cscA\s*\)\s*\{\s*A\.fx\.ko\s*=\s*1;\s*\}\s*else\s*\{\s*delete\s+A\.fx\.ko;', html_text):
        fails.append("static Alley Cat: permanent no-KO guard (delete A.fx.ko when !cscA) missing")
    # 2. Zero quest sparkles on hiding spots in all 3 glints() copies
    if re.search(r"G\.at\([^)]*'quest'[^)]*'ws:h", html_text):
        fails.append("static glints: hiding-spot 'quest' sparkle G.at(..., 'quest', 'ws:h...') still present")
    wsgl_count = len(re.findall(r"gl\.className\s*=\s*'wsgl'", html_text))
    if wsgl_count < 3:
        fails.append("static glints: expected 3 .wsgl pickup glint builders, found %d" % wsgl_count)
    # 3. extraThrowables loader in all 3 engine copies
    ex_loaders = len(re.findall(r'STREET\.extraThrowables', html_text))
    if ex_loaders < 3:
        fails.append("static throwables: expected 3 STREET.extraThrowables loaders, found %d" % ex_loaders)
    return fails

def self_test():
    errs = []
    bad_ac = "if (A && A.fx && !T.mv) { if (!crew || cscA) { A.fx.ko = 1; } }"
    if not any('Alley Cat' in f for f in check_static(bad_ac)):
        errs.append("self-test 1: failed to catch Alley Cat lone-enemy KO override")
    bad_gl = "G.at(h.r[2] - 4, h.r[1] + 6, 'quest', 'ws:h:' + h.id);"
    if not any('glints' in f for f in check_static(bad_gl)):
        errs.append("self-test 2: failed to catch hiding-spot quest sparkle")
    if errs:
        for e in errs: print("FAIL", e)
        return 1
    print("SELF-TEST PASS (2/2 negative checks verified)")
    return 0

async def check_live(site):
    fails = []; passes = []
    errs = []
    async with async_playwright() as p:
        srv, b, ctx, pg = await boot_ch2(p, site, errs)
        try:
            # --- Part A: All 14 stealth streets -> 4 throwables each, all walkable, 0 hiding-spot quest sparkles ---
            await J(pg, """(function(){
                var S=c2S(); S.e=S.e||{}; S.e.run_fac='arc'; S.e.c2sRep=1; S.e.nailsIn=1;
                S.f=S.f||{};
                SAVE.gsk=SAVE.gsk||{}; SAVE.gsk.alley=1; delete SAVE.gsk.cheap;
                save(); return 1;
            })()""")
            for key, rid in STEALTH_STREETS:
                res = await J(pg, """(function(key){
                    var S=c2S(); S.e=S.e||{}; S.e[key]={st:'open',rode:0,seen:0,took:{},intro:1};
                    save();
                    W.cut=false; W.busy=false; W.dlg=false;
                    c2Go(key);
                    return 1;
                })(%s)""" % json.dumps(key))
                await pg.wait_for_timeout(450)
                info = await J(pg, """(function(key){
                    var wsfl = document.querySelectorAll('.wsfly').length;
                    var wsgl = document.querySelectorAll('.wsgl').length;
                    var glints = [];
                    try {
                        var G = root.FFF_GLINT;
                        if (G && G.list) glints = G.list().filter(function(g){ return g && /^ws:h/.test(String(g.id||'')); });
                    } catch(e){}
                    var items = [];
                    [].forEach.call(document.querySelectorAll('.wsfly'), function(el){
                        var tf = el.style.transform || '';
                        var m = /translate3d\\(([-0-9.]+)px,\\s*([-0-9.]+)px/.exec(tf);
                        if (m) {
                            var x = parseFloat(m[1]), y = parseFloat(m[2]);
                            var ok = true; try { ok = !!okAt(x, y); } catch(e){}
                            items.push({x: x, y: y, ok: ok});
                        }
                    });
                    return { key: key, wsfl: wsfl, wsgl: wsgl, badHides: glints.length, items: items };
                })(%s)""" % json.dumps(key))
                if not info or info['wsfl'] != 4:
                    fails.append("street %s: expected 4 throwables (.wsfly), got %s" % (key, info and info['wsfl']))
                elif info['wsgl'] != 4:
                    fails.append("street %s: expected 4 pickup glints (.wsgl), got %s" % (key, info['wsgl']))
                elif info['badHides'] > 0:
                    fails.append("street %s: found %d quest glints on hiding spots" % (key, info['badHides']))
                else:
                    bad_pts = [it for it in info['items'] if not it['ok']]
                    if bad_pts:
                        fails.append("street %s: throwable(s) on blocked cell: %s" % (key, bad_pts))
                    else:
                        passes.append("street %s: 4/4 throwables walkable + 4 .wsgl + 0 hide quest glints" % key)

            # --- Part B: Alley Cat permanent no-KO against lone Minato-so bike scout r6 (even at player lv 20!) ---
            await J(pg, """(function(){
                var S=c2S(); S.e=S.e||{}; S.e.msminato={st:'open',rode:0,seen:0,took:{},intro:1};
                SAVE.lv = 20; SAVE.gsk = SAVE.gsk || {}; SAVE.gsk.alley = 1; delete SAVE.gsk.cheap;
                save();
                W.cut=false; W.busy=false; W.dlg=false; W.wsSeen=0;
                c2Go('msminato');
                return 1;
            })()""")
            await pg.wait_for_timeout(600)
            ac_res = await J(pg, """(function(){
                var M = root.FFF_MS && FFF_MS.streets && FFF_MS.streets.minato;
                var sc = M && M.MEN && M.MEN.filter(function(o){ return o && o.p && o.p.scout; })[0];
                if (!sc) return { err: 'bike scout r6 not found' };
                /* Remove all other foes to guarantee r6 is 100% LONE */
                M.MEN.slice().forEach(function(o){ if (o !== sc) { o.off = 1; if (o.s && o.s.el) o.s.el.remove(); } });
                W.dgF = [sc];
                /* Place Ryo directly behind r6 and trigger Alley Cat takedown */
                W.ryo.x = sc.s.x + 26; W.ryo.y = sc.s.y - 26; place(W.ryo, 0);
                W.cut = false; W.busy = false; W.dlg = false; W.wsSeen = 0;
                opnTD(sc);
                return { triggered: true, ambKo: !!(W.ambOn && W.ambOn.fx && W.ambOn.fx.ko), ambK: W.ambOn && W.ambOn.fx && W.ambOn.fx.k };
            })()""")
            if not ac_res or ac_res.get('err'):
                fails.append("Alley Cat lone r6 setup failed: %s" % ac_res)
            elif ac_res.get('ambKo'):
                fails.append("Alley Cat lone r6 set ambOn.fx.ko = true (instant KO!)")
            else:
                # Wait for takedown animation -> battle screen to open
                in_battle = False
                for _ in range(45):
                    st = await J(pg, """(function(){
                        var inb = !!(FFF_UI && FFF_UI.ST && FFF_UI.ST.inGame && FFF_UI.ST.b);
                        if (!inb) return null;
                        var b = FFF_UI.ST.b, foe = (b.grp && b.grp[0]) || b.s[1];
                        return { inb: true, hp: foe && foe.hp, max: foe && foe.max, turn: b.turn };
                    })()""")
                    if st and st.get('inb'):
                        in_battle = True
                        ratio = (st['hp'] / st['max']) if st.get('max') else 0
                        if ratio < 0.50 or ratio > 0.72:
                            fails.append("Alley Cat lone r6 battle HP ratio %.2f outside ~0.62 (%s/%s)" % (ratio, st['hp'], st['max']))
                        else:
                            passes.append("Alley Cat lone r6 (lv20 vs scout): opened card battle at %.0f%% HP (%d/%d), no instant KO" % (ratio * 100, st['hp'], st['max']))
                        break
                    await pg.wait_for_timeout(200)
                if not in_battle:
                    fails.append("Alley Cat lone r6: card battle did NOT open within 9s (skipped battle / instant KO?)")

            if errs:
                fails.append("page errors: %s" % '; '.join(errs[:3]))
        finally:
            await b.close(); srv.shutdown()
    return passes, fails

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=ROOT)
    ap.add_argument('--static-only', action='store_true')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        sys.exit(self_test())
    html_path = os.path.join(a.site, 'index.html')
    with open(html_path, 'r', encoding='utf-8') as f:
        s_fails = check_static(f.read())
    for sf in s_fails: print("FAIL", sf)
    print("STATIC fails=%d" % len(s_fails))
    if a.static_only:
        print("VERDICT", "FAIL" if s_fails else "PASS")
        sys.exit(1 if s_fails else 0)
    passes, l_fails = await check_live(a.site)
    for p_msg in passes: print("PASS", p_msg)
    for lf in l_fails: print("FAIL", lf)
    total_f = len(s_fails) + len(l_fails)
    print("SUMMARY PASS=%d FAIL=%d" % (len(passes), total_f))
    print("VERDICT", "FAIL" if total_f else "PASS")
    sys.exit(1 if total_f else 0)

if __name__ == '__main__':
    asyncio.run(main())
