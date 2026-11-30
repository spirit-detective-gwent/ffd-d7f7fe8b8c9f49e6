#!/workspace/pwenv/bin/python3
"""Ch2 pot bloom + wild ginger half-refill (v6568-herbgrow, Erik t780/t788/t789).
usage: test_herbgrow.py <worktree> [port]
"""
import asyncio, sys, json, functools, http.server, socketserver, threading, os
from pathlib import Path
from playwright.async_api import async_playwright

root = Path(sys.argv[1] if len(sys.argv) > 1 else '/workspace/fff-testenv/out/v6568/herbgrow').resolve()
PORT = int(sys.argv[2]) if len(sys.argv) > 2 else 0
OUT = Path(os.environ.get('OUT', '/workspace/fff-testenv/out/v6568/review_herbgrow'))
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
            tend:G&&G.G.TEND_HINT, hint:G&&G.wildHintLine&&G.wildHintLine(), halves:G&&G.halfIds?[G.halfIds(0).length,G.halfIds(1).length]:null,
            where:HERB&&HERB.ginger&&HERB.ginger.w, ch:SAVE.chapter,
            sid:G&&G.streetId&&[G.streetId('world:nq:sting:west'),G.streetId('world:nq:sting:done'),G.streetId('world:nq:sting:nw+kissa'),G.streetId('world:c2:seal:sento:1')]};
        })()""")
        ok('S2GARDEN hook is live (ev wrap, hint strings)',
           isinstance(meta, dict) and meta.get('g') and meta.get('evWrap') and meta.get('tend') and meta.get('hint') and 'every two streets' in str(meta.get('hint')), meta)
        ok('herbalist pot hit area stays generous (TAP_R2 46, REACH2 34) and 15 pots',
           isinstance(meta, dict) and meta.get('tap')==46 and meta.get('reach')==34 and meta.get('pots')==15, meta)
        ok('ginger where-text says some come back every two streets',
           isinstance(meta, dict) and isinstance(meta.get('where'), str) and 'every two streets you take' in meta['where'] and 'Some ginger' in meta['where'], meta)
        ok('street-id mapping: one credit per sting, Gōda seal shares the nw+kissa sting, done is ignored',
           isinstance(meta, dict) and meta.get('sid')==['sting:west','','seal_sento','seal_sento'] and meta.get('halves')==[5,4], meta)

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

        # sun1 GGD-167: the Ch1/Ch2 toast backstop swallowed the hint; it must reach the screen (Ryo's bubble)
        await pg.wait_for_timeout(300)
        await ev(pg, "(function(){ W.dlg=false; W.busy=false; W.cut=false; FFF_S2GARDEN.plantedHint(); return 1; })()")
        for _w in range(30):  # comments go through the pop queue and type out; give it up to ~6 s
            await pg.wait_for_timeout(200)
            if 'finish a job' in (await pg.evaluate("(document.getElementById('wcomment')||{}).textContent||''")): break
        r = await ev(pg, """(function(){
          var c=(document.getElementById('wcomment')||{}).textContent||'', t=(document.getElementById('wtoast')||{}).textContent||'';
          var g=document.getElementById('game'), wc=document.getElementById('wcomment');
          return {bubble:c, toast:t, dlg:W.dlg, cut:W.cut, scr:W.scr, game:g&&g.className, wc:wc&&wc.className, room:c2Room()}; })()""")
        ok('tend hint is visible on screen (not eaten by the Ch2 toast backstop)',
           r and ('finish a job' in (r.get('bubble') or '') or 'finish a job' in (r.get('toast') or '')), r)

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

        # --- wild ginger: half a batch (5 then 4) after every two streets; pots stay on the quest cycle ---
        r = await ev(pg, """(function(){
          var G=FFF_S2GARDEN, C=c2Cyc();
          C.hb={}; C.hbTake=0; C.hbHalf=0; C.hbTook={};
          delete SAVE.craft.potion;
          try{ if(typeof c2Enter==='function') c2Enter('town'); else WORLD_API.c2Go('town'); }catch(e){ try{ WORLD_API.c2Go('town'); }catch(e2){} }
          return {room:c2Room()};
        })()""")
        await pg.wait_for_timeout(1400)
        await ev(pg, HUSH)
        start = await ev(pg, """(function(){
          var C=c2Cyc(); C.hb={}; try{ g5HerbsPop(); }catch(e){}
          return {n:(W.g5h||[]).length, room:c2Room()};
        })()""")
        ok('a fresh chapter has all 9 waterfront sprigs up (no lesson bonus needed)',
           start and start.get('n')==9, start)

        g = await ev(pg, """(function(){
          var G=FFF_S2GARDEN, C=c2Cyc(), IDS=G.G.HB_IDS;
          IDS.forEach(function(id){ C.hb[id]=1; });
          C.hbTake=0; C.hbHalf=0; C.hbTook={};
          try{ g5HerbsPop(); }catch(e){}
          var n0=(W.g5h||[]).length;
          ev('world:nq:quest:done:cq2_nq_cold');
          try{ g5HerbsPop(); }catch(e){}
          var nJob=(W.g5h||[]).length;
          var a=G.noteStreet('world:nq:sting:west');
          try{ g5HerbsPop(); }catch(e){}
          var n1=(W.g5h||[]).length, take1=C.hbTake|0, half1=C.hbHalf|0;
          var a2=G.noteStreet('world:nq:sting:west'); /* already credited */
          var b=G.noteStreet('world:nq:sting:hotel');
          try{ g5HerbsPop(); }catch(e){}
          var ids=(W.g5h||[]).map(function(o){return o.h.id}).sort();
          var expect=G.halfIds(0).slice().sort();
          return {n0:n0, nJob:nJob, n1:n1, take1:take1, half1:half1, a:a, a2:a2, b:b,
            n2:(W.g5h||[]).length, ids:ids, expect:expect, take2:C.hbTake|0, half2:C.hbHalf|0, took:C.hbTook};
        })()""")
        ok('picked sprigs stay down through a job cycle and through the first street',
           g and g.get('n0')==0 and g.get('nJob')==0 and g.get('n1')==0 and g.get('take1')==1 and g.get('a')==0, g)
        ok('a second (new) street refills the first half (5 of 9) and flips the saved half flag',
           g and g.get('b')==5 and g.get('n2')==5 and g.get('ids')==g.get('expect') and g.get('take2')==2 and g.get('half2')==1 and g.get('a2')==0, g)

        # still: first half back
        await ev(pg, """(function(){
          var o=(W.g5h||[])[0];
          if(o){ W.ryo.x=o.x; W.ryo.y=o.y+70; if(typeof place==='function') place(W.ryo,0); }
          W.dlg=false; W.busy=false; return o? [o.x,o.y,o.h.id]:null;
        })()""")
        await ev(pg, HUSH)
        await pg.wait_for_timeout(500)
        await shot(pg, 'after_dock_ginger.png')

        g2 = await ev(pg, """(function(){
          var G=FFF_S2GARDEN, C=c2Cyc();
          /* re-pick the first half so only the second half should come back next */
          G.halfIds(0).forEach(function(id){ C.hb[id]=1; });
          try{ g5HerbsPop(); }catch(e){}
          var nPicked=(W.g5h||[]).length;
          ev('world:c2:seal:sento:1');
          ev('world:nq:sting:nw+kissa'); /* same credit as the seal — no extra street */
          try{ g5HerbsPop(); }catch(e){}
          var n3=(W.g5h||[]).length, take3=C.hbTake|0;
          ev('world:c2:seal:depot:2');
          try{ g5HerbsPop(); }catch(e){}
          var ids=(W.g5h||[]).map(function(o){return o.h.id}).sort();
          var expect=G.halfIds(1).slice().sort();
          return {nPicked:nPicked, n3:n3, take3:take3, n4:(W.g5h||[]).length, ids:ids, expect:expect,
            take4:C.hbTake|0, half:C.hbHalf|0, line:G.wildHintLine(),
            lesson: (function(){
              SAVE.craft=SAVE.craft||{}; SAVE.craft.potion=1;
              /* finishing the lesson must not clear remaining picked sprigs */
              var before=Object.keys(C.hb).length;
              try{ g5HerbsPop(); }catch(e){}
              return {before:before, after:Object.keys(C.hb).length, n:(W.g5h||[]).length};
            })()};
        })()""")
        ok('Gōda\'s seal and the nw+kissa sting count as one street (no refill yet)',
           g2 and g2.get('nPicked')==0 and g2.get('n3')==0 and g2.get('take3')==3, g2)
        ok('the next street refills the other half (4 of 9) and persists which half is next',
           g2 and g2.get('n4')==4 and g2.get('ids')==g2.get('expect') and g2.get('take4')==4 and g2.get('half')==0, g2)
        ok('hint line says some ginger comes back every two streets',
           g2 and g2.get('line') and 'every two streets you take' in g2['line'] and g2['line'].startswith('Some ginger'), g2)
        ok('finishing the Kampo lesson does not grant a fresh dock batch',
           g2 and g2.get('lesson') and g2['lesson']['before']==g2['lesson']['after'] and g2['lesson']['n']==4, g2)

        # empty-dock still before a refill, then the hint
        await ev(pg, """(function(){
          var G=FFF_S2GARDEN, C=c2Cyc();
          G.G.HB_IDS.forEach(function(id){ C.hb[id]=1; });
          try{ g5HerbsPop(); }catch(e){}
          W.ryo.x=560; W.ryo.y=3620; if(typeof place==='function') place(W.ryo,0);
          var S=c2S(); if(S.e) delete S.e.wildHint;
          G.wildHint();
          return (W.g5h||[]).length;
        })()""")
        await ev(pg, HUSH)
        await pg.wait_for_timeout(400)
        await shot(pg, 'before_dock_picked.png')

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
