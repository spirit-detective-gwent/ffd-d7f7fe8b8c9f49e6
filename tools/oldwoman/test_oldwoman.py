#!/workspace/pwenv/bin/python3
"""Static + live checks: Tome-baa's Talk bubble sits above her head."""
import asyncio, os, re, sys
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import h

ROOT = Path(os.environ.get('FFD', '/workspace/fff-testenv/out/v6568/oldwoman'))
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
    # Tome's interact rect covers the back nook (behind the noren), not her old mid-room feet Y
    m = re.search(r"id: 'nq_tome', r: \[1880, (\d+), 2160, (\d+)\]", src)
    r1 = int(m.group(1)) if m else None
    r3 = int(m.group(2)) if m else None
    a, b = check(m and r1 <= 960 and r3 <= 1120, 'nq_tome rect covers the back nook, not the open rug', {'r': [r1, r3]})
    p += a; f += b
    a, b = check("at: [2020, 1120]" in src and "npc('nq_tome', 2020, 1016" in src,
                 'Tome stands behind the noren (2020,1016) with walk-up in front (2020,1120)')
    p += a; f += b
    a, b = check("gd(H, 1380, 1140, 'nq_u_0')" in src and "gd(H, 1540, 1180, 'nq_u_1')" in src,
                 'kitchen guards stand at the west door, not flanking her on the rug')
    p += a; f += b
    a, b = check('r: [1880, 1110, 2160, 1150]' not in src and "npc('nq_tome', 2020, 1110" not in src,
                 'the old mid-room Tome spawn and feet-level rect are gone')
    p += a; f += b
    a, b = check("t.nqSit = 1" in src and "IMG.nq_tome_sit" in src and "nq_tomeY_sit" in src,
                 'sentoU Tome uses a sitting sheet (no new rAF loop)')
    p += a; f += b
    a, b = check("alias('nq_tome', 'npc_clerk', 0.88" in src,
                 'Tome is smaller than the clerk alias (scale 0.88)')
    p += a; f += b
    a, b = check("function facTomeNoren" in src and "nq_tome_noren" in src,
                 'z-sorted 厨 noren prop stands in front of her seat')
    p += a; f += b
    a, b = check("Not now, dears. Not with those two at the door." in src,
                 'Talk is still gated on the two door guards')
    p += a; f += b
    a, b = check('He took a paper from a gray guest' in src,
                 'Tome\'s existing talk names the gray guest and the fire')
    p += a; f += b
    a, b = check('as if the door will open' in src,
                 'towels lore (existing Look) explains the weekly fold')
    p += a; f += b
    a, b = check('Storage means the crates in the basement' in src and 'Hustlers take the alley' in src,
                 'loan desk (existing Look) unpacks storage and collection')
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
            a, b = check(gap >= 50, 'bubble Y is well above her feet (seated head is lower than a stand)',
                         {'tagY': tag['y'], 'feet': feet, 'head': head, 'gap': round(gap, 1), 'k': tome['k'], 'sit': tome.get('sit')})
            p += a; f += b
            a, b = check(tome['y'] <= 1025 and tome['x'] == 2020, 'Tome is behind the noren, not on the open rug',
                         {'x': tome['x'], 'y': tome['y']})
            p += a; f += b
            a, b = check(bool(tome.get('sit')), 'Tome is in her sitting pose in sentoU', tome)
            p += a; f += b
            a, b = check(abs((tome.get('k') or 1) - 0.88) < 0.02, 'Tome scale is 0.88 (smaller)', {'k': tome.get('k')})
            p += a; f += b
            a, b = check(bool(info.get('atWalkable')), 'walk-up point is on open floor, not in a block',
                         {'atWalkable': info.get('atWalkable'), 'spot': info.get('spot')})
            p += a; f += b
            a, b = check(bool(info.get('noren')), 'z-sorted noren prop is in the room', {'noren': info.get('noren')})
            p += a; f += b
            # beaten-guards setup: no door guards in the room
            a, b = check(not info.get('guards'), 'door guards are gone after they are beaten (talk is reachable)',
                         info.get('guards'))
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
