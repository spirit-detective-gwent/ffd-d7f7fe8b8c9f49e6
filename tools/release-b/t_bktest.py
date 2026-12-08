#!/workspace/pwenv/bin/python3
"""t_bktest.py [outdir]: the TEST-ONLY "Bike chase (test)" Menu button. iPhone viewport 390x844. Two runs on a mid-Ch2-style story save:
 (1) Menu -> Bike chase (test) -> the bot plays the chase to its hand-off -> the frame closes itself; (2) start again -> "Exit test" after 4 s.
 After each: SAVE and every fff* localStorage key byte-identical to before, back on the map (no frame, Menu closed, input free), 0 console/page errors.
 Also: the button sits in the Menu list (not at the bottom of the screen) and the Exit button is at the top."""
import asyncio, sys, os, json, time, copy
sys.path.insert(0, '/workspace/bike-merge/harness')
from h import ev, newpage, boot, HUSH
from playwright.async_api import async_playwright
TREE = os.environ.get('SITE', '/workspace/release-b/wt'); OUT = sys.argv[1] if len(sys.argv) > 1 else '/workspace/release-b/shots/bktest'; os.makedirs(OUT, exist_ok=True)
from srv import serve
PORT = serve(TREE); R = []
def chk(n, ok, info=''): R.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + n + ('' if ok else '  ' + json.dumps(info, default=str)[:600]), flush=True)
HOOK = """(function(){ if (window.__evs) return 1; window.__evs = []; var e0 = ev; ev = function (k) { try { window.__evs.push(String(k)); } catch (x) {} return e0.apply(this, arguments); }; return 1 })()"""
SNAP = """(function(){var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^fff/.test(k))o[k]=localStorage.getItem(k)}return JSON.stringify({save:JSON.stringify(SAVE),ls:o})})()"""
async def J(pg, c):
    r = await ev(pg, c); return json.loads(r) if isinstance(r, str) else r
async def open_menu(pg):
    await pg.click('#wMenu'); await pg.wait_for_timeout(900)
    return await J(pg, "JSON.stringify((function(){var b=document.querySelector('#wpause .ph-q[data-a=\"bktest\"]');if(!b)return null;var r=b.getBoundingClientRect();return {y:r.top,b:r.bottom,h:innerHeight,t:b.textContent}})())")
async def run(pg, mode, errs, cons):
    before = await J(pg, SNAP)
    m = await open_menu(pg); await pg.screenshot(path=f'{OUT}/{mode}_menu.png')
    chk(f'{mode}: button in the Menu', m and 'Bike chase (test)' in m['t'], m)
    chk(f'{mode}: button not at the bottom of the screen', m and m['b'] < m['h'] - 120, m)
    await pg.click('#wpause .ph-q[data-a="bktest"]')
    t0 = time.time(); go = False
    while time.time() - t0 < 60:
        await pg.wait_for_timeout(500)
        if 'world:bktest:go' in await J(pg, "JSON.stringify(window.__evs)"): go = True; break
    chk(f'{mode}: chase frame up', go)
    await pg.wait_for_timeout(2500); await pg.screenshot(path=f'{OUT}/{mode}_chase.png')
    x = await J(pg, "JSON.stringify((function(){var b=document.getElementById('bktX');if(!b)return null;var r=b.getBoundingClientRect();return {y:r.top,r:r.right,w:innerWidth}})())")
    chk(f'{mode}: Exit test button at the top, on screen', x and x['y'] < 120 and x['r'] <= x['w'], x)
    if mode == 'exit':
        await pg.wait_for_timeout(1500); await pg.click('#bktX')
    t0 = time.time(); stop = False; lim = 600
    while time.time() - t0 < lim:
        await pg.wait_for_timeout(1000)
        evs = await J(pg, "JSON.stringify(window.__evs)")
        if any(e.startswith('world:bktest:stop') for e in evs): stop = True; break
    evs = await J(pg, "JSON.stringify(window.__evs)")
    chk(f'{mode}: closed ({"hand-off" if mode == "play" else "exit"})', stop and (mode != 'play' or 'world:bktest:hand' in evs), [e for e in evs if 'bktest' in e or 'mb:' in e][-12:])
    await pg.wait_for_timeout(800); await pg.screenshot(path=f'{OUT}/{mode}_after.png')
    after = await J(pg, SNAP)
    chk(f'{mode}: SAVE unchanged', after['save'] == before['save'], [len(after['save']), len(before['save'])])
    chk(f'{mode}: fff* localStorage unchanged', after['ls'] == before['ls'], [k for k in set(after['ls']) | set(before['ls']) if after['ls'].get(k) != before['ls'].get(k)])
    st = await J(pg, "JSON.stringify({fr:!!document.getElementById('mbfr'),x:!!document.getElementById('bktX'),p:!!W.paused,d:!!W.dlg,menu:(document.getElementById('wpause')||{}).className,vis:document.getElementById('world').style.visibility,bk:!!W.bike,saves:window.__evs.filter(function(e){return /save:|mb:save/.test(e)}).length})")
    chk(f'{mode}: back on the map, input free', not st['fr'] and not st['x'] and not st['p'] and not st['d'] and not st['bk'] and st['vis'] != 'hidden' and 'on' not in (st['menu'] or ''), st)
    rs = [e for e in evs if e.startswith('world:bktest:stop:restored:')]
    print('INFO restore count', rs, 'save events', st['saves'])
async def main():
    errs, cons = [], []
    save = json.load(open(os.path.join(TREE, 'tools/alleycat/save_c1.json'))); s = copy.deepcopy(save)
    async with async_playwright() as p:
        b, ctx, pg = await newpage(p, PORT, TREE, errs, save=s)
        pg.on('console', lambda m: cons.append(m.text) if m.type == 'error' else None)
        await pg.add_init_script("window.FFF_MB_DEMO=1;"); await pg.reload(); await pg.wait_for_timeout(2500)
        await boot(pg, cont=True); await pg.wait_for_timeout(1500); await ev(pg, HUSH); await ev(pg, HOOK)
        vp = await J(pg, "JSON.stringify([innerWidth,innerHeight])"); chk('iPhone-size viewport 390x844', vp == [390, 844], vp)
        await run(pg, 'play', errs, cons)
        await run(pg, 'exit', errs, cons)
        cons2 = [c for c in cons if '404' not in c]
        chk('0 page errors', not errs, errs[:5]); chk('0 console errors', not cons2, cons2[:5])
        await b.close()
    print('RESULT bktest %d/%d' % (sum(R), len(R)))
asyncio.run(main())
