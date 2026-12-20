#!/workspace/pwenv/bin/python3
"""GG-266 guardrail (Issue #48): Alley stealth fixes & Option C close-pair Alley Cat ambush.
1) Stuck '?' alert bubbles: cleared cleanly in both afterFight() and normal '?' timer expiry (wsQ & hrLock)
   across all 3 stealth-engine copies (guard state + cone + visible DOM .wbub2 '?' bubble).
2) Post-win warp: PRE updated on sneak strikes and cleared on front strikes, spotted/closeFight, cancels,
   room leaves, and escapes/losses across all 3 copies; backToPre() capped to <= 160px of the downed guard;
   live win verifies no entrance reload/warp.
3) Option C close-pair Alley Cat ambush (locked by Erik):
   - Alley Cat NEVER instant-KOs or skips a battle (silent KOs belong only to Cheap Shot).
   - Isolated guard (no live non-scout buddy within 95-105px, CFG.pairR=100) -> 1v1 Alley Cat battle,
     struck target at 62% HP, Ryo goes first.
   - Shoulder-to-shoulder pair (live non-scout buddy within <= 100px) -> 2-enemy Alley Cat battle,
     struck target at 62% HP, startled buddy at 80-85% HP (82%), Ryo goes first; winning downs both
     guards cleanly with no stuck '?' bubble and no entrance warp.
Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/gg266_check.py [--site DIR] [--static-only] [--self-test]
"""
import argparse, asyncio, json, os, re, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from sclib import serve, newpage, boot_ch2, J  # noqa: E402


def check_static(src):
    f = []

    def need3(pattern, label, regex=False):
        n = len(re.findall(pattern, src, re.S)) if regex else src.count(pattern)
        if n != 3:
            f.append(f"static ({label}): expected 3 stealth-engine copies, found {n}")

    # 1. CFG constants across all 3 copies
    need3(r"pairR:\s*(9[5-9]|10[0-5])\b", "CFG.pairR in 95..105", regex=True)
    need3(r"acK:\s*0\.62\b", "CFG.acK === 0.62", regex=True)
    need3(r"acBuddyK:\s*0\.8[0-5]\b", "CFG.acBuddyK in 0.80..0.85", regex=True)
    need3(r"preMax:\s*160\b", "CFG.preMax === 160", regex=True)

    # 2. Stuck "?" bubbles across all 3 copies
    need3("function clearQBub(f)", "clearQBub helper")
    need3("if (f.wsQ <= 0) { f.wsQ = 0; f.wq = ''; f.hrBack = 0; f.qm = 0; f.sus = 0; clearQBub(f);", "wsQ expiry clears state + DOM bubble")
    need3("if (f.hrLock <= 0) { f.hrLock = 0; f.hrBack = 0; f.qm = 0; f.sus = 0; clearQBub(f); coneDraw(f); }", "hrLock expiry clears state + DOM bubble")
    need3("backToPre(); clearQBub(null); hud();", "afterFight clears DOM ? bubbles")
    need3("o.hrLock = 0; o.wsQ = 0; o.wsX = 0; o.wq = ''; o.hrBack = 0; o.hT = 0; o.qCd = 0; o.qm = 0; o.sus = 0;", "afterFight resets live guard ? state")
    need3("if (was === KEY) { PRE = null; LASTQ = null; clearQBub(null);", "room leave clears PRE, LASTQ, and ? bubbles")

    # 3. Post-win warp (PRE lifecycle + <= 160px cap in backToPre) across all 3 copies
    need3("if (LASTQ.s && Math.hypot(p[0] - LASTQ.s.x, p[1] - LASTQ.s.y) > (CFG.preMax || 160)) { evw('ret:pre:skip:far'); return; }", "backToPre <= 160px cap")
    need3("if (via === 'sneak') { var td0 = W.opnTD && W.opnTD.q === q && W.opnTD.x0 != null ? [W.opnTD.x0, W.opnTD.y0] : [W.ryo.x, W.ryo.y];", "PRE updated on sneak strike")
    need3("if (side === 'front') { PRE = null;", "PRE cleared on front strike")
    need3("if (inRoom() && why !== 'td') PRE = null;", "PRE cleared on sneak cancel")
    need3("var rTd = opnTD(q); if (!W.ambOn && !W.dgFight) PRE = null;", "PRE cleared on canceled opnTD strike")
    need3("var rBk = st0.call(this, q, via, 'back'); if (!W.ambOn && !W.dgFight) PRE = null;", "PRE cleared on canceled back strike")
    need3("if (!win || (st && st.escaped)) PRE = null;", "PRE cleared on escape/loss")

    # 4. Option C close-pair Alley Cat ambush across all 3 copies
    need3("function acPack(f) { var r = CFG.pairR || 100;", "acPack helper")
    need3("var isAc = !!(W.ambOn && W.ambOn.q === primary && W.ambOn.side === 'back'); g = (isAc ? acPack(primary) : pull(primary)).filter(alive);", "noticedPack Option C acPack")
    need3("if (W.wsNoKO) { if (W.wsAlley && side === 'back') return { k: CFG.acK || 0.62 }; var fx = af0.call(this, side, Math.max(d, -1)); return (fx && fx.ko) ? { k: side === 'back' ? (CFG.acK || 0.62) : 0.8 } : fx; }", "ambFx never instant-KOs on Alley Cat")
    need3("if (!w2 && !ctx.wsCaught && ctx.amb && ctx.amb.side === 'back') { ctx.wsAc = 1; ctx.amb.k = CFG.acK || 0.62; if ((grp || []).length >= 2) ctx.amb.buddyK = CFG.acBuddyK || 0.82; ctx.freeOpen = 1; }", "fight sets wsAc + 62%/82% + freeOpen")
    need3("if (c && c.ws && c.wsAc && b && b.grp && !c._wsAcHpDone)", "startMatch applies Option C per-foe HP + turn=0")
    need3("b.turn = 0; evw('ac:hp:'", "startMatch enforces Ryo first turn")

    return f


def node_check(site):
    src = open(os.path.join(site, "index.html"), encoding="utf-8").read()
    blocks = re.findall(r"<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>", src, re.S)
    n = 0
    bad = []
    for attrs, body in blocks:
        if re.search(r'type\s*=\s*["\'](?!text/javascript|module)', attrs):
            continue
        n += 1
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as t:
            t.write(body)
            name = t.name
        r = subprocess.run(["node", "--check", name], capture_output=True, text=True)
        os.unlink(name)
        if r.returncode:
            bad.append(r.stderr.strip().splitlines()[-1][:200] if r.stderr.strip() else "node --check failed")
    return n, bad


def self_test():
    src = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    base = check_static(src)
    cases = [
        ("only 2 of 3 copies have clearQBub", src.replace("function clearQBub(f)", "function _removedClearQBub(f)", 1), "clearQBub helper"),
        ("wsQ expiry does not clear DOM bubble", src.replace("clearQBub(f); if (sight(f) > 0)", "if (sight(f) > 0)", 1), "wsQ expiry"),
        ("afterFight missing clearQBub(null)", src.replace("backToPre(); clearQBub(null); hud();", "backToPre(); hud();", 1), "afterFight clears DOM"),
        ("backToPre missing 160px cap", src.replace("if (LASTQ.s && Math.hypot(p[0] - LASTQ.s.x, p[1] - LASTQ.s.y) > (CFG.preMax || 160)) { evw('ret:pre:skip:far'); return; }", "", 1), "160px cap"),
        ("PRE not updated on sneak strike", src.replace("if (via === 'sneak') { var td0 = W.opnTD && W.opnTD.q === q && W.opnTD.x0 != null ? [W.opnTD.x0, W.opnTD.y0] : [W.ryo.x, W.ryo.y];", "if (via !== 'sneak') {", 1), "sneak strike"),
        ("PRE not cleared on escape/loss", src.replace("if (!win || (st && st.escaped)) PRE = null;", "", 1), "escape/loss"),
        ("noticedPack reverts to zone pull", src.replace("g = (isAc ? acPack(primary) : pull(primary)).filter(alive);", "g = pull(primary).filter(alive);", 1), "acPack"),
        ("ambFx allows instant-KO", src.replace("if (W.wsAlley && side === 'back') return { k: CFG.acK || 0.62 };", "", 1), "instant-KO"),
        ("acBuddyK out of 80-85% range", src.replace("acBuddyK: 0.82", "acBuddyK: 0.62", 1), "acBuddyK"),
        ("Ryo first turn removed", src.replace("b.turn = 0; evw('ac:hp:'", "evw('ac:hp:'", 1), "Ryo first turn"),
    ]
    bad = []
    if base:
        bad.append("live index.html failed static checks: " + "; ".join(base))
    for name, mutated, needle in cases:
        got = check_static(mutated)
        if not any(needle in x for x in got):
            bad.append(f"self-test did NOT catch {name!r} (got {got})")
    print(f"SELF-TEST: {len(cases) - len(bad)}/{len(cases)} negative cases caught")
    for b in bad:
        print("  FAIL:", b)
    return 1 if bad else 0


async def run_live(site):
    from playwright.async_api import async_playwright
    results = []
    errs = []
    srv = None
    br = None
    try:
        async with async_playwright() as pw:
            srv, br, ctx, pg = await boot_ch2(pw, site, errs)

            # Enter Wagashi Row cleanly with Alley Cat + Cheap Shot unlocked and high player level
            await J(pg, "(function(){"
                "var c2 = c2S(); c2.e = c2.e || {}; c2.e.ws = { st: 'live' }; c2.f = {};"
                "SAVE.opn = SAVE.opn || {}; SAVE.opn.alley = 1; SAVE.opn.cheap = 1; SAVE.bondLv = 5;"
                "if (root.FFF_S2 && FFF_S2.setStg) FFF_S2.setStg('wst');"
                "c2Go('wagast', [300, 1740, 3]); return 1; })()")
            await pg.wait_for_timeout(500)
            setup2 = await J(pg, "({ room: c2Room(), men: root.FFF_WST ? FFF_WST.men() : [], cfg: root.FFF_WST ? FFF_WST.CFG : null })")
            ok_enter = setup2["room"] == "wagast" and len(setup2["men"]) >= 7
            results.append(("enter_wagast", ok_enter, f"room={setup2['room']} men={len(setup2['men'])}"))
            if not ok_enter:
                return results

            # ---- TEST 1: Stuck '?' bubbles (normal timer expiry + afterFight) ----
            t1 = await J(pg, "(function(){"
                "var f = W.dgF.filter(function(o){ return o.key === 'ws_r1'; })[0];"
                "if (!f) return { err: 'no ws_r1' };"
                "W.ryo.x = 405; W.ryo.y = 1652; place(W.ryo, 0);"
                "f.wsQ = 0.15; f.wq = 'edge'; f.qm = 1; f.sus = 0.6;"
                "bubbleOn(f.s, '?'); FFF_WST.frame(0.001);"
                "var beforeBub = document.querySelectorAll('.wbub2').length;"
                "var beforeConeQ = f.cone.classList.contains('q');"
                "FFF_WST.frame(0.1); FFF_WST.frame(0.1);"
                "var afterExpBub = Array.from(document.querySelectorAll('.wbub2')).filter(function(b){ return (b.textContent||'').trim()==='?'; }).length;"
                "var afterExpWsQ = f.wsQ, afterExpQm = f.qm, afterExpConeQ = f.cone.classList.contains('q');"
                "f.wsQ = 0.5; f.hrLock = 1.2; f.wq = 'walk'; f.qm = 1; f.sus = 0.7;"
                "bubbleOn(f.s, '?'); FFF_WST.frame(0.001);"
                "var preAfBub = document.querySelectorAll('.wbub2').length;"
                "FFF_WST.afterFight();"
                "var postAfBub = Array.from(document.querySelectorAll('.wbub2')).filter(function(b){ return (b.textContent||'').trim()==='?'; }).length;"
                "return { beforeBub: beforeBub, beforeConeQ: beforeConeQ, afterExpBub: afterExpBub, afterExpWsQ: afterExpWsQ, afterExpQm: afterExpQm, afterExpConeQ: afterExpConeQ, preAfBub: preAfBub, postAfBub: postAfBub, postAfWsQ: f.wsQ, postAfHr: f.hrLock, postAfQm: f.qm, postAfConeQ: f.cone.classList.contains('q') };"
                "})()")
            ok_q_exp = (t1.get("beforeBub", 0) >= 1 and t1.get("beforeConeQ") and
                        t1.get("afterExpBub") == 0 and t1.get("afterExpWsQ") == 0 and
                        t1.get("afterExpQm") == 0 and not t1.get("afterExpConeQ"))
            ok_q_af = (t1.get("preAfBub", 0) >= 1 and t1.get("postAfBub") == 0 and
                       t1.get("postAfWsQ") == 0 and t1.get("postAfHr") == 0 and
                       t1.get("postAfQm") == 0 and not t1.get("postAfConeQ"))
            results.append(("q_bubble_normal_expiry", ok_q_exp, json.dumps(t1)))
            results.append(("q_bubble_afterFight", ok_q_af, json.dumps(t1)))

            # ---- TEST 2: Option C isolated guard Alley Cat (1v1, 62% HP, Ryo first, no instant-KO, no warp) ----
            t2_pack = await J(pg, "({ r1: FFF_WST.acPackOf('ws_r1'), r6: FFF_WST.acPackOf('ws_r6'), r7: FFF_WST.acPackOf('ws_r7') })")
            ok_packs = (t2_pack["r1"] == ["ws_r1"] and
                        t2_pack["r6"] == ["ws_r6", "ws_r7"] and
                        t2_pack["r7"] == ["ws_r7", "ws_r6"])
            results.append(("option_c_acPack_radius", ok_packs, json.dumps(t2_pack)))

            await J(pg, "(function(){"
                "var f = W.dgF.filter(function(o){ return o.key === 'ws_r1'; })[0];"
                "W.ryo.x = f.s.x + 42; W.ryo.y = f.s.y; place(W.ryo, 0);"
                "f.fa = Math.PI; f.wsQ = 0; f.hrLock = 0;"
                "FFF_WST.setPre([300, 1772]);"
                "ambStrike(f, 'tap', 'back'); return 1; })()")
            await pg.wait_for_function("() => window.FFF_UI && FFF_UI.ST && FFF_UI.ST.inGame && FFF_UI.ST.b && FFF_UI.ST.b.grp", timeout=12000)
            await pg.wait_for_timeout(150)
            t2_battle = await pg.evaluate("""() => {
                const b = FFF_UI.ST.b;
                return {
                    inGame: !!FFF_UI.ST.inGame,
                    n: b.grp.length,
                    foes: b.grp.map(g => ({ ch: g.ch, hp: g.hp, max: g.max, pct: Math.round(g.hp * 100 / g.max) })),
                    turn: b.turn,
                    freeOpen: !!b.freeOpen
                };
            }""")
            ok_iso_battle = (t2_battle["inGame"] and t2_battle["n"] == 1 and
                             t2_battle["foes"][0]["hp"] == max(1, round(t2_battle["foes"][0]["max"] * 0.62)) and
                             t2_battle["turn"] == 0 and t2_battle["freeOpen"])
            results.append(("option_c_isolated_1v1_62pct_ryo_first", ok_iso_battle, json.dumps(t2_battle)))

            # Win isolated battle cleanly and verify no warp + no stuck '?'
            await pg.evaluate("""() => {
                const b = FFF_UI.ST.b;
                b.grp.forEach(g => { g.hp = 0; });
                b.over = true; b.winner = 0;
                FFF_UI.endMatch();
            }""")
            # The story-win result is the STREET CLEARED panel; its Continue (.smr-go) returns to the street.
            await pg.wait_for_selector(".smr-go", state="visible", timeout=20000)
            await pg.wait_for_timeout(400)
            await pg.click(".smr-go")
            await pg.wait_for_function("() => !document.querySelector('.smr-go')", timeout=10000)
            await pg.wait_for_timeout(600)
            t2_after = await J(pg, "(function(){"
                "var d = Math.hypot(W.ryo.x - 215, W.ryo.y - 1500);"
                "var dEnt = Math.hypot(W.ryo.x - 300, W.ryo.y - 1772);"
                "var qBubs = Array.from(document.querySelectorAll('.wbub2')).filter(function(b){ return (b.textContent||'').trim()==='?'; }).length;"
                "return { room: c2Room(), rx: Math.round(W.ryo.x), ry: Math.round(W.ryo.y), distGuard: Math.round(d), distEnt: Math.round(dEnt), r1Down: !!c2S().f.ws_r1, qBubs: qBubs, pre: FFF_WST.pre() };"
                "})()")
            ok_iso_win = (t2_after["room"] == "wagast" and t2_after["r1Down"] and
                          t2_after["distGuard"] <= 160 and t2_after["distEnt"] > 160 and
                          t2_after["qBubs"] == 0 and t2_after["pre"] is None)
            results.append(("post_win_no_warp_isolated", ok_iso_win, json.dumps(t2_after)))

            # ---- TEST 3: backToPre() hard <= 160px cap ----
            t3_cap = await J(pg, "(function(){"
                "W.ryo.x = 215; W.ryo.y = 1540; place(W.ryo, 0);"
                "FFF_WST.setPre([300, 1772]);"
                "FFF_WST.backToPre();"
                "var farRx = Math.round(W.ryo.x), farRy = Math.round(W.ryo.y), farPre = FFF_WST.pre();"
                "FFF_WST.setPre([265, 1540]);"
                "FFF_WST.backToPre();"
                "var nearRx = Math.round(W.ryo.x), nearRy = Math.round(W.ryo.y), nearPre = FFF_WST.pre();"
                "return { farRx: farRx, farRy: farRy, farPre: farPre, nearRx: nearRx, nearRy: nearRy, nearPre: nearPre };"
                "})()")
            ok_cap = (t3_cap["farRx"] == 215 and t3_cap["farRy"] == 1540 and t3_cap["farPre"] is None and
                      t3_cap["nearRx"] == 265 and t3_cap["nearRy"] == 1540 and t3_cap["nearPre"] is None)
            results.append(("backToPre_160px_cap", ok_cap, json.dumps(t3_cap)))

            # Dismiss the post-win Aoi line, if one is up, before the next strike.
            for _i in range(8):
                if not await J(pg, "!!W.dlg"):
                    break
                await pg.evaluate("() => { const n = document.querySelector('#wdlg.on .next') || document.querySelector('#wdlg.on'); if (n) n.click(); }")
                await pg.wait_for_timeout(400)
            results.append(("post_win_dialogue_cleared", not await J(pg, "!!W.dlg"), "dlg=%s" % await J(pg, "!!W.dlg")))

            # ---- TEST 4: Option C shoulder-to-shoulder pair (r6 & r7 at 70px -> 2-enemy battle 62% / 82%, Ryo first, both downed) ----
            await J(pg, "(function(){"
                "W.fightT = 0; W.busy = false; W.ambOn = null; W.wsSeen = 0; var f = W.dgF.filter(function(o){ return o.key === 'ws_r6'; })[0];"
                "W.ryo.x = f.s.x; W.ryo.y = f.s.y + 42; place(W.ryo, 0);"
                "f.fa = -Math.PI / 2; f.wsQ = 0; f.hrLock = 0;"
                "var f7 = W.dgF.filter(function(o){ return o.key === 'ws_r7'; })[0];"
                "if (f7) { f7.wsQ = 0.4; bubbleOn(f7.s, '?'); }"
                "opnTD(f); return 1; })()")
            await pg.wait_for_function("() => window.FFF_UI && FFF_UI.ST && FFF_UI.ST.inGame && FFF_UI.ST.b && FFF_UI.ST.b.grp", timeout=12000)
            await pg.wait_for_timeout(150)
            t4_battle = await pg.evaluate("""() => {
                const b = FFF_UI.ST.b;
                return {
                    inGame: !!FFF_UI.ST.inGame,
                    n: b.grp.length,
                    foes: b.grp.map(g => ({ ch: g.ch, hp: g.hp, max: g.max, pct: Math.round(g.hp * 100 / g.max) })),
                    turn: b.turn,
                    freeOpen: !!b.freeOpen
                };
            }""")
            ok_pair_battle = (t4_battle["inGame"] and t4_battle["n"] == 2 and
                              t4_battle["foes"][0]["hp"] == max(1, round(t4_battle["foes"][0]["max"] * 0.62)) and
                              80 <= t4_battle["foes"][1]["pct"] <= 85 and
                              t4_battle["foes"][1]["hp"] == max(1, round(t4_battle["foes"][1]["max"] * 0.82)) and
                              t4_battle["turn"] == 0 and t4_battle["freeOpen"])
            results.append(("option_c_pair_2v1_62_82_ryo_first", ok_pair_battle, json.dumps(t4_battle)))

            # Win pair battle and verify BOTH r6 and r7 are downed, no warp, no stuck '?'
            await pg.evaluate("""() => {
                const b = FFF_UI.ST.b;
                b.grp.forEach(g => { g.hp = 0; });
                b.over = true; b.winner = 0;
                FFF_UI.endMatch();
            }""")
            # The story-win result is the STREET CLEARED panel; its Continue (.smr-go) returns to the street.
            await pg.wait_for_selector(".smr-go", state="visible", timeout=20000)
            await pg.wait_for_timeout(400)
            await pg.click(".smr-go")
            await pg.wait_for_function("() => !document.querySelector('.smr-go')", timeout=10000)
            await pg.wait_for_timeout(600)
            t4_after = await J(pg, "(function(){"
                "var d = Math.hypot(W.ryo.x - 230, W.ryo.y - 262);"
                "var dEnt = Math.hypot(W.ryo.x - 300, W.ryo.y - 1772);"
                "var qBubs = Array.from(document.querySelectorAll('.wbub2')).filter(function(b){ return (b.textContent||'').trim()==='?'; }).length;"
                "return { room: c2Room(), rx: Math.round(W.ryo.x), ry: Math.round(W.ryo.y), distGuard: Math.round(d), distEnt: Math.round(dEnt), r6Down: !!c2S().f.ws_r6, r7Down: !!c2S().f.ws_r7, qBubs: qBubs, pre: FFF_WST.pre() };"
                "})()")
            ok_pair_win = (t4_after["room"] == "wagast" and t4_after["r6Down"] and t4_after["r7Down"] and
                           t4_after["distGuard"] <= 160 and t4_after["distEnt"] > 1000 and
                           t4_after["qBubs"] == 0 and t4_after["pre"] is None)
            results.append(("option_c_pair_win_both_down_no_warp", ok_pair_win, json.dumps(t4_after)))

            if errs:
                results.append(("zero_console_errors", False, "; ".join(errs[:5])))
            else:
                results.append(("zero_console_errors", True, "0 errors"))
    finally:
        if br:
            await br.close()
        if srv:
            srv.shutdown()
    return results

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=ROOT)
    ap.add_argument("--static-only", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    args = ap.parse_args()

    if args.self_test:
        sys.exit(self_test())

    src = open(os.path.join(args.site, "index.html"), encoding="utf-8").read()
    sf = check_static(src)
    n_js, js_bad = node_check(args.site)
    fails = list(sf) + [f"node --check: {x}" for x in js_bad]

    p_cnt = (23 - len(sf)) + (1 if not js_bad else 0)
    f_cnt = len(fails)

    print(f"STATIC: {'PASS' if not sf else 'FAIL'} ({23 - len(sf)}/23 checks)")
    for x in sf:
        print("  FAIL:", x)
    print(f"NODE_CHECK: {'PASS' if not js_bad else 'FAIL'} ({n_js} inline script blocks)")
    for x in js_bad:
        print("  FAIL:", x)

    if not args.static_only and not fails:
        live = asyncio.run(run_live(args.site))
        for name, ok, detail in live:
            if ok:
                p_cnt += 1
                print(f"  PASS  {name}: {detail}")
            else:
                f_cnt += 1
                fails.append(f"live {name}: {detail}")
                print(f"  FAIL  {name}: {detail}")

    print(f"SUMMARY: {p_cnt} PASS / {f_cnt} FAIL")
    sys.exit(1 if f_cnt else 0)


if __name__ == "__main__":
    main()
