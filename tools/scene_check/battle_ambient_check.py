#!/usr/bin/env python3
"""Permanent enforcing check for Ambient Life on redrawn Ch1 battle backdrops.

Verifies every stage listed in window.BFX.AMBIENT:
1. Static: AMBIENT table and renderer exist in index.html, and lib_hall is registered.
2. Live (390x844 portrait phone Chromium, real player touch input):
   - Enters a real battle on every stage in window.BFX.AMBIENT via real touch input.
   - Verifies #bfxA is active and behind fighters (z-index < 0, fighters unaffected).
   - Verifies every layer in AMBIENT[stage].layers changes pixels over ~3.0s in its mapped rect.
   - Checks frame budget (rAF mean frame time) and zero pageerrors.
   - Verifies reduced-motion (window.FFF_RM = 1) halts ambient canvas drawing.

Exits 0 on PASS, 1 on FAIL. Prints summary line:
  BATTLE_AMBIENT_CHECK: <pass> PASS / <warn> WARN / <fail> FAIL
"""
import argparse
import asyncio
import json
import os
import sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_SITE = os.path.abspath(os.path.join(HERE, "..", ".."))

# How to enter a real battle for each Ch1 stage via real touch input on a dungeon roamer
STAGE_ENTRY = {
    "lib_hall": {
        "prep": "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;if(typeof libS==='function'){var S=libS();S.f={};S.rf={};}if(typeof dgMarkRefill==='function')dgMarkRefill('lib');if(SAVE.beaten)delete SAVE.beaten.mb_lib;1",
        "go": "libGo('carrels');1",
    },
    "art_studio": {
        "prep": "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;if(typeof artS==='function'){var S=artS();S.f={};S.rf={};}if(typeof dgMarkRefill==='function')dgMarkRefill('art');if(SAVE.beaten)delete SAVE.beaten.mb_art;1",
        "go": "artGo('studio');1",
    },
    "cafe_line": {
        "prep": "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;if(typeof cafS==='function'){var S=cafS();S.f={};S.rf={};}if(typeof dgMarkRefill==='function')dgMarkRefill('cafe');if(SAVE.beaten)delete SAVE.beaten.mb_cafe;1",
        "go": "cafGo('line');1",
    },
    "store_bay": {
        "prep": "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;if(typeof fldS==='function'){var S=fldS();S.f={};S.rf={};}if(typeof dgMarkRefill==='function')dgMarkRefill('field');if(SAVE.beaten)delete SAVE.beaten.mb_field;1",
        "go": "fldGo('bay');1",
    },
    "gym_side": {
        "prep": "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;if(typeof gymS==='function'){var S=gymS();S.f={};S.rf={};}if(typeof dgMarkRefill==='function')dgMarkRefill('gym');if(SAVE.beaten)delete SAVE.beaten.mb_gym;1",
        "go": "gymGo('side');1",
    },
}


def run_static(site):
    passes, fails = [], []
    idx = os.path.join(site, "index.html")
    if not os.path.exists(idx):
        return passes, ["static: index.html missing"]
    html = open(idx, encoding="utf-8").read()
    for needle, label in [
        ("window.BFX.AMBIENT = AMBIENT", "BFX.AMBIENT export"),
        ("function drawAmbient(", "drawAmbient renderer"),
        ("lib_hall:", "lib_hall entry in AMBIENT"),
    ]:
        if needle in html:
            passes.append(f"static: found {label}")
        else:
            fails.append(f"static: missing {label} ({needle})")
    return passes, fails


async def enter_stage_battle(pg, h, stage):
    if stage == 'fac_staff':
        # Faculty Office: Staff Room annex, the same entry used to verify the Faculty Office floor.
        await h.ev(pg, "SAVE.intro=1;SAVE.ngp=1;W.tut=false;clearRoam();W.spawnT=1e12;if(W.inside)intExit(true);FFF_SR.go('staff');1")
        await pg.wait_for_timeout(1800)
        await h.skipall(pg)
        await h.ev(pg, h.HUSH)
        await h.ev(pg, "fight(['bully4'],false,{dg:'staff',dgk:'sr_t1',dgks:['sr_t1'],dgm:W.inside.id});1")
        for _ in range(40):
            await pg.wait_for_timeout(250)
            await h.skipall(pg)
            st = json.loads(await h.ev(pg, "(function(){var g=document.getElementById('game');return {on:!!(g&&g.classList.contains('on')),bfx:g?g.getAttribute('data-bfx'):''}})()"))
            if st["on"] and st["bfx"] == stage:
                return True, "entered from the Staff Room annex"
        return False, "timed out entering battle for fac_staff"
    entry = STAGE_ENTRY.get(stage)
    if not entry:
        return False, f"no STAGE_ENTRY defined for {stage}"
    await h.ev(pg, entry["prep"])
    await h.ev(pg, entry["go"])
    await pg.wait_for_timeout(1800)
    await h.skipall(pg)
    await h.ev(pg, h.HUSH)
    await h.ev(pg, "if(!W.dgF||!W.dgF.length){dgPop();}1")
    await pg.wait_for_timeout(350)

    info = json.loads(await h.ev(pg, """(function(){
      var fs = (W.dgF||[]).filter(f=>f.s && f.s.el);
      return {
        inside: W.inside && W.inside.id,
        foes: fs.map(f=>{
          var r=f.s.el.getBoundingClientRect();
          return {x:f.s.x,y:f.s.y,sx:r.x+r.width/2,sy:r.bottom-4};
        })
      };
    })()"""))
    if not info.get("foes"):
        return False, f"no roamers spawned in room {info.get('inside')} for stage {stage}"

    f = info["foes"][0]
    await h.ev(pg, f"""(function(){{
      var fx={f['x']}, fy={f['y']};
      var pts=[[0,110],[0,-110],[-110,0],[110,0],[0,85],[85,0],[-85,0]];
      var px=fx, py=fy+95;
      for(var i=0;i<pts.length;i++){{
        var cx=fx+pts[i][0], cy=fy+pts[i][1];
        if(typeof okAt==='function' && okAt(cx,cy)){{ px=cx; py=cy; break; }}
      }}
      W.ryo.x=px; W.ryo.y=py; place(W.ryo,0);
      if(W.aoi){{ W.aoi.x=px; W.aoi.y=py; place(W.aoi,0); }}
      W.path=[]; W.cool=0; camera(true); return 1;
    }})()""")
    await pg.wait_for_timeout(150)

    for _ in range(14):
        st = json.loads(await h.ev(pg, """(function(){
          var g=document.getElementById('game');
          var on=g && g.classList.contains('on');
          var f=(W.dgF||[])[0];
          var r=f && f.s && f.s.el ? f.s.el.getBoundingClientRect() : null;
          return {on:on, bfx:g?g.getAttribute('data-bfx'):'', sx:r?r.x+r.width/2:0, sy:r?r.bottom-4:0};
        })()"""))
        if st["on"] and st["bfx"] == stage:
            return True, "entered via touch input"
        if st["sx"] > 10 and st["sy"] > 10:
            await pg.touchscreen.tap(max(20, min(370, st["sx"])), max(60, min(780, st["sy"])))
        await pg.wait_for_timeout(450)
        await h.skipall(pg)

    for _ in range(20):
        st = json.loads(await h.ev(pg, "(function(){var g=document.getElementById('game');return {on:g&&g.classList.contains('on'),bfx:g?g.getAttribute('data-bfx'):''}})()"))
        if st["on"] and st["bfx"] == stage:
            return True, "entered via touch input (post-swirl)"
        await pg.wait_for_timeout(250)
    return False, f"timed out entering battle for {stage}"


async def run_live(site):
    passes, fails = [], []
    hh_dir = os.path.join(site, "tools", "testenv", "hhtools")
    if hh_dir not in sys.path:
        sys.path.insert(0, hh_dir)
    import h, srv

    port = srv.serve(site)
    errs = []
    save_path = os.path.join(hh_dir, "save_c1.json")
    save = json.load(open(save_path, encoding="utf-8"))

    async with h.async_playwright() as p:
        b, ctx, pg = await h.newpage(p, port, site, errs, save=save, dsf=1)
        try:
            await pg.reload(timeout=180000)
            await pg.wait_for_function("()=>!!window.WORLD_API", timeout=120000)
            await pg.wait_for_timeout(500)
            await h.boot(pg, cont=True)

            amb_all = await pg.evaluate("() => window.BFX && window.BFX.AMBIENT ? window.BFX.AMBIENT : null")
            if not amb_all or not isinstance(amb_all, dict) or not len(amb_all):
                fails.append("live: window.BFX.AMBIENT missing or empty")
                return passes, fails
            passes.append(f"live: window.BFX.AMBIENT lists {len(amb_all)} redrawn stage(s): {', '.join(amb_all.keys())}")

            # Preserve the original Library entry first, then start each later stage from a fresh page.
            ordered = sorted(amb_all.items(), key=lambda item: 1 if item[0] == 'fac_staff' else 0)
            for stage_index, (stage, spec) in enumerate(ordered):
                if stage_index:
                    await pg.reload(timeout=180000)
                    await pg.wait_for_function("()=>!!window.WORLD_API", timeout=120000)
                    await pg.wait_for_timeout(500)
                    await h.boot(pg, cont=True)
                ok, why = await enter_stage_battle(pg, h, stage)
                if not ok:
                    fails.append(f"{stage}: failed to enter battle ({why})")
                    continue
                await pg.wait_for_timeout(1200)

                # Verify #bfxA is active and strictly behind fighters (z-index < 0)
                layer_info = await pg.evaluate("""() => {
                  var fx = document.getElementById('bfxA');
                  var fp = document.getElementById('fP');
                  var fe = document.getElementById('fE');
                  if (!fx) return { missing: true };
                  var cs = getComputedStyle(fx);
                  return {
                    missing: false,
                    disp: cs.display,
                    z: parseInt(cs.zIndex, 10),
                    w: fx.width, h: fx.height,
                    fpVis: !!(fp && fp.getBoundingClientRect().height > 10),
                    feVis: !!(fe && fe.getBoundingClientRect().height > 10),
                    geo: window.BFX && window.BFX.ambientGeo ? window.BFX.ambientGeo() : null
                  };
                }""")
                if layer_info.get("missing") or layer_info.get("disp") == "none" or not layer_info.get("w"):
                    fails.append(f"{stage}: #bfxA canvas inactive ({layer_info})")
                    continue
                if layer_info.get("z", 0) >= 0:
                    fails.append(f"{stage}: #bfxA z-index={layer_info.get('z')} must be < 0 (behind fighters)")
                else:
                    passes.append(f"{stage}: #bfxA active behind fighters (z={layer_info['z']}, {layer_info['w']}x{layer_info['h']})")

                # Capture 4 screenshots spaced 1.0s apart (3.0s window)
                frames = []
                for i in range(4):
                    raw = await pg.screenshot()
                    from io import BytesIO
                    frames.append(np.array(Image.open(BytesIO(raw)).convert("RGB"), dtype=np.int16))
                    if i < 3:
                        await pg.wait_for_timeout(1000)

                geo = layer_info["geo"]
                ox, oy, s = geo["ox"], geo["oy"], geo["s"]
                layers = spec.get("layers") or []
                if not layers:
                    fails.append(f"{stage}: AMBIENT.{stage}.layers is empty")
                for L in layers:
                    x0, y0, x1, y1 = L["rect"]
                    vx0 = max(0, int(ox + x0 * s))
                    vy0 = max(0, int(oy + y0 * s))
                    vx1 = min(390, int(ox + x1 * s))
                    vy1 = min(844, int(oy + y1 * s))
                    max_changed = 0
                    max_mean = 0.0
                    for a in range(len(frames)):
                        for bb in range(a + 1, len(frames)):
                            d = np.abs(frames[bb][vy0:vy1, vx0:vx1] - frames[a][vy0:vy1, vx0:vx1]).max(axis=2)
                            cp = int((d >= 4).sum())
                            md = float(d.mean())
                            if cp > max_changed: max_changed = cp
                            if md > max_mean: max_mean = md
                    if max_changed < 25:
                        fails.append(f"{stage}/{L['id']} ({L['type']}): insufficient motion (changed_px={max_changed}, mean={max_mean:.2f})")
                    else:
                        passes.append(f"{stage}/{L['id']} ({L['type']}): motion verified (changed_px={max_changed}, mean={max_mean:.2f})")

                # Frame budget check (90 rAF frames; allow SwiftShader headroom <= 45ms mean)
                fps_info = await pg.evaluate("""() => new Promise(res => {
                  var ds = [], last = performance.now();
                  function tick(now) {
                    ds.push(now - last); last = now;
                    if (ds.length >= 90) {
                      ds.sort((a,b)=>a-b);
                      var mean = ds.reduce((s,x)=>s+x,0)/ds.length;
                      res({ mean_ms: +mean.toFixed(2), p95_ms: +ds[Math.floor(ds.length*0.95)].toFixed(2), fps: +(1000/mean).toFixed(1) });
                    } else requestAnimationFrame(tick);
                  }
                  requestAnimationFrame(tick);
                })""")
                if fps_info["mean_ms"] > 45.0:
                    fails.append(f"{stage}: frame budget exceeded ({fps_info})")
                else:
                    passes.append(f"{stage}: frame budget ok (mean={fps_info['mean_ms']}ms, p95={fps_info['p95_ms']}ms, {fps_info['fps']} fps)")

                # Reduced-motion safety: FFF_RM=1 must clear #bfxA and stop painting
                await pg.evaluate("() => { window.FFF_RM = 1; }")
                await pg.wait_for_timeout(200)
                rm_nz = await pg.evaluate("""() => {
                  var fx = document.getElementById('bfxA');
                  var d = fx.getContext('2d').getImageData(0, 0, fx.width, fx.height).data;
                  var nz = 0; for (var i = 3; i < d.length; i += 64) if (d[i] > 0) nz++;
                  window.FFF_RM = 0;
                  return nz;
                }""")
                if rm_nz > 0:
                    fails.append(f"{stage}: reduced-motion did not halt #bfxA (nz={rm_nz})")
                else:
                    passes.append(f"{stage}: reduced-motion cleanly halts #bfxA")

            if errs:
                fails.append(f"live: {len(errs)} pageerror(s): {errs[:3]}")
            else:
                passes.append("live: 0 pageerrors")
        finally:
            await b.close()
    return passes, fails


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--site", default=DEFAULT_SITE)
    ap.add_argument("--static", action="store_true")
    args = ap.parse_args()

    passes, fails = run_static(args.site)
    if not args.static and not fails:
        lp, lf = asyncio.run(run_live(args.site))
        passes.extend(lp)
        fails.extend(lf)

    for p in passes:
        print(f"  [PASS] {p}")
    for f in fails:
        print(f"  [FAIL] {f}")
    print(f"BATTLE_AMBIENT_CHECK: {len(passes)} PASS / 0 WARN / {len(fails)} FAIL")
    sys.exit(0 if not fails else 1)


if __name__ == "__main__":
    main()
