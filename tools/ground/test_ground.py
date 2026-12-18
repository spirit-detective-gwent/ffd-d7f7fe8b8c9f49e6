#!/workspace/pwenv/bin/python3
"""Rendered battle grounding check (rewritten for CH2-PLAYTEST-FIX #5, Ernest t4477u: the Depot Dock Hand floated on the street's guardrail /
sidewalk line and the old check still passed him because it allowed feet anywhere from 3 px above to 90 px below the floor top).
Every stage x every foe group that fights there is rendered in a real 390x844 battle; the feet = the lowest opaque row of the foe canvas (#eFig).
FAIL when the feet are not on the stage's walkable floor: more than 6 px above the floor line or more than FOOT_DEPTH (12) px into it, or inside a
declared rail / wall / curb band (RAIL). Contact sheets (stage crop with the floor line, the band and the feet) go to tools/ground/out/ for review.
Run: /workspace/pwenv/bin/python3 tools/ground/test_ground.py [index.html]
Geometry is measured in a real 390x844 battle: the lowest opaque row of the foe canvas (#eFig) in screen px.
FLOOR = screen y (390x844) where the stage's floor starts, read off the painting (painted Ch2 rooms: H0 330/1280 * 0.659 = 217; others by eye).
A foot is ok when FLOOR - TOL <= foot <= FLOOR + DEPTH. A stage with no FLOOR entry fails: add it when you add a backdrop.
"""
import asyncio, functools, http.server, os, socketserver, sys, threading, json
from pathlib import Path
from playwright.async_api import async_playwright

HERE = Path(__file__).resolve().parent
INDEX = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else HERE.parent.parent / 'index.html'
PORT = int(os.environ.get('PORT', '8957'))
TOL, DEPTH = 6, 12  # CH2-PLAYTEST-FIX #5: was 3 / 90 (a foot 20 px up on the rail passed)
H = 'c2_hustler'; P = 'c2_punk'; S = 'c2_suit'; B = 'c2_boso'; BD = 'c2_bosoD'; RM = 'c2_rider_mechanic'; RL = 'c2_rider_loader'
# stage -> (floor top, [foe groups that really fight there])
FLOOR = {
  # Ch1 photo rooms (unchanged since v6.5.20; default foot or bt-feet-lo)
  '1': (125, [['bully1']]), 'lib_hall': (135, [['bully1'], ['bully2']]), 'lib_archive': (125, [['mb_lib']]), 'art_studio': (140, [['paint']]),
  'art_stage': (135, [['mb_art'], ['drum']]), 'cafe_line': (150, [['bully3']]), 'cafe_dining': (150, [['mb_cafe']]), 'store_bay': (150, [['bully4']]),
  'store_track': (120, [['mb_field']]), 'gym_side': (165, [['bully2']]), 'gym_arena': (150, [['gouki']]), 'gekko_cafe': (150, [[H, H, H]]),
  # Ch2 painted rooms (c2_gym = ch2-fixes GGD-25 boxing ring: its canvas starts just inside the far ropes, ~140)
  'c2_sento_hall': (217, [[S], [B], [P], [H], [P, S, B]]), 'c2_sento_boiler': (217, [['mb2_sento']]), 'c2_sento_kitchen': (217, [[H, H]]),
  'c2_sento_trophy': (217, [[H, 'c2_doorman']]), 'c2_hotel_door': (217, [[H, H, S], [S, S]]), 'c2_west_wall': (217, [[P, P, P], [P, P]]),
  'c2_udon': (217, [['chinpira1'], [P, P]]), 'c2_lantern_alley': (217, [['enforcer'], [H, H], ['c2_boss']]),
  'c2_street': (236, [[P, P, P], [S, S], [B, B], [RM, RL], [H, H, H], ['c2_doorman', H, H]]), 'c2_club': (217, [['bouncer'], ['chinpira1'], [S, S]]),
  'c2_gym': (140, [['aoi'], ['ryo']]), 'c2_depot': (217, [['mb2_depot']]), 'c2_arcade': (217, [['mb2_arcade'], ['mb2_game']]),
  'c2_waga': (217, [[B, B, B]]), 'c2_br': (214, [[B, B]]), 'c2_se': (214, [[B, B]]), 'c2_lk': (195, [['nq_kaji', B]]), 'c2_qy': (203, [['nq_kaji', B]]),
  'c2_gg': (210, [['nq_sada', B, B]]), 'c2_ap': (212, [['nq_sada', B, B]]), 'c2_sh': (212, [['mb2_depot', B, B]]),
  # Jin's turf rooms (v6564-jin, registered by FFF_S2P6.hookBattle when that branch is merged)
  'c2_j6ramen': (217, [[S, S]]), 'c2_j6karaV': (217, [[S]]), 'c2_j6hhall': (217, [[S, S]]), 'c2_j6hdeal': (217, [[S]]),
  'c2_j6ckoff': (217, [['chinpira1']]), 'c2_j6gcback': (217, [['mb2_game']]),
}
# rail / guardrail / curb / wall-base bands per stage (screen y at 390x844): feet there are floating on the rail, never on the floor
RAIL = {'c2_street': [(196, 233)]}
# stages whose floor line was measured on the render (the painted rooms' shared seam 217, the street's road top 236): the strict -6/+12 band applies.
# Every other stage keeps the old wide band (-3/+90) and is listed 'floor line not measured yet' until someone measures it on the contact sheet.
STRICT = {'c2_sento_hall', 'c2_sento_kitchen', 'c2_sento_trophy', 'c2_hotel_door', 'c2_west_wall', 'c2_udon', 'c2_lantern_alley', 'c2_street', 'c2_club', 'c2_depot', 'c2_arcade', 'c2_waga', 'c2_sento_boiler'}
OUT = HERE / 'out'; OUT.mkdir(exist_ok=True)
SHEET = []
NOFLOOR = []
RES = []
def ok(name, cond, extra=''):
    RES.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name + ((' :: ' + str(extra)[:300]) if (extra and not cond) else ''), flush=True)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class TS(socketserver.ThreadingTCPServer):
    allow_reuse_address = True; daemon_threads = True

REG = """()=>{var C=ENGINE.chars();
 C.enforcer=Object.assign({},C.c2_hustler,{name:'Ban Shigure',story:1,art:'enforcer_fig',fig:'enforcer_fig',dbl:2,dblSp:40});
 ['nq_kaji','nq_sada'].forEach(function(id){ if(!C[id]) C[id]=Object.assign({},C.c2_boso,{name:id,story:1,fig:id+'_fig',art:id+'_fig',alt:id+'_fig'}); if(!C[id+'g']) C[id+'g']=C[id]; });
 try{ if(window.FFF_S2P6&&FFF_S2P6.hookBattle) FFF_S2P6.hookBattle(); }catch(e){} return 1}"""
START = """([foes,room,ctx])=>{window.FFF_BTROOM=function(){return room};
 FFF_UI.startMatch('ryo',{foes:foes,hp:0,boss:false,drop:0,partner:'Aoi',esc:null,ctx:ctx||{dg:'c2'},bench:{ch:'aoi',pst:{hp:46,spirit:40,sig2:null,disc:0,cmax:3,combo:true},path:'balanced'},pst:{combo:true,hp:46,spirit:40,sig2:null,disc:0,cmax:3}})}"""
FOOT = """()=>{var cv=document.getElementById('eFig'),r=cv.getBoundingClientRect(),g=cv.getContext('2d'),w=cv.width,h=cv.height,d=g.getImageData(0,0,w,h).data,lo=-1,hi=-1;
 for(var y=0;y<h;y++){for(var x=0;x<w;x++){if(d[(y*w+x)*4+3]>40){if(hi<0)hi=y;lo=y;break}}}
 var cx=r.left+r.width/2;return {top:r.top+hi*r.height/h,foot:r.top+(lo+1)*r.height/h,cx:cx}}"""

async def main():
    srv = TS(('127.0.0.1', PORT), functools.partial(Q, directory=str(INDEX.parent)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    src = INDEX.read_text(encoding='utf-8')
    ok('feetPx has a default ground line for painted rooms', 'var GROUND_DEF' in src and 'GROUND[id] != null ? GROUND[id] : GROUND_DEF' in src)
    errs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(3500)
        await pg.touchscreen.tap(195, 420); await pg.wait_for_timeout(700)
        await pg.evaluate(REG)
        keys = await pg.evaluate("Object.keys(FFF_C2BT.KEY)")
        for k in keys:   # every registered painted stage must have a ground value and a floor band
            f = await pg.evaluate("(k)=>FFF_C2BT.feetPx(k)", k)
            ok(f'stage {k} has a ground value > 0', f and f > 0, f)
            ok(f'stage {k} has a floor band in this test (add it with the backdrop)', k in FLOOR)
            if k not in FLOOR: NOFLOOR.append(k)
        for k, (top, groups) in list(FLOOR.items()) + [(k, (None, [[B]])) for k in NOFLOOR]:
            if k.startswith('c2_') and k not in keys: print('skip (not registered here):', k); continue
            for g in groups:
                try:
                    await pg.evaluate("window.FFF_NO_TUT=1")
                    await pg.evaluate(START, [g, k, ({'dg': 'c2'} if k.startswith('c2_') or k == 'gekko_cafe' else None)]); await pg.wait_for_timeout(2600)
                    m = await pg.evaluate(FOOT)
                    nm = f'{k} foes={"+".join(g)} foot={m["foot"]:.0f} floor>={top}'
                    if top is None:
                        shot = OUT / ('%s__%s.png' % (k, '+'.join(g))); await pg.screenshot(path=str(shot), clip={'x': 0, 'y': 60, 'width': 390, 'height': 300})
                        SHEET.append({'shot': str(shot), 'k': k, 'g': '+'.join(g), 'top': None, 'foot': m['foot'], 'rails': [], 'depth': DEPTH, 'ok': False}); await pg.evaluate("()=>{try{FFF_UI.quit&&FFF_UI.quit()}catch(e){}}"); continue
                    rail = [r for r in RAIL.get(k, []) if r[0] <= m['foot'] <= r[1]]
                    tl, dp = (TOL, DEPTH) if k in STRICT else (3, 90)  # Ch1 photo stages and unmeasured Ch2 stages keep the old band (see STRICT)
                    if k not in STRICT and k.startswith('c2_'): print('WARN floor line not measured yet (old -3/+90 band):', k, flush=True)
                    ok(nm + ' on the floor (-%d..+%d px)' % (tl, dp), top - tl <= m['foot'] <= top + dp, m)
                    ok(nm + ' not on a rail / curb band', not rail, {'foot': m['foot'], 'rail': rail})
                    shot = OUT / ('%s__%s.png' % (k, '+'.join(g))); await pg.screenshot(path=str(shot), clip={'x': 0, 'y': 60, 'width': 390, 'height': 300})
                    SHEET.append({'shot': str(shot), 'k': k, 'g': '+'.join(g), 'top': top, 'foot': m['foot'], 'rails': RAIL.get(k, []), 'depth': dp, 'ok': (top - tl <= m['foot'] <= top + dp) and not rail})
                    ok(f'{k} foes={"+".join(g)} centred', abs(m['cx'] - 195) < 6, m)
                except Exception as e:
                    ok(f'{k} foes={"+".join(g)} ran', False, str(e)[:200])
                await pg.evaluate("()=>{try{FFF_UI.quit&&FFF_UI.quit()}catch(e){}}")
        ok('no page errors', not errs, errs)
        json.dump(SHEET, open(OUT / 'sheet.json', 'w'), indent=1)
        try:
            import subprocess; print(subprocess.run(['python3', str(HERE / 'sheet.py')], capture_output=True, text=True, timeout=120).stdout.strip())
        except Exception as e: print('contact sheet failed', e)
        await b.close()
    n = len(RES); f = RES.count(False)
    print(f'\n{n - f}/{n} passed'); sys.exit(1 if f else 0)

asyncio.run(main())
