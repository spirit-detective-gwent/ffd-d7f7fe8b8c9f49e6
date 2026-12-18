#!/usr/bin/env python3
"""Stale sprite rule (CH2-PLAYTEST-FIX #8, Ernest t4477u: Genji's move-upgrade sparring scene still showed his OLD sprite).
A character whose art was redrawn has a <name>2_* set in world/ (e.g. kurogane2_idle.webp). In a live Chapter 2 page (after a Ch2 room pop, the
point where the game swaps to the redraw) every IMG key <name>_<sheet> must point at the redraw, never at an old world/<name>_<sheet> file, unless the
key is on the explicit ALLOW list below (with its reason). Chapter 1 keeps its own art by design and is not checked.
  /workspace/pwenv/bin/python3 tools/sprite_check/stale_sprite.py [--site DIR] [--json OUT]"""
import argparse, asyncio, glob, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'scene_check'))
ALLOW = {}  # 'key': 'reason (who approved)'

def redrawn(site):
    out = []
    for f in glob.glob(os.path.join(site, 'world', '*2_idle.webp')):
        n = os.path.basename(f)[:-len('2_idle.webp')]
        if n and glob.glob(os.path.join(site, 'world', n + '_*.webp')): out.append(n)
    return sorted(set(out))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--json'); a = ap.parse_args()
    names = redrawn(a.site); rows = []
    async def go():
        import sclib, setups
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            errs = []; srv, b, ctx, pg = await sclib.boot_ch2(p, a.site, errs)
            try:
                await setups.settle(pg)
                await sclib.ev(pg, "(function(){var D=INT[C2R.gym];c2Go('gym',D['in']);return 1})()"); await pg.wait_for_timeout(3500); await setups.settle(pg)
                img = await sclib.ev(pg, "JSON.stringify((function(){var o={};Object.keys(IMG).forEach(function(k){if(typeof IMG[k]==='string')o[k]=IMG[k]});return {img:o,nm:Object.keys(NM)}})())")
                return json.loads(img) if isinstance(img, str) else img
            finally:
                await b.close(); srv.shutdown()
    got = asyncio.run(go()); img = got['img']
    names = [n for n in names if (n + '2') not in got['nm']]  # <name>2 with its own NM entry is a different person (npc_fence2 = Fence Moku), not a redraw
    for n in names:
        bad = []
        for k, v in sorted(img.items()):
            if not k.startswith(n + '_') or k in ALLOW: continue
            if re.search(r'(^|/)world/%s_' % re.escape(n), v): bad.append({'key': k, 'url': v})
        st = 'FAIL' if bad else 'PASS'; rows.append({'name': n, 'status': st, 'old_refs': bad})
        print(st, 'stale_sprite/' + n, json.dumps(bad)[:400])
    nf = sum(1 for r in rows if r['status'] == 'FAIL'); print('VERDICT', 'FAIL' if nf else 'PASS', 'names', len(rows), 'fails', nf, '(redrawn sets:', ','.join(names) + ')')
    if a.json: json.dump(rows, open(a.json, 'w'), indent=1)
    sys.exit(1 if nf else 0)

if __name__ == '__main__': main()
