#!/usr/bin/env python3
"""Automated door integrity gate for The Blade and the Flame.
Asserts 0 orphan/stray doors, 0 doubled/overlapping door layers,
key-locked padlock persistence + fall-off, story-locked noent natural disappear,
and preserved unique sub-boss doors.
"""
import sys, os, re, json, asyncio, argparse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'testenv', 'hhtools'))
from h import *
from srv import serve

THREE_BLDG_ROOMS = [
    # Nurse's Office wing
    'hall', 'room', 'train', 'c1a', 'c1b', 'cmus', 'hstaff',
    # Arts & Crafts Studio wing
    'dh_art', 'dr_art', 'am_lobby', 'am_clay', 'am_kiln', 'am_hall', 'am_band', 'am_print', 'am_stage',
    # Library wing
    'dl_foyer', 'dl_hall', 'dl_peri', 'dl_av', 'dl_stacks', 'dl_carrels',
    'dl_office', 'dl_copy', 'dl_gallery', 'dl_ante', 'dl_archive', 'dl_safeA', 'dl_safeB',
]


# ---- v6.7.31 (GGD-523, Erik Dec 26 2026): interior & cutscene regression checks, in this single building check ----
def _assets_img_map(root):
    s = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
    i = s.index('window.ASSETS=')
    j = s.index('"img":{', i)
    d = 0
    for k in range(j + 6, len(s)):
        if s[k] == '{':
            d += 1
        elif s[k] == '}':
            d -= 1
            if d == 0:
                break
    return json.loads(s[j + 6:k + 1])


import importlib.util as _fa_util
import functools as _fa_functools
_fa_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'firstaid_check', 'firstaid_boxes_check.py')

@_fa_functools.lru_cache(maxsize=1)
def _firstaid_module():
    spec = _fa_util.spec_from_file_location('firstaid_boxes_check', _fa_path)
    mod = _fa_util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod

def firstaid_only_difference(root, room, wp, ap):
    return _firstaid_module().synced_except_box(root, room, wp, ap)


def room_repaint_seam_check(root):
    """Static check: verify wkitbg_* mirror sync AND detect vertical stretch/ghost patch strips in interior rooms."""
    import hashlib
    import numpy as np
    from PIL import Image
    issues = []
    checked = 0
    wkit_checked = 0
    idx_path = os.path.join(root, 'index.html')
    with open(idx_path, 'r', encoding='utf-8') as f:
        html = f.read()
    # 1. Verify every mirrored wkitbg_* asset matches world/<room>.webp, except for the painted Chapter 1 first-aid box
    for m in re.finditer(r"IMG\['wkitbg_([A-Za-z0-9_]+)'\]\s*=\s*'(assets/img/[^']+)'", html):
        room_name, rel_ap = m.group(1), m.group(2).split('?')[0]
        wp = os.path.join(root, 'world', room_name + '.webp')
        ap = os.path.join(root, rel_ap)
        if os.path.exists(wp) and os.path.exists(ap):
            wkit_checked += 1
            h1 = hashlib.sha256(open(wp, 'rb').read()).hexdigest()
            h2 = hashlib.sha256(open(ap, 'rb').read()).hexdigest()
            if h1 != h2 and not firstaid_only_difference(root, room_name, wp, ap):
                issues.append(f'wkitbg_sync:{room_name} world/{room_name}.webp != {rel_ap}')
    # 2. Scan the 14 door-repainted interior rooms for flat vertical stretch/ghost strips along E/W walls
    # A vertical stretch patch has near-zero row-to-row variance (dy < 0.05) across >= 28px width
    # AND differs in RGB color from the adjacent interior floor by > 10 (avoiding solid outer walls).
    target_rooms = [
        'dl_safeA.webp', 'dl_gallery.webp', 'sr_ent.webp', 'dl_foyer.webp',
        'dl_av.webp', 'dl_safeB.webp', 'gy_arena.webp', 'gy_side.webp',
        'dl_copy.webp', 'dl_peri.webp', 'dl_office.webp', 'dl_hall.webp',
        'cf_cooler.webp', 'gy_concourse.webp',
    ]
    for fn in target_rooms:
        wp = os.path.join(root, 'world', fn)
        if not os.path.exists(wp):
            continue
        checked += 1
        arr = np.array(Image.open(wp).convert('RGB'), dtype=np.float32)
        H, W, _ = arr.shape
        y0, y1 = int(H * 0.25), int(H * 0.72)
        dy = np.abs(arr[y0 + 1:y1, :] - arr[y0:y1 - 1, :]).mean(axis=2)
        # Check interior floor strips (excluding outer solid wall margin)
        for side, x_start, x_end, ref_x in [
            ('W', int(W * 0.07), int(W * 0.16), int(W * 0.22)),
            ('E', int(W * 0.84), int(W * 0.93), int(W * 0.78)),
        ]:
            band_dy = dy[:, x_start:x_end].mean(axis=0)
            band_rgb = arr[y0:y1, x_start:x_end].mean(axis=0)
            ref_rgb = arr[y0:y1, ref_x - 8:ref_x + 8].mean(axis=(0, 1))
            # A ghost patch strip is BOTH ultra-flat vertically AND a foreign color (e.g. cyan/white)
            # OR completely 0.00 vertical variance (pure vertical 1px stretch) across >= 28px
            ghost_cols = (band_dy < 0.04) & (np.abs(band_rgb - ref_rgb).mean(axis=1) > 18.0)
            run = best = 0
            for fl in ghost_cols:
                run = run + 1 if fl else 0
                if run > best:
                    best = run
            if best >= 26:
                issues.append(f'repaint_seam:{fn}:{side} ghost_patch_strip_w={best}px')
    return checked, wkit_checked, issues

def sprite_sync_check(root):
    """Every world/*_lie.webp that has a hashed assets/img copy (ASSETS.img[<key>]) must be byte-identical to it."""
    img = _assets_img_map(root)
    checked, issues, skipped = 0, [], []
    wdir = os.path.join(root, 'world')
    for f in sorted(os.listdir(wdir)):
        if not f.endswith('_lie.webp'):
            continue
        key = f[:-5]
        v = img.get(key)
        if not v or not v.split('?')[0].startswith('assets/img/'):
            skipped.append(key)
            continue
        p = os.path.join(root, v.split('?')[0])
        if not os.path.isfile(p):
            issues.append('%s: mapped %s missing' % (key, v))
            continue
        checked += 1
        if open(os.path.join(wdir, f), 'rb').read() != open(p, 'rb').read():
            issues.append('%s: world/%s differs from %s' % (key, f, v.split('?')[0]))
    return checked, issues, skipped

def cutscene_targets(root):
    s = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
    i = s.index('function opnOtaBed(')
    seg = s[i:i + 4000]
    out = {}
    for name in ('liftTo', 'aTo'):
        m = re.search(r'\b' + name + r'\s*=\s*\[\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\]', seg)
        if m:
            out[name] = [float(m.group(1)), float(m.group(2))]
    return out

def _rect_overlap(a, b, eps=0.5):
    return a[0] < b[2] - eps and b[0] < a[2] - eps and a[1] < b[3] - eps and b[1] < a[3] - eps

def _point_in(p, b):
    return b[0] <= p[0] <= b[2] and b[1] <= p[1] <= b[3]

INTERIOR_JS = r"""JSON.stringify((function(){
  var D = INT[W.inside.id];
  function tb(el){ if(!el) return null; var m=/translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(el.style.transform||''); if(!m) return null;
    var w=parseFloat(el.style.width)||el.offsetWidth, h=parseFloat(el.style.height)||el.offsetHeight; var x=+m[1], y=+m[2];
    return [x, y, x+w, y+h]; }
  var lies = Array.prototype.map.call(document.querySelectorAll('#wimap .wlie, #wimap .idown'), function(e){ return {id:e.dataset.lie||'', box:tb(e), left:e.style.left, top:e.style.top}; });
  lies.forEach(function(l, i){ if(!l.box && l.left){ var x=parseFloat(l.left), y=parseFloat(l.top); l.box=[x, y, x + (parseFloat(l.width)||0), y]; } });
  return { id: D.id, blocks: (D.block||[]).map(function(b){ return [b[0], b[1], b[2], b[3]]; }),
    in: D['in'], nurse: D.nurse, nurseFirst: D.nurseFirst, bullies: D.bullies || [], down: D.down || [],
    ryo: [W.ryo.x, W.ryo.y], aoi: W.aoi ? [W.aoi.x, W.aoi.y] : null, ryoBox: tb(W.ryo && W.ryo.el), aoiBox: tb(W.aoi && W.aoi.el),
    intNurse: W.intNurse ? [W.intNurse.x, W.intNurse.y] : null, nurseBox: tb(W.intNurse && W.intNurse.el),
    lies: lies, postAt: D.postAt };
})())"""

EDGE_JS = r"""JSON.stringify((function(){
  var wm = document.getElementById('wimap');
  function tb(el){ if(!el) return null; var m=/translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(el.style.transform||''); if(!m) return null;
    var w=parseFloat(el.style.width)||el.offsetWidth, h=parseFloat(el.style.height)||el.offsetHeight; var x=+m[1], y=+m[2];
    return [x, y, x+w, y+h]; }
  var hx = wm.querySelector('.hallwexit');
  var hxBox = null, hxShown = false;
  if (hx) { hxBox = [parseFloat(hx.style.left)||0, parseFloat(hx.style.top)||0, (parseFloat(hx.style.left)||0)+(parseFloat(hx.style.width)||0), (parseFloat(hx.style.top)||0)+(parseFloat(hx.style.height)||0)]; hxShown = getComputedStyle(hx).display !== 'none'; }
  var doors = Array.prototype.map.call(wm.querySelectorAll('.wprop.bdoor, .wprop.bsill'), function(e){ var l=parseFloat(e.style.left)||0, t=parseFloat(e.style.top)||0; return {id:e.dataset.bdoor||e.dataset.door||'', cls:e.className, box:[l, t, l+(parseFloat(e.style.width)||0), t+(parseFloat(e.style.height)||0)]}; });
  function vis(s){ if(!s||!s.el) return false; var cs=getComputedStyle(s.el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05; }
  return { id: W.inside && W.inside.id, in: INT[W.inside.id]['in'], ryo: [W.ryo.x, W.ryo.y], aoi: W.aoi ? [W.aoi.x, W.aoi.y] : null,
    ryoBox: tb(W.ryo && W.ryo.el), aoiBox: tb(W.aoi && W.aoi.el), ryoVis: vis(W.ryo), aoiVis: vis(W.aoi), hx: hxBox, hxShown: hxShown, doors: doors };
})())"""

async def interior_checks(pg, ev, errs_before):
    res = {'overlap_checked': 0, 'overlap': [], 'edge_checked': 0, 'edge': []}
    # (a) furniture overlap: Nurse's Office entry, post-fight (downed bullies), first visit (bullies + nurse)
    targets = cutscene_targets(ROOT)
    if set(targets) != {'liftTo', 'aTo'}:
        res['overlap'].append('opnOtaBed liftTo/aTo not found in index.html: %r' % (targets,))
    states = [("intGo('room')", 'entry'), ("roomIn({post:1})", 'post'), ("roomIn({})", 'visit')]
    for call, label in states:
        await ev(pg, call)
        await pg.wait_for_timeout(1100)
        info = await ev(pg, INTERIOR_JS)
        if isinstance(info, str):
            info = json.loads(info)
        blocks = info['blocks']
        pts = []
        if label == 'entry':
            pts.append(('room.in', info['in'][:2]))
            pts.append(('Ryo@entry', info['ryo']))
            if info['aoi']:
                pts.append(('Aoi@entry', info['aoi']))
            for nm, p in targets.items():
                pts.append(('opnOtaBed.' + nm, p))
        if info.get('intNurse'):
            pts.append(('nurse(live)', info['intNurse']))
        if label == 'visit':
            pts.append(('nurse', info['nurse']))
            pts.append(('nurseFirst', info['nurseFirst']))
            for b in info['bullies']:
                pts.append(('bully:' + b[0], b[1]))
        for nm, p in pts:
            res['overlap_checked'] += 1
            hit = [b for b in blocks if _point_in(p, b)]
            if hit:
                res['overlap'].append('%s %s %s overlaps block %s' % (label, nm, [round(v, 1) for v in p], hit))
        if label == 'post':
            if len(info['lies']) < len(info['down']):
                res['overlap'].append('post: expected %d downed sprites, found %d' % (len(info['down']), len(info['lies'])))
            for idx, dn in enumerate(info['down']):
                res['overlap_checked'] += 1
                hit = [b for b in blocks if _point_in(dn[1], b)]
                if hit:
                    res['overlap'].append('post %s anchor %s overlaps block %s' % (dn[0], dn[1], hit))
            for l in info['lies']:
                if not l['box']:
                    res['overlap'].append('post: downed sprite box unreadable %r' % (l,))
                    continue
                res['overlap_checked'] += 1
                hit = [b for b in blocks if _rect_overlap(l['box'], b)]
                if hit:
                    res['overlap'].append('post downed %s footprint %s overlaps block %s' % (l['id'], [round(v, 1) for v in l['box']], hit))
    # (b) doorway / exit edge clipping, live
    for rid in ('hall', 'room'):
        await ev(pg, "intGo(%s)" % json.dumps(rid))
        await pg.wait_for_timeout(1000)
        info = await ev(pg, EDGE_JS)
        if isinstance(info, str):
            info = json.loads(info)
        for who in ('ryo', 'aoi'):
            box = info[who + 'Box']
            res['edge_checked'] += 1
            if not box or not info[who + 'Vis']:
                res['edge'].append('%s %s sprite missing or hidden at entry' % (rid, who))
                continue
            if rid == 'hall':
                mask_right = info['hx'][2] if (info['hx'] and info['hxShown']) else 72.0
                if box[0] < mask_right + 1:
                    res['edge'].append('hall %s sprite left %.1f clips west-exit wall/mask (right edge %.1f)' % (who, box[0], mask_right))
                wd = [d for d in info['doors'] if d['id'] == 'exit']
                for d in wd:
                    if _rect_overlap(box, d['box']):
                        res['edge'].append('hall %s sprite %s overlaps west exit door %s' % (who, [round(v, 1) for v in box], d['box']))
            else:
                for d in info['doors']:
                    if _rect_overlap(box, d['box']):
                        res['edge'].append('room %s sprite %s overlaps doorway %s %s' % (who, [round(v, 1) for v in box], d['id'], d['box']))
                if box[3] > 700:
                    res['edge'].append('room %s sprite bottom %.1f reaches the south doorway edge' % (who, box[3]))
    return res

# ---- v6.7.32 (GGD-526, Erik): activation spans must match the doors actually drawn ----
DOOR_TRIGGER_JS = r"""(function(){
  var checked = 0, issues = [], rooms = 0, town = 0;
  var ids = Object.keys(INT).sort();
  ids.forEach(function(id){
    var D = INT[id];
    if (!D || !D.spots || D.c3 || id.indexOf('c3_') === 0) return;
    try { intGo(id); }
    catch (e) { issues.push(id + ': could not enter room: ' + String(e)); return; }
    var els = Array.prototype.slice.call(document.querySelectorAll('#wimap .wprop.bdoor'));
    if (id === 'c2_town') { town += els.length; return; } /* exterior street facades, not interior N/E/W doors */
    rooms++;
    if (!W.inside || W.inside.id !== id) {
      issues.push(id + ': entered ' + (W.inside && W.inside.id));
      return;
    }
    els.forEach(function(el){
      var side = el.classList.contains('sE') ? 'E' : el.classList.contains('sW') ? 'W' : 'N';
      var did = el.dataset.bdoor || el.dataset.door || '';
      var name = id + '.' + did + ' (' + side + ')';
      var sp = D.spots.find(function(s){ return s.id === did; });
      checked++;
      if (!sp || !sp.r) { issues.push(name + ': rendered door has no interaction rectangle'); return; }
      var b = [parseFloat(el.style.left) || 0, parseFloat(el.style.top) || 0,
               parseFloat(el.style.width) || 0, parseFloat(el.style.height) || 0];
      var north = side === 'N';
      var lo = north ? b[0] : b[1], hi = lo + (north ? b[2] : b[3]);
      var t = typeof doorTrigRect === 'function' ? doorTrigRect(sp) : null;
      if (!t || t.some(function(v){ return !isFinite(v); }) || t[0] >= t[2] || t[1] >= t[3]) {
        issues.push(name + ': invalid trigger rectangle ' + JSON.stringify(t)); return;
      }
      var tl = north ? t[0] : t[1], th = north ? t[2] : t[3];
      var bad = [];
      if (Math.abs(tl - lo) > 0.5 || Math.abs(th - hi) > 0.5)
        bad.push('trigger span [' + tl + ',' + th + '] != visual span [' + lo + ',' + hi + ']');

      function pt(along, across) { return north ? [along, across] : [across, along]; }
      function hit(along, across) { var p = pt(along, across); return !!doorLip(sp, p[0], p[1]); }
      var c0 = north ? t[1] : t[0], c1 = north ? t[3] : t[2];
      var center = (lo + hi) / 2;
      var sill = side === 'E' ? c0 + Math.min(4, (c1-c0)/2) :
                 side === 'W' ? c1 - Math.min(4, (c1-c0)/2) :
                 c1 - Math.min(4, (c1-c0)/2);
      var cp = pt(center, sill);
      if (!hit(center, sill)) bad.push('visual center sill ' + JSON.stringify(cp) + ' does not trigger');

      var minA = Math.min(0, lo - 2, sp.r[north ? 0 : 1] - 2, tl - 2);
      var maxA = Math.max(north ? (D.w || 0) : (D.h || 0), hi + 2, sp.r[north ? 2 : 3] + 2, th + 2);
      var samples = [minA, maxA, lo - 1, lo, lo + 1, center, hi - 1, hi, hi + 1];
      for (var a = Math.ceil(minA); a <= maxA; a += 4) samples.push(a);
      var lines = [c0, (c0+c1)/2, c1, sill];
      var outside = [], missing = [];
      lines.forEach(function(line){
        samples.forEach(function(a){
          var h = hit(a, line);
          if ((a < lo - 0.5 || a > hi + 0.5) && h) outside.push(a);
          if (a >= lo && a <= hi && !h) missing.push(a);
        });
      });
      if (outside.length) bad.push('trigger overhangs visual door at ' + Math.min.apply(null,outside) + '..' + Math.max.apply(null,outside));
      if (missing.length) bad.push('trigger misses part of visual door at ' + Math.min.apply(null,missing) + '..' + Math.max.apply(null,missing));

      var ox = W.ryo.x, oy = W.ryo.y;
      try {
        if (doorSpot(sp)) {
          W.ryo.x = cp[0]; W.ryo.y = cp[1];
          var near = doorNear();
          if (near !== sp) bad.push('doorNear at visual center sill is ' + (near ? near.id : 'null'));
        }
        [lo - 1, hi + 1].forEach(function(a){
          var p = pt(a, sill);
          W.ryo.x = p[0]; W.ryo.y = p[1];
          if (doorNear() === sp) bad.push('doorNear selects door outside visual span at ' + a);
          if (intSpotAt(p[0], p[1]) === sp) bad.push('tap selects door outside visual span at ' + a);
        });
        if (sp._bdoorVis) {
          var tapped = intSpotAt(cp[0], cp[1]);
          if (tapped !== sp) bad.push('tap at visual center sill selects ' + (tapped ? tapped.id : 'null'));
        }
      } finally { W.ryo.x = ox; W.ryo.y = oy; }
      if (bad.length) issues.push(name + ': ' + bad.join('; '));
    });
  });
  return {checked:checked, issues:issues, rooms:rooms, town:town};
})()"""


WEST_FLOOR_ROOMS = ('hall', 'dh_art', 'dh_cafe', 'dh_field')

FLOOR_OVERLAY_JS = r"""(function(){
  function visible(e){
    var r=e.getBoundingClientRect();
    if(r.width<=0 || r.height<=0) return false;
    for(var n=e;n && n.nodeType===1;n=n.parentElement){
      var cs=getComputedStyle(n);
      if(cs.display==='none' || cs.visibility==='hidden' || cs.visibility==='collapse' || +cs.opacity===0) return false;
    }
    return true;
  }
  var I=W.inside; if(!I) return null;
  var D=INT[I.id];
  var doors=Array.prototype.map.call(document.querySelectorAll('#wimap .wprop.bdoor'),function(e){
    var side=e.classList.contains('sE')?'E':e.classList.contains('sW')?'W':'N';
    if(side==='N') return null;
    var did=e.dataset.bdoor||'';
    var sp=(D.spots||[]).find(function(s){return s.id===did;});
    var x=parseFloat(e.style.left)||0, y=parseFloat(e.style.top)||0;
    var w=parseFloat(e.style.width)||0, h=parseFloat(e.style.height)||0;
    var bottom=y+h, at=sp&&sp.at?sp.at:null;
    var floor=false;
    if(at){
      for(var dy=-12;dy<=12 && !floor;dy+=4){
        for(var dx=-40;dx<=40 && !floor;dx+=5){
          if(walkableAt(at[0]+dx,bottom+dy)) floor=true;
        }
      }
    }
    return {id:did,side:side,box:[x,y,w,h],bottom:bottom,at:at,floor:floor};
  }).filter(Boolean);

  var west=null;
  if(['hall','dh_art','dh_cafe','dh_field'].indexOf(I.id)>=0){
    var sp=(D.spots||[]).find(function(s){return s.id==='exit';});
    var samples=[];
    [390,395,400].forEach(function(y){
      var trigger=false, blocked=[];
      for(var x=40;x<=68;x+=2){
        if(sp && walkableAt(x,y) && doorLip(sp,x,y)) trigger=true;
      }
      samples.push({y:y,trigger:trigger});
    });
    var points=[['Ryo', [W.ryo.x,W.ryo.y]],['Aoi',W.aoi?[W.aoi.x,W.aoi.y]:null],['exit.at',sp&&sp.at]];
    var bad=[];
    points.forEach(function(p){
      if(!p[1]){bad.push(p[0]+' missing');return;}
      var x=p[1][0],y=p[1][1];
      if(!walkableAt(x,y) || (D.block||[]).some(function(b){return x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3];}))
        bad.push(p[0]+' blocked at '+[x,y]);
    });
    [['Ryo',W.ryo],['Aoi',W.aoi]].forEach(function(p){
      var a=p[1]; if(!a||!a.el){bad.push(p[0]+' sprite missing');return;}
      var m=/translate3d\(\s*(-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(a.el.style.transform||'');
      if(!m){bad.push(p[0]+' sprite position unreadable');return;}
      var x=+m[1],y=+m[2],w=parseFloat(a.el.style.width)||0,h=parseFloat(a.el.style.height)||0;
      if(x<0 || x+w>D.w || y<0 || y+h>D.h+8) bad.push(p[0]+' sprite clips room edge');
      doors.forEach(function(d){
        if(d.id!=='exit')return;
        var b=d.box;
        if(x<b[0]+b[2] && b[0]<x+w && y<b[1]+b[3] && b[1]<y+h) bad.push(p[0]+' entry sprite overlaps west exit');
      });
      if(I.id==='hall' && x<72) bad.push(p[0]+' entry sprite overlaps west wall');
    });
    west={samples:samples,bad:bad};
  }
  return {
    room:I.id,
    ewpatch:Array.prototype.filter.call(document.querySelectorAll('.ewpatch'),visible).length,
    hallwexit:document.querySelectorAll('.hallwexit').length,
    doors:doors,west:west,
    unique:!!(D.c2 && /^(c2_arcade|c2_j6_|c2_sento|c2_nq_sento|c2_depot|c2_nq_depot|c2_club|c2_ck|c2_gw_)/.test(I.id))
  };
})()"""

async def floor_overlay_checks(pg, ev):
    """Dec 26, 2026: backgrounds must be repainted offline; side doors must reach the floor."""
    res = {'rooms': 0, 'doors': 0, 'ewpatch': 0, 'hallwexit': 0,
           'overlay': [], 'floor': [], 'west': []}
    ids = await ev(pg, """Object.keys(INT).sort().filter(function(id){
      var D=INT[id]; return D && D.spots && !D.c3 && id.indexOf('c3_')!==0;
    })""")
    if isinstance(ids, str):
        ids = json.loads(ids)
    seen = set()
    for rid in ids:
        await ev(pg, "intGo(%s)" % json.dumps(rid))
        # Give delayed overlay creation a chance to appear.
        await pg.wait_for_timeout(450 if rid in WEST_FLOOR_ROOMS else 60)
        info = await ev(pg, FLOOR_OVERLAY_JS)
        if isinstance(info, str):
            info = json.loads(info)
        if not info or info['room'] != rid:
            res['floor'].append('%s: could not inspect room' % rid)
            continue
        seen.add(rid)
        res['rooms'] += 1
        res['ewpatch'] += info['ewpatch']
        res['hallwexit'] += info['hallwexit']
        if info['ewpatch'] or info['hallwexit']:
            res['overlay'].append('%s: visible .ewpatch=%d, .hallwexit=%d; repaint the background .webp instead' %
                                  (rid, info['ewpatch'], info['hallwexit']))
        for d in info['doors']:
            res['doors'] += 1
            name = '%s.%s (%s)' % (rid, d['id'], d['side'])
            bottom, at = d['bottom'], d['at']
            if not at:
                res['floor'].append('%s: missing approach position at' % name)
                continue
            strict = rid in WEST_FLOOR_ROOMS and d['id'] == 'exit'
            above = at[1] - bottom
            if not d['floor']:
                res['floor'].append('%s: door bottom %.1f has no walkable floor beside it' % (name, bottom))
            if strict:
                if abs(above) > 10:
                    res['floor'].append('%s: door bottom %.1f is not aligned with approach y=%.1f' % (name, bottom, at[1]))
                if abs(d['box'][0] - 2) > 0.5 or d['box'][2:] != [38, 130]:
                    res['west'].append('%s: expected wall-flush 38x130 door at x=2, got %s' % (name, d['box']))
            elif above > 30 and not info['unique']:
                res['floor'].append('%s: door bottom %.1f floats %.1fpx above approach y=%.1f' % (name, bottom, above, at[1]))
            elif bottom - at[1] > 100 and not info['unique']:
                res['floor'].append('%s: door bottom %.1f extends too far below approach y=%.1f' % (name, bottom, at[1]))
        if rid in WEST_FLOOR_ROOMS:
            if not any(d['id'] == 'exit' and d['side'] == 'W' for d in info['doors']):
                res['west'].append('%s.exit: west door missing' % rid)
            west = info['west']
            if not west:
                res['west'].append('%s.exit: approach data missing' % rid)
            else:
                for sample in west['samples']:
                    if not sample['trigger']:
                        res['west'].append('%s.exit: no walkable trigger at y=%s' % (rid, sample['y']))
                for bad in west['bad']:
                    res['west'].append('%s: %s' % (rid, bad))
    for rid in WEST_FLOOR_ROOMS:
        if rid not in seen:
            res['west'].append('%s: required room not checked' % rid)
    return res

async def run_check(all_rooms=False, painted_check=True, contact_sheet=None):
    port = serve(ROOT)
    save = json.load(open(os.path.join(ROOT, 'tools', 'testenv', 'hhtools', 'save_c1.json')))
    errs = []
    stray = []
    doubled = []
    lock_failures = []
    wall_gaps = []
    painted_flags = []
    painted_checked = 0
    sheet_count = 0
    wall_offsets = []
    rooms_checked = 0
    doors_checked = 0

    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, port, ROOT, errs, save=save, dsf=1)
        await boot(pg, cont=True)

        target_js = 'null' if all_rooms else json.dumps(THREE_BLDG_ROOMS)
        audit = await ev(pg, f"""(function(){{
          var targets = {target_js};
          var ids = targets || Object.keys(INT).sort();
          var out = [];
          for (var i = 0; i < ids.length; i++) {{
            var id = ids[i], D = INT[id];
            if (!D || !D.spots || D.c3 || id.indexOf('c3_') === 0) continue;
            intGo(id);
            var els = Array.prototype.slice.call(document.querySelectorAll('#wimap .wprop.bdoor, #wimap .wprop.bsill'));
            var items = [];
            for (var j = 0; j < els.length; j++) {{
              var el = els[j];
              var did = el.dataset.bdoor || el.dataset.door || '';
              var sp = (D.spots || []).find(function(s){{ return s.id === did; }});
              var l = parseFloat(el.style.left) || 0, t = parseFloat(el.style.top) || 0;
              var w = parseFloat(el.style.width) || 0, h = parseFloat(el.style.height) || 0;
              var side = el.classList.contains('sE') ? 'E' : el.classList.contains('sW') ? 'W' : el.classList.contains('bsill') ? 'S' : (id==='c2_town'?'T':'N');
              var bEl = el.querySelector('b');
              items.push({{
                id: did, side: side, box: [l, t, w, h],
                spr: sp && sp.r ? sp.r : null,
                lk: bEl ? bEl.className : null
              }});
            }}
            var lchains = document.querySelectorAll('#wimap .lchain').length;
            out.push({{ room: id, doors: items, lchains: lchains }});
          }}
          return out;
        }})()""")
        if isinstance(audit, str):
            audit = json.loads(audit)

        # Wall attachment: ewpatch loads asynchronously, so re-enter each room and wait.
        attach = []
        room_ids = [r['room'] for r in audit]
        for rid in room_ids:
            await ev(pg, "intGo(%s)" % json.dumps(rid))
            await pg.wait_for_timeout(450)
            info = await ev(pg, """(function(){
              var I=W.inside; if(!I) return null;
              var doors=Array.prototype.map.call(document.querySelectorAll('#wimap .wprop.bdoor'), function(e){
                var side = e.classList.contains('sE') ? 'E' : e.classList.contains('sW') ? 'W' : 'N';
                return {id:e.dataset.bdoor||'', side:side, cls:e.className,
                  box:[parseFloat(e.style.left)||0, parseFloat(e.style.top)||0, parseFloat(e.style.width)||0, parseFloat(e.style.height)||0]};
              });
              var patches=Array.prototype.map.call(document.querySelectorAll('#wimap .ewpatch'), function(p){
                return [parseFloat(p.style.left)||0, parseFloat(p.style.top)||0, parseFloat(p.style.width)||0, parseFloat(p.style.height)||0];
              });
              return {room:I.id, doors:doors, patches:patches};
            })()""")
            if isinstance(info, str):
                info = json.loads(info)
            if info:
                attach.append(info)

        for r in attach:
            for d in r['doors']:
                cls = d['cls'] or ''
                if d['side'] not in ('E', 'W'):
                    continue
                if 'vside' not in cls.split():
                    continue
                if d['box'][2] > 46:
                    continue  # double / unique wide side doors
                bx, by, bw, bh = d['box']
                overhang = 0
                for pbox in r['patches']:
                    px, py, pw, ph = pbox
                    oy = min(by + bh, py + ph) - max(by, py)
                    if oy < 8:
                        continue
                    # patch must overlap this door horizontally or sit just beside it
                    if px > bx + bw + 8 or px + pw < bx - 8:
                        continue
                    if d['side'] == 'W' and px < bx - 0.5:
                        overhang = max(overhang, bx - px)
                    if d['side'] == 'E' and px + pw > bx + bw + 0.5:
                        overhang = max(overhang, (px + pw) - (bx + bw))
                wall_offsets.append(f"{r['room']}.{d['id']} {d['side']} wall_side_patch_overhang={overhang:.1f} door={[round(v,1) for v in d['box']]}")
                if overhang > 0.5:
                    wall_gaps.append(f"{r['room']}.{d['id']} ({d['side']}): ewpatch extends {overhang:.1f}px past the wall-side edge")
            if r['room'] == 'dl_ante':
                gw = [d for d in r['doors'] if d['id'] == 'gW']
                if not gw or abs(gw[0]['box'][0] - 124) > 0.5:
                    wall_gaps.append(f"dl_ante.gW left edge is not flush on the bookshelf (expected 124, got {gw[0]['box'] if gw else None})")

        for r in audit:
            rooms_checked += 1
            ds = r['doors']
            seen_ids = set()
            for idx, d in enumerate(ds):
                doors_checked += 1
                did = d['id']
                if did in seen_ids:
                    doubled.append(f"{r['room']}.{did}: duplicate bdoor element")
                seen_ids.add(did)
                bx, by, bw, bh = d['box']
                spr = d['spr']
                if spr and d['side'] in ('N', 'E', 'W'):
                    cx, cy = bx + bw / 2, by + bh / 2
                    scx, scy = (spr[0] + spr[2]) / 2, (spr[1] + spr[3]) / 2
                    dx, dy = abs(cx - scx), abs(cy - scy)
                    # North-wall doors can sit on the painted frame while the walk-up trigger
                    # stays on the floor in front of that frame (c2_sento.nq_w_staff: dx=14, dy=82).
                    # Allow that when the x-center is within 24px of the trigger center and the
                    # door bottom is within 60px of the trigger's top edge.
                    north_floor_ok = False
                    if d['side'] == 'N':
                        bottom_gap = abs((by + bh) - spr[1])
                        if dx <= 24 and bottom_gap <= 60:
                            north_floor_ok = True
                    if (dx > 42 or dy > 55) and not north_floor_ok:
                        stray.append(f"{r['room']}.{did} ({d['side']}): dx={dx:.0f} dy={dy:.0f} box={d['box']} spr={spr}")
                # Check overlap between two distinct bdoors in same room
                for d2 in ds[idx+1:]:
                    b2x, b2y, b2w, b2h = d2['box']
                    ox = min(bx + bw, b2x + b2w) - max(bx, b2x)
                    oy = min(by + bh, b2y + b2h) - max(by, b2y)
                    if ox > 8 and oy > 8:
                        doubled.append(f"{r['room']}: overlap {did} & {d2['id']} ({ox:.0f}x{oy:.0f})")
            # Check dl_gallery unique sub-boss chain lock has no redundant CSS b.chain
            if r['room'] == 'dl_gallery':
                gn = [x for x in ds if x['id'] == 'gN']
                if gn and gn[0]['lk'] is not None:
                    doubled.append(f"dl_gallery.gN: redundant CSS lock {gn[0]['lk']} over unique dl_chain")

        # Live behavioral checks on the 3 buildings
        # 1. Story-locked doors: am_hall.gN shows b.noent when murals<3, disappears when murals==3
        st_art = await ev(pg, """(function(){
          var aS = artS(); aS.mur = {};
          intGo('am_hall');
          var before = document.querySelector('#wimap .wprop.bdoor[data-bdoor="gN"] b');
          var bCls = before ? before.className : null;
          aS.mur = { m_clay:1, m_print:1, m_band:1 };
          intGo('am_hall');
          var after = document.querySelector('#wimap .wprop.bdoor[data-bdoor="gN"] b');
          return { before: bCls, after: after ? after.className : null };
        })()""")
        if isinstance(st_art, str): st_art = json.loads(st_art)
        if st_art.get('before') != 'noent' or st_art.get('after') is not None:
            lock_failures.append(f"am_hall.gN story lock mismatch: {st_art}")

        # 2. Story-locked hall.tdoor shows b.noent before nurseDone, disappears after
        st_hall = await ev(pg, """(function(){
          var nd0 = SAVE.sc && SAVE.sc.nurse;
          SAVE.sc = SAVE.sc || {}; SAVE.sc.nurse = 0;
          intGo('hall');
          var before = document.querySelector('#wimap .wprop.bdoor[data-bdoor="tdoor"] b');
          var bCls = before ? before.className : null;
          SAVE.sc.nurse = 1;
          intGo('hall');
          var after = document.querySelector('#wimap .wprop.bdoor[data-bdoor="tdoor"] b');
          SAVE.sc.nurse = nd0;
          return { before: bCls, after: after ? after.className : null };
        })()""")
        if isinstance(st_hall, str): st_hall = json.loads(st_hall)
        if st_hall.get('before') != 'noent' or st_hall.get('after') is not None:
            lock_failures.append(f"hall.tdoor story lock mismatch: {st_hall}")

        # 3. Key-locked dl_stacks.gN: padlock stays visible WITH key, falls off on interact, swings outward, enters dl_office, persists open_okey
        await ev(pg, """(function(){
          var S = libS();
          S.okey = 1; S.e = S.e || {}; delete S.e.open_okey;
          intGo('dl_stacks');
          W.ryo.x = 182; W.ryo.y = 180; place(W.ryo, 0);
          return 1;
        })()""")
        pad_with_key = await ev(pg, """(function(){
          var b = document.querySelector('#wimap .wprop.bdoor[data-bdoor="gN"] b');
          return b ? b.className : null;
        })()""")
        if pad_with_key != 'pad':
            lock_failures.append(f"dl_stacks.gN padlock disappeared on key pickup! got={pad_with_key}")

        # Trigger interact on dl_stacks.gN
        await ev(pg, "ch1Act('gN'); 1")
        await pg.wait_for_timeout(180)
        mid_slide = await ev(pg, """(function(){
          var b = document.querySelector('#wimap .wprop.bdoor[data-bdoor="gN"] b');
          return b ? b.className : null;
        })()""")
        await pg.wait_for_timeout(520)
        mid_swing = await ev(pg, """(function(){
          var el = document.querySelector('#wimap .wprop.bdoor[data-bdoor="gN"]');
          return el ? el.className : null;
        })()""")
        await pg.wait_for_timeout(900)
        end_state = await ev(pg, """(function(){
          return { room: W.inside && W.inside.id, open_okey: !!(libS().e && libS().e.open_okey) };
        })()""")
        if isinstance(end_state, str): end_state = json.loads(end_state)
        if not (mid_slide and 'slide' in mid_slide):
            lock_failures.append(f"dl_stacks.gN padlock did not animate slide/drop: {mid_slide}")
        if not (mid_swing and 'swing' in mid_swing):
            lock_failures.append(f"dl_stacks.gN door did not swing outward: {mid_swing}")
        if end_state.get('room') != 'dl_office' or not end_state.get('open_okey'):
            lock_failures.append(f"dl_stacks.gN did not transition/persist open_okey: {end_state}")


        painted_flags = []
        painted_checked = 0
        if painted_check:
            js = open(os.path.join(os.path.dirname(__file__), 'painted_bg.js')).read()
            for rid in room_ids:
                await ev(pg, "try{intGo(%s)}catch(e){}" % json.dumps(rid))
                await pg.wait_for_timeout(180)
                info = await pg.evaluate(js)
                if isinstance(info, str):
                    try:
                        info = json.loads(info)
                    except Exception:
                        info = None
                if not info:
                    continue
                for d in info.get('doors') or []:
                    painted_checked += 1
                    if d.get('glass', 0) >= 12:
                        painted_flags.append("%s.%s: painted door glass above overlay (%s/%s) box=%s src=%s" % (rid, d.get('id'), d.get('glass'), d.get('tot'), d.get('box'), info.get('src')))

        sheet_count = 0
        if contact_sheet:
            from PIL import Image, ImageDraw, ImageFont
            crops = []
            for rid in room_ids:
                await ev(pg, "try{intGo(%s)}catch(e){}" % json.dumps(rid))
                await pg.wait_for_timeout(220)
                doors = await ev(pg, """Array.prototype.map.call(document.querySelectorAll('#wimap .wprop.bdoor'), function(e){
                  return {id:e.dataset.bdoor||'', box:[parseFloat(e.style.left)||0,parseFloat(e.style.top)||0,parseFloat(e.style.width)||0,parseFloat(e.style.height)||0]};
                })""")
                if isinstance(doors, str):
                    doors = json.loads(doors)
                if not isinstance(doors, list):
                    continue
                for d in doors:
                    box = d['box']
                    cx = box[0] + box[2] / 2
                    cy = box[1] + box[3] + 70
                    await ev(pg, """(function(){
                      W.ryo.x=%f; W.ryo.y=%f; place(W.ryo,0);
                      if(W.ryo.el) W.ryo.el.style.visibility='hidden';
                      if(W.aoi&&W.aoi.el) W.aoi.el.style.visibility='hidden';
                      return 1;
                    })()""" % (cx, cy))
                    await pg.wait_for_timeout(1250)
                    meta = await ev(pg, """(function(){
                      var h=document.getElementById('wimap'); var hr=h.getBoundingClientRect();
                      var e=document.querySelector('#wimap .wprop.bdoor[data-bdoor=%s]');
                      if(!e) return null;
                      return {box:[parseFloat(e.style.left)||0,parseFloat(e.style.top)||0,parseFloat(e.style.width)||0,parseFloat(e.style.height)||0],
                        map:[hr.left,hr.top,hr.width,hr.height,h.offsetWidth,h.offsetHeight]};
                    })()""" % json.dumps(d['id']))
                    if isinstance(meta, str):
                        meta = json.loads(meta)
                    if not meta:
                        continue
                    tmp = '/tmp/door_sheet_crop.png'
                    await pg.screenshot(path=tmp)
                    im = Image.open(tmp).convert('RGB')
                    ml, mt, mw, mh, ow, oh = meta['map']
                    sx = mw / ow
                    sy = mh / oh
                    x, y, w, hh = meta['box']
                    def X(wx, ml=ml, sx=sx):
                        return (ml + wx * sx)
                    def Y(wy, mt=mt, sy=sy):
                        return (mt + wy * sy)
                    crop = im.crop((max(0, int(X(x - 28))), max(0, int(Y(max(0, y - 36)))), min(im.width, int(X(x + w + 28))), min(im.height, int(Y(y + hh + 28)))))
                    if crop.width < 4 or crop.height < 4:
                        continue
                    crops.append(("%s.%s %dx%d" % (rid, d['id'], round(w), round(hh)), crop))
            cols = 6
            cell_w, cell_h = 280, 320
            rows = max(1, (len(crops) + cols - 1) // cols)
            sheet = Image.new('RGB', (cols * cell_w, rows * cell_h), (16, 14, 18))
            dr = ImageDraw.Draw(sheet)
            try:
                font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
            except Exception:
                font = ImageFont.load_default()
            for i, (label, crop) in enumerate(crops):
                rr, cc = divmod(i, cols)
                maxw, maxh = cell_w - 12, cell_h - 36
                scale = min(maxw / crop.width, maxh / crop.height, 2.0)
                shown = crop.resize((max(1, int(crop.width * scale)), max(1, int(crop.height * scale))), Image.NEAREST)
                ox = cc * cell_w + (cell_w - shown.width) // 2
                oy = rr * cell_h + 28 + (maxh - shown.height) // 2
                sheet.paste(shown, (ox, oy))
                dr.text((cc * cell_w + 6, rr * cell_h + 6), label, fill=(255, 236, 190), font=font)
            os.makedirs(os.path.dirname(os.path.abspath(contact_sheet)) or '.', exist_ok=True)
            sheet.save(contact_sheet)
            sheet_count = len(crops)

        trigger_audit = await ev(pg, DOOR_TRIGGER_JS)
        if isinstance(trigger_audit, str):
            trigger_audit = json.loads(trigger_audit)
        trigger_issues = trigger_audit['issues']
        if not trigger_audit['checked']:
            trigger_issues.append('no rendered North, East, or West doors were checked')

        interior = await interior_checks(pg, ev, errs)
        floor_overlay = await floor_overlay_checks(pg, ev)

        await b.close()

    sync_checked, sync_issues, sync_skipped = sprite_sync_check(ROOT)
    seam_checked, wkit_checked, seam_issues = room_repaint_seam_check(ROOT)

    print(f"DOOR INTEGRITY CHECK ({'ALL' if all_rooms else '3-BLDG'})")
    print(f"  rooms_checked={rooms_checked} doors_checked={doors_checked}")
    print(f"  stray_doors={len(stray)} doubled_doors={len(doubled)} lock_failures={len(lock_failures)} wall_gaps={len(wall_gaps)} painted_flags={len(painted_flags)} pageerrors={len(errs)}")
    print(f"  painted_checked={painted_checked}")
    if contact_sheet:
        print(f"  contact_sheet={contact_sheet} doors={sheet_count}")
    print(f"  wall_attachment_offsets={len(wall_offsets)}")
    for x in wall_offsets:
        print("  WALL:", x)
    for x in stray: print("  STRAY:", x)
    for x in doubled: print("  DOUBLED:", x)
    for x in lock_failures: print("  LOCK_FAIL:", x)
    for x in wall_gaps: print("  WALL_GAP:", x)
    for x in painted_flags: print("  PAINTED:", x)
    for x in errs: print("  PAGEERR:", x)

    print(f"  interior_overlap_checked={interior['overlap_checked']} interior_overlaps={len(interior['overlap'])}")
    print(f"  edge_clip_checked={interior['edge_checked']} edge_clips={len(interior['edge'])}")
    print(f"  lie_sprite_sync_checked={sync_checked} lie_sprite_sync_issues={len(sync_issues)} lie_sprite_no_hashed_copy={len(sync_skipped)}")
    for x in interior['overlap']: print("  INTERIOR_OVERLAP:", x)
    for x in interior['edge']: print("  EDGE_CLIP:", x)
    for x in sync_issues: print("  SPRITE_SYNC:", x)
    print(f"  door_triggers_checked={trigger_audit['checked']} door_trigger_rooms={trigger_audit['rooms']} door_trigger_issues={len(trigger_issues)} town_facades_skipped={trigger_audit['town']}")
    for x in trigger_issues: print("  DOOR_TRIGGER:", x)
    print(f"  floor_overlay_rooms={floor_overlay['rooms']} side_doors_floor_checked={floor_overlay['doors']}")
    print(f"  visible_ewpatch={floor_overlay['ewpatch']} hallwexit={floor_overlay['hallwexit']} side_door_floor={len(floor_overlay['floor'])} west_exit_access={len(floor_overlay['west'])}")
    for key, label in [('overlay', 'RUNTIME_OVERLAY'), ('floor', 'SIDE_DOOR_FLOOR'), ('west', 'WEST_EXIT_ACCESS')]:
        for x in floor_overlay[key]:
            print(f"  {label}: {x}")
    issues = len(stray) + len(doubled) + len(lock_failures) + len(wall_gaps) + len(painted_flags) + len(errs) + len(interior['overlap']) + len(interior['edge']) + len(sync_issues) + len(trigger_issues)
    print(f'  room_repaint_seam_checked={seam_checked} wkitbg_sync_checked={wkit_checked} room_repaint_seam_issues={len(seam_issues)}')
    for x in seam_issues: print('  REPAINT_SEAM:', x)
    issues += len(floor_overlay['overlay']) + len(floor_overlay['floor']) + len(floor_overlay['west']) + len(seam_issues)
    print(f"DOOR INTEGRITY CHECK: issues={issues}")

    ok = (issues == 0)
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--painted-check', action='store_true', help='Inspect background glass above north door overlays (also runs by default)')
    ap.add_argument('--no-painted-check', action='store_true')
    ap.add_argument('--contact-sheet', default=None)
    args = ap.parse_args()
    asyncio.run(run_check(all_rooms=args.all, painted_check=not args.no_painted_check, contact_sheet=args.contact_sheet))
