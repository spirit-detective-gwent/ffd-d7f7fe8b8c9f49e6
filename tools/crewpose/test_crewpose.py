#!/workspace/pwenv/bin/python3
"""Taken-turf crew posts sit off the lane, against walls, with a natural pose.
usage: test_crewpose.py   (FFD_INDEX=... for another index.html)
"""
import asyncio, os, re, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'rcfix'))
import h

ROOT = Path(os.environ.get('FFD_INDEX', str(Path(__file__).resolve().parents[2] / 'index.html'))).resolve()
OUT = Path(os.environ.get('CREWPOSE_OUT', '/workspace/fff-testenv/out/v6568/review_crewpose'))
R = []

# west-street asphalt; sidewalk is the west zone minus this
ASPH = dict(x0=1700, y0=1980, x1=1880, y1=3300)
WEST = dict(x0=1640, y0=1980, x1=1940, y1=2600)
HOTEL_Z = dict(x0=1600, y0=740, x1=2160, y1=1010)
WAGA_Z = dict(x0=2380, y0=3080, x1=3000, y1=3300)
WALL_Z = dict(x0=140, y0=850, x1=700, y1=1500)
DOOR_Z = dict(x0=200, y0=860, x1=470, y1=1010)

# buildings / walls the posts should hug
WALLS = {
    'west':  ('W', 1640),   # Coin Laundry east wall
    'hotel': ('N', 820),    # Kitsune Hotel south wall
    'waga':  ('E', 2700),   # Wagashi west wall
    'wall':  ('W', 140),    # plaza west edge
    'door':  ('N', 820),    # Fox Mart / sento facade
}

DOORS = [
    dict(id='hotel', r=(1840, 776, 1940, 852), at=(1890, 884)),
    dict(id='sento', r=(282, 776, 378, 852), at=(330, 884)),
    dict(id='station', r=(990, 700, 1170, 820), at=(1080, 870)),
    dict(id='gym', r=(864, 2520, 956, 2600), at=(910, 2640)),
    dict(id='udon', r=(900, 3226, 1000, 3300), at=(950, 3330)),
    dict(id='motors', r=(370, 3226, 470, 3300), at=(420, 3336)),
    dict(id='gekko', r=(2108, 2520, 2190, 2600), at=(2150, 2640)),
    dict(id='arcade', r=(2120, 3210, 2240, 3300), at=(2180, 3352)),
]

PBLOCKS = [
    (1652, 2088, 1668, 2104), (1652, 2388, 1668, 2404),
    (360, 1128, 520, 1184), (2670, 3282, 2700, 3302),
    (2420, 3282, 2450, 3302), (1700, 1090, 1900, 1154),
]
REI = (1680, 2540)
OLD = [
    (1735, 2225), (1840, 2232), (1690, 965), (1985, 965),
    (255, 1130), (255, 1290), (275, 955), (395, 955),
    (2640, 3190), (2700, 3192),
]

def chk(name, ok, info=''):
    R.append(bool(ok))
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(info)[:400]), flush=True)

def in_r(r, x, y):
    return r['x0'] <= x < r['x1'] and r['y0'] <= y < r['y1']

def in_box(b, x, y, pad=0):
    return b[0] - pad <= x <= b[2] + pad and b[1] - pad <= y <= b[3] + pad

def near_wall(zid, x, y, slop=70):
    side, w = WALLS[zid]
    if side == 'W':
        return 8 <= (x - w) <= slop
    if side == 'E':
        return 8 <= (w - x) <= slop
    if side == 'N':
        return 8 <= (y - w) <= slop
    if side == 'S':
        return 8 <= (w - y) <= slop
    return False

def door_hit(x, y):
    hits = []
    for d in DOORS:
        r = d['r']
        if in_box(r, x, y, pad=16):
            hits.append(d['id'] + ':rect')
        ax, ay = d['at']
        if (x - ax) ** 2 + (y - ay) ** 2 <= 36 * 36:
            hits.append(d['id'] + ':at')
    return hits

def extract_posts(src):
    # Pull the FFF_QS ZONES posts objects.
    i = src.find('/* v6.5.65 FFF_QS:')
    j = src.find('/* v6.5.66 FFF_NALLEY:')
    blk = src[i:j] if i >= 0 and j > i else ''
    posts = {}
    for zid in ('waga', 'west', 'hotel', 'wall', 'door'):
        m = re.search(r"id: '%s'.*?posts: (\[.*?\]) \}" % zid, blk, re.S)
        posts[zid] = m.group(1) if m else ''
    return blk, posts

def static():
    src = ROOT.read_text(encoding='utf-8')
    blk, raw = extract_posts(src)
    chk('FFF_QS IIFE still present', 'function posts()' in blk and 'ZONES' in blk)
    chk('pose helpers and 1 Hz postIdle are in FFF_QS',
        'function postIdle()' in blk and 'function dressPost(' in blk and 'postIdle();' in blk
        and 'function leanXf' in blk and "c2_punk_kn" in blk)
    chk('no new always-running loop in the pose helper',
        'requestAnimationFrame' not in blk and 'setInterval' not in blk)
    chk('qsfr is still set on posted sprites (turfevents compat)',
        's.qsfr = z.id' in blk or 's.qsfr =' in blk)

    found = []
    for zid, chunk in raw.items():
        chk(f'{zid} posts exist', bool(chunk), zid)
        # objects with x,y,fa,pose
        items = re.findall(r"\{\s*x:\s*([\d.]+),\s*y:\s*([\d.]+),\s*fa:\s*([^,]+),\s*pose:\s*'(\w+)'", chunk)
        want = 2  # v6.5.67 (Erik t878u): door domino sitters out; every zone has 2
        chk(f'{zid} has {want} posed posts', len(items) == want, items)
        pts = []
        for x, y, fa, pose in items:
            x, y = float(x), float(y)
            pts.append((x, y, fa, pose))
            chk(f'{zid} {pose} at ({int(x)},{int(y)}) is in its zone',
                in_r({'west': WEST, 'hotel': HOTEL_Z, 'waga': WAGA_Z, 'wall': WALL_Z, 'door': DOOR_Z}[zid], x, y),
                (x, y))
            chk(f'{zid} {pose} is off the west-street asphalt lane',
                not in_r(ASPH, x, y), (x, y))
            if pose != 'domino':
                chk(f'{zid} {pose} hugs its wall/storefront',
                    near_wall(zid, x, y), (x, y, WALLS[zid]))
            hits = door_hit(x, y)
            chk(f'{zid} {pose} does not overlap a door', not hits, hits)
            pb = [b for b in PBLOCKS if in_box(b, x, y, pad=4)]
            chk(f'{zid} {pose} does not sit on a pblock', not pb, pb)
            chk(f'{zid} {pose} stays clear of Rei’s stall',
                (x - REI[0]) ** 2 + (y - REI[1]) ** 2 > 70 * 70, (x, y))
        if len(pts) == 2:
            (x0, y0, fa0, p0), (x1, y1, fa1, p1) = pts
            d = ((x0 - x1) ** 2 + (y0 - y1) ** 2) ** 0.5
            chk(f'{zid} pair is a loose group (not mid-road facing across the street)',
                d <= 200 and not (abs(x0 - x1) >= 80 and abs(y0 - y1) <= 16 and 'Math.PI' in fa0 + fa1 and 'Math.PI' in (fa0 if 'Math.PI' in fa0 else fa1) or False),
                (d, fa0, fa1))
            # specifically: they shouldn't be a wide east-west or north-south facing line
            military = (abs(x0 - x1) >= 90 and abs(y0 - y1) <= 20) or (abs(y0 - y1) >= 140 and abs(x0 - x1) <= 16)
            chk(f'{zid} pair is not a military facing line', not military, (x0, y0, x1, y1))
            chk(f'{zid} poses are assigned and not both plain stand',
                p0 != 'stand' and p1 != 'stand' and p0 in ('lean', 'squat', 'phone', 'sit', 'kn', 'domino') and p1 in ('lean', 'squat', 'phone', 'sit', 'kn', 'domino'),
                (p0, p1))

    for ox, oy in OLD:
        # gone from the ZONES posts text
        gone = all(('x: %d' % ox not in chunk and f'x: {ox}' not in chunk) or (f'y: {oy}' not in chunk and f'y: {oy}.0' not in chunk)
                   for chunk in raw.values())
        # simpler: the exact old pair numbers shouldn't appear as a posts array
        chk(f'old mid-road coord [{ox}, {oy}] is gone from QS posts',
            ('[%d, %d]' % (ox, oy)) not in blk and ('[%d, %d]' % (ox, int(oy))) not in blk,
            ox)

    chk('poses reuse idle/kn sheets, place() s.sq lean, and a CSS phone',
        'c2_punk_idle' in blk and 'c2_punk_kn' in blk and 's.sq' in blk and 'leanXf' in blk
        and 'qsph' in blk and 'function phoneOn' in blk)

async def live():
    OUT.mkdir(parents=True, exist_ok=True)
    async with h.Game(path='fierce', out=str(OUT)) as g:
        boot = await g.boot()
        # make sure every takeover street is won (h.SETUP already sets q=9; waga also needs nq.won.x3)
        flags = await g.ev("""(function(){
          var st=c2S(); st.e=st.e||{}; st.q=st.q||{}; st.e.nq=st.e.nq||{}; st.e.nq.won=st.e.nq.won||{};
          st.e.run_fac='arc'; st.e.c2lMap=1; st.e.roam=1; st.e.called=1;
          st.q.cq2_nq_west=9; st.q.cq2_nq_cold=9; st.q.cq2_nq_paint=9; st.q.cq2_nq_door=9;
          st.q.cq2_s2_waga=9; st.e.nq.won.x3=1; st.e.n13corner='bat';
          try { c2QSync(); save(); } catch(e){}
          return { west: st.q.cq2_nq_west, cold: st.q.cq2_nq_cold, paint: st.q.cq2_nq_paint,
                   door: st.q.cq2_nq_door, waga: !!(st.e.nq.won && st.e.nq.won.x3),
                   qs: !!window.FFF_QS, zones: (FFF_QS && FFF_QS.ZONES || []).map(function(z){ return z.id; }) };
        })()""")
        chk('boot marks every takeover street won and FFF_QS is live',
            flags and flags.get('west') == 9 and flags.get('cold') == 9 and flags.get('qs')
            and flags.get('waga') and 'hotel' in (flags.get('zones') or []), flags)

        await g.go('town', 1740, 900)
        # give sweep + image bake a moment
        await g.wait(1600)
        info = await g.ev("""(function(){
          try { if (FFF_QS && FFF_QS.sweep) FFF_QS.sweep(); } catch(e){}
          var walk = function(x,y){
            try { if (window.WORLD_API && WORLD_API.walk) return !!WORLD_API.walk(x,y); } catch(e1){}
            try { if (typeof okAt==='function') return !!okAt(x,y); } catch(e2){}
            return null;
          };
          var out = {};
          (FFF_QS.ZONES || []).forEach(function(z){
            if (!z.posts) return;
            var L = (FFF_QS.NP && FFF_QS.NP[z.id]) || [];
            out[z.id] = z.posts.map(function(p,i){
              var s = L[i], xy = FFF_QS.postXY ? FFF_QS.postXY(p) : [p.x, p.y];
              var el = s && s.el;
              return {
                spec: { x: p.x, y: p.y, fa: p.fa, pose: p.pose, wall: p.wall },
                spawned: !!(s && el && el.parentNode && !s.gone),
                qsfr: !!(s && (s.qsfr === z.id || (el && el.classList && el.classList.contains('qsfr')))),
                xy: s ? [Math.round(s.x), Math.round(s.y)] : null,
                pose: s && s.qsPose,
                ykv: s && s.ykv,
                walk: walk(xy[0], xy[1]),
                loop: s && s.loop && s.loop.sh,
                who: el && (el.dataset.who || el.dataset.npc)
              };
            });
          });
          return out;
        })()""")

        chk('live post dump returned', isinstance(info, dict) and len(info) >= 5, info)
        for zid in ('west', 'hotel', 'waga', 'wall', 'door'):
            rows = (info or {}).get(zid) or []
            want = 2  # v6.5.67 (Erik t878u): door domino sitters out; every zone has 2
            chk(f'live {zid}: {want} sprites spawned', len(rows) == want and all(r.get('spawned') for r in rows), rows)
            for r in rows:
                if not r: continue
                sp = r.get('spec') or {}
                xy = r.get('xy') or [sp.get('x'), sp.get('y')]
                chk(f"live {zid} {sp.get('pose')} has qsfr (turfevents-safe)", r.get('qsfr'), r)
                chk(f"live {zid} {sp.get('pose')} stands on its spec cell",
                    xy and abs(xy[0] - sp.get('x', -1)) <= 2 and abs(xy[1] - sp.get('y', -1)) <= 2, r)
                chk(f"live {zid} {sp.get('pose')} pose is applied",
                    r.get('pose') == sp.get('pose') and sp.get('pose') not in (None, 'stand'), r)
                chk(f"live {zid} {sp.get('pose')} is walkable (off building / door)",
                    r.get('walk') is not False, r)
                chk(f"live {zid} {sp.get('pose')} is off the asphalt lane",
                    not in_r(ASPH, xy[0], xy[1]) if xy and xy[0] is not None else False, xy)
                hits = door_hit(xy[0], xy[1]) if xy and xy[0] is not None else ['no-xy']
                chk(f"live {zid} {sp.get('pose')} does not overlap a door", not hits, hits)

        # stills at the two streets Erik called out
        await g.go('town', 1740, 2260)
        await g.wait(500)
        await g.shot('after_west_street')
        await g.go('town', 1720, 920)
        await g.wait(500)
        await g.shot('after_hotel')
        await g.go('town', 2560, 3200)
        await g.wait(400)
        await g.shot('after_wagashi')
        await g.go('town', 240, 1140)
        await g.wait(400)
        await g.shot('after_west_wall')

        chk('no page errors', not [e for e in g.errs if '404' not in str(e)], g.errs[:4])

async def main():
    print('INDEX', ROOT, flush=True)
    static()
    await live()
    failed = R.count(False)
    print(('PASS' if not failed else 'FAIL') + f' test_crewpose {len(R)-failed}/{len(R)}', flush=True)
    sys.exit(1 if failed else 0)

if __name__ == '__main__':
    asyncio.run(main())
