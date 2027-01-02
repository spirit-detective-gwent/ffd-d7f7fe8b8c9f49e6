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
     - Aoi: "Not yet. The students we freed have nowhere safe but the Nurse’s Office. We make sure they get there first." (aoi_lib_pa_nurse.mp3)
       or, if only Sota got out: "Not yet. Arai-kun’s the only one who made it out. We get him to the Nurse’s Office first." (aoi_lib_pa_nurse_sota.mp3)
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


NEW_AOI_TEXT = "Not yet. The students we freed have nowhere safe but the Nurse\u2019s Office. We make sure they get there first."
NEW_AOI_ID = "aoi_lib_pa_nurse"


SOTA_AOI_TEXT = "Not yet. Arai-kun\u2019s the only one who made it out. We get him to the Nurse\u2019s Office first."
SOTA_AOI_ID = "aoi_lib_pa_nurse_sota"


async def run(site, proof_dir=None, variant="freed"):
    aoi_text = NEW_AOI_TEXT if variant == "freed" else SOTA_AOI_TEXT
    aoi_id = NEW_AOI_ID if variant == "freed" else SOTA_AOI_ID
    other_text = SOTA_AOI_TEXT if variant == "freed" else NEW_AOI_TEXT
    other_id = SOTA_AOI_ID if variant == "freed" else NEW_AOI_ID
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

            await pg.evaluate(r"""(id) => {
                window.__NEW_AOI_OBS = [];
                const story = window.FFF_STORY_VOICE;
                const origPlay = story.play;
                story.play = function(buf, opt) {
                    const v = window.CH1_VOICE && window.CH1_VOICE.state();
                    const gains = [];
                    const ctx = window.AUDIO && window.AUDIO.st && window.AUDIO.st.ctx;
                    const origGain = ctx && ctx.createGain;
                    if (ctx) {
                        ctx.createGain = function(...args) {
                            const g = origGain.apply(this, args);
                            gains.push(g);
                            return g;
                        };
                    }
                    let ok;
                    try {
                        ok = origPlay.apply(this, arguments);
                    } finally {
                        if (ctx) ctx.createGain = origGain;
                    }
                    if (ok) {
                        const lane = story.state();
                        const entry = {
                            id: v ? v.pending : null,
                            duration: buf ? buf.duration : null,
                            lane: 'story',
                            level: lane.level,
                            gain: gains.length ? gains[0].gain.value : null,
                            duck: window.AUDIO && window.AUDIO.st ? window.AUDIO.st.duckK : null,
                            text: ''
                        };
                        const d = document.querySelector('#wdlg');
                        entry.text = d ? (d.innerText || '').replace(/\s+/g, ' ').replace(/\u2060/g, '').trim() : '';
                        window.__NEW_AOI_OBS.push(entry);
                    }
                    if (ok) {
                        const entry = window.__NEW_AOI_OBS[window.__NEW_AOI_OBS.length - 1];
                        queueMicrotask(() => {
                            const now = window.CH1_VOICE.state();
                            entry.id = now.current || entry.id;
                            const d = document.querySelector('#wdlg');
                            if (d && d.innerText) entry.text = (d.innerText || '').replace(/\s+/g, ' ').replace(/\u2060/g, '').trim();
                        });
                    }
                    return ok;
                };
                // Capture dialogue text while this voice is playing, before the test taps to reveal the text
                // (a tap inside the dialogue box stops story voices).
                window.__AOI_MUTATION = new MutationObserver(() => {
                    const v = window.CH1_VOICE && window.CH1_VOICE.state();
                    if (!v || v.current !== id || !v.lanePlaying) return;
                    const entry = window.__NEW_AOI_OBS.slice().reverse().find(o => o.id === id);
                    const d = document.querySelector('#wdlg');
                    if (entry && d) {
                        entry.during = (d.innerText || '').replace(/\s+/g, ' ').replace(/\u2060/g, '').trim();
                    }
                });
                window.__AOI_MUTATION.observe(document.body, { childList: true, subtree: true, characterData: true });
            }""", aoi_id)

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
                    ls.e = ls.e || {}; ls.e.foyer = 1; ls.e.entry = 1; ls.e.ante = 1; ls.e.archive = 1; /* avoid racing auto-bossEnt with direct libNpc() */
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

            for _ in range(50):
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
            # Set the rescue state immediately before winning the fight.
            state_js = r"""(function(){
                delete SAVE.libTally;
                var S = libS(), h = libH();
                var freed = FREED;
                h.roll.hina = 'lost';
                h.roll.s_pony = 'lost';
                h.roll.s_mio = freed ? 'saved' : 'lost';
                h.roll.s_boy = 'saved';
                S.unp = { s_boy: 1, s_mio: freed ? 1 : 0, s_pony: 0 };
                S.f = S.f || {}; S.f.peri_ev = 0;
                S.kenta = 0;
                /* Yuto has moved to the Storehouse; an unrescued Yuto must not count. */
                delete h.roll.yuto;
                var rh = raceH(); rh.roll.yuto = 'held';
                if (SAVE.raceTally) delete SAVE.raceTally;
                save();
                return { roll: h.roll, students: libPostNurseStudents() };
            })()""".replace("FREED", "true" if variant == "freed" else "false")
            student_state = await J(pg, state_js)
            check("student_state_" + variant,
                  isinstance(student_state, dict) and student_state.get("students") == (["mio"] if variant == "freed" else []),
                  str(student_state))

            if variant == "freed":
                matrix = await J(pg, r"""(function(){
                    var savedS = libS(), savedH = libH(), savedR = raceH();
                    var snap = JSON.parse(JSON.stringify({
                        libTally: SAVE.libTally, roll: savedH.roll, unp: savedS.unp,
                        kenta: savedS.kenta, peri: savedS.f.peri_ev, yuto: savedR.roll.yuto
                    })), out = {};
                    function selected() {
                        return libLampLines('post').filter(function(q) {
                            return q[0] === 'aoi' && (q[1] === TEXTA || q[1] === TEXTB);
                        }).map(function(q) { return q[1] === TEXTA ? 'freed' : 'sota'; }).join(',');
                    }
                    function reset() {
                        delete SAVE.libTally;
                        var S = libS(), h = libH();
                        h.roll.hina = 'lost'; h.roll.s_mio = 'lost'; h.roll.s_pony = 'lost';
                        h.roll.s_boy = 'saved'; delete h.roll.yuto;
                        S.unp = { s_boy: 1 }; S.kenta = 0;
                        S.f = S.f || {}; S.f.peri_ev = 0;
                        raceH().roll.yuto = 'held';
                    }
                    try {
                        reset(); out.sota_only = selected();
                        ['hina','mio','kenta','yuto','s_pony'].forEach(function(id) {
                            reset();
                            var S = libS(), h = libH(), k = id === 'mio' ? 's_mio' : id;
                            if (id === 'kenta') S.kenta = 1; else h.roll[k] = 'saved';
                            out[id] = selected();
                            if (id !== 'kenta') {
                                h.roll[k] = 'lost'; out[id + '_lost'] = selected();
                                h.roll[k] = 'saved';
                                SAVE.libTally = { saved: [], lost: [k], freed: [] };
                                out[id + '_tally_lost'] = selected();
                            }
                        });
                        reset(); libH().roll.hina = 'held'; out.lamp_freed = selected();
                        return out;
                    } finally {
                        function restore(obj, key, src, sk) {
                            if (Object.prototype.hasOwnProperty.call(src, sk)) obj[key] = src[sk];
                            else delete obj[key];
                        }
                        Object.keys(savedH.roll).forEach(function(k) { delete savedH.roll[k]; });
                        Object.assign(savedH.roll, snap.roll);
                        restore(SAVE, 'libTally', snap, 'libTally');
                        restore(savedS, 'unp', snap, 'unp');
                        restore(savedS, 'kenta', snap, 'kenta');
                        restore(savedS.f, 'peri_ev', snap, 'peri');
                        restore(savedR.roll, 'yuto', snap, 'yuto');
                    }
                })()""".replace("TEXTA", json.dumps(NEW_AOI_TEXT)).replace("TEXTB", json.dumps(SOTA_AOI_TEXT)))
                expected_matrix = {"sota_only": "sota", "lamp_freed": "freed"}
                for student in ["hina", "mio", "kenta", "yuto", "s_pony"]:
                    expected_matrix[student] = "freed"
                    if student != "kenta":
                        expected_matrix[student + "_lost"] = "sota"
                        expected_matrix[student + "_tally_lost"] = "sota"
                check("aoi_nurse_selection_all_students", matrix == expected_matrix, str(matrix))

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
            aoi_visible = []
            bond_opts_seen = []
            pa_dressed_lines = []
            shots_taken = set()

            for step in range(180):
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
                    # Jan 1 2027: Mizuno's approved results play between his six-line scene and the bond choice.
                    # Wait through the locked results, then continue with the same bond and PA checks.
                    waited = 0
                    while not state["on"] and waited < 80:
                        active = await pg.evaluate("() => !!(window.FFF_U1_WIN && window.FFF_U1_WIN.state && window.FFF_U1_WIN.state().active)")
                        if not active:
                            await pg.wait_for_timeout(500)
                            state = await read_dlg(pg)
                            break
                        await pg.wait_for_timeout(500)
                        waited += 1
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
                if aoi_text in txt and not aoi_visible:
                    aoi_visible.append(txt)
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

                if proof_dir and "new_aoi" not in shots_taken and aoi_text in txt:
                    shots_taken.add("new_aoi")
                    await pg.screenshot(path=os.path.join(proof_dir, "07_aoi_nurse_" + variant + ".png"))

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
                ("aoi_reply_nurse", aoi_text),
                ("pa_off", "The speaker clicks off. The stacks go quiet."),
            ]
            last_idx = -1
            for key, needle in expected_seq:
                found_idx = next((i for i, s in enumerate(seen) if i > last_idx and needle in s), -1)
                check(f"seq_{key}", found_idx >= 0, f"idx={found_idx}")
                if found_idx >= 0:
                    last_idx = found_idx

            norm = lambda t: t.replace("'", "’").replace("⁠", "")

            def quote(t):
                t = norm(t)
                if "“" in t:
                    t = t.split("“", 1)[1].split("”", 1)[0]
                    t = t.split(" Next", 1)[0]
                return t.strip()

            # Collapse captures taken while the same dialogue line was still typing.
            full_seen = []
            for t in seen:
                if full_seen:
                    prev, cur = quote(full_seen[-1]), quote(t)
                    if prev and cur.startswith(prev) and full_seen[-1].split("“")[0] == t.split("“")[0]:
                        full_seen[-1] = t
                        continue
                full_seen.append(t)

            idx = next((i for i, t in enumerate(full_seen) if "Good. Then we shut her drum off next." in t), -1)
            adjacent = (idx >= 0 and idx + 2 < len(full_seen)
                        and norm(aoi_text) == quote(full_seen[idx + 1])
                        and "The speaker clicks off. The stacks go quiet." in full_seen[idx + 2])
            check("aoi_nurse_directly_after_ryo", adjacent, str(full_seen[idx:idx + 3] if idx >= 0 else full_seen))

            resolved = await pg.evaluate("async (t) => { await window.CH1_VOICE.ready(); return window.CH1_VOICE.resolve('aoi', t); }", aoi_text)
            obs = await pg.evaluate("() => window.__NEW_AOI_OBS || []")
            played = await pg.evaluate("(id) => window.CH1_VOICE.history().filter(h => h.ev === 'play' && h.d && h.d.id === id)", aoi_id)
            check("aoi_nurse_voice_mapped",
                  bool(resolved) and resolved.get("id") == aoi_id and resolved.get("kind") == "line"
                  and os.path.isfile(os.path.join(site, "voice_pack", "ch1", "aoi", aoi_id + ".mp3")),
                  str(resolved))
            matching = [o for o in obs if o.get("id") == aoi_id]
            during = quote(matching[0].get("during", "")) if matching else ""
            check("aoi_nurse_voice_played_with_line",
                  len(matching) == 1 and len(played) == 1 and bool(aoi_visible)
                  and bool(during) and norm(aoi_text).startswith(during)
                  and "Aoi" in matching[0].get("during", "")
                  and any(aoi_id + ".mp3" in u for u in voice_urls),
                  str({"observed": matching, "visible": aoi_visible, "played": played}))
            check("aoi_nurse_story_mix",
                  any(o.get("lane") == "story" and o.get("level") == 0.74 and o.get("duck") == 0.70
                      and (o.get("gain") or 0) > 0 for o in matching),
                  str(matching[:3]))

            wrong_voice = [o for o in obs if o.get("id") == other_id]
            wrong_voice += await pg.evaluate("(id) => window.CH1_VOICE.history().filter(h => h.ev === 'play' && h.d && h.d.id === id)", other_id)
            check("aoi_nurse_other_variant_absent",
                  not any(norm(other_text) in norm(t) for t in seen) and not wrong_voice,
                  str(wrong_voice))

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


async def run_all(site, proof_dir=None, variant="all"):
    variants = ["freed", "sota"] if variant == "all" else [variant]
    rc = 0
    for v in variants:
        print("=== " + v + " ===", flush=True)
        rc |= await run(site, proof_dir, v)
    return rc


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=".")
    ap.add_argument("--proof-dir", default=None)
    ap.add_argument("--variant", choices=["all", "freed", "sota"], default="all")
    args = ap.parse_args()
    sys.exit(asyncio.run(run_all(args.site, args.proof_dir, args.variant)))


if __name__ == "__main__":
    main()
