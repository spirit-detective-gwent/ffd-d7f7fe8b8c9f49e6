#!/usr/bin/env python3
"""Permanent automated check: every Kitsune BOY NPC challenger must have a valid distinct aiHabit."""
import os, re, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
IDX = os.path.join(REPO, "index.html")
KBC = os.path.join(REPO, "kitsune_boy_color.js")

ALLOWED_HABITS = {"rushdown_air", "zoner_antiair", "bait_punish", "heavy_brawler", "trickster"}

def main():
    with open(IDX, "r", encoding="utf-8") as f:
        idx = f.read()
    with open(KBC, "r", encoding="utf-8") as f:
        kbc = f.read()

    fails = []
    passes = []

    m1 = re.search(r"var HH_ORDER = \[([^\]]+)\];", idx)
    m2 = re.search(r"var HH_ORDER2 = \[([^\]]+)\];", idx)
    if not m1 or not m2:
        print("FAIL: Could not find HH_ORDER / HH_ORDER2 in index.html")
        sys.exit(1)

    ch1 = re.findall(r"'([^']+)'", m1.group(1))
    ch2 = re.findall(r"'([^']+)'", m2.group(1))
    all_ids = ch1 + ch2
    used_habits = set()

    for cid in ch1:
        m = re.search(rf"\b{cid}: \{{[^\n]+", idx)
        if not m:
            fails.append(f"Ch1 challenger '{cid}' definition missing in HH_CH")
            continue
        hm = re.search(r"aiHabit:\s*'([^']+)'", m.group(0))
        if not hm:
            fails.append(f"Ch1 challenger '{cid}' missing aiHabit")
        elif hm.group(1) not in ALLOWED_HABITS:
            fails.append(f"Ch1 challenger '{cid}' invalid aiHabit='{hm.group(1)}'")
        else:
            used_habits.add(hm.group(1))
            passes.append(f"Ch1 {cid}: {hm.group(1)}")

    for cid in ch2:
        m = re.search(rf"HH_CH\.{cid} = \{{[^\n]+", idx)
        if not m:
            fails.append(f"Ch2 challenger '{cid}' definition missing in HH_CH")
            continue
        hm = re.search(r"aiHabit:\s*'([^']+)'", m.group(0))
        if not hm:
            fails.append(f"Ch2 challenger '{cid}' missing aiHabit")
        elif hm.group(1) not in ALLOWED_HABITS:
            fails.append(f"Ch2 challenger '{cid}' invalid aiHabit='{hm.group(1)}'")
        else:
            used_habits.add(hm.group(1))
            passes.append(f"Ch2 {cid}: {hm.group(1)}")

    if used_habits != ALLOWED_HABITS:
        missing = sorted(ALLOWED_HABITS - used_habits)
        fails.append(f"Not all 5 AI habit archetypes are used across roster (missing: {missing})")
    else:
        passes.append(f"All 5 AI habit archetypes represented across {len(all_ids)} challengers")

    if "aiHabit:" not in idx or "FFF_KBC.open(" not in idx:
        fails.append("hhPlay -> FFF_KBC.open does not pass aiHabit")
    else:
        passes.append("hhPlay passes aiHabit to FFF_KBC.open")

    for h in sorted(ALLOWED_HABITS):
        if f"habit === '{h}'" not in kbc:
            fails.append(f"kitsune_boy_color.js stepCPU missing branch for aiHabit '{h}'")
    if not any("kitsune_boy_color.js" in x for x in fails):
        passes.append("kitsune_boy_color.js stepCPU implements all 5 AI habits")

    for p in passes:
        print("PASS:", p)
    for fl in fails:
        print("FAIL:", fl)

    print(f"SUMMARY: {len(passes)} PASS, {len(fails)} FAIL ({len(all_ids)} challengers checked)")
    sys.exit(1 if fails else 0)

if __name__ == "__main__":
    main()
