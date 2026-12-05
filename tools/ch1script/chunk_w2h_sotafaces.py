#!/usr/bin/env python3
"""chunk W2H-SOTAFACES (Erik pt1207u): Arai Sota's expressions.
Portraits: portraits/sota_{smile,happy,sheepish,fired,sad,surprised,scared,worried}.webp (code-painted: tools/sota-faces/expr.py).
Wiring: PT_HAS entries; PT_LINE_MOOD.sota (text snippet -> face, same idea as PT_ANGRY_LN, so no SOTA_X / piano lines are edited);
ptMoodOf consults it first (explicit angry/rage tags still win); ptPreloadScene warms his non-neutral busts; his friendly Gossip /
Play? / bet dialogs pass a mood instead of the versus default (which was his ANGRY bust). Idempotent.
Usage (repo root): python3 tools/ch1script/chunk_w2h_sotafaces.py [index.html]"""
import sys, json
sys.path.insert(0, 'tools/sota-faces')
import linemap
P = sys.argv[1] if len(sys.argv) > 1 else 'index.html'
t = open(P, encoding='utf8').read()
TAG = 'W2H-SOTAFACES'
if TAG in t: print('already applied'); sys.exit(0)
def rep(a, b):
    global t
    assert t.count(a) == 1, ('anchor count', t.count(a), a[:70])
    t = t.replace(a, b)
TABLE = json.dumps([[r[1], r[3]] for r in linemap.R], ensure_ascii=True)
BLOCK = r"""/* W2H-SOTAFACES: Sota's painted expressions. PT_LINE_MOOD.sota = [snippet, face]; matched with {tags} and punctuation stripped, first hit wins, a leading '=' = whole line. */
['smile', 'happy', 'sheepish', 'fired', 'sad', 'surprised', 'scared', 'worried'].forEach(function (m) { PT_HAS['sota_' + m] = 1; });
function ptLK(s) { return String(s == null ? '' : s).replace(/\{[^}]*\}/g, '').replace(/<[^>]*>/g, '').replace(/[^A-Za-z0-9]+/g, ' ').trim(); }
var PT_LINE_MOOD = { sota: __TABLE__.map(function (r) { var ex = r[0].charAt(0) === '='; return [ptLK(ex ? r[0].slice(1) : r[0]), r[1], ex]; }) };
function ptLineMood(who, txt) {
  if (txt == null || typeof ptPaintId !== 'function') return '';
  var id = ptPaintId(who), L = id && PT_LINE_MOOD[id]; if (!L) return '';
  var k = ptLK(txt); if (!k) return '';
  for (var i = 0; i < L.length; i++) if (L[i][2] ? k === L[i][0] : k.indexOf(L[i][0]) >= 0) return L[i][1];
  return '';
}
""".replace('__TABLE__', TABLE)
rep("var PT_ANGRY_SC = {}, PT_VS_CALM = { genji: 1, nurse: 1, tsukikage: 1 };", "var PT_ANGRY_SC = {}, PT_VS_CALM = { genji: 1, nurse: 1, tsukikage: 1 };\n" + BLOCK)
rep("  var m0 = opt.mood; /* v6.5.64 angry:", "  var m0 = opt.mood; if (txt != null && (!m0 || m0 === 'neutral' || m0 === 'calm' || m0 === 'happy')) { var lm0 = ptLineMood(who, txt); if (lm0) return lm0; } /* W2H-SOTAFACES: his per-line face */ /* v6.5.64 angry:")
rep("if (m === 'angry' || m === 'rage' || fm !== m) ptPreload(", "if (m === 'angry' || m === 'rage' || fm !== m || (m !== 'neutral' && ptPaintId(r[0]) === 'sota')) ptPreload(")
rep("'s_boy', { choice: 1, name: 'Arai Sota' })", "'s_boy', { choice: 1, name: 'Arai Sota', mood: 'smile' })")
rep("""+ info + '</p>', bt, C.npc, { versus: 1 });""", """+ info + '</p>', bt, C.npc, { versus: 1, mood: id === 'sota' ? (broke ? 'sheepish' : 'happy') : undefined }); /* W2H-SOTAFACES: friendly offer, not the versus-angry bust */""")
rep("""the winner takes the stake</p>', btns, C.npc, { versus: 1 });""", """the winner takes the stake</p>', btns, C.npc, { versus: 1, mood: id === 'sota' ? 'happy' : undefined });""")
open(P, 'w', encoding='utf8').write(t); print('applied', TAG)
