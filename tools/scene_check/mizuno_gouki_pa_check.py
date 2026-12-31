#!/usr/bin/env python3
"""Regression check: Mizuno post-fight bond choice and Goki Library PA scene.

Verifies at 1x (390x844, touch, headless Chromium):
  1. BOND_Q.mini_mb_lib uses the o:{fierce,strategic,balanced} schema and
     BOND_TXT.mini_mb_lib maps fierce/strategic/balanced cleanly.
  2. Winning mb_lib in the Library Archive (dl_archive) runs libPost() cleanly.
  3. The '@bond' mini_mb_lib prompt opens with 3 options (no TypeError on Q.o,
     no doubled periods) and plays the chosen path's Ryo/Aoi exchange.
  4. The full Goki PA sequence plays in order after the bond choice:
     - ceiling speaker clicks on (pa:'on')
     - Goki: "One shelf down, Kazan..." (with PA burst/horn dressing + goki_pa_shelf.mp3)
     - Ryo: "Gouki. Come down here and say that."
     - Goki: "And ruin the show?..." (with PA dressing + goki_pa_drum.mp3)
     - Goki: "Hurry on over, Kazan..." (with PA dressing + goki_pa_hungry.mp3)
     - Aoi: "He's leading us straight into her hall."
     - Ryo: "Good. Then we shut her drum off next."
     - speaker clicks off (pa:'off')
  5. Scene ends cleanly (libS().stood === 1, W.dlg === false, W.scr === 0) with 0 errors.

Usage: /workspace/pwenv/bin/python tools/scene_check/mizuno_gouki_pa_check.py --site . [--proof-dir DIR]
"""
import argparse
import asyncio
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)


async def read_dlg(pg):
    return await pg.evaluate(r"""() => {
        const d = document.querySelector("#wdlg");
        const drop = document.querySelector("#wdrop.on, .drop-spot.on");
        const on = !!(d && d.classList.contains("on"));
        const cls = d ? d.className : "";
        const txt = d ? (d.innerText || "").replace(/\s+/g, " ").replace(/\u2060/g, "").trim() : "";
        const tw = d ? d.querySelector(".tw") : null;
        const twDone = !tw || tw.classList.contains("done");
        const paOn = !!(d && d.classList.contains("pa") && d.querySelector("svg.pa-burst") && d.querySelector(".pa-horn"));
        const bondBtns = d ? [...d.querySelectorAll("button.bondopt")].filter(b => b.offsetParent !== null).map(b => b.innerText.trim()) : [];
        return { on, cls, txt, twDone, paOn, bondBtns, drop: !!drop };
    }""")


async def tap_dlg(pg):
    coords = await pg.evaluate(r"""() => {
        const d = document.querySelector("#wdlg.on");
        if (!d) return null;
        const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden"; };
        const bs = [...d.querySelectorAll("button")].filter(e => /^(Next|Continue|OK|Nice|Got it|▸)/i.test((e.textContent||"").trim()) && vis(e));
        if (bs.length) { const r = bs[0].getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2]; }
        const r = d.getBoundingClientRect();
        return [r.x + r.width/2, r.y + r.height/2];
    }""")
    if coords:
        await pg.touchscreen.tap(coords[0], coords[1])


async def run(site, proof_dir=None):
    from playwright.async_api import async_playwright
    from sclib import boot_ch1, J, INB, END

    if proof_dir:
        os.makedirs(proof_dir, exist_ok=True)

    errs = []
    passes, fails = [], []

    def check(name, cond, detail=""):
        msg = ("PASS " if cond else "FAIL ") + name + (f": {detail}" if detail else "")
        print(msg, flush=True)
        (passes if cond else fails).append(msg)

    async with async_playwright() as p:
        srv, br, ctx, pg = await boot_ch1(p, site, errs)
        try:
            voice_urls = []
            pg.on("request", lambda req: voice_urls.append(req.url) if "voice_pack/" in req.url else None)

            await pg.evaluate(r"""() => {
                window.__EVLOG = [];
                window.__AUDIO_PLAYS = [];
                if (window.AUDIO && typeof window.AUDIO.playUrl === "function") {
                    const orig = window.AUDIO.playUrl.bind(window.AUDIO);
                    window.AUDIO.playUrl = function(url, ...rest) {
                        window.__AUDIO_PLAYS.push(String(url));
                        return orig(url, ...rest);
                    };
                }
            }""")
            await J(pg, """(function(){
                var _origEv = ev;
                ev = function(e) { window.__EVLOG.push(String(e)); return _origEv.apply(this, arguments); };
                return 1;
            })()""")

            # 1. Schema check
            schema = await J(pg, """(function(){
                var q = BOND_Q.mini_mb_lib, t = BOND_TXT.mini_mb_lib;
                return {
                    hasO: !!(q && q.o && q.o.fierce && q.o.strategic && q.o.balanced),
                    noABC: !(q && (q.a || q.b || q.c)),
                    txtKeys: t ? Object.keys(t).sort() : [],
                    noMx: !(t && t._mx)
                };
            })()""")
            check("bond_schema_valid",
                  schema.get("hasO") and schema.get("noABC") and schema.get("noMx") and schema.get("txtKeys") == ["balanced", "fierce", "strategic"],
                  str(schema))

            # 2. Clean Ch1 state in Library Archive (balanced path)
            await J(pg, """(function(){
                SAVE.chapter = 1; SAVE.ch1 = 0; SAVE.gouki = 0; SAVE.intro = 1;
                SAVE.mb = {}; SAVE.sc = SAVE.sc || {};
                SAVE.sc.nurse = 1; SAVE.sc.after = 1; SAVE.sc.why = 1;
                SAVE.sc.lib_enter = 1; SAVE.sc.lib_hall = 1;
                if (STORY && STORY.bondPick) {
                    SAVE.bond = { path: null, px: 0, picks: {} };
                    STORY.bondPick(SAVE, "first", "balanced", "balanced");
                }
                if (typeof libS === "function") {
                    var ls = libS();
                    ls.e = ls.e || {}; ls.e.foyer = 1; ls.e.entry = 1; ls.e.ante = 1;
                    ls.unp = { s_pony: 1, s_mio: 1, s_boy: 1 };
                    ls.akey = 1; ls.okey = 1; ls.kenta = 1; ls.coll = 1;
                }
                SAVE.hp = MAXHP;
                save();
                libGo("archive");
                return 1;
            })()""")
            await pg.wait_for_timeout(900)

            # 3. Start Mizuno fight via libNpc("archive", "mizuno")
            await J(pg, "libNpc('archive', 'mizuno'); 1")
            await pg.wait_for_timeout(450)

            for _ in range(30):
                if await J(pg, INB):
                    break
                btn_coords = await pg.evaluate(r"""() => {
                    const d = document.querySelector("#wdlg.on");
                    if (!d) return null;
                    const vis = e => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden"; };
                    const bs = [...d.querySelectorAll("button")].filter(vis);
                    for (const b of bs) {
                        const t = (b.textContent || "").trim().toLowerCase();
                        if (t.includes("fight") || t === "next ▸" || t === "ok" || t === "continue") {
                            const r = b.getBoundingClientRect();
                            return [r.x + r.width/2, r.y + r.height/2];
                        }
                    }
                    const r = d.getBoundingClientRect();
                    return [r.x + r.width/2, r.y + r.height/2];
                }""")
                if btn_coords:
                    await pg.touchscreen.tap(btn_coords[0], btn_coords[1])
                await pg.wait_for_timeout(350)

            check("mizuno_battle_started", bool(await J(pg, INB)))
            await pg.wait_for_timeout(1000)
            await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(END) + " + ')(' + w + ')')", "true")
            await pg.wait_for_timeout(1100)

            # Tap through victory screen until back in #world
            for _ in range(35):
                in_world = await J(pg, "!!(W.on && !(root.FFF_UI && root.FFF_UI.ST && root.FFF_UI.ST.inGame) && !document.querySelector('#result.on'))")
                if in_world:
                    break
                res_btn = pg.locator("#result.on button").first
                if await res_btn.count() and await res_btn.is_visible():
                    box = await res_btn.bounding_box()
                    if box:
                        await pg.touchscreen.tap(box["x"] + box["width"]/2, box["y"] + box["height"]/2)
                else:
                    await pg.touchscreen.tap(195, 700)
                await pg.wait_for_timeout(450)

            await pg.wait_for_timeout(600)

            # 4. Walk through the ENTIRE post-fight dialogue with real taps
            seen = []
            bond_opts_seen = []
            pa_dressed_lines = []
            shots_taken = set()

            for step in range(90):
                state = await read_dlg(pg)

                if state["drop"]:
                    btn = pg.locator("#wdrop.on button, .drop-spot.on button").first
                    if await btn.count() and await btn.is_visible():
                        box = await btn.bounding_box()
                        if box:
                            await pg.touchscreen.tap(box["x"] + box["width"]/2, box["y"] + box["height"]/2)
                    else:
                        await pg.touchscreen.tap(195, 420)
                    await pg.wait_for_timeout(450)
                    continue

                if not state["on"]:
                    await pg.wait_for_timeout(850)
                    state = await read_dlg(pg)
                    if not state["on"]:
                        break

                if state["bondBtns"]:
                    bond_opts_seen = state["bondBtns"]
                    if proof_dir and "bond" not in shots_taken:
                        await pg.screenshot(path=os.path.join(proof_dir, "01_bond_choice.png"))
                        shots_taken.add("bond")
                    b = pg.locator("#wdlg button.bondopt").nth(2)
                    box = await b.bounding_box()
                    if box:
                        await pg.touchscreen.tap(box["x"] + box["width"]/2, box["y"] + box["height"]/2)
                        await pg.wait_for_timeout(450)
                        if await pg.evaluate("() => !!(document.querySelector('#wdlg.bask.on'))"):
                            await pg.touchscreen.tap(box["x"] + box["width"]/2, box["y"] + box["height"]/2)
                            await pg.wait_for_timeout(550)
                    continue

                # If typewriter is still running, tap once inside the box to finish revealing the line
                if not state["twDone"]:
                    await tap_dlg(pg)
                    for _w in range(25):
                        await pg.wait_for_timeout(100)
                        state = await read_dlg(pg)
                        if not state["on"] or state["twDone"] or state["bondBtns"]:
                            break

                if not state["on"] or state["bondBtns"]:
                    continue

                txt = state["txt"]
                if txt and (not seen or seen[-1] != txt):
                    seen.append(txt)
                    if state["paOn"]:
                        pa_dressed_lines.append(txt)
                    if proof_dir:
                        if "ceiling speaker clicks on" in txt and "pa_on" not in shots_taken:
                            await pg.screenshot(path=os.path.join(proof_dir, "02_pa_on.png"))
                            shots_taken.add("pa_on")
                        elif "One shelf down, Kazan" in txt and "pa1" not in shots_taken:
                            await pg.screenshot(path=os.path.join(proof_dir, "03_gouki_pa_1.png"))
                            shots_taken.add("pa1")
                        elif "And ruin the show" in txt and "pa2" not in shots_taken:
                            await pg.screenshot(path=os.path.join(proof_dir, "04_gouki_pa_2.png"))
                            shots_taken.add("pa2")
                        elif "Hurry on over, Kazan" in txt and "pa3" not in shots_taken:
                            await pg.screenshot(path=os.path.join(proof_dir, "05_gouki_pa_3.png"))
                            shots_taken.add("pa3")
                        elif "speaker clicks off" in txt and "pa_off" not in shots_taken:
                            await pg.screenshot(path=os.path.join(proof_dir, "06_pa_off.png"))
                            shots_taken.add("pa_off")

                # Real tap to advance to next line
                await tap_dlg(pg)
                await pg.wait_for_timeout(320)

            check("bond_choice_3_options", len(bond_opts_seen) == 3 and all(".." not in o for o in bond_opts_seen), str(bond_opts_seen))

            expected_seq = [
                ("bond_ryo_balanced", "Leave him. Twelve classmates are still in that gym"),
                ("bond_aoi_balanced", "Not one of them stays behind tonight"),
                ("pa_on", "ceiling speaker clicks on"),
                ("gouki_pa_1", "One shelf down, Kazan. Look at you two, playing savior in the dark."),
                ("ryo_reply_1", "Gouki. Come down here and say that."),
                ("gouki_pa_2", "And ruin the show? Hear that drumbeat across the courtyard?"),
                ("gouki_pa_3", "Hurry on over, Kazan. I get hungry when I wait."),
                ("aoi_reply", "leading us straight into her hall."),
                ("ryo_reply_2", "Good. Then we shut her drum off next."),
                ("pa_off", "The speaker clicks off. The stacks go quiet."),
            ]
            last_idx = -1
            for key, needle in expected_seq:
                found_idx = next((i for i, s in enumerate(seen) if i > last_idx and needle in s), -1)
                check(f"seq_{key}", found_idx >= 0, f"idx={found_idx}")
                if found_idx >= 0:
                    last_idx = found_idx

            goki_dressed = sum(1 for needle in ["One shelf down, Kazan", "And ruin the show?", "Hurry on over, Kazan"]
                               if any(needle in s for s in pa_dressed_lines))
            check("gouki_pa_dressing_all_3", goki_dressed == 3, f"dressed={goki_dressed}/3")

            evlog = await pg.evaluate("() => window.__EVLOG || []")
            pa_evs = [e for e in evlog if e.startswith("world:pa:")]
            check("pa_events_fired",
                  any(e.startswith("world:pa:on:") for e in pa_evs)
                  and sum(1 for e in pa_evs if e.startswith("world:pa:line:")) == 3
                  and any(e.startswith("world:pa:off:") for e in pa_evs),
                  str(pa_evs))

            audio_plays = await pg.evaluate("() => window.__AUDIO_PLAYS || []")
            all_vox = voice_urls + audio_plays
            for clip in ["goki_pa_shelf.mp3", "goki_pa_drum.mp3", "goki_pa_hungry.mp3"]:
                check(f"voice_{clip}", any(clip in u for u in all_vox), f"matched in {len(all_vox)} audio calls")

            end_state = await J(pg, "({dlg:!!W.dlg, scr:W.scr|0, stood:!!libS().stood, beaten:beaten('mb_lib'), mzPick:SAVE.sc && SAVE.sc.mz})")
            check("post_scene_clean_end",
                  (not end_state.get("dlg")) and end_state.get("scr") == 0 and end_state.get("stood") and end_state.get("beaten") and end_state.get("mzPick") == "balanced",
                  str(end_state))
            check("zero_page_errors", len(errs) == 0, str(errs))

        finally:
            await br.close()
            srv.shutdown()

    print(f"SUMMARY: {len(passes)} PASS, {len(fails)} FAIL", flush=True)
    return 0 if not fails else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=".")
    ap.add_argument("--proof-dir", default=None)
    args = ap.parse_args()
    sys.exit(asyncio.run(run(args.site, args.proof_dir)))


if __name__ == "__main__":
    main()
