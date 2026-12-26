#!/usr/bin/env python3
"""Live Playwright verification & 2x zoomed canvas close-up capture for Shonen Showdown v6.7.31 B-button traits & kinetic juice."""
import base64, http.server, io, os, socketserver, sys, threading
from PIL import Image
from playwright.sync_api import sync_playwright

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT_DIR = os.environ.get("KBC_PREVIEW_DIR", "/workspace/showdown_v6731_preview")
os.makedirs(OUT_DIR, exist_ok=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=REPO, **kwargs)
    def log_message(self, format, *args):
        pass


def start_server():
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def capture_zoomed_canvas(page, fname, crop_norm=(0.045, 0.082, 0.955, 0.568)):
    """Grab the live KBC canvas, crop cleanly to the GBC LCD battle screen, and upscale 2x nearest-neighbor."""
    b64 = page.evaluate("""() => {
        const ov = document.getElementById('kbc-overlay');
        if (!ov) return null;
        const cvs = ov.querySelectorAll('canvas');
        for (const c of cvs) {
            if (c.width >= 300 && c.height >= 300) return c.toDataURL('image/png');
        }
        return cvs.length ? cvs[0].toDataURL('image/png') : null;
    }""")
    assert b64 and b64.startswith("data:image/png;base64,"), f"Could not read live canvas for {fname}"
    raw = base64.b64decode(b64.split(",", 1)[1])
    im = Image.open(io.BytesIO(raw)).convert("RGBA")
    w, h = im.size
    x0, y0, x1, y1 = [int(round(v)) for v in (w * crop_norm[0], h * crop_norm[1], w * crop_norm[2], h * crop_norm[3])]
    cropped = im.crop((max(0, x0), max(0, y0), min(w, x1), min(h, y1)))
    zoomed = cropped.resize((cropped.width * 2, cropped.height * 2), Image.Resampling.NEAREST)
    out_path = os.path.join(OUT_DIR, fname)
    zoomed.save(out_path)
    return out_path, zoomed.size


def open_training(page, p1_idx, p2_idx=1):
    page.evaluate("""([i1, i2]) => {
        const k = window.FFF_KBC;
        if (!k.isOpen()) k.open({ startScreen: 'fight' });
        const st = k.state().STATE;
        st.p1Idx = i1;
        st.p2Idx = i2;
        st.cpuMode = 'dummy';
        if (k.state().V8) k.state().V8.diff = 'dummy';
        k.startMatch(true);
        st.cpuMode = 'dummy';
        if (k.state().V8) k.state().V8.diff = 'dummy';
        st.roundBannerT = 0;
        st.bannerT = 0;
        st.bannerText = '';
        st.introT = 0;
        st.fighters[0].hp = st.fighters[0].maxHp;
        st.fighters[1].hp = st.fighters[1].maxHp;
        st.fighters[1].abGuardT = 0;
    }""", [p1_idx, p2_idx])
    page.wait_for_timeout(120)


def main():
    httpd, port = start_server()
    passes = []
    fails = []
    pageerrors = []
    saved = []

    def check(name, cond, detail=""):
        if cond:
            passes.append(f"{name} :: {detail}")
            print(f"PASS: {name} :: {detail}")
        else:
            fails.append(f"{name} :: {detail}")
            print(f"FAIL: {name} :: {detail}")

    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(headless=True)
            context = browser.new_context(viewport={"width": 430, "height": 932}, device_scale_factor=2)
            page = context.new_page()
            page.on("pageerror", lambda err: pageerrors.append(str(err)))
            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="domcontentloaded", timeout=30000)
            page.wait_for_function("() => typeof window.FFF_KBC === 'object' && typeof window.__SANDBOX === 'object'", timeout=20000)

            # 0. Verify double-tap dash removed on phone
            open_training(page, 0, 1)
            dtap = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0];
                p1.state = 'idle'; p1.dashT = 0; p1.dashCd = 0;
                window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' }));
                window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' }));
                window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight' }));
                window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ArrowRight' }));
                return { state: p1.state, dashT: p1.dashT };
            }""")
            check("no_double_tap_dash", dtap["state"] != "dash" and dtap["dashT"] == 0, dtap)

            # 1. SHON'RYU: Far B Crimson Flash-Step (low-cost, ~0.4s invuln) -> Close B Crimson Surge (full B cost)
            open_training(page, 0, 1)
            shon_far = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.x = 120; p2.x = 340; p1.onGround = p2.onGround = true;
                p1.specialMeter = 65; p1.kbBCd = 0; p1.invuln = 0; p1.afterimages = [];
                window.__SANDBOX.smartB(0);
                return {
                    meterSpent: 65 - p1.specialMeter,
                    invuln: Number(p1.invuln.toFixed(2)),
                    afterimages: p1.afterimages.length,
                    distAfter: Math.round(Math.abs(p2.x - p1.x)),
                    state: p1.state
                };
            }""")
            check("shon_far_b_flash_step",
                  shon_far["meterSpent"] == 15 and shon_far["invuln"] >= 0.35 and shon_far["afterimages"] >= 3 and shon_far["distAfter"] < 85,
                  shon_far)
            page.wait_for_timeout(35)
            p, sz = capture_zoomed_canvas(page, "01_shon_far_b_flash_step.png")
            saved.append((p, sz))

            # Immediately combo into Close B Crimson Surge (full 40 B cost)
            page.wait_for_timeout(50)
            shon_close = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.kbBCd = 0;
                const mBefore = p1.specialMeter;
                const hp0 = p2.hp;
                window.__SANDBOX.smartB(0);
                const mSpent = Math.round(mBefore - p1.specialMeter);
                const waves = st.projectiles.filter(pr => pr.kind === 'crimsonWave').length;
                return { mSpent, state: p1.state, waves, hp0 };
            }""")
            page.wait_for_timeout(70)
            shon_hit = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                return { p2Hp: st.fighters[1].hp, p2Max: st.fighters[1].maxHp, sparks: st.particles.length };
            }""")
            check("shon_close_b_crimson_surge_combo",
                  shon_close["mSpent"] == 40 and shon_close["state"] == "special" and shon_close["waves"] >= 1 and shon_hit["p2Hp"] < shon_close["hp0"],
                  {**shon_close, **shon_hit})
            p, sz = capture_zoomed_canvas(page, "02_shon_close_b_crimson_surge.png")
            saved.append((p, sz))

            # 2. MAGNUS: No fast port on B; Super-Armor plows lights & tanks/counters heavies/specials with reduced dmg
            open_training(page, 1, 0)
            mag = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.x = 130; p2.x = 310; p1.onGround = p2.onGround = true;
                p1.specialMeter = 50; p1.kbBCd = 0;
                const x0 = p1.x;
                window.__SANDBOX.smartB(0);
                return { dx: Math.abs(p1.x - x0), meter: p1.specialMeter, state: p1.state, armor: p1.superArmor, mode: p1.superArmorMode };
            }""")
            # Live light + heavy hit against Magnus during his regular B!
            mag_armor = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.x = 200; p2.x = 232; p1.onGround = p2.onGround = true;
                p1.facing = 1; p2.facing = -1;
                p1.hp = p1.maxHp; p1.specialMeter = 50; p1.kbBCd = 0;
                window.__SANDBOX.smartB(0);
                st.projectiles = []; st.hitstop = 0;
                const hp0 = p1.hp;
                // Real light A-combo melee hit from p2 directly into Magnus's B Super-Armor
                p2.state = 'attack'; p2.curMove = 'a1'; p2.atkT = 0.06; p2.atkTotal = 0.30; p2.atkHit = false;
                return { hp0, state0: p1.state, armor0: p1.superArmor };
            }""")
            page.wait_for_timeout(40)
            mag_after_light = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                const hpAfterLight = p1.hp;
                const stateAfterLight = p1.state;
                st.hitstop = 0;
                // Heavy special projectile right on Magnus
                st.projectiles.push({
                    owner: p2, x: p1.x, y: p1.y - 36, vx: -10, vy: 0,
                    r: 24, dmg: 20, kbX: 280, kbY: -200, life: 0.4, col1: '#FF2233', col2: '#FFD452', kind: 'crimsonWave', pierce: false, hitDone: false
                });
                return { hpAfterLight, stateAfterLight };
            }""")
            page.wait_for_timeout(40)
            mag_after_heavy = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0];
                return {
                    hpAfterHeavy: p1.hp,
                    stateAfterHeavy: p1.state,
                    popups: st.popups.map(p => p.text)
                };
            }""")
            light_dmg = mag_armor["hp0"] - mag_after_light["hpAfterLight"]
            heavy_dmg = mag_after_light["hpAfterLight"] - mag_after_heavy["hpAfterHeavy"]
            check("magnus_no_port_and_super_armor",
                  mag["dx"] < 35 and mag["mode"] == "full" and
                  mag_after_light["stateAfterLight"] == "special" and 0 < light_dmg <= 6 and
                  mag_after_heavy["stateAfterHeavy"] == "special" and 0 < heavy_dmg <= 12,
                  {"farB": mag, "lightDmg": light_dmg, "heavyDmg": heavy_dmg, **mag_after_light, **mag_after_heavy})
            p, sz = capture_zoomed_canvas(page, "03_magnus_b_super_armor.png")
            saved.append((p, sz))

            # 3. LUCIEN: Close B = low-cost afterimage backdash; Far B = 6-shot Heavy Gun Blast
            open_training(page, 2, 0)
            lu_close = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.x = 200; p2.x = 265; p1.onGround = p2.onGround = true;
                p1.specialMeter = 65; p1.kbBCd = 0; p1.afterimages = [];
                const d0 = Math.abs(p2.x - p1.x);
                window.__SANDBOX.smartB(0);
                return {
                    meterSpent: 65 - p1.specialMeter,
                    d0, d1: Math.round(Math.abs(p2.x - p1.x)),
                    vx: Math.round(p1.vx), facing: p1.facing,
                    afterimages: p1.afterimages.length, state: p1.state
                };
            }""")
            page.wait_for_timeout(40)
            p, sz = capture_zoomed_canvas(page, "04_lucien_close_b_backdash.png")
            saved.append((p, sz))
            check("lucien_close_b_backdash",
                  lu_close["meterSpent"] == 15 and lu_close["d1"] > lu_close["d0"] and lu_close["vx"] < -200 and lu_close["facing"] == 1 and lu_close["afterimages"] >= 3,
                  lu_close)

            # Lucien Far B = 6-shot Heavy Gun Blast
            open_training(page, 2, 0)
            lu_far = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.x = 120; p2.x = 320; p1.onGround = p2.onGround = true;
                p1.specialMeter = 50; p1.kbBCd = 0;
                window.__SANDBOX.smartB(0);
                return { meter: p1.specialMeter, fanLeft: p1._luFan ? p1._luFan.left : 0, state: p1.state };
            }""")
            page.wait_for_timeout(160)
            lu_shots = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                return {
                    projs: st.projectiles.filter(pr => pr.owner === st.fighters[0]).length,
                    p2Hp: st.fighters[1].hp, p2Max: st.fighters[1].maxHp
                };
            }""")
            check("lucien_far_b_6shot_gun_blast",
                  lu_far["meter"] == 10 and lu_far["fanLeft"] == 6 and (lu_shots["projs"] > 0 or lu_shots["p2Hp"] < lu_shots["p2Max"]),
                  {**lu_far, **lu_shots})
            p, sz = capture_zoomed_canvas(page, "05_lucien_far_b_6shot.png")
            saved.append((p, sz))

            # 4. SON GENZO: Ground/Far B Flying Strike (no genzoBeam, hittable!), Air B Meteor Strike, Full-Meter Golden Kamehameha Super!
            open_training(page, 3, 0)
            genzo_far = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.x = 110; p2.x = 320; p1.onGround = p2.onGround = true;
                p1.specialMeter = 50; p1.kbBCd = 0; p1.afterimages = [];
                window.__SANDBOX.smartB(0);
                return {
                    meter: p1.specialMeter,
                    distAfter: Math.round(Math.abs(p2.x - p1.x)),
                    curMove: p1.curMove, invuln: p1.invuln,
                    afterimages: p1.afterimages.length,
                    hasGenzoBeam: st.projectiles.some(pr => pr.kind === 'genzoBeam'),
                    hasBeamCharge: !!p1._genzoBeamCharge
                };
            }""")
            check("genzo_far_b_flying_strike_no_beam_hittable",
                  genzo_far["meter"] == 10 and genzo_far["distAfter"] < 85 and genzo_far["curMove"] == "spDash" and
                  genzo_far["invuln"] == 0 and genzo_far["afterimages"] >= 3 and
                  not genzo_far["hasGenzoBeam"] and not genzo_far["hasBeamCharge"],
                  genzo_far)
            page.wait_for_timeout(45)
            p, sz = capture_zoomed_canvas(page, "06_genzo_far_b_flying_strike.png")
            saved.append((p, sz))

            # Genzo Air B = Meteor Strike
            open_training(page, 3, 0)
            genzo_air = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.x = 220; p1.y = p2.y - 110; p1.onGround = false; p1.vy = -40;
                p2.x = 260; p2.onGround = true;
                p1.specialMeter = 50; p1.kbBCd = 0;
                window.__SANDBOX.smartB(0);
                return {
                    meter: p1.specialMeter, curMove: p1.curMove,
                    vy: Math.round(p1.vy), genzoMeteor: !!p1.genzoMeteor,
                    hasGenzoBeam: st.projectiles.some(pr => pr.kind === 'genzoBeam')
                };
            }""")
            check("genzo_air_b_meteor_strike",
                  genzo_air["meter"] == 10 and genzo_air["curMove"] == "spDash" and genzo_air["vy"] >= 500 and genzo_air["genzoMeteor"] and not genzo_air["hasGenzoBeam"],
                  genzo_air)
            page.wait_for_timeout(70)
            p, sz = capture_zoomed_canvas(page, "07_genzo_air_b_meteor_strike.png")
            saved.append((p, sz))

            # Genzo Full-Meter 100 Super = Golden Kamehameha (goldenKiBeam) intact!
            open_training(page, 3, 0)
            page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.x = 130; p2.x = 320; p1.onGround = p2.onGround = true;
                p1.specialMeter = 100; p1.kbBCd = 0;
                window.__SANDBOX.smartB(0);
            }""")
            beam_seen = False
            for _ in range(30):
                page.wait_for_timeout(45)
                has_beam = page.evaluate("() => window.FFF_KBC.state().STATE.projectiles.some(pr => pr.kind === 'goldenKiBeam')")
                if has_beam:
                    beam_seen = True
                    p, sz = capture_zoomed_canvas(page, "08_genzo_full_meter_super.png")
                    saved.append((p, sz))
                    break
            check("genzo_full_meter_golden_kamehameha_super", beam_seen, {"goldenKiBeamSeen": beam_seen})

            # 5. RAVEN CROSS: Far B = Shadow Cross-Up BEHIND opponent at full B spirit cost (hittable!)
            open_training(page, 4, 0)
            raven_far = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.x = 120; p2.x = 310; p1.onGround = p2.onGround = true;
                p1.specialMeter = 50; p1.kbBCd = 0; p1.afterimages = [];
                const beforeLeftOfFoe = p1.x < p2.x;
                window.__SANDBOX.smartB(0);
                return {
                    beforeLeftOfFoe,
                    afterRightOfFoe: p1.x > p2.x,
                    facing: p1.facing,
                    meter: p1.specialMeter,
                    invuln: p1.invuln,
                    afterimages: p1.afterimages.length,
                    curMove: p1.curMove
                };
            }""")
            check("raven_far_b_shadow_crossup",
                  raven_far["beforeLeftOfFoe"] and raven_far["afterRightOfFoe"] and raven_far["facing"] == -1 and
                  raven_far["meter"] == 10 and raven_far["invuln"] == 0 and raven_far["afterimages"] >= 3,
                  raven_far)
            page.wait_for_timeout(45)
            p, sz = capture_zoomed_canvas(page, "09_raven_far_b_shadow_crossup.png")
            saved.append((p, sz))

            # 6. LADY REIKA: double jump + Far B ports closer into B attack (hittable!)
            open_training(page, 5, 0)
            reika_far = page.evaluate("""() => {
                const st = window.FFF_KBC.state().STATE;
                const p1 = st.fighters[0], p2 = st.fighters[1];
                p1.x = 115; p2.x = 320; p1.onGround = p2.onGround = true;
                p1.specialMeter = 50; p1.kbBCd = 0; p1.afterimages = [];
                window.__SANDBOX.smartB(0);
                return {
                    maxJumps: p1.maxJumps,
                    meter: p1.specialMeter,
                    distAfter: Math.round(Math.abs(p2.x - p1.x)),
                    invuln: p1.invuln,
                    afterimages: p1.afterimages.length,
                    curMove: p1.curMove
                };
            }""")
            check("reika_far_b_port_slash_and_double_jump",
                  reika_far["maxJumps"] == 2 and reika_far["meter"] == 10 and reika_far["distAfter"] < 95 and
                  reika_far["invuln"] == 0 and reika_far["afterimages"] >= 3,
                  reika_far)
            page.wait_for_timeout(45)
            p, sz = capture_zoomed_canvas(page, "10_reika_far_b_port_slash.png")
            saved.append((p, sz))

            # 7. Kinetic Impact Juice: Crisp 4-frame K.O. Flash!
            open_training(page, 0, 1)
            ko_info = page.evaluate("""() => {
                return new Promise((resolve) => {
                    const st = window.FFF_KBC.state().STATE;
                    const p1 = st.fighters[0], p2 = st.fighters[1];
                    p1.x = 200; p2.x = 236; p1.onGround = p2.onGround = true;
                    p2.state = 'attack'; p2.abGuardT = 0; p2.hp = 5;
                    p1.specialMeter = 50; p1.kbBCd = 0;
                    window.__SANDBOX.smartB(0);
                    let tries = 0;
                    function poll() {
                        tries++;
                        if (st.impactFlash && st.impactFlash.isKO) {
                            // Hold impactFlash for 1 capture beat so screenshot catches the exact crisp KO silhouette frame!
                            const snap = { frames: st.impactFlash.frames, maxFrames: st.impactFlash.maxFrames, isKO: true, tries };
                            st.impactFlash.frames = Math.max(2, st.impactFlash.frames);
                            resolve(snap);
                            return;
                        }
                        if (tries > 40) { resolve({ isKO: false, p2Hp: p2.hp, p2State: p2.state }); return; }
                        requestAnimationFrame(poll);
                    }
                    requestAnimationFrame(poll);
                });
            }""")
            if ko_info.get("isKO"):
                p, sz = capture_zoomed_canvas(page, "11_kinetic_ko_flash.png")
                saved.append((p, sz))
            check("kinetic_ko_flash_4frame", bool(ko_info.get("isKO")) and ko_info.get("maxFrames") == 4, ko_info)

            # 8. Verify Full-Meter Super triggers cleanly for all remaining 5 fighters (0 pageerrors)
            for idx, fid in [(0, "shon"), (1, "magnus"), (2, "lucien"), (4, "raven"), (5, "reika")]:
                open_training(page, idx, (idx + 1) % 6)
                sup_ok = page.evaluate("""() => {
                    const st = window.FFF_KBC.state().STATE;
                    const p1 = st.fighters[0], p2 = st.fighters[1];
                    p1.x = 180; p2.x = 260; p1.onGround = p2.onGround = true;
                    p1.specialMeter = 100; p1.kbBCd = 0;
                    window.__SANDBOX.smartB(0);
                    return p1.state === 'super';
                }""")
                check(f"full_meter_super_{fid}", sup_ok, {"superStarted": sup_ok})

            check("zero_pageerrors", len(pageerrors) == 0, {"count": len(pageerrors), "errors": pageerrors[:5]})
            browser.close()
    finally:
        httpd.shutdown()

    print(f"\nSAVED {len(saved)} zoomed 2x preview PNGs in {OUT_DIR}:")
    for p, sz in saved:
        print(f"  {p} ({sz[0]}x{sz[1]})")
    print(f"SUMMARY: {len(passes)} PASS, {len(fails)} FAIL")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
