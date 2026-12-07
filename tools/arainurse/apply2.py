"""arai-nurse step 2: leaving a room drops every raid reference (overlay, Ryo's knocked-down copy, Gouki, the 'wet' layer, a pending bed hook),
so no detached nodes are kept alive and the next visit builds a fresh overlay. Idempotent."""
import sys
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf8').read()
M = '/* arai-nurse: drop raid refs */'
if M in t: print('already'); sys.exit()
old = "W.intDown = null; W.intOta = null; W.otaB = null; var b = $('#wiboard'); if (b) b.remove(); }"
assert t.count(old) == 1, t.count(old)
new = "W.intDown = null; W.intOta = null; W.otaB = null; var b = $('#wiboard'); if (b) b.remove(); " + M + " if (W.raidW && W.raidW.remove) W.raidW.remove(); W.raidVic = null; W.raidLie = null; W.raidGk = null; W.raidW = null; W.rdBedNext = null; }"
t = t.replace(old, new)
open(P, 'w', encoding='utf8').write(t); print('applied')
