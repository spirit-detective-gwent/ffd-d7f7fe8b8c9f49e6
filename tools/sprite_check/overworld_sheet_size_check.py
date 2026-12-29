#!/usr/bin/env python3
"""Permanent regression check (RL-11 + Item 5):
1) Prevent oversized 2x overworld sprite sheets (height > 1360 px) outside the zoom-audit allowlist (Ban, Mizuno, Gouki, Sota).
2) Enforce world/ vs assets/img/ dimension sync.
3) Enforce room-scoped W._imgPin + im.decode() pinning in intGo(), roomNurse() (nurse_walk/idle/kn/chk), and release in intExit().
"""
import os, sys
from PIL import Image

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
WORLD = os.path.join(REPO, "world")
ASSETS = os.path.join(REPO, "assets", "img")
IDX = os.path.join(REPO, "index.html")

MAX_SHEET_H = 1360

ZOOM_ALLOWLIST = {
    # Proven by zoom_audit.md to exceed 208x272 @3x DPR during camera push-ins
    "enforcer_walk.webp", "enforcer_idle.webp", "enforcer_rdy.webp", "enforcer_hurt.webp",
    "s_boy_hurt.webp", "s_boy_kn.webp",
    "mizuno_walk.webp", "mizuno_kn.webp",
    "gouki_kn.webp",
}

SKIP_PREFIXES = ("bf_", "bg_", "bt_", "c2_", "celfoe_", "f351_", "hc_", "map_", "mh_", "int_", "room_", "hall_", "lib_", "art_", "caf_", "fld_", "gym_", "props_", "tile_", "tiles_", "zhi")
SKIP_SUBSTR = ("_cu_", "cuhd", "insert", "scene", "bg", "map", "board", "backdrop", "wall", "floor", "close")

def is_overworld_sheet(bn):
    if not bn.endswith(".webp"): return False
    if bn.startswith(SKIP_PREFIXES): return False
    low = bn.lower()
    if any(k in low for k in SKIP_SUBSTR): return False
    return any(s in low for s in ("_walk", "_jog", "_idle", "_rise", "_sit", "_kn", "_cw", "_rdy", "_hurt", "bully", "stu_", "nurse_", "ota_"))

def main():
    fails = []
    checked = 0
    for bn in sorted(os.listdir(WORLD)):
        if not is_overworld_sheet(bn): continue
        if bn in ZOOM_ALLOWLIST: continue
        wp = os.path.join(WORLD, bn)
        if not os.path.isfile(wp): continue
        im = Image.open(wp)
        w, h = im.size
        checked += 1
        if h > MAX_SHEET_H:
            fails.append(f"{bn}: {w}x{h} (h={h} > {MAX_SHEET_H}px 1x cap)")
        ap = os.path.join(ASSETS, bn)
        if os.path.isfile(ap):
            aim = Image.open(ap)
            if aim.size != (w, h):
                fails.append(f"{bn}: world/ {w}x{h} != assets/img/ {aim.size[0]}x{aim.size[1]}")

    # Item 5 room-pinning & performance hygiene assertions
    html = open(IDX, encoding="utf-8").read()
    pin_checks = [
        ("W._imgPin = []; var _pks = ['ryo_walk'", "intGo() must populate room-scoped W._imgPin"),
        ("['nurse_walk', 'nurse_idle', 'nurse_kn', 'nurse_chk'", "roomNurse() must pin nurse_walk/idle/kn/chk into W._imgPin"),
        ("W._imgPin = []; intClear();", "intExit() must release W._imgPin on room leave"),
        ("if (s._lz !== zi)", "place() must dirty-check style.zIndex"),
    ]
    for needle, msg in pin_checks:
        checked += 1
        if needle not in html:
            fails.append(f"room-pinning/perf gate: {msg}")
    if "c.checkVisibility" in html:
        checked += 1
        fails.append("wEcgTick() must not call checkVisibility()")
    else:
        checked += 1

    if fails:
        for f in fails: print("FAIL:", f)
        print(f"SUMMARY: {checked - len(fails)} PASS / {len(fails)} FAIL")
        sys.exit(1)
    print(f"PASS: all {checked} overworld sheet size, sync, and room-pinning/perf checks passed")
    print(f"SUMMARY: {checked} PASS / 0 FAIL")

if __name__ == "__main__":
    main()
