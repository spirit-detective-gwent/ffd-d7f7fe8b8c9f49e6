#!/usr/bin/env python3
"""bully_lie_split_check.py: enforces the overworld-plain vs battle-KO-beaten lying sprite split (GG-439, Ernest, Dec 31 2026).

Rule:
- Overworld lying sprites (world/bully1..4_lie.webp, drawn via lieEl() after ambushes/events) MUST use the plain/calm
  face (no painted bruises or nosebleed).
- Battle-KO down sprites (world/bf_bully1..4_fig_down.webp, drawn via koPose()/paintedKo() when an enemy is knocked
  down in card battle) MUST use the painted beaten face (whole-face bruises, closed purple-tinted eyelids, nosebleed).
- Runtime URLs in index.html must use a plain cache key (not liehurt*) for bully*_lie and a current cache key for
  bf_bully*_fig_down.
"""
import argparse, asyncio, os, sys
from PIL import Image
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.dirname(__file__))

PASS = 0
FAIL = 0

def check(cond, msg):
    global PASS, FAIL
    if cond:
        PASS += 1
        print(f"PASS: {msg}")
    else:
        FAIL += 1
        print(f"FAIL: {msg}")

LIE_FACE_BOX = {
    1: (233, 52, 258, 85),
    2: (233, 55, 260, 91),
    3: (236, 53, 260, 78),
    4: (243, 63, 257, 94),
}

def count_bruise_blood_px(rgba_arr):
    a = rgba_arr[..., 3] > 180
    r = rgba_arr[..., 0].astype(np.int16)
    g = rgba_arr[..., 1].astype(np.int16)
    b = rgba_arr[..., 2].astype(np.int16)
    bruise = a & (r > 55) & (r < 175) & (b > 55) & (g < r - 18) & (g < b - 10)
    blood = a & (r > 130) & (g < 70) & (b < 75) & (r - g > 75)
    return int(bruise.sum()), int(blood.sum())

def check_static(site):
    for i in (1, 2, 3, 4):
        lie_p = os.path.join(site, "world", f"bully{i}_lie.webp")
        bf_p = os.path.join(site, "world", f"bf_bully{i}_fig_down.webp")
        ros_p = os.path.join(site, "roster", f"bully{i}_fig_down.webp")
        check(os.path.exists(lie_p), f"world/bully{i}_lie.webp exists")
        check(os.path.exists(bf_p), f"world/bf_bully{i}_fig_down.webp exists")
        if not (os.path.exists(lie_p) and os.path.exists(bf_p)):
            continue
        lie_im = Image.open(lie_p).convert("RGBA")
        check(lie_im.size == (672, 128), f"world/bully{i}_lie.webp size {lie_im.size} == (672, 128)")
        x0, y0, x1, y1 = LIE_FACE_BOX[i]
        for fr in (0, 1):
            crop = np.array(lie_im.crop((fr * 336 + x0, y0, fr * 336 + x1, y1)))
            n_bruise, n_blood = count_bruise_blood_px(crop)
            blood_lim = 20 if i == 4 else 4  # bully4 has red spiky hair bordering the face box
            check(n_bruise <= 8 and n_blood <= blood_lim, f"overworld world/bully{i}_lie.webp frame {fr} has plain face (bruise={n_bruise}<=8, blood={n_blood}<={blood_lim})")
        bf_im = Image.open(bf_p).convert("RGBA")
        check(bf_im.size == (248, 224), f"world/bf_bully{i}_fig_down.webp size {bf_im.size} == (248, 224)")
        bb = bf_im.getbbox()
        head_crop = np.array(bf_im.crop((bb[0], bb[1], bb[0] + 64, bb[3])))
        b_bruise, b_blood = count_bruise_blood_px(head_crop)
        check(b_bruise >= 40 and b_blood >= 3, f"battle world/bf_bully{i}_fig_down.webp has painted beaten face (bruise={b_bruise}>=40, blood={b_blood}>=3)")
        if os.path.exists(ros_p):
            ros_im = Image.open(ros_p).convert("RGBA")
            diff = np.abs(np.array(bf_im, dtype=np.int16) - np.array(ros_im, dtype=np.int16)).max(axis=2) > 25
            changed = int(diff.sum())
            check(changed >= 180, f"battle world/bf_bully{i}_fig_down.webp differs from clean roster down ({changed}>=180 px)")
    html_p = os.path.join(site, "index.html")
    with open(html_p, "r", encoding="utf-8", errors="replace") as f:
        html = f.read()
    check("v=liehurt" not in html, "index.html no longer references stale ?v=liehurt* on overworld bully*_lie")
    check("v=lieplain1" in html, "index.html sets plain cache key ?v=lieplain1 on overworld bully1..4_lie")
    check("v=bfdown2" in html, "index.html sets beaten cache key ?v=bfdown2 on battle bf_bully1..4_fig_down")

async def check_live(site):
    import sclib
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        srv, br, ctx, pg = await sclib.boot_ch1(p, site, [])
        try:
            res = await pg.evaluate("""async () => {
                var out = { lie: {}, down: {} };
                for (var i = 1; i <= 4; i++) {
                    var lk = "bully" + i + "_lie";
                    var dk = "bully" + i + "_fig_down";
                    out.lie[lk] = window.ASSETS && window.ASSETS.img ? window.ASSETS.img[lk] : "";
                    out.down[dk] = window.ASSETS && window.ASSETS.img ? window.ASSETS.img[dk] : "";
                }
                return out;
            }""")
            for i in (1, 2, 3, 4):
                lu = res["lie"].get(f"bully{i}_lie", "")
                du = res["down"].get(f"bully{i}_fig_down", "")
                check(f"world/bully{i}_lie.webp?v=lieplain1" in lu, f"live IMG.bully{i}_lie = {lu}")
                check(f"world/bf_bully{i}_fig_down.webp?v=bfdown2" in du, f"live IMG.bully{i}_fig_down = {du}")
        finally:
            await br.close()
            srv.shutdown()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=ROOT)
    ap.add_argument("--static-only", action="store_true")
    args = ap.parse_args()
    check_static(args.site)
    if not args.static_only:
        asyncio.run(check_live(args.site))
    print(f"BULLY LIE SPLIT CHECK: {PASS} PASS / 0 WARN / {FAIL} FAIL")
    sys.exit(1 if FAIL else 0)

if __name__ == "__main__":
    main()
