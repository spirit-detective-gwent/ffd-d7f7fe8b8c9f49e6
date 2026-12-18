#!/usr/bin/env python3
"""Corruption agreement check (CH2-PLAYTEST-FIX #7, Ernest t4477u: purple Riders on streets the Riders still hold called themselves Nails' crew, and the
Bosozoku Raider outside MINATO-SO showed a normal portrait).  Extends people_check C3 (crew follows the controller) and C1 (possessed portrait).
Rule: for every crew man in Chapter 2, his overworld look, crew/faction, name/speaker, act sheet and possessed portrait all come from ONE boss: whoever
controls the spot he stands on.  Riders: Masa's orange look (c2_bosoD, 'Depot Dock Hand') on Masa's ground and anywhere not held by Nails; Nails' purple
possessed look (c2_boso) only on ground Nails holds.
  K1 look follows the controller   a Rider made on each street (and in each Masa / Nails building) wears the controller's look         FAIL
  K2 name + sheets follow the look NM[look] is that look's name; his sheet / bw use the look's own art (no cross-crew sheet)           FAIL
  K3 live crew agreement           every live Rider sprite in town after the street spawners ran: look vs the controller of his spot    FAIL
  K4 possessed portrait            a possessed (purple) look needs a possessed bust (empty glow, no irises). c2boso has no possessed
                                   bust in portraits/ yet: reported WARN (art to paint), not silently passed                              WARN
Run once per takeover state (the run's boss).  /workspace/pwenv/bin/python3 tools/people_check/corruption_check.py [--site DIR] [--runs arc,dep] [--json OUT]"""
import argparse, asyncio, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'scene_check'))
WANT = {'nails': 'c2_boso'}; DEFAULT = 'c2_bosoD'

PROBE = r"""JSON.stringify((function(){var ST=FFF_TURFMAP.streets,RS=FFF_ROSTER,o={k1:[],k3:[],names:{},poss:{}};
function own(k){try{return RS.owner(k)}catch(e){return null}}
Object.keys(ST).forEach(function(k){var q=ST[k].r;if(!q)return;var x=(q[0]+q[2])/2,y=(q[1]+q[3])/2;root.FFF_LOOK_AT=[x,y];var ox=W.ryo.x,oy=W.ryo.y;W.ryo.x=x;W.ryo.y=y;var s=null;try{s=sprite('c2_boso_map',false)}catch(e){}W.ryo.x=ox;W.ryo.y=oy;root.FFF_LOOK_AT=null;
 if(!s){o.k1.push({st:k,own:own(k),look:'(no sprite)'});return}o.k1.push({st:k,own:own(k),look:s.gv||'c2_boso',sheet:String(s.sheet||''),bw:String(s.bw||'')});try{s.el.remove()}catch(e){}});
function stAt(x,y){for(var k in ST){var q=ST[k].r;if(q&&x>=q[0]&&x<=q[2]&&y>=q[1]&&y<=q[3])return k}return null}
document.querySelectorAll('#world .wsp').forEach(function(e){});
(W.dgF||[]).forEach(function(f){var s=f.s;if(!s||!s.el||!s.el.isConnected||!s.gGrp||s.gGrp!=='c2_boso')return;var st=stAt(s.x,s.y);o.k3.push({id:f.id,look:s.gv,st:st,own:st?own(st):null,x:Math.round(s.x),y:Math.round(s.y)})});
['c2_boso','c2_bosoD'].forEach(function(v){o.names[v]=NM[v];o.poss[v]=ptPaintUrl(v,'possessed')+' | neutral='+ptPaintUrl(v,'neutral')});
o.run=c2S().e.run_fac;return o})())"""

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--runs', default='arc,dep'); ap.add_argument('--json')
    a = ap.parse_args(); rows = []
    def add(n, st, info): rows.append(dict(check=n, status=st, info=info)); print(st, n, json.dumps(info, ensure_ascii=False)[:700], flush=True)
    async def go():
        import sclib
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            for run in a.runs.split(','):
                errs = []; srv, b, ctx, pg = await sclib.boot_ch2(p, a.site, errs)
                try:
                    J = lambda s: sclib.J(pg, s); await pg.wait_for_timeout(2500)
                    await J("(function(r){var S=c2S();S.e.run_fac=r;try{FFF_ROSTER.redress(null,true)}catch(e){}try{FFF_TERR.sync()}catch(e){}return 1})(%s)" % json.dumps(run))
                    # walk the camera along the Riders' strip so the street spawners make live men (K3)
                    for xy in ([4560, 3400], [4000, 3360], [3500, 3360], [4900, 3300]):
                        await J("(function(x,y){W.ryo.x=x;W.ryo.y=y;place(W.ryo,0);camera(true);return 1})(%d,%d)" % tuple(xy)); await pg.wait_for_timeout(2500)
                    r = await J(PROBE)
                    tag = 'run=' + run
                    bad = [q for q in r['k1'] if q['look'] != WANT.get(q['own'], DEFAULT)]
                    add('K1 Rider look follows the controller of the street', 'FAIL' if bad else 'PASS', {'state': tag, 'checked': len(r['k1']), 'bad': bad[:8]})
                    bad = [q for q in r['k1'] if q['look'] == 'c2_bosoD' and ('c2_boso_' in q['sheet'] and 'c2_bosoD' not in q['sheet'])]
                    nm = r['names']; badn = [] if (nm.get('c2_bosoD') and nm.get('c2_boso') and nm['c2_bosoD'] != nm['c2_boso']) else ['look names collapse: %s' % nm]
                    add('K2 name + sheets follow the look', 'FAIL' if bad or badn else 'PASS', {'state': tag, 'names': nm, 'bad': (bad + badn)[:6]})
                    bad = [q for q in r['k3'] if q['st'] and q['look'] != WANT.get(q['own'], DEFAULT)]
                    add('K3 live Riders agree with their ground', 'FAIL' if bad else ('PASS' if r['k3'] else 'SKIP'), {'state': tag, 'live': len(r['k3']), 'bad': bad[:8]})
                    pu = r['poss'].get('c2_boso', ''); has = 'possessed' in pu.split('|')[0]
                    add('K4 possessed look has a possessed bust', 'PASS' if has else 'WARN', {'state': tag, 'c2_boso': pu, 'note': '' if has else 'no possessed c2boso bust in portraits/: purple (Nails-held) Riders still show the regular bust; needs painting'})
                finally:
                    await b.close(); srv.shutdown()
    asyncio.run(go())
    nf = sum(1 for r in rows if r['status'] == 'FAIL'); print('VERDICT', 'FAIL' if nf else 'PASS', 'rows', len(rows), 'fails', nf, 'warns', sum(1 for r in rows if r['status'] == 'WARN'))
    if a.json: json.dump(rows, open(a.json, 'w'), indent=1, ensure_ascii=False)
    sys.exit(1 if nf else 0)

if __name__ == '__main__': main()
