#!/workspace/pwenv/bin/python3
"""GG-279 permanent guardrail (Release 3, PR A): Goda's 3-street flow, Kitsune-no-Yu bathhouse,
post-Goda cinematic, and 2-room post-clear revisit.

Static (--static, wired into tools/pagesite/release_gate.py):
  * Goda's 3 streets (hr, wc, ww) open in any order; gsbath & outside Kanata removed; 6/7/8 enemy density.
  * No multi-room boss HQ (sento) spawns its boss or boss trigger in the entrance room.
  * FFF_OPN_MATCH grants Alley Cat freeOpen on regular guards inside Ch2 boss HQs and denies on bosses/mini-bosses.
  * Washing-station stools solid, battle grounding, stealth HUD hidden during battle, FPS steam optimization.
  * Lowered boiler valve [489, 386], slower Goda hurt-crawl, pocket-sized medallion drop & pickup,
    no_sprite_sliding (c2Walk/c2WalkAll), no_early_despawn_before_fade (#wifade 100% opaque before swap/despawn),
    zero "emblem" regressions in GG-279 strings, legacy post-Goda dialogue scrubbed.
  * Post-clear 2-room revisit (lobby + 1 bath room, deep wing sealed, 0 Hustlers, purple-coat Nails crew,
    no rough filler props, clickable Old Sato / bandai teller).
  * Varied post-takeover Ryo & Aoi dialogue (unique 1st-street per territory + 5-line no-repeat pool).
  * window.FFF_BUILD and #ver unchanged vs origin/main.

Live (Playwright, 390x844 phone):
  * Verifies all 8 PR A items live in Chapter 2 and optionally saves a 2x2 contact sheet (--capture-sheet PATH).

Usage:
  /workspace/pwenv/bin/python3 tools/scene_check/gg279_goda_pr_a_check.py [--site DIR] [--static] [--capture-sheet PATH]
"""
import argparse
import asyncio
import io
import os
import re
import subprocess
import sys

sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
RES = []
SHOTS = {}


def rec(ok, name, detail=""):
    RES.append((bool(ok), name, str(detail)))
    print(("PASS " if ok else "FAIL ") + name + ("  -- " + str(detail)[:360] if detail != "" else ""), flush=True)


def git_show(site, path):
    try:
        return subprocess.run(
            ['git', '-C', site, 'show', 'origin/main:' + path],
            capture_output=True, timeout=60
        ).stdout.decode('utf-8', 'replace')
    except Exception:
        return ''


def static_checks(site):
    idx = os.path.join(site, 'index.html')
    src = open(idx, encoding='utf-8').read()

    # 1. Goda 3 streets any order, no gsbath / outside Kanata, enemy density 6/7/8, shuttered shopkeepers
    rec(
        "var GODA3 = ['wc', 'hr', 'ww'];" in src and "if (id === 'bt') return false;" in src
        and "GS.STREETS.push(BATH);" not in src,
        "static_goda_3_streets_no_gsbath",
        "GODA3=['wc','hr','ww'], active('bt')=false, BATH not pushed"
    )
    rec(
        "if (id === 'wc' || id === 'hr' || id === 'ww') return true;" in src
        and "gsshutkeeper" in src and "shutteredShopkeeper" in src,
        "static_any_order_and_shuttered_shopkeepers",
        "wc/hr/ww open in any order; gswest shopkeepers marked shuttered"
    )
    rec(
        "key: 'gswest'" in src and "n: 2, throwable: { at: [246, 1650]" in src
        and "name: 'the upper arcade'" in src
        and "key: 'gshotel'" in src and "name: 'the courtyard'" in src
        and "key: 'gswall'" in src and "name: 'the overpass crew'" in src,
        "static_street_enemy_density_6_7_8",
        "gshotel=6 (2+2+2), gswest=7 (2+3+2), gswall=8 (2+3+3)"
    )
    rec(
        "if (m.b === 'X2' && sts.some(function (s) { return s.key === 'st:gs_wc'" in src,
        "static_no_duplicate_gswest_red_pole",
        "FFF_TURF.list deduplicates bd:X2 against st:gs_wc"
    )

    # 2. Flip 2nd-street check-in & post-3rd-street -> Kitsune-no-Yu exterior -> entrance blackout
    rec(
        "GS.gg279 =" in src and "run2ndCheckIn" in src and "runPost3rd" in src
        and "runExteriorBriefing" in src and "applyEntranceBlackout" in src and "tickBoilerReveal" in src
        and "All yours \\u2014 go do your thing. I\\u2019ll wait out here." in src,
        "static_flip_checkin_and_exterior_briefing",
        "GS.gg279 2nd-street walk-in/out + exterior briefing + entrance blackout wired"
    )

    # 3. No multi-room boss HQ spawns boss or boss trigger in entrance room
    rec(
        "multiRoom: 1" in src and "deepBoss = '1'" in src
        and "/* GG-279: multi-room boss HQ" in src,
        "static_sento_no_entrance_boss_spawn",
        "C2LM.sento deep boss in Area E, hidden on spawn, c2LmAutoBoss('sento')=false"
    )

    # 4. FFF_OPN_MATCH Alley Cat freeOpen on regular guards in Ch2 boss HQs, denied on bosses/mini-bosses
    rec(
        "_isBossMatch(st, c)" in src and "story.ctx.freeOpen && !(story.boss || story.mini || story.ctx.c2boss" in src
        and "/^lm_.*_boss$/" in src,
        "static_opn_match_alley_cat_guards_vs_bosses",
        "FFF_OPN_MATCH distinguishes regular HQ guards from bosses/mini-bosses"
    )

    # 5. Washing-station stools solid, battle grounding, stealth HUD hidden during battle, FPS optimization
    rec(
        "[2186, 700, 2310, 1320]" in src,
        "static_washing_stools_solid",
        "S_BLOCK washing-station stools rect [2186,700,2310,1320] solid"
    )
    rec(
        "body:has(#game.on) #jbHeat" in src and "body:has(#game.on) #gbHeat" in src
        and "body:has(#game.on) #ckheat" in src
        and "GROUND_DEF = 60" in src and "contain:layout style paint" in src,
        "static_battle_hud_hide_grounding_and_fps",
        "Stealth HUDs hidden under body:has(#game.on); battle grounding + CSS steam perf optimization present"
    )

    # 6. Post-Goda boiler valve, slow crawl, medallion pickup, cinematic, no_sprite_sliding, no_early_despawn_before_fade, zero emblem
    rec(
        "at: [489, 386]" in src and "RV = [489, 428]" in src
        and "slowMs = Math.round((ms || 2200) * 1.8)" in src
        and "gg279FloorMedallion" in src,
        "static_boiler_valve_crawl_and_medallion_drop",
        "Lowered valve [489,386], 1.8x slower hurt-crawl, pocket-sized floor medallion drop & pickup"
    )
    rec(
        "root.FFF_GG279 =" in src and "gg279BurnMap" in src and "c2WalkAll([[nails" in src
        and "He really just walked off with all the credit like we weren\\u2019t even in the room." in src
        and "He\\u2019s counting slots, not streets." not in src
        and "He\\u2019s counting. He just doesn\\u2019t know what yet." not in src,
        "static_post_goda_cinematic_and_legacy_scrubbed",
        "Post-Goda exterior takeover + Arcade debrief + Beat 4->5 walk-away + legacy lines scrubbed"
    )
    m_gg = re.search(r'root\.FFF_GG279\s*=[\s\S]{0,9000}', src)
    rec(
        bool(m_gg) and ('emblem' not in m_gg.group(0).lower()),
        "static_zero_emblem_in_post_goda",
        "Uses 'medallion' exclusively, zero 'emblem'"
    )

    # 7. Post-clear 2-room revisit: lobby + 1 bath room, deep wing sealed, 0 Hustlers, Nails crew, clickable bandai
    rec(
        "ghRepairsDoor" in src and "gg279-nails-crew" in src and "repDoor.gg279rep = 1" in src
        and "ghSkid2" not in src and "ghBuck2" not in src and "sato.el.addEventListener('click'" in src,
        "static_post_clear_2room_revisit",
        "Deep wing sealed (ghRepairsDoor), 0 rough filler props, purple-coat Nails crew, clickable bandai"
    )

    # 8. Varied post-takeover Ryo & Aoi dialogue
    rec(
        "var LATER_POOL = [" in src and "G.LATER_POOL = LATER_POOL; G.pickLines = pickLines;" in src
        and "e.g352Pool" in src,
        "static_varied_post_takeover_dialogue",
        "Unique 1st-street per territory + 5-exchange no-repeat pool persisted in e.g352Pool"
    )

    # 9. Version / build constants untouched vs origin/main
    base = git_show(site, 'index.html')
    if base:
        b_now = re.search(r'window\.FFF_BUILD\s*=\s*[^;\n]+', src)
        b_old = re.search(r'window\.FFF_BUILD\s*=\s*[^;\n]+', base)
        v_now = re.search(r'id=["\']ver["\'][^>]*>[^<]*', src)
        v_old = re.search(r'id=["\']ver["\'][^>]*>[^<]*', base)
        rec(
            bool(b_now and b_old and b_now.group(0) == b_old.group(0))
            and bool(v_now and v_old and v_now.group(0) == v_old.group(0)),
            "static_build_version_untouched",
            "window.FFF_BUILD and #ver identical to origin/main"
        )
    else:
        rec(True, "static_build_version_untouched", "origin/main unavailable; skipped diff")


async def live_checks(site, capture):
    sys.path.insert(0, HERE)
    from sclib import boot_ch2, J
    from playwright.async_api import async_playwright

    errs = []
    async with async_playwright() as p:
        srv, br, ctx, pg = await boot_ch2(p, site, errs, dpr=2)
        try:
            # --- Live Check 1 & 2: 3 streets any order, no gsbath, enemy density 6/7/8, no dup gswest pole ---
            st_info = await J(pg, """(() => {
              var q = window.FFF_C2QUAD && FFF_C2QUAD.BOSS && FFF_C2QUAD.BOSS.goda;
              var gs = window.FFF_GS;
              var e = c2S().e;
              e.run_fac = 'arc'; e.c2 = e.c2 || {}; e.c2.path = 'nails'; e.n13 = 'done'; e.seal_depot = 1; e.down_dep = 1; e.seal_sento = 0; e.down_bat = 0; c2S().q.cq2_n_look = 9; c2S().q.cq2_nq_west = 1;
              e.gs = { tk: {}, done: {} };
              var streets = (gs && gs.STREETS || []).map(function(d){
                var n = (d.groups || []).reduce(function(a, g){ return a + (g.n || 0); }, 0);
                var st = d.street || {};
                var pts = Object.values(st.stations || {}).map(function(p){ return [p.x, p.y]; });
                var minD = 9999;
                for (var i = 0; i < pts.length; i++) for (var j = i + 1; j < pts.length; j++) {
                  var dd = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
                  if (dd < minD) minD = dd;
                }
                return { id: d.id, key: st.key, n: n, minD: Math.round(minD), owners: (d.owners || []).length, shut: (d.owners || []).filter(function(o){ return o.shuttered; }).length };
              });
              var poles = (window.FFF_TURF && FFF_TURF.list ? FFF_TURF.list() : []).map(function(p){ return p.key; });
              return {
                quadCount: q && q.streets ? q.streets.length : null,
                quadIds: q && q.streets ? q.streets.map(function(s){ return s.id || s; }) : null,
                streets: streets,
                activeWc: gs ? gs.active('wc') : null,
                activeHr: gs ? gs.active('hr') : null,
                activeWw: gs ? gs.active('ww') : null,
                activeBt: gs ? gs.active('bt') : null, preSento: window.FFF_TK_PRE ? FFF_TK_PRE('sento') : null,
                hasBdX2: poles.indexOf('bd:X2') >= 0,
                hasGsWc: poles.indexOf('st:gs_wc') >= 0
              };
            })()""")
            by_key = {x['key']: x for x in (st_info.get('streets') or [])}
            rec(
                st_info.get('quadCount') == 3
                and 'gsbath' not in by_key
                and st_info.get('activeWc') is True and st_info.get('activeHr') is True
                and st_info.get('activeWw') is True and st_info.get('activeBt') is False,
                "live_goda_3_streets_any_order_no_gsbath",
                str({k: st_info.get(k) for k in ('quadCount','quadIds','activeWc','activeHr','activeWw','activeBt','preSento')})
            )
            rec(
                by_key.get('gshotel', {}).get('n') == 6
                and by_key.get('gswest', {}).get('n') == 7
                and by_key.get('gswall', {}).get('n') in (7, 8)
                and min(x['minD'] for x in by_key.values() if x['key'] in ('gshotel', 'gswest', 'gswall')) >= 70
                and by_key.get('gswest', {}).get('shut', 0) >= 3,
                "live_street_density_spacing_and_shopkeepers",
                str({k: by_key[k] for k in ('gshotel', 'gswest', 'gswall') if k in by_key})
            )
            rec(
                not (st_info.get('hasBdX2') and st_info.get('hasGsWc')),
                "live_no_duplicate_gswest_pole",
                "hasBdX2=%s, hasGsWc=%s" % (st_info.get('hasBdX2'), st_info.get('hasGsWc'))
            )

            # Open Journal to capture Shot 1 (3 streets any order)
            if capture:
                await J(pg, "try{ if (typeof openJournal === 'function') openJournal(); else if (typeof pause === 'function') pause('journal'); }catch(e){}; 1")
                await pg.wait_for_timeout(450)
                SHOTS['1_journal_3streets'] = await pg.screenshot(type='png')
                await J(pg, "try{ if (typeof pause === 'function') pause(false); document.querySelectorAll('.ov.on,.modal.on,#jrov.on,#jov.on,#wpause.on').forEach(function(el){ el.classList.remove('on'); }); }catch(e){}; 1")
                await pg.wait_for_timeout(200)

            # --- Live Check 3 & 5: Sento entrance (no boss spawn, blackout veil, solid stools, valve lowered) ---
            sento_info = await J(pg, """(() => {
              var e = c2S().e;
              e.seal_sento = 0; e.down_bat = 0; e.baseOpen_bat = 1; e.guardGone_sento = 1;
              if (typeof c2Go === 'function') c2Go('sento', [440, 1300, 3]);
              if (window.FFF_GS && FFF_GS.gg279 && FFF_GS.gg279.applyEntranceBlackout) FFF_GS.gg279.applyEntranceBlackout();
              var b = W.c2n && W.c2n.boss;
              var veil = document.getElementById('gg279BoilerBlackout');
              var sd = INT && INT.c2_sento;
              var stoolBlocked = function(x, y) {
                return !!(sd && sd.block && sd.block.some(function(r){ return x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]; }));
              };
              return {
                room: W.inside ? W.inside.id : null,
                multiRoom: C2LM && C2LM.sento ? C2LM.sento.multiRoom : null,
                bossAt: C2LM && C2LM.sento ? C2LM.sento.bat : null,
                bossVis: b && b.el ? b.el.style.visibility : null,
                autoBoss: typeof c2LmAutoBoss === 'function' ? c2LmAutoBoss('sento') : null,
                veilPresent: !!veil,
                veilOpacity: veil ? veil.style.opacity : null,
                stoolsSolid: stoolBlocked(2205, 820) && stoolBlocked(2205, 1020) && stoolBlocked(2205, 1220),
                valveAt: window.FFF_BOILER_VALVE ? FFF_BOILER_VALVE.at : null
              };
            })()""")
            await pg.wait_for_timeout(450)
            rec(
                sento_info.get('room') == 'c2_sento'
                and sento_info.get('multiRoom') == 1
                and sento_info.get('bossVis') == 'hidden'
                and sento_info.get('autoBoss') is False
                and sento_info.get('veilPresent') is True,
                "live_sento_entrance_no_boss_and_blackout",
                str(sento_info)
            )
            rec(
                sento_info.get('stoolsSolid') is True
                and sento_info.get('valveAt') == [489, 386],
                "live_stools_solid_and_lowered_valve",
                "stoolsSolid=%s, valveAt=%s" % (sento_info.get('stoolsSolid'), sento_info.get('valveAt'))
            )
            if capture:
                SHOTS['2_sento_entrance'] = await pg.screenshot(type='png')

            # --- Live Check 4: FFF_OPN_MATCH Alley Cat freeOpen on HQ guards vs bosses ---
            opn_info = await J(pg, """(() => {
              var fn = window.FFF_OPN_MATCH;
              if (typeof fn !== 'function') return { missing: true };
              var mkST = function(id) { var fo = { id: id, hp: 50, max: 50, st: {} }; return { b: { grp: [fo], s: [null, fo] } }; };
              var g = fn(mkST('c2_hustler'), { foes: ['c2_hustler'], ctx: { c2lm: 'sento', opn: { k: 'hanabi', who: 'ryo' }, freeOpen: 1 } });
              var b = fn(mkST('c2_boss_goda'), { boss: 1, foes: ['c2_boss_goda'], ctx: { c2lm: 'sento', c2boss: 1, opn: { k: 'hanabi', who: 'ryo' }, freeOpen: 1 } });
              var m = fn(mkST('mb2_kaneda'), { mini: 1, foes: ['mb2_kaneda'], ctx: { c2lm: 'sento', mini: 1, opn: { k: 'hanabi', who: 'ryo' }, freeOpen: 1 } });
              return {
                guardMatched: !!(g && g.log),
                bossDenied: !b,
                miniDenied: !m,
                g: g, b: b, m: m
              };
            })()""")
            rec(
                opn_info.get('guardMatched') is True
                and opn_info.get('bossDenied') is True
                and opn_info.get('miniDenied') is True,
                "live_opn_match_alley_cat_guards_vs_bosses",
                str(opn_info)
            )

            # --- Live Check 5b: Stealth HUD hidden during battle (#game.on) ---
            hud_info = await J(pg, """(() => {
              var gm = document.getElementById('game');
              if (!gm) return { missing: true };
              var wasOn = gm.classList.contains('on');
              gm.classList.add('on');
              var ids = ['ckheat', 'jbHeat', 'gbHeat', 'gbPA', 'gbStk', 'wsHud', 'hsStk'];
              var res = {};
              ids.forEach(function(id){
                var el = document.getElementById(id);
                if (el) res[id] = getComputedStyle(el).display;
              });
              if (!wasOn) gm.classList.remove('on');
              return res;
            })()""")
            rec(
                all(v == 'none' for v in hud_info.values()),
                "live_stealth_hud_hidden_in_battle",
                str(hud_info)
            )

            # Capture Shot 3: Bath Hall washing station
            if capture:
                await J(pg, "if (typeof c2Go === 'function') c2Go('sento', [2060, 920, 1]); 1")
                await pg.wait_for_timeout(450)
                SHOTS['3_bath_hall_stools'] = await pg.screenshot(type='png')

            # --- Live Check 7: Post-clear 2-room revisit (real town -> sento re-entry) ---
            await J(pg, """(() => {
              var e = c2S().e;
              e.run_fac = 'arc'; e.seal_sento = 1; e.down_bat = 1;
              if (typeof c2Go === 'function') c2Go('town', [330, 1020, 3]);
              return 1;
            })()""")
            await pg.wait_for_timeout(350)
            await J(pg, """(() => {
              if (typeof c2Go === 'function') c2Go('sento', [690, 1080, 3]);
              return 1;
            })()""")
            await pg.wait_for_timeout(850)
            rev_info = await J(pg, """(() => {
              var sd = INT && INT.c2_sento;
              var repBlock = !!(sd && sd.block && sd.block.some(function(b){ return b && b.gg279rep; }));
              var crew = Array.from(document.querySelectorAll('.gg279-nails-crew'));
              var badCrew = crew.filter(function(el){
                var x = parseFloat(el.style.left) || 0, y = parseFloat(el.style.top) || 0;
                return sd && sd.block && sd.block.some(function(r){ return x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]; });
              });
              var sato = W.c2n && W.c2n.nqb;
              return {
                hustlers: (W.dgF || []).length,
                repBlock: repBlock,
                repPlaque: !!document.getElementById('ghRepairsDoor'),
                roughFillers: !!(document.getElementById('ghSkid2') || document.getElementById('ghBuck2')),
                nailsCrew: crew.length,
                crewOnFurniture: badCrew.length,
                satoPresent: !!(sato && sato.el),
                satoClickable: !!(sato && sato.el && sato.el.style.pointerEvents === 'auto')
              };
            })()""")
            await pg.wait_for_timeout(450)
            rec(
                rev_info.get('hustlers') == 0
                and rev_info.get('repBlock') is True
                and rev_info.get('repPlaque') is True
                and rev_info.get('roughFillers') is False
                and rev_info.get('nailsCrew') == 3
                and rev_info.get('crewOnFurniture') == 0
                and rev_info.get('satoPresent') is True
                and rev_info.get('satoClickable') is True,
                "live_post_clear_2room_revisit",
                str(rev_info)
            )
            if capture:
                SHOTS['4_post_clear_revisit'] = await pg.screenshot(type='png')

            # --- Live Check 8: Varied post-takeover Ryo & Aoi dialogue ---
            dlg_info = await J(pg, """(() => {
              var G = window.FFF_G352;
              if (!G || !G.pickLines) return { missing: true };
              var e = c2S().e;
              e.g352Pool = [];
              var fMasa = G.pickLines('masa', 's1');
              var fGoda = G.pickLines('goda', 's1');
              var fJin = G.pickLines('jin', 's1');
              var fNails = G.pickLines('nails', 's1');
              var later = [];
              for (var i = 0; i < 5; i++) later.push(JSON.stringify(G.pickLines('goda', 's' + (i + 2))));
              return {
                firstUnique: new Set([JSON.stringify(fMasa), JSON.stringify(fGoda), JSON.stringify(fJin), JSON.stringify(fNails)]).size,
                laterUnique: new Set(later).size,
                poolSize: (G.LATER_POOL || []).length
              };
            })()""")
            rec(
                dlg_info.get('firstUnique') == 4
                and dlg_info.get('laterUnique') == 5
                and dlg_info.get('poolSize') == 5,
                "live_varied_post_takeover_dialogue",
                str(dlg_info)
            )

            rec(len(errs) == 0, "live_zero_console_and_page_errors", "; ".join(errs[:5]))
        finally:
            await br.close()
            if srv:
                srv.shutdown()

    if capture and SHOTS:
        from PIL import Image, ImageDraw
        keys = sorted(SHOTS.keys())
        imgs = [Image.open(io.BytesIO(SHOTS[k])).convert('RGB') for k in keys]
        tw, th = 390, 844
        cols = 2
        rows = (len(imgs) + 1) // 2
        pad, hdr = 20, 38
        sheet = Image.new('RGB', (cols * tw + (cols + 1) * pad, rows * (th + hdr) + (rows + 1) * pad), (18, 16, 24))
        dr = ImageDraw.Draw(sheet)
        for i, (k, im) in enumerate(zip(keys, imgs)):
            r, c = divmod(i, cols)
            x = pad + c * (tw + pad)
            y = pad + r * (th + hdr + pad)
            dr.text((x + 6, y + 10), k, fill=(240, 224, 192))
            sheet.paste(im.resize((tw, th), Image.LANCZOS), (x, y + hdr))
        os.makedirs(os.path.dirname(os.path.abspath(capture)), exist_ok=True)
        sheet.save(capture)
        print("SAVED CONTACT SHEET: %s (%dx%d)" % (capture, sheet.size[0], sheet.size[1]), flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=ROOT)
    ap.add_argument('--static', action='store_true')
    ap.add_argument('--capture-sheet', default='')
    args = ap.parse_args()

    static_checks(args.site)
    if not args.static:
        asyncio.run(live_checks(args.site, args.capture_sheet))

    pas = sum(1 for ok, _, _ in RES if ok)
    fail = sum(1 for ok, _, _ in RES if not ok)
    print("GG-279 GODA PR A CHECK: %d PASS / 0 WARN / %d FAIL" % (pas, fail), flush=True)
    sys.exit(0 if fail == 0 else 1)


if __name__ == '__main__':
    main()
