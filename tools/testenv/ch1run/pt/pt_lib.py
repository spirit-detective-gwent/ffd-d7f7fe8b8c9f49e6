"""sun1-int playthrough helpers (Ch1 start -> Neon Game Center). Built on tools/testenv/hhtools (h.py, srv.py) and tools/ngpgouki/lib.py taps."""
import asyncio, json, os, sys, time
_TE = __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))  # tools/testenv
sys.path.insert(0, _TE + '/ch1run'); import speed  # PT_SPEED (harness-only time scale)
from pathlib import Path
sys.path.insert(0, _TE + '/hhtools')
from h import ev, skipall, newpage, HUSH, boot as hboot
from srv import serve
HERE = Path(__file__).resolve().parent
sys.path.insert(0, _TE + '/ch1run/pt')
import lib as GK  # TAPS, END, INB, CH1, ...
OUT = Path(os.environ.get('PT_OUT', '/workspace/sun1/shots/int/playthrough'))
LOG = []
def log(*a):
    s = ' '.join(str(x) for x in a); LOG.append(s); print(s, flush=True)
FIND = []
def finding(kind, step, msg, shot=None):
    FIND.append({'kind': kind, 'step': step, 'msg': msg, 'shot': shot}); log('FINDING', kind, step, msg, shot or '')
async def J(pg, c):
    r = await ev(pg, c)
    try: return json.loads(r) if isinstance(r, str) and r[:1] in '[{' else r
    except Exception: return r
SN = [0]
async def shot(pg, name, hush=False):
    if hush: await ev(pg, HUSH); await pg.wait_for_timeout(150)
    SN[0] += 1; p = OUT / ('%03d_%s.png' % (SN[0], name)); await pg.screenshot(path=str(p)); log('shot', p.name); return p.name
# world health: dialog / cut / busy locks, camera on Ryo, overlays
HEALTH = """JSON.stringify((function(){var d=document.getElementById('wdlg'),r=W.ryo||{};var cam=null;
 try{var cv=document.getElementById('wcv')||document.querySelector('#world canvas');}catch(e){}
 var o={on:!!W.on,dlg:!!W.dlg,cut:!!W.cut,busy:!!W.busy,paused:!!W.paused,dlgOn:!!(d&&/\\bon\\b/.test(d.className)),room:W.inside&&W.inside.id,ch:SAVE.chapter|0,
  ryo:[Math.round(r.x||0),Math.round(r.y||0)],rs:W.cam&&W.S?[Math.round((r.x-W.cam.x)*W.S),Math.round((r.y-W.cam.y)*W.S)]:null,vw:W.vw|0,vh:W.vh|0,
  game:document.getElementById('game')&&document.getElementById('game').classList.contains('on'),res:!!document.querySelector('#result.on'),
  hh:!!document.getElementById('j6hh'),chap:!!document.getElementById('wchap'),c2:typeof c2On==='function'?!!c2On():false};
 return o})())"""
async def health(pg): return await J(pg, HEALTH)
MENUX = r"""()=>{ var o=document.getElementById('wpause'); if(!(o&&o.className)) return null;
  var bs=[...document.querySelectorAll('#uiSheetTop .ui-head .ui-ib, #wpause [data-a=close]')].filter(function(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0});
  if(!bs.length) return 'none'; var q=bs[bs.length-1].getBoundingClientRect(); return [q.x+q.width/2,q.y+q.height/2] }"""
async def close_menu(pg):
    """a tip's Equip/Map button opened the pause menu: close it with a real tap on its X, like a player"""
    c = await pg.evaluate(MENUX)
    if not c: return False
    if c == 'none': await J(pg, "try{phClose()}catch(e){};1"); log(' menuX: no X button found, phClose'); return True
    await pg.touchscreen.tap(c[0], c[1]); return True
async def tap_through(pg, n=200, stop=None, fights='win', name=None, maxb=12):
    """press whatever the scene offers (ngpgouki TAPS), auto-finish battles (win), until idle or stop js is truthy"""
    idle = 0; nb = 0; taps = []
    for i in range(n):
        if stop and await J(pg, stop): return True, taps
        if await J(pg, GK.INB):
            await pg.wait_for_timeout(1500)
            if name: await shot(pg, '%s_battle%d' % (name, nb + 1))
            r = await pg.evaluate("(w)=>window.__ev('(' + " + json.dumps(GK.END) + " + ')(' + w + ')')", 'true' if fights == 'win' else 'false')
            nb += 1; taps.append('battle:' + str(r)); await pg.wait_for_timeout(1800)
            if nb >= maxb: break
            continue
        if await close_menu(pg): idle = 0; taps.append('menuX'); await pg.wait_for_timeout(400); continue
        c = await pg.evaluate(GK.TAPS)
        if c:
            idle = 0; taps.append(c[2]); await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(330); continue
        idle += 1
        if idle > 8 and not stop: return True, taps
        await pg.wait_for_timeout(300)
    return (not stop), taps
async def settle_check(pg, step, name=None, want_room=None):
    """after a step: no stuck dialog / cutscene lock, Ryo in view"""
    await pg.wait_for_timeout(600); h = await health(pg)
    for _ in range(25):  # a walk-in (e.g. Aya after the art wing) holds W.busy for a few seconds: wait it out before calling it stuck
        if not (h.get('dlgOn') or h.get('cut') or h.get('busy')): break
        await pg.wait_for_timeout(400); h = await health(pg)
    bad = []
    if h.get('dlgOn') or h.get('cut') or h.get('busy'): bad.append('lock ' + json.dumps({k: h[k] for k in ('dlg', 'cut', 'busy', 'dlgOn')}))
    if h.get('game') or h.get('res'): bad.append('battle screen still up')
    rs = h.get('rs'); vw, vh = h.get('vw') or 390, h.get('vh') or 844
    if h.get('on') and rs and not (-10 <= rs[0] <= vw + 10 and -10 <= rs[1] <= vh + 10): bad.append('camera: Ryo off screen at %s (view %dx%d)' % (rs, vw, vh))
    if bad:
        p = await shot(pg, (name or step) + '_STUCK')
        cleared = False
        if h.get('dlgOn') and not h.get('game'):  # can a player get out? real taps on what the scene offers
            for _ in range(20):
                c = await pg.evaluate(GK.TAPS)
                if c: await pg.touchscreen.tap(c[0], c[1])
                await pg.wait_for_timeout(500); h2 = await health(pg)
                if not (h2.get('dlgOn') or h2.get('cut') or h2.get('busy')): cleared = True; break
        if cleared: finding('late dialog (cleared by real taps)', step, '; '.join(bad), p)
        else: finding('softlock?', step, '; '.join(bad), p)
    return h
