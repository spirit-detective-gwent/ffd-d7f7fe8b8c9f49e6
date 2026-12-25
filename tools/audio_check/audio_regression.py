#!/usr/bin/env python3
"""Permanent Audio Regression & Kitsune BOY Host-Seam Gate (v6.7.24+, Ernest Dec 24, 2026).

Verifies live in Playwright:
  1. Pause Menu & Settings open/close (world AND title) never restart BGM to 0:00.
  2. New Game+ screen preset tabs, row option buttons, Review, Edit, and Back fire ui_sel / ui_back.
  3. Overworld AudioContext recovers to 'running' after simulated visibilitychange hide -> return -> next tap.
  4. Kitsune BOY recovers BOTH AudioContexts (base + v14) after simulated iOS interruption + close/re-entry + tap,
     and verifies 2x HP, enemy SS_MODS, and clean host-seam return.
  5. Real overworld NPC challenger launch -> win AND loss -> overworld return verifying return dialogue,
     star/record update, and bet payout on both win and loss paths.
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
            await bclib.J(pg, "SAVE.ch1 = true; SAVE.gouki = true;")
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

            # Enter world for 1b, 3, 4, 5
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

            # 3. Overworld AudioContext recovery after simulated visibilitychange hide -> return -> next tap
            #    (Use pg.wait_for_timeout while hidden because _freezeTimers intentionally freezes window.setTimeout!)
            ow_b = await pg.evaluate(r"""async () => {
              var A = window.AUDIO && window.AUDIO.st;
              if (!A || !A.ctx) return { ok: false, err: 'no ctx' };
              if (A.ctx.state !== 'running') { try { await A.ctx.resume(); } catch(e){} }
              var stateBefore = A.ctx.state;
              Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
              document.dispatchEvent(new Event('visibilitychange'));
              return { stateBefore };
            }""")
            await pg.wait_for_timeout(340)
            ow_h = await pg.evaluate(r"""() => {
              var A = window.AUDIO && window.AUDIO.st;
              var stateHidden = A && A.ctx ? A.ctx.state : null;
              Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
              document.dispatchEvent(new Event('visibilitychange'));
              return { stateHidden };
            }""")
            await pg.wait_for_timeout(120)
            ow_vis = await pg.evaluate(r"""() => {
              var A = window.AUDIO && window.AUDIO.st;
              return { stateVisibleBeforeTap: A && A.ctx ? A.ctx.state : null };
            }""")
            ow_sus = {**ow_b, **ow_h, **ow_vis}
            # Perform a real user tap gesture (pointerdown/touchstart/click)
            await pg.touchscreen.tap(195, 420)
            await pg.wait_for_timeout(250)
            ow_after = await pg.evaluate(r"""() => {
              var A = window.AUDIO && window.AUDIO.st;
              var stateAfterTap = A && A.ctx ? A.ctx.state : null;
              var resumeBtn = document.getElementById('holdResume');
              if (resumeBtn) resumeBtn.click();
              return { stateAfterTap };
            }""")
            await pg.wait_for_timeout(200)
            ow_after2 = await pg.evaluate(r"""() => {
              var A = window.AUDIO && window.AUDIO.st;
              return { stateAfterResume: A && A.ctx ? A.ctx.state : null, held: !!window.FFF_HELD };
            }""")
            ow_after.update(ow_after2)
            ow_ok = bool(
                ow_sus.get("stateBefore") == "running"
                and ow_sus.get("stateHidden") == "suspended"
                and ow_after.get("stateAfterTap") == "running"
                and ow_after.get("stateAfterResume") == "running"
                and ow_after.get("held") is False
            )
            rec("overworld_visibility_audio_recovery", ow_ok, str({**ow_sus, **ow_after}))

            # 4. Kitsune BOY dual-AudioContext iOS interruption + re-entry + 2x HP & Enemy SS_MODS
            kbc_res = await pg.evaluate(r"""async () => {
              window.FFF_KBC.open({
                mode: 'handheld', ch: 'rin', me: 'ryo', foe: 'aoi', foeSt: 2, startScreen: 'fight'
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
                mode: 'handheld', ch: 'rin', me: 'ryo', foe: 'aoi', foeSt: 2, startScreen: 'fight'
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

            # 5. Real overworld NPC challenger launch -> first win (star + record + return dialogue)
            #    -> rematch win with bet (yen + purse + dialogue) -> rematch loss with bet (yen loss + purse + dialogue)
            npc_res = await pg.evaluate(r"""async () => {
              var HH = window.FFF_HH;
              var SAVE = window.__ev('SAVE'), W = window.__ev('W');
              if (!HH || !SAVE || !W) return { ok: false, err: 'no FFF_HH/SAVE/W' };
              var h = HH.S();
              h.own = 1; h.taught = 1; h.sel = 'ryo';
              h.beat = h.beat || {}; delete h.beat.rin;
              h.rec = h.rec || {}; delete h.rec.rin;
              h.qs = h.qs || {}; var qs0 = h.qs.ryo | 0;
              h.money = h.money || {}; delete h.money.rin;
              SAVE.items = 20;
              W.dlg = false; W.cut = false; W.busy = false;
              var sleep = (ms) => new Promise(r => setTimeout(r, ms));
              var clearDlg = async () => {
                for (var i = 0; i < 12; i++) {
                  var d = document.getElementById('wdlg');
                  if (!d || !d.classList.contains('on')) break;
                  var b = d.querySelector('button');
                  if (b) b.click();
                  else d.click();
                  await sleep(90);
                }
                W.dlg = false;
              };
              var launchViaNpc = async (pickBet) => {
                await clearDlg();
                HH.talk('rin');
                await sleep(160);
                /* Advance any pre-ask banter line if present until Play button appears */
                for (var t = 0; t < 8; t++) {
                  var playBtn = Array.from(document.querySelectorAll('#wdlg button')).find(b => /Play/i.test(b.textContent || ''));
                  if (playBtn) { playBtn.click(); break; }
                  var anyBtn = document.querySelector('#wdlg button');
                  if (anyBtn) anyBtn.click(); else document.getElementById('wdlg')?.click();
                  await sleep(120);
                }
                await sleep(160);
                var wagerPicked = 0;
                if (pickBet) {
                  var betBtn = Array.from(document.querySelectorAll('#wdlg button')).find(b => /¥\d+/.test(b.textContent || ''));
                  if (betBtn) {
                    var m = (betBtn.textContent || '').match(/¥(\d+)/);
                    wagerPicked = m ? parseInt(m[1], 10) : 0;
                    betBtn.click();
                    await sleep(160);
                  }
                }
                /* Advance any walk-up dialogue lines until FFF_KBC opens */
                for (var w = 0; w < 10 && !window.FFF_KBC.isOpen(); w++) {
                  var wb = document.querySelector('#wdlg button');
                  if (wb) wb.click(); else document.getElementById('wdlg')?.click();
                  await sleep(120);
                }
                return { opened: window.FFF_KBC.isOpen(), wagerPicked };
              };
              var finishMatch = async (p1WinsMatch) => {
                window.FFF_KBC.go('fight');
                await sleep(150);
                var ks = window.FFF_KBC.state();
                ks.STATE.p1Wins = p1WinsMatch ? 2 : 0;
                ks.STATE.p2Wins = p1WinsMatch ? 0 : 2;
                ks.STATE.winner = '';
                ks.V8.resDone = false;
                ks.STATE.screen = 'ko';
                await sleep(220);
                window.FFF_KBC.close(false);
                await sleep(260);
                var dlgOn = !!document.getElementById('wdlg')?.classList.contains('on');
                var dlgTxt = (document.getElementById('wdlg')?.textContent || '').trim().slice(0, 80);
                return { dlgOn, dlgTxt };
              };

              /* Path A: First win -> star + beat + record + return dialogue */
              var aLaunch = await launchViaNpc(false);
              var aEnd = aLaunch.opened ? await finishMatch(true) : { dlgOn: false };
              var qsAfterA = (HH.S().qs && HH.S().qs.ryo) | 0;
              var beatAfterA = !!(HH.S().beat && HH.S().beat.rin);
              var recAfterA = Object.assign({}, (HH.S().rec && HH.S().rec.rin) || {});

              /* Path B: Rematch WIN with bet -> yen +wager, purse -wager, return dialogue */
              var yenBeforeB = SAVE.items | 0;
              var purseBeforeB = HH.purse.money('rin');
              var bLaunch = await launchViaNpc(true);
              var bEnd = bLaunch.opened ? await finishMatch(true) : { dlgOn: false };
              var yenAfterB = SAVE.items | 0;
              var purseAfterB = HH.purse.money('rin');
              var recAfterB = Object.assign({}, (HH.S().rec && HH.S().rec.rin) || {});

              /* Path C: Rematch LOSS with bet -> yen -wager, purse +wager, loss record, return dialogue */
              var yenBeforeC = SAVE.items | 0;
              var purseBeforeC = HH.purse.money('rin');
              var cLaunch = await launchViaNpc(true);
              var cEnd = cLaunch.opened ? await finishMatch(false) : { dlgOn: false };
              var yenAfterC = SAVE.items | 0;
              var purseAfterC = HH.purse.money('rin');
              var recAfterC = Object.assign({}, (HH.S().rec && HH.S().rec.rin) || {});
              await clearDlg();

              return {
                a: { opened: aLaunch.opened, dlgOn: aEnd.dlgOn, starDelta: qsAfterA - qs0, beat: beatAfterA, rec: recAfterA },
                b: { opened: bLaunch.opened, wager: bLaunch.wagerPicked, dlgOn: bEnd.dlgOn, yenDelta: yenAfterB - yenBeforeB, purseDelta: purseAfterB - purseBeforeB, rec: recAfterB },
                c: { opened: cLaunch.opened, wager: cLaunch.wagerPicked, dlgOn: cEnd.dlgOn, yenDelta: yenAfterC - yenBeforeC, purseDelta: purseAfterC - purseBeforeC, rec: recAfterC }
              };
            }""")
            npc_ok = bool(
                npc_res
                and npc_res.get("a", {}).get("opened")
                and npc_res["a"].get("dlgOn")
                and npc_res["a"].get("starDelta") == 1
                and npc_res["a"].get("beat") is True
                and npc_res["a"].get("rec", {}).get("w") == 1
                and npc_res.get("b", {}).get("opened")
                and npc_res["b"].get("wager", 0) > 0
                and npc_res["b"].get("dlgOn")
                and npc_res["b"].get("yenDelta") == npc_res["b"].get("wager")
                and npc_res["b"].get("purseDelta") == -npc_res["b"].get("wager")
                and npc_res["b"].get("rec", {}).get("w") == 2
                and npc_res.get("c", {}).get("opened")
                and npc_res["c"].get("wager", 0) > 0
                and npc_res["c"].get("dlgOn")
                and npc_res["c"].get("yenDelta") == -npc_res["c"].get("wager")
                and npc_res["c"].get("purseDelta") == npc_res["c"].get("wager")
                and npc_res["c"].get("rec", {}).get("l") == 1
            )
            rec("npc_challenger_win_and_loss_host_seam", npc_ok, str(npc_res))

            await b.close()
    finally:
        srv.shutdown()

    fails = [c for c in checks if c[1] == "FAIL"]
    print(f"audio_regression: {len(checks) - len(fails)} PASS, {len(fails)} FAIL")
    sys.exit(1 if fails else 0)

asyncio.run(main())
