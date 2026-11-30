#!/usr/bin/env python3
"""Ch1 portrait identity: each challenger / speaker's PT_PAINT key maps to their own
character (and the gender matches where it's known). Ch2 opponents can be added to
OWN / ALIAS / GENDER under the same rule.

Usage: python3 tools/portraits/test_portrait_identity.py [root]
Exit 0 if all checks pass.
"""
import re, sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parents[2])
src = (ROOT / 'index.html').read_text(encoding='utf-8')

# ---------------------------------------------------------------------------
# Own-character paint ids. A speaker may use a different *key* (npc id, midboss
# id, freed-form id) only when ALIAS says that key is the same person.
# ---------------------------------------------------------------------------
# Challengers (handheld, Ch1)
OWN = {
    'sota': 'sota',
    's_boy': 'sota',
    'rin': 'rin',
    's_pony': 'rin',
    'kaito': 'kaito',
    'art_stu': 'kaito',          # Fujii Kaito — must NOT be artstu (Art Club Girl / paint)
    'cafe_stu': 'taniguchi',
    'yuto': 'yuto',
    'glitch': 'glitch',
}

# Same person, different ids (OK to share a painted bust).
ALIAS = {
    # midbosses / titles
    'mb_lib': 'mizuno', 'mb_cafe': 'kurata', 'mb_field': 'bando',
    'hall_mon': 'saeki', 'saeki': 'saeki',
    'mb_art': 'mai', 'mai': 'mai',
    # freed studio students
    'kaedef': 'kaede', 'kaede': 'kaede',
    'rikuf': 'riku', 'riku': 'riku',
    'ayaf': 'aya', 'aya': 'aya',
    'nurse': 'nurse', 'shiraishi': 'nurse',
    's_mio': 'mio', 'mio': 'mio',
    'warden1': 'sora', 'sora': 'sora',
    'warden2': 'kenji', 'kenji': 'kenji',
    'warden3': 'yuki', 'yuki': 'yuki',
    # paint enemy IS the art-club girl whose bust is filed as artstu
    'paint': 'artstu', 'artstu': 'artstu',
    'drum': 'drum',
}

# Known gender for keys we can check. 'f' / 'm'
GENDER = {
    'sota': 'm', 's_boy': 'm',
    'rin': 'f', 's_pony': 'f',
    'kaito': 'm', 'art_stu': 'm',
    'haru': 'm', 'cafe_stu': 'm', 'taniguchi': 'm', 'tn_jun': 'm',
    'yuto': 'm', 'glitch': 'm',
    'paint': 'f', 'artstu': 'f',
    'drum': 'm',
    'mizuno': 'm', 'kurata': 'm', 'bando': 'm', 'mai': 'f',
    'saeki': 'm', 'hall_mon': 'm',
    'kaede': 'f', 'kaedef': 'f', 'riku': 'm', 'rikuf': 'm', 'aya': 'f', 'ayaf': 'f',
    'nurse': 'f', 'ryo': 'm', 'aoi': 'f',
    'hina': 'f', 'kenta': 'm', 'mio': 'f', 's_mio': 'f',
}

# Paint ids that are male / female (for "does this bust belong to the other gender?")
PAINT_GENDER = {
    'sota': 'm', 'rin': 'f', 'kaito': 'm', 'taniguchi': 'm', 'tn_jun': 'm', 'yuto': 'm', 'glitch': 'm',
    'artstu': 'f', 'drum': 'm', 'paint': 'f',
    'mizuno': 'm', 'kurata': 'm', 'bando': 'm', 'mai': 'f', 'saeki': 'm',
    'kaede': 'f', 'riku': 'm', 'aya': 'f', 'nurse': 'f', 'ryo': 'm', 'aoi': 'f',
    'hina': 'f', 'kenta': 'm', 'mio': 'f', 'student': 'm', 'bully2': 'm',
    'bully3': 'f', 'bully4': 'm',
}

# Opening-fight students currently share grunt busts; new models are on v6568-students.
# Listed so the audit is honest; this test does not fail them (tracked elsewhere).
DEFERRED = {'tanaka', 'tut1', 'tut2', 'tut3', 'bully1', 'student', 'shun'}

# v6568-staffroom (GGD-107): Kaito has his own Music Room off the Nurse's Hallway (was the Print Studio).
KAITO_ROOM = 'cmus'
KAITO_ROOM_KEY = 'cmus'
FORBIDDEN_PAINT = {('art_stu', 'artstu'), ('kaito', 'artstu'), ('cafe_stu', 'artstu')}

R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name + (('  ' + str(info)[:300]) if (info and not cond) else ''), flush=True)


def parse():
    m = re.search(r"var PT_PAINT = \{([^;]*?)\}, PT_HAS = \{([^;]*?)\};", src)
    if not m:
        sys.exit('PT_PAINT / PT_HAS not found')
    paint = dict(re.findall(r"(\w+):'(\w+)'", m.group(1)))
    has = set(re.findall(r"(\w+):1", m.group(2)))
    # angry keys registered after PT_HAS
    am = re.search(r"'((?:[a-z0-9_]+ )+[a-z0-9_]+)'\.split\(' '\)\.forEach\(function \(k\) \{ PT_HAS\[k \+ '_angry'\]", src)
    if am:
        for k in am.group(1).split():
            has.add(k + '_angry')
    # HH_CH
    hm = re.search(r"var HH_CH = \{([\s\S]*?)\n  \};", src)
    ch = {}
    if hm:
        for id_, blk in re.findall(r"(\w+): \{([^}]*)\}", hm.group(1)):
            rec = {}
            for k, v in re.findall(r"(\w+): '([^']*)'", blk):
                rec[k] = v
            at = re.search(r"at: \[(\d+), (\d+)\]", blk)
            if at:
                rec['at'] = [int(at.group(1)), int(at.group(2))]
            rec['raw'] = blk
            ch[id_] = rec
    return paint, has, ch


def main():
    paint, has, ch = parse()

    # --- challengers ---
    order = re.search(r"var HH_ORDER = \[([^\]]+)\]", src)
    ids = re.findall(r"'(\w+)'", order.group(1)) if order else ['sota', 'rin', 'kaito', 'haru', 'yuto', 'glitch']
    ok('HH_ORDER has the six Ch1 challengers', ids == ['sota', 'rin', 'kaito', 'haru', 'yuto', 'glitch'], ids)

    for cid in ids:
        rec = ch.get(cid)
        ok('HH_CH has ' + cid, bool(rec), rec)
        if not rec:
            continue
        npc = rec.get('npc') or cid
        want = OWN.get(npc) or OWN.get(cid)
        got = paint.get(npc) or paint.get(cid)
        ok('%s (%s) PT_PAINT maps to itself' % (cid, npc), got == want, {'npc': npc, 'got': got, 'want': want})
        # gender
        g = GENDER.get(npc) or GENDER.get(cid)
        pg = PAINT_GENDER.get(got)
        if g and pg:
            ok('%s gender %s matches paint %s' % (cid, g, got), g == pg, {'g': g, 'paint_g': pg})
        # file exists
        if got:
            f = ROOT / 'portraits' / (got + '_neutral.webp')
            ok('%s portrait file exists' % cid, f.is_file(), str(f))
        # must not borrow the art-club-girl bust
        if (npc, got) in FORBIDDEN_PAINT or (cid, got) in FORBIDDEN_PAINT:
            ok('%s does not use the Art Club Girl bust' % cid, False, got)

    # Kaito location
    k = ch.get('kaito') or {}
    ok('Kaito room is his own Music Room (cmus, v6568-staffroom), not the Music Hall hallway',
       k.get('id') == KAITO_ROOM and k.get('room') == KAITO_ROOM_KEY,
       k)
    ok('Kaito where-label names the Music Room',
       'Music Room' in (k.get('where') or ''), k.get('where'))
    ok('Kaito is not in am_hall / Music Hall',
       k.get('id') != 'am_hall' and 'Music Hall' not in (k.get('where') or ''), k)

    # art_stu / paint split: the girl bust stays on the paint enemy only
    ok("PT_PAINT['art_stu'] is kaito", paint.get('art_stu') == 'kaito', paint.get('art_stu'))
    ok("PT_PAINT['kaito'] is kaito", paint.get('kaito') == 'kaito', paint.get('kaito'))
    ok("PT_PAINT['paint'] is artstu (the paint girl, same person)", paint.get('paint') == 'artstu', paint.get('paint'))
    ok("PT_PAINT['artstu'] stays the art-club girl", paint.get('artstu') == 'artstu', paint.get('artstu'))
    ok('kaito_neutral is in PT_HAS', 'kaito_neutral' in has)
    # Haru (own bust 'taniguchi', npc cafe_stu) and Ch2 Jun (stable tourney keys tn_jun / tn_junY)
    ok('Haru bust files on disk', (ROOT / 'portraits/taniguchi_neutral.webp').is_file() and (ROOT / 'portraits/taniguchi_angry.webp').is_file())
    ok('Jun bust + sprite files on disk (stable tourney keys)', all((ROOT / f).is_file() for f in ('portraits/tn_jun_neutral.webp', 'portraits/tn_jun_angry.webp', 'world/tn_junY_walk.webp', 'world/tn_junY_idle.webp', 'world/tn_junY_map.webp', 'world/tn_junY_fig.webp')))
    ok('kaito_angry is in PT_HAS (versus boxes use angry)', 'kaito_angry' in has)
    ok('portraits/kaito_neutral.webp on disk', (ROOT / 'portraits/kaito_neutral.webp').is_file())
    ok('portraits/kaito_angry.webp on disk', (ROOT / 'portraits/kaito_angry.webp').is_file())

    # Other Ch1 speakers in OWN/ALIAS: mapping exists, gender matches, file exists
    speakers = dict(OWN)
    speakers.update(ALIAS)
    for key, want in sorted(speakers.items()):
        if key in DEFERRED:
            continue
        got = paint.get(key) or paint.get(want)
        # some alias keys may only resolve through the alias target
        ok('speaker %s maps to %s' % (key, want), got == want, {'got': got, 'want': want})
        if got:
            f = ROOT / 'portraits' / (got + '_neutral.webp')
            # bosses often ship _calm instead of _neutral
            if not f.is_file():
                f = ROOT / 'portraits' / (got + '_calm.webp')
            ok('speaker %s paint file exists' % key, f.is_file(), str(f))
        g = GENDER.get(key)
        pg = PAINT_GENDER.get(got or want)
        if g and pg:
            ok('speaker %s gender matches paint' % key, g == pg, {'g': g, 'pg': pg, 'paint': got})

    # Shared paint ids must be the same person (or an explicit ALIAS / OWN group)
    groups = {}
    for k, v in paint.items():
        groups.setdefault(v, []).append(k)
    # keys that are allowed to share each paint id
    allowed_for = {}
    for k, v in list(OWN.items()) + list(ALIAS.items()):
        allowed_for.setdefault(v, set()).add(k)
        allowed_for[v].add(v)
    # also allow a paint id to be used by itself
    for v, ks in groups.items():
        extra = [k for k in ks if k not in allowed_for.get(v, {v}) and k not in DEFERRED]
        # ignore obvious self names
        extra = [k for k in extra if k != v]
        # Ch2 / later keys that happen to share (n13hus -> c2hustler etc.) are out of scope
        # unless they collide with a Ch1 identity we care about
        ch1_extra = [k for k in extra if k in speakers or k in GENDER or k in ('art_stu', 'kaito', 'paint')]
        ok('paint id %s is not borrowed by a different Ch1 character' % v, not ch1_extra, {'keys': ks, 'extra': ch1_extra})

    n = sum(1 for _, c in R if c)
    print('\n%d / %d passed' % (n, len(R)))
    sys.exit(0 if n == len(R) else 1)


if __name__ == '__main__':
    main()
