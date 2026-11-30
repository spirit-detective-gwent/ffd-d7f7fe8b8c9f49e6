#!/workspace/pwenv/bin/python3
"""Ch1 Nurse's Office desk-map dialogue position (v6568-dlgpos, Erik t726u).

Plays the Chapter 1 cafeteria hand-in (QTALK.q_mb_cafe) in the Nurse's Office.
While the school map card (#qmap: red Xs and the gold SE circle) is on screen,
every speaker's #wdlg box must sit at the same bottom slot — Ryo included.
Aoi and the nurse already did; Ryo was auto-docked to the top and covered the map.

Usage: test_dlgpos.py [worktree] [port] [--shots DIR] [--label before|after]
"""
import asyncio, functools, http.server, re, socket, socketserver, sys, threading
from pathlib import Path
from playwright.async_api import async_playwright

args = sys.argv[1:]
def opt(name, flag=False):
    if name in args:
        i = args.index(name)
        if flag:
            del args[i]
            return True
        v = args[i + 1]
        del args[i:i + 2]
        return v
    return False if flag else None

shots = opt('--shots')
label = opt('--label') or 'after'
root = Path(args[0] if args else '/workspace/fff-testenv/out/v6568/dlgpos').resolve()
PORT = int(args[1]) if len(args) > 1 else None
if PORT is None:
    _s = socket.socket(); _s.bind(('127.0.0.1', 0)); PORT = _s.getsockname()[1]; _s.close()

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve(rt, port):
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
        def do_GET(self):
            if self.path.split('?', 1)[0] in ('/', '/index.html'):
                raw = (rt / 'index.html').read_bytes()
                n = b'root.WORLD_API = {'
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200)
                self.send_header('Content-Type', 'text/html; charset=utf-8')
                self.send_header('Content-Length', str(len(raw)))
                self.send_header('Cache-Control', 'no-store')
                self.end_headers()
                self.wfile.write(raw)
                return
            return super().do_GET()
    h = TS(('127.0.0.1', port), functools.partial(Q, directory=str(rt)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return h

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){}
try{if(typeof autoSet==='function')autoSet(false)}catch(eA){}
try{clearTimeout(W.autoT)}catch(eT){}
W.autoTok=(W.autoTok|0)+1;W.scGen=(W.scGen|0)+1;
try{close()}catch(e2){}
W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.qBusy=0;W.path=[];
try{while((W.scr|0)>0)sLock(0)}catch(e5){}
var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML='';d.style.opacity='';d.style.transform='';d.style.top='';d.style.bottom=''}
try{if(typeof dlgDockClear==='function')dlgDockClear(d)}catch(e6){}
try{if(typeof commentHide==='function')commentHide()}catch(e3){}
var w=document.getElementById('wintro');if(w)w.remove();
var q=document.getElementById('qmap');if(q)q.remove();
var b=document.getElementById('wquest');if(b)b.remove();
try{if(typeof FFF_SCAM!=='undefined'&&FFF_SCAM.clear)FFF_SCAM.clear()}catch(e7){}
document.body.classList.remove('fff-dlg-on');
return 1})()"""
SETUP = """(function(){
  root.FFF_NO_TUT=1; root.FFF_TW_MS=0; root.FFF_CIN_K=0.12;
  try{if(typeof autoSet==='function')autoSet(false)}catch(eA){}
  SAVE.chapter=1; SAVE.ch1=0; SAVE.intro=1;
  SAVE.sc=SAVE.sc||{}; SAVE.sc.nurse=1; SAVE.sc.nurseName=1;
  SAVE.mb=SAVE.mb||{}; SAVE.mb.mb_lib=1; SAVE.mb.mb_art=1; SAVE.mb.mb_cafe=1;
  SAVE.qs={q_mb_lib:9,q_mb_art:9}; SAVE.saved=['mb_lib','mb_art','mb_cafe'];
  SAVE.qa=''; save();
  return {nurse:!!SAVE.sc.nurse, beaten:!!beaten('mb_cafe'), def:(qDef('q_mb_cafe')||{}).steps};
})()"""
ST = """(function(){
  var d=document.getElementById('wdlg');
  var m=document.getElementById('qmap');
  var r=d&&d.getBoundingClientRect();
  var mr=m&&m.getBoundingClientRect();
  var snm=d&&d.querySelector('.snm');
  var q=d&&d.querySelector('p.q,.tw');
  var vis=m && !m.classList.contains('out') && !!(m.getClientRects&&m.getClientRects().length);
  return {
    on: !!(d&&d.classList.contains('on')),
    dockTop: !!(d&&d.classList.contains('dock-top')),
    who: (snm&&snm.textContent||'').trim(),
    line: (q&&q.textContent||'').replace(/\\s+/g,' ').trim().slice(0,140),
    box: r&&{t:Math.round(r.top), b:Math.round(r.bottom), h:Math.round(r.height)},
    map: !!vis,
    mapBox: mr&&{t:Math.round(mr.top), b:Math.round(mr.bottom), h:Math.round(mr.height)},
    cardUp: (typeof dlgCardUp==='function')?!!dlgCardUp():null,
    ln: (d&&d.dataset.ln)||'',
    room: W.inside&&W.inside.id,
    qBusy: !!W.qBusy
  };
})()"""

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
            if not c:
                break
        await pg.touchscreen.tap(*c)
        await pg.wait_for_timeout(220)

async def click_next(pg):
    return await pg.evaluate("""()=>{
      var b=[...document.querySelectorAll('#wdlg button')].find(e=>/^(Next|OK)/.test((e.textContent||'').trim()));
      if(!b) return false;
      b.click();
      return true;
    }""")

async def st(pg):
    return await ev(pg, ST)

async def wait_line(pg, timeout=8000, prev=None):
    t0 = asyncio.get_event_loop().time()
    while (asyncio.get_event_loop().time() - t0) * 1000 < timeout:
        s = await st(pg)
        if s and s.get('on') and s.get('line'):
            if not prev or s.get('ln') != prev.get('ln') or s.get('line') != prev.get('line'):
                await pg.wait_for_timeout(120)
                return await st(pg)
        await pg.wait_for_timeout(60)
    return await st(pg)

def slug(s):
    return re.sub(r'[^a-z0-9]+', '_', (s or 'line').lower()).strip('_')[:40]

async def boot(p):
    b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1,
                              is_mobile=True, has_touch=True,
                              user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mobile/15E148 Safari/604.1')
    pg = await ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html', timeout=120000)
    await pg.wait_for_timeout(2800)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(2200)
    await skipall(pg, 14)
    return b, ctx, pg, errs

async def go_office(pg):
    await ev(pg, HUSH)
    info = await ev(pg, SETUP)
    where = await ev(pg, """(function(){
      try { roomIn({restore:1}); } catch(e){ return {__err:String(e&&e.message||e)}; }
      var n=W.intNurse, at;
      if(n){
        at = (typeof npcAt==='function') ? npcAt({id:'nurse'}) : null;
        if(at&&at.at){ W.ryo.x=at.at[0]; W.ryo.y=at.at[1]; if(at.face!=null) W.ryo.dir=at.face; }
        else { W.ryo.x=n.x+54; W.ryo.y=n.y+6; W.ryo.dir=1; }
        if(W.aoi){ W.aoi.x=W.ryo.x-54; W.aoi.y=W.ryo.y+20; W.aoi.dir=W.ryo.dir; }
        try{ place(W.ryo,0); if(W.aoi) place(W.aoi,0); camera(true);}catch(e2){}
      }
      return {room:W.inside&&W.inside.id, ryo:W.ryo&&[W.ryo.x|0,W.ryo.y|0], aoi:W.aoi&&[W.aoi.x|0,W.aoi.y|0], nurse:n&&[n.x|0,n.y|0]};
    })()""")
    await pg.wait_for_timeout(800)
    await ev(pg, HUSH)
    return info, where

async def play_scene(pg, shotdir=None, tag=''):
    """Start the real cafeteria hand-in and record every spoken line while #qmap is up."""
    start = await ev(pg, """(function(){
      /* arm the hand-in and start it in the same tick, so the office cannot auto-complete it first */
      SAVE.qs=SAVE.qs||{}; SAVE.qs.q_mb_lib=9; SAVE.qs.q_mb_art=9;
      SAVE.mb=SAVE.mb||{}; SAVE.mb.mb_lib=1; SAVE.mb.mb_art=1; SAVE.mb.mb_cafe=1;
      SAVE.qa='q_mb_cafe'; SAVE.qs.q_mb_cafe=1; W.qBusy=0; W.dlg=false; save();
      if(!qReady()) return {__err:'not ready', cur:qCur(), st:SAVE.qs&&SAVE.qs.q_mb_cafe, qa:SAVE.qa};
      try { qTurnIn(); return {ok:1, ready:1, cur:SAVE.qa}; } catch(e){ return {__err:String(e&&e.message||e)}; }
    })()""")
    rec = []
    seen = set()
    prev = None
    t0 = asyncio.get_event_loop().time()
    while (asyncio.get_event_loop().time() - t0) < 40:
        s = await st(pg)
        if s and s.get('on') and s.get('line'):
            key = (s.get('ln'), s.get('who'), s.get('line'))
            if key not in seen:
                # let the dock slide (~180ms) and typewriter settle before measuring
                await pg.wait_for_timeout(250)
                s = await st(pg) or s
                key = (s.get('ln'), s.get('who'), s.get('line'))
                if key in seen:
                    continue
                seen.add(key)
                rec.append(s)
                if shotdir and s.get('map'):
                    who = slug(s.get('who') or 'narr')
                    n = sum(1 for x in rec if x.get('map') and slug(x.get('who') or 'narr') == who)
                    fn = Path(shotdir) / f'{tag}{who}_{n}_{slug(s.get("line"))}.png'
                    await pg.screenshot(path=str(fn), type='png')
                    s['shot'] = str(fn)
                    print('shot', fn, s.get('who'), 'dock-top' if s.get('dockTop') else 'bottom', flush=True)
                prev = s
        # scene ended?
        if prev and not (s and (s.get('on') or s.get('map') or s.get('qBusy'))):
            # wait a beat in case the next line is about to open
            await pg.wait_for_timeout(200)
            s2 = await st(pg)
            if not (s2 and (s2.get('on') or s2.get('map') or s2.get('qBusy'))):
                break
        clicked = await click_next(pg)
        await pg.wait_for_timeout(180 if clicked else 80)
        if not clicked and rec and not (s and (s.get('on') or s.get('map'))):
            await pg.wait_for_timeout(250)
            s3 = await st(pg)
            if not (s3 and (s3.get('on') or s3.get('map') or s3.get('qBusy'))):
                break
    return start, rec

def static_checks():
    src = (root / 'index.html').read_text(encoding='utf-8', errors='replace')
    # isolate the dock helper (avoid the 57MB asset lines)
    m = re.search(r'function dlgCardUp\(\)\s*\{.*?\n', src)
    # function may be one line
    m = re.search(r'function dlgCardUp\(\)\s*\{[^}]+\}', src)
    body = m.group(0) if m else ''
    ok('dlgCardUp is present', 'function dlgCardUp' in src, body[:200])
    if label == 'before':
        print('dlgCardUp body (before):', body, flush=True)
    else:
        ok('dlgCardUp detects #qmap (fixed desk map)', '#qmap' in body, body)
    # only Ch1 @map use is the nurse-office cafeteria hand-in
    maps = [(i+1, line.strip()[:160]) for i, line in enumerate(src.splitlines()) if "['@map'" in line or '["@map"' in line]
    ok('@map appears only in QTALK.q_mb_cafe (Ch1 desk map)', len(maps) >= 1 and all('x:' in x[1] or x[1].endswith("'on'],") or "'off']" in x[1] or "'se']" in x[1] or "'on']" in x[1] for x in maps), maps)
    # no other scene picture-card commands in Ch1 QTALK / SCENES
    other = []
    for i, line in enumerate(src.splitlines()):
        if len(line) > 8000:
            continue
        if re.search(r"\['@(pic|photo|card|img|item|cmp)'", line):
            other.append((i+1, line.strip()[:160]))
    ok('no other @pic/@photo/@card/@img scene commands to miss', not other, other)

async def unit_card_helpers(pg):
    """dlgCardUp / dlgPickSide with a live #qmap (position:fixed) and with #hscmp."""
    r = await ev(pg, """(function(){
      var out = {};
      var q = document.getElementById('qmap'); if (q) q.remove();
      var h = document.getElementById('hscmp'); if (h) h.remove();
      out.none = typeof dlgCardUp==='function' ? dlgCardUp() : 'missing';
      var m = document.createElement('div'); m.id='qmap'; m.style.cssText='position:fixed;left:20px;right:20px;top:80px;height:200px;z-index:8000;';
      m.innerHTML='<div class="qmin">map</div>'; document.body.appendChild(m);
      out.qmap = dlgCardUp();
      out.qmapOffsetParentIsNull = (m.offsetParent===null);
      out.pickRyoWithMap = typeof dlgPickSide==='function' ? dlgPickSide(document.getElementById('wdlg')||document.body, 'ryo') : null;
      m.classList.add('out');
      out.qmapOut = dlgCardUp();
      m.remove();
      var c = document.createElement('div'); c.id='hscmp'; c.className='dlgcard';
      c.style.cssText='position:absolute;left:14px;right:14px;top:212px;height:120px;';
      (document.getElementById('world')||document.body).appendChild(c);
      out.hscmp = dlgCardUp();
      c.remove();
      out.none2 = dlgCardUp();
      return out;
    })()""")
    ok('dlgCardUp is false with no card', r and r.get('none') is False, r)
    if label == 'before':
        print('BEFORE unit card helpers:', r, flush=True)
        ok('unfixed: #qmap is position:fixed so offsetParent is null (why the old check misses it)', r and r.get('qmapOffsetParentIsNull') is True, r)
        ok('unfixed: dlgCardUp misses a live #qmap (the bug)', r and r.get('qmap') is False, r)
        ok('unfixed: dlgCardUp still true for #hscmp.dlgcard', r and r.get('hscmp') is True, r)
    else:
        ok('dlgCardUp is true for a live #qmap even when offsetParent is null', r and r.get('qmap') is True, r)
        ok('#qmap is position:fixed (offsetParent null) — the old check would miss it', r and r.get('qmapOffsetParentIsNull') is True, r)
        ok('dlgCardUp is false once #qmap has class out (fading off)', r and r.get('qmapOut') is False, r)
        ok('dlgCardUp still true for #hscmp.dlgcard (herbalist compare card)', r and r.get('hscmp') is True, r)
        ok('dlgCardUp is false again after cards are removed', r and r.get('none2') is False, r)

async def main():
    static_checks()
    h = serve(root, PORT)
    print('serving', root, 'on', PORT, 'shots', shots, 'label', label, flush=True)
    shotdir = Path(shots) if shots else None
    if shotdir:
        shotdir.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p)
        info, where = await go_office(pg)
        ok('booted into the Nurse\'s Office',
           info and not info.get('__err') and where and where.get('room') == 'room' and where.get('nurse'),
           {'setup': info, 'where': where})
        await unit_card_helpers(pg)

        start, rec = await play_scene(pg, shotdir, tag=f'{label}_')
        ok('qTurnIn started the cafeteria hand-in scene', start and start.get('ok') == 1, start)
        mapped = [x for x in rec if x.get('map')]
        speakers = sorted({x.get('who') or '?' for x in mapped})
        ok('the desk map came up during the scene', len(mapped) >= 3, {'n': len(mapped), 'speakers': speakers})
        # expect all three speakers on the map
        names = ' '.join(speakers).lower()
        ok('Ryo, Aoi and the nurse all speak while the map is up',
           ('ryo' in names) and ('aoi' in names) and ('shiraishi' in names or 'nurse' in names),
           speakers)
        tops = [x['box']['t'] for x in mapped if x.get('box')]
        docks = [bool(x.get('dockTop')) for x in mapped]
        if label == 'before':
            # documentation run on the unfixed tree: report, do not fail the job on the known bug
            print('BEFORE map lines:', flush=True)
            for x in mapped:
                print(' ', x.get('who'), 'TOP' if x.get('dockTop') else 'BOTTOM', x.get('box'), x.get('line')[:80], flush=True)
            ok('before-run recorded at least one top-docked line (the bug) or documented positions', True,
               {'docks': docks, 'tops': tops})
        else:
            ok('no line docks to the top while the map is up', not any(docks),
               [(x.get('who'), x.get('dockTop'), x.get('box'), x.get('line')[:60]) for x in mapped])
            if tops:
                ok('every speaker\'s box top is within 8px (same bottom slot)',
                   max(tops) - min(tops) <= 8, tops)
            ok('dlgCardUp is true on every mapped line', all(x.get('cardUp') for x in mapped),
               [x.get('cardUp') for x in mapped])
        # overlap check: a top-docked box would collide with #qmap
        overlaps = []
        for x in mapped:
            b1, b2 = x.get('box'), x.get('mapBox')
            if x.get('dockTop') and b1 and b2:
                if not (b1['b'] <= b2['t'] or b1['t'] >= b2['b']):
                    overlaps.append((x.get('who'), b1, b2, x.get('line')[:50]))
        if label != 'before':
            ok('no dialogue box overlaps the desk map', not overlaps, overlaps)

        ok('no page errors', not errs, errs)
        await b.close()
    h.shutdown()
    failed = [n for c, n, e in RES if not c]
    print('---')
    print(('PASS' if not failed else 'FAIL') + f' {len(RES)-len(failed)}/{len(RES)}')
    if failed:
        sys.exit(1)

if __name__ == '__main__':
    asyncio.run(main())
