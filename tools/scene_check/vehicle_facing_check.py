#!/usr/bin/env python3
"""VEH_FACE: permanent vehicle heading-vs-facing guardrail (Erik t2702u, Gwent Game 7875774840, Dec 19, 2026).

Rule: any scripted vehicle ride whose travel vector is predominantly vertical (|dy| > |dx|) must use a declared
rear-view (north / away, dy < 0) or front-view (south / toward, dy > 0) vehicle+rider asset, never a side-view
sprite. Side-view (world/props/bike_rider.webp) is strictly east/west (|dx| >= |dy|).

What it checks in index.html:
  1. The declared view registry  var VEH_VIEWS = { side: [...], rear: [...], front: [...] }  exists; every declared
     file exists on disk and is non-empty; no rear/front list contains a side-view file (bike_rider.webp).
  2. vehView(dx, dy) implements the rule (north -> rear, south -> front, east/west -> side), run on probe vectors in node.
  3. mkBike(..., view) draws the rear frames (rearBikeHtml) for view 'rear' and tags data-veh-view.
  4. Every scripted rider ride (scoutGo / scoutCinematic, every street-engine copy) passes a view chosen by
     vehRideView(...) from its own travel vector; a ride that hard-codes a view or omits it fails.
  5. Every street that posts a bike scout: the ride vector from the parked bike to the first scoutPath point decides
     the required view; that view must be declared with at least one existing asset.
  6. Without --static-only: plays the Minato-so alley scout cinematic in headless Chromium and reads
     data-veh-view / the image on the riding bike.

  python3 tools/scene_check/vehicle_facing_check.py [--site DIR] [--static-only]
  python3 tools/scene_check/vehicle_facing_check.py --self-test
"""
import argparse, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SIDE_FILES = ('bike_rider.webp',)


def required_view(dx, dy):
    if abs(dy) > abs(dx):
        return 'rear' if dy < 0 else 'front'
    return 'side'


def parse_views(html):
    m = re.search(r'var VEH_VIEWS\s*=\s*(\{.*?\});', html, re.S)
    if not m:
        return None
    txt = re.sub(r"(\w+)\s*:", r'"\1":', m.group(1)).replace("'", '"')
    try:
        return json.loads(txt)
    except Exception:
        return None


def js_func(html, name, start=0):
    i = html.find('function ' + name + '(', start)
    if i < 0:
        return None, -1
    j = html.find('{', i)
    depth = 0
    for k in range(j, len(html)):
        c = html[k]
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
            if depth == 0:
                return html[i:k + 1], i
    return None, i


def all_funcs(html, name):
    out, pos = [], 0
    while True:
        f, i = js_func(html, name, pos)
        if f is None:
            break
        out.append((i, f))
        pos = i + len(f)
    return out


def line_of(html, idx):
    return html.count('\n', 0, idx) + 1


def run_vehview(fn_src, probes):
    js = fn_src + '\nconst P=%s;console.log(JSON.stringify(P.map(p=>vehView(p[0],p[1]))));' % json.dumps(probes)
    r = subprocess.run(['node', '-e', js], capture_output=True, text=True, timeout=30)
    if r.returncode:
        return None
    return json.loads(r.stdout)


def split_args(s):
    args, depth, cur, q = [], 0, '', None
    for c in s:
        if q:
            cur += c
            if c == q:
                q = None
            continue
        if c in '"\'':
            q = c; cur += c; continue
        if c in '([{':
            depth += 1
        elif c in ')]}':
            depth -= 1
        if c == ',' and depth == 0:
            args.append(cur.strip()); cur = ''
        else:
            cur += c
    if cur.strip():
        args.append(cur.strip())
    return args


def calls(src, name):
    out = []
    for m in re.finditer(r'\b' + name + r'\(', src):
        j = m.end(); depth = 1; k = j
        while k < len(src) and depth:
            if src[k] == '(':
                depth += 1
            elif src[k] == ')':
                depth -= 1
            k += 1
        out.append((m.start(), split_args(src[j:k - 1])))
    return out


def streets_with_scouts(html):
    keys = [(m.start(), m.group(1)) for m in re.finditer(r"\bkey: '(\w+)', rid:", html)]
    res = []
    for m in re.finditer(r"scout: 1, bike: \[(-?[\d.]+), (-?[\d.]+)\]", html):
        prev = [k for k in keys if k[0] < m.start()]
        key = prev[-1][1] if prev else '?'
        nxt = [k[0] for k in keys if k[0] > m.start()]
        end = nxt[0] if nxt else len(html)
        seg = html[m.start():end]
        pm = re.search(r"scoutPath: \[((?:\[[^\]]*\]\s*,?\s*)+)\]", seg)
        pts = None
        if pm:
            pts = [[float(a), float(b)] for a, b in re.findall(r"\[(-?[\d.]+), (-?[\d.]+)\]", pm.group(1))]
        res.append((line_of(html, m.start()), key, [float(m.group(1)), float(m.group(2))], pts))
    return res


def default_path(html):
    m = re.search(r"STREET\.scoutPath \|\| (\[\[[^\]]*\]\s*,\s*\[[^\]]*\]\])", html)
    if not m:
        return None
    return [[float(a), float(b)] for a, b in re.findall(r"\[(-?[\d.]+), (-?[\d.]+)\]", m.group(1))]


def check(html, site):
    P, F = [], []
    def ok(msg): P.append(msg)
    def bad(msg): F.append(msg)

    views = parse_views(html)
    if not views:
        bad('registry: var VEH_VIEWS = { side, rear, front } not found in index.html')
        views = {}
    else:
        ok('registry: VEH_VIEWS declared: ' + json.dumps(views))
    for v in ('side', 'rear', 'front'):
        for f in views.get(v, []) or []:
            p = os.path.join(site, f)
            if os.path.isfile(p) and os.path.getsize(p) > 0:
                ok('asset: %s view %s exists (%d bytes)' % (v, f, os.path.getsize(p)))
            else:
                bad('asset: %s view %s missing or empty on disk' % (v, f))
    for v in ('rear', 'front'):
        for f in views.get(v, []) or []:
            if any(s in f for s in SIDE_FILES):
                bad('registry: %s view lists the side-view sprite %s' % (v, f))
    for f in views.get('side', []) or []:
        if 'bike_scout_rear' in f or 'front' in f:
            bad('registry: side view lists a rear/front asset %s' % f)

    fn, _ = js_func(html, 'vehView')
    probes = [[0, -100], [2, -128], [0, 100], [-3, 90], [76, -12], [-80, 10], [50, 50], [50, -50], [-40, 40]]
    if not fn:
        bad('vehView(dx, dy) not found')
    else:
        got = run_vehview(fn, probes)
        exp = [required_view(*p) for p in probes]
        if got == exp:
            ok('vehView: north->rear, south->front, east/west->side on %d probe vectors' % len(probes))
        else:
            bad('vehView: wrong facing. probes %s -> %s, required %s' % (probes, got, exp))

    mk = all_funcs(html, 'mkBike')
    if not mk:
        bad('mkBike not found')
    for i, f in mk:
        ln = line_of(html, i)
        if "view === 'rear'" in f and 'rearBikeHtml' in f and "data-veh-view" in f:
            ok('mkBike L%d: rear view draws the declared rear frames and tags data-veh-view' % ln)
        else:
            bad('mkBike L%d: does not draw the declared rear-view frames for view rear' % ln)

    rides = 0
    for fname in ('scoutGo', 'scoutCinematic'):
        for i, f in all_funcs(html, fname):
            ln = line_of(html, i)
            rider_calls = [(p, a) for p, a in calls(f, 'mkBike') if len(a) >= 3 and a[2].strip() == '1']
            if not rider_calls:
                bad('%s L%d: no rider bike created?' % (fname, ln))
            for p, a in rider_calls:
                rides += 1
                view = a[3] if len(a) >= 4 else None
                if view is None:
                    bad('%s L%d: rider ride creates the bike with no view (defaults to side-view bike_rider.webp)' % (fname, ln))
                    continue
                derived = 'vehRideView(' in view
                if not derived and re.fullmatch(r'[A-Za-z_$][\w$]*', view):
                    derived = re.search(r'\b' + re.escape(view) + r"\s*=\s*vehRideView\(", f) is not None
                if derived:
                    ok('%s L%d: ride view chosen by vehRideView from the travel vector' % (fname, ln))
                else:
                    bad('%s L%d: ride view %r is not chosen from the travel vector by vehRideView' % (fname, ln, view))
            if 'bike_rider' in f:
                bad('%s L%d: ride references the side-view sprite bike_rider directly' % (fname, ln))
    if rides == 0:
        bad('no scripted rider rides found')

    vr = all_funcs(html, 'vehRideView')
    if len(vr) < 3:
        bad('vehRideView defined in %d engine copies (expected 3)' % len(vr))
    for i, f in vr:
        if 'vehView(dx, dy)' in f:
            ok('vehRideView L%d: delegates to FFF_PROPS.vehView' % line_of(html, i))
        else:
            bad('vehRideView L%d: does not delegate to vehView' % line_of(html, i))

    dp = default_path(html)
    scouts = streets_with_scouts(html)
    if not scouts:
        bad('no bike scout stations found')
    for ln, key, bike, pts in scouts:
        path = pts or dp
        if not path:
            bad('street %s L%d: no scoutPath and no default path' % (key, ln)); continue
        dx, dy = path[0][0] - bike[0], path[0][1] - bike[1]
        req = required_view(dx, dy)
        heading = 'north/away' if req == 'rear' else 'south/toward' if req == 'front' else 'east/west'
        assets = views.get(req, []) or []
        if not assets:
            bad('street %s L%d: ride vector (%.0f, %.0f) is %s and needs a declared %s-view asset, none declared' % (key, ln, dx, dy, heading, req))
            continue
        if req in ('rear', 'front') and any(any(s in a for s in SIDE_FILES) for a in assets):
            bad('street %s L%d: vertical ride would use the side-view sprite' % (key, ln)); continue
        missing = [a for a in assets if not (os.path.isfile(os.path.join(site, a)) and os.path.getsize(os.path.join(site, a)) > 0)]
        if missing:
            bad('street %s L%d: %s-view asset(s) missing: %s' % (key, ln, req, missing)); continue
        ok('street %s L%d: ride vector (%.0f, %.0f) %s -> %s view %s' % (key, ln, dx, dy, heading, req, assets))
    return P, F


async def live(site):
    sys.path.insert(0, HERE)
    from setups import minato_scout, J, NEXT, INB
    from playwright.async_api import async_playwright
    P, F, errs = [], [], []
    READ = "(function(){return [].slice.call(document.querySelectorAll('.wsbike')).map(function(e){var im=e.querySelector('img');return {view:e.getAttribute('data-veh-view'),src:im?im.getAttribute('src'):null,frame:im?im.getAttribute('data-veh-frame'):null, cls:e.className}})})()"
    async with async_playwright() as p:
        srv, b, ctx, pg, start = await minato_scout(p, site, errs, {})
        await start()
        seen = []
        for k in range(300):
            await pg.wait_for_timeout(60)
            riding = [x for x in await J(pg, READ) if 'go' in (x['cls'] or '')]
            seen += riding
            if await J(pg, "!!W.dlg") or await J(pg, INB):
                c = await pg.evaluate(NEXT)
                if c:
                    await pg.touchscreen.tap(c[0], c[1])
            if seen and not riding and k > 20:
                break
        views = sorted(set(x['view'] for x in seen))
        srcs = sorted(set((x['src'] or '').split('?')[0] for x in seen))
        frames = sorted(set(x['frame'] for x in seen if x['frame'] is not None))
        if seen and views == ['rear'] and all('bike_scout_rear_' in s for s in srcs):
            P.append('live Minato-so alley: north ride uses rear view, frames %s, %s' % (frames, srcs))
        else:
            F.append('live Minato-so alley: riding bike views %s srcs %s' % (views, srcs))
        if not {'0', '1', '2', '3'} <= set(frames):
            F.append('live Minato-so alley: rear frames seen %s (expected mount 0 + ride 1,2,3)' % frames)
        else:
            P.append('live Minato-so alley: mount_rear (0) then ride_away_1/2/3 all shown')
        await b.close()
    if errs:
        F.append('live console/page errors: %s' % errs[:5])
    else:
        P.append('live: 0 console errors / 0 uncaught page errors')
    return P, F


def self_test(site):
    html = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    results = []
    _, base_f = check(html, site)
    results.append(('baseline passes', not base_f, base_f))

    def case(name, mut, sub):
        h2 = mut(html)
        if h2 == html:
            results.append((name, False, ['mutation did not change the file']))
            return
        _, f = check(h2, site)
        results.append((name, any(sub in x for x in f), f))

    case('negative: cinematic ride hard-codes the side view',
         lambda h: h.replace("var b = mkBike(bx, by, 1, rideView);", "var b = mkBike(bx, by, 1, 'side');"),
         'not chosen from the travel vector')
    case('negative: scoutGo ride omits the view (side-view default, bike_rider.webp)',
         lambda h: re.sub(r"(var b = mkBike\(r8\.p\.bike \? r8\.p\.bike\[0\] : r8\.s\.x, r8\.p\.bike \? r8\.p\.bike\[1\] : r8\.s\.y, 1), vehRideView\(.*?\)\);", r"\1);", h),
         'no view')
    case('negative: vehView swaps front/rear',
         lambda h: h.replace("(dy < 0 ? 'rear' : 'front')", "(dy < 0 ? 'front' : 'rear')"),
         'vehView: wrong facing')
    case('negative: rear view declared as the side-view bike_rider.webp',
         lambda h: re.sub(r"rear: \[[^\]]*\]", "rear: ['world/props/bike_rider.webp']", h),
         'side-view sprite')
    case('negative: declared rear asset missing on disk',
         lambda h: h.replace("'world/props/bike_scout_rear_2.webp'", "'world/props/bike_scout_rear_2_missing.webp'"),
         'missing')
    case('negative: vehView always returns side (vertical rides get side view)',
         lambda h: re.sub(r"function vehView\(dx, dy\) \{[^}]*\}", "function vehView(dx, dy) { return 'side'; }", h),
         'vehView: wrong facing')
    case('negative: south/toward ride with no front-view asset declared',
         lambda h: h.replace("scoutPath: [[444, 190], [444, -90]]", "scoutPath: [[444, 690], [444, 990]]"),
         'front-view asset')
    case('negative: mkBike never draws the rear frames',
         lambda h: h.replace("var rear = view === 'rear' &&", "var rear = false &&"),
         'does not draw the declared rear-view frames')
    n_ok = 0
    for name, okk, detail in results:
        print(('PASS ' if okk else 'FAIL ') + 'self-test: ' + name)
        if not okk:
            for d in detail[:6]:
                print('     ', d)
        n_ok += okk
    print('SELF-TEST SUMMARY PASS=%d FAIL=%d' % (n_ok, len(results) - n_ok))
    return len(results) - n_ok


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=ROOT)
    ap.add_argument('--static-only', action='store_true')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        sys.exit(1 if self_test(a.site) else 0)
    html = open(os.path.join(a.site, 'index.html'), encoding='utf-8').read()
    P, F = check(html, a.site)
    if not a.static_only:
        import asyncio
        lp, lf = asyncio.run(live(a.site))
        P += lp; F += lf
    for x in P:
        print('PASS', x)
    for x in F:
        print('FAIL', x)
    print('SUMMARY PASS=%d FAIL=%d' % (len(P), len(F)))
    print('VERDICT', 'FAIL' if F else 'PASS')
    sys.exit(1 if F else 0)


if __name__ == '__main__':
    main()
