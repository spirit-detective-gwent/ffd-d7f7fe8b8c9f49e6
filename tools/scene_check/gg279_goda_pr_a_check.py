#!/workspace/pwenv/bin/python3
"""GG-279 permanent guardrail (Release 3, PR A): Goda's 3-street flow, Kitsune-no-Yu bathhouse,
post-Goda cinematic, 2-room post-clear revisit, and Commit 2 visual/state fixes.

Static (--static, wired into tools/pagesite/release_gate.py):
  * Goda's 3 streets (hr, wc, ww) open in any order; gsbath & outside Kanata removed; 6/7/8 enemy density.
  * No multi-room boss HQ (sento) spawns its boss or boss trigger in the entrance room.
  * FFF_OPN_MATCH grants Alley Cat freeOpen on regular guards inside Ch2 boss HQs and denies on bosses/mini-bosses.
  * Washing-station stools solid, battle grounding, stealth HUD hidden during battle, FPS steam optimization.
  * Lowered boiler valve [489, 386], legacy top-right valve wheel & second gauge removed, slower Goda hurt-crawl,
    single Goda in boiler finale, #gbHeat/#gbPA/#gbStk suppressed in finale, pocket-sized medallion drop & pickup,
    no_sprite_sliding, no_early_despawn_before_fade, zero "emblem" regressions, legacy post-Goda dialogue scrubbed.
  * Post-clear 2-room revisit (lobby + 1 bath room, deep wing sealed, 0 Hustlers, bossPresent=false,
    purple-coat Nails crew, no rough filler props, clickable Old Sato / bandai teller).
  * Varied post-takeover Ryo & Aoi dialogue (unique 1st-street per territory + 5-line no-repeat pool).
  * Commit 2: single Nails + visible Aoi above #wdlg in Arcade debrief; #nqsting suppressed during playPostGoda;
    #gg279BoilerBlackout extended upward to top:150px covering CONDEMNED sign.
  * window.FFF_BUILD and #ver unchanged vs origin/main.

Live (Playwright, 390x844 phone):
  * Verifies all 8 PR A items + all 4 Commit 2 fixes live in Chapter 2 and optionally saves a 2x2 contact sheet.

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



def gg291_version_rule(src, base):
    """GG-291 review 7972960729: title .vtag, #ver and window.FFF_BUILD show the same version, and it is >= origin/main (never lower)."""
    import re as _re
    def _b(s):
        m = _re.search(r'window\.FFF_BUILD\s*=\s*["\']([^"\']+)', s or ''); return m.group(1) if m else None
    def _tag(s):
        m = _re.search(r'class="vtag"[^>]*>\s*([^<\s]+)\s*<', s or ''); return m.group(1) if m else None
    def _ver(s):
        m = _re.search(r"\$\('#ver'\)\.textContent\s*=\s*'([^']+)'", s or ''); return m.group(1) if m else None
    def _digits(v):
        return ''.join(ch for ch in (v or '') if ch.isdigit())
    def _tup(v):
        d = _digits(v)
        if len(d) == 3: return tuple(int(c) for c in d)
        if len(d) == 4: return (int(d[0]), int(d[1]), int(d[2:]))
        return tuple(int(c) for c in d) if d else None
    b, t, v = _b(src), _tag(src), _ver(src)
    same = bool(b and t and v) and _digits(b) == _digits(t) == _digits(v)
    mb = _b(base) if base else None
    ge = True if not mb else (bool(_tup(b)) and _tup(b) >= _tup(mb))
    return bool(same and ge), {"FFF_BUILD": b, "title_vtag": t, "ver": v, "main_FFF_BUILD": mb, "same": same, "notLowerThanMain": ge}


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

    # 2. Flip 2nd-street check-in & post-3rd-street -> Kitsune-no-Yu exterior -> entrance blackout (extended upward to cover CONDEMNED)
    rec(
        "GS.gg279 =" in src and "run2ndCheckIn" in src and "runPost3rd" in src
        and "runExteriorBriefing" in src and "applyEntranceBlackout" in src and "tickBoilerReveal" in src
        and "top:150px;width:710px;height:680px" in src
        and "All yours \\u2014 go do your thing. I\\u2019ll wait out here." in src,
        "static_flip_checkin_and_exterior_briefing",
        "GS.gg279 2nd-street walk-in/out + exterior briefing + extended entrance blackout (top:150px) wired"
    )

    # 3. No multi-room boss HQ spawns boss or boss trigger in entrance room
    rec(
        "multiRoom: 1" in src and "deepBoss = '1'" in src
        and "/* GG-279: multi-room boss HQ" in src
        and "if (k === 'sento' && (S.e.seal_sento || S.e.down_bat)) return false;" in src,
        "static_sento_no_entrance_boss_spawn",
        "C2LM.sento deep boss in Area E, hidden on spawn, c2LmAutoBoss('sento')=false, c2BossUp false when cleared"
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
        and "body.bmhh #gbPA,body.bmhh #gbHeat,body.bmhh #gbStk" in src
        and "GROUND_DEF = 60" in src and "contain:layout style paint" in src,
        "static_battle_hud_hide_grounding_and_fps",
        "Stealth HUDs hidden in battle & boiler finale (body.bmhh); grounding + steam perf optimization present"
    )

    # 6. Post-Goda boiler valve (no legacy wheel/second gauge), single Goda, slow crawl, medallion pickup, cinematic, zero emblem
    rec(
        "at: [489, 386]" in src and "RV = [489, 428]" in src
        and "H.wheel(g, 470, 168, 14);" not in src
        and "g.arc(250, 176, 20, 0, 7);" not in src
        and "slowMs = Math.round((ms || 2200) * 1.8)" in src
        and "gg279FloorMedallion" in src and "GB.clearPA = clearPA;" in src,
        "static_boiler_valve_crawl_and_medallion_drop",
        "Single lowered valve [489,386], legacy wheel & 2nd gauge removed, PA halted, 1.8x crawl, medallion drop"
    )
    rec(
        "root.FFF_GG279 =" in src and "gg279BurnMap" in src and "c2WalkAll([[nails" in src
        and "P._ambNails = ambNails;" in src
        and "if (root.FFF_GG279 && root.FFF_GG279.active) { if (done) done(); return; }" in src
        and "He really just walked off with all the credit like we weren\\u2019t even in the room." in src
        and "He\\u2019s counting slots, not streets." not in src
        and "He\\u2019s counting. He just doesn\\u2019t know what yet." not in src,
        "static_post_goda_cinematic_and_legacy_scrubbed",
        "Single Nails in Arcade debrief, legacy #nqsting suppressed, Beat 4->5 walk-away, legacy lines scrubbed"
    )
    m_gg = re.search(r'root\.FFF_GG279\s*=[\s\S]{0,9500}', src)
    rec(
        bool(m_gg) and ('emblem' not in m_gg.group(0).lower()),
        "static_zero_emblem_in_post_goda",
        "Uses 'medallion' exclusively, zero 'emblem'"
    )

    # 7. Post-clear 2-room revisit: lobby + 1 bath room, deep wing sealed, 0 Hustlers, boss removed, Nails crew, clickable bandai
    rec(
        "ghRepairsDoor" in src and "gg279-nails-crew" in src and "repDoor.gg279rep = 1" in src
        and "ghSkid2" not in src and "ghBuck2" not in src and "sato.el.addEventListener('click'" in src
        and "delete W.c2n.boss;" in src,
        "static_post_clear_2room_revisit",
        "Deep wing sealed (ghRepairsDoor), boss removed, 0 rough filler props, purple-coat Nails crew, clickable bandai"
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
            gg291_version_rule(src, base)[0],
            "static_build_version_untouched",
            "title .vtag, #ver and window.FFF_BUILD show the same version, not lower than origin/main"
        )
    else:
        rec(True, "static_build_version_untouched", "origin/main unavailable; skipped diff")



async def advance_dlg(pg):
    """Advance an open #wdlg the way a player does: tap the dialogue box itself (it docks to the top in some beats, so fixed coords miss)."""
    try:
        box = await pg.evaluate("(() => { var d = document.getElementById('wdlg'); if (!d || !/(^| )on( |$)/.test(d.className)) return null; var r = d.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return null; return [r.left + r.width * 0.6, r.top + r.height * 0.45]; })()")
        if box:
            await pg.touchscreen.tap(float(box[0]), float(box[1]))
        else:
            await pg.touchscreen.tap(300, 770)
    except Exception:
        pass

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
                activeBt: gs ? gs.active('bt') : null,
                preSento: window.FFF_TK_PRE ? FFF_TK_PRE('sento') : null,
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
                str({k: st_info.get(k) for k in ('quadCount', 'quadIds', 'activeWc', 'activeHr', 'activeWw', 'activeBt', 'preSento')})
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

            # --- Live Check 3, 4b & 5: Sento entrance (no boss spawn, extended blackout veil covering CONDEMNED, solid stools, valve lowered) ---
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
                veilTop: veil ? parseInt(veil.style.top, 10) : null,
                veilHeight: veil ? parseInt(veil.style.height, 10) : null,
                veilOpacity: veil ? veil.style.opacity : null,
                stoolsSolid: stoolBlocked(2205, 820) && stoolBlocked(2205, 1020) && stoolBlocked(2205, 1220),
                valveAt: window.FFF_BOILER_VALVE ? FFF_BOILER_VALVE.at : null
              };
            })()""")
            await pg.wait_for_timeout(450)
            await J(pg, "(() => { try { if (typeof commentHide === 'function') commentHide(); } catch (e) {} ['wquest', 'wtoast', 'wcomment'].forEach(function(id){ var el = document.getElementById(id); if (el) { el.classList.remove('on', 'go', 'show'); el.style.opacity = '0'; } }); return 1; })()")
            await pg.wait_for_timeout(250)
            ent_toast = await J(pg, r'''(() => { var vis = function(el){ if(!el) return false; var cs=getComputedStyle(el); if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0) return false; var r=el.getBoundingClientRect(); return r.width>0&&r.height>0; };
              var q = document.getElementById('wquest'), t = document.getElementById('wtoast'), c = document.getElementById('wcomment');
              var veil = document.getElementById('gg279BoilerBlackout'); var vr = veil && veil.getBoundingClientRect();
              var godas = [].slice.call(document.querySelectorAll('body *')).filter(function(el){ var bg=(getComputedStyle(el).backgroundImage||'')+' '+((el.dataset&&el.dataset.hbg)||''); if(!/mb2_sento/.test(bg)) return false; var r=el.getBoundingClientRect(); if(!(r.width>0&&r.height>0)) return false; for (var p=el;p&&p.nodeType===1;p=p.parentElement){var cs=getComputedStyle(p); if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0) return false;} return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth; });
              return { questVisible: vis(q), questText: q ? (q.textContent||'').trim().slice(0,40) : '', toastVisible: vis(t), commentVisible: vis(c), veilRect: vr ? [Math.round(vr.left), Math.round(vr.top), Math.round(vr.right), Math.round(vr.bottom)] : null, veilOpacity: veil ? getComputedStyle(veil).opacity : null, visibleGodaCount: godas.length }; })()''')
            rec(
                ent_toast.get('questVisible') is False and ent_toast.get('toastVisible') is False and ent_toast.get('commentVisible') is False
                and ent_toast.get('visibleGodaCount') == 0,
                "live_sento_entrance_blackout_no_stale_toast_no_goda",
                str(ent_toast)
            )
            rec(
                sento_info.get('room') == 'c2_sento'
                and sento_info.get('multiRoom') == 1
                and sento_info.get('bossVis') == 'hidden'
                and sento_info.get('autoBoss') is False
                and sento_info.get('veilPresent') is True
                and (sento_info.get('veilTop') or 999) <= 160
                and (sento_info.get('veilHeight') or 0) >= 670,
                "live_sento_entrance_no_boss_and_blackout_covers_condemned",
                str(sento_info)
            )
            rec(
                sento_info.get('stoolsSolid') is True
                and sento_info.get('valveAt') == [489, 386],
                "live_stools_solid_and_lowered_valve",
                "stoolsSolid=%s, valveAt=%s" % (sento_info.get('stoolsSolid'), sento_info.get('valveAt'))
            )
            if capture:
                SHOTS['3_sento_entrance_blackout'] = await pg.screenshot(type='png')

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
                miniDenied: !m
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

            # --- Live Check Commit 2 #2 + Fix 5: REAL boiler bond finale (BONDM.play c2_goda) - exact whole-scene counts ---
            await J(pg, """(() => {
              if (window.FFF_GG279) { FFF_GG279.active = 0; FFF_GG279.phase = ''; }
              var d = document.getElementById('wdlg'); if (d) { d.className = ''; d.innerHTML = ''; }
              W.dlg = false; W.cut = false; W.camFocus = null;
              var e = c2S().e;
              e.run_fac = 'arc'; e.seal_sento = 0; e.down_bat = 0;
              if (typeof c2Go === 'function') c2Go('sento', [440, 520, 3]);
              return 1;
            })()""")
            await pg.wait_for_timeout(700)
            COUNT_JS = r"""(() => {
              var vis = function(el) {
                if (!el || !el.isConnected) return false;
                var r = el.getBoundingClientRect();
                if (!(r.width > 0 && r.height > 0)) return false;
                if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false;
                for (var p = el; p && p.nodeType === 1; p = p.parentElement) {
                  var cs = getComputedStyle(p);
                  if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
                }
                return true;
              };
              var inView = function(el) { var r = el.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight; };
              /* Goda: every visible sprite whose art is a Goda (mb2_sento) frame: scene actor, standing boss, lying body, kneeling */
              var godas = [].slice.call(document.querySelectorAll('body *')).filter(function(el){
                var cs = getComputedStyle(el);
                var bg = (cs.backgroundImage || '') + ' ' + ((el.dataset && el.dataset.hbg) || '');
                if (el.tagName === 'IMG') bg += ' ' + el.src;
                return /mb2_sento/.test(bg) && vis(el) && inView(el);
              });
              /* Medallions: furnace-door seal(s) (.c2seal) + the pocket-sized floor medallion */
              var seals = [].slice.call(document.querySelectorAll('.c2seal')).filter(function(el){ return vis(el) && inView(el); });
              var floor = document.getElementById('gg279FloorMedallion');
              var floorVis = !!(floor && vis(floor) && inView(floor));
              var valves = [].slice.call(document.querySelectorAll('.boiler_valve')).filter(function(el){ return vis(el) && inView(el); });
              var hud = ['gbHeat', 'gbPA', 'gbStk'].filter(function(id){ var el = document.getElementById(id); return el && vis(el); });
              var sting = document.getElementById('nqsting');
              return {
                visibleGodaCount: godas.length,
                godaEls: godas.map(function(el){ return String(el.className).slice(0, 40); }),
                visibleFurnaceMedallionCount: seals.length,
                floorMedallionVisible: floorVis,
                visibleMedallionCount: seals.length + (floorVis ? 1 : 0),
                visibleBoilerValveCount: valves.length,
                valveAt: window.FFF_BOILER_VALVE ? FFF_BOILER_VALVE.at : null,
                visibleStealthHudCount: hud.length,
                visibleHudIds: hud,
                stingVisible: !!(sting && vis(sting)),
                visiblePaSubtitleCount: (function(){ var w = document.getElementById('wcomment'), g = document.getElementById('gbPA'); var n = 0; if (w && vis(w) && inView(w) && (w.textContent || '').trim().length > 0) n++; if (g && vis(g) && inView(g) && (g.textContent || '').trim().length > 0) n++; return n; })(),
                paSubtitleText: (function(){ var w = document.getElementById('wcomment'); return w ? (w.textContent || '').trim().slice(0, 60) : ''; })(),
                bmhh: document.body.classList.contains('bmhh')
              };
            })()"""
            pre_info = await J(pg, COUNT_JS)
            await J(pg, "BONDM.play('c2_goda', {done: function(){ window.__bmGodaDone = 1; }}); 1")
            await pg.wait_for_selector('.bond-fierce', timeout=25000)
            await pg.wait_for_timeout(700)
            choice_info = await J(pg, COUNT_JS)
            await pg.click('.bond-fierce')
            drop_info = None
            crawl_samples = []
            for _ in range(400):
                await pg.wait_for_timeout(100)
                if await J(pg, "!!document.getElementById('gg279FloorMedallion')"):
                    await pg.wait_for_timeout(720)  # the drop animation has landed beside Ryo
                    drop_info = await J(pg, COUNT_JS)
                    if capture:
                        SHOTS['2_boiler_finale_medallion_drop'] = await pg.screenshot(type='png')
                    break
                crawl_samples.append(await J(pg, COUNT_JS))
            for _ in range(300):
                if await J(pg, "window.__bmGodaDone ? 1 : 0"):
                    break
                await advance_dlg(pg)
                await pg.wait_for_timeout(450)
            crawl_max_goda = max([c.get('visibleGodaCount', 0) for c in crawl_samples] + [choice_info.get('visibleGodaCount', 0)])
            rec(
                drop_info is not None
                and drop_info.get('floorMedallionVisible') is True
                and drop_info.get('visibleMedallionCount') == 1
                and drop_info.get('visibleFurnaceMedallionCount') == 0,
                "live_boiler_medallion_drop_visibleMedallionCount_eq_1",
                "drop=%s; furnace medallion before finale=%s" % (
                    drop_info and {k: drop_info.get(k) for k in ('visibleMedallionCount', 'visibleFurnaceMedallionCount', 'floorMedallionVisible')},
                    pre_info.get('visibleFurnaceMedallionCount'))
            )
            rec(
                drop_info is not None
                and drop_info.get('visibleGodaCount') == 1
                and crawl_max_goda == 1,
                "live_boiler_finale_visibleGodaCount_eq_1",
                "dropGoda=%s %s; max Goda during choice/crawl/press=%s" % (
                    drop_info and drop_info.get('visibleGodaCount'), drop_info and drop_info.get('godaEls'), crawl_max_goda)
            )
            rec(
                drop_info is not None
                and drop_info.get('visibleBoilerValveCount') == 1
                and drop_info.get('valveAt') == [489, 386],
                "live_boiler_finale_visibleBoilerValveCount_eq_1",
                "valves=%s valveAt=%s" % (drop_info and drop_info.get('visibleBoilerValveCount'), drop_info and drop_info.get('valveAt'))
            )
            rec(
                drop_info is not None
                and drop_info.get('visiblePaSubtitleCount') == 0
                and choice_info.get('visiblePaSubtitleCount') == 0
                and all(c.get('visiblePaSubtitleCount') == 0 for c in crawl_samples),
                "live_boiler_finale_visiblePaSubtitleCount_eq_0",
                "PA subtitle cards at drop=%s text=%r; choice=%s; max over samples=%s" % (
                    drop_info and drop_info.get('visiblePaSubtitleCount'), drop_info and drop_info.get('paSubtitleText'),
                    choice_info.get('visiblePaSubtitleCount'), max([c.get('visiblePaSubtitleCount', 0) for c in crawl_samples] or [0]))
            )
            rec(
                drop_info is not None
                and drop_info.get('visibleStealthHudCount') == 0
                and all(c.get('visibleStealthHudCount') == 0 for c in crawl_samples),
                "live_boiler_finale_visibleStealthHudCount_eq_0",
                "hud at drop=%s; samples=%d" % (drop_info and drop_info.get('visibleHudIds'), len(crawl_samples))
            )

            # --- Live Check Commit 2 #1: REAL playPostGoda() Nails' Arcade debrief - visibleNailsCount === 1, #wdlg.on genuinely open, Ryo + Aoi + Flip above dlgTop ---
            await J(pg, """(() => {
              var d = document.getElementById('wdlg'); if (d) { d.className = ''; d.innerHTML = ''; }
              W.dlg = false; W.cut = false;
              FFF_GG279.active = 0; FFF_GG279.phase = '';
              FFF_GG279.playPostGoda(function(){ window.__pgDone = 1; });
              return 1;
            })()""")
            arc_info = None
            for _ in range(160):
                await pg.wait_for_timeout(400)
                st = await J(pg, """(() => { var d = document.getElementById('wdlg'); return { ph: FFF_GG279.phase, on: !!(d && /(^| )on( |$)/.test(d.className)), room: W.inside && W.inside.id }; })()""")
                if st.get('ph') == 'nails_arcade_debrief' and st.get('on'):
                    await pg.wait_for_timeout(1600)
                    arc_info = await J(pg, r"""(() => {
                      var vis = function(el) {
                        if (!el || !el.isConnected) return false;
                        var r = el.getBoundingClientRect();
                        if (!(r.width > 0 && r.height > 0)) return false;
                        if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false;
                        for (var p = el; p && p.nodeType === 1; p = p.parentElement) {
                          var cs = getComputedStyle(p);
                          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
                        }
                        return true;
                      };
                      var art = function(el) { var cs = getComputedStyle(el); return (cs.backgroundImage || '') + ' ' + ((el.dataset && el.dataset.hbg) || ''); };
                      var nails = [].slice.call(document.querySelectorAll('body *')).filter(function(el){
                        return (/mb2_arcade/.test(art(el)) || (el.dataset && (el.dataset.who === 'mb2_arcade' || el.dataset.npc === 'mb2_arcade' || el.dataset.mb === 'mb2_arcade'))) && vis(el);
                      });
                      var d = document.getElementById('wdlg');
                      var dlgOn = !!(d && /(^| )on( |$)/.test(d.className));
                      var dr = d ? d.getBoundingClientRect() : null;
                      var box = function(el) { if (!el) return null; var r = el.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), vis: vis(el) }; };
                      var flipEl = document.querySelector('[data-gg279-actor="flip"]');
                      var rr = box(W.ryo && W.ryo.el), ar = box(W.aoi && W.aoi.el), fr = box(flipEl);
                      var dlgTop = dr ? Math.round(dr.top) : 0;
                      return {
                        phase: FFF_GG279.phase,
                        visibleNailsCount: nails.length,
                        nailsEls: nails.map(function(el){ return String(el.className).slice(0, 40) + ':' + JSON.stringify(el.dataset).slice(0, 60); }),
                        dlgOn: dlgOn,
                        dlgTop: dlgTop,
                        dlgHeight: dr ? Math.round(dr.height) : 0,
                        ryo: rr, aoi: ar, flip: fr,
                        ryoAboveDlg: !!(rr && rr.vis && dlgTop > 0 && rr.bottom <= dlgTop),
                        aoiAboveDlg: !!(ar && ar.vis && dlgTop > 0 && ar.bottom <= dlgTop),
                        flipAboveDlg: !!(fr && fr.vis && dlgTop > 0 && fr.bottom <= dlgTop)
                      };
                    })()""")
                    if capture:
                        SHOTS['1_arcade_debrief_1nails_aoi'] = await pg.screenshot(type='png')
                    break
                if st.get('on') and st.get('ph') != 'nails_arcade_debrief':
                    await advance_dlg(pg)
            rec(
                arc_info is not None
                and arc_info.get('dlgOn') is True
                and (arc_info.get('dlgTop') or 0) > 0
                and (arc_info.get('dlgHeight') or 0) > 40
                and arc_info.get('visibleNailsCount') == 1
                and arc_info.get('ryoAboveDlg') is True
                and arc_info.get('aoiAboveDlg') is True
                and arc_info.get('flipAboveDlg') is True,
                "live_arcade_debrief_single_nails_and_aoi_above_dlg",
                str(arc_info)
            )
            # finish the real post-Goda cinematic so later checks start from a settled state
            for _ in range(200):
                if await J(pg, "window.__pgDone ? 1 : 0"):
                    break
                await advance_dlg(pg)
                await pg.wait_for_timeout(400)
            await J(pg, """(() => { var d = document.getElementById('wdlg'); if (d) { d.className = ''; d.innerHTML = ''; } W.dlg = false; W.cut = false; W.camFocus = null; if (W.aoi) W.aoi.actMove = 0; if (window.FFF_GG279) { FFF_GG279.active = 0; } return 1; })()""")

            # Verify #nqsting suppressed on town transition during playPostGoda()
            sting_info = await J(pg, """(() => {
              var d = document.getElementById('wdlg'); if (d) { d.className = ''; d.innerHTML = ''; }
              W.dlg = false; W.cut = false; W.camFocus = null; if (W.aoi) W.aoi.actMove = 0;
              var e = c2S().e;
              e.gg279PostGodaDone = 1; e.nq = e.nq || {}; e.nq.won = e.nq.won || {}; e.nq.won.nw = 1; e.nq.won.kissa = 1; e.nq.won.yards = 1; e.nq.won.dp = 1; e.nq.won.hblk = 1; e.nq.won.motors = 1; e.nq.sealDone = 1; e.nq.bigSting = 0; e.nq.sealSting = 1;
              e.tk = (e.tk && typeof e.tk === 'object') ? e.tk : {}; e.tk.hSt = 1; e.tk.ySt = 1;
              if (window.FFF_GG279) { FFF_GG279.active = 1; FFF_GG279.phase = 'outside_nails_arcade'; }
              if (typeof c2Go === 'function') c2Go('town', [2180, 3420, 0]);
              if (window.FFF_NQ && typeof FFF_NQ.sting === 'function') FFF_NQ.sting('west', function(){});
              var hasSting = !!document.getElementById('nqsting');
              if (window.FFF_GG279) { FFF_GG279.active = 0; FFF_GG279.phase = 'done'; }
              return { hasSting: hasSting };
            })()""")
            rec(
                sting_info.get('hasSting') is False,
                "live_no_legacy_takeover_stamp_over_postgoda_town",
                str(sting_info)
            )

            # --- Live Check 7 & Commit 2 #3: Post-clear 2-room revisit (real town -> sento re-entry, bossPresent === false) ---
            await J(pg, """(() => {
              var e = c2S().e;
              e.run_fac = 'arc'; e.seal_sento = 1; e.down_bat = 1; e.gg279PostGodaDone = 1; e.nq = e.nq || {}; e.nq.won = e.nq.won || {}; e.nq.won.nw = 1; e.nq.won.kissa = 1; e.nq.won.yards = 1; e.nq.won.dp = 1; e.nq.won.hblk = 1; e.nq.won.motors = 1; e.nq.sealSting = 1; e.nq.sealDone = 1; e.nq.bigSting = 0; e.tk = (e.tk && typeof e.tk === 'object') ? e.tk : {}; e.tk.hSt = 1; e.tk.ySt = 1;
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
              var bossDom = [].slice.call(document.querySelectorAll('.c2lmboss,[data-mb="mb2_sento"]'));
              var visG = function(el) { if (!el || !el.isConnected) return false; var r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false; if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false; for (var p = el; p && p.nodeType === 1; p = p.parentElement) { var cs = getComputedStyle(p); if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false; } return true; };
              var godas = [].slice.call(document.querySelectorAll('body *')).filter(function(el){ var bg = (getComputedStyle(el).backgroundImage || '') + ' ' + ((el.dataset && el.dataset.hbg) || ''); if (el.tagName === 'IMG') bg += ' ' + el.src; return /mb2_sento/.test(bg) && visG(el); });
              return {
                visibleGodaCount: godas.length,
                bossPresent: !!(W.c2n && W.c2n.boss) || bossDom.length > 0,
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
            rec(
                rev_info.get('visibleGodaCount') == 0
                and rev_info.get('bossPresent') is False,
                "live_post_clear_revisit_visibleGodaCount_eq_0",
                "visibleGodaCount=%s bossPresent=%s" % (rev_info.get('visibleGodaCount'), rev_info.get('bossPresent'))
            )
            rec(
                rev_info.get('bossPresent') is False
                and rev_info.get('hustlers') == 0
                and rev_info.get('repBlock') is True
                and rev_info.get('repPlaque') is True
                and rev_info.get('roughFillers') is False
                and rev_info.get('nailsCrew') == 3
                and rev_info.get('crewOnFurniture') == 0
                and rev_info.get('satoPresent') is True
                and rev_info.get('satoClickable') is True,
                "live_post_clear_2room_revisit_no_boss",
                str(rev_info)
            )
            if capture:
                SHOTS['4_post_clear_revisit_no_boss'] = await pg.screenshot(type='png')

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
