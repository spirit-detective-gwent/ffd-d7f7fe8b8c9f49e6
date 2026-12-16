#!/usr/bin/env python3
"""Prop readability checks (BUILDING_STANDARD section 20, Erik Dec 14, 2026).
A prop must read as the real object. Declared in buildings.json -> <building>.props:
  {"id","room","bbox":[x,y,w,h] | "items":[[x,y],...] + "size":[w,h],
   "is":"banded yen bundle","reads_as":["paper band","note edges","yen mark"],
   "key":true (story / interactable / stakes prop), "cash":true, "group":"counter_cash",
   "sits_on":["counter"] (this prop rests on / is inside those), "abuts":["safe"] (partly overlaps side by side),
   "floor":true (rugs, mats: ignored by overlap checks), "labels":["TELLER"], "dom":true (a live DOM prop, not in the room painter: checked from a screenshot)}
Checks (all pixel checks paint the room's own painter FFF_S2P.p6[room] to an offscreen canvas and read the prop's bbox):
  props/identified     every prop has is + reads_as (>= 2 features): FAIL for key props, WARN for the rest
  props/not_flat_box   a bbox that is one flat colour with no inner detail (few distinct colours or low luminance variance) FAILS
  props/neat_stacking  items of one group share size and rotation, sit on one row/column grid with even spacing
  props/no_perching    a prop whose bbox overlaps another (not floor, not sits_on / abuts) FAILS
  props/locale         cash props must not read dollar-green; no $ / dollar / USD in painter text or labels
  props/hero_closeup   key props: a 3x crop saved to review/props/<building>_<prop>.png (review it unlabeled: name-it)
Standalone:  python3 tools/building_check/props.py --building casino_back [--site DIR] [--extra FILE.json] [--no-shots]"""
import argparse, asyncio, base64, json, math, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
FLAT_DISTINCT, FLAT_STD, FLAT_TOP, FLAT_CELLS, DOLLAR_MARGIN, PERCH_MIN_PX = 3, 8.0, 0.78, 0.55, 6, 8

JS = r"""(function(room, list){var PP=FFF_S2P.p6,sz=PP[room+'_size']||[900,900];var c=document.createElement('canvas');c.width=sz[0];c.height=sz[1];var g=c.getContext('2d');PP[room](g,{});
return JSON.stringify(list.map(function(p){var b=p.bbox,x=b[0],y=b[1],w=b[2],h=b[3];var D=g.getImageData(x,y,w,h).data;
function skipped(px,py){for(var s=0;s<p.skip.length;s++){var r=p.skip[s];if(px>=r[0]&&px<r[0]+r[2]&&py>=r[1]&&py<r[1]+r[3])return true}return false}
var BORDER=3,cnt={},n=0,sr=0,sg=0,sb=0,s1=0,s2=0,yy,xx;
for(yy=BORDER;yy<h-BORDER;yy++)for(xx=BORDER;xx<w-BORDER;xx++){if(skipped(x+xx,y+yy))continue;var i=(yy*w+xx)*4,r=D[i],gg=D[i+1],bb=D[i+2];var k=((r>>5)<<6)|((gg>>5)<<3)|(bb>>5);cnt[k]=(cnt[k]||0)+1;var l=.3*r+.59*gg+.11*bb;s1+=l;s2+=l*l;sr+=r;sg+=gg;sb+=bb;n++}
n=Math.max(n,1);var distinct=0,top=0;Object.keys(cnt).forEach(function(k){if(cnt[k]/n>0.012)distinct++;if(cnt[k]/n>top)top=cnt[k]/n});var std=Math.sqrt(Math.max(0,s2/n-(s1/n)*(s1/n)));
var CS=10,cells=0,flatc=0;for(var cy=BORDER;cy+CS<=h-BORDER;cy+=CS)for(var cx=BORDER;cx+CS<=w-BORDER;cx+=CS){var mn=999,mx=-1,sk=false;for(var iy=0;iy<CS&&!sk;iy++)for(var ix=0;ix<CS;ix++){if(skipped(x+cx+ix,y+cy+iy)){sk=true;break}var j=((cy+iy)*w+cx+ix)*4,L=.3*D[j]+.59*D[j+1]+.11*D[j+2];if(L<mn)mn=L;if(L>mx)mx=L}if(sk)continue;cells++;if(mx-mn<9)flatc++}
var cb=p.crop,o=document.createElement('canvas');o.width=cb[2]*3;o.height=cb[3]*3;var og=o.getContext('2d');og.imageSmoothingEnabled=false;og.drawImage(c,cb[0],cb[1],cb[2],cb[3],0,0,cb[2]*3,cb[3]*3);
return {id:p.id,distinct:distinct,top:Math.round(top*100)/100,flatcells:cells?Math.round(flatc/cells*100)/100:0,cells:cells,std:Math.round(std*10)/10,mean:[Math.round(sr/n),Math.round(sg/n),Math.round(sb/n)],png:p.shot?o.toDataURL('image/png'):''}}))})"""

def expand(props):
    out = []
    for p in props:
        if 'items' in p:
            w, h = p['size']
            for i, (x, y) in enumerate(p['items']):
                q = {k: v for k, v in p.items() if k not in ('items', 'size')}; q['id'] = '%s_%d' % (p['id'], i); q['bbox'] = [x, y, w, h]; q.setdefault('group', p['id']); out.append(q)
        else: out.append(dict(p))
    return out

def overlap(a, b):
    ox = min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0]); oy = min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1])
    return ox * oy if ox > 0 and oy > 0 else 0

def static_checks(props, add, painter_text):
    for p in props:
        ident = bool(p.get('is')) and len(p.get('reads_as') or []) >= 2
        if not ident: add('identified', 'FAIL' if p.get('key') else 'WARN', {'prop': p['id'], 'room': p['room'], 'missing': 'is + reads_as (2-3 recognizable features)'}, p['room'])
    if all(bool(p.get('is')) and len(p.get('reads_as') or []) >= 2 for p in props): add('identified', 'PASS', {'props': len(props)}, '')
    groups = {}
    for p in props:
        if p.get('group'): groups.setdefault((p['room'], p['group']), []).append(p)
    for (room, gname), L in groups.items():
        bad = []
        sizes = set((q['bbox'][2], q['bbox'][3]) for q in L); rots = set(q.get('rot', 0) for q in L)
        if len(sizes) > 1: bad.append('sizes differ %s' % sorted(sizes))
        if len(rots) > 1: bad.append('rotation differs %s' % sorted(rots))
        xs = sorted(set(q['bbox'][0] for q in L)); ys = sorted(set(q['bbox'][1] for q in L))
        rowy = {}
        for q in L: rowy.setdefault(q['bbox'][1], []).append(q['bbox'][0])
        # items in one row must share y; rows must share the same x columns; spacing must be even
        ycl = sorted(rowy)
        if len(L) > 1:
            tol = 1
            clusters = []
            for y in ycl:
                if clusters and abs(y - clusters[-1][-1]) <= tol: clusters[-1].append(y)
                else: clusters.append([y])
            if any(max(c) - min(c) > 0 for c in clusters): bad.append('uneven row heights %s' % ycl)
            for y, xl in rowy.items():
                xl = sorted(xl)
                gaps = [xl[i + 1] - xl[i] for i in range(len(xl) - 1)]
                if gaps and max(gaps) - min(gaps) > 1: bad.append('uneven spacing in row y=%s: %s' % (y, gaps))
            if len(rowy) > 1:
                cols = [tuple(sorted(v)) for v in rowy.values()]
                if len(set(cols)) > 1: bad.append('rows do not share columns')
        add('neat_stacking', 'FAIL' if bad else 'PASS', {'room': room, 'group': gname, 'n': len(L), 'problems': bad}, room)
    perched = []
    for room in set(p['room'] for p in props):
        L = [p for p in props if p['room'] == room and not p.get('floor')]
        for i, a in enumerate(L):
            for b in L[i + 1:]:
                ov = overlap(a['bbox'], b['bbox'])
                if ov < PERCH_MIN_PX: continue
                ok = (b['id'] in (a.get('sits_on') or []) or a['id'] in (b.get('sits_on') or []) or b['id'] in (a.get('abuts') or []) or a['id'] in (b.get('abuts') or [])
                    or (b.get('group') and b['group'] in (a.get('sits_on') or [])) or (a.get('group') and a['group'] in (b.get('sits_on') or [])))
                if not ok: perched.append({'room': room, 'a': a['id'], 'b': b['id'], 'overlap_px': ov})
    add('no_perching', 'FAIL' if perched else 'PASS', {'perched_or_overlapping': perched[:8], 'rule': 'a prop resting on another must declare sits_on (or abuts if side by side)'}, '')
    loc = []
    for m in re.finditer(r"""(?:tx\(g,\s*['"])([^'"]*)""", painter_text):
        t = m.group(1)
        if re.search(r'[$]|\bUSD\b|dollar', t, re.I): loc.append(t[:30])
    for p in props:
        for lab in p.get('labels') or []:
            if re.search(r'[$]|\bUSD\b|dollar', lab, re.I): loc.append(lab)
    add('locale_text', 'FAIL' if loc else 'PASS', {'non_japanese_currency_text': loc[:6]}, '')

def sitters(p, props):
    "boxes of props resting on p (sits_on its id or its group): masked out of the flat test, included in p's hero crop"
    out = []
    for q in props:
        so = q.get('sits_on') or []
        if q['id'] != p['id'] and (p['id'] in so or (p.get('group') and p['group'] in so)) and q['room'] == p['room']: out.append(q['bbox'])
    return out

def crop_of(p, props):
    bs = [p['bbox']] + sitters(p, props)
    x0 = min(b[0] for b in bs); y0 = min(b[1] for b in bs); x1 = max(b[0] + b[2] for b in bs); y1 = max(b[1] + b[3] for b in bs)
    return [max(0, x0 - 4), max(0, y0 - 4), x1 - x0 + 8, y1 - y0 + 8]


def _stats(im, skip=()):
    "same flat-box statistics as the painter path, from a PIL crop (RGB)"
    w, h = im.size; px = im.load(); B = 3; cnt = {}; n = 0; sr = sg = sb = s1 = s2 = 0
    for y in range(B, h - B):
        for x in range(B, w - B):
            r, g, b = px[x, y][:3]; k = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5); cnt[k] = cnt.get(k, 0) + 1; l = .3 * r + .59 * g + .11 * b; s1 += l; s2 += l * l; sr += r; sg += g; sb += b; n += 1
    n = max(n, 1); distinct = sum(1 for v in cnt.values() if v / n > 0.012); top = max(cnt.values()) / n if cnt else 1
    std = max(0, s2 / n - (s1 / n) ** 2) ** 0.5; CS = 10; cells = flatc = 0
    for cy in range(B, h - B - CS + 1, CS):
        for cx in range(B, w - B - CS + 1, CS):
            ls = [.3 * px[cx + i, cy + j][0] + .59 * px[cx + i, cy + j][1] + .11 * px[cx + i, cy + j][2] for j in range(CS) for i in range(CS)]
            cells += 1; flatc += 1 if max(ls) - min(ls) < 9 else 0
    return {'distinct': distinct, 'top': round(top, 2), 'flatcells': round(flatc / cells, 2) if cells else 0, 'cells': cells, 'std': round(std, 1), 'mean': [round(sr / n), round(sg / n), round(sb / n)]}

async def run_pixels_shot(pg, J, props, add, bid, shots_dir, room, B):
    "rooms drawn as live DOM layers (no painter function): a real screenshot crop of each prop, camera brought to it"
    from PIL import Image
    import io
    for p in props:
        x, y, w, h = p['bbox']; cx, cy = x + w / 2, y + h / 2
        # GGD-388: the camera centres on the prop (Ryo stands on it, hidden) and only the world layer is shown, so no HUD, toast,
        # bark bubble or Ryo/Aoi sprite lands in the crop (crops used to catch the quest banner and Ryo's body)
        await J(pg, B.FREEZE); await J(pg, B.HUSH); await B.put(pg, int(cx), int(cy)); await pg.wait_for_timeout(500)
        await J(pg, "(function(){var st=document.getElementById('__pcrop');if(!st){st=document.createElement('style');st.id='__pcrop';document.head.appendChild(st)}st.textContent='body *{visibility:hidden!important} #wimap,#wimap *,#c2bake,.ofp,.ofp *{visibility:visible!important} #wbub,#wbub *,#wmark{visibility:hidden!important}';[W.ryo,W.aoi].forEach(function(s){if(s&&s.el)s.el.style.setProperty('visibility','hidden','important')});return 1})()")
        await pg.wait_for_timeout(120)
        rect = await J(pg, "(function(x,y,w,h){var e=document.getElementById('wisp');var r=e.getBoundingClientRect();var D=INT[W.inside.id];var k=r.width/D.w;return [r.x+x*k,r.y+y*k,w*k,h*k,k]})(%d,%d,%d,%d)" % (x, y, w, h))
        sx, sy, sw, sh, k = rect
        vw, vh = 390, 844
        if sx < 0 or sy < 0 or sx + sw > vw or sy + sh > vh:
            await J(pg, "(function(){var st=document.getElementById('__pcrop');if(st)st.remove();[W.ryo,W.aoi].forEach(function(s){if(s&&s.el)s.el.style.removeProperty('visibility')});return 1})()")
            add('not_flat_box', 'WARN', {'prop': p['id'], 'note': 'prop not fully on screen from its approach point; no crop', 'screen': [round(sx), round(sy), round(sw), round(sh)]}, room); continue
        png = await pg.screenshot(clip={'x': sx, 'y': sy, 'width': max(4, sw), 'height': max(4, sh)})
        await J(pg, "(function(){var st=document.getElementById('__pcrop');if(st)st.remove();[W.ryo,W.aoi].forEach(function(s){if(s&&s.el)s.el.style.removeProperty('visibility')});return 1})()")
        im = Image.open(io.BytesIO(png)).convert('RGB'); st = _stats(im)
        if os.environ.get('PROPS_DUMP'): os.makedirs(os.environ['PROPS_DUMP'], exist_ok=True); im.save(os.path.join(os.environ['PROPS_DUMP'], '%s.png' % p['id']))
        flat = st['top'] >= FLAT_TOP or st['distinct'] <= FLAT_DISTINCT or st['std'] < FLAT_STD or st['flatcells'] >= FLAT_CELLS
        add('not_flat_box', 'FAIL' if flat else 'PASS', {'prop': p['id'], 'is': p.get('is'), 'source': 'screenshot crop (live DOM room)', 'dominant_colour_share': st['top'], 'distinct_colours': st['distinct'], 'flat_cell_share': st['flatcells'], 'luminance_std': st['std']}, room)
        if p.get('cash'):
            R, G, Bc = st['mean']; add('locale_cash', 'FAIL' if (G > R + DOLLAR_MARGIN and G > Bc + DOLLAR_MARGIN) else 'PASS', {'prop': p['id'], 'mean_rgb': st['mean']}, room)
        if p.get('key') and shots_dir:
            os.makedirs(shots_dir, exist_ok=True); fn = os.path.join(shots_dir, '%s_%s.png' % (bid, p['id'])); im.resize((im.width * 3, im.height * 3), Image.NEAREST).save(fn)
            add('hero_closeup', 'MANUAL', {'prop': p['id'], 'file': fn, 'name_it': 'review this 3x crop unlabeled: can you name it from the picture alone? (is: %s)' % p.get('is')}, room)

async def run_pixels(pg, J, props, add, bid, shots_dir, enter=None):
    byroom = {}
    for p in props: byroom.setdefault(p['room'], []).append(p)
    for room, L in byroom.items():
        D = [p for p in L if p.get('dom')]  # GGD-391 t2599u: DOM room props (e.g. the office .ofp bin and lamp) are not in the painter: screenshot them live
        if D and await J(pg, "!!(FFF_S2P.p6['%s'])" % room):
            import sys as _s; B = _s.modules['bclib']
            if enter: await enter(room); await pg.wait_for_timeout(1200)
            await run_pixels_shot(pg, J, D, add, bid, shots_dir, room, B); L = [p for p in L if not p.get('dom')]
            if not L: continue
        if not await J(pg, "!!(FFF_S2P.p6['%s'])" % room):  # no painter function: the room is live DOM layers
            import sys as _s; B = _s.modules['bclib']
            if enter: await enter(room); await pg.wait_for_timeout(1200)
            await run_pixels_shot(pg, J, L, add, bid, shots_dir, room, B); continue
        for p in L: p['shot'] = bool(p.get('key')) and shots_dir is not None
        res = await J(pg, "(%s)(%s,%s)" % (JS, json.dumps(room), json.dumps([{'id': p['id'], 'bbox': p['bbox'], 'shot': p['shot'], 'skip': sitters(p, props), 'crop': crop_of(p, props)} for p in L])))
        res = json.loads(res) if isinstance(res, str) else res
        for p, r in zip(L, res):
            flat = r['top'] >= FLAT_TOP or r['distinct'] <= FLAT_DISTINCT or r['std'] < FLAT_STD or r['flatcells'] >= FLAT_CELLS
            add('not_flat_box', 'FAIL' if flat else 'PASS', {'prop': p['id'], 'is': p.get('is'), 'dominant_colour_share': r['top'], 'distinct_colours': r['distinct'], 'flat_cell_share': r['flatcells'], 'luminance_std': r['std'], 'flat_if': 'share>=%s or distinct<=%s or std<%s or flat cells>=%s (measured inside the box: 3px border cut, props resting on it masked out)' % (FLAT_TOP, FLAT_DISTINCT, FLAT_STD, FLAT_CELLS)}, room)
            if p.get('cash'):
                R, G, B = r['mean']; green = G > R + DOLLAR_MARGIN and G > B + DOLLAR_MARGIN
                add('locale_cash', 'FAIL' if green else 'PASS', {'prop': p['id'], 'mean_rgb': r['mean'], 'rule': 'yen notes read cream/tan, not dollar-green'}, room)
            if r.get('png') and shots_dir:
                os.makedirs(shots_dir, exist_ok=True); fn = os.path.join(shots_dir, '%s_%s.png' % (bid, p['id']))
                open(fn, 'wb').write(base64.b64decode(r['png'].split(',', 1)[1]))
                add('hero_closeup', 'MANUAL', {'prop': p['id'], 'file': os.path.relpath(fn, os.path.dirname(shots_dir)) if False else fn, 'name_it': 'review this 3x crop unlabeled: can you name it from the picture alone? (is: %s)' % p.get('is')}, room)

def painter_source(site, marker=('HOUSE_BEGIN', 'HOUSE_END')):
    t = open(os.path.join(site, 'index.html'), encoding='utf-8').read()
    try: return t[t.index('/* ' + marker[0]):t.index('/* ' + marker[1])]
    except ValueError: return t

def load(site, bid, extra=None):
    j = json.load(open(os.path.join(site, 'tools/building_check/buildings.json'), encoding='utf-8'))
    props = expand(j[bid].get('props') or [])
    st = (os.environ.get('BC_STATE') or 'fresh').split('+')[0]  # GGD-388: a prop with only_states shows only in those save states
    props = [p for p in props if not p.get('only_states') or st in p['only_states']]
    if extra:
        ex = json.load(open(extra, encoding='utf-8'))
        byid = {p['id'] for p in expand(ex.get('replace', []))}
        rep = {p['id'] for p in ex.get('replace', [])}
        props = [p for p in props if p.get('group') not in rep and p['id'] not in rep] + expand(ex.get('replace', [])) + expand(ex.get('add', []))
    return props, j[bid]

async def check(pg, J, site, bid, add, shots_dir, extra=None, marker=('HOUSE_BEGIN', 'HOUSE_END'), enter=None):
    props, cfg = load(site, bid, extra)
    if not props:
        add('identified', 'WARN', {'note': 'no props declared in buildings.json for this building'}, ''); return
    static_checks(props, add, painter_source(site, tuple(cfg.get('props_block') or marker)))
    await run_pixels(pg, J, props, add, bid, shots_dir, enter)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--building', required=True); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '../..'))); ap.add_argument('--extra'); ap.add_argument('--no-shots', action='store_true'); ap.add_argument('--out')
    a = ap.parse_args(); os.environ['BC_BKIT'] = '1'
    import bclib as B
    from bclib import J
    items = []
    def add(name, status, info, room=''):
        items.append((name, status, info, room)); print('%-7s props/%-15s %s %s' % (status, name, room, json.dumps(info, ensure_ascii=False)[:230]))
    async def go():
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            errs = []; srv, b, ctx, pg = await B.boot_ch2(p, a.site, errs)
            async def _enter(room):
                from bclib import drain, settle, HUSH
                await J(pg, "FFF_BKIT.jump(%s,%s,'fresh+jin')" % (json.dumps(a.building), json.dumps(room))); await pg.wait_for_timeout(3000); await drain(pg, 8); await settle(pg, 2500); await J(pg, HUSH)
            try: await check(pg, J, a.site, a.building, add, None if a.no_shots else (a.out or os.path.join(a.site, 'review', 'props')), a.extra, enter=_enter)
            finally: await b.close(); srv.shutdown()
    asyncio.run(go())
    fails = [i for i in items if i[1] == 'FAIL']; print('VERDICT', 'FAIL' if fails else 'PASS', {'FAIL': len(fails), 'PASS': sum(1 for i in items if i[1] == 'PASS'), 'WARN': sum(1 for i in items if i[1] == 'WARN'), 'MANUAL': sum(1 for i in items if i[1] == 'MANUAL')})
    sys.exit(1 if fails else 0)
if __name__ == '__main__': main()
