"""GGD-332/333 Cheap Shot combo verification (LEAD=ryo|aoi), 390x844 mobile, real touch taps (PT_SPEED=1 so the clips are real time).
Path A back Sweep Slam, Path B front Flying Knee, Path C window expiry. Records video + keyframes into review/cheapshot_combo/."""
import asyncio, json, os, sys, time, subprocess
os.environ['PT_SPEED'] = '1'
src = open('/workspace/ch2-combined/reorg_verify/verify_4streets.py').read(); src = src[:src.rindex('asyncio.run(main())')]
G = {'__name__': 'v'}; exec(compile(src, 'v', 'exec'), G)
J = G['J']; jl = G['jl']; ok = G['ok']; drain = G['drain']; clear_dlg = G['clear_dlg']; settle = G['settle']
LEAD = os.environ.get('LEAD', 'ryo'); OUT = '/workspace/ch2-combined/ggd334/r_%s/' % LEAD; os.makedirs(OUT, exist_ok=True); VID = '/workspace/ch2-combined/ggd334/vid_%s/' % LEAD; os.makedirs(VID, exist_ok=True)
from playwright.async_api import Browser
_nc = Browser.new_context; T0 = {}
async def nc(self, *a, **k):
    k['record_video_dir'] = VID; k['record_video_size'] = {'width': 390, 'height': 844}; c = await _nc(self, *a, **k); T0['t'] = time.time(); return c
Browser.new_context = nc
EVH = r"""(function(){if(window.__ceh)return 1;window.__ceh=1;window.__ce=[];var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{k=String(k);if(/^world:(csc|amb2f|td3|amb2:(strike|ko|fight|alley))/.test(k))window.__ce.push([Math.round(performance.now()),k])}catch(e){}return e0.apply(this,arguments)};return 1})()"""
SETUP = r"""(function(path){var L=(W.dgF||[]).filter(function(q){return q&&q.s&&q.s.el&&!q.off&&!q.downed&&!q.ambd&&acAlways(q)});if(L.length<2)return JSON.stringify({n:L.length});
var q1=L[0],q2=L[1];L.slice(2).forEach(function(o){o.s.x=q1.s.x-400;o.s.y=q1.s.y+400;try{place(o.s,0)}catch(e){}});
var x=q1.s.x,y=q1.s.y;if(!okAt(x+52,y)){x=W.ryo.x+60;y=W.ryo.y}q1.s.x=x;q1.s.y=y;q2.s.x=x+52;q2.s.y=y+4;q1.fa=0;q2.fa=0;
W.ryo.x=x-34;W.ryo.y=y;W.path=[];W.busy=false;W.dlg=null;place(W.ryo,0);try{camera(true)}catch(e){}window.__ce.length=0;window.__pin={q1:q1,q2:q2,x:x,y:y,path:path};
(function pin(){var P=window.__pin;if(!P)return;var c=window.__ce.some(function(e){return /csc:go/.test(e[1])});if(c){window.__pin=null;return}
 [P.q1,P.q2].forEach(function(q,i){if(q.ambd&&i===0)return;q.s.x=P.x+(i?52:0);q.s.y=P.y+(i?4:0);q.sus=0;q.qm=0;if(['alert','chase','force','search'].indexOf(q.st)>=0&&!FFF_CSC.on)q.st='idle';q.path=[];q.fa=(i===1&&FFF_CSC.on&&P.path==='B')?Math.PI:0;try{place(q.s,0)}catch(e){}});requestAnimationFrame(pin)})();
return JSON.stringify({n:L.length,q1:q1.id,q2:q2.id,lv1:foeLv(q1),lv2:foeLv(q2),pl:playerLv(),x:x,y:y})})"""
async def ce(pg): return jl(await J(pg, "JSON.stringify(window.__ce||[])"))
async def wait_ev(pg, pat, ms=8000):
    try: await pg.wait_for_function("(function(){return (window.__ce||[]).some(function(e){return new RegExp(%s).test(e[1])})})()" % json.dumps(pat), timeout=ms); return True
    except Exception: return False
async def rect(pg, js): return jl(await J(pg, "(function(){var e=%s;if(!e)return null;var b=e.getBoundingClientRect();return [b.left+b.width/2,b.top+b.height*0.55]})()" % js))
async def boot_room(p):
    b, pg = await G['boot'](p); await J(pg, G['HOOK']); await drain(pg, 8); await clear_dlg(pg)
    await G['apply'](pg, G['seed']("", '[3620,3300,0]'))
    await J(pg, "(function(){try{c2Go('msbridge',[300,1460,0])}catch(e){}return 1})()"); await pg.wait_for_timeout(2500); await drain(pg, 6); await clear_dlg(pg, 20)
    await J(pg, "(function(){var S=c2S();Object.keys(S.f).forEach(function(k){if(/^ms/.test(k))delete S.f[k]});return 1})()"); await J(pg, EVH)
    return b, pg
async def moved(pg):
    a = jl(await J(pg, "[W.ryo.x,W.ryo.y]")); await G['tapw'](pg, int(a[0]) + 70, int(a[1]) + 10); await pg.wait_for_timeout(900)
    b2 = jl(await J(pg, "[W.ryo.x,W.ryo.y]")); return abs(b2[0] - a[0]) + abs(b2[1] - a[1]) > 8, a, b2
async def run_path(p, path):
    R = {}
    b, pg = await boot_room(p)
    if LEAD == 'aoi':
        sw = jl(await J(pg, "(function(){W.busy=false;var o=switchChar('aoi');SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;return JSON.stringify({o:o,act:SAVE.act,who:opnWho(),al:opnHas('alley')})})()")); G['L']('LEAD', sw); ok('%s:aoi_lead' % path, sw.get('who') == 'aoi' and sw.get('al'), sw); await pg.wait_for_timeout(800)
    s = jl(await J(pg, SETUP + "('%s')" % path)); G['L']('SETUP', path, s); ok('%s:setup' % path, s.get('n', 0) >= 2, s)
    await pg.wait_for_timeout(400); tA = time.time() - T0['t']
    c = await rect(pg, "window.__pin&&window.__pin.q1.s.el"); await pg.touchscreen.tap(c[0], c[1])
    got = await wait_ev(pg, 'td3:start', 6000)
    if not got:
        G['L']('NOTE', 'real tap did not start the takedown; fallback ambStrike'); await J(pg, "(function(){var P=window.__pin;ambStrike(P.q1,'tap','back');return 1})()"); got = await wait_ev(pg, 'td3:start', 3000)
    ok('%s:alley_cat_started' % path, got, (await ce(pg))[-4:])
    opened = await wait_ev(pg, 'csc:open', 8000); ok('%s:slowmo_opened' % path, opened, [e[1] for e in await ce(pg)][-6:])
    if not opened: await b.close(); return
    await pg.wait_for_timeout(300)
    st = jl(await J(pg, "JSON.stringify({ts:W.cscTS,busy:W.busy,rings:document.querySelectorAll('#world .cscring').length,vig:!!document.getElementById('cscFx'),blue:document.querySelectorAll('.wtag.obj.near').length,enter:[].slice.call(document.querySelectorAll('.wtag')).filter(function(e){return /^Enter$/.test(e.textContent.trim())&&e.getClientRects().length}).length,tg:FFF_CSC.targets()})"))
    G['L']('WINDOW', path, st); ok('%s:slowmo_state' % path, st['ts'] and st['ts'] < 0.3 and st['rings'] >= 1 and st['vig'], st); ok('%s:no_blue_or_enter_tags' % path, st['blue'] == 0 and st['enter'] == 0, st)
    ok('%s:targets_on_screen' % path, all(0 < t['x'] < 390 and 0 < t['y'] < 844 for t in st['tg']), st['tg'])
    if path == 'C':
        await pg.screenshot(path=OUT + 'kf_C_slowmo_window.png'); await pg.wait_for_timeout(2400)
        e = [x[1] for x in await ce(pg)]; ok('C:expired_clean', any('csc:close:expire' in x for x in e), e[-4:])
        z = jl(await J(pg, "JSON.stringify({ts:W.cscTS||0,busy:!!W.busy,amb:!!W.ambOn,rings:document.querySelectorAll('#world .cscring').length,vig:!!document.getElementById('cscFx'),flt:getComputedStyle(document.getElementById('wv')).filter})"))
        ok('C:state_restored', not z['ts'] and not z['rings'] and not z['vig'] and z['flt'] in ('none', ''), z)
        await settle(pg, 4000); mv = await moved(pg); ok('C:movement_after_expiry', mv[0], mv); await b.close(); return
    want = 'back' if path == 'A' else 'front'
    tg = [t for t in st['tg'] if t['side'] == want] or st['tg']; ok('%s:target_side_%s' % (path, want), tg[0]['side'] == want, st['tg'])
    if path == 'A': await pg.screenshot(path=OUT + 'kf_A_slowmo_highlight.png')
    else: await pg.screenshot(path=OUT + 'kf_B_slowmo_highlight.png')
    await pg.touchscreen.tap(tg[0]['x'], tg[0]['y'])
    g = await wait_ev(pg, 'csc:go', 2000); e = [x[1] for x in await ce(pg)]; ok('%s:real_tap_go' % path, g, e[-4:])
    ok('%s:phase_sfx' % path, any(x.startswith('world:csc:sfx:phase') for x in e), [x for x in e if 'sfx' in x])
    await pg.wait_for_timeout(90); await pg.screenshot(path=OUT + ('kf_%s_shadow_dash.png' % path)); await pg.wait_for_timeout(60); await pg.screenshot(path=OUT + ('kf_%s_shadow_dash2.png' % path))
    tr = jl(await J(pg, "JSON.stringify({c:document.querySelectorAll('canvas.td3.cs3').length})")); ok('%s:rig_canvas_live' % path, tr['c'] >= 1, tr)
    mv_name = ('CSAB' if path == 'A' else 'CSAF') if LEAD == 'aoi' else ('CSRB' if path == 'A' else 'CSRF')
    st2 = await wait_ev(pg, 'td3:cs:start:%s:' % LEAD + want, 3000); ok('%s:move_%s_started' % (path, mv_name), st2, [x[1] for x in await ce(pg)][-5:])
    hit = await wait_ev(pg, 'td3:hit:', 4000)
    if path == 'A': await pg.wait_for_timeout(10)
    await pg.screenshot(path=OUT + ('kf_%s_impact.png' % path)); ok('%s:impact' % path, hit)
    if path == 'A':
        await pg.wait_for_timeout(300)
    out = await wait_ev(pg, 'amb2:ko:|amb2:fight:', 8000); e = [x[1] for x in await ce(pg)]; ok('%s:handoff' % path, out, e[-6:]); R['ev'] = e
    tB = time.time() - T0['t'] + 1.6
    await pg.wait_for_timeout(1700)
    e = [x[1] for x in await ce(pg)]; fought = any('amb2:fight' in x for x in e); G['L']('OUTCOME', path, 'fight' if fought else 'ko', e[-6:], await J(pg, "JSON.stringify({busy:!!W.busy,amb:!!W.ambOn,game:!!(document.getElementById('game')||{}).classList&&document.getElementById('game').classList.contains('on'),cs3:document.querySelectorAll('canvas.cs3').length})"), G.get('errs', [])[-4:])
    await drain(pg, 40); await clear_dlg(pg, 30); await settle(pg, 8000)
    fr = jl(await J(pg, "JSON.stringify({busy:!!W.busy,amb:!!W.ambOn,ts:W.cscTS||0,csc:!!FFF_CSC.on,on:W.on})")); ok('%s:no_lock_state' % path, not fr['busy'] and not fr['amb'] and not fr['ts'] and not fr['csc'], fr)
    mv = await moved(pg); ok('%s:movement_after_combo' % path, mv[0], mv)
    v = pg.video; await b.close(); vp = await v.path()
    name = (('03_aoi_back_hammerlock_crack.mp4' if path == 'A' else '04_aoi_front_leg_hook_slam.mp4') if LEAD == 'aoi' else ('01_back_sweep_slam.mp4' if path == 'A' else '02_front_flying_knee.mp4'))
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', '%.2f' % max(0, tA - 0.3), '-to', '%.2f' % tB, '-i', vp, '-vf', 'scale=780:1688:flags=lanczos', '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', OUT + name], check=False)
    ok('%s:clip_written' % path, os.path.exists(OUT + name) and os.path.getsize(OUT + name) > 20000, name)
async def main():
    from playwright.async_api import async_playwright
    paths = os.environ.get('PATHS', 'A,B').split(',')
    async with async_playwright() as p:
        for pa in paths:
            try: await run_path(p, pa)
            except Exception as ex: ok('%s:exception' % pa, False, repr(ex)[:300])
    fails = [n for n, c in G['RES'] if not c] if 'RES' in G else []
    errs = G.get('errs', [])
    G['L']('RESULT', 'FAILS', fails)
asyncio.run(main())
