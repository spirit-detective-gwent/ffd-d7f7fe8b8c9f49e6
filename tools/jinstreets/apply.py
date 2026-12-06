#!/usr/bin/env python3
"""jin-arc: inject tools/jinstreets (js.js + streets.js + twists.js + code-painted art) into index.html right after /* GS_END */. The streets are
instanced with Gōda's engine factory (FFF_GS.MK, exported by tools/godastreets/gs.js), so this block carries no engine copy (and no extra no-KO wrap).
Also patches the takeover quest (tk.js block): no town-map Suit crews for cq2_tk_syn on the Nails run, and the chain gains a 4th step (the Neon Strip,
e.tk.syn = 'st') between the north-east blocks and Jin's floor. Idempotent. Run tools/godastreets/apply.py first."""
import pathlib, json, base64
root = pathlib.Path(__file__).resolve().parents[2]
idx = root / 'index.html'; here = root / 'tools/jinstreets'
ART = {}
g = here / 'gen'
for st in ('chuo', 'eside', 'neblk', 'strip'):
    if not (g / (st + '_night.webp')).exists(): continue
    d = {}
    for k in ('night', 'red', 'bt'):
        f = g / ('%s_%s.webp' % (st, k))
        if f.exists(): d[k] = 'data:image/webp;base64,' + base64.b64encode(f.read_bytes()).decode()
    m = g / (st + '_meta.json')
    if m.exists(): d['wave'] = json.loads(m.read_text()).get('wave', [])
    ART[st] = d
js = (here / 'js.js').read_text()
js = js.replace('/*@JSART@*/null', json.dumps(ART, separators=(',', ':')))
js = js.replace('  /*@TWISTS@*/\n', (here / 'twists.js').read_text()).replace('  /*@STREETS@*/\n', (here / 'streets.js').read_text())
B, E = '/* JS_BEGIN */\n', '/* JS_END */\n'
s = idx.read_text()
if B in s:
    a = s.index(B); b = s.index(E, a) + len(E); s = s[:a] + s[b:]
J = "(root.FFF_JS && root.FFF_JS.live)"
PATCHES = [
  # no town-map Suit crews on Jin's streets: they are stealth street maps now
  ("    if (qOn(QJ)) { var j = synSt();", "    if (qOn(QJ) && !" + J + ") { var j = synSt();", 1),
  # the chain: north-east blocks -> the Neon Strip -> Jin's floor
  ("      if (t.syn === 'ne' && stWon('ne')) { t.syn = 'done';",
   "      if (t.syn === 'ne' && stWon('ne') && " + J + ") { t.syn = 'st'; sv(); crewSync(); talk(root.FFF_JS.VO.ne); return; } /* JS */\n"
   "      if (t.syn === 'st' && stWon('st')) { t.syn = 'done'; qStep(QJ, 3); sv(); crewSync(); talk(VO.ne, function () { qClose(QJ); }); return; } /* JS */\n"
   "      if (t.syn === 'ne' && stWon('ne')) { t.syn = 'done';", 1),
]
for a, b, n in PATCHES:
    if b in s: continue
    c = s.count(a)
    assert c == n, (a[:60], c)
    s = s.replace(a, b)
m = '/* GS_END */\n'
i = s.index(m) + len(m)
s = s[:i] + B + js + ('\n' if not js.endswith('\n') else '') + E + s[i:]
idx.write_text(s)
print('js injected', len(js), 'after', m.strip(), 'streets', list(ART))
