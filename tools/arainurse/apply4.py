"""arai-nurse step 4: Ota gets a roster (codex cast) entry: the intro student Ryo and Aoi carried to the nurse's office; after Gouki's raid the entry
says he was drained there. Unlocks once he has been brought in (SAVE.sc.otaIn). Idempotent."""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf8').read()
M = "{ id: 'ota', n: 'Ota',"
if M in t: print('already'); sys.exit()
o = "{ id: 'warden3', n: 'Yuki', img: 'warden3_fig', role: 'Shrine Warden', lore: 'Family at the broken shrine.', need: function () { return !!(SAVE.ch1 || SAVE.sc && SAVE.sc.fox); } }\n];"
assert t.count(o) == 1, t.count(o)
n = o[:-3] + ",\n  " + M + " img: 'ota_fig', get role() { return (SAVE.sc && SAVE.sc.rdDead === 'ota') ? 'Intro Student \\u00b7 Drained' : 'Intro Student'; },\n" \
    "    get lore() { return (SAVE.sc && SAVE.sc.rdDead === 'ota') ? 'The student you and Aoi pulled out of the hallway crowd on the first day and carried to the nurse\\u2019s office. He was getting better in the lower cot until Gouki walked in and drained him. He never woke.' : 'The student you and Aoi pulled out of the hallway crowd on the first day and carried to the nurse\\u2019s office. He is resting in the lower cot, weak but getting better.'; },\n" \
    "    need: function () { return !!(SAVE.sc && SAVE.sc.otaIn); } } /* arai-nurse */\n];"
t = t.replace(o, n)
open(P, 'w', encoding='utf8').write(t); print('applied')
