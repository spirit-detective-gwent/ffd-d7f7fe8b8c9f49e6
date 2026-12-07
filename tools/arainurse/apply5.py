"""arai-nurse step 5: the live Codex (v630) cast list gets Ota too, with his own article (resting / drained by Gouki). Idempotent."""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf8').read()
M = "/* arai-nurse: Ota in the cast */"
if M in t: print('already'); sys.exit()
o1 = "  add('warden3', 'Yuki', 'Keeps watch', foxed, 'Wardens');\n"
assert t.count(o1) == 1, t.count(o1)
t = t.replace(o1, o1 + "  " + M + " if (SAVE.sc && SAVE.sc.otaIn) add('ota', 'Ota', SAVE.sc.rdDead === 'ota' ? 'Drained by Gouki' : 'Intro student', true, 'Students');\n")
o2 = "  if (sel.id === 'warden1') return '<div class=\"cxart\"><p>Sora."
assert t.count(o2) == 1, t.count(o2)
art = ("  if (sel.id === 'ota') return '<div class=\"cxart\"><p>Ota. The student you and Aoi pulled out of the hallway crowd on the first day and carried to the nurse\\u2019s office.</p>' + "
       "((SAVE.sc && SAVE.sc.rdDead === 'ota') ? '<p>He was getting better in the lower cot until Gouki walked in and drained him. He never woke.</p>' : '<p>Resting in the lower cot. Weak, but getting better.</p>') + '</div>';\n")
t = t.replace(o2, art + o2)
open(P, 'w', encoding='utf8').write(t); print('applied')
