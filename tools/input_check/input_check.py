#!/usr/bin/env python3
"""Input check (CH2-PLAYTEST-FIX #12, Ernest t4477u: ~5 s with no control after Flip's halfway check-in, and screen spots where the stick is dead).
Playwright, 390x844 phone viewport, real touch input (CDP Input.dispatchTouchEvent).
 (a) LATENCY: runs Flip's check-in (FFF_TKQ.flipCheckIn('mi'), via tools/scene_check/cutscene_path_check.run_flip) and records every frame whether a
     dialogue box is open and whether control is locked (W.cut / W.c2busy / W.busy / W.scr / W.fading). FAIL when, after any dialogue box closes, control
     stays locked with no dialogue box up for more than 300 ms (the player is waiting on nothing).  Then it drags the stick right after the scene ends and
     reports the ms until Ryo actually moves.
 (b) DEAD ZONES: on the free Ch2 street, every 40 px over the play area: document.elementsFromPoint (top element) + a synthetic one-finger stick drag
     from that point (the element the finger actually lands on is hit-tested at pointerdown). FAIL on any point that is not a real button / HUD / menu where the drag does not move Ryo, and name the element that ate the touch.
  /workspace/pwenv/bin/python3 tools/input_check/input_check.py [--site DIR] [--json OUT] [--step 40]"""
import argparse, asyncio, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tools', 'scene_check'))
LIMIT_MS = 300
HUDSEL = "button,a,input,select,[role=button],[data-bm],#wpause,#wmenu,#wMenu,#wdlg,#wmap,#whud,#wbtns,.wbtn,.hud,[class*=hud],[id*=hud],[id*=btn],[class*=btn],#wamb,#wact,#wdrink,#whud"

def num(v):
    try: return float(v)
    except Exception: return 0.0

def lock_gaps(lock):
    """lock rows [t, dlg, locked, rx, ry]; return list of (t_close, ms locked with no dialogue after that close)"""
    out = []
    for i in range(1, len(lock)):
        if lock[i - 1][1] == 1 and lock[i][1] == 0:
            t0 = lock[i][0]; j = i; end = t0
            while j < len(lock) and lock[j][1] == 0 and lock[j][2] == 1: end = lock[j][0]; j += 1
            out.append((t0, end - t0 if j > i else 0))
    return out

async def drag(cdp, x, y, dx, dy, hold=160):
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y, 'id': 1}]})
    for k in range(1, 7):
        await cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x + dx * k / 6, 'y': y + dy * k / 6, 'id': 1}]}); await asyncio.sleep(0.016)
    await asyncio.sleep(hold / 1000)
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--site', default=ROOT); ap.add_argument('--json'); ap.add_argument('--step', type=int, default=40)
    a = ap.parse_args(); rows = []
    def add(n, st, info): rows.append(dict(check=n, status=st, info=info)); print(st, n, json.dumps(info)[:500], flush=True)
    async def go():
        import sclib, setups, cutscene_path_check as CP
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            # (a) latency after Flip's check-in
            errs = []; srv, b, ctx, pg = await sclib.boot_ch2(p, a.site, errs)
            try:
                J = lambda s: sclib.J(pg, s); await setups.settle(pg)
                fr, lock, evs = await CP.run_flip(pg, J, [4560, 3400], CP.tap_dialogs)
                gaps = lock_gaps(lock); worst = max([g[1] for g in gaps] or [0])
                add('latency/flipci dialogue-close -> control', 'FAIL' if worst > LIMIT_MS else ('PASS' if gaps else 'WARN'), {'worst_locked_ms': worst, 'closes': len(gaps), 'gaps': [g for g in gaps if g[1] > 0][:6], 'events': evs})
                cdp = await ctx.new_cdp_session(pg)
                await J("(function(){var t=window.__mv={x:W.ryo.x,y:W.ryo.y,t:0,t0:performance.now()};(function f(){if(Math.hypot(W.ryo.x-t.x,W.ryo.y-t.y)>2){t.t=performance.now()-t.t0;return}if(performance.now()-t.t0<6000)requestAnimationFrame(f)})();return 1})()")
                await drag(cdp, 195, 600, 60, 0, 400)
                mv = num(await J("window.__mv.t"))
                add('latency/flipci first stick move', 'PASS' if mv and mv <= LIMIT_MS + 200 else 'FAIL', {'ms_to_move_incl_drag': mv})
            finally:
                await b.close(); srv.shutdown()
            # (b) dead-zone grid on the free street
            errs = []; srv, b, ctx, pg = await sclib.boot_ch2(p, a.site, errs)
            try:
                J = lambda s: sclib.J(pg, s); await setups.settle(pg)
                cdp = await ctx.new_cdp_session(pg)
                home = [4000, 3360]
                await J("(function(){try{var s=SAVE;if(s&&s.opts)s.opts.ctl='stick'}catch(e){}return typeof ctlMode==='function'?ctlMode():'?'})()")
                await pg.evaluate("(sel)=>{document.addEventListener('pointerdown',function(e){var t=e.target;window.__ict=[(t.id?'#'+t.id:t.tagName.toLowerCase())+(typeof t.className==='string'&&t.className?'.'+t.className.trim().split(/\\s+/).slice(0,2).join('.'):''),(t.closest&&t.closest(sel))||getComputedStyle(t).cursor==='pointer'?1:0]},true)}", HUDSEL)
                dead = []; n = 0; skip = 0
                for y in range(60, 844 - 20, a.step):
                    for x in range(20, 390, a.step):
                        top = await pg.evaluate("([x,y,sel])=>{var e=document.elementsFromPoint(x,y)[0];if(!e)return ['none',0];var h=e.closest(sel);var d=(e.id?'#'+e.id:e.tagName.toLowerCase())+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\\s+/).slice(0,2).join('.'):'');return [d,h?1:0]}", [x, y, HUDSEL])
                        if top[1]: skip += 1; continue
                        n += 1
                        await J("(function(x,y){W.ryo.x=x;W.ryo.y=y;W.ryo.v=0;W.path=[];W.arrive=null;place(W.ryo,0);camera(true);W.dlg=false;W.cut=false;W.busy=false;window.__ict=null;return 1})(%d,%d)" % tuple(home))
                        moved = False
                        for dx, dy in ((70, 0), (-70, 0), (0, 70)):
                            await drag(cdp, x, y, dx if x + dx < 388 and x + dx > 2 else -dx, dy if y + dy < 842 else -dy)
                            d = num(await J("Math.round(Math.hypot(W.ryo.x-%d,W.ryo.y-%d))" % tuple(home)))
                            if d and d > 3: moved = True; break
                        hit = await J("JSON.stringify(window.__ict||null)")
                        if not moved and isinstance(hit, list) and hit[1]: skip += 1; n -= 1; continue  # the finger really landed on a button / HUD (hit-tested at pointerdown)
                        if not moved:
                            dead.append([x, y, (hit[0] if isinstance(hit, list) else top[0]), await J("(function(){return [!!W.dlg,!!W.cut,!!W.busy,W.scr|0,!!W.fading,!!W.paused,typeof ctlMode==='function'?ctlMode():'?']})()")])
                add('deadzone/grid %dpx' % a.step, 'FAIL' if dead else 'PASS', {'probed': n, 'hud_skipped': skip, 'dead': dead[:30], 'dead_n': len(dead)})
            finally:
                await b.close(); srv.shutdown()
    asyncio.run(go())
    nf = sum(1 for r in rows if r['status'] == 'FAIL'); print('VERDICT', 'FAIL' if nf else 'PASS', 'rows', len(rows), 'fails', nf)
    if a.json: json.dump(rows, open(a.json, 'w'), indent=1)
    sys.exit(1 if nf else 0)

if __name__ == '__main__': main()
