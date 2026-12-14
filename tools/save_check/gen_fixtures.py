#!/workspace/pwenv/bin/python3
"""Generate save fixtures by PLAYING an OLDER build of the game (so the bytes are exactly what that build wrote to localStorage).
usage: gen_fixtures.py --repo /workspace/ffd --rev d9460c55 [--points a,b,c] [--tag pub] [--list]
  --repo  a git repo holding the build (read-only: only 'git show REV:index.html' is run; its asset folders are symlinked, never written)
  --rev   the commit of that build (the published build is main d9460c55 as of 2026-12-14)
Fixtures land in tools/save_check/corpus/<tag>__<point>.json. Re-running overwrites the same ids.
Points are recipes that set state through the build's own functions (STORY.*, c2S, save()), then read back what that build stored."""
import sys, os, asyncio, json, argparse, subprocess, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sclib import *
from playwright.async_api import async_playwright

QUIET = "root.FFF_NO_TUT=1; root.FFF_SKIP_INTRO=1; root.FFF_ESC_ROLL=0; root.FSAVE=function(){ var r; try{ try{SV.force=1}catch(e){} r=save() } finally { try{SV.force=0}catch(e){} } return r }; 1"
PAST = "(function(){ try{unstage&&unstage()}catch(e){}; SAVE.intro=1; SAVE.sc=SAVE.sc||{}; SAVE.sc.nurse=1; SAVE.sc.after=1; SAVE.sc.why=1; W.dlg=false; W.busy=false; W.scr=0; W.cut=false; W.path=[]; var d=document.getElementById('wdlg'); if(d){d.className='';d.innerHTML=''} return 1 })()"
# Ch1 progress, through the build's own STORY helpers
def CH1(items, wins, px, crew, ess=0, cards=()):
    return """(function(){ SAVE.items=%d; SAVE.wins=%d; SAVE.ess=%d; SAVE.fights=%d;
      try{ STORY.ensure(SAVE); var B=STORY.bond(SAVE); if(!B.path){ STORY.bondPick(SAVE,'first','balanced') } STORY.bondGain(SAVE,%d,'quest'); }catch(e){}
      try{ %s }catch(e){}
      SAVE.crewDown=SAVE.crewDown||{}; %s.forEach(function(k){SAVE.crewDown[k]=Date.now()});
      try{ SAVE.books={common:2,uncommon:1}; SAVE.herbs={leaf:3,ginger:2,gauze:4}; SAVE.soda={}; SAVE.heal=SAVE.heal||[]; }catch(e){}
      FSAVE(); return 1 })()""" % (items, wins, ess, wins + 3, px, ''.join("STORY.grant(SAVE,'%s',1);" % c for c in cards), json.dumps(list(crew)))
CH1_DONE = "(function(){ SAVE.ch1=1; SAVE.gouki=1; SAVE.dbl=1; SAVE.seal=3; SAVE.sc.gouki=1; FSAVE(); return 1 })()"
C2_BEGIN = "WORLD_API.c2Begin(true)"
C2_FLAGS = """(function(){ SAVE.chapter=2; SAVE.ch1=1; SAVE.ch2=0; SAVE.bond=SAVE.bond||{}; SAVE.bond.path=SAVE.bond.path||'balanced'; SAVE.bond.lock=1; try{STORY.ensure(SAVE)}catch(e){}
  var st=c2S(); st.e=st.e||{}; st.e.arrive=1; st.e.gymIn=1; st.e.genji=1; st.e.c2sRep=1; st.e.roam=1; st.e.called=1; st.e.c2lMap=1; try{c2QSync()}catch(e){} FSAVE(); return 1 })()"""
def ROUTE(fac, seals, downs, items, px):
    return """(function(){ var e=c2S().e; e.run_fac=%s; %s.forEach(function(k){e['seal_'+k]=1}); %s.forEach(function(k){e['down_'+k]=1});
      SAVE.items=%d; try{STORY.bondGain(SAVE,%d,'quest')}catch(x){} try{c2QSync()}catch(x){} FSAVE(); return 1 })()""" % (json.dumps(fac), json.dumps(seals), json.dumps(downs), items, px)

# point -> (description, [steps]); a step is ('js', code) | ('eval', code) | ('enter', fresh|cont) | ('wait', ms) | ('skip',) | ('slot', n)
POINTS = {
 'ch1_fresh':  ('Fresh Chapter 1: New Game, courtyard, nothing done yet', ['fresh', 'quiet']),
 'ch1_mid':    ('Chapter 1 after the nurse scene: 5 wins, 180 yen, bond started', ['fresh', 'quiet', ('js', PAST), ('js', CH1(180, 5, 250, ['P1', 'P2'], 0, ['r_hook']))]),
 'ch1_late':   ('Late Chapter 1, Gouki not yet beaten: 22 wins, 900 yen, 12 essence, crews down', ['fresh', 'quiet', ('js', PAST), ('js', CH1(900, 22, 3200, ['P1', 'P2', 'GB1', 'GB2', 'P3'], 12, ['r_hook', 'r_crack', 'r_ouen']))]),
 'ch1_done':   ('Chapter 1 complete (Gouki down, medallions), before Chapter 2', ['fresh', 'quiet', ('js', PAST), ('js', CH1(1500, 40, 6000, ['P1', 'P2', 'GB1', 'GB2', 'P3', 'P4'], 30, ['r_hook', 'r_crack', 'r_ouen', 'r_tape'])), ('js', CH1_DONE)]),
 'ch1_slots':  ('Late Ch1 autosave PLUS a manual save in slot 1 (older progress) and the fff_set settings key', ['fresh', 'quiet', ('js', PAST), ('js', CH1(300, 8, 800, ['P1', 'P2'], 2, [])), ('slot', 1), ('js', CH1(900, 22, 3200, ['P1', 'P2', 'GB1', 'GB2', 'P3'], 12, ['r_hook']))]),
 'ch1_aoi':    ('Late Ch1 playing as Aoi (the other fighter parked in SAVE.chars)', ['fresh', 'quiet', ('js', PAST), ('js', CH1(700, 15, 2000, ['P1', 'P2', 'GB1'], 5, ['r_hook'])), ('js', "(function(){ WORLD_API.switchCharX('aoi'); FSAVE(); return SAVE.act })()")]),
 'ch2_early':  ('Chapter 2 just begun (real c2Begin from a finished Ch1), no gang chosen', ['fresh', 'quiet', ('js', PAST), ('js', CH1(1500, 40, 6000, ['P1', 'P2', 'GB1', 'GB2', 'P3', 'P4'], 30, ['r_hook', 'r_crack', 'r_ouen', 'r_tape'])), ('js', CH1_DONE), ('eval', C2_BEGIN), ('wait', 2500), ('skip',), ('js', C2_FLAGS)]),
 'ch2_mid_neo': ("Mid Chapter 2, Jin's route (run_fac neo), Game Center sealed", ['ch2_early', ('js', ROUTE('neo', ['game'], [], 2400, 3000))]),
 'ch2_mid_arc': ("Mid Chapter 2, Nails' route (run_fac arc), Arcade sealed", ['ch2_early', ('js', ROUTE('arc', ['arcade'], [], 2100, 2500))]),
 'ch2_mid_bat': ("Mid Chapter 2, bathhouse route (run_fac bat), Sento sealed", ['ch2_early', ('js', ROUTE('bat', ['sento'], [], 2000, 2500))]),
 'ch2_mid_dep': ("Mid Chapter 2, Masa's route (run_fac dep), Depot sealed", ['ch2_early', ('js', ROUTE('dep', ['depot'], [], 2300, 2800))]),
 'ch2_room':   ("Mid Chapter 2 (Masa's route) saved while standing INSIDE the depot room (SAVE.int set)", ['ch2_early', ('js', ROUTE('dep', ['depot'], [], 2300, 2800)), ('eval', "WORLD_API.intGoX('c2_depot')"), ('wait', 2500), ('skip',), ('js', "(function(){ FSAVE(); return 1 })()")]),
 'ch2_late':   ('Late Chapter 2: Jin route, three other gangs down and sealed, Chapter 2 flag set', ['ch2_early', ('js', ROUTE('neo', ['game', 'arcade', 'sento', 'depot'], ['arc', 'bat', 'dep'], 6200, 9000)), ('js', "(function(){ SAVE.ch2=1; FSAVE(); return 1 })()")]),
 'ngp':        ('New Game Plus run (ngp 1) started from a finished game, Chapter 1 again', ['fresh', 'quiet', ('js', PAST), ('js', CH1(1500, 40, 6000, ['P1', 'P2'], 30, ['r_hook'])), ('js', CH1_DONE), ('js', "(function(){ SAVE.ngp=1; SAVE.chapter=1; SAVE.ch1=0; SAVE.gouki=0; FSAVE(); return 1 })()")]),
}
async def run_point(p, port, site, point, log):
    r = Run(p, port, site); pg = await r.open(); await r.goto()
    try:
        steps = POINTS[point][1]
        flat = []
        for s in steps:
            if isinstance(s, str) and s in POINTS: flat += POINTS[s][1]
            else: flat.append(s)
        has_fresh = False
        for s in flat:
            if s == 'fresh':
                await pg.touchscreen.tap(195, 420)
                has = await pg.evaluate("typeof WORLD_API.freshEnter")
                await pg.evaluate("WORLD_API.freshEnter()" if has == 'function' else "(function(){try{localStorage.removeItem('fff_world')}catch(e){};WORLD_API.enter(false)})()")
                await pg.wait_for_timeout(2500); await skipall(pg, 12)
            elif s == 'quiet': await r.ev(QUIET)
            elif s == 'ch2_early': pass
            elif isinstance(s, tuple) and s[0] == 'js':
                v = await r.ev(s[1]); 
                if isinstance(v, dict) and '__err' in v: log('  step error: ' + v['__err'][:160])
            elif isinstance(s, tuple) and s[0] == 'eval': await pg.evaluate("(c)=>window.__ev(c)", s[1])
            elif isinstance(s, tuple) and s[0] == 'wait': await pg.wait_for_timeout(s[1]); await skipall(pg, 4)
            elif isinstance(s, tuple) and s[0] == 'skip': await skipall(pg, 12)
            elif isinstance(s, tuple) and s[0] == 'slot': await r.ev("slotWrite(%d)" % s[1])
        await pg.wait_for_timeout(800)
        await r.ev("FSAVE()"); await pg.wait_for_timeout(600)
        okm = await r.ev("(function(){ var o=JSON.parse(localStorage.getItem('fff_world')); return o.items===SAVE.items && o.chapter===SAVE.chapter && JSON.stringify((o.dg&&o.dg.c2&&o.dg.c2.e)||{}).length===JSON.stringify((SAVE.dg&&SAVE.dg.c2&&SAVE.dg.c2.e)||{}).length })()")
        if okm is not True: log('  WARNING: the stored save differs from the game in memory (autosave deferred?)')
        store = await pg.evaluate("(()=>{var o={};for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o})()")
        lvl = await r.ev("(function(){try{return STORY.bondLv(SAVE)}catch(e){return null}})()")
        shot = await pg.screenshot(type='png')
        return store, r.errs[:6], shot, lvl
    finally:
        await r.close()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', required=True); ap.add_argument('--rev', required=True); ap.add_argument('--tag', default=None)
    ap.add_argument('--points', default=','.join(POINTS)); ap.add_argument('--list', action='store_true'); ap.add_argument('--scratch', default=os.path.join(WT, '..', 'prep', 'ggd375'))
    a = ap.parse_args()
    if a.list:
        for k, v in POINTS.items(): print('%-12s %s' % (k, v[0]))
        return
    rev = subprocess.run(['git', '-C', a.repo, 'rev-parse', '--short=8', a.rev], capture_output=True, text=True, check=True).stdout.strip()
    date = subprocess.run(['git', '-C', a.repo, 'log', '-1', '--format=%cs', a.rev], capture_output=True, text=True, check=True).stdout.strip()
    subj = subprocess.run(['git', '-C', a.repo, 'log', '-1', '--format=%s', a.rev], capture_output=True, text=True, check=True).stdout.strip()[:100]
    tag = a.tag or ('b' + rev)
    scratch = os.path.abspath(a.scratch); os.makedirs(scratch, exist_ok=True)
    site = make_site(os.path.join(scratch, 'gen_site_' + rev), a.repo, git_show(a.repo, a.rev))
    srv, port = serve(site)
    shots = os.path.join(scratch, 'gen_shots'); os.makedirs(shots, exist_ok=True)
    async def go():
        async with async_playwright() as p:
            for point in a.points.split(','):
                t0 = time.time(); L('gen', tag, point)
                try:
                    store, errs, shot, lvl = await run_point(p, port, site, point, L)
                except Exception as e:
                    L('  FAILED', point, repr(e)[:200]); continue
                raw = store.get('fff_world')
                if not raw: L('  no fff_world was written'); continue
                o = json.loads(raw)
                storage = {}
                for k, v in store.items():
                    if k in ('fff_world', 'fff_set') or k.startswith('fff_slot') or k in ('fff_world_prev',):
                        try: storage[k] = json.loads(v)
                        except Exception: storage[k] = v
                fx = {'id': '%s__%s' % (tag, point), 'label': POINTS[point][0],
                      'source': {'kind': 'older-build', 'build': rev, 'date': date, 'commit_subject': subj, 'svV': o.get('svV'), 'how': 'played on that build (tools/save_check/gen_fixtures.py), then read from its localStorage'},
                      'point': point, 'gen_console_errors': errs, 'level_on_source_build': lvl, 'storage': storage}
                path = os.path.join(CORPUS, fx['id'] + '.json')
                with open(path, 'w') as f: json.dump(fx, f, indent=1, sort_keys=False)
                with open(os.path.join(shots, fx['id'] + '.png'), 'wb') as f: f.write(shot)
                L('  wrote', os.path.relpath(path, WT), '%d bytes' % os.path.getsize(path), 'svV', o.get('svV'), 'ch', o.get('chapter'), 'yen', o.get('items'), '%.0fs' % (time.time() - t0), 'errs', len(errs))
    asyncio.run(go())
    srv.shutdown()
main()
