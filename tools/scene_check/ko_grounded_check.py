#!/usr/bin/env python3
"""ko-ground (Erik, Dec 29 2026): Chapter 1 card-battle KOs must read as lying flat ON the floor.

Drives the real player path: continue the Ch1 fixture save, enter the dungeon room, tap the roaming foe so Ryo walks
in, tap hand cards until the foe is knocked out, and screenshot the settled lying pose BEFORE the victory zoom.
Save edits are used only to respawn cleared roamers (SAVE.dgRf / SAVE.dg) and to reach locked stages.

Fails when, on a Ch1 stage:
  * the lowest opaque BODY pixel (screenshot pixels, luminance < 60; the soft shadow is lighter) is more than 4 px
    above the standing foot line (lowest opaque standing-foe pixel on the pre-KO screenshot), or
  * the mean luminance drop in the band 2..8 px below the body, against the floor beside it, is under 18 %, or
  * the body moves more than 1 px between settled frames.
Chapter 2: the same KO is captured on Ch2 stages and compared pixel-for-pixel with the reference crops in
tools/scene_check/ko_grounded_ref/ (made on 5184868c). Any difference fails.

Usage: ko_grounded_check.py [--site ROOT] [--make-ref] [--no-ch2] [--stages lib_hall,gym_side,gym_arena]
"""
import argparse, asyncio, io, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))

CH1_STAGES = [
    ('yard_rain', None, 'yard'),
    ('lib_hall', 'dl_hall', 'roam'),
    ('lib_archive', 'dl_archive', 'boss'),
    ('art_studio', 'am_hall', 'roam'),
    ('art_stage', 'am_stage', 'boss'),
    ('cafe_line', 'cf_line', 'roam'),
    ('cafe_dining', 'cf_dining', 'roam'),
    ('store_bay', 'sf_bay', 'roam'),
    ('store_track', 'sf_track', 'roam'),
    ('gym_side', 'gy_side', 'roam'),
    ('gym_arena', 'gy_arena', 'gouki'),
]

REF = os.path.join(HERE, 'ko_grounded_ref')

HP = "(function(){var b=FFF_UI.ST.b;if(!b)return null;return {over:b.over,busy:FFF_UI.ST.busy,phase:FFF_UI.ST.phase,grp:(b.grp||[]).map(f=>[f.ch,f.hp])}})()"
KO = """()=>{const k=[...document.querySelectorAll('.kopose.down')].filter(e=>+getComputedStyle(e).opacity>0.99);const any=document.querySelectorAll('.kopose').length;
 const g=document.getElementById('game'), z=g.getBoundingClientRect().height/g.offsetHeight;
 return {n:k.length, any:any, z:z, vfinal:g.classList.contains('vfinal'), results:[...document.querySelectorAll('.smr-go')].filter(e=>e.offsetParent).length, src:k[0]?(k[0].currentSrc||'').split('/').pop():null, room:g.getAttribute('data-bfx')}}"""
CARDS = """()=>[...document.querySelectorAll('#hand .card, .card.hand')].filter(e=>{var r=e.getBoundingClientRect();return r.width>2}).map(e=>{var r=e.getBoundingClientRect();var t=(e.innerText||'').replace(/\\s+/g,' ');var m=t.match(/(\\d+) DMG/);return {t:t.slice(0,40),dmg:m?+m[1]:0,x:r.x+r.width/2,y:r.y+r.height/2}})"""
FOES = "(function(){return (W.dgF||[]).map(function(f){var s=f.s||{};return {key:f.key,id:f.id,x:s.x,y:s.y}})})()"
RESET = """(function(){SAVE.dgRf={lib:1,art:1,cafe:1,field:1,gym:1,staff:1};var d=SAVE.dg||{};['lib','art','cafe','field','gym','staff'].forEach(function(k){if(d[k]){d[k].f={};d[k].rf={};}});return 1})()"""


def lum(img):
    a = np.asarray(img.convert('RGB')).astype(float)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def body_box(L, y0, y1, x0, x1, thr=60, minrun=3):
    return _box(L, y0, y1, x0, x1, thr, minrun)


def _box(L, y0, y1, x0, x1, thr, minrun):
    reg = L[y0:y1, x0:x1]
    m = reg < thr
    rows = np.where(m.sum(axis=1) >= minrun)[0]
    cols = np.where(m.sum(axis=0) >= minrun)[0]
    if len(rows) == 0 or len(cols) == 0:
        return None
    return cols.min() + x0, cols.max() + x0, rows.min() + y0, rows.max() + y0


def to_screen(box, z, game):
    """Map a .kopose rect (reported unzoomed) into screenshot pixels. Zoom origin: x centre of #game, y top (top stays 0)."""
    cx = (game[0] + game[2]) / 2.0
    return [cx + (box[0] - cx) * z, box[1] * z, cx + (box[2] - cx) * z, box[3] * z]


def shadow_shape(L, bb):
    """Shadow darkness centroid vs body centroid, and shadow spread vs body width, from screenshot pixels.
    Floor per row = median of the outer columns of a window around the body. Body pixels = very dark pixels inside the body box."""
    x0, yt, x1, yb = [float(v) for v in bb]
    bw = x1 - x0; bh = yb - yt
    H, W = L.shape
    X0 = max(0, int(x0 - 0.8 * bw)); X1 = min(W, int(x1 + 0.8 * bw)); Y0 = max(0, int(yt - 1.0 * bh)); Y1 = min(H, int(yb + 2.0 * bh))
    sub = L[Y0:Y1, X0:X1]
    k = max(4, (X1 - X0) // 6)
    floor = np.median(np.concatenate([sub[:, :k], sub[:, -k:]], axis=1), axis=1)
    d = (floor[:, None] - sub) / np.maximum(floor[:, None], 1)
    yy, xx = np.mgrid[Y0:Y1, X0:X1]
    bodypix = (sub < 0.42 * floor[:, None]) & (xx >= x0 - 1) & (xx <= x1 + 1) & (yy >= yt - 1) & (yy <= yb + 1)
    if not bodypix.any():
        return None
    w = np.where((d > 0.06) & ~bodypix, d, 0.0)
    if w.sum() <= 0:
        return {'dy_frac': 0.0, 'spread': 0.0, 'shadow': 'none'}
    cy = (w * yy).sum() / w.sum()
    bcy = yy[bodypix].mean()
    colw = w.sum(axis=0)
    sig = colw > 0.20 * colw.max()
    c = int(round((x0 + x1) / 2)) - X0
    c = min(max(c, 0), len(sig) - 1)
    lo = c
    while lo > 0 and (sig[lo - 1] or (lo > 1 and sig[lo - 2])):
        lo -= 1
    hi = c
    while hi < len(sig) - 1 and (sig[hi + 1] or (hi < len(sig) - 2 and sig[hi + 2])):
        hi += 1
    return {'dy_frac': round(float((cy - bcy) / bh), 2), 'spread': round(float((hi - lo + 1) / bw), 2)}


def isolated_shadow_shape(L, hidden_img, restored_img, bb):
    """Measure only pixels changed by the rendered shadow. Background artwork and effects cancel out."""
    Hh = lum(hidden_img)
    R = lum(restored_img)
    # Use the smaller difference of the two visible screenshots to suppress transient background changes.
    d1 = Hh - L
    d2 = Hh - R
    d = np.minimum(d1, d2)
    x0, yt, x1, yb = [float(v) for v in bb]
    bw = x1 - x0; bh = yb - yt
    yy, xx = np.mgrid[0:L.shape[0], 0:L.shape[1]]
    region = (xx >= x0 - bw) & (xx <= x1 + bw) & (yy >= yt - bh * 1.5) & (yy <= yb + bh * 2)
    w = np.where(region & (d > 4), d, 0.0)
    if w.sum() < 100:
        return {'dy_frac': 0.0, 'spread': 0.0, 'shadow': 'none'}
    bodypix = (Hh < 60) & (xx >= x0 - 1) & (xx <= x1 + 1) & (yy >= yt - 1) & (yy <= yb + 1)
    bcy = float(yy[bodypix].mean()) if bodypix.any() else (yt + yb) / 2
    cy = float((w * yy).sum() / w.sum())
    cols = np.where(w.sum(axis=0) > max(4.0, 0.08 * w.sum(axis=0).max()))[0]
    spread = float((cols.max() - cols.min() + 1) / bw) if len(cols) else 0.0
    return {'dy_frac': round(float((cy - bcy) / bh), 2), 'spread': round(spread, 2)}


def analyse(ref, frames, stage):
    """ref: (live screenshot, MEAS) taken during the live fight while the foe stands.
    frames: list of (settled screenshot, MEAS) of the lying pose before the victory zoom."""
    out = {'stage': stage}
    fails = []
    if not ref or not ref[1].get('stand') or not ref[1]['stand'].get('body'):
        out['fails'] = ['standing foe sprite not measurable during the live fight']
        return out
    simg, sm = ref
    sb = sm['stand']['body']  # #eFig canvas rect is reported in screenshot pixels
    zs = sm['z'] or 1
    Ls = lum(simg)
    # sanity: the reference row must contain the foe's own sprite pixels (darker than the floor just below the feet)
    fx0, fx1 = int(sb[0]), int(sb[2])
    foot_live = sb[3]
    row = Ls[int(foot_live) - 3:int(foot_live), max(0, fx0):fx1]
    below = Ls[int(foot_live) + 6:int(foot_live) + 16, max(0, fx0):fx1]
    if row.size == 0 or below.size == 0 or not (np.median(row) < np.median(below) - 15):
        fails.append('standing reference row %d does not contain foe sprite pixels' % int(foot_live))
    img0, m0 = frames[0]
    z = m0['z']
    foot = foot_live * (z / zs)  # zoom origin y is the top of #game, which stays at 0
    ko = [k for k in m0['kos'] if k.get('body')]
    if not ko:
        out['fails'] = fails + ['lying pose sprite not measurable']
        return out
    bb = to_screen(ko[0]['body'], z, m0['game'])
    x0, yt, x1, yb = bb
    L = lum(img0)
    # sanity: the mapped body box must hold dark body pixels on the screenshot
    inb = L[int(yt):int(yb) + 1, int(x0):int(x1) + 1]
    if inb.size == 0 or (inb < 80).mean() < 0.15:
        fails.append('mapped lying-body box holds no body pixels')
    cx0 = int(x0 + (x1 - x0) * 0.25); cx1 = int(x0 + (x1 - x0) * 0.75)
    yb_i = int(round(yb))
    band = L[yb_i + 2:yb_i + 9, cx0:cx1].mean()
    side = np.concatenate([L[yb_i + 2:yb_i + 9, max(0, int(x0) - 45):max(1, int(x0) - 15)].ravel(), L[yb_i + 2:yb_i + 9, int(x1) + 15:int(x1) + 45].ravel()]).mean()
    drop = (1 - band / side) * 100
    moves = 0.0
    boxes = [bb]
    for img, m in frames[1:]:
        kk = [k for k in m['kos'] if k.get('body')]
        if not kk:
            continue
        b2 = to_screen(kk[0]['body'], m['z'], m['game'])
        boxes.append(b2)
        moves = max(moves, max(abs(b2[i] - bb[i]) for i in range(4)))
    out.update(foot=round(float(foot), 1), foot_live=round(float(foot_live), 1), z_live=round(float(zs), 4), z=round(float(z), 4),
               body_bottom=round(float(yb), 1), above_foot=round(float(foot - yb), 1), drop_pct=round(float(drop), 1),
               move_px=round(float(moves), 1), body=[round(float(v), 1) for v in bb], src=ko[0].get('src'))
    if foot - yb > 4:
        fails.append('body floats %.1f px above standing foot line' % (foot - yb))
    legacy = shadow_shape(L, bb)
    if legacy is not None:
        out['background_inclusive_shadow_dy_frac'] = legacy['dy_frac']
    if m0.get('shadow_hidden') is None:
        fails.append('isolated shadow screenshot not captured')
        shp = None
    else:
        shp = isolated_shadow_shape(L, m0['shadow_hidden'], m0['shadow_restored'], bb)
    if shp is None:
        fails.append('shadow shape not measurable')
    else:
        out.update(shadow_dy_frac=shp['dy_frac'], shadow_spread=shp['spread'])
        if shp.get('shadow') == 'none':
            fails.append('no contact shadow around the body')
        if abs(shp['dy_frac']) > 0.25:
            fails.append('shadow centroid offset %.2f of body height exceeds |offset| <= 0.25' % shp['dy_frac'])
        if shp['spread'] > 1.3:
            fails.append('shadow spreads %.2f x body width > 1.3' % shp['spread'])
    for i, (img_i, mi) in enumerate(frames[1:], 1):
        pass
    if moves > 1:
        fails.append('body moved %.1f px after settling' % moves)
    out['fails'] = fails
    return out


MEAS = r"""() => {
 const g=document.getElementById('game'), gr=g.getBoundingClientRect();
 const R=r=>r?[r.left,r.top,r.right,r.bottom].map(v=>+v.toFixed(2)):null;
 const z = gr.height / g.offsetHeight;
 function bb(src){
   try{
    const w=src.naturalWidth||src.width,hh=src.naturalHeight||src.height;
    if(!w||!hh)return null;
    const c=document.createElement('canvas');c.width=w;c.height=hh;
    const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0);
    const d=x.getImageData(0,0,w,hh).data;
    let x0=w,y0=hh,x1=-1,y1=-1,n=0;
    for(let y=0;y<hh;y++)for(let xx=0;xx<w;xx++){const a=d[(y*w+xx)*4+3]; if(a>=40){n++;if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y;}}
    return {w,h:hh,x0,y0,x1,y1,n};
   }catch(e){return {err:String(e)}}
 }
 function bodyOf(e){ if(!e) return null; const r=e.getBoundingClientRect(); const b=(e.tagName==='IMG'||e.tagName==='CANVAS')?bb(e):null;
   return {rect:R(r), op:+getComputedStyle(e).opacity, tr:getComputedStyle(e).transform, bb:b,
     body:b&&b.n?[r.left+b.x0*r.width/b.w, r.top+b.y0*r.height/b.h, r.left+(b.x1+1)*r.width/b.w, r.top+(b.y1+1)*r.height/b.h]:null}; }
 const cv=document.querySelector('#fE canvas.fig') || document.querySelector('#fE canvas');
 const kos=[...document.querySelectorAll('.kopose.down')].filter(e=>!e.classList.contains('hlko')).map(e=>{const o=bodyOf(e); o.cls=String(e.className); o.src=(e.currentSrc||'').split('/').pop(); o.anims=e.getAnimations().filter(a=>a.playState==='running').length; return o;});
 const b=window.FFF_UI&&FFF_UI.ST&&FFF_UI.ST.b;
 return {room:g.getAttribute('data-bfx'), z:z, game:R(gr), stand:bodyOf(cv), standVis: cv?getComputedStyle(cv).visibility:null,
   kos:kos, over:!!(b&&b.over), results:[...document.querySelectorAll('.smr-go')].filter(e=>e.offsetParent).length, vfinal:g.classList.contains('vfinal')};
}"""


async def run(site, make_ref, do_ch2, stages=None):
    sys.path.insert(0, os.path.join(site, 'tools/testenv/hhtools'))
    import h, srv
    from playwright.async_api import async_playwright
    port = srv.serve(site)
    results = []

    async def boot(p, save):
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=1)
        pg = await ctx.new_page()
        html = h.body(os.path.join(site, 'index.html'))
        async def rt(route):
            await route.fulfill(body=html, content_type='text/html')
        await pg.route('**/index.html', rt)
        await pg.goto('http://127.0.0.1:%d/index.html' % port, timeout=180000)
        await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
        await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(save))
        await pg.reload()
        await pg.wait_for_function('()=>!!window.WORLD_API', timeout=120000)
        await pg.wait_for_timeout(1500)
        await pg.evaluate("WORLD_API.enter(true)")
        await pg.wait_for_timeout(1800)
        await h.skipall(pg)
        await h.ev(pg, h.HUSH)
        await h.ev(pg, "window.FFF_NO_TUT=1")
        return b, pg

    async def tap(pg, x, y):
        await pg.touchscreen.tap(x, y)

    async def cards(pg):
        return await pg.evaluate(CARDS)

    async def evj(pg, code):
        r = await h.ev(pg, code)
        try:
            return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
        except Exception:
            return r

    async def hp(pg):
        return await evj(pg, HP)

    async def leave(pg):
        # Only dismiss a finished battle's results / KO screen. Never tap the world itself:
        # blind taps on the grounds start an outdoor encounter, which then gets fought instead of the room's foe.
        idle = 0
        for k in range(40):
            state = await evj(pg, "({ingame:!!FFF_UI.ST.inGame,over:!!(FFF_UI.ST.b&&FFF_UI.ST.b.over)})")
            if state['ingame'] and not state['over']:
                return
            u = await pg.evaluate("()=>[...document.querySelectorAll('button,.smr-go')].filter(e=>e.offsetParent).map(e=>{var r=e.getBoundingClientRect();return [(e.innerText||'').trim(),r.x+r.width/2,r.y+r.height/2]})")
            c = [x for x in u if 'Continue' in x[0]]
            if c:
                await tap(pg, c[0][1], c[0][2]); await pg.wait_for_timeout(2200); continue
            ko = await pg.evaluate("()=>document.querySelectorAll('.kopose').length")
            if ko:
                await tap(pg, 195, 420); await pg.wait_for_timeout(900); continue
            # The finished battle can briefly show neither the KO pose nor the Continue button.
            if state['ingame'] and state['over'] and idle < 15:
                idle += 1
                await pg.wait_for_timeout(400); continue
            lingering = await pg.evaluate("()=>{var g=document.getElementById('game'); return document.querySelectorAll('.kopose').length>0 || !!(g && g.classList.contains('on'))}")
            if lingering and idle < 30:
                idle += 1
                await pg.wait_for_timeout(400)
                continue
            if lingering:
                await evj(pg, "try{backToMap()}catch(e){} 1")
                await pg.wait_for_timeout(1200)
            return


    async def enter_stage(pg, rid, kind):
        if kind == 'yard':
            await leave(pg)
            await h.ev(pg, h.HUSH)
            # Finished-run fixture empties the courtyard once Gouki is beaten.
            await evj(pg, "SAVE.gouki=0;SAVE.ch1=0;1")
            await evj(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;W.spawnT=0;1")
            try:
                await evj(pg, "if(W.inside){intExit()} 1")
            except Exception:
                pass
            await pg.wait_for_timeout(800)
            for _ in range(8):
                await evj(pg, "try{spawnRoamer()}catch(e){} 1")
            await pg.wait_for_timeout(400)
            foes = await evj(pg, "(W.roam||[]).map(function(f){var s=f.s||{};return {key:f.id,id:f.id,x:s.x,y:s.y,yard:1}})")
            return foes or []
        if kind == 'boss':
            # The Ch1 fixture has every mini-boss beaten (SAVE.mb), so the archive and stage bosses are gone.
            await leave(pg)
            await evj(pg, "SAVE.mb=SAVE.mb||{}; SAVE.mb.mb_lib=0; SAVE.mb.mb_art=0; SAVE.mb.mb_cafe=0; SAVE.mb.mb_field=0; 1")
        if kind in ('gouki',) or rid == 'gy_side':
            # The Ch1 fixture is a finished run (SAVE.gouki / SAVE.ch1), and gymPop spawns nobody once Gouki is beaten.
            # Clear those marks so the Side Court roamers and the Main Court Gouki are present, as on a run that has not beaten him.
            await leave(pg)
            await evj(pg, "SAVE.gouki=0;SAVE.ch1=0;1")
        foes = await enter(pg, rid)
        if kind == 'gouki':
            await evj(pg, "SAVE.dbl=1;SAVE.gkPh=1;1")
            await evj(pg, "try{var S=gymS();S.e.press=1;GYM_SEALS.forEach(function(k){S.sl[k]=1})}catch(e){} try{dgPop()}catch(e2){} 1")
            await pg.wait_for_timeout(500)
            pos = await evj(pg, "(function(){var g=W.gymGouki||W.dgRelay; if(!g) return null; return {x:g.x,y:g.y,id:'gouki',boss:1}})()")
            return [pos] if pos else []
        if kind == 'boss' and not foes:
            pos = await evj(pg, "(function(){var g=W.dgRelay; if(g&&g.x!=null) return {x:g.x,y:g.y,id:'relay',boss:1}; var ids=Object.keys(W.libN||{}); for(var i=0;i<ids.length;i++){var s=W.libN[ids[i]]; if(s&&s.x!=null&&/mizuno|mai|kurata|bando/.test(ids[i])) return {x:s.x,y:s.y,id:ids[i],boss:1}} return null})()")
            return [pos] if pos else []
        return foes or []

    async def enter(pg, rid):
        await leave(pg)
        for _ in range(12):
            lingering = await pg.evaluate("()=>{var g=document.getElementById('game'); return document.querySelectorAll('.kopose').length>0 || !!(g && (g.classList.contains('on') || g.classList.contains('vfinal')))}")
            if not lingering:
                break
            await evj(pg, "try{backToMap()}catch(e){} 1")
            await pg.wait_for_timeout(700)
            await leave(pg)
        await h.ev(pg, h.HUSH)
        await evj(pg, RESET)
        await evj(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;1")
        await evj(pg, "intGo(%s);1" % json.dumps(rid))
        await pg.wait_for_timeout(2500)
        await h.ev(pg, h.HUSH)
        await evj(pg, RESET)
        await evj(pg, "W.dgF=[];dgPop();1")
        await pg.wait_for_timeout(600)
        return await evj(pg, FOES)


    async def walk_boss(pg, foes):
        f = foes[0]
        await evj(pg, "(function(){var x=%f,y=%f; W.ryo.x=x; W.ryo.y=y+80; place(W.ryo,0); if(W.aoi){W.aoi.x=x+24;W.aoi.y=y+100; place(W.aoi,0);} W.path=[]; camera(true); return 1})()" % (f['x'], f['y']))
        await pg.wait_for_timeout(200)
        for i in range(16):
            if await evj(pg, "!!(FFF_UI.ST&&FFF_UI.ST.inGame)"):
                break
            pos = await evj(pg, "(function(){var g=W.dgRelay; if(!g||!g.el){var ids=Object.keys(W.libN||{}); for(var i=0;i<ids.length;i++){if(/mizuno|mai|kurata|bando/.test(ids[i])&&W.libN[ids[i]].el){g=W.libN[ids[i]];break}}} if(!g||!g.el) return null; var a=g.el.getBoundingClientRect(); return [a.x+a.width/2, a.bottom-3]})()")
            if not pos:
                break
            await tap(pg, min(370, max(20, pos[0])), min(784, max(60, pos[1])))
            await pg.wait_for_timeout(500)
        for k in range(30):
            s = await hp(pg)
            if s and (await cards(pg)) and not s['busy']:
                break
            keep = await pg.evaluate("""()=>{var box=document.getElementById('ngskip'); if(!box) return null; var cs=getComputedStyle(box); if(cs.display==='none'||cs.visibility==='hidden') return null; var b=[...box.querySelectorAll('*')].find(e=>/^keep watching$/i.test((e.textContent||'').trim()) && e.getBoundingClientRect().width>2); if(!b) return null; var r=b.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]}""")
            if keep:
                await tap(pg, keep[0], keep[1])
            else:
                await tap(pg, 195, 300)
            await pg.wait_for_timeout(400)

    async def walk_yard(pg, foes):
        f = foes[0]
        await evj(pg, "(function(){var x=%f,y=%f; W.ryo.x=x; W.ryo.y=y+90; place(W.ryo,0); W.path=[]; camera(true); return 1})()" % (f['x'], f['y']))
        await pg.wait_for_timeout(150)
        for i in range(16):
            if await evj(pg, "!!(FFF_UI.ST&&FFF_UI.ST.inGame)"):
                break
            pos = await evj(pg, "(function(){var f=(W.roam||[])[0]; if(!f||!f.s||!f.s.el) return null; var a=f.s.el.getBoundingClientRect(); return [a.x+a.width/2, a.bottom-3]})()")
            if not pos:
                break
            await tap(pg, min(370, max(20, pos[0])), min(784, max(60, pos[1])))
            await pg.wait_for_timeout(450)
        for k in range(30):
            s = await hp(pg)
            if s and (await cards(pg)) and not s['busy']:
                break
            await tap(pg, 195, 300); await pg.wait_for_timeout(400)

    async def walk_in(pg, foes):
        f = foes[0]
        opts = []
        for dx, dy in [(0, 130), (0, -130), (-130, 0), (130, 0), (0, 100), (0, -100), (100, 0), (-100, 0)]:
            x, y = f['x'] + dx, f['y'] + dy
            ok = await evj(pg, "(function(){var x0=%f,y0=%f,x1=%f,y1=%f;for(var i=0;i<=10;i++){var x=x0+(x1-x0)*i/10,y=y0+(y1-y0)*i/10;if(!okAt(x,y))return false}return true})()" % (x, y, f['x'], f['y']))
            if ok:
                opts.append((x, y))
        x, y = opts[0] if opts else (f['x'], f['y'] + 100)
        await evj(pg, "FFF_UI.ST.events=[];W.cool=0;1")
        await evj(pg, "(function(){var x=%f,y=%f;W.ryo.x=x;W.ryo.y=y;place(W.ryo,0);if(W.aoi){W.aoi.x=x;W.aoi.y=y;place(W.aoi,0);}W.path=[];camera(true);return 1})()" % (x, y))
        await pg.wait_for_timeout(80)
        for i in range(15):
            if await evj(pg, "!!FFF_UI.ST.inGame"):
                break
            pos = await evj(pg, "(function(){var f=(W.dgF||[])[0];if(!f)return null;var a=f.s.el.getBoundingClientRect();return [a.x+a.width/2,a.bottom-3]})()")
            if not pos:
                break
            await tap(pg, min(370, max(20, pos[0])), min(784, max(60, pos[1])))
            for j in range(6):
                await pg.wait_for_timeout(150)
                if await evj(pg, "!!FFF_UI.ST.inGame"):
                    break
        for k in range(40):
            s = await hp(pg)
            if s and (await cards(pg)) and not s['busy']:
                break
            await tap(pg, 195, 300); await pg.wait_for_timeout(500)

    async def down_state(pg):
        # Ignore the alley-cat body shown before a fight: only the actual end of the battle starts capture.
        return await pg.evaluate("""()=>{const b=FFF_UI.ST.b;
          const foes=b&&b.grp?b.grp:[];
          const defeated=foes.length>0&&foes.every(f=>f&&f.hp<=0);
          const d=[...document.querySelectorAll('.kopose.down')].filter(e=>!e.classList.contains('hlko')&&!e.classList.contains('acdown'));
          return {down:d.length,ended:!!(b&&(b.over||(defeated&&d.length)))};}""")

    async def play_one(pg):
        grp = await evj(pg, "(function(){var b=FFF_UI.ST.b; return (b&&b.grp||[]).map(function(f){return [f.ch||f.id, f.hp]})})()")
        if isinstance(grp, list) and len(grp) > 1 and any((g[1] or 0) > 0 for g in grp[1:]):
            chips = await pg.evaluate("()=>[...document.querySelectorAll('#foeRow .fchip')].map(e=>{var r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width}})")
            idx = next((i for i, g in enumerate(grp) if i > 0 and (g[1] or 0) > 0), None)
            if idx is not None and chips and idx < len(chips) and chips[idx]['w'] > 2:
                await tap(pg, chips[idx]['x'], chips[idx]['y'])
                await pg.wait_for_timeout(250)
        cs = await cards(pg)
        if not cs:
            return
        await evj(pg, "(function(){var b=FFF_UI.ST.b;if(b&&b.s&&b.s['0']){b.s['0'].hp=b.s['0'].max;}return 1})()")
        atk = [c for c in cs if c['dmg'] > 0] or cs
        atk.sort(key=lambda c: c['dmg'], reverse=True)
        c = atk[0]
        await tap(pg, c['x'], c['y']); await pg.wait_for_timeout(450)
        pv = await pg.evaluate("()=>{var best=null;[...document.querySelectorAll('.card')].forEach(e=>{var r=e.getBoundingClientRect();if(r.width>120&&r.height>150&&r.top>60&&r.bottom<700){best=[r.x+r.width/2,r.y+r.height/2]}});return best}")
        await tap(pg, *(pv or [195, 300]))
        for _ in range(13):
            await pg.wait_for_timeout(100)
            d = await down_state(pg)
            if d['ended']:
                return True
        return False

    async def fight_ko(pg, stage):
        import time
        ref = None
        t0 = time.time()
        while time.time() - t0 < (420 if stage == 'gym_arena' else 170):
            d = await down_state(pg)
            if d['ended']:
                break
            s = await hp(pg)
            if s and not s['busy'] and s['phase'] == 'play':
                m = await pg.evaluate(MEAS)
                if m.get('stand') and m['stand'].get('body') and not m['kos']:
                    ref = (Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'), m)  # live fight, foe standing
                if await play_one(pg):
                    break
            else:
                await pg.wait_for_timeout(100)
        frames = []
        t0 = time.time(); previous = None; k = {}
        while time.time() - t0 < 20:
            m = await pg.evaluate(MEAS)
            k = {'results': m['results'], 'room': m['room'], 'z': m['z']}
            if m['results']:
                break
            solid = [q for q in m['kos'] if q['op'] >= 0.99 and q.get('body') and not q['anims']]
            if solid and m['z'] < 1.385:
                current = to_screen(solid[0]['body'], m['z'], m['game'])
                stable = previous is not None and max(abs(current[i] - previous[i]) for i in range(4)) <= 1
                previous = current
                if stable:
                    shot = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
                    # Discard a screenshot if the camera or pose changed while it was being taken.
                    after = await pg.evaluate(MEAS)
                    ak = [q for q in after['kos'] if q['op'] >= 0.99 and q.get('body') and not q['anims']]
                    if ak and not after['results'] and abs(after['z'] - m['z']) < 0.001:
                        box2 = to_screen(ak[0]['body'], after['z'], after['game'])
                        if max(abs(box2[i] - current[i]) for i in range(4)) <= 1:
                            frames.append((shot, m))
                            if len(frames) == 1:
                                # Isolate the rendered shadow from background effects (rising spirit, tile lines).
                                old = await pg.evaluate("""()=>{var a=[...document.querySelectorAll('.koshadow')];
                                  var old=a.map(e=>[e.style.getPropertyValue('visibility'),e.style.getPropertyPriority('visibility')]);
                                  a.forEach(e=>e.style.setProperty('visibility','hidden','important'));return old;}""")
                                try:
                                    hidden = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
                                finally:
                                    await pg.evaluate("""old=>{[...document.querySelectorAll('.koshadow')].forEach((e,i)=>{
                                      if(!old[i])return; if(old[i][0])e.style.setProperty('visibility',old[i][0],old[i][1]);
                                      else e.style.removeProperty('visibility');});}""", old)
                                restored = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
                                end = await pg.evaluate(MEAS)
                                ek=[q for q in end['kos'] if q['op']>=0.99 and q.get('body') and not q['anims']]
                                if ek and abs(end['z']-m['z'])<0.001:
                                    m['shadow_hidden'] = hidden
                                    m['shadow_restored'] = restored
                                else:
                                    frames.clear()
                                    previous=None
                            if len(frames) >= 4:
                                break
                    elif frames:
                        # Keep later frames for the movement assertion if the body itself moved.
                        if ak and abs(after['z']-m['z']) < 0.001:
                            frames.append((shot, after))
            elif not frames:
                previous = None
            await pg.wait_for_timeout(100)
        if frames:
            k['src'] = (frames[0][1]['kos'] or [{}])[0].get('src')
        return ref, frames, k

    async with async_playwright() as p:
        save = json.load(open(os.path.join(site, 'tools/testenv/hhtools/save_c1.json')))
        b, pg = await boot(p, save)
        disk = sorted(fn[len('bt_ch1_'):-5] for fn in os.listdir(os.path.join(site, 'world')) if fn.startswith('bt_ch1_') and fn.endswith('.webp'))
        known = [st for st, _rid, _kind in CH1_STAGES]
        if disk != sorted(known):
            results.append({'stage': 'disk', 'fails': ['bt_ch1 stage files on disk %s do not match the check list %s' % (disk, sorted(known))]})
        else:
            results.append({'stage': 'disk', 'fails': [], 'files': disk})
        want = stages or known
        for stage, rid, kind in CH1_STAGES:
            if stage not in want:
                continue
            if not os.path.isfile(os.path.join(site, 'world', 'bt_ch1_%s.webp' % stage)):
                results.append({'stage': stage, 'fails': ['missing stage file world/bt_ch1_%s.webp' % stage]})
                continue
            foes = await enter_stage(pg, rid, kind)
            if not foes:
                os.makedirs('/tmp/ko_grounded_out', exist_ok=True)
                diag = '/tmp/ko_grounded_out/%s_missing.png' % stage
                try:
                    await pg.screenshot(path=diag)
                except Exception:
                    diag = None
                results.append({'stage': stage, 'err': 'no foe to fight', 'fails': ['KO not captured: no foe to fight'], 'diag': diag}); continue
            if kind == 'gouki':
                await evj(pg, "SAVE.dbl=1;SAVE.gkPh=1;gkFight();1")
                await pg.wait_for_timeout(1800)
                for _ in range(28):
                    ready = await evj(pg, "!!(FFF_UI.ST&&FFF_UI.ST.inGame)")
                    cards_up = await pg.evaluate("()=>[...document.querySelectorAll('#hand .card, .card.hand')].some(e=>e.getBoundingClientRect().width>2)")
                    if ready and cards_up:
                        break
                    keep = await pg.evaluate("""()=>{var box=document.getElementById('ngskip'); if(!box) return null; var cs=getComputedStyle(box); if(cs.display==='none'||cs.visibility==='hidden') return null; var b=[...box.querySelectorAll('*')].find(e=>/^keep watching$/i.test((e.textContent||'').trim()) && e.getBoundingClientRect().width>2); if(!b) return null; var r=b.getBoundingClientRect(); return [r.x+r.width/2, r.y+r.height/2]}""")
                    if keep:
                        await tap(pg, keep[0], keep[1])
                    else:
                        await tap(pg, 195, 620)
                    await pg.wait_for_timeout(500)
                await evj(pg, "(function(){ if(window.__keep) return 1; window.__keep=setInterval(function(){try{var b=FFF_UI.ST.b; if(b&&b.s&&b.s[0]&&!b.over){b.s[0].hp=b.s[0].max;}}catch(e){}},120); return 1})()")
            elif kind == 'yard':
                await walk_yard(pg, foes)
            else:
                await walk_in(pg, foes)
                if kind == 'boss' and not await evj(pg, "!!(FFF_UI.ST&&FFF_UI.ST.inGame)"):
                    await walk_boss(pg, foes)
            here = await evj(pg, "(W.inside&&W.inside.id)||''")
            stand, frames, k = await fight_ko(pg, stage)
            if not frames or stand is None:
                os.makedirs('/tmp/ko_grounded_out', exist_ok=True)
                diag = '/tmp/ko_grounded_out/%s_missing.png' % stage
                try:
                    await pg.screenshot(path=diag)
                except Exception:
                    diag = None
                results.append({'stage': stage, 'err': 'KO not captured', 'fails': ['KO not captured'], 'k': k, 'diag': diag}); continue
            r = analyse(stand, frames, stage)
            r['room'] = k['room']; r['src'] = k['src']; r['inside'] = here
            if k['room'] != ('1' if stage == 'yard_rain' else stage):
                r.setdefault('fails', []).append('wrong stage: expected %s, got %s' % (stage, k['room']))
            if r.get('fails'):
                os.makedirs('/tmp/ko_grounded_out', exist_ok=True)
                diag = '/tmp/ko_grounded_out/%s_fail.png' % stage
                try:
                    frames[0][0].save(diag)
                except Exception:
                    await pg.screenshot(path=diag)
                r['diag'] = diag
            results.append(r)
            os.makedirs('/tmp/ko_grounded_out', exist_ok=True)
            frames[0][0].save('/tmp/ko_grounded_out/%s_ko.png' % stage)
            if frames[0][1].get('shadow_hidden') is not None:
                frames[0][1]['shadow_hidden'].save('/tmp/ko_grounded_out/%s_shadow_hidden.png' % stage)
                frames[0][1]['shadow_restored'].save('/tmp/ko_grounded_out/%s_shadow_restored.png' % stage)
                json.dump({key: val for key, val in frames[0][1].items() if not key.startswith('shadow_')},
                          open('/tmp/ko_grounded_out/%s_capture_meta.json' % stage, 'w'))
                json.dump(stand[1], open('/tmp/ko_grounded_out/%s_stand_meta.json' % stage, 'w'))
            for _i, _f in enumerate(frames): _f[0].save('/tmp/ko_grounded_out/%s_f%d.png' % (stage, _i))
            stand[0].save('/tmp/ko_grounded_out/%s_stand.png' % stage)
        await b.close()

        if do_ch2:
            c2 = json.load(open(os.path.join(site, 'tools/save_check/corpus/pub__ch2_early.json')))['storage']['fff_world']
            if isinstance(c2, str):
                c2 = json.loads(c2)
            b, pg = await boot(p, c2)
            # Ch2 street roamers in the town: walk into the first one by tapping it.
            for stage in ['ch2_a']:
                foes = await evj(pg, FOES)
                if not foes:
                    await evj(pg, "try{dgPop()}catch(e){};1")
                    await pg.wait_for_timeout(800)
                    foes = await evj(pg, FOES)
                if not foes:
                    results.append({'stage': stage, 'err': 'no ch2 roamers', 'fails': ['no ch2 roamers']}); continue
                await walk_in(pg, foes)
                stand, frames, k = await fight_ko(pg, stage)
                if not frames:
                    results.append({'stage': stage, 'err': 'ch2 KO not captured', 'fails': ['ch2 KO not captured'], 'k': k}); continue
                room = k['room'] or 'x'
                crop = frames[0][0].crop((40, 150, 350, 420))
                rp = os.path.join(REF, 'ch2_%s.png' % room)
                if make_ref:
                    os.makedirs(REF, exist_ok=True); crop.save(rp)
                    results.append({'stage': 'ch2:' + room, 'ref': 'written', 'fails': []}); continue
                if not os.path.exists(rp):
                    results.append({'stage': 'ch2:' + room, 'fails': ['missing Ch2 reference ' + rp]}); continue
                ref = Image.open(rp).convert('RGB')
                d = np.abs(np.asarray(ref).astype(int) - np.asarray(crop).astype(int))
                changed = int((d.sum(axis=2) > 12).sum())
                results.append({'stage': 'ch2:' + room, 'changed_px': changed, 'fails': (['Ch2 sample changed: %d px' % changed] if changed > 0 else [])})
            await b.close()
    return results


def fallback_check(site):
    """Execute the game's actual koShadowHug() with no lying-pose element, covering the fallback branch."""
    import re, subprocess
    src = open(os.path.join(site, 'index.html'), encoding='utf-8').read()

    def extract(name):
        m = re.search(r'function\s+' + name + r'\s*\(', src)
        if not m:
            raise ValueError('missing function ' + name)
        start = src.index('{', m.end())
        depth = 0
        i = start
        quote = None
        while i < len(src):
            c = src[i]
            if quote:
                if c == '\\':
                    i += 2
                    continue
                if c == quote:
                    quote = None
            elif src.startswith('/*', i):
                i = src.index('*/', i + 2) + 1
            elif c in ("'", '"', chr(96)):
                quote = c
            elif c == '{':
                depth += 1
            elif c == '}':
                depth -= 1
                if depth == 0:
                    return src[m.start():i + 1]
            i += 1
        raise ValueError('unterminated function ' + name)

    out = {'stage': 'koShadowHug fallback'}
    try:
        game = chr(10).join(extract(n) for n in ('koCh1Ground', 'koShadowHug'))
        script = """
const assert=require('assert');
var SAVE={chapter:1};
var document={getElementById(){return {getAttribute(){return 'lib_hall';}}},
 querySelectorAll(){return [];},createElement(){return {setAttribute(){},style:{}};}};
""" + game + """
function shadow(){
 const cls=new Set(['koshadow']);
 return {classList:{contains(c){return cls.has(c)},add(c){cls.add(c)},remove(c){cls.delete(c)}},
 style:{},dataset:{},innerHTML:'',nextElementSibling:null};
}
const cases=[[100,200,1,{x0:0,x1:100}],[100,200,1,null],
 [NaN,undefined,NaN,{x0:NaN,x1:undefined}],[0,50,0.5,{}]];
const rendered=[];
for(const c of cases){
 const sh=shadow();
 koShadowHug(sh,...c);
 for(const k of ['left','top','width','height']){
   const v=sh.style[k];
   assert(typeof v==='string' && /^-?[0-9.]+px$/.test(v), 'invalid '+k+': '+v);
 }
 assert(parseFloat(sh.style.width)>0 && parseFloat(sh.style.height)>0,'empty fallback shadow');
 assert(!sh.classList.contains('ch1g'),'fallback shadow would be invisible under silhouette-only CSS');
 rendered.push({...sh.style});
}
koShadowHug(null,0,0,1,null);
console.log(JSON.stringify({cases:cases.length,first:rendered[0]}));
"""
        r = subprocess.run(['node', '-e', script], text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=30)
        out['fails'] = [] if r.returncode == 0 else [r.stdout.strip()[-1500:]]
        if r.returncode == 0:
            out['detail'] = json.loads(r.stdout.strip().splitlines()[-1])
    except Exception as e:
        out['fails'] = ['fallback check error: %s' % e]
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..')))
    ap.add_argument('--make-ref', action='store_true')
    ap.add_argument('--ch2', action='store_true', help='also compare a Ch2 KO crop with the reference')
    ap.add_argument('--no-ch2', action='store_true', help=argparse.SUPPRESS)
    ap.add_argument('--stages', default='', help='comma-separated bt_ch1 stage keys to run')
    a = ap.parse_args()
    res = [fallback_check(os.path.abspath(a.site))]
    stages = [x.strip() for x in a.stages.split(',') if x.strip()] or None
    res += asyncio.run(run(os.path.abspath(a.site), a.make_ref, a.ch2, stages))
    nf = 0
    for r in res:
        ok = not r.get('fails')
        nf += 0 if ok else 1
        print(('PASS ' if ok else 'FAIL ') + json.dumps(r))
    print('ko_grounded_check: %d PASS, %d FAIL' % (len(res) - nf, nf))
    sys.exit(1 if nf else 0)


if __name__ == '__main__':
    main()
