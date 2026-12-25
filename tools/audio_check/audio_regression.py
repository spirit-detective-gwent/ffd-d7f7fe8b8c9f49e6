#!/usr/bin/env python3
"""Permanent Audio Regression & Kitsune BOY Host-Seam Gate (v6.7.24+, Erik Dec 24, 2026).

Verifies live in Playwright:
  1. Pause Menu & Settings open/close (world AND title) never restart BGM to 0:00.
  2. New Game+ screen preset tabs, row option buttons, Review, Edit, and Back fire ui_sel / ui_back.
  3. Kitsune BOY recovers BOTH AudioContexts (base + v14) after simulated iOS interruption + close/re-entry + tap,
     and verifies 2x HP, enemy SS_MODS, and clean host-seam return.
"""
import asyncio, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "building_check"))
import bclib
from playwright.async_api import async_playwright

async def main():
    site = sys.argv[sys.argv.index("--site") + 1] if "--site" in sys.argv else ROOT
    srv, port = bclib.serve(site)
    errs, checks = [], []
    def rec(name, ok, detail):
        checks.append((name, "PASS" if ok else "FAIL", detail))
        print(f"{'PASS' if ok else 'FAIL'} audio_regression/{name} :: {detail}")

    try:
        async with async_playwright() as p:
            b, ctx, pg = await bclib.newpage(p, port, site, errs)
            # Unlock audio on title screen
            await pg.touchscreen.tap(195, 420)
            await pg.wait_for_timeout(800)

            # 1a. Title Screen -> Settings -> Back must keep titleBed running (no FFF_BEDSTOP / track reset)
            t_res = await pg.evaluate(r"""async () => {
              var stopCount = 0;
              var origStop = window.FFF_BEDSTOP;
              if (origStop) {
                window.FFF_BEDSTOP = function() { stopCount++; return origStop.apply(this, arguments); };
              }
              var btnSet = document.getElementById('btnSet');
              if (btnSet) btnSet.click();
              await new Promise(r => setTimeout(r, 200));
              var settingsVisible = document.getElementById('settings')?.classList.contains('on');
              var backBtn = document.querySelector('#settings .back, #settings button[data-back], #settings button');
              if (backBtn) backBtn.click();
              await new Promise(r => setTimeout(r, 200));
              var titleVisible = document.getElementById('title')?.classList.contains('on');
              if (origStop) window.FFF_BEDSTOP = origStop;
              var vtag = document.querySelector('#title .vtag')?.textContent?.trim();
              var ver = document.getElementById('ver')?.textContent?.trim();
              return { settingsVisible, titleVisible, stopCount, vtag, ver, build: window.FFF_BUILD };
            }""")
            rec("title_settings_bgm_continuity", bool(t_res and t_res.get("settingsVisible") and t_res.get("stopCount") == 0), str(t_res))

            # 2. New Game+ tabs & buttons fire ui_sel / ui_back
            await bclib.J(pg, "SAVE.ch1 = true; SAVE.gouki = true;");
            ng_res = await pg.evaluate(r"""() => {
              var AU = window.AUDIO;
              var played = [];
              var origPlay = AU.play;
              AU.play = function(n) { played.push(n); return origPlay.apply(this, arguments); };
              try {
                window.FFF_NG_OPEN();
                var box = document.getElementById('ngplus');
                ['button[data-pre="fresh"]', 'button[data-pre="classic"]', 'button[data-pre="custom"]', 'button[data-k]', 'button[data-a="review"]', 'button[data-a="edit"]', 'button[data-a="back"]'].forEach(function(sel){
                  var btn = box && box.querySelector(sel);
                  if (btn) btn.click();
                });
              } finally { AU.play = origPlay; }
              var hasSel = played.filter(function(x){ return x === 'ui_sel'; }).length >= 5;
              var hasBack = played.indexOf('ui_back') >= 0;
              return { played: played, ok: hasSel && hasBack };
            }""")
            rec("ngplus_ui_click_sfx", bool(ng_res and ng_res.get("ok")), str(ng_res))

            # Enter world for 1b & 3
            await pg.evaluate("WORLD_API.enter(true)")
            await pg.wait_for_timeout(1500)
            await bclib.skipall(pg, 10)
            await bclib.J(pg, bclib.HUSH)
            await bclib.J(pg, "root.FFF_NO_TUT=1; W.cut=false; W.dlg=false; W.busy=false; W.fading=false;")

            # 1b. World Pause Menu & Settings open/close (fff-resume / iosRecover) must NOT restart active BGM
            w_res = await pg.evaluate(r"""async () => {
              var AU = window.AUDIO;
              var A = AU.st;
              if (A && A.ctx && A.ctx.state !== 'running') { try { await A.ctx.resume(); } catch(e){} }
              if (typeof AU.music === 'function') { try { AU.music('map'); } catch(e){} }
              await new Promise(r => setTimeout(r, 250));
              var srcBefore = A.src;
              var trackBefore = A.track;
              /* Simulate Pause Menu close & Settings close dispatching fff-resume */
              window.dispatchEvent(new Event('fff-resume'));
              if (window.FFF_AUDIO_RECOVER) window.FFF_AUDIO_RECOVER('fff');
              await new Promise(r => setTimeout(r, 150));
              var srcAfter = A.src;
              var trackAfter = A.track;
              return { trackBefore, trackAfter, sameSrc: (srcBefore === srcAfter) };
            }""")
            rec("world_menu_settings_bgm_continuity", bool(w_res and w_res.get("sameSrc")), str(w_res))

            # 3. Kitsune BOY dual-AudioContext iOS interruption + re-entry + host-seam NPC challenger return
            kbc_res = await pg.evaluate(r"""async () => {
              var cbResult = null;
              window.FFF_KBC.open({
                mode: 'handheld', ch: 'rin', me: 'ryo', foe: 'aoi', foeSt: 2, startScreen: 'fight',
                onResult: function(won) { cbResult = won; }
              });
              await new Promise(r => setTimeout(r, 250));
              var st1 = window.FFF_KBC.audioState();
              var ks = window.FFF_KBC.state();
              var p1 = ks.STATE.fighters[0], p2 = ks.STATE.fighters[1];
              var hpOk = !!(p1 && p1.maxHp >= 350 && p2 && p2.maxHp >= 350);
              var enemyMods = (p2 && p2._kbcLive && p2._kbcLive.enemyMods) || [];
              /* Simulate iOS interruption (suspend both contexts) */
              if (st1.baseCtx && st1.baseCtx.suspend) await st1.baseCtx.suspend();
              if (st1.v14Ctx && st1.v14Ctx.suspend) await st1.v14Ctx.suspend();
              var stSus = window.FFF_KBC.audioState();
              /* Close and re-enter + recover */
              window.FFF_KBC.close(false);
              window.FFF_KBC.open({
                mode: 'handheld', ch: 'rin', me: 'ryo', foe: 'aoi', foeSt: 2, startScreen: 'fight',
                onResult: function(won) { cbResult = won; }
              });
              window.FFF_KBC.recoverAudio();
              await new Promise(r => setTimeout(r, 200));
              var stRec = window.FFF_KBC.audioState();
              window.FFF_KBC.close(false);
              return {
                hpOk, p1Hp: p1 && p1.maxHp, p2Hp: p2 && p2.maxHp, enemyMods,
                susBase: stSus.base, susV14: stSus.v14,
                recBase: stRec.base, recV14: stRec.v14, recMuted: stRec.muted,
                closedClean: !window.FFF_KBC.isOpen()
              };
            }""")
            kbc_ok = bool(
                kbc_res
                and kbc_res.get("hpOk")
                and len(kbc_res.get("enemyMods") or []) >= 1
                and kbc_res.get("recBase") == "running"
                and kbc_res.get("recV14") == "running"
                and kbc_res.get("recMuted") is False
                and kbc_res.get("closedClean")
            )
            rec("kbc_dual_ctx_recovery_and_host_seam", kbc_ok, str(kbc_res))

            await b.close()
    finally:
        srv.shutdown()

    fails = [c for c in checks if c[1] == "FAIL"]
    print(f"audio_regression: {len(checks) - len(fails)} PASS, {len(fails)} FAIL")
    sys.exit(1 if fails else 0)

asyncio.run(main())
