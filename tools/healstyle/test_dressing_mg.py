#!/workspace/pwenv/bin/python3
"""v6568-dressing: a stop in the yellow Fine band must score Fine.
The zone sizes and sweep speed stay as they are; scoring must match the
drawn marker (its visual half-width plus 2px edge forgiveness).
usage: test_dressing_mg.py <worktree> [review_dir]"""
import asyncio, sys, json, functools, http.server, socketserver, threading
from pathlib import Path
from playwright.async_api import async_playwright

root = Path(sys.argv[1] if len(sys.argv) > 1 else '.')
REVIEW = Path(sys.argv[2] if len(sys.argv) > 2 else '/workspace/fff-testenv/out/v6568/review_dressing')
REVIEW.mkdir(parents=True, exist_ok=True)

SK = """()=>{var b=[...document.querySelectorAll('button')].filter(e=>/^Skip/.test(e.textContent.trim())&&e.offsetParent);if(!b.length)return null;var r=b[0].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}"""
HUSH = """()=>{try{if(typeof c2AbortTalk==='function')c2AbortTalk()}catch(e){}try{if(typeof scKill==='function')scKill()}catch(e2){}var A=window.WORLD_API,W=A&&A.W;if(W){W.scGen=(W.scGen|0)+1;W.dlg=false;W.cut=false;W.busy=false;}var d=document.getElementById('wdlg');if(d)d.className='';var t=document.getElementById('c2trans');if(t)t.remove();return 1}"""

def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            if self.path.split('?')[0] in ('/', '/index.html'):
                raw = (root / 'index.html').read_bytes(); n = b'var W = { guards: [], paused: false'
                raw = raw.replace(n, b'root.__ev=function(s){return eval(s)};' + n, 1)
                self.send_response(200); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.end_headers(); self.wfile.write(raw); return
            return super().do_GET()
    s = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(root))); s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s

async def ev(pg, c):
    return await pg.evaluate("(c)=>{var r=window.__ev(c);return r===undefined?null:JSON.parse(JSON.stringify(r))}", c)
async def evp(pg, c):
    """eval in the game closure and await a returned Promise."""
    return await pg.evaluate("""async (c) => {
      var r = window.__ev(c);
      if (r && typeof r.then === 'function') r = await r;
      return r === undefined ? null : JSON.parse(JSON.stringify(r));
    }""", c)

async def skipall(pg):
    for i in range(6):
        c = await pg.evaluate(SK)
        if not c:
            await pg.wait_for_timeout(700); c = await pg.evaluate(SK)
            if not c: break
        await pg.touchscreen.tap(*c); await pg.wait_for_timeout(700)

R = []
def ok(name, cond, detail=''):
    R.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ('' if cond else '  ' + json.dumps(detail, default=str)[:500]), flush=True)

SETUP = """
(function(){
  var el = document.getElementById('hsmg'); if (el) el.remove();
  W.dlg = false; W.busy = false;
  SAVE.heal = []; SAVE.herbs = SAVE.herbs || {}; SAVE.herbs.gauze = 99; SAVE.herbs.tape = 99;
  SAVE.craft = {dress:1}; SAVE.sc = SAVE.sc || {}; SAVE.sc.dress = 'learned';
  root.FFF_HS_MG_FAST = 1; root.FFF_HS_MG_FORCE = null;
  return 1;
})()
"""

# Measure the drawn needle vs the drawn yellow band. "under the marker"
# means the 6px needle body overlaps the yellow (no forgiveness here:
# the game may add up to 2px + outline, so a small gap may still be Fine).
TRIAL = """
(function(p){
  var el = document.getElementById('hsmg'); if (el) el.remove();
  W.dlg = false;
  SAVE.heal = []; SAVE.herbs.gauze = 99; SAVE.herbs.tape = 99;
  root.FFF_HS_MG_FAST = 1; root.FFF_HS_MG_FORCE = null;
  root.FFF_HS_MG_FREEZE = p;
  FFF_HS.mini('dress', 1);
  var nd = document.querySelector('#hsmg .nd'), fn = document.querySelector('#hsmg .fn'), ga = document.querySelector('#hsmg .ga');
  var nr = nd.getBoundingClientRect(), fr = fn.getBoundingClientRect(), gr = ga.getBoundingClientRect();
  var mid = nr.left + nr.width / 2;
  var overlap = nr.right > fr.left && nr.left < fr.right;
  var gap = overlap ? 0 : (nr.left >= fr.right ? nr.left - fr.right : fr.left - nr.right);
  document.querySelector('#hsmg .tap').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}));
  var fx = ((document.querySelector('#hsmg .fx') || {}).textContent || '').trim();
  return {
    p: p, fx: fx, fine: fx === 'FINE!',
    overlap: overlap, gap: Math.round(gap * 100) / 100,
    mid: Math.round(mid * 100) / 100,
    nd: [Math.round(nr.left*100)/100, Math.round(nr.right*100)/100, Math.round(nr.width*100)/100],
    fn: [Math.round(fr.left*100)/100, Math.round(fr.right*100)/100],
    gw: Math.round(gr.width * 100) / 100,
    mg: [FFF_HS.mg.ok[0], FFF_HS.mg.ok[1], FFF_HS.mg.fine[0], FFF_HS.mg.fine[1], FFF_HS.mg.sweep]
  };
})
"""

LIVE = """
() => new Promise(function(resolve){
  var el = document.getElementById('hsmg'); if (el) el.remove();
  W.dlg = false;
  SAVE.heal = []; SAVE.herbs.gauze = 99; SAVE.herbs.tape = 99;
  root.FFF_HS_MG_FAST = 1; root.FFF_HS_MG_FORCE = null; root.FFF_HS_MG_FREEZE = null;
  FFF_HS.mini('dress', 1);
  var last = -1, frames = 0, t0 = performance.now();
  function tick(){
    frames++;
    var nd = document.querySelector('#hsmg .nd'), fn = document.querySelector('#hsmg .fn'), ga = document.querySelector('#hsmg .ga');
    if (!nd || !fn || !ga) {
      if (performance.now() - t0 > 4000) return resolve({err:'no gauge'});
      return requestAnimationFrame(tick);
    }
    var nr = nd.getBoundingClientRect(), fr = fn.getBoundingClientRect(), gr = ga.getBoundingClientRect();
    var mid = nr.left + nr.width / 2;
    var p = (mid - gr.left) / gr.width;
    var movingRight = last < 0 ? true : p > last + 0.0001;
    last = p;
    var overlap = nr.right > fr.left && nr.left < fr.right;
    var distRight = fr.right - mid;
    /* just inside the right yellow edge, while sweeping right: the old
       pos(now) clock would already have left the band. */
    if (overlap && movingRight && distRight >= 0 && distRight <= 6) {
      document.querySelector('#hsmg .tap').dispatchEvent(new PointerEvent('pointerdown', {bubbles:true}));
      var fx = ((document.querySelector('#hsmg .fx') || {}).textContent || '').trim();
      return resolve({p: Math.round(p*10000)/10000, fx: fx, fine: fx==='FINE!', distRight: Math.round(distRight*100)/100, frames: frames, overlap: overlap});
    }
    if (performance.now() - t0 > 4000) return resolve({err:'timeout', p:p, frames:frames});
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})
"""

async def main():
    src = (root / 'index.html').read_text(encoding='utf-8')
    ok('source keeps HS_MG zone sizes and sweep',
       'var HS_MG = { ok: [0.22, 0.78], fine: [0.43, 0.57], sweep: 900 };' in src)
    ok('source scores with hsFineHit, not a fresh pos(now)',
       'function hsFineHit()' in src and 'var p = frozen != null ? frozen : pos(performance.now())' not in src)

    s = serve(); url = f'http://127.0.0.1:{s.server_address[1]}/index.html'
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(url); await pg.wait_for_timeout(3500)
        await pg.evaluate("WORLD_API.enter(true)"); await pg.wait_for_timeout(1500)
        await skipall(pg); await pg.evaluate(HUSH)
        await ev(pg, SETUP)

        # one open to read gauge width, then build a position grid
        probe = await ev(pg, TRIAL + "(0.5)")
        ok('runtime HS_MG unchanged', probe and probe['mg'] == [0.22, 0.78, 0.43, 0.57, 900], probe)
        ok('center of yellow is Fine', probe and probe['fine'] and probe['overlap'], probe)
        gw = probe['gw']
        ok('gauge has a real width', gw and gw > 100, gw)

        # positions: every 5% plus 1px/3px just inside and just outside each yellow edge
        ps = [i / 20 for i in range(0, 21)]
        for edge in (0.43, 0.57):
            for dx in (-8, -5, -3, -1, 0, 1, 3, 5, 8):
                ps.append(edge + dx / gw)
        # also: center just outside but needle body overlapping (half-width = 3px)
        ps.append(0.43 - 2 / gw)
        ps.append(0.57 + 2 / gw)
        # unique, clamped
        seen = set(); grid = []
        for x in ps:
            x = max(0, min(1, x))
            k = round(x, 5)
            if k not in seen:
                seen.add(k); grid.append(x)

        rows = []
        for x in grid:
            r = await ev(pg, TRIAL + f"({x:.6f})")
            rows.append(r)
            # dismiss the result card that FAST setTimeout(0) may have opened
            await ev(pg, "(function(){var o=document.getElementById('hsmg');if(o)o.remove();W.dlg=false;return 1})()")

        bad = []
        for r in rows:
            # If the drawn needle body overlaps yellow, it must be Fine.
            if r['overlap'] and not r['fine']:
                bad.append(('overlap-not-fine', r))
            # If the body is more than 4px clear of yellow (outline 2 + pad 2),
            # it must not be Fine.
            if (not r['overlap']) and r['gap'] > 4.05 and r['fine']:
                bad.append(('far-but-fine', r))
        ok('every frozen position: Fine iff the drawn marker is on yellow (4px pad)', not bad, bad[:8] + (['...'] if len(bad)>8 else []))
        ok('sampled %d positions across the bar' % len(rows), len(rows) >= 30, len(rows))

        # explicit just-inside-each-yellow-edge cases (center 1px inside)
        left_in = await ev(pg, TRIAL + f"({0.43 + 1/gw:.6f})")
        await ev(pg, "(function(){var o=document.getElementById('hsmg');if(o)o.remove();W.dlg=false;return 1})()")
        right_in = await ev(pg, TRIAL + f"({0.57 - 1/gw:.6f})")
        await ev(pg, "(function(){var o=document.getElementById('hsmg');if(o)o.remove();W.dlg=false;return 1})()")
        ok('just inside left yellow edge is Fine', left_in['fine'] and left_in['overlap'], left_in)
        ok('just inside right yellow edge is Fine', right_in['fine'] and right_in['overlap'], right_in)

        # center 2px outside: needle (3px half) still overlaps yellow
        left_ov = await ev(pg, TRIAL + f"({0.43 - 2/gw:.6f})")
        await ev(pg, "(function(){var o=document.getElementById('hsmg');if(o)o.remove();W.dlg=false;return 1})()")
        right_ov = await ev(pg, TRIAL + f"({0.57 + 2/gw:.6f})")
        await ev(pg, "(function(){var o=document.getElementById('hsmg');if(o)o.remove();W.dlg=false;return 1})()")
        ok('needle overlapping left yellow edge (center 2px out) is Fine', left_ov['fine'] and left_ov['overlap'], left_ov)
        ok('needle overlapping right yellow edge (center 2px out) is Fine', right_ov['fine'] and right_ov['overlap'], right_ov)

        # screenshots: freeze just inside each edge, shoot before and after the tap (FINE!)
        # Use FAST=0 so FINE! stays up for the after shot.
        async def shot_edge(name, pval):
            await ev(pg, "(function(){var o=document.getElementById('hsmg');if(o)o.remove();W.dlg=false;"
                     "SAVE.heal=[];SAVE.herbs.gauze=99;SAVE.herbs.tape=99;"
                     "root.FFF_HS_MG_FAST=0;root.FFF_HS_MG_FORCE=null;root.FFF_HS_MG_FREEZE=" + f"{pval:.6f}" +
                     ";FFF_HS.mini('dress',1);return 1})()")
            await pg.wait_for_timeout(80)
            await pg.screenshot(path=str(REVIEW / f'{name}_before.png'), full_page=False)
            fx = await ev(pg, "(function(){document.querySelector('#hsmg .tap').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));return ((document.querySelector('#hsmg .fx')||{}).textContent||'').trim()})()")
            await pg.wait_for_timeout(60)
            await pg.screenshot(path=str(REVIEW / f'{name}_after.png'), full_page=False)
            await ev(pg, "(function(){var o=document.getElementById('hsmg');if(o)o.remove();W.dlg=false;root.FFF_HS_MG_FAST=1;return 1})()")
            return fx
        fxL = await shot_edge('yellow_left_edge', 0.43 + 1/gw)
        fxR = await shot_edge('yellow_right_edge', 0.57 - 1/gw)
        ok('left-edge screenshot tap is Fine', fxL == 'FINE!', fxL)
        ok('right-edge screenshot tap is Fine', fxR == 'FINE!', fxR)

        # live sweep: tap when the drawn needle is just inside the exiting yellow edge
        live = await evp(pg, '(' + LIVE + ')()')
        await ev(pg, "(function(){var o=document.getElementById('hsmg');if(o)o.remove();W.dlg=false;return 1})()")
        ok('live sweep: just-inside exiting yellow edge scores Fine', live and live.get('fine') and not live.get('err'), live)

        ok('no page errors', not errs, errs)
        await b.close()
    print('PASS: dressing_mg' if all(R) else 'FAIL: dressing_mg %d/%d' % (sum(R), len(R)))
    sys.exit(0 if all(R) else 1)

asyncio.run(main())
