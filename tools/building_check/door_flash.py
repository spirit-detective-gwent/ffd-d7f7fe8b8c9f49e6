"""CH2-PLAYTEST-FIX #3 doorway frame-capture check (Chained Echoes standard, Ernest t4478u).
Every door, ENTER and EXIT, in every building of buildings.json (town door -> entry room, every room-to-room door found by the
building_check explorer, and every exit back to the street) is taken the player way (stand on the door point, tagTap / c2Act), while an
in-page recorder samples EVERY animation frame from the tap until the transition has settled: the fade overlay opacity, the room, and the
screen rect / visibility / stacking of Ryo, Aoi and every other sprite (.wsp).
FAIL (stale-spot flash) when, in the NEW room, at any frame where the black is not fully up (overlay opacity < 0.97):
  - Ryo or Aoi moves more than 6 px from where they stood at the first revealed frame while the black is still lifting
    (overlay 0.97 -> 0.02: revealed at the door / a stale spot, then moved; a walk the game starts after the room is fully shown is fine), or
  - any sprite jumps more than 40 px between two revealed frames (snapped from a stale spot), or
  - any sprite is visible ABOVE the black overlay while the overlay is up (the flash at the top of the screen).
Also FAILs a black hold (ms between the room switch and the first revealed frame) under 150 ms.
  /workspace/pwenv/bin/python3 tools/building_check/door_flash.py [--building ID ...] [--site DIR] [--out DIR] [--max-doors N]"""
import asyncio, json, os, sys, argparse, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import building_check as BC
from bclib import *
import bcjs as X

REC = r"""(function(){if(window.__DF&&window.__DF.on)window.__DF.on=0;var D=window.__DF={on:1,fr:[]};var VW=innerWidth,VH=innerHeight;
function room(){try{return (W.inside&&W.inside.id)||'town'}catch(e){return '?'}}
function fadeEl(){var a=document.getElementById('wifade'),b=document.getElementById('wfade');var oa=a?parseFloat(getComputedStyle(a).opacity)||0:0,ob=b?parseFloat(getComputedStyle(b).opacity)||0:0;return oa>=ob?[a,oa]:[b,ob]}
function vis(e){if(!e||!e.isConnected)return false;var cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)<0.05)return false;var p=e.parentElement;while(p&&p.id!=='world'){var c=getComputedStyle(p);if(c.display==='none'||c.visibility==='hidden'||parseFloat(c.opacity)<0.05)return false;p=p.parentElement}return true}
function rec(name,e,F,op){var r=e.getBoundingClientRect();if(r.width<2||r.bottom<0||r.top>VH||r.right<0||r.left>VW)return null;var v=vis(e);if(!v)return [name,Math.round(r.left+r.width/2),Math.round(r.bottom),0,0];var above=0;if(F&&op>=0.97){var cx=Math.min(VW-1,Math.max(0,r.left+r.width/2)),cy=Math.min(VH-1,Math.max(0,r.top+r.height*0.4));var pe0=F.style.pointerEvents;F.style.pointerEvents='auto';var L=document.elementsFromPoint(cx,cy);F.style.pointerEvents=pe0;var ie=-1,ifd=L.indexOf(F);for(var i=0;i<L.length;i++){if(L[i]===e||e.contains(L[i])){ie=i;break}}if(ie>=0&&(ifd<0||ie<ifd))above=1}return [name,Math.round(r.left+r.width/2),Math.round(r.bottom),1,above]}
var t0=performance.now();function tick(){if(!D.on)return;var fe=fadeEl(),F=fe[0],op=fe[1];var A=[];var R=W.ryo,Ao=W.aoi;if(R&&R.el){var q=rec('ryo',R.el,F,op);if(q)A.push(q)}if(Ao&&Ao.el){var q2=rec('aoi',Ao.el,F,op);if(q2)A.push(q2)}
var n=0;document.querySelectorAll('#world .wsp').forEach(function(e,i){if(n>=30||(R&&e===R.el)||(Ao&&e===Ao.el))return;var id=e.__dfid||(e.__dfid=(e.dataset.who||e.dataset.npc||'s')+'#'+Math.random().toString(36).slice(2,5));var q=rec(id,e,F,op);if(q){A.push(q);n++}});
D.fr.push([Math.round(performance.now()-t0),room(),+op.toFixed(3),A]);if(D.fr.length<1500)requestAnimationFrame(tick)}requestAnimationFrame(tick);return 1})()"""

def judge(fr, from_room):
    """fr = [[t, room, fadeOpacity, [[name, cx, bottom, visible, aboveFade], ...]], ...]"""
    out = {'frames': len(fr), 'fails': [], 'hold_ms': None}
    if not fr: out['fails'].append('no frames recorded'); return out
    final_room = fr[-1][1]
    sw = next((i for i, f in enumerate(fr) if f[1] != fr[0][1]), None)
    if sw is None: out['note'] = 'room never changed'; return out
    first_rev = next((i for i in range(sw, len(fr)) if fr[i][2] < 0.97), None)
    if first_rev is not None: out['hold_ms'] = fr[first_rev][0] - fr[max(0, sw - 1)][0]  # black time from the last frame drawn in the old room (a long room-build frame counts: the black was up through it)
    # where the leads stand at the first revealed frame; through the whole reveal fade (overlay 0.97 -> 0.02) they must stay there (+-6 px).
    # A walk the game starts AFTER the room is fully shown (a deliberate step in from the door) is not a flash; a lead revealed at the door /
    # a stale spot and then moved or snapped while the black is still lifting is.
    seen = {}
    prev = {}
    for i in range(sw, len(fr)):
        t, rm, op, A = fr[i]
        if rm != final_room: continue
        for a in A:
            nm, cx, by, v, above = a
            if v and above: out['fails'].append('frame %d (+%d ms): %s drawn ABOVE the black (overlay %.2f) at screen (%d,%d)' % (i, t, nm, op, cx, by))
            if op >= 0.97 or not v: continue
            if nm in ('ryo', 'aoi'):
                if nm not in seen: seen[nm] = (cx, by)
                elif op > 0.02:
                    d = math.hypot(cx - seen[nm][0], by - seen[nm][1])
                    if d > 6: out['fails'].append('frame %d (+%d ms): %s moved %.0f px from where the room was revealed while the black was still lifting (overlay %.2f): stale-spot flash' % (i, t, nm, d, op))
            if nm in prev:
                d2 = math.hypot(cx - prev[nm][0], by - prev[nm][1])
                if d2 > 40: out['fails'].append('frame %d (+%d ms): %s jumped %.0f px between revealed frames' % (i, t, nm, d2))
            prev[nm] = (cx, by)
    if out['hold_ms'] is not None and out['hold_ms'] < 150: out['fails'].insert(0, 'black lifted only %d ms after the room switch (Chained Echoes standard: hold >= 150 ms so the new room is drawn with everyone on their spots first)' % out['hold_ms'])
    if len(out['fails']) > 12: out['fails'] = out['fails'][:12] + ['... %d more' % (len(out['fails']) - 12)]
    return out

class Dummy:
    def __init__(s, cfg): s.cfg = cfg; s.rows = []
    def add(s, *a): s.rows.append(a)

class FlashBuilding(BC.Building):
    def __init__(s, *a, max_doors=99, **k):
        super().__init__(*a, **k); s.flash = []; s.max_doors = max_doors
    async def try_door(s, k, d, fresh=False):
        key = (k, d)
        if (key in s.tried and not fresh) or len(s.flash) >= s.max_doors: return await super().try_door(k, d, fresh)
        if await J(s.pg, "c2Room()") != k: await BC.go_room(s.pg, k)
        await BC.calm(s.pg)
        await J(s.pg, REC)
        res = await super().try_door(k, d, fresh)
        await s.pg.wait_for_timeout(300)
        fr = await J(s.pg, "(function(){var D=window.__DF;D.on=0;return JSON.stringify(D.fr)})()")
        fr = json.loads(fr) if isinstance(fr, str) else (fr or [])
        if res.get('to'):
            j = judge(fr, k); j.update({'from': k, 'door': d, 'to': res.get('to'), 'kind': 'exit' if res.get('to') == 'town' else ('enter' if k == 'town' else 'room')})
            s.flash.append(j); L('FLASH', j['kind'], k, '>', res.get('to'), 'hold %s ms' % j['hold_ms'], 'FAIL %d' % len(j['fails']) if j['fails'] else 'ok')
        return res

async def run_building(p, site, bid, cfg, max_doors):
    errs = []
    srv, b, ctx, pg = await boot_ch2(p, site, errs)
    try:
        await J(pg, X.HOOKS)
        rep = Dummy(cfg); fb = FlashBuilding(pg, rep, errs, '/tmp/df_' + bid, max_doors=max_doors)
        await BC.go_room(pg, 'town', [2560, 3300, 0])
        ts = cfg.get('town_spot')
        if ts:
            at = await J(pg, "(function(id){var s=(INT.c2_town.spots||[]).filter(function(q){return q.id===id})[0];return s&&s.at?s.at:null})('%s')" % ts)
            if at: await BC.go_room(pg, 'town', [at[0], at[1], 0]); await fb.try_door('town', ts)
        await fb.explore()
        return fb.flash, errs
    finally:
        await b.close(); srv.shutdown()

async def rec_one(pg, call, want_room, kind, frm, to):
    await J(pg, REC); await J(pg, call)
    for i in range(60):
        await pg.wait_for_timeout(100)
        if await J(pg, "c2Room()") == want_room and await J(pg, "!W.fading") is True: break
    await pg.wait_for_timeout(700)
    fr = await J(pg, "(function(){var D=window.__DF;D.on=0;return JSON.stringify(D.fr)})()"); fr = json.loads(fr) if isinstance(fr, str) else (fr or [])
    j = judge(fr, frm)
    sw = next((i for i, f in enumerate(fr) if f[1] != (fr[0][1] if fr else None)), 0)
    j['trace'] = [[f[0], f[1], f[2]] + [[a[1], a[2], a[3]] for nm in ('ryo', 'aoi') for a in f[3] if a[0] == nm] for f in fr[max(0, sw - 2):sw + 60]]  # leads' screen feet per frame from the room switch (review / debugging)
    j.update({'from': frm, 'door': call, 'to': await J(pg, "c2Room()"), 'kind': kind}); L('FLASH', kind, frm, '>', j['to'], 'hold %s ms' % j['hold_ms'], 'FAIL %d' % len(j['fails']) if j['fails'] else 'ok')
    return j

async def run_street_doors(p, site, only=None):
    """every building door on the street, ENTER (c2Enter, the street-door path) and EXIT (c2Out, the exit-door path)"""
    errs = []; out = []
    srv, b, ctx, pg = await boot_ch2(p, site, errs)
    try:
        await J(pg, X.HOOKS)
        keys = await J(pg, "JSON.stringify(Object.keys(C2R).filter(function(k){if(k==='town')return false;try{var d=c2DoorOf(k);return !!(d&&d.at)}catch(e){return false}}))")
        keys = json.loads(keys) if isinstance(keys, str) else keys
        if only: keys = [k for k in keys if k in only]
        for k in keys:
            try:
                o = await J(pg, "(function(k){var d=c2DoorOf(k),o=d.out||[d.at[0],d.at[1]+30];return JSON.stringify(o)})('%s')" % k); o = json.loads(o) if isinstance(o, str) else o
                await BC.go_room(pg, 'town', [o[0], o[1], 0]); await J(pg, HUSH)
                out.append(await rec_one(pg, "c2Enter('%s');1" % k, k, 'enter', 'town', k))
                await pg.wait_for_timeout(400); await drain(pg, 6); await J(pg, HUSH)
                if await J(pg, "c2Room()") == k: out.append(await rec_one(pg, "c2Out('%s');1" % k, 'town', 'exit', k, 'town'))
                await drain(pg, 6); await J(pg, HUSH)
            except Exception as e:
                out.append({'from': 'town', 'door': k, 'to': None, 'kind': 'error', 'fails': ['harness error: %r' % (e,)], 'hold_ms': None})
        return out
    finally:
        await b.close(); srv.shutdown()

async def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--building', action='append'); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..')))
    ap.add_argument('--out', default=os.path.join(HERE, 'out', 'door_flash')); ap.add_argument('--max-doors', type=int, default=40); ap.add_argument('--street-doors', default='all', help="'all' (default), 'none', or comma list of C2R keys"); a = ap.parse_args()
    reg = json.load(open(os.path.join(HERE, 'buildings.json'))); ids = a.building if a.building is not None else [k for k in reg if not k.startswith('_')]
    if a.building == ['none']: ids = []
    os.makedirs(a.out, exist_ok=True); allr = {}
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        if a.street_doors != 'none':
            allr['_street_doors'] = await run_street_doors(p, a.site, None if a.street_doors == 'all' else a.street_doors.split(','))
        for bid in ids:
            try: fl, errs = await run_building(p, a.site, bid, reg[bid], a.max_doors)
            except Exception as e: fl, errs = [{'from': '?', 'door': '?', 'to': None, 'fails': ['harness error: %r' % (e,)], 'kind': 'error'}], []
            allr[bid] = fl
    n = sum(len(v) for v in allr.values()); nf = sum(1 for v in allr.values() for j in v if j['fails'])
    holds = [j['hold_ms'] for v in allr.values() for j in v if j.get('hold_ms') is not None]
    summ = {'transitions': n, 'failing': nf, 'min_hold_ms': min(holds) if holds else None, 'verdict': 'FAIL' if nf or not n else 'PASS', 'buildings': allr}
    json.dump(summ, open(os.path.join(a.out, 'door_flash.json'), 'w'), indent=1)
    for bid, v in allr.items():
        for j in v:
            if j['fails']: print('FAIL', bid, j.get('kind'), j.get('from'), '>', j.get('to'), j.get('door'), '|', j['fails'][0])
    print('VERDICT', summ['verdict'], 'transitions', n, 'failing', nf, 'min_hold_ms', summ['min_hold_ms'])
    sys.exit(1 if summ['verdict'] == 'FAIL' else 0)
if __name__ == '__main__':
    asyncio.run(main())
