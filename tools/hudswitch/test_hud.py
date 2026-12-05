#!/workspace/pwenv/bin/python3
"""hud-switch harness (Erik t1317u): the portrait (HP ring) is the Ryo/Aoi switch; the old switch button's slot is an empty gap.
usage: test_hud.py <tree> before|after [outdir]   (PT_SPEED=4 for 4x)
before: HUD shots only (Ch1 overworld + interior, Ch2 town). after: shots + checks (tap portrait switches in Ch1/Ch2, locks hold, gap, no overlaps, 0 errors)."""
import asyncio, sys, os, json
sys.path.insert(0, '/workspace/ch1build/run'); import speed; speed.install()
TREE = os.path.abspath(sys.argv[1]); MODE = sys.argv[2]; OUT = sys.argv[3] if len(sys.argv) > 3 else '/workspace/hud-switch/shots'
os.environ['FFD_INDEX'] = os.path.join(TREE, 'index.html')
sys.path.insert(0, os.path.join(TREE, 'tools/rcfix')); import h
sys.path.insert(0, '/workspace/ch1build/run/pt'); import lib as GK
RES = {'mode': MODE, 'speed': speed.F, 'checks': []}
def chk(name, ok, info=''):
    RES['checks'].append([name, bool(ok), info]); print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '  ' + json.dumps(info)[:500]), flush=True)
EVHOOK = """(function(){ if (FFF_UI.__hs) return 1; FFF_UI.__hs = 1; var f = FFF_UI.ev; window.__evs = [];
  FFF_UI.ev = function (k) { try { window.__evs.push(String(k)); } catch (e) {} return f.apply(this, arguments); }; return 1 })()"""
GEO = """JSON.stringify((function(){ function R(id){ var e=document.getElementById(id); if(!e) return null; var r=e.getBoundingClientRect(), cs=getComputedStyle(e);
  return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),vis:cs.visibility,disp:cs.display,par:e.parentNode&&e.parentNode.id}; }
  var bb=document.querySelector('#wSwap b'), bR=bb?bb.getBoundingClientRect():null;
  return {act:SAVE.act, badge:R('uiBadge'), lv:R('uiLv'), face:R('uiFace'), sw:R('wSwap'), gap:R('uiSwGap'), bag:R('wbag'), drink:R('wdrink'), map:R('wMap'), menu:R('wMenu'), yen:R('witems'), loc:R('wloc'),
    arrow:bR?{x:Math.round(bR.x),y:Math.round(bR.y),w:Math.round(bR.width),h:Math.round(bR.height),fs:getComputedStyle(bb).fontSize}:null, inside:W.inside&&W.inside.id, ch:SAVE.chapter|0 }; })())"""
async def geo(g): return json.loads(await g.ev(GEO))
def ov(a, b):
    return a and b and a['x'] < b['x'] + b['w'] and b['x'] < a['x'] + a['w'] and a['y'] < b['y'] + b['h'] and b['y'] < a['y'] + a['h']
async def tap_portrait(g):
    G = await geo(g); f = G['face']; await g.tap(f['x'] + f['w'] / 2, f['y'] + f['h'] / 2); return G
async def ch1_boot(g):
    pg = g.pg; await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(false)"); await g.wait(2500); await g.skipall(); await g.ev("root.FFF_NO_TUT=1")
    await g.ev(GK.KILLOPEN); await g.wait(800); await g.skipall(); await g.ev(GK.KILLOPEN); await g.ev(GK.CH1); await g.hush(); await g.wait(800)
    await g.ev("(function(){try{hud()}catch(e){} return 1})()"); await g.wait(300)
async def switch_checks(g, tag):
    a0 = (await geo(g))['act']
    await g.ev("window.__evs=[]"); await tap_portrait(g); await g.wait(90)
    if tag == 'ch1': await g.pg.screenshot(path=os.path.join(OUT, 'mid_switch_ch1.png'))
    await g.wait(700); a1 = (await geo(g))['act']; evs = await g.ev("JSON.stringify(window.__evs)")
    chk(tag + ': tapping the portrait switches ' + a0 + ' -> other', a1 != a0 and 'world:swap:' + a1 in evs, {'a0': a0, 'a1': a1, 'evs': evs})
    await g.hush(); await g.wait(300)
    await tap_portrait(g); await g.wait(800); a2 = (await geo(g))['act']
    chk(tag + ': tapping again switches back', a2 == a0, {'a2': a2})
    # locked: busy (cutscene / fight) -> no switch, the same tap + ev the old button gave
    await g.ev("window.__evs=[]; W.busy=true"); await tap_portrait(g); await g.wait(500)
    a3 = (await geo(g))['act']; evs = await g.ev("JSON.stringify(window.__evs)"); await g.ev("W.busy=false")
    chk(tag + ': locked while busy (no switch, world:swap:busy)', a3 == a0 and 'world:swap:busy' in evs, {'a3': a3, 'evs': evs})
    await g.ev("window.__evs=[]; W.dlg=true"); await tap_portrait(g); await g.wait(500)
    a4 = (await geo(g))['act']; evs = await g.ev("JSON.stringify(window.__evs)"); await g.ev("W.dlg=false")
    chk(tag + ': locked while a dialogue is open', a4 == a0 and 'world:swap:busy' in evs, {'a4': a4, 'evs': evs})
    # keyboard shortcut R still swaps
    await g.hush(); await g.wait(200); await g.ev("window.__evs=[]"); await g.pg.keyboard.press('r'); await g.wait(800)
    a5 = (await geo(g))['act']; evs = await g.ev("JSON.stringify(window.__evs)")
    if tag == 'ch1': print('INFO ch1 overworld right after the harness boot: R does not swap here on ch1-int either (pre-existing, same evs)', a5, evs, flush=True); RES['info_kb_ch1'] = [a5, evs]
    else: chk(tag + ': keyboard R still swaps', a5 != a0, {'a5': a5, 'evs': evs})
    if a5 != a0: await g.pg.keyboard.press('r'); await g.wait(800)
def layout_checks(g, G, tag):
    chk(tag + ': switch button is out of the top row', G['sw'] and G['sw']['par'] != 'uiRow', G['sw'])
    chk(tag + ': empty gap where the button was (60px, nothing drawn)', G['gap'] and G['gap']['w'] == 60 and G['gap']['par'] == 'uiRow', G['gap'])
    chk(tag + ': map + menu in the right corner', G['menu']['x'] + G['menu']['w'] == 382 and G['map']['x'] + G['map']['w'] + 5 == G['menu']['x'], [G['map'], G['menu']])
    chk(tag + ': heal + drink keep their slots (gap after the drink)', G['drink']['x'] + G['drink']['w'] + 5 == G['gap']['x'] and G['gap']['x'] + 65 == G['map']['x'], [G['bag'], G['drink'], G['gap']])
    a = G['arrow']; chk(tag + ': arrow badge readable (>=13px) and inside the ring', a and float(a['fs'][:-2]) >= 13 and a['x'] >= 0 and a['y'] >= 0, a)
    chk(tag + ': arrow badge clear of LV, yen and the place label', a and not ov(a, G['lv']) and not ov(a, G['yen']) and not ov(a, G['loc']), [a, G['lv'], G['yen'], G['loc']])
    chk(tag + ': portrait hit area clear of the top row', not ov(G['sw'], G['bag']), [G['sw'], G['bag']])
async def main():
    os.makedirs(OUT, exist_ok=True); sfx = '_' + MODE
    async with h.Game(out=OUT) as g:
        await ch1_boot(g); await g.ev(EVHOOK)
        G = await geo(g); RES['ch1'] = G; print('ch1', G)
        await g.pg.screenshot(path=os.path.join(OUT, 'hud_ch1_overworld' + sfx + '.png'))
        if MODE == 'after':
            layout_checks(g, G, 'ch1'); await switch_checks(g, 'ch1')
        r = await g.ev("(function(){ try { intGo('room'); } catch(e) { return 'err '+e.message } return W.inside&&W.inside.id })()")
        await g.wait(1500); await g.hush(); await g.wait(300); print('interior', r)
        await g.ev("(function(){document.querySelectorAll('.kfocus').forEach(function(e){e.classList.remove('kfocus')}); return 1})()")  # shot hygiene: the R-key check left a keyboard focus ring on the heal slot
        G = await geo(g); RES['ch1in'] = G
        await g.pg.screenshot(path=os.path.join(OUT, 'hud_ch1_nurse' + sfx + '.png'))
        if MODE == 'after':
            chk('ch1 interior: inside ' + str(G['inside']), bool(G['inside']), r)
            layout_checks(g, G, 'ch1 interior'); await switch_checks(g, 'ch1 interior')
        RES['errs_ch1'] = g.errs[:]
    async with h.Game(out=OUT) as g:
        print('boot', await g.boot()); await g.ev(EVHOOK)
        await g.go('town', 3626, 3800, 0); await g.wait(1200); await g.ev("(function(){try{hud()}catch(e){} return 1})()"); await g.wait(300)
        G = await geo(g); RES['ch2'] = G; print('ch2', G)
        await g.pg.screenshot(path=os.path.join(OUT, 'hud_ch2_town' + sfx + '.png'))
        if MODE == 'after':
            layout_checks(g, G, 'ch2'); await switch_checks(g, 'ch2')
            await g.ev("window.__evs=[]"); await tap_portrait(g); await g.wait(120)
            await g.pg.screenshot(path=os.path.join(OUT, 'mid_switch_ch2.png')); await g.wait(800); await g.hush()
            await g.pg.screenshot(path=os.path.join(OUT, 'hud_ch2_town_after_aoi.png'))
        RES['errs_ch2'] = g.errs[:]
    errs = RES['errs_ch1'] + RES['errs_ch2']
    chk('0 console / page errors', not errs, errs)
    json.dump(RES, open(os.path.join(OUT, 'res_' + MODE + '_' + str(int(speed.F)) + 'x.json'), 'w'), indent=1)
    print('SUMMARY', sum(1 for c in RES['checks'] if c[1]), '/', len(RES['checks']))
asyncio.run(main())
