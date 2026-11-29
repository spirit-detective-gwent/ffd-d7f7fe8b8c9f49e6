#!/workspace/pwenv/bin/python3
"""v6568-dbltap2 (Erik t744u): a double-tap / stray tap must never leave a live fight.

Only the Escape button (after the start-of-match leave guard) may flee, at 60%
for regular and wave-2 fights (mini-boss 40%, Gouki 25%, unchanged).

Covers every battle kind and phase: intro banner, mid-fight, wave transition,
result screen. Rapid double-taps and a tap grid. Escape rate over many trials.

usage: test_leave2.py <worktree> [port]
"""
import asyncio, sys, functools, http.server, socketserver, threading, math
from pathlib import Path
from playwright.async_api import async_playwright

root = Path(sys.argv[1]).resolve()
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 52681

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (root / 'index.html').read_bytes()
                n = b'root.WORLD_API = {'
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(root)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return h

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
RES = []
def ok(name, cond, extra=''):
    RES.append((bool(cond), name, extra))
    print(('PASS ' if cond else 'FAIL ') + name + ((' :: ' + str(extra)[:400]) if extra else ''), flush=True)

async def ev(pg, code):
    return await pg.evaluate(
        "(c)=>{try{var r=__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}",
        code)

async def skipall(pg, n=12):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(250)
            c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c)
        await pg.wait_for_timeout(250)
    await pg.evaluate("(()=>{var b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Close'&&e.offsetParent);if(b)b.click()})()")

async def boot(p):
    b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
    ctx = await b.new_context(
        viewport={'width': 390, 'height': 844}, device_scale_factor=1,
        is_mobile=True, has_touch=True,
        user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html')
    await pg.wait_for_timeout(3500)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(2000)
    await skipall(pg, 12)
    return b, ctx, pg, errs

# kinds: (name, startMatch story object as JS literal)
KINDS = [
    ('story_bully', "{foes:['bully1'],esc:0.6,drop:0,ctx:{place:'hall'}}"),
    ('gang_w1', "{foes:['bully1','bully2','bully3'],esc:0.6,drop:0,ctx:{outGang:1,wave:{n:1,of:2,cnt:2}}}"),
    ('gang_w2', "{foes:['bully3','bully4'],esc:0.6,drop:0,ctx:{outGang:1,wave:{n:2,of:2,cnt:2}}}"),
    ('room_spawn', "{foes:['bully1','bully2'],esc:0.6,drop:0,ctx:{dg:'field',dgk:'r0',dgm:'sf_lockers'}}"),
    ('entrance', "{foes:['bully1','bully2'],esc:0.6,drop:0,ctx:{dg:'field',fldEnt:1,dgk:'h0',dgm:'sf_bay',place:'Sports Storehouse'}}"),
    ('sidequest', "{foes:['bully2','bully3'],esc:0.6,drop:0,ctx:{dg:'cafe',sq:1}}"),
    ('mini', "{foes:['mb_field'],esc:0.4,mini:'mb_field',drop:0,ctx:{mini:'mb_field',dg:'field'}}"),
    ('boss', "{foes:['gouki'],esc:0.25,boss:true,drop:0,ctx:{}}"),
    ('ch2_street', "{foes:['chinpira1'],esc:0.6,drop:0,ctx:{dg:'c2',place:'Neon Strip'}}"),
    ('ngp_bully', "{foes:['bully4'],esc:0.6,drop:0,ctx:{place:'hall',ngp:1}}"),
]

GRID = [
    (30, 30), (195, 30), (360, 30),
    (30, 200), (195, 200), (360, 200),
    (30, 500), (195, 500), (360, 500),
    (30, 700), (195, 700), (360, 800),
]

async def start(pg, kind_js, banner=False):
    ban = 'false' if not banner else 'undefined'
    return await ev(pg, f"""(function(){{
      window.FFF_ESC_ROLL=0; window.FFF_NO_VC=1; window.FFF_WAVE_BANNER={ban};
      window.__ends=[]; FFF_UI.ST.events=[];
      FFF_UI.startMatch('ryo', Object.assign({kind_js}, {{
        onEnd:function(win,st){{ window.__ends.push({{win:!!win,escaped:!!(st&&st.escaped)}}); }}
      }}));
      return {{inGame:!!FFF_UI.ST.inGame, phase:FFF_UI.ST.phase, esc:FFF_UI.ST.story&&FFF_UI.ST.story.esc,
               guard:FFF_UI.ST._leaveGuard||0, now:performance.now(),
               midOk:typeof FFF_UI.midFightLeaveOk==='function'?FFF_UI.midFightLeaveOk():null}};
    }})()""")

async def st(pg):
    return await ev(pg, """({
      inGame:!!FFF_UI.ST.inGame, phase:FFF_UI.ST.phase, busy:!!FFF_UI.ST.busy,
      over:!!(FFF_UI.ST.b&&FFF_UI.ST.b.over), escaped:!!(FFF_UI.ST.story&&FFF_UI.ST.story.escaped),
      gameOn:!!(document.getElementById('game')&&document.getElementById('game').classList.contains('on')),
      resultOn:!!(document.getElementById('result')&&document.getElementById('result').classList.contains('on')),
      banner:!!document.getElementById('fwvB'),
      ends:window.__ends||[],
      evs:(FFF_UI.ST.events||[]).filter(function(s){return /escape|story:back|leave:|match:end|vc:leave/.test(s)}).slice(-16),
      midOk:typeof FFF_UI.midFightLeaveOk==='function'?FFF_UI.midFightLeaveOk():null,
      btn:(function(){var r=document.getElementById('btnRun');if(!r)return null;var b=r.getBoundingClientRect();
        return {hidden:!!r.hidden,disabled:!!r.disabled,x:b.left+b.width/2,y:b.top+b.height/2,w:b.width,h:b.height};})()
    })""")

def left(s):
    if not isinstance(s, dict) or s.get('__err'):
        return 'err'
    evs = s.get('evs') or []
    return (not s.get('inGame')) or s.get('escaped') or any((e.get('escaped') if isinstance(e, dict) else False) for e in (s.get('ends') or [])) or any(('escape:ok' in str(x) or str(x)=='story:back') for x in evs)

async def esc_xy(pg):
    s = await st(pg)
    b = (s or {}).get('btn') or {}
    if b.get('w'):
        return b['x'], b['y'], s
    xy = await ev(pg, """(function(){var r=document.getElementById('btnRun');if(!r)return [343,433];
      r.hidden=false; var b=r.getBoundingClientRect(); return [b.left+b.width/2, b.top+b.height/2];})()""")
    return xy[0], xy[1], s

async def double_tap(pg, x, y, gap=160):
    await pg.touchscreen.tap(x, y)
    await pg.wait_for_timeout(gap)
    await pg.touchscreen.tap(x, y)

async def settle_banner(pg):
    await ev(pg, "if(window.FFF_WAVE) FFF_WAVE.stop(); if(FFF_UI.ST) FFF_UI.ST.busy=false;")
    # wait out the start guard (600ms) plus catcher
    await pg.wait_for_timeout(750)

async def case_immediate(pg, name, kind_js):
    """Double-tap Escape and a mid-screen burst the instant the match starts — must stay."""
    s0 = await start(pg, kind_js, banner=False)
    x, y, _ = await esc_xy(pg)
    await double_tap(pg, x, y, 150)
    await double_tap(pg, 195, 400, 120)
    await pg.wait_for_timeout(400)
    s1 = await st(pg)
    ok(f'{name}: immediate Escape+center dbltap stays in fight', not left(s1) and s1.get('inGame'),
       {'start': s0, 'xy': [x, y], 'after': {k: s1.get(k) for k in ('inGame','escaped','evs','ends','midOk')}})
    return s1

async def case_grid(pg, name, kind_js, phase='mid'):
    """Tap grid + rapid bursts, never on Escape after the guard. Fight must stay live."""
    banner = phase == 'banner'
    s0 = await start(pg, kind_js, banner=banner)
    if phase == 'banner':
        for _ in range(25):
            if await pg.evaluate("!!document.getElementById('fwvB')"):
                break
            await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(200)
    elif phase == 'mid':
        await settle_banner(pg)
    pts = list(GRID)
    if phase == 'banner':
        # include Escape coords — banner skip must not flee
        x, y, _ = await esc_xy(pg)
        pts = [(x, y)] + pts
    for (x, y) in pts:
        await double_tap(pg, x, y, 120)
    # a 4-tap burst at center
    for _ in range(4):
        await pg.touchscreen.tap(195, 420)
        await pg.wait_for_timeout(70)
    await pg.wait_for_timeout(300)
    s1 = await st(pg)
    still = not left(s1) and s1.get('inGame')
    ok(f'{name}: {phase} tap-grid stays in fight', still,
       {'start': s0, 'after': {k: s1.get(k) for k in ('inGame','escaped','evs','ends','banner','phase')}})
    return s1

async def case_result(pg, name):
    """Win, then double-tap the result / many points; must not re-enter then abort. Stay on result or cleanly in a next wave."""
    s0 = await start(pg, KINDS[1][1], banner=False)  # gang w1
    await ev(pg, "if(window.FFF_WAVE) FFF_WAVE.stop(); FFF_UI.ST.busy=false; window.FFF_VC_K=0.25; window.FFF_NO_VC=null;")
    await pg.wait_for_timeout(200)
    await ev(pg, """(function(){var ST=FFF_UI.ST,b=ST.b; if(!b)return 0;
      (b.grp||[]).forEach(function(s){s.hp=0;}); if(b.s[1])b.s[1].hp=0; b.over=true; b.winner=0; FFF_UI.endMatch(); return 1;})()""")
    # skip cine
    for _ in range(40):
        await ev(pg, "if (typeof VC!=='undefined' && VC && VC.tap) VC.tap()")
        on = await ev(pg, "!!(document.getElementById('result')&&document.getElementById('result').classList.contains('on'))")
        if on: break
        await pg.wait_for_timeout(50)
    for (x, y) in [(195, 400), (195, 200), (30, 30), (360, 800)]:
        await double_tap(pg, x, y, 150)
    await pg.wait_for_timeout(500)
    s1 = await st(pg)
    # Either still on the result (wave-1 win waiting for ROUND 2) or cleanly in wave 2 (auto or button), but not escaped
    evs = s1.get('evs') or []
    fled = s1.get('escaped') or 'escape:ok' in evs
    ok(f'{name}: result-screen dbltaps do not flee', not s1.get('__err') and not fled, {'after': {k: s1.get(k) for k in ('inGame','escaped','resultOn','evs','ends','__err')}})

async def case_intentional(pg, name, kind_js):
    await start(pg, kind_js, banner=False)
    await settle_banner(pg)
    x, y, before = await esc_xy(pg)
    await ev(pg, "window.FFF_ESC_ROLL=0;")
    await pg.touchscreen.tap(x, y)
    snap = None
    for _ in range(25):
        snap = await st(pg)
        if left(snap):
            break
        await pg.wait_for_timeout(100)
    ok(f'{name}: intentional Escape after guard flees', left(snap) is True,
       {'before': {k: (before or {}).get(k) for k in ('inGame','btn')}, 'after': {k: (snap or {}).get(k) for k in ('inGame','escaped','evs','ends')}})

async def case_gate(pg):
    await start(pg, KINDS[4][1], banner=False)  # entrance
    await ev(pg, "if(window.FFF_WAVE) FFF_WAVE.stop(); FFF_UI.ST.busy=false;")
    r = await ev(pg, """(function(){
      var before={inGame:!!FFF_UI.ST.inGame, why:FFF_UI.ST._leaveWhy||'', mid:FFF_UI.midFightLeaveOk('')};
      FFF_UI.ST._leaveWhy='';
      var blocked=FFF_UI.midFightLeaveOk('')===false;
      return {before:before, blocked:blocked, inGame:!!FFF_UI.ST.inGame};
    })()""")
    ok('shared rule: midFightLeaveOk is false on a live entrance fight',
       isinstance(r, dict) and r.get('blocked') and r.get('inGame'), r)

async def case_rates(pg):
    cfg = await ev(pg, """({
      wave2: (typeof WAVE!=='undefined' && WAVE && WAVE.esc2) || (window.FFF_WAVE && 0.6) || null,
      // WAVE may be closed-over; read via a wave-2 start
    })()""")
    # force a wave-2 start and read story.esc after pre()
    await ev(pg, "window.FFF_ESC=null;")
    s = await start(pg, KINDS[2][1], banner=False)  # gang_w2, passes esc 0.6, pre may set WAVE.esc2
    esc = (s or {}).get('esc')
    ok('wave-2 escape chance is 60%', esc == 0.6, {'esc': esc, 'start': s})

    # bully / mini / boss defaults
    ch = await ev(pg, """(function(){
      var ev0=window.FFF_ESC; window.FFF_ESC=null;
      // escChance is in the world IIFE; fall back to starting matches
      var out={};
      return out;
    })()""")
    # engine tryEscape rate at 0.6
    rate = await ev(pg, """(function(){
      var n=400, ok=0;
      for (var i=0;i<n;i++){
        var b=ENGINE.newGroup('ryo',['bully1']);
        b.turn=0;
        var r=ENGINE.tryEscape(b,0,0.6,null);
        if(r&&r.ok) ok++;
      }
      return {n:n, ok:ok, p:ok/n};
    })()""")
    if not isinstance(rate, dict) or rate.get('__err'):
        ok('Escape 60% over many trials (tryEscape)', False, rate)
        return
    p, n = rate['p'], rate['n']
    # 99% CI-ish: allow 0.52–0.68 at n=400 (mean 0.6, sd=sqrt(pq/n)≈0.0245, ~3.3 sd)
    lo, hi = 0.52, 0.68
    ok(f'Escape succeeds near 60% over {n} trials (p={p:.3f})', lo <= p <= hi, rate)

    # also 0.4 mini and 0.25 boss documented — just confirm tryEscape honors the chance
    r2 = await ev(pg, """(function(){
      function run(ch,n){var ok=0; for(var i=0;i<n;i++){var b=ENGINE.newGroup('ryo',['bully1']);b.turn=0;var r=ENGINE.tryEscape(b,0,ch,null); if(r&&r.ok)ok++;} return ok/n;}
      return {mini:run(0.4,300), boss:run(0.25,300)};
    })()""")
    if isinstance(r2, dict) and 'mini' in r2:
        ok('mini-boss escape honors 40% (trial)', 0.30 <= r2['mini'] <= 0.50, r2)
        ok('boss escape honors 25% (trial)', 0.16 <= r2['boss'] <= 0.36, r2)
    else:
        ok('mini/boss escape rate trials', False, r2)

async def main():
    h = serve()
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p)
        ok('boot', True, {'errs': errs[:2]})

        await case_rates(pg)
        await case_gate(pg)

        # Immediate double-tap over Escape for every kind (the reported hole)
        for name, js in KINDS:
            await case_immediate(pg, name, js)

        # Mid-fight tap grid for a representative set (all kinds would be very long)
        for name in ('entrance', 'room_spawn', 'story_bully', 'gang_w2', 'mini', 'boss', 'ch2_street', 'sidequest', 'ngp_bully'):
            js = dict(KINDS)[name]
            await case_grid(pg, name, js, 'mid')

        # Intro banner phase (wave 1 and wave 2)
        await case_grid(pg, 'gang_w1', dict(KINDS)['gang_w1'], 'banner')
        await case_grid(pg, 'gang_w2', dict(KINDS)['gang_w2'], 'banner')

        await case_result(pg, 'gang_w1')

        # Intentional Escape after the guard, several kinds
        for name in ('entrance', 'story_bully', 'gang_w2', 'ch2_street', 'ngp_bully'):
            await case_intentional(pg, name, dict(KINDS)[name])

        ok('no page errors', not errs, errs[:4])
        await b.close()
    fails = [r for r in RES if not r[0]]
    print('SUMMARY', sum(1 for r in RES if r[0]), 'pass,', len(fails), 'fail', flush=True)
    for f in fails:
        print('  FAIL', f[1], flush=True)
    h.shutdown()
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    asyncio.run(main())
