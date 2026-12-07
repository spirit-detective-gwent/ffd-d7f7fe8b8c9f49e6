"""casino-arc harness (FFF_CA). PT_SPEED via env; CASES=comma list; OUT=shots dir; SITE=tree."""
import asyncio, json, os, re, sys
os.environ.setdefault('SITE', '/workspace/casino-arc/wt'); os.environ.setdefault('OUT', '/workspace/casino-arc/shots')
sys.path.insert(0, '/workspace/waga-stealth/test')
from wslib import *
import wslib
from pathlib import Path
from playwright.async_api import async_playwright
SHOTD = Path(os.environ.get('OUT', '/workspace/casino-arc/shots')); SHOTD.mkdir(parents=True, exist_ok=True)
async def shot(pg, name, hush=False):
    # one file per still name (stage_label.png), overwritten each run so the latest is obvious
    try:
        await pg.screenshot(path=str(SHOTD / (name + '.png')))
    except Exception as e:
        print('SHOTERR', name, e)
async def shot_line(pg, needle, name, ms=25000):
    # tap through the scene until the dialog shows a real line containing `needle`, then take the still on it
    t = 0
    while t < ms:
        if await J(pg, "document.body.innerText.indexOf(%s)>=0" % json.dumps(needle)):
            await pg.wait_for_timeout(1400); await shot(pg, name); return True
        if await J(pg, GK.INB): await drain(pg, 1); continue
        c = await pg.evaluate(GK.TAPS)
        if c: await pg.touchscreen.tap(c[0], c[1]); await pg.wait_for_timeout(450); t += 450; continue
        await pg.wait_for_timeout(250); t += 250
    print('SHOTMISS', name, needle); return False
EVH = "(function(){if(window.__caev)return 1;window.__caev=1;window.__evs=[];var e0=FFF_UI.ev;FFF_UI.ev=function(k){try{if(/^world:(ca|jb|tk|c2:seal|bond|ck|hpc|c2:slip|c2:fifth)/.test(String(k)))window.__evs.push(String(k))}catch(e){}return e0.apply(this,arguments)};return 1})()"
# after Jin's medallion and debrief 3 on Nails' run
STATE = """(function(){var S=c2S(),e=S.e;e.run_fac='arc';['cq2_n_meet','cq2_n_tin','cq2_n_look'].forEach(function(q){S.q[q]=9});e.n13='done';e.n13corner=1;
 e.seal_depot=1;e.seal_sento=1;e.seal_game=1;delete e.seal_arcade;e.down_dep=1;e.down_bat=1;e.down_neo=1;e.tk=e.tk||{};e.tk.b0=1;e.tk.d1=1;e.tk.d2=1;e.tk.d3=%s;e.ws={st:'done'};S.q.cq2_s2_waga=9;SAVE.gsk=SAVE.gsk||{};SAVE.gsk.alley=1;delete SAVE.gsk.cheap;
 ['ch','es','ne','st'].forEach(function(k){e['js_'+k]={st:'done'};e.tk['w_'+k]=1});S.q.cq2_tk_syn=9;e.tk.syn='st';try{FFF_S2P6.setStg('done')}catch(x){}
 e.nsShrine={depot:1,sento:1,game:1};delete e.ca;delete e.ckSlip;delete e.ckSlipIn;delete e.tk.toll;delete S.q.cq2_tk_toll;
 try{c2QSync()}catch(x){};save();return JSON.stringify({live:FFF_CA.live(),on:FFF_CA.on()})})()"""
async def evs(pg): return await J(pg, "window.__evs||[]")
async def have(pg, rx): return any(re.search(rx, x) for x in await evs(pg))
FREE = "!(W.dgFight||W.dlg||W.busy||W.cut||W.fading||W.paused||W.ambOn||W.ambT||W.opnOn||W.scr||W.c2busy||document.getElementById('nqsting'))"
async def settle(pg, ms=9000):
    t = 0
    while t < ms:
        if await J(pg, FREE): return True
        if await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 4)
        await pg.wait_for_timeout(150); t += 150
    return False
async def wait_ev(pg, rx, ms=9000, tap=True):
    t = 0
    while t < ms:
        if await have(pg, rx): return True
        if tap and await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 2)
        await pg.wait_for_timeout(200); t += 200
    return False
async def put(pg, x, y):
    await J(pg, "(function(){W.path=[];W.arrive=null;W.ryo.v=0;W.ryo.x=%d;W.ryo.y=%d;place(W.ryo,0);if(W.aoi){W.aoi.x=%d;W.aoi.y=%d;place(W.aoi,0)}camera(true);return 1})()" % (x, y, x, y + 26))
async def boot_ca(pg, d3=1, extra=''):
    await J(pg, EVH); await J(pg, HUSH); await drain(pg, 8); await settle(pg)
    await J(pg, "(function(){if(c2Room()!=='town'){c2Go('town',[2560,3300,0])}return 1})()"); await pg.wait_for_timeout(700)
    st = await J(pg, STATE % d3)
    if extra: await J(pg, extra)
    await settle(pg, 15000); await J(pg, HUSH); await J(pg, "window.__evs=[]"); L('STATE', st); return st
async def act(pg, k, a):
    for i in range(80):
        if await J(pg, FREE): break
        if await J(pg, "!!(W.dlg||W.scr)"): await drain(pg, 2)
        await pg.wait_for_timeout(150)
    return await J(pg, "(function(){try{c2ActC('%s','%s');return 1}catch(e){return String(e)}})()" % (k, a))
async def pick(pg, rx):
    """tap the dialog() choice button whose text matches rx"""
    for i in range(40):
        n = await J(pg, "(function(rx){var b=[].slice.call(document.querySelectorAll('#wdlg button')).filter(function(x){return new RegExp(rx,'i').test(x.textContent)})[0];if(!b)return 0;b.click();return 1})(%s)" % json.dumps(rx))
        if n: return True
        if await J(pg, "!!(W.dlg||W.scr)") and not await J(pg, "document.querySelectorAll('#wdlg button.caopt').length>0"): await drain(pg, 1)
        await pg.wait_for_timeout(200)
    return False
CASE_FILES = sorted(Path(__file__).parent.glob('cases_*.py'))
for f in CASE_FILES: exec(f.read_text())
async def c_boot(pg):
    s = await boot_ca(pg)
    ok('ready', await J(pg, "!!window.FFF_CA&&!window.__CA_ERR"), await J(pg, "String(window.__CA_ERR||'')"))
    ok('live_after_d3', await J(pg, "FFF_CA.live()"))
    ok('toll_off', not await J(pg, "FFF_TKQ.tollLive()"))
    ok('tk_cheap_defer', await J(pg, "!!window.FFF_TK_CHEAP"))
    ok('no_early_cheap', not await J(pg, "!!(SAVE.gsk&&SAVE.gsk.cheap)"))
    ok('d3_casino_line', await J(pg, "FFF_CA.d3Fix()&&/Not my problem/.test(JSON.stringify(FFF_TKQ.NB.d3))"))
    ok('d3R_fierce_new', await J(pg, "/envelope/.test(JSON.stringify(FFF_TKQ.NB.d3R.fierce))"))
    await J(pg, "(function(){c2Go('arcade',[640,470,3]);return 1})()"); await pg.wait_for_timeout(2500); await settle(pg)
    ok('no_toll_quest', not await J(pg, "c2S().q.cq2_tk_toll>0"), await J(pg, "c2S().q.cq2_tk_toll"))
    await shot(pg, 's1_arcade_after_d3')
async def main():
    cases = os.environ.get('CASES', 'boot').split(',')
    async with async_playwright() as p:
        for c in cases:
            wslib.OUTD = OUTD
            for k in range(3):  # page.goto can time out on the first load under box load; retry the boot, not the case
                try: b, pg = await boot(p); break
                except Exception as e:
                    L('BOOT RETRY', c, k, repr(e)[:120])
                    if k == 2: raise
            err0 = len(errs)
            try: await globals()['c_' + c](pg)
            except Exception as e: ok('exc:' + c, False, repr(e)[:300])
            ok('noerr:' + c, len(errs) == err0, errs[err0:err0 + 5])
            await b.close()
    n = sum(1 for r in RES if r[1]); L('RESULT', '%d/%d' % (n, len(RES)), 'FAILS:', [r[0] for r in RES if not r[1]])
OUTD = Path(os.environ['OUT']); OUTD.mkdir(parents=True, exist_ok=True)
asyncio.run(main())
