#!/workspace/pwenv/bin/python3
"""added_props.py - GGD-403 (Erik t2601u): no oversized props in what WE ADD to existing scenes.

Judges only props that are new against a baseline (default origin/main):
  1. runtime props of bond-moment layers (.bmL .bmE .bmK .bmH ...) and permanent props added to a room (.ofp);
  2. any visible element drawn from an image file added since the baseline;
  3. declared props (buildings.json) added since the baseline.
Furniture already in the game is never judged (no scale rule for existing art, t2519u); it is only used as the
"same kind in this room" yardstick.  On-screen size (390x844) is compared with Ryo's standing figure in that room
and with the median of the same kind of existing furniture in that room.  Rules, caps and exemptions: added_props.json.

  python3 added_props.py --moments all                 # every bond moment, staged in its room
  python3 added_props.py --moments c2_ledger,c2_eve    # some
  python3 added_props.py --room ckoff,gym              # added props standing in a room (also what building_check runs)
  python3 added_props.py --building goda               # all rooms of a building
  python3 added_props.py --selftest                    # old bin+lamp must FAIL, new ones and an existing prop must pass
  options: --baseline REF (default origin/main; HEAD = only uncommitted additions)  --site DIR  --json FILE
Exit 1 on any FAIL.
"""
import argparse, asyncio, fnmatch, json, os, re, statistics, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CFG = os.path.join(HERE, 'added_props.json')

def load_cfg():
    cfg = json.load(open(CFG))
    for e in cfg.get('exemptions', []):
        if not str(e.get('reason', '')).strip() or not e.get('name'):
            raise SystemExit('added_props.json: every exemption needs a "name" and a written "reason": %r' % (e,))
    return cfg

def kind_of(name, cfg):
    for k in cfg['kinds']:
        if re.search(k['rx'], name, re.I): return k
    return None

def exempt(it, kind, cfg, room, moment):
    for e in cfg.get('exemptions', []):
        if not fnmatch.fnmatch(it['name'].lower(), e['name'].lower()): continue
        if e.get('room') and e['room'] != room: continue
        if e.get('moment') and e['moment'] != moment: continue
        if e.get('kind') and e['kind'] != kind: continue
        return e['reason']
    return None

def judge(it, ryo, sibs, cfg):
    """it: {name,w,h} on-screen px; ryo: Ryo's figure height (px); sibs: {kind: {h,w,n}} existing same-kind medians (px).
    Returns (status, info).  FAIL = clearly too big (> median_tol x the room's same-kind median, or over the per-kind cap
    when there is no same-kind furniture to compare with); WARN = over the cap but within the room's own median band,
    or an unknown kind over the generic cap."""
    h, w = it['h'], it['w']
    rh, rw = h / ryo, w / ryo
    info = {'prop': it['name'], 'screen_px': '%dx%d' % (round(w), round(h)), 'x_ryo_h': round(rh, 2), 'x_ryo_w': round(rw, 2), 'ryo_fig_px': round(ryo, 1)}
    kd = kind_of(it['name'], cfg)
    if not kd:
        gen = cfg['generic']['cap']
        info.update(kind='unknown', cap=gen)
        if max(rh, rw) > gen:
            info['note'] = 'unknown kind %.2fx Ryo (generic small-prop cap %.2fx): name its kind in added_props.json or exempt it with a reason' % (max(rh, rw), gen)
            return 'WARN', info
        return 'PASS', info
    info['kind'] = kd['kind']
    sib = (sibs or {}).get(kd['kind'])
    tol = cfg['median_tol']
    why = []
    if sib:
        info['room_median_px'] = '%dx%d (n=%d)' % (round(sib['w']), round(sib['h']), sib['n'])
        if h > tol * sib['h']: why.append('height %.0f px is %.2fx the room\'s %s median %.0f px (limit %.1fx)' % (h, h / sib['h'], kd['kind'], sib['h'], tol))
        if w > tol * sib['w']: why.append('width %.0f px is %.2fx the room\'s %s median %.0f px (limit %.1fx)' % (w, w / sib['w'], kd['kind'], sib['w'], tol))
    over = []
    if kd.get('h') and rh > kd['h']: over.append('height %.2fx Ryo > cap %.2fx' % (rh, kd['h']))
    if kd.get('w') and rw > kd['w']: over.append('width %.2fx Ryo > cap %.2fx' % (rw, kd['w']))
    info['cap'] = {'h': kd.get('h'), 'w': kd.get('w')}
    if sib and over and not why:
        info['note'] = 'over the %s cap (%s) but within %.1fx of the room\'s own %s furniture: scaled with the room, so only a WARN' % (kd['kind'], '; '.join(over), tol, kd['kind'])
        return 'WARN', info
    why += over
    if why:
        info['why'] = '; '.join(why)
        return 'FAIL', info
    return 'PASS', info

# ---------------------------------------------------------------- git: what is new against the baseline
def _git(args, site=None):
    cwd = site if site and os.path.isdir(os.path.join(site, '.git')) else ROOT
    r = subprocess.run(['git', '-C', cwd] + args, capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else None

def added_assets(baseline):
    out = _git(['diff', '--name-only', '--diff-filter=A', baseline, '--']) or ''
    st = _git(['ls-files', '--others', '--exclude-standard']) or ''   # untracked files are additions too
    return sorted({l.strip() for l in (out + '\n' + st).splitlines() if re.search(r'\.(webp|png|jpe?g|gif|svg)$', l.strip(), re.I)})

def declared(site, baseline=None):
    """props from buildings.json (current, or at the baseline ref). Empty list when it does not exist there."""
    try:
        if baseline:
            raw = _git(['show', '%s:tools/building_check/buildings.json' % baseline])
            if raw is None: return None
            return json.loads(raw)
        return json.load(open(os.path.join(HERE, 'buildings.json')))
    except Exception:
        return None

def declared_props(js):
    """flat [{id, room, bbox, is, reads_as}] from a buildings.json object (best effort on its shape)."""
    out = []
    for bid, b in (js or {}).items():
        if not isinstance(b, dict): continue
        for p in b.get('props', []) or []:
            if isinstance(p, dict) and p.get('bbox') and p.get('room'):
                out.append(dict(id=p.get('id', ''), room=p['room'], bbox=p['bbox'], b=bid, txt=str(p.get('id', ''))))
    return out

# ---------------------------------------------------------------- live scan
SCAN = r"""(function(A, O){
 var set = {}; A.forEach(function(a){ set[a] = 1; });
 var rootRx = new RegExp(O.layer_roots), effRx = new RegExp(O.effect_rx, 'i');
 function norm(u){ var m = /url\(["']?([^"')]+)["']?\)/.exec(u || ''); if(!m) return ''; var s = m[1]; try{ s = new URL(s, location.href).pathname.replace(/^\//, ''); }catch(e){} return s.split('?')[0]; }
 function cls(e){ return (typeof e.className === 'string' ? e.className : (e.getAttribute && e.getAttribute('class')) || '').replace(/\s+/g, ' ').trim(); }
 function isRoot(e){ return rootRx.test(cls(e)) || (e.hasAttribute && e.hasAttribute('data-office-props')); }
 function rootOf(e){ var p = e; while(p && p !== document.body){ if(isRoot(p)) return p; p = p.parentElement; } return null; }
 var out = [], skipped = {overlay: 0, effect: 0}, vw = innerWidth;
 var all = document.body.getElementsByTagName('*');
 for(var i = 0; i < all.length; i++){
  var e = all[i], tg = e.tagName; if(tg === 'SCRIPT' || tg === 'STYLE' || tg === 'CANVAS' && !e.id) continue;
  var root = rootOf(e); var inLayer = !!root && root !== e;
  var cs = null, asset = '';
  if(tg === 'IMG') asset = norm('url(' + (e.currentSrc || e.src) + ')');
  if(!asset && (inLayer || e.getAttribute('style') || e.className)){ cs = getComputedStyle(e); asset = norm(cs.backgroundImage); }
  var isNew = !!asset && !!set[asset];
  if(!isNew && !inLayer && !(root === e && 0)) continue;
  if(O.skip && e.closest(O.skip)) continue;
  cs = cs || getComputedStyle(e);
  if(cs.display === 'none' || cs.visibility === 'hidden') continue;
  var r = e.getBoundingClientRect(); if(r.width < 6 || r.height < 6) continue;
  if(r.width > 0.6 * vw){ skipped.overlay++; continue; }
  var base = asset ? asset.split('/').pop().replace(/\.[a-z]+$/i, '') : '';
  if(inLayer && !asset){
   var bg = cs.backgroundImage, bc = cs.backgroundColor, al = /rgba/.test(bc) ? parseFloat(bc.split(',')[3]) : (bc === 'transparent' ? 0 : 1);
   var solid = (bg !== 'none' && !/radial-gradient/.test(bg)) || al > 0.4;
   if(cs.mixBlendMode !== 'normal' || !solid || cs.pointerEvents === 'none' && effRx.test(cls(e))){ skipped.effect++; continue; }
  }
  var rc = root ? cls(root) : '';
  var nm = [base, cls(e), root && root !== e ? rc : ''].join(' ').trim();
  if(inLayer && !asset && effRx.test(cls(e)) && !O.kindRx.test(nm)){ skipped.effect++; continue; }
  out.push({name: nm, asset: asset, layer: rc, w: r.width, h: r.height, x: r.left, y: r.top, op: +cs.opacity, perm: root ? !!(root.hasAttribute && root.hasAttribute('data-office-props')) : false});
 }
 var ry = null; try{ var rr = W.ryo.el.getBoundingClientRect(); ry = {h: rr.height, w: rr.width, x: rr.left, y: rr.top}; }catch(e){}
 var k = null; try{ var ww = document.getElementById('wisp').getBoundingClientRect().width; k = ww / D.w; }catch(e){ try{ k = document.getElementById('wisp').getBoundingClientRect().width / INT[C2R[c2Room()]].w; }catch(e2){} }
 return JSON.stringify({items: out, ryo: ry, k: k, skipped: skipped, room: (function(){ try{ return c2Room(); }catch(e){ return null; } })()});
})"""

async def scan(pg, J, assets, cfg):
    kr = '|'.join('(?:%s)' % k['rx'] for k in cfg['kinds'])
    O = {'layer_roots': cfg['layer_roots'], 'effect_rx': cfg['effect_rx'], 'skip': cfg['skip_closest'], 'kindRx': None}
    js = "(%s)(%s, Object.assign(%s, {kindRx: new RegExp(%s, 'i')}))" % (SCAN, json.dumps(assets), json.dumps(O), json.dumps(kr))
    r = await J(pg, js)
    return json.loads(r) if isinstance(r, str) else r

def merge(snaps):
    best = {}
    for s in snaps:
        for it in s['items']:
            key = (it['name'], it['layer'])
            if key not in best or it['h'] * it['w'] > best[key]['h'] * best[key]['w']: best[key] = it
    return list(best.values())

def siblings(cfg, room, k, exclude_ids, site):
    """median on-screen size of existing declared furniture, by kind, in this room (screen px)."""
    props = [p for p in declared_props(declared(site)) if p['room'] == room and p['id'] not in exclude_ids]
    by = {}
    for p in props:
        kd = kind_of(p['txt'], cfg)
        if not kd or not k: continue
        b = p['bbox']
        by.setdefault(kd['kind'], []).append((b[3] * k, b[2] * k))
    return {kk: dict(h=statistics.median(x[0] for x in v), w=statistics.median(x[1] for x in v), n=len(v)) for kk, v in by.items()}

def self_ids(items, site):
    # ids of declared props that ARE the items being judged (a prop added to buildings.json must not be its own yardstick)
    return {p['id'] for p in declared_props(declared(site)) if p['id'] and any(p['id'] in i['name'].replace(' ', '_') or p['id'] in i.get('asset', '') for i in items)}

def report_items(items, ryo, sibs, cfg, room, moment, add, source=''):
    n = 0
    for it in sorted(items, key=lambda i: i['name']):
        st, info = judge(it, ryo, sibs, cfg)
        info['room'] = room
        if moment: info['moment'] = moment
        if it.get('layer'): info['layer'] = it['layer']
        if it.get('asset'): info['asset'] = it['asset']
        if it.get('op') is not None and it['op'] < 0.05: info['seen_at'] = 'max over the sampled frames (opacity 0 now)'
        ex = exempt(it, (kind_of(it['name'], cfg) or {}).get('kind'), cfg, room, moment) if st != 'PASS' else None
        if ex: st, info['exempt_reason'] = 'EXEMPT', ex
        add('added_prop_oversize/' + re.sub(r'\s+', '_', it['name'].strip())[:60], st, info, room); n += 1
    return n

async def goto_room(pg, J, room):
    await J(pg, "c2Go(%s)" % json.dumps(room)); await pg.wait_for_timeout(1600)

async def check_rooms(pg, J, rooms, add, site, baseline, enter=None, cfg=None, moment=None, extra_assets=None):
    """added props standing in these rooms (permanent: new image files, .ofp props, new declared props).  Used by building_check."""
    cfg = cfg or load_cfg()
    assets = added_assets(baseline) + list(extra_assets or [])
    dj = declared(site, baseline)
    new_decl = None
    if dj is not None:
        old = {(p['room'], p['id']) for p in declared_props(dj)}
        new_decl = [p for p in declared_props(declared(site)) if (p['room'], p['id']) not in old]
    ran = 0
    for room in rooms:
        try:
            if enter:
                _r = enter(room)
                if asyncio.iscoroutine(_r): await _r
            await pg.wait_for_timeout(500)
            s = await scan(pg, J, assets, cfg)
        except Exception as e:
            add('added_prop_oversize/scan', 'WARN', {'room': room, 'err': repr(e)[:160]}, room); continue
        s['items'] = [i for i in s['items'] if not i['layer'] or i.get('perm') or re.search(r'(^|\s)ofp(\s|$)', i['layer'])]   # a room scan: permanent props only (moment layers are scanned by --moments)
        ryo = (s['ryo'] or {}).get('h', 0) * cfg['ryo_fig_frac']
        if not ryo: add('added_prop_oversize/ryo', 'WARN', {'room': room, 'err': 'no Ryo box in this room'}, room); continue
        seen = ' '.join(i['name'].replace(' ', '_') + ' ' + i.get('asset', '') for i in s['items'])
        decl = [dict(name=p['txt'], w=p['bbox'][2] * s['k'], h=p['bbox'][3] * s['k'], layer='', asset='') for p in (new_decl or []) if p['room'] == room and s['k'] and p['id'] not in seen]   # a declared prop the DOM scan already found is not counted twice
        sibs = siblings(cfg, room, s['k'], {p['id'] for p in (new_decl or [])} | self_ids(s['items'], site), site)
        ran += report_items(s['items'] + decl, ryo, sibs, cfg, room, moment, add)
    if not ran: add('added_prop_oversize', 'PASS', {'rooms': list(rooms), 'baseline': baseline, 'note': 'no props added since the baseline are standing in these rooms' + ('' if new_decl is not None else ' (declared-prop diff skipped: the baseline has no buildings.json)')}, '')
    return ran

async def check_moment(pg, J, mid, add, site, baseline, cfg=None, frames=(900, 2200, 4200, 6500)):
    """stage a bond moment in its room, sample its layers, judge every prop it creates (all are new: a moment's props never existed before it)."""
    cfg = cfg or load_cfg()
    m = cfg['moments'].get(mid, {})
    room = m.get('room')
    if room: await goto_room(pg, J, room)
    assets = added_assets(baseline)
    opts = "{mid:true,b:{}}" if m.get('mid') else "{}"
    await J(pg, "(function(){ try{ BONDM.play(%s, %s); }catch(e){ window.__apErr = String(e); } })()" % (json.dumps(mid), opts))
    snaps, last = [], 0
    for t in frames:
        await pg.wait_for_timeout(t - last); last = t
        s = await scan(pg, J, assets, cfg)
        snaps.append(s)
    err = await J(pg, "window.__apErr || ''")
    if err: add('added_prop_oversize/' + mid, 'WARN', {'moment': mid, 'err': str(err)[:160]}, room or '')
    items = [i for i in merge(snaps) if i['layer'] or i['asset']]
    ryo = (snaps[-1]['ryo'] or snaps[0]['ryo'] or {}).get('h', 0) * cfg['ryo_fig_frac']
    if not ryo: add('added_prop_oversize/' + mid, 'WARN', {'moment': mid, 'err': 'Ryo is not on screen during this moment, size ratio unavailable (px sizes listed)', 'props': [(i['name'], round(i['w']), round(i['h'])) for i in items][:8]}, room or ''); return 0
    k = snaps[-1]['k']
    sibs = siblings(cfg, room or snaps[-1]['room'], k, self_ids(items, site), site)
    n = report_items(items, ryo, sibs, cfg, room or snaps[-1]['room'] or '', mid, add)
    if not n: add('added_prop_oversize/' + mid, 'PASS', {'moment': mid, 'note': 'the moment creates no prop elements, only effects (night wash, SVG strokes, glows, rings; not judged)', 'skipped': snaps[-1]['skipped']}, room or '')
    try: await J(pg, "(function(){ try{ BONDM.abort ? BONDM.abort() : 0; }catch(e){} })()")
    except Exception: pass
    return n

# ---------------------------------------------------------------- selftest
OLD_CSS = ("position:absolute;left:%dpx;top:%dpx;width:%dpx;height:%dpx;background:url(%s) center/contain no-repeat;")
async def selftest(pg, J, site, baseline, cfg):
    """known bad: the pre-fix M4 bin (46x77) and lamp (40x56) injected as a .bmL layer -> FAIL; the editor's permanent .ofp bin and lamp -> PASS;
    one existing declared prop of the room judged as if it were added -> PASS.  Pure-judge unit cases first."""
    res = []
    def chk(name, ok, info=''): res.append((name, ok, info)); print(('PASS ' if ok else 'FAIL ') + name + ('  ' + info if info else ''))
    ryo = 78.0   # a typical Ryo figure height (86 px box x 0.904) at room scale 1.0
    st, i = judge({'name': 'burn bin', 'w': 46, 'h': 77}, ryo, {}, cfg); chk('judge: old bin 46x77 -> FAIL', st == 'FAIL', i.get('why', ''))
    st, i = judge({'name': 'desk lamp', 'w': 40, 'h': 56}, ryo, {}, cfg); chk('judge: old lamp 40x56 -> FAIL', st == 'FAIL', i.get('why', ''))
    st, i = judge({'name': 'burn bin', 'w': 30, 'h': 40}, ryo, {}, cfg); chk('judge: small bin 30x40 -> PASS', st == 'PASS')
    st, i = judge({'name': 'desk lamp', 'w': 22, 'h': 30}, ryo, {}, cfg); chk('judge: small lamp 22x30 -> PASS', st == 'PASS')
    st, i = judge({'name': 'mystery thing', 'w': 60, 'h': 90}, ryo, {}, cfg); chk('judge: unknown kind 1.15x Ryo -> WARN with ratio', st == 'WARN' and 'x_ryo_h' in i)
    st, i = judge({'name': 'crate', 'w': 90, 'h': 90}, ryo, {'crate': dict(h=60, w=60, n=3)}, cfg); chk('judge: crate 1.5x the room median -> FAIL', st == 'FAIL', i.get('why', ''))
    st, i = judge({'name': 'crate', 'w': 66, 'h': 66}, ryo, {'crate': dict(h=60, w=60, n=3)}, cfg); chk('judge: crate over the cap but 1.1x the median -> WARN', st == 'WARN', i.get('note', ''))
    ex = {'exemptions': [{'name': 'burn bin', 'reason': 'test'}]}
    chk('exemption by name needs a reason', bool(exempt({'name': 'Burn Bin'}, 'bin', dict(cfg, **ex), 'r', None)) and exempt({'name': 'x'}, 'bin', dict(cfg, **ex), 'r', None) is None)
    # live
    await goto_room(pg, J, 'ckoff')
    s0 = await scan(pg, J, [], cfg)
    kryo = (s0['ryo'] or {}).get('h', 0) * cfg['ryo_fig_frac']
    chk('live: Ryo figure measured in ckoff', kryo > 20, '%.1f px' % kryo)
    perm = [i for i in s0['items'] if i.get('perm') or re.search(r'(^|\s)ofp(\s|$)', i['layer'])]
    bad = []
    if perm:
        for i in perm:
            st, info = judge(i, kryo, {}, cfg); print('   permanent office prop', i['name'], '%dx%d' % (i['w'], i['h']), st, info.get('x_ryo_h'))
            if st == 'FAIL': bad.append(i['name'])
        chk('live: the permanent (scaled-down) office bin and lamp are found and none FAILs', not bad and any('bin' in i['name'] or 'ofb' in i['name'] for i in perm) and any('lamp' in i['name'] or 'ofl' in i['name'] for i in perm), ', '.join('%s %dx%d' % (i['name'].split()[0], i['w'], i['h']) for i in perm))
    else:
        print('   (no permanent .ofp office props in this build: the live pre-fix case is the injected one below)')
    # inject the pre-fix pair (CSS values of the old '.bmL .bin/.lamp': bin 46x77, lamp 40x56) as an unscaled .bmL layer over the room
    await J(pg, """(function(){ var L = document.createElement('div'); L.className = 'bmL'; L.id = '__apOld';
      var wr = document.getElementById('wisp').getBoundingClientRect(); L.style.cssText = 'position:fixed;left:'+(wr.left+20)+'px;top:'+(wr.top+260)+'px;width:200px;height:100px;';
      var b = document.createElement('i'); b.className = 'bin'; b.style.cssText = 'position:absolute;left:10px;top:10px;width:46px;height:77px;background:#443;';
      var l = document.createElement('i'); l.className = 'lamp'; l.style.cssText = 'position:absolute;left:100px;top:10px;width:40px;height:56px;background:#554;';
      L.appendChild(b); L.appendChild(l); document.body.appendChild(L); })()""")
    s1 = await scan(pg, J, [], cfg)
    old = [i for i in s1['items'] if i['layer'] == 'bmL']
    verdict = {}
    for i in old:
        st, info = judge(i, kryo, {}, cfg); verdict[i['name'].split()[0]] = st
        print('   injected pre-fix', i['name'], '%dx%d' % (i['w'], i['h']), st, 'x_ryo_h=%s' % info.get('x_ryo_h'))
    chk('live: pre-fix bin 46x77 and lamp 40x56 (.bmL) are both FAIL', verdict.get('bin') == 'FAIL' and verdict.get('lamp') == 'FAIL', json.dumps(verdict))
    await J(pg, "(function(){ var e = document.getElementById('__apOld'); if(e) e.remove(); })()")
    # an existing declared prop judged as if added: a stool in izak (siblings = the other stools of that room)
    dp = declared_props(declared(site))
    se = cfg.get('selftest_existing', {})
    cand = [p for p in dp if p['id'] == se.get('id') and p['room'] == se.get('room')]
    if cand:
        room = cand[0]['room']
        try:
            await goto_room(pg, J, room); sx = await scan(pg, J, [], cfg); k = sx['k']; r2 = (sx['ryo'] or {}).get('h', 0) * cfg['ryo_fig_frac']
            sibs = siblings(cfg, room, k, {cand[0]['id']}, site)
            b = cand[0]['bbox']; st, info = judge({'name': cand[0]['txt'], 'w': b[2] * k, 'h': b[3] * k}, r2, sibs, cfg)
            chk('live: existing %s (%s, room %s) judged as if added -> not FAIL' % (cand[0]['id'], info.get('screen_px'), room), st != 'FAIL', '%s x_ryo_h=%s' % (st, info.get('x_ryo_h')))
        except Exception as e:
            chk('live: existing prop', False, repr(e)[:120])
    else:
        print('   (no declared chair-kind props in buildings.json to use as the existing-prop case)')
    ok = all(r[1] for r in res)
    print('\nselftest: %s (%d/%d)' % ('OK' if ok else 'FAILED', sum(1 for r in res if r[1]), len(res)))
    return ok

# ---------------------------------------------------------------- cli
class Rep:
    def __init__(self): self.rows = []
    def add(self, name, status, info, room=''):
        self.rows.append(dict(check=name, status=status, room=room, info=info))
        extra = info.get('why') or info.get('note') or info.get('err') or info.get('exempt_reason') or ''
        print('%-6s %-44s %s %s %s' % (status, name, ('[%s]' % room) if room else '', ' '.join('%s=%s' % (k, info[k]) for k in ('screen_px', 'x_ryo_h', 'kind', 'room_median_px') if k in info), ('| ' + extra) if extra else ''))

async def amain(a):
    cfg = load_cfg()
    os.environ['BC_BKIT'] = '1'
    import bclib as B
    from bclib import J
    from playwright.async_api import async_playwright
    rep = Rep()
    async with async_playwright() as p:
        errs = []
        srv, b, ctx, pg = await B.boot_ch2(p, a.site, errs)
        try:
            if a.selftest: return 0 if await selftest(pg, J, a.site, a.baseline, cfg) else 1
            if a.moments:
                ids = list(cfg['moments']) if a.moments == 'all' else a.moments.split(',')
                for n, mid in enumerate(ids):
                    if n:   # a fresh page per moment: the previous moment's layers must not leak into this one
                        await b.close(); srv.shutdown(); errs = []; srv, b, ctx, pg = await B.boot_ch2(p, a.site, errs)
                    try: await check_moment(pg, J, mid, rep.add, a.site, a.baseline, cfg)
                    except Exception as e: rep.add('added_prop_oversize/' + mid, 'WARN', {'moment': mid, 'err': repr(e)[:160]})
                if a.room or a.building:
                    await b.close(); srv.shutdown(); errs = []; srv, b, ctx, pg = await B.boot_ch2(p, a.site, errs)
            rooms = a.room.split(',') if a.room else []
            if a.building:
                d = await J(pg, "JSON.stringify(FFF_BKIT.describe(%s))" % json.dumps(a.building)); d = json.loads(d) if isinstance(d, str) else d
                rooms += [r.get('key') or r for r in (d.get('rooms') or [])]
            if rooms: await check_rooms(pg, J, rooms, rep.add, a.site, a.baseline, enter=lambda k: goto_room(pg, J, k), cfg=cfg)
        finally:
            await b.close(); srv.shutdown()
    fails = [r for r in rep.rows if r['status'] == 'FAIL']
    print('\nadded_props: %d FAIL, %d WARN, %d PASS, %d EXEMPT (baseline %s)' % (len(fails), sum(r['status'] == 'WARN' for r in rep.rows), sum(r['status'] == 'PASS' for r in rep.rows), sum(r['status'] == 'EXEMPT' for r in rep.rows), a.baseline))
    if a.json: json.dump(rep.rows, open(a.json, 'w'), indent=1)
    return 1 if fails else 0

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--site', default=ROOT); ap.add_argument('--baseline', default='origin/main')
    ap.add_argument('--moments', default=''); ap.add_argument('--room', default=''); ap.add_argument('--building', default='')
    ap.add_argument('--selftest', action='store_true'); ap.add_argument('--json', default='')
    a = ap.parse_args()
    if not (a.moments or a.room or a.building or a.selftest): ap.print_help(); return 2
    return asyncio.run(amain(a))

if __name__ == '__main__':
    sys.exit(main())
