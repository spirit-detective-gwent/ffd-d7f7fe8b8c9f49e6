"""v6568-hhsp x v6568-hhch2: resolve the known merge conflicts after `git merge --no-ff v6568-hhsp` on a tree that already has v6568-hhch2.
usage (in that worktree, while the merge is stopped on conflicts): python3 tools/hhsp/merge_hhch2.py [root]   (either direction: hhsp into hhch2 or hhch2 into hhsp)
 - tools/hh/hh.js: header doc (both), hhS (hhsp unlock-all migration + hhch2 lead->rumor migration), play cfg (pst/est + ai),
   fighter card (hhch2 star bar / HH_STAR_MAX + hhsp perk line), quest reward (hhch2 text, no 'Blue Lotus' since all six start unlocked)
 - tools/hh/hh.css: keep both blocks
 - tools/s2/s2arc_fight.js (auto-merges): hhch2's zoner reads the projectile from sp; on hhsp it is the hold-B spf for Tenma / Lotus / Ronin / Long Fang
 - index.html: take either side, then re-inject (python3 tools/hhsp/inject_cab.py && python3 tools/hh/inject.py)
Exits 1 if a hunk is not recognised (resolve that one by hand)."""
import re, sys, os
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
H = re.compile(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n', re.S)
bad = []
def res_js(m):
    r = res_ab(m.group(1), m.group(2))
    if r is None: r = res_ab(m.group(2), m.group(1))  # either merge direction
    if r is None: bad.append(m.group(1)[:80]); return m.group(0)
    return r
def res_ab(a, b):  # a = the v6568-hhch2 side, b = the v6568-hhsp side
    if 'all six fighters are playable' in b and 'passing rumor' in a:
        return b.replace('and the arcade-tournament lead.', 'and a passing rumor (v6568-hhch2: no journal lead in Chapter One).')
    if 'h.unl.allv' in b and 'h.rumor = 1' in a:
        unl = b.split('\n')[0] + '\n'; rest = a.split('\n', 1)[1]; return unl + rest
    if 'pst: hhStars(me)' in b and "ai: o.ai || ''" in a:
        return a.replace('var cfg = { me: me, foe: o.foe, ', 'var cfg = { me: me, foe: o.foe, pst: hhStars(me), est: o.foeSt || 1, ')
    if 'hhPerkHtml(f)' in b and 'hhStarBar(f)' in a:
        return a.replace("'<small>' + sub + '</small></button>'", "'<small>' + sub + '</small>' + (u ? hhPerkHtml(f) : '') + '</button>'")
    if "reward: 'The Kitsune BOY handheld'" in b and 'hh_tour' in a:
        return a.replace("reward: 'The Kitsune BOY handheld \\u00b7 Blue Lotus'", "reward: 'The Kitsune BOY handheld'")
    return None
def fix(path, fn):
    p = os.path.join(ROOT, path); t = open(p, encoding='utf-8').read(); n = len(H.findall(t))
    if n: t = H.sub(fn, t); open(p, 'w', encoding='utf-8').write(t)
    print(path, n, 'hunks')
fix('tools/hh/hh.js', res_js)
fix('tools/hh/hh.css', lambda m: m.group(1) + m.group(2))
fp = os.path.join(ROOT, 'tools/s2/s2arc_fight.js'); t = open(fp, encoding='utf-8').read()
old = "else if (d >= 150 && F.c.mv.sp[2] === 'proj' && r < 0.6) { W.act = 'sp'; W.mv = 0; }"
new = "else if (d >= 150 && (F.c.mv.sp[2] === 'proj' || F.c.mv.spf[2] === 'proj') && r < 0.6) { W.act = F.c.mv.sp[2] === 'proj' ? 'sp' : 'spf'; W.mv = 0; } /* v6568-hhsp: shots live on spf */"
if old in t: open(fp, 'w', encoding='utf-8').write(t.replace(old, new)); print('zoner: patched')
elif new in t: print('zoner: already patched')
else: print('zoner: line not found (check aiStyle by hand)')
if bad: print('UNRESOLVED:', bad); sys.exit(1)
print('ok: now take index.html from either side (git checkout --theirs index.html), re-inject, run the tests')
