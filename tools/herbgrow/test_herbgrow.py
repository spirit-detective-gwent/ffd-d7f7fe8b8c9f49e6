#!/workspace/pwenv/bin/python3
"""Ch2 pot bloom + wild ginger respawn (v6568-herbgrow, Erik t780).
usage: test_herbgrow.py <worktree> [port]
"""
import asyncio, sys, json, functools, http.server, socketserver, threading, os
from pathlib import Path
from playwright.async_api import async_playwright

root = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/v6568/herbgrow').resolve()
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 0
OUT = Path(os.environ.get('OUT', '/workspace/v6568/review_herbgrow'))
OUT.mkdir(parents=True, exist_ok=True)

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof c2AbortTalk==='function')c2AbortTalk()}catch(e){}try{if(typeof scKill==='function')scKill()}catch(e2){}try{if(typeof phClose==='function')phClose()}catch(e3){}W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};var t=document.getElementById('c2trans');if(t)t.remove();return 1})()"""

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
    if PORT:
        s = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(root)))
    else:
        s = TS(('127.0.0.1', 0), functools.partial(Q, directory=str(root)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

async def ev(pg, code):
    return await pg.evaluate(
        "(c)=>{try{var r=window.__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r))}catch(e){return {__err:String(e&&e.message||e)}}}",
        code)

async def skipall(pg, n=10):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(280)
            c = await pg.evaluate(SK)
            if not c:
                break
        await pg.touchscreen.tap(*c)
        await pg.wait_for_timeout(280)

R = []
def ok(name, cond, detail=''):
    R.append((name, bool(cond), detail))
    extra = ''
    if detail and not cond:
        extra = '  ' + json.dumps(detail, default=str)[:400]
    elif detail and cond and os.environ.get('VERBOSE'):
        extra = '  ' + str(detail)[:200]
    print(('PASS ' if cond else 'FAIL ') + name + extra, flush=True)

ERIK = """(function(){
  SAVE.chapter=2; SAVE.ch1=1; SAVE.craft=SAVE.craft||{};
  SAVE.herbs=SAVE.herbs||{}; SAVE.herbs.seed=0; SAVE.herbs.gseed=0; SAVE.herbs.leaf=2; SAVE.herbs.ginger=2;
  var S=c2S(); S.e=S.e||{}; S.q=S.q||{};
  S.e.genji=1; S.e.sumire=1; S.e.herbBrief=1; S.e.gardenIntro=1; S.e.informant=1;
  S.e.c2sRep=1; S.e.roam=1; S.e.called=1; S.e.c2lMap=1; S.e.run_fac='arc';
  S.e.n13corner=1; S.e.n13w1=1;
  S.q.cq2_arrive=9; S.q.cq2_hq=9; S.q.cq2_scout=9;
  S.q.cq2_n_meet=9; S.q.cq2_n_tin=9; S.q.cq2_n_look=9; S.q.cq2_nq_west=9;
  S.q.cq2_nq_cold=1; S.qa='cq2_nq_cold'; SAVE.qa='cq2_nq_cold';
  var C=c2Cyc(); C.pots=C.pots||{};
  ['gp1','gp2','gp3','gp4','gp5','gp6','gp7','gp8','gp9'].forEach(function(id){ C.pots[id]={st:'planted'}; });
  ['gg1','gg2','gg3','gg4','gg5','gg6'].forEach(function(id){ C.pots[id]={st:'empty'}; });
  var mark=hsHerbMark(C);
  C.hb=C.hb||{};
  ['hb_p1','hb_p2','hb_p3','hb_p4','hb_p5','hb_p6','hb_p7','hb_p8','hb_p9'].forEach(function(id){ C.hb[id]=mark; });
  try{ if(typeof c2QSync==='function') c2QSync(); }catch(e){}
  save();
  return {cyc:C.cyc|0, mark:mark, qa:S.qa, planted:['gp1','gp2','gp3'].map(function(id){return C.pots[id].st})};
})()"""

async def boot_ch2(pg):
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(1500)
    await skipall(pg)
    await ev(pg, "root.FFF_NO_TUT=1")
    await pg.evaluate("WORLD_API.c2Begin(true)")
    await pg.wait_for_timeout(2500)
    await skipall(pg)
    await ev(pg, HUSH)
    await ev(pg, """(function(){
      SAVE.chapter=2; SAVE.ch1=1;
      var S=c2S(); S.e=S.e||{}; S.e.genji=1; S.e.sumire=1; S.e.herbBrief=1; S.e.gardenIntro=1;
      SAVE.craft=SAVE.craft||{};
      try{ if(typeof c2QSync==='function') c2QSync(); }catch(e){}
      return 1;
    })()""")

async def go_room(pg, room):
    await ev(pg, HUSH)
    fn = "WORLD_API.c2Go" if True else "c2Enter"
    r = await ev(pg, f"(function(){{ try{{ if(typeof c2Enter==='function') c2Enter('{room}'); else WORLD_API.c2Go('{room}'); }}catch(e){{ try{{ WORLD_API.c2Go('{room}'); }}catch(e2){{}} }} return c2Room(); }})()")
    await pg.wait_for_timeout(1200)
    await ev(pg, HUSH)
    return r

async def shot(pg, name):
    p = OUT / name
    await pg.screenshot(path=str(p), full_page=False)
    return str(p)

async def main():
    s = serve()
    port = s.server_address[1]
    url = f'http://127.0.0.1:{port}/index.html'
    print('serving', url, 'from', root, flush=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
        await pg.goto(url)
        await pg.wait_for_timeout(3500)
        await boot_ch2(pg)

        meta = await ev(pg, """(function(){
          var G=root.FFF_S2GARDEN;
          return {g:!!G, evWrap:!!(G&&G.G&&G.G.evWrap), tap:G&&G.G.TAP_R2, reach:G&&G.G.REACH2, pots:(G&&G.G.POTS||[]).length,
            tend:G&&G.G.TEND_HINT, job:G&&G.G.WILD_HINT_JOB, seal:G&&G.G.WILD_HINT_SEAL,
            where:HERB&&HERB.ginger&&HERB.ginger.w, ch:SAVE.chapter};
        })()""")
        ok('S2GARDEN hook is live (ev wrap, hint strings)',
           isinstance(meta, dict) and meta.get('g') and meta.get('evWrap') and meta.get('tend') and meta.get('job') and meta.get('seal'), meta)
        ok('herbalist pot hit area stays generous (TAP_R2 46, REACH2 34) and 15 pots',
           isinstance(meta, dict) and meta.get('tap')==46 and meta.get('reach')==34 and meta.get('pots')==15, meta)
        ok('ginger where-text names the job cycle and the territory gate',
           isinstance(meta, dict) and isinstance(meta.get('where'), str) and 'finish a job' in meta['where'] and 'territory' in meta['where'] and 'Kampo' in meta['where'], meta)

        # --- official c2RefreshCycle still blooms, wake does not ---
        r = await ev(pg, """(function(){
          var G=FFF_S2GARDEN, C=c2Cyc();
          C.pots=C.pots||{}; C.pots.gp1={st:'planted'}; C.pots.gp2={st:'empty'};
          var c0=C.cyc|0;
          c2RefreshCycle('wake:gym');
          var still=C.pots.gp1.st, cW=C.cyc|0;
          c2RefreshCycle('quest:test');
          return {still:still, bloomed:C.pots.gp1.st, empty:C.pots.gp2.st, c0:c0, cW:cW, cQ:C.cyc|0};
        })()""")
        ok('pots still bloom on c2RefreshCycle and not on a knockout wake',
           r and r.get('still')=='planted' and r.get('bloomed')=='bloomed' and r.get('empty')=='empty' and r.get('cW')==r.get('c0') and r.get('cQ')==r.get('c0')+1, r)

        # --- the missed Ch2 job events now cycle + bloom (no double on world:quest:done) ---
        r = await ev(pg, """(function(){
          var C=c2Cyc(), out={}, evs=['world:c2:quest:done:cq2_scout','world:13u:quest:done:cq2_n_look','world:nq:quest:done:cq2_nq_west','world:s2:quest:done'];
          evs.forEach(function(k,i){
            C.pots=C.pots||{}; C.pots.gp1={st:'planted'};
            var c0=C.cyc|0, mug0=C.mugLeft|0;
            C.mugLeft=0;
            ev(k);
            out['e'+i]={k:k, bloom:C.pots.gp1.st, dCyc:(C.cyc|0)-c0, mug:C.mugLeft|0};
          });
          C.pots.gp1={st:'planted'};
          var c0=C.cyc|0;
          ev('world:quest:done:cq2_scout');
          out.officialEv={st:C.pots.gp1.st, dCyc:(C.cyc|0)-c0};
          return out;
        })()""")
        if not isinstance(r, dict) or r.get('__err'):
            ok('Ch2 job-done events bloom pots and increment the cycle', False, r)
        else:
            for i in range(4):
                e = r.get('e'+str(i)) or {}
                ok('job ev blooms + cycles: ' + (e.get('k') or ('e'+str(i))),
                   e.get('bloom')=='bloomed' and e.get('dCyc')==1 and e.get('mug')>0, e)
            o = r.get('officialEv') or {}
            ok('world:quest:done (c2QDone banner ev) does not double-cycle',
               o.get('st')=='planted' and o.get('dCyc')==0, o)

        # --- c2QDone still cycles exactly once ---
        r = await ev(pg, """(function(){
          var S=c2S(), C=c2Cyc(), id='cq2_locks';
          S.qa=id; S.q[id]=0; SAVE.qa=id; SAVE.qs=SAVE.qs||{}; SAVE.qs[id]=0;
          C.pots.gp3={st:'planted'};
          var c0=C.cyc|0;
          c2QDone(id);
          return {st:C.pots.gp3.st, dCyc:(C.cyc|0)-c0, qa:S.qa, q:S.q[id]};
        })()""")
        ok('c2QDone still blooms and increments the cycle once',
           r and r.get('st')=='bloomed' and r.get('dCyc')==1 and r.get('q')==9, r)

        # --- planted-pot tap hint ---
        await go_room(pg, 'clinic')
        r = await ev(pg, """(function(){
          var G=FFF_S2GARDEN, C=c2Cyc();
          C.pots.gp1={st:'planted'};
          try{ G.pop(); }catch(e){}
          var o=(W.g50p||[]).find(function(q){return q.p.id==='gp1'});
          if(o){ W.ryo.x=o.sx; W.ryo.y=o.sy; place(W.ryo,0); }
          W.dlg=false; W.busy=false; W.cut=false;
          var evs=[]; var ev1=root.ev; root.ev=function(k){ evs.push(String(k||'')); return ev1.apply(this, arguments); };
          G.G.evWrap=1; /* keep hook, but we temporarily wrap above it via assignment... */
          /* call the public helper and the pot path */
          G.plantedHint();
          var toast1=(document.getElementById('wtoast')||{}).textContent||(document.getElementById('wtoast')||{}).innerText||'';
          var kindHit=null;
          if(o){ kindHit=walkTo(o.x, o.y-4, true, false); }
          var toast2=(document.getElementById('wtoast')||{}).textContent||(document.getElementById('wtoast')||{}).innerText||'';
          return {line:G.G.TEND_HINT, toast1:toast1, toast2:toast2, evs:evs.filter(function(k){return /tendhint/.test(k)}), pots: (W.g50p||[]).length, st:C.pots.gp1.st, kindHit:!!kindHit};
        })()""")
        text = ((r or {}).get('toast1') or '') + ' ' + ((r or {}).get('toast2') or '') + ' ' + ((r or {}).get('line') or '')
        ok('tapping a planted pot (or the tend helper) tells you they wait on a finished job',
           r and r.get('line') and 'finish a job' in r['line'] and (r.get('evs') or 'tending' in text.lower() or 'finish a job' in text), r)

        await ev(pg, ERIK)
        await go_room(pg, 'clinic')
        await ev(pg, "FFF_S2GARDEN.pop(); W.ryo.x=298; W.ryo.y=430; if(typeof place==='function')place(W.ryo,0); W.dlg=false; W.busy=false; 1")
        await pg.wait_for_timeout(400)
        await shot(pg, 'before_clinic_planted.png')
        r = await ev(pg, """(function(){
          var C=c2Cyc(), G=FFF_S2GARDEN;
          var planted=G.G.POTS.filter(function(p){return p.kind!=='ginger'}).filter(function(p){return (C.pots[p.id]||{}).st==='planted'}).length;
          var bloomed=G.G.POTS.filter(function(p){return (C.pots[p.id]||{}).st==='bloomed'}).length;
          return {planted:planted, bloomed:bloomed, cyc:C.cyc|0, qa:c2S().qa, room:c2Room()};
        })()""")
        ok('Erik-like Cold Water save: mugwort pots are still planted (repro of the stall)',
           r and r.get('planted')>=9 and r.get('bloomed')==0, r)

        r2 = await ev(pg, """(function(){
          var C=c2Cyc(), c0=C.cyc|0;
          ev('world:nq:quest:done:cq2_nq_west');
          var G=FFF_S2GARDEN;
          try{ G.pop(); }catch(e){}
          var planted=G.G.POTS.filter(function(p){return p.kind!=='ginger'}).filter(function(p){return (C.pots[p.id]||{}).st==='planted'}).length;
          var bloomed=G.G.POTS.filter(function(p){return p.kind!=='ginger'}).filter(function(p){return (C.pots[p.id]||{}).st==='bloomed'}).length;
          return {planted:planted, bloomed:bloomed, dCyc:(C.cyc|0)-c0, room:c2Room()};
        })()""")
        await pg.wait_for_timeout(400)
        await shot(pg, 'after_clinic_bloomed.png')
        ok('after a Nails job-done ev, those same pots bloom and the cycle ticks once',
           r2 and r2.get('bloomed')>=9 and r2.get('planted')==0 and r2.get('dCyc')==1, r2)

        # --- wild ginger: pre-lesson respawns on a job; post-lesson only on a seal ---
        r = await ev(pg, """(function(){
          delete SAVE.craft.potion;
          var C=c2Cyc();
          var mark=hsHerbMark(C);
          C.hb=C.hb||{};
          ['hb_p1','hb_p2','hb_p3','hb_p4','hb_p5','hb_p6','hb_p7','hb_p8','hb_p9'].forEach(function(id){ C.hb[id]=mark; });
          try{ if(typeof c2Enter==='function') c2Enter('town'); else WORLD_API.c2Go('town'); }catch(e){ try{ WORLD_API.c2Go('town'); }catch(e2){} }
          return {room:c2Room(), mark:mark, pre: typeof g5HerbsPop};
        })()""")
        await pg.wait_for_timeout(1400)
        await ev(pg, HUSH)
        pre = await ev(pg, """(function(){
          try{ g5HerbsPop(); }catch(e){}
          var n0=(W.g5h||[]).length;
          ev('world:nq:quest:done:cq2_nq_cold');
          try{ g5HerbsPop(); }catch(e){}
          return {n0:n0, n1:(W.g5h||[]).length, mark:hsHerbMark(c2Cyc()), room:c2Room(), ids:(W.g5h||[]).map(function(o){return o.h.id})};
        })()""")
        ok('pre-lesson: picked dock ginger comes back after a finished job',
           pre and pre.get('n0')==0 and pre.get('n1')==9, pre)

        # walk near one sprig for a waterfront still
        await ev(pg, """(function(){
          var o=(W.g5h||[])[0];
          if(o){ W.ryo.x=o.x; W.ryo.y=o.y+50; if(typeof place==='function') place(W.ryo,0); }
          W.dlg=false; W.busy=false; return o? [o.x,o.y]:null;
        })()""")
        await pg.wait_for_timeout(300)
        await shot(pg, 'after_dock_ginger.png')

        post = await ev(pg, """(function(){
          SAVE.craft=SAVE.craft||{}; SAVE.craft.potion=1;
          var C=c2Cyc();
          var mark=hsHerbMark(C); /* s + seals, should be s0 */
          C.hb={};
          ['hb_p1','hb_p2','hb_p3','hb_p4','hb_p5','hb_p6','hb_p7','hb_p8','hb_p9'].forEach(function(id){ C.hb[id]=mark; });
          try{ g5HerbsPop(); }catch(e){}
          var n0=(W.g5h||[]).length;
          ev('world:nq:quest:done:cq2_nq_paint');
          try{ g5HerbsPop(); }catch(e){}
          var nCycle=(W.g5h||[]).length, mark2=hsHerbMark(C);
          var S=c2S(); S.e=S.e||{}; S.e.seal_sento=1;
          var mark3=hsHerbMark(C);
          try{ g5HerbsPop(); }catch(e){}
          var nSeal=(W.g5h||[]).length;
          var line=FFF_S2GARDEN.wildHintLine();
          return {n0:n0, nCycle:nCycle, nSeal:nSeal, mark:mark, mark2:mark2, mark3:mark3, line:line, seals:c2Seals()};
        })()""")
        ok('after the Kampo lesson, a job cycle does not bring wild ginger back',
           post and post.get('n0')==0 and post.get('nCycle')==0, post)
        ok('after the lesson, taking a territory (seal) brings the dock sprigs back',
           post and post.get('nSeal')==9 and post.get('seals')>=1 and post.get('mark3') and post.get('mark3')!=post.get('mark'), post)
        ok('post-lesson wild-ginger hint names the territory gate',
           post and post.get('line') and 'territory' in post['line'], post)

        preline = await ev(pg, "(function(){ delete SAVE.craft.potion; return FFF_S2GARDEN.wildHintLine(); })()")
        ok('pre-lesson wild-ginger hint names a finished job',
           isinstance(preline, str) and 'job' in preline, preline)

        # empty dock still after they are all marked picked post-lesson, then hint helper
        await ev(pg, """(function(){
          SAVE.craft.potion=1;
          var C=c2Cyc(), mark=hsHerbMark(C); C.hb=C.hb||{};
          ['hb_p1','hb_p2','hb_p3','hb_p4','hb_p5','hb_p6','hb_p7','hb_p8','hb_p9'].forEach(function(id){ C.hb[id]=mark; });
          try{ g5HerbsPop(); }catch(e){}
          W.ryo.x=1860; W.ryo.y=3400; if(typeof place==='function') place(W.ryo,0);
          var S=c2S(); if(S.e) delete S.e.wildHint;
          FFF_S2GARDEN.wildHint();
          return (W.g5h||[]).length;
        })()""")
        await pg.wait_for_timeout(300)
        await shot(pg, 'after_dock_waiting.png')

        ok('no page errors', not errs, errs[:4])
        await b.close()
    s.shutdown()

    failed = [x for x in R if not x[1]]
    print('---')
    print('%d/%d passed' % (len(R)-len(failed), len(R)))
    if failed:
        sys.exit(1)

if __name__ == '__main__':
    asyncio.run(main())
