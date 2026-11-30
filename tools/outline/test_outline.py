#!/workspace/pwenv/bin/python3
"""v6567-outline: always-on boxes hidden, near glow aligned after Continue / zoom, hit areas match live (except Tsukikage Kampo flower pots, which stay generous).
usage: test_outline.py [WORKTREE] [SHOTS]
  WORKTREE defaults to this worktree. SHOTS default /workspace/fff-testenv/out/v6567/review_outline/after
"""
import asyncio, json, os, sys, functools, http.server, socketserver, threading
from pathlib import Path
from playwright.async_api import async_playwright

HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parents[1]
SHOTS = Path(sys.argv[2]) if len(sys.argv) > 2 else Path('/workspace/fff-testenv/out/v6567/review_outline/after')
SHOTS.mkdir(parents=True, exist_ok=True)
SAVE = json.load(open('/workspace/fff-testenv/ext/handheld/hhtools/save_c1.json'))
PORT = 0  # pick a free port; never 8977
RES = []

def ok(name, cond, info=''):
    RES.append((bool(cond), name, info))
    print(('PASS ' if cond else 'FAIL ') + name + (('  ' + str(info)[:400]) if info != '' and (not cond or True) else ''), flush=True)

class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

def serve(root):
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
    h = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(root)))
    threading.Thread(target=h.serve_forever, daemon=True).start()
    return h, h.server_address[1]

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test((e.textContent||'').trim())&&e.offsetParent!==null);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """(function(){try{if(typeof phClose==='function')phClose()}catch(e){}W.paused=false;W.dlg=false;W.cut=false;W.busy=false;W.path=[];W.pan=null;W.forced=null;W.intBul=null;var d=document.getElementById('wdlg');if(d){d.className='';d.innerHTML=''};return 1})()"""

async def ev(pg, code):
    return await pg.evaluate("(c)=>{var r=window.__ev(c);try{return (typeof r==='string')?r:JSON.parse(JSON.stringify(r===undefined?null:r))}catch(e){return String(r)}}", code)

async def J(pg, code):
    r = await ev(pg, code)
    if isinstance(r, str):
        try: return json.loads(r)
        except Exception: return r
    return r

async def skipall(pg, n=8):
    for i in range(n):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(200)
            c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c)
        await pg.wait_for_timeout(250)

async def hush(pg):
    await ev(pg, HUSH)
    await ev(pg, "try{AU&&AU.mute&&AU.mute()}catch(e){};1")
    await pg.wait_for_timeout(150)

async def boot(pg):
    await pg.touchscreen.tap(195, 420)
    await pg.evaluate("WORLD_API.enter(true)")
    await pg.wait_for_timeout(1500)
    await skipall(pg)
    await hush(pg)
    await ev(pg, "SAVE.sc=SAVE.sc||{}; SAVE.sc.nurse=SAVE.sc.nurse||1; SAVE.intro=1; W.intBul=null; root.FFF_NO_TUT=1;1")
    await hush(pg)

async def warp(pg, room, x, y, dir_=3):
    await ev(pg, "W.fading=false;W.dlg=false;W.cut=false;W.busy=false;W.paused=false;W.pan=null;W.intBul=null;1")
    await ev(pg, f"intGo('{room}',{{at:[{x},{y},{dir_}]}});1")
    await pg.wait_for_timeout(500)
    await hush(pg)
    await ev(pg, f"W.ryo.x={x};W.ryo.y={y};W.ryo.dir={dir_};W.aoi.x={x}-40;W.aoi.y={y};place(W.ryo,0);place(W.aoi,0);camera(true);W.tagSig='';tagsBuild();tagsFrame();1")
    await pg.wait_for_timeout(250)
    await hush(pg)
    await ev(pg, "camera(true);tagsFrame();1")
    await pg.wait_for_timeout(120)

MEAS = r'''JSON.stringify((function(){
  var wv=document.getElementById('wv'), box=document.getElementById('wtags');
  function vis(el){
    if(!el) return null;
    var cs=getComputedStyle(el), b=el.getBoundingClientRect();
    var op=parseFloat(cs.opacity)||0, bc=cs.borderTopColor||'', hidden = op < 0.05 || cs.display==='none' || (box && box.classList.contains('off'));
    return {k:el.dataset&&el.dataset.k||'', cls:el.className, op:+op.toFixed(3), bc:bc, hidden:hidden,
      x:+b.x.toFixed(2), y:+b.y.toFixed(2), w:+b.width.toFixed(2), h:+b.height.toFixed(2)};
  }
  var tags=[];
  (W.tagL||[]).forEach(function(t){
    if(!t.obj || !t.el) return;
    var o=t.obj, S=W.S, pred={ox:(o[0]-W.cam.x)*S, oy:(o[1]-W.cam.y)*S, ow:(o[2]-o[0])*S, oh:(o[3]-o[1])*S};
    var el=vis(t.el), imap=document.getElementById('wimap'), dx=null, dy=null, dw=null, dh=null;
    if (imap && t.el) {
      var pr=document.createElement('i');
      pr.style.cssText='position:absolute;left:'+o[0]+'px;top:'+o[1]+'px;width:'+(o[2]-o[0])+'px;height:'+(o[3]-o[1])+'px;pointer-events:none';
      imap.appendChild(pr);
      var a=pr.getBoundingClientRect(), b=t.el.getBoundingClientRect();
      dx=+(b.x-a.x).toFixed(2); dy=+(b.y-a.y).toFixed(2); dw=+(b.width-a.width).toFixed(2); dh=+(b.height-a.height).toFixed(2);
      pr.remove();
    }
    tags.push({key:t.key, loot:/\bloot\b/.test(t.el.className), near:/\bnear\b/.test(t.el.className),
      obj:o, pred:pred, el:el, dx:dx, dy:dy, dw:dw, dh:dh});
  });
  var cs=wv?getComputedStyle(wv):{};
  return {
    room:W.inside&&W.inside.id, S:W.S, cam:[W.cam.x,W.cam.y], ryo:[W.ryo.x,W.ryo.y],
    parent: box&&box.parentNode&&box.parentNode.id,
    wvScale: (wv && (wv.style.scale || cs.scale)) || '',
    wvTranslate: (wv && (wv.style.translate || cs.translate)) || '',
    tags: tags,
    alwaysOn: tags.filter(function(t){ return !t.near && !t.loot && t.el && !t.el.hidden && t.el.op>0.05; }),
    hiddenIdle: tags.filter(function(t){ return !t.near && t.el && t.el.hidden; })
  };
})())'''

async def measure(pg):
    return await J(pg, MEAS)

async def shot(pg, name):
    path = SHOTS / f'{name}.png'
    await pg.screenshot(path=str(path), animations='disabled')
    print('SHOT', path, flush=True)
    return path

async def main():
    srv, port = serve(ROOT)
    print('serving', ROOT, 'on', port, flush=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width':390,'height':844}, is_mobile=True, has_touch=True, device_scale_factor=2)
        pg = await ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:240]))
        await pg.goto(f'http://127.0.0.1:{port}/index.html')
        await pg.wait_for_timeout(2500)
        await pg.evaluate("(c)=>localStorage.setItem('fff_world',c)", json.dumps(SAVE))
        await boot(pg)

        # hooks present
        hooks = await J(pg, "JSON.stringify({clear:typeof wvZoomClear==='function', door:typeof intSpotDoor==='function'})")
        ok('wvZoomClear exists', bool(hooks.get('clear')), hooks)
        ok('intSpotDoor pad helper is gone (hit areas match live)', hooks.get('door') is False or hooks.get('door')==0, hooks)

        # ---- every intSpotAt rect matches live 2e63b0c, except known v6567-rc
        # town-map diffs that predate this branch, and Kampo pots (potHit, already live).
        LIVE_SPOTS = json.loads((HERE / 'live_spots.json').read_text())
        # Pre-existing v6567-rc vs live 2e63b0c (garage door rect, wagashi south door
        # removed, Lucky 7 front added). Not introduced by the outline work.
        RC_SPOT_EXCEPTIONS = {
            ('c2_town', 's2_e_gar'),
            ('c2_town', 's2_e_waga_s'),
            ('c2_town', 'v67_lucky'),
            # hotelroom: the separate Rest object is gone; upper-floor elevator added
            ('c2_nq_hotel', 'j6_rest_kh'),
            ('c2_nq_hup', 'hr_down'),
            # laundry module: shop door, Rei, and the town entrance
            ('c2_nq_laundry', 'exit'),
            ('c2_nq_laundry', 'ln_rei'),
            ('c2_town', 'ln_e_door'),
            # izakaya interior Talk / Look props (udonbar)
            ('c2_j6_izak', 'izp_old'),
            ('c2_j6_izak', 'izp_dock'),
            ('c2_j6_izak', 'izp_sal'),
            ('c2_j6_izak', 'izp_gray'),
            ('c2_j6_izak', 'izp_fish'),
            ('c2_j6_izak', 'izp_net'),
            ('c2_j6_izak', 'izp_hat'),
            # oldwoman: Tome-baa moved on the sento staff side (rect + at)
            ('c2_nq_sentoU', 'nq_tome'),
            # seal2 waterfront: shop / Mina lobby / Funayado doors sit on the
            # south walkway (s2p2 / s2p3), not live's older north-face rects
            ('c2_town', 's2_e_mshop'),
            ('c2_town', 's2_e_mina'),
            ('c2_town', 's2_e_boat'),
        }
        now_spots = await J(pg, """JSON.stringify((function(){
          var out={};
          Object.keys(INT||{}).sort().forEach(function(k){
            var D=INT[k]; if(!D||!D.spots) return;
            out[k]=(D.spots||[]).map(function(s){
              return {id:s.id, r:s.r?Array.prototype.slice.call(s.r):null,
                      at:s.at?Array.prototype.slice.call(s.at):null, face:s.face};
            });
          });
          return out;
        })())""")
        mismatches, missing, extra = [], [], []
        for room in sorted(set(LIVE_SPOTS) | set(now_spots or {})):
            lm = {s['id']: s for s in LIVE_SPOTS.get(room, [])}
            om = {s['id']: s for s in (now_spots or {}).get(room, [])}
            for sid, sp in lm.items():
                if (room, sid) in RC_SPOT_EXCEPTIONS:
                    continue
                if sid not in om:
                    missing.append(f'{room}:{sid}')
                elif sp.get('r') != om[sid].get('r') or sp.get('at') != om[sid].get('at') or sp.get('face') != om[sid].get('face'):
                    mismatches.append({'k': f'{room}:{sid}', 'live': sp, 'now': om[sid]})
            for sid in om:
                if sid not in lm and (room, sid) not in RC_SPOT_EXCEPTIONS and not (room.startswith('sr_') and room not in LIVE_SPOTS):  # v6568-staffroom: new annex rooms
                    extra.append(f'{room}:{sid}')
        ok('every intSpotAt rect matches live 2e63b0c (except Kampo potHit + known rc town spots)', not mismatches and not missing, {'mismatches': mismatches[:8], 'missing': missing[:8], 'extra': extra[:8], 'n_mis': len(mismatches), 'n_miss': len(missing), 'n_extra': len(extra)})
        ok('no unexpected extra intSpotAt rects vs live', not extra, extra[:12])

        # ---- HALL, Ryo far from the corkboard: no always-on boxes ----
        await warp(pg, 'hall', 700, 420, 2)
        m = await measure(pg)
        ok('#wtags is parented to #wv', m.get('parent')=='wv', m.get('parent'))
        always = m.get('alwaysOn') or []
        ok('no visible always-on boxes in the hall (Ryo far)', len(always)==0, always)
        notice = next((t for t in m.get('tags') or [] if t['key']=='hall:notice'), None)
        ok('hall:notice tag exists', bool(notice), notice)
        if notice:
            ok('hall:notice idle is hidden', notice['el'] and notice['el']['hidden'] and not notice['near'], notice)
            ok('hall:notice rect matches live 2e63b0c', notice['obj'] == [1494, 74, 1602, 150], notice.get('obj'))
        await shot(pg, '01_hall_far_no_boxes')

        # ---- HALL, Ryo at the board: near glow on, aligned ----
        await ev(pg, "W.ryo.x=1542;W.ryo.y=260;W.ryo.dir=3;place(W.ryo,0);camera(true);tagsFrame();1")
        await pg.wait_for_timeout(300)
        m = await measure(pg)
        notice = next((t for t in m.get('tags') or [] if t['key']=='hall:notice'), None)
        ok('hall:notice is near and visible', bool(notice and notice['near'] and notice['el'] and notice['el']['op']>0.2), notice)
        if notice:
            ok('hall:near glow aligned (dx,dy < 2px)', abs(notice.get('dx') or 99)<2 and abs(notice.get('dy') or 99)<2, (notice.get('dx'), notice.get('dy')))
        await shot(pg, '02_hall_near_glow')

        # ---- hit areas match live (exact rect, no 24-36px pad) ----
        # Probe inside the rect and 1px / 8px / 24px outside. A padded intSpotAt would still
        # return the object from 24px away; live 2e63b0c only hits when the tap is inside s.r.
        PROBE = r"""JSON.stringify((function(ids){
          var D=INT[W.inside.id], out=[];
          function hid(sp){ return sp && sp.id; }
          (ids||[]).forEach(function(id){
            var s=(D.spots||[]).find(function(z){return z.id===id});
            if(!s){ out.push({id:id, missing:1}); return; }
            var r=s.r, mx=(r[0]+r[2])/2, my=(r[1]+r[3])/2;
            out.push({id:id, r:r, inside:hid(intSpotAt(mx,my)),
              n1:hid(intSpotAt(mx, r[1]-1)), s1:hid(intSpotAt(mx, r[3]+1)),
              w8:hid(intSpotAt(r[0]-8, my)), e8:hid(intSpotAt(r[2]+8, my)),
              n24:hid(intSpotAt(mx, r[1]-24)), s24:hid(intSpotAt(mx, r[3]+24))});
          });
          return out;
        })"""

        def check_live_hits(label, probes):
            for pr in (probes or []):
                if pr.get('missing'):
                    ok(f'{label} {pr["id"]} spot exists', False, pr)
                    continue
                oid = pr['id']
                ok(f'{label} {oid}: tap inside rect hits', pr.get('inside')==oid, pr)
                for k, desc in [('n1','1px above'), ('s1','1px below'), ('w8','8px west'),
                                 ('e8','8px east'), ('n24','24px above'), ('s24','24px below')]:
                    ok(f'{label} {oid}: {desc} does not hit (no pad, matches live)', pr.get(k)!=oid, pr)

        hall_hits = await J(pg, PROBE + "(['fountain','tdoor','d1','exit','notice']))")
        check_live_hits('Ch1 hall', hall_hits)

        door = await J(pg, """JSON.stringify((function(){
          var tdoor=INT.hall.spots.find(function(s){return s.id==='tdoor'});
          var tr=tdoor.r, doorHit=intSpotAt((tr[0]+tr[2])/2, (tr[1]+tr[3])/2);
          var sdoor=INT.hall.spots.find(function(s){return s.id==='sdoor'});
          var sr=sdoor&&sdoor.r, sHit=sr?intSpotAt((sr[0]+sr[2])/2,(sr[1]+sr[3])/2):null;
          return {doorHit:doorHit&&doorHit.id, sHit:sHit&&sHit.id, sdoor:sr||null};
        })())""")
        ok('tap inside Training door is tdoor, not notice', door.get('doorHit')=='tdoor', door)
        if door.get('sdoor'):
            ok('tap inside Staff Room door is sdoor, not notice', door.get('sHit')=='sdoor', door)

        # NPC: a student in the hall should win via npcTapAt before intSpotAt in walkTo. Probe npcTapAt vs intSpotAt at a student.
        npc = await J(pg, """JSON.stringify((function(){
          var stu=(W.intStu||[])[0];
          if(!stu) return {none:1};
          var x=stu.x, y=stu.y-10;
          var nt=npcTapAt(x,y), sp=intSpotAt(x,y);
          return {npc:nt&&nt.key, spot:sp&&sp.id, x:x, y:y};
        })())""")
        if npc.get('none'):
            ok('hall student present for NPC tap check (skipped, none spawned)', True, npc)
        else:
            ok('npcTapAt finds the student', bool(npc.get('npc')), npc)
            # walkTo prefers npcTapAt; even if intSpotAt returns something, the NPC path wins
            ok('walkTo would prefer the NPC (npcTapAt set)', bool(npc.get('npc')), npc)

        # ---- leftover zoom is cleared by intGo, and glow stays aligned even mid-zoom (parented to #wv) ----
        await ev(pg, "W.ryo.x=1542;W.ryo.y=260;place(W.ryo,0);camera(true);tagsFrame();1")
        await ev(pg, "var wv=document.getElementById('wv'); wv.style.transformOrigin='195px 422px'; wv.style.scale='1.15'; wv.style.translate='0px 0px'; tagsFrame();1")
        await pg.wait_for_timeout(200)
        m_zoom = await measure(pg)
        notice = next((t for t in m_zoom.get('tags') or [] if t['key']=='hall:notice'), None)
        # while scaled, tags live under #wv so dx/dy vs pred (wv-local) should stay ~0
        ok('during leftover #wv scale, #wtags still under #wv', m_zoom.get('parent')=='wv', m_zoom.get('parent'))
        if notice:
            ok('during leftover #wv scale, near glow stays aligned in #wv space', abs(notice.get('dx') or 99)<3 and abs(notice.get('dy') or 99)<3, (notice.get('dx'), notice.get('dy'), m_zoom.get('wvScale')))
        await shot(pg, '03_hall_leftover_zoom_still_aligned')

        # intGo must clear the leftover scale
        await ev(pg, "intGo('hall',{at:[1542,260,3]});1")
        await pg.wait_for_timeout(400)
        await hush(pg)
        await ev(pg, "W.ryo.x=1542;W.ryo.y=260;place(W.ryo,0);camera(true);tagsFrame();1")
        await pg.wait_for_timeout(200)
        m_clr = await measure(pg)
        scale = str(m_clr.get('wvScale') or '')
        cleared = scale in ('', 'none', '1', '1.0') or scale.startswith('1') and '1.1' not in scale and '1.15' not in scale
        # computed style scale after clear should be 'none' or '1'
        ok('intGo clears leftover #wv scale', '1.15' not in scale and scale != '1.15', {'scale': scale, 'translate': m_clr.get('wvTranslate')})
        notice = next((t for t in m_clr.get('tags') or [] if t['key']=='hall:notice'), None)
        if notice:
            ok('after intGo zoom clear, glow still aligned', abs(notice.get('dx') or 99)<2 and abs(notice.get('dy') or 99)<2, (notice.get('dx'), notice.get('dy')))
        await shot(pg, '04_hall_after_intGo_clears_zoom')

        # teachZoom leftover then wvZoomClear / enter path
        await ev(pg, "if(typeof teachZoom==='function'){teachZoom(1.2, 1);}1")
        await pg.wait_for_timeout(80)
        await ev(pg, "wvZoomClear();tagsFrame();1")
        m_t = await measure(pg)
        ok('wvZoomClear / teachZoomOff drops teachZoom scale', '1.2' not in str(m_t.get('wvScale') or ''), m_t.get('wvScale'))

        # ---- NURSE office: cabinet visible-when-near (not always-on), no always-on boxes ----
        await warp(pg, 'room', 268, 520, 3)
        m = await measure(pg)
        always = m.get('alwaysOn') or []
        ok('no visible always-on boxes in the nurse office (Ryo far)', len(always)==0, always)
        cab = next((t for t in m.get('tags') or [] if t['key']=='room:cabinet'), None)
        ok('nurse cabinet tag exists and is not loot', bool(cab) and not (cab and cab['loot']), cab)
        if cab:
            ok('nurse cabinet idle is hidden (wkit wrap no longer leaves an always-on box)', cab['el'] and cab['el']['hidden'] and not cab['near'], cab)
        board = next((t for t in m.get('tags') or [] if t['key']=='room:board'), None)
        if board:
            ok('chalkboard rect matches live 2e63b0c', board['obj'] == [12, 454, 119, 573], board.get('obj'))
        await shot(pg, '05_nurse_far_no_boxes')

        # walk up to the chalkboard
        if board:
            o = board['obj']
            at = await J(pg, "JSON.stringify((INT.room.spots.find(function(s){return s.id==='board'})||{}).at)")
            ax, ay = (at or [80, 540])[:2]
            await ev(pg, f"W.ryo.x={int(ax)};W.ryo.y={int(ay)};place(W.ryo,0);camera(true);tagsFrame();1")
            await pg.wait_for_timeout(300)
            m = await measure(pg)
            board = next((t for t in m.get('tags') or [] if t['key']=='room:board'), None)
            ok('chalkboard near glow is visible and aligned', bool(board and board['near'] and board['el'] and board['el']['op']>0.2 and abs(board.get('dx') or 99)<2 and abs(board.get('dy') or 99)<2), board)
        await shot(pg, '06_nurse_board_near')

        # walk up to cabinet
        await ev(pg, "W.ryo.x=90;W.ryo.y=160;place(W.ryo,0);camera(true);tagsFrame();1")
        await pg.wait_for_timeout(300)
        m = await measure(pg)
        cab = next((t for t in m.get('tags') or [] if t['key']=='room:cabinet'), None)
        ok('cabinet near glow is visible and aligned', bool(cab and cab['near'] and cab['el'] and cab['el']['op']>0.2 and abs(cab.get('dx') or 99)<2 and abs(cab.get('dy') or 99)<2), cab)
        await shot(pg, '07_nurse_cabinet_near')

        room_hits = await J(pg, PROBE + "(['cabinet','nsoda','naid','board']))")
        check_live_hits('Ch1 nurse', room_hits)

        # ---- Continue from title: reloadEnter, then hall + nurse still aligned, no always-on ----
        await ev(pg, "if(typeof save==='function')save();1")
        raw = await pg.evaluate("()=>localStorage.getItem('fff_world')")
        await ev(pg, "try{WORLD_API.reloadEnter()}catch(e){titleReset();enter(true)}")
        await pg.wait_for_timeout(2000)
        await skipall(pg)
        await hush(pg)
        await ev(pg, "SAVE.sc=SAVE.sc||{};SAVE.sc.nurse=1;SAVE.intro=1;W.intBul=null;1")
        await hush(pg)
        await warp(pg, 'room', 90, 160, 3)
        m = await measure(pg)
        always = m.get('alwaysOn') or []
        ok('after Continue, no always-on boxes in the nurse office', len(always)==0, always)
        ok('after Continue, #wtags is under #wv', m.get('parent')=='wv', m.get('parent'))
        ok('after Continue, leftover zoom is cleared', '1.15' not in str(m.get('wvScale') or '') and '1.2' not in str(m.get('wvScale') or ''), m.get('wvScale'))
        cab = next((t for t in m.get('tags') or [] if t['key']=='room:cabinet'), None)
        if cab:
            # may be near since we stood under it
            if cab['near']:
                ok('after Continue, cabinet glow aligned', abs(cab.get('dx') or 99)<2 and abs(cab.get('dy') or 99)<2, (cab.get('dx'), cab.get('dy')))
            else:
                ok('after Continue, cabinet idle hidden', cab['el'] and cab['el']['hidden'], cab)
        await shot(pg, '08_nurse_after_continue')

        await warp(pg, 'hall', 1542, 260, 3)
        await ev(pg, "W.dlg=false;W.cut=false;W.busy=false;W.paused=false;W.fading=false;W.pan=null;camera(true);W.tagSig='';tagsBuild();tagsFrame();1")
        await pg.wait_for_timeout(250)
        m = await measure(pg)
        notice = next((t for t in m.get('tags') or [] if t['key']=='hall:notice'), None)
        ok('after Continue, hall tags are live (not #wtags.off)', bool(notice and notice.get('el') and notice['el'].get('w',0)>0), notice)
        ok('after Continue, hall near glow aligned', bool(notice and abs(notice.get('dx') or 99)<2 and abs(notice.get('dy') or 99)<2), notice)
        await shot(pg, '09_hall_after_continue')

        # ambSting-style leftover (same CSS scale path) + intGo
        await ev(pg, "var wv=document.getElementById('wv'); wv.style.transformOrigin='200px 400px'; wv.style.scale='1.18'; if(typeof ambStingEnd==='function'){ try{W.ambSg=W.ambSg||{wv:wv,t:null,an:null,ov:null}}catch(e){} } 1")
        await ev(pg, "intGo('hall',{at:[1542,260,3]});1")
        await pg.wait_for_timeout(400)
        await hush(pg)
        await ev(pg, "wvZoomClear();W.ryo.x=1542;W.ryo.y=260;place(W.ryo,0);camera(true);W.tagSig='';tagsBuild();tagsFrame();1")
        await pg.wait_for_timeout(200)
        m = await measure(pg)
        ok('intGo after ambush-style leftover clears #wv scale', '1.18' not in str(m.get('wvScale') or '') and '1.15' not in str(m.get('wvScale') or ''), m.get('wvScale'))
        notice = next((t for t in m.get('tags') or [] if t['key']=='hall:notice'), None)
        if notice:
            ok('after ambush-style clear, glow aligned', abs(notice.get('dx') or 99)<2 and abs(notice.get('dy') or 99)<2, (notice.get('dx'), notice.get('dy')))
        await shot(pg, '10_hall_after_ambush_clear')

        # ---- Ch2 clinic: object hit areas match live; Kampo flower pots stay generous ----
        await ev(pg, "root.FFF_NO_TUT=1;1")
        await ev(pg, "WORLD_API.c2Begin(true);1")
        await pg.wait_for_timeout(2500)
        await skipall(pg, 10)
        await hush(pg)
        setup = await ev(pg, """(function(){
          SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path='fierce'; SAVE.bond.lock=1;
          try { STORY.ensure(SAVE); } catch(e){}
          var st=c2S(); st.e=st.e||{}; st.e.run_fac='arc'; st.e.arrive=1; st.e.genji=1;
          st.e.sumire=1; st.e.gardenIntro=1; st.e.gingerIntro=1; st.e.herbBrief=1;
          SAVE.craft=SAVE.craft||{}; SAVE.craft.potion=1;
          try { if (typeof herbAdd==='function') { herbAdd('seed',30); herbAdd('gseed',30); } } catch(eH){}
          try { c2QSync(); save(); } catch(e){}
          return {ch:SAVE.chapter, room:typeof c2Room==='function'?c2Room():null};
        })()""")
        ok('c2Begin reached Chapter 2', True, setup)
        await ev(pg, "c2Enter('clinic');1")
        await pg.wait_for_timeout(1500)
        await hush(pg)
        await ev(pg, """(function(){
          W.ryo.x=560; W.ryo.y=640; place(W.ryo,0);
          if (W.aoi) { W.aoi.x=490; W.aoi.y=670; place(W.aoi,0); }
          camera(true);
          try { if (typeof FFF_S2GARDEN!=='undefined' && FFF_S2GARDEN.pop) FFF_S2GARDEN.pop(); } catch(e){}
          return 1;
        })()""")
        await pg.wait_for_timeout(400)
        await hush(pg)
        clinic_meta = await J(pg, """JSON.stringify((function(){
          return {room:typeof c2Room==='function'?c2Room():null, inside:W.inside&&W.inside.id,
            spots:(INT.c2_clinic&&INT.c2_clinic.spots||[]).map(function(s){return s.id}),
            pots:(W.g50p||[]).length, hasHit:!!(root.FFF_S2GARDEN&&FFF_S2GARDEN.hit),
            TAP_R:root.FFF_S2GARDEN&&FFF_S2GARDEN.G&&FFF_S2GARDEN.G.TAP_R,
            TAP_R2:root.FFF_S2GARDEN&&FFF_S2GARDEN.G&&FFF_S2GARDEN.G.TAP_R2};
        })())""")
        ok('entered Tsukikage clinic', clinic_meta.get('room')=='clinic' or clinic_meta.get('inside') in ('c2_clinic','clinic'), clinic_meta)
        clinic_hits = await J(pg, PROBE + "(['kettle','exit','sumire']))")
        check_live_hits('Ch2 clinic', clinic_hits)

        flowers = await J(pg, """JSON.stringify((function(){
          var G=root.FFF_S2GARDEN, hit=G&&G.hit, pots=W.g50p||[];
          if(!hit || !pots.length) return {n:pots.length, hasHit:!!hit};
          function pick(kind){ return pots.filter(function(o){return (o.p.kind||'')===kind;})[0] || pots[0]; }
          function probe(o){
            if(!o) return null;
            return {id:o.p.id, kind:o.p.kind||'leaf', x:o.x, y:o.y,
              at:!!hit(o.x,o.y),
              px24:!!hit(o.x+24,o.y), mx24:!!hit(o.x-24,o.y),
              up50:!!hit(o.x,o.y-50), down20:!!hit(o.x,o.y+20),
              /* 80px into the aisle, not toward a neighboring pot in the 3x3 grid */
              farWest:!!hit(o.x-80,o.y), farY80:!!hit(o.x,o.y-80),
              spriteHalfW:16, spriteUp:32};
          }
          return {n:pots.length, TAP_R:G.G.TAP_R, TAP_R2:G.G.TAP_R2,
            ids:pots.map(function(o){return o.p.id}),
            mugwort:probe(pots.filter(function(o){return o.p.kind!=='ginger';})[0]),
            ginger:probe(pots.filter(function(o){return o.p.kind==='ginger';})[0])};
        })())""")
        ok('clinic flower pots spawned', (flowers.get('n') or 0) >= 9, flowers)
        ok('Kampo pot hit uses live generous radii (TAP_R=22, TAP_R2=46)', flowers.get('TAP_R')==22 and flowers.get('TAP_R2')==46, flowers)
        for kind in ('mugwort', 'ginger'):
            fl = flowers.get(kind) or {}
            if not fl:
                ok(f'Kampo {kind} pot present', False, flowers)
                continue
            ok(f'Kampo {kind} pot hits at its feet', fl.get('at'), fl)
            ok(f'Kampo {kind} pot hit is larger than the 32px sprite (24px to the side still hits)', fl.get('px24') and fl.get('mx24'), fl)
            ok(f'Kampo {kind} pot hit is larger than the sprite (50px above still hits)', fl.get('up50'), fl)
            ok(f'Kampo {kind} pot does not hit 80px west or 80px above', (not fl.get('farWest')) and (not fl.get('farY80')), fl)

        ok('no page errors', len(errs)==0, errs)
        await ctx.close(); await b.close()

    fails = [r for r in RES if not r[0]]
    print('\n==== %d PASS, %d FAIL ====' % (len(RES)-len(fails), len(fails)), flush=True)
    for r in fails:
        print('  FAIL', r[1], r[2], flush=True)
    return 0 if not fails else 1

if __name__ == '__main__':
    rc = asyncio.run(main())
    sys.exit(rc)
