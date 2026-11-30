#!/workspace/pwenv/bin/python3
"""v6568-turfevents: one gang per event, own turf only, cleared after takeover.
Also: player's crew never joins a rival event; speaker/portrait matches the gang.
Run: /workspace/pwenv/bin/python3 tools/test_turfevents/test_turfevents.py [index.html]
"""
import asyncio, functools, http.server, json, os, socket, socketserver, statistics, sys, threading
from pathlib import Path
from playwright.async_api import async_playwright

HERE = Path(__file__).resolve().parent
INDEX = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent.parent / 'index.html'
LIVE = Path(os.environ.get('LIVE_INDEX', '/workspace/fff-testenv/live/index.html'))
OUT = Path(os.environ.get('REVIEW_DIR', '/workspace/fff-testenv/out/v6568/review_turfevents'))
OUT.mkdir(parents=True, exist_ok=True)
PORT = int(os.environ.get('PORT', '0'))
RES = []
THR = float(os.environ.get('THR', '4'))
PERF = os.environ.get('SKIP_PERF', '') != '1'

def ok(name, cond, extra=''):
    RES.append((bool(cond), name, extra))
    print(('PASS ' if cond else 'FAIL ') + name + ((' :: ' + str(extra)[:500]) if (extra and not cond) else ''), flush=True)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve(port, directory):
    s = TS(('127.0.0.1', port), functools.partial(Q, directory=str(directory)))
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s

def body():
    t = INDEX.read_text(encoding='utf-8')
    n = 'root.WORLD_API = {'
    assert n in t
    t = t.replace(n, 'root.__ev=function(s){return eval(s)};' + n, 1)
    return t

async def ev(pg, code):
    return await pg.evaluate(
        "(c)=>{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.parse(JSON.stringify(r===undefined?null:r))}catch(e){return String(r)}}",
        code)

HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){}W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"""
SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""

async def skipall(pg, n=12):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(180); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(180)

async def boot(p, errs, path='balanced'):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
    html = body()
    async def rt(route): await route.fulfill(body=html, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(2600)
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(1400)
    await skipall(pg)
    await ev(pg, "root.FFF_NO_TUT=1")
    await pg.evaluate("WORLD_API.c2Begin(true)")
    await pg.wait_for_timeout(2200)
    await skipall(pg)
    await ev(pg, HUSH)
    await ev(pg, f"""(function(){{
      var path='{path}';
      SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{{}}; SAVE.bond.path=path; SAVE.bond.lock=1;
      try {{ STORY.ensure(SAVE); }} catch(e){{}}
      var st=c2S(); st.e=st.e||{{}}; st.e.arrive=1; st.e.gymIn=1; st.e.genji=1; st.e.c2sRep=1;
      /* before Four Corners / before roam: early wall+harass still spawn */
      st.e.roam=0; st.e.called=0; st.e.c2lMap=0;
      st.q=st.q||{{}};
      try {{ c2QSync(); save(); }} catch(e){{}}
      return 1;
    }})()""")
    return b, pg, ctx

async def go_town(pg, x, y):
    return await ev(pg, f"""(function(){{
      try{{ FFF_C2EV.auto(0); }}catch(e){{}}
      try{{ FFF_C2EV.clear(); }}catch(e){{}}
      try{{ c2Go('town',[{x},{y},0]); }}catch(e){{}}
      try{{ c2Pop(); }}catch(e){{}}
      W.ryo.x={x}; W.ryo.y={y}; try{{ place(W.ryo,0); }}catch(e){{}}
      if(W.aoi){{ W.aoi.x={x}-50; W.aoi.y={y}+24; try{{ place(W.aoi,0); }}catch(e){{}} }}
      try{{ camera(true); }}catch(e){{}}
      try{{ {HUSH} }}catch(e){{}}
      return [c2Room(), Math.round(W.ryo.x), Math.round(W.ryo.y), !!(window.FFF_TURFEV), !!(window.FFF_C2EV)];
    }})()""")

SNAP = r"""(function(){
  var T=window.FFF_TURFEV, C=window.FFF_C2EV, IN=window.FFF_C2EV_IN;
  var live=(IN&&IN.liveList)?IN.liveList().map(function(L){
    return {
      id:L.id, kind:L.def&&L.def.kind, g:L.def&&L.def.g, sec:L.def&&L.def.sec,
      at:[L.def&&L.def.x, L.def&&L.def.y],
      men:(L.men||[]).map(function(f){ return {id:f&&f.id, letter:T&&T.letOf(f&&f.id), fac:T&&T.facOf(f&&f.id), x:f&&f.s&&Math.round(f.s.x), y:f&&f.s&&Math.round(f.s.y)}; }),
      civ:!!(L.civ&&L.civ.el)
    };
  }):[];
  var foes=(W.dgF||[]).filter(function(f){return f&&f.s&&f.s.el&&!f.gone&&!f.c2evCiv;}).map(function(f){
    return {id:f.id, crew:f.crew, letter:T&&T.letOf(f.id), ev:!!f.c2ev, evId:f.c2evId||null, x:Math.round(f.s.x), y:Math.round(f.s.y)};
  });
  var gaunt=foes.filter(function(f){return /^gaunt_/.test(String(f.crew||''));}).length;
  var dlg=document.querySelector('#wdlg');
  var name=(dlg&&dlg.querySelector('.snm'))?(dlg.querySelector('.snm').textContent||''):'';
  var fig=(dlg&&dlg.dataset&&(dlg.dataset.fig||dlg.dataset.who))||'';
  var img='';
  try{ var p=dlg&&dlg.querySelector('[class*="port"], .dfig, .vsfig, img'); if(p) img=p.getAttribute('src')||p.style.backgroundImage||''; }catch(e){}
  return {
    ready:!!T, evReady:!!C, room: (typeof c2Room==='function'?c2Room():null),
    run_fac:(function(){try{return (c2S().e||{}).run_fac||'';}catch(e){return '';}})(),
    live:live, foes:foes, gaunt:gaunt, talking:(IN&&IN.st&&IN.st().talking)||null,
    speaker:name, fig:fig, img:img.slice(0,80),
    dlgOn:!!(dlg&&dlg.classList.contains('on')),
    aliases:(function(){ if(!T) return null; return {Y1:T.letOf('c2_punkY1'), g:T.facOf('c2_punkg'), facY2:T.facOf('c2_punkY2')}; })()
  };
})()"""

FORCE = """(function(id){
  try{ FFF_C2EV.auto(0); }catch(e){}
  try{ FFF_C2EV.clear(); }catch(e){}
  var E=FFF_C2EV.EV_BY[id]; if(!E) return {ok:0,why:'noid'};
  W.ryo.x=E.x; W.ryo.y=E.y+80; try{place(W.ryo,0);}catch(e){}
  if(W.aoi){ W.aoi.x=E.x-40; W.aoi.y=E.y+90; try{place(W.aoi,0);}catch(e){} }
  try{camera(true);}catch(e){}
  var r=FFF_C2EV.force(id);
  return {ok:!!(r&&r.ok), why:(r&&r.why)||null, id:id, at:[E.x,E.y], g:E.g, kind:E.kind, n:E.n};
})"""

async def shot(pg, name):
    path = OUT / name
    await pg.screenshot(path=str(path), type='png')
    return path

async def main():
    global PORT
    if not PORT:
        s = socket.socket(); s.bind(('127.0.0.1', 0)); PORT = s.getsockname()[1]; s.close()
    srv = serve(PORT, str(INDEX.parent))
    print('port', PORT, 'index', INDEX, 'load', open('/proc/loadavg').read().strip(), flush=True)
    errs = []
    async with async_playwright() as p:
        b, pg, ctx = await boot(p, errs)
        # ---- pack present, aliases, event table integrity ----
        st0 = await ev(pg, SNAP)
        ok('FFF_TURFEV ready', st0 and st0.get('ready') and st0.get('evReady'), st0)
        ok('Y variants map to Punks (P / arc)', st0 and st0.get('aliases') == {'Y1':'P','g':'arc','facY2':'arc'}, st0.get('aliases') if st0 else None)

        table = await ev(pg, """(function(){
          var E=FFF_C2EV.EVENTS, A=FFF_C2EV.AREAS, T=FFF_TURFEV, bad=[];
          E.forEach(function(e){
            if(!e.g || 'HSRP'.indexOf(e.g)<0) bad.push(e.id+':g');
            if(!A[e.sec] || A[e.sec].g!==e.g) bad.push(e.id+':sec');
            if(e.kind==='harass' || e.kind==='wall'){ /* one gang only */
              if(e.a && e.a!==e.g) bad.push(e.id+':a');
              if(e.b && e.b!==e.g) bad.push(e.id+':b');
            }
            if(T && A[e.sec]){
              var ok=FFF_C2TURF.inQ(e.g,e.x,e.y);
              if(!ok) bad.push(e.id+':turfxy');
            }
          });
          return {n:E.length, areas:Object.keys(A), bad:bad, kinds:E.reduce(function(o,e){o[e.kind]=(o[e.kind]|0)+1;return o;},{})};
        })()""")
        ok('EVENTS table: one gang, section matches turf coords', table and not table.get('bad') and table.get('n',0)>=20, table)

        # ---- go to town, no gaunt, many forced spawns per territory ----
        at = await go_town(pg, 800, 1800)
        ok('in Ch2 town', at and at[0]=='town' and at[3] and at[4], at)
        await pg.wait_for_timeout(400)
        stg = await ev(pg, SNAP)
        ok('no scout-era gaunt mixed thugs on the street', stg and stg.get('gaunt')==0, stg.get('gaunt') if stg else 'no snap')

        reps = int(os.environ.get('REPS', '8'))
        picks = {'H':'H1K1', 'S':'S2K1', 'R':'R1K1', 'P':'P1K1'}
        labels = {'H':'hustlers_chuo', 'S':'suits_gamecenter', 'R':'riders_eaststreet', 'P':'punks_arcade'}
        spawn_ok = {g: 0 for g in picks}
        spawn_fail = []
        mixed = []
        off_turf = []
        for g, eid in picks.items():
            for i in range(reps):
                r = await ev(pg, f"({FORCE})('{eid}')")
                await pg.wait_for_timeout(80)
                snap = await ev(pg, SNAP)
                if not r or not r.get('ok'):
                    spawn_fail.append((eid, i, r))
                    continue
                spawn_ok[g] += 1
                lives = [L for L in (snap.get('live') or []) if L['id']==eid]
                if not lives:
                    spawn_fail.append((eid, i, 'not live'))
                    continue
                L = lives[0]
                letters = set(m['letter'] for m in L['men'] if m.get('letter'))
                if letters != {g} or len(L['men'])<2:
                    mixed.append((eid, i, L['men']))
                # turf: every man inside that gang's quarter
                turf = await ev(pg, f"""(function(){{
                  var L=FFF_C2EV.liveOf('{eid}'); if(!L) return {{ok:0}};
                  var bad=[];
                  (L.men||[]).forEach(function(f,i){{ var s=f&&f.s; if(!s) return; if(!FFF_C2TURF.inQ('{g}',s.x,s.y)) bad.push(i+':' + Math.round(s.x)+','+Math.round(s.y)); }});
                  return {{ok:!bad.length, bad:bad}};
                }})()""")
                if not turf or not turf.get('ok'):
                    off_turf.append((eid, i, turf))
            # screenshot last spawn of this gang
            await ev(pg, f"({FORCE})('{eid}')")
            await pg.wait_for_timeout(500)
            await shot(pg, f'event_{labels[g]}.png')

        ok('many forced spawns succeed in each territory', all(v>=max(1,reps-2) for v in spawn_ok.values()), {'ok':spawn_ok,'fail':spawn_fail[:6]})
        ok('every successful spawn is a single gang', not mixed, mixed[:4])
        ok('every successful spawn stays in that gang\'s turf', not off_turf, off_turf[:4])

        # ---- foreign rival standing in the shot is scrubbed; event stays one gang ----
        mix = await ev(pg, """(function(){
          var E=FFF_C2EV.EV_BY.H1K1;
          try{ FFF_C2EV.clear(); }catch(e){}
          W.ryo.x=E.x; W.ryo.y=E.y+80; place(W.ryo,0); camera(true);
          var c={k:'turfev_dummy', ids:['c2_punk'], at:[E.x+20,E.y+8], tr:0, z:'test'};
          var f=g38tSpawn(c,'c2_punk',0,'turfev_dummy_0',[E.x+20, E.y+8]);
          var before=!!(f&&f.s&&f.s.el);
          var r=FFF_C2EV.force('H1K1');
          var still=(W.dgF||[]).some(function(q){ return q&&q.key==='turfev_dummy_0' && q.s && q.s.el && !q.gone; });
          var L=FFF_C2EV.liveOf('H1K1');
          var letters=(L&&L.men||[]).map(function(m){ return FFF_TURFEV.letOf(m.id); });
          return {before:before, ok:!!(r&&r.ok), still:still, letters:letters, n:(L&&L.men||[]).length};
        })()""")
        ok('rival Punk dummy in a Hustler harass is scrubbed, event stays H',
           mix and mix.get('before') and mix.get('ok') and mix.get('still') is False and set(mix.get('letters') or [])=={'H'},
           mix)

        # ---- after joining Punks, player's crew is not pulled into a rival Hustler event ----
        await ev(pg, """(function(){
          var st=c2S(); st.e.run_fac='arc'; st.e.roam=1; st.e.called=1; st.e.c2lMap=0;
          try{ save(); }catch(e){}
          return st.e.run_fac;
        })()""")
        own = await ev(pg, """(function(){
          var E=FFF_C2EV.EV_BY.H2K1;
          try{ FFF_C2EV.clear(); }catch(e){}
          W.ryo.x=E.x; W.ryo.y=E.y+80; place(W.ryo,0); camera(true);
          var c={k:'turfev_own', ids:['c2_punk'], at:[E.x-16,E.y+6], tr:0, z:'test'};
          var f=g38tSpawn(c,'c2_punk',0,'turfev_own_0',[E.x-16,E.y+6]);
          var r=FFF_C2EV.force('H2K1');
          var still=(W.dgF||[]).some(function(q){ return q && (q.key==='turfev_own_0' || (q.crew==='turfev_own')) && q.s && q.s.el && !q.gone; });
          var L=FFF_C2EV.liveOf('H2K1');
          var letters=(L&&L.men||[]).map(function(m){ return FFF_TURFEV.letOf(m.id); });
          var ids=(L&&L.men||[]).map(function(m){ return m.id; });
          return {ok:!!(r&&r.ok), still:still, letters:letters, ids:ids, spawned:!!f};
        })()""")
        ok('player Punk crew is not left in a rival Hustler event',
           own and own.get('ok') and own.get('still') is False and set(own.get('letters') or [])=={'H'}
           and not any(x and 'punk' in str(x) for x in (own.get('ids') or [])),
           own)

        # ---- speaker / portrait matches the Hustler gang, not a Punk ----
        talk = await ev(pg, """(function(){
          try{ FFF_C2EV.clear(); }catch(e){}
          var r=FFF_C2EV.force('H1K1');
          var t=FFF_C2EV.talk('H1K1');
          var dlg=document.getElementById('wdlg');
          var name=(dlg&&dlg.querySelector('.snm'))?(dlg.querySelector('.snm').textContent||''):'';
          var html=dlg?dlg.innerHTML.slice(0,400):'';
          var figHint='';
          try{
            var evs=window.__evlog||[];
          }catch(e){}
          var last=null;
          return {force:!!(r&&r.ok), talk:!!(t&&t.ok), name:name, html:html, talking:FFF_C2EV_IN.st().talking,
                  nm:FFF_TURFEV.nameOf('c2_hustler'), fig:FFF_TURFEV.figOf('c2_hustler'),
                  punkFig:FFF_TURFEV.figOf('c2_punk')};
        })()""")
        name = (talk or {}).get('name') or ''
        html = (talk or {}).get('html') or ''
        ok('Hustler harass speaker is a Hustler, not a Sukajan/Punk',
           talk and talk.get('talk') and ('Hustler' in name or 'Hustler' in html)
           and 'Punk' not in name and 'Yankii' not in name and 'Sukajan' not in name,
           talk)
        ok('Hustler portrait key is not a Punk fig',
           talk and talk.get('fig') and 'punk' not in str(talk.get('fig')).lower()
           and talk.get('fig') != talk.get('punkFig'),
           talk)

        await ev(pg, HUSH)
        await ev(pg, "try{FFF_C2EV.clear();FFF_C2EV.auto(0);}catch(e){}1")

        # ---- takeover: won west street clears / rejects events there ----
        # place an event in the west zone (X2) with ignoreClear first, then mark won
        pre = await ev(pg, """(function(){
          var st=c2S(); st.e.run_fac=''; st.e.c2lMap=0; st.e.called=0; st.e.roam=0; st.q=st.q||{}; st.q.cq2_nq_west=0;
          try{ save(); }catch(e){}
          try{ FFF_C2EV.clear(); }catch(e){}
          var at=[1790, 2225];
          W.ryo.x=at[0]; W.ryo.y=at[1]+80; place(W.ryo,0); camera(true);
          var E=FFF_C2EV.EV_BY.H3K1, def={}; for(var k in E) def[k]=E[k];
          def.x=at[0]; def.y=at[1];
          var r=FFF_C2EV_IN.spawnEvent(def,{force:1,ignoreMax:1,ignoreRegion:1,ignoreCd:1,ignoreDown:1,ignoreClear:1,at:at,ignoreEx:1});
          return {ok:!!(r&&r.ok), why:r&&r.why, blocked:FFF_TURFEV.eventBlockedAt(at[0],at[1]), live:FFF_C2EV.live(), at:at};
        })()""")
        ok('can place a stand-in event in the west street before it is taken', pre and pre.get('ok') and pre.get('blocked') is False, pre)

        post = await ev(pg, """(function(){
          var st=c2S(); st.q.cq2_nq_west=9; try{ save(); }catch(e){}
          try{ FFF_TURFEV.syncWonEx(); FFF_TURFEV.dropBlockedLive('test'); }catch(e){}
          var at=[1790, 2225];
          var blocked=FFF_TURFEV.eventBlockedAt(at[0],at[1]);
          var live=FFF_C2EV.live();
          var E=FFF_C2EV.EV_BY.H3K1, def={}; for(var k in E) def[k]=E[k];
          def.x=at[0]; def.y=at[1];
          var r=FFF_C2EV_IN.spawnEvent(def,{force:1,ignoreMax:1,ignoreRegion:1,ignoreCd:1,ignoreDown:1,at:at});
          return {blocked:blocked, live:live, respawn:!!(r&&r.ok), why:r&&r.why};
        })()""")
        ok('after west street is taken, the event is cleared and will not respawn',
           post and post.get('blocked') is True and post.get('live')==[] and post.get('respawn') is False,
           post)

        # walk to the won street and screenshot the clear street
        await go_town(pg, 1790, 2225)
        await ev(pg, """(function(){
          var st=c2S(); st.e.run_fac='arc'; st.e.roam=1; st.e.called=1; st.e.c2lMap=1; st.q.cq2_nq_west=9;
          try{ save(); c2Pop(); }catch(e){}
          try{ if(FFF_QS&&FFF_QS.sweep) FFF_QS.sweep(); }catch(e){}
          try{ FFF_TURFEV.syncWonEx(); FFF_TURFEV.dropBlockedLive('shot'); }catch(e){}
          W.ryo.x=1790; W.ryo.y=2225; place(W.ryo,0); camera(true);
          return FFF_C2EV.live();
        })()""")
        await pg.wait_for_timeout(600)
        await shot(pg, 'after_takeover_west.png')
        live_after = await ev(pg, "FFF_C2EV.live()")
        ok('won west street screenshot has no live random events', live_after==[], live_after)

        # Four Corners quest streets blocked once the Punk run is given (GGD-74, no regress)
        blocked_act = await ev(pg, """(function(){
          var st=c2S(); st.e.run_fac='arc'; st.e.c2lMap=1; st.e.called=1; st.e.roam=1;
          try{ if(FFF_QS&&FFF_QS.sweep) FFF_QS.sweep(); }catch(e){}
          var z=FFF_QS.ZONES.map(function(z){ return {id:z.id, blocked:FFF_TURFEV.eventBlockedAt((z.r[0]+z.r[2])/2,(z.r[1]+z.r[3])/2)}; });
          return z;
        })()""")
        ok('GGD-74: all Four Corners quest streets block random events once the Punk run is given',
           blocked_act and all(z.get('blocked') for z in blocked_act), blocked_act)

        ok('no page errors', not errs, errs[:3])

        # ---- perf: 4x walk along Chuo-dori west vs live ----
        perf = None
        if PERF and LIVE.exists():
            perf = await run_perf(p)
        elif PERF:
            print('SKIP perf: live index missing', LIVE, flush=True)

        await pg.close(); await ctx.close(); await b.close()

    failed = [r for r in RES if not r[0]]
    print('---', file=sys.stderr)
    print(f'{len(RES)-len(failed)}/{len(RES)} passed', flush=True)
    if failed:
        for r in failed:
            print('FAIL', r[1], r[2], flush=True)
    (OUT / 'test_results.json').write_text(json.dumps({
        'passed': len(RES)-len(failed), 'total': len(RES),
        'results': [{'ok':a,'name':b,'extra':c} for a,b,c in RES],
        'perf': perf
    }, indent=2))
    return 0 if not failed else 1

SAMP = "()=>{window.__ft=[];var l=performance.now();window.__run=true;(function f(t){if(!window.__run)return;window.__ft.push(t-l);l=t;requestAnimationFrame(f)})(l);}"

def stats(ft):
    ft = ft[2:]
    if not ft:
        return {}
    tot = sum(ft); s = sorted(ft, reverse=True); n = max(1, len(ft)//100)
    return dict(fps=round(1000*len(ft)/tot, 1), low1=round(1000/(sum(s[:n])/n), 1),
                over33=sum(1 for x in ft if x > 33.4), frames=len(ft))

async def metrics(cdp):
    m = await cdp.send('Performance.getMetrics')
    return {x['name']: x['value'] for x in m['metrics']}

async def window(pg, cdp, secs):
    await pg.evaluate(SAMP)
    m0 = await metrics(cdp)
    await pg.wait_for_timeout(int(secs * 1000))
    m1 = await metrics(cdp)
    await pg.evaluate("window.__run=false")
    ft = await pg.evaluate("window.__ft")
    wall = m1['Timestamp'] - m0['Timestamp']
    r = stats(ft)
    r['cpu_busy_pct'] = round(100 * (m1['TaskDuration'] - m0['TaskDuration']) / wall, 1)
    r['heap_mb'] = round(m1['JSHeapUsedSize'] / 1e6, 1)
    return r

async def boot_live_or_new(p, index, html_override=None):
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
    pg = await ctx.new_page()
    if html_override is not None:
        async def rt(route): await route.fulfill(body=html_override, content_type='text/html')
        await pg.route('**/index.html', rt)
    await pg.goto(f'http://127.0.0.1:{PORT}/index.html')
    # For live, serve from its own directory — we only use this helper for the NEW build
    # (html_override). Live is opened via a second server below.
    return b, pg, ctx

async def walk_measure(p, index_path, label, port, html=None):
    index_path = Path(index_path)
    raw = index_path.read_text(encoding='utf-8')
    needle = 'root.WORLD_API = {'
    if needle in raw:
        raw = raw.replace(needle, 'root.__ev=function(s){return eval(s)};' + needle, 1)
    else:
        n2 = 'var W = { guards: [], paused: false'
        if n2 not in raw:
            raise RuntimeError('no hook in ' + str(index_path))
        raw = raw.replace(n2, 'root.__ev=function(s){return eval(s)};' + n2, 1)
    b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, device_scale_factor=float(os.environ.get('PERF_DSF', '1')))  # sun1-int: PERF_DSF=3
    pg = await ctx.new_page()
    async def rt(route):
        await route.fulfill(body=raw, content_type='text/html')
    await pg.route('**/index.html', rt)
    await pg.goto(f'http://127.0.0.1:{port}/index.html', timeout=120000)
    await pg.wait_for_function('()=>!!(window.WORLD_API)', timeout=90000)
    await pg.wait_for_timeout(600)
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(1400)
    await skipall(pg)
    await pg.evaluate("WORLD_API.c2Begin(true)")
    await pg.wait_for_timeout(1200)
    for _ in range(30):
        await skipall(pg, 6)
        ready = await pg.evaluate("()=>!!(window.WORLD_API&&WORLD_API.W&&WORLD_API.W.ryo)&&(typeof window.__ev==='function'?window.__ev('typeof c2S')==='function':typeof c2S==='function')")
        if ready: break
        await pg.wait_for_timeout(300)
    else:
        raise RuntimeError('ch2 did not finish booting for %s' % label)
    await pg.evaluate("""(function(){try{if(typeof phClose==='function')phClose()}catch(e){}try{W.paused=false;W.dlg=false;W.cut=false;W.busy=false;}catch(e){}})()""")
    seed = """(function(){
      try{ SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path='balanced'; SAVE.bond.lock=1; }catch(e){}
      try{ if(typeof STORY!=='undefined' && STORY.ensure) STORY.ensure(SAVE); }catch(e){}
      var st=c2S(); st.e=st.e||{}; st.e.arrive=1; st.e.gymIn=1; st.e.genji=1; st.e.roam=1; st.e.called=1;
      try{ c2QSync(); save(); }catch(e){}
      try{ c2Go('town',[900,1800,0]); c2Pop(); }catch(e){}
      W.ryo.x=400; W.ryo.y=1800; try{place(W.ryo,0);}catch(e){}
      if(W.aoi){ W.aoi.x=350; W.aoi.y=1824; try{place(W.aoi,0);}catch(e){} }
      try{ camera(true); }catch(e){}
      try{ W.paused=false; W.dlg=false; W.cut=false; W.busy=false; }catch(e){}
      return (typeof c2Room==='function'?c2Room():'?')+':' + Math.round(W.ryo.x)+','+Math.round(W.ryo.y);
    })()"""
    seeded = await ev(pg, seed)
    print('seed', label, seeded, flush=True)
    cdp = await ctx.new_cdp_session(pg)
    await cdp.send('Performance.enable')
    try:
        await cdp.send('Emulation.setCPUThrottlingRate', {'rate': THR})
    except Exception:
        pass
    walk = """(function(){
      var x0=400, x1=1500, y=1800, t0=performance.now(), dur=7000;
      (function step(now){
        var u=Math.min(1,(now-t0)/dur);
        W.ryo.x=x0+(x1-x0)*u; W.ryo.y=y; W.ryo.moving=true;
        try{ place(W.ryo,0); camera(true); }catch(e){}
        if(W.aoi){ W.aoi.x=W.ryo.x-50; W.aoi.y=y+24; try{place(W.aoi,0);}catch(e){} }
        if(u<1) requestAnimationFrame(step);
        else W.ryo.moving=false;
      })(t0);
      return 1;
    })()"""
    await ev(pg, walk)
    r = await window(pg, cdp, 7.2)
    r['label'] = label
    r['seed'] = seeded
    await pg.close(); await ctx.close(); await b.close()
    return r


async def run_perf(p):
    # second server for live
    s = socket.socket(); s.bind(('127.0.0.1', 0)); lport = s.getsockname()[1]; s.close()
    serve(lport, str(LIVE.parent))
    html = body()
    runs = {'old': [], 'new': []}
    for i in range(int(os.environ.get('PERF_RUNS', '2'))):
        for lab, path, port, html_ov in (('old', LIVE, lport, None), ('new', INDEX, PORT, html)):
            r = await walk_measure(p, path, lab, port, html_ov)
            runs[lab].append(r)
            print('perf', lab, 'run', i+1, {k: r.get(k) for k in ('fps','low1','cpu_busy_pct','heap_mb')}, flush=True)
    def med(lab, k):
        xs = [r[k] for r in runs[lab] if r.get(k) is not None]
        return round(statistics.median(xs), 1) if xs else None
    summary = {
        'fps_old': med('old','fps'), 'fps_new': med('new','fps'),
        'heat_old': med('old','cpu_busy_pct'), 'heat_new': med('new','cpu_busy_pct'),
        'runs': runs, 'throttle': THR
    }
    if summary['heat_old'] is not None and summary['heat_new'] is not None:
        summary['heat_delta'] = round(summary['heat_new'] - summary['heat_old'], 1)
    print('PERF summary', {k: summary[k] for k in summary if k!='runs'}, flush=True)
    (OUT / 'perf_walk.json').write_text(json.dumps(summary, indent=2))
    # gate: walks 50+, heat at 4x no more than +5 vs live
    if summary['fps_new'] is not None:
        ok('street walk fps at 4x is 50+', summary['fps_new'] >= 50, summary['fps_new'])
    if summary.get('heat_delta') is not None:
        ok('street walk heat at 4x is no more than +5 vs live', summary['heat_delta'] <= 5, summary['heat_delta'])
    return summary

if __name__ == '__main__':
    # inject __ev for ev() on the new build only
    raise SystemExit(asyncio.run(main()))
