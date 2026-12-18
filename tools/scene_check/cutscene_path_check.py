#!/usr/bin/env python3
"""Cutscene path collision check (CH2-PLAYTEST-FIX #11, Ernest t4477u: during Flip's halfway check-in ("Two of four") Flip walked straight
through the moored flower boat).  Runs the real check-in (FFF_TKQ.flipCheckIn('mi')) from several spots around the boat on Minato-so Street; an
in-page recorder samples, EVERY animation frame, the feet of every scripted walker (W.c2a movers + Flip's sprite) and FAILs when a sample is
  - on a blocked cell (okAt false), or
  - inside a solid prop rect the NPC may not enter (SOLIDS below: the flower boat ~L47057, the same rect C2_NPC_SOLID uses).
  (Exception: when Ryo himself stands ON the boat deck, Flip may step onto the deck within 130 px of him; that is joining him there, not walking through the hull.)
It also records the control-lock timeline used by tools/input_check (lock without a dialogue box open).
  /workspace/pwenv/bin/python3 tools/scene_check/cutscene_path_check.py [--site DIR] [--json OUT] [--shots DIR]"""
import argparse, asyncio, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
SOLIDS = [['flower_boat', 4312, 3442, 4800, 3582]]
SPOTS = [[4600, 3350], [4640, 3320], [4640, 3350], [4560, 3400], [4250, 3380], [4480, 3500]]  # first three: the old spawn pick put Flip on / across the boat (found by sweeping okAt spots around it)

REC = r"""(function(sol){if(window.__CP)window.__CP.on=0;var R=window.__CP={on:1,fr:[],lock:[],t0:performance.now()};
function tick(){if(!R.on)return;var t=Math.round(performance.now()-R.t0),seen=[];
 (W.c2a||[]).forEach(function(a){if(a&&a.s&&seen.indexOf(a.s)<0)seen.push(a.s)});
 (W.ints||[]).forEach(function(s){try{if(s&&s.el&&s.el.isConnected&&(s.el.dataset.npc==='n13flip'||s.el.dataset.who==='n13flip')&&seen.indexOf(s)<0)seen.push(s)}catch(e){}});
 seen.forEach(function(s){if(s===W.ryo||s===W.aoi)return;var x=s.x,y=s.y,bad=[];try{if(typeof okAt==='function'&&!okAt(x,y))bad.push('blocked cell')}catch(e){}
  sol.forEach(function(q){var rIn=W.ryo.x>=q[1]&&W.ryo.x<=q[3]&&W.ryo.y>=q[2]&&W.ryo.y<=q[4];if(x>=q[1]&&x<=q[3]&&y>=q[2]&&y<=q[4]&&!(rIn&&Math.hypot(x-W.ryo.x,y-W.ryo.y)<130))bad.push('inside '+q[0])});R.fr.push([t,(s.el.dataset.npc||s.el.dataset.who||'?'),Math.round(x),Math.round(y),bad])});
 var d=document.getElementById('wdlg'),dlg=!!(W.dlg||(d&&d.classList.contains('on'))),lk=!!(W.cut||W.c2busy||W.busy||W.scr||W.fading);R.lock.push([t,dlg?1:0,lk?1:0,Math.round(W.ryo.x),Math.round(W.ryo.y)]);
 if(R.fr.length<20000)requestAnimationFrame(tick)}requestAnimationFrame(tick);return 1})"""

def jl(v): return v if isinstance(v, (list, dict)) else json.loads(v)

async def run_flip(pg, J, spot, tap_dialogs, shot=None):
    """one check-in from spot; tap_dialogs(pg) advances the talk the player way. Returns (frames, lock, events)"""
    await J("(function(x,y){W.ryo.x=x;W.ryo.y=y;W.ryo.dir=3;place(W.ryo,0);if(W.aoi){W.aoi.x=x-40;W.aoi.y=y+10;place(W.aoi,0)}try{resetTrail(x,y,3)}catch(e){}camera(true);return 1})(%d,%d)" % tuple(spot))
    await pg.wait_for_timeout(600)
    await J("(%s)(%s)" % (REC, json.dumps(SOLIDS)))
    await J("(function(){ST.events.length=0;window.__fdone=0;FFF_TKQ.flipCheckIn('mi',function(){window.__fdone=performance.now()});return 1})()")
    shot_done = False
    for i in range(200):
        await pg.wait_for_timeout(120)
        if shot and not shot_done and await J("!!(W.c2a||[]).filter(function(a){return a.s&&a.s.el&&a.s.el.dataset.npc==='n13flip'}).length"):
            await pg.screenshot(path=shot); shot_done = True
        await tap_dialogs(pg)
        if await J("!!window.__fdone"):
            await pg.wait_for_timeout(2500); break
    fr = jl(await J("JSON.stringify(window.__CP.fr)")); lock = jl(await J("(function(){window.__CP.on=0;return JSON.stringify(window.__CP.lock)})()"))
    evs = jl(await J("JSON.stringify(ST.events.filter(function(e){return /flipci|c2:walk:route/.test(e)}))"))
    return fr, lock, evs

async def tap_dialogs(pg):
    import sclib
    try:
        c = await pg.evaluate(sclib.NEXT)
        if c: await pg.touchscreen.tap(c[0], c[1])
    except Exception: pass

def judge_path(fr):
    bad = [f for f in fr if f[4]]
    return bad

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=os.path.abspath(os.path.join(HERE, '..', '..'))); ap.add_argument('--json'); ap.add_argument('--shots')
    a = ap.parse_args(); rows = []
    if a.shots: os.makedirs(a.shots, exist_ok=True)
    def add(n, st, info): rows.append(dict(check=n, status=st, info=info)); print(st, n, json.dumps(info)[:400], flush=True)
    async def go():
        import sclib, setups
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            for i, sp in enumerate(SPOTS):
                errs = []; srv, b, ctx, pg = await sclib.boot_ch2(p, a.site, errs)
                try:
                    J = lambda s: sclib.J(pg, s)
                    await setups.settle(pg)
                    if await J("(function(){try{return okAt(%d,%d)}catch(e){return false}})()" % tuple(sp)) is not True: add('path/flipci@%d,%d' % tuple(sp), 'SKIP', 'Ryo spot not walkable'); continue
                    shot = os.path.join(a.shots, 'flipci_%d.png' % i) if a.shots else None
                    fr, lock, evs = await run_flip(pg, J, sp, tap_dialogs, shot)
                    bad = judge_path(fr)
                    add('path/flipci@%d,%d' % tuple(sp), 'FAIL' if bad else ('PASS' if fr else 'WARN'), {'samples': len(fr), 'bad': bad[:6], 'events': evs[:6]})
                finally:
                    await b.close(); srv.shutdown()
    asyncio.run(go())
    nf = sum(1 for r in rows if r['status'] == 'FAIL'); print('VERDICT', 'FAIL' if nf else 'PASS', 'rows', len(rows), 'fails', nf)
    if a.json: json.dump(rows, open(a.json, 'w'), indent=1)
    sys.exit(1 if nf else 0)

if __name__ == '__main__': main()
