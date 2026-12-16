# GGD-360 shared test preamble: exec'd by the test scripts (usage: <script> <worktree> [port] [--shots DIR])
import sys, re
_here = __file__.rsplit('/', 1)[0] if '__file__' in globals() else '.'
exec(open('/workspace/ch2-combined/wt/tools/lockeramb/lib.py').read())
import os
SH = shots
CH2 = """(function(path){ SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=1; SAVE.bond=SAVE.bond||{}; SAVE.bond.path=path; SAVE.bond.lock=1;
  try { STORY.ensure(SAVE); } catch(e){}
  var st=c2S(); st.e=st.e||{}; st.e.arrive=1; st.e.gymIn=1; st.e.genji=1; st.e.c2sRep=1; st.e.roam=1; st.e.called=1; st.e.c2lMap=1;
  st.q=st.q||{}; st.q.cq2_locks=0; st.qa='cq2_locks'; try { c2QSync(); save(); } catch(e){} return 1; })('balanced')"""
FREE = CLR + ";W.paused=false;W.fading=false;W.c2busy=0;W.chbBusy=0;W.c2lesBusy=0;W.fcBusy=0;W.dgFight=null;W.cool=0;W.pan=null;W.path=[];1"
PAST = "(function(){ SAVE.intro=1; SAVE.sc=SAVE.sc||{}; SAVE.sc.nurse=1; SAVE.sc.after=1; SAVE.sc.why=1; SAVE.icard=Object.assign(SAVE.icard||{},{ryo:1,aoi:1}); root.FFF_NO_TUT=1; root.FFF_SKIP_INTRO=1; return 1; })()"
async def calm(pg):
    await ev(pg, FREE); await pg.wait_for_timeout(150)
async def past(pg):
    await ev(pg, PAST); await calm(pg)
async def shot(pg, name):
    if SH:
        os.makedirs(SH, exist_ok=True); await pg.screenshot(path=os.path.join(SH, name)); print('shot', name, flush=True)
EVS = "(function(){ return (root.FFF_UI&&root.FFF_UI.ST&&root.FFF_UI.ST.events||[]).slice(-600); })()"
async def newpage(p, port, init=None, wait=3500, b=None):
    if b is None: b = await p.chromium.launch(headless=True, args=['--disable-dev-shm-usage'])
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, is_mobile=True, has_touch=True, timezone_id='America/New_York', user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mobile/15E148 Safari/604.1')
    if init: await ctx.add_init_script(init)
    pg = await ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto('http://127.0.0.1:%d/index.html' % port); await pg.wait_for_timeout(wait)
    return b, ctx, pg, errs
