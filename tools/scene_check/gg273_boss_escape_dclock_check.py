#!/workspace/pwenv/bin/python3
"""GG-273 + GGD-462 Guardrail:
  Part A — Post-clear dclock floor card-stack collectible (dhCards):
    * One-time non-battle lore + yen pickup (never battle cards or Spirit Essence).
    * Lighter lore sparkle ('look', never bright quest tier) aligned directly on hotspot (0px drift).
    * Persisted in save state; sparkle disappears on pickup and stays gone on room re-entry.
  Part B — Ch1 & Ch2 Boss Defeat Auto-Load & Boss Escape (GG-273):
    * Unbeaten boss-room save redirect (auto-save + manual save) across Ch1 & Ch2 while preserving ckKind === 'boss'.
    * Boss Escape odds strictly 40% (boss/mini-boss) and 25% (chapter-final), never 60%, all launches tagged.
    * Escaping any Ch1/Ch2 boss fight relocates Ryo & Aoi to the safe outside spot, unlocks controls, and saves there.

Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/gg273_boss_escape_dclock_check.py [--site DIR] [--static-only] [--capture-sheet PATH]
"""
import argparse
import asyncio
import json
import os
import re
import subprocess
import sys
import tempfile
from io import BytesIO

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from sclib import boot_ch1, boot_ch2, J, HUSH  # noqa: E402


def node_check(site):
    src = open(os.path.join(site, "index.html"), encoding="utf-8").read()
    blocks = re.findall(r"<script(?![^>]*\bsrc=)([^>]*)>(.*?)<\/script>", src, re.S)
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
            bad.append(r.stderr.strip().splitlines()[-1][:200] if r.stderr else "node --check failed")
    return n, bad


def check_static(site):
    src = open(os.path.join(site, "index.html"), encoding="utf-8").read()
    pb = open(os.path.join(site, "docs", "BOT_PLAYBOOK.md"), encoding="utf-8").read()
    results = []

    def rec(ok, name, detail=""):
        results.append((ok, name, detail))

    # 1. Central escChance + ID tables
    rec("var FINAL_BOSS_IDS = { gouki: 1, c2_boss: 1 };" in src, "static.final_boss_ids")
    rec("var BOSS_MINI_IDS = {" in src and "mb2_depot: 1" in src and "mb2_sento: 1" in src, "static.boss_mini_ids")
    rec("escChance(boss, ctx.mini, foes, ctx)" in src, "static.fight_uses_escChance_with_foes_ctx")

    # 2. Audit every Ch1 & Ch2 boss/mini-boss launch site for explicit tag (0 untagged 60% leaks)
    tagged_checks = [
        ("Ch1 Gouki (boss=true)", "fight(['gouki'], true"),
        ("Ch1 Relays (mini: m.id)", "fight([m.id], false, { mini: m.id })"),
        ("Ch1 Saeki hall_mon", "mini: 'hall_mon'"),
        ("Ch2 Central Tower c2_boss", "c2boss: k === 'roof' ? 1 : undefined"),
        ("Ch2 Masa mb2_depot", "s2sh: 1, mini: 'mb2_depot'"),
        ("Ch2 Goda mb2_sento (Jin route)", "jrk: 'goda', mini: 'mb2_sento'"),
        ("Ch2 JR.startFight forwards mini", "if (o.mini) ctx.mini = o.mini;"),
        ("Ch2 Jin mb2_game (gcback)", "mini: 'mb2_game'"),
        ("Ch2 Nails mb2_arcade (cadoor)", "mini: 'mb2_arcade'"),
        ("Ch2 Kaneda c2_doorman", "nqk: 'nq_d', mini: 'c2_doorman'"),
        ("Ch2 Kaji lookout", "s2lk: 1, mini: 'nq_kaji'"),
        ("Ch2 Kaji quay", "s2qy: 1, freeOpen: 1, mini: 'nq_kaji'"),
        ("Ch2 Sada garage", "s2gg: 1, mini: 'nq_sada'"),
        ("Ch2 Sada approach", "s2ap: 1, freeOpen: 1, mini: 'nq_sada'"),
        ("Ch2 Punk Tetsu ckoff #1", "dgk: 'ck6', flv: 7, mini: 'chinpira1', ckOffice: 1, joinIn: { id: 'ck_dealer'"),
        ("Ch2 Punk Tetsu ckoff #2", "dgk: 'ck6', flv: 7, mini: 'chinpira1', ckOffice: 1, joinIn: tip"),
        ("Ch2 Punk Tetsu ckoff #3 (P6)", "startFight('ckoff', ['chinpira1'], { bt: 'ckoff', ctx: { flv: 7, mini: 'chinpira1'"),
        ("Ch2 Punk Tetsu ckoff #4 (CA)", "dgk: 'ck6', flv: 7, mini: 'chinpira1', ckOffice: 1, caTet: 1"),
        ("Ch2 Flip cahold", "dgk: 'ca_hold_flip', flv: 8, mini: 'n13flip'"),
        ("Ch2 Ban Shigure rematch", "dgk: 'banre', flv: 8, mini: 'enforcer', c2ban: 1"),
    ]
    for label, needle in tagged_checks:
        rec(needle in src, f"static.tag.{label}")

    # 3. Unbeaten boss-room save redirect & post-escape relocation
    for rkey in ["dl_archive", "am_stage", "cf_dining", "sf_track", "gy_arena"]:
        rec(f"{rkey}:" in src and "var CH1_BOSS_ROOMS = {" in src, f"static.ch1_boss_room.{rkey}")
    for rkey in ["dshut", "sento", "arcade", "gcback", "ckoff", "roof", "cadoor", "cahold"]:
        rec(f"c2BossRoomReg('{rkey}'" in src, f"static.ch2_boss_room.{rkey}")
    rec("r = bossRoomUnbeatenSave(r);" in src, "static.intSaveAt_unbeaten_redirect")
    rec("bossEscapeRelocate(W.inside.id);" in src, "static.escaped_relocates_outside")
    rec("if (st0.escaped && (c.caHold || c.caDoor)) {" in src, "static.heist_escape_skips_holdout_doorscene")
    rec("decal('dhCards', 470, 500, 200, 90, 1, pCards); decal('dhCards2', 190, 690, 180, 60, 1, pCards);" in src, "static.dhCards.floor_decals_below_sprite_layer")

    # 4. dclock dhCards never grants battle card or Spirit Essence
    m_col = re.search(r"function collectCards\(\)\s*\{.*?\n  \}", src, re.S)
    col_body = m_col.group(0) if m_col else ""
    rec(bool(col_body), "static.dhCards.collectCards_present")
    forbid_card = not re.search(r"k\s*:\s*['\"]card['\"]|STORY\.grant|dropFor|dropEither|SAVE\.ess|\bess\b", col_body)
    rec(forbid_card, "static.dhCards.no_battle_card_or_essence", "clean non-battle pickup" if forbid_card else "FORBIDDEN card/essence ref")
    rec("glintAt((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 'look', 'dh:cards');" in src, "static.dhCards.light_lore_sparkle_aligned")

    # 5. BOT_PLAYBOOK.md documents GG-273
    rec("Boss Defeat Auto-Load & Boss Escape (GG-273" in pb and "40%" in pb and "25%" in pb, "static.playbook.gg273_documented")

    # 6. node --check
    n_blocks, bad = node_check(site)
    rec(len(bad) == 0 and n_blocks > 0, "static.node_check", f"{n_blocks} JS blocks" if not bad else "; ".join(bad))

    return results


SNAP_JS = """(function () {
  var d = document.getElementById('wdlg');
  var dlgOn = !!(d && d.classList.contains('on'));
  var g = document.getElementById('game');
  var st = root.FFF_UI && FFF_UI.ST;
  return {
    room: W.inside && W.inside.id,
    c2: (typeof c2Room === 'function') ? c2Room() : null,
    dlgOn: dlgOn,
    dlgText: dlgOn ? (d.textContent || '').replace(/\\s+/g, ' ').slice(0, 90) : '',
    battle: !!(g && g.classList.contains('on')) || !!(st && st.inGame && st.b && !st.b.over),
    unlocked: !W.busy && !W.dlg && !W.cut && !W.c2busy && !!W.on,
    ryo: [Math.round(W.ryo.x), Math.round(W.ryo.y)],
    aoi: [Math.round(W.aoi.x), Math.round(W.aoi.y)]
  };
})()"""


async def advance_dialogues(pg, n=30):
    for _ in range(n):
        info = await pg.evaluate("() => { const d=document.getElementById('wdlg'); const on=!!(d&&d.classList.contains('on')); if(!on) return {on}; const all=Array.from(d.querySelectorAll('button')).filter(x=>x.offsetParent!==null); return {on, btns: all.map(x=>[x.className,x.textContent.trim().slice(0,25)])}; }")
        if info.get("on"):
            bt = info.get("btns") or []
            pick = None
            for idx, (c, t) in enumerate(bt):
                if "bondopt" in c:
                    pick = idx
                    break
            if pick is None:
                for idx, (c, t) in enumerate(bt):
                    if t.startswith("Next") or t.startswith("OK") or t.startswith("Got it"):
                        pick = idx
                        break
            if pick is not None:
                await pg.evaluate("(i) => { const d=document.getElementById('wdlg'); Array.from(d.querySelectorAll('button')).filter(x=>x.offsetParent!==null)[i].click(); }", pick)
        await pg.wait_for_timeout(250)
    return not await pg.evaluate("() => { const d=document.getElementById('wdlg'); return !!(d&&d.classList.contains('on')); }")



async def run_live(site, capture_sheet=None):
    from playwright.async_api import async_playwright
    results = []
    shots = {}
    errs = []

    def rec(ok, name, detail=""):
        results.append((ok, name, detail))

    async with async_playwright() as p:
        # ------------------------------------------------------------------
        # LIVE 1: Ch1 unbeaten boss-room save redirect + defeat auto-load + boss escape
        # ------------------------------------------------------------------
        srv1, b1, ctx1, pg1 = await boot_ch1(p, site, errs)
        try:
            await J(pg1, "root.FFF_SWIRL_MS = 0; root.FFF_WAVE_BANNER = false; 1")
            ch1_res = await J(pg1, """(function () {
              SAVE.mb = SAVE.mb || {}; delete SAVE.mb.mb_lib;
              SAVE.intro = 1;
              intGo('dl_archive', { at: INT.dl_archive['in'] });
              W.busy = false; W.dlg = false; W.cut = false; W.dgFight = null;
              save();
              var autoSaved = JSON.parse(localStorage.getItem('fff_world') || '{}');
              slotWrite(1);
              var slot1 = slotRead(1) || {};
              load(); titleReset(); enter(true);
              return {
                autoInt: autoSaved.int,
                slot1Int: slot1.int,
                afterLoadRoom: W.inside && W.inside.id,
                afterLoadUnlocked: !W.busy && !W.dlg && !W.cut
              };
            })()""")
            ok_ch1_save = (
                isinstance(ch1_res, dict)
                and (ch1_res.get("autoInt") or {}).get("id") == "dl_ante"
                and (ch1_res.get("slot1Int") or {}).get("id") == "dl_ante"
                and ch1_res.get("afterLoadRoom") == "dl_ante"
                and ch1_res.get("afterLoadUnlocked")
            )
            rec(ok_ch1_save, "live.ch1.unbeaten_boss_save_redirect_and_autoload", json.dumps(ch1_res))
            if capture_sheet:
                await pg1.wait_for_timeout(200)
                shots["ch1_autoload"] = await pg1.screenshot(type="png")

            ch1_esc = await J(pg1, """(function () {
              intGo('dl_archive', { at: INT.dl_archive['in'] });
              W.busy = false; W.dlg = false; W.cut = false; W.dgFight = null;
              escaped({ boss: false, mini: 'mb_lib', escaped: true, endHp: 30, endSpirit: 10, ctx: { dg: 'lib', mini: 'mb_lib' } });
              var saved = JSON.parse(localStorage.getItem('fff_world') || '{}');
              return {
                room: W.inside && W.inside.id,
                savedId: saved.int && saved.int.id,
                unlocked: !W.busy && !W.dlg && !W.cut && !!W.on,
                ryo: [Math.round(W.ryo.x), Math.round(W.ryo.y)],
                aoi: [Math.round(W.aoi.x), Math.round(W.aoi.y)]
              };
            })()""")
            ok_ch1_esc = (
                isinstance(ch1_esc, dict)
                and ch1_esc.get("room") == "dl_ante"
                and ch1_esc.get("savedId") == "dl_ante"
                and ch1_esc.get("unlocked")
            )
            rec(ok_ch1_esc, "live.ch1.boss_escape_lands_outside_and_saves", json.dumps(ch1_esc))
        finally:
            await b1.close()
            srv1.shutdown()

        # ------------------------------------------------------------------
        # LIVE 2: Ch2 Escape Odds (40%/25%), Unbeaten Boss Save Redirect + ckKind='boss',
        #         Live Masa Boss Escape -> dant, and Post-clear dclock dhCards
        # ------------------------------------------------------------------
        srv2, b2, ctx2, pg2 = await boot_ch2(p, site, errs)
        try:
            await J(pg2, "root.FFF_SWIRL_MS = 0; root.FFF_WAVE_BANNER = false; 1")

            odds_res = await J(pg2, """(function () {
              var G = root.FFF_GG273;
              return {
                ch1_mini_lib: G.escChance(false, 'mb_lib', ['mb_lib'], { mini: 'mb_lib' }),
                ch1_mini_saeki: G.escChance(false, 'hall_mon', ['hall_mon', 'drumg'], { mini: 'hall_mon' }),
                ch1_final_gouki: G.escChance(true, null, ['gouki'], {}),
                ch2_masa_tagged: G.escChance(false, 'mb2_depot', ['mb2_depot', 'c2_bosog'], { mini: 'mb2_depot' }),
                ch2_masa_id_guard: G.escChance(false, null, ['mb2_depot'], {}),
                ch2_goda: G.escChance(false, 'mb2_sento', ['mb2_sento'], { mini: 'mb2_sento' }),
                ch2_nails: G.escChance(false, 'mb2_arcade', ['mb2_arcade'], { mini: 'mb2_arcade' }),
                ch2_jin: G.escChance(false, 'mb2_game', ['mb2_game'], { mini: 'mb2_game' }),
                ch2_kaneda: G.escChance(false, 'c2_doorman', ['c2_doorman'], { mini: 'c2_doorman' }),
                ch2_kaji: G.escChance(false, 'nq_kaji', ['nq_kaji'], { mini: 'nq_kaji' }),
                ch2_sada: G.escChance(false, 'nq_sada', ['nq_sada'], { mini: 'nq_sada' }),
                ch2_tetsu: G.escChance(false, 'chinpira1', ['chinpira1'], { mini: 'chinpira1' }),
                ch2_flip: G.escChance(false, 'n13flip', ['n13flip'], { mini: 'n13flip' }),
                ch2_ban_rematch: G.escChance(false, 'enforcer', ['enforcer'], { mini: 'enforcer' }),
                ch2_final_c2boss: G.escChance(false, 'c2_boss', ['c2_boss'], { mini: 'c2_boss', c2boss: 1 }),
                ch2_final_id_guard: G.escChance(false, null, ['c2_boss'], {}),
                regular_bully: G.escChance(false, null, ['bully1'], {})
              };
            })()""")
            ok_odds = (
                isinstance(odds_res, dict)
                and odds_res.get("ch1_mini_lib") == 0.4
                and odds_res.get("ch1_mini_saeki") == 0.4
                and odds_res.get("ch1_final_gouki") == 0.25
                and odds_res.get("ch2_masa_tagged") == 0.4
                and odds_res.get("ch2_masa_id_guard") == 0.4
                and odds_res.get("ch2_goda") == 0.4
                and odds_res.get("ch2_nails") == 0.4
                and odds_res.get("ch2_jin") == 0.4
                and odds_res.get("ch2_kaneda") == 0.4
                and odds_res.get("ch2_kaji") == 0.4
                and odds_res.get("ch2_sada") == 0.4
                and odds_res.get("ch2_tetsu") == 0.4
                and odds_res.get("ch2_flip") == 0.4
                and odds_res.get("ch2_ban_rematch") == 0.4
                and odds_res.get("ch2_final_c2boss") == 0.25
                and odds_res.get("ch2_final_id_guard") == 0.25
                and odds_res.get("regular_bully") == 0.6
            )
            rec(ok_odds, "live.escape_odds_40_and_25", json.dumps(odds_res))

            ch2_save = await J(pg2, """(function () {
              var S = c2S(); S.e = S.e || {}; S.e.run_fac = 'arc';
              delete S.e.seal_depot; if (S.e.nq) delete S.e.nq.dep;
              if (SAVE.mb) delete SAVE.mb.mb2_depot;
              c2Go('dant', [420, 330, 0]);
              FFF_CKPT.save('boss', 'pre', 'boss');
              var ckSaved = JSON.parse(localStorage.getItem('fff_world') || '{}');
              intGo('c2_nq_dshut', { at: INT.c2_nq_dshut['in'] });
              W.busy = false; W.dlg = false; W.cut = false; W.dgFight = null;
              SV.ckKind = 'boss';
              save();
              SV.ckKind = '';
              var insideAuto = JSON.parse(localStorage.getItem('fff_world') || '{}');
              slotWrite(2);
              var insideSlot2 = slotRead(2) || {};
              load(); titleReset(); enter(true);
              return {
                ckSvK: ckSaved.svK,
                insideAutoInt: insideAuto.int,
                insideAutoSvK: insideAuto.svK,
                insideSlot2Int: insideSlot2.int,
                afterLoadRoom: W.inside && W.inside.id,
                afterLoadUnlocked: !W.busy && !W.dlg && !W.cut
              };
            })()""")
            ok_ch2_save = (
                isinstance(ch2_save, dict)
                and ch2_save.get("ckSvK") == "ck:boss"
                and (ch2_save.get("insideAutoInt") or {}).get("id") == "c2_nq_dant"
                and ch2_save.get("insideAutoSvK") == "ck:boss"
                and (ch2_save.get("insideSlot2Int") or {}).get("id") == "c2_nq_dant"
                and ch2_save.get("afterLoadRoom") == "c2_nq_dant"
                and ch2_save.get("afterLoadUnlocked")
            )
            rec(ok_ch2_save, "live.ch2.unbeaten_boss_save_redirect_and_ckboss", json.dumps(ch2_save))
            if capture_sheet:
                await pg2.wait_for_timeout(200)
                shots["ch2_autoload"] = await pg2.screenshot(type="png")

            # Live Masa boss battle -> verify live battle esc === 0.4, screenshot battle UI, then escape -> dant
            await J(pg2, """(function () {
              intGo('c2_nq_dshut', { at: INT.c2_nq_dshut['in'] });
              W.busy = false; W.dlg = false; W.cut = false; W.dgFight = null;
              fight(['mb2_depot', 'c2_boso', 'c2_boso'], false, { dg: 'c2', dgk: 's2_sh_0', dgks: ['s2_sh_0', 's2_sh_1', 's2_sh_2'], s2k: 's2_sh', s2: 1, s2sh: 1, mini: 'mb2_depot', _ru: 1 });
              return 1;
            })()""")
            await pg2.wait_for_function("() => !!(window.FFF_UI && FFF_UI.ST && FFF_UI.ST.inGame && FFF_UI.ST.b && FFF_UI.ST.story)", timeout=15000)
            await pg2.wait_for_timeout(300)
            live_battle_esc = await J(pg2, "({ esc: root.FFF_UI.ST.story.esc, mini: root.FFF_UI.ST.story.mini, room: W.inside && W.inside.id })")
            rec(isinstance(live_battle_esc, dict) and live_battle_esc.get("esc") == 0.4, "live.ch2.masa_battle_escape_chance_40pct", json.dumps(live_battle_esc))
            if capture_sheet:
                shots["masa_battle_esc"] = await pg2.screenshot(type="png")

            ch2_esc = await J(pg2, """(function () {
              var st = root.FFF_UI.ST.story;
              st.escaped = true;
              st.endHp = Math.max(10, SAVE.hp | 0);
              st.endSpirit = SAVE.sp | 0;
              root.FFF_UI.ST._leaveWhy = 'escape';
              root.FFF_UI.ST.inGame = false;
              document.querySelectorAll('.screen.on').forEach(function (el) { el.classList.remove('on'); });
              var wEl = document.getElementById('world'); if (wEl) wEl.classList.add('on');
              back(false, st);
              var saved = JSON.parse(localStorage.getItem('fff_world') || '{}');
              return {
                room: W.inside && W.inside.id,
                savedId: saved.int && saved.int.id,
                unlocked: !W.busy && !W.dlg && !W.cut && !!W.on,
                ryo: [Math.round(W.ryo.x), Math.round(W.ryo.y)],
                aoi: [Math.round(W.aoi.x), Math.round(W.aoi.y)]
              };
            })()""")
            ok_ch2_esc = (
                isinstance(ch2_esc, dict)
                and ch2_esc.get("room") == "c2_nq_dant"
                and ch2_esc.get("savedId") == "c2_nq_dant"
                and ch2_esc.get("unlocked")
            )
            rec(ok_ch2_esc, "live.ch2.masa_escape_lands_outside_dant_and_saves", json.dumps(ch2_esc))
            if capture_sheet:
                await pg2.wait_for_timeout(200)
                shots["masa_escaped_dant"] = await pg2.screenshot(type="png")

            # LIVE (PR #58 review Fix 1): Flip (cahold, caHold: 1) and Nails corridor (cadoor, caDoor: 1) escapes
            # must not trigger the heist loss re-entry (holdOut() / doorScene()) ~0.6 s later.
            await J(pg2, "(function(){var S=c2S();S.e=S.e||{};S.e.run_fac='arc';return 1})()")
            for label, room_key, enter_at, fight_js, boss_rooms, outside_id in [
                ("cahold_flip", "cahold", "[450, 320, 0]",
                 "fight(['n13flip'],false,{dg:'c2',dgk:'ca_hold_flip',flv:8,mini:'n13flip',caHold:1,_ru:1})",
                 ("c2_j6_cahold",), "c2_j6_castock"),
                ("cadoor_nails", "cadoor", "[450, 980, 3]",
                 "fight(['mb2_arcade'],false,{dg:'c2',dgk:'ca_nails_door',flv:9,mini:'mb2_arcade',caDoor:1,_ru:1})",
                 ("c2_j6_cadoor", "c2_arcade"), "c2_club"),
            ]:
                await advance_dialogues(pg2, 12)
                ent = await J(pg2, "(function(){try{W.busy=false;W.dlg=false;W.cut=false;FFF_S2P6.enterRoom('%s',%s);return 1}catch(e){return 'err '+e.message}})()" % (room_key, enter_at))
                await pg2.wait_for_timeout(900)
                await advance_dialogues(pg2, 12)
                started = await J(pg2, "(function(){W.busy=false;W.dlg=false;W.cut=false;%s;return 1})()" % fight_js)
                in_fight = False
                for _ in range(40):
                    await pg2.wait_for_timeout(400)
                    in_fight = await J(pg2, "!!(root.FFF_UI&&FFF_UI.ST&&FFF_UI.ST.inGame&&FFF_UI.ST.b&&!FFF_UI.ST.b.over&&FFF_UI.ST.story)")
                    if in_fight is True:
                        break
                await pg2.wait_for_timeout(800)
                fight_info = await J(pg2, "({ingame:!!root.FFF_UI.ST.inGame,esc:root.FFF_UI.ST.story&&root.FFF_UI.ST.story.esc,ctx:root.FFF_UI.ST.story&&JSON.stringify(root.FFF_UI.ST.story.ctx||{}),room:W.inside&&W.inside.id})")
                await J(pg2, "root.FFF_ESC_ROLL = 0; 1")
                clicked = False
                for _ in range(30):
                    try:
                        btn = pg2.locator('#btnRun')
                        if await btn.is_visible() and await btn.is_enabled():
                            await btn.click(timeout=2000)
                            clicked = True
                            break
                    except Exception:
                        pass
                    await pg2.wait_for_timeout(400)
                # sample for >= 4 s after the escape press (the old regression fired ~0.6-1.5 s later)
                samples = []
                for t in range(9):
                    await pg2.wait_for_timeout(500)
                    samples.append(await J(pg2, SNAP_JS))
                late = samples[2:]  # from ~1.5 s onward
                rooms = [x.get("room") for x in late if isinstance(x, dict)]
                dlg_texts = [x.get("dlgText") for x in late if isinstance(x, dict) and x.get("dlgOn")]
                replay = any(("Flip is in the Hold" in (d or "")) or ("Nails is at his toll" in (d or "")) for d in dlg_texts)
                ok_esc = (
                    str(ent) == "1" and in_fight is True and clicked
                    and isinstance(fight_info, dict) and fight_info.get("esc") == 0.4
                    and len(late) >= 6
                    and all(rm == outside_id for rm in rooms)
                    and not any(rm in boss_rooms for rm in rooms)
                    and not replay
                    and not dlg_texts
                    and not any(x.get("battle") for x in late if isinstance(x, dict))
                    and all(x.get("unlocked") for x in late if isinstance(x, dict))
                )
                rec(ok_esc, f"live.ch2.{label}_escape_stays_outside_4s_no_replay_no_restart_unlocked",
                    json.dumps({"enter": ent, "fight": fight_info, "clicked": clicked, "samples": [(round(0.5 * (i + 1), 1), x.get("room"), x.get("dlgOn"), x.get("dlgText"), x.get("battle"), x.get("unlocked")) for i, x in enumerate(samples) if isinstance(x, dict)]}))
                if capture_sheet:
                    shots[label] = await pg2.screenshot(type="png")
                await J(pg2, "root.FFF_ESC_ROLL = null; 1")

            # LIVE 3: Post-clear dclock dhCards collectible + lighter lore sparkle
            dclock_pre = await J(pg2, """(function () {
              var S = c2S(); S.e = S.e || {}; S.e.run_fac = 'arc'; S.e.seal_depot = 1;
              delete S.e.dh_cards_taken;
              if (SAVE.mb) delete SAVE.mb.c2_boss;
              c2Go('dclock', [570, 560, 3]);
              if (typeof GL === 'object') GL.force = 3;
              if (typeof glintSync === 'function') glintSync();
              var canvas = document.getElementById('dhCards');
              var spot = root.FFF_DHELD && FFF_DHELD.cardsSpot;
              var cx = spot ? (spot.r[0] + spot.r[2]) / 2 : null;
              var cy = spot ? (spot.r[1] + spot.r[3]) / 2 : null;
              var gl = [];
              if (typeof GL === 'object' && GL.n) {
                for (var gi = 0; gi < GL.n; gi++) gl.push({ x: GL.x[gi], y: GL.y[gi], k: GL.k[gi], key: GL.key[gi] });
              }
              var mine = gl.find(function (g) { return g && g.key === 'dh:cards'; }) || null;
              return {
                hasCanvas: !!canvas,
                avail: !!(root.FFF_DHELD && FFF_DHELD.cardsAvail()),
                spotCenter: [cx, cy],
                glint: mine ? { x: mine.x, y: mine.y, k: mine.k, key: mine.key } : null,
                drift: mine ? Math.hypot(mine.x - cx, mine.y - cy) : 999,
                itemsBefore: SAVE.items | 0,
                essBefore: SAVE.ess | 0,
                ownBefore: JSON.stringify(SAVE.own || {})
              };
            })()""")
            ok_dc_pre = (
                isinstance(dclock_pre, dict)
                and dclock_pre.get("hasCanvas")
                and dclock_pre.get("avail")
                and dclock_pre.get("glint") is not None
                and dclock_pre["glint"].get("k") != 4
                and dclock_pre.get("drift", 999) <= 0.5
            )
            rec(ok_dc_pre, "live.dclock.dhCards_lore_sparkle_aligned", json.dumps(dclock_pre))
            if capture_sheet:
                await pg2.wait_for_timeout(200)
                shots["dclock_pre"] = await pg2.screenshot(type="png")

            # PR #58 review Fix 2: floor time cards must render strictly below Ryo and Aoi.
            zinfo = await J(pg2, """(function () {
              function z(e) { return e ? getComputedStyle(e).zIndex : null; }
              var c1 = document.getElementById('dhCards'), c2 = document.getElementById('dhCards2');
              var wisp = document.getElementById('wisp');
              function under(card, spr) {
                if (!card || !spr) return false;
                var cz = parseFloat(z(card)), sz = parseFloat(z(spr));
                if (card.parentNode === spr.parentNode) return cz < sz;
                // card is a sibling of the sprite layer (#wisp): compare its z against the layer's z
                var layer = spr.parentNode;
                return !!layer && card.parentNode === layer.parentNode && cz < parseFloat(z(layer)) ;
              }
              return {
                dhCards: z(c1), dhCards2: z(c2),
                dhCardsParent: c1 && c1.parentNode.id, dhCards2Parent: c2 && c2.parentNode.id,
                ryo: z(W.ryo.el), aoi: z(W.aoi.el), ryoParent: W.ryo.el.parentNode.id, aoiParent: W.aoi.el.parentNode.id,
                wisp: z(wisp),
                cardsUnderRyo: under(c1, W.ryo.el), cardsUnderAoi: under(c1, W.aoi.el),
                cards2UnderRyo: under(c2, W.ryo.el), cards2UnderAoi: under(c2, W.aoi.el)
              };
            })()""")
            ok_z = (
                isinstance(zinfo, dict)
                and all(zinfo.get(k) for k in ("cardsUnderRyo", "cardsUnderAoi", "cards2UnderRyo", "cards2UnderAoi"))
                and float(zinfo.get("ryo")) > float(zinfo.get("dhCards"))
                and float(zinfo.get("aoi")) > float(zinfo.get("dhCards"))
            )
            rec(ok_z, "live.dclock.dhCards_zindex_strictly_below_ryo_and_aoi", json.dumps(zinfo))

            if capture_sheet:
                # clear the safe-room help tip + any dialogue, then stand Ryo and Aoi on the dhCards pile
                await advance_dialogues(pg2, 30)
                await pg2.wait_for_timeout(6000)
                await advance_dialogues(pg2, 10)
                await J(pg2, "(function(){W.ryo.x=535;W.ryo.y=575;W.ryo.dir=0;W.aoi.x=605;W.aoi.y=580;W.aoi.dir=0;W.trail=[];return 1})()")
                await pg2.wait_for_timeout(400)
                shots["dclock_on_cards"] = await pg2.screenshot(type="png")

            pick = await J(pg2, "(function(){var i0=SAVE.items|0,e0=SAVE.ess|0,o0=JSON.stringify(SAVE.own||{});c2ActC('dclock','dh_cards');return {yen:(SAVE.items|0)-i0,ess:(SAVE.ess|0)-e0,own:JSON.stringify(SAVE.own||{})===o0}})()")
            await pg2.wait_for_timeout(200)
            for _ in range(4):
                is_dlg = await pg2.evaluate("() => !!document.querySelector('#wdlg.on')")
                if not is_dlg:
                    break
                await pg2.evaluate("() => { var b = document.querySelector('#wdlg.on .wnext, #wdlg.on button, #wdlg.on'); if (b) b.click(); }")
                await pg2.wait_for_timeout(150)

            dclock_post = await J(pg2, f"""(function () {{
              var pre = {json.dumps(dclock_pre)};
              var saved = JSON.parse(localStorage.getItem('fff_world') || '{{}}');
              var takenNow = !!(c2S().e && c2S().e.dh_cards_taken);
              var glNow = []; if (typeof GL === 'object' && GL.n) {{ for (var gi = 0; gi < GL.n; gi++) if (GL.key[gi] === 'dh:cards') glNow.push(gi); }}
              var itemsAfter1 = SAVE.items | 0;
              var essAfter = SAVE.ess | 0;
              var ownAfter = JSON.stringify(SAVE.own || {{}});
              c2Go('dyard', [360, 320, 0]);
              c2Go('dclock', [570, 560, 3]);
              if (typeof glintSync === 'function') glintSync();
              var glReentry = []; if (typeof GL === 'object' && GL.n) {{ for (var gi2 = 0; gi2 < GL.n; gi2++) if (GL.key[gi2] === 'dh:cards') glReentry.push(gi2); }}
              c2ActC('dclock', 'dh_cards');
              var itemsAfter2 = SAVE.items | 0;
              return {{
                takenNow: takenNow,
                savedTaken: !!(saved.dg && saved.dg.c2 && saved.dg.c2.e && saved.dg.c2.e.dh_cards_taken),
                yenDelta: itemsAfter1 - pre.itemsBefore,
                secondPickupDelta: itemsAfter2 - itemsAfter1,
                essUnchanged: essAfter === pre.essBefore,
                ownUnchanged: ownAfter === pre.ownBefore,
                glintCountNow: glNow.length,
                glintCountReentry: glReentry.length,
                availAfter: !!(root.FFF_DHELD && FFF_DHELD.cardsAvail())
              }};
            }})()""")
            ok_dc_post = (
                isinstance(dclock_post, dict)
                and dclock_post.get("takenNow")
                and dclock_post.get("savedTaken")
                and pick.get("yen") == 200
                and dclock_post.get("secondPickupDelta") == 0
                and pick.get("ess") == 0
                and pick.get("own")
                and dclock_post.get("glintCountNow") == 0
                and dclock_post.get("glintCountReentry") == 0
                and not dclock_post.get("availAfter")
            )
            rec(ok_dc_post, "live.dclock.dhCards_pickup_persisted_no_card_sparkle_gone", json.dumps({"pickup": pick, **dclock_post}))
            if capture_sheet:
                await pg2.wait_for_timeout(200)
                await advance_dialogues(pg2, 30)
                await pg2.wait_for_timeout(5800)
                shots["dclock_post"] = await pg2.screenshot(type="png")
        finally:
            await b2.close()
            srv2.shutdown()

    rec(len(errs) == 0, "live.zero_page_errors", "; ".join(errs[:5]) if errs else "0 errors")

    if capture_sheet and shots:
        from PIL import Image, ImageDraw
        panels = [
            ("1. Ch1 Unbeaten Boss Save -> dl_ante", shots.get("ch1_autoload")),
            ("2. Ch2 Unbeaten Boss Save -> dant (ck:boss)", shots.get("ch2_autoload")),
            ("3. Masa Boss Battle (Escape = 40%)", shots.get("masa_battle_esc")),
            ("4. After Masa Escape -> Outside dant", shots.get("masa_escaped_dant")),
            ("5. cahold Flip Escape +4s -> castock", shots.get("cahold_flip")),
            ("6. cadoor Nails Escape +4s -> club", shots.get("cadoor_nails")),
            ("7. dclock Ryo & Aoi Standing On dhCards", shots.get("dclock_on_cards")),
            ("8. dclock dhCards Before Pickup (Lore Sparkle)", shots.get("dclock_pre")),
            ("9. dclock dhCards After Pickup + Re-entry", shots.get("dclock_post")),
        ]
        W0, H0 = 320, 692
        pad, hdr = 14, 34
        cols, rows = 3, 3
        sheet = Image.new("RGB", (cols * W0 + (cols + 1) * pad, rows * (H0 + hdr) + (rows + 1) * pad), (18, 20, 26))
        dr = ImageDraw.Draw(sheet)
        for idx, (label, raw) in enumerate(panels):
            r, c = divmod(idx, cols)
            x0 = pad + c * (W0 + pad)
            y0 = pad + r * (H0 + hdr + pad)
            dr.rectangle([x0, y0, x0 + W0, y0 + hdr - 4], fill=(32, 36, 48))
            dr.text((x0 + 8, y0 + 9), label, fill=(245, 240, 225))
            if raw:
                im = Image.open(BytesIO(raw)).convert("RGB").resize((W0, H0), Image.Resampling.LANCZOS)
                sheet.paste(im, (x0, y0 + hdr))
        os.makedirs(os.path.dirname(os.path.abspath(capture_sheet)), exist_ok=True)
        sheet.save(capture_sheet)
        print(f"SHEET: {capture_sheet} ({sheet.size[0]}x{sheet.size[1]})")

    return results


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=ROOT)
    ap.add_argument("--static-only", action="store_true")
    ap.add_argument("--capture-sheet", default=None)
    args = ap.parse_args()

    res = check_static(args.site)
    if not args.static_only:
        res.extend(asyncio.run(run_live(args.site, capture_sheet=args.capture_sheet)))

    passed = sum(1 for ok, _, _ in res if ok)
    failed = sum(1 for ok, _, _ in res if not ok)
    for ok, name, detail in res:
        tag = "PASS" if ok else "FAIL"
        print(f"[{tag}] {name}" + (f" :: {detail}" if detail else ""))
    print(f"SUMMARY: {passed} PASS, 0 WARN, {failed} FAIL")
    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()
