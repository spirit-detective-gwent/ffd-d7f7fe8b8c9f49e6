"""arai-nurse step 3: KO wake in the TOP cot. Ryo's head goes on the top cot's pillow (BED retuned on screen), and Aoi's follow trail is reset
when he gets out so she does not walk through the cot after him. Idempotent."""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf8').read()
M = '/* arai-nurse: trail reset off the cot */'
if M in t: print('already'); sys.exit()
o1 = "var BED = { x: 778, y: 450, bTop: 382, bH: 214, bW: 150,"
assert t.count(o1) == 1
t = t.replace(o1, "var BED = { x: 778, y: 385, bTop: 317, bH: 190, bW: 150,")
o2 = "r.x = Math.round((BED.x - BED.bW / 2 - 24) * RK); r.y = Math.round((BED.y + 20) * RK); place(r, 0); }"
assert t.count(o2) == 1
t = t.replace(o2, "r.x = Math.round((BED.x - BED.bW / 2 - 60) * RK); r.y = Math.round((BED.y + 20) * RK); place(r, 0); " + M + " if (typeof resetTrail === 'function') resetTrail(r.x, r.y, 3); }")
open(P, 'w', encoding='utf8').write(t); print('applied')
