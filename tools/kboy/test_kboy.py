"""sun1-kboy: one check group per approved item (Erik t997u). Usage: test_kboy.py [ROOT] [SHOTS]
Mobile 390x844 (touch) and desktop 1366x800 (mouse + keys)."""
import asyncio, sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kb_h import *
ROOT = sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
SHOTS = sys.argv[2] if len(sys.argv) > 2 else '/workspace/sun1/shots/kboy/build/test'
os.makedirs(SHOTS, exist_ok=True)
R = []
def ok(name, cond, info=''):
    R.append((name, bool(cond))); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + str(info)[:300] if info != '' else ''), flush=True)
EVS = "JSON.stringify(ST.events.filter(function(e){return /^world:hh:|cue:hh/.test(e)}).slice(-60))"
async def evclear(pg): await J(pg, "ST.events.length=0;1")
async def wait_st(pg, want, ms=8000):
    for _ in range(ms // 50):
        s = await J(pg, "FFF_HH.cur()?FFF_HH.cur().st():'closed'")
        if s == want: return True
        await pg.wait_for_timeout(50)
    return False
async def lcd_px(pg, x, y):
    return await pg.evaluate("([x,y])=>{var c=[...document.querySelectorAll('#j6hh canvas')].find(c=>c.width===362);if(!c)return null;var d=c.getContext('2d').getImageData(x,y,1,1).data;return [d[0],d[1],d[2]]}", [x, y])
async def shell_px(pg, x, y):
    return await pg.evaluate("([x,y])=>{var c=document.querySelector('#j6hh canvas');var W0=c.width,H0=c.height,s=Math.min(W0/390,H0/844),ox=(W0-390*s)/2,oy=(H0-844*s)/2;var d=c.getContext('2d').getImageData(Math.round(ox+x*s),Math.round(oy+y*s),1,1).data;return [d[0],d[1],d[2]]}", [x, y])
def near(a, b, tol=14): return a is not None and all(abs(a[i] - b[i]) <= tol for i in range(3))
async def touch(ctx, pg, x, y, hold=None):
    G = await pg.evaluate(geo_js()); X, Y = G[1] + x * G[0], G[2] + y * G[0]
    cdp = await ctx.new_cdp_session(pg)
    await cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': X, 'y': Y}]})
    if hold is None: await pg.wait_for_timeout(40); await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); return None
    return cdp
async def release(cdp): await cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
async def open_bet(pg, cid='rin', stake=1):
    """a rematch with a stake, the real way: talk -> Play -> bet -> banter -> the console opens"""
    await J(pg, "(function(){var h=FFF_HH.S();h.beat=h.beat||{};h.beat['%s']=1;SAVE.items=Math.max(SAVE.items|0,20);save();return 1})()" % cid)
    await J(pg, "(function(){var C=FFF_HH.CH['%s'];if(W.inside)intExit(true);if(/^sf_/.test(C.id))fldGo(C.room);else intGo(C.id);return 1})()" % cid); await pg.wait_for_timeout(1700); await J(pg, HUSH)
    await J(pg, "var q=W.hhS.filter(function(r){return r.id==='%s'})[0]; W.ryo.x=q.talk[0]; W.ryo.y=q.talk[1]; place(W.ryo,0); camera(true); W.tagSig=''; 1" % cid); await pg.wait_for_timeout(700)
    await J(pg, "FFF_HH.talk('%s');1" % cid); await pg.wait_for_timeout(700)
    for _ in range(8):
        if await J(pg, "[...document.querySelectorAll('#wdlg button')].some(function(e){return /^\\W*Play/.test(e.textContent)&&e.offsetParent!==null})"): break
        await J(pg, "(function(){var b=[...document.querySelectorAll('#wdlg button')].find(function(e){return /Next|OK/.test(e.textContent)&&e.offsetParent!==null});if(b)b.click();return 1})()"); await pg.wait_for_timeout(450)
    await J(pg, "(function(){var b=[...document.querySelectorAll('#wdlg button')].find(function(e){return /^\\W*Play/.test(e.textContent)&&e.offsetParent!==null});if(b)b.click();return 1})()"); await pg.wait_for_timeout(700)
    await J(pg, "(function(){var b=[...document.querySelectorAll('#wdlg .d2-opt')].find(function(e){return e.textContent.indexOf('\\u00a5%d')>=0});if(b)b.click();return 1})()" % stake); await pg.wait_for_timeout(700)
    for _ in range(20):
        if await J(pg, "!!FFF_HH.cur()"): break
        await J(pg, "(function(){var d=document.getElementById('wdlg');var b=d&&[...d.querySelectorAll('button')].find(function(e){return e.offsetParent!==null&&/Next|Done|OK|Continue|Close/i.test(e.textContent)});if(b)b.click();else if(d)d.click();return 1})()"); await pg.wait_for_timeout(400)
    return await J(pg, "!!FFF_HH.cur()")

async def mobile(p):
    errs = []; b, ctx, pg = await open_game(p, ROOT, mobile=True, errs=errs)
    # ---------- 9: the menu's mini screen is tappable ----------
    await J(pg, "pause('home');1"); await pg.wait_for_timeout(500)
    await J(pg, "(function(){var b=document.querySelector('[data-s=hh]');b.click();return 1})()"); await pg.wait_for_timeout(700)
    lc = await pg.evaluate("(()=>{var e=document.querySelector('.hh-lcd');if(!e)return null;e.scrollIntoView({block:'center'});var r=e.getBoundingClientRect();return {go:e.classList.contains('go'),role:e.getAttribute('role'),hh:e.dataset.hh,w:r.width,h:r.height,x:r.x+r.width/2,y:r.y+r.height/2}})()")
    await pg.screenshot(path=SHOTS + '/m_09_menu_mini_screen.png')
    ok('9 mini screen: a button (role, data-hh=cpu), at least 44 px each way', lc and lc['go'] and lc['role'] == 'button' and lc['hh'] == 'cpu' and lc['w'] >= 44 and lc['h'] >= 44, lc)
    await evclear(pg); await snd(pg)
    await pg.touchscreen.tap(lc['x'], lc['y']); await pg.wait_for_timeout(150)
    ok('9 tapping the mini screen turns the console on (VS CPU)', await J(pg, "!!FFF_HH.cur()&&FFF_HH.cur().st()==='boot'"), await J(pg, EVS))
    # ---------- 5: boot ----------
    p0 = await J(pg, "JSON.stringify(FFF_HH.cur().power())")
    await pg.screenshot(path=SHOTS + '/m_05_boot_switch.png')
    t_open = await J(pg, "performance.now()")
    pts = []
    for _ in range(60):
        s_ = await J(pg, "JSON.stringify({st:FFF_HH.cur().st(),p:FFF_HH.cur().power(),t:performance.now()})"); pts.append(s_)
        if s_['st'] != 'boot': break
        await pg.wait_for_timeout(40)
    sn = await snd(pg)
    lg = (pts[-2] if len(pts) > 1 else pts[-1])['p'].get('logo') or {}
    ok('5 logo: "Kitsune" and "BOY" never touch (gap 12, measured)', lg and lg['gap'] >= 8 and lg['w1'] > 60 and lg['w2'] > 30, lg)
    ok('5 LED comes on with the switch (on during boot)', any(x['p']['led'] for x in pts if x['st'] == 'boot'), [x['p']['led'] for x in pts][:6])
    pings = [x for x in sn if x[1] == 'cue' and x[2] == 'hh:ping']; starts = [x for x in sn if x[1] == 'cue' and x[2] == 'hh:start']
    t_int = next((x['t'] for x in pts if x['st'] != 'boot'), None)
    ok('5 one ping, on the logo landing (~1.1 s), no old start sting', len(pings) == 1 and not starts and 0.9 <= (pings[0][0] - t_open) / 1000 + 0.15 <= 1.45, [len(pings), len(starts), pings and (pings[0][0] - t_open)])
    ok('5 boot is about 1.6 s, then the VS screen', t_int and 1.35 <= (t_int - t_open) / 1000 + 0.15 <= 2.0, t_int and (t_int - t_open))
    ok('7 the speaker filter is on while the console is open', p0.get('spk'), p0)
    await J(pg, "FFF_HH.cur().kill(true);1"); await pg.wait_for_timeout(500); await J(pg, HUSH)
    ok('7 the speaker filter comes off when the console closes', not await J(pg, "FFF_HH.KB.spk()"))
    await J(pg, "FFF_HH.practice();1"); await pg.wait_for_timeout(16); c0 = await lcd_px(pg, 20, 20)
    await pg.wait_for_timeout(500); c1 = await lcd_px(pg, 20, 20)
    ok('5 the LCD fades in from unlit (%s -> %s)' % (c0, c1), near(c0, [134, 143, 105], 30) and near(c1, [155, 188, 15], 20), [c0, c1])
    await J(pg, "FFF_HH.cur().kill(true);1"); await pg.wait_for_timeout(400); await J(pg, HUSH)
    await snd(pg); await J(pg, "FFF_HH.practice();1"); await pg.wait_for_timeout(300); await touch(ctx, pg, 200, 300); await pg.wait_for_timeout(120)
    s1 = await J(pg, "FFF_HH.cur().st()"); sn = await snd(pg)
    ok('5 a tap skips the boot (straight to VS, no ping)', s1 == 'intro' and not any(x[2] == 'hh:ping' for x in sn), [s1, sn])
    # ---------- 2: START / SELECT ----------
    zs = await J(pg, "JSON.stringify([FFF_HH.zone(230,806),FFF_HH.zone(160,806),FFF_HH.zone(201,786),FFF_HH.zone(258,826),FFF_HH.zone(200,420),FFF_HH.zone(334,696)])")
    ok('2 START / SELECT own their rects, no longer the stick; LCD stays stick, A stays A', zs == ['start', 'select', 'start', 'start', 'stk', 'a'], zs)
    await wait_st(pg, 'play')
    await pg.wait_for_timeout(1600)
    x0 = await J(pg, "FFF_HH.cur().G._pe()[0].x")
    cdp = await touch(ctx, pg, 230, 806, hold=True); await pg.wait_for_timeout(80)
    await pg.screenshot(path=SHOTS + '/m_02_start_pause.png')
    sp = await J(pg, "JSON.stringify({st:FFF_HH.cur().st(),pan:FFF_HH.cur().panel(),txt:(document.querySelector('#j6hh .hhpan')||{}).textContent||''})")
    START_PX = await shell_px(pg, 230, 806)
    await release(cdp); await pg.wait_for_timeout(500)
    x1 = await J(pg, "FFF_HH.cur().G._pe()[0].x"); tt = await J(pg, "JSON.stringify(FFF_HH.cur().G._pe().map(function(f){return [Math.round(f.x),Math.round(f.y||0)]}))")
    await pg.wait_for_timeout(600); tt2 = await J(pg, "JSON.stringify(FFF_HH.cur().G._pe().map(function(f){return [Math.round(f.x),Math.round(f.y||0)]}))")
    ok('2 START pauses (PAUSED, Resume / Shut off), does not walk the fighter, the match holds', sp['st'] == 'pause' and 'PAUSED' in sp['txt'] and 'Resume' in sp['txt'] and 'Shut off' in sp['txt'] and abs(x1 - x0) < 1 and tt == tt2, [sp, x0, x1, tt, tt2])
    btns = await pg.evaluate("[...document.querySelectorAll('#j6hh .hhpan button')].map(b=>{var r=b.getBoundingClientRect();return [b.textContent,Math.round(r.width),Math.round(r.height)]})")
    ok('2 pause buttons are 44 px+ tall', btns and all(x[2] >= 44 for x in btns), btns)
    await J(pg, "[...document.querySelectorAll('#j6hh .hhpan button')].find(b=>/Resume/.test(b.textContent)).click();1"); await pg.wait_for_timeout(200)
    ok('2 Resume returns to the match', await J(pg, "FFF_HH.cur().st()") == 'play')
    await touch(ctx, pg, 160, 806); await pg.wait_for_timeout(200)
    hp = await J(pg, "JSON.stringify({st:FFF_HH.cur().st(),t:(document.querySelector('#j6hh .hhpan.help')||{}).textContent||''})")
    await pg.screenshot(path=SHOTS + '/m_02_select_controls.png')
    ok('2 SELECT shows the controls (touch wording on a phone)', hp['st'] == 'help' and 'CONTROLS' in hp['t'] and 'Drag left / right' in hp['t'] and 'Shut off' in hp['t'] and 'Esc' not in hp['t'], hp)
    await touch(ctx, pg, 200, 300); await pg.wait_for_timeout(200)
    ok('2 a tap closes the controls, back to the match', await J(pg, "FFF_HH.cur().st()") == 'play')
    # ---------- 6: press-in, no click ----------
    await snd(pg); await J(pg, "FFF_HH.cur().sys('start');1"); await pg.wait_for_timeout(150)
    a_up_top = await shell_px(pg, 334, 665)
    cdp = await touch(ctx, pg, 334, 696, hold=True); await pg.wait_for_timeout(80)
    a_dn_top = await shell_px(pg, 334, 665); await pg.screenshot(path=SHOTS + '/m_06_press_A.png')
    await release(cdp); await pg.wait_for_timeout(100); sn = await snd(pg)
    ok('6 A presses in: its top edge drops (cap -> shell colour)', not near(a_up_top, a_dn_top, 10) and near(a_dn_top, [201, 193, 173], 26), [a_up_top, a_dn_top])
    ok('6 no click sound on the press (no oscillator / sample / UI sound)', not [x for x in sn if x[1] in ('osc', 'buf', 'AU.play')], sn)
    st_up = await shell_px(pg, 230, 806)
    ok('6 START presses in too (darker cap while held)', START_PX and st_up and sum(START_PX) < sum(st_up) - 30, [START_PX, st_up])
    await J(pg, "FFF_HH.cur().sys('start');1"); await pg.wait_for_timeout(100)
    # ---------- 3 + 4: result A / B, Again warm ----------
    await J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(700)
    rb = await pg.evaluate("[...document.querySelectorAll('#j6hh .hhres button')].map(b=>{var c=getComputedStyle(b),r=b.getBoundingClientRect();return [b.textContent,c.backgroundColor,c.backgroundImage,Math.round(r.height)]})")
    await pg.screenshot(path=SHOTS + '/m_03_result.png')
    pal = {'rgb(48, 98, 48)', 'rgb(155, 188, 15)'}
    ok('3 result buttons show B Done / A Again in the green palette (no orange), 44 px+', len(rb) == 2 and rb[0][0] == 'BDone' and rb[1][0] == 'AAgain' and all(x[1] in pal and x[2] == 'none' and x[3] >= 44 for x in rb), rb)
    await evclear(pg); await snd(pg)
    await pg.evaluate("window.__fl=[];(function f(){window.__fl.push(!!document.getElementById('j6hh'));if(window.__fl.length<40)requestAnimationFrame(f)})()")
    await touch(ctx, pg, 334, 696); await pg.wait_for_timeout(250)
    w = await J(pg, "JSON.stringify({st:FFF_HH.cur()&&FFF_HH.cur().st(),warm:FFF_HH.cur()&&FFF_HH.cur().warm,p:FFF_HH.cur()&&FFF_HH.cur().power()})"); ev = await J(pg, EVS); sn = await snd(pg); fl = await pg.evaluate("window.__fl")
    ok('3 the A button on the result = Again', w['st'] in ('intro', 'play') and w['warm'], w)
    ok('4 Again keeps the console on: no boot, no switch, no ping, LED stays lit, straight to VS', 'world:hh:warm' in ev and 'world:hh:switch:on' not in ev and not any('ping' in e for e in ev) and w['p']['led'] and not any(x[2] == 'hh:ping' for x in sn), [ev, w])
    ok('4 no frame without the console during the hand-off; the world stays frozen', all(fl) and await J(pg, "W.paused===true"), fl.count(False))
    await wait_st(pg, 'play'); await J(pg, "FFF_HH.cur().end(false);1"); await pg.wait_for_timeout(700)
    await touch(ctx, pg, 258, 740); await pg.wait_for_timeout(300)
    ok('3 the B button on the result = Done (console closes, world back)', not await J(pg, "!!FFF_HH.cur()") and await J(pg, "!document.getElementById('j6hh')"))
    await J(pg, HUSH)
    # ---------- 1: Shut off ----------
    await J(pg, "FFF_HH.practice();1"); await wait_st(pg, 'play')
    sw = await pg.evaluate("(()=>{var b=document.querySelector('#j6hh .hhx');var r=b.getBoundingClientRect();return {t:b.textContent,al:b.getAttribute('aria-label'),x:r.x,y:r.y,w:r.width,h:r.height}})()")
    ok('1 the switch: label "Shut off", hit area 44 px+ each way, on the console top edge (top-left)', sw['t'] == 'Shut off' and sw['al'] == 'Shut off' and sw['w'] >= 44 and sw['h'] >= 44 and sw['x'] < 60 and sw['y'] <= 2, sw)
    kn0 = await shell_px(pg, 74, 19)
    await evclear(pg); await snd(pg)
    await pg.touchscreen.tap(sw['x'] + sw['w'] * 0.6, sw['y'] + sw['h'] / 2); await pg.wait_for_timeout(60)
    s_off = await J(pg, "JSON.stringify({st:FFF_HH.cur().st(),p:FFF_HH.cur().power(),pan:FFF_HH.cur().panel()})")
    await pg.wait_for_timeout(240); f_mid = await lcd_px(pg, 20, 20); await pg.screenshot(path=SHOTS + '/m_01_shutoff_fade.png')
    kn1 = await shell_px(pg, 74, 19)
    await pg.wait_for_timeout(260); low = await J(pg, "FFF_HH.cur()?JSON.stringify(FFF_HH.cur().power()):null"); await pg.screenshot(path=SHOTS + '/m_01_shutoff_lower.png')
    await pg.wait_for_timeout(700); sn = await snd(pg); ev = await J(pg, EVS)
    ok('1 no bet: no confirm, straight to off; LED off at once', s_off['st'] == 'off' and not s_off['pan'] and not s_off['p']['led'], s_off)
    ok('1 the knob slides to OFF', kn0 and kn1 and not near(kn0, kn1, 8), [kn0, kn1])
    ok('1 the LCD fades toward unlit', f_mid and not near(f_mid, [155, 188, 15], 10), f_mid)
    ok('1 then the console lowers', low and low['lower'], low)
    ok('1 no sound: no oscillator / sample / cue during shut off; the music is cut', not [x for x in sn if x[1] in ('osc', 'cue', 'AU.play')] and any(x[1] == 'AU.music' and x[2] == 'null' for x in sn), sn)
    ok('1 closed afterwards, world unlocked, filter off', await J(pg, "!FFF_HH.cur()&&!document.getElementById('j6hh')&&!FFF_HH.KB.spk()"), ev[-6:])
    await J(pg, HUSH)
    okb = await open_bet(pg, 'rin', 1)
    yb = await J(pg, "SAVE.items|0"); mb = await J(pg, "FFF_HH.purse.money('rin')")
    await J(pg, "document.querySelector('#j6hh .hhx').click();1"); await pg.wait_for_timeout(80); pre = await J(pg, "FFF_HH.cur()?FFF_HH.cur().st():'closed'")
    await pg.wait_for_timeout(1200); await J(pg, HUSH)
    ok('1 with a bet, shutting off before the fight starts: no confirm, nothing forfeited', okb and pre == 'off' and (await J(pg, "SAVE.items|0")) == yb and (await J(pg, "FFF_HH.purse.money('rin')")) == mb, [okb, pre, yb, mb])
    okb = await open_bet(pg, 'rin', 1); await wait_st(pg, 'play')
    yb = await J(pg, "SAVE.items|0")
    await J(pg, "document.querySelector('#j6hh .hhx').click();1"); await pg.wait_for_timeout(200)
    cf = await J(pg, "JSON.stringify({st:FFF_HH.cur().st(),t:(document.querySelector('#j6hh .hhpan.confirm')||{}).textContent||''})")
    await pg.screenshot(path=SHOTS + '/m_01_confirm_bet.png')
    ok('1 with a bet mid-fight: a confirm ("SHUT OFF?", forfeit \u00a51, Keep playing / Shut off)', cf['st'] == 'confirm' and 'SHUT OFF?' in cf['t'] and 'forfeit \u00a51' in cf['t'] and 'Keep playing' in cf['t'], cf)
    await J(pg, "[...document.querySelectorAll('#j6hh .hhpan button')].find(b=>/Keep/.test(b.textContent)).click();1"); await pg.wait_for_timeout(200)
    ok('1 Keep playing returns to the match, nothing lost', await J(pg, "FFF_HH.cur().st()") == 'play' and (await J(pg, "SAVE.items|0")) == yb)
    await J(pg, "document.querySelector('#j6hh .hhx').click();1"); await pg.wait_for_timeout(200)
    await J(pg, "[...document.querySelectorAll('#j6hh .hhpan button')].find(b=>/Shut off/.test(b.textContent)).click();1"); await pg.wait_for_timeout(1300); await J(pg, HUSH)
    ok('1 confirming forfeits the stake (yen -1)', not await J(pg, "!!FFF_HH.cur()") and (await J(pg, "SAVE.items|0")) == yb - 1, [yb, await J(pg, "SAVE.items|0")])
    await J(pg, "FFF_HH.practice();1"); await wait_st(pg, 'play'); await J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(500); await evclear(pg)
    await J(pg, "document.querySelector('#j6hh .hhx').click();1"); await pg.wait_for_timeout(1300); ev = await J(pg, EVS)
    ok('1 shutting off on the result screen closes like Done (not a quit)', 'world:hh:close:done' in ev and 'world:hh:close:quit' not in ev, ev[-5:])
    await J(pg, HUSH)
    await J(pg, "FFF_HH.practice();1"); await pg.wait_for_timeout(100)
    ok('8 phone: touch hints (no keyboard label on the switch)', not await J(pg, "FFF_HH.cur().desk") and not await J(pg, "!!document.querySelector('#j6hh .hhx kbd')"))
    await J(pg, "FFF_HH.cur().kill(true);1"); await pg.wait_for_timeout(400)
    ok('mobile: no page errors', not errs, errs[:3])
    await b.close()

async def desktop(p):
    errs = []; b, ctx, pg = await open_game(p, ROOT, mobile=False, errs=errs)
    await J(pg, "FFF_HH.practice();1"); await pg.wait_for_timeout(300)
    await pg.keyboard.press('z'); await pg.wait_for_timeout(100)
    ok('5 desktop: a key skips the boot', await J(pg, "FFF_HH.cur().st()") == 'intro')
    await pg.wait_for_timeout(400); await pg.screenshot(path=SHOTS + '/d_08_intro_keys.png')
    sw = await pg.evaluate("(()=>{var b=document.querySelector('#j6hh .hhx');var r=b.getBoundingClientRect();return {t:b.textContent,k:(b.querySelector('kbd')||{}).textContent,x:r.x,w:r.width,h:r.height,desk:FFF_HH.cur().desk,cls:document.getElementById('j6hh').className}})()")
    G = await pg.evaluate(geo_js())
    ok('8 desktop: keyboard mode, "Esc" on the switch; the switch sits on the console, 44 px+', sw['desk'] and sw['cls'] == 'desk' and sw['k'] == 'Esc' and G[1] <= sw['x'] < G[1] + 60 and sw['w'] >= 44 and sw['h'] >= 44, [sw, G])
    await wait_st(pg, 'play')
    await pg.keyboard.press('Shift'); await pg.wait_for_timeout(200)
    hp = await J(pg, "(document.querySelector('#j6hh .hhpan.help')||{}).textContent||''"); await pg.screenshot(path=SHOTS + '/d_02_controls_keys.png')
    ok('8 desktop controls list the keys (arrows, Z / J, X / K, Enter, Shift, Esc)', all(k in hp for k in ['\u2190 \u2192', 'Z / J', 'X / K', 'Enter', 'Shift', 'Esc']), hp)
    await pg.keyboard.press('Shift'); await pg.wait_for_timeout(150)
    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(150); s1 = await J(pg, "FFF_HH.cur().st()")
    await pg.keyboard.press('Enter'); await pg.wait_for_timeout(150); s2 = await J(pg, "FFF_HH.cur().st()")
    ok('2 desktop: Enter = START (pause / resume)', s1 == 'pause' and s2 == 'play', [s1, s2])
    await J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(500)
    await pg.keyboard.press('z'); await pg.wait_for_timeout(200)
    ok('3 desktop: Z (A) on the result = Again', await J(pg, "FFF_HH.cur()&&FFF_HH.cur().warm"))
    await wait_st(pg, 'play'); await J(pg, "FFF_HH.cur().end(true);1"); await pg.wait_for_timeout(500)
    await pg.keyboard.press('x'); await pg.wait_for_timeout(300)
    ok('3 desktop: X (B) on the result = Done', not await J(pg, "!!FFF_HH.cur()"))
    await J(pg, HUSH)
    await J(pg, "FFF_HH.practice();1"); await wait_st(pg, 'play'); await evclear(pg)
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(80); s_ = await J(pg, "FFF_HH.cur()?FFF_HH.cur().st():'closed'")
    await pg.wait_for_timeout(1100); ev = await J(pg, EVS)
    ok('1 Esc takes the same Shut off path (off -> lower -> closed)', s_ == 'off' and 'world:hh:shut:esc' in ev and 'world:hh:lower' in ev and not await J(pg, "!!FFF_HH.cur()"), [s_, ev[-6:]])
    await J(pg, HUSH)
    ok('desktop: no page errors', not errs, errs[:3])
    await b.close()

async def esc_bet(p):
    errs = []; b, ctx, pg = await open_game(p, ROOT, mobile=True, errs=errs)
    okb = await open_bet(pg, 'kaito', 1); await wait_st(pg, 'play'); yb = await J(pg, "SAVE.items|0")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150); s1 = await J(pg, "FFF_HH.cur().st()")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1300); await J(pg, HUSH)
    ok('1 Esc with a bet mid-fight: the first Esc asks, the second shuts off and forfeits', okb and s1 == 'confirm' and not await J(pg, "!!FFF_HH.cur()") and (await J(pg, "SAVE.items|0")) == yb - 1, [okb, s1, yb])
    ok('esc-bet: no page errors', not errs, errs[:3])
    await b.close()

async def main():
    async with async_playwright() as p:
        await mobile(p); await desktop(p); await esc_bet(p)
    n = sum(1 for _, c in R if c); print('\n%d/%d passed' % (n, len(R)))
    sys.exit(0 if n == len(R) else 1)
if __name__ == '__main__':
    asyncio.run(main())
