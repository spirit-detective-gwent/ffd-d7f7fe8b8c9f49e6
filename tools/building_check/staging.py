#!/usr/bin/env python3
"""Scene staging is clear (CH2-PLAYTEST-FIX #2, Ernest t4477u/t4478u: the red GAME couch and a door man stood in the middle of the
Alley Cat teaching scene in Nails' arcade).  A building may declare "staging" in buildings.json: for each scripted scene the actor
marks (where people stand) and the walk lanes (rects the actors walk through).  In the live room the check FAILs when
  staging/prop_on_mark_or_lane   a declared solid prop footprint (not walkable/wall, not in "allow") overlaps a lane or comes within r px of a mark
  staging/lane_walkable          the game's collision grid (INT[room].G, the walking one) is solid on a mark or on more than 3 pct of a lane's samples
  staging/no_idle_people         an enemy (W.dgF) or a standing NPC (not Ryo / Aoi) idles on a mark (r px) or inside a lane
Standalone: python3 tools/building_check/staging.py --building nails_arcade | --all  [--site DIR] [--json OUT]"""
import argparse, asyncio, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)

JS = r"""(function(room, st){var D=INT[C2R[room]];if(!D)return JSON.stringify({err:'no room'});if(!D.G||!D.G.g){try{D.G=intGrid(D)}catch(e){}}var G=D.G,c=D.cell||15;
function solid(x,y){if(!G||!G.g)return false;var gx=Math.floor(x/c),gy=Math.floor(y/c);if(gx<0||gy<0||gx>=G.gw||gy>=G.gh)return true;return !!G.g[gy*G.gw+gx]}
var o={marks:[],lanes:[],people:[]};(st.marks||[]).forEach(function(m){o.marks.push({at:m,solid:solid(m[0],m[1])})});
(st.lanes||[]).forEach(function(l){var n=0,b=0;for(var x=l[0]+8;x<=l[2]-8;x+=16)for(var y=l[1]+8;y<=l[3]-8;y+=16){n++;if(solid(x,y))b++}o.lanes.push({lane:l,n:n,solid:b})});
(W.dgF||[]).forEach(function(f){try{if(f.s&&f.s.el&&f.s.el.isConnected&&!f.downed)o.people.push({k:'enemy:'+f.id+':'+f.key,x:Math.round(f.s.x),y:Math.round(f.s.y)})}catch(e){}});
(W.ints||[]).forEach(function(s){try{if(!s||!s.el||!s.el.isConnected||s===W.ryo||s===W.aoi)return;var cl=s.el.classList;if(cl.contains('foe'))return;if(!(cl.contains('c2npc')||cl.contains('ntnpc')||cl.contains('roam')))return;var d=s.el.dataset||{};o.people.push({k:'npc:'+(d.who||d.npc||s.id||'?'),x:Math.round(s.x),y:Math.round(s.y)})}catch(e){}});
return JSON.stringify(o)})"""

def jl(x): return json.loads(x) if isinstance(x, str) else x
def in_lane(p, l): return l[0] <= p[0] <= l[2] and l[1] <= p[1] <= l[3]
def near(p, m, r): return (p[0] - m[0]) ** 2 + (p[1] - m[1]) ** 2 <= r * r
def rect_hits_lane(f, l): return not (f[0] + f[2] < l[0] or f[0] > l[2] or f[1] + f[3] < l[1] or f[1] > l[3])
def rect_near_mark(f, m, r):
    dx = max(f[0] - m[0], 0, m[0] - (f[0] + f[2])); dy = max(f[1] - m[1], 0, m[1] - (f[1] + f[3])); return dx * dx + dy * dy <= r * r

def static_props(st, props):
    bad = []
    for p in props:
        if p.get('room') != st['room'] or p.get('walkable') or p.get('floor') or p.get('wall') or p.get('sits_on') or p['id'] in st.get('allow', []): continue
        f = p.get('foot') or p['bbox']
        why = [('lane', l) for l in st.get('lanes', []) if rect_hits_lane(f, l)] + [('mark', m) for m in st.get('marks', []) if rect_near_mark(f, m, st.get('r', 34))]
        if why: bad.append({'prop': p['id'], 'foot': f, 'hits': why[:3]})
    return bad

async def check_stage(pg, J, st, props, add):
    room = st['room']; tag = st['scene'].split(' ')[0]
    bad = static_props(st, props)
    add('prop_on_mark_or_lane', 'FAIL' if bad else 'PASS', {'scene': st['scene'], 'bad': bad}, room)
    res = jl(await J(pg, "(%s)(%s,%s)" % (JS, json.dumps(room), json.dumps(st))))
    if res.get('err'): add('lane_walkable', 'WARN', {'scene': tag, 'err': res['err']}, room); return
    sm = [m['at'] for m in res['marks'] if m['solid']]; sl = [l for l in res['lanes'] if l['n'] and l['solid'] / l['n'] > 0.03]
    add('lane_walkable', 'FAIL' if (sm or sl) else 'PASS', {'scene': tag, 'solid_marks': sm, 'blocked_lanes': sl}, room)
    r = st.get('r', 34); idle = []
    for q in res['people']:
        p = (q['x'], q['y'])
        if any(in_lane(p, l) for l in st.get('lanes', [])) or any(near(p, m, r) for m in st.get('marks', [])): idle.append(q)
    add('no_idle_people', 'FAIL' if idle else 'PASS', {'scene': tag, 'checked': len(res['people']), 'on_stage': idle[:8]}, room)

async def check_building(pg, J, cfg, props, add, enter):
    for st in cfg.get('staging') or []:
        await enter(st['room']); await pg.wait_for_timeout(1500)
        cur = await J(pg, "c2Room()")
        if cur != st['room']: add('lane_walkable', 'WARN', {'scene': st['scene'], 'note': 'harness landed in %s' % cur}, st['room']); continue
        await check_stage(pg, J, st, props, add)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--building'); ap.add_argument('--all', action='store_true'); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '../..'))); ap.add_argument('--json'); ap.add_argument('--static', action='store_true', help='only the declared-prop overlap (no browser)')
    a = ap.parse_args(); os.environ.setdefault('BC_STATE', 'fresh')
    allb = json.load(open(os.path.join(a.site, 'tools/building_check/buildings.json'), encoding='utf-8'))
    ids = [k for k, v in allb.items() if isinstance(v, dict) and v.get('staging')] if a.all else [a.building]
    rows = []
    def add(bid):
        def f(name, status, info, room=''): rows.append(dict(building=bid, check='staging/' + name, status=status, info=info, room=room)); print(status, bid, room, 'staging/' + name, json.dumps(info)[:300])
        return f
    import props as PR
    if a.static:
        for bid in ids:
            for st in allb[bid].get('staging', []):
                bad = static_props(st, PR.load(a.site, bid)[0]); add(bid)('prop_on_mark_or_lane', 'FAIL' if bad else 'PASS', {'scene': st['scene'], 'bad': bad}, st['room'])
    else:
        import bclib as B; from bclib import J
        async def go():
            from playwright.async_api import async_playwright
            async with async_playwright() as p:
                errs = []; srv, b, ctx, pg = await B.boot_ch2(p, a.site, errs)
                try:
                    for bid in ids:
                        async def enter(room):  # the game's own room change (no debug kit): c2Go to the room's landing, then drain the arrival talk
                            await J(pg, "(function(k){var D=INT[C2R[k]];if(!D)return 0;c2Go(k,D['in']);return 1})(%s)" % json.dumps(room))
                            for i in range(40):
                                await pg.wait_for_timeout(150)
                                if await J(pg, "c2Room()") == room and await J(pg, "!W.fading") is True: break
                            await B.drain(pg, 8); await B.settle(pg, 3000); await J(pg, B.HUSH); await pg.wait_for_timeout(500)
                        await check_building(pg, J, allb[bid], PR.load(a.site, bid)[0], add(bid), enter)
                finally:
                    await b.close(); srv.shutdown() if hasattr(srv, 'shutdown') else None
        asyncio.run(go())
    nf = sum(1 for r in rows if r['status'] == 'FAIL')
    print('VERDICT', 'FAIL' if nf else 'PASS', 'rows', len(rows), 'fails', nf)
    if a.json: json.dump(rows, open(a.json, 'w'), indent=1)
    sys.exit(1 if nf else 0)

if __name__ == '__main__': main()
