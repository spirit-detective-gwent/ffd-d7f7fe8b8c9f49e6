#!/workspace/pwenv/bin/python3
"""Interactive checks: lore inspect uses FFF interact cues (not cutin),
Old Sato's Kitsune-no-Yu menu stays closed until seal_sento.
usage: test_interactsfx.py <worktree> [port]
"""
import asyncio, sys, json, functools, http.server, socketserver, threading, os
from pathlib import Path
from playwright.async_api import async_playwright

root = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/interactsfx').resolve()
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 0

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof c2AbortTalk==='function')c2AbortTalk()}catch(e){}try{if(typeof scKill==='function')scKill()}catch(e2){}W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};var t=document.getElementById('nqlore');if(t)t.remove();return 1})()"""
NAILS = """(function(){
  SAVE.chapter=2; SAVE.ch1=1; SAVE.act='ryo';
  var S=c2S(); S.e=S.e||{}; S.q=S.q||{};
  S.e.genji=1; S.e.sumire=1; S.e.informant=1; S.e.c2sRep=1; S.e.roam=1; S.e.called=1; S.e.c2lMap=1;
  S.e.run_fac='arc'; S.e.n13corner=1;
  S.q.cq2_arrive=9; S.q.cq2_hq=9; S.q.cq2_scout=9;
  S.q.cq2_n_meet=9; S.q.cq2_n_tin=9; S.q.cq2_n_look=9; S.q.cq2_nq_west=9;
  S.q.cq2_nq_cold=9; S.q.cq2_nq_paint=9; S.q.cq2_nq_door=9;
  S.e.baseOpen_bat=1; S.e.guardGone_sento=1;
  S.e.seal_sento=0; delete S.e.seal_sento;
  S.qa='cq2_nq_seal'; SAVE.qa='cq2_nq_seal';
  try{save()}catch(e){}
  return {ch:SAVE.chapter, fac:S.e.run_fac, door:S.q.cq2_nq_door, seal:!!S.e.seal_sento};
})()"""
HOOK = """(function(){
  window.__plays=[];
  function wrap(obj, name){
    if(!obj || !obj[name] || obj[name]._hooked) return;
    var orig=obj[name];
    var w=function(n,o){ try{ window.__plays.push({fn:name, n:n, g:(o&&o.gain)||null}); }catch(e){} return orig.apply(this, arguments); };
    w._hooked=1; obj[name]=w;
  }
  wrap(AUDIO, 'play');
  if (AUDIO && AUDIO.interactSfx && !AUDIO.interactSfx._hooked) {
    var o=AUDIO.interactSfx;
    AUDIO.interactSfx=function(opt){ try{ window.__plays.push({fn:'interactSfx', id:(opt&&opt.id)!=null?opt.id:(window.FFF_INTERACT_SFX||1), g:(opt&&opt.gain)||null, last:window._fffInteractLast}); }catch(e){} return o.apply(this, arguments); };
    AUDIO.interactSfx._hooked=1;
  }
  return 1;
})()"""
ENTER = """(function(){
  try{ if(typeof AU!=='undefined'&&AU.init) AU.init(); else if(AUDIO&&AUDIO.init) AUDIO.init(); }catch(e){}
  try{ if(AUDIO&&AUDIO.wake) AUDIO.wake(); }catch(e2){}
  try{ W.fading=false; W.dlg=false; W.cut=false; W.busy=false; }catch(e3){}
  try{ if(typeof c2Enter==='function') c2Enter('sento'); else intGo('c2_sento'); }catch(e4){ try{ intGo('c2_sento'); }catch(e5){ return String(e5&&e5.message||e5);} }
  return (W.inside&&W.inside.id)||c2Room()||null;
})()"""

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
                self.end_headers()
                self.wfile.write(raw)
                return
            return super().do_GET()
    s = TS(('127.0.0.1', PORT or 0), functools.partial(Q, directory=str(root)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

async def ev(pg, code):
    return await pg.evaluate(
        "(c)=>{try{var r=window.__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}",
        code)

CLICK = """()=>{var b=[...document.querySelectorAll('#wdlg button, button')].filter(e=>e.offsetParent!==null&&/^(Skip|Next|OK|Close|Got it|Auto)/.test((e.textContent||'').trim()));if(!b.length)return 0;b[0].click();return 1}"""
async def skipall(pg, n=10):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(220)
            c = await pg.evaluate(SK)
            if not c:
                break
        await pg.touchscreen.tap(*c)
        await pg.wait_for_timeout(220)

async def pump_dlg(pg, n=16):
    for i in range(n):
        clicked = await pg.evaluate(CLICK)
        await pg.wait_for_timeout(180)
        if not clicked:
            # still revealing?
            d = await ev(pg, "(function(){var d=document.getElementById('wdlg');return d&&d.offsetParent?d.innerText:'';})()")
            if d and 'Hustlers' in (d or '').replace('\u2060',''):
                break
            if not clicked:
                break

R = []
def ok(name, cond, detail=''):
    R.append((name, bool(cond), detail))
    extra = ''
    if detail and not cond:
        extra = '  ' + json.dumps(detail, default=str)[:400]
    print(('PASS ' if cond else 'FAIL ') + name + extra, flush=True)

async def boot(p):
    b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True,
      user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:220]))
    await pg.goto('http://127.0.0.1:%d/index.html' % serve.port)
    await pg.wait_for_timeout(3500)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(2200)
    await skipall(pg, 14)
    return b, ctx, pg, errs

async def in_sento(pg):
    st = await ev(pg, NAILS)
    await ev(pg, HUSH)
    room = await ev(pg, ENTER)
    await pg.wait_for_timeout(900)
    await ev(pg, HUSH)
    await ev(pg, "try{W.ryo.x=690;W.ryo.y=1080;W.path=[];W.ryo.v=0;if(typeof place==='function')place(W.ryo,0);}catch(e){}1")
    await ev(pg, HOOK)
    return st, room

async def dlg(pg):
    return await ev(pg, "(function(){var d=document.getElementById('wdlg');if(!d||!d.offsetParent)return {on:0,txt:'',menu:false,hot:false};return {on:1,txt:(d.innerText||'').slice(0,500),menu:d.classList.contains('nqmenu'),hot:/Hot soak/.test(d.innerText||''),closed:/Hustlers still hold this house/.test(d.innerText||''),sato:/Sato|bandai|tubs/i.test(d.innerText||'')};})()")

async def main():
    srv = serve(); serve.port = srv.server_address[1]
    async with async_playwright() as p:
        b, ctx, pg, errs = await boot(p)
        st, room = await in_sento(pg)
        room2 = await ev(pg, "(W.inside&&W.inside.id)||(typeof c2Room==='function'&&c2Room())||null")
        ok('boot: nails run, door done, no seal', isinstance(st, dict) and st.get('fac')=='arc' and st.get('door')==9 and not st.get('seal'), st)
        ok('boot: inside sento', (room2 in ('c2_sento','sento') or (isinstance(room2,str) and 'sento' in str(room2))) or (isinstance(room,str) and 'sento' in str(room)), {'enter':room,'now':room2})

        # API
        api = await ev(pg, "[typeof AUDIO.interactSfx, window.FFF_INTERACT_SFX||1, (window.FFF_INTERACT_SFX_INFO||[]).map(function(x){return x.id+':'+x.name}), typeof FFF_scheduleInteractCue]")
        ok('api: interactSfx is a function', isinstance(api, list) and api[0]=='function', api)
        ok('api: default cue id is 1', isinstance(api, list) and api[1]==1, api)
        ok('api: default cue is Echo Footstep', isinstance(api, list) and api[2]==['1:Echo Footstep'], api)

        # menu closed before seal
        await ev(pg, HUSH)
        fired = await ev(pg, "c2Act('nq_bandai');1")
        # reveal the line (Auto/Next) but do not dismiss with OK/Close
        await pg.evaluate("""()=>{var b=[...document.querySelectorAll('#wdlg button')].find(e=>e.offsetParent&&/^Auto/.test((e.textContent||'').trim())); if(b)b.click(); return 1}""")
        await pg.wait_for_timeout(900)
        d0 = await dlg(pg)
        txt0 = (d0.get('txt') or '').replace('\u2060','').replace('⁠','')
        ok('menu: before seal, no Hot soak / nqmenu', d0 and not d0.get('menu') and not d0.get('hot') and 'Hot soak' not in txt0, d0)
        ok('menu: before seal, Sato refusal line', d0 and d0.get('on') and (d0.get('closed') or 'Hustlers' in txt0 or 'tubs' in txt0 or 'block' in txt0 or 'heat' in txt0.lower() or d0.get('sato')), d0)

        # lore inspect sound
        await ev(pg, HUSH)
        await ev(pg, "window.__plays=[];1")
        look = await ev(pg, "c2Act('nq_lore_price');1")
        await pg.wait_for_timeout(500)
        plays = await ev(pg, "window.__plays")
        ov = await ev(pg, "!!document.getElementById('nqlore')")
        names = [p.get('fn') for p in (plays or [])] if isinstance(plays, list) else []
        ok('lore: overlay appears', ov is True, ov)
        ok('lore: interactSfx fired', 'interactSfx' in names, plays)
        ok('lore: cutin was not played', 'cutin' not in [p.get('n') for p in (plays or []) if isinstance(p, dict)], plays)
        # default (and only) cue is Echo Footstep, id 1
        await ev(pg, HUSH)
        await ev(pg, "window.__plays=[];1")
        await ev(pg, "c2Act('nq_lore_photo');1")
        await pg.wait_for_timeout(400)
        plays2 = await ev(pg, "window.__plays")
        ids = [p.get('id') for p in (plays2 or []) if isinstance(p, dict) and p.get('fn')=='interactSfx']
        last = await ev(pg, "window._fffInteractLast")
        ok('lore: inspect uses Echo Footstep (id 1)', 1 in ids or last==1, {'ids':ids,'last':last,'plays':plays2})

        # after seal, menu opens (loreLook queues talk at 1100ms — wait it out, then hush)
        await pg.wait_for_timeout(1400)
        await ev(pg, HUSH)
        await pg.wait_for_timeout(200)
        await ev(pg, "c2S().e.seal_sento=1; try{save()}catch(e){}1")
        await ev(pg, "c2Act('nq_bandai');1")
        await pump_dlg(pg, 8)
        d1 = await dlg(pg)
        ok('menu: after seal, nqmenu with Hot soak', d1 and d1.get('menu') and d1.get('hot'), d1)
        ok('menu: after seal, not the refusal line', d1 and not d1.get('closed'), d1)

        # battle start still uses cutin/swirl (call battleStartCue / AU.play path exists)
        still = await ev(pg, "typeof AUDIO.play==='function' && typeof (FFF_UI&&FFF_UI.battleStartCue)==='function'")
        ok('battle: start cue API still present', still is True, still)

        ok('page: no errors', not errs, errs[:4])
        await b.close()

    fail = [n for n,c,_ in R if not c]
    print()
    print('READY' if not fail else 'FAILED %d' % len(fail))
    sys.exit(1 if fail else 0)

if __name__ == '__main__':
    asyncio.run(main())
