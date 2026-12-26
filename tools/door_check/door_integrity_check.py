#!/usr/bin/env python3
"""Automated door integrity gate for The Blade and the Flame.
Asserts 0 orphan/stray doors, 0 doubled/overlapping door layers,
key-locked padlock persistence + fall-off, story-locked noent natural disappear,
and preserved unique sub-boss doors.
"""
import sys, os, json, asyncio, argparse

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

        await b.close()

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

    ok = (len(stray) == 0 and len(doubled) == 0 and len(lock_failures) == 0 and len(wall_gaps) == 0 and len(painted_flags) == 0 and len(errs) == 0)
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--painted-check', action='store_true', help='Inspect background glass above north door overlays (also runs by default)')
    ap.add_argument('--no-painted-check', action='store_true')
    ap.add_argument('--contact-sheet', default=None)
    args = ap.parse_args()
    asyncio.run(run_check(all_rooms=args.all, painted_check=not args.no_painted_check, contact_sheet=args.contact_sheet))
