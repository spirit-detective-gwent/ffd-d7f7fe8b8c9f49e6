#!/usr/bin/env python3
"""Furniture collision check (BUILDING_STANDARD section 21, Erik Dec 14, 2026): furniture and props with a floor footprint are SOLID.
Props are declared in buildings.json (<building>.props: id, room, bbox, optional foot:[x,y,w,h] = the base/feet line box,
flags: walkable:true (rugs, mats), floor:true (same), wall:true (mounted on a wall above the floor), sits_on (rests on another prop)).
For every footprint the check
  collision/footprint_solid     samples a 3x3 grid of points inside the footprint and asks the game's own collision grid (INT[room].G, the one
                                walking uses): a point the player could stand on = FAIL
  collision/walk_blocked        a real walk probe: Ryo is placed in front of the footprint, a real touch tap is made on a point inside it, and he
                                must not end up inside it (the front edge stays reachable)
  collision/no_spawn_inside     spots (the "at" stand points), landings, enemies, posted guards and where Ryo / Aoi actually stand after entering
                                (GGD-388: Ryo was shot standing inside the Dispatch loft desk) must not sit inside a solid cell or a footprint
Standalone:  python3 tools/building_check/collision.py --building casino_back | --all   [--site DIR] [--no-walk] [--json OUT]"""
import argparse, asyncio, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)

JS_ROOM = r"""(function(room, props){var D=INT[C2R[room]];if(!D)return JSON.stringify({err:'no room'});if(!D.G||!D.G.g){try{D.G=intGrid(D)}catch(e){}}var G=D.G,c=D.cell||15;
function solid(x,y){if(!G||!G.g)return false;var gx=Math.floor(x/c),gy=Math.floor(y/c);if(gx<0||gy<0||gx>=G.gw||gy>=G.gh)return true;return !!G.g[gy*G.gw+gx]}
var out={fp:[],pts:[],cell:c,block:(D.block||[]).length};
props.forEach(function(p){var f=p.foot,o=[];for(var i=0;i<3;i++)for(var j=0;j<3;j++){var x=f[0]+f[2]*(0.12+0.38*i),y=f[1]+f[3]*(0.12+0.38*j);if(!solid(x,y))o.push([Math.round(x),Math.round(y)])}out.fp.push({id:p.id,open:o,n:9})});
function add(k,x,y){if(typeof x==='number'&&typeof y==='number')out.pts.push({k:k,x:Math.round(x),y:Math.round(y),solid:solid(x,y)})}
(D.spots||[]).forEach(function(s){if(s.at)add('spot:'+s.id,s.at[0],s.at[1])});if(D['in'])add('landing:in',D['in'][0],D['in'][1]);if(D.back)add('landing:back',D.back[0],D.back[1]);
(W.dgF||[]).forEach(function(f){try{add('enemy:'+f.id+':'+f.key,f.s.x,f.s.y)}catch(e){}});
try{var hp=(root.FFF_HPC&&FFF_HPC.P&&FFF_HPC.P[room])||[];hp.forEach(function(q){var x=q.x!=null?q.x:(q.at&&q.at[0]),y=q.y!=null?q.y:(q.at&&q.at[1]);add('post:'+(q.id||q.key||'?'),x,y)})}catch(e){}
try{if(W.ryo)add('player:ryo',W.ryo.x,W.ryo.y);if(W.aoi)add('player:aoi',W.aoi.x,W.aoi.y)}catch(e){}
try{(W.c2npcs||W.npcs||[]).forEach(function(n){try{add('npc:'+(n.id||n.key),n.x!=null?n.x:n.s.x,n.y!=null?n.y:n.s.y)}catch(e){}})}catch(e){}
return JSON.stringify(out)})"""

def jl(x):
    return json.loads(x) if isinstance(x, str) else x

def footprints(props, room):
    out = []
    for p in props:
        if p['room'] != room or p.get('walkable') or p.get('floor') or p.get('wall') or p.get('sits_on'): continue
        out.append(dict(id=p['id'], foot=p.get('foot') or p['bbox']))
    return out

def inside(pt, f, m=0):
    return f[0] + m <= pt[0] <= f[0] + f[2] - m and f[1] + m <= pt[1] <= f[1] + f[3] - m

async def check_room(pg, J, B, room, props, add, walk=True, bid=''):
    fps = footprints(props, room)
    res = jl(await J(pg, "(%s)(%s,%s)" % (JS_ROOM, json.dumps(room), json.dumps(fps))))
    if res.get('err'): add('footprint_solid', 'WARN', {'room': room, 'err': res['err']}, room); return
    bad = [(f['id'], f['open']) for f in res['fp'] if f['open']]
    for f in res['fp']:
        add('footprint_solid', 'FAIL' if f['open'] else 'PASS', {'prop': f['id'], 'walkable_points_inside': f['open'][:5], 'of': f['n'], 'rule': 'a prop with a floor footprint is solid unless walkable:true'}, room)
    # spawns / posts / spots inside a solid cell or a declared footprint
    boxes = [(f['id'], f['foot']) for f in fps]
    badp = []
    for q in res['pts']:
        hit = [i for i, fb in boxes if inside((q['x'], q['y']), fb, 2)]
        if q['solid'] or hit: badp.append({'what': q['k'], 'at': [q['x'], q['y']], 'solid_cell': q['solid'], 'inside_prop': hit[:2]})
    add('no_spawn_inside', 'FAIL' if badp else 'PASS', {'checked': len(res['pts']), 'bad': badp[:8]}, room)
    # Erik t2511u: a STANDING NPC's feet must never fall inside a solid prop (desk, counter, table, stool). The prop's whole painted box counts (its top
    # surface included, not only the foot line), so Endo at the time-clock desk (feet on the counter top) is caught; standing behind it or in front is fine.
    # Seated NPCs (a sitSheet / seat flag) are exempt.
    boxes2 = [(p['id'], p.get('bbox'), p.get('foot')) for p in props if p['room'] == room and not (p.get('walkable') or p.get('floor') or p.get('wall') or p.get('sits_on')) and p.get('bbox')]
    npcs = jl(await J(pg, "JSON.stringify((function(){var o=[];(W.ints||[]).forEach(function(s){try{if(!s||!s.el||!s.el.isConnected||s===W.ryo||s===W.aoi)return;var c=s.el.classList;if(c.contains('foe'))return;var d=s.el.dataset||{};var seated=!!(s.sitSheet||s.sit||s.seated||s.n13seat||d.sit||d.seated||d.sitSheet);o.push({id:d.who||d.npc||s.id||'?',x:Math.round(s.x),y:Math.round(s.y),seated:seated})}catch(e){}});return o})())")) or []
    onp = []
    for n in npcs:
        if n['seated'] or n.get('x') is None or n.get('y') is None: continue
        for pid, bb, ft in boxes2:
            if inside((n['x'], n['y']), bb, 2): onp.append({'npc': n['id'], 'feet': [n['x'], n['y']], 'prop': pid, 'prop_box': bb}); break
    add('npc_feet_not_on_prop', 'FAIL' if onp else 'PASS', {'standing_npcs': len([n for n in npcs if not n['seated'] and n.get('x') is not None]), 'seated_exempt': len([n for n in npcs if n['seated']]), 'on_prop': onp[:8], 'rule': 'a standing NPC stands on open floor, never on a desk, counter, table or stool'}, room)
    if not walk or not fps: return
    for f in fps:
        x0, y0, w, h = f['foot']; tx, ty = x0 + w / 2, y0 + h * 0.55
        cands = [(tx, y0 + h + 18), (tx, y0 - 18), (x0 - 18, ty), (x0 + w + 18, ty)]
        pos = None
        for cx, cy in cands:
            r = await J(pg, "(function(x,y){var D=INT[C2R[c2Room()]];var G=D.G,c=D.cell;return !G.g[Math.floor(y/c)*G.gw+Math.floor(x/c)]&&x>0&&y>0&&x<D.w&&y<D.h})(%d,%d)" % (cx, cy))
            if r: pos = (cx, cy); break
        if not pos: add('walk_blocked', 'WARN', {'prop': f['id'], 'note': 'no open approach point found'}, room); continue
        # GGD-388: the probe must run in the room it reports on. A yard-then-bay run once left Ryo in the Bike bay (c2Room() = dbike)
        # while the bay's footprints were probed, which read as four walk-throughs; a wrong room is now a harness WARN, never a PASS/FAIL
        cur = await J(pg, "c2Room()")
        if cur != room and bid:  # put Ryo back in the room (logged), then probe; still elsewhere -> WARN, never a PASS/FAIL
            await J(pg, "FFF_BKIT.jump(%s,%s,'fresh')" % (json.dumps(bid), json.dumps(room))); await pg.wait_for_timeout(2500); await B.drain(pg, 8); await B.settle(pg, 2000); await J(pg, B.HUSH)
            add('room_guard', 'WARN', {'prop': f['id'], 'note': 'harness: Ryo was in %s before this probe; re-entered %s' % (cur, room)}, room)
            cur = await J(pg, "c2Room()")
        if cur != room:
            add('walk_blocked', 'WARN', {'prop': f['id'], 'note': 'harness: probe would run in %s, not %s; skipped' % (cur, room)}, room); continue
        # GGD-388: one honest walk; on a FAIL the per-200ms trace (pos, world on, path, arrive, dlg, goal, okAt(tap), grid identity) is kept
        await J(pg, B.FREEZE); await B.put(pg, int(pos[0]), int(pos[1])); await pg.wait_for_timeout(250)
        await B.tapw(pg, int(tx), int(ty)); trace = []; fought = 0
        for _s in range(11):
            await pg.wait_for_timeout(200)
            t = await J(pg, "[Math.round(W.ryo.x),Math.round(W.ryo.y),!!W.on,(W.path||[]).length,W.arrive&&W.arrive.id||0,W.dlg?1:0,W.goal?W.goal.map(Math.round):0,okAt(%d,%d),(function(){var D=INT[C2R[c2Room()]];return [!!D.G,D.G&&GRID===D.G.g,(D.block||[]).length]})()]" % (int(tx), int(ty)))
            trace.append(t)
            if not t[2]: fought = 1
        end = await J(pg, "[Math.round(W.ryo.x),Math.round(W.ryo.y)]")
        ok = not inside(end, f['foot'], 2)
        after = await J(pg, "c2Room()")
        if after != room: add('room_guard', 'WARN', {'prop': f['id'], 'note': 'this probe walked Ryo out of %s into %s' % (room, after), 'start': [int(pos[0]), int(pos[1])], 'tap': [int(tx), int(ty)]}, room)
        if not ok and os.environ.get('COL_DEBUG'): print('DEBUG', await J(pg, "JSON.stringify({blk:INT[C2R[c2Room()]].block,open:INT[C2R[c2Room()]].open,id:INT[C2R[c2Room()]].id,ins:W.inside&&W.inside.id,cell:CELL,GW:GW,MW:MW})"))
        st = 'PASS' if ok else 'FAIL'
        add('walk_blocked', st, {'prop': f['id'], 'start': [int(pos[0]), int(pos[1])], 'tapped_inside_at': [int(tx), int(ty)], 'ryo_ended': end, 'footprint': f['foot'], 'fight_during_probe': fought, **({} if ok else {'trace': trace})}, room)

async def check_building(pg, J, B, bid, props, rooms, add, walk=True, enter=None):
    from bclib import drain, settle, HUSH
    for room in rooms:
        if enter:  # inside building_check: its own room navigation (no BKIT needed)
            await enter(room); await pg.wait_for_timeout(1200); await J(pg, HUSH)
        else:
            r = await J(pg, "FFF_BKIT.jump(%s,%s,'fresh')" % (json.dumps(bid), json.dumps(room)))
            if r != 'ok': add('footprint_solid', 'WARN', {'room': room, 'jump': r}, room); continue
            await pg.wait_for_timeout(2500); await drain(pg, 8); await settle(pg, 2500); await J(pg, HUSH)
        cur = await J(pg, "c2Room()")
        if cur != room: add('footprint_solid', 'WARN', {'room': room, 'note': 'harness: jump landed in %s' % cur}, room); continue
        await check_room(pg, J, B, room, props, add, walk, bid)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--building'); ap.add_argument('--all', action='store_true'); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '../..'))); ap.add_argument('--no-walk', action='store_true'); ap.add_argument('--room', help='only this room key (debugging)'); ap.add_argument('--json')
    a = ap.parse_args(); os.environ['BC_BKIT'] = '1'
    import bclib as B; from bclib import J
    os.environ.setdefault('BC_STATE', 'fresh')  # GGD-388: --all checks the fresh state's props
    import props as PR
    summary = {}
    async def go():
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            errs = []; srv, b, ctx, pg = await B.boot_ch2(p, a.site, errs)
            try:
                ids = jl(await J(pg, "JSON.stringify(FFF_BKIT.list())")) if a.all else [a.building]
                for bid in ids:
                    try:
                        d = jl(await J(pg, "JSON.stringify(FFF_BKIT.describe(%s))" % json.dumps(bid)))
                        rooms = [r['key'] for r in d['rooms'] if not r.get('missing') and (not a.room or r['key'] in a.room.split(','))]
                    except Exception as e: print('SKIP', bid, repr(e)[:80]); continue
                    try: props = PR.load(a.site, bid)[0]
                    except Exception: props = []
                    items = []
                    def add(name, status, info, room='', _i=items): _i.append((name, status, info, room)); (status != 'PASS') and print('%-5s collision/%-16s %-8s %s' % (status, name, room, json.dumps(info, ensure_ascii=False)[:200 if 'trace' not in info else 1400]))
                    print('== %s: %d rooms, %d declared props' % (bid, len(rooms), len(props)))
                    await check_building(pg, J, B, bid, props, rooms, add, not a.no_walk)
                    fails = [i for i in items if i[1] == 'FAIL']
                    summary[bid] = {'rooms': len(rooms), 'declared_props': len(props), 'fail': len(fails), 'pass': sum(1 for i in items if i[1] == 'PASS'), 'warn': sum(1 for i in items if i[1] == 'WARN'), 'fails': [{'check': i[0], 'room': i[3], 'info': i[2]} for i in fails][:12]}
                    print('   ->', bid, {k: summary[bid][k] for k in ('fail', 'pass', 'warn', 'declared_props')})
            finally: await b.close(); srv.shutdown()
    asyncio.run(go())
    if a.json: json.dump(summary, open(a.json, 'w'), indent=1, ensure_ascii=False)
    bad = sum(v['fail'] for v in summary.values()); print('VERDICT', 'FAIL' if bad else 'PASS', {k: v['fail'] for k, v in summary.items()}); sys.exit(1 if bad else 0)
if __name__ == '__main__': main()
