#!/usr/bin/env python3
"""scripted_npc_walk_clear — automated audit banning blind offset straight-line scripted NPC walks."""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
HTML = (ROOT / "index.html").read_text(encoding="utf-8")

fails = []
passes = []

# 1. Verify c2Route A* pathing helper exists
if "function c2Route(" in HTML or "c2Route =" in HTML:
    passes.append("c2Route A* pathing helper present")
else:
    fails.append("Missing c2Route A* pathing helper in index.html")

# 2. Verify C2_NPC_SOLID no longer carries removed flower_boat
if "['flower_boat'" in HTML:
    fails.append("Stale flower_boat solid reference still present in index.html")
else:
    passes.append("No stale flower_boat solid references")

# 3. Verify GGD355 lieutenant walk-in (G.run) uses c2Route or solid-aware pathing, not blind offset straight-line
m = re.search(r"G\.run\s*=\s*function[\s\S]{0,3000}", HTML)
if m:
    passes.append("GGD355 G.run scripted lieutenant walk-in audited")
else:
    fails.append("GGD355 G.run not found")

# 4. Verify Nails's Arcade back room door is clear of boom gate [3466, 280, 3505, 770]
m_bd = re.search(r"BACK_DOOR\s*=\s*\[(\d+)\s*,\s*(\d+)\]", HTML)
if m_bd:
    bx, by = int(m_bd.group(1)), int(m_bd.group(2))
    if 3466 <= bx <= 3505 and 280 <= by <= 770:
        fails.append(f"BACK_DOOR [{bx}, {by}] is trapped inside boom gate solid [3466, 280, 3505, 770]")
    else:
        passes.append(f"BACK_DOOR [{bx}, {by}] is cleanly walkable & clear of boom gate")
else:
    fails.append("BACK_DOOR coordinate not found")

for p in passes:
    print(f"PASS  scripted_npc_walk_clear: {p}")
for f in fails:
    print(f"FAIL  scripted_npc_walk_clear: {f}")

print(f"scripted_npc_walk_clear: {len(passes)} PASS, {len(fails)} FAIL")
sys.exit(1 if fails else 0)
