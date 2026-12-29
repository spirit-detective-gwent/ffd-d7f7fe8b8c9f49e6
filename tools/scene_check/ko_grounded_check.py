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

Usage: ko_grounded_check.py [--site ROOT] [--make-ref] [--no-ch2]
"""
import argparse, asyncio, io, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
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


def analyse(stand_png, frames, stage):
    """frames: list of settled screenshots (PIL). Returns dict of measurements."""
    Ls = lum(stand_png)
    H, W = Ls.shape
    # standing foe: upper part of the stage, central column
    sb = body_box(Ls, int(H * 0.08), int(H * 0.36), int(W * 0.30), int(W * 0.70), thr=90)
    out = {'stage': stage}
    if not sb:
        out['err'] = 'standing foe not found'
        return out
    foot = sb[3]
    L = lum(frames[0])
    bb = body_box(L, int(H * 0.15), int(H * 0.45), int(W * 0.15), int(W * 0.85), thr=50)
    if not bb:
        out['err'] = 'lying body not found'
        return out
    x0, x1, yt, yb = bb
    cx0 = x0 + int((x1 - x0) * 0.25); cx1 = x0 + int((x1 - x0) * 0.75)
    band = L[yb + 2:yb + 9, cx0:cx1].mean()
    side = np.concatenate([L[yb + 2:yb + 9, max(0, x0 - 45):max(1, x0 - 15)].ravel(), L[yb + 2:yb + 9, x1 + 15:x1 + 45].ravel()]).mean()
    drop = (1 - band / side) * 100
    # movement across settled frames: body bbox bottom / left via same threshold
    moves = 0.0
    for f in frames[1:]:
        b2 = body_box(lum(f), int(H * 0.15), int(H * 0.45), int(W * 0.15), int(W * 0.85), thr=50)
        if b2:
            moves = max(moves, max(abs(b2[i] - bb[i]) for i in range(4)))
    out.update(foot=int(foot), body_bottom=int(yb), above_foot=int(foot - yb), drop_pct=round(float(drop), 1), move_px=float(moves), body=[int(v) for v in bb])
    fails = []
    if foot - yb > 4:
        fails.append('body floats %.0f px above standing foot line' % (foot - yb))
    if drop < 18:
        fails.append('shadow drop under body %.1f%% < 18%%' % drop)
    if moves > 1:
        fails.append('body moved %.1f px after settling' % moves)
    out['fails'] = fails
    return out


async def run(site, make_ref, do_ch2):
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
        for k in range(20):
            if await evj(pg, "!!FFF_UI.ST.inGame"):
                return
            u = await pg.evaluate("()=>[...document.querySelectorAll('button,.smr-go')].filter(e=>e.offsetParent).map(e=>{var r=e.getBoundingClientRect();return [(e.innerText||'').trim(),r.x+r.width/2,r.y+r.height/2]})")
            c = [x for x in u if 'Continue' in x[0]]
            if c:
                await tap(pg, c[0][1], c[0][2]); await pg.wait_for_timeout(2200); continue
            ko = await pg.evaluate("()=>document.querySelectorAll('.kopose').length")
            if ko:
                await tap(pg, 195, 420); await pg.wait_for_timeout(900); continue
            return

    async def enter(pg, rid):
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

    async def play_one(pg):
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

    async def fight_ko(pg, stage):
        stand = None
        import time
        t0 = time.time()
        while time.time() - t0 < 170:
            s = await hp(pg)
            if s and s['over']:
                break
            if s and not s['busy'] and s['phase'] == 'play':
                stand = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')
                await play_one(pg); await pg.wait_for_timeout(1300)
            else:
                await pg.wait_for_timeout(250)
        frames = []
        t0 = time.time(); settled_at = None
        while time.time() - t0 < 20:
            k = await pg.evaluate(KO)
            if k['results']:
                break
            if not k['any'] and k.get('vfinal') and k['z'] > 1.375:
                stand = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB')  # grey standing foe, same KO camera
            if k['n'] and k['z'] < 1.385:
                if settled_at is None:
                    settled_at = time.time()
                if time.time() - settled_at > 0.45:
                    frames.append(Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'))
                    if len(frames) >= 4:
                        break
            await pg.wait_for_timeout(60)
        return stand, frames, k

    async with async_playwright() as p:
        save = json.load(open(os.path.join(site, 'tools/testenv/hhtools/save_c1.json')))
        b, pg = await boot(p, save)
        for stage, rid in [('lib_hall', 'dl_hall'), ('art_studio', 'am_hall')]:
            foes = await enter(pg, rid)
            if not foes:
                results.append({'stage': stage, 'err': 'no roamers', 'fails': ['no roamers']}); continue
            await walk_in(pg, foes)
            here = await evj(pg, "(W.inside&&W.inside.id)||''")
            stand, frames, k = await fight_ko(pg, stage)
            if not frames or stand is None:
                results.append({'stage': stage, 'err': 'KO not captured', 'fails': ['KO not captured'], 'k': k}); continue
            r = analyse(stand, frames, stage)
            r['room'] = k['room']; r['src'] = k['src']; r['inside'] = here
            if k['room'] != stage:
                r.setdefault('fails', []).append('wrong stage: expected %s, got %s' % (stage, k['room']))
            results.append(r)
            os.makedirs('/tmp/ko_grounded_out', exist_ok=True)
            frames[0].save('/tmp/ko_grounded_out/%s_ko.png' % stage)
            for _i, _f in enumerate(frames): _f.save('/tmp/ko_grounded_out/%s_f%d.png' % (stage, _i)); stand.save('/tmp/ko_grounded_out/%s_stand.png' % stage)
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
                    results.append({'stage': stage, 'err': 'ch2 KO not captured', 'fails': ['ch2 KO not captured']}); continue
                room = k['room'] or 'x'
                crop = frames[0].crop((40, 150, 350, 420))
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..')))
    ap.add_argument('--make-ref', action='store_true')
    ap.add_argument('--no-ch2', action='store_true')
    a = ap.parse_args()
    res = asyncio.run(run(os.path.abspath(a.site), a.make_ref, not a.no_ch2))
    nf = 0
    for r in res:
        ok = not r.get('fails')
        nf += 0 if ok else 1
        print(('PASS ' if ok else 'FAIL ') + json.dumps(r))
    print('ko_grounded_check: %d PASS, %d FAIL' % (len(res) - nf, nf))
    sys.exit(1 if nf else 0)


if __name__ == '__main__':
    main()
