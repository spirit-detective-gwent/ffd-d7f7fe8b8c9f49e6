#!/usr/bin/env python3
"""v6568-rooms: raise Ch1 cafeteria / storehouse side-quest kill targets and add roamers.
Edits index.html in the worktree root (cwd or argv1). Each replacement must match once."""
import sys
from pathlib import Path

root = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[2])
path = root / "index.html"
data = path.read_bytes()
orig = data

def sub(old, new, label):
    global data
    if isinstance(old, str):
        old, new = old.encode(), new.encode()
    n = data.count(old)
    if n != 1:
        raise SystemExit(f"FAIL {label}: expected 1 match, got {n}\n  {old[:120]!r}")
    data = data.replace(old, new, 1)
    print(f"OK  {label}")

# --- helper next to dgRefilled ---
sub(
    "function dgRefilled(dg) { return !!(SAVE.dgRf && SAVE.dgRf[dg]); }",
    "function dgRefilled(dg) { return !!(SAVE.dgRf && SAVE.dgRf[dg]); }\n"
    "function dgFoeSpots(dg, R) { /* v6568-rooms (Erik t728u/t731u): foesRf join only after the clear+refill, so cafe crate-room guards stay solo during Lunch Duty and the bay arrival pair stays a pair */\n"
    "  return (R.foes || []).concat((dgRefilled(dg) && R.foesRf) || []); }",
    "dgFoeSpots helper",
)

# --- cafPop / fldPop use the helper ---
sub(
    "(R.foes || []).forEach(function (p, i) { var key = 'c' + k + i;",
    "dgFoeSpots('cafe', R).forEach(function (p, i) { var key = 'c' + k + i;",
    "cafPop spots",
)
sub(
    "(R.foes || []).forEach(function (p, i) { var key = 'f' + k + i;",
    "dgFoeSpots('field', R).forEach(function (p, i) { var key = 'f' + k + i;",
    "fldPop spots",
)

# --- SQDEF need + offer lines ---
sub("need: 3, item: 'rations',", "need: 10, item: 'rations',", "sq_riku need")
sub("need: 4, item: 'spikes',", "need: 10, item: 'spikes',", "sq_yuto need")
sub("Clear three. Grab the rations for us.", "Clear ten. Grab the rations for us.", "sq_riku offer")
sub("Clear four. Grab my spikes for me.", "Clear ten. Grab my spikes for me.", "sq_yuto offer")

# --- CAFG roamers ---
sub(
    "{ id: 'counter', r: [680, 260, 970, 330], at: [825, 372], face: 3 }], foes: [[330, 470], [820, 560]] },",
    "{ id: 'counter', r: [680, 260, 970, 330], at: [825, 372], face: 3 }], foes: [[330, 470], [820, 560], [540, 500]] }, /* v6568-rooms */",
    "CAFG.line +1",
)
sub(
    "spots: [{ id: 'chute', r: [860, 160, 1000, 320], at: [930, 364], face: 3 }], foes: [[300, 420], [800, 650]] },",
    "spots: [{ id: 'chute', r: [860, 160, 1000, 320], at: [930, 364], face: 3 }], foes: [[300, 420], [800, 650], [200, 650]] }, /* v6568-rooms */",
    "CAFG.kitchen +1",
)
sub(
    "{ id: 'search', r: [690, 155, 760, 230], at: [725, 410], face: 3 }], foes: [] },",
    "{ id: 'search', r: [690, 155, 760, 230], at: [725, 410], face: 3 }], foes: [], foesRf: [[360, 410], [960, 590]] }, /* v6568-rooms: after the clear */",
    "CAFG.dining foesRf",
)
sub(
    "crate: [150, 486], foes: [] },",
    "crate: [150, 486], foes: [], foesRf: [[480, 520], [780, 520]] }, /* v6568-rooms: after the clear, off the guard loop */",
    "CAFG.cooler foesRf",
)
sub(
    "crate: [190, 310], foes: [] },",
    "crate: [190, 310], foes: [], foesRf: [[480, 620], [900, 450]] }, /* v6568-rooms: after the clear, off the guard loop */",
    "CAFG.dock foesRf",
)
sub(
    "at: [315,  290], face: 3 }], foes: [] },",
    "at: [315,  290], face: 3 }], foes: [], foesRf: [[250, 400], [880, 650]] }, /* v6568-rooms: after the clear; rations stay free */",
    "CAFG.dish foesRf",
)
sub(
    "crate: [960, 360], foes: [] } };",
    "crate: [960, 360], foes: [], foesRf: [[400, 700], [1000, 680]] }, /* v6568-rooms: after the clear, off the guard loop */ };",
    "CAFG.bakery foesRf",
)

# --- FLDG roamers ---
# bay: do NOT add to foes (arrival stages every bay foe as the door pair). Extra is refill-only.
sub(
    "spots: [{ id: 'board', r: [700, 30, 980, 110], at: [840, 180], face: 3 }], foes: [[330, 470], [820, 560]] },",
    "spots: [{ id: 'board', r: [700, 30, 980, 110], at: [840, 180], face: 3 }], foes: [[330, 470], [820, 560]], foesRf: [[600, 500]] }, /* v6568-rooms: +1 after refill; arrival stays a pair */",
    "FLDG.bay foesRf",
)
sub(
    "spots: [{ id: 'lane', r: [520, 480, 630, 560], at: [575, 600], face: 3, fl: 1 }], foes: [[300, 650], [900, 650]] },",
    "spots: [{ id: 'lane', r: [520, 480, 630, 560], at: [575, 600], face: 3, fl: 1 }], foes: [[300, 650], [900, 650], [575, 500]] }, /* v6568-rooms */",
    "FLDG.lockers +1",
)
sub(
    "{ id: 'slot2', r: [970, 350, 1030, 410], at: [1000, 430], face: 3 }], foes: [] },",
    "{ id: 'slot2', r: [970, 350, 1030, 410], at: [1000, 430], face: 3 }], foes: [], foesRf: [[400, 350], [850, 500]] }, /* v6568-rooms: after the clear; never on the oval with Bando */",
    "FLDG.track foesRf",
)
sub(
    "hurdle: [800, 680], foes: [[630, 650], [960, 580]] },",
    "hurdle: [800, 680], foes: [[630, 650], [960, 580], [300, 450]] }, /* v6568-rooms */",
    "FLDG.trainer +1",
)
sub(
    "{ id: 'lever', r: [920, 70, 1000, 150], at: [960, 210], face: 3 }], foes: [] } };",
    "{ id: 'lever', r: [920, 70, 1000, 150], at: [960, 210], face: 3 }], foes: [], foesRf: [[250, 500], [850, 500]] }, /* v6568-rooms: after the clear; spikes and the lever stay free */ };",
    "FLDG.booth foesRf",
)

if data == orig:
    raise SystemExit("no changes?")
path.write_bytes(data)
print(f"wrote {path} ({len(data)-len(orig):+d} bytes)")
