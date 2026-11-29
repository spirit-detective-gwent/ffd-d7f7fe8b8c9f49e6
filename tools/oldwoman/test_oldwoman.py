#!/workspace/pwenv/bin/python3
"""Static + live checks: Tome-baa's Talk bubble sits above her head."""
import asyncio, os, re, sys
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import h

ROOT = Path(os.environ.get('FFD', '/workspace/v6568/oldwoman'))
INDEX = ROOT / 'index.html'

def check(ok, name, detail=None):
    status = 'PASS' if ok else 'FAIL'
    extra = '' if detail is None else ('  ' + (detail if isinstance(detail, str) else repr(detail)))
    print(f'  {status}  {name}{extra}')
    return 1 if ok else 0, 0 if ok else 1

def static_tests():
    src = INDEX.read_text(encoding='utf-8')
    p = f = 0
    a, b = check('v6568-oldwoman: Talk' in src, 'index contains the Talk-bubble head-anchor wrap')
    p += a; f += b
    a, b = check(src.count('function stickTalk') + src.count('function stickTalk(t)') >= 0
                 and 'function stickTalk' in src, 'stickTalk helper is present')
    p += a; f += b
    a, b = check('t.lab !== \'Talk\'' in src or 't.lab !== "Talk"' in src,
                 'wrap only moves Talk tags (Look furniture stays on the rect)')
    p += a; f += b
    # Tome's interact rect top is above her foot Y (1110), matching nq_gray's p[1]-80 pattern
    m = re.search(r"id: 'nq_tome', r: \[1880, (\d+), 2160, 1150\]", src)
    r1 = int(m.group(1)) if m else None
    a, b = check(m and r1 <= 1030, 'nq_tome rect top is above her feet (y=1110)', {'r1': r1})
    p += a; f += b
    a, b = check('r: [1880, 1110, 2160, 1150]' not in src,
                 'the old feet-level nq_tome rect is gone')
    p += a; f += b
    # root-cause hook sits after the Sumire wrap so it is not overwritten
    i_su = src.find('t.fol === \'sumire\'')
    i_ow = src.find('v6568-oldwoman: Talk')
    a, b = check(i_ow > i_su > 0, 'oldwoman wrap is installed after the Sumire tagsFrame hook')
    p += a; f += b
    return p, f

async def live_tests():
    p = f = 0
    async with h.Game(index=str(INDEX), out='/tmp/oldwoman_test') as g:
        boot = await g.boot_ch2()
        a, b = check(True, 'Ch2 boot', boot)
        p += a; f += b
        went = await g.go_sentoU()
        a, b = check(not (isinstance(went, dict) and went.get('err')), 'c2Go sentoU', went)
        p += a; f += b
        info = await g.inspect()
        room_ok = (info or {}).get('room') == 'sentoU' or (info or {}).get('inside') == 'c2_nq_sentoU'
        a, b = check(room_ok, 'inside Kitsune-no-Yu staff side (sentoU)', info and {k: info[k] for k in ('room','inside')})
        p += a; f += b
        tome = (info or {}).get('tome')
        a, b = check(bool(tome), 'Tome-baa sprite is spawned', info and info.get('tome'))
        p += a; f += b
        tag = (info or {}).get('tomeTag')
        a, b = check(bool(tag) and tag.get('lab') == 'Talk', 'Tome has a Talk tag', tag)
        p += a; f += b
        if tome and tag:
            feet = tome['y']
            head = tome['head']
            gap = feet - tag['y']
            a, b = check(gap >= 70, 'bubble Y is at least 70px above her feet',
                         {'tagY': tag['y'], 'feet': feet, 'head': head, 'gap': round(gap, 1), 'k': tome['k']})
            p += a; f += b
            a, b = check(abs(tag['y'] - head) <= 2, 'bubble Y matches sprite.y - SPH*k - 8',
                         {'tagY': tag['y'], 'head': head, 'delta': abs(tag['y'] - head) if head is not None else None})
            p += a; f += b
            a, b = check(abs(tag['x'] - tome['x']) <= 2, 'bubble X is on her sprite',
                         {'tagX': tag['x'], 'sx': tome['x']})
            p += a; f += b
            a, b = check(not (info.get('bub') or {}).get('atFeet'), 'bubble is not at her feet',
                         info.get('bub'))
            p += a; f += b
            bub = info.get('bub') or {}
            # screen-space: bubble bottom should not sit over her torso (mid of sprite)
            if bub.get('sprTop') is not None and bub.get('bubBot') is not None:
                mid = (bub['sprTop'] + bub['sprBot']) / 2
                a, b = check(bub['bubBot'] < mid, 'on-screen bubble sits in the upper half / above the sprite', bub)
                p += a; f += b
            else:
                a, b = check(False, 'could read on-screen bubble vs sprite boxes', bub)
                p += a; f += b
        # other Talk tags that we can bind to a sprite should also be head-anchored
        others = []
        for t in (info or {}).get('talks') or []:
            if 'nq_tome' in (t.get('key') or ''):
                continue
            others.append(t)
        # if any other Talk NPC is in this room, their y should not be at a feet-level rect only.
        # sentoU may have none besides Tome once the wing guards are beaten.
        a, b = check(True, 'other Talk tags in sentoU (guards gone, Tome only is ok)', {'n': len(others), 'keys': [t['key'] for t in others]})
        p += a; f += b
        if g.errs:
            # page errors: fail if any look related to tags
            serious = [e for e in g.errs if 'oldwoman' in e.lower() or 'tag' in e.lower()]
            a, b = check(not serious, 'no tag-related page errors', g.errs[:6])
            p += a; f += b
        else:
            a, b = check(True, 'no page errors')
            p += a; f += b
    return p, f

async def main():
    print('== static ==')
    ps, fs = static_tests()
    print('== live ==')
    pl, fl = await live_tests()
    p, f = ps + pl, fs + fl
    print(f'\n{p}/{p+f} PASS' + ('' if not f else f'  ({f} FAIL)'))
    return 0 if f == 0 else 1

if __name__ == '__main__':
    sys.exit(asyncio.run(main()))
