#!/usr/bin/env python3
"""Erik t982u: one win sound. Usage: test_winsound.py <worktree> <live base dir>
Logs every AUDIO.play / AUDIO.music call over a won fight (street, Ch1 boss, spar, fallback scorecard) on this build and on
the live build (seeded engine RNG), and checks: one gong from the grade slam on (the result overlay's second gong is gone),
every other sound and the music unchanged."""
import asyncio, sys, json, socket, threading, functools, http.server, socketserver, random
from pathlib import Path
from playwright.async_api import async_playwright
NEW = Path(sys.argv[1]).resolve(); OLD = Path(sys.argv[2]).resolve()
SHOTS = Path(sys.argv[3]) if len(sys.argv) > 3 else None
if SHOTS: SHOTS.mkdir(parents=True, exist_ok=True)
RES = []
def ok(name, cond, info=''):
    RES.append((bool(cond), name)); print(('PASS ' if cond else 'FAIL ') + name + ('  ' + json.dumps(info, ensure_ascii=False)[:500] if info != '' else ''), flush=True)
def freeport():
    s = socket.socket(); s.bind(('127.0.0.1', 0)); p = s.getsockname()[1]; s.close(); return p
class TS(socketserver.ThreadingMixIn, http.server.HTTPServer): daemon_threads = True; allow_reuse_address = True
def serve(root):
    port = freeport()
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (root / 'index.html').read_bytes(); n = b'root.WORLD_API = {'
                assert raw.count(n) == 1
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    h = TS(('127.0.0.1', port), functools.partial(Q, directory=str(root))); threading.Thread(target=h.serve_forever, daemon=True).start(); return h, port

async def ev(pg, code):
    return await pg.evaluate("(c)=>{try{var r=__ev(c);return (r===undefined)?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}", code)
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^(Skip|Next|Continue|OK|Close)/.test((e.textContent||'').trim())&&e.offsetParent!==null&&!e.closest('#smRes'));if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
async def skipall(pg, n=14):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(300); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(300)
async def boot(p, port):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--mute-audio', '--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=2)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
    await pg.add_init_script('window.FFF_P2_OFF = 1;')  # v6.5.70: compare the win sounds with the old sprite strikes on both builds; the painted2 strike sounds are checked by tools/p2battle/t_battle.py
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3000)
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
    await ev(pg, "(function(){root.FFF_NO_TUT=1;root.FFF_ESC_ROLL=0;root.FFF_AMB_BAN_MS=0;return 1})()")
    await ev(pg, "(function(){try{unstage&&unstage()}catch(e){};SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()")
    return b, pg, errs

PLAY = """(function(o){var S=FFF_UI.ST,b=S.b;var op=b.s[1];op.hp=o.hp;op.guard=0;op.dodge=0;if(op.shell)op.shell=0;var me=b.s[0];me.buff=0;me.spirit=40;
  if(o.frac!=null&&S.gs){me.hp=Math.round(o.frac*S.gs.hp0)}
  var c=me.hand.find(function(x){return x.t==='atk'})||me.hand[0];c.t='atk';c.v=o.v;c.hits=1;delete c.pierce;delete c.crk;delete c.fd;delete c.extraHit;c.cost=0;
  S.sel=c.u;S.combo=[];FFF_UI.render(false);return FFF_UI.playCommit()?'play:'+c.id+':v'+o.v:'nocommit'})"""
async def to_play(pg, ms=25000):
    t0 = asyncio.get_event_loop().time()
    while asyncio.get_event_loop().time() - t0 < ms / 1000:
        s = await ev(pg, "(function(){var S=FFF_UI.ST,b=S.b;return {ph:S.phase,turn:b?b.turn:null,busy:S.busy,over:b?b.over:null}})()")
        if s and s.get('ph') == 'play' and s.get('turn') == 0 and not s.get('busy') and not s.get('over'): return True
        if s and s.get('ph') != 'play': await ev(pg, "(function(){var a=document.getElementById('btnAct');if(a&&a.offsetParent)a.click();return 1})()")
        await skipall(pg, 2); await pg.wait_for_timeout(350)
    return False


HOOK = """(function(){window.__au=[];var A=root.AUDIO,t0=0;function T(){return Math.round(performance.now())}
  if(!A.__hk){A.__hk=1;var p=A.play,m=A.music;A.play=function(n){window.__au.push([T(),'play',String(n)]);return p.apply(this,arguments)};A.music=function(n){window.__au.push([T(),'music',String(n)]);return m.apply(this,arguments)}}
  window.__evs=[];var E=FFF_UI.ST.events;if(!E.__hk2){E.__hk2=1;var q=E.push;E.push=function(s){window.__evs.push([T(),String(s)]);return q.apply(this,arguments)}};return 1})()"""
NOISE = ('blip', 'tick')  # caption typewriter blips / yen count ticks: their number follows frame timing, so they are compared as present / absent
CASES = [
  ('street (STREET CLEARED)', "fight(['bully2'],false,{flv:1})", None),
  ('ch1 boss (BOSS DOWN)', "fight(['gouki'],true,{gkPhase:2,gkFin:1})", None),
  ('spar (SPAR WON)', "fight([sparFoe(SAVE.act==='aoi'?'ryo':'aoi')],false,{matspar:1,flv:1})", None),
  ('fallback scorecard (A)', "fight(['bully2'],false,{flv:1})", "FFF_SM.whyA=function(){return 'test'}"),
]
async def run(p, port, code, pre):
    b, pg, errs = await boot(p, port)
    if pre: await ev(pg, "(function(){" + pre + ";return 1})()")
    await ev(pg, "(function(){var x=987654321,y=192837465;ENGINE.setRng(function(){x=(x*1103515245+12345)%2147483648;return x/2147483648});Math.random=function(){y=(y*1103515245+12345)%2147483648;return y/2147483648};" + code + ";return 1})()"); await pg.wait_for_timeout(1500)
    if not await to_play(pg): await b.close(); return None
    await ev(pg, "(function(){var b=FFF_UI.ST.b;(b.grp||[]).forEach(function(s){if(s!==b.s[1])s.hp=0});return 1})()")
    await ev(pg, HOOK)
    await ev(pg, PLAY + "(%s)" % json.dumps({'hp': 2, 'v': 2, 'frac': 1}))
    scr = None
    for _ in range(300):
        await pg.wait_for_timeout(150)
        if await pg.evaluate("()=>{var o=document.querySelector('#smRes.on');if(!o)return false;var r=[...o.querySelectorAll('.smr-r')];return r.length&&r.every(x=>x.classList.contains('in'))}"): scr = 'B'; break
        if await pg.evaluate("()=>document.getElementById('result').classList.contains('on')"): scr = 'A'; break
    await pg.wait_for_timeout(3000)
    au = await pg.evaluate("()=>window.__au"); evs = await pg.evaluate("()=>window.__evs")
    rows = await pg.evaluate("()=>[...document.querySelectorAll('#smRes .smr-r')].map(r=>(r.textContent||'').replace(/\\s+/g,' ').trim())")
    title = await pg.evaluate("()=>{var t=document.querySelector('#smRes .smr-t');return t?t.textContent:(document.getElementById('rTitle')||{}).textContent||''}")
    await b.close()
    tg = [t for t, s in evs if s.startswith('vc:grade')]; g0 = tg[0] if tg else None
    tr = [t for t, s in evs if s in ('sm:resB', 'sm:resA')]; r0 = tr[0] if tr else None
    P = [(t, n) for t, k, n in au if k == 'play' and n not in NOISE]
    return {'rows': rows, 'screen': scr, 'title': title, 'errs': errs, 'g0': g0, 'r0': r0, 'au': au,
            'grade_snd': [n for t, n in P if g0 is not None and g0 - 50 <= t < g0 + 300],
            'result_snd': [n for t, n in P if r0 is not None and r0 - 50 <= t < r0 + 300],
            'later_snd': [n for t, n in P if r0 is not None and t >= r0 + 300],
            'after_grade': [n for t, k, n in au if g0 is not None and t >= g0 - 50 and k == 'play'],
            'music': [n for t, k, n in au if k == 'music']}
async def main():
    hn, pn = serve(NEW); ho, po = serve(OLD)
    async with async_playwright() as p:
        for lab, code, pre in CASES:
            r = {}
            for nm, port in (('new', pn), ('old', po)):
                r[nm] = await run(p, port, code, pre)
                x = r[nm]; print('  ', lab, nm, x and json.dumps({'screen': x['screen'], 'title': x['title'], '1_grade': x['grade_snd'], '2_result_up': x['result_snd'], '3_after': x['later_snd'], 'rows': x.get('rows'), 'music': x['music'], 'errs': x['errs']}, ensure_ascii=False)[:700], flush=True)
            n, o = r['new'], r['old']
            if not (n and o): ok(lab + ': ran', False, [bool(n), bool(o)]); continue
            gn, go = n['after_grade'].count('gong'), o['after_grade'].count('gong')
            ok(lab + ': exactly one win gong from the grade on (live had %d)' % go, gn == 1 and n['g0'] is not None, {'new': gn, 'old': go})
            ok(lab + ': (1) the grade-slam gong is kept', n['grade_snd'] == o['grade_snd'] and 'gong' in n['grade_snd'], {'new': n['grade_snd'], 'old': o['grade_snd']})
            ok(lab + ': (2) no sound as the result screen comes up (live: %s)' % o['result_snd'], 'gong' not in n['result_snd'] and [x for x in o['result_snd'] if x != 'gong'] == n['result_snd'], {'new': n['result_snd'], 'old': o['result_snd']})
            ok(lab + ': (3) the sounds after it (row clicks / yen chime) are kept, same order', n['later_snd'] == o['later_snd'], {'new': n['later_snd'], 'old': o['later_snd']})
            ok(lab + ': timing-based blips / ticks still play iff live plays them', all((any(x == z for t, k, x in n['au']) == any(x == z for t, k, x in o['au'])) for z in NOISE))
            pre_n = [x for t, k, x in n['au'] if k == 'play' and x not in NOISE and (n['g0'] is None or t < n['g0'] - 50)]; pre_o = [x for t, k, x in o['au'] if k == 'play' and x not in NOISE and (o['g0'] is None or t < o['g0'] - 50)]
            ok(lab + ': fight / finisher sounds before the grade unchanged', sorted(pre_n) == sorted(pre_o), {'new': pre_n, 'old': pre_o})
            ok(lab + ': music calls unchanged', n['music'] == o['music'], {'new': n['music'], 'old': o['music']})
            ok(lab + ': same screen as live, no page errors', n['screen'] == o['screen'] and n['screen'] and not n['errs'], [n['screen'], o['screen'], n['errs']])
    hn.shutdown(); ho.shutdown()
    k = sum(1 for g, _ in RES if g); print(f'RESULT {k}/{len(RES)} passed', flush=True); sys.exit(0 if k == len(RES) else 1)
asyncio.run(main())
