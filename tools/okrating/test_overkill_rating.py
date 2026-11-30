#!/usr/bin/env python3
"""v6.5.69 overkill -> rating (Erik t971u). Usage:
  test_overkill_rating.py <worktree> <base_dir_of_live_build> [shots_dir]
Unit checks on window.ENGINE (grade / gTrack) in both builds, then real Ch1 street fights on both builds:
no overkill (unchanged), +3, +5 (each set up so the base grade is A and the bonus lifts it to S), the result-screen line,
and before/after side-by-side shots of the result overlay."""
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
    await pg.goto(f'http://127.0.0.1:{port}/index.html'); await pg.wait_for_timeout(3000)
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1800); await skipall(pg)
    await ev(pg, "(function(){root.FFF_NO_TUT=1;root.FFF_ESC_ROLL=0;root.FFF_AMB_BAN_MS=0;return 1})()")
    await ev(pg, "(function(){try{unstage&&unstage()}catch(e){};SAVE.intro=1;SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.sc.after=1;SAVE.sc.why=1;W.dlg=false;W.busy=false;W.scr=0;W.cut=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()")
    return b, pg, errs

# ---------- unit: the grade maths ----------
UNIT = r"""(function(){var E=root.ENGINE,G=E.GRADE,o={};
  function gs(x){return Object.assign({hp0:46,foe0:20,turns:4,dbl:0,tri:0,sig:0,wasted:0,dmg:5,foes:1,ok:[]},x||{})}
  /* random sweep for the unchanged check (no overkill): same score / letter as the live build */
  var rs=1234567;function rr(){rs=(rs*1103515245+12345)%2147483648;return rs/2147483648}
  var sw=[];for(var i=0;i<3000;i++){var g=gs({hp0:20+Math.floor(rr()*40),foe0:6+Math.floor(rr()*60),turns:1+Math.floor(rr()*14),dbl:Math.floor(rr()*3),tri:Math.floor(rr()*2),sig:Math.floor(rr()*2),wasted:Math.floor(rr()*4),dmg:4+rr()*4,foes:1+Math.floor(rr()*3),amb:rr()<0.2?1:0});var h=Math.floor(rr()*(g.hp0+1));var r=E.grade(g,h);sw.push(r.score+r.k)}
  o.sweep=sw.join(',');
  if(!G.ok) return o;
  /* hp end that gives base score s0 for one turn / no skill: 10 + 45*h/46 + 35 */
  function base(s0,okl,hpFrac){var g=gs({turns:1,ok:okl});var h=hpFrac!=null?Math.round(hpFrac*46):Math.round((s0-45)*46/45);return E.grade(g,h)}
  o.none=base(0,[],0.85);
  o.ok3=base(0,[3],0.85); o.ok4=base(0,[4],0.85); o.ok5=base(0,[5],0.80); o.ok9=base(0,[9],0.80);
  o.cap55=base(0,[5,5],0.70); o.cap3333=base(0,[3,3,3,3],0.70); o.okS=base(0,[5],1);
  /* C stays C: a sloppy fight (score < 50) gets nothing */
  o.C=E.grade(gs({turns:12,wasted:3,ok:[5,5]}),10); o.C0=E.grade(gs({turns:12,wasted:3,ok:[]}),10);
  /* S HP gate: base A because HP < 70%, the bonus can't make it S */
  o.gate=E.grade(gs({turns:1,dbl:2,ok:[5,5]}),Math.round(0.68*46)); o.gate0=E.grade(gs({turns:1,dbl:2,ok:[]}),Math.round(0.68*46));
  /* one-step cap: with a huge (test-only) cap a B could jump to S; it stops at A */
  var sv=JSON.stringify(G.ok);G.ok.cap=60;G.ok.ph=40;o.step=E.grade(gs({turns:6,ok:[5]}),Math.round(0.75*46));o.step0=E.grade(gs({turns:6,ok:[]}),Math.round(0.75*46));Object.assign(G.ok,JSON.parse(sv));
  /* which KOs count (gTrack -> gOk) */
  function tr(fx){var g=gs();E.gTrack(g,{foe:5,hp:40,guard:0,spirit:0,buff:0,ctr:0},{foe:0,hp:40,guard:0,spirit:0,buff:0,ctr:0},fx,true);return g.ok}
  var atk={t:'atk',v:7,hits:1},hit=function(n){return [{t:'hit',side:1,n:n}]};
  o.tr={plain5:tr({si:0,card:atk,hpBefore:[40,2],ev:hit(7)}),plain3:tr({si:0,card:atk,hpBefore:[40,2],ev:hit(5)}),plain2:tr({si:0,card:atk,hpBefore:[40,2],ev:hit(4)}),
    multi:tr({si:0,card:{t:'atk',v:7,hits:2},hpBefore:[40,2],ev:hit(7)}),combo:tr({si:0,card:atk,combo:2,hpBefore:[40,2],ev:hit(9)}),sig:tr({si:0,card:{t:'sig',v:9},sig:true,hpBefore:[40,2],ev:hit(9)}),
    dbl:tr({si:0,card:atk,dbl:'x',hpBefore:[40,2],ev:hit(9)}),foe:tr({si:1,card:atk,hpBefore:[40,2],ev:[{t:'hit',side:0,n:9}]}),noko:tr({si:0,card:atk,hpBefore:[40,9],ev:hit(7)})};
  o.line5=E.gradeOkLine(o.ok5);o.line3=E.gradeOkLine(o.ok3);o.lineS=E.gradeOkLine(o.okS);o.lineNone=E.gradeOkLine(o.none);
  return o})()"""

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

async def win(p, port, label, v, frac, shot):
    """one Ch1 street fight finished on the first play: foe at 2 HP, our card hits for v (overkill v-2), our HP at frac of the start."""
    b, pg, errs = await boot(p, port)
    await ev(pg, "(function(){var x=987654321;ENGINE.setRng(function(){x=(x*1103515245+12345)%2147483648;return x/2147483648});fight(['bully2'],false,{flv:1});return 1})()"); await pg.wait_for_timeout(1500)
    if not await to_play(pg): ok(label + ': fight started', False); await b.close(); return None
    await ev(pg, PLAY + "(%s)" % json.dumps({'hp': 2, 'v': v, 'frac': frac}))
    got = None
    for _ in range(260):
        await pg.wait_for_timeout(150)
        if await pg.evaluate("()=>{var o=document.querySelector('#smRes.on');if(!o)return false;var r=[...o.querySelectorAll('.smr-r')];return r.length&&r.every(x=>x.classList.contains('in'))}"): got = 'B'; break
        if await pg.evaluate("()=>document.getElementById('result').classList.contains('on')"): got = 'A'; break
    await pg.wait_for_timeout(1400)
    info = await ev(pg, """(function(){var g=FFF_UI.ST.story&&FFF_UI.ST.story.grade||{};var rows=[...document.querySelectorAll('#smRes .smr-r')].map(function(r){return [r.dataset.k,(r.textContent||'').replace(/\\s+/g,' ').trim()]});
      var sub=[...document.querySelectorAll('#rSub .gline')].map(function(x){return x.textContent});var G=FFF_UI.ST.gs||{};return {k:g.k,score:g.score,ok:g.ok,k0:g.k0,okL:g.okL,parts:g.parts,hp0:G.hp0,turns:G.turns,wasted:G.wasted,hpEnd:FFF_UI.ST.b&&FFF_UI.ST.b.s[0].hp,rows:rows,sub:sub,gs:FFF_UI.ST.gs&&FFF_UI.ST.gs.ok}})()""")
    info['screen'] = got; info['errs'] = errs
    if SHOTS and shot: await pg.screenshot(path=str(SHOTS / shot))
    await b.close(); return info

async def main():
    hn, pn = serve(NEW); ho, po = serve(OLD)
    async with async_playwright() as p:
        # unit
        un = {}
        for nm, port in (('new', pn), ('old', po)):
            b, pg, errs = await boot(p, port); un[nm] = await ev(pg, UNIT); await b.close()
        u = un['new']; o = un['old']
        ok('no overkill: 3000 random fights grade exactly as the live build (score + letter)', u.get('sweep') == o.get('sweep') and u.get('sweep'), {'n': len(u.get('sweep', '').split(','))})
        ok('no overkill: no bonus, no line', u['none']['ok'] == 0 and u['lineNone'] == '', [u['none']['score'], u['none']['k']])
        ok('+3 adds 2 points (A 83 -> S 85)', u['ok3']['ok'] == 2 and u['ok3']['score'] == u['none']['score'] + 2 and u['ok3']['k'] == 'S' and u['ok3']['k0'] == 'A', [u['ok3']['score'], u['ok3']['k0'], u['ok3']['k']])
        ok('+4 counts as the +3 tier (2 points)', u['ok4']['ok'] == 2)
        ok('+5 adds 4 points (A 81 -> S 85); +9 is still 4', u['ok5']['ok'] == 4 and u['ok5']['k'] == 'S' and u['ok5']['k0'] == 'A' and u['ok9']['ok'] == 4, [u['ok5']['score'], u['ok9']['ok']])
        ok('cap: at most 6 points a fight (+5,+5 = 6; four +3 = 6)', u['cap55']['ok'] == 6 and u['cap3333']['ok'] == 6, [u['cap55']['ok'], u['cap3333']['ok']])
        ok('already S: score rises, letter stays S, no grade arrow', u['okS']['k'] == 'S' and u['okS']['k0'] == 'S' and '\u2192' not in u['lineS'], u['lineS'])
        ok('a C fight gets nothing (no rescue)', u['C']['ok'] == 0 and u['C']['k'] == 'C' and u['C']['score'] == u['C0']['score'], [u['C']['score'], u['C']['k']])
        ok('S still needs 70% HP: overkill cannot lift a hurt A to S', u['gate']['k'] == 'A' and u['gate0']['k'] == 'A' and u['gate']['ok'] == 6 and u['gate']['score'] >= 85, [u['gate']['score'], u['gate']['k']])
        ok('one grade step at most (test-only huge bonus: B stops at A)', u['step0']['k'] == 'B' and u['step']['k'] == 'A', [u['step0']['k'], u['step']['score'], u['step']['k']])
        t = u['tr']
        ok('counted: plain single-hit KO +5 and +3; not +2, not a non-KO', t['plain5'] == [5] and t['plain3'] == [3] and t['plain2'] == [] and t['noko'] == [], t)
        ok('not counted: Double/Triple hit cards, combos, signatures, double moves, enemy hits', all(t[k] == [] for k in ('multi', 'combo', 'sig', 'dbl', 'foe')), t)
        ok('line text', u['line5'] == 'Overkill +5 \u00b7 rating +4 \u00b7 A \u2192 S' and u['line3'] == 'Overkill +3 \u00b7 rating +2 \u00b7 A \u2192 S', [u['line5'], u['line3']])
        # integration: real fights, both builds
        cases = [('no overkill', 3, 0.85, None), ('+3', 5, 0.85, 'ok3'), ('+5', 7, 0.80, 'ok5')]
        R = {}
        for lab, v, frac, sh in cases:
            for nm, port in (('new', pn), ('old', po)):
                R[(lab, nm)] = await win(p, port, lab + ' ' + nm, v, frac, (sh + '_' + ('after' if nm == 'new' else 'before') + '.png') if sh else None)
                print('  ', lab, nm, json.dumps(R[(lab, nm)], ensure_ascii=False)[:420], flush=True)
        n0, o0 = R[('no overkill', 'new')], R[('no overkill', 'old')]
        ok('fight, no overkill: same grade + score as live, no Overkill row', n0 and o0 and n0['k'] == o0['k'] and n0['score'] == o0['score'] and not any(r[0] == 'ok' for r in n0['rows']) and not any('Overkill' in x for x in n0['sub']), [n0 and n0['k'], o0 and o0['k']])
        for lab, pts, ov in (('+3', 2, 3), ('+5', 4, 5)):
            n, o_ = R[(lab, 'new')], R[(lab, 'old')]
            okrow = [r for r in (n['rows'] if n else []) if r[0] == 'ok']
            ok(f'fight {lab}: live grade A, new S (+{pts}), same base score', n and o_ and o_['k'] == 'A' and n['k'] == 'S' and n['ok'] == pts and n['score'] == o_['score'] + pts and n['k0'] == o_['k'], [o_ and (o_['k'], o_['score']), n and (n['k'], n['score'], n['k0'])])
            ok(f'fight {lab}: Overkill row on the result overlay after the grade row', n and n['screen'] == 'B' and okrow and okrow[0][1] == f'Overkill+{ov} \u00b7 rating +{pts} \u00b7 A \u2192 S' and [r[0] for r in n['rows']].index('ok') == [r[0] for r in n['rows']].index('grade') + 1, okrow)
            ok(f'fight {lab}: scorecard (A fallback) carries the same line', n and any(x == f'Overkill +{ov} \u00b7 rating +{pts} \u00b7 A \u2192 S' for x in n['sub']), n and n['sub'])
            ok(f'fight {lab}: no page errors (both builds)', n and o_ and not n['errs'] and not o_['errs'], [n and n['errs'], o_ and o_['errs']])
    hn.shutdown(); ho.shutdown()
    if SHOTS:
        from PIL import Image, ImageDraw, ImageFont
        for sh in ('ok3', 'ok5'):
            a, bb = SHOTS / f'{sh}_before.png', SHOTS / f'{sh}_after.png'
            if not (a.exists() and bb.exists()): continue
            A, B = Image.open(a), Image.open(bb); W, H = A.size; pad = 60
            C = Image.new('RGB', (W * 2 + 30, H + pad), (16, 16, 20)); C.paste(A, (0, pad)); C.paste(B, (W + 30, pad)); d = ImageDraw.Draw(C)
            try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
            except Exception: f = None
            d.text((20, 14), 'BEFORE (live a9f63ee)', fill=(220, 220, 220), font=f); d.text((W + 50, 14), 'AFTER (sun1-overkill)', fill=(255, 210, 120), font=f)
            C.save(SHOTS / f'{sh}_before_after.png'); print('shot', SHOTS / f'{sh}_before_after.png', flush=True)
    n = sum(1 for g, _ in RES if g); print(f'RESULT {n}/{len(RES)} passed', flush=True); sys.exit(0 if n == len(RES) else 1)
asyncio.run(main())
