#!/usr/bin/env python3
"""Enemy territory check (CH2-PLAYTEST-FIX #4, Ernest t4477u: two purple-aura towel carriers in Goda's look stood on the bottom street in
front of Kitsune Udon, which is Nails' home strip on the Nails route).  Rule: the crew / the possessed look on a street is the crew of the boss
who controls THAT spot right now.  Run once per takeover state (the run's boss: Nails / Masa / Goda / Jin); each state is a fresh Chapter 2 boot.
  T1 door strip agrees      every building that follows a street (FFF_ROSTER.IN, e.g. udon -> '@nails') : the street drawn around its town door
                            (FFF_TURFMAP street rect) must have the same controller as the building (no Goda street look outside a Nails shop)
  T2 resident look on spot  every outdoor resident (FFF_ROSTER.OUT) wears the look of the controller of the street rect they actually stand in
  T3 enemy on own ground    every live overworld enemy in town (W.dgF, .foe sprites) belongs to the faction of the controller of the street rect
                            it stands in (id prefix -> faction from chapters.json factions + JOB map below); none on a freed street
  python3 tools/people_check/territory.py [--site DIR] [--runs arc,dep,bat,neo] [--json OUT]"""
import argparse, asyncio, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, '..', 'scene_check'))
CH = json.load(open(os.path.join(HERE, 'chapters.json')))['2']
JOB = {'c2_bath_attendant': 'goda', 'c2_card_sharp': 'jin', 'c2_toll_lookout': 'nails'}
RUNS = {'arc': 'nails', 'dep': 'masa', 'bat': 'goda', 'neo': 'jin'}

def faction_of(eid):
    for k, b in JOB.items():
        if eid.startswith(k): return b
    for b, f in CH['factions'].items():
        if eid.startswith(f['enemy']) or any(eid.startswith(v) for v in f.get('variants', [])): return b
    return None

PROBE = r"""JSON.stringify((function(){var RS=FFF_ROSTER,ST=FFF_TURFMAP.streets||{},o={door:[],res:[],foe:[]};
function stAt(x,y){var r=null;Object.keys(ST).forEach(function(k){var q=ST[k].r;if(q&&x>=q[0]&&x<=q[2]&&y>=q[1]&&y<=q[3]&&!r)r=k});return r}
Object.keys(RS.IN||{}).forEach(function(k){var d=null;try{d=c2DoorOf(k)}catch(e){}if(!d||!d.at)return;var st=stAt(d.at[0],d.at[1]+20);o.door.push({b:k,follows:RS.IN[k],bown:RS.ownerIn(k),st:st,sown:st?RS.owner(st):'-'})});
Object.keys(RS.OUT).forEach(function(k){RS.OUT[k].forEach(function(p){if(p.terr||p.own)return;var s=RS.sp[p.who];if(!s||!s.el||!s.el.isConnected)return;if(RS.exempt&&RS.exempt(p.who))return;var st=stAt(s.x,s.y)||k;o.res.push({who:p.who,home:k,st:st,look:s.rostO||null,want:RS.owner(st)})})});
var seen=[];(W.dgF||[]).forEach(function(f){try{if(f.s&&f.s.el&&f.s.el.isConnected&&!f.downed){seen.push(f.s);var st=stAt(f.s.x,f.s.y);o.foe.push({id:f.id,key:f.key,x:Math.round(f.s.x),y:Math.round(f.s.y),st:st,own:st?RS.owner(st):'-'})}}catch(e){}});
(W.ints||[]).forEach(function(s){try{if(!s||!s.el||!s.el.isConnected||seen.indexOf(s)>=0||!s.el.classList.contains('foe'))return;var id=s.el.dataset.npc||s.el.dataset.who||s.id||'?';var st=stAt(s.x,s.y);o.foe.push({id:id,key:'sprite',x:Math.round(s.x),y:Math.round(s.y),st:st,own:st?RS.owner(st):'-'})}catch(e){}});
o.room=c2Room();o.run=c2S().e.run_fac;return o})())"""

async def run_state(p, site, run, add):
    import sclib
    errs = []; srv, b, ctx, pg = await sclib.boot_ch2(p, site, errs)
    try:
        J = lambda s: sclib.ev(pg, s)
        await pg.wait_for_timeout(2500)
        await J("(function(r){var S=c2S();S.e.run_fac=r;try{if(typeof c2Save==='function')c2Save()}catch(e){}try{FFF_ROSTER.redress(null,true)}catch(e){}try{FFF_TERR.sync()}catch(e){}return 1})(%s)" % json.dumps(run))
        await pg.wait_for_timeout(1500)
        r = await J(PROBE); r = json.loads(r) if isinstance(r, str) else r
        tag = 'run=%s (%s)' % (run, RUNS[run])
        bad = [d for d in r['door'] if d['st'] and d['sown'] != d['bown']]
        add('T1 door strip agrees with the building', 'FAIL' if bad else 'PASS', {'state': tag, 'checked': len(r['door']), 'bad': bad})
        bad = [q for q in r['res'] if q['look'] != q['want']]
        add('T2 resident look follows the controller of the spot', 'FAIL' if bad else 'PASS', {'state': tag, 'checked': len(r['res']), 'bad': bad[:10]})
        bad = []
        for f in r['foe']:
            fac = faction_of(f['id'])
            if fac is None or f['st'] is None: continue
            if f['own'] != fac: bad.append(dict(f, faction=fac))
        add('T3 overworld enemy on its own boss\'s ground', 'FAIL' if bad else 'PASS', {'state': tag, 'checked': len(r['foe']), 'bad': bad[:10]})
    finally:
        await b.close(); srv.shutdown()

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--runs', default='arc,dep,bat,neo'); ap.add_argument('--json')
    a = ap.parse_args(); rows = []
    def add(name, st, info): rows.append(dict(check=name, status=st, info=info)); print(st, name, json.dumps(info, ensure_ascii=False)[:600], flush=True)
    async def go():
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            for run in a.runs.split(','): await run_state(p, a.site, run, add)
    asyncio.run(go())
    nf = sum(1 for r in rows if r['status'] == 'FAIL'); print('VERDICT', 'FAIL' if nf else 'PASS', 'rows', len(rows), 'fails', nf)
    if a.json: json.dump(rows, open(a.json, 'w'), indent=1)
    sys.exit(1 if nf else 0)

if __name__ == '__main__': main()
