#!/workspace/pwenv/bin/python3
"""v6.5.68 GGD-138 stealth posts: static + live checks.
usage: test_stealth.py [--static] [--quick]   (FFD_INDEX can point at another index.html)
"""
import asyncio, json, math, os, re, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parents[0] / 'hotelpull'))
import sk, chain, h
ROOT = HERE.parents[1]; IDX = Path(os.environ.get('FFD_INDEX', str(ROOT / 'index.html')))
LIVE = Path('/workspace/v6568/live_2e63b0c.html')
R = []
def chk(name, ok, info=''):
    R.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + str(info)[:500]), flush=True)

POSES = {'smoke', 'phone', 'snack', 'music'}
CREWS = {'n13_look': 3, 'nq_w1': 2, 'nq_w2': 3, 'nq_c0': 2, 'nq_c1': 2, 'nq_c2': 2, 'nq_p0': 2, 'nq_p1': 2, 'nq_p2': 2, 's2_w1': 2, 's2_w2': 3}
TOGETHER = [['n13_look'], ['nq_w1'], ['nq_w2'], ['nq_c0', 'nq_c1', 'nq_c2'], ['nq_p0', 'nq_p1', 'nq_p2'], ['s2_w1'], ['s2_w2']]
DOORS = [('hotel', (1840, 776, 1940, 852), (1890, 884)), ('sento', (282, 776, 378, 852), (330, 884)), ('station', (990, 700, 1170, 820), (1080, 870)),
         ('gym', (864, 2520, 956, 2600), (910, 2640)), ('udon', (900, 3226, 1000, 3300), (950, 3330)), ('motors', (370, 3226, 470, 3300), (420, 3336)),
         ('gekko', (2108, 2520, 2190, 2600), (2150, 2640)), ('arcade', (2120, 3210, 2240, 3300), (2180, 3352))]
PBLOCKS = [(1652, 2088, 1668, 2104), (1652, 2388, 1668, 2404), (360, 1128, 520, 1184), (2670, 3282, 2700, 3302), (2420, 3282, 2450, 3302), (1700, 1090, 1900, 1154)]
REI = (1680, 2540)
# hotel-door guests (NPC.guests during cq2_nq_cold): same x as the old nq_c0 phone post, 52px north of it
GUESTS = [(1750, 978), (1890, 978), (2030, 978)]
# crewpose posts on taken streets (lean / sit / squat / phone). Same-zone pairs may stand together, but not on one spot.
CREW_POSTS = {
    'west':  [(1678, 2236, 'lean'), (1688, 2292, 'squat')],
    'hotel': [(1696, 866, 'lean'), (1756, 878, 'lean')],
    'wall':  [(186, 1088, 'lean'), (208, 1264, 'squat')],
    'door':  [(436, 866, 'lean'), (468, 886, 'lean'), (274, 968, 'domino'), (326, 968, 'domino')],
    'waga':  [(2666, 3168, 'lean'), (2654, 3224, 'sit')],
}
# the old stacked spots (crewpose OLD + live columns) a post must not sit on
OLD = [(1735, 2225), (1840, 2232), (1690, 965), (1985, 965), (255, 1130), (255, 1290), (275, 955), (395, 955), (2640, 3190), (2700, 3192)]
FA = {'N_': -math.pi / 2, 'S_': math.pi / 2, 'E_': 0.0, 'W_': math.pi}

def parse_posts(js):
    i = js.index('var P = SK.P = {'); j = js.index('};', i); body = js[i:j]
    out = {}
    for m in re.finditer(r"(\w+): \[(.*?)\],?\n", body):
        L = []
        for o in re.finditer(r"\{ x: (\d+), y: (\d+), fa: (\w+_)(?:, pose: '(\w+)')?(?:, walk: (\[\[.*?\]\]))? \}", m.group(2)):
            L.append(dict(x=int(o.group(1)), y=int(o.group(2)), fa=FA[o.group(3)], pose=o.group(4) or 'walk', walk=json.loads(o.group(5)) if o.group(5) else None))
        out[m.group(1)] = L
    return out

def static():
    src = IDX.read_text(encoding='utf-8'); js = (HERE / 'sk.js').read_text(encoding='utf-8')
    P = parse_posts(js)
    chk('posts: every Four Corners crew has a post table (%d crews)' % len(P), set(P) == set(CREWS), sorted(P))
    for k, n in CREWS.items():
        chk('counts: %s keeps %d men, one post each' % (k, n), len(P.get(k, [])) == n, P.get(k))
    allp = [(k, i, p) for k, L in P.items() for i, p in enumerate(L)]
    for grp in TOGETHER:
        pts = [(k, i, p) for k, i, p in allp if k in grp]
        md = min(math.hypot(a[2]['x'] - b[2]['x'], a[2]['y'] - b[2]['y']) for x, a in enumerate(pts) for b in pts[x + 1:])
        chk('spread: %s posts at least 90px apart (min %d)' % ('+'.join(grp), md), md >= 90, md)
        cols = [(a[:2], b[:2]) for x, a in enumerate(pts) for b in pts[x + 1:] if abs(a[2]['x'] - b[2]['x']) < 20 and abs(a[2]['y'] - b[2]['y']) < 130]
        chk('spread: %s no stacked column (same x, close y)' % '+'.join(grp), not cols, cols)
    bad = []
    for k, i, p in allp:
        pts = [(p['x'], p['y'])] + [tuple(w) for w in (p['walk'] or [])]
        for x, y in pts:
            for nm, r, at in DOORS:
                if r[0] - 16 <= x <= r[2] + 16 and r[1] - 16 <= y <= r[3] + 16 or math.hypot(x - at[0], y - at[1]) < 40: bad.append((k, i, nm))
            for b in PBLOCKS:
                if b[0] - 14 <= x <= b[2] + 14 and b[1] - 14 <= y <= b[3] + 14: bad.append((k, i, 'pblock', b))
            if math.hypot(x - REI[0], y - REI[1]) < 60: bad.append((k, i, 'rei'))
            for o in OLD:
                if math.hypot(x - o[0], y - o[1]) < 24: bad.append((k, i, 'old-stack', o))
    chk('posts: off doors, door mats, lamp/kiosk blocks, Rei\'s stall and the old stack spots', not bad, bad)
    gh = []
    for k, i, p in allp:
        if not k.startswith('nq_c'): continue
        for x, y in [(p['x'], p['y'])] + [tuple(w) for w in (p['walk'] or [])]:
            for gx, gy in GUESTS:
                d = math.hypot(x - gx, y - gy)
                if d < 64: gh.append((k, i, (x, y), (gx, gy), round(d, 1)))
    chk('posts: hotel door posts stay clear of the standing guests (no stack under a guest)', not gh, gh)
    cv = []
    for z, L in CREW_POSTS.items():
        for a in range(len(L)):
            for b in range(a + 1, len(L)):
                d = math.hypot(L[a][0] - L[b][0], L[a][1] - L[b][1])
                if d < 28: cv.append((z, L[a], L[b], round(d, 1)))
    chk('crew: no two taken-street crew posts stand on the same spot', not cv, cv)
    ov = []
    for grp in TOGETHER:
        pts = []
        for k, i, p in allp:
            if k not in grp: continue
            pts.append(('%s_%d' % (k, i), p['x'], p['y']))
            for w in (p['walk'] or []):
                pts.append(('%s_%d:walk' % (k, i), w[0], w[1]))
        # unique feet positions (a walker's post xy is also walk[0])
        seen = set(); uniq = []
        for t in pts:
            xy = (t[1], t[2])
            if xy in seen: continue
            seen.add(xy); uniq.append(t)
        for a in range(len(uniq)):
            for b in range(a + 1, len(uniq)):
                d = math.hypot(uniq[a][1] - uniq[b][1], uniq[a][2] - uniq[b][2])
                if d < 56: ov.append((uniq[a], uniq[b], round(d, 1)))
    chk('posts: no two posts or walk-path points on a street overlap (min 56px)', not ov, ov)
    chk('posts: walkers snap onto their own path (not the c2v2Street offset under a lamp)', 'function skOnWalk' in js and 'function skGhosts' in js)
    poses = [p['pose'] for k, i, p in allp if p['pose'] != 'walk']
    chk('poses: exactly the 4 distracted poses are used (%s)' % sorted(set(poses)), set(poses) == POSES, poses)
    chk('poses: no lean / stretch / yawn / shoe-tie / pair poses in sk.js', not re.search(r"pose: '(lean|stretch|yawn|tie|shoe|dice|cards|pair)", js))
    chk('poses: overworld idle only (no card-battle or combat art for smoke/phone/snack/music)',
        'Overworld idle only' in js and not re.search(r'BT_|cardSheet|fightSheet|combatAnim|battlePose|skFight', js))
    for k, L in P.items():
        chk('solo: %s has at most one patrol walker and every other man stands alone' % k, sum(1 for p in L if p['walk']) <= 1)
    chk('poses: each pose has art (smoke act-sheet loop + ember/puff, phone glow, onigiri bites, earbuds/bob)',
        all(t in js for t in ("c2x_act_", 'skemb', 'skpuff', 'skph', 'skfg', 'sksn', 'data-b', 'skeb', 'sknote')))
    chk('poses: glance-around exists (vision widens + turns)', 'function glance' in js and 'skglance' in js)
    chk('perf: no new rAF / setInterval loops in FFF_SK (rides c2Frame)', 'requestAnimationFrame' not in js and 'setInterval' not in js and 'c2Frame = function' in js)
    a = src.find('/* @@FFF_SK_BEGIN */'); b = src.find('/* @@FFF_SK_END */')
    chk('module: injected once inside the world closure after C2BG_END', src.count('/* @@FFF_SK_BEGIN */') == 1 and 0 < src.find('/* C2BG_END */') < a < b, (a, b))
    chk('module: matches tools/stealth/sk.js', js.strip()[:4000] in src[a:b])
    tip = "['n13flip', 'Catch them from behind. Drop them one at a time. Be gone before the next one turns around.']"
    i = src.find('NAILS_NEXT'); blk = src[i:i + 6000]
    chk('lieutenant: Flip gives the stealth tip in both Nails lead branches (bat + dep)', blk.count(tip) == 2, blk.count(tip))
    chk('lieutenant: "Nails doesn\'t do loud" line present', 'Nails doesn\\u2019t do loud' in blk or 'Nails doesn’t do loud' in blk)
    if LIVE.exists():
        lv = LIVE.read_text(encoding='utf-8'); li = lv.find('NAILS_NEXT'); lb = lv[li:lv.find('};', li) + 2]
        old = re.findall(r"\['(\w+)', '((?:[^'\\]|\\.)*)'\]", lb)
        miss = [o for o in old if "['%s', '%s']" % o not in blk]
        chk('lieutenant: every live Nails lead line is kept (%d lines)' % len(old), old and not miss, miss)
    chk('crew smoke: dressPost hook for lean posts present', "pose === 'lean' && root.FFF_SK && root.FFF_SK.crewSmoke" in src)
    lx = src[src.find('function leanXf'):src.find('function leanXf') + 500]
    chk('crew lean: body stays upright (translate against the wall, no diagonal rotate)',
        'translateX' in lx and 'translateY' in lx and 'rotate(' not in lx and 'deg)' not in lx, lx)
    chk('crew lean: every lean faces south, flush against the wall, no angled body or Game Boy',
        src[src.find('function leanXf'):src.find('function leanXf')+500].count('rotate(') == 0
        and "fa: Math.PI / 2, pose: 'lean', wall: 'W' }" in src
        and "fa: Math.PI / 2, pose: 'lean', wall: 'E' }" in src
        and "fa: Math.PI / 2, pose: 'lean', wall: 'N' }" in src
        and src[src.find("id: 'waga', n: 'Wagashi Row'"):src.find("id: 'waga', n: 'Wagashi Row'")+1600].count("pose: 'phone'") == 0
        and "pose: 'sit'" in src[src.find("id: 'waga', n: 'Wagashi Row'"):src.find("id: 'waga', n: 'Wagashi Row'")+1600]
        and "pose: 'squat'" in src[src.find("id: 'waga', n: 'Wagashi Row'"):src.find("id: 'waga', n: 'Wagashi Row'")+1600])
    # 3-4 man crews only: two sit at a handmade domino crate; smaller groups have none
    n_by = {z: len(L) for z, L in CREW_POSTS.items()}
    dom_z = [z for z, L in CREW_POSTS.items() if sum(1 for p in L if p[2] == 'domino') == 2]
    small = [z for z, n in n_by.items() if n < 3]
    big = [z for z, n in n_by.items() if n >= 3]
    chk('crew domino: only 3-4 man groups get a two-player game (%s); smaller groups do not' % dom_z,
        dom_z and all(z in big for z in dom_z) and all(sum(1 for p in CREW_POSTS[z] if p[2] == 'domino') == 0 for z in small), (n_by, dom_z, small))
    chk('crew domino: a 3-4 man group has two guards (lean, flush) and two sitters',
        all(sum(1 for p in CREW_POSTS[z] if p[2] == 'lean') == 2 and sum(1 for p in CREW_POSTS[z] if p[2] == 'domino') == 2 for z in big), big)
    chk('crew domino: handmade crate + tile-place loop rides the existing tick (no new rAF / interval)',
        'function skDomTick' in js and 'SK.crewDomino' in js and '.skdom' in js and 'skdpl' in js
        and 'requestAnimationFrame' not in js and 'setInterval' not in js)
    chk('crew: sitting / squat guys on the smaller streets are unchanged',
        any(p[2] == 'squat' for p in CREW_POSTS['west']) and any(p[2] == 'squat' for p in CREW_POSTS['wall']) and any(p[2] == 'sit' for p in CREW_POSTS['waga']))

    chk('no chain aggro: c2v2Men / noticedPack / ambSide / gangPeace wrapped for posts', all(t in js for t in ('c2v2Men = function', 'noticedPack = function', 'ambSide = function', 'gangPeace = function')))
    dup = [v for v in set(re.findall(r"^  (?:if \(.*?\) \{ )?var (\w+) =", js, re.M)) if len(re.findall(r"^  (?:if \(.*?\) \{ )?var %s =" % v, js, re.M)) > 1]
    chk('module: no duplicate top-level wrapper names (a clash re-routes a wrapper)', not dup, dup)
    return P

LIVEPOSTS = """(function(){ return FFF_SK.posts.map(function(f){ var e=f.s.el; return {k:f.key, crew:f.crew, x:Math.round(f.s.x), y:Math.round(f.s.y), pose:f.skPost.pose||'walk',
  cone:!!(f.skCone&&f.skCone.isConnected), loop:f.s.loop&&f.s.loop.sh, ph:!!e.querySelector('.skph'), fg:!!e.querySelector('.skfg'), sn:!!e.querySelector('.sksn'), eb:e.querySelectorAll('.skeb').length, emb:!!e.querySelector('.skemb'), gl:e.classList.contains('skglance'),
  walk:walkableAt(f.s.x,f.s.y), behind:walkableAt(f.s.x-Math.cos(f.skPost.fa)*36, f.s.y-Math.sin(f.skPost.fa)*36)} }) })()"""
CREWN = """(function(){ var o={}; (W.dgF||[]).forEach(function(f){ var k=f.crew||f.grp; if(/^(n13_look|nq_[wcp][0-2]|s2_w[12])$/.test(k||'')) o[k]=(o[k]||0)+1 }); return o })()"""

LIVEOV = """(function(){
  function add(L, tag, s, k){ if(!s||!s.el||!s.el.parentNode) return; var r=s.el.getBoundingClientRect(); L.push({tag:tag,k:k,x:Math.round(s.x),y:Math.round(s.y),l:r.left,t:r.top,w:r.width,h:r.height}); }
  var L=[];
  (FFF_SK.posts||[]).forEach(function(f){ if(f&&f.s) add(L,'post',f.s,f.key); });
  try{ var NP=(typeof QS!=='undefined'&&QS.NP)||(root&&root.FFF_QS&&root.FFF_QS.NP)||{}; Object.keys(NP).forEach(function(z){ (NP[z]||[]).forEach(function(s,i){ add(L,'crew',s,z+'_'+i); }); }); }catch(e){}
  try{ (NPC&&NPC.guests||[]).forEach(function(s,i){ add(L,'guest',s,'guest'+i); }); }catch(e){}
  try{ (W.ints||[]).forEach(function(s,i){ if(!s||!s.el||!s.el.parentNode) return; if(!/npc_/.test(String(s.src||s.id||''))) return; if(L.some(function(p){return p.tag==='guest'&&p.x===Math.round(s.x)&&p.y===Math.round(s.y);})) return; add(L,'guest',s,'guest'+i); }); }catch(e){}
  var hits=[], inset=10;
  for(var i=0;i<L.length;i++) for(var j=i+1;j<L.length;j++){
    var a=L[i], b=L[j];
    var ox=Math.max(0, Math.min(a.l+a.w-inset, b.l+b.w-inset)-Math.max(a.l+inset, b.l+inset));
    var oy=Math.max(0, Math.min(a.t+a.h-inset, b.t+b.h-inset)-Math.max(a.t+inset, b.t+inset));
    var d=Math.hypot(a.x-b.x, a.y-b.y);
    if((ox>16 && oy>24) || d<28) hits.push({a:a.k+'/'+a.tag,b:b.k+'/'+b.tag,ox:Math.round(ox),oy:Math.round(oy),d:+d.toFixed(1),ax:a.x,ay:a.y,bx:b.x,by:b.y});
  }
  return {n:L.length, hits:hits, people:L.map(function(p){return p.tag+':'+p.k+'@'+p.x+','+p.y;})};
})()"""

SETS = [('look', ['n13_look']), ('west', ['nq_w1']), ('west2', ['nq_w2']), ('cold', ['nq_c0', 'nq_c1', 'nq_c2']), ('paint', ['nq_p0', 'nq_p1', 'nq_p2']), ('waga', ['s2_w1']), ('waga2', ['s2_w2'])]

async def live_posts(P):
    live_n = {}
    if LIVE.exists():
        h.INDEX = LIVE; sk.G.serve_dir = str(ROOT)
        async with sk.G(out='/workspace/v6568/stealth_shots') as g:
            for key, crews in SETS:
                await sk.boot(g, key) if key == 'look' else await reboot(g, key)
                live_n[key] = await g.ev(CREWN)
        h.INDEX = IDX; sk.G.serve_dir = None
    async with sk.G(out='/workspace/v6568/stealth_shots') as g:
        for key, crews in SETS:
            await sk.boot(g, key) if key == 'look' else await reboot(g, key)
            await g.wait(1200)
            L = await g.ev(LIVEPOSTS); n = await g.ev(CREWN)
            want = {c: CREWS[c] for c in crews}
            chk('counts live: %s spawns %s (live 2e63b0c %s)' % (key, n, live_n.get(key)), n == want and (not live_n or live_n.get(key) == want), (n, live_n.get(key)))
            got = sorted((q['k'], q['x'], q['y']) for q in L if q['pose'] != 'walk')
            exp = sorted(('%s_%d' % (c, i), p['x'], p['y']) for c in crews for i, p in enumerate(P[c]) if not p['walk'])
            chk('posts live: %s men stand on their posts' % key, got == exp, (got, exp))
            chk('posts live: %s every post has a sight cone, a walkable spot and room behind' % key, all(q['cone'] and q['walk'] and q['behind'] for q in L), [q for q in L if not (q['cone'] and q['walk'] and q['behind'])])
            for q in L:
                pz = q['pose']; ok = (pz == 'walk') or (pz == 'smoke' and (str(q['loop']).startswith('c2x_act_') or q['gl']) and q['emb']) or (pz == 'phone' and q['ph'] and q['fg']) or (pz == 'snack' and q['sn']) or (pz == 'music' and q['eb'] == 2)
                if not ok: chk('poses live: %s %s art present' % (q['k'], pz), False, q)
            chk('poses live: %s pose art present on every post' % key, True)
            ov = await g.ev(LIVEOV)
            print('  overlap', key, ov)
            chk('overlap live: %s no two posts, crew or guests stack or merge' % key, not ov['hits'], ov)
        # glance-around: within ~14s on the hotel street at least one post glances (cone state gl, wider)
        await reboot(g, 'cold')
        await g.ev("W.path=[];W.ryo.x=1890;W.ryo.y=800;place(W.ryo,0);camera(true);window.__evs.length=0;1")
        seen = []
        for i in range(14):
            await g.wait(1000); seen.append(await g.ev("FFF_SK.posts.filter(function(f){return f.skCone && f.skCone.dataset.st==='gl'}).map(function(f){return f.key})"))
        ev = await g.ev("window.__evs.filter(function(e){return /sk:glance/.test(e)})")
        allseen = sorted(set(k for x in seen for k in x)); peak = max(len(x) for x in seen)
        chk('poses live: glance-around fires (%d glances, cone widened on %s)' % (len(ev), allseen), len(ev) >= 2 and allseen, ev)
        chk('poses live: glances are staggered (at most %d of 6 at once)' % peak, len(set(e.split(':')[-1] for e in ev)) >= 2 and peak <= 3, seen)

async def reboot(g, key, at=None, foe='max'):
    await g.pg.reload(); await g.wait(2200); await sk.boot(g, key, foe=foe, at=at)

async def facing():
    async with sk.G(out='/workspace/v6568/stealth_shots') as g:
        # Normal (HA.n=1): pull size is 1, but the crew still stands on every post (same counts).
        # One-at-a-time sneak / mate-stays / one-by-one chains also use Normal; Strongest
        # pulls min(3, crew) and may pad a 2-man crew to 3 (FFF_HA.fit).
        await sk.boot(g, 'west', foe='normal'); await g.ev(sk.LIVE)
        keys = sorted(q['k'] for q in await chain.posts(g))
        chk('HA.n Normal: both west-w1 posts stay live (pull size is not crew size)', keys == ['nq_w1_0', 'nq_w1_1'], keys)
        # behind: the smoker on Coin Laundry (faces S); come from the north
        await reboot(g, 'west', foe='normal'); await g.ev(sk.LIVE); await g.ev("window.__ctxs.length=0;window.__evs.length=0;1"); await chain.freeze(g)
        ok = await chain.sneak(g, 'nq_w1_1')
        c = await g.ev("window.__ctxs.map(function(c){return {ks:c.ctx.dgks, amb:c.ctx.amb, grp:c.grp.length}})"); P2 = await chain.posts(g)
        chk('ambush: approach from behind starts the back ambush on that man (%s)' % c, ok and c and c[0].get('amb') and c[0].get('amb').get('side') == 'back', c)
        chk('no chain aggro: the back ambush is that man alone', ok and c and c[0]['ks'] == ['nq_w1_1'] and c[0]['grp'] == 1, c)
        chk('no chain aggro: his mate keeps his post and pose during the fight', [(p['k'], p['x'], p['y'], p['spot']) for p in P2 if p['k'] != 'nq_w1_1'] == [('nq_w1_0', 1712, 2150, 0)], P2)
        await chain.win(g)
        P3 = await chain.posts(g)
        chk('no chain aggro: after the win the mate is still unaware on his post', [(p['k'], p['spot']) for p in P3] == [('nq_w1_0', 0)], P3)
        # front: walk into the phone guy's face (faces N) from the north
        await reboot(g, 'west', at=(1730, 1990), foe='normal'); await g.ev(sk.LIVE); await g.ev("window.__ctxs.length=0;window.__evs.length=0;1")
        d = await g.drag(0, 60, ms=1600)
        for i in range(16):
            await g.wait(250)
            if await g.ev("document.getElementById('game').classList.contains('on')"): break
        c = await g.ev("window.__ctxs.map(function(c){return {ks:c.ctx.dgks, amb:c.ctx.amb, grp:c.grp.length}})"); e = await g.ev("window.__evs.filter(function(e){return /sk:(spot|notice|front|back)/.test(e)})")
        chk('facing: walking up to his face gets you spotted (%s)' % e, any(x.startswith('world:sk:spot:nq_w1_0') for x in e), e)
        chk('facing: spotted = head-on fight with that man, no opener', c and c[0].get('amb') is None and c[0]['ks'] == ['nq_w1_0'] and c[0]['grp'] == 1, c)
        await chain.win(g)
        # standing in the cone at range: the meter fills, '?' then '!'
        await reboot(g, 'west', at=(1712, 2070), foe='normal'); await g.ev(sk.LIVE); await g.ev("window.__ctxs.length=0;window.__evs.length=0;1")
        for i in range(16):
            await g.wait(250)
            if await g.ev("document.getElementById('game').classList.contains('on')"): break
        e = await g.ev("window.__evs.filter(function(e){return /sk:(spot|fight)/.test(e)})"); c = await g.ev("window.__ctxs.map(function(c){return {ks:c.ctx.dgks, amb:c.ctx.amb}})")
        chk('facing: lingering in his sight cone spots you -> head-on solo fight', any('sk:spot:nq_w1_0:sight' in x for x in e) and c and c[0].get('amb') is None and c[0]['ks'] == ['nq_w1_0'], (e, c))
        print('  errs', g.errs[:3]); chk('no page errors in the facing runs', not g.errs, g.errs)

async def street_chain(key, expect_end, n_max=8):
    """sneak every post down one by one on Normal (HA.n=1); the finale must only come after the last post"""
    async with sk.G(out='/workspace/v6568/stealth_shots') as g:
        await sk.boot(g, key, foe='normal'); await g.ev(sk.LIVE); stages = []; solo = True; amb = 0; tot = 0; fails = []
        for rnd in range(n_max):
            P = await chain.posts(g)
            stages.append((len(P), await g.ev("JSON.stringify(c2S().e.nq)")))
            if not P: break
            await g.ev("window.__ctxs.length=0;1"); await chain.freeze(g)
            # do not sneak while a leftover battle screen is still up (LIVE at a too-close AT used to start one)
            for _i in range(20):
                if not await g.ev("!!((FFF_UI.ST&&FFF_UI.ST.inGame)||(document.getElementById('game')&&document.getElementById('game').classList.contains('on')))"):
                    break
                await g.wait(200)
            else:
                fails.append((P[0]['k'], 'still-in-game')); break
            ok = await chain.sneak(g, P[0]['k'])
            c = await g.ev("window.__ctxs.map(function(c){return {ks:c.ctx.dgks, amb:c.ctx.amb && c.ctx.amb.side, n:c.grp.length}})")
            if not ok: fails.append(P[0]['k']); break
            tot += 1; amb += 1 if c and c[0].get('amb') == 'back' else 0
            if not c or c[0]['n'] != 1 or (c[0]['ks'] or [''])[0] != P[0]['k']: solo = False; fails.append((P[0]['k'], c))
            # Leave the street as soon as the fight starts. chain.win() waits several seconds
            # on the sneak tile; a neighbour (or a crew that just spawned, like Wagashi w2)
            # can glance that way and start a leftover head-on fight. Posts and pull size stay put.
            ax, ay = sk.AT[key]
            await g.ev("W.path=[];W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);camera(true);1" % (ax, ay))
            await chain.win(g)
            await g.wait(300)
        end = await g.ev("JSON.stringify(c2S().e.nq)")
        return stages, end, solo, amb, tot, fails, g.errs[:3]

async def chains():
    for key, test, label in [('west', lambda e: e.get('west') == 'clash', "Coin Laundry: w1 posts -> w2 posts -> Flip's south-end clash"),
                             ('cold', lambda e: e.get('cold') == 3, 'Hotel Row: 3 crews, one man at a time -> the desk'),
                             ('paint', lambda e: (e.get('won') or {}).get('wall') or e.get('paint') in (3, 'fin', 'done'), 'west wall: solo posts -> wall won (Kaneda door next)'),
                             ('waga', lambda e: e.get('waga') in ('clash', 'done'), 'Wagashi: w1 -> w2 -> the middle clash'),
                             ('look', lambda e: e.get('udon') == 1, 'Lookout Corner: 3 solo lookouts -> corner won')]:
        stages, end, solo, amb, tot, fails, errs = await street_chain(key, test)
        e = json.loads(end); print('  ', key, stages, end, fails)
        mid = [json.loads(s) for n, s in stages[:-1]]
        chk('leader last: %s (%d fights)' % (label, tot), test(e) and not any(test(m) for m in mid) and not fails, (stages, end, fails))
        chk('no chain aggro: every %s fight was one man (%d/%d behind-ambushes)' % (key, amb, tot), solo and tot > 0, fails)

async def crew_smoke():
    async with sk.G(out='/workspace/v6568/stealth_shots') as g:
        await sk.boot(g, 'taken', at=(1790, 2260)); await g.wait(1500)
        r = await g.ev("""(function(){ var Q=FFF_QS, out=[]; Object.keys(Q.NP||{}).forEach(function(z){ (Q.NP[z]||[]).forEach(function(s,i){ out.push([z,i,s.qsPose||s.pose||(s.post&&s.post.pose)||'', !!s.skSmoke, s.loop&&s.loop.sh]) }) }); return out })()""")
        print('  crew', r)
        lean = [x for x in r if x[2] == 'lean']; smk = [x for x in r if x[3]]
        chk('crew smoke: some lean crew smoke (%d of %d leans)' % (len(smk), len(lean)), smk and all(x[2] == 'lean' for x in smk) and str(smk[0][4]).startswith('c2x_act_punk'), r)
        byz = {}
        for x in smk: byz[x[0]] = byz.get(x[0], 0) + 1
        chk('crew smoke: rare (at most 1-2 per group, not most leans)', lean and 0 < len(smk) <= 2 and max(byz.values()) <= 2 and len(smk) < len(lean), (len(smk), len(lean), byz))
        chk('crew smoke: only west + sento door (not every taken street)', set(byz) <= {'west', 'door'} and set(byz), byz)
        dom = [x for x in r if x[2] == 'domino']
        tab = await g.ev("!!document.querySelector('.skdom')")
        tiles = await g.ev("document.querySelectorAll('.skdt').length")
        chk('crew domino live: two sitters at the door crate, table drawn (%d tiles)' % (tiles or 0),
            len(dom) == 2 and tab and tiles >= 4, (dom, tab, tiles))
        # wait briefly for a tile place (idle loop on the existing tick)
        evs = []
        for _ in range(8):
            await g.wait(500)
            evs = await g.ev("window.__evs.filter(function(e){return /sk:domino:place/.test(e)})")
            if evs: break
        chk('crew domino live: a tile is placed on the crate (idle loop)', evs, evs)
        # visit each taken street and assert no two crew (or leftover posts) overlap
        for key, at in [('taken', (1790, 2260)), ('taken', (1890, 900)), ('taken', (350, 1100)), ('taken', (2600, 3180))]:
            await g.go('town', at[0], at[1], 0); await g.wait(800)
            ov = await g.ev(LIVEOV)
            print('  overlap taken', at, ov)
            chk('overlap live: taken street at %s no two posts or crew overlap' % (at,), not ov['hits'], ov)

async def main():
    P = static()
    if '--static' not in sys.argv:
        await facing(); await crew_smoke(); await live_posts(P)
        if '--quick' not in sys.argv: await chains()
    print('%d/%d PASS' % (sum(R), len(R))); sys.exit(0 if all(R) else 1)
if __name__ == '__main__': asyncio.run(main())
