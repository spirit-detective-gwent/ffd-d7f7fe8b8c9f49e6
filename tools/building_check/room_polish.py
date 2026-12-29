#!/usr/bin/env python3
"""Room polish & door/furniture prevention checks (v6.7.23, Erik Dec 24, 2026).

Checks:
  1. interior_door_fade                   -- interior door transitions wrap c2Go in intFade
  2. door_spawn_beside_arrival_door       -- connecting door arrival spawns sit beside the matching door & are walkable
  3. connecting_door_side_matches_exterior -- Hase Repair (LEFT) right-wall door <-> Minato-so (RIGHT) left-wall door
  4. door_on_wall_and_standard_size       -- framed back-wall doors (s2_stair) sit on wall (y2 <= 250) at standard size
  5. no_painted_box_behind_framed_door    -- S2P.minaLobby has no old #1a1520 painted box behind framed door
  6. furniture_solid                      -- floor furniture footprints across all 10 rooms are solid in INT[room].G
  7. counter_talk_reachable               -- Kitsune Udon counter talk [640,455] & Koji [810,540] + key talk spots walkable
  8. plant_gap                            -- shared plant() helpers & Coin Laundry plant anchor leaves into pot + mop bucket shadow
  9. duplicate_door                       -- FFF_BDOOR_ALL skips canvas-painted s2_to_lobby/s2_to_shop, fixes hall/dl_ante W doors,
                                             clamps train odoor, aligns c2_j6_kara booths & flushes E/W doors to room walls

Standalone: python3 tools/building_check/room_polish.py [--site DIR]
"""
import asyncio, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

LIVE_JS = r"""(function(){
  var out = { furn: [], talk: [], spawns: [], doors: [] };
  function solid(D, x, y) {
    if (!D) return null;
    if (!D.G || !D.G.g) { try { D.G = intGrid(D); } catch (e) { return null; } }
    var G = D.G, c = D.cell || 15;
    var gx = Math.floor(x / c), gy = Math.floor(y / c);
    if (gx < 0 || gy < 0 || gx >= G.gw || gy >= G.gh) return true;
    return !!G.g[gy * G.gw + gx];
  }

  /* 6. furniture_solid: probe center of each floor prop across all 10 rooms */
  var FURN_PROBES = [
    ['c2_nq_udon', 'udon_stool_0', 260, 466],
    ['c2_nq_udon', 'udon_stool_3', 590, 466],
    ['c2_nq_udon', 'udon_stool_6', 920, 466],
    ['c2_j6_ramen', 'ramen_stool_0', 250, 408],
    ['c2_j6_ramen', 'ramen_stool_7', 950, 408],
    ['c2_j6_ramen', 'ramen_stool_side1', 1120, 448],
    ['c2_j6_ramen', 'ramen_stool_side2', 1120, 528],
    ['c2_nq_mshop', 'mshop_stool', 890, 542],
    ['c2_nq_mshop', 'mshop_bike', 510, 650],
    ['c2_nq_mshop', 'mshop_drum', 220, 710],
    ['c2_nq_mshop', 'mshop_creeper', 195, 800],
    ['c2_nq_mina', 'mina_ficus', 180, 345],
    ['c2_nq_mina', 'mina_palm', 1128, 620],
    ['c2_nq_gar', 'gar_chair', 620, 770],
    ['c2_nq_gar', 'gar_stool', 900, 800],
    ['c2_nq_dyard', 'dyard_stool1', 560, 740],
    ['c2_nq_dyard', 'dyard_stool2', 560, 760],
    ['c2_nq_dclock', 'dclock_stool', 760, 740],
    ['c2_nq_dloft', 'dloft_stool1', 520, 720],
    ['c2_nq_dloft', 'dloft_stool2', 900, 680],
    ['c2_nq_sentoU', 'sentoU_plant', 1120, 1288],
    ['c2_j6_ckoff', 'ckoff_chair', 500, 278],
    ['c2_j6_ckoff', 'ckoff_plant', 740, 288]
  ];
  FURN_PROBES.forEach(function(p) {
    var D = INT[p[0]];
    out.furn.push({ room: p[0], id: p[1], solid: solid(D, p[2], p[3]) });
  });

  /* 7. counter_talk_reachable */
  var TALK_PROBES = [
    ['c2_nq_udon', 'counter_talk', 640, 455],
    ['c2_nq_udon', 'koji', 810, 540],
    ['c2_j6_ramen', 'ramen_order', 640, 440],
    ['c2_nq_mshop', 'hase_talk', 950, 535],
    ['c2_nq_mshop', 'from_lobby_spawn', 1090, 650],
    ['c2_nq_mina', 'from_shop_spawn', 190, 650],
    ['c2_nq_mina', 'mori_talk', 715, 455],
    ['c2_nq_mina', 'ss_24_card', 420, 778],
    ['c2_j6_ckoff', 'ck_tv', 690, 290]
  ];
  TALK_PROBES.forEach(function(p) {
    var D = INT[p[0]];
    out.talk.push({ room: p[0], id: p[1], walkable: solid(D, p[2], p[3]) === false });
  });

  /* 2 & 3 & 4. Minato-so / Hase Repair door geometry & spawns */
  var DM = INT.c2_nq_mshop, DL = INT.c2_nq_mina;
  var dToLob = DM && DM.spots && DM.spots.filter(function(s){ return s.id === 's2_to_lobby'; })[0];
  var dToShop = DL && DL.spots && DL.spots.filter(function(s){ return s.id === 's2_to_shop'; })[0];
  var dStair = DL && DL.spots && DL.spots.filter(function(s){ return s.id === 's2_stair'; })[0];
  out.doors = {
    mshop_to_lobby: dToLob ? dToLob.r : null,
    mina_to_shop: dToShop ? dToShop.r : null,
    mina_stair: dStair ? dStair.r : null,
    mshop_spawn_walkable: solid(DM, 1090, 650) === false,
    mina_spawn_walkable: solid(DL, 190, 650) === false
  };

  /* 9. duplicate_door (live): even with TRANS populated, no .bdoor overlay on the canvas-painted connecting doors */
  out.trans = { s2_to_lobby: (typeof TRANS !== 'undefined') ? !!TRANS.s2_to_lobby : null,
                s2_to_shop: (typeof TRANS !== 'undefined') ? !!TRANS.s2_to_shop : null };
  return out;
})()"""


def static_checks(site):
    idx = os.path.join(site, 'index.html')
    src = open(idx, encoding='utf-8').read()
    items = []

    # 1. interior_door_fade
    fade_targets = {
        's2_to_lobby': r"if\s*\(\s*a\s*===\s*'s2_to_lobby'\s*\)\s*\{\s*intFade\(",
        's2_to_shop': r"if\s*\(\s*a\s*===\s*'s2_to_shop'\s*\)\s*\{\s*intFade\(",
        'ca_hd_door': r"CA\.ACT\.ca_hd_door\s*=[^\n]*intFade\(",
        'backGo': r"function\s+backGo\([^\n]*intFade\(",
        'backGo2': r"function\s+backGo2\([^\n]*intFade\(",
        'club_back_door': r"key:\s*'back:door'[^\n]*intFade\(",
        'bathDoor': r"function\s+bathDoor\([^\n]*\n[^\n]*\n[^\n]*intFade\(",
    }
    miss_fade = [k for k, pat in fade_targets.items() if not re.search(pat, src)]
    items.append(('interior_door_fade', 'PASS' if not miss_fade else 'FAIL',
                  'all 7 interior doors wrapped in intFade' if not miss_fade else 'missing intFade: ' + ','.join(miss_fade)))

    # 5. no_painted_box_behind_framed_door
    m_start = src.find('S2P.minaLobby = function')
    m_end = src.find('S2P.battleBridge = function', m_start) if m_start > 0 else -1
    mina_chunk = src[m_start:m_end] if m_start > 0 and m_end > m_start else ''
    has_old_box = '#1a1520' in mina_chunk
    items.append(('no_painted_box_behind_framed_door', 'PASS' if not has_old_box else 'FAIL',
                  'no #1a1520 box behind framed door' if not has_old_box else 'old #1a1520 box still in S2P.minaLobby'))

    # 8. plant_gap
    bad_shared_plant = "y - 40 * s + Math.sin(a) * 30 * s" in src
    bad_laundry_plant = "236 + Math.sin(an) * 30" in src
    has_mop_shadow = "g.ellipse(1150, 651, 32, 9" in src
    pg_errs = []
    if bad_shared_plant: pg_errs.append('shared plant() still has floating leaf gap')
    if bad_laundry_plant: pg_errs.append('Coin Laundry plant still has 37px gap')
    if not has_mop_shadow: pg_errs.append('Coin Laundry mop bucket missing floor shadow')
    items.append(('plant_gap', 'PASS' if not pg_errs else 'FAIL',
                  'shared plant(), Minato-so & Coin Laundry plants grounded + mop bucket shadow' if not pg_errs else '; '.join(pg_errs)))

    # 9. duplicate_door
    dd_errs = []
    if "s2_to_lobby: 1, s2_to_shop: 1," in src:
        dd_errs.append('FFF_BDOOR_ALL still stamps duplicate overlays on s2_to_lobby/s2_to_shop')
    # v6.7.23: TRANS.s2_to_lobby / TRANS.s2_to_shop are set, so removing them from EXTRA_DOOR_IDS is not enough;
    # require an explicit SKIP_BDOOR_IDS set that is checked before any .bdoor element is created.
    b0 = src.find('/* @@BDOOR_ALL_BEGIN */'); b1 = src.find('/* @@BDOOR_ALL_END */')
    bd = src[b0:b1] if b0 >= 0 and b1 > b0 else ''
    if not re.search(r"var\s+SKIP_BDOOR_IDS\s*=\s*\{[^}]*s2_to_lobby:\s*1[^}]*s2_to_shop:\s*1", bd):
        dd_errs.append('FFF_BDOOR_ALL missing SKIP_BDOOR_IDS { s2_to_lobby, s2_to_shop }')
    bi = bd.find('D.spots.forEach(function (sp) {')
    be = bd.find("document.createElement('i')", bi) if bi >= 0 else -1
    if bi < 0 or be < 0 or 'SKIP_BDOOR_IDS[sp.id]' not in bd[bi:be]:
        dd_errs.append('build() does not skip SKIP_BDOOR_IDS before creating .bdoor elements')
    # The v6.7.23 boxFor cover was removed in v6.7.30 after world/int_hall.webp was repainted.
    # The west exit is checked live below (hall_west_exit), against the rendered room.
    if "if (sp.id === 'gW') return 'W';" not in src:
        dd_errs.append('wallOf missing explicit gW/gE/gN/gS directional check')
    if "D.id === 'c2_j6_kara' && /^j6_kara_b[234]$/.test(sp.id)" not in src:
        dd_errs.append('boxFor missing c2_j6_kara booth North alignment')
    if "D.id === 'train' && sp.id === 'odoor'" not in src:
        dd_errs.append('boxFor missing train odoor North wall clamp')
    items.append(('duplicate_door', 'PASS' if not dd_errs else 'FAIL',
                  'FFF_BDOOR_ALL aligned flush to room walls, directional W/E/N fixed, zero duplicate overlays' if not dd_errs else '; '.join(dd_errs)))

    return items



async def hall_west_exit(pg, J, site):
    """Live School Hallway west exit: one 38x130 door, no cover overlay, wall matches baked art."""
    import io
    from PIL import Image
    fails = []
    # room_polish boots Chapter 2, which can leave the silhouette intro over the hallway.
    await pg.evaluate("() => { if (window.FFF_SILINTRO_STOP) window.FFF_SILINTRO_STOP(); }")
    await J(pg, "(function(){try{SAVE.intro=1;W.tut=false;W.dlg=false;W.cut=false;clearRoam();}catch(e){} try{c2Leave();}catch(e2){} return 1})()")
    await pg.wait_for_timeout(1200)
    await pg.evaluate("() => { if (window.FFF_SILINTRO_STOP) window.FFF_SILINTRO_STOP(); }")
    await J(pg, "(function(){try{SAVE.chapter=1;SAVE.intro=1;}catch(e){} intGo('hall'); return 1})()")
    await pg.wait_for_timeout(1800)
    await pg.evaluate("() => { if (window.FFF_SILINTRO_STOP) window.FFF_SILINTRO_STOP(); }")
    await J(pg, "(function(){try{W.ryo.x=180;W.ryo.y=520;if(W.aoi){W.aoi.x=250;W.aoi.y=560;}place(W.ryo,0);if(W.aoi)place(W.aoi,0);camera(true);}catch(e){} return 1})()")
    await pg.wait_for_timeout(700)
    info = await J(pg, r"""(function(){
      var m = document.getElementById('wimap');
      if (!m || !W.inside || W.inside.id !== 'hall') return {err: 'not in hall', inside: W.inside && W.inside.id};
      var doors = [].slice.call(m.querySelectorAll('.wprop.bdoor')).filter(function(e){ return (e.dataset.bdoor || '') === 'exit'; });
      var d = doors[0];
      var mr = m.getBoundingClientRect();
      var cs = m.style.transform || '';
      var tx = null, ty = null, scale = null;
      var ti = cs.indexOf('translate3d(');
      if (ti >= 0) { var parts = cs.slice(ti + 12).split(','); tx = parseFloat(parts[0]); ty = parseFloat(parts[1]); }
      var si = cs.indexOf('scale(');
      if (si >= 0) scale = parseFloat(cs.slice(si + 6));
      return {
        inside: W.inside.id,
        n: doors.length,
        w: d ? parseFloat(d.style.width) : null,
        h: d ? parseFloat(d.style.height) : null,
        left: d ? parseFloat(d.style.left) : null,
        top: d ? parseFloat(d.style.top) : null,
        hallwexit: document.querySelectorAll('.hallwexit').length,
        ewpatch: document.querySelectorAll('.ewpatch').length,
        map: [mr.x, mr.y, mr.width, mr.height],
        tx: tx,
        ty: ty,
        scale: scale || (mr.width / 2030)
      };
    })()""")
    if not isinstance(info, dict) or info.get('err'):
        return 'FAIL', 'could not enter School Hallway: %s' % (info,)
    if info.get('n') != 1:
        fails.append('expected exactly one west exit door, found %s' % info.get('n'))
    if info.get('w') != 38 or info.get('h') != 130:
        fails.append('west exit door is %sx%s, expected 38x130' % (info.get('w'), info.get('h')))
    if info.get('hallwexit') or info.get('ewpatch'):
        fails.append('overlay present: .hallwexit=%s .ewpatch=%s' % (info.get('hallwexit'), info.get('ewpatch')))

    shot = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
    baked = Image.open(os.path.join(site, 'world', 'int_hall.webp')).convert('RGB')
    dpr = shot.size[0] / 390.0
    scale = float(info.get('scale') or 1)
    mx, my = info['map'][0], info['map'][1]
    # Old pale-blue panel, art px, world = art/2. Sample the gray west wall around the door,
    # skipping the door sprite itself and any character.
    samples = []
    for art_x, art_y in (
        (24, 180), (70, 180), (90, 220),
        (70, 470), (90, 520), (40, 900), (80, 980),
        (60, 1100), (90, 1240), (30, 1280),
    ):
        wx, wy = art_x / 2.0, art_y / 2.0
        # skip door footprint
        if info.get('left') is not None:
            if info['left'] - 2 <= wx <= info['left'] + info['w'] + 2 and info['top'] - 2 <= wy <= info['top'] + info['h'] + 2:
                continue
        sx = (mx + wx * scale) * dpr
        sy = (my + wy * scale) * dpr
        if sx < 1 or sy < 1 or sx >= shot.size[0] - 1 or sy >= shot.size[1] - 1:
            samples.append(('offscreen', art_x, art_y, round(sx, 1), round(sy, 1)))
            continue
        rp = shot.getpixel((int(round(sx)), int(round(sy))))
        bp = baked.getpixel((art_x, art_y))
        diff = sum(abs(rp[i] - bp[i]) for i in range(3))
        pale = rp[2] > rp[0] + 18 and rp[2] > rp[1] + 8 and rp[2] > 120
        samples.append((diff, pale, rp, bp, art_x, art_y))
    bad = [s for s in samples if s[0] == 'offscreen' or (isinstance(s[0], int) and (s[0] > 36 or s[1]))]
    if bad:
        fails.append('west wall panel region differs from baked art or is pale blue: %s' % (bad[:6],))
    if not samples:
        fails.append('no panel samples')
    note = 'west exit doors=%s size=%sx%s overlays hallwexit=%s ewpatch=%s samples=%d' % (
        info.get('n'), info.get('w'), info.get('h'), info.get('hallwexit'), info.get('ewpatch'), len(samples))
    if fails:
        return 'FAIL', '; '.join(fails) + '; ' + note
    return 'PASS', note + '; rendered wall matches baked world/int_hall.webp, no pale-blue panel'


async def check(pg, J, site, add):
    res_ref = []
    def add2(n, s_, i):
        res_ref.append([n, s_, i])
    for name, st, info in static_checks(site):
        add2(name, st, info)
    data = await J(pg, LIVE_JS)
    if not isinstance(data, dict):
        add2('room_polish_live', 'FAIL', 'LIVE_JS returned non-dict: ' + str(data)[:120])
        for n_, s_, i_ in res_ref:
            add(n_, s_, i_)
        return

    # 2. door_spawn_beside_arrival_door
    d = data.get('doors') or {}
    sp_ok = bool(d.get('mshop_spawn_walkable') and d.get('mina_spawn_walkable'))
    add2('door_spawn_beside_arrival_door', 'PASS' if sp_ok else 'FAIL',
        'mshop [1090,650] & mina [190,650] walkable beside arrival doors' if sp_ok else str(d))

    # 3. connecting_door_side_matches_exterior
    r_m = d.get('mshop_to_lobby') or [0, 0, 0, 0]
    r_l = d.get('mina_to_shop') or [0, 0, 0, 0]
    side_ok = (r_m[0] >= 1100 and r_m[2] <= 1200) and (r_l[0] >= 80 and r_l[2] <= 160)
    add2('connecting_door_side_matches_exterior', 'PASS' if side_ok else 'FAIL',
        f'mshop right={r_m}, mina left={r_l}')

    # 4. door_on_wall_and_standard_size
    r_st = d.get('mina_stair') or [0, 0, 0, 0]
    sw, sh = r_st[2] - r_st[0], r_st[3] - r_st[1]
    st_ok = (r_st[3] <= 250) and (76 <= sw <= 110) and (130 <= sh <= 168)
    add2('door_on_wall_and_standard_size', 'PASS' if st_ok else 'FAIL',
        f's2_stair rect={r_st} ({sw}x{sh})')

    # 6. furniture_solid
    bad_f = [x for x in (data.get('furn') or []) if x.get('solid') is not True]
    add2('furniture_solid', 'PASS' if not bad_f else 'FAIL',
        f'all {len(data.get("furn") or [])} floor props solid across 10 rooms' if not bad_f else str(bad_f[:5]))

    # 9b. duplicate_door live DOM check in Hase Repair & Minato-so Lobby
    live_dd = []
    tr = data.get('trans') or {}
    if not (tr.get('s2_to_lobby') and tr.get('s2_to_shop')):
        live_dd.append('TRANS.s2_to_lobby/s2_to_shop not populated: ' + str(tr))
    for key, want in (('mshop', 's2_to_lobby'), ('mina', 's2_to_shop')):
        await J(pg, "c2Go('%s', [640, 700, 1]); true" % key)
        for _ in range(40):
            await pg.wait_for_timeout(100)
            if await J(pg, "c2Room()") == key and await J(pg, "!W.fading") is True:
                break
        await pg.wait_for_timeout(500)
        try:
            await J(pg, "FFF_BDOOR_ALL.build(); true")
        except Exception:
            pass
        ids = await J(pg, "[].slice.call(document.querySelectorAll('.wprop.bdoor,.wprop.bsill')).map(function(e){return e.dataset.bdoor})")
        if not isinstance(ids, list):
            live_dd.append('%s: could not read door overlays' % key)
        elif want in ids:
            live_dd.append('%s: duplicate .bdoor overlay on %s (overlays=%s)' % (key, want, ids))
    dd_live_note = 'live: TRANS populated, zero .bdoor overlays on s2_to_lobby/s2_to_shop'
    for n_, s_, i_ in static_checks(site):
        if n_ == 'duplicate_door':
            ok = s_ == 'PASS' and not live_dd
            for k in range(len(res_ref)):
                if res_ref[k][0] == 'duplicate_door':
                    res_ref[k] = ('duplicate_door', 'PASS' if ok else 'FAIL',
                                  (i_ + '; ' + dd_live_note) if ok else '; '.join(([i_] if s_ != 'PASS' else []) + live_dd))

    # 7. counter_talk_reachable
    bad_t = [x for x in (data.get('talk') or []) if x.get('walkable') is not True]
    add2('counter_talk_reachable', 'PASS' if not bad_t else 'FAIL',
        f'all {len(data.get("talk") or [])} counter/talk/card spots walkable' if not bad_t else str(bad_t[:5]))

    try:
        hs, hi = await hall_west_exit(pg, J, site)
    except Exception as e:
        hs, hi = 'FAIL', 'hall west exit check crashed: %r' % (e,)
    add2('hall_west_exit', hs, hi)

    for n_, s_, i_ in res_ref:
        add(n_, s_, i_)


async def _main():
    from playwright.async_api import async_playwright
    import bclib
    site = sys.argv[sys.argv.index('--site') + 1] if '--site' in sys.argv else os.path.abspath(os.path.join(HERE, '..', '..'))
    srv, port = bclib.serve(site)
    errs, res = [], []
    async with async_playwright() as p:
        b, ctx, pg = await bclib.newpage(p, port, site, errs)
        # fresh Chapter 2 start so the live duplicate_door check can enter Hase Repair & Minato-so Lobby
        await pg.touchscreen.tap(195, 420)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500); await bclib.skipall(pg); await bclib.J(pg, bclib.HUSH); await bclib.J(pg, "root.FFF_NO_TUT=1")
        await pg.evaluate("WORLD_API.c2Begin(true)"); await pg.wait_for_timeout(2500); await bclib.skipall(pg, 12); await bclib.close_menu(pg)
        await bclib.J(pg, bclib.HUSH)
        await check(pg, bclib.J, site, lambda n, s, i: res.append((n, s, i)))
        await b.close()
    srv.shutdown()
    fails = 0
    for n, s, i in res:
        print(f"{s} room_polish/{n} :: {i}")
        if s == 'FAIL': fails += 1
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    asyncio.run(_main())
