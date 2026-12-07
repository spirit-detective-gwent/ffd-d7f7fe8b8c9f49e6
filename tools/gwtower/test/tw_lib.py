"""gwtower test helpers (on the waga-stealth wslib boot). SITE=tree, OUT=shots, PT_SPEED via env."""
import asyncio, json, os, sys
os.environ.setdefault('SITE', '/workspace/gw-tower/wt'); os.environ.setdefault('OUT', '/workspace/gw-tower/shots/test')
sys.path.insert(0, '/workspace/waga-stealth/test')
from wslib import *
import wslib
from pathlib import Path
from playwright.async_api import async_playwright
OUTD = Path(os.environ['OUT']); OUTD.mkdir(parents=True, exist_ok=True); wslib.OUTD = OUTD; pt_lib.OUT = OUTD
# the state right after the Fifth Line: all four medallions, the slip, Genji has read it; Ban's street lessons done
ST = ("(function(){var S=c2S(),e=S.e;e.genji=1;e.c2sRep=1;e.roam=1;e.called=1;e.c2lMap=1;e.hbDone=1;e.huntOn=1;e.banL2=1;e.banL3=1;e.solo=1;"
      "['arcade','game','sento','depot'].forEach(function(k){e['seal_'+k]=1;e['sealIn_'+k]=1});e.ckSlip=1;e.roofTold=1;delete e.gw;delete e.banRe;delete e.bossWon;delete e.ch2done;"
      "S.q.cq2_arrive=9;S.q.cq2_hunt=9;S.q.cq2_scout=9;S.q.cq2_word=9;S.q.cq2_locks=9;S.q.cq2_fifth=0;S.qa='cq2_fifth';try{c2QSync()}catch(x){};save();return 1})()")
async def put(pg, x, y):
    await J(pg, "(function(){W.path=[];W.arrive=null;W.run=false;W.ryo.v=0;W.ryo.moving=false;W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}camera(true);return 1})()" % (x, y, x - 30, y + 24))
async def until(pg, cond, n=60, d=True):
    for i in range(n):
        if await J(pg, cond): return True
        if d: await drain(pg, 3)
        await pg.wait_for_timeout(250)
    return await J(pg, cond)
# the tower's own busy() (gw module) plus an open battle: a tap while any of these is set is dropped
BUSYQ = "!(W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.paused||W.c2busy||W.gwBusy||document.getElementById('nqsting')||(FFF_UI.ST&&FFF_UI.ST.b))"
async def lift(pg, tries=4):
    """Tap the express lift once the tower is calm; if the tap was dropped (no dialog, still in elev), settle and tap again."""
    # Ban's post-fight chain (gwBanWin) starts only after the result screen closes, and e.banRe is already set by the generic ban settle,
    # so wait for the chain's own end flag (gate open: e.kgRevealed) before calling the tower calm
    for i in range(200):
        if await J(pg, "!!c2S().e.kgRevealed||!!c2S().e.bossWon"): break
        await drain(pg, 4); await pg.wait_for_timeout(250)
    for t in range(tries):
        await calm(pg); await put(pg, 500, 330); await act(pg, 'gw_d_elev_lift')
        r0 = await J(pg, "c2Room()")
        for i in range(15):
            if await J(pg, "!!W.dlg||c2Room()!==%s" % json.dumps(r0)): return True
            await pg.wait_for_timeout(200)
        print('lift tap dropped', t, await J(pg, "JSON.stringify({dlg:!!W.dlg,cut:!!W.cut,busy:!!W.busy,fade:!!W.fading,c2b:!!W.c2busy,gwb:!!W.gwBusy,p:!!W.paused,st:!!document.getElementById('nqsting'),rm:c2Room(),re:!!c2S().e.banRe,ev:(FFF_UI.ST.events||[]).filter(function(x){return /gw:/.test(x)}).slice(-6)})"), flush=True)
    return False
async def calm(pg, ms=600, n=240):
    """Wait until no dialog / cut / fade / battle, and it stays that way for ms. A dialog chain (Ban's post-fight talk) drops W.dlg between
    lines, so a single check can pass mid-chain and the next tap (the lift) is ignored as busy."""
    q = BUSYQ
    for i in range(n):
        if await J(pg, q):
            await pg.wait_for_timeout(ms)
            if await J(pg, q): return True
        await drain(pg, 4); await pg.wait_for_timeout(200)
    return False
async def act(pg, a):
    return await J(pg, "(function(){var k=c2Room();return c2ActC(k,'%s')})()" % a)
async def at_room(pg, k, n=40):
    ok_ = await until(pg, "c2Room()==='gw%s'&&!W.fading" % k, n); await pg.wait_for_timeout(700); await drain(pg, 8); return ok_
async def door(pg, frm, did, to):
    sp = await J(pg, "(function(){var s=INT['c2_gw_%s'].spots.filter(function(q){return q.id==='gw_d_%s_%s'})[0];return s?s.at:null})()" % (frm, frm, did))
    if sp: await put(pg, sp[0], sp[1])
    await act(pg, 'gw_d_%s_%s' % (frm, did)); return await at_room(pg, to)
